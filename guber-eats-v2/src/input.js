import { clamp } from './util.js';
import { buildTouch, touchState } from './touch.js';
/** Keyboard plus a standard gamepad, same layout as v1. `on(action)` gets 'boost', 'reset', 'pause', 'horn' and 'start'. */
export class Input {
  constructor(on) {
    this.keys = new Set(); this.held = new Set(); buildTouch(this.held, on); this.pad = { throttle: 0, brake: 0, steer: 0, hand: false }; this.prev = []; this.on = on;
    addEventListener('keydown', (e) => { if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); const fresh = !this.keys.has(e.code); this.keys.add(e.code); if (!fresh) return; const act = { ShiftLeft: 'boost', ShiftRight: 'boost', KeyR: 'reset', KeyM: 'mute', KeyH: 'horn', KeyP: 'pause', Escape: 'pause', Enter: 'start' }[e.code]; if (act) on(act); });
    addEventListener('keyup', (e) => this.keys.delete(e.code)); addEventListener('blur', () => { this.keys.clear(); this.held.clear(); });
  }
  get state() { const k = (a, b) => (this.keys.has(a) || this.keys.has(b) ? 1 : 0), p = this.pad, t = touchState(this.held); return { throttle: Math.max(k('KeyW', 'ArrowUp'), p.throttle, t.throttle), brake: Math.max(k('KeyS', 'ArrowDown'), p.brake, t.brake), steer: clamp(k('KeyA', 'ArrowLeft') - k('KeyD', 'ArrowRight') + p.steer + t.steer, -1, 1), hand: this.keys.has('Space') || p.hand || t.hand }; }
  poll() {
    const g = [...(navigator.getGamepads?.() || [])].find((x) => x && x.connected && x.mapping === 'standard'); if (!g) { this.pad = { throttle: 0, brake: 0, steer: 0, hand: false }; return; }
    const b = (i) => g.buttons[i]?.value || 0, a = g.axes[0] || 0, dz = Math.abs(a) < 0.15 ? 0 : (a - Math.sign(a) * 0.15) / 0.85; this.pad = { throttle: b(7), brake: b(6), hand: b(0) > 0.5, steer: clamp(-dz + (b(14) > 0.5) - (b(15) > 0.5), -1, 1) };
    for (const [i, act] of [[2, 'boost'], [5, 'boost'], [1, 'horn'], [3, 'reset'], [9, 'pause'], [0, 'start']]) { const down = b(i) > 0.5; if (down && !this.prev[i]) this.on(act); this.prev[i] = down; }
  }
}
