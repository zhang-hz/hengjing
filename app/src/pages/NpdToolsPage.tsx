import { Button, Chip } from '@heroui/react';
import { ArrowRight, BookOpen, MoveRight } from 'lucide-react';
import { navigate } from '../lib/router';

const TOOLS = [
  {
    name: 'PDQ-4+ 完整版',
    meta: '107 题 · 12 个分量表',
    role: '自评初筛',
    color: 'accent' as const,
    description: '用来观察 12 类人格特质，看看哪些方面值得进一步评估。它不能诊断人格障碍。',
  },
  {
    name: 'PID-5-SF',
    meta: '100 题 · 25 个具体特质 · 5 个大方向',
    role: '维度自评',
    color: 'accent' as const,
    description: '按 DSM-5 的人格特质框架，描述你在情绪、疏离、对立、冲动和现实感上的分布。',
  },
  {
    name: 'PNI',
    meta: '52 题 · 7 个维度',
    role: '研究自评',
    color: 'default' as const,
    description: '关注夸大型与脆弱型自恋。规范中文版上线前，本站不提供在线作答。',
  },
  {
    name: 'SCID-5-PD',
    meta: '结构化临床访谈',
    role: '临床评估',
    color: 'warning' as const,
    description: '由受训的精神科医生或临床心理师进行。用于诊断，不能在线自测。',
  },
  {
    name: 'MCMI-IV',
    meta: '医疗机构内使用',
    role: '机构量表',
    color: 'warning' as const,
    description: '需要在医院或专业机构内，由专业人员实施和解释。',
  },
  {
    name: 'NPI-40',
    meta: '40 组二选一',
    role: '研究量表',
    color: 'default' as const,
    description: '测量一般人群里的显性自恋倾向。它不是 NPD 诊断工具，也不能用来判断别人。',
  },
];

export function NpdToolsPage() {
  return (
    <section className="mx-auto max-w-[1080px] px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
      <div className="max-w-3xl">
        <p className="eyebrow flex items-center gap-2 text-copper">
          <span className="size-1.5 rounded-full bg-copper" />
          NPD 评估工具
        </p>
        <h1 className="mt-4 text-balance font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          评估 NPD，不是做一份自测就够了。
        </h1>
        <p className="mt-5 text-[15px] leading-8 text-ink-soft">
          不同工具回答不同问题：有的帮你找到线索，有的描述你的特质分布，有的只能由专业人员在面谈中完成。把它们混在一起，最容易得出“看病靠一个分数”的错误结论。
        </p>
      </div>

      <section className="mt-10 rounded-[1.75rem] border border-hairline/90 bg-cream p-6 sm:p-8">
        <p className="eyebrow text-ink-soft">一个更完整的路径</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['01', '自评初筛', '完整 PDQ-4+，看 12 类人格特质'],
            ['02', '维度剖面', 'PID-5-SF，看 25 个具体特质'],
            ['03', '专业访谈', 'SCID-5-PD，由受训医师进行'],
            ['04', '综合判断', '结合成长史、关系史和现实影响'],
          ].map(([number, title, text], index, list) => (
            <div className="flex items-start gap-3" key={number}>
              <span className="font-display text-3xl leading-none text-copper">{number}</span>
              <div>
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="mt-1 text-xs leading-6 text-ink-soft">{text}</p>
              </div>
              {index < list.length - 1 ? (
                <MoveRight className="mt-1 hidden size-4 shrink-0 text-ink-soft/50 lg:block" />
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <p className="eyebrow text-ink-soft">工具对照</p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-ink">它们各自能回答什么</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {TOOLS.map((tool) => (
            <article
              className="rounded-[1.5rem] border border-hairline/90 bg-cream p-5 sm:p-6"
              key={tool.name}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-ink">{tool.name}</h3>
                  <p className="mt-1 text-xs text-ink-soft">{tool.meta}</p>
                </div>
                <Chip color={tool.color} size="sm" variant="soft">
                  {tool.role}
                </Chip>
              </div>
              <p className="mt-3 text-sm leading-7 text-ink-soft">{tool.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-5 rounded-[1.75rem] border border-ink/10 bg-pine p-6 text-cream sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow text-copper-soft">记住这一点</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight">
            结果是线索，不是身份。
          </h2>
          <p className="mt-3 text-sm leading-7 text-cream/80">
            自恋特质每个人都有一些。人格障碍的判断，需要看这些模式是否长期、跨场景，并造成明显困扰或损害。不要把一份自评结果变成给自己或别人的标签。
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            className="rounded-full bg-cream text-ink"
            onPress={() => navigate('/method')}
            size="sm"
          >
            <BookOpen className="size-4" />
            了解判读边界
          </Button>
          <Button
            className="rounded-full"
            onPress={() => navigate('/')}
            size="sm"
            variant="secondary"
          >
            查看量表目录
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </section>
    </section>
  );
}
