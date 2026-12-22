import { ArrowRight } from 'lucide-react';
import { formatMinutesHuman, StreakSummary } from '../utils/date';

interface StreakStatsProps {
  summary: StreakSummary;
  dailyGoal: number;
  longBreakInterval: number;
  focusSessionsSinceLongBreak: number;
  onViewStreaks: () => void;
}

export function StreakStats({
  summary,
  dailyGoal,
  longBreakInterval,
  focusSessionsSinceLongBreak,
  onViewStreaks,
}: StreakStatsProps) {
  const goalProgress = Math.min(100, Math.round((summary.todayPomodoros / Math.max(1, dailyGoal)) * 100));
  const last7 = summary.dailyCountsLast14.slice(-7);

  return (
    <section
      aria-label="Daily focus streak statistics"
      className="rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] dark:border-[#272F33] dark:bg-[#1A2023]"
    >
      <div className="grid grid-cols-2 divide-x divide-y lg:grid-cols-4 lg:divide-y-0 divide-[#E6EAE4] dark:divide-[#252C2F]">
        {/* Metric 1: Current Streak */}
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">Current streak</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1F2622] tabular-nums dark:text-[#F0F4F2]">
            {summary.currentStreak}
            <span className="ml-1.5 font-sans text-sm font-normal text-[#5C655F] dark:text-[#98A3A0]">
              {summary.currentStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1 text-xs text-[#6B746E] tabular-nums dark:text-[#7E8A87]">
            Best: {summary.bestStreak} {summary.bestStreak === 1 ? 'day' : 'days'}
          </p>
        </div>

        {/* Metric 2: Today vs Goal */}
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">Today&apos;s goal</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1F2622] tabular-nums dark:text-[#F0F4F2]">
            {summary.todayPomodoros}
            <span className="ml-1 font-sans text-sm font-normal text-[#5C655F] dark:text-[#98A3A0]">
              / {dailyGoal}
            </span>
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6EAE4] dark:bg-[#273035]">
            <div
              className="h-full rounded-full bg-[#3B5E4E] transition-all duration-300 dark:bg-[#7FA895]"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
        </div>

        {/* Metric 3: Focus Time Today */}
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">Focus time today</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1F2622] tabular-nums dark:text-[#F0F4F2]">
            {formatMinutesHuman(summary.todayMinutes)}
          </p>
          <p className="mt-1 text-xs text-[#6B746E] tabular-nums dark:text-[#7E8A87]">
            Last 7 days: {formatMinutesHuman(summary.weekMinutes)}
          </p>
        </div>

        {/* Metric 4: 7-day cadence & link */}
        <div className="flex flex-col justify-between p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">7-day cadence</p>
            <button
              type="button"
              onClick={onViewStreaks}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#3B5E4E] transition-colors hover:text-[#294337] whitespace-nowrap shrink-0 cursor-pointer dark:text-[#7FA895] dark:hover:text-[#9BC1AF]"
            >
              Details
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-2.5 flex items-end justify-between gap-1.5">
            {last7.map((day) => {
              const active = day.pomodoros > 0;
              return (
                <div
                  key={day.dateKey}
                  className="flex flex-1 flex-col items-center gap-1"
                  title={`${day.shortDate}: ${day.pomodoros} pomodoros (${formatMinutesHuman(day.minutes)})`}
                >
                  <span
                    className={`h-2.5 w-full rounded-[3px] transition-colors ${
                      day.pomodoros >= dailyGoal
                        ? 'bg-[#3B5E4E] dark:bg-[#7FA895]'
                        : active
                        ? 'bg-[#3B5E4E]/50 dark:bg-[#7FA895]/55'
                        : 'bg-[#E6EAE4] dark:bg-[#273035]'
                    }`}
                  />
                  <span
                    className={`text-[10px] ${
                      day.isToday
                        ? 'font-medium text-[#1F2622] dark:text-[#F0F4F2]'
                        : 'text-[#6B746E] dark:text-[#7E8A87]'
                    }`}
                  >
                    {day.label.slice(0, 1)}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-1 text-[11px] text-[#6B746E] tabular-nums dark:text-[#7E8A87]">
            Cycle: {focusSessionsSinceLongBreak % longBreakInterval}/{longBreakInterval} before long break
          </p>
        </div>
      </div>
    </section>
  );
}
