import type { Assessment, AssessmentItem } from '../types';
import pidItems from './pid5sf-items.json';

export interface Pid5FacetDefinition {
  key: string;
  label: string;
  items: number[];
  description: string;
}

export interface Pid5DomainDefinition {
  key: string;
  label: string;
  facets: string[];
  description: string;
}

export const PID5_FACETS: Pid5FacetDefinition[] = [
  { key: 'anhedonia', label: '快感缺失', items: [9, 11, 43, 65], description: '难以从生活经历中获得兴趣或愉悦。' },
  { key: 'anxiousness', label: '焦虑', items: [24, 36, 48, 78], description: '紧张、担忧、对不确定或负面可能性的过度警觉。' },
  { key: 'attentionSeeking', label: '寻求注意', items: [23, 77, 87, 97], description: '强烈希望成为他人的焦点并获得赞赏。' },
  { key: 'callousness', label: '冷酷', items: [7, 62, 72, 82], description: '对他人的感受或问题缺乏关心，也少有愧疚。' },
  { key: 'deceitfulness', label: '欺骗', items: [18, 51, 95, 99], description: '不诚实、夸大或编造，以影响他人对自己的看法。' },
  { key: 'depressivity', label: '抑郁', items: [26, 60, 70, 74], description: '低落、绝望、无价值感，或出现自伤念头。' },
  { key: 'distractibility', label: '易分心', items: [39, 49, 55, 91], description: '难以维持注意、组织和完成任务。' },
  { key: 'eccentricity', label: '古怪', items: [10, 22, 61, 94], description: '思维、行为、外表或表达方式不同寻常。' },
  { key: 'emotionalLability', label: '情绪不稳', items: [41, 53, 71, 81], description: '情绪体验不稳定、变化快、强度大。' },
  { key: 'grandiosity', label: '夸大', items: [14, 37, 85, 90], description: '自认优越、应受特殊对待，或对他人居高临下。' },
  { key: 'hostility', label: '敌意', items: [12, 31, 66, 75], description: '持续的愤怒、怨恨，或容易发火。' },
  { key: 'impulsivity', label: '冲动', items: [2, 5, 6, 8], description: '凭一时冲动行事而不考虑后果，难以坚持计划。' },
  { key: 'intimacyAvoidance', label: '回避亲密', items: [29, 40, 56, 93], description: '回避或难以适应亲密、浪漫关系。' },
  { key: 'irresponsibility', label: '不负责任', items: [47, 64, 68, 76], description: '不履行义务或承诺，粗心大意。' },
  { key: 'manipulativeness', label: '操纵', items: [35, 44, 69, 100], description: '通过手段影响他人，以获取个人利益。' },
  { key: 'perceptualDysregulation', label: '知觉失调', items: [15, 63, 88, 98], description: '出现解离、幻觉等异常或扭曲的知觉体验。' },
  { key: 'perseveration', label: '固着', items: [19, 25, 32, 46], description: '想法或行为失去作用后仍重复、难以转换。' },
  { key: 'restrictedAffectivity', label: '情感受限', items: [28, 30, 73, 83], description: '情绪体验和表达狭窄，对通常会引起情绪的情境反应少。' },
  { key: 'rigidPerfectionism', label: '刻板完美主义', items: [33, 42, 80, 89], description: '坚持绝对完美，难以改变观点或接受不完美。' },
  { key: 'riskTaking', label: '冒险', items: [13, 16, 21, 67], description: '不顾后果地从事危险或冒险行为。' },
  { key: 'separationInsecurity', label: '分离不安全感', items: [17, 45, 58, 79], description: '害怕被重要他人拒绝或抛弃。' },
  { key: 'submissiveness', label: '顺从', items: [3, 4, 20, 92], description: '为了他人而改变自己的行为，即使违背自身需要。' },
  { key: 'suspiciousness', label: '多疑', items: [1, 38, 50, 86], description: '预期或过度敏感于他人的恶意，怀疑他人的忠诚。' },
  { key: 'unusualBeliefs', label: '不寻常信念与体验', items: [34, 54, 59, 96], description: '持有不寻常或与文化不符的想法与体验。' },
  { key: 'withdrawal', label: '社交退缩', items: [27, 52, 57, 84], description: '偏好独处，回避社交接触与活动。' },
];

/**
 * Domain composites follow the PID-5-SF scoring recommendation: each of the
 * five domains is the mean of its three primary facets. The remaining ten
 * facets are reported separately and are not folded into domain means.
 */
export const PID5_DOMAINS: Pid5DomainDefinition[] = [
  {
    key: 'negativeAffectivity',
    label: '负性情感',
    facets: ['anxiousness', 'emotionalLability', 'separationInsecurity'],
    description: '强烈、频繁、多样的负性情绪。',
  },
  {
    key: 'detachment',
    label: '疏离',
    facets: ['anhedonia', 'intimacyAvoidance', 'withdrawal'],
    description: '从社交和情感体验中退缩。',
  },
  {
    key: 'antagonism',
    label: '对抗',
    facets: ['deceitfulness', 'grandiosity', 'manipulativeness'],
    description: '与他人对立、以自我利益为中心。',
  },
  {
    key: 'disinhibition',
    label: '去抑制',
    facets: ['distractibility', 'impulsivity', 'irresponsibility'],
    description: '倾向即时满足、冲动、难以承担责任。',
  },
  {
    key: 'psychoticism',
    label: '精神病性',
    facets: ['eccentricity', 'perceptualDysregulation', 'unusualBeliefs'],
    description: '文化不符、古怪或不寻常的行为与认知。',
  },
];

const pidOptions = [
  { value: 0, label: '完全不符合' },
  { value: 1, label: '比较不符合' },
  { value: 2, label: '比较符合' },
  { value: 3, label: '非常符合' },
];

export const pid5sf: Assessment = {
  id: 'pid5sf',
  order: 1,
  code: 'PID-5-SF · 100 条',
  name: 'PID-5-SF 人格特质剖面',
  fullName: 'Personality Inventory for DSM-5 — Short Form (PID-5-SF)',
  category: '人格特质',
  categoryKey: 'personality',
  roleLabel: '维度剖面',
  resultView: 'pid5sf',
  icon: 'route',
  accent: '#466D86',
  cardDescription: '100 个条目，描述 25 个具体特质与 5 个领域的分布，不作诊断。',
  about: 'PID-5-SF：25 个 facet，每个 4 个条目；5 个 domain 由各自 3 个核心 facet 计算。',
  intro: {
    kicker: '人格特质 · 维度剖面',
    lead: '100 个条目，描述 25 个具体特质和 5 个领域的相对分布。它不给你诊断标签。',
    timeframe: '当前的一般状态',
    bullets: [
      '按现在通常的自己作答，而不是只看今天。',
      '每个 facet 取 4 个条目的均分（0–3）；5 个 domain 取各自 3 个核心 facet 的均分。',
      '结果只呈现分布，不设诊断界值。',
    ],
    limits: [
      '维度结果不是诊断；不能判定 NPD 或其他具体人格障碍。',
      '高分不等于患病，低分也不能排除困扰。',
      '当前压力、睡眠、物质使用或共病会影响自评；不能用于评价第三人。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '100 个条目',
    minutes: '约 15 分钟',
    timeframe: '现在',
    threshold: '不设诊断界值',
  },
  items: pidItems as AssessmentItem[],
  pageSize: 10,
  options: pidOptions,
  scoring: 'pid5sf',
  bands: [{ min: 0, max: 3, label: '维度剖面', tone: 'neutral' }],
  maxScore: 3,
  cutoff: 0,
  scoreLabel: '整体平均分',
  scoreUnit: '分',
  source: 'Maples et al. (2015)；中文条目参考公开中文版并做编辑整理，待临床复核',
  resultTag: 'PID-5-SF',
  postResultLink: {
    label: '查看 NPD 评估工具',
    to: '/npd-tools',
    description: '了解维度剖面与临床访谈各自的用途。',
  },
};
