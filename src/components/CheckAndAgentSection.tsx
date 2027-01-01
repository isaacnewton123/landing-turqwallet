import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import {
  AGENT_SETUP_PROMPT,
  ASSISTANT_PROMISES,
  LIVE_SURFACES,
  TURQ_LINKS,
} from '../data/turqData';

interface CheckAndAgentSectionProps {
  onModeChange: (mode: 'apps' | 'agent') => void;
}

export function CheckAndAgentSection({ onModeChange }: CheckAndAgentSectionProps) {
  const [tab, setTab] = useState<'apps' | 'agent'>('apps');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  useEffect(() => {
    onModeChange(tab);
  }, [tab, onModeChange]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(AGENT_SETUP_PROMPT);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2200);
    } catch {
      setCopyStatus('error');
      window.setTimeout(() => setCopyStatus('idle'), 2600);
    }
  };

  return (
    <section
      id="check"
      aria-label="Live apps and AI assistant setup"
      className="relative z-10 flex min-h-[100svh] items-center overflow-hidden px-6 py-28 sm:px-10"
    >
      {/* Left readability scrim — leaves RIGHT 3D sculpture completely open */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[62%] bg-gradient-to-r from-[#060909]/92 via-[#060909]/68 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-[1380px]">
        <div className="max-w-[580px] pt-36 lg:pt-0">
          <p
            data-reveal=""
            className="font-mono-tabular text-[11px] font-medium tracking-[0.22em] text-[#2DD4BF] uppercase"
          >
            Live today
          </p>

          <h2 className="font-display mt-5 text-[clamp(2.4rem,5vw,4.4rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-[#F2F5F4]">
            <span data-mask-reveal="">
              <span>Real tools.</span>
            </span>
            <span data-mask-reveal="" style={{ '--reveal-delay': '100ms' } as CSSProperties}>
              <span className="text-[#5EEAD4]">Clear rules.</span>
            </span>
          </h2>

          {/* Minimal Hairline Mode Switcher */}
          <div
            data-reveal=""
            style={{ '--reveal-delay': '140ms' } as CSSProperties}
            role="tablist"
            aria-label="Turq Wallet apps and assistant setup"
            className="mt-8 flex items-center gap-8 border-b border-[#F2F5F4]/14"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'apps'}
              onClick={() => setTab('apps')}
              className={`relative pb-3 text-sm font-medium transition-colors ${
                tab === 'apps' ? 'text-[#F2F5F4]' : 'text-[#849693] hover:text-[#F2F5F4]'
              }`}
            >
              Live Apps
              {tab === 'apps' && (
                <span className="absolute right-0 bottom-0 left-0 h-px bg-[#2DD4BF]" />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'agent'}
              onClick={() => setTab('agent')}
              className={`relative pb-3 text-sm font-medium transition-colors ${
                tab === 'agent' ? 'text-[#F2F5F4]' : 'text-[#849693] hover:text-[#F2F5F4]'
              }`}
            >
              Connect AI
              {tab === 'agent' && (
                <span className="absolute right-0 bottom-0 left-0 h-px bg-[#2DD4BF]" />
              )}
            </button>
          </div>

          {/* Tab Panel 1: Real Live Apps & Safety Check Links */}
          {tab === 'apps' ? (
            <div key="apps-panel" className="act-swap mt-4">
              <div className="divide-y divide-[#F2F5F4]/12 border-b border-[#F2F5F4]/12">
                {LIVE_SURFACES.map((surface) => (
                  <div
                    key={surface.id}
                    className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
                  >
                    <div className="max-w-[390px]">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="font-display text-lg font-medium tracking-tight text-[#F2F5F4] sm:text-xl">
                          {surface.title}
                        </h3>
                        <span className="font-mono-tabular text-[11px] text-[#849693]">
                          {surface.subtitle}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#93A4A1]">
                        {surface.description}
                      </p>
                    </div>

                    <a
                      href={surface.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link shrink-0 self-start text-xs font-medium tracking-wide text-[#5EEAD4] uppercase transition-colors hover:text-[#F2F5F4] sm:mt-1"
                    >
                      {surface.ctaLabel}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-6 text-xs font-medium tracking-wide uppercase">
                <a
                  href={TURQ_LINKS.whitepaper}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link text-[#F2F5F4] transition-colors hover:text-[#5EEAD4]"
                >
                  Read Whitepaper
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={TURQ_LINKS.docs}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link text-[#93A4A1] transition-colors hover:text-[#F2F5F4]"
                >
                  Browse Docs
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            /* Tab Panel 2: Official One-Line AI Assistant Setup */
            <div key="agent-panel" className="act-swap mt-7">
              <p className="text-base leading-relaxed text-[#B5C4C1]">
                Paste this one line into Claude, Cursor, Windsurf, Codex, or OpenCode to connect
                without ever sharing your recovery words.
              </p>

              <div className="mt-5 rounded-xl border border-[#F2F5F4]/16 bg-[#0B1111]/92 p-4 sm:p-5">
                <p className="font-mono-tabular select-all break-words text-xs leading-relaxed text-[#F2F5F4] sm:text-[13px]">
                  {AGENT_SETUP_PROMPT}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#2DD4BF] px-6 py-3 text-xs font-semibold tracking-wide text-[#060909] transition-colors hover:bg-[#5EEAD4]"
                >
                  {copyStatus === 'copied' ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Prompt Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy Setup Prompt
                    </>
                  )}
                </button>

                <a
                  href={TURQ_LINKS.agentSetup}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link text-xs font-medium tracking-wide text-[#F2F5F4] uppercase transition-colors hover:text-[#5EEAD4]"
                >
                  Read Setup Guide
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <p role="status" aria-live="polite" className="mt-2 min-h-[1.25rem] text-xs text-[#93A4A1]">
                {copyStatus === 'copied'
                  ? 'Setup prompt copied to your clipboard.'
                  : copyStatus === 'error'
                    ? 'Could not copy automatically. Select the prompt text above to copy it.'
                    : ''}
              </p>

              <div className="mt-4 divide-y divide-[#F2F5F4]/12 border-y border-[#F2F5F4]/12">
                {ASSISTANT_PROMISES.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col justify-between gap-1 py-3.5 text-sm sm:flex-row sm:items-center sm:gap-4"
                  >
                    <span className="text-[#93A4A1]">{row.label}</span>
                    <span className="font-medium text-[#F2F5F4] sm:text-right">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
