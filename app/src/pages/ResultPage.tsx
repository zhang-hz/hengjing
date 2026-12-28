import { Alert, Button, Chip } from '@heroui/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  ClipboardList,
  Copy,
  FileText,
  Phone,
  Printer,
  RotateCcw,
  X,
} from 'lucide-react';
import { AssessmentIcon } from '../components/Icon';
import { ScoreBar } from '../components/ScoreBar';
import { formatDate, formatDuration } from '../lib/format';
import { buildNarrative } from '../lib/narrative';
import { navigate } from '../lib/router';
import type { Assessment, ComputedResult, ResultRecord } from '../types';
import { Asrs18Report } from './Asrs18Report';
import { Pid5Report } from './Pid5Report';
import { PdqReport } from './PdqReport';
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
  const optionsById = new Map(
    [...assessment.items.map((item) => [item.id, item.options ?? assessment.options] as const)],
  );
  const answeredItems = assessment.items.filter((item) => result.answers[item.id] !== undefined);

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
    <div className="print-page report-surface">
      <div className="mx-auto max-w-[1080px] px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <button
            className="inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-ink"
            onClick={() => navigate('/reports')}
            type="button"
          >
            <ArrowLeft className="size-4" />
            我的报告
          </button>
          <div className="flex items-center gap-2">
            <Button
              className="rounded-full text-ink-soft"
              onPress={copySummary}
              size="sm"
              variant="tertiary"
            >
              <Copy className="size-4" />
              复制摘要
            </Button>
            <Button
              className="rounded-full"
              onPress={() => window.print()}
              size="sm"
              variant="secondary"
            >
              <Printer className="size-4" />
              打印 / 保存 PDF
            </Button>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2 text-copper">
              <span className="size-1.5 rounded-full bg-copper" />
              筛查报告
            </p>
            <div className="mt-4 flex items-center gap-3">
              <span
                className="grid size-10 place-items-center rounded-2xl"
                style={{ backgroundColor: `${assessment.accent}12`, color: assessment.accent }}
              >
                <AssessmentIcon className="size-5" name={assessment.icon} />
              </span>
              <div>
                <h1 className="text-balance font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl">
                  {assessment.name}
                </h1>
                <p className="mt-1.5 text-xs text-ink-soft">
                  {assessment.code} · {formatDate(result.createdAt, true)}
                </p>
              </div>
            </div>
          </div>
          <Chip color={ACTION_TONE[computed.actionLevel]} size="md" variant="soft">
            {ACTION_LABEL[computed.actionLevel]}
          </Chip>
        </div>

        {computed.safety ? (
          <Alert className="print-break-avoid mt-8" status={computed.safety.level === 'urgent' ? 'danger' : 'warning'}>
            <Alert.Indicator>
              <CircleAlert className="size-5" />
            </Alert.Indicator>
            <Alert.Content>
              <Alert.Title>{computed.safety.title}</Alert.Title>
              <Alert.Description>{computed.safety.message}</Alert.Description>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  className="inline-flex items-center gap-2 rounded-full bg-danger px-4 py-2 text-xs font-semibold text-danger-foreground transition-transform hover:-translate-y-0.5"
                  href="tel:12356"
                >
                  <Phone className="size-3.5" />
                  拨打 12356
                </a>
                <a
                  className="inline-flex items-center gap-2 rounded-full border border-danger/25 px-4 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger/5"
                  href="tel:120"
                >
                  拨打 120
                </a>
                <a
                  className="inline-flex items-center gap-2 rounded-full border border-danger/25 px-4 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger/5"
                  href="tel:110"
                >
                  拨打 110
                </a>
              </div>
            </Alert.Content>
          </Alert>
        ) : null}

        <section className="print-break-avoid mt-7 overflow-hidden rounded-[2rem] border border-hairline/90 bg-cream shadow-card">
          <div className="h-1.5 w-full" style={{ backgroundColor: assessment.accent }} />
          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
            <div>
              <p className="eyebrow text-ink-soft">本次判断</p>
              <h2 className="mt-4 text-balance font-serif text-[2.35rem] font-semibold leading-[1.2] tracking-tight text-ink">
                {narrative.headline}
              </h2>
              <p className="mt-4 text-sm leading-7 text-ink-soft">{computed.verdict}。</p>
              <div className="mt-6 flex flex-wrap items-center gap-2">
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
              <p className="mt-6 border-t border-hairline pt-4 text-xs leading-6 text-ink-soft">
                筛查结果不是诊断。它只能提示哪些方面值得进一步了解；是否达到临床诊断标准，需要专业人员结合访谈、病史和功能损害判断。
              </p>
            </div>

            <div className="flex flex-col justify-center rounded-[1.5rem] bg-paper p-5 sm:p-6">
              <p className="text-xs font-medium text-ink-soft">{assessment.scoreLabel}</p>
              <div className="mt-1 flex items-end gap-2">
                <span className="font-display text-[4.5rem] leading-[0.85] tracking-tight text-ink sm:text-[5.25rem]">
                  {computed.score}
                </span>
                <span className="mb-2 text-sm text-ink-soft">
                  / {computed.max} {assessment.scoreUnit}
                </span>
              </div>
              <div className="mt-7">
                <ScoreBar assessment={assessment} result={computed} />
              </div>
              <div className="mt-5 flex items-start gap-2 text-xs leading-6 text-ink-soft">
                <FileText className="mt-1 size-3.5 shrink-0 text-forest" />
                <span>{computed.counted}</span>
              </div>
            </div>
          </div>
        </section>

        {computed.conditions?.length ? (
          <section className="print-break-avoid mt-5 rounded-[1.75rem] border border-hairline/90 bg-cream p-6 sm:p-8">
            <p className="eyebrow text-ink-soft">判断条件</p>
            <div className="mt-5 grid gap-3">
              {computed.conditions.map((condition) => (
                <div
                  className="flex items-center justify-between gap-4 rounded-2xl bg-paper px-4 py-3.5"
                  key={condition.label}
                >
                  <span className="flex items-center gap-3 text-sm text-ink">
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-full ${
                        condition.met ? 'bg-forest text-white' : 'bg-paper-deep text-ink-soft'
                      }`}
                    >
                      {condition.met ? <Check className="size-3" strokeWidth={3} /> : <X className="size-3" />}
                    </span>
                    {condition.label}
                  </span>
                  <span className="text-sm font-semibold text-ink-soft">{condition.detail}</span>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {computed.clusters?.length ? (
          <section className="print-break-avoid mt-5 rounded-[1.75rem] border border-hairline/90 bg-cream p-6 sm:p-8">
            <p className="eyebrow text-ink-soft">症状群分数</p>
            <div className="mt-5 grid gap-5">
              {computed.clusters.map((cluster) => (
                <div key={cluster.key}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">{cluster.label}</span>
                    <span className="text-xs text-ink-soft">
                      {cluster.score} / {cluster.max}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-deep">
                    <div
                      className="h-full rounded-full bg-copper/70"
                      style={{ width: `${cluster.max ? (cluster.score / cluster.max) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {assessment.id === 'npd' ? <NpdDimensions assessment={assessment} answers={result.answers} /> : null}

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <NarrativeCard eyebrow="这意味着" items={narrative.meaning} />
          <NarrativeCard eyebrow="它不能说明" items={narrative.limits} />
          <NarrativeCard eyebrow="下一步" items={narrative.nextSteps} />
        </div>

        <section className="print-break-avoid mt-5 rounded-[1.75rem] border border-ink/10 bg-pine p-6 text-cream sm:p-8">
          <p className="eyebrow text-copper-soft">带去见医生</p>
          <p className="mt-4 max-w-3xl text-base leading-8 text-cream/85">
            {narrative.clinicianPrompt}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              className="rounded-full bg-cream text-ink"
              onPress={copySummary}
              size="sm"
            >
              <Copy className="size-4" />
              复制摘要
            </Button>
            {assessment.postResultLink ? (
              <Button
                className="rounded-full"
                onPress={() => navigate(assessment.postResultLink!.to)}
                size="sm"
                variant="secondary"
              >
                {assessment.postResultLink.label}
                <ArrowRight className="size-4" />
              </Button>
            ) : null}
          </div>
        </section>

        <section className="print-break-avoid mt-5 rounded-[1.75rem] border border-hairline/90 bg-cream p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow text-ink-soft">还有一件事</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">如果这次结果让你不安</h2>
            </div>
            <Button
              className="rounded-full text-ink-soft"
              onPress={() => navigate(`/test/${assessment.id}`)}
              size="sm"
              variant="tertiary"
            >
              <RotateCcw className="size-4" />
              重新测评
            </Button>
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-ink-soft">
            分数只是一个切面。如果这些描述不符合你的真实体验，或者你只是最近压力很大，不必用它给自己下定义。最值得相信的，是你在生活里的持续感受，以及专业人士面对面的判断。
          </p>
        </section>

        <details className="no-print mt-5 rounded-[1.5rem] border border-hairline/90 bg-cream">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-sm font-medium text-ink-soft transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
            <ClipboardList className="size-4" />
            查看本次作答
            <span className="ml-auto text-xs font-normal text-ink-soft">
              {answeredItems.length} / {assessment.items.length} 题
            </span>
          </summary>
          <div className="border-t border-hairline px-5 pb-5 pt-2">
            {answeredItems.map((item, index) => {
              const answer = result.answers[item.id];
              const options = optionsById.get(item.id) ?? assessment.options;
              const option = options.find((entry) => entry.value === answer);
              return (
                <div className="flex gap-3 border-b border-hairline/70 py-3 last:border-0" key={item.id}>
                  <span className="w-6 shrink-0 text-xs text-ink-soft">{index + 1}.</span>
                  <p className="flex-1 text-sm leading-6 text-ink-soft">{item.text}</p>
                  <span className="shrink-0 text-right text-xs font-medium text-ink">{option?.label ?? '—'}</span>
                </div>
              );
            })}
          </div>
        </details>

        <p className="mt-8 text-center text-[11px] leading-5 text-ink-soft">
          本报告根据你的自评生成，保存在此设备。它不是医疗诊断，也不能替代专业评估。如你正处于危机，请拨打 12356、120 或 110。
        </p>
      </div>
    </div>
  );
}

function NarrativeCard({ eyebrow, items }: { eyebrow: string; items: string[] }) {
  return (
    <section className="print-break-avoid rounded-[1.75rem] border border-hairline/90 bg-cream p-5 sm:p-6">
      <p className="eyebrow text-ink-soft">{eyebrow}</p>
      <ul className="mt-4 grid gap-3">
        {items.map((item) => (
          <li className="flex gap-2.5 text-sm leading-7 text-ink-soft" key={item}>
            <span className="mt-[8px] size-1.5 shrink-0 rounded-full bg-copper" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function NpdDimensions({
  assessment,
  answers,
}: {
  assessment: Assessment;
  answers: Record<string, number>;
}) {
  const flagged = assessment.items.filter((item) => item.criterion && answers[item.id] === 1);
  return (
    <section className="print-break-avoid mt-5 rounded-[1.75rem] border border-hairline/90 bg-cream p-6 sm:p-8">
      <p className="eyebrow text-ink-soft">本次勾选的自恋维度</p>
      <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
        {flagged.length > 0 ? `${flagged.length} 个方面被勾选` : '没有勾选这些方面'}
      </h2>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {assessment.items.map((item) => {
          const selected = answers[item.id] === 1;
          return (
            <div
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm ${
                selected ? 'bg-sage/55 text-ink' : 'bg-paper/60 text-ink-soft'
              }`}
              key={item.id}
            >
              <span
                className={`grid size-4 shrink-0 place-items-center rounded-full ${
                  selected ? 'bg-forest text-white' : 'bg-paper-deep text-ink-soft'
                }`}
              >
                {selected ? <Check className="size-2.5" strokeWidth={3} /> : null}
              </span>
              {item.criterion}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs leading-6 text-ink-soft">
        以上只是本次条目的勾选情况，不是九个诊断标准，也不能替代临床访谈。
      </p>
    </section>
  );
}
