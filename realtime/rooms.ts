/**
 * The live part of a session: who is in a session room, video call setup, and new-message
 * nudges. It stores nothing and never sees audio or video, which travel directly
 * between the two browsers, encrypted. server.ts runs it as its own service, where
 * REDIS_URL allows several copies. scripts/start.mjs runs it inside the website.
 */
import { randomUUID } from "node:crypto";
import type { IncomingMessage } from "node:http";
import type { Duplex } from "node:stream";
import Redis from "ioredis";
import { WebSocket, WebSocketServer } from "ws";
import { readTicket, type Ticket } from "../src/lib/ticket.ts";

const SECRET = process.env.REALTIME_SECRET ?? "";
const ORIGIN = process.env.APP_URL ?? "http://localhost:3000";
if (SECRET.length < 32) throw new Error("REALTIME_SECRET must be at least 32 characters");

type Peer = WebSocket & { ticket: Ticket; peerId: string; alive: boolean; budget: number };
export type Envelope = { room: string; data: unknown; from?: string; origin?: string };
const rooms = new Map<string, Set<Peer>>();
const self = randomUUID();

function deliver({ room, data, from }: Envelope) {
  const text = JSON.stringify(data);
  for (const p of rooms.get(room) ?? []) if (p.peerId !== from && p.readyState === WebSocket.OPEN) p.send(text);
}

const pub = process.env.REDIS_URL ? new Redis(process.env.REDIS_URL) : null;
if (process.env.REDIS_URL) {
  const sub = new Redis(process.env.REDIS_URL);
  void sub.subscribe("rooms");
  sub.on("message", (_c, text) => {
    const e = JSON.parse(text) as Envelope;
    if (e.origin !== self) deliver(e);
  });
}
export function broadcast(e: Envelope) {
  deliver(e);
  void pub?.publish("rooms", JSON.stringify({ ...e, origin: self }));
}

const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024, handleProtocols: () => "session.v1" });

export function upgrade(req: IncomingMessage, socket: Duplex, head: Buffer) {
  // The ticket rides in the subprotocol header so it never lands in URL logs.
  const offered = (req.headers["sec-websocket-protocol"] ?? "").split(",").map((s) => s.trim());
  const token = offered.find((p) => p.startsWith("ticket."))?.slice(7);
  const ticket = token ? readTicket(token, SECRET) : null;
  if (!ticket || req.headers.origin !== ORIGIN) { socket.end("HTTP/1.1 401 Unauthorized\r\n\r\n"); return; }
  wss.handleUpgrade(req, socket, head, (ws) => join(ws as Peer, ticket));
}

function join(ws: Peer, ticket: Ticket) {
  Object.assign(ws, { ticket, peerId: randomUUID(), alive: true, budget: 200 });
  const { room, role } = ticket;
  const peers = rooms.get(room) ?? new Set<Peer>();
  rooms.set(room, peers.add(ws));
  broadcast({ room, from: ws.peerId, data: { type: "here", role, reply: true } });

  ws.on("pong", () => { ws.alive = true; });
  ws.on("message", (raw) => {
    if (--ws.budget < 0) { ws.close(1008, "Too many messages"); return; }
    let m: { type?: string; signal?: unknown };
    try { m = JSON.parse(raw.toString()); } catch { return; }
    // Only these pass. Chat text goes through the web app, which stores it first.
    if (m.type === "signal") broadcast({ room, from: ws.peerId, data: { type: "signal", role, signal: m.signal } });
    else if (m.type === "typing") broadcast({ room, from: ws.peerId, data: { type: "typing", role } });
    else if (m.type === "here") broadcast({ room, from: ws.peerId, data: { type: "here", role, reply: false } });
  });
  ws.on("close", () => {
    peers.delete(ws);
    if (!peers.size) rooms.delete(room);
    broadcast({ room, data: { type: "gone", role } });
  });
  ws.on("error", () => ws.terminate());
}

setInterval(() => {
  const now = Date.now();
  for (const peers of rooms.values()) for (const p of peers) {
    if (p.ticket.until < now) { p.close(4000, "Session over"); continue; }
    if (!p.alive) { p.terminate(); continue; }
    p.alive = false; p.budget = 200; p.ping();
  }
}, 20_000);

/** Browsers come straight back, to the copy that is taking over. */
export function closeAll() {
  for (const peers of rooms.values()) for (const p of peers) p.close(1012, "Restarting");
}
