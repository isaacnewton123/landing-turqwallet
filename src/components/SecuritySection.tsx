import type { CSSProperties } from 'react';
import { SECURITY_PILLARS } from '../data/turqData';

export function SecuritySection() {
  return (
    <section
      id="security"
      aria-label="How Turq protects your keys"
      className="relative z-10 flex min-h-[100svh] items-center overflow-hidden px-6 py-28 sm:px-10"
    >
      {/* Subtle right-side readability scrim — leaves LEFT 3D Shield completely open */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[58%] bg-gradient-to-l from-[#060909]/88 via-[#060909]/56 to-transparent"
      />

      <div className="relative mx-auto grid w-full max-w-[1380px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left half stays open for the gliding 3D dot-particle Shield */}
        <div className="hidden lg:block lg:col-span-6" aria-hidden="true" />

        {/* Right half: Opposing horizontal slide-in + crisp 3-step promise */}
        <div className="pt-44 lg:col-span-6 lg:pt-0 lg:pl-8">
          <p
            data-slide-x="left"
            className="font-mono-tabular text-[11px] font-medium tracking-[0.22em] text-[#2DD4BF] uppercase"
          >
            How it works
          </p>

          <h2 className="font-display mt-5 text-[clamp(2.5rem,5.2vw,4.6rem)] font-semibold leading-[0.97] tracking-[-0.035em] text-[#F2F5F4]">
            <span data-mask-reveal="">
              <span>Simple by</span>
            </span>
            <span data-mask-reveal="" style={{ '--reveal-delay': '100ms' } as CSSProperties}>
              <span className="text-[#5EEAD4]">design.</span>
            </span>
          </h2>

          <p
            data-slide-x="right"
            style={{ '--reveal-delay': '160ms' } as CSSProperties}
            className="mt-5 max-w-[460px] text-base leading-relaxed text-[#B5C4C1] sm:text-lg"
          >
            One 24-word backup. Zero server custody. No trackers or data selling.
          </p>

          <div className="mt-10 space-y-0">
            {SECURITY_PILLARS.map((pillar, idx) => (
              <div key={pillar.num} className="relative py-5">
                <div
                  data-draw-rule=""
                  style={{ '--reveal-delay': `${120 + idx * 100}ms` } as CSSProperties}
                  className="absolute top-0 right-0 left-0 h-px bg-[#F2F5F4]/14"
                  aria-hidden="true"
                />

                <div
                  data-slide-x={idx % 2 === 0 ? 'right' : 'left'}
                  style={{ '--reveal-delay': `${160 + idx * 100}ms` } as CSSProperties}
                  className="flex items-baseline gap-6"
                >
                  <span className="font-mono-tabular text-xs font-medium text-[#2DD4BF]">
                    {pillar.num}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-medium tracking-tight text-[#F2F5F4] sm:text-2xl">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#93A4A1] sm:text-base">
                      {pillar.line}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            <div
              data-draw-rule=""
              style={{ '--reveal-delay': '520ms' } as CSSProperties}
              className="h-px w-full bg-[#F2F5F4]/14"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
