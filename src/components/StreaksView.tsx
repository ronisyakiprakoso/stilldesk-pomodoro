import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { StudySessionLog, StudyTask, ThemePreference } from '../types';
import {
  formatMinutesHuman,
  formatReadableDate,
  formatSessionTime,
  StreakSummary,
} from '../utils/date';
import { DESK_IMAGES } from '../utils/storage';

interface StreaksViewProps {
  summary: StreakSummary;
  sessions: StudySessionLog[];
  tasks: StudyTask[];
  dailyGoal: number;
  defaultFocusMinutes: number;
  theme: ThemePreference;
  onLogManualSession: (durationMinutes: number, taskId: string | null) => void;
  onDeleteSession: (sessionId: string) => void;
  onReturnToDesk: () => void;
}

export function StreaksView({
  summary,
  sessions,
  tasks,
  dailyGoal,
  defaultFocusMinutes,
  theme,
  onLogManualSession,
  onDeleteSession,
  onReturnToDesk,
}: StreaksViewProps) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualMinutes, setManualMinutes] = useState(defaultFocusMinutes);
  const [manualTaskId, setManualTaskId] = useState<string>(tasks[0]?.id ?? '');

  const maxPomodoros = Math.max(
    dailyGoal,
    ...summary.dailyCountsLast14.map((d) => d.pomodoros),
    4
  );

  const recentSessions = [...sessions]
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, 20);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeMinutes = Math.max(1, Math.min(180, manualMinutes));
    onLogManualSession(safeMinutes, manualTaskId || null);
    setShowManualForm(false);
  };

  const hoveredEntry = summary.dailyCountsLast14.find((d) => d.dateKey === hoveredDay);

  return (
    <div className="space-y-6">
      {/* Atmospheric Study Desk Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#DFE3DC] bg-gradient-to-br from-[#3B5E4E] to-[#23322C] dark:border-[#272F33] dark:from-[#1B2528] dark:to-[#111518]">
        <img
          src={theme === 'dark' ? DESK_IMAGES.evening : DESK_IMAGES.day}
          alt={theme === 'dark' ? 'Quiet evening study desk illuminated by a reading lamp' : 'Sunlit wooden study desk beside linen curtains'}
          referrerPolicy="no-referrer"
          className="h-52 w-full object-cover object-center sm:h-60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#131916]/85 via-[#131916]/45 to-[#131916]/15"
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-7">
          <div>
            <p className="text-xs text-[#D6DFD9]">Focus journal</p>
            <h1 className="mt-1 font-serif text-2xl font-medium tracking-[-0.02em] text-[#FAFBF9] sm:text-3xl text-balance">
              {summary.currentStreak > 0
                ? `${summary.currentStreak}-day steady focus streak`
                : 'Build a quiet daily rhythm'}
            </h1>
            <p className="mt-1 text-sm text-[#DCE4DE] tabular-nums">
              {summary.todayPomodoros} of {dailyGoal} sessions today
              <span className="mx-2 opacity-60" aria-hidden="true">·</span>
              {formatMinutesHuman(summary.totalMinutes)} logged all time
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowManualForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAFBF9] px-4 py-2 text-xs font-medium text-[#1F2622] transition-colors hover:bg-[#EAEFE9] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Log session
            </button>
          </div>
        </div>
      </div>

      {/* Inline manual session logger */}
      {showManualForm && (
        <form
          onSubmit={handleManualSubmit}
          className="flex flex-col gap-3 rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] p-5 sm:flex-row sm:items-end dark:border-[#272F33] dark:bg-[#1A2023]"
        >
          <div className="flex-1">
            <label htmlFor="manual-task" className="block text-xs text-[#5C655F] dark:text-[#98A3A0]">
              Task (optional)
            </label>
            <select
              id="manual-task"
              value={manualTaskId}
              onChange={(e) => setManualTaskId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#DFE3DC] bg-[#F4F5F3] px-3 py-2 text-sm text-[#1F2622] focus:border-[#3B5E4E] focus:outline-none dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9]"
            >
              <option value="">Open study session</option>
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-32">
            <label htmlFor="manual-mins" className="block text-xs text-[#5C655F] dark:text-[#98A3A0]">
              Minutes
            </label>
            <input
              id="manual-mins"
              type="number"
              min={1}
              max={180}
              value={manualMinutes}
              onChange={(e) => setManualMinutes(Number(e.target.value) || defaultFocusMinutes)}
              className="mt-1 w-full rounded-lg border border-[#DFE3DC] bg-[#F4F5F3] px-3 py-2 font-mono text-sm text-[#1F2622] tabular-nums focus:border-[#3B5E4E] focus:outline-none dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9]"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowManualForm(false)}
              className="rounded-lg px-3 py-2 text-xs font-medium text-[#5C655F] hover:bg-[#EEF1ED] cursor-pointer dark:text-[#98A3A0] dark:hover:bg-[#242C30]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#3B5E4E] px-4 py-2 text-xs font-medium text-[#FAFBF9] hover:bg-[#304D40] cursor-pointer dark:bg-[#7FA895] dark:text-[#121916]"
            >
              Save entry
            </button>
          </div>
        </form>
      )}

      {/* 4-column summary stats */}
      <div className="grid grid-cols-2 divide-x divide-y lg:grid-cols-4 lg:divide-y-0 rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] divide-[#E6EAE4] dark:border-[#272F33] dark:bg-[#1A2023] dark:divide-[#252C2F]">
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">Current streak</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1F2622] tabular-nums dark:text-[#F0F4F2]">
            {summary.currentStreak}
            <span className="ml-1.5 font-sans text-sm font-normal text-[#5C655F] dark:text-[#98A3A0]">
              {summary.currentStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">Best streak</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1F2622] tabular-nums dark:text-[#F0F4F2]">
            {summary.bestStreak}
            <span className="ml-1.5 font-sans text-sm font-normal text-[#5C655F] dark:text-[#98A3A0]">
              {summary.bestStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">Last 7 days</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1F2622] tabular-nums dark:text-[#F0F4F2]">
            {summary.weekPomodoros}
            <span className="ml-1.5 font-sans text-sm font-normal text-[#5C655F] dark:text-[#98A3A0]">
              sessions
            </span>
          </p>
          <p className="mt-0.5 text-xs text-[#6B746E] tabular-nums dark:text-[#7E8A87]">
            {formatMinutesHuman(summary.weekMinutes)}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">All time</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1F2622] tabular-nums dark:text-[#F0F4F2]">
            {summary.totalPomodoros}
            <span className="ml-1.5 font-sans text-sm font-normal text-[#5C655F] dark:text-[#98A3A0]">
              sessions
            </span>
          </p>
          <p className="mt-0.5 text-xs text-[#6B746E] tabular-nums dark:text-[#7E8A87]">
            {formatMinutesHuman(summary.totalMinutes)}
          </p>
        </div>
      </div>

      {/* 14-day Focus Rhythm Chart */}
      <section className="rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] p-6 sm:p-7 dark:border-[#272F33] dark:bg-[#1A2023]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-medium text-[#1F2622] dark:text-[#F0F4F2]">
              Last 14 days
            </h2>
            <p className="mt-0.5 text-xs text-[#5C655F] dark:text-[#98A3A0]">
              {hoveredEntry
                ? `${hoveredEntry.shortDate} · ${hoveredEntry.pomodoros} sessions · ${formatMinutesHuman(hoveredEntry.minutes)}`
                : `Daily goal: ${dailyGoal} pomodoros`}
            </p>
          </div>
          <span className="text-xs text-[#6B746E] tabular-nums dark:text-[#7E8A87]">
            Dashed line marks daily goal
          </span>
        </div>

        <div className="relative mt-6 h-48">
          {/* Dashed goal line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#BFC7BC] dark:border-[#3A4549]"
            style={{
              bottom: `${28 + Math.min(100, (dailyGoal / maxPomodoros) * 100) * 0.78}%`,
            }}
          />

          <div className="flex h-full items-end justify-between gap-1.5 sm:gap-2.5">
            {summary.dailyCountsLast14.map((day) => {
              const barPct = day.pomodoros > 0 ? Math.max(8, (day.pomodoros / maxPomodoros) * 78) : 2;
              const metGoal = day.pomodoros >= dailyGoal;
              const isHovered = hoveredDay === day.dateKey;
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onMouseEnter={() => setHoveredDay(day.dateKey)}
                  onMouseLeave={() => setHoveredDay(null)}
                  onFocus={() => setHoveredDay(day.dateKey)}
                  onBlur={() => setHoveredDay(null)}
                  aria-label={`${day.shortDate}: ${day.pomodoros} sessions, ${day.minutes} minutes`}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-2 cursor-default focus:outline-none"
                >
                  <span
                    className={`font-mono text-[10px] tabular-nums transition-opacity ${
                      day.pomodoros > 0 || isHovered
                        ? 'opacity-100 text-[#5C655F] dark:text-[#98A3A0]'
                        : 'opacity-0'
                    }`}
                  >
                    {day.pomodoros}
                  </span>
                  <div
                    className={`w-full max-w-[32px] rounded-t-[4px] transition-all duration-200 ${
                      metGoal
                        ? 'bg-[#3B5E4E] dark:bg-[#7FA895]'
                        : day.pomodoros > 0
                        ? 'bg-[#3B5E4E]/55 dark:bg-[#7FA895]/55'
                        : 'bg-[#E6EAE4] dark:bg-[#262E32]'
                    } ${isHovered ? 'brightness-95 dark:brightness-110' : ''}`}
                    style={{ height: `${barPct}%` }}
                  />
                  <span
                    className={`text-[10px] sm:text-[11px] tabular-nums ${
                      day.isToday
                        ? 'font-medium text-[#1F2622] dark:text-[#F0F4F2]'
                        : 'text-[#6B746E] dark:text-[#7E8A87]'
                    }`}
                  >
                    {day.shortDate.split(' ')[1]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Sessions Table */}
      <section className="rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] p-6 sm:p-7 dark:border-[#272F33] dark:bg-[#1A2023]">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-lg font-medium text-[#1F2622] dark:text-[#F0F4F2]">
            Recent sessions
          </h2>
          <span className="text-xs text-[#5C655F] tabular-nums dark:text-[#98A3A0]">
            {sessions.length} total
          </span>
        </div>

        {recentSessions.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-[#5C655F] dark:text-[#98A3A0]">
              No completed focus sessions yet. Finish a timer session or log one manually to start your streak.
            </p>
            <button
              type="button"
              onClick={onReturnToDesk}
              className="mt-4 rounded-lg bg-[#3B5E4E] px-4 py-2 text-xs font-medium text-[#FAFBF9] transition-colors hover:bg-[#304D40] cursor-pointer dark:bg-[#7FA895] dark:text-[#121916]"
            >
              Return to focus desk
            </button>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6EAE4] text-xs font-medium text-[#5C655F] dark:border-[#252C2F] dark:text-[#98A3A0]">
                  <th className="py-2.5 pr-4 font-medium">Task</th>
                  <th className="py-2.5 px-3 font-medium">Date</th>
                  <th className="py-2.5 px-3 font-medium">Time</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Duration</th>
                  <th className="py-2.5 pl-2 w-9" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE9] dark:divide-[#242C30]">
                {recentSessions.map((session) => (
                  <tr
                    key={session.id}
                    className="group transition-colors hover:bg-[#F3F5F2] dark:hover:bg-[#1E2528]"
                  >
                    <td className="py-3 pr-4 text-[#1F2622] dark:text-[#E7ECE9]">
                      {session.taskTitle}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#5C655F] whitespace-nowrap dark:text-[#98A3A0]">
                      {formatReadableDate(session.date)}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-[#5C655F] tabular-nums whitespace-nowrap dark:text-[#98A3A0]">
                      {formatSessionTime(session.completedAt)}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-xs font-medium text-[#1F2622] tabular-nums whitespace-nowrap dark:text-[#E7ECE9]">
                      {session.durationMinutes}m
                    </td>
                    <td className="py-3 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteSession(session.id)}
                        title="Remove session"
                        aria-label="Remove session from log"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#78827B] opacity-60 transition-opacity hover:bg-[#EFE2DF] hover:text-[#8E3C32] hover:opacity-100 cursor-pointer dark:hover:bg-[#3A2827] dark:hover:text-[#E29A91]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
