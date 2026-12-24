#pragma once
//
// Whether an upload fits on the card, asked before anything is written.
//
// A song arrives as many short slices (web_server.cpp). Checking each slice
// only against its own size let a song start on a card too full for it and fail
// most of the way through, so the first slice has to find room for all of it.
// Later slices check only themselves: the song was already let in, and what it
// has written so far has come off the free space.
//
// Free of Arduino so `pio test -e native` can drive it (test/test_uploadspace).
//
#include <stdint.h>

namespace uploadspace {

// `oldPart` is the size of a half-sent file left by an earlier attempt. Slice 0
// deletes it, so its space counts as free.
inline bool fits(bool sliced, uint32_t offset, uint32_t songSize, uint32_t bodySize,
                 uint64_t freeBytes, uint64_t oldPart) {
  const bool firstSlice = sliced && offset == 0;
  if (!firstSlice) return bodySize <= freeBytes;
  return songSize <= freeBytes + oldPart;
}

}  // namespace uploadspace
