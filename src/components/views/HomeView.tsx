import React, { useState } from 'react';
import {
  Task,
  Objective,
  KeyResult,
  TimeBlock,
  ViewMode,
} from '../../types';
import {
  LayoutDashboard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Target,
  Sparkles,
  ArrowRight,
  Zap,
  Calendar,
  Layers,
  Inbox,
  BarChart3,
  ListTodo,
  TrendingUp,
  Plus,
  Edit3,
  Filter,
  Search,
  CheckCircle,
  XCircle,
  CalendarDays,
} from 'lucide-react';

interface HomeViewProps {
  tasks: Task[];
  objectives: Objective[];
  keyResults: KeyResult[];
  timeBlocks: TimeBlock[];
  onViewChange: (view: ViewMode) => void;
  onUpdateTaskStatus: (taskId: string, newStatus: Task['status']) => void;
  onOpenQuickCapture: () => void;
  onEditTask?: (task: Task) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  tasks,
  objectives,
  keyResults,
  timeBlocks,
  onViewChange,
  onUpdateTaskStatus,
  onOpenQuickCapture,
  onEditTask,
}) => {
  const activeTasks = tasks.filter((t) => t.status !== 'trash');
  const doneTasks = activeTasks.filter((t) => t.status === 'done');
  const pendingTasks = activeTasks.filter((t) => t.status !== 'done');

  // Filter states
  const [timeFilter, setTimeFilter] = useState<'all' | 'week' | 'month' | 'year'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Date Check Helpers for Week, Month, Year
  const isDateInCurrentWeek = (dateStr?: string) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    const now = new Date();
    const day = now.getDay();
    const diffToMon = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diffToMon));
    monday.setHours(0, 0, 0, 0);
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);
    return d >= monday && d <= sunday;
  };

  const isDateInCurrentMonth = (dateStr?: string) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  };

  const isDateInCurrentYear = (dateStr?: string) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    const now = new Date();
    return d.getFullYear() === now.getFullYear();
  };

  const filterTaskByTime = (t: Task) => {
    if (timeFilter === 'all') return true;
    const targetDate = t.deadline || t.createdAt;
    if (timeFilter === 'week') return isDateInCurrentWeek(targetDate);
    if (timeFilter === 'month') return isDateInCurrentMonth(targetDate);
    if (timeFilter === 'year') return isDateInCurrentYear(targetDate);
    return true;
  };

  const filterTaskByStatus = (t: Task) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'done') return t.status === 'done';
    if (statusFilter === 'pending') return t.status !== 'done';
    return true;
  };

  const filteredHomeTasks = activeTasks.filter(
    (t) =>
      filterTaskByTime(t) &&
      filterTaskByStatus(t) &&
      (!searchQuery ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.context && t.context.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  // Counts for filter badges
  const weekCount = activeTasks.filter((t) => isDateInCurrentWeek(t.deadline || t.createdAt)).length;
  const monthCount = activeTasks.filter((t) => isDateInCurrentMonth(t.deadline || t.createdAt)).length;
  const yearCount = activeTasks.filter((t) => isDateInCurrentYear(t.deadline || t.createdAt)).length;
  const doneCount = activeTasks.filter((t) => t.status === 'done').length;
  const pendingCount = activeTasks.filter((t) => t.status !== 'done').length;

  // Metrics
  const totalTasksCount = activeTasks.length;
  const completionPercentage = totalTasksCount > 0 ? Math.round((doneTasks.length / totalTasksCount) * 100) : 0;

  // Urgent / Q1 tasks
  const q1Tasks = pendingTasks.filter((t) => t.quadrant === 'Q1');
  const q2Tasks = pendingTasks.filter((t) => t.quadrant === 'Q2');

  // Ivy Lee ranked tasks
  const ivyLeeTasks = pendingTasks
    .filter((t) => t.ivyLeeRank && t.ivyLeeRank >= 1 && t.ivyLeeRank <= 6)
    .sort((a, b) => (a.ivyLeeRank || 99) - (b.ivyLeeRank || 99));

  // Tasks near deadline (today or past due)
  const todayStr = new Date().toISOString().split('T')[0];
  const urgentDeadlineTasks = pendingTasks.filter((t) => t.deadline && t.deadline <= todayStr);

  // Total Focus Minutes Today
  const totalActualMinutes = activeTasks.reduce((acc, t) => acc + (t.actualMinutes || 0), 0);
  const totalHours = Math.round((totalActualMinutes / 60) * 10) / 10;

  // OKR Overall Progress
  const overallOkrProgress =
    objectives.length > 0
      ? Math.round(objectives.reduce((acc, o) => acc + (o.progress || 0), 0) / objectives.length)
      : 0;

  const getStatusBadge = (status: Task['status']) => {
    switch (status) {
      case 'done':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Đã hoàn thành</span>;
      case 'in_progress':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Đang thực hiện</span>;
      case 'next_action':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">Hành động tiếp theo</span>;
      case 'waiting':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">Chờ phản hồi</span>;
      default:
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-700 text-slate-300">Hòm thư Inbox</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
            <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
            <span>Bảng Điều Khiển Tổng Quan Năng Suất</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Trang Chủ - Tổng Quan Công Việc & Chỉ Số Thực Thi
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
            Hệ thống quản trị STPMS tổng hợp tức thì các công việc khẩn cấp, danh sách ưu tiên Ivy Lee Top 6, tiến độ OKRs chiến lược và phân bổ ma trận Eisenhower.
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0 z-10">
          <button
            onClick={onOpenQuickCapture}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 active:scale-95 flex items-center space-x-2 cursor-pointer border border-indigo-400/20"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Việc Nhanh</span>
          </button>
          <button
            onClick={() => onViewChange('reports')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 active:scale-95 flex items-center space-x-2 cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <span>Báo Cáo Excel</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-md hover:border-slate-700 transition-all space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Tổng Công Việc Active</span>
            <ListTodo className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-white">{totalTasksCount}</span>
            <span className="text-xs text-slate-400">công việc</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800">
            <span>Hoàn thành: <strong className="text-emerald-400">{doneTasks.length}</strong></span>
            <span>Đang chờ: <strong className="text-amber-400">{pendingTasks.length}</strong></span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-md hover:border-slate-700 transition-all space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Tỷ Lệ Hoàn Thành</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-emerald-400">{completionPercentage}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-md hover:border-slate-700 transition-all space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Thời Gian Tập Trung</span>
            <Clock className="w-4 h-4 text-violet-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-white">{totalHours}</span>
            <span className="text-xs text-slate-400">giờ thực tế</span>
          </div>
          <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
            Tổng {totalActualMinutes} phút tích lũy
          </p>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-md hover:border-slate-700 transition-all space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Tiến Độ Mục Tiêu OKR</span>
            <Target className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-amber-400">{overallOkrProgress}%</span>
          </div>
          <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
            {objectives.length} Mục tiêu & {keyResults.length} Key Results
          </p>
        </div>
      </div>

      {/* Dynamic Task Filter Panel: Tuần / Tháng / Năm & Hoàn Thành / Chưa Hoàn Thành */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-md space-y-5">
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-extrabold text-white">
                Bộ Lọc Công Việc Trực Quan (Tuần / Tháng / Năm & Trạng Thái)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Tra cứu nhanh toàn bộ task theo chu kỳ thời gian và tình trạng thực thi ngay tại Trang chủ.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên, bối cảnh..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        {/* Filter Tabs Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
          {/* Time Filter Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
              <CalendarDays className="w-3.5 h-3.5 text-indigo-400" /> Thời gian:
            </span>
            <button
              onClick={() => setTimeFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                timeFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Tất cả ({activeTasks.length})
            </button>
            <button
              onClick={() => setTimeFilter('week')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                timeFilter === 'week'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Tuần này ({weekCount})
            </button>
            <button
              onClick={() => setTimeFilter('month')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                timeFilter === 'month'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Tháng này ({monthCount})
            </button>
            <button
              onClick={() => setTimeFilter('year')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                timeFilter === 'year'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Năm nay ({yearCount})
            </button>
          </div>

          {/* Completion Status Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto shrink-0">
            <span className="text-xs font-bold text-slate-400 mr-1">Trạng thái:</span>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Tất cả
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                statusFilter === 'pending'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Chưa xong ({pendingCount})
            </button>
            <button
              onClick={() => setStatusFilter('done')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                statusFilter === 'done'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Đã xong ({doneCount})
            </button>
          </div>
        </div>

        {/* Task Cards Grid */}
        {filteredHomeTasks.length === 0 ? (
          <div className="p-8 text-center bg-slate-950/40 rounded-2xl border border-slate-800 space-y-2">
            <CheckCircle2 className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-xs font-bold text-slate-300">Không tìm thấy công việc nào phù hợp!</p>
            <p className="text-[11px] text-slate-500">
              Thử thay đổi mốc thời gian (Tuần / Tháng / Năm) hoặc bộ lọc trạng thái ở trên.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {filteredHomeTasks.map((task) => (
              <div
                key={task.id}
                className="p-4 bg-slate-950/70 hover:bg-slate-800/50 border border-slate-800 hover:border-indigo-500/40 rounded-2xl transition-all space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-extrabold text-white line-clamp-2">{task.title}</span>
                    {getStatusBadge(task.status)}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                      [{task.quadrant || 'Q2'}]
                    </span>
                    <span className="px-2 py-0.5 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-500/20">
                      {task.context || '@computer'}
                    </span>
                    {task.deadline && (
                      <span className="text-slate-400">
                        Hạn: <strong className="text-amber-400">{task.deadline}</strong>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                  <span>
                    Dự kiến: <strong className="text-slate-200">{task.estimateMinutes || 0}m</strong>
                  </span>

                  <div className="flex items-center space-x-2">
                    {onEditTask && (
                      <button
                        onClick={() => onEditTask(task)}
                        className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
                        title="Chỉnh sửa chi tiết"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {task.status === 'done' ? (
                      <button
                        onClick={() => onUpdateTaskStatus(task.id, 'in_progress')}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-amber-600/20 text-slate-300 hover:text-amber-300 border border-slate-700 rounded-xl text-[11px] font-bold transition-all cursor-pointer"
                      >
                        Chưa xong
                      </button>
                    ) : (
                      <button
                        onClick={() => onUpdateTaskStatus(task.id, 'done')}
                        className="px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 rounded-xl text-[11px] font-bold transition-all cursor-pointer"
                      >
                        Xong ngay
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Content Grid: Left Column (Priority & Urgent) + Right Column (Ivy Lee & Shortcuts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols wide) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Urgent & High Priority (Q1 & Sát Deadline) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">
                  Công Việc Khẩn Cấp & Cần Giải Quyết Ngay (Q1 / Sát Hạn)
                </h2>
              </div>
              <span className="text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-full">
                {q1Tasks.length + urgentDeadlineTasks.length} cần chú ý
              </span>
            </div>

            {q1Tasks.length === 0 && urgentDeadlineTasks.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/50 rounded-2xl border border-slate-800/60 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-xs text-slate-300 font-bold">Không có khủng hoảng hay áp lực khẩn cấp!</p>
                <p className="text-[11px] text-slate-500">Bạn đang kiểm soát rất tốt tiến độ công việc.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {[...q1Tasks, ...urgentDeadlineTasks]
                  // Unique by id
                  .filter((v, i, a) => a.findIndex((t) => t.id === v.id) === i)
                  .slice(0, 5)
                  .map((task) => (
                    <div
                      key={task.id}
                      className="p-4 bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800/80 hover:border-red-500/30 rounded-2xl transition-all flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-white truncate">{task.title}</span>
                          <span className="px-2 py-0.2 text-[10px] font-bold rounded bg-red-500/20 text-red-300 border border-red-500/30">
                            Q1 Do First
                          </span>
                        </div>
                        <div className="flex items-center space-x-3 text-[11px] text-slate-400">
                          <span>Bối cảnh: <strong className="text-slate-300">{task.context}</strong></span>
                          <span>Hạn chót: <strong className="text-red-400">{task.deadline || 'Chưa đặt'}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        {onEditTask && (
                          <button
                            onClick={() => onEditTask(task)}
                            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
                            title="Chỉnh sửa chi tiết"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => onUpdateTaskStatus(task.id, 'done')}
                          className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer"
                        >
                          Xong ngay
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Q2 Focus Area (Important & Non-Urgent - Key to Long-term Success) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
                <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">
                  Trọng Tâm Dài Hạn Q2 (Quan Trọng Không Khẩn Cấp)
                </h2>
              </div>
              <button
                onClick={() => onViewChange('eisenhower')}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 cursor-pointer"
              >
                <span>Xem ma trận</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q2Tasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  className="p-3.5 bg-indigo-950/20 border border-indigo-500/20 hover:border-indigo-500/40 rounded-2xl space-y-2 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white truncate">{task.title}</span>
                    {getStatusBadge(task.status)}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Dự kiến: {task.estimateMinutes} phút</span>
                    <span className="text-indigo-300 font-semibold">{task.context}</span>
                  </div>
                </div>
              ))}
              {q2Tasks.length === 0 && (
                <p className="text-xs text-slate-500 italic col-span-2 py-4 text-center">
                  Chưa có task nào được xếp vào ô Q2. Hãy lập kế hoạch dài hạn!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col wide): Ivy Lee & Quick Shortcuts */}
        <div className="space-y-6">
          {/* Ivy Lee Top 6 Tasks */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-emerald-400" />
                <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">
                  Ivy Lee Top 6 Ưu Tiên
                </h2>
              </div>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                Đơn nhiệm
              </span>
            </div>

            {ivyLeeTasks.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 space-y-2 bg-slate-950/40 rounded-2xl border border-slate-800">
                <p>Chưa có việc nào gán thứ tự Ivy Lee 1 - 6.</p>
                <button
                  onClick={() => onViewChange('inbox')}
                  className="text-xs font-bold text-indigo-400 hover:underline cursor-pointer"
                >
                  Gán thứ tự ngay tại Inbox →
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {ivyLeeTasks.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 bg-slate-950/70 border border-slate-800 hover:border-emerald-500/30 rounded-2xl flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-xs font-black shrink-0">
                        #{t.ivyLeeRank}
                      </span>
                      <span className="text-xs font-bold text-slate-200 truncate">{t.title}</span>
                    </div>
                    <button
                      onClick={() => onUpdateTaskStatus(t.id, 'done')}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors shrink-0 cursor-pointer"
                      title="Hoàn thành"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Module Shortcuts */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-md space-y-3">
            <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
              Đường Tắt Đến Các Module Khoa Học
            </h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onViewChange('inbox')}
                className="p-3 bg-slate-950/60 hover:bg-slate-800 border border-slate-800 rounded-2xl text-left transition-all group cursor-pointer"
              >
                <Inbox className="w-4 h-4 text-indigo-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="text-xs font-bold text-white">1. Hòm Thư Inbox</div>
                <div className="text-[10px] text-slate-400">Thu thập & Làm rõ</div>
              </button>

              <button
                onClick={() => onViewChange('eisenhower')}
                className="p-3 bg-slate-950/60 hover:bg-slate-800 border border-slate-800 rounded-2xl text-left transition-all group cursor-pointer"
              >
                <Layers className="w-4 h-4 text-amber-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="text-xs font-bold text-white">2. Eisenhower</div>
                <div className="text-[10px] text-slate-400">Ma trận 4 ô</div>
              </button>

              <button
                onClick={() => onViewChange('kanban')}
                className="p-3 bg-slate-950/60 hover:bg-slate-800 border border-slate-800 rounded-2xl text-left transition-all group cursor-pointer"
              >
                <ListTodo className="w-4 h-4 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="text-xs font-bold text-white">3. Bảng Kanban</div>
                <div className="text-[10px] text-slate-400">Luồng Sprint & WIP</div>
              </button>

              <button
                onClick={() => onViewChange('timeblock')}
                className="p-3 bg-slate-950/60 hover:bg-slate-800 border border-slate-800 rounded-2xl text-left transition-all group cursor-pointer"
              >
                <Clock className="w-4 h-4 text-rose-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="text-xs font-bold text-white">5. Pomodoro</div>
                <div className="text-[10px] text-slate-400">Phiên tập trung</div>
              </button>

              <button
                onClick={() => onViewChange('calendar')}
                className="p-3 bg-slate-950/60 hover:bg-slate-800 border border-slate-800 rounded-2xl text-left transition-all group cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-cyan-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="text-xs font-bold text-white">6. Lịch Tuần/Tháng</div>
                <div className="text-[10px] text-slate-400">Lập kế hoạch</div>
              </button>

              <button
                onClick={() => onViewChange('reports')}
                className="p-3 bg-slate-950/60 hover:bg-slate-800 border border-slate-800 rounded-2xl text-left transition-all group cursor-pointer"
              >
                <BarChart3 className="w-4 h-4 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="text-xs font-bold text-white">7. Xuất Excel</div>
                <div className="text-[10px] text-slate-400">Báo cáo chuẩn hóa</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
