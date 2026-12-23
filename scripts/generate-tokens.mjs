import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const STYLES_DIR = path.join(ROOT, "Styles");
const OUT_FILE = path.join(ROOT, "src", "styles", "tokens.css");

function slugify(str) {
  return str
    .trim()
    .toLowerCase()
    .replace(/^\$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatColor(val) {
  const { hex, alpha = 1 } = val;
  if (alpha >= 0.999) return hex.toLowerCase();
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Number(alpha.toFixed(3))})`;
}

function walkTokens(obj, trail = [], out = []) {
  if (!obj || typeof obj !== "object") return out;
  if ("$value" in obj && "$type" in obj) {
    out.push({ trail, type: obj.$type, value: obj.$value });
    return out;
  }
  for (const [key, child] of Object.entries(obj)) {
    if (key.startsWith("$") && key !== "$root") continue;
    walkTokens(child, [...trail, key], out);
  }
  return out;
}

const colorJson = JSON.parse(
  fs.readFileSync(path.join(STYLES_DIR, "colour.tokens.json"), "utf8"),
);
const typoJson = JSON.parse(
  fs.readFileSync(path.join(STYLES_DIR, "my_typograhy.tokens.json"), "utf8"),
);
const spaceJson = JSON.parse(
  fs.readFileSync(path.join(STYLES_DIR, "Mode 1.tokens.json"), "utf8"),
);

const lines = [
  "/* Auto-generated from Styles/*.tokens.json via scripts/generate-tokens.mjs */",
  ":root {",
  "  /* Colors */",
];

for (const item of walkTokens(colorJson)) {
  const cleanTrail = item.trail.filter((segment) => segment !== "$root");
  const name = cleanTrail.map(slugify).filter(Boolean).join("-");
  lines.push(`  --${name}: ${formatColor(item.value)};`);
}

lines.push("", "  /* Typography Numbers (px) */");
for (const item of walkTokens(typoJson)) {
  const name = item.trail.map(slugify).filter(Boolean).join("-");
  lines.push(`  --${name}: ${item.value}px;`);
}

lines.push("", "  /* Spacing Scale (px) */");
for (const item of walkTokens(spaceJson)) {
  const name = item.trail.map(slugify).filter(Boolean).join("-");
  lines.push(`  --space-${name}: ${item.value}px;`);
}

lines.push("}", "");

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, lines.join("\n"), "utf8");
console.log(`Generated ${OUT_FILE}`);
