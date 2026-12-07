import { useEffect, useState } from 'react';

/**
 * Tracks which page section currently sits at the reading line.
 * Cards inside the masonry menu can start at different heights, so the
 * section heading most recently crossed by the reading line wins.
 */
export function useActiveSection(ids: readonly string[], readingLine = 0.32) {
  const key = ids.join('|');
  const [activeId, setActiveId] = useState(ids[0] ?? '');

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const marker = window.scrollY + window.innerHeight * readingLine;
      let next = ids[0] ?? '';
      let closestTop = Number.NEGATIVE_INFINITY;

      for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) continue;
        const top = element.getBoundingClientRect().top + window.scrollY;
        if (top <= marker && top > closestTop) {
          closestTop = top;
          next = id;
        }
      }

      setActiveId((current) => (current === next ? current : next));
    };

    const requestMeasure = () => {
      if (frame === 0) frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', requestMeasure, { passive: true });
    window.addEventListener('resize', requestMeasure);

    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestMeasure);
      window.removeEventListener('resize', requestMeasure);
    };
    // The joined key is the stable dependency for the section list.
  }, [key, readingLine]);

  return activeId;
}
