import React, { useState } from 'react';
import { ContextTag, Sprint, Task, TaskStatus } from '../../types';
import { Kanban, CheckCircle2, Clock, Play, AlertCircle, Plus, Filter } from 'lucide-react';

interface AgileKanbanViewProps {
  sprint: Sprint;
  tasks: Task[];
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  onOpenQuickCapture: () => void;
}

export const AgileKanbanView: React.FC<AgileKanbanViewProps> = ({
  sprint,
  tasks,
  onUpdateTaskStatus,
  onOpenQuickCapture,
}) => {
  const [selectedContext, setSelectedContext] = useState<string>('all');

  const activeTasks = tasks.filter((t) => t.status !== 'trash' && t.status !== 'inbox');

  const filteredTasks = activeTasks.filter((t) => {
    if (selectedContext !== 'all' && t.context !== selectedContext) return false;
    return true;
  });

  const columns: { status: TaskStatus; title: string; color: string; badge: string }[] = [
    {
      status: 'next_action',
      title: 'Backlog / Next Action',
      color: 'border-indigo-300 dark:border-indigo-800 bg-indigo-50/20',
      badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
    },
    {
      status: 'in_progress',
      title: 'In Progress (Đang làm)',
      color: 'border-amber-300 dark:border-amber-800 bg-amber-50/20',
      badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    },
    {
      status: 'waiting',
      title: 'Waiting (Đang chờ)',
      color: 'border-blue-300 dark:border-blue-800 bg-blue-50/20',
      badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
    },
    {
      status: 'done',
      title: 'Done (Hoàn thành)',
      color: 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/20',
      badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    },
  ];

  // Calculate Sprint Progress
  const doneSprintTasks = filteredTasks.filter((t) => t.status === 'done');
  const sprintProgress = filteredTasks.length
    ? Math.round((doneSprintTasks.length / filteredTasks.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Sprint Info Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Kanban className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold">3. Thực Thi Linh Hoạt (Agile Kanban & Sprint)</h1>
          </div>
          <p className="text-xs text-slate-300">
            {sprint.name} ({sprint.startDate} ~ {sprint.endDate}) · Dung lượng: {sprint.capacityPoints} Story Points
          </p>
        </div>

        {/* Progress bar */}
        <div className="w-full md:w-64 space-y-1">
          <div className="flex justify-between text-xs font-semibold">
            <span>Tiến độ Sprint:</span>
            <span>{sprintProgress}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${sprintProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Lọc theo Bối cảnh (@Context):
          </span>
          <select
            value={selectedContext}
            onChange={(e) => setSelectedContext(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-lg px-2.5 py-1 text-slate-900 dark:text-white"
          >
            <option value="all">Tất cả Bối cảnh</option>
            <option value="@computer">💻 @computer</option>
            <option value="@focus">🧠 @focus</option>
            <option value="@call">📞 @call</option>
            <option value="@errand">🏃 @errand</option>
            <option value="@home">🏠 @home</option>
            <option value="@office">🏢 @office</option>
            <option value="@meeting">👥 @meeting</option>
          </select>
        </div>

        <button
          onClick={onOpenQuickCapture}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm Task</span>
        </button>
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        {columns.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.status);

          return (
            <div
              key={col.status}
              className={`rounded-2xl border p-4 space-y-3 min-h-[500px] ${col.color}`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800/80">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  {col.title}
                </h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${col.badge}`}>
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks List */}
              <div className="space-y-3">
                {colTasks.map((t) => (
                  <div
                    key={t.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl shadow-2xs space-y-2 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {t.title}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {t.abcde}
                        </span>
                      </div>
                      {t.description && (
                        <p className="text-[11px] text-slate-500 line-clamp-2">
                          {t.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span>{t.context} · {t.estimateMinutes}m</span>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                        {t.quadrant}
                      </span>
                    </div>

                    {/* Column Shift Buttons */}
                    <div className="flex items-center justify-between gap-1 pt-1">
                      {col.status !== 'next_action' && (
                        <button
                          onClick={() => onUpdateTaskStatus(t.id, 'next_action')}
                          className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[10px] font-semibold hover:bg-indigo-100 cursor-pointer"
                        >
                          ← Backlog
                        </button>
                      )}
                      {col.status !== 'in_progress' && (
                        <button
                          onClick={() => onUpdateTaskStatus(t.id, 'in_progress')}
                          className="px-2 py-1 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 rounded text-[10px] font-semibold hover:bg-amber-200 cursor-pointer"
                        >
                          Làm ngay
                        </button>
                      )}
                      {col.status !== 'waiting' && (
                        <button
                          onClick={() => onUpdateTaskStatus(t.id, 'waiting')}
                          className="px-2 py-1 bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 rounded text-[10px] font-semibold hover:bg-blue-200 cursor-pointer"
                        >
                          Chờ
                        </button>
                      )}
                      {col.status !== 'done' && (
                        <button
                          onClick={() => onUpdateTaskStatus(t.id, 'done')}
                          className="px-2 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded text-[10px] font-semibold hover:bg-emerald-200 cursor-pointer"
                        >
                          Xong ✓
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
