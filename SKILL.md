---
name: ai-token-context-optimizer
description: Use when reducing LLM prompt and structured-data tokens (45-65% savings via TOON encoding), auditing AGENTS.md/CLAUDE.md/SKILL.md bloat, packing context with --max-tokens, or generating .aiignore files. | Kích hoạt khi cần tiết kiệm 45-65% token AI bằng mã hóa TOON, tinh gọn AGENTS.md/CLAUDE.md/SKILL.md, đóng gói ngữ cảnh theo ngân sách token hoặc tạo file .aiignore.
---

# AI Token & Context Optimizer

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese with full diacritics). Keep CLI flags, TOON syntax, and file paths verbatim. | Phản hồi bằng ngôn ngữ của người dùng (Tiếng Anh hoặc Tiếng Việt có dấu đầy đủ). Giữ nguyên các cờ CLI, cú pháp TOON và đường dẫn tệp.

## Overview / Tổng quan

This skill provides deterministic, zero-dependency tools to cut LLM context and prompt token consumption by 45-65%:

1. **TOON Encoding (`scripts/token_optimizer.py`)**: Lossless `JSON / CSV <-> TOON` (Token-Oriented Object Notation) conversion with verified roundtrip equality, plus multi-model token estimation (`cl100k_base`, `claude`, `gemini`) aware of English, Vietnamese diacritics, and code.
2. **Prompt Slimming Audit (`scripts/token_optimizer.py audit`)**: Scans `AGENTS.md`, `CLAUDE.md`, and `SKILL.md` for polite filler, duplicate bullets, excessive blank lines, and redundant dividers.
3. **Budgeted Context Packing (`scripts/context_packer.ts`)**: Node 26 ESM TypeScript tool that packs repository files into an LLM-ready bundle respecting `--max-tokens` and `.aiignore` / `.gitignore` rules.
4. **Ignore File Generation (`scripts/aiignore_generator.js`)**: Auto-detects project stacks (Node.js, Python, Rust, Go) and generates `.aiignore`, `.cursorignore`, or `.claudeignore`.

## Quick Workflows / Quy trình nhanh

### 1. Convert JSON/CSV to TOON & Verify Roundtrip
```bash
python scripts/token_optimizer.py roundtrip templates/sample-verbose-records.json
python scripts/token_optimizer.py to-toon templates/sample-verbose-records.json --out data.toon
python scripts/token_optimizer.py from-toon data.toon --out restored.json
```

### 2. Audit & Slim System Prompts
```bash
python scripts/token_optimizer.py audit templates/sample-agents-bloated.md
python scripts/token_optimizer.py audit templates/sample-agents-bloated.md --out AGENTS.slim.md
```

### 3. Pack Context Within Token Budget
```bash
node scripts/context_packer.ts --dir . --max-tokens 4000
```

### 4. Generate `.aiignore`
```bash
node scripts/aiignore_generator.js --dir . --target .aiignore --dry-run
```

## References / Tài liệu tham chiếu

- [TOON Compact Data Spec](references/toon-compact-data-spec.md)
- [System Prompt Slimming Rules](references/system-prompt-slimming-rules.md)
