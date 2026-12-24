/* Lakehorse Radio: the on-box backend for player.js.
 *
 * The box plays the song itself, out of its Bluetooth speaker
 * (src/box_player.cpp), and this page is only the remote. Each call becomes
 * a POST to /api/player/*; what the box is doing comes back by polling
 * /api/player. Polling rather than an event stream because the server already
 * closes every connection (HANDOFF.md, Module 4).
 *
 * Every page set to the box's speaker is an equal remote (2026-12-23). It polls
 * from the moment it is connected, so it picks up a song another device
 * started, and follows whatever any of them does: song, pause, seek, volume.
 * The box alone decides what plays after a song (box_player.cpp). If the pages
 * did, several open at once would each start "the next one".
 *
 * Requests cost the box RAM it is short of with Bluetooth on, so a page asks
 * every 2 s while a song plays and moves the clock itself in between, every
 * 4 s otherwise, and not at all while hidden.
 *
 * `opts` exists for test/player-box.test.js: { fetch, setInterval,
 * clearInterval }. The page passes nothing and gets the browser's own.
 */

(function (root) {
  'use strict';

  var TICK_MS = 1000;
  var TICKS_PLAYING = 2;   // ticks between polls while a song plays
  var TICKS_IDLE = 4;      // and while paused or stopped

  function create(opts) {
    opts = opts || {};
    var doFetch = opts.fetch || root.fetch.bind(root);
    var every = opts.setInterval || root.setInterval.bind(root);
    var cancel = opts.clearInterval || root.clearInterval.bind(root);
    // A hidden page (another tab, locked screen) skips the poll so it costs
    // the box nothing, and catches up the moment it is looked at again.
    var doc = opts.doc || root.document;
    var isVisible = opts.isVisible || function () { return !(doc && doc.hidden); };

    var events = null;
    var timer = null;
    var ticks = 0;
    var last = null;          // the box's last answer
    var shown = '';           // the song the page is showing
    var position = 0;         // last.position, moved on between polls
    var oldError = '';        // an error from before this page looked
    var commands = 0;         // counts commands, to tell a poll that is out of date
    var lastStatusText = '';

    function say(text) {
      if (text === lastStatusText) return;
      lastStatusText = text;
      if (events) events.status(text);
    }

    function call(path, method) {
      return doFetch(path, { method: method || 'POST', cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d.ok) throw new Error(d.error || 'the box refused');
          return d;
        });
    }

    /* Tells the page what the box is doing now, whoever asked for it. */
    function apply(d) {
      if (!events) return;
      var before = last;
      last = d;
      position = d.position || 0;
      if (!before) oldError = d.error;
      if (!before || d.volume !== before.volume) {
        if (events.volume && isFinite(d.volume)) events.volume(d.volume);
      }
      if (d.track !== shown) {
        shown = d.track;
        if (d.track) events.advanced(d.track);
        else events.stopped();
      }
      if (d.track) {
        if (events.mode) events.mode('On ' + d.speaker);
        events.progress(position, d.duration || 0, d.state === 'playing');
      }
      if (d.error && d.error !== oldError) say(d.error);
      else if (d.track && !d.connected) say('Box speaker ' + d.speaker + ' is not connected. Switch it on (pairing mode the first time).');
      else say('');
    }

    function poll() {
      if (!isVisible()) return Promise.resolve();
      var asked = commands;
      return call('/api/player', 'GET').then(function (d) {
        // Asked before a command went out, so it may describe the old song.
        if (asked === commands) apply(d);
      }).catch(function () {
        say('Lost touch with the box.');
      });
    }

    function tick() {
      if (!isVisible()) return;
      var playing = !!last && last.state === 'playing';
      ticks++;
      if (ticks >= (playing ? TICKS_PLAYING : TICKS_IDLE)) {
        ticks = 0;
        poll();
      } else if (playing && last.connected) {
        position = Math.min(position + TICK_MS / 1000, last.duration || 0);
        events.progress(position, last.duration || 0, true);
      }
    }

    function onVisible() { if (timer !== null && isVisible()) poll(); }

    /* Sends a command. Only the newest one's answer counts. */
    function send(path) {
      var mine = ++commands;
      return call(path).then(function (d) {
        if (mine === commands) apply(d);
        return d;
      });
    }

    function command(path) {
      return send(path).catch(function (e) { say(e.message); });
    }

    return {
      name: 'box',
      available: true,
      sharesVolume: true,   // the box has one volume; a page joining must not push its own
      connect: function (e) {
        events = e;
        timer = every(tick, TICK_MS);
        if (doc && doc.addEventListener) doc.addEventListener('visibilitychange', onVisible);
        poll();
      },
      play: function (track) {
        lastStatusText = '';
        shown = track;   // player.js shows a tapped song at once
        return send('/api/player/play?name=' + encodeURIComponent(track)).then(function () { return true; }, function (e) {
          poll();        // go back to showing what is really on
          throw e;
        });
      },
      pause: function () { return command('/api/player/pause'); },
      resume: function () { return command('/api/player/resume'); },
      seek: function (s) { return command('/api/player/seek?t=' + encodeURIComponent(s)); },
      setVolume: function (v) { return command('/api/player/volume?v=' + encodeURIComponent(v)); },
      stop: function () { return command('/api/player/stop'); },
      /* Stops being a remote. The speaker plays on: it may be someone else's song. */
      detach: function () {
        if (timer !== null) cancel(timer);
        timer = null;
        events = null;
        if (doc && doc.removeEventListener) doc.removeEventListener('visibilitychange', onVisible);
      }
    };
  }

  /* Pure: where this page's songs should play, 'box' or 'browser'.
   *   o.choice     what the listener picked on this device, or null
   *   o.bluetooth  the box has Bluetooth switched on
   *   o.connected  its speaker is connected
   * With no choice made, a connected speaker makes every device a remote. */
  function choosePlayOn(o) {
    if (!o.bluetooth) return 'browser';
    if (o.choice) return o.choice;
    return o.connected ? 'box' : 'browser';
  }

  /* Whether this box was built with Bluetooth at all. Resolves false on any
   * failure, so an older box simply never offers the choice. */
  function probe(fetchFn) {
    var f = fetchFn || root.fetch.bind(root);
    return f('/api/player', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return !!(d && d.ok && d.built); })
      .catch(function () { return false; });
  }

  var exported = { create: create, probe: probe, choosePlayOn: choosePlayOn };
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.LakehorseBoxPlayer = exported;
})(typeof window !== 'undefined' ? window : globalThis);
