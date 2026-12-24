# Fast stream plan (2026-12-13)

Status: modules 2-5 built and tested in one pass (owner asked to just build it); module 1's iOS risk handled by using .m4a instead of ADTS. Details in HANDOFF.md, 2026-12-13. Not yet flashed.

Goal: songs played on a phone or computer over Wi-Fi start quickly and play without gaps. The Bluetooth speaker stays on full-quality WAV always.

Why: a 44.1 kHz 16-bit WAV needs 176 KB/s. With Bluetooth on, the box gives 22-40 KB/s per the 2026-12-03 audit (2-segment send window, ~100 ms RTT under modem sleep). With Bluetooth off, two parallel ranges give 190-300 KB/s, barely enough, so any Wi-Fi loss shows up as a gap. See PERFORMANCE-AUDIT-2026-12-03.md item 2.

## Decisions

- Each song keeps `Song.wav` as the master. The upload page also writes `Song.aac` beside it: AAC-LC 160 kbps, ADTS, from the existing encoder in `data/wavconvert.js`.
- The library pairs files by base name and shows one row. A lone `.aac` (song-prep output) still shows as its own song.
- The box speaker is untouched: `sdstore::nextAfter()` only picks `.wav`.
- Network playback picks the format automatically. `wavstream.js` measures download speed in the first seconds. If the link can finish the WAV before playback catches up, it plays the WAV after a cushion sized to the measured rate. If not, it switches to the `.aac` copy and says so in the status line.
- An "Always high quality" style tick in the player window (under "Play songs on", shown only when this device plays) overrides the automatic choice. Per device, in localStorage. Help entry required.
- A song with no `.aac` copy plays the WAV and says it has no fast copy.

## Known limits

- iPhone 8 / iOS 16 has no WebCodecs AudioEncoder, so uploads from it land WAV only. Chrome or Edge on a computer, and Android, write both.
- `SD_LIST_MAX_FILES` is 200, so about 100 songs with pairs. Raise in firmware if needed.
- Raw ADTS has no seek index; iOS Safari seek and duration behaviour unverified (module 1).
- Fast mode is not perfectly gapless between songs: AAC priming (~50 ms) plus the element switch. Preload the next song to keep it short.

## Modules (one at a time, audited before delivery)

1. iOS spike: one `.aac` from song-prep, played from the box on the iPhone. Check duration, seek accuracy, and continuous play.
2. Upload writes the pair; library pairs and hides the companion; delete removes both.
3. Automatic format choice plus the override tick and its help entry.
4. Rate-aware cushion for WAV in `wavstream.js`.
5. Backfill for songs already on the card (box page button with Bluetooth off, or song-prep on the Mac; decide then).

Chosen: 160 kbps; per-device setting; backfill as a button on the box page. Auto threshold is 90% of the WAV rate rather than the 125% first proposed, since a near-rate link plays the WAV fine after a sized cushion.
