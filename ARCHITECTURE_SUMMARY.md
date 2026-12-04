# ARCHITECTURE_SUMMARY.md — Đánh giá Kiến trúc & UI/UX Dự án gốc (`parent-feedback-tracker`)

Bản tổng hợp được quét trực tiếp từ mã nguồn thực tế tại thư mục gốc `ai-spinoff-2026` (không chỉnh sửa code, không tự suy diễn).

---

## 1. Tech Stack & Dependencies

- **Dependencies (`package.json`):**
  - `react`: `^19.3.1`
  - `react-dom`: `^19.3.1`
  - `lucide-react`: `^1.86.0`
- **DevDependencies (`package.json`):**
  - `vite`: `^8.4.1`, `@vitejs/plugin-react`: `^6.3.1`
  - `tailwindcss`: `^4.3.5`, `@tailwindcss/vite`: `^4.3.5`
  - `typescript`: `^5.9.3`, `@types/react`: `^19.3.3`, `@types/react-dom`: `^19.3.0`
- **Font chữ (`index.html` & `src/index.css`):**
  - `index.html` **không** nhúng Google Fonts ngoài.
  - Dùng system font stack trong `src/index.css`: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif`.

---

## 2. File Tree & Component Map

```text
api/
└── refine-message.ts          (177 dòng) — Vercel Serverless Proxy không trạng thái gọi Gemini API bằng process.env.GEMINI_API_KEY (timeout 3.5s)

src/
├── main.tsx                   (9 dòng)   — Entrypoint mount React <App />
├── App.tsx                    (335 dòng) — Điều phối toàn bộ SPA: Teacher/Parent view, đồng bộ URL query, Modal xem lời nhắn, Toast
├── index.css                  (25 dòng)  — Tailwind v4, font hệ thống, màu nền #F7F5EE và animation .animate-tlcb-highlight
├── vite-env.d.ts              (1 dòng)   — Vite client types
├── types/
│   └── tracker.ts             (106 dòng) — Khóa type SlipStatus (3 trạng thái), StudentSlip, KpiStats, GuardrailCheck, RefineMessageResult
├── data/
│   ├── mockData.ts            (501 dòng) — Dữ liệu mẫu 2 lớp, các đợt chấm (MOCK_BATCHES) và danh sách phiếu ban đầu (INITIAL_SLIPS)
│   └── messageTemplates.ts    (207 dòng) — Bộ mẫu lời nhắn cục bộ theo 3 kịch bản (REMIND_1/REMIND_2/THANK_YOU) × 3 giọng văn
├── hooks/
│   └── useTrackerStore.ts     (642 dòng) — Store chính: localStorage v2, BroadcastChannel sync 2 tab, công thức KPI, ZNS estimate, lọc & tìm kiếm
├── utils/
│   └── aiGuardrail.ts         (388 dòng) — Bộ kiểm duyệt 3 chốt an toàn (lộ điểm, giọng tiêu cực, SĐT/Email/URL) + client gọi /api/refine-message kèm fallback cục bộ
└── components/
    ├── HeaderBar.tsx          (87 dòng)  — Header sticky, badge vai trò hiện tại, nút Reset dữ liệu mẫu kèm hộp thoại xác nhận nội tuyến
    ├── ClassComparisonBar.tsx (354 dòng) — Thanh kiến trúc 3 tầng (Lớp → Đợt chấm → Tab), thanh tiến trình 4 bước, dropdown chọn lớp xếp ưu tiên
    ├── ClassOverviewTable.tsx (283 dòng) — Bảng tổng quan toàn bộ các lớp & KPI gộp, bấm nhảy thẳng tới lớp/đợt cần xử lý
    ├── KpiSummaryCards.tsx    (108 dòng) — 4 thẻ KPI: Tỷ lệ xác nhận, Chờ xác nhận, Đã xác nhận, Chưa tạo phiếu
    ├── FilterBar.tsx          (181 dòng) — Bộ lọc 1 chạm (Tất cả / Chưa xác nhận / Quá hạn >72h / Đã xác nhận / Chưa tạo phiếu), ô tìm kiếm và dải ước tính tiết kiệm ZNS/thời gian
    ├── StudentTable.tsx       (564 dòng) — Danh sách học sinh (table desktop + card mobile), phân trang >20 HS, nhật ký nhắc sổ gọn, link mở tab Phụ huynh song song
    ├── ReminderDrawer.tsx     (555 dòng) — Slide-over Drawer soạn lời nhắn nhắc lần 1/2 hoặc cảm ơn, tinh chỉnh AI + hiển thị GuardrailPanel + copy/log nhắc
    ├── GuardrailPanel.tsx     (124 dòng) — Hiển thị kết quả 3 chốt kiểm duyệt an toàn và cảnh báo chi tiết
    └── ParentSlipView.tsx     (389 dòng) — Màn hình mô phỏng Phụ huynh: xem phiếu kết quả, nhập lời nhắn tùy chọn và bấm Xác nhận
```

---

## 3. Data Model, State & AI

- **Interface chính (`src/types/tracker.ts`):**
  - `SlipStatus = 'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED'` (khóa cứng đúng 3 trạng thái).
  - `FilterStatus = 'ALL' | SlipStatus | 'OVERDUE_72H'`.
  - `StudentSlip`: `id, classId, batchId, studentCode, studentName, parentName, status, scoreSummary?, teacherNote?, createdAt?, confirmedAt?, parentMessage?, reminderCount, lastRemindedAt?, reminderLogs: ReminderLogItem[], daysSinceCreated?`.
  - `KpiStats`, `ClassKpiSummary`, `OperationalImpact` (ước tính ZNS 250đ/tin & phút tiết kiệm), `GuardrailCheck`, `RefineMessageResult`.
- **Lưu trữ `localStorage` (`src/hooks/useTrackerStore.ts`):**
  - Lưu dưới key `tlcb_feedback_tracker_v2` với schema `{ schemaVersion: 2, slips: StudentSlip[] }`, có runtime validation (`parsePersistedSlips`) tự fallback về `INITIAL_SLIPS` nếu dữ liệu hỏng.
  - Khi bấm **Reset dữ liệu mẫu**, xóa cả key cũ `tlcb_feedback_tracker_v1` lẫn `tlcb_feedback_tracker_v2`.
- **Chuyển & đồng bộ 2 vai Giáo viên – Phụ huynh:**
  - Trong 1 tab: chuyển state `activeView` (`teacher` ↔ `parent`) đồng thời đồng bộ URL query (`?class=...&batch=...&tab=...&view=parent&student=...`) bằng `window.history.replaceState` để F5 giữ nguyên ngữ cảnh.
  - Giữa 2 tab song song: `StudentTable` cung cấp link mở tab Phụ huynh song song (`buildParallelParentUrl`); `useTrackerStore` đồng bộ 2 chiều tức thì qua `BroadcastChannel('tlcb_feedback_sync_v2')` kết hợp lắng nghe sự kiện `window.storage`.
- **Cơ chế AI / Guardrail / Fallback:**
  - Client gọi `POST /api/refine-message` (timeout client `4000ms`, timeout server `3500ms`) dùng `process.env.GEMINI_API_KEY` (mặc định `gemini-2.5-flash`, không lộ key ra `VITE_*`).
  - Mọi trường hợp thiếu key (`503`), offline, timeout hoặc lỗi mạng đều tự động fallback về `buildLocalRefinedMessage` trong `src/data/messageTemplates.ts`.
  - Cả kết quả AI lẫn văn bản giáo viên tự gõ đều đi qua 3 chốt kiểm duyệt trong `src/utils/aiGuardrail.ts`: (1) không lộ điểm/xếp loại nhạy cảm, (2) giọng văn trung lập không tiêu cực/ép buộc, (3) không chứa SĐT/Email/URL.

---

## 4. UI/UX Architecture & Flow

- **Màn hình mặc định ở `/`:** Chế độ **Giáo viên**, tab `class` (lớp đầu tiên trong `MOCK_CLASSES`, đợt chấm đầu tiên trong `MOCK_BATCHES`), không có Sidebar trái.
- **Bố cục tổng thể (`max-w-6xl`, đơn cột tập trung):**
  1. `HeaderBar` (sticky top): nhận diện *Trợ lý chấm bài*, nhãn vai trò hiện tại, nút Reset dữ liệu mẫu có xác nhận 2 bước.
  2. `ClassComparisonBar`: chuyển 2 tab (*Lớp hiện tại* / *Tổng quan các lớp*), thanh tiến trình 4 bước nối luồng app gốc (*Đề bài → Chấm bài → Kết quả → Phản hồi phụ huynh*), dropdown chọn lớp có tìm kiếm và chọn đợt chấm.
  3. `KpiSummaryCards` (lưới 2 cột mobile / 4 cột desktop) → `FilterBar` (chip lọc 1 chạm + dải ước tính ZNS/thời gian) → `StudentTable` (bảng desktop, thẻ dọc mobile, phân trang khi >20 HS, nhật ký nhắc sổ gọn).
  4. `ReminderDrawer` (slide-over phải), Modal xem chi tiết lời nhắn phụ huynh (`Escape` để đóng) và Toast góc dưới.
  5. `ParentSlipView`: màn hình mô phỏng riêng cho từng phiếu học sinh (`?view=parent&student=...`), xác nhận xong quay lại màn Giáo viên sẽ tự highlight dòng học sinh trong 2 giây (`.animate-tlcb-highlight`).
- **Bảng màu chính:** Nền `#F7F5EE`, Card `#FFFFFF`, Viền `#E6E2D6`, Primary `#1F6E65` (hover `#185850`), chữ `#1F2937` / `#4B5563`; Badge: `CONFIRMED` (`#ECFDF5`/`#047857`), `CREATED_PENDING` (`#FFFBEB`/`#B45309`), `NOT_CREATED` (`#F3F4F6`/`#4B5563`).
- **Transition đang dùng:** `transition-colors` trên nút/hàng, `scrollTo({ top: 0, behavior: 'smooth' })`, và `@keyframes tlcb-highlight` (2s ease-out highlight xanh ngọc khi quay lại từ màn Phụ huynh).
- **Cách nối với luồng app gốc (v1.15.x):** Thanh tiến trình 4 bước trong `ClassComparisonBar.tsx` hiển thị 3 bước trước đã hoàn thành (`Đề bài`, `Chấm bài`, `Kết quả` — `WORKFLOW_COMPLETED_STEPS`) và bước hiện tại là *Theo dõi phản hồi phụ huynh*, khớp ngữ nghĩa nối tiếp từ luồng chấm bài (trong comment `App.tsx` dòng 231 ghi `v1.15.9`).

---

## 5. Đối chiếu Checklist Đề 08

| Tiêu chí Đề 08 | Trạng thái | Bằng chứng thực tế trong code |
|---|---|---|
| **Đúng 3 trạng thái chuẩn** (`NOT_CREATED`, `CREATED_PENDING`, `CONFIRMED`) | ✅ | Khóa union type trong `src/types/tracker.ts` và validate trong `useTrackerStore.ts` (`VALID_STATUSES`). |
| **KPI loại trừ `NOT_CREATED`** (mẫu số = 0 → `0%`) | ✅ | `calcConfirmationRate` trong `useTrackerStore.ts` dòng 72–76: `denom = createdPending + confirmed; if (denom === 0) return 0`. |
| **Không dùng nhãn "Đã gửi / Đã đọc"** | ✅ | Quét toàn bộ `src/components/*.tsx`: cụm "đã gửi/đã đọc" chỉ xuất hiện trong câu phủ định bắt buộc (*"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"*). |
| **Lọc `Chưa xác nhận` ≤ 15 giây** | ✅ | `FilterBar.tsx` có chip lọc 1 chạm ngay trên đầu bảng + lọc `OVERDUE_72H` + `useDeferredValue` tìm kiếm không giật. |
| **F5 bền vững (state + ngữ cảnh URL)** | ✅ | Lưu `localStorage` (`tlcb_feedback_tracker_v2`) + đồng bộ query URL (`class`, `batch`, `tab`, `view`, `student`) trong `App.tsx`. |
| **Nút Reset dữ liệu mẫu** | ✅ | Có trong `HeaderBar.tsx` kèm bước xác nhận; xóa cả `v1` cũ và `v2`, reset URL và broadcast sang tab khác. |
| **3 điểm cộng** (đa lớp/đợt, nhắc lần 2, ước tính ZNS & thời gian) | ✅ | Đầy đủ trong `ClassComparisonBar`, `ClassOverviewTable`, `ReminderDrawer` (`REMIND_1/REMIND_2/THANK_YOU` + `reminderLogs`), `operationalImpact` (`ZNS_UNIT_COST_VND = 250`). |
| **AI có kiểm duyệt Guardrail + Fallback offline** | ✅ | `api/refine-message.ts` (server-only key, timeout 3.5s) + `src/utils/aiGuardrail.ts` (3 chốt regex tiếng Việt + fallback về `messageTemplates.ts`). |

---

## 6. Build Status & Ghi chú

- **Trạng thái typecheck / build tại thời điểm kiểm tra:**
  - Chạy `npm run typecheck` ở thư mục gốc trả về `'tsc' is not recognized` do **thư mục gốc hiện chưa cài `node_modules/`** (`Test-Path node_modules\vite\bin\vite.js` là `False`). Do yêu cầu không sửa code/cài thêm, chưa thể xác nhận trực tiếp kết quả `tsc`/`vite build` trên thư mục gốc trong phiên kiểm tra này.
- **Tình trạng Responsive Mobile:**
  - Đã thiết kế mobile-first rõ ràng trong code: `HeaderBar` co giãn padding/font (`sm:`), `KpiSummaryCards` lưới `grid-cols-2 lg:grid-cols-4`, `StudentTable` tách giao diện riêng cho mobile/desktop, các nút giữ vùng chạm tối thiểu `min-h-[38px]`–`min-h-[40px]`.
- **Các giới hạn hiện tại của bản gốc:**
  - Chưa có biểu đồ trực quan (không cài `recharts`, chỉ hiển thị KPI số và thanh so sánh HTML/CSS).
  - Chưa có thao tác chọn hàng loạt (Checkbox) để nhắc nhiều phụ huynh cùng lúc — hiện thao tác nhắc từng học sinh qua `ReminderDrawer`.
  - Chưa có hộp thư hội thoại 2 chiều nhiều lượt (chỉ lưu 1 `parentMessage` mới nhất khi xác nhận và mảng `reminderLogs` một chiều từ giáo viên).
  - Chưa nhúng font web riêng (`Be Vietnam Pro`), phụ thuộc font hệ thống của từng OS.
