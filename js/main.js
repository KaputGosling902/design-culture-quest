// ---------------------------------------------------------------------------
// Boot the game and run the fixed-timestep loop.
// ---------------------------------------------------------------------------

import { FIXED_STEP, MAX_FRAME_DT } from "./config.js";
import { Game } from "./game/game.js";

const canvas = document.getElementById("game");
if (!canvas) {
  throw new Error("Game canvas is missing.");
}

const game = new Game(canvas);
window.designCultureQuest = game;

let lastTime = performance.now();
let accumulator = 0;

function frame(now) {
  const frameDt = Math.min(
    Math.max((now - lastTime) / 1000, 0),
    MAX_FRAME_DT,
  );
  lastTime = now;
  accumulator += frameDt;

  let steps = 0;
  while (accumulator >= FIXED_STEP && steps < 8) {
    game.update(FIXED_STEP);
    accumulator -= FIXED_STEP;
    steps += 1;
  }
  if (steps === 8) accumulator = 0;

  game.render();
  game.input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Browser audio needs a user gesture before it can make sound.
const unlockAudio = () => game.audio.unlock();
window.addEventListener("pointerdown", unlockAudio, { once: true });
window.addEventListener("keydown", unlockAudio, { once: true });

window.addEventListener("error", (event) => {
  console.error("[Design Culture Quest] Uncaught error:", event.error || event.message);
});
