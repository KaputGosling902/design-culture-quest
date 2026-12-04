// ---------------------------------------------------------------------------
// Static art loading. Backgrounds are painted panoramas, one per district.
// Images are cached and loaded eagerly; the level renderer falls back to its
// procedural sky while an image is still decoding.
// ---------------------------------------------------------------------------

const BACKGROUNDS = {
  campus: "assets/backgrounds/campus.png",
  workshop: "assets/backgrounds/workshop.png",
  bauhaus: "assets/backgrounds/bauhaus.png",
  postmodern: "assets/backgrounds/postmodern.png",
  exam: "assets/backgrounds/exam.png",
};

const cache = new Map();
const ART_VERSION = "?v=2";

export function loadImage(src) {
  if (cache.has(src)) return cache.get(src);
  const img = new Image();
  img.src = src + ART_VERSION;
  cache.set(src, img);
  return img;
}

export function getBackground(themeId) {
  const src = BACKGROUNDS[themeId];
  if (!src) return null;
  return loadImage(src);
}

export function preloadBackgrounds() {
  for (const src of Object.values(BACKGROUNDS)) loadImage(src);
}

preloadBackgrounds();
