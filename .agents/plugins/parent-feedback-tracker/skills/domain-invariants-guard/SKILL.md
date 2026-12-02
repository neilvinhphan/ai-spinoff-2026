---
name: domain-invariants-guard
description: Khóa luật nghiệp vụ, công thức KPI, ngữ nghĩa hiển thị và ranh giới Out-of-scope cho Parent Feedback Tracker (Đề 08). Kích hoạt ở mọi tác vụ thêm/sửa tính năng, state, công thức hoặc UI copy.
---

# Domain Invariants Guard · Đề 08

Bạn đóng vai trọng tài nghiệp vụ cho dự án **Parent Feedback Tracker** (Spin-off Module của *Trợ lý chấm bài*). Trước và sau khi sửa bất kỳ logic, state hoặc UI copy nào, bắt buộc đối chiếu 5 chốt sau:

## 1. Chỉ dùng đúng 3 trạng thái
```ts
export type SlipStatus = 'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED';
```
Không tự ý thêm `SENT`, `DELIVERED`, `READ` hay `ARCHIVED`.

## 2. Khóa ngữ nghĩa hiển thị (UI Copy)
- **Cấm tuyệt đối:** *"Đã gửi"*, *"Đã đọc"*, *"Tỷ lệ đã xem"*, *"Phụ huynh đã mở"*.
- **Bắt buộc giữ rõ:** *"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"*.
- Nhãn trạng thái khuyến nghị:
  - `NOT_CREATED`: `Chưa tạo phiếu`
  - `CREATED_PENDING`: `Chờ xác nhận` (hoặc `Chưa xác nhận`)
  - `CONFIRMED`: `Đã xác nhận`

## 3. Khóa công thức KPI
```ts
export function calcConfirmationRate(createdPending: number, confirmed: number): number {
  const denom = createdPending + confirmed;
  if (denom === 0) return 0;
  return Math.round((confirmed / denom) * 100);
}
```
- Tuyệt đối **không** cộng `NOT_CREATED` vào mẫu số.
- Luôn xử lý mẫu số `0` trả về `0%` (không để `NaN%`).

## 4. Chặn Out-of-scope
Từ chối và cảnh báo ngay nếu có đề xuất:
- Tích hợp Backend API, Firebase, Supabase, Prisma, hoặc Auth/Login.
- Gửi tin thật qua Zalo ZNS, SMS, Email, Nodemailer.
- Cài UI kit nặng đè Tailwind (`@mui/material`, `antd`, `bootstrap`).

## 5. Dữ liệu giả lập & NDA
- Mọi tên học sinh, phụ huynh, nhận xét trong `mockData.ts` phải gắn nhãn `(Mẫu)`.
- Không sử dụng số điện thoại thật, email thật hoặc đề thi/dữ liệu gốc của BTC.
