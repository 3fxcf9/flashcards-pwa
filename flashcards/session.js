// Review session: owns the current card and advances after each rating

import { Rating } from "./vendor/ts-fsrs.mjs";

const RATING_NAMES = {
  [Rating.Again]: "again",
  [Rating.Hard]: "hard",
  [Rating.Good]: "good",
  [Rating.Easy]: "easy",
};

const RATING_VALUES = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
  1: Rating.Again,
  2: Rating.Hard,
  3: Rating.Good,
  4: Rating.Easy,
};

// `1..4` or `"again" | "hard" | "good" | "easy"` (case-insensitive)
function normalizeRating(rating) {
  if (!(rating in RATING_VALUES)) {
    throw new Error(
      `Invalid rating "${rating}"; expected 1-4 or "again" | "hard" | "good" | "easy".`,
    );
  }
  return RATING_VALUES[rating];
}

export class ReviewSession {
  #ctx; // pickNext, repeat, next, apply, toPublic
  #current = null;
  #lastRatedId = null;
  #reviewed = 0;
  #ratings = { again: 0, hard: 0, good: 0, easy: 0 };
  #startedAt;

  constructor(ctx) {
    this.#ctx = ctx;
    this.#startedAt = new Date();
    this.#advance();
  }

  // The card to review now or `null` when the session is done.
  get current() {
    return this.#current ? this.#ctx.toPublic(this.#current) : null;
  }

  get done() {
    return this.#current === null;
  }

  // Stats for this session
  get reviewed() {
    return this.#reviewed;
  }
  get ratings() {
    return { ...this.#ratings };
  }
  get startedAt() {
    return this.#startedAt;
  }

  rate(rating) {
    if (!this.#current) {
      throw new Error("No current card to rate.");
    }

    const value = normalizeRating(rating);
    const result = this.#ctx.next(this.#current, value);
    const updated = this.#ctx.apply(result.card);

    this.#ratings[RATING_NAMES[value]] += 1;
    this.#reviewed += 1;
    this.#lastRatedId = this.#current.id;
    this.#advance();

    return {
      card: this.#ctx.toPublic(updated),
      due: new Date(updated.due),
      next: this.#current ? this.#ctx.toPublic(this.#current) : null,
    };
  }

  preview(rating) {
    if (!this.#current) {
      return null;
    }

    const results = this.#ctx.repeat(this.#current);

    const previewFor = (value) => {
      const card = results[value].card;
      return {
        due: new Date(card.due),
        stability: card.stability,
        difficulty: card.difficulty,
        state: card.state,
      };
    };

    if (rating != null) {
      return previewFor(normalizeRating(rating));
    }

    return Object.fromEntries(
      Object.keys(RATING_NAMES).map((value) => [value, previewFor(value)]),
    );
  }

  #advance() {
    const card = this.#ctx.pickNext(this.#lastRatedId);
    this.#current = card;
  }
}
