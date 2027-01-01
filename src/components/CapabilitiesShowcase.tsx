import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MANIFESTO_TEXT,
  PINNED_STORY_ACTS,
  STORY_METRICS,
} from '../data/turqData';
import {
  computeLitWordCount,
  computePinnedStep,
  getPinnedActCenterProgress,
} from '../utils/scrollChoreography';
import type { LiveStageControlRef } from './TurqParticleStage';

gsap.registerPlugin(ScrollTrigger);

interface CapabilitiesShowcaseProps {
  controlRef: React.MutableRefObject<LiveStageControlRef>;
}

const MANIFESTO_WORDS = MANIFESTO_TEXT.split(' ');
const PIN_SCROLL_VIEWPORTS = 2.6;

export function CapabilitiesShowcase({ controlRef }: CapabilitiesShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const manifestoRef = useRef<HTMLDivElement | null>(null);
  const pinnedRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const actPanelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const numeralRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressPctRef = useRef<HTMLSpanElement | null>(null);
  const storyTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeAct, setActiveAct] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const actCount = PINNED_STORY_ACTS.length;
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const reduce = Boolean(context.conditions?.reduce);
        setPrefersReducedMotion(reduce);

        const applyLitWords = (litCount: number) => {
          for (let i = 0; i < MANIFESTO_WORDS.length; i++) {
            const span = wordRefs.current[i];
            if (!span) continue;
            span.dataset.lit = i < litCount ? '1' : '0';
          }
        };

        if (reduce) {
          applyLitWords(MANIFESTO_WORDS.length);
          storyTriggerRef.current = null;
          controlRef.current.pinnedStepIndex = 0;
          controlRef.current.pinnedSectionProgress = 0;
          controlRef.current.pinnedBurst = 0;
          return;
        }

        // Part 1: Scroll-lit manifesto
        if (manifestoRef.current) {
          applyLitWords(4);
          let lastLit = 4;
          ScrollTrigger.create({
            trigger: manifestoRef.current,
            start: 'top 82%',
            end: 'bottom 36%',
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const nextLit = computeLitWordCount(self.progress, MANIFESTO_WORDS.length);
              if (nextLit !== lastLit) {
                lastLit = nextLit;
                applyLitWords(nextLit);
              }
            },
          });
        }

        // Part 2: Smoothly scrubbed pinned 4-act showcase (referensi/questpad-landing-with-GSAP feel)
        // Zero scroll-jacking: visitors scroll freely forward or backward with silky `scrub: 1` inertia.
        if (pinnedRef.current) {
          const panels = actPanelRefs.current;
          const numerals = numeralRefs.current;

          // Seed initial visibility: Act 01 rests clearly on entry; Acts 02-04 wait gently below
          panels.forEach((panel, i) => {
            if (!panel) return;
            gsap.set(panel, {
              autoAlpha: i === 0 ? 1 : 0,
              y: i === 0 ? 0 : 42,
              scale: i === 0 ? 1 : 0.97,
              force3D: true,
            });
          });
          numerals.forEach((num, i) => {
            if (!num) return;
            gsap.set(num, {
              autoAlpha: i === 0 ? 0.7 : 0,
              y: i === 0 ? 0 : 28,
              force3D: true,
            });
          });
          if (progressBarRef.current) {
            gsap.set(progressBarRef.current, { scaleX: 0, force3D: true });
          }

          let lastAct = 0;
          let lastPct = -1;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: pinnedRef.current,
              start: 'top top',
              end: () => `+=${Math.round(window.innerHeight * PIN_SCROLL_VIEWPORTS)}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const progress = self.progress;
                const { index, transitionBurst } = computePinnedStep(progress, actCount);

                controlRef.current.pinnedStepIndex = index;
                controlRef.current.pinnedSectionProgress = progress;
                controlRef.current.pinnedBurst = transitionBurst;

                if (index !== lastAct) {
                  lastAct = index;
                  setActiveAct(index);
                }

                const pct = Math.round(progress * 100);
                if (pct !== lastPct && progressPctRef.current) {
                  lastPct = pct;
                  progressPctRef.current.textContent = `${pct}%`;
                }
              },
            },
          });

          storyTriggerRef.current = tl.scrollTrigger ?? null;

          // Linear overall progress bar spanning the full 4-act timeline (0..4)
          if (progressBarRef.current) {
            tl.fromTo(
              progressBarRef.current,
              { scaleX: 0 },
              { scaleX: 1, duration: actCount, ease: 'none' },
              0
            );
          }

          // Smooth overlapping act choreography: each act gets generous reading room,
          // then glides upward while the next act rises effortlessly into place.
          for (let i = 0; i < actCount - 1; i++) {
            const transitionStart = i + 0.68;
            const currentPanel = panels[i];
            const nextPanel = panels[i + 1];
            const currentNum = numerals[i];
            const nextNum = numerals[i + 1];

            if (currentPanel) {
              tl.to(
                currentPanel,
                {
                  autoAlpha: 0,
                  y: -36,
                  scale: 0.97,
                  duration: 0.42,
                  ease: 'power2.inOut',
                },
                transitionStart
              );
            }
            if (currentNum) {
              tl.to(
                currentNum,
                {
                  autoAlpha: 0,
                  y: -26,
                  duration: 0.42,
                  ease: 'power2.inOut',
                },
                transitionStart
              );
            }
            if (nextPanel) {
              tl.fromTo(
                nextPanel,
                { autoAlpha: 0, y: 42, scale: 0.97 },
                {
                  autoAlpha: 1,
                  y: 0,
                  scale: 1,
                  duration: 0.48,
                  ease: 'power2.out',
                  immediateRender: false,
                },
                transitionStart + 0.14
              );
            }
            if (nextNum) {
              tl.fromTo(
                nextNum,
                { autoAlpha: 0, y: 28 },
                {
                  autoAlpha: 0.7,
                  y: 0,
                  duration: 0.48,
                  ease: 'power2.out',
                  immediateRender: false,
                },
                transitionStart + 0.14
              );
            }
          }

          // Gentle breathing hold on Act 04 before unpinning smoothly into #security
          tl.to({}, { duration: 0.35 }, actCount - 0.35);

          return () => {
            storyTriggerRef.current = null;
          };
        }
      },
      sectionRef
    );

    return () => {
      storyTriggerRef.current = null;
      mm.revert();
    };
  }, [controlRef]);

  const scrollToAct = (index: number) => {
    const st = storyTriggerRef.current;
    if (st) {
      const targetProgress = getPinnedActCenterProgress(index, PINNED_STORY_ACTS.length);
      const targetY = Math.round(st.start + (st.end - st.start) * targetProgress);
      window.dispatchEvent(new CustomEvent('turq:scroll-to', { detail: targetY }));
      return;
    }

    // Reduced-motion fallback scrolls straight to the matching stacked panel
    const panel = actPanelRefs.current[index];
    if (panel) {
      panel.scrollIntoView({ behavior: 'auto', block: 'center' });
    }
  };

  const act = PINNED_STORY_ACTS[activeAct];

  return (
    <section
      ref={sectionRef}
      id="story"
      aria-label="Core capabilities"
      className="relative z-10"
    >
      {/* Part 1: Scroll-Lit Manifesto + 3 Verified Facts */}
      <div
        ref={manifestoRef}
        className="relative flex min-h-[78svh] items-center px-6 py-24 sm:px-10 sm:py-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[64%] bg-gradient-to-r from-[#060909]/84 via-[#060909]/45 to-transparent"
        />

        <div className="relative mx-auto w-full max-w-[1380px]">
          <div className="max-w-[650px]">
            <p
              data-reveal=""
              className="font-mono-tabular text-[11px] font-medium tracking-[0.22em] text-[#2DD4BF] uppercase"
            >
              Why Turq
            </p>

            <h2 className="font-display mt-6 text-[clamp(2rem,4.4vw,3.85rem)] font-medium leading-[1.08] tracking-[-0.03em]">
              {MANIFESTO_WORDS.map((word, idx) => (
                <span key={`${word}-${idx}`}>
                  <span
                    ref={(el) => {
                      wordRefs.current[idx] = el;
                    }}
                    data-lit={idx < 4 ? '1' : '0'}
                    className="scroll-word"
                  >
                    {word}
                  </span>
                  {idx < MANIFESTO_WORDS.length - 1 ? ' ' : ''}
                </span>
              ))}
            </h2>

            <div
              data-draw-rule=""
              className="mt-12 h-px w-full bg-[#F2F5F4]/14"
              aria-hidden="true"
            />

            <div className="mt-8 grid grid-cols-3 gap-6 sm:gap-12">
              {STORY_METRICS.map((metric, idx) => (
                <div
                  key={metric.label}
                  data-reveal=""
                  style={{ '--reveal-delay': `${idx * 100}ms` } as React.CSSProperties}
                >
                  <div
                    data-count-to={metric.value}
                    data-count-suffix={metric.suffix}
                    className="font-display font-mono-tabular text-[clamp(1.75rem,3.6vw,3.25rem)] font-semibold tracking-tight text-[#5EEAD4]"
                  >
                    {metric.value}
                    {metric.suffix}
                  </div>
                  <p className="mt-1 text-xs tracking-wide text-[#93A4A1] sm:text-sm">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Part 2: Smooth Pinned 4-Act Scroll Showcase (free bidirectional scrub, zero lock) */}
      <div
        ref={pinnedRef}
        data-story-act={act.num}
        className="relative flex min-h-[100svh] items-center overflow-hidden px-6 py-24 sm:px-10 motion-reduce:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[54%] bg-gradient-to-r from-[#060909]/84 via-[#060909]/45 to-transparent"
        />

        <div className="relative mx-auto flex w-full max-w-[1380px] items-center justify-between gap-8">
          <div className="relative w-full max-w-[540px] pt-20 lg:pt-0">
            {/* Layered Backdrop Numerals & Overlapping Act Copy Panels */}
            <div className="relative grid motion-reduce:block motion-reduce:space-y-16">
              {PINNED_STORY_ACTS.map((item, idx) => {
                const isActive = idx === activeAct;
                return (
                  <div
                    key={item.num}
                    ref={(el) => {
                      actPanelRefs.current[idx] = el;
                    }}
                    aria-hidden={!prefersReducedMotion && !isActive ? true : undefined}
                    className={`relative col-start-1 row-start-1 will-change-transform motion-reduce:opacity-100 motion-reduce:transform-none ${
                      isActive || prefersReducedMotion ? '' : 'pointer-events-none'
                    }`}
                  >
                    <div
                      ref={(el) => {
                        numeralRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                      className="outline-numeral font-display pointer-events-none absolute -top-20 -left-2 text-[clamp(5.5rem,12vw,10.5rem)] font-semibold tracking-tighter motion-reduce:opacity-70 lg:-top-28"
                    >
                      {item.num}
                    </div>

                    <div className="relative">
                      <p className="font-mono-tabular text-[11px] font-medium tracking-[0.22em] text-[#2DD4BF] uppercase">
                        {item.num} · {item.kicker}
                      </p>

                      <h3 className="font-display mt-4 text-[clamp(2.5rem,5.4vw,4.75rem)] font-semibold leading-[0.96] tracking-[-0.035em] text-[#F2F5F4]">
                        <span className="block">{item.titleLine1}</span>
                        <span className="block text-[#5EEAD4]">{item.titleLine2}</span>
                      </h3>

                      <p className="mt-6 max-w-[440px] text-base leading-relaxed text-[#B5C4C1] sm:text-lg">
                        {item.caption}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Smooth Scrubbed Progress Hairline + Numbered Act Controls */}
            <div className="mt-10 max-w-[340px] motion-reduce:hidden">
              <div className="flex items-center justify-between font-mono-tabular text-[11px] tracking-[0.16em] text-[#849693] uppercase">
                <span>Step {act.num} / 04</span>
                <span ref={progressPctRef}>0%</span>
              </div>
              <div className="mt-2.5 h-px w-full overflow-hidden bg-[#F2F5F4]/16">
                <div
                  ref={progressBarRef}
                  className="h-full origin-left bg-[#2DD4BF] will-change-transform"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>

              <div
                role="tablist"
                aria-label="Feature chapters"
                className="mt-6 flex items-center gap-3"
              >
                {PINNED_STORY_ACTS.map((item, idx) => {
                  const isCurrent = idx === activeAct;
                  return (
                    <button
                      key={item.num}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`Jump to ${item.titleLine1} ${item.titleLine2}`}
                      onClick={() => scrollToAct(idx)}
                      className={`flex h-10 w-10 items-center justify-center rounded-full border font-mono-tabular text-xs transition-all duration-300 ${
                        isCurrent
                          ? 'scale-105 border-[#2DD4BF] bg-[#2DD4BF] font-semibold text-[#060909]'
                          : 'border-[#F2F5F4]/20 bg-[#060909]/60 text-[#93A4A1] hover:border-[#F2F5F4]/50 hover:text-[#F2F5F4]'
                      }`}
                    >
                      {item.num}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
