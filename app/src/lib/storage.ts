import type { ProgressMap, ResultRecord, ScaleId } from '../types';

const PROGRESS_KEY = 'hengjing.progress.v1';
const RESULTS_KEY = 'hengjing.results.v1';
const SCALE_IDS: ScaleId[] = ['pdq4', 'pid5sf', 'asrs18', 'scl90', 'hcl32', 'psqi', 'npd', 'phq9', 'gad7', 'pcl5', 'asrs', 'mdq'];
const memory = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function writeRaw(key: string, value: string) {
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode / full storage / embedded webview. The app still works for
    // this visit, but the user may lose progress after a reload.
  }
}

function removeRaw(key: string) {
  memory.delete(key);
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isScaleId(value: unknown): value is ScaleId {
  return typeof value === 'string' && (SCALE_IDS as string[]).includes(value);
}

export function loadProgress(): ProgressMap {
  const raw = readRaw(PROGRESS_KEY);
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return {};
    const progress: ProgressMap = {};
    for (const id of SCALE_IDS) {
      const candidate = parsed[id];
      if (!isRecord(candidate)) continue;
      if (!isRecord(candidate.answers)) continue;
      const answers: Record<string, number> = {};
      for (const [key, value] of Object.entries(candidate.answers)) {
        if (typeof value === 'number' && Number.isFinite(value)) answers[key] = value;
      }
      progress[id] = {
        testId: id,
        answers,
        currentIndex:
          typeof candidate.currentIndex === 'number' && candidate.currentIndex >= 0
            ? Math.floor(candidate.currentIndex)
            : 0,
        startedAt:
          typeof candidate.startedAt === 'number' ? candidate.startedAt : Date.now(),
        updatedAt:
          typeof candidate.updatedAt === 'number' ? candidate.updatedAt : Date.now(),
      };
    }
    return progress;
  } catch {
    return {};
  }
}

export function saveProgress(progress: ProgressMap) {
  writeRaw(PROGRESS_KEY, JSON.stringify(progress));
}

export function loadResults(): ResultRecord[] {
  const raw = readRaw(RESULTS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is ResultRecord => {
        if (!isRecord(item)) return false;
        return (
          typeof item.id === 'string' &&
          isScaleId(item.testId) &&
          typeof item.createdAt === 'number' &&
          isRecord(item.answers) &&
          isRecord(item.computed)
        );
      })
      .slice(0, 50);
  } catch {
    return [];
  }
}

export function saveResults(results: ResultRecord[]) {
  writeRaw(RESULTS_KEY, JSON.stringify(results.slice(0, 50)));
}

export function clearAllLocalData() {
  removeRaw(PROGRESS_KEY);
  removeRaw(RESULTS_KEY);
}

export function makeResultId(testId: ScaleId): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().split('-')[0]
      : Math.random().toString(36).slice(2, 10);
  return `${testId}-${Date.now().toString(36)}-${random}`;
}
