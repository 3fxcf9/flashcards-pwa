import { getState, subscribe } from "./store.js";

import {
  view as reviewView,
  postCreation as reviewPostCreation,
} from "./views/review.js";
import {
  view as listView,
  postCreation as listPostCreation,
} from "./views/list.js";
import {
  view as mainView,
  postCreation as mainPostCreation,
} from "./views/main.js";
import { updatedView as tabsUpdatedView } from "./views/tabs.js";

document.getElementById("review-root").innerHTML = reviewView();
reviewPostCreation();

document.getElementById("list-root").innerHTML = listView();
listPostCreation();

document.getElementById("main-root").innerHTML = mainView();
mainPostCreation();

const tabsRoot = document.getElementById("tabs-root");
const a = tabsUpdatedView(getState());
console.log(a);
tabsRoot.innerHTML = a;
subscribe((state) => (tabsRoot.innerHTML = tabsUpdatedView(state)));
