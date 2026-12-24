/* Lakehorse Radio: the dashboard's switches and levers.
 *
 * Every one of them works a control that already exists on the page, by clicking
 * it or moving it as a finger would. So a switch owns no feature and cannot
 * disagree with the button it stands for: its position is read back from the page
 * twice a second, whoever changed it.
 *
 * SCREEN and NEXT are spring switches: they do one thing and flick back.
 *
 * The one request made here asks the box, once, whether its lights are on. The
 * matrix window only learns that when it is opened, and a switch has to be up or
 * down from the start.
 */
(function (root) {
  'use strict';

  var LOOK_MS = 500;
  var SPRING_MS = 260;
  var ASK_LIGHTS_MS = 4000;       // after the page and its pictures have had the radio
  var KEY_STEP = 5;
  var DEFAULT_PATTERN = 'bars';

  // Pure: where on a lever's travel (0 bottom, 1 top) a finger is.
  function travel(y, top, height) {
    if (!(height > 0)) return 0;
    return Math.max(0, Math.min(1, 1 - (y - top) / height));
  }

  // Pure: a lever's position as its control's value, and back.
  function toValue(at, min, max) { return Math.round(min + at * (max - min)); }
  function toTravel(value, min, max) { return max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0; }

  // Pure: which pattern the LIGHTS switch asks for.
  function lightsPress(mode, last) { return mode && mode !== 'off' ? 'off' : (last || DEFAULT_PATTERN); }

  function attach(doc, opts) {
    var el = function (id) { return doc.getElementById(id); };
    var mode = '';
    var lastPattern = '';

    function playing() { return !el('playerBar').hidden && el('playToggle').textContent === 'Pause'; }
    function startFirst() { var row = doc.querySelector('#sdList li.track'); if (row) row.click(); }
    function lights() {
      var on = doc.querySelector('#matrixModes [aria-pressed="true"]');
      if (on) mode = on.dataset.mode;
      if (mode && mode !== 'off') lastPattern = mode;
      return !!mode && mode !== 'off';
    }

    var held = {
      swMenu: { up: function () { return !el('startMenu').hidden; }, press: function () { el('startBtn').click(); } },
      swPlay: { up: playing, press: function () { if (el('playerBar').hidden) startFirst(); else el('playToggle').click(); } },
      swLights: {
        up: lights,
        press: function () {
          lights();
          doc.querySelector('#matrixModes [data-mode="' + lightsPress(mode, lastPattern) + '"]').click();
        }
      }
    };
    var sprung = {
      swScreen: opts.nextScreen,
      swNext: function () { if (el('playerBar').hidden) startFirst(); else el('playNext').click(); }
    };
    var levers = Array.prototype.slice.call(doc.querySelectorAll('.lever'));

    function look() {
      Object.keys(held).forEach(function (id) { el(id).setAttribute('aria-pressed', held[id].up() ? 'true' : 'false'); });
      levers.forEach(function (lever) {
        var input = el(lever.dataset.drives);
        lever.style.setProperty('--at', toTravel(+input.value, +input.min, +input.max).toFixed(3));
        lever.setAttribute('aria-valuenow', input.value);
      });
    }

    Object.keys(held).forEach(function (id) {
      el(id).addEventListener('click', function (ev) {
        ev.stopPropagation();       // or the shell takes it as a tap outside the menu
        held[id].press();
        look();
      });
    });
    Object.keys(sprung).forEach(function (id) {
      el(id).addEventListener('click', function () {
        el(id).setAttribute('aria-pressed', 'true');
        opts.later(function () { el(id).setAttribute('aria-pressed', 'false'); }, SPRING_MS);
        sprung[id]();
      });
    });

    levers.forEach(function (lever) {
      var input = el(lever.dataset.drives);
      var dragging = false;
      function send(type) { input.dispatchEvent(new root.Event(type, { bubbles: true })); }
      function set(value) { input.value = String(value); send('input'); look(); }
      function follow(ev) {
        var box = lever.getBoundingClientRect();
        var knob = lever.querySelector('i').getBoundingClientRect().height;
        set(toValue(travel(ev.clientY, box.top + knob / 2, box.height - knob), +input.min, +input.max));
      }
      lever.addEventListener('pointerdown', function (ev) { dragging = true; lever.setPointerCapture(ev.pointerId); follow(ev); });
      lever.addEventListener('pointermove', function (ev) { if (dragging) follow(ev); });
      function release() { if (dragging) { dragging = false; send('change'); } }
      lever.addEventListener('pointerup', release);
      lever.addEventListener('pointercancel', release);
      lever.addEventListener('keydown', function (ev) {
        var step = { ArrowUp: KEY_STEP, ArrowRight: KEY_STEP, ArrowDown: -KEY_STEP, ArrowLeft: -KEY_STEP }[ev.key];
        if (!step) return;
        ev.preventDefault();
        set(Math.max(+input.min, Math.min(+input.max, +input.value + step)));
        send('change');
      });
    });

    look();
    opts.every(look, LOOK_MS);
    opts.later(function () {
      if (mode) return;
      opts.fetch('/api/matrix', { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (!mode && d && d.mode) { mode = d.mode; look(); } })
        .catch(function () { root.console.warn('deck: the box did not say whether its lights are on'); });
    }, ASK_LIGHTS_MS);
    return { look: look };
  }

  if (typeof document !== 'undefined' && document.getElementById && document.getElementById('deck')) {
    // Late, because the player's controls are set up by the scripts after this one.
    root.addEventListener('load', function () {
      attach(document, {
        nextScreen: function () { root.LakehorseSwap.next(); },
        later: root.setTimeout.bind(root),
        every: root.setInterval.bind(root),
        fetch: root.fetch.bind(root)
      });
    });
  }

  var exported = { travel: travel, toValue: toValue, toTravel: toTravel, lightsPress: lightsPress, attach: attach };
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.LakehorseDeck = exported;
})(typeof window !== 'undefined' ? window : globalThis);
