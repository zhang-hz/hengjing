import { useState } from 'react';
import { Button, Card, Chip } from '@heroui/react';
import { ArrowRight, ClipboardList, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { AssessmentIcon } from '../components/Icon';
import { ASSESSMENT_BY_ID } from '../data/assessments';
import { formatDate, formatDuration } from '../lib/format';
import { navigate } from '../lib/router';
import type { ResultRecord } from '../types';

type PendingDelete = { kind: 'one'; id: string } | { kind: 'all' } | null;

export function ReportsPage({
  results,
  onDelete,
  onClear,
}: {
  results: ResultRecord[];
  onDelete: (id: string) => void;
  onClear: () => void;
}) {
  const [pending, setPending] = useState<PendingDelete>(null);
  const sorted = [...results].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <section className="pb-4 pt-1">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">我的报告</h1>
          <p className="mt-1.5 max-w-xl text-sm text-ink-soft">
            保存在这台设备上的结果。共用设备时，用完可以在这里删除。
          </p>
        </div>
        {results.length > 0 ? (
          <Button
            onPress={() => setPending({ kind: 'all' })}
            size="sm"
            variant="tertiary"
          >
            <Trash2 className="size-4" />
            清空全部报告
          </Button>
        ) : null}
      </div>

      {sorted.length === 0 ? (
        <Card className="mt-10">
          <Card.Content className="flex flex-col items-center py-16 text-center">
            <ClipboardList className="size-6 text-ink-soft" />
            <h2 className="mt-5 text-lg font-semibold text-ink">还没有报告</h2>
            <p className="mt-2 max-w-sm text-sm leading-7 text-ink-soft">
              完成任意一项测评后，结果会留在这里，方便你回看或带给专业人员。
            </p>
            <Button className="mt-6" onPress={() => navigate('/')} size="md">
              去看测评目录
              <ArrowRight className="size-4" />
            </Button>
          </Card.Content>
        </Card>
      ) : (
        <div className="mt-9 grid gap-3">
          {sorted.map((result) => {
            const assessment = ASSESSMENT_BY_ID[result.testId];
            if (!assessment) return null;
            return (
              <Card key={result.id}>
                <Card.Content className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <AssessmentIcon className="mt-0.5 size-5 shrink-0 text-ink-soft" name={assessment.icon} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[17px] font-semibold leading-snug text-ink">{assessment.name}</h2>
                      <Chip color="default" size="sm" variant="soft">
                        {assessment.roleLabel}
                      </Chip>
                    </div>
                    <p className="mt-1.5 text-xs text-ink-soft">
                      {formatDate(result.createdAt, true)} · 用时 {formatDuration(result.durationSec)}
                    </p>
                    <p className="mt-2 text-sm font-medium text-ink-soft">{result.computed.verdict}</p>
                  </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-right">
                    {assessment.resultView === 'pid5sf' ? (
                      <Chip color="default" size="sm" variant="soft">
                        维度剖面
                      </Chip>
                    ) : assessment.resultView === 'asrs18' ? (
                      <Chip color="default" size="sm" variant="soft">
                        6 项筛查 {result.computed.score} / 6
                      </Chip>
                    ) : (
                      <>
                        <span className="text-3xl font-semibold leading-none text-ink">
                          {result.computed.score}
                        </span>
                        <span className="ml-1 text-xs text-ink-soft">/ {assessment.maxScore}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      onPress={() => navigate(`/result/${result.id}`)}
                      size="sm"
                    >
                      查看报告
                      <ArrowRight className="size-4" />
                    </Button>
                    <Button
                      aria-label={`删除${assessment.name}报告`}
                      isIconOnly
                      onPress={() => setPending({ kind: 'one', id: result.id })}
                      size="sm"
                      variant="tertiary"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  </div>
                </Card.Content>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="mt-10">
        <Card.Content className="text-xs leading-6 text-ink-soft">
          这些记录不是医疗档案，也没有同步到其他设备。如果你在公共设备上使用，离开前请清空报告。
        </Card.Content>
      </Card>

      <ConfirmDialog
        confirmLabel="删除报告"
        description="删除后无法恢复。其他报告和正在进行的测评不受影响。"
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending?.kind === 'one') onDelete(pending.id);
          if (pending?.kind === 'all') onClear();
          setPending(null);
        }}
        open={pending?.kind === 'one'}
        title="删除这份报告？"
      />
      <ConfirmDialog
        confirmLabel="清空报告"
        description="所有已完成报告都会被删除，无法恢复。正在进行的测评进度不受影响。"
        onClose={() => setPending(null)}
        onConfirm={() => {
          onClear();
          setPending(null);
        }}
        open={pending?.kind === 'all'}
        title="清空全部报告？"
      />
    </section>
  );
}
