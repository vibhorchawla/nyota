/**
 * Keeps a live 3D picture smooth on slower machines. Told when each frame happens, it says how
 * fine to draw (1 is full) and whether to stop moving unless something changes.
 */
export function pacer() {
  let before = 0;
  let took: number[] = [];
  let slow = 0;
  const p = {
    fine: 1,
    rest: false,
    /** After a pause, so the gap is not taken for a slow frame. */
    wake() { before = 0; },
    tick(now: number) {
      if (before) took.push(now - before);
      before = now;
      if (took.length < 30) return;
      // the middle one, twice running: a pause while the page loads is not a slow machine
      const mid = took.sort((a, b) => a - b)[15];
      took = [];
      slow = mid > 24 ? slow + 1 : 0;
      if (slow > 1 && p.fine > 0.5) p.fine *= mid > 50 ? 0.65 : 0.82;
      else if (slow > 2 && mid > 45) p.rest = true;
    },
  };
  return p;
}
