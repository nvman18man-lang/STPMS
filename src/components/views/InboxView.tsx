import React, { useState } from 'react';
import { Task, TaskStatus } from '../../types';
import {
  Inbox,
  CheckCircle2,
  Clock,
  ArrowRight,
  Trash2,
  AlertCircle,
  HelpCircle,
  Play,
  Edit3,
} from 'lucide-react';

interface InboxViewProps {
  tasks: Task[];
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  onDeleteTask: (taskId: string) => void;
  onOpenQuickCapture: () => void;
  onEditTask?: (task: Task) => void;
}

export const InboxView: React.FC<InboxViewProps> = ({
  tasks,
  onUpdateTaskStatus,
  onDeleteTask,
  onOpenQuickCapture,
  onEditTask,
}) => {
  const inboxTasks = tasks.filter((t) => t.status === 'inbox');
  const [clarifyingTask, setClarifyingTask] = useState<Task | null>(null);

  const handleClarifyDecision = (newStatus: TaskStatus) => {
    if (!clarifyingTask) return;
    onUpdateTaskStatus(clarifyingTask.id, newStatus);
    setClarifyingTask(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Concept Guide */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Inbox className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold">1. GTD Inbox & Quy Trình Làm Rõ (Clarify)</h1>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Mọi ý tưởng, công việc, tin nhắn cần được tập trung vào Inbox. Sau đó thực hiện quy trình
            làm rõ (Clarify): Việc nào dưới 2 phút → Làm Ngay! Việc phức tạp → Chuyển sang Next Action,
            Someday hoặc Waiting.
          </p>
        </div>
        <button
          onClick={onOpenQuickCapture}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
        >
          + Thêm vào Inbox
        </button>
      </div>

      {/* Main Inbox List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Hộp thư đến chưa phân loại
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
              {inboxTasks.length} việc
            </span>
          </div>
        </div>

        {inboxTasks.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Inbox Zero! Hộp thư đến hoàn toàn trống.
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Bạn đã làm rõ toàn bộ công việc trong Inbox. Hãy bấm "Thu thập" để ghi lại ý tưởng mới.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {inboxTasks.map((task) => (
              <div
                key={task.id}
                className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 px-3 rounded-xl transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-slate-900 dark:text-white text-sm">
                      {task.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {task.context}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                      Độ ưu tiên {task.abcde}
                    </span>
                  </div>
                  {task.description && (
                    <p className="text-xs text-slate-500 line-clamp-1">{task.description}</p>
                  )}
                  {task.whyReason && (
                    <p className="text-[11px] text-indigo-600 dark:text-indigo-400 italic">
                      Lý do: {task.whyReason}
                    </p>
                  )}
                </div>

                {/* Clarify Action Button */}
                <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                  {onEditTask && (
                    <button
                      onClick={() => onEditTask(task)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
                      title="Chỉnh sửa chi tiết"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => setClarifyingTask(task)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-2xs transition-all cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Làm Rõ (2-Min Rule)</span>
                  </button>
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    title="Xóa công việc"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2-MINUTE GTD CLARIFY DECISION MODAL */}
      {clarifyingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider">
                <AlertCircle className="w-4 h-4" />
                <span>GTD Clarify Decision Tree</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                "{clarifyingTask.title}"
              </h3>
              <p className="text-xs text-slate-500">
                Lựa chọn hành động xử lý chuẩn cho công việc này:
              </p>
            </div>

            {/* Decision Tree Options */}
            <div className="space-y-3">
              {/* Option 1: 2-Minute Rule */}
              <button
                onClick={() => handleClarifyDecision('done')}
                className="w-full p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 text-left transition-colors flex items-start space-x-3 cursor-pointer"
              >
                <div className="p-2 rounded-lg bg-emerald-600 text-white shrink-0 mt-0.5">
                  <Play className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                    Quy tắc 2 phút: Làm Ngay! (Do It Now)
                  </h4>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    Công việc này tốn dưới 2 phút. Hoàn thành ngay lập tức mà không cần hoãn lại.
                  </p>
                </div>
              </button>

              {/* Option 2: Next Action */}
              <button
                onClick={() => handleClarifyDecision('next_action')}
                className="w-full p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/60 dark:bg-indigo-950/30 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50 text-left transition-colors flex items-start space-x-3 cursor-pointer"
              >
                <div className="p-2 rounded-lg bg-indigo-600 text-white shrink-0 mt-0.5">
                  <ArrowRight className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                    Chuyển thành Hành Động Tiếp Theo (Next Action)
                  </h4>
                  <p className="text-[11px] text-indigo-700 dark:text-indigo-400">
                    Công việc mất trên 2 phút, đưa vào danh sách ưu tiên làm tiếp theo.
                  </p>
                </div>
              </button>

              {/* Option 3: Waiting */}
              <button
                onClick={() => handleClarifyDecision('waiting')}
                className="w-full p-3.5 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/30 hover:bg-amber-100/80 dark:hover:bg-amber-900/50 text-left transition-colors flex items-start space-x-3 cursor-pointer"
              >
                <div className="p-2 rounded-lg bg-amber-600 text-white shrink-0 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200">
                    Chờ Phản Hồi / Ủy Quyền (Waiting)
                  </h4>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400">
                    Đang chờ người khác phản hồi hoặc tài nguyên hỗ trợ.
                  </p>
                </div>
              </button>

              {/* Option 4: Someday */}
              <button
                onClick={() => handleClarifyDecision('someday')}
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors flex items-start space-x-3 cursor-pointer"
              >
                <div className="p-2 rounded-lg bg-slate-600 text-white shrink-0 mt-0.5">
                  <Inbox className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200">
                    Một Ngày Nào Đó / Dự Án (Someday/Maybe)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Ý tưởng hay chưa cần làm ngay trong tuần này.
                  </p>
                </div>
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setClarifyingTask(null)}
                className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
