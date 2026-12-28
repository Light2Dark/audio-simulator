import type { MouseEvent } from "react";
import { ArrowLeft, AudioLines, BookOpen, Headphones } from "lucide-react";
import { hasKey, playbackDevices, type Controls } from "../simulation/config";
import { pathForRoute, type Route } from "../router";
import { About } from "./simulator/About";

function plainClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function SiteHeader({
  route,
  onNavigate,
  controls,
}: {
  route: Route;
  onNavigate: (route: Route) => void;
  controls?: Controls;
}) {
  const isSimulator = route === "simulator";
  const nextRoute: Route = isSimulator ? "sources" : "simulator";
  const nextLabel = isSimulator ? "Sources and methodology" : "Open simulator";

  function navigate(event: MouseEvent<HTMLAnchorElement>, target: Route) {
    if (!plainClick(event)) return;
    event.preventDefault();
    onNavigate(target);
  }

  return (
    <header>
      <a
        className="brand"
        href={pathForRoute("simulator")}
        aria-label="Audition home"
        onClick={(event) => navigate(event, "simulator")}
      >
        <AudioLines aria-hidden="true" />
        Audition
      </a>
      <div className="header-actions">
        {controls && (
          <label className="device">
            <Headphones aria-hidden="true" />
            <span>I'm wearing</span>
            <select
              id="device"
              aria-label="Headphones I'm wearing"
              value={controls.config.device}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "unknown" || hasKey(playbackDevices, value))
                  controls.change({ device: value });
              }}
            >
              <option value="unknown">Unknown headphones</option>
              {Object.entries(playbackDevices).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        <a
          className="nav-link"
          href={pathForRoute(nextRoute)}
          aria-label={nextLabel}
          onClick={(event) => navigate(event, nextRoute)}
        >
          {isSimulator ? <BookOpen aria-hidden="true" /> : <ArrowLeft aria-hidden="true" />}
          <span>{isSimulator ? "Sources & method" : "Simulator"}</span>
        </a>
        {controls && <About />}
      </div>
    </header>
  );
}
