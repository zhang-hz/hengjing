# 衡镜 · HENGJING

[![CI and GHCR](https://github.com/zhang-hz/hengjing/actions/workflows/ci.yml/badge.svg)](https://github.com/zhang-hz/hengjing/actions/workflows/ci.yml)

面向成人的临床心理筛查 SPA。它帮助用户完成结构化自评，得到可以带进专业会谈的筛查结果，而不是给自己或别人贴诊断标签。

> 筛查不是诊断。本项目不提供医疗诊断、治疗建议或紧急医疗服务。如你正处于危机，请拨打 12356、120 或 110，或前往最近医院急诊。

## 当前状态

已完成：

- 完整 PDQ-4+ 107 个条目、12 个分量表、效度提示与成组题/共享题计分（交互展开为 125 个作答项）
- PID-5-SF 100 题：25 个 facet、5 个 domain、无诊断界值
- ASRS-v1.1 18 题完整症状清单与 A/B 症状群；6 项快速筛查单独保留
- SCL-90 90 题、9 个症状维度、三项常用筛查指标
- HCL-32 32 题轻躁狂筛查
- PSQI 19 个自评条目、7 个睡眠成分与总分
- PHQ-9、GAD-7、PCL-5、MDQ 与 PDQ-4+ NPD 9 题快速自筛
- 长量表分页作答、中断恢复、结果报告、历史记录、打印/保存 PDF
- 方法学页面与 NPD 评估工具全景
- 交互控件、卡片、表格、按钮、标签、进度条、折叠面板和弹窗均使用 HeroUI v3；页面不再包含自写组件样式
- Go 服务：嵌入单文件前端、健康检查、版本信息与无状态计分接口
- 多阶段 Docker 构建、非 root 运行、容器健康检查
- GitHub Actions：前端构建、Go 测试/`go vet`、容器构建与冒烟测试、GHCR 发布

## 本地运行

需要 Node.js 22+ 和 Go 1.24+。

```bash
npm install
npm run dev
```

开发服务器会把 `/api` 代理到本机的 Go 服务。另开一个终端：

```bash
go run . -addr :8080
```

生产构建：

```bash
npm run build
go build -o hengjing .
./hengjing -addr :8080
```

`npm run build` 会生成单文件 `dist/index.html` 并同步到项目根目录。Go 二进制通过 `//go:embed index.html` 嵌入它。

## 校验与测试

```bash
npm run typecheck
npm run build
go test ./...
go vet ./...
```

浏览器实现与 Go 服务端计分的对照夹具位于
`internal/scoring/testdata/parity.json`，由 TypeScript 计分实现生成：

```bash
npm run parity:generate
go test ./internal/scoring
```

`go test ./...` 会校验 12 个工具的 48 组浏览器/服务端计分结果一致；CI 还会确认夹具没有过期。

## Docker

```bash
docker build -t hengjing .
docker run --rm -p 8080:8080 hengjing
```

公开镜像：

```bash
docker pull ghcr.io/zhang-hz/hengjing:latest
docker run --rm -p 8080:8080 ghcr.io/zhang-hz/hengjing:latest
```

GHCR 包：[ghcr.io/zhang-hz/hengjing](https://github.com/users/zhang-hz/packages/container/package/hengjing)

服务端点：

- `GET /api/healthz`
- `GET /api/readyz`
- `GET /api/version`
- `POST /api/score`

`POST /api/score` 只接收 `testId` 和答案，在内存中完成计分后返回 `computed` 结果；服务端不写入数据库、不记录答案，也不读取身份信息。浏览器无法连接计分服务时，静态版本会回退到本地计分，并记录为本地生成。

## 持续集成与发布

工作流：`.github/workflows/ci.yml`

- Push 到 `main`、版本标签 `v*` 或 Pull Request：前端构建与类型检查、Go 测试与 `go vet`、Docker 构建与容器冒烟测试。
- Push 到 `main` 或版本标签：自动推送 `ghcr.io/zhang-hz/hengjing`。
- 镜像标签包含分支/版本、提交 SHA 和 `latest`。

## 隐私与边界

- 不采集姓名、联系方式或可识别身份的信息。
- 答题进度与报告保存在当前浏览器的这台设备。
- 交卷时，答案只用于服务端这一次计分，不保存、不写入日志。
- 记录可在方法学页面清除；清除后不能恢复。
- 筛查结果用来说明哪些方面值得进一步评估，不能用于确诊。
- 自恋、人格类结果不得用来评价伴侣、家人、同事或任何第三方。

## 量表来源与待复核事项

- PDQ-4+：Hyler (1994)；中文修订：杨蕴萍等 (2002)
- PID-5-SF：Krueger et al. (2012)；Maples et al. (2015)
- ASRS-v1.1：Kessler et al. (2005)；18 项症状清单中文参考 Susan Shur-Fen Gau 译本
- SCL-90：Derogatis (1975)；金华等 (1986)
- HCL-32：Angst et al. (2005)；Yang et al. (2011)
- PSQI：Buysse et al. (1989)；刘贤臣等 (1996)
- PHQ-9：Kroenke, Spitzer & Williams (2001)
- GAD-7：Spitzer et al. (2006)
- PCL-5：Weathers et al. (2013)；Blevins et al. (2015)
- MDQ：Hirschfeld et al. (2000)

中文条目、因子归属、安全提示和判读文案仍需具备资质的临床专业人员逐项复核。当前中文版本的详细来源、具体计分规则和待复核项记录在 `docs/CLINICAL_NOTES.md` 与 `docs/PDQ4_ITEM_AUDIT.md`。

## 项目结构

- `app/`：React 19 + TypeScript + Vite 前端
- `internal/scoring/`：Go 无状态计分与浏览器对照测试
- `internal/server/`：HTTP 服务、静态前端嵌入与安全响应头
- `main.go`：嵌入根目录 `index.html` 的 Go 入口
- `scripts/generate_parity.ts`：生成浏览器/服务端计分对照夹具
- `docs/`：产品、临床与条目审计文档
- `AGENTS.md`：项目协作约束
