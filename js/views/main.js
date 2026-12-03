import { renderMath } from "../math.js";
import { getState, setState, subscribe } from "../store.js";

function statsHTML(state) {
  const stats = state.app.stats(state.main.search_query);
  return `<span class="new">${stats.dueNew}</span><span class="learning">${stats.dueLearning + stats.dueRelearning}</span><span class="due">${stats.dueReview}</span>`;
}

export function view() {
  const state = getState();
  return `
	<div class="head">
		<div>
			<input id="search-query" type="search" value="${state.main.search_query}">
			<span class="stats">${statsHTML(state)}</span>
		</div>
		<button id="start-review">Review</button>
	</div>
	<ul class="results">
		${resultListView(state)}
	</ul>
	`;
}

function resultListView(state) {
  const results = state.app.cards(state.main.search_query);
  const groups = {};

  for (const result of results) {
    const key = result.subject + "." + result.chapter;
    if (key in groups) groups[key].push(result);
    else groups[key] = [result];
  }

  let html = "";
  for (const group of Object.values(groups)) {
    html += `<li class="group" data-subject="${group[0].subject}" data-chapter="${group[0].chapter}">
		<div class="group-name">
		  <span class="chapter">${group[0].chapter}</span>
		  <span class="subject">${group[0].subject}</span>
		</div>
		<ul>`;
    html += group
      .map((c) => {
        return `
		<li class="card">
			<div class="front">${c.front}</div>
			<div class="back">${c.back}</div>
		</li>
	`;
      })
      .join("");
    html += "</ul></li>";
  }
  return html;
}

let mathObserver = null;

function observeMathGroups(state, groups) {
  const container = document.querySelector("#main-root");
  mathObserver?.disconnect();
  mathObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        renderMathGroup(state, entry.target);
        observer.unobserve(entry.target); // render once
      }
    },
    {
      root: container,
      rootMargin: "300px 0px",
    },
  );
  groups.forEach((g) => mathObserver.observe(g));
}

function renderMathGroup(state, group) {
  const macros_js = state.app
    .subjects()
    .find((s) => s.name == group.dataset.subject)
    ?.chapters?.find((c) => c.name == group.dataset.chapter)?.macros;

  const macros = JSON.parse(
    eval(
      `${macros_js} JSON.stringify(typeof local_macros !== "undefined" ? local_macros : {})`,
    ),
  );
  renderMath(group, macros);
}

const nextPaint = () =>
  new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

export function postCreation() {
  document
    .getElementById("search-query")
    .addEventListener("input", (e) =>
      setState((state) => (state.main.search_query = e.target.value)),
    );
  document.getElementById("start-review").addEventListener("click", () =>
    setState((state) => {
      state.review.reviewing = true;
      state.review.back = false;
      state.review.session = state.app.review(state.main.search_query);
      history.pushState({ modalOpen: true }, "");
    }),
  );
  observeMathGroups(getState(), document.querySelectorAll("#main-root .group"));

  subscribe(async (state) => {
    document.getElementById("search-query").value = state.main.search_query;
    document.querySelector("#main-root .stats").innerHTML = statsHTML(state);

    const results = document.querySelector("#main-root .results");

    results.classList.add("rendering");
    await nextPaint();
    results.innerHTML = resultListView(state);

    const groups = [...results.querySelectorAll(".group")];
    const limit = results.getBoundingClientRect().bottom + 300;

    const visible = groups.filter((g) => g.getBoundingClientRect().top < limit);
    visible.forEach((g) => renderMathGroup(state, g));
    results.classList.remove("rendering");

    observeMathGroups(
      state,
      groups.filter((g) => !visible.includes(g)),
    );
  });
}
