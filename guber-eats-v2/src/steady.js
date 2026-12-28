/* Keeps the game going when one frame goes wrong. Each different error is logged once; a long unbroken run of them means it is really broken. No rendering. */
export const GIVE_UP = 180;
/** run(t): one frame. log(error): called once per different message. broken(error): called once, after GIVE_UP bad frames in a row; steady then returns false. */
export function steady(run, log, broken) {
  const seen = new Set(); let bad = 0;
  return (t) => {
    if (bad >= GIVE_UP) return false;
    try { run(t); bad = 0; } catch (e) { bad += 1; const m = String(e?.message ?? e); if (!seen.has(m)) { seen.add(m); log(e); } if (bad >= GIVE_UP) { broken(e); return false; } }
    return true;
  };
}
