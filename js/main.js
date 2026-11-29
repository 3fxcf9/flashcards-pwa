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

document.getElementById("review-root").innerHTML = reviewView();
reviewPostCreation();

document.getElementById("list-root").innerHTML = listView();
listPostCreation();

document.getElementById("main-root").innerHTML = mainView();
mainPostCreation();
