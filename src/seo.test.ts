import { expect, it } from "vite-plus/test";
import { llmsTxt } from "./content/llms";
import { faq } from "./content/faq";
import { headHtml, pageSeo, structuredData } from "./seo";
import type { Route } from "./router";

const siteRoot = "https://example.com/simulator/";
const links = {
  root: pageSeo("simulator", siteRoot).url,
  simulator: pageSeo("simulator", siteRoot).url,
  sources: pageSeo("sources", siteRoot).url,
};

it("builds canonical metadata and structured data for both routes", () => {
  for (const route of ["simulator", "sources"] satisfies readonly Route[]) {
    const seo = pageSeo(route, siteRoot);
    expect(seo.url.startsWith(links.root)).toBe(true);
    expect(seo.image).toBe(`${links.root}og-image.png`);
    const data = structuredData(route, seo, siteRoot) as { "@graph": { "@type": string }[] };
    expect(data["@graph"].length).toBe(route === "sources" ? 3 : 1);
    const html = headHtml(route, siteRoot);
    expect(html).toContain(`<link rel="canonical" href="${seo.url}" />`);
    expect(html).toContain('<meta property="og:image"');
    expect(html).toContain('type="application/ld+json"');
  }
  const sources = structuredData("sources", pageSeo("sources", siteRoot), siteRoot) as {
    "@graph": { "@type": string; mainEntity?: unknown[] }[];
  };
  expect(sources["@graph"].find((item) => item["@type"] === "FAQPage")?.mainEntity).toHaveLength(
    faq.length,
  );
});

it("lists pages, downloads, and FAQ answers in llms.txt", () => {
  const text = llmsTxt(links);
  expect(text).toContain(`[Headphone simulator](${links.simulator})`);
  expect(text).toContain(`[Sources and methodology](${links.sources})`);
  expect(text).toContain(`${links.root}downloads/sources.csv`);
  expect(text).toContain(`${links.root}docs/measurements.md`);
  for (const item of faq) expect(text).toContain(`### ${item.question}`);
});
