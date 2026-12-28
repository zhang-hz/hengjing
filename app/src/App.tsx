import { useEffect, useMemo, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { SiteFooter } from './components/SiteFooter';
import { ASSESSMENT_BY_ID } from './data/assessments';
import { APP_VERSION } from './lib/constants';
import { navigate, parseRoute, type AppRoute } from './lib/router';
import { computeResult } from './lib/scoring';
import {
  clearAllLocalData,
  loadProgress,
  loadResults,
  makeResultId,
  saveProgress,
  saveResults,
} from './lib/storage';
import { HomePage } from './pages/HomePage';
import { MethodPage } from './pages/MethodPage';
import { NpdToolsPage } from './pages/NpdToolsPage';
import { ReportsPage } from './pages/ReportsPage';
import { ResultPage } from './pages/ResultPage';
import { TestPage } from './pages/TestPage';
import type {
  Assessment,
  ProgressMap,
  ProgressState,
  ResultRecord,
  ScaleId,
} from './types';

interface ToastState {
  id: number;
  message: string;
}

function routeActive(route: AppRoute): Parameters<typeof AppHeader>[0]['active'] {
  if (route.name === 'home') return 'home';
  if (route.name === 'npdTools') return 'npdTools';
  if (route.name === 'method') return 'method';
  if (route.name === 'reports' || route.name === 'result') return 'reports';
  return undefined;
}

function documentTitle(route: AppRoute): string {
  switch (route.name) {
    case 'home':
      return '衡镜 · 临床心理筛查';
    case 'test':
      return `${ASSESSMENT_BY_ID[route.id]?.name ?? '测评'} · 衡镜`;
    case 'result':
      return '测评报告 · 衡镜';
    case 'reports':
      return '我的报告 · 衡镜';
    case 'method':
      return '方法与边界 · 衡镜';
    case 'npdTools':
      return 'NPD 评估工具 · 衡镜';
    default:
      return '页面不存在 · 衡镜';
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.hash));
  const [progressMap, setProgressMap] = useState<ProgressMap>(() => loadProgress());
  const [results, setResults] = useState<ResultRecord[]>(() => loadResults());
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    document.title = documentTitle(route);
  }, [route]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const latestProgress = useMemo(() => {
    return Object.values(progressMap)
      .filter((item): item is ProgressState => Boolean(item))
      .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  }, [progressMap]);

  function notify(message: string) {
    setToast({ id: Date.now(), message });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }

  function updateProgress(next: ProgressState) {
    setProgressMap((current) => {
      const nextMap = { ...current, [next.testId]: next };
      saveProgress(nextMap);
      return nextMap;
    });
  }

  function releaseProgress(testId: ScaleId) {
    setProgressMap((current) => {
      const nextMap = { ...current };
      delete nextMap[testId];
      saveProgress(nextMap);
      return nextMap;
    });
  }

  function handleStart(testId: ScaleId) {
    const now = Date.now();
    const next: ProgressState = {
      testId,
      answers: {},
      currentIndex: 0,
      startedAt: now,
      updatedAt: now,
    };
    setProgressMap((current) => {
      const nextMap = { ...current, [testId]: next };
      saveProgress(nextMap);
      return nextMap;
    });
  }

  async function handleComplete(
    assessment: Assessment,
    answers: Record<string, number>,
    startedAt: number,
  ) {
    const computed = computeResult(assessment, answers);
    const record: ResultRecord = {
      id: makeResultId(assessment.id),
      testId: assessment.id,
      answers,
      createdAt: Date.now(),
      durationSec: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      computed,
      scoredBy: 'local',
    };

    setResults((current) => {
      const next = [record, ...current].slice(0, 50);
      saveResults(next);
      return next;
    });
    setProgressMap((current) => {
      const next = { ...current };
      delete next[assessment.id];
      saveProgress(next);
      return next;
    });
    navigate(`/result/${record.id}`);
  }

  function handleDeleteResult(id: string) {
    setResults((current) => {
      const next = current.filter((item) => item.id !== id);
      saveResults(next);
      return next;
    });
  }

  function handleClearResults() {
    setResults([]);
    saveResults([]);
  }

  function handleClearAllData() {
    clearAllLocalData();
    setProgressMap({});
    setResults([]);
    notify('本机记录已清除');
  }

  function handleHeaderStart() {
    if (route.name === 'home') {
      document.getElementById('assessments')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    navigate('/');
    window.setTimeout(() => {
      document.getElementById('assessments')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  if (route.name === 'test') {
    const assessment = ASSESSMENT_BY_ID[route.id];
    return (
      <>
        <TestPage
          assessment={assessment}
          notify={notify}
          onComplete={(answers, startedAt) => handleComplete(assessment, answers, startedAt)}
          onExit={() => navigate('/')}
          onRelease={() => releaseProgress(assessment.id)}
          onStart={() => handleStart(assessment.id)}
          onUpdateProgress={updateProgress}
          progress={progressMap[assessment.id]}
        />
        <Toast toast={toast} />
      </>
    );
  }

  const activeResult =
    route.name === 'result' ? results.find((result) => result.id === route.id) : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <AppHeader active={routeActive(route)} onStart={handleHeaderStart} />
      <main className="flex-1">
        {route.name === 'home' ? (
          <HomePage latestProgress={latestProgress} progressMap={progressMap} results={results} />
        ) : null}
        {route.name === 'result' ? (
          activeResult ? (
            <ResultPage assessment={ASSESSMENT_BY_ID[activeResult.testId]} notify={notify} result={activeResult} />
          ) : (
            <NotFoundView
              description="这份报告可能已被删除，或只存在于另一台设备上。"
              title="找不到这份报告"
            />
          )
        ) : null}
        {route.name === 'reports' ? (
          <ReportsPage
            onClear={handleClearResults}
            onDelete={handleDeleteResult}
            results={results}
          />
        ) : null}
        {route.name === 'method' ? (
          <MethodPage onClearAllData={handleClearAllData} />
        ) : null}
        {route.name === 'npdTools' ? <NpdToolsPage /> : null}
        {route.name === 'notFound' ? (
          <NotFoundView description="这个地址不存在，或测评已经下线。" title="页面不存在" />
        ) : null}
      </main>
      <SiteFooter />
      <Toast toast={toast} />
      <span className="sr-only">{APP_VERSION}</span>
    </div>
  );
}

function Toast({ toast }: { toast: ToastState | null }) {
  if (!toast) return null;
  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-[120] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-white/10 bg-ink px-5 py-3 text-sm font-medium text-cream shadow-overlay animate-soft-in"
      key={toast.id}
      role="status"
    >
      {toast.message}
    </div>
  );
}

function NotFoundView({ title, description }: { title: string; description: string }) {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-5 text-center">
      <p className="eyebrow text-copper">404</p>
      <h1 className="mt-5 font-serif text-4xl font-semibold text-ink">{title}</h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-ink-soft">{description}</p>
      <a
        className="mt-8 inline-flex items-center rounded-full bg-pine px-6 py-3 text-sm font-semibold text-cream transition-transform hover:-translate-y-0.5"
        href="#/"
      >
        回到首页
      </a>
    </section>
  );
}
