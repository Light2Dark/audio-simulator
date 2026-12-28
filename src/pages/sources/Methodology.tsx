export function Methodology() {
  return (
    <section className="docs-card" id="methodology">
      <div className="docs-section-head">
        <h2>Methodology</h2>
      </div>
      <p>Audition runs in your browser. Audio files you open stay on your device.</p>
      <ul className="docs-list">
        <li>
          <strong>Playback tuning.</strong> Audition adjusts the sound of your headphones to
          approximate the selected model. If your headphones are unknown, it uses the median
          response of the models with tuning data.
        </li>
        <li>
          <strong>Noise control.</strong> ANC and transparency change the environment audio. Choose{" "}
          <strong>Bare ears</strong> to hear the scene without isolation.
        </li>
        <li>
          <strong>Fit.</strong> <strong>Typical</strong> uses the median of five lab trials. Select
          a trial to hear how reseating the headphones changed how much noise got through.
        </li>
      </ul>
      <p>
        Use the simulator to compare measured differences in tone and noise control. The filters
        average sound across directions and have yet to be validated against physical headphones.
      </p>
      <details className="docs-details">
        <summary>Filter design and audio preparation</summary>
        <div className="docs-details-body">
          <h3>Playback filters</h3>
          <ul className="docs-list">
            <li>
              Audition smooths the measured responses and centres them over 300–1,500 Hz. It limits
              the difference to ±10 dB, tapers it to zero from 8 to 15 kHz, and matches levels using
              pink-noise energy.
            </li>
            <li>
              The Sony WH-1000XM6 estimate adds the difference between Super Review’s XM5 and XM6
              measurements to RTINGS’ XM5 response.
            </li>
          </ul>
          <h3>Isolation filters</h3>
          <p>
            For each ear, Audition averages power across 72 horizontal directions and compares it
            with four open-ear reference sessions. It smooths the difference and limits it to −50 to
            +6 dB. Both filter types use 8,193 taps at 48 kHz.
          </p>
          <h3>Environment loops</h3>
          <p>
            Scenes are 75-second stereo MP3s at 48 kHz and 160 kbps. A two-second equal-power
            crossfade joins the ends, and Audition adjusts playback to −24 LUFS before isolation.
          </p>
          <h3>Limits of the measurements</h3>
          <p>
            Isolation is an average for each ear. The measurements capture a fixed lab setup,
            leaving adaptive ANC, wind, individual fit, comfort, and perceived loudness outside the
            scope of the simulation.
          </p>
        </div>
      </details>
    </section>
  );
}
