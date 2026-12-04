// ---------------------------------------------------------------------------
// Level map builder
// ---------------------------------------------------------------------------
// Maps are 18 rows tall (one screen). Instead of hand-counting ASCII columns,
// levels describe their layout with simple rectangles:
//
//   ground:    [[xStart, xEnd], ...]  inclusive columns filled with solid dirt
//   boxes:     [{ x, y, w, h }]      solid rectangular blocks
//   platforms: [{ x, y, w }]         one-way wooden platforms
//   spikes:    [{ x, y = 15, w }]    hazards sitting on top of the ground
//
// Legend: "#" solid, "=" one-way platform, "^" spikes, "." empty.
// ---------------------------------------------------------------------------

import { MAP_ROWS } from "../config.js";

export function buildMap({
  width,
  height = MAP_ROWS,
  ground = [[0, width - 1]],
  groundRows = [height - 2, height - 1],
  boxes = [],
  platforms = [],
  spikes = [],
}) {
  if (!Number.isFinite(width) || width < 1) {
    throw new Error("buildMap: width must be a positive number");
  }

  const grid = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => "."),
  );

  const fill = (x, y, w, h, char) => {
    for (let row = y; row < y + h; row += 1) {
      if (row < 0 || row >= height) continue;
      for (let col = x; col < x + w; col += 1) {
        if (col < 0 || col >= width) continue;
        grid[row][col] = char;
      }
    }
  };

  for (const [start, end] of ground) {
    for (const row of groundRows) {
      for (let x = Math.max(0, start); x <= Math.min(width - 1, end); x += 1) {
        grid[row][x] = "#";
      }
    }
  }

  for (const box of boxes) {
    fill(box.x, box.y, box.w, box.h, "#");
  }

  for (const platform of platforms) {
    fill(platform.x, platform.y, platform.w, 1, "=");
  }

  for (const spike of spikes) {
    fill(spike.x, spike.y ?? 15, spike.w, 1, "^");
  }

  return grid.map((row) => row.join(""));
}
