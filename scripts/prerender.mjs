import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { createServer } from "vite";

const base = process.env.AUDITION_BASE_PATH ?? "/";
const dist = resolve("dist");

const template = await readFile(resolve(dist, "index.html"), "utf8");
if (!template.includes('<div id="root"></div>')) {
  throw Error("Missing empty root container in built index.html");
}
if (!/<!--seo:start-->[\s\S]*?<!--seo:end-->/.test(template)) {
  throw Error("Missing SEO markers in built index.html");
}

const server = await createServer({
  base,
  logLevel: "error",
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const { render } = await server.ssrLoadModule("/src/entry-server.tsx");
  const { defaultSiteUrl, headHtml, pageSeo } = await server.ssrLoadModule("/src/seo.ts");
  const { llmsFullTxt, llmsTxt } = await server.ssrLoadModule("/src/content/llms.ts");
  const siteUrl = (process.env.AUDITION_SITE_URL || defaultSiteUrl).replace(/\/+$/, "") + "/";
  const measurements = await readFile(resolve("docs/measurements.md"), "utf8");
  const links = {
    root: pageSeo("simulator", siteUrl).url,
    simulator: pageSeo("simulator", siteUrl).url,
    sources: pageSeo("sources", siteUrl).url,
  };
  for (const route of ["simulator", "sources"]) {
    const html = template
      .replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, () => headHtml(route, siteUrl))
      .replace('<div id="root"></div>', () => `<div id="root">${render(route)}</div>`);
    const file =
      route === "sources" ? resolve(dist, "sources/index.html") : resolve(dist, "index.html");
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
  }

  const pageUrls = [links.simulator, links.sources];
  await writeFile(
    resolve(dist, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pageUrls
      .map((url) => `  <url><loc>${url}</loc></url>`)
      .join("\n")}\n</urlset>\n`,
  );
  await writeFile(
    resolve(dist, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${new URL("sitemap.xml", links.root).href}\n`,
  );
  await writeFile(resolve(dist, "llms.txt"), llmsTxt(links));
  await writeFile(resolve(dist, "llms-full.txt"), llmsFullTxt(links, measurements));
  await mkdir(resolve(dist, "docs"), { recursive: true });
  await writeFile(
    resolve(dist, "docs/measurements.md"),
    measurements
      .replaceAll("](../README.md)", `](${links.simulator})`)
      .replaceAll("](../public/", `](${links.root}`),
  );
} finally {
  await server.close();
}
