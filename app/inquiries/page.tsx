import { RecordsFeed } from "@/components/records-feed";
import { readRecords } from "@/lib/records";

export const dynamic = "force-dynamic";

export default async function Page() {
  const records = await readRecords();
  return <RecordsFeed kind="inquiries" initial={records} />;
}
