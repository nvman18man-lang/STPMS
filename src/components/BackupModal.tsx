import React, { useState } from 'react';
import { exportFullDataJSON, importFullDataJSON } from '../utils/storage';
import { Download, Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshData: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  onClose,
  onRefreshData,
}) => {
  const [importJson, setImportJson] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(
    null
  );

  if (!isOpen) return null;

  const handleDownload = () => {
    const jsonStr = exportFullDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stpms-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ text: 'Đã xuất file sao lưu thành công!', type: 'success' });
  };

  const handleImport = () => {
    if (!importJson.trim()) return;
    const success = importFullDataJSON(importJson);
    if (success) {
      setMessage({ text: 'Đã phục hồi dữ liệu thành công!', type: 'success' });
      onRefreshData();
      setTimeout(() => {
        onClose();
      }, 1000);
    } else {
      setMessage({ text: 'File JSON không hợp lệ. Vui lòng kiểm tra lại.', type: 'error' });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportJson(content);
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Sao Lưu & Phục Hồi Dữ Liệu (Local-first)
              </h2>
              <p className="text-xs text-slate-500">
                Toàn bộ dữ liệu của bạn được lưu an toàn trên trình duyệt cá nhân.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {message && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold flex items-center space-x-2 ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div className="space-y-4">
          {/* Export section */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-2 border border-slate-200/60 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              1. Xuất file Sao lưu (.json)
            </h3>
            <p className="text-xs text-slate-500">
              Tải toàn bộ danh sách Tasks, OKRs, Sprints và Lịch sử Pomodoro về máy tính.
            </p>
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Tải File .JSON Về Máy</span>
            </button>
          </div>

          {/* Import section */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-3 border border-slate-200/60 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              2. Phục hồi Dữ liệu từ File .json
            </h3>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 cursor-pointer"
            />
            {importJson && (
              <div className="space-y-2 pt-1">
                <textarea
                  rows={3}
                  value={importJson}
                  onChange={(e) => setImportJson(e.target.value)}
                  className="w-full text-[10px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2"
                />
                <button
                  onClick={handleImport}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Xác Nhận Phục Hồi</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
