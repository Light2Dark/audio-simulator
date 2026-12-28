import { publicPath } from "../../publicPath";
import { Download, ExternalLink } from "lucide-react";
import { tuningDownloads } from "../../content/sources";
import { ResourceLink } from "./links";

export function Tuning() {
  return (
    <section className="docs-card" id="tuning">
      <div className="docs-section-head">
        <h2>Frequency response measurements</h2>
        <div className="docs-actions">
          <ResourceLink
            label="AutoEq license"
            filename="AutoEq-LICENSE.txt"
            href={publicPath("/downloads/tuning/AutoEq-LICENSE.txt")}
          />
          <ResourceLink
            label="Source manifest"
            filename="sources.csv"
            href={publicPath("/downloads/sources.csv")}
          />
        </div>
      </div>
      <p>
        Download headphone response curves from the AutoEq snapshot. The table includes both
        measurement sources for the Sony WH-1000XM6.
      </p>
      <div className="table-wrap">
        <table className="download-table">
          <thead>
            <tr>
              <th>Headphone</th>
              <th>Source</th>
              <th>Measurement file</th>
            </tr>
          </thead>
          <tbody>
            {tuningDownloads.map((item) => (
              <tr key={item.href}>
                <td>
                  {item.model}
                  {item.estimated && <small>Estimated simulator profile</small>}
                </td>
                <td className="table-source">{item.source}</td>
                <td>
                  <a className="download-chip" href={item.href} download={item.filename}>
                    <Download aria-hidden="true" />
                    {item.filename}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="docs-inline-links">
        <a
          href="https://github.com/jaakkopasanen/AutoEq/tree/7ae0f56d53074872b028649617a22bbb4232feb7"
          target="_blank"
          rel="noreferrer"
        >
          AutoEq measurement snapshot <ExternalLink aria-hidden="true" />
        </a>
        <a
          href="https://github.com/jaakkopasanen/AutoEq/issues/1107"
          target="_blank"
          rel="noreferrer"
        >
          Upstream redistribution discussion <ExternalLink aria-hidden="true" />
        </a>
      </p>
    </section>
  );
}
