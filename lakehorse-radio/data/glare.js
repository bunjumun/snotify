/* Lakehorse Radio: the light on the glass.
 *
 * Each screen carries one reflection, and it sits where a real lamp would show in a
 * bulging tube. With a mouse, the lamp is held at the pointer. On a phone the lamp
 * is fixed straight overhead and the phone is what moves, read from its tilt sensor.
 *
 * Both come down to the same thing: the direction from the glass to the lamp
 * (x right, y up, z out towards you). The bright spot on a curved mirror is where
 * the glass faces halfway between the lamp and the eye, so that is all the maths.
 *
 * Phones may refuse the sensor to a page that is not https, which the box's page is
 * not. No reading simply means the lamp follows the finger instead, like a mouse.
 *
 * The spots move by transform only, so nothing is repainted, and the loop stops as
 * soon as they have settled.
 */
(function (root) {
  'use strict';

  var REST = { x: 0, y: 0.6, z: 0.8 };   // overhead and a little in front
  var LAMP_HEIGHT = 0.42;                // how far off the glass the pointer's lamp is, in page widths
  var REACH = 28;                        // how far a spot can travel, % of the screen's size
  var EASE_PER_MS = 0.011;
  var SETTLED = 0.0008;

  // Pure: the lamp as seen from a screen centred at (cx, cy), lamp over (x, y).
  function fromPointer(x, y, cx, cy, height) {
    var dx = x - cx, dy = cy - y;
    var far = Math.sqrt(dx * dx + dy * dy + height * height) || 1;
    return { x: dx / far, y: dy / far, z: height / far };
  }

  // Pure: which way is up, seen from the phone. beta and gamma are the sensor's
  // front-back and left-right tilt in degrees; turned is how far the picture is
  // rotated on the phone (0, 90, 180, 270).
  function fromTilt(beta, gamma, turned) {
    var r = Math.PI / 180;
    var x = -Math.cos(beta * r) * Math.sin(gamma * r);
    var y = Math.sin(beta * r);
    var c = Math.cos(turned * r), s = Math.sin(turned * r);
    return { x: x * c - y * s, y: x * s + y * c, z: Math.cos(beta * r) * Math.cos(gamma * r) };
  }

  // Pure: where the spot sits (-1..1 each way, y down) and how bright it is.
  function spot(lamp) {
    var hz = lamp.z + 1;
    var size = Math.sqrt(lamp.x * lamp.x + lamp.y * lamp.y + hz * hz) || 1;
    // Lamp behind the glass: the reflection dies away.
    return { x: lamp.x / size, y: -lamp.y / size, light: Math.max(0, Math.min(1, 0.55 + 0.6 * lamp.z)) };
  }

  function attach(doc, opts) {
    var spots = [];
    function add(host) {
      var glass = doc.createElement('b');
      glass.className = 'glare';
      glass.setAttribute('aria-hidden', 'true');
      var shine = doc.createElement('b');
      glass.appendChild(shine);
      host.appendChild(glass);
      spots.push({ glass: glass, shine: shine, at: spot(REST) });
    }
    add(doc.getElementById('desktop'));
    Array.prototype.forEach.call(doc.querySelectorAll('.icons > .icon, #startBtn'), add);

    var pointer = null, tilt = null, running = false, last = 0;

    function goal(rect) {
      if (tilt) return spot(tilt);
      if (!pointer) return spot(REST);
      return spot(fromPointer(pointer.x, pointer.y, rect.left + rect.width / 2, rect.top + rect.height / 2, root.innerWidth * LAMP_HEIGHT));
    }

    function frame(now) {
      var k = 1 - Math.exp(-EASE_PER_MS * Math.min(100, now - last));
      last = now;
      var rects = spots.map(function (s) { return s.glass.getBoundingClientRect(); });   // all reads before any write
      var moving = false;
      spots.forEach(function (s, i) {
        var to = goal(rects[i]);
        var step = { x: (to.x - s.at.x) * k, y: (to.y - s.at.y) * k, light: (to.light - s.at.light) * k };
        if (Math.abs(to.x - s.at.x) + Math.abs(to.y - s.at.y) + Math.abs(to.light - s.at.light) > SETTLED) moving = true;
        s.at = { x: s.at.x + step.x, y: s.at.y + step.y, light: s.at.light + step.light };
        s.shine.style.transform = 'translate(' + (s.at.x * REACH).toFixed(2) + '%,' + (s.at.y * REACH).toFixed(2) + '%)';
        s.shine.style.opacity = s.at.light.toFixed(3);
      });
      running = moving;
      if (moving) opts.frame(frame);
    }
    function wake() {
      if (running) return;
      running = true;
      last = opts.now();
      opts.frame(frame);
    }

    function onPointer(ev) { pointer = { x: ev.clientX, y: ev.clientY }; if (!tilt) wake(); }
    doc.addEventListener('pointermove', onPointer, { passive: true });
    doc.addEventListener('pointerdown', onPointer, { passive: true });

    root.addEventListener('deviceorientation', function (ev) {
      if (typeof ev.beta !== 'number' || typeof ev.gamma !== 'number') return;   // a laptop: event, no sensor
      var turned = root.screen && root.screen.orientation ? root.screen.orientation.angle : (root.orientation || 0);
      tilt = fromTilt(ev.beta, ev.gamma, turned);
      wake();
    });
    // iPhones hand the sensor over only after a tap and a yes.
    var Sensor = root.DeviceOrientationEvent;
    if (Sensor && typeof Sensor.requestPermission === 'function') {
      doc.addEventListener('click', function () {
        Sensor.requestPermission().catch(function () { root.console.info('glare: no tilt sensor, following the finger'); });
      }, { once: true });
    }
    wake();
  }

  if (typeof document !== 'undefined' && document.getElementById && document.getElementById('desktop') && root.requestAnimationFrame) {
    attach(document, { frame: root.requestAnimationFrame.bind(root), now: function () { return root.performance.now(); } });
  }

  var exported = { fromPointer: fromPointer, fromTilt: fromTilt, spot: spot };
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.LakehorseGlare = exported;
})(typeof window !== 'undefined' ? window : globalThis);
