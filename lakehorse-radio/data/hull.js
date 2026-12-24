/* Lakehorse Radio: fetches the metal the windows are made of.
 *
 * The page is laid out on one picture of a dashboard, cut up by
 * tools/make_hull.py. The pieces live on the SD card (/game/hull/), like
 * everything big; the page itself stays in flash. An upright screen gets the same
 * hardware regrouped, so each shape fetches only its own pieces, and the other
 * set only if the phone is turned.
 *
 * Why a script does this when a stylesheet could name the files itself: the box
 * answers several large requests at once badly while Bluetooth shares the radio
 * (HANDOFF.md), and a stylesheet would ask for all of them while the page is still
 * starting up. So they are fetched one at a time, after the page has loaded.
 * hull.css has a flat colour under each one, so with no card, or before they
 * arrive, the page is plain but complete. The browser then keeps them.
 */
(function (root) {
  'use strict';

  var BASE = '/game/hull/';
  // Raise this when a picture changes: a browser may hold the old one for long.
  var VERSION = '4';
  // In the order they are noticed. `when` is the shape that needs the piece.
  var PARTS = [
    { file: 'dash.webp', name: '--hull-dash', when: 'wide' },
    { file: 'monitor.webp', name: '--hull-monitor', when: 'tall' },
    { file: 'screens.webp', name: '--hull-screens', when: 'tall' },
    { file: 'deck.webp', name: '--hull-deck', when: 'tall' },
    { file: 'knobs.webp', name: '--hull-knobs' },
    { file: 'keys.webp', name: '--hull-keys' },
    { file: 'scuffs.webp', name: '--hull-scuffs' },
    { file: 'patina.webp', name: '--hull-patina' },
    { file: 'switches.webp', name: '--hull-switches' }
  ];
  // The same line hull.css draws between the two layouts.
  var TALL = '(max-aspect-ratio: 5/4)';
  var START_DELAY_MS = 150;

  function urlOf(part) { return BASE + part.file + '?v=' + VERSION; }

  // Pure: the pieces a shape needs that have not been asked for yet.
  function needed(parts, shape, asked) {
    return parts.filter(function (p) { return (!p.when || p.when === shape) && asked.indexOf(p.file) < 0; });
  }

  // Loads each picture in turn and calls show(name, url) for those that arrive.
  // One that fails is reported and skipped; the rest still load.
  function dress(parts, load, show, warn) {
    return parts.reduce(function (before, part) {
      return before.then(function () {
        return load(urlOf(part)).then(
          function () { show(part.name, urlOf(part)); },
          function () { warn('hull: no ' + part.file + ' on the card, using a flat colour'); }
        );
      });
    }, Promise.resolve());
  }

  function loadImage(url) {
    return new Promise(function (resolve, reject) {
      var img = new root.Image();
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
  }

  function start() {
    var style = root.document.documentElement.style;
    var query = root.matchMedia ? root.matchMedia(TALL) : { matches: false };
    var asked = [];
    var queue = Promise.resolve();
    function dressFor() {
      var parts = needed(PARTS, query.matches ? 'tall' : 'wide', asked);
      asked = asked.concat(parts.map(function (p) { return p.file; }));
      queue = queue.then(function () {
        return dress(parts, loadImage,
          function (name, url) { style.setProperty(name, 'url("' + url + '")'); },
          function (text) { root.console.warn(text); });
      });
    }
    if (query.addEventListener) query.addEventListener('change', dressFor);
    dressFor();
  }

  if (typeof document !== 'undefined' && typeof root.Image === 'function') {
    root.addEventListener('load', function () { root.setTimeout(start, START_DELAY_MS); });
  }

  var exported = { PARTS: PARTS, urlOf: urlOf, needed: needed, dress: dress };
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.LakehorseHull = exported;
})(typeof window !== 'undefined' ? window : globalThis);
