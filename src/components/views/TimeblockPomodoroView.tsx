import React, { useState, useEffect, useRef } from 'react';
import { Task, TimeBlock } from '../../types';
import { Play, Pause, RotateCcw, Clock, CheckCircle2, Flame, Volume2 } from 'lucide-react';

interface TimeblockPomodoroViewProps {
  tasks: Task[];
  timeBlocks: TimeBlock[];
  onAddTimeBlock: (tb: TimeBlock) => void;
  onUpdateTaskActualMinutes: (taskId: string, additionalMinutes: number) => void;
}

export const TimeblockPomodoroView: React.FC<TimeblockPomodoroViewProps> = ({
  tasks,
  timeBlocks,
  onAddTimeBlock,
  onUpdateTaskActualMinutes,
}) => {
  const activeTasks = tasks.filter((t) => t.status !== 'done' && t.status !== 'trash');

  // Pomodoro Timer State
  const [selectedTaskId, setSelectedTaskId] = useState<string>(activeTasks[0]?.id || '');
  const [timerMode, setTimerMode] = useState<'pomodoro' | 'break'>('pomodoro');
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60); // 25 minutes default
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId);

  // Play audio chime using Web Audio API
  const playChimeSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5

      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 1.2);
    } catch (e) {
      console.log('Audio not allowed without gesture', e);
    }
  };

  useEffect(() => {
    let timer: any = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      setIsRunning(false);
      playChimeSound();

      if (timerMode === 'pomodoro') {
        // Log finished Pomodoro block
        const now = new Date();
        const startTime = new Date(now.getTime() - 25 * 60 * 1000);

        const newBlock: TimeBlock = {
          id: 'tb-' + Date.now(),
          taskId: selectedTaskId || undefined,
          taskTitle: selectedTask ? selectedTask.title : 'Deep Work Session',
          startTime: startTime.toISOString(),
          endTime: now.toISOString(),
          type: 'pomodoro',
          durationMinutes: 25,
        };

        onAddTimeBlock(newBlock);

        if (selectedTaskId) {
          onUpdateTaskActualMinutes(selectedTaskId, 25);
        }

        // Switch to Break Mode
        setTimerMode('break');
        setTimeLeft(5 * 60);
      } else {
        // Switch back to Pomodoro
        setTimerMode('pomodoro');
        setTimeLeft(25 * 60);
      }
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft, timerMode, selectedTaskId]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = (mode: 'pomodoro' | 'break' = timerMode) => {
    setIsRunning(false);
    setTimerMode(mode);
    setTimeLeft(mode === 'pomodoro' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const todayBlocks = timeBlocks.filter(
    (b) => new Date(b.startTime).toDateString() === new Date().toDateString()
  );

  const totalTodayMinutes = todayBlocks.reduce((acc, b) => acc + b.durationMinutes, 0);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold">5. Quản Lý Thời Gian: Timeblocking & Pomodoro Timer</h1>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Duy trì sự tập trung tối đa bằng chu kỳ Pomodoro 25 phút làm việc / 5 phút nghỉ ngơi. Mọi phiên tập trung sẽ được ghi chép tự động vào lịch sử công việc thực tế.
          </p>
        </div>
        <div className="bg-indigo-900/60 border border-indigo-700/60 px-4 py-2 rounded-xl text-right shrink-0">
          <span className="text-xs text-indigo-300 font-medium">Hôm nay đã tập trung:</span>
          <div className="text-lg font-bold text-white">{totalTodayMinutes} phút</div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TIMER COLUMN (2 Cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Đồng Hồ Pomodoro Cá Nhân
              </span>
              <div className="flex space-x-2">
                <button
                  onClick={() => resetTimer('pomodoro')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    timerMode === 'pomodoro'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Tập trung (25m)
                </button>
                <button
                  onClick={() => resetTimer('break')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    timerMode === 'break'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Nghỉ ngơi (5m)
                </button>
              </div>
            </div>

            {/* Task Selection for Pomodoro */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Gắn phiên làm việc với Task:
              </label>
              <select
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">(Chỉ tập trung tự do, không gắn Task)</option>
                {activeTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    [{t.quadrant}] {t.title} ({t.actualMinutes}/{t.estimateMinutes}m)
                  </option>
                ))}
              </select>
            </div>

            {/* Timer Display Circle */}
            <div className="py-8 text-center space-y-3">
              <div
                className={`text-6xl sm:text-7xl font-mono font-bold tracking-tight transition-colors ${
                  timerMode === 'pomodoro'
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {formatTime(timeLeft)}
              </div>
              <p className="text-xs font-medium text-slate-500">
                {timerMode === 'pomodoro'
                  ? selectedTask
                    ? `Đang thực hiện: "${selectedTask.title}"`
                    : 'Đang trong phiên tập trung 25 phút...'
                  : 'Thời gian thư giãn 5 phút. Hãy duỗi người & uống nước!'}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center space-x-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={toggleTimer}
              className={`px-6 py-3 rounded-xl font-bold text-sm shadow-md flex items-center space-x-2 transition-all active:scale-95 cursor-pointer ${
                isRunning
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : timerMode === 'pomodoro'
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{isRunning ? 'Tạm Dừng' : 'Bắt Đầu Tập Trung'}</span>
            </button>

            <button
              onClick={() => resetTimer()}
              className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              title="Đặt lại đồng hồ"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TIMEBLOCK HISTORY COLUMN */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center space-x-1.5">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>Lịch Sử Tập Trung Hôm Nay</span>
            </h2>
            <span className="text-xs font-bold text-slate-500">{todayBlocks.length} phiên</span>
          </div>

          {todayBlocks.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-8 text-center">
              Chưa có phiên Pomodoro nào được ghi nhận hôm nay. Hãy bấm "Bắt Đầu" để tạo chuỗi tập trung!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
              {todayBlocks.map((b) => (
                <div
                  key={b.id}
                  className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 rounded-xl space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {b.taskTitle}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
                      +{b.durationMinutes}m
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {new Date(b.startTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    -{' '}
                    {new Date(b.endTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
