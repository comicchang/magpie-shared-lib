<p align="center">
  <img src="docs/assets/magpie-shared-lib-banner.png" alt="magpie-shared-lib banner" width="100%" />
</p>

<h1 align="center">magpie-shared-lib</h1>

<p align="center">
  <strong>Zero-dependency shared ESM primitives for <a href="https://github.com/yetone/magpie">Magpie</a> extensions &amp; local companion services.</strong>
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-34d399?style=flat-square" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/runtime-Node_%E2%89%A5_20_%7C_Bun-38bdf8?style=flat-square" alt="Runtime: Node >= 20 | Bun" />
  <img src="https://img.shields.io/badge/dependencies-0_runtime-a78bfa?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/module-ESM-fbbf24?style=flat-square" alt="ESM" />
  <img src="https://img.shields.io/badge/security-local--first-22d3ee?style=flat-square" alt="Local First" />
  <a href="./.github/workflows/check.yml"><img src="https://img.shields.io/badge/CI-offline_hygiene_%2B_tests-60a5fa?style=flat-square" alt="CI" /></a>
</p>

<p align="center">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#architecture">Architecture</a> ·
  <a href="#modules--api-overview">API</a> ·
  <a href="#environment-variables">Config</a> ·
  <a href="#quickstart-3-minute-offline-verification">Quickstart</a> ·
  <a href="#documentation-map">Docs</a>
</p>

---

## Overview

`magpie-shared-lib` extracts the common, vendor-neutral runtime layer shared across Magpie extensions into a standalone, zero-dependency ESM package. It eliminates cross-plugin relative imports, hard-coded repository layouts, and implicit credential reads — while shipping read-only billing projections, multi-key balance probing, and fast backward-tail usage aggregation over local logs.

**Evidence & Hygiene Discipline:** Every test fixture, example payload, and diagram in this repository uses synthetic offline data. The library requires zero network access and zero local configuration to run its full verification suite, and `hygiene.test.mjs` continuously guards against private paths, LAN IPs, internal tokens, and unlisted binaries.

## Architecture

<p align="center">
  <img src="docs/assets/architecture-overview.svg" alt="magpie-shared-lib architecture overview" width="100%" />
</p>

## Highlights

| Capability | Verifiable Implementation | Source |
|---|---|---|
| **Zero runtime dependencies** | Built strictly on `node:*` built-ins and standard `fetch`; no third-party npm dependencies | [`package.json`](./package.json) |
| **Host-driven secret resolution** | Accepts credentials only via explicit `options.env`, `process.env`, or opt-in `MAGPIE_ENV_FILE`; filters placeholder sentinels (`__FILL_ME__`) | [`runtime.mjs`](./runtime.mjs) |
| **Local HTTP & lifecycle hardening** | `listenWithRetry` (`EADDRINUSE` recovery), loopback host/origin guards, constant-time CSRF check (`timingSafeEqual`), and stdin shutdown hook | [`runtime.mjs`](./runtime.mjs) |
| **Read-only billing protection** | Projects `stations.json`, `circuits.json`, and cache-breaker snapshots with zero network I/O and zero subprocess spawning | [`billing-protection.mjs`](./billing-protection.mjs) |
| **Vendor-agnostic balance prober** | Supports `"shared"` and `"sum"` multi-key modes, dot-path formulas (`evalBalancePath`), secret redaction, and unlimited-quota negative-spend guards | [`station-probe.mjs`](./station-probe.mjs) |
| **Fast backward-tail log reader** | Reads `usage.jsonl` backwards from EOF in 512 KB chunks, caches by `(mtimeMs, size)`, and atomically writes `0600` classic-JS sidecars | [`usage-jsonl.mjs`](./usage-jsonl.mjs) |
| **Automated hygiene gates** | Blocks private paths, LAN IPs, forbidden identifiers, unlisted binaries, and non-self-sufficient `.gitignore` regressions | [`hygiene.test.mjs`](./hygiene.test.mjs) |

## Modules & API Overview

Subpath exports are declared in [`package.json`](./package.json) with TypeScript declarations in [`types.d.ts`](./types.d.ts):

| Subpath | File | Key Exports | Responsibility |
|---|---|---|---|
| `.` | [`index.mjs`](./index.mjs) | Re-exports all 4 modules | Convenience barrel entry |
| `./runtime` | [`runtime.mjs`](./runtime.mjs) | `envGet`, `defaultStateBaseDir`, `defaultCacheBaseDir`, `resolveStatePath`, `resolveCachePath`, `killSwitchPaths`, `resolveStationsFile`, `loadStationsOverlay`, `extractPluginEnv`, `findWorkspaceRoot`, `resolveEnvFile`, `readSecretFromEnv`, `pyCmd`, `listenWithRetry`, `isLoopbackHost`, `isLoopbackOrigin`, `createCsrfToken`, `verifyCsrfToken`, `injectCsrfMeta`, `bindHostShutdown` | Portable paths, external overlay loader, host secrets, CLI bridge, HTTP safety & lifecycle |
| `./billing-protection` | [`billing-protection.mjs`](./billing-protection.mjs) | `STALE_MS`, `BREAKER_SNAPSHOT_FRESH_MS`, `breakerDir`, `billingStateDir`, `readBillingProtectionSwitch`, `circuitReasonDomain`, `readBreakerStatus`, `readSlowCircuits`, `readBillingProtection`, `breakerView` | Local-only billing guard & cache-breaker snapshot projection |
| `./station-probe` | [`station-probe.mjs`](./station-probe.mjs) | `resolveConfigSecret`, `getByDotPath`, `evalBalancePath`, `redactSecret`, `clampNearZeroUsd`, `canonicalStationId`, `collectStationKeys`, `mergeStationEntriesById`, `probeStation`, `probeAllStations` | HTTP balance/usage prober with multi-key aggregation & redaction |
| `./usage-jsonl` | [`usage-jsonl.mjs`](./usage-jsonl.mjs) | `EXCLUDED_RELAY_PROVIDERS`, `defaultUsagePath`, `defaultSettingsPath`, `loadDomainConfig`, `classifyDomain`, `matchesDomain`, `loadModelPrices`, `computeRecordCost`, `summarizeUsageJsonl`, `renderDomainUsageScript`, `writeDomainUsageSidecar`, `startUsageSidecarPoller`, `clearUsageJsonlCaches` | Backward-tail `usage.jsonl` reader (`today` / `7d` / `30d`), domain classifier & `0600` sidecar writer |

## Environment Variables

All `MAGPIE_*` variables take precedence over legacy `DOTAI_*` fallbacks.

| Variable | Default | Purpose |
|---|---|---|
| `MAGPIE_STATE_DIR` | `~/.local/share/magpie` *(fallback: existing `~/.local/share/dotai`; alias: `DOTAI_STATE_DIR`)* | Base directory for persistent state ledgers |
| `MAGPIE_CACHE_DIR` | `~/.cache/magpie` *(fallback: existing `~/.cache/dotai`; alias: `DOTAI_CACHE_DIR`)* | Base directory for local snapshots & kill switches |
| `MAGPIE_STATIONS_FILE` | `~/.config/magpie/stations.json` *(if present; alias: `DOTAI_STATIONS_FILE`)* | Optional external station overlay JSON for custom provider domains & station metadata |
| `MAGPIE_WORKSPACE` | *(auto-detect via marker; alias: `DOTAI_REPO`)* | Optional workspace root containing CLI adapters |
| `MAGPIE_ENV_FILE` | *(none; alias: `DOTAI_ENV_FILE`)* | Optional explicit env file (credentials normally arrive via `options.env`) |
| `MAGPIE_PYTHON` | `command -v python3` *(alias: `DOTAI_PYTHON`)* | Runtime Python 3 executable override |
| `MAGPIE_USAGE_SIDECAR` | `1` *(alias: `DOTAI_USAGE_SIDECAR`)* | Set to `0` to disable background usage sidecar polling |
| `MAGPIE_BILLING_STATE_DIR` | `<state>/billing-guard` *(aliases: `DOTAI_BILLING_STATE_DIR`, `BILLING_GUARD_STATE_DIR`)* | Billing protection state directory |

## Repository Layout

Dependencies flow strictly downward: **Consumer Plugins -> `index.mjs` -> Domain Modules -> `runtime.mjs` -> `node:*` built-ins**.

| Path | Role |
|---|---|
| `index.mjs` | Public ESM barrel re-exporting all 4 modules |
| `runtime.mjs` | Foundation layer: paths, overlays, host secrets, CLI bridge, HTTP safety & lifecycle |
| `billing-protection.mjs` | Read-only billing guard and cache-breaker ledger reader |
| `station-probe.mjs` | Generic HTTP balance/usage prober with secret redaction |
| `usage-jsonl.mjs` | Backward-tail `usage.jsonl` reader, domain classifier & sidecar writer |
| `types.d.ts` | TypeScript declarations for public exports |
| `runtime.test.mjs` | Unit tests for `runtime.mjs` and billing path helpers |
| `usage-jsonl.test.mjs` | Unit tests for domain classification, aggregation & sidecar writes |
| `hygiene.test.mjs` | Sanitization, binary allowlist & `.gitignore` self-sufficiency guardrails |
| `docs/assets/` | Visual assets (`magpie-shared-lib-banner.png`, `architecture-overview.svg`) |
| `.github/` | CI workflow (`check.yml`), PR & Issue templates, `CODEOWNERS` |
| `Makefile` | Offline verification targets (`help`, `check`, `test`, `test-hygiene`, `svg-check`) |

## Quickstart: 3-Minute Offline Verification

Prerequisites: [Bun](https://bun.sh/) (for running tests) and Node.js >= 20.

```bash
# 1. Run the full offline suite (unit tests + hygiene guardrails + SVG XML check)
make check

# 2. Or run tests directly with Bun
bun test

# 3. Verify .gitignore self-sufficiency without relying on global excludes
git -c core.excludesFile=/dev/null check-ignore -v \
  .env node_modules/x coverage/x .DS_Store .envs/state/x
```

### Minimal ESM Usage Example

```js
import {
  resolveStatePath,
  loadStationsOverlay,
  readBillingProtection,
  summarizeUsageJsonl,
} from "magpie-shared-lib";

const overlay = loadStationsOverlay();
const protection = readBillingProtection({
  stateDir: resolveStatePath("billing-guard"),
});
const summary = summarizeUsageJsonl({
  usagePath: "/path/to/synthetic/usage.jsonl",
  domain: "relay",
  domainConfig: overlay,
});

console.log({ protection, todayUsd: summary.today.costUsd });
```

## Documentation Map

- **Changes & Versioning**: [`CHANGELOG.md`](./CHANGELOG.md)
- **Evolution Plan**: [`ROADMAP.md`](./ROADMAP.md)
- **Contributing Guide**: [`CONTRIBUTING.md`](./CONTRIBUTING.md)
- **Security Policy**: [`SECURITY.md`](./SECURITY.md)
- **Code of Conduct**: [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)
- **Attribution & Standalone Notice**: [`NOTICE`](./NOTICE)

## License & Disclaimer

Licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 Magpie Station Hub Contributors.

This software is provided as-is for lawful integration with authorized APIs and local developer tooling. It does **not** distribute third-party proprietary binaries, API credentials, vendor endpoint lists, or private user telemetry.
