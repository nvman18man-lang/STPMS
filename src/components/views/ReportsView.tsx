import React, { useState } from 'react';
import { KeyResult, Objective, Task, TimeBlock } from '../../types';
import * as XLSX from 'xlsx';
import {
  FileSpreadsheet,
  Download,
  BarChart3,
  CheckCircle2,
  Clock,
  PieChart,
  Target,
  Calendar,
  Layers,
  Sparkles,
  FileText,
  Printer,
  Check,
} from 'lucide-react';

interface ReportsViewProps {
  tasks: Task[];
  timeBlocks: TimeBlock[];
  objectives: Objective[];
  keyResults: KeyResult[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  tasks,
  timeBlocks,
  objectives,
  keyResults,
}) => {
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);

  // Filter tasks based on selected period
  const filteredTasks = tasks.filter((t) => {
    if (t.status === 'trash') return false;
    if (filterPeriod === 'all') return true;

    const taskDateStr = t.createdAt ? t.createdAt.split('T')[0] : '';
    const now = new Date();

    if (filterPeriod === 'today') {
      return taskDateStr === selectedDate || taskDateStr === now.toISOString().split('T')[0];
    } else if (filterPeriod === 'week') {
      if (!taskDateStr) return false;
      const tDate = new Date(taskDateStr);
      const diffMs = Math.abs(now.getTime() - tDate.getTime());
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      return diffDays <= 7;
    } else if (filterPeriod === 'month') {
      if (!taskDateStr) return false;
      const tDate = new Date(taskDateStr);
      return (
        tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear()
      );
    }
    return true;
  });

  // Key metrics
  const totalTasks = filteredTasks.length;
  const doneTasks = filteredTasks.filter((t) => t.status === 'done').length;
  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const totalEstimateMins = filteredTasks.reduce((acc, t) => acc + (t.estimateMinutes || 0), 0);
  const totalActualMins = filteredTasks.reduce((acc, t) => acc + (t.actualMinutes || 0), 0);

  // Eisenhower Quadrants
  const q1Count = filteredTasks.filter((t) => t.quadrant === 'Q1').length;
  const q2Count = filteredTasks.filter((t) => t.quadrant === 'Q2').length;
  const q3Count = filteredTasks.filter((t) => t.quadrant === 'Q3').length;
  const q4Count = filteredTasks.filter((t) => t.quadrant === 'Q4').length;

  // Professional Excel Exporter formatted with Times New Roman 14, borders, and Vietnamese headers
  const handleExportExcelProfessional = () => {
    const reportTitle =
      filterPeriod === 'today'
        ? `BÁO CÁO CÔNG VIỆC THEO NGÀY (${selectedDate})`
        : filterPeriod === 'week'
        ? 'BÁO CÁO CÔNG VIỆC THEO TUẦN (7 NGÀY GẦN NHẤT)'
        : filterPeriod === 'month'
        ? `BÁO CÁO CÔNG VIỆC THEO THÁNG (${new Date().getMonth() + 1}/${new Date().getFullYear()})`
        : 'BÁO CÁO TỔNG QUAN CÔNG VIỆC TOÀN BỘ HỆ THỐNG';

    // Build HTML representation for Excel with Times New Roman font 14pt, grid borders, and bold headers
    const htmlExportContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
        <style>
          body, table, td, th {
            font-family: 'Times New Roman', Times, serif;
            font-size: 14pt;
          }
          .title-header {
            font-size: 18pt;
            font-weight: bold;
            text-align: center;
            color: #1e1b4b;
            padding: 10px;
          }
          .meta-info {
            font-size: 13pt;
            font-style: italic;
            color: #475569;
          }
          .section-banner {
            background-color: #312e81;
            color: #ffffff;
            font-weight: bold;
            font-size: 14pt;
            padding: 8px;
            text-align: left;
          }
          table.report-table {
            border-collapse: collapse;
            width: 100%;
            margin-top: 15px;
          }
          table.report-table th {
            background-color: #4338ca;
            color: #ffffff;
            font-weight: bold;
            border: 1px solid #1e1b4b;
            padding: 8px;
            text-align: center;
          }
          table.report-table td {
            border: 1px solid #94a3b8;
            padding: 6px 8px;
            vertical-align: middle;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .text-bold { font-weight: bold; }
          .bg-even { background-color: #f8fafc; }
          .status-done { color: #15803d; font-weight: bold; }
          .status-pending { color: #b45309; font-weight: bold; }
        </style>
      </head>
      <body>
        <table>
          <tr><td colspan="11" class="title-header">HỆ THỐNG QUẢN LÝ CÔNG VIỆC KHOA HỌC STPMS</td></tr>
          <tr><td colspan="11" class="title-header" style="font-size: 15pt;">${reportTitle}</td></tr>
          <tr><td colspan="11" class="meta-info">Thời điểm trích xuất: ${new Date().toLocaleString('vi-VN')} | Đơn vị: Báo cáo Quản trị Năng suất</td></tr>
          <tr><td colspan="11"></td></tr>

          <!-- Section 1: KPI Statistics -->
          <tr><td colspan="11" class="section-banner">1. TỔNG HỢP CHỈ SỐ NĂNG SUẤT THỰC THI</td></tr>
        </table>

        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 50px;">STT</th>
              <th style="width: 300px;">Chỉ Số Đo Lường</th>
              <th style="width: 150px;">Giá Trị Thực Tế</th>
              <th style="width: 400px;">Ghi Chú & Đánh Giá Đơn Vị</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="text-center">1</td>
              <td class="text-bold">Tổng số công việc trong kỳ</td>
              <td class="text-center text-bold">${totalTasks} công việc</td>
              <td>Số lượng task được tạo và phân bổ trong hệ thống.</td>
            </tr>
            <tr class="bg-even">
              <td class="text-center">2</td>
              <td class="text-bold">Số lượng đã hoàn thành (Done)</td>
              <td class="text-center text-bold status-done">${doneTasks} công việc</td>
              <td>Công việc đã nghiệm thu và đạt kết quả.</td>
            </tr>
            <tr>
              <td class="text-center">3</td>
              <td class="text-bold">Tỷ lệ hoàn thành công việc (%)</td>
              <td class="text-center text-bold" style="font-size: 15pt; color: #4338ca;">${completionRate}%</td>
              <td>Mức độ đáp ứng tiến độ cam kết.</td>
            </tr>
            <tr class="bg-even">
              <td class="text-center">4</td>
              <td class="text-bold">Tổng thời gian dự kiến (Estimate)</td>
              <td class="text-right">${totalEstimateMins} phút (${Math.round((totalEstimateMins / 60) * 10) / 10}h)</td>
              <td>Tổng ngân sách thời gian ước tính ban đầu.</td>
            </tr>
            <tr>
              <td class="text-center">5</td>
              <td class="text-bold">Tổng thời gian thực tế (Actual)</td>
              <td class="text-right">${totalActualMins} phút (${Math.round((totalActualMins / 60) * 10) / 10}h)</td>
              <td>Thời gian thực hiện thực tế tích lũy.</td>
            </tr>
            <tr class="bg-even">
              <td class="text-center">6</td>
              <td class="text-bold">Mục tiêu chiến lược OKR liên kết</td>
              <td class="text-center">${objectives.length} Objectives / ${keyResults.length} KRs</td>
              <td>Gắn kết trực tiếp với mục tiêu tổ chức.</td>
            </tr>
          </tbody>
        </table>

        <br/>
        <!-- Section 2: Detailed Task List -->
        <table>
          <tr><td colspan="11" class="section-banner">2. DANH SÁCH CHI TIẾT CÔNG VIỆC TRONG BÁO CÁO</td></tr>
        </table>

        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 40px;">STT</th>
              <th style="width: 250px;">Tên Công Việc</th>
              <th style="width: 120px;">Trạng Thái</th>
              <th style="width: 80px;">Ma Trận</th>
              <th style="width: 70px;">Ưu Tiên</th>
              <th style="width: 100px;">Bối Cảnh</th>
              <th style="width: 110px;">Hạn Chót</th>
              <th style="width: 90px;">Dự Kiến (p)</th>
              <th style="width: 90px;">Thực Tế (p)</th>
              <th style="width: 80px;">Ivy Lee</th>
              <th style="width: 110px;">Ngày Tạo</th>
            </tr>
          </thead>
          <tbody>
            ${
              filteredTasks.length === 0
                ? `<tr><td colspan="11" class="text-center" style="padding: 20px;">Không có công việc nào thuộc khoảng thời gian báo cáo này.</td></tr>`
                : filteredTasks
                    .map((t, idx) => {
                      const statusText =
                        t.status === 'done'
                          ? 'Hoàn thành'
                          : t.status === 'in_progress'
                          ? 'Đang làm'
                          : t.status === 'next_action'
                          ? 'Hành động tiếp'
                          : t.status === 'waiting'
                          ? 'Chờ phản hồi'
                          : 'Inbox';
                      const statusClass = t.status === 'done' ? 'status-done' : 'status-pending';
                      const bgClass = idx % 2 === 1 ? 'bg-even' : '';
                      return `
                        <tr class="${bgClass}">
                          <td class="text-center">${idx + 1}</td>
                          <td class="text-bold">${t.title}</td>
                          <td class="text-center ${statusClass}">${statusText}</td>
                          <td class="text-center text-bold">${t.quadrant || 'Q2'}</td>
                          <td class="text-center">${t.abcde || 'B'}</td>
                          <td class="text-center">${t.context || '@computer'}</td>
                          <td class="text-center">${t.deadline || '-'}</td>
                          <td class="text-right">${t.estimateMinutes || 0}</td>
                          <td class="text-right">${t.actualMinutes || 0}</td>
                          <td class="text-center">${t.ivyLeeRank ? '#' + t.ivyLeeRank : '-'}</td>
                          <td class="text-center">${t.createdAt ? t.createdAt.split('T')[0] : '-'}</td>
                        </tr>
                      `;
                    })
                    .join('')
            }
          </tbody>
        </table>

        <br/>
        <table>
          <tr>
            <td colspan="5" class="text-center text-bold" style="font-size: 12pt;">
              NGƯỜI LẬP BÁO CÁO<br/><br/><br/>
              (Ký & ghi rõ họ tên)
            </td>
            <td colspan="6" class="text-center text-bold" style="font-size: 12pt;">
              XÁC NHẬN CỦA QUẢN LÝ / LÃNH ĐẠO<br/><br/><br/>
              (Ký & ghi rõ họ tên)
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    // Download blob as Excel file (.xls which opens perfectly in MS Excel with full formatting)
    const blob = new Blob(['\ufeff' + htmlExportContent], {
      type: 'application/vnd.ms-excel;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStamp = new Date().toISOString().split('T')[0];
    link.download = `Bao_Cao_Nang_Suat_STPMS_${filterPeriod.toUpperCase()}_${dateStamp}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Professional Multi-Sheet Excel Exporter (.xlsx file with 3 sheets)
  const handleExportExcelMultiSheet = () => {
    const dateStamp = new Date().toISOString().split('T')[0];
    const reportTitle =
      filterPeriod === 'today'
        ? `BÁO CÁO CÔNG VIỆC THEO NGÀY (${selectedDate})`
        : filterPeriod === 'week'
        ? 'BÁO CÁO CÔNG VIỆC THEO TUẦN (7 NGÀY GẦN NHẤT)'
        : filterPeriod === 'month'
        ? `BÁO CÁO CÔNG VIỆC THEO THÁNG (${new Date().getMonth() + 1}/${new Date().getFullYear()})`
        : 'BÁO CÁO TỔNG QUAN CÔNG VIỆC TOÀN BỘ HỆ THỐNG';

    const wb = XLSX.utils.book_new();

    // ==========================================
    // SHEET 1: TỔNG QUAN & KPI NĂNG SUẤT
    // ==========================================
    const sheet1Data = [
      ['HỆ THỐNG QUẢN LÝ CÔNG VIỆC KHOA HỌC STPMS'],
      [reportTitle],
      [`Thời gian trích xuất: ${new Date().toLocaleString('vi-VN')} | Đơn vị: Báo cáo Quản trị Năng suất`],
      [''],
      ['1. TỔNG HỢP CHỈ SỐ KPI NĂNG SUẤT'],
      ['STT', 'Chỉ Số Đo Lường', 'Giá Trị Thực Tế', 'Đơn Vị Tính', 'Đánh Giá & Ghi Chú'],
      [1, 'Tổng số công việc trong kỳ', totalTasks, 'Công việc', 'Tổng số task trong khoảng thời gian lọc'],
      [2, 'Số lượng đã hoàn thành (Done)', doneTasks, 'Công việc', 'Công việc đã nghiệm thu đạt kết quả'],
      [3, 'Tỷ lệ hoàn thành công việc', `${completionRate}%`, 'Phần trăm', 'Đánh giá mức độ đáp ứng tiến độ'],
      [4, 'Tổng thời gian dự kiến (Estimate)', totalEstimateMins, 'Phút', `${Math.round((totalEstimateMins / 60) * 10) / 10} giờ`],
      [5, 'Tổng thời gian thực tế (Actual)', totalActualMins, 'Phút', `${Math.round((totalActualMins / 60) * 10) / 10} giờ`],
      [6, 'Số lượng Mục tiêu OKR liên kết', objectives.length, 'Objectives', `${keyResults.length} Kết quả then chốt (Key Results)`],
      [''],
      ['2. PHÂN BỔ MA TRẬN EISENHOWER'],
      ['Mã Ô', 'Tên Phân Vùng Ma Trận', 'Số Lượng Task', 'Tỷ Lệ %', 'Khuyến Nghị Quản Trị'],
      ['Q1', 'Khẩn Cấp & Quan Trọng (Do First)', q1Count, `${totalTasks > 0 ? Math.round((q1Count / totalTasks) * 100) : 0}%`, 'Xử lý ngay lập tức để dập tắt khủng hoảng'],
      ['Q2', 'Quan Trọng - Không Khẩn Cấp (Schedule)', q2Count, `${totalTasks > 0 ? Math.round((q2Count / totalTasks) * 100) : 0}%`, 'Trọng tâm phát triển dài hạn - Cần ưu tiên cao nhất'],
      ['Q3', 'Khẩn Cấp - Không Quan Trọng (Delegate)', q3Count, `${totalTasks > 0 ? Math.round((q3Count / totalTasks) * 100) : 0}%`, 'Tìm cách ủy quyền hoặc giảm bớt việc ngắt quãng'],
      ['Q4', 'Không Khẩn Cấp & Không Quan Trọng', q4Count, `${totalTasks > 0 ? Math.round((q4Count / totalTasks) * 100) : 0}%`, 'Loại bỏ để tránh lãng phí thời gian'],
      [''],
      [''],
      ['NGƯỜI LẬP BÁO CÁO', '', '', 'XÁC NHẬN CỦA QUẢN LÝ / LÃNH ĐẠO'],
      ['(Ký & ghi rõ họ tên)', '', '', '(Ký & ghi rõ họ tên)'],
    ];

    const ws1 = XLSX.utils.aoa_to_sheet(sheet1Data);
    // Set column widths for Sheet 1
    ws1['!cols'] = [
      { wch: 8 },  // STT / Code
      { wch: 42 }, // Indicator
      { wch: 22 }, // Value
      { wch: 18 }, // Unit
      { wch: 50 }, // Notes
    ];
    XLSX.utils.book_append_sheet(wb, ws1, '1. Tong Quan & KPI');

    // ==========================================
    // SHEET 2: DANH SÁCH CÔNG VIỆC CHI TIẾT
    // ==========================================
    const sheet2Header = [
      'STT',
      'Tên Công Việc',
      'Mô Tả Chi Tiết & Bối Cảnh',
      'Trạng Thái',
      'Bối Cảnh (@Context)',
      'Ma Trận',
      'Mức Ưu Tiên',
      'Hạn Chót (Deadline)',
      'Dự Kiến (Phút)',
      'Thực Tế (Phút)',
      'Ivy Lee Rank',
      'Lý Do Thực Hiện (5W1H)',
      'Ngày Tạo',
    ];

    const sheet2Rows = filteredTasks.map((t, idx) => {
      const statusText =
        t.status === 'done'
          ? 'Hoàn thành'
          : t.status === 'in_progress'
          ? 'Đang làm'
          : t.status === 'next_action'
          ? 'Hành động tiếp'
          : t.status === 'waiting'
          ? 'Chờ phản hồi'
          : 'Inbox';

      return [
        idx + 1,
        t.title,
        t.description || '-',
        statusText,
        t.context || '@computer',
        t.quadrant || 'Q2',
        t.abcde || 'B',
        t.deadline || '-',
        t.estimateMinutes || 0,
        t.actualMinutes || 0,
        t.ivyLeeRank ? `#${t.ivyLeeRank}` : '-',
        t.whyReason || '-',
        t.createdAt ? t.createdAt.split('T')[0] : '-',
      ];
    });

    const ws2 = XLSX.utils.aoa_to_sheet([
      ['DANH SÁCH CHI TIẾT CÔNG VIỆC TRONG HỆ THỐNG'],
      [`Trích xuất ngày: ${dateStamp} | Kỳ báo cáo: ${filterPeriod.toUpperCase()}`],
      [''],
      sheet2Header,
      ...sheet2Rows,
    ]);

    ws2['!cols'] = [
      { wch: 6 },  // STT
      { wch: 36 }, // Title
      { wch: 45 }, // Description
      { wch: 18 }, // Status
      { wch: 18 }, // Context
      { wch: 10 }, // Quadrant
      { wch: 12 }, // ABCDE
      { wch: 15 }, // Deadline
      { wch: 15 }, // Est Mins
      { wch: 15 }, // Act Mins
      { wch: 14 }, // Ivy Lee
      { wch: 32 }, // Why
      { wch: 14 }, // CreatedAt
    ];
    XLSX.utils.book_append_sheet(wb, ws2, '2. Chi Tiet Task');

    // ==========================================
    // SHEET 3: MỤC TIÊU chiến lược OKR & KEY RESULTS
    // ==========================================
    const sheet3Data = [
      ['BÁO CÁO TIẾN ĐỘ MỤC TIÊU OKR & KEY RESULTS'],
      [''],
      ['STT', 'Mục Tiêu (Objective)', 'Kỳ Hạn', 'Điểm SMART', 'Tiến Độ (%)', 'Số Key Results'],
      ...objectives.map((obj, idx) => {
        const linkedKRs = keyResults.filter((kr) => kr.objectiveId === obj.id);
        return [
          idx + 1,
          obj.title,
          obj.period,
          obj.smartScore,
          `${obj.progress}%`,
          linkedKRs.length,
        ];
      }),
      [''],
      ['CHI TIẾT KẾT QUẢ THEN CHỐT (KEY RESULTS)'],
      ['STT', 'Tên Key Result', 'Mục Tiêu Chỉ Số', 'Hiện Tại', 'Đơn Vị', 'Trọng Số (%)'],
      ...keyResults.map((kr, idx) => [
        idx + 1,
        kr.title,
        kr.metricTarget,
        kr.metricCurrent,
        kr.unit,
        `${kr.weight}%`,
      ]),
    ];

    const ws3 = XLSX.utils.aoa_to_sheet(sheet3Data);
    ws3['!cols'] = [
      { wch: 6 },  // STT
      { wch: 45 }, // Title
      { wch: 18 }, // Period / Target
      { wch: 15 }, // Smart / Current
      { wch: 15 }, // Progress / Unit
      { wch: 15 }, // Weight / KR Count
    ];
    XLSX.utils.book_append_sheet(wb, ws3, '3. OKR & Key Results');

    // Save single Excel workbook with 3 sheets
    XLSX.writeFile(wb, `Bao_Cao_Nang_Suat_STPMS_DaSheet_${dateStamp}.xlsx`);

    setExportSuccessMsg('Đã kết xuất thành công File Excel (.xlsx) với 3 Sheet chuẩn hóa (KPI, Detail Tasks, OKR)!');
    setTimeout(() => setExportSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Kết Xuất Báo Cáo Excel Chuyên Nghiệp (Font Times New Roman 14)</span>
          </div>
          <h1 className="text-xl font-black tracking-tight">
            Báo Cáo Năng Suất & Trích Xuất Dữ Liệu Chuẩn Hóa
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            Phần mềm tự động tạo file Excel có căn lề chuẩn, kẻ bảng rõ ràng, phân vùng chỉ số KPI, danh sách công việc chi tiết và vị trí ký duyệt báo cáo lãnh đạo.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 shrink-0">
          <button
            onClick={handleExportExcelMultiSheet}
            className="px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-extrabold transition-all shadow-lg shadow-emerald-600/30 active:scale-95 flex items-center space-x-2.5 cursor-pointer border border-emerald-400/30"
          >
            <Download className="w-4.5 h-4.5" />
            <span>Xuất Excel Đa Sheet (.xlsx)</span>
          </button>
          <button
            onClick={handleExportExcelProfessional}
            className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 flex items-center space-x-2 cursor-pointer"
            title="Xuất định dạng bảng HTML Times New Roman"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Xuất Định Dạng In (.xls)</span>
          </button>
        </div>
      </div>

      {exportSuccessMsg && (
        <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold rounded-2xl flex items-center space-x-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{exportSuccessMsg}</span>
        </div>
      )}

      {/* Timeframe Filter Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 text-xs font-bold text-white">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span>Phạm vi thời gian báo cáo:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filterPeriod === 'today' && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          )}

          <div className="flex p-1 bg-slate-950/80 rounded-xl border border-slate-800">
            <button
              onClick={() => setFilterPeriod('all')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                filterPeriod === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Tất Cả
            </button>
            <button
              onClick={() => setFilterPeriod('today')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                filterPeriod === 'today'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Theo Ngày
            </button>
            <button
              onClick={() => setFilterPeriod('week')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                filterPeriod === 'week'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Theo Tuần (7 Ngày)
            </button>
            <button
              onClick={() => setFilterPeriod('month')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                filterPeriod === 'month'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Theo Tháng
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Tỷ Lệ Hoàn Thành Task</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{completionRate}%</div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            {doneTasks}/{totalTasks} công việc hoàn thành
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Thời Gian Thực Hiện</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {Math.round((totalActualMins / 60) * 10) / 10} giờ
          </div>
          <p className="text-[11px] text-slate-400">
            Dự kiến: {Math.round((totalEstimateMins / 60) * 10) / 10}h ({totalEstimateMins} phút)
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Số Việc Q2 Dài Hạn</span>
            <PieChart className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-2xl font-black text-indigo-400">{q2Count} tasks</div>
          <p className="text-[11px] text-slate-400">
            Chiếm {totalTasks > 0 ? Math.round((q2Count / totalTasks) * 100) : 0}% tổng công việc
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Liên Kết OKRs</span>
            <Target className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">{objectives.length} Objectives</div>
          <p className="text-[11px] text-slate-400">{keyResults.length} Key Results đo lường</p>
        </div>
      </div>

      {/* Task List Preview Table with Professional Excel Layout Preview */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-md space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h2 className="text-sm font-bold text-white flex items-center space-x-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>Xem Trước Bản In & Báo Cáo Excel ({filteredTasks.length} Task)</span>
          </h2>
          <span className="text-xs text-slate-400 italic">Font chuẩn: Times New Roman 14, kẻ bảng</span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-800">
          <table className="w-full text-left text-xs font-['Times_New_Roman',serif]">
            <thead>
              <tr className="bg-indigo-950/80 text-white font-bold border-b border-slate-800">
                <th className="py-3 px-3 text-center w-12">STT</th>
                <th className="py-3 px-3">Tên Công Việc</th>
                <th className="py-3 px-3 text-center">Trạng Thái</th>
                <th className="py-3 px-3 text-center">Ma Trận</th>
                <th className="py-3 px-3 text-center">Context</th>
                <th className="py-3 px-3 text-center">Hạn Chót</th>
                <th className="py-3 px-3 text-right">Dự Kiến (p)</th>
                <th className="py-3 px-3 text-right">Thực Tế (p)</th>
                <th className="py-3 px-3 text-center">Ivy Lee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500 italic">
                    Không có công việc nào trong khoảng thời gian báo cáo được chọn.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-3 text-center text-slate-400">{idx + 1}</td>
                    <td className="py-3 px-3 font-bold text-white">{t.title}</td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          t.status === 'done'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {t.status === 'done' ? 'Hoàn thành' : t.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-bold">[{t.quadrant}]</td>
                    <td className="py-3 px-3 text-center text-slate-400">{t.context}</td>
                    <td className="py-3 px-3 text-center text-slate-400">{t.deadline || '-'}</td>
                    <td className="py-3 px-3 text-right font-mono">{t.estimateMinutes}</td>
                    <td className="py-3 px-3 text-right font-mono">{t.actualMinutes}</td>
                    <td className="py-3 px-3 text-center">{t.ivyLeeRank ? `#${t.ivyLeeRank}` : '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
