import {
  Maximize2,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Sun,
  Volume2,
  VolumeX,
  CloudRain,
} from 'lucide-react';
import { AmbienceMode, StudyTask, TimerMode, TimerSettings } from '../types';
import { formatTimeClock } from '../utils/date';

interface TimerPanelProps {
  mode: TimerMode;
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  activeTask: StudyTask | null;
  focusSessionsSinceLongBreak: number;
  settings: TimerSettings;
  onSelectMode: (mode: TimerMode) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onSkip: () => void;
  onAdjustDuration: (deltaMinutes: number) => void;
  onToggleChime: () => void;
  onCycleAmbience: () => void;
  onSelectAmbience: (mode: AmbienceMode) => void;
  onAmbienceVolumeChange: (volume: number) => void;
  onToggleTheme: () => void;
  onOpenZen: () => void;
  onOpenSettings: () => void;
}

const MODE_LABELS: { id: TimerMode; label: string }[] = [
  { id: 'focus', label: 'Focus' },
  { id: 'shortBreak', label: 'Short break' },
  { id: 'longBreak', label: 'Long break' },
];

const MODE_ACCENT: Record<TimerMode, { stroke: string; buttonBg: string; buttonHover: string; darkStroke: string; darkBg: string; darkHover: string }> = {
  focus: {
    stroke: '#3B5E4E',
    buttonBg: 'bg-[#3B5E4E]',
    buttonHover: 'hover:bg-[#304D40]',
    darkStroke: '#7FA895',
    darkBg: 'dark:bg-[#7FA895]',
    darkHover: 'dark:hover:bg-[#91B7A5]',
  },
  shortBreak: {
    stroke: '#466675',
    buttonBg: 'bg-[#466675]',
    buttonHover: 'hover:bg-[#3A5663]',
    darkStroke: '#86B0C2',
    darkBg: 'dark:bg-[#86B0C2]',
    darkHover: 'dark:hover:bg-[#9AC0D0]',
  },
  longBreak: {
    stroke: '#6C5F52',
    buttonBg: 'bg-[#6C5F52]',
    buttonHover: 'hover:bg-[#5A4F44]',
    darkStroke: '#B8A590',
    darkBg: 'dark:bg-[#B8A590]',
    darkHover: 'dark:hover:bg-[#C6B5A2]',
  },
};

const AMBIENCE_LABELS: Record<AmbienceMode, string> = {
  off: 'Ambience off',
  rain: 'Soft rain',
  waves: 'Ocean waves',
  forest: 'Calm breeze',
  brown: 'Warm noise',
};

const AMBIENCE_QUICK_LIST: { id: AmbienceMode; label: string }[] = [
  { id: 'rain', label: 'Rain' },
  { id: 'waves', label: 'Waves' },
  { id: 'forest', label: 'Breeze' },
  { id: 'brown', label: 'Warm' },
];

export function TimerPanel({
  mode,
  secondsLeft,
  totalSeconds,
  isRunning,
  activeTask,
  focusSessionsSinceLongBreak,
  settings,
  onSelectMode,
  onToggleRun,
  onReset,
  onSkip,
  onAdjustDuration,
  onToggleChime,
  onCycleAmbience,
  onSelectAmbience,
  onAmbienceVolumeChange,
  onToggleTheme,
  onOpenZen,
  onOpenSettings,
}: TimerPanelProps) {
  const safeTotal = Math.max(1, totalSeconds);
  const progress = 1 - Math.min(1, Math.max(0, secondsLeft / safeTotal));
  const size = 288;
  const strokeWidth = 4;
  const radius = (size - 28) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const accent = MODE_ACCENT[mode];

  // Quiet clock end time while running
  const finishTimeLabel = (() => {
    if (!isRunning || secondsLeft <= 0) return null;
    const end = new Date(Date.now() + secondsLeft * 1000);
    return end.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  })();

  const cycleDisplay =
    mode === 'focus'
      ? `Session ${(focusSessionsSinceLongBreak % settings.longBreakInterval) + 1} of ${settings.longBreakInterval}`
      : mode === 'shortBreak'
      ? 'Rest your eyes and stretch'
      : 'Step away from the desk';

  const currentModeMinutes =
    mode === 'focus'
      ? settings.focusMinutes
      : mode === 'shortBreak'
      ? settings.shortBreakMinutes
      : settings.longBreakMinutes;

  // Minimalist 12-hour analog clock ticks
  const tickIndices = Array.from({ length: 60 }, (_, i) => i);

  return (
    <section
      aria-label="Pomodoro focus timer"
      className="flex flex-col justify-between rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] p-6 sm:p-8 dark:border-[#272F33] dark:bg-[#1A2023]"
    >
      {/* Mode selector + quiet utility icons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Timer mode"
          className="inline-flex items-center gap-1 rounded-lg bg-[#EEF1ED] p-1 dark:bg-[#14181A]"
        >
          {MODE_LABELS.map((item) => {
            const isSelected = mode === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => onSelectMode(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] dark:focus-visible:ring-[#7FA895] ${
                  isSelected
                    ? 'bg-[#FAFBF9] text-[#1F2622] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#242C30] dark:text-[#F0F4F2]'
                    : 'text-[#5C655F] hover:text-[#1F2622] dark:text-[#98A3A0] dark:hover:text-[#E7ECE9]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleTheme}
            title={settings.theme === 'dark' ? 'Switch to daylight desk' : 'Switch to evening desk'}
            aria-label={settings.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5C655F] transition-colors hover:bg-[#EEF1ED] hover:text-[#1F2622] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] dark:text-[#98A3A0] dark:hover:bg-[#242C30] dark:hover:text-[#F0F4F2]"
          >
            {settings.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenZen}
            title="Expand quiet desk view"
            aria-label="Open full-screen calm desk view"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5C655F] transition-colors hover:bg-[#EEF1ED] hover:text-[#1F2622] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] dark:text-[#98A3A0] dark:hover:bg-[#242C30] dark:hover:text-[#F0F4F2]"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Focal circular desk clock */}
      <div className="my-8 flex flex-col items-center justify-center">
        <div className="relative flex h-[288px] w-[288px] items-center justify-center">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="overflow-visible"
            aria-hidden="true"
          >
            {/* Subtle minute tick ring */}
            <g transform={`translate(${size / 2}, ${size / 2})`}>
              {tickIndices.map((i) => {
                const isMajor = i % 5 === 0;
                const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
                const inner = radius - (isMajor ? 14 : 9);
                const outer = radius - 6;
                const x1 = Math.cos(angle) * inner;
                const y1 = Math.sin(angle) * inner;
                const x2 = Math.cos(angle) * outer;
                const y2 = Math.sin(angle) * outer;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="currentColor"
                    strokeWidth={isMajor ? 1.5 : 1}
                    className={
                      isMajor
                        ? 'text-[#C5CBC2] dark:text-[#3E494D]'
                        : 'text-[#E3E7E1] dark:text-[#283034]'
                    }
                  />
                );
              })}
            </g>

            {/* Base ring track */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-[#E6EAE4] dark:text-[#262E32]"
            />

            {/* Progress arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={settings.theme === 'dark' ? accent.darkStroke : accent.stroke}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              className="transition-[stroke-dashoffset] duration-700 ease-out"
            />
          </svg>

          {/* Center readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none">
            <span
              className="font-mono text-[56px] font-medium leading-none tracking-[-0.03em] text-[#1F2622] tabular-nums dark:text-[#F0F4F2]"
              aria-live="off"
            >
              {formatTimeClock(secondsLeft)}
            </span>

            <div className="mt-3 flex items-center gap-2 text-xs text-[#5C655F] dark:text-[#98A3A0]">
              <span>{cycleDisplay}</span>
              {finishTimeLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Ends {finishTimeLabel}</span>
                </>
              )}
            </div>

            {/* Inline quick duration nudge when paused */}
            {!isRunning && (
              <div className="mt-3 flex items-center gap-1.5 text-xs text-[#5C655F] dark:text-[#98A3A0]">
                <button
                  type="button"
                  onClick={() => onAdjustDuration(-5)}
                  aria-label="Decrease duration by 5 minutes"
                  disabled={currentModeMinutes <= 5}
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-[#DFE3DC] text-[#5C655F] transition-colors hover:bg-[#EEF1ED] hover:text-[#1F2622] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer dark:border-[#323B40] dark:text-[#98A3A0] dark:hover:bg-[#242C30] dark:hover:text-[#F0F4F2]"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  title="Customize durations"
                  className="px-1.5 py-0.5 font-mono text-[11px] tabular-nums transition-colors hover:text-[#1F2622] cursor-pointer dark:hover:text-[#F0F4F2]"
                >
                  {currentModeMinutes}m
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustDuration(5)}
                  aria-label="Increase duration by 5 minutes"
                  disabled={currentModeMinutes >= (mode === 'focus' ? 120 : 60)}
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-[#DFE3DC] text-[#5C655F] transition-colors hover:bg-[#EEF1ED] hover:text-[#1F2622] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer dark:border-[#323B40] dark:text-[#98A3A0] dark:hover:bg-[#242C30] dark:hover:text-[#F0F4F2]"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Transport controls */}
        <div className="mt-7 flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            title="Reset timer (R)"
            aria-label="Reset timer"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#DFE3DC] bg-[#FAFBF9] text-[#5C655F] transition-colors hover:bg-[#EEF1ED] hover:text-[#1F2622] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] dark:border-[#323B40] dark:bg-[#1E2528] dark:text-[#98A3A0] dark:hover:bg-[#273035] dark:hover:text-[#F0F4F2]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleRun}
            className={`inline-flex h-11 min-w-[144px] items-center justify-center gap-2 rounded-lg px-7 text-sm font-medium text-[#FAFBF9] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#3B5E4E] dark:text-[#121916] dark:focus-visible:ring-offset-[#1A2023] ${accent.buttonBg} ${accent.buttonHover} ${accent.darkBg} ${accent.darkHover}`}
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                {secondsLeft < totalSeconds && secondsLeft > 0 ? 'Resume' : 'Start'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSkip}
            title={mode === 'focus' ? 'Complete & move to break' : 'Skip to focus'}
            aria-label={mode === 'focus' ? 'Complete session early and take break' : 'Skip break and start focus'}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#DFE3DC] bg-[#FAFBF9] text-[#5C655F] transition-colors hover:bg-[#EEF1ED] hover:text-[#1F2622] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] dark:border-[#323B40] dark:bg-[#1E2528] dark:text-[#98A3A0] dark:hover:bg-[#273035] dark:hover:text-[#F0F4F2]"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bottom hairline strip: active task & audio quick controls */}
      <div className="border-t border-[#E6EAE4] pt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between dark:border-[#252C2F]">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">
            {mode === 'focus' ? 'Working on' : 'Up next'}
          </p>
          <p className="mt-0.5 truncate text-sm font-medium text-[#1F2622] dark:text-[#E7ECE9]">
            {activeTask ? (
              <>
                {activeTask.title}
                <span className="ml-2 font-mono text-xs font-normal text-[#5C655F] tabular-nums dark:text-[#98A3A0]">
                  {activeTask.completedPomodoros}/{activeTask.estimatedPomodoros}
                </span>
              </>
            ) : (
              <span className="font-normal text-[#5C655F] dark:text-[#98A3A0]">
                Open study session · pick a task from your list
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs">
          <button
            type="button"
            onClick={onToggleChime}
            title="Toggle completion chime (M)"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] ${
              settings.chimeEnabled
                ? 'text-[#1F2622] hover:bg-[#EEF1ED] dark:text-[#E7ECE9] dark:hover:bg-[#242C30]'
                : 'text-[#5C655F] hover:bg-[#EEF1ED] dark:text-[#86918E] dark:hover:bg-[#242C30]'
            }`}
          >
            {settings.chimeEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span>{settings.chimeEnabled ? 'Chime on' : 'Muted'}</span>
          </button>

          <span aria-hidden="true" className="text-[#D2D7CE] dark:text-[#333C40]">
            ·
          </span>

          <button
            type="button"
            onClick={onCycleAmbience}
            title="Cycle calming desk sound"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] ${
              settings.ambienceMode !== 'off'
                ? 'text-[#3B5E4E] font-medium hover:bg-[#EEF1ED] dark:text-[#7FA895] dark:hover:bg-[#242C30]'
                : 'text-[#5C655F] hover:bg-[#EEF1ED] dark:text-[#86918E] dark:hover:bg-[#242C30]'
            }`}
          >
            <CloudRain className="h-3.5 w-3.5" />
            <span>{AMBIENCE_LABELS[settings.ambienceMode]}</span>
          </button>
        </div>
      </div>

      {/* Inline calming sound bar when ambience is active */}
      {settings.ambienceMode !== 'off' && (
        <div className="mt-3 pt-3 border-t border-[#ECEFE9] flex flex-wrap items-center justify-between gap-3 text-xs dark:border-[#242C30]">
          <div className="flex flex-wrap items-center gap-1">
            {AMBIENCE_QUICK_LIST.map((item) => {
              const active = settings.ambienceMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectAmbience(item.id)}
                  className={`rounded-md px-2.5 py-1 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#EEF2EE] font-medium text-[#3B5E4E] dark:bg-[#212B28] dark:text-[#7FA895]'
                      : 'text-[#5C655F] hover:bg-[#EEF1ED] hover:text-[#1F2622] dark:text-[#98A3A0] dark:hover:bg-[#242C30] dark:hover:text-[#F0F4F2]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onSelectAmbience('off')}
              className="rounded-md px-2 py-1 text-xs text-[#6B746E] hover:bg-[#EEF1ED] hover:text-[#1F2622] whitespace-nowrap shrink-0 cursor-pointer dark:text-[#86918E] dark:hover:bg-[#242C30] dark:hover:text-[#F0F4F2]"
            >
              Off
            </button>
          </div>

          <div className="flex items-center gap-2 min-w-[140px]">
            <Volume2 className="h-3.5 w-3.5 text-[#5C655F] shrink-0 dark:text-[#98A3A0]" />
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              aria-label="Ambience volume"
              value={settings.ambienceVolume}
              onChange={(e) => onAmbienceVolumeChange(Number(e.target.value))}
              className="calm-slider w-24"
            />
            <span className="w-8 text-right font-mono text-[11px] text-[#5C655F] tabular-nums dark:text-[#98A3A0]">
              {Math.round(settings.ambienceVolume * 100)}%
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
