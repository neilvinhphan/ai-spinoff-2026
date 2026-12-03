# AUDIT SNAPSHOT · Parent Feedback Tracker (`src/` & Root Config)

> Tài liệu đối chiếu trực tiếp mã nguồn thực tế trong `src/`, `package.json`, `vite.config.ts`, `vercel.json`, `index.html`, `tsconfig*.json` (không lấy thông tin từ `.env*` và không chép lại tính năng chưa code).

---

## 1. Stack, Dependencies & Deploy Config

### Stack kỹ thuật thực tế
- **Frontend SPA thuần:** React `19.3.1` + Vite `8.4.1` + TypeScript `5.9.3` (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true` trong `tsconfig.app.json`) + Tailwind CSS `v4.3.5` (`@tailwindcss/vite`) + `lucide-react`.

### Danh sách `dependencies` & `devDependencies` (`package.json`)

| Nhóm | Gói | Phiên bản | Mục đích & Vị trí sử dụng thực tế | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `dependencies` | `react` | `^19.3.1` | Core UI & hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, `useDeferredValue`, `useRef`, `useId`) trong `src/App.tsx`, `src/hooks/useTrackerStore.ts`, `src/components/*` | Đang dùng |
| `dependencies` | `react-dom` | `^19.3.1` | Mount ứng dụng qua `createRoot` trong `src/main.tsx` | Đang dùng |
| `dependencies` | `lucide-react` | `^1.86.0` | Icon UI trong `src/App.tsx` và toàn bộ 8 file trong `src/components/*` | Đang dùng |
| `devDependencies` | `vite` | `^8.4.1` | Dev server & bundler (`npm run dev`, `build`, `preview`), `defineConfig` trong `vite.config.ts` | Đang dùng |
| `devDependencies` | `@vitejs/plugin-react` | `^6.3.1` | Plugin React cho Vite trong `vite.config.ts` | Đang dùng |
| `devDependencies` | `tailwindcss` | `^4.3.5` | Styling qua `@import "tailwindcss";` & `@theme` trong `src/index.css` | Đang dùng |
| `devDependencies` | `@tailwindcss/vite` | `^4.3.5` | Plugin Tailwind v4 trong `vite.config.ts` | Đang dùng |
| `devDependencies` | `typescript` | `^5.9.3` | Kiểm tra kiểu (`tsc -b && vite build`, `tsc --noEmit`) | Đang dùng |
| `devDependencies` | `@types/react` | `^19.3.3` | Type definitions cho React | Đang dùng |
| `devDependencies` | `@types/react-dom` | `^19.3.0` | Type definitions cho ReactDOM | Đang dùng |

- **Gói chưa được import:** **0 gói** (10/10 gói trong `package.json` đều đang được dùng thực tế).

### Cấu hình Routing & Deploy
- **Routing:** **Không cài thư viện router** (`react-router-dom` không có). Điều hướng 100% bằng React state trong `src/App.tsx`:
  - `activeView`: `{ mode: 'teacher' } | { mode: 'parent'; studentId: string }` (L15, L37).
  - `workspaceTab`: `'class' | 'overview'` (L38).
- **SPA Rewrite (`vercel.json`):** **Đã cấu hình** chuẩn chống lỗi 404 khi F5:
  ```json
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  }
  ```
- **Build/HTML (`vite.config.ts`, `index.html`):** `vite.config.ts` chỉ kích hoạt `react()` và `tailwindcss()`. `index.html` đặt `lang="vi"`, title `Trợ lý chấm bài · Theo dõi phản hồi phụ huynh (Mô phỏng)`, nền `#F7F5EE`, mount `/src/main.tsx`.

### Kiểm tra an toàn phía Client
- **Hardcoded secrets/API keys:** Không có khóa bí mật hay token cứng nào trong `src/` hoặc `index.html`.
- **Biến môi trường & gọi mạng ra ngoài:**
  - Hàm `readViteEnvConfig()` (`src/utils/aiGuardrail.ts:253-265`) đọc `import.meta.env.VITE_AI_API_ENDPOINT`, `VITE_AI_API_KEY`, và `VITE_AI_API_MODEL` / `VITE_AI_MODEL`.
  - Hàm `refineReminderMessage()` (`src/utils/aiGuardrail.ts:322-421`): nếu cả `endpoint` và `apiKey` đều có giá trị và `navigator.onLine !== false`, trình duyệt sẽ gọi `POST` trực tiếp tới `endpoint` kèm header `Authorization: Bearer ${apiKey}` (`timeout = 4000ms` qua `AbortController`). **Lưu ý rủi ro:** Nếu bật biến `VITE_AI_API_KEY` khi build client, key sẽ lộ trong bundle/Network tab.
  - Ở cấu hình mặc định (không có 2 biến trên), hàm trả về nhánh `'no-api-key'` dùng mẫu cục bộ, **không phát sinh bất kỳ request mạng nào**. Không có `fetch`, XHR hay SDK cloud nào khác trong `src/`.

---

## 2. Cây thư mục & Trọng lượng Code

Tổng cộng **17 file** trong `src/` (**4.301 LOC**):

```text
src/
├── main.tsx                        (10 LOC)   # Entry point: StrictMode + createRoot
├── vite-env.d.ts                   (1 LOC)    # Khai báo type vite/client
├── index.css                       (38 LOC)   # Tailwind v4, @theme tokens, .animate-tlcb-highlight
├── App.tsx                         (276 LOC)  # Root orchestrator, state view/tab/modal/toast
├── types/
│   └── tracker.ts                  (95 LOC)   # Interfaces & union types (Slip, ClassRoom, KPI, ZNS, Guardrail)
├── hooks/
│   └── useTrackerStore.ts          (334 LOC)  # State, localStorage sync, KPI, znsEstimate, search, actions
├── data/
│   ├── mockData.ts                 (439 LOC)  # 2 lớp mẫu (5A1: 3 HS, 5A2: 57 HS = 60 HS) + QUICK_PARENT_REPLIES
│   └── messageTemplates.ts         (234 LOC)  # 9 mẫu gốc + 18 biến thể local + renderMessageTemplate()
├── utils/
│   └── aiGuardrail.ts              (421 LOC)  # 3 chốt regex/rules + refineReminderMessage() (API/fallback)
└── components/
    ├── HeaderBar.tsx               (93 LOC)   # Header dính đầu trang, badge vai trò, nút Reset 2 bước
    ├── ClassComparisonBar.tsx      (308 LOC)  # 2 tab cấp cao, câu chú thích ngữ nghĩa, combobox tìm lớp ưu tiên
    ├── ClassOverviewTable.tsx      (283 LOC)  # Tab tổng quan nhiều lớp (4 thẻ KPI tổng, bảng/thẻ, nút nhảy lớp)
    ├── KpiSummaryCards.tsx         (113 LOC)  # 4 thẻ KPI cho lớp đang chọn
    ├── FilterBar.tsx               (114 LOC)  # 4 nút lọc trạng thái 1 chạm + ô tìm HS nhanh
    ├── StudentTable.tsx            (544 LOC)  # Bảng desktop + thẻ mobile, Mini-log sổ gọn, phân trang > 20 HS
    ├── ParentSlipView.tsx          (337 LOC)  # Màn hình mô phỏng Phụ huynh (xem kết quả, log GV, xác nhận/sửa)
    └── ReminderDrawer.tsx          (661 LOC)  # Drawer soạn tin, chọn kịch bản/giọng, AI refine, test lỗi, 3 chốt
```

### File & Component quá dài (> 250 LOC)
- **6 Component > 250 dòng:** `ReminderDrawer.tsx` (**661**), `StudentTable.tsx` (**544**), `ParentSlipView.tsx` (**337**), `ClassComparisonBar.tsx` (**308**), `ClassOverviewTable.tsx` (**283**), `App.tsx` (**276**).
- **3 File logic/dữ liệu > 250 dòng:** `mockData.ts` (**439**), `aiGuardrail.ts` (**421**), `useTrackerStore.ts` (**334**).

### Dead code / Code chưa được nối UI
1. **Ước tính Zalo ZNS chưa render:** `ZNS_UNIT_COST_VND = 250`, `znsEstimate` trong `useTrackerStore.ts:22,283-290,322` và `ZnsEstimate` trong `types/tracker.ts:60-64` đã tính toán nhưng **không được destructure hay hiển thị ở bất kỳ component nào**.
2. **`slips` trả về từ store:** `useTrackerStore.ts:315` trả về `slips` nhưng `App.tsx` không sử dụng.
3. **`localSuccessNotice` không thể chạm tới:** `ReminderDrawer.tsx:117,306,622-631` chỉ chạy khi không có prop `onNotify`, nhưng `App.tsx:202` luôn truyền `onNotify` khiến drawer đóng ngay sau khi bấm ghi nhận.
4. **`guardrail` trong `LogReminderPayload` bị bỏ qua:** `ReminderDrawer.tsx:42,292` truyền `guardrail` lên `onLogReminder`, nhưng `logReminder()` trong `useTrackerStore.ts:192` (`LogReminderInput`) không đọc hay lưu trường này.
5. **Trường metadata & CSS tokens thừa:** `ScenarioOption.shortDescription` (`messageTemplates.ts:11`), `MessageTemplate.label` (`messageTemplates.ts:69`), `ScorePatternSpec.label` (`aiGuardrail.ts:18`); các biến `--color-tlcb-*` trong `src/index.css:4-10` không được gọi (component dùng màu hex trực tiếp như `bg-[#F7F5EE]`, `bg-[#1F6E65]`).
6. **Symbol export chỉ dùng nội bộ file (chưa import ở ngoài):** `STORAGE_KEY`, `ZNS_UNIT_COST_VND`, `calcConfirmationRate`, `computeKpiForSlips`, `AI_REQUEST_TIMEOUT_MS`, `normalizeVietnamese`, `MOCK_CLASS_5A1`, `MOCK_CLASS_5A2`, `MESSAGE_TEMPLATES`, `LOCAL_REFINEMENT_VARIANTS` cùng một số interface phụ trợ.

---

## 3. Data Model, Storage & State Machine thực tế

### Mô hình dữ liệu: 2 tầng phẳng (`ClassRoom → StudentSlip`)
- Liên kết qua `StudentSlip.classId === ClassRoom.id`. **Không có tầng `Batch` riêng** — `examTitle` và `examDate` gắn trực tiếp lên `ClassRoom` (mỗi lớp tương ứng 1 đợt chấm).

### Trích nguyên văn TypeScript types/interfaces (`src/types/tracker.ts`)

```ts
export type SlipStatus = 'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED';

export type FilterStatus = 'ALL' | SlipStatus;

export type ReminderScenario = 'REMIND_1' | 'REMIND_2' | 'THANK_YOU';
export type MessageTone = 'neutral' | 'warm' | 'concise';

export interface ClassRoom {
  id: string;
  name: string;
  examTitle: string;
  examDate: string;
}

export interface ReminderLogItem {
  round: number;
  timestamp: string;
  tone: MessageTone;
  scenario?: ReminderScenario;
  preview: string;
  message?: string;
}

export interface StudentSlip {
  id: string;
  classId: string;
  studentCode: string;
  studentName: string;
  parentName: string;
  status: SlipStatus;
  scoreSummary?: string;
  teacherNote?: string;
  createdAt?: string;
  confirmedAt?: string;
  parentMessage?: string;
  reminderCount: number;
  lastRemindedAt?: string;
  reminderLogs: ReminderLogItem[];
  daysSinceCreated?: number;
}

export interface KpiStats {
  total: number;
  notCreated: number;
  createdPending: number;
  confirmed: number;
  createdTotal: number;
  confirmationRate: number;
}

export interface ClassKpiSummary {
  classRoom: ClassRoom;
  kpi: KpiStats;
}

export interface ZnsEstimate {
  count: number;
  unitCostVnd: number;
  totalCostVnd: number;
}

export interface MessageTemplate {
  id: string;
  targetStatus: ReminderScenario;
  label: string;
  tone: MessageTone;
  content: string;
}

export interface GuardrailCheck {
  noSensitiveScoreExposed: boolean;
  politeNeutralTone: boolean;
  noRealContactInfo: boolean;
  warnings: string[];
}

export type RefineFallbackReason =
  | 'no-api-key'
  | 'offline'
  | 'timeout'
  | 'network-error'
  | 'invalid-response';

export interface RefineMessageResult {
  text: string;
  guardrail: GuardrailCheck;
  source: 'ai-api' | 'local-fallback';
  usedFallback: boolean;
  fallbackReason?: RefineFallbackReason;
  variantIndex: number;
}
```

### `localStorage`, Khởi tạo, Fallback lệch schema & Reset (`src/hooks/useTrackerStore.ts`)
- **Key lưu trữ:** `STORAGE_KEY = 'tlcb_feedback_tracker_v1'` (L21). Chỉ lưu mảng `StudentSlip[]`; các state giao diện (`activeClassId`, `filterStatus`, `searchQuery`, `activeView`, `workspaceTab`) chỉ nằm trong RAM (`useState`).
- **Khởi tạo mặc định (`loadSlipsFromStorage`, L100-124):** Nếu chưa có key trong `localStorage`, gọi `cloneInitialSlips()` sao chép sâu `INITIAL_SLIPS` (**60 học sinh:** `5A1` có 3 HS từ `BASE_SLIPS`; `5A2` có 57 HS gồm 12 HS từ `BASE_SLIPS` + 45 HS sinh động từ `buildExtra5A2Slips()` trong `mockData.ts`) và ghi ngay vào `localStorage`.
- **Xử lý khi dữ liệu cũ hỏng / lệch schema:**
  - Bọc `JSON.parse` trong `try/catch`.
  - Kiểm tra 4 điều kiện: `Array.isArray(parsed)`, `parsed.length === INITIAL_SLIPS.length` (`60`), `parsed.every(isValidSlip)` (check trường scalar, `VALID_STATUSES`, `Array.isArray(reminderLogs)` — **chưa validate phần tử bên trong `reminderLogs`**), và `hasExpectedClasses(parsed)`.
  - Nếu sai schema/độ dài → ghi đè lại `cloneInitialSlips()` vào `localStorage`. Nếu `JSON.parse` lỗi → trả về `cloneInitialSlips()` (không crash app). `saveSlipsToStorage` cũng bọc `try/catch`.
- **Cơ chế nút Reset (`HeaderBar.tsx:55-88` → `App.tsx:102-110` → `useTrackerStore.ts:239-251`):**
  - Bấm `Reset dữ liệu mẫu` mở hộp xác nhận 2 bước inline (`Xác nhận reset` / `Hủy`).
  - `resetMockData()` xóa `STORAGE_KEY`, lưu lại `cloneInitialSlips()`, đặt `activeClassId = '5A1'`, `filterStatus = 'ALL'`, `searchQuery = ''`; `handleResetMockData()` đưa `activeView` về `'teacher'`, `workspaceTab` về `'class'`, đóng mọi modal/drawer và hiện toast.

### State Machine & Hành động chuyển trạng thái thực tế
- **Đúng 3 trạng thái:** `'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED'`.
- **4 hành động thay đổi dữ liệu trong `useTrackerStore.ts`:**
  1. `createMockSlip(studentId)` (L153-170): Chỉ tác động khi `status === 'NOT_CREATED'` → chuyển sang `'CREATED_PENDING'`, gán `createdAt`, `daysSinceCreated: 0`, `scoreSummary` và `teacherNote` mặc định nếu thiếu.
  2. `confirmSlip(studentId, parentMessage)` (L172-190): Chuyển/cập nhật sang `'CONFIRMED'` (từ `CREATED_PENDING`, hoặc sửa lời nhắn khi đã `CONFIRMED`), gán `confirmedAt = now`, xóa `daysSinceCreated = undefined`, lưu `parentMessage` đã `.trim()` (rỗng thì thành `undefined`).
  3. `logReminder(studentId, payload?)` (L192-237): **Giữ nguyên `status`**, thêm bản ghi vào `reminderLogs` và cập nhật `lastRemindedAt`. Nếu `payload.scenario === 'THANK_YOU' && slip.status === 'CONFIRMED'` thì ghi `round: 0` và **không tăng `reminderCount`**; mọi trường hợp khác tăng `reminderCount += 1`.
  4. `resetMockData()` (L239-251): Khôi phục toàn bộ về `INITIAL_SLIPS`. Không có action hạ trạng thái (hủy xác nhận hay xóa phiếu).

---

## 4. Kiểm tra Quy tắc Nghiệp vụ (Business Invariants)

### Công thức KPI trích thẳng từ `src/hooks/useTrackerStore.ts:35-61`

```ts
export function calcConfirmationRate(createdPending: number, confirmed: number): number {
  const denom = createdPending + confirmed;
  if (denom === 0) return 0;
  return Math.round((confirmed / denom) * 100);
}

export function computeKpiForSlips(slips: readonly StudentSlip[]): KpiStats {
  let notCreated = 0;
  let createdPending = 0;
  let confirmed = 0;

  for (const slip of slips) {
    if (slip.status === 'NOT_CREATED') notCreated += 1;
    else if (slip.status === 'CREATED_PENDING') createdPending += 1;
    else if (slip.status === 'CONFIRMED') confirmed += 1;
  }

  const createdTotal = createdPending + confirmed;
  return {
    total: slips.length,
    notCreated,
    createdPending,
    confirmed,
    createdTotal,
    confirmationRate: calcConfirmationRate(createdPending, confirmed),
  };
}
```

- **Xử lý `NOT_CREATED` & mẫu số `0`:** `denom = createdPending + confirmed` **loại trừ hoàn toàn `NOT_CREATED`**; nếu `denom === 0` trả về `0` (`0%`).
- **Số liệu mặc định thực tế:** `5A1` = `1/2 = 50%` (1 `CONFIRMED`, 1 `CREATED_PENDING`, 1 `NOT_CREATED`); `5A2` = `22/47 = 47%` (22 `CONFIRMED`, 25 `CREATED_PENDING`, 10 `NOT_CREATED`); toàn khối = `23/49 = 47%`.

### Rà soát Ngữ nghĩa UI Copy
- **Trạng thái & KPI:** Không có nhãn/badge nào dùng `"Đã gửi"`, `"Đã xem"` (với nghĩa trạng thái phiếu), hay `"Tỷ lệ đã đọc"`.
- **Câu giải thích ngữ nghĩa xuất hiện ở 3 nơi:**
  1. `ClassComparisonBar.tsx:153`: `"Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc"`.
  2. `KpiSummaryCards.tsx:36`: `"Không phải tỷ lệ đã gửi hay đã đọc"`.
  3. `ReminderDrawer.tsx:359`: `"Chế độ mô phỏng · Không tự động gửi tin nhắn thật. Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc."`.
- **Các chỗ hợp lệ có chữ `"đã xem"` / `"gửi"` (thuộc ngữ cảnh thao tác Phụ huynh):** Nút `"Xác nhận đã xem phiếu"` (`ParentSlipView.tsx:329`), nhãn `"Lời nhắn gửi giáo viên (giả lập)"` (`ParentSlipView.tsx:229,288`), lời nhắn mẫu của phụ huynh (`mockData.ts:56,83,342,436`) và câu cảm ơn phụ huynh (`messageTemplates.ts:159`). Tab `ClassOverviewTable.tsx` không lặp lại dòng giải thích trong thẻ `"Tỷ lệ chung"` mà dùng chung pill giải thích ở `ClassComparisonBar.tsx:153`.

### Đếm số cú click thực tế từ lúc mở trang (`5A1`, `workspaceTab = 'class'`, `filterStatus = 'ALL'`)
- **(a) Lọc ra phiếu chưa xác nhận:**
  - Trên lớp mặc định `5A1`: **1 click** → bấm nút `Chưa xác nhận (1)` (`FilterBar.tsx:41-58`).
  - Trên lớp `5A2`: **2 click** qua tab Tổng quan (`Tổng quan các lớp` hoặc `So sánh các lớp` → `Lọc chờ (25)` ở `ClassOverviewTable.tsx:188`), hoặc **3 click** qua combobox (`class-selector-trigger` → `class-tab-5A2` → `Chưa xác nhận (25)`).
- **(b) Mở màn Phụ huynh xác nhận rồi quay lại Giáo viên:**
  - Tối thiểu **3 click** (nếu bấm xác nhận trực tiếp): `Mở màn hình Phụ huynh` (`StudentTable.tsx:269`) → `Xác nhận đã xem phiếu` (`ParentSlipView.tsx:329`) → `Quay lại bảng Giáo viên` (`ParentSlipView.tsx:57` hoặc `L273`).
  - **4 click** nếu chọn thêm 1 câu trả lời nhanh (`QUICK_PARENT_REPLIES`, `ParentSlipView.tsx:315`) trước khi bấm xác nhận.
  - *(Lưu ý: nếu trước đó đã lọc `Chưa xác nhận` [+1 click], khi quay lại bảng vẫn giữ bộ lọc `CREATED_PENDING` nên cần thêm +1 click vào `Tất cả` hoặc `Đã xác nhận` để thấy lại học sinh vừa xác nhận.)*

---

## 5. Các tính năng Điểm cộng & Lớp AI (đối chiếu code thực tế)

### Mức độ hoàn thiện từng tính năng
- **Thống kê & so sánh theo lớp (`ClassComparisonBar.tsx`, `ClassOverviewTable.tsx`):** **Hoạt động đầy đủ.** Có 2 tab (`Điều phối lớp đang chọn` / `Tổng quan các lớp`), combobox tìm lớp ưu tiên lớp tỷ lệ thấp (`sortClassSummariesByPriority`), 4 thẻ KPI tổng, progress bar theo lớp, nút `Lọc chờ (n)` nhảy thẳng vào danh sách chưa xác nhận của lớp đó. Dữ liệu `5A2` mở rộng lên 57 HS kèm phân trang tự động (`PAGE_SIZE = 20` trong `StudentTable.tsx:367`).
- **Mô phỏng nhắc lần 2 & Nhật ký Mini-log (`StudentTable.tsx`, `ParentSlipView.tsx`):** **Hoạt động đầy đủ.** Nhãn nút tự đổi (`Soạn nhắc` → `Mô phỏng nhắc lần 2` → `Mô phỏng nhắc lần N+1` tại `getReminderButtonLabel` `StudentTable.tsx:237-241`); nhật ký `CollapsibleMiniLog` (`StudentTable.tsx:148-209`) sổ gọn theo từng học sinh; phía `ParentSlipView.tsx:124-177` hiển thị đầy đủ lịch sử `Lời nhắn từ giáo viên (Mô phỏng · N)`.
- **Mẫu lời nhắn theo trạng thái (`messageTemplates.ts`, `ReminderDrawer.tsx`):** **Hoạt động đầy đủ.** 3 kịch bản (`REMIND_1`, `REMIND_2`, `THANK_YOU`) × 3 giọng (`neutral`/Lịch sự, `concise`/Ngắn gọn, `warm`/Thân thiện) = 9 mẫu gốc + 18 biến thể local; tự chọn kịch bản mặc định qua `getDefaultScenarioForSlip()`; hỗ trợ `Sao chép` và `Khôi phục mẫu gốc`.
- **Quá hạn / Hàng đợi quá hạn (`StudentTable.tsx:67-88`):** **Mới có badge hiển thị, chưa có hàng đợi/bộ lọc riêng.** `OverdueBadge` gắn nhãn `Quá hạn > 72h` (`daysSinceCreated >= 3`) và `Quá hạn > 7 ngày` (`daysSinceCreated >= 7`) dựa trên số tĩnh từ `mockData.ts`.
- **Ước tính Zalo ZNS:** **Chưa hiển thị lên UI** (mới tính `znsEstimate` trong `useTrackerStore.ts`).

### Chi tiết AI & Guardrail (`src/utils/aiGuardrail.ts`, `src/components/ReminderDrawer.tsx`)
- **Cơ chế AI tinh chỉnh (`refineReminderMessage`, `aiGuardrail.ts:322-421`):** **Hybrid Offline-first.** Mặc định chạy 100% cục bộ (luân phiên 2 biến thể trong `LOCAL_REFINEMENT_VARIANTS` theo `variantIndex`, gắn banner `Đang dùng bộ mẫu cục bộ (Offline-safe)`). Nếu cấu hình đủ `VITE_AI_API_ENDPOINT` + `VITE_AI_API_KEY` và trình duyệt online, hàm gửi request tới LLM API chuẩn OpenAI `choices[0].message.content` (mặc định `gpt-4o-mini`, `temperature: 0.4`, `timeout = 4000ms`), rồi chạy `runGuardrailCheck(aiText)` kiểm duyệt lại đầu ra; mọi lỗi/timeout/offline tự rơi về `local-fallback`.
- **3 chốt Guardrail (`runGuardrailCheck`, `aiGuardrail.ts:160-223`) — chạy thuần cục bộ (rule-based/regex) real-time theo từng ký tự qua `useMemo` (`ReminderDrawer.tsx:122`):**
  1. `noSensitiveScoreExposed` (**Không tự động lộ điểm số nhạy cảm**):
     - 3 regex trong `SCORE_PATTERN_SPECS`: thang `/10` (`... / 10`), số kèm `điểm|đ`, và cụm `điểm|điểm số|đạt|được` theo sau là số.
     - 11 cụm từ chuẩn hóa không dấu (`normalizeVietnamese`) trong `SENSITIVE_SCORE_PHRASES`: `duoi trung binh`, `diem kem`, `diem yeu`, `diem liet`, `xep loai yeu`, `xep loai kem`, `hoc luc yeu`, `hoc luc kem`, `chua dat chuan`, `rot mon`, `truot mon`.
  2. `politeNeutralTone` (**Giọng văn trung lập, không gây áp lực**):
     - 23 cụm từ chuẩn hóa không dấu trong `NEGATIVE_TONE_PHRASES`: `yeu kem`, `cham hieu`, `hoc kem`, `hoc dot`, `luoi bieng`, `luoi hoc`, `thieu co gang`, `that vong`, `te hai`, `khong quan tam`, `bo mac`, `thieu trach nhiem`, `phai ky ngay`, `ky ngay`, `xac nhan ngay lap tuc`, `bat buoc phai`, `canh cao`, `phe binh`, `trach phat`, `qua cham tre`, `tai sao chua`, `gap lam roi`, `bat buoc`.
     - Kết hợp `ACCENTED_NEGATIVE_REGEX` (`/(?<!\p{L})(?:kém|yếu|lười|bắt buộc)(?!\p{L})/giu`) để bắt từ đơn có dấu mà không bắt nhầm `"kèm"`, `"yêu cầu"`.
  3. `noRealContactInfo` (**Không chứa SĐT, email hoặc đường dẫn thật**):
     - `VN_PHONE_REGEX`: SĐT Việt Nam đầu `0` hoặc `+84` (di động `3/5/7/8/9` hoặc máy bàn `2x`).
     - `EMAIL_REGEX`: `\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b`.
     - `URL_REGEX`: `http(s)://...`, `www....`, các domain rút gọn/MXH (`zalo.me/`, `fb.com/`, `facebook.com/`, `bit.ly/`, `tinyurl.com/`, `forms.gle/`, `docs.google.com/`, `drive.google.com/`), hoặc tên miền đuôi `.com/.vn/.net/.org/.edu.vn/.io/.me/.app`.
- **Trải nghiệm Human-in-the-loop (`ReminderDrawer.tsx`):**
  - Nút `Thử chèn lỗi để test Guardrail` (`L475-482`) điền `GUARDRAIL_DEMO_VIOLATION_TEXT` (`4.5/10`, `yếu kém`, `bắt buộc phải ký ngay`, `0900 000 000`, `https://example.com/phieu-mau`), làm cả 3 chốt chuyển đỏ + hiện khung `Cảnh báo chặn duyệt mù — chi tiết cần điều chỉnh`.
  - Nút chính `Ghi nhận mô phỏng nhắc lần N` bị khóa (`disabled={!canLogReminder}`, với `canLogReminder = hasContent && passedAllGates && Boolean(slip)`) cho đến khi giáo viên sửa tay hết lỗi và cả 3 chốt đạt xanh.

---

## 6. Mức độ gắn với sản phẩm gốc & Rà soát Out-of-Scope

### Nhận diện & Liên kết với *Trợ lý chấm bài*
- **Bảng màu thực tế trong UI:** Nền `#F7F5EE`, thẻ `#FFFFFF`, viền `#E6E2D6`, primary `#1F6E65` (hover `#185850`), chữ `#1F2937` / `#4B5563`; badge `CONFIRMED` (`#ECFDF5`/`#047857`), `CREATED_PENDING` (`#FFFBEB`/`#B45309`), `NOT_CREATED` (`#F3F4F6`/`#4B5563`), lỗi Guardrail/quá hạn (`#FEF2F2`/`#B91C1C`).
- **Bố cục điều hướng & gắn kết sản phẩm gốc:** `HeaderBar.tsx` mang thương hiệu `Trợ lý chấm bài · Theo dõi phản hồi phụ huynh · Chế độ mô phỏng cục bộ` + pill chuyển ngữ cảnh `Giáo viên` / `Mô phỏng Phụ huynh`; các lớp gắn ngữ cảnh đợt kiểm tra (`examTitle`, `examDate`); `ParentSlipView.tsx` mô phỏng trực tiếp `Kết quả chấm bài (Mẫu)` (`scoreSummary`) và `Nhận xét của giáo viên (Mẫu)` (`teacherNote`). *(Ghi nhận thêm: chưa có menu chuyển về luồng chấm bài gốc hay bộ chọn nhiều đợt chấm trong cùng 1 lớp.)*

### Rà soát Out-of-Scope (Không làm)
- **Auth / Login thật:** Không có.
- **Backend / Cloud DB (Firebase, Supabase...):** Không có (100% `localStorage`).
- **Gửi Zalo / SMS / Email / tạo link chia sẻ thật:** Không có (chỉ ghi log cục bộ và copy clipboard).
- **Dữ liệu người dùng / học sinh thật:** Không có (toàn bộ 60 học sinh và phụ huynh đều gắn hậu tố `(Mẫu)`; text demo lỗi dùng số giả `0900 000 000` và `https://example.com/phieu-mau`).
- **Lưu ý duy nhất:** Có sẵn code gọi LLM endpoint qua `fetch` trong `src/utils/aiGuardrail.ts` nếu người build tự nạp biến môi trường `VITE_AI_API_*` (mặc định không kích hoạt).

---

## 7. Điểm yếu & Rủi ro Agent tự phát hiện

1. **Mất ngữ cảnh khi bấm F5 tại màn hình Phụ huynh / lớp `5A2` / tab `Tổng quan`:**
   `useTrackerStore` chỉ lưu `slips` vào `localStorage`; các state điều hướng (`activeView` trong `App.tsx:37`, `workspaceTab` trong `App.tsx:38`, `activeClassId` và `filterStatus` trong `useTrackerStore.ts:143-144`) đều nằm trong RAM. Bấm **F5** ngay tại `ParentSlipView` sẽ đưa người dùng văng về màn hình Giáo viên của lớp `5A1`.
2. **Mất dấu dòng vừa xác nhận & mất hiệu ứng highlight 2 giây khi đang bật lọc `Chưa xác nhận`:**
   `handleBackToTeacher(highlightId)` (`App.tsx:77-84`) không đổi `filterStatus`. Nếu giáo viên lọc `Chưa xác nhận` → mở màn Phụ huynh xác nhận cho học sinh → quay lại bảng, học sinh đó đã thành `CONFIRMED` nên biến mất khỏi danh sách đang lọc, khiến hiệu ứng `.animate-tlcb-highlight` (2 giây) diễn ra khi dòng không hiển thị.
3. **Edge case Guardrail khi ô soạn tin rỗng & nút `Sao chép` không kiểm tra Guardrail:**
   - Khi `draftText` rỗng hoặc toàn khoảng trắng, `runGuardrailCheck('')` (`aiGuardrail.ts:162-169`) trả về cả 3 cờ `true` — trong `ReminderDrawer.tsx:562-605`, badge tiêu đề báo `"Chưa có nội dung"` nhưng 3 dòng tiêu chí bên dưới vẫn hiện tích xanh.
   - Nút `Sao chép` (`ReminderDrawer.tsx:515-520`) chỉ đặt `disabled={!hasContent}`, không kiểm tra `passedAllGates`, nên giáo viên vẫn có thể copy nội dung đang vi phạm Guardrail (lộ điểm số/SĐT) ra ngoài để gửi tay.
4. **Ràng buộc kịch bản chưa chặt, lỗi reset trang phân trang & check độ dài schema cứng:**
   - Trong `ReminderDrawer.tsx:416-434`, giáo viên có thể chọn `Cảm ơn phụ huynh` cho phiếu `CREATED_PENDING` (khi lưu, `useTrackerStore.ts:201,217` vẫn tăng `reminderCount` lên 1 như một lượt nhắc), hoặc chọn `Nhắc lần 1/2` cho phiếu đã `CONFIRMED`.
   - `StudentTable.tsx:383-385` chỉ reset `currentPage` khi `slips.length` thay đổi — nếu đổi giữa hai tập lọc có cùng số lượng phần tử trong khi đang ở trang 2, trang sẽ không tự về 1.
   - `loadSlipsFromStorage()` (`useTrackerStore.ts:112`) ép cứng `parsed.length !== INITIAL_SLIPS.length` (`60`) và không validate sâu phần tử trong `reminderLogs`; nếu thay đổi số HS mẫu giữa các bản build, dữ liệu đã lưu của người dùng bị reset âm thầm.
5. **Chênh lệch với mục tiêu ZNS & trải nghiệm nhỏ trên mobile / sửa lời nhắn đã xác nhận:**
   - `znsEstimate` đã code trong `useTrackerStore.ts:283-290` nhưng chưa hiển thị ở `FilterBar.tsx` hay `KpiSummaryCards.tsx`.
   - Trong `ParentSlipView.tsx:220-268`, khi phụ huynh mở `"Cập nhật lời nhắn giả lập"`, xóa trắng ô nhập rồi bấm `"Lưu cập nhật lời nhắn"`, `confirmSlip` sẽ xóa luôn `parentMessage` cũ thành `undefined` mà không hỏi lại.
   - Trên màn hình hẹp (`< 360px`), khu vực chọn lớp trong `ClassComparisonBar.tsx:174-187` chứa 4 badge dễ rớt nhiều dòng và `ReminderDrawer.tsx` (661 LOC) buộc cuộn khá dài mới tới hộp 3 chốt Guardrail và nút duyệt ở footer.
