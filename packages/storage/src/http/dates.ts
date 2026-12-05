const imf =
  /^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), (?<day>\d{2}) (?<month>[A-Z][a-z]{2}) (?<year>\d{4}) (?<time>\d{2}:\d{2}:\d{2}) GMT$/;
const rfc850 =
  /^(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), (?<day>\d{2})-(?<month>[A-Z][a-z]{2})-(?<year>\d{2}) (?<time>\d{2}:\d{2}:\d{2}) GMT$/;
const asctime =
  /^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) (?<month>[A-Z][a-z]{2}) (?<day> \d|\d{2}) (?<time>\d{2}:\d{2}:\d{2}) (?<year>\d{4})$/;

const months = [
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

export function parseHttpDate(value: string | null): number {
  if (value === null) {
    return Number.NaN;
  }

  const match = imf.exec(value) ?? rfc850.exec(value) ?? asctime.exec(value);
  const { day, month, year, time } = match?.groups ?? {};

  if (!day || !month || !year || !time) {
    return Number.NaN;
  }

  const date = day.trim().padStart(2, "0");
  const monthNumber = String(months.indexOf(month) + 1).padStart(2, "0");
  const suffix = `-${monthNumber}-${date}T${time}.000Z`;
  const fullYear = year.length === 2 ? expandYear(Number(year), suffix) : year;
  const timestamp = fullYear + suffix;
  const parsed = new Date(timestamp);

  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === timestamp
    ? parsed.getTime()
    : Number.NaN;
}

function expandYear(year: number, suffix: string): string {
  const limit = new Date();
  limit.setUTCFullYear(limit.getUTCFullYear() + 50);

  const century = Math.floor(limit.getUTCFullYear() / 100) * 100;
  const candidate = century + year;
  const time = Date.parse(String(candidate).padStart(4, "0") + suffix);
  const expanded = time > limit.getTime() ? candidate - 100 : candidate;

  return String(expanded).padStart(4, "0");
}
