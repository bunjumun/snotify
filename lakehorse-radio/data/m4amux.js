/* Lakehorse Radio: wraps AAC frames in a plain .m4a (MP4) file.
 *
 * Why a container. The fast copy of each song is AAC, and a bare .aac file
 * (ADTS) has no index: a browser has to guess the length and guess where a
 * seek lands, and iOS Safari guesses worst. An .m4a carries a sample table
 * (every frame's size and the total duration) at the front of the file, so
 * the length is exact from the first request and a seek is one Range request
 * to the right byte.
 *
 * Input is what the browser's WebCodecs AudioEncoder gives with
 * aac: { format: 'aac' }: raw AAC-LC frames of 1024 samples each, plus the
 * AudioSpecificConfig ("description"). Output is one Blob laid out
 * ftyp, moov, mdat ("fast start"), so playback can begin before the whole
 * file has arrived.
 *
 * Only what one AAC track needs is written. Layout per ISO/IEC 14496-12 and
 * the esds descriptor per 14496-1 / 14496-14. Checked by test/m4amux.test.js,
 * which muxes real AAC frames and has ffmpeg read, decode and seek the result.
 */

(function (root) {
  'use strict';

  var FRAME_SAMPLES = 1024;     // AAC-LC: every frame is 1024 samples
  var FRAMES_PER_CHUNK = 43;    // about one second per chunk at 44.1 kHz

  var RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050,
               16000, 12000, 11025, 8000, 7350];

  /* The 2-byte AudioSpecificConfig for AAC-LC at this rate and channel count,
   * for when the encoder does not hand one over. */
  function audioSpecificConfig(sampleRate, channels) {
    var idx = RATES.indexOf(sampleRate);
    if (idx < 0) throw new Error('unsupported sample rate ' + sampleRate);
    var v = (2 << 11) | (idx << 7) | (channels << 3);   // object type 2 = AAC-LC
    return new Uint8Array([v >> 8, v & 0xff]);
  }

  /* ---- byte writing ---- */

  function Writer() { this.parts = []; this.size = 0; }
  Writer.prototype.u8 = function (v) { this.bytes([v & 0xff]); };
  Writer.prototype.u16 = function (v) { this.bytes([(v >>> 8) & 0xff, v & 0xff]); };
  Writer.prototype.u24 = function (v) { this.bytes([(v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff]); };
  Writer.prototype.u32 = function (v) {
    this.bytes([(v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff]);
  };
  Writer.prototype.str = function (s) {
    var a = [];
    for (var i = 0; i < s.length; i++) a.push(s.charCodeAt(i));
    this.bytes(a);
  };
  Writer.prototype.zeros = function (n) { this.bytes(new Uint8Array(n)); };
  Writer.prototype.bytes = function (a) {
    var b = a instanceof Uint8Array ? a : new Uint8Array(a);
    this.parts.push(b);
    this.size += b.length;
  };
  Writer.prototype.toBytes = function () {
    var out = new Uint8Array(this.size);
    var at = 0;
    this.parts.forEach(function (p) { out.set(p, at); at += p.length; });
    return out;
  };

  /* A box: 4-byte size, 4-byte type, then whatever fill() writes. */
  function box(type, fill) {
    var w = new Writer();
    fill(w);
    var body = w.toBytes();
    var out = new Writer();
    out.u32(8 + body.length);
    out.str(type);
    out.bytes(body);
    return out.toBytes();
  }

  /* A full box: a box whose body starts with version and flags. */
  function fullBox(type, version, flags, fill) {
    return box(type, function (w) { w.u8(version); w.u24(flags); fill(w); });
  }

  /* An MPEG-4 descriptor (esds): tag, length, body. Lengths here are always
   * under 128, so one length byte; the guard keeps that honest. */
  function descriptor(tag, body) {
    if (body.length > 127) throw new Error('descriptor too long');
    var w = new Writer();
    w.u8(tag);
    w.u8(body.length);
    w.bytes(body);
    return w.toBytes();
  }

  function concat(list) {
    var w = new Writer();
    list.forEach(function (b) { w.bytes(b); });
    return w.toBytes();
  }

  var UNITY_MATRIX = [0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000];

  /* ---- the file ---- */

  function ftyp() {
    return box('ftyp', function (w) {
      w.str('M4A '); w.u32(0);
      w.str('M4A '); w.str('isom'); w.str('mp42');
    });
  }

  function esds(asc, maxFrame, avgBitrate, maxBitrate) {
    var dsi = descriptor(0x05, asc);
    var dcd = new Writer();
    dcd.u8(0x40);              // objectTypeIndication: MPEG-4 Audio
    dcd.u8(0x15);              // streamType 5 (audio) << 2 | upStream 0 | reserved 1
    dcd.u24(maxFrame);         // bufferSizeDB
    dcd.u32(maxBitrate);
    dcd.u32(avgBitrate);
    dcd.bytes(dsi);
    var es = new Writer();
    es.u16(1);                 // ES_ID
    es.u8(0);                  // no dependency, URL or OCR stream
    es.bytes(descriptor(0x04, dcd.toBytes()));
    es.bytes(descriptor(0x06, new Uint8Array([0x02])));   // SLConfig: predefined MP4
    var esd = descriptor(0x03, es.toBytes());
    return fullBox('esds', 0, 0, function (w) { w.bytes(esd); });
  }

  function moov(t, chunkOffsets) {
    var duration = t.sizes.length * FRAME_SAMPLES;   // in samples, the track timescale

    var mvhd = fullBox('mvhd', 0, 0, function (w) {
      w.u32(0); w.u32(0);                 // creation, modification
      w.u32(t.sampleRate); w.u32(duration);
      w.u32(0x00010000); w.u16(0x0100);   // rate 1.0, volume 1.0
      w.zeros(10);
      UNITY_MATRIX.forEach(function (v) { w.u32(v); });
      w.zeros(24);
      w.u32(2);                           // next track ID
    });

    var tkhd = fullBox('tkhd', 0, 3, function (w) {   // enabled, in movie
      w.u32(0); w.u32(0);
      w.u32(1); w.u32(0);                 // track ID, reserved
      w.u32(duration);
      w.zeros(8);
      w.u16(0); w.u16(0);                 // layer, alternate group
      w.u16(0x0100); w.u16(0);            // volume 1.0 (audio), reserved
      UNITY_MATRIX.forEach(function (v) { w.u32(v); });
      w.u32(0); w.u32(0);                 // width, height: none for audio
    });

    var mdhd = fullBox('mdhd', 0, 0, function (w) {
      w.u32(0); w.u32(0);
      w.u32(t.sampleRate); w.u32(duration);
      w.u16(0x55c4);                      // language "und"
      w.u16(0);
    });

    var hdlr = fullBox('hdlr', 0, 0, function (w) {
      w.u32(0); w.str('soun'); w.zeros(12); w.str('SoundHandler'); w.u8(0);
    });

    var smhd = fullBox('smhd', 0, 0, function (w) { w.u16(0); w.u16(0); });
    var dinf = box('dinf', function (w) {
      w.bytes(fullBox('dref', 0, 0, function (d) {
        d.u32(1);
        d.bytes(fullBox('url ', 0, 1, function () {}));   // data is in this file
      }));
    });

    var mp4a = box('mp4a', function (w) {
      w.zeros(6); w.u16(1);               // reserved, data reference index
      w.zeros(8);                         // version, revision, vendor
      w.u16(t.channels); w.u16(16);       // channel count, sample size
      w.u16(0); w.u16(0);                 // pre-defined, reserved
      w.u32(t.sampleRate * 65536 >>> 0);  // 16.16 fixed point
      w.bytes(esds(t.asc, t.maxFrame, t.avgBitrate, t.maxBitrate));
    });
    var stsd = fullBox('stsd', 0, 0, function (w) { w.u32(1); w.bytes(mp4a); });

    var stts = fullBox('stts', 0, 0, function (w) {
      w.u32(1); w.u32(t.sizes.length); w.u32(FRAME_SAMPLES);
    });

    var chunks = chunkOffsets.length;
    var lastCount = t.sizes.length - (chunks - 1) * FRAMES_PER_CHUNK;
    var stsc = fullBox('stsc', 0, 0, function (w) {
      var entries = lastCount === FRAMES_PER_CHUNK || chunks === 1 ? 1 : 2;
      w.u32(entries);
      w.u32(1); w.u32(chunks === 1 ? lastCount : FRAMES_PER_CHUNK); w.u32(1);
      if (entries === 2) { w.u32(chunks); w.u32(lastCount); w.u32(1); }
    });

    var stsz = fullBox('stsz', 0, 0, function (w) {
      w.u32(0); w.u32(t.sizes.length);
      t.sizes.forEach(function (s) { w.u32(s); });
    });

    var stco = fullBox('stco', 0, 0, function (w) {
      w.u32(chunks);
      chunkOffsets.forEach(function (o) { w.u32(o); });
    });

    var stbl = box('stbl', function (w) { w.bytes(concat([stsd, stts, stsc, stsz, stco])); });
    var minf = box('minf', function (w) { w.bytes(concat([smhd, dinf, stbl])); });
    var mdia = box('mdia', function (w) { w.bytes(concat([mdhd, hdlr, minf])); });
    var trak = box('trak', function (w) { w.bytes(concat([tkhd, mdia])); });
    return box('moov', function (w) { w.bytes(concat([mvhd, trak])); });
  }

  /* frames: Uint8Array per AAC frame, in order. opts: { sampleRate, channels,
   * description (AudioSpecificConfig bytes, optional) }. Returns the parts of
   * the file ([header bytes, frame, frame, ...]) so a caller can build a Blob
   * without copying the audio again; see mux(). */
  function muxParts(frames, opts) {
    if (!frames.length) throw new Error('no audio frames to write');
    var sizes = frames.map(function (f) { return f.length; });
    var total = sizes.reduce(function (a, b) { return a + b; }, 0);
    var seconds = frames.length * FRAME_SAMPLES / opts.sampleRate;
    var maxFrame = Math.max.apply(null, sizes);
    var t = {
      sampleRate: opts.sampleRate,
      channels: opts.channels,
      asc: opts.description && opts.description.length
        ? new Uint8Array(opts.description) : audioSpecificConfig(opts.sampleRate, opts.channels),
      sizes: sizes,
      maxFrame: maxFrame,
      avgBitrate: Math.round(total * 8 / seconds),
      maxBitrate: Math.round(maxFrame * 8 * opts.sampleRate / FRAME_SAMPLES)
    };

    // Chunk offsets depend on the size of moov, which does not depend on the
    // offsets' values, so measure it once with zeros and then fill them in.
    var chunkCount = Math.ceil(frames.length / FRAMES_PER_CHUNK);
    var head = ftyp();
    var moovSize = moov(t, new Array(chunkCount).fill(0)).length;
    var dataStart = head.length + moovSize + 8;
    var offsets = [];
    var at = dataStart;
    for (var c = 0; c < chunkCount; c++) {
      offsets.push(at);
      for (var f = c * FRAMES_PER_CHUNK; f < Math.min(frames.length, (c + 1) * FRAMES_PER_CHUNK); f++) at += sizes[f];
    }
    var mdatHeader = new Writer();
    mdatHeader.u32(8 + total);
    mdatHeader.str('mdat');
    var header = concat([head, moov(t, offsets), mdatHeader.toBytes()]);
    return [header].concat(frames);
  }

  function mux(frames, opts) {
    return new Blob(muxParts(frames, opts), { type: 'audio/mp4' });
  }

  var api = {
    mux: mux,
    muxParts: muxParts,
    audioSpecificConfig: audioSpecificConfig,
    FRAME_SAMPLES: FRAME_SAMPLES
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LakehorseM4a = api;
})(typeof window !== 'undefined' ? window : globalThis);
