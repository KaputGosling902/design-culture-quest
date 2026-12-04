// ---------------------------------------------------------------------------
// DOM UI: title, map, journal, pause, dialogue, quiz, HUD, toasts.
// The Game owns state; the UI renders and reports player choices back.
// ---------------------------------------------------------------------------

import {
  LEVELS,
  QUESTIONS,
  ESSAY_PROMPTS,
  getLevelStats,
  getNote,
  getQuestion,
  getTotals,
} from "../data/index.js";
import { drawPortrait } from "../core/sprites.js";
import { escapeHtml, formatTime } from "../core/utils.js";

const SCREEN_NAMES = ["title", "map", "pause", "journal", "study", "complete"];

// Landmark positions as percentages of the 1024x512 atlas art.
const MAP_POINTS = {
  quad: { x: 15.63, y: 83.98 },
  workshop: { x: 28.32, y: 60.55 },
  bauhaus: { x: 49.80, y: 61.52 },
  postmodern: { x: 69.82, y: 48.83 },
  exam: { x: 85.94, y: 24.41 },
};

function byId(id) {
  const element = document.getElementById(id);
  if (!element) console.warn(`[ui] Missing element #${id}`);
  return element;
}

export class UI {
  constructor() {
    this.game = null;
    this.currentScreen = null;
    this.journalReturn = "map";
    this.journalTab = "notes";
    this.studyTab = "all";
    this.dialogueSession = null;
    this.quizSession = null;
    this.bannerTimer = null;
    this.resetArmed = false;
    this.resetTimer = null;
    this.selectedMapLevelId = null;
    this.lastHud = { hearts: null, notes: null, gates: null };
    this.lastHint = null;

    this.el = {
      viewport: byId("viewport"),
      hud: byId("hud"),
      hudHearts: byId("hud-hearts"),
      hudLevel: byId("hud-level"),
      hudNotes: byId("hud-notes"),
      hudGates: byId("hud-gates"),
      interactHint: byId("interact-hint"),
      interactText: byId("interact-text"),
      screens: Object.fromEntries(
        SCREEN_NAMES.map((name) => [name, byId(`screen-${name}`)]),
      ),
      start: byId("btn-start"),
      titleJournal: byId("btn-title-journal"),
      titleProgress: byId("title-progress"),
      mapBoard: byId("map-board"),
      mapNodes: byId("map-nodes"),
      mapRoute: byId("map-route"),
      mapSelection: byId("map-selection"),
      mapSelectionThumb: byId("map-selection-thumb"),
      mapSelectionKicker: byId("map-selection-kicker"),
      mapSelectionTitle: byId("map-selection-title"),
      mapSelectionSub: byId("map-selection-sub"),
      mapSelectionProgress: byId("map-selection-progress"),
      mapEnter: byId("btn-map-enter"),
      mapSub: byId("map-sub"),
      mapJournal: byId("btn-map-journal"),
      mapStudy: byId("btn-map-study"),
      mapTitle: byId("btn-map-title"),
      reset: byId("btn-reset"),
      hudPause: byId("btn-hud-pause"),
      resume: byId("btn-resume"),
      pauseJournal: byId("btn-pause-journal"),
      pauseRestart: byId("btn-pause-restart"),
      pauseMap: byId("btn-pause-map"),
      pauseMute: byId("btn-pause-mute"),
      pauseLevel: byId("pause-level"),
      pauseSub: byId("pause-sub"),
      studyBack: byId("btn-study-back"),
      studySub: byId("study-sub"),
      studyCount: byId("study-count"),
      studyList: byId("study-list"),
      tabStudyAll: byId("tab-study-all"),
      tabStudyTodo: byId("tab-study-todo"),
      tabStudyEssay: byId("tab-study-essay"),
      journalBack: byId("btn-journal-back"),
      journalSub: byId("journal-sub"),
      journalNotes: byId("journal-notes"),
      journalQuiz: byId("journal-quiz"),
      tabNotes: byId("tab-notes"),
      tabQuiz: byId("tab-quiz"),
      dialogue: byId("dialogue"),
      dialogueSpeaker: byId("dialogue-speaker"),
      dialogueText: byId("dialogue-text"),
      dialoguePortrait: byId("dialogue-portrait"),
      dialogueNext: byId("btn-dialogue-next"),
      quiz: byId("quiz"),
      quizTopic: byId("quiz-topic"),
      quizKicker: byId("quiz-kicker"),
      quizPrompt: byId("quiz-prompt"),
      quizChoices: byId("quiz-choices"),
      quizFeedback: byId("quiz-feedback"),
      quizHint: byId("quiz-hint"),
      quizContinue: byId("btn-quiz-continue"),
      quizClose: byId("btn-quiz-close"),
      toastStack: byId("toast-stack"),
      levelBanner: byId("level-banner"),
      levelBannerKicker: byId("level-banner-kicker"),
      levelBannerTitle: byId("level-banner-title"),
      levelBannerTip: byId("level-banner-tip"),
      completeKicker: byId("complete-kicker"),
      completeTitle: byId("complete-title"),
      completeSub: byId("complete-sub"),
      completeStats: byId("complete-stats"),
      completeFinal: byId("complete-final"),
      completeNext: byId("btn-complete-next"),
      completeMap: byId("btn-complete-map"),
      completeJournal: byId("btn-complete-journal"),
      touchControls: byId("touch-controls"),
    };

    this.bindEvents();
    this.setupTouchControls();
  }

  setGame(game) {
    this.game = game;
    this.updateMuteLabel();
    this.updateTouchVisibility();
  }

  bindEvents() {
    const safe = (element, event, handler) => {
      if (element) element.addEventListener(event, handler);
    };

    safe(this.el.start, "click", () => {
      this.game?.audio.play("select");
      this.game?.startFromTitle();
    });
    safe(this.el.titleJournal, "click", () => this.openJournal("title"));

    safe(this.el.mapJournal, "click", () => this.openJournal("map"));
    safe(this.el.mapStudy, "click", () => this.game?.openStudyHall());
    safe(this.el.mapTitle, "click", () => this.game?.openTitle());
    safe(this.el.mapEnter, "click", () => this.enterSelectedMapLevel());
    safe(this.el.reset, "click", () => this.handleResetClick());
    safe(this.el.studyBack, "click", () => this.game?.closeStudyHall());
    safe(this.el.tabStudyAll, "click", () => this.setStudyTab("all"));
    safe(this.el.tabStudyTodo, "click", () => this.setStudyTab("todo"));
    safe(this.el.tabStudyEssay, "click", () => this.setStudyTab("essay"));

    safe(this.el.hudPause, "click", () => this.game?.pauseGame());

    safe(this.el.resume, "click", () => this.game?.resume());
    safe(this.el.pauseJournal, "click", () => this.openJournal("pause"));
    safe(this.el.pauseRestart, "click", () => this.game?.restartLevel());
    safe(this.el.pauseMap, "click", () => this.game?.openMap());
    safe(this.el.pauseMute, "click", () => {
      this.game?.toggleMute();
      this.updateMuteLabel();
    });

    safe(this.el.journalBack, "click", () => this.closeJournal());
    safe(this.el.tabNotes, "click", () => this.setJournalTab("notes"));
    safe(this.el.tabQuiz, "click", () => this.setJournalTab("quiz"));

    safe(this.el.completeNext, "click", () => this.game?.startNextLevel());
    safe(this.el.completeMap, "click", () => this.game?.openMap());
    safe(this.el.completeJournal, "click", () => this.openJournal("complete"));

    safe(this.el.dialogueNext, "click", (event) => {
      event.stopPropagation();
      this.advanceDialogue();
    });
    safe(this.el.dialogue, "click", (event) => {
      if (event.target.closest("button")) return;
      this.advanceDialogue();
    });

    safe(this.el.quizClose, "click", () => this.closeQuiz());
    safe(this.el.quizContinue, "click", () => this.closeQuiz());

    document.addEventListener("keydown", (event) => {
      if (event.code !== "Escape") return;
      if (this.currentScreen === "journal") {
        event.preventDefault();
        event.stopPropagation();
        this.closeJournal();
      } else if (
        this.currentScreen === "study" &&
        !this.quizSession &&
        this.el.quiz?.classList.contains("hidden")
      ) {
        event.preventDefault();
        event.stopPropagation();
        this.game?.closeStudyHall();
      }
    });
  }

  setupTouchControls() {
    this.touchQuery = window.matchMedia("(pointer: coarse)");
    const buttons = this.el.touchControls
      ? [...this.el.touchControls.querySelectorAll("[data-action]")]
      : [];

    for (const button of buttons) {
      const action = button.dataset.action;
      const press = (event) => {
        event.preventDefault();
        if (button.dataset.pressed === "1") return;
        button.dataset.pressed = "1";
        button.classList.add("is-active");
        this.game?.input.press(action);
      };
      const release = (event) => {
        if (event) event.preventDefault();
        if (button.dataset.pressed !== "1") return;
        button.dataset.pressed = "";
        button.classList.remove("is-active");
        this.game?.input.release(action);
      };
      button.addEventListener("pointerdown", press);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("pointerleave", release);
      button.addEventListener("contextmenu", (event) => event.preventDefault());
    }

    this.onTouchChange = () => this.updateTouchVisibility();
    if (this.touchQuery.addEventListener) {
      this.touchQuery.addEventListener("change", this.onTouchChange);
    }
  }

  updateTouchVisibility() {
    if (!this.el.touchControls) return;
    const show = Boolean(this.touchQuery?.matches);
    this.el.touchControls.classList.toggle("hidden", !show);
    if (show && this.game) {
      this.el.touchControls.classList.toggle("hidden", false);
    }
  }

  // -------------------------------------------------------------------------
  // Screens
  // -------------------------------------------------------------------------

  setScreen(name) {
    this.clearToasts();
    for (const screenName of SCREEN_NAMES) {
      const element = this.el.screens[screenName];
      if (!element) continue;
      const active = screenName === name;
      element.classList.toggle("hidden", !active);
      element.setAttribute("aria-hidden", String(!active));
    }
    this.currentScreen = name || null;
  }

  clearToasts() {
    if (this.el.toastStack) this.el.toastStack.innerHTML = "";
  }

  hideScreens() {
    this.setScreen(null);
  }

  showTitle() {
    this.setScreen("title");
    this.hideHud();
    this.hideInteractHint();
    this.hideLevelBanner();
    if (!this.game) return;
    const save = this.game.save;
    const hasProgress =
      save.completedLevelCount > 0 ||
      save.data.notes.length > 0 ||
      Object.keys(save.data.quiz).length > 0;
    this.el.start.textContent = hasProgress ? "Continue" : "Start Studying";
    const totals = getTotals();
    const mastered = this.countMasteredQuestions();
    if (hasProgress) {
      this.el.titleProgress.textContent = `${save.completedLevelCount}/${LEVELS.length} districts cleared · ${save.data.notes.length}/${totals.notes} notes · ${mastered}/${Object.keys(QUESTIONS).length} questions mastered`;
    } else {
      this.el.titleProgress.textContent =
        "A study guide you can play. Your progress saves in this browser.";
    }
  }

  showMap() {
    this.selectedMapLevelId = null;
    this.rebuildMap();
    this.setScreen("map");
    this.hideHud();
    this.hideInteractHint();
    this.hideLevelBanner();
  }

  showPause(level) {
    if (!this.game) return;
    const stats = getLevelStats(level);
    const notes = stats.noteIds.filter((id) => this.game.save.hasNote(id)).length;
    const gates = stats.questionIds.filter((id) =>
      this.game.save.isQuestionCorrect(id),
    ).length;
    this.el.pauseLevel.textContent = level.title;
    this.el.pauseSub.textContent = `${notes}/${stats.notesTotal} notes · ${gates}/${stats.quizTotal} terminals cleared this district`;
    this.updateMuteLabel();
    this.setScreen("pause");
    this.focusButton(this.el.resume);
  }

  openMapScreen() {
    this.showMap();
  }

  showComplete(result) {
    const {
      level,
      nextLevel,
      isFinal,
      notesFound,
      notesTotal,
      quizMastered,
      quizTotal,
      timeSeconds,
      deaths,
      totals,
    } = result;

    this.el.completeKicker.textContent = isFinal
      ? "Course complete"
      : "District cleared";
    this.el.completeTitle.textContent = isFinal
      ? "You finished Design Culture Quest!"
      : `${level.title} cleared!`;
    this.el.completeSub.textContent = isFinal
      ? "Every district is clear and every study terminal has been mastered."
      : level.subtitle;

    this.el.completeStats.innerHTML = "";
    const stats = [
      ["Time", formatTime(timeSeconds)],
      ["Notes", `${notesFound}/${notesTotal}`],
      ["Terminals", `${quizMastered}/${quizTotal}`],
      ["Respawns", String(deaths)],
    ];
    for (const [label, value] of stats) {
      const box = document.createElement("div");
      box.className = "stat-box";
      const labelEl = document.createElement("span");
      labelEl.className = "stat-label";
      labelEl.textContent = label;
      const valueEl = document.createElement("span");
      valueEl.className = "stat-value";
      valueEl.textContent = value;
      box.append(labelEl, valueEl);
      this.el.completeStats.append(box);
    }

    if (isFinal) {
      this.el.completeFinal.classList.remove("hidden");
      const remaining = Math.max(
        0,
        totals.questionsTotal - totals.questions,
      );
      this.el.completeFinal.innerHTML = `
        <strong>Final study file complete.</strong><br />
        ${totals.notes}/${totals.notesTotal} field notes collected.
        ${totals.questions}/${totals.questionsTotal} questions mastered.
        ${
          remaining > 0
            ? `${remaining} supplemental Study Hall questions are still available for one more review.`
            : "Every supplemental Study Hall question is mastered too."
        }
        Your journal keeps every note and explanation for one more review.
      `;
    } else {
      this.el.completeFinal.classList.add("hidden");
      this.el.completeFinal.innerHTML = "";
    }

    if (nextLevel) {
      this.el.completeNext.classList.remove("hidden");
      this.el.completeNext.textContent = "Next district";
      this.el.completeNext.title = `Continue to ${nextLevel.title}`;
    } else {
      this.el.completeNext.classList.add("hidden");
      this.el.completeNext.textContent = "Next district";
    }

    this.el.completeJournal.classList.toggle("hidden", false);
    this.setScreen("complete");
    this.hideInteractHint();
    this.hideLevelBanner();
    this.focusButton(
      nextLevel ? this.el.completeNext : this.el.completeMap,
    );
  }

  // -------------------------------------------------------------------------
  // Map
  // -------------------------------------------------------------------------

  rebuildMap() {
    if (!this.game) return;
    const save = this.game.save;
    const nodes = this.el.mapNodes;
    if (!nodes) return;
    nodes.innerHTML = "";

    const completed = save.completedLevelCount;
    const firstIncomplete = save.firstIncompleteLevel;
    const firstIncompleteIndex = LEVELS.findIndex(
      (level) => level.id === firstIncomplete?.id,
    );

    LEVELS.forEach((level, index) => {
      const stats = getLevelStats(level);
      const notesFound = stats.noteIds.filter((id) => save.hasNote(id)).length;
      const gatesDone = stats.questionIds.filter((id) =>
        save.isQuestionCorrect(id),
      ).length;
      const unlocked = save.isLevelUnlocked(level.id);
      const complete = save.isLevelComplete(level.id);
      const status = !unlocked ? "Locked" : complete ? "Cleared" : "Open";
      const point = MAP_POINTS[level.id] || { x: 50, y: 50 };

      const node = document.createElement("button");
      node.type = "button";
      node.className = `map-node ${
        !unlocked ? "is-locked" : complete ? "is-cleared" : "is-open"
      }${firstIncomplete?.id === level.id ? " is-next" : ""}`;
      node.dataset.levelId = level.id;
      node.style.setProperty("--x", point.x);
      node.style.setProperty("--y", point.y);
      node.setAttribute("aria-pressed", "false");
      node.setAttribute(
        "aria-label",
        `${level.title}, district ${index + 1}, ${status}`,
      );

      const meta = !unlocked
        ? "Locked"
        : complete
          ? "Cleared"
          : `${notesFound}/${stats.notesTotal} notes`;
      node.innerHTML = `
        <span class="node-pin" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
        <span class="node-plate">
          <span class="node-name">${escapeHtml(level.title)}</span>
          <span class="node-meta">${meta}</span>
        </span>
      `;
      node.addEventListener("click", () => {
        this.game?.audio.play("select");
        this.selectMapDistrict(level.id);
      });
      nodes.append(node);
    });

    // Progress is linear, so map segments tell the story at a glance.
    const paths = this.el.mapRoute
      ? [...this.el.mapRoute.querySelectorAll("path")]
      : [];
    paths.forEach((path, index) => {
      path.classList.remove("is-complete", "is-current", "is-locked");
      const from = LEVELS[index];
      if (!from) return;
      if (save.isLevelComplete(from.id)) {
        path.classList.add("is-complete");
      } else if (index === Math.max(0, firstIncompleteIndex)) {
        path.classList.add("is-current");
      } else {
        path.classList.add("is-locked");
      }
    });

    const totals = getTotals();
    const mastered = this.countMasteredQuestions();
    this.el.mapSub.textContent = `${completed}/${LEVELS.length} districts cleared · ${save.data.notes.length}/${totals.notes} notes · Study Hall has ${mastered}/${Object.keys(QUESTIONS).length} questions mastered. Pick a landmark to inspect it.`;
    const defaultId =
      this.selectedMapLevelId &&
      LEVELS.some((level) => level.id === this.selectedMapLevelId)
        ? this.selectedMapLevelId
        : firstIncomplete?.id || LEVELS[LEVELS.length - 1]?.id || LEVELS[0].id;
    this.selectMapDistrict(defaultId);
    this.resetMapResetButton();
  }

  selectMapDistrict(levelId) {
    if (!this.game) return;
    const level = LEVELS.find((item) => item.id === levelId);
    if (!level) return;
    const index = LEVELS.indexOf(level);
    const save = this.game.save;
    const stats = getLevelStats(level);
    const notesFound = stats.noteIds.filter((id) => save.hasNote(id)).length;
    const gatesDone = stats.questionIds.filter((id) =>
      save.isQuestionCorrect(id),
    ).length;
    const unlocked = save.isLevelUnlocked(level.id);
    const complete = save.isLevelComplete(level.id);
    const record = save.getLevelRecord(level.id);
    const status = !unlocked ? "Locked" : complete ? "Cleared" : "Open";

    this.selectedMapLevelId = level.id;
    for (const node of this.el.mapNodes
      ? this.el.mapNodes.querySelectorAll(".map-node")
      : []) {
      const selected = node.dataset.levelId === level.id;
      node.classList.toggle("is-selected", selected);
      node.setAttribute("aria-pressed", selected ? "true" : "false");
    }

    this.el.mapSelection?.classList.toggle("is-locked", !unlocked);
    if (this.el.mapSelectionThumb) {
      this.el.mapSelectionThumb.style.backgroundImage =
        `url('assets/thumbnails/${level.theme}.png?v=2')`;
    }
    if (this.el.mapSelectionKicker) {
      this.el.mapSelectionKicker.textContent =
        `District ${String(index + 1).padStart(2, "0")} · ${status}`;
    }
    if (this.el.mapSelectionTitle) {
      this.el.mapSelectionTitle.textContent = level.title;
    }
    if (this.el.mapSelectionSub) {
      this.el.mapSelectionSub.textContent = unlocked
        ? level.subtitle
        : "Clear the previous district to unlock this stop on the atlas.";
    }
    if (this.el.mapSelectionProgress) {
      const timeChip =
        record?.bestTimeSeconds != null
          ? `<span class="chip">Best ${formatTime(record.bestTimeSeconds)}</span>`
          : "";
      this.el.mapSelectionProgress.innerHTML = unlocked
        ? `<span class="chip">Notes ${notesFound}/${stats.notesTotal}</span>
           <span class="chip">Gates ${gatesDone}/${stats.quizTotal}</span>
           ${timeChip}`
        : '<span class="chip">Unlocks after previous district</span>';
    }
    if (this.el.mapEnter) {
      this.el.mapEnter.dataset.levelId = level.id;
      this.el.mapEnter.disabled = !unlocked;
      this.el.mapEnter.textContent = !unlocked
        ? "Locked"
        : complete
          ? "Replay district"
          : "Enter district";
      this.el.mapEnter.title = !unlocked
        ? "Clear the previous district first"
        : complete
          ? `Replay ${level.title}`
          : `Enter ${level.title}`;
    }
  }

  enterSelectedMapLevel() {
    if (!this.game) return;
    const levelId =
      this.selectedMapLevelId || this.el.mapEnter?.dataset.levelId || null;
    if (!levelId) return;
    if (!this.game.save.isLevelUnlocked(levelId)) return;
    this.game.audio.play("select");
    this.game.startLevel(levelId);
  }

  countMasteredQuestions() {
    if (!this.game) return 0;
    let count = 0;
    for (const id of Object.keys(QUESTIONS)) {
      if (this.game.save.isQuestionCorrect(id)) count += 1;
    }
    return count;
  }

  handleResetClick() {
    if (!this.game) return;
    if (this.resetArmed) {
      this.resetArmed = false;
      clearTimeout(this.resetTimer);
      this.game.resetProgress();
      this.rebuildMap();
      this.toast({
        title: "Progress reset",
        text: "All notes, quiz answers, and unlocked districts have been cleared.",
        type: "error",
        duration: 4200,
      });
      return;
    }
    this.resetArmed = true;
    this.el.reset.textContent = "Click again to confirm";
    this.game.audio.play("wrong");
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.resetMapResetButton(), 4000);
  }

  resetMapResetButton() {
    this.resetArmed = false;
    clearTimeout(this.resetTimer);
    if (this.el.reset) this.el.reset.textContent = "Reset progress";
  }

  // -------------------------------------------------------------------------
  // Journal
  // -------------------------------------------------------------------------

  openJournal(returnTo) {
    if (!this.game) return;
    this.journalReturn = returnTo;
    this.buildJournal();
    this.setJournalTab(this.journalTab);
    this.setScreen("journal");
    this.focusButton(this.el.journalBack);
    this.game.audio.play("select");
  }

  closeJournal() {
    const target = this.journalReturn;
    if (target === "pause") {
      this.setScreen("pause");
      this.focusButton(this.el.resume);
      // If the journal was closed with Escape, the same key press may still be
      // queued in the game input; clear it so the pause menu stays open.
      setTimeout(() => this.game?.input.consume("pause"), 0);
    } else if (target === "title") {
      this.showTitle();
    } else if (target === "complete") {
      this.setScreen("complete");
    } else {
      this.showMap();
    }
  }

  // -------------------------------------------------------------------------
  // Study Hall
  // -------------------------------------------------------------------------

  showStudy() {
    this.buildStudyHall();
    this.setScreen("study");
    this.focusButton(this.el.studyBack);
  }

  setStudyTab(tab) {
    this.studyTab = tab;
    this.buildStudyHall();
    this.game?.audio.play("select");
  }

  rebuildStudyHall() {
    if (this.currentScreen === "study") this.buildStudyHall();
  }

  buildStudyHall() {
    if (!this.game || !this.el.studyList) return;
    const save = this.game.save;
    const allQuestions = Object.entries(QUESTIONS);
    const mastered = allQuestions.filter(([id]) => save.isQuestionCorrect(id));
    const essayMode = this.studyTab === "essay";

    this.el.studySub.textContent = essayMode
      ? "Ten synthesis prompts from the study guide. Write a thesis, name two readings, and practice connecting them."
      : `${mastered.length}/${allQuestions.length} questions mastered. Click any question to practice it; explanations are saved in the Quiz Log.`;
    this.el.studyCount.textContent = essayMode
      ? `${ESSAY_PROMPTS.length} prompts`
      : `${mastered.length}/${allQuestions.length} mastered`;

    const tabs = [
      [this.el.tabStudyAll, "all"],
      [this.el.tabStudyTodo, "todo"],
      [this.el.tabStudyEssay, "essay"],
    ];
    for (const [button, tab] of tabs) {
      button.classList.toggle("is-active", this.studyTab === tab);
      button.setAttribute("aria-selected", String(this.studyTab === tab));
    }

    this.el.studyList.innerHTML = "";
    this.el.studyList.scrollTop = 0;

    if (essayMode) {
      for (const essay of ESSAY_PROMPTS) {
        const card = document.createElement("article");
        card.className = "essay-card";
        const title = document.createElement("h4");
        title.textContent = essay.title;
        const prompt = document.createElement("p");
        prompt.textContent = essay.prompt;
        const sources = document.createElement("span");
        sources.className = "essay-sources";
        sources.textContent = `Readings: ${essay.sources}`;
        card.append(title, prompt, sources);
        this.el.studyList.append(card);
      }
      return;
    }

    const filtered =
      this.studyTab === "todo"
        ? allQuestions.filter(([id]) => !save.isQuestionCorrect(id))
        : allQuestions;

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "study-empty";
      empty.textContent =
        "Every question is mastered. Switch to All questions to review one again, or open the Essay prompts tab for synthesis practice.";
      this.el.studyList.append(empty);
      return;
    }

    const groups = new Map();
    for (const [id, question] of filtered) {
      const topic = question.topic || "Study";
      if (!groups.has(topic)) groups.set(topic, []);
      groups.get(topic).push([id, question]);
    }

    for (const [topic, questions] of groups) {
      const section = document.createElement("section");
      section.className = "study-topic";
      const head = document.createElement("div");
      head.className = "study-topic-head";
      const title = document.createElement("h3");
      title.textContent = topic;
      const totalInTopic = allQuestions.filter(
        ([id]) => (QUESTIONS[id].topic || "Study") === topic,
      ).length;
      const masteredInTopic = allQuestions.filter(
        ([id]) =>
          (QUESTIONS[id].topic || "Study") === topic &&
          save.isQuestionCorrect(id),
      ).length;
      const count = document.createElement("span");
      count.textContent = `${masteredInTopic}/${totalInTopic} mastered`;
      head.append(title, count);
      section.append(head);

      for (const [id, question] of questions) {
        const record = save.getQuizRecord(id);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "study-entry";
        if (record?.correct) button.classList.add("is-mastered");
        else if (record) button.classList.add("is-in-progress");

        const prompt = document.createElement("span");
        prompt.className = "study-prompt";
        prompt.textContent = question.prompt;

        const meta = document.createElement("span");
        meta.className = "study-meta";
        const status = document.createElement("span");
        status.className = record?.correct
          ? "study-status"
          : record
            ? "study-status todo"
            : "study-status new";
        status.textContent = record?.correct
          ? "Mastered"
          : record
            ? "In progress"
            : "Not started";
        const attempts = document.createElement("span");
        attempts.textContent = record
          ? `${record.attempts} ${record.attempts === 1 ? "try" : "tries"}`
          : "No attempts";
        meta.append(status, attempts);
        if (record?.firstTry) {
          const firstTry = document.createElement("span");
          firstTry.textContent = "First-try correct";
          meta.append(firstTry);
        }

        button.append(prompt, meta);
        button.addEventListener("click", () => {
          this.game?.openStudyQuestion(id);
        });
        section.append(button);
      }
      this.el.studyList.append(section);
    }
  }

  setJournalTab(tab) {
    this.journalTab = tab;
    const notesActive = tab === "notes";
    this.el.tabNotes.classList.toggle("is-active", notesActive);
    this.el.tabQuiz.classList.toggle("is-active", !notesActive);
    this.el.tabNotes.setAttribute("aria-selected", String(notesActive));
    this.el.tabQuiz.setAttribute("aria-selected", String(!notesActive));
    this.el.journalNotes.classList.toggle("hidden", !notesActive);
    this.el.journalQuiz.classList.toggle("hidden", notesActive);
  }

  buildJournal() {
    if (!this.game) return;
    const save = this.game.save;
    const totals = getTotals();
    const mastered = this.countMasteredQuestions();
    this.el.journalSub.textContent = `${save.data.notes.length}/${totals.notes} field notes · ${mastered}/${Object.keys(QUESTIONS).length} questions mastered`;

    // Notes tab -------------------------------------------------------------
    this.el.journalNotes.innerHTML = "";
    let anyNotes = false;
    for (const level of LEVELS) {
      const stats = getLevelStats(level);
      const collected = stats.noteIds.filter((id) => save.hasNote(id));
      if (collected.length === 0) continue;
      anyNotes = true;

      const group = document.createElement("section");
      group.className = "note-group";
      const head = document.createElement("div");
      head.className = "note-group-head";
      const title = document.createElement("h3");
      title.textContent = level.title;
      const count = document.createElement("span");
      count.textContent = `${collected.length}/${stats.notesTotal} noted`;
      head.append(title, count);
      group.append(head);

      for (const noteId of collected) {
        const note = getNote(noteId);
        const card = document.createElement("article");
        card.className = "note-card";
        const noteTitle = document.createElement("h4");
        noteTitle.textContent = note.title;
        const text = document.createElement("p");
        text.textContent = note.text;
        card.append(noteTitle, text);
        group.append(card);
      }
      this.el.journalNotes.append(group);
    }
    if (!anyNotes) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent =
        "No field notes yet. Explore a district and touch the floating pages. Notes appear here with their full study text.";
      this.el.journalNotes.append(empty);
    }

    // Quiz log --------------------------------------------------------------
    this.el.journalQuiz.innerHTML = "";
    const entries = Object.entries(QUESTIONS).filter(
      ([id]) => save.getQuizRecord(id),
    );
    const correctCount = entries.filter(([id]) => save.isQuestionCorrect(id)).length;
    const firstTryCount = entries.filter(
      ([id]) => save.getQuizRecord(id)?.firstTry,
    ).length;

    if (entries.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent =
        "No quiz attempts yet. Step up to a study terminal and press E. Each correct answer adds an explanation to this log.";
      this.el.journalQuiz.append(empty);
    } else {
      const summary = document.createElement("div");
      summary.className = "quiz-log-summary";
      summary.innerHTML = `
        <span class="chip">${correctCount} cleared</span>
        <span class="chip">${entries.length} attempted</span>
        <span class="chip">${firstTryCount} first-try</span>
      `;
      this.el.journalQuiz.append(summary);

      for (const [id] of entries) {
        const question = getQuestion(id);
        const record = save.getQuizRecord(id);
        const entry = document.createElement("article");
        entry.className = `quiz-entry${record?.correct ? " is-correct" : ""}`;

        const prompt = document.createElement("h4");
        prompt.textContent = question.prompt;
        const meta = document.createElement("div");
        meta.className = "quiz-meta";
        meta.innerHTML = `
          <span>${escapeHtml(question.topic || "Study")}</span>
          <span>${record?.correct ? "Cleared" : "In progress"}</span>
          <span>${record?.attempts || 1} ${record?.attempts === 1 ? "try" : "tries"}</span>
          ${record?.firstTry ? "<span>First-try correct</span>" : ""}
        `;
        entry.append(prompt, meta);

        if (record?.correct) {
          const answer = document.createElement("p");
          answer.className = "quiz-answer";
          answer.textContent = `Answer: ${question.choices[question.answer]}`;
          entry.append(answer);
          if (question.explanation) {
            const explanation = document.createElement("p");
            explanation.className = "quiz-explanation";
            explanation.textContent = question.explanation;
            entry.append(explanation);
          }
        } else {
          const retry = document.createElement("p");
          retry.className = "quiz-explanation";
          retry.textContent =
            "Not cleared yet. Return to this terminal and try again; the log updates when you get it.";
          entry.append(retry);
        }
        this.el.journalQuiz.append(entry);
      }
    }
  }

  // -------------------------------------------------------------------------
  // HUD / hints / banner
  // -------------------------------------------------------------------------

  showHud(level, index) {
    if (!this.el.hud) return;
    this.el.hud.classList.remove("hidden");
    this.el.hudLevel.textContent = `${index + 1}. ${level.title}`;
    this.lastHud = { hearts: null, notes: null, gates: null };
  }

  hideHud() {
    this.el.hud?.classList.add("hidden");
  }

  updateHud({ hearts, notes, notesTotal, gates, gatesTotal }) {
    if (!this.el.hud || this.el.hud.classList.contains("hidden")) return;
    if (this.lastHud.hearts !== hearts) {
      this.lastHud.hearts = hearts;
      const spans = [];
      for (let i = 0; i < Math.max(hearts, 3); i += 1) {
        spans.push(
          `<span class="heart${i < hearts ? "" : " empty"}" aria-hidden="true">♥</span>`,
        );
      }
      this.el.hudHearts.innerHTML = spans.join("");
      this.el.hudHearts.setAttribute("aria-label", `${hearts} hearts`);
    }
    if (this.lastHud.notes !== `${notes}/${notesTotal}`) {
      this.lastHud.notes = `${notes}/${notesTotal}`;
      this.el.hudNotes.textContent = `${notes}/${notesTotal}`;
    }
    if (this.lastHud.gates !== `${gates}/${gatesTotal}`) {
      this.lastHud.gates = `${gates}/${gatesTotal}`;
      this.el.hudGates.textContent = `${gates}/${gatesTotal}`;
    }
  }

  showInteractHint(label) {
    if (!this.el.interactHint) return;
    if (this.lastHint === label) return;
    this.lastHint = label;
    this.el.interactText.textContent = label;
    this.el.interactHint.classList.remove("hidden");
  }

  hideInteractHint() {
    if (!this.el.interactHint) return;
    this.lastHint = null;
    this.el.interactHint.classList.add("hidden");
  }

  showLevelBanner(level, index) {
    if (!this.el.levelBanner) return;
    this.el.levelBannerKicker.textContent =
      index === LEVELS.length - 1
        ? "Final district"
        : `District ${String(index + 1).padStart(2, "0")}`;
    this.el.levelBannerTitle.textContent = level.title;
    this.el.levelBannerTip.textContent = level.tip || "";
    this.el.levelBanner.classList.remove("hidden");
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => this.hideLevelBanner(), 3400);
  }

  hideLevelBanner() {
    clearTimeout(this.bannerTimer);
    this.el.levelBanner?.classList.add("hidden");
  }

  // -------------------------------------------------------------------------
  // Toasts
  // -------------------------------------------------------------------------

  toast({ title, text, type = "info", duration = 3200 }) {
    if (!this.el.toastStack) return;
    const toast = document.createElement("div");
    toast.className = `toast${type === "note" ? " note" : ""}${type === "error" ? " toast-error" : ""}`;
    const titleEl = document.createElement("h4");
    titleEl.textContent = title;
    const textEl = document.createElement("p");
    textEl.textContent = text;
    toast.append(titleEl, textEl);
    this.el.toastStack.append(toast);

    while (this.el.toastStack.children.length > 3) {
      this.el.toastStack.firstElementChild?.remove();
    }

    setTimeout(() => {
      toast.classList.add("is-leaving");
      setTimeout(() => toast.remove(), 220);
    }, duration);
  }

  // -------------------------------------------------------------------------
  // Dialogue
  // -------------------------------------------------------------------------

  dialogue({ speaker, sprite, lines }) {
    if (!this.el.dialogue) return Promise.resolve();
    if (this.dialogueSession) this.dialogueSession.close();

    return new Promise((resolve) => {
      const box = this.el.dialogue;
      const textEl = this.el.dialogueText;
      const speakerEl = this.el.dialogueSpeaker;
      const nextButton = this.el.dialogueNext;
      const safeLines = (lines || ["..."]).map((line) => String(line));
      let lineIndex = 0;
      let charIndex = 0;
      let typing = false;
      let typeTimer = null;
      let closed = false;

      const controller = new AbortController();
      const { signal } = controller;

      speakerEl.textContent = speaker || "???";
      drawPortrait(this.el.dialoguePortrait, sprite || "npc-teal");
      box.classList.remove("hidden");
      box.tabIndex = -1;
      box.focus({ preventScroll: true });

      const updateButton = () => {
        const last = lineIndex >= safeLines.length - 1;
        nextButton.innerHTML = last
          ? 'Close <span aria-hidden="true">&rarr;</span>'
          : 'Next <span aria-hidden="true">&rarr;</span>';
      };

      const finishTyping = () => {
        if (closed) return;
        clearInterval(typeTimer);
        typeTimer = null;
        typing = false;
        textEl.textContent = safeLines[lineIndex] || "";
        updateButton();
      };

      const startLine = () => {
        clearInterval(typeTimer);
        charIndex = 0;
        typing = true;
        textEl.textContent = "";
        updateButton();
        const line = safeLines[lineIndex] || "";
        typeTimer = setInterval(() => {
          charIndex += 2;
          textEl.textContent = line.slice(0, charIndex);
          if (charIndex >= line.length) finishTyping();
        }, 16);
      };

      const advance = () => {
        if (closed) return;
        if (typing) {
          finishTyping();
          return;
        }
        if (lineIndex < safeLines.length - 1) {
          lineIndex += 1;
          startLine();
        } else {
          close();
        }
      };

      const close = () => {
        if (closed) return;
        closed = true;
        clearInterval(typeTimer);
        controller.abort();
        box.classList.add("hidden");
        this.dialogueSession = null;
        resolve();
      };

      this.dialogueSession = { close, advance };

      box.addEventListener(
        "keydown",
        (event) => {
          const focusedButton =
            event.target instanceof Element &&
            Boolean(event.target.closest("button"));
          if (event.code === "Escape") {
            event.preventDefault();
            close();
          } else if (focusedButton) {
            // Let a focused button handle Space/Enter itself, otherwise the
            // same key press would advance twice (keydown + native click).
            return;
          } else if (
            event.code === "Space" ||
            event.code === "Enter" ||
            event.code === "KeyE"
          ) {
            event.preventDefault();
            advance();
          }
        },
        { signal },
      );

      startLine();
    });
  }

  advanceDialogue() {
    this.dialogueSession?.advance();
  }

  // -------------------------------------------------------------------------
  // Quiz terminal
  // -------------------------------------------------------------------------

  openQuiz(question, { review = false } = {}) {
    if (!this.el.quiz) {
      return Promise.resolve({ correct: false, attempts: 0 });
    }
    if (this.quizSession) this.quizSession.close();

    return new Promise((resolve) => {
      const box = this.el.quiz;
      const choicesEl = this.el.quizChoices;
      const feedbackEl = this.el.quizFeedback;
      const hintEl = this.el.quizHint;
      const continueButton = this.el.quizContinue;
      const closeButton = this.el.quizClose;
      const controller = new AbortController();
      const { signal } = controller;

      let attempts = 0;
      let answered = false;
      let selectedCorrect = false;
      let closed = false;
      const choiceButtons = [];

      this.el.quizTopic.textContent = question.topic || "Study";
      this.el.quizKicker.textContent = review
        ? "Review terminal"
        : "Study terminal";
      this.el.quizPrompt.textContent = question.prompt;
      this.el.quizFeedback.classList.add("hidden");
      this.el.quizFeedback.className = "quiz-feedback hidden";
      this.el.quizFeedback.textContent = "";
      this.el.quizContinue.classList.add("hidden");
      this.el.quizHint.textContent = "Choose an answer. Keys 1-4 work too.";
      choicesEl.innerHTML = "";

      question.choices.forEach((choice, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "choice";
        button.dataset.index = String(index);
        button.innerHTML = `<span class="choice-num">${index + 1}</span><span class="choice-text"></span>`;
        button.querySelector(".choice-text").textContent = choice;
        button.addEventListener("click", () => choose(index));
        choicesEl.append(button);
        choiceButtons.push(button);
      });

      const highlightAnswer = () => {
        choiceButtons.forEach((button, index) => {
          button.disabled = true;
          if (index === question.answer) button.classList.add("correct");
        });
      };

      const choose = (index) => {
        if (answered || closed) return;
        attempts += 1;
        const button = choiceButtons[index];
        if (index === question.answer) {
          answered = true;
          selectedCorrect = true;
          highlightAnswer();
          feedbackEl.className = "quiz-feedback";
          feedbackEl.textContent = `Correct! ${question.explanation || ""}`;
          feedbackEl.classList.remove("hidden");
          hintEl.textContent = "Terminal cleared — read the explanation, then continue.";
          continueButton.classList.remove("hidden");
          continueButton.focus({ preventScroll: true });
          this.game?.audio.play("correct");
        } else {
          button.classList.add("wrong");
          button.disabled = true;
          feedbackEl.className = "quiz-feedback bad";
          feedbackEl.textContent = question.hint
            ? `Not quite. ${question.hint}`
            : "Not quite. Read the question again and eliminate one wrong answer at a time.";
          feedbackEl.classList.remove("hidden");
          hintEl.textContent = "You can keep trying — wrong answers do not lock the terminal.";
          this.game?.audio.play("wrong");
        }
      };

      const close = () => {
        if (closed) return;
        closed = true;
        controller.abort();
        box.classList.add("hidden");
        this.quizSession = null;
        resolve({ correct: selectedCorrect, attempts });
      };

      this.quizSession = { close, choose };

      closeButton.addEventListener("click", close, { signal });
      continueButton.addEventListener("click", close, { signal });

      box.addEventListener(
        "keydown",
        (event) => {
          if (event.code === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            close();
          } else if (/^Digit[1-9]$/.test(event.code) && !answered) {
            const index = Number(event.code.slice(5)) - 1;
            if (index < choiceButtons.length && !choiceButtons[index].disabled) {
              event.preventDefault();
              choose(index);
            }
          } else if (
            (event.code === "Enter" || event.code === "Space") &&
            answered
          ) {
            event.preventDefault();
            close();
          }
        },
        { signal },
      );

      box.classList.remove("hidden");
      box.tabIndex = -1;
      box.focus({ preventScroll: true });
      if (choiceButtons[0]) {
        choiceButtons[0].focus({ preventScroll: true });
      }
    });
  }

  closeQuiz() {
    this.quizSession?.close();
  }

  // -------------------------------------------------------------------------
  // Misc
  // -------------------------------------------------------------------------

  updateMuteLabel() {
    if (!this.el.pauseMute || !this.game) return;
    this.el.pauseMute.textContent = this.game.audio.muted
      ? "Sound: Off"
      : "Sound: On";
  }

  focusButton(button) {
    if (!button) return;
    setTimeout(() => {
      try {
        button.focus({ preventScroll: true });
      } catch {
        button.focus();
      }
    }, 0);
  }
}
