import React from 'react';
import { UserAccount, ViewMode } from '../types';
import {
  Home,
  Inbox,
  LayoutGrid,
  Kanban,
  Target,
  Clock,
  Sparkles,
  Plus,
  Download,
  BookOpen,
  Calendar,
  BarChart3,
  HelpCircle,
  User,
  ShieldCheck,
} from 'lucide-react';

interface NavbarProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  onOpenQuickCapture: () => void;
  onOpenBackupModal: () => void;
  onOpenWeeklyReview: () => void;
  onOpenAuthModal: () => void;
  currentUser: UserAccount | null;
  inboxCount: number;
  ivyLeeCount: number;
  activeTimerRunning?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onViewChange,
  onOpenQuickCapture,
  onOpenBackupModal,
  onOpenWeeklyReview,
  onOpenAuthModal,
  currentUser,
  inboxCount,
  ivyLeeCount,
  activeTimerRunning,
}) => {
  const navItems: { mode: ViewMode; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      mode: 'home',
      label: '1. Trang Chủ',
      icon: <Home className="w-4 h-4" />,
    },
    {
      mode: 'inbox',
      label: '2. Inbox GTD',
      icon: <Inbox className="w-4 h-4" />,
      badge: inboxCount,
    },
    {
      mode: 'eisenhower',
      label: '3. Ma Trận Eisenhower',
      icon: <LayoutGrid className="w-4 h-4" />,
      badge: ivyLeeCount > 0 ? ivyLeeCount : undefined,
    },
    {
      mode: 'kanban',
      label: '4. Bảng Kanban',
      icon: <Kanban className="w-4 h-4" />,
    },
    {
      mode: 'okr',
      label: '5. Mục Tiêu OKR',
      icon: <Target className="w-4 h-4" />,
    },
    {
      mode: 'timeblock',
      label: '6. Pomodoro Timer',
      icon: <Clock className="w-4 h-4" />,
    },
    {
      mode: 'calendar',
      label: '7. Lịch Tuần/Tháng',
      icon: <Calendar className="w-4 h-4" />,
    },
    {
      mode: 'reports',
      label: '8. Báo Cáo Excel',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      mode: 'guide',
      label: '9. Hướng Dẫn & Khoa Học',
      icon: <HelpCircle className="w-4 h-4" />,
    },
    {
      mode: 'ai_insights',
      label: '10. AI Bottleneck',
      icon: <Sparkles className="w-4 h-4" />,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 text-white backdrop-blur-md border-b border-slate-800/80 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onViewChange('inbox')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white flex items-center justify-center font-black text-lg shadow-lg shadow-indigo-500/25 border border-indigo-400/30">
              ST
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-white text-base tracking-tight drop-shadow-xs">
                  STPMS
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                  Khoa Học Năng Suất
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Scientific Task & Productivity Management
              </p>
            </div>
          </div>

          {/* Action Bar & User Profile */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Quick Capture Button (Primary Action) */}
            <button
              onClick={onOpenQuickCapture}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer border border-indigo-400/20"
              title="Nhập nhanh công việc (Ctrl+Shift+I)"
            >
              <Plus className="w-4 h-4" />
              <span>Thu thập (Capture)</span>
            </button>

            {/* Weekly Review Trigger */}
            <button
              onClick={onOpenWeeklyReview}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-colors cursor-pointer"
              title="Đánh giá tuần (Weekly Review)"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden lg:inline">Review Tuần</span>
            </button>

            {/* Backup & Import Data */}
            <button
              onClick={onOpenBackupModal}
              className="p-2 rounded-xl text-slate-300 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-colors cursor-pointer"
              title="Sao lưu & Phục hồi dữ liệu (.json)"
            >
              <Download className="w-4 h-4" />
            </button>

            {/* User Account / Auth Modal Trigger */}
            <button
              onClick={onOpenAuthModal}
              className="inline-flex items-center space-x-2 pl-2 pr-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white transition-all cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[10px]">
                {currentUser ? currentUser.name.charAt(0).toUpperCase() : '?'}
              </div>
              <span className="hidden md:inline max-w-[120px] truncate">
                {currentUser ? currentUser.name : 'Đăng Nhập'}
              </span>
            </button>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <nav className="flex space-x-1 overflow-x-auto pb-2.5 scrollbar-none border-t border-slate-800/80 pt-2">
          {navItems.map((item) => {
            const isActive = currentView === item.mode;
            return (
              <button
                key={item.mode}
                onClick={() => onViewChange(item.mode)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 border border-indigo-400/40'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-white text-indigo-700' : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {item.mode === 'timeblock' && activeTimerRunning && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

