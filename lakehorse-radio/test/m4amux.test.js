// Tests for data/m4amux.js. Run: node test/m4amux.test.js
// The ffmpeg cases need ffmpeg and ffprobe on PATH; they are skipped without.
// They encode a test tone to AAC (ADTS), strip the ADTS headers to get the raw
// frames WebCodecs would hand over, mux those, and check that ffmpeg reads the
// .m4a with the right length, decodes it to exactly the same samples as the
// ADTS original, and seeks to the right place.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const M = require('../data/m4amux.js');

function have(cmd) {
  try { execFileSync(cmd, ['-version'], { stdio: 'ignore' }); return true; } catch (e) { return false; }
}

/* Raw AAC frames out of an ADTS stream. */
function adtsFrames(buf) {
  const frames = [];
  let at = 0;
  while (at + 7 <= buf.length) {
    assert.strictEqual(buf[at], 0xff, 'ADTS sync at ' + at);
    const protectionAbsent = buf[at + 1] & 1;
    const len = ((buf[at + 3] & 3) << 11) | (buf[at + 4] << 3) | (buf[at + 5] >> 5);
    const head = protectionAbsent ? 7 : 9;
    frames.push(new Uint8Array(buf.subarray(at + head, at + len)));
    at += len;
  }
  return frames;
}

function readBox(bytes, type) {
  for (let i = 0; i + 8 <= bytes.length; i++) {
    if (String.fromCharCode(bytes[i + 4], bytes[i + 5], bytes[i + 6], bytes[i + 7]) === type) return i;
  }
  return -1;
}

const tests = {
  'AudioSpecificConfig for 44.1 kHz stereo AAC-LC is 12 10'() {
    assert.deepStrictEqual(Array.from(M.audioSpecificConfig(44100, 2)), [0x12, 0x10]);
    assert.deepStrictEqual(Array.from(M.audioSpecificConfig(48000, 2)), [0x11, 0x90]);
    assert.throws(() => M.audioSpecificConfig(12345, 2));
  },
  'lays the file out ftyp, moov, mdat and points stco into mdat'() {
    const frames = [];
    for (let i = 0; i < 100; i++) frames.push(new Uint8Array(200 + i).fill(i));
    const parts = M.muxParts(frames, { sampleRate: 44100, channels: 2 });
    const header = parts[0];
    assert.strictEqual(readBox(header, 'ftyp'), 0);
    const moovAt = readBox(header, 'moov');
    const mdatAt = readBox(header, 'mdat');
    assert.ok(moovAt > 0 && mdatAt > moovAt, 'moov before mdat');
    assert.strictEqual(mdatAt + 8, header.length, 'header ends where the audio starts');
    const stco = readBox(header, 'stco');
    const dv = new DataView(header.buffer, header.byteOffset);
    const count = dv.getUint32(stco + 12);
    assert.strictEqual(count, Math.ceil(100 / 43));
    assert.strictEqual(dv.getUint32(stco + 16), header.length, 'first chunk starts at the first frame');
    let second = header.length;
    for (let i = 0; i < 43; i++) second += frames[i].length;
    assert.strictEqual(dv.getUint32(stco + 20), second, 'second chunk after 43 frames');
  },
  'refuses an empty song'() {
    assert.throws(() => M.muxParts([], { sampleRate: 44100, channels: 2 }), /no audio/);
  }
};

const ffmpegTests = {
  'ffmpeg reads, decodes and seeks the muxed file exactly like the ADTS source'() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'm4amux-'));
    const adts = path.join(dir, 'tone.aac');
    const m4a = path.join(dir, 'tone.m4a');
    // 12.5 s, stereo, a sweep on the left and noise on the right, so any frame
    // out of place changes the decoded samples.
    execFileSync('ffmpeg', ['-v', 'error', '-y',
      '-f', 'lavfi', '-i', 'aevalsrc=sin(2*PI*(200+40*t)*t)|0.3*random(0)-0.15:s=44100:d=12.5',
      '-c:a', 'aac', '-b:a', '160k', '-f', 'adts', adts]);
    const frames = adtsFrames(fs.readFileSync(adts));
    const parts = M.muxParts(frames, { sampleRate: 44100, channels: 2 });
    fs.writeFileSync(m4a, Buffer.concat(parts.map((p) => Buffer.from(p))));

    const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json',
      '-show_streams', '-show_format', m4a]).toString());
    const s = probe.streams[0];
    assert.strictEqual(s.codec_name, 'aac');
    assert.strictEqual(s.profile, 'LC');
    assert.strictEqual(Number(s.sample_rate), 44100);
    assert.strictEqual(s.channels, 2);
    assert.strictEqual(Number(s.nb_frames), frames.length);
    const expected = frames.length * 1024 / 44100;
    assert.ok(Math.abs(Number(probe.format.duration) - expected) < 0.001, 'duration ' + probe.format.duration);
    assert.ok(/M4A|isom|mp4/.test(probe.format.format_name), probe.format.format_name);

    const pcm = (file, ss) => execFileSync('ffmpeg', ['-v', 'error'].concat(ss ? ['-ss', ss] : [])
      .concat(['-i', file, '-f', 's16le', '-ac', '2', '-ar', '44100', '-']), { maxBuffer: 1 << 26 });
    const a = pcm(adts);
    const b = pcm(m4a);
    assert.ok(a.length > 44100 * 4 * 12, 'decoded the whole tone');
    assert.ok(a.equals(b), 'identical samples from ADTS and from the .m4a');

    // Seek: decoding from 7.0 s must start exactly at sample 7.0 * 44100 of the
    // full decode, give exactly what the ADTS source gives for the same seek,
    // and match the full decode on the tone channel. (The noise channel is
    // stored as "noise here" and regenerated from the decoder's own random
    // state, so it differs after any seek, in the source too.)
    const seek = pcm(m4a, '7.0');
    assert.strictEqual(b.length / 4 - seek.length / 4, 7 * 44100, 'seek lands on sample 308700');
    assert.ok(seek.equals(pcm(adts, '7.0')), 'same as seeking the ADTS source');
    const want = b.subarray(b.length - seek.length);
    let diff = 0;
    for (let i = 2048; i < seek.length / 4; i++) {
      diff = Math.max(diff, Math.abs(seek.readInt16LE(i * 4) - want.readInt16LE(i * 4)));
    }
    assert.ok(diff < 64, 'tone channel matches after the seek (max diff ' + diff + ')');
    fs.rmSync(dir, { recursive: true, force: true });
  }
};

let failed = 0;
const run = Object.assign({}, tests, have('ffmpeg') && have('ffprobe') ? ffmpegTests : {});
if (!have('ffmpeg')) console.log('skip  ffmpeg cases (ffmpeg not found)');
for (const [name, fn] of Object.entries(run)) {
  try { fn(); console.log('ok    ' + name); } catch (e) { failed++; console.log('FAIL  ' + name + '\n      ' + e.message); }
}
if (failed) process.exit(1);
