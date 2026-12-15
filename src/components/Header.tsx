import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useRouter } from '../router';
import { externalListingLink, googleListingUrl } from '../data/cafe';
import { ArrowDownIcon, ArrowUpRightIcon, CloseIcon } from './Icons';

const links = [
  { id: 'home', label: 'Home', href: '/', page: 'home' },
  { id: 'menu', label: 'Menu', href: '/menu', page: 'menu' },
  { id: 'visit', label: 'Visit', href: '/#visit', page: 'home' },
  { id: 'reviews', label: 'Reviews', href: '/#reviews', page: 'home' },
] as const;

/**
 * The call to action in the main navigation. It shares the canonical listing
 * URL and external-link settings with the QR code in the Google review section.
 */
const rateLink = {
  label: 'RATE US',
  href: googleListingUrl,
  ariaLabel: 'Rate Phoring Café on Google and open the listing in a new tab',
} as const;

type HeaderProps = {
  activeSection: string;
  hideMark?: boolean;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
};

export default function Header({
  activeSection,
  hideMark = false,
  mobileOpen: controlledMobileOpen,
  onMobileOpenChange,
}: HeaderProps) {
  const { page } = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const [markFailed, setMarkFailed] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onMobileOpenChangeRef = useRef(onMobileOpenChange);

  useEffect(() => {
    onMobileOpenChangeRef.current = onMobileOpenChange;
  }, [onMobileOpenChange]);

  const mobileOpen = controlledMobileOpen ?? internalMobileOpen;
  const setMobileOpen = useCallback((open: boolean) => {
    setInternalMobileOpen(open);
    onMobileOpenChangeRef.current?.(open);
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (mobileOpen && !dialog.open) {
      dialog.showModal();
      window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    } else if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 961px)');
    const onChange = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, [setMobileOpen]);

  const closeMobileNav = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    setMobileOpen(false);
  };

  const isActive = (link: (typeof links)[number]) =>
    link.page === page && (link.id === 'menu' || activeSection === link.id);

  return (
    <header className={`site-header${isScrolled ? ' is-scrolled' : ''}`}>
      <div className="container site-header__inner">
        <Link className="brand" href="/" aria-label="Phoring Café — back to home">
          {markFailed ? (
            <span
              className={`brand__mark brand__mark--fallback${hideMark ? ' is-loader-hidden' : ''}`}
              data-loader-target
              aria-hidden="true"
            />
          ) : (
            <img
              className={`brand__mark${hideMark ? ' is-loader-hidden' : ''}`}
              src="/images/phoring-mark.webp"
              width="320"
              height="320"
              alt=""
              data-loader-target
              onError={() => setMarkFailed(true)}
            />
          )}
          <span className="brand__text">
            <span className="brand__name">Phoring</span>
            <span className="brand__sub">Café · Food, Feel, Fly</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              className={`site-nav__link${isActive(link) ? ' is-active' : ''}`}
              aria-current={isActive(link) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
          <a
            className="site-nav__link"
            href={rateLink.href}
            {...externalListingLink}
            aria-label={rateLink.ariaLabel}
          >
            {rateLink.label}
          </a>
        </nav>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-haspopup="dialog"
          onClick={() => setMobileOpen(true)}
        >
          <span className="menu-toggle__lines" aria-hidden="true"><span /><span /></span>
          <span>Menu</span>
        </button>
      </div>

      <dialog
        ref={dialogRef}
        id="mobile-navigation"
        className="mobile-nav"
        aria-label="Site navigation"
        onClose={() => setMobileOpen(false)}
      >
        <div className="mobile-nav__inner">
          <div className="mobile-nav__top">
            <Link className="brand brand--dialog" href="/" onClick={closeMobileNav}>
              {markFailed ? (
                <span className="brand__mark brand__mark--fallback" aria-hidden="true" />
              ) : (
                <img
                  className="brand__mark"
                  src="/images/phoring-mark.webp"
                  width="320"
                  height="320"
                  alt=""
                  onError={() => setMarkFailed(true)}
                />
              )}
              <span className="brand__text">
                <span className="brand__name">Phoring</span>
                <span className="brand__sub">Café · Food, Feel, Fly</span>
              </span>
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              className="icon-button"
              aria-label="Close menu"
              onClick={closeMobileNav}
            >
              <CloseIcon size={22} />
            </button>
          </div>

          <nav className="mobile-nav__links" aria-label="Mobile primary">
            {links.map((link, index) => (
              <Link
                key={link.id}
                href={link.href}
                className={isActive(link) ? 'is-active' : undefined}
                aria-current={isActive(link) ? 'page' : undefined}
                onClick={closeMobileNav}
              >
                <span className="mobile-nav__index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{link.label}</span>
                <ArrowUpRightIcon size={22} />
              </Link>
            ))}
            <a
              className="mobile-nav__external-link"
              href={rateLink.href}
              {...externalListingLink}
              aria-label={rateLink.ariaLabel}
              onClick={closeMobileNav}
            >
              <span className="mobile-nav__index" aria-hidden="true">05</span>
              <span>{rateLink.label}</span>
              <ArrowUpRightIcon size={22} />
            </a>
          </nav>

          <div className="mobile-nav__foot">
            <p className="mobile-nav__tagline">Food, Feel, Fly</p>
            <p className="mobile-nav__note">Good food. Better vibes.</p>
            <Link className="button button--primary" href="/menu" onClick={closeMobileNav}>
              See the full menu
              <ArrowDownIcon size={17} />
            </Link>
          </div>
        </div>
      </dialog>
    </header>
  );
}
