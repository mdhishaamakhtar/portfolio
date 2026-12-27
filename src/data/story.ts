/**
 * The words of the story page, one chapter to a screen. Facts only: anything
 * he hasn't said or confirmed stays out, however short that leaves a chapter.
 */
import { slug } from "../lib/anchors";

export interface Chapter {
  id: string;
  /** Its name, also shown on the button that leads to it. */
  title: string;
  /** What that button calls it, if the name is too long for a phone. */
  short?: string;
  when?: string;
  text: string[];
  /** The line under the drawing: what to do with it. */
  hint?: string;
}

export const chapters: Chapter[] = [
  {
    id: "start",
    title: "My story",
    text: [
      "It starts in Calcutta and runs along one line. Press Next to follow it.",
    ],
    hint: "Tap the bridge to light it.",
  },
  {
    id: "calcutta",
    title: "Calcutta",
    when: "2011, or so",
    text: [
      "I was born here in 2001, the older of two brothers. The school carpool had the radio on, and at home my mother’s songs played on the TV. I loved all of it.",
    ],
    hint: "Tap to drive home, or drag the car.",
  },
  {
    id: "loud",
    title: "Then it got loud",
    when: "Eighth grade, or ninth",
    text: [
      "I was lying down, and “Numb” by Linkin Park came on. Oh my god, this is so great.",
      "After that it was Guns N’ Roses, Metallica, the Beatles and, above all, Led Zeppelin. In tenth grade I picked up a guitar. I quit within six months.",
    ],
    hint: "Tap the line to turn it up.",
  },
  {
    id: "words",
    title: "The words",
    text: [
      "I was always listening to the lyrics. It’s why I love “Stairway to Heaven”. Later I went back to Bollywood, then found qawwali, and the words were just as good. That’s how I got to Urdu.",
      "At school it had been Robert Frost: “Birches”, and “Stopping by Woods on a Snowy Evening”.",
    ],
    hint: "Birches. Tap for a breeze.",
  },
  {
    id: "vellore",
    title: "Vellore",
    when: "2019",
    text: [
      "I went to VIT to study computer science, and the student developer club became my base.",
    ],
    hint: "Five things I built there. Tap one.",
  },
  {
    id: "jobs",
    title: "Odd jobs",
    when: "Still in college",
    text: [
      "There were a few internships and some freelance work. At Trademarkia I built a search API for trademarks, and alerts for when something legal happened to one.",
    ],
    hint: "Tap to skip the stone along.",
  },
  {
    id: "groww",
    title: "Groww",
    when: "2022",
    text: [
      "I joined as an intern at twenty, still in my third year. I had touched a lot of languages and gone deep in none of them. I’m still here, on my fourth team.",
    ],
    hint: "Four teams, in order. Tap one.",
  },
  {
    id: "platform",
    title: "One platform",
    text: [
      "The Customer Engagement Platform is where I’ve done most of my work. It began with push notifications, and I’ve worked on it end to end since. Lately I’ve helped open it up, so every team can run its own campaigns.",
    ],
    hint: "Tap a channel to send something.",
  },
  {
    id: "again",
    title: "Learning to code again",
    short: "Learning again",
    text: [
      "I learnt to write code by hand. Then AI came along, and I had to learn how to work all over again. Now I use it to learn faster and to build faster.",
    ],
    hint: "Tap to lay a brick.",
  },
  {
    id: "making",
    title: "I make things",
    text: [
      "I like making things. There are ten of them on this site, and I’m not done.",
    ],
  },
  {
    id: "harf",
    title: "Harf",
    when: "May 2026",
    text: [
      "This is the one that got big. Vaniya and I started with a single post, and more than seventy thousand people follow along now.",
      "I do the tech and the design: the website, the posts, and a shop I built with AI, payments and all.",
    ],
    hint: "Three letters. Tap to join them.",
  },
  {
    id: "dars",
    title: "Dars, Volume One",
    short: "Dars",
    when: "October 2026",
    text: [
      "Then we wrote a book. The shop has sold about ₹50,000 worth of them. Next I want live video classes.",
    ],
    hint: "Tap to turn the pages.",
  },
  {
    id: "bi",
    title: "Bi, and proud of it",
    short: "Bi",
    text: [],
    hint: "Tap it. It dances.",
  },
  {
    id: "guitar",
    title: "The guitar, again",
    when: "Late 2026",
    text: [
      "I picked the guitar up again. This time I’ve been at it consistently, classes and all.",
      "Someday I’d love to play Clapton, Page, Gilmour, Slash and Frusciante, and “Fade to Black”. And strum modern Bollywood, singing along.",
    ],
    hint: "Tap for “Abhi Abhi”, my favourite, on my guitars.",
  },
  {
    id: "next",
    title: "Who knows",
    text: [
      "Harf full time, maybe. A lot more of the world, definitely. The rest I’ll find out, one thing at a time.",
    ],
    hint: "Scribble anything, anywhere.",
  },
];

/** What the five loops in the Vellore chapter stand for. */
export const built = [
  { name: "Hermes", line: "Live quizzes for a room full of people." },
  { name: "Keats", line: "An app for reading books together." },
  {
    name: "SocioCredz",
    line: "Give your loyalty points to an NGO. It won a 24-hour hackathon.",
  },
  {
    name: "Iris",
    line: "A first go at joining any two Wikipedia pages.",
  },
  {
    name: "Captions",
    line: "Sign language, captioned live from an ordinary webcam.",
  },
];

/** The teams at Groww, in the order he joined them. */
export const stops = [
  {
    name: "Core team",
    line: "Tools for other developers. The job runner I started is now the main one at Groww.",
  },
  {
    name: "Insurance",
    line: "Groww was building an insurance product, and I was on it until it was closed down.",
  },
  {
    name: "Data platform",
    line: "I learnt how Apache Pinot works on the inside, and got it running smoothly.",
  },
  {
    name: "Customer engagement",
    line: "Where I am now. It gets its own page: press Next.",
  },
];

/** What the platform sends, and what he did for each. */
export const channels = [
  {
    name: "Push",
    line: "Where it all began, for everyone and for one person at a time.",
  },
  { name: "Email", line: "The same campaigns, in your inbox." },
  { name: "WhatsApp", line: "The same campaigns, on WhatsApp." },
  {
    name: "Stories",
    line: "News and stock alerts, on stories and the feed, as they happen.",
  },
  {
    name: "Journeys",
    line: "Campaigns that follow each person, one step at a time.",
  },
  {
    name: "MF Prime",
    line: "Fund recommendations the moment someone acts. Around two million a day.",
  },
];

/** The three he owns. Each `id` is what it is heard on, in `sound.ts`. */
export const guitars = [
  { id: "electric", name: "PRS" },
  { id: "martin", name: "Fender" },
  { id: "spanish", name: "Yamaha" },
] as const;

/** What each tap lays, on the page about learning to code again. */
export const bricks: {
  lay: number;
  line?: string;
  straighten?: boolean;
  /** Which set of guitars is playing from here. */
  guitars?: number;
}[] = [
  { lay: 1, line: "By hand, one at a time." },
  { lay: 1 },
  { lay: 1 },
  { lay: 1 },
  { lay: 4, line: "Then AI turned up to help.", guitars: 1 },
  { lay: 5, line: "It was quick, and it was a mess." },
  {
    lay: 10,
    line: "I learnt how to work with it.",
    straighten: true,
    guitars: 2,
  },
  { lay: 13, line: "And now we build together.", guitars: 3 },
  { lay: 14, line: "It’s how I built Harf’s shop." },
];

/** Things made, each a drawing in one stroke. */
export const made = [
  {
    name: "Hermes",
    line: "Live quizzes. I built it in college, and this year I built it again, properly.",
    d: "M0 240H280V172H360V112H382L382 108L388 88L371 75L393 74L400 54L407 74L429 75L412 88L418 108L400 96L382 108L382 112H440V194H520V240H280H800",
  },
  {
    name: "Iris",
    line: "Finds a path between any two Wikipedia pages. Version two is all mine.",
    d: "M0 240H200V112H262L286 136V240H200H286V184C330 110 366 116 384 168C402 226 440 236 466 184C480 156 500 150 514 184V240V112H576L600 136V240H514H800",
  },
  {
    name: "Milo",
    line: "A workout log you can talk to.",
    d: "M0 240H260V222H230V190H214V160H230V128H260V108H300V164H500V108H540V128H570V160H586V190H570V222H540V240H500V186H300V240H260V128V240H540V128V240H800",
  },
  {
    name: "Hatch",
    line: "Schedule an email for years from now.",
    d: "M0 240H260V80H540L400 175L260 80V240H540V80V240H800",
  },
  {
    name: "Nexia",
    line: "A slambook that remembers who hates mushrooms.",
    d: "M0 240H262V104C302 86 368 86 400 108C432 86 498 86 538 104V240C498 222 432 222 400 240C368 222 302 222 262 240C302 222 368 222 400 240V160q-10 -9 -20 0q-10 9 -20 0q-10 -9 -20 0q-10 9 -20 0q10 9 20 0q10 -9 20 0q10 9 20 0q10 -9 20 0V196Q432 210 468 196C428 172 432 138 452 138C463 138 468 148 468 156C468 148 473 138 484 138C504 138 508 172 468 196Q432 210 400 196V108V240C432 222 498 222 538 240H800",
  },
  {
    name: "Stochastick",
    line: "Flappy Bird on real stock charts.",
    d: "M0 240H200V215H184V165H200V140V165H216V215H200L270 205V175H254V120H270V95V120H286V175H270L340 215V190H324V140H340V120V140H356V190H340L410 170V140H394V80H410V55V80H426V140H410L480 150V120H464V70H480V40V70H496V120H480L560 205V180H544V110H560V90V110H576V180H560V240H800",
  },
  {
    name: "java2go",
    line: "I struggled with Go, so I wrote a guide for the next Java developer.",
    d: "M0 240H345C312 225 300 185 300 120H480V145C540 138 535 212 471 205C477 185 480 165 480 145C480 190 468 225 435 240H345H800",
  },
  {
    name: "Namastay",
    line: "Plan your first trip to India by swiping.",
    d: "M0 240H296a26 26 0 1 0 -0.1 0H498a23 23 0 1 0 -0.1 0V217L474 165L448 213H337A41 41 0 0 0 255 213H238V146C238 104 246 88 274 84H424C444 84 450 92 456 106L480 154L474 165H404V108H284V165H404V213H448L474 165L498 217V240H800",
  },
  {
    name: "Jury Duty",
    line: "Finds out if your labels can be trusted.",
    d: "M0 240H352L372 220H400V92H280L246 170H314A34 30 0 0 1 246 170H314L280 92H520L486 170H554A34 30 0 0 1 486 170H554L520 92H400V72V220H428L448 240H352H800",
  },
  {
    name: "Placeholder",
    line: "A short link for anything you paste.",
    d: "M0 240H300H392A40 40 0 0 0 392 160H300A40 40 0 0 0 300 240V226H392A26 26 0 0 0 392 174H300A26 26 0 0 0 300 226V240H412H504A40 40 0 0 0 504 160H412A40 40 0 0 0 412 240V226H504A26 26 0 0 0 504 174H412A26 26 0 0 0 412 226V240H800",
  },
].map((thing) => ({ ...thing, href: `/#${slug(thing.name)}` }));
