import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Layers,
  Sparkles,
  Target,
  Clock,
  Compass,
  Zap,
  HelpCircle,
  Brain,
  ChevronRight,
  ShieldCheck,
  LayoutDashboard,
  Inbox,
  Calendar,
  BarChart3,
  Bot,
  PlayCircle,
  FileSpreadsheet,
  Home,
  X,
  ArrowLeft,
} from 'lucide-react';

interface MethodologyGuideViewProps {
  onBackToHome?: () => void;
}

export const MethodologyGuideView: React.FC<MethodologyGuideViewProps> = ({ onBackToHome }) => {
  const [activeTab, setActiveTab] = useState<'user_manual' | 'scientific_methods'>('user_manual');
  const [activeFramework, setActiveFramework] = useState<
    'gtd' | 'eisenhower' | 'ivylee' | 'okr' | 'agile' | 'pomodoro' | '5w1h'
  >('gtd');

  // Manual modules
  const userManualModules = [
    {
      icon: LayoutDashboard,
      title: '1. Trang Chủ - Dashboard & Bộ Lọc Tuần / Tháng / Năm',
      description: 'Tổng hợp thông số năng suất & tra cứu công việc đa chiều:',
      details: [
        'Bộ lọc công việc trực quan: Lọc nhanh task theo chu kỳ Tuần này, Tháng này, Năm nay hoặc Tất cả.',
        'Lọc theo trạng thái thực thi: Phân loại danh sách task Đã hoàn thành (Done) hoặc Chưa hoàn thành (Pending).',
        'Khu vực Khẩn Cấp (Q1 & Sát deadline) giúp phát hiện rủi ro và xử lý kịp thời.',
        'Danh sách Ivy Lee Top 6 đơn nhiệm trong ngày với nút bấm đánh dấu hoàn thành 1-click.',
      ],
    },
    {
      icon: Inbox,
      title: '2. Thu Thập Nhanh (Quick Capture) & Hòm Thư Inbox GTD',
      description: 'Quy trình thu thập ý tưởng và làm rõ công việc triệt để:',
      details: [
        'Modal Thu Thập Nhanh (Ctrl+Shift+I) thiết kế khung cuộn độc lập, chân trang cố định nút "Lưu vào Inbox".',
        'Hòm thư chứa các công việc thô chưa qua phân loại.',
        'Tính năng "Làm rõ công việc" phân loại vào Hành Động Tiếp Theo, Chờ Phản Hồi, hoặc Dự Định Tương Lai.',
        'Quy tắc 2 Phút: Nếu công việc làm mất dưới 2 phút, thực hiện ngay lập tức!',
      ],
    },
    {
      icon: Layers,
      title: '3. Ma Trận Ưu Tiên Eisenhower & Bối Cảnh Tùy Chỉnh',
      description: 'Phân loại công việc theo mức độ Khẩn Cấp & Quan Trọng:',
      details: [
        'Ô Q1 (Khẩn Cấp & Quan Trọng): Giải quyết ngay lập tức để dập tắt khủng hoảng.',
        'Ô Q2 (Quan Trọng nhưng Không Khẩn Cấp): Lập kế hoạch cho các mục tiêu dài hạn (Chìa khóa thành công).',
        'Ô Q3 (Khẩn Cấp nhưng Không Quan Trọng): Ủy quyền hoặc xử lý nhanh.',
        'Ô Q4 (Không Khẩn Cấp & Không Quan Trọng): Loại bỏ để tránh lãng phí nguồn lực.',
        'Gắn bối cảnh linh hoạt (@computer, @office, @phone, @meeting, @home...) để tối ưu hóa địa điểm làm việc.',
      ],
    },
    {
      icon: CheckCircle2,
      title: '4. Bảng Quản Lý Agile / Kanban Sprint',
      description: 'Trực quan hóa luồng công việc theo phương pháp Agile:',
      details: [
        'Kéo thả task mượt mà qua các cột: Inbox → Hành Động Tiếp Theo → Đang Làm → Đã Hoàn Thành.',
        'Giới hạn WIP (Work In Progress) tối đa 3 task ở cột Đang Làm để duy trì sự tập trung.',
        'Xếp hạng Ivy Lee Top 6 (đánh số 1-6) để thực hiện đơn nhiệm mỗi ngày.',
      ],
    },
    {
      icon: Target,
      title: '5. Khung Mục Tiêu OKR & SMART',
      description: 'Liên kết tầm nhìn dài hạn với hành động hàng ngày:',
      details: [
        'Tạo Objective (Mục Tiêu) mang tính định hướng cho Quý/Năm.',
        'Gắn các Key Results (Kết Quả Key) có chỉ số đo lường cụ thể.',
        'Mỗi Task hàng ngày đều có thể gắn với Key Result tương ứng để theo dõi % tiến độ đóng góp.',
      ],
    },
    {
      icon: Clock,
      title: '6. Đồng Hồ Pomodoro & Lập Lịch Timeblocking',
      description: 'Rèn luyện kỷ luật tập trung sâu:',
      details: [
        'Phiên làm việc 25 phút tập trung cao độ / 5 phút nghỉ ngơi tái tạo năng lượng.',
        'Lập lịch khung giờ cố định (Timeblock) cho các task phức tạp trong ngày.',
        'Ghi nhận thời gian thực tế thực hiện để đo lường độ chính xác so meo với thời gian dự kiến.',
      ],
    },
    {
      icon: Calendar,
      title: '7. Lịch Biểu Tuần / Tháng & Trích Xuất File Excel Kẻ Bảng',
      description: 'Góc nhìn thời gian đa chiều & Xuất báo cáo lịch tuần chuẩn in ấn:',
      details: [
        'Chuyển đổi linh hoạt giữa góc nhìn Theo Ngày, Theo Tuần và Theo Tháng.',
        'Nút "Xuất Excel Kẻ Bảng (.xls)" tạo file Excel kẻ bảng chuẩn font Times New Roman, căn giữa/trái, có khung viền sắc nét.',
        'Xuất file Excel Đa Sheet (.xlsx) cung cấp cả Matrix Lịch Tuần và Bảng Kê Chi Tiết Công Việc.',
      ],
    },
    {
      icon: BarChart3,
      title: '8. Báo Cáo Năng Suất & Trích Xuất File Excel Đa Sheet',
      description: 'Trích xuất báo cáo phục vụ quản lý & lãnh đạo:',
      details: [
        'Trích xuất file Excel 3 Sheet: Sheet 1 (Tổng quan KPI & Biểu đồ), Sheet 2 (Bảng kê chi tiết task), Sheet 3 (Tiến độ OKRs).',
        'Căn chỉnh chuẩn tỷ lệ in ấn, tiêu đề chuyên nghiệp, tích hợp vị trí chữ ký Người Lập Báo Cáo và Lãnh Đạo Duyệt.',
        'Lọc dữ liệu linh hoạt Theo Ngày, Theo Tuần, Theo Tháng hoặc Tất Cả.',
      ],
    },
    {
      icon: Bot,
      title: '9. AI Agent Phát Hiện Điểm Nghẽn (Bottleneck)',
      description: 'Trợ lý AI phân tích hành vi và đề xuất cải tiến:',
      details: [
        'Phát hiện các task bị ngâm quá lâu hoặc liên tục trễ deadline.',
        'Cảnh báo tình trạng quá tải ở ô Q1 hoặc sa đà vào việc không quan trọng Q3/Q4.',
        'Gợi ý tối ưu hóa lịch làm việc dựa trên dữ liệu lịch sử.',
      ],
    },
    {
      icon: BookOpen,
      title: '10. Đánh Giá Tuần (Weekly Review) & Hướng Dẫn Sử Dụng Nhanh',
      description: 'Cải tiến liên tục & Tra cứu cẩm nang phần mềm:',
      details: [
        'Nhập 3 nội dung trọng tâm: Went Well (Làm tốt), To Improve (Cần cải thiện), Action Items (Hành động tuần tới).',
        'Lưu và xuất File Excel Kẻ Bảng (.xls) có đầy đủ khung viền đen, căn chỉnh in ấn, tiêu đề chuyên nghiệp và nơi ký tên.',
        'Tích hợp Tab "Hướng Dẫn Sử Dụng Phần Mềm" ngay cạnh giao diện nhập đánh giá tuần giúp tra cứu tức thì.',
      ],
    },
  ];

  // Frameworks
  const frameworks = [
    {
      id: 'gtd',
      name: '1. GTD (Getting Things Done)',
      author: 'David Allen',
      icon: Compass,
      color: 'from-blue-600 to-indigo-600',
      summary: 'Quy trình 5 bước thu thập & xử lý công việc triệt để giúp giải phóng bộ nhớ não bộ.',
      steps: [
        {
          title: 'Quy trình 1: Thu Thập (Capture)',
          desc: 'Ghi chép tức thì mọi ý tưởng, deadline, yêu cầu vào Inbox để tâm trí hoàn toàn thanh thản.',
        },
        {
          title: 'Quy trình 2: Làm Rõ (Clarify)',
          desc: 'Xác định xem công việc có cần hành động hay không? Nếu tốn dưới 2 phút, thực hiện ngay.',
        },
        {
          title: 'Quy trình 3: Tổ Chức (Organize)',
          desc: 'Phân loại công việc vào Hành Động Tiếp Theo, Bối Cảnh (@computer, @office), hoặc Chờ Phản Hồi.',
        },
        {
          title: 'Quy trình 4: Suy Nhẫm (Reflect)',
          desc: 'Thực hiện Đánh Giá Tuần (Weekly Review) để kiểm tra độ chính xác của hệ thống.',
        },
        {
          title: 'Quy trình 5: Thực Hiện (Engage)',
          desc: 'Lựa chọn công việc tối ưu dựa trên Bối cảnh, Thời gian có sẵn và Mức năng lượng.',
        },
      ],
      scientificBenefits: 'Giảm 45% cảm giác lo âu bối rối (cognitive overload) và tăng 30% tốc độ xử lý thông tin.',
    },
    {
      id: 'eisenhower',
      name: '2. Ma Trận Eisenhower',
      author: 'Dwight D. Eisenhower',
      icon: Layers,
      color: 'from-amber-600 to-red-600',
      summary: 'Phân loại công việc theo 2 trục Khẩn Cấp và Quan Trọng để tập trung đúng trọng tâm.',
      steps: [
        {
          title: 'Ô Q1 - Khẩn Cấp & Quan Trọng (Do First)',
          desc: 'Khủng hoảng, dự án sát deadline, sự cố cấp bách. Cần giải quyết ngay lập tức.',
        },
        {
          title: 'Ô Q2 - Quan Trọng nhưng Không Khẩn Cấp (Schedule)',
          desc: 'CHÌA KHÓA THÀNH CÔNG DÀI HẠN: Lập kế hoạch, học tập, sức khỏe, xây dựng mối quan hệ.',
        },
        {
          title: 'Ô Q3 - Khẩn Cấp nhưng Không Quan Trọng (Delegate)',
          desc: 'Các cuộc gọi ngắt quãng, thông báo, nhờ vả không có giá trị cốt lõi.',
        },
        {
          title: 'Ô Q4 - Không Khẩn Cấp & Không Quan Trọng (Eliminate)',
          desc: 'Lướt mạng xã hội vô thức, việc tốn thời gian. Cần loại bỏ triệt để.',
        },
      ],
      scientificBenefits: 'Dành ít nhất 60% thời gian cho ô Q2 giúp tăng 2.5 lần hiệu suất công tác lãnh đạo.',
    },
    {
      id: 'ivylee',
      name: '3. Phương Pháp Ivy Lee Top 6',
      author: 'Ivy Lee (1918)',
      icon: Zap,
      color: 'from-emerald-600 to-teal-600',
      summary: 'Kỹ thuật tối ưu hóa năng suất đơn giản nhưng đắt giá nhất lịch sử quản trị.',
      steps: [
        {
          title: 'Bước 1: Lập danh sách 6 việc',
          desc: 'Cuối mỗi ngày làm việc, ghi ra đúng 6 công việc quan trọng nhất cho ngày hôm sau.',
        },
        {
          title: 'Bước 2: Sắp xếp thứ tự ưu tiên 1 - 6',
          desc: 'Đánh số từ 1 đến 6 dựa trên tầm quan trọng thực sự.',
        },
        {
          title: 'Bước 3: Thực hiện tuần tự đơn nhiệm (Single-tasking)',
          desc: 'Sáng hôm sau, tập trung 100% giải quyết việc số 1. Chỉ chuyển sang việc số 2 khi việc số 1 hoàn thành.',
        },
        {
          title: 'Bước 4: Chuyển tiếp công việc tồn',
          desc: 'Cuối ngày, chuyển các việc chưa hoàn thành vào danh sách 6 việc của ngày tiếp theo.',
        },
      ],
      scientificBenefits: 'Hạn chế hội chứng đa nhiệm (multitasking trap) giúp duy trì sự tập trung sâu.',
    },
    {
      id: 'okr',
      name: '4. Khung Mục Tiêu OKR & SMART',
      author: 'Andy Grove (Intel) & Google',
      icon: Target,
      color: 'from-violet-600 to-purple-600',
      summary: 'Kết nối tầm nhìn chiến lược với hành động hàng ngày thông qua Objectives & Key Results.',
      steps: [
        {
          title: 'Objective (Mục Tiêu)',
          desc: 'Tuyên bố định hướng mang tính cảm hứng, trả lời cho câu hỏi: "Tôi muốn đi đâu?"',
        },
        {
          title: 'Key Results (Kết Quả Key)',
          desc: 'Các chỉ số đo lường định lượng cụ thể (SMART), trả lời cho: "Tôi đo lường sự tiến bộ bằng cách nào?"',
        },
        {
          title: 'Liên Kết Task Thực Thi',
          desc: 'Mỗi task làm việc hàng ngày đều gắn trực tiếp với 1 Key Result cụ thể.',
        },
      ],
      scientificBenefits: 'Tăng 40% khả năng hoàn thành mục tiêu dài hạn nhờ sự liên kết công việc rõ ràng.',
    },
    {
      id: 'agile',
      name: '5. Agile Sprint & Kanban',
      author: 'Agile Manifesto',
      icon: ShieldCheck,
      color: 'from-indigo-600 to-blue-700',
      summary: 'Quản lý công việc linh hoạt theo chu kỳ ngắn 1-2 tuần với giới hạn WIP.',
      steps: [
        {
          title: 'Sprint Backlog',
          desc: 'Gói công việc cam kết hoàn thành trong chu kỳ Sprint hiện tại.',
        },
        {
          title: 'Giới Hạn WIP (Work In Progress)',
          desc: 'Không làm quá 3 việc cùng lúc ở cột Đang Thực Hiện để tránh nghẽn luồng.',
        },
        {
          title: 'Trực Quan Hóa Luồng Công Việc',
          desc: 'Sử dụng bảng Kanban 4 cột: Backlog → Ready → In Progress → Done.',
        },
      ],
      scientificBenefits: 'Rút ngắn 35% thời gian hoàn thành chu kỳ sản xuất (Cycle Time).',
    },
    {
      id: 'pomodoro',
      name: '6. Timeblocking & Pomodoro Timer',
      author: 'Francesco Cirillo',
      icon: Clock,
      color: 'from-rose-600 to-orange-600',
      summary: 'Nhịp sinh học 25 phút làm việc chuyên sâu / 5 phút nghỉ ngơi nâng cao sức bền bộ não.',
      steps: [
        {
          title: 'Phiên Tập Trung 25 Phút',
          desc: 'Loại bỏ hoàn toàn điện thoại, mạng xã hội và tiếng ồn xung quanh.',
        },
        {
          title: 'Nghỉ Ngơi Ngắn 5 Phút',
          desc: 'Duỗi người, uống nước, thả lỏng mắt để tái tạo năng lượng.',
        },
        {
          title: 'Nghỉ Dài 15-30 Phút',
          desc: 'Sau 4 phiên Pomodoro liên tiếp, nghỉ ngơi sâu hơn.',
        },
      ],
      scientificBenefits: 'Duy trì sóng não Alpha giúp kéo dài năng suất làm việc liên tục cả ngày.',
    },
    {
      id: '5w1h',
      name: '7. Khung Phân Rã Công Việc 5W-1H-2C-5M',
      author: 'Tư Duy Quản Trị Hệ Thống',
      icon: Brain,
      color: 'from-cyan-600 to-teal-700',
      summary: 'Góc nhìn đa chiều giúp phân tích công việc phức tạp thành các subtask rõ ràng.',
      steps: [
        {
          title: '5W',
          desc: 'What (Việc gì) - Why (Tại sao) - Who (Ai làm) - Where (Ở đâu) - When (Khi nào)',
        },
        {
          title: '1H',
          desc: 'How (Cách thức thực hiện từng bước)',
        },
        {
          title: '2C',
          desc: 'Control (Kiểm soát tiến độ) - Control Cost (Chi phí thực hiện)',
        },
        {
          title: '5M',
          desc: 'Manpower, Material, Machine, Method, Milieu (Nguồn lực hệ thống)',
        },
      ],
      scientificBenefits: 'Phát hiện điểm nghẽn trước khi nó xảy ra, giảm 80% rủi ro trễ tiến độ.',
    },
  ];

  const currentFramework = frameworks.find((f) => f.id === activeFramework) || frameworks[0];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            <span>Trung Tâm Hướng Dẫn & Cơ Sở Khoa Học STPMS</span>
          </div>
          <h1 className="text-xl font-black tracking-tight">
            Hướng Dẫn Sử Dụng & Phương Pháp Năng Suất Ứng Dụng
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            Tài liệu hướng dẫn chi tiết từng tính năng của hệ thống STPMS kết hợp với tổng hợp các nghiên cứu khoa học từ Harvard, Intel và Google về quản trị năng suất đỉnh cao.
          </p>
        </div>

        {onBackToHome && (
          <button
            onClick={onBackToHome}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-extrabold transition-all shadow-md active:scale-95 flex items-center space-x-2 cursor-pointer shrink-0 border border-indigo-400/30"
            title="Thoát hướng dẫn và quay về Trang chủ"
          >
            <Home className="w-4 h-4" />
            <span>Thoát / Quay Về Trang Chủ</span>
          </button>
        )}
      </div>

      {/* Main Tab Switcher */}
      <div className="flex border-b border-slate-800 space-x-4">
        <button
          onClick={() => setActiveTab('user_manual')}
          className={`pb-3 text-xs font-extrabold flex items-center space-x-2 transition-all cursor-pointer border-b-2 ${
            activeTab === 'user_manual'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Sổ Tay Hướng Dẫn Sử Dụng Chi Tiết (User Manual)</span>
        </button>

        <button
          onClick={() => setActiveTab('scientific_methods')}
          className={`pb-3 text-xs font-extrabold flex items-center space-x-2 transition-all cursor-pointer border-b-2 ${
            activeTab === 'scientific_methods'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Brain className="w-4 h-4" />
          <span>Cơ Sở Khoa Học & Lợi Ích Của 7 Phương Pháp</span>
        </button>
      </div>

      {/* Tab 1: User Manual */}
      {activeTab === 'user_manual' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {userManualModules.map((module, idx) => {
              const IconComponent = module.icon;
              return (
                <div
                  key={idx}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-md space-y-3 hover:border-indigo-500/40 transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 shrink-0">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <h3 className="text-xs font-black text-white">{module.title}</h3>
                  </div>

                  <p className="text-[11px] text-slate-300 font-semibold">{module.description}</p>

                  <ul className="space-y-1.5 pt-1">
                    {module.details.map((detail, dIdx) => (
                      <li key={dIdx} className="text-[11px] text-slate-400 flex items-start space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Scientific Methods */}
      {activeTab === 'scientific_methods' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Framework Selector List */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
              Danh Sách 7 Mô Hình Quản Trị:
            </span>
            <div className="space-y-2">
              {frameworks.map((f) => {
                const Icon = f.icon;
                const isSelected = f.id === activeFramework;
                return (
                  <button
                    key={f.id}
                    onClick={() => setActiveFramework(f.id as any)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-indigo-500 shadow-lg ring-1 ring-indigo-500/50'
                        : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className={`p-2 rounded-xl text-white bg-gradient-to-br ${f.color} shadow-sm shrink-0`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className={`text-xs font-bold truncate ${isSelected ? 'text-indigo-400' : 'text-white'}`}>
                          {f.name}
                        </h3>
                        <p className="text-[10px] text-slate-400 truncate">{f.author}</p>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 ${isSelected ? 'text-indigo-400' : 'text-slate-600'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Framework Detail View */}
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-md space-y-6">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
              <div className={`p-3 rounded-2xl text-white bg-gradient-to-br ${currentFramework.color} shadow-md`}>
                <currentFramework.icon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-black text-white">{currentFramework.name}</h2>
                <span className="text-xs text-indigo-400 font-semibold">Tác giả / Nguồn gốc: {currentFramework.author}</span>
              </div>
            </div>

            <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Tóm Tắt Khái Niệm:</span>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">{currentFramework.summary}</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Quy Trình Thực Hiện Trong Phần Mềm STPMS:
              </h3>

              <div className="space-y-2.5">
                {currentFramework.steps.map((step, idx) => (
                  <div key={idx} className="p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-xl space-y-1">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="text-xs font-bold text-white">{step.title}</span>
                    </div>
                    <p className="text-xs text-slate-400 pl-6">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl space-y-1">
              <span className="text-xs font-bold text-indigo-200 flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Giá Trị Khoa Học Đã Được Chứng Minh:</span>
              </span>
              <p className="text-xs text-indigo-300 leading-relaxed font-medium">{currentFramework.scientificBenefits}</p>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Exit Bar */}
      {onBackToHome && (
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between gap-4">
          <span className="text-xs text-slate-400">
            💡 Bạn đã đọc xong cẩm nang hướng dẫn? Nhấn nút bên cạnh để quay về Trang chủ làm việc.
          </span>
          <button
            onClick={onBackToHome}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-extrabold transition-all shadow-md active:scale-95 flex items-center space-x-2 cursor-pointer shrink-0"
          >
            <Home className="w-4 h-4" />
            <span>Thoát / Quay Về Trang Chủ</span>
          </button>
        </div>
      )}
    </div>
  );
};
