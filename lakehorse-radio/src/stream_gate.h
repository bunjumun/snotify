#pragma once
//
// How many song streams (/sd/*) the box keeps running at once, and for whom.
//
// Found 2026-12-13: with Bluetooth up the box has ~25-30 KB of internal RAM
// free, and two parallel song streams (what wavstream.js opens for a WAV)
// used it up. Both streams fell to ~13 KB/s and the box stopped answering
// anything on the network for ~45 s, then the connections reset. One stream
// alone ran at ~170 KB/s with the box responsive throughout.
//
// Within one phone, newest wins: a seek or a skip is always the request the
// listener wants, so that phone's oldest streams close to make room.
//
// Between phones, whoever is playing keeps playing (2026-12-23). Newest-wins
// across phones made two listeners cut each other off over and over. A new
// phone is refused instead, and the page says the box is busy and waits
// (data/player-browser.js). Two things keep that fair:
//   - A stream nothing has been read from for `stalledMs` gives way. A paused
//     phone can hold its connection open for as long as it likes.
//   - A stream that has just ended keeps its place for `holdMs`. A WAV is
//     fetched as many short ranges, and the gap between two of them is not a
//     free box.
//
// A phone is its IP address. Only the decision lives here, free of Arduino, so
// `pio test -e native` can drive it (test/test_streamgate). web_server.cpp
// keeps the list and does the closing.
//
#include <cstddef>
#include <cstdint>
#include <vector>

namespace streamgate {

struct Slot {
  uint32_t id;
  uint32_t phone;
  uint32_t lastActiveMs;  // last read while running; when it ended otherwise
  bool running;
};

struct Limits {
  int perPhone;
  int total;
  uint32_t stalledMs;
  uint32_t holdMs;
};

struct Decision {
  bool refuse = false;
  std::vector<uint32_t> drop;  // slots to close or forget first; empty on refusal
};

// Whether a slot still counts against a request from another phone.
inline bool holdsPlace(const Slot& s, uint32_t now, const Limits& limits) {
  return now - s.lastActiveMs < (s.running ? limits.stalledMs : limits.holdMs);
}

// `slots` is oldest first.
inline Decision decide(const std::vector<Slot>& slots, uint32_t phone, uint32_t now,
                       const Limits& limits) {
  Decision d;
  std::vector<uint32_t> own;
  int others = 0;
  for (const Slot& s : slots) {
    if (s.phone == phone && s.running) {
      own.push_back(s.id);
    } else if (s.phone != phone && holdsPlace(s, now, limits)) {
      ++others;
    } else {
      d.drop.push_back(s.id);
    }
  }
  if (others >= limits.total) {
    d.refuse = true;
    d.drop.clear();
    return d;
  }
  const int spare = limits.total - others;
  const int allowed = spare < limits.perPhone ? spare : limits.perPhone;
  const int over = static_cast<int>(own.size()) - allowed + 1;  // +1: the new one
  for (int i = 0; i < over; ++i) d.drop.push_back(own[i]);
  return d;
}

}  // namespace streamgate
