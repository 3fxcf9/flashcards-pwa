import { setState, subscribe } from "../store.js";

export function view() {
  return `
	<div class="modal">
		<div class="content"></div>
		<div class="flip">flip</div>
		<div class="rating">1,2,3,4</div>
	</div>
	`;
}

export function postCreation() {
  subscribe((state) => {
    if (state.review.reviewing)
      document.querySelector(".modal").classList.add("visible");
    else document.querySelector(".modal").classList.remove("visible");
  });

  document
    .getElementById("review-root")
    .addEventListener(
      "click",
      (e) =>
        e.currentTarget == e.target &&
        setState((state) => (state.review.reviewing = false)),
    );

  subscribe((state) => {
    document.querySelector(".modal .content").innerHTML = state.review.content;
    if (state.review.back) {
      document.querySelector(".modal .flip").classList.remove("visible");
      document.querySelector(".modal .rating").classList.add("visible");
    } else {
      document.querySelector(".modal .flip").classList.add("visible");
      document.querySelector(".modal .rating").classList.remove("visible");
    }
  });
}
