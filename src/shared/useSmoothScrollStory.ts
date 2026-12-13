import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';

export interface ScrollStoryState {
  progress: number;
  smoothProgress: number;
  reducedMotion: boolean;
  isAutoTour: boolean;
  toggleAutoTour: () => void;
  scrollToProgress: (target: number) => void;
}

/**
 * Provides Lenis-smoothed scroll progress (0..1) and optional Auto Cinema Tour mode
 * while respecting prefers-reduced-motion.
 */
export function useSmoothScrollStory(autoTourDurationMs = 26000): ScrollStoryState {
  const [progress, setProgress] = useState(0);
  const [smoothProgress, setSmoothProgress] = useState(0);
  const [isAutoTour, setIsAutoTour] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const smoothRef = useRef(0);
  const rawRef = useRef(0);
  const autoRef = useRef(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMqChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onMqChange);

    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    const lenis = new Lenis({
      duration: mq.matches ? 0 : 1.15,
      smoothWheel: !mq.matches,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    const computeRaw = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const onScroll = () => {
      const p = computeRaw();
      rawRef.current = p;
      setProgress(p);
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(1, now - lastTime));
      lastTime = now;

      lenis.raf(now);

      if (autoRef.current && !mq.matches) {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const step = (dt / autoTourDurationMs) * maxScroll;
        const nextY = window.scrollY + step;
        if (nextY >= maxScroll - 2) {
          window.scrollTo(0, maxScroll);
          autoRef.current = false;
          setIsAutoTour(false);
        } else {
          window.scrollTo(0, nextY);
        }
        rawRef.current = computeRaw();
        setProgress(rawRef.current);
      }

      const target = rawRef.current;
      if (mq.matches) {
        smoothRef.current = target;
      } else {
        const decay = Math.exp(-dt / 120);
        smoothRef.current = target + (smoothRef.current - target) * decay;
        if (Math.abs(target - smoothRef.current) < 0.0002) {
          smoothRef.current = target;
        }
      }
      setSmoothProgress(smoothRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      mq.removeEventListener('change', onMqChange);
      lenis.destroy();
    };
  }, [autoTourDurationMs]);

  const toggleAutoTour = () => {
    setIsAutoTour((prev) => {
      const next = !prev;
      if (next && window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 10) {
        window.scrollTo(0, 0);
      }
      autoRef.current = next;
      return next;
    });
  };

  const scrollToProgress = (target: number) => {
    autoRef.current = false;
    setIsAutoTour(false);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: target * maxScroll, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return {
    progress,
    smoothProgress,
    reducedMotion,
    isAutoTour,
    toggleAutoTour,
    scrollToProgress,
  };
}
