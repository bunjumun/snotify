/* Keeps the city's shapes light. A direction needs one byte an axis, not four, and once the graphics card has its copy of anything but the positions, ours can go:
   only positions are ever changed later (a building that goes, a hydrant that falls). A slimmed shape cannot be cloned or read back, and a lost graphics context means a reload (see main.js). */
import * as THREE from 'three';

const SMALL = 300, forget = function () { this.array = null; };
/** Directions as signed bytes, four to a corner so that each starts on a whole word. */
export function packNormals(nor) { const out = new Int8Array(nor.length / 3 * 4); for (let i = 0, o = 0; i < nor.length; i += 3, o += 4) { out[o] = Math.round(nor[i] * 127); out[o + 1] = Math.round(nor[i + 1] * 127); out[o + 2] = Math.round(nor[i + 2] * 127); } return out; }
export function slim(object) {
  object.traverse((m) => {
    const g = m.geometry; if (!m.isMesh || m.isInstancedMesh || !g || g.userData.slim || !g.attributes.position || g.attributes.position.count < SMALL) return; g.userData.slim = true; if (!g.boundingSphere) g.computeBoundingSphere();
    const n = g.attributes.normal; if (n?.array instanceof Float32Array && n.itemSize === 3) g.setAttribute('normal', new THREE.BufferAttribute(packNormals(n.array), 4, true));
    for (const [k, a] of Object.entries(g.attributes)) if (k !== 'position' && a.isBufferAttribute && a.usage === THREE.StaticDrawUsage) a.onUpload(forget);
  }); return object;
}
