import type { Assessment, AssessmentItem } from '../types';
import pdqItems from './pdq4-items.json';

const pdqOptions = [
  { value: 1, label: '是', hint: '通常符合我' },
  { value: 0, label: '否', hint: '通常不符合我' },
];

export const pdq4: Assessment = {
  id: 'pdq4',
  order: 0,
  code: 'PDQ-4+ · 107 条',
  name: 'PDQ-4+ 人格特质完整筛查',
  fullName: 'Personality Diagnostic Questionnaire-4+ (PDQ-4+)',
  category: '人格特质',
  categoryKey: 'personality',
  roleLabel: '完整筛查',
  resultView: 'pdq4',
  icon: 'layers',
  accent: '#7A5A3A',
  cardDescription: '12 个分量表、107 个条目；先看效度，再逐项看结果。',
  about: 'PDQ-4+ 完整版：12 个分量表，包含效度条目、成组题与共享题。',
  intro: {
    kicker: '人格特质 · 完整筛查',
    lead: '107 个条目，覆盖 12 个分量表。结果先看效度，再看各分量表，不作诊断。',
    timeframe: '过去数年',
    bullets: [
      '按过去数年通常的状态作答，而不是只看最近几天。',
      '12 个分量表分别计分；总分只作总体参考。',
      '部分条目为成组题，会展开为多个是与否的小项。',
    ],
    limits: [
      '筛查阳性不等于患病；阴性也不能排除人格相关问题。',
      '不能用于评价伴侣、家人、同事或任何第三人。',
      '最终诊断必须由受训临床人员通过结构化访谈等完成。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '107 条（展开 125 项）',
    minutes: '约 20–30 分钟',
    timeframe: '过去数年',
    threshold: '12 个分量表分别判断',
  },
  items: pdqItems as AssessmentItem[],
  pageSize: 10,
  options: pdqOptions,
  scoring: 'pdq4',
  bands: [
    { min: 0, max: 19, label: '总体分数较低', tone: 'sage' },
    { min: 20, max: 29, label: '总体分数处于中间范围', tone: 'amber' },
    { min: 30, max: 93, label: '总体分数较高', tone: 'copper' },
  ],
  maxScore: 93,
  cutoff: 30,
  scoreLabel: '总体分数',
  scoreUnit: '分',
  source: 'Hyler (1994)；中文 107 条修订版见杨蕴萍、杨坚等（2002）',
  resultTag: 'PDQ-4+ 完整版',
  postResultLink: {
    label: '查看 NPD 评估工具',
    to: '/npd-tools',
    description: '了解 PDQ-4+、PID-5-SF 与临床访谈各自能回答什么。',
  },
};
