import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HexAlphaColorPicker, HexColorInput } from "react-colorful";

interface ColorSettingProps {
  value: string;
  onChange: (val: string) => void;
  title?: string;
  label?: string;
  className?: string;
}

const POPOVER_W = 216;
const POPOVER_H = 270;

export function ColorSetting({ value, onChange, title, label, className = "" }: ColorSettingProps) {
  const hasLabel = Boolean(label && label.trim() !== "");
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const toggle = () => {
    if (open) return setOpen(false);
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;

    const left = Math.max(8, Math.min(rect.right - POPOVER_W, window.innerWidth - POPOVER_W - 8));
    const below = rect.bottom + 8;
    const top =
      below + POPOVER_H > window.innerHeight ? Math.max(8, rect.top - POPOVER_H - 8) : below;

    setPos({ left, top });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;

    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (popoverRef.current?.contains(t) || buttonRef.current?.contains(t)) return;
      setOpen(false);
    };
    const close = () => setOpen(false);

    window.addEventListener("mousedown", onDown, true);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("mousedown", onDown, true);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  return (
    <div
      className={`flex items-center rounded bg-secondary px-3 py-1 transition select-none hover:bg-secondary-hover ${
        hasLabel ? "justify-between" : "justify-center"
      } ${className}`}
      title={title}
    >
      {hasLabel && <span className="text-xs text-text-muted md:text-sm">{label}</span>}

      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        className="relative h-5 w-14 cursor-pointer overflow-hidden rounded-md border border-gray-400 shadow-inner"
        style={{
          backgroundImage: "conic-gradient(#888 25%, #ccc 0 50%, #888 0 75%, #ccc 0)",
          backgroundSize: "12px 12px",
        }}
        aria-label="Pick color"
      >
        <span className="absolute inset-0" style={{ background: value }} />
      </button>

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            onMouseDown={(e) => e.stopPropagation()}
            style={{ position: "fixed", left: pos.left, top: pos.top, width: POPOVER_W }}
            className="z-60 flex flex-col gap-2 rounded-lg bg-secondary p-2 shadow-lg"
          >
            <HexAlphaColorPicker color={value} onChange={onChange} style={{ width: "100%" }} />
            <HexColorInput
              alpha
              prefixed
              color={value}
              onChange={onChange}
              spellCheck={false}
              placeholder="#rrggbbaa"
              className="w-full rounded border-2 border-border-default bg-tertiary px-2 py-1 text-center text-xs text-white transition outline-none focus:border-brand-cyan/75"
            />
          </div>,
          document.body,
        )}
    </div>
  );
}
