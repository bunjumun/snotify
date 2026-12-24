/* Lakehorse Radio: the browser backend for player.js. Sound comes out of the
 * listener's own phone or computer.
 *
 * Two engines sit behind it, and the page never sees which one is running:
 *   - WAVs go through wavstream.js (Web Audio over two parallel Range
 *     requests). One connection from the box is too slow for a WAV; see the
 *     header of wavstream.js for the numbers.
 *   - Everything else (the .m4a fast copies, AAC from song-prep), and any WAV
 *     wavstream cannot read (not 16-bit PCM), goes through the hidden <audio>
 *     element with buffering.js holding it behind a cushion.
 *
 * Fast copies (2026-12-13, FAST-STREAM-PLAN.md). A WAV needs 176 KB/s; with
 * Bluetooth on the box sends 22-40 KB/s, and with it off the margin is thin.
 * Each Song.wav may have a Song.m4a beside it (AAC 160 kbps, 20 KB/s). Unless
 * the listener ticked "Always high quality", this picks per song:
 *   - the fast copy when the box's Bluetooth is on, or when the last measured
 *     download speed was too slow for a WAV;
 *   - otherwise the WAV, and if that turns out too slow (wavstream says the
 *     wait would be long, or playback ran dry) it switches to the fast copy
 *     at the same point in the song and stays on fast copies this session.
 * The Bluetooth speaker is not involved: the box always plays the WAV.
 *
 * The box streams to a limited number of phones (src/stream_gate.h) and refuses
 * the next one. Then the page says so, asks again every few seconds, and starts
 * the song by itself, at the same point, once the box has room.
 *
 * Both engines report through the same events, so player.js gets one shape of
 * progress whichever is playing. mode(text) says which quality is playing.
 *
 * iPhones (Safari, and Chrome, which is Safari underneath) need two more
 * things, learned when a phone showed "playing" with no sound:
 *   - With the ring/silent switch on silent, iOS mutes Web Audio but not
 *     <audio>. Playing a silent loop on the <audio> element puts the page in
 *     "playback" mode, which un-mutes Web Audio. So while wavstream plays, the
 *     element loops a tenth of a second of silence (navigator.audioSession
 *     does the same on iOS 17+, but an iPhone 8 stops at iOS 16).
 *   - iOS lets an element play from a script only if it was first played
 *     inside a tap. Starting the silent loop in the tap primes the element,
 *     so falling back to it later (wavstream rejects when Web Audio will not
 *     start, or a switch to the fast copy) is allowed to play.
 */

(function (root) {
  'use strict';

  var WAV_NEED = 44100 * 4;        // bytes per second of a 44.1 kHz 16-bit stereo WAV
  var WAV_FLOOR = 0.9;             // below this share of the WAV's rate, go straight to the fast copy
  var FAST_CUSHION = 4;            // seconds buffered before a fast copy starts
  var SLOW_STORE = 'lakehorse.radio.slowLink';   // sessionStorage: switched once already

  var BUSY_RETRY_MS = 5000;        // how often a waiting page asks the box again
  var BUSY_TEXT = 'The box is busy playing for someone else. Your song starts when it is free.';

  function urlFor(track) { return '/sd/' + encodeURIComponent(track); }

  // 0.1 s of 8 kHz mono 16-bit silence as a WAV, built once.
  var silenceUrl = null;
  function silence() {
    if (silenceUrl) return silenceUrl;
    var frames = 800;
    var buf = new ArrayBuffer(44 + frames * 2);
    var v = new DataView(buf);
    var str = function (at, t) { for (var i = 0; i < 4; i++) v.setUint8(at + i, t.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + frames * 2, true); str(8, 'WAVE');
    str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, frames * 2, true);
    silenceUrl = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    return silenceUrl;
  }
  function isWav(track) { return /\.wav$/i.test(track); }

  function slowLinkSeen() {
    try { return root.sessionStorage.getItem(SLOW_STORE) === '1'; } catch (e) { return false; }
  }
  function markSlowLink() {
    try { root.sessionStorage.setItem(SLOW_STORE, '1'); } catch (e) { /* private mode */ }
  }

  /* Pure: should this song play from its fast copy? Tested in
   * test/player-browser.test.js.
   *   o.hasFastCopy  the card has Song.m4a beside Song.wav
   *   o.alwaysHigh   the listener's override
   *   o.bluetooth    true / false / null (unknown)
   *   o.rate         last measured download speed, bytes/s, 0 if none
   *   o.slowSeen     this session already had to switch once */
  function chooseFast(o) {
    if (!o.hasFastCopy || o.alwaysHigh) return false;
    if (o.bluetooth === true || o.slowSeen) return true;
    // Just under the WAV's rate still plays it after a short sized cushion
    // (wavstream.js); well under it would mean a long wait, so skip the try.
    return !!o.rate && o.rate < WAV_NEED * WAV_FLOOR;
  }

  /* audio: the page's <audio> element (no controls; the player bar drives it).
   * opts (all optional functions):
   *   fastCopyFor(track)  name of the song's fast copy on the card, or null
   *   alwaysHigh()        true when the listener wants the WAV regardless
   *   bluetooth()         true / false / null for the box's Bluetooth */
  function create(audio, opts) {
    opts = opts || {};
    var fastCopyFor = opts.fastCopyFor || function () { return null; };
    var alwaysHigh = opts.alwaysHigh || function () { return false; };
    var bluetooth = opts.bluetooth || function () { return null; };

    var events = null;
    var engine = null;        // 'wav' | 'element' | null
    var wav = null;
    var buffer = null;
    var volume = 1;
    var current = null;       // the track name playing, as player.js knows it
    var switched = false;     // this song already moved to its fast copy

    var elementUrl = null;    // the song on the <audio> element
    var elementStart = 0;     // seconds it was asked to start from
    var waiting = null;       // {url, go, timer} while the box is busy with another phone

    function stopWaiting() {
      if (waiting) clearTimeout(waiting.timer);
      waiting = null;
    }

    /* Asks for one byte of `url`. true = another phone has the box. */
    function boxIsBusy(url) {
      return root.fetch(url, { headers: { Range: 'bytes=0-0' }, cache: 'no-store' })
        .then(function (r) { return root.LakehorseWavStream.isBusy(r); });
    }

    /* Says the box is busy and calls go() once it has room for this phone. */
    function waitForBox(url, go) {
      stopWaiting();
      var w = waiting = { url: url, go: go, timer: null };
      events.status(BUSY_TEXT);
      w.timer = setTimeout(checkBox, BUSY_RETRY_MS);
    }

    function checkBox() {
      var w = waiting;
      if (!w) return;
      clearTimeout(w.timer);
      // A box that does not answer at all is asked again too.
      boxIsBusy(w.url).catch(function () { return true; }).then(function (busy) {
        if (waiting !== w) return;   // stopped, or another song was picked meanwhile
        if (busy) { waitForBox(w.url, w.go); return; }
        waiting = null;
        events.status('');
        w.go();
      });
    }

    /* <audio> does not say why a song would not load, so ask the box. */
    function elementFailed() {
      if (engine !== 'element' || !elementUrl || waiting) return;
      var url = elementUrl;
      var at = audio.currentTime || elementStart;
      boxIsBusy(url).then(function (busy) {
        if (!busy || engine !== 'element' || elementUrl !== url || waiting) return;
        buffer.cancel();
        waitForBox(url, function () { playOnElement(url, { startAt: at, cushion: FAST_CUSHION }); });
      }).catch(function () { /* the box is not answering at all; nothing more to say */ });
    }

    function waitForWav(url, position) {
      wav.stop();
      waitForBox(url, function () {
        startWav(url).then(function () {
          if (engine === 'wav' && position > 0) wav.seek(position);
        });
      });
    }

    function startWav(url) {
      return wavPlayer().start(url).catch(function (e) {
        if (engine !== 'wav') return true;   // already switched to the fast copy
        if (e && e.busy) { waitForWav(url, 0); return true; }
        // A WAV wavstream cannot parse still plays, just through the element.
        events.status(e && e.message ? e.message + '; playing the plain way.' : '');
        playOnElement(url);
        return true;
      });
    }

    function useFast(track) {
      return chooseFast({
        hasFastCopy: !!fastCopyFor(track),
        alwaysHigh: !!alwaysHigh(),
        bluetooth: bluetooth(),
        rate: root.LakehorseWavStream ? root.LakehorseWavStream.lastRate() : 0,
        slowSeen: slowLinkSeen()
      });
    }

    function mode(text) { if (events.mode) events.mode(text); }

    /* The WAV was too slow: carry on from the same point on the fast copy. */
    function switchToFast(position, why) {
      if (engine !== 'wav' || switched || alwaysHigh()) return;
      var fast = fastCopyFor(current);
      if (!fast) return;
      switched = true;
      markSlowLink();
      playOnElement(urlFor(fast), { startAt: position, cushion: FAST_CUSHION });
      mode('Fast stream');
      events.status(why);
    }

    function wavPlayer() {
      if (wav) return wav;
      wav = root.LakehorseWavStream.createPlayer({
        status: function (t) { if (engine === 'wav') events.status(t); },
        ended: function () { if (engine === 'wav') events.ended(); },
        progress: function (pos, dur, playing) { if (engine === 'wav') events.progress(pos, dur, playing); },
        tooSlow: function (pos) {
          switchToFast(pos, 'The Wi-Fi is too slow for full quality right now, so this is the fast stream.');
        },
        stalled: function (pos) {
          switchToFast(pos, 'Switched to the fast stream to keep playing.');
        },
        busy: function (pos) { if (engine === 'wav') waitForWav(urlFor(current), pos); },
        bluetooth: bluetooth
      });
      wav.setVolume(volume);
      return wav;
    }

    function elementProgress() {
      if (engine !== 'element') return;
      var dur = isFinite(audio.duration) ? audio.duration : 0;
      events.progress(audio.currentTime, dur, !audio.paused);
    }

    // The element's job while wavstream plays: loop silence (see the header).
    function holdSessionOpen() {
      if (audio.getAttribute('src') !== silence()) {
        audio.loop = true;
        audio.src = silence();
      }
      var p = audio.play();
      if (p && p.catch) p.catch(function () { /* not in a tap; already primed or never will be */ });
    }

    function stopElement() {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }

    function playOnElement(url, startOpts) {
      if (wav) wav.stop();
      engine = 'element';
      elementUrl = url;
      elementStart = (startOpts && startOpts.startAt) || 0;
      audio.loop = false;
      if (!buffer) buffer = root.LakehorseBuffer.attach(audio, function (t) { if (engine === 'element') events.status(t); });
      buffer.start(url, startOpts);
    }

    return {
      name: 'browser',
      available: true,

      connect: function (e) {
        events = e;
        ['timeupdate', 'play', 'pause', 'durationchange'].forEach(function (type) {
          audio.addEventListener(type, elementProgress);
        });
        audio.addEventListener('error', elementFailed);
        audio.addEventListener('ended', function () { if (engine === 'element') events.ended(); });
      },

      play: function (track, nextTrack) {
        stopWaiting();
        current = track;
        switched = false;
        var fast = isWav(track) && useFast(track) ? fastCopyFor(track) : null;
        if (fast) {
          // buffering.js calls play() inside this tap, which primes the element on iOS.
          playOnElement(urlFor(fast), { cushion: FAST_CUSHION });
          mode('Fast stream');
          return Promise.resolve(true);
        }
        var url = urlFor(track);
        if (!root.LakehorseWavStream || !isWav(track)) {
          playOnElement(url);
          mode('');
          return Promise.resolve(true);
        }
        if (engine === 'element') audio.pause();
        if (buffer) buffer.cancel();   // the element is about to loop silence, not a song
        engine = 'wav';
        mode(fastCopyFor(track) ? 'High quality' : '');
        if (root.navigator && root.navigator.audioSession) root.navigator.audioSession.type = 'playback';
        holdSessionOpen();   // inside the tap: primes the element, un-mutes iOS
        var w = wavPlayer();
        // Only prefetch the next song when it will be played as a WAV too.
        w.setNext(nextTrack && isWav(nextTrack) && !useFast(nextTrack) ? urlFor(nextTrack) : null);
        return startWav(url);
      },

      pause: function () {
        if (waiting) {   // stop asking; pressing play asks again at once
          clearTimeout(waiting.timer);
          events.status('');
        }
        if (engine === 'wav') wav.pause();
        audio.pause();
      },

      resume: function () {
        if (waiting) { events.status(BUSY_TEXT); checkBox(); return; }
        if (engine === 'wav') {
          holdSessionOpen();
          wav.resume();
        } else if (engine === 'element') {
          audio.play().catch(function () { events.status('Tap play to start.'); });
        }
      },

      seek: function (seconds) {
        if (engine === 'wav') wav.seek(seconds);
        else if (engine === 'element') audio.currentTime = seconds;
      },

      setVolume: function (v) {
        volume = v;
        audio.volume = v;
        if (wav) wav.setVolume(v);
      },

      // Eight levels 0..8 for the sound this page is playing, or null. Only the
      // WAV engine can be tapped: routing the <audio> element through Web Audio
      // would mute it when its source is not same-origin, so those songs get
      // no bars here.
      bands: function () {
        if (engine !== 'wav' || !wav || !wav.spectrum || !root.LakehorseBandMeter) return null;
        var sp = wav.spectrum();
        return sp ? root.LakehorseBandMeter.levelsFromSpectrum(sp.db, sp.sampleRate, sp.fftSize) : null;
      },

      stop: function () {
        stopWaiting();
        if (wav) wav.stop();
        stopElement();
        engine = null;
        current = null;
        mode('');
      }
    };
  }

  /* Song.wav -> Song.m4a (the same rule as wavconvert.js fastCopyName, which
   * loads late; the list needs it as soon as the page is up). */
  function fastCopyName(wavName) { return String(wavName).replace(/\.wav$/i, '') + '.m4a'; }

  /* Pure: which .m4a on the card is the fast copy of which .wav. files is the
   * card listing ([{name}]). Returns {fast: {wav: m4a}, hidden: {m4a: true},
   * missing: [wav, ...]}. A .m4a with no WAV of the same name is a song of its
   * own and stays in the list. */
  function pairFastCopies(files) {
    var names = {};
    files.forEach(function (f) { names[f.name] = true; });
    var out = { fast: {}, hidden: {}, missing: [] };
    files.forEach(function (f) {
      if (!/\.wav$/i.test(f.name)) return;
      var m4a = fastCopyName(f.name);
      if (names[m4a]) { out.fast[f.name] = m4a; out.hidden[m4a] = true; }
      else out.missing.push(f.name);
    });
    return out;
  }

  var api = { create: create, chooseFast: chooseFast, pairFastCopies: pairFastCopies,
              fastCopyName: fastCopyName, WAV_NEED: WAV_NEED };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LakehorseBrowserPlayer = api;
})(typeof window !== 'undefined' ? window : globalThis);
