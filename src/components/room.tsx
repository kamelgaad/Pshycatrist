"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { VideoCall, type Signal } from "@/lib/video-call";
import { ACCEPT, prepare, sizeText, type FileInfo } from "@/lib/files";
import { Icon } from "./icons";
import { LocalTime } from "./local-time";

type Role = "client" | "psychiatrist";
type Msg = { id: string; text: string; at: string; role: Role; file?: FileInfo; sending?: boolean; failed?: boolean };
type Event =
  | { type: "here"; role: Role; reply: boolean } | { type: "gone"; role: Role } | { type: "typing"; role: Role }
  | { type: "message"; message: Msg } | { type: "signal"; role: Role; signal: Signal };

const merge = (old: Msg[], more: Msg[]) =>
  [...new Map([...old, ...more].map((m) => [m.id, m])).values()].sort((a, b) => a.at.localeCompare(b.at));

/** One session: chat always, video when booked. */
export function Room({ id, role, mode, other, endsAt, open }: {
  id: string; role: Role; mode: "video" | "chat"; other: string; endsAt: string; open: boolean;
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [online, setOnline] = useState(false);
  const [link, setLink] = useState<"connecting" | "on" | "off">(open ? "connecting" : "off");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const [inCall, setInCall] = useState(false);
  const [remoteOn, setRemoteOn] = useState(false);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [tall, setTall] = useState(false);
  const [picked, setPicked] = useState<{ key: string; file: File }[]>([]);
  const files = useRef(new Map<string, File>()); // Kept so Resend works.
  const pickEl = useRef<HTMLInputElement>(null);

  const ws = useRef<WebSocket | null>(null);
  const call = useRef<VideoCall | null>(null);
  const localEl = useRef<HTMLVideoElement>(null);
  const remoteEl = useRef<HTMLVideoElement>(null);
  const logEl = useRef<HTMLDivElement>(null);
  const typed = useRef(0);

  const send = useCallback((m: unknown) => { if (ws.current?.readyState === WebSocket.OPEN) ws.current.send(JSON.stringify(m)); }, []);
  const refresh = useCallback(() => fetch(`/api/sessions/${id}/messages`)
    .then((r) => (r.ok ? r.json() as Promise<Msg[]> : []))
    .then((rows) => setMessages((m) => merge(m, rows)))
    .catch(() => {}), [id]); // The next reconnect tries again.

  useEffect(() => {
    let stop = false, tries = 0, timer: ReturnType<typeof setTimeout>, typingTimer: ReturnType<typeof setTimeout>;
    const video = new VideoCall(role, (signal) => send({ type: "signal", signal }), (stream) => {
      setRemoteOn(!!stream);
      if (remoteEl.current) remoteEl.current.srcObject = stream;
    });
    call.current = video;
    async function connect() {
      try {
        const res = await fetch(`/api/sessions/${id}/connect`);
        if (res.status === 403 || res.status === 404) { setLink("off"); return; }
        if (!res.ok) throw new Error("connect failed");
        const { url, token, iceServers } = await res.json();
        if (stop) return;
        video.iceServers = iceServers;
        const sock = new WebSocket(`${url}/ws`, ["session.v1", `ticket.${token}`]);
        ws.current = sock;
        sock.onopen = () => { tries = 0; setLink("on"); void refresh(); video.announce(); };
        sock.onmessage = (e) => {
          const m = JSON.parse(e.data) as Event;
          if (m.type === "message") { setTyping(false); setMessages((old) => merge(old, [m.message])); return; }
          if (m.role === role) return; // Our own second tab.
          if (m.type === "here") { setOnline(true); if (m.reply) send({ type: "here" }); }
          else if (m.type === "gone") { setOnline(false); setTyping(false); }
          else if (m.type === "typing") { setTyping(true); clearTimeout(typingTimer); typingTimer = setTimeout(() => setTyping(false), 3000); }
          else video.receive(m.signal);
        };
        sock.onclose = (e) => {
          if (stop) return;
          setOnline(false);
          if (e.code === 4000) { setLink("off"); video.leave(); setInCall(false); return; }
          retry();
        };
      } catch { if (!stop) retry(); }
    }
    function retry() { setLink("connecting"); timer = setTimeout(connect, Math.min(1000 * 2 ** tries++, 15000)); }
    void refresh();
    if (open) void connect();
    return () => { stop = true; clearTimeout(timer); clearTimeout(typingTimer); ws.current?.close(); video.leave(); };
  }, [id, open, role, refresh, send]);

  useEffect(() => { logEl.current?.scrollTo({ top: logEl.current.scrollHeight }); }, [messages]);

  async function startVideo() {
    setError("");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }, video: { width: { ideal: 1280 }, height: { ideal: 720 } },
      });
    } catch {
      setError("We can't reach your camera or microphone. Allow them in your browser's address bar, then try again. You can carry on in chat meanwhile.");
      return;
    }
    setInCall(true); setMuted(false); setCamOff(false);
    if (localEl.current) localEl.current.srcObject = stream;
    call.current?.join(stream);
  }
  function leaveVideo() { call.current?.leave(); setInCall(false); }

  async function post(m: Msg) {
    setMessages((old) => merge(old, [{ ...m, failed: false, sending: true }]));
    try {
      const file = files.current.get(m.id), form = new FormData();
      if (file) { form.set("id", m.id); form.set("file", file); }
      const res = await (file ? fetch(`/api/sessions/${id}/files`, { method: "POST", body: form })
        : fetch(`/api/sessions/${id}/messages`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: m.id, text: m.text }) }));
      const out = await res.json();
      if (!res.ok) throw new Error(out.error);
      files.current.delete(m.id); setMessages((old) => merge(old, [out])); setError("");
    } catch (err) {
      setMessages((old) => merge(old, [{ ...m, sending: false, failed: true }]));
      setError(err instanceof Error && !(err instanceof TypeError) ? err.message : "That didn't send. Check your connection, then press Resend.");
    }
  }
  async function pick(chosen: File[]) {
    if (pickEl.current) pickEl.current.value = ""; // So the same file can be chosen again.
    setError("");
    for (const one of chosen) {
      try { const file = await prepare(one); setPicked((old) => [...old, { key: crypto.randomUUID(), file }]); }
      catch (err) { setError(`${one.name}: ${(err as Error).message}`); }
    }
  }
  async function submit() {
    const text = draft.trim(), sending = picked;
    setDraft(""); setPicked([]);
    for (const { key, file } of sending) {
      files.current.set(key, file);
      await post({ id: key, text: "", at: new Date().toISOString(), role, file: { name: file.name, type: file.type, size: file.size } });
    }
    if (text) await post({ id: crypto.randomUUID(), text, at: new Date().toISOString(), role });
  }

  const status = link === "off" ? "This session has ended. Your messages stay here if you want to read them again." : link === "connecting" ? "Connecting…" : typing ? `${other} is typing…` : online ? `${other} is here.` : `You're in the right place. Waiting for ${other}.`;

  return (
    <div className="stack">
      <div className="row between"><p role="status">{status}</p><p className="muted">{open ? "Ends" : "Ended"} at <LocalTime iso={endsAt} as="time" /></p></div>
      <div role="alert">{error && <p className="error">{error}</p>}</div>
      <div className={`room ${mode === "video" && open ? "video" : ""}`}>
        {mode === "video" && open && (
          <section className={`stage ${inCall ? "live" : ""} ${inCall && !remoteOn ? "alone" : ""}`} aria-label="Video">
            <video ref={remoteEl} className={`remote ${tall ? "tall" : ""}`} autoPlay playsInline hidden={!remoteOn} onResize={(e) => setTall(e.currentTarget.videoHeight > e.currentTarget.videoWidth)} />
            {!remoteOn && <div className="wait">
              {inCall ? <p>{online ? `${other} is here. Their video starts when they join.` : `Waiting for ${other}. Only you can see this.`}</p>
                : <><h2>Ready when you are</h2><p>You&apos;ll see yourself first. You can turn your camera off at any time.</p><button className="cta" onClick={startVideo}>Turn on camera and join</button></>}
            </div>}
            <video ref={localEl} className="local" autoPlay playsInline muted hidden={!inCall} aria-label="Your camera" />
            {inCall && <div className="controls">
              <button aria-pressed={muted} onClick={() => { call.current?.stream?.getAudioTracks().forEach((t) => { t.enabled = muted; }); setMuted(!muted); }}><Icon name="mic" />{muted ? "Unmute" : "Mute"}</button>
              <button aria-pressed={camOff} onClick={() => { call.current?.stream?.getVideoTracks().forEach((t) => { t.enabled = camOff; }); setCamOff(!camOff); }}><Icon name="video" />{camOff ? "Camera on" : "Camera off"}</button>
              <button className="leave" onClick={leaveVideo}><Icon name="leave" />Leave video</button>
            </div>}
          </section>
        )}
        <section className="chat" aria-label="Chat">
          <div className="log" ref={logEl} role="log" tabIndex={0} aria-label="Messages">
            {!messages.length && <p className="muted">{open ? `Only you and ${other} can open this chat.${role === "client" ? " Start anywhere." : ""}` : "No messages in this session."}</p>}
            {messages.map((m) => (
              <div key={m.id} className={`msg ${m.role === role ? "mine" : ""} ${m.failed ? "failed" : ""}`}>
                {m.file && (m.file.type.startsWith("image/") && !m.sending && !m.failed
                  // eslint-disable-next-line @next/next/no-img-element -- Private, so it must not pass through the image cache.
                  ? <a className="shot" href={`/api/sessions/${id}/files/${m.id}`} target="_blank" rel="noreferrer"><img src={`/api/sessions/${id}/files/${m.id}`} alt={`Photo: ${m.file.name}`} loading="lazy" /></a>
                  : <a className="file" href={m.sending || m.failed ? undefined : `/api/sessions/${id}/files/${m.id}`} download><Icon name="page" /><span><b>{m.file.name}</b>{m.sending ? "Sending…" : sizeText(m.file.size)}</span></a>)}
                {m.text}<time dateTime={m.at}>{m.failed ? <button onClick={() => post(m)}>Resend</button> : <LocalTime iso={m.at} as="time" />}</time>
              </div>
            ))}
          </div>
          {open && link !== "off" && <form className="compose" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
            {picked.length > 0 && <ul className="picked" aria-label="Files to send">{picked.map(({ key, file }) => (
              <li key={key} title={`${file.name}, ${sizeText(file.size)}`}><Icon name="page" /><span>{file.name}</span><button type="button" aria-label={`Remove ${file.name}`} onClick={() => setPicked((old) => old.filter((p) => p.key !== key))}><Icon name="close" /></button></li>
            ))}</ul>}
            <input ref={pickEl} type="file" accept={ACCEPT} multiple hidden aria-label="Choose photos or PDFs" onChange={(e) => void pick([...e.target.files ?? []])} />
            <button type="button" className="clip" aria-label="Attach photos or PDFs" title="Attach photos or PDFs" onClick={() => pickEl.current?.click()}><Icon name="clip" /></button>
            <textarea aria-label="Message" placeholder="Write a message" rows={1} maxLength={4000} value={draft}
              onChange={(e) => { setDraft(e.target.value); if (Date.now() - typed.current > 2000) { typed.current = Date.now(); send({ type: "typing" }); } }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void submit(); } }} />
            <button type="submit" className="go" aria-label="Send" title="Send" disabled={!draft.trim() && !picked.length}><Icon name="send" /></button>
          </form>}
        </section>
      </div>
    </div>
  );
}
