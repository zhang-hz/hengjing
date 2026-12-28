import type {
  Assessment,
  Band,
  ClusterScore,
  ComputedResult,
  ConditionCheck,
  SafetyAlert,
  ScaleId,
} from '../types';

function bandFor(assessment: Assessment, score: number): Band {
  const band = assessment.bands.find((item) => score >= item.min && score <= item.max);
  if (band) return band;
  return assessment.bands[assessment.bands.length - 1];
}

function sumAnswers(assessment: Assessment, answers: Record<string, number>): number {
  return assessment.items.reduce((total, item) => total + (answers[item.id] ?? 0), 0);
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

export function computeResult(assessment: Assessment, answers: Record<string, number>): ComputedResult {
  const base = {
    max: assessment.maxScore,
    cutoff: assessment.cutoff,
    band: bandFor(assessment, 0),
  };

  switch (assessment.scoring) {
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
