import { useEffect, useReducer, useState } from "react";
import { configure, defaults } from "./simulation/config";
import { usePlayback } from "./hooks/usePlayback";
import { Simulator } from "./pages/Simulator";
import { Sources } from "./pages/Sources";
import { pathForRoute, routeFromPath, type Route } from "./router";
import { applyDocumentSeo } from "./seo";

export function App({ initialRoute }: { initialRoute?: Route }) {
  const [route, setRoute] = useState<Route>(
    () => initialRoute ?? routeFromPath(window.location.pathname),
  );

  const [config, change] = useReducer(configure, defaults);
  const playback = usePlayback(config, route === "simulator");
  useEffect(() => {
    applyDocumentSeo(route);
  }, [route]);

  const { pause } = playback;
  useEffect(() => {
    const sync = () => {
      const next = routeFromPath(window.location.pathname);
      if (next === "sources") pause();
      setRoute(next);
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [pause]);

  function navigate(next: Route) {
    if (next === "sources") pause();
    if (window.location.pathname !== pathForRoute(next)) {
      window.history.pushState(null, "", pathForRoute(next));
    }
    setRoute(next);
    window.scrollTo({ top: 0 });
  }

  return route === "sources" ? (
    <Sources onNavigate={navigate} />
  ) : (
    <Simulator onNavigate={navigate} controls={{ config, change }} playback={playback} />
  );
}
