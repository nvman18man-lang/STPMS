export type TaskStatus = 
  | 'inbox' 
  | 'next_action' 
  | 'someday' 
  | 'waiting' 
  | 'in_progress' 
  | 'done' 
  | 'trash';

export type Quadrant = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export type ABCDE = 'A' | 'B' | 'C' | 'D' | 'E';

export type ContextTag = 
  | '@computer' 
  | '@call' 
  | '@errand' 
  | '@home' 
  | '@office' 
  | '@meeting' 
  | '@focus'
  | string;

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  context: ContextTag;
  keyResultId?: string;
  quadrant: Quadrant;
  abcde: ABCDE;
  importanceScore: number; // 0 - 100
  urgencyScore: number; // 0 - 100
  deadline?: string; // YYYY-MM-DD
  estimateMinutes: number;
  actualMinutes: number;
  sprintId?: string;
  ivyLeeRank?: number; // 1 to 6
  createdAt: string;
  clarifiedAt?: string;
  doneAt?: string;
  subtasks?: SubTask[];
  whyReason?: string;
}

export interface Objective {
  id: string;
  title: string;
  why?: string;
  period: string; // e.g. '2026-Q1', '2026'
  smartScore: number; // 0 - 100
  progress: number; // 0 - 100
}

export interface KeyResult {
  id: string;
  objectiveId: string;
  title: string;
  metricTarget: number;
  metricCurrent: number;
  unit: string;
  weight: number;
}

export interface Sprint {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  capacityPoints: number;
  status: 'active' | 'planned' | 'completed';
}

export interface TimeBlock {
  id: string;
  taskId?: string;
  taskTitle: string;
  startTime: string;
  endTime: string;
  type: 'pomodoro' | 'deep_work' | 'meeting' | 'break';
  durationMinutes: number;
}

export interface WeeklyReview {
  id: string;
  period: string;
  wentWell: string;
  toImprove: string;
  actionItems: string;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  role?: string;
  createdAt: string;
}

export type ViewMode = 
  | 'home'
  | 'inbox' 
  | 'eisenhower' 
  | 'kanban' 
  | 'okr' 
  | 'timeblock' 
  | 'calendar'
  | 'reports'
  | 'guide'
  | 'ai_insights';
