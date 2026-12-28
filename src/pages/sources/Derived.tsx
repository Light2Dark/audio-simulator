import { publicPath } from "../../publicPath";
import { DownloadButton, ResourceLink } from "./links";

export function Derived() {
  return (
    <section className="docs-card" id="derived">
      <div className="docs-section-head">
        <h2>Derived files</h2>
      </div>
      <p>
        The simulator loads the filter bank to apply headphone tuning and isolation. The source
        manifest lists the measurement files and where they came from.
      </p>
      <div className="resource-row">
        <DownloadButton href={publicPath("/filters.bin")} filename="filters.bin" primary>
          Filter bank (filters.bin)
        </DownloadButton>
        <ResourceLink
          label="Source manifest (CSV)"
          filename="sources.csv"
          href={publicPath("/downloads/sources.csv")}
        />
      </div>
      <details className="docs-details">
        <summary>How to regenerate the filters</summary>
        <div className="docs-details-body">
          <p>
            Run <code>npm run filters</code> from the project root. The script{" "}
            <code>measurements/generate.py</code> builds the filter bank and catalog.
          </p>
        </div>
      </details>
    </section>
  );
}
