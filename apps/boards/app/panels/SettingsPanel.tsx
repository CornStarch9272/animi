"use client";
import { useEffect, useRef, useState } from "react";
import { ToggleSetting } from "@/components/ToggleSetting";
import { CycleSetting } from "@/components/CycleSetting";
import { ColorSetting } from "@/components/ColorSetting";
import { BOARD_CONFIG } from "@/hooks/boardConfig";
import { X, Square, Frame, SquareRoundCorner } from "lucide-react";

import type { useBoardStyle } from "@/hooks/useBoardStyle";
import type { useBoardDimensions } from "@/hooks/useBoardDimensions";
import type { useBoardExport } from "@/hooks/useBoardExport";
import type { useBoardCells } from "@/hooks/useBoardCells";
import type { useEditHistory } from "@/hooks/useEditHistory";
import type { useAniListSearch } from "@/hooks/useAniListSearch";

import { useDraggablePanel } from "@/hooks/useDraggablePanel";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  style: ReturnType<typeof useBoardStyle>;
  dimensions: ReturnType<typeof useBoardDimensions>;
  boardExport: ReturnType<typeof useBoardExport>;
  boardCells: ReturnType<typeof useBoardCells>;
  history: ReturnType<typeof useEditHistory>;
  anilist: ReturnType<typeof useAniListSearch>;
}

export function SettingsPanel({
  isOpen,
  onClose,
  style,
  dimensions,
  boardExport,
  boardCells,
  history,
  anilist,
}: SettingsPanelProps) {
  const [confirm, setConfirm] = useState("");

  const [localCellWidth, setLocalCellWidth] = useState(dimensions.cellWidth.toString());
  const [localCellHeight, setLocalCellHeight] = useState(dimensions.cellHeight.toString());
  const [localOuterBorder, setLocalOuterBorder] = useState(style.outerBorder.toString());
  const [localGridThickness, setLocalGridThickness] = useState(style.gridThickness.toString());
  const [localBoardRadius, setLocalBoardRadius] = useState(style.boardRadius.toString());

  useEffect(() => {
    setLocalCellWidth(dimensions.cellWidth.toString());
  }, [dimensions.cellWidth]);

  useEffect(() => {
    setLocalCellHeight(dimensions.cellHeight.toString());
  }, [dimensions.cellHeight]);

  useEffect(() => {
    setLocalOuterBorder(style.outerBorder.toString());
  }, [style.outerBorder]);

  useEffect(() => {
    setLocalGridThickness(style.gridThickness.toString());
  }, [style.gridThickness]);

  useEffect(() => {
    setLocalBoardRadius(style.boardRadius.toString());
  }, [style.boardRadius]);

  const isDragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  const { panelRef, handleMouseDown } = useDraggablePanel();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex h-full w-full items-start justify-center p-4 pt-48">
      <div
        ref={panelRef}
        onMouseDown={handleMouseDown}
        onClick={(e) => e.stopPropagation()}
        className="pointer-events-auto flex max-h-[30vh] w-full max-w-sm flex-col overflow-hidden rounded-3xl bg-primary text-text-white shadow-2xl select-none active:cursor-grabbing"
      >
        <div
          className="flex justify-between border-b border-border-default bg-primary px-4 py-3"
          title="Drag to move"
        >
          <h2 className="ml-2 font-fredoka text-lg font-semibold text-brand-cyan">Settings</h2>
          <button
            onClick={onClose}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-tertiary text-brand-pink transition-colors hover:bg-tertiary-hover hover:text-text-white"
            title="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="custom-scrollbar flex flex-col gap-2 overflow-y-auto p-4">
          <div className="flex w-full items-center justify-center">
            {!confirm ? (
              <div className="flex w-full gap-2">
                <button
                  onClick={() => setConfirm("shuffle")}
                  className="flex flex-1 cursor-pointer items-center justify-center rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-brand-cyan transition-all hover:bg-secondary-hover active:scale-95"
                >
                  Shuffle Cells
                </button>
                <button
                  onClick={() => setConfirm("reset")}
                  className="flex flex-1 cursor-pointer items-center justify-center rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-red-400 transition-all hover:bg-secondary-hover active:scale-95"
                >
                  Reset
                </button>
              </div>
            ) : (
              <div className="flex w-full flex-col items-center gap-1.5">
                <span className="w-full truncate text-center text-xs tracking-tight text-text-muted">
                  {confirm === "reset" ? "Reset board?" : "Shuffle cells?"}
                </span>
                <div className="flex w-full gap-1.5">
                  <button
                    onClick={() => setConfirm("")}
                    className="flex flex-1 cursor-pointer items-center justify-center rounded-full bg-secondary px-2 py-1.5 text-xs font-medium text-brand-cyan transition-all hover:bg-secondary-hover active:scale-95"
                  >
                    No
                  </button>
                  <button
                    onClick={() => {
                      if (confirm === "reset") boardExport.resetBoard();
                      if (confirm === "shuffle") boardCells.shuffleBoard();
                      setConfirm("");
                    }}
                    className="flex flex-1 cursor-pointer items-center justify-center rounded-full bg-secondary px-2 py-1.5 text-xs font-medium text-red-400 transition-all hover:bg-secondary-hover hover:text-red-300 active:scale-95"
                  >
                    Yes
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex w-full min-w-0 flex-row gap-1">
            {/* Rows x Cols */}
            <div className="flex min-w-0 flex-2 items-center rounded-xl bg-tertiary">
              <input
                type="number"
                value={dimensions.rows === 0 ? "0" : dimensions.rows.toString()}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  dimensions.setRows(
                    isNaN(val) ? 0 : Math.min(BOARD_CONFIG.dimensions.maxRows, val),
                  );
                }}
                className="h-7 w-full min-w-0 [appearance:textfield] bg-transparent text-center text-xs font-bold text-text-white outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span className="shrink-0 px-0.5 text-xs font-bold text-border-hover">×</span>
              <input
                type="number"
                value={dimensions.cols === 0 ? "0" : dimensions.cols.toString()}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  dimensions.setCols(
                    isNaN(val) ? 0 : Math.min(BOARD_CONFIG.dimensions.maxCols, val),
                  );
                }}
                className="h-7 w-full min-w-0 [appearance:textfield] bg-transparent text-center text-xs font-bold text-text-white outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </div>

            {/* Cell width x Cell Height */}
            <div className="flex min-w-0 flex-2 items-center rounded-xl bg-tertiary px-2">
              <input
                type="number"
                value={localCellWidth}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setLocalCellWidth(e.target.value)}
                onBlur={() => {
                  const val = parseInt(localCellWidth, 10);
                  const clamped = isNaN(val)
                    ? BOARD_CONFIG.dimensions.defaultCellWidth
                    : Math.min(
                        BOARD_CONFIG.dimensions.maxCellWidth,
                        Math.max(BOARD_CONFIG.dimensions.minCellWidth, val),
                      );
                  dimensions.setCellWidth(clamped);
                  setLocalCellWidth(clamped.toString());
                }}
                className="h-7 w-full min-w-0 [appearance:textfield] bg-transparent text-center text-xs font-bold text-text-white outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span className="shrink-0 px-0.5 text-xs font-bold text-border-hover">×</span>
              <input
                type="number"
                value={localCellHeight}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setLocalCellHeight(e.target.value)}
                onBlur={() => {
                  const val = parseInt(localCellHeight, 10);
                  const clamped = isNaN(val)
                    ? BOARD_CONFIG.dimensions.defaultCellHeight
                    : Math.min(
                        BOARD_CONFIG.dimensions.maxCellHeight,
                        Math.max(BOARD_CONFIG.dimensions.minCellHeight, val),
                      );
                  dimensions.setCellHeight(clamped);
                  setLocalCellHeight(clamped.toString());
                }}
                className="h-7 w-full min-w-0 [appearance:textfield] bg-transparent text-center text-xs font-bold text-text-white outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </div>

            {/* Outer Border */}
            <div
              className="flex min-w-0 flex-1 items-center rounded-xl bg-tertiary px-1.5"
              title="Outer Border Width"
            >
              <Square className="size-3 shrink-0 text-text-muted" />
              <input
                type="number"
                value={localOuterBorder}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setLocalOuterBorder(e.target.value)}
                onBlur={() => {
                  const val = parseInt(localOuterBorder, 10);
                  const clamped = isNaN(val)
                    ? BOARD_CONFIG.style.outerBorder
                    : Math.min(50, Math.max(0, val));
                  style.setOuterBorder(clamped);
                  setLocalOuterBorder(clamped.toString());
                }}
                className="h-7 w-full min-w-0 [appearance:textfield] bg-transparent text-center text-xs font-bold text-text-white outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </div>

            {/* Grid Thickness */}
            <div
              className="flex min-w-0 flex-1 items-center rounded-xl bg-tertiary px-1.5"
              title="Grid Thickness"
            >
              <Frame className="size-3 shrink-0 text-text-muted" />
              <input
                type="number"
                value={localGridThickness}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setLocalGridThickness(e.target.value)}
                onBlur={() => {
                  const val = parseInt(localGridThickness, 10);
                  const clamped = isNaN(val)
                    ? BOARD_CONFIG.style.gridThickness
                    : Math.min(50, Math.max(0, val));
                  style.setGridThickness(clamped);
                  setLocalGridThickness(clamped.toString());
                }}
                className="h-7 w-full min-w-0 [appearance:textfield] bg-transparent text-center text-xs font-bold text-text-white outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </div>

            {/* Board Radius */}
            <div
              className="flex min-w-0 flex-1 items-center rounded-xl bg-tertiary px-1.5"
              title="Board Corner Radius"
            >
              <SquareRoundCorner className="size-3 shrink-0 rounded-xs text-text-muted" />
              <input
                type="number"
                value={localBoardRadius}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setLocalBoardRadius(e.target.value)}
                onBlur={() => {
                  const val = parseInt(localBoardRadius, 10);
                  const clamped = isNaN(val)
                    ? BOARD_CONFIG.style.boardRadius
                    : Math.min(100, Math.max(0, val));
                  style.setBoardRadius(clamped);
                  setLocalBoardRadius(clamped.toString());
                }}
                className="h-7 w-full min-w-0 [appearance:textfield] bg-transparent text-center text-xs font-bold text-text-white outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex flex-row gap-2">
              <ToggleSetting
                className="flex-1"
                label="Global Show Images"
                checked={style.showImages}
                onChange={style.setShowImages}
              />
              <div className="flex gap-1">
                <button
                  onClick={() => boardCells.setAllCellImages(true, history)}
                  className="rounded bg-tertiary px-2 py-1 text-xs font-medium text-brand-cyan transition hover:bg-tertiary-hover active:scale-95"
                  title="Turn on images for all individual cells"
                >
                  All On
                </button>
                <button
                  onClick={() => boardCells.setAllCellImages(false, history)}
                  className="rounded bg-tertiary px-2 py-1 text-xs font-medium text-text-muted transition hover:bg-tertiary-hover hover:text-text-white active:scale-95"
                  title="Turn off images for all individual cells"
                >
                  All Off
                </button>
              </div>
            </div>
            {/* Show Names & Quick Bulk Control */}
            <div className="flex flex-row gap-2">
              <ToggleSetting
                className="flex-1"
                label="Global Show Names"
                checked={style.showNames}
                onChange={style.setShowNames}
              />
              <div className="flex gap-1">
                <button
                  onClick={() => boardCells.setAllCellNames(true, history)}
                  className="rounded bg-tertiary px-2 py-1 text-xs font-medium text-brand-cyan transition hover:bg-tertiary-hover active:scale-95"
                  title="Turn on names for all individual cells"
                >
                  All On
                </button>
                <button
                  onClick={() => boardCells.setAllCellNames(false, history)}
                  className="rounded bg-tertiary px-2 py-1 text-xs font-medium text-text-muted transition hover:bg-tertiary-hover hover:text-text-white active:scale-95"
                  title="Turn off names for all individual cells"
                >
                  All Off
                </button>
              </div>
            </div>
            <ToggleSetting
              className="flex-1"
              label="Show Board Title"
              checked={style.showBoardTitle}
              onChange={style.setShowBoardTitle}
            />
            <CycleSetting
              label="Cell ID Mode"
              modes={[
                { id: "off", label: "Off", style: "bg-quad text-text-muted" },
                { id: "number", label: "Number", style: "bg-brand-cyan/20 text-brand-cyan" },
                { id: "rc", label: "R-C", style: "bg-brand-pink/20 text-brand-pink" },
              ]}
              currentMode={style.showCellID}
              onChange={style.setShowCellID}
            />
            <CycleSetting
              label="Marker Type"
              modes={[
                { id: "x", label: "X", style: "bg-quad text-text-muted" },
                { id: "circle", label: "Circle", style: "bg-brand-cyan/20 text-brand-cyan" },
                { id: "heart", label: "Heart", style: "bg-brand-cyan/20 text-brand-cyan" },
                { id: "check", label: "Check", style: "bg-brand-cyan/20 text-brand-cyan" },
              ]}
              currentMode={style.markerType}
              onChange={style.setMarkerType}
            />

            <CycleSetting
              label="AL Name Format"
              modes={[
                {
                  id: "default",
                  label: "Eng/Rom",
                  style: "bg-brand-cyan/20 text-brand-cyan",
                },
                { id: "lastfirst", label: "Last First", style: "bg-brand-cyan/20 text-brand-cyan" },
                { id: "native", label: "Native", style: "bg-brand-pink/20 text-brand-pink" },
              ]}
              currentMode={anilist.nameFormat}
              onChange={anilist.setNameFormat}
            />

            {/* Colors */}
            <ColorSetting
              label="Board Background"
              value={style.boardBg}
              onChange={(color) => style.setBoardBg(color)}
            />
            <ColorSetting
              label="Board Outline"
              value={style.boardOutline}
              onChange={style.setBoardOutline}
            />
            <ColorSetting
              label="Title Background"
              value={style.boardTitleBg}
              onChange={style.setBoardTitleBg}
            />
            <ColorSetting
              label="Title Text"
              value={style.titleColor}
              onChange={style.setTitleColor}
            />
            <ColorSetting
              label="Grid Lines"
              value={style.boardLines}
              onChange={style.setBoardLines}
            />
            <ColorSetting
              label="Marker Color"
              value={style.markerColor}
              onChange={style.setMarkerColor}
            />
            <ColorSetting
              label="Nametag Color"
              value={style.nametagColor}
              onChange={style.setNametagColor}
            />
            <ColorSetting
              label="Nametag Text Color"
              value={style.nametagTextColor}
              onChange={style.setNametagTextColor}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
