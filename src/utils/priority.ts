import { ABCDE, Quadrant, Task } from '../types';

export function calculatePriorityScores(task: Partial<Task>): {
  importanceScore: number;
  urgencyScore: number;
  quadrant: Quadrant;
} {
  // Base Importance from ABCDE grade
  let importance = 50;
  switch (task.abcde) {
    case 'A':
      importance = 90;
      break;
    case 'B':
      importance = 70;
      break;
    case 'C':
      importance = 50;
      break;
    case 'D':
      importance = 30;
      break;
    case 'E':
      importance = 10;
      break;
  }

  // Linked to OKR boosts importance
  if (task.keyResultId) {
    importance = Math.min(100, importance + 10);
  }

  // Calculate Urgency from Deadline
  let urgency = 30;
  if (task.deadline) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadlineDate = new Date(task.deadline);
    deadlineDate.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil(
      (deadlineDate.getTime() - today.getTime()) / (1000 * 3600 * 24)
    );

    if (diffDays <= 0) {
      urgency = 95; // Overdue or today
    } else if (diffDays <= 2) {
      urgency = 85;
    } else if (diffDays <= 5) {
      urgency = 65;
    } else if (diffDays <= 10) {
      urgency = 45;
    } else {
      urgency = 25;
    }
  }

  // Determine Quadrant
  let quadrant: Quadrant = 'Q2';
  if (importance >= 60 && urgency >= 60) {
    quadrant = 'Q1';
  } else if (importance >= 60 && urgency < 60) {
    quadrant = 'Q2';
  } else if (importance < 60 && urgency >= 60) {
    quadrant = 'Q3';
  } else {
    quadrant = 'Q4';
  }

  return {
    importanceScore: Math.round(importance),
    urgencyScore: Math.round(urgency),
    quadrant,
  };
}

export const QUADRANT_INFO: Record<
  Quadrant,
  { name: string; subtitle: string; color: string; badgeBg: string; border: string }
> = {
  Q1: {
    name: 'Q1: Do First (Làm Ngay)',
    subtitle: 'Khẩn cấp & Quan trọng',
    color: 'text-rose-700 dark:text-rose-400',
    badgeBg: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
    border: 'border-rose-300 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/20',
  },
  Q2: {
    name: 'Q2: Schedule (Lập Kế Hoạch)',
    subtitle: 'Quan trọng, Không khẩn cấp (Trọng tâm GTD)',
    color: 'text-indigo-700 dark:text-indigo-400',
    badgeBg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
    border: 'border-indigo-300 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20',
  },
  Q3: {
    name: 'Q3: Delegate / Batch (Giao / Gom)',
    subtitle: 'Khẩn cấp, Không quan trọng',
    color: 'text-amber-700 dark:text-amber-400',
    badgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    border: 'border-amber-300 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20',
  },
  Q4: {
    name: 'Q4: Eliminate (Xóa / Bỏ)',
    subtitle: 'Không khẩn cấp & Không quan trọng',
    color: 'text-slate-600 dark:text-slate-400',
    badgeBg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/20',
  },
};
