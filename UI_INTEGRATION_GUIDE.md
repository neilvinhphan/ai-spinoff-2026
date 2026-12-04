# UI_INTEGRATION_GUIDE.md — Tài liệu Bàn giao Kỹ thuật Tích hợp UI

Tài liệu này được quét trực tiếp từ mã nguồn thực tế trong workspace `ai-spinoff-2026` nhằm phục vụ việc tích hợp toàn bộ giao diện và tính năng đã nâng cấp tại `edumanage/src/tracker/` vào **dự án chính (bản gốc `src/`)**.

---

## 1. Tổng quan & Thay đổi so với bản gốc

### 1.1. Mục tiêu nâng cấp giao diện & luồng nghiệp vụ
- **Định hướng Anti-bloat (80% trọng tâm Phản hồi Phụ huynh):** Bỏ hoàn toàn các phân hệ ERP nặng nề (Admin, phân quyền, thời khóa biểu, thống kê toàn trường), tập trung toàn lực vào vòng khép kín **Phiếu chấm bài → Gửi cho phụ huynh → Theo dõi phản hồi → Nhắc lại lần 2 → Trao đổi 2 chiều**.
- **2 góc nhìn đồng bộ thời gian thực (qua `localStorage`):**
  1. **Giáo viên (`TEACHER`):** Sidebar siêu gọn 4 mục (*Theo dõi Phản hồi*, *Phiếu chấm bài & Gửi đi*, *Hộp thư Phụ huynh*, *Học sinh trong lớp*), 5 thẻ KPI bấm lọc trực tiếp, biểu đồ cột Recharts 3 đợt, Checkbox gửi nhắc lại hàng loạt lần 2, Ngăn kéo chi tiết (Slide-over Drawer) và Trợ lý AI cục bộ gợi ý lời nhắn.
  2. **Phụ huynh (`PARENT`):** Bố cục Master–Detail 2 cột thoáng mắt, thanh tìm kiếm học sinh tức thì (hỗ trợ có dấu & không dấu), nút **"Xác nhận Đã xem"** và khung phản hồi 2 chiều (mọi thao tác cập nhật ngược ngay sang màn hình Giáo viên).

### 1.2. Kết quả kiểm tra Git (`git status --short`)
Chạy `git status --short` tại thư mục gốc cho kết quả duy nhất:
```text
?? edumanage/
```
- **File đã chỉnh sửa ở dự án gốc (`src/`):** **0 file** (toàn bộ 18 file trong `src/` của dự án gốc còn nguyên vẹn 100%).
- **File đã xóa / thay thế ở dự án gốc:** **0 file**.
- **Danh sách file thêm mới thuộc bản nâng cấp UI hiện hành (18 file active được `tsconfig.app.json` biên dịch):**
  - **Cấu hình & Entrypoint (5 file):**
    - `edumanage/package.json`
    - `edumanage/index.html`
    - `edumanage/tsconfig.app.json`
    - `edumanage/src/index.css`
    - `edumanage/src/App.tsx` (kèm `edumanage/src/main.tsx`)
  - **Core Types, Seed Data & Store (3 file):**
    - `edumanage/src/tracker/types.ts`
    - `edumanage/src/tracker/seedTracker.ts`
    - `edumanage/src/tracker/TrackerContext.tsx`
  - **Layout & Shared Components (3 file):**
    - `edumanage/src/tracker/components/TrackerShell.tsx`
    - `edumanage/src/tracker/components/SlipDetailDrawer.tsx`
    - `edumanage/src/tracker/components/TrackerToast.tsx`
  - **Màn hình chức năng / Pages (5 file):**
    - `edumanage/src/tracker/pages/FeedbackTrackerPage.tsx`
    - `edumanage/src/tracker/pages/GradingSlipsPage.tsx`
    - `edumanage/src/tracker/pages/ParentInboxPage.tsx`
    - `edumanage/src/tracker/pages/ClassStudentsPage.tsx`
    - `edumanage/src/tracker/pages/ParentPortalPage.tsx`
  - **Utilities (2 file):**
    - `edumanage/src/tracker/utils/statusMeta.ts`
    - `edumanage/src/tracker/utils/localAiSuggestion.ts`

*(Lưu ý: Trong `edumanage/src/components/`, `edumanage/src/data/`, `edumanage/src/store/`, `edumanage/src/types/` còn tồn tại các file cũ của phiên bản EduManage trước đó nhưng đã được loại trừ khỏi `tsconfig.app.json` — **KHÔNG** copy các thư mục cũ đó sang dự án chính, chỉ lấy từ `edumanage/src/tracker/`).*

---

## 2. Hệ thống thiết kế (Design System) & Dependencies

### 2.1. So sánh `package.json` & Gói cần cài thêm vào dự án chính

| Gói (Package) | Dự án gốc (`package.json`) | Bản nâng cấp (`edumanage/package.json`) | Hành động khi tích hợp |
|---|---|---|---|
| `react` | `^19.3.1` | `^19.3.1` | Đã có sẵn — giữ nguyên |
| `react-dom` | `^19.3.1` | `^19.3.1` | Đã có sẵn — giữ nguyên |
| `lucide-react` | `^1.86.0` | `^1.86.0` | Đã có sẵn — giữ nguyên |
| `tailwindcss` | `^4.3.5` | `^4.3.5` | Đã có sẵn — giữ nguyên |
| `@tailwindcss/vite` | `^4.3.5` | `^4.3.5` | Đã có sẵn — giữ nguyên |
| `vite` | `^8.4.1` | `^8.4.1` | Đã có sẵn — giữ nguyên |
| `typescript` | `^5.9.3` | `^5.9.3` | Đã có sẵn — giữ nguyên |
| **`recharts`** | *(Chưa có)* | **`^2.15.3`** | **Bắt buộc cài thêm:** `npm install recharts@^2.15.3 --legacy-peer-deps` |

### 2.2. Font chữ cần nhúng vào `index.html`
Thêm vào `<head>` của `index.html` tại dự án chính:
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap"
  rel="stylesheet"
/>
```

### 2.3. Cấu hình giao diện cốt lõi trong `edumanage/src/index.css`
Dự án sử dụng **Tailwind CSS v4** (`@import "tailwindcss";` + `@theme`, không cần file `tailwind.config.js`).

- **Design Tokens (`@theme`):**
  - `--font-sans`: `"Be Vietnam Pro", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
  - `--color-edu-primary`: `#2563EB` | `--color-edu-primary-hover`: `#1D4ED8`
  - `--color-edu-secondary`: `#0F172A`
  - `--color-edu-bg`: `#F8FAFC` | `--color-edu-surface`: `#FFFFFF` | `--color-edu-border`: `#E2E8F0`
  - `--color-edu-success`: `#16A34A` | `--color-edu-warning`: `#F59E0B` | `--color-edu-danger`: `#EF4444`
  - `--color-edu-text`: `#1E293B` | `--color-edu-muted`: `#64748B`
- **Quy tắc chống lỗi font tiếng Việt (`@layer base`):**
  - Ép `font-family: "Be Vietnam Pro", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;` cho toàn bộ `html`, `body`, `button`, `input`, `select`, `textarea`, `option`, `.recharts-wrapper`, `.recharts-text` kèm `line-height: 1.5; text-rendering: optimizeLegibility;`.
  - Bật `font-variant-numeric: tabular-nums` mặc định cho `table` và `.tabular-nums`.
  - Focus ring chuẩn tiếp cận (`:focus-visible { outline: 2px solid #2563EB; outline-offset: 2px; }`).
- **Các class tiện ích tùy chỉnh cần mang sang:**
  - `.edu-card` (nền trắng `#FFFFFF`, viền `1px solid #E2E8F0`, bo góc `10px`, bóng `0 1px 2px 0 rgb(15 23 42 / 0.04)`).
  - `.edu-card-interactive` (nâng `-2px` và tăng viền `#CBD5E1` khi hover).
  - `.edu-btn-primary`, `.edu-btn-secondary`, `.edu-btn-danger` (có hiệu ứng nhấn `active:scale-[0.985]` và trạng thái `:disabled`).
  - `.edu-input` (focus ring `0 0 0 3px rgb(37 99 235 / 0.12)`).
  - Animation layer: `@keyframes eduPageEnter` (`.edu-page-enter`, `180ms`), `@keyframes eduModalEnter` (`.edu-modal-enter`, `160ms`), hỗ trợ `@media (prefers-reduced-motion: reduce)`.

---

## 3. Danh sách toàn bộ Màn hình, Component & Tương tác hiện có

### 3.1. Layout & Shared Components (`edumanage/src/tracker/components/`)

1. **`TrackerShell.tsx`** (`edumanage/src/tracker/components/TrackerShell.tsx`)
   - **Sidebar Giáo viên (4 mục cố định):** Desktop cố định `248px`, Tablet thu gọn icon rail `72px`, Mobile dạng Drawer trượt. Tự ẩn hoàn toàn khi chuyển sang góc nhìn Phụ huynh.
     1. `Theo dõi Phản hồi` (`tracker`)
     2. `Phiếu chấm bài & Gửi đi` (`slips`) — hiển thị badge số phiếu `NOT_SENT`.
     3. `Hộp thư Phụ huynh` (`inbox`) — hiển thị badge đỏ số phiếu `NEEDS_ACTION`.
     4. `Học sinh trong lớp` (`students`)
   - **Topbar:**
     - Tiêu đề trang & mô tả ngữ cảnh hiện tại.
     - **Role Switcher 2 góc nhìn:** `Giáo viên` (`#0F172A`) ↔ `Phụ huynh` (`#2563EB`). Bấm chuyển đổi tức thì `state.role` và hiện Toast thông báo.
     - Bộ chọn nhanh phụ huynh (`<select>`) xuất hiện trên Topbar khi đang ở góc nhìn `PARENT`.
     - Nút **Reset mẫu** gọi `resetDemoData()` khôi phục lại 32 học sinh & 3 đợt phiếu.

2. **`SlipDetailDrawer.tsx`** (`edumanage/src/tracker/components/SlipDetailDrawer.tsx`)
   - Slide-over Drawer rộng `max-w-xl` mở đè bên phải mà không rời bảng hiện tại (hỗ trợ nhấn `Escape` hoặc click nền mờ để đóng).
   - Hiển thị: Thông tin học sinh + mã HS + badge trạng thái + tên/SĐT phụ huynh; thẻ tóm tắt phiếu chấm (tên đợt, điểm `tabular-nums`, *Điểm mạnh*, *Cần lưu ý*); nút **Đánh dấu "Đã giải quyết"** (`markSlipResolved`); lịch sử tin nhắn 2 chiều + số lần đã nhắc.
   - **Trợ lý AI cục bộ gợi ý lời nhắn:** Bấm nút *"Gợi ý lời nhắn (AI cục bộ)"* mở panel hiển thị nhãn minh bạch và 3 nút chọn giọng điệu (*Nhắc nhẹ xem phiếu* | *Khen & động viên* | *Trả lời & hẹn trao đổi*) → điền vào `<textarea>` để giáo viên tự chỉnh sửa → bấm *"Xác nhận & Gửi lời nhắn"* (`sendTeacherMessage`).

3. **`TrackerToast.tsx`** (`edumanage/src/tracker/components/TrackerToast.tsx`)
   - Toast nổi góc dưới bên phải (`aria-live="polite"`), tối đa 4 thông báo chồng nhau, tự đóng sau `4.2s` hoặc bấm `X`, thanh màu trái theo 3 loại `success` (`#16A34A`), `warning` (`#F59E0B`), `info` (`#2563EB`).

### 3.2. Các màn hình chức năng (`edumanage/src/tracker/pages/`)

1. **Trang chủ Theo dõi Phản hồi — `FeedbackTrackerPage.tsx`**
   - **Bộ chọn đợt phiếu:** Lọc theo từng đợt trong 3 đợt chấm bài hoặc `Tất cả 3 đợt phiếu`.
   - **Biểu đồ Recharts gọn (`BarChart`):** So sánh số lượng *Đã phản hồi* (`#16A34A`) và *Chưa phản hồi* (`#F59E0B`) qua 3 đợt có Tooltip tương tác.
   - **5 thẻ KPI trạng thái (click để lọc bảng ngay bên dưới):**
     - `Tổng phiếu đã gửi` (`ALL_SENT` + tỷ lệ phản hồi %)
     - `Đã phản hồi / Xong` (`REPLIED` + `RESOLVED`)
     - `Đã xem (chưa trả lời)` (`VIEWED_NO_REPLY`)
     - `Chưa xem / Quá hạn` (`UNVIEWED_OVERDUE`)
     - `Cần GV xử lý` (`NEEDS_ACTION`)
   - **Bảng theo dõi thông minh:** Ô tìm kiếm (tên/mã HS/tên PH/tên phiếu), nút chọn nhanh *"Chọn nhóm chưa xem / chưa trả lời"*, Checkbox từng dòng & chọn tất cả, bấm tên học sinh mở ngay `SlipDetailDrawer`.
   - **Thao tác hàng loạt "Gửi nhắc lại lần 2":** Khi tích chọn ≥ 1 dòng, nút xanh *"Gửi nhắc lại lần 2 (N)"* xuất hiện → mở Modal xem trước danh sách người nhận, ô soạn mẫu lời nhắn hỗ trợ biến `{phu_huynh}`, `{hoc_sinh}`, `{diem}` → bấm *"Xác nhận gửi nhắc"* gọi `sendBatchReminder()` tăng `reminderCount`, cập nhật `lastUpdatedAt` và ghi log tin nhắn nhắc.

2. **Phiếu chấm bài & Gửi đi — `GradingSlipsPage.tsx`**
   - Bộ lọc đợt phiếu + 3 tab lọc (*Tất cả (32)* | *Chưa gửi* | *Đã phát hành*).
   - Nút hàng loạt **"Gửi tất cả phiếu chưa gửi (N)"** gọi `sendSlipsToParents(notSentIds)`.
   - Lưới thẻ phiếu hiển thị tên HS, phụ huynh, điểm số, tóm tắt nhận xét, badge trạng thái, nút **Xem** (mở `SlipDetailDrawer`) và nút **Gửi PH** cho từng phiếu `NOT_SENT`.

3. **Hộp thư Phụ huynh 2 chiều — `ParentInboxPage.tsx`**
   - Cột trái: Ô tìm kiếm, 3 bộ lọc (*Tất cả* | *Cần xử lý* | *Đã phản hồi*), tự động ưu tiên sắp xếp `NEEDS_ACTION` lên đầu danh sách.
   - Cột phải: Header đính kèm ngữ cảnh điểm số (`Tên HS: X.X/10`), tên đợt kiểm tra, SĐT phụ huynh, nút **Đã giải quyết**, luồng tin nhắn 2 chiều, nút **Gợi ý lời nhắn** (AI cục bộ) và khung gửi tin nhắn.

4. **Học sinh trong lớp — `ClassStudentsPage.tsx`**
   - Bảng 32 học sinh lớp `10A1` có ô tìm kiếm, hiển thị Mã HS, Họ tên, Phụ huynh & SĐT, ĐTB 3 đợt (`tabular-nums`), 3 badge lịch sử trạng thái phản hồi (`Đ1`, `Đ2`, `Đ3` — bấm vào từng badge mở đúng `SlipDetailDrawer` của đợt đó) và nút **Mở phiếu mới**.

5. **Góc nhìn Phụ huynh 2 chiều — `ParentPortalPage.tsx`**
   - **Thanh tìm kiếm học sinh tức thì:** Hỗ trợ gõ **có dấu và không dấu** (`normalizeVi`) theo tên HS, mã HS (`HS01`–`HS32`), tên phụ huynh hoặc SĐT, thả dropdown kết quả để đổi nhanh sang học sinh đó.
   - **Header thông tin con tinh giản:** Hiển thị tên con, lớp, giáo viên và 3 chỉ số (*Điểm TB | Phiếu nhận xét | Chưa xem*).
   - **Bố cục Master–Detail 2 cột:** Cột trái liệt kê các đợt nhận xét của con; cột phải tập trung hiển thị **1 phiếu đang chọn** gồm điểm số, nút **"Xác nhận Đã xem"** (`parentMarkViewed` — đổi ngay trạng thái từ `UNVIEWED_OVERDUE` → `VIEWED_NO_REPLY` trên màn hình Giáo viên), 2 mục *Điểm mạnh* & *Gợi ý hỗ trợ*, luồng chat 2 chiều, 3 nút trả lời nhanh ngắn gọn (*Đã nắm thông tin*, *Xin thêm bài tập*, *Hẹn trao đổi thêm*) và ô gửi tin nhắn (`sendParentMessage`).

---

## 4. Cấu trúc Dữ liệu (Types / State / LocalStorage)

### 4.1. Các Interface & Type chính (`edumanage/src/tracker/types.ts`)
- `ViewRole`: `'TEACHER' | 'PARENT'`
- `TeacherNavId`: `'tracker' | 'slips' | 'inbox' | 'students'`
- `SlipFeedbackStatus`: `'RESOLVED' | 'REPLIED' | 'VIEWED_NO_REPLY' | 'UNVIEWED_OVERDUE' | 'NEEDS_ACTION' | 'NOT_SENT'`
- `KpiFilterId`: `'ALL_SENT' | 'REPLIED' | 'VIEWED_NO_REPLY' | 'UNVIEWED_OVERDUE' | 'NEEDS_ACTION'`
- `ClassStudent`: `{ id, code, fullName, gender, parentName, parentRelation, parentPhone }`
- `AssessmentRound`: `{ id, title, subject, createdAt, maxScore }`
- `TrackerMessage`: `{ id, sender: 'TEACHER' | 'PARENT' | 'SYSTEM', senderName, content, sentAt }`
- `FeedbackSlip`: `{ id, roundId, studentId, score, teacherSummary, strengths, improvementNote, status, sentAt?, viewedAt?, lastUpdatedAt, reminderCount, messages: TrackerMessage[] }`
- `TrackerState`: `{ schemaVersion: 1, className, teacherName, role, activeParentStudentId, students, rounds, slips }`

### 4.2. Quản lý State & `localStorage` (`edumanage/src/tracker/TrackerContext.tsx`)
- Sử dụng **React Context (`TrackerProvider` / `useTracker()`)** làm Single Source of Truth.
- **Key `localStorage`:** `pft_pro_store_v1` (tự động đọc khi khởi tạo và ghi đồng bộ qua `useEffect` mỗi khi `state` thay đổi).
- **Các action chính:** `setRole`, `setActiveParentStudent`, `sendBatchReminder`, `sendSlipsToParents`, `markSlipResolved`, `sendTeacherMessage`, `parentMarkViewed`, `sendParentMessage`, `resetDemoData`, `pushToast`, `dismissToast`.

### 4.3. Ranh giới Mock/Seed Data và Dữ liệu thật của dự án chính
- **Đang dùng dữ liệu mẫu (Mock/Seed):** Toàn bộ file `edumanage/src/tracker/seedTracker.ts` sinh cứng 1 lớp `10A1` (32 học sinh, 32 phụ huynh, 3 đợt phiếu Toán học = 96 phiếu).
- **Điểm cần nối vào dự án chính:**
  - Thay `seedTracker.ts` bằng nguồn dữ liệu/hook hiện có của dự án gốc (`src/hooks/useTrackerStore.ts` và `src/data/mockData.ts`).
  - Thay `localAiSuggestion.ts` bằng API Proxy `/api/refine-message.ts` + bộ kiểm duyệt `src/utils/aiGuardrail.ts` và `src/data/messageTemplates.ts` của dự án gốc (giữ `localAiSuggestion.ts` làm fallback offline).

---

## 5. Bản đồ tích hợp vào Dự án chính (Integration Plan)

### 5.1. Thứ tự ghép code an toàn (4 bước)
1. **Bước 1 — Cài gói & Cập nhật Style nền:**
   - Tại thư mục gốc, chạy: `npm install recharts@^2.15.3 --legacy-peer-deps`.
   - Thêm thẻ `<link>` tải font `Be Vietnam Pro` vào `index.html` gốc.
   - Bổ sung các utility class `.edu-card`, `.edu-btn-*`, `.edu-input`, `@keyframes eduPageEnter/eduModalEnter` và rule ép font `Be Vietnam Pro` vào `src/index.css` (giữ lại `@keyframes tlcb-highlight` của bản gốc).
2. **Bước 2 — Ghép Types & Adapter dữ liệu:**
   - Chưa ghi đè trực tiếp `src/types/tracker.ts` hay `src/hooks/useTrackerStore.ts` của bản gốc.
   - Tạo lớp **Adapter** ánh xạ từ `StudentSlip` (bản gốc) sang giao diện mới (xem bảng mapping ở mục 5.2) hoặc nâng cấp `useTrackerStore.ts` theo quyết định nghiệp vụ.
3. **Bước 3 — Copy Components & Pages vào `src/tracker/`:**
   - Copy nguyên thư mục `edumanage/src/tracker/components/`, `pages/`, `utils/` sang `src/tracker/`.
   - Chỉnh đường dẫn import về Store/Adapter của dự án chính.
4. **Bước 4 — Gắn vào `src/App.tsx` & Kiểm tra build:**
   - Thay layout trong `src/App.tsx` bằng `TrackerShell`, nối `SlipDetailDrawer` và 5 màn hình.
   - Chạy `npm run typecheck && npm run build` và test đủ luồng F5.

### 5.2. Cảnh báo các điểm dễ xung đột (Conflict Risks — BẮT BUỘC ĐỌC)

| Hạng mục | Dự án gốc (`src/` + `AGENTS.md`) | Bản nâng cấp (`edumanage/src/tracker/`) | Rủi ro & Cách xử lý |
|---|---|---|---|
| **Quy tắc 3 trạng thái (Hard Invariant)** | Khóa cứng **đúng 3 trạng thái**: `NOT_CREATED`, `CREATED_PENDING`, `CONFIRMED`. Cấm gọi là "Đã gửi" / "Đã đọc". | Dùng **6 trạng thái**: `NOT_SENT`, `UNVIEWED_OVERDUE`, `VIEWED_NO_REPLY`, `NEEDS_ACTION`, `REPLIED`, `RESOLVED`. | **Xung đột nghiệp vụ cao nhất.** Nếu dự án chính bắt buộc giữ luật `AGENTS.md` Đề 08, phải map: `NOT_SENT` → `NOT_CREATED`; `UNVIEWED_OVERDUE / VIEWED_NO_REPLY / NEEDS_ACTION` → `CREATED_PENDING` (kèm cờ phụ `overdue`/`hasParentQuestion`); `REPLIED / RESOLVED` → `CONFIRMED`, và đổi nhãn UI sang *"Đã tạo phiếu / Chưa xác nhận / Đã xác nhận"*. |
| **Công thức KPI** | `CONFIRMED / (CREATED_PENDING + CONFIRMED) * 100` (không tính `NOT_CREATED`). | `replied / sentSlips.length * 100` (không tính `NOT_SENT`). | Hai công thức tương đương mẫu số nếu map `NOT_SENT` ↔ `NOT_CREATED`. Cần kiểm tra trường hợp mẫu số = 0 trả về `0%`. |
| **Bảng màu thương hiệu** | Nền `#F7F5EE`, Primary `#1F6E65`, Viền `#E6E2D6`. | Nền `#F8FAFC`, Primary `#2563EB`, Secondary `#0F172A`, Viền `#E2E8F0`. | Chỉ cần thống nhất 1 bảng màu trong `src/index.css` (hoặc thay token `#2563EB` → `#1F6E65`, `#F8FAFC` → `#F7F5EE` nếu giữ nhận diện *Trợ lý chấm bài*). |
| **Key `localStorage` & Sync 2 tab** | `tlcb_feedback_tracker_v2` + đồng bộ 2 tab qua `BroadcastChannel`. | `pft_pro_store_v1` (chưa gắn `BroadcastChannel`). | Khi tích hợp, giữ key `tlcb_feedback_tracker_v2` và cơ chế `BroadcastChannel` của bản gốc để F5 & mở 2 tab cùng đồng bộ. |
| **Trùng tên file `tracker.ts`** | `src/types/tracker.ts` (`StudentSlip`, `GradingBatch`). | `edumanage/src/tracker/types.ts` (`FeedbackSlip`, `AssessmentRound`). | Không copy đè trực tiếp; đặt ở 2 namespace rõ ràng trong giai đoạn chuyển đổi rồi hợp nhất type sau. |
| **AI Proxy & Guardrail** | Có `api/refine-message.ts` (Gemini server proxy) + `src/utils/aiGuardrail.ts` (3 chốt an toàn). | `localAiSuggestion.ts` thuần cục bộ (không gọi API, không check 3 chốt Guardrail). | Giữ lại `GuardrailPanel` + `api/refine-message.ts` của bản gốc và gắn vào phần *"Gợi ý lời nhắn"* của `SlipDetailDrawer` & `ParentInboxPage`. |

---

## 6. Checklist kiểm thử sau khi tích hợp

- [ ] **Build & Typecheck sạch:** Chạy `npm run typecheck && npm run build` tại thư mục gốc đạt 0 lỗi TypeScript và 0 lỗi Vite.
- [ ] **Font chữ tiếng Việt chuẩn:** Kiểm tra dấu tiếng Việt (`Ê`, `Ấ`, `Ộ`, `Ự`) trên Sidebar, bảng dữ liệu, `<select>`, `<input>`, Drawer và nhãn biểu đồ Recharts không bị lệch font hay cắt dấu.
- [ ] **Chuyển vai trò 2 chiều mượt:** Bấm `Giáo viên` ↔ `Phụ huynh` trên Topbar không crash; Sidebar tự ẩn khi sang Phụ huynh và hiện lại 4 mục khi về Giáo viên.
- [ ] **Lọc KPI khớp 100% số liệu bảng:** Bấm lần lượt từng thẻ trong 5 thẻ KPI (*Tổng phiếu đã gửi*, *Đã phản hồi*, *Đã xem*, *Chưa xem*, *Cần GV xử lý*), số dòng hiển thị trong bảng khớp chính xác con số trên thẻ KPI.
- [ ] **Gửi nhắc lại lần 2 hàng loạt:** Chọn ≥ 2 phụ huynh bằng Checkbox → mở Modal xem trước → xác nhận gửi → cột *Số lần nhắc* tăng thêm `1`, lịch sử tin nhắn trong `SlipDetailDrawer` có bản ghi mới và Toast hiện thành công.
- [ ] **Slide-over Drawer & AI gợi ý lời nhắn:** Bấm tên học sinh mở Drawer → bấm *"Gợi ý lời nhắn"* → chọn 1 mẫu → chỉnh sửa và gửi → tin nhắn xuất hiện ngay lập tức; bấm *"Đã giải quyết"* đổi badge sang xanh `#16A34A`.
- [ ] **Đồng bộ ngược từ Phụ huynh sang Giáo viên:** Sang góc nhìn Phụ huynh → dùng thanh tìm kiếm gõ không dấu (VD: `khang` hoặc `HS02`) chọn học sinh → bấm **"Xác nhận Đã xem"** và gửi 1 câu hỏi → chuyển về góc nhìn Giáo viên kiểm tra thẻ KPI, bảng theo dõi và badge đỏ trên *Hộp thư Phụ huynh* cập nhật tức thì.
- [ ] **Phát hành phiếu mới:** Vào *Phiếu chấm bài & Gửi đi* → lọc *Chưa gửi* → bấm gửi 1 phiếu hoặc gửi hàng loạt → phiếu xuất hiện ngay ở *Theo dõi Phản hồi* và góc nhìn Phụ huynh.
- [ ] **Bền trạng thái qua F5 & Reset mẫu:** Nhấn `F5` tải lại trang giữ nguyên toàn bộ tin nhắn, số lần nhắc và trạng thái đã thao tác; bấm nút **Reset mẫu** khôi phục sạch về dữ liệu ban đầu.
- [ ] **Responsive Desktop & Mobile:** Kiểm tra ở `1280px` (Sidebar `248px` + bảng không vỡ bố cục), Tablet `768px` (icon rail `72px`) và Mobile `390px` (Mobile Drawer mở/đóng mượt, giao diện Phụ huynh xếp dọc dễ đọc, không tràn ngang).
