import { useCallback, useEffect, useRef, useState } from 'react';
import { cafe, hasCafeDetails } from '../data/cafe';
import { Link } from '../router';
import GuestVisited from './GuestVisited';
import { ArrowUpRightIcon, ClockIcon, MailIcon, PhoneIcon, PinIcon } from './Icons';
import SocialLinks from './SocialLinks';

type VisitSlide = {
  src: string;
  srcSet: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  objectPosition: string;
  /** Shows the photo whole inside a portrait backdrop instead of cropping it. */
  framed?: boolean;
};

const IMAGE_SIZES = '(min-width: 560px) 470px, 92vw';

const visitSrcSet = (name: string, widths: number[]) =>
  widths
    .map((width) => `/images/phoring-visit-${name}-${width}.webp ${width}w`)
    .join(', ');

const visitSlides: VisitSlide[] = [
  {
    src: '/images/phoring-room-1200.webp',
    srcSet:
      '/images/phoring-room-800.webp 800w, /images/phoring-room-1200.webp 1200w, /images/phoring-room-1773.webp 1773w',
    width: 1773,
    height: 2364,
    alt: 'Wooden tables and dark brown doors in the warm interior of Phoring Café.',
    title: 'The AC room',
    objectPosition: '50% 48%',
  },
  {
    src: '/images/phoring-visit-mug-900.webp',
    srcSet: visitSrcSet('mug', [640, 900]),
    width: 900,
    height: 1600,
    alt: 'A hand with red nail polish holding a white Phoring mug decorated with red hearts, against a wall of black café line art.',
    title: 'Phoring mug',
    objectPosition: '50% 66%',
  },
  {
    src: '/images/phoring-visit-mural-900.webp',
    srcSet: visitSrcSet('mural', [640, 900]),
    width: 900,
    height: 1600,
    alt: 'A mural of a woman with long hair, red accents, and a small bird on a pale café wall under a spotlight.',
    title: 'Woman mural',
    objectPosition: '50% 52%',
  },
  {
    src: '/images/phoring-visit-sunflowers-900.webp',
    srcSet: visitSrcSet('sunflowers', [640, 900]),
    width: 900,
    height: 1600,
    alt: 'A sunflower wall mural in black line art with blocks of red, yellow, and green, beside a wooden door.',
    title: 'Sunflower wall art',
    objectPosition: '50% 64%',
  },
  {
    src: '/images/phoring-visit-pav-bhaji-1080.webp',
    srcSet: visitSrcSet('pav-bhaji', [640, 1080]),
    width: 1200,
    height: 1600,
    alt: 'Pav bhaji in a dark bowl with two buttered bread rolls and a spoon on a black tray.',
    title: 'Pav bhaji',
    objectPosition: '50% 50%',
  },
  {
    src: '/images/phoring-visit-pasta-1024.webp',
    srcSet: visitSrcSet('pasta', [640, 1024]),
    width: 1024,
    height: 576,
    alt: 'A bowl of creamy white sauce pasta topped with fresh coriander on a warm wooden café table.',
    title: 'White sauce pasta',
    objectPosition: '50% 50%',
    framed: true,
  },
  {
    src: '/images/phoring-visit-blue-drink-1080.webp',
    srcSet: visitSrcSet('blue-drink', [640, 1080]),
    width: 1600,
    height: 1200,
    alt: 'A hand holding a clear glass cup of bright blue drink in a warm, softly blurred café corridor.',
    title: 'Blue drink',
    objectPosition: '50% 50%',
  },
  {
    src: '/images/phoring-visit-buddha-drink-1080.webp',
    srcSet: visitSrcSet('buddha-drink', [640, 1080]),
    width: 1200,
    height: 1600,
    alt: 'A bright blue iced drink with a straw next to a Buddha statue and a blue aquarium.',
    title: 'Blue drink by the aquarium',
    objectPosition: '50% 50%',
  },
  {
    src: '/images/phoring-review-birthday.webp',
    srcSet: '/images/phoring-review-birthday.webp 960w',
    width: 960,
    height: 1280,
    alt: 'Birthday celebration setup with balloons and decorations at Phoring Café.',
    title: 'Birthday celebration',
    objectPosition: '50% 50%',
  },
];

const totalSlides = visitSlides.length;
const AUTOPLAY_INTERVAL_MS = 4000;

function supportsReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export default function Visit() {
  const [current, setCurrent] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(supportsReducedMotion);
  const [pageHidden, setPageHidden] = useState(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden',
  );
  const [slideshowInView, setSlideshowInView] = useState(false);
  const indexRef = useRef(0);
  const figureRef = useRef<HTMLElement | null>(null);

  const showSlide = useCallback((nextIndex: number) => {
    const normalized = ((nextIndex % totalSlides) + totalSlides) % totalSlides;
    const activeIndex = indexRef.current;
    if (normalized === activeIndex) return;

    setPrevious(activeIndex);
    indexRef.current = normalized;
    setCurrent(normalized);
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      setPageHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;

    if (typeof IntersectionObserver === 'undefined') {
      setSlideshowInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setSlideshowInView(entry.isIntersecting),
      { threshold: 0.01 },
    );
    observer.observe(figure);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const preloads = visitSlides.map((slide) => {
      const image = new Image();
      image.decoding = 'async';
      image.sizes = IMAGE_SIZES;
      image.srcset = slide.srcSet;
      image.src = slide.src;
      void image.decode().catch(() => undefined);
      return image;
    });

    return () => {
      preloads.forEach((image) => {
        image.src = '';
        image.srcset = '';
      });
    };
  }, []);

  const autoplayActive = !reducedMotion && !pageHidden && slideshowInView;

  useEffect(() => {
    if (!autoplayActive) return;

    const timer = window.setTimeout(() => {
      showSlide(indexRef.current + 1);
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [autoplayActive, current, showSlide]);

  return (
    <section id="visit" className="visit" aria-labelledby="visit-title">
      <div className="container visit__grid">
        <div className="visit__copy" data-reveal>
          <p className="eyebrow eyebrow--dark">
            <span className="eyebrow__line" aria-hidden="true" />
            Visit
          </p>
          <h2 id="visit-title" className="section-title section-title--dark">
            Take a seat. <em>Stay a while.</em>
          </h2>
          <p className="visit__hand">Good food. Better vibes.</p>

          <div className="details-card">
            <div className="details-card__head">
              <h3 id="details-title">Café details</h3>
              {!hasCafeDetails && <span className="details-card__soon">Coming soon</span>}
            </div>

            {hasCafeDetails ? (
              <dl className="details-list" aria-labelledby="details-title">
                {cafe.addressLines.length > 0 && (
                  <div className="details-row">
                    <dt><PinIcon size={17} /> Address</dt>
                    <dd>
                      {cafe.mapsUrl ? (
                        <a
                          href={cafe.mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Open in Google Maps"
                          aria-label={`${cafe.addressLines.join(', ')} — open in Google Maps`}
                        >
                          {cafe.addressLines.join(', ')}
                          <ArrowUpRightIcon size={14} />
                        </a>
                      ) : (
                        cafe.addressLines.join(', ')
                      )}
                    </dd>
                  </div>
                )}

                {cafe.hours.length > 0 && (
                  <div className="details-row">
                    <dt><ClockIcon size={17} /> Hours</dt>
                    <dd className="details-hours">
                      {cafe.hours.map((entry) => (
                        <span key={`${entry.days}-${entry.time}`}>
                          <strong>{entry.days}</strong>
                          {entry.time}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}

                {cafe.phone && (
                  <div className="details-row">
                    <dt><PhoneIcon size={17} /> Phone</dt>
                    <dd>
                      <a href={`tel:${cafe.phone.replace(/[^\d+]/g, '')}`}>{cafe.phone}</a>
                    </dd>
                  </div>
                )}

                {cafe.email && (
                  <div className="details-row">
                    <dt><MailIcon size={17} /> Email</dt>
                    <dd><a href={`mailto:${cafe.email}`}>{cafe.email}</a></dd>
                  </div>
                )}

                {cafe.socials.length > 0 && (
                  <div className="details-row">
                    <dt>Follow Phoring</dt>
                    <dd>
                      <SocialLinks />
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <div className="details-pending">
                <p>
                  Address, contact details, opening hours, and social links will
                  be added here when the café shares them.
                </p>
                <span>Please check back soon.</span>
              </div>
            )}
          </div>

          <GuestVisited />

          <Link className="text-link text-link--dark visit__menu-link" href="/menu">
            Browse the full menu
            <ArrowUpRightIcon size={15} />
          </Link>
        </div>

        <figure className="visit__figure" data-reveal ref={figureRef}>
          <div
            className="visit__carousel"
            role="region"
            aria-roledescription="carousel"
            aria-label="Phoring Café photos"
          >
            <div className="visit__stage">
              <div className="visit__photo">
                <div className="visit__slides">
                  {visitSlides.map((slide, slideIndex) => {
                    const isActive = slideIndex === current;
                    const isPrevious = slideIndex === previous;
                    return (
                      <div
                        key={slide.src}
                        className={`visit__slide${isActive ? ' is-active' : ''}${isPrevious ? ' is-previous' : ''}${slide.framed ? ' visit__slide--framed' : ''}`}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${slideIndex + 1} of ${totalSlides}: ${slide.title}`}
                        aria-hidden={isActive ? undefined : true}
                      >
                        {slide.framed && (
                          <img
                            className="visit__slide-bg"
                            src={slide.src}
                            srcSet={slide.srcSet}
                            sizes={IMAGE_SIZES}
                            width={slide.width}
                            height={slide.height}
                            alt=""
                            aria-hidden="true"
                            loading="eager"
                            decoding="async"
                            draggable={false}
                          />
                        )}
                        <img
                          className={slide.framed ? 'visit__slide-photo' : undefined}
                          src={slide.src}
                          srcSet={slide.srcSet}
                          sizes={IMAGE_SIZES}
                          width={slide.width}
                          height={slide.height}
                          alt={slide.alt}
                          loading="eager"
                          decoding="async"
                          draggable={false}
                          style={{ objectPosition: slide.objectPosition }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <figcaption>Food, Feel, Fly</figcaption>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
