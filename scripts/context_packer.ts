#!/usr/bin/env node
/**
 * Context Packer (Node 26 ESM type-stripping compatible)
 * Packs project files into an LLM-ready context bundle respecting --max-tokens and .aiignore rules.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const SCRIPT_DIR = path.dirname(__filename);

interface PackOptions {
  dir: string;
  maxTokens: number;
  outFile: string | null;
}

interface FileEntry {
  relPath: string;
  tokens: number;
  bytes: number;
  content: string;
}

const DEFAULT_IGNORES: string[] = [
  ".git",
  "node_modules",
  "__pycache__",
  ".venv",
  "venv",
  "dist",
  "build",
  ".next",
  ".DS_Store",
];

const BINARY_EXTS = new Set<string>([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".pdf",
  ".zip", ".tar", ".gz", ".exe", ".dll", ".so", ".dylib",
  ".woff", ".woff2", ".ttf", ".eot", ".mp3", ".mp4", ".pyc",
]);

function parseArgs(argv: string[]): PackOptions {
  let dir = process.cwd();
  let maxTokens = 8000;
  let outFile: string | null = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dir" && argv[i + 1]) {
      dir = path.resolve(argv[++i]);
    } else if (arg === "--max-tokens" && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        maxTokens = parsed;
      }
    } else if (arg === "--out" && argv[i + 1]) {
      outFile = path.resolve(argv[++i]);
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/context_packer.ts --dir <path> --max-tokens <n> [--out <file>]");
      process.exit(0);
    }
  }
  return { dir, maxTokens, outFile };
}

function loadIgnorePatterns(rootDir: string): string[] {
  const patterns = new Set<string>(DEFAULT_IGNORES);
  for (const name of [".aiignore", ".gitignore"]) {
    const p = path.join(rootDir, name);
    if (fs.existsSync(p)) {
      const lines = fs.readFileSync(p, "utf8").split(/\r?\n/);
      for (const raw of lines) {
        const line = raw.trim();
        if (!line || line.startsWith("#")) continue;
        patterns.add(line.replace(/\/+$/, ""));
      }
    }
  }
  return Array.from(patterns);
}

function isIgnored(relPath: string, patterns: string[]): boolean {
  const normalized = relPath.replace(/\\/g, "/");
  const segments = normalized.split("/");
  for (const pat of patterns) {
    const clean = pat.replace(/^\//, "");
    if (segments.includes(clean)) return true;
    if (clean.startsWith("*.") && normalized.endsWith(clean.slice(1))) return true;
    if (normalized === clean || normalized.startsWith(`${clean}/`)) return true;
  }
  return false;
}

function estimateTokens(text: string): number {
  if (!text) return 0;
  const nonAscii = (text.match(/[^\x00-\x7F]/g) || []).length;
  const ascii = text.length - nonAscii;
  return Math.max(1, Math.round(ascii / 3.8 + nonAscii * 0.75));
}

function collectFiles(rootDir: string, curDir: string, patterns: string[], out: FileEntry[]): void {
  const entries = fs.readdirSync(curDir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const fullPath = path.join(curDir, entry.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, "/");
    if (isIgnored(relPath, patterns)) continue;

    if (entry.isDirectory()) {
      collectFiles(rootDir, fullPath, patterns, out);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (BINARY_EXTS.has(ext)) continue;
      try {
        const content = fs.readFileSync(fullPath, "utf8");
        const tokens = estimateTokens(content);
        out.push({
          relPath,
          tokens,
          bytes: Buffer.byteLength(content, "utf8"),
          content,
        });
      } catch {
        // Skip unreadable files
      }
    }
  }
}

function main(): void {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(opts.dir)) {
    console.error(`Error: Directory not found: ${opts.dir}`);
    process.exit(1);
  }

  const patterns = loadIgnorePatterns(opts.dir);
  const allFiles: FileEntry[] = [];
  collectFiles(opts.dir, opts.dir, patterns, allFiles);

  const included: FileEntry[] = [];
  const skipped: string[] = [];
  let usedTokens = 0;

  for (const file of allFiles) {
    if (usedTokens + file.tokens <= opts.maxTokens) {
      included.push(file);
      usedTokens += file.tokens;
    } else {
      skipped.push(`${file.relPath} (${file.tokens}t)`);
    }
  }

  const lines: string[] = [
    `# Context Bundle (${path.basename(opts.dir)})`,
    `# Packed ${included.length}/${allFiles.length} files | ${usedTokens}/${opts.maxTokens} tokens | script_dir=${path.basename(SCRIPT_DIR)}`,
    "",
    `@toon[${included.length}]{path,tokens,bytes}:`,
  ];
  for (const f of included) {
    lines.push(`  ${f.relPath},${f.tokens},${f.bytes}`);
  }
  lines.push("");

  for (const f of included) {
    lines.push(`## File: ${f.relPath}`);
    lines.push("```");
    lines.push(f.content.trimEnd());
    lines.push("```");
    lines.push("");
  }

  if (skipped.length > 0) {
    lines.push(`# Skipped (budget exceeded): ${skipped.join(", ")}`);
  }

  const bundle = lines.join("\n");
  if (opts.outFile) {
    fs.writeFileSync(opts.outFile, bundle, "utf8");
    console.log(`Wrote ${opts.outFile} (${usedTokens}/${opts.maxTokens} tokens, ${included.length} files)`);
  } else {
    console.log(bundle);
  }
}

main();
