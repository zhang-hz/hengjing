import { Button, Chip, ProgressBar } from '@heroui/react';
import { ArrowRight, FileText, Play } from 'lucide-react';
import { AssessmentIcon } from '../components/Icon';
import { ASSESSMENTS, ASSESSMENT_BY_ID } from '../data/assessments';
import { navigate } from '../lib/router';
import type { Assessment, ProgressMap, ProgressState, ResultRecord } from '../types';

export function HomePage({
  latestProgress,
  progressMap,
  results,
}: {
  latestProgress?: ProgressState;
  progressMap: ProgressMap;
  results: ResultRecord[];
}) {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-ink-soft">工作台</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
            测评中心
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">选择一项测评开始，或继续未完成的记录。</p>
        </div>
        <Button
          className="rounded-xl"
          onPress={() =>
            document.getElementById('assessments')?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            })
          }
          size="md"
        >
          <Play className="size-4" />
          开始新测评
        </Button>
      </div>

      {latestProgress ? (
        <ContinuePanel progress={latestProgress} />
      ) : null}

      <section className="mt-6 scroll-mt-24" id="assessments">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-ink">测评目录</h2>
          <span className="text-xs text-ink-soft">{ASSESSMENTS.length} 项</span>
        </div>

        <div className="mt-3 overflow-hidden rounded-2xl border border-hairline bg-surface shadow-card">
          <div className="hidden grid-cols-[minmax(250px,1.7fr)_minmax(86px,.6fr)_minmax(120px,.8fr)_minmax(90px,.6fr)_minmax(160px,1fr)_88px] items-center gap-4 border-b border-hairline bg-background/60 px-4 py-2.5 text-[11px] font-medium text-ink-soft lg:grid">
            <span>测评</span>
            <span>类别</span>
            <span>题量 / 用时</span>
            <span>定位</span>
            <span>状态</span>
            <span className="text-right">操作</span>
          </div>
          {ASSESSMENTS.map((assessment) => (
            <AssessmentRow
              assessment={assessment}
              key={assessment.id}
              latestResult={results.find((result) => result.testId === assessment.id)}
              progress={progressMap[assessment.id]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function ContinuePanel({ progress }: { progress: ProgressState }) {
  const assessment = ASSESSMENT_BY_ID[progress.testId];
  const total = assessment.items.length;
  const answered = assessment.items.filter((item) => progress.answers[item.id] !== undefined).length;
  return (
    <section className="mt-4 flex flex-col gap-4 rounded-2xl border border-hairline bg-surface p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-copper">继续上次</p>
        <h2 className="mt-1 truncate text-base font-semibold text-ink">{assessment.name}</h2>
        <p className="mt-1 text-xs text-ink-soft">
          已答 {answered} / {total} 题
        </p>
      </div>
      <div className="flex items-center gap-3 sm:justify-end">
        <div className="w-32 shrink-0">
          <ProgressBar aria-label="已完成进度" value={total ? (answered / total) * 100 : 0}>
            <ProgressBar.Track>
              <ProgressBar.Fill />
            </ProgressBar.Track>
          </ProgressBar>
        </div>
        <Button
          className="rounded-xl"
          onPress={() => navigate(`/test/${assessment.id}`)}
          size="sm"
        >
          继续作答
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </section>
  );
}

function AssessmentRow({
  assessment,
  progress,
  latestResult,
}: {
  assessment: Assessment;
  progress?: ProgressState;
  latestResult?: ResultRecord;
}) {
  const total = assessment.items.length;
  const answered = assessment.items.filter((item) => progress?.answers[item.id] !== undefined).length;
  const hasProgress = Boolean(progress);
  const actionLabel = hasProgress ? '继续' : latestResult ? '再测' : '开始';

  return (
    <div className="border-b border-hairline/80 last:border-b-0">
      <div className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-background/40 lg:grid lg:grid-cols-[minmax(250px,1.7fr)_minmax(86px,.6fr)_minmax(120px,.8fr)_minmax(90px,.6fr)_minmax(160px,1fr)_88px] lg:items-center lg:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="grid size-9 shrink-0 place-items-center rounded-xl"
            style={{ backgroundColor: `${assessment.accent}12`, color: assessment.accent }}
          >
            <AssessmentIcon className="size-5" name={assessment.icon} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{assessment.name}</p>
            <p className="mt-0.5 truncate text-[11px] text-ink-soft">{assessment.code}</p>
            <p className="mt-1 text-[11px] text-ink-soft lg:hidden">
              {assessment.category} · {assessment.facts.items} · {assessment.facts.minutes}
            </p>
          </div>
          <span className="lg:hidden">
            <Chip color="default" size="sm" variant="soft">
              {assessment.roleLabel}
            </Chip>
          </span>
        </div>

        <p className="hidden text-sm text-ink-soft lg:block">{assessment.category}</p>
        <p className="hidden text-sm leading-6 text-ink-soft lg:block">
          {assessment.facts.items}
          <br />
          {assessment.facts.minutes}
        </p>
        <div className="hidden lg:block">
          <Chip color="default" size="sm" variant="soft">
            {assessment.roleLabel}
          </Chip>
        </div>

        <div className="flex items-center justify-between gap-3 lg:block">
          <StatusCell
            answered={answered}
            assessment={assessment}
            latestResult={latestResult}
            progress={progress}
            total={total}
          />
          <div className="lg:hidden">
            <ActionButton assessment={assessment} label={actionLabel} />
          </div>
        </div>

        <div className="hidden justify-end lg:flex">
          <ActionButton assessment={assessment} label={actionLabel} />
        </div>
      </div>
    </div>
  );
}

function StatusCell({
  assessment,
  progress,
  latestResult,
  answered,
  total,
}: {
  assessment: Assessment;
  progress?: ProgressState;
  latestResult?: ResultRecord;
  answered: number;
  total: number;
}) {
  if (progress) {
    return (
      <div>
        <p className="text-xs font-medium text-ink">进行中</p>
        <p className="mt-1 text-[11px] text-ink-soft">
          已答 {answered} / {total} 题
        </p>
      </div>
    );
  }

  if (latestResult) {
    return (
      <div>
        <p className="text-xs font-medium text-ink">
          上次 {latestResult.computed.score} / {assessment.maxScore}
        </p>
        <button
          className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-pine transition-colors hover:text-ink"
          onClick={() => navigate(`/result/${latestResult.id}`)}
          type="button"
        >
          <FileText className="size-3" />
          查看报告
        </button>
      </div>
    );
  }

  return <p className="text-xs text-ink-soft">未开始</p>;
}

function ActionButton({ assessment, label }: { assessment: Assessment; label: string }) {
  return (
    <Button
      className="rounded-xl"
      onPress={() => navigate(`/test/${assessment.id}`)}
      size="sm"
      variant="secondary"
    >
      {label}
      <ArrowRight className="size-3.5" />
    </Button>
  );
}
