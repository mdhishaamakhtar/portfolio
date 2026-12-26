/**
 * Runs `draw` once a frame for as long as it returns true, and never twice
 * over. Physics takes small steps (`most`, in seconds) to stay steady; a
 * plain move from one place to another keeps to the clock, however few
 * frames it gets.
 */
export function runner(
  draw: (dt: number, time: number) => boolean,
  most = 0.05,
) {
  let frame = 0;
  let before = 0;
  let time = 0;
  const step = (now: number) => {
    // A frame is stamped with when it began, which can be before the click
    // that asked for it.
    const dt = Math.max(0, Math.min(most, (now - before) / 1000));
    before = now;
    time += dt;
    frame = 0;
    if (draw(dt, time)) frame = requestAnimationFrame(step);
  };
  return () => {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(step);
  };
}
