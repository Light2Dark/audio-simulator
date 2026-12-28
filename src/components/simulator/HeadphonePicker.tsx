import { headphoneGroups } from "../../simulation/capabilities";
import type { Model } from "../../simulation/config";
import { SelectMenu } from "../ui/SelectMenu";

export function HeadphonePicker({
  value,
  onChange,
}: {
  value: Model;
  onChange: (id: Model) => void;
}) {
  return (
    <SelectMenu
      id="model"
      label="Simulated headphones"
      value={value}
      groups={headphoneGroups}
      onChange={onChange}
    />
  );
}
