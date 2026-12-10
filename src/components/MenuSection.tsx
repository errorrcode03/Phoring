import { useEffect, useId, useRef, useState } from 'react';
import { menuSections, type MenuItem } from '../data/menu';
import { useActiveSection } from '../hooks/useActiveSection';
import { Link } from '../router';
import { ChevronLeftIcon } from './Icons';
import OpeningStatus from './OpeningStatus';

const menuSectionIds = menuSections.map((section) => `menu-${section.id}`);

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

function MenuRow({ item }: { item: MenuItem }) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  return (
    <li className={`menu-item${item.addOn ? ' menu-item--addon' : ''}${isOpen ? ' is-open' : ''}`}>
      <button
        type="button"
        className="menu-item__trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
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
      <div
        id={panelId}
        className="menu-item__panel"
        aria-hidden={isOpen ? undefined : true}
      >
        <div className="menu-item__panel-inner">
          <p className="menu-item__desc">{item.description}</p>
        </div>
      </div>
    </li>
  );
}

export default function MenuSection() {
  const activeCard = useActiveSection(menuSectionIds, 0.2);
  const [pinnedCard, setPinnedCard] = useState<string | null>(() => {
    const id = window.location.hash.slice(1);
    return menuSectionIds.includes(id) ? id : null;
  });
  const tabsRef = useRef<HTMLElement>(null);
  const active = pinnedCard ?? activeCard;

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

        <div className="menu__columns">
          {menuSections.map((section, sectionIndex) => {
            const headingId = `menu-${section.id}-title`;
            return (
              <section
                key={section.id}
                id={`menu-${section.id}`}
                className="menu-card"
                aria-labelledby={headingId}
                data-reveal
              >
                <header className="menu-card__head">
                  <span className="menu-card__number" aria-hidden="true">
                    {String(sectionIndex + 1).padStart(2, '0')}
                  </span>
                  <h2 id={headingId}>{section.title}</h2>
                  <span className="menu-card__rule" aria-hidden="true" />
                </header>
                <ul className="menu-list">
                  {section.items.map((item) => (
                    <MenuRow key={`${section.id}-${item.name}`} item={item} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
