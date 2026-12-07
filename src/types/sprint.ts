export type TrackType = 'paper' | 'speaker';
export type PhaseType = '1' | '2' | '3';
export type MainView = 'dashboard' | 'milestones' | 'reminders' | 'lockscreen';
export type WorkspaceMode = 'solo' | 'room';
export type LockScreenTheme = 'midnight' | 'obsidian' | 'cobalt' | 'ivory';

export interface SprintTask {
  id: string;
  track: TrackType;
  phase: PhaseType;
  due: string;
  time: string;
  assignee: string;
  title: string;
  completed: boolean;
  completedBy?: string;
  completedAt?: string;
}

export interface SprintReminder {
  id: string;
  title: string;
  date: string;
  time: string;
  repeatDaily: boolean;
  active: boolean;
  lastTriggeredDate?: string;
}

export interface SprintNote {
  id: string;
  author: string;
  role: string;
  content: string;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  role: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  variant: 'success' | 'info' | 'warning';
}

export interface LockScreenConfig {
  theme: LockScreenTheme;
  headline: string;
  subline: string;
  showCountdown: boolean;
  showNextMilestones: boolean;
  showTrackBars: boolean;
}
