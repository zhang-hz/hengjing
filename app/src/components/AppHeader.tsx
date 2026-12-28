import { useEffect, useState } from 'react';
import { Button } from '@heroui/react';
import { Menu, X } from 'lucide-react';
import { Brand } from './Brand';

type HeaderSection = 'home' | 'npdTools' | 'reports' | 'method';

const NAV: Array<{ label: string; href: string; key: HeaderSection }> = [
  { label: '首页', href: '#/', key: 'home' },
  { label: 'NPD 评估', href: '#/npd-tools', key: 'npdTools' },
  { label: '我的报告', href: '#/reports', key: 'reports' },
  { label: '方法学', href: '#/method', key: 'method' },
];

export function AppHeader({
  active,
  onStart,
  className = '',
}: {
  active?: HeaderSection;
  onStart: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return (
    <header
      className={`no-print sticky top-0 z-40 border-b border-hairline/80 bg-background/92 backdrop-blur-xl ${className}`}
    >
      <div className="mx-auto flex h-[74px] max-w-[1220px] items-center justify-between px-5 sm:px-8">
        <Brand />

        <nav aria-label="主导航" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <a
              className={`relative rounded-full px-4 py-2 text-sm transition-colors ${
                active === item.key
                  ? 'font-semibold text-ink'
                  : 'text-ink-soft hover:text-ink'
              }`}
              href={item.href}
              key={item.key}
            >
              {item.label}
              {active === item.key ? (
                <span className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-copper" />
              ) : null}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            className="hidden min-h-10 rounded-full px-5 text-sm sm:inline-flex"
            onPress={onStart}
            size="sm"
          >
            开始测评
          </Button>
          <Button
            aria-expanded={open}
            aria-label={open ? '关闭菜单' : '打开菜单'}
            className="rounded-full text-ink lg:hidden"
            isIconOnly
            onPress={() => setOpen((value) => !value)}
            size="sm"
            variant="tertiary"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open ? (
        <>
          <button
            aria-label="关闭菜单"
            className="fixed inset-0 top-[74px] z-30 bg-ink/10 backdrop-blur-[2px] lg:hidden"
            onClick={() => setOpen(false)}
            type="button"
          />
          <div className="absolute right-4 top-[82px] z-40 w-[min(19rem,calc(100vw-2rem))] rounded-[1.5rem] border border-hairline bg-cream p-2 shadow-overlay lg:hidden">
            {NAV.map((item) => (
              <a
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm transition-colors ${
                  active === item.key
                    ? 'bg-sage/60 font-semibold text-ink'
                    : 'text-ink-soft hover:bg-paper'
                }`}
                href={item.href}
                key={item.key}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <Button
              className="mt-2 min-h-10 rounded-xl"
              fullWidth
              onPress={() => {
                setOpen(false);
                onStart();
              }}
              size="sm"
            >
              开始测评
            </Button>
          </div>
        </>
      ) : null}
    </header>
  );
}
