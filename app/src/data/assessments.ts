import type { Assessment } from '../types';
import { asrs18 } from './asrs18';
import { hcl32 } from './hcl32';
import { pid5sf } from './pid5sf';
import { pdq4 } from './pdq4';
import { psqi } from './psqi';
import { scl90 } from './scl90';

/**
 * Content and scoring thresholds are kept in one place so the UI can never
 * silently disagree with the scoring logic.
 *
 * Chinese wording is adapted from the published Chinese versions and the
 * original English instruments. See THIRD_PARTY_NOTICES.md / method page for
 * provenance and licensing notes. These are screening instruments, not
 * diagnostic interviews.
 */

const yesNo = [
  { value: 1, label: '是', hint: '通常符合我' },
  { value: 0, label: '否', hint: '通常不符合我' },
];

const phqOptions = [
  { value: 0, label: '完全不会' },
  { value: 1, label: '好几天' },
  { value: 2, label: '超过一半的时间' },
  { value: 3, label: '几乎每天' },
];

const pclOptions = [
  { value: 0, label: '完全没有' },
  { value: 1, label: '有一点' },
  { value: 2, label: '中等' },
  { value: 3, label: '相当多' },
  { value: 4, label: '极度' },
];

const asrsOptions = [
  { value: 0, label: '从不' },
  { value: 1, label: '很少' },
  { value: 2, label: '有时' },
  { value: 3, label: '经常' },
  { value: 4, label: '非常频繁' },
];

const mdqSeverity = [
  { value: 0, label: '没有问题' },
  { value: 1, label: '轻度' },
  { value: 2, label: '中度' },
  { value: 3, label: '严重问题' },
];

const npd: Assessment = {
  id: 'npd',
  order: 1,
  code: 'PDQ-4+ · NPD',
  name: 'NPD 自恋特质初筛',
  fullName: 'PDQ-4+ 自恋型人格障碍分量表',
  category: '人格特质',
  categoryKey: 'personality',
  roleLabel: '快速自筛',
  icon: 'scan-face',
  accent: '#BC5639',
  cardDescription: '观察夸大的自我感、特权感与共情困难。只是筛查，不是标签。',
  about:
    'PDQ-4+ 的 NPD 分量表：9 个条目对应 DSM-IV 的 9 项自恋标准，常用界值为 5 分。',
  intro: {
    kicker: '人格特质 · 自评初筛',
    lead: '9 个问题，看看你在自恋特质上的位置。它不给任何人下诊断。',
    timeframe: '过去数年的一贯状态',
    bullets: [
      '按过去几年通常的自己作答，而不是最近一两周。',
      '每题二选一；不确定时，选更接近的一项。',
      '9 个条目分别对应 9 个自恋维度。',
    ],
    limits: [
      '不能诊断 NPD，也不能用来判断别人。',
      '隐性 / 脆弱型自恋不在 9 个条目的强项里；低分不代表没有这类困扰。',
      '躁狂、物质使用或急性压力会影响作答；NPD 也可能低估自己的困难。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '9 个条目',
    minutes: '约 2 分钟',
    timeframe: '过去数年',
    threshold: '≥5 分为筛查阳性',
  },
  items: [
    {
      id: 'npd-1',
      criterion: '夸大的自我重要感',
      text: '我取得的成就，远比别人给予我的认可要多。',
    },
    {
      id: 'npd-2',
      criterion: '对成功、权力与才华的幻想',
      text: '我常常会想，自己是一个多么重要的人，或者将来会成为多么重要的人。',
    },
    {
      id: 'npd-3',
      criterion: '认为自己“特殊”',
      text: '只有某些特别的人，才能真正欣赏和理解我。',
    },
    {
      id: 'npd-4',
      criterion: '渴求过度的赞赏',
      text: '我非常需要别人注意到我，或者称赞我。',
    },
    {
      id: 'npd-5',
      criterion: '特权感',
      text: '我期望别人为我做事、帮我忙，尽管我自己通常不会为别人做这样的事。',
    },
    {
      id: 'npd-6',
      criterion: '利用他人',
      text: '有些人认为我在利用别人。',
    },
    {
      id: 'npd-7',
      criterion: '缺乏共情',
      text: '人们常常抱怨，说我没有意识到他们不开心。',
    },
    {
      id: 'npd-8',
      criterion: '嫉妒他人 / 认为他人嫉妒自己',
      text: '有些人嫉妒我。',
    },
    {
      id: 'npd-9',
      criterion: '傲慢、高高在上的态度',
      text: '别人认为我傲慢。',
    },
  ],
  options: yesNo,
  scoring: 'npd',
  bands: [
    { min: 0, max: 3, label: '低于筛查界值', tone: 'sage' },
    { min: 4, max: 4, label: '接近筛查界值', tone: 'amber' },
    { min: 5, max: 9, label: '达到筛查界值', tone: 'copper' },
  ],
  maxScore: 9,
  cutoff: 5,
  scoreLabel: '条目合计',
  scoreUnit: '分',
  source: 'Hyler (1994); 中文修订：杨蕴萍等 (2002)',
  resultTag: 'NPD',
  vulnerableNarcissismNote: true,
  postResultLink: {
    label: 'NPD 评估不止这一张自评',
    to: '/npd-tools',
    description: '看看 PDQ-4+、PNI、PID-5、SCID-5-PD 与 MCMI 分别能回答什么问题。',
  },
};

const phq9: Assessment = {
  id: 'phq9',
  order: 2,
  code: 'PHQ-9',
  name: 'PHQ-9 抑郁症状筛查',
  fullName: 'Patient Health Questionnaire-9',
  category: '情绪状态',
  categoryKey: 'mood',
  roleLabel: '症状筛查',
  icon: 'cloud-rain',
  accent: '#9A651F',
  cardDescription: '过去两周的情绪、兴趣、睡眠与精力。',
  about: '国际常用的抑郁症状自评。总分 0–27，≥10 分提示值得进一步评估。',
  intro: {
    kicker: '情绪状态 · 抑郁症状',
    lead: '回顾过去两周，9 个问题。请按真实频率作答。',
    timeframe: '过去两周',
    bullets: [
      '按过去两周内症状出现的频率作答。',
      '第 9 题涉及自伤或死亡念头，结果会优先显示安全提示。',
      '某一项影响很大时，即使总分不高，也值得说出来。',
    ],
    limits: [
      '不能单独诊断抑郁症，需要临床访谈和病程评估。',
      '躯体疾病、药物、物质使用、睡眠不足或丧亲都可能造成类似症状。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '9 个条目',
    minutes: '约 3 分钟',
    timeframe: '过去两周',
    threshold: '≥10 分提示需进一步评估',
  },
  items: [
    {
      id: 'phq9-1',
      text: '做事时提不起劲或没有兴趣。',
    },
    {
      id: 'phq9-2',
      text: '感到心情低落、沮丧或绝望。',
    },
    {
      id: 'phq9-3',
      text: '入睡困难、睡不安稳，或睡眠过多。',
    },
    {
      id: 'phq9-4',
      text: '感觉疲倦或没有活力。',
    },
    {
      id: 'phq9-5',
      text: '食欲不振，或吃太多。',
    },
    {
      id: 'phq9-6',
      text: '觉得自己很糟，或觉得自己很失败，或让自己 / 家人失望。',
    },
    {
      id: 'phq9-7',
      text: '对事物专注有困难，例如阅读报纸或看电视时。',
    },
    {
      id: 'phq9-8',
      text: '动作或说话速度缓慢到别人已经察觉？或正好相反——烦躁或坐立不安、动来动去的情况更胜于平常？',
    },
    {
      id: 'phq9-9',
      safety: true,
      text: '有不如死掉或用某种方式伤害自己的念头。',
    },
  ],
  options: phqOptions,
  scoring: 'phq9',
  bands: [
    { min: 0, max: 4, label: '无 / 极轻', tone: 'sage' },
    { min: 5, max: 9, label: '轻度', tone: 'amber' },
    { min: 10, max: 14, label: '中度', tone: 'amber' },
    { min: 15, max: 19, label: '中重度', tone: 'copper' },
    { min: 20, max: 27, label: '重度', tone: 'red' },
  ],
  maxScore: 27,
  cutoff: 10,
  scoreLabel: '总分',
  scoreUnit: '分',
  source: 'Kroenke, Spitzer & Williams (2001)',
  resultTag: 'PHQ-9',
};

const gad7: Assessment = {
  id: 'gad7',
  order: 3,
  code: 'GAD-7',
  name: 'GAD-7 焦虑症状筛查',
  fullName: 'Generalized Anxiety Disorder-7',
  category: '焦虑状态',
  categoryKey: 'mood',
  roleLabel: '症状筛查',
  icon: 'wind',
  accent: '#3E7464',
  cardDescription: '过去两周的担心、紧张与躯体唤起。',
  about: '广泛性焦虑的常用自评。总分 0–21，≥10 分提示值得进一步评估。',
  intro: {
    kicker: '焦虑状态 · 广泛性焦虑',
    lead: '过去两周，7 个问题。关于担心、紧张和坐立不安。',
    timeframe: '过去两周',
    bullets: [
      '按过去两周内每种感受出现的频率作答。',
      '它不只看“想得多”，也看身体的紧绷与不安。',
      '高分也可能出现在惊恐、社交焦虑、创伤反应、强迫或抑郁中。',
    ],
    limits: [
      '不能单独诊断广泛性焦虑障碍。',
      '咖啡因、甲状腺问题、药物或物质使用也可能引起类似症状。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '7 个条目',
    minutes: '约 2 分钟',
    timeframe: '过去两周',
    threshold: '≥10 分提示需进一步评估',
  },
  items: [
    { id: 'gad7-1', text: '感到紧张、焦虑或急切。' },
    { id: 'gad7-2', text: '不能停止或控制担忧。' },
    { id: 'gad7-3', text: '对各种各样的事情担忧过多。' },
    { id: 'gad7-4', text: '很难放松下来。' },
    { id: 'gad7-5', text: '由于不安而无法静坐。' },
    { id: 'gad7-6', text: '变得容易烦恼或急躁。' },
    { id: 'gad7-7', text: '感到似乎将有可怕的事情发生而害怕。' },
  ],
  options: phqOptions,
  scoring: 'gad7',
  bands: [
    { min: 0, max: 4, label: '无 / 极轻', tone: 'sage' },
    { min: 5, max: 9, label: '轻度', tone: 'amber' },
    { min: 10, max: 14, label: '中度', tone: 'amber' },
    { min: 15, max: 21, label: '重度', tone: 'red' },
  ],
  maxScore: 21,
  cutoff: 10,
  scoreLabel: '总分',
  scoreUnit: '分',
  source: 'Spitzer et al. (2006)',
  resultTag: 'GAD-7',
};

const pcl5: Assessment = {
  id: 'pcl5',
  order: 4,
  code: 'PCL-5',
  name: 'PCL-5 创伤后应激筛查',
  fullName: 'PTSD Checklist for DSM-5',
  category: '创伤与应激',
  categoryKey: 'trauma',
  roleLabel: '症状筛查',
  icon: 'shield',
  accent: '#4A6883',
  cardDescription: '以一次创伤经历为参照，回顾过去一个月。',
  about: '20 个条目对应 DSM-5 的 PTSD 症状，常用界值为 33 分。',
  intro: {
    kicker: '创伤与应激 · 症状严重度',
    lead: '以最困扰你的一次创伤经历为参照，回顾过去一个月。',
    timeframe: '过去一个月',
    bullets: [
      '在心里选定一次最困扰你的创伤经历，不需要写下细节。',
      '按过去一个月内每个症状对你的困扰程度作答。',
      '创伤发生不足 1 个月时，请优先咨询专业人员。',
    ],
    limits: [
      '不能单独诊断 PTSD，诊断需要临床访谈与功能评估。',
      '近期创伤、丧亲、急性应激、焦虑或抑郁都可能影响作答。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
    extraChecks: [
      '我经历过至少一次创伤性事件，并愿意以最困扰我的一次经历为参照。',
      '该事件发生至今已超过 1 个月。',
    ],
    extraCheckHint: '如果不确定，或事件不足 1 个月，请先咨询专业人员。',
  },
  facts: {
    items: '20 个条目',
    minutes: '约 5–8 分钟',
    timeframe: '过去一个月',
    threshold: '≥33 分提示需进一步评估',
  },
  items: [
    { id: 'pcl5-1', cluster: 'B', text: '反复出现、令人困扰且不想要的创伤事件记忆。' },
    { id: 'pcl5-2', cluster: 'B', text: '反复出现、令人困扰的创伤事件梦境。' },
    { id: 'pcl5-3', cluster: 'B', text: '突然感觉或表现得像创伤事件再次真实发生（仿佛回到当时重新经历）。' },
    { id: 'pcl5-4', cluster: 'B', text: '当某些事情让你想起创伤事件时，感到非常难受。' },
    { id: 'pcl5-5', cluster: 'B', text: '当某些事情让你想起创伤事件时，出现强烈身体反应（如心跳加快、呼吸困难、出汗）。' },
    { id: 'pcl5-6', cluster: 'C', text: '回避与创伤事件有关的记忆、想法或感受。' },
    { id: 'pcl5-7', cluster: 'C', text: '回避与创伤事件有关的外部提醒物（如人、地点、谈话、活动、物品或情境）。' },
    { id: 'pcl5-8', cluster: 'D', text: '难以记起创伤事件的重要部分。' },
    { id: 'pcl5-9', cluster: 'D', text: '对自己、他人或世界有强烈的消极信念（如“我很糟糕”“没有人可以信任”“世界完全危险”）。' },
    { id: 'pcl5-10', cluster: 'D', text: '因为创伤事件本身或其后果而责怪自己或他人。' },
    { id: 'pcl5-11', cluster: 'D', text: '有强烈的消极情绪，如恐惧、惊骇、愤怒、内疚或羞耻。' },
    { id: 'pcl5-12', cluster: 'D', text: '对过去喜欢的活动失去兴趣。' },
    { id: 'pcl5-13', cluster: 'D', text: '感觉与他人疏远或隔离。' },
    { id: 'pcl5-14', cluster: 'D', text: '难以体验积极情绪（如无法感到快乐，或无法对亲近的人产生爱）。' },
    { id: 'pcl5-15', cluster: 'E', text: '易怒、愤怒爆发或攻击性行为。' },
    { id: 'pcl5-16', cluster: 'E', text: '过多冒险或做可能伤害自己的事。' },
    { id: 'pcl5-17', cluster: 'E', text: '处于“超级警觉”或严密戒备状态。' },
    { id: 'pcl5-18', cluster: 'E', text: '感到容易惊跳或受惊。' },
    { id: 'pcl5-19', cluster: 'E', text: '难以集中注意力。' },
    { id: 'pcl5-20', cluster: 'E', text: '入睡困难或睡眠维持困难。' },
  ],
  options: pclOptions,
  scoring: 'pcl5',
  bands: [
    { min: 0, max: 32, label: '低于筛查界值', tone: 'sage' },
    { min: 33, max: 80, label: '达到筛查界值', tone: 'copper' },
  ],
  maxScore: 80,
  cutoff: 33,
  scoreLabel: '症状总分',
  scoreUnit: '分',
  source: 'Weathers et al. (2013); Blevins et al. (2015)',
  resultTag: 'PCL-5',
  clusterLabels: {
    B: '侵入性症状',
    C: '回避性症状',
    D: '认知与情绪负性改变',
    E: '警觉性增高',
  },
};

const asrs: Assessment = {
  id: 'asrs',
  order: 5,
  code: 'ASRS-v1.1 · 6 项',
  name: 'ASRS 6 项快速筛查',
  fullName: 'Adult ADHD Self-Report Scale v1.1 · 6-Item Screener',
  category: '注意与执行功能',
  categoryKey: 'attention',
  roleLabel: '快速筛查',
  icon: 'focus',
  accent: '#6A587F',
  cardDescription: '过去 6 个月的注意、组织、拖延与坐立不安。',
  about: 'ASRS-v1.1 的 6 个核心条目。≥4 个阳性条目提示值得进一步评估。',
  intro: {
    kicker: '注意与执行功能 · 成人自评',
    lead: '6 个问题，回顾过去 6 个月。它不判断亚型。',
    timeframe: '过去 6 个月',
    bullets: [
      '按过去 6 个月的频率作答。',
      '第 1–3 题的“有时”起、第 4–6 题的“经常”起，计为阳性条目。',
      '诊断还需要童年早期起病、跨场景表现和功能损害。',
    ],
    limits: [
      '不能诊断 ADHD，也不能判断具体亚型。',
      '焦虑、抑郁、睡眠不足、创伤、酒精或药物也可能造成注意力问题。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '6 个条目',
    minutes: '约 2 分钟',
    timeframe: '过去 6 个月',
    threshold: '≥4 个阳性条目',
  },
  items: [
    {
      id: 'asrs-1',
      positiveFrom: 2,
      text: '一旦完成任何计划中最具挑战的部分之后，你多常有完成计划最后细节的困难？',
    },
    {
      id: 'asrs-2',
      positiveFrom: 2,
      text: '当必须从事需要有组织规划性的任务时，你会多常有困难井然有序地去做？',
    },
    {
      id: 'asrs-3',
      positiveFrom: 2,
      text: '你会多常有困难记得约会或是必须要做的事？',
    },
    {
      id: 'asrs-4',
      positiveFrom: 3,
      text: '当有一件需要多费心思考的工作时，你会多常逃避或是延后开始去做？',
    },
    {
      id: 'asrs-5',
      positiveFrom: 3,
      text: '当你必须长时间坐着时，你会多常坐不安稳或扭动手脚？',
    },
    {
      id: 'asrs-6',
      positiveFrom: 3,
      text: '你会多常像被马达所驱动一样，觉得自己过度地活跃，不得不做事情？',
    },
  ],
  options: asrsOptions,
  scoring: 'asrs',
  bands: [
    { min: 0, max: 3, label: '低于筛查界值', tone: 'sage' },
    { min: 4, max: 6, label: '达到筛查界值', tone: 'copper' },
  ],
  maxScore: 6,
  cutoff: 4,
  scoreLabel: '阳性条目',
  scoreUnit: '项',
  source: 'Kessler et al. (2005); ASRS v1.1 © NYU & Harvard',
  resultTag: 'ASRS-6',
};

const mdq: Assessment = {
  id: 'mdq',
  order: 6,
  code: 'MDQ',
  name: 'MDQ 双相谱系筛查',
  fullName: 'Mood Disorder Questionnaire',
  category: '心境谱系',
  categoryKey: 'bipolar',
  roleLabel: '谱系筛查',
  icon: 'activity',
  accent: '#8A5E43',
  cardDescription: '回看一生中的情绪高点、精力与冲动变化。',
  about: '13 个症状条目 + 2 个补充问题；需同时满足三项条件才算筛查阳性。',
  intro: {
    kicker: '心境谱系 · 一生筛查',
    lead: '回想你一生中是否有一段与平时明显不同的时期。',
    timeframe: '一生中（重点是症状最明显的时期）',
    bullets: [
      '回想是否有一段持续时间的“不像平时”：精力、社交、思维或冲动明显变化。',
      '短暂的情绪高涨或一次失眠，不足以回答“是”。',
      '如果家人或朋友曾指出你状态反常，这可能是一条线索。',
    ],
    limits: [
      '这是筛查，不是诊断；普通人群中误报率不低。',
      '阴性不能排除双相，尤其是目前处于抑郁期、过去只有轻躁狂时。',
      '物质使用、睡眠不足、甲状腺问题、ADHD、边缘型特质等也可能造成类似表现。',
    ],
    consent: '我已年满 18 岁，知道这不是诊断。',
  },
  facts: {
    items: '15 个问题',
    minutes: '约 4 分钟',
    timeframe: '一生中',
    threshold: '13 项中 ≥7 项 + 同时期 + 中度以上损害',
  },
  items: [
    {
      id: 'mdq-1',
      text: '你曾有一段时期，感到非常好或非常开心，但其他人认为你与平时不一样，或因为这种特别开心、兴奋而给你带来麻烦？',
    },
    {
      id: 'mdq-2',
      text: '你曾有一段时期，特别容易激动、好指责他人，或容易与人争吵、打架？',
    },
    {
      id: 'mdq-3',
      text: '你曾有一段时期，比平时更充满自信？',
    },
    {
      id: 'mdq-4',
      text: '你曾有一段时期，睡眠比平时明显减少，但你并不感到缺觉？',
    },
    {
      id: 'mdq-5',
      text: '你曾有一段时期，比平时更健谈，或讲话特别快？',
    },
    {
      id: 'mdq-6',
      text: '你曾有一段时期，感到思维迅速、想法特别多，或难以减慢自己的思维？',
    },
    {
      id: 'mdq-7',
      text: '你曾有一段时期，很容易随境转移、注意力难以集中，或很难专心做一件事？',
    },
    {
      id: 'mdq-8',
      text: '你曾有一段时期，比平时更有精力？',
    },
    {
      id: 'mdq-9',
      text: '你曾有一段时期，比平时更积极主动，或忙忙碌碌？',
    },
    {
      id: 'mdq-10',
      text: '你曾有一段时期，比平时更乐于社交或外出，例如半夜还在打电话给朋友？',
    },
    {
      id: 'mdq-11',
      text: '你曾有一段时期，比平时的性兴趣更强烈？',
    },
    {
      id: 'mdq-12',
      text: '你曾有一段时期，做事方式与平时不一样，别人认为那些事过分、愚蠢或太冒险？',
    },
    {
      id: 'mdq-13',
      text: '你曾有一段时期，花钱大方，给你或家人带来麻烦？',
    },
    {
      id: 'mdq-14',
      options: [
        { value: 1, label: '是' },
        { value: 0, label: '否' },
      ],
      text: '如果以上有超过一项为“是”，这些情况是否曾在同一时期发生？',
    },
    {
      id: 'mdq-15',
      options: mdqSeverity,
      text: '这些情况曾给你或家人造成多大问题，例如工作、家庭、经济或法律问题，或争吵、斗殴？',
    },
  ],
  options: yesNo,
  scoring: 'mdq',
  bands: [
    { min: 0, max: 6, label: '症状 < 7 项', tone: 'sage' },
    { min: 7, max: 13, label: '症状 ≥ 7 项', tone: 'copper' },
  ],
  maxScore: 13,
  cutoff: 7,
  scoreLabel: '症状条目',
  scoreUnit: '项',
  source: 'Hirschfeld et al. (2000); 中文修订：Yang et al. (2011)',
  resultTag: 'MDQ',
};

export const ASSESSMENTS: Assessment[] = [pdq4, pid5sf, asrs18, scl90, hcl32, psqi, npd, phq9, gad7, pcl5, asrs, mdq];

export const ASSESSMENT_BY_ID = Object.fromEntries(
  ASSESSMENTS.map((assessment) => [assessment.id, assessment]),
) as Record<Assessment['id'], Assessment>;

export const TOTAL_ITEMS = ASSESSMENTS.reduce((sum, assessment) => sum + assessment.items.length, 0);
