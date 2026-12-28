import { Link } from '@heroui/react';

export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="20" cy="20" r="18.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M20 10.5v19M10.5 15.5h19M10.5 24.5h19" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
      <circle cx="31.2" cy="8.8" fill="#BC5639" r="4.2" />
    </svg>
  );
}

export function Brand({ className = '' }: { className?: string }) {
  return (
    <Link
      aria-label="衡镜首页"
      className={`group inline-flex items-center gap-3 ${className}`}
      href="#/"
    >
      <span className="grid size-10 place-items-center rounded-full border border-ink/20 text-ink transition-transform duration-300 group-hover:-rotate-6">
        <BrandMark className="size-[34px]" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[1.45rem] font-semibold tracking-[0.06em] text-ink">衡镜</span>
        <span className="mt-1.5 text-[9px] font-semibold tracking-[0.28em] text-ink-soft">HENGJING</span>
      </span>
    </Link>
  );
}
