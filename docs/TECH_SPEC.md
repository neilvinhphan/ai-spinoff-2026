# TECH SPEC · Module Theo dõi Phản hồi Phụ huynh (Parent Feedback Tracker)

- **Dự án:** Spin-off Module cho *Trợ lý chấm bài* (Đề 08 – AI Spin-off Hackathon 2026)
- **Đội thực hiện:** ComeForFood — Tech Lead: Vinh | Tech Support (Data/AI & QA): Tờ rung
- **Phiên bản:** v1.0 (MVP + Điểm cộng + AI Output Guardrail)
- **Mục tiêu triển khai:** Web App Frontend thuần, chạy mượt 100% offline/local với dữ liệu giả lập, deploy công khai trên Vercel trước 11:00 ngày 05/12/2026.

---

## 1. Mục tiêu sản phẩm & Quy tắc nghiệp vụ cốt lõi

### 1.1. Bài toán giải quyết
Giúp giáo viên sau mỗi đợt chấm bài có một bảng điều phối tập trung để nắm nhanh học sinh nào **chưa tạo phiếu**, **đã tạo phiếu nhưng chưa xác nhận**, hay **đã xác nhận kèm lời nhắn**, rút ngắn thao tác rà soát thủ công (~2 giờ/đợt).

### 1.2. Mô hình 3 trạng thái bắt buộc (State Machine)
Mỗi học sinh trong một đợt chấm chỉ thuộc đúng 1 trong 3 trạng thái:
1. `NOT_CREATED` — **Chưa tạo phiếu** *(chưa phát sinh phiếu kết quả)*.
2. `CREATED_PENDING` — **Đã tạo phiếu · Chưa xác nhận** *(đối tượng trọng tâm cần lọc và nhắc)*.
3. `CONFIRMED` — **Đã xác nhận** *(đã có thao tác xác nhận từ màn hình phụ huynh, kèm lời nhắn nếu có)*.

### 1.3. Quy tắc nghiệp vụ KHÔNG ĐƯỢC SAI (Business Invariants)
- **Quy tắc ngữ nghĩa (UI Copy):** Luôn hiển thị ghi chú rõ ràng rằng **"Đã tạo phiếu" KHÔNG đồng nghĩa với "Đã gửi" hay "Đã đọc"**. Tuyệt đối không dùng nhãn "Đã gửi", "Đã xem" hay "Tỷ lệ đã đọc".
- **Công thức KPI chuẩn:**
  `Tỷ lệ xác nhận (%) = (Số phiếu CONFIRMED / Số phiếu CREATED_PENDING + CONFIRMED) * 100`
  - *Lưu ý:* Mẫu số **chỉ tính số phiếu đã tạo**, không tính học sinh ở trạng thái `NOT_CREATED`.
  - *Edge case:* Nếu số phiếu đã tạo = `0`, hiển thị `0%` (tránh lỗi `NaN`).
- **Mục tiêu UX:** Giáo viên lọc và tìm thấy danh sách phiếu chưa xác nhận trong **≤ 15 giây** (tối đa 1–2 cú click từ màn hình chính).

---

## 2. Phạm vi kỹ thuật (Scope Matrix)

### P0 · MVP Bắt buộc (Phải pass 100% Checklist chấm điểm)
- [ ] Danh sách học sinh giả lập thể hiện đủ 3 trạng thái (tối thiểu 3 học sinh mẫu nổi bật ngay màn hình mặc định).
- [ ] Bộ lọc nhanh 1 chạm theo trạng thái (đặc biệt lọc riêng `CREATED_PENDING`) và xem được lời nhắn giả lập của phụ huynh.
- [ ] Màn hình **Mô phỏng Phụ huynh** mở đúng theo phiếu của từng học sinh → bấm **Xác nhận** + nhập lời nhắn giả lập.
- [ ] Đồng bộ tức thì về màn hình **Giáo viên** (đổi sang `CONFIRMED`, hiện đúng lời nhắn mới) và **giữ nguyên trạng thái sau khi tải lại trang (F5)** trên cùng trình duyệt.
- [ ] Nút **Reset dữ liệu mẫu** để đưa dữ liệu về trạng thái ban đầu phục vụ demo nhiều lần.

### P1 · Điểm cộng & Nâng hạng Xuất sắc (Ưu tiên làm sau khi P0 chạy mượt)
- [ ] **Thống kê theo lớp:** Cho phép chuyển đổi giữa 2 lớp giả lập (VD: `5A1`, `5A2`) và tự tính lại KPI tỷ lệ xác nhận theo lớp.
- [ ] **Mô phỏng nhắc lần 2:** Nút thao tác trên phiếu `CREATED_PENDING` để tăng `reminderCount`, lưu mốc `lastRemindedAt` vào `localStorage` (không gửi tin thật).
- [ ] **Mẫu lời nhắn soạn sẵn theo trạng thái + AI có kiểm soát đầu ra (Output Guardrail):**
  - Có sẵn mẫu câu theo ngữ cảnh (*Nhắc lần 1*, *Nhắc lần 2*, *Cảm ơn phụ huynh*).
  - Tính năng **AI tinh chỉnh lời nhắn** kèm hộp kiểm duyệt 3 tiêu chí tự động (*Không lộ điểm nhạy cảm / Giọng văn trung lập / Giáo viên duyệt cuối*) + cơ chế **Fallback cục bộ** khi không có mạng/API.
- [ ] **Gợi ý chi phí triển khai (nối với Business):** Hiển thị dòng ước tính nhẹ khi lọc nhóm chưa xác nhận: `Ước tính gửi Zalo ZNS: [số phiếu] × 250đ = [tổng tiền]`.

### P2 · KHÔNG LÀM (Out-of-Scope — Nghiêm cấm triển khai)
- Không gửi tin nhắn Zalo, SMS, Email hay chia sẻ đường dẫn thật qua Internet.
- Không xây hệ thống đăng nhập, xác thực phụ huynh hay phân quyền thật.
- Không kết nối cơ sở dữ liệu đám mây (Firebase/Supabase/Backend server).
- Không nhập tên, điểm số hay thông tin phụ huynh thật.

---

## 3. Kiến trúc & Tech Stack

- **Framework:** React 18+ (Vite) + TypeScript
- **Styling & Icons:** Tailwind CSS + `lucide-react`
- **State & Persistence:** React Context / Custom Hook (`useTrackerStore`) đồng bộ hai chiều với `window.localStorage` (key: `tlcb_feedback_tracker_v1`).
- **Routing:** Client-side state hoặc `react-router-dom` (hỗ trợ quay lại mượt mà giữa màn Giáo viên và Phụ huynh trên cùng một tab trình duyệt).
- **AI Layer (Optional + Fallback):**
  - Chế độ mặc định (Offline-safe): Rule-based template engine + Guardrail validator chạy 100% tại client.
  - Chế độ API (nếu gắn key): Gọi LLM qua endpoint cấu hình với `timeout = 4000ms`; nếu lỗi/timeout lập tức fallback về bộ mẫu cục bộ, đảm bảo **luồng demo chính không bao giờ phụ thuộc API**.
- **Hosting:** Vercel (Auto-deploy từ nhánh `main` của repo GitHub Private).

---

## 4. Cấu trúc thư mục mã nguồn

```text
src/
├── data/
│   ├── mockData.ts          # Dữ liệu mẫu (Tờ rung biên tập & kiểm duyệt)
│   └── messageTemplates.ts  # Bộ mẫu lời nhắn theo trạng thái & fallback AI
├── types/
│   └── tracker.ts           # Định nghĩa TypeScript interfaces
├── hooks/
│   └── useTrackerStore.ts   # Quản lý state, KPI calculations & localStorage sync
├── utils/
│   └── aiGuardrail.ts       # Kiểm soát đầu ra lời nhắn (PII/điểm nhạy cảm/giọng văn)
├── components/
│   ├── HeaderBar.tsx        # Thanh trên cùng đồng bộ app gốc + Nút Reset + Banner mô phỏng
│   ├── KpiSummaryCards.tsx  # 4 thẻ KPI (Tỷ lệ xác nhận, Đã xác nhận, Chưa xác nhận, Chưa tạo)
│   ├── FilterBar.tsx        # Bộ lọc 1 chạm theo trạng thái + Chọn lớp + Ước tính ZNS
│   ├── StudentTable.tsx     # Bảng/Card danh sách học sinh + Action mở màn phụ huynh / Nhắc
│   ├── ReminderDrawer.tsx   # Modal soạn mẫu lời nhắn + AI Guardrail + Mô phỏng nhắc lần 2
│   └── ParentSlipView.tsx   # Màn hình mô phỏng góc nhìn phụ huynh theo studentId
└── App.tsx
```

---

## 5. Mô hình dữ liệu (`src/types/tracker.ts`)

```ts
export type SlipStatus = 'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED';

export interface ClassRoom {
  id: string;              // VD: "5A1"
  name: string;            // VD: "Lớp 5A1"
  examTitle: string;       // VD: "Kiểm tra Giữa kỳ I – Môn Toán"
  examDate: string;        // VD: "02/12/2026"
}

export interface StudentSlip {
  id: string;              // VD: "hs-01"
  classId: string;         // VD: "5A1"
  studentCode: string;     // VD: "HS001"
  studentName: string;     // TÊN GIẢ LẬP 100% (VD: "Nguyễn Minh An (Mẫu)")
  parentName: string;      // VD: "Phụ huynh em Minh An"
  status: SlipStatus;
  scoreSummary?: string;   // VD: "8.5/10 – Hoàn thành tốt phần phân số"
  teacherNote?: string;    // Nhận xét giả lập từ phiếu gốc
  createdAt?: string;      // ISO string hoặc "02/12 08:30" (chỉ có khi != NOT_CREATED)
  confirmedAt?: string;    // Thời điểm phụ huynh bấm xác nhận
  parentMessage?: string;  // Lời nhắn giả lập của phụ huynh
  reminderCount: number;   // Số lần mô phỏng nhắc (0, 1, 2...)
  lastRemindedAt?: string; // Thời điểm mô phỏng nhắc gần nhất
}

export interface MessageTemplate {
  id: string;
  targetStatus: 'REMIND_1' | 'REMIND_2' | 'THANK_YOU';
  label: string;
  tone: 'neutral' | 'warm' | 'concise';
  content: string;         // Hỗ trợ biến {{studentName}}, {{examTitle}}
}

export interface GuardrailCheck {
  noSensitiveScoreExposed: boolean; // Không tự ý chèn điểm số nhạy cảm vào tin nhắc chung
  politeNeutralTone: boolean;       // Không chứa từ ngữ tiêu cực/gây áp lực
  noRealContactInfo: boolean;       // Không chứa SĐT/email/link thật
  warnings: string[];
}
```

### Dữ liệu mẫu tối thiểu bắt buộc (`mockData.ts`)
Lớp mặc định **`5A1`** phải đặt sẵn **3 học sinh đầu tiên** phủ đúng 3 trạng thái để BGK test checklist ngay trong 10 giây (có thể thêm 3–5 học sinh nữa hoặc thêm lớp `5A2` để biểu đồ thống kê sinh động):

| STT | Học sinh giả lập | Trạng thái mặc định | Ghi chú |
| :--- | :--- | :--- | :--- |
| 1 | Nguyễn Minh An *(Mẫu)* | `CREATED_PENDING` | Đã tạo phiếu, chưa xác nhận (`reminderCount: 0`) — dùng để demo lọc & chuyển sang màn phụ huynh. |
| 2 | Trần Gia Bảo *(Mẫu)* | `CONFIRMED` | Đã xác nhận, có sẵn `parentMessage`: *"Gia đình đã xem kết quả, cảm ơn cô đã nhận xét chi tiết!"* |
| 3 | Lê Thảo Chi *(Mẫu)* | `NOT_CREATED` | Chưa tạo phiếu — kiểm chứng không bị cộng vào mẫu số công thức Tỷ lệ xác nhận. |

---

## 6. Đặc tả màn hình & Luồng tương tác (UI/UX Flows)

### 6.1. Giao diện đồng bộ sản phẩm gốc (Design Tokens)
Bám theo nhận diện thị giác của *Trợ lý chấm bài* để tạo cảm giác module cắm trực tiếp vào hệ thống:
- **Nền chính:** Kem nhạt `#F7F5EE` | **Bề mặt thẻ (Card):** Trắng `#FFFFFF`, viền `#E6E2D6`, bo góc `12px–16px`.
- **Màu chủ đạo (Primary):** Xanh ngọc đậm `#1F6E65` (hover `#185850`).
- **Màu trạng thái (Badges):**
  - `CONFIRMED`: Nền `#ECFDF5` / Chữ `#047857` (Xanh lá)
  - `CREATED_PENDING`: Nền `#FFFBEB` / Chữ `#B45309` (Vàng cam)
  - `NOT_CREATED`: Nền `#F3F4F6` / Chữ `#4B5563` (Xám)
- **Layout:** Responsive (Mobile-first gọn như app gốc, mở trên laptop phóng rộng đẹp dạng Dashboard 1280px).

### 6.2. Thành phần cố định (Global Chrome)
- **Banner nhỏ trên cùng:** *"Chế độ mô phỏng · Dữ liệu giả lập cục bộ trên trình duyệt · Không gửi tin nhắn thật & không thay thế cơ chế bảo mật triển khai thực tế."*
- **Thanh điều hướng đầu trang:** Logo *Trợ lý chấm bài*, hiển thị vai trò đang xem (`Giáo viên` / `Mô phỏng Phụ huynh`), và nút **`Reset dữ liệu mẫu`** (kèm xác nhận nhanh để xóa key `localStorage` và khôi phục `mockData`).

### 6.3. Màn hình 1 · Bảng theo dõi Giáo viên (`TeacherDashboard`)
1. **Bộ chọn Lớp & Đợt chấm:** Tabs hoặc Dropdown (`Lớp 5A1` | `Lớp 5A2`).
2. **Thanh KPI (4 thẻ):**
   - **Tỷ lệ xác nhận:** Hiển thị nổi bật `XX%` kèm dòng phụ `Y / Z phiếu đã tạo` và tooltip/ghi chú nhỏ *"Không phải tỷ lệ đã gửi hay đã đọc"*.
   - **Đã xác nhận** (`CONFIRMED`), **Chờ xác nhận** (`CREATED_PENDING`), **Chưa tạo phiếu** (`NOT_CREATED`).
3. **Thanh lọc 1 chạm (`FilterBar`):**
   - Các nút pill hiển thị kèm số lượng: `Tất cả` | **`Chưa xác nhận (n)`** *(đặt nổi bật để đạt KPI tìm ≤ 15s)* | `Đã xác nhận (n)` | `Chưa tạo phiếu (n)`.
   - Khi lọc `Chưa xác nhận`, hiển thị 1 dòng phụ: *"Ước tính gửi nhắc qua Zalo ZNS: n × 250đ = ...đ (giả định)"*.
4. **Danh sách học sinh (`StudentTable`):**
   - Cột/Thông tin: Học sinh · Trạng thái (Badge) · Lời nhắn phụ huynh (xem nhanh hoặc mở đầy đủ) · Lần nhắc (`Nhắc lần 1/2`) · Hành động.
   - **Hành động theo trạng thái:**
     - `NOT_CREATED`: Nút phụ *"Tạo phiếu (mô phỏng)"* (chuyển sang `CREATED_PENDING`, cập nhật ngay mẫu số KPI).
     - `CREATED_PENDING`: Nút chính **`Mở màn hình Phụ huynh`** (chuyển sang Màn hình 2 của đúng `studentId` đó) + Nút phụ **`Soạn nhắc / Nhắc lần 2`** (mở Drawer mẫu tin & AI Guardrail).
     - `CONFIRMED`: Nút **`Xem lời nhắn`** + Nút **`Cảm ơn (mẫu)`**.

### 6.4. Màn hình 2 · Mô phỏng Phụ huynh (`ParentSlipView`)
- **Dải cảnh báo rõ ràng:** *"Đang mô phỏng góc nhìn Phụ huynh của em [Tên học sinh] — Chỉ dùng cho mục đích trình diễn trên cùng thiết bị."*
- **Thẻ phiếu kết quả giả lập:** Đợt chấm, điểm số giả lập, nhận xét mẫu của giáo viên.
- **Khu vực phản hồi:**
  - Ô nhập `textarea`: *"Lời nhắn gửi giáo viên (giả lập)"* + 2–3 nút gợi ý nhanh cho tiện bấm demo (VD: *"Gia đình đã xem và sẽ nhắc con ôn thêm phần hình học"*).
  - Nút chính **`Xác nhận đã xem phiếu`**.
- **Hành vi khi bấm Xác nhận:**
  1. Cập nhật `status = 'CONFIRMED'`, lưu `parentMessage`, gán `confirmedAt = thời gian hiện tại`.
  2. Ghi ngay toàn bộ state vào `localStorage`.
  3. Hiển thị thông báo xác nhận thành công + nút **`Quay lại bảng Giáo viên`** (tự động highlight dòng học sinh vừa cập nhật trong 2 giây).

### 6.5. Drawer · Mẫu lời nhắn & AI Guardrail (`ReminderDrawer`)
- Chọn nhanh kịch bản: `Nhắc nhẹ lần 1` | `Mô phỏng nhắc lần 2` | `Cảm ơn phụ huynh`.
- Nút **`AI tinh chỉnh lời nhắn`** (có chọn giọng văn: *Lịch sự* / *Ngắn gọn* / *Thân thiện*):
  - Sinh nội dung mới (gọi API nếu bật hoặc bộ quy tắc cục bộ khi offline).
  - Chạy hàm `runGuardrailCheck(text)` và hiển thị **3 đèn xanh/vàng kiểm soát đầu ra**:
    1. `[✓]` Không tự động lộ điểm số nhạy cảm
    2. `[✓]` Giọng văn trung lập, không gây áp lực
    3. `[✓]` Không chứa SĐT/đường dẫn thật
- Bắt buộc giáo viên xem lại ô text (có thể sửa tay — *Human-in-the-loop*), sau đó bấm **`Ghi nhận mô phỏng nhắc`** → tăng `reminderCount`, lưu `lastRemindedAt` vào `localStorage` và hiện toast *"Đã ghi nhận mô phỏng nhắc lần X (không gửi tin thật)"*.

---

## 7. Tiêu chí nghiệm thu & QA Checklist (Tờ rung kiểm thử)

| ID | Kịch bản kiểm thử (Test Case) | Kết quả kỳ vọng |
| :--- | :--- | :--- |
| **TC-01** | Mở link deploy lần đầu trên trình duyệt ẩn danh | Hiển thị đủ 3 trạng thái ở lớp mặc định; banner mô phỏng rõ ràng; không có lỗi console. |
| **TC-02** | Bấm giờ thao tác lọc `Chưa xác nhận` | Hoàn thành trong **≤ 15 giây** (mục tiêu thực tế: ≤ 3 giây bằng 1 cú click). |
| **TC-03** | Kiểm tra công thức KPI | Với 1 `CONFIRMED`, 1 `CREATED_PENDING`, 1 `NOT_CREATED` → Tỷ lệ xác nhận phải là **50%** (`1/2`), KHÔNG phải `33%` (`1/3`). |
| **TC-04** | Luồng xác nhận 2 vai (MVP Core) | Từ phiếu `CREATED_PENDING` mở màn Phụ huynh → nhập lời nhắn → bấm Xác nhận → quay lại bảng Giáo viên thấy đổi sang `CONFIRMED` & hiện đúng lời nhắn. |
| **TC-05** | Độ bền trạng thái (F5 Reload) | Nhấn **F5 / Tải lại trang** ngay sau TC-04 → trạng thái `CONFIRMED`, lời nhắn mới và số lần nhắc vẫn giữ nguyên. |
| **TC-06** | Nút Reset dữ liệu mẫu | Bấm Reset → dữ liệu quay về đúng bộ `mockData` ban đầu, F5 lại vẫn ở trạng thái ban đầu. |
| **TC-07** | Chế độ Offline (tắt mạng sau khi tải trang) | Toàn bộ luồng TC-01 đến TC-06 và tính năng mẫu lời nhắn/Guardrail vẫn chạy mượt, không treo app. |
| **TC-08** | Kiểm thử đa thiết bị | Mở trên máy lạ (laptop + điện thoại) không vỡ bố cục, nút bấm đủ lớn. |

---

## 8. Phân công nhánh Tech & Tuân thủ Quy chế (S5 / NDA)

- **Vinh (Tech Lead):** Khởi tạo repo GitHub Private + kết nối Vercel, dựng khung UI đồng bộ app gốc, code `useTrackerStore` (`localStorage`), luồng 2 vai và `ReminderDrawer` + Guardrail.
- **Tờ rung (Tech Support):** Soạn dữ liệu mẫu giàu ngữ cảnh cho 2 lớp (`mockData.ts`) và bộ 6–9 mẫu câu nhắc (`messageTemplates.ts`), chạy kiểm thử đủ 8 test cases ở Mục 7 trên máy lạ, và quay sẵn 2 video dự phòng (**≤ 90s** cho Chặng 1, **≤ 60s** cho Chặng 3).
- **Khai báo S5 theo thời gian thực:** Bất kỳ công cụ AI nào dùng để sinh code/UI, thư viện npm nào mới cài (`tailwindcss`, `lucide-react`...) phải điền ngay vào Google Sheet **S5** của đội (quên khai báo bị trừ 10 điểm).