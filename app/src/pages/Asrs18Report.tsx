import { Accordion, Button, Card, Chip, ProgressBar } from '@heroui/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Copy,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { formatDate, formatDuration } from '../lib/format';
import { buildNarrative } from '../lib/narrative';
import { navigate } from '../lib/router';
import type { Assessment, ComputedResult, ResultRecord } from '../types';

const ACTION_LABEL: Record<ComputedResult['actionLevel'], string> = {
  routine: '可先观察',
  discuss: '值得与专业人员聊聊',
  evaluate: '建议进一步评估',
  urgent: '请优先寻求支持',
};

const ACTION_TONE: Record<ComputedResult['actionLevel'], 'default' | 'warning' | 'danger'> = {
  routine: 'default',
  discuss: 'warning',
  evaluate: 'warning',
  urgent: 'danger',
};

function symptomTone(score: number): 'success' | 'warning' | 'danger' {
  if (score >= 24) return 'danger';
  if (score >= 17) return 'warning';
  return 'success';
}

export function Asrs18Report({
  assessment,
  result,
  notify,
}: {
  assessment: Assessment;
  result: ResultRecord;
  notify: (message: string) => void;
}) {
  const computed = result.computed;
  const narrative = buildNarrative(assessment, computed);
  const inattention = computed.subscales?.find((item) => item.key === 'inattention');
  const hyperactive = computed.subscales?.find((item) => item.key === 'hyperactive');
  const answeredCount = assessment.items.filter((item) => result.answers[item.id] !== undefined).length;

  async function copySummary() {
    const text = [
      `${assessment.name}｜${computed.verdict}`,
      `6 项筛查：${computed.score}/6`,
      `A 部分（注意缺陷）：${inattention?.score ?? 0}/36；B 部分（多动/冲动）：${hyperactive?.score ?? 0}/36`,
      `日期：${formatDate(result.createdAt, true)}`,
      narrative.clinicianPrompt,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      notify('摘要已复制');
    } catch {
      notify('复制没有成功，可以手动选择文字');
    }
  }

  return (
    <div className="print-page">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Button onPress={() => navigate('/reports')} size="sm" variant="tertiary">
          <ArrowLeft className="size-4" />
          我的报告
        </Button>
        <div className="flex items-center gap-2">
          <Button onPress={copySummary} size="sm" variant="tertiary">
            <Copy className="size-4" />
            复制摘要
          </Button>
          <Button onPress={() => window.print()} size="sm" variant="secondary">
            <Printer className="size-4" />
            打印 / 保存 PDF
          </Button>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-copper">ASRS-v1.1 完整自评</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {assessment.name}
          </h1>
          <p className="mt-1.5 text-xs text-ink-soft">
            {assessment.code} · {formatDate(result.createdAt, true)} · 用时 {formatDuration(result.durationSec)}
          </p>
        </div>
        <Chip color={ACTION_TONE[computed.actionLevel]} size="md" variant="soft">
          {ACTION_LABEL[computed.actionLevel]}
        </Chip>
      </div>

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>6 项快速筛查</Card.Title>
          <Card.Description>
            这 6 个筛查条目嵌在 18 项清单中；≥4 项达到各自阈值时为筛查阳性。
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-3">
          <div className="flex flex-wrap items-end gap-2">
            <span className="text-4xl font-semibold leading-none text-ink">{computed.score}</span>
            <span className="text-sm text-ink-soft">/ 6 项</span>
          </div>
          <ProgressBar
            aria-label={`6 项筛查 ${computed.score}/6`}
            color={computed.positive ? 'danger' : 'accent'}
            maxValue={6}
            value={computed.score}
          >
            <ProgressBar.Track>
              <ProgressBar.Fill />
            </ProgressBar.Track>
          </ProgressBar>
          <p className="text-xs leading-6 text-ink-soft">{computed.verdict}。</p>
        </Card.Content>
      </Card>

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>两个症状群</Card.Title>
          <Card.Description>
            A/B 是两个症状群的分数，不是亚型诊断。18 项清单的临床参考区间为 0–16、17–23、≥24，本页只用于提示进一步评估。
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-5">
          {[inattention, hyperactive].filter(Boolean).map((scale) => (
            <div className="grid gap-2" key={scale!.key}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-ink">{scale!.label}</span>
                <span className="text-xs text-ink-soft">{scale!.score} / 36</span>
              </div>
              <ProgressBar
                aria-label={`${scale!.label} ${scale!.score}/36`}
                color={symptomTone(scale!.score)}
                maxValue={36}
                value={scale!.score}
              >
                <ProgressBar.Track>
                  <ProgressBar.Fill />
                </ProgressBar.Track>
              </ProgressBar>
            </div>
          ))}
          <p className="text-xs leading-6 text-ink-soft">
            注意缺陷和多动/冲动都是常见症状；即使一组分数较高，也不能据此判断亚型。诊断还需要童年早期起病、跨场景表现和功能损害。
          </p>
        </Card.Content>
      </Card>

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        <NarrativeCard title="这意味着" items={narrative.meaning} />
        <NarrativeCard title="它不能说明" items={narrative.limits} />
        <NarrativeCard title="下一步" items={narrative.nextSteps} />
      </div>

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>带去见医生</Card.Title>
        </Card.Header>
        <Card.Content className="grid gap-4">
          <p className="text-sm leading-7 text-ink">{narrative.clinicianPrompt}</p>
          <div className="flex flex-wrap gap-2">
            <Button onPress={copySummary} size="sm" variant="secondary">
              <Copy className="size-4" />
              复制摘要
            </Button>
            <Button onPress={() => navigate(`/test/${assessment.id}`)} size="sm" variant="tertiary">
              <RotateCcw className="size-4" />
              重新测评
            </Button>
            <Button onPress={() => navigate('/')} size="sm" variant="tertiary">
              查看量表目录
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </Card.Content>
      </Card>

      <Accordion className="no-print mt-5" variant="surface">
        <Accordion.Item>
          <Accordion.Heading>
            <Accordion.Trigger>
              查看本次作答（{answeredCount} / {assessment.items.length} 项）
              <Accordion.Indicator>
                <ChevronDown className="size-4" />
              </Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Heading>
          <Accordion.Panel>
            <Accordion.Body>
              <div className="grid gap-2">
                {assessment.items.map((item, index) => (
                  <div
                    className="flex gap-3 border-b border-hairline/70 py-2 last:border-0"
                    key={item.id}
                  >
                    <span className="w-8 shrink-0 text-xs text-ink-soft">{index + 1}.</span>
                    <p className="flex-1 text-sm leading-6 text-ink-soft">{item.text}</p>
                    <span className="shrink-0 text-xs font-medium text-ink">
                      {assessment.options.find((option) => option.value === result.answers[item.id])?.label ??
                        '—'}
                    </span>
                  </div>
                ))}
              </div>
            </Accordion.Body>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>

      <p className="mt-8 text-center text-[11px] leading-5 text-ink-soft">
        本报告根据你的自评生成，保存在此设备。它不是医疗诊断，也不能替代专业评估。如你正处于危机，请拨打 12356、120 或 110。
      </p>
    </div>
  );
}

function NarrativeCard({ title, items }: { title: string; items: string[] }) {
  return (
    <Card className="print-break-avoid">
      <Card.Header>
        <Card.Title>{title}</Card.Title>
      </Card.Header>
      <Card.Content>
        <ul className="grid gap-3">
          {items.map((item) => (
            <li className="flex gap-2.5 text-sm leading-7 text-ink-soft" key={item}>
              <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-copper" />
              {item}
            </li>
          ))}
        </ul>
      </Card.Content>
    </Card>
  );
}
