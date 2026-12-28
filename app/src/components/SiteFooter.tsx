import { Brand } from './Brand';

export function SiteFooter() {
  return (
    <footer className="no-print mt-16 border-t border-hairline bg-paper-deep/55">
      <div className="mx-auto max-w-[1220px] px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div>
            <Brand />
            <p className="mt-4 max-w-sm text-sm leading-7 text-ink-soft">
              把感受整理成可以讨论的线索。筛查不是诊断，结果也不能替代专业评估。
            </p>
          </div>
          <nav aria-label="页脚导航" className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm text-ink-soft">
            <a className="transition-colors hover:text-ink" href="#/">首页</a>
            <a className="transition-colors hover:text-ink" href="#/reports">我的报告</a>
            <a className="transition-colors hover:text-ink" href="#/method">方法学</a>
            <a className="transition-colors hover:text-ink" href="#/npd-tools">NPD 评估工具</a>
          </nav>
        </div>
        <div className="mt-9 flex flex-col gap-2 border-t border-hairline/80 pt-5 text-xs leading-6 text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>本工具用于成人自评筛查与健康教育，不提供诊断、治疗或紧急医疗服务。</p>
          <p>如你正处于危机，请拨打 12356、120 或 110，或前往最近医院急诊。</p>
        </div>
      </div>
    </footer>
  );
}
