import { Minimize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { StudyTask, ThemePreference, TimerMode } from '../types';
import { formatTimeClock } from '../utils/date';
import { DESK_IMAGES } from '../utils/storage';

interface ZenOverlayProps {
  mode: TimerMode;
  secondsLeft: number;
  isRunning: boolean;
  activeTask: StudyTask | null;
  chimeEnabled: boolean;
  theme: ThemePreference;
  onToggleRun: () => void;
  onReset: () => void;
  onToggleChime: () => void;
  onClose: () => void;
}

const MODE_HEADINGS: Record<TimerMode, string> = {
  focus: 'Focus session',
  shortBreak: 'Short break',
  longBreak: 'Long break',
};

export function ZenOverlay({
  mode,
  secondsLeft,
  isRunning,
  activeTask,
  chimeEnabled,
  theme,
  onToggleRun,
  onReset,
  onToggleChime,
  onClose,
}: ZenOverlayProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen calm study desk"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#141A18] text-[#FAFBF9]"
    >
      {/* Ambient desk photography */}
      <img
        src={theme === 'dark' ? DESK_IMAGES.evening : DESK_IMAGES.day}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0F1412]/55 via-[#0F1412]/50 to-[#0F1412]/72"
      />

      {/* Minimal top strip */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <span className="font-serif text-lg font-medium tracking-[-0.02em] text-[#FAFBF9]">
          Stilldesk
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-lg bg-[#FAFBF9]/14 px-3.5 py-2 text-xs font-medium text-[#FAFBF9] backdrop-blur-sm transition-colors hover:bg-[#FAFBF9]/24 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFBF9]"
        >
          <Minimize2 className="h-3.5 w-3.5" />
          Exit quiet view
        </button>
      </div>

      {/* Centered clock */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center">
        <p className="text-sm font-medium text-[#E0E7E2]">{MODE_HEADINGS[mode]}</p>
        <p className="mt-4 font-mono text-[clamp(4.25rem,14vw,8.5rem)] font-medium leading-none tracking-[-0.04em] text-[#FAFBF9] tabular-nums select-none">
          {formatTimeClock(secondsLeft)}
        </p>
        <p className="mt-5 max-w-lg text-sm text-[#E4EAE6] sm:text-base">
          {activeTask ? activeTask.title : 'Open study session'}
        </p>

        <div className="mt-10 flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset timer"
            className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#FAFBF9]/14 text-[#FAFBF9] backdrop-blur-sm transition-colors hover:bg-[#FAFBF9]/24 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleRun}
            className="inline-flex h-12 min-w-[150px] items-center justify-center gap-2 rounded-lg bg-[#FAFBF9] px-7 text-sm font-medium text-[#1F2622] transition-colors hover:bg-[#EAEFE9] cursor-pointer"
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Start
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleChime}
            aria-label={chimeEnabled ? 'Mute chime cues' : 'Enable chime cues'}
            className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#FAFBF9]/14 text-[#FAFBF9] backdrop-blur-sm transition-colors hover:bg-[#FAFBF9]/24 cursor-pointer"
          >
            {chimeEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Quiet shortcut hint */}
      <div className="relative z-10 px-6 py-5 text-center text-xs text-[#DCE4DE]/80">
        Space to start or pause · R to reset · Esc to return
      </div>
    </div>
  );
}
