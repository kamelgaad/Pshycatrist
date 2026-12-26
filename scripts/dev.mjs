// Runs the website (port 3000) and the realtime service (port 4001) together.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
mkdirSync(".data", { recursive: true });
const run = (port, ...args) => spawn(process.execPath, args, { stdio: "inherit", env: { ...process.env, PORT: port } });
const kids = [run("3000", "node_modules/next/dist/bin/next", "dev"), run("4001", "--env-file=.env.local", "--watch", "realtime/server.ts")];
const stop = () => { kids.forEach((k) => k.kill()); process.exit(); };
kids.forEach((k) => k.on("exit", stop));
process.on("SIGINT", stop); process.on("SIGTERM", stop);
