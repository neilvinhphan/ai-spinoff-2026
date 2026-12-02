#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Kiểm tra tính hợp lệ của Workspace Plugin trong Antigravity ==="
if command -v agy >/dev/null 2>&1; then
  agy plugin validate .agents/plugins/parent-feedback-tracker || true
else
  echo "[!] Chưa thấy lệnh 'agy' trong PATH — bỏ qua bước validate CLI."
fi

echo ""
echo "=== 2. Cài thêm 3 skill bổ trợ của Vercel cho dự án này (không đè UI Design System) ==="
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a antigravity
npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices -a antigravity
npx skills add vercel-labs/agent-skills --skill deploy-to-vercel -a antigravity

echo ""
echo "=== 3. Hoàn tất! ==="
echo "- Workspace plugin đã đặt tại: .agents/plugins/parent-feedback-tracker/"
echo "- MCP cục bộ (Playwright + Context7) đã đặt tại: .agents/mcp_config.json"
echo "- Lưu ý: Trong repo này, KHÔNG gọi /gemini-frontend-design hay GSAP để tránh đè màu #F7F5EE / #1F6E65 của Trợ lý chấm bài."
