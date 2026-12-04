// ---------------------------------------------------------------------------
// Design Culture Quest — global tuning constants
// ---------------------------------------------------------------------------
// The game renders at a small internal resolution and is scaled up with
// nearest-neighbour filtering, so everything stays crunchy and pixel-like.
// ---------------------------------------------------------------------------

export const TILE = 16;
export const VIEW_W = 512; // 32 tiles
export const VIEW_H = 288; // 18 tiles
export const MAP_ROWS = 18;

export const FIXED_STEP = 1 / 60;
export const MAX_FRAME_DT = 0.1;

export const SAVE_KEY = "dsgn1358.design-culture-quest.v2";

export const PLAYER = {
  width: 10,
  height: 16,
  maxSpeed: 120,
  accel: 950,
  airAccel: 720,
  friction: 1100,
  airFriction: 160,
  gravity: 1150,
  maxFall: 520,
  jumpSpeed: 380,
  jumpCut: 140,
  coyoteTime: 0.1,
  jumpBuffer: 0.12,
  stompBounce: 230,
  hurtBounce: 170,
  hurtKnockback: 150,
  invincibleTime: 1.35,
  maxHearts: 3,
};

export const INTERACT_RANGE = 26;
