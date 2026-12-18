import { useEffect, useRef, useState, type CSSProperties } from 'react';

/** True when the user asked the OS to reduce motion. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/**
 * Fade + slide-up for every `[data-reveal]` element, staggered through
 * `--reveal-delay`. Only IntersectionObserver + CSS transforms are used.
 * Pass the route path as a dependency so a new page is picked up.
 */
export function useRevealOnScroll(deps: unknown[] = []) {
  useEffect(() => {
    // Inner pages opt in automatically: their main blocks reveal on scroll too.
    if (window.location.pathname !== '/') {
      const autoSelectors = [
        '.page-hero-inner > div',
        '.page-body .card',
        '.page-body .compare-topic',
        '.page-body .argument-topic-btn',
        '.page-body .prose-section',
      ];
      autoSelectors.forEach((sel) => {
        document.querySelectorAll<HTMLElement>(sel).forEach((el, i) => {
          if (el.hasAttribute('data-reveal')) return;
          el.setAttribute('data-reveal', '');
          el.style.setProperty('--reveal-delay', `${(i % 4) * 60}ms`);
        });
      });
    }
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)'));
    if (els.length === 0) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Counts every `[data-count]` element up to its value once it becomes visible.
 * Options: data-count-suffix, data-count-decimals, data-count-duration.
 */
export function useCountUp(deps: unknown[] = []) {
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
    if (els.length === 0) return;

    const format = (el: HTMLElement, value: number) => {
      const decimals = Number(el.dataset.countDecimals || 0);
      const suffix = el.dataset.countSuffix || '';
      el.textContent =
        value.toLocaleString('de-DE', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }) + suffix;
    };

    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach((el) => format(el, Number(el.dataset.count || 0)));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          const target = Number(el.dataset.count || 0);
          const duration = Number(el.dataset.countDuration || 1300);
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            format(el, target * eased);
            if (p < 1) requestAnimationFrame(tick);
            else format(el, target);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 },
    );

    els.forEach((el) => {
      format(el, 0);
      io.observe(el);
    });
    return () => io.disconnect();
  }, [reduced, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Light parallax for elements with `data-parallax="<speed>"`.
 * Moves only on the Y axis via transform, throttled to one rAF frame.
 */
export function useParallax(deps: unknown[] = []) {
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
    if (els.length === 0) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      for (const el of els) {
        const speed = Number(el.dataset.parallax || 0.1);
        el.style.transform = `translate3d(0, ${(y * speed).toFixed(2)}px, 0)`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Fixed thin bar at the top that tracks how far the page is scrolled. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="scroll-progress" aria-hidden="true">
      <div ref={ref} className="scroll-progress-bar" />
    </div>
  );
}

/** Floating button that appears after scrolling and returns to the top. */
export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setVisible(window.scrollY > 700);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  const toTop = () => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
  };
  return (
    <button
      type="button"
      className={`back-to-top ${visible ? 'visible' : ''}`}
      aria-label="Nach oben"
      tabIndex={visible ? 0 : -1}
      onClick={toTop}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5m-6 6 6-6 6 6" />
      </svg>
    </button>
  );
}

/** Reveal helper: spread onto an element to opt it into the scroll reveal. */
export function revealAttrs(delayMs = 0): {
  'data-reveal': string;
  style?: CSSProperties;
} {
  return delayMs > 0
    ? { 'data-reveal': '', style: { '--reveal-delay': `${delayMs}ms` } as CSSProperties }
    : { 'data-reveal': '' };
}
