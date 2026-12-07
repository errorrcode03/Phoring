import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';

export type Page = 'home' | 'menu';

type Route = {
  page: Page;
  /** Path, search, and hash of the current location. */
  url: string;
};

type RouterValue = Route & {
  navigate: (href: string) => void;
};

const RouterContext = createContext<RouterValue | null>(null);

function pageFromPath(pathname: string): Page {
  return pathname.replace(/\/+$/, '') === '/menu' ? 'menu' : 'home';
}

function currentUrl() {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}

function currentRoute(): Route {
  return { page: pageFromPath(window.location.pathname), url: currentUrl() };
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollToTarget(hash: string) {
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';

  if (!hash) {
    window.scrollTo({ top: 0, behavior });
    return;
  }

  const target = document.getElementById(hash.slice(1));
  if (target) target.scrollIntoView({ block: 'start', behavior });
  else window.scrollTo({ top: 0, behavior });
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(currentRoute);

  useEffect(() => {
    const sync = () => setRoute(currentRoute());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const navigate = useCallback((href: string) => {
    const url = new URL(href, window.location.href);

    if (url.origin !== window.location.origin) {
      window.location.assign(url.href);
      return;
    }

    const nextUrl = `${url.pathname}${url.search}${url.hash}`;

    if (nextUrl === currentUrl()) {
      scrollToTarget(url.hash);
      return;
    }

    window.history.pushState({}, '', nextUrl);
    setRoute({ page: pageFromPath(url.pathname), url: nextUrl });
  }, []);

  const value = useMemo<RouterValue>(
    () => ({ ...route, navigate }),
    [navigate, route],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  const router = useContext(RouterContext);
  if (!router) throw new Error('useRouter must be used inside RouterProvider');
  return router;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

/** Internal link that keeps navigation in the client and preserves modifiers. */
export function Link({ href, onClick, target, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.button !== 0) return;
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    if (target && target !== '_self') return;
    if (rest.download) return;

    event.preventDefault();
    navigate(href);
  };

  return <a href={href} target={target} onClick={handleClick} {...rest} />;
}
