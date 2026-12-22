# Contributing to `magpie-shared-lib`

Thank you for contributing! `magpie-shared-lib` is a zero-dependency shared ESM library for [Magpie](https://github.com/yetone/magpie) extensions. All contributions are accepted under the repository's [MIT License](./LICENSE).

## Core Principles

1. **Zero Runtime Dependencies**: Keep `runtime.mjs`, `billing-protection.mjs`, `station-probe.mjs`, `usage-jsonl.mjs`, and `index.mjs` strictly on built-in `node:*` modules and standard Web APIs (`fetch`).
2. **Vendor Neutrality & Sanitization**: Never hardcode private paths, LAN IP addresses, vendor credentials, internal station names, or personal telemetry. Use synthetic fixtures in tests and diagrams.
3. **Host-Driven Configuration**: Read configuration and secrets exclusively from explicit arguments, `options.env`, `process.env`, or opt-in files (`MAGPIE_ENV_FILE`, `MAGPIE_STATIONS_FILE`). Never introduce implicit credential reads.
4. **Backward Compatibility & Type Accuracy**: Keep `types.d.ts` aligned with every exported function/type change and preserve `MAGPIE_*` -> `DOTAI_*` fallback semantics where documented.
5. **No Unlisted Binaries**: Only assets listed in the `hygiene.test.mjs` allowlist may be tracked as binary files.

## Local Development & Verification

Prerequisites: [Bun](https://bun.sh/) (for running tests) and Node.js >= 20 (for runtime compatibility).

```bash
# Run all unit tests + hygiene checks
make check

# Or invoke targets individually
make test
make test-hygiene
```

Direct command equivalent:

```bash
bun test
```

## Pull Request Checklist

Before opening a pull request:

- [ ] `make check` (or `bun test`) passes with zero failures in a clean environment without local `.env` or `~/.config/magpie/` state.
- [ ] New or changed runtime behavior includes focused unit tests in `*.test.mjs`.
- [ ] `types.d.ts` and documentation (`README.md` / `README.zh-CN.md`) match any public API or env-var changes.
- [ ] No private paths, LAN IPs, secrets, or unlisted binary files were introduced (`hygiene.test.mjs` passes).
- [ ] Changes stay scoped to a single concern; include concise verification output in the PR description.

## Code of Conduct

Please follow our [Code of Conduct](./CODE_OF_CONDUCT.md) in all issues, pull requests, and discussions.
