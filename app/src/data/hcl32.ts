import type { Assessment, AssessmentItem } from '../types';
import hclItems from './hcl32-items.json';

const hclOptions = [
  { value: 1, label: '是', hint: '曾经出现过' },
  { value: 0, label: '否', hint: '没有或症状不典型' },
];

export const hcl32: Assessment = {
  id: 'hcl32',
  order: 6,
  code: 'HCL-32 · 32 条',
  name: 'HCL-32 轻躁狂症状自评',
  fullName: 'Hypomania Checklist-32 (HCL-32)',
  category: '心境谱系',
  categoryKey: 'bipolar',
  roleLabel: '完整自评',
  icon: 'activity',
  accent: '#8A6B3F',
  cardDescription: '32 个条目，回顾过去精力或情绪高涨的时期。只作筛查。',
  about: 'HCL-32：32 个轻躁狂症状条目，回答“是”计 1 分；常用筛查界值为 ≥14。',
  intro: {
    kicker: '心境谱系 · 轻躁狂自评',
    lead: '32 个条目，回顾你过去精力、活动或情绪高涨的时期。它只作筛查，不判断双相类型。',
    timeframe: '过去的高涨时期',
    bullets: [
      '回想过去某个时期，自己明显比平常更有精力、更活跃或情绪更高。',
      '每题选“是”计 1 分，“否”不计分；部分条目可选“不适用”。',
      '总分 ≥14 提示值得进一步评估；部分中国研究也使用 12 分作为更敏感的筛查界值。',
    ],
    limits: [
      '不能诊断双相障碍；诊断需要临床访谈、病程、功能损害和鉴别诊断。',
      '轻躁狂常被回忆成“状态好、效率高”，可能被低估；抑郁期回忆也可能失真。',
      '睡眠不足、物质使用、ADHD、甲状腺问题、边缘型特质等也可能造成类似表现。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '32 个条目',
    minutes: '约 5 分钟',
    timeframe: '过去的高涨时期',
    threshold: '≥14 项为常用筛查界值',
  },
  items: hclItems as AssessmentItem[],
  pageSize: 8,
  options: hclOptions,
  scoring: 'hcl32',
  bands: [
    { min: 0, max: 13, label: '低于常用筛查界值', tone: 'sage' },
    { min: 14, max: 32, label: '达到常用筛查界值', tone: 'copper' },
  ],
  maxScore: 32,
  cutoff: 14,
  scoreLabel: '轻躁狂症状条目',
  scoreUnit: '项',
  source: 'Angst et al. (2005)；中文版：Yang et al. (2011), BMC Psychiatry',
  resultTag: 'HCL-32',
};
