import React, { useState, useEffect } from 'react';
import {
  KeyResult,
  Objective,
  Quadrant,
  Sprint,
  SubTask,
  Task,
  TaskStatus,
  TimeBlock,
  UserAccount,
  ViewMode,
  WeeklyReview,
} from './types';
import {
  loadTasks,
  saveTasks,
  loadObjectives,
  saveObjectives,
  loadKeyResults,
  saveKeyResults,
  loadSprint,
  saveSprint,
  loadTimeBlocks,
  saveTimeBlocks,
  loadWeeklyReviews,
  saveWeeklyReviews,
  loadCurrentAccount,
} from './utils/storage';

import { Navbar } from './components/Navbar';
import { QuickCaptureModal } from './components/QuickCaptureModal';
import { TaskEditModal } from './components/TaskEditModal';
import { WeeklyReviewModal } from './components/WeeklyReviewModal';
import { BackupModal } from './components/BackupModal';
import { AuthModal } from './components/AuthModal';

import { HomeView } from './components/views/HomeView';
import { InboxView } from './components/views/InboxView';
import { EisenhowerView } from './components/views/EisenhowerView';
import { AgileKanbanView } from './components/views/AgileKanbanView';
import { OKRView } from './components/views/OKRView';
import { TimeblockPomodoroView } from './components/views/TimeblockPomodoroView';
import { AIInsightsView } from './components/views/AIInsightsView';
import { CalendarView } from './components/views/CalendarView';
import { ReportsView } from './components/views/ReportsView';
import { MethodologyGuideView } from './components/views/MethodologyGuideView';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('home');

  // User Auth State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => loadCurrentAccount());

  // State loaded from local persistence
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [objectives, setObjectives] = useState<Objective[]>(() => loadObjectives());
  const [keyResults, setKeyResults] = useState<KeyResult[]>(() => loadKeyResults());
  const [sprint, setSprint] = useState<Sprint>(() => loadSprint());
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>(() => loadTimeBlocks());
  const [reviews, setReviews] = useState<WeeklyReview[]>(() => loadWeeklyReviews());

  // Modals
  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isWeeklyReviewOpen, setIsWeeklyReviewOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Sync state to local storage
  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => saveObjectives(objectives), [objectives]);
  useEffect(() => saveKeyResults(keyResults), [keyResults]);
  useEffect(() => saveSprint(sprint), [sprint]);
  useEffect(() => saveTimeBlocks(timeBlocks), [timeBlocks]);
  useEffect(() => saveWeeklyReviews(reviews), [reviews]);

  // Global Keyboard Shortcut: Ctrl+Shift+I or Cmd+Shift+I for Quick Capture
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setIsQuickCaptureOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleRefreshData = () => {
    setTasks(loadTasks());
    setObjectives(loadObjectives());
    setKeyResults(loadKeyResults());
    setSprint(loadSprint());
    setTimeBlocks(loadTimeBlocks());
    setReviews(loadWeeklyReviews());
  };

  // Task Handlers
  const handleAddTask = (newTask: Task) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleSaveTask = (updatedTask: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const isDone = newStatus === 'done';
          return {
            ...t,
            status: newStatus,
            doneAt: isDone ? new Date().toISOString() : undefined,
          };
        }
        return t;
      })
    );
  };

  const handleUpdateTaskQuadrant = (taskId: string, newQuadrant: Quadrant) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, quadrant: newQuadrant } : t))
    );
  };

  const handleSetIvyLeeRank = (taskId: string, rank?: number) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ivyLeeRank: rank } : t))
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleAddSubtasksToTask = (taskId: string, subtasks: SubTask[]) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const existing = t.subtasks || [];
          return { ...t, subtasks: [...existing, ...subtasks] };
        }
        return t;
      })
    );
  };

  // OKR Handlers
  const handleAddObjective = (obj: Objective) => {
    setObjectives((prev) => [...prev, obj]);
  };

  const handleAddKeyResult = (kr: KeyResult) => {
    setKeyResults((prev) => [...prev, kr]);
  };

  const handleUpdateKeyResultProgress = (krId: string, delta: number) => {
    setKeyResults((prev) =>
      prev.map((kr) => {
        if (kr.id === krId) {
          const nextVal = Math.max(0, kr.metricCurrent + delta);
          return { ...kr, metricCurrent: nextVal };
        }
        return kr;
      })
    );
  };

  // Timeblock & Pomodoro Handlers
  const handleAddTimeBlock = (block: TimeBlock) => {
    setTimeBlocks((prev) => [block, ...prev]);
  };

  const handleUpdateTaskActualMinutes = (
    taskId: string,
    additionalMinutes: number
  ) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return { ...t, actualMinutes: (t.actualMinutes || 0) + additionalMinutes };
        }
        return t;
      })
    );
  };

  // Weekly Review Handler
  const handleSaveReview = (review: WeeklyReview) => {
    setReviews((prev) => [review, ...prev]);
  };

  const inboxCount = tasks.filter((t) => t.status === 'inbox').length;
  const ivyLeeCount = tasks.filter(
    (t) => t.ivyLeeRank !== undefined && t.ivyLeeRank > 0 && t.status !== 'done'
  ).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white pb-12">
      {/* Header & View Switcher */}
      <Navbar
        currentView={currentView}
        onViewChange={setCurrentView}
        onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
        onOpenBackupModal={() => setIsBackupModalOpen(true)}
        onOpenWeeklyReview={() => setIsWeeklyReviewOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        currentUser={currentUser}
        inboxCount={inboxCount}
        ivyLeeCount={ivyLeeCount}
      />

      {/* Main View Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {currentView === 'home' && (
          <HomeView
            tasks={tasks}
            objectives={objectives}
            keyResults={keyResults}
            timeBlocks={timeBlocks}
            onViewChange={setCurrentView}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
            onEditTask={setEditingTask}
          />
        )}

        {currentView === 'inbox' && (
          <InboxView
            tasks={tasks}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onDeleteTask={handleDeleteTask}
            onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
            onEditTask={setEditingTask}
          />
        )}

        {currentView === 'eisenhower' && (
          <EisenhowerView
            tasks={tasks}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onUpdateTaskQuadrant={handleUpdateTaskQuadrant}
            onSetIvyLeeRank={handleSetIvyLeeRank}
          />
        )}

        {currentView === 'kanban' && (
          <AgileKanbanView
            sprint={sprint}
            tasks={tasks}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
          />
        )}

        {currentView === 'okr' && (
          <OKRView
            objectives={objectives}
            keyResults={keyResults}
            tasks={tasks}
            onAddObjective={handleAddObjective}
            onAddKeyResult={handleAddKeyResult}
            onUpdateKeyResultProgress={handleUpdateKeyResultProgress}
          />
        )}

        {currentView === 'timeblock' && (
          <TimeblockPomodoroView
            tasks={tasks}
            timeBlocks={timeBlocks}
            onAddTimeBlock={handleAddTimeBlock}
            onUpdateTaskActualMinutes={handleUpdateTaskActualMinutes}
          />
        )}

        {currentView === 'calendar' && (
          <CalendarView
            tasks={tasks}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
          />
        )}

        {currentView === 'reports' && (
          <ReportsView
            tasks={tasks}
            timeBlocks={timeBlocks}
            objectives={objectives}
            keyResults={keyResults}
          />
        )}

        {currentView === 'guide' && <MethodologyGuideView onBackToHome={() => setCurrentView('home')} />}

        {currentView === 'ai_insights' && (
          <AIInsightsView
            tasks={tasks}
            timeBlocks={timeBlocks}
            objectives={objectives}
            onAddSubtasksToTask={handleAddSubtasksToTask}
          />
        )}
      </main>

      {/* Modals */}
      <QuickCaptureModal
        isOpen={isQuickCaptureOpen}
        onClose={() => setIsQuickCaptureOpen(false)}
        onAddTask={handleAddTask}
        keyResults={keyResults}
      />

      <TaskEditModal
        task={editingTask}
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        onSaveTask={handleSaveTask}
        onDeleteTask={handleDeleteTask}
        keyResults={keyResults}
      />

      <WeeklyReviewModal
        isOpen={isWeeklyReviewOpen}
        onClose={() => setIsWeeklyReviewOpen(false)}
        onSaveReview={handleSaveReview}
        reviews={reviews}
      />

      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        onRefreshData={handleRefreshData}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onUserChanged={setCurrentUser}
      />
    </div>
  );
}
