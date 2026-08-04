import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Task, TaskStatus } from '../../types';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  Filter,
  Plus,
  Eye,
  Download,
  FileSpreadsheet,
} from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  onOpenQuickCapture: () => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  onUpdateTaskStatus,
  onOpenQuickCapture,
}) => {
  const [calendarMode, setCalendarMode] = useState<'week' | 'month' | 'year'>('month');
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 7, 1)); // Default August 2026 or today
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);

  // Professional Formatted HTML Excel Export for Calendar/Weekly Schedule (Kẻ bảng chuẩn & căn chỉnh đẹp)
  const handleExportWeeklyCalendarFormattedHTML = () => {
    const dateStamp = new Date().toISOString().split('T')[0];
    const weekStartStr = weekDays[0].toLocaleDateString('vi-VN');
    const weekEndStr = weekDays[6].toLocaleDateString('vi-VN');
    const titleText = `BÁO CÁO MA TRẬN LỊCH CÔNG VIỆC TUẦN (${weekStartStr} - ${weekEndStr})`;

    const dayLabels = ['Thứ 2 (T2)', 'Thứ 3 (T3)', 'Thứ 4 (T4)', 'Thứ 5 (T5)', 'Thứ 6 (T6)', 'Thứ 7 (T7)', 'Chủ Nhật (CN)'];
    const tasksPerDay = weekDays.map((d) => getTasksForDate(formatDateString(d)));
    const maxTasksInDay = Math.max(...tasksPerDay.map((arr) => arr.length), 1);

    // Build HTML Matrix rows
    let matrixBodyRowsHtml = '';
    for (let rowIndex = 0; rowIndex < maxTasksInDay; rowIndex++) {
      matrixBodyRowsHtml += '<tr>';
      weekDays.forEach((_, colIndex) => {
        const dayTask = tasksPerDay[colIndex][rowIndex];
        if (!dayTask) {
          matrixBodyRowsHtml += '<td style="text-align: center; color: #94a3b8; border: 1px solid #000000; padding: 6px 8px;">-</td>';
        } else {
          const isDone = dayTask.status === 'done';
          const statusBg = isDone ? '#dcfce7' : '#fef3c7';
          const statusColor = isDone ? '#166534' : '#92400e';
          const statusText = isDone ? '✓ ĐÃ XONG' : '• ĐANG CHỜ';
          matrixBodyRowsHtml += `
            <td style="border: 1px solid #000000; vertical-align: top; padding: 8px; font-size: 10pt; text-align: left;">
              <div style="font-weight: bold; margin-bottom: 4px; color: #0f172a;">${dayTask.title}</div>
              <div style="font-size: 9pt; color: #475569;">
                <span style="background-color: ${statusBg}; color: ${statusColor}; font-weight: bold; padding: 2px 4px; border-radius: 3px;">${statusText}</span>
                <span style="font-weight: bold; margin-left: 4px; color: #1e1b4b;">[${dayTask.quadrant || 'Q2'}]</span>
              </div>
              <div style="font-size: 8.5pt; color: #64748b; margin-top: 3px;">
                ⏱ ${dayTask.estimateMinutes || 0}m | 🏷 ${dayTask.context || '@computer'}
              </div>
            </td>
          `;
        }
      });
      matrixBodyRowsHtml += '</tr>';
    }

    // Build Detailed Task Rows HTML
    let detailRowsHtml = '';
    let stt = 1;
    weekDays.forEach((date, dayIdx) => {
      const dateStr = formatDateString(date);
      const dayTasks = getTasksForDate(dateStr);
      const dayName = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'][dayIdx];

      dayTasks.forEach((t) => {
        const statusText =
          t.status === 'done'
            ? 'Hoàn thành'
            : t.status === 'in_progress'
            ? 'Đang thực hiện'
            : t.status === 'next_action'
            ? 'Hành động tiếp'
            : 'Inbox / Đang chờ';

        const statusStyle =
          t.status === 'done'
            ? 'color: #166534; font-weight: bold; background-color: #dcfce7;'
            : 'color: #92400e; font-weight: bold; background-color: #fef3c7;';

        detailRowsHtml += `
          <tr>
            <td style="border: 1px solid #000000; text-align: center; font-weight: bold; padding: 6px 8px;">${stt++}</td>
            <td style="border: 1px solid #000000; text-align: center; padding: 6px 8px;">${dayName}</td>
            <td style="border: 1px solid #000000; text-align: center; padding: 6px 8px;">${dateStr}</td>
            <td style="border: 1px solid #000000; text-align: left; font-weight: bold; color: #0f172a; padding: 6px 8px;">${t.title}</td>
            <td style="border: 1px solid #000000; text-align: center; padding: 6px 8px; ${statusStyle}">${statusText}</td>
            <td style="border: 1px solid #000000; text-align: center; padding: 6px 8px;">${t.context || '@computer'}</td>
            <td style="border: 1px solid #000000; text-align: center; font-weight: bold; padding: 6px 8px;">${t.quadrant || 'Q2'}</td>
            <td style="border: 1px solid #000000; text-align: center; padding: 6px 8px;">${t.abcde || 'B'}</td>
            <td style="border: 1px solid #000000; text-align: right; padding: 6px 8px;">${t.estimateMinutes || 0}</td>
            <td style="border: 1px solid #000000; text-align: right; padding: 6px 8px;">${t.actualMinutes || 0}</td>
            <td style="border: 1px solid #000000; text-align: left; padding: 6px 8px;">${t.whyReason || '-'}</td>
          </tr>
        `;
      });
    });

    const htmlExportContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Lich Tuan Ke Bang</x:Name>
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
            padding: 6px 8px;
            font-size: 10.5pt;
            vertical-align: middle;
          }
          .title-header { text-align: center; font-size: 16pt; font-weight: bold; color: #1e1b4b; margin-bottom: 4px; }
          .subtitle-header { text-align: center; font-size: 13pt; font-weight: bold; color: #334155; margin-bottom: 8px; }
          .meta-header { text-align: center; font-size: 10pt; font-style: italic; color: #64748b; margin-bottom: 20px; }
          .section-title { font-size: 12pt; font-weight: bold; color: #1e1b4b; margin-top: 15px; margin-bottom: 8px; border-bottom: 2px solid #1e1b4b; padding-bottom: 4px; }
        </style>
      </head>
      <body>
        <div class="title-header">HỆ THỐNG QUẢN LÝ CÔNG VIỆC KHOA HỌC STPMS</div>
        <div class="subtitle-header">${titleText}</div>
        <div class="meta-header">Thời gian trích xuất: ${new Date().toLocaleString('vi-VN')} | Báo cáo Kẻ bảng chuẩn 100% & Căn chỉnh In ấn</div>

        <div class="section-title">I. MATRIX PHÂN BỔ CÔNG VIỆC THEO TỪNG NGÀY TRONG TUẦN</div>
        <table border="1" cellSpacing="0" cellPadding="6" bordercolor="#000000" style="border-collapse: collapse; width: 100%; border: 1px solid #000000;">
          <thead>
            <tr>
              ${dayLabels
                .map(
                  (label, idx) =>
                    `<th style="border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 10px; font-weight: bold;">${label}<br/><span style="font-size: 9pt; font-weight: normal;">${weekDays[idx].getDate()}/${weekDays[idx].getMonth() + 1}/${weekDays[idx].getFullYear()}</span></th>`
                )
                .join('')}
            </tr>
          </thead>
          <tbody>
            ${matrixBodyRowsHtml}
          </tbody>
          <tfoot>
            <tr style="background-color: #f1f5f9; font-weight: bold;">
              ${weekDays.map((_, colIndex) => `<td style="text-align: center; border: 1px solid #000000; font-weight: bold; padding: 8px;">Tổng: ${tasksPerDay[colIndex].length} task</td>`).join('')}
            </tr>
          </tfoot>
        </table>

        <div class="section-title">II. DANH SÁCH BẢNG KÊ CHI TIẾT CÔNG VIỆC TUẦN</div>
        <table border="1" cellSpacing="0" cellPadding="6" bordercolor="#000000" style="border-collapse: collapse; width: 100%; border: 1px solid #000000;">
          <thead>
            <tr>
              <th style="width: 50px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">STT</th>
              <th style="width: 90px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">Thứ</th>
              <th style="width: 100px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">Ngày Hạn</th>
              <th style="border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">Tên Công Việc</th>
              <th style="width: 110px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">Trạng Thái</th>
              <th style="width: 100px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">Bối Cảnh</th>
              <th style="width: 80px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">Ma Trận</th>
              <th style="width: 80px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">Ưu Tiên</th>
              <th style="width: 90px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">Dự Kiến (m)</th>
              <th style="width: 90px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">Thực Tế (m)</th>
              <th style="width: 200px; border: 1px solid #000000; background-color: #1e1b4b; color: #ffffff; text-align: center; padding: 8px;">Lý Do Thực Hiện (5W1H)</th>
            </tr>
          </thead>
          <tbody>
            ${detailRowsHtml || '<tr><td colspan="11" style="text-align:center; border: 1px solid #000000; padding: 12px;">Không có công việc nào trong tuần này.</td></tr>'}
          </tbody>
        </table>

        <br/><br/>
        <table style="border: none; width: 100%;">
          <tr style="border: none;">
            <td colspan="5" style="text-align: center; font-weight: bold; border: none !important; font-size: 11pt;">
              NGƯỜI LẬP BÁO CÁO<br/><br/><br/><br/>
              (Ký & ghi rõ họ tên)
            </td>
            <td colspan="6" style="text-align: center; font-weight: bold; border: none !important; font-size: 11pt;">
              XÁC NHẬN CỦA QUẢN LÝ / LÃNH ĐẠO<br/><br/><br/><br/>
              (Ký & ghi rõ họ tên)
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlExportContent], {
      type: 'application/vnd.ms-excel;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Lich_Cong_Viec_Tuan_KeBang_${dateStamp}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportSuccessMsg(`Đã xuất thành công Lịch Tuần (${weekStartStr} - ${weekEndStr}) ra File Excel Kẻ Bảng chuẩn 100%!`);
    setTimeout(() => setExportSuccessMsg(null), 4000);
  };

  // Professional Excel Export for Calendar/Weekly Schedule (Multi-Sheet XLSX)
  const handleExportWeeklyCalendarExcel = () => {
    const dateStamp = new Date().toISOString().split('T')[0];
    const weekStartStr = weekDays[0].toLocaleDateString('vi-VN');
    const weekEndStr = weekDays[6].toLocaleDateString('vi-VN');
    const titleText = `BÁO CÁO LỊCH CÔNG VIỆC TUẦN (${weekStartStr} - ${weekEndStr})`;

    const wb = XLSX.utils.book_new();

    // ==========================================
    // SHEET 1: MATRIX LỊCH TUẦN CÓ KẺ BẢNG & CĂN CHỈNH
    // ==========================================
    const dayLabels = ['Thứ 2 (T2)', 'Thứ 3 (T3)', 'Thứ 4 (T4)', 'Thứ 5 (T5)', 'Thứ 6 (T6)', 'Thứ 7 (T7)', 'Chủ Nhật (CN)'];

    const sheet1Rows: any[] = [
      ['HỆ THỐNG QUẢN LÝ CÔNG VIỆC KHOA HỌC STPMS'],
      [titleText],
      [`Thời gian xuất file: ${new Date().toLocaleString('vi-VN')} | Đơn vị: Lịch Công Việc Tuần`],
      [''],
      ['CÁC DÒNG CÔNG VIỆC PHÂN BỔ THEO TỪNG NGÀY TRONG TUẦN'],
      dayLabels.map((label, idx) => `${label} - ${weekDays[idx].getDate()}/${weekDays[idx].getMonth() + 1}`),
    ];

    const tasksPerDay = weekDays.map((d) => getTasksForDate(formatDateString(d)));
    const maxTasksInDay = Math.max(...tasksPerDay.map((arr) => arr.length), 1);

    for (let rowIndex = 0; rowIndex < maxTasksInDay; rowIndex++) {
      const rowData = weekDays.map((_, colIndex) => {
        const dayTask = tasksPerDay[colIndex][rowIndex];
        if (!dayTask) return '-';
        const statusStr = dayTask.status === 'done' ? '✓ [Xong]' : '• [Chờ]';
        return `${statusStr} ${dayTask.title} [${dayTask.quadrant || 'Q2'}] (${dayTask.estimateMinutes || 0} phút)`;
      });
      sheet1Rows.push(rowData);
    }

    sheet1Rows.push(['']);
    sheet1Rows.push(weekDays.map((_, colIndex) => `Tổng: ${tasksPerDay[colIndex].length} task`));

    const ws1 = XLSX.utils.aoa_to_sheet(sheet1Rows);
    ws1['!cols'] = Array(7).fill({ wch: 32 });
    ws1['!views'] = [{ showGridLines: true }];
    XLSX.utils.book_append_sheet(wb, ws1, '1. Matrix Lich Tuan');

    // ==========================================
    // SHEET 2: DANH SÁCH CHI TIẾT CÔNG VIỆC TUẦN
    // ==========================================
    const sheet2Rows: any[] = [
      ['BẢNG KÊ CHI TIẾT CÔNG VIỆC TRONG TUẦN'],
      [`Kỳ báo cáo: Từ ${weekStartStr} Đến ${weekEndStr}`],
      [''],
      ['STT', 'Thứ Trong Tuần', 'Ngày Hạn Chót', 'Tên Công Việc', 'Trạng Thái', 'Bối Cảnh', 'Ma Trận', 'Ưu Tiên', 'Dự Kiến (Phút)', 'Thực Tế (Phút)', 'Lý Do (5W1H)'],
    ];

    let stt = 1;
    weekDays.forEach((date, dayIdx) => {
      const dateStr = formatDateString(date);
      const dayTasks = getTasksForDate(dateStr);
      const dayName = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'][dayIdx];

      dayTasks.forEach((t) => {
        const statusText =
          t.status === 'done'
            ? 'Hoàn thành'
            : t.status === 'in_progress'
            ? 'Đang thực hiện'
            : t.status === 'next_action'
            ? 'Hành động tiếp'
            : 'Inbox / Đang chờ';

        sheet2Rows.push([
          stt++,
          dayName,
          dateStr,
          t.title,
          statusText,
          t.context || '@computer',
          t.quadrant || 'Q2',
          t.abcde || 'B',
          t.estimateMinutes || 0,
          t.actualMinutes || 0,
          t.whyReason || '-',
        ]);
      });
    });

    const ws2 = XLSX.utils.aoa_to_sheet(sheet2Rows);
    ws2['!cols'] = [
      { wch: 6 },  // STT
      { wch: 14 }, // Thứ
      { wch: 14 }, // Ngày
      { wch: 36 }, // Tên công việc
      { wch: 18 }, // Trạng thái
      { wch: 16 }, // Context
      { wch: 10 }, // Quadrant
      { wch: 10 }, // ABCDE
      { wch: 15 }, // Est Mins
      { wch: 15 }, // Act Mins
      { wch: 30 }, // Why
    ];
    ws2['!views'] = [{ showGridLines: true }];
    XLSX.utils.book_append_sheet(wb, ws2, '2. Chi Tiet Tasks Tuan');

    XLSX.writeFile(wb, `Lich_Cong_Viec_Tuan_${dateStamp}.xlsx`);
    setExportSuccessMsg(`Đã kết xuất thành công Lịch Tuần (${weekStartStr} - ${weekEndStr}) ra Excel (.xlsx)!`);
    setTimeout(() => setExportSuccessMsg(null), 4000);
  };

  // Helper date math
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrev = () => {
    if (calendarMode === 'week') {
      const d = new Date(currentDate);
      d.setDate(d.getDate() - 7);
      setCurrentDate(d);
    } else if (calendarMode === 'month') {
      setCurrentDate(new Date(year, month - 1, 1));
    } else {
      setCurrentDate(new Date(year - 1, month, 1));
    }
  };

  const handleNext = () => {
    if (calendarMode === 'week') {
      const d = new Date(currentDate);
      d.setDate(d.getDate() + 7);
      setCurrentDate(d);
    } else if (calendarMode === 'month') {
      setCurrentDate(new Date(year, month + 1, 1));
    } else {
      setCurrentDate(new Date(year + 1, month, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Format date helper
  const formatDateString = (d: Date) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // Get tasks for a specific YYYY-MM-DD
  const getTasksForDate = (dateStr: string) => {
    return tasks.filter((t) => t.deadline === dateStr && t.status !== 'trash');
  };

  // Status Badge Styling Helper
  const getBadgeStyle = (status: TaskStatus) => {
    switch (status) {
      case 'done':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200';
      case 'in_progress':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200';
      case 'next_action':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200';
    }
  };

  // Month Generation Logic
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Week Generation Logic
  const getWeekDays = () => {
    const start = new Date(currentDate);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday start
    const monday = new Date(start.setDate(diff));

    const week = [];
    for (let i = 0; i < 7; i++) {
      const nextDay = new Date(monday);
      nextDay.setDate(monday.getDate() + i);
      week.push(nextDay);
    }
    return week;
  };

  const weekDays = getWeekDays();

  // Year Months Array
  const monthNames = [
    'Tháng 1',
    'Tháng 2',
    'Tháng 3',
    'Tháng 4',
    'Tháng 5',
    'Tháng 6',
    'Tháng 7',
    'Tháng 8',
    'Tháng 9',
    'Tháng 10',
    'Tháng 11',
    'Tháng 12',
  ];

  return (
    <div className="space-y-6">
      {/* Banner & Controls */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <CalendarIcon className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold">Lịch Công Việc Khoa Học (Tuần / Tháng / Năm)</h1>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Tra cứu trực quan toàn bộ hạn chót (Deadline), lịch thực hiện theo tuần, tháng và năm. Đảm bảo không bỏ sót bất kỳ task quan trọng nào.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleExportWeeklyCalendarFormattedHTML}
            className="px-3.5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 flex items-center space-x-1.5 cursor-pointer border border-emerald-400/30"
            title="Xuất file Excel Kẻ Bảng chuẩn font Times New Roman, căn chỉnh in ấn (.xls)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
            <span>Xuất Excel Kẻ Bảng (.xls)</span>
          </button>
          <button
            onClick={handleExportWeeklyCalendarExcel}
            className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 active:scale-95 flex items-center space-x-1.5 cursor-pointer"
            title="Xuất file Excel 2 Sheet dạng sổ cái dữ liệu (.xlsx)"
          >
            <Download className="w-4 h-4 text-indigo-400" />
            <span>Xuất Đa Sheet (.xlsx)</span>
          </button>
          <button
            onClick={onOpenQuickCapture}
            className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 flex items-center space-x-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Task Lịch Mới</span>
          </button>
        </div>
      </div>

      {exportSuccessMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 px-4 py-3 rounded-2xl text-xs font-bold flex items-center space-x-2.5 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{exportSuccessMsg}</span>
        </div>
      )}

      {/* Calendar Bar Navigator */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Navigation Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrev}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-sm font-bold text-slate-900 dark:text-white px-2 min-w-[160px] text-center">
            {calendarMode === 'year'
              ? `Năm ${year}`
              : calendarMode === 'month'
              ? `${monthNames[month]} - ${year}`
              : `Tuần: ${weekDays[0].toLocaleDateString('vi-VN')} - ${weekDays[6].toLocaleDateString('vi-VN')}`}
          </span>

          <button
            onClick={handleNext}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={handleToday}
            className="px-3 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-colors cursor-pointer"
          >
            Hôm nay
          </button>
        </div>

        {/* View Mode Tabs */}
        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            onClick={() => setCalendarMode('week')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              calendarMode === 'week'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Lịch Tuần
          </button>
          <button
            onClick={() => setCalendarMode('month')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              calendarMode === 'month'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Lịch Tháng
          </button>
          <button
            onClick={() => setCalendarMode('year')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              calendarMode === 'year'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Lịch Năm
          </button>
        </div>
      </div>

      {/* ================= WEEK VIEW ================= */}
      {calendarMode === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {weekDays.map((date, idx) => {
            const dateStr = formatDateString(date);
            const dayTasks = getTasksForDate(dateStr);
            const isToday = formatDateString(new Date()) === dateStr;

            return (
              <div
                key={idx}
                className={`bg-white dark:bg-slate-900 border ${
                  isToday
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-800'
                } rounded-2xl p-3 min-h-[300px] flex flex-col space-y-3 shadow-xs`}
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">
                      {['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'][idx]}
                    </span>
                    <div className={`text-sm font-bold ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'}`}>
                      {date.getDate()} Thg {date.getMonth() + 1}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md text-slate-500">
                    {dayTasks.length} task
                  </span>
                </div>

                <div className="flex-1 space-y-2 overflow-y-auto">
                  {dayTasks.length === 0 ? (
                    <div className="text-[10px] text-slate-400 italic pt-4 text-center">Trống</div>
                  ) : (
                    dayTasks.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTask(t)}
                        className={`p-2.5 rounded-xl border text-xs space-y-1 cursor-pointer transition-all hover:scale-[1.02] ${getBadgeStyle(
                          t.status
                        )}`}
                      >
                        <div className="font-bold line-clamp-2">{t.title}</div>
                        <div className="flex items-center justify-between text-[10px] opacity-80 pt-0.5">
                          <span>[{t.quadrant}]</span>
                          <span>{t.estimateMinutes}m</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= MONTH VIEW ================= */}
      {calendarMode === 'month' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 text-center font-bold text-xs text-slate-400 py-2 border-b border-slate-100 dark:border-slate-800">
            <div>CN</div>
            <div>T2</div>
            <div>T3</div>
            <div>T4</div>
            <div>T5</div>
            <div>T6</div>
            <div>T7</div>
          </div>

          {/* Month Days Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Empty padding cells before 1st of month */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="min-h-[90px] bg-slate-50/50 dark:bg-slate-950/30 rounded-xl border border-slate-100 dark:border-slate-800/50 opacity-40"
              />
            ))}

            {/* Actual Month Days */}
            {daysArray.map((day) => {
              const dateObj = new Date(year, month, day);
              const dateStr = formatDateString(dateObj);
              const dayTasks = getTasksForDate(dateStr);
              const isToday = formatDateString(new Date()) === dateStr;

              return (
                <div
                  key={day}
                  className={`min-h-[100px] p-2 rounded-xl border flex flex-col justify-between transition-colors ${
                    isToday
                      ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20 ring-1 ring-indigo-500'
                      : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold ${
                        isToday
                          ? 'w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {day}
                    </span>
                    {dayTasks.length > 0 && (
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-1.5 py-0.5 rounded">
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  {/* Tasks List snippet */}
                  <div className="space-y-1 mt-1">
                    {dayTasks.slice(0, 2).map((t) => (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTask(t)}
                        className={`text-[10px] p-1 rounded-md font-medium truncate cursor-pointer hover:opacity-80 ${
                          t.status === 'done'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 line-through'
                            : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-200'
                        }`}
                      >
                        • {t.title}
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <div className="text-[9px] text-slate-400 font-bold text-center">
                        +{dayTasks.length - 2} việc khác
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= YEAR VIEW ================= */}
      {calendarMode === 'year' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {monthNames.map((mName, mIdx) => {
            const mTasksCount = tasks.filter((t) => {
              if (!t.deadline) return false;
              const d = new Date(t.deadline);
              return d.getFullYear() === year && d.getMonth() === mIdx;
            }).length;

            return (
              <div
                key={mIdx}
                onClick={() => {
                  setCurrentDate(new Date(year, mIdx, 1));
                  setCalendarMode('month');
                }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 rounded-2xl p-4 cursor-pointer transition-all hover:shadow-md space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {mName}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 rounded-full">
                    {mTasksCount} task
                  </span>
                </div>

                <div className="text-xs text-slate-500 space-y-1">
                  <p className="line-clamp-2">
                    {mTasksCount > 0
                      ? `Có ${mTasksCount} công việc được lập lịch trong tháng.`
                      : 'Chưa có công việc được đặt hạn.'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Task Inspection Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Chi tiết Task Lịch:
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedTask.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Đóng
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p>
                <strong>Hạn chót:</strong> {selectedTask.deadline || 'Chưa đặt'}
              </p>
              <p>
                <strong>Trạng thái:</strong> {selectedTask.status}
              </p>
              <p>
                <strong>Ma trận Eisenhower:</strong> Ô {selectedTask.quadrant}
              </p>
              <p>
                <strong>Thời lượng ước tính / Thực tế:</strong> {selectedTask.estimateMinutes}m / {selectedTask.actualMinutes}m
              </p>
              {selectedTask.description && (
                <p className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-800">
                  {selectedTask.description}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between space-x-2">
              {selectedTask.status !== 'done' && (
                <button
                  onClick={() => {
                    onUpdateTaskStatus(selectedTask.id, 'done');
                    setSelectedTask(null);
                  }}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Đánh Dấu Hoàn Thành</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
