import { useState } from 'react';
import { Download, Play, RotateCcw } from 'lucide-react';
import { ChimeVoice, TimerSettings } from '../types';
import { AMBIENCE_VOICES, CHIME_VOICES, playChime } from '../utils/audio';

interface SettingsViewProps {
  settings: TimerSettings;
  onUpdateSettings: (patch: Partial<TimerSettings>) => void;
  onExportData: () => void;
  onResetAllData: () => void;
}

const RHYTHM_PRESETS = [
  { label: 'Classic', focus: 25, shortBreak: 5, longBreak: 15 },
  { label: 'Deep work', focus: 50, shortBreak: 10, longBreak: 20 },
  { label: 'Gentle', focus: 15, shortBreak: 3, longBreak: 10 },
  { label: 'Sprint', focus: 20, shortBreak: 5, longBreak: 12 },
];

export function SettingsView({
  settings,
  onUpdateSettings,
  onExportData,
  onResetAllData,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const clampUpdate = (key: keyof TimerSettings, raw: string, min: number, max: number) => {
    const val = Math.round(Number(raw));
    if (!Number.isFinite(val)) return;
    onUpdateSettings({ [key]: Math.max(min, Math.min(max, val)) });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium tracking-[-0.02em] text-[#1F2622] dark:text-[#F0F4F2]">
          Desk settings
        </h1>
        <p className="mt-1 text-sm text-[#5C655F] dark:text-[#98A3A0]">
          Tune interval durations, gentle audio cues, and desk lighting. Changes save automatically.
        </p>
      </div>

      {/* Section 1: Durations */}
      <section className="rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] p-6 sm:p-7 dark:border-[#272F33] dark:bg-[#1A2023]">
        <h2 className="font-serif text-lg font-medium text-[#1F2622] dark:text-[#F0F4F2]">
          Timer durations
        </h2>

        {/* Quick rhythm presets */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {RHYTHM_PRESETS.map((preset) => {
            const isMatch =
              settings.focusMinutes === preset.focus &&
              settings.shortBreakMinutes === preset.shortBreak &&
              settings.longBreakMinutes === preset.longBreak;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    focusMinutes: preset.focus,
                    shortBreakMinutes: preset.shortBreak,
                    longBreakMinutes: preset.longBreak,
                  })
                }
                className={`rounded-lg border px-3 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isMatch
                    ? 'border-[#3B5E4E] bg-[#3B5E4E] text-[#FAFBF9] dark:border-[#7FA895] dark:bg-[#7FA895] dark:text-[#121916]'
                    : 'border-[#DFE3DC] bg-[#F4F5F3] text-[#1F2622] hover:bg-[#EAEFE9] dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9] dark:hover:bg-[#242C30]'
                }`}
              >
                {preset.label}{' '}
                <span className="ml-1 font-mono opacity-80 tabular-nums">
                  {preset.focus}/{preset.shortBreak}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="focus-mins" className="block text-xs font-medium text-[#5C655F] dark:text-[#98A3A0]">
              Focus (minutes)
            </label>
            <input
              id="focus-mins"
              type="number"
              min={1}
              max={120}
              value={settings.focusMinutes}
              onChange={(e) => clampUpdate('focusMinutes', e.target.value, 1, 120)}
              className="mt-1.5 w-full rounded-lg border border-[#DFE3DC] bg-[#F4F5F3] px-3 py-2 font-mono text-sm text-[#1F2622] tabular-nums focus:border-[#3B5E4E] focus:outline-none dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9] dark:focus:border-[#7FA895]"
            />
          </div>
          <div>
            <label htmlFor="short-mins" className="block text-xs font-medium text-[#5C655F] dark:text-[#98A3A0]">
              Short break (minutes)
            </label>
            <input
              id="short-mins"
              type="number"
              min={1}
              max={30}
              value={settings.shortBreakMinutes}
              onChange={(e) => clampUpdate('shortBreakMinutes', e.target.value, 1, 30)}
              className="mt-1.5 w-full rounded-lg border border-[#DFE3DC] bg-[#F4F5F3] px-3 py-2 font-mono text-sm text-[#1F2622] tabular-nums focus:border-[#3B5E4E] focus:outline-none dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9] dark:focus:border-[#7FA895]"
            />
          </div>
          <div>
            <label htmlFor="long-mins" className="block text-xs font-medium text-[#5C655F] dark:text-[#98A3A0]">
              Long break (minutes)
            </label>
            <input
              id="long-mins"
              type="number"
              min={5}
              max={60}
              value={settings.longBreakMinutes}
              onChange={(e) => clampUpdate('longBreakMinutes', e.target.value, 5, 60)}
              className="mt-1.5 w-full rounded-lg border border-[#DFE3DC] bg-[#F4F5F3] px-3 py-2 font-mono text-sm text-[#1F2622] tabular-nums focus:border-[#3B5E4E] focus:outline-none dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9] dark:focus:border-[#7FA895]"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="long-interval" className="block text-xs font-medium text-[#5C655F] dark:text-[#98A3A0]">
              Long break after (sessions)
            </label>
            <input
              id="long-interval"
              type="number"
              min={2}
              max={8}
              value={settings.longBreakInterval}
              onChange={(e) => clampUpdate('longBreakInterval', e.target.value, 2, 8)}
              className="mt-1.5 w-full rounded-lg border border-[#DFE3DC] bg-[#F4F5F3] px-3 py-2 font-mono text-sm text-[#1F2622] tabular-nums focus:border-[#3B5E4E] focus:outline-none dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9] dark:focus:border-[#7FA895]"
            />
          </div>
          <div>
            <label htmlFor="daily-goal" className="block text-xs font-medium text-[#5C655F] dark:text-[#98A3A0]">
              Daily focus goal (pomodoros)
            </label>
            <input
              id="daily-goal"
              type="number"
              min={1}
              max={16}
              value={settings.dailyGoalPomodoros}
              onChange={(e) => clampUpdate('dailyGoalPomodoros', e.target.value, 1, 16)}
              className="mt-1.5 w-full rounded-lg border border-[#DFE3DC] bg-[#F4F5F3] px-3 py-2 font-mono text-sm text-[#1F2622] tabular-nums focus:border-[#3B5E4E] focus:outline-none dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9] dark:focus:border-[#7FA895]"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Audio Chime Cues & Ambience */}
      <section className="rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] p-6 sm:p-7 dark:border-[#272F33] dark:bg-[#1A2023]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-lg font-medium text-[#1F2622] dark:text-[#F0F4F2]">
              Web Audio chime cues
            </h2>
            <p className="mt-0.5 text-xs text-[#5C655F] dark:text-[#98A3A0]">
              Synthesized softly in your browser — no downloads or external audio needed.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.chimeEnabled}
            onClick={() => onUpdateSettings({ chimeEnabled: !settings.chimeEnabled })}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] ${
              settings.chimeEnabled
                ? 'bg-[#3B5E4E] dark:bg-[#7FA895]'
                : 'bg-[#CBD1C8] dark:bg-[#353F43]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-[#FAFBF9] transition-transform ${
                settings.chimeEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Chime voice selector */}
        <div className="mt-5 divide-y divide-[#ECEFE9] dark:divide-[#242C30]">
          {CHIME_VOICES.map((voice) => {
            const isSelected = settings.chimeVoice === voice.id;
            return (
              <div
                key={voice.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <label className="flex flex-1 items-start gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="chimeVoice"
                    value={voice.id}
                    checked={isSelected}
                    onChange={() => {
                      onUpdateSettings({ chimeVoice: voice.id as ChimeVoice });
                      playChime(voice.id as ChimeVoice, 'focusEnd', settings.chimeVolume);
                    }}
                    className="mt-1 h-4 w-4 accent-[#3B5E4E] dark:accent-[#7FA895]"
                  />
                  <div>
                    <p className="text-sm font-medium text-[#1F2622] dark:text-[#E7ECE9]">
                      {voice.label}
                    </p>
                    <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">
                      {voice.description}
                    </p>
                  </div>
                </label>
                <button
                  type="button"
                  onClick={() => playChime(voice.id, 'focusEnd', settings.chimeVolume)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#DFE3DC] px-2.5 py-1.5 text-xs text-[#5C655F] transition-colors hover:bg-[#EEF1ED] hover:text-[#1F2622] whitespace-nowrap shrink-0 cursor-pointer dark:border-[#30393D] dark:text-[#98A3A0] dark:hover:bg-[#242C30] dark:hover:text-[#F0F4F2]"
                >
                  <Play className="h-3 w-3" />
                  Preview
                </button>
              </div>
            );
          })}
        </div>

        {/* Chime volume slider */}
        <div className="mt-5 pt-4 border-t border-[#E6EAE4] space-y-4 dark:border-[#252C2F]">
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="chime-volume" className="font-medium text-[#5C655F] dark:text-[#98A3A0]">
                Chime volume
              </label>
              <span className="font-mono text-[#1F2622] tabular-nums dark:text-[#E7ECE9]">
                {Math.round(settings.chimeVolume * 100)}%
              </span>
            </div>
            <input
              id="chime-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.chimeVolume}
              onChange={(e) => onUpdateSettings({ chimeVolume: Number(e.target.value) })}
              className="calm-slider mt-2 w-full"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#1F2622] dark:text-[#E7ECE9]">Subtle start cue</p>
              <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">
                Play a soft wooden tone when starting a session
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.startCueEnabled}
              onClick={() => onUpdateSettings({ startCueEnabled: !settings.startCueEnabled })}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                settings.startCueEnabled
                  ? 'bg-[#3B5E4E] dark:bg-[#7FA895]'
                  : 'bg-[#CBD1C8] dark:bg-[#353F43]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-[#FAFBF9] transition-transform ${
                  settings.startCueEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Optional desk ambience */}
        <div className="mt-5 pt-4 border-t border-[#E6EAE4] dark:border-[#252C2F]">
          <p className="text-sm font-medium text-[#1F2622] dark:text-[#E7ECE9]">
            Calming desk ambience
          </p>
          <p className="mt-0.5 text-xs text-[#5C655F] dark:text-[#98A3A0]">
            Plays softly right away when selected so you can study or preview anytime
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {AMBIENCE_VOICES.map((opt) => {
              const selected = settings.ambienceMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ ambienceMode: opt.id })}
                  className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#3B5E4E] bg-[#EEF2EE] dark:border-[#7FA895] dark:bg-[#212B28]'
                      : 'border-[#DFE3DC] bg-transparent hover:bg-[#F3F5F2] dark:border-[#30393D] dark:hover:bg-[#1F272A]'
                  }`}
                >
                  <p className="text-xs font-medium text-[#1F2622] dark:text-[#E7ECE9]">
                    {opt.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C655F] dark:text-[#98A3A0]">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>

          {settings.ambienceMode !== 'off' && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="ambience-volume" className="font-medium text-[#5C655F] dark:text-[#98A3A0]">
                  Ambience volume
                </label>
                <span className="font-mono text-[#1F2622] tabular-nums dark:text-[#E7ECE9]">
                  {Math.round(settings.ambienceVolume * 100)}%
                </span>
              </div>
              <input
                id="ambience-volume"
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={settings.ambienceVolume}
                onChange={(e) => onUpdateSettings({ ambienceVolume: Number(e.target.value) })}
                className="calm-slider mt-2 w-full"
              />
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Flow & Appearance */}
      <section className="rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] p-6 sm:p-7 divide-y divide-[#ECEFE9] dark:border-[#272F33] dark:bg-[#1A2023] dark:divide-[#242C30]">
        <h2 className="font-serif text-lg font-medium text-[#1F2622] pb-4 dark:text-[#F0F4F2]">
          Flow &amp; appearance
        </h2>

        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-sm text-[#1F2622] dark:text-[#E7ECE9]">Auto-start breaks</p>
            <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">
              Begin your break timer automatically after a focus session finishes
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.autoStartBreaks}
            onClick={() => onUpdateSettings({ autoStartBreaks: !settings.autoStartBreaks })}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              settings.autoStartBreaks
                ? 'bg-[#3B5E4E] dark:bg-[#7FA895]'
                : 'bg-[#CBD1C8] dark:bg-[#353F43]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-[#FAFBF9] transition-transform ${
                settings.autoStartBreaks ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-sm text-[#1F2622] dark:text-[#E7ECE9]">Auto-start next focus session</p>
            <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">
              Start focusing again automatically once a break ends
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.autoStartFocus}
            onClick={() => onUpdateSettings({ autoStartFocus: !settings.autoStartFocus })}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              settings.autoStartFocus
                ? 'bg-[#3B5E4E] dark:bg-[#7FA895]'
                : 'bg-[#CBD1C8] dark:bg-[#353F43]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-[#FAFBF9] transition-transform ${
                settings.autoStartFocus ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 pt-4">
          <div>
            <p className="text-sm text-[#1F2622] dark:text-[#E7ECE9]">Desk lighting</p>
            <p className="text-xs text-[#5C655F] dark:text-[#98A3A0]">
              Choose between calm daylight paper and quiet evening slate
            </p>
          </div>
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#EEF1ED] p-1 dark:bg-[#14181A]">
            {(['light', 'dark'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onUpdateSettings({ theme: mode })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  settings.theme === mode
                    ? 'bg-[#FAFBF9] text-[#1F2622] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#242C30] dark:text-[#F0F4F2]'
                    : 'text-[#5C655F] hover:text-[#1F2622] dark:text-[#98A3A0] dark:hover:text-[#E7ECE9]'
                }`}
              >
                {mode === 'light' ? 'Daylight' : 'Evening'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Data */}
      <section className="rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] p-6 sm:p-7 dark:border-[#272F33] dark:bg-[#1A2023]">
        <h2 className="font-serif text-lg font-medium text-[#1F2622] dark:text-[#F0F4F2]">
          Local data
        </h2>
        <p className="mt-1 text-xs text-[#5C655F] dark:text-[#98A3A0]">
          Your tasks, streaks, and preferences are stored locally in this browser.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportData}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DFE3DC] bg-[#F4F5F3] px-4 py-2 text-xs font-medium text-[#1F2622] transition-colors hover:bg-[#EAEFE9] cursor-pointer dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9] dark:hover:bg-[#242C30]"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON backup
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#8E3C32] transition-colors hover:bg-[#F5E8E6] cursor-pointer dark:text-[#E29A91] dark:hover:bg-[#352423]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset all data
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#8E3C32] dark:text-[#E29A91]">Clear all tasks and streaks?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="rounded-md bg-[#8E3C32] px-3 py-1.5 font-medium text-[#FAFBF9] hover:bg-[#77322A] cursor-pointer"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-md px-2.5 py-1.5 text-[#5C655F] hover:bg-[#EEF1ED] cursor-pointer dark:text-[#98A3A0] dark:hover:bg-[#242C30]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
