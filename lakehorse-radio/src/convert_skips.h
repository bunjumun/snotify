#pragma once
//
// The .flac files one convert job has given up on (flac_convert.cpp).
//
// The job takes the first .flac on the card until none is left, and a file it
// cannot convert stays on the card. Remembering only the last failure meant two
// bad files took turns: the second one failing made the first look new again,
// and the job never ended. So every failure is kept for the length of the job.
//
// Free of Arduino so `pio test -e native` can drive it (test/test_convertskips).
//
#include <string>
#include <vector>

namespace convertskips {

class Skips {
 public:
  bool has(const char* name) const {
    for (const std::string& n : names_) {
      if (n == name) return true;
    }
    return false;
  }
  void add(const char* name) {
    if (!has(name)) names_.push_back(name);
  }

 private:
  std::vector<std::string> names_;
};

}  // namespace convertskips
