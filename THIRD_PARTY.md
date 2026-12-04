# KHAI BÁO CÔNG CỤ, THƯ VIỆN BÊN THỨ BA & AI (PHỤ LỤC 4 BTC · SHEET S5)

- **Dự án:** Parent Feedback Tracker — Module Theo dõi Phản hồi Phụ huynh (Spin-off *Trợ lý chấm bài*, Đề 08)
- **Đội thực hiện:** ComeForFood (Tech Lead: Vinh · Tech Support Data/AI & QA: Tờ rung)
- **Cập nhật lần cuối:** 05/12/2026 (Code Freeze · Hoàn thiện Chặng 1)

Tài liệu này tổng hợp đầy đủ toàn bộ thư viện mã nguồn mở, phông chữ, community skills, API AI và công cụ hỗ trợ phát triển/kiểm thử sử dụng trong dự án, đồng bộ với **Google Sheet S5** theo quy định của Ban Tổ Chức.

---

## 1. Thư viện mã nguồn mở trong `package.json`

### 1.1. Runtime (`dependencies`)
| Tên công cụ / thư viện | Phiên bản / Nguồn | Giấy phép | Mục đích sử dụng | Phần đội tự làm / kiểm duyệt |
| :--- | :--- | :--- | :--- | :--- |
| `react` | `^19.3.1` (npm) | MIT | Thư viện xây dựng giao diện SPA theo thành phần (Components & Hooks) | Đội tự thiết kế toàn bộ state machine 3 trạng thái, component Bước 3/4, chia đôi 2 vai và màn hình phụ huynh |
| `react-dom` | `^19.3.1` (npm) | MIT | Render ứng dụng React lên DOM trình duyệt | Đội kiểm duyệt cây DOM, modal/drawer accessibility (`aria-modal`, Esc) và responsive 1280×720 & 390×844 |
| `lucide-react` | `^1.86.0` (npm) | ISC | Bộ biểu tượng vector nhẹ (tree-shaken icons) cho trạng thái, bộ lọc, drawer | Đội chọn lọc icon khớp ngữ nghĩa Trợ lý chấm bài, thay thế toàn bộ icon trang trí thừa |

### 1.2. Công cụ Build & Phát triển (`devDependencies`)
| Tên công cụ / thư viện | Phiên bản / Nguồn | Giấy phép | Mục đích sử dụng | Phần đội tự làm / kiểm duyệt |
| :--- | :--- | :--- | :--- | :--- |
| `vite` | `^8.4.1` (npm) | MIT | Dev server và bundler sản xuất tạo gói tĩnh tối ưu | Đội cấu hình build & kiểm thử preview production trước khi nộp |
| `@vitejs/plugin-react` | `^6.3.1` (npm) | MIT | Plugin hỗ trợ Fast Refresh và JSX transform cho React 19 | Đội kiểm tra không phát sinh lỗi build/bundle |
| `typescript` | `^5.9.3` (npm) | Apache-2.0 | Kiểm tra kiểu tĩnh (`tsc --noEmit` & `tsc -b`) | Đội tự định nghĩa chặt chẽ toàn bộ type trong `src/types/tracker.ts` và kiểm tra `0` lỗi typecheck |
| `tailwindcss` | `^4.3.5` (npm) | MIT | Utility-first CSS xây dựng Design System `#FAF9F6` / `#1F6E65` | Đội tự quy chuẩn bảng màu, bóng đổ mảnh (`shadow-[0_1px_3px_rgba(15,23,42,0.04)]`), animation drawer/sidebar |
| `@tailwindcss/vite` | `^4.3.5` (npm) | MIT | Tích hợp Tailwind CSS v4 trực tiếp vào pipeline Vite | Đội kiểm soát CSS output gọn nhẹ, hỗ trợ `prefers-reduced-motion` |
| `@types/react` | `^19.3.3` (npm) | MIT | Khai báo TypeScript cho `react` | Chỉ dùng ở bước compile-time |
| `@types/react-dom` | `^19.3.0` (npm) | MIT | Khai báo TypeScript cho `react-dom` | Chỉ dùng ở bước compile-time |

---

## 2. Phông chữ & Tài nguyên giao diện (Typography)

| Tên công cụ / thư viện | Phiên bản / Nguồn | Giấy phép | Mục đích sử dụng | Phần đội tự làm / kiểm duyệt |
| :--- | :--- | :--- | :--- | :--- |
| **Google Fonts · `Be Vietnam Pro`** | `wght@400;500;600;700` (`fonts.googleapis.com` trong `index.html`) | SIL OFL 1.1 | Phông chữ tiếng Việt chuẩn dấu cho toàn bộ ứng dụng, kết hợp `tabular-nums` | Đội cấu hình fallback font hệ thống trong `src/index.css` để hiển thị ổn định ngay cả khi offline |

---

## 3. Bộ Skills cộng đồng (`skills-lock.json`)

Nguồn: `vercel-labs/agent-skills` (GitHub, commit `5a37a6329fbad3666c3207392a6a7c0110e92efb`).

| Tên công cụ / thư viện | Phiên bản / Nguồn | Mục đích sử dụng | Phần đội tự làm / kiểm duyệt |
| :--- | :--- | :--- | :--- |
| `deploy-to-vercel` | `vercel-labs/agent-skills` (`skills/deploy-to-vercel/SKILL.md`) | Hướng dẫn cấu hình `vercel.json` và triển khai Vite SPA + Serverless API trên Vercel | Đội tự cấu hình rewrite regex loại trừ `/api/` khỏi SPA fallback và kiểm tra build |
| `vercel-react-best-practices` | `vercel-labs/agent-skills` (`skills/react-best-practices/SKILL.md`) | Tham khảo nguyên tắc tối ưu hooks, memoization, typing sạch cho client-side React | Đội ghi đè bỏ qua toàn bộ phần Next.js/SSR/RSC trong `AGENTS.md`, chỉ áp dụng phần SPA client |
| `web-design-guidelines` | `vercel-labs/agent-skills` (`skills/web-design-guidelines/SKILL.md`) | Checklist rà soát bố cục, độ tương phản, touch target và thao tác nhanh ≤ 15 giây | Đội ghi đè bảng màu bằng nhận diện *Trợ lý chấm bài* (`#1F6E65`, `#FAF9F6`) và tự nghiệm thu UX |

---

## 4. AI API & Hạ tầng Serverless

| Tên công cụ / thư viện | Phiên bản / Nguồn | Mục đích sử dụng | Phần đội tự làm / kiểm duyệt |
| :--- | :--- | :--- | :--- |
| **Google Gemini REST API** (`Gemini Flash 3.8`) | `generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent` (triển khai dùng **Gemini Flash 3.8**, fallback code `gemini-2.5-flash`) | Tinh chỉnh câu chữ lời nhắn nhắc phụ huynh theo kịch bản, giọng văn và ghi chú giáo viên | Đội viết serverless proxy không trạng thái `api/refine-message.ts` đọc `process.env.GEMINI_API_KEY` phía server (cấm `VITE_*`), kèm prompt ràng buộc 4 luật và cơ chế Fallback cục bộ 100% offline (`src/data/messageTemplates.ts`) + Guardrail 3 chốt (`src/utils/aiGuardrail.ts`) |
| **Vercel Hosting & Serverless Functions** | Vercel Platform | Lưu trữ tĩnh frontend SPA và chạy hàm proxy `/api/refine-message` | Đội tự thiết kế `vercel.json`, `Cache-Control: no-store` và kiểm tra hoạt động cả online lẫn offline |

---

## 5. Công cụ AI hỗ trợ phát triển & MCP

| Tên công cụ / thư viện | Phiên bản / Nguồn | Mục đích sử dụng | Phần đội tự làm / kiểm duyệt |
| :--- | :--- | :--- | :--- |
| **Antigravity** | Google DeepMind Agentic IDE | Hỗ trợ phân tích kiến trúc, sinh/tái cấu trúc mã React + TypeScript và rà soát đối chiếu spec | Đội trực tiếp định nghĩa Hard Invariants trong `AGENTS.md` / `TECH_SPEC.md`, review 100% diff và kiểm thử toàn bộ ca nghiệp vụ |
| **Playwright MCP** | MCP Server (`@playwright/mcp`) | Tự động hóa trình duyệt Chromium kiểm thử E2E, đồng bộ 2 tab, offline mode, mobile `390×844` và xuất ảnh HiDPI | Đội tự viết kịch bản kiểm thử, xác minh 12 kịch bản E2E & Mobile `390×844` và duyệt trực quan từng ảnh chụp |
| **Context7 MCP** | MCP Server (`context7`) | Tra cứu tài liệu kỹ thuật cập nhật của thư viện frontend | Chỉ dùng tham khảo cú pháp; toàn bộ mã nguồn được kiểm tra bằng `tsc` và Playwright |

---

## 6. Cam kết tuân thủ NDA & Phạm vi Đề 08

- **Không sử dụng** bất kỳ Backend nghiệp vụ, Auth/Login, Cloud Database (Firebase, Supabase, Prisma, Mongoose), thư viện UI nặng (`@mui/material`, `antd`, `bootstrap`) hay SDK gửi tin nhắn thật (Zalo, SMS, Email).
- **Không lưu khóa bí mật phía trình duyệt:** Tuyệt đối không dùng biến môi trường `VITE_*` cho API key AI.
- **100% dữ liệu giả lập:** Toàn bộ danh sách lớp, học sinh, phụ huynh và chi phí ZNS đều là dữ liệu giả lập 100% (không chứa thông tin học sinh/phụ huynh thật) và luôn hiển thị dải thông báo chế độ mô phỏng.
- **Bảo vệ tài liệu mật BTC:** Đã cấu hình `.aiignore` và `.cursorignore` để chặn đọc hoặc chia sẻ tài liệu gốc của BTC và tệp `.env*`.
