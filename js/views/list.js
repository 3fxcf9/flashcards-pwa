import { getState, setState } from "../store.js";

export function view() {
  const app = getState().app;

  let html = "<ul>";

  for (const subject of app.subjects()) {
    const subject_stats = app.stats(`<${subject.name}>`);
    html += `<li><details><summary><span data-query="<${subject.name}>"><span>${subject.name}</span><span class="stats"><span class="new">${subject_stats.new}</span><span class="learning">${subject_stats.learning}</span><span class="due">${subject_stats.due}</span></span></span></summary><ul>`;

    for (const chapter of subject.chapters) {
      const chapter_stats = subject_stats.subjects
        .find((s) => (s.name = subject.name))
        .chapters.find((c) => (c.name = chapter.name));
      html += `<li data-query="<${subject.name}.${chapter.name}>"><span><span>${chapter.name}</span><span class="stats"><span class="new">${chapter_stats.new}</span><span class="learning">${chapter_stats.learning}</span><span class="due">${chapter_stats.due}</span></span></span></li>`;
    }

    html += "</ul></details>";
  }

  html += "</ul>";
  return html;
}

export function postCreation() {
  document.querySelectorAll("[data-query]").forEach((e) => {
    e.addEventListener("click", () => {
      setState((state) => {
        state.main.search_query = e.dataset.query;
        state.active_tab = "main";
      });
    });
  });
}
