import { LucideIcon } from "lucide-react";

interface ToolCycleButtonProps<T extends string | number = string> {
  id: string;
  tip: string;
  currentTool: string;
  setTool: (val: string) => void;
  modes: { id: T; label: string; style?: string }[];
  currentMode: T;
  onChange: (nextMode: T) => void;
  icon: LucideIcon;
  iconClassName?: string;
}

export function ToolCycleButton({
  id,
  tip,
  currentTool,
  setTool,
  modes,
  currentMode,
  onChange,
  icon: Icon,
  iconClassName = "size-5",
}: ToolCycleButtonProps) {
  const isActive = currentTool === id;

  const currentIndex = modes.findIndex((m) => m.id === currentMode);
  //const activeMode = modes[currentIndex !== -1 ? currentIndex : 0];

  const handleCycle = () => {
    const nextIndex = (currentIndex + 1) % modes.length;
    onChange(modes[nextIndex]!.id);
  };

  return (
    <button
      className={`group relative z-20 flex aspect-square h-full w-full items-center justify-center overflow-visible rounded-xl border-2 transition-all duration-200 active:scale-95 ${
        isActive
          ? "border-brand-cyan/75 bg-secondary text-brand-cyan"
          : "border-transparent bg-secondary text-text-muted hover:text-text-white"
      }`}
      onClick={() => setTool(id)}
      onDoubleClick={handleCycle}
    >
      <Icon className={iconClassName} />
      <span className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 hidden -translate-x-1/2 items-center justify-center rounded-md bg-black px-2 py-1 text-xs whitespace-nowrap text-white shadow-md group-hover:flex">
        {tip}
      </span>
    </button>
  );
}
