import { TimeRange } from "@/interfaces/candidate-interface";

// The portal sends wall-clock times ("YYYY-MM-DD HH:MM:SS") in a named time
// zone. They are turned into the real moment and shown in the visitor's own
// language and time zone, with the zone named next to the time.

const WALL = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/;

/** The wall-clock time read as if it were UTC, in milliseconds; null when unreadable. */
const wallAsUtc = (value: string): number | null => {
  const found = WALL.exec(value);
  if (!found) return null;
  const part = (index: number) => Number(found[index] || 0);
  const result = Date.UTC(part(1), part(2) - 1, part(3), part(4), part(5), part(6));
  return isNaN(result) ? null : result;
};

/** How far the zone is ahead of UTC at that moment, in milliseconds; null for an unknown zone. */
const zoneOffset = (moment: number, zone: string): number | null => {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(new Date(moment));
    const read = (type: string) => {
      const part = parts.find((item) => item.type === type);
      return part ? Number(part.value) : NaN;
    };
    const shown = Date.UTC(
      read("year"),
      read("month") - 1,
      read("day"),
      read("hour") % 24,
      read("minute"),
      read("second")
    );
    return isNaN(shown) ? null : shown - Math.floor(moment / 1000) * 1000;
  } catch {
    return null;
  }
};

interface Moment {
  date: Date;
  /** False when the zone was unknown: the date then holds the wall-clock time as UTC. */
  exact: boolean;
}

const toMoment = (value: string, zone: string): Moment | null => {
  const wall = wallAsUtc(value);
  if (wall === null) return null;
  const first = zone ? zoneOffset(wall, zone) : null;
  if (first === null) return { date: new Date(wall), exact: false };
  // A second look settles the hours around a clock change.
  const second = zoneOffset(wall - first, zone);
  return { date: new Date(wall - (second === null ? first : second)), exact: true };
};

const format = (moment: Moment, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(undefined, moment.exact ? options : { ...options, timeZone: "UTC" }).format(
    moment.date
  );

const DAY: Intl.DateTimeFormatOptions = {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
};
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };

const durationText = (minutes: number): string => {
  if (minutes <= 0) return "";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts: string[] = [];
  if (hours) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (rest) parts.push(`${rest} ${rest === 1 ? "minute" : "minutes"}`);
  return parts.join(" ");
};

export interface SlotText {
  /** For example "Tuesday, 5 January 2027". */
  day: string;
  /** For example "10:30 am – 11:00 am IST". */
  time: string;
  /** For example "30 minutes"; empty when unknown. */
  duration: string;
}

/** The texts of one interview time; null when the start cannot be read. */
export const slotText = (range: TimeRange, zone: string): SlotText | null => {
  const start = toMoment(range.start, zone);
  if (!start) return null;
  const end = toMoment(range.end, zone);
  const zoneName = start.exact ? { timeZoneName: "short" as const } : {};
  const from = format(start, end ? TIME : { ...TIME, ...zoneName });
  const to = end ? format(end, { ...TIME, ...zoneName }) : "";
  const time = (to ? `${from} – ${to}` : from) + (start.exact || !zone ? "" : ` (${zone})`);
  const minutes = end ? Math.round((end.date.getTime() - start.date.getTime()) / 60000) : 0;
  return { day: format(start, DAY), time, duration: durationText(minutes) };
};

/** A day and time, for example "5 January 2027, 6:00 pm IST"; empty when unreadable. */
export const dateTimeText = (value: string | null, zone: string): string => {
  const moment = value ? toMoment(value, zone) : null;
  if (!moment) return "";
  const text = format(moment, {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...TIME,
    ...(moment.exact ? { timeZoneName: "short" as const } : {}),
  });
  return moment.exact || !zone ? text : `${text} (${zone})`;
};

/** A calendar day ("YYYY-MM-DD"), for example "5 January 2027"; empty when unreadable. */
export const dayText = (value: string | null): string => {
  const wall = value ? wallAsUtc(value) : null;
  if (wall === null) return "";
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(wall));
};
