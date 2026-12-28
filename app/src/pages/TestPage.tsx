import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Card, Checkbox, Chip, ProgressBar, Spinner } from '@heroui/react';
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
import { LongFormView } from '../components/LongFormView';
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
              onPress={() => {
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

        {assessment.pageSize && assessment.pageSize > 1 ? (
          <LongFormView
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
            onRestart={() => setRestartOpen(true)}
            onUpdateProgress={onUpdateProgress}
            progress={progress}
          />
        ) : (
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
        )}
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
          <Button onPress={onExit} size="sm" variant="tertiary">
            <ChevronLeft className="size-4" />
            返回
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] px-5 pb-16 pt-9 sm:px-8 sm:pt-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:gap-14">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <AssessmentIcon className="size-5 text-ink-soft" name={assessment.icon} />
              <span className="text-xs font-medium text-ink-soft">{assessment.intro.kicker}</span>
              <Chip color="default" size="sm" variant="soft">
                {assessment.roleLabel}
              </Chip>
            </div>

            <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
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

          </div>

          <aside className="lg:pt-12">
            <Card>
              <Card.Header>
                <Card.Title>开始前</Card.Title>
              </Card.Header>
              <Card.Content className="grid gap-4">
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
                {assessment.intro.extraCheckHint ? (
                  <p className="text-xs leading-6 text-ink-soft">{assessment.intro.extraCheckHint}</p>
                ) : null}
              </Card.Content>

              <Card.Footer className="grid gap-3">
                <Button
                  className="w-full"
                  fullWidth
                  isDisabled={!allChecked}
                  onPress={onStart}
                  size="lg"
                >
                  开始作答
                  <ArrowRight className="size-4" />
                </Button>
                {!allChecked ? (
                  <p className="text-center text-xs leading-5 text-ink-soft">请先勾选确认项</p>
                ) : null}
              </Card.Footer>
            </Card>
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
        <Card className="sticky top-28">
          <Card.Content>
            <p className="text-sm font-semibold leading-6 text-ink">{assessment.name}</p>
            <p className="mt-1 text-xs text-ink-soft">
              {assessment.code} · {assessment.roleLabel}
            </p>
            <div className="mt-6">
              <div className="flex items-end justify-between">
                <span className="text-xs text-ink-soft">已完成</span>
                <span className="text-2xl font-semibold leading-none text-ink">
                  {answeredCount}
                  <span className="text-[11px] font-normal text-ink-soft"> / {total}</span>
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
            <p className="mt-6 border-t border-hairline pt-4 text-xs leading-6 text-ink-soft">
              进度会自动保存在此设备。离开后，从首页或量表卡片可以继续。
            </p>
            <div className="mt-4">
              <Button onPress={onRestart} size="sm" variant="tertiary">
                <RotateCcw className="size-3.5" />
                重新开始
              </Button>
            </div>
          </Card.Content>
        </Card>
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

        <Card key={item.id}>
          <Card.Content>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-ink-soft">
                第 {currentIndex + 1} 题 / 共 {total} 题
              </p>
              <span className="text-xs text-ink-soft">{assessment.facts.timeframe}</span>
            </div>
            {item.criterion ? (
              <p className="mt-3 text-xs font-medium tracking-wide text-ink-soft">{item.criterion}</p>
            ) : null}
            <h1 className="mt-4 max-w-3xl text-xl font-semibold leading-[1.55] tracking-tight text-ink sm:text-2xl">
              {item.text}
            </h1>

            <div className="mt-8 grid gap-3">
              {options.map((option, index) => {
                const selected = currentAnswer === option.value;
                return (
                  <Button
                    aria-pressed={selected}
                    className="h-auto justify-start py-3 text-left"
                    fullWidth
                    key={option.value}
                    onPress={() => selectOption(option.value)}
                    variant={selected ? 'primary' : 'secondary'}
                  >
                    <Chip color="default" size="sm" variant="soft">
                      {index + 1}
                    </Chip>
                    <span className="flex min-w-0 flex-1 flex-col items-start">
                      <span className="text-[15px] font-semibold leading-6">{option.label}</span>
                      {option.hint ? (
                        <span className="mt-0.5 text-xs leading-5 opacity-75">{option.hint}</span>
                      ) : null}
                    </span>
                    {selected ? <Check className="size-4 shrink-0" strokeWidth={2.5} /> : null}
                  </Button>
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
                  <Button onPress={() => { window.location.href = 'tel:12356'; }} size="sm" variant="danger">
                    <Phone className="size-3.5" />
                    拨打 12356
                  </Button>
                  <Button onPress={() => { window.location.href = 'tel:120'; }} size="sm" variant="secondary">
                    拨打 120
                  </Button>
                </div>
              </Alert.Content>
            </Alert>
          ) : null}

          <div className="mt-7 flex items-center justify-between gap-4">
            <Button isDisabled={currentIndex === 0} onPress={goPrevious} size="sm" variant="tertiary">
              <ArrowLeft className="size-4" />
              上一题
            </Button>
            {currentAnswer !== undefined ? (
              <Button onPress={goNext} size="sm" variant="secondary">
                {isLast ? '查看结果' : safetyHold ? '继续' : '下一题'}
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <span className="text-xs text-ink-soft">选择一项后自动进入下一题</span>
            )}
          </div>
          </Card.Content>
        </Card>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-ink-soft">
          <span className="hidden lg:inline">按数字键 1–{options.length} 选择 · ← 返回上一题</span>
          <span className="lg:hidden">进度自动保存</span>
          <Button className="lg:hidden" onPress={onExit} size="sm" variant="tertiary">
            暂存并离开
          </Button>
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
        <div className="mt-12">
          <Spinner size="lg" />
        </div>
        <p className="mt-5 text-2xl font-semibold text-ink">正在整理你的结果</p>
        <p className="mt-2 text-sm text-ink-soft">{assessment.name}</p>
      </div>
    </div>
  );
}
