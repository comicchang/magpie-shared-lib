import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { extname, join, relative } from "node:path";

const REPO_ROOT = process.cwd();

const SKIP_DIRS = new Set([".git", "node_modules", ".envs", "coverage"]);
const BINARY_EXTS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".pdf",
  ".zip",
  ".tar",
  ".gz",
  ".tgz",
  ".dylib",
  ".so",
  ".jar",
  ".ipa",
  ".apk",
  ".bin",
  ".db",
  ".sqlite",
  ".sqlite3",
  ".pt",
  ".onnx",
]);

const TRACKED_BINARY_ALLOWLIST = new Set([
  "docs/assets/magpie-shared-lib-banner.png",
]);

// Construct patterns without embedding literal forbidden tokens in this file.
const FORBIDDEN_PATTERNS = [
  { label: "hardcoded macOS home path", re: new RegExp("/" + "Users/[A-Za-z0-9_.-]+/") },
  { label: "private LAN IP 192.168.x.x", re: /\b192\.168\.(?!0\.0\/16\b)\d{1,3}\.\d{1,3}\b/ },
  { label: "private LAN IP 10.x.x.x", re: /\b10\.(?!0\.0\.0\/8\b)\d{1,3}\.\d{1,3}\.\d{1,3}\b/ },
  { label: "private identifier (user)", re: new RegExp("\\b" + ["oo", "xx"].join("") + "\\b", "i") },
  { label: "private identifier (provider 1)", re: new RegExp(["mi", "fy"].join(""), "i") },
  { label: "private identifier (provider 2)", re: new RegExp(["chuan", "api"].join(""), "i") },
  { label: "private identifier (provider 3)", re: new RegExp(["human", "will"].join(""), "i") },
];

function walkTextFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkTextFiles(full, out);
      continue;
    }
    if (BINARY_EXTS.has(extname(entry).toLowerCase())) continue;
    out.push(full);
  }
  return out;
}

describe("repository hygiene guardrails", () => {
  test("source and docs contain no private paths, LAN IPs, or forbidden identifiers", () => {
    const files = walkTextFiles(REPO_ROOT).sort();
    const hits = [];
    for (const file of files) {
      const rel = relative(REPO_ROOT, file);
      const lines = readFileSync(file, "utf8").split(/\r?\n/);
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        for (const { label, re } of FORBIDDEN_PATTERNS) {
          if (re.test(line)) {
            hits.push(`${rel}:${i + 1} [${label}]`);
          }
        }
      }
    }
    expect(hits).toEqual([]);
  });

  test("tracked binaries stay strictly within the explicit allowlist", () => {
    const patterns = Array.from(BINARY_EXTS, (ext) => `*${ext}`);
    const res = spawnSync("git", ["ls-files", "--", ...patterns], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    expect(res.status).toBe(0);
    const tracked = res.stdout
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const unexpected = tracked.filter((p) => !TRACKED_BINARY_ALLOWLIST.has(p));
    expect(unexpected).toEqual([]);
  });

  test(".gitignore is self-sufficient with core.excludesFile=/dev/null", () => {
    const mustIgnore = [
      ".env",
      "node_modules/x",
      "coverage/x",
      ".DS_Store",
      ".envs/state/x",
    ];
    for (const sample of mustIgnore) {
      const res = spawnSync(
        "git",
        ["-c", "core.excludesFile=/dev/null", "check-ignore", "-q", sample],
        { cwd: REPO_ROOT, encoding: "utf8" },
      );
      expect({ sample, status: res.status }).toEqual({ sample, status: 0 });
    }
  });
});
