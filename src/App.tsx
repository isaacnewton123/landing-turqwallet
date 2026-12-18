import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { CHAPTERS, SITE } from './data/site';
import {
  chapterIndexToProgress,
  progressToChapterIndex,
  resolveNextChapter,
  stepProgressToVaultProgress,
} from './lib/choreography';
import Header from './components/Header';
import ChapterRail from './components/ChapterRail';
import StaticVaultView from './components/StaticVaultView';
import AwwwardsFooter from './components/AwwwardsFooter';

gsap.registerPlugin(ScrollTrigger);

// Lazy-load Three.js + GLB scene so initial bundle stays lean and LCP paints immediately
const VaultCanvas = lazy(() => import('./components/VaultCanvas'));

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedStep, setDisplayedStep] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [modelFailed, setModelFailed] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageContentRef = useRef<HTMLDivElement | null>(null);

  const activeIndexRef = useRef(0);
  const displayedStepRef = useRef(0);
  const directionRef = useRef<1 | -1>(1);
  const hasMountedRef = useRef(false);
  const isSteppingRef = useRef(false);
  const wheelAccumRef = useRef(0);
  const wheelResetTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);
  const transitionTlRef = useRef<gsap.core.Tween | null>(null);

  const chapterCount = CHAPTERS.length;
  const footerStepIndex = chapterCount;
  const totalSteps = chapterCount + 1;

  /**
   * Smoothly steps window scroll to the exact ScrollTrigger anchor of any step
   * (0..5 for vault chapters, 6 for the Awwwards Finale Footer).
   */
  const goToStep = useCallback(
    (targetIndex: number) => {
      if (reducedMotion) return;
      const clamped = Math.max(0, Math.min(totalSteps - 1, targetIndex));
      const trackEl = trackRef.current;
      if (!trackEl) return;

      const maxScroll = Math.max(trackEl.offsetHeight - window.innerHeight, 1);
      const targetProgress = chapterIndexToProgress(clamped, totalSteps);
      const targetY = Math.round(targetProgress * maxScroll);

      isSteppingRef.current = true;
      scrollTweenRef.current?.kill();

      const proxy = { y: window.scrollY };
      scrollTweenRef.current = gsap.to(proxy, {
        y: targetY,
        duration: 0.82,
        ease: 'power3.inOut',
        onUpdate: () => {
          window.scrollTo(0, proxy.y);
        },
        onComplete: () => {
          window.scrollTo(0, targetY);
          window.setTimeout(() => {
            isSteppingRef.current = false;
          }, 120);
        },
      });
    },
    [reducedMotion, totalSteps],
  );

  // Pin the viewport stage with GSAP ScrollTrigger across the 7-step track (6 chapters + Footer Finale)
  useEffect(() => {
    if (reducedMotion) return;
    const trackEl = trackRef.current;
    const stageEl = stageRef.current;
    if (!trackEl || !stageEl) return;

    const trigger = ScrollTrigger.create({
      trigger: trackEl,
      start: 'top top',
      end: 'bottom bottom',
      pin: stageEl,
      pinSpacing: false,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
        const nextIndex = progressToChapterIndex(self.progress, totalSteps);
        if (nextIndex !== activeIndexRef.current) {
          activeIndexRef.current = nextIndex;
          setActiveIndex(nextIndex);
        }
      },
    });

    return () => {
      trigger.kill();
      scrollTweenRef.current?.kill();
    };
  }, [reducedMotion, totalSteps]);

  // Discrete wheel, touch-swipe, and keyboard step choreography across all 7 steps
  useEffect(() => {
    if (reducedMotion) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      if (isSteppingRef.current) return;

      wheelAccumRef.current += e.deltaY;
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccumRef.current = 0;
      }, 180);

      if (Math.abs(wheelAccumRef.current) >= 42) {
        const direction = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        const next = resolveNextChapter(activeIndexRef.current, direction, totalSteps);
        if (next !== activeIndexRef.current) {
          goToStep(next);
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchStartYRef.current = e.touches[0].clientY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null || isSteppingRef.current) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - endY;
      touchStartYRef.current = null;

      if (Math.abs(deltaY) >= 42) {
        const direction = deltaY > 0 ? 1 : -1;
        const next = resolveNextChapter(activeIndexRef.current, direction, totalSteps);
        if (next !== activeIndexRef.current) {
          goToStep(next);
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        goToStep(resolveNextChapter(activeIndexRef.current, 1, totalSteps));
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goToStep(resolveNextChapter(activeIndexRef.current, -1, totalSteps));
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToStep(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToStep(totalSteps - 1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
    };
  }, [goToStep, reducedMotion, totalSteps]);

  // Phase 1 of transition: direction-aware fade-out of active step before swapping content
  useEffect(() => {
    if (reducedMotion) return;
    if (activeIndex === displayedStepRef.current) return;

    const dir: 1 | -1 = activeIndex > displayedStepRef.current ? 1 : -1;
    directionRef.current = dir;

    transitionTlRef.current?.kill();

    const container = stageContentRef.current;
    const outgoing = container ? container.querySelectorAll('[data-chapter-el]') : null;

    if (outgoing && outgoing.length > 0) {
      transitionTlRef.current = gsap.to(outgoing, {
        autoAlpha: 0,
        y: dir > 0 ? -18 : 18,
        duration: 0.24,
        stagger: 0.018,
        ease: 'power2.in',
        overwrite: 'auto',
        onComplete: () => {
          displayedStepRef.current = activeIndex;
          setDisplayedStep(activeIndex);
        },
      });
    } else {
      displayedStepRef.current = activeIndex;
      setDisplayedStep(activeIndex);
    }

    return () => {
      transitionTlRef.current?.kill();
    };
  }, [activeIndex, reducedMotion]);

  // Phase 2 of transition: synchronous pre-paint fade-in of newly mounted step
  useLayoutEffect(() => {
    if (reducedMotion) return;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const container = stageContentRef.current;
    if (!container) return;
    const incoming = container.querySelectorAll('[data-chapter-el]');
    if (!incoming.length) return;

    const dir = directionRef.current;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        incoming,
        { autoAlpha: 0, y: dir > 0 ? 22 : -22 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.56,
          stagger: 0.045,
          ease: 'expo.out',
          clearProps: 'transform',
          overwrite: 'auto',
        },
      );
    }, container);

    return () => ctx.revert();
  }, [displayedStep, reducedMotion]);

  const isTargetFooter = activeIndex === footerStepIndex;
  const isDisplayedFooter = displayedStep === footerStepIndex;
  const activeChapter = CHAPTERS[Math.min(displayedStep, chapterCount - 1)];
  const isFirst = displayedStep === 0;
  const isLastChapter = displayedStep === chapterCount - 1;
  const vaultProgress = stepProgressToVaultProgress(scrollProgress, chapterCount, totalSteps);

  // Complete, calm, still layout when prefers-reduced-motion: reduce is active
  if (reducedMotion) {
    return (
      <div className="min-h-screen bg-[#07090D] text-[#EEF2F7]">
        <a href="#main-stage" className="skip-link">
          Skip to content
        </a>

        <Header
          activeIndex={0}
          onSelectChapter={goToStep}
          reducedMotion={true}
        />

        <main
          id="main-stage"
          className="mx-auto max-w-[1200px] px-5 pt-28 pb-20 sm:px-8 lg:px-12"
        >
          <section
            id={CHAPTERS[0].id}
            className="grid items-center gap-10 border-b border-white/12 pb-16 lg:grid-cols-12"
          >
            <div className="lg:col-span-7">
              <p className="font-mono-tech mb-4 text-xs tracking-[0.14em] text-[#38BDF8] uppercase">
                {CHAPTERS[0].index} / 06 · {CHAPTERS[0].stratum}
              </p>
              <h1
                className="font-display font-semibold tracking-[-0.035em] text-[#EEF2F7]"
                style={{ fontSize: 'var(--t-hero)', lineHeight: 0.96 }}
              >
                {CHAPTERS[0].heading}
              </h1>
              <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-[#94A3B8] sm:text-lg">
                {CHAPTERS[0].body}
              </p>
              <div className="mt-8 flex flex-nowrap items-center gap-2.5 sm:gap-3.5">
                <a
                  href={SITE.appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="turq-btn-primary whitespace-nowrap px-4 sm:px-5"
                >
                  <span>Launch App</span>
                  <ArrowUpRight className="btn-arrow h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
                <a
                  href={SITE.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="turq-btn-secondary whitespace-nowrap px-4 sm:px-5"
                >
                  <span>Read Docs</span>
                  <ArrowUpRight className="btn-arrow h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              <StaticVaultView />
            </div>
          </section>

          <div className="divide-y divide-white/12">
            {CHAPTERS.slice(1).map((chapter) => (
              <section
                key={chapter.id}
                id={chapter.id}
                className="grid gap-6 py-12 md:grid-cols-12 md:items-baseline"
              >
                <div className="md:col-span-4">
                  <p className="font-mono-tech text-xs tracking-[0.14em] text-[#38BDF8] uppercase">
                    {chapter.index} / 06
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#94A3B8]">
                    {chapter.stratum}
                  </p>
                </div>
                <div className="md:col-span-8">
                  <h2
                    className="font-display font-semibold tracking-[-0.03em] text-[#EEF2F7]"
                    style={{ fontSize: 'var(--t-chapter)', lineHeight: 1.02 }}
                  >
                    {chapter.heading}
                  </h2>
                  <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-[#94A3B8]">
                    {chapter.body}
                  </p>
                  <p className="font-mono-tech mt-4 text-xs text-[#94A3B8]">
                    {chapter.detail}
                  </p>
                </div>
              </section>
            ))}
          </div>
        </main>

        <AwwwardsFooter reducedMotion={true} />
      </div>
    );
  }

  // Primary pinned 7-step 3D experience (6 calibrated chapters + Awwwards Finale Footer)
  return (
    <div className="relative bg-[#07090D] text-[#EEF2F7]">
      <a href="#main-stage" className="skip-link">
        Skip to content
      </a>

      <Header
        activeIndex={activeIndex}
        onSelectChapter={goToStep}
        reducedMotion={false}
      />

      {/* Ambient studio radial atmosphere */}
      <div
        aria-hidden="true"
        className="stage-vignette pointer-events-none fixed inset-0 z-0"
      />

      {/* Full-viewport 3D Quantum Vault centerpiece (strictly static at rest; moves only during transitions) */}
      {!modelFailed && (
        <Suspense fallback={null}>
          <VaultCanvas
            targetProgress={vaultProgress}
            dimmed={isTargetFooter}
            onModelError={() => setModelFailed(true)}
          />
        </Suspense>
      )}

      {/* Pinned scroll track (700vh = 6 chapters + 1 Awwwards Finale Footer) */}
      <main id="main-stage" ref={trackRef} className="relative z-10 h-[700vh] w-full">
        <div
          ref={stageRef}
          className="relative flex h-[100svh] w-full flex-col overflow-hidden"
        >
          {/* Contrast scrims for chapters (no backdrop-filter over WebGL) */}
          <div
            aria-hidden="true"
            className="stage-scrim-desktop pointer-events-none absolute inset-0 hidden md:block"
          />
          <div
            aria-hidden="true"
            className="stage-scrim-mobile pointer-events-none absolute inset-0 md:hidden"
          />

          {/* Smooth obsidian veil that fades in behind the Awwwards Footer Finale */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 bg-[#07090D]/88 transition-opacity duration-700 ease-out ${
              isTargetFooter ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Subtle center fallback only if WebGL/GLB fails */}
          {modelFailed && !isDisplayedFooter && (
            <div className="pointer-events-none absolute inset-x-5 top-20 z-10 flex justify-center md:inset-y-0 md:right-12 md:left-auto md:items-center">
              <StaticVaultView />
            </div>
          )}

          {/* Active stage content (chapters 01..06 OR Awwwards Finale Footer) */}
          <div
            ref={stageContentRef}
            className="relative z-20 flex h-full w-full flex-1 flex-col"
          >
            {isDisplayedFooter ? (
              <>
                <h1 className="sr-only">
                  {SITE.name}: {CHAPTERS[0].heading}
                </h1>
                <AwwwardsFooter reducedMotion={false} />
              </>
            ) : (
              <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-5 pt-20 pb-8 sm:px-8 sm:pb-10 md:justify-center md:pt-24 md:pb-16 lg:px-12">
                <div className="grid w-full items-center gap-6 md:grid-cols-12">
                  {/* Left editorial chapter column (in-place direction-aware cross-fade) */}
                  <div
                    key={activeChapter.id}
                    aria-live="polite"
                    className="pointer-events-auto md:col-span-6 lg:col-span-5"
                  >
                    <p
                      data-chapter-el
                      className="font-mono-tech mb-3 flex items-center gap-2.5 text-xs tracking-[0.14em] text-[#38BDF8] uppercase sm:mb-4"
                    >
                      <span className="shrink-0 whitespace-nowrap">
                        {activeChapter.index} / 0{chapterCount}
                      </span>
                      <span aria-hidden="true" className="text-white/30">
                        ·
                      </span>
                      <span className="text-[#94A3B8]">{activeChapter.stratum}</span>
                    </p>

                    {isFirst ? (
                      <h1
                        data-chapter-el
                        className="font-display font-semibold tracking-[-0.038em] text-[#EEF2F7] text-balance"
                        style={{
                          fontSize: 'var(--t-hero)',
                          lineHeight: 0.96,
                        }}
                      >
                        {activeChapter.heading}
                      </h1>
                    ) : (
                      <>
                        <h1 className="sr-only">
                          {SITE.name}: {CHAPTERS[0].heading}
                        </h1>
                        <h2
                          data-chapter-el
                          className="font-display font-semibold tracking-[-0.034em] text-[#EEF2F7] text-balance"
                          style={{
                            fontSize: 'var(--t-chapter)',
                            lineHeight: 1.0,
                          }}
                        >
                          {activeChapter.heading}
                        </h2>
                      </>
                    )}

                    <p
                      data-chapter-el
                      className="mt-4 max-w-[42ch] text-[#CBD5E1] sm:mt-5"
                      style={{
                        fontSize: 'var(--t-body)',
                        lineHeight: 1.56,
                      }}
                    >
                      {activeChapter.body}
                    </p>

                    <p
                      data-chapter-el
                      className="font-mono-tech mt-3.5 text-xs tracking-[0.04em] text-[#94A3B8] sm:mt-4"
                    >
                      {activeChapter.detail}
                    </p>

                    {/* Context-appropriate chapter actions */}
                    {(isFirst || isLastChapter) && (
                      <div
                        data-chapter-el
                        className="mt-6 flex flex-nowrap items-center gap-2.5 sm:mt-7 sm:gap-3"
                      >
                        {isFirst && (
                          <>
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
                          </>
                        )}

                        {isLastChapter && (
                          <>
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
                              <span>Explore Docs</span>
                              <ArrowUpRight className="btn-arrow h-4 w-4 shrink-0" aria-hidden="true" />
                            </a>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right architectural chapter index rail (desktop) */}
                  <div
                    className={`hidden transition-opacity duration-400 lg:col-span-3 lg:col-start-10 lg:flex lg:justify-end ${
                      isTargetFooter ? 'pointer-events-none opacity-0' : 'opacity-100'
                    }`}
                  >
                    <ChapterRail
                      activeIndex={activeIndex}
                      onSelectChapter={goToStep}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Non-interactive 1.5px progress hairline during chapters (zero bottom navigation buttons) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[1.5px] bg-white/[0.06] transition-opacity duration-500 ${
              isTargetFooter ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <div
              className="h-full bg-[#38BDF8] transition-[width] duration-300 ease-out"
              style={{ width: `${Math.max(4, vaultProgress * 100)}%` }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
