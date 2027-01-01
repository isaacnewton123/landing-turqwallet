import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { LiveStageControlRef } from '../components/TurqParticleStage';

gsap.registerPlugin(ScrollTrigger);

const CHAPTER_IDS = ['top', 'story', 'security', 'check', 'start'] as const;
const MAX_VELOCITY = 1400;

/**
 * Unified GSAP ScrollTrigger + Lenis smooth-scroll choreography engine
 * modeled on the continuous, responsive scroll feel in referensi/hot-sauce.html
 * and referensi/questpad-landing-with-GSAP:
 * - Zero scroll-jacking or step locking: wheel, trackpad, touch, keys, and scrollbar flow freely
 * - Single synchronized gsap.ticker heartbeat (zero competing rAF loops)
 * - Syncs 3D stage sectionTops whenever ScrollTrigger refreshes pin spacing
 * - Updates top progress bar transform directly on its DOM node (zero :root CSS var recalc)
 */
export function useGlobalScrollEngine(controlRef: React.MutableRefObject<LiveStageControlRef>) {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progressFill = document.querySelector<HTMLElement>('.scroll-progress-fill');

    const measureSectionTops = () => {
      const tops = CHAPTER_IDS.map((id, idx) => {
        const el = document.getElementById(id);
        if (!el) return idx * window.innerHeight;
        return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
      });
      controlRef.current.sectionTops = tops;
    };

    const animateCounter = (el: HTMLElement) => {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';
      const target = Number(el.dataset.countTo || 0);
      const pad = Number(el.dataset.countPad || 0);
      const suffix = el.dataset.countSuffix || '';
      if (reducedMotion || target === 0) {
        el.textContent = String(target).padStart(pad, '0') + suffix;
        return;
      }
      const counter = { val: 0 };
      gsap.to(counter, {
        val: target,
        duration: 0.95,
        ease: 'power3.out',
        onUpdate: () => {
          el.textContent = String(Math.round(counter.val)).padStart(pad, '0') + suffix;
        },
      });
    };

    const markVisible = (target: HTMLElement) => {
      if (target.hasAttribute('data-reveal')) target.setAttribute('data-reveal', 'visible');
      if (target.hasAttribute('data-slide-x')) target.setAttribute('data-slide-x', 'visible');
      if (target.hasAttribute('data-mask-reveal')) target.setAttribute('data-mask-reveal', 'visible');
      if (target.hasAttribute('data-draw-rule')) target.setAttribute('data-draw-rule', 'visible');
      if (target.hasAttribute('data-count-to')) animateCounter(target);
    };

    // Smooth, natural Lenis wheel inertia (matching referensi/hot-sauce.html)
    let lenis: Lenis | null = null;
    if (!reducedMotion) {
      lenis = new Lenis({
        lerp: 0.085,
        wheelMultiplier: 0.9,
        touchMultiplier: 1,
        smoothWheel: true,
        autoRaf: false,
      });

      lenis.on('scroll', () => {
        ScrollTrigger.update();
      });
    }

    // Helper to scroll accurately to a hash target (respecting scroll-margin-top and pin spacers)
    const scrollToHash = (hash: string, immediate: boolean) => {
      if (!hash || hash.length <= 1) return false;
      const dest = document.getElementById(hash.slice(1));
      if (!dest) return false;
      const scrollMarginTop = parseFloat(window.getComputedStyle(dest).scrollMarginTop) || 0;
      if (lenis) {
        lenis.scrollTo(dest, {
          offset: -scrollMarginTop,
          duration: immediate ? 0 : 1.05,
          immediate,
        });
      } else {
        dest.scrollIntoView({ behavior: 'auto' });
      }
      return true;
    };

    // Intercept internal hash anchor links so smooth navigation uses Lenis
    const onAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!target) return;
      const hash = target.getAttribute('href');
      if (!hash || hash.length <= 1) return;
      if (!scrollToHash(hash, false)) return;
      event.preventDefault();
      window.history.replaceState(null, '', hash);
    };
    document.addEventListener('click', onAnchorClick);

    const onHashChange = () => {
      scrollToHash(window.location.hash, false);
    };
    window.addEventListener('hashchange', onHashChange);

    const onProgrammaticScroll = (event: Event) => {
      const targetY = (event as CustomEvent<number>).detail;
      if (!Number.isFinite(targetY)) return;
      if (lenis) {
        lenis.scrollTo(targetY, { duration: 0.95 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
    };
    window.addEventListener('turq:scroll-to', onProgrammaticScroll);

    // Register GSAP ScrollTriggers for all reveal & count-up elements
    const revealSelector =
      '[data-reveal], [data-slide-x], [data-mask-reveal], [data-draw-rule], [data-count-to]';
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>(revealSelector));
    const triggers: ScrollTrigger[] = [];

    if (reducedMotion) {
      revealEls.forEach(markVisible);
    } else {
      for (const el of revealEls) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.94) {
          markVisible(el);
          continue;
        }
        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top 94%',
          once: true,
          onEnter: () => markVisible(el),
          onEnterBack: () => markVisible(el),
        });
        triggers.push(st);
      }
    }

    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let lastDocHeight = document.documentElement.scrollHeight;
    let isRefreshing = false;
    let refreshRaf = 0;

    const syncMetrics = () => {
      measureSectionTops();
      lastDocHeight = document.documentElement.scrollHeight;
      maxScroll = Math.max(1, lastDocHeight - window.innerHeight);
    };

    const scheduleRefresh = () => {
      if (isRefreshing || refreshRaf) return;
      refreshRaf = window.requestAnimationFrame(() => {
        refreshRaf = 0;
        isRefreshing = true;
        ScrollTrigger.refresh();
        syncMetrics();
        window.requestAnimationFrame(() => {
          isRefreshing = false;
        });
      });
    };

    const onResize = () => {
      scheduleRefresh();
    };

    ScrollTrigger.addEventListener('refresh', syncMetrics);
    syncMetrics();

    // Handle direct visits to deep-link hashes (e.g. /#extension) after ScrollTrigger inserts pin spacers
    let initialHashRaf = 0;
    let userScrolled = false;
    const markUserScrolled = () => {
      userScrolled = true;
    };
    if (window.location.hash.length > 1) {
      window.addEventListener('wheel', markUserScrolled, { passive: true, once: true });
      window.addEventListener('touchstart', markUserScrolled, { passive: true, once: true });
      window.addEventListener('pointerdown', markUserScrolled, { passive: true, once: true });
      initialHashRaf = window.requestAnimationFrame(() => {
        initialHashRaf = window.requestAnimationFrame(() => {
          ScrollTrigger.refresh();
          syncMetrics();
          if (!userScrolled) {
            scrollToHash(window.location.hash, true);
          }
        });
      });
    }

    const resizeObs = new ResizeObserver(() => {
      if (isRefreshing) return;
      const currentHeight = document.documentElement.scrollHeight;
      if (Math.abs(currentHeight - lastDocHeight) > 4) {
        scheduleRefresh();
      }
    });
    resizeObs.observe(document.body);
    window.addEventListener('resize', onResize, { passive: true });
    document.fonts?.ready
      ?.then(() => {
        scheduleRefresh();
        if (window.location.hash.length > 1 && !userScrolled) {
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              if (!userScrolled) {
                scrollToHash(window.location.hash, true);
              }
            });
          });
        }
      })
      .catch(() => {});

    // Single synchronized GSAP ticker driving Lenis, clamped velocity, and progress bar
    let lastScrollY = window.scrollY;
    let smoothVel = 0;

    gsap.ticker.lagSmoothing(0);

    const onTick = (timeSec: number, deltaMs: number) => {
      if (lenis) {
        lenis.raf(timeSec * 1000);
      }

      const dt = Math.max(0.004, Math.min(0.05, deltaMs / 1000));
      const currentY = lenis ? lenis.scroll : window.scrollY;
      const rawVel = lenis ? lenis.velocity * 60 : (currentY - lastScrollY) / dt;
      const clampedVel = Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, rawVel));
      smoothVel += (clampedVel - smoothVel) * (1 - Math.exp(-dt * 9));
      lastScrollY = currentY;

      controlRef.current.scrollY = currentY;
      controlRef.current.scrollVelocity = reducedMotion ? 0 : smoothVel;

      if (progressFill) {
        const progress = Math.max(0, Math.min(1, currentY / maxScroll));
        progressFill.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };

    gsap.ticker.add(onTick);

    // Ensure instant programmatic scrolls (e.g. keyboard PageDown / Home / End) update ScrollTrigger
    const onNativeScroll = () => {
      if (!lenis) ScrollTrigger.update();
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    return () => {
      gsap.ticker.remove(onTick);
      ScrollTrigger.removeEventListener('refresh', syncMetrics);
      triggers.forEach((t) => t.kill());
      lenis?.destroy();
      if (refreshRaf) window.cancelAnimationFrame(refreshRaf);
      if (initialHashRaf) window.cancelAnimationFrame(initialHashRaf);
      resizeObs.disconnect();
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('wheel', markUserScrolled);
      window.removeEventListener('touchstart', markUserScrolled);
      window.removeEventListener('pointerdown', markUserScrolled);
      window.removeEventListener('turq:scroll-to', onProgrammaticScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onNativeScroll);
    };
  }, [controlRef]);
}
