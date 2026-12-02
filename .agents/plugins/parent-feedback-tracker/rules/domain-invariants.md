---
description: Luật bất biến luôn bật cho dự án Parent Feedback Tracker (Đề 08 - Team ComeForFood).
alwaysApply: true
---

# Hard Constraints · Parent Feedback Tracker (Đề 08)

1. **Chỉ 3 trạng thái phiếu:** `NOT_CREATED` | `CREATED_PENDING` | `CONFIRMED`. Không thêm trạng thái trung gian (`SENT`, `READ`, `VIEWED`).
2. **Ngữ nghĩa UI Copy:** Cấm dùng *"Đã gửi"*, *"Đã đọc"*, *"Tỷ lệ đã xem"*. Luôn giữ chú thích *"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"*.
3. **Công thức KPI cố định:** `confirmationRate = confirmed / (createdPending + confirmed)`. Không cộng `NOT_CREATED` vào mẫu số; nếu mẫu số `=== 0` trả về `0%`.
4. **Phạm vi thuần Frontend:** React + Vite + TypeScript + Tailwind CSS + `localStorage` (`tlcb_feedback_tracker_v1`). Từ chối mọi Backend, Auth, DB (Firebase/Supabase), hoặc gửi Zalo/SMS/Email thật.
5. **Ưu tiên Design System nội bộ:** Khi chỉnh UI trong repo này, luôn ưu tiên `tlcb-ui-design-system` (`#F7F5EE`, `#1F6E65`) thay vì các skill thiết kế tổng quát bên ngoài.
6. **An toàn dữ liệu & NDA:** Mọi dữ liệu học sinh/phụ huynh phải là dữ liệu giả lập có hậu tố `(Mẫu)`. Không đọc hoặc tham chiếu thư mục `00_BTC_ORIGINAL_DO_NOT_SHARE/`.
