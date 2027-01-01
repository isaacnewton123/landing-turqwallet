import { ArrowUpRight, Mail } from 'lucide-react';
import { TURQ_LINKS, TURQ_SITE } from '../data/turqData';

interface FooterProps {
  onOpenExtension: () => void;
}

const RESOURCE_LINKS = [
  { label: 'Documentation', href: TURQ_LINKS.docs },
  { label: 'Whitepaper', href: TURQ_LINKS.whitepaper },
  { label: 'Quickstart', href: TURQ_LINKS.quickstart },
  { label: 'Release Notes', href: TURQ_LINKS.changelog },
] as const;

const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: TURQ_LINKS.privacyPolicy },
  { label: 'Terms of Service', href: TURQ_LINKS.termsOfService },
  { label: 'Risk Disclosure', href: TURQ_LINKS.riskDisclosure },
  { label: 'Security & Disclosure', href: TURQ_LINKS.securityDisclosure },
] as const;

export function Footer({ onOpenExtension }: FooterProps) {
  return (
    <footer className="relative z-20 overflow-hidden border-t border-[#f6f5f0]/[0.08] bg-[#0c1719] text-[#f6f5f0]">
      <div className="mx-auto max-w-[1320px] px-5 pb-12 pt-20 sm:px-8 sm:pt-28 lg:px-10">
        {/* Closing Call to Action */}
        <div className="flex flex-col justify-between gap-10 border-b border-[#f6f5f0]/[0.14] pb-16 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-num text-xs tracking-[0.08em] text-[#2dd4bf]">
              READY WHEN YOU ARE
            </p>
            <h2 className="font-display mt-4 text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1.03] tracking-[-0.035em] text-[#f6f5f0]">
              A quieter way to hold{' '}
              <span className="font-editorial italic font-normal text-[#f6f5f0]">
                Stellar.
              </span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#a6b7ba]">
              Open Turq directly in your browser or install the desktop extension on Chrome, Brave,
              Edge, Opera, or Firefox.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={TURQ_LINKS.webWallet}
              target="_blank"
              rel="noopener noreferrer"
              className="turq-btn-light"
            >
              <span>Open Web Wallet</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onOpenExtension}
              className="turq-btn-outline-dark"
            >
              <span>Get Browser Extension</span>
            </button>
          </div>
        </div>

        {/* Navigation columns — every link verified against Turq Wallet docs */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-3">
            <a
              href="#top"
              className="inline-flex min-h-[44px] items-center gap-2.5 text-[#f6f5f0] no-underline transition-opacity hover:opacity-85"
            >
              <img
                src={TURQ_SITE.whiteLogoPath}
                alt="Turq Wallet logo"
                width={32}
                height={32}
                className="h-8 w-8 -ml-1 object-contain"
              />
              <span className="font-display text-base font-semibold tracking-[-0.025em]">
                {TURQ_SITE.name}
              </span>
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#a6b7ba]">
              Calm self-custody on Stellar with clear limits for AI assistants and protection built
              for the years ahead.
            </p>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#93A4A1]">
              Live on Stellar Testnet. Test balances carry no real-world value.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
              <a
                href={TURQ_LINKS.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
              >
                <span>Telegram</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={TURQ_LINKS.x}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
              >
                <span>X</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f6f5f0]">
              Product
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              <li>
                <a
                  href={TURQ_LINKS.webWallet}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>Web Wallet</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={TURQ_LINKS.turqPulse}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>TurqPulse</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenExtension}
                  className="inline-flex min-h-[44px] items-center text-left text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  Browser Extension
                </button>
              </li>
              <li>
                <a
                  href={TURQ_LINKS.agentSetup}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>AI Setup Guide</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f6f5f0]">
              Resources
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              {RESOURCE_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f6f5f0]">
              Trust &amp; Legal
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              {LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f6f5f0]">
              Support
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              <li>
                <a
                  href={`mailto:${TURQ_SITE.supportEmail}`}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{TURQ_SITE.supportEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href={TURQ_LINKS.supportPage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>Help Center</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={TURQ_LINKS.serviceStatus}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>Service Status</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={TURQ_LINKS.issues}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>Report an Issue</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-[#93A4A1]">
              Support will never ask for your 24 recovery words or password.
            </p>
          </div>
        </div>

        {/* Baseline-masked giant wordmark */}
        <div
          aria-hidden="true"
          data-mask-reveal=""
          className="footer-wordmark-mask overflow-hidden border-t border-[#f6f5f0]/[0.12] pt-6"
        >
          <p className="footer-wordmark-inner font-display select-none text-[clamp(3.6rem,15.5vw,13.5rem)] font-medium leading-[0.88] tracking-[-0.045em] text-[#f6f5f0]/[0.92]">
            Turq <span className="font-editorial italic font-normal text-[#2dd4bf]">Wallet</span>
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#f6f5f0]/[0.1] pt-6 text-xs text-[#a6b7ba]">
          <p>© 2027 Turq Wallet. Live on Stellar Testnet.</p>
          <p className="font-mono-num">Extension release {TURQ_SITE.releaseVersion}</p>
        </div>
      </div>
    </footer>
  );
}
