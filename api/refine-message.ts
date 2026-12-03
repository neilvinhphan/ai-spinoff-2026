declare const process: { env: Record<string, string | undefined> };

type Scenario = 'REMIND_1' | 'REMIND_2' | 'THANK_YOU';
type Tone = 'neutral' | 'warm' | 'concise';

const ALLOWED_SCENARIOS = new Set<Scenario>(['REMIND_1', 'REMIND_2', 'THANK_YOU']);
const ALLOWED_TONES = new Set<Tone>(['neutral', 'warm', 'concise']);

const SCENARIO_LABELS: Record<Scenario, string> = {
  REMIND_1: 'Nhắc nhẹ lần 1 (phiếu vừa tạo, chưa xác nhận)',
  REMIND_2: 'Mô phỏng nhắc lần 2 (nhắc lại nhẹ nhàng)',
  THANK_YOU: 'Cảm ơn phụ huynh sau khi đã xác nhận phiếu',
};

const TONE_LABELS: Record<Tone, string> = {
  neutral: 'Lịch sự, chuẩn mực',
  concise: 'Ngắn gọn, súc tích',
  warm: 'Thân thiện, gần gũi',
};

const SERVER_TIMEOUT_MS = 3500;
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

function clampText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function jsonError(reason: string, status: number): Response {
  return Response.json({ ok: false, reason }, { status, headers: NO_STORE_HEADERS });
}

function stripOuterQuotes(text: string): string {
  const trimmed = text.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith('“') && trimmed.endsWith('”'))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function extractGeminiText(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const record = payload as Record<string, unknown>;
  const candidates = record.candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) return null;
  const first = candidates[0] as Record<string, unknown> | undefined;
  const content = first?.content as Record<string, unknown> | undefined;
  const parts = content?.parts;
  if (!Array.isArray(parts)) return null;

  const combined = parts
    .map((part) => {
      if (part && typeof part === 'object') {
        const text = (part as Record<string, unknown>).text;
        return typeof text === 'string' ? text : '';
      }
      return '';
    })
    .join('')
    .trim();

  if (!combined) return null;
  return stripOuterQuotes(combined);
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return jsonError('missing-server-key', 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError('invalid-json', 400);
  }

  if (!body || typeof body !== 'object') {
    return jsonError('invalid-payload', 400);
  }

  const record = body as Record<string, unknown>;
  const studentName = clampText(record.studentName, 80);
  const examTitle = clampText(record.examTitle, 120);
  if (!studentName || !examTitle) {
    return jsonError('invalid-payload', 400);
  }

  const parentName = clampText(record.parentName, 100) || `Phụ huynh em ${studentName}`;
  const rawScenario = typeof record.scenario === 'string' ? record.scenario.trim() : '';
  const scenario: Scenario = ALLOWED_SCENARIOS.has(rawScenario as Scenario)
    ? (rawScenario as Scenario)
    : 'REMIND_1';

  const rawTone = typeof record.tone === 'string' ? record.tone.trim() : '';
  const tone: Tone = ALLOWED_TONES.has(rawTone as Tone) ? (rawTone as Tone) : 'neutral';

  const currentDraft = clampText(record.currentDraft, 600);
  const teacherNote = clampText(record.teacherNote, 240);
  const parentMessage = clampText(record.parentMessage, 320);

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent`;

  const systemInstruction = [
    'Bạn là trợ lý soạn lời nhắn giáo viên trao đổi với phụ huynh trong ứng dụng Trợ lý chấm bài.',
    'Bắt buộc tuân thủ tuyệt đối 4 luật sau:',
    '1) Viết bằng tiếng Việt tự nhiên, ngắn gọn đúng 2-3 câu. Chỉ trả về đúng nội dung lời nhắn, không tiêu đề, không markdown, không dấu ngoặc kép bao quanh.',
    '2) TUYỆT ĐỐI KHÔNG nêu điểm số cụ thể hoặc đánh giá xếp loại nhạy cảm (ví dụ X/10, X điểm, dưới trung bình, điểm kém).',
    '3) Giọng văn trung lập, lịch sự, khích lệ và đồng hành; KHÔNG dùng từ tiêu cực, trách móc hay gây áp lực (ví dụ yếu kém, chậm hiểu, lười, phải ký ngay, bắt buộc, cảnh cáo, phê bình).',
    '4) TUYỆT ĐỐI KHÔNG chèn số điện thoại, email hay đường dẫn URL; TUYỆT ĐỐI KHÔNG dùng cụm từ "đã gửi" hoặc "đã đọc" — chỉ nói phiếu kết quả đã được tạo và mời phụ huynh xem nhận xét, bấm xác nhận khi thuận tiện.',
  ].join('\n');

  const userLines: string[] = [
    `Kịch bản: ${SCENARIO_LABELS[scenario]}`,
    `Giọng văn: ${TONE_LABELS[tone]}`,
    `Học sinh: ${studentName}`,
    `Phụ huynh: ${parentName}`,
    `Đợt kiểm tra: ${examTitle}`,
  ];

  if (currentDraft) {
    userLines.push(`Bản nháp hiện tại để tham khảo tinh chỉnh: ${currentDraft}`);
  }
  if (scenario === 'THANK_YOU' && parentMessage) {
    userLines.push(
      `Lời nhắn phụ huynh vừa gửi trên phiếu: "${parentMessage}". Hãy phản hồi cảm ơn và giải đáp/đồng hành bám sát trực tiếp nội dung phụ huynh vừa chia sẻ.`,
    );
  }
  if (teacherNote) {
    userLines.push(
      `Ý dặn thêm của giáo viên cần lồng ghép khéo léo vào lời nhắn (vẫn đảm bảo không lộ điểm số hay thông tin liên hệ): ${teacherNote}`,
    );
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, SERVER_TIMEOUT_MS);

  const startedAt = Date.now();

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userLines.join('\n') }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 280,
        },
      }),
    });

    const latencyMs = Math.max(1, Date.now() - startedAt);

    if (!upstream.ok) {
      return jsonError('upstream-error', 502);
    }

    const data: unknown = await upstream.json();
    const text = extractGeminiText(data);
    if (!text) {
      return jsonError('empty-upstream-response', 502);
    }

    return Response.json(
      {
        ok: true,
        text,
        provider: 'gemini',
        model,
        latencyMs,
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    if (timedOut || (error instanceof Error && error.name === 'AbortError')) {
      return jsonError('upstream-timeout', 504);
    }
    return jsonError('upstream-network-error', 502);
  } finally {
    clearTimeout(timeoutId);
  }
}
