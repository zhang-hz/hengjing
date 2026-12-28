import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { ASSESSMENTS } from '../app/src/data/assessments';
import { computeResult } from '../app/src/lib/scoring';
import type { Assessment, AssessmentItem } from '../app/src/types';

type Pattern = 'min' | 'max' | 'alternate' | 'random';

function itemOptions(assessment: Assessment, item: AssessmentItem) {
  return item.options ?? assessment.options;
}

function minValue(values: number[]): number {
  return Math.min(...values);
}
function maxValue(values: number[]): number {
  return Math.max(...values);
}

function fixedInputValue(item: AssessmentItem, pattern: Pattern): number {
  if (item.input?.type === 'time') {
    if (item.id === 'psqi-1') return pattern === 'max' ? 23.5 * 60 : pattern === 'alternate' ? 22 * 60 : 23 * 60;
    return pattern === 'max' ? 6.5 * 60 : pattern === 'alternate' ? 6 * 60 : 7 * 60;
  }
  if (item.input?.type === 'number') {
    if (item.id === 'psqi-2') return pattern === 'max' ? 720 : pattern === 'alternate' ? 30 : pattern === 'random' ? 45 : 0;
    if (item.id === 'psqi-4') return pattern === 'max' ? 24 : pattern === 'alternate' ? 6.5 : pattern === 'random' ? 5.5 : 0;
    return item.input.max ?? item.input.min ?? 0;
  }
  return 0;
}

function buildAnswers(assessment: Assessment, pattern: Pattern): Record<string, number> {
  const answers: Record<string, number> = {};
  let seed = 123456789;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  assessment.items.forEach((item, index) => {
    if (item.input) {
      answers[item.id] = fixedInputValue(item, pattern);
      return;
    }
    const values = itemOptions(assessment, item).map((option) => option.value).sort((a, b) => a - b);
    let value = values[0];
    if (pattern === 'max') value = values[values.length - 1];
    if (pattern === 'alternate') value = index % 2 === 0 ? minValue(values) : maxValue(values);
    if (pattern === 'random') value = values[Math.floor(random() * values.length)];
    answers[item.id] = value;
  });
  return answers;
}

const fixtures = [];
for (const assessment of ASSESSMENTS) {
  for (const pattern of ['min', 'max', 'alternate', 'random'] as Pattern[]) {
    const answers = buildAnswers(assessment, pattern);
    fixtures.push({
      testId: assessment.id,
      pattern,
      answers,
      computed: computeResult(assessment, answers),
    });
  }
}
const output = 'internal/scoring/testdata/parity.json';
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, `${JSON.stringify(fixtures, null, 2)}\n`);
console.log(`wrote ${fixtures.length} fixtures to ${output}`);
