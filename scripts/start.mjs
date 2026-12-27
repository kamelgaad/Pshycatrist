// Starts the built website. In the preview, with no separate realtime service, it also
// carries live chat and video calls, so one small server does everything.
import { randomBytes } from "node:crypto";
import { createServer, Server } from "node:http";

process.env.NODE_ENV = "production";
const port = Number(process.env.PORT ?? 3000);
let rooms;
if (process.env.PREVIEW === "1" && !process.env.REALTIME_PUBLIC_URL) {
  // Passes last a minute and are made and read by this process alone, so a new secret each start is fine.
  process.env.REALTIME_SECRET = randomBytes(32).toString("hex");
  process.env.REALTIME_PUBLIC_URL = new URL(process.env.APP_URL).origin.replace(/^http/, "ws");
  rooms = await import("../realtime/rooms.ts");
  globalThis.realtimeBroadcast = rooms.broadcast;
}

const { default: next } = await import("next");
// Next answers connection upgrades itself unless it's given another server to listen on.
const app = next({ dev: false, port, httpServer: new Server() });
await app.prepare();
const handle = app.getRequestHandler();
const server = createServer((req, res) => { void handle(req, res); });
server.on("upgrade", (req, socket, head) => {
  socket.on("error", () => socket.destroy());
  if (rooms && req.url?.split("?")[0] === "/ws") rooms.upgrade(req, socket, head);
  else socket.end("HTTP/1.1 404 Not Found\r\n\r\n");
});
// Longer than the host's own, so it never reuses a connection we've just closed.
server.keepAliveTimeout = 120_000;
server.headersTimeout = 125_000;
server.listen(port, () => console.log(`website listening on ${port}${rooms ? ", with live chat and video" : ""}`));

process.on("SIGTERM", () => {
  rooms?.closeAll();
  // Finish what's running, then leave a moment for work that carries on after the reply, such as emails.
  server.close(() => setTimeout(() => process.exit(0), 3000));
  server.closeIdleConnections();
  setTimeout(() => process.exit(0), 25_000).unref();
});
