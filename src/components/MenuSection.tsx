import { memo, type MouseEvent, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { menuSections, type MenuItem, type MenuSection as MenuSectionData } from '../data/menu';
import { useActiveSection } from '../hooks/useActiveSection';
import { Link } from '../router';
import { ChevronLeftIcon } from './Icons';
import OpeningStatus from './OpeningStatus';

const menuSectionIds = menuSections.map((section) => `menu-${section.id}`);
const FLIP_DURATION_MS = 320;
const FLIP_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';

type FlipSnapshot = {
  columnEl: HTMLElement;
  cardEl: HTMLElement;
  rowEl: HTMLElement;
  itemKey: string;
  surfaceHeight: number;
  rowTops: Map<HTMLElement, number>;
  cardTops: Map<HTMLElement, number>;
  footerEl: HTMLElement | null;
  footerTop: number | null;
  startDescOpacity: number;
};

function getColumnCount() {
  if (typeof window === 'undefined') return 1;
  if (window.innerWidth >= 1120) return 3;
  if (window.innerWidth > 760) return 2;
  return 1;
}

const menuSectionNumbers = new Map(
  menuSections.map((section, index) => [section.id, String(index + 1).padStart(2, '0')]),
);

function splitIntoColumns(sections: MenuSectionData[], columnCount: number): MenuSectionData[][] {
  if (columnCount === 3) {
    return [sections.slice(0, 5), sections.slice(5, 10), sections.slice(10)];
  }
  if (columnCount === 2) {
    return [sections.slice(0, 7), sections.slice(7)];
  }
  return [sections];
}

function ChevronDownIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={13}
      height={13}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

const MenuRow = memo(function MenuRow({
  item,
  itemKey,
  isOpen,
  isClosing,
  onToggle,
}: {
  item: MenuItem;
  itemKey: string;
  isOpen: boolean;
  isClosing: boolean;
  onToggle: (key: string, triggerEl: HTMLButtonElement) => void;
}) {
  const panelId = useId();
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onToggle(itemKey, event.currentTarget);
  };

  return (
    <li
      className={`menu-item${item.addOn ? ' menu-item--addon' : ''}${isOpen ? ' is-open' : ''}${isClosing ? ' is-closing' : ''}`}
    >
      <button
        type="button"
        className="menu-item__trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={handleClick}
      >
        <span className="menu-item__line">
          <span className="menu-item__name">{item.name}</span>
          <span className="menu-item__dots" aria-hidden="true" />
          <span className="menu-item__price">
            {item.addOn && <span className="menu-item__plus" aria-hidden="true">+</span>}
            {item.price}
          </span>
          <span className="menu-item__cue" aria-hidden="true">
            <ChevronDownIcon />
          </span>
        </span>
      </button>
      <div className="menu-item__anchor">
        <div
          id={panelId}
          className="menu-item__panel"
          aria-hidden={isOpen ? undefined : true}
        >
          <p className="menu-item__desc">{item.description}</p>
        </div>
      </div>
    </li>
  );
});

export default function MenuSection() {
  const activeCard = useActiveSection(menuSectionIds, 0.2);
  const [pinnedCard, setPinnedCard] = useState<string | null>(() => {
    const id = window.location.hash.slice(1);
    return menuSectionIds.includes(id) ? id : null;
  });
  const [columnCount, setColumnCount] = useState(getColumnCount);
  const [openItems, setOpenItems] = useState<Set<string>>(() => new Set());
  const [closingItems, setClosingItems] = useState<Set<string>>(() => new Set());
  const tabsRef = useRef<HTMLElement>(null);
  const columnsRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);
  const openItemsRef = useRef<Set<string>>(openItems);
  const prevOpenItemsRef = useRef<Set<string>>(openItems);
  const pendingFlipRef = useRef<FlipSnapshot | null>(null);
  const columnAnimsRef = useRef(new WeakMap<HTMLElement, Animation[]>());
  const descAnimsRef = useRef(new Map<string, Animation>());
  const closingTimersRef = useRef(new Map<string, number>());
  const footerAnimRef = useRef<Animation | null>(null);
  const active = pinnedCard ?? activeCard;

  useEffect(() => {
    const timers = closingTimersRef.current;
    const descAnims = descAnimsRef.current;
    const footerAnim = footerAnimRef;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
      // Remove any remaining fill effects so descriptions return to their
      // normal visible CSS state when the component goes away.
      descAnims.forEach((anim) => anim.cancel());
      descAnims.clear();
      footerAnim.current?.cancel();
      footerAnim.current = null;
    };
  }, []);

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1120px)');
    const tabletQuery = window.matchMedia('(min-width: 761px)');
    const update = () => setColumnCount(getColumnCount());
    desktopQuery.addEventListener('change', update);
    tabletQuery.addEventListener('change', update);
    return () => {
      desktopQuery.removeEventListener('change', update);
      tabletQuery.removeEventListener('change', update);
    };
  }, []);

  useLayoutEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    descAnimsRef.current.forEach((anim) => anim.cancel());
    descAnimsRef.current.clear();
    closingTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    closingTimersRef.current.clear();
    footerAnimRef.current?.cancel();
    footerAnimRef.current = null;
    pendingFlipRef.current = null;
    setClosingItems((prev) => (prev.size === 0 ? prev : new Set()));

    if (!document.documentElement.classList.contains('reveal-ready')) return;
    columnsRef.current?.querySelectorAll<HTMLElement>('[data-reveal]').forEach((card) => {
      card.classList.add('is-revealed');
    });
  }, [columnCount]);

  useLayoutEffect(() => {
    const prevOpen = prevOpenItemsRef.current;
    prevOpenItemsRef.current = openItems;

    const snap = pendingFlipRef.current;
    if (!snap) return;
    pendingFlipRef.current = null;

    const wasOpen = prevOpen.has(snap.itemKey);
    const isNowOpen = openItems.has(snap.itemKey);
    if (wasOpen === isNowOpen) {
      return;
    }

    const prevColumnAnims = columnAnimsRef.current.get(snap.columnEl);
    if (prevColumnAnims) {
      prevColumnAnims.forEach((anim) => anim.cancel());
    }
    footerAnimRef.current?.cancel();
    footerAnimRef.current = null;

    const prevDescAnim = descAnimsRef.current.get(snap.itemKey);
    if (prevDescAnim) {
      prevDescAnim.cancel();
      descAnimsRef.current.delete(snap.itemKey);
    }

    const nextColumnAnims: Animation[] = [];
    const surfaceEl = snap.cardEl.querySelector<HTMLElement>('.menu-card__surface');

    // Batch all DOM measurements before starting any WAAPI animations so there is at most one layout pass.
    const newSurfaceHeight = surfaceEl ? surfaceEl.getBoundingClientRect().height : 0;
    const rowDeltas: Array<[HTMLElement, number]> = [];
    snap.rowTops.forEach((oldTop, row) => {
      const dy = oldTop - row.getBoundingClientRect().top;
      if (Math.abs(dy) > 0.5) rowDeltas.push([row, dy]);
    });
    const cardDeltas: Array<[HTMLElement, number]> = [];
    snap.cardTops.forEach((oldTop, card) => {
      const dy = oldTop - card.getBoundingClientRect().top;
      if (Math.abs(dy) > 0.5) cardDeltas.push([card, dy]);
    });
    const footerDy =
      snap.footerEl && snap.footerTop !== null
        ? snap.footerTop - snap.footerEl.getBoundingClientRect().top
        : 0;

    if (surfaceEl && newSurfaceHeight > 0 && Math.abs(snap.surfaceHeight - newSurfaceHeight) > 0.5) {
      const scaleY = snap.surfaceHeight / newSurfaceHeight;
      nextColumnAnims.push(
        surfaceEl.animate(
          [{ transform: `scaleY(${scaleY})` }, { transform: 'scaleY(1)' }],
          { duration: FLIP_DURATION_MS, easing: FLIP_EASING },
        ),
      );
    }

    for (const [row, dy] of rowDeltas) {
      nextColumnAnims.push(
        row.animate(
          [{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }],
          { duration: FLIP_DURATION_MS, easing: FLIP_EASING },
        ),
      );
    }

    for (const [card, dy] of cardDeltas) {
      nextColumnAnims.push(
        card.animate(
          [{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }],
          { duration: FLIP_DURATION_MS, easing: FLIP_EASING },
        ),
      );
    }

    columnAnimsRef.current.set(snap.columnEl, nextColumnAnims);

    if (snap.footerEl && Math.abs(footerDy) > 0.5) {
      footerAnimRef.current = snap.footerEl.animate(
        [{ transform: `translateY(${footerDy}px)` }, { transform: 'translateY(0)' }],
        { duration: FLIP_DURATION_MS, easing: FLIP_EASING },
      );
    }

    const descEl = snap.rowEl.querySelector<HTMLElement>('.menu-item__desc');
    if (descEl) {
      if (wasOpen) {
        const anim = descEl.animate(
          [
            { opacity: snap.startDescOpacity, transform: 'translateY(0)' },
            { opacity: 0, transform: 'translateY(-6px)' },
          ],
          { duration: 120, fill: 'forwards', easing: 'ease-out' },
        );
        descAnimsRef.current.set(snap.itemKey, anim);
        const prevTimer = closingTimersRef.current.get(snap.itemKey);
        if (prevTimer !== undefined) window.clearTimeout(prevTimer);
        const timer = window.setTimeout(() => {
          closingTimersRef.current.delete(snap.itemKey);
          if (descAnimsRef.current.get(snap.itemKey) === anim) {
            descAnimsRef.current.delete(snap.itemKey);
            // Cancel the finished animation so its forwards fill (opacity: 0)
            // cannot linger and re-hide the description on a later reopen.
            anim.cancel();
          }
          setClosingItems((prev) => {
            if (!prev.has(snap.itemKey)) return prev;
            const next = new Set(prev);
            next.delete(snap.itemKey);
            return next;
          });
        }, FLIP_DURATION_MS);
        closingTimersRef.current.set(snap.itemKey, timer);
      } else {
        const prevTimer = closingTimersRef.current.get(snap.itemKey);
        if (prevTimer !== undefined) {
          window.clearTimeout(prevTimer);
          closingTimersRef.current.delete(snap.itemKey);
        }
        const anim = descEl.animate(
          [
            { opacity: snap.startDescOpacity, transform: 'translateY(-6px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 280, delay: 40, fill: 'backwards', easing: FLIP_EASING },
        );
        descAnimsRef.current.set(snap.itemKey, anim);
        anim.onfinish = () => {
          if (descAnimsRef.current.get(snap.itemKey) === anim) {
            descAnimsRef.current.delete(snap.itemKey);
          }
          // Drop the finished animation (and its backwards fill) so the
          // description falls back to its visible CSS state.
          anim.cancel();
        };
      }
    }
  }, [openItems]);

  const toggleItem = useCallback((key: string, triggerEl: HTMLButtonElement) => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rowEl = triggerEl.closest<HTMLElement>('.menu-item');
    const cardEl = triggerEl.closest<HTMLElement>('.menu-card');
    const columnEl = triggerEl.closest<HTMLElement>('.menu__column');

    if (
      !reduceMotion &&
      !pendingFlipRef.current &&
      rowEl &&
      cardEl &&
      columnEl &&
      typeof rowEl.animate === 'function'
    ) {
      const wasOpen = rowEl.classList.contains('is-open');
      const surfaceEl = cardEl.querySelector<HTMLElement>('.menu-card__surface');
      const descEl = rowEl.querySelector<HTMLElement>('.menu-item__desc');
      const isClosing = rowEl.classList.contains('is-closing');

      // Read all geometry before React commits so there is zero forced reflow on click.
      const rowTops = new Map<HTMLElement, number>();
      cardEl.querySelectorAll<HTMLElement>('.menu-item').forEach((row) => {
        rowTops.set(row, row.getBoundingClientRect().top);
      });

      const cardTops = new Map<HTMLElement, number>();
      columnEl.querySelectorAll<HTMLElement>('.menu-card').forEach((card) => {
        cardTops.set(card, card.getBoundingClientRect().top);
      });

      const footerEl = document.querySelector<HTMLElement>('.site-footer');
      const footerTop = footerEl ? footerEl.getBoundingClientRect().top : null;
      const surfaceHeight = surfaceEl ? surfaceEl.getBoundingClientRect().height : 0;
      const startDescOpacity = (wasOpen || isClosing) && descEl
        ? Number(window.getComputedStyle(descEl).opacity) || 0
        : 0;

      pendingFlipRef.current = {
        columnEl,
        cardEl,
        rowEl,
        itemKey: key,
        surfaceHeight,
        rowTops,
        cardTops,
        footerEl,
        footerTop,
        startDescOpacity,
      };
    }

    const nextSet = new Set(openItemsRef.current);
    if (nextSet.has(key)) nextSet.delete(key);
    else nextSet.add(key);
    openItemsRef.current = nextSet;
    setOpenItems(nextSet);

    if (!reduceMotion) {
      const wasCommittedOpen = prevOpenItemsRef.current.has(key);
      setClosingItems((prevClosing) => {
        const nextClosing = new Set(prevClosing);
        if (wasCommittedOpen && !nextSet.has(key)) nextClosing.add(key);
        else nextClosing.delete(key);
        return nextClosing;
      });
    }
  }, []);

  useEffect(() => {
    if (!pinnedCard) return;
    const release = () => setPinnedCard(null);
    const events = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const;
    events.forEach((event) => window.addEventListener(event, release, { once: true, passive: true }));
    return () => events.forEach((event) => window.removeEventListener(event, release));
  }, [pinnedCard]);

  useEffect(() => {
    const tabs = tabsRef.current;
    const active = tabs?.querySelector<HTMLElement>('.menu-tabs__link.is-active');
    if (!tabs || !active || tabs.scrollWidth <= tabs.clientWidth) return;

    const tabsRect = tabs.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const activeLeft = activeRect.left - tabsRect.left + tabs.scrollLeft;
    const target = activeLeft - (tabs.clientWidth - activeRect.width) / 2;

    tabs.scrollTo({
      left: Math.max(0, Math.min(target, tabs.scrollWidth - tabs.clientWidth)),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [active]);

  return (
    <section id="menu" className="menu menu--page" aria-labelledby="menu-title">
      <div className="container">
        <div className="menu__topbar">
          <Link className="menu__back" href="/">
            <ChevronLeftIcon size={16} />
            Back to home
          </Link>
          <span className="menu__topbar-note">Winter Special · Prices in ₹.</span>
        </div>

        <OpeningStatus className="menu__status" />

        <div className="menu__head">
          <div className="menu__intro" data-reveal>
            <p className="eyebrow eyebrow--light">
              <span className="eyebrow__line" aria-hidden="true" />
              Winter at Phoring.
            </p>
            <h1 id="menu-title" className="section-title section-title--light">
              Winter Special <em>Menu.</em>
            </h1>
            <p className="section-lede">
              Explore the Winter Special Menu at Phoring Café. Browse the
              available sections and prices, set out just as they appear on the
              menu.
            </p>
          </div>

          <div className="menu__stamp" aria-hidden="true" data-reveal>
            <span>Phoring Café</span>
            <strong>Winter<br />Special<br />Menu.</strong>
            <span>Food · Feel · Fly</span>
          </div>
        </div>

        <div className="menu__dock">
          <nav ref={tabsRef} className="menu-tabs" aria-label="Menu sections">
            {menuSections.map((section) => {
              const targetId = `menu-${section.id}`;
              const isActive = active === targetId;
              return (
                <a
                  key={section.id}
                  href={`#${targetId}`}
                  onClick={() => setPinnedCard(targetId)}
                  className={`menu-tabs__link${isActive ? ' is-active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                >
                  {section.title}
                </a>
              );
            })}
          </nav>
        </div>

        <div ref={columnsRef} className="menu__columns">
          {splitIntoColumns(menuSections, columnCount).map((columnSections, columnIndex) => (
            <div key={columnIndex} className="menu__column">
              {columnSections.map((section) => {
                const headingId = `menu-${section.id}-title`;
                return (
                  <section
                    key={section.id}
                    id={`menu-${section.id}`}
                    className="menu-card"
                    aria-labelledby={headingId}
                    data-reveal
                  >
                    <div className="menu-card__surface" aria-hidden="true" />
                    <header className="menu-card__head">
                      <span className="menu-card__number" aria-hidden="true">
                        {menuSectionNumbers.get(section.id)}
                      </span>
                      <h2 id={headingId}>{section.title}</h2>
                      <span className="menu-card__rule" aria-hidden="true" />
                    </header>
                    <ul className="menu-list">
                      {section.items.map((item) => {
                        const itemKey = `${section.id}:${item.name}`;
                        return (
                          <MenuRow
                            key={itemKey}
                            item={item}
                            itemKey={itemKey}
                            isOpen={openItems.has(itemKey)}
                            isClosing={closingItems.has(itemKey)}
                            onToggle={toggleItem}
                          />
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
