import { VIEW_W } from "../config.js";
import { clamp, lerp } from "../core/utils.js";

export class Camera {
  constructor(level) {
    this.level = level;
    this.x = 0;
    this.maxX = Math.max(0, level.pixelWidth - VIEW_W);
  }

  snapTo(targetX) {
    this.x = clamp(targetX - VIEW_W / 2, 0, this.maxX);
  }

  update(targetX, velocityX, dt) {
    const lookAhead = clamp(velocityX * 0.22, -36, 36);
    const desired = clamp(targetX + lookAhead - VIEW_W / 2, 0, this.maxX);
    this.x = lerp(this.x, desired, Math.min(1, dt * 7));
    if (Math.abs(this.x - desired) < 0.4) this.x = desired;
  }
}
