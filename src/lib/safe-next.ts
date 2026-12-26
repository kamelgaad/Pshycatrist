/** Only ever send people to a path on this site after they sign in. */
export function safeNext(v: string | string[] | undefined): string {
  return typeof v === "string" && /^\/(?![/\\])[\w\-./?=&%]*$/.test(v) ? v : "/sessions";
}
