// Gallery („Резултатите говорят“): one cover per category; clicking it opens a slider with all of that category's photos.
// Photos live in /public/gallery/<folder>/. To add or replace photos: put the originals in ../photos/<folder>/
// and run `node scripts/resize-gallery.mjs`, which rewrites the files and manifest.json.
import manifest from "../../public/gallery/manifest.json";

export type GalleryPhoto = { src: string; width: number; height: number };
type Folder = keyof typeof manifest;
export type GalleryShape = "arch" | "square" | "tall" | "archDown";

export type GalleryCategory = {
  id: Folder;
  label: string;
  shape: GalleryShape;
  /** The photo shown on the page; it is also the first slide. */
  cover: GalleryPhoto;
  photos: GalleryPhoto[];
};

function category(id: Folder, label: string, shape: GalleryShape, coverFile: string): GalleryCategory {
  const photos: GalleryPhoto[] = manifest[id];
  const cover = photos.find((p) => p.src.endsWith(`/${coverFile}`)) ?? photos[0];
  return { id, label, shape, cover, photos: [cover, ...photos.filter((p) => p !== cover)] };
}

/** Page order: left column (first two), middle column (third), right column (last two). */
export const galleryCategories: GalleryCategory[] = [
  category("coloring", "Боядисване", "arch", "img-7295.jpg"),
  category("woman_haircut", "Дамско подстригване", "square", "6071.jpg"),
  category("brightening", "Изсветляване", "tall", "img-4660.jpg"),
  category("styling", "Стайлинг", "square", "6503.jpg"),
  category("men_haircut", "Мъжко подстригване", "archDown", "img-5457.jpg"),
];
