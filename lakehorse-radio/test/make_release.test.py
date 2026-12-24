# Tests for tools/make_release.py: it must package the firmware that ships.
# Run: python3 -B test/make_release.test.py
import configparser
import importlib.util
import os
import sys
import tempfile
import unittest
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(os.path.abspath(__file__)).parent.parent
spec = importlib.util.spec_from_file_location("make_release", ROOT / "tools" / "make_release.py")
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)


class Release(unittest.TestCase):
    def test_packages_the_default_bluetooth_build(self):
        ini = configparser.ConfigParser(interpolation=None, strict=False)
        ini.read(ROOT / "platformio.ini")
        env = ini["platformio"]["default_envs"].strip()
        self.assertEqual(M.BUILD.name, env)
        self.assertIn("LAKEHORSE_BT=1", ini["env:" + env]["build_flags"])

    def test_version_comes_from_config_h(self):
        text = 'constexpr const char* FIRMWARE_VERSION = "9.8.7";'
        self.assertEqual(M.firmware_version(text), "9.8.7")
        with self.assertRaises(SystemExit):
            M.firmware_version("nothing here")

    def test_refuses_to_publish_wifi_credentials(self):
        # The repo is public and wifi_defaults.h is compiled into the image.
        with tempfile.TemporaryDirectory() as d:
            M.refuse_credentials(Path(d))
            (Path(d) / "wifi_defaults.h").write_text("")
            with self.assertRaises(SystemExit):
                M.refuse_credentials(Path(d))

    def test_refuses_an_image_that_is_not_this_version(self):
        with self.assertRaises(SystemExit):
            M.check_image(b"...1.0.0\0...", "1.1.0")
        M.check_image(b"...1.1.0\0...", "1.1.0")


if __name__ == "__main__":
    unittest.main()
