# Roadmap

This roadmap tracks the evolution of `magpie-shared-lib`. Status labels reflect actual repository state.

## Phase 1 — Core Runtime & Usage Foundation (`Done`)

- [x] Zero-dependency ESM package layout with subpath exports (`.`, `./runtime`, `./billing-protection`, `./station-probe`, `./usage-jsonl`).
- [x] Portable path and workspace discovery (`MAGPIE_*` with `DOTAI_*` fallback aliases).
- [x] Host-driven secret resolution (`options.env`, explicit `MAGPIE_ENV_FILE`) and sentinel filtering.
- [x] `listenWithRetry` (`EADDRINUSE` recovery), loopback/CSRF guards, and host stdin shutdown hook.
- [x] Read-only billing protection and cache-breaker snapshot reader (`billing-protection.mjs`).
- [x] Vendor-agnostic multi-key balance/usage prober with secret redaction (`station-probe.mjs`).
- [x] Fast 512 KB backward-tail `usage.jsonl` reader with `(mtimeMs, size)` caching and `0600` sidecar writer (`usage-jsonl.mjs`).

## Phase 2 — Open-Source Governance & Hygiene (`In Progress`)

- [x] Self-sufficient 7-section `.gitignore`, `.gitattributes`, and MIT `NOTICE`.
- [x] Automated hygiene guardrail test (`hygiene.test.mjs`) enforcing sanitization, binary allowlist, and `.gitignore` self-sufficiency.
- [x] Dark-card architecture diagram (`docs/assets/architecture-overview.svg`) and bilingual README suite (`README.md` / `README.zh-CN.md`).
- [x] GitHub Actions CI workflow (`.github/workflows/check.yml`) and PR/Issue governance templates.
- [ ] Add `docs/assets/magpie-shared-lib-banner.png` asset and final visual review.

## Phase 3 — Hardening & Ecosystem Alignment (`Planned`)

- [ ] Add dedicated unit test coverage for `station-probe.mjs` multi-key aggregation (`shared` vs `sum`) and `unlimited_quota` guards.
- [ ] Complete TypeScript declaration coverage for every exported symbol in `usage-jsonl.mjs` and `runtime.mjs` security helpers (`isLoopbackHost`, `isLoopbackOrigin`, `createCsrfToken`, `verifyCsrfToken`, `injectCsrfMeta`, `bindHostShutdown`).
- [ ] Evaluate Node.js native test runner compatibility check alongside `bun test` in CI.
- [ ] Prepare tagged `v0.4.0` release notes and automated package publish checklist.
