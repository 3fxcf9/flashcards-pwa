import { getState, setState } from "../store.js";

export function view() {
  const subjects = getState().app.subjects();

  let html = "<ul>";

  for (const subject of subjects) {
    html += `<li><details><summary><span data-query="<${subject.name}>">${subject.name}</span></summary><ul>`;

    for (const chapter of subject.chapters) {
      html += `<li data-query="<${subject.name}.${chapter.name}>">${chapter.name}</li>`;
    }

    html += "</ul></details>";
  }

  html += "</ul>";
  return html;
}

export function postCreation() {
  document.querySelectorAll("[data-query]").forEach((e) => {
    e.addEventListener("click", () => {
      setState((state) => (state.main.search_query = e.dataset.query));
    });
  });
}
