import { ArrowUpRight } from 'lucide-react';
import { SITE, TOP_NAV_LINKS } from '../data/site';

interface HeaderProps {
  activeIndex: number;
  onSelectChapter: (index: number) => void;
  reducedMotion: boolean;
}

export default function Header({
  activeIndex,
  onSelectChapter,
  reducedMotion,
}: HeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-white/[0.08] bg-[#07090D]/92">
      <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 md:h-16 lg:px-12">
        {/* Zone 1: Brand lockup */}
        {reducedMotion ? (
          <a href="#vault" className="turq-brand-link">
            <img
              src={SITE.darkLogoPath}
              alt="Turq Wallet emblem"
              width={28}
              height={28}
              className="h-7 w-7 object-contain"
            />
            <span className="font-display text-base font-semibold tracking-[-0.02em] text-[#EEF2F7]">
              {SITE.name}
            </span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onSelectChapter(0)}
            className="turq-brand-link"
            aria-label="Turq Wallet home, return to first chapter"
          >
            <img
              src={SITE.darkLogoPath}
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 object-contain"
            />
            <span className="font-display text-base font-semibold tracking-[-0.02em] text-[#EEF2F7]">
              {SITE.name}
            </span>
          </button>
        )}

        {/* Zone 2: Clean single-line chapter & docs nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {TOP_NAV_LINKS.map((item) => {
            if ('href' in item) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="turq-nav-link"
                >
                  <span className="nav-label">{item.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </a>
              );
            }

            if (reducedMotion) {
              const targetIds = [
                'vault',
                'local-keys',
                'ai-agents',
                'safeguards',
                'quantum-core',
                'ecosystem',
              ];
              return (
                <a
                  key={item.label}
                  href={`#${targetIds[item.chapterIndex]}`}
                  className="turq-nav-link"
                >
                  <span className="nav-label">{item.label}</span>
                </a>
              );
            }

            const isCurrent =
              (item.chapterIndex === 0 && activeIndex <= 1) ||
              (item.chapterIndex === 2 && (activeIndex === 2 || activeIndex === 3)) ||
              (item.chapterIndex === 4 && activeIndex >= 4 && activeIndex <= 5);

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onSelectChapter(item.chapterIndex)}
                aria-current={isCurrent ? 'step' : undefined}
                className="turq-nav-link"
              >
                <span className="nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA (+ quiet Docs link on small mobile) */}
        <div className="flex items-center gap-3">
          <a
            href={SITE.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="turq-nav-link md:hidden"
          >
            <span className="nav-label">Docs</span>
          </a>

          <a
            href={SITE.appUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="turq-btn-primary px-4 py-2 text-xs sm:px-5 sm:text-sm"
          >
            <span>Launch App</span>
            <ArrowUpRight className="btn-arrow h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
