import type { Assessment, AssessmentItem } from '../types';
import asrsItems from './asrs18-items.json';

const asrs18Options = [
  { value: 0, label: '从不' },
  { value: 1, label: '很少' },
  { value: 2, label: '有时' },
  { value: 3, label: '经常' },
  { value: 4, label: '非常频繁' },
];

export const asrs18: Assessment = {
  id: 'asrs18',
  order: 5,
  code: 'ASRS-v1.1 · 18 条',
  name: 'ASRS-18 成人注意与多动症状',
  fullName: 'Adult ADHD Self-Report Scale v1.1 · 18-Item Symptom Checklist',
  category: '注意与执行功能',
  categoryKey: 'attention',
  roleLabel: '完整自评',
  resultView: 'asrs18',
  icon: 'focus',
  accent: '#5E6FA8',
  cardDescription: '18 个条目，回顾过去 6 个月；报告 6 项筛查与两个症状群分数。',
  about: 'ASRS-v1.1 完整 18 项症状清单：A 部分 9 项注意缺陷，B 部分 9 项多动/冲动；6 项筛查嵌在其中。',
  intro: {
    kicker: '注意与执行功能 · 完整自评',
    lead: '18 个条目，回顾过去 6 个月。结果包括 6 项筛查和两个症状群分数，不判断亚型。',
    timeframe: '过去 6 个月',
    bullets: [
      '按过去 6 个月的频率作答。',
      'A 部分 9 项为注意缺陷症状，B 部分 9 项为多动/冲动症状。',
      '另计算 6 项快速筛查；它和 18 项中的 A 部分不是同一个计分。',
    ],
    limits: [
      '这不是诊断，不能判断具体亚型，也不能替代童年史、功能损害和临床访谈。',
      '焦虑、抑郁、睡眠不足、创伤、物质使用或身体原因可能造成类似表现。',
      '6 项筛查是经过研究的筛查指标；两个症状群分数用于描述症状负荷。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '18 个条目',
    minutes: '约 4–6 分钟',
    timeframe: '过去 6 个月',
    threshold: '6 项筛查；A/B 症状分数',
  },
  items: asrsItems as AssessmentItem[],
  pageSize: 9,
  options: asrs18Options,
  scoring: 'asrs18',
  bands: [
    { min: 0, max: 3, label: '6 项筛查低于界值', tone: 'sage' },
    { min: 4, max: 6, label: '6 项筛查达到界值', tone: 'copper' },
  ],
  maxScore: 6,
  cutoff: 4,
  scoreLabel: '6 项筛查阳性',
  scoreUnit: '项',
  source: 'Kessler et al. (2005)；18 项症状清单 © NYU & Kessler；中文参考 Susan Shur-Fen Gau 译本（繁体转简体，待复核）',
  resultTag: 'ASRS-18',
};
