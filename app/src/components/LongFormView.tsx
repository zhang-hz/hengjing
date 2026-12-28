import { useEffect } from 'react';
import { Alert, Button, Card, NumberField, ProgressBar, TimeField } from '@heroui/react';
import { CircleAlert } from 'lucide-react';
import { Time } from '@internationalized/date';
import type { Assessment, ProgressState } from '../types';

export function LongFormView({
  assessment,
  progress,
  onUpdateProgress,
  onComplete,
  onRestart,
}: {
  assessment: Assessment;
  progress: ProgressState;
  onUpdateProgress: (progress: ProgressState) => void;
  onComplete: (answers: Record<string, number>, startedAt: number) => Promise<void> | void;
  onRestart: () => void;
}) {
  const pageSize = assessment.pageSize ?? 1;
  const items = assessment.items;
  const total = items.length;
  const currentIndex = Math.min(Math.max(progress.currentIndex, 0), total - 1);
  const pageStart = Math.floor(currentIndex / pageSize) * pageSize;
  const pageItems = items.slice(pageStart, pageStart + pageSize);
  const answeredCount = items.filter((item) => progress.answers[item.id] !== undefined).length;
  const pageUnanswered = pageItems.filter((item) => progress.answers[item.id] === undefined).length;
  const isLastPage = pageStart + pageSize >= total;
  const percent = total > 0 ? (answeredCount / total) * 100 : 0;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pageStart]);

  function selectOption(itemId: string, value: number) {
    onUpdateProgress({
      ...progress,
      answers: { ...progress.answers, [itemId]: value },
      currentIndex: pageStart,
      updatedAt: Date.now(),
    });
  }

  function toTimeValue(minutes: number | undefined): Time | null {
    if (minutes === undefined) return null;
    return new Time(Math.floor(minutes / 60), minutes % 60);
  }

  function goPrevious() {
    if (pageStart === 0) return;
    onUpdateProgress({
      ...progress,
      currentIndex: Math.max(0, pageStart - pageSize),
      updatedAt: Date.now(),
    });
  }

  function goNext() {
    if (pageUnanswered > 0) return;
    if (isLastPage) {
      const incomplete = items.some((item) => progress.answers[item.id] === undefined);
      if (incomplete) return;
      void onComplete(progress.answers, progress.startedAt);
      return;
    }
    onUpdateProgress({
      ...progress,
      currentIndex: pageStart + pageSize,
      updatedAt: Date.now(),
    });
  }

  return (
    <main className="mx-auto max-w-[1080px] px-5 pb-12 pt-6 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink">{assessment.name}</h1>
          <p className="mt-1 text-sm text-ink-soft">
            第 {pageStart + 1}–{Math.min(pageStart + pageSize, total)} 项 / 共 {total} 项
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-36">
            <ProgressBar aria-label="总体进度" value={percent}>
              <ProgressBar.Track>
                <ProgressBar.Fill />
              </ProgressBar.Track>
            </ProgressBar>
          </div>
          <Button onPress={onRestart} size="sm" variant="tertiary">
            重新开始
          </Button>
        </div>
      </div>

      <Card className="mt-5">
        <Card.Content className="grid gap-5">
          {pageItems.map((item, index) => {
            const itemNumber = pageStart + index + 1;
            const displayNumber = item.displayNumber ?? String(itemNumber);
            const options = item.options ?? assessment.options;
            const currentAnswer = progress.answers[item.id];
            return (
              <div className="border-b border-hairline pb-5 last:border-b-0 last:pb-0" key={item.id}>
                <p className="text-[15px] leading-7 text-ink">
                  <span className="mr-2 text-xs text-ink-soft">{displayNumber}.</span>
                  {item.text}
                </p>
                {item.input?.type === 'time' ? (
                  <div className="mt-3">
                    <TimeField
                      aria-label={item.text}
                      onChange={(value) => {
                        if (value) selectOption(item.id, value.hour * 60 + value.minute);
                      }}
                      value={toTimeValue(currentAnswer)}
                    >
                      <TimeField.Group>
                        <TimeField.Input>
                          {(segment) => <TimeField.Segment segment={segment} />}
                        </TimeField.Input>
                      </TimeField.Group>
                    </TimeField>
                  </div>
                ) : item.input?.type === 'number' ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <NumberField
                      aria-label={item.text}
                      maxValue={item.input.max}
                      minValue={item.input.min}
                      onChange={(value) => {
                        if (value !== null) selectOption(item.id, value);
                      }}
                      step={item.input.step}
                      value={currentAnswer ?? null}
                    >
                      <NumberField.Group>
                        <NumberField.DecrementButton />
                        <NumberField.Input />
                        <NumberField.IncrementButton />
                      </NumberField.Group>
                    </NumberField>
                    {item.input.unit ? (
                      <span className="text-xs text-ink-soft">{item.input.unit}</span>
                    ) : null}
                  </div>
                ) : (
                  <div aria-label={`第 ${displayNumber} 项选项`} className="mt-3 flex flex-wrap gap-2" role="group">
                    {options.map((option) => (
                      <Button
                        aria-pressed={currentAnswer === option.value}
                        key={option.value}
                        onPress={() => selectOption(item.id, option.value)}
                        size="sm"
                        variant={currentAnswer === option.value ? 'primary' : 'secondary'}
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                )}
                {item.safety &&
                currentAnswer !== undefined &&
                currentAnswer >= (item.safetyFrom ?? 1) ? (
                  <Alert className="mt-3" status="warning">
                    <Alert.Indicator>
                      <CircleAlert className="size-5" />
                    </Alert.Indicator>
                    <Alert.Content>
                      <Alert.Title>这项回答值得认真对待</Alert.Title>
                      <Alert.Description>
                        请不要等待测评结果，也不要独自处理。若你有立即伤害自己的冲动，请拨打 120 / 110 或前往最近医院急诊；也可以拨打全国心理援助热线 12356。
                      </Alert.Description>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          onPress={() => {
                            window.location.href = 'tel:12356';
                          }}
                          size="sm"
                          variant="danger"
                        >
                          拨打 12356
                        </Button>
                        <Button
                          onPress={() => {
                            window.location.href = 'tel:120';
                          }}
                          size="sm"
                          variant="secondary"
                        >
                          拨打 120
                        </Button>
                      </div>
                    </Alert.Content>
                  </Alert>
                ) : null}
              </div>
            );
          })}
        </Card.Content>
      </Card>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button isDisabled={pageStart === 0} onPress={goPrevious} variant="tertiary">
          上一页
        </Button>
        <div className="flex items-center gap-3">
          {pageUnanswered > 0 ? (
            <span className="text-xs text-ink-soft">本页还有 {pageUnanswered} 项未答</span>
          ) : null}
          <Button isDisabled={pageUnanswered > 0} onPress={goNext} size="lg">
            {isLastPage ? '生成报告' : '下一页'}
          </Button>
        </div>
      </div>
    </main>
  );
}
