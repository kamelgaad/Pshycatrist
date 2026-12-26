import pino from "pino";
export const log = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: ["*.email", "*.note", "*.body", "*.password", "headers.cookie", "headers.authorization"],
});
