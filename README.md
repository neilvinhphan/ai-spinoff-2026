# Trợ lý chấm bài · Đồng hành cùng con (Đề 08 — Parent Feedback Tracker)

> **Module Spin-off của *Trợ lý chấm bài v1.15.12*** · Đội **ComeForFood** (Tech Lead: Vinh · Data/AI & QA: Trung) · AI Spin-off Innovation Hackathon 2026.

---

## 1. Tổng quan sản phẩm

**Đồng hành cùng con (Parent Feedback Tracker)** là **Bước 4** nối tiếp trực tiếp quy trình chấm bài của *Trợ lý chấm bài v1.15.12* (`Đề bài` → `Chấm bài` → `Kết quả` → **`Đồng hành cùng con`**).

- **Vấn đề giải quyết:** Sau khi giáo viên tạo phiếu kết quả từ **Bước 3 (`/?step=results`, `Step3ResultsView` + `StudentDetailModal3A`)**, giáo viên thường phải dò thủ công trên Zalo từng phụ huynh để biết ai đã xác nhận, ai cần nhắc lại, dễ sót học sinh hoặc vô tình tạo áp lực về điểm số.
- **Giá trị cốt lõi:**
  - Lọc danh sách học sinh **Chờ xác nhận** hoặc **Quá hạn > 72h** chỉ trong **1 chạm (≤ 15 giây)**.
  - Tách bạch rõ trạng thái **Đã tạo phiếu** với **Đã xác nhận**, tính KPI trung thực trên phiếu đã tạo.
  - Chuẩn hóa lời nhắn nhắc phụ huynh theo cơ chế **2 tầng**: Lần 1 dùng AI tinh chỉnh kèm **Guardrail 3 chốt an toàn**; từ Lần 2 trở đi chuyển sang **Thông báo tự động từ Hệ thống (1 chạm)** để giảm áp lực tâm lý giữa giáo viên và gia đình.

---

## 2. Đường dẫn Demo & Hướng dẫn kiểm thử nhanh cho BGK (60 giây)

- **Demo trực tuyến (Vercel):** https://ai-spinoff-2026.vercel.app/
- **Video dự phòng (Google Drive — bản Ch1 90s & Ch3 60s):** https://drive.google.com/drive/folders/1U2YLRWCgUTHLLNR7eFC5J_6en8SXzf1O?usp=drive_link

### Bảng hướng dẫn kiểm thử nhanh (Checklist MVP)

| Kịch bản | Thao tác thực hiện trên giao diện | Kết quả kỳ vọng |
| :--- | :--- | :--- |
| **1. MVP 4 bước chuẩn (`5A1` + F5)** | Mở `/` (mặc định lớp `5A1`, `50%` = `1/2`) → bấm **`Chờ xác nhận (1)`** → bấm **`Phiếu PH`** trên dòng `Nguyễn Minh An` → nhập lời nhắn → bấm **`Xác nhận đã xem phiếu`** → bấm **`Về bảng GV`** | Phiếu chuyển sang **`Đã xác nhận`**, KPI tăng lên **`100%`** (`2/2`), lời nhắn hiển thị trong nhật ký; bấm **F5** giữ nguyên trạng thái, lời nhắn và URL. |
| **2. Tạo phiếu & Mẫu số KPI (`5A1`)** | Ở `5A1`, bấm **`Tạo phiếu`** ở dòng `Lê Thảo Chi` (`Chưa tạo`) | Mẫu số KPI tăng từ `2` lên `3`, tỷ lệ tính lại chính xác **`67%`** (`2/3`). |
| **3. Chia đôi 2 vai & Đồng bộ 2 tab** | Bấm **`Chia đôi 2 vai`** trên header (desktop `>= 1280px`) hoặc icon 2 cột trên dòng; hoặc bấm icon mở tab song song | Cột trái bảng GV, cột phải là **`ParentSlipView`**; xác nhận bên phải cập nhật KPI bên trái tức thì. Mở 2 tab cùng trình duyệt đồng bộ live qua `BroadcastChannel`. |
| **4. Đa lớp, tìm không dấu & ZNS (`5A2`)** | Chọn **`Lớp 5A2`** (`36 HS`, KPI `48%`) → chuyển **`Trang 1/2`** / **`Trang 2/2`** → gõ `"khanh linh"` vào ô tìm kiếm → bấm **`Quá hạn > 72h (7)`** → bấm **`Chọn > 72h (7)`** | Tìm tiếng Việt không dấu chính xác; lọc ra đúng `7` phiếu quá hạn; thanh thao tác nổi hiển thị ước tính ZNS **`1.750đ`** (`250đ/tin`) và nút **`Nhắc hệ thống 1 chạm (7)`**. |
| **5. Nhắc 2 tầng & Guardrail 3 chốt** | Bấm **`Nhắc PH`** ở phiếu chưa nhắc (`5a2-08`) → bấm **`Thử mẫu lỗi`** → bấm **`Mẫu gốc`** → bấm **`AI tinh chỉnh`** → bấm **`Lưu nhắc lần 1`** → bấm tiếp **`Nhắc lần 2`** / **`Nhắc lần 3`** | Khi có lỗi (lộ điểm, áp lực, SĐT/link), khóa cả **`Sao chép`** lẫn **`Lưu nhắc`**. Lần 2+ chạy **1 chạm không popup** và hiển thị thẻ hệ thống trung lập trên màn Phụ huynh. |
| **6. Hộp thư `Lời nhắn PH` & Reset** | Mở mục **`Lời nhắn PH`** trên thanh trái (hoặc thanh đáy mobile) → tìm `"hon so"` → bấm **`Phản hồi (AI)`**; cuối cùng bấm **`Đặt lại mẫu`** → **`Xác nhận`** | Drawer phản hồi tự trích dẫn `parentMessage` và qua Guardrail `3/3`; Reset xóa sạch `localStorage` (`v1` & `v2`) và khôi phục `5A1` về `50%`. |

---

## 3. Tính năng nổi bật & Quy tắc nghiệp vụ bất biến

1. **Đúng 3 trạng thái chuẩn (`SlipStatus`):**
   - `NOT_CREATED` (**Chưa tạo**): chưa phát sinh phiếu kết quả.
   - `CREATED_PENDING` (**Chờ xác nhận**): phiếu đã tạo, đang chờ phụ huynh xác nhận (gắn nhãn cảnh báo khi `> 72h` / `> 7 ngày`).
   - `CONFIRMED` (**Đã xác nhận**): phụ huynh đã xác nhận trên phiếu (kèm lời nhắn nếu có).
2. **Công thức KPI bất biến:**
   ```math
   \text{Tỷ lệ xác nhận (\%)} = \text{round}\left(\frac{\text{CONFIRMED}}{\text{CREATED\_PENDING} + \text{CONFIRMED}} \times 100\right)
   ```
   - Loại trừ hoàn toàn `NOT_CREATED` khỏi mẫu số; nếu mẫu số bằng `0` trả về `0%` (không để `NaN`).
3. **Chuẩn ngữ nghĩa hiển thị:** Phân biệt rạch ròi giữa *tạo phiếu* và *xác nhận*; bảng theo dõi giáo viên tuyệt đối không dùng nhãn *"Đã gửi"*, *"Đã đọc"* hay *"Tỷ lệ đã đọc"*.
4. **Cơ chế nhắc 2 tầng & Guardrail 3 chốt:**
   - **Tầng 1 (Lần 1):** Giáo viên mở `ReminderDrawer` chọn kịch bản & giọng văn (`Lịch sự`, `Ngắn gọn`, `Thân thiện`), thêm ghi chú cho AI tinh chỉnh, luôn đi qua **Guardrail 3 chốt** (*Không lộ điểm*, *Không áp lực*, *Không SĐT/link*) trước khi sao chép hoặc lưu.
   - **Tầng 2 (Lần 2+):** Nút **`Nhắc lần 2/3/...`** hoặc **`Nhắc hệ thống 1 chạm`** phát thông báo trung lập từ hệ thống mà không mở popup và không lộ điểm số.
5. **Offline-first 100%:** Mọi luồng lọc, tạo phiếu, xác nhận phụ huynh, nhắc hệ thống 1 chạm và AI tinh chỉnh (tự động fallback sang bộ mẫu cục bộ `messageTemplates.ts` khi mất mạng hoặc chưa cấu hình API key) đều hoạt động ổn định khi offline.

---

## 4. Kiến trúc kỹ thuật & Bảo mật

- **Frontend SPA:** React 19 + TypeScript 5.9 + Vite 8 + Tailwind CSS v4 + `lucide-react` + Google Fonts `Be Vietnam Pro`.
- **Quản lý trạng thái & Đồng bộ cục bộ:** `useTrackerStore.ts` lưu dữ liệu vào `localStorage` Schema v2 (key `tlcb_feedback_tracker_v2`, `{ schemaVersion: 2, slips }`) có kiểm tra schema chặt chẽ và fallback an toàn; đồng bộ thời gian thực giữa các tab cùng trình duyệt qua `BroadcastChannel('tlcb_feedback_sync_v2')` + `storage` event; đồng bộ ngữ cảnh qua URL query (`?class=...&batch=...&tab=...&view=...&student=...&step=results`).
- **Vercel Serverless AI Proxy (`/api/refine-message.ts`):**
  - Endpoint `POST /api/refine-message` đọc `process.env.GEMINI_API_KEY` hoàn toàn phía server (`timeout = 3500ms` server / `4000ms` client, header `Cache-Control: no-store`).
  - **0 client secrets:** Tuyệt đối không đưa API key vào biến môi trường `VITE_*` phía trình duyệt.
- **Lộ trình tích hợp Production (sau Hackathon):**
  - Đóng gói module vào kiến trúc hiện hữu **Angular + Firebase + Cloudflare** của *Trợ lý chấm bài*.
  - Cấp **Signed URL có thời hạn** hoặc tích hợp **Zalo Mini App / Zalo ZNS** chính thức cho thông báo nhắc quá hạn `> 72h`, tuân thủ **Luật Bảo vệ Dữ liệu Cá nhân 91/2025/QH15** (tách riêng dữ liệu điểm số và tin nhắc công khai).

---

## 5. Cấu trúc thư mục chính

```text
├── api/
│   └── refine-message.ts              # Vercel Serverless AI Proxy gọi Gemini REST API (key phía server)
├── docs/
│   ├── ARCHITECTURE_UI_SUMMARY.md     # Tổng hợp kiến trúc UI/UX
│   ├── SKILLS_AND_PLUGINS_SPEC.md     # Đặc tả skills & MCP dùng trong dự án
│   └── TECH_SPEC.md                   # Đặc tả kỹ thuật chi tiết v2.3
├── public/
│   ├── favicon.png                    # Biểu tượng ứng dụng
│   └── image1.png                     # Linh vật hiển thị ở thanh điều hướng
├── src/
│   ├── components/
│   │   ├── ClassOverviewTable.tsx     # Bảng tổng quan các lớp (xếp hạng ưu tiên theo tỷ lệ & số chờ)
│   │   ├── FeatureIntroOverlay.tsx    # Hiệu ứng chuyển vào Bước 4 ("Đồng hành cùng con")
│   │   ├── FilterBar.tsx              # Thanh lọc 1 chạm (gồm Quá hạn > 72h) & tìm kiếm không dấu
│   │   ├── FocusedSidebar.tsx         # Sidebar 248px morph giữa 7 mục v1.15.12 & Bước 4 + Mobile Drawer
│   │   ├── GuardrailPanel.tsx         # Khối kiểm duyệt 3 chốt an toàn theo thời gian thực
│   │   ├── HeaderBar.tsx              # Header chính, Chia đôi 2 vai, Ví mẫu, Vai trò & Đặt lại mẫu
│   │   ├── ParentMessagesInbox.tsx    # Hộp thư Lời nhắn PH 2 cột & phản hồi AI
│   │   ├── ParentSlipView.tsx         # Phiếu mô phỏng Phụ huynh (độc lập, 2 tab & Chia đôi 2 vai)
│   │   ├── ReminderDrawer.tsx         # Drawer soạn lời nhắn + Ghi chú AI + AI Trace Badge + Guardrail
│   │   ├── Step3ResultsView.tsx       # Bước 3 v1.15.12 (/?step=results) nối sang Bước 4
│   │   ├── StudentDetailModal3A.tsx   # Modal chi tiết bài chấm 3A
│   │   └── StudentTable.tsx           # Danh sách học sinh, phân trang 20 HS/trang & Nhật ký sổ gọn
│   ├── data/
│   │   ├── messageTemplates.ts        # Bộ mẫu 3 kịch bản × 3 giọng văn & thông báo hệ thống
│   │   └── mockData.ts                # Dữ liệu giả lập 5A1 (2 đợt × 3 HS) & 5A2 (36 HS)
│   ├── hooks/
│   │   └── useTrackerStore.ts         # State 3 tầng, KPI, localStorage v2 & BroadcastChannel
│   ├── types/
│   │   └── tracker.ts                 # Định nghĩa kiểu TypeScript chuẩn
│   ├── utils/
│   │   ├── aiGuardrail.ts             # Guardrail 3 chốt & gọi /api/refine-message + fallback cục bộ
│   │   ├── scoreUtils.ts              # Tách và định dạng điểm số cho Bước 3 & Phiếu PH
│   │   └── textUtils.ts               # Chuẩn hóa tiếng Việt không dấu
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── THIRD_PARTY.md                     # Khai báo thư viện bên thứ ba & AI (Phụ lục 4 BTC · Sheet S5)
└── vercel.json                        # Cấu hình SPA rewrite loại trừ /api/*
```

---

## 6. Hướng dẫn chạy cục bộ & Deploy Vercel

### Chạy cục bộ (Local Development)

```bash
npm install
npm run dev
```

Kiểm tra trước khi đóng gói & chạy bản production preview:

```bash
npm run typecheck
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

### Deploy trên Vercel (kích hoạt AI Gemini qua Serverless Proxy)

1. Import repository lên Vercel (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
2. Trong **Project Settings → Environment Variables**, thêm biến server-side:
   - `GEMINI_API_KEY`: API key Gemini của bạn *(tùy chọn: `GEMINI_MODEL`, triển khai dùng **Gemini Flash 3.8**; mặc định fallback trong code là `gemini-2.5-flash`)*.
   - **Lưu ý bảo mật:** Tuyệt đối **không** đặt tên biến bắt đầu bằng `VITE_`. Nếu không cấu hình `GEMINI_API_KEY`, ứng dụng vẫn chạy mượt với cơ chế fallback mẫu cục bộ.
3. Khi chạy thử serverless `/api/refine-message` ở local, dùng `vercel dev` thay cho `vite preview`.

---

## 7. Khai báo công cụ AI & Mã nguồn mở

- Toàn bộ thư viện mã nguồn mở (`dependencies` & `devDependencies`), phông chữ `Be Vietnam Pro`, community skills (`skills-lock.json`), Gemini REST API và các công cụ hỗ trợ phát triển/kiểm thử được khai báo đầy đủ tại [`THIRD_PARTY.md`](./THIRD_PARTY.md) (đồng bộ Google Sheet S5 của BTC).
- **Cam kết dữ liệu & NDA:** 100% danh sách lớp, học sinh, lời nhắn phụ huynh và chi phí ZNS trong ứng dụng là **dữ liệu giả lập**; không chứa thông tin cá nhân thật và không lưu khóa bí mật phía trình duyệt.
