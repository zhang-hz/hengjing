import { Accordion, Button, Card, Chip, ProgressBar } from '@heroui/react';
import {
  ArrowLeft,
  ChevronDown,
  Copy,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { PSQI_COMPONENTS } from '../data/psqi';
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

function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function PsqiReport({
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
  const components = computed.subscales ?? [];
  const componentByKey = new Map(components.map((component) => [component.key, component]));
  const answers = result.answers;
  const bedMinutes = answers['psqi-1'];
  const wakeMinutes = answers['psqi-3'];
  const latencyMinutes = answers['psqi-2'];
  const sleepHours = answers['psqi-4'];
  let inBedHours: number | undefined;
  if (bedMinutes !== undefined && wakeMinutes !== undefined) {
    const diff = wakeMinutes - bedMinutes <= 0 ? wakeMinutes - bedMinutes + 1440 : wakeMinutes - bedMinutes;
    inBedHours = Math.round((diff / 60) * 10) / 10;
  }
  const efficiencyPercent =
    inBedHours && sleepHours !== undefined ? Math.round((sleepHours / inBedHours) * 1000) / 10 : undefined;
  const partnerLabel =
    assessment.items
      .find((item) => item.id === 'psqi-10')
      ?.options?.find((option) => option.value === answers['psqi-10'])?.label ?? '—';
  const answeredCount = assessment.items.filter((item) => answerText(assessment, result, item.id) !== '—').length;

  async function copySummary() {
    const text = [
      `${assessment.name}｜${computed.verdict}`,
      `PSQI 总分：${computed.score}/21`,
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
          <p className="text-xs font-medium text-copper">PSQI 完整自评</p>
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
          <Card.Title>PSQI 总分</Card.Title>
          <Card.Description>
            7 个成分各 0–3 分，相加为 0–21 分；总分 &gt;5 提示睡眠质量差。第 10 题不计分。
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-end gap-2">
              <span className="text-4xl font-semibold leading-none text-ink">{computed.score}</span>
              <span className="text-sm text-ink-soft">/ 21 分</span>
            </div>
            <Chip color={computed.positive ? 'warning' : 'default'} size="sm" variant="soft">
              {computed.band.label}
            </Chip>
          </div>
          <ProgressBar
            aria-label={`PSQI 总分 ${computed.score}/21`}
            color={computed.positive ? 'warning' : 'success'}
            maxValue={21}
            value={computed.score}
          >
            <ProgressBar.Track>
              <ProgressBar.Fill />
            </ProgressBar.Track>
          </ProgressBar>
        </Card.Content>
      </Card>

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>睡眠时间记录</Card.Title>
        </Card.Header>
        <Card.Content className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-ink-soft">上床 / 起床</p>
            <p className="mt-1 text-base font-semibold text-ink">
              {bedMinutes !== undefined ? formatMinutes(bedMinutes) : '—'} /{' '}
              {wakeMinutes !== undefined ? formatMinutes(wakeMinutes) : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-soft">入睡耗时 / 实际睡眠</p>
            <p className="mt-1 text-base font-semibold text-ink">
              {latencyMinutes !== undefined ? `${latencyMinutes} 分钟` : '—'} /{' '}
              {sleepHours !== undefined ? `${sleepHours} 小时` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-soft">在床时间 / 睡眠效率</p>
            <p className="mt-1 text-base font-semibold text-ink">
              {inBedHours !== undefined ? `${inBedHours} 小时` : '—'} /{' '}
              {efficiencyPercent !== undefined ? `${efficiencyPercent}%` : '—'}
            </p>
          </div>
          <div className="sm:col-span-3">
            <p className="text-xs text-ink-soft">同床 / 同室情况（不计分）</p>
            <p className="mt-1 text-sm text-ink">{partnerLabel}</p>
          </div>
        </Card.Content>
      </Card>

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>7 个睡眠成分</Card.Title>
          <Card.Description>每个成分 0–3 分，分数越高表示该方面的问题越多。</Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-5">
          {PSQI_COMPONENTS.map((definition) => {
            const component = componentByKey.get(definition.key);
            if (!component) return null;
            return (
              <div className="grid gap-2" key={definition.key}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-ink">{definition.label}</span>
                  <span className="text-xs text-ink-soft">{component.score} / 3</span>
                </div>
                <ProgressBar
                  aria-label={`${definition.label} ${component.score}/3`}
                  color={component.score === 3 ? 'danger' : component.score === 2 ? 'warning' : 'success'}
                  maxValue={3}
                  value={component.score}
                >
                  <ProgressBar.Track>
                    <ProgressBar.Fill />
                  </ProgressBar.Track>
                </ProgressBar>
                <p className="text-[11px] leading-5 text-ink-soft">{definition.description}</p>
              </div>
            );
          })}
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
                {assessment.items.map((item) => (
                  <div
                    className="flex gap-3 border-b border-hairline/70 py-2 last:border-0"
                    key={item.id}
                  >
                    <span className="w-10 shrink-0 text-xs text-ink-soft">
                      {item.displayNumber ?? ''}.
                    </span>
                    <p className="flex-1 text-sm leading-6 text-ink-soft">{item.text}</p>
                    <span className="shrink-0 text-right text-xs font-medium text-ink">
                      {answerText(assessment, result, item.id)}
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

function answerText(assessment: Assessment, result: ResultRecord, itemId: string): string {
  const item = assessment.items.find((entry) => entry.id === itemId);
  const value = result.answers[itemId];
  if (!item || value === undefined) return '—';
  if (item.input?.type === 'time') return formatMinutes(value);
  if (item.input?.type === 'number') return `${value}${item.input.unit ? ` ${item.input.unit}` : ''}`;

  const option = (item.options ?? assessment.options).find((entry) => entry.value === value);
  return option?.label ?? '—';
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
