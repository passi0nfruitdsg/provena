"use client";

import { useMemo } from "react";

const PATTERN_WIDTH = 1968;
const PATTERN_HEIGHT = 1400;
const TILE_STRIDE_X = 1988;
const TILE_STRIDE_Y = 1420;
const GRID_COLUMNS = 3;

interface CaseStudiesPatternLayerProps {
  variant: "yellow" | "teal";
  alignMode: "full" | "rightHalf";
  offsetTop?: number;
  containerHeight: number;
  prefersReducedMotion: boolean;
  className?: string;
}

/**
 * Seamless tiled SVG backdrop shared across Case Studies sections.
 * Phase-locks horizontal (50vw) and vertical (offsetTop % 1420px) coordinates
 * so isometric icons drift continuously across yellow and teal regions without breaks.
 */
export function CaseStudiesPatternLayer({
  variant,
  alignMode,
  offsetTop = 0,
  containerHeight,
  prefersReducedMotion,
  className = "",
}: CaseStudiesPatternLayerProps) {
  const src =
    variant === "yellow"
      ? "/assets/cta-pattern.svg"
      : "/assets/case-studies/pattern-teal.svg";

  const phaseOffsetY =
    ((Math.round(offsetTop) % TILE_STRIDE_Y) + TILE_STRIDE_Y) % TILE_STRIDE_Y;

  const rowCount = Math.max(
    2,
    Math.ceil((Math.max(containerHeight, 800) + phaseOffsetY + TILE_STRIDE_Y) / TILE_STRIDE_Y),
  );

  const tiles = useMemo(() => {
    const items: Array<{ key: string; left: number; top: number }> = [];
    for (let row = 0; row < rowCount; row += 1) {
      for (let col = 0; col < GRID_COLUMNS; col += 1) {
        items.push({
          key: `${variant}-r${row}-c${col}`,
          left: col * TILE_STRIDE_X,
          top: row * TILE_STRIDE_Y,
        });
      }
    }
    return items;
  }, [rowCount, variant]);

  const anchorLeftClass =
    alignMode === "rightHalf"
      ? "left-[calc(50%-1988px)] lg:left-[-1988px]"
      : "left-[calc(50%-1988px)]";

  return (
    <div
      aria-hidden="true"
      data-case-studies-pattern={variant}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        className={`relative ${anchorLeftClass}`}
        style={{
          top: `${-phaseOffsetY}px`,
          width: `${GRID_COLUMNS * TILE_STRIDE_X}px`,
          height: `${rowCount * TILE_STRIDE_Y}px`,
        }}
      >
        <div
          className={`relative size-full ${
            prefersReducedMotion ? "" : "cta-pattern-marquee"
          }`}
        >
          {tiles.map((tile) => (
            <img
              key={tile.key}
              src={src}
              alt=""
              width={PATTERN_WIDTH}
              height={PATTERN_HEIGHT}
              draggable={false}
              style={{
                left: `${tile.left}px`,
                top: `${tile.top}px`,
              }}
              className="absolute block h-[1400px] w-[1968px] max-w-none select-none"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
