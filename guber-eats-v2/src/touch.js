/* On-screen buttons for phones. They fill `held`; input.js reads it beside the keys. */
const DRIVE = [['left', '◀', 'Steer left'], ['right', '▶', 'Steer right'], ['gas', 'GAS', 'Accelerate', 'PUSH', 'GO'], ['brake', 'BRAKE', 'Brake and reverse', 'GRAB', 'BACK'], ['hand', 'DRIFT', 'Handbrake', 'OLLIE', 'WATER']];
const TAPS = [['boost', 'BOOST', '', 'FLIP'], ['reset', 'RESET'], ['pause', 'II'], ['mute', '♪'], ['horn', 'HORN']];
export const touchState = (held) => ({ throttle: held.has('gas') ? 1 : 0, brake: held.has('brake') ? 1 : 0, steer: (held.has('left') ? 1 : 0) - (held.has('right') ? 1 : 0), hand: held.has('hand') });

/** The same buttons do other things on a board and on foot. mode: false for driving, true or 'skate', or 'march'. */
export function labelTouch(mode) { for (const [id, , , skate, march] of [...DRIVE, ...TAPS]) { const b = document.getElementById(`pad-${id}`); const text = mode === 'march' ? march : skate; if (skate) { b.dataset.drive ??= b.textContent; b.textContent = mode && text ? text : b.dataset.drive; b.setAttribute('aria-label', b.textContent); } } }

export function buildTouch(held, on) {
  const root = document.createElement('div'); root.id = 'pads'; root.className = 'hud';
  const button = (id, text, label) => { const b = document.createElement('button'); b.type = 'button'; b.id = `pad-${id}`; b.textContent = text; b.setAttribute('aria-label', label); root.appendChild(b); return b; };
  for (const [id, text, label] of DRIVE) {
    const b = button(id, text, label), up = () => held.delete(id);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); held.add(id); });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(type, up);
  }
  for (const [id, text] of TAPS) button(id, text, id).addEventListener('pointerdown', (e) => { e.preventDefault(); on(id); });
  root.addEventListener('contextmenu', (e) => e.preventDefault()); document.body.appendChild(root);
}
