/* Downloads a map file. The radio box can drop a connection halfway or go quiet while it is also sending a song, so a try ends after a while and there can be more than one. No rendering. */
const LIMIT_MS = 30000, PAUSE_MS = 1000;
async function once(url, again, fetchFn, limit) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), limit); // by hand: AbortSignal.timeout is missing on older phones
  try { const r = await fetchFn(url, { signal: stop.signal, ...(again ? { cache: 'reload' } : {}) }); if (!r.ok) throw new Error(`Map file ${url} answered ${r.status}`); return await r.json(); }
  catch (e) { throw stop.signal.aborted ? new Error(`Map file ${url} took too long`) : e; } finally { clearTimeout(timer); }
}
/** tries: how often in all. Throws what went wrong last. */
export async function getJson(url, { tries = 1, fetchFn = (...a) => fetch(...a), limit = LIMIT_MS, wait = (ms) => new Promise((r) => { setTimeout(r, ms); }) } = {}) {
  for (let n = 1; ; n += 1) { try { return await once(url, n > 1, fetchFn, limit); } catch (e) { if (n >= tries) throw e; console.warn(`${url} failed, trying again`, e); await wait(PAUSE_MS * n); } }
}
