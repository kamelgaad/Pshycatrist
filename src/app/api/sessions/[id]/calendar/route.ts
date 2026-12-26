import { getViewer } from "@/lib/auth";
import { bookingFor } from "@/lib/bookings";

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
/** A calendar file. The title stays neutral because other people may see your calendar. */
export async function GET(_: Request, ctx: RouteContext<"/api/sessions/[id]/calendar">) {
  const { id } = await ctx.params, viewer = await getViewer(), row = viewer && await bookingFor(id, viewer.id);
  if (!row || row.booking.status !== "confirmed") return Response.json({ error: "Session not found." }, { status: 404 });
  const { startsAt, endsAt } = row.booking;
  const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sessions//EN", "BEGIN:VEVENT", `UID:${id}`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(startsAt)}`, `DTEND:${stamp(endsAt)}`,
    "SUMMARY:Private appointment", "CLASS:PRIVATE", `URL:${process.env.APP_URL}/sessions/${id}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Private appointment", "TRIGGER:-PT30M", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  return new Response(text, { headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": 'attachment; filename="appointment.ics"', "cache-control": "no-store" } });
}
