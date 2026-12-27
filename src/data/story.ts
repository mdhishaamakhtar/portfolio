/**
 * The words of the story page, one chapter to a screen. Facts only: anything
 * he hasn't said or confirmed stays out, however short that leaves a chapter.
 */
import { slug } from "../lib/anchors";

export interface Chapter {
  id: string;
  /** Its name, also shown on the button that leads to it. */
  title: string;
  /** What that button calls it, if the name is long. */
  short?: string;
  when?: string;
  text: string[];
  /** The line under the drawing, until the first tap. */
  hint: string;
}

/** What is said under the drawing once something has been tapped. */
export interface Caption {
  name: string;
  line: string;
}

export const chapters: Chapter[] = [
  {
    id: "start",
    title: "My story",
    text: ["It starts in Calcutta and runs along one line. Follow it."],
    hint: "Tap anywhere to light the bridge.",
  },
  {
    id: "calcutta",
    title: "Calcutta",
    when: "2001",
    text: [
      "I was born here, the older of two brothers. It was a simple childhood. Plenty of kids had a class for every evening of the week. I didn’t.",
      "From third grade until seventh or eighth, my dad was posted two or three hours outside the city. We spent weekends at his government quarters, and the quarters were for playing.",
    ],
    hint: "Tap anywhere to drive out of town.",
  },
  {
    id: "why",
    title: "Why?",
    text: [
      "I asked a lot of questions. In class, in coaching, in tuition, wherever there was someone who might know.",
      "I watched a lot of sport and played very little. There was a video game phase. It didn’t stick.",
      "More than anything, I wanted to understand the world around me. It’s why I took science. That, and an Indian family, where you become an engineer or a doctor.",
    ],
    hint: "Tap. The question keeps changing shape.",
  },
  {
    id: "loud",
    title: "Then it got loud",
    short: "Loud",
    when: "Eighth grade, or ninth",
    text: [
      "Nobody in my family plays music. I was drawn to it anyway. The carpool had the radio on, and at home my mother’s songs played on the TV.",
      "Then I was lying down one day and “Numb” by Linkin Park came on. Oh my god, this is so great.",
      "Guns N’ Roses, Metallica, the Beatles and, above all, Led Zeppelin. In tenth grade I picked up a guitar. I quit within six months.",
    ],
    hint: "Tap anywhere to turn it up.",
  },
  {
    id: "words",
    title: "The words",
    text: [
      "At school it was Robert Frost: “Birches”, and “Stopping by Woods on a Snowy Evening”.",
      "In songs it was the lyrics. I was always listening to them, which is why I love “Stairway to Heaven”.",
      "Later I went back to Bollywood, then found qawwali, and the words were just as good. That’s how I got to Urdu.",
    ],
    hint: "Tap anywhere for a breeze.",
  },
  {
    id: "vellore",
    title: "Vellore",
    when: "2019",
    text: [
      "College was VIT, in Vellore, for computer science.",
      "The student developer club became my base, and I became the person who builds the backend. I still am.",
    ],
    hint: "Five things I built there. Tap.",
  },
  {
    id: "jobs",
    title: "Odd jobs",
    when: "Still in college",
    text: [
      "A few internships, and some freelance work.",
      "At Trademarkia I built a search API for trademarks, and alerts for when something legal happened to one. Trademarks lead more eventful lives than you’d think.",
    ],
    hint: "Tap to skip the stone along.",
  },
  {
    id: "groww",
    title: "Groww",
    when: "2022",
    text: [
      "I joined as an intern at twenty, still in my third year. I had touched a lot of languages and gone deep in none of them.",
      "Four teams later, I’m still here.",
    ],
    hint: "Four teams. Tap for the next stop.",
  },
  {
    id: "platform",
    title: "One platform",
    text: [
      "When Groww has something to tell you, it goes through the Customer Engagement Platform. Most of my work is in here.",
      "It began with push notifications, and I’ve worked on it end to end since. Lately I’ve helped open it up, so every team can run its own campaigns.",
    ],
    hint: "Tap to send something out.",
  },
  {
    id: "again",
    title: "Learning to code again",
    short: "Learning again",
    text: [
      "I learnt to write code by hand. Then AI came along, and I had to learn how to work all over again.",
      "So I did. Now I use it to learn faster and to build faster.",
    ],
    hint: "Tap to lay a brick.",
  },
  {
    id: "asking",
    title: "Still asking why",
    short: "Still asking",
    text: [
      "The kid who wanted to understand the world grew up, and the world turned out to be mostly people.",
      "So I ask about them now. Why are people the way they are? Why are things the way they are?",
      "Asking changed me. Most of the work I’ve done on myself is in how I am with people. I made a bunch of friends on the way.",
    ],
    hint: "Tap. I didn’t work this out alone.",
  },
  {
    id: "making",
    title: "I make things",
    text: [
      "I like making things. Some of them are useful. One is Flappy Bird on a stock chart.",
      "There are ten on this site, and I’m not done.",
    ],
    hint: "Ten things, one stroke each. Tap.",
  },
  {
    id: "harf",
    title: "Harf",
    when: "May 2026",
    text: [
      "This is the one that got big.",
      "Vaniya and I wanted to make Urdu fun for everyone, and started with a single post. More than seventy thousand people follow along now.",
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
      "Then we wrote a book. It teaches Urdu from the letters up.",
      "The shop has sold about ₹50,000 worth of copies so far. Next I want to do live video classes.",
    ],
    hint: "Tap to turn the page.",
  },
  {
    id: "bi",
    title: "Bi, and proud of it",
    short: "Bi",
    text: [],
    hint: "Tap anywhere. It dances.",
  },
  {
    id: "guitar",
    title: "The guitar, again",
    short: "Guitar, again",
    when: "Late 2026",
    text: [
      "Nobody in my family plays music. I’m working on it.",
      "The first time, in tenth grade, I lasted six months. About nine years later I picked the guitar up again, and this time I’ve been consistent, classes and all.",
      "Someday I’d love to play like Clapton, Page, Gilmour, Slash and Frusciante, and get through “Fade to Black”. For now, my favourite thing to play is “Abhi Abhi”.",
    ],
    hint: "Tap anywhere to hear a bar.",
  },
  {
    id: "next",
    title: "Who knows",
    text: [
      "Harf full time, maybe. A lot more of the world, definitely. The rest I’ll find out, one thing at a time.",
      "The line isn’t finished.",
    ],
    hint: "Scribble or tap anywhere.",
  },
];

/** The two ends of the drive. */
export const drive = {
  there: "The weekend. Nothing on the timetable.",
  back: "And back, in time for Monday.",
};

/** What the question turns into, in the order of `ASKED` in `shapes.ts`. */
export const asked: Caption[] = [
  { name: "Cricket", line: "Loved watching it. Never that keen on playing." },
  { name: "Football", line: "Same story, bigger ball." },
  { name: "Tennis", line: "Loved watching this too. You see the pattern." },
  {
    name: "Cartoons",
    line: "Naruto, Doraemon, Ninja Hattori. Serious research.",
  },
  { name: "Medicine", line: "I really wanted this, for a while." },
  { name: "Engineering", line: "What I picked. JEE prep and all." },
  { name: "Why?", line: "It always came back to this." },
];

/** What is said on the pages where every tap does the same thing. */
export const said = {
  loud: "Louder.",
  words: "“One could do worse than be a swinger of birches.”",
  jobs: "Short hops, one after another.",
  dars: "A dars is a lesson. This is the first.",
  guitar: "“Abhi Abhi”, on my own three guitars.",
};

/** What the five loops in the Vellore chapter stand for. */
export const built: Caption[] = [
  { name: "Hermes", line: "Live quizzes for a room full of people." },
  { name: "Keats", line: "An app for reading books together." },
  {
    name: "SocioCredz",
    line: "Give your loyalty points to an NGO. It won a 24-hour hackathon.",
  },
  { name: "Iris", line: "My first go at joining any two Wikipedia pages." },
  {
    name: "Captions",
    line: "Sign language, captioned live from an ordinary webcam. It became a paper.",
  },
];

/** The teams at Groww, in the order he joined them. */
export const stops: Caption[] = [
  {
    name: "Core team",
    line: "Tools for other developers. A job runner I started is now Groww’s main one.",
  },
  {
    name: "Insurance",
    line: "An insurance product that was never released. I was on it until it closed.",
  },
  {
    name: "Data platform",
    line: "Where I learnt Apache Pinot from the inside, and got it to behave.",
  },
  {
    name: "Customer engagement",
    line: "Where I am now. It gets the next page to itself.",
  },
];

/** What the platform sends, and what he did for each. */
export const channels: Caption[] = [
  {
    name: "Push",
    line: "Where it began. One message for everyone, or one just for you.",
  },
  { name: "Email", line: "The same campaigns, in your inbox." },
  { name: "WhatsApp", line: "And again, in the app you actually open." },
  {
    name: "Stories",
    line: "News and stock alerts on stories and the feed, as they happen.",
  },
  {
    name: "Journeys",
    line: "Campaigns that follow each person, step by step. The batch window went from an hour to five minutes.",
  },
  {
    name: "MF Prime",
    line: "Fund recommendations the moment you act. Around two million a day.",
  },
];

/** What each tap lays, on the page about learning to code again. */
export const bricks: {
  lay: number;
  line: string;
  /** Everything laid so far falls into line. */
  straighten?: boolean;
  /** How many more guitars have joined. */
  joined: number;
}[] = [
  { lay: 1, line: "By hand, one brick at a time.", joined: 0 },
  { lay: 1, line: "By hand, one brick at a time.", joined: 0 },
  { lay: 1, line: "By hand, one brick at a time.", joined: 0 },
  { lay: 6, line: "Then AI turned up, with a lot of bricks.", joined: 1 },
  { lay: 9, line: "Quick. Also a mess.", joined: 1 },
  {
    lay: 8,
    line: "So I learnt how to work with it.",
    straighten: true,
    joined: 2,
  },
  { lay: 12, line: "Now we build together.", joined: 3 },
  { lay: 12, line: "This is how Harf’s shop got built.", joined: 3 },
];

/** Who joins the question, one to a tap, and then all of them together. */
export const joins = [
  "Living on my own, and working it out.",
  "The people in my life.",
  "Politics. Why people believe what they believe.",
  "Travel, to see how it looks from elsewhere.",
  "Plans made on the spot.",
  "Same question as the kid’s. More people in it.",
];

/** The three letters, before and after. */
export const letters = {
  apart: "Bari he, re, fe. Read them from the right.",
  joined: "Harf. It means letter, the thing every word starts with.",
};

/** The three he owns. Each `id` is what it is heard on, in `sound.ts`. */
export const guitars = [
  { id: "electric", name: "PRS" },
  { id: "martin", name: "Fender" },
  { id: "spanish", name: "Yamaha" },
] as const;

/** Things made, each a drawing in one stroke. */
export const made = [
  {
    name: "Hermes",
    line: "Live quizzes. Built in college, then built again this year, properly.",
    d: "M0 240H280V172H360V112H382L382 108L388 88L371 75L393 74L400 54L407 74L429 75L412 88L418 108L400 96L382 108L382 112H440V194H520V240H280H800",
  },
  {
    name: "Iris",
    line: "Banana to Shah Rukh Khan, by Wikipedia links. Version two is all mine.",
    d: "M0 240H200V112H262L286 136V240H200H286V184C330 110 366 116 384 168C402 226 440 236 466 184C480 156 500 150 514 184V240V112H576L600 136V240H514H800",
  },
  {
    name: "Milo",
    line: "A workout log you can talk to. It knows what you’ve neglected.",
    d: "M0 240H260V222H230V190H214V160H230V128H260V108H300V164H500V108H540V128H570V160H586V190H570V222H540V240H500V186H300V240H260V128V240H540V128V240H800",
  },
  {
    name: "Hatch",
    line: "Schedule an email for years from now. It survives a server crashing.",
    d: "M0 240H260V80H540L400 175L260 80V240H540V80V240H800",
  },
  {
    name: "Nexia",
    line: "A slambook that remembers who hates mushrooms.",
    d: "M0 240H262V104C302 86 368 86 400 108C432 86 498 86 538 104V240C498 222 432 222 400 240C368 222 302 222 262 240C302 222 368 222 400 240V160q-10 -9 -20 0q-10 9 -20 0q-10 -9 -20 0q-10 9 -20 0q10 9 20 0q10 -9 20 0q10 9 20 0q10 -9 20 0V196Q432 210 468 196C428 172 432 138 452 138C463 138 468 148 468 156C468 148 473 138 484 138C504 138 508 172 468 196Q432 210 400 196V108V240C432 222 498 222 538 240H800",
  },
  {
    name: "Stochastick",
    line: "Flappy Bird on real stock charts. Every candle is a pair of pipes.",
    d: "M0 240H200V215H184V165H200V140V165H216V215H200L270 205V175H254V120H270V95V120H286V175H270L340 215V190H324V140H340V120V140H356V190H340L410 170V140H394V80H410V55V80H426V140H410L480 150V120H464V70H480V40V70H496V120H480L560 205V180H544V110H560V90V110H576V180H560V240H800",
  },
  {
    name: "java2go",
    line: "I struggled with Go, so I wrote a guide for the next Java developer.",
    d: "M0 240H345C312 225 300 185 300 120H480V145C540 138 535 212 471 205C477 185 480 165 480 145C480 190 468 225 435 240H345H800",
  },
  {
    name: "Namastay",
    line: "Swipe through places and food, and your first trip to India plans itself.",
    d: "M0 240H296a26 26 0 1 0 -0.1 0H498a23 23 0 1 0 -0.1 0V217L474 165L448 213H337A41 41 0 0 0 255 213H238V146C238 104 246 88 274 84H424C444 84 450 92 456 106L480 154L474 165H404V108H284V165H404V213H448L474 165L498 217V240H800",
  },
  {
    name: "Jury Duty",
    line: "Shows how far your raters agree, so you know which labels to trust.",
    d: "M0 240H352L372 220H400V92H280L246 170H314A34 30 0 0 1 246 170H314L280 92H520L486 170H554A34 30 0 0 1 486 170H554L520 92H400V72V220H428L448 240H352H800",
  },
  {
    name: "Placeholder",
    line: "A short link for anything you paste: a link, some code, a note.",
    d: "M0 240H300H392A40 40 0 0 0 392 160H300A40 40 0 0 0 300 240V226H392A26 26 0 0 0 392 174H300A26 26 0 0 0 300 226V240H412H504A40 40 0 0 0 504 160H412A40 40 0 0 0 412 240V226H504A26 26 0 0 0 504 174H412A26 26 0 0 0 412 226V240H800",
  },
].map((thing) => ({ ...thing, href: `/#${slug(thing.name)}` }));
