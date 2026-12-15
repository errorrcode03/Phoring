import googleListing from './google-listing.json';

export type CafeHour = {
  days: string;
  time: string;
};

export type CafeSocial = {
  label: string;
  url: string;
};

/**
 * Owner-editable café details.
 *
 * Only confirmed information belongs here. The details below are taken from the
 * café's Google Maps listing. Empty values are hidden on the site.
 *
 * Add, for example:
 *   addressLines: ['12 Example Lane', 'Kolkata 700000'],
 *   hours: [{ days: 'Monday – Sunday', time: '10:00 am – 10:00 pm' }],
 *   phone: '+91 90000 00000',
 *   socials: [{ label: 'Instagram', url: 'https://instagram.com/...' }],
 */
export const cafe = {
  name: 'Phoring Café',
  tagline: 'Food, Feel, Fly',
  addressLines: [
    'Lane next to Lady Chemical School',
    'Bireshwar Chakraborty lane',
    'Krishnanagar, West Bengal 741101',
  ],
  hours: [
    { days: 'Monday – Friday', time: '1:30 pm – 11:00 pm' },
    { days: 'Saturday – Sunday', time: '11:00 am – 11:00 pm' },
  ],
  phone: '+91 89001 92985',
  email: '',
  // The café's verified Google Maps listing, resolved from the place share
  // link to the Phoring place page (hex Place ID 0x39f92173ebdbd48f:0x4be3c1061f013fe).
  // "!18m1!1e1" lands on the place's review dialog where Google supports it;
  // without the review flow, Google opens the same listing (it needs no API
  // key, Place ID, or other client-side credentials). This is the single
  // source for the Visit address link, the Reviews links, and the Rate us
  // section, so change it here only after checking it on Google Maps.
  mapsUrl: googleListing.url,
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/cafe_phoring/' },
    { label: 'Facebook', url: 'https://www.facebook.com/phoring63/' },
  ] as CafeSocial[],
};

/**
 * The single verified Google Maps listing used by the Visit address, the
 * Reviews links, the RATE US button, and the Rate us on Google QR code.
 */
export const googleListingUrl = cafe.mapsUrl;

/** Attributes for external listing links, kept identical everywhere. */
export const externalListingLink = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;

export const hasCafeDetails =
  cafe.addressLines.length > 0 ||
  cafe.hours.length > 0 ||
  Boolean(cafe.phone) ||
  Boolean(cafe.email) ||
  Boolean(cafe.mapsUrl) ||
  cafe.socials.length > 0;
