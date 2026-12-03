import { Flashcards } from "../flashcards/flashcards.js";

const app = await Flashcards.load(
  "https://3fxcf9.github.io/mag1/flashcards.json",
  // "http://localhost:8080/flashcards.json",
);

const state = {
  app,
  active_tab: "list",

  main: {
    search_query: "",
  },

  review: {
    reviewing: false,
    back: false,
    content: "test",
  },

  settings: {},
};

const listeners = new Set();

export function getState() {
  return state;
}

export function setState(updater) {
  updater(state);

  listeners.forEach((callback) => callback(state));
}
window.setState = setState;

export function subscribe(callback) {
  listeners.add(callback);

  return () => listeners.delete(callback);
}
