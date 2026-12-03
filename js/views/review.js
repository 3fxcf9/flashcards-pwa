import { renderMath } from "../math.js";
import { getState, setState, subscribe } from "../store.js";

export function view() {
  return `
	<div class="modal">
		${content(getState())}
	</div>
	`;
}

function formatInterval(date) {
  const now = Date.now();
  const diffMs = new Date(date).getTime() - now;
  const minutes = Math.max(0, Math.round(diffMs / 60000));

  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = minutes / 60;
  if (hours < 24) {
    return `${Math.round(hours * 10) / 10}h`;
  }

  const days = hours / 24;
  if (days < 30) {
    return `${Math.round(days * 10) / 10}d`;
  }

  const months = days / 30;
  if (months < 12) {
    return `${Math.round(months * 10) / 10}mo`;
  }

  return `${Math.round((days / 365) * 10) / 10}y`;
}

function rating(preview) {
  window.rate = (rating) =>
    setState(({ review }) => {
      review.session.rate(rating);
      review.back = false;
      review.reviewing = !review.session.done;
    });

  return `
	<div class="rating">
		<button onclick="rate(1)">
			Again
			<small id="again-interval">${formatInterval(preview[1].due)}</small>
		</button>
		<button onclick="rate(2)">
			Hard
			<small id="hard-interval">${formatInterval(preview[2].due)}</small>
		</button>
		<button onclick="rate(3)">
			Good
			<small id="good-interval">${formatInterval(preview[3].due)}</small>
		</button>
		<button onclick="rate(4)">
			Easy
			<small id="easy-interval">${formatInterval(preview[4].due)}</small>
		</button>
	</div>
	`;
}

function content({ review, app, main }) {
  if (!review.reviewing) return;
  const stats = app.stats(main.search_query);
  const state = review.session.current.stateName;
  return `
		<div class="content">
			<div class="topbar">
				<span class="chapter-name">${review.session.current.subject} – ${review.session.current.chapter}</span>
				<span class="stats">
					<span class="new ${state == "new" ? "current" : ""}">${stats.dueNew}</span>
					<span class="learning ${state.endsWith("learning") ? "current" : ""}">${stats.dueLearning + stats.dueRelearning}</span>
					<span class="due ${state == "review" ? "current" : ""}">${stats.dueReview}</span>
				</span>
			</div>
			<div class="front">${review.session.current.front}</div>
			${review.back ? '<div class="back">' + review.session.current.back + "</div>" : ""}
		</div>
		${!review.back ? '<div class="flip" onclick="setState(({ review }) => review.back = true)">Show answer</div>' : rating(review.session.preview())}
		`;
}

export function postCreation() {
  subscribe((state) => {
    if (!state.review.reviewing) return;
    const modal = document.querySelector("#review-root .modal");
    modal.innerHTML = content(state);

    const current = state.review.session.current;
    const macros_js = state.app
      .subjects()
      .find((s) => s.name == current.subject)
      ?.chapters?.find((c) => c.name == current.chapter)?.macros;

    const macros = JSON.parse(
      eval(
        `${macros_js} JSON.stringify(typeof local_macros !== "undefined" ? local_macros : {})`,
      ),
    );
    renderMath(modal, macros);
  });

  subscribe((state) => {
    if (state.review.reviewing)
      document.querySelector("#review-root .modal").classList.add("visible");
    else
      document.querySelector("#review-root .modal").classList.remove("visible");
  });

  window.addEventListener("popstate", () =>
    setState((state) => {
      state.review.reviewing = false;
      state.review.session = null;
    }),
  );

  document.getElementById("review-root").addEventListener(
    "click",
    (e) =>
      e.currentTarget == e.target &&
      confirm("Stop reviewing?") &&
      setState((state) => {
        state.review.reviewing = false;
        state.review.session = null;
      }),
  );
}
