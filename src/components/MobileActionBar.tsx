import { cafe } from '../data/cafe';
import { Link, useRouter } from '../router';
import { MenuIcon, PhoneIcon, PinIcon } from './Icons';

type MobileActionBarProps = {
  hidden?: boolean;
};

export default function MobileActionBar({ hidden = false }: MobileActionBarProps) {
  const { page } = useRouter();

  if (hidden) return null;

  const mapsHref = cafe.mapsUrl.trim();
  const phoneDigits = cafe.phone.replace(/[^\d+]/g, '');
  const telHref = cafe.phone.trim() && phoneDigits ? `tel:${phoneDigits}` : '';

  return (
    <div className="mobile-bar">
      <nav className="mobile-bar__nav" aria-label="Quick actions">
        <Link
          className={`mobile-bar__action${page === 'menu' ? ' is-active' : ''}`}
          href="/menu"
          aria-current={page === 'menu' ? 'page' : undefined}
        >
          <MenuIcon size={17} />
          <span>Menu</span>
        </Link>

        {mapsHref && (
          <a
            className="mobile-bar__action"
            href={mapsHref}
            target="_blank"
            rel="noreferrer"
            aria-label="Directions to Phoring Café on Google Maps"
          >
            <PinIcon size={17} />
            <span>Directions</span>
          </a>
        )}

        {telHref && (
          <a
            className="mobile-bar__action"
            href={telHref}
            aria-label={`Call Phoring Café at ${cafe.phone}`}
          >
            <PhoneIcon size={17} />
            <span>Call</span>
          </a>
        )}
      </nav>
    </div>
  );
}
