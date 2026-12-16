// MapLibre runs its tile worker from a separate file. Copy it into /public so the browser can load it
// from /vendor/maplibre-gl-worker.mjs (runs on every npm install, including on Vercel).
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/vendor", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/vendor/maplibre-gl-worker.mjs");
