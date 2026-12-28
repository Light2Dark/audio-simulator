export type Route = "simulator" | "sources";

export function routeFromPath(pathname: string): Route {
  const cleaned = pathname.replace(/\/+$/, "") || "/";
  return cleaned === "/sources" ? "sources" : "simulator";
}

export function pathForRoute(route: Route) {
  return route === "sources" ? "/sources" : "/";
}

export function routeTitle(route: Route) {
  return route === "sources"
    ? "Sources & methodology — Audition"
    : "Audition — Headphone simulator";
}
