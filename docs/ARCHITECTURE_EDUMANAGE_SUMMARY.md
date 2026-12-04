# Tổng hợp Kiến trúc & UI/UX · `edumanage/` (Nhánh `trung`)

Tài liệu đánh giá kỹ thuật, luồng giao diện và mức độ khớp Checklist Đề 08 cho ứng dụng con trong thư mục `edumanage/` trên nhánh `trung`, đối chiếu trực tiếp từ mã nguồn thực tế.

---

## 1. Tech Stack & Dependencies

- **Runtime & Build (`edumanage/package.json`):**
  - `dependencies`:
    - `react`: `^19.3.1`
    - `react-dom`: `^19.3.1`
    - `lucide-react`: `^1.86.0`
    - `recharts`: `^2.15.3` *(cần cờ `--legacy-peer-deps` khi cài với React 19; `npm` báo cảnh báo deprecated cho `recharts@2.15.4`)*
  - `devDependencies`:
    - `vite`: `^8.4.1`
    - `@vitejs/plugin-react`: `^6.3.1`
    - `typescript`: `^5.9.3`
    - `@types/react`: `^19.3.3`
    - `@types/react-dom`: `^19.3.0`
    - `tailwindcss`: `^4.3.5`
    - `@tailwindcss/vite`: `^4.3.5`
  - **Scripts:** `dev` (`vite`), `build` (`tsc -b && vite build`), `typecheck` (`tsc --noEmit`), `preview` (`vite preview`).
- **Font chữ (`edumanage/index.html` & `edumanage/src/index.css`):**
  - Google Fonts **`Be Vietnam Pro`** (`wght@400;500;600;700`), fallback `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- **Hạ tầng Serverless:**
  - Thư mục `edumanage/` là thuần SPA client-side; **không có** thư mục `api/` hay `vercel.json` riêng bên trong `edumanage/`.

---

## 2. File Tree & Component Map

Toàn bộ `edumanage/src/` có **38 file** (**10.830 dòng**), nhưng theo `edumanage/tsconfig.app.json` (`include: ["src/main.tsx", "src/App.tsx", "src/tracker"]` cùng `src/index.css`), ứng dụng thực tế chỉ biên dịch **16 file active** (**2.931 dòng**):

```text
edumanage/
├── index.html                                           (22 dòng)   HTML gốc, nhúng Google Fonts Be Vietnam Pro.
├── package.json                                         (27 dòng)   Khai báo React 19, Tailwind v4, Lucide, Recharts.
├── tsconfig.app.json                                    (21 dòng)   Chỉ include src/main.tsx, src/App.tsx và src/tracker.
└── src/
    ├── main.tsx                                         (10 dòng)   Mount React <App /> và nạp index.css.
    ├── App.tsx                                          (45 dòng)   Điều phối 4 trang Giáo viên / ParentPortalPage và SlipDetailDrawer.
    ├── index.css                                        (261 dòng)  Tailwind v4 @theme SaaS xanh dương, card/button helpers, eduPageEnter/eduModalEnter/eduAiScan.
    └── tracker/
        ├── types.ts                                     (78 dòng)   Định nghĩa 6 trạng thái SlipFeedbackStatus, ClassStudent, AssessmentRound, FeedbackSlip, TrackerState.
        ├── seedTracker.ts                               (233 dòng)  Sinh dữ liệu giả lập cố định 1 lớp 10A1 (32 HS × 3 đợt = 96 phiếu).
        ├── TrackerContext.tsx                           (345 dòng)  Context + localStorage (pft_pro_store_v1), chuyển vai, gửi phiếu, nhắc hàng loạt, chat 2 chiều, reset.
        ├── components/
        │   ├── TrackerShell.tsx                         (285 dòng)  App shell: Sidebar 4 mục (desktop/tablet/mobile drawer), Topbar chuyển vai & Reset mẫu, vùng main.
        │   ├── SlipDetailDrawer.tsx                     (264 dòng)  Drawer trượt phải xem điểm/nhận xét, hội thoại, nút "Đã giải quyết" và gợi ý lời nhắn cục bộ.
        │   └── TrackerToast.tsx                         (56 dòng)   Toast nổi góc dưới phải (tự ẩn sau 4.2s).
        ├── pages/
        │   ├── FeedbackTrackerPage.tsx                  (530 dòng)  Màn chính: chọn đợt, biểu đồ Recharts 3 đợt, 5 thẻ KPI bấm lọc, bảng 8 cột + modal nhắc lần 2 hàng loạt.
        │   ├── GradingSlipsPage.tsx                     (156 dòng)  Màn phát hành phiếu: lọc Tất cả/Chưa gửi/Đã phát hành, gửi từng phiếu hoặc gửi hàng loạt.
        │   ├── ParentInboxPage.tsx                      (282 dòng)  Hộp thư 2 cột (danh sách hội thoại ưu tiên "Cần xử lý" + khung chat kèm điểm số & AI gợi ý).
        │   ├── ClassStudentsPage.tsx                    (126 dòng)  Bảng 32 HS của lớp 10A1 kèm ĐTB 3 đợt và các pill lịch sử Đợt 1 → Đợt 3.
        │   └── ParentPortalPage.tsx                     (411 dòng)  Cổng Phụ huynh: tìm HS không dấu, chọn phiếu, bấm "Xác nhận Đã xem", trả lời nhanh & chat 2 chiều.
        └── utils/
            ├── localAiSuggestion.ts                     (36 dòng)   Sinh 3 mẫu lời nhắn tĩnh cục bộ (REMIND, PRAISE, FOLLOW_UP) có chèn điểm số.
            └── statusMeta.ts                            (48 dòng)   Ánh xạ màu/nhãn cho 6 trạng thái và formatShortTime().
```

- **Tệp cũ chưa dùng (excluded khỏi `tsconfig.app.json`):** Còn **22 file** (**7.899 dòng**) thuộc bản EduManage ERP trước đó trong `edumanage/src/components/` (`layout/`, `pages/`, `ui/`), `config/`, `data/`, `store/`, `types/`, `utils/`.

---

## 3. Data Model, State & AI

- **Interfaces & Types chính (`edumanage/src/tracker/types.ts`):**
  - `SlipFeedbackStatus`: dùng **6 trạng thái**: `'RESOLVED' | 'REPLIED' | 'VIEWED_NO_REPLY' | 'UNVIEWED_OVERDUE' | 'NEEDS_ACTION' | 'NOT_SENT'`.
  - `ViewRole = 'TEACHER' | 'PARENT'`, `TeacherNavId = 'tracker' | 'slips' | 'inbox' | 'students'`, `KpiFilterId = 'ALL_SENT' | 'REPLIED' | 'VIEWED_NO_REPLY' | 'UNVIEWED_OVERDUE' | 'NEEDS_ACTION'`.
  - `FeedbackSlip`: gắn `roundId`, `studentId`, `score` (số thực), `teacherSummary`, `strengths`, `improvementNote`, `status`, `sentAt?`, `viewedAt?`, `lastUpdatedAt`, `reminderCount`, `messages: TrackerMessage[]`.
- **Lưu trữ `localStorage` (`edumanage/src/tracker/TrackerContext.tsx`):**
  - Lưu toàn bộ `TrackerState` (gồm `role`, `activeParentStudentId`, `students`, `rounds`, `slips`) dưới key `pft_pro_store_v1` (`schemaVersion: 1`).
  - **Không** đồng bộ URL query params và **không** có `BroadcastChannel` hay listener `window.storage`.
- **Chuyển & đồng bộ 2 vai Giáo viên – Phụ huynh:**
  - Chuyển vai qua nút gạt `Giáo viên` / `Phụ huynh` trên `Topbar` (`setRole('TEACHER' | 'PARENT')`) trong **cùng 1 tab**.
  - Ở vai Phụ huynh (`ParentPortalPage.tsx`), có ô tìm kiếm tức thì hỗ trợ tiếng Việt có dấu & không dấu (`normalizeVi`) và dropdown chọn nhanh 1 trong 32 phụ huynh; thao tác bấm `Xác nhận Đã xem` hoặc gửi tin nhắn cập nhật trực tiếp vào `TrackerContext` + `localStorage` để chuyển lại sang `Giáo viên` thấy ngay.
  - **Không** có chế độ `Chia đôi 2 vai` (Split-Screen) và không đồng bộ realtime 2 tab trình duyệt.
- **Cơ chế AI / Guardrail / Fallback:**
  - `generateLocalAiMessageOptions()` (`edumanage/src/tracker/utils/localAiSuggestion.ts`) chỉ là hàm template thuần cục bộ trả về 3 mẫu (`Nhắc nhẹ xem phiếu`, `Khen & động viên`, `Trả lời & hẹn trao đổi`).
  - **Không** gọi Gemini/LLM API, **không** có Vercel Serverless Proxy, và **không** có bộ kiểm duyệt Guardrail 3 chốt (mẫu lời nhắn thậm chí chèn trực tiếp điểm `${slip.score.toFixed(1)}/10`).

---

## 4. UI/UX Architecture & Flow

- **Màn hình mặc định ở `/`:** Vai **`TEACHER`**, trang **`Theo dõi Phản hồi`** (`activeNav = 'tracker'`), mặc định chọn Đợt 1 (`Kiểm tra Giữa kỳ II — Bất phương trình bậc hai`) của **1 lớp duy nhất (`Lớp 10A1`, 32 HS)**.
- **Bố cục tổng thể:**
  - **`TrackerShell`:**
    - Sidebar trái (`248px` desktop, thu gọn `72px` trên tablet `md..lg`, Mobile Drawer `< 768px`, tự ẩn khi ở vai `PARENT`) gồm 4 mục: *Theo dõi Phản hồi*, *Phiếu chấm bài & Gửi đi* (badge chưa gửi), *Hộp thư Phụ huynh* (badge cần xử lý), *Học sinh trong lớp*.
    - Topbar sticky `64px`: tiêu đề trang, chọn nhanh phụ huynh (khi ở vai `PARENT`), nút gạt `Giáo viên` / `Phụ huynh`, nút `Reset mẫu` (ẩn trên màn `< sm`).
  - **`FeedbackTrackerPage`:**
    - Hàng đầu (`8/4` cột): khối giới thiệu + dropdown chọn đợt + cảnh báo lưu cục bộ `localStorage`, cạnh biểu đồ cột `Recharts` tiến độ 3 đợt.
    - 5 thẻ KPI bấm lọc trực tiếp (`Tổng phiếu đã gửi`, `Đã phản hồi / Xong`, `Đã xem (chưa trả lời)`, `Chưa xem / Quá hạn`, `Cần GV xử lý`).
    - Bảng 8 cột kèm checkbox chọn từng dòng / chọn nhanh nhóm chưa xem-chưa trả lời để mở Modal **`Gửi nhắc lại lần 2`** hàng loạt; bấm tên học sinh mở **`SlipDetailDrawer`**.
  - **Các màn phụ:** `GradingSlipsPage` (lưới thẻ phiếu & gửi hàng loạt), `ParentInboxPage` (hội thoại 2 cột), `ClassStudentsPage` (ma trận lịch sử Đ1→Đ3), `ParentPortalPage` (bố cục Master–Detail 2 cột).
- **Bảng màu chính (`edumanage/src/index.css`):**
  - Phong cách SaaS xanh dương: Primary `#2563EB` (hover `#1D4ED8`), Secondary `#0F172A`, nền `#F8FAFC`, surface `#FFFFFF`, viền `#E2E8F0`, chữ `#1E293B` / `#64748B`, Success `#16A34A`, Warning `#F59E0B`, Danger `#EF4444` *(khác với bộ nhận diện xanh ngọc `#1F6E65` / nền `#FAF9F6`–`#F7F5EE` của Trợ lý chấm bài)*.
- **Transitions đang dùng (`edumanage/src/index.css`):**
  - `eduPageEnter` (`180ms`), `eduModalEnter` (`160ms`), `eduAiScan` (`1.15s`, chưa gắn vào component tracker nào), `.edu-card-interactive` hover nâng `-2px`, nút nhấn `active:scale(0.985)`, và `@media (prefers-reduced-motion: reduce)`.
- **Cách nối với luồng app gốc `v1.15.12`:**
  - Chỉ hiển thị tên ngữ cảnh `"Trợ lý Chấm bài · Lớp 10A1"` ở đầu sidebar và có tab `Phiếu chấm bài & Gửi đi` (`GradingSlipsPage`); **không** có thanh quy trình 4 bước hay màn Kết quả / Nhận xét tách biệt như bản `v1.15.12`.

---

## 5. Đối chiếu Checklist Đề 08

| Tiêu chí Đề 08 | Đánh giá | Ghi nhận thực tế trong `edumanage/src/tracker/` |
| :--- | :---: | :--- |
| **3 trạng thái chuẩn** (`NOT_CREATED`, `CREATED_PENDING`, `CONFIRMED`) | ❌ | Dùng **6 trạng thái**: `RESOLVED`, `REPLIED`, `VIEWED_NO_REPLY`, `UNVIEWED_OVERDUE`, `NEEDS_ACTION`, `NOT_SENT` (`types.ts:5-11`). |
| **KPI loại trừ `NOT_CREATED`** | ⚠️ | `FeedbackTrackerPage.tsx:50-67` lọc `status !== 'NOT_SENT'` và tính `replyRate = Math.round((replied / sentSlips.length) * 100)` (chỉ tính `REPLIED`/`RESOLVED` trên tổng đã phát hành, nhưng dùng tên trạng thái/ngữ nghĩa khác chuẩn Đề 08). |
| **Không có chữ "Đã gửi / Đã đọc / Đã xem"** | ❌ | Dùng trực tiếp `"Tổng phiếu đã gửi"`, `"Chưa gửi"`, `"Đã xem (chưa trả lời)"`, `"Chưa xem (>48h)"`, nút `"Xác nhận Đã xem"` (`statusMeta.ts`, `FeedbackTrackerPage.tsx`, `GradingSlipsPage.tsx`, `ParentPortalPage.tsx`); thiếu câu phủ định *"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"*. |
| **Lọc nhanh ≤ 15 giây** | ✅ | Bấm 1 chạm vào 5 thẻ KPI hoặc nút `Chọn nhóm chưa xem / chưa trả lời` ngay trên bảng (`FeedbackTrackerPage.tsx`). |
| **F5 bền vững** | ⚠️ | Lưu `TrackerState` vào `localStorage['pft_pro_store_v1']` nên giữ được dữ liệu và `role` khi F5, nhưng không lưu `activeNav`/`selectedRoundId`/drawer vào URL query. |
| **Reset mẫu** | ⚠️ | Có nút `Reset mẫu` (`TrackerShell.tsx:263-271`) khôi phục 32 HS × 3 đợt, nhưng ẩn trên màn hình mobile (`hidden ... sm:inline-flex`) và không có bước xác nhận. |
| **3 nhóm Điểm cộng** | ⚠️ | Có nhắc lại lần 2 hàng loạt (`sendBatchReminder`), lịch sử 3 đợt + biểu đồ `Recharts` và chat 2 chiều; **thiếu** đa lớp (`>1` lớp), lọc quá hạn `>72h` (đang là `>48h`), ước tính Zalo ZNS, chia đôi 2 vai, đồng bộ 2 tab và Gemini AI proxy. |
| **AI có kiểm duyệt + fallback** | ❌ | Chỉ có 3 mẫu tĩnh cục bộ trong `localAiSuggestion.ts`; **không** có API Gemini thật và **không** có bộ kiểm duyệt Guardrail 3 chốt (còn chèn thẳng điểm số vào lời nhắc). |

---

## 6. Build Status & Ghi chú

- **Trạng thái Typecheck & Build (`edumanage/`):**
  - `npm --prefix edumanage run typecheck && npm --prefix edumanage run build`: **pass 0 lỗi** trong `447ms`.
  - Output bundle: `dist/assets/index-DqbAaWLx.js` **`677.26 kB`** (gzip `190.37 kB` — Vite cảnh báo chunk > `500 kB` do thư viện `recharts`), CSS **`38.63 kB`** (gzip `7.92 kB`).
- **Tình trạng Responsive Mobile (`390×844`):**
  - Đã đo bằng Playwright: `scrollWidth = 384 <= innerWidth = 390` (**0 tràn ngang toàn trang**), sidebar tự thu thành Mobile Drawer, bảng dữ liệu cuộn ngang gọn trong `.overflow-x-auto`.
  - Lưu ý UX mobile: nút `Reset mẫu` bị ẩn ở viewport `< 640px` (`hidden ... sm:inline-flex`).
- **Các giới hạn hiện tại của bản `edumanage/`:**
  1. **Lệch Hard Invariants Đề 08:** Dùng 6 trạng thái và nhãn `"Đã gửi"` / `"Đã xem"` / `"Chưa xem"` (vi phạm luật cấm nhãn), đồng thời dùng bảng màu xanh dương `#2563EB` thay vì bộ nhận diện `#1F6E65` / `#F7F5EE` của *Trợ lý chấm bài*.
  2. **Thiếu AI Proxy & Guardrail:** Gợi ý lời nhắn hoàn toàn tĩnh (`localAiSuggestion.ts`), không có kiểm duyệt 3 chốt (vẫn chèn điểm số trực tiếp vào câu nhắc), không gọi Gemini serverless.
  3. **Thiếu tính năng so với bản gốc/UI-3:** Chỉ có 1 lớp `10A1`, chưa có bảng tổng quan đa lớp, chưa có ước tính tiết kiệm ZNS/thời gian, chưa có Chia đôi 2 vai hay đồng bộ 2 tab `BroadcastChannel`.
  4. **Dư thừa mã nguồn & cảnh báo phụ thuộc:** Thư mục `edumanage/src/` còn 22 file ERP cũ không biên dịch (`7.899 dòng`), `recharts@^2.15.3` cần `--legacy-peer-deps` trên React 19, và trang dev thiếu `favicon.ico` (báo 1 lỗi 404 trên console).
