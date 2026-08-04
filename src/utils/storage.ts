import {
  INITIAL_KEY_RESULTS,
  INITIAL_OBJECTIVES,
  INITIAL_SPRINT,
  INITIAL_TASKS,
  INITIAL_TIME_BLOCKS,
} from '../data/initialData';
import { KeyResult, Objective, Sprint, Task, TimeBlock, UserAccount, WeeklyReview } from '../types';

const STORAGE_KEYS = {
  TASKS: 'stpms_tasks_v1',
  OBJECTIVES: 'stpms_objectives_v1',
  KEY_RESULTS: 'stpms_key_results_v1',
  SPRINT: 'stpms_sprint_v1',
  TIME_BLOCKS: 'stpms_time_blocks_v1',
  REVIEWS: 'stpms_reviews_v1',
  CURRENT_USER: 'stpms_current_user_v1',
  ALL_USERS: 'stpms_registered_users_v1',
};

// Default Admin Account
const DEFAULT_USER: UserAccount = {
  id: 'usr-admin-01',
  name: 'TS. Nguyễn Văn Minh',
  email: 'admin@stpms.edu.vn',
  password: '123',
  role: 'Chuyên Gia / Quản Lý',
  createdAt: new Date().toISOString(),
};

export function loadCurrentAccount(): UserAccount | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!raw) {
      // Default auto-login to demonstration account
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(DEFAULT_USER));
      return DEFAULT_USER;
    }
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_USER;
  }
}

export function saveCurrentAccount(user: UserAccount | null) {
  if (!user) {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  } else {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  }
}

export function loadRegisteredUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ALL_USERS);
    if (!raw) {
      const initialUsers = [DEFAULT_USER];
      localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(initialUsers));
      return initialUsers;
    }
    return JSON.parse(raw);
  } catch (e) {
    return [DEFAULT_USER];
  }
}

export function registerNewUser(name: string, email: string, password: string, role: string = 'Thành viên'): { success: boolean; message: string; user?: UserAccount } {
  const users = loadRegisteredUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, message: 'Email này đã được đăng ký tài khoản trên hệ thống!' };
  }
  const newUser: UserAccount = {
    id: 'usr-' + Date.now(),
    name,
    email,
    password,
    role,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(users));
  saveCurrentAccount(newUser);
  return { success: true, message: 'Đăng ký tài khoản thành công!', user: newUser };
}

export function authenticateUser(email: string, password: string): { success: boolean; message: string; user?: UserAccount } {
  const users = loadRegisteredUsers();
  const match = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!match) {
    return { success: false, message: 'Email hoặc mật khẩu không chính xác!' };
  }
  saveCurrentAccount(match);
  return { success: true, message: 'Đăng nhập thành công!', user: match };
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!raw) return INITIAL_TASKS;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load tasks from local storage', e);
    return INITIAL_TASKS;
  }
}

export function saveTasks(tasks: Task[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks', e);
  }
}

export function loadObjectives(): Objective[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OBJECTIVES);
    if (!raw) return INITIAL_OBJECTIVES;
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_OBJECTIVES;
  }
}

export function saveObjectives(objectives: Objective[]) {
  localStorage.setItem(STORAGE_KEYS.OBJECTIVES, JSON.stringify(objectives));
}

export function loadKeyResults(): KeyResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.KEY_RESULTS);
    if (!raw) return INITIAL_KEY_RESULTS;
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_KEY_RESULTS;
  }
}

export function saveKeyResults(keyResults: KeyResult[]) {
  localStorage.setItem(STORAGE_KEYS.KEY_RESULTS, JSON.stringify(keyResults));
}

export function loadSprint(): Sprint {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SPRINT);
    if (!raw) return INITIAL_SPRINT;
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_SPRINT;
  }
}

export function saveSprint(sprint: Sprint) {
  localStorage.setItem(STORAGE_KEYS.SPRINT, JSON.stringify(sprint));
}

export function loadTimeBlocks(): TimeBlock[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TIME_BLOCKS);
    if (!raw) return INITIAL_TIME_BLOCKS;
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_TIME_BLOCKS;
  }
}

export function saveTimeBlocks(blocks: TimeBlock[]) {
  localStorage.setItem(STORAGE_KEYS.TIME_BLOCKS, JSON.stringify(blocks));
}

export function loadWeeklyReviews(): WeeklyReview[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REVIEWS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

export function saveWeeklyReviews(reviews: WeeklyReview[]) {
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
}

export function exportFullDataJSON(): string {
  const data = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    tasks: loadTasks(),
    objectives: loadObjectives(),
    keyResults: loadKeyResults(),
    sprint: loadSprint(),
    timeBlocks: loadTimeBlocks(),
    reviews: loadWeeklyReviews(),
  };
  return JSON.stringify(data, null, 2);
}

export function importFullDataJSON(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr);
    if (data.tasks) saveTasks(data.tasks);
    if (data.objectives) saveObjectives(data.objectives);
    if (data.keyResults) saveKeyResults(data.keyResults);
    if (data.sprint) saveSprint(data.sprint);
    if (data.timeBlocks) saveTimeBlocks(data.timeBlocks);
    if (data.reviews) saveWeeklyReviews(data.reviews);
    return true;
  } catch (e) {
    console.error('Import failed', e);
    return false;
  }
}
