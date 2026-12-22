import { StudySessionLog } from '../types';

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, delta: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + delta);
  return next;
}

export function formatTimeClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatMinutesHuman(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0m';
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function formatShortDayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

export function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatSessionTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export interface StreakSummary {
  currentStreak: number;
  bestStreak: number;
  todayPomodoros: number;
  todayMinutes: number;
  weekPomodoros: number;
  weekMinutes: number;
  totalPomodoros: number;
  totalMinutes: number;
  dailyCountsLast14: {
    dateKey: string;
    label: string;
    shortDate: string;
    pomodoros: number;
    minutes: number;
    isToday: boolean;
  }[];
}

export function computeStreakSummary(sessions: StudySessionLog[]): StreakSummary {
  const byDate = new Map<string, { pomodoros: number; minutes: number }>();

  let totalPomodoros = 0;
  let totalMinutes = 0;

  for (const s of sessions) {
    const existing = byDate.get(s.date) ?? { pomodoros: 0, minutes: 0 };
    existing.pomodoros += 1;
    existing.minutes += s.durationMinutes;
    byDate.set(s.date, existing);
    totalPomodoros += 1;
    totalMinutes += s.durationMinutes;
  }

  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const todayStats = byDate.get(todayKey) ?? { pomodoros: 0, minutes: 0 };

  // Compute current streak: consecutive days ending today (or yesterday if today not started yet)
  let currentStreak = 0;
  let cursor = byDate.has(todayKey) ? today : addDays(today, -1);
  while (true) {
    const key = getLocalDateKey(cursor);
    if ((byDate.get(key)?.pomodoros ?? 0) > 0) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  // Compute best streak across all recorded dates
  const activeDates = Array.from(byDate.keys()).sort();
  let bestStreak = 0;
  let runningStreak = 0;
  let prevDate: Date | null = null;

  for (const key of activeDates) {
    const [y, m, d] = key.split('-').map(Number);
    const current = new Date(y, m - 1, d);
    if (prevDate) {
      const diffMs = current.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        runningStreak += 1;
      } else {
        runningStreak = 1;
      }
    } else {
      runningStreak = 1;
    }
    if (runningStreak > bestStreak) {
      bestStreak = runningStreak;
    }
    prevDate = current;
  }

  // Last 14 days
  const dailyCountsLast14: StreakSummary['dailyCountsLast14'] = [];
  let weekPomodoros = 0;
  let weekMinutes = 0;

  for (let i = 13; i >= 0; i--) {
    const d = addDays(today, -i);
    const key = getLocalDateKey(d);
    const stats = byDate.get(key) ?? { pomodoros: 0, minutes: 0 };
    if (i < 7) {
      weekPomodoros += stats.pomodoros;
      weekMinutes += stats.minutes;
    }
    dailyCountsLast14.push({
      dateKey: key,
      label: formatShortDayLabel(key),
      shortDate: formatReadableDate(key),
      pomodoros: stats.pomodoros,
      minutes: stats.minutes,
      isToday: i === 0,
    });
  }

  return {
    currentStreak,
    bestStreak,
    todayPomodoros: todayStats.pomodoros,
    todayMinutes: todayStats.minutes,
    weekPomodoros,
    weekMinutes,
    totalPomodoros,
    totalMinutes,
    dailyCountsLast14,
  };
}
