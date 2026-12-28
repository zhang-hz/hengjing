import { Accordion, Alert, Button, Card, Chip, ProgressBar, Table } from '@heroui/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  CircleAlert,
  Copy,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { PID5_DOMAINS, PID5_FACETS } from '../data/pid5sf';
import { formatDate, formatDuration } from '../lib/format';
import { buildNarrative } from '../lib/narrative';
import { navigate } from '../lib/router';
import type { Assessment, ResultRecord } from '../types';

export function Pid5Report({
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
  const domains = computed.subscales ?? [];
  const facets = computed.facets ?? [];
  const domainByKey = new Map(domains.map((domain) => [domain.key, domain]));
  const facetByKey = new Map(facets.map((facet) => [facet.key, facet]));
  const answeredCount = assessment.items.filter((item) => result.answers[item.id] !== undefined).length;

  async function copySummary() {
    const text = [
      `${assessment.name}｜维度结果`,
      `整体平均分：${computed.score}/3`,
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
          <p className="text-xs font-medium text-copper">人格特质维度报告</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {assessment.name}
          </h1>
          <p className="mt-1.5 text-xs text-ink-soft">
            {assessment.code} · {formatDate(result.createdAt, true)} · 用时 {formatDuration(result.durationSec)}
          </p>
        </div>
        <Chip color="default" size="md" variant="soft">
          维度结果 · 不作诊断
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
          <Card.Title>5 个领域</Card.Title>
          <Card.Description>
            领域分为其 3 个核心 facet 的均分。其余 10 个 facet 单独报告，不并入领域分。0–3 分，不设诊断界值。
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {PID5_DOMAINS.map((definition) => {
            const domain = domainByKey.get(definition.key);
            if (!domain) return null;
            return (
              <div className="grid gap-3" key={definition.key}>
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-ink">{definition.label}</p>
                    <p className="mt-1 text-[11px] leading-5 text-ink-soft">{definition.description}</p>
                  </div>
                  <span className="text-lg font-semibold text-ink">{domain.score}</span>
                </div>
                <ProgressBar
                  aria-label={`${definition.label} ${domain.score}/3`}
                  color="accent"
                  maxValue={3}
                  value={domain.score}
                >
                  <ProgressBar.Track>
                    <ProgressBar.Fill />
                  </ProgressBar.Track>
                </ProgressBar>
                <div className="flex flex-wrap gap-1">
                  {definition.facets.map((key) => {
                    const facet = facetByKey.get(key);
                    return (
                      <Chip color="default" key={key} size="sm" variant="soft">
                        {facet?.label}{facet ? ` ${facet.score}` : ''}
                      </Chip>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </Card.Content>
      </Card>

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>25 个具体特质（facet）</Card.Title>
          <Card.Description>
            每个 facet 为 4 个条目的均分（0–3）。分数越高，表示该特质在当前自评中越突出；没有诊断界值。
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <Table>
            <Table.ScrollContainer>
              <Table.Content aria-label="PID-5-SF 25 个具体特质" className="min-w-[760px]">
                <Table.Header>
                  <Table.Column isRowHeader>具体特质</Table.Column>
                  <Table.Column>均分</Table.Column>
                  <Table.Column>含义</Table.Column>
                </Table.Header>
                <Table.Body>
                  {PID5_FACETS.map((definition) => {
                    const facet = facetByKey.get(definition.key);
                    if (!facet) return null;
                    return (
                      <Table.Row id={definition.key} key={definition.key}>
                        <Table.Cell>
                          <span className="font-medium text-ink">{definition.label}</span>
                        </Table.Cell>
                        <Table.Cell>
                          <span className="font-medium text-ink">{facet.score}</span>
                          <span className="text-xs text-ink-soft"> / 3</span>
                        </Table.Cell>
                        <Table.Cell>
                          <span className="text-xs leading-5 text-ink-soft">{definition.description}</span>
                        </Table.Cell>
                      </Table.Row>
                    );
                  })}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </Card.Content>
      </Card>

      <Card className="print-break-avoid mt-5">
        <Card.Header>
          <Card.Title>整体平均分（只作总览）</Card.Title>
        </Card.Header>
        <Card.Content className="grid gap-3">
          <div className="flex flex-wrap items-end gap-2">
            <span className="text-3xl font-semibold leading-none text-ink">{computed.score}</span>
            <span className="text-sm text-ink-soft">/ 3</span>
          </div>
          <p className="text-xs leading-6 text-ink-soft">{computed.counted}</p>
          <p className="text-xs leading-6 text-ink-soft">
            这个总分只是所有条目的平均，不代表严重程度，也没有诊断意义；请优先看上面的领域和 facet 分布。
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
