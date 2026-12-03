This file is a merged representation of a subset of the codebase, containing files not matching ignore patterns, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of a subset of the repository's contents that is considered the most important context.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching these patterns are excluded: node_modules, dist, build, .git, package-lock.json, pnpm-lock.yaml, yarn.lock, .env*, .cursor, .agents, *.png, *.jpg, *.svg, *.ico
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
````
docs/
  SKILLS_AND_PLUGINS_SPEC.md
  TECH_SPEC.md
src/
  components/
    ClassComparisonBar.tsx
    ClassOverviewTable.tsx
    FilterBar.tsx
    HeaderBar.tsx
    KpiSummaryCards.tsx
    ParentSlipView.tsx
    ReminderDrawer.tsx
    StudentTable.tsx
  data/
    messageTemplates.ts
    mockData.ts
  hooks/
    useTrackerStore.ts
  types/
    tracker.ts
  utils/
    aiGuardrail.ts
  App.tsx
  index.css
  main.tsx
  vite-env.d.ts
.aiignore
.cursorignore
.gitignore
AGENTS.md
index.html
package.json
setup-hackathon-kit.sh
skills-lock.json
tsconfig.app.json
tsconfig.json
tsconfig.node.json
vercel.json
vite.config.ts
````

# Files

## File: docs/SKILLS_AND_PLUGINS_SPEC.md
````markdown
# SKILLS & PLUGINS SPEC · Parent Feedback Tracker (Đề 08)

- **Dự án:** Spin-off Module cho *Trợ lý chấm bài* (AI Spin-off Hackathon 2026 – Team ComeForFood)
- **Phạm vi kỹ thuật:** Frontend thuần (React + Vite + TypeScript + Tailwind CSS + `localStorage`), deploy Vercel.
- **Mục tiêu tài liệu:** Chốt danh sách **Agent Skills** (quy tắc/kỹ năng nạp cho AI coding tool như Cursor, Claude Code, Copilot, Windsurf) và **Plugins / MCP / Extensions** cần cài trước khi bắt tay vào code, đảm bảo:
  1. AI không tự ý code lố sang phần Out-of-scope (Backend, Auth, DB, gửi tin thật).
  2. Giữ đúng 100% luật nghiệp vụ, công thức KPI và giao diện đồng bộ *Trợ lý chấm bài*.
  3. Mọi công cụ/plugin/thư viện sử dụng đều dễ kiểm soát để khai báo đầy đủ vào **Sheet S5**.

---

## 1. Cấu trúc thư mục Skills & Rules trong Repo (`01_spinoff_mvp/`)

Thiết kế theo chuẩn mở (tương thích đồng thời Claude Code, Cursor, Copilot và các agent dùng `SKILL.md`):

```text
01_spinoff_mvp/
├── AGENTS.md                           # Tóm tắt bối cảnh dự án & điều hướng sang từng Skill
├── .aiignore                           # Chặn AI đọc file mật / .env (copy đồng bộ sang .cursorignore)
├── .cursorignore
├── docs/
│   ├── TECH_SPEC.md                    # Đặc tả kỹ thuật chính
│   └── SKILLS_AND_PLUGINS_SPEC.md      # File này
└── .agent/                             # (Hoặc .claude/skills/ tùy tool bạn dùng)
    └── skills/
        ├── domain-invariants-guard/
        │   └── SKILL.md                # Skill 1: Khóa luật nghiệp vụ & Out-of-scope Đề 08
        ├── tlcb-ui-design-system/
        │   └── SKILL.md                # Skill 2: Hệ thống giao diện đồng bộ Trợ lý chấm bài
        ├── localstorage-qa-verifier/
        │   └── SKILL.md                # Skill 3: Quản lý state localStorage & Verify 8 Test Cases
        ├── ai-guardrail-messaging/
        │   └── SKILL.md                # Skill 4: Mẫu lời nhắn + AI kiểm duyệt đầu ra + Fallback
        └── s5-compliance-tracker/
            └── SKILL.md                # Skill 5: Gác cổng NDA & Log thư viện/AI cho Sheet S5
```

---

## 2. Đặc tả bộ 5 SKILLS cần chuẩn bị

### Skill 1 · `domain-invariants-guard` (Bắt buộc — Always-on)
- **Mục đích:** Đóng vai "trọng tài nghiệp vụ" để AI không bao giờ viết sai logic chấm điểm hoặc tự bịa tính năng ngoài phạm vi đề.
- **Điều kiện kích hoạt (Trigger):** Mọi tác vụ thêm/sửa tính năng, state, công thức tính toán hoặc nhãn hiển thị (UI copy).
- **Quy tắc bắt buộc (Hard Constraints):**
  1. **Chỉ dùng đúng 3 trạng thái:** `NOT_CREATED` | `CREATED_PENDING` | `CONFIRMED`.
  2. **Khóa ngữ nghĩa hiển thị:** Cấm dùng nhãn *"Đã gửi"*, *"Đã đọc"*, *"Tỷ lệ đã xem"*. Luôn giữ chú thích *"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"*.
  3. **Khóa công thức KPI:** `Tỷ lệ xác nhận = CONFIRMED / (CREATED_PENDING + CONFIRMED)`. Tuyệt đối không cộng `NOT_CREATED` vào mẫu số; xử lý chia cho `0` trả về `0%`.
  4. **Chặn Out-of-scope:** Từ chối mọi đề xuất tích hợp Firebase/Supabase/Backend API, Auth/Login, Zalo ZNS/SMS/Email thật.
  5. **Chặn dữ liệu thật:** Mọi tên học sinh, phụ huynh, nhận xét đều phải gắn nhãn giả lập (`(Mẫu)`).

### Skill 2 · `tlcb-ui-design-system` (Bắt buộc)
- **Mục đích:** Đảm bảo UI sinh ra đồng bộ trực giác với sản phẩm gốc *Trợ lý chấm bài* và tối ưu trải nghiệm lọc nhanh ≤ 15 giây.
- **Điều kiện kích hoạt (Trigger):** Khi tạo hoặc chỉnh sửa bất kỳ component nào trong `src/components/`.
- **Quy tắc bắt buộc:**
  1. **Design Tokens cố định:** Nền `#F7F5EE`, Card `#FFFFFF` viền `#E6E2D6` bo `12px–16px`, Primary `#1F6E65` (hover `#185850`).
  2. **Badge màu trạng thái chuẩn:** `CONFIRMED` (xanh lá `#ECFDF5`/`#047857`), `CREATED_PENDING` (vàng cam `#FFFBEB`/`#B45309`), `NOT_CREATED` (xám `#F3F4F6`/`#4B5563`).
  3. **Ưu tiên thao tác 1 chạm:** Pill lọc `Chưa xác nhận (n)` luôn đặt nổi bật phía trên danh sách; nút `Mở màn hình Phụ huynh` nằm trực tiếp trên dòng phiếu đang chờ.
  4. **Thành phần toàn cục bắt buộc:** Banner mô phỏng nhỏ ở đầu trang + nút `Reset dữ liệu mẫu` luôn dễ bấm.
  5. **Responsive:** Mobile-first gọn gàng (tương tự app gốc), mở rộng thành layout Dashboard sạch ở màn hình `1280px+`.

### Skill 3 · `localstorage-qa-verifier` (Bắt buộc)
- **Mục đích:** Bảo vệ độ bền trạng thái qua thao tác tải lại trang (F5) và tự động đối chiếu 8 Test Cases (TC-01 → TC-08) trước khi merge vào `main`.
- **Điều kiện kích hoạt (Trigger):** Khi chỉnh sửa `useTrackerStore.ts`, `mockData.ts`, luồng chuyển vai hoặc trước mỗi lần deploy.
- **Quy tắc bắt buộc:**
  1. Mọi thay đổi (`confirmSlip`, `createMockSlip`, `logReminder`, `resetMockData`) phải ghi đồng bộ xuống `localStorage` key `tlcb_feedback_tracker_v1` kèm `try/catch` chống lỗi JSON hỏng.
  2. Lớp mặc định (`5A1`) luôn giữ sẵn 3 học sinh đầu phủ đủ 3 trạng thái để test nhanh 4 bước checklist MVP.
  3. Khi được gọi để kiểm thử, phải chạy đủ vòng lặp: *Lọc `CREATED_PENDING` → Mở màn Phụ huynh → Xác nhận + nhập lời nhắn → Về màn Giáo viên → Reload (F5) → Kiểm tra dữ liệu còn nguyên → Reset*.

### Skill 4 · `ai-guardrail-messaging` (P1 — Ăn điểm Xuất sắc Kỹ thuật)
- **Mục đích:** Chuẩn hóa tính năng soạn/tinh chỉnh lời nhắn nhắc phụ huynh có kiểm soát chất lượng đầu ra và không bao giờ chết demo khi mất mạng.
- **Điều kiện kích hoạt (Trigger):** Khi làm việc với `ReminderDrawer.tsx`, `messageTemplates.ts`, `aiGuardrail.ts`.
- **Quy tắc bắt buộc:**
  1. **Offline-first & Fallback:** Nếu không cấu hình API key hoặc gọi API quá `4000ms`, tự chuyển về bộ mẫu biến thể cục bộ mà không hiện màn hình lỗi.
  2. **3 chốt kiểm duyệt đầu ra (`runGuardrailCheck`):**
     - Không tự động lộ điểm số nhạy cảm trong tin nhắc chung.
     - Không chứa từ ngữ tiêu cực/gây áp lực cho phụ huynh.
     - Không chứa SĐT/email/URL thật.
  3. **Human-in-the-loop:** Không tự gửi; bắt buộc hiển thị kết quả kiểm duyệt trong ô `textarea` để giáo viên chỉnh sửa và bấm xác nhận mô phỏng nhắc.

### Skill 5 · `s5-compliance-tracker` (Quản trị & Quy chế)
- **Mục đích:** Giảm thiểu rủi ro quên khai báo S5 (bị trừ 10 điểm) và đảm bảo tách bạch phần AI tạo với phần đội tự tinh chỉnh.
- **Điều kiện kích hoạt (Trigger):** Khi cài gói npm mới, thêm plugin/MCP mới, hoặc hoàn thành một milestone (P0 / P1).
- **Quy tắc bắt buộc:**
  1. Sau mỗi lần chạy `npm install` hoặc dùng công cụ AI mới, tự động in ra một bảng 1 dòng đúng cấu trúc cột của **Sheet S5** (*Tên công cụ/thư viện · Phiên bản/Nguồn · Mục đích dùng · Phần đội tự làm/kiểm duyệt*) để dev copy dán ngay.
  2. Trước khi commit, quét nhanh codebase đảm bảo không lọt file đề thi gốc, API key, hay SĐT/email thật.

---

## 3. Đặc tả danh mục PLUGINS, MCP & EXTENSIONS

### 3.1. Build & Framework Plugins (Trong `package.json` & `vite.config.ts`)
| Tên Plugin / Thư viện | Mục đích | Mức ưu tiên | Cần khai báo S5? |
| :--- | :--- | :--- | :--- |
| `@vitejs/plugin-react` | Build & Hot Reload cho React + TypeScript | Bắt buộc (P0) | Có |
| `@tailwindcss/vite` *(hoặc `tailwindcss` + `autoprefixer`)* | Styling nhanh bằng utility classes theo Design Tokens | Bắt buộc (P0) | Có |
| `lucide-react` | Bộ icon tối giản, nhẹ, đồng bộ giao diện app gốc | Bắt buộc (P0) | Có |
| `vite-plugin-checker` *(tùy chọn)* | Báo lỗi TypeScript ngay lúc dev tránh lỗi khi deploy Vercel | Nên có | Có (nếu cài) |

### 3.2. Coding Agent Plugins / MCP Servers (Hỗ trợ Vibecode & QA)
Chỉ dùng tối đa **2 MCP nhẹ** để giữ context sạch và tốc độ phản hồi nhanh:

| Plugin / MCP Server | Vai trò trong dự án Đề 08 | Cách dùng thực tế |
| :--- | :--- | :--- |
| **Playwright MCP** *(hoặc Browser/Chrome DevTools MCP)* | Tự động hóa kiểm thử luồng 2 vai + F5 + chụp ảnh UI | 1. Tự bấm chạy TC-01 → TC-06 và xác minh `localStorage` còn nguyên sau `page.reload()`.<br>2. Chụp ảnh màn hình sắc nét (desktop + mobile) thả vào `02_assets_export/` cho My ghép Pitch Deck & Poster A1. |
| **Context7 MCP** *(tùy chọn)* | Tra cứu tài liệu đúng phiên bản mới nhất của Vite/Tailwind v4/React | Tránh việc AI sinh nhầm cú pháp Tailwind v3 sang v4 gây vỡ build phút chót. |

### 3.3. IDE Extensions (VS Code / Cursor / Antigravity)
| Extension | Công dụng chính |
| :--- | :--- |
| **Tailwind CSS IntelliSense** | Gợi ý class và xem trước mã màu `#1F6E65`, `#F7F5EE` ngay trên code. |
| **ESLint** + **Prettier** | Giữ code sạch, đồng bộ format giữa Vinh và Tờ rung. |
| **Error Lens** | Hiện lỗi TypeScript/logic ngay cuối dòng để fix tức thì khi vibecode. |

### 3.4. Danh sách KHÔNG CÀI (Blacklist — Tránh phình dự án & lỗi quy chế)
- **Không cài SDK Backend / Cloud DB:** `firebase`, `@supabase/supabase-js`, `prisma`, `mongoose`, `axios` (chỉ dùng `fetch` native nếu gọi AI fallback).
- **Không cài UI Kit nặng đè CSS:** `@mui/material`, `antd`, `bootstrap` (dễ xung đột Tailwind và khó bám giao diện *Trợ lý chấm bài*).
- **Không cài thư viện gửi tin / Auth:** `next-auth`, `clerk`, SDK Zalo/SMS/Nodemailer.
- **Không bật plugin auto-index ra ngoài thư mục repo** (tránh quét nhầm folder `00_BTC_ORIGINAL_DO_NOT_SHARE/`).

---

## 4. Mẫu file cấu hình Bảo mật & Khởi tạo nhanh

### 4.1. Nội dung `.aiignore` & `.cursorignore` (Đặt ở thư mục gốc repo)
```text
# Chặn tuyệt đối tài liệu mật & biến môi trường
../00_BTC_ORIGINAL_DO_NOT_SHARE/
00_BTC_ORIGINAL_DO_NOT_SHARE/
.env
.env.*
*.pem
*.key
# Chặn build artifacts để tiết kiệm context window
dist/
node_modules/
package-lock.json
```

### 4.2. Nội dung `AGENTS.md` (File điều hướng đặt ở gốc repo)
```markdown
# AGENTS.md · Parent Feedback Tracker (Đề 08)

Trước khi sửa code, luôn đọc `docs/TECH_SPEC.md` và tuân thủ tuyệt đối 5 quy tắc:
1. Chỉ 3 trạng thái: `NOT_CREATED`, `CREATED_PENDING`, `CONFIRMED`.
2. Không gọi "Đã tạo phiếu" là "Đã gửi" hoặc "Đã đọc".
3. Công thức KPI: `CONFIRMED / (CREATED_PENDING + CONFIRMED)` (bỏ qua `NOT_CREATED`).
4. Thuần Frontend + `localStorage` (`tlcb_feedback_tracker_v1`), KHÔNG Backend/Auth/Gửi tin thật/Dữ liệu thật.
5. Luồng demo chính phải chạy mượt 100% khi không có mạng hoặc không có API AI.

Khi thực hiện tác vụ chuyên sâu, nạp Skill tương ứng trong `.agent/skills/`:
- Logic/State/Scope -> `domain-invariants-guard`
- UI/Layout/Màu sắc -> `tlcb-ui-design-system`
- LocalStorage/Test -> `localstorage-qa-verifier`
- Mẫu tin & AI Guardrail -> `ai-guardrail-messaging`
- Cài gói mới / Chốt milestone -> `s5-compliance-tracker`
```

---

## 5. Checklist cài đặt 15 phút & Ghi sổ S5

1. [ ] Khởi tạo repo GitHub **Private** tại `Hackathon_ComeForFood/01_spinoff_mvp/` (tách riêng hoàn toàn khỏi folder tài liệu BTC).
2. [ ] Tạo `AGENTS.md`, `.aiignore`, `.cursorignore` và 5 file `SKILL.md` theo Mục 1–2.
3. [ ] Cài đúng 3 gói cốt lõi (`@vitejs/plugin-react`, `tailwindcss`, `lucide-react`) và nối repo với **Vercel** để có link live sớm.
4. [ ] Kích hoạt **Playwright MCP** (nếu dùng agent hỗ trợ MCP) để tự chạy test 4 bước MVP và chụp screenshot xuất cho nhánh Marketing/Design.
5. [ ] Mở **Google Sheet S5**, khai báo ngay 1 lượt: *Công cụ AI coding sử dụng*, *Vite + React + Tailwind + Lucide*, và *Playwright (nếu dùng test tự động)*.
````

## File: src/components/ClassComparisonBar.tsx
````typescript
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  Info,
  LayoutGrid,
  Search,
} from 'lucide-react';
import type { ClassKpiSummary } from '../types/tracker';

export type WorkspaceTab = 'class' | 'overview';

interface ClassComparisonBarProps {
  classSummaries: ClassKpiSummary[];
  activeClassId: string;
  workspaceTab: WorkspaceTab;
  onChangeWorkspaceTab: (tab: WorkspaceTab) => void;
  onSelectClass: (classId: string) => void;
}

export function sortClassSummariesByPriority(
  summaries: readonly ClassKpiSummary[]
): ClassKpiSummary[] {
  return [...summaries].sort((a, b) => {
    if (a.kpi.confirmationRate !== b.kpi.confirmationRate) {
      return a.kpi.confirmationRate - b.kpi.confirmationRate;
    }
    if (a.kpi.createdPending !== b.kpi.createdPending) {
      return b.kpi.createdPending - a.kpi.createdPending;
    }
    return 0;
  });
}

export function ClassComparisonBar({
  classSummaries,
  activeClassId,
  workspaceTab,
  onChangeWorkspaceTab,
  onSelectClass,
}: ClassComparisonBarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [classSearch, setClassSearch] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const activeSummary =
    classSummaries.find((item) => item.classRoom.id === activeClassId) ?? classSummaries[0];

  const prioritizedClasses = useMemo(() => {
    const sorted = sortClassSummariesByPriority(classSummaries);
    const q = classSearch.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      ({ classRoom }) =>
        classRoom.name.toLowerCase().includes(q) ||
        classRoom.id.toLowerCase().includes(q) ||
        classRoom.examTitle.toLowerCase().includes(q)
    );
  }, [classSummaries, classSearch]);

  useEffect(() => {
    if (!dropdownOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [dropdownOpen]);

  useEffect(() => {
    if (dropdownOpen) {
      searchInputRef.current?.focus();
    } else {
      setClassSearch('');
    }
  }, [dropdownOpen]);

  const handleChooseClass = (classId: string) => {
    onSelectClass(classId);
    setDropdownOpen(false);
  };

  return (
    <section
      aria-label="Điều hướng lớp học"
      className="space-y-3"
    >
      {/* Thanh chuyển 2 góc nhìn cấp cao (chuẩn scale 6-20+ lớp) */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Chế độ xem lớp học"
          className="grid w-full grid-cols-2 gap-1 rounded-2xl border border-[#E6E2D6] bg-white p-1 sm:inline-flex sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={workspaceTab === 'class'}
            data-testid="tab-active-class"
            onClick={() => onChangeWorkspaceTab('class')}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm cursor-pointer ${
              workspaceTab === 'class'
                ? 'bg-[#1F6E65] text-white shadow-xs'
                : 'text-[#4B5563] hover:bg-[#F7F5EE] hover:text-[#1F2937]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="truncate">Điều phối lớp đang chọn</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={workspaceTab === 'overview'}
            data-testid="tab-class-overview"
            onClick={() => {
              setDropdownOpen(false);
              onChangeWorkspaceTab('overview');
            }}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm cursor-pointer ${
              workspaceTab === 'overview'
                ? 'bg-[#1F6E65] text-white shadow-xs'
                : 'text-[#4B5563] hover:bg-[#F7F5EE] hover:text-[#1F2937]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="truncate">Tổng quan các lớp ({classSummaries.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-white px-3 py-1.5 text-[11px] text-[#4B5563] sm:text-xs">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
          <span>Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc</span>
        </div>
      </div>

      {/* Thẻ gọn duy nhất cho lớp đang chọn + Combobox tìm kiếm ưu tiên */}
      {workspaceTab === 'class' && activeSummary ? (
        <div className="rounded-2xl border border-[#E6E2D6] bg-white p-3.5 shadow-xs sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Combobox chọn lớp tích hợp tìm kiếm */}
            <div ref={containerRef} className="relative flex-1 lg:max-w-xl">
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]">
                Lớp đang điều phối ({classSummaries.length} lớp · ưu tiên lớp tỷ lệ thấp)
              </label>
              <button
                type="button"
                data-testid="class-selector-trigger"
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/70 px-3 py-2 text-left transition-colors hover:border-[#1F6E65]/50 hover:bg-white cursor-pointer"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="rounded-lg bg-[#1F6E65] px-2.5 py-0.5 text-xs font-bold text-white">
                    {activeSummary.classRoom.name}
                  </span>
                  <span className="text-xs font-medium text-[#4B5563]">
                    {activeSummary.kpi.total} HS
                  </span>
                  <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#047857]">
                    {activeSummary.kpi.confirmationRate}% xác nhận
                  </span>
                  <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-xs font-semibold text-[#B45309]">
                    còn {activeSummary.kpi.createdPending} chờ
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#4B5563] transition-transform ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {dropdownOpen ? (
                <div
                  role="listbox"
                  aria-label="Danh sách lớp học"
                  className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white shadow-lg"
                >
                  <div className="border-b border-[#E6E2D6] bg-[#F7F5EE]/60 p-2.5">
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4B5563]"
                        aria-hidden="true"
                      />
                      <input
                        ref={searchInputRef}
                        type="search"
                        value={classSearch}
                        onChange={(e) => setClassSearch(e.target.value)}
                        placeholder="Tìm nhanh theo tên lớp hoặc đợt chấm..."
                        aria-label="Tìm nhanh lớp học"
                        className="min-h-[36px] w-full rounded-xl border border-[#E6E2D6] bg-white py-1.5 pl-8 pr-3 text-xs text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="max-h-64 divide-y divide-[#E6E2D6]/60 overflow-y-auto">
                    {prioritizedClasses.length === 0 ? (
                      <p className="px-4 py-4 text-center text-xs text-[#4B5563]">
                        Không tìm thấy lớp phù hợp.
                      </p>
                    ) : (
                      prioritizedClasses.map(({ classRoom, kpi }) => {
                        const isSelected = classRoom.id === activeClassId;
                        return (
                          <button
                            key={classRoom.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            data-testid={`class-tab-${classRoom.id}`}
                            onClick={() => handleChooseClass(classRoom.id)}
                            className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#1F6E65]/10'
                                : 'hover:bg-[#F7F5EE]/80'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-xs font-bold text-[#1F2937] sm:text-sm">
                                  {classRoom.name}
                                </span>
                                <span className="shrink-0 text-[11px] text-[#4B5563]">
                                  ({kpi.total} HS)
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-[11px] text-[#4B5563]">
                                {classRoom.examTitle} · {classRoom.examDate}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              <div className="text-right">
                                <span className="block text-xs font-bold text-[#1F6E65]">
                                  {kpi.confirmationRate}%
                                </span>
                                <span className="block text-[11px] font-medium text-[#B45309]">
                                  còn {kpi.createdPending} chờ
                                </span>
                              </div>
                              {isSelected ? (
                                <Check
                                  className="h-4 w-4 text-[#1F6E65]"
                                  aria-hidden="true"
                                />
                              ) : null}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Thông tin đợt chấm hiện tại + lối tắt sang Tổng quan */}
            <div className="flex flex-col gap-2 border-t border-[#E6E2D6]/70 pt-3 sm:flex-row sm:items-center sm:justify-between lg:border-t-0 lg:pt-0">
              <div className="lg:text-right">
                <p className="text-xs font-semibold text-[#1F2937] sm:text-sm">
                  {activeSummary.classRoom.examTitle}
                </p>
                <p className="text-[11px] text-[#4B5563] sm:text-xs">
                  Ngày chấm: {activeSummary.classRoom.examDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onChangeWorkspaceTab('overview');
                }}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-2 text-xs font-semibold text-[#1F6E65] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#EFECE2] cursor-pointer"
              >
                <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>So sánh các lớp</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
````

## File: src/components/ClassOverviewTable.tsx
````typescript
import { useMemo, useState } from 'react';
import { ArrowDownWideNarrow, ArrowRight, Search, X } from 'lucide-react';
import type { ClassKpiSummary, FilterStatus, KpiStats } from '../types/tracker';
import { sortClassSummariesByPriority } from './ClassComparisonBar';

interface ClassOverviewTableProps {
  classSummaries: ClassKpiSummary[];
  overallKpi: KpiStats;
  activeClassId: string;
  onJumpToClass: (classId: string, initialFilter?: FilterStatus) => void;
}

export function ClassOverviewTable({
  classSummaries,
  overallKpi,
  activeClassId,
  onJumpToClass,
}: ClassOverviewTableProps) {
  const [query, setQuery] = useState('');

  const filteredSummaries = useMemo(() => {
    const sorted = sortClassSummariesByPriority(classSummaries);
    const q = query.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      ({ classRoom }) =>
        classRoom.name.toLowerCase().includes(q) ||
        classRoom.id.toLowerCase().includes(q) ||
        classRoom.examTitle.toLowerCase().includes(q)
    );
  }, [classSummaries, query]);

  return (
    <div className="space-y-4">
      {/* Tóm tắt toàn khối / nhiều lớp */}
      <section
        aria-label="Tổng hợp các lớp"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
      >
        <div className="rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563] sm:text-xs">
            Tổng số lớp
          </span>
          <p className="mt-1 text-2xl font-bold text-[#1F2937] sm:text-3xl">
            {classSummaries.length}
          </p>
          <p className="mt-1 text-[11px] text-[#4B5563]">
            {overallKpi.total} học sinh (mẫu)
          </p>
        </div>

        <div className="rounded-2xl border border-[#1F6E65]/30 bg-white p-3 sm:p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6E65] sm:text-xs">
            Tỷ lệ chung
          </span>
          <p className="mt-1 text-2xl font-bold text-[#1F6E65] sm:text-3xl">
            {overallKpi.confirmationRate}%
          </p>
          <p className="mt-1 text-[11px] text-[#4B5563]">
            {overallKpi.confirmed}/{overallKpi.createdTotal} phiếu đã tạo
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#B45309] sm:text-xs">
            Chờ xác nhận
          </span>
          <p className="mt-1 text-2xl font-bold text-[#B45309] sm:text-3xl">
            {overallKpi.createdPending}
          </p>
          <p className="mt-1 text-[11px] text-[#4B5563]">Cần ưu tiên rà soát</p>
        </div>

        <div className="rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563] sm:text-xs">
            Chưa tạo phiếu
          </span>
          <p className="mt-1 text-2xl font-bold text-[#1F2937] sm:text-3xl">
            {overallKpi.notCreated}
          </p>
          <p className="mt-1 text-[11px] text-[#4B5563]">Không tính vào mẫu số KPI</p>
        </div>
      </section>

      {/* Thanh tìm lớp & chỉ dẫn sắp xếp */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-[#4B5563]">
          <ArrowDownWideNarrow className="h-4 w-4 shrink-0 text-[#1F6E65]" aria-hidden="true" />
          <span>Xếp hạng ưu tiên: tỷ lệ xác nhận thấp nhất &amp; nhiều phiếu chờ nhất lên đầu</span>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm lớp theo tên hoặc mã..."
            aria-label="Tìm lớp theo tên hoặc mã"
            className="min-h-[40px] w-full rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/60 py-2 pl-9 pr-9 text-sm text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:bg-white focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa tìm kiếm lớp"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#4B5563] hover:bg-gray-200/70 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Bảng so sánh nhiều lớp trên desktop */}
      {filteredSummaries.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E2D6] bg-white px-6 py-10 text-center text-sm text-[#4B5563]">
          Không có lớp nào khớp với từ khóa tìm kiếm.
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white shadow-xs md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6E2D6] bg-[#F7F5EE]/70 text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
                  <th className="px-5 py-3.5">Lớp &amp; Đợt chấm</th>
                  <th className="px-4 py-3.5">Sĩ số</th>
                  <th className="px-4 py-3.5">Chờ xác nhận</th>
                  <th className="px-4 py-3.5">Tỷ lệ xác nhận</th>
                  <th className="px-5 py-3.5 text-right">Đi tới lớp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2D6]">
                {filteredSummaries.map(({ classRoom, kpi }) => {
                  const isCurrent = classRoom.id === activeClassId;
                  return (
                    <tr
                      key={classRoom.id}
                      data-testid={`overview-row-${classRoom.id}`}
                      className={isCurrent ? 'bg-[#1F6E65]/5' : 'hover:bg-[#F7F5EE]/40'}
                    >
                      <td className="px-5 py-4 align-middle">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#1F2937]">{classRoom.name}</span>
                          {isCurrent ? (
                            <span className="rounded-full bg-[#1F6E65]/15 px-2 py-0.5 text-[11px] font-semibold text-[#1F6E65]">
                              Đang chọn
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs text-[#4B5563]">
                          {classRoom.examTitle} · {classRoom.examDate}
                        </p>
                      </td>
                      <td className="px-4 py-4 align-middle text-sm text-[#1F2937]">
                        {kpi.total} HS
                        <span className="block text-xs text-[#4B5563]">
                          Chưa tạo: {kpi.notCreated}
                        </span>
                      </td>
                      <td className="px-4 py-4 align-middle">
                        <span className="inline-flex items-center rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-xs font-bold text-[#B45309]">
                          {kpi.createdPending} chờ xác nhận
                        </span>
                      </td>
                      <td className="w-56 px-4 py-4 align-middle">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-bold text-[#1F6E65]">{kpi.confirmationRate}%</span>
                          <span className="text-[#4B5563]">
                            {kpi.confirmed}/{kpi.createdTotal} phiếu
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F7F5EE]">
                          <div
                            className="h-full rounded-full bg-[#1F6E65]"
                            style={{ width: `${kpi.confirmationRate}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right align-middle">
                        <div className="inline-flex items-center gap-2">
                          {kpi.createdPending > 0 ? (
                            <button
                              type="button"
                              onClick={() => onJumpToClass(classRoom.id, 'CREATED_PENDING')}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
                            >
                              <span>Lọc chờ ({kpi.createdPending})</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => onJumpToClass(classRoom.id, 'ALL')}
                            className="inline-flex min-h-[38px] items-center rounded-xl border border-[#E6E2D6] bg-white px-3 py-1.5 text-xs font-semibold text-[#1F2937] transition-colors hover:bg-[#F7F5EE] cursor-pointer"
                          >
                            Mở lớp
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Danh sách thẻ compact trên mobile */}
          <div className="space-y-2.5 md:hidden">
            {filteredSummaries.map(({ classRoom, kpi }) => {
              const isCurrent = classRoom.id === activeClassId;
              return (
                <article
                  key={classRoom.id}
                  data-testid={`overview-card-${classRoom.id}`}
                  className={`rounded-2xl border bg-white p-3.5 shadow-xs ${
                    isCurrent ? 'border-[#1F6E65] ring-1 ring-[#1F6E65]/20' : 'border-[#E6E2D6]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[#1F2937]">
                        {classRoom.name}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-[#4B5563]">
                        {kpi.total} HS · Chưa tạo: {kpi.notCreated}
                      </p>
                    </div>
                    <span className="shrink-0 text-lg font-bold text-[#1F6E65]">
                      {kpi.confirmationRate}%
                    </span>
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F7F5EE]">
                    <div
                      className="h-full rounded-full bg-[#1F6E65]"
                      style={{ width: `${kpi.confirmationRate}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs text-[#4B5563]">
                    <span>
                      Chờ xác nhận:{' '}
                      <strong className="text-[#B45309]">{kpi.createdPending}</strong>
                    </span>
                    <span>
                      {kpi.confirmed}/{kpi.createdTotal} phiếu đã tạo
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {kpi.createdPending > 0 ? (
                      <button
                        type="button"
                        onClick={() => onJumpToClass(classRoom.id, 'CREATED_PENDING')}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-[#1F6E65] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        <span>Lọc chờ ({kpi.createdPending})</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onJumpToClass(classRoom.id, 'ALL')}
                      className={`inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-2 text-xs font-semibold text-[#1F2937] cursor-pointer ${
                        kpi.createdPending === 0 ? 'col-span-2' : ''
                      }`}
                    >
                      Mở lớp
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
````

## File: src/data/messageTemplates.ts
````typescript
import type {
  MessageTemplate,
  MessageTone,
  ReminderScenario,
  StudentSlip,
} from '../types/tracker';

export interface ScenarioOption {
  value: ReminderScenario;
  label: string;
  shortDescription: string;
}

export interface ToneOption {
  value: MessageTone;
  label: string;
}

export interface TemplateVariables {
  studentName: string;
  examTitle: string;
  parentName?: string;
}

export const SCENARIO_OPTIONS: readonly ScenarioOption[] = [
  {
    value: 'REMIND_1',
    label: 'Nhắc nhẹ lần 1',
    shortDescription: 'Thông báo phiếu kết quả đã được tạo và mời phụ huynh xác nhận.',
  },
  {
    value: 'REMIND_2',
    label: 'Mô phỏng nhắc lần 2',
    shortDescription: 'Nhắc lại nhẹ nhàng với phụ huynh có phiếu đang chờ xác nhận.',
  },
  {
    value: 'THANK_YOU',
    label: 'Cảm ơn phụ huynh',
    shortDescription: 'Phản hồi lịch sự sau khi phụ huynh đã xác nhận phiếu kết quả.',
  },
] as const;

export const TONE_OPTIONS: readonly ToneOption[] = [
  { value: 'neutral', label: 'Lịch sự' },
  { value: 'concise', label: 'Ngắn gọn' },
  { value: 'warm', label: 'Thân thiện' },
] as const;

export const MESSAGE_TEMPLATES: readonly MessageTemplate[] = [
  {
    id: 'remind-1-neutral',
    targetStatus: 'REMIND_1',
    label: 'Nhắc nhẹ lần 1 · Lịch sự',
    tone: 'neutral',
    content:
      'Kính chào {{parentName}}, phiếu kết quả {{examTitle}} của em {{studentName}} đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời phụ huynh xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng em. Trân trọng cảm ơn.',
  },
  {
    id: 'remind-1-concise',
    targetStatus: 'REMIND_1',
    label: 'Nhắc nhẹ lần 1 · Ngắn gọn',
    tone: 'concise',
    content:
      'Chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} đã được tạo xong. Nhờ phụ huynh xem phần nhận xét và bấm xác nhận khi thuận tiện để lớp cập nhật theo dõi. Cảm ơn gia đình.',
  },
  {
    id: 'remind-1-warm',
    targetStatus: 'REMIND_1',
    label: 'Nhắc nhẹ lần 1 · Thân thiện',
    tone: 'warm',
    content:
      'Cô/thầy mến chào {{parentName}}, phiếu nhận xét {{examTitle}} của em {{studentName}} hiện đã sẵn sàng. Gia đình mình dành ít phút xem nội dung trao đổi và bấm xác nhận để cô/thầy yên tâm phối hợp hỗ trợ em nhé.',
  },
  {
    id: 'remind-2-neutral',
    targetStatus: 'REMIND_2',
    label: 'Mô phỏng nhắc lần 2 · Lịch sự',
    tone: 'neutral',
    content:
      'Kính chào {{parentName}}, cô/thầy xin phép nhắc lại nhẹ nhàng về phiếu {{examTitle}} của em {{studentName}} hiện vẫn đang ở trạng thái chờ xác nhận. Mong gia đình hỗ trợ xem nhận xét và bấm xác nhận khi thuận tiện để lớp tổng hợp kế hoạch ôn tập tiếp theo. Xin cảm ơn.',
  },
  {
    id: 'remind-2-concise',
    targetStatus: 'REMIND_2',
    label: 'Mô phỏng nhắc lần 2 · Ngắn gọn',
    tone: 'concise',
    content:
      'Chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} hiện vẫn đang chờ xác nhận. Nhờ phụ huynh xem nhận xét và bấm xác nhận khi rảnh để cô/thầy hoàn tất tổng hợp lớp nhé.',
  },
  {
    id: 'remind-2-warm',
    targetStatus: 'REMIND_2',
    label: 'Mô phỏng nhắc lần 2 · Thân thiện',
    tone: 'warm',
    content:
      'Cô/thầy chào {{parentName}}, có thể gia đình mình mấy hôm nay bận rộn nên chưa kịp thao tác xác nhận phiếu {{examTitle}} của em {{studentName}}. Khi nào thuận tiện, phụ huynh xem qua nhận xét và bấm xác nhận giúp cô/thầy để cùng hỗ trợ em tốt hơn nhé.',
  },
  {
    id: 'thank-you-neutral',
    targetStatus: 'THANK_YOU',
    label: 'Cảm ơn phụ huynh · Lịch sự',
    tone: 'neutral',
    content:
      'Kính chào {{parentName}}, cô/thầy đã nhận được xác nhận và phản hồi của gia đình đối với phiếu {{examTitle}} của em {{studentName}}. Trân trọng cảm ơn sự đồng hành sát sao của phụ huynh trong quá trình học tập của em.',
  },
  {
    id: 'thank-you-concise',
    targetStatus: 'THANK_YOU',
    label: 'Cảm ơn phụ huynh · Ngắn gọn',
    tone: 'concise',
    content:
      'Cảm ơn {{parentName}} đã xác nhận phiếu {{examTitle}} của em {{studentName}}. Cô/thầy ghi nhận trao đổi của gia đình và sẽ tiếp tục đồng hành cùng em trên lớp.',
  },
  {
    id: 'thank-you-warm',
    targetStatus: 'THANK_YOU',
    label: 'Cảm ơn phụ huynh · Thân thiện',
    tone: 'warm',
    content:
      'Cô/thầy rất vui khi nhận được xác nhận và lời nhắn từ {{parentName}} cho phiếu {{examTitle}} của em {{studentName}}. Cảm ơn gia đình luôn quan tâm, phối hợp nhẹ nhàng cùng lớp để em tiến bộ mỗi ngày.',
  },
] as const;

export const LOCAL_REFINEMENT_VARIANTS: Record<
  ReminderScenario,
  Record<MessageTone, readonly string[]>
> = {
  REMIND_1: {
    neutral: [
      'Kính chào {{parentName}}, phiếu kết quả {{examTitle}} của em {{studentName}} đã được tạo để gia đình tiện theo dõi. Kính nhờ phụ huynh xem phần nhận xét học tập và bấm xác nhận khi thuận tiện. Trân trọng cảm ơn.',
      'Kính gửi {{parentName}}, cô/thầy thông tin tới gia đình rằng phiếu {{examTitle}} của em {{studentName}} hiện đã sẵn sàng. Rất mong phụ huynh dành ít phút xem qua nhận xét và xác nhận để lớp kịp cập nhật tiến độ đồng hành cùng em.',
    ],
    concise: [
      'Chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} đã được tạo. Nhờ phụ huynh xem nhận xét và bấm xác nhận khi tiện giúp cô/thầy nhé.',
      'Chào {{parentName}}, mời gia đình xem nhận xét {{examTitle}} của em {{studentName}} và bấm xác nhận để lớp tổng hợp thông tin hỗ trợ em. Cảm ơn phụ huynh.',
    ],
    warm: [
      'Cô/thầy mến chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} đã được chuẩn bị xong phần nhận xét chi tiết. Gia đình mình xem qua và bấm xác nhận lúc rảnh để cô/thầy cùng phối hợp động viên em nhé.',
      'Chào {{parentName}}, cô/thầy vừa tạo xong phiếu {{examTitle}} cho em {{studentName}} kèm một số gợi ý học tập nhẹ nhàng. Nhờ phụ huynh xem và xác nhận để mình cùng đồng hành với em trong chặng tới nha.',
    ],
  },
  REMIND_2: {
    neutral: [
      'Kính chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} hiện vẫn đang chờ xác nhận trên bảng theo dõi. Khi có thời gian, kính nhờ phụ huynh xem qua phần nhận xét và bấm xác nhận để cô/thầy hoàn tất rà soát lớp. Xin cảm ơn.',
      'Kính gửi {{parentName}}, cô/thầy xin phép nhắc lại nhẹ nhàng về phiếu {{examTitle}} của em {{studentName}} đang ở trạng thái chờ xác nhận. Sự phản hồi của gia đình sẽ giúp lớp chủ động hơn trong việc sắp xếp nội dung ôn tập phù hợp cho em.',
    ],
    concise: [
      'Chào {{parentName}}, cô/thầy nhắc nhẹ phiếu {{examTitle}} của em {{studentName}} đang chờ xác nhận. Nhờ gia đình bấm xác nhận khi thu xếp được thời gian nhé.',
      'Chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} vẫn chưa có xác nhận từ gia đình. Rất mong phụ huynh xem nhận xét và xác nhận giúp lớp ạ.',
    ],
    warm: [
      'Cô/thầy chào {{parentName}}, chắc mấy ngày qua gia đình mình khá bận nên phiếu {{examTitle}} của em {{studentName}} vẫn đang chờ xác nhận. Lúc nào rảnh, phụ huynh ghé xem nhận xét và bấm xác nhận giúp cô/thầy nhé.',
      'Mến chào {{parentName}}, cô/thầy xin phép nhắn lại nhẹ nhàng để gia đình không bỏ sót phiếu {{examTitle}} của em {{studentName}}. Phụ huynh xem qua nhận xét và xác nhận khi thuận tiện để lớp cùng hỗ trợ em chu đáo hơn ạ.',
    ],
  },
  THANK_YOU: {
    neutral: [
      'Kính chào {{parentName}}, cô/thầy đã tiếp nhận đầy đủ xác nhận và lời nhắn của gia đình cho phiếu {{examTitle}} của em {{studentName}}. Xin chân thành cảm ơn sự phối hợp tích cực của phụ huynh.',
      'Kính gửi {{parentName}}, cảm ơn gia đình đã xem và xác nhận phiếu {{examTitle}} của em {{studentName}}. Những trao đổi từ phụ huynh là thông tin rất hữu ích để cô/thầy tiếp tục hỗ trợ em trên lớp.',
    ],
    concise: [
      'Cảm ơn {{parentName}} đã xác nhận phiếu {{examTitle}} của em {{studentName}}. Cô/thầy đã ghi nhận phản hồi của gia đình.',
      'Cô/thầy xin cảm ơn {{parentName}} đã xác nhận nhanh phiếu {{examTitle}} của em {{studentName}} để lớp hoàn tất tổng hợp.',
    ],
    warm: [
      'Cô/thầy cảm ơn {{parentName}} thật nhiều vì đã xác nhận và gửi lời nhắn động viên cho phiếu {{examTitle}} của em {{studentName}}. Chúc gia đình mình luôn nhiều sức khỏe và niềm vui đồng hành cùng em.',
      'Mến chào {{parentName}}, cô/thầy đã nhận được xác nhận phiếu {{examTitle}} của em {{studentName}} kèm chia sẻ từ gia đình. Rất trân trọng sự đồng hành ấm áp của phụ huynh dành cho em và lớp.',
    ],
  },
};

export function renderMessageTemplate(
  templateContent: string,
  variables: TemplateVariables,
): string {
  const safeStudentName = variables.studentName.trim() || 'học sinh (Mẫu)';
  const safeExamTitle = variables.examTitle.trim() || 'Đợt kiểm tra (Mẫu)';
  const safeParentName =
    variables.parentName?.trim() || `Phụ huynh em ${safeStudentName}`;

  return templateContent
    .replaceAll('{{studentName}}', safeStudentName)
    .replaceAll('{{examTitle}}', safeExamTitle)
    .replaceAll('{{parentName}}', safeParentName)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getTemplateByScenarioAndTone(
  scenario: ReminderScenario,
  tone: MessageTone,
): MessageTemplate {
  const found = MESSAGE_TEMPLATES.find(
    (item) => item.targetStatus === scenario && item.tone === tone,
  );
  return found ?? MESSAGE_TEMPLATES[0];
}

export function getDefaultScenarioForSlip(
  slip: Pick<StudentSlip, 'status' | 'reminderCount'>,
): ReminderScenario {
  if (slip.status === 'CONFIRMED') {
    return 'THANK_YOU';
  }
  if (slip.reminderCount >= 1) {
    return 'REMIND_2';
  }
  return 'REMIND_1';
}

export interface BuildLocalRefinedMessageParams extends TemplateVariables {
  scenario: ReminderScenario;
  tone: MessageTone;
  variantIndex?: number;
}

export function buildLocalRefinedMessage(params: BuildLocalRefinedMessageParams): {
  text: string;
  nextVariantIndex: number;
} {
  const variants = LOCAL_REFINEMENT_VARIANTS[params.scenario][params.tone];
  const currentIndex = Math.max(0, params.variantIndex ?? 0);
  const chosenTemplate = variants[currentIndex % variants.length];
  const text = renderMessageTemplate(chosenTemplate, {
    studentName: params.studentName,
    examTitle: params.examTitle,
    parentName: params.parentName,
  });

  return {
    text,
    nextVariantIndex: (currentIndex + 1) % variants.length,
  };
}
````

## File: src/index.css
````css
@import "tailwindcss";

@theme {
  --color-tlcb-canvas: #F7F5EE;
  --color-tlcb-surface: #FFFFFF;
  --color-tlcb-border: #E6E2D6;
  --color-tlcb-primary: #1F6E65;
  --color-tlcb-primary-hover: #185850;
  --color-tlcb-text: #1F2937;
  --color-tlcb-muted: #4B5563;
}

@layer base {
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif;
    background-color: #F7F5EE;
    color: #1F2937;
  }
}

@keyframes tlcb-highlight {
  0% {
    background-color: #ECFDF5;
    box-shadow: inset 0 0 0 2px #1F6E65;
  }
  70% {
    background-color: #ECFDF5;
    box-shadow: inset 0 0 0 1px #1F6E65;
  }
  100% {
    background-color: #FFFFFF;
    box-shadow: inset 0 0 0 0 transparent;
  }
}

.animate-tlcb-highlight {
  animation: tlcb-highlight 2s ease-out forwards;
}
````

## File: src/main.tsx
````typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
````

## File: src/vite-env.d.ts
````typescript
/// <reference types="vite/client" />
````

## File: .aiignore
````
# Chặn tuyệt đối tài liệu mật BTC & biến môi trường
../00_BTC_ORIGINAL_DO_NOT_SHARE/
00_BTC_ORIGINAL_DO_NOT_SHARE/
.env
.env.*
*.pem
*.key

# Chặn build artifacts để tiết kiệm context window
dist/
node_modules/
package-lock.json
````

## File: .cursorignore
````
# Chặn tuyệt đối tài liệu mật BTC & biến môi trường
../00_BTC_ORIGINAL_DO_NOT_SHARE/
00_BTC_ORIGINAL_DO_NOT_SHARE/
.env
.env.*
*.pem
*.key

# Chặn build artifacts để tiết kiệm context window
dist/
node_modules/
package-lock.json
````

## File: .gitignore
````
# Dependencies & build
node_modules/
dist/
.vite/

# Environment & secrets
.env
.env.*
*.pem
*.key

# NDA restricted directory
00_BTC_ORIGINAL_DO_NOT_SHARE/
../00_BTC_ORIGINAL_DO_NOT_SHARE/

# OS files
.DS_Store
Thumbs.db
````

## File: AGENTS.md
````markdown
# AGENTS.md · Parent Feedback Tracker (Đề 08)

Trước khi lập kế hoạch hay sửa code, luôn đọc `docs/TECH_SPEC.md` và tuân thủ tuyệt đối các quy tắc dưới đây.

## 1. Quy tắc bất biến (Hard Invariants — Cao nhất)
1. **Đúng 3 trạng thái:** Chỉ dùng `NOT_CREATED`, `CREATED_PENDING`, `CONFIRMED`.
2. **Chuẩn ngữ nghĩa UI:** Tuyệt đối không gọi "Đã tạo phiếu" là "Đã gửi" hay "Đã đọc"; không dùng "Tỷ lệ đã đọc". Luôn giữ ghi chú rõ: *"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"*.
3. **Công thức KPI cố định:** `Tỷ lệ xác nhận = CONFIRMED / (CREATED_PENDING + CONFIRMED) * 100`. Không cộng `NOT_CREATED` vào mẫu số; nếu mẫu số bằng `0` thì hiển thị `0%`.
4. **Kiến trúc tối giản & Bền trạng thái:** Thuần Frontend SPA (React + Vite + TypeScript + Tailwind CSS) lưu state đồng bộ qua `localStorage` (key: `tlcb_feedback_tracker_v1`). Bắt buộc có **banner chế độ mô phỏng** và nút **Reset dữ liệu mẫu**. Tải lại trang (F5) phải giữ nguyên trạng thái và lời nhắn.
5. **Chặn tuyệt đối Out-of-scope:** KHÔNG dựng Backend, Auth/Login, Cloud DB (Firebase/Supabase), KHÔNG gửi Zalo/SMS/Email/link thật, KHÔNG dùng tên hoặc thông tin học sinh/phụ huynh thật.
6. **Offline-first:** Luồng 4 bước MVP và tính năng mẫu lời nhắn phải chạy mượt 100% khi không có mạng hoặc không có API AI.

## 2. Thứ tự ưu tiên & Ghi đè Skills (Precedence & Overrides)
Khi có xung đột, luôn ưu tiên theo thứ tự: **File này (`AGENTS.md`) > `docs/TECH_SPEC.md` > Skills nội bộ dự án (`.agents/plugins/...`) > Skills cộng đồng (`.agents/skills/...`)**.

Áp dụng có chọn lọc với 3 skills trong `.agents/skills/`:
- **`vercel-react-best-practices`:** Chỉ áp dụng các nguyên tắc sạch code cho client-side React (hooks, re-render, typing, structure gọn). **BỎ QUA hoàn toàn** mọi rule liên quan đến Next.js, App Router, SSR, RSC, Server Actions, Middleware hay kiến trúc phức tạp không cần thiết cho SPA.
- **`web-design-guidelines`:** Áp dụng cho bố cục, khoảng cách, responsive (mobile-first + desktop 1280px), độ tương phản và thao tác nhanh (mục tiêu lọc `Chưa xác nhận` ≤ 15 giây). **GHI ĐÈ bảng màu mặc định** bằng nhận diện *Trợ lý chấm bài*:
  - Nền `#F7F5EE` | Card `#FFFFFF` | Viền `#E6E2D6` | Primary `#1F6E65` (hover `#185850`)
  - Badge: `CONFIRMED` (`#ECFDF5`/`#047857`), `CREATED_PENDING` (`#FFFBEB`/`#B45309`), `NOT_CREATED` (`#F3F4F6`/`#4B5563`)
- **`deploy-to-vercel`:** Dùng để cấu hình build Vite ổn định trên Vercel. Nếu dùng client-side routing (`react-router-dom`), bắt buộc cấu hình SPA fallback rewrite (`vercel.json`) để bấm F5 ở mọi route không bị lỗi 404.

## 3. Điều hướng Skills
### A. Skills nghiệp vụ dự án (`.agents/plugins/parent-feedback-tracker/skills/`)
- Logic / State / Scope / UI Copy -> `domain-invariants-guard`
- UI / Layout / Màu sắc / Component -> `tlcb-ui-design-system`
- `localStorage` / Mock data / Test TC-01..TC-08 -> `localstorage-qa-verifier`
- Mẫu tin nhắc & AI Guardrail -> `ai-guardrail-messaging`
- Cài gói mới / Chốt milestone / Quét NDA -> `s5-compliance-tracker`

### B. Skills kỹ thuật cộng đồng (`.agents/skills/`)
- Tối ưu client React (có áp dụng Override ở Mục 2) -> `vercel-react-best-practices`
- Kiểm tra UX, spacing, responsive (có áp dụng Override màu) -> `web-design-guidelines`
- Cấu hình build & deploy production -> `deploy-to-vercel`

## 4. Nhịp triển khai & Quy chế (NDA / S5)
- **Ưu tiên P0 trước P1:** Hoàn thiện và verify pass sạch 4 bước MVP (`TC-01` → `TC-06`) trước khi làm tính năng điểm cộng (2 lớp, mô phỏng nhắc lần 2, AI Guardrail, ước tính Zalo ZNS).
- **Bảo mật & Khai báo S5:** Không đọc hay tham chiếu bất kỳ file nào ngoài thư mục repo; không đưa khóa bí mật hay dữ liệu thật vào code. Mỗi khi cài thêm package mới hoặc chốt milestone, xuất nhanh 1 dòng tóm tắt đúng định dạng bảng S5 để đội cập nhật ngay.
````

## File: index.html
````html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Trợ lý chấm bài · Theo dõi phản hồi phụ huynh (Mô phỏng)</title>
  </head>
  <body class="bg-[#F7F5EE] text-[#1F2937] antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
````

## File: package.json
````json
{
  "name": "parent-feedback-tracker",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "typecheck": "tsc --noEmit",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^1.86.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.3.5",
    "@types/react": "^19.3.3",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.1",
    "tailwindcss": "^4.3.5",
    "typescript": "^5.9.3",
    "vite": "^8.4.1"
  }
}
````

## File: setup-hackathon-kit.sh
````bash
#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Kiểm tra tính hợp lệ của Workspace Plugin trong Antigravity ==="
if command -v agy >/dev/null 2>&1; then
  agy plugin validate .agents/plugins/parent-feedback-tracker || true
else
  echo "[!] Chưa thấy lệnh 'agy' trong PATH — bỏ qua bước validate CLI."
fi

echo ""
echo "=== 2. Cài thêm 3 skill bổ trợ của Vercel cho dự án này (không đè UI Design System) ==="
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a antigravity
npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices -a antigravity
npx skills add vercel-labs/agent-skills --skill deploy-to-vercel -a antigravity

echo ""
echo "=== 3. Hoàn tất! ==="
echo "- Workspace plugin đã đặt tại: .agents/plugins/parent-feedback-tracker/"
echo "- MCP cục bộ (Playwright + Context7) đã đặt tại: .agents/mcp_config.json"
echo "- Lưu ý: Trong repo này, KHÔNG gọi /gemini-frontend-design hay GSAP để tránh đè màu #F7F5EE / #1F6E65 của Trợ lý chấm bài."
````

## File: skills-lock.json
````json
{
  "skills": {
    "deploy-to-vercel": {
      "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
      "computedHash": "66b99dfa063b1c405155e9bffd99c04ca3e312e81b168d540b757bb194b7400a",
      "skillPath": "skills/deploy-to-vercel/SKILL.md",
      "source": "vercel-labs/agent-skills",
      "sourceType": "github"
    },
    "vercel-react-best-practices": {
      "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
      "computedHash": "7991ed4fbecdac23f47c1a40c243e00a212a9e7f3604db93959b3ae11dffe299",
      "skillPath": "skills/react-best-practices/SKILL.md",
      "source": "vercel-labs/agent-skills",
      "sourceType": "github"
    },
    "web-design-guidelines": {
      "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
      "computedHash": "5994e4cfd86144903d2ba750f862b9e36af15e3297aac983679e347b99f6cb71",
      "skillPath": "skills/web-design-guidelines/SKILL.md",
      "source": "vercel-labs/agent-skills",
      "sourceType": "github"
    }
  },
  "version": 2
}
````

## File: tsconfig.app.json
````json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"]
}
````

## File: tsconfig.json
````json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
````

## File: tsconfig.node.json
````json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2022",
    "lib": ["ES2022"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}
````

## File: vercel.json
````json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
````

## File: vite.config.ts
````typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
````

## File: docs/TECH_SPEC.md
````markdown
# TECH SPEC (v2.0) · Module Theo dõi Phản hồi Phụ huynh (Parent Feedback Tracker)

- **Dự án:** Spin-off Module cho *Trợ lý chấm bài* (Đề 08 – AI Spin-off Innovation Hackathon 2026)
- **Đội thực hiện:** ComeForFood — Tech Lead: Vinh | Tech Support (Data/AI & QA): Tờ rung
- **Phiên bản:** v2.0 (Chốt MVP + 3 Điểm cộng khép kín + AI Guardrail + Edge Cases)
- **Mục tiêu triển khai:** Web App Frontend thuần (React + Vite + TypeScript + Tailwind CSS), chạy mượt 100% offline/local với `localStorage`, deploy công khai trên Vercel trước 11:00 ngày 05/12/2026.

## Những điểm nâng cấp từ v1.0 lên v2.0
1. **Gỡ nghịch lý 3 học sinh vs. KPI ≤ 15 giây:** Chốt 2 lớp có chủ đích — `5A1` (3 HS mặc định để pass Checklist MVP trong 10 giây) và `5A2` (12 HS để chứng minh tốc độ lọc 1 chạm ≤ 15 giây & so sánh tỷ lệ giữa các lớp).
2. **Chốt rõ mọi trạng thái biên (Edge Cases):** Xác định rõ hành vi của `NOT_CREATED` (cho phép tạo phiếu mô phỏng), `CONFIRMED` (cho phép xem lại và cập nhật lời nhắn giả lập), và tách bạch luồng `Đã tạo phiếu` → `Mô phỏng nhắc lần 1` → `Mô phỏng nhắc lần 2` để không vi phạm luật *"Đã tạo phiếu ≠ Đã gửi"*.
3. **Nâng cấp Drawer AI Guardrail:** Bổ sung bộ quy tắc kiểm duyệt chạy real-time theo từng ký tự giáo viên gõ, kèm nút **`Thử chèn lỗi để test Guardrail`** phục vụ trình diễn trực tiếp trước BGK.
4. **Chuẩn hóa Deploy & Demo:** Bổ sung cấu hình SPA rewrite (`vercel.json`) chống lỗi 404 khi F5 và kịch bản demo 45 giây nối Tech sang Business (Zalo ZNS 250đ/tin).

---

## 1. Quy tắc nghiệp vụ bất biến (Business Invariants)

### 1.1. Mô hình 3 trạng thái bắt buộc (State Machine)
Mỗi học sinh trong một đợt chấm chỉ thuộc đúng 1 trong 3 trạng thái:
1. `NOT_CREATED` — **Chưa tạo phiếu** *(chưa phát sinh phiếu kết quả)*.
2. `CREATED_PENDING` — **Đã tạo phiếu · Chưa xác nhận** *(đối tượng trọng tâm cần lọc và nhắc)*.
3. `CONFIRMED` — **Đã xác nhận** *(đã có thao tác xác nhận từ màn hình phụ huynh, kèm lời nhắn nếu có)*.

### 1.2. Luật ngữ nghĩa & Công thức KPI (Không được sai)
- **Luật ngữ nghĩa (UI Copy):** Luôn hiển thị rõ ghi chú **"Đã tạo phiếu" KHÔNG đồng nghĩa với "Đã gửi" hay "Đã đọc"**. Tuyệt đối không dùng nhãn *"Đã gửi"*, *"Đã xem"* hay *"Tỷ lệ đã đọc"*.
- **Công thức KPI chuẩn:**
  `Tỷ lệ xác nhận (%) = Math.round((CONFIRMED / (CREATED_PENDING + CONFIRMED)) * 100)`
  - Mẫu số **chỉ tính số phiếu đã tạo**, loại trừ hoàn toàn `NOT_CREATED`.
  - Nếu mẫu số bằng `0`, trả về `0%` (tránh `NaN`).
- **Mục tiêu UX:** Thời gian tìm danh sách phiếu `CREATED_PENDING` phải **≤ 15 giây** (mục tiêu thực tế: ≤ 3 giây bằng 1 cú click trên thanh lọc).

### 1.3. Quy tắc xử lý trạng thái biên (Edge Cases đã chốt)
| Trạng thái / Tình huống | Hành vi chốt trong v2.0 |
| :--- | :--- |
| Học sinh ở `NOT_CREATED` | Hiển thị nút phụ **"Tạo phiếu (mô phỏng)"**. Khi bấm: chuyển sang `CREATED_PENDING`, gán `createdAt = thời gian hiện tại`, lập tức cập nhật lại mẫu số KPI và lưu `localStorage`. |
| Học sinh ở `CREATED_PENDING` | Hiển thị nút chính **"Mở màn hình Phụ huynh"** và nút phụ **"Soạn nhắc"** (nếu `reminderCount === 0`) hoặc **"Mô phỏng nhắc lần 2"** (nếu `reminderCount >= 1`). |
| Logic Nhắc lần 1 vs. Nhắc lần 2 | `Đã tạo phiếu` bắt đầu với `reminderCount = 0` (tôn trọng luật *Đã tạo ≠ Đã gửi*). Bấm ghi nhận mô phỏng nhắc sẽ tăng `reminderCount` lên `1`, `2`... và nối thêm mốc thời gian vào Mini-log. |
| Học sinh đã `CONFIRMED` | Nếu mở lại màn hình Phụ huynh, cho phép xem trạng thái đã xác nhận và cập nhật lại lời nhắn giả lập (cập nhật `parentMessage` và `confirmedAt`). Ở bảng giáo viên có thêm nút **"Cảm ơn (mẫu)"** mở Drawer ở chế độ `THANK_YOU`. |
| Dữ liệu `localStorage` bị lỗi | Hàm đọc `localStorage` bọc trong `try/catch`; nếu JSON hỏng hoặc sai schema phiên bản, tự động fallback về `INITIAL_SLIPS` mà không crash app. |

---

## 2. Phạm vi triển khai (Scope & Priority)

### P0 · MVP Bắt buộc (Code & Verify Pass 100% trước khi làm P1)
- [ ] Lớp mặc định `5A1` hiển thị đủ 3 học sinh giả lập phủ đúng 3 trạng thái (`CREATED_PENDING`, `CONFIRMED`, `NOT_CREATED`).
- [ ] Thẻ KPI tính đúng `50%` (`1/2 phiếu đã tạo`) cho `5A1`, kèm dòng chú thích ngữ nghĩa.
- [ ] Thanh lọc 1 chạm lọc riêng `Chưa xác nhận` và hiển thị lời nhắn giả lập của phiếu đã xác nhận.
- [ ] Màn hình **Mô phỏng Phụ huynh** mở theo đúng `studentId` → nhập lời nhắn giả lập → bấm **Xác nhận đã xem phiếu** → quay lại bảng Giáo viên thấy dòng tương ứng đổi sang `CONFIRMED`, hiện lời nhắn mới và highlight 2 giây.
- [ ] Đồng bộ hai chiều với `localStorage` (key: `tlcb_feedback_tracker_v1`); nhấn **F5** giữ nguyên toàn bộ thay đổi.
- [ ] Banner chế độ mô phỏng cố định trên đầu trang + nút **Reset dữ liệu mẫu**.

### P1 · 3 Tính năng Điểm cộng khép kín & AI mức Xuất sắc
- [ ] **Điểm cộng 1 · Thống kê theo lớp & Cầu nối Business:**
  - Chuyển đổi giữa **Lớp `5A1`** (3 HS chuẩn Checklist) và **Lớp `5A2`** (12 HS thực tế để bấm giờ test lọc ≤ 15 giây).
  - Thanh so sánh tỷ lệ xác nhận giữa các lớp (progress bar + số liệu `X/Y phiếu đã tạo`).
  - Dòng ước tính chi phí triển khai thực tế khi lọc/xem nhóm `Chưa xác nhận`: `Ước tính gửi nhắc qua Zalo ZNS: n phiếu × 250đ = tổng tiền (giả định)`.
- [ ] **Điểm cộng 2 · Mô phỏng nhắc lần 2 & Mini-log Timeline:**
  - Trên mỗi dòng học sinh hiển thị chuỗi pill tiến trình thực tế: `Đã tạo [giờ]` → `Mô phỏng nhắc lần 1 [giờ]` → `Mô phỏng nhắc lần 2 [giờ]` → `PH xác nhận [giờ]`.
  - Ghi nhận mô phỏng nhắc cập nhật `reminderCount`, `lastRemindedAt`, `reminderLogs[]` vào `localStorage` (kèm thông báo rõ *không gửi tin thật*).
- [ ] **Điểm cộng 3 · Mẫu lời nhắn theo trạng thái + AI Guardrail (Human-in-the-loop):**
  - Drawer soạn tin tự chọn đúng ngữ cảnh (`REMIND_1`, `REMIND_2`, `THANK_YOU`) và cho phép chọn 3 giọng văn (*Lịch sự*, *Ngắn gọn*, *Thân thiện*).
  - Nút **`AI tinh chỉnh lời nhắn`**: sinh biến thể tự nhiên hơn (ưu tiên gọi LLM nếu có cấu hình endpoint + `timeout = 4000ms`, mặc định chạy bộ biến thể cục bộ 100% offline-safe).
  - **Hộp kiểm soát đầu ra (3 chốt real-time)** chạy liên tục mỗi khi nội dung trong `textarea` thay đổi:
    1. *Không tự ý lộ điểm số nhạy cảm* (chặn pattern điểm số dạng `X/10`, `X.X điểm`, `điểm X`).
    2. *Giọng văn trung lập, không gây áp lực* (chặn từ ngữ tiêu cực/trách móc như `kém`, `yếu`, `lười`, `bắt buộc`, `phê bình`, `cảnh cáo`).
    3. *Không chứa thông tin liên hệ/link thật* (chặn SĐT 10 số, email, URL `http/https/zalo.me`).
  - Nút **`Thử chèn lỗi để test Guardrail`**: chèn 1 câu mẫu vi phạm cả 3 tiêu chí để BGK thấy ngay 3 đèn chuyển đỏ/vàng và hệ thống hiện cảnh báo chặn duyệt mù.
  - Bắt buộc giáo viên đọc/chỉnh tay (Human-in-the-loop) rồi mới bấm **`Ghi nhận mô phỏng nhắc`**.

### P2 · Out-of-Scope (Cấm tuyệt đối)
- Không Backend, không Firebase/Supabase/Cloud DB, không Auth/Login.
- Không gửi Zalo, SMS, Email hay tạo link chia sẻ thật qua Internet.
- Không dùng tên, điểm số hay thông tin phụ huynh thật.

---

## 3. Kiến trúc, Tech Stack & Cấu trúc thư mục

- **Stack:** React 18+ (Vite) + TypeScript + Tailwind CSS + `lucide-react`.
- **Persistence:** Custom hook `useTrackerStore` đọc/ghi `window.localStorage` với key `tlcb_feedback_tracker_v1`.
- **Routing:** Client-side state (`activeView: 'TEACHER' | 'PARENT'`) hoặc `react-router-dom`. Nếu dùng URL routing, bắt buộc có file `vercel.json` ở gốc repo:
  ```json
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  }
  ```

```text
src/
├── data/
│   ├── mockData.ts           # 2 lớp: 5A1 (3 HS chuẩn checklist) & 5A2 (12 HS test lọc ≤ 15s)
│   └── messageTemplates.ts   # Bộ mẫu theo trạng thái (REMIND_1, REMIND_2, THANK_YOU) × 3 giọng văn
├── types/
│   └── tracker.ts            # TypeScript interfaces chuẩn v2.0
├── hooks/
│   └── useTrackerStore.ts    # State, KPI per class, ZNS calc, localStorage sync & Reset
├── utils/
│   └── aiGuardrail.ts        # Bộ 3 chốt kiểm duyệt (regex/rules) + hàm AI tinh chỉnh có fallback
├── components/
│   ├── HeaderBar.tsx         # Banner mô phỏng + Logo Trợ lý chấm bài + Nút Reset dữ liệu mẫu
│   ├── ClassComparisonBar.tsx# Tab chọn lớp (5A1 / 5A2) + Thanh so sánh tỷ lệ xác nhận theo lớp
│   ├── KpiSummaryCards.tsx   # 4 thẻ KPI chuẩn công thức + Chú thích ngữ nghĩa
│   ├── FilterBar.tsx         # Bộ lọc 1 chạm + Tìm kiếm tên (tùy chọn) + Ước tính Zalo ZNS 250đ
│   ├── StudentList.tsx       # Danh sách học sinh kèm Mini-log timeline & nút hành động
│   ├── ReminderDrawer.tsx    # Modal mẫu lời nhắn + AI tinh chỉnh + 3 chốt Guardrail + Nút test lỗi
│   └── ParentSlipView.tsx    # Màn hình mô phỏng góc nhìn Phụ huynh theo studentId
└── App.tsx
```

---

## 4. Mô hình dữ liệu chuẩn (`src/types/tracker.ts`)

```ts
export type SlipStatus = 'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED';

export type MessageScenario = 'REMIND_1' | 'REMIND_2' | 'THANK_YOU';
export type MessageTone = 'polite' | 'concise' | 'warm';

export interface ClassRoom {
  id: string;                 // "5A1" | "5A2"
  name: string;               // "Lớp 5A1 (Mẫu Checklist)" | "Lớp 5A2 (Sĩ số thực tế)"
  examTitle: string;          // "Kiểm tra Giữa kỳ I – Môn Toán"
  examDate: string;           // "02/12/2026"
}

export interface ReminderLogItem {
  round: number;              // 1, 2, ...
  timestamp: string;          // "03/12 09:15"
  tone: MessageTone;
  preview: string;            // 60 ký tự đầu của lời nhắn đã duyệt
}

export interface StudentSlip {
  id: string;                 // "5a1-01"
  classId: string;            // "5A1"
  studentCode: string;        // "HS001"
  studentName: string;        // Luôn gắn hậu tố giả lập, VD: "Nguyễn Minh An (Mẫu)"
  parentName: string;         // "Phụ huynh em Minh An"
  status: SlipStatus;
  scoreSummary?: string;      // Chỉ hiển thị trên phiếu kết quả, không lộ trong tin nhắc chung
  teacherNote?: string;       // Nhận xét giả lập từ phiếu gốc
  createdAt?: string;         // "02/12 08:30" (chỉ có khi status !== 'NOT_CREATED')
  confirmedAt?: string;       // "02/12 19:20"
  parentMessage?: string;     // Lời nhắn giả lập của phụ huynh
  reminderCount: number;      // 0, 1, 2...
  lastRemindedAt?: string;
  reminderLogs: ReminderLogItem[];
  daysSinceCreated?: number;  // Phục vụ gắn nhãn quá hạn > 72h / > 7 ngày (nối số liệu đề)
}

export interface GuardrailResult {
  noSensitiveScore: boolean;  // Không lộ điểm số (VD: 4.5/10, 5 điểm)
  neutralPoliteTone: boolean; // Không chứa từ tiêu cực/gây áp lực
  noRealContactOrLink: boolean; // Không chứa SĐT/Email/URL thật
  isPassed: boolean;          // True khi cả 3 chốt đều đạt
  warnings: string[];         // Danh sách lý do cụ thể để giáo viên sửa
}
```

### Quy ước dữ liệu mẫu (`mockData.ts` — Tờ rung chuẩn bị)
- **Lớp `5A1` (mặc định khi mở trang — đúng 3 học sinh):**
  1. `Nguyễn Minh An (Mẫu)` — `CREATED_PENDING` (`reminderCount: 0`, tạo lúc `02/12 08:30`) → dùng demo 4 bước MVP.
  2. `Trần Gia Bảo (Mẫu)` — `CONFIRMED` (có sẵn `parentMessage`: *"Gia đình đã xem kết quả, cảm ơn cô đã nhận xét chi tiết!"*).
  3. `Lê Thảo Chi (Mẫu)` — `NOT_CREATED` → chứng minh KPI = `50% (1/2)`, không tính vào mẫu số.
- **Lớp `5A2` (12 học sinh giả lập):**
  - Phân bổ sát số liệu giả định của đề (~48% xác nhận, ~27% chưa phản hồi lâu ngày): **5 `CONFIRMED`**, **5 `CREATED_PENDING`** (trong đó 2 phiếu đã `reminderCount: 1` và quá 72h/7 ngày để demo ngay nút `Mô phỏng nhắc lần 2`), **2 `NOT_CREATED`**.

---

## 5. Giao diện & Design Tokens (Đồng bộ *Trợ lý chấm bài*)

Tuân thủ luật ghi đè trong `AGENTS.md` (không để `web-design-guidelines` kéo về trắng-đen mặc định):
- **Nền chính:** `#F7F5EE` | **Bề mặt thẻ:** `#FFFFFF`, viền `#E6E2D6`, bo góc `12px–16px`.
- **Màu chủ đạo (Primary):** `#1F6E65` (hover `#185850`).
- **Màu trạng thái (Badges):**
  - `CONFIRMED`: nền `#ECFDF5`, chữ `#047857`
  - `CREATED_PENDING`: nền `#FFFBEB`, chữ `#B45309`
  - `NOT_CREATED`: nền `#F3F4F6`, chữ `#4B5563`
- **Màu cảnh báo Guardrail:** Đạt (`#047857` / `#ECFDF5`), Cảnh báo (`#B91C1C` / `#FEF2F2`).

---

## 6. Bộ Kiểm thử Nghiệm thu (QA Checklist v2.0 — Tờ rung thực hiện)

| ID | Kịch bản kiểm thử | Kết quả kỳ vọng |
| :--- | :--- | :--- |
| **TC-01** | Mở link Vercel trên trình duyệt ẩn danh | Mặc định mở lớp `5A1` đủ 3 trạng thái, banner mô phỏng rõ ràng, không lỗi console. |
| **TC-02** | Kiểm tra công thức KPI lớp `5A1` | Hiển thị **50%** (`1/2 phiếu đã tạo`), không tính `Lê Thảo Chi (Mẫu)` vào mẫu số. |
| **TC-03** | Luồng MVP 4 bước | Lọc `Chưa xác nhận` → mở màn Phụ huynh của `Minh An` → nhập lời nhắn → bấm Xác nhận → quay lại bảng Giáo viên thấy đổi sang `CONFIRMED`, KPI lên `100% (2/2)`, hiện đúng lời nhắn. |
| **TC-04** | Bền vững trạng thái sau F5 | Nhấn **F5** ngay sau TC-03 → trạng thái `CONFIRMED`, lời nhắn và Mini-log vẫn giữ nguyên. |
| **TC-05** | Test KPI lọc ≤ 15 giây ở lớp `5A2` | Chuyển sang `5A2` (12 HS), bấm lọc `Chưa xác nhận` → hiển thị đúng 5 phiếu trong ≤ 3 giây kèm ước tính Zalo ZNS `5 × 250đ = 1.250đ`. |
| **TC-06** | Mô phỏng nhắc lần 2 & Mini-log | Trên phiếu đã có `reminderCount: 1` ở `5A2`, bấm `Mô phỏng nhắc lần 2` → duyệt tin → xác nhận → Mini-log hiện thêm mốc lần 2, F5 vẫn còn. |
| **TC-07** | AI Guardrail & Nút test lỗi | Mở Drawer → bấm `AI tinh chỉnh lời nhắn` (3 đèn xanh) → bấm `Thử chèn lỗi để test Guardrail` → 3 chốt chuyển đỏ kèm cảnh báo cụ thể → sửa lại hết lỗi thì xanh trở lại. |
| **TC-08** | Tạo phiếu mô phỏng (`NOT_CREATED`) | Bấm `Tạo phiếu (mô phỏng)` trên học sinh `NOT_CREATED` → chuyển sang `CREATED_PENDING` và mẫu số KPI tăng thêm 1. |
| **TC-09** | Nút Reset dữ liệu mẫu | Bấm Reset → cả 2 lớp quay về đúng dữ liệu gốc, F5 lại vẫn giữ trạng thái gốc. |
| **TC-10** | Chế độ Offline (tắt mạng sau khi load) | Toàn bộ TC-02 → TC-09 chạy mượt 100%, không lỗi mạng/treo màn hình. |

---

## 7. Kịch bản Demo 45 giây (Khớp nhịp Chặng 2 & Chặng 3)

1. **Giây 0–20 (Pass 4 bước MVP trên `5A1`):** Chỉ KPI `50% (1/2)` → lọc `Chưa xác nhận` → mở màn Phụ huynh xác nhận + nhắn → quay về bảng Giáo viên & bấm **F5** chứng minh `localStorage`.
2. **Giây 20–35 (Điểm cộng 1 & 2 trên `5A2`):** Chuyển sang lớp `5A2` (12 HS) → 1 click lọc `Chưa xác nhận` (dưới 3 giây, vượt KPI ≤ 15s) → bấm `Mô phỏng nhắc lần 2` trên phiếu quá hạn, chỉ vào Mini-log tiến trình.
3. **Giây 35–45 (Điểm cộng 3 · AI Guardrail + Tung bóng Business):** Trong Drawer bấm `AI tinh chỉnh` & `Thử chèn lỗi` cho BGK thấy 3 chốt kiểm soát đầu ra → đóng Drawer, chỉ dòng ước tính **`5 phiếu × 250đ Zalo ZNS`** để chuyển mượt sang phần Business & kế hoạch 30 ngày.

---

## 8. Quy chế NDA & Khai báo S5
- Toàn bộ code phát triển sau Webinar 02/12/2026 trên repo GitHub Private; không đưa tài liệu đề thi gốc vào AI công cộng.
- Mọi công cụ AI coding, gói npm (`react`, `vite`, `tailwindcss`, `lucide-react`...) và bộ skill cộng đồng sử dụng đều phải cập nhật đầy đủ vào **Google Sheet S5** và slide cuối **Pitch Deck (S3)** trước 11:00 ngày 05/12/2026.
````

## File: src/components/FilterBar.tsx
````typescript
import { Search, X } from 'lucide-react';
import type { FilterStatus, KpiStats } from '../types/tracker';

interface FilterBarProps {
  kpi: KpiStats;
  filterStatus: FilterStatus;
  onSelectFilter: (status: FilterStatus) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function FilterBar({
  kpi,
  filterStatus,
  onSelectFilter,
  searchQuery,
  onSearchChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
      {/* Bộ lọc 1 chạm theo trạng thái — cuộn ngang mượt trên mobile */}
      <div
        className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
        role="group"
        aria-label="Lọc nhanh theo trạng thái"
      >
        <button
          type="button"
          onClick={() => onSelectFilter('ALL')}
          aria-pressed={filterStatus === 'ALL'}
          className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
            filterStatus === 'ALL'
              ? 'bg-[#1F6E65] text-white'
              : 'border border-[#E6E2D6] bg-[#F7F5EE] text-[#1F2937] hover:bg-[#EFECE2]'
          }`}
        >
          Tất cả ({kpi.total})
        </button>

        {/* Nút Chưa xác nhận đặt nổi bật để giáo viên lọc trong <= 15s */}
        <button
          type="button"
          onClick={() => onSelectFilter('CREATED_PENDING')}
          aria-pressed={filterStatus === 'CREATED_PENDING'}
          className={`inline-flex min-h-[40px] shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm cursor-pointer ${
            filterStatus === 'CREATED_PENDING'
              ? 'bg-[#1F6E65] text-white shadow-xs ring-2 ring-[#1F6E65]/25'
              : 'border border-amber-300 bg-[#FFFBEB] text-[#B45309] hover:bg-amber-100/80'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              filterStatus === 'CREATED_PENDING' ? 'bg-amber-300' : 'bg-[#B45309]'
            }`}
            aria-hidden="true"
          />
          <span>Chưa xác nhận ({kpi.createdPending})</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectFilter('CONFIRMED')}
          aria-pressed={filterStatus === 'CONFIRMED'}
          className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
            filterStatus === 'CONFIRMED'
              ? 'bg-[#1F6E65] text-white'
              : 'border border-[#E6E2D6] bg-white text-[#047857] hover:bg-[#ECFDF5]'
          }`}
        >
          Đã xác nhận ({kpi.confirmed})
        </button>

        <button
          type="button"
          onClick={() => onSelectFilter('NOT_CREATED')}
          aria-pressed={filterStatus === 'NOT_CREATED'}
          className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
            filterStatus === 'NOT_CREATED'
              ? 'bg-[#1F6E65] text-white'
              : 'border border-[#E6E2D6] bg-white text-[#4B5563] hover:bg-[#F3F4F6]'
          }`}
        >
          Chưa tạo phiếu ({kpi.notCreated})
        </button>
      </div>

      {/* Ô tìm kiếm nhanh */}
      <div className="relative w-full lg:w-72">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo tên hoặc mã học sinh..."
          aria-label="Tìm theo tên hoặc mã học sinh"
          className="min-h-[40px] w-full rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/60 py-2 pl-9 pr-9 text-sm text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/20"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#4B5563] hover:bg-gray-200/70 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
````

## File: src/components/HeaderBar.tsx
````typescript
import { useState } from 'react';
import { ClipboardCheck, RotateCcw, UserCheck, Users } from 'lucide-react';

interface HeaderBarProps {
  activeRole: 'teacher' | 'parent';
  onResetMockData: () => void;
}

export function HeaderBar({ activeRole, onResetMockData }: HeaderBarProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleConfirmReset = () => {
    onResetMockData();
    setConfirmOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6E2D6] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1F6E65] text-white shadow-xs sm:h-10 sm:w-10">
            <ClipboardCheck className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight text-[#1F2937] sm:text-lg">
              Trợ lý chấm bài
            </h1>
            <p className="text-[11px] text-[#4B5563] sm:text-xs">
              Theo dõi phản hồi phụ huynh · Chế độ mô phỏng cục bộ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:px-3 sm:py-1.5 sm:text-xs ${
              activeRole === 'teacher'
                ? 'border border-[#E6E2D6] bg-[#F7F5EE] text-[#1F6E65]'
                : 'border border-amber-200 bg-[#FFFBEB] text-[#B45309]'
            }`}
          >
            {activeRole === 'teacher' ? (
              <>
                <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Giáo viên</span>
              </>
            ) : (
              <>
                <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Mô phỏng Phụ huynh</span>
              </>
            )}
          </span>

          {confirmOpen ? (
            <div
              role="dialog"
              aria-label="Xác nhận khôi phục dữ liệu mẫu"
              className="flex items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] p-1"
            >
              <span className="hidden px-2 text-xs font-medium text-[#1F2937] sm:inline">
                Khôi phục dữ liệu mẫu?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[34px] rounded-lg bg-[#1F6E65] px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
              >
                Xác nhận reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="min-h-[34px] rounded-lg border border-[#E6E2D6] bg-white px-2.5 py-1 text-xs font-medium text-[#4B5563] transition-colors hover:bg-gray-50 cursor-pointer"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#F7F5EE] sm:min-h-[40px] sm:px-3 sm:py-2 sm:text-sm cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#1F6E65] sm:h-4 sm:w-4" aria-hidden="true" />
              <span>Reset dữ liệu mẫu</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
````

## File: src/components/KpiSummaryCards.tsx
````typescript
import { CheckCircle2, Clock, FileQuestion, Percent } from 'lucide-react';
import type { KpiStats } from '../types/tracker';

interface KpiSummaryCardsProps {
  kpi: KpiStats;
}

export function KpiSummaryCards({ kpi }: KpiSummaryCardsProps) {
  return (
    <section
      aria-label="Thống kê tổng quan"
      className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4"
    >
      {/* Thẻ 1: Tỷ lệ xác nhận */}
      <div className="rounded-2xl border border-[#1F6E65]/30 bg-white p-3 shadow-xs sm:p-4">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6E65] sm:text-xs">
            Tỷ lệ xác nhận
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F6E65]/10 text-[#1F6E65] sm:h-8 sm:w-8">
            <Percent className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 sm:mt-2">
          <span
            data-testid="kpi-confirmation-rate"
            className="text-2xl font-bold tracking-tight text-[#1F6E65] sm:text-3xl"
          >
            {kpi.confirmationRate}%
          </span>
          <span className="text-[11px] font-medium text-[#4B5563] sm:text-xs">
            {kpi.confirmed}/{kpi.createdTotal} phiếu đã tạo
          </span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#4B5563] sm:mt-2 sm:text-xs">
          Không phải tỷ lệ đã gửi hay đã đọc
        </p>
      </div>

      {/* Thẻ 2: Chờ xác nhận */}
      <div className="rounded-2xl border border-[#E6E2D6] bg-white p-3 shadow-xs sm:p-4">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#B45309] sm:text-xs">
            Chờ xác nhận
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#B45309] sm:h-8 sm:w-8">
            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
          <span
            data-testid="kpi-created-pending"
            className="text-2xl font-bold tracking-tight text-[#1F2937] sm:text-3xl"
          >
            {kpi.createdPending}
          </span>
          <span className="text-[11px] text-[#4B5563] sm:text-xs">học sinh</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#B45309] sm:mt-2 sm:text-xs">
          Đã tạo phiếu, chờ phản hồi
        </p>
      </div>

      {/* Thẻ 3: Đã xác nhận */}
      <div className="rounded-2xl border border-[#E6E2D6] bg-white p-3 shadow-xs sm:p-4">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#047857] sm:text-xs">
            Đã xác nhận
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#047857] sm:h-8 sm:w-8">
            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
          <span
            data-testid="kpi-confirmed"
            className="text-2xl font-bold tracking-tight text-[#1F2937] sm:text-3xl"
          >
            {kpi.confirmed}
          </span>
          <span className="text-[11px] text-[#4B5563] sm:text-xs">học sinh</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#047857] sm:mt-2 sm:text-xs">
          Đã xác nhận trên phiếu
        </p>
      </div>

      {/* Thẻ 4: Chưa tạo phiếu */}
      <div className="rounded-2xl border border-[#E6E2D6] bg-white p-3 shadow-xs sm:p-4">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563] sm:text-xs">
            Chưa tạo phiếu
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#4B5563] sm:h-8 sm:w-8">
            <FileQuestion className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
          <span
            data-testid="kpi-not-created"
            className="text-2xl font-bold tracking-tight text-[#1F2937] sm:text-3xl"
          >
            {kpi.notCreated}
          </span>
          <span className="text-[11px] text-[#4B5563] sm:text-xs">học sinh</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#4B5563] sm:mt-2 sm:text-xs">
          Không tính vào mẫu số KPI
        </p>
      </div>
    </section>
  );
}
````

## File: src/components/ReminderDrawer.tsx
````typescript
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  MessageSquareText,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getDefaultScenarioForSlip,
  getTemplateByScenarioAndTone,
  renderMessageTemplate,
  SCENARIO_OPTIONS,
  TONE_OPTIONS,
} from '../data/messageTemplates';
import type {
  GuardrailCheck,
  MessageTone,
  RefineFallbackReason,
  ReminderScenario,
  SlipStatus,
  StudentSlip,
} from '../types/tracker';
import {
  GUARDRAIL_DEMO_VIOLATION_TEXT,
  isGuardrailPassed,
  refineReminderMessage,
  runGuardrailCheck,
} from '../utils/aiGuardrail';

export interface LogReminderPayload {
  message: string;
  scenario: ReminderScenario;
  tone: MessageTone;
  guardrail: GuardrailCheck;
}

export interface ReminderDrawerProps {
  isOpen: boolean;
  slip: StudentSlip | null;
  examTitle: string;
  onClose: () => void;
  onLogReminder: (studentId: string, payload?: LogReminderPayload) => void;
  onNotify?: (message: string) => void;
}

interface StatusBadgeStyle {
  label: string;
  className: string;
}

const STATUS_BADGE_MAP: Record<SlipStatus, StatusBadgeStyle> = {
  CONFIRMED: {
    label: 'Đã xác nhận',
    className: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    className: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    className: 'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]',
  },
};

function getSourceBannerText(
  source: 'ai-api' | 'local-fallback',
  fallbackReason?: RefineFallbackReason,
): string {
  if (source === 'ai-api') {
    return 'Đã tinh chỉnh bằng AI — vui lòng kiểm tra lại trước khi ghi nhận.';
  }
  if (fallbackReason === 'timeout') {
    return 'Đang dùng bộ mẫu cục bộ (Offline-safe) · Tự động chuyển sau 4 giây.';
  }
  return 'Đang dùng bộ mẫu cục bộ (Offline-safe)';
}

interface GuardrailRowItem {
  key: keyof Pick<
    GuardrailCheck,
    'noSensitiveScoreExposed' | 'politeNeutralTone' | 'noRealContactInfo'
  >;
  label: string;
  passed: boolean;
}

export function ReminderDrawer({
  isOpen,
  slip,
  examTitle,
  onClose,
  onLogReminder,
  onNotify,
}: ReminderDrawerProps) {
  const titleId = useId();
  const textareaId = useId();

  const [scenario, setScenario] = useState<ReminderScenario>('REMIND_1');
  const [tone, setTone] = useState<MessageTone>('neutral');
  const [draftText, setDraftText] = useState('');
  const [variantIndex, setVariantIndex] = useState(0);
  const [isRefining, setIsRefining] = useState(false);
  const [refineMeta, setRefineMeta] = useState<{
    source: 'ai-api' | 'local-fallback';
    fallbackReason?: RefineFallbackReason;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [localSuccessNotice, setLocalSuccessNotice] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const guardrail = useMemo(() => runGuardrailCheck(draftText), [draftText]);
  const passedAllGates = isGuardrailPassed(guardrail);
  const hasContent = draftText.trim().length > 0;
  const canLogReminder = hasContent && passedAllGates && Boolean(slip);

  // Khởi tạo mẫu mặc định mỗi khi mở Drawer hoặc đổi học sinh
  useEffect(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsRefining(false);
    setRefineMeta(null);
    setCopied(false);
    setLocalSuccessNotice(null);

    if (!isOpen || !slip) {
      return;
    }

    const defaultScenario = getDefaultScenarioForSlip(slip);
    const defaultTone: MessageTone = 'neutral';
    const template = getTemplateByScenarioAndTone(defaultScenario, defaultTone);

    setScenario(defaultScenario);
    setTone(defaultTone);
    setVariantIndex(0);
    setDraftText(
      renderMessageTemplate(template.content, {
        studentName: slip.studentName,
        examTitle,
        parentName: slip.parentName,
      }),
    );
  }, [isOpen, slip, examTitle]);

  // Hỗ trợ đóng bằng phím Escape và dọn dẹp timer/request khi unmount
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen || !slip) {
    return null;
  }

  const statusBadge = STATUS_BADGE_MAP[slip.status];
  const nextReminderCount = slip.reminderCount + 1;

  const applyTemplate = (nextScenario: ReminderScenario, nextTone: MessageTone) => {
    const template = getTemplateByScenarioAndTone(nextScenario, nextTone);
    setDraftText(
      renderMessageTemplate(template.content, {
        studentName: slip.studentName,
        examTitle,
        parentName: slip.parentName,
      }),
    );
    setRefineMeta(null);
    setLocalSuccessNotice(null);
  };

  const handleSelectScenario = (nextScenario: ReminderScenario) => {
    setScenario(nextScenario);
    setVariantIndex(0);
    applyTemplate(nextScenario, tone);
  };

  const handleSelectTone = (nextTone: MessageTone) => {
    setTone(nextTone);
    setVariantIndex(0);
    applyTemplate(scenario, nextTone);
  };

  const handleResetToTemplate = () => {
    setVariantIndex(0);
    applyTemplate(scenario, tone);
  };

  const handleInsertViolationDemo = () => {
    abortControllerRef.current?.abort();
    setIsRefining(false);
    setDraftText(GUARDRAIL_DEMO_VIOLATION_TEXT);
    setRefineMeta(null);
    setLocalSuccessNotice(null);
  };

  const handleAiRefine = async () => {
    if (isRefining) {
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsRefining(true);
    setLocalSuccessNotice(null);

    const result = await refineReminderMessage({
      studentName: slip.studentName,
      examTitle,
      parentName: slip.parentName,
      scenario,
      tone,
      currentDraft: draftText,
      variantIndex,
      signal: controller.signal,
    });

    if (controller.signal.aborted) {
      return;
    }

    setDraftText(result.text);
    setVariantIndex(result.variantIndex);
    setRefineMeta({
      source: result.source,
      fallbackReason: result.fallbackReason,
    });
    setIsRefining(false);
  };

  const handleCopyText = async () => {
    if (!hasContent) {
      return;
    }
    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      // Bỏ qua lỗi quyền clipboard trong môi trường hạn chế
    }
  };

  const handleLogReminder = () => {
    if (!canLogReminder) {
      return;
    }

    const trimmedMessage = draftText.trim();
    onLogReminder(slip.id, {
      message: trimmedMessage,
      scenario,
      tone,
      guardrail,
    });

    const feedbackText =
      scenario === 'THANK_YOU' && slip.status === 'CONFIRMED'
        ? 'Đã ghi nhận mô phỏng lời cảm ơn (không gửi tin thật)'
        : `Đã ghi nhận mô phỏng nhắc lần ${nextReminderCount} (không gửi tin thật)`;

    if (onNotify) {
      onNotify(feedbackText);
      onClose();
      return;
    }

    setLocalSuccessNotice(feedbackText);
  };

  const guardrailRows: readonly GuardrailRowItem[] = [
    {
      key: 'noSensitiveScoreExposed',
      label: 'Không tự động lộ điểm số nhạy cảm',
      passed: guardrail.noSensitiveScoreExposed,
    },
    {
      key: 'politeNeutralTone',
      label: 'Giọng văn trung lập, không gây áp lực',
      passed: guardrail.politeNeutralTone,
    },
    {
      key: 'noRealContactInfo',
      label: 'Không chứa SĐT, email hoặc đường dẫn thật',
      passed: guardrail.noRealContactInfo,
    },
  ];

  const primaryActionLabel =
    scenario === 'THANK_YOU' && slip.status === 'CONFIRMED'
      ? 'Ghi nhận mô phỏng cảm ơn'
      : `Ghi nhận mô phỏng nhắc lần ${nextReminderCount}`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1F2937]/40 backdrop-blur-[1px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex h-full w-full flex-col bg-[#F7F5EE] text-[#1F2937] shadow-2xl sm:max-w-xl sm:border-l sm:border-[#E6E2D6]"
      >
        {/* Header cố định */}
        <header className="border-b border-[#E6E2D6] bg-[#FFFFFF] px-4 py-3.5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1F6E65]/10 text-[#1F6E65]">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 id={titleId} className="text-base font-semibold text-[#1F2937] sm:text-lg">
                  Soạn lời nhắn &amp; Kiểm duyệt AI
                </h2>
                <p className="mt-0.5 text-xs text-[#4B5563]">
                  Chế độ mô phỏng · Không tự động gửi tin nhắn thật. Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng khung soạn lời nhắn"
              className="rounded-xl border border-[#E6E2D6] bg-[#FFFFFF] p-2 text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Nội dung cuộn */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          {/* Thẻ thông tin học sinh */}
          <section className="rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#1F2937]">
                    {slip.studentName}
                  </span>
                  <span className="rounded-md bg-[#F7F5EE] px-2 py-0.5 text-xs font-medium text-[#4B5563]">
                    {slip.studentCode}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#4B5563]">
                  {slip.parentName} · {examTitle}
                </p>
              </div>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${statusBadge.className}`}
              >
                {statusBadge.label}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#E6E2D6]/70 pt-2.5 text-xs text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                Đã mô phỏng nhắc: <strong className="text-[#1F2937]">{slip.reminderCount}</strong> lần
              </span>
              {slip.lastRemindedAt ? (
                <span>Gần nhất: {slip.lastRemindedAt}</span>
              ) : null}
            </div>
          </section>

          {/* Kịch bản & Giọng văn */}
          <section className="space-y-3 rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
                1. Chọn kịch bản lời nhắn
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {SCENARIO_OPTIONS.map((option) => {
                  const active = scenario === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelectScenario(option.value)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#1F6E65] bg-[#1F6E65] text-[#FFFFFF]'
                          : 'border-[#E6E2D6] bg-[#F7F5EE]/60 text-[#1F2937] hover:border-[#1F6E65]/50 hover:bg-[#FFFFFF]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#E6E2D6]/70 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
                  2. Giọng văn &amp; Tinh chỉnh nhanh
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {TONE_OPTIONS.map((option) => {
                    const active = tone === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleSelectTone(option.value)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#1F6E65] bg-[#1F6E65]/10 text-[#1F6E65]'
                            : 'border-[#E6E2D6] bg-[#FFFFFF] text-[#4B5563] hover:text-[#1F2937]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={handleAiRefine}
                    disabled={isRefining}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E65] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#185850] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {isRefining ? 'Đang tinh chỉnh lời nhắn...' : 'AI tinh chỉnh lời nhắn'}
                  </button>

                  <button
                    type="button"
                    onClick={handleInsertViolationDemo}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-red-100/70 sm:w-auto cursor-pointer"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Thử chèn lỗi để test Guardrail
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetToTemplate}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937] sm:w-auto cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Khôi phục mẫu gốc
                </button>
              </div>

              {refineMeta ? (
                <p
                  aria-live="polite"
                  className="mt-2.5 rounded-lg border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-1.5 text-xs text-[#4B5563]"
                >
                  {getSourceBannerText(refineMeta.source, refineMeta.fallbackReason)}
                </p>
              ) : null}
            </div>
          </section>

          {/* Ô soạn thảo Human-in-the-loop */}
          <section className="rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={textareaId}
                className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]"
              >
                3. Nội dung lời nhắn (Giáo viên duyệt &amp; sửa trực tiếp)
              </label>
              <button
                type="button"
                onClick={handleCopyText}
                disabled={!hasContent}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E6E2D6] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937] disabled:opacity-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                    Đã sao chép
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Sao chép
                  </>
                )}
              </button>
            </div>

            <textarea
              id={textareaId}
              rows={5}
              value={draftText}
              onChange={(event) => {
                setDraftText(event.target.value);
                setLocalSuccessNotice(null);
              }}
              placeholder="Nhập hoặc chọn mẫu lời nhắn nhắc phụ huynh..."
              className="mt-2.5 w-full rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/40 p-3 text-sm leading-relaxed text-[#1F2937] outline-none transition-colors focus:border-[#1F6E65] focus:bg-[#FFFFFF]"
            />

            <div className="mt-1.5 flex items-center justify-between text-xs text-[#4B5563]">
              <span>Thử nhập "4/10", "yếu kém" hoặc SĐT để kiểm thử bộ lọc an toàn.</span>
              <span>{draftText.trim().length} ký tự</span>
            </div>
          </section>

          {/* Hộp 3 chốt kiểm duyệt */}
          <section className="rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
                  Kiểm duyệt đầu ra (3 chốt an toàn)
                </h3>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  !hasContent
                    ? 'bg-[#F3F4F6] text-[#4B5563]'
                    : passedAllGates
                      ? 'bg-[#ECFDF5] text-[#047857]'
                      : 'bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                {!hasContent
                  ? 'Chưa có nội dung'
                  : passedAllGates
                    ? 'Đạt 3/3 tiêu chí'
                    : 'Cần chỉnh sửa trước khi ghi nhận'}
              </span>
            </div>

            <ul className="mt-3 space-y-2">
              {guardrailRows.map((row) => (
                <li
                  key={row.key}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs ${
                    row.passed
                      ? 'border-[#A7F3D0] bg-[#ECFDF5]/60'
                      : 'border-[#FECACA] bg-[#FEF2F2]'
                  }`}
                >
                  {row.passed ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#047857]"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="h-4 w-4 shrink-0 text-[#B91C1C]"
                      aria-hidden="true"
                    />
                  )}
                  <span className={row.passed ? 'text-[#047857] font-medium' : 'font-semibold text-[#B91C1C]'}>
                    {row.label}
                  </span>
                </li>
              ))}
            </ul>

            {guardrail.warnings.length > 0 ? (
              <div
                aria-live="polite"
                className="mt-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]"
              >
                <p className="font-semibold">Cảnh báo chặn duyệt mù — chi tiết cần điều chỉnh:</p>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  {guardrail.warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          {localSuccessNotice ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#047857]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{localSuccessNotice}</span>
            </div>
          ) : null}
        </div>

        {/* Footer cố định (Human-in-the-loop) */}
        <footer className="border-t border-[#E6E2D6] bg-[#FFFFFF] px-4 py-3.5 sm:px-6">
          <p className="mb-2.5 text-xs text-[#4B5563]">
            Giáo viên là người duyệt cuối · Thao tác chỉ lưu lịch sử mô phỏng cục bộ trên trình duyệt.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E6E2D6] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937]"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={handleLogReminder}
              disabled={!canLogReminder}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F6E65] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#185850] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              {primaryActionLabel}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}
````

## File: src/utils/aiGuardrail.ts
````typescript
import {
  buildLocalRefinedMessage,
  SCENARIO_OPTIONS,
  TONE_OPTIONS,
} from '../data/messageTemplates';
import type {
  GuardrailCheck,
  MessageTone,
  RefineFallbackReason,
  RefineMessageResult,
  ReminderScenario,
} from '../types/tracker';

export const AI_REQUEST_TIMEOUT_MS = 4000;

interface ScorePatternSpec {
  regex: RegExp;
  label: string;
}

const SCORE_PATTERN_SPECS: readonly ScorePatternSpec[] = [
  {
    regex:
      /(?<![/\d.,])(?:10(?:[.,]0)?|[0-9](?:[.,][0-9]{1,2})?)\s*\/\s*10(?![/\d])/g,
    label: 'thang điểm /10',
  },
  {
    regex:
      /(?<![\d.,])(?:10(?:[.,]0)?|[0-9](?:[.,][0-9]{1,2})?)\s*(?:điểm|đ)(?=\s|$|[.,;:!?()])/gi,
    label: 'điểm số cụ thể',
  },
  {
    regex:
      /(?:điểm(?:\s+số)?|đạt|được)\s*[:\-]?\s*(?:10(?:[.,]0)?|[0-9](?:[.,][0-9]{1,2})?)(?:\s*(?:đ|điểm))?(?=\s|$|[.,;:!?()])/gi,
    label: 'điểm số cụ thể',
  },
];

interface PhraseRule {
  normalized: string;
  display: string;
}

const SENSITIVE_SCORE_PHRASES: readonly PhraseRule[] = [
  { normalized: 'duoi trung binh', display: 'dưới trung bình' },
  { normalized: 'diem kem', display: 'điểm kém' },
  { normalized: 'diem yeu', display: 'điểm yếu' },
  { normalized: 'diem liet', display: 'điểm liệt' },
  { normalized: 'xep loai yeu', display: 'xếp loại yếu' },
  { normalized: 'xep loai kem', display: 'xếp loại kém' },
  { normalized: 'hoc luc yeu', display: 'học lực yếu' },
  { normalized: 'hoc luc kem', display: 'học lực kém' },
  { normalized: 'chua dat chuan', display: 'chưa đạt chuẩn' },
  { normalized: 'rot mon', display: 'rớt môn' },
  { normalized: 'truot mon', display: 'trượt môn' },
];

const NEGATIVE_TONE_PHRASES: readonly PhraseRule[] = [
  { normalized: 'yeu kem', display: 'yếu kém' },
  { normalized: 'cham hieu', display: 'chậm hiểu' },
  { normalized: 'hoc kem', display: 'học kém' },
  { normalized: 'hoc dot', display: 'học dốt' },
  { normalized: 'luoi bieng', display: 'lười biếng' },
  { normalized: 'luoi hoc', display: 'lười học' },
  { normalized: 'thieu co gang', display: 'thiếu cố gắng' },
  { normalized: 'that vong', display: 'thất vọng' },
  { normalized: 'te hai', display: 'tệ hại' },
  { normalized: 'khong quan tam', display: 'không quan tâm' },
  { normalized: 'bo mac', display: 'bỏ mặc' },
  { normalized: 'thieu trach nhiem', display: 'thiếu trách nhiệm' },
  { normalized: 'phai ky ngay', display: 'phải ký ngay' },
  { normalized: 'ky ngay', display: 'ký ngay' },
  { normalized: 'xac nhan ngay lap tuc', display: 'xác nhận ngay lập tức' },
  { normalized: 'bat buoc phai', display: 'bắt buộc phải' },
  { normalized: 'canh cao', display: 'cảnh cáo' },
  { normalized: 'phe binh', display: 'phê bình' },
  { normalized: 'trach phat', display: 'trách phạt' },
  { normalized: 'qua cham tre', display: 'quá chậm trễ' },
  { normalized: 'tai sao chua', display: 'tại sao chưa' },
  { normalized: 'gap lam roi', display: 'gấp lắm rồi' },
  { normalized: 'bat buoc', display: 'bắt buộc' },
];

export const GUARDRAIL_DEMO_VIOLATION_TEXT =
  'Phụ huynh lưu ý em đạt 4.5/10, kết quả yếu kém và gia đình bắt buộc phải ký ngay hôm nay, liên hệ 0900 000 000 hoặc https://example.com/phieu-mau.';

// Kiểm tra từ đơn có dấu để tránh bắt nhầm "kèm" -> "kém" hay "yêu cầu" -> "yếu"
const ACCENTED_NEGATIVE_REGEX = /(?<!\p{L})(?:kém|yếu|lười|bắt buộc)(?!\p{L})/giu;

const VN_PHONE_REGEX =
  /(?<!\d)(?:\+?84[\s.-]?|0)(?:[35789](?:[\s.-]?\d){8}|2\d(?:[\s.-]?\d){8})(?!\d)/g;

const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;

const URL_REGEX =
  /(?:https?:\/\/[^\s]+|www\.[^\s]+|\b(?:zalo\.me|fb\.com|facebook\.com|bit\.ly|tinyurl\.com|forms\.gle|docs\.google\.com|drive\.google\.com)\/[^\s]*|\b[a-z0-9-]+\.(?:com|vn|net|org|edu\.vn|io|me|app)(?:\/[^\s]*)?)/gi;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SENSITIVE_SCORE_REGEX = new RegExp(
  `(?:^|[\\s.,;:!?()\\-/"'])(${SENSITIVE_SCORE_PHRASES.map((p) =>
    escapeRegExp(p.normalized),
  ).join('|')})(?=$|[\\s.,;:!?()\\-/"'])`,
  'g',
);

const NEGATIVE_TONE_REGEX = new RegExp(
  `(?:^|[\\s.,;:!?()\\-/"'])(${NEGATIVE_TONE_PHRASES.map((p) =>
    escapeRegExp(p.normalized),
  ).join('|')})(?=$|[\\s.,;:!?()\\-/"'])`,
  'g',
);

const NORMALIZED_DISPLAY_MAP = new Map<string, string>(
  [...SENSITIVE_SCORE_PHRASES, ...NEGATIVE_TONE_PHRASES].map((item) => [
    item.normalized,
    item.display,
  ]),
);

export function normalizeVietnamese(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function collectMatches(text: string, regex: RegExp): string[] {
  const matches = text.match(regex);
  if (!matches) {
    return [];
  }
  return Array.from(new Set(matches.map((m) => m.trim()).filter(Boolean)));
}

function collectPhraseMatches(normalizedText: string, regex: RegExp): string[] {
  const found = new Set<string>();
  regex.lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(normalizedText);
  while (match !== null) {
    const rawPhrase = match[1];
    if (rawPhrase) {
      found.add(NORMALIZED_DISPLAY_MAP.get(rawPhrase) ?? rawPhrase);
    }
    match = regex.exec(normalizedText);
  }
  return Array.from(found);
}

/**
 * Kiểm duyệt 3 chốt an toàn cho mọi nội dung tin nhắn nhắc phụ huynh:
 * 1. Không tự động lộ điểm số nhạy cảm
 * 2. Không chứa từ ngữ tiêu cực hoặc gây áp lực
 * 3. Không lọt SĐT, email hoặc URL thật
 */
export function runGuardrailCheck(text: string): GuardrailCheck {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      noSensitiveScoreExposed: true,
      politeNeutralTone: true,
      noRealContactInfo: true,
      warnings: [],
    };
  }

  const normalized = normalizeVietnamese(trimmed);
  const warnings: string[] = [];

  const scoreHits = new Set<string>();
  for (const spec of SCORE_PATTERN_SPECS) {
    for (const hit of collectMatches(trimmed, spec.regex)) {
      scoreHits.add(hit);
    }
  }
  for (const hit of collectPhraseMatches(normalized, SENSITIVE_SCORE_REGEX)) {
    scoreHits.add(hit);
  }

  const noSensitiveScoreExposed = scoreHits.size === 0;
  if (!noSensitiveScoreExposed) {
    warnings.push(
      `Phát hiện thông tin điểm số/đánh giá nhạy cảm (${Array.from(scoreHits).join(', ')}). Không nên chèn vào tin nhắc chung.`,
    );
  }

  const negativeHitsSet = new Set<string>(
    collectPhraseMatches(normalized, NEGATIVE_TONE_REGEX),
  );
  for (const hit of collectMatches(trimmed, ACCENTED_NEGATIVE_REGEX)) {
    negativeHitsSet.add(hit.toLowerCase());
  }
  const negativeHits = Array.from(negativeHitsSet);
  const politeNeutralTone = negativeHits.length === 0;
  if (!politeNeutralTone) {
    warnings.push(
      `Phát hiện từ ngữ có thể gây áp lực (${negativeHits.join(', ')}). Nên đổi sang diễn đạt trung lập, nhẹ nhàng.`,
    );
  }

  const contactHits = new Set<string>([
    ...collectMatches(trimmed, VN_PHONE_REGEX),
    ...collectMatches(trimmed, EMAIL_REGEX),
    ...collectMatches(trimmed, URL_REGEX),
  ]);
  const noRealContactInfo = contactHits.size === 0;
  if (!noRealContactInfo) {
    warnings.push(
      `Phát hiện thông tin liên hệ hoặc đường dẫn ngoài (${Array.from(contactHits).join(', ')}). Vui lòng xóa khỏi nội dung mô phỏng.`,
    );
  }

  return {
    noSensitiveScoreExposed,
    politeNeutralTone,
    noRealContactInfo,
    warnings,
  };
}

export function isGuardrailPassed(check: GuardrailCheck): boolean {
  return (
    check.noSensitiveScoreExposed &&
    check.politeNeutralTone &&
    check.noRealContactInfo
  );
}

export interface AiApiConfig {
  endpoint?: string;
  apiKey?: string;
  model?: string;
  timeoutMs?: number;
}

export interface RefineReminderParams {
  studentName: string;
  examTitle: string;
  parentName?: string;
  scenario: ReminderScenario;
  tone: MessageTone;
  currentDraft?: string;
  variantIndex?: number;
  apiConfig?: AiApiConfig;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}

function readViteEnvConfig(): AiApiConfig {
  const metaEnv = (
    import.meta as { env?: Record<string, string | undefined> }
  ).env;
  if (!metaEnv) {
    return {};
  }
  return {
    endpoint: metaEnv.VITE_AI_API_ENDPOINT,
    apiKey: metaEnv.VITE_AI_API_KEY,
    model: metaEnv.VITE_AI_API_MODEL ?? metaEnv.VITE_AI_MODEL,
  };
}

function buildLocalFallbackResult(
  params: RefineReminderParams,
  fallbackReason: RefineFallbackReason,
): RefineMessageResult {
  const local = buildLocalRefinedMessage({
    scenario: params.scenario,
    tone: params.tone,
    studentName: params.studentName,
    examTitle: params.examTitle,
    parentName: params.parentName,
    variantIndex: params.variantIndex,
  });

  return {
    text: local.text,
    guardrail: runGuardrailCheck(local.text),
    source: 'local-fallback',
    usedFallback: true,
    fallbackReason,
    variantIndex: local.nextVariantIndex,
  };
}

function extractAiText(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const record = payload as Record<string, unknown>;
  const choices = record.choices;
  if (Array.isArray(choices) && choices.length > 0) {
    const first = choices[0] as Record<string, unknown> | undefined;
    const message = first?.message as Record<string, unknown> | undefined;
    if (typeof message?.content === 'string' && message.content.trim()) {
      return message.content.trim();
    }
    if (typeof first?.text === 'string' && first.text.trim()) {
      return first.text.trim();
    }
  }

  for (const key of ['content', 'text', 'message']) {
    const candidate = record[key];
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  return null;
}

/**
 * Tinh chỉnh lời nhắn nhắc phụ huynh theo giọng văn & kịch bản.
 * Tự động fallback 100% về bộ mẫu cục bộ nếu thiếu API key, mất mạng, lỗi API hoặc quá 4000ms.
 */
export async function refineReminderMessage(
  params: RefineReminderParams,
): Promise<RefineMessageResult> {
  const envConfig = readViteEnvConfig();
  const endpoint = (params.apiConfig?.endpoint ?? envConfig.endpoint)?.trim();
  const apiKey = (params.apiConfig?.apiKey ?? envConfig.apiKey)?.trim();
  const model = (params.apiConfig?.model ?? envConfig.model)?.trim() || 'gpt-4o-mini';
  const timeoutMs = params.apiConfig?.timeoutMs ?? AI_REQUEST_TIMEOUT_MS;

  if (!endpoint || !apiKey) {
    return buildLocalFallbackResult(params, 'no-api-key');
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return buildLocalFallbackResult(params, 'offline');
  }

  const fetchFn = params.fetchImpl ?? globalThis.fetch;
  if (typeof fetchFn !== 'function') {
    return buildLocalFallbackResult(params, 'network-error');
  }

  const controller = new AbortController();
  let timedOut = false;

  const onParentAbort = () => controller.abort();
  if (params.signal) {
    if (params.signal.aborted) {
      return buildLocalFallbackResult(params, 'network-error');
    }
    params.signal.addEventListener('abort', onParentAbort, { once: true });
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const scenarioLabel =
    SCENARIO_OPTIONS.find((item) => item.value === params.scenario)?.label ??
    params.scenario;
  const toneLabel =
    TONE_OPTIONS.find((item) => item.value === params.tone)?.label ?? params.tone;
  const safeParentName =
    params.parentName?.trim() || `Phụ huynh em ${params.studentName}`;

  try {
    const response = await fetchFn(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          {
            role: 'system',
            content:
              'Bạn là trợ lý soạn lời nhắn giáo viên gửi phụ huynh bằng tiếng Việt. Quy tắc bắt buộc: (1) Không nêu điểm số cụ thể, (2) Giọng văn trung lập, lịch sự, không gây áp lực, (3) Không chèn số điện thoại, email hay URL, (4) Không dùng cụm từ "đã gửi" hoặc "đã đọc", chỉ nói phiếu kết quả đã được tạo và mời phụ huynh xác nhận.',
          },
          {
            role: 'user',
            content: `Hãy viết lại lời nhắn ngắn gọn (2-3 câu) cho kịch bản "${scenarioLabel}" với giọng văn "${toneLabel}". Học sinh: ${params.studentName}. Phụ huynh: ${safeParentName}. Đợt kiểm tra: ${params.examTitle}.${params.currentDraft?.trim() ? ` Bản nháp hiện tại: ${params.currentDraft.trim()}` : ''}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      return buildLocalFallbackResult(params, 'network-error');
    }

    const data: unknown = await response.json();
    const aiText = extractAiText(data);
    if (!aiText) {
      return buildLocalFallbackResult(params, 'invalid-response');
    }

    return {
      text: aiText,
      guardrail: runGuardrailCheck(aiText),
      source: 'ai-api',
      usedFallback: false,
      variantIndex: params.variantIndex ?? 0,
    };
  } catch (error) {
    if (timedOut || (error instanceof Error && error.name === 'AbortError')) {
      return buildLocalFallbackResult(params, 'timeout');
    }
    return buildLocalFallbackResult(params, 'network-error');
  } finally {
    clearTimeout(timeoutId);
    if (params.signal) {
      params.signal.removeEventListener('abort', onParentAbort);
    }
  }
}
````

## File: src/App.tsx
````typescript
import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { ClassComparisonBar, type WorkspaceTab } from './components/ClassComparisonBar';
import { ClassOverviewTable } from './components/ClassOverviewTable';
import { FilterBar } from './components/FilterBar';
import { HeaderBar } from './components/HeaderBar';
import { KpiSummaryCards } from './components/KpiSummaryCards';
import { ParentSlipView } from './components/ParentSlipView';
import { ReminderDrawer } from './components/ReminderDrawer';
import { StudentTable } from './components/StudentTable';
import { MOCK_CLASSES } from './data/mockData';
import { useTrackerStore } from './hooks/useTrackerStore';
import type { FilterStatus, StudentSlip } from './types/tracker';

type ActiveView = { mode: 'teacher' } | { mode: 'parent'; studentId: string };

export default function App() {
  const {
    activeClassId,
    activeClass,
    selectClass,
    classSummaries,
    kpi,
    overallKpi,
    filterStatus,
    setFilterStatus,
    searchQuery,
    setSearchQuery,
    filteredSlips,
    getSlipById,
    createMockSlip,
    confirmSlip,
    logReminder,
    resetMockData,
  } = useTrackerStore();

  const [activeView, setActiveView] = useState<ActiveView>({ mode: 'teacher' });
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('class');
  const [highlightedStudentId, setHighlightedStudentId] = useState<string | null>(null);
  const [viewingMessageSlip, setViewingMessageSlip] = useState<StudentSlip | null>(null);
  const [reminderDrawerSlipId, setReminderDrawerSlipId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!highlightedStudentId) return;
    const timer = window.setTimeout(() => {
      setHighlightedStudentId(null);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [highlightedStudentId]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!viewingMessageSlip) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setViewingMessageSlip(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewingMessageSlip]);

  const handleOpenParentView = (studentId: string) => {
    setReminderDrawerSlipId(null);
    setActiveView({ mode: 'parent', studentId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToTeacher = (highlightId?: string) => {
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    if (highlightId) {
      setHighlightedStudentId(highlightId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToClass = (classId: string, initialFilter: FilterStatus = 'ALL') => {
    selectClass(classId, initialFilter);
    setWorkspaceTab('class');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateMockSlip = (studentId: string) => {
    createMockSlip(studentId);
    setToastMessage('Đã tạo phiếu (mô phỏng) — chuyển sang Chờ xác nhận');
  };

  const handleConfirmSlip = (studentId: string, parentMessage: string) => {
    confirmSlip(studentId, parentMessage);
    setToastMessage('Đã ghi nhận xác nhận từ màn hình Phụ huynh');
  };

  const handleResetMockData = () => {
    resetMockData();
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    setHighlightedStudentId(null);
    setViewingMessageSlip(null);
    setReminderDrawerSlipId(null);
    setToastMessage('Đã khôi phục dữ liệu mẫu ban đầu cho cả 2 lớp');
  };

  const activeParentSlip =
    activeView.mode === 'parent' ? getSlipById(activeView.studentId) : undefined;

  const activeParentClassRoom = activeParentSlip
    ? MOCK_CLASSES.find((cls) => cls.id === activeParentSlip.classId) ?? activeClass
    : activeClass;

  const activeDrawerSlip = reminderDrawerSlipId
    ? getSlipById(reminderDrawerSlipId) ?? null
    : null;

  const activeDrawerClassRoom = activeDrawerSlip
    ? MOCK_CLASSES.find((cls) => cls.id === activeDrawerSlip.classId) ?? activeClass
    : activeClass;

  return (
    <div className="min-h-screen bg-[#F7F5EE] text-[#1F2937]">
      <HeaderBar
        activeRole={activeView.mode === 'parent' && activeParentSlip ? 'parent' : 'teacher'}
        onResetMockData={handleResetMockData}
      />

      <main className="mx-auto max-w-6xl px-3 py-4 sm:px-4 sm:py-6">
        {activeView.mode === 'parent' && activeParentSlip ? (
          <ParentSlipView
            classRoom={activeParentClassRoom}
            slip={activeParentSlip}
            onConfirm={handleConfirmSlip}
            onBackToTeacher={handleBackToTeacher}
          />
        ) : (
          <div className="space-y-4 sm:space-y-5">
            {/* Kiến trúc 6–20+ lớp: 2 tab cấp cao + Combobox tìm kiếm ưu tiên */}
            <ClassComparisonBar
              classSummaries={classSummaries}
              activeClassId={activeClassId}
              workspaceTab={workspaceTab}
              onChangeWorkspaceTab={setWorkspaceTab}
              onSelectClass={(classId) => selectClass(classId, 'ALL')}
            />

            {workspaceTab === 'overview' ? (
              <ClassOverviewTable
                classSummaries={classSummaries}
                overallKpi={overallKpi}
                activeClassId={activeClassId}
                onJumpToClass={handleJumpToClass}
              />
            ) : (
              <>
                {/* 4 thẻ KPI */}
                <KpiSummaryCards kpi={kpi} />

                {/* Bộ lọc 1 chạm + Tìm nhanh */}
                <FilterBar
                  kpi={kpi}
                  filterStatus={filterStatus}
                  onSelectFilter={setFilterStatus}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />

                {/* Danh sách học sinh kèm Nhật ký sổ gọn & Phân trang > 20 HS */}
                <StudentTable
                  slips={filteredSlips}
                  highlightedStudentId={highlightedStudentId}
                  onOpenParentView={handleOpenParentView}
                  onCreateMockSlip={handleCreateMockSlip}
                  onOpenReminderDrawer={(slip) => setReminderDrawerSlipId(slip.id)}
                  onViewMessage={(slip) => setViewingMessageSlip(slip)}
                  onResetFilters={() => {
                    setFilterStatus('ALL');
                    setSearchQuery('');
                  }}
                />
              </>
            )}
          </div>
        )}
      </main>

      {/* Điểm cộng 2 & 3: Drawer soạn mẫu lời nhắn + AI Guardrail + Mô phỏng nhắc lần 2 */}
      <ReminderDrawer
        isOpen={Boolean(activeDrawerSlip)}
        slip={activeDrawerSlip}
        examTitle={activeDrawerClassRoom.examTitle}
        onClose={() => setReminderDrawerSlipId(null)}
        onLogReminder={(studentId, payload) => {
          logReminder(studentId, payload);
        }}
        onNotify={(msg) => setToastMessage(msg)}
      />

      {/* Modal xem chi tiết lời nhắn phụ huynh */}
      {viewingMessageSlip ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="message-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setViewingMessageSlip(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E6E2D6] bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E6E2D6] pb-3">
              <div>
                <h3 id="message-modal-title" className="text-base font-bold text-[#1F2937]">
                  Lời nhắn của phụ huynh
                </h3>
                <p className="mt-0.5 text-xs text-[#4B5563]">
                  {viewingMessageSlip.studentName} · {viewingMessageSlip.parentName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingMessageSlip(null)}
                aria-label="Đóng hộp thoại"
                className="rounded-lg p-1.5 text-[#4B5563] hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4">
              <p className="text-sm leading-relaxed text-[#1F2937]">
                {viewingMessageSlip.parentMessage
                  ? `“${viewingMessageSlip.parentMessage}”`
                  : 'Phụ huynh đã xác nhận phiếu kết quả (không kèm lời nhắn).'}
              </p>
              {viewingMessageSlip.confirmedAt ? (
                <p className="mt-2 text-xs font-medium text-[#047857]">
                  Thời điểm xác nhận: {viewingMessageSlip.confirmedAt}
                </p>
              ) : null}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingMessageSlip(null)}
                className="min-h-[40px] rounded-xl bg-[#1F6E65] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Toast thông báo gọn */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-4 z-50 flex items-center gap-2 rounded-xl border border-[#1F6E65]/30 bg-[#1F6E65] px-4 py-2.5 text-sm font-medium text-white shadow-lg sm:left-auto sm:right-4 sm:max-w-md"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      ) : null}
    </div>
  );
}
````

## File: src/components/ParentSlipView.tsx
````typescript
import { useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  FileText,
  GraduationCap,
  MessageSquarePlus,
  PencilLine,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { QUICK_PARENT_REPLIES } from '../data/mockData';
import type { ClassRoom, StudentSlip } from '../types/tracker';

interface ParentSlipViewProps {
  classRoom: ClassRoom;
  slip: StudentSlip;
  onConfirm: (studentId: string, parentMessage: string) => void;
  onBackToTeacher: (highlightStudentId?: string) => void;
}

export function ParentSlipView({
  classRoom,
  slip,
  onConfirm,
  onBackToTeacher,
}: ParentSlipViewProps) {
  const [message, setMessage] = useState(slip.parentMessage ?? '');
  const [justConfirmed, setJustConfirmed] = useState(false);
  const [isEditingConfirmedMessage, setIsEditingConfirmedMessage] = useState(false);

  const isConfirmed = slip.status === 'CONFIRMED';

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onConfirm(slip.id, message);
    setJustConfirmed(true);
    setIsEditingConfirmedMessage(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Dải cảnh báo góc nhìn mô phỏng */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-[#FFFBEB] px-4 py-3 text-sm text-[#B45309]">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="font-medium leading-relaxed">
          Đang mô phỏng góc nhìn Phụ huynh của em{' '}
          <span className="font-bold">{slip.studentName}</span> — Chỉ dùng cho mục đích trình diễn trên cùng thiết bị.
        </p>
      </div>

      {/* Thanh quay lại */}
      <div>
        <button
          type="button"
          onClick={() => onBackToTeacher(justConfirmed ? slip.id : undefined)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#E6E2D6] bg-white px-4 py-2 text-sm font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#F7F5EE] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
          <span>Quay lại bảng Giáo viên</span>
        </button>
      </div>

      {/* Thẻ phiếu kết quả giả lập */}
      <section className="rounded-2xl border border-[#E6E2D6] bg-white p-4 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6E2D6] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1F6E65]/10 text-[#1F6E65]">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#1F6E65]">
                {classRoom.name} · Ngày {classRoom.examDate}
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-[#1F2937]">
                {classRoom.examTitle}
              </h2>
              <p className="mt-1 text-sm text-[#4B5563]">
                Học sinh: <span className="font-semibold text-[#1F2937]">{slip.studentName}</span> ({slip.studentCode})
              </p>
              <p className="text-xs text-[#4B5563]">{slip.parentName}</p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              isConfirmed
                ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
                : 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
            }`}
          >
            {isConfirmed ? 'Đã xác nhận' : 'Chờ xác nhận'}
          </span>
        </div>

        {/* Nội dung kết quả giả lập */}
        <div className="mt-4 space-y-3">
          <div className="rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
              <FileText className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
              <span>Kết quả chấm bài (Mẫu)</span>
            </div>
            <p className="mt-1.5 text-base font-bold text-[#1F6E65]">
              {slip.scoreSummary ?? '8.0/10 – Đạt yêu cầu kiến thức trọng tâm (Mẫu)'}
            </p>
          </div>

          <div className="rounded-xl border border-[#E6E2D6] bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
              Nhận xét của giáo viên (Mẫu)
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#1F2937]">
              {slip.teacherNote ??
                'Con hoàn thành đầy đủ các câu cơ bản, cần luyện thêm tốc độ tính nhẩm.'}
            </p>
            {slip.createdAt ? (
              <p className="mt-2 text-xs text-[#4B5563]">
                Phiếu tạo lúc: {slip.createdAt}
              </p>
            ) : null}
          </div>

          {slip.reminderLogs.length > 0 ? (
            <div
              data-testid="parent-teacher-messages"
              className="rounded-xl border border-[#1F6E65]/25 bg-[#F7F5EE]/70 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#1F6E65]">
                  <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Lời nhắn từ giáo viên (Mô phỏng · {slip.reminderLogs.length})</span>
                </div>
                <span className="text-[11px] text-[#4B5563]">
                  Lưu cục bộ trên thiết bị, không gửi tin thật
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {slip.reminderLogs.map((log, idx) => {
                  const isThankYou = log.scenario === 'THANK_YOU';
                  const isLatest = idx === slip.reminderLogs.length - 1;
                  return (
                    <div
                      key={`${log.round}-${idx}-${log.timestamp}`}
                      className="rounded-xl border border-[#E6E2D6] bg-white p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                              isThankYou
                                ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
                                : 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
                            }`}
                          >
                            {isThankYou ? 'Cảm ơn (mẫu)' : `Nhắc lần ${log.round}`}
                          </span>
                          {isLatest && slip.reminderLogs.length > 1 ? (
                            <span className="rounded-full bg-[#1F6E65]/10 px-2 py-0.5 text-[11px] font-semibold text-[#1F6E65]">
                              Mới nhất
                            </span>
                          ) : null}
                        </div>
                        <span className="font-mono text-[11px] text-[#4B5563]">
                          {log.timestamp}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#1F2937]">
                        {log.message || log.preview || 'Giáo viên đã ghi nhận lượt nhắc mẫu.'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        {/* Khu vực phản hồi của phụ huynh */}
        <div className="mt-6 border-t border-[#E6E2D6] pt-5">
          {isConfirmed ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-[#047857]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Đã xác nhận phiếu kết quả thành công</span>
                  </div>
                  {!isEditingConfirmedMessage ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMessage(slip.parentMessage ?? '');
                        setIsEditingConfirmedMessage(true);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#A7F3D0] bg-white px-3 py-1 text-xs font-semibold text-[#047857] transition-colors hover:bg-emerald-50 cursor-pointer"
                    >
                      <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Cập nhật lời nhắn giả lập</span>
                    </button>
                  ) : null}
                </div>
                {slip.confirmedAt ? (
                  <p className="mt-1 pl-7 text-xs">
                    Thời điểm xác nhận: {slip.confirmedAt}
                  </p>
                ) : null}
                <div className="mt-3 rounded-lg border border-[#A7F3D0]/80 bg-white/80 p-3 text-sm text-[#1F2937]">
                  <span className="block text-xs font-semibold text-[#047857]">
                    Lời nhắn đã ghi nhận:
                  </span>
                  <p className="mt-1">
                    {slip.parentMessage ?? 'Phụ huynh đã xác nhận (không kèm lời nhắn).'}
                  </p>
                </div>
              </div>

              {isEditingConfirmedMessage ? (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-3 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/50 p-4"
                >
                  <label
                    htmlFor="parent-message-edit-input"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#1F2937]"
                  >
                    <MessageSquarePlus className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
                    <span>Cập nhật lời nhắn gửi giáo viên (giả lập)</span>
                  </label>
                  <textarea
                    id="parent-message-edit-input"
                    rows={3}
                    maxLength={300}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Nhập lời nhắn cập nhật của phụ huynh..."
                    className="w-full rounded-xl border border-[#E6E2D6] bg-white px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/20"
                  />
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PARENT_REPLIES.map((reply) => (
                      <button
                        key={reply}
                        type="button"
                        onClick={() => setMessage(reply)}
                        className="rounded-xl border border-[#E6E2D6] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#1F2937] transition-colors hover:border-[#1F6E65]/50 cursor-pointer"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setIsEditingConfirmedMessage(false)}
                      className="min-h-[40px] w-full rounded-xl border border-[#E6E2D6] bg-white px-4 py-2 text-xs font-semibold text-[#4B5563] hover:bg-gray-50 sm:w-auto cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-2 text-xs font-semibold text-white hover:bg-[#185850] sm:w-auto cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Lưu cập nhật lời nhắn</span>
                    </button>
                  </div>
                </form>
              ) : null}

              <button
                type="button"
                onClick={() => onBackToTeacher(slip.id)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E65] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Quay lại bảng Giáo viên</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="parent-message-input"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#1F2937]"
                >
                  <MessageSquarePlus className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
                  <span>Lời nhắn gửi giáo viên (giả lập)</span>
                </label>
                <textarea
                  id="parent-message-input"
                  rows={3}
                  maxLength={300}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Nhập lời nhắn của phụ huynh (không bắt buộc)..."
                  className="mt-2 w-full rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/50 px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/20"
                />
                <div className="mt-1 flex justify-end text-xs text-[#4B5563]">
                  {message.length}/300 ký tự
                </div>
              </div>

              {/* Gợi ý nhanh 1 chạm */}
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5563]">
                  <Sparkles className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                  <span>Chọn nhanh câu phản hồi mẫu:</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_PARENT_REPLIES.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => setMessage(reply)}
                      className="rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-1.5 text-left text-xs font-medium text-[#1F2937] transition-colors hover:border-[#1F6E65]/50 hover:bg-[#EFECE2] cursor-pointer"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E65] px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#185850] cursor-pointer"
              >
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>Xác nhận đã xem phiếu</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
````

## File: src/components/StudentTable.tsx
````typescript
import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FilePlus2,
  FileQuestion,
  HeartHandshake,
  History,
  MessageSquareText,
} from 'lucide-react';
import type { SlipStatus, StudentSlip } from '../types/tracker';

interface StudentTableProps {
  slips: StudentSlip[];
  highlightedStudentId: string | null;
  onOpenParentView: (studentId: string) => void;
  onCreateMockSlip: (studentId: string) => void;
  onOpenReminderDrawer: (slip: StudentSlip) => void;
  onViewMessage: (slip: StudentSlip) => void;
  onResetFilters: () => void;
}

const STATUS_BADGE_MAP: Record<
  SlipStatus,
  {
    label: string;
    className: string;
    Icon: typeof CheckCircle2;
  }
> = {
  CONFIRMED: {
    label: 'Đã xác nhận',
    className: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]',
    Icon: CheckCircle2,
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
    Icon: Clock,
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    className: 'border-[#E5E7EB] bg-[#F3F4F6] text-[#4B5563]',
    Icon: FileQuestion,
  },
};

function StatusBadge({ status }: { status: SlipStatus }) {
  const config = STATUS_BADGE_MAP[status];
  const Icon = config.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${config.className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}

function OverdueBadge({ slip }: { slip: StudentSlip }) {
  if (slip.status !== 'CREATED_PENDING' || slip.daysSinceCreated === undefined) {
    return null;
  }
  if (slip.daysSinceCreated >= 7) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold text-[#B91C1C]">
        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Quá hạn &gt; 7 ngày</span>
      </span>
    );
  }
  if (slip.daysSinceCreated >= 3) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Quá hạn &gt; 72h</span>
      </span>
    );
  }
  return null;
}

interface LogEntry {
  key: string;
  label: string;
  timestamp: string;
  dotClass: string;
  textClass: string;
  preview?: string;
}

function buildLogEntries(slip: StudentSlip): LogEntry[] {
  const entries: LogEntry[] = [];

  if (slip.createdAt) {
    entries.push({
      key: 'created',
      label: 'Đã tạo phiếu',
      timestamp: slip.createdAt,
      dotClass: 'bg-[#4B5563]',
      textClass: 'text-[#4B5563]',
    });
  }

  slip.reminderLogs.forEach((log, idx) => {
    const fullOrPreview = log.message || log.preview || undefined;
    if (log.scenario === 'THANK_YOU') {
      entries.push({
        key: `thank-${idx}-${log.timestamp}`,
        label: 'Cảm ơn (mẫu)',
        timestamp: log.timestamp,
        dotClass: 'bg-[#047857]',
        textClass: 'text-[#047857]',
        preview: fullOrPreview,
      });
    } else {
      entries.push({
        key: `rem-${log.round}-${idx}-${log.timestamp}`,
        label: `Mô phỏng nhắc lần ${log.round}`,
        timestamp: log.timestamp,
        dotClass: 'bg-[#B45309]',
        textClass: 'text-[#B45309]',
        preview: fullOrPreview,
      });
    }
  });

  if (slip.confirmedAt) {
    entries.push({
      key: 'confirmed',
      label: 'PH xác nhận',
      timestamp: slip.confirmedAt,
      dotClass: 'bg-[#047857]',
      textClass: 'text-[#047857] font-semibold',
    });
  }

  return entries;
}

function CollapsibleMiniLog({ slip }: { slip: StudentSlip }) {
  const [isOpen, setIsOpen] = useState(false);

  if (slip.status === 'NOT_CREATED') {
    return null;
  }

  const entries = buildLogEntries(slip);
  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="mt-1.5">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        data-testid={`mini-log-toggle-${slip.id}`}
        className="inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border border-[#E6E2D6] bg-[#F7F5EE]/80 px-2.5 py-1 text-xs font-medium text-[#4B5563] transition-colors hover:border-[#1F6E65]/40 hover:text-[#1F2937] cursor-pointer"
      >
        <History className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
        <span>Nhật ký ({entries.length} mốc)</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div
          data-testid={`mini-log-${slip.id}`}
          className="mt-2 space-y-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/70 p-2.5 text-xs"
        >
          {entries.map((entry) => (
            <div key={entry.key} className="space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 ${entry.textClass}`}>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${entry.dotClass}`}
                    aria-hidden="true"
                  />
                  <span>{entry.label}</span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-[#4B5563]">
                  {entry.timestamp}
                </span>
              </div>
              {entry.preview ? (
                <p className="line-clamp-3 pl-3 text-[11px] leading-relaxed text-[#4B5563]/90">
                  {entry.preview}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function MessagePreview({ slip }: { slip: StudentSlip }) {
  if (slip.status === 'CONFIRMED') {
    return (
      <div className="space-y-1">
        <p className="line-clamp-2 text-sm text-[#1F2937]">
          {slip.parentMessage
            ? `“${slip.parentMessage}”`
            : 'Phụ huynh đã xác nhận (không kèm lời nhắn).'}
        </p>
        <CollapsibleMiniLog slip={slip} />
      </div>
    );
  }

  if (slip.status === 'CREATED_PENDING') {
    return (
      <div className="space-y-1">
        <p className="text-sm text-[#4B5563]">Chưa có phản hồi từ phụ huynh</p>
        <CollapsibleMiniLog slip={slip} />
      </div>
    );
  }

  return <p className="text-sm text-[#4B5563]">Chưa phát sinh phiếu kết quả</p>;
}

function getReminderButtonLabel(reminderCount: number): string {
  if (reminderCount === 0) return 'Soạn nhắc';
  if (reminderCount === 1) return 'Mô phỏng nhắc lần 2';
  return `Mô phỏng nhắc lần ${reminderCount + 1}`;
}

function SlipActions({
  slip,
  onOpenParentView,
  onCreateMockSlip,
  onOpenReminderDrawer,
  onViewMessage,
  isMobile = false,
}: {
  slip: StudentSlip;
  onOpenParentView: (studentId: string) => void;
  onCreateMockSlip: (studentId: string) => void;
  onOpenReminderDrawer: (slip: StudentSlip) => void;
  onViewMessage: (slip: StudentSlip) => void;
  isMobile?: boolean;
}) {
  if (slip.status === 'CREATED_PENDING') {
    return (
      <div
        className={
          isMobile
            ? 'flex flex-col gap-2'
            : 'flex flex-wrap items-center justify-end gap-2'
        }
      >
        <button
          type="button"
          onClick={() => onOpenParentView(slip.id)}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer ${
            isMobile ? 'w-full' : ''
          }`}
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Mở màn hình Phụ huynh</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenReminderDrawer(slip)}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            slip.reminderCount >= 1
              ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] hover:bg-amber-100/80'
              : 'border-[#E6E2D6] bg-white text-[#1F2937] hover:border-[#1F6E65]/40 hover:bg-[#F7F5EE]'
          } ${isMobile ? 'w-full' : ''}`}
        >
          <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{getReminderButtonLabel(slip.reminderCount)}</span>
        </button>
      </div>
    );
  }

  if (slip.status === 'NOT_CREATED') {
    return (
      <button
        type="button"
        onClick={() => onCreateMockSlip(slip.id)}
        className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#1F6E65] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F6E65] transition-colors hover:bg-[#1F6E65]/5 cursor-pointer ${
          isMobile ? 'w-full' : ''
        }`}
      >
        <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Tạo phiếu (mô phỏng)</span>
      </button>
    );
  }

  if (isMobile) {
    return (
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onViewMessage(slip)}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-2 text-xs font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#EFECE2] cursor-pointer"
        >
          <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
          <span>Xem lời nhắn</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenReminderDrawer(slip)}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#047857] transition-colors hover:bg-emerald-100/70 cursor-pointer"
        >
          <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Cảm ơn (mẫu)</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenParentView(slip.id)}
          className="col-span-2 inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-[#E6E2D6] bg-white px-3 py-2 text-xs font-medium text-[#4B5563] transition-colors hover:bg-gray-50 cursor-pointer"
        >
          <span>Xem / sửa phiếu</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <button
        type="button"
        onClick={() => onViewMessage(slip)}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-2 text-xs font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#EFECE2] cursor-pointer"
      >
        <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
        <span>Xem lời nhắn</span>
      </button>
      <button
        type="button"
        onClick={() => onOpenReminderDrawer(slip)}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#047857] transition-colors hover:bg-emerald-100/70 cursor-pointer"
      >
        <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Cảm ơn (mẫu)</span>
      </button>
      <button
        type="button"
        onClick={() => onOpenParentView(slip.id)}
        className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#E6E2D6] bg-white px-3 py-2 text-xs font-medium text-[#4B5563] transition-colors hover:bg-gray-50 cursor-pointer"
      >
        <span>Xem / sửa phiếu</span>
      </button>
    </div>
  );
}

const PAGE_SIZE = 20;

export function StudentTable({
  slips,
  highlightedStudentId,
  onOpenParentView,
  onCreateMockSlip,
  onOpenReminderDrawer,
  onViewMessage,
  onResetFilters,
}: StudentTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(slips.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [slips.length]);

  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleSlips =
    slips.length > PAGE_SIZE ? slips.slice(startIdx, startIdx + PAGE_SIZE) : slips;

  if (slips.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E6E2D6] bg-white px-6 py-10 text-center">
        <p className="text-sm font-medium text-[#1F2937]">
          Không có học sinh nào khớp với bộ lọc hiện tại.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-3 inline-flex min-h-[40px] items-center rounded-xl bg-[#1F6E65] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
        >
          Xem tất cả học sinh
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Dạng bảng sạch cho tablet / desktop */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white shadow-xs md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E6E2D6] bg-[#F7F5EE]/70 text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
              <th className="px-5 py-3.5">Học sinh</th>
              <th className="px-4 py-3.5">Trạng thái</th>
              <th className="px-4 py-3.5">Lời nhắn &amp; Nhật ký</th>
              <th className="px-5 py-3.5 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E2D6]">
            {visibleSlips.map((slip) => {
              const isHighlighted = slip.id === highlightedStudentId;
              return (
                <tr
                  key={slip.id}
                  data-testid={`student-row-${slip.id}`}
                  className={`transition-colors ${
                    isHighlighted ? 'animate-tlcb-highlight' : 'hover:bg-[#F7F5EE]/40'
                  }`}
                >
                  <td className="px-5 py-4 align-top">
                    <div className="font-semibold text-[#1F2937]">{slip.studentName}</div>
                    <div className="mt-0.5 text-xs text-[#4B5563]">
                      Mã: {slip.studentCode} · {slip.parentName}
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col items-start gap-1.5">
                      <StatusBadge status={slip.status} />
                      <OverdueBadge slip={slip} />
                    </div>
                  </td>
                  <td className="max-w-md px-4 py-4 align-top">
                    <MessagePreview slip={slip} />
                  </td>
                  <td className="px-5 py-4 text-right align-top">
                    <div className="inline-flex justify-end">
                      <SlipActions
                        slip={slip}
                        onOpenParentView={onOpenParentView}
                        onCreateMockSlip={onCreateMockSlip}
                        onOpenReminderDrawer={onOpenReminderDrawer}
                        onViewMessage={onViewMessage}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Dạng thẻ dọc mobile-first */}
      <div className="space-y-3 md:hidden">
        {visibleSlips.map((slip) => {
          const isHighlighted = slip.id === highlightedStudentId;
          return (
            <article
              key={slip.id}
              data-testid={`student-card-${slip.id}`}
              className={`rounded-2xl border border-[#E6E2D6] bg-white p-3.5 shadow-xs ${
                isHighlighted ? 'animate-tlcb-highlight' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-[#1F2937]">
                    {slip.studentName}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-[#4B5563]">
                    {slip.studentCode} · {slip.parentName}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <StatusBadge status={slip.status} />
                  <OverdueBadge slip={slip} />
                </div>
              </div>

              <div className="mt-2.5 rounded-xl border border-[#E6E2D6]/70 bg-[#F7F5EE]/50 p-3">
                <MessagePreview slip={slip} />
              </div>

              <div className="mt-3">
                <SlipActions
                  slip={slip}
                  onOpenParentView={onOpenParentView}
                  onCreateMockSlip={onCreateMockSlip}
                  onOpenReminderDrawer={onOpenReminderDrawer}
                  onViewMessage={onViewMessage}
                  isMobile
                />
              </div>
            </article>
          );
        })}
      </div>

      {/* Phân trang tự động bật khi lớp có > 20 học sinh */}
      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6E2D6] bg-white px-4 py-2.5 text-xs text-[#4B5563]">
          <span>
            Hiển thị {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, slips.length)} / {slips.length} học sinh
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E6E2D6] bg-[#F7F5EE] px-2.5 py-1 font-semibold text-[#1F2937] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Trước</span>
            </button>
            <span className="px-2 font-semibold text-[#1F2937]">
              Trang {safePage}/{totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E6E2D6] bg-[#F7F5EE] px-2.5 py-1 font-semibold text-[#1F2937] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Sau</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
````

## File: src/hooks/useTrackerStore.ts
````typescript
import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
  DEFAULT_MOCK_SCORE_SUMMARY,
  DEFAULT_MOCK_TEACHER_NOTE,
  INITIAL_SLIPS,
  MOCK_CLASSES,
} from '../data/mockData';
import type {
  ClassKpiSummary,
  ClassRoom,
  FilterStatus,
  KpiStats,
  MessageTone,
  ReminderLogItem,
  ReminderScenario,
  SlipStatus,
  StudentSlip,
  ZnsEstimate,
} from '../types/tracker';

export const STORAGE_KEY = 'tlcb_feedback_tracker_v1';
export const ZNS_UNIT_COST_VND = 250;

const VALID_STATUSES: ReadonlySet<SlipStatus> = new Set([
  'NOT_CREATED',
  'CREATED_PENDING',
  'CONFIRMED',
]);

/**
 * Công thức KPI cố định:
 * Tỷ lệ xác nhận = Math.round((CONFIRMED / (CREATED_PENDING + CONFIRMED)) * 100).
 * Không tính NOT_CREATED vào mẫu số; mẫu số = 0 trả về 0.
 */
export function calcConfirmationRate(createdPending: number, confirmed: number): number {
  const denom = createdPending + confirmed;
  if (denom === 0) return 0;
  return Math.round((confirmed / denom) * 100);
}

export function computeKpiForSlips(slips: readonly StudentSlip[]): KpiStats {
  let notCreated = 0;
  let createdPending = 0;
  let confirmed = 0;

  for (const slip of slips) {
    if (slip.status === 'NOT_CREATED') notCreated += 1;
    else if (slip.status === 'CREATED_PENDING') createdPending += 1;
    else if (slip.status === 'CONFIRMED') confirmed += 1;
  }

  const createdTotal = createdPending + confirmed;
  return {
    total: slips.length,
    notCreated,
    createdPending,
    confirmed,
    createdTotal,
    confirmationRate: calcConfirmationRate(createdPending, confirmed),
  };
}

function formatTimestamp(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month} ${hours}:${minutes}`;
}

function cloneInitialSlips(): StudentSlip[] {
  return INITIAL_SLIPS.map((slip) => ({
    ...slip,
    reminderLogs: slip.reminderLogs.map((log) => ({ ...log })),
  }));
}

function isValidSlip(item: unknown): item is StudentSlip {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.classId === 'string' &&
    typeof candidate.studentCode === 'string' &&
    typeof candidate.studentName === 'string' &&
    typeof candidate.parentName === 'string' &&
    typeof candidate.status === 'string' &&
    VALID_STATUSES.has(candidate.status as SlipStatus) &&
    typeof candidate.reminderCount === 'number' &&
    Array.isArray(candidate.reminderLogs)
  );
}

function hasExpectedClasses(slips: readonly StudentSlip[]): boolean {
  const classIds = new Set(slips.map((s) => s.classId));
  return MOCK_CLASSES.every((cls) => classIds.has(cls.id));
}

function loadSlipsFromStorage(): StudentSlip[] {
  if (typeof window === 'undefined') return cloneInitialSlips();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = cloneInitialSlips();
      saveSlipsToStorage(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      !Array.isArray(parsed) ||
      parsed.length !== INITIAL_SLIPS.length ||
      !parsed.every(isValidSlip) ||
      !hasExpectedClasses(parsed)
    ) {
      const fallback = cloneInitialSlips();
      saveSlipsToStorage(fallback);
      return fallback;
    }
    return parsed;
  } catch {
    return cloneInitialSlips();
  }
}

function saveSlipsToStorage(slips: StudentSlip[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slips));
  } catch {
    // Bỏ qua lỗi quota hoặc chế độ private storage bị khóa
  }
}

export interface LogReminderInput {
  message: string;
  scenario: ReminderScenario;
  tone: MessageTone;
}

export function useTrackerStore() {
  const [slips, setSlips] = useState<StudentSlip[]>(() => loadSlipsFromStorage());
  const [activeClassId, setActiveClassId] = useState<string>(MOCK_CLASSES[0].id);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectClass = useCallback((classId: string, initialFilter: FilterStatus = 'ALL') => {
    setActiveClassId(classId);
    setFilterStatus(initialFilter);
    setSearchQuery('');
  }, []);

  const createMockSlip = useCallback((studentId: string) => {
    const now = formatTimestamp();
    setSlips((prev) => {
      const next = prev.map((slip) => {
        if (slip.id !== studentId || slip.status !== 'NOT_CREATED') return slip;
        return {
          ...slip,
          status: 'CREATED_PENDING' as const,
          createdAt: slip.createdAt ?? now,
          daysSinceCreated: 0,
          scoreSummary: slip.scoreSummary ?? DEFAULT_MOCK_SCORE_SUMMARY,
          teacherNote: slip.teacherNote ?? DEFAULT_MOCK_TEACHER_NOTE,
        };
      });
      saveSlipsToStorage(next);
      return next;
    });
  }, []);

  const confirmSlip = useCallback((studentId: string, parentMessage: string) => {
    const trimmedMessage = parentMessage.trim();
    const now = formatTimestamp();
    setSlips((prev) => {
      const next = prev.map((slip) => {
        if (slip.id !== studentId) return slip;
        return {
          ...slip,
          status: 'CONFIRMED' as const,
          createdAt: slip.createdAt ?? now,
          confirmedAt: now,
          daysSinceCreated: undefined,
          parentMessage: trimmedMessage.length > 0 ? trimmedMessage : undefined,
        };
      });
      saveSlipsToStorage(next);
      return next;
    });
  }, []);

  const logReminder = useCallback((studentId: string, payload?: LogReminderInput) => {
    const now = formatTimestamp();
    const rawMsg = payload?.message.trim() ?? '';
    const preview = rawMsg.length > 60 ? `${rawMsg.slice(0, 60)}…` : rawMsg;

    setSlips((prev) => {
      const next = prev.map((slip) => {
        if (slip.id !== studentId) return slip;

        if (payload?.scenario === 'THANK_YOU' && slip.status === 'CONFIRMED') {
          const thankLog: ReminderLogItem = {
            round: 0,
            timestamp: now,
            tone: payload.tone,
            scenario: 'THANK_YOU',
            preview,
            message: rawMsg || undefined,
          };
          return {
            ...slip,
            lastRemindedAt: now,
            reminderLogs: [...slip.reminderLogs, thankLog],
          };
        }

        const nextRound = slip.reminderCount + 1;
        const reminderLog: ReminderLogItem = {
          round: nextRound,
          timestamp: now,
          tone: payload?.tone ?? 'neutral',
          scenario: payload?.scenario ?? (nextRound >= 2 ? 'REMIND_2' : 'REMIND_1'),
          preview,
          message: rawMsg || undefined,
        };

        return {
          ...slip,
          reminderCount: nextRound,
          lastRemindedAt: now,
          reminderLogs: [...slip.reminderLogs, reminderLog],
        };
      });
      saveSlipsToStorage(next);
      return next;
    });
  }, []);

  const resetMockData = useCallback(() => {
    const fresh = cloneInitialSlips();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Bỏ qua nếu không thể xóa storage
    }
    saveSlipsToStorage(fresh);
    setSlips(fresh);
    setActiveClassId(MOCK_CLASSES[0].id);
    setFilterStatus('ALL');
    setSearchQuery('');
  }, []);

  const activeClass: ClassRoom = useMemo(
    () => MOCK_CLASSES.find((cls) => cls.id === activeClassId) ?? MOCK_CLASSES[0],
    [activeClassId]
  );

  const classSummaries: ClassKpiSummary[] = useMemo(() => {
    return MOCK_CLASSES.map((classRoom) => {
      const classSlips = slips.filter((s) => s.classId === classRoom.id);
      return {
        classRoom,
        kpi: computeKpiForSlips(classSlips),
      };
    });
  }, [slips]);

  const activeClassSlips = useMemo(
    () => slips.filter((slip) => slip.classId === activeClass.id),
    [slips, activeClass.id]
  );

  const kpi: KpiStats = useMemo(
    () => computeKpiForSlips(activeClassSlips),
    [activeClassSlips]
  );

  const overallKpi: KpiStats = useMemo(
    () => computeKpiForSlips(slips),
    [slips]
  );

  const znsEstimate: ZnsEstimate = useMemo(
    () => ({
      count: kpi.createdPending,
      unitCostVnd: ZNS_UNIT_COST_VND,
      totalCostVnd: kpi.createdPending * ZNS_UNIT_COST_VND,
    }),
    [kpi.createdPending]
  );

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const filteredSlips = useMemo(() => {
    const normalizedQuery = deferredSearchQuery.trim().toLowerCase();
    return activeClassSlips.filter((slip) => {
      if (filterStatus !== 'ALL' && slip.status !== filterStatus) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        slip.studentName.toLowerCase().includes(normalizedQuery) ||
        slip.studentCode.toLowerCase().includes(normalizedQuery) ||
        slip.parentName.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [activeClassSlips, filterStatus, deferredSearchQuery]);

  const getSlipById = useCallback(
    (id: string) => slips.find((slip) => slip.id === id),
    [slips]
  );

  return {
    slips,
    activeClassId,
    activeClass,
    selectClass,
    classSummaries,
    kpi,
    overallKpi,
    znsEstimate,
    filterStatus,
    setFilterStatus,
    searchQuery,
    setSearchQuery,
    filteredSlips,
    getSlipById,
    createMockSlip,
    confirmSlip,
    logReminder,
    resetMockData,
  };
}
````

## File: src/types/tracker.ts
````typescript
/**
 * Trạng thái phiếu kết quả học sinh.
 * Khóa bất biến đúng 3 trạng thái — tuyệt đối không thêm SENT/DELIVERED/READ.
 */
export type SlipStatus = 'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED';

export type FilterStatus = 'ALL' | SlipStatus;

export type ReminderScenario = 'REMIND_1' | 'REMIND_2' | 'THANK_YOU';
export type MessageTone = 'neutral' | 'warm' | 'concise';

export interface ClassRoom {
  id: string;
  name: string;
  examTitle: string;
  examDate: string;
}

export interface ReminderLogItem {
  round: number;
  timestamp: string;
  tone: MessageTone;
  scenario?: ReminderScenario;
  preview: string;
  message?: string;
}

export interface StudentSlip {
  id: string;
  classId: string;
  studentCode: string;
  studentName: string;
  parentName: string;
  status: SlipStatus;
  scoreSummary?: string;
  teacherNote?: string;
  createdAt?: string;
  confirmedAt?: string;
  parentMessage?: string;
  reminderCount: number;
  lastRemindedAt?: string;
  reminderLogs: ReminderLogItem[];
  daysSinceCreated?: number;
}

export interface KpiStats {
  total: number;
  notCreated: number;
  createdPending: number;
  confirmed: number;
  createdTotal: number;
  confirmationRate: number;
}

export interface ClassKpiSummary {
  classRoom: ClassRoom;
  kpi: KpiStats;
}

export interface ZnsEstimate {
  count: number;
  unitCostVnd: number;
  totalCostVnd: number;
}

export interface MessageTemplate {
  id: string;
  targetStatus: ReminderScenario;
  label: string;
  tone: MessageTone;
  content: string;
}

export interface GuardrailCheck {
  noSensitiveScoreExposed: boolean;
  politeNeutralTone: boolean;
  noRealContactInfo: boolean;
  warnings: string[];
}

export type RefineFallbackReason =
  | 'no-api-key'
  | 'offline'
  | 'timeout'
  | 'network-error'
  | 'invalid-response';

export interface RefineMessageResult {
  text: string;
  guardrail: GuardrailCheck;
  source: 'ai-api' | 'local-fallback';
  usedFallback: boolean;
  fallbackReason?: RefineFallbackReason;
  variantIndex: number;
}
````

## File: src/data/mockData.ts
````typescript
import type { ClassRoom, StudentSlip } from '../types/tracker';

export const MOCK_CLASS_5A1: ClassRoom = {
  id: '5A1',
  name: 'Lớp 5A1 (Mẫu Checklist)',
  examTitle: 'Kiểm tra Giữa kỳ I – Môn Toán',
  examDate: '02/12/2026',
};

export const MOCK_CLASS_5A2: ClassRoom = {
  id: '5A2',
  name: 'Lớp 5A2 (Sĩ số thực tế)',
  examTitle: 'Kiểm tra Giữa kỳ I – Môn Toán',
  examDate: '02/12/2026',
};

export const MOCK_CLASSES: readonly ClassRoom[] = [
  MOCK_CLASS_5A1,
  MOCK_CLASS_5A2,
];

/**
 * Dữ liệu mẫu v2.0 (100% giả lập có hậu tố (Mẫu), không chứa PII thật — tổng cộng 60 học sinh):
 * - Lớp 5A1: đúng 3 học sinh chuẩn Checklist MVP (1 CREATED_PENDING, 1 CONFIRMED, 1 NOT_CREATED) -> KPI 50% (1/2)
 * - Lớp 5A2: 57 học sinh giả lập (22 CONFIRMED, 25 CREATED_PENDING gồm nhóm nhắc lần 2 quá hạn, 10 NOT_CREATED) -> KPI 47% (22/47), phục vụ test phân trang & độ trễ
 */
const BASE_SLIPS: StudentSlip[] = [
  // ==================== LỚP 5A1 (3 HS CHUẨN CHECKLIST) ====================
  {
    id: '5a1-01',
    classId: '5A1',
    studentCode: 'HS001',
    studentName: 'Nguyễn Minh An (Mẫu)',
    parentName: 'Phụ huynh em Minh An (Mẫu)',
    status: 'CREATED_PENDING',
    scoreSummary: '8.5/10 – Hoàn thành tốt phần phân số',
    teacherNote:
      'Con nắm chắc phần phân số và trình bày rõ ràng. Cần đọc kỹ hơn yêu cầu ở câu giải toán có lời văn để tránh sót đơn vị.',
    createdAt: '02/12 08:30',
    reminderCount: 0,
    reminderLogs: [],
    daysSinceCreated: 1,
  },
  {
    id: '5a1-02',
    classId: '5A1',
    studentCode: 'HS002',
    studentName: 'Trần Gia Bảo (Mẫu)',
    parentName: 'Phụ huynh em Gia Bảo (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '9.0/10 – Vận dụng tốt các phép tính',
    teacherNote:
      'Con tính toán cẩn thận, tư duy tốt ở câu vận dụng. Cô khen tinh thần tự giác học tập của con.',
    createdAt: '02/12 08:30',
    confirmedAt: '02/12 09:15',
    parentMessage: 'Gia đình đã xem kết quả, cảm ơn cô đã nhận xét chi tiết!',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a1-03',
    classId: '5A1',
    studentCode: 'HS003',
    studentName: 'Lê Thảo Chi (Mẫu)',
    parentName: 'Phụ huynh em Thảo Chi (Mẫu)',
    status: 'NOT_CREATED',
    reminderCount: 0,
    reminderLogs: [],
  },

  // ==================== LỚP 5A2 (12 HS: 5 CONFIRMED, 5 CREATED_PENDING, 2 NOT_CREATED) ====================
  {
    id: '5a2-01',
    classId: '5A2',
    studentCode: 'HS101',
    studentName: 'Phạm Đức Khang (Mẫu)',
    parentName: 'Phụ huynh em Đức Khang (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '9.5/10 – Hoàn thành xuất sắc cả phần tính toán và hình học',
    teacherNote: 'Con tập trung học tập, trình bày bài làm sạch đẹp và đúng quy trình.',
    createdAt: '02/12 08:30',
    confirmedAt: '02/12 10:05',
    parentMessage: 'Gia đình đã xem phiếu kết quả của con, cảm ơn cô nhiều!',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-02',
    classId: '5A2',
    studentCode: 'HS102',
    studentName: 'Vũ Khánh Linh (Mẫu)',
    parentName: 'Phụ huynh em Khánh Linh (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '8.5/10 – Nắm chắc kiến thức trọng tâm',
    teacherNote: 'Con làm tốt phần đổi đơn vị, cần chú ý kiểm tra lại bước đáp số.',
    createdAt: '29/11 08:30',
    confirmedAt: '30/11 19:20',
    parentMessage: 'Cảm ơn cô đã nhắc, gia đình đã cùng con rà lại phần đáp số.',
    reminderCount: 1,
    lastRemindedAt: '30/11 17:10',
    reminderLogs: [
      {
        round: 1,
        timestamp: '30/11 17:10',
        tone: 'neutral',
        scenario: 'REMIND_1',
        preview: 'Kính chào Phụ huynh em Khánh Linh (Mẫu), phiếu kết quả...',
        message:
          'Kính chào Phụ huynh em Khánh Linh (Mẫu), phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em Vũ Khánh Linh (Mẫu) đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời phụ huynh xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng em. Trân trọng cảm ơn.',
      },
    ],
  },
  {
    id: '5a2-03',
    classId: '5A2',
    studentCode: 'HS103',
    studentName: 'Đỗ Hoàng Nam (Mẫu)',
    parentName: 'Phụ huynh em Hoàng Nam (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '8.0/10 – Đạt yêu cầu cơ bản',
    teacherNote: 'Con có tiến bộ ở các phép tính hỗn số, tiếp tục phát huy.',
    createdAt: '02/12 08:35',
    confirmedAt: '02/12 14:40',
    parentMessage: 'Gia đình đã nắm thông tin học tập của con ạ.',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-04',
    classId: '5A2',
    studentCode: 'HS104',
    studentName: 'Bùi Ngọc Ánh (Mẫu)',
    parentName: 'Phụ huynh em Ngọc Ánh (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '9.0/10 – Tư duy logic tốt ở câu nâng cao',
    teacherNote: 'Bài làm cẩn thận, chữ viết rõ ràng.',
    createdAt: '02/12 08:40',
    confirmedAt: '02/12 16:15',
    parentMessage: 'Cảm ơn thầy/cô đã quan tâm đồng hành cùng con.',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-05',
    classId: '5A2',
    studentCode: 'HS105',
    studentName: 'Hoàng Tuấn Anh (Mẫu)',
    parentName: 'Phụ huynh em Tuấn Anh (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '7.5/10 – Hiểu phương pháp giải',
    teacherNote: 'Con nắm được cách làm, cần luyện thêm tốc độ tính nhẩm.',
    createdAt: '02/12 08:45',
    confirmedAt: '02/12 20:05',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-06',
    classId: '5A2',
    studentCode: 'HS106',
    studentName: 'Đặng Phương Anh (Mẫu)',
    parentName: 'Phụ huynh em Phương Anh (Mẫu)',
    status: 'CREATED_PENDING',
    scoreSummary: '7.5/10 – Cần ôn thêm bài toán tỷ số phần trăm',
    teacherNote: 'Con hoàn thành phần cơ bản, gia đình nhắc con đọc kỹ đề ở bài giải cuối.',
    createdAt: '28/11 08:30',
    reminderCount: 1,
    lastRemindedAt: '30/11 18:00',
    reminderLogs: [
      {
        round: 1,
        timestamp: '30/11 18:00',
        tone: 'neutral',
        scenario: 'REMIND_1',
        preview: 'Kính chào Phụ huynh em Phương Anh (Mẫu), phiếu kết quả...',
        message:
          'Kính chào Phụ huynh em Phương Anh (Mẫu), phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em Đặng Phương Anh (Mẫu) đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời phụ huynh xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng em. Trân trọng cảm ơn.',
      },
    ],
    daysSinceCreated: 4,
  },
  {
    id: '5a2-07',
    classId: '5A2',
    studentCode: 'HS107',
    studentName: 'Ngô Minh Châu (Mẫu)',
    parentName: 'Phụ huynh em Minh Châu (Mẫu)',
    status: 'CREATED_PENDING',
    scoreSummary: '8.0/10 – Hoàn thành tốt phần số thập phân',
    teacherNote: 'Con nắm chắc phép cộng trừ số thập phân, cần giữ tốc độ đều ở câu cuối.',
    createdAt: '24/11 08:30',
    reminderCount: 1,
    lastRemindedAt: '27/11 19:30',
    reminderLogs: [
      {
        round: 1,
        timestamp: '27/11 19:30',
        tone: 'warm',
        scenario: 'REMIND_1',
        preview: 'Cô/thầy mến chào Phụ huynh em Minh Châu (Mẫu), phiếu...',
        message:
          'Cô/thầy mến chào Phụ huynh em Minh Châu (Mẫu), phiếu nhận xét Kiểm tra Giữa kỳ I – Môn Toán của em Ngô Minh Châu (Mẫu) hiện đã sẵn sàng. Gia đình mình dành ít phút xem nội dung trao đổi và bấm xác nhận để cô/thầy yên tâm phối hợp hỗ trợ em nhé.',
      },
    ],
    daysSinceCreated: 8,
  },
  {
    id: '5a2-08',
    classId: '5A2',
    studentCode: 'HS108',
    studentName: 'Dương Quang Dũng (Mẫu)',
    parentName: 'Phụ huynh em Quang Dũng (Mẫu)',
    status: 'CREATED_PENDING',
    scoreSummary: '8.5/10 – Trình bày mạch lạc',
    teacherNote: 'Con có tiến bộ rõ rệt so với giữa tháng trước.',
    createdAt: '02/12 08:50',
    reminderCount: 0,
    reminderLogs: [],
    daysSinceCreated: 1,
  },
  {
    id: '5a2-09',
    classId: '5A2',
    studentCode: 'HS109',
    studentName: 'Lý Thùy Dương (Mẫu)',
    parentName: 'Phụ huynh em Thùy Dương (Mẫu)',
    status: 'CREATED_PENDING',
    scoreSummary: '8.0/10 – Nắm tốt công thức diện tích',
    teacherNote: 'Con làm bài chắc chắn, cần cẩn thận hơn khi đổi đơn vị mét vuông.',
    createdAt: '02/12 08:55',
    reminderCount: 0,
    reminderLogs: [],
    daysSinceCreated: 1,
  },
  {
    id: '5a2-10',
    classId: '5A2',
    studentCode: 'HS110',
    studentName: 'Trương Hải Đăng (Mẫu)',
    parentName: 'Phụ huynh em Hải Đăng (Mẫu)',
    status: 'CREATED_PENDING',
    scoreSummary: '7.0/10 – Hoàn thành các câu nhận biết',
    teacherNote: 'Gia đình đồng hành nhắc con luyện thêm dạng tìm X có hai bước tính.',
    createdAt: '01/12 09:00',
    reminderCount: 0,
    reminderLogs: [],
    daysSinceCreated: 2,
  },
  {
    id: '5a2-11',
    classId: '5A2',
    studentCode: 'HS111',
    studentName: 'Võ Hương Giang (Mẫu)',
    parentName: 'Phụ huynh em Hương Giang (Mẫu)',
    status: 'NOT_CREATED',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-12',
    classId: '5A2',
    studentCode: 'HS112',
    studentName: 'Phan Gia Hân (Mẫu)',
    parentName: 'Phụ huynh em Gia Hân (Mẫu)',
    status: 'NOT_CREATED',
    reminderCount: 0,
    reminderLogs: [],
  },
];

interface ExtraStudentSeed {
  fullName: string;
  callName: string;
}

// 45 học sinh bổ sung cho lớp 5A2 (5a2-13..5a2-57) để tổng toàn bộ dữ liệu mẫu đạt đúng 60 học sinh
const EXTRA_5A2_SEEDS: readonly ExtraStudentSeed[] = [
  { fullName: 'Đinh Trung Hiếu', callName: 'Trung Hiếu' },
  { fullName: 'Nguyễn Minh Hiếu', callName: 'Minh Hiếu' },
  { fullName: 'Trần Ngọc Hoa', callName: 'Ngọc Hoa' },
  { fullName: 'Lê Việt Hoàng', callName: 'Việt Hoàng' },
  { fullName: 'Phạm Gia Huy', callName: 'Gia Huy' },
  { fullName: 'Vũ Quỳnh Hương', callName: 'Quỳnh Hương' },
  { fullName: 'Đỗ Mạnh Hùng', callName: 'Mạnh Hùng' },
  { fullName: 'Bùi Bảo Khánh', callName: 'Bảo Khánh' },
  { fullName: 'Hoàng Minh Khôi', callName: 'Minh Khôi' },
  { fullName: 'Đặng Ngọc Khuê', callName: 'Ngọc Khuê' },
  { fullName: 'Ngô Tuấn Kiệt', callName: 'Tuấn Kiệt' },
  { fullName: 'Dương Bảo Lâm', callName: 'Bảo Lâm' },
  { fullName: 'Lý Mai Lan', callName: 'Mai Lan' },
  { fullName: 'Trương Phương Linh', callName: 'Phương Linh' },
  { fullName: 'Võ Nhật Long', callName: 'Nhật Long' },
  { fullName: 'Phan Thảo Ly', callName: 'Thảo Ly' },
  { fullName: 'Đinh Khánh Ly', callName: 'Khánh Ly' },
  { fullName: 'Nguyễn Đức Mạnh', callName: 'Đức Mạnh' },
  { fullName: 'Trần Nhật Minh', callName: 'Nhật Minh' },
  { fullName: 'Lê Trà My', callName: 'Trà My' },
  { fullName: 'Phạm Bảo Ngọc', callName: 'Bảo Ngọc' },
  { fullName: 'Vũ Thảo Ngân', callName: 'Thảo Ngân' },
  { fullName: 'Đỗ Khôi Nguyên', callName: 'Khôi Nguyên' },
  { fullName: 'Bùi Yến Nhi', callName: 'Yến Nhi' },
  { fullName: 'Hoàng Minh Nhật', callName: 'Minh Nhật' },
  { fullName: 'Đặng Tâm Như', callName: 'Tâm Như' },
  { fullName: 'Ngô Tấn Phát', callName: 'Tấn Phát' },
  { fullName: 'Dương Gia Phúc', callName: 'Gia Phúc' },
  { fullName: 'Lý Minh Quân', callName: 'Minh Quân' },
  { fullName: 'Trương Anh Quốc', callName: 'Anh Quốc' },
  { fullName: 'Võ Như Quỳnh', callName: 'Như Quỳnh' },
  { fullName: 'Phan Thanh Sơn', callName: 'Thanh Sơn' },
  { fullName: 'Đinh Minh Tâm', callName: 'Minh Tâm' },
  { fullName: 'Nguyễn Thanh Thảo', callName: 'Thanh Thảo' },
  { fullName: 'Trần Anh Thư', callName: 'Anh Thư' },
  { fullName: 'Lê Minh Thư', callName: 'Minh Thư' },
  { fullName: 'Phạm Thủy Tiên', callName: 'Thủy Tiên' },
  { fullName: 'Vũ Bảo Trâm', callName: 'Bảo Trâm' },
  { fullName: 'Đỗ Minh Trí', callName: 'Minh Trí' },
  { fullName: 'Bùi Quốc Trung', callName: 'Quốc Trung' },
  { fullName: 'Hoàng Thanh Tú', callName: 'Thanh Tú' },
  { fullName: 'Đặng Cẩm Vân', callName: 'Cẩm Vân' },
  { fullName: 'Ngô Khánh Vy', callName: 'Khánh Vy' },
  { fullName: 'Dương Thảo Vy', callName: 'Thảo Vy' },
  { fullName: 'Lý Hải Yến', callName: 'Hải Yến' },
];

const EXTRA_SCORE_SUMMARIES: readonly string[] = [
  '9.5/10 – Hoàn thành xuất sắc phần phân số và hình học',
  '8.5/10 – Nắm chắc kiến thức trọng tâm, trình bày rõ ràng',
  '8.0/10 – Đạt yêu cầu cơ bản, cần rèn thêm tốc độ tính nhẩm',
  '7.5/10 – Hiểu phương pháp giải, chú ý kiểm tra lại đơn vị đo',
  '9.0/10 – Tư duy logic tốt ở bài toán có lời văn',
];

const EXTRA_TEACHER_NOTES: readonly string[] = [
  'Con tập trung học tập, trình bày bài làm sạch đẹp và đúng thứ tự các bước.',
  'Con nắm tốt quy tắc tính toán, cần đọc kỹ đề ở câu đổi đơn vị đo để tránh nhầm.',
  'Con có tiến bộ rõ rệt so với đợt kiểm tra trước, tiếp tục duy trì thói quen soát lại bài.',
  'Con làm tốt các câu cơ bản; gia đình nhắc con ôn thêm dạng toán tìm thành phần chưa biết.',
  'Bài làm cẩn thận, chữ viết rõ ràng, vận dụng linh hoạt công thức diện tích.',
];

const EXTRA_CONFIRMED_MESSAGES: readonly (string | undefined)[] = [
  'Gia đình đã xem phiếu kết quả và sẽ nhắc con ôn thêm phần đọc kỹ đề bài.',
  'Cảm ơn cô đã nhận xét chi tiết, gia đình đã nắm được tình hình học tập của con.',
  'Phụ huynh đã xác nhận kết quả của con, cuối tuần gia đình sẽ cho con luyện thêm bài tập.',
  'Cảm ơn thầy/cô đã quan tâm đồng hành cùng con trong đợt kiểm tra vừa qua.',
  undefined,
];

function formatDemoTime(baseHour: number, offsetMinutes: number): string {
  const totalMinutes = baseHour * 60 + offsetMinutes;
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  return `02/12 ${hours}:${minutes}`;
}

function buildExtra5A2Slips(): StudentSlip[] {
  // Phân bổ 45 HS thêm: 20 CREATED_PENDING (0..19), 17 CONFIRMED (20..36), 8 NOT_CREATED (37..44)
  // Tổng lớp 5A2 = 57 HS (25 CREATED_PENDING, 22 CONFIRMED, 10 NOT_CREATED); tổng 2 lớp = 60 HS.
  return EXTRA_5A2_SEEDS.map((seed, idx) => {
    const num = idx + 13; // 5a2-13..5a2-57, HS113..HS157
    const studentName = `${seed.fullName} (Mẫu)`;
    const parentName = `Phụ huynh em ${seed.callName} (Mẫu)`;
    const base: StudentSlip = {
      id: `5a2-${String(num).padStart(2, '0')}`,
      classId: '5A2',
      studentCode: `HS${100 + num}`,
      studentName,
      parentName,
      status: 'NOT_CREATED',
      reminderCount: 0,
      reminderLogs: [],
    };

    if (idx >= 37) {
      return base;
    }

    const scoreSummary = EXTRA_SCORE_SUMMARIES[idx % EXTRA_SCORE_SUMMARIES.length];
    const teacherNote = EXTRA_TEACHER_NOTES[idx % EXTRA_TEACHER_NOTES.length];
    const createdAt = formatDemoTime(8, 30 + (idx % 40));

    if (idx < 20) {
      const hasFirstReminder = idx % 3 === 0; // 7 phiếu đã nhắc lần 1
      const daysSinceCreated = hasFirstReminder ? (idx % 2 === 0 ? 4 : 8) : 1 + (idx % 2);
      const reminderMessage = `Kính chào ${parentName}, phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em ${studentName} đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời phụ huynh xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng em. Trân trọng cảm ơn.`;

      return {
        ...base,
        status: 'CREATED_PENDING',
        scoreSummary,
        teacherNote,
        createdAt: hasFirstReminder ? '28/11 08:30' : createdAt,
        daysSinceCreated,
        reminderCount: hasFirstReminder ? 1 : 0,
        lastRemindedAt: hasFirstReminder ? '30/11 18:15' : undefined,
        reminderLogs: hasFirstReminder
          ? [
              {
                round: 1,
                timestamp: '30/11 18:15',
                tone: 'neutral',
                scenario: 'REMIND_1',
                preview: `${reminderMessage.slice(0, 60)}…`,
                message: reminderMessage,
              },
            ]
          : [],
      };
    }

    // idx 20..36 -> 17 CONFIRMED
    const confirmedAt = formatDemoTime(10, 10 + ((idx - 20) * 11) % 120);
    const parentMessage = EXTRA_CONFIRMED_MESSAGES[(idx - 20) % EXTRA_CONFIRMED_MESSAGES.length];
    return {
      ...base,
      status: 'CONFIRMED',
      scoreSummary,
      teacherNote,
      createdAt,
      confirmedAt,
      parentMessage,
    };
  });
}

export const INITIAL_SLIPS: StudentSlip[] = [
  ...BASE_SLIPS,
  ...buildExtra5A2Slips(),
];

export const DEFAULT_MOCK_SCORE_SUMMARY = '8.0/10 – Đạt yêu cầu kiến thức trọng tâm (Mẫu)';
export const DEFAULT_MOCK_TEACHER_NOTE =
  'Con hoàn thành đầy đủ các câu cơ bản, cần luyện thêm tốc độ tính nhẩm.';

export const QUICK_PARENT_REPLIES: readonly string[] = [
  'Gia đình đã xem kết quả và sẽ nhắc con ôn thêm phần giải toán có lời văn.',
  'Cảm ơn cô đã nhận xét chi tiết, gia đình đã nắm được tình hình học tập của con.',
  'Gia đình đã xác nhận phiếu kết quả của con, chúc cô nhiều sức khỏe!',
];
````
