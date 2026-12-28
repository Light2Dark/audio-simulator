import { publicPath } from "../../publicPath";
import { ExternalLink } from "lucide-react";
import { sceneDownloads } from "../../content/sources";
import { DownloadButton, ResourceLink } from "./links";

export function Environments() {
  return (
    <section className="docs-card" id="environments">
      <div className="docs-section-head">
        <h2>Environment audio</h2>
        <ResourceLink
          label="Scene credits"
          filename="credits.txt"
          href={publicPath("/scenes/credits.txt")}
        />
      </div>
      <p>Download the six stereo environment loops or find the original recordings on Freesound.</p>
      <div className="audio-grid">
        {sceneDownloads.map((scene) => (
          <article key={scene.href} className="audio-item">
            <div className="audio-item-copy">
              <h3>{scene.title}</h3>
              <p>{scene.description}</p>
              <a href={scene.sourceUrl} target="_blank" rel="noreferrer">
                {scene.credit} on Freesound <ExternalLink aria-hidden="true" />
              </a>
            </div>
            <DownloadButton href={scene.href} filename={scene.filename}>
              {scene.filename}
            </DownloadButton>
          </article>
        ))}
      </div>
    </section>
  );
}
