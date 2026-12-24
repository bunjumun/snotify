//
// Host-side tests for the song-stream limit (src/stream_gate.h).
// Run with: pio test -e native -f test_streamgate
//
#include <unity.h>

#include <vector>

#include "stream_gate.h"

using streamgate::decide;
using streamgate::Decision;
using streamgate::Limits;
using streamgate::Slot;

namespace {
constexpr uint32_t A = 1, B = 2, C = 3;  // phones
constexpr uint32_t kStalled = 20000, kHold = 3000;
constexpr Limits kBt{1, 1, kStalled, kHold};
constexpr Limits kNoBt{3, 4, kStalled, kHold};
constexpr uint32_t kNow = 100000;

Slot run(uint32_t id, uint32_t phone, uint32_t idleFor = 0) {
  return Slot{id, phone, kNow - idleFor, true};
}
Slot ended(uint32_t id, uint32_t phone, uint32_t ago) {
  return Slot{id, phone, kNow - ago, false};
}
void expectDrop(const Decision& d, std::vector<uint32_t> ids) {
  TEST_ASSERT_FALSE(d.refuse);
  TEST_ASSERT_EQUAL_UINT32(ids.size(), d.drop.size());
  for (size_t i = 0; i < ids.size(); ++i) TEST_ASSERT_EQUAL_UINT32(ids[i], d.drop[i]);
}
}  // namespace

void nothing_running_lets_a_song_in() {
  expectDrop(decide(std::vector<Slot>{}, A, kNow, kBt), {});
  expectDrop(decide(std::vector<Slot>{}, A, kNow, kNoBt), {});
}

void bluetooth_on_a_phones_new_request_closes_its_own_old_one() {
  // Measured 2026-12-13: two parallel song streams with Bluetooth up left the
  // box deaf on the network for ~45 s.
  expectDrop(decide(std::vector<Slot>{run(1, A)}, A, kNow, kBt), {1});
}

void bluetooth_on_a_second_phone_is_refused_while_the_first_streams() {
  const Decision d = decide(std::vector<Slot>{run(1, A)}, B, kNow, kBt);
  TEST_ASSERT_TRUE(d.refuse);
  TEST_ASSERT_EQUAL_UINT32(0, d.drop.size());
}

void a_stalled_stream_gives_way_to_another_phone() {
  // A paused phone can hold its connection open without reading from it.
  TEST_ASSERT_TRUE(decide(std::vector<Slot>{run(1, A, kStalled - 1)}, B, kNow, kBt).refuse);
  expectDrop(decide(std::vector<Slot>{run(1, A, kStalled)}, B, kNow, kBt), {1});
}

void the_gap_between_two_ranges_of_a_wav_is_not_a_free_box() {
  TEST_ASSERT_TRUE(decide(std::vector<Slot>{ended(1, A, kHold - 1)}, B, kNow, kBt).refuse);
  expectDrop(decide(std::vector<Slot>{ended(1, A, kHold)}, B, kNow, kBt), {1});
}

void a_phones_own_finished_range_never_blocks_it() {
  expectDrop(decide(std::vector<Slot>{ended(1, A, 10)}, A, kNow, kBt), {1});
}

void bluetooth_off_two_phones_play_wavs_together() {
  expectDrop(decide(std::vector<Slot>{run(1, A), run(2, A)}, B, kNow, kNoBt), {});
  expectDrop(decide(std::vector<Slot>{run(1, A), run(2, A), run(3, B)}, B, kNow, kNoBt), {});
}

void bluetooth_off_a_seek_on_a_full_box_closes_that_phones_oldest() {
  expectDrop(decide(std::vector<Slot>{run(1, A), run(2, A), run(3, B), run(4, B)}, B, kNow, kNoBt), {3});
}

void bluetooth_off_one_phone_keeps_a_spare_for_a_seek() {
  expectDrop(decide(std::vector<Slot>{run(1, A), run(2, A)}, A, kNow, kNoBt), {});
  expectDrop(decide(std::vector<Slot>{run(1, A), run(2, A), run(3, A)}, A, kNow, kNoBt), {1});
}

void bluetooth_off_a_third_phone_is_refused_when_full() {
  const std::vector<Slot> full{run(1, A), run(2, A), run(3, B), run(4, B)};
  TEST_ASSERT_TRUE(decide(full, C, kNow, kNoBt).refuse);
}

void the_clock_wrapping_does_not_stall_a_stream() {
  const std::vector<Slot> s{Slot{1, A, 0xFFFFFF00u, true}};
  TEST_ASSERT_TRUE(decide(s, B, 100, kBt).refuse);
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(nothing_running_lets_a_song_in);
  RUN_TEST(bluetooth_on_a_phones_new_request_closes_its_own_old_one);
  RUN_TEST(bluetooth_on_a_second_phone_is_refused_while_the_first_streams);
  RUN_TEST(a_stalled_stream_gives_way_to_another_phone);
  RUN_TEST(the_gap_between_two_ranges_of_a_wav_is_not_a_free_box);
  RUN_TEST(a_phones_own_finished_range_never_blocks_it);
  RUN_TEST(bluetooth_off_two_phones_play_wavs_together);
  RUN_TEST(bluetooth_off_a_seek_on_a_full_box_closes_that_phones_oldest);
  RUN_TEST(bluetooth_off_one_phone_keeps_a_spare_for_a_seek);
  RUN_TEST(bluetooth_off_a_third_phone_is_refused_when_full);
  RUN_TEST(the_clock_wrapping_does_not_stall_a_stream);
  return UNITY_END();
}
