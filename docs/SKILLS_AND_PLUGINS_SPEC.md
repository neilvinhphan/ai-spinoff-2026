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