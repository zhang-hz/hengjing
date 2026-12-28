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
import { formatDate, formatDuration } from '../lib/format';
import { buildNarrative } from '../lib/narrative';
import { navigate } from '../lib/router';
import type { Assessment, ComputedResult, ResultRecord, Tone } from '../types';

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

function barColor(tone: Tone | undefined): 'default' | 'accent' | 'success' | 'warning' | 'danger' {
  switch (tone) {
    case 'sage':
      return 'success';
    case 'amber':
    case 'copper':
      return 'warning';
    case 'red':
      return 'danger';
    case 'neutral':
    default:
      return 'accent';
  }
}

export function PdqReport({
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
  const positiveScales = computed.subscales?.filter((scale) => scale.positive) ?? [];
  const validityFlagged = computed.validity?.some((item) => item.flagged) ?? false;
  const validity = computed.validity ?? [];
  const subscales = computed.subscales ?? [];
  const answeredItems = assessment.items.filter((item) => result.answers[item.id] !== undefined);

  async function copySummary() {
    const text = [
      `${assessment.name}｜${computed.verdict}`,
      `总分：${computed.score}/${computed.max}${assessment.scoreUnit}`,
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
          <p className="text-xs font-medium text-copper">完整筛查报告</p>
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

      <Card className="print-break-avoid mt-6">
        <Card.Header>
          <Card.Title>1. 先看作答效度</Card.Title>
          <Card.Description>
            效度指标用于提示作答是否可能失真；不能单独判定问卷无效，需要专业人员结合面谈核实。
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-5">
          {validity.map((item) => (
            <div className="grid gap-2" key={item.key}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-ink">{item.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-soft">
                    {item.score} / {item.max}
                  </span>
                  <Chip color={item.flagged ? 'warning' : 'default'} size="sm" variant="soft">
                    {item.flagged ? '需核对' : '未见明显提示'}
                  </Chip>
                </div>
              </div>
              <ProgressBar
                aria-label={`${item.label} ${item.score}/${item.max}`}
                color={item.flagged ? 'warning' : 'default'}
                maxValue={item.max}
                value={item.score}
              >
                <ProgressBar.Track>
                  <ProgressBar.Fill />
                </ProgressBar.Track>
              </ProgressBar>
              <p className="text-[11px] leading-5 text-ink-soft">{item.note}</p>
            </div>
          ))}
          {validityFlagged ? (
            <Alert status="warning">
              <Alert.Indicator>
                <CircleAlert className="size-5" />
              </Alert.Indicator>
              <Alert.Content>
                <Alert.Title>效度提示</Alert.Title>
                <Alert.Description>
                  本次效度指标有异常方向。请勿仅凭分量表分数下结论；建议由专业人员在面谈中核实作答的真实性和近期状态。
                </Alert.Description>
              </Alert.Content>
            </Alert>
          ) : null}
        </Card.Content>
      </Card>

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>2. 12 个分量表</Card.Title>
          <Card.Description>
            达到常用筛查界值表示“值得进一步评估”，不等于患病。每个分量表都按自己的条目数与界值计算。
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-4">
          {positiveScales.length > 0 ? (
            <p className="text-sm leading-7 text-ink">
              达到界值的分量表：{positiveScales.map((scale) => scale.label).join('、')}。
            </p>
          ) : (
            <p className="text-sm leading-7 text-ink">本次没有分量表达到常用筛查界值；这不能排除人格相关问题。</p>
          )}
          <div className="grid gap-4">
            {subscales.map((scale) => {
              const near = !scale.positive && scale.cutoff !== undefined && scale.score === scale.cutoff - 1;
              return (
                <div className="grid gap-2" key={scale.key}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">
                      {scale.label}
                      {scale.key === 'narcissistic' ? '（NPD 分量表）' : ''}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-ink-soft">
                        {scale.score} / {scale.max} · 界值 {scale.cutoff}
                      </span>
                      <Chip
                        color={scale.positive ? 'danger' : near ? 'warning' : 'default'}
                        size="sm"
                        variant="soft"
                      >
                        {scale.positive ? '达到界值' : near ? '接近界值' : '未达到'}
                      </Chip>
                    </div>
                  </div>
                  <ProgressBar
                    aria-label={`${scale.label} ${scale.score}/${scale.max}`}
                    color={barColor(scale.tone)}
                    maxValue={scale.max}
                    value={scale.score}
                  >
                    <ProgressBar.Track>
                      <ProgressBar.Fill />
                    </ProgressBar.Track>
                  </ProgressBar>
                </div>
              );
            })}
          </div>
        </Card.Content>
      </Card>

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>3. 总体分数（仅作参考）</Card.Title>
          <Card.Description>
            总分只反映总体人格特质负荷，不能替代分量表，也不能诊断任何一种人格障碍。
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-3">
          <div className="flex flex-wrap items-end gap-2">
            <span className="text-4xl font-semibold leading-none text-ink">{computed.score}</span>
            <span className="text-sm text-ink-soft">
              / {computed.max} {assessment.scoreUnit}
            </span>
          </div>
          <ProgressBar
            aria-label={`总体分数 ${computed.score}/${computed.max}`}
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
            <span>常用参考界值 ≥ {assessment.cutoff}</span>
          </div>
          <p className="text-xs leading-6 text-ink-soft">{computed.counted}</p>
        </Card.Content>
      </Card>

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
              查看本次作答（{answeredItems.length} / {assessment.items.length} 项）
              <Accordion.Indicator>
                <ChevronDown className="size-4" />
              </Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Heading>
          <Accordion.Panel>
            <Accordion.Body>
              <div className="grid gap-2">
                {answeredItems.map((item, index) => {
                  const value = result.answers[item.id];
                  const options = item.options ?? assessment.options;
                  const option = options.find((entry) => entry.value === value);
                  return (
                    <div
                      className="flex gap-3 border-b border-hairline/70 py-2 last:border-0"
                      key={item.id}
                    >
                      <span className="w-9 shrink-0 text-xs text-ink-soft">
                        {item.displayNumber ?? index + 1}.
                      </span>
                      <p className="flex-1 text-sm leading-6 text-ink-soft">{item.text}</p>
                      <span className="shrink-0 text-xs font-medium text-ink">
                        {option?.label ?? '—'}
                      </span>
                    </div>
                  );
                })}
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
