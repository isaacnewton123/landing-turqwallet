import type { CSSProperties } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HERO_FORMS, TURQ_LINKS } from '../data/turqData';
import type { ParticleModelMode } from '../utils/particleGeometry';

interface HeroSectionProps {
  selectedMode: ParticleModelMode;
  onSelectMode: (mode: ParticleModelMode) => void;
}

const LINE_1 = ['Quantum-safe', 'money.'];
const LINE_2 = ['Ready', 'for', 'AI.'];

export function HeroSection({ selectedMode, onSelectMode }: HeroSectionProps) {
  return (
    <section
      id="top"
      aria-label="Turq Wallet overview"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden px-6 pt-20 pb-6 sm:px-10 sm:pt-24 sm:pb-8"
    >
      {/* Subtle directional readability vignette — keeps 3D sculpture completely open */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060909]/88 via-[#060909]/44 to-transparent lg:inset-y-0 lg:right-auto lg:left-0 lg:w-[58%] lg:bg-gradient-to-r lg:from-[#060909]/85 lg:via-[#060909]/48 lg:to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-start pt-4 pb-6 lg:justify-center lg:py-6">
        <div className="max-w-[600px]">
          <p
            className="hero-appear font-mono-tabular text-[11px] font-medium tracking-[0.22em] text-[#2DD4BF] uppercase"
            style={{ '--d': '80ms' } as CSSProperties}
          >
            Turq Wallet · Live on Stellar Testnet
          </p>

          <h1 className="font-display mt-4 text-[clamp(2.65rem,5.9vw,5.35rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-[#F2F5F4] [text-wrap:balance] sm:mt-5">
            <span className="block">
              {LINE_1.map((word, idx) => (
                <span key={word}>
                  <span className="word-mask">
                    <span
                      className="word-mask-inner"
                      style={{ '--d': `${140 + idx * 85}ms` } as CSSProperties}
                    >
                      {word}
                    </span>
                  </span>
                  {idx < LINE_1.length - 1 ? ' ' : ''}
                </span>
              ))}
            </span>{' '}
            <span className="block text-[#5EEAD4]">
              {LINE_2.map((word, idx) => (
                <span key={word}>
                  <span className="word-mask">
                    <span
                      className="word-mask-inner"
                      style={{ '--d': `${320 + idx * 85}ms` } as CSSProperties}
                    >
                      {word}
                    </span>
                  </span>
                  {idx < LINE_2.length - 1 ? ' ' : ''}
                </span>
              ))}
            </span>
          </h1>

          <p
            className="hero-appear mt-5 max-w-[460px] text-base leading-relaxed text-[#B5C4C1] sm:mt-7 sm:text-lg"
            style={{ '--d': '520ms' } as CSSProperties}
          >
            Calm self-custody that keeps your recovery words on your device and gives every AI
            assistant clear limits.
          </p>

          <div
            className="hero-appear mt-6 flex flex-wrap items-center gap-6 sm:mt-7"
            style={{ '--d': '640ms' } as CSSProperties}
          >
            <a
              href={TURQ_LINKS.webWallet}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#2DD4BF] px-7 py-3.5 text-sm font-semibold text-[#060909] transition-colors hover:bg-[#5EEAD4]"
            >
              Open Web Wallet
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#extension"
              className="editorial-link text-sm font-medium text-[#F2F5F4] transition-colors hover:text-[#5EEAD4]"
            >
              Get Extension
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Interactive 3D Form Switcher + Quiet Scroll Hint */}
      <div
        className="hero-appear relative z-10 mx-auto flex w-full max-w-[1380px] items-center justify-between gap-4 border-t border-[#F2F5F4]/10 pt-5"
        style={{ '--d': '760ms' } as CSSProperties}
      >
        <div
          role="tablist"
          aria-label="3D sculpture view"
          className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start sm:gap-6"
        >
          {HERO_FORMS.map((form, i) => {
            const active = selectedMode === form.id;
            return (
              <button
                key={form.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectMode(form.id)}
                className={`group inline-flex items-center gap-1.5 whitespace-nowrap py-1 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors sm:gap-2 sm:text-xs sm:tracking-[0.14em] ${
                  active ? 'text-[#5EEAD4]' : 'text-[#849693] hover:text-[#F2F5F4]'
                }`}
              >
                <span className="hidden font-mono-tabular text-[10px] opacity-65 sm:inline">
                  0{i + 1}
                </span>
                <span>{form.label}</span>
              </button>
            );
          })}
        </div>

        <a
          href="#story"
          className="hidden shrink-0 items-center gap-2 font-mono-tabular text-[11px] tracking-[0.18em] text-[#849693] uppercase transition-colors hover:text-[#F2F5F4] sm:inline-flex"
        >
          Move light · Scroll
          <ArrowDown className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
