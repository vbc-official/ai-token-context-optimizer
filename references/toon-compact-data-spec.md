# TOON (Token-Oriented Object Notation) Specification

> Compact, lossless structured-data format that reduces LLM input/output tokens by 45-65% compared to formatted JSON.

## 1. Why TOON? / Tại sao dùng TOON?

Standard JSON repeats every object key on every record, wraps every key and string in double quotes, and adds braces `{}` and brackets `[]` on every row. For a 20-record array with 8 fields, JSON spends over half of its tokens on syntax overhead.

TOON eliminates repeated keys by declaring the schema once in a header and streaming rows in a compact, type-safe tabular format.

## 2. Syntax Rules / Quy tắc cú pháp

### 2.1 Tabular Array Header

For a uniform array of `N` objects with keys `k1, k2, ..., km`:

```text
@toon[N]{k1,k2,k3}:
  val1,val2,val3
  val1,val2,val3
```

At the document root, row indentation is optional (2 spaces when nested under an object key).

### 2.2 Scalar & Nested Value Encoding (Lossless Roundtrip)

Every cell value is encoded with unambiguous type rules:

| JSON Type | TOON Encoding | Example |
|---|---|---|
| `null` | `null` (unquoted) | `null` |
| `boolean` | `true` / `false` (unquoted) | `true`, `false` |
| `number` | Literal number (unquoted) | `42`, `3.14`, `-10` |
| `string` (safe) | Unquoted text (no `,`, `"`, `\n`, leading/trailing space, or literal collision) | `active`, `Nguyễn Văn An` |
| `string` (special) | JSON double-quoted string | `"true"`, `"42"`, `"a, b"`, `"line1\nline2"` |
| `object` / `array` | Compact single-line JSON (unquoted) | `{"tier":"pro"}`, `["en","vi"]` |

### 2.3 Key-Value Objects & Non-Uniform Lists

- **Object**: `key: value` on each line (nested objects indent by 2 spaces; empty object `{}`).
- **Non-uniform list**: `@list[N]:` followed by `- <encoded_item>` lines (empty list `[]`).

## 3. Token Savings Benchmark

On `templates/sample-verbose-records.json` (12 records, 7 fields each):
- Formatted JSON: ~950-1,100 tokens
- TOON encoding: ~380-460 tokens
- **Reduction**: ~55-62% fewer tokens with 100% lossless `JSON -> TOON -> JSON` roundtrip.
