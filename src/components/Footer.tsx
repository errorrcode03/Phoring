import { Link, useRouter } from '../router';
import { ArrowUpIcon, MailIcon, PhoneIcon } from './Icons';
import SocialLinks from './SocialLinks';

const footerLinks = [
  { label: 'Home', href: '/' },
  { label: 'Menu', href: '/menu' },
  { label: 'Visit', href: '/#visit' },
  { label: 'Reviews', href: '/#reviews' },
];

const developer = {
  name: 'Sayan Mistri',
  email: 'sayan2003mistri@gmail.com',
  phone: '+91 90735 85816',
  phoneHref: '+919073585816',
};

export default function Footer() {
  const { page } = useRouter();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <Link className="site-footer__brand" href="/" aria-label="Phoring Café — back to home">
            <img
              src="/images/phoring-mark.webp"
              width="320"
              height="320"
              alt=""
            />
            <span>
              <span className="site-footer__name">Phoring Café</span>
              <span className="site-footer__sub">Food, Feel, Fly</span>
            </span>
          </Link>

          <nav className="site-footer__nav" aria-label="Footer">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href}>{link.label}</Link>
            ))}
          </nav>

          <Link className="back-to-top" href={page === 'home' ? '/#home' : '/menu'}>
            Back to top
            <ArrowUpIcon size={16} />
          </Link>
        </div>

        <p className="site-footer__statement">
          Food, <em>Feel,</em> Fly<span aria-hidden="true">.</span>
        </p>

        <div className="site-footer__base">
          <span>Phoring Café</span>
          <span>AC / NON-AC</span>
          <span>Good food. Better vibes.</span>
        </div>

        <div className="site-footer__social-row">
          <span className="site-footer__social-label">Follow Phoring</span>
          <SocialLinks variant="footer" />
        </div>

        <div className="site-footer__credit">
          <span className="site-footer__credit-label">
            Website by <strong>{developer.name}</strong>
          </span>
          <div className="site-footer__credit-links">
            <a href={`mailto:${developer.email}`}>
              <MailIcon size={14} />
              {developer.email}
            </a>
            <a href={`tel:${developer.phoneHref}`}>
              <PhoneIcon size={14} />
              {developer.phone}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
