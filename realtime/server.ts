/** The live part of a session as its own service. See rooms.ts. */
import { createServer } from "node:http";
import { broadcast, closeAll, upgrade, type Envelope } from "./rooms.ts";

const PORT = Number(process.env.PORT ?? 4001);
const SECRET = process.env.REALTIME_SECRET ?? "";

const http = createServer((req, res) => {
  if (req.url === "/health") { res.end("ok"); return; }
  if (req.method === "POST" && req.url === "/publish" && req.headers.authorization === `Bearer ${SECRET}`) {
    let body = "";
    req.on("data", (c) => { body += c; if (body.length > 100_000) req.destroy(); });
    req.on("end", () => {
      try { broadcast(JSON.parse(body) as Envelope); res.writeHead(204).end(); } catch { res.writeHead(400).end(); }
    });
    return;
  }
  res.writeHead(404).end();
});

http.on("upgrade", upgrade);
http.listen(PORT, () => console.log(`realtime listening on ${PORT}`));
process.on("SIGTERM", () => {
  closeAll();
  http.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
});
