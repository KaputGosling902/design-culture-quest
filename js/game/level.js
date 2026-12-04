// ---------------------------------------------------------------------------
// Level: tilemap data, collision queries, and the layered pixel-art renderer.
// ---------------------------------------------------------------------------

import { PLAYER, TILE, VIEW_H, VIEW_W } from "../config.js";
import { getTheme } from "../data/index.js";
import { getBackground } from "../core/art.js";
import {
  clamp,
  hashString,
  mulberry32,
  rectsOverlap,
} from "../core/utils.js";

function generateScenery(levelId, theme, pixelWidth) {
  const random = mulberry32(hashString(`${levelId}:${theme.id}`));
  const margin = VIEW_W + 220;
  const makeRange = (factor) => Math.ceil(pixelWidth * factor + margin);
  const scenery = { clouds: [], far: [], mid: [], accents: [] };

  if (theme.id === "campus") {
    const cloudRange = makeRange(0.12);
    for (let i = 0; i < 12; i += 1) {
      scenery.clouds.push({
        x: random() * cloudRange,
        y: 18 + random() * 76,
        scale: 0.7 + random() * 0.9,
      });
    }
    const treeRange = makeRange(0.5);
    for (let i = 0; i < 28; i += 1) {
      scenery.mid.push({
        kind: random() > 0.28 ? "tree" : "bush",
        x: random() * treeRange,
        scale: 0.8 + random() * 0.9,
      });
    }
    const buildingRange = makeRange(0.26);
    for (let i = 0; i < 6; i += 1) {
      scenery.far.push({
        x: random() * buildingRange,
        w: 70 + random() * 70,
        h: 70 + random() * 80,
        windows: 3 + Math.floor(random() * 4),
      });
    }
  } else if (theme.id === "workshop") {
    const windowRange = makeRange(0.3);
    for (let i = 0; i < 9; i += 1) {
      scenery.far.push({
        x: random() * windowRange,
        y: 26 + random() * 34,
        w: 46 + random() * 26,
        h: 70 + random() * 30,
      });
    }
    const machineRange = makeRange(0.48);
    for (let i = 0; i < 12; i += 1) {
      scenery.mid.push({
        kind: random() > 0.4 ? "machine" : "bench",
        x: random() * machineRange,
        scale: 0.7 + random() * 0.9,
      });
    }
  } else if (theme.id === "bauhaus") {
    const buildingRange = makeRange(0.3);
    const palette = theme.deco;
    for (let i = 0; i < 16; i += 1) {
      scenery.far.push({
        x: random() * buildingRange,
        w: 46 + random() * 70,
        h: 60 + random() * 120,
        color: palette[Math.floor(random() * palette.length)],
        windows: 2 + Math.floor(random() * 3),
      });
    }
    const shapeRange = makeRange(0.48);
    for (let i = 0; i < 20; i += 1) {
      scenery.mid.push({
        kind: random() > 0.6 ? "circle" : random() > 0.4 ? "triangle" : "bar",
        x: random() * shapeRange,
        y: 90 + random() * 130,
        scale: 0.7 + random() * 1.1,
        color: palette[Math.floor(random() * palette.length)],
      });
    }
  } else if (theme.id === "postmodern") {
    const shapeRange = makeRange(0.22);
    const palette = theme.deco;
    for (let i = 0; i < 34; i += 1) {
      scenery.accents.push({
        kind: ["circle", "triangle", "zigzag", "ring"][Math.floor(random() * 4)],
        x: random() * shapeRange,
        y: 20 + random() * 200,
        scale: 0.6 + random() * 1.2,
        color: palette[Math.floor(random() * palette.length)],
      });
    }
    const buildingRange = makeRange(0.32);
    for (let i = 0; i < 12; i += 1) {
      scenery.far.push({
        x: random() * buildingRange,
        w: 50 + random() * 60,
        h: 50 + random() * 90,
        color: palette[Math.floor(random() * palette.length)],
        checker: random() > 0.5,
      });
    }
    const midRange = makeRange(0.5);
    for (let i = 0; i < 14; i += 1) {
      scenery.mid.push({
        kind: random() > 0.5 ? "squiggle" : "bar",
        x: random() * midRange,
        y: 120 + random() * 110,
        scale: 0.7 + random() * 0.8,
        color: palette[Math.floor(random() * palette.length)],
      });
    }
  } else if (theme.id === "exam") {
    const columnRange = makeRange(0.28);
    for (let i = 0; i < 14; i += 1) {
      scenery.far.push({ x: random() * columnRange, scale: 0.8 + random() * 0.6 });
    }
    const paperRange = makeRange(0.14);
    for (let i = 0; i < 22; i += 1) {
      scenery.accents.push({
        x: random() * paperRange,
        y: 24 + random() * 190,
        scale: 0.5 + random() * 0.8,
        phase: random() * Math.PI * 2,
      });
    }
    const bannerRange = makeRange(0.36);
    for (let i = 0; i < 7; i += 1) {
      scenery.mid.push({
        x: random() * bannerRange,
        y: 46 + random() * 50,
        h: 40 + random() * 40,
      });
    }
  }

  return scenery;
}

function generateAmbient(levelId, theme, pixelWidth) {
  const random = mulberry32(hashString(`${levelId}:ambient`));
  const particles = [];
  const add = (kind, count, maker) => {
    for (let i = 0; i < count; i += 1) {
      particles.push(maker(i, random));
    }
  };

  if (theme.id === "campus") {
    add("firefly", 58, () => ({
      kind: "firefly",
      x: random() * pixelWidth,
      y: 168 + random() * 90,
      phase: random() * Math.PI * 2,
      speed: 0.4 + random() * 0.7,
      size: random() > 0.65 ? 2 : 1,
    }));
    add("leaf", 22, () => ({
      kind: "leaf",
      x: random() * pixelWidth,
      y: 40 + random() * 220,
      phase: random() * Math.PI * 2,
      speed: 10 + random() * 14,
      color: random() > 0.5 ? "#b4624b" : "#d08a5a",
    }));
  } else if (theme.id === "workshop") {
    add("dust", 90, () => ({
      kind: "dust",
      x: random() * pixelWidth,
      y: 38 + random() * 210,
      phase: random() * Math.PI * 2,
      speed: 0.18 + random() * 0.35,
      color: random() > 0.5 ? "#ffe7b0" : "#d8b98e",
    }));
    add("steam", 10, (i) => ({
      kind: "steam",
      x: 1395 + random() * 18,
      y: 12 + random() * 30,
      phase: i * 0.7,
      speed: 8 + random() * 8,
    }));
  } else if (theme.id === "bauhaus") {
    add("dust", 34, () => ({
      kind: "dust",
      x: random() * pixelWidth,
      y: 30 + random() * 190,
      phase: random() * Math.PI * 2,
      speed: 0.12 + random() * 0.2,
      color: random() > 0.5 ? "#fff8e4" : "#e4eef0",
    }));
    add("confetti", 18, () => ({
      kind: "confetti",
      x: random() * pixelWidth,
      y: 30 + random() * 180,
      phase: random() * Math.PI * 2,
      speed: 0.3 + random() * 0.5,
      color: ["#d64045", "#285f9c", "#f0c22e", "#2f2f37"][
        Math.floor(random() * 4)
      ],
    }));
  } else if (theme.id === "postmodern") {
    add("confetti", 54, () => ({
      kind: "confetti",
      x: random() * pixelWidth,
      y: 24 + random() * 210,
      phase: random() * Math.PI * 2,
      speed: 0.22 + random() * 0.5,
      color: ["#ff6b9d", "#7b2cbf", "#2ec4b6", "#ffd166", "#c8f7e8"][
        Math.floor(random() * 5)
      ],
    }));
    add("sparkle", 24, () => ({
      kind: "sparkle",
      x: random() * pixelWidth,
      y: 30 + random() * 190,
      phase: random() * Math.PI * 2,
      speed: 0.5 + random() * 0.8,
    }));
  } else if (theme.id === "exam") {
    add("dust", 70, () => ({
      kind: "dust",
      x: random() * pixelWidth,
      y: 20 + random() * 220,
      phase: random() * Math.PI * 2,
      speed: 0.1 + random() * 0.2,
      color: random() > 0.4 ? "#f0d184" : "#8d95b0",
    }));
    add("paper", 32, () => ({
      kind: "paper",
      x: random() * pixelWidth,
      y: 24 + random() * 200,
      phase: random() * Math.PI * 2,
      speed: 0.18 + random() * 0.4,
    }));
  }

  return particles;
}

function drawCloud(ctx, x, y, scale, color) {
  const s = Math.max(0.6, scale);
  const w = Math.round;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.9;
  ctx.fillRect(w(x), w(y + 5 * s), w(22 * s), w(7 * s));
  ctx.fillRect(w(x + 4 * s), w(y), w(12 * s), w(12 * s));
  ctx.fillRect(w(x + 13 * s), w(y + 3 * s), w(11 * s), w(9 * s));
  ctx.globalAlpha = 1;
}

export class Level {
  constructor(definition) {
    this.def = definition;
    this.id = definition.id;
    this.theme = getTheme(definition.theme);
    this.title = definition.title;
    this.subtitle = definition.subtitle;
    this.tip = definition.tip;
    this.rows = definition.map.slice();
    this.height = this.rows.length;
    this.width = Math.max(...this.rows.map((row) => row.length));
    this.rows = this.rows.map((row) => row.padEnd(this.width, "."));
    this.pixelWidth = this.width * TILE;
    this.pixelHeight = this.height * TILE;
    this.seed = hashString(this.id);
    this.background = getBackground(this.theme.id);
    this.scenery = generateScenery(this.id, this.theme, this.pixelWidth);
    this.ambient = generateAmbient(this.id, this.theme, this.pixelWidth);
  }

  get spawnPoint() {
    const { x, y } = this.def.spawn;
    return {
      x: (x + 0.5) * TILE - PLAYER.width / 2,
      y: (y + 1) * TILE - PLAYER.height,
    };
  }

  tileAt(tx, ty) {
    if (tx < 0 || tx >= this.width) return "#";
    if (ty < 0 || ty >= this.height) return ".";
    return this.rows[ty][tx] ?? ".";
  }

  solidAt(tx, ty) {
    return this.tileAt(tx, ty) === "#";
  }

  solidTilesOverlapping(rect) {
    const hits = [];
    const x0 = Math.floor(rect.x / TILE);
    const x1 = Math.floor((rect.x + rect.w - 0.001) / TILE);
    const y0 = Math.floor(rect.y / TILE);
    const y1 = Math.floor((rect.y + rect.h - 0.001) / TILE);
    for (let ty = y0; ty <= y1; ty += 1) {
      for (let tx = x0; tx <= x1; tx += 1) {
        if (this.solidAt(tx, ty)) {
          hits.push({ tx, ty, px: tx * TILE, py: ty * TILE });
        }
      }
    }
    return hits;
  }

  /** Finds the highest one-way platform crossed while falling. */
  platformLandingTop(body, prevBottom) {
    const newBottom = body.y + body.h;
    if (newBottom < prevBottom) return null;

    const x0 = Math.floor(body.x / TILE);
    const x1 = Math.floor((body.x + body.w - 0.001) / TILE);
    const y0 = Math.max(0, Math.floor(prevBottom / TILE) - 1);
    const y1 = Math.min(this.height - 1, Math.floor(newBottom / TILE) + 1);
    let best = null;

    for (let ty = y0; ty <= y1; ty += 1) {
      for (let tx = x0; tx <= x1; tx += 1) {
        if (this.tileAt(tx, ty) !== "=") continue;
        const top = ty * TILE;
        if (prevBottom <= top + 1 && newBottom >= top) {
          if (best === null || top < best) best = top;
        }
      }
    }
    return best;
  }

  overlapsHazard(rect) {
    const x0 = Math.floor(rect.x / TILE);
    const x1 = Math.floor((rect.x + rect.w - 0.001) / TILE);
    const y0 = Math.floor(rect.y / TILE);
    const y1 = Math.floor((rect.y + rect.h - 0.001) / TILE);
    for (let ty = y0; ty <= y1; ty += 1) {
      for (let tx = x0; tx <= x1; tx += 1) {
        if (this.tileAt(tx, ty) !== "^") continue;
        if (
          rectsOverlap(rect, {
            x: tx * TILE + 2,
            y: ty * TILE + 5,
            w: TILE - 4,
            h: TILE - 5,
          })
        ) {
          return true;
        }
      }
    }
    return false;
  }

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  draw(ctx, cameraX, time) {
    this.drawBackground(ctx, cameraX, time);
    this.drawTiles(ctx, cameraX);
    this.drawAmbient(ctx, cameraX, time);
  }

  drawBackground(ctx, cameraX, time) {
    const theme = this.theme;
    const painted = this.background;
    if (painted && painted.complete && painted.naturalWidth > 0) {
      const levelSpan = Math.max(1, this.pixelWidth - VIEW_W);
      const artSpan = Math.max(0, painted.naturalWidth - VIEW_W);
      const offset = levelSpan > 0
        ? Math.round((cameraX / levelSpan) * artSpan)
        : 0;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        painted,
        Math.max(0, Math.min(artSpan, offset)),
        0,
        VIEW_W,
        VIEW_H,
        0,
        0,
        VIEW_W,
        VIEW_H,
      );
      return;
    }

    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (theme.id === "campus") this.drawCampus(ctx, cameraX, time);
    else if (theme.id === "workshop") this.drawWorkshop(ctx, cameraX, time);
    else if (theme.id === "bauhaus") this.drawBauhaus(ctx, cameraX, time);
    else if (theme.id === "postmodern") this.drawPostmodern(ctx, cameraX, time);
    else if (theme.id === "exam") this.drawExam(ctx, cameraX, time);
    else this.drawCampus(ctx, cameraX, time);
  }

  drawCampus(ctx, cameraX, time) {
    const theme = this.theme;

    // Blocky sun.
    ctx.fillStyle = theme.sun;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(408, 40, 52, 52);
    ctx.fillRect(400, 48, 68, 36);
    ctx.globalAlpha = 1;

    for (const cloud of this.scenery.clouds) {
      const x = cloud.x - cameraX * 0.12 + Math.sin(time * 0.15 + cloud.y) * 3;
      if (x > -80 && x < VIEW_W + 40) {
        drawCloud(ctx, x, cloud.y, cloud.scale, theme.cloud);
      }
    }

    // Far hills.
    ctx.fillStyle = theme.far;
    const hillOffset = (cameraX * 0.22) % 230;
    for (let i = -1; i < 4; i += 1) {
      const cx = i * 230 - hillOffset;
      ctx.beginPath();
      ctx.arc(cx, 280, 135, Math.PI, 0);
      ctx.fill();
    }

    // Buildings.
    for (const building of this.scenery.far) {
      const x = building.x - cameraX * 0.3;
      if (x < -120 || x > VIEW_W + 20) continue;
      const y = 256 - building.h;
      ctx.fillStyle = "#7fa88e";
      ctx.fillRect(Math.round(x), y, building.w, building.h);
      ctx.fillStyle = "#6d947b";
      ctx.fillRect(Math.round(x), y, building.w, 6);
      ctx.fillStyle = "#d7ecdf";
      const cols = building.windows;
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          ctx.fillRect(
            Math.round(x + 10 + col * ((building.w - 18) / cols)),
            y + 14 + row * 18,
            8,
            10,
          );
        }
      }
      ctx.fillStyle = "#5e826b";
      ctx.fillRect(Math.round(x + building.w / 2 - 5), 256 - 26, 10, 26);
    }

    // Mid hills.
    ctx.fillStyle = theme.mid;
    const midOffset = (cameraX * 0.38) % 280;
    for (let i = -1; i < 4; i += 1) {
      const cx = i * 280 - midOffset;
      ctx.beginPath();
      ctx.arc(cx, 300, 105, Math.PI, 0);
      ctx.fill();
    }

    // Trees and bushes.
    for (const item of this.scenery.mid) {
      const x = item.x - cameraX * 0.5;
      if (x < -60 || x > VIEW_W + 40) continue;
      const scale = item.scale;
      if (item.kind === "tree") {
        ctx.fillStyle = "#6d4a2e";
        ctx.fillRect(Math.round(x - 3 * scale), Math.round(256 - 24 * scale), Math.round(6 * scale), Math.round(24 * scale));
        ctx.fillStyle = theme.near;
        ctx.fillRect(Math.round(x - 16 * scale), Math.round(256 - 48 * scale), Math.round(32 * scale), Math.round(26 * scale));
        ctx.fillRect(Math.round(x - 11 * scale), Math.round(256 - 56 * scale), Math.round(22 * scale), Math.round(30 * scale));
      } else {
        ctx.fillStyle = theme.near;
        ctx.fillRect(Math.round(x - 12 * scale), Math.round(252 - 10 * scale), Math.round(24 * scale), Math.round(10 * scale));
      }
    }
  }

  drawWorkshop(ctx, cameraX, time) {
    const theme = this.theme;
    const wallTop = "#c49a67";
    const wall = "#b78a58";
    ctx.fillStyle = wallTop;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Brick courses.
    const offset = (cameraX * 0.18) % 64;
    ctx.fillStyle = wall;
    for (let row = 0; row < 16; row += 1) {
      const y = row * 18 + 8;
      ctx.fillRect(0, y, VIEW_W, 1);
      const shift = row % 2 === 0 ? 0 : 32;
      for (let x = -64; x < VIEW_W + 64; x += 64) {
        ctx.fillRect(x + shift - offset, y - 18, 1, 18);
      }
    }

    // Windows with warm light.
    for (const win of this.scenery.far) {
      const x = win.x - cameraX * 0.28;
      if (x < -100 || x > VIEW_W + 20) continue;
      ctx.fillStyle = "#6d4a2e";
      ctx.fillRect(Math.round(x - 4), win.y - 4, win.w + 8, win.h + 8);
      ctx.fillStyle = "#ffe2a8";
      ctx.fillRect(Math.round(x), win.y, win.w, win.h);
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.fillRect(Math.round(x + 4), win.y + 4, Math.round(win.w / 3), win.h - 8);
      ctx.fillStyle = "#7b5435";
      ctx.fillRect(Math.round(x + win.w / 2 - 2), win.y, 4, win.h);
      ctx.fillRect(Math.round(x), win.y + win.h / 2 - 2, win.w, 4);
    }

    // Overhead pipes.
    ctx.fillStyle = "#805b3c";
    ctx.fillRect(0, 18, VIEW_W, 7);
    ctx.fillStyle = "#a97b52";
    ctx.fillRect(0, 18, VIEW_W, 2);
    for (let x = -((cameraX * 0.3) % 120); x < VIEW_W; x += 120) {
      ctx.fillStyle = "#5d402b";
      ctx.fillRect(Math.round(x), 14, 10, 15);
    }

    // Machinery silhouettes.
    for (const item of this.scenery.mid) {
      const x = item.x - cameraX * 0.5;
      if (x < -80 || x > VIEW_W + 40) continue;
      const s = item.scale;
      if (item.kind === "machine") {
        ctx.fillStyle = "#6d5138";
        ctx.fillRect(Math.round(x - 20 * s), Math.round(248 - 54 * s), Math.round(40 * s), Math.round(54 * s));
        ctx.fillStyle = "#5a412d";
        ctx.beginPath();
        ctx.arc(Math.round(x + 4 * s), Math.round(218 - 20 * s), Math.round(14 * s), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#8a6a49";
        ctx.fillRect(Math.round(x - 14 * s), Math.round(214 - 34 * s), Math.round(8 * s), Math.round(30 * s));
      } else {
        ctx.fillStyle = "#7b5a3b";
        ctx.fillRect(Math.round(x - 28 * s), 240, Math.round(56 * s), 8);
        ctx.fillRect(Math.round(x - 24 * s), 248, 5, 8);
        ctx.fillRect(Math.round(x + 19 * s), 248, 5, 8);
      }
    }

    // Warm haze at the bottom.
    const haze = ctx.createLinearGradient(0, 200, 0, 270);
    haze.addColorStop(0, "rgba(255, 219, 156, 0)");
    haze.addColorStop(1, "rgba(255, 219, 156, 0.22)");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 200, VIEW_W, 70);
  }

  drawBauhaus(ctx, cameraX, time) {
    const theme = this.theme;

    ctx.fillStyle = theme.sun;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(392, 34, 60, 60);
    ctx.globalAlpha = 1;

    // Distant buildings.
    for (const building of this.scenery.far) {
      const x = building.x - cameraX * 0.27;
      if (x < -140 || x > VIEW_W + 20) continue;
      const y = 256 - building.h;
      ctx.fillStyle = "#d8d3c4";
      ctx.fillRect(Math.round(x), y, building.w, building.h);
      ctx.fillStyle = building.color === "#2f2f37" ? "#3d3d47" : "#b9b3a4";
      ctx.fillRect(Math.round(x), y, building.w, 6);
      ctx.fillStyle = "rgba(45, 48, 58, 0.68)";
      const cols = building.windows;
      const rows = Math.max(2, Math.floor(building.h / 34));
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          ctx.fillRect(
            Math.round(x + 8 + col * ((building.w - 16) / cols)),
            y + 14 + row * 26,
            10,
            13,
          );
        }
      }
      ctx.fillStyle = building.color;
      ctx.fillRect(Math.round(x + building.w - 10), y, 10, building.h);
    }

    // Oversized geometric forms.
    for (const shape of this.scenery.mid) {
      const x = shape.x - cameraX * 0.46;
      if (x < -100 || x > VIEW_W + 60) continue;
      const s = shape.scale;
      ctx.fillStyle = shape.color;
      if (shape.kind === "circle") {
        ctx.beginPath();
        ctx.arc(Math.round(x), Math.round(shape.y), Math.round(22 * s), 0, Math.PI * 2);
        ctx.fill();
      } else if (shape.kind === "triangle") {
        ctx.beginPath();
        ctx.moveTo(Math.round(x), Math.round(shape.y - 34 * s));
        ctx.lineTo(Math.round(x + 28 * s), Math.round(shape.y));
        ctx.lineTo(Math.round(x - 28 * s), Math.round(shape.y));
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(Math.round(x - 30 * s), Math.round(shape.y - 7 * s), Math.round(60 * s), Math.round(14 * s));
      }
    }

    // Thin horizon line.
    ctx.fillStyle = "#a8a292";
    ctx.fillRect(0, 254, VIEW_W, 2);
  }

  drawPostmodern(ctx, cameraX, time) {
    const theme = this.theme;

    ctx.fillStyle = theme.sun;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(440, 58, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Floating shapes / confetti.
    for (const shape of this.scenery.accents) {
      const x = shape.x - cameraX * 0.16 + Math.sin(time * 0.4 + shape.y) * 4;
      if (x < -50 || x > VIEW_W + 40) continue;
      const s = shape.scale;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(shape.y + Math.sin(time * 0.6 + shape.x) * 5));
      ctx.fillStyle = shape.color;
      ctx.strokeStyle = shape.color;
      if (shape.kind === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, 7 * s, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape.kind === "triangle") {
        ctx.beginPath();
        ctx.moveTo(0, -9 * s);
        ctx.lineTo(8 * s, 7 * s);
        ctx.lineTo(-8 * s, 7 * s);
        ctx.closePath();
        ctx.fill();
      } else if (shape.kind === "ring") {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 8 * s, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-14 * s, 0);
        for (let i = 1; i <= 4; i += 1) {
          ctx.lineTo(-14 * s + i * 7 * s, i % 2 === 0 ? 0 : -7 * s);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // Far buildings.
    for (const building of this.scenery.far) {
      const x = building.x - cameraX * 0.3;
      if (x < -140 || x > VIEW_W + 20) continue;
      const y = 256 - building.h;
      ctx.fillStyle = "#f0d9ec";
      ctx.fillRect(Math.round(x), y, building.w, building.h);
      ctx.fillStyle = building.color;
      ctx.fillRect(Math.round(x), y, building.w, 8);
      if (building.checker) {
        const size = 10;
        for (let row = 0; row < Math.floor(building.h / size); row += 1) {
          for (let col = 0; col < Math.floor(building.w / size); col += 1) {
            if ((row + col) % 2 === 0) {
              ctx.fillStyle = row % 2 === 0 ? "#ffd166" : "#ffffff";
              ctx.fillRect(
                Math.round(x + col * size + 4),
                y + 14 + row * size,
                size,
                size,
              );
            }
          }
        }
      } else {
        ctx.fillStyle = "#7b2cbf";
        for (let row = 0; row < 3; row += 1) {
          ctx.fillRect(Math.round(x + 10), y + 16 + row * 18, building.w - 20, 3);
        }
      }
    }

    // Squiggles and bars.
    for (const item of this.scenery.mid) {
      const x = item.x - cameraX * 0.5;
      if (x < -80 || x > VIEW_W + 40) continue;
      ctx.strokeStyle = item.color;
      ctx.fillStyle = item.color;
      if (item.kind === "squiggle") {
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(Math.round(x - 26 * item.scale), 250);
        for (let i = 0; i < 4; i += 1) {
          ctx.lineTo(
            Math.round(x - 26 * item.scale + i * 14 * item.scale + 7 * item.scale),
            250 - (i % 2 === 0 ? 22 : 0),
          );
        }
        ctx.stroke();
      } else {
        ctx.fillRect(
          Math.round(x - 34 * item.scale),
          Math.round(item.y),
          Math.round(68 * item.scale),
          8,
        );
      }
    }
  }

  drawExam(ctx, cameraX, time) {
    const theme = this.theme;

    // Spotlights.
    const glow = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    glow.addColorStop(0, "rgba(255, 209, 102, 0.12)");
    glow.addColorStop(1, "rgba(255, 209, 102, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(90, 0);
    ctx.lineTo(190, 0);
    ctx.lineTo(310, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();

    // Columns.
    for (const column of this.scenery.far) {
      const x = column.x - cameraX * 0.24;
      if (x < -80 || x > VIEW_W + 60) continue;
      const s = column.scale;
      const height = 210 * s;
      const top = 256 - height;
      ctx.fillStyle = "#252a52";
      ctx.fillRect(Math.round(x - 9 * s), Math.round(top), Math.round(18 * s), Math.round(height));
      ctx.fillStyle = "#303664";
      ctx.fillRect(Math.round(x - 4 * s), Math.round(top + 10), Math.round(3 * s), Math.round(height - 20));
      ctx.fillStyle = "#c9a227";
      ctx.fillRect(Math.round(x - 14 * s), Math.round(top - 6), Math.round(28 * s), 6);
      ctx.fillRect(Math.round(x - 12 * s), 250, Math.round(24 * s), 6);
      ctx.fillStyle = "#191d3d";
      ctx.fillRect(Math.round(x - 16 * s), 256 - 2, Math.round(32 * s), 2);
    }

    // Banners.
    for (const banner of this.scenery.mid) {
      const x = banner.x - cameraX * 0.36;
      if (x < -60 || x > VIEW_W + 40) continue;
      ctx.fillStyle = "#3d4172";
      ctx.fillRect(Math.round(x), banner.y, 18, banner.h);
      ctx.fillStyle = "#c9a227";
      ctx.fillRect(Math.round(x + 3), banner.y + 4, 12, 4);
      ctx.beginPath();
      ctx.moveTo(Math.round(x), banner.y + banner.h);
      ctx.lineTo(Math.round(x + 9), banner.y + banner.h + 8);
      ctx.lineTo(Math.round(x + 18), banner.y + banner.h);
      ctx.closePath();
      ctx.fill();
    }

    // Floating exam papers.
    for (const paper of this.scenery.accents) {
      const x = paper.x - cameraX * 0.12 + Math.sin(time * 0.5 + paper.phase) * 6;
      if (x < -30 || x > VIEW_W + 20) continue;
      const y = paper.y + Math.sin(time * 0.7 + paper.phase) * 4;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(Math.sin(paper.phase) * 0.25);
      ctx.fillStyle = "rgba(241, 233, 210, 0.55)";
      ctx.fillRect(-4, -5, 8, 10);
      ctx.fillStyle = "rgba(70, 66, 95, 0.5)";
      ctx.fillRect(-2, -3, 4, 1);
      ctx.fillRect(-2, 0, 5, 1);
      ctx.restore();
    }

    // Gold trim line.
    ctx.fillStyle = "#3a3f73";
    ctx.fillRect(0, 252, VIEW_W, 2);
    ctx.fillStyle = "#c9a227";
    ctx.fillRect(0, 254, VIEW_W, 1);
  }

  drawTiles(ctx, cameraX) {
    const theme = this.theme;
    const startX = Math.max(0, Math.floor(cameraX / TILE) - 1);
    const endX = Math.min(this.width - 1, Math.floor((cameraX + VIEW_W) / TILE) + 1);

    for (let ty = 0; ty < this.height; ty += 1) {
      for (let tx = startX; tx <= endX; tx += 1) {
        const tile = this.rows[ty][tx];
        if (tile === ".") continue;
        const px = tx * TILE - Math.round(cameraX);
        const py = ty * TILE;
        if (tile === "#") this.drawSolidTile(ctx, tx, ty, px, py);
        else if (tile === "=") this.drawPlatformTile(ctx, px, py);
        else if (tile === "^") this.drawSpikeTile(ctx, px, py);
      }
    }

    // A faint horizon shadow where the ground meets the scenery.
    ctx.fillStyle = "rgba(20, 16, 24, 0.08)";
    ctx.fillRect(0, 0, 0, 0);
    void theme;
  }

  drawAmbient(ctx, cameraX, time) {
    const theme = this.theme;
    if (!this.ambient) return;

    ctx.save();
    for (const p of this.ambient) {
      const x = p.x - cameraX;
      if (x < -80 || x > VIEW_W + 80) continue;
      if (p.kind === "firefly") {
        const wobbleX = Math.sin(time * p.speed + p.phase) * 9;
        const wobbleY = Math.cos(time * p.speed * 0.8 + p.phase) * 6;
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(
          time * 2.1 + p.phase * 3,
        ));
        ctx.globalAlpha = 0.25 * pulse;
        ctx.fillStyle = "#ffd37a";
        ctx.fillRect(x + wobbleX - 2, p.y + wobbleY - 2, 5, 5);
        ctx.globalAlpha = 0.9 * pulse;
        ctx.fillStyle = "#ffe9a0";
        ctx.fillRect(x + wobbleX, p.y + wobbleY, p.size, p.size);
      } else if (p.kind === "leaf") {
        const fall = (p.y + time * p.speed) % 280;
        const sway = Math.sin(time * 1.4 + p.phase) * 12;
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = p.color;
        ctx.fillRect(x + sway, fall, 2, 1);
        if (p.phase > 3) ctx.fillRect(x + sway + 1, fall + 1, 1, 1);
      } else if (p.kind === "dust") {
        const drift = Math.sin(time * p.speed + p.phase) * 14;
        const rise = Math.cos(time * p.speed * 0.7 + p.phase) * 10;
        ctx.globalAlpha = 0.28 + 0.3 * (0.5 + 0.5 * Math.sin(
          time * 1.6 + p.phase,
        ));
        ctx.fillStyle = p.color;
        ctx.fillRect(x + drift, p.y + rise, 1, 1);
      } else if (p.kind === "confetti") {
        const drift = Math.sin(time * p.speed + p.phase) * 16;
        const fall = (p.y + time * p.speed * 2) % 260;
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = p.color;
        if (p.phase > 4) {
          ctx.fillRect(x + drift, fall, 3, 2);
        } else {
          ctx.fillRect(x + drift, fall, 2, 2);
        }
      } else if (p.kind === "sparkle") {
        const pulse = Math.max(0, Math.sin(time * 2.5 + p.phase));
        ctx.globalAlpha = 0.4 + pulse * 0.5;
        ctx.fillStyle = "#fff8e4";
        ctx.fillRect(x, p.y + Math.sin(time + p.phase) * 4, 1, 1);
        ctx.fillRect(x - 1, p.y + 1 + Math.sin(time + p.phase) * 4, 3, 1);
      } else if (p.kind === "paper") {
        const drift = Math.sin(time * p.speed + p.phase) * 18;
        const rise = Math.cos(time * p.speed * 0.6 + p.phase) * 8;
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = "#f1e9d2";
        ctx.fillRect(x + drift, p.y + rise, 4, 5);
        ctx.fillStyle = "#6d6a8a";
        ctx.fillRect(x + drift + 1, p.y + rise + 2, 2, 1);
      } else if (p.kind === "steam") {
        const rise = (time * p.speed + p.phase * 24) % 64;
        const drift = Math.sin(time * 0.6 + p.phase) * 6;
        ctx.globalAlpha = Math.max(0, 0.2 - rise / 320);
        ctx.fillStyle = "#f4e6c8";
        ctx.fillRect(x + drift, p.y - rise, 3 + (rise > 20 ? 2 : 0), 2);
      }
    }
    ctx.restore();

    // A few district-specific live details on top of the painted panoramas.
    if (theme.id === "campus") {
      // twinkling string-light bulbs
      ctx.fillStyle = "#ffe9a0";
      for (let i = 0; i < 13; i += 1) {
        const bx = 192 + i * 35 - cameraX;
        if (bx < -10 || bx > VIEW_W + 10) continue;
        const by = 48 + Math.sin((i / 13) * Math.PI) * 26;
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 2.2 + i));
        ctx.globalAlpha = tw;
        ctx.fillRect(Math.round(bx), Math.round(by), 2, 2);
      }
    } else if (theme.id === "bauhaus") {
      // moving crates on the machine-hall conveyor
      for (let i = 0; i < 5; i += 1) {
        const bx = 892 + ((time * 26 + i * 38) % 180) - cameraX;
        if (bx < -20 || bx > VIEW_W + 20) continue;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = i % 2 ? "#8e8a7d" : "#d64045";
        ctx.fillRect(Math.round(bx), 234, 8, 6);
        ctx.fillStyle = "#2f2f37";
        ctx.fillRect(Math.round(bx + 1), 235, 6, 1);
      }
    } else if (theme.id === "exam") {
      // the great clock keeps a live second hand
      const cx = 700 - cameraX;
      const cy = 126;
      if (cx > -60 && cx < VIEW_W + 60) {
        const ang = time * 0.9 - Math.PI / 2;
        for (let i = 4; i < 30; i += 1) {
          const x = Math.round(cx + Math.cos(ang) * i);
          const y = Math.round(cy + Math.sin(ang) * i);
          ctx.fillStyle = i > 24 ? "#8f2f3f" : "#5b4d36";
          ctx.fillRect(x, y, 1, 1);
        }
        ctx.fillStyle = "#c9a227";
        ctx.fillRect(cx - 2, cy - 2, 4, 4);
      }
    } else if (theme.id === "postmodern") {
      // neon ticks around the PLAY ring
      const nx = 1070 - cameraX;
      if (nx > -90 && nx < VIEW_W + 90) {
        for (let i = 0; i < 16; i += 1) {
          const a = (i / 16) * Math.PI * 2 + time * 0.35;
          const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(
            time * 2.2 + i * 1.7,
          ));
          ctx.globalAlpha = pulse;
          ctx.fillStyle = i % 2 ? "#ffd166" : "#ff6b9d";
          ctx.fillRect(
            Math.round(nx + Math.cos(a) * 54),
            Math.round(120 + Math.sin(a) * 54),
            2,
            2,
          );
        }
      }
    }

    // The campus fountain is painted into the panorama; give it live spray.
    if (theme.id === "campus") {
      const fx = 448 - cameraX;
      if (fx > -80 && fx < VIEW_W + 80) {
        ctx.save();
        ctx.fillStyle = "#c9f0e0";
        for (let i = 0; i < 12; i += 1) {
          const t = time * 1.4 + i * 0.7;
          const arc = Math.abs(Math.sin(t));
          const x = fx + Math.sin(t * 0.9) * (8 + i * 2);
          const y = 218 - arc * 22 + Math.cos(t) * 2;
          ctx.globalAlpha = 0.35 + arc * 0.5;
          ctx.fillRect(Math.round(x), Math.round(y), 1, 2);
        }
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  drawSolidTile(ctx, tx, ty, px, py) {
    const theme = this.theme;
    const above = this.tileAt(tx, ty - 1);
    const left = this.tileAt(tx - 1, ty);
    const right = this.tileAt(tx + 1, ty);
    const below = this.tileAt(tx, ty + 1);
    const speck = (tx * 37 + ty * 19 + this.seed) % 7;

    ctx.fillStyle = theme.ground;
    ctx.fillRect(px, py, TILE, TILE);

    // Interior texture. Each district gets a different material language.
    if (theme.id === "workshop") {
      ctx.fillStyle = theme.groundShade;
      ctx.fillRect(px, py + 7, TILE, 1);
      ctx.fillStyle = theme.groundLine;
      ctx.fillRect(px + ((tx * 5) % 12) + 2, py + 2, 1, TILE - 4);
      if (speck === 0) ctx.fillRect(px + 4, py + 10, 5, 1);
      if (speck === 3) ctx.fillRect(px + 9, py + 4, 3, 1);
    } else if (theme.id === "campus") {
      ctx.fillStyle = theme.groundShade;
      ctx.fillRect(px, py + 8, TILE, 1);
      ctx.fillRect(px + 7, py, 1, TILE);
      ctx.fillStyle = theme.groundLine;
      if (speck === 0) {
        ctx.fillRect(px + 3, py + 10, 2, 1);
        ctx.fillRect(px + 5, py + 9, 1, 1);
        ctx.fillRect(px + 6, py + 8, 2, 1);
      }
      if (speck === 4) ctx.fillRect(px + 11, py + 3, 3, 1);
      if (speck === 6) ctx.fillRect(px + 2, py + 2, 1, 3);
    } else if (theme.id === "bauhaus") {
      ctx.fillStyle = theme.groundShade;
      if (speck < 3) ctx.fillRect(px + 2, py + 9, TILE - 4, 1);
      if (speck === 5) ctx.fillRect(px + 5, py + 4, 1, 4);
      ctx.fillStyle = theme.groundLine;
      ctx.fillRect(px + 8, py + 8, 1, 1);
    } else if (theme.id === "postmodern") {
      ctx.fillStyle = theme.groundShade;
      for (let yy = 0; yy < TILE; yy += 8) {
        for (let xx = 0; xx < TILE; xx += 8) {
          if (((xx + yy) / 8 + tx + ty) % 2 === 0) {
            ctx.fillRect(px + xx, py + yy, 4, 4);
          }
        }
      }
      ctx.fillStyle = theme.groundLine;
      ctx.fillRect(px, py + 8, TILE, 1);
      if (speck === 1) ctx.fillRect(px + 10, py + 2, 3, 2);
    } else if (theme.id === "exam") {
      ctx.fillStyle = theme.groundShade;
      ctx.fillRect(px + 8, py, 1, TILE);
      ctx.fillRect(px, py + 8, TILE, 1);
      ctx.fillStyle = theme.groundLine;
      if (speck === 0) {
        ctx.fillRect(px + 3, py + 3, 2, 1);
        ctx.fillRect(px + 5, py + 4, 1, 1);
      }
    }

    // Top surface.
    if (above !== "#") {
      ctx.fillStyle = theme.groundTop;
      ctx.fillRect(px, py, TILE, 5);
      ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
      ctx.fillRect(px, py, TILE, 1);
      ctx.fillStyle = theme.groundLine;
      ctx.fillRect(px, py + 5, TILE, 1);
      if (theme.id === "campus") {
        ctx.fillStyle = theme.deco[1] || "#3fa79b";
        const tuft = (tx * 13 + ty * 7 + this.seed) % 5;
        if (tuft === 0) {
          ctx.fillRect(px + 3, py + 1, 1, 2);
          ctx.fillRect(px + 4, py + 2, 1, 2);
        }
        if (tuft === 2) {
          ctx.fillRect(px + 11, py, 1, 3);
          ctx.fillRect(px + 12, py + 1, 1, 2);
        }
      }
      if (theme.id === "postmodern") {
        ctx.fillStyle = theme.accent;
        if (tx % 3 === 0) ctx.fillRect(px + 4, py + 1, 2, 1);
      }
      if (theme.id === "bauhaus") {
        ctx.fillStyle = theme.deco[(tx + ty) % 4];
        if (tx % 4 === 0) ctx.fillRect(px + 6, py + 1, 4, 1);
      }
    } else {
      if (speck === 0) {
        ctx.fillStyle = theme.groundShade;
        ctx.fillRect(px + 4, py + 5, 3, 2);
      }
      if (speck === 2) {
        ctx.fillStyle = theme.groundShade;
        ctx.fillRect(px + 10, py + 11, 2, 2);
      }
      if (speck === 4) {
        ctx.fillStyle = theme.groundShade;
        ctx.fillRect(px + 6, py + 12, 4, 1);
      }
    }

    if (left !== "#") {
      ctx.fillStyle = theme.groundLine;
      ctx.fillRect(px, py, 1, TILE);
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.fillRect(px + 1, py, 1, TILE);
    }
    if (right !== "#") {
      ctx.fillStyle = theme.groundLine;
      ctx.fillRect(px + TILE - 1, py, 1, TILE);
    }
    if (below !== "#") {
      ctx.fillStyle = theme.groundLine;
      ctx.fillRect(px, py + TILE - 2, TILE, 2);
    }
  }

  drawPlatformTile(ctx, px, py) {
    const theme = this.theme;
    ctx.fillStyle = theme.plank;
    ctx.fillRect(px, py, TILE, 6);
    ctx.fillStyle = theme.plankTop;
    ctx.fillRect(px, py, TILE, 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    ctx.fillRect(px, py, TILE, 1);
    ctx.fillStyle = theme.plankEdge;
    ctx.fillRect(px, py + 5, TILE, 1);
    ctx.fillRect(px + 2, py + 7, 3, 2);
    ctx.fillRect(px + 11, py + 7, 3, 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    ctx.fillRect(px + 7, py + 2, 1, 3);

    if (theme.id === "campus" || theme.id === "exam") {
      ctx.fillStyle = theme.plankEdge;
      ctx.fillRect(px + 4, py + 2, 1, 1);
      ctx.fillRect(px + 12, py + 2, 1, 1);
    } else if (theme.id === "workshop") {
      ctx.fillStyle = "rgba(255, 230, 180, 0.18)";
      ctx.fillRect(px + 3, py + 2, 9, 1);
    } else if (theme.id === "bauhaus") {
      ctx.fillStyle = theme.accent;
      ctx.fillRect(px + 3, py + 2, 2, 2);
      ctx.fillRect(px + 11, py + 2, 2, 2);
    } else if (theme.id === "postmodern") {
      ctx.fillStyle = theme.accent;
      ctx.fillRect(px + 2, py + 2, 2, 1);
      ctx.fillRect(px + 10, py + 3, 4, 1);
    }
  }

  drawSpikeTile(ctx, px, py) {
    const theme = this.theme;
    ctx.fillStyle = theme.spikeDark;
    ctx.fillRect(px, py + 12, TILE, 4);
    ctx.fillStyle = theme.spike;
    for (let i = 0; i < 3; i += 1) {
      const base = px + i * 5.33;
      ctx.beginPath();
      ctx.moveTo(Math.round(base), py + 14);
      ctx.lineTo(Math.round(base + 2.66), py + 3);
      ctx.lineTo(Math.round(base + 5.33), py + 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    for (let i = 0; i < 3; i += 1) {
      ctx.fillRect(Math.round(px + i * 5.33 + 2), py + 6, 1, 5);
    }
  }

  /** Clamp the camera; used by the game loop. */
  clampCamera(x) {
    return clamp(x, 0, Math.max(0, this.pixelWidth - VIEW_W));
  }
}
