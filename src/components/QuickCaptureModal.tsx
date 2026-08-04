import React, { useState } from 'react';
import { ABCDE, ContextTag, KeyResult, Task } from '../types';
import { calculatePriorityScores } from '../utils/priority';
import { Sparkles, X, Plus, Loader2 } from 'lucide-react';

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: Task) => void;
  keyResults: KeyResult[];
}

export const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({
  isOpen,
  onClose,
  onAddTask,
  keyResults,
}) => {
  const [naturalText, setNaturalText] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [context, setContext] = useState<string>('@computer');
  const [isCustomContext, setIsCustomContext] = useState(false);
  const [customContextInput, setCustomContextInput] = useState('');
  const [abcde, setAbcde] = useState<ABCDE>('B');
  const [deadline, setDeadline] = useState('');
  const [estimateMinutes, setEstimateMinutes] = useState(30);
  const [keyResultId, setKeyResultId] = useState('');
  const [whyReason, setWhyReason] = useState('');

  if (!isOpen) return null;

  const handleAiParse = async () => {
    if (!naturalText.trim()) return;
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai/parse-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: naturalText }),
      });
      const data = await res.json();
      if (data.title) setTitle(data.title);
      if (data.description) setDescription(data.description);
      if (data.context) {
        setContext(data.context);
        setIsCustomContext(false);
      }
      if (data.abcde) setAbcde(data.abcde as ABCDE);
      if (data.estimateMinutes) setEstimateMinutes(data.estimateMinutes);
      if (data.deadlineSuggest) setDeadline(data.deadlineSuggest);
      if (data.whyReason) setWhyReason(data.whyReason);
    } catch (err) {
      console.error('AI Parse failed', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Resolve final context
    let finalContext = context;
    if (isCustomContext && customContextInput.trim()) {
      let trimmed = customContextInput.trim();
      if (!trimmed.startsWith('@')) {
        trimmed = '@' + trimmed;
      }
      finalContext = trimmed;
    }

    const partialTask: Partial<Task> = {
      abcde,
      deadline: deadline || undefined,
      keyResultId: keyResultId || undefined,
    };

    const { importanceScore, urgencyScore, quadrant } =
      calculatePriorityScores(partialTask);

    const newTask: Task = {
      id: 'task-' + Date.now(),
      title: title.trim(),
      description: description.trim() || undefined,
      status: 'inbox',
      context: finalContext,
      keyResultId: keyResultId || undefined,
      quadrant,
      abcde,
      importanceScore,
      urgencyScore,
      deadline: deadline || undefined,
      estimateMinutes: Number(estimateMinutes) || 30,
      actualMinutes: 0,
      createdAt: new Date().toISOString(),
      whyReason: whyReason.trim() || undefined,
      subtasks: [],
    };

    onAddTask(newTask);
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setNaturalText('');
    setTitle('');
    setDescription('');
    setContext('@computer');
    setIsCustomContext(false);
    setCustomContextInput('');
    setAbcde('B');
    setDeadline('');
    setEstimateMinutes(30);
    setKeyResultId('');
    setWhyReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header (Fixed) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 shrink-0">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Thu Thập Nhanh (GTD Quick Capture)
              </h2>
              <p className="text-xs text-slate-500">
                Ghi lại công việc vào Inbox mà không cần suy nghĩ phức tạp
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* AI NLU Quick Input */}
          <div className="bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-indigo-900 dark:text-indigo-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Trợ lý AI Trích xuất Công việc (NLU)
              </span>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400">Gemini 3.6 Flash</span>
            </div>
            <div className="flex space-x-2">
              <input
                type="text"
                value={naturalText}
                onChange={(e) => setNaturalText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAiParse())}
                placeholder='Ví dụ: "Học React Query 45 phút tối nay lúc 8h liên quan KR1"'
                className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={handleAiParse}
                disabled={isAiLoading || !naturalText.trim()}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1.5 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isAiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Trích xuất</span>
              </button>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tên công việc <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Nhập tên việc cần làm..."
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Description / Additional Content */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nội dung mô tả & Bối cảnh bổ sung
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Nhập ghi chú chi tiết, tài liệu tham khảo, các bước thực hiện..."
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Context Tag with Custom Edit capability */}
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Bối cảnh (@Context)
                </label>
                {!isCustomContext ? (
                  <select
                    value={context}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') {
                        setIsCustomContext(true);
                      } else {
                        setContext(e.target.value);
                      }
                    }}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="@computer">💻 @computer</option>
                    <option value="@focus">🧠 @focus</option>
                    <option value="@call">📞 @call</option>
                    <option value="@errand">🏃 @errand</option>
                    <option value="@home">🏠 @home</option>
                    <option value="@office">🏢 @office</option>
                    <option value="@meeting">👥 @meeting</option>
                    <option value="__custom__">✏️ Tùy chỉnh bối cảnh khác...</option>
                  </select>
                ) : (
                  <div className="space-y-1">
                    <div className="flex space-x-1">
                      <input
                        type="text"
                        value={customContextInput}
                        onChange={(e) => setCustomContextInput(e.target.value)}
                        placeholder="VD: @khachhang, @daotao..."
                        className="flex-1 bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomContext(false);
                          setCustomContextInput('');
                        }}
                        className="px-2 py-1 text-[10px] text-slate-500 hover:text-slate-700 bg-slate-100 dark:bg-slate-800 rounded-md cursor-pointer"
                      >
                        Chọn sẵn
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* ABCDE Rating */}
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Mức ưu tiên (ABCDE)
                </label>
                <select
                  value={abcde}
                  onChange={(e) => setAbcde(e.target.value as ABCDE)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="A">A - Rất quan trọng</option>
                  <option value="B">B - Quan trọng vừa</option>
                  <option value="C">C - Nên làm</option>
                  <option value="D">D - Ủy quyền / Việc phụ</option>
                  <option value="E">E - Có thể bỏ</option>
                </select>
              </div>

              {/* Estimate Minutes */}
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Thời lượng (phút)
                </label>
                <input
                  type="number"
                  min={5}
                  max={480}
                  step={5}
                  value={estimateMinutes}
                  onChange={(e) => setEstimateMinutes(Number(e.target.value))}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Deadline */}
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Hạn chót (Deadline)
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Link Key Result */}
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Liên kết Key Result (OKR)
                </label>
                <select
                  value={keyResultId}
                  onChange={(e) => setKeyResultId(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Không liên kết</option>
                  {keyResults.map((kr) => (
                    <option key={kr.id} value={kr.id}>
                      {kr.title.length > 35 ? kr.title.slice(0, 35) + '...' : kr.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Why Reason (5W1H) */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Lý do thực hiện (Why trong 5W1H)
              </label>
              <input
                type="text"
                value={whyReason}
                onChange={(e) => setWhyReason(e.target.value)}
                placeholder="Ví dụ: Giúp hoàn thành KR1 đúng tiến độ..."
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

          {/* Sticky Submit Footer */}
          <div className="shrink-0 flex items-center justify-end space-x-3 px-6 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 backdrop-blur-xs z-10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all active:scale-95 cursor-pointer flex items-center space-x-1.5"
            >
              <span>Lưu vào Inbox</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
