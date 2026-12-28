import { publicPath } from "../../publicPath";
import { Download, ExternalLink } from "lucide-react";
import { models } from "../../simulation/config";
import { isolationRows, type DownloadLink } from "../../content/sources";
import { ResourceLink } from "./links";
const datasetResources: readonly DownloadLink[] = [
  {
    label: "Dataset documentation (PDF)",
    filename: "HP_DATASET_Doc.pdf",
    href: publicPath("/downloads/isolation/HP_DATASET_Doc.pdf"),
  },
  {
    label: "Dataset overview (XLSX)",
    filename: "HP_DATASET_OVERVIEW.xlsx",
    href: publicPath("/downloads/isolation/HP_DATASET_OVERVIEW.xlsx"),
  },
  {
    label: "Open-ear reference sessions (ZIP)",
    filename: "KEMAR_HRTF_no_headphone.zip",
    href: publicPath("/downloads/isolation/KEMAR_HRTF_no_headphone.zip"),
  },
  {
    label: "Placement power spectra (NPZ)",
    filename: "stereo-placements.npz",
    href: publicPath("/downloads/isolation/stereo-placements.npz"),
  },
  {
    label: "Resource catalog (JSON)",
    filename: "catalog.json",
    href: publicPath("/downloads/isolation/catalog.json"),
  },
  {
    label: "Archive contents (JSON)",
    filename: "archive-contents.json",
    href: publicPath("/downloads/isolation/archive-contents.json"),
  },
];

export function Isolation() {
  return (
    <section className="docs-card" id="noise-control">
      <div className="docs-section-head">
        <h2>Noise control measurements</h2>
        <a
          className="download-button"
          href="https://doi.org/10.25835/8g7nos9w"
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink aria-hidden="true" />
          Hannover dataset
        </a>
      </div>
      <p>
        Download the first Hannover lab trial for each available mode. The placement spectra contain
        processed data for trials 2–5.
      </p>
      <div className="resource-row">
        {datasetResources.map((resource) => (
          <ResourceLink key={resource.href} {...resource} />
        ))}
      </div>
      <div className="table-wrap">
        <table className="download-table">
          <thead>
            <tr>
              <th>Headphone</th>
              <th>Measured modes</th>
            </tr>
          </thead>
          <tbody>
            {isolationRows.map((row) => (
              <tr key={row.id}>
                <td>
                  {row.model}
                  {models[row.id].isolationConfidence === "unverified" && (
                    <small>Unverified isolation</small>
                  )}
                </td>
                <td>
                  {row.downloads.map((download) => (
                    <a
                      key={download.href}
                      className="download-chip"
                      href={download.href}
                      download={download.filename}
                    >
                      <Download aria-hidden="true" />
                      {download.label}
                    </a>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details className="docs-details">
        <summary>Measurement notes</summary>
        <div className="docs-details-body">
          <ul className="docs-list">
            <li>
              Huawei FreeBuds Pro and Dolby Dimension show unusual responses. Their noise-control
              accuracy remains unverified.
            </li>
            <li>
              Audition excludes the archive labelled Bose QC45 because its filenames identify
              AirPods Pro.
            </li>
          </ul>
        </div>
      </details>
    </section>
  );
}
