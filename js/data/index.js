// ---------------------------------------------------------------------------
// Content index & validation
// ---------------------------------------------------------------------------

import { LEVELS } from "./levels.js";
import { QUESTIONS } from "./questions.js";
import { NOTES } from "./notes.js";
import { ESSAY_PROMPTS } from "./essays.js";
import { THEMES, getTheme } from "./themes.js";

export { LEVELS, QUESTIONS, NOTES, ESSAY_PROMPTS, THEMES, getTheme };

const PLACEHOLDER_QUESTION = {
  prompt: "This study terminal is waiting for its question.",
  choices: ["Continue"],
  answer: 0,
  topic: "Placeholder",
  explanation:
    "A question ID is referenced by a level but missing from js/data/questions.js. Add the question there, then reload.",
  placeholder: true,
};

const PLACEHOLDER_NOTE = {
  title: "Missing Field Note",
  text: "This note ID is referenced by a level but missing from js/data/notes.js.",
  levelId: null,
};

export function getLevel(levelId) {
  return LEVELS.find((level) => level.id === levelId) || null;
}

export function getLevelIndex(levelId) {
  return LEVELS.findIndex((level) => level.id === levelId);
}

export function getNextLevel(levelId) {
  const index = getLevelIndex(levelId);
  if (index < 0 || index >= LEVELS.length - 1) return null;
  return LEVELS[index + 1];
}

export function getQuestion(questionId) {
  return (
    QUESTIONS[questionId] || {
      ...PLACEHOLDER_QUESTION,
      prompt: `${PLACEHOLDER_QUESTION.prompt} (ID: ${questionId})`,
      id: questionId,
    }
  );
}

export function getNote(noteId) {
  return NOTES[noteId] || { ...PLACEHOLDER_NOTE, id: noteId };
}

export function getLevelNoteIds(level) {
  const definition = level?.def?.entities ? level.def : level;
  if (!definition?.entities) return [];
  return definition.entities
    .filter((entity) => entity.type === "note")
    .map((entity) => entity.noteId);
}

export function getLevelQuestionIds(level) {
  const definition = level?.def?.entities ? level.def : level;
  if (!definition?.entities) return [];
  const ids = definition.entities
    .filter((entity) => entity.type === "quiz")
    .map((entity) => entity.questionId);
  return [...new Set(ids)];
}

export function getLevelStats(level) {
  const notes = getLevelNoteIds(level);
  const questions = getLevelQuestionIds(level);
  return {
    notesTotal: notes.length,
    quizTotal: questions.length,
    noteIds: notes,
    questionIds: questions,
  };
}

export function getTotals() {
  return LEVELS.reduce(
    (totals, level) => {
      const stats = getLevelStats(level);
      totals.notes += stats.notesTotal;
      totals.quiz += stats.quizTotal;
      return totals;
    },
    { notes: 0, quiz: 0 },
  );
}

/** Returns an array of human-readable problems; also logs them in dev. */
export function validateContent({ log = true } = {}) {
  const issues = [];
  const seenLevels = new Set();
  const seenQuestions = new Set();

  for (const [id, question] of Object.entries(QUESTIONS)) {
    if (!question.prompt || typeof question.prompt !== "string") {
      issues.push(`Question "${id}" has no prompt.`);
    }
    if (!Array.isArray(question.choices) || question.choices.length < 2) {
      issues.push(`Question "${id}" needs at least two choices.`);
    } else {
      if (
        !Number.isInteger(question.answer) ||
        question.answer < 0 ||
        question.answer >= question.choices.length
      ) {
        issues.push(`Question "${id}" has an out-of-range answer index.`);
      } else {
        const lengths = question.choices.map((choice) => String(choice).length);
        const correctLength = lengths[question.answer];
        const distractorLengths = lengths.filter(
          (_length, index) => index !== question.answer,
        );
        const longestDistractor = Math.max(...distractorLengths);
        if (
          correctLength - longestDistractor > 14 &&
          correctLength > longestDistractor * 1.3
        ) {
          issues.push(
            `Question "${id}" has a test-wise length cue: the correct answer is much longer than every distractor. Balance the choice lengths.`,
          );
        }
      }
      if (new Set(question.choices).size !== question.choices.length) {
        issues.push(`Question "${id}" has duplicate choices.`);
      }
    }
    if (!question.explanation) {
      issues.push(`Question "${id}" has no explanation.`);
    }
    seenQuestions.add(id);
  }

  // Bank-level quality checks: answer-position and length cues.
  const answerCounts = [0, 0, 0, 0];
  let correctIsLongest = 0;
  let validQuestionCount = 0;
  for (const question of Object.values(QUESTIONS)) {
    if (
      !Array.isArray(question.choices) ||
      question.choices.length < 2 ||
      !Number.isInteger(question.answer) ||
      question.answer < 0 ||
      question.answer >= question.choices.length
    ) {
      continue;
    }
    validQuestionCount += 1;
    if (question.answer < answerCounts.length) {
      answerCounts[question.answer] += 1;
    }
    const lengths = question.choices.map((choice) => String(choice).length);
    const correctLength = lengths[question.answer];
    const longestDistractor = Math.max(
      ...lengths.filter((_length, index) => index !== question.answer),
    );
    if (correctLength > longestDistractor) correctIsLongest += 1;
  }

  if (validQuestionCount >= 8) {
    const highestAnswerCount = Math.max(...answerCounts);
    if (highestAnswerCount / validQuestionCount > 0.5) {
      issues.push(
        `Question bank answer positions are skewed: ${highestAnswerCount}/${validQuestionCount} correct answers are at the same index (${answerCounts.indexOf(highestAnswerCount)}). Shuffle the choice order.`,
      );
    }
    if (correctIsLongest / validQuestionCount > 0.6) {
      issues.push(
        `Question bank has a length cue: the correct answer is the longest choice in ${correctIsLongest}/${validQuestionCount} questions. Balance the choice lengths.`,
      );
    }
  }

  for (const [id, note] of Object.entries(NOTES)) {
    if (!note.title || !note.text) {
      issues.push(`Note "${id}" needs a title and text.`);
    }
    if (note.levelId && !LEVELS.some((level) => level.id === note.levelId)) {
      issues.push(`Note "${id}" points at unknown level "${note.levelId}".`);
    }
  }

  for (const essay of ESSAY_PROMPTS) {
    if (!essay.id || !essay.title || !essay.prompt) {
      issues.push(`Essay prompt "${essay.id || "unnamed"}" needs an id, title, and prompt.`);
    }
    if (essay.sources && typeof essay.sources !== "string") {
      issues.push(`Essay prompt "${essay.id}" has non-string sources.`);
    }
  }

  for (const level of LEVELS) {
    if (seenLevels.has(level.id)) {
      issues.push(`Duplicate level id "${level.id}".`);
    }
    seenLevels.add(level.id);

    if (!level.title || !level.subtitle) {
      issues.push(`Level "${level.id}" needs a title and subtitle.`);
    }
    if (!THEMES[level.theme]) {
      issues.push(`Level "${level.id}" uses unknown theme "${level.theme}".`);
    }
    if (!level.spawn) {
      issues.push(`Level "${level.id}" has no spawn point.`);
    }

    if (!Array.isArray(level.map) || level.map.length === 0) {
      issues.push(`Level "${level.id}" has no map.`);
      continue;
    }

    const width = level.map[0].length;
    if (level.map.length !== 18) {
      issues.push(`Level "${level.id}" map is ${level.map.length} rows; expected 18.`);
    }
    level.map.forEach((row, index) => {
      if (row.length !== width) {
        issues.push(
          `Level "${level.id}" map row ${index} is ${row.length} tiles; expected ${width}.`,
        );
      }
      if (/[^#=.^]/.test(row)) {
        issues.push(`Level "${level.id}" map row ${index} has unknown tile characters.`);
      }
    });

    let exitCount = 0;
    for (const entity of level.entities) {
      const inside =
        entity.x >= 0 &&
        entity.x < width &&
        entity.y >= 0 &&
        entity.y < level.map.length;
      if (!inside) {
        issues.push(
          `Level "${level.id}" has a ${entity.type} outside the map at ${entity.x},${entity.y}.`,
        );
      }

      if (entity.type === "quiz") {
        if (!QUESTIONS[entity.questionId]) {
          issues.push(
            `Level "${level.id}" references missing question "${entity.questionId}".`,
          );
        }
      }
      if (entity.type === "note") {
        const note = NOTES[entity.noteId];
        if (!note) {
          issues.push(`Level "${level.id}" references missing note "${entity.noteId}".`);
        } else if (note.levelId && note.levelId !== level.id) {
          issues.push(
            `Note "${entity.noteId}" belongs to level "${note.levelId}" but is placed in "${level.id}".`,
          );
        }
      }
      if (entity.type === "exit") exitCount += 1;
      if (entity.type === "npc" && (!entity.lines || entity.lines.length === 0)) {
        issues.push(`NPC "${entity.name || "unnamed"}" in "${level.id}" has no dialogue.`);
      }
    }

    if (exitCount === 0) {
      issues.push(`Level "${level.id}" has no exit.`);
    }
    if (exitCount > 1) {
      issues.push(`Level "${level.id}" has more than one exit.`);
    }
    if (getLevelQuestionIds(level).length === 0) {
      issues.push(`Level "${level.id}" has no quiz terminals.`);
    }
  }

  // Notes that exist but are never placed are fine (future content), but a
  // note placed twice would make one of the copies uncollectable.
  const placedNotes = new Map();
  for (const level of LEVELS) {
    for (const entity of level.entities) {
      if (entity.type !== "note") continue;
      if (placedNotes.has(entity.noteId)) {
        issues.push(
          `Note "${entity.noteId}" is placed more than once (levels "${placedNotes.get(entity.noteId)}" and "${level.id}").`,
        );
      } else {
        placedNotes.set(entity.noteId, level.id);
      }
    }
  }

  if (log) {
    if (issues.length > 0) {
      console.warn(`[content] ${issues.length} issue(s) found:`);
      issues.forEach((issue) => console.warn(`  - ${issue}`));
    } else {
      console.info("[content] All level, note, and question references look valid.");
    }
  }

  return issues;
}
