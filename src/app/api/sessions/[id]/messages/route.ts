import { and, asc, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { getViewer } from "@/lib/auth";
import { bookingFor, sessionAccess } from "@/lib/bookings";
import { open, seal } from "@/lib/crypto";
import { db, schema } from "@/lib/db";
import { publish } from "@/lib/realtime";

type Ctx = RouteContext<"/api/sessions/[id]/messages">;
const { attachment, message } = schema;

async function load(ctx: Ctx) {
  const { id } = await ctx.params;
  const viewer = await getViewer();
  const row = viewer && await bookingFor(id, viewer.id);
  return row && row.booking.status === "confirmed" ? { id, viewer, row } : null;
}

export async function GET(_: Request, ctx: Ctx) {
  const s = await load(ctx);
  if (!s) return Response.json({ error: "Session not found." }, { status: 404 });
  const rows = await db.select({ m: message, name: attachment.name, type: attachment.type, size: attachment.size })
    .from(message).leftJoin(attachment, eq(attachment.messageId, message.id)).where(eq(message.bookingId, s.id)).orderBy(asc(message.createdAt)).limit(2000);
  return Response.json(rows.map(({ m, name, type, size }) => ({
    id: m.id, text: open(m.body, s.id), at: m.createdAt, role: m.senderId === s.row.client.id ? "client" : "psychiatrist",
    file: name ? { name: open(name, s.id), type, size } : undefined,
  })), { headers: { "cache-control": "no-store" } });
}

const Body = z.object({ id: z.uuid(), text: z.string().trim().min(1).max(4000) });

export async function POST(req: Request, ctx: Ctx) {
  const s = await load(ctx);
  if (!s) return Response.json({ error: "Session not found." }, { status: 404 });
  if (sessionAccess(s.row.booking) !== "open") return Response.json({ error: "This session has ended." }, { status: 403 });
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "That message is empty or too long to send." }, { status: 400 });
  const recent = await db.$count(message, and(eq(message.bookingId, s.id), eq(message.senderId, s.viewer.id), gt(message.createdAt, sql`now() - interval '1 minute'`)));
  if (recent >= 60) return Response.json({ error: "That's a lot of messages at once. Wait a moment, then press Resend." }, { status: 429 });
  // The browser picks the id, so resending after a dropped connection can't post twice.
  const [saved] = await db.insert(message).values({
    id: body.data.id, bookingId: s.id, senderId: s.viewer.id, body: seal(body.data.text, s.id),
  }).onConflictDoNothing().returning();
  const out = { id: body.data.id, text: body.data.text, at: saved?.createdAt ?? new Date(), role: s.row.role };
  if (saved) await publish(s.id, { type: "message", message: out });
  return Response.json(out);
}
