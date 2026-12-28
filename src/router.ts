import { publicPath } from "./publicPath";

export type Route = "simulator" | "sources";

export function routeFromPath(pathname: string, base = import.meta.env.BASE_URL): Route {
  const cleaned =
    pathname
      .slice(pathname.startsWith(base) ? base.length : 0)
      .replace(/^\//, "")
      .replace(/\/+$/, "") || "/";
  return cleaned === "sources" ? "sources" : "simulator";
}

export function pathForRoute(route: Route) {
  return publicPath(route === "sources" ? "sources/" : "");
}

export function routeTitle(route: Route) {
  return route === "sources"
    ? "Sources & methodology — Audition"
    : "Audition — Headphone simulator";
}
