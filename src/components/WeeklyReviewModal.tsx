import React, { useState } from 'react';
import { WeeklyReview } from '../types';
import { BookOpen, X, CheckCircle2, Download, FileSpreadsheet, HelpCircle, Sparkles, Check, ChevronRight, Layers, LayoutDashboard, Calendar, Clock, Target, ShieldCheck, Kanban } from 'lucide-react';

interface WeeklyReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveReview: (review: WeeklyReview) => void;
  reviews: WeeklyReview[];
}

export const WeeklyReviewModal: React.FC<WeeklyReviewModalProps> = ({
  isOpen,
  onClose,
  onSaveReview,
  reviews,
}) => {
  const [activeTab, setActiveTab] = useState<'review' | 'guide'>('review');
  const [wentWell, setWentWell] = useState('');
  const [toImprove, setToImprove] = useState('');
  const [actionItems, setActionItems] = useState('');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentPeriod = `2026-W${Math.ceil(
    (new Date().getTime() - new Date(2026, 0, 1).getTime()) / (7 * 24 * 3600 * 1000)
  )}`;

  // Function to export formatted Excel with borders & alignments (Kẻ bảng chuẩn & Căn chỉnh in ấn)
  const exportWeeklyReviewsToExcelFormatted = (reviewsToExport: WeeklyReview[], customTitle?: string) => {
    const dateStamp = new Date().toISOString().split('T')[0];
    const reportTitle = customTitle || `BÁO CÁO ĐÁNH GIÁ VÀ CẢI TIẾN CÔNG VIỆC TUẦN (WEEKLY REVIEW)`;

    let rowsHtml = '';
    reviewsToExport.forEach((r, idx) => {
      const createdDateStr = r.createdAt ? new Date(r.createdAt).toLocaleString('vi-VN') : '-';
      rowsHtml += `
        <tr>
          <td style="border: 1px solid #000000; text-align: center; font-weight: bold; vertical-align: top; padding: 8px;">${idx + 1}</td>
          <td style="border: 1px solid #000000; text-align: center; font-weight: bold; vertical-align: top; padding: 8px; color: #1e1b4b;">${r.period}</td>
          <td style="border: 1px solid #000000; text-align: center; vertical-align: top; padding: 8px;">${createdDateStr}</td>
          <td style="border: 1px solid #000000; text-align: left; vertical-align: top; padding: 8px; line-height: 1.4;">
            <div style="font-weight: bold; color: #166534; margin-bottom: 4px;">✓ Điểm Đã Làm Tốt:</div>
            ${r.wentWell || '-'}
          </td>
          <td style="border: 1px solid #000000; text-align: left; vertical-align: top; padding: 8px; line-height: 1.4;">
            <div style="font-weight: bold; color: #92400e; margin-bottom: 4px;">⚠ Điểm Cần Cải Thiện:</div>
            ${r.toImprove || '-'}
          </td>
          <td style="border: 1px solid #000000; text-align: left; vertical-align: top; padding: 8px; line-height: 1.4;">
            <div style="font-weight: bold; color: #1e40af; margin-bottom: 4px;">🎯 Hành Động Tuần Tới:</div>
            ${r.actionItems || '-'}
          </td>
        </tr>
      `;
    });

    if (reviewsToExport.length === 0) {
      rowsHtml = `
        <tr>
          <td colspan="6" style="border: 1px solid #000000; text-align: center; padding: 16px; color: #64748b;">
            Chưa có nhật ký đánh giá tuần nào được ghi nhận.
          </td>
        </tr>
      `;
    }

    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Danh Gia Tuan Ke Bang</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                  <x:Print>
                    <x:ValidPrinterInfo/>
                    <x:HorizontalResolution>600</x:HorizontalResolution>
                    <x:VerticalResolution>600</x:VerticalResolution>
                  </x:Print>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          body, table, td, th {
            font-family: 'Times New Roman', Times, serif;
            font-size: 11pt;
            color: #0f172a;
          }
          table {
            border-collapse: collapse !important;
            width: 100%;
            margin-bottom: 20px;
            border: 1px solid #000000;
          }
          th {
            border: 1px solid #000000 !important;
            background-color: #1e1b4b !important;
            color: #ffffff !important;
            padding: 10px 8px;
            font-weight: bold;
            text-align: center;
            font-size: 11pt;
            vertical-align: middle;
          }
          td {
            border: 1px solid #000000 !important;
            padding: 8px;
            font-size: 10.5pt;
          }
          .title-header { text-align: center; font-size: 16pt; font-weight: bold; color: #1e1b4b; margin-bottom: 4px; }
          .subtitle-header { text-align: center; font-size: 13pt; font-weight: bold; color: #334155; margin-bottom: 8px; }
          .meta-header { text-align: center; font-size: 10pt; font-style: italic; color: #64748b; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="title-header">HỆ THỐNG QUẢN LÝ CÔNG VIỆC KHOA HỌC STPMS</div>
        <div class="subtitle-header">${reportTitle}</div>
        <div class="meta-header">Thời gian trích xuất: ${new Date().toLocaleString('vi-VN')} | Đã kẻ bảng khung viền sắc nét & căn chỉnh in ấn</div>

        <table border="1" cellSpacing="0" cellPadding="8" bordercolor="#000000" style="border-collapse: collapse; width: 100%; border: 1px solid #000000;">
          <thead>
            <tr>
              <th style="width: 50px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff;">STT</th>
              <th style="width: 100px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff;">Kỳ Review</th>
              <th style="width: 140px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff;">Ngày Lập</th>
              <th style="border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff;">1. Điểm Làm Tốt (Went Well)</th>
              <th style="border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff;">2. Điểm Cần Cải Thiện (To Improve)</th>
              <th style="border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff;">3. Hành Động Tuần Tới (Action Items)</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <br/><br/>
        <table style="border: none; width: 100%;">
          <tr style="border: none;">
            <td colspan="3" style="text-align: center; font-weight: bold; border: none !important; font-size: 11pt;">
              NGƯỜI LẬP ĐÁNH GIÁ<br/><br/><br/><br/>
              (Ký & ghi rõ họ tên)
            </td>
            <td colspan="3" style="text-align: center; font-weight: bold; border: none !important; font-size: 11pt;">
              XÁC NHẬN CỦA QUẢN LÝ / LÃNH ĐẠO<br/><br/><br/><br/>
              (Ký & ghi rõ họ tên)
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], {
      type: 'application/vnd.ms-excel;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Bao_Cao_Danh_Gia_Tuan_KeBang_${dateStamp}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice('Đã xuất thành công báo cáo Đánh Giá Tuần ra File Excel Kẻ Bảng chuẩn!');
    setTimeout(() => setExportNotice(null), 4000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wentWell.trim() && !toImprove.trim()) return;

    const newReview: WeeklyReview = {
      id: 'review-' + Date.now(),
      period: currentPeriod,
      wentWell: wentWell.trim(),
      toImprove: toImprove.trim(),
      actionItems: actionItems.trim(),
      createdAt: new Date().toISOString(),
    };

    onSaveReview(newReview);
    // Automatically offer formatted excel download for newly created review
    exportWeeklyReviewsToExcelFormatted([newReview], `BÁO CÁO ĐÁNH GIÁ CÔNG VIỆC KỲ ${currentPeriod}`);

    setWentWell('');
    setToImprove('');
    setActionItems('');
    onClose();
  };

  const softwareGuideSections = [
    {
      icon: LayoutDashboard,
      title: '1. Trang Chủ (Dashboard) & Lọc Đa Chiều',
      content: 'Trang chủ cho phép xem chỉ số công việc theo thời gian thực. Tích hợp bộ lọc thời gian (Tuần này / Tháng này / Năm nay / Tất cả) và bộ lọc trạng thái (Đã xong / Chưa xong) giúp tra cứu tiến độ công việc siêu tốc.',
    },
    {
      icon: BookOpen,
      title: '2. Thu Thập Nhanh (Ctrl+Shift+I) & Inbox GTD',
      content: 'Nhấn phím tắt Ctrl+Shift+I để bật modal Thu Thập Nhanh. Mọi ý tưởng hay công việc phát sinh đều được gom vào Inbox. Sử dụng nút "Làm Rõ" để phân loại theo chuẩn GTD (Hành động tiếp, Chờ phản hồi, Tương lai).',
    },
    {
      icon: Layers,
      title: '3. Ma Trận Ưu Tiên Eisenhower (4 Quadrants) & Bối Cảnh',
      content: 'Phân loại công việc vào 4 ô: Q1 (Khẩn & Quan trọng), Q2 (Chiến lược - Quan trọng không khẩn), Q3 (Ủy quyền), Q4 (Loại bỏ). Gắn bối cảnh như @computer, @office, @phone để tối ưu hóa không gian làm việc.',
    },
    {
      icon: Kanban,
      title: '4. Bảng Kanban Tiến Độ Công Việc',
      content: 'Trực quan hóa luồng công việc qua các cột Trạng Thái (Cần làm, Đang làm, Đã xong). Kéo thả linh hoạt giúp quản lý công việc trôi chảy.',
    },
    {
      icon: Target,
      title: '5. Quản Lý Mục Tiêu OKR (Objectives & Key Results)',
      content: 'Thiết lập các Mục tiêu chiến lược (Objective) và Kết quả cốt lõi (Key Result). Từng task nhỏ được liên kết trực tiếp để đẩy thanh % tiến độ KR tự động.',
    },
    {
      icon: Clock,
      title: '6. Timeblocking & Đồng Hồ Pomodoro',
      content: 'Lên lịch thời gian cố định cho từng task và bật đồng hồ Pomodoro 25m/5m để tập trung cao độ. Hệ thống tự động ghi nhận số phút thực tế làm việc.',
    },
    {
      icon: Calendar,
      title: '7. Lịch Biểu Tuần/Tháng & Xuất File Excel Kẻ Bảng (.xls)',
      content: 'Mục Lịch Tuần tích hợp nút "Xuất Excel Kẻ Bảng (.xls)". File tạo ra có đầy đủ khung viền đen sắc nét, căn chỉnh lề chuẩn in ấn, font chữ Times New Roman 11pt chuyên nghiệp cho báo cáo.',
    },
    {
      icon: FileSpreadsheet,
      title: '8. Báo Cáo Excel Tổng Hợp Kẻ Bảng & Căn Chỉnh In Ấn',
      content: 'Trung tâm báo cáo năng suất chuyên nghiệp. Cho phép trích xuất File Excel Đa Sheet (.xlsx) hoặc Excel Kẻ Bảng (.xls) có vị trí chữ ký Người lập & Lãnh đạo duyệt.',
    },
    {
      icon: ShieldCheck,
      title: '9. Đánh Giá Tuần (Weekly Review) & Xuất Báo Cáo Excel',
      content: 'Nhập 3 mục: Điểm đã làm tốt (Went Well), Điểm cần cải thiện (To Improve), Hành động tuần tới (Action Items). Mỗi lần lưu hệ thống tự động hỗ trợ xuất File Excel Kẻ Bảng (.xls).',
    },
    {
      icon: Sparkles,
      title: '10. AI Trợ Lý Phân Tích Điểm Nghẽn (Bottleneck)',
      content: 'Tự động phân tích dữ liệu công việc, phát hiện task ngâm lâu, cảnh báo lệch trọng tâm và đề xuất chiến lược gia tăng hiệu suất.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 text-white">
        {/* Fixed Top Header with Close Button */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3.5 shrink-0 gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="p-2.5 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-white truncate">
                GTD Weekly Review ({currentPeriod})
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Đánh giá tuần & Hướng dẫn sử dụng phần mềm
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => {
                if (reviews.length > 0) {
                  exportWeeklyReviewsToExcelFormatted(reviews);
                } else {
                  const currentDraft: WeeklyReview = {
                    id: 'draft',
                    period: currentPeriod,
                    wentWell: wentWell || 'Đang thực hiện đánh giá tuần',
                    toImprove: toImprove || 'Đang cập nhật',
                    actionItems: actionItems || 'Đang lập kế hoạch',
                    createdAt: new Date().toISOString(),
                  };
                  exportWeeklyReviewsToExcelFormatted([currentDraft], `BÁO CÁO ĐÁNH GIÁ TUẦN ${currentPeriod}`);
                }
              }}
              className="flex px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 rounded-xl text-xs font-bold transition-all items-center space-x-1.5 cursor-pointer active:scale-95 shadow-xs"
              title="Tải về File Báo Cáo Excel Kẻ Bảng chuẩn in ấn (.xls)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Xuất Báo Cáo Excel (.xls)</span>
              <span className="sm:hidden">Excel</span>
            </button>
            <button
              onClick={onClose}
              className="px-3.5 py-2 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 rounded-xl text-xs font-extrabold transition-all flex items-center space-x-1.5 cursor-pointer active:scale-95 shadow-xs"
              title="Thoát / Đóng cửa sổ"
            >
              <X className="w-4 h-4" />
              <span>Thoát</span>
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-2 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800 my-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('review')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
              activeTab === 'review'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>1. Nhập Đánh Giá Tuần & Lưu Excel</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
              activeTab === 'guide'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>2. Hướng Dẫn Sử Dụng Phần Mềm</span>
          </button>
        </div>

        {/* Success Notice Banner */}
        {exportNotice && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center space-x-2 shrink-0 mb-3 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          {/* TAB 1: WEEKLY REVIEW FORM */}
          {activeTab === 'review' && (
            <div className="space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    1. Điểm đã làm tốt trong tuần (Went Well):
                  </label>
                  <textarea
                    rows={2}
                    value={wentWell}
                    onChange={(e) => setWentWell(e.target.value)}
                    placeholder="Ví dụ: Hoàn thành 100% các việc trong Ivy Lee Top 6, duy trì Pomodoro đúng kế hoạch..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    2. Điểm cần cải thiện (To Improve):
                  </label>
                  <textarea
                    rows={2}
                    value={toImprove}
                    onChange={(e) => setToImprove(e.target.value)}
                    placeholder="Ví dụ: Còn xao nhãng buổi chiều, chưa phân bổ đủ timeblock cho Mục tiêu OKR..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    3. Hành động cải tiến tuần tới (Action Items):
                  </label>
                  <textarea
                    rows={2}
                    value={actionItems}
                    onChange={(e) => setActionItems(e.target.value)}
                    placeholder="Ví dụ: Bật Pomodoro ngay từ 8:30 sáng, giải quyết triệt để Inbox mỗi tối..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between pt-3 border-t border-slate-800 gap-3">
                  <span className="text-[11px] text-slate-400">
                    ⚡ Khi nhấn lưu, hệ thống tự động xuất File Excel Kẻ Bảng (.xls) lưu trữ báo cáo.
                  </span>
                  <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-md active:scale-95 transition-all flex items-center space-x-2 cursor-pointer border border-emerald-400/30"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
                      <span>Lưu & Xuất Excel Kẻ Bảng (.xls)</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Previous Reviews History */}
              {reviews.length > 0 && (
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-300">
                      Lịch sử đánh giá các tuần trước:
                    </span>
                    <span className="text-[10px] text-slate-500">({reviews.length} bản ghi)</span>
                  </div>
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {reviews.map((r) => (
                      <div
                        key={r.id}
                        className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-2xl text-xs flex items-start justify-between gap-3 hover:border-indigo-500/30 transition-all"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-extrabold text-indigo-400">{r.period}</span>
                            <span className="text-[10px] text-slate-500">
                              {r.createdAt ? new Date(r.createdAt).toLocaleDateString('vi-VN') : ''}
                            </span>
                          </div>
                          <p className="text-slate-300 line-clamp-1">
                            ✓ <strong className="text-emerald-400">Tốt:</strong> {r.wentWell}
                          </p>
                          {r.actionItems && (
                            <p className="text-slate-400 line-clamp-1">
                              🎯 <strong className="text-indigo-300">Hành động:</strong> {r.actionItems}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => exportWeeklyReviewsToExcelFormatted([r], `BÁO CÁO ĐÁNH GIÁ KỲ ${r.period}`)}
                          className="p-2 bg-slate-800 hover:bg-emerald-600/30 text-slate-300 hover:text-emerald-300 border border-slate-700 hover:border-emerald-500/40 rounded-xl transition-all shrink-0 cursor-pointer"
                          title="Tải File Excel Kẻ Bảng cho tuần này"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SOFTWARE USER GUIDE */}
          {activeTab === 'guide' && (
            <div className="space-y-3 pb-2">
              <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl text-xs text-indigo-200 flex items-start space-x-2.5">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>
                  <strong>STPMS - Cẩm Nang Sử Dụng Năng Suất Khoa Học:</strong> Dưới đây là hướng dẫn nhanh toàn bộ các chức năng cốt lõi của ứng dụng giúp bạn quản lý công việc tối ưu.
                </span>
              </div>

              <div className="space-y-3">
                {softwareGuideSections.map((sec, idx) => {
                  const IconComp = sec.icon;
                  return (
                    <div
                      key={idx}
                      className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1.5 hover:border-indigo-500/40 transition-all"
                    >
                      <div className="flex items-center space-x-2 text-xs font-extrabold text-white">
                        <IconComp className="w-4 h-4 text-indigo-400" />
                        <span>{sec.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed pl-6">
                        {sec.content}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Always visible bottom bar for Tab 2 */}
        {activeTab === 'guide' && (
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('review')}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>Quay Lại Đánh Giá Tuần</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center space-x-1.5 cursor-pointer active:scale-95"
            >
              <X className="w-4 h-4" />
              <span>Thoát / Đóng Cửa Sổ</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

