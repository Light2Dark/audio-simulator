import { hasKey, models, playbackDevices, type Model } from "./config";
type Coverage = "complete" | "isolation" | "tuning";
type HeadphoneOption = { id: Model; label: string; tag: string };
type HeadphoneGroup = {
  id: Coverage;
  label: string;
  options: HeadphoneOption[];
};
const groups: readonly { id: Coverage; label: string }[] = [
  { id: "complete", label: "Playback + noise control" },
  { id: "isolation", label: "Noise control only" },
  { id: "tuning", label: "Playback tuning only" },
];
function coverage(id: Model): Coverage {
  const tuned = hasKey(playbackDevices, id);
  const isolated = models[id].modes.length > 0;
  if (tuned && isolated) return "complete";
  return isolated ? "isolation" : "tuning";
}
function capability(id: Model): string {
  const available: readonly string[] = models[id].modes;
  if (available.includes("aware")) return "ANC + Transparency";
  return available.includes("anc") ? "ANC" : "";
}
export const headphoneGroups: readonly HeadphoneGroup[] = groups.map((group) => ({
  ...group,
  options: Object.keys(models)
    .filter((id): id is Model => hasKey(models, id))
    .filter((id) => coverage(id) === group.id)
    .map((id) => ({ id, label: models[id].name, tag: profileConfidence(id) || capability(id) }))
    .toSorted((a, b) => a.label.localeCompare(b.label)),
}));

export function profileConfidence(id: Model) {
  const { tuningConfidence, isolationConfidence } = models[id];
  return [
    tuningConfidence === "estimated" ? "Estimated tuning" : null,
    isolationConfidence === "unverified" ? "Unverified isolation" : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
