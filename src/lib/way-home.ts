import type { Anchor } from "./anchors";

/** One link in the chain from a wrong address back to the first page. */
export interface Step {
  label: string;
  href?: string;
  /** What connects it to the step before. */
  note: string;
}

const LONGEST = 40;

/**
 * How many letters have to be added, dropped, changed or swapped with
 * their neighbour to turn one word into the other.
 */
export const editDistance = (a: string, b: string) => {
  let older: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (same ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        current[j] = Math.min(current[j], older[j - 2] + 1);
      }
    }
    older = previous;
    previous = current;
  }
  return previous[b.length];
};

const decode = (path: string) => {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
};

/** Letters and digits alone, so "Jury_Duty" and "jury-duty" are one word. */
const plain = (word: string) => word.toLowerCase().replace(/[^a-z0-9]/g, "");

/** The path as it is safe to show: no control characters, and not too long. */
const readable = (path: string) => {
  const letters = [...path.replace(/[\p{Cc}\p{Cf}]/gu, "")];
  return letters.length > LONGEST
    ? `${letters.slice(0, LONGEST - 1).join("")}…`
    : letters.join("");
};

const closest = (word: string, anchors: readonly Anchor[]) => {
  let best: { anchor: Anchor; distance: number } | undefined;
  for (const anchor of anchors) {
    for (const name of [anchor.id, anchor.label].map(plain)) {
      const distance = editDistance(word, name);
      // A third of the word may be wrong. Past that it's another word.
      const allowed = Math.max(1, Math.floor(name.length / 3));
      if (distance <= allowed && distance < (best?.distance ?? Infinity)) {
        best = { anchor, distance };
      }
    }
  }
  return best;
};

const COUNTS = ["", "One letter", "Two letters", "Three letters"];

/** The chain from the address that was asked for to the first page. */
export const wayHome = (path: string, anchors: readonly Anchor[]): Step[] => {
  const asked = decode(path.slice(0, 2000));
  const last = asked.split("/").filter(Boolean).pop() ?? "";
  // Without its extension, and no longer than any name could be.
  const word = plain(last.replace(/\.[a-z]+$/i, "")).slice(0, 60);
  const match = closest(word, anchors);

  const steps: Step[] = [
    { label: readable(asked), note: "The address you asked for." },
  ];
  if (match) {
    const { id, label, within } = match.anchor;
    const { distance } = match;
    steps.push({
      label,
      href: `/#${id}`,
      note: distance
        ? `${COUNTS[distance] ?? "A few letters"} away.`
        : "It has a place on the first page.",
    });
    if (within) {
      steps.push({
        label: within.label,
        href: `/#${within.id}`,
        note: `Where ${label} is.`,
      });
    }
  }
  steps.push({ label: "Home", href: "/", note: "Where everything starts." });
  return steps;
};
