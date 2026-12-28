import { Button, Card, Chip, ProgressBar, Table } from '@heroui/react';
import { ArrowRight, FileText, Play } from 'lucide-react';
import { AssessmentIcon } from '../components/Icon';
import { ASSESSMENTS, ASSESSMENT_BY_ID } from '../data/assessments';
import { navigate } from '../lib/router';
import type { ProgressMap, ProgressState, ResultRecord } from '../types';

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
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
            测评中心
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">选择一项测评开始，或继续未完成的记录。</p>
        </div>
        <Button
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

      {latestProgress ? <ContinuePanel progress={latestProgress} /> : null}

      <section className="mt-6 scroll-mt-24" id="assessments">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-ink">测评目录</h2>
          <span className="text-xs text-ink-soft">{ASSESSMENTS.length} 项</span>
        </div>

        <div className="mt-3">
          <Table>
            <Table.ScrollContainer>
              <Table.Content aria-label="测评目录" className="xl:min-w-[860px]">
                <Table.Header>
                  <Table.Column isRowHeader>测评</Table.Column>
                  <Table.Column className="hidden xl:table-cell">类别</Table.Column>
                  <Table.Column className="hidden xl:table-cell">题量 / 用时</Table.Column>
                  <Table.Column className="hidden xl:table-cell">定位</Table.Column>
                  <Table.Column className="hidden xl:table-cell">状态</Table.Column>
                  <Table.Column className="text-end">操作</Table.Column>
                </Table.Header>
                <Table.Body>
                  {ASSESSMENTS.map((assessment) => {
                    const progress = progressMap[assessment.id];
                    const latestResult = results.find((result) => result.testId === assessment.id);
                    const total = assessment.items.length;
                    const answered = assessment.items.filter(
                      (item) => progress?.answers[item.id] !== undefined,
                    ).length;
                    const actionLabel = progress ? '继续' : latestResult ? '再测' : '开始';

                    return (
                      <Table.Row id={assessment.id} key={assessment.id}>
                        <Table.Cell>
                          <div className="flex items-center gap-2.5">
                            <AssessmentIcon
                              className="size-5 shrink-0"
                              name={assessment.icon}
                            />
                            <div>
                              <p className="font-medium text-ink">{assessment.name}</p>
                              <p className="mt-0.5 text-[11px] text-ink-soft">{assessment.code}</p>
                              <p className="mt-0.5 text-[11px] text-ink-soft xl:hidden">
                                {assessment.facts.items} · {assessment.facts.minutes}
                              </p>
                            </div>
                          </div>
                        </Table.Cell>
                        <Table.Cell className="hidden xl:table-cell">{assessment.category}</Table.Cell>
                        <Table.Cell className="hidden xl:table-cell">
                          {assessment.facts.items}
                          <br />
                          {assessment.facts.minutes}
                        </Table.Cell>
                        <Table.Cell className="hidden xl:table-cell">
                          <Chip color="default" size="sm" variant="soft">
                            {assessment.roleLabel}
                          </Chip>
                        </Table.Cell>
                        <Table.Cell className="hidden xl:table-cell">
                          {progress ? (
                            <div>
                              <p className="text-xs font-medium text-ink">进行中</p>
                              <p className="mt-1 text-[11px] text-ink-soft">
                                已答 {answered} / {total} 题
                              </p>
                            </div>
                          ) : latestResult ? (
                            <div>
                              <p className="text-xs font-medium text-ink">
                                {assessment.resultView === 'pid5sf'
                                  ? '维度剖面已生成'
                                  : assessment.resultView === 'asrs18'
                                    ? `6 项筛查 ${latestResult.computed.score} / 6`
                                    : `上次 ${latestResult.computed.score} / ${assessment.maxScore}`}
                              </p>
                              <Button
                                onPress={() => navigate(`/result/${latestResult.id}`)}
                                size="sm"
                                variant="ghost"
                              >
                                <FileText className="size-3" />
                                查看报告
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-ink-soft">未开始</span>
                          )}
                        </Table.Cell>
                        <Table.Cell>
                          <div className="flex justify-end">
                            <Button
                              onPress={() => navigate(`/test/${assessment.id}`)}
                              size="sm"
                              variant="secondary"
                            >
                              {actionLabel}
                              <ArrowRight className="size-3.5" />
                            </Button>
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    );
                  })}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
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
    <Card className="mt-4">
      <Card.Content className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-soft">继续上次</p>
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
          <Button onPress={() => navigate(`/test/${assessment.id}`)} size="sm">
            继续作答
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </Card.Content>
    </Card>
  );
}
