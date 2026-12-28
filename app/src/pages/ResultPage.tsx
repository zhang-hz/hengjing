import { Accordion, Alert, Button, Card, Chip, ProgressBar } from '@heroui/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  CircleAlert,
  Copy,
  FileText,
  Phone,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { formatDate, formatDuration } from '../lib/format';
import { buildNarrative } from '../lib/narrative';
import { navigate } from '../lib/router';
import type { Assessment, ComputedResult, ResultRecord, Tone } from '../types';
import { Asrs18Report } from './Asrs18Report';
import { PdqReport } from './PdqReport';
import { Pid5Report } from './Pid5Report';
import { PsqiReport } from './PsqiReport';
import { Scl90Report } from './Scl90Report';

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

function barColor(tone: Tone): 'default' | 'accent' | 'success' | 'warning' | 'danger' {
  switch (tone) {
    case 'sage':
      return 'success';
    case 'amber':
    case 'copper':
      return 'warning';
    case 'red':
      return 'danger';
    default:
      return 'accent';
  }
}

export function ResultPage({
  assessment,
  result,
  notify,
}: {
  assessment: Assessment;
  result: ResultRecord;
  notify: (message: string) => void;
}) {
  if (assessment.scoring === 'pdq4') {
    return <PdqReport assessment={assessment} notify={notify} result={result} />;
  }
  if (assessment.scoring === 'pid5sf') {
    return <Pid5Report assessment={assessment} notify={notify} result={result} />;
  }
  if (assessment.scoring === 'asrs18') {
    return <Asrs18Report assessment={assessment} notify={notify} result={result} />;
  }
  if (assessment.scoring === 'scl90') {
    return <Scl90Report assessment={assessment} notify={notify} result={result} />;
  }
  if (assessment.scoring === 'psqi') {
    return <PsqiReport assessment={assessment} notify={notify} result={result} />;
  }

  const computed = result.computed;
  const narrative = buildNarrative(assessment, computed);
  const answeredItems = assessment.items.filter((item) => result.answers[item.id] !== undefined);
  const optionLabel = (itemId: string) => {
    const item = assessment.items.find((entry) => entry.id === itemId);
    const value = result.answers[itemId];
    return (item?.options ?? assessment.options).find((entry) => entry.value === value)?.label ?? '—';
  };

  async function copySummary() {
    const text = [
      `${assessment.name}｜${computed.verdict}`,
      `得分：${computed.score}/${computed.max}${assessment.scoreUnit}`,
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
          <p className="text-xs font-medium text-copper">筛查报告</p>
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
                <Phone className="size-3.5" />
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
        <Card.Content className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-xs font-medium text-ink-soft">本次判断</p>
            <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-ink">
              {narrative.headline}
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-soft">{computed.verdict}。</p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Chip color="default" size="sm" variant="soft">
                {assessment.roleLabel}
              </Chip>
              <Chip color="default" size="sm" variant="soft">
                {assessment.facts.timeframe}
              </Chip>
              <Chip color="default" size="sm" variant="soft">
                用时 {formatDuration(result.durationSec)}
              </Chip>
            </div>
            <p className="mt-5 border-t border-hairline pt-4 text-xs leading-6 text-ink-soft">
              筛查结果不是诊断。它只能提示哪些方面值得进一步了解；是否达到临床诊断标准，需要专业人员结合访谈、病史和功能损害判断。
            </p>
          </div>

          <div className="flex flex-col justify-center gap-3">
            <p className="text-xs font-medium text-ink-soft">{assessment.scoreLabel}</p>
            <div className="flex items-end gap-2">
              <span className="text-5xl font-semibold leading-none tracking-tight text-ink">
                {computed.score}
              </span>
              <span className="mb-1 text-sm text-ink-soft">
                / {computed.max} {assessment.scoreUnit}
              </span>
            </div>
            <ProgressBar
              aria-label={`${assessment.scoreLabel} ${computed.score}/${computed.max}`}
              color={barColor(computed.band.tone)}
              maxValue={computed.max}
              value={computed.score}
            >
              <ProgressBar.Track>
                <ProgressBar.Fill />
              </ProgressBar.Track>
            </ProgressBar>
            <div className="flex items-center justify-between gap-2 text-xs text-ink-soft">
              <span>{computed.band.label}</span>
              <span>常用界值 {computed.cutoff}</span>
            </div>
            <div className="flex items-start gap-2 text-xs leading-6 text-ink-soft">
              <FileText className="mt-1 size-3.5 shrink-0 text-forest" />
              <span>{computed.counted}</span>
            </div>
          </div>
        </Card.Content>
      </Card>

      {computed.conditions?.length ? (
        <Card className="print-break-avoid mt-5">
          <Card.Header>
            <Card.Title>判断条件</Card.Title>
          </Card.Header>
          <Card.Content className="grid gap-3">
            {computed.conditions.map((condition) => (
              <div className="flex flex-wrap items-center justify-between gap-2" key={condition.label}>
                <span className="text-sm text-ink">{condition.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-soft">{condition.detail}</span>
                  <Chip color={condition.met ? 'success' : 'default'} size="sm" variant="soft">
                    {condition.met ? '满足' : '未满足'}
                  </Chip>
                </div>
              </div>
            ))}
          </Card.Content>
        </Card>
      ) : null}

      {computed.clusters?.length ? (
        <Card className="print-break-avoid mt-5">
          <Card.Header>
            <Card.Title>症状群分数</Card.Title>
          </Card.Header>
          <Card.Content className="grid gap-5">
            {computed.clusters.map((cluster) => (
              <div className="grid gap-2" key={cluster.key}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-ink">{cluster.label}</span>
                  <span className="text-xs text-ink-soft">
                    {cluster.score} / {cluster.max}
                  </span>
                </div>
                <ProgressBar
                  aria-label={`${cluster.label} ${cluster.score}/${cluster.max}`}
                  color="accent"
                  maxValue={cluster.max}
                  value={cluster.score}
                >
                  <ProgressBar.Track>
                    <ProgressBar.Fill />
                  </ProgressBar.Track>
                </ProgressBar>
              </div>
            ))}
          </Card.Content>
        </Card>
      ) : null}

      {assessment.id === 'npd' ? <NpdDimensions assessment={assessment} answers={result.answers} /> : null}

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        <NarrativeCard items={narrative.meaning} title="这意味着" />
        <NarrativeCard items={narrative.limits} title="它不能说明" />
        <NarrativeCard items={narrative.nextSteps} title="下一步" />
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
              查看本次作答（{answeredItems.length} / {assessment.items.length} 题）
              <Accordion.Indicator>
                <ChevronDown className="size-4" />
              </Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Heading>
          <Accordion.Panel>
            <Accordion.Body>
              <div className="grid gap-2">
                {answeredItems.map((item, index) => (
                  <div
                    className="flex gap-3 border-b border-hairline/70 py-2 last:border-0"
                    key={item.id}
                  >
                    <span className="w-8 shrink-0 text-xs text-ink-soft">{index + 1}.</span>
                    <p className="flex-1 text-sm leading-6 text-ink-soft">{item.text}</p>
                    <span className="shrink-0 text-xs font-medium text-ink">
                      {optionLabel(item.id)}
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

function NpdDimensions({
  assessment,
  answers,
}: {
  assessment: Assessment;
  answers: Record<string, number>;
}) {
  const items = assessment.items.filter((item) => item.criterion);
  return (
    <Card className="print-break-avoid mt-5">
      <Card.Header>
        <Card.Title>本次勾选的自恋维度</Card.Title>
      </Card.Header>
      <Card.Content className="grid gap-3">
        {items.map((item) => {
          const selected = answers[item.id] === 1;
          return (
            <div className="flex flex-wrap items-center justify-between gap-2" key={item.id}>
              <span className="text-sm text-ink">{item.criterion}</span>
              <Chip color={selected ? 'accent' : 'default'} size="sm" variant="soft">
                {selected ? '已勾选' : '未勾选'}
              </Chip>
            </div>
          );
        })}
        <p className="text-xs leading-6 text-ink-soft">
          以上只是本次条目的勾选情况，不是九个诊断标准，也不能替代临床访谈。
        </p>
      </Card.Content>
    </Card>
  );
}
