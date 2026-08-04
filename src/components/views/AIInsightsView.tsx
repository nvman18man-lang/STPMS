import React, { useState } from 'react';
import { Objective, Task, TimeBlock } from '../../types';
import { Sparkles, Activity, AlertTriangle, CheckCircle2, Loader2, Layers, Brain } from 'lucide-react';

interface AIInsightsViewProps {
  tasks: Task[];
  timeBlocks: TimeBlock[];
  objectives: Objective[];
  onAddSubtasksToTask: (taskId: string, subtasks: { id: string; title: string; completed: boolean }[]) => void;
}

export const AIInsightsView: React.FC<AIInsightsViewProps> = ({
  tasks,
  timeBlocks,
  objectives,
  onAddSubtasksToTask,
}) => {
  // Bottleneck Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [healthScore, setHealthScore] = useState<number | null>(88);
  const [summary, setSummary] = useState<string | null>(
    'Hệ thống ghi nhận bạn duy trì tỷ lệ hoàn thành công việc ở mức khá. Tuy nhiên có 2 task trọng tâm ở ô Q2 chưa được gắn thời lượng cụ thể và cần ưu tiên giải quyết.'
  );
  const [actionItems, setActionItems] = useState<string[]>([
    'Tập trung giải quyết 1 task ở Q1 trước khi sang các công việc khác.',
    'Lập kế hoạch Timeblock cho công việc "Lập bản kế hoạch đọc sách GTD".',
    'Xem lại mục tiêu KR1 để đảm bảo các task nối tiếp nhịp nhàng.',
  ]);

  // Task Decomposition state
  const [selectedTaskId, setSelectedTaskId] = useState<string>(tasks[0]?.id || '');
  const [isDecomposing, setIsDecomposing] = useState(false);
  const [decompositionResult, setDecompositionResult] = useState<any>(null);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId);

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/ai/analyze-bottlenecks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks, timeBlocks, okrs: objectives }),
      });
      const data = await res.json();
      if (data.healthScore !== undefined) setHealthScore(data.healthScore);
      if (data.summary) setSummary(data.summary);
      if (data.actionItems) setActionItems(data.actionItems);
    } catch (e) {
      console.error('Failed to run AI analysis', e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDecomposeTask = async () => {
    if (!selectedTask) return;
    setIsDecomposing(true);
    try {
      const res = await fetch('/api/ai/decompose-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskTitle: selectedTask.title,
          taskContext: selectedTask.context,
        }),
      });
      const data = await res.json();
      setDecompositionResult(data);
    } catch (e) {
      console.error('Failed to decompose task', e);
    } finally {
      setIsDecomposing(false);
    }
  };

  const handleApplySubtasks = () => {
    if (!selectedTask || !decompositionResult?.subtasks) return;
    const formattedSubtasks = decompositionResult.subtasks.map((st: any, idx: number) => ({
      id: `st-${Date.now()}-${idx}`,
      title: st.title,
      completed: false,
    }));
    onAddSubtasksToTask(selectedTask.id, formattedSubtasks);
    setDecompositionResult(null);
    alert(`Đã thêm ${formattedSubtasks.length} subtask vào "${selectedTask.title}"!`);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
            <h1 className="text-lg font-bold">6. Trợ Lý AI Agent & Phát Hiện Điểm Nghẽn (Bottleneck Detection)</h1>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Phân tích thông minh bằng Gemini 3.6 Flash: Nhận diện công việc trễ hạn, lệch pha với OKR và gợi ý chia nhỏ mục tiêu phức tạp theo khung 5W-1H.
          </p>
        </div>
        <button
          onClick={handleRunAnalysis}
          disabled={isAnalyzing}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 flex items-center space-x-2 cursor-pointer disabled:opacity-50"
        >
          {isAnalyzing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Brain className="w-4 h-4" />
          )}
          <span>{isAnalyzing ? 'Đang Phân Tích...' : 'Chạy Phân Tích AI'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BOTTLENECK ANALYSIS CARD */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Sức Khỏe Năng Suất & Điểm Nghẽn
              </h2>
            </div>
            {healthScore !== null && (
              <div className="flex items-center space-x-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-full text-xs font-bold">
                <span>Score: {healthScore}/100</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Tóm tắt tình trạng:
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {summary}
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Gợi ý cải thiện ngay:
              </span>
              <ul className="space-y-2">
                {actionItems.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start space-x-2.5 p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-xl text-xs text-indigo-950 dark:text-indigo-200 font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* TASK DECOMPOSITION CARD (5W-1H) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Chia Nhỏ Công Việc Phức Tạp (5W-1H)
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Chọn công việc cần phân rã:
              </label>
              <select
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                {tasks
                  .filter((t) => t.status !== 'done' && t.status !== 'trash')
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
              </select>
            </div>

            <button
              onClick={handleDecomposeTask}
              disabled={isDecomposing || !selectedTask}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {isDecomposing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Phân Rã 5W-1H Bằng AI</span>
            </button>

            {/* Decomposition Output */}
            {decompositionResult && (
              <div className="bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 rounded-xl p-4 space-y-3">
                <div className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
                  Phân tích 5W-1H:
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
                  <p>
                    <strong>What:</strong> {decompositionResult.frameworkBreakdown?.what}
                  </p>
                  <p>
                    <strong>Why:</strong> {decompositionResult.frameworkBreakdown?.why}
                  </p>
                  <p>
                    <strong>How:</strong> {decompositionResult.frameworkBreakdown?.how}
                  </p>
                </div>

                <div className="pt-2 border-t border-indigo-200/60 dark:border-indigo-800">
                  <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
                    Subtasks đề xuất ({decompositionResult.subtasks?.length}):
                  </span>
                  <ul className="mt-1 space-y-1.5 text-xs">
                    {decompositionResult.subtasks?.map((st: any, idx: number) => (
                      <li key={idx} className="flex items-center justify-between text-slate-800 dark:text-slate-200">
                        <span>• {st.title}</span>
                        <span className="text-[10px] text-indigo-600 font-bold">{st.estimateMinutes}m</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={handleApplySubtasks}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  Áp Dụng Danh Sách Subtasks
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
