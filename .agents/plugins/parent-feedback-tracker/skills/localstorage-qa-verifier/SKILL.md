---
name: localstorage-qa-verifier
description: Bảo vệ độ bền trạng thái localStorage (tlcb_feedback_tracker_v1) qua F5 và chạy quy trình kiểm thử 8 Test Cases (TC-01 đến TC-08) trước khi merge hoặc deploy.
---

# LocalStorage & QA Verifier · Đề 08

Kích hoạt khi sửa `useTrackerStore.ts`, `mockData.ts`, luồng chuyển vai Giáo viên/Phụ huynh hoặc trước mỗi lần deploy lên Vercel.

## 1. Hợp đồng lưu trữ `localStorage`
- **Key duy nhất:** `tlcb_feedback_tracker_v1`
- Mọi hành động thay đổi trạng thái (`confirmSlip`, `createMockSlip`, `logReminder`, `resetMockData`) phải ghi đồng bộ xuống `localStorage`.
- Luôn bọc `JSON.parse` / `localStorage.getItem` / `setItem` trong `try/catch`; nếu dữ liệu bị hỏng hoặc thiếu schema thì tự fallback về `mockData` mặc định mà không crash trang.

## 2. Chuẩn dữ liệu mẫu mặc định (`5A1`)
- Lớp mặc định `5A1` luôn có sẵn 3 học sinh đầu tiên phủ đủ 3 trạng thái (`NOT_CREATED`, `CREATED_PENDING`, `CONFIRMED`) để test nhanh toàn bộ luồng demo trong 1 màn hình.
- Mọi bản ghi mẫu đều có hậu tố `(Mẫu)`.

## 3. Vòng kiểm thử bắt buộc (Ưu tiên chạy bằng Playwright MCP)
Khi kiểm thử (đặc biệt trước khi chốt P0/P1 hoặc deploy), chạy đầy đủ chuỗi sau:
1. **TC-01 / TC-02:** Mở trang Giáo viên, kiểm tra KPI ban đầu (xác nhận `NOT_CREATED` KHÔNG nằm trong mẫu số) và bấm pill lọc `Chưa xác nhận (n)`.
2. **TC-03 / TC-04:** Bấm `Mở màn hình Phụ huynh` trên 1 phiếu `CREATED_PENDING` -> nhập lời nhắn phụ huynh -> bấm Xác nhận -> kiểm tra phiếu chuyển sang `CONFIRMED` kèm thời gian xác nhận.
3. **TC-05:** Quay lại màn Giáo viên -> kiểm tra badge đổi sang xanh lá `#ECFDF5`/`#047857` và tỷ lệ KPI tăng đúng công thức.
4. **TC-06 (F5 Persistence):** Thực hiện reload trang (`F5` / `page.reload()`) -> xác minh trạng thái `CONFIRMED`, lời nhắn phụ huynh và lịch sử nhắc vẫn còn nguyên.
5. **TC-07 (Edge case 0%):** Kiểm tra lớp hoặc trạng thái không có phiếu `CREATED_PENDING` / `CONFIRMED` -> KPI hiển thị `0%`, không hiện `NaN%`.
6. **TC-08 (Reset):** Bấm `Reset dữ liệu mẫu` -> xác minh `localStorage` trở về đúng trạng thái khởi tạo ban đầu.
7. *(Bonus cho Marketing/Design)*: Chụp screenshot sạch ở `1440×900` (desktop) và `390×844` (mobile) để xuất vào `02_assets_export/` nếu được yêu cầu.
