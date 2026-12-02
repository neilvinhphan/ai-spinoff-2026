---
name: ai-guardrail-messaging
description: Chuẩn hóa tính năng soạn và kiểm duyệt lời nhắn nhắc phụ huynh (ReminderDrawer, messageTemplates, aiGuardrail) theo nguyên tắc Offline-first, 3 chốt an toàn và Human-in-the-loop.
---

# AI Guardrail Messaging · Đề 08 (P1)

Kích hoạt khi xây dựng hoặc chỉnh sửa `ReminderDrawer.tsx`, `messageTemplates.ts`, `aiGuardrail.ts`.

## 1. Nguyên tắc Offline-first & Fallback (Không bao giờ chết demo)
- Tính năng tạo/tinh chỉnh lời nhắn nhắc phụ huynh phải hoạt động **100% không cần mạng**.
- Nếu không cấu hình API key, gặp lỗi mạng, hoặc request vượt quá **`4000ms`** (`AbortController`), tự động fallback mượt về bộ mẫu biến thể cục bộ trong `messageTemplates.ts` — tuyệt đối không hiện màn hình lỗi hay alert kỹ thuật.

## 2. Ba chốt kiểm duyệt đầu ra (`runGuardrailCheck`)
Mọi nội dung tin nhắn (dù sinh từ AI hay giáo viên tự sửa) phải đi qua `runGuardrailCheck(text)` với 3 quy tắc rõ ràng:
1. **Không lộ điểm số nhạy cảm:** Cảnh báo nếu tin nhắc chung chứa mẫu điểm số cụ thể (ví dụ `4/10`, `3.5 điểm`, `dưới trung bình`).
2. **Không dùng ngôn từ tiêu cực / gây áp lực:** Chặn hoặc cảnh báo các từ/cụm từ mang tính trách móc, thúc ép nặng nề (ví dụ *"yếu kém"*, *"chậm hiểu"*, *"phải ký ngay"*, *"cảnh cáo"*, *"không quan tâm"*).
3. **Không lọt PII / liên kết thật:** Chặn/cảnh báo số điện thoại VN (`0[35789]\d{8}`), địa chỉ email thật và URL ngoài (`http://`, `https://`).

## 3. Human-in-the-loop (Giáo viên là người duyệt cuối)
- **Không bao giờ tự động gửi.**
- Luôn hiển thị kết quả kiểm duyệt (Đạt / Cần chỉnh sửa + lý do cụ thể) kèm ô `textarea` cho giáo viên sửa trực tiếp.
- Nút cuối cùng chỉ ghi nhận thao tác **mô phỏng nhắc** (`logReminder`) vào `localStorage` kèm dấu thời gian và số lần nhắc.
