import { publicPath } from "../../publicPath";
import { ExternalLink } from "lucide-react";
import { demoDownloads } from "../../content/sources";
import { DownloadButton, ResourceLink } from "./links";

export function DemoMusic() {
  return (
    <section className="docs-card" id="demo-music">
      <div className="docs-section-head">
        <h2>Demo music</h2>
        <ResourceLink
          label="Music credits"
          filename="credits.txt"
          href={publicPath("/music/credits.txt")}
        />
      </div>
      <p>Audition uses tracks matched in level so you can compare headphones at similar volumes.</p>
      <div className="audio-grid">
        {demoDownloads.map((track) => (
          <article key={track.href} className="audio-item">
            <div className="audio-item-copy">
              <h3>{track.title}</h3>
              <p>{track.description}</p>
              <a href={track.sourceUrl} target="_blank" rel="noreferrer">
                {track.credit} <ExternalLink aria-hidden="true" />
              </a>
            </div>
            <DownloadButton href={track.href} filename={track.filename}>
              {track.filename}
            </DownloadButton>
          </article>
        ))}
      </div>
    </section>
  );
}
