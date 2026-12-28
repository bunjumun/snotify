/* Rain, snow and flying leaves in a box that travels with the camera, and what the weather does to the light, the haze and the ground (the rest of that is in atmosphere.js). */
import * as THREE from 'three';
import { GLOOM } from './atmosphere.js';

const BOX = new THREE.Vector3(56, 30, 56), LEAVES = [0xc4531f, 0xd99a2b, 0x8a3a1c, 0xa8782c].map((c) => new THREE.Color(c)), THICK = 15;
/** Wraps each drop round the camera, so a few thousand are enough. */
const WRAP = 'uniform vec3 uCam, uBox, uDrift; uniform float uAmount; attribute vec3 base; attribute float rank; vec3 place(vec3 more) { vec3 p = base * uBox + uDrift + more; return uCam + mod(p - uCam, uBox) - uBox * .5; }';
const uniforms = () => ({ uCam: { value: new THREE.Vector3() }, uBox: { value: BOX }, uDrift: { value: new THREE.Vector3() }, uAmount: { value: 0 }, uScale: { value: 600 }, uFall: { value: new THREE.Vector3() } });
const material = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: uniforms(), vertexShader: `${WRAP}\n${vertexShader}`, fragmentShader });
const random = (n, each = 1) => { const base = new Float32Array(n * each * 3), rank = new Float32Array(n * each); for (let i = 0; i < n; i += 1) { const p = [Math.random(), Math.random(), Math.random()]; for (let j = 0; j < each; j += 1) { base.set(p, (i * each + j) * 3); rank[i * each + j] = i / n; } } return { base, rank }; };
function geometry({ base, rank }, extra = {}) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('base', new THREE.BufferAttribute(base, 3)); g.setAttribute('rank', new THREE.BufferAttribute(rank, 1)); for (const [k, [a, n]] of Object.entries(extra)) g.setAttribute(k, new THREE.BufferAttribute(a, n)); return g; }

export class WeatherView {
  constructor() {
    this.group = new THREE.Group(); const drops = 2600, flakes = 3200, leaves = 1500;
    this.rain = new THREE.LineSegments(geometry(random(drops, 2), { tip: [Float32Array.from({ length: drops * 2 }, (_, i) => i % 2), 1] }), material('attribute float tip; uniform vec3 uFall; varying float vA; void main() { vec3 p = place(vec3(0.)); float d = distance(p, uCam); vA = step(rank, uAmount) * (.34 - tip * .2) * smoothstep(28., 12., d) * smoothstep(.8, 3., d); gl_Position = projectionMatrix * viewMatrix * vec4(p - uFall * tip, 1.); }', 'varying float vA; void main() { if (vA < .01) discard; gl_FragColor = vec4(vec3(.62, .66, .78), vA); }'));
    const round = (size, frag, more = '') => material(`uniform float uScale; varying float vA; varying vec3 vC; ${more} void main() { vec3 p = place(vec3(sin(uDrift.y * .7 + rank * 40.), 0., cos(uDrift.y * .6 + rank * 70.)) * .5); float d = distance(p, uCam); vA = step(rank, uAmount) * smoothstep(28., 20., d) * smoothstep(.6, 2., d); vC = ${more ? 'tint' : 'vec3(.8, .83, .92)'}; vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = uScale * ${size} / max(.5, -v.z); }`, frag);
    this.snow = new THREE.Points(geometry(random(flakes)), round('(.05 + rank * .05)', 'varying float vA; varying vec3 vC; void main() { float r = length(gl_PointCoord - .5); if (r > .5 || vA < .02) discard; gl_FragColor = vec4(vC, vA * smoothstep(.5, .2, r)); }'));
    this.leaves = new THREE.Points(geometry(random(leaves), { tint: [new Float32Array(Array.from({ length: leaves }, (_, i) => LEAVES[i % 4].toArray()).flat()), 3] }), round('.24', 'varying float vA; varying vec3 vC; void main() { vec2 q = gl_PointCoord - .5; if (abs(q.x) + abs(q.y) * 1.7 > .48 || vA < .05) discard; gl_FragColor = vec4(vC * 1.1, 1.); }', 'attribute vec3 tint;'));
    this.sets = [[this.rain, 'rain', new THREE.Vector3(2.5, -24, 1)], [this.snow, 'flakes', new THREE.Vector3(1.2, -2.6, 0.6)], [this.leaves, 'wind', new THREE.Vector3(9, -1.2, 5)]]; for (const [m] of this.sets) { m.frustumCulled = false; m.visible = false; m.renderOrder = 5; this.group.add(m); }
  }
  update(dt, w, { camera, scene, sun, height }) {
    for (const [m, name, fall] of this.sets) {
      m.visible = w[name] > 0.02; if (!m.visible) continue; const U = m.material.uniforms, gust = 1 + w.wind * 2.2; U.uAmount.value = w[name]; U.uCam.value.copy(camera.position); U.uScale.value = height; U.uDrift.value.x += fall.x * gust * dt; U.uDrift.value.y += fall.y * dt; U.uDrift.value.z += fall.z * gust * dt; U.uFall.value.set(fall.x * gust, fall.y, fall.z * gust).multiplyScalar(0.03);
    }
    this.fill ??= scene.children.find((o) => o.isHemisphereLight); this.light ??= [sun.intensity, scene.environmentIntensity, this.fill.intensity]; /* the reflections show a sunset, so cloud turns them down and the plain light up */ this.fill.intensity = this.light[2] * (1 + 2.6 * w.gloom); GLOOM.value = w.gloom; sun.intensity = this.light[0] * Math.max(0, 1 - 1.02 * w.gloom) ** 2; scene.environmentIntensity = this.light[1] * (1 - 0.62 * w.gloom); scene.fog.density = w.thick * THICK; scene.fog.color.setRGB(w.gloom, w.snow, w.wet, THREE.ColorManagement.workingColorSpace);
  }
}
