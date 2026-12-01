"use client";
import { useEffect, useState } from "react";
import { isValidImageSource } from "@/hooks/utils";
import type { useBoardDimensions } from "@/hooks/useBoardDimensions";
import type { useBoardStyle } from "@/hooks/useBoardStyle";
import { panelDragState, type useBoardInput } from "@/hooks/useBoardInput";
import type { useBoardImages } from "@/hooks/useBoardImages";
import type { useBoardCells } from "@/hooks/useBoardCells";

interface BoardProps {
  boardRef: React.RefObject<HTMLDivElement | null>;
  dimensions: ReturnType<typeof useBoardDimensions>;
  style: ReturnType<typeof useBoardStyle>;
  input: ReturnType<typeof useBoardInput>;
  images: ReturnType<typeof useBoardImages>;
  cellsState: ReturnType<typeof useBoardCells>;
}

interface CellImageProps {
  imageUrl: string;
  resolveImage: (key: string) => string | null;
  boardBg: string;
}

function CellImage({ imageUrl, resolveImage, boardBg }: CellImageProps) {
  const [hasError, setHasError] = useState(false);
  const [prevImageUrl, setPrevImageUrl] = useState(imageUrl);

  if (imageUrl !== prevImageUrl) {
    setPrevImageUrl(imageUrl);
    setHasError(false);
  }

  const src = isValidImageSource(imageUrl, resolveImage) ? resolveImage(imageUrl) : null;

  if (!src || hasError) {
    return (
      <div className="flex h-full w-full items-center justify-center p-1 text-center">
        <span className="text-xl leading-tight text-text-muted">Loading...</span>
      </div>
    );
  }

  return (
    <div className="h-full w-full" style={{ backgroundColor: boardBg }}>
      <img
        src={src}
        alt="Cell Item"
        onError={() => setHasError(true)}
        className="pointer-events-none h-full w-full object-cover"
      />
    </div>
  );
}

export function Board({ boardRef, dimensions, style, input, images, cellsState }: BoardProps) {
  const gap = style.gridThickness;
  const radius = Number(style.boardRadius) || 0;

  const totalWidth =
    Math.max(1, dimensions.cols) * dimensions.cellWidth + (Math.max(1, dimensions.cols) - 1) * gap;
  const totalHeight =
    Math.max(1, dimensions.rows) * dimensions.cellHeight + (Math.max(1, dimensions.rows) - 1) * gap;

  return (
    <div
      ref={boardRef}
      style={{
        background: style.boardLines,
        border: `${style.outerBorder}px solid ${style.boardOutline}`,
        borderRadius: radius > 0 ? `${radius + 12}px` : "0px",
      }}
      className="mx-auto w-fit p-2"
    >
      <div
        className="flex flex-col overflow-hidden"
        style={{
          borderRadius: radius > 0 ? `${radius}px` : "0px",
        }}
      >
        {style.showBoardTitle && (
          <div style={{ background: style.boardTitleBg }} className="mb-2">
            <h1
              className="mx-auto p-2 text-center text-4xl wrap-break-word whitespace-pre-wrap"
              style={{
                maxWidth: `${totalWidth}px`,
                lineHeight: "1.2",
                color: style.titleColor,
              }}
            >
              {style.boardTitle || "My Anime Board"}
            </h1>
          </div>
        )}

        <div
          className="mx-auto grid select-none"
          style={{
            width: `${totalWidth}px`,
            gridAutoRows: "min-content",
            gap: `${gap}px`,
            gridTemplateColumns: `repeat(${dimensions.cols}, minmax(0, 1fr))`,
            background: style.boardLines,
          }}
          onContextMenu={(e) => e.preventDefault()}
          onMouseDown={(e) => {
            if (panelDragState.isDragging) return;
            const target = e.target as HTMLElement;
            const cellElement = target.closest("[data-index]");
            if (!cellElement) return;

            input.handleMove(e.clientX, e.clientY, {
              lmb: e.button === 0 && !input.pressedKeys[" "],
              rmb: e.button === 2,
            });
          }}
          onMouseMove={(e) => input.handleMove(e.clientX, e.clientY, input.mouseButtons)}
        >
          {cellsState.cells.slice(0, dimensions.rows * dimensions.cols).map((cell, index) => {
            const previewCell = cell;
            const activeImageUrl = cell?.images?.[cell.activeImageIndex ?? 0] ?? "";

            return (
              <div
                key={index}
                data-index={index}
                style={{
                  width: `${dimensions.cellWidth}px`,
                  height: `${dimensions.cellHeight}px`,
                  background: `${style.boardBg}`,
                }}
                className={`relative ${input.pressedKeys[" "] ? "cursor-grab active:cursor-grabbing" : "cursor-crosshair"} group overflow-hidden transition-all duration-0`}
              >
                {style.showImages && (previewCell?.showImage ?? true) && activeImageUrl && (
                  <CellImage
                    imageUrl={activeImageUrl}
                    resolveImage={images.resolveImage}
                    boardBg={style.boardBg}
                  />
                )}

                {style.showCellID !== "off" && (
                  <div
                    style={{ color: style.nametagTextColor, backgroundColor: style.nametagColor }}
                    className="pointer-events-none absolute top-1.5 left-1.5 z-20 rounded bg-black/75 px-1.5 py-0.5 text-[20px] font-bold text-white shadow"
                  >
                    {style.showCellID === "number"
                      ? index + 1
                      : `${Math.floor(index / dimensions.cols) + 1}-${(index % dimensions.cols) + 1}`}
                  </div>
                )}

                {previewCell?.marked && (
                  <div
                    style={{ color: style.markerColor }}
                    className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
                  >
                    {style.markerType === "circle" ? (
                      <svg className="h-full w-full p-2" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="12" r="10" />
                      </svg>
                    ) : style.markerType === "heart" ? (
                      <svg
                        className="h-full w-full p-2"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                    ) : style.markerType === "check" ? (
                      <svg
                        className="h-full w-full p-1"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      >
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                      </svg>
                    ) : (
                      <svg
                        className="h-full w-full p-2"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="xMidYMid meet"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="12"
                        strokeLinecap="round"
                      >
                        <line x1="10" y1="10" x2="90" y2="90" />
                        <line x1="90" y1="10" x2="10" y2="90" />
                      </svg>
                    )}
                  </div>
                )}

                {style.showNames && (previewCell?.showName ?? true) && previewCell?.name && (
                  <div
                    style={{
                      color: style.nametagTextColor,
                      backgroundColor: style.nametagColor,
                    }}
                    className="pointer-events-none absolute right-2 bottom-2 left-2 z-20 flex max-h-[90%] items-center justify-center rounded-md px-1 py-1"
                  >
                    <p className="custom-scrollbar overflow-y-auto text-center text-[15px] leading-tight font-semibold wrap-break-word whitespace-normal">
                      {previewCell.name}
                    </p>
                  </div>
                )}

                {index === input.selectedCellIndex && index !== input.draggedSourceIndex && (
                  <>
                    <div className="pointer-events-none absolute inset-0 z-20 border-4 border-brand-pink" />
                    <div className="pointer-events-none absolute top-2 left-1/2 z-30 -translate-x-1/2 rounded bg-brand-pink px-2.5 py-1 text-xs font-extrabold tracking-wider text-white shadow-lg shadow-black/50">
                      SELECTED
                    </div>
                  </>
                )}

                {index === input.draggedSourceIndex && (
                  <div className="pointer-events-none absolute top-2 left-1/2 z-30 -translate-x-1/2 rounded bg-moving px-2.5 py-1 text-xs font-extrabold tracking-wider text-white shadow-lg shadow-black/50">
                    MOVING
                  </div>
                )}

                <div
                  className={`pointer-events-none absolute inset-0 transition-all duration-0 ${
                    input.mouseButtons.lmb &&
                    input.tool === "select" &&
                    index === input.selectedCellIndex
                      ? "z-10 ring-4 ring-brand-pink ring-inset"
                      : index === input.draggedSourceIndex
                        ? "z-10 ring-4 ring-moving ring-inset"
                        : "z-10 ring-inset group-hover:ring-4 group-hover:ring-brand-cyan"
                  } `}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
