import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./select.css";

export type SelectOption = { value: string; label: string };

export function Select({
  id,
  value,
  options,
  onChange,
  disabled = false,
  ariaLabel,
  style,
}: {
  id: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  ariaLabel?: string;
  style?: CSSProperties;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (!expanded) return;
    const hide = () => menu.current?.hidePopover();
    window.addEventListener("resize", hide);
    window.addEventListener("scroll", hide, true);
    return () => {
      window.removeEventListener("resize", hide);
      window.removeEventListener("scroll", hide, true);
    };
  }, [expanded]);

  function show() {
    const el = menu.current,
      button = trigger.current;
    if (!el || !button) return;
    const rect = button.getBoundingClientRect();
    el.style.width = rect.width + "px";
    el.style.left = rect.left + "px";

    const above =
      rect.top > window.innerHeight - rect.bottom &&
      rect.bottom + el.offsetHeight + 8 > window.innerHeight;
    el.style.top =
      (above ? rect.top - el.offsetHeight - 4 : rect.bottom + 4) + "px";
    const current =
      el.querySelector<HTMLButtonElement>('[aria-checked="true"]') ||
      el.querySelector("button");
    current?.focus({ preventScroll: true });
  }

  function dismiss() {
    menu.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button
        ref={trigger}
        id={id}
        type="button"
        className="select-control select-trigger"
        data-value={value}
        disabled={disabled}
        style={style}
        aria-haspopup="menu"
        aria-expanded={expanded}
        aria-controls={id + "Menu"}
        aria-label={
          ariaLabel ? ariaLabel + ": " + (selected?.label ?? "") : undefined
        }
        popoverTarget={id + "Menu"}
        onKeyDown={(e) => {
          if (disabled) return;
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            if (!menu.current?.matches(":popover-open"))
              menu.current?.showPopover();
          }
        }}
      >
        <span className="select-trigger-label">{selected?.label ?? ""}</span>
      </button>
      <div
        id={id + "Menu"}
        ref={menu}
        popover="auto"
        role="menu"
        aria-label={ariaLabel || "Options"}
        className="select-menu"
        onToggle={(e) => {
          const open = e.currentTarget.matches(":popover-open");
          setExpanded(open);
          if (open) show();
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" || e.key === "Tab") {
            e.stopPropagation();
            if (e.key === "Escape") e.preventDefault();
            dismiss();
            return;
          }
          const buttons = Array.from(
            e.currentTarget.querySelectorAll("button"),
          );
          if (!buttons.length) return;
          const index = buttons.indexOf(e.target as HTMLButtonElement);
          const next = (
            {
              ArrowDown: index + 1,
              ArrowUp: index - 1,
              Home: 0,
              End: buttons.length - 1,
            } as Record<string, number>
          )[e.key];
          if (next !== undefined) {
            e.preventDefault();
            buttons[(next + buttons.length) % buttons.length].focus();
          }
        }}
      >
        {options.map((option) => (
          <button
            type="button"
            tabIndex={-1}
            role="menuitemradio"
            aria-checked={option.value === value}
            data-value={option.value}
            key={option.value}
            onClick={() => {
              if (option.value !== value) onChange(option.value);
              dismiss();
            }}
          >
            <span>{option.label}</span>
            {option.value === value && (
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
              >
                <path
                  d="m3 8 3 3 7-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            )}
          </button>
        ))}
      </div>
    </>
  );
}
