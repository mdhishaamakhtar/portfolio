/**
 * When the line that Hatch would be proud of is due. Pure, so the clock and
 * whatever the browser kept from the last page are both passed in.
 */

export const FIVE_MINUTES = 5 * 60 * 1000;

/** What is kept in place of a time once the line has been delivered. */
export const SENT = "sent";

/** Later than this and it can't claim to be on time. */
const PUNCTUAL = 5000;

/**
 * When the line should arrive, given what was kept: nothing on a first
 * page, then the time itself, so a reload or another page doesn't put it
 * off. No answer means it has already come, and once a visit is enough.
 */
export const dueAt = (stored: string | null, now: number) => {
  if (stored === SENT) return undefined;
  const kept = Number(stored);
  // A time further off than five minutes means the clock was put back.
  return kept > 0 && kept - now <= FIVE_MINUTES ? kept : now + FIVE_MINUTES;
};

/** Whether it fell due a while ago, with the tab in the background. */
export const isLate = (due: number, now: number) => now - due > PUNCTUAL;
