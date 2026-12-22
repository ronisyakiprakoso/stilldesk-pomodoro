import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Header } from './components/Header';
import { SettingsView } from './components/SettingsView';
import { StreakStats } from './components/StreakStats';
import { StreaksView } from './components/StreaksView';
import { TaskChecklist } from './components/TaskChecklist';
import { TimerPanel } from './components/TimerPanel';
import { ZenOverlay } from './components/ZenOverlay';
import {
  AmbienceMode,
  AppState,
  NavTab,
  StudySessionLog,
  StudyTask,
  TimerMode,
  TimerSettings,
} from './types';
import { playChime, setAmbience, stopAmbience } from './utils/audio';
import { computeStreakSummary, formatTimeClock, getLocalDateKey } from './utils/date';
import { getDefaultState, loadState, saveState } from './utils/storage';

function getDurationSeconds(mode: TimerMode, settings: TimerSettings): number {
  if (mode === 'focus') return settings.focusMinutes * 60;
  if (mode === 'shortBreak') return settings.shortBreakMinutes * 60;
  return settings.longBreakMinutes * 60;
}

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('desk');
  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getDurationSeconds('focus', appState.settings)
  );
  const [isRunning, setIsRunning] = useState(false);
  const [zenOpen, setZenOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const endTimeRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, 4500);
  }, []);

  // Persist appState to localStorage
  useEffect(() => {
    saveState(appState);
  }, [appState]);

  // Apply dark class to <html> for Tailwind v4 custom-variant dark
  useEffect(() => {
    const root = document.documentElement;
    if (appState.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [appState.settings.theme]);

  // Sync calming background ambience whenever an ambience mode is active
  useEffect(() => {
    if (appState.settings.ambienceMode !== 'off') {
      setAmbience(appState.settings.ambienceMode, appState.settings.ambienceVolume);
    } else {
      stopAmbience();
    }
  }, [appState.settings.ambienceMode, appState.settings.ambienceVolume]);

  // Stop ambience on unmount
  useEffect(() => {
    return () => {
      stopAmbience();
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  // Keep browser tab title updated while running
  useEffect(() => {
    if (isRunning) {
      const label =
        mode === 'focus' ? 'Focus' : mode === 'shortBreak' ? 'Short break' : 'Long break';
      document.title = `${formatTimeClock(secondsLeft)} · ${label} — Stilldesk`;
    } else {
      document.title = 'Stilldesk — Calm Focus Timer & Study Desk';
    }
  }, [isRunning, secondsLeft, mode]);

  const activeTask = useMemo(() => {
    return appState.tasks.find((t) => t.id === appState.activeTaskId) ?? null;
  }, [appState.tasks, appState.activeTaskId]);

  const streakSummary = useMemo(
    () => computeStreakSummary(appState.sessions),
    [appState.sessions]
  );

  const totalSecondsForMode = getDurationSeconds(mode, appState.settings);

  const completeCurrentSession = useCallback(
    (triggeredBySkip = false) => {
      setIsRunning(false);
      endTimeRef.current = null;

      if (mode === 'focus') {
        const nextCount = appState.focusSessionsSinceLongBreak + 1;
        const shouldTakeLongBreak =
          nextCount % Math.max(2, appState.settings.longBreakInterval) === 0;
        const nextMode: TimerMode = shouldTakeLongBreak ? 'longBreak' : 'shortBreak';
        const nextSeconds = getDurationSeconds(nextMode, appState.settings);

        const logEntry: StudySessionLog = {
          id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          date: getLocalDateKey(),
          completedAt: new Date().toISOString(),
          durationMinutes: appState.settings.focusMinutes,
          taskId: activeTask?.id ?? null,
          taskTitle: activeTask?.title ?? 'Open study session',
          mode: 'focus',
        };

        setAppState((prev) => ({
          ...prev,
          sessions: [logEntry, ...prev.sessions],
          focusSessionsSinceLongBreak: nextCount,
          tasks: activeTask
            ? prev.tasks.map((t) =>
                t.id === activeTask.id
                  ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
                  : t
              )
            : prev.tasks,
        }));

        if (appState.settings.chimeEnabled && !triggeredBySkip) {
          playChime(appState.settings.chimeVoice, 'focusEnd', appState.settings.chimeVolume);
        }

        setMode(nextMode);
        setSecondsLeft(nextSeconds);
        showNotice(
          shouldTakeLongBreak
            ? 'Focus session complete. Time for a longer rest.'
            : 'Focus session complete. Take a calm short break.'
        );

        if (appState.settings.autoStartBreaks && !triggeredBySkip) {
          endTimeRef.current = Date.now() + nextSeconds * 1000;
          setIsRunning(true);
        }
      } else {
        const nextSeconds = getDurationSeconds('focus', appState.settings);
        if (appState.settings.chimeEnabled && !triggeredBySkip) {
          playChime(appState.settings.chimeVoice, 'breakEnd', appState.settings.chimeVolume);
        }
        setMode('focus');
        setSecondsLeft(nextSeconds);
        showNotice('Break finished. Ready when you are for the next session.');

        if (appState.settings.autoStartFocus && !triggeredBySkip) {
          endTimeRef.current = Date.now() + nextSeconds * 1000;
          setIsRunning(true);
        }
      }
    },
    [mode, activeTask, appState.focusSessionsSinceLongBreak, appState.settings, showNotice]
  );

  // Drift-resistant countdown ticker
  useEffect(() => {
    if (!isRunning) return;

    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const tick = () => {
      if (endTimeRef.current === null) return;
      const remaining = Math.ceil((endTimeRef.current - Date.now()) / 1000);
      if (remaining <= 0) {
        completeCurrentSession(false);
      } else {
        setSecondsLeft(remaining);
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [isRunning, completeCurrentSession]);

  const handleToggleRun = useCallback(() => {
    setIsRunning((prev) => {
      const next = !prev;
      if (next) {
        const currentRemaining = secondsLeft > 0 ? secondsLeft : getDurationSeconds(mode, appState.settings);
        endTimeRef.current = Date.now() + currentRemaining * 1000;
        if (appState.settings.chimeEnabled && appState.settings.startCueEnabled && secondsLeft === totalSecondsForMode) {
          playChime(appState.settings.chimeVoice, 'start', appState.settings.chimeVolume);
        }
      } else {
        endTimeRef.current = null;
      }
      return next;
    });
  }, [secondsLeft, mode, appState.settings, totalSecondsForMode]);

  const handleSelectMode = useCallback(
    (nextMode: TimerMode) => {
      setIsRunning(false);
      endTimeRef.current = null;
      setMode(nextMode);
      setSecondsLeft(getDurationSeconds(nextMode, appState.settings));
    },
    [appState.settings]
  );

  const handleReset = useCallback(() => {
    setIsRunning(false);
    endTimeRef.current = null;
    setSecondsLeft(getDurationSeconds(mode, appState.settings));
  }, [mode, appState.settings]);

  const handleAdjustDuration = useCallback(
    (deltaMinutes: number) => {
      if (isRunning) return;
      const key =
        mode === 'focus'
          ? 'focusMinutes'
          : mode === 'shortBreak'
          ? 'shortBreakMinutes'
          : 'longBreakMinutes';
      const max = mode === 'focus' ? 120 : 60;
      const nextVal = Math.max(5, Math.min(max, appState.settings[key] + deltaMinutes));
      setAppState((prev) => ({
        ...prev,
        settings: { ...prev.settings, [key]: nextVal },
      }));
      setSecondsLeft(nextVal * 60);
    },
    [isRunning, mode, appState.settings]
  );

  const handleUpdateSettings = useCallback(
    (patch: Partial<TimerSettings>) => {
      const nextMode = patch.ambienceMode ?? appState.settings.ambienceMode;
      const nextVolume = patch.ambienceVolume ?? appState.settings.ambienceVolume;
      if (patch.ambienceMode !== undefined || patch.ambienceVolume !== undefined) {
        if (nextMode !== 'off') {
          setAmbience(nextMode, nextVolume);
        } else {
          stopAmbience();
        }
      }
      setAppState((prev) => {
        const nextSettings = { ...prev.settings, ...patch };
        if (!isRunning) {
          if (mode === 'focus' && patch.focusMinutes !== undefined) {
            setSecondsLeft(nextSettings.focusMinutes * 60);
          } else if (mode === 'shortBreak' && patch.shortBreakMinutes !== undefined) {
            setSecondsLeft(nextSettings.shortBreakMinutes * 60);
          } else if (mode === 'longBreak' && patch.longBreakMinutes !== undefined) {
            setSecondsLeft(nextSettings.longBreakMinutes * 60);
          }
        }
        return { ...prev, settings: nextSettings };
      });
    },
    [isRunning, mode, appState.settings.ambienceMode, appState.settings.ambienceVolume]
  );

  const handleToggleChime = useCallback(() => {
    const nextEnabled = !appState.settings.chimeEnabled;
    if (nextEnabled) {
      playChime(appState.settings.chimeVoice, 'start', appState.settings.chimeVolume);
    }
    setAppState((prev) => ({
      ...prev,
      settings: { ...prev.settings, chimeEnabled: nextEnabled },
    }));
  }, [appState.settings.chimeEnabled, appState.settings.chimeVoice, appState.settings.chimeVolume]);

  const handleSelectAmbience = useCallback(
    (nextMode: AmbienceMode) => {
      if (nextMode !== 'off') {
        setAmbience(nextMode, appState.settings.ambienceVolume);
      } else {
        stopAmbience();
      }
      setAppState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ambienceMode: nextMode },
      }));
    },
    [appState.settings.ambienceVolume]
  );

  const handleCycleAmbience = useCallback(() => {
    const order: AmbienceMode[] = ['off', 'rain', 'waves', 'forest', 'brown'];
    const idx = order.indexOf(appState.settings.ambienceMode);
    const nextMode = order[(idx + 1) % order.length];
    if (nextMode !== 'off') {
      setAmbience(nextMode, appState.settings.ambienceVolume);
    } else {
      stopAmbience();
    }
    setAppState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ambienceMode: nextMode },
    }));
  }, [appState.settings.ambienceMode, appState.settings.ambienceVolume]);

  const handleAmbienceVolumeChange = useCallback(
    (volume: number) => {
      if (appState.settings.ambienceMode !== 'off') {
        setAmbience(appState.settings.ambienceMode, volume);
      }
      setAppState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ambienceVolume: volume },
      }));
    },
    [appState.settings.ambienceMode]
  );

  const handleToggleTheme = useCallback(() => {
    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape' && zenOpen) {
        setZenOpen(false);
        return;
      }

      if (isTyping) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleRun();
      } else if (e.key === 'r' || e.key === 'R') {
        handleReset();
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleChime();
      } else if (e.key === '1') {
        handleSelectMode('focus');
      } else if (e.key === '2') {
        handleSelectMode('shortBreak');
      } else if (e.key === '3') {
        handleSelectMode('longBreak');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zenOpen, handleToggleRun, handleReset, handleToggleChime, handleSelectMode]);

  // Task handlers
  const handleAddTask = (title: string, estimatedPomodoros: number, note?: string) => {
    const newTask: StudyTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      estimatedPomodoros,
      completedPomodoros: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      note,
    };
    setAppState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
      activeTaskId: prev.activeTaskId ?? newTask.id,
    }));
  };

  const handleToggleTaskComplete = (taskId: string) => {
    setAppState((prev) => {
      const tasks = prev.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      let nextActive = prev.activeTaskId;
      if (prev.activeTaskId === taskId) {
        const nextIncomplete = tasks.find((t) => !t.completed);
        nextActive = nextIncomplete?.id ?? null;
      }
      return { ...prev, tasks, activeTaskId: nextActive };
    });
  };

  const handleUpdateTask = (
    taskId: string,
    updates: Partial<Pick<StudyTask, 'title' | 'estimatedPomodoros' | 'note'>>
  ) => {
    setAppState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
    }));
  };

  const handleAdjustSpentPomodoro = (taskId: string, delta: number) => {
    setAppState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      const nextCount = Math.max(0, target.completedPomodoros + delta);
      if (nextCount === target.completedPomodoros) return prev;

      const tasks = prev.tasks.map((t) =>
        t.id === taskId ? { ...t, completedPomodoros: nextCount } : t
      );

      let sessions = prev.sessions;
      if (delta > 0) {
        const entry: StudySessionLog = {
          id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: getLocalDateKey(),
          completedAt: new Date().toISOString(),
          durationMinutes: prev.settings.focusMinutes,
          taskId: target.id,
          taskTitle: target.title,
          mode: 'focus',
        };
        sessions = [entry, ...prev.sessions];
      } else if (delta < 0) {
        const removeIdx = prev.sessions.findIndex((s) => s.taskId === taskId);
        if (removeIdx !== -1) {
          sessions = prev.sessions.filter((_, idx) => idx !== removeIdx);
        }
      }

      return { ...prev, tasks, sessions };
    });
  };

  const handleDeleteTask = (taskId: string) => {
    setAppState((prev) => {
      const tasks = prev.tasks.filter((t) => t.id !== taskId);
      const nextActive =
        prev.activeTaskId === taskId
          ? tasks.find((t) => !t.completed)?.id ?? null
          : prev.activeTaskId;
      return { ...prev, tasks, activeTaskId: nextActive };
    });
  };

  const handleClearCompleted = () => {
    setAppState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => !t.completed),
    }));
  };

  const handleLogManualSession = (durationMinutes: number, taskId: string | null) => {
    const task = taskId ? appState.tasks.find((t) => t.id === taskId) : null;
    const entry: StudySessionLog = {
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: getLocalDateKey(),
      completedAt: new Date().toISOString(),
      durationMinutes,
      taskId: task?.id ?? null,
      taskTitle: task?.title ?? 'Open study session',
      mode: 'focus',
    };
    setAppState((prev) => ({
      ...prev,
      sessions: [entry, ...prev.sessions],
      tasks: task
        ? prev.tasks.map((t) =>
            t.id === task.id
              ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
              : t
          )
        : prev.tasks,
    }));
    showNotice(`Logged ${durationMinutes}m focus session.`);
  };

  const handleDeleteSession = (sessionId: string) => {
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stilldesk-backup-${getLocalDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Backup exported as JSON.');
  };

  const handleResetAllData = () => {
    setIsRunning(false);
    endTimeRef.current = null;
    const fresh = getDefaultState();
    setAppState(fresh);
    setMode('focus');
    setSecondsLeft(getDurationSeconds('focus', fresh.settings));
    showNotice('All local tasks and history reset.');
  };

  return (
    <div className="min-h-screen bg-[#F4F5F3] text-[#1F2622] transition-colors duration-200 dark:bg-[#14181A] dark:text-[#E7ECE9]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isRunning={isRunning}
        onToggleTimer={handleToggleRun}
      />

      <main className="mx-auto max-w-[1160px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {/* Quiet session notice */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#CED6CE] bg-[#EBF0EB] px-4 py-3 text-sm text-[#1F2622] dark:border-[#32433C] dark:bg-[#1E2A26] dark:text-[#E7ECE9]"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
              className="rounded-md p-1 text-[#5C655F] hover:bg-[#DDE4DD] hover:text-[#1F2622] cursor-pointer dark:text-[#98A3A0] dark:hover:bg-[#293832]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {activeTab === 'desk' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 flex flex-col">
                <TimerPanel
                  mode={mode}
                  secondsLeft={secondsLeft}
                  totalSeconds={totalSecondsForMode}
                  isRunning={isRunning}
                  activeTask={activeTask}
                  focusSessionsSinceLongBreak={appState.focusSessionsSinceLongBreak}
                  settings={appState.settings}
                  onSelectMode={handleSelectMode}
                  onToggleRun={handleToggleRun}
                  onReset={handleReset}
                  onSkip={() => completeCurrentSession(true)}
                  onAdjustDuration={handleAdjustDuration}
                  onToggleChime={handleToggleChime}
                  onCycleAmbience={handleCycleAmbience}
                  onSelectAmbience={handleSelectAmbience}
                  onAmbienceVolumeChange={handleAmbienceVolumeChange}
                  onToggleTheme={handleToggleTheme}
                  onOpenZen={() => setZenOpen(true)}
                  onOpenSettings={() => setActiveTab('settings')}
                />
              </div>

              <div className="lg:col-span-5 flex flex-col">
                <TaskChecklist
                  tasks={appState.tasks}
                  activeTaskId={appState.activeTaskId}
                  onSelectActive={(id) =>
                    setAppState((prev) => ({ ...prev, activeTaskId: id }))
                  }
                  onAddTask={handleAddTask}
                  onToggleComplete={handleToggleTaskComplete}
                  onUpdateTask={handleUpdateTask}
                  onAdjustSpentPomodoro={handleAdjustSpentPomodoro}
                  onDeleteTask={handleDeleteTask}
                  onClearCompleted={handleClearCompleted}
                />
              </div>
            </div>

            <StreakStats
              summary={streakSummary}
              dailyGoal={appState.settings.dailyGoalPomodoros}
              longBreakInterval={appState.settings.longBreakInterval}
              focusSessionsSinceLongBreak={appState.focusSessionsSinceLongBreak}
              onViewStreaks={() => setActiveTab('streaks')}
            />
          </div>
        )}

        {activeTab === 'tasks' && (
          <TaskChecklist
            tasks={appState.tasks}
            activeTaskId={appState.activeTaskId}
            expanded
            onSelectActive={(id) => {
              setAppState((prev) => ({ ...prev, activeTaskId: id }));
              setActiveTab('desk');
            }}
            onAddTask={handleAddTask}
            onToggleComplete={handleToggleTaskComplete}
            onUpdateTask={handleUpdateTask}
            onAdjustSpentPomodoro={handleAdjustSpentPomodoro}
            onDeleteTask={handleDeleteTask}
            onClearCompleted={handleClearCompleted}
          />
        )}

        {activeTab === 'streaks' && (
          <StreaksView
            summary={streakSummary}
            sessions={appState.sessions}
            tasks={appState.tasks}
            dailyGoal={appState.settings.dailyGoalPomodoros}
            defaultFocusMinutes={appState.settings.focusMinutes}
            theme={appState.settings.theme}
            onLogManualSession={handleLogManualSession}
            onDeleteSession={handleDeleteSession}
            onReturnToDesk={() => setActiveTab('desk')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={appState.settings}
            onUpdateSettings={handleUpdateSettings}
            onExportData={handleExportData}
            onResetAllData={handleResetAllData}
          />
        )}
      </main>

      <footer className="mx-auto max-w-[1160px] px-4 pb-8 pt-2 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E1E4DE] pt-4 text-xs text-[#6B746E] dark:border-[#242B2E] dark:text-[#7E8A87]">
          <span>Stilldesk · Quiet Pomodoro study desk</span>
          <span>Space start/pause · R reset · M mute · 1–3 switch mode</span>
        </div>
      </footer>

      {zenOpen && (
        <ZenOverlay
          mode={mode}
          secondsLeft={secondsLeft}
          isRunning={isRunning}
          activeTask={activeTask}
          chimeEnabled={appState.settings.chimeEnabled}
          theme={appState.settings.theme}
          onToggleRun={handleToggleRun}
          onReset={handleReset}
          onToggleChime={handleToggleChime}
          onClose={() => setZenOpen(false)}
        />
      )}
    </div>
  );
}
