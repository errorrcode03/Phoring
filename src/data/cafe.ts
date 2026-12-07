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
  mapsUrl: 'https://maps.app.goo.gl/mLBTJB7PPKhgRhrbA?g_st=ac',
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/cafe_phoring/' },
    { label: 'Facebook', url: 'https://www.facebook.com/phoring63/' },
  ] as CafeSocial[],
};

export const hasCafeDetails =
  cafe.addressLines.length > 0 ||
  cafe.hours.length > 0 ||
  Boolean(cafe.phone) ||
  Boolean(cafe.email) ||
  Boolean(cafe.mapsUrl) ||
  cafe.socials.length > 0;
