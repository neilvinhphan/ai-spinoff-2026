# TECH SPEC (v2.2) · Module Theo dõi Phản hồi Phụ huynh (Parent Feedback Tracker)

- **Dự án:** Spin-off Module cho *Trợ lý chấm bài v1.15.9* (Đề 08 – AI Spin-off Innovation Hackathon 2026)
- **Đội thực hiện:** ComeForFood — Tech Lead: Vinh | Tech Support (Data/AI & QA): Tờ rung
- **Phiên bản:** v2.2 (Kiến trúc 3 tầng · Đồng bộ 2 tab live · Vercel Serverless Gemini Proxy · Schema `localStorage` v2)
- **Mục tiêu triển khai:** Web App SPA (React 19 + Vite + TypeScript + Tailwind CSS v4) kết hợp Vercel Serverless AI Proxy mỏng (`/api/refine-message.ts`), chạy mượt 100% offline/local với `localStorage`, deploy công khai trên Vercel.

## Những điểm nâng cấp từ v2.0 lên v2.2
1. **Kiến trúc 3 tầng (`ClassRoom -> GradingBatch -> StudentSlip`):** Khớp đúng quy trình gốc *Trợ lý chấm bài v1.15.9* (`Đề bài → Chấm bài → Kết quả → Bước 4 · Phản hồi PH`). Lớp `5A1` có **2 đợt chấm** để kiểm chứng chuyển đợt & trường hợp KPI `100%`; lớp `5A2` có **36 học sinh giả lập** (phân trang `20 HS/trang` + `resetPageKey`) mô phỏng sát sĩ số lớp thực tế.
2. **Tương tác 2 tab song song (Zero Cloud DB):** Hỗ trợ mở màn hình Phụ huynh ở tab mới (`target="_blank"`) và đồng bộ tức thì hai chiều qua `BroadcastChannel('tlcb_feedback_sync_v2')` + sự kiện `storage`, kèm giữ ngữ cảnh trên URL query (`?class=...&batch=...&tab=...&view=...&student=...`) khi nhấn **F5**.
3. **Lọc `Quá hạn > 72h` & Cầu nối Business:** Nút lọc 1 chạm `Quá hạn > 72h` (`OVERDUE_72H`) đi kèm dải ước tính chi phí Zalo ZNS (`250đ/tin`, so sánh gửi toàn bộ phiếu chờ vs chỉ nhắc phiếu quá hạn `> 72h`) và ước tính thời gian rà soát tiết kiệm (`~111 phút/đợt` ở quy mô 36 HS).
4. **Vercel Serverless AI Proxy thật + AI Trace Badge + Offline Fallback:** Tạo `api/refine-message.ts` gọi **Gemini REST API** (`gemini-2.5-flash`) bằng `process.env.GEMINI_API_KEY` phía server (TUYỆT ĐỐI không dùng `VITE_*`), `vercel.json` loại trừ `/api/` khỏi SPA fallback. Trên UI bổ sung ô **`Ghi chú thêm cho AI (tùy chọn)`**, thẻ trích dẫn `parentMessage` khi phiếu đã `CONFIRMED`, **AI Trace Badge** minh bạch nguồn/model/latency, và tách `GuardrailPanel.tsx` nén gọn cho viewport `1280×720`.
5. **Nâng cấp `localStorage` lên Schema `v2`:** Chuyển key sang `tlcb_feedback_tracker_v2` dạng `{ schemaVersion: 2, slips }`, kiểm tra tính hợp lệ từng `StudentSlip` (`classId`, `batchId` thuộc `MOCK_BATCHES`) và từng `ReminderLogItem`; nút **Reset dữ liệu mẫu** xóa sạch cả `v1` cũ lẫn `v2`.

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
| Trạng thái / Tình huống | Hành vi chốt trong v2.2 |
| :--- | :--- |
| Học sinh ở `NOT_CREATED` | Hiển thị nút **"Tạo phiếu (mô phỏng)"**. Khi bấm: chuyển sang `CREATED_PENDING`, gán `createdAt = thời gian hiện tại`, `daysSinceCreated = 0`, cập nhật mẫu số KPI và lưu `localStorage`. |
| Học sinh ở `CREATED_PENDING` | Hiển thị nút chính **"Mở màn hình Phụ huynh"** + nút mở tab song song (`SquareArrowOutUpRight`) và nút phụ **"Soạn nhắc"** (khi `reminderCount === 0`) hoặc **"Mô phỏng nhắc lần 2"** (khi `reminderCount >= 1`). |
| Logic Nhắc lần 1 vs. Nhắc lần 2 | `Đã tạo phiếu` bắt đầu với `reminderCount = 0`. Ghi nhận mô phỏng nhắc sẽ tăng `reminderCount` lên `1`, `2`... và nối mốc thời gian kèm nội dung vào Nhật ký sổ gọn (`CollapsibleMiniLog`). |
| Học sinh đã `CONFIRMED` | Cho phép xem lại lời nhắn (`Xem lời nhắn`), mở Drawer ở chế độ `THANK_YOU` (**"Cảm ơn (mẫu)"**, đọc trực tiếp `parentMessage`), hoặc mở lại màn hình Phụ huynh (**"Xem / sửa phiếu"**) để cập nhật lời nhắn giả lập (có checkbox bảo vệ khi xóa trắng lời nhắn cũ). |
| Dữ liệu `localStorage` bị lỗi / schema cũ | Hàm `parsePersistedSlips()` bọc trong `try/catch`, bắt buộc `schemaVersion === 2` và kiểm tra từng phần tử `StudentSlip` + `reminderLogs`; nếu sai hoặc hỏng thì tự fallback về `INITIAL_SLIPS` mà không crash app. |

---

## 2. Phạm vi triển khai (Scope & Priority)

### P0 · MVP Bắt buộc
- Lớp mặc định `5A1` · Đợt 1 (`Kiểm tra Giữa kỳ I – Môn Toán`) hiển thị đủ 3 học sinh phủ đúng 3 trạng thái (`CREATED_PENDING`, `CONFIRMED`, `NOT_CREATED`) với KPI `50%` (`1/2 phiếu đã tạo`).
- Thanh lọc 1 chạm (`Tất cả`, `Chưa xác nhận`, `Quá hạn > 72h`, `Đã xác nhận`, `Chưa tạo phiếu`) và hiển thị lời nhắn giả lập của phiếu đã xác nhận.
- Màn hình **Mô phỏng Phụ huynh** mở theo `studentId` (cùng tab hoặc tab song song) → nhập lời nhắn giả lập → bấm **Xác nhận đã xem phiếu** → đồng bộ trực tiếp về bảng Giáo viên (`CONFIRMED`, hiện lời nhắn, highlight 2 giây).
- Đồng bộ với `localStorage` (`tlcb_feedback_tracker_v2`) + URL query persistence; nhấn **F5** ở cả màn Giáo viên lẫn màn Phụ huynh đều giữ nguyên ngữ cảnh và dữ liệu.
- Header hiển thị rõ chế độ mô phỏng cục bộ + nút **Reset dữ liệu mẫu** (có bước xác nhận, xóa cả `v1` lẫn `v2`).

### P1 · Tính năng Điểm cộng & AI Guardrail mức Xuất sắc
- **Điểm cộng 1 · Điều phối đa lớp, đa đợt & Cầu nối Business:**
  - Chuyển đổi giữa tab **Điều phối lớp đang chọn** (chọn Lớp + Đợt chấm) và tab **Tổng quan các lớp** (`ClassOverviewTable`, xếp hạng lớp có tỷ lệ thấp/nhiều phiếu chờ lên đầu).
  - Lớp `5A1` có 2 đợt (`batch-5a1-gk1-toan` `50%` và `batch-5a1-15p-tuan10` `100%`); lớp `5A2` có 36 HS (`48%`, phân trang `20 HS/trang`).
  - Lọc 1 chạm **`Quá hạn > 72h`** và dải **`operational-impact-strip`**: tính chi phí Zalo ZNS giả định `250đ/tin` (so sánh nhắc toàn bộ chờ vs chỉ nhắc quá hạn `> 72h`, ví dụ ở `5A2` tiết kiệm `56%`) và ước tính thời gian rà soát tiết kiệm (`~111 phút/đợt` ở `5A2`, dựa trên định mức giả định 2 giờ/đợt ~36 HS).
- **Điểm cộng 2 · Mô phỏng nhắc lần 2 & Nhật ký sổ gọn (`CollapsibleMiniLog`):**
  - Theo dõi từng mốc: `Đã tạo phiếu` → `Mô phỏng nhắc lần 1/2...` → `PH xác nhận` → `Cảm ơn (mẫu)`.
  - Màn hình Phụ huynh cũng hiển thị danh sách lời nhắn mô phỏng từ giáo viên (`parent-teacher-messages`).
- **Điểm cộng 3 · Serverless Gemini Proxy + AI Trace Badge + Guardrail 3 chốt (`GuardrailPanel.tsx`):**
  - Drawer soạn tin theo kịch bản (`REMIND_1`, `REMIND_2`, `THANK_YOU`) × 3 giọng văn (`Lịch sự`, `Ngắn gọn`, `Thân thiện`).
  - Ô **`Ghi chú thêm cho AI (tùy chọn)`** và thẻ trích dẫn lời nhắn phụ huynh (khi phiếu `CONFIRMED`) giúp AI bám sát ngữ cảnh thực tế.
  - Nút **`AI tinh chỉnh lời nhắn`** gọi `POST /api/refine-message` (`timeout = 4000ms` phía client, `3500ms` phía server); khi offline, thiếu `GEMINI_API_KEY` server, timeout hoặc lỗi HTTP tự động rơi về bộ mẫu cục bộ (`appendSafeTeacherNote`) và hiển thị **AI Trace Badge** minh bạch.
  - **`GuardrailPanel.tsx`** chạy real-time 3 chốt an toàn (lộ điểm số, từ ngữ tiêu cực/gây áp lực, SĐT/email/URL thật); khi ô rỗng hiển thị trạng thái trung tính, khi vi phạm hiện cảnh báo đỏ và khóa cả nút **`Sao chép`** lẫn **`Ghi nhận mô phỏng...`**.
  - Nút **`Thử chèn lỗi để test Guardrail`** chèn câu mẫu vi phạm cả 3 tiêu chí để kiểm thử và trình diễn trực tiếp.

### P2 · Out-of-Scope (Cấm tuyệt đối)
- Không Backend nghiệp vụ, không Firebase/Supabase/Cloud DB, không Auth/Login.
- Không đưa API key vào `VITE_*` phía trình duyệt.
- Không gửi Zalo, SMS, Email hay tạo link chia sẻ thật qua Internet.
- Không dùng tên, điểm số hay thông tin học sinh/phụ huynh thật.

---

## 3. Kiến trúc, Tech Stack & Cấu trúc thư mục

- **Stack:** React 19 + Vite 8 + TypeScript 5.9 + Tailwind CSS v4 + `lucide-react`.
- **AI Proxy:** `api/refine-message.ts` (Web Fetch handler chuẩn Vercel `export async function POST(request: Request)`, không cài `@vercel/node`, gọi Gemini REST API bằng `fetch` native).
- **Persistence & Sync:** `useTrackerStore.ts` đọc/ghi `localStorage` key `tlcb_feedback_tracker_v2` (`{ schemaVersion: 2, slips }`), đồng bộ liên tab qua `BroadcastChannel('tlcb_feedback_sync_v2')` + `storage` event.
- **Vercel Rewrite (`vercel.json`):** Loại trừ `/api/`, tài nguyên tĩnh có phần mở rộng và module nội bộ của Vite (phục vụ cả `vercel dev` lẫn production) khỏi SPA fallback:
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
api/
└── refine-message.ts          # Vercel Serverless AI Proxy gọi Gemini REST API (server-side key)
src/
├── data/
│   ├── mockData.ts            # 2 lớp (5A1: 2 đợt × 3 HS; 5A2: 36 HS) & câu trả lời mẫu PH
│   └── messageTemplates.ts    # Bộ mẫu 3 kịch bản × 3 giọng văn + biến thể offline-safe
├── types/
│   └── tracker.ts             # TypeScript interfaces chuẩn v2.2
├── hooks/
│   └── useTrackerStore.ts     # State 3 tầng, KPI, ZNS & time-saved, localStorage v2, BroadcastChannel
├── utils/
│   └── aiGuardrail.ts         # 3 chốt Guardrail real-time + gọi /api/refine-message & fallback cục bộ
├── components/
│   ├── HeaderBar.tsx          # Nhận diện Trợ lý chấm bài, badge vai trò & nút Reset dữ liệu mẫu
│   ├── ClassComparisonBar.tsx # Thanh luồng v1.15.9, chuyển tab, combobox lớp & chọn đợt chấm
│   ├── ClassOverviewTable.tsx # Bảng tổng quan các lớp (xếp hạng ưu tiên theo tỷ lệ & số chờ)
│   ├── KpiSummaryCards.tsx    # 4 thẻ KPI chuẩn công thức + chú thích ngữ nghĩa
│   ├── FilterBar.tsx          # Lọc 1 chạm (gồm Quá hạn > 72h), tìm kiếm, dải ZNS & thời gian tiết kiệm
│   ├── StudentTable.tsx       # Danh sách HS (bảng desktop + card mobile), Nhật ký sổ gọn, phân trang 20 HS
│   ├── GuardrailPanel.tsx     # Khối 3 chốt kiểm duyệt đầu ra + hộp cảnh báo vi phạm
│   ├── ReminderDrawer.tsx     # Drawer soạn lời nhắn + Ghi chú AI + AI Trace Badge + GuardrailPanel
│   └── ParentSlipView.tsx     # Màn hình mô phỏng Phụ huynh (xác nhận, cập nhật lời nhắn, đọc tin nhắc)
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

## 5. Giao diện & Design Tokens (Đồng bộ *Trợ lý chấm bài*)

- **Nền chính:** `#F7F5EE` | **Bề mặt thẻ:** `#FFFFFF`, viền `#E6E2D6`, bo góc `12px–16px`.
- **Màu chủ đạo (Primary):** `#1F6E65` (hover `#185850`).
- **Màu trạng thái (Badges):**
  - `CONFIRMED`: nền `#ECFDF5`, chữ `#047857`
  - `CREATED_PENDING`: nền `#FFFBEB`, chữ `#B45309`
  - `NOT_CREATED`: nền `#F3F4F6`, chữ `#4B5563`
- **Màu cảnh báo Guardrail:** Đạt (`#047857` / `#ECFDF5`), Cảnh báo (`#B91C1C` / `#FEF2F2`), Chưa có nội dung (`#4B5563` / `#F3F4F6`).

---

## 6. Bộ Kiểm thử Nghiệm thu (QA Checklist v2.2)

| ID | Kịch bản kiểm thử | Kết quả kỳ vọng |
| :--- | :--- | :--- |
| **TC-01** | Mở ứng dụng mặc định | Mở lớp `5A1` · Đợt 1 đủ 3 trạng thái, banner mô phỏng rõ ràng, không lỗi console. |
| **TC-02** | Công thức KPI lớp `5A1` | Hiển thị **50%** (`1/2 phiếu đã tạo`), không tính `Lê Thảo Chi (Mẫu)` vào mẫu số. |
| **TC-03** | Luồng MVP 4 bước | Lọc `Chưa xác nhận` → mở màn Phụ huynh của `5a1-01` → nhập lời nhắn → Xác nhận → bảng Giáo viên đổi sang `CONFIRMED`, KPI lên `100% (2/2)`. |
| **TC-04** | Bền vững Schema v2 & URL sau F5 | Reload **F5** ở cả màn Giáo viên lẫn màn Phụ huynh giữ nguyên view, trạng thái, lời nhắn; `localStorage['tlcb_feedback_tracker_v2']` có `schemaVersion: 2`. |
| **TC-05** | Đồng bộ 2 tab live | Mở tab Phụ huynh song song qua nút trên dòng → xác nhận ở tab 2 → tab 1 tự cập nhật sang `CONFIRMED` & KPI tăng ngay không cần reload. |
| **TC-06** | Lớp `5A2` (36 HS), phân trang & lọc `Quá hạn > 72h` | Chuyển `5A2` thấy `Trang 1/2`, chuyển `Trang 2/2`, bấm `Quá hạn > 72h (7)` tự reset về trang 1, hiện đúng 7 phiếu; dải ZNS hiện `16 phiếu = 4.000đ` vs `7 phiếu = 1.750đ` (`tiết kiệm 56%`). |
| **TC-07** | Mô phỏng nhắc lần 2 & Nhật ký | Trên phiếu `CREATED_PENDING` đã nhắc 1 lần ở `5A2`, bấm `Mô phỏng nhắc lần 2` → ghi nhận → Nhật ký thêm mốc lần 2, F5 vẫn còn. |
| **TC-08** | Drawer `1280×720`, AI Proxy / Fallback, Trace Badge & Guardrail | Nhập `Ghi chú thêm cho AI`, bấm `AI tinh chỉnh lời nhắn` → hiện AI Trace Badge; bấm `Thử chèn lỗi để test Guardrail` → 3 chốt đỏ, khóa cả `Sao chép` lẫn `Ghi nhận`; mở `Cảm ơn (mẫu)` trên phiếu `CONFIRMED` thấy thẻ trích dẫn `parentMessage`. |
| **TC-09** | Tạo phiếu mô phỏng (`NOT_CREATED`) | Bấm `Tạo phiếu (mô phỏng)` trên `5a1-03` → chuyển sang `CREATED_PENDING`, mẫu số KPI tăng thêm 1. |
| **TC-10** | Reset dữ liệu mẫu | Xóa sạch cả key `tlcb_feedback_tracker_v1` cũ lẫn `tlcb_feedback_tracker_v2`, nạp lại dữ liệu gốc cho cả 2 lớp, phát `SLIPS_RESET` qua `BroadcastChannel`. |
| **TC-11** | Chế độ Offline (`setOffline(true)`) | Toàn bộ thao tác lọc, tạo phiếu, AI tinh chỉnh (Offline-safe Fallback) và Guardrail chạy mượt 100%, không treo màn hình hay uncaught error. |

---

## 7. Quy chế NDA & Khai báo S5
- Toàn bộ code phát triển sau Webinar 02/12/2026 trên repo GitHub Private; có `.aiignore` và `.cursorignore` chặn `00_BTC_ORIGINAL_DO_NOT_SHARE/` và `.env*`.
- Mọi thư viện trong `package.json`, skills cộng đồng (`skills-lock.json`), Gemini API qua `/api/refine-message.ts` và các công cụ AI/MCP sử dụng đều phải cập nhật đầy đủ vào **Google Sheet S5**.
