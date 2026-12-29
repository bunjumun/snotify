/* The skater out in the city, and the ring and arrow that show where your ride is parked. */
import * as THREE from 'three';
import { glow, pivot, put } from './rides-view.js';
import { buildSkater } from './skate-view.js';

export class TownBoardView {
  constructor(parked, y) {
    this.group = new THREE.Group(); this.me = buildSkater(this.group); this.lean = 0; const m = this.mark = pivot(this.group, parked.x, y, parked.z), light = glow('#7dffb0', 1.4); this.arrow = put(m, new THREE.ConeGeometry(0.55, 1.2, 4), light, 0, 5.2, 0, Math.PI);
    put(m, new THREE.TorusGeometry(3.4, 0.08, 6, 48), light, 0, 0.1, 0, Math.PI / 2); m.traverse((o) => { o.castShadow = false; });
  }
  update(car, b, steer, time) {
    const { body, board, rider, stance } = this.me, down = b.down > 0, f = b.flipT > 0 ? 1 - b.flipT / 0.42 : 0, crouch = down ? 0 : Math.max(b.charge / 0.45, f ? 0.4 : 0), lift = f ? 0.22 : 0; body.position.set(car.x, car.y, car.z); body.rotation.set(car.grounded ? car.pitch : -0.12, car.h, car.grounded ? -steer * 0.14 * Math.min(1, car.speed / 8) : 0);
    const wide = /360/.test(b.name) ? 2 : 1; board.rotation.set(0, /Shove|360/.test(b.name) ? f * Math.PI * wide : 0, /Kick|Heel|360/.test(b.name) ? f * Math.PI * 2 * (/Heel/.test(b.name) ? -1 : 1) : 0); board.position.y = 0.13 + Math.sin(f * Math.PI) * 0.12;
    rider.position.set(0, down ? 0.3 : 0.86 - crouch * 0.24 + lift, down ? 0.5 : 0); rider.rotation.set(down ? -1.35 : crouch * 0.45, Math.PI / 2, 0); const push = car.grounded && !down && car.speed > 1 && car.speed < 18 ? Math.sin(time * 7) * 0.35 : 0; stance.forEach((l, i) => { l.rotation.z = (i ? -1 : 1) * -(0.26 + crouch * 0.3) + (i ? push : 0); l.scale.y = down ? 1 : 1 - crouch * 0.3 - lift * 0.8; });
    this.arrow.position.y = 5.2 + Math.sin(time * 3) * 0.3; this.arrow.rotation.y = time * 1.5;
  }
  dispose() { this.group.parent?.remove(this.group); const seen = new Set(); this.group.traverse((o) => { o.geometry?.dispose(); const m = o.material; if (m && !seen.has(m)) { seen.add(m); m.map?.dispose(); m.dispose(); } }); }
}
