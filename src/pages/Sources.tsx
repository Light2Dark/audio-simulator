import { publicPath } from "../publicPath";
import { DownloadButton } from "./sources/links";
import type { Route } from "../router";
import { SiteHeader } from "../components/SiteHeader";
import { About } from "./sources/About";
import { Methodology } from "./sources/Methodology";
import { Tuning } from "./sources/Tuning";
import { Isolation } from "./sources/Isolation";
import { Environments } from "./sources/Environments";
import { DemoMusic } from "./sources/DemoMusic";
import { Derived } from "./sources/Derived";
import { Licensing } from "./sources/Licensing";

export function Sources({ onNavigate }: { onNavigate: (route: Route) => void }) {
  return (
    <>
      <SiteHeader route="sources" onNavigate={onNavigate} />
      <main className="docs">
        <section className="docs-hero">
          <div>
            <h1>Sources &amp; methodology</h1>
          </div>
          <div className="docs-actions">
            <DownloadButton
              href={publicPath("/downloads/sources.csv")}
              filename="sources.csv"
              primary
            >
              Source manifest
            </DownloadButton>
            <DownloadButton href={publicPath("/filters.bin")} filename="filters.bin">
              Compiled filters
            </DownloadButton>
          </div>
        </section>

        <About />

        <Methodology />

        <Tuning />

        <Isolation />

        <Environments />

        <DemoMusic />

        <Derived />

        <Licensing />
      </main>
    </>
  );
}
