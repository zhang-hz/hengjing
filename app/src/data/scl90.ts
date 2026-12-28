import type { Assessment, AssessmentItem } from '../types';
import sclItems from './scl90-items.json';

export interface Scl90FactorDefinition {
  key: string;
  label: string;
  items: number[];
  description: string;
}

export const SCL90_FACTORS: Scl90FactorDefinition[] = [
  {
    key: 'somatization',
    label: '躯体化',
    items: [1, 4, 12, 27, 40, 42, 48, 49, 52, 53, 56, 58],
    description: '心血管、胃肠、呼吸等躯体不适，以及头痛、肌肉酸痛等。',
  },
  {
    key: 'obsessiveCompulsive',
    label: '强迫症状',
    items: [3, 9, 10, 28, 38, 45, 46, 51, 55, 65],
    description: '难以摆脱的想法、冲动或行为，以及注意和记忆困难。',
  },
  {
    key: 'interpersonalSensitivity',
    label: '人际关系敏感',
    items: [6, 21, 34, 36, 37, 41, 61, 69, 73],
    description: '与他人比较时的自卑、不自在，以及关系中的敏感。',
  },
  {
    key: 'depression',
    label: '抑郁',
    items: [5, 14, 15, 20, 22, 26, 29, 30, 31, 32, 54, 71, 79],
    description: '低落、兴趣减退、无望感，以及死亡相关想法。',
  },
  {
    key: 'anxiety',
    label: '焦虑',
    items: [2, 17, 23, 33, 39, 57, 72, 78, 80, 86],
    description: '紧张、担忧、惊恐，以及相应的躯体唤起。',
  },
  {
    key: 'hostility',
    label: '敌对',
    items: [11, 24, 63, 67, 74, 81],
    description: '不满、争吵、冲动和攻击性想法。',
  },
  {
    key: 'phobicAnxiety',
    label: '恐怖',
    items: [13, 25, 47, 50, 70, 75, 82],
    description: '对特定场所、人群、出行或社交情境的害怕与回避。',
  },
  {
    key: 'paranoidIdeation',
    label: '偏执',
    items: [8, 18, 43, 68, 76, 83],
    description: '猜疑、被监视感、关系性想法和过度警觉。',
  },
  {
    key: 'psychoticism',
    label: '精神病性',
    items: [7, 16, 35, 62, 77, 84, 85, 87, 88, 90],
    description: '幻听、思维被干扰、被控制感等不寻常体验。',
  },
];

const sclOptions = [
  { value: 1, label: '没有' },
  { value: 2, label: '很轻' },
  { value: 3, label: '中等' },
  { value: 4, label: '偏重' },
  { value: 5, label: '严重' },
];

export const scl90: Assessment = {
  id: 'scl90',
  order: 6,
  code: 'SCL-90 · 90 条',
  name: 'SCL-90 症状自评',
  fullName: 'Symptom Checklist-90',
  category: '整体症状',
  categoryKey: 'general',
  roleLabel: '完整自评',
  resultView: 'scl90',
  icon: 'activity',
  accent: '#526F60',
  cardDescription: '90 个条目，回顾最近一周。报告 9 个症状维度、总分与阳性项目数。',
  about: 'SCL-90：90 个自评条目，包含 9 个症状维度与 7 个附加条目；1–5 级计分。',
  intro: {
    kicker: '整体症状 · 完整自评',
    lead: '90 个条目，回顾最近一周。给出 9 个症状维度、总分和阳性项目数，不用于诊断。',
    timeframe: '最近一周',
    bullets: [
      '按最近一周内实际受到困扰的程度作答。',
      '1 = 没有，2 = 很轻，3 = 中等，4 = 偏重，5 = 严重。',
      '9 个维度分别取均分；另计算总分与阳性项目数。',
    ],
    limits: [
      '不是诊断工具，不能替代临床访谈、病程判断和功能损害评估。',
      '近期压力、睡眠、身体疾病或物质使用会影响结果。',
      '不能用来评价别人；如果困扰持续，建议寻求专业评估。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '90 个条目',
    minutes: '约 15–20 分钟',
    timeframe: '最近一周',
    threshold: '总分、阳性项目与因子分',
  },
  items: sclItems as AssessmentItem[],
  pageSize: 10,
  options: sclOptions,
  scoring: 'scl90',
  bands: [
    { min: 0, max: 160, label: '总分未超过 160', tone: 'sage' },
    { min: 161, max: 450, label: '总分超过 160', tone: 'copper' },
  ],
  maxScore: 450,
  cutoff: 160,
  scoreLabel: '总分',
  scoreUnit: '分',
  source: 'Derogatis (1975)；中文版与全国常模：金华等（1986）',
  resultTag: 'SCL-90',
  postResultLink: {
    label: '了解判读边界',
    to: '/method',
    description: '查看 SCL-90 的筛查标准与解释边界。',
  },
};
