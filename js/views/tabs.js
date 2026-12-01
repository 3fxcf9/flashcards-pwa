import { setState, subscribe } from "../store.js";

export function updatedView({ active_tab }) {
  const list_svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="24px" width="24px" fill="#1f1f1f"><path d="M7,9V7H21V9H7Zm0,4V11H21v2H7Zm0,4V15H21v2H7ZM4,9Q3.58,9 3.29,8.71T3,8Q3,7.57 3.29,7.29T4,7T4.71,7.29T5,8Q5,8.42 4.71,8.71T4,9Zm0,4q-0.42,0-0.71-0.29Q3,12.43 3,12t0.29-0.71T4,11t0.71,0.29T5,12T4.71,12.71T4,13Zm0,4q-0.42,0-0.71-0.29Q3,16.43 3,16t0.29-0.71T4,15t0.71,0.29T5,16T4.71,16.71T4,17Z"/></svg>';
  const search_svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="24px" width="24px" fill="#1f1f1f"><path d="M19.6,21l-6.3-6.3q-0.75,0.6-1.72,0.95T9.5,16q-2.72,0-4.61-1.89Q3,12.23 3,9.5Q3,6.77 4.89,4.89T9.5,3t4.61,1.89T16,9.5q0,1.1-0.35,2.07T14.7,13.3L21,19.6L19.6,21ZM9.5,14q1.88,0 3.19-1.31T14,9.5T12.69,6.31T9.5,5T6.31,6.31T5,9.5t1.31,3.19T9.5,14Z"/></svg>';
  return `
    <button onclick="nav('list')"${active_tab == "list" ? ' class="focus"' : ""}>
		${list_svg}
		<span>List</span>
	</button>
    <button onclick="nav('main')"${active_tab == "main" ? ' class="focus"' : ""}>
		${search_svg}
		<span>Search</span>
	</button>
  `;
}

window.nav = function (where) {
  setState((state) => (state.active_tab = where));
};

subscribe(({ active_tab }) => {
  document
    .querySelectorAll("[data-tab]")
    .forEach((e) => e.classList.remove("active"));
  document.querySelector(`[data-tab=${active_tab}]`).classList.add("active");
});
