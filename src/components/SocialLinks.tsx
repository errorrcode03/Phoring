import { cafe } from '../data/cafe';
import { ArrowUpRightIcon, FacebookIcon, InstagramIcon } from './Icons';

function SocialIcon({ label }: { label: string }) {
  const network = label.trim().toLowerCase();

  if (network === 'instagram') return <InstagramIcon size={17} />;
  if (network === 'facebook') return <FacebookIcon size={17} />;
  return <ArrowUpRightIcon size={16} />;
}

type SocialLinksProps = {
  /** Details links include visible text; footer links are compact icon buttons. */
  variant?: 'details' | 'footer';
};

export default function SocialLinks({ variant = 'details' }: SocialLinksProps) {
  if (cafe.socials.length === 0) return null;

  return (
    <div className={variant === 'details' ? 'details-socials' : 'site-footer__socials'}>
      {cafe.socials.map((social) => (
        <a
          key={social.url}
          className={variant === 'details' ? 'details-social' : 'site-footer__social'}
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${social.label} — Phoring Café (opens in a new tab)`}
        >
          <SocialIcon label={social.label} />
          {variant === 'details' && <span>{social.label}</span>}
        </a>
      ))}
    </div>
  );
}
