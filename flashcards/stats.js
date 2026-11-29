import { State } from "./vendor/ts-fsrs.mjs";
import { matchesFilter } from "./filter.js";

function emptyCounts() {
  return {
    total: 0,
    new: 0,
    learning: 0,
    review: 0,
    relearning: 0,
    due: 0,
    notDue: 0,
    dueNew: 0,
    dueLearning: 0,
    dueReview: 0,
    dueRelearning: 0,
  };
}

function addToCounts(counts, state, due) {
  counts.total += 1;

  if (state === State.New) {
    counts.new += 1;
  } else if (state === State.Learning) {
    counts.learning += 1;
  } else if (state === State.Review) {
    counts.review += 1;
  } else if (state === State.Relearning) {
    counts.relearning += 1;
  }

  if (!due) {
    counts.notDue += 1;
    return;
  }

  counts.due += 1;

  if (state === State.New) {
    counts.dueNew += 1;
  } else if (state === State.Learning) {
    counts.dueLearning += 1;
  } else if (state === State.Review) {
    counts.dueReview += 1;
  } else if (state === State.Relearning) {
    counts.dueRelearning += 1;
  }
}

// Compute stats for the active cards matching `filter`.
export function computeStats(cards, active, filter) {
  const nowMs = new Date().getTime();
  const root = emptyCounts();

  const subjects = new Map();

  for (const id of active) {
    const card = cards.get(id);
    if (!card || !matchesFilter(filter, card)) {
      continue;
    }

    const due = card.due.getTime() <= nowMs;
    addToCounts(root, card.state, due);

    let subject = subjects.get(card.subject);
    if (!subject) {
      subject = { name: card.subject, ...emptyCounts(), chapters: new Map() };
      subjects.set(card.subject, subject);
    }
    addToCounts(subject, card.state, due);

    let chapter = subject.chapters.get(card.chapter);
    if (!chapter) {
      chapter = {
        name: card.chapter,
        id: `${card.subject}.${card.chapter}`,
        ...emptyCounts(),
      };
      subject.chapters.set(card.chapter, chapter);
    }
    addToCounts(chapter, card.state, due);
  }

  return {
    ...root,
    subjects: [...subjects.values()].map((subject) => ({
      ...subject,
      chapters: [...subject.chapters.values()],
    })),
  };
}
