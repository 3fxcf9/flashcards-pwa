import { md5 } from "./md5.js";

/**
 * Normalize the raw data into a collection of subjects, chapters and cards, the latter being assigned a unique id.
 *
 * - subjects: set of subjects name
 * - chapters: set of chapters {subject, name, macros}
 * - cards: map id => card {id, hash, direction, subject, chapter, front, back, reversed}
 */
export function normalizeSource(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(
      "Flashcard source must be an object mapping subjects to chapters.",
    );
  }

  const subjects = new Set();
  const chapters = new Set();
  const cards = [];
  const warnings = [];

  for (const [subject, subjectData] of Object.entries(data)) {
    if (!subjectData || typeof subjectData !== "object") {
      continue;
    }

    const rawChapters = subjectData.chapters;
    if (!rawChapters || typeof rawChapters !== "object") {
      continue;
    }

    subjects.add(subject);

    for (const [chapter, chapterData] of Object.entries(rawChapters)) {
      if (!chapterData || typeof chapterData !== "object") {
        continue;
      }

      chapters.add({
        subject,
        name: chapter,
        macros:
          typeof chapterData.macros === "string"
            ? chapterData.macros
            : undefined,
      });

      const rawCards = Array.isArray(chapterData.cards)
        ? chapterData.cards
        : [];

      for (const raw of rawCards) {
        if (
          !raw ||
          typeof raw !== "object" ||
          typeof raw.front !== "string" ||
          typeof raw.back !== "string"
        ) {
          warnings.push(`Skipped an invalid card in ${subject}.${chapter}.`);
          continue;
        }

        const hash = md5(raw.front);
        const reversed = raw.reversed === true || raw.reversed === "true";

        const normal = {
          hash,
          direction: "normal",
          subject,
          chapter,
          front: raw.front,
          back: raw.back,
          reversed,
        };

        cards.push(normal);

        if (reversed) {
          const reverse = {
            hash,
            direction: "reverse",
            subject,
            chapter,
            front: raw.back,
            back: raw.front,
            reversed: true,
          };

          cards.push(reverse);
        }
      }
    }
  }

  assignIds(cards);

  return {
    subjects,
    chapters,
    cards: new Map(cards.map((card) => [card.id, card])),
    warnings,
  };
}

// Give every card a unique id
function assignIds(cards) {
  const groups = new Map();

  for (const card of cards) {
    const base = `${card.hash}:${card.direction}`;
    const group = groups.get(base);
    if (group) {
      group.push(card);
    } else {
      groups.set(base, [card]);
    }
  }

  for (const group of groups.values()) {
    const base = `${group[0].hash}:${group[0].direction}`;

    if (group.length === 1) {
      group[0].id = base;
      continue;
    }

    group.forEach((card, index) => {
      card.id = index === group.length - 1 ? base : `${base}#${index + 1}`;
    });
  }
}
