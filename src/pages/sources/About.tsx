import { faq } from "../../content/faq";

export function About() {
  return (
    <section className="docs-card sources-about" id="about">
      <div className="docs-section-head">
        <h2>About Audition</h2>
      </div>
      <p>
        Audition is a browser-based headphone simulator. Switch between models and noise control
        modes, explore fit trials, load your own audio, and shape the sound with presets or a
        ten-band equalizer. Audio is processed in your browser, so nothing you open or adjust is
        sent to a server.
      </p>
      <details className="docs-details">
        <summary>Common questions</summary>
        <div className="docs-details-body faq-list">
          {faq.map((item) => (
            <div className="faq-item" key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}
