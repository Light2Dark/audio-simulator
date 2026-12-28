import { publicPath } from "../publicPath";
import { demoTracks } from "../audio/demoTracks";
import catalog from "../simulation/catalog.json";
import { hasKey, models, modes, scenes, type Model, type Scene } from "../simulation/config";

export type DownloadLink = {
  label: string;
  filename: string;
  href: string;
};

export type TuningDownload = DownloadLink & {
  model: string;
  source: string;
  estimated: boolean;
};

export type IsolationDownload = DownloadLink;

export type IsolationRow = {
  id: Model;
  model: string;
  downloads: readonly IsolationDownload[];
};

export type AudioDownload = DownloadLink & {
  title: string;
  credit: string;
  sourceUrl: string;
  description: string;
};

export const modelIds = Object.keys(models).filter((id): id is Model => hasKey(models, id));

function encodePath(path: string) {
  return path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

function fileName(path: string) {
  return path.split("/").pop() ?? path;
}

function sourceName(source: string | null) {
  if (source === "rtings") return "RTINGS";
  return source ?? "Unlisted";
}

function modeName(mode: string) {
  return hasKey(modes, mode) ? modes[mode] : mode;
}

const sortedModels = modelIds.toSorted((a, b) => models[a].name.localeCompare(models[b].name));

export const tuningDownloads: readonly TuningDownload[] = catalog.tuningFiles.map((file) => {
  const [folder = "", ...rest] = file.split("/");
  return {
    model: rest.join("/").replace(/\.csv$/, ""),
    source: sourceName(folder),
    estimated: Object.values(models).some(
      (profile) => profile.tuningFile === file && profile.tuningConfidence === "estimated",
    ),
    label: file,
    filename: fileName(file),
    href: publicPath(`/downloads/tuning/${encodePath(file)}`),
  };
});

export const isolationRows: readonly IsolationRow[] = sortedModels.flatMap((id) => {
  const profile = models[id];
  const files = Object.entries(profile.isolation);
  if (!files.length) return [];
  return [
    {
      id,
      model: profile.name,
      downloads: files.map(([mode, filename]) => ({
        label: modeName(mode),
        filename,
        href: publicPath(`/downloads/isolation/${encodeURIComponent(filename)}`),
      })),
    },
  ];
});

export const sceneCredits: Record<
  Scene,
  Omit<AudioDownload, "label" | "filename" | "href" | "title">
> = {
  Flight: {
    description: "Airbus A330-300 cabin ambience",
    credit: "FillSoko",
    sourceUrl: "https://freesound.org/people/FillSoko/sounds/456092/",
  },
  Rain: {
    description: "Binaural rainfall and individual droplets",
    credit: "FreeToUseSounds",
    sourceUrl: "https://freesound.org/people/FreeToUseSounds/sounds/393535/",
  },
  Office: {
    description: "Layered home office activity",
    credit: "WKG-518",
    sourceUrl: "https://freesound.org/people/WKG-518/sounds/829313/",
  },
  Café: {
    description: "Café ambience, conversation and service",
    credit: "evsecrets",
    sourceUrl: "https://freesound.org/people/evsecrets/sounds/332271/",
  },
  Train: {
    description: "Inside a train between stations",
    credit: "worldfire",
    sourceUrl: "https://freesound.org/people/worldfire/sounds/150875/",
  },
  Street: {
    description: "New York City street traffic and pedestrians",
    credit: "TRP",
    sourceUrl: "https://freesound.org/people/TRP/sounds/715664/",
  },
};

export const sceneDownloads: readonly AudioDownload[] = Object.keys(scenes)
  .filter((key): key is Scene => hasKey(scenes, key))
  .map((scene) => {
    const href = scenes[scene];
    const credit = sceneCredits[scene];
    return {
      label: scene,
      title: scene,
      filename: fileName(href),
      href,
      ...credit,
    };
  });

export const trackCredits: Record<
  string,
  { credit: string; sourceUrl: string; description: string }
> = {
  jazz: {
    description: "Jazz instrumental",
    credit: "plasterbrain",
    sourceUrl: "https://freesound.org/people/plasterbrain/sounds/464923/",
  },
  house: {
    description: "Deep house loop",
    credit: "LogicMoon",
    sourceUrl: "https://freesound.org/people/LogicMoon/sounds/175829/",
  },
  rock: {
    description: "Indie rock excerpt",
    credit: "bainmack",
    sourceUrl: "https://freesound.org/people/bainmack/sounds/693602/",
  },
  classical: {
    description: "Erik Satie · Gymnopédie No. 1",
    credit: "Recording by Teknopazzo",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg",
  },
};

export const demoDownloads: readonly AudioDownload[] = demoTracks.map((track) => {
  const credit = trackCredits[track.id] ?? {
    credit: "Unlisted",
    sourceUrl: "",
    description: "",
  };
  return {
    label: "Demo music",
    title: `${track.genre} · ${track.title}`,
    filename: fileName(track.url),
    href: track.url,
    ...credit,
  };
});
