import { Button } from '@heroui/react';
import {
  BookOpen,
  ClipboardList,
  Layers,
  LayoutDashboard,
  Plus,
} from 'lucide-react';
import { ASSESSMENT_BY_ID } from '../data/assessments';
import { navigate } from '../lib/router';
import type { ProgressState } from '../types';
import { AppHeader } from './AppHeader';
import { Brand } from './Brand';

export type AppSection = 'home' | 'npdTools' | 'reports' | 'method';

const NAV: Array<{
  label: string;
  href: string;
  key: AppSection;
  icon: typeof LayoutDashboard;
}> = [
  { label: '测评中心', href: '#/', key: 'home', icon: LayoutDashboard },
  { label: '我的报告', href: '#/reports', key: 'reports', icon: ClipboardList },
  { label: 'NPD 评估', href: '#/npd-tools', key: 'npdTools', icon: Layers },
  { label: '方法学', href: '#/method', key: 'method', icon: BookOpen },
];

export function AppShell({
  active,
  children,
  onStart,
  latestProgress,
}: {
  active?: AppSection;
  children: React.ReactNode;
  onStart: () => void;
  latestProgress?: ProgressState;
}) {
  const latestAssessment = latestProgress ? ASSESSMENT_BY_ID[latestProgress.testId] : undefined;
  const latestAnswered = latestAssessment
    ? latestAssessment.items.filter((item) => latestProgress?.answers[item.id] !== undefined).length
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-hairline bg-surface lg:flex">
        <div className="px-5 pb-5 pt-6">
          <Brand />
        </div>
        <div className="px-4">
          <Button
            className="min-h-10 w-full rounded-xl text-sm"
            fullWidth
            onPress={onStart}
            size="md"
          >
            <Plus className="size-4" />
            开始新评估
          </Button>
        </div>

        <nav aria-label="主导航" className="mt-6 flex-1 px-3">
          <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.16em] text-ink-soft/65">导航</p>
          <div className="grid gap-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              const current = active === item.key;
              return (
                <a
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                    current
                      ? 'bg-sage font-semibold text-ink'
                      : 'text-ink-soft hover:bg-paper hover:text-ink'
                  }`}
                  href={item.href}
                  key={item.key}
                >
                  <Icon className="size-[18px]" strokeWidth={1.8} />
                  {item.label}
                </a>
              );
            })}
          </div>

          {latestProgress && latestAssessment ? (
            <div className="mt-6 px-1">
              <p className="px-2 pb-2 text-[10px] font-semibold tracking-[0.16em] text-ink-soft/65">继续上次</p>
              <button
                className="w-full rounded-2xl border border-hairline bg-paper p-3 text-left transition-colors hover:border-ink/20"
                onClick={() => navigate(`/test/${latestAssessment.id}`)}
                type="button"
              >
                <span className="block text-[11px] text-ink-soft">进行中</span>
                <span className="mt-1 block text-sm font-semibold leading-6 text-ink">
                  {latestAssessment.name}
                </span>
                <span className="mt-1 block text-xs text-ink-soft">
                  {latestAnswered} / {latestAssessment.items.length} 题
                </span>
              </button>
            </div>
          ) : null}
        </nav>

      </aside>

      <div className="lg:pl-[248px]">
        <AppHeader active={active} className="lg:hidden" onStart={onStart} />
        <main className="mx-auto w-full max-w-[1400px] px-4 pb-12 pt-5 sm:px-6 lg:px-8 lg:pt-7">
          {children}
        </main>
        <footer className="no-print border-t border-hairline px-4 py-4 text-[11px] leading-5 text-ink-soft sm:px-6 lg:px-8">
          本工具用于成人自评筛查与健康教育，不提供诊断、治疗或紧急医疗服务。如有紧急危险，请拨打 120 或 110。
        </footer>
      </div>
    </div>
  );
}
