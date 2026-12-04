# AGENTS.md · Parent Feedback Tracker (Đề 08)

Trước khi lập kế hoạch hay sửa code, luôn đọc `docs/TECH_SPEC.md` và tuân thủ tuyệt đối các quy tắc dưới đây.

## 1. Quy tắc bất biến (Hard Invariants — Cao nhất)
1. **Đúng 3 trạng thái:** Chỉ dùng `NOT_CREATED`, `CREATED_PENDING`, `CONFIRMED`.
2. **Chuẩn ngữ nghĩa UI:** Tuyệt đối không gọi "Đã tạo phiếu" là "Đã gửi" hay "Đã đọc"; không dùng "Tỷ lệ đã đọc". Luôn giữ ghi chú rõ: *"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"*.
3. **Công thức KPI cố định:** `Tỷ lệ xác nhận = CONFIRMED / (CREATED_PENDING + CONFIRMED) * 100`. Không cộng `NOT_CREATED` vào mẫu số; nếu mẫu số bằng `0` thì hiển thị `0%`.
4. **Kiến trúc tối giản & Bền trạng thái:** Thuần Frontend SPA (React + Vite + TypeScript + Tailwind CSS) lưu state đồng bộ qua `localStorage` Schema v2 (key: `tlcb_feedback_tracker_v2`, `{ schemaVersion: 2, slips }`) và đồng bộ 2 tab cùng trình duyệt qua `BroadcastChannel`. Bắt buộc có **banner chế độ mô phỏng** và nút **Reset dữ liệu mẫu** (xóa cả `v1` cũ lẫn `v2`). Tải lại trang (F5) phải giữ nguyên trạng thái, ngữ cảnh URL và lời nhắn.
5. **Chặn tuyệt đối Out-of-scope & Bảo mật AI Key:** KHÔNG dựng Backend nghiệp vụ, Auth/Login, Cloud DB (Firebase/Supabase), KHÔNG gửi Zalo/SMS/Email/link thật, KHÔNG dùng tên hoặc thông tin học sinh/phụ huynh thật. Ngoại lệ duy nhất cho AI tinh chỉnh là Vercel Serverless AI Proxy mỏng không trạng thái (`api/refine-message.ts`) đọc `process.env.GEMINI_API_KEY` phía server; **TUYỆT ĐỐI cấm** đưa API key vào biến `VITE_*` phía trình duyệt.
6. **Offline-first:** Luồng 4 bước MVP, kiểm duyệt Guardrail và tính năng mẫu lời nhắn phải chạy mượt 100% khi không có mạng hoặc chưa cấu hình API key server (tự động fallback về bộ mẫu cục bộ).

## 2. Thứ tự ưu tiên & Ghi đè Skills (Precedence & Overrides)
- **UI Overhaul v2 (nhánh `polish/teacher-ux`):** Giữ tinh thần màu xanh ngọc `#1F6E65` của *Trợ lý chấm bài*, nhưng dùng nền sáng dịu `#FAF9F6`, font `Be Vietnam Pro`, hạn chế viền đậm chồng chéo (khử Box Soup), sử dụng **Focused Workspace Sidebar (`248px`)** chuyển mượt giữa Bước 3 (`v1.15.12`) và Bước 4 (`Đề 08`), mặc định `/` mở thẳng Bước 4 (`step4`).

Khi có xung đột, luôn ưu tiên theo thứ tự: **File này (`AGENTS.md`) > `docs/TECH_SPEC.md` > Skills nội bộ dự án (`.agents/plugins/...`) > Skills cộng đồng (`.agents/skills/...`)**.

Áp dụng có chọn lọc với 3 skills trong `.agents/skills/`:
- **`vercel-react-best-practices`:** Chỉ áp dụng các nguyên tắc sạch code cho client-side React (hooks, re-render, typing, structure gọn). **BỎ QUA hoàn toàn** mọi rule liên quan đến Next.js, App Router, SSR, RSC, Server Actions, Middleware hay kiến trúc phức tạp không cần thiết cho SPA.
- **`web-design-guidelines`:** Áp dụng cho bố cục, khoảng cách, responsive (mobile-first + desktop 1280px), độ tương phản và thao tác nhanh (mục tiêu lọc `Chưa xác nhận` ≤ 15 giây). **GHI ĐÈ bảng màu mặc định** bằng nhận diện *Trợ lý chấm bài*:
  - Nền `#F7F5EE` | Card `#FFFFFF` | Viền `#E6E2D6` | Primary `#1F6E65` (hover `#185850`)
  - Badge: `CONFIRMED` (`#ECFDF5`/`#047857`), `CREATED_PENDING` (`#FFFBEB`/`#B45309`), `NOT_CREATED` (`#F3F4F6`/`#4B5563`)
- **`deploy-to-vercel`:** Dùng để cấu hình build Vite ổn định trên Vercel. Dùng `vercel.json` với rewrite `/((?!api/|assets/|src/|node_modules/|@|.*\\..*).*)` -> `/index.html` để vừa hỗ trợ SPA fallback khi bấm F5, vừa không nuốt các route Serverless `/api/*`, file tĩnh có phần mở rộng, hay module nội bộ của Vite khi chạy `vercel dev`.

## 3. Điều hướng Skills
### A. Skills nghiệp vụ dự án (`.agents/plugins/parent-feedback-tracker/skills/`)
- Logic / State / Scope / UI Copy -> `domain-invariants-guard`
- UI / Layout / Màu sắc / Component -> `tlcb-ui-design-system`
- `localStorage` / Mock data / Test TC-01..TC-08 -> `localstorage-qa-verifier`
- Mẫu tin nhắc & AI Guardrail -> `ai-guardrail-messaging`
- Cài gói mới / Chốt milestone / Quét NDA -> `s5-compliance-tracker`

### B. Skills kỹ thuật cộng đồng (`.agents/skills/`)
- Tối ưu client React (có áp dụng Override ở Mục 2) -> `vercel-react-best-practices`
- Kiểm tra UX, spacing, responsive (có áp dụng Override màu) -> `web-design-guidelines`
- Cấu hình build & deploy production -> `deploy-to-vercel`

## 4. Nhịp triển khai & Quy chế (NDA / S5)
- **Ưu tiên P0 trước P1:** Hoàn thiện và verify pass sạch 4 bước MVP (`TC-01` → `TC-06`) trước khi làm tính năng điểm cộng (2 lớp, mô phỏng nhắc lần 2, AI Guardrail, ước tính Zalo ZNS).
- **Bảo mật & Khai báo S5:** Không đọc hay tham chiếu bất kỳ file nào ngoài thư mục repo; không đưa khóa bí mật hay dữ liệu thật vào code. Mỗi khi cài thêm package mới hoặc chốt milestone, xuất nhanh 1 dòng tóm tắt đúng định dạng bảng S5 để đội cập nhật ngay.