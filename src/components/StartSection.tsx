import { useState, type CSSProperties } from 'react';
import { ArrowUpRight, Download } from 'lucide-react';
import { BROWSER_OPTIONS, TURQ_LINKS, TURQ_SITE } from '../data/turqData';

interface StartSectionProps {
  onOpenExtension: () => void;
}

export function StartSection({ onOpenExtension }: StartSectionProps) {
  const [browserId, setBrowserId] = useState(BROWSER_OPTIONS[0].id);
  const activeBrowser =
    BROWSER_OPTIONS.find((b) => b.id === browserId) ?? BROWSER_OPTIONS[0];
  const isOfficialStore = Boolean(activeBrowser.badge);

  return (
    <section
      id="start"
      aria-label="Get started with Turq Wallet"
      className="relative z-10 flex min-h-[92svh] items-center overflow-hidden px-6 py-28 sm:px-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[60%] bg-gradient-to-r from-[#060909]/90 via-[#060909]/58 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-[1380px]">
        <div className="max-w-[580px] pt-36 lg:pt-0">
          <p
            data-reveal=""
            className="font-mono-tabular text-[11px] font-medium tracking-[0.22em] text-[#2DD4BF] uppercase"
          >
            Get started
          </p>

          <h2 className="font-display mt-5 text-[clamp(2.85rem,6.4vw,5.4rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-[#F2F5F4]">
            <span data-mask-reveal="">
              <span>Own your</span>
            </span>
            <span data-mask-reveal="" style={{ '--reveal-delay': '100ms' } as CSSProperties}>
              <span className="text-[#5EEAD4]">future.</span>
            </span>
          </h2>

          <p
            data-reveal=""
            style={{ '--reveal-delay': '160ms' } as CSSProperties}
            className="mt-6 max-w-[440px] text-base leading-relaxed text-[#B5C4C1] sm:text-lg"
          >
            Open Turq in your browser or install the desktop extension in minutes.
          </p>

          <div
            data-reveal=""
            style={{ '--reveal-delay': '240ms' } as CSSProperties}
            className="mt-9 flex flex-wrap items-center gap-4 sm:gap-6"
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

            <button
              type="button"
              onClick={onOpenExtension}
              className="inline-flex items-center gap-2 rounded-full border border-[#F2F5F4]/24 px-6 py-3.5 text-sm font-medium text-[#F2F5F4] transition-colors hover:border-[#2DD4BF] hover:text-[#5EEAD4]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Get Extension ({TURQ_SITE.releaseVersion})
            </button>

            <a
              href={TURQ_LINKS.turqPulse}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link text-sm font-medium text-[#F2F5F4] transition-colors hover:text-[#5EEAD4]"
            >
              TurqPulse
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <p
            data-reveal=""
            style={{ '--reveal-delay': '280ms' } as CSSProperties}
            className="mt-5 max-w-[480px] text-xs leading-relaxed text-[#93A4A1]"
          >
            Live on Stellar Testnet. Test balances carry no real-world value — never send real
            funds to a Testnet address.
          </p>

          {/* Browser Extension Selector & Install Steps (#extension anchor referenced by Quickstart docs) */}
          <div
            id="extension"
            data-reveal=""
            style={{ '--reveal-delay': '320ms' } as CSSProperties}
            className="mt-12 scroll-mt-24 border-t border-[#F2F5F4]/12 pt-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono-tabular text-[11px] font-medium tracking-[0.18em] text-[#849693] uppercase">
                Browser extension · Install steps
              </p>
              <span className="inline-flex items-center rounded-full border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.06em] text-[#5EEAD4]">
                Live on Edge Add-ons
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Supported browsers"
              className="mt-5 flex flex-wrap items-center gap-5"
            >
              {BROWSER_OPTIONS.map((browser) => {
                const selected = browser.id === activeBrowser.id;
                return (
                  <button
                    key={browser.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setBrowserId(browser.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] uppercase transition-colors ${
                      selected
                        ? 'text-[#5EEAD4] underline underline-offset-4'
                        : 'text-[#849693] hover:text-[#F2F5F4]'
                    }`}
                  >
                    <span>{browser.name}</span>
                    {browser.badge && (
                      <span className="rounded-full border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 px-1.5 py-0.5 text-[9px] font-medium tracking-[0.06em] text-[#5EEAD4] no-underline">
                        Store
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#93A4A1]">{activeBrowser.note}</p>

            <ol
              aria-label={`${activeBrowser.name} install steps`}
              className="mt-5 divide-y divide-[#F2F5F4]/10 border-y border-[#F2F5F4]/10"
            >
              {activeBrowser.steps.map((step, idx) => (
                <li key={step} className="flex items-baseline gap-4 py-3">
                  <span className="font-mono-tabular shrink-0 text-[11px] font-medium text-[#2DD4BF]">
                    0{idx + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-[#D8E2E0]">{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex flex-wrap items-center gap-5">
              <a
                href={activeBrowser.installUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  isOfficialStore
                    ? 'btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#2DD4BF] px-6 py-2.5 text-xs font-semibold tracking-wide text-[#060909] transition-colors hover:bg-[#5EEAD4]'
                    : 'inline-flex items-center gap-2 rounded-full border border-[#F2F5F4]/24 px-5 py-2.5 text-xs font-medium tracking-wide text-[#F2F5F4] transition-colors hover:border-[#2DD4BF] hover:text-[#5EEAD4]'
                }
              >
                {isOfficialStore ? (
                  <>
                    <span>{activeBrowser.ctaLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{activeBrowser.ctaLabel}</span>
                  </>
                )}
              </a>

              {!isOfficialStore && (
                <a
                  href={TURQ_LINKS.securityDisclosure}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link text-xs font-medium text-[#93A4A1] transition-colors hover:text-[#F2F5F4]"
                >
                  How to verify downloads
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-xs font-medium text-[#93A4A1]">
              <a
                href={TURQ_LINKS.quickstart}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link transition-colors hover:text-[#F2F5F4]"
              >
                Quickstart Guide
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={TURQ_LINKS.whitepaper}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link transition-colors hover:text-[#F2F5F4]"
              >
                Whitepaper
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={TURQ_LINKS.docs}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link transition-colors hover:text-[#F2F5F4]"
              >
                Documentation
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
