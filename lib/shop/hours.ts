import { siteConfig } from "@/lib/site-config";

/**
 * Часы работы и слоты «ко времени». Всё считается во времени Бишкека (UTC+6),
 * независимо от часового пояса браузера или сервера (Vercel работает в UTC).
 */

const OFFSET_MS = siteConfig.utcOffsetHours * 60 * 60 * 1000;
const SLOT_MINUTES = 30;
const MINUTE_MS = 60 * 1000;
const DAY_MINUTES = 24 * 60;

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const OPEN_MINUTES = toMinutes(siteConfig.hours.open);
export const CLOSE_MINUTES = toMinutes(siteConfig.hours.close);

/** Минуты с полуночи по Бишкеку и полночь текущих суток (как timestamp UTC). */
function localClock(now: Date) {
  const local = now.getTime() + OFFSET_MS;
  const dayStartLocal = Math.floor(local / (DAY_MINUTES * MINUTE_MS)) * DAY_MINUTES * MINUTE_MS;
  return {
    minutes: Math.floor((local - dayStartLocal) / MINUTE_MS),
    dayStartUtc: dayStartLocal - OFFSET_MS,
  };
}

export function isOpenAt(now: Date): boolean {
  const { minutes } = localClock(now);
  return minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES;
}

export interface TimeSlot {
  /** ISO-время начала слота (UTC). */
  value: string;
  day: "today" | "tomorrow";
  /** «18:30» по Бишкеку. */
  label: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const formatMinutes = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

/**
 * Слоты по 30 минут на сегодня и завтра: от открытия + 30 мин до закрытия,
 * но не раньше чем через `scheduleLeadMinutes` от текущего момента.
 */
export function getTimeSlots(now: Date): TimeSlot[] {
  const { dayStartUtc } = localClock(now);
  const earliest = now.getTime() + siteConfig.scheduleLeadMinutes * MINUTE_MS;
  const slots: TimeSlot[] = [];

  (["today", "tomorrow"] as const).forEach((day, dayIndex) => {
    const base = dayStartUtc + dayIndex * DAY_MINUTES * MINUTE_MS;
    for (let m = OPEN_MINUTES + SLOT_MINUTES; m <= CLOSE_MINUTES; m += SLOT_MINUTES) {
      const at = base + m * MINUTE_MS;
      if (at < earliest) continue;
      slots.push({ value: new Date(at).toISOString(), day, label: formatMinutes(m) });
    }
  });
  return slots;
}

export function isValidSlot(value: string, now: Date): boolean {
  return getTimeSlots(now).some((s) => s.value === value);
}

/** Подпись времени заказа по Бишкеку: «18:30». */
export function formatLocalTime(iso: string): string {
  return formatMinutes(localClock(new Date(iso)).minutes);
}
