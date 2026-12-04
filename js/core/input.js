// ---------------------------------------------------------------------------
// Keyboard + virtual (touch) input. The rest of the game only ever asks for
// abstract actions such as "left", "jump" or "interact".
// ---------------------------------------------------------------------------

const KEY_BINDINGS = {
  ArrowLeft: ["left"],
  KeyA: ["left"],
  ArrowRight: ["right"],
  KeyD: ["right"],
  ArrowUp: ["up", "interact"],
  KeyW: ["up", "interact"],
  ArrowDown: ["down"],
  KeyS: ["down"],
  Space: ["jump"],
  KeyZ: ["jump"],
  KeyE: ["interact"],
  Enter: ["confirm"],
  Escape: ["pause"],
  KeyP: ["pause"],
  KeyM: ["mute"],
};

const PREVENT_DEFAULT = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Space",
]);

const GAME_ACTIONS = [
  "left",
  "right",
  "up",
  "down",
  "jump",
  "interact",
  "confirm",
  "pause",
  "mute",
];

export class Input {
  constructor(target = window) {
    this.target = target;
    this.codesDown = new Set();
    this.virtualCounts = new Map();
    this.downActions = new Set();
    this.justActions = new Set();
    this.enabled = true;

    this.onKeyDown = (event) => {
      if (!this.enabled) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const actions = KEY_BINDINGS[event.code];
      if (!actions) return;
      if (PREVENT_DEFAULT.has(event.code)) event.preventDefault();
      if (event.repeat) return;
      this.codesDown.add(event.code);
      this.refreshActions(actions);
    };

    this.onKeyUp = (event) => {
      if (!KEY_BINDINGS[event.code]) return;
      this.codesDown.delete(event.code);
      this.refreshActions(KEY_BINDINGS[event.code]);
    };

    this.onBlur = () => this.clear();

    this.target.addEventListener("keydown", this.onKeyDown);
    this.target.addEventListener("keyup", this.onKeyUp);
    this.target.addEventListener("blur", this.onBlur);
  }

  /** Recompute whether actions bound to a code should be held down. */
  refreshActions(actions) {
    for (const action of actions) {
      const heldByCode = [...this.codesDown].some((code) =>
        KEY_BINDINGS[code]?.includes(action),
      );
      const heldVirtually = (this.virtualCounts.get(action) || 0) > 0;
      if (heldByCode || heldVirtually) {
        if (!this.downActions.has(action)) {
          this.downActions.add(action);
          this.justActions.add(action);
        }
      } else {
        this.downActions.delete(action);
      }
    }
  }

  /** Called by on-screen buttons for touch input. */
  press(action) {
    const count = this.virtualCounts.get(action) || 0;
    this.virtualCounts.set(action, count + 1);
    if (!this.downActions.has(action)) {
      this.downActions.add(action);
      this.justActions.add(action);
    }
  }

  release(action) {
    const count = this.virtualCounts.get(action) || 0;
    if (count <= 1) {
      this.virtualCounts.delete(action);
      // A physical key may still be holding the same action down.
      this.refreshActions([action]);
    } else {
      this.virtualCounts.set(action, count - 1);
    }
  }

  isDown(action) {
    return this.downActions.has(action);
  }

  /** Returns true once per press, then clears the "just pressed" flag. */
  consume(action) {
    if (!this.justActions.has(action)) return false;
    this.justActions.delete(action);
    return true;
  }

  /** Call at the end of each animation frame. */
  endFrame() {
    this.justActions.clear();
  }

  clear() {
    this.codesDown.clear();
    this.virtualCounts.clear();
    this.downActions.clear();
    this.justActions.clear();
  }

  releaseAllVirtual() {
    for (const action of GAME_ACTIONS) {
      if ((this.virtualCounts.get(action) || 0) > 0) {
        this.virtualCounts.delete(action);
        this.refreshActions([action]);
      }
    }
  }

  destroy() {
    this.target.removeEventListener("keydown", this.onKeyDown);
    this.target.removeEventListener("keyup", this.onKeyUp);
    this.target.removeEventListener("blur", this.onBlur);
  }
}
