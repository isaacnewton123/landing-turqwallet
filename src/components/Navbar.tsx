import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { TURQ_LINKS } from '../data/turqData';
import { CHAPTERS, type ChapterId } from '../utils/scrollChoreography';

interface NavbarProps {
  activeChapter: ChapterId;
}

const NAV_CHAPTERS = CHAPTERS.filter((c) => c.id !== 'hero');

export function Navbar({ activeChapter }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#F2F5F4]/[0.06] bg-[#060909]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-6 sm:px-10">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[#F2F5F4] transition-opacity hover:opacity-85"
          aria-label="Turq Wallet home"
        >
          <img
            src="/assets/aistudio/dark-mode-logo-128_8962133e.webp"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 -ml-1.5 object-contain"
            aria-hidden="true"
          />
          <span className="font-display text-lg font-semibold tracking-tight">Turq</span>
        </a>

        {/* Zone 2: Chapter Navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {NAV_CHAPTERS.map((item) => {
            const isActive = activeChapter === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`relative whitespace-nowrap py-1 text-xs font-medium tracking-[0.12em] uppercase transition-colors ${
                  isActive ? 'text-[#F2F5F4]' : 'text-[#93A4A1] hover:text-[#F2F5F4]'
                }`}
              >
                {item.navLabel}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-px bg-[#2DD4BF] transition-transform duration-300 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
          <a
            href={TURQ_LINKS.docs}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap py-1 text-xs font-medium tracking-[0.12em] uppercase text-[#93A4A1] transition-colors hover:text-[#F2F5F4]"
          >
            Docs
            <ArrowUpRight className="h-3 w-3 opacity-75" aria-hidden="true" />
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href={TURQ_LINKS.webWallet}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shimmer hidden sm:inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#2DD4BF] px-4 py-2 text-xs font-semibold tracking-wide text-[#060909] transition-colors hover:bg-[#5EEAD4]"
          >
            Open Wallet
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F2F5F4]/15 text-[#F2F5F4] lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#F2F5F4]/10 bg-[#060909]/96 px-6 py-6 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-4">
            {NAV_CHAPTERS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between border-b border-[#F2F5F4]/8 pb-3 text-base font-medium text-[#F2F5F4]"
              >
                <span>{item.navLabel}</span>
                <span className="font-mono-tabular text-xs text-[#2DD4BF]">{item.indexLabel}</span>
              </a>
            ))}
            <a
              href={TURQ_LINKS.docs}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between border-b border-[#F2F5F4]/8 pb-3 text-base font-medium text-[#F2F5F4]"
            >
              <span>Documentation</span>
              <ArrowUpRight className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
            </a>
            <a
              href={TURQ_LINKS.webWallet}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#2DD4BF] px-5 py-3 text-sm font-semibold text-[#060909]"
            >
              Open Web Wallet
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
