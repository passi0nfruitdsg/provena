"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

type Vec3 = [number, number, number];

interface RingSpec {
  outerR: number;
  innerR: number;
  halfDepth: number;
}

interface QuadFace {
  pts: [Vec3, Vec3, Vec3, Vec3];
  fill: string;
  avgZ: number;
  isCap: boolean;
}

const SEGMENTS = 88;
const LOOP_DURATION_MS = 8400;

const OUTER_RING: RingSpec = {
  outerR: 0.92,
  innerR: 0.8,
  halfDepth: 0.145,
};

// Inner outerR (0.58) with halfDepth (0.13) -> max corner radius sqrt(0.58^2 + 0.13^2) = 0.594 < 0.80
const INNER_RING: RingSpec = {
  outerR: 0.58,
  innerR: 0.455,
  halfDepth: 0.13,
};

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function rotateAroundAxis(v: Vec3, axis: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const kDotV = dot(axis, v);
  const kCrossV = cross(axis, v);
  return [
    v[0] * c + kCrossV[0] * s + axis[0] * kDotV * (1 - c),
    v[1] * c + kCrossV[1] * s + axis[1] * kDotV * (1 - c),
    v[2] * c + kCrossV[2] * s + axis[2] * kDotV * (1 - c),
  ];
}

// Base isometric pose matching Figma 2264:11967 (payouts-rings.svg) at t = 0
function applyIsoPose(v: Vec3): Vec3 {
  // 1. Turn front face slightly right so the dark left wall is visible
  const yaw = 0.72;
  const x1 = v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw);
  const y1 = v[1];
  const z1 = -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw);

  // 2. Slight vertical pitch facing down-front so top-left rim shows
  const pitch = 0.34;
  const x2 = x1;
  const y2 = y1 * Math.cos(pitch) - z1 * Math.sin(pitch);
  const z2 = y1 * Math.sin(pitch) + z1 * Math.cos(pitch);

  // 3. Diagonal isometric ellipse roll matching Figma vector angle
  const roll = -0.34;
  return [
    x2 * Math.cos(roll) - y2 * Math.sin(roll),
    x2 * Math.sin(roll) + y2 * Math.cos(roll),
    z2,
  ];
}

// Axis tilted out of screen plane so top rotates right -> down -> bottom, bottom rotates left -> up -> top
const OUTER_SPIN_AXIS: Vec3 = normalize([0.46, 0.14, -0.876]);
// Pure vertical world Y-axis rotated negatively so front moves horizontally toward the left side
const INNER_SPIN_AXIS: Vec3 = [0, 1, 0];

function buildRingQuads(
  spec: RingSpec,
  transformPoint: (p: Vec3) => Vec3,
): QuadFace[] {
  const quads: QuadFace[] = [];
  const { outerR, innerR, halfDepth } = spec;

  const fOut: Vec3[] = [];
  const fIn: Vec3[] = [];
  const bOut: Vec3[] = [];
  const bIn: Vec3[] = [];

  for (let i = 0; i < SEGMENTS; i += 1) {
    const theta = (i / SEGMENTS) * Math.PI * 2;
    const ct = Math.cos(theta);
    const st = Math.sin(theta);

    fOut.push(transformPoint(applyIsoPose([outerR * ct, outerR * st, halfDepth])));
    fIn.push(transformPoint(applyIsoPose([innerR * ct, innerR * st, halfDepth])));
    bOut.push(transformPoint(applyIsoPose([outerR * ct, outerR * st, -halfDepth])));
    bIn.push(transformPoint(applyIsoPose([innerR * ct, innerR * st, -halfDepth])));
  }

  const pushQuad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, fill: string, isCap: boolean) => {
    const e1x = b[0] - a[0];
    const e1y = b[1] - a[1];
    const e2x = c[0] - a[0];
    const e2y = c[1] - a[1];
    const nz = e1x * e2y - e1y * e2x;
    if (nz < -0.0005) return;
    quads.push({
      pts: [a, b, c, d],
      fill,
      avgZ: (a[2] + b[2] + c[2] + d[2]) * 0.25,
      isCap,
    });
  };

  for (let i = 0; i < SEGMENTS; i += 1) {
    const j = (i + 1) % SEGMENTS;

    // Front face (+Z in local frame, #FDFDF8)
    pushQuad(fOut[i], fOut[j], fIn[j], fIn[i], "#FDFDF8", true);
    // Back face (-Z in local frame, #FDFDF8)
    pushQuad(bIn[i], bIn[j], bOut[j], bOut[i], "#FDFDF8", true);
    // Outer extruded wall (#171219)
    pushQuad(bOut[i], bOut[j], fOut[j], fOut[i], "#171219", false);
    // Inner extruded wall (#171219)
    pushQuad(fIn[i], fIn[j], bIn[j], bIn[i], "#171219", false);
  }

  return quads;
}

function drawQuad(
  ctx: CanvasRenderingContext2D,
  q: QuadFace,
  cx: number,
  cy: number,
  scale: number,
  edgeStrokeW: number,
) {
  const x0 = cx + q.pts[0][0] * scale;
  const y0 = cy - q.pts[0][1] * scale;
  const x1 = cx + q.pts[1][0] * scale;
  const y1 = cy - q.pts[1][1] * scale;
  const x2 = cx + q.pts[2][0] * scale;
  const y2 = cy - q.pts[2][1] * scale;
  const x3 = cx + q.pts[3][0] * scale;
  const y3 = cy - q.pts[3][1] * scale;

  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = q.fill;
  ctx.fill();
  // Matching micro-stroke eliminates hairline antialiasing seams between adjacent quads
  ctx.strokeStyle = q.fill;
  ctx.lineWidth = q.isCap ? 0.9 : 1.1;
  ctx.stroke();

  // Draw crisp outer/inner silhouette rim edges inline so depth sorting clips them accurately
  if (q.isCap) {
    ctx.strokeStyle = "#171219";
    ctx.lineWidth = edgeStrokeW;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.moveTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
  }
}

function IsometricDualRingsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const startMs = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      const cssSize = parent ? Math.max(240, Math.round(parent.clientWidth)) : 560;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssSize * dpr);
      canvas.height = Math.round(cssSize * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const renderFrame = (now: number) => {
      const elapsed = now - startMs;
      const phase = ((elapsed % LOOP_DURATION_MS) + LOOP_DURATION_MS) % LOOP_DURATION_MS / LOOP_DURATION_MS;
      const angle = phase * Math.PI * 2;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = canvas.width / dpr;
      const cx = size * 0.5;
      const cy = size * 0.5;
      const scale = size * 0.42;

      ctx.clearRect(0, 0, size, size);

      // Outer ring: top spins right -> downward -> bottom; bottom spins left -> upward -> top
      const outerQuads = buildRingQuads(OUTER_RING, (p) =>
        rotateAroundAxis(p, OUTER_SPIN_AXIS, angle),
      );
      // Inner ring: horizontal spin toward the left side (-angle around Y-axis)
      const innerQuads = buildRingQuads(INNER_RING, (p) =>
        rotateAroundAxis(p, INNER_SPIN_AXIS, -angle),
      );

      // Exact depth-sorted painter's pass so inner ring & rim edges weave accurately in front/behind outer ring
      const allQuads = [...outerQuads, ...innerQuads];
      allQuads.sort((a, b) => a.avgZ - b.avgZ);

      const edgeStrokeW = Math.max(2, size * 0.0068);
      for (let i = 0; i < allQuads.length; i += 1) {
        drawQuad(ctx, allQuads[i], cx, cy, scale, edgeStrokeW);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Dual interlocking isometric rings spinning continuously in perpendicular directions"
      data-payouts-rings-canvas=""
      className="block size-full"
    />
  );
}

/**
 * About "Real payouts. Real answers." section matching Figma 2264:11959 ("Wireframe - 285").
 * Renders a seamless, continuously looping isometric dual-ring animation with reduced-motion SVG fallback.
 */
export function AboutPayoutsSection() {
  const osReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && Boolean(osReducedMotion);

  return (
    <section
      aria-labelledby="about-payouts-heading"
      data-about-payouts-section
      className="relative ml-[calc(50%-50vw)] w-screen bg-[var(--white)]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[28px] px-[20px] py-[72px] lg:gap-[36px] lg:px-[40px] lg:py-[88px]">
        <div className="flex w-full flex-col items-center gap-[20px] text-center leading-none text-[var(--neutral)] lg:px-[80px]">
          <h2
            id="about-payouts-heading"
            className="w-full font-sans text-[44px] font-normal leading-none tracking-[-3.5px] text-balance sm:text-[56px] sm:tracking-[-4.5px] lg:text-[72px] lg:tracking-[-6px]"
          >
            Real payouts. Real answers.
          </h2>
          <p className="w-full max-w-[1200px] font-mono text-[16px] font-normal leading-[1.2] tracking-[-1.2px] text-balance sm:text-[20px] lg:text-[24px] lg:leading-none lg:tracking-[-2px]">
            USD, EUR, and NGN support at launch. Questions get a human reply
            within one business day at{" "}
            <a
              href="https://x.com/passi0nfruitdsg"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--neutral)] underline-offset-4 transition-opacity hover:opacity-70"
            >
              hello@provena.io
            </a>
            .
          </p>
        </div>

        <div className="relative aspect-square w-full max-w-[min(100%,520px)] lg:max-w-[min(640px,62dvh)]">
          {prefersReducedMotion ? (
            <img
              src="/assets/about/payouts-rings.svg"
              alt="Dual isometric Provena payout rings"
              draggable={false}
              className="block size-full object-contain"
            />
          ) : (
            <IsometricDualRingsCanvas />
          )}
        </div>
      </div>
    </section>
  );
}
