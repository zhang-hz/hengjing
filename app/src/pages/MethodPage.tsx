import { useState } from 'react';
import { Accordion, Button, Card, Chip, Table } from '@heroui/react';
import { ArrowUpRight, ChevronDown, LockKeyhole, ShieldCheck } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ASSESSMENTS } from '../data/assessments';
import { navigate } from '../lib/router';

export function MethodPage({ onClearAllData }: { onClearAllData: () => void }) {
  const [clearOpen, setClearOpen] = useState(false);

  return (
    <section className="pb-4 pt-1">
      <div className="max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">方法与边界</h1>
        <p className="mt-2 text-sm leading-7 text-ink-soft">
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
          text="进度和报告保存在这台设备。交卷时答案只用于当次计分，服务器不留存答案。共用设备时请及时清理。"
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
            <p className="text-xs font-medium text-ink-soft">当前工具</p>
            <h2 className="mt-2 text-lg font-semibold text-ink">工具与判读方式</h2>
          </div>
          <Button
            onPress={() => navigate('/npd-tools')}
            size="sm"
            variant="tertiary"
          >
            NPD 评估工具全景
            <ArrowUpRight className="size-4" />
          </Button>
        </div>

        <div className="mt-6">
          <Table>
            <Table.ScrollContainer>
              <Table.Content aria-label="当前测评工具" className="min-w-[760px]">
                <Table.Header>
                  <Table.Column isRowHeader>工具</Table.Column>
                  <Table.Column>作用</Table.Column>
                  <Table.Column>定位</Table.Column>
                  <Table.Column>判断依据</Table.Column>
                </Table.Header>
                <Table.Body>
                  {ASSESSMENTS.map((assessment) => (
                    <Table.Row id={assessment.id} key={assessment.id}>
                      <Table.Cell>
                        <p className="font-medium text-ink">{assessment.name}</p>
                        <p className="mt-0.5 text-[11px] text-ink-soft">{assessment.code}</p>
                      </Table.Cell>
                      <Table.Cell>{assessment.cardDescription}</Table.Cell>
                      <Table.Cell>
                        <Chip color="default" size="sm" variant="soft">
                          {assessment.roleLabel}
                        </Chip>
                      </Table.Cell>
                      <Table.Cell>{assessment.facts.threshold}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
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
                  答题进度和已完成报告只保存在这台设备。交卷时，答案会发送到计分服务完成这一次计算，不会保存在服务器或写入日志。清除记录后不能恢复；它们不是医疗档案，也不会因为换一台设备而同步。
                </p>
                <div className="mt-4">
                  <Button
                    onPress={() => setClearOpen(true)}
                    size="sm"
                    variant="danger"
                  >
                    清除这台设备的全部记录
                  </Button>
                </div>
              </Accordion.Body>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </section>

      <Card className="mt-10">
        <Card.Header>
          <Card.Title>如果现在很难受</Card.Title>
          <Card.Description>
            不要等到做完测评。找一个可信任的人陪着你，拨打下面的电话，或前往最近的医院急诊。
          </Card.Description>
        </Card.Header>
        <Card.Footer className="flex flex-wrap gap-2">
          <Button onPress={() => { window.location.href = 'tel:12356'; }} size="sm">
            全国心理援助热线 12356
          </Button>
          <Button onPress={() => { window.location.href = 'tel:120'; }} size="sm" variant="secondary">
            急救 120
          </Button>
          <Button onPress={() => { window.location.href = 'tel:110'; }} size="sm" variant="secondary">
            报警 110
          </Button>
        </Card.Footer>
      </Card>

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
    <Card>
      <Card.Header>
        <span className="text-forest">{icon}</span>
        <Card.Title>{title}</Card.Title>
        <Card.Description>{text}</Card.Description>
      </Card.Header>
    </Card>
  );
}
