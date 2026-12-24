# Performance audit, 2026-12-03 (read-only, nothing changed)

Scope: firmware in `src/`, page in `data/`, `platformio.ini`, `partitions.csv`, HANDOFF.md through the FLAC work of 2026-11-28, `docs/upload-plan-2026-11-27.md`, and the installed libraries in `.pio/libdeps/radio-core2`. No code was written, built or flashed. Every item says what is verified (read in source or in the measured figures in HANDOFF.md) and what is inference that still needs a measurement on the box.

Shipping build assumed: `env:radio-core2` (Arduino core 2.0.17 / IDF 4.4, Bluetooth on, matrix off).

## The short version

Almost every slow thing on this box traces back to one of two facts:

- **With Bluetooth on, every HTTP connection is capped at 2 TCP segments in flight** (`cfg::HTTP_SEND_WINDOW = 2 * 1436`, applied by `send_window.cpp` middleware), and modem sleep puts the round trip near 100 ms. Throughput per connection is window / RTT = 2,872 B / ~0.1 s, about 28 KB/s. The page fetches 2 ranges in parallel, so about 57 KB/s at best. HANDOFF.md measured 22-40 KB/s. The ceiling is arithmetic, not mysterious radio loss.
- **Internal RAM is the real budget**, and on this rev v1.0 chip PSRAM cannot take small or network buffers (pbuf byte-drop bug, `RUNTIME_PSRAM_THRESHOLD = 1600`). The send-window cap exists because of RAM. The matrix was cut because of RAM. The hotspot fails with Bluetooth on because of RAM.

So the levers are: send fewer bytes, move big transfers to a Bluetooth-off boot, or win back internal RAM so the cap can open up.

## Ranked findings

### 1. Upload mode: restart without Bluetooth for the length of an upload
**Outcome:** song uploads roughly 5-6x faster (estimate, see below).
- Verified: uploads with Bluetooth on measured 36 KB/s (Phase B spike). A 7-minute 77 MB WAV is about 36 minutes; as FLAC about 24 min plus 4 min decode.
- Verified: with Bluetooth off, card reads to the network measured 86-238 KB/s and ping 22 ms vs ~100 ms (HANDOFF, Module 6 speaker controls). `config.h` notes raw-body upload at about 220 KB/s from the pre-Bluetooth firmware.
- Inference: uploads in a Bluetooth-off boot land near that range, so a 77 MB song in roughly 6-15 minutes. Needs one measurement.
- Why it is cheap: the machinery already exists. `bt_speaker.cpp` has an RTC-only "setup boot" mark that skips Bluetooth for one boot without touching NVS, and `main.cpp setupBootTick()` already restarts back into Bluetooth when a condition clears. An "upload boot" is the same mark with a different exit condition (no upload and no FLAC conversion for N minutes).
- Side effect: the on-box FLAC decode also runs in that boot, without coex contention. The FLAC route's 20-30% transfer saving matters much less once the link is 5x faster, but it costs nothing to keep.
- Cost: the speaker is silent during an upload session. Page needs a clear "Uploading pauses the speaker" line.

### 2. Phone playback while the speaker is playing: send fewer bytes
**Outcome:** the original goal (phone streams, speaker plays, same time) actually becomes possible.
- Verified: a 44.1 kHz WAV needs 176 KB/s (48 kHz needs 192). The Bluetooth-on link gives 22-40 KB/s. No tuning closes a 5x gap.
- Option A, serve a compressed copy to phones. AAC at 256 kbps is 32 KB/s, which fits the link as it is today. The upload page already runs WebCodecs (AAC encoding is supported in Chromium per the 2026-11-27 check), so the browser could write `Song.m4a` (or `.aac`) next to `Song.wav` at upload time. The box keeps playing the WAV over Bluetooth; phones get the small file through a plain `<audio>` element with Range, which also retires most of `wavstream.js` for that path.
  - Context for the quality call: the speaker path is already lossy (A2DP SBC), so a 256 kbps AAC to the phone is in the same class as what ML301 receives.
  - Not verified, needs a short spike before any build: WebCodecs output container (raw AAC needs ADTS framing or an MP4 muxer), and seeking behaviour of that file in iOS Safari.
  - Your call: whether a lossy phone copy fits "no noticeable quality loss". FLAC to phones (about 69% of WAV per the spike, ~120 KB/s) does NOT fit the Bluetooth-on link either.
- Option B, open the send window for the one song stream only. Raising the cap from 2 to 4-6 segments for `/sd/` responses roughly doubles to triples that connection. Each extra segment in flight is about 1.5 KB of internal RAM per connection, and the floor under page traffic is already near 10 KB. Only reasonable after item 3 wins RAM back; even then it reaches maybe 60-90 KB/s, still short of a WAV. Useful for page and game loads, not a fix for WAV streaming.

### 3. Win back internal RAM
This unblocks the matrix, the hotspot with Bluetooth on, and item 2 option B.

**3a. Release the unused BLE controller memory (verified mechanism, size unmeasured).**
- Verified: the prebuilt core 2.0.17 sdkconfig sets `CONFIG_BTDM_CTRL_MODE_BTDM=y` (dual mode) with `CONFIG_BTDM_CTRL_BLE_MAX_CONN=3`.
- Verified: ESP32-A2DP v1.8.8 `BluetoothA2DPCommon::bt_start()` under `ARDUINO` just calls Arduino's `btStart()`, which enables whatever mode the sdkconfig says, so the controller runs dual mode. `BluetoothA2DPSource::reset_ble` defaults to `false`, and `bt_speaker.cpp` never sets it.
- Do NOT just call `set_reset_ble(true)`: it releases BLE memory, then Arduino's `btStart()` tries to enable BTDM, which the IDF refuses after a BLE release. The working order is: `esp_bt_controller_mem_release(ESP_BT_MODE_BLE)`, then `esp_bt_controller_init` with `cfg.mode = ESP_BT_MODE_CLASSIC_BT`, then `esp_bt_controller_enable(ESP_BT_MODE_CLASSIC_BT)`, all before `g_src.start()`. The library's `btStart()` then sees the controller enabled and returns true.
- Use `esp_bt_controller_mem_release`, not `esp_bt_mem_release`: the BLE host is still compiled into the prebuilt Bluedroid, and releasing host memory under it is a crash risk.
- Measure: boot line and idle `[hb]` free/largest before and after. Coex with A2DP is unchanged (modem sleep is still required).

**3b. The matrix's 13.5 KB is very likely FastLED 3.10, not the matrix.**
- Verified: `fastled/FastLED @ ^3.9.0` floated to **3.10.10** in `.pio/libdeps/radio-core2`. 3.10 is a large rewrite on ESP32: a channel-driver layer, an async RMT task (`fl_rmt4`, its own 2 KB stack), internal copies of the pixel data, plus network/OTA/audio modules in the tree.
- 64 pixels need almost nothing. Two candidates, measured in the existing `env:radio-core2-matrixbench` with free heap printed before and after init:
  - IDF 4.4's own RMT `led_strip` pattern (official example `examples/peripherals/rmt/led_strip`, translator feeding RMT RAM, no large buffers), drawn from the existing `matrix` task.
  - FastLED pinned to an older 3.x with the classic RMT driver.
- Either way the 4 KB `matrix` task stack could also go, by drawing from a task that already exists.

**3c. Board: ESP32-WROVER-E (rev v3). Flagged once.**
Your rule was "rev 3 only if RAM runs out". By the handoff's own numbers it has: the matrix is segmented off, the hotspot cannot serve pages with Bluetooth on, and the floor under page traffic is about 10 KB. Rev v3 removes the PSRAM cache bug, so pbufs and small structures can live in PSRAM again; HANDOFF measured 74 KB free that way before the rev v1.0 crashes forced the 1600 threshold. It must stay classic ESP32 (S3/C3/C6 have no Bluetooth Classic). 3a and 3b are worth doing either way; 3c is the one that changes the ceiling.

### 4. Page polling: fewer requests per open phone
- Verified: `speaker-panel.js` polls `/api/speaker` every 3 s from page load, forever, whether the speaker panel is open or the tab is visible. `player-box.js` polls `/api/player` every 1 s while the box plays. Neither checks `document.visibilityState`.
- Verified (HANDOFF): the heap floor follows request count ("heap dips with page traffic", 9.5-11 KB after repeated loads), and with Bluetooth on a new connection took 1-3 s.
- Change: pause both when the page is hidden; poll `/api/speaker` only while its window is open; one combined status call while the box plays; or the planned push channel (one SSE connection per phone) replacing all of it. Page-only for the first parts, no flash of firmware needed beyond `uploadfs`.
- Each extra phone currently adds about 80 requests a minute during box playback. This matters most for the hangout-box use case.

### 5. Pin library versions exactly
- Verified: `^` ranges floated AsyncTCP `^3.5.0` to 3.6.1 and FastLED `^3.9.0` to 3.10.10. The platform is pinned precisely for reproducibility, but the libraries are not, so a clean rebuild can change internal RAM use and quietly invalidate every heap figure in HANDOFF.md.
- Change: exact versions (`@ 3.6.1`, `@ 3.12.1`, ArduinoJson exact) in every env.

## Smaller items, measure before caring
- **Coex preference.** IDF 4.4 still exports `esp_coex_preference_set()` (marked deprecated; it may be a no-op in that coex library). Setting `ESP_COEX_PREFER_WIFI` while A2DP is idle and `BALANCE` while it streams is a one-line test. Verify by ping RTT and `/sd/` KB/s with ML301 connected but stopped.
- **Router DTIM.** Modem sleep wakes on DTIM. If the home router's DTIM period is above 1, RTT (and therefore item 2's throughput) scales with it. Free to check in the router settings. iPhone hotspot DTIM is not adjustable.
- **SD clock** is 10 MHz (`SD_SPI_HZ`). Raising it helps FLAC conversion (SD read+write was 60% of decode time) and box playback contention, not Wi-Fi. Only with short wires.
- **Lens on iPhone 8.** `text-shadow` on all body text whenever the lens is on makes every repaint of text heavier, and `lenstear` animates `top` (a layout property). Unmeasured; compare scroll smoothness with "Screen: clean" before changing anything.

## Deliberately not recommended
- Lowering the PSRAM threshold again on this chip: proven unsafe twice (heap corruption at 32, byte drops at 1024).
- Moving to core 3.x: A2DP to ML301 drops there (Module 5).
- Rebuilding the Arduino libraries with a custom sdkconfig (Arduino as an IDF component) to strip the BLE host and resize Wi-Fi/lwIP buffers. It works in principle and would win RAM, but it is a large build-system change for a gain the board swap gets more simply.

## Suggested order
Cheapest and most certain first: 5 (pin), 4 (polling, page only), 3a (BLE release, one measurement), 1 (upload boot), then 3b in the matrix bench. Item 2's spike decides whether the phone-plus-speaker case is solved by format. 3c whenever you decide.

## Sources checked
- ESP32-A2DP v1.8.8: `src/BluetoothA2DPCommon.cpp` (bt_start), `src/BluetoothA2DPSource.cpp` and `.h` (reset_ble).
- arduino-esp32 2.0.17: `cores/esp32/esp32-hal-bt.c` (btStart mode), `tools/sdk/esp32/sdkconfig`.
- ESP-IDF v4.4.7: `components/esp_wifi/include/esp_coexist.h`.
- FastLED 3.10.10: `src/platforms/esp/32/drivers/rmt/rmt_4/`.
- AsyncTCP 3.6.1 as installed in `.pio/libdeps/radio-core2`.
