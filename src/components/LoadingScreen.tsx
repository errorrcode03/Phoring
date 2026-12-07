import { useEffect, useRef, useState } from 'react';

type LoadingScreenProps = {
  leaving: boolean;
  onLand: () => void;
  onFinished: () => void;
};

const TRAVEL_DELAY_MS = 0;
const TRAVEL_DURATION_MS = 320;
const HANDOFF_HOLD_MS = 20;
const LOGO_FADE_MS = 80;
const OVERLAY_FADE_MS = 380;
const REDUCED_FADE_MS = 160;
const EXIT_FAILSAFE_MS = 650;

export default function LoadingScreen({ leaving, onLand, onFinished }: LoadingScreenProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const markRef = useRef<HTMLDivElement>(null);
  const onLandRef = useRef(onLand);
  const onFinishedRef = useRef(onFinished);

  useEffect(() => {
    onLandRef.current = onLand;
  }, [onLand]);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    if (!leaving) return;

    let cancelled = false;
    let completed = false;
    let travel: Animation | null = null;
    let fade: Animation | null = null;
    let timeout = 0;

    const land = () => {
      if (!cancelled) onLandRef.current();
    };

    const finish = () => {
      if (cancelled || completed) return;
      completed = true;
      window.clearTimeout(timeout);
      onFinishedRef.current();
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      land();
      timeout = window.setTimeout(finish, REDUCED_FADE_MS);
      return () => {
        cancelled = true;
        window.clearTimeout(timeout);
      };
    }

    const mark = markRef.current;
    const target = document.querySelector<HTMLElement>('[data-loader-target]');

    const finishWithoutTravel = () => {
      land();
      timeout = window.setTimeout(finish, OVERLAY_FADE_MS);
    };

    if (!mark || !target || typeof mark.animate !== 'function') {
      finishWithoutTravel();
      return () => {
        cancelled = true;
        window.clearTimeout(timeout);
      };
    }

    const from = mark.getBoundingClientRect();
    const to = target.getBoundingClientRect();

    if (!from.width || !from.height || !to.width || !to.height) {
      finishWithoutTravel();
      return () => {
        cancelled = true;
        window.clearTimeout(timeout);
      };
    }

    const scale = to.width / from.width;
    const offsetX = to.left + to.width / 2 - (from.left + from.width / 2);
    const offsetY = to.top + to.height / 2 - (from.top + from.height / 2);

    timeout = window.setTimeout(() => {
      if (cancelled || completed) return;
      land();
      finish();
    }, EXIT_FAILSAFE_MS);

    try {
      travel = mark.animate(
        [
          { transform: 'translate(0px, 0px) scale(1)' },
          { transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})` },
        ],
        {
          delay: TRAVEL_DELAY_MS,
          duration: TRAVEL_DURATION_MS,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        },
      );
    } catch {
      window.clearTimeout(timeout);
      finishWithoutTravel();
      return () => {
        cancelled = true;
        window.clearTimeout(timeout);
      };
    }

    travel.finished
      .then(() => {
        if (cancelled || completed) return;
        land();
        window.clearTimeout(timeout);

        // Keep the moving mark over the permanent mark for a moment so the
        // header has painted before the moving mark fades away.
        timeout = window.setTimeout(() => {
          if (cancelled || completed) return;
          try {
            fade = mark.animate(
              [{ opacity: 1 }, { opacity: 0 }],
              { duration: LOGO_FADE_MS, easing: 'ease-out', fill: 'forwards' },
            );
          } catch {
            finish();
            return;
          }
          fade.finished.then(() => finish()).catch(() => finish());
        }, HANDOFF_HOLD_MS);
      })
      .catch(() => {
        if (cancelled) return;
        land();
        finish();
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      travel?.cancel();
      fade?.cancel();
    };
  }, [leaving]);

  return (
    <div
      className={`loading-screen${leaving ? ' is-leaving' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="loading-screen__backdrop" aria-hidden="true" />
      <span className="sr-only">Loading Phoring Café.</span>

      <div className="loading-screen__mark" ref={markRef} aria-hidden="true">
        {logoFailed ? (
          <span className="loading-screen__mark-fallback" />
        ) : (
          <img
            src="/images/phoring-mark.webp"
            width="320"
            height="320"
            alt=""
            draggable={false}
            onError={() => setLogoFailed(true)}
          />
        )}
      </div>
    </div>
  );
}
