# AGENTS.md · Parent Feedback Tracker (Đề 08)

Trước khi lập kế hoạch hay sửa code, luôn đọc `docs/TECH_SPEC.md` và tuân thủ tuyệt đối các quy tắc dưới đây.

## 1. Quy tắc bất biến (Hard Invariants — Cao nhất)
1. **Đúng 3 trạng thái:** Chỉ dùng `NOT_CREATED`, `CREATED_PENDING`, `CONFIRMED`.
2. **Chuẩn ngữ nghĩa UI:** Tuyệt đối không gọi "Đã tạo phiếu" là "Đã gửi" hay "Đã đọc"; không dùng "Tỷ lệ đã đọc". Luôn giữ ghi chú rõ: *"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"*.
3. **Công thức KPI cố định:** `Tỷ lệ xác nhận = CONFIRMED / (CREATED_PENDING + CONFIRMED) * 100`. Không cộng `NOT_CREATED` vào mẫu số; nếu mẫu số bằng `0` thì hiển thị `0%`.
4. **Kiến trúc tối giản & Bền trạng thái:** Thuần Frontend SPA (React + Vite + TypeScript + Tailwind CSS) lưu state đồng bộ qua `localStorage` (key: `tlcb_feedback_tracker_v1`). Bắt buộc có **banner chế độ mô phỏng** và nút **Reset dữ liệu mẫu**. Tải lại trang (F5) phải giữ nguyên trạng thái và lời nhắn.
5. **Chặn tuyệt đối Out-of-scope:** KHÔNG dựng Backend, Auth/Login, Cloud DB (Firebase/Supabase), KHÔNG gửi Zalo/SMS/Email/link thật, KHÔNG dùng tên hoặc thông tin học sinh/phụ huynh thật.
6. **Offline-first:** Luồng 4 bước MVP và tính năng mẫu lời nhắn phải chạy mượt 100% khi không có mạng hoặc không có API AI.

## 2. Thứ tự ưu tiên & Ghi đè Skills (Precedence & Overrides)
Khi có xung đột, luôn ưu tiên theo thứ tự: **File này (`AGENTS.md`) > `docs/TECH_SPEC.md` > Skills nội bộ dự án (`.agents/plugins/...`) > Skills cộng đồng (`.agents/skills/...`)**.

Áp dụng có chọn lọc với 3 skills trong `.agents/skills/`:
- **`vercel-react-best-practices`:** Chỉ áp dụng các nguyên tắc sạch code cho client-side React (hooks, re-render, typing, structure gọn). **BỎ QUA hoàn toàn** mọi rule liên quan đến Next.js, App Router, SSR, RSC, Server Actions, Middleware hay kiến trúc phức tạp không cần thiết cho SPA.
- **`web-design-guidelines`:** Áp dụng cho bố cục, khoảng cách, responsive (mobile-first + desktop 1280px), độ tương phản và thao tác nhanh (mục tiêu lọc `Chưa xác nhận` ≤ 15 giây). **GHI ĐÈ bảng màu mặc định** bằng nhận diện *Trợ lý chấm bài*:
  - Nền `#F7F5EE` | Card `#FFFFFF` | Viền `#E6E2D6` | Primary `#1F6E65` (hover `#185850`)
  - Badge: `CONFIRMED` (`#ECFDF5`/`#047857`), `CREATED_PENDING` (`#FFFBEB`/`#B45309`), `NOT_CREATED` (`#F3F4F6`/`#4B5563`)
- **`deploy-to-vercel`:** Dùng để cấu hình build Vite ổn định trên Vercel. Nếu dùng client-side routing (`react-router-dom`), bắt buộc cấu hình SPA fallback rewrite (`vercel.json`) để bấm F5 ở mọi route không bị lỗi 404.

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