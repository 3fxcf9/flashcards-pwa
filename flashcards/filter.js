export function normalizeFilter(filter) {
  const value = filter.trim();

  if (!value) {
    return { subjects: [], search: null, id: null };
  }

  if (value.startsWith("#")) {
    return { subjects: [], search: null, id: value.slice(1) };
  }

  const subjects = [...value.matchAll(/<([^>]+)>/g)].map(
    ([, subject]) => subject,
  );

  const search = value.replace(/<[^>]+>/g, "").trim() || null;

  return { subjects, search, id: null };
}

// filter: normalized filter
export function matchesFilter(filter, card) {
  // subject[.chapter] constraints
  if (filter.subjects.length) {
    const matchesSubjects = filter.subjects.every((entry) => {
      const [subject, chapter] = entry.split(".", 2);

      return card.subject == subject && (!chapter || card.chapter == chapter);
    });

    if (!matchesSubjects) return false;
  }

  // Search text
  if (filter.search) {
    const query = filter.search.toLowerCase();

    if (
      !card.front.toLowerCase().includes(query) &&
      !card.back.toLowerCase().includes(query)
    )
      return false;
  }

  return true;
}
