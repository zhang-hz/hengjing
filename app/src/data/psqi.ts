import type { Assessment, AssessmentItem } from '../types';
import psqiItems from './psqi-items.json';

const frequencyOptions = [
  { value: 0, label: '没有' },
  { value: 1, label: '不到每周一次' },
  { value: 2, label: '每周一两次' },
  { value: 3, label: '每周三次或更多' },
];

export const PSQI_COMPONENTS = [
  { key: 'sleepQuality', label: '睡眠质量', description: '对最近一个月睡眠质量的主观评价。' },
  { key: 'sleepLatency', label: '入睡时间', description: '入睡耗时与 30 分钟内难以入睡的频率。' },
  { key: 'sleepDuration', label: '睡眠时间', description: '每夜实际睡眠时长。' },
  { key: 'sleepEfficiency', label: '睡眠效率', description: '实际睡眠时间占在床时间的比例。' },
  { key: 'sleepDisturbance', label: '睡眠障碍', description: '夜间易醒、呼吸不畅、疼痛等困扰的频率。' },
  { key: 'sleepMedication', label: '催眠药物', description: '助眠药物（处方或自行购买）的使用频率。' },
  { key: 'daytimeDysfunction', label: '日间功能', description: '日间困倦和精力不足的程度。' },
];

export const psqi: Assessment = {
  id: 'psqi',
  order: 7,
  code: 'PSQI · 19 条',
  name: 'PSQI 匹兹堡睡眠质量指数',
  fullName: 'Pittsburgh Sleep Quality Index (PSQI)',
  category: '睡眠质量',
  categoryKey: 'sleep',
  roleLabel: '完整自评',
  resultView: 'psqi',
  icon: 'wind',
  accent: '#4F6D8A',
  cardDescription: '19 个条目，回顾最近一个月。给出 7 个睡眠成分和总分。',
  about: 'PSQI：19 个自评条目，7 个成分各 0–3 分，总分 0–21 分。',
  intro: {
    kicker: '睡眠质量 · 完整自评',
    lead: '19 个条目，回顾最近一个月。结果给出 7 个睡眠成分和总分，不用于诊断。',
    timeframe: '最近一个月',
    bullets: [
      '按最近一个月的通常习惯作答。',
      '第 1–4 题记录上床、入睡、起床时间和实际睡眠时长；第 5–9 题记录频率与影响。',
      '第 10 题只了解同床/同室情况，不进入总分。',
    ],
    limits: [
      'PSQI 是自评量表，不是诊断；睡眠问题需要结合病史、药物、打鼾/呼吸暂停和日间功能评估。',
      '轮班、照护、近期急性事件或环境噪声会影响结果。',
      '不能用来评价别人；如果打鼾伴随呼吸暂停、严重日间嗜睡或即刻危险，请尽快就医。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '19 个条目',
    minutes: '约 5–10 分钟',
    timeframe: '最近一个月',
    threshold: '总分 >5 提示睡眠质量差',
  },
  items: psqiItems as AssessmentItem[],
  pageSize: 10,
  options: frequencyOptions,
  scoring: 'psqi',
  bands: [
    { min: 0, max: 5, label: '睡眠质量较好', tone: 'sage' },
    { min: 6, max: 21, label: '睡眠质量差', tone: 'copper' },
  ],
  maxScore: 21,
  cutoff: 5,
  scoreLabel: 'PSQI 总分',
  scoreUnit: '分',
  source: 'Buysse et al. (1989)；中文版：刘贤臣等（1996）',
  resultTag: 'PSQI',
};
