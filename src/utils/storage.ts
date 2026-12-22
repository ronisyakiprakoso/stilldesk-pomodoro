import { AppState, StudyTask, TimerSettings } from '../types';

const STORAGE_KEY = 'stilldesk_state_v1';

export const DEFAULT_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  dailyGoalPomodoros: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  chimeEnabled: true,
  chimeVoice: 'bowl',
  chimeVolume: 0.6,
  startCueEnabled: true,
  ambienceMode: 'off',
  ambienceVolume: 0.55,
  theme: 'light',
};

export const INITIAL_TASKS: StudyTask[] = [
  {
    id: 'starter-1',
    title: 'Read chapter notes & highlight key concepts',
    estimatedPomodoros: 2,
    completedPomodoros: 0,
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'starter-2',
    title: 'Draft outline for research summary',
    estimatedPomodoros: 3,
    completedPomodoros: 0,
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'starter-3',
    title: 'Review spaced-repetition flashcards',
    estimatedPomodoros: 1,
    completedPomodoros: 0,
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

export function getDefaultState(): AppState {
  return {
    tasks: INITIAL_TASKS,
    activeTaskId: INITIAL_TASKS[0].id,
    sessions: [],
    settings: DEFAULT_SETTINGS,
    focusSessionsSinceLongBreak: 0,
  };
}

export function loadState(): AppState {
  if (typeof window === 'undefined') return getDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : INITIAL_TASKS,
      activeTaskId:
        typeof parsed.activeTaskId === 'string' || parsed.activeTaskId === null
          ? parsed.activeTaskId
          : null,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
      focusSessionsSinceLongBreak:
        typeof parsed.focusSessionsSinceLongBreak === 'number'
          ? parsed.focusSessionsSinceLongBreak
          : 0,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota failures
  }
}

export const DESK_IMAGES = {
  day: '/src/assets/images/study_desk_day_1797935652445.jpg',
  evening: '/src/assets/images/study_desk_evening_1797935651885.jpg',
};
