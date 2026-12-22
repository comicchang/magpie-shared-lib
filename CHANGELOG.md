# Changelog

All notable changes to `magpie-shared-lib` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Bilingual documentation (`README.md` and `README.zh-CN.md`) with flagship overview, API summary, and 3-minute offline quickstart.
- Dark-card vector architecture diagram (`docs/assets/architecture-overview.svg`) and Hero Banner reference (`docs/assets/magpie-shared-lib-banner.png`).
- Open-source governance suite: `NOTICE`, `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `ROADMAP.md`, `Makefile`, `.gitattributes`, self-sufficient `.gitignore`, and `.github/` templates & CI workflow.
- Automated repository hygiene test suite (`hygiene.test.mjs`) enforcing sanitization rules, tracked binary allowlist, and `.gitignore` self-sufficiency.

## [0.3.0] - 2026-12-21

### Added
- `DOTAI_*` fallback aliases alongside `MAGPIE_*` environment variables and dual-dir helpers (`defaultStateBaseDir`, `defaultCacheBaseDir`, `resolveStatePath`, `resolveCachePath`, `killSwitchPaths`).
- Optional external station overlay loader (`resolveStationsFile`, `loadStationsOverlay`) reading `MAGPIE_STATIONS_FILE` (falling back to `DOTAI_STATIONS_FILE` and `~/.config/magpie/stations.json`) for custom provider domains and station metadata.
- Lazy domain classification integration in `usage-jsonl.mjs` (`loadDomainConfig`, `classifyDomain`, `matchesDomain`, `clearUsageJsonlCaches`).
- Shared loopback host/origin validation, CSRF token creation/verification/injection, and host stdin shutdown primitives in `runtime.mjs`.
- `0600` permission hardening for atomic usage sidecar writes.

### Changed
- `runtime.mjs` now receives credentials strictly via host `options.env`, process environment variables, or explicit `options.envFile` / `MAGPIE_ENV_FILE`, eliminating implicit disk reads of repository env scripts or Magpie config files.
- Switched default fallback FX rate in `runtime.mjs` to a generic `7.0` constant for open-source hygiene.

### Fixed
- `billing-protection.mjs`: isolated `stationFilter` status/degraded views and handled case-insensitive / bare-station unguarded entries.
- `billing-protection.mjs`: formatted object-typed unguarded entries consistently as `carrier/model`.
