import { readRecords } from "@/lib/records";

/** Polled by the bookings and inquiries lists so new calls show up live. */
export async function GET(): Promise<Response> {
  const records = await readRecords();
  return Response.json(records, {
    headers: { "Cache-Control": "no-store" },
  });
}
