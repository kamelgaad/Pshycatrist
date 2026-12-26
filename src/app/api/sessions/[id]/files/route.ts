import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import { getViewer } from "@/lib/auth";
import { bookingFor, sessionAccess } from "@/lib/bookings";
import { seal, sealBytes } from "@/lib/crypto";
import { db, schema } from "@/lib/db";
import { MAX_FILE, sniff, TOO_BIG, WRONG_TYPE } from "@/lib/files";
import { publish } from "@/lib/realtime";

const { attachment, message } = schema;
const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Sends a photo or PDF as a chat message. It is encrypted before it is stored. */
export async function POST(req: Request, ctx: RouteContext<"/api/sessions/[id]/files">) {
  const { id } = await ctx.params, viewer = await getViewer(), row = viewer && await bookingFor(id, viewer.id);
  if (!row || row.booking.status !== "confirmed") return fail("Session not found.", 404);
  if (sessionAccess(row.booking) !== "open") return fail("This session has ended.", 403);
  const length = Number(req.headers.get("content-length"));
  if (!length) return fail("That file didn't arrive. Try again.", 411);
  if (length > MAX_FILE + 10_000) return fail(TOO_BIG, 413);
  const form = await req.formData().catch(() => null), file = form?.get("file"), key = z.uuid().safeParse(form?.get("id"));
  if (!(file instanceof File) || !key.success || !file.size) return fail("That file didn't arrive. Try again.", 400);
  if (file.size > MAX_FILE) return fail(TOO_BIG, 413);
  const bytes = Buffer.from(await file.arrayBuffer()), type = sniff(bytes);
  if (!type) return fail(WRONG_TYPE, 415);
  const [{ sent }] = await db.select({ sent: count() }).from(attachment).innerJoin(message, eq(message.id, attachment.messageId))
    .where(and(eq(message.bookingId, id), eq(message.senderId, viewer.id)));
  if (sent >= 10) return fail("You can send up to 10 files in one session.", 429);

  // Control characters could reorder or hide part of the name.
  const name = file.name.replace(/[\p{C}/\\]/gu, "").trim().slice(-120) || "file", info = { name, type, size: bytes.length };
  const saved = await db.transaction(async (tx) => {
    const [m] = await tx.insert(message).values({ id: key.data, bookingId: id, senderId: viewer.id, body: seal("", id) }).onConflictDoNothing().returning();
    if (m) await tx.insert(attachment).values({ messageId: m.id, name: seal(name, id), type, size: bytes.length, data: sealBytes(bytes, `${id}:${m.id}`) });
    return m;
  });
  const out = { id: key.data, text: "", file: info, at: saved?.createdAt ?? new Date(), role: row.role };
  if (saved) await publish(id, { type: "message", message: out });
  return Response.json(out);
}
