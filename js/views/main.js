import { getState, setState, subscribe } from "../store.js";

export function view() {
  return `
	<div class="head">
		<input id="search-query" type="search" value="${getState().main.search_query}">
		<button id="start-review">Review</button>
	</div>
	<ul class="results">
		${resultListView(getState())}
	</ul>
	`;
}

function resultListView(state) {
  return state.app
    .cards(state.main.search_query)
    .map((c) => {
      return `
		<li class="card">
			<div class="front">${c.front}</div>
			<div class="back">${c.back}</div>
		</li>
	`;
    })
    .join("");
}

export function postCreation() {
  document
    .getElementById("search-query")
    .addEventListener("input", (e) =>
      setState((state) => (state.main.search_query = e.target.value)),
    );
  document.getElementById("start-review").addEventListener("click", () =>
    setState((state) => {
      state.review.reviewing = true;
      state.review.session = state.app.review(state.main.search_query);
      history.pushState({ modalOpen: true }, "");
    }),
  );

  subscribe((state) => {
    document.getElementById("search-query").value = state.main.search_query;
    document.querySelector("#main-root .results").innerHTML =
      resultListView(state);
  });
}
