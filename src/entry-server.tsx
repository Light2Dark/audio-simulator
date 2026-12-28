import { renderToString } from "react-dom/server";
import { App } from "./App";
import type { Route } from "./router";

export function render(route: Route) {
  return renderToString(<App initialRoute={route} />);
}
