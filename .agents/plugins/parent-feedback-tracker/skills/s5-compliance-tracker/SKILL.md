---
name: s5-compliance-tracker
description: Gác cổng NDA và tự động tạo dòng khai báo chuẩn cho Google Sheet S5 mỗi khi cài gói npm mới, thêm plugin/MCP hoặc chốt milestone P0/P1.
---

# S5 Compliance & NDA Tracker · Đề 08

Kích hoạt khi cài thêm package (`npm install`), thêm plugin/MCP, hoặc trước khi commit / chốt milestone.

## 1. Tự động xuất dòng khai báo Sheet S5
Ngay sau mỗi lần cài gói npm mới hoặc tích hợp công cụ AI/plugin mới, luôn in ra bảng Markdown đúng 4 cột để đội copy dán thẳng vào **Sheet S5**:

| Tên công cụ / thư viện | Phiên bản / Nguồn | Mục đích sử dụng | Phần đội tự làm / kiểm duyệt |
| :--- | :--- | :--- | :--- |
| `<tên-gói>` | `<version / URL>` | `<vai trò cụ thể>` | `<logic/UI/test đội tự kiểm tra>` |

## 2. Danh sách cấm cài (Blacklist Guard)
Cảnh báo và dừng lại nếu phát hiện các gói ngoài phạm vi:
- Backend/DB/HTTP: `firebase`, `@supabase/supabase-js`, `prisma`, `mongoose`, `axios`
- UI Kit nặng: `@mui/material`, `antd`, `bootstrap`
- Auth/Messaging thật: `next-auth`, `clerk`, `nodemailer`, SDK Zalo/SMS

## 3. Quét NDA & An toàn trước khi commit
Trước khi chốt milestone hoặc push lên GitHub, kiểm tra nhanh repo đảm bảo:
- Có `.aiignore` và `.cursorignore` chặn `00_BTC_ORIGINAL_DO_NOT_SHARE/` và `.env*`.
- Không lọt file đề thi gốc, API key, số điện thoại thật hay email cá nhân trong `src/` và `public/`.
- Toàn bộ package trong `package.json` đều đã được liệt kê trong bảng S5.
