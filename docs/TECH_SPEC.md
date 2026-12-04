# TECH SPEC (v2.3) · Module Theo dõi Phản hồi Phụ huynh (Parent Feedback Tracker)

- **Dự án:** Spin-off Module cho *Trợ lý chấm bài v1.15.12* (Đề 08 – AI Spin-off Innovation Hackathon 2026)
- **Đội thực hiện:** ComeForFood — Tech Lead: Vinh | Tech Support (Data/AI & QA): Tờ rung
- **Phiên bản:** v2.3 (UI Overhaul v2 · Focused Workspace Sidebar · Phương án Lai Bước 3/3B/4 · Chia đôi 2 vai · Guardrail & Drawer AI hoàn thiện)
- **Mục tiêu triển khai:** Web App SPA (React 19 + Vite 8 + TypeScript 5.9 + Tailwind CSS v4) kết hợp Vercel Serverless AI Proxy mỏng (`/api/refine-message.ts`), chạy mượt 100% offline/local với `localStorage`, deploy công khai trên Vercel.

## Những điểm nâng cấp từ v2.2 lên v2.3 (UI Overhaul & Focused Workspace)
1. **Focused Workspace Sidebar (`FocusedSidebar.tsx`, `248px`):** Tự động chuyển đổi mượt (morph) giữa 2 chế độ:
   - **Chế độ gốc (`v1.15.12`):** Hiển thị đầy đủ 7 mục menu quen thuộc của *Trợ lý chấm bài* (*Lớp học*, *Kho đề & Đáp án*, *KHGD / KHBD*, *Kho sách & Tài liệu*, *Giải đề nhanh*, *Ví & Chi phí*, *Cài đặt*) khi người dùng đang xem **Bước 3** (`step3`) hoặc **Nhánh 3B** (`branch3b`).
   - **Chế độ tập trung (Bước 4 Đề 08):** Hiển thị nút **`← Quay lại Trợ lý chấm bài`**, nút **`Tổng quan các lớp`** kèm tổng phiếu chờ, và cây **Danh sách lớp → Đợt chấm** với badge tiến độ trực quan. Tự thu gọn khi bật `Chia đôi 2 vai` và chuyển thành Mobile Drawer trượt trái ở màn hình `< 1024px`.
2. **Phương án Lai (Hybrid Entry & Deep-link URL):**
   - `/` mặc định mở thẳng **Bước 4 · Phản hồi PH** (`step4`) trên `5A1 · Đợt 1` với vùng Above-the-Fold nén gọn `<= 280px` để BGK thấy ngay KPI `50% (1/2)` và đủ 3 trạng thái.
   - `/?step=results` mở **Bước 3 · Bảng kết quả chấm bài (`Step3ResultsView.tsx`, `v1.15.12`)** kèm **Modal chi tiết học sinh 3A (`StudentDetailModal3A.tsx`)** phục vụ luồng Demo Live nối tiếp trực tiếp từ Bước 3 sang Bước 4.
   - `/?step=comments` mở **Nhánh 3B · Nhận xét (`Branch3BCommentsView.tsx`, `v1.15.12`)**.
3. **Chế độ `Chia đôi 2 vai` (Split-Screen Live Mode):** Bật/tắt từ `HeaderBar` (`data-testid="toggle-split-view"`) hoặc từ từng dòng học sinh; hiển thị cột phải sticky `390px` chứa `ParentSlipView` (`isSplit`) song song bảng Giáo viên. Xác nhận phiếu bên phải cập nhật KPI và highlight dòng bên trái tức thì trong 1 khung hình.
4. **Hoàn thiện Drawer AI, Việt hóa Copy & Khử Box Soup (Đợt UI-3):**
   - Nền sáng dịu `#FAF9F6`, font `Be Vietnam Pro`, hệ thẻ tối giản `border-[#E6E2D6]/75` + bóng đổ mảnh `shadow-[0_1px_3px_rgba(15,23,42,0.04)]`, chữ `slate-900 / slate-500` đồng nhất cả Bước 4 lẫn `ClassOverviewTable.tsx`.
   - `ReminderDrawer.tsx` & `GuardrailPanel.tsx` dùng animation `.animate-backdrop-in` / `.animate-drawer-in`, Việt hóa tiêu đề hộp kiểm tra thành **`"Kiểm tra an toàn trước khi dùng"`**, nút thử lỗi thành link đỏ **`"Thử câu vi phạm mẫu"`**, **AI Trace Badge** ngắn gọn sạch mắt, và nén gọn chiều cao vừa khít viewport `1280×720` mà không cần cuộn dài.
   - Dọn sạch các snapshot cũ (`repo-snapshot.md`, `docs/AUDIT_SNAPSHOT.md`) và bổ sung `THIRD_PARTY.md` (Phụ lục 4 BTC).

---

## 1. Quy tắc nghiệp vụ bất biến (Business Invariants)

### 1.1. Mô hình 3 trạng thái bắt buộc (State Machine)
Mỗi học sinh trong một đợt chấm (`GradingBatch`) chỉ thuộc đúng 1 trong 3 trạng thái:
1. `NOT_CREATED` — **Chưa tạo phiếu** *(chưa phát sinh phiếu kết quả)*.
2. `CREATED_PENDING` — **Đã tạo phiếu · Chưa xác nhận** *(đối tượng trọng tâm cần lọc và nhắc; gắn nhãn cảnh báo nếu `daysSinceCreated >= 3` / `>= 7`)*.
3. `CONFIRMED` — **Đã xác nhận** *(đã có thao tác xác nhận từ màn hình phụ huynh, kèm lời nhắn nếu có)*.

### 1.2. Luật ngữ nghĩa & Công thức KPI (Không được sai)
- **Luật ngữ nghĩa (UI Copy):** Luôn hiển thị rõ ghi chú **"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"**. Tuyệt đối không dùng nhãn *"Đã gửi"*, *"Đã xem"* hay *"Tỷ lệ đã đọc"*.
- **Công thức KPI chuẩn:**
  `Tỷ lệ xác nhận (%) = Math.round((CONFIRMED / (CREATED_PENDING + CONFIRMED)) * 100)`
  - Mẫu số **chỉ tính số phiếu đã tạo** (`createdTotal = createdPending + confirmed`), loại trừ hoàn toàn `NOT_CREATED`.
  - Nếu mẫu số bằng `0`, trả về `0%` (tránh `NaN`).
- **Mục tiêu UX:** Thời gian tìm danh sách phiếu `CREATED_PENDING` hoặc `OVERDUE_72H` phải **≤ 15 giây** (thực tế: 1 cú click trên `FilterBar`).

### 1.3. Quy tắc xử lý trạng thái biên (Edge Cases đã chốt)
| Trạng thái / Tình huống | Hành vi chốt trong v2.3 |
| :--- | :--- |
| Học sinh ở `NOT_CREATED` | Hiển thị nút **"Tạo phiếu (mô phỏng)"**. Khi bấm: chuyển sang `CREATED_PENDING`, gán `createdAt = thời gian hiện tại`, `daysSinceCreated = 0`, cập nhật mẫu số KPI và lưu `localStorage`. |
| Học sinh ở `CREATED_PENDING` | Hiển thị nút chính **"Mở màn hình Phụ huynh"**, nút **Chia đôi 2 vai** / mở tab song song (`SquareArrowOutUpRight`) và nút phụ **"Soạn nhắc"** (khi `reminderCount === 0`) hoặc **"Mô phỏng nhắc lần 2"** (khi `reminderCount >= 1`). |
| Logic Nhắc lần 1 vs. Nhắc lần 2 | `Đã tạo phiếu` bắt đầu với `reminderCount = 0`. Ghi nhận mô phỏng nhắc sẽ tăng `reminderCount` lên `1`, `2`... và nối mốc thời gian kèm nội dung vào Nhật ký sổ gọn (`CollapsibleMiniLog`). |
| Học sinh đã `CONFIRMED` | Cho phép xem lại lời nhắn (`Xem lời nhắn`), mở Drawer ở chế độ `THANK_YOU` (**"Cảm ơn (mẫu)"**, đọc trực tiếp `parentMessage`), hoặc mở lại màn hình Phụ huynh (**"Xem / sửa phiếu"**) để cập nhật lời nhắn giả lập (có checkbox bảo vệ khi xóa trắng lời nhắn cũ). |
| Dữ liệu `localStorage` bị lỗi / schema cũ | Hàm `parsePersistedSlips()` bọc trong `try/catch`, bắt buộc `schemaVersion === 2` và kiểm tra từng phần tử `StudentSlip` + `reminderLogs`; nếu sai hoặc hỏng thì tự fallback về `INITIAL_SLIPS` mà không crash app. |

---

## 2. Phạm vi triển khai (Scope & Priority)

### P0 · MVP Bắt buộc
- Lớp mặc định `5A1` · Đợt 1 (`Kiểm tra Giữa kỳ I – Môn Toán`) hiển thị đủ 3 học sinh phủ đúng 3 trạng thái (`CREATED_PENDING`, `CONFIRMED`, `NOT_CREATED`) với KPI `50%` (`1/2 phiếu đã tạo`), vùng Above-the-Fold `<= 280px`.
- Thanh lọc 1 chạm (`Tất cả`, `Chờ xác nhận`, `Quá hạn > 72h`, `Đã xác nhận`, `Chưa tạo phiếu`) và hiển thị lời nhắn giả lập của phiếu đã xác nhận.
- Màn hình **Mô phỏng Phụ huynh** mở theo `studentId` (cùng tab, chia đôi 2 vai, hoặc tab song song) → nhập lời nhắn giả lập → bấm **Xác nhận đã xem phiếu** → tự xả filter chờ nếu đang lọc và đồng bộ trực tiếp về bảng Giáo viên (`CONFIRMED`, hiện lời nhắn, highlight 2 giây).
- Đồng bộ với `localStorage` (`tlcb_feedback_tracker_v2`) + URL query persistence; nhấn **F5** ở cả màn Giáo viên lẫn màn Phụ huynh đều giữ nguyên ngữ cảnh và dữ liệu.
- Header hiển thị rõ dải mô phỏng cục bộ + nút **Reset dữ liệu mẫu** / **Khôi phục mẫu** (có hộp thoại xác nhận, xóa cả `v1` lẫn `v2`).

### P1 · Tính năng Điểm cộng & AI Guardrail mức Xuất sắc
- **Điểm cộng 1 · Điều phối đa lớp, đa đợt, Cầu nối Business & Giao diện Workspace:**
  - `FocusedSidebar` chuyển mượt giữa 7 mục `v1.15.12` (Bước 3 + Modal 3A + Nhánh 3B) và Không gian tập trung Bước 4 (`Tổng quan các lớp` + cây Lớp/Đợt chấm).
  - Lớp `5A1` có 2 đợt (`batch-5a1-gk1-toan` `50%` và `batch-5a1-15p-tuan10` `100%`); lớp `5A2` có 36 HS (`48%`, phân trang `20 HS/trang`).
  - Lọc 1 chạm **`Quá hạn > 72h`** và dải **`operational-impact-strip`**: tính chi phí Zalo ZNS giả định `250đ/tin` (so sánh nhắc toàn bộ chờ vs chỉ nhắc quá hạn `> 72h`, ví dụ ở `5A2` tiết kiệm `56%`) và ước tính thời gian rà soát tiết kiệm (`~111 phút/đợt` ở `5A2`, dựa trên định mức giả định 2 giờ/đợt ~36 HS).
- **Điểm cộng 2 · Chia đôi 2 vai, Mô phỏng nhắc lần 2 & Nhật ký sổ gọn:**
  - Chế độ **`Chia đôi 2 vai`** hiển thị song song bảng Giáo viên & màn hình Phụ huynh trong cùng một cửa sổ.
  - Theo dõi từng mốc: `Đã tạo phiếu` → `Mô phỏng nhắc lần 1/2...` → `PH xác nhận` → `Cảm ơn (mẫu)`. Màn hình Phụ huynh cũng hiển thị danh sách lời nhắn mô phỏng từ giáo viên (`parent-teacher-messages`).
- **Điểm cộng 3 · Serverless Gemini Proxy + AI Trace Badge + Guardrail 3 chốt (`GuardrailPanel.tsx`):**
  - Drawer trượt êm (`.animate-backdrop-in` / `.animate-drawer-in`), soạn tin theo kịch bản (`REMIND_1`, `REMIND_2`, `THANK_YOU`) × 3 giọng văn (`Lịch sự`, `Ngắn gọn`, `Thân thiện`), vừa khít `1280×720`.
  - Ô **`Ghi chú thêm cho AI`** và thẻ trích dẫn lời nhắn phụ huynh (khi phiếu `CONFIRMED`) giúp AI bám sát ngữ cảnh thực tế.
  - Nút **`AI tinh chỉnh lời nhắn`** gọi `POST /api/refine-message` (`timeout = 4000ms` phía client, `3500ms` phía server); khi offline, thiếu `GEMINI_API_KEY` server, timeout hoặc lỗi HTTP tự động rơi về bộ mẫu cục bộ và hiển thị **AI Trace Badge** gọn sạch:
    - Gemini: `Gợi ý AI Gemini (/api/refine-message · {model}) · {latencyMs}ms · An toàn {n}/3`
    - Cục bộ: `Gợi ý cục bộ · Không cần mạng · An toàn {n}/3`
  - **`GuardrailPanel.tsx`** (`"Kiểm tra an toàn trước khi dùng"`) chạy real-time 3 chốt an toàn (lộ điểm số, từ ngữ tiêu cực/gây áp lực, SĐT/email/URL thật); khi ô rỗng hiển thị trạng thái trung tính, khi vi phạm hiện cảnh báo đỏ và khóa cả nút **`Sao chép`** lẫn **`Ghi nhận ...`**.
  - Link đỏ gọn **`"Thử câu vi phạm mẫu"`** chèn câu mẫu vi phạm cả 3 tiêu chí để kiểm thử và trình diễn trực tiếp.

### P2 · Out-of-Scope (Cấm tuyệt đối)
- Không Backend nghiệp vụ, không Firebase/Supabase/Cloud DB, không Auth/Login.
- Không đưa API key vào `VITE_*` phía trình duyệt.
- Không gửi Zalo, SMS, Email hay tạo link chia sẻ thật qua Internet.
- Không dùng tên, điểm số hay thông tin học sinh/phụ huynh thật.

---

## 3. Kiến trúc, Tech Stack & Cấu trúc thư mục

- **Stack:** React 19 + Vite 8 + TypeScript 5.9 + Tailwind CSS v4 + `lucide-react` + Google Fonts `Be Vietnam Pro`.
- **AI Proxy:** `api/refine-message.ts` (Web Fetch handler chuẩn Vercel `export async function POST(request: Request)`, gọi Gemini REST API bằng `fetch` native).
- **Persistence & Sync:** `useTrackerStore.ts` đọc/ghi `localStorage` key `tlcb_feedback_tracker_v2` (`{ schemaVersion: 2, slips }`), đồng bộ liên tab qua `BroadcastChannel('tlcb_feedback_sync_v2')` + `storage` event.
- **Vercel Rewrite (`vercel.json`):** Loại trừ `/api/`, tài nguyên tĩnh có phần mở rộng và module nội bộ của Vite khỏi SPA fallback:
  ```json
  {
    "rewrites": [
      {
        "source": "/((?!api/|assets/|src/|node_modules/|@|.*\\..*).*)",
        "destination": "/index.html"
      }
    ]
  }
  ```

```text
THIRD_PARTY.md                 # Bảng khai báo bên thứ ba & AI (Phụ lục 4 BTC · Sheet S5)
api/
└── refine-message.ts          # Vercel Serverless AI Proxy gọi Gemini REST API (server-side key)
src/
├── data/
│   ├── mockData.ts            # 2 lớp (5A1: 2 đợt × 3 HS; 5A2: 36 HS) & câu trả lời mẫu PH
│   └── messageTemplates.ts    # Bộ mẫu 3 kịch bản × 3 giọng văn + biến thể offline-safe
├── types/
│   └── tracker.ts             # TypeScript interfaces chuẩn v2.2/v2.3
├── hooks/
│   └── useTrackerStore.ts     # State 3 tầng, KPI, ZNS & time-saved, localStorage v2, BroadcastChannel
├── utils/
│   ├── aiGuardrail.ts         # 3 chốt Guardrail real-time + gọi /api/refine-message & fallback cục bộ
│   └── scoreUtils.ts          # Tách/định dạng điểm số dùng cho Bước 3 & Modal 3A
├── components/
│   ├── HeaderBar.tsx          # Nhận diện Trợ lý chấm bài, Chia đôi 2 vai, Ví mẫu, Vai trò & Reset
│   ├── FocusedSidebar.tsx     # Focused Workspace Sidebar 248px morph giữa 7 mục gốc & Bước 4 + Mobile Drawer
│   ├── Step3ResultsView.tsx   # Bước 3 v1.15.12 (?step=results) + cầu nối sang Bước 4
│   ├── StudentDetailModal3A.tsx # Modal 3A xem chi tiết kết quả chấm từng học sinh
│   ├── Branch3BCommentsView.tsx # Nhánh 3B v1.15.12 (?step=comments) nhận xét hàng loạt
│   ├── ClassOverviewTable.tsx # Bảng tổng quan các lớp (xếp hạng ưu tiên theo tỷ lệ & số chờ)
│   ├── FilterBar.tsx          # KPI gọn + lọc 1 chạm (gồm Quá hạn > 72h) + tìm kiếm
│   ├── StudentTable.tsx       # Danh sách HS (bảng desktop + card mobile), Nhật ký sổ gọn, phân trang & dải ZNS
│   ├── GuardrailPanel.tsx     # Khối 3 chốt kiểm duyệt ("Kiểm tra an toàn trước khi dùng")
│   ├── ReminderDrawer.tsx     # Drawer soạn lời nhắn + Ghi chú AI + AI Trace Badge + GuardrailPanel
│   └── ParentSlipView.tsx     # Màn hình mô phỏng Phụ huynh (độc lập hoặc Chia đôi 2 vai)
├── App.tsx
├── index.css
└── main.tsx
```

---

## 4. Mô hình dữ liệu chuẩn (`src/types/tracker.ts`)

- `SlipStatus = 'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED'`
- `FilterStatus = 'ALL' | SlipStatus | 'OVERDUE_72H'`
- `ReminderScenario = 'REMIND_1' | 'REMIND_2' | 'THANK_YOU'`
- `MessageTone = 'neutral' | 'warm' | 'concise'`
- `ClassRoom` (`id`, `name`), `GradingBatch` (`id`, `classId`, `title`, `subject`, `gradedAt`), `StudentSlip` (gắn `classId` + `batchId`, `reminderCount`, `reminderLogs[]`, `daysSinceCreated`), `GuardrailCheck`, `RefineMessageResult` (có `source`, `provider: 'gemini' | 'local-template'`, `model`, `latencyMs`, `usedFallback`, `fallbackReason`).

### Quy ước dữ liệu mẫu (`src/data/mockData.ts`)
- **Lớp `5A1`:**
  - **Đợt 1 (`batch-5a1-gk1-toan` · 3 HS):** `Nguyễn Minh An (Mẫu)` (`CREATED_PENDING`, `daysSinceCreated: 1`), `Trần Gia Bảo (Mẫu)` (`CONFIRMED`, có `parentMessage`), `Lê Thảo Chi (Mẫu)` (`NOT_CREATED`) → KPI **`50%` (`1/2`)**.
  - **Đợt 2 (`batch-5a1-15p-tuan10` · 3 HS):** Cả 3 HS đều `CONFIRMED` → KPI **`100%` (`3/3`)**.
- **Lớp `5A2`:**
  - **Đợt 1 (`batch-5a2-gk1-toan` · 36 HS):** **`15 CONFIRMED`**, **`16 CREATED_PENDING`** (trong đó **`7` phiếu quá hạn `≥ 3` ngày / `> 72h`** đã có `reminderCount: 1`), **`5 NOT_CREATED`** → KPI **`48%` (`15/31`)**, phân trang 20 HS/trang (`Trang 1/2`, `Trang 2/2`).

---

## 5. Giao diện & Design Tokens (UI Overhaul v2 · Đồng bộ *Trợ lý chấm bài*)

- **Font:** `Be Vietnam Pro` (kèm fallback hệ thống), số liệu dùng `tabular-nums`.
- **Nền chính:** `#FAF9F6` | **Bề mặt thẻ:** `#FFFFFF`, viền mảnh `border-[#E6E2D6]/75`, bóng đổ nhẹ `shadow-[0_1px_3px_rgba(15,23,42,0.04)]`, bo góc `rounded-2xl` (`16px`).
- **Màu chữ:** Chính `slate-900` (`#0F172A`), phụ `slate-500` (`#64748B`).
- **Màu chủ đạo (Primary):** `#1F6E65` (hover `#185850`).
- **Màu trạng thái (Badges):**
  - `CONFIRMED`: nền `#ECFDF5`, chữ `#047857`
  - `CREATED_PENDING`: nền `#FFFBEB`, chữ `#B45309`
  - `NOT_CREATED`: nền `#F3F4F6`, chữ `#4B5563`
- **Màu cảnh báo Guardrail:** Đạt (`#047857` / `#ECFDF5`), Cảnh báo (`#B91C1C` / `#FEF2F2`), Chưa có nội dung (`#4B5563` / `#F3F4F6`).

---

## 6. Bộ Kiểm thử Nghiệm thu (QA Checklist v2.3)

| ID | Kịch bản kiểm thử | Kết quả kỳ vọng |
| :--- | :--- | :--- |
| **TC-01** | Mở `/` mặc định (`5A1` · `1280×720`) | KPI **50%** (`1/2 phiếu đã tạo`), không tính `Lê Thảo Chi (Mẫu)` vào mẫu số; Above-the-Fold bảng HS `<= 280px`; có banner mô phỏng & `0` lỗi console. |
| **TC-02** | Luồng MVP 4 bước & F5 Persistence | Lọc `Chờ xác nhận` → mở phiếu Minh An → nhập lời nhắn & xác nhận → quay lại tự xả filter, KPI `100% (2/2)` → **F5** giữ nguyên trạng thái, lời nhắn và `localStorage['tlcb_feedback_tracker_v2']` (`schemaVersion: 2`). |
| **TC-03** | Focused Sidebar Morph & Bước 3 (`/?step=results`) | Bấm `← Quay lại Trợ lý chấm bài` → hiện 7 mục menu gốc `v1.15.12` + Bước 3 → mở Modal 3A → bấm sang Bước 4 → cột trái chuyển lại Focused Sidebar mượt. |
| **TC-04** | Chia đôi 2 vai & Đồng bộ 2 tab live | Bấm `Chia đôi 2 vai` xác nhận phiếu bên phải thấy bên trái nhảy KPI tức thì; mở tab Phụ huynh song song trong cùng `BrowserContext` xác nhận xong bên tab 1 cập nhật live qua `BroadcastChannel`. |
| **TC-05** | Lớp `5A2` (36 HS), phân trang & lọc `Quá hạn > 72h` | Chuyển `5A2` thấy `Trang 1/2` ↔ `Trang 2/2`; bấm `Quá hạn > 72h (7)` tự reset về trang 1, hiện đúng 7 phiếu; dải ZNS hiện `1.750đ`, `tiết kiệm 56%` & `~111 phút/đợt`. |
| **TC-06** | Drawer AI, Guardrail 3 chốt & Offline (`1280×720`) | Mở Drawer thấy gọn ô nhập + `"Kiểm tra an toàn trước khi dùng"` + nút `"Ghi nhận..."` không cuộn dài; AI Trace Badge gọn mắt; bấm `"Thử câu vi phạm mẫu"` khóa cả `Sao chép` lẫn `Ghi nhận`; bật `setOffline(true)` chạy mượt `0` `pageErrors`. |
| **TC-07** | Mobile `390×844` & Reset dữ liệu mẫu | Kiểm tra `scrollWidth <= innerWidth` (`0` tràn ngang), mở/đóng Mobile Sidebar mượt; bấm Reset xóa sạch `v1`/`v2` và khôi phục dữ liệu mẫu ban đầu. |

---

## 7. Quy chế NDA & Khai báo S5
- Toàn bộ code phát triển sau Webinar 02/12/2026 trên repo GitHub Private; có `.aiignore` và `.cursorignore` chặn `00_BTC_ORIGINAL_DO_NOT_SHARE/` và `.env*`.
- Mọi thư viện trong `package.json`, Google Fonts, skills cộng đồng (`skills-lock.json`), Gemini API qua `/api/refine-message.ts` và các công cụ AI/MCP đều được khai báo đầy đủ trong `THIRD_PARTY.md` và cập nhật vào **Google Sheet S5**.
