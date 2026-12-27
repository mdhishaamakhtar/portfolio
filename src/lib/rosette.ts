/**
 * The ring round the soundhole of his Yamaha C40, counted and measured off a
 * photograph of it: a zigzag of links with a red star on each, a clover in
 * every gap, and on both sides of it two olive lines and a braid. All of it
 * about the middle of the hole, and in terms of the hole's radius.
 */
const STARS = 48;
const TURN = (Math.PI * 2) / STARS;
const n = (value: number) => Math.round(value * 100) / 100;

const at = (angle: number, r: number) =>
  `${n(Math.cos(angle) * r)} ${n(Math.sin(angle) * r)}`;

/** Two strands crossing, all the way round. */
const braid = (r: number, wide: number) => {
  const COUNT = 560;
  return [1, -1]
    .map((way) => {
      const points = Array.from({ length: COUNT }, (_, i) => {
        const a = (i / COUNT) * Math.PI * 2;
        return at(a, r + way * wide * Math.sin(a * 56));
      });
      return `M${points.join("L")}Z`;
    })
    .join("");
};

/** `r` is the radius of the hole. */
export function rosette(r: number) {
  const [low, high] = [1.235 * r, 1.385 * r];
  const middle = (low + high) / 2;
  let links = "";
  let joints = "";
  let stars = "";
  let hearts = "";
  let clovers = "";
  for (let i = 0; i < STARS; i++) {
    const a = i * TURN;
    const inward = i % 2 === 0;
    const [from, to] = inward ? [low, high] : [high, low];
    links += `M${at(a - TURN / 2, from)}L${at(a + TURN / 2, to)}`;
    joints += `M${at(a - TURN / 2, from)}h0`;
    // Eight points, turned to lie along its link.
    const [x, y] = [Math.cos(a) * middle, Math.sin(a) * middle];
    const star = (big: number, small: number) =>
      Array.from({ length: 16 }, (_, k) => {
        const b = a + (k * Math.PI) / 8;
        const reach = k % 2 ? small : big;
        return `${n(x + Math.cos(b) * reach)} ${n(y + Math.sin(b) * reach)}`;
      }).join("L");
    stars += `M${star(0.056 * r, 0.041 * r)}Z`;
    hearts += `M${n(x)} ${n(y)}h0`;
    // A clover on the open side of each bend: four leaves.
    const b = a - TURN / 2;
    const out = from === low ? high - 0.02 * r : low + 0.02 * r;
    for (const [along, across] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const leaf = 0.016 * r;
      clovers += `M${at(b + (across * leaf) / out, out + along * leaf)}h0`;
    }
  }
  return {
    links,
    joints,
    stars,
    hearts,
    clovers,
    braids: braid(1.124 * r, 0.013 * r) + braid(1.501 * r, 0.013 * r),
    /** The olive lines, and the black ones on either side of each. */
    olive: [1.164, 1.194, 1.428, 1.458].map((k) => n(k * r)),
    black: [1.103, 1.147, 1.179, 1.211, 1.411, 1.443, 1.476, 1.524].map((k) =>
      n(k * r),
    ),
  };
}
