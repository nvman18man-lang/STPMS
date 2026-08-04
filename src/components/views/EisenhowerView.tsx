import React from 'react';
import { Quadrant, Task, TaskStatus } from '../../types';
import { QUADRANT_INFO } from '../../utils/priority';
import { CheckCircle2, Circle, Flame, ArrowRight, Sparkles } from 'lucide-react';

interface EisenhowerViewProps {
  tasks: Task[];
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  onUpdateTaskQuadrant: (taskId: string, newQuadrant: Quadrant) => void;
  onSetIvyLeeRank: (taskId: string, rank?: number) => void;
}

export const EisenhowerView: React.FC<EisenhowerViewProps> = ({
  tasks,
  onUpdateTaskStatus,
  onUpdateTaskQuadrant,
  onSetIvyLeeRank,
}) => {
  // Active non-done, non-inbox, non-trash tasks
  const activeTasks = tasks.filter(
    (t) => t.status !== 'trash' && t.status !== 'inbox'
  );

  // Ivy Lee Top 6 tasks for today
  const ivyLeeTasks = [...activeTasks]
    .filter((t) => t.ivyLeeRank !== undefined && t.ivyLeeRank > 0)
    .sort((a, b) => (a.ivyLeeRank || 0) - (b.ivyLeeRank || 0));

  const completedIvyLeeCount = ivyLeeTasks.filter((t) => t.status === 'done').length;

  const getQuadrantTasks = (q: Quadrant) =>
    activeTasks.filter((t) => t.quadrant === q && t.status !== 'done');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <h1 className="text-lg font-bold">2. Ma Trận Eisenhower & Quy Tắc Ivy Lee Top 6</h1>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Phân bổ năng lượng thông minh: Tự động xếp hạng độ quan trọng & khẩn cấp.
            Tập trung cao độ vào **Ô Q2 (Quan trọng - Không khẩn cấp)** và hoàn thành 6 việc quan trọng nhất mỗi ngày theo phương pháp Ivy Lee.
          </p>
        </div>
      </div>

      {/* SECTION: Ivy Lee Method Top 6 Daily Priorities */}
      <div className="bg-gradient-to-br from-indigo-50/80 to-slate-50 dark:from-indigo-950/40 dark:to-slate-900 border border-indigo-200/80 dark:border-indigo-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Phương Pháp Ivy Lee: 6 Việc Ưu Tiên Hôm Nay
              </h2>
              <p className="text-xs text-slate-500">
                Thứ tự thực hiện nghiêm ngặt từ 1 đến 6. Không làm việc #2 khi việc #1 chưa hoàn thành.
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
              Tiến độ: {completedIvyLeeCount} / {ivyLeeTasks.length} hoàn thành
            </span>
          </div>
        </div>

        {/* Ivy Lee List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((rank) => {
            const task = ivyLeeTasks.find((t) => t.ivyLeeRank === rank);
            const isDone = task?.status === 'done';

            return (
              <div
                key={rank}
                className={`p-3.5 rounded-xl border transition-all ${
                  task
                    ? isDone
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900'
                      : 'bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-800 shadow-2xs'
                    : 'bg-slate-50/50 dark:bg-slate-800/20 border-dashed border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : task
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                      }`}
                    >
                      #{rank}
                    </span>
                    {task ? (
                      <span
                        className={`text-xs font-semibold ${
                          isDone
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {task.title}
                      </span>
                    ) : (
                      <span className="text-xs italic text-slate-400">Chưa chọn việc #{rank}</span>
                    )}
                  </div>

                  {task && (
                    <button
                      onClick={() =>
                        onUpdateTaskStatus(task.id, isDone ? 'next_action' : 'done')
                      }
                      className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 hover:text-indigo-600" />
                      )}
                    </button>
                  )}
                </div>

                {task && (
                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[10px] text-slate-500">
                    <span>
                      {task.context} · {task.estimateMinutes} phút
                    </span>
                    <button
                      onClick={() => onSetIvyLeeRank(task.id, undefined)}
                      className="text-slate-400 hover:text-rose-500 underline cursor-pointer"
                    >
                      Bỏ chọn
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION: Eisenhower 4 Quadrants Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {(['Q1', 'Q2', 'Q3', 'Q4'] as Quadrant[]).map((qKey) => {
          const info = QUADRANT_INFO[qKey];
          const qTasks = getQuadrantTasks(qKey);

          return (
            <div
              key={qKey}
              className={`rounded-2xl border p-5 space-y-3 flex flex-col justify-between ${info.border}`}
            >
              <div className="space-y-3">
                {/* Quadrant Header */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-slate-800/60">
                  <div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${info.badgeBg}`}>
                      {info.name}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-1">{info.subtitle}</p>
                  </div>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                    {qTasks.length} việc
                  </span>
                </div>

                {/* Task items in this Quadrant */}
                {qTasks.length === 0 ? (
                  <p className="text-xs italic text-slate-400 py-6 text-center">
                    Trống trong ô này
                  </p>
                ) : (
                  <div className="space-y-2">
                    {qTasks.map((t) => (
                      <div
                        key={t.id}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-xl shadow-2xs space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-bold text-slate-900 dark:text-white">
                                {t.title}
                              </span>
                              {t.ivyLeeRank && (
                                <span className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                                  #{t.ivyLeeRank}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center space-x-2 text-[10px] text-slate-500">
                              <span>{t.context}</span>
                              <span>•</span>
                              <span>Ưu tiên {t.abcde}</span>
                              {t.deadline && (
                                <>
                                  <span>•</span>
                                  <span className="text-rose-600 dark:text-rose-400 font-semibold">
                                    Hạn: {t.deadline}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={() => onUpdateTaskStatus(t.id, 'done')}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 cursor-pointer"
                            title="Đánh dấu hoàn thành"
                          >
                            <Circle className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Quick Quadrant Switcher & Ivy Lee Setter */}
                        <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex items-center space-x-1">
                            <span className="text-slate-400">Chuyển ô:</span>
                            {(['Q1', 'Q2', 'Q3', 'Q4'] as Quadrant[]).map(
                              (targetQ) =>
                                targetQ !== qKey && (
                                  <button
                                    key={targetQ}
                                    onClick={() => onUpdateTaskQuadrant(t.id, targetQ)}
                                    className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 hover:text-indigo-700 font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                                  >
                                    {targetQ}
                                  </button>
                                )
                            )}
                          </div>

                          {!t.ivyLeeRank && (
                            <button
                              onClick={() => {
                                // Find next available rank 1..6
                                const existingRanks = ivyLeeTasks.map((it) => it.ivyLeeRank);
                                const nextRank = [1, 2, 3, 4, 5, 6].find(
                                  (r) => !existingRanks.includes(r)
                                );
                                if (nextRank) onSetIvyLeeRank(t.id, nextRank);
                              }}
                              className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                            >
                              + Ivy Lee Top 6
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
