/* Lakehorse Radio: the torch.
 *
 * One lamp lights the whole dashboard, and it is in your hand. Everything that light
 * would do is worked out from where it is: the pool it throws on the steel, the
 * reflection in each screen, the glint on every switch, knob and button, and the
 * shadow each of them casts away from it. The photograph's own frozen highlights and
 * shadows were taken off those parts (tools/make_hull.py), so nothing contradicts it.
 *
 * With a mouse the torch is at the pointer. On a phone it is a lamp fixed straight
 * overhead and the phone's tilt moves the light, if the browser gives us the sensor;
 * most refuse it to a page that is not https, which the box's page is not, and then
 * the torch follows the finger.
 *
 * Both come down to one thing: the direction from a surface to the lamp (x right,
 * y up, z out towards you). On anything rounded, the glint is where the surface faces
 * halfway between the lamp and the eye. A shadow falls the other way, and gets longer
 * as the light gets lower.
 *
 * The loop stops as soon as the light has settled.
 */
(function (root) {
  'use strict';

  var LAMP_HEIGHT = 0.3;                 // how far off the dashboard the torch is held, in page widths
  var REST = { x: 0.42, y: 0.3 };        // where it lies until it is picked up, in page sizes
  var LONGEST = 1.5;                     // of a shadow, against the height of the thing
  var EASE_PER_MS = 0.013;
  var SETTLED_PX = 0.3;

  // Pure: the lamp over (x, y) as seen from a surface at (cx, cy).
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

  // Pure: where the torch would have to be held to light the page like that.
  function toPointer(lamp, width, height) {
    return { x: width * (0.5 + 0.5 * lamp.x), y: height * (0.5 - 0.5 * lamp.y) };
  }

  // Pure: where the glint sits on something rounded, -1..1 each way, y down.
  function spot(lamp) {
    var hz = lamp.z + 1;
    var size = Math.sqrt(lamp.x * lamp.x + lamp.y * lamp.y + hz * hz) || 1;
    return { x: lamp.x / size, y: -lamp.y / size };
  }

  // Pure: the shadow: how far it reaches each way (y down), as a share of the
  // thing's height, and the same as an angle and a length.
  function shadow(lamp) {
    var z = Math.max(lamp.z, 0.05);
    var x = -lamp.x / z, y = lamp.y / z;
    var long = Math.sqrt(x * x + y * y);
    var k = long > LONGEST ? LONGEST / long : 1;
    return { x: x * k, y: y * k, turn: Math.atan2(y, x) * 180 / Math.PI, length: Math.min(long, LONGEST) };
  }

  function attach(doc, opts) {
    var parts = [];
    function piece(name, host) {
      var b = doc.createElement('b');
      b.className = name;
      b.setAttribute('aria-hidden', 'true');
      host.appendChild(b);
      return b;
    }
    // A screen: its wear, then the reflection. A part: its glint; the shadow is CSS.
    function glass(host) {
      var g = piece('glare', host);
      piece('wear', g);
      parts.push({ el: g });
    }
    piece('pane', doc.getElementById('desktop'));    // a tube is dark glass: the torch does not light it up like steel
    glass(doc.getElementById('desktop'));
    Array.prototype.forEach.call(doc.querySelectorAll('.icons > .icon, #startBtn, .tray'), glass);
    Array.prototype.forEach.call(doc.querySelectorAll('.toggle'), function (t) { piece('shade', t); piece('stem', t); piece('glint', t); parts.push({ el: t }); });
    Array.prototype.forEach.call(doc.querySelectorAll('.lever > i'), function (k) { piece('glint', k); parts.push({ el: k }); });
    Array.prototype.forEach.call(doc.querySelectorAll('.lamp'), function (l) { piece('shade', l); piece('glow', l); piece('key', l); piece('glint', l); parts.push({ el: l }); });
    var pool = piece('torch', doc.body);

    var at = null, held = null, running = false, last = 0;

    function goal() { return held || { x: root.innerWidth * REST.x, y: root.innerHeight * REST.y }; }

    function light() {
      var height = Math.max(root.innerWidth, root.innerHeight) * LAMP_HEIGHT;
      var rects = parts.map(function (p) { return p.el.getBoundingClientRect(); });   // all reads before any write
      pool.style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px)';
      parts.forEach(function (p, i) {
        var r = rects[i];
        if (!r.width) return;
        var lamp = fromPointer(at.x, at.y, r.left + r.width / 2, r.top + r.height / 2, height);
        var g = spot(lamp), s = shadow(lamp), style = p.el.style;
        style.setProperty('--gx', g.x.toFixed(3));
        style.setProperty('--gy', g.y.toFixed(3));
        style.setProperty('--lit', lamp.z.toFixed(3));
        style.setProperty('--sx', s.x.toFixed(3));
        style.setProperty('--sy', s.y.toFixed(3));
        style.setProperty('--turn', s.turn.toFixed(1) + 'deg');
        style.setProperty('--long', s.length.toFixed(3));
      });
    }

    function frame(now) {
      var k = 1 - Math.exp(-EASE_PER_MS * Math.min(100, now - last));
      last = now;
      var to = goal();
      at = { x: at.x + (to.x - at.x) * k, y: at.y + (to.y - at.y) * k };
      running = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > SETTLED_PX;
      light();
      if (running) opts.frame(frame);
    }
    function wake() {
      if (running) return;
      running = true;
      last = opts.now();
      opts.frame(frame);
    }

    var tilted = false;
    function onPointer(ev) { if (!tilted) { held = { x: ev.clientX, y: ev.clientY }; wake(); } }
    doc.addEventListener('pointermove', onPointer, { passive: true });
    doc.addEventListener('pointerdown', onPointer, { passive: true });
    root.addEventListener('resize', wake);
    // A lever or a screen that has just moved catches the light differently.
    doc.addEventListener('click', function () { opts.later(wake, 60); });

    root.addEventListener('deviceorientation', function (ev) {
      if (typeof ev.beta !== 'number' || typeof ev.gamma !== 'number') return;   // a laptop: event, no sensor
      var turned = root.screen && root.screen.orientation ? root.screen.orientation.angle : (root.orientation || 0);
      tilted = true;
      held = toPointer(fromTilt(ev.beta, ev.gamma, turned), root.innerWidth, root.innerHeight);
      wake();
    });
    // iPhones hand the sensor over only after a tap and a yes.
    var Sensor = root.DeviceOrientationEvent;
    if (Sensor && typeof Sensor.requestPermission === 'function') {
      doc.addEventListener('click', function () {
        Sensor.requestPermission().catch(function () { root.console.info('torch: no tilt sensor, following the finger'); });
      }, { once: true });
    }
    at = goal();
    wake();
  }

  if (typeof document !== 'undefined' && document.getElementById && document.getElementById('desktop') && root.requestAnimationFrame) {
    attach(document, { frame: root.requestAnimationFrame.bind(root), later: root.setTimeout.bind(root), now: function () { return root.performance.now(); } });
  }

  var exported = { fromPointer: fromPointer, fromTilt: fromTilt, toPointer: toPointer, spot: spot, shadow: shadow };
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.LakehorseGlare = exported;
})(typeof window !== 'undefined' ? window : globalThis);
