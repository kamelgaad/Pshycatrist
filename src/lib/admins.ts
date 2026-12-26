/** The team. They approve psychiatrists and choose who takes each session. */
export const admins = () => (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
