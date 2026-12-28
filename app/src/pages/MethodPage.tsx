import { useState } from 'react';
import { Accordion, Button, Chip } from '@heroui/react';
import { ArrowUpRight, ChevronDown, LockKeyhole, ShieldCheck } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ASSESSMENTS } from '../data/assessments';
import { navigate } from '../lib/router';

export function MethodPage({ onClearAllData }: { onClearAllData: () => void }) {
  const [clearOpen, setClearOpen] = useState(false);

  return (
    <section className="mx-auto max-w-[1080px] px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
      <div className="max-w-3xl">
        <p className="eyebrow flex items-center gap-2 text-copper">
          <span className="size-1.5 rounded-full bg-copper" />
          方法与边界
        </p>
        <h1 className="mt-4 text-balance font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          先说清楚，它能做什么。
        </h1>
        <p className="mt-5 text-[15px] leading-8 text-ink-soft">
          衡镜使用公开的心理测量工具，帮助你整理近期的感受和行为模式。它不是诊断，也不替代医生或心理师的专业评估。
        </p>
      </div>

      <div className="mt-9 grid gap-4 md:grid-cols-3">
        <Principle
          icon={<ShieldCheck className="size-5" />}
          title="筛查，不是诊断"
          text="结果提示哪些方面值得进一步了解。是否达到诊断标准，需要专业访谈、病史和功能损害判断。"
        />
        <Principle
          icon={<LockKeyhole className="size-5" />}
          title="记录留在手边"
          text="进度和报告保存在这台设备。没有账号，也不会上传到其他设备；共用设备时请及时清理。"
        />
        <Principle
          icon={<span className="font-display text-xl">1</span>}
          title="危机优先于结果"
          text="如果你现在有伤害自己的念头，请先联系 12356、120 或 110，或者去最近的医院急诊。"
        />
      </div>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-ink-soft">当前工具</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink">工具与判读方式</h2>
          </div>
          <Button
            className="rounded-full text-ink-soft"
            onPress={() => navigate('/npd-tools')}
            size="sm"
            variant="tertiary"
          >
            NPD 评估工具全景
            <ArrowUpRight className="size-4" />
          </Button>
        </div>

        <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-hairline/90 bg-cream">
          <div className="hidden grid-cols-[1.1fr_2fr_0.8fr_1.2fr] gap-4 border-b border-hairline px-5 py-3 text-xs font-semibold text-ink-soft md:grid">
            <span>工具</span>
            <span>作用</span>
            <span>定位</span>
            <span>判断依据</span>
          </div>
          {ASSESSMENTS.map((assessment) => (
            <div
              className="grid gap-2 border-b border-hairline/70 px-5 py-4 last:border-0 md:grid-cols-[1.1fr_2fr_0.8fr_1.2fr] md:items-center md:gap-4"
              key={assessment.id}
            >
              <div>
                <p className="text-sm font-semibold text-ink">{assessment.name}</p>
                <p className="mt-0.5 text-xs text-ink-soft">{assessment.code}</p>
              </div>
              <p className="text-sm leading-6 text-ink-soft">{assessment.cardDescription}</p>
              <div>
                <Chip color="default" size="sm" variant="soft">
                  {assessment.roleLabel}
                </Chip>
              </div>
              <p className="text-sm leading-6 text-ink-soft">{assessment.facts.threshold}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <Accordion className="w-full" variant="surface">
          <Accordion.Item>
            <Accordion.Heading>
              <Accordion.Trigger>
                完整版人格筛查怎么看
                <Accordion.Indicator>
                  <ChevronDown className="size-4" />
                </Accordion.Indicator>
              </Accordion.Trigger>
            </Accordion.Heading>
            <Accordion.Panel>
              <Accordion.Body>
                <p className="text-sm leading-7 text-ink-soft">
                  PDQ-4+ 完整版不是看一个总分就下结论。要先看作答是否可靠，再看 12 个分量表分别落在哪里，最后才看总体分数。每一个分量表达到界值，只代表这个方面的特质值得进一步评估，不代表“有某种人格障碍”。
                </p>
                <p className="mt-3 text-sm leading-7 text-ink-soft">
                  自恋维度达到界值时，也需要结合长期性、不同场景中的表现、现实影响和别人的反馈，由专业人员在面谈中判断。PDQ-4+ 的 9 个条目只是一个快速入口，不是完整版。
                </p>
              </Accordion.Body>
            </Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item>
            <Accordion.Heading>
              <Accordion.Trigger>
                为什么有些题这么少
                <Accordion.Indicator>
                  <ChevronDown className="size-4" />
                </Accordion.Indicator>
              </Accordion.Trigger>
            </Accordion.Heading>
            <Accordion.Panel>
              <Accordion.Body>
                <p className="text-sm leading-7 text-ink-soft">
                  有些量表本身就是经过研究的短表（例如 PHQ-9、GAD-7），它们的条目数并不代表“缩水版”。但短表只能用于筛查，不能当作完整评估。ASRS 的 18 题完整版和 PDQ-4+ 的 107 题完整版，才是对应方向的主测评。
                </p>
              </Accordion.Body>
            </Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item>
            <Accordion.Heading>
              <Accordion.Trigger>
                记录如何保存
                <Accordion.Indicator>
                  <ChevronDown className="size-4" />
                </Accordion.Indicator>
              </Accordion.Trigger>
            </Accordion.Heading>
            <Accordion.Panel>
              <Accordion.Body>
                <p className="text-sm leading-7 text-ink-soft">
                  答题进度和已完成报告只保存在这台设备。清除记录后不能恢复。它们不是医疗档案，也不会因为换一台设备而同步。
                </p>
                <div className="mt-4">
                  <Button
                    className="rounded-full text-danger"
                    onPress={() => setClearOpen(true)}
                    size="sm"
                    variant="tertiary"
                  >
                    清除这台设备的全部记录
                  </Button>
                </div>
              </Accordion.Body>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </section>

      <section className="mt-10 rounded-[1.5rem] border border-hairline/90 bg-cream p-6 sm:p-8">
        <p className="eyebrow text-ink-soft">需要立即帮助</p>
        <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">如果现在很难受</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-soft">
          不要等到做完测评。找一个可信任的人陪着你，拨打下面的电话，或前往最近的医院急诊。
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a className="rounded-full bg-pine px-5 py-2.5 text-sm font-semibold text-cream" href="tel:12356">
            全国心理援助热线 12356
          </a>
          <a className="rounded-full border border-hairline px-5 py-2.5 text-sm font-semibold text-ink" href="tel:120">
            急救 120
          </a>
          <a className="rounded-full border border-hairline px-5 py-2.5 text-sm font-semibold text-ink" href="tel:110">
            报警 110
          </a>
        </div>
      </section>

      <p className="mt-8 text-xs leading-6 text-ink-soft">
        以上信息用于自我了解和与专业人员沟通，不构成医疗建议。正式诊断与治疗请咨询具备资质的专业人员。
      </p>

      <ConfirmDialog
        confirmLabel="清除全部记录"
        description="正在进行的测评进度和所有已完成报告都会被删除，无法恢复。"
        onClose={() => setClearOpen(false)}
        onConfirm={() => {
          onClearAllData();
          setClearOpen(false);
        }}
        open={clearOpen}
        title="清除这台设备的全部记录？"
      />
    </section>
  );
}

function Principle({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-hairline/90 bg-cream p-5 sm:p-6">
      <span className="grid size-10 place-items-center rounded-2xl bg-sage text-forest">{icon}</span>
      <h2 className="mt-4 text-base font-semibold text-ink">{title}</h2>
      <p className="mt-2 text-sm leading-7 text-ink-soft">{text}</p>
    </div>
  );
}
