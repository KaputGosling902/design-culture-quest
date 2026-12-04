// ---------------------------------------------------------------------------
// Persistent progress (localStorage)
// ---------------------------------------------------------------------------
// Notes and quiz answers are saved as soon as they happen, so refreshing the
// browser never loses study progress.
// ---------------------------------------------------------------------------

import { SAVE_KEY } from "../config.js";
import { LEVELS } from "../data/index.js";
import { clone } from "../core/utils.js";

function firstLevelId() {
  return LEVELS[0]?.id ?? "quad";
}

function defaultData() {
  return {
    version: 1,
    unlockedLevels: [firstLevelId()],
    completedLevels: {},
    notes: [],
    quiz: {},
    settings: { muted: false },
    stats: { deaths: 0, notes: 0, quizAnswers: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function safeStorage() {
  try {
    const testKey = "__dcq_test__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

export class SaveStore {
  constructor(storage = safeStorage()) {
    this.storage = storage;
    this.available = Boolean(storage);
    this.data = this.load();
  }

  load() {
    const base = defaultData();
    if (!this.storage) return base;

    let raw = null;
    try {
      raw = this.storage.getItem(SAVE_KEY);
    } catch {
      return base;
    }
    if (!raw) return base;

    try {
      const parsed = JSON.parse(raw);
      const merged = {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        stats: { ...base.stats, ...(parsed.stats || {}) },
        completedLevels: parsed.completedLevels || {},
        quiz: parsed.quiz || {},
      };
      merged.notes = Array.isArray(parsed.notes) ? [...new Set(parsed.notes)] : [];
      merged.unlockedLevels = Array.isArray(parsed.unlockedLevels)
        ? [...new Set(parsed.unlockedLevels)]
        : [firstLevelId()];

      if (!merged.unlockedLevels.includes(firstLevelId())) {
        merged.unlockedLevels.unshift(firstLevelId());
      }

      return merged;
    } catch (error) {
      console.warn("[save] Could not parse saved game; starting fresh.", error);
      return base;
    }
  }

  persist() {
    this.data.updatedAt = new Date().toISOString();
    if (!this.storage) return;
    try {
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch (error) {
      console.warn("[save] Could not write save data.", error);
    }
  }

  reset() {
    this.data = defaultData();
    if (this.storage) {
      try {
        this.storage.removeItem(SAVE_KEY);
      } catch {
        // Ignore storage errors.
      }
    }
    this.persist();
  }

  isLevelUnlocked(levelId) {
    return (
      this.data.unlockedLevels.includes(levelId) ||
      Boolean(this.data.completedLevels[levelId])
    );
  }

  isLevelComplete(levelId) {
    return Boolean(this.data.completedLevels[levelId]);
  }

  getLevelRecord(levelId) {
    return this.data.completedLevels[levelId] || null;
  }

  unlockLevel(levelId) {
    if (!levelId) return;
    if (!this.data.unlockedLevels.includes(levelId)) {
      this.data.unlockedLevels.push(levelId);
    }
  }

  completeLevel(levelId, nextLevelId, summary) {
    const previous = this.data.completedLevels[levelId];
    const record = {
      completedAt: new Date().toISOString(),
      clears: (previous?.clears || 0) + 1,
      notesFound: summary.notesFound,
      notesTotal: summary.notesTotal,
      quizMastered: summary.quizMastered,
      quizTotal: summary.quizTotal,
      deaths: summary.deaths,
      timeSeconds: summary.timeSeconds,
      bestTimeSeconds: previous?.bestTimeSeconds
        ? Math.min(previous.bestTimeSeconds, summary.timeSeconds)
        : summary.timeSeconds,
    };
    this.data.completedLevels[levelId] = record;
    if (nextLevelId) this.unlockLevel(nextLevelId);
    this.persist();
  }

  hasNote(noteId) {
    return this.data.notes.includes(noteId);
  }

  collectNote(noteId) {
    if (this.hasNote(noteId)) return false;
    this.data.notes.push(noteId);
    this.data.stats.notes = this.data.notes.length;
    this.persist();
    return true;
  }

  countNotesForLevel(levelId) {
    const noteIds = new Set(
      LEVELS.find((level) => level.id === levelId)
        ? LEVELS.find((level) => level.id === levelId).entities
            .filter((entity) => entity.type === "note")
            .map((entity) => entity.noteId)
        : [],
    );
    return this.data.notes.filter((noteId) => noteIds.has(noteId)).length;
  }

  isQuestionCorrect(questionId) {
    return Boolean(this.data.quiz[questionId]?.correct);
  }

  getQuizRecord(questionId) {
    return this.data.quiz[questionId] || null;
  }

  recordQuizResult(questionId, { attempts, correct }) {
    const existing = this.data.quiz[questionId];
    const record = existing || {
      attempts: 0,
      correct: false,
      correctCount: 0,
      firstTry: null,
      lastAttemptAt: null,
    };
    record.attempts += Math.max(1, attempts || 1);
    record.lastAttemptAt = new Date().toISOString();
    this.data.stats.quizAnswers += Math.max(1, attempts || 1);
    if (correct) {
      if (!record.correct) {
        record.firstTry = Math.max(1, attempts || 1) === 1;
      }
      record.correct = true;
      record.correctCount += 1;
    }
    this.data.quiz[questionId] = record;
    this.persist();
    return record;
  }

  get completedLevelCount() {
    return LEVELS.filter((level) => this.isLevelComplete(level.id)).length;
  }

  get firstIncompleteLevel() {
    return (
      LEVELS.find(
        (level) =>
          this.isLevelUnlocked(level.id) && !this.isLevelComplete(level.id),
      ) || null
    );
  }

  setMuted(muted) {
    this.data.settings.muted = Boolean(muted);
    this.persist();
  }

  addDeath() {
    this.data.stats.deaths += 1;
    this.persist();
  }

  /** For debugging or future content migrations. */
  exportData() {
    return clone(this.data);
  }
}
