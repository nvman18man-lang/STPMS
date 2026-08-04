import React, { useState, useEffect } from 'react';
import { ABCDE, KeyResult, Quadrant, Task } from '../types';
import { X, Edit3, Trash2, CheckCircle, Plus, Trash } from 'lucide-react';
import { calculatePriorityScores } from '../utils/priority';

interface TaskEditModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveTask: (updatedTask: Task) => void;
  onDeleteTask?: (taskId: string) => void;
  keyResults?: KeyResult[];
}

export const TaskEditModal: React.FC<TaskEditModalProps> = ({
  task,
  isOpen,
  onClose,
  onSaveTask,
  onDeleteTask,
  keyResults = [],
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [context, setContext] = useState('@computer');
  const [isCustomContext, setIsCustomContext] = useState(false);
  const [customContextInput, setCustomContextInput] = useState('');
  const [quadrant, setQuadrant] = useState<Quadrant>('Q2');
  const [abcde, setAbcde] = useState<ABCDE>('B');
  const [deadline, setDeadline] = useState('');
  const [estimateMinutes, setEstimateMinutes] = useState(30);
  const [actualMinutes, setActualMinutes] = useState(0);
  const [keyResultId, setKeyResultId] = useState('');
  const [whyReason, setWhyReason] = useState('');
  const [subtasks, setSubtasks] = useState<{ id: string; title: string; completed: boolean }[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setQuadrant(task.quadrant || 'Q2');
      setAbcde(task.abcde || 'B');
      setDeadline(task.deadline || '');
      setEstimateMinutes(task.estimateMinutes || 30);
      setActualMinutes(task.actualMinutes || 0);
      setKeyResultId(task.keyResultId || '');
      setWhyReason(task.whyReason || '');
      setSubtasks(task.subtasks || []);

      const stdContexts = ['@computer', '@focus', '@call', '@errand', '@home', '@office', '@meeting'];
      if (task.context && !stdContexts.includes(task.context)) {
        setIsCustomContext(true);
        setCustomContextInput(task.context);
        setContext(task.context);
      } else {
        setIsCustomContext(false);
        setContext(task.context || '@computer');
        setCustomContextInput('');
      }
    }
  }, [task]);

  if (!isOpen || !task) return null;

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    setSubtasks([
      ...subtasks,
      { id: 'sub-' + Date.now(), title: newSubtaskTitle.trim(), completed: false },
    ]);
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks(
      subtasks.map((st) => (st.id === id ? { ...st, completed: !st.completed } : st))
    );
  };

  const handleDeleteSubtask = (id: string) => {
    setSubtasks(subtasks.filter((st) => st.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let finalContext = context;
    if (isCustomContext && customContextInput.trim()) {
      let trimmed = customContextInput.trim();
      if (!trimmed.startsWith('@')) {
        trimmed = '@' + trimmed;
      }
      finalContext = trimmed;
    }

    const { importanceScore, urgencyScore } = calculatePriorityScores({
      abcde,
      deadline,
      keyResultId: keyResultId || undefined,
    });

    const updatedTask: Task = {
      ...task,
      title: title.trim(),
      description: description.trim() || undefined,
      context: finalContext,
      quadrant,
      abcde,
      importanceScore,
      urgencyScore,
      deadline: deadline || undefined,
      estimateMinutes: Number(estimateMinutes) || 0,
      actualMinutes: Number(actualMinutes) || 0,
      keyResultId: keyResultId || undefined,
      whyReason: whyReason.trim() || undefined,
      subtasks,
    };

    onSaveTask(updatedTask);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Chỉnh Sửa & Bổ Sung Chi Tiết Công Việc
              </h2>
              <p className="text-xs text-slate-500">
                Cập nhật mô tả, bối cảnh, ma trận ưu tiên và danh sách việc phụ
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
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
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
            />
          </div>

          {/* Description & Extra Content */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Mô tả chi tiết, nội dung & tài liệu đính kèm
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nhập nội dung chi tiết, các bước thực hiện, đường link tham khảo..."
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Context, Quadrant & ABCDE Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Context */}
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
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="@computer">💻 @computer</option>
                  <option value="@focus">🧠 @focus</option>
                  <option value="@call">📞 @call</option>
                  <option value="@errand">🏃 @errand</option>
                  <option value="@home">🏠 @home</option>
                  <option value="@office">🏢 @office</option>
                  <option value="@meeting">👥 @meeting</option>
                  <option value="__custom__">✏️ Nhập bối cảnh tùy chỉnh...</option>
                </select>
              ) : (
                <div className="flex space-x-1">
                  <input
                    type="text"
                    value={customContextInput}
                    onChange={(e) => setCustomContextInput(e.target.value)}
                    placeholder="VD: @khachhang..."
                    className="flex-1 bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 rounded-lg px-2 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomContext(false);
                      setCustomContextInput('');
                    }}
                    className="px-2 py-1 text-[10px] text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-md cursor-pointer shrink-0"
                  >
                    Chọn sẵn
                  </button>
                </div>
              )}
            </div>

            {/* Quadrant */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Ma trận Eisenhower
              </label>
              <select
                value={quadrant}
                onChange={(e) => setQuadrant(e.target.value as Quadrant)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Q1">Q1 - Khẩn Cấp & Quan Trọng</option>
                <option value="Q2">Q2 - Quan Trọng (Dài hạn)</option>
                <option value="Q3">Q3 - Khẩn Cấp (Ủy quyền)</option>
                <option value="Q4">Q4 - Ít Quan Trọng</option>
              </select>
            </div>

            {/* ABCDE */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Ưu tiên ABCDE
              </label>
              <select
                value={abcde}
                onChange={(e) => setAbcde(e.target.value as ABCDE)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              >
                <option value="A">A - Rất quan trọng</option>
                <option value="B">B - Quan trọng vừa</option>
                <option value="C">C - Nên làm</option>
                <option value="D">D - Ủy quyền / Phụ</option>
                <option value="E">E - Bỏ qua khi cần</option>
              </select>
            </div>
          </div>

          {/* Time & Deadline Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Dự kiến (phút)
              </label>
              <input
                type="number"
                min={0}
                step={5}
                value={estimateMinutes}
                onChange={(e) => setEstimateMinutes(Number(e.target.value))}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Thực tế (phút)
              </label>
              <input
                type="number"
                min={0}
                step={5}
                value={actualMinutes}
                onChange={(e) => setActualMinutes(Number(e.target.value))}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Why Reason & Key Result */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Lý do thực hiện (Why trong 5W1H)
              </label>
              <input
                type="text"
                value={whyReason}
                onChange={(e) => setWhyReason(e.target.value)}
                placeholder="Tại sao công việc này quan trọng?"
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Mục tiêu OKR liên kết
              </label>
              <select
                value={keyResultId}
                onChange={(e) => setKeyResultId(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Không liên kết OKR</option>
                {keyResults.map((kr) => (
                  <option key={kr.id} value={kr.id}>
                    {kr.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Subtasks Section */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Danh sách việc phụ (Subtasks CheckList)
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSubtask())}
                placeholder="Nhập bước việc nhỏ..."
                className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm</span>
              </button>
            </div>

            {subtasks.length > 0 && (
              <div className="space-y-1.5 mt-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                {subtasks.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between text-xs px-2 py-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleSubtask(st.id)}
                      className="flex items-center space-x-2 text-left cursor-pointer"
                    >
                      <CheckCircle
                        className={`w-4 h-4 ${
                          st.completed ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                      <span
                        className={
                          st.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }
                      >
                        {st.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubtask(st.id)}
                      className="text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

          {/* Sticky Action Footer */}
          <div className="shrink-0 flex items-center justify-between px-6 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 backdrop-blur-xs z-10">
            {onDeleteTask ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm('Bạn có chắc chắn muốn xóa công việc này?')) {
                    onDeleteTask(task.id);
                    onClose();
                  }
                }}
                className="px-3 py-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Xóa Task</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Lưu Thay Đổi
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
