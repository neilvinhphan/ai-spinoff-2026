# Tổng hợp Kiến trúc & UI/UX · Parent Feedback Tracker (Đề 08)

Tài liệu đối chiếu nhanh kiến trúc kỹ thuật, luồng giao diện và checklist Đề 08 dựa trên trạng thái codebase hiện tại.

---

## 1. Tech Stack & Dependencies

- **Runtime & Build (`package.json`):**
  - `dependencies`:
    - `react`: `^19.3.1`
    - `react-dom`: `^19.3.1`
    - `lucide-react`: `^1.86.0`
  - `devDependencies`:
    - `vite`: `^8.4.1`
    - `@vitejs/plugin-react`: `^6.3.1`
    - `typescript`: `^5.9.3`
    - `@types/react`: `^19.3.3`
    - `@types/react-dom`: `^19.3.0`
    - `tailwindcss`: `^4.3.5`
    - `@tailwindcss/vite`: `^4.3.5`
  - **Scripts:** `dev` (`vite`), `build` (`tsc -b && vite build`), `typecheck` (`tsc --noEmit`), `preview` (`vite preview`).
- **Font chữ (`index.html` & `src/index.css`):**
  - Google Fonts **`Be Vietnam Pro`** (`wght@400;500;600;700`), fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
- **Serverless & Routing (`vercel.json`):**
  - Rewrite SPA `/((?!api/|assets/|src/|node_modules/|@|.*\\..*).*)` → `/index.html`, giữ nguyên route `/api/*` cho Vercel Serverless Functions.

---

## 2. File Tree & Component Map

Tổng cộng **22 file** trong `api/` và `src/` (**6.761 dòng** theo `wc -l`):

```text
api/
└── refine-message.ts                  (206 dòng)  Vercel Serverless AI Proxy (POST /api/refine-message) gọi Gemini REST API bằng GEMINI_API_KEY phía server.

src/
├── main.tsx                           (10 dòng)   Điểm khởi chạy React StrictMode, mount <App /> và nạp index.css.
├── index.css                          (209 dòng)  Tailwind v4, font Be Vietnam Pro, toàn bộ keyframes/animation và prefers-reduced-motion.
├── vite-env.d.ts                      (1 dòng)    Type reference cho Vite client.
├── App.tsx                            (738 dòng)  Điều phối chính: chuyển view Giáo viên/Phụ huynh/Tổng quan, Chia đôi 2 vai, sync URL query, modal xem lời nhắn & toast.
├── types/
│   └── tracker.ts                     (122 dòng)  Định nghĩa toàn bộ union types và interfaces nghiệp vụ (SlipStatus, StudentSlip, KpiStats, GuardrailCheck, RefineMessageResult...).
├── data/
│   ├── mockData.ts                    (523 dòng)  Dữ liệu giả lập 2 lớp (5A1: 2 đợt × 3 HS; 5A2: 1 đợt × 36 HS) và 3 câu trả lời nhanh của phụ huynh.
│   └── messageTemplates.ts            (221 dòng)  Bộ mẫu 3 kịch bản × 3 giọng văn + biến thể tinh chỉnh cục bộ offline-safe.
├── hooks/
│   └── useTrackerStore.ts             (701 dòng)  Store tập trung: state phiếu, công thức KPI, ZNS & thời gian tiết kiệm, localStorage v2, đồng bộ liên tab BroadcastChannel + storage event.
├── utils/
│   ├── aiGuardrail.ts                 (435 dòng)  Kiểm duyệt 3 chốt real-time (điểm số, giọng văn, PII/URL) và hàm gọi /api/refine-message kèm auto-fallback cục bộ.
│   └── scoreUtils.ts                  (27 dòng)   Tách điểm thang 10 từ scoreSummary và chọn màu badge điểm cho màn Kết quả / Modal 3A.
└── components/
    ├── HeaderBar.tsx                  (163 dòng)  Dải giả lập siêu mảnh + nút Đặt lại mẫu (xác nhận 2 bước inline) và Header 56px (logo, Chia đôi 2 vai, ví, vai trò).
    ├── FocusedSidebar.tsx             (461 dòng)  Sidebar 248px tự morph giữa chế độ tập trung (Tổng quan + cây Lớp/Đợt) và 7 mục app gốc + Mobile Drawer trượt trái.
    ├── FilterBar.tsx                  (174 dòng)  Thẻ KPI % + progress bar, pill lọc 1 chạm (gồm Quá hạn > 72h), ô tìm kiếm và dòng chú thích KPI 11px.
    ├── StudentTable.tsx               (560 dòng)  Danh sách HS theo hàng/card, SmoothMiniLog xổ gọn, nút thao tác nhanh theo trạng thái, phân trang 20 HS/trang và dải ZNS chân bảng.
    ├── ReminderDrawer.tsx             (606 dòng)  Drawer trượt phải soạn lời nhắn (kịch bản × giọng văn), ghi chú AI, AI Trace Badge, trình soạn thảo và nút lưu lời nhắc/phản hồi.
    ├── GuardrailPanel.tsx             (145 dòng)  Hộp "Kiểm tra nội dung" hiển thị trạng thái 3 chốt an toàn, danh sách cảnh báo và link "Thử mẫu lỗi".
    ├── ParentSlipView.tsx             (463 dòng)  Màn hình góc nhìn Phụ huynh (toàn trang hoặc cột phải 390px khi Chia đôi 2 vai), lịch sử lời nhắn GV, xác nhận & sửa lời nhắn có chống xóa nhầm.
    ├── ClassOverviewTable.tsx         (316 dòng)  Bảng tổng quan nhiều lớp (4 thẻ chỉ số + tìm kiếm + sắp xếp ưu tiên lớp tỷ lệ thấp/nhiều chờ + nhảy nhanh vào lớp).
    ├── Step3ResultsView.tsx           (254 dòng)  Màn Kết quả chấm bài (/?step=results): tóm tắt phổ điểm và lưới thẻ điểm HS nối sang Modal 3A, Nhận xét và Phản hồi PH.
    ├── StudentDetailModal3A.tsx       (205 dòng)  Modal chi tiết bài chấm từng HS: xem điểm/nhận xét, tạo phiếu & copy nội dung Zalo, chuyển sang Phản hồi PH.
    └── Branch3BCommentsView.tsx       (221 dòng)  Màn Nhận xét bài làm (/?step=comments): ước tính chi phí Teacher X, danh sách thẻ nhận xét, tạo phiếu và copy Zalo.
```

---

## 3. Data Model, State & AI

- **Interfaces chính (`src/types/tracker.ts`):**
  - `SlipStatus`: `'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED'` (khóa cứng đúng 3 trạng thái).
  - `FilterStatus`: `'ALL' | SlipStatus | 'OVERDUE_72H'`.
  - `StudentSlip`: gắn phân cấp 3 tầng (`classId`, `batchId`, `id`), lưu `status`, `scoreSummary`, `teacherNote`, `createdAt`, `confirmedAt`, `parentMessage`, `reminderCount`, `lastRemindedAt`, `reminderLogs: ReminderLogItem[]`, `daysSinceCreated`.
  - Nhóm thống kê & AI: `KpiStats`, `ClassKpiSummary`, `OperationalImpact`, `ZnsEstimate`, `GuardrailCheck`, `RefineMessageResult`.
- **Lưu trữ `localStorage` (`src/hooks/useTrackerStore.ts`):**
  - Key `tlcb_feedback_tracker_v2` với cấu trúc `{ schemaVersion: 2, slips }`.
  - Khi nạp dữ liệu, `parsePersistedSlips()` kiểm tra `schemaVersion === 2`, từng phần tử `StudentSlip` (`isValidSlip`), từng log (`isValidReminderLogItem`) và đủ lớp/đợt mẫu (`hasExpectedClassesAndBatches`); dữ liệu hỏng/sai schema sẽ tự fallback về `INITIAL_SLIPS`.
  - Khi bấm `Đặt lại mẫu` (`resetMockData`), xóa cả key cũ `tlcb_feedback_tracker_v1` và `tlcb_feedback_tracker_v2` rồi ghi lại bản gốc.
- **Chuyển vai & đồng bộ 2 vai Giáo viên – Phụ huynh (`src/App.tsx` & `src/hooks/useTrackerStore.ts`):**
  - Hỗ trợ 3 cách mở màn Phụ huynh:
    1. Chuyển toàn màn hình trong cùng tab (`activeView = { mode: 'parent', studentId }`).
    2. **`Chia đôi 2 vai`** (`splitSlipId`, hiển thị `ParentSlipView` ở cột phải sticky `390px` cạnh bảng Giáo viên).
    3. Mở tab trình duyệt song song qua URL `?class=...&batch=...&tab=class&view=parent&student=...`.
  - Đồng bộ URL 2 chiều bằng `window.history.replaceState` (`class`, `batch`, `tab`, `view`, `student`, `step`).
  - Đồng bộ realtime giữa nhiều tab cùng trình duyệt qua `BroadcastChannel('tlcb_feedback_sync_v2')` kết hợp listener sự kiện `storage`.
- **Cơ chế AI / Guardrail / Fallback (`api/refine-message.ts` & `src/utils/aiGuardrail.ts`):**
  - `POST /api/refine-message` đọc `process.env.GEMINI_API_KEY` phía server (không dùng biến `VITE_*`), gọi Gemini REST API (triển khai dùng **Gemini Flash 3.8** qua `GEMINI_MODEL`, mặc định fallback trong code `gemini-2.5-flash`) với timeout server `3500ms` và system prompt khóa 4 luật nghiệp vụ.
  - Phía client (`refineReminderMessage`) chỉ cho phép endpoint tương đối `/api/*`, đặt timeout `4000ms` (`AbortController`). Nếu offline, thiếu server key (`503`), lỗi HTTP/mạng, timeout hoặc payload không hợp lệ → tự động fallback sang `buildLocalRefinedMessage()` (xoay vòng biến thể cục bộ + nối `teacherNote` nếu qua Guardrail) và hiển thị AI Trace Badge 1 dòng (`AI Gemini · {ms}ms · An toàn n/3` hoặc `Mẫu cục bộ · An toàn n/3`).
  - `runGuardrailCheck(text)` kiểm tra real-time 3 chốt: (1) không lộ điểm số/xếp loại nhạy cảm, (2) không từ ngữ tiêu cực/gây áp lực, (3) không SĐT VN, email, URL. Nếu vi phạm bất kỳ chốt nào, `ReminderDrawer` khóa cả nút `Sao chép` và nút lưu (`Lưu lời nhắc lần X` / `Lưu phản hồi`).

---

## 4. UI/UX Architecture & Flow

- **Màn hình mặc định ở `/`:** Mở thẳng tab **`Phản hồi PH`** (`batchSubView = 'step4'`) của **`Lớp 5A1`** · đợt **`Kiểm tra Giữa kỳ I – Môn Toán`** (3 HS đại diện đủ 3 trạng thái, KPI `50%` = `1/2 phiếu đã tạo`).
- **Bố cục tổng thể:**
  - **Top Banner siêu mảnh (`min-h-[28px]`):** `"Dữ liệu giả lập · Không gửi tin thật"` + nút `Đặt lại mẫu` (xác nhận 2 bước inline `Xác nhận` / `Hủy`).
  - **Header (`56px`, sticky):** Nút menu mobile, logo *Trợ lý chấm bài*, nút `Chia đôi 2 vai`, số dư ví `17.928đ`, badge vai trò (`Giáo viên` / `Phụ huynh`).
  - **Sidebar (`248px` desktop, Drawer trượt trái `< 1024px`):** Tự ẩn mượt (`w-0 opacity-0`) khi bật `Chia đôi 2 vai`. Ở chế độ tập trung hiển thị `← Về bài chấm`, `Tổng quan các lớp` (kèm tổng phiếu chờ), cây `Danh sách lớp` → `Đợt chấm` (kèm badge tiến độ) và thẻ `Ví & Chi phí · 17.928đ`.
  - **Khu vực chính (`main`):**
    - Thẻ tiêu đề đợt chấm: breadcrumb lớp, môn/ngày chấm, dropdown đổi đợt, nút `Nhận xét` và thanh 4 bước (`Đề bài` · `Chấm bài` · `Kết quả` · `Phản hồi PH`).
    - `FilterBar`: KPI `%` + progress bar + hàng pill lọc 1 chạm (`Tất cả`, `Chờ xác nhận`, `Quá hạn > 72h`, `Đã xác nhận`, `Chưa tạo`) + tìm kiếm theo tên/mã HS + 1 dòng chú thích KPI `11px`.
    - `StudentTable`: danh sách HS dạng row/card sạch viền, `SmoothMiniLog` xổ gọn theo từng phiếu, nút hành động trực tiếp (`Phiếu PH`, `Nhắc PH`/`Nhắc lần 2`, `Chia đôi 2 vai`, mở tab song song, `Phản hồi`, `+ Tạo phiếu`), phân trang tự động `20 HS/trang` và dải ZNS + thời gian tiết kiệm 1 dòng ở chân bảng.
    - `ReminderDrawer` (trượt phải) + `GuardrailPanel` (`Kiểm tra nội dung`, link `Thử mẫu lỗi`), Modal xem đầy đủ lời nhắn PH, và `ParentSlipView` (header gradient xanh ngọc, khối điểm/nhận xét, hội thoại lời nhắn cô giáo, 3 gợi ý nhanh và nút `Xác nhận đã xem phiếu`).
- **Bảng màu chính:**
  - Nền trang `#FAF9F6`, card `#FFFFFF`, viền `#E6E2D6`/75%, chữ chính `#1E293B`/`slate-900`, chữ phụ `slate-500`.
  - Primary `#1F6E65` (hover `#185850`, nền nhấn nhạt `#E6F4F1` / `#F0FDF9`).
  - Trạng thái: `CONFIRMED` (`#ECFDF5`/`#047857`), `CREATED_PENDING` (`#FFFBEB`/`#B45309`), `NOT_CREATED` (`#F3F4F6`/`#4B5563`), cảnh báo Guardrail & quá hạn > 7 ngày (`#FEF2F2`/`#B91C1C`).
- **Transitions / Animations (`src/index.css`):**
  - `animate-tlcb-highlight` (2s làm nổi bật dòng vừa xác nhận), `animate-fade-in` (`200ms`), `animate-sidebar-drill-in` / `animate-sidebar-drill-out` (`220ms`), `animate-view-enter` (`180ms`), `animate-drawer-in` / `animate-drawer-in-left` (`240ms`), `animate-backdrop-in` (`200ms`), `animate-toast-up` (`220ms`), `grid-template-rows` cho nhật ký xổ gọn, và khối `@media (prefers-reduced-motion: reduce)` tắt chuyển động khi hệ thống yêu cầu.
- **Nối với luồng app gốc `v1.15.12`:**
  - Deep-link `/?step=results` mở `Step3ResultsView` (+ `StudentDetailModal3A` khi bấm thẻ HS) và `/?step=comments` mở `Branch3BCommentsView`.
  - Khi ở `Kết quả` hoặc `Nhận xét`, `FocusedSidebar` tự chuyển về 7 mục menu gốc (*Lớp học* active + 6 mục mờ disabled); bấm `Phản hồi PH` / `Theo dõi phản hồi PH` sẽ morph lại về chế độ tập trung.

---

## 5. Đối chiếu Checklist Đề 08

| Hạng mục | Đánh giá | Ghi nhận thực tế trong code |
| :--- | :---: | :--- |
| **3 trạng thái chuẩn** | ✅ | Chỉ dùng `NOT_CREATED`, `CREATED_PENDING`, `CONFIRMED` xuyên suốt `tracker.ts`, `useTrackerStore.ts` và toàn bộ UI. |
| **KPI loại trừ `NOT_CREATED`** | ✅ | `calcConfirmationRate` chia cho `createdPending + confirmed`, mẫu số `0` trả về `0%`; `5A1` mặc định đạt `50%` (`1/2`), `5A2` đạt `48%` (`15/31`). |
| **Không dùng "Đã gửi/Đã đọc" làm nhãn** | ✅ | Trong `src/`, chuỗi `Đã gửi`/`Đã đọc` chỉ xuất hiện duy nhất 1 lần ở dòng giải thích bắt buộc tại `FilterBar.tsx`: `"Tính trên phiếu đã tạo · Tạo phiếu ≠ Đã gửi/Đã đọc"`. |
| **Lọc nhanh ≤ 15 giây** | ✅ | Pill `Chờ xác nhận (n)` và `Quá hạn > 72h (n)` đặt ngay trên danh sách HS (1 chạm), kèm ô tìm kiếm `useDeferredValue`. |
| **F5 bền vững** | ✅ | Lưu đồng bộ qua `localStorage['tlcb_feedback_tracker_v2']` + URL query (`class`, `batch`, `tab`, `view`, `student`, `step`); F5 giữ nguyên ngữ cảnh, trạng thái và lời nhắn. |
| **Reset dữ liệu mẫu** | ✅ | Nút `Đặt lại mẫu` trên dải đầu trang có xác nhận 2 bước inline, xóa cả `v1` và `v2`, đưa về mặc định `5A1` (`50%`). |
| **3 nhóm Điểm cộng** | ✅ | (1) Đa lớp/đa đợt (`5A1` 2 đợt, `5A2` 36 HS phân trang `20/trang`), `ClassOverviewTable`, lọc `Quá hạn > 72h`, dải ZNS (`250đ/tin`) & thời gian tiết kiệm; (2) Nhắc lần 2 + `SmoothMiniLog` + `Chia đôi 2 vai` + đồng bộ 2 tab `BroadcastChannel`; (3) AI Proxy + Guardrail 3 chốt + offline fallback. |
| **AI có kiểm duyệt + fallback** | ✅ | `runGuardrailCheck` kiểm tra 3 chốt real-time, khóa nút `Sao chép` & `Lưu...` khi vi phạm, có nút `Thử mẫu lỗi`, tự fallback mẫu cục bộ khi offline/timeout/thiếu key. |

---

## 6. Build Status & Ghi chú

- **Trạng thái Typecheck & Build:**
  - `npm run typecheck` (`tsc --noEmit`) và `npm run build` (`tsc -b && vite build`): **pass 0 lỗi** (bundle sản xuất `dist/assets/index-*.js` ~`379.78 kB` / gzip `105.28 kB`, CSS ~`48.71 kB` / gzip `9.17 kB`).
- **Responsive Mobile:**
  - Kiểm tra thực tế ở `390×844` trên `5A1`, `5A2`, `ParentSlipView` và `ReminderDrawer`: `scrollWidth = 375 <= innerWidth = 390` (**0 tràn ngang**), sidebar tự chuyển sang Mobile Drawer trượt trái ở `< 1024px`.
- **Giới hạn hiện tại của phiên bản này:**
  1. **Chế độ dev thuần Vite (`npm run dev`):** Không có runtime Vercel Serverless nên bấm `AI tinh chỉnh lời nhắn` sẽ gọi `POST /api/refine-message` nhận HTTP `404` trên console rồi tự fallback về `Mẫu cục bộ · An toàn 3/3`; để test gọi Gemini thật cần chạy `vercel dev` hoặc deploy Vercel kèm biến môi trường `GEMINI_API_KEY`.
  2. **Chưa có automated test suite trong repo:** `package.json` chỉ có `typecheck` và `build`, chưa tích hợp script unit/E2E test (`vitest`/`playwright`).
  3. **Dữ liệu giả lập tĩnh:** Danh sách lớp/đợt cố định (`5A1`, `5A2`), trường `daysSinceCreated` là số ngày giả lập tĩnh (không tự tính lại theo đồng hồ hệ thống), chưa hỗ trợ tạo đợt chấm mới hoặc xuất CSV.
  4. **Chi tiết nhỏ còn lại:** Thẻ `<title>` trong `index.html` vẫn còn hậu tố `(Mô phỏng)`; người dùng đã từng mở phiên bản cũ có `localStorage` trước đó cần bấm **`Đặt lại mẫu`** 1 lần để nạp bộ tên đã bỏ hậu tố `(Mẫu)`.
