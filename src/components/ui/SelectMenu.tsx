// oxlint-disable jsx-a11y/prefer-tag-over-role -- grouped comboboxes with capability labels have no native equivalent
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";

export type SelectOption<T extends string> = {
  id: T;
  label: string;
  tag?: string;
};

export type SelectGroup<T extends string> = {
  id: string;
  label: string;
  options: readonly SelectOption<T>[];
};

export function SelectMenu<T extends string>({
  id,
  label,
  value,
  groups,
  onChange,
  placeholder = "",
  className,
  tone = "dark",
}: {
  id?: string;
  label: string;
  value: T;
  groups: readonly SelectGroup<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  className?: string;
  tone?: "dark" | "light";
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const baseId = useId();
  const listId = `${baseId}-list`;
  const options = groups.flatMap((group) => group.options);
  const optionIndex = new Map(options.map((option, index) => [option.id, index]));
  const selected = options.find((option) => option.id === value);
  const optionId = (index: number) => `${baseId}-option-${index}`;
  const activeId = open ? optionId(active) : undefined;

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  useEffect(() => {
    if (!open) return undefined;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function show() {
    setActive(
      Math.max(
        0,
        options.findIndex((option) => option.id === value),
      ),
    );
    setOpen(true);
  }

  function choose(choice: T) {
    if (choice !== value) onChange(choice);
    setOpen(false);
    trigger.current?.focus();
  }

  function press(event: KeyboardEvent<HTMLButtonElement>) {
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        show();
      }
      return;
    }
    switch (event.key) {
      case "Escape":
        event.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
      case "ArrowDown":
        event.preventDefault();
        setActive((index) => (index + 1) % options.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive((index) => (index - 1 + options.length) % options.length);
        break;
      case "Home":
        event.preventDefault();
        setActive(0);
        break;
      case "End":
        event.preventDefault();
        setActive(options.length - 1);
        break;
      case "Enter":
      case " ": {
        event.preventDefault();
        const option = options[active];
        if (option) choose(option.id);
        break;
      }
      default:
        if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
          const time = Date.now();
          typed.current.text =
            time - typed.current.at > 500 ? event.key : typed.current.text + event.key;
          typed.current.at = time;
          const match = options.findIndex((option) =>
            option.label.toLowerCase().startsWith(typed.current.text.toLowerCase()),
          );
          if (match >= 0) setActive(match);
        }
    }
  }

  const classes = ["picker", tone === "light" && "picker-light", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={root} className={classes}>
      <button
        ref={trigger}
        id={id}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={activeId}
        className="picker-trigger"
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={press}
      >
        <span className="picker-value">{selected?.label ?? placeholder}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <div id={listId} role="listbox" aria-label={label} className="picker-menu">
          {groups.map((group) => (
            <div
              key={group.id}
              role="group"
              aria-labelledby={`${baseId}-${group.id}`}
              className="picker-group"
            >
              <div id={`${baseId}-${group.id}`} className="picker-heading">
                <span>{group.label}</span>
              </div>
              {group.options.map((option) => {
                const index = optionIndex.get(option.id) ?? 0;
                const isSelected = option.id === value;
                return (
                  <button
                    key={option.id}
                    id={optionId(index)}
                    type="button"
                    role="option"
                    tabIndex={-1}
                    aria-selected={isSelected}
                    className={`picker-option${index === active ? " is-active" : ""}`}
                    onClick={() => choose(option.id)}
                    onMouseEnter={() => setActive(index)}
                  >
                    <Check aria-hidden="true" className="picker-check" />
                    <span className="picker-name">{option.label}</span>
                    {option.tag && <span className="picker-tag">{option.tag}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
