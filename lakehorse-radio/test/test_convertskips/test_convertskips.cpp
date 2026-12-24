//
// Host-side tests for which .flac files a convert job has given up on
// (src/convert_skips.h). Run with: pio test -e native -f test_convertskips
//
#include <unity.h>

#include <string>
#include <vector>

#include "convert_skips.h"

namespace {

// Walks the card the way jobTask does: take the first file not given up on,
// convert it (it leaves the card) or give up on it. Returns the attempts made,
// or -1 if the job did not end.
int attemptsUntilDone(std::vector<std::string> card, const std::vector<std::string>& bad) {
  convertskips::Skips skips;
  for (int attempts = 0; attempts < 100; ++attempts) {
    size_t at = 0;
    while (at < card.size() && skips.has(card[at].c_str())) ++at;
    if (at == card.size()) return attempts;
    bool isBad = false;
    for (const std::string& b : bad) isBad = isBad || b == card[at];
    if (isBad) skips.add(card[at].c_str());
    else card.erase(card.begin() + at);
  }
  return -1;
}

}  // namespace

void an_empty_card_needs_no_attempts() {
  TEST_ASSERT_EQUAL_INT(0, attemptsUntilDone({}, {}));
}

void one_bad_file_is_tried_once_and_the_rest_convert() {
  TEST_ASSERT_EQUAL_INT(3, attemptsUntilDone({"a.flac", "b.flac", "c.flac"}, {"b.flac"}));
}

void two_bad_files_do_not_take_turns_forever() {
  // Remembering only the last failure sent the job back to the first bad file
  // each time the second one failed, for as long as the box was on.
  TEST_ASSERT_EQUAL_INT(2, attemptsUntilDone({"a.flac", "b.flac"}, {"a.flac", "b.flac"}));
}

void many_bad_files_with_good_ones_between_are_each_tried_once() {
  TEST_ASSERT_EQUAL_INT(5, attemptsUntilDone({"a.flac", "b.flac", "c.flac", "d.flac", "e.flac"},
                                             {"a.flac", "c.flac", "e.flac"}));
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(an_empty_card_needs_no_attempts);
  RUN_TEST(one_bad_file_is_tried_once_and_the_rest_convert);
  RUN_TEST(two_bad_files_do_not_take_turns_forever);
  RUN_TEST(many_bad_files_with_good_ones_between_are_each_tried_once);
  return UNITY_END();
}
