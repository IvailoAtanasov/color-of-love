// Builds the browser-tab and home-screen icons from public/brand/logo-color.png.
// Run: node scripts/make-icons.mjs   -> src/app/favicon.ico, src/app/icon.png, src/app/apple-icon.png
import { writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const logo = path.join(root, "public/brand/logo-color.png");
const app = path.join(root, "src/app");
const cashmere = "#efe6da";

/** The logo centred on a cashmere disc (round) or square, `size` px. */
async function icon(size, shape, wordmarkOnly = false) {
  const inner = Math.round(size * (shape === "round" ? 0.9 : 0.8));
  // Tab-sized icons show only the "Color of Love" lettering, so it stays readable at 16-48 px.
  const source = wordmarkOnly ? sharp(logo).extract({ left: 38, top: 110, width: 214, height: 128 }) : sharp(logo).trim();
  const art = await source.resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const bg = shape === "round"
    ? Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${cashmere}"/></svg>`)
    : Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="${cashmere}"/></svg>`);
  return sharp(bg).composite([{ input: art, gravity: "center" }]).png().toBuffer();
}

/** An .ico holding PNG images (supported by every current browser). */
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e); header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(data.length, e + 8); header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

const small = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await icon(size, "round", true) })));
await writeFile(path.join(app, "favicon.ico"), ico(small));
await writeFile(path.join(app, "icon.png"), await icon(512, "round"));
await writeFile(path.join(app, "apple-icon.png"), await icon(180, "square"));
console.log("icons written");
