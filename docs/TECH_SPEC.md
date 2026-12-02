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