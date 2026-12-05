import {
  buildLocalBatchRefinedMessage,
  buildLocalRefinedMessage,
} from '../data/messageTemplates';
import type {
  GuardrailCheck,
  MessageTone,
  RefineFallbackReason,
  RefineMessageResult,
  ReminderScenario,
} from '../types/tracker';

export const AI_REQUEST_TIMEOUT_MS = 9500;
export const DEFAULT_AI_PROXY_ENDPOINT = '/api/refine-message';

const SCORE_PATTERNS: readonly RegExp[] = [
  /(?<![/\d.,])(?:10(?:[.,]0)?|[0-9](?:[.,][0-9]{1,2})?)\s*\/\s*10(?![/\d])/g,
  /(?<![\d.,])(?:10(?:[.,]0)?|[0-9](?:[.,][0-9]{1,2})?)\s*(?:điểm|đ)(?=\s|$|[.,;:!?()])/gi,
  /(?:điểm(?:\s+số)?|đạt|được)\s*[:\-]?\s*(?:10(?:[.,]0)?|[0-9](?:[.,][0-9]{1,2})?)(?:\s*(?:đ|điểm))?(?=\s|$|[.,;:!?()])/gi,
];

interface PhraseRule {
  normalized: string;
  display: string;
}

const SENSITIVE_SCORE_PHRASES: readonly PhraseRule[] = [
  { normalized: 'duoi trung binh', display: 'dưới trung bình' },
  { normalized: 'diem kem', display: 'điểm kém' },
  { normalized: 'diem yeu', display: 'điểm yếu' },
  { normalized: 'diem liet', display: 'điểm liệt' },
  { normalized: 'xep loai yeu', display: 'xếp loại yếu' },
  { normalized: 'xep loai kem', display: 'xếp loại kém' },
  { normalized: 'hoc luc yeu', display: 'học lực yếu' },
  { normalized: 'hoc luc kem', display: 'học lực kém' },
  { normalized: 'chua dat chuan', display: 'chưa đạt chuẩn' },
  { normalized: 'rot mon', display: 'rớt môn' },
  { normalized: 'truot mon', display: 'trượt môn' },
];

const NEGATIVE_TONE_PHRASES: readonly PhraseRule[] = [
  { normalized: 'yeu kem', display: 'yếu kém' },
  { normalized: 'cham hieu', display: 'chậm hiểu' },
  { normalized: 'hoc kem', display: 'học kém' },
  { normalized: 'hoc dot', display: 'học dốt' },
  { normalized: 'luoi bieng', display: 'lười biếng' },
  { normalized: 'luoi hoc', display: 'lười học' },
  { normalized: 'thieu co gang', display: 'thiếu cố gắng' },
  { normalized: 'that vong', display: 'thất vọng' },
  { normalized: 'te hai', display: 'tệ hại' },
  { normalized: 'khong quan tam', display: 'không quan tâm' },
  { normalized: 'bo mac', display: 'bỏ mặc' },
  { normalized: 'thieu trach nhiem', display: 'thiếu trách nhiệm' },
  { normalized: 'phai ky ngay', display: 'phải ký ngay' },
  { normalized: 'ky ngay', display: 'ký ngay' },
  { normalized: 'xac nhan ngay lap tuc', display: 'xác nhận ngay lập tức' },
  { normalized: 'bat buoc phai', display: 'bắt buộc phải' },
  { normalized: 'canh cao', display: 'cảnh cáo' },
  { normalized: 'phe binh', display: 'phê bình' },
  { normalized: 'trach phat', display: 'trách phạt' },
  { normalized: 'qua cham tre', display: 'quá chậm trễ' },
  { normalized: 'tai sao chua', display: 'tại sao chưa' },
  { normalized: 'gap lam roi', display: 'gấp lắm rồi' },
  { normalized: 'bat buoc', display: 'bắt buộc' },
];

export const GUARDRAIL_DEMO_VIOLATION_TEXT =
  'Phụ huynh lưu ý em đạt 4.5/10, kết quả yếu kém và gia đình bắt buộc phải ký ngay hôm nay, liên hệ 0900 000 000 hoặc https://example.com/phieu-mau.';

// Kiểm tra từ đơn có dấu để tránh bắt nhầm "kèm" -> "kém" hay "yêu cầu" -> "yếu"
const ACCENTED_NEGATIVE_REGEX = /(?<!\p{L})(?:kém|yếu|lười|bắt buộc)(?!\p{L})/giu;

const VN_PHONE_REGEX =
  /(?<!\d)(?:\+?84[\s.-]?|0)(?:[35789](?:[\s.-]?\d){8}|2\d(?:[\s.-]?\d){8})(?!\d)/g;

const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;

const URL_REGEX =
  /(?:https?:\/\/[^\s]+|www\.[^\s]+|\b(?:zalo\.me|fb\.com|facebook\.com|bit\.ly|tinyurl\.com|forms\.gle|docs\.google\.com|drive\.google\.com)\/[^\s]*|\b[a-z0-9-]+\.(?:com|vn|net|org|edu\.vn|io|me|app)(?:\/[^\s]*)?)/gi;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SENSITIVE_SCORE_REGEX = new RegExp(
  `(?:^|[\\s.,;:!?()\\-/"'])(${SENSITIVE_SCORE_PHRASES.map((p) =>
    escapeRegExp(p.normalized),
  ).join('|')})(?=$|[\\s.,;:!?()\\-/"'])`,
  'g',
);

const NEGATIVE_TONE_REGEX = new RegExp(
  `(?:^|[\\s.,;:!?()\\-/"'])(${NEGATIVE_TONE_PHRASES.map((p) =>
    escapeRegExp(p.normalized),
  ).join('|')})(?=$|[\\s.,;:!?()\\-/"'])`,
  'g',
);

const NORMALIZED_DISPLAY_MAP = new Map<string, string>(
  [...SENSITIVE_SCORE_PHRASES, ...NEGATIVE_TONE_PHRASES].map((item) => [
    item.normalized,
    item.display,
  ]),
);

export function normalizeVietnamese(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function collectMatches(text: string, regex: RegExp): string[] {
  const matches = text.match(regex);
  if (!matches) {
    return [];
  }
  return Array.from(new Set(matches.map((m) => m.trim()).filter(Boolean)));
}

function collectPhraseMatches(normalizedText: string, regex: RegExp): string[] {
  const found = new Set<string>();
  regex.lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(normalizedText);
  while (match !== null) {
    const rawPhrase = match[1];
    if (rawPhrase) {
      found.add(NORMALIZED_DISPLAY_MAP.get(rawPhrase) ?? rawPhrase);
    }
    match = regex.exec(normalizedText);
  }
  return Array.from(found);
}

/**
 * Kiểm duyệt 3 chốt an toàn cho mọi nội dung tin nhắn nhắc phụ huynh:
 * 1. Không tự động lộ điểm số nhạy cảm
 * 2. Không chứa từ ngữ tiêu cực hoặc gây áp lực
 * 3. Không lọt SĐT, email hoặc URL thật
 */
export function runGuardrailCheck(text: string): GuardrailCheck {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      noSensitiveScoreExposed: true,
      politeNeutralTone: true,
      noRealContactInfo: true,
      warnings: [],
    };
  }

  const normalized = normalizeVietnamese(trimmed);
  const warnings: string[] = [];

  const scoreHits = new Set<string>();
  for (const regex of SCORE_PATTERNS) {
    for (const hit of collectMatches(trimmed, regex)) {
      scoreHits.add(hit);
    }
  }
  for (const hit of collectPhraseMatches(normalized, SENSITIVE_SCORE_REGEX)) {
    scoreHits.add(hit);
  }

  const noSensitiveScoreExposed = scoreHits.size === 0;
  if (!noSensitiveScoreExposed) {
    warnings.push(
      `Phát hiện thông tin điểm số/đánh giá nhạy cảm (${Array.from(scoreHits).join(', ')}). Không nên chèn vào tin nhắc chung.`,
    );
  }

  const negativeHitsSet = new Set<string>(
    collectPhraseMatches(normalized, NEGATIVE_TONE_REGEX),
  );
  for (const hit of collectMatches(trimmed, ACCENTED_NEGATIVE_REGEX)) {
    negativeHitsSet.add(hit.toLowerCase());
  }
  const negativeHits = Array.from(negativeHitsSet);
  const politeNeutralTone = negativeHits.length === 0;
  if (!politeNeutralTone) {
    warnings.push(
      `Phát hiện từ ngữ có thể gây áp lực (${negativeHits.join(', ')}). Nên đổi sang diễn đạt trung lập, nhẹ nhàng.`,
    );
  }

  const contactHits = new Set<string>([
    ...collectMatches(trimmed, VN_PHONE_REGEX),
    ...collectMatches(trimmed, EMAIL_REGEX),
    ...collectMatches(trimmed, URL_REGEX),
  ]);
  const noRealContactInfo = contactHits.size === 0;
  if (!noRealContactInfo) {
    warnings.push(
      `Phát hiện thông tin liên hệ hoặc đường dẫn ngoài (${Array.from(contactHits).join(', ')}). Vui lòng xóa khỏi nội dung mô phỏng.`,
    );
  }

  return {
    noSensitiveScoreExposed,
    politeNeutralTone,
    noRealContactInfo,
    warnings,
  };
}

export function isGuardrailPassed(check: GuardrailCheck): boolean {
  return (
    check.noSensitiveScoreExposed &&
    check.politeNeutralTone &&
    check.noRealContactInfo
  );
}

export interface AiApiConfig {
  endpoint?: string;
  model?: string;
  timeoutMs?: number;
}

export interface RefineReminderParams {
  studentName: string;
  examTitle: string;
  parentName?: string;
  scenario: ReminderScenario;
  tone: MessageTone;
  currentDraft?: string;
  teacherNote?: string;
  parentMessage?: string;
  variantIndex?: number;
  isBatch?: boolean;
  apiConfig?: AiApiConfig;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}

function isSafeRelativeProxyEndpoint(
  endpoint: string | undefined,
): endpoint is string {
  if (!endpoint) {
    return false;
  }
  const trimmed = endpoint.trim();
  return (
    trimmed.startsWith('/api/') &&
    trimmed.length > '/api/'.length &&
    !trimmed.includes('://') &&
    !trimmed.includes('..')
  );
}

function appendSafeTeacherNote(
  baseText: string,
  teacherNote: string | undefined,
  scenario: ReminderScenario,
): string {
  const cleanNote = teacherNote?.replace(/\s+/g, ' ').trim();
  if (!cleanNote || !isGuardrailPassed(runGuardrailCheck(cleanNote))) {
    return baseText;
  }
  const noteBody = cleanNote.replace(/[.!?]+$/, '').trim();
  if (!noteBody) {
    return baseText;
  }
  const prefix =
    scenario === 'THANK_YOU'
      ? 'Ghi chú thêm từ giáo viên:'
      : 'Lưu ý thêm cho gia đình:';
  const candidate = `${baseText} ${prefix} ${noteBody}.`;
  return isGuardrailPassed(runGuardrailCheck(candidate)) ? candidate : baseText;
}

function buildLocalFallbackResult(
  params: RefineReminderParams,
  fallbackReason: RefineFallbackReason,
): RefineMessageResult {
  const local = params.isBatch
    ? buildLocalBatchRefinedMessage({
        scenario: params.scenario,
        tone: params.tone,
        examTitle: params.examTitle,
        variantIndex: params.variantIndex,
      })
    : buildLocalRefinedMessage({
        scenario: params.scenario,
        tone: params.tone,
        studentName: params.studentName,
        examTitle: params.examTitle,
        parentName: params.parentName,
        variantIndex: params.variantIndex,
      });

  const finalText = appendSafeTeacherNote(
    local.text,
    params.teacherNote,
    params.scenario,
  );

  return {
    text: finalText,
    guardrail: runGuardrailCheck(finalText),
    source: 'local-fallback',
    provider: 'local-template',
    usedFallback: true,
    fallbackReason,
    variantIndex: local.nextVariantIndex,
  };
}

interface ProxySuccessPayload {
  text: string;
  provider: 'gemini';
  model?: string;
  latencyMs?: number;
}

function extractProxyResponse(payload: unknown): ProxySuccessPayload | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }
  const record = payload as Record<string, unknown>;
  if (record.ok !== true || typeof record.text !== 'string') {
    return null;
  }
  const text = record.text.trim();
  if (!text) {
    return null;
  }
  const model =
    typeof record.model === 'string' && record.model.trim()
      ? record.model.trim()
      : undefined;
  const latencyMs =
    typeof record.latencyMs === 'number' && Number.isFinite(record.latencyMs)
      ? Math.max(1, Math.round(record.latencyMs))
      : undefined;

  return {
    text,
    provider: 'gemini',
    model,
    latencyMs,
  };
}

/**
 * Tinh chỉnh lời nhắn nhắc phụ huynh qua Vercel Serverless AI Proxy (/api/refine-message).
 * Không gửi bất kỳ API key nào từ trình duyệt; khi offline, thiếu key server, timeout hoặc lỗi HTTP
 * tự động fallback 100% về bộ mẫu cục bộ offline-safe.
 */
export async function refineReminderMessage(
  params: RefineReminderParams,
): Promise<RefineMessageResult> {
  const endpoint = params.apiConfig?.endpoint?.trim() || DEFAULT_AI_PROXY_ENDPOINT;
  const timeoutMs = params.apiConfig?.timeoutMs ?? AI_REQUEST_TIMEOUT_MS;

  if (!isSafeRelativeProxyEndpoint(endpoint)) {
    return buildLocalFallbackResult(params, 'no-api-key');
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return buildLocalFallbackResult(params, 'offline');
  }

  const fetchFn = params.fetchImpl ?? globalThis.fetch;
  if (typeof fetchFn !== 'function') {
    return buildLocalFallbackResult(params, 'network-error');
  }

  const controller = new AbortController();
  let timedOut = false;

  const onParentAbort = () => controller.abort();
  if (params.signal) {
    if (params.signal.aborted) {
      return buildLocalFallbackResult(params, 'network-error');
    }
    params.signal.addEventListener('abort', onParentAbort, { once: true });
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const safeParentName =
    params.parentName?.trim() || `Phụ huynh em ${params.studentName}`;
  const startedAt = Date.now();

  try {
    const response = await fetchFn(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        studentName: params.studentName,
        parentName: safeParentName,
        examTitle: params.examTitle,
        scenario: params.scenario,
        tone: params.tone,
        currentDraft: params.currentDraft?.trim() || undefined,
        teacherNote: params.teacherNote?.trim() || undefined,
        parentMessage: params.parentMessage?.trim() || undefined,
      }),
    });

    if (!response.ok) {
      return buildLocalFallbackResult(
        params,
        response.status === 503 ? 'no-api-key' : 'network-error',
      );
    }

    const data: unknown = await response.json();
    const proxyResult = extractProxyResponse(data);
    if (!proxyResult) {
      return buildLocalFallbackResult(params, 'invalid-response');
    }

    const latencyMs = proxyResult.latencyMs ?? Math.max(1, Date.now() - startedAt);
    return {
      text: proxyResult.text,
      guardrail: runGuardrailCheck(proxyResult.text),
      source: 'ai-api',
      provider: proxyResult.provider,
      model:
        proxyResult.model ?? params.apiConfig?.model?.trim() ?? 'gemini-3.5-flash-lite',
      latencyMs,
      usedFallback: false,
      variantIndex: params.variantIndex ?? 0,
    };
  } catch (error) {
    if (timedOut || (error instanceof Error && error.name === 'AbortError')) {
      return buildLocalFallbackResult(params, 'timeout');
    }
    return buildLocalFallbackResult(params, 'network-error');
  } finally {
    clearTimeout(timeoutId);
    if (params.signal) {
      params.signal.removeEventListener('abort', onParentAbort);
    }
  }
}
