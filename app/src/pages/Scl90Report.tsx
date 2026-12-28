import { Accordion, Alert, Button, Card, Chip, ProgressBar } from '@heroui/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  CircleAlert,
  Copy,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { SCL90_FACTORS } from '../data/scl90';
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

export function Scl90Report({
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
  const factors = computed.subscales ?? [];
  const factorByKey = new Map(factors.map((factor) => [factor.key, factor]));
  const positiveItems = assessment.items.filter((item) => (result.answers[item.id] ?? 1) >= 2).length;
  const negativeItems = assessment.items.filter((item) => (result.answers[item.id] ?? 1) === 1).length;
  const totalMean = (computed.score / 90).toFixed(2);
  const positiveSymptomMean =
    positiveItems > 0 ? ((computed.score - negativeItems) / positiveItems).toFixed(2) : '—';
  const answeredCount = assessment.items.filter((item) => result.answers[item.id] !== undefined).length;

  async function copySummary() {
    const text = [
      `${assessment.name}｜${computed.verdict}`,
      `总分：${computed.score}/450；阳性项目数：${positiveItems}`,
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
          <p className="text-xs font-medium text-copper">SCL-90 完整自评</p>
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

      {computed.safety ? (
        <Alert className="print-break-avoid mt-5" status={computed.safety.level === 'urgent' ? 'danger' : 'warning'}>
          <Alert.Indicator>
            <CircleAlert className="size-5" />
          </Alert.Indicator>
          <Alert.Content>
            <Alert.Title>{computed.safety.title}</Alert.Title>
            <Alert.Description>{computed.safety.message}</Alert.Description>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onPress={() => { window.location.href = 'tel:12356'; }} size="sm" variant="danger">
                拨打 12356
              </Button>
              <Button onPress={() => { window.location.href = 'tel:120'; }} size="sm" variant="secondary">
                拨打 120
              </Button>
              <Button onPress={() => { window.location.href = 'tel:110'; }} size="sm" variant="secondary">
                拨打 110
              </Button>
            </div>
          </Alert.Content>
        </Alert>
      ) : null}

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>常用筛查指标</Card.Title>
          <Card.Description>
            中国常模常用筛查标准：总分 &gt;160，或阳性项目数 &gt;43，或任一因子均分 &gt;2；满足任一项即提示进一步评估。
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-end gap-2">
              <span className="text-4xl font-semibold leading-none text-ink">{computed.score}</span>
              <span className="text-sm text-ink-soft">/ 450 分</span>
            </div>
            <Chip color={computed.positive ? 'warning' : 'default'} size="sm" variant="soft">
              {computed.positive ? '达到常用筛查标准' : '未达到常用筛查标准'}
            </Chip>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-xs text-ink-soft">总均分</p>
              <p className="mt-1 text-lg font-semibold text-ink">{totalMean}</p>
            </div>
            <div>
              <p className="text-xs text-ink-soft">阳性项目 / 阴性项目</p>
              <p className="mt-1 text-lg font-semibold text-ink">
                {positiveItems} / {negativeItems}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-soft">阳性症状均分</p>
              <p className="mt-1 text-lg font-semibold text-ink">{positiveSymptomMean}</p>
            </div>
          </div>
          <div className="grid gap-2">
            {(computed.conditions ?? []).map((condition) => (
              <div className="flex flex-wrap items-center justify-between gap-2" key={condition.label}>
                <span className="flex items-center gap-2 text-sm text-ink">
                  <Chip
                    color={condition.met ? 'warning' : 'default'}
                    size="sm"
                    variant="soft"
                  >
                    {condition.met ? '满足' : '未满足'}
                  </Chip>
                  {condition.label}
                </span>
                <span className="text-xs text-ink-soft">{condition.detail}</span>
              </div>
            ))}
          </div>
        </Card.Content>
      </Card>

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>9 个症状维度</Card.Title>
          <Card.Description>
            因子分为该维度条目的均分（1–5）。不同版本的因子划分略有差异；本实现采用常见中文版 9 因子归属。
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-5">
          {SCL90_FACTORS.map((definition) => {
            const factor = factorByKey.get(definition.key);
            if (!factor) return null;
            return (
              <div className="grid gap-2" key={definition.key}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-ink">{definition.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-ink-soft">
                      均分 {factor.score} / 5
                    </span>
                    <Chip
                      color={factor.positive ? 'warning' : 'default'}
                      size="sm"
                      variant="soft"
                    >
                      {factor.positive ? '高于 2 分' : '不超过 2 分'}
                    </Chip>
                  </div>
                </div>
                <ProgressBar
                  aria-label={`${definition.label} ${factor.score}/5`}
                  color={factor.positive ? 'warning' : 'success'}
                  maxValue={5}
                  value={factor.score}
                >
                  <ProgressBar.Track>
                    <ProgressBar.Fill />
                  </ProgressBar.Track>
                </ProgressBar>
                <p className="text-[11px] leading-5 text-ink-soft">{definition.description}</p>
              </div>
            );
          })}
          <p className="text-xs leading-6 text-ink-soft">
            另有 7 个附加条目（睡眠、饮食等）计入总分，不进入上述 9 个因子。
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
            {assessment.postResultLink ? (
              <Button
                onPress={() => navigate(assessment.postResultLink!.to)}
                size="sm"
                variant="tertiary"
              >
                {assessment.postResultLink.label}
                <ArrowRight className="size-4" />
              </Button>
            ) : null}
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
