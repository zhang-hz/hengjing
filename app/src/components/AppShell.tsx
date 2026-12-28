import { useState } from 'react';
import { Button, Drawer } from '@heroui/react';
import {
  BookOpen,
  ClipboardList,
  Gauge,
  Layers,
  LayoutDashboard,
  Menu,
  Plus,
} from 'lucide-react';
import { navigate } from '../lib/router';
import { Brand } from './Brand';

export type AppSection = 'home' | 'npdTools' | 'reports' | 'method';

const NAV: Array<{
  label: string;
  path: string;
  key: AppSection;
  icon: typeof LayoutDashboard;
}> = [
  { label: '测评中心', path: '/', key: 'home', icon: Gauge },
  { label: '我的报告', path: '/reports', key: 'reports', icon: ClipboardList },
  { label: 'NPD 评估', path: '/npd-tools', key: 'npdTools', icon: Layers },
  { label: '方法学', path: '/method', key: 'method', icon: BookOpen },
];

export function AppShell({
  active,
  children,
  onStart,
}: {
  active?: AppSection;
  children: React.ReactNode;
  onStart: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  function go(path: string) {
    setMenuOpen(false);
    navigate(path);
  }

  return (
    <div className="min-h-screen bg-background">
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-hairline bg-surface lg:flex">
        <div className="px-5 pb-5 pt-6">
          <Brand />
        </div>
        <div className="px-4">
          <Button
            className="min-h-10 w-full"
            fullWidth
            onPress={onStart}
            size="md"
          >
            <Plus className="size-4" />
            开始新评估
          </Button>
        </div>

        <nav aria-label="主导航" className="mt-6 flex-1 px-3">
          <div className="grid gap-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  className="justify-start"
                  fullWidth
                  key={item.key}
                  onPress={() => go(item.path)}
                  size="md"
                  variant={active === item.key ? 'secondary' : 'ghost'}
                >
                  <Icon className="size-[18px]" strokeWidth={1.8} />
                  {item.label}
                </Button>
              );
            })}
          </div>
        </nav>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="no-print sticky top-0 z-40 flex h-[64px] items-center justify-between border-b border-hairline bg-background/92 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
          <Brand />
          <Button
            aria-label="打开导航"
            isIconOnly
            onPress={() => setMenuOpen(true)}
            size="sm"
            variant="tertiary"
          >
            <Menu className="size-5" />
          </Button>
        </header>

        <Drawer.Backdrop isOpen={menuOpen} onOpenChange={setMenuOpen}>
          <Drawer.Content placement="left">
            <Drawer.Dialog>
              <Drawer.CloseTrigger />
              <Drawer.Header>
                <Drawer.Heading>导航</Drawer.Heading>
              </Drawer.Header>
              <Drawer.Body>
                <nav aria-label="移动端导航" className="flex flex-col gap-2">
                  {NAV.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Button
                        className="justify-start"
                        fullWidth
                        key={item.key}
                        onPress={() => go(item.path)}
                        size="lg"
                        variant={active === item.key ? 'secondary' : 'ghost'}
                      >
                        <Icon className="size-5" strokeWidth={1.8} />
                        {item.label}
                      </Button>
                    );
                  })}
                </nav>
                <Button
                  className="mt-6 w-full"
                  fullWidth
                  onPress={() => {
                    setMenuOpen(false);
                    onStart();
                  }}
                  size="lg"
                >
                  <Plus className="size-4" />
                  开始新评估
                </Button>
              </Drawer.Body>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>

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
