# AI Token & Context Optimizer

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python 3.12+](https://img.shields.io/badge/Python-3.12+-3776AB.svg)](scripts/token_optimizer.py)
[![Node 26+](https://img.shields.io/badge/Node-26+-339933.svg)](scripts/context_packer.ts)

**Save 45-65% AI prompt and structured-data tokens** using lossless TOON encoding, prompt slimming audits, `.aiignore` generation, and token-budgeted context packing.

**Tiết kiệm 45-65% token AI** cho prompt và dữ liệu có cấu trúc bằng mã hóa TOON không mất dữ liệu, kiểm toán tinh gọn prompt, tạo `.aiignore` và đóng gói ngữ cảnh theo ngân sách token.

---

## Key Capabilities / Tính năng chính

- **Lossless JSON/CSV <-> TOON Converter (`scripts/token_optimizer.py`)**: Converts verbose JSON arrays and CSVs into **TOON (Token-Oriented Object Notation)** with verified `JSON -> TOON -> JSON` roundtrip equality, cutting syntax overhead by 45-65%.
- **Multilingual Token Estimator (`scripts/token_optimizer.py estimate`)**: Estimates tokens across `cl100k_base`, `claude`, and `gemini` with dedicated handling for English prose, Vietnamese diacritics (`Tiếng Việt có dấu`), and source code.
- **Prompt Slimming Auditor (`scripts/token_optimizer.py audit`)**: Detects polite filler, duplicate rules, redundant dividers, and excessive whitespace in `AGENTS.md`, `CLAUDE.md`, and `SKILL.md`.
- **Budgeted Context Packer (`scripts/context_packer.ts`)**: Native Node 26 ESM TypeScript tool (type-stripping compatible) that bundles project files under `--max-tokens` while honoring `.aiignore` and `.gitignore`.
- **Smart `.aiignore` Generator (`scripts/aiignore_generator.js`)**: Scans your repository stack (Node.js, Python, Rust, Go) and generates `.aiignore`, `.cursorignore`, or `.claudeignore`.

## Quick Start / Bắt đầu nhanh

### Python Optimizer (TOON, Estimate, Audit)

```bash
# Verify lossless roundtrip & token savings
python scripts/token_optimizer.py roundtrip templates/sample-verbose-records.json

# Convert JSON to TOON
python scripts/token_optimizer.py to-toon templates/sample-verbose-records.json

# Audit bloated AGENTS.md / CLAUDE.md
python scripts/token_optimizer.py audit templates/sample-agents-bloated.md
```

### Context Packer (Node 26+ TypeScript)

```bash
node scripts/context_packer.ts --dir templates --max-tokens 1500
```

### AI Ignore Generator

```bash
node scripts/aiignore_generator.js --dir . --target .aiignore --dry-run
```

### Shell & PowerShell Wrappers

- **POSIX Bash**: `bash scripts/run_token_opt.sh roundtrip templates/sample-verbose-records.json`
- **Windows PowerShell**: `.\scripts\Invoke-TokenOptimizer.ps1 -Command roundtrip -InputPath .\templates\sample-verbose-records.json`

## Repository Structure / Cấu trúc thư mục

```text
ai-token-context-optimizer/
├── .gitattributes
├── .gitignore
├── LICENSE
├── README.md
├── SKILL.md
├── plugin.json
├── assets/
│   └── icon.svg
├── references/
│   ├── system-prompt-slimming-rules.md
│   └── toon-compact-data-spec.md
├── scripts/
│   ├── Invoke-TokenOptimizer.ps1
│   ├── aiignore_generator.js
│   ├── context_packer.ts
│   ├── run_token_opt.sh
│   └── token_optimizer.py
├── skills/
│   └── ai-token-context-optimizer/
│       └── SKILL.md
└── templates/
    ├── sample-agents-bloated.md
    └── sample-verbose-records.json
```

## License

MIT License - Copyright (c) 2026 VBC. See [LICENSE](LICENSE).
