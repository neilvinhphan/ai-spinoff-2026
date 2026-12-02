---
name: tlcb-ui-design-system
description: Hệ thống giao diện đồng bộ Trợ lý chấm bài cho Parent Feedback Tracker (Đề 08), tối ưu trải nghiệm lọc nhanh <= 15 giây. Kích hoạt khi tạo hoặc sửa bất kỳ component nào trong src/components/.
---

# TLCB UI Design System · Parent Feedback Tracker

Khi tạo hoặc chỉnh sửa giao diện trong `src/components/`, áp dụng nghiêm ngặt hệ thống Design Tokens và cấu trúc thao tác sau (ưu tiên cao hơn mọi skill frontend tổng quát khác):

## 1. Design Tokens cố định
- **Nền trang (Canvas):** `#F7F5EE`
- **Thẻ nội dung (Card):** `#FFFFFF`, viền `1px solid #E6E2D6`, bo góc `12px`–`16px` (`rounded-xl` hoặc `rounded-2xl`)
- **Màu nhấn chính (Primary):** `#1F6E65` (hover `#185850`, text trên nền primary `#FFFFFF`)
- **Chữ chính / phụ:** `#1F2937` / `#4B5563`
- **Badge trạng thái chuẩn:**
  - `CONFIRMED`: nền `#ECFDF5`, chữ `#047857`
  - `CREATED_PENDING`: nền `#FFFBEB`, chữ `#B45309`
  - `NOT_CREATED`: nền `#F3F4F6`, chữ `#4B5563`

## 2. Nguyên tắc thao tác 1 chạm (Lọc nhanh <= 15 giây)
- **Pill lọc `Chưa xác nhận (n)`** luôn đặt ở vị trí nổi bật nhất ngay phía trên danh sách học sinh.
- **Nút `Mở màn hình Phụ huynh`** nằm trực tiếp ngay trên dòng phiếu đang ở trạng thái `CREATED_PENDING` để demo chuyển vai trong 1 click.
- Với dòng `NOT_CREATED`, đặt nút 1 chạm `Tạo phiếu mẫu` để chuyển sang `CREATED_PENDING`.

## 3. Thành phần toàn cục bắt buộc
- **Banner mô phỏng gọn ở đầu trang:** Ghi rõ đây là bản mô phỏng dữ liệu mẫu, đồng thời hiển thị dòng chú thích *"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"*.
- **Nút `Reset dữ liệu mẫu`:** Luôn hiển thị ở header (hoặc thanh công cụ trên cùng), dễ bấm khi chạy lại demo.

## 4. Responsive & Biểu tượng
- **Mobile-first:** Gọn gàng theo chiều dọc giống app *Trợ lý chấm bài* gốc; tự mở rộng thành Dashboard sạch thoáng ở màn hình `1280px+`.
- **Icons:** Chỉ dùng `lucide-react`, nét mảnh gọn, không nhồi animation nặng hay badge trang trí thừa.
