# 量表调研结论

## 本版本采用的量表

| 量表 | 条目 | 计分 | 常用筛查界值 | 本版本用途 |
| --- | ---: | --- | --- | --- |
| PDQ-4+ 完整版 | 107 | 是=1，否=0；12 个分量表 | 按分量表 3–5 分 | 人格障碍主筛查 |
| PDQ-4+ NPD 分量表 | 9 | 是=1，否=0 | ≥5 | 快速自筛（次级入口） |
| PID-5-SF | 100 | 0–3；25 个 facet（每 facet 4 题），5 个 domain | 无单独诊断界值 | DSM-5 维度化人格剖面 |
| PNI | 52 | 0–5；7 个一阶维度，2 个高阶维度 | 不作诊断界值 | 可选研究模块（需规范中文版） |
| PHQ-9 | 9 | 0–3，总分 0–27 | ≥10 | 抑郁症状筛查 |
| GAD-7 | 7 | 0–3，总分 0–21 | ≥10 | 焦虑症状筛查 |
| PCL-5 | 20 | 0–4，总分 0–80 | ≥33 | 创伤后应激症状筛查 |
| ASRS-v1.1 完整版 | 18 | A/B 两个症状群各 9 项（0–36）；嵌 6 项快速筛查 | 6 项筛查 ≥4；A/B 参考区间 17/24 | 成人注意缺陷/多动主测 |
| ASRS-v1.1 6 项快速筛查 | 6 | 落在阈值区间的条目数 0–6 | ≥4 | 快速筛查 |
| MDQ | 13+2 | 症状条目 ≥7、同时期发生、中度以上损害 | 三条件同时满足 | 双相谱系筛查 |
| SCL-90 | 90 | 1–5；9 个症状维度 | 总分、阳性项目数与因子分 | 整体症状自评 |
| HCL-32 | 32 | 是=1，否/不适用=0；总分 0–32 | ≥14（部分研究用 12） | 轻躁狂自评（补充 MDQ） |
| PSQI | 19 | 7 个成分各 0–3；总分 0–21 | >5 提示睡眠质量差 | 睡眠质量自评 |

当前实现状态：本轮要求的 12 个量表均已接入；各中文版本的逐条临床复核仍在进行。

## 工具层级约束

- PHQ-9、GAD-7、MDQ 是按原始设计完成的短量表，不是删减版；它们具有筛查价值，但不能被表述为完整临床评估。
- ASRS-6 是 ASRS 的筛查分量表；项目主测使用 ASRS-18。
- PDQ-4+ NPD 9 题是完整 PDQ-4+ 的一个分量表；项目主测使用 PDQ-4+ 107 题。
- PID-5-SF 是 100 题的完整短版，不是 PID-5-BF 25 题；必须报告 25 个 facet 和 5 个 domain 剖面。
- 新增工具必须完成来源、中文版、计分、界值、信效度和局限性的准入核验。

## NPD 量表边界

- PDQ-4+ 是基于 DSM-IV 的自评筛查工具；主测必须实现完整 107 题、12 个分量表。
- NPD 分量表的 9 个条目对应 DSM-IV NPD 的 9 项标准，但不能替代结构化访谈、成长史、关系史、功能损害评估和鉴别诊断。
- NPD 分量表更偏向外显、夸大的自恋表述；本项目用 PID-5-SF 提供 DSM-5 维度剖面，PNI 仅在取得规范中文版后作为可选研究模块补充隐性/脆弱型自恋。
- 中文修订版见杨蕴萍等（2002）。一项上海精神卫生中心门诊样本研究显示，PDQ-4+ 对人格障碍的总体筛查阳性率为 70.3%，而 SCID-II 确认率为 38.4%；NPD 确认率为 4.0%。这支持“筛查阳性≠诊断”的定位。

## PDQ-4+ 完整版判读

1. **效度优先**：原始量表的 Too Good 题为第 12、25、38、51 题；Suspect Questionnaire 涉及第 64、76 题。具体方向与阈值按原始手册执行。
2. **12 个分量表分别判断**：
   - 反社会型 ≥3；
   - 偏执型、分裂样型、回避型、强迫型、被动攻击型 ≥4；
   - 分裂型、表演型、自恋型、边缘型、依赖型、抑郁型 ≥5。
3. **NPD**：NPD 分量表 9 题 ≥5 仅为该分量表筛查阳性，不等于诊断。
4. **本实现采用的中文 107 题计分键**（来自公开中文 107 条计分标准，上线前仍需专业人员对照手册复核）：
   - 偏执型：11、24、37、50、62、85、96（界值 ≥4）
   - 分裂样型：9、22、34、47、60、71、95（界值 ≥4）
   - 分裂型：10、23、36、48、60、61、72、74、86（界值 ≥5）
   - 反社会型：8、20、33、46、59、75、94、107（界值 ≥3）
   - 边缘型：100、101、32、45、58、69、78、93、106（界值 ≥5）
   - 表演型：4、17、30、43、55、102、80、90（界值 ≥5）
   - 自恋型：5、18、31、44、57、68、73、79、92（界值 ≥5）
   - 回避型：98、13、26、39、52、83、87（界值 ≥4）
   - 依赖型：2、15、27、40、53、65、82、88（界值 ≥5）
   - 强迫型：99、16、29、41、54、66、81、105（界值 ≥4）
   - 被动攻击型：7、21、35、49、63、77、91（界值 ≥4）
   - 抑郁型：14、28、42、56、70、84、97（界值 ≥5）
5. **成组题与共享题**：第 106 题含 5 个子题，≥2 个“是”计 1 分；第 107 题含 15 个子题，≥3 个“是”计 1 分；第 60 题同时计入分裂样与分裂型，总分只计一次。公开中文 107 条条目集中，第 1、3、6、19、67、89、103、104 题不进入上述 12 个计分键；其含义及是否保留仍待专业复核。
6. **总分**：本实现的 12 个分量表合计 93 个临床计分单元；总分只作总体人格病理负荷指标，常用参考界值为 ≥30，但研究中也用 25、28、29 等界值。总分不能诊断具体人格障碍。
7. **效度**：过度良好作答（12、25、38 反向计分，51 正向计分）与可疑作答（64、76）单独显示；高值时降低解释强度、提示面谈核实，不自动判定无效。
6. **诊断**：需要 SCID-5-PD 等结构化临床访谈，结合成长史、关系史、功能损害、共病和鉴别诊断。

## PID-5-SF 维度模块

PID-5-SF 是 DSM-5 人格障碍替代模型 Criterion B 的 100 题自评：25 个 facet、每 facet 4 题、5 个高阶域，0–3 四级计分。它不单独诊断人格障碍，必须结合 Criterion A（人格功能水平）、临床访谈和功能损害。

- 当前实现：25 个 facet 各取 4 个条目的均分；5 个 domain 分别取各自 3 个核心 facet 的均分（负性情感：焦虑、情绪不稳、分离不安全感；疏离：快感缺失、回避亲密、社交退缩；对抗：欺骗、夸大、操纵；去抑制：易分心、冲动、不负责任；精神病性：古怪、知觉失调、不寻常信念与体验）。其余 10 个 facet 单独报告，不并入 domain。此算法与 Maples 等（2015）的 100 题版本及公开评分建议一致。
- 计分键来源：Maples et al. (2015)；25 个 facet 的 4 题归属与“3 个核心 facet 组成 domain”的算法参考公开的 PID-5-SF 评分综述与原始研究。
- 中文条目来源：LuriaLab 公开中文版 PID-5-SF（并与若干英文版条目核对）；已修正明显漏译（如第 60 题残留英文）并统一措辞。该中文文本**尚未经过正式的中文版信效度研究或临床专家逐条复核**，因此当前版本只声称“中文维度剖面”，不声称“医疗级”或“已校验中文版”。
- 不对 facet 或 domain 设置诊断界值，不输出“正常/异常”或“患病概率”判断。第 26 题（“如果我死了，世界会更好”）在 0–3 级中回答 2 或 3 时触发安全提示。

## PDQ-4+ 锚点条目审计

上线前必须核对原版第 5、18、31、68、73 题与原始条目一致。审计表见 `docs/PDQ4_ITEM_AUDIT.md`。审计不是只核对英文语义，还要核对所采用中文版的逐字文本和条目编号。

## 深度模块与工具边界

### PNI

52 题，测量夸大型与脆弱型病理性自恋，共 7 个一阶维度、2 个高阶维度。仅作为可选研究模块；没有经核验的规范中文版时不在线提供。若上线，只在结果中明确它不是诊断工具，并报告维度剖面，不设诊断界值。

### ASRS-18 实现说明

- 完整 18 项症状清单：条目 1–9 为 A 部分（注意缺陷症状），条目 10–18 为 B 部分（多动/冲动症状）；各 9 项，总分均 0–36。
- 18 项清单的临床参考区间为 A/B 各自 0–16、17–23、≥24；本实现只用这些区间提示进一步评估，不作诊断、不判断亚型。
- 6 项快速筛查（WHO 6Q）是嵌在 18 项中的 6 个核心条目，阈值与原 6 项筛查相同：条目 4、5、9 以“有时”起，条目 6、10、14 以“经常”起；≥4 项阳性为筛查阳性。
- **命名澄清**：6 项快速筛查常被简称为“Part A 短筛”，但它与 18 项清单的 A 部分（9 项注意缺陷）不是同一个计分。本项目 UI 将快速筛查标为“ASRS 6 项快速筛查”，将完整版中的 A/B 标为“两个症状群”。
- A/B 分数和 6 项筛查均不能替代童年期起病、跨场景表现和功能损害评估。

### SCL-90 实现说明

- 90 个条目，按最近一周的困扰程度以 1–5 计分（1 = 没有，2 = 很轻，3 = 中等，4 = 偏重，5 = 严重）。
- 9 个症状维度：躯体化、强迫症状、人际关系敏感、抑郁、焦虑、敌对、恐怖、偏执、精神病性；各维度分为对应条目均分（1–5）。
- 另有 7 个附加条目（睡眠、饮食等）计入总分，但不进入上述 9 个因子。
- 常用中国常模筛查标准：总分 >160，或阳性项目数（单项分 ≥2）>43，或任一因子均分 >2；满足任一项即提示进一步评估。该标准不是诊断，且中文版因子归属在不同研究中略有差异。
- 因子条目归属参考北京师范大学心理学部公开的 SCL-90 计分说明；中文条目列表参考公开中文版并修正明显打字错误。中文条目和因子归属仍需临床专业人员复核。
- 第 15 题（“想结束自己的生命”）回答 2 分及以上时触发安全提示。

### HCL-32 实现说明

- 32 个轻躁狂症状条目；回答“是”计 1 分，“否”和“不适用”均计 0 分。第 7、29–32 题提供“不适用”选项。
- 常用筛查界值为总分 ≥14；部分中国研究为减少漏筛也使用 12 分，本页以 14 分为主，12–13 分提示值得留意。
- 中文条目参考公开中文版，并与 32 项轻躁狂症状清单的常用内容核对；中文措辞和“不适用”选项需临床复核。
- HCL-32 是筛查工具，不区分双相 I 型、II 型或单相抑郁；诊断需要临床访谈、病程和功能损害评估。

### PSQI 实现说明

- 19 个自评条目：第 1–4 题为上床时间、入睡分钟数、起床时间、实际睡眠小时；第 5a–5j 为 10 类睡眠困扰频率；第 6–9 题为总体睡眠质量、助眠药物、日间困倦与精力；第 10 题为同床/同室情况（不计分）。
- 7 个成分：睡眠质量（第 6 题）、入睡时间（第 2 题与 5a）、睡眠时间（第 4 题）、睡眠效率（第 1、3、4 题）、睡眠障碍（5b–5j）、催眠药物（第 7 题）、日间功能（第 8、9 题）。各成分 0–3 分，总分 0–21 分；总分 >5 提示睡眠质量差。
- 按 Buysse 等（1989）官方评分说明实现；伴侣/同室人他评的 5 项不进入自评问卷。
- 目前只问第 5j 的频率，不收集“其他原因”的自由文本；若需要完整开放文本记录，应在后续版本单独设计。
- 中文条目参考公开中文版；睡眠效率等涉及时间的计算仍需临床专业人员复核。

### 不在线实施的诊断工具

#### SCID-5-PD 与 SCID-5-SPQ

半结构化临床访谈，需受训医师执行。配套筛查问卷 106 题，不能单独作为诊断。版权归 American Psychiatric Association Publishing。

#### MCMI-IV

195 题，需由医疗机构专业人员在授权系统内实施和解释。版权归 Pearson。

#### PID-5

DSM-5 人格障碍替代模型。完整版 220 题；25 题简版为 PID-5-BF。APA 官方版本有版权与使用要求，且不能替代诊断。

#### NPI-40

40 组迫选题，测量一般人群中的显性/亚临床自恋，不是 NPD 诊断工具，不应作为“医疗级 NPD 测试”宣传。

## 安全与转介

- PHQ-9 第 9 题大于 0 时，结果页优先显示安全提示。
- PDQ-4+ 第 45 题（曾尝试伤害自己或自杀）回答“是”时触发安全提示。
- PID-5-SF 第 26 题（如果我死了，世界会更好）回答 2 或 3 时触发安全提示。
- SCL-90 第 15 题（想结束自己的生命）回答 2 分及以上时触发安全提示。
- 全国统一心理援助热线：12356。
- 紧急危险：120、110，或前往最近医院急诊。
- 所有结果页都提示：筛查不是诊断，出现持续困扰或功能损害时寻求专业评估。

## 主要参考文献

- Hyler SE. Personality Diagnostic Questionnaire-4+ (PDQ-4+). 1994.
- 杨蕴萍, 沈东郁, 王久英, 杨坚. 人格障碍诊断问卷(PDQ-4+)在中国应用的信效度研究. 中国临床心理学杂志. 2002;10(3):165–168.
- Jiang X, et al. Frequency of narcissistic personality disorder in a counseling center population in China. BMC Psychiatry. 2019;19:212. doi:10.1186/s12888-019-2185-5.
- Kroenke K, Spitzer RL, Williams JBW. The PHQ-9. J Gen Intern Med. 2001;16(9):606–613.
- Spitzer RL, et al. GAD-7. Arch Intern Med. 2006;166(10):1092–1097.
- Weathers FW, et al. The PTSD Checklist for DSM-5 (PCL-5). 2013.
- Blevins CA, et al. The PCL-5: development and initial psychometric evaluation. J Trauma Stress. 2015;28(6):489–498.
- Krueger RF, et al. Initial construction of a maladaptive personality trait model and inventory for DSM-5. Psychol Med. 2012;42(9):1879–1890.
- Maples JL, et al. Testing whether the DSM-5 personality disorder trait model can be measured with a reduced set of items: An item response theory investigation of the Personality Inventory for DSM-5. Psychol Assess. 2015;27(4):1195–1210.
- Fang S, et al. Personality Inventory for DSM-5 in China: Evaluation of DSM-5 and ICD-11 Trait Structure and Continuity With Personality Disorder Types. Front Psychiatry. 2021;12:635214.
- Kessler RC, et al. The WHO Adult ADHD Self-Report Scale (ASRS). Psychol Med. 2005;35(2):245–256.
- Adult ADHD Self-Report Scale (ASRS) v1.1 Symptom Checklist, 18-item version. New York University & Ronald C. Kessler; Chinese translation by Susan Shur-Fen Gau.
- 金华, 吴文源, 张明园. 中国正常人SCL-90评定结果的初步分析. 中国神经精神疾病杂志. 1986;12(5):260–263.
- Angst J, et al. The HCL-32: towards a self-assessment tool for hypomanic symptoms in outpatients. J Affect Disord. 2005;88(2):217–233.
- Yang HC, et al. Validity of the 32-item Hypomania Checklist (HCL-32) in a clinical sample with mood disorders in China. BMC Psychiatry. 2011;11:84.
- Buysse DJ, et al. The Pittsburgh Sleep Quality Index: a new instrument for psychiatric practice and research. Psychiatry Res. 1989;28(2):193–213.
- 刘贤臣, 唐茂芹, 胡蕾, 等. 匹兹堡睡眠质量指数的信度和效度研究. 中华精神科杂志. 1996;29(2):103–107.
- Hirschfeld RMA, et al. Development and validation of a screening instrument for bipolar spectrum disorder: the Mood Disorder Questionnaire. Am J Psychiatry. 2000;157(11):1873–1875.
- Yang HC, et al. Validity of the Chinese version Mood Disorder Questionnaire (MDQ) and the optimal cutoff screening bipolar disorders. Psychiatry Res. 2011;189(3):446–450.
- Pincus AL, et al. Initial construction and validation of the Pathological Narcissism Inventory. Psychol Assess. 2009;21(3):365–379.
- You J, et al. Factor structure and psychometric properties of the Pathological Narcissism Inventory among Chinese university students. J Pers Assess. 2013;95(3):309–318.
- Raskin R, Terry H. A principal-components analysis of the Narcissistic Personality Inventory. J Pers Soc Psychol. 1988;54(5):890–902.
