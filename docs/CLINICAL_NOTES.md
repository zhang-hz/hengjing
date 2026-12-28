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
| ASRS-v1.1 完整版 | 18 | Part A 筛查 + Part B 症状严重度 | Part A ≥4 | 成人注意缺陷/多动主测 |
| ASRS-v1.1 Part A | 6 | 落在阴影区间的条目数 0–6 | ≥4 | 快速筛查 |
| MDQ | 13+2 | 症状条目 ≥7、同时期发生、中度以上损害 | 三条件同时满足 | 双相谱系筛查 |
| SCL-90 | 90 | 0–4；9 个症状维度 | 按维度常模/均分 | 整体症状自评（待准入） |
| HCL-32 | 32 | 二分/多选；轻躁狂症状 | 按原始研究界值 | 轻躁狂自评（待准入，补充 MDQ） |
| PSQI | 19 | 7 个成分；总分 0–21 | >5 提示睡眠质量差 | 睡眠质量自评（待准入） |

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
4. **总分**：原始 99 项版排除效度题后有 93 个临床计分单元；总分只作总体人格病理负荷指标，原手册常以 ≥30 提示，但研究中也用 25、28、29 等界值，必须注明来源，且不能诊断具体人格障碍。中文 107 题版有成组题，具体计分单元按规范中文版核对。
5. **特殊计分**：共享题、成组题、条件计分必须按原始手册执行，不能按单题简单相加。
6. **诊断**：需要 SCID-5-PD 等结构化临床访谈，结合成长史、关系史、功能损害、共病和鉴别诊断。

## PID-5-SF 维度模块

PID-5-SF 是 DSM-5 人格障碍替代模型 Criterion B 的 100 题自评：25 个 facet、每 facet 4 题、5 个高阶域（Negative Affectivity、Detachment、Antagonism、Disinhibition、Psychoticism），0–3 四级计分。它不单独诊断人格障碍，必须结合 Criterion A（人格功能水平）、临床访谈和功能损害。上线前需确认中文版本、计分键和 facet 归属。

参考在线实现：LuriaLab 的 PID-5-SF（仅作产品/交互参考）。

## PDQ-4+ 锚点条目审计

上线前必须核对原版第 5、18、31、68、73 题与原始条目一致。审计表见 `docs/PDQ4_ITEM_AUDIT.md`。审计不是只核对英文语义，还要核对所采用中文版的逐字文本和条目编号。

## 深度模块与工具边界

### PNI

52 题，测量夸大型与脆弱型病理性自恋，共 7 个一阶维度、2 个高阶维度。仅作为可选研究模块；没有经核验的规范中文版时不在线提供。若上线，只在结果中明确它不是诊断工具，并报告维度剖面，不设诊断界值。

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
- Hirschfeld RMA, et al. Development and validation of a screening instrument for bipolar spectrum disorder: the Mood Disorder Questionnaire. Am J Psychiatry. 2000;157(11):1873–1875.
- Yang HC, et al. Validity of the Chinese version Mood Disorder Questionnaire (MDQ) and the optimal cutoff screening bipolar disorders. Psychiatry Res. 2011;189(3):446–450.
- Pincus AL, et al. Initial construction and validation of the Pathological Narcissism Inventory. Psychol Assess. 2009;21(3):365–379.
- You J, et al. Factor structure and psychometric properties of the Pathological Narcissism Inventory among Chinese university students. J Pers Assess. 2013;95(3):309–318.
- Raskin R, Terry H. A principal-components analysis of the Narcissistic Personality Inventory. J Pers Soc Psychol. 1988;54(5):890–902.
