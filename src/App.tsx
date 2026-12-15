import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import LoadingScreen from './components/LoadingScreen';
import MenuPreview from './components/MenuPreview';
import MenuSection from './components/MenuSection';
import TaglineMarquee from './components/TaglineMarquee';
import Visit from './components/Visit';
import Reviews from './components/Reviews';
import RateUsOnGoogle from './components/RateUsOnGoogle';
import Footer from './components/Footer';
import MobileActionBar from './components/MobileActionBar';
import { useActiveSection } from './hooks/useActiveSection';
import { useRevealOnScroll } from './hooks/useRevealOnScroll';
import { useRouter } from './router';

const homeSections = ['home', 'visit', 'reviews'];

const SITE_URL = 'https://phoringcafe.in.net';

// Homepage-only site name markup. Keep this in step with the static copy in
// index.html; the build strips it from the menu shell.
const websiteStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Phoring Krishnanagar',
  alternateName: ['Phoring Café', 'Phoring Cafe'],
  url: `${SITE_URL}/`,
};

// Keep these values in step with index.html and scripts/prepare-static-routes.mjs.
const pageMeta = {
  home: {
    title: 'Phoring Krishnanagar | Café in Krishnanagar',
    description:
      'The warm AC room, the Winter Special Menu, and a welcome from Phoring Krishnanagar, the café in Krishnanagar. Food, Feel, Fly.',
    path: '/',
  },
  menu: {
    title: 'Winter Special Menu | Phoring Krishnanagar',
    description:
      'The Winter Special Menu at Phoring Krishnanagar: crispy cravings, burgers, sandwiches, pasta, momos, soups, Indian food, teas, coffees, mojitos, and shakes.',
    path: '/menu/',
  },
} as const;

const MIN_LOADER_MS = 200;
const REDUCED_MIN_LOADER_MS = 150;
const LOADER_READY_TIMEOUT_MS = 500;
const REDUCED_READY_TIMEOUT_MS = 260;
const LOADER_EXIT_FAILSAFE_MS = 800;
const REDUCED_EXIT_FAILSAFE_MS = 320;

function preloadImage(src: string) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = src;
  });
}

export default function App() {
  const { page, url } = useRouter();
  const [showLoader, setShowLoader] = useState(true);
  const [loaderLeaving, setLoaderLeaving] = useState(false);
  const [headerMarkVisible, setHeaderMarkVisible] = useState(false);
  const [siteReady, setSiteReady] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const activeSection = useActiveSection(page === 'home' ? homeSections : []);

  useRevealOnScroll(page);

  const revealHeaderMark = useCallback(() => {
    setHeaderMarkVisible(true);
  }, []);

  const finishLoading = useCallback(() => {
    setHeaderMarkVisible(true);
    setShowLoader(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const minimumWait = new Promise<void>((resolve) => {
      timers.push(
        window.setTimeout(
          resolve,
          reduceMotion ? REDUCED_MIN_LOADER_MS : MIN_LOADER_MS,
        ),
      );
    });
    const hardStop = new Promise<void>((resolve) => {
      timers.push(
        window.setTimeout(
          resolve,
          reduceMotion ? REDUCED_READY_TIMEOUT_MS : LOADER_READY_TIMEOUT_MS,
        ),
      );
    });
    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();
    const assetsReady = Promise.allSettled([
      preloadImage('/images/phoring-mark.webp'),
      fontsReady,
    ]).then(() => undefined);

    const ready = Promise.race([
      Promise.all([minimumWait, assetsReady]).then(() => undefined),
      hardStop,
    ]);

    ready.then(() => {
      if (cancelled) return;
      setSiteReady(true);
      setLoaderLeaving(true);
    });

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  // If the shared-element transition cannot report back, remove the loader anyway.
  useEffect(() => {
    if (!loaderLeaving || !showLoader) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(
      finishLoading,
      reduceMotion ? REDUCED_EXIT_FAILSAFE_MS : LOADER_EXIT_FAILSAFE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [finishLoading, loaderLeaving, showLoader]);

  useLayoutEffect(() => {
    const root = document.documentElement;

    if (!showLoader) {
      root.classList.remove('is-loading');
      root.style.removeProperty('--loader-gutter');
      return;
    }

    // Cover the scrollbar gutter too, while keeping the logo centered on the page.
    const readGutter = () => Math.max(0, window.innerWidth - document.body.clientWidth);
    root.style.setProperty('--loader-gutter', readGutter() + 'px');
    root.classList.add('is-loading');

    const updateGutter = () => {
      root.style.setProperty('--loader-gutter', readGutter() + 'px');
    };
    window.addEventListener('resize', updateGutter);

    return () => {
      root.classList.remove('is-loading');
      root.style.removeProperty('--loader-gutter');
      window.removeEventListener('resize', updateGutter);
    };
  }, [showLoader]);

  useEffect(() => {
    const meta = pageMeta[page];
    const canonicalUrl = `${SITE_URL}${meta.path}`;

    document.title = meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', meta.description);
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute('content', meta.title);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute('content', meta.description);
    document
      .querySelector('meta[property="og:url"]')
      ?.setAttribute('content', canonicalUrl);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute('href', canonicalUrl);

    const existingStructuredData = document.getElementById('website-structured-data');
    if (page === 'home') {
      if (!existingStructuredData) {
        const structuredData = document.createElement('script');
        structuredData.id = 'website-structured-data';
        structuredData.type = 'application/ld+json';
        structuredData.textContent = JSON.stringify(websiteStructuredData);
        document.head.appendChild(structuredData);
      }
    } else {
      existingStructuredData?.remove();
    }
  }, [page]);

  // The loading screen locks scrolling, so direct links and page changes are
  // resolved here once the destination has rendered.
  const previousPage = useRef(page);

  useEffect(() => {
    if (showLoader) return;

    const pageChanged = previousPage.current !== page;
    previousPage.current = page;
    const behavior = pageChanged ? 'auto' : 'smooth';
    const hash = window.location.hash.slice(1);

    const frame = window.requestAnimationFrame(() => {
      const target = hash ? document.getElementById(hash) : null;
      if (target) {
        target.scrollIntoView({ block: 'start', behavior });
        return;
      }
      window.scrollTo({ top: 0, left: 0, behavior });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [page, showLoader, url]);

  return (
    <>
      <div className={`page page--${page}`} inert={showLoader ? true : undefined}>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Header
          activeSection={activeSection}
          hideMark={!headerMarkVisible}
          mobileOpen={mobileNavOpen}
          onMobileOpenChange={setMobileNavOpen}
        />
        <main id="main-content" tabIndex={-1}>
          {page === 'home' ? (
            <>
              <Hero ready={siteReady} />
              <TaglineMarquee />
              <MenuPreview />
              <Visit />
              <Reviews />
              <RateUsOnGoogle />
            </>
          ) : (
            <MenuSection />
          )}
        </main>
        <Footer />
        <MobileActionBar hidden={mobileNavOpen} />
      </div>

      {showLoader && (
        <LoadingScreen
          leaving={loaderLeaving}
          onLand={revealHeaderMark}
          onFinished={finishLoading}
        />
      )}
    </>
  );
}
