/* Lakehorse Radio — the music stored on the box's SD card.
 *
 * Lists, plays, uploads and deletes the files the box keeps itself. A classic
 * script like app.js, for the same reason: it has to run inside a phone's
 * cut-down captive-portal webview with nothing to import.
 *
 * Uploading converts first (wavconvert.js, shared with tools/song-prep.html).
 * Every song leaves the browser as 44.1 kHz 16-bit stereo WAV (format 'wav44'),
 * the shape a Bluetooth speaker takes, so the box never needs a decoder or a
 * resampler. A WAV already in that shape is sent as it is; a 24/32-bit WAV that
 * is already 44.1 kHz stereo is rewritten as 16-bit a few MB at a time; anything
 * else (mono, 48 kHz, FLAC, MP3, M4A, Ogg) is decoded whole in memory, which
 * is fine on a computer and may fail on a phone. A song can be paused, resumed
 * or cancelled while it uploads (sliceupload.js).
 *
 * Fast copies (2026-12-13, FAST-STREAM-PLAN.md): every Song.wav also gets a
 * Song.m4a beside it, made in this browser at upload (or later with "Make fast
 * copies"), which phones stream when the Wi-Fi cannot carry the WAV. The list
 * shows the pair as one song; deleting it deletes both. The box's Bluetooth
 * speaker only ever plays the WAV.
 *
 * Writing needs the box's pairing key (header X-Lakehorse-Key), the same one
 * the playlist push uses. It is handed out only on the box's own hotspot, so
 * this page fetches it there once and keeps it in localStorage.
 */

(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var CONVERT_POLL_MS = 3000;
  var KEY_STORE = 'lakehorse.radio.key';
  var files = [];
  var fastCopies = {};       // 'Song.wav' -> 'Song.m4a' when the card has both
  var missingFast = [];      // WAVs with no fast copy yet
  var bluetoothOn = null;    // from the speaker panel; null when unknown
  var ALWAYS_HIGH_STORE = 'lakehorse.radio.alwaysHigh';
  var playingName = '';
  var uploadEnabled = false;  // from /api/status, like keyRequired
  var keyRequired = false;   // from /api/status; the box decides, not the page

  function say(msg, kind) {
    var el = $('sdStatus');
    el.textContent = msg || '';
    el.className = 'status' + (kind ? ' ' + kind : '');
  }

  function megabytes(n) { return (n / (1024 * 1024)).toFixed(n > 1e8 ? 0 : 1) + ' MB'; }

  function key() { try { return localStorage.getItem(KEY_STORE) || ''; } catch (e) { return ''; } }
  function setKey(k) { try { localStorage.setItem(KEY_STORE, k); } catch (e) { /* private mode */ } }

  // ---------- Listing ----------

  function render(doc) {
    var list = $('sdList');
    list.textContent = '';
    files = doc.files || [];

    $('sdSpace').textContent = doc.mounted
      ? megabytes(doc.freeBytes) + ' free of ' + megabytes(doc.totalBytes)
      : 'No SD card in the box';
    $('sdUpload').hidden = !doc.mounted || !uploadEnabled;

    if (!doc.mounted) return;
    if (!files.length) {
      var empty = document.createElement('li');
      empty.className = 'muted';
      empty.textContent = 'Nothing stored on the box yet.';
      list.appendChild(empty);
      return;
    }

    files.sort(function (a, b) { return a.name.localeCompare(b.name); });
    var paired = window.LakehorseBrowserPlayer.pairFastCopies(files);
    fastCopies = paired.fast;
    missingFast = paired.missing;
    var shown = files.filter(function (f) { return !paired.hidden[f.name]; });
    trackNames = shown.filter(function (f) { return !/\.flac$/i.test(f.name); }).map(function (f) { return f.name; });
    if (player) player.setTracks(trackNames);
    showFastButton();
    shown.forEach(function (f) {
      var li = document.createElement('li');
      li.className = 'track' + (f.name === playingName ? ' playing' : '');
      li.dataset.name = f.name;
      li.setAttribute('data-help', 'sd-track');

      var title = document.createElement('span');
      title.className = 't';
      title.textContent = f.name;                       // never innerHTML: a name is data
      var size = document.createElement('span');
      size.className = 'state';
      size.textContent = /\.flac$/i.test(f.name) ? 'waiting to convert'
        : megabytes(f.size) + (fastCopies[f.name] ? ' + fast copy' : '');

      var del = document.createElement('button');
      del.className = 'btn';
      del.setAttribute('data-help', 'sd-delete');
      del.textContent = 'Delete';
      del.addEventListener('click', function (ev) { ev.stopPropagation(); remove(f.name); });

      li.appendChild(title);
      li.appendChild(size);
      li.appendChild(del);
      li.addEventListener('click', function () { if (!/\.flac$/i.test(f.name)) play(f.name); });
      list.appendChild(li);
    });
  }

  // AudioEncoder is the browser's; the writer scripts load late, so they are
  // checked again when a copy is actually made (storeFastCopy).
  function canMakeFastCopies() { return typeof AudioEncoder === 'function'; }

  function showFastButton() {
    var btn = $('sdFastCopies');
    if (!btn) return;
    var n = missingFast.length;
    btn.hidden = !n || !uploadEnabled || !canMakeFastCopies() || !!session;
    btn.textContent = 'Make fast copies (' + n + (n === 1 ? ' song)' : ' songs)');
  }

  function load() {
    return fetch('/api/sd', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(render)
      .catch(function () { say('Could not read the box\'s storage.', 'err'); });
  }

  // ---------- Playing ----------
  //
  // Everything goes through player.js, so these controls work the same for
  // every song and will keep working when on-box playback (player-box.js)
  // replaces the browser backend: that swap is the createPlayer line below.
  var VOLUME_STORE = 'lakehorse.radio.volume';
  var player = null;
  var reporter = null;
  var seekDragging = false;
  var volumeDragging = false;
  var duration = 0;

  function playerStatus(text) {
    var el = $('playerStatus');
    el.textContent = text;
    el.className = 'status';
  }

  function clock(s) {
    s = Math.max(0, Math.floor(s));
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }

  function showProgress(pos, dur, playing) {
    duration = dur;
    $('playTime').textContent = clock(pos) + ' / ' + clock(dur);
    $('playToggle').textContent = playing ? 'Pause' : 'Play';
    if (!seekDragging) $('playSeek').value = dur ? Math.round(1000 * pos / dur) : 0;
  }

  function showTrack(name) {
    playingName = name || '';
    $('nowPlaying').textContent = name || '';
    showProgress(0, 0, !!name);   // a new song starts at the left, not where the last one was
    $('playerBar').hidden = !name;
    var rows = $('sdList').querySelectorAll('li.track');
    for (var i = 0; i < rows.length; i++) {
      rows[i].classList.toggle('playing', rows[i].dataset.name === playingName);
    }
  }

  function savedVolume() {
    try {
      var v = localStorage.getItem(VOLUME_STORE);
      return v === null ? 1 : Number(v);
    } catch (e) { return 1; }
  }

  // Where songs play: this device's browser, or the box's own Bluetooth
  // speaker, which every device on the network shares as a remote
  // (player-box.js). While that speaker is connected it is where a device
  // starts out; a choice made here is remembered per device. (Not the old
  // 'playOn' key: that one was also written when Bluetooth went off, so it
  // does not say what the listener picked.)
  var PLAY_ON_STORE = 'lakehorse.radio.playOnChoice';
  var trackNames = [];
  var playKind = 'browser';

  function playOnChoice() {
    try {
      var c = localStorage.getItem(PLAY_ON_STORE);
      return c === 'box' || c === 'browser' ? c : null;
    } catch (e) { return null; }
  }

  function makePlayer(kind, volume) {
    var backend = kind === 'box'
      ? window.LakehorseBoxPlayer.create()
      : window.LakehorseBrowserPlayer.create($('player'), {
        fastCopyFor: function (name) { return fastCopies[name] || null; },
        alwaysHigh: alwaysHigh,
        bluetooth: function () { return bluetoothOn; }
      });
    // Songs this page plays count toward the alignment total (align-report.js).
    // The box counts its own, so a box player gets no tracker.
    var AR = window.LakehorseAlignReport;
    reporter = kind !== 'box' && AR ? AR.createTracker(AR.poster(function (u, o) { return fetch(u, o); })) : null;
    var tracker = reporter;
    player = window.LakehorsePlayer.createPlayer(backend, {
      progress: function (pos, dur, isPlaying) { showProgress(pos, dur, isPlaying); if (tracker) tracker.progress(pos, dur, isPlaying); },
      status: playerStatus,
      mode: function (text) { $('playQuality').textContent = text || ''; },
      track: function (name) { showTrack(name); if (tracker) tracker.track(name); },
      volume: function (v) { if (!volumeDragging) $('playVolume').value = Math.round(v * 100); }
    }, volume);
    // The matrix window asks this for bars while this page is the one playing.
    window.LakehorsePhoneBands = kind === 'box' ? null : function () { return backend.bands ? backend.bands() : null; };
    player.setTracks(trackNames);
    $('playVolume').value = Math.round(player.volume() * 100);
  }

  window.addEventListener('pagehide', function () { if (reporter) reporter.flush(); });

  function buildPlayer(kind) {
    // The box's volume is not this device's, so it is not carried over.
    var volume = player && playKind !== 'box' ? player.volume() : savedVolume();
    if (player) player.leave();
    playKind = kind;
    $('playOn').value = kind;
    $('playQuality').textContent = '';
    playerStatus('');
    makePlayer(kind, volume);
    showQualityRow();
  }

  // With Bluetooth switched off the box has no speaker, so "the box's
  // speaker" is greyed out and anyone left on it is moved to this device.
  // Otherwise a device moves by itself only while it has no song on.
  function matchPlayOnToBluetooth(info) {
    // Bluetooth just went off: the link is faster now, so forget that this
    // session had to fall back to fast copies.
    if (bluetoothOn === true && !info.bluetooth) {
      try { sessionStorage.removeItem('lakehorse.radio.slowLink'); } catch (e) { /* private mode */ }
    }
    bluetoothOn = !!info.bluetooth;
    var boxOption = $('playOn').querySelector('option[value="box"]');
    boxOption.disabled = !info.bluetooth;
    var want = window.LakehorseBoxPlayer.choosePlayOn({
      choice: playOnChoice(), bluetooth: bluetoothOn, connected: !!info.connected
    });
    if (want !== playKind && (!bluetoothOn || !player.current())) buildPlayer(want);
  }

  function setupPlayOn() {
    window.LakehorseBoxPlayer.probe().then(function (built) {
      if (!built) return;
      $('playOnRow').hidden = false;
      window.LakehorseSpeakerPanel.attach($, { onChange: matchPlayOnToBluetooth }).refresh();
      showQualityRow();
      $('playOn').addEventListener('change', function () {
        var wasPlayingOnBox = playKind === 'box' && player.isPlaying();
        try { localStorage.setItem(PLAY_ON_STORE, this.value); } catch (e) { /* private mode */ }
        buildPlayer(this.value);
        if (wasPlayingOnBox) playerStatus('The speaker plays on. Choose the box\'s speaker again to control it.');
      });
    });
  }

  // "Always high quality": the listener's override of the automatic choice,
  // remembered per device. Only meaningful when songs play on this device.
  function alwaysHigh() {
    try { return localStorage.getItem(ALWAYS_HIGH_STORE) === '1'; } catch (e) { return false; }
  }

  function showQualityRow() {
    $('qualityRow').hidden = $('playOn').value === 'box' && !$('playOnRow').hidden;
  }

  function setupQuality() {
    $('alwaysHigh').checked = alwaysHigh();
    $('alwaysHigh').addEventListener('change', function () {
      try { localStorage.setItem(ALWAYS_HIGH_STORE, this.checked ? '1' : '0'); } catch (e) { /* private mode */ }
      if (this.checked) { try { sessionStorage.removeItem('lakehorse.radio.slowLink'); } catch (e) { /* private mode */ } }
      playerStatus(this.checked ? 'Full quality from the next song. It may buffer longer first.'
                                : 'From the next song, the fast stream is used when the Wi-Fi is slow.');
    });
    showQualityRow();
  }

  function setupPlayer() {
    buildPlayer('browser');
    setupQuality();
    setupPlayOn();
    $('playVolume').value = Math.round(player.volume() * 100);
    $('playToggle').addEventListener('click', function () { player.toggle(); });
    $('playPrev').addEventListener('click', function () { player.previous(); });
    $('playNext').addEventListener('click', function () { player.next(); });
    $('playSeek').addEventListener('input', function () { seekDragging = true; });
    $('playSeek').addEventListener('change', function () {
      seekDragging = false;
      player.seek(duration * this.value / 1000);
    });
    $('playVolume').addEventListener('change', function () { volumeDragging = false; });
    $('playVolume').addEventListener('input', function () {
      volumeDragging = true;
      var v = player.setVolume(this.value / 100);
      if (playKind === 'box') return;   // the box remembers its own
      try { localStorage.setItem(VOLUME_STORE, String(v)); } catch (e) { /* private mode */ }
    });
  }

  function play(name) { player.play(name); }

  function deleteOne(name) {
    return fetch('/api/sd/delete?name=' + encodeURIComponent(name), {
      method: 'POST', headers: { 'X-Lakehorse-Key': key() }
    })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d.ok) throw new Error(d.error || 'delete failed'); });
  }

  function remove(name) {
    if (!confirm('Delete ' + name + ' from the box?')) return;
    var fast = fastCopies[name];
    deleteOne(name)
      .then(function () { return fast ? deleteOne(fast) : null; })
      .then(function () { say('Deleted ' + name + '.', 'ok'); })
      .catch(function (e) { say(e.message, 'err'); })
      .then(load);
  }

  // ---------- Upload ----------

  function send(blob, name, onProgress) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      // The raw file as the body, name in the query: the box parses this far
      // faster than a multipart form.
      xhr.open('POST', '/api/sd/upload?name=' + encodeURIComponent(name));
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');
      xhr.setRequestHeader('X-Lakehorse-Key', key());
      xhr.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      xhr.onerror = function () { reject(new Error('the connection to the box dropped')); };
      xhr.onload = function () {
        var d = {};
        try { d = JSON.parse(xhr.responseText); } catch (e) { /* not JSON */ }
        if (xhr.status === 200 && d.ok) return resolve(d);
        reject(new Error(d.error || ('the box answered ' + xhr.status)));
      };
      xhr.send(blob);
    });
  }

  // One song as a run of short POSTs rather than one long one. Measured on the
  // box (2026-11-27): a single 5-50 MB body was closed by the box after 2-7 MB
  // in 7 of 8 tries, while 512 KB bodies succeeded 10 of 10; 256 KB keeps the
  // loss of one slice cheap when the Wi-Fi is dropping packets. The loop, with
  // its retries, pause and cancel, lives in sliceupload.js so it can be tested.
  var LEGACY = {};           // sentinel: the box firmware predates sliced uploads
  var CANCEL_TRIES = 5;      // the box may still be closing the aborted slice

  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // Resolves with {status, d} for any HTTP answer; rejects only when no answer came.
  function postSlice(blob, name, offset, size, onProgress, track) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/sd/upload?name=' + encodeURIComponent(name) +
               '&offset=' + offset + '&size=' + size);
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');
      xhr.setRequestHeader('X-Lakehorse-Key', key());
      xhr.timeout = 60000;
      xhr.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      xhr.onerror = function () { reject(new Error('the connection to the box dropped')); };
      xhr.onabort = function () { reject(new Error('cancelled')); };
      xhr.ontimeout = function () { reject(new Error('the box stopped answering')); };
      xhr.onload = function () {
        var d = {};
        try { d = JSON.parse(xhr.responseText); } catch (e) { /* not JSON */ }
        resolve({ status: xhr.status, d: d });
      };
      if (track) track(function () { xhr.abort(); });
      xhr.send(blob);
    });
  }

  // Asks the box to throw away the half-written .part of a cancelled upload.
  // The slice that was aborted may still be open on the box for a moment, in
  // which case it answers 409 and this tries again.
  function discardPart(name, tries) {
    return fetch('/api/sd/upload-cancel?name=' + encodeURIComponent(name),
                 { method: 'POST', headers: { 'X-Lakehorse-Key': key() } })
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, d: d }; }); })
      .then(function (r) {
        if (r.status === 409 && tries > 1) return delay(600).then(function () { return discardPart(name, tries - 1); });
        return r.status === 200 && r.d.ok;
      })
      .catch(function () { return false; });
  }

  var session = null;   // the upload now running: {slices, cancelled, name}

  function showControls(on) {
    $('sdPause').hidden = !on;
    $('sdCancel').hidden = !on;
    $('sdPause').textContent = 'Pause';
    $('sdPause').disabled = true;   // only a sending song can pause; converting cannot
  }

  function togglePause() {
    if (!session) return;
    if (session.slices.isPaused()) {
      session.slices.resume();
      $('sdPause').textContent = 'Pause';
    } else {
      session.slices.pause();
      $('sdPause').textContent = 'Resume';
      say('Pausing after this piece...', '');
    }
  }

  function cancelUpload() {
    if (!session) return;
    session.cancelled = true;
    session.slices.cancel();
    if (session.abortDownload) session.abortDownload();
    say('Cancelling...', '');
  }

  // A .flac is on the card; the box turns it into the WAV, which takes about
  // 0.6x the song's length. Polls until it is done, so the next song waits.
  function convertOnBox(label, name, bar) {
    var wav = name.replace(/\.flac$/i, '.wav');
    return fetch('/api/sd/convert', { method: 'POST', headers: keyRequired ? { 'X-Lakehorse-Key': key() } : {} })
      .then(function (r) { if (!r.ok) throw new Error('the box would not start converting'); })
      .then(function poll() {
        return delay(CONVERT_POLL_MS).then(function () {
          return fetch('/api/sd/convert-status', { cache: 'no-store' }).then(function (r) { return r.json(); });
        }).then(function (st) {
          if (st.running) {
            if (st.totalFrames) bar.value = st.frames / st.totalFrames;
            say(label + ': the box is converting to WAV (' + Math.round(100 * st.frames / Math.max(1, st.totalFrames)) + '%)...', '');
            return poll();
          }
          if (st.error) throw new Error('the box could not convert ' + name + ': ' + st.error + ' (the .flac is kept on the card)');
          say(label + ': stored as ' + wav + '.', 'ok');
          return load();
        });
      });
  }

  /* Runs perItem(item, label, mine, bar) for each item in turn as one upload
   * session: Pause and Cancel work across all of them, and a cancelled
   * half-sent file is cleared from the card at the end. */
  function runSession(items, describe, perItem) {
    if (keyRequired && !key()) { say('Enter the pairing key first (see the note below).', 'err'); return; }
    var bar = $('sdBar');
    $('sdPick').disabled = true;
    session = {
      cancelled: false, name: '', abortDownload: null,
      slices: window.LakehorseSlices.create({ post: postSlice, delay: delay, say: say, megabytes: megabytes })
    };
    var mine = session;
    showControls(true);
    showFastButton();

    items.reduce(function (chain, item, i) {
      return chain.then(function () {
        if (mine.cancelled) return;
        var label = '(' + (i + 1) + '/' + items.length + ') ' + describe(item);
        bar.hidden = false; bar.value = 0;
        return perItem(item, label, mine, bar);
      });
    }, Promise.resolve())
      .catch(function (e) {
        if (e && e.cancelled) return;
        say('Upload failed: ' + e.message, 'err');
      })
      .then(function () {
        if (!mine.cancelled || !mine.name) return;
        return discardPart(mine.name, CANCEL_TRIES).then(function (ok) {
          say(ok ? 'Upload cancelled.' : 'Upload cancelled; the half-sent file will be cleared when the box restarts.', ok ? 'ok' : '');
        });
      })
      .then(function () {
        session = null;
        showControls(false);
        bar.hidden = true;
        $('sdPick').disabled = false;
        $('sdFile').value = '';
        load();
      });
  }

  /* Sends one blob as slices under `name`, bar moving from `from` to 1. */
  function sendBlob(blob, name, label, mine, bar, from) {
    mine.name = name;
    $('sdPause').disabled = false;
    var progress = function (p) { bar.value = from + p * (1 - from); };
    var onPaused = function (isPaused, at) {
      if (isPaused) say(label + ': paused at ' + megabytes(at) + ' of ' + megabytes(blob.size) + '.', '');
      else say(label + ': uploading ' + megabytes(blob.size) + '...', '');
    };
    return mine.slices.run(blob, name, progress, onPaused).then(function (d) {
      return d && d.legacy ? send(blob, name, progress) : d;
    });
  }

  /* Makes Song.m4a from a WAV and stores it. A song still plays without one,
   * so a failure here is reported and the session carries on; only a cancel
   * stops it. `from` is where on the bar this step starts. */
  function storeFastCopy(wavBlob, wavName, label, mine, bar, from) {
    if (!canMakeFastCopies() || !window.LakehorseWav || !window.LakehorseM4a) return Promise.resolve();
    $('sdPause').disabled = true;   // encoding cannot pause; sending can
    say(label + ': making the fast copy...', '');
    var mid = from + (1 - from) / 2;
    return window.LakehorseWav.toFastCopy(wavBlob, wavName, function (p) { bar.value = from + p * (mid - from); })
      .then(function (f) {
        if (mine.cancelled) return;
        say(label + ': uploading the fast copy (' + megabytes(f.blob.size) + ')...', '');
        return sendBlob(f.blob, f.name, label, mine, bar, mid).then(function () {
          mine.name = '';
          say(label + ': stored with its fast copy.', 'ok');
        });
      })
      .catch(function (e) {
        if (e && e.cancelled) throw e;
        say(label + ': stored, but the fast copy failed (' + (e && e.message) + ').', 'err');
      });
  }

  /* Stops a song that will not fit before any of it is sent. If the box does
   * not answer, the upload goes ahead and the box's own check decides. */
  function checkRoom(name, sendBytes, wavBytes) {
    return fetch('/api/sd', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .catch(function () { return {}; })
      .then(function (doc) {
        var why = window.LakehorseSlices.noRoom(name, sendBytes, wavBytes, doc.freeBytes, megabytes);
        if (why) throw new Error(why);
      });
  }

  function uploadAll(list) {
    var chosen = Array.prototype.slice.call(list);
    runSession(chosen, function (file) { return file.name; }, function (file, label, mine, bar) {
      say(label + ': preparing...', '');
      return window.LakehorseWav.toBlob(file, function (p) { bar.value = p * 0.25; say(label + ': converting...', ''); },
                                        { format: 'wav44' })
        .then(function (r) {
          if (mine.cancelled) return;
          r.wavBlob = r.blob;    // kept for the fast copy once the WAV is stored
          r.wavName = r.name;
          say(label + ': uploading ' + megabytes(r.blob.size) +
              (r.note ? ' (' + r.note + ')' : '') + '...', '');
          return window.LakehorseFlacSend.fromWav(r.blob, r.name, function (p) { bar.value = 0.25 * p; say(label + ': compressing for the trip...', ''); })
            .then(function (f) {
              r.blob = f.blob;
              r.name = f.name;
              return checkRoom(r.name, r.blob.size, r.wavBlob.size);
            })
            .then(function () { return r; });
        }).then(function (r) {
          if (!r || mine.cancelled) return;
          say(label + ': uploading ' + megabytes(r.blob.size) + '...', '');
          var progress = function (p) { bar.value = 0.25 + p * 0.25; };
          var onPaused = function (isPaused, at) {
            if (isPaused) say(label + ': paused at ' + megabytes(at) + ' of ' + megabytes(r.blob.size) + '.', '');
            else say(label + ': uploading ' + megabytes(r.blob.size) + '...', '');
          };
          mine.name = r.name;
          $('sdPause').disabled = false;
          return mine.slices.run(r.blob, r.name, progress, onPaused).then(function (d) {
            return d && d.legacy ? send(r.blob, r.name, progress) : d;
          }).then(function () {
            mine.name = '';
            if (/\.flac$/i.test(r.name)) return convertOnBox(label, r.name, bar);
            say(label + ': stored.', 'ok');
            return load();
          }).then(function () {
            if (mine.cancelled) return;
            return storeFastCopy(r.wavBlob, r.wavName, label, mine, bar, 0.5);
          });
        });
    });
  }

  /* Downloads a song from the card as a Blob, for making its fast copy. */
  function fetchSong(name, mine, onProgress) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', '/sd/' + encodeURIComponent(name));
      xhr.responseType = 'blob';
      xhr.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded / e.total, e.loaded, e.total); };
      xhr.onerror = function () { reject(new Error('the connection to the box dropped')); };
      xhr.onabort = function () { var e = new Error('cancelled'); e.cancelled = true; reject(e); };
      xhr.onload = function () {
        if (xhr.status === 200) resolve(xhr.response);
        else reject(new Error('the box answered ' + xhr.status));
      };
      mine.abortDownload = function () { xhr.abort(); };
      xhr.send();
    });
  }

  /* "Make fast copies": for songs stored before fast copies existed. Each WAV
   * comes back from the box, is encoded here and the copy is sent up. The
   * download is the slow part with Bluetooth on (a 77 MB song is about 40
   * minutes at 30 KB/s, under 10 with Optimize ticked), so the line says so. */
  function makeFastCopies() {
    var names = missingFast.slice();
    if (!names.length) return;
    var hint = bluetoothOn ? ' Ticking Optimize in the Speaker window makes this several times faster.' : '';
    runSession(names, function (n) { return n; }, function (name, label, mine, bar) {
      $('sdPause').disabled = true;   // a download cannot pause; Cancel still works
      return fetchSong(name, mine, function (p, got, total) {
        bar.value = p * 0.5;
        say(label + ': fetching from the box, ' + megabytes(got) + ' of ' + megabytes(total) + '.' + hint, '');
      }).then(function (blob) {
        mine.abortDownload = null;
        if (mine.cancelled) return;
        return storeFastCopy(blob, name, label, mine, bar, 0.5);
      });
    });
  }

  // ---------- Pairing key ----------

  function setupKey(status) {
    var box = $('sdKeyRow');
    keyRequired = !!(status && status.sdNeedsKey);
    uploadEnabled = !!(status && status.sdUpload);
    showFastButton();
    if (keyRequired && !key() && status.viaAccessPoint) {
      // On the hotspot the box hands the key over by itself.
      fetch('/api/pair').then(function (r) { return r.json(); }).then(function (d) {
        if (d.ok) { setKey(d.key); box.hidden = true; }
      });
    }
    box.hidden = !keyRequired || !!key();
    $('sdKeySave').addEventListener('click', function () {
      var v = $('sdKey').value.trim();
      if (v) { setKey(v); box.hidden = true; say('Key saved on this device.', 'ok'); }
    });
  }

  function init() {
    if (!$('sdList')) return;
    $('sdPick').addEventListener('click', function () { $('sdFile').click(); });
    $('sdPause').addEventListener('click', togglePause);
    $('sdCancel').addEventListener('click', cancelUpload);
    $('sdFastCopies').addEventListener('click', makeFastCopies);
    $('sdFile').addEventListener('change', function () {
      if (this.files.length) uploadAll(this.files);
    });
    setupPlayer();
    fetch('/api/status', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(setupKey)
      .catch(function () { setupKey(null); })
      .then(load);   // after the flags are known, so the upload button state is right
  }

  init();
})();
