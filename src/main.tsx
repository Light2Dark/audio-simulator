import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "./style.css";
import { StrictMode, useEffect, useReducer, useState } from "react";
import { createRoot } from "react-dom/client";
import { configure, defaults } from "./simulation/config";
import { usePlayback } from "./hooks/usePlayback";
import { Simulator } from "./pages/Simulator";
import { Sources } from "./pages/Sources";
import { pathForRoute, routeFromPath, routeTitle, type Route } from "./router";

function App() {
  const [route, setRoute] = useState<Route>(() => routeFromPath(window.location.pathname));

  const [config, change] = useReducer(configure, defaults);
  const playback = usePlayback(config, route === "simulator");
  useEffect(() => {
    document.title = routeTitle(route);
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

const root = document.getElementById("root");
if (!root) throw Error("Missing application root");
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
