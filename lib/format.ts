const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

type Parts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

/**
 * The agent writes naive timestamps (`datetime.now().isoformat()` and the
 * caller's requested time) with no timezone. Parsing the digits directly keeps
 * them exactly as recorded: going through `Date` would shift them by whatever
 * offset the renderer happens to be in, and would disagree between the server
 * render and the browser.
 */
function parseNaive(iso: string): Parts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(iso);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
  };
}

/** Weekday via a UTC date so the result never depends on the local offset. */
function weekday({ year, month, day }: Parts): string {
  return DAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

function clockTime({ hour, minute }: Parts): string {
  const suffix = hour < 12 ? "am" : "pm";
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve}:${String(minute).padStart(2, "0")}${suffix}`;
}

/** e.g. "Tue 25 Aug 2026, 10:00am" */
export function formatDateTime(iso: string): string {
  const parts = parseNaive(iso);
  if (!parts) return iso || "—";
  return `${weekday(parts)} ${parts.day} ${MONTHS[parts.month - 1]} ${parts.year}, ${clockTime(parts)}`;
}

/** e.g. "25 Aug, 10:00am" — for dense metadata rows. */
export function formatShort(iso: string): string {
  const parts = parseNaive(iso);
  if (!parts) return iso || "—";
  return `${parts.day} ${MONTHS[parts.month - 1]}, ${clockTime(parts)}`;
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}
