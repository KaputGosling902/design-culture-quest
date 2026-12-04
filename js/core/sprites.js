// ---------------------------------------------------------------------------
// Sprite sheets. Every character, enemy and interactable is a PNG sheet with
// hard pixels and a metadata entry here.  drawSprite animates automatically
// from wall-clock time, so entities do not have to carry frame counters.
// ---------------------------------------------------------------------------

const SHEET_DIR = "assets/sprites/";
const PORTRAIT_DIR = "assets/portraits/";
const ART_VERSION = "?v=2";

/**
 * frameW/frameH: cell size
 * start/frames: slice in the sheet
 * fps: playback speed
 * loop: whether the slice loops (static props set frames: 1)
 */
const SPRITES = {
  "player-idle": { file: "player.png", frameW: 24, frameH: 32, start: 0, frames: 4, fps: 4 },
  "player-run": { file: "player.png", frameW: 24, frameH: 32, start: 4, frames: 6, fps: 12 },
  "player-jump": { file: "player.png", frameW: 24, frameH: 32, start: 10, frames: 2, fps: 8 },
  "player-rise": { file: "player.png", frameW: 24, frameH: 32, start: 10, frames: 2, fps: 8 },
  "player-fall": { file: "player.png", frameW: 24, frameH: 32, start: 12, frames: 2, fps: 8 },
  "player-hurt": { file: "player.png", frameW: 24, frameH: 32, start: 14, frames: 1, fps: 1 },
  "player-interact": { file: "player.png", frameW: 24, frameH: 32, start: 15, frames: 2, fps: 6 },

  "npc-teal": { file: "npc-teal.png", frameW: 24, frameH: 32, frames: 4, fps: 3 },
  "npc-amber": { file: "npc-amber.png", frameW: 24, frameH: 32, frames: 4, fps: 3 },
  "npc-sage": { file: "npc-sage.png", frameW: 24, frameH: 32, frames: 4, fps: 3 },
  "npc-plum": { file: "npc-plum.png", frameW: 24, frameH: 32, frames: 4, fps: 3 },

  "enemy-ink": { file: "enemy-ink.png", frameW: 16, frameH: 16, frames: 4, fps: 6 },
  "enemy-rust": { file: "enemy-rust.png", frameW: 16, frameH: 16, frames: 4, fps: 7 },

  note: { file: "note.png", frameW: 12, frameH: 12, frames: 1, fps: 1 },
  "note-campus": { file: "note-campus.png", frameW: 12, frameH: 12, frames: 1, fps: 1 },
  "note-workshop": { file: "note-workshop.png", frameW: 12, frameH: 12, frames: 1, fps: 1 },
  "note-bauhaus": { file: "note-bauhaus.png", frameW: 12, frameH: 12, frames: 1, fps: 1 },
  "note-postmodern": { file: "note-postmodern.png", frameW: 12, frameH: 12, frames: 1, fps: 1 },
  "note-exam": { file: "note-exam.png", frameW: 12, frameH: 12, frames: 1, fps: 1 },
  terminal: { file: "terminal.png", frameW: 16, frameH: 24, frames: 6, fps: 5 },
  "terminal-campus": { file: "terminal-campus.png", frameW: 16, frameH: 24, frames: 6, fps: 5 },
  "terminal-workshop": { file: "terminal-workshop.png", frameW: 16, frameH: 24, frames: 6, fps: 5 },
  "terminal-bauhaus": { file: "terminal-bauhaus.png", frameW: 16, frameH: 24, frames: 6, fps: 5 },
  "terminal-postmodern": { file: "terminal-postmodern.png", frameW: 16, frameH: 24, frames: 6, fps: 5 },
  "terminal-exam": { file: "terminal-exam.png", frameW: 16, frameH: 24, frames: 6, fps: 5 },
  "terminal-campus-done": { file: "terminal-campus-done.png", frameW: 16, frameH: 24, frames: 1, fps: 1 },
  "terminal-workshop-done": { file: "terminal-workshop-done.png", frameW: 16, frameH: 24, frames: 1, fps: 1 },
  "terminal-bauhaus-done": { file: "terminal-bauhaus-done.png", frameW: 16, frameH: 24, frames: 1, fps: 1 },
  "terminal-postmodern-done": { file: "terminal-postmodern-done.png", frameW: 16, frameH: 24, frames: 1, fps: 1 },
  "terminal-exam-done": { file: "terminal-exam-done.png", frameW: 16, frameH: 24, frames: 1, fps: 1 },
  "door-campus": { file: "door-campus.png", frameW: 20, frameH: 38, frames: 1, fps: 1 },
  "door-campus-locked": { file: "door-campus-locked.png", frameW: 20, frameH: 38, frames: 1, fps: 1 },
  "door-workshop": { file: "door-workshop.png", frameW: 20, frameH: 38, frames: 1, fps: 1 },
  "door-workshop-locked": { file: "door-workshop-locked.png", frameW: 20, frameH: 38, frames: 1, fps: 1 },
  "door-bauhaus": { file: "door-bauhaus.png", frameW: 20, frameH: 38, frames: 1, fps: 1 },
  "door-bauhaus-locked": { file: "door-bauhaus-locked.png", frameW: 20, frameH: 38, frames: 1, fps: 1 },
  "door-postmodern": { file: "door-postmodern.png", frameW: 20, frameH: 38, frames: 1, fps: 1 },
  "door-postmodern-locked": { file: "door-postmodern-locked.png", frameW: 20, frameH: 38, frames: 1, fps: 1 },
  "door-exam": { file: "door-exam.png", frameW: 20, frameH: 38, frames: 1, fps: 1 },
  "door-exam-locked": { file: "door-exam-locked.png", frameW: 20, frameH: 38, frames: 1, fps: 1 },
  check: { file: "check.png", frameW: 8, frameH: 10, frames: 1, fps: 1 },
  exclaim: { file: "exclaim.png", frameW: 8, frameH: 10, frames: 1, fps: 1 },
};

const PORTRAITS = {
  player: "player.png",
  "npc-teal": "npc-teal.png",
  "npc-amber": "npc-amber.png",
  "npc-sage": "npc-sage.png",
  "npc-plum": "npc-plum.png",
  "npc-teal-alt": "npc-teal.png",
};

const images = new Map();
const portraits = new Map();
const canvasCache = new Map();

function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

function getSheet(name) {
  const def = SPRITES[name];
  if (!def) {
    console.warn(`[sprites] Unknown sprite "${name}"`);
    return null;
  }
  let img = images.get(def.file);
  if (!img) {
    img = loadImage(SHEET_DIR + def.file + ART_VERSION);
    images.set(def.file, img);
  }
  return { img, def };
}

function loadAll() {
  for (const def of Object.values(SPRITES)) {
    if (!images.has(def.file)) {
      images.set(def.file, loadImage(SHEET_DIR + def.file + ART_VERSION));
    }
  }
  for (const [name, file] of Object.entries(PORTRAITS)) {
    if (!portraits.has(name)) {
      portraits.set(name, loadImage(PORTRAIT_DIR + file + ART_VERSION));
    }
  }
}

loadAll();

function hashName(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Draw a sprite or animation frame.
 * options: { flip, alpha, scale, frame, phase }
 *  - frame: explicit animation index (0..frames-1) instead of wall clock
 *  - phase: 0..1 animation offset (defaults to a stable per-name offset)
 */
export function drawSprite(ctx, name, x, y, options = {}) {
  const entry = getSheet(name);
  if (!entry) return;
  const { img, def } = entry;
  if (!img.complete || !img.naturalWidth) return;

  const {
    flip = false,
    alpha = 1,
    scale = 1,
    frame = null,
    phase = null,
  } = options;

  let index = 0;
  if (def.frames > 1) {
    const offset = phase === null ? (hashName(name) % 97) / 97 : phase;
    const clock = performance.now() / 1000;
    index = frame === null
      ? Math.floor(clock * def.fps + offset * def.frames) % def.frames
      : Math.max(0, Math.min(def.frames - 1, Math.floor(frame))) % def.frames;
  }
  const sx = ((def.start || 0) + index) * def.frameW;

  const dw = def.frameW * scale;
  const dh = def.frameH * scale;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = false;
  if (flip) {
    ctx.translate(Math.round(x) + dw, Math.round(y));
    ctx.scale(-1, 1);
    ctx.drawImage(img, sx, 0, def.frameW, def.frameH, 0, 0, dw, dh);
  } else {
    ctx.drawImage(
      img,
      sx,
      0,
      def.frameW,
      def.frameH,
      Math.round(x),
      Math.round(y),
      dw,
      dh,
    );
  }
  ctx.restore();
}

/** Returns an offscreen canvas of a single frame (used as a last resort). */
export function getSprite(name) {
  const entry = getSheet(name);
  if (!entry) return null;
  const { img, def } = entry;
  if (!img.complete || !img.naturalWidth) return null;
  const key = `${name}:${def.start || 0}`;
  if (canvasCache.has(key)) return canvasCache.get(key);
  const canvas = document.createElement("canvas");
  canvas.width = def.frameW;
  canvas.height = def.frameH;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    img,
    (def.start || 0) * def.frameW,
    0,
    def.frameW,
    def.frameH,
    0,
    0,
    def.frameW,
    def.frameH,
  );
  canvasCache.set(key, canvas);
  return canvas;
}

/** Draw a 48x64 dialogue portrait, falling back to a scaled sprite. */
export function drawPortrait(canvas, spriteName) {
  const key = PORTRAITS[spriteName] ? spriteName : "npc-teal";
  const img = portraits.get(key) || portraits.get("npc-teal");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (img && img.complete && img.naturalWidth) {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return;
  }

  const sprite = getSprite(spriteName) || getSprite("npc-teal");
  if (!sprite) return;
  const scale = Math.max(1, Math.floor(Math.min(
    canvas.width / sprite.width,
    canvas.height / sprite.height,
  )));
  const w = sprite.width * scale;
  const h = sprite.height * scale;
  ctx.drawImage(
    sprite,
    Math.floor((canvas.width - w) / 2),
    canvas.height - h,
    w,
    h,
  );
}
