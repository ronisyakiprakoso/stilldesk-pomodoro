export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export type NavTab = 'desk' | 'tasks' | 'streaks' | 'settings';

export type ChimeVoice = 'bowl' | 'bell' | 'marimba' | 'chord';

export type AmbienceMode = 'off' | 'rain' | 'waves' | 'forest' | 'brown';

export type ThemePreference = 'light' | 'dark';

export interface StudyTask {
  id: string;
  title: string;
  estimatedPomodoros: number;
  completedPomodoros: number;
  completed: boolean;
  createdAt: string;
  note?: string;
}

export interface StudySessionLog {
  id: string;
  date: string; // YYYY-MM-DD local date
  completedAt: string; // ISO timestamp
  durationMinutes: number;
  taskId: string | null;
  taskTitle: string;
  mode: 'focus';
}

export interface TimerSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number; // focus sessions before long break
  dailyGoalPomodoros: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  chimeEnabled: boolean;
  chimeVoice: ChimeVoice;
  chimeVolume: number; // 0 to 1
  startCueEnabled: boolean;
  ambienceMode: AmbienceMode;
  ambienceVolume: number; // 0 to 1
  theme: ThemePreference;
}

export interface AppState {
  tasks: StudyTask[];
  activeTaskId: string | null;
  sessions: StudySessionLog[];
  settings: TimerSettings;
  focusSessionsSinceLongBreak: number;
}
