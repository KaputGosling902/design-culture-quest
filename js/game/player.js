// ---------------------------------------------------------------------------
// The player character: movement, collision, health, and animation.
// ---------------------------------------------------------------------------

import { PLAYER } from "../config.js";
import { approach } from "../core/utils.js";
import { drawSprite } from "../core/sprites.js";
import { moveX, moveY } from "./physics.js";

export class Player {
  constructor(audio) {
    this.audio = audio;
    this.w = PLAYER.width;
    this.h = PLAYER.height;
    this.hearts = PLAYER.maxHearts;
    this.animTime = 0;
    this.runTime = 0;
    this.events = { jumped: false, landed: false, hurt: false };
    this.resetAt({ x: 0, y: 0 });
  }

  resetAt(point) {
    this.x = point.x;
    this.y = point.y;
    this.vx = 0;
    this.vy = 0;
    this.prevX = this.x;
    this.prevY = this.y;
    this.facing = 1;
    this.onGround = false;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.dropTimer = 0;
    this.invincible = 0;
    this.animTime = 0;
    this.runTime = 0;
  }

  get centerX() {
    return this.x + this.w / 2;
  }

  get centerY() {
    return this.y + this.h / 2;
  }

  get bottom() {
    return this.y + this.h;
  }

  get bounds() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  update(dt, level, input) {
    this.prevX = this.x;
    this.prevY = this.y;
    this.events.jumped = false;
    this.events.landed = false;
    this.events.hurt = false;
    this.invincible = Math.max(0, this.invincible - dt);
    this.animTime += dt;

    const wasOnGround = this.onGround;
    const left = input.isDown("left");
    const right = input.isDown("right");
    let direction = 0;
    if (left) direction -= 1;
    if (right) direction += 1;
    if (direction !== 0) this.facing = direction;

    const accel = this.onGround ? PLAYER.accel : PLAYER.airAccel;
    if (direction !== 0) {
      this.vx = approach(this.vx, direction * PLAYER.maxSpeed, accel * dt);
    } else {
      const friction = this.onGround ? PLAYER.friction : PLAYER.airFriction;
      this.vx = approach(this.vx, 0, friction * dt);
    }

    // Jump input, buffering, coyote time, and drop-through platforms.
    if (input.consume("jump")) {
      if (input.isDown("down") && this.onGround) {
        this.dropTimer = 0.22;
        this.onGround = false;
        this.y += 1;
      } else {
        this.jumpBuffer = PLAYER.jumpBuffer;
      }
    }
    if (!input.isDown("jump") && this.vy < -PLAYER.jumpCut) {
      this.vy = -PLAYER.jumpCut;
    }

    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    this.dropTimer = Math.max(0, this.dropTimer - dt);
    if (this.onGround) this.coyote = PLAYER.coyoteTime;
    else this.coyote = Math.max(0, this.coyote - dt);

    if (this.jumpBuffer > 0 && (this.onGround || this.coyote > 0)) {
      this.vy = -PLAYER.jumpSpeed;
      this.onGround = false;
      this.coyote = 0;
      this.jumpBuffer = 0;
      this.events.jumped = true;
      this.audio.play("jump");
    }

    this.vy = Math.min(this.vy + PLAYER.gravity * dt, PLAYER.maxFall);

    moveX(level, this, this.vx * dt);
    const vertical = moveY(level, this, this.vy * dt, {
      dropThrough: this.dropTimer > 0,
    });

    if (vertical.hitCeiling) this.vy = 0;

    if (vertical.landed) {
      if (!wasOnGround && this.vy >= 0) {
        this.events.landed = true;
        this.audio.play("land");
      }
      this.onGround = true;
      this.vy = 0;
    } else {
      this.onGround = false;
    }

    // Keep the player inside the horizontal bounds of the map.
    if (this.x < 0) {
      this.x = 0;
      this.vx = 0;
    }
    if (this.x + this.w > level.pixelWidth) {
      this.x = level.pixelWidth - this.w;
      this.vx = 0;
    }

    if (this.onGround && Math.abs(this.vx) > 8) {
      this.runTime += dt * Math.min(2.4, Math.abs(this.vx) / 60);
    } else if (this.onGround) {
      this.runTime = 0;
    }
  }

  hurt(sourceX) {
    if (this.invincible > 0) return false;
    this.hearts = Math.max(0, this.hearts - 1);
    this.invincible = PLAYER.invincibleTime;
    const pushDirection = this.centerX < sourceX ? -1 : 1;
    this.vx = Math.abs(this.centerX - sourceX) < 4 ? 0 : pushDirection * PLAYER.hurtKnockback;
    this.vy = -PLAYER.hurtBounce;
    this.onGround = false;
    this.events.hurt = true;
    return true;
  }

  revive(point) {
    this.resetAt(point);
    this.hearts = PLAYER.maxHearts;
    this.invincible = 1.4;
  }

  getSpriteName() {
    if (!this.onGround) {
      return this.vy < 0 ? "player-rise" : "player-fall";
    }
    if (Math.abs(this.vx) > 8) return "player-run";
    return "player-idle";
  }

  draw(ctx, cameraX) {
    // The art is 24x32 with the feet on the last row; the collision box is
    // 10x16, so centre the sprite on the body and stand it on the ground.
    const drawX = Math.round(this.x - cameraX - 7);
    const drawY = Math.round(this.y + this.h - 32);

    // Shadow.
    ctx.save();
    ctx.globalAlpha = this.onGround ? 0.22 : 0.12;
    ctx.fillStyle = "#101018";
    ctx.beginPath();
    ctx.ellipse(
      Math.round(this.centerX - cameraX),
      Math.round(this.y + this.h - 1),
      this.onGround ? 7 : 4,
      2.5,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();

    // Blink while invincible.
    if (this.invincible > 0 && Math.floor(this.invincible * 22) % 2 === 0) {
      return;
    }

    drawSprite(ctx, this.getSpriteName(), drawX, drawY, {
      flip: this.facing < 0,
    });
  }
}
