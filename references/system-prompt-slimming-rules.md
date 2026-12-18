# System Prompt Slimming Rules / Quy tắc tinh gọn System Prompt

> Guidelines for auditing and compressing `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, and system prompts without losing behavioral precision.

## 1. High-Waste Patterns to Eliminate

1. **Polite & Conversational Filler**: Phrases like *"Please make sure that you always..."*, *"It is very important to note that..."*, *"Remember to carefully..."* add tokens without changing model behavior. Replace with direct imperative verbs (*"Always..."*, *"Never..."*, *"Verify..."*).
2. **Duplicate Rules Across Sections**: Repeating the same constraint in an overview, a checklist, and a footer wastes 2x-3x tokens. State each rule once in the highest-signal section.
3. **Verbose Prose Examples**: Multi-paragraph narrative examples can be compressed into 2-line input/output pairs or compact TOON blocks.
4. **Wide Markdown Tables for Simple Mappings**: Tables with repeated separator rows (`|---|---|`) and padded whitespace consume extra tokens. Convert dense key-value or multi-row reference tables to TOON or compact bullet lists.
5. **Excessive Blank Lines & Decorative Dividers**: Multiple consecutive blank lines, `---` dividers between every subsection, and decorative emoji headers add avoidable tokens.

## 2. Vietnamese & Multilingual Tokenization Awareness

Vietnamese text with diacritics (e.g., `Tiếng Việt có dấu`) often splits into 1.5x-2.2x more subword tokens per word than ASCII English in `cl100k_base` and similar BPE tokenizers.
- Keep technical identifiers, file paths, and short rule keywords in concise English or bilingual pairs only where needed.
- Avoid translating long boilerplate instructions twice in the same system prompt; state the rule once clearly and apply a single `Language Rule` directive.

## 3. Target Slimming Thresholds

- **Low bloat (<10% waste)**: Clean prompt, minor whitespace or filler cleanup only.
- **Moderate bloat (10-25% waste)**: Consolidate duplicate rules and trim filler phrases.
- **High bloat (>25% waste)**: Refactor into imperative bullets, convert verbose data tables to TOON, and deduplicate sections.
