// Resizes the salon's original photos (../photos/<category>/) into public/gallery/<category>/.
// Run: node scripts/resize-gallery.mjs   (originals are never modified)
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = path.resolve(import.meta.dirname, "../../photos");
const OUT = path.resolve(import.meta.dirname, "../public/gallery");
const MAX = 1600; // longest edge, px

const manifest = {};
for (const category of (await readdir(SRC, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name)) {
  await mkdir(path.join(OUT, category), { recursive: true });
  manifest[category] = [];
  for (const file of (await readdir(path.join(SRC, category))).filter((f) => /\.(jpe?g|png|webp|heic)$/i.test(f))) {
    const name = path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".jpg";
    const info = await sharp(path.join(SRC, category, file))
      .rotate() // apply the phone's EXIF orientation
      .resize({ width: MAX, height: MAX, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(path.join(OUT, category, name));
    manifest[category].push({ src: `/gallery/${category}/${name}`, width: info.width, height: info.height });
  }
  console.log(`${category}: ${manifest[category].length}`);
}
await writeFile(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
