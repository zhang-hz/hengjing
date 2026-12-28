import type {
  Assessment,
  Band,
  ClusterScore,
  ComputedResult,
  ConditionCheck,
  SafetyAlert,
  ScaleId,
  SubscaleScore,
  ValidityScore,
} from '../types';
import { PID5_DOMAINS, PID5_FACETS } from '../data/pid5sf';
import { PSQI_COMPONENTS } from '../data/psqi';
import { SCL90_FACTORS } from '../data/scl90';

function bandFor(assessment: Assessment, score: number): Band {
  const band = assessment.bands.find((item) => score >= item.min && score <= item.max);
  if (band) return band;
  return assessment.bands[assessment.bands.length - 1];
}

function sumAnswers(assessment: Assessment, answers: Record<string, number>): number {
  return assessment.items.reduce((total, item) => total + (answers[item.id] ?? 0), 0);
}

const PDQ_SCALES = [
  { key: 'paranoid', label: '偏执型', items: [11, 24, 37, 50, 62, 85, 96], cutoff: 4 },
  { key: 'schizoid', label: '分裂样型', items: [9, 22, 34, 47, 60, 71, 95], cutoff: 4 },
  { key: 'schizotypal', label: '分裂型', items: [10, 23, 36, 48, 60, 61, 72, 74, 86], cutoff: 5 },
  { key: 'antisocial', label: '反社会型', items: [8, 20, 33, 46, 59, 75, 94, 107], cutoff: 3 },
  { key: 'borderline', label: '边缘型', items: [100, 101, 32, 45, 58, 69, 78, 93, 106], cutoff: 5 },
  { key: 'histrionic', label: '表演型', items: [4, 17, 30, 43, 55, 102, 80, 90], cutoff: 5 },
  { key: 'narcissistic', label: '自恋型', items: [5, 18, 31, 44, 57, 68, 73, 79, 92], cutoff: 5 },
  { key: 'avoidant', label: '回避型', items: [98, 13, 26, 39, 52, 83, 87], cutoff: 4 },
  { key: 'dependent', label: '依赖型', items: [2, 15, 27, 40, 53, 65, 82, 88], cutoff: 5 },
  { key: 'ocpd', label: '强迫型', items: [99, 16, 29, 41, 54, 66, 81, 105], cutoff: 4 },
  { key: 'passiveAggressive', label: '被动攻击型', items: [7, 21, 35, 49, 63, 77, 91], cutoff: 4 },
  { key: 'depressive', label: '抑郁型', items: [14, 28, 42, 56, 70, 84, 97], cutoff: 5 },
] as const;

function pdqAnswer(answers: Record<string, number>, itemNumber: number): number {
  return answers[`pdq4-${itemNumber}`] === 1 ? 1 : 0;
}

function pdqGroupScore(
  answers: Record<string, number>,
  start: number,
  end: number,
  threshold: number,
): number {
  let count = 0;
  for (let itemNumber = start; itemNumber <= end; itemNumber += 1) {
    count += pdqAnswer(answers, itemNumber);
  }
  return count >= threshold ? 1 : 0;
}

function pdqItemScore(answers: Record<string, number>, itemNumber: number): number {
  if (itemNumber === 106) return pdqGroupScore(answers, 106, 110, 2);
  if (itemNumber === 107) return pdqGroupScore(answers, 111, 125, 3);
  return pdqAnswer(answers, itemNumber);
}

function safetyForPhq9(answers: Record<string, number>): SafetyAlert | undefined {
  const value = answers['phq9-9'] ?? 0;
  if (value <= 0) return undefined;
  const frequency = value === 1 ? '好几天' : value === 2 ? '超过一半的时间' : '几乎每天';
  if (value >= 2) {
    return {
      level: 'urgent',
      title: '请优先保证自己的安全',
      message: `你在第 9 题报告了“${frequency}”出现不如死掉或伤害自己的念头。请不要等待测评结果，也不要独自处理。立即联系可信任的人陪伴，拨打 120 / 110 或前往最近医院急诊；也可以拨打全国心理援助热线 12356。`,
    };
  }
  return {
    level: 'caution',
    title: '你在第 9 题报告了自伤或死亡相关念头',
    message:
      '这值得认真对待，不论总分高低。请不要独自承受：尽快告诉一个你信任的人，并联系专业人员。若你此刻有立即伤害自己的冲动，请直接拨打 120 / 110，或前往最近医院急诊。全国心理援助热线：12356。',
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function safetyForPid5sf(answers: Record<string, number>): SafetyAlert | undefined {
  const value = answers['pid5-26'];
  if (value === undefined || value < 2) return undefined;
  if (value >= 3) {
    return {
      level: 'urgent',
      title: '请优先保证自己的安全',
      message:
        '你在 PID-5-SF 第 26 题报告了“如果我死了，世界会更好”这类想法，而且认为它相当符合自己。请不要等待测评结果，也不要独自处理。立即联系可信任的人陪伴；若你此刻有伤害自己的冲动，请直接拨打 120 / 110，或前往最近医院急诊。全国心理援助热线：12356。',
    };
  }
  return {
    level: 'caution',
    title: '你报告了与死亡相关的想法',
    message:
      '你在 PID-5-SF 第 26 题报告了“如果我死了，世界会更好”这类想法。它值得认真对待，不论你在其他条目上得分如何。请不要独自承受：尽快告诉一个你信任的人，并联系专业人员。若你此刻有立即伤害自己的冲动，请拨打 120 / 110，或前往最近医院急诊。全国心理援助热线：12356。',
  };
}

function safetyForPdq4(answers: Record<string, number>): SafetyAlert | undefined {
  if (answers['pdq4-45'] !== 1) return undefined;
  return {
    level: 'caution',
    title: '你报告了曾经的自伤或自杀尝试',
    message:
      '你在 PDQ-4+ 第 45 题回答“是”。这值得认真对待，不论它发生在多久以前。请告诉一个你信任的人，并考虑尽快与精神科或临床心理专业人员讨论。若你目前仍有伤害自己的冲动，请立即拨打 120 / 110，或前往最近医院急诊。全国心理援助热线：12356。',
  };
}

const ASRS18_SCREENER: Array<{ item: number; positiveFrom: number }> = [
  { item: 4, positiveFrom: 2 },
  { item: 5, positiveFrom: 2 },
  { item: 9, positiveFrom: 2 },
  { item: 6, positiveFrom: 3 },
  { item: 10, positiveFrom: 3 },
  { item: 14, positiveFrom: 3 },
];

function asrs18Item(answers: Record<string, number>, item: number): number {
  return answers[`asrs18-${item}`] ?? 0;
}

function asrs18Subscale(answers: Record<string, number>, start: number, end: number): number {
  let total = 0;
  for (let item = start; item <= end; item += 1) total += asrs18Item(answers, item);
  return total;
}

function safetyForScl90(answers: Record<string, number>): SafetyAlert | undefined {
  const value = answers['scl90-15'];
  if (value === undefined || value < 2) return undefined;
  return {
    level: value >= 4 ? 'urgent' : 'caution',
    title: '你报告了与结束生命相关的想法',
    message:
      '你在 SCL-90 第 15 题“想结束自己的生命”上选择了有困扰的选项。请不要等待测评结果；尽快联系一个你信任的人或专业人员。若你此刻有伤害自己的冲动，请直接拨打 120 / 110，或前往最近医院急诊。全国心理援助热线：12356。',
  };
}

export function computeResult(assessment: Assessment, answers: Record<string, number>): ComputedResult {
  const base = {
    max: assessment.maxScore,
    cutoff: assessment.cutoff,
    band: bandFor(assessment, 0),
  };

  switch (assessment.scoring) {
    case 'psqi': {
      const q1 = answers['psqi-1'] ?? 0;
      const q2 = answers['psqi-2'] ?? 0;
      const q3 = answers['psqi-3'] ?? 0;
      const q4 = answers['psqi-4'] ?? 0;
      const q6 = answers['psqi-6'] ?? 0;
      const q7 = answers['psqi-7'] ?? 0;
      const q8 = answers['psqi-8'] ?? 0;
      const q9 = answers['psqi-9'] ?? 0;
      const q5a = answers['psqi-5a'] ?? 0;
      const q5bToJ = ['5b', '5c', '5d', '5e', '5f', '5g', '5h', '5i', '5j'].reduce(
        (sum, key) => sum + (answers[`psqi-${key}`] ?? 0),
        0,
      );

      const latencyRecoded = q2 <= 15 ? 0 : q2 <= 30 ? 1 : q2 <= 60 ? 2 : 3;
      const sleepLatency =
        latencyRecoded + q5a === 0
          ? 0
          : latencyRecoded + q5a <= 2
            ? 1
            : latencyRecoded + q5a <= 4
              ? 2
              : 3;
      const sleepDuration = q4 > 7 ? 0 : q4 > 6 ? 1 : q4 > 5 ? 2 : 3;
      const minutesInBedRaw = q3 - q1;
      const minutesInBed = minutesInBedRaw <= 0 ? minutesInBedRaw + 1440 : minutesInBedRaw;
      const efficiencyValue = minutesInBed > 0 ? (q4 / (minutesInBed / 60)) * 100 : 0;
      const sleepEfficiency = efficiencyValue >= 85 ? 0 : efficiencyValue >= 75 ? 1 : efficiencyValue >= 65 ? 2 : 3;
      const sleepDisturbance = q5bToJ === 0 ? 0 : q5bToJ <= 9 ? 1 : q5bToJ <= 18 ? 2 : 3;
      const daytimeDysfunction = q8 + q9 === 0 ? 0 : q8 + q9 <= 2 ? 1 : q8 + q9 <= 4 ? 2 : 3;
      const scores: Record<string, number> = {
        sleepQuality: q6,
        sleepLatency,
        sleepDuration,
        sleepEfficiency,
        sleepDisturbance,
        sleepMedication: q7,
        daytimeDysfunction,
      };
      const total = Object.values(scores).reduce((sum, value) => sum + value, 0);
      return {
        ...base,
        score: total,
        band: bandFor(assessment, total),
        positive: total > assessment.cutoff,
        verdict:
          total > assessment.cutoff
            ? 'PSQI 总分提示睡眠质量差'
            : 'PSQI 总分处于较好范围',
        counted:
          '7 个成分各 0–3 分，相加为 0–21 分；总分 >5 提示睡眠质量差。第 10 题（同床/同室情况）不计分。',
        subscales: PSQI_COMPONENTS.map((component) => ({
          key: component.key,
          label: component.label,
          score: scores[component.key],
          max: 3,
          tone: 'neutral' as const,
        })),
        actionLevel: total > assessment.cutoff ? 'discuss' : 'routine',
      };
    }

    case 'hcl32': {
      const score = assessment.items.reduce(
        (total, item) => total + (answers[item.id] === 1 ? 1 : 0),
        0,
      );
      const band = bandFor(assessment, score);
      return {
        ...base,
        score,
        band,
        positive: score >= assessment.cutoff,
        verdict:
          score >= assessment.cutoff
            ? '达到 HCL-32 常用筛查界值'
            : '低于 HCL-32 常用筛查界值',
        counted:
          '32 个条目中回答“是”的个数；“不适用”和“否”都不计分。常用筛查界值为 ≥14 项。',
        actionLevel: score >= assessment.cutoff ? 'evaluate' : score >= 12 ? 'discuss' : 'routine',
      };
    }

    case 'scl90': {
      const total = assessment.items.reduce(
        (sum, item) => sum + (answers[item.id] ?? 1),
        0,
      );
      const positiveItemCount = assessment.items.filter(
        (item) => (answers[item.id] ?? 1) >= 2,
      ).length;
      const subscales: SubscaleScore[] = SCL90_FACTORS.map((factor) => {
        const sum = factor.items.reduce(
          (factorSum, itemNumber) => factorSum + (answers[`scl90-${itemNumber}`] ?? 1),
          0,
        );
        const mean = round2(sum / factor.items.length);
        return {
          key: factor.key,
          label: factor.label,
          score: mean,
          max: 5,
          cutoff: 2,
          positive: mean > 2,
          tone: mean > 2 ? 'copper' : 'sage',
        };
      });
      const positiveFactorCount = subscales.filter((factor) => factor.positive).length;
      const conditions: ConditionCheck[] = [
        {
          label: '总分超过 160 分',
          met: total > 160,
          detail: `${total} 分`,
        },
        {
          label: '阳性项目数超过 43 项',
          met: positiveItemCount > 43,
          detail: `${positiveItemCount} 项`,
        },
        {
          label: '任一因子均分超过 2 分',
          met: positiveFactorCount > 0,
          detail: positiveFactorCount > 0 ? `${positiveFactorCount} 个因子` : '无',
        },
      ];
      const positive = conditions.some((condition) => condition.met);
      const safety = safetyForScl90(answers);
      return {
        ...base,
        score: total,
        band: bandFor(assessment, total),
        positive,
        verdict: positive ? '达到 SCL-90 常用筛查标准' : '未达到 SCL-90 常用筛查标准',
        counted:
          '90 个条目按 1–5 分相加；阳性项目指单项分 ≥2；9 个因子分为对应条目均分。另有 7 个附加条目（睡眠、饮食等）计入总分，不进入 9 个因子。',
        subscales,
        conditions,
        safety,
        actionLevel: positive || safety ? 'evaluate' : 'routine',
      };
    }

    case 'asrs18': {
      const screenPositiveCount = ASRS18_SCREENER.filter(
        (entry) => asrs18Item(answers, entry.item) >= entry.positiveFrom,
      ).length;
      const inattention = asrs18Subscale(answers, 1, 9);
      const hyperactive = asrs18Subscale(answers, 10, 18);
      const subscales: SubscaleScore[] = [
        {
          key: 'inattention',
          label: 'A 部分：注意缺陷（9 项）',
          score: inattention,
          max: 36,
          cutoff: 17,
          positive: inattention >= 17,
          tone: inattention >= 24 ? 'copper' : inattention >= 17 ? 'amber' : 'sage',
        },
        {
          key: 'hyperactive',
          label: 'B 部分：多动/冲动（9 项）',
          score: hyperactive,
          max: 36,
          cutoff: 17,
          positive: hyperactive >= 17,
          tone: hyperactive >= 24 ? 'copper' : hyperactive >= 17 ? 'amber' : 'sage',
        },
      ];
      const screenPositive = screenPositiveCount >= 4;
      const highSymptom = inattention >= 24 || hyperactive >= 24;
      const mediumSymptom = inattention >= 17 || hyperactive >= 17;
      let verdict = screenPositive ? '6 项筛查达到界值' : '6 项筛查未达到界值';
      if (!screenPositive && highSymptom) verdict += '；症状群分数较高';
      return {
        ...base,
        score: screenPositiveCount,
        band: bandFor(assessment, screenPositiveCount),
        positive: screenPositive,
        verdict,
        counted:
          '6 项快速筛查按各自阈值计数（≥4 为筛查阳性）；A 部分 9 项与 B 部分 9 项分别为 0–36 分。6 项筛查是 18 项中的一部分，不等同于 18 项症状清单的 A 部分。',
        subscales,
        actionLevel:
          screenPositive || highSymptom
            ? 'evaluate'
            : mediumSymptom || screenPositiveCount === 3
              ? 'discuss'
              : 'routine',
      };
    }

    case 'pid5sf': {
      const facetScores = PID5_FACETS.map((facet) => {
        const total = facet.items.reduce((sum, itemNumber) => sum + (answers[`pid5-${itemNumber}`] ?? 0), 0);
        return {
          key: facet.key,
          label: facet.label,
          score: round2(total / facet.items.length),
          max: 3,
          tone: 'neutral' as const,
        };
      });
      const facetByKey = new Map(facetScores.map((facet) => [facet.key, facet]));
      const domains = PID5_DOMAINS.map((domain) => {
        const scores = domain.facets.map((key) => facetByKey.get(key)?.score ?? 0);
        return {
          key: domain.key,
          label: domain.label,
          score: round2(scores.reduce((sum, value) => sum + value, 0) / scores.length),
          max: 3,
          tone: 'neutral' as const,
        };
      });
      const overall = round2(
        facetScores.reduce((sum, facet) => sum + facet.score, 0) / facetScores.length,
      );
      const safety = safetyForPid5sf(answers);
      return {
        ...base,
        score: overall,
        band: bandFor(assessment, overall),
        positive: false,
        verdict: '25 个具体特质与 5 个领域的维度剖面',
        counted:
          '100 个条目按 25 个 facet 取均分（每个 facet 4 题，均分 0–3）；5 个 domain 取各自 3 个核心 facet 的均分。其余 10 个 facet 单独报告，不并入 domain。',
        subscales: domains,
        facets: facetScores,
        safety,
        actionLevel: safety?.level === 'urgent' ? 'urgent' : safety?.level === 'caution' ? 'evaluate' : 'routine',
      };
    }

    case 'pdq4': {
      const subscales: SubscaleScore[] = PDQ_SCALES.map((scale) => {
        const score = scale.items.reduce(
          (total, itemNumber) => total + pdqItemScore(answers, itemNumber),
          0,
        );
        const positive = score >= scale.cutoff;
        return {
          key: scale.key,
          label: scale.label,
          score,
          max: scale.items.length,
          cutoff: scale.cutoff,
          positive,
          tone: positive ? 'red' : score === scale.cutoff - 1 ? 'amber' : 'sage',
        };
      });

      const uniqueScoredItems = new Set<number>();
      for (const scale of PDQ_SCALES) {
        for (const itemNumber of scale.items) uniqueScoredItems.add(itemNumber);
      }
      const score = Array.from(uniqueScoredItems).reduce(
        (total, itemNumber) => total + pdqItemScore(answers, itemNumber),
        0,
      );
      const tooGood =
        (answers['pdq4-12'] === 0 ? 1 : 0) +
        (answers['pdq4-25'] === 0 ? 1 : 0) +
        (answers['pdq4-38'] === 0 ? 1 : 0) +
        (answers['pdq4-51'] === 1 ? 1 : 0);
      const suspect = (answers['pdq4-64'] === 1 ? 1 : 0) + (answers['pdq4-76'] === 1 ? 1 : 0);
      const validity: ValidityScore[] = [
        {
          key: 'tooGood',
          label: '过度良好作答',
          score: tooGood,
          max: 4,
          note: '4 个效度条目中，落在过度良好方向的个数。',
          flagged: tooGood >= 3,
        },
        {
          key: 'suspect',
          label: '可疑作答',
          score: suspect,
          max: 2,
          note: '2 个可疑作答条目中回答“是”的个数。',
          flagged: suspect >= 1,
        },
      ];
      const validityFlagged = validity.some((item) => item.flagged);
      const positiveCount = subscales.filter((item) => item.positive).length;
      const positive = positiveCount > 0;
      const safety = safetyForPdq4(answers);
      let verdict = positive
        ? `${positiveCount} 个分量表达到筛查界值`
        : '没有分量表达到筛查界值';
      if (validityFlagged) verdict += '；效度提示需核对';

      return {
        ...base,
        score,
        band: bandFor(assessment, score),
        positive,
        verdict,
        counted:
          '12 个分量表共 93 个计分单元。第 60 题在分裂样与分裂型中共享，总分只计一次；第 106、107 题按成组子题折算。',
        subscales,
        validity,
        safety,
        actionLevel: positive || safety ? 'evaluate' : validityFlagged || score >= 20 ? 'discuss' : 'routine',
      };
    }

    case 'npd': {
      const score = sumAnswers(assessment, answers);
      const band = bandFor(assessment, score);
      const positive = score >= assessment.cutoff;
      return {
        ...base,
        score,
        band,
        positive,
        verdict:
          score >= assessment.cutoff
            ? '达到 NPD 筛查界值'
            : score === assessment.cutoff - 1
              ? '接近 NPD 筛查界值'
              : '未达 NPD 筛查界值',
        counted: '9 个条目中回答“是”的个数；每个“是”记 1 分。',
        actionLevel: positive ? 'evaluate' : score === assessment.cutoff - 1 ? 'discuss' : 'routine',
      };
    }

    case 'phq9': {
      const score = sumAnswers(assessment, answers);
      const band = bandFor(assessment, score);
      const safety = safetyForPhq9(answers);
      let actionLevel: ComputedResult['actionLevel'] =
        score >= 20 ? 'evaluate' : score >= 10 ? 'evaluate' : score >= 5 ? 'discuss' : 'routine';
      if (safety?.level === 'urgent') actionLevel = 'urgent';
      else if (safety?.level === 'caution') {
        actionLevel = actionLevel === 'routine' ? 'evaluate' : actionLevel;
      }
      return {
        ...base,
        score,
        band,
        positive: score >= assessment.cutoff,
        verdict: `${band.label}抑郁症状范围`,
        counted: '9 个条目的 0–3 分相加，总分 0–27 分。',
        safety,
        actionLevel,
      };
    }

    case 'gad7': {
      const score = sumAnswers(assessment, answers);
      const band = bandFor(assessment, score);
      return {
        ...base,
        score,
        band,
        positive: score >= assessment.cutoff,
        verdict: `${band.label}焦虑症状范围`,
        counted: '7 个条目的 0–3 分相加，总分 0–21 分。',
        actionLevel: score >= 10 ? 'evaluate' : score >= 5 ? 'discuss' : 'routine',
      };
    }

    case 'pcl5': {
      const score = sumAnswers(assessment, answers);
      const band = bandFor(assessment, score);
      const labels = assessment.clusterLabels ?? { B: '侵入', C: '回避', D: '认知情绪', E: '警觉' };
      const clusterKeys: Array<'B' | 'C' | 'D' | 'E'> = ['B', 'C', 'D', 'E'];
      const clusterOrder = ['B', 'C', 'D', 'E'] as const;
      const clusters: ClusterScore[] = clusterKeys.map((key) => {
        const clusterItems = assessment.items.filter((item) => item.cluster === key);
        return {
          key,
          label: labels[key],
          score: clusterItems.reduce((total, item) => total + (answers[item.id] ?? 0), 0),
          max: clusterItems.length * 4,
        };
      });
      // Keep cluster order explicit for deterministic rendering.
      clusters.sort((a, b) => clusterOrder.indexOf(a.key as (typeof clusterOrder)[number]) - clusterOrder.indexOf(b.key as (typeof clusterOrder)[number]));
      return {
        ...base,
        score,
        band,
        positive: score >= assessment.cutoff,
        verdict: score >= assessment.cutoff ? '达到 PTSD 症状筛查界值' : '低于 PTSD 症状筛查界值',
        counted: '20 个条目的 0–4 分相加，总分 0–80 分。',
        clusters,
        actionLevel: score >= assessment.cutoff ? 'evaluate' : score >= 20 ? 'discuss' : 'routine',
      };
    }

    case 'asrs': {
      const positiveItems = assessment.items.filter((item) => {
        const positiveFrom = item.positiveFrom ?? 3;
        return (answers[item.id] ?? 0) >= positiveFrom;
      });
      const score = positiveItems.length;
      const band = bandFor(assessment, score);
      return {
        ...base,
        score,
        band,
        positive: score >= assessment.cutoff,
        verdict: score >= assessment.cutoff ? '达到 ADHD 筛查界值' : '低于 ADHD 筛查界值',
        counted: '6 个条目中落入各自筛查阳性区间的条目数；阳性条目 ≥4 为筛查阳性。',
        actionLevel: score >= 4 ? 'evaluate' : score === 3 ? 'discuss' : 'routine',
      };
    }

    case 'mdq': {
      const symptomItems = assessment.items.slice(0, 13);
      const symptoms = symptomItems.filter((item) => (answers[item.id] ?? 0) === 1).length;
      const concurrent = (answers['mdq-14'] ?? 0) === 1;
      const impairmentValue = answers['mdq-15'] ?? 0;
      const impairmentLabel =
        assessment.items.find((item) => item.id === 'mdq-15')?.options?.find((option) => option.value === impairmentValue)?.label ??
        '未知';
      const band = bandFor(assessment, symptoms);
      const positive = symptoms >= assessment.cutoff && concurrent && impairmentValue >= 2;
      let verdict = '未达到 MDQ 筛查标准';
      if (positive) verdict = '符合 MDQ 筛查阳性标准';
      else if (symptoms >= assessment.cutoff && !concurrent) verdict = '症状条目达到 7 项，但未同时期发生';
      else if (symptoms >= assessment.cutoff && concurrent && impairmentValue < 2) {
        verdict = '症状条目达到 7 项，但功能损害未达中度';
      }
      const conditions: ConditionCheck[] = [
        {
          label: '前 13 项中有 ≥7 项为“是”',
          met: symptoms >= assessment.cutoff,
          detail: `${symptoms} / 13`,
        },
        {
          label: '这些症状曾在同一时期发生',
          met: concurrent,
          detail: concurrent ? '是' : '否',
        },
        {
          label: '造成中度或严重功能损害',
          met: impairmentValue >= 2,
          detail: impairmentLabel,
        },
      ];
      return {
        ...base,
        score: symptoms,
        band,
        positive,
        verdict,
        counted: '前 13 个症状条目中回答“是”的个数；同时期发生与功能损害单独判断。',
        conditions,
        actionLevel: positive ? 'evaluate' : symptoms >= assessment.cutoff ? 'discuss' : 'routine',
      };
    }
  }
}

export function getLatestAnsweredCount(answers: Record<string, number>, assessment: Assessment): number {
  return assessment.items.filter((item) => answers[item.id] !== undefined).length;
}

export function getScaleStatus(scaleId: ScaleId): 'active' | 'completed' | 'unused' {
  // Kept for future routing/debug helpers; routing state lives in localStorage.
  void scaleId;
  return 'unused';
}
