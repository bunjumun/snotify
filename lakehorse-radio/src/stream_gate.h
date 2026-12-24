#pragma once
//
// How many song streams (/sd/*) the box keeps running at once.
//
// Found 2026-12-13: with Bluetooth up the box has ~25-30 KB of internal RAM
// free, and two parallel song streams (what wavstream.js opens for a WAV)
// used it up. Both streams fell to ~13 KB/s and the box stopped answering
// anything on the network for ~45 s, then the connections reset. One stream
// alone ran at ~170 KB/s with the box responsive throughout.
//
// The rule: newest wins. When a new song request would go over the limit, the
// oldest running streams are closed first. A seek or a skip is always the
// request the listener wants, and Safari's <audio> (the fast-copy path) does
// not retry a refused request, so refusing the new one would break playback.
//
// Only the decision lives here, free of Arduino, so `pio test -e native` can
// drive it (test/test_streamgate). web_server.cpp keeps the list and closes.
//
namespace streamgate {

// How many of the oldest running streams to close before a new one starts.
// A count that went wrong (negative) closes nothing rather than everything.
inline int toClose(int active, bool bluetoothOn, int maxWithBt, int maxWithoutBt) {
  if (active <= 0) return 0;
  const int limit = bluetoothOn ? maxWithBt : maxWithoutBt;
  const int over = active - limit + 1;  // +1: room for the new one
  return over > 0 ? over : 0;
}

}  // namespace streamgate
