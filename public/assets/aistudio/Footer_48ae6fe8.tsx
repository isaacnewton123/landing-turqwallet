import { useRef } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SITE } from '../data/site';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface FooterProps {
  onOpenExtension: () => void;
}

export default function Footer({ onOpenExtension }: FooterProps) {
  const footerRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.footer-wordmark-inner', {
          yPercent: 100,
          duration: 0.9,
          ease: 'power4.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.footer-wordmark-mask',
            start: 'top 94%',
            once: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: footerRef },
  );

  return (
    <footer
      ref={footerRef}
      id="start"
      className="relative overflow-hidden bg-[#0c1719] text-[#f6f5f0]"
    >
      <div className="mx-auto max-w-[1320px] px-5 pb-12 pt-20 sm:px-8 sm:pt-28 lg:px-10">
        {/* Closing Call to Action */}
        <div className="flex flex-col justify-between gap-10 border-b border-[#f6f5f0]/[0.14] pb-16 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-num text-xs tracking-[0.08em] text-[#2dd4bf]">
              READY WHEN YOU ARE
            </p>
            <h2 className="mt-4 text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1.03] tracking-[-0.035em] text-[#f6f5f0]">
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
              href={SITE.appUrl}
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

        {/* Navigation columns */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <a
              href="#top"
              className="inline-flex min-h-[44px] items-center gap-2.5 text-[#f6f5f0] no-underline"
            >
              <img
                src={SITE.whiteLogoPath}
                alt="Turq Wallet logo"
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
              <span className="font-display text-base font-semibold tracking-[-0.025em]">
                {SITE.name}
              </span>
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#a6b7ba]">
              Everyday self-custody on Stellar with clear rules for assistants and protection built
              to last.
            </p>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f6f5f0]">
              Product
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              <li>
                <a
                  href={SITE.appUrl}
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
                  href={SITE.pulseUrl}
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
                  className="inline-flex min-h-[44px] items-center text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  Browser Extension
                </button>
              </li>
              <li>
                <a
                  href={SITE.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f6f5f0]">
              Community
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              <li>
                <a
                  href={SITE.social.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>X / Twitter</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE.social.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>Discord</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE.social.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>Telegram</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f6f5f0]">
              Support
            </p>
            <a
              href={`mailto:${SITE.supportEmail}`}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{SITE.supportEmail}</span>
            </a>
            <p className="mt-2 text-xs leading-relaxed text-[#a6b7ba]">
              Questions about setup, browser packages, or moving an older account? Write to us
              anytime.
            </p>
          </div>
        </div>

        {/* Baseline-masked giant wordmark */}
        <div
          aria-hidden="true"
          className="footer-wordmark-mask overflow-hidden border-t border-[#f6f5f0]/[0.12] pt-6"
        >
          <p className="footer-wordmark-inner font-display select-none text-[clamp(3.6rem,15.5vw,13.5rem)] font-medium leading-[0.88] tracking-[-0.045em] text-[#f6f5f0]/[0.92]">
            Turq <span className="font-editorial italic font-normal text-[#2dd4bf]">Wallet</span>
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#f6f5f0]/[0.1] pt-6 text-xs text-[#a6b7ba]">
          <p>© 2026 Turq Wallet. Built for Stellar.</p>
          <p className="font-mono-num">Extension release {SITE.releaseVersion}</p>
        </div>
      </div>
    </footer>
  );
}
