// ---------------------------------------------------------------------------
// Game controller: state machine, level lifecycle, progression, rendering.
// ---------------------------------------------------------------------------

import { VIEW_H, VIEW_W, PLAYER } from "../config.js";
import { LEVELS, QUESTIONS, getLevel, getLevelIndex, getLevelQuestionIds, getLevelStats, getNextLevel, getNote, getQuestion, getTotals, validateContent } from "../data/index.js";
import { AudioBus } from "../core/audio.js";
import { Input } from "../core/input.js";
import { drawSprite } from "../core/sprites.js";
import { clamp, rectsOverlap } from "../core/utils.js";
import { Camera } from "./camera.js";
import { createEntities } from "./entities.js";
import { Level } from "./level.js";
import { Player } from "./player.js";
import { SaveStore } from "./save.js";
import { UI } from "./ui.js";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;

    validateContent({ log: true });

    this.ui = new UI();
    this.audio = new AudioBus();
    this.save = new SaveStore();
    this.input = new Input(window);

    this.audio.setMuted(Boolean(this.save.data.settings.muted));
    this.ui.setGame(this);

    this.state = "title";
    this.level = null;
    this.levelIndex = -1;
    this.player = null;
    this.entities = [];
    this.camera = null;
    this.levelTime = 0;
    this.time = 0;
    this.deaths = 0;
    this.hurtFlash = 0;
    this.particles = [];
    this.interacting = false;
    this.pendingNextLevelId = null;
    this.gateAnnounced = false;
    this.activeCheckpoint = null;

    this.ui.showTitle();
    this.bindEnvironment();
  }

  bindEnvironment() {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.state === "playing") {
        this.pauseGame();
      }
    });
  }

  // -------------------------------------------------------------------------
  // Navigation
  // -------------------------------------------------------------------------

  startFromTitle() {
    this.state = "map";
    this.level = null;
    this.entities = [];
    this.player = null;
    this.camera = null;
    this.ui.showMap();
  }

  openTitle() {
    this.state = "title";
    this.level = null;
    this.entities = [];
    this.player = null;
    this.camera = null;
    this.input.clear();
    this.ui.showTitle();
  }

  openMap() {
    this.state = "map";
    this.level = null;
    this.entities = [];
    this.player = null;
    this.camera = null;
    this.particles = [];
    this.input.clear();
    this.ui.showMap();
  }

  openStudyHall() {
    if (this.state !== "map") return;
    this.state = "study";
    this.input.clear();
    this.ui.showStudy();
    this.audio.play("select");
  }

  closeStudyHall() {
    if (this.state !== "study") return;
    this.openMap();
  }

  async openStudyQuestion(questionId) {
    if (this.state !== "study") return;
    const question = getQuestion(questionId);
    const review = this.save.isQuestionCorrect(questionId);
    const result = await this.ui.openQuiz(question, { review });
    if (result.attempts > 0) {
      this.save.recordQuizResult(questionId, {
        attempts: result.attempts,
        correct: result.correct,
      });
    }
    this.ui.rebuildStudyHall();
    if (result.correct) {
      this.ui.toast({
        title: "Question mastered",
        text: "The explanation is saved in the Quiz Log in your journal.",
        type: "note",
        duration: 2800,
      });
    }
  }

  pauseGame() {
    if (this.state !== "playing") return;
    this.state = "paused";
    this.ui.hideInteractHint();
    this.ui.hideLevelBanner();
    this.ui.showPause(this.level);
    this.audio.play("select");
  }

  resume() {
    if (this.state !== "paused") return;
    this.state = "playing";
    this.ui.hideScreens();
    this.ui.showHud(this.level, this.levelIndex);
    this.audio.play("select");
  }

  // -------------------------------------------------------------------------
  // Level lifecycle
  // -------------------------------------------------------------------------

  startLevel(levelId) {
    const definition = getLevel(levelId);
    if (!definition) {
      console.error(`[game] Unknown level "${levelId}"`);
      return;
    }
    if (!this.save.isLevelUnlocked(levelId)) {
      this.ui.toast({
        title: "District locked",
        text: "Clear the previous district to unlock this one.",
        type: "error",
      });
      return;
    }

    try {
      this.level = new Level(definition);
      this.levelIndex = getLevelIndex(levelId);
      this.player = new Player(this.audio);
      this.entities = createEntities(this.level, this.save);
      this.camera = new Camera(this.level);
      this.player.resetAt(this.level.spawnPoint);
      this.player.hearts = PLAYER.maxHearts;
      this.camera.snapTo(this.player.centerX);

      this.state = "playing";
      this.levelTime = 0;
      this.time = 0;
      this.deaths = 0;
      this.hurtFlash = 0;
      this.particles = [];
      this.interacting = false;
      this.activeCheckpoint = null;
      this.gateAnnounced = false;
      this.pendingNextLevelId = null;
      this.input.clear();

      this.ui.hideScreens();
      this.ui.hideInteractHint();
      this.ui.showHud(this.level, this.levelIndex);
      this.ui.showLevelBanner(this.level, this.levelIndex);
      this.updateHud(true);
      this.audio.unlock();
      this.audio.play("select");
    } catch (error) {
      console.error("[game] Could not start level.", error);
      this.level = null;
      this.player = null;
      this.entities = [];
      this.camera = null;
      this.ui.toast({
        title: "Level error",
        text: "This district could not load. Check the browser console for details.",
        type: "error",
        duration: 6000,
      });
      this.state = "map";
      this.ui.hideHud();
      this.ui.hideInteractHint();
      this.ui.showMap();
    }
  }

  restartLevel() {
    if (!this.level) return;
    this.audio.play("select");
    this.startLevel(this.level.id);
  }

  startNextLevel() {
    if (this.pendingNextLevelId) {
      const id = this.pendingNextLevelId;
      this.pendingNextLevelId = null;
      this.startLevel(id);
    } else {
      this.openMap();
    }
  }

  resetProgress() {
    this.save.reset();
    this.audio.setMuted(Boolean(this.save.data.settings.muted));
    this.ui.updateMuteLabel();
    this.state = "map";
    this.ui.showMap();
  }

  toggleMute() {
    const muted = !this.audio.muted;
    this.audio.setMuted(muted);
    this.save.setMuted(muted);
    if (!muted) {
      this.audio.unlock();
      this.audio.play("select");
    }
    this.ui.updateMuteLabel();
  }

  // -------------------------------------------------------------------------
  // Main update
  // -------------------------------------------------------------------------

  update(dt) {
    if (this.input.consume("mute")) {
      if (this.state !== "quiz" && this.state !== "dialogue") this.toggleMute();
    }

    if (this.state === "paused") {
      if (
        this.input.consume("pause") &&
        this.ui.currentScreen === "pause"
      ) {
        this.resume();
      }
      return;
    }

    if (this.state !== "playing") return;

    if (this.input.consume("pause")) {
      this.pauseGame();
      return;
    }

    this.time += dt;
    this.levelTime += dt;
    this.hurtFlash = Math.max(0, this.hurtFlash - dt);

    this.player.update(dt, this.level, this.input);
    this.handlePlayerEvents();
    this.updateParticles(dt);

    for (const entity of this.entities) {
      entity.update(dt, this, this.time);
    }
    this.entities = this.entities.filter((entity) => !entity.remove);

    this.handleCheckpointAndHazards();
    this.handleEnemies();
    this.handleFall();
    this.handleInteraction();

    this.camera.update(this.player.centerX, this.player.vx, dt);
    this.updateHud();

    if (this.state !== "playing") return;
  }

  handlePlayerEvents() {
    if (this.player.events.jumped) {
      this.spawnParticles(this.player.centerX, this.player.bottom - 1, {
        count: 5,
        color: this.level.theme.groundTop,
        speed: 35,
        life: 0.32,
        gravity: 220,
        size: 2,
      });
    }
    if (this.player.events.landed) {
      this.spawnParticles(this.player.centerX, this.player.bottom - 1, {
        count: 6,
        color: this.level.theme.groundTop,
        speed: 28,
        life: 0.3,
        gravity: 160,
        size: 2,
      });
    }
  }

  handleCheckpointAndHazards() {
    if (this.level.overlapsHazard(this.player.bounds)) {
      this.damagePlayer(this.player.centerX);
    }
  }

  handleEnemies() {
    for (const enemy of this.entities) {
      if (enemy.kind !== "enemy" || !enemy.alive) continue;
      if (!rectsOverlap(this.player.bounds, enemy.bounds)) continue;

      const playerPrevBottom = this.player.prevY + this.player.h;
      const stomping =
        this.player.vy > 40 && playerPrevBottom <= enemy.y + 9;

      if (stomping) {
        enemy.stomp();
        this.player.vy = -PLAYER.stompBounce;
        this.player.onGround = false;
        this.audio.play("stomp");
        this.spawnParticles(enemy.centerX, enemy.centerY, {
          count: 8,
          color: enemy.variant === "rust" ? "#ff8b7a" : "#c3a2ff",
          speed: 75,
          life: 0.42,
          gravity: 330,
          size: 2,
        });
      } else if (this.player.invincible <= 0) {
        this.damagePlayer(enemy.centerX);
        if (this.state !== "playing") return;
      }
    }
  }

  handleFall() {
    if (this.player.y > this.level.pixelHeight + 48) {
      this.respawnPlayer(true);
    }
  }

  damagePlayer(sourceX) {
    if (this.state !== "playing") return;
    const hurt = this.player.hurt(sourceX);
    if (!hurt) return;

    this.audio.play("hurt");
    this.hurtFlash = 0.22;
    this.spawnParticles(this.player.centerX, this.player.centerY, {
      count: 7,
      color: "#ff8b9a",
      speed: 80,
      life: 0.4,
      gravity: 260,
      size: 2,
    });
    this.updateHud();

    if (this.player.hearts <= 0) {
      this.respawnPlayer(false);
    }
  }

  respawnPlayer(fell) {
    if (!this.level || !this.player) return;
    this.deaths += 1;
    this.save.addDeath();
    const point = this.activeCheckpoint
      ? this.activeCheckpoint.getRespawnPoint()
      : this.level.spawnPoint;
    this.player.revive(point);
    this.camera.snapTo(this.player.centerX);
    this.hurtFlash = 0.28;
    this.audio.play("hurt");
    this.ui.toast({
      title: fell ? "Mind the gap" : "Back to the lamp",
      text: fell
        ? "You fell out of the district. The last checkpoint put you back on solid ground."
        : "Your hearts ran out. The last checkpoint put you back on your feet.",
      type: "error",
      duration: 3800,
    });
    this.updateHud(true);
  }

  handleInteraction() {
    if (this.interacting) return;
    const target = this.findInteractable();
    if (!target) return;
    if (!this.input.consume("interact")) return;
    this.tryInteract(target);
  }

  findInteractable() {
    if (!this.player) return null;
    let best = null;
    let bestScore = Infinity;
    for (const entity of this.entities) {
      if (!entity.interactive || entity.remove) continue;
      const horizontal = Math.abs(entity.centerX - this.player.centerX);
      const reach = entity.w / 2 + 20;
      if (horizontal > reach) continue;
      const vertical = Math.abs(entity.centerY - this.player.centerY);
      if (vertical > entity.h / 2 + 24) continue;
      const score = horizontal + vertical * 0.35;
      if (score < bestScore) {
        bestScore = score;
        best = entity;
      }
    }
    return best;
  }

  getPromptLabel(target) {
    if (!target) return null;
    if (target.kind === "npc") return "Talk";
    if (target.kind === "quiz") {
      return this.save.isQuestionCorrect(target.questionId) ? "Review" : "Study";
    }
    if (target.kind === "exit") {
      return this.isExitUnlocked() ? "Enter" : "Locked";
    }
    return "Interact";
  }

  async tryInteract(target) {
    if (this.interacting || this.state !== "playing" || !this.level) return;
    this.interacting = true;
    this.ui.hideInteractHint();
    this.ui.hideLevelBanner();
    this.player.vx = 0;

    try {
      if (target.kind === "npc") {
        this.state = "dialogue";
        await this.ui.dialogue({
          speaker: target.name,
          sprite: target.sprite,
          lines: target.lines,
        });
      } else if (target.kind === "quiz") {
        this.state = "quiz";
        const question = getQuestion(target.questionId);
        const review = this.save.isQuestionCorrect(target.questionId);
        const result = await this.ui.openQuiz(question, { review });
        if (result.attempts > 0) {
          this.save.recordQuizResult(target.questionId, {
            attempts: result.attempts,
            correct: result.correct,
          });
        }
        if (result.correct) {
          this.updateHud(true);
          this.ui.toast({
            title: "Study terminal cleared",
            text: question.topic
              ? `${question.topic} — the explanation is saved in your Quiz Log.`
              : "The explanation is saved in your Quiz Log.",
            type: "note",
            duration: 3600,
          });
          if (this.isExitUnlocked() && !this.gateAnnounced) {
            this.gateAnnounced = true;
            this.audio.play("door");
            this.ui.toast({
              title: "Gate unlocked",
              text: "Every terminal in this district is cleared. Head for the exit.",
              type: "note",
              duration: 4200,
            });
          }
        }
      } else if (target.kind === "exit") {
        if (this.isExitUnlocked()) {
          this.completeLevel();
          return;
        }
        const { done, total } = this.getGateProgress();
        this.state = "dialogue";
        await this.ui.dialogue({
          speaker: target.label || "The Gate",
          sprite: "terminal",
          lines: [
            `This gate is sealed. ${done}/${total} study terminals in this district are cleared.`,
            "Find the glowing terminals and answer each question. The gate opens when every one is cleared.",
          ],
        });
      }
    } catch (error) {
      console.error("[game] Interaction failed.", error);
    } finally {
      if (this.state === "dialogue" || this.state === "quiz") {
        this.state = "playing";
      }
      this.interacting = false;
      if (this.state === "playing") this.updateHud(true);
    }
  }

  collectNote(note) {
    if (!note || note.collected) return;
    note.collected = true;
    const isNew = this.save.collectNote(note.noteId);
    if (!isNew) return;

    const data = getNote(note.noteId);
    this.audio.play("collect");
    this.ui.toast({
      title: `Field note: ${data.title}`,
      text: data.text,
      type: "note",
      duration: 6500,
    });
    this.spawnParticles(note.centerX, note.centerY, {
      count: 10,
      color: "#ffe58a",
      speed: 60,
      life: 0.5,
      gravity: 60,
      size: 2,
    });
    this.updateHud(true);

    const stats = getLevelStats(this.level);
    const found = stats.noteIds.filter((id) => this.save.hasNote(id)).length;
    if (found === stats.notesTotal && stats.notesTotal > 0) {
      this.ui.toast({
        title: "District archive complete",
        text: `All ${stats.notesTotal} field notes in this district are in your journal.`,
        type: "note",
        duration: 4000,
      });
    }
  }

  activateCheckpoint(checkpoint) {
    if (!checkpoint || checkpoint.active) return;
    checkpoint.active = true;
    this.activeCheckpoint = checkpoint;
    this.audio.play("checkpoint");
    this.spawnParticles(checkpoint.centerX, checkpoint.y + 8, {
      count: 8,
      color: "#ffe58a",
      speed: 45,
      life: 0.6,
      gravity: -20,
      size: 2,
    });
    this.ui.toast({
      title: "Checkpoint lit",
      text: "Fall or run out of hearts and you will return to this lamp.",
      duration: 3200,
    });
  }

  isExitUnlocked() {
    if (!this.level) return false;
    const ids = getLevelQuestionIds(this.level);
    return ids.every((id) => this.save.isQuestionCorrect(id));
  }

  getGateProgress() {
    if (!this.level) return { done: 0, total: 0 };
    const ids = getLevelQuestionIds(this.level);
    const done = ids.filter((id) => this.save.isQuestionCorrect(id)).length;
    return { done, total: ids.length };
  }

  completeLevel() {
    if (!this.level || this.state !== "playing") return;
    const stats = getLevelStats(this.level);
    const notesFound = stats.noteIds.filter((id) =>
      this.save.hasNote(id),
    ).length;
    const quizMastered = stats.questionIds.filter((id) =>
      this.save.isQuestionCorrect(id),
    ).length;
    const nextLevel = getNextLevel(this.level.id);
    const isFinal = !nextLevel;

    this.save.completeLevel(this.level.id, nextLevel?.id, {
      notesFound,
      notesTotal: stats.notesTotal,
      quizMastered,
      quizTotal: stats.quizTotal,
      deaths: this.deaths,
      timeSeconds: Math.max(1, Math.floor(this.levelTime)),
    });

    this.pendingNextLevelId = nextLevel?.id || null;
    this.state = "levelcomplete";
    this.audio.play("complete");
    this.ui.hideInteractHint();
    this.ui.hideLevelBanner();
    this.updateHud(true);

    const totals = getTotals();
    const allQuestionIds = new Set(Object.keys(QUESTIONS));
    const mastered = [...allQuestionIds].filter((id) =>
      this.save.isQuestionCorrect(id),
    ).length;

    this.ui.showComplete({
      level: this.level,
      levelIndex: this.levelIndex,
      nextLevel,
      isFinal,
      notesFound,
      notesTotal: stats.notesTotal,
      quizMastered,
      quizTotal: stats.quizTotal,
      timeSeconds: Math.max(1, Math.floor(this.levelTime)),
      deaths: this.deaths,
      totals: {
        notes: this.save.data.notes.length,
        notesTotal: totals.notes,
        questions: mastered,
        questionsTotal: allQuestionIds.size,
        levelsComplete: this.save.completedLevelCount,
        levelsTotal: LEVELS.length,
      },
    });
  }

  // -------------------------------------------------------------------------
  // HUD / particles
  // -------------------------------------------------------------------------

  updateHud(force = false) {
    if (!this.level || !this.player) return;
    const stats = getLevelStats(this.level);
    const notes = stats.noteIds.filter((id) => this.save.hasNote(id)).length;
    const gates = stats.questionIds.filter((id) =>
      this.save.isQuestionCorrect(id),
    ).length;
    this.ui.updateHud({
      hearts: this.player.hearts,
      notes,
      notesTotal: stats.notesTotal,
      gates,
      gatesTotal: stats.quizTotal,
    });
    void force;
  }

  spawnParticles(x, y, options = {}) {
    const {
      count = 5,
      color = "#ffffff",
      speed = 50,
      life = 0.4,
      gravity = 200,
      size = 2,
    } = options;
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = speed * (0.35 + Math.random() * 0.8);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - speed * 0.35,
        life: life * (0.7 + Math.random() * 0.6),
        maxLife: life,
        gravity,
        color,
        size,
      });
    }
    if (this.particles.length > 180) {
      this.particles.splice(0, this.particles.length - 180);
    }
  }

  updateParticles(dt) {
    for (const particle of this.particles) {
      particle.life -= dt;
      particle.vy += particle.gravity * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
    }
    this.particles = this.particles.filter((particle) => particle.life > 0);
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    if (
      !this.level ||
      !this.player ||
      !["playing", "paused", "dialogue", "quiz", "levelcomplete"].includes(
        this.state,
      )
    ) {
      ctx.fillStyle = "#0d1020";
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      return;
    }

    const cameraX = Math.round(this.camera.x);
    this.level.draw(ctx, cameraX, this.time);

    const drawables = this.entities
      .filter((entity) => !entity.remove)
      .map((entity) => ({
        bottom: entity.y + entity.h,
        draw: () => entity.draw(ctx, cameraX, this.time, this),
      }));
    drawables.push({
      bottom: this.player.y + this.player.h,
      draw: () => this.player.draw(ctx, cameraX),
    });
    drawables.sort((a, b) => a.bottom - b.bottom);
    for (const drawable of drawables) drawable.draw();

    // Interaction exclamation above the nearest target.
    const target = this.findInteractable();
    if (target && this.state === "playing") {
      const bob = Math.sin(this.time * 4) * 1.5;
      drawSprite(
        ctx,
        "exclaim",
        Math.round(target.centerX - cameraX - 4),
        Math.round(target.y - 13 + bob),
      );
    }

    // Particles.
    for (const particle of this.particles) {
      ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.fillStyle = particle.color;
      ctx.fillRect(
        Math.round(particle.x - cameraX),
        Math.round(particle.y),
        particle.size,
        particle.size,
      );
    }
    ctx.globalAlpha = 1;

    // Hurt flash.
    if (this.hurtFlash > 0) {
      ctx.fillStyle = `rgba(255, 60, 80, ${Math.min(0.34, this.hurtFlash)})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    // Interaction hint in the DOM.
    if (this.state === "playing") {
      const label = this.getPromptLabel(target);
      if (label) this.ui.showInteractHint(label);
      else this.ui.hideInteractHint();
    } else {
      this.ui.hideInteractHint();
    }
  }
}
