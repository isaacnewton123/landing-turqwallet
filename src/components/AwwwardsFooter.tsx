import { ArrowUpRight } from 'lucide-react';
import { SITE, SOCIAL_LINKS } from '../data/site';

interface AwwwardsFooterProps {
  reducedMotion: boolean;
}

/**
 * Awwwards-style "Footer as Finale" composition:
 * 12-column architectural grid, Social & Ecosystem links, giant edge-to-edge display wordmark,
 * and quiet colophon strip.
 */
export default function AwwwardsFooter({ reducedMotion }: AwwwardsFooterProps) {
  return (
    <footer
      aria-label="Site footer"
      className={`pointer-events-auto relative z-20 flex w-full flex-col justify-between ${
        reducedMotion
          ? 'min-h-[68vh] border-t border-white/12 bg-[#07090D] pt-16 pb-8'
          : 'h-full bg-transparent pt-20 pb-6 sm:pt-28 sm:pb-8 lg:pt-32'
      }`}
    >
      {/* Upper 12-column architectural link grid */}
      <div className="mx-auto grid w-full max-w-[1440px] gap-8 px-5 sm:px-8 md:grid-cols-12 md:gap-8 lg:px-12">
        {/* Col 1-5: Statement & primary actions */}
        <div data-chapter-el className="md:col-span-5">
          <p className="font-mono-tech mb-3 text-xs tracking-[0.14em] text-[#38BDF8] uppercase sm:mb-4">
            Stellar Protocol 30 · Live on Testnet
          </p>
          <p className="font-display max-w-[20ch] text-2xl font-semibold leading-[1.06] tracking-[-0.03em] text-[#EEF2F7] sm:text-3xl lg:text-[2.15rem]">
            Self-custody post-quantum wallet and safe AI-agent controls, open source.
          </p>
          <div className="mt-5 flex flex-nowrap items-center gap-2.5 sm:mt-6 sm:gap-3">
            <a
              href={SITE.appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="turq-btn-primary whitespace-nowrap px-3.5 sm:px-5"
            >
              <span>Launch App</span>
              <ArrowUpRight className="btn-arrow h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={SITE.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="turq-btn-secondary whitespace-nowrap px-3.5 sm:px-5"
            >
              <span>Read Docs</span>
              <ArrowUpRight className="btn-arrow h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Col 7-12: Social Media & Ecosystem (side-by-side 2-col on mobile, 6-col span on desktop) */}
        <div className="grid grid-cols-2 gap-6 md:col-span-6 md:col-start-7 md:gap-8">
          <div data-chapter-el>
            <p className="font-mono-tech mb-2.5 text-[11px] tracking-[0.14em] text-[#94A3B8] uppercase sm:mb-3">
              Social
            </p>
            <ul className="m-0 flex list-none flex-col items-start gap-0 p-0">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="turq-nav-link min-h-[38px] px-0 text-sm"
                  >
                    <span className="nav-label">{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div data-chapter-el>
            <p className="font-mono-tech mb-2.5 text-[11px] tracking-[0.14em] text-[#94A3B8] uppercase sm:mb-3">
              Ecosystem
            </p>
            <ul className="m-0 flex list-none flex-col items-start gap-0 p-0">
              <li>
                <a
                  href={SITE.appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="turq-nav-link min-h-[38px] px-0 text-sm"
                >
                  <span className="nav-label">app.turqwallet.xyz</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="turq-nav-link min-h-[38px] px-0 text-sm"
                >
                  <span className="nav-label">docs.turqwallet.xyz</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Finale composition: giant edge-to-edge brand display & colophon hairline */}
      <div className="mx-auto mt-auto w-full max-w-[1440px] px-5 pt-6 sm:px-8 sm:pt-8 lg:px-12">
        <div
          data-chapter-el
          className="flex items-end justify-between gap-4 border-b border-white/12 pb-5 sm:pb-7"
        >
          <p
            aria-hidden="true"
            className="font-display m-0 select-none font-semibold tracking-[-0.048em] text-[#EEF2F7] whitespace-nowrap"
            style={{
              fontSize: 'clamp(2.85rem, 11.4vw, 10.6rem)',
              lineHeight: 0.9,
              marginLeft: '-0.04em',
            }}
          >
            Turq Wallet
          </p>
          <img
            src={SITE.darkLogoPath}
            alt=""
            width={68}
            height={68}
            className="mb-2 hidden h-12 w-12 shrink-0 object-contain opacity-90 sm:block lg:h-16 lg:w-16"
          />
        </div>

        <div
          data-chapter-el
          className="mt-4 flex flex-col gap-2 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© 2026 {SITE.name}</span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span>Open source (MIT / Apache-2.0)</span>
          </div>
          <p className="font-mono-tech m-0 text-[11px] text-[#94A3B8]">
            Stellar Protocol 30 · ML-DSA-65 · MCP
          </p>
        </div>
      </div>
    </footer>
  );
}
