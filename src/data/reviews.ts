import { googleListingUrl } from './cafe';

export type GoogleReview = {
  /** Stable identifier used as a React key. */
  id: string;
  /** Reviewer display name exactly as provided, or null if unavailable. */
  author: string | null;
  /** Verified whole-star rating; omitted when the source does not provide one. */
  rating?: 1 | 2 | 3 | 4 | 5;
  /** The complete review text, unedited and untruncated. */
  text: string;
  /** ISO publish date, included only when a verified date is available. */
  publishedAt?: string;
  /** Relative age exactly as Google displays it, when no ISO date is available. */
  relativeDate?: string;
  /** Optional permalink to this review on Google, when the source provides one. */
  sourceUrl?: string;
};

export type GoogleReviewsData = {
  /** Verified overall rating out of five. */
  rating: number | null;
  /** Verified total number of Google reviews. */
  reviewCount: number | null;
  /** Reviews supplied by the selected source, in the order shown. */
  reviews: GoogleReview[];
  /** True only when a server-side Google integration supplied this data. */
  isLive: boolean;
  /** ISO date of a non-live snapshot. Omitted when the data is live. */
  checkedOn?: string;
  /**
   * Public Google Maps listing used for attribution and source links. Left
   * empty here so it can never drift from the verified listing in cafe.ts.
   */
  listingUrl: string;
  /** Visible description of how the selection was assembled. */
  selectionLabel?: string;
  /** Exact ordering used by the source, when reviews are supplied. */
  ordering?: string;
};

/**
 * Static Google review data for the Reviews section. The listing URL comes from
 * the verified Google Maps listing in `cafe.ts`; every Google Maps link on the
 * site points at that one place.
 *
 * The 4.2 rating and 34-review count are a dated snapshot of the public Google
 * Maps listing checked on 6 December 2026. The ten positive comments below are
 * a static, owner-supplied selection from the café's Google reviews — not a live
 * API response and not the complete set of reviews.
 *
 * The source did not provide individual star ratings for these comments, so the
 * optional rating field is omitted rather than assuming five stars. Relative
 * dates are shown exactly as supplied. This is intentionally static: no API,
 * backend, or credentials are involved.
 */
export const googleReviews: GoogleReviewsData = {
  rating: 4.2,
  reviewCount: 34,
  isLive: false,
  checkedOn: '2026-12-06',
  listingUrl: googleListingUrl,
  selectionLabel: 'A selection of positive Google reviews',
  reviews: [
    {
      id: 'mist',
      author: 'mist',
      text: 'A perfect place for spending your quality time with your loved one or by yourself. The ambience is beautifully decorated with minimal decorations prioritising the charm of simplicity. The foods served here are delicious. Must visit. Self service is preferred.',
      relativeDate: '7 months ago',
    },
    {
      id: 'rupam-das',
      author: 'Rupam Das',
      text: 'A really good cafe, the quality and taste of the food here are unmatched—overall, it\'s excellent.❤️',
      relativeDate: '4 months ago',
    },
    {
      id: 'soumik-khan',
      author: 'Soumik Khan',
      text: 'The most beautiful cafe in Krishnanagar, perfect for spending unforgettable moments.',
      relativeDate: '6 months ago',
    },
    {
      id: 'ankita-biswas',
      author: 'Ankita Biswas',
      text: 'Very good food and delicious in affordable price',
      relativeDate: '8 months ago',
    },
    {
      id: 'trisha-biswas',
      author: 'Trisha Biswas',
      text: 'My comfort place lately✨',
      relativeDate: '6 months ago',
    },
    {
      id: 'naitik-sanyal-a-52',
      author: 'Naitik Sanyal A 52',
      text: 'Best cafe in krishnagar',
      relativeDate: '5 months ago',
    },
    {
      id: 'disha-biswas',
      author: 'Disha Biswas',
      text: 'The ambience is very cozy, perfect for chilling',
      relativeDate: '6 months ago',
    },
    {
      id: 'jitopriyo-bandyopadhyay',
      author: 'Jitopriyo Bandyopadhyay',
      text: 'Foods are good and value for money',
      relativeDate: '8 months ago',
    },
    {
      id: 'ritaban-ghosh',
      author: 'Ritaban Ghosh',
      text: 'Excellent♥️',
      relativeDate: '5 months ago',
    },
    {
      id: 'anuj-biswas',
      author: 'Anuj Biswas',
      text: 'Dad didir sathe ekbar dekha kore asbe\nFeels like home❤️',
      relativeDate: '7 months ago',
    },
  ],
};
