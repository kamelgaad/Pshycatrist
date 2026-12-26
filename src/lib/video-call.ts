export type Signal =
  | { kind: "ready" }
  | { kind: "offer"; call: string; sdp: string }
  | { kind: "answer"; call: string; sdp: string }
  | { kind: "ice"; call: string; candidate: RTCIceCandidateInit };

/**
 * One side of a two-person video call. The psychiatrist's browser always makes
 * the offer, so both sides starting at once can't collide. Every offer carries a
 * new call id, so leftovers from a dropped call are ignored.
 */
export class VideoCall {
  iceServers: RTCIceServer[] = [];
  stream: MediaStream | null = null;
  private current: { id: string; pc: RTCPeerConnection; early: RTCIceCandidateInit[] } | null = null;
  private queue = Promise.resolve();

  constructor(
    private readonly role: "client" | "psychiatrist",
    private readonly send: (s: Signal) => void,
    private readonly onRemote: (stream: MediaStream | null) => void,
  ) {}

  /** Call when our camera is on, and again after the connection to the room comes back. */
  announce() { if (this.stream) this.send({ kind: "ready" }); }

  join(stream: MediaStream) { this.stream = stream; this.announce(); }

  leave() {
    this.hangUp();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
  }

  /** Signals are handled strictly one at a time, in order. */
  receive(s: Signal) {
    this.queue = this.queue.then(() => this.handle(s)).catch((err) => console.error("Video call setup failed", err));
  }

  private hangUp() { this.current?.pc.close(); this.current = null; this.onRemote(null); }

  private begin(id: string) {
    this.hangUp();
    const pc = new RTCPeerConnection({ iceServers: this.iceServers });
    this.current = { id, pc, early: [] };
    let remote: MediaStream | null = null;
    for (const t of this.stream!.getTracks()) pc.addTrack(t, this.stream!);
    pc.onicecandidate = (e) => { if (e.candidate) this.send({ kind: "ice", call: id, candidate: e.candidate.toJSON() }); };
    pc.ontrack = (e) => { remote = e.streams[0]; };
    pc.onconnectionstatechange = () => {
      if (this.current?.pc !== pc) return;
      if (pc.connectionState === "connected") this.onRemote(remote);
      else if (pc.connectionState === "failed") {
        this.onRemote(null);
        if (this.role === "psychiatrist") void this.offer(); else this.announce();
      }
    };
    return pc;
  }

  private async offer() {
    const id = crypto.randomUUID(), pc = this.begin(id);
    await pc.setLocalDescription(await pc.createOffer());
    this.send({ kind: "offer", call: id, sdp: pc.localDescription!.sdp });
  }

  private async accept(type: "offer" | "answer", sdp: string) {
    const c = this.current!;
    await c.pc.setRemoteDescription({ type, sdp });
    for (const x of c.early.splice(0)) await c.pc.addIceCandidate(x);
  }

  private async handle(s: Signal) {
    if (!this.stream) return; // Our camera isn't on yet. Joining announces us.
    if (s.kind === "ready") {
      if (this.role === "psychiatrist") await this.offer(); else this.announce();
    } else if (s.kind === "offer") {
      if (this.role !== "client") return;
      const pc = this.begin(s.call);
      await this.accept("offer", s.sdp);
      await pc.setLocalDescription(await pc.createAnswer());
      this.send({ kind: "answer", call: s.call, sdp: pc.localDescription!.sdp });
    } else if (this.current?.id === s.call) {
      if (s.kind === "answer") await this.accept("answer", s.sdp);
      else if (this.current.pc.remoteDescription) await this.current.pc.addIceCandidate(s.candidate);
      else this.current.early.push(s.candidate);
    }
  }
}
