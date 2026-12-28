import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Checkbox, ProgressBar } from '@heroui/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  Clock3,
  ListChecks,
  Phone,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { Brand } from '../components/Brand';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { AssessmentIcon } from '../components/Icon';
import type { Assessment, ProgressState } from '../types';

export function TestPage({
  assessment,
  progress,
  onStart,
  onUpdateProgress,
  onComplete,
  onRelease,
  onExit,
  notify,
}: {
  assessment: Assessment;
  progress?: ProgressState;
  onStart: () => void;
  onUpdateProgress: (progress: ProgressState) => void;
  onComplete: (answers: Record<string, number>, startedAt: number) => Promise<void> | void;
  onRelease: () => void;
  onExit: () => void;
  notify: (message: string) => void;
}) {
  const items = assessment.items;
  const total = items.length;
  const [restartOpen, setRestartOpen] = useState(false);
  const [finishing, setFinishing] = useState(false);

  if (!progress) {
    return (
      <TestIntro
        assessment={assessment}
        onExit={onExit}
        onStart={() => {
          onStart();
          window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 30);
        }}
      />
    );
  }

  if (finishing) {
    return <FinishingScreen assessment={assessment} />;
  }

  return (
    <>
      <div className="min-h-screen bg-paper">
        <header className="sticky top-0 z-30 border-b border-hairline/80 bg-paper/92 backdrop-blur-xl">
          <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between px-5 sm:px-8">
            <Brand />
            <Button
              className="rounded-full text-ink"
              onPress={() => {
                window.clearTimeout(undefined);
                notify('进度已保存，可以稍后继续');
                onExit();
              }}
              size="sm"
              variant="tertiary"
            >
              保存并离开
            </Button>
          </div>
        </header>

        <QuestionView
          assessment={assessment}
          onComplete={async (answers, startedAt) => {
            if (finishing) return;
            setFinishing(true);
            try {
              await onComplete(answers, startedAt);
            } catch {
              setFinishing(false);
              notify('暂时无法生成结果，请稍后再试');
            }
          }}
          onExit={onExit}
          onRestart={() => setRestartOpen(true)}
          onUpdateProgress={onUpdateProgress}
          progress={progress}
        />
        <div className="pb-8 text-center text-xs leading-6 text-ink-soft">
          如你正处于危机，请拨打 12356，或 120 / 110。
        </div>
      </div>
      <ConfirmDialog
        confirmLabel="重新开始"
        description="已答内容会被清除，并回到测评说明。此操作无法撤销。"
        onClose={() => setRestartOpen(false)}
        onConfirm={() => {
          setRestartOpen(false);
          onRelease();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        open={restartOpen}
        title="重新开始这项测评？"
      />
    </>
  );
}

function TestIntro({
  assessment,
  onStart,
  onExit,
}: {
  assessment: Assessment;
  onStart: () => void;
  onExit: () => void;
}) {
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const extraChecks = assessment.intro.extraChecks ?? [];
  const totalChecks = 1 + extraChecks.length;
  const allChecked = Array.from({ length: totalChecks }, (_, index) => checks[index]).every(Boolean);

  function setCheck(index: number, isSelected: boolean) {
    setChecks((current) => ({ ...current, [index]: isSelected }));
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-hairline/80">
        <div className="mx-auto flex h-[72px] max-w-[1080px] items-center justify-between px-5 sm:px-8">
          <Brand />
          <Button className="rounded-full text-ink" onPress={onExit} size="sm" variant="tertiary">
            <ChevronLeft className="size-4" />
            返回
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] px-5 pb-16 pt-9 sm:px-8 sm:pt-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:gap-14">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="grid size-10 place-items-center rounded-2xl"
                style={{ backgroundColor: `${assessment.accent}12`, color: assessment.accent }}
              >
                <AssessmentIcon className="size-5" name={assessment.icon} />
              </span>
              <span className="eyebrow text-ink-soft">{assessment.intro.kicker}</span>
              <span className="rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-ink-soft ring-1 ring-hairline">
                {assessment.roleLabel}
              </span>
            </div>

            <h1 className="mt-6 text-balance font-serif text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
              {assessment.name}
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-8 text-ink-soft sm:text-base">
              {assessment.intro.lead}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-hairline py-6 sm:grid-cols-4">
              <IntroFact icon={<ListChecks className="size-4" />} label="题量" value={assessment.facts.items} />
              <IntroFact icon={<Clock3 className="size-4" />} label="用时" value={assessment.facts.minutes} />
              <IntroFact icon={<RotateCcw className="size-4" />} label="回忆期" value={assessment.facts.timeframe} />
              <IntroFact icon={<ShieldCheck className="size-4" />} label="判读" value={assessment.facts.threshold} />
            </div>

            <div className="mt-8 grid gap-4">
              {assessment.intro.bullets.map((bullet) => (
                <div className="flex items-start gap-3 text-sm leading-7 text-ink-soft" key={bullet}>
                  <span className="mt-[5px] grid size-4 shrink-0 place-items-center rounded-full bg-sage text-forest">
                    <Check className="size-2.5" strokeWidth={3} />
                  </span>
                  {bullet}
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-2xl border border-hairline/80 bg-cream px-4 py-3">
              <p className="text-xs leading-6 text-ink-soft">{assessment.about}</p>
            </div>

            <details className="group mt-5">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-ink-soft transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
                <span className="grid size-5 place-items-center rounded-full border border-hairline text-[11px] transition-transform group-open:rotate-45">
                  +
                </span>
                这项测评的判读边界
              </summary>
              <ul className="mt-4 grid gap-2.5 pl-7">
                {assessment.intro.limits.map((limit) => (
                  <li className="text-sm leading-7 text-ink-soft" key={limit}>
                    {limit}
                  </li>
                ))}
              </ul>
              <p className="mt-4 pl-7 text-xs leading-5 text-ink-soft/80">来源：{assessment.source}</p>
            </details>
          </div>

          <aside className="lg:pt-12">
            <div className="rounded-[2rem] border border-hairline/90 bg-cream p-6 shadow-card">
              <p className="eyebrow text-copper">开始前</p>
              <p className="mt-4 text-sm leading-7 text-ink-soft">
                请确认你已理解下面的事项。这一步只是让结果更可靠，不会保存你的身份信息。
              </p>

              <div className="mt-6 grid gap-4">
                <Checkbox
                  isSelected={checks[0] ?? false}
                  onChange={(isSelected) => setCheck(0, isSelected)}
                >
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <span className="text-sm leading-6 text-ink">{assessment.intro.consent}</span>
                  </Checkbox.Content>
                </Checkbox>
                {extraChecks.map((check, index) => (
                  <Checkbox
                    isSelected={checks[index + 1] ?? false}
                    key={check}
                    onChange={(isSelected) => setCheck(index + 1, isSelected)}
                  >
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                      <span className="text-sm leading-6 text-ink">{check}</span>
                    </Checkbox.Content>
                  </Checkbox>
                ))}
              </div>

              {assessment.intro.extraCheckHint ? (
                <p className="mt-4 rounded-xl bg-paper px-3 py-2.5 text-xs leading-6 text-ink-soft">
                  {assessment.intro.extraCheckHint}
                </p>
              ) : null}

              <Button
                className="mt-7 min-h-12 w-full rounded-full"
                fullWidth
                isDisabled={!allChecked}
                onPress={onStart}
                size="lg"
              >
                开始作答
                <ArrowRight className="size-4" />
              </Button>
              <p className="mt-3 text-center text-xs leading-5 text-ink-soft">
                {allChecked ? '准备好后再开始；中途可以随时离开。' : '请先勾选上方确认项。'}
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function IntroFact({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs text-ink-soft">
        <span className="text-forest">{icon}</span>
        {label}
      </p>
      <p className="mt-1.5 text-sm font-semibold leading-5 text-ink">{value}</p>
    </div>
  );
}

function QuestionView({
  assessment,
  progress,
  onUpdateProgress,
  onComplete,
  onExit,
  onRestart,
}: {
  assessment: Assessment;
  progress: ProgressState;
  onUpdateProgress: (progress: ProgressState) => void;
  onComplete: (answers: Record<string, number>, startedAt: number) => Promise<void> | void;
  onExit: () => void;
  onRestart: () => void;
}) {
  const items = assessment.items;
  const total = items.length;
  const currentIndex = Math.min(Math.max(progress.currentIndex, 0), total - 1);
  const item = items[currentIndex];
  const options = item.options ?? assessment.options;
  const currentAnswer = progress.answers[item.id];
  const answeredCount = items.filter((entry) => progress.answers[entry.id] !== undefined).length;
  const percent = total > 0 ? (answeredCount / total) * 100 : 0;
  const isLast = currentIndex === total - 1;
  const safetyHold = Boolean(item.safety && currentAnswer !== undefined && currentAnswer > 0);
  const advanceTimer = useRef<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentIndex]);

  useEffect(() => {
    return () => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    };
  }, []);

  function clearAdvance() {
    if (advanceTimer.current) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  }

  function finish(answers: Record<string, number>) {
    clearAdvance();
    void onComplete(answers, progress.startedAt);
  }

  function goToIndex(nextIndex: number, answers: Record<string, number> = progress.answers) {
    clearAdvance();
    onUpdateProgress({
      ...progress,
      answers,
      currentIndex: nextIndex,
      updatedAt: Date.now(),
    });
  }

  function selectOption(value: number) {
    const nextAnswers = { ...progress.answers, [item.id]: value };
    const nextProgress: ProgressState = {
      ...progress,
      answers: nextAnswers,
      updatedAt: Date.now(),
    };
    onUpdateProgress(nextProgress);
    clearAdvance();

    if (item.safety && value > 0) {
      return;
    }

    if (isLast) {
      advanceTimer.current = window.setTimeout(() => finish(nextAnswers), 260);
      return;
    }

    advanceTimer.current = window.setTimeout(
      () =>
        onUpdateProgress({
          ...nextProgress,
          currentIndex: currentIndex + 1,
          updatedAt: Date.now(),
        }),
      260,
    );
  }

  function goNext() {
    if (currentAnswer === undefined) return;
    if (isLast) {
      finish(progress.answers);
      return;
    }
    goToIndex(currentIndex + 1);
  }

  function goPrevious() {
    if (currentIndex === 0) return;
    goToIndex(currentIndex - 1);
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (event.key >= '1' && event.key <= '9') {
        const index = Number(event.key) - 1;
        if (index < options.length) {
          event.preventDefault();
          selectOption(options[index].value);
        }
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrevious();
        return;
      }
      if (event.key === 'ArrowRight' && currentAnswer !== undefined && !safetyHold) {
        event.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <main className="mx-auto grid max-w-[1060px] gap-6 px-5 pb-10 pt-7 sm:px-8 lg:grid-cols-[220px_1fr] lg:gap-12 lg:pt-12">
      <aside className="hidden lg:block">
        <div className="sticky top-28 rounded-[1.75rem] border border-hairline/90 bg-cream p-5">
          <div
            className="grid size-10 place-items-center rounded-2xl"
            style={{ backgroundColor: `${assessment.accent}12`, color: assessment.accent }}
          >
            <AssessmentIcon className="size-5" name={assessment.icon} />
          </div>
          <p className="mt-4 text-sm font-semibold leading-6 text-ink">{assessment.name}</p>
          <p className="mt-1 text-xs text-ink-soft">
            {assessment.code} · {assessment.roleLabel}
          </p>
          <div className="mt-6">
            <div className="flex items-end justify-between">
              <span className="text-xs text-ink-soft">已完成</span>
              <span className="font-display text-2xl leading-none text-ink">
                {answeredCount}
                <span className="font-sans text-[11px] text-ink-soft"> / {total}</span>
              </span>
            </div>
            <div className="mt-3">
              <ProgressBar aria-label="答题进度" value={percent}>
                <ProgressBar.Track>
                  <ProgressBar.Fill />
                </ProgressBar.Track>
              </ProgressBar>
            </div>
          </div>
          <div className="mt-6 border-t border-hairline pt-4 text-xs leading-6 text-ink-soft">
            进度会自动保存在此设备。离开后，从首页或量表卡片可以继续。
          </div>
          <button
            className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-ink-soft transition-colors hover:text-copper"
            onClick={onRestart}
            type="button"
          >
            <RotateCcw className="size-3.5" />
            重新开始
          </button>
        </div>
      </aside>

      <section>
        <div className="mb-5 flex items-center justify-between gap-4 lg:hidden">
          <span className="text-xs text-ink-soft">
            第 {currentIndex + 1} / {total} 题
          </span>
          <span className="text-xs text-ink-soft">已答 {answeredCount} 题</span>
        </div>
        <div className="mb-5 lg:hidden">
          <ProgressBar aria-label="答题进度" value={percent}>
            <ProgressBar.Track>
              <ProgressBar.Fill />
            </ProgressBar.Track>
          </ProgressBar>
        </div>

        <div className="animate-rise rounded-[2rem] border border-hairline/90 bg-cream p-6 shadow-card sm:p-10" key={item.id}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow text-copper">
              第 {currentIndex + 1} 题 / 共 {total} 题
            </p>
            <span className="text-xs text-ink-soft">{assessment.facts.timeframe}</span>
          </div>
          {item.criterion ? (
            <p className="mt-3 text-xs font-medium tracking-wide text-ink-soft">{item.criterion}</p>
          ) : null}
          <h1 className="mt-4 max-w-3xl text-balance font-serif text-[1.65rem] font-semibold leading-[1.55] tracking-tight text-ink sm:text-[2rem]">
            {item.text}
          </h1>

          <div className="mt-8 grid gap-3">
            {options.map((option, index) => {
              const selected = currentAnswer === option.value;
              return (
                <button
                  aria-pressed={selected}
                  className={`group flex w-full items-center gap-4 rounded-2xl border px-4 py-4 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:px-5 ${
                    selected
                      ? 'border-pine bg-pine text-cream shadow-soft'
                      : 'border-hairline/90 bg-paper/55 text-ink hover:-translate-y-0.5 hover:border-ink/25 hover:bg-paper'
                  }`}
                  key={option.value}
                  onClick={() => selectOption(option.value)}
                  type="button"
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-full border text-[11px] font-semibold ${
                      selected ? 'border-cream/30 text-cream' : 'border-hairline text-ink-soft'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold leading-6">{option.label}</span>
                    {option.hint ? (
                      <span className={`mt-0.5 block text-xs leading-5 ${selected ? 'text-cream/70' : 'text-ink-soft'}`}>
                        {option.hint}
                      </span>
                    ) : null}
                  </span>
                  {selected ? <Check className="size-4 shrink-0 text-cream" strokeWidth={2.5} /> : null}
                </button>
              );
            })}
          </div>

          {safetyHold ? (
            <Alert className="mt-5" status="danger">
              <Alert.Indicator />
              <Alert.Content>
                <Alert.Title>你不需要独自扛着</Alert.Title>
                <Alert.Description>
                  你报告了自伤或死亡相关念头。请不要等待测评结果：尽快告诉可信任的人，或联系专业人员。若此刻有立即伤害自己的冲动，请拨打 120 / 110 或前往最近医院急诊。
                </Alert.Description>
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
                </div>
              </Alert.Content>
            </Alert>
          ) : null}

          <div className="mt-7 flex items-center justify-between gap-4">
            <Button
              className="rounded-full text-ink-soft"
              isDisabled={currentIndex === 0}
              onPress={goPrevious}
              size="sm"
              variant="tertiary"
            >
              <ArrowLeft className="size-4" />
              上一题
            </Button>
            {currentAnswer !== undefined ? (
              <Button
                className="rounded-full"
                onPress={goNext}
                size="sm"
                variant="secondary"
              >
                {isLast ? '查看结果' : safetyHold ? '继续' : '下一题'}
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <span className="text-xs text-ink-soft">选择一项后自动进入下一题</span>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-ink-soft">
          <span className="hidden lg:inline">按数字键 1–{options.length} 选择 · ← 返回上一题</span>
          <span className="lg:hidden">进度自动保存</span>
          <button
            className="inline-flex items-center gap-1.5 transition-colors hover:text-ink lg:hidden"
            onClick={onExit}
            type="button"
          >
            暂存并离开
          </button>
        </div>
      </section>
    </main>
  );
}

function FinishingScreen({ assessment }: { assessment: Assessment }) {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-5">
      <div className="flex flex-col items-center text-center">
        <Brand />
        <span className="mt-12 size-7 animate-spin rounded-full border-2 border-hairline border-t-copper" />
        <p className="mt-5 font-serif text-2xl font-semibold text-ink">正在整理你的结果</p>
        <p className="mt-2 text-sm text-ink-soft">{assessment.name}</p>
      </div>
    </div>
  );
}
