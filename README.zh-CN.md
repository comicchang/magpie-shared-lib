<p align="center">
  <img src="docs/assets/magpie-shared-lib-banner.png" alt="magpie-shared-lib banner" width="100%" />
</p>

<h1 align="center">magpie-shared-lib</h1>

<p align="center">
  <strong>面向 <a href="https://github.com/yetone/magpie">Magpie</a> 扩展与本地配套服务的零依赖共享 ESM 运行时库。</strong>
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
  <a href="./README.md">English</a> · <strong>简体中文</strong>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#架构概览">架构</a> ·
  <a href="#模块与-api-一览">API</a> ·
  <a href="#环境变量">配置</a> ·
  <a href="#快速开始3-分钟离线验收">快速开始</a> ·
  <a href="#文档导航">文档</a>
</p>

---

## 项目简介

`magpie-shared-lib` 将多个 Magpie 插件共用的通用底层逻辑抽离为独立、零依赖的 ESM 工具包。它消除插件之间的相对路径互引、硬编码仓库结构与隐式凭据读取，同时提供只读账单防护投影、多密钥余额探测以及基于本地 `usage.jsonl` 的高性能逆向尾部聚合。

**证据与脱敏纪律**：本仓库所有测试样本、示例载荷与架构图均采用合成离线数据。完整验证套件无需网络连接与本地私有配置即可通过；`hygiene.test.mjs` 持续拦截私有路径、内网 IP、内部标识及未登记的二进制文件。

## 架构概览

<p align="center">
  <img src="docs/assets/architecture-overview.svg" alt="magpie-shared-lib 架构概览" width="100%" />
</p>

## 核心亮点

| 维度 | 可验证工程能力 | 源码入口 |
|---|---|---|
| **零运行时依赖** | 仅使用 `node:*` 内置模块与标准 `fetch`，零第三方 npm 依赖 | [`package.json`](./package.json) |
| **宿主驱动凭据解析** | 仅接受显式 `options.env`、`process.env` 或 `MAGPIE_ENV_FILE`，自动过滤 `__FILL_ME__` 占位符 | [`runtime.mjs`](./runtime.mjs) |
| **本地 HTTP 与生命周期防护** | 内置 `listenWithRetry`（`EADDRINUSE` 重试）、回环 Host/Origin 校验、常时 CSRF 校验（`timingSafeEqual`）与宿主 stdin 退出钩子 | [`runtime.mjs`](./runtime.mjs) |
| **纯只读账单防护投影** | 读取 `stations.json`、`circuits.json` 与缓存断路器快照，零网络请求、零子进程拉起 | [`billing-protection.mjs`](./billing-protection.mjs) |
| **供应商中立余额探测** | 支持 `"shared"` / `"sum"` 多密钥模式、`evalBalancePath` 公式求值、敏感信息脱敏与无限额度负消耗保护 | [`station-probe.mjs`](./station-probe.mjs) |
| **逆向尾部日志聚合** | 从文件末尾按 512 KB 分块逆向扫描 `usage.jsonl`，按 `(mtimeMs, size)` 缓存并原子写入 `0600` 权限 classic-JS sidecar | [`usage-jsonl.mjs`](./usage-jsonl.mjs) |
| **自动化卫生门禁** | 自动校验私有路径、内网 IP、禁词、二进制白名单及 `.gitignore` 独立自洽性 | [`hygiene.test.mjs`](./hygiene.test.mjs) |

## 模块与 API 一览

所有子路径导出在 [`package.json`](./package.json) 中声明，TypeScript 类型定义见 [`types.d.ts`](./types.d.ts)：

| 子路径 | 文件 | 核心导出 | 职责 |
|---|---|---|---|
| `.` | [`index.mjs`](./index.mjs) | 汇总导出全部 4 个模块 | 统一入口 |
| `./runtime` | [`runtime.mjs`](./runtime.mjs) | `envGet`, `defaultStateBaseDir`, `defaultCacheBaseDir`, `resolveStatePath`, `resolveCachePath`, `killSwitchPaths`, `resolveStationsFile`, `loadStationsOverlay`, `extractPluginEnv`, `findWorkspaceRoot`, `resolveEnvFile`, `readSecretFromEnv`, `pyCmd`, `listenWithRetry`, `isLoopbackHost`, `isLoopbackOrigin`, `createCsrfToken`, `verifyCsrfToken`, `injectCsrfMeta`, `bindHostShutdown` | 可移植路径解析、外部 overlay、宿主凭据、CLI 桥接与 HTTP 安全原语 |
| `./billing-protection` | [`billing-protection.mjs`](./billing-protection.mjs) | `STALE_MS`, `BREAKER_SNAPSHOT_FRESH_MS`, `breakerDir`, `billingStateDir`, `readBillingProtectionSwitch`, `circuitReasonDomain`, `readBreakerStatus`, `readSlowCircuits`, `readBillingProtection`, `breakerView` | 本地只读账单防护与缓存断路器状态投影 |
| `./station-probe` | [`station-probe.mjs`](./station-probe.mjs) | `resolveConfigSecret`, `getByDotPath`, `evalBalancePath`, `redactSecret`, `clampNearZeroUsd`, `canonicalStationId`, `collectStationKeys`, `mergeStationEntriesById`, `probeStation`, `probeAllStations` | 通用 HTTP 余额/用量探测、多密钥聚合与脱敏 |
| `./usage-jsonl` | [`usage-jsonl.mjs`](./usage-jsonl.mjs) | `EXCLUDED_RELAY_PROVIDERS`, `defaultUsagePath`, `defaultSettingsPath`, `loadDomainConfig`, `classifyDomain`, `matchesDomain`, `loadModelPrices`, `computeRecordCost`, `summarizeUsageJsonl`, `renderDomainUsageScript`, `writeDomainUsageSidecar`, `startUsageSidecarPoller`, `clearUsageJsonlCaches` | 逆向尾部 `usage.jsonl` 聚合（`today` / `7d` / `30d`）、域分类与 `0600` sidecar 写入 |

## 环境变量

所有 `MAGPIE_*` 变量均优先于兼容别名 `DOTAI_*`。

| 变量名 | 默认值 | 用途 |
|---|---|---|
| `MAGPIE_STATE_DIR` | `~/.local/share/magpie` *（回退已存在的 `~/.local/share/dotai`；兼容 `DOTAI_STATE_DIR`）* | 持久化状态账本根目录 |
| `MAGPIE_CACHE_DIR` | `~/.cache/magpie` *（回退已存在的 `~/.cache/dotai`；兼容 `DOTAI_CACHE_DIR`）* | 本地快照与 kill switch 根目录 |
| `MAGPIE_STATIONS_FILE` | `~/.config/magpie/stations.json` *（存在时读取；兼容 `DOTAI_STATIONS_FILE`）* | 可选外部站点 overlay JSON，用于自定义域名分类与元数据 |
| `MAGPIE_WORKSPACE` | *（按 marker 向上探测；兼容 `DOTAI_REPO`）* | 可选 CLI 适配器所在工作区根目录 |
| `MAGPIE_ENV_FILE` | *（无；兼容 `DOTAI_ENV_FILE`）* | 可选显式 env 文件路径（凭据默认由宿主 `options.env` 传入） |
| `MAGPIE_PYTHON` | `command -v python3` *（兼容 `DOTAI_PYTHON`）* | Python 3 解释器路径覆盖 |
| `MAGPIE_USAGE_SIDECAR` | `1` *（兼容 `DOTAI_USAGE_SIDECAR`）* | 设为 `0` 时关闭后台 usage sidecar 轮询 |
| `MAGPIE_BILLING_STATE_DIR` | `<state>/billing-guard` *（兼容 `DOTAI_BILLING_STATE_DIR` / `BILLING_GUARD_STATE_DIR`）* | 账单防护状态目录 |

## 仓库目录结构

依赖方向严格单向：**消费插件 -> `index.mjs` -> 领域模块 -> `runtime.mjs` -> `node:*` 内置模块**。

| 路径 | 职责 |
|---|---|
| `index.mjs` | 对外统一 ESM 入口 |
| `runtime.mjs` | 基础层：路径、外部 overlay、宿主凭据、CLI 桥接、HTTP 安全与生命周期 |
| `billing-protection.mjs` | 只读账单防护与缓存断路器读面 |
| `station-probe.mjs` | 通用 HTTP 余额/用量探测与脱敏 |
| `usage-jsonl.mjs` | 逆向尾部 `usage.jsonl` 聚合、域分类与 sidecar 写入 |
| `types.d.ts` | 公开导出的 TypeScript 类型声明 |
| `runtime.test.mjs` | `runtime.mjs` 与账单路径辅助单元测试 |
| `usage-jsonl.test.mjs` | 域分类、聚合统计与 sidecar 写入单元测试 |
| `hygiene.test.mjs` | 脱敏护栏、二进制白名单与 `.gitignore` 自洽测试 |
| `docs/assets/` | 视觉资产（`magpie-shared-lib-banner.png`、`architecture-overview.svg`） |
| `.github/` | CI 工作流（`check.yml`）、PR/Issue 模板与 `CODEOWNERS` |
| `Makefile` | 离线校验入口（`help`、`check`、`test`、`test-hygiene`、`svg-check`） |

## 快速开始（3 分钟离线验收）

前置依赖：[Bun](https://bun.sh/)（运行测试）及 Node.js >= 20。

```bash
# 1. 一键运行全量离线校验（单元测试 + 卫生门禁 + SVG XML 校验）
make check

# 2. 或直接使用 Bun 运行测试
bun test

# 3. 脱离全局配置验证 .gitignore 自洽性
git -c core.excludesFile=/dev/null check-ignore -v \
  .env node_modules/x coverage/x .DS_Store .envs/state/x
```

### 最小 ESM 调用示例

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

## 文档导航

- **变更记录**：[`CHANGELOG.md`](./CHANGELOG.md)
- **演进路线**：[`ROADMAP.md`](./ROADMAP.md)
- **贡献指南**：[`CONTRIBUTING.md`](./CONTRIBUTING.md)
- **安全策略**：[`SECURITY.md`](./SECURITY.md)
- **行为准则**：[`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)
- **版权与独立声明**：[`NOTICE`](./NOTICE)

## 许可证与免责声明

本项目基于 [MIT License](./LICENSE) 开源 — Copyright (c) 2026 Magpie Station Hub Contributors。

本软件按“现状”提供，仅用于合法授权的 API 集成与本地开发工具。仓库**不分发**任何第三方专有二进制文件、API 凭据、供应商私有域名清单或真实用户遥测数据。
