import React, { useState } from 'react';
import { KeyResult, Objective, Task } from '../../types';
import { Target, Plus, CheckCircle2, TrendingUp, HelpCircle } from 'lucide-react';

interface OKRViewProps {
  objectives: Objective[];
  keyResults: KeyResult[];
  tasks: Task[];
  onAddObjective: (obj: Objective) => void;
  onAddKeyResult: (kr: KeyResult) => void;
  onUpdateKeyResultProgress: (krId: string, delta: number) => void;
}

export const OKRView: React.FC<OKRViewProps> = ({
  objectives,
  keyResults,
  tasks,
  onAddObjective,
  onAddKeyResult,
  onUpdateKeyResultProgress,
}) => {
  const [showObjModal, setShowObjModal] = useState(false);
  const [showKrModal, setShowKrModal] = useState(false);
  const [selectedObjId, setSelectedObjId] = useState<string>('');

  // Objective Form
  const [objTitle, setObjTitle] = useState('');
  const [objWhy, setObjWhy] = useState('');
  const [objPeriod, setObjPeriod] = useState('2026-Q1');

  // Key Result Form
  const [krTitle, setKrTitle] = useState('');
  const [krTarget, setKrTarget] = useState(5);
  const [krUnit, setKrUnit] = useState('kết quả');

  const handleCreateObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!objTitle.trim()) return;

    const newObj: Objective = {
      id: 'obj-' + Date.now(),
      title: objTitle.trim(),
      why: objWhy.trim() || undefined,
      period: objPeriod,
      smartScore: 90,
      progress: 0,
    };

    onAddObjective(newObj);
    setObjTitle('');
    setObjWhy('');
    setShowObjModal(false);
  };

  const handleCreateKeyResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!krTitle.trim() || !selectedObjId) return;

    const newKr: KeyResult = {
      id: 'kr-' + Date.now(),
      objectiveId: selectedObjId,
      title: krTitle.trim(),
      metricTarget: Number(krTarget) || 1,
      metricCurrent: 0,
      unit: krUnit.trim() || 'đơn vị',
      weight: 1.0,
    };

    onAddKeyResult(newKr);
    setKrTitle('');
    setShowKrModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold">4. Quản Trị Mục Tiêu OKRs & KPIs (SMART Framework)</h1>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Kết nối công việc hàng ngày với mục tiêu dài hạn. Mỗi Task trong STPMS có thể gắn trực tiếp với Key Result tương ứng để đo lường tiến độ thực tế chính xác.
          </p>
        </div>
        <button
          onClick={() => setShowObjModal(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
        >
          + Thêm Mục Tiêu (Objective)
        </button>
      </div>

      {/* Objectives & KRs List */}
      <div className="space-y-5">
        {objectives.map((obj) => {
          const objKrs = keyResults.filter((kr) => kr.objectiveId === obj.id);

          // Calculate progress percentage for objective from KRs
          let totalProgress = 0;
          if (objKrs.length > 0) {
            const sum = objKrs.reduce((acc, kr) => {
              const krPercent = Math.min(100, Math.round((kr.metricCurrent / kr.metricTarget) * 100));
              return acc + krPercent;
            }, 0);
            totalProgress = Math.round(sum / objKrs.length);
          }

          return (
            <div
              key={obj.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4"
            >
              {/* Objective Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                      {obj.period}
                    </span>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {obj.title}
                    </h2>
                  </div>
                  {obj.why && (
                    <p className="text-xs text-slate-500 italic">Lý do (Why): {obj.why}</p>
                  )}
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Đạt: {totalProgress}%
                    </span>
                    <p className="text-[10px] text-slate-400">SMART Score: {obj.smartScore}/100</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedObjId(obj.id);
                      setShowKrModal(true);
                    }}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Key Result</span>
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${totalProgress}%` }}
                />
              </div>

              {/* Key Results List */}
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Kết Quả Key Results ({objKrs.length}):
                </h3>

                {objKrs.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Chưa có Key Result nào.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {objKrs.map((kr) => {
                      const linkedTasks = tasks.filter((t) => t.keyResultId === kr.id);
                      const doneLinkedTasks = linkedTasks.filter((t) => t.status === 'done');
                      const krPercent = Math.min(
                        100,
                        Math.round((kr.metricCurrent / kr.metricTarget) * 100)
                      );

                      return (
                        <div
                          key={kr.id}
                          className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 p-3.5 rounded-xl space-y-2"
                        >
                          <div className="flex items-start justify-between">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {kr.title}
                            </span>
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              {kr.metricCurrent} / {kr.metricTarget} {kr.unit}
                            </span>
                          </div>

                          {/* KR Progress */}
                          <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 transition-all"
                              style={{ width: `${krPercent}%` }}
                            />
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                            <span>
                              Linked Tasks: {doneLinkedTasks.length}/{linkedTasks.length} done
                            </span>
                            <div className="flex space-x-1">
                              <button
                                onClick={() => onUpdateKeyResultProgress(kr.id, -1)}
                                className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-100 cursor-pointer"
                              >
                                -
                              </button>
                              <button
                                onClick={() => onUpdateKeyResultProgress(kr.id, 1)}
                                className="px-2 py-0.5 rounded bg-indigo-600 text-white font-bold hover:bg-indigo-700 cursor-pointer"
                              >
                                + Tiến độ
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Objective Modal */}
      {showObjModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Thêm Mục Tiêu Chiến Lược (Objective)
            </h3>
            <form onSubmit={handleCreateObjective} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mục tiêu (Objective)
                </label>
                <input
                  type="text"
                  required
                  value={objTitle}
                  onChange={(e) => setObjTitle(e.target.value)}
                  placeholder="Ví dụ: Đạt chứng chỉ AWS Solutions Architect"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Lý do thực hiện (Why)
                </label>
                <input
                  type="text"
                  value={objWhy}
                  onChange={(e) => setObjWhy(e.target.value)}
                  placeholder="Thăng tiến sự nghiệp cá nhân năm 2026"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Giai đoạn
                </label>
                <select
                  value={objPeriod}
                  onChange={(e) => setObjPeriod(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="2026-Q1">2026 - Quý 1</option>
                  <option value="2026-Q2">2026 - Quý 2</option>
                  <option value="2026">Cả Năm 2026</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowObjModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-500 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Lưu Objective
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Key Result Modal */}
      {showKrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Thêm Key Result Cho Objective
            </h3>
            <form onSubmit={handleCreateKeyResult} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Kết quả Then chốt (Key Result)
                </label>
                <input
                  type="text"
                  required
                  value={krTitle}
                  onChange={(e) => setKrTitle(e.target.value)}
                  placeholder="Ví dụ: Đạt 850 điểm thi thử"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Chỉ số mục tiêu
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={krTarget}
                    onChange={(e) => setKrTarget(Number(e.target.value))}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Đơn vị đo
                  </label>
                  <input
                    type="text"
                    value={krUnit}
                    onChange={(e) => setKrUnit(e.target.value)}
                    placeholder="bài test, km, cuốn sách..."
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowKrModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-500 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Lưu Key Result
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
