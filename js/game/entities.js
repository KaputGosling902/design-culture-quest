// ---------------------------------------------------------------------------
// World entities: NPCs, field notes, quiz terminals, lamps, doors, enemies.
// ---------------------------------------------------------------------------

import { PLAYER, TILE } from "../config.js";
import { drawSprite } from "../core/sprites.js";
import { rectsOverlap } from "../core/utils.js";
import { isLedgeAhead, moveX, moveY } from "./physics.js";

class Entity {
  constructor(definition, level) {
    this.def = definition;
    this.level = level;
    this.x = 0;
    this.y = 0;
    this.w = TILE;
    this.h = TILE;
    this.interactive = false;
    this.kind = "entity";
    this.remove = false;
  }

  get centerX() {
    return this.x + this.w / 2;
  }

  get centerY() {
    return this.y + this.h / 2;
  }

  get bounds() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  update() {}

  draw() {}

  distanceTo(player) {
    return Math.hypot(this.centerX - player.centerX, this.centerY - player.centerY);
  }
}

export class Npc extends Entity {
  constructor(definition, level) {
    super(definition, level);
    this.kind = "npc";
    this.interactive = true;
    this.sprite = definition.sprite || "npc-teal";
    this.name = definition.name || "Someone";
    this.lines = definition.lines || ["..."];
    this.w = 12;
    this.h = 16;
    this.x = (definition.x + 0.5) * TILE - this.w / 2;
    this.y = (definition.y + 1) * TILE - this.h;
    this.facing = -1;
    this.bobPhase = (definition.x * 1.7) % (Math.PI * 2);
  }

  update(dt, game) {
    const delta = game.player.centerX - this.centerX;
    if (Math.abs(delta) < 110) {
      this.facing = delta < 0 ? -1 : 1;
    }
  }

  draw(ctx, cameraX, time) {
    const bob = Math.sin(time * 2 + this.bobPhase) >= 0 ? 0 : 1;
    drawSprite(
      ctx,
      this.sprite,
      Math.round(this.x - cameraX - 6),
      Math.round(this.y + this.h - 32 + bob),
      { flip: this.facing < 0 },
    );
  }

  getPrompt() {
    return { label: "Talk", action: "talk" };
  }
}

export class FieldNote extends Entity {
  constructor(definition, level, save) {
    super(definition, level);
    this.kind = "note";
    this.noteId = definition.noteId;
    this.w = 12;
    this.h = 12;
    this.x = (definition.x + 0.5) * TILE - this.w / 2;
    this.baseY = (definition.y + 1) * TILE - this.h;
    this.y = this.baseY;
    this.collected = save.hasNote(this.noteId);
    this.phase = (definition.x * 0.9 + definition.y * 1.3) % (Math.PI * 2);
  }

  update(dt, game, time) {
    if (this.collected) return;
    this.y = this.baseY + Math.sin(time * 2.6 + this.phase) * 2;
    if (rectsOverlap(game.player.bounds, this.bounds)) {
      game.collectNote(this);
    }
  }

  draw(ctx, cameraX, time) {
    if (this.collected) return;
    const bob = this.y;
    const cx = this.centerX - cameraX;
    const cy = bob + this.h / 2;

    ctx.save();
    const pulse = 0.6 + Math.sin(time * 3 + this.phase) * 0.2;
    ctx.globalAlpha = 0.16 * pulse;
    ctx.fillStyle = "#fff4c2";
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const themeId = this.level?.theme?.id || "campus";
    drawSprite(
      ctx,
      `note-${themeId}`,
      Math.round(this.x - cameraX),
      Math.round(bob),
    );

    // Sparkle.
    const sparkleAlpha = 0.35 + Math.sin(time * 4 + this.phase) * 0.3;
    ctx.fillStyle = `rgba(255, 244, 194, ${sparkleAlpha})`;
    ctx.fillRect(Math.round(cx + 8), Math.round(cy - 9), 2, 2);
    ctx.fillRect(Math.round(cx - 10), Math.round(cy + 5), 1, 1);
  }
}

export class QuizStation extends Entity {
  constructor(definition, level) {
    super(definition, level);
    this.kind = "quiz";
    this.interactive = true;
    this.questionId = definition.questionId;
    this.w = 16;
    this.h = 16;
    this.x = definition.x * TILE;
    this.y = (definition.y + 1) * TILE - this.h;
    this.phase = (definition.x * 1.3) % (Math.PI * 2);
  }

  isDone(game) {
    return game.save.isQuestionCorrect(this.questionId);
  }

  update() {}

  draw(ctx, cameraX, time, game) {
    const done = this.isDone(game);
    const cx = this.centerX - cameraX;
    const cy = this.centerY;

    if (!done) {
      ctx.save();
      const pulse = 0.55 + Math.sin(time * 2.4 + this.phase) * 0.25;
      ctx.globalAlpha = 0.14 * pulse;
      ctx.fillStyle = "#67e8a5";
      ctx.beginPath();
      ctx.arc(cx, cy - 1, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const themeId = this.level?.theme?.id || "campus";
    drawSprite(
      ctx,
      done ? `terminal-${themeId}-done` : `terminal-${themeId}`,
      Math.round(this.x - cameraX),
      Math.round(this.y + this.h - 24),
    );

    if (done) {
      drawSprite(
        ctx,
        "check",
        Math.round(this.centerX - cameraX - 4),
        Math.round(this.y - 13),
      );
    }
  }

  getPrompt(game) {
    return {
      label: this.isDone(game) ? "Review" : "Study",
      action: "quiz",
    };
  }
}

export class Checkpoint extends Entity {
  constructor(definition, level) {
    super(definition, level);
    this.kind = "checkpoint";
    this.w = 12;
    this.h = 26;
    this.x = (definition.x + 0.5) * TILE - this.w / 2;
    this.y = (definition.y + 1) * TILE - this.h;
    this.active = false;
    this.baseY = this.y;
    this.glow = 0;
  }

  getRespawnPoint() {
    return {
      x: this.centerX - PLAYER.width / 2,
      y: (this.def.y + 1) * TILE - PLAYER.height,
    };
  }

  update(dt, game) {
    this.glow = Math.max(0, this.glow - dt);
    if (!this.active) {
      const trigger = {
        x: this.x - 6,
        y: this.y,
        w: this.w + 12,
        h: this.h,
      };
      if (rectsOverlap(game.player.bounds, trigger)) {
        game.activateCheckpoint(this);
      }
    }
  }

  draw(ctx, cameraX, time) {
    const x = Math.round(this.x - cameraX);
    const base = Math.round(this.baseY + this.h);
    const cx = x + this.w / 2;

    // Post and base.
    ctx.fillStyle = this.level.theme.lampPost;
    ctx.fillRect(Math.round(cx - 2), Math.round(base - 20), 4, 20);
    ctx.fillRect(Math.round(cx - 5), base - 2, 10, 2);
    ctx.fillRect(Math.round(cx - 4), Math.round(base - 24), 8, 3);

    // Lantern.
    const glowAlpha = this.active
      ? 0.55 + Math.sin(time * 3) * 0.12
      : 0.18;
    if (this.active) {
      ctx.save();
      ctx.globalAlpha = glowAlpha * 0.4;
      ctx.fillStyle = this.level.theme.lampOn;
      ctx.beginPath();
      ctx.arc(cx, base - 27, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = this.active
      ? this.level.theme.lampOn
      : this.level.theme.lampOff;
    ctx.fillRect(Math.round(cx - 4), Math.round(base - 31), 8, 7);
    ctx.fillStyle = this.level.theme.lampPost;
    ctx.fillRect(Math.round(cx - 5), Math.round(base - 32), 10, 2);
    ctx.fillRect(Math.round(cx - 5), Math.round(base - 24), 10, 2);
    if (this.active) {
      ctx.fillStyle = "rgba(255, 245, 190, 0.85)";
      ctx.fillRect(Math.round(cx - 2), Math.round(base - 30), 3, 4);
    }
  }
}

export class ExitDoor extends Entity {
  constructor(definition, level) {
    super(definition, level);
    this.kind = "exit";
    this.interactive = true;
    this.label = definition.label || "Exit";
    this.w = 20;
    this.h = 38;
    this.x = definition.x * TILE - 2;
    this.y = (definition.y + 1) * TILE - this.h;
    this.phase = 0;
  }

  isUnlocked(game) {
    return game.isExitUnlocked();
  }

  update(dt, game) {
    this.phase += dt;
  }

  draw(ctx, cameraX, time, game) {
    const themeId = this.level.theme.id;
    const unlocked = this.isUnlocked(game);
    const x = Math.round(this.x - cameraX);
    const y = Math.round(this.y);

    if (unlocked) {
      ctx.save();
      ctx.globalAlpha = 0.25 + Math.sin(time * 3) * 0.08;
      ctx.fillStyle = this.level.theme.lampOn;
      ctx.beginPath();
      ctx.arc(x + this.w / 2, y + this.h / 2, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawSprite(
      ctx,
      `door-${themeId}${unlocked ? "" : "-locked"}`,
      x,
      y,
    );
  }

  getPrompt(game) {
    return {
      label: this.isUnlocked(game) ? "Enter" : "Locked",
      action: "exit",
    };
  }
}

export class Enemy extends Entity {
  constructor(definition, level) {
    super(definition, level);
    this.kind = "enemy";
    this.w = 12;
    this.h = 12;
    this.x = (definition.x + 0.5) * TILE - this.w / 2;
    this.y = (definition.y + 1) * TILE - this.h;
    this.variant = definition.variant === "rust" ? "rust" : "ink";
    this.sprite = this.variant === "rust" ? "enemy-rust" : "enemy-ink";
    this.direction = definition.direction === -1 ? -1 : 1;
    this.speed = 24;
    this.vx = this.speed * this.direction;
    this.vy = 0;
    this.alive = true;
    this.dying = 0;
    this.onGround = false;
    this.phase = (definition.x * 0.8) % (Math.PI * 2);
  }

  stomp() {
    if (!this.alive) return;
    this.alive = false;
    this.dying = 0;
  }

  update(dt, game) {
    if (!this.alive) {
      this.dying += dt;
      if (this.dying > 0.35) this.remove = true;
      return;
    }

    this.vy = Math.min(this.vy + 900 * dt, 420);
    const hitWall = moveX(this.level, this, this.vx * dt);
    if (hitWall) {
      this.direction *= -1;
      this.vx = this.direction * this.speed;
    }

    const vertical = moveY(this.level, this, this.vy * dt);
    this.onGround = vertical.landed;
    if (vertical.landed) this.vy = 0;

    if (this.onGround && isLedgeAhead(this.level, this, this.direction)) {
      this.direction *= -1;
      this.vx = this.direction * this.speed;
    }

    if (this.y > this.level.pixelHeight + 80) {
      this.remove = true;
    }
  }

  draw(ctx, cameraX, time, game) {
    const cx = Math.round(this.centerX - cameraX);
    const bottom = Math.round(this.y + this.h);

    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = "#101018";
    ctx.beginPath();
    ctx.ellipse(cx, bottom - 1, 6, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (!this.alive) {
      if (this.dying > 0.35) return;
      ctx.save();
      ctx.translate(cx, bottom - 1);
      ctx.scale(1, Math.max(0.2, 1 - this.dying * 2.6));
      drawSprite(ctx, this.sprite, -8, -this.h - 4,
        { flip: this.direction < 0 });
      ctx.restore();
      return;
    }

    const wobble = Math.sin(time * 5 + this.phase) >= 0 ? 0 : 1;
    drawSprite(
      ctx,
      this.sprite,
      Math.round(this.x - cameraX - 2),
      Math.round(this.y + this.h - 16 + wobble),
      { flip: this.direction < 0 },
    );
    void game;
  }
}

export function createEntities(level, save) {
  const entities = [];
  for (const definition of level.def.entities) {
    switch (definition.type) {
      case "npc":
        entities.push(new Npc(definition, level));
        break;
      case "note":
        entities.push(new FieldNote(definition, level, save));
        break;
      case "quiz":
        entities.push(new QuizStation(definition, level));
        break;
      case "checkpoint":
        entities.push(new Checkpoint(definition, level));
        break;
      case "exit":
        entities.push(new ExitDoor(definition, level));
        break;
      case "enemy":
        entities.push(new Enemy(definition, level));
        break;
      default:
        console.warn(`[level] Unknown entity type "${definition.type}"`);
        break;
    }
  }
  return entities;
}
