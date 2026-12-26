import { z } from "zod";
import { getViewer } from "@/lib/auth";
import { BookingError, createBooking } from "@/lib/bookings";
import { getCountry } from "@/lib/geo";
import { PREVIEW } from "@/lib/preview";

const Body = z.object({
  language: z.string().max(60).optional(), someoneNew: z.boolean().optional(), startsAt: z.iso.datetime(), mode: z.enum(["video", "chat"]),
  note: z.string().trim().max(1000).optional(), consent: z.literal(true),
});

export async function POST(req: Request) {
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "Please sign in first." }, { status: 401 });
  if (PREVIEW && !viewer.isAdmin) return Response.json({ error: "Bookings aren't open yet, so you haven't been charged. Please come back soon." }, { status: 503 });
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Something in the form didn't come through. Please check it and try again." }, { status: 400 });
  try {
    const { startsAt, mode, language, someoneNew, note } = body.data;
    return Response.json(await createBooking({
      client: viewer, startsAt: new Date(startsAt), mode, language, someoneNew, note, country: await getCountry(),
    }));
  } catch (err) {
    if (err instanceof BookingError) return Response.json({ error: err.message }, { status: 409 });
    throw err;
  }
}
