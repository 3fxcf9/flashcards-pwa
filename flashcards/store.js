/**
 *   {
 *     date: ISO string, // storage created
 *     parameters: { ...generatorParameters() },
 *     cards: { [id]: { ...card, due: ISO, last_review: ISO|null } }
 *   }
 *
 * Cards are stored with their FSRS field names (`elapsed_days`, ...).
 */

import { generatorParameters } from "./vendor/ts-fsrs.mjs";

export const DEFAULT_STORAGE_KEY = "flashcard-fsrs";

function toIso(value) {
  if (value == null) {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function serializeCard(card) {
  return {
    id: card.id,
    hash: card.hash,
    direction: card.direction,
    subject: card.subject,
    chapter: card.chapter,
    front: card.front,
    back: card.back,
    reversed: card.reversed,

    due: toIso(card.due),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsed_days,
    scheduled_days: card.scheduled_days,
    reps: card.reps,
    lapses: card.lapses,
    learning_steps: card.learning_steps,
    state: card.state,
    last_review: toIso(card.last_review),
  };
}

function deserializeCard(saved) {
  return {
    id: saved.id,
    hash: saved.hash,
    direction: saved.direction,
    subject: saved.subject,
    chapter: saved.chapter,
    front: saved.front,
    back: saved.back,
    reversed: saved.reversed,

    due: new Date(saved.due),
    stability: saved.stability,
    difficulty: saved.difficulty,
    elapsed_days: saved.elapsed_days,
    scheduled_days: saved.scheduled_days,
    reps: saved.reps,
    lapses: saved.lapses,
    learning_steps: saved.learning_steps,
    state: saved.state,
    last_review:
      saved.last_review == null ? undefined : new Date(saved.last_review),
  };
}

export class Store {
  #storage;
  #key;

  constructor() {
    this.#storage = globalThis.localStorage;
    this.#key = DEFAULT_STORAGE_KEY;
  }

  /** @returns {object} The raw database (JSON-safe). */
  read() {
    const raw = this.#storage.getItem(this.#key);

    if (!raw) {
      const db = {
        version: 1,
        date: new Date().toISOString(),
        parameters: generatorParameters(),
        chapters: {},
        cards: {},
      };
      this.write(db);
      return db;
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      throw new Error(
        `Invalid JSON in storage key "${this.#key}": ${error.message}`,
      );
    }

    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.parameters ||
      typeof parsed.parameters !== "object" ||
      !parsed.chapters ||
      typeof parsed.chapters !== "object" ||
      !parsed.cards ||
      typeof parsed.cards !== "object"
    ) {
      throw new Error(
        `Invalid saved FSRS data at key "${this.#key}". Back up the value and clear it to reset.`,
      );
    }

    return parsed;
  }

  write(db) {
    db.date = new Date().toISOString();
    this.#storage.setItem(this.#key, JSON.stringify(db));
  }

  getParameters() {
    return structuredClone(this.read().parameters);
  }

  // Merge parameters and persist them.
  setParameters(params) {
    const db = this.read();
    db.parameters = { ...db.parameters, ...params };
    this.write(db);
    return db.parameters;
  }

  getChapters() {
    return new Set(this.read().chapters);
  }

  setChapters(chapters) {
    const db = this.read();
    db.chapters = [...chapters];
    this.write(db);
  }

  getCards() {
    const db = this.read();
    const cards = new Map();

    for (const [id, saved] of Object.entries(db.cards)) {
      cards.set(id, deserializeCard(saved));
    }

    return cards;
  }

  setCards(cards) {
    const db = this.read();
    db.cards = {};

    for (const [id, card] of cards) {
      db.cards[id] = serializeCard(card);
    }

    this.write(db);
  }
}
