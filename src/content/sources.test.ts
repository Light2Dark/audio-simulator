import { existsSync } from "node:fs";
import { expect, it } from "vite-plus/test";
import { routeFromPath } from "../router";
import { demoDownloads, isolationRows, sceneDownloads, tuningDownloads } from "./sources";

it("links every source download to a file shipped from public", () => {
  const links = [
    ...tuningDownloads.map(({ href }) => href),
    ...isolationRows.flatMap(({ downloads }) => downloads.map(({ href }) => href)),
    ...sceneDownloads.map(({ href }) => href),
    ...demoDownloads.map(({ href }) => href),
  ];
  expect(tuningDownloads).toHaveLength(12);
  expect(isolationRows).toHaveLength(6);
  expect(sceneDownloads).toHaveLength(6);
  expect(demoDownloads).toHaveLength(4);
  for (const href of links) {
    const path = "public/" + decodeURIComponent(href.slice(1));
    expect(existsSync(path), path).toBe(true);
  }
});

it("routes the simulator and documentation paths", () => {
  expect(routeFromPath("/")).toBe("simulator");
  expect(routeFromPath("/sources")).toBe("sources");
  expect(routeFromPath("/sources/")).toBe("sources");
  expect(routeFromPath("/audio-simulator/", "/audio-simulator/")).toBe("simulator");
  expect(routeFromPath("/audio-simulator/sources/", "/audio-simulator/")).toBe("sources");
});
