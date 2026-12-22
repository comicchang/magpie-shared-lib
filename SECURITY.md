# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `0.3.x` | Yes |
| `< 0.3.0` | No |

## Security Guarantees & Design Boundaries

`magpie-shared-lib` is designed with strict local-first and zero-leakage defaults:

- **Zero implicit secret reads**: Credentials are accepted only via explicit plugin `options.env`, process environment variables, or opt-in `MAGPIE_ENV_FILE`.
- **Automatic redaction**: `station-probe.mjs` redacts secret tokens from errors and response payloads via `redactSecret`.
- **Loopback & CSRF helpers**: `runtime.mjs` exposes `isLoopbackHost`, `isLoopbackOrigin`, constant-time `verifyCsrfToken` (`node:crypto` `timingSafeEqual`), and `injectCsrfMeta`.
- **Read-only billing projection**: `billing-protection.mjs` performs local file reads only — zero network I/O and zero subprocess spawning.
- **Restricted sidecar permissions**: Usage sidecar files written by `usage-jsonl.mjs` are scoped with `0600` permissions.

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for suspected security vulnerabilities.

Instead, report privately via **GitHub Security Advisories**:

- https://github.com/comicchang/magpie-shared-lib/security/advisories/new

Include:
1. Affected module and version (e.g., `runtime.mjs` in `0.3.0`).
2. Steps to reproduce or a minimal synthetic test case.
3. Expected vs. actual security impact.
4. Any suggested remediation.

We aim to acknowledge reports within **72 hours** and share a triage plan or fix timeline as soon as reproduced.

## Disclaimer

This library is provided under the MIT License as-is for lawful integration with authorized APIs and local developer tooling. It does not bundle third-party proprietary binaries, credentials, or user telemetry.
