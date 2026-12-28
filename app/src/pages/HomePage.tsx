import { Button, Chip, ProgressBar } from '@heroui/react';
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  ListChecks,
  LockKeyhole,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { AssessmentIcon } from '../components/Icon';
import { ASSESSMENTS, ASSESSMENT_BY_ID } from '../data/assessments';
import { formatDate } from '../lib/format';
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
  const latestResult = results[0];
  const quickAssessment = ASSESSMENT_BY_ID.npd;

  return (
    <>
      <Hero
        latestProgress={latestProgress}
        latestResult={latestResult}
        quickAssessment={quickAssessment}
      />

      <section className="mx-auto max-w-[1220px] px-5 pb-6 pt-4 sm:px-8 lg:pt-8" id="assessments">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-2 text-copper">
              <span className="size-1.5 rounded-full bg-copper" />
              测评目录
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              从一个具体问题开始。
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-ink-soft sm:text-right">
            每一项都可以单独完成。进度会自动留在本机，你可以随时停下，稍后继续。
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {ASSESSMENTS.map((assessment) => (
            <AssessmentCard
              assessment={assessment}
              key={assessment.id}
              latestResult={results.find((result) => result.testId === assessment.id)}
              progress={progressMap[assessment.id]}
            />
          ))}
        </div>

        <button
          className="group mt-5 inline-flex items-center gap-2 text-sm font-medium text-pine transition-colors hover:text-ink"
          onClick={() => navigate('/npd-tools')}
          type="button"
        >
          NPD 评估不止一张自评，先看看不同工具的层级
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </button>
      </section>
    </>
  );
}

function Hero({
  latestProgress,
  latestResult,
  quickAssessment,
}: {
  latestProgress?: ProgressState;
  latestResult?: ResultRecord;
  quickAssessment: Assessment;
}) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-[-8rem] size-[30rem] rounded-full border border-hairline/70 sm:size-[40rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 top-[-2rem] size-[21rem] rounded-full border border-copper/20 sm:size-[29rem]"
      />
      <div className="mx-auto grid max-w-[1220px] items-center gap-10 px-5 pb-10 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:pb-16 lg:pt-20">
        <div className="relative z-10">
          <p className="eyebrow flex items-center gap-2 text-ink-soft">
            <span className="h-px w-6 bg-copper" />
            临床心理筛查 · 成人自评
          </p>
          <h1 className="mt-6 font-serif text-[2.65rem] font-semibold leading-[1.12] tracking-tight text-ink sm:text-6xl lg:text-[4.3rem]">
            把感受，
            <br />
            变成可以讨论的
            <br />
            <span className="text-copper">临床线索。</span>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-8 text-ink-soft sm:text-base">
            用经过研究的自评工具，整理你当下的状态。可随时中断，之后再继续。
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              className="min-h-12 rounded-full px-7 text-sm"
              onPress={() => navigate(`/test/${quickAssessment.id}`)}
              size="lg"
            >
              开始 NPD 快速自筛
              <ArrowRight className="size-4" />
            </Button>
            <Button
              className="min-h-12 rounded-full px-6 text-sm text-ink"
              onPress={() =>
                document.getElementById('assessments')?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                })
              }
              size="lg"
              variant="secondary"
            >
              浏览全部量表
            </Button>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-forest" />
              只做筛查，不替代诊断
            </span>
            <span className="inline-flex items-center gap-1.5">
              <LockKeyhole className="size-3.5 text-forest" />
              记录只保存在此设备
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5 text-forest" />
              随时可以继续
            </span>
          </div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[430px]">
          <div
            aria-hidden="true"
            className="absolute -inset-5 rounded-[2.5rem] bg-copper/8 blur-2xl"
          />
          <NextStepCard
            latestProgress={latestProgress}
            latestResult={latestResult}
            quickAssessment={quickAssessment}
          />
        </div>
      </div>
    </section>
  );
}

function NextStepCard({
  latestProgress,
  latestResult,
  quickAssessment,
}: {
  latestProgress?: ProgressState;
  latestResult?: ResultRecord;
  quickAssessment: Assessment;
}) {
  if (latestProgress) {
    const assessment = ASSESSMENT_BY_ID[latestProgress.testId];
    const total = assessment.items.length;
    const answered = assessment.items.filter((item) => latestProgress.answers[item.id] !== undefined).length;
    return (
      <div className="relative rounded-[2rem] border border-hairline/90 bg-cream p-6 shadow-soft sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-copper">继续上次</p>
            <h2 className="mt-4 font-serif text-[1.7rem] font-semibold leading-snug text-ink">
              {assessment.name}
            </h2>
          </div>
          <span className="rounded-full border border-hairline px-3 py-1 text-[11px] font-semibold text-ink-soft">
            {answered} / {total}
          </span>
        </div>
        <p className="mt-3 line-clamp-2 text-sm leading-7 text-ink-soft">{assessment.cardDescription}</p>
        <div className="mt-7">
          <ProgressBar aria-label={`${assessment.name} 答题进度`} value={(answered / total) * 100}>
            <ProgressBar.Track>
              <ProgressBar.Fill />
            </ProgressBar.Track>
          </ProgressBar>
        </div>
        <Button
          className="mt-7 min-h-11 w-full rounded-full"
          fullWidth
          onPress={() => navigate(`/test/${assessment.id}`)}
          size="md"
        >
          继续作答
          <ArrowRight className="size-4" />
        </Button>
        <div className="mt-4 flex items-center justify-between text-xs text-ink-soft">
          <span>已自动保存</span>
          <button
            className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
            onClick={() => navigate('/reports')}
            type="button"
          >
            查看记录
            <ArrowUpRight className="size-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (latestResult) {
    const assessment = ASSESSMENT_BY_ID[latestResult.testId];
    return (
      <div className="relative rounded-[2rem] border border-hairline/90 bg-cream p-6 shadow-soft sm:p-7">
        <p className="eyebrow text-copper">最近一份报告</p>
        <div className="mt-5 flex items-start justify-between gap-5">
          <div>
            <h2 className="font-serif text-[1.55rem] font-semibold leading-snug text-ink">
              {assessment.name}
            </h2>
            <p className="mt-2 text-xs text-ink-soft">
              {formatDate(latestResult.createdAt, true)}
            </p>
          </div>
          <div className="text-right">
            <span className="font-display text-5xl leading-none text-ink">
              {latestResult.computed.score}
            </span>
            <span className="ml-1 text-xs text-ink-soft">/ {assessment.maxScore}</span>
          </div>
        </div>
        <div className="mt-6 rounded-2xl bg-paper px-4 py-3">
          <p className="text-xs text-ink-soft">筛查判断</p>
          <p className="mt-1 text-sm font-semibold text-ink">{latestResult.computed.verdict}</p>
        </div>
        <Button
          className="mt-6 min-h-11 w-full rounded-full"
          fullWidth
          onPress={() => navigate(`/result/${latestResult.id}`)}
          size="md"
        >
          查看报告
          <ArrowRight className="size-4" />
        </Button>
        <div className="mt-4 flex items-center justify-between text-xs text-ink-soft">
          <span>报告已保存在此设备</span>
          <button
            className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
            onClick={() => navigate(`/test/${assessment.id}`)}
            type="button"
          >
            重新测评
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-[2rem] border border-hairline/90 bg-cream p-6 shadow-soft sm:p-7">
      <div
        aria-hidden="true"
        className="absolute -right-5 -top-5 grid size-24 place-items-center rounded-full border border-copper/25 bg-copper/6"
      >
        <span className="font-display text-4xl text-copper/75">9</span>
      </div>
      <p className="eyebrow text-copper">建议从这里开始</p>
      <h2 className="mt-4 max-w-[15rem] font-serif text-[1.75rem] font-semibold leading-snug text-ink">
        {quickAssessment.name}
      </h2>
      <p className="mt-3 max-w-[17rem] text-sm leading-7 text-ink-soft">
        {quickAssessment.cardDescription}
      </p>
      <div className="mt-7 flex items-center gap-5 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <ListChecks className="size-3.5" />
          {quickAssessment.facts.items}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock3 className="size-3.5" />
          {quickAssessment.facts.minutes}
        </span>
      </div>
      <Button
        className="mt-6 min-h-11 w-full rounded-full"
        fullWidth
        onPress={() => navigate(`/test/${quickAssessment.id}`)}
        size="md"
      >
        开始自筛
        <ArrowRight className="size-4" />
      </Button>
    </div>
  );
}

function AssessmentCard({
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
  const percent = total > 0 ? (answered / total) * 100 : 0;

  return (
    <article className="group relative flex flex-col rounded-[1.75rem] border border-hairline/90 bg-cream p-6 shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className="grid size-11 shrink-0 place-items-center rounded-2xl"
            style={{ backgroundColor: `${assessment.accent}12`, color: assessment.accent }}
          >
            <AssessmentIcon className="size-[22px]" name={assessment.icon} />
          </span>
          <div className="min-w-0">
            <p className="eyebrow truncate text-ink-soft">{assessment.category}</p>
            <h3 className="mt-1.5 text-balance text-[17px] font-semibold leading-snug text-ink">
              {assessment.name}
            </h3>
          </div>
        </div>
        <Chip color="default" size="sm" variant="soft">
          {assessment.roleLabel}
        </Chip>
      </div>

      <p className="mt-4 text-sm leading-7 text-ink-soft">{assessment.cardDescription}</p>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-soft">
        <span className="font-medium tracking-wide text-ink-soft">{assessment.code}</span>
        <span>{assessment.facts.items}</span>
        <span>{assessment.facts.minutes}</span>
      </div>

      <div className="mt-6 flex-1">
        {progress ? (
          <div className="rounded-2xl bg-paper p-4">
            <div className="flex items-center justify-between text-xs text-ink-soft">
              <span>进行中</span>
              <span>
                {answered} / {total}
              </span>
            </div>
            <div className="mt-3">
              <ProgressBar aria-label={`${assessment.name} 答题进度`} value={percent}>
                <ProgressBar.Track>
                  <ProgressBar.Fill />
                </ProgressBar.Track>
              </ProgressBar>
            </div>
            <p className="mt-3 text-xs leading-5 text-ink-soft">进度已自动保存</p>
          </div>
        ) : latestResult ? (
          <div className="rounded-2xl bg-paper p-4">
            <div className="flex items-center justify-between gap-3 text-xs text-ink-soft">
              <span>上次报告</span>
              <span>{formatDate(latestResult.createdAt)}</span>
            </div>
            <div className="mt-2 flex items-end justify-between gap-3">
              <span className="text-sm font-semibold text-ink">{latestResult.computed.verdict}</span>
              <span className="font-display text-2xl leading-none text-ink">
                {latestResult.computed.score}
                <span className="font-sans text-[10px] text-ink-soft"> / {assessment.maxScore}</span>
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-paper px-4 py-3 text-xs leading-5 text-ink-soft">
            {assessment.facts.threshold}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center gap-2">
        {progress ? (
          <Button
            className="min-h-10 flex-1 rounded-full"
            onPress={() => navigate(`/test/${assessment.id}`)}
            size="sm"
          >
            继续作答
          </Button>
        ) : latestResult ? (
          <>
            <Button
              className="min-h-10 flex-1 rounded-full"
              onPress={() => navigate(`/result/${latestResult.id}`)}
              size="sm"
              variant="secondary"
            >
              查看报告
            </Button>
            <Button
              className="min-h-10 rounded-full px-4 text-ink"
              onPress={() => navigate(`/test/${assessment.id}`)}
              size="sm"
              variant="tertiary"
            >
              再测一次
            </Button>
          </>
        ) : (
          <Button
            className="min-h-10 flex-1 rounded-full"
            onPress={() => navigate(`/test/${assessment.id}`)}
            size="sm"
            variant="secondary"
          >
            开始测评
          </Button>
        )}
      </div>
    </article>
  );
}
