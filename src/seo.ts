import { faq } from "./content/faq";
import { routeTitle, type Route } from "./router";

export const siteName = "Audition";
export const defaultSiteUrl = "https://light2dark.github.io/audio-simulator/";

const descriptions: Record<Route, string> = {
  simulator:
    "Compare headphone tuning, noise cancellation, and fit with lab measurements in your browser. Hear how cabin, rain, and café noise change across headphones and ANC modes, then shape playback with a 10-band equalizer.",
  sources:
    "Sources, measurements, and methodology behind Audition: AutoEq headphone tuning curves, Hannover noise-control measurements, CC0 audio, and downloadable datasets.",
};

export type PageSeo = {
  title: string;
  description: string;
  url: string;
  image: string;
};

function siteRootUrl(siteRoot: string) {
  return siteRoot.replace(/\/+$/, "") + "/";
}

export function siteRootFromOrigin(origin: string) {
  return new URL(import.meta.env.BASE_URL, origin).href;
}

export function pageSeo(route: Route, siteRoot: string): PageSeo {
  const root = siteRootUrl(siteRoot);
  return {
    title: routeTitle(route),
    description: descriptions[route],
    url: new URL(route === "sources" ? "sources/" : "", root).href,
    image: new URL("og-image.png", root).href,
  };
}

export function structuredData(route: Route, seo: PageSeo, siteRoot: string) {
  const root = siteRootUrl(siteRoot);
  const website = { "@type": "WebSite", name: siteName, url: root };
  if (route === "sources") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${seo.url}#page`,
          name: seo.title,
          description: seo.description,
          url: seo.url,
          isPartOf: website,
        },
        {
          "@type": "Dataset",
          "@id": `${seo.url}#hannover-dataset`,
          name: "Hannover headphone measurements",
          description:
            "An open dataset of measured HRTFs perturbed by headphones, used to estimate noise control and fit in Audition.",
          url: "https://doi.org/10.25835/8g7nos9w",
          sameAs:
            "https://data.uni-hannover.de/dataset/an-open-dataset-of-measured-hrtfs-perturbed-by-headphones",
          license: "https://creativecommons.org/licenses/by-sa/3.0/",
          creator: [
            { "@type": "Person", name: "Roman Schlieper" },
            { "@type": "Person", name: "Stephan Preihs" },
            { "@type": "Person", name: "Jürgen Peissig" },
          ],
          distribution: [
            {
              "@type": "DataDownload",
              encodingFormat: "application/json",
              contentUrl: new URL("downloads/isolation/catalog.json", root).href,
            },
            {
              "@type": "DataDownload",
              encodingFormat: "application/x-npz",
              contentUrl: new URL("downloads/isolation/stereo-placements.npz", root).href,
            },
          ],
        },
        {
          "@type": "FAQPage",
          "@id": `${seo.url}#faq`,
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        },
      ],
    };
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${seo.url}#app`,
        name: siteName,
        url: seo.url,
        description: seo.description,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Web browser",
        browserRequirements: "Requires JavaScript and the Web Audio API",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        sameAs: "https://github.com/Light2Dark/audio-simulator",
        featureList: [
          "Compare measured headphone playback tuning",
          "Simulate noise cancellation, transparency, and fit",
          "Ten-band equalizer with presets",
          "Six environment recordings and demo music",
          "Local audio playback without uploads",
        ],
      },
    ],
  };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function headHtml(route: Route, siteRoot: string) {
  const seo = pageSeo(route, siteRoot);
  const jsonLd = JSON.stringify(structuredData(route, seo, siteRoot)).replaceAll("<", "\\u003c");
  return [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(seo.url)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${siteName}" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.url)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.image)}" />`,
    '<meta property="og:image:width" content="1240" />',
    '<meta property="og:image:height" content="986" />',
    '<meta property="og:image:alt" content="Audition showing AirPods Max with ANC on, a live waveform, environment controls, and the ten-band equalizer" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.image)}" />`,
    `<script type="application/ld+json" id="structured-data">${jsonLd}</script>`,
  ].join("\n    ");
}

function upsertMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = content;
}

export function applyDocumentSeo(route: Route) {
  const siteRoot = siteRootFromOrigin(window.location.origin);
  const seo = pageSeo(route, siteRoot);
  document.title = seo.title;
  upsertMeta("name", "description", seo.description);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.append(canonical);
  }
  canonical.href = seo.url;
  upsertMeta("property", "og:title", seo.title);
  upsertMeta("property", "og:description", seo.description);
  upsertMeta("property", "og:url", seo.url);
  upsertMeta("property", "og:image", seo.image);
  upsertMeta("name", "twitter:title", seo.title);
  upsertMeta("name", "twitter:description", seo.description);
  upsertMeta("name", "twitter:image", seo.image);
  const script = document.getElementById("structured-data");
  if (script) {
    script.textContent = JSON.stringify(structuredData(route, seo, siteRoot));
  }
}
