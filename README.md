# 衡镜 · 临床心理筛查

一个面向成人的临床心理筛查 SPA。它帮助用户完成结构化自评，得到可以带进专业会谈的筛查结果，而不是给自己或别人贴诊断标签。

> 筛查不是诊断。本项目不提供医疗诊断、治疗建议或紧急医疗服务。如你正处于危机，请拨打 12356、120 或 110，或前往最近医院急诊。

## 当前状态

正在开发中。

- 已完成：首页、测评说明、逐题作答、中断恢复、筛查报告、报告历史、方法学页面、NPD 评估工具说明。
- 已接入：PDQ-4+ NPD 快速自筛、PHQ-9、GAD-7、PCL-5、ASRS-6、MDQ。
- 正在接入：完整 PDQ-4+ 107 题（12 个分量表）、PID-5-SF 100 题（25 个具体特质 / 5 个大方向）、ASRS-18、SCL-90、HCL-32、PSQI。
- 计划：Go 服务、Docker、GitHub Actions、公开 GHCR 镜像。

## 本地运行

需要 Node.js 22+。

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
```

构建产物为单文件 `dist/index.html`，并会同步到项目根目录的 `index.html`。

## 技术结构

- React 19 + TypeScript + Vite
- HeroUI v3 + Tailwind CSS v4
- 量表、计分和本地记录逻辑位于 `app/src/data` 与 `app/src/lib`
- 说明文档位于 `docs/`
- 项目协作约束位于 `AGENTS.md`

## 隐私与边界

- 不采集姓名、联系方式或可识别身份的信息。
- 答题进度与报告保存在当前设备。
- 筛查结果用来说明哪些方面值得进一步评估，不能用于确诊。
- 自恋、人格类结果不得用于评价伴侣、家人、同事或任何第三方。

## 参考

- PDQ-4+：Hyler (1994)；中文修订：杨蕴萍等 (2002)
- PID-5-SF：Krueger et al. (2012)；Maples et al. (2015)
- PHQ-9：Kroenke, Spitzer & Williams (2001)
- GAD-7：Spitzer et al. (2006)
- PCL-5：Weathers et al. (2013)；Blevins et al. (2015)
- ASRS-v1.1：Kessler et al. (2005)
- MDQ：Hirschfeld et al. (2000)
