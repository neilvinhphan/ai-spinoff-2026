const SCORE_OUT_OF_10_REGEX = /(\d+(?:[.,]\d+)?)\s*\/\s*10/;
const LEADING_SCORE_PREFIX_REGEX = /^\s*\d+(?:[.,]\d+)?\s*\/\s*10\s*(?:[–—\-:]\s*)?/;

/**
 * Trích xuất điểm số trên thang 10 từ chuỗi scoreSummary (VD: "8.5/10 – ..." -> 8.5)
 * để hiển thị ở các màn hình ngữ cảnh v1.15.12 mà không sửa schema StudentSlip.
 */
export function parseNumericScore(scoreSummary?: string): number | null {
  if (!scoreSummary) return null;
  const match = SCORE_OUT_OF_10_REGEX.exec(scoreSummary);
  if (!match) return null;
  const parsed = Number.parseFloat(match[1].replace(',', '.'));
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

/**
 * Tách phần mô tả từ scoreSummary (loại bỏ tiền tố điểm X/10 ở đầu)
 * để tránh lặp lại số điểm khi đã hiển thị badge điểm riêng.
 */
export function extractScoreSummaryNote(scoreSummary?: string): string {
  const trimmed = scoreSummary?.trim() ?? '';
  if (!trimmed) return '';
  const stripped = trimmed.replace(LEADING_SCORE_PREFIX_REGEX, '').trim();
  return stripped || trimmed;
}

export function getScoreBadgeClass(score: number | null): string {
  if (score === null) {
    return 'bg-stone-100 text-slate-500 ring-stone-200/80';
  }
  if (score >= 8.5) {
    return 'bg-[#ECFDF5] text-[#047857] ring-[#A7F3D0]/80';
  }
  if (score >= 7.0) {
    return 'bg-[#E6F4F1] text-[#1F6E65] ring-[#1F6E65]/20';
  }
  return 'bg-[#FFFBEB] text-[#B45309] ring-[#FDE68A]/90';
}
