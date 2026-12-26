/**
 * What the Easter eggs say. None of it is on the page until someone sets
 * one off; DESIGN.md lists them and how.
 */

/** Printed in the browser's console, for whoever opens it. */
export const hello = {
  greeting: "Hello, and welcome backstage.",
  body: "I’m a backend engineer, so this is the part of the site I feel most at home in. If you do too, I’d like to hear what you’re building:",
  more: "Before you go, try journeys.flush()",
};

/**
 * What journeys.flush() prints, where one block in a bar is one minute, and
 * the two lines shown on the page when someone taps Groww three times.
 */
export const journeys = {
  story: [
    "Journeys is part of the platform I work on at Groww. It works in micro-batches: things collect for a while, then go out together.",
    "Arrive just after a batch has left, and you wait for the next one. That wait could be an hour. I got it down to five minutes.",
  ],
  before: {
    label: "Then",
    minutes: 60,
    line: "Journeys works in micro-batches. One used to leave every hour.",
  },
  after: {
    label: "Now ",
    minutes: 5,
    line: "I got that down to every five minutes.",
  },
  key: "One block is one minute.",
  result: "Flushed.",
};

/** Arrives at the foot of the window once someone has been here a while. */
export const delivery = {
  onTime: "Scheduled five minutes ago, delivered on time.",
  /** For when it fell due while the tab was in the background. */
  late: "Scheduled for five minutes after you got here. It waited for you to come back.",
  after: { name: "Hatch", href: "/#hatch", rest: " does the same for email." },
};

/** The top of robots.txt. Plain ASCII, so any parser is happy with it. */
export const robotsNote = [
  "If you're a person, hello. Not many people look in here, and I'm glad you did.",
  "Nothing is off limits: robots can go anywhere on this site, and so can you.",
];
