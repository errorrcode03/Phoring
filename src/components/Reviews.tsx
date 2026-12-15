import { useEffect, useState } from 'react';
import type { FocusEvent } from 'react';
import { googleReviews } from '../data/reviews';
import type { GoogleReview } from '../data/reviews';
import { externalListingLink } from '../data/cafe';
import { ArrowUpRightIcon, StarIcon } from './Icons';

const AUTOPLAY_INTERVAL_MS = 4000;
const MAX_REVIEWS = 10;

function supportsReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function isValidRating(value: number | null): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 1 &&
    value <= 5
  );
}

function ratingLabel(rating: number) {
  return Number.isInteger(rating) ? String(rating) : rating.toFixed(1);
}

function StarRating({ rating }: { rating: number }) {
  const normalized = Math.max(0, Math.min(5, rating));

  return (
    <span
      className="review-stars"
      role="img"
      aria-label={`${ratingLabel(normalized)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((position) => {
        const fill = Math.max(0, Math.min(1, normalized - position + 1)) * 100;

        return (
          <span className="review-stars__star" key={position} aria-hidden="true">
            <StarIcon className="review-stars__outline" size={16} />
            <span className="review-stars__fill" style={{ width: `${fill}%` }}>
              <StarIcon size={16} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

function formatDate(value?: string) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function reviewerName(review: GoogleReview) {
  return review.author?.trim() || 'Google reviewer';
}

export default function Reviews() {
  const reviews = googleReviews.reviews
    .filter((review) => review.text.trim().length > 0)
    .slice(0, MAX_REVIEWS);
  const total = reviews.length;
  const summaryRating = isValidRating(googleReviews.rating) ? googleReviews.rating : null;
  const reviewCount =
    typeof googleReviews.reviewCount === 'number' &&
    Number.isInteger(googleReviews.reviewCount) &&
    googleReviews.reviewCount > 0
      ? googleReviews.reviewCount
      : null;
  const snapshotDate = googleReviews.isLive
    ? null
    : formatDate(googleReviews.checkedOn);
  const mapsUrl = googleReviews.listingUrl;
  const mapsLinkLabel =
    'Read Phoring Café reviews on Google Maps (opens in a new tab)';

  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(supportsReducedMotion);
  const [pageHidden, setPageHidden] = useState(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden',
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(media.matches);

    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setPageHidden(document.visibilityState === 'hidden');
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    if (total < 2 || hovered || focusWithin || pageHidden || reducedMotion) return;

    const timer = window.setTimeout(() => {
      setCurrent((index) => (index + 1) % total);
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [current, focusWithin, hovered, pageHidden, reducedMotion, total]);

  const activeIndex = total > 0 ? current % total : 0;
  const activeReview = total > 0 ? reviews[activeIndex] ?? null : null;
  const activeDate = activeReview ? formatDate(activeReview.publishedAt) : null;
  const activeRelativeDate = activeReview?.relativeDate?.trim() || null;
  const countLabel =
    reviewCount === null
      ? 'Google rating'
      : `${reviewCount.toLocaleString('en-IN')} Google ${
          reviewCount === 1 ? 'review' : 'reviews'
        }`;

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
      setFocusWithin(false);
    }
  };

  return (
    <section id="reviews" className="reviews" aria-labelledby="reviews-title">
      <div className="container">
        <div className="reviews__head">
          <div className="reviews__intro" data-reveal>
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Guest notes
            </p>
            <h2 id="reviews-title" className="section-title section-title--light">
              What guests <em>say</em>.
            </h2>
            <p className="section-lede">
              The little things guests notice — the food, the corners, the welcome.
              Read their notes on Google.
            </p>
          </div>
        </div>

        <div className="reviews__empty" data-reveal>
          <span className="reviews__empty-mark" aria-hidden="true">“</span>
          <div className="reviews__empty-copy">
            <div className="reviews__card-top">
              <div className="reviews__card-intro">
                <p className="reviews__empty-kicker">Straight from Google</p>
                <h3>Read the latest guest notes.</h3>
              </div>

              <div className="reviews__card-rating">
                <div className="reviews__source">
                  <img
                    className="reviews__source-mark"
                    src="/images/google-g.webp"
                    width="128"
                    height="128"
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  Google rating
                </div>

                {summaryRating !== null && (
                  <div className="reviews__rating-row">
                    <span className="reviews__score">{summaryRating.toFixed(1)}</span>
                    <div className="reviews__rating-detail">
                      <span className="reviews__rating-out">out of 5</span>
                      <StarRating rating={summaryRating} />
                      <span className="reviews__rating-meta">{countLabel}</span>
                    </div>
                  </div>
                )}

                {snapshotDate && (
                  <p className="reviews__snapshot">
                    Snapshot checked{' '}
                    <time dateTime={googleReviews.checkedOn}>{snapshotDate}</time>
                  </p>
                )}
              </div>
            </div>

            <p className="reviews__empty-body">
              The latest rating and every guest review live on our Google Maps listing.
              Open it to read the newest comments in full.
            </p>

            {activeReview && (
              <div
                className="reviews__carousel"
                role="region"
                aria-roledescription="carousel"
                aria-label={`A selection of positive Google reviews, comment ${
                  activeIndex + 1
                } of ${total}`}
                tabIndex={0}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                onFocusCapture={() => setFocusWithin(true)}
                onBlurCapture={handleBlur}
              >
                <p className="sr-only">
                  Comments advance every four seconds. Focus this carousel to pause
                  the slideshow. Use the Read on Google link for the full reviews.
                </p>

                {googleReviews.selectionLabel && (
                  <p className="reviews__selection">{googleReviews.selectionLabel}</p>
                )}

                <div className="reviews__viewport">
                  <div className="reviews__stack">
                    <article
                      key={activeReview.id}
                      className="reviews__review"
                      aria-roledescription="review"
                      aria-label={`Review ${activeIndex + 1} of ${total}`}
                    >
                      <header className="reviews__review-head">
                        <span className="reviews__review-label">Google review</span>
                        {activeReview.rating && <StarRating rating={activeReview.rating} />}
                      </header>

                      <blockquote className="reviews__quote">
                        <p>{activeReview.text}</p>
                      </blockquote>

                      <footer className="reviews__review-foot">
                        <span className="reviews__reviewer">{reviewerName(activeReview)}</span>
                        {activeRelativeDate ? (
                          <span className="reviews__review-date">{activeRelativeDate}</span>
                        ) : (
                          activeDate && (
                            <time
                              className="reviews__review-date"
                              dateTime={activeReview.publishedAt}
                            >
                              Reviewed {activeDate}
                            </time>
                          )
                        )}
                        {activeReview.sourceUrl && (
                          <a
                            className="reviews__review-source"
                            href={activeReview.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Read the review by ${reviewerName(
                              activeReview,
                            )} on Google (opens in a new tab)`}
                          >
                            View on Google
                            <ArrowUpRightIcon size={13} />
                          </a>
                        )}
                      </footer>
                    </article>
                  </div>
                </div>

              </div>
            )}

            <a
              className="text-link reviews__empty-link"
              href={mapsUrl}
              {...externalListingLink}
              aria-label={mapsLinkLabel}
            >
              Read on Google
              <ArrowUpRightIcon size={15} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
