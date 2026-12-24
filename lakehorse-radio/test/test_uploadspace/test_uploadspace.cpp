//
// Host-side tests for how much card space an upload must find before it starts
// (src/upload_space.h). Run with: pio test -e native -f test_uploadspace
//
#include <unity.h>

#include "upload_space.h"

using uploadspace::fits;

namespace {
constexpr uint32_t kSlice = 256 * 1024;
constexpr uint32_t kSong = 80 * 1024 * 1024;
}  // namespace

void the_first_slice_needs_room_for_the_whole_song() {
  TEST_ASSERT_FALSE(fits(true, 0, kSong, kSlice, kSong - 1, 0));
  TEST_ASSERT_TRUE(fits(true, 0, kSong, kSlice, kSong, 0));
}

void a_later_slice_needs_room_for_itself_only() {
  TEST_ASSERT_TRUE(fits(true, kSong - kSlice, kSong, kSlice, kSlice, 0));
  TEST_ASSERT_FALSE(fits(true, kSong - kSlice, kSong, kSlice, kSlice - 1, 0));
}

void starting_again_counts_the_old_half_file_as_free() {
  // Slice 0 deletes the .part an earlier attempt left, so its space comes back.
  TEST_ASSERT_TRUE(fits(true, 0, kSong, kSlice, kSong / 2, kSong / 2));
  TEST_ASSERT_FALSE(fits(true, 0, kSong, kSlice, kSong / 2, kSong / 4));
}

void a_whole_body_upload_needs_its_own_length() {
  TEST_ASSERT_TRUE(fits(false, 0, 0, kSong, kSong, 0));
  TEST_ASSERT_FALSE(fits(false, 0, 0, kSong, kSong - 1, 0));
}

void a_full_card_refuses_everything() {
  TEST_ASSERT_FALSE(fits(true, 0, kSong, kSlice, 0, 0));
  TEST_ASSERT_FALSE(fits(false, 0, 0, 1, 0, 0));
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(the_first_slice_needs_room_for_the_whole_song);
  RUN_TEST(a_later_slice_needs_room_for_itself_only);
  RUN_TEST(starting_again_counts_the_old_half_file_as_free);
  RUN_TEST(a_whole_body_upload_needs_its_own_length);
  RUN_TEST(a_full_card_refuses_everything);
  return UNITY_END();
}
