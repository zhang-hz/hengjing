import type { Assessment, ComputedResult, ResultNarrative } from '../types';

function pctPhrase(value: number): string {
  return `${value}`;
}

export function buildNarrative(assessment: Assessment, result: ComputedResult): ResultNarrative {
  switch (assessment.id) {
    case 'psqi': {
      const positive = result.positive;
      const headline = positive ? '睡眠质量值得进一步评估' : 'PSQI 总分处于较好范围';
      const components = result.subscales ?? [];
      return {
        headline,
        meaning: [
          `PSQI 总分 ${result.score}/21，7 个成分分别为睡眠质量、入睡时间、睡眠时间、睡眠效率、睡眠障碍、催眠药物和日间功能。`,
          '常用筛查界值为总分 >5；分数越高，表示最近一个月的睡眠问题越多。',
          components.length > 0
            ? `各成分得分为：${components.map((component) => `${component.label} ${component.score}`).join('、')}。`
            : '各成分分数见报告。',
        ],
        limits: [
          'PSQI 是睡眠质量自评，不是诊断；失眠、睡眠呼吸暂停、不宁腿、药物或情绪问题需要进一步评估。',
          '它只反映最近一个月；轮班、照护、急性压力或环境变化会影响结果。',
          '打鼾伴呼吸暂停、白天严重嗜睡、开车打瞌睡或危及安全的情况，应尽快就医，不能只看总分。',
        ],
        nextSteps: positive
          ? [
              '建议与精神科、睡眠专科或全科医生讨论，尤其是存在打鼾、憋醒、白天嗜睡或长期失眠时。',
              '可以先记录 1–2 周的睡眠时间、入睡耗时、夜醒次数和白天精力，帮助评估。',
            ]
          : [
              '如果睡眠问题仍然影响白天精力或情绪，不要因为分数低就忽略。',
              '保持规律作息，并记录最困扰你的具体睡眠问题；必要时与专业人员讨论。',
            ],
        clinicianPrompt: `我完成了 PSQI，总分 ${result.score}/21${components.length > 0 ? `，成分分为：${components.map((component) => `${component.label} ${component.score}`).join('、')}` : ''}。我想讨论最近一个月的睡眠问题是否需要进一步评估，以及是否有打鼾、呼吸暂停或白天嗜睡等情况。`,
      };
    }

    case 'hcl32': {
      const positive = result.positive;
      const headline = positive ? '轻躁狂症状值得进一步评估' : '这次没有达到常用筛查界值';
      const meaning = positive
        ? [
            `32 个条目中有 ${result.score} 项为“是”，达到常用筛查界值（≥14）。`,
            '它提示你可能经历过精力、活动、社交、思维速度或冲动明显高于平常的时期。',
            '这只是一种筛查线索，不能区分双相 I 型、双相 II 型或单相抑郁。',
          ]
        : [
            `32 个条目中有 ${result.score} 项为“是”，低于常用筛查界值（≥14）。`,
            '阴性不能排除双相障碍，尤其在目前处于抑郁期、过去只有轻微轻躁狂或回忆不准确时。',
          ];
      const limits = [
        'HCL-32 是筛查工具，不是诊断；诊断需要临床访谈、病程、功能损害和鉴别诊断。',
        '轻躁狂常被回忆为“状态特别好”，也可能被忽略；抑郁期尤其容易漏报。',
        '睡眠不足、物质使用、ADHD、甲状腺问题、边缘型特质等也可能造成类似表现。',
        '部分中国研究使用 12 分作为更敏感的筛查界值；本页以 14 分作为常用界值，12–13 分也值得留意。',
      ];
      const nextSteps = positive
        ? [
            '建议预约精神科，尤其是近期有严重失眠、冲动、自伤风险或抑郁治疗效果不佳时。',
            '如果方便，带上过去“状态特别高”的具体例子和时间线，帮助医生判断。',
          ]
        : [
            '如果之后出现明显的精力、睡眠、社交或冲动变化，再次测评或直接告诉医生。',
            '如果正在治疗抑郁但效果不佳，可以请医生重新评估是否存在双相谱系可能。',
          ];
      return {
        headline,
        meaning,
        limits,
        nextSteps,
        clinicianPrompt: `我做了 HCL-32，32 项中有 ${result.score} 项回答“是”。我想讨论这些精力、活动和情绪变化是否持续或反复出现，对生活造成了什么影响，以及是否需要进一步评估双相谱系。`,
      };
    }

    case 'scl90': {
      const positiveFactors = (result.subscales ?? []).filter((factor) => factor.positive);
      const positiveCount = result.conditions?.[1]?.detail ?? '';
      const overall = result.positive;
      const headline = overall
        ? '达到 SCL-90 常用筛查标准'
        : '未达到 SCL-90 常用筛查标准';
      const meaning = [
        `总分 ${result.score}/450；阳性项目数 ${positiveCount}；${positiveFactors.length > 0 ? `超过 2 分的因子：${positiveFactors.map((factor) => `${factor.label}（${factor.score}）`).join('、')}。` : '没有因子均分超过 2 分。'}`,
        '9 个症状维度分别反映了最近一周不同方面的困扰程度；总分和阳性项目数用于总体参考。',
        '常用筛查标准为：总分 >160，或阳性项目数 >43，或任一因子均分 >2；满足其中一项即提示进一步评估。',
      ];
      const limits = [
        'SCL-90 是症状自评，不是诊断；不能用它判断具体疾病，也不能替代临床访谈、病程和功能损害评估。',
        '它询问最近一周的感受，容易受近期压力、睡眠、身体疾病、物质使用或急性事件影响。',
        '分数高不等于患病，分数低也不能排除问题；不能用来评价第三人。',
      ];
      const nextSteps = overall
        ? [
            '建议预约精神科或临床心理专业人员，说明哪些维度分数较高，以及这些困扰持续了多久。',
            '带上最近一周具体的睡眠、情绪、人际或身体不适场景，会比只报总分更有帮助。',
          ]
        : [
            '如果困扰仍然持续或影响生活，不必因为未达到常用标准就忽略。',
            '可以记录最困扰你的具体症状出现的情境和持续时间，必要时与专业人员讨论。',
          ];
      return {
        headline,
        meaning,
        limits,
        nextSteps,
        clinicianPrompt: `我完成了 SCL-90，总分 ${result.score}/450，阳性项目数 ${positiveCount}${positiveFactors.length > 0 ? `，因子均分较高的维度包括：${positiveFactors.map((factor) => `${factor.label} ${factor.score}`).join('、')}` : ''}。我想讨论这些最近一周的症状是否需要进一步评估，以及它们与我目前生活处境的关系。`,
      };
    }

    case 'asrs18': {
      const inattention = result.subscales?.find((item) => item.key === 'inattention');
      const hyperactive = result.subscales?.find((item) => item.key === 'hyperactive');
      const screenPositive = result.positive;
      const highSymptom = (inattention?.score ?? 0) >= 24 || (hyperactive?.score ?? 0) >= 24;
      const headline = screenPositive
        ? '6 项筛查达到界值'
        : highSymptom
          ? '6 项筛查未达界值，症状群分数较高'
          : '6 项筛查未达到界值';
      const meaning = [
        `6 项快速筛查中有 ${result.score}/6 项达到各自阈值，常用界值为 ≥4 项。`,
        `A 部分（注意缺陷，9 项）合计 ${inattention?.score ?? 0}/36；B 部分（多动/冲动，9 项）合计 ${hyperactive?.score ?? 0}/36。`,
        '两个症状群分数用于描述症状负荷，不代表注意缺陷型或多动冲动型的亚型诊断。',
      ];
      const limits = [
        'ASRS-18 是症状自评，不是诊断；诊断还需要童年早期起病、跨场景表现、明确的功能损害和专业临床访谈。',
        '焦虑、抑郁、睡眠不足、创伤、物质使用、甲状腺问题或药物副作用也可能造成类似表现。',
        '6 项快速筛查与 18 项中的 A 部分（9 项注意缺陷）不是同一个计分。',
      ];
      const nextSteps = screenPositive || highSymptom
        ? [
            '建议预约有成人 ADHD 评估经验的精神科医生或临床心理师，讨论症状、童年史和功能损害。',
            '如果能找到童年成绩单、老师评语或亲近人的反馈，会更有帮助。',
          ]
        : [
            '如果这些症状持续影响工作、学习或关系，不要因为筛查未达界值就忽略。',
            '可以先记录症状出现的场景、持续时间和睡眠情况，供专业评估参考。',
          ];
      return {
        headline,
        meaning,
        limits,
        nextSteps,
        clinicianPrompt: `我完成了 ASRS-v1.1 18 项症状清单。6 项快速筛查中有 ${result.score}/6 项达到阈值；A 部分（注意缺陷）${inattention?.score ?? 0}/36，B 部分（多动/冲动）${hyperactive?.score ?? 0}/36。我想讨论这些症状是否从童年期就存在、是否跨场景，以及它们对我生活的影响，而不是只按一个分数判断。`,
      };
    }

    case 'pid5sf': {
      const domains = result.subscales ?? [];
      const facets = result.facets ?? [];
      return {
        headline: '维度剖面已生成',
        meaning: [
          '5 个领域都按各自 3 个核心具体特质取均分，25 个具体特质也分别列出。',
          '这些是 0–3 分的维度均分：分数越高，表示该特质在当前自评中越突出；本量表不设诊断界值。',
        ],
        limits: [
          '这是维度结果，不能诊断 NPD 或其他具体人格障碍，也不能用来评价别人。',
          '得分高不等于患病；得分低也不能排除困扰。人格判断还需要成长史、关系史、功能损害和临床访谈。',
          '当前压力、睡眠、物质使用、共病或作答时的情绪会影响这些均分。',
        ],
        nextSteps: [
          '如果这些特质已经影响关系、工作或情绪，建议带着具体生活场景与精神科或临床心理专业人员讨论。',
          '如果想进一步了解 NPD 相关的评估层级，可以查看 NPD 工具页，了解自评、维度剖面与结构化访谈的区别。',
        ],
        clinicianPrompt: `我完成了 PID-5-SF。5 个领域均分：${domains
          .map((domain) => `${domain.label} ${domain.score}`)
          .join('，')}。25 个具体特质的均分我已看到。我想讨论这些分布与我的实际困扰有什么关系，而不是只寻求一个标签。`,
      };
    }

    case 'pdq4': {
      const positiveScales = (result.subscales ?? []).filter((scale) => scale.positive);
      const positiveLabels = positiveScales.map((scale) => scale.label).join('、');
      const validityFlagged = (result.validity ?? []).some((item) => item.flagged);
      const headline = validityFlagged
        ? `${positiveScales.length} 个分量表达到筛查界值，效度需核对`
        : positiveScales.length > 0
          ? `${positiveScales.length} 个分量表达到筛查界值`
          : '没有分量表达到筛查界值';
      const meaning = [
        positiveScales.length > 0
          ? `达到常用筛查界值的分量表：${positiveLabels}。`
          : '12 个分量表都没有达到常用筛查界值；这不能排除人格相关问题。',
        `总体分数 ${result.score}/93，常用参考界值为 ≥30；总分只作总体负荷参考，不能替代 12 个分量表。`,
        '这些分数反映你此刻对自己长期行为模式的描述，不是诊断。',
      ];
      const limits = [
        'PDQ-4+ 是筛查工具；诊断需要受训临床人员通过结构化访谈、成长史、关系史、功能损害与鉴别诊断综合判断。',
        '当前情绪、焦虑、物质使用、睡眠不足或急性压力会抬高分量表分数；过度良好作答或低觉察也会影响结果。',
        '不能用来评价伴侣、家人、同事或任何第三人。',
      ];
      const nextSteps =
        positiveScales.length > 0
          ? [
              '建议预约精神科或临床心理科，说明哪些分量表达到筛查界值，并带上 1–2 个具体生活场景。',
              '如果专业人员认为需要，可进一步使用 SCID-5-PD 等结构化访谈确认，而不是只凭这份自评。',
            ]
          : [
              '如果这些模式仍然反复影响关系、工作或情绪，不必因为分数低就忽略。',
              '可以带着具体情境与专业人员讨论，而不是用分数给自己或别人定性。',
            ];
      return {
        headline,
        meaning,
        limits,
        nextSteps,
        clinicianPrompt: `我做了 PDQ-4+ 完整版，总体 ${result.score}/93；${positiveScales.length} 个分量表达到常用筛查界值${positiveLabels ? `（${positiveLabels}）` : ''}。我想讨论这些模式是否长期存在、对生活的影响，以及是否需要 SCID-5-PD 等结构化访谈评估。`,
      };
    }

    case 'npd': {
      const positive = result.positive;
      const near = result.score === assessment.cutoff - 1;
      const headline = positive
        ? '自恋特质值得进一步评估'
        : near
          ? '离筛查界值只差 1 分'
          : '这次没有达到筛查界值';
      const meaning = positive
        ? [
            `9 项中勾选了 ${result.score} 项，达到 PDQ-4+ NPD 分量表的常用界值（≥5）。`,
            '它提示夸大的自我感、特权感、渴求赞赏或共情困难等特质可能比较突出。',
            '这不等于 NPD。诊断还要看这些模式是否长期、跨场景，并造成明显困扰或损害。',
          ]
        : near
          ? [
              `9 项中勾选了 ${result.score} 项，距离常用界值只差 1 分。`,
              '接近界值本身不说明有问题；值得留意的是这些特质是否反复影响你的关系、工作或情绪。',
            ]
          : [
              `9 项中勾选了 ${result.score} 项，低于常用界值（≥5）。`,
              '这只说明这次自评没有达到筛查阳性，不等于排除 NPD，也不说明你没有相关困扰。',
            ];
      const limits = [
        '9 个条目偏向外显的夸大型表述，不能充分识别隐性 / 脆弱型自恋。',
        '近期躁狂、物质使用或强烈压力会影响作答；有些人也会低估自己的困难。',
      ];
      const nextSteps = positive
        ? [
            '如果这些模式反复影响关系、工作或让你痛苦，预约精神科或临床心理科做一次正式评估。',
            '带上 1–2 个具体场景，比只报一个分数更有用。',
          ]
        : [
            '如果困扰仍然持续，不必因为分数低就忽略它。',
            '可以带着具体情境与专业人员讨论，而不是用分数给自己或别人定性。',
          ];
      return {
        headline,
        meaning,
        limits,
        nextSteps,
        clinicianPrompt: `我做了 PDQ-4+ 的 NPD 分量表，9 项里勾选 ${result.score} 项。我想讨论这些特质是否长期存在、对生活造成了什么影响，而不是只要一个标签。`,
      };
    }

    case 'phq9': {
      const headline = `${result.band.label}抑郁症状`;
      const meaning = [
        `总分 ${result.score}/27，落在「${result.band.label}」范围。分数越高，过去两周的抑郁症状负担越重。`,
        '它描述的是最近两周，不是你的全部。',
      ];
      const limits = [
        '不能单独诊断抑郁症，还需要临床访谈、病程和功能损害评估。',
        '躯体疾病、药物、物质使用、睡眠不足、丧亲等也可能造成类似症状。',
      ];
      const nextSteps =
        result.score >= 15
          ? ['建议尽快预约精神科或心理科进行评估。', '如果正在接受治疗，请把结果带给你的医生或咨询师。']
          : result.score >= 10
            ? ['建议预约专业人员，确认症状持续多久、对生活影响多大。', '可以先记录睡眠、精力和兴趣的变化，帮助评估。']
            : result.score >= 5
              ? ['先观察症状是否持续或加重；如果影响生活，预约评估。', '照顾好睡眠、饮食和活动量，别独自硬撑。']
              : ['目前可先保持观察；如果之后持续低落或影响生活，再寻求评估。', '如果某一项对你影响很大，也可以直接告诉专业人员。'];
      return {
        headline,
        meaning,
        limits,
        nextSteps,
        clinicianPrompt: `我做了 PHQ-9，总分 ${result.score}/27，属于「${result.band.label}」范围。我想讨论是否需要进一步评估，以及这些症状持续多久、对生活影响多大。`,
      };
    }

    case 'gad7': {
      const headline = `${result.band.label}焦虑症状`;
      const meaning = [
        `总分 ${result.score}/21，落在「${result.band.label}」范围。`,
        '它主要反映担心、紧张、放松困难和躯体唤起，不能区分焦虑的具体来源。',
      ];
      const limits = [
        '不能单独诊断广泛性焦虑障碍。',
        '惊恐、社交焦虑、创伤反应、强迫、抑郁或身体原因都可能造成类似表现。',
      ];
      const nextSteps =
        result.score >= 15
          ? ['建议尽快预约精神科或心理科。', '如果焦虑已经影响睡眠、工作或外出，不要等到撑不住再求助。']
          : result.score >= 10
            ? ['建议预约专业人员进一步评估。', '可以先记录焦虑出现的场景和身体反应。']
            : result.score >= 5
              ? ['留意焦虑是否持续或加重；如果影响生活，预约评估。', '规律作息、减少咖啡因，可能有助于观察变化。']
              : ['目前可先保持观察；如果之后持续紧张或影响生活，再寻求评估。'];
      return {
        headline,
        meaning,
        limits,
        nextSteps,
        clinicianPrompt: `我做了 GAD-7，总分 ${result.score}/21，属于「${result.band.label}」范围。我想讨论这是否值得进一步评估，以及它对我的生活和睡眠有什么影响。`,
      };
    }

    case 'pcl5': {
      const positive = result.positive;
      const headline = positive ? '创伤后应激症状值得进一步评估' : '这次没有达到筛查界值';
      const meaning = positive
        ? [
            `总分 ${result.score}/80，达到常用筛查界值（≥33）。`,
            '它提示创伤后应激症状可能已经在影响你的生活。',
            '四个症状群中，你看上去最重的是「${topCluster(result)}」。',
          ]
        : [
            `总分 ${result.score}/80，低于常用筛查界值（≥33）。`,
            '这不能排除创伤后应激，尤其在创伤发生不久、症状波动或你最近才愿意谈及时。',
          ];
      const limits = [
        'PCL-5 不能单独诊断 PTSD；诊断还需要创伤暴露、病程超过 1 个月和功能损害。',
        '如果不适主要来自近期事件、丧亲或持续的不安全环境，解释会不同。',
      ];
      const nextSteps = positive
        ? [
            '建议预约有创伤治疗经验的精神科医生或临床心理师。',
            '如果创伤不足 1 个月，优先寻求急性支持，不要只等量表结果。',
          ]
        : [
            '如果症状持续或影响生活，即使分数不高，也值得和专业人员谈谈。',
            '若你正处于不安全环境，请先联系可信任的人或当地紧急服务。',
          ];
      return {
        headline,
        meaning,
        limits,
        nextSteps,
        clinicianPrompt: `我做了 PCL-5，总分 ${result.score}/80。我想讨论这些症状是否与一次创伤经历有关，以及是否需要进一步评估或治疗。`,
      };
    }

    case 'asrs': {
      const positive = result.positive;
      const headline = positive ? '注意与多动症状值得进一步评估' : '这次没有达到筛查界值';
      const meaning = positive
        ? [
            `6 项中有 ${result.score} 项落在各自的阳性区间（界值 4）。`,
            '它提示注意、组织、拖延或坐立不安可能已经比较突出。',
          ]
        : [
            `6 项中有 ${result.score} 项落在阳性区间（界值 4）。`,
            '这不能排除 ADHD；本量表只覆盖当前症状，不回顾童年。',
          ];
      const limits = [
        '不能诊断 ADHD，也不能判断具体亚型。',
        '焦虑、抑郁、睡眠不足、创伤、酒精或药物也可能造成类似表现。',
        '诊断还需要 12 岁前起病、跨场景表现和明确的功能损害。',
      ];
      const nextSteps = positive
        ? [
            '建议找有成人 ADHD 评估经验的医生或临床心理师。',
            '如果还能找到童年成绩单、老师评语或他人反馈，会很有帮助。',
          ]
        : [
            '如果注意力问题持续影响工作或关系，不要因为分数低就忽略。',
            '可以记录问题出现的场景、持续时间和睡眠状况，供专业评估参考。',
          ];
      return {
        headline,
        meaning,
        limits,
        nextSteps,
        clinicianPrompt: `我做了 ASRS-v1.1 Part A，6 项中有 ${result.score} 项阳性。我想讨论这是否符合成人 ADHD 的评估指征，以及童年表现和功能损害。`,
      };
    }

    case 'mdq': {
      const positive = result.positive;
      const symptomCount = result.score;
      const concurrence = result.conditions?.[1]?.met ?? false;
      const impairment = result.conditions?.[2];
      const headline = positive
        ? '符合双相谱系筛查标准'
        : symptomCount >= 7
          ? '症状条目偏高，但三项条件未同时满足'
          : '未达到 MDQ 筛查标准';
      const meaning = positive
        ? [
            `13 个症状条目中有 ${symptomCount} 项为“是”，并同时满足同时期发生和功能损害条件。`,
            '它提示你可能经历过需要专业评估的心境高涨或活动增加。',
          ]
        : symptomCount >= 7
          ? [
              `症状条目为 ${symptomCount}/13。`,
              concurrence
                ? `功能损害为「${impairment?.detail ?? '未知'}」，未达到中度或以上。`
                : '这些症状没有被确认曾在同一时期发生。',
              '所以按 MDQ 原始标准，本次不算筛查阳性；但仍值得与专业人员讨论。',
            ]
          : [
              `13 个症状条目中有 ${symptomCount} 项为“是”，低于 7 项。`,
              '阴性不能排除双相，尤其在目前处于抑郁期、过去只有轻躁狂时。',
            ];
      const limits = [
        'MDQ 是筛查工具，不是诊断；普通人群中误报率不低。',
        '物质使用、睡眠剥夺、甲状腺问题、ADHD、边缘型特质等也可能造成类似表现。',
      ];
      const nextSteps = positive
        ? ['建议预约精神科进行评估，尤其是近期有严重失眠、冲动或自伤风险时。', '如果目前情绪低落，也请告诉医生过去是否有过“状态特别高”的时期。']
        : symptomCount >= 7
          ? ['建议把具体症状和发生时间带到精神科或心理科讨论。', '如果正在经历明显抑郁、失眠或冲动，请不要等待。']
          : ['如果之后出现明显的精力、睡眠或冲动变化，再告知医生。', '如果正在治疗抑郁但效果不好，可以请医生重新评估双相的可能。'];
      return {
        headline,
        meaning,
        limits,
        nextSteps,
        clinicianPrompt: `我做了 MDQ，13 个症状条目中有 ${symptomCount} 项为“是”。我想讨论这些变化是否值得进一步评估，尤其是在我的抑郁治疗背景下。`,
      };
    }
  }
}

function topCluster(result: ComputedResult): string {
  if (!result.clusters?.length) return '症状群';
  const sorted = [...result.clusters].sort((a, b) => b.score / b.max - a.score / a.max);
  return sorted[0].label;
}

export function countPhrase(result: ComputedResult): string {
  return pctPhrase(result.score);
}
