"""Tests for tools/pack_game.py. Run: python3 test/pack_game.test.py"""
import gzip
import json
import os
import shutil
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "tools"))
import pack_game  # noqa: E402

INDEX = '<head><script type="importmap">{ "imports": { "three": "../vendor/three.module.min.js" } }</script></head>'


class PackGame(unittest.TestCase):
    def test_patch_points_import_map_inside_game_folder(self):
        out = pack_game.patch_index(INDEX)
        self.assertIn('"./vendor/three.module.min.js"', out)
        self.assertNotIn('"../vendor', out)

    def test_marker_precedes_import_map(self):
        out = pack_game.patch_index(INDEX)
        self.assertLess(out.index("LAKEHORSE_BOX"), out.index("importmap"))

    def test_patch_refuses_an_unexpected_index(self):
        with self.assertRaises(ValueError):
            pack_game.patch_index("<html></html>")

    def test_use_bundle_swaps_the_entry_script(self):
        out = pack_game.use_bundle('<script type="module" src="./src/main.js"></script>')
        self.assertIn('src="./src/audio/bundle.js"', out)
        with self.assertRaises(ValueError):
            pack_game.use_bundle("<html></html>")

    def test_gzip_roundtrips_and_is_deterministic(self):
        self.assertEqual(gzip.decompress(pack_game.gz_bytes(b"abc" * 50)), b"abc" * 50)
        self.assertEqual(pack_game.gz_bytes(b"x"), pack_game.gz_bytes(b"x"))

    def test_refuses_to_wipe_a_folder_it_does_not_own(self):
        with tempfile.TemporaryDirectory() as d:
            keep = os.path.join(d, "keep.txt")
            with open(keep, "w", encoding="utf-8") as f:
                f.write("mine")
            with self.assertRaises(ValueError):
                pack_game.clear_output(d)
            with self.assertRaises(ValueError):
                pack_game.clear_output(keep)
            self.assertTrue(os.path.exists(keep))

    def test_accepts_a_missing_or_empty_folder(self):
        with tempfile.TemporaryDirectory() as d:
            empty = os.path.join(d, "empty")
            os.makedirs(empty)
            pack_game.clear_output(empty)
            pack_game.clear_output(os.path.join(d, "missing"))
            self.assertEqual(os.listdir(d), [])

    def test_wipes_its_own_build_folder(self):
        with tempfile.TemporaryDirectory() as d:
            own = os.path.join(d, "sd-game")
            os.makedirs(os.path.join(own, "old"))
            pack_game.clear_output(own, own=own)
            self.assertFalse(os.path.exists(own))

    def test_pack_real_game_writes_expected_files(self):
        with tempfile.TemporaryDirectory() as d:
            out = os.path.join(d, "game")
            plain, packed = pack_game.pack(pack_game.SITE, out)
            self.assertGreater(plain, packed)
            entry = "src/audio/bundle.js.gz" if shutil.which("esbuild") else "src/main.js.gz"
            for rel in ("index.html", "index.html.gz", entry, "vendor/three.module.min.js.gz", "music.json"):
                self.assertTrue(os.path.exists(os.path.join(out, rel)), rel)
            self.assertFalse(os.path.exists(os.path.join(out, "PROGRESS.md")))
            with open(os.path.join(out, "index.html"), encoding="utf-8") as f:
                self.assertIn("LAKEHORSE_BOX", f.read())

    def test_pack_v2_writes_one_bundle_and_the_map(self):
        if not shutil.which("esbuild"):
            self.skipTest("v2 is only packed when esbuild is there")
        with tempfile.TemporaryDirectory() as d:
            out = os.path.join(d, "game")
            pack_game.pack(pack_game.SITE, out)
            v2 = os.path.join(out, "guber-eats-v2")
            found = sorted(os.path.relpath(os.path.join(r, n), v2) for r, _d, names in os.walk(v2) for n in names)
            pieces = [f for f in found if f.startswith("data/c/")]
            self.assertEqual([f for f in found if f not in pieces], ["data/city.json", "data/city.json.gz", "index.html", "index.html.gz",
                                                                     "src/main.js", "src/main.js.gz"])
            with open(os.path.join(v2, "data", "city.json"), encoding="utf-8") as f:
                want = sorted("data/c/%s.json%s" % (k, z) for k in json.load(f)["pieces"] for z in ("", ".gz"))
            self.assertEqual(pieces, want)
            self.assertGreater(len(want), 0)
            with open(os.path.join(v2, "src", "main.js"), encoding="utf-8") as f:
                js = f.read()
            self.assertNotRegex(js, r'from\s*["\']\./')  # no separate modules left to fetch
            self.assertRegex(js, r'from\s*["\']three["\']')


if __name__ == "__main__":
    unittest.main()
