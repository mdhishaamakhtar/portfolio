/**
 * The 404 page's way home: a chain of links from the address that was asked
 * for back to the first page, after Iris. Without JavaScript the page keeps
 * the plain link this replaces.
 */
import type { Anchor } from "../lib/anchors";
import { wayHome } from "../lib/way-home";

const nav = document.querySelector<HTMLElement>("#way-home");

if (nav?.dataset.anchors) {
  const anchors: Anchor[] = JSON.parse(nav.dataset.anchors);
  const list = document.createElement("ol");

  for (const step of wayHome(location.pathname, anchors)) {
    const item = document.createElement("li");
    const name = document.createElement(step.href ? "a" : "bdi");
    // The address came from outside, so it only ever goes in as text.
    name.textContent = step.label;
    if (step.href) name.setAttribute("href", step.href);
    const note = document.createElement("span");
    note.textContent = step.note;
    item.append(name, note);
    list.append(item);
  }

  nav.replaceChildren(list);
}
