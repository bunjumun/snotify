"""The wear on the glass: nine screens, nine different lives.

    python3 tools/make_glass.py        (needs Pillow and numpy; writes skin/hull)

    scuffs.webp   the big tube
    patina.webp   the eight small ones, four across, in the order they are mounted

Everything is light on black, because hull.css lays it over the glass with `screen`:
black is clean glass, and a scratch is only seen when light catches it. hull.css
also brightens the part nearest the reflection, which is what sells it as glass.
"""

import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "skin", "hull")
BIG = (1040, 730)
SMALL = (264, 176)
OVER = 3                                     # drawn this much larger, so hairlines stay hair


class Glass:
    def __init__(self, size, seed):
        self.w, self.h = size
        self.rng = np.random.default_rng(seed)
        self.light = np.zeros((self.h, self.w))

    def _add(self, layer, blur, strength):
        flat = layer.filter(ImageFilter.GaussianBlur(blur * OVER)).resize((self.w, self.h), Image.LANCZOS)
        self.light += np.asarray(flat, float) / 255 * strength
        return self

    def noise(self, x, y):
        """Smooth noise in 0..1 with grains x by y pixels."""
        n = self.rng.random((int(self.h / y) + 2, int(self.w / x) + 2)) * 255
        return np.asarray(Image.fromarray(n.astype("uint8")).resize((self.w, self.h), Image.BICUBIC), float) / 255

    def scratches(self, count, length, angle, spread, strength, width=1.6, bend=0.25):
        """Hairlines: slightly bent, fading at both ends, skipping where they lifted."""
        layer = Image.new("L", (self.w * OVER, self.h * OVER), 0)
        pen = ImageDraw.Draw(layer)
        for _ in range(count):
            x, y = self.rng.random() * self.w, self.rng.random() * self.h
            a = np.radians(angle + self.rng.normal(0, spread))
            turn = self.rng.normal(0, bend) / 40
            reach = length * self.rng.uniform(0.3, 1.2)
            bright = self.rng.uniform(0.25, 1)
            steps = 40
            skip = self.rng.random(steps // 5 + 1) < 0.18
            for i in range(steps):
                nx, ny = x + np.cos(a) * reach / steps, y + np.sin(a) * reach / steps
                if not skip[i // 5]:
                    glow = int(255 * bright * np.sin(np.pi * (i + 0.5) / steps) ** 0.6)
                    pen.line([x * OVER, y * OVER, nx * OVER, ny * OVER], fill=glow, width=max(1, int(round(width))))
                x, y, a = nx, ny, a + turn
        return self._add(layer, 0.18, strength)

    def wipe(self, cx, cy, radius, thick, strength):
        """The arc a greasy sleeve leaves."""
        yy, xx = np.mgrid[0:self.h, 0:self.w]
        r = np.hypot(xx - cx, yy - cy)
        t = (r - radius) / thick
        rings = np.interp(r % 97, np.arange(97), np.convolve(self.rng.random(97 + 4), np.ones(5) / 5, "valid"))
        self.light += np.exp(-t ** 2 * 2.5) * (0.25 + 1.1 * rings) * self.noise(self.w / 5, self.h / 4) * strength
        return self

    def haze(self, strength, grain=60):
        """Old grime, thicker into the corners where no cloth reaches."""
        yy, xx = np.mgrid[-1:1:self.h * 1j, -1:1:self.w * 1j]
        corner = np.clip((np.abs(xx) ** 3 + np.abs(yy) ** 3), 0, 2)
        self.light += corner * (0.35 + self.noise(grain, grain) * 0.8) * (0.7 + 0.5 * self.noise(3, 3)) * strength
        return self

    def dust(self, count, strength):
        layer = Image.new("L", (self.w * OVER, self.h * OVER), 0)
        pen = ImageDraw.Draw(layer)
        for _ in range(count):
            x, y = self.rng.random(2) * (self.w * OVER, self.h * OVER)
            r = self.rng.gamma(1.4, 0.5) * OVER * 0.6
            pen.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=int(self.rng.uniform(60, 255)))
        return self._add(layer, 0.25, strength)

    def print_of_a_finger(self, cx, cy, size, tilt, strength):
        yy, xx = np.mgrid[0:self.h, 0:self.w].astype(float)
        c, s = np.cos(tilt), np.sin(tilt)
        u, v = ((xx - cx) * c + (yy - cy) * s) / size, (-(xx - cx) * s + (yy - cy) * c) / (size * 1.4)
        swirl = np.hypot(u, v * 1.2 + 0.15) + 0.06 * (self.noise(size / 3, size / 3) - 0.5)
        ridge = 0.5 + 0.5 * np.sin(swirl * size * 1.9)
        pad = np.clip(1.15 - np.hypot(u, v), 0, 1) ** 0.5
        self.light += (0.35 + 0.65 * ridge) * pad * (np.clip(self.noise(size / 2, size / 2) * 1.6 - 0.35, 0, 1)) * strength
        return self

    def dried_drops(self, count, size, strength):
        yy, xx = np.mgrid[0:self.h, 0:self.w]
        for _ in range(count):
            cx, cy = self.rng.random() * self.w, self.rng.random() * self.h
            r = size * self.rng.uniform(0.4, 1.2)
            wobble = 1 + 0.55 * (self.noise(r * 0.9, r * 0.9) - 0.5)
            gone = np.clip(self.noise(r * 0.8, r * 0.8) * 2.2 - 0.6, 0, 1)      # a ring never dries all the way round
            d = np.hypot(xx - cx, (yy - cy) * 1.1) * wobble / r
            self.light += (np.exp(-((d - 1) * 9) ** 2) * gone + 0.1 * np.clip(1.2 - d, 0, 1)) * strength * self.rng.uniform(0.4, 1)
        return self

    def runs(self, count, strength):
        """Something dripped down it once."""
        yy, xx = np.mgrid[0:self.h, 0:self.w]
        for _ in range(count):
            x, end = self.rng.random() * self.w, self.rng.uniform(0.4, 0.95) * self.h
            path = x + np.cumsum(np.convolve(self.rng.normal(0, 0.5, self.h), np.ones(9) / 9, "same"))[:, None]
            self.light += np.exp(-((xx - path) / (1.2 + 2.4 * self.noise(self.w, 24))) ** 2) * np.clip((end - yy) / 5, 0, 1) * (0.1 + 0.9 * (yy / end) ** 2) * self.noise(self.w, 9) * strength
        return self

    def picture(self):
        a = np.clip(self.light, 0, 1)[..., None] * np.array([255, 236, 208.])
        return Image.fromarray(a.astype("uint8"))


def small(seed):
    return Glass(SMALL, 70 + seed)


def main():
    w, h = BIG
    big = (Glass(BIG, 5).haze(0.1, 90)
           .wipe(w * 0.35, h * 1.15, h * 0.8, 70, 0.26).wipe(w * 0.3, h * 1.25, h * 1.05, 46, 0.2)
           .scratches(70, 90, 20, 60, 0.42, 1.5).scratches(16, 330, -24, 9, 0.5, 2).scratches(5, 200, 68, 6, 0.75, 3, 0.1)
           .dust(420, 0.5).print_of_a_finger(w * 0.9, h * 0.8, 44, 0.5, 0.3).print_of_a_finger(w * 0.84, h * 0.87, 40, 0.3, 0.22))
    big.picture().save(os.path.join(OUT, "scuffs.webp"), "WEBP", quality=62, method=6)

    w, h = SMALL
    cells = (
        small(0).haze(0.2, 30).scratches(26, 60, -30, 12, 0.6),                                            # wiped one way for years
        small(1).haze(0.16, 30).print_of_a_finger(w * 0.68, h * 0.62, 30, 0.4, 0.34).dust(40, 0.5),          # prodded
        small(2).haze(0.3, 22).dust(170, 0.65).scratches(6, 40, 10, 50, 0.4),                               # never cleaned
        small(3).haze(0.14, 30).scratches(3, 190, 28, 5, 1.0, 4, 0.05).scratches(12, 40, 28, 25, 0.5),      # something hit it
        small(4).haze(0.2, 40).dried_drops(15, 17, 0.5).dust(20, 0.4),                                      # splashed
        small(5).haze(0.16, 30).wipe(w * 0.5, h * 1.2, h * 0.75, 26, 0.6).wipe(w * 0.45, h * 1.3, h * 1.1, 16, 0.5),  # smeared
        small(6).haze(0.22, 26).runs(5, 0.42).scratches(10, 50, 85, 20, 0.45),                              # dripped on
        small(7).haze(0.18, 30).scratches(85, 26, 0, 90, 0.5, 1.4, 1.5).print_of_a_finger(w * 0.4, h * 0.5, 26, -0.3, 0.3),  # the most used
    )
    sheet = Image.new("RGB", (w * 4, h * 2))
    for i, cell in enumerate(cells):
        sheet.paste(cell.picture(), ((i % 4) * w, (i // 4) * h))
    sheet.save(os.path.join(OUT, "patina.webp"), "WEBP", quality=62, method=6)
    for name in ("scuffs.webp", "patina.webp"):
        print("%-14s %.0f KB" % (name, os.path.getsize(os.path.join(OUT, name)) / 1024))


if __name__ == "__main__":
    main()
