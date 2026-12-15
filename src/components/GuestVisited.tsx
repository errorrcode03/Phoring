import { useEffect, useState } from 'react';
import {
  fetchLifetimeVisits,
  formatVisitCount,
  readLifetimeVisits,
} from '../utils/lifetimeVisits';
import type { LifetimeVisitsState } from '../utils/lifetimeVisits';

const POLL_INTERVAL_MS = 15000;

function isSameState(a: LifetimeVisitsState, b: LifetimeVisitsState): boolean {
  return a.status === b.status && a.count === b.count;
}

/**
 * The real lifetime total from the site's D1-backed endpoint, shown in the
 * Visit section. Registers the session once on mount, then polls read-only
 * while the tab is visible so new guests appear without refreshing. Never
 * renders a made-up number: a dash and an "Unavailable" note stand in when the
 * service is down.
 */
export default function GuestVisited() {
  const [visits, setVisits] = useState<LifetimeVisitsState>({
    status: 'loading',
    count: null,
  });

  useEffect(() => {
    let cancelled = false;
    let initialDone = false;
    let inFlight = false;
    let timerId: number | null = null;

    const clearTimer = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    const applyResult = (result: LifetimeVisitsState) => {
      if (cancelled) return;
      setVisits((prev) => (isSameState(prev, result) ? prev : result));
    };

    const scheduleNext = () => {
      clearTimer();
      if (cancelled || document.visibilityState === 'hidden') return;
      timerId = window.setTimeout(() => {
        timerId = null;
        void refresh();
      }, POLL_INTERVAL_MS);
    };

    const refresh = async () => {
      if (cancelled || !initialDone || inFlight || document.visibilityState === 'hidden') {
        return;
      }
      inFlight = true;
      try {
        applyResult(await readLifetimeVisits());
      } finally {
        inFlight = false;
        scheduleNext();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        clearTimer();
        return;
      }
      if (initialDone && !inFlight) {
        clearTimer();
        void refresh();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    fetchLifetimeVisits().then((result) => {
      initialDone = true;
      applyResult(result);
      scheduleNext();
    });

    return () => {
      cancelled = true;
      clearTimer();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const total = visits.status === 'ready' ? visits.count : null;

  return (
    <div
      className="visit__stat"
      data-status={visits.status}
      role="status"
      aria-live="polite"
      aria-busy={visits.status === 'loading' ? true : undefined}
    >
      <span className="visit__stat-value">{total === null ? '—' : formatVisitCount(total)}</span>
      <span className="visit__stat-label">
        Guests Visited
        {visits.status === 'unavailable' && <span className="visit__stat-note"> Unavailable</span>}
      </span>
    </div>
  );
}
