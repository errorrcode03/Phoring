import { useEffect, useState } from 'react';
import { cafe, type CafeHour } from '../data/cafe';

export type OpeningStatus = {
  isOpen: boolean;
  statusText: string;
  detailText: string;
  label: string;
};

type TimeInterval = {
  start: number;
  end: number;
};

const CAFE_TIME_ZONE = 'Asia/Kolkata';
const REFRESH_INTERVAL_MS = 30_000;
const MINUTES_PER_DAY = 1440;

const FULL_DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const DAY_ALIASES: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
};

const SHORT_WEEKDAY_TO_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function parseDayToken(raw: string): number | null {
  const key = raw.trim().toLowerCase().replace(/\.$/, '');
  return key in DAY_ALIASES ? DAY_ALIASES[key] : null;
}

function parseDaysSpec(raw: string): number[] | null {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === 'daily' || normalized === 'every day' || normalized === 'everyday') {
    return [0, 1, 2, 3, 4, 5, 6];
  }

  const days = new Set<number>();
  const segments = raw.split(/\s*(?:,|&|\band\b)\s*/i);

  for (const segment of segments) {
    const trimmed = segment.trim();
    if (!trimmed) return null;

    const rangeParts = trimmed.split(/\s*(?:–|—|-|\bto\b)\s*/i);
    if (rangeParts.length === 1) {
      const day = parseDayToken(rangeParts[0]);
      if (day === null) return null;
      days.add(day);
    } else if (rangeParts.length === 2) {
      const start = parseDayToken(rangeParts[0]);
      const end = parseDayToken(rangeParts[1]);
      if (start === null || end === null) return null;

      let cursor = start;
      for (let count = 0; count < 7; count += 1) {
        days.add(cursor);
        if (cursor === end) break;
        cursor = (cursor + 1) % 7;
      }
    } else {
      return null;
    }
  }

  return days.size > 0 ? Array.from(days) : null;
}

function parseTimePoint(raw: string): number | null {
  const match = raw.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!match) return null;

  let hour = Number(match[1]);
  const minute = match[2] ? Number(match[2]) : 0;
  const meridiem = match[3]?.toLowerCase();

  if (!Number.isInteger(hour) || !Number.isInteger(minute) || minute < 0 || minute >= 60) {
    return null;
  }

  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    if (meridiem === 'am') {
      hour = hour === 12 ? 0 : hour;
    } else {
      hour = hour === 12 ? 12 : hour + 12;
    }
  } else {
    if (hour === 24 && minute === 0) return MINUTES_PER_DAY;
    if (hour < 0 || hour > 23) return null;
  }

  return hour * 60 + minute;
}

function parseTimeRange(raw: string): TimeInterval[] | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^closed$/i.test(trimmed)) return [];
  if (/^(?:open\s*)?24\s*(?:hours?|hrs?)$/i.test(trimmed)) {
    return [{ start: 0, end: MINUTES_PER_DAY }];
  }

  const rangeParts = trimmed.split(/\s*(?:–|—|-|\bto\b)\s*/i);
  if (rangeParts.length !== 2) return null;

  const start = parseTimePoint(rangeParts[0]);
  let end = parseTimePoint(rangeParts[1]);
  if (start === null || end === null) return null;

  if (end <= start) {
    end += MINUTES_PER_DAY;
  }

  return [{ start, end }];
}

function buildWeeklySchedule(hours: readonly CafeHour[]): Map<number, TimeInterval[]> | null {
  if (!Array.isArray(hours) || hours.length === 0) return null;

  const schedule = new Map<number, TimeInterval[]>();
  for (let day = 0; day < 7; day += 1) {
    schedule.set(day, []);
  }

  let hasOpenInterval = false;

  for (const entry of hours) {
    const days = parseDaysSpec(entry.days);
    const intervals = parseTimeRange(entry.time);
    if (!days || !intervals) return null;

    if (intervals.length > 0) hasOpenInterval = true;

    for (const day of days) {
      const existing = schedule.get(day) ?? [];
      existing.push(...intervals);
      existing.sort((a, b) => a.start - b.start);
      schedule.set(day, existing);
    }
  }

  return hasOpenInterval ? schedule : null;
}

function formatTime12h(totalMinutes: number): string {
  const normalized = ((totalMinutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hour24 = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const period = hour24 >= 12 ? 'pm' : 'am';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

function getZonedDayAndMinutes(
  now: Date,
  timeZone: string,
): { day: number; minutes: number } | null {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    }).formatToParts(now);

    const weekdayPart = parts.find((part) => part.type === 'weekday')?.value;
    const hourPart = parts.find((part) => part.type === 'hour')?.value;
    const minutePart = parts.find((part) => part.type === 'minute')?.value;

    if (!weekdayPart || hourPart === undefined || minutePart === undefined) return null;

    const day = SHORT_WEEKDAY_TO_INDEX[weekdayPart];
    const hour = Number(hourPart) % 24;
    const minute = Number(minutePart);

    if (day === undefined || !Number.isFinite(hour) || !Number.isFinite(minute)) {
      return null;
    }

    return { day, minutes: hour * 60 + minute };
  } catch {
    return null;
  }
}

export function getOpeningStatus(
  hours: readonly CafeHour[],
  now: Date = new Date(),
  timeZone: string = CAFE_TIME_ZONE,
): OpeningStatus | null {
  const schedule = buildWeeklySchedule(hours);
  if (!schedule) return null;

  const zoned = getZonedDayAndMinutes(now, timeZone);
  if (!zoned) return null;

  const { day, minutes } = zoned;
  const yesterday = (day + 6) % 7;

  // Check overnight interval carried over from yesterday.
  for (const interval of schedule.get(yesterday) ?? []) {
    if (interval.end > MINUTES_PER_DAY && minutes + MINUTES_PER_DAY < interval.end) {
      const detailText = `Closes at ${formatTime12h(interval.end)}`;
      return {
        isOpen: true,
        statusText: 'Open now',
        detailText,
        label: `Open now · ${detailText}`,
      };
    }
  }

  // Check today's active intervals.
  const todayIntervals = schedule.get(day) ?? [];
  for (const interval of todayIntervals) {
    if (minutes >= interval.start && minutes < interval.end) {
      const detailText =
        interval.start === 0 && interval.end === MINUTES_PER_DAY
          ? 'Open 24 hours'
          : `Closes at ${formatTime12h(interval.end)}`;
      return {
        isOpen: true,
        statusText: 'Open now',
        detailText,
        label: `Open now · ${detailText}`,
      };
    }
  }

  // Closed now: check for a later opening today.
  const laterToday = todayIntervals.find((interval) => interval.start > minutes);
  if (laterToday) {
    const detailText = `Opens today at ${formatTime12h(laterToday.start)}`;
    return {
      isOpen: false,
      statusText: 'Closed',
      detailText,
      label: `Closed · ${detailText}`,
    };
  }

  // Otherwise check the next 7 days.
  for (let offset = 1; offset <= 7; offset += 1) {
    const targetDay = (day + offset) % 7;
    const nextInterval = (schedule.get(targetDay) ?? [])[0];
    if (nextInterval) {
      const when = offset === 1 ? 'tomorrow' : FULL_DAY_NAMES[targetDay];
      const detailText = `Opens ${when} at ${formatTime12h(nextInterval.start)}`;
      return {
        isOpen: false,
        statusText: 'Closed',
        detailText,
        label: `Closed · ${detailText}`,
      };
    }
  }

  return null;
}

export function useOpeningStatus(): OpeningStatus | null {
  const [status, setStatus] = useState<OpeningStatus | null>(() =>
    getOpeningStatus(cafe.hours),
  );

  useEffect(() => {
    const refresh = () => {
      setStatus(getOpeningStatus(cafe.hours));
    };

    refresh();
    const timer = window.setInterval(refresh, REFRESH_INTERVAL_MS);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return status;
}
