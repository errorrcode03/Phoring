import { useState } from 'react';
import { Link } from '../router';
import { ArrowDownIcon } from './Icons';
import OpeningStatus from './OpeningStatus';

type HeroProps = {
  ready: boolean;
};

export default function Hero({ ready }: HeroProps) {
  const [mediaFailed, setMediaFailed] = useState(false);

  return (
    <section
      id="home"
      className={`hero${ready ? ' is-ready' : ''}`}
      aria-labelledby="hero-title"
    >
      <div className="hero__media">
        {!mediaFailed && (
          <img
            src="/images/phoring-room-1200.webp"
            srcSet="/images/phoring-room-800.webp 800w, /images/phoring-room-1200.webp 1200w, /images/phoring-room-1773.webp 1773w"
            sizes="100vw"
            width="1773"
            height="2364"
            alt="The warm AC room at Phoring Café, with wooden tables, pale walls, and dark brown doors."
            fetchPriority="high"
            decoding="async"
            onError={() => setMediaFailed(true)}
          />
        )}
      </div>
      <div className="hero__veil" aria-hidden="true" />

      <div className="container hero__inner">
        <OpeningStatus className="hero__status" />
        <div className="hero__content">
          <p className="eyebrow eyebrow--light hero__eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            Good food. Better vibes.
          </p>
          <h1 id="hero-title" className="hero__title">
            Phoring <span className="hero__cafe">Café</span>
          </h1>
          <p className="hero__tagline">
            Food, Feel, Fly
            <span className="hero__tagline-dot" aria-hidden="true">.</span>
          </p>
          <p className="hero__lede">
            A warm room, a full menu, and a seat waiting for you. Come in,
            take your time, and stay for the feeling.
          </p>
          <div className="hero__actions">
            <Link className="button button--primary" href="/menu">
              See the full menu
              <ArrowDownIcon size={17} />
            </Link>
            <Link className="button button--ghost" href="/#visit">Visit the café</Link>
          </div>
        </div>

        <div className="hero__foot">
          <Link className="scroll-cue" href="/#menu-preview">
            <span className="scroll-cue__line" aria-hidden="true" />
            Scroll to the menu
          </Link>
          <p className="hero__aside">Winter Special Menu · Full list on the menu page</p>
        </div>
      </div>
    </section>
  );
}
