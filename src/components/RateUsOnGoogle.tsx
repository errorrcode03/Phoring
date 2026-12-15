import { externalListingLink, googleListingUrl } from '../data/cafe';

/**
 * Generated from src/data/google-listing.json by scripts/prepare-qr.mjs.
 * The same JSON supplies the canonical link used by the navigation RATE US
 * button and the direct link under the card.
 */
const QR_IMAGE = '/images/phoring-google-qr.png';

export default function RateUsOnGoogle() {
  const listingUrl = googleListingUrl;

  return (
    <section id="rate-us" className="rate-us" aria-labelledby="rate-us-title">
      <div className="container rate-us__inner">
        <header className="rate-us__head" data-reveal>
          <h2 id="rate-us-title" className="section-title section-title--light rate-us__title">
            A moment at Phoring?
          </h2>
          <p className="rate-us__lede">Tell other guests how it felt.</p>
        </header>

        <div className="rate-us__deco" aria-hidden="true" data-reveal>
          <div className="rate-us__card">
            <img
              className="rate-us__google-logo"
              src="/images/google-logo.webp"
              alt="Google"
              width="272"
              height="92"
              decoding="async"
            />

            <a
              className="rate-us__qr"
              href={listingUrl}
              {...externalListingLink}
              aria-label="Scan this QR code or open the Phoring Café listing on Google Maps (opens in a new tab)"
            >
              <img
                className="rate-us__qr-image"
                src={QR_IMAGE}
                alt="QR code that opens Phoring Café’s Google Maps listing"
                width="240"
                height="240"
                decoding="async"
              />
            </a>

            <p className="rate-us__qr-caption">Scan to review</p>
          </div>
        </div>

        <a className="text-link rate-us__link" href={listingUrl} {...externalListingLink}>
          Open Phoring on Google Maps
        </a>
      </div>
    </section>
  );
}
