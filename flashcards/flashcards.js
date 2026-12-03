import { normalizeSource } from "./loader.js";
import { normalizeFilter, matchesFilter } from "./filter.js";
import { computeStats } from "./stats.js";
import { ReviewSession } from "./session.js";
import { Store } from "./store.js";
import { fsrs, State, createEmptyCard } from "./vendor/ts-fsrs.mjs";

export class Flashcards {
  #cards = new Map();
  #active = new Set();

  #source;
  #store;
  #scheduler;
  #prune = true; // Delete cards missing from source

  constructor(data) {
    this.#store = new Store();
    this.#scheduler = fsrs(this.#store.getParameters());

    if (data === undefined) {
      this.#source = this.#offline();
    } else {
      this.#source = normalizeSource(data);
    }
    this.#sync();
  }

  static async load(url) {
    try {
      const response = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      return new Flashcards(data);
    } catch (error) {
      return new Flashcards();
    }
  }

  #offline() {
    const active = new Set();
    const cards = this.#store.getCards();
    const chapters = this.#store.getChapters();
    for (const id of [...cards.keys()]) {
      active.add(id);
    }

    const subjects = new Set();
    for (const { subject } of chapters) {
      subjects.add(subject);
    }

    return { cards, chapters, subjects, warnings: ["Offline source"] };
  }

  #sync() {
    const now = new Date();
    const stored = this.#store.getCards();
    const active = new Set();

    for (const [id, raw] of this.#source.cards) {
      active.add(id);
      const existing = stored.get(id);

      if (existing && isValidScheduled(existing)) {
        stored.set(id, { ...existing, ...contentOf(raw), id });
      } else {
        stored.set(id, { ...createEmptyCard(now), ...contentOf(raw), id });
      }
    }

    if (this.#prune) {
      for (const id of [...stored.keys()]) {
        if (!active.has(id)) {
          stored.delete(id);
        }
      }
    }

    this.#cards = stored;
    this.#active = active;
    this.#store.setCards(stored);
    this.#store.setChapters(this.#source.chapters);
  }

  export() {
    return this.#store.read();
  }

  import(db) {
    if (
      !db ||
      typeof db !== "object" ||
      !db.cards ||
      typeof db.cards !== "object" ||
      !db.parameters ||
      typeof db.parameters !== "object"
    ) {
      throw new Error("Invalid FSRS data to import.");
    }

    this.#store.write(db);
    this.#scheduler = fsrs(this.#store.getParameters());
    this.#sync();
    return this;
  }

  // List subjects and their chapters.
  subjects() {
    return [...this.#source.subjects].map((subject) => ({
      name: subject,
      chapters: [...this.#source.chapters].filter(
        (chapter) => chapter.subject === subject,
      ),
    }));
  }

  stats(filter) {
    const normalized = normalizeFilter(filter);
    return computeStats(this.#cards, this.#active, normalized);
  }

  filterCards(filter_string) {
    const filter = normalizeFilter(filter_string);

    if (filter.id) {
      const card = this.#cards.get(filter.id);
      return card ? [card] : [];
    }

    return [...this.#cards.values()].filter((card) =>
      matchesFilter(filter, card),
    );
  }

  cards(filter) {
    return this.filterCards(filter).map(publicCard);
  }

  // Review
  #pickNextCard(normalized_filter, excludeId = null) {
    const now = new Date().getTime();
    const learning = [];
    const review = [];
    const fresh = [];

    for (const [id, card] of this.#cards) {
      if (!this.#active.has(id) || id === excludeId) {
        continue;
      }
      if (!matchesFilter(normalized_filter, card)) {
        continue;
      }
      if (card.due.getTime() > now) {
        continue;
      }

      const item = { id, due: card.due.getTime() };

      if (card.state === State.Learning || card.state === State.Relearning) {
        learning.push(item);
      } else if (card.state === State.Review) {
        review.push(item);
      } else {
        fresh.push(item);
      }
    }

    const pick = (items) => {
      if (items.length === 0) {
        return null;
      }
      items.sort((a, b) => a.due - b.due || a.id.localeCompare(b.id));
      return this.#cards.get(items[0].id) ?? null;
    };

    return pick(learning) || pick(review) || pick(fresh);
  }

  // Save changes made by ts-fsrs
  #applyCard(updated) {
    const id = updated.id;
    const existing = this.#cards.get(id);
    const card = { ...existing, ...updated, id };

    this.#cards.set(id, card);
    this.#store.setCards(this.#cards);
    return card;
  }

  review(filter) {
    const normalized = normalizeFilter(filter);

    return new ReviewSession({
      pickNext: (excludeId) => this.#pickNextCard(normalized, excludeId),
      repeat: (card) => this.#scheduler.repeat(card, new Date()),
      next: (card, rating) => this.#scheduler.next(card, new Date(), rating),
      apply: (card) => this.#applyCard(card),
      toPublic: (card) => publicCard(card),
    });
  }
}

function isValidScheduled(card) {
  return (
    Number.isInteger(card.state) &&
    card.state >= State.New &&
    card.state <= State.Relearning &&
    card.due instanceof Date &&
    !Number.isNaN(card.due.getTime()) &&
    typeof card.stability === "number" &&
    typeof card.difficulty === "number"
  );
}

// What should be updated from source
function contentOf(raw) {
  return {
    hash: raw.hash,
    direction: raw.direction,
    subject: raw.subject,
    chapter: raw.chapter,
    front: raw.front,
    back: raw.back,
    reversed: raw.reversed,
  };
}

function stateName(state) {
  if (state === State.Learning) {
    return "learning";
  }
  if (state === State.Review) {
    return "review";
  }
  if (state === State.Relearning) {
    return "relearning";
  }
  return "new";
}

function publicCard(card) {
  return {
    id: card.id,
    hash: card.hash,
    direction: card.direction,
    subject: card.subject,
    chapter: card.chapter,
    chapterId: `${card.subject}.${card.chapter}`,
    front: card.front,
    back: card.back,
    reversed: card.reversed,

    state: card.state,
    stateName: stateName(card.state),
    due: new Date(card.due),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsedDays: card.elapsed_days,
    scheduledDays: card.scheduled_days,
    reps: card.reps,
    lapses: card.lapses,
    learningSteps: card.learning_steps,
    lastReview: card.last_review ? new Date(card.last_review) : null,

    isNew: card.state === State.New,
    isDue: card.due.getTime() <= new Date().getTime(),
    // TODO: Add macros
  };
}
