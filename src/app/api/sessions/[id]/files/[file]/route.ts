import { and, eq } from "drizzle-orm";
import { getViewer } from "@/lib/auth";
import { bookingFor } from "@/lib/bookings";
import { open, openBytes } from "@/lib/crypto";
import { db, schema } from "@/lib/db";

const { attachment, message } = schema;

/** Opens one attachment, for the two people in the session only. */
export async function GET(_: Request, ctx: RouteContext<"/api/sessions/[id]/files/[file]">) {
  const { id, file } = await ctx.params, viewer = await getViewer(), row = viewer && await bookingFor(id, viewer.id);
  const [found] = row && row.booking.status === "confirmed"
    ? await db.select({ a: attachment }).from(attachment).innerJoin(message, eq(message.id, attachment.messageId)).where(and(eq(message.id, file), eq(message.bookingId, id)))
    : [];
  if (!found) return Response.json({ error: "File not found." }, { status: 404 });
  const { a } = found, how = a.type.startsWith("image/") ? "inline" : "attachment";
  return new Response(new Uint8Array(openBytes(a.data, `${id}:${file}`)), { headers: {
    "content-type": a.type, "content-disposition": `${how}; filename*=UTF-8''${encodeURIComponent(open(a.name, id)).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
    "cache-control": "private, no-store", "content-security-policy": "default-src 'none'; sandbox", "cross-origin-resource-policy": "same-origin",
  } });
}
