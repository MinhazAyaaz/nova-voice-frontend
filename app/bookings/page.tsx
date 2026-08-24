import { RecordsFeed } from "@/components/records-feed";
import { readRecords } from "@/lib/records";

// The records live in a file the agent writes to, which Next.js can't track for
// invalidation — always read it on request rather than at build time.
export const dynamic = "force-dynamic";

export default async function Page() {
  const records = await readRecords();
  return <RecordsFeed kind="bookings" initial={records} />;
}
