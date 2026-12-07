const phrases = ['Food', 'Feel', 'Fly', 'Good food. Better vibes.', 'Phoring Café'];

export default function TaglineMarquee() {
  return (
    <div className="tagline-strip" aria-hidden="true">
      <div className="tagline-strip__track">
        {[0, 1, 2, 3].map((copy) => (
          <div className="tagline-strip__group" key={copy}>
            {phrases.map((phrase) => (
              <span className="tagline-strip__unit" key={`${copy}-${phrase}`}>
                <span>{phrase}</span>
                <span className="tagline-strip__diamond" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
