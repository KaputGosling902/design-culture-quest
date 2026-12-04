// ---------------------------------------------------------------------------
// Shared tile collision helpers for the player and enemies.
// ---------------------------------------------------------------------------

import { TILE } from "../config.js";

/**
 * Move a body horizontally and resolve solid tile collisions.
 * body: { x, y, w, h, vx }
 * Returns true when it bumped into a wall.
 */
export function moveX(level, body, dx) {
  body.x += dx;
  if (dx === 0) return false;
  const solids = level.solidTilesOverlapping(body);
  if (solids.length === 0) return false;

  if (dx > 0) {
    body.x = Math.min(...solids.map((tile) => tile.px)) - body.w;
  } else {
    body.x = Math.max(...solids.map((tile) => tile.px + TILE));
  }
  body.vx = 0;
  return true;
}

/**
 * Move a body vertically, resolving solid tiles and one-way platforms.
 * body: { x, y, w, h, vy }
 * Returns { landed, hitCeiling, platformTop }.
 */
export function moveY(level, body, dy, { dropThrough = false } = {}) {
  const prevBottom = body.y + body.h;
  body.y += dy;

  let landed = false;
  let hitCeiling = false;
  const solids = level.solidTilesOverlapping(body);

  if (solids.length > 0) {
    if (dy > 0) {
      body.y = Math.min(...solids.map((tile) => tile.py)) - body.h;
      landed = true;
    } else if (dy < 0) {
      body.y = Math.max(...solids.map((tile) => tile.py + TILE));
      hitCeiling = true;
    }
    body.vy = 0;
  }

  if (!landed && dy >= 0 && !dropThrough) {
    const top = level.platformLandingTop(body, prevBottom);
    if (top !== null) {
      body.y = top - body.h;
      body.vy = 0;
      landed = true;
    }
  }

  return { landed, hitCeiling, platformTop: landed ? body.y + body.h : null };
}

/** True when there is solid ground or a platform directly under a body. */
export function isStanding(level, body) {
  const probe = {
    x: body.x,
    y: body.y + 1,
    w: body.w,
    h: body.h,
  };
  if (level.solidTilesOverlapping(probe).length > 0) return true;
  const bottom = body.y + body.h;
  return level.platformLandingTop(probe, bottom - 1) !== null;
}

/** True when the tile just ahead of a body's feet is missing (a ledge). */
export function isLedgeAhead(level, body, direction) {
  const probeX = direction > 0 ? body.x + body.w + 1 : body.x - 2;
  const probeY = body.y + body.h + 2;
  const tile = level.tileAt(Math.floor(probeX / TILE), Math.floor(probeY / TILE));
  return tile === "." || tile === "^";
}
