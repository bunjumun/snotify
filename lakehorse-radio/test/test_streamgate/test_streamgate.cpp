//
// Host-side tests for the song-stream limit (src/stream_gate.h).
// Run with: pio test -e native -f test_streamgate
//
#include <unity.h>

#include "stream_gate.h"

using streamgate::toClose;

namespace {
constexpr int kWithBt = 1;
constexpr int kWithoutBt = 3;
}  // namespace

void nothing_running_closes_nothing() {
  TEST_ASSERT_EQUAL_INT(0, toClose(0, true, kWithBt, kWithoutBt));
  TEST_ASSERT_EQUAL_INT(0, toClose(0, false, kWithBt, kWithoutBt));
}

void bluetooth_on_closes_the_running_stream_for_a_new_one() {
  // Measured 2026-12-13: two parallel song streams with Bluetooth up left the
  // box deaf on the network for ~45 s.
  TEST_ASSERT_EQUAL_INT(1, toClose(1, true, kWithBt, kWithoutBt));
}

void bluetooth_on_with_extra_streams_closes_all_but_room_for_one() {
  TEST_ASSERT_EQUAL_INT(3, toClose(3, true, kWithBt, kWithoutBt));
}

void bluetooth_off_keeps_the_pages_two_connections_and_a_spare() {
  TEST_ASSERT_EQUAL_INT(0, toClose(1, false, kWithBt, kWithoutBt));
  TEST_ASSERT_EQUAL_INT(0, toClose(2, false, kWithBt, kWithoutBt));
  TEST_ASSERT_EQUAL_INT(1, toClose(3, false, kWithBt, kWithoutBt));
}

void a_negative_count_closes_nothing() {
  TEST_ASSERT_EQUAL_INT(0, toClose(-1, true, kWithBt, kWithoutBt));
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(nothing_running_closes_nothing);
  RUN_TEST(bluetooth_on_closes_the_running_stream_for_a_new_one);
  RUN_TEST(bluetooth_on_with_extra_streams_closes_all_but_room_for_one);
  RUN_TEST(bluetooth_off_keeps_the_pages_two_connections_and_a_spare);
  RUN_TEST(a_negative_count_closes_nothing);
  return UNITY_END();
}
