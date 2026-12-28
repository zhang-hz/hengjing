import type { ComputedResult, ScaleId } from '../types';

interface ScoreResponse {
  computed?: ComputedResult;
  scoredBy?: string;
}

/**
 * The embedded app calls the Go service for scoring. A static/offline build
 * falls back to the browser scorer on the caller side.
 */
export async function requestServerScore(
  testId: ScaleId,
  answers: Record<string, number>,
): Promise<ComputedResult | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch('/api/score', {
      body: JSON.stringify({ testId, answers }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as ScoreResponse;
    if (payload.scoredBy !== 'server' || !payload.computed) return null;
    if (typeof payload.computed.score !== 'number') return null;
    return payload.computed;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}
