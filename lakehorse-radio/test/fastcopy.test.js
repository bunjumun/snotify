// The fast-copy path of data/wavconvert.js end to end, in node: a WAV goes
// through toFastCopy with a stand-in AudioEncoder that hands over real AAC
// frames (made by ffmpeg from the same WAV), and the .m4a that comes out must
// decode in ffmpeg to the right length. Needs ffmpeg; skipped without.
// Run: node test/fastcopy.test.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

let ffmpeg = true;
try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch (e) { ffmpeg = false; }
if (!ffmpeg) { console.log('skip  fast copy (ffmpeg not found)'); process.exit(0); }

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fastcopy-'));
const wavPath = path.join(dir, 'Song.wav');
const adtsPath = path.join(dir, 'ref.aac');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=f=330:d=6:sample_rate=44100',
  '-ac', '2', '-c:a', 'pcm_s16le', wavPath]);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wavPath, '-c:a', 'aac', '-b:a', '160k', '-f', 'adts', adtsPath]);
const adts = fs.readFileSync(adtsPath);
const frames = [];
for (let at = 0; at + 7 <= adts.length;) {
  const len = ((adts[at + 3] & 3) << 11) | (adts[at + 4] << 3) | (adts[at + 5] >> 5);
  frames.push(new Uint8Array(adts.subarray(at + ((adts[at + 1] & 1) ? 7 : 9), at + len)));
  at += len;
}

// Stand-ins for the browser's WebCodecs: the encoder checks the config it is
// given and, on flush, emits the ffmpeg frames with the decoder description.
const seen = { configs: [], encodedFrames: 0 };
global.AudioData = class { constructor(o) { this.numberOfFrames = o.numberOfFrames; } close() {} };
global.AudioEncoder = class {
  static isConfigSupported(c) { return Promise.resolve({ supported: c.codec === 'mp4a.40.2' && c.aac.format === 'aac' }); }
  constructor(h) { this.h = h; this.encodeQueueSize = 0; }
  configure(c) { seen.configs.push(c); }
  encode(d) { seen.encodedFrames += d.numberOfFrames; }
  flush() {
    frames.forEach((f, i) => this.h.output({ byteLength: f.length, copyTo: (b) => b.set(f) },
      i === 0 ? { decoderConfig: { description: new Uint8Array([0x12, 0x10]).buffer } } : undefined));
    return Promise.resolve();
  }
  close() {}
};

// A File-like Blob for readHeader/slice.
const W = require('../data/wavconvert.js');
const blob = new Blob([fs.readFileSync(wavPath)]);

W.toFastCopy(blob, 'Song.wav', () => {}).then(async (r) => {
  assert.strictEqual(r.name, 'Song.m4a');
  assert.strictEqual(seen.configs[0].aac.format, 'aac', 'raw frames, not ADTS');
  assert.strictEqual(seen.configs[0].bitrate, 160000);
  assert.strictEqual(seen.encodedFrames, 6 * 44100, 'every sample went to the encoder');
  const out = path.join(dir, 'Song.m4a');
  fs.writeFileSync(out, Buffer.from(await r.blob.arrayBuffer()));
  const d = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString());
  assert.ok(Math.abs(d - frames.length * 1024 / 44100) < 0.001, 'duration ' + d);
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', out, '-f', 's16le', '-'], { maxBuffer: 1 << 25 });
  assert.ok(pcm.length >= 6 * 44100 * 4, 'decodes the whole song');
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('ok    a WAV becomes a playable Song.m4a\nall passed');
}).catch((e) => { console.log('FAIL  ' + e.message); process.exit(1); });
