/* Van physics and chase camera, carried over from Guber Eats v1. Only the lane assist changed: it follows real streets. */
import * as THREE from 'three';
import { UNDER } from './freeway.js';
import { Config, DRIVE } from './config.js';
import { Traffic } from './traffic.js';
import { angDiff, clamp, damp, dampAngle, lerp } from './util.js';

export class VehiclePhysics {
  /** drive: how this ride differs from Config.car, see rides.js. */
  constructor(drive = {}) { this.setRide(drive); this.reset(0, 0, 0); }
  setRide(drive) { this.spec = { ...Config.car, grip: DRIVE.grip, ends: [0], ram: 1, leap: 0, ...drive }; }
  reset(x, z, heading) {
    Object.assign(this, { x, z, y: 0, vx: 0, vz: 0, vy: 0, h: heading, grounded: true, airTime: 0, health: this.health ?? 100, dashBank: this.dashBank ?? 0, kick: this.kick ?? 0 /* 1 on coffee */, boostBanked: false, boostT: 0, boostCd: 0, driftT: 0, driftPaid: 0, drifting: false,
      yawRate: 0, vyPrev: 0, pitch: 0, roll: 0, dead: false, vf: 0, vl: 0, speed: 0, wheelSpin: 0 });
  }
  get forward() { return [Math.sin(this.h), Math.cos(this.h)]; }
  tryBoost() { const c = this.spec; if (this.dead || (c.leap && !this.grounded)) return false; let banked = false; if (this.boostCd > 0) { if (this.dashBank < 1) return false; this.dashBank -= 1; banked = true; } /* a banked dash (from a doink) fires through the recharge */ this.boostT = c.boostTime; this.boostBanked = banked; /* doink dash: Game.invincible() reads this */ this.boostCd = c.boostCd + c.boostTime; const [fx, fz] = this.forward; this.vx += fx * c.boostImpulse; this.vz += fz * c.boostImpulse; if (c.leap) { this.grounded = false; this.vy = c.leap; this.airTime = 0; } return true; }
  /** Returns events for the game: impacts, landing, drift ticks. */
  step(dt, inp, wq) {
    const c = this.spec, ev = [], s = this, d = DRIVE, D = Config.drive;
    s.boostT = Math.max(0, s.boostT - dt); if (s.boostT <= 0) s.boostBanked = false; if (s.boostT <= 0) s.boostCd = Math.max(0, s.boostCd - dt * (1 + s.kick));
    let fx = Math.sin(s.h), fz = Math.cos(s.h);
    if (s.grounded) {
      // 1. throttle/brake act along the OLD heading, straight on the world velocity
      let vf = s.vx * fx + s.vz * fz; const v0 = vf, boosting = s.boostT > 0, topSpeed = c.maxSpeed * d.speed * (1 + Config.coffee.speed * s.kick), maxF = boosting ? c.boostMax : topSpeed;
      const steerIn = inp.steer;
      if (inp.throttle > 0.05) { vf += (vf < 0 ? c.brake : c.accel * (1 - clamp(vf / maxF, 0, 1) * 0.85) * (boosting ? 2.4 : 1) * (1 + Config.coffee.accel * s.kick) * inp.throttle) * dt; }
      else if (inp.brake > 0.05) { vf -= (vf > 1 ? c.brake : c.accel * 0.55) * inp.brake * dt; vf = Math.max(vf, -c.reverseMax); }
      else if (vf !== 0) vf -= Math.sign(vf) * Math.min(Math.abs(vf), (c.drag * Math.abs(vf) + 3) * dt);
      if (!boosting && vf > topSpeed) vf -= 16 * dt;
      s.vx += fx * (vf - v0); s.vz += fz * (vf - v0);
      // 2. steering: authority builds with speed, fades a little at the top end; handbrake adds bite
      const sf = Math.max(D.lowSteer * clamp(Math.abs(vf) / 2, 0, 1), clamp(Math.abs(vf) / 8, 0, 1)) * (1 - clamp(Math.abs(vf) / (c.maxSpeed * 1.8), 0, 0.45));
      s.yawRate = steerIn * c.steer * d.steer * sf * (vf >= 0 ? 1 : -1) * (inp.hand ? 1.4 : 1); s.h += s.yawRate * dt;
      // lane assist: hands off, the van settles onto the direction of the street it is on (v1 snapped to a square grid)
      if (!inp.hand && Math.abs(steerIn) < 0.12 && Math.abs(vf) > D.alignMinSpeed) { const ax = wq.streetHeading(s.x, s.z, s.h); if (ax !== null && Math.abs(angDiff(s.h, ax)) < D.alignWindow) s.h = dampAngle(s.h, ax, d.align, dt); }
      fx = Math.sin(s.h); fz = Math.cos(s.h); const lx = Math.cos(s.h), lz = -Math.sin(s.h);
      // 3. the velocity kept its old direction, so against the NEW heading part of it is sideways; grip bleeds that off
      let vF = s.vx * fx + s.vz * fz, vL = s.vx * lx + s.vz * lz; const grip = (inp.hand ? c.gripDrift : c.grip) * (s.hold ?? 1), lost = vL * (1 - Math.exp(-grip * dt));
      vL -= lost; if (!inp.hand) vF += Math.sign(vF || 1) * Math.abs(lost) * 0.75; else vF *= Math.exp(-0.28 * dt);
      s.vx = fx * vF + lx * vL; s.vz = fz * vF + lz * vL; s.vf = vF; s.vl = vL;
      const was = s.drifting; s.drifting = Math.abs(vL) > 5 && Math.abs(vF) > 12;
      if (s.drifting) s.driftT += dt; else { if (was && s.driftT > Config.order.driftTime) { s.vx += fx * 4; s.vz += fz * 4; ev.push({ type: 'driftEnd', t: s.driftT }); } s.driftT = 0; s.driftPaid = 0; }
    } else { s.drifting = false; s.driftT = 0; s.driftPaid = 0; }
    // integrate + collide
    const px = s.x, pz = s.z; s.x += s.vx * dt; s.z += s.vz * dt;
    const gyNew = wq.groundAt(s.x, s.z, s.y);
    if (s.grounded && gyNew - s.y > 0.9) { s.x = px; s.z = pz; const sp = Math.hypot(s.vx, s.vz); if (sp > 3) ev.push({ type: 'impact', speed: sp * 0.5, nx: -s.vx / sp, nz: -s.vz / sp, soft: true }); s.vx *= -0.2; s.vz *= -0.2; }
    const hits = []; for (const o of c.ends) { const p = { x: s.x + fx * o, z: s.z + fz * o }, got = wq.collide(p, c.radius, s.y); if (got.length) { s.x = p.x - fx * o; s.z = p.z - fz * o; hits.push(...got); } }
    if (hits.length) {
      let worst = 0, wn = null;
      for (const hh of hits) { if (hh.mover) { const m = hh.mover, rel = (s.vx - m.vx) * hh.nx + (s.vz - m.vz) * hh.nz; if (rel < 0) { s.vx -= 0.5 / Math.max(1, c.ram) * rel * hh.nx; s.vz -= 0.5 / Math.max(1, c.ram) * rel * hh.nz; Traffic.shove(m, -hh.nx, -hh.nz, -rel * 0.75 * c.ram, Math.sign((s.x - m.x) * Math.cos(m.h) - (s.z - m.z) * Math.sin(m.h)) || 1); ev.push({ type: 'crash', speed: -rel, mover: m }); } continue; } const vn = s.vx * hh.nx + s.vz * hh.nz; if (vn < 0) { s.vx -= d.wall * vn * hh.nx; s.vz -= d.wall * vn * hh.nz; if (-vn > worst) { worst = -vn; wn = hh; } } }
      const sp = Math.hypot(s.vx, s.vz); if (sp > 2 && wn) s.h = dampAngle(s.h, Math.atan2(s.vx, s.vz), 6, dt); // nudge along the wall so it never wedges
      s.vx *= 0.985; s.vz *= 0.985;
      if (wn) ev.push({ type: 'impact', speed: worst, nx: wn.nx, nz: wn.nz, building: wn.building });
    }
    const gy = wq.groundAt(s.x, s.z, s.y);
    if (s.grounded) {
      const dy = gy - s.y;
      if (dy < -0.3) { s.grounded = false; s.vy = Math.max(0, s.vyPrev); s.airTime = 0; }
      else { s.vyPrev = dt > 0 ? dy / dt : 0; s.y = gy; }
    }
    if (!s.grounded) {
      s.vy -= c.gravity * dt; s.y += s.vy * dt; s.airTime += dt;
      if (s.y <= gy) { ev.push({ type: 'land', air: s.airTime, vy: s.vy }); s.y = gy; s.vy = 0; s.grounded = true; s.airTime = 0; }
    }
    s.speed = Math.hypot(s.vx, s.vz);
    const tPitch = s.grounded ? -Math.atan2(clamp(s.vyPrev, -8, 12), Math.max(10, s.speed)) : -Math.atan2(s.vy, Math.max(10, s.speed));
    s.pitch = damp(s.pitch, tPitch, 10, dt); s.roll = damp(s.roll, clamp(s.yawRate * s.vf * 0.011, -0.16, 0.16), 8, dt); s.wheelSpin += s.vf * dt / 0.46;
    return ev;
  }
}

const HUM = 0.035; // metres, on brick
export class ChaseCamera {
  constructor(camera) { this.cam = camera; this.yaw = 0; this.pos = new THREE.Vector3(); this.look = new THREE.Vector3(); this.fov = Config.cam.fov; this.init = false; this.shake = 0; this.setView(null); }
  /** Bigger rides want more room. */
  setView(view) { this.view = { ...Config.cam, ...view }; }
  snap(car) { this.yaw = car.h; this.init = false; }
  update(dt, car, wq) {
    const k = this.view, sp = car.speed, fwdSpeed = car.vf;
    let target = car.h;
    if (sp > 6 && fwdSpeed > 0) target = car.h + clamp(angDiff(car.h, Math.atan2(car.vx, car.vz)), -0.9, 0.9) * 0.55; // lean toward travel in a drift
    if (!this.orbit) this.yaw = dampAngle(this.yaw, target, sp > 8 ? 3.4 : 1.6, dt);
    const lift = this.lift = damp(this.lift || 0, this.liftTo || 0, 3, dt), dist = k.dist + clamp(sp / 40, 0, 1) * 2.5 + (car.boostT > 0 ? 2 : 0) + lift * 5;
    const des = new THREE.Vector3(car.x - Math.sin(this.yaw) * dist, car.y + k.height + clamp(sp / 40, 0, 1) * 0.8 + lift * 5, car.z - Math.cos(this.yaw) * dist);
    const carP = new THREE.Vector3(car.x, car.y + 1.5, car.z);
    if (!this.init) { this.pos.copy(des); this.look.copy(carP); this.init = true; }
    this.roll = damp(this.roll || 0, clamp(car.yawRate * car.vf * 0.0035, -0.07, 0.07), 5, dt); // lean the view into the corner
    this.pos.x = damp(this.pos.x, des.x, k.lag, dt); this.pos.z = damp(this.pos.z, des.z, k.lag, dt); this.pos.y = damp(this.pos.y, des.y, k.lag * 0.8, dt);
    if (car.y < UNDER) this.pos.y = Math.min(this.pos.y, wq?.onStreet(this.pos.x, this.pos.z, 4) ? -1.7 : 9); // under a bridge, not in it
    // never sit inside a building: walk the camera back toward the car until it is clear
    if (wq && wq.pointInBuilding(this.pos.x, this.pos.z, this.pos.y, 0.8)) {
      for (let t = 0.9; t > 0.05; t -= 0.12) { const x = lerp(carP.x, this.pos.x, t), z = lerp(carP.z, this.pos.z, t); if (!wq.pointInBuilding(x, z, this.pos.y, 0.8)) { this.pos.x = x; this.pos.z = z; break; } }
    }
    const lt = new THREE.Vector3(car.x + Math.sin(this.yaw) * 5, car.y + 1.6, car.z + Math.cos(this.yaw) * 5); this.look.lerp(lt, 1 - Math.exp(-10 * dt));
    this.cam.position.copy(this.pos); if (this.hum > 0) this.cam.position.y += (Math.random() - .5) * HUM * this.hum; if (this.shake > 0) { this.cam.position.x += (Math.random() - .5) * this.shake; this.cam.position.y += (Math.random() - .5) * this.shake; this.shake = Math.max(0, this.shake - dt * 3); }
    this.cam.lookAt(this.look); this.cam.rotateZ(this.roll);
    const tf = k.fov + clamp(sp / 40, 0, 1.4) * 8 + (car.boostT > 0 ? 16 : 0); this.fov = damp(this.fov, tf, 6, dt);
    if (Math.abs(this.cam.fov - this.fov) > 0.01) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); }
  }
}
