"""Turn the one dashboard picture into the pieces the page is laid out on.

    python3 tools/make_hull.py        (needs Pillow and numpy; skin/photos -> skin/hull)

The owner turned down drawn metal, lit scans, photos of steel in CSS boxes, and
separate panels on a wall. What he asked for is one real dashboard in front of him
with the screens set into it, and dashboard.jpg (made with an image generator, his
pick) is that. A wide window shows it whole:

    dash.webp      the dashboard, with the big tube dimmed as if switched on
                   and the two lever knobs lifted off
    switches.webp  the five toggles, thrown down
    knobs.webp     the two lever knobs, so the page can slide them

A phone is upright and the picture is not, so the same hardware is regrouped:

    monitor.webp   the big monitor, made taller
    screens.webp   the eight small ones, four across
    deck.webp      the switches and levers

All measurements are in units of a 1600 px wide picture; hull.css uses the same.
"""

import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
PHOTOS = os.path.join(HERE, "..", "skin", "photos")
OUT = os.path.join(HERE, "..", "skin", "hull")

WORK = 1.5                                   # pixels per unit
SIZE = (1600, 904)
TUBE = (226, 60, 920, 555)
TOGGLES = ((348, 342, 363), (440, 430, 450), (525, 516, 537), (607, 598, 618), (691, 681, 701))
KNOBS = ((791, 576, 919, 658), (923, 576, 1060, 657))
SWITCH_BOX = (-46, 594, 46, 764)             # round a toggle's centre
# Clean steel to cover each toggle's upright stem with: how far along it is.
PATCH_FROM = (46, 42, -43, -125, 45)
PLAIN_STEEL = (250, 712, 560, 800)            # grain for the holes the knobs leave
SCREEN_ROWS = (110, 239, 371, 506)
STRETCH = (315, 505, 520)                    # rows repeated on the phone's monitor, and their new height


def px(*units):
    return tuple(int(round(u * WORK)) for u in units)


def save(image, name, quality):
    path = os.path.join(OUT, name)
    image.save(path, "WEBP", quality=quality, method=6)
    print("%-14s %s %.0f KB" % (name, image.size, os.path.getsize(path) / 1024))


def mask(draw_on, blur, size=SIZE):
    m = Image.new("L", px(*size), 0)
    draw_on(ImageDraw.Draw(m))
    return m.filter(ImageFilter.GaussianBlur(blur * WORK))


def dim_tube(image):
    """A lit tube hides most of the room's reflection; cap what is left."""
    a = np.asarray(image, float)
    light = a.mean(axis=2, keepdims=True)
    capped = a * np.minimum(1, 40 / np.maximum(light, 1)) * 0.85
    m = mask(lambda d: d.rounded_rectangle(px(*TUBE), radius=95 * WORK, fill=255), 9)
    return Image.composite(Image.fromarray(capped.astype("uint8")), image, m)


def fill_across(image, m):
    """Paint out what the mask covers, running each row from one side to the other."""
    a = np.asarray(image, float).copy()
    hit = np.asarray(m) > 20
    rng = np.random.default_rng(4)
    # Edge colours come from a smoothed copy, or every speck beside the hole
    # becomes a streak across it.
    calm = np.asarray(image.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(7)), float)
    for y in np.flatnonzero(hit.any(axis=1)):
        xs = np.flatnonzero(hit[y])
        for run in np.split(xs, np.flatnonzero(np.diff(xs) > 1) + 1):
            left, right = run[0], run[-1] + 1
            lo, hi = calm[y, max(0, left - 14)], calm[y, min(a.shape[1] - 1, right + 14)]
            t = np.linspace(0, 1, right - left)[:, None]
            a[y, left:right] = lo * (1 - t) + hi * t + rng.normal(0, 6, (right - left, 1))
    filled = Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
    filled = Image.composite(filled.filter(ImageFilter.GaussianBlur(1.2)), filled, m)
    return Image.composite(filled, image, m.filter(ImageFilter.GaussianBlur(1)))


def stem_mask(toggle, grow, blur):
    c, foot_l, foot_r = toggle

    def draw(d):
        d.ellipse(px(c - 17 - grow, 600 - grow, c + 17 + grow, 632 + grow), fill=255)
        d.polygon([px(c - 16 - grow, 616), px(c + 17 + grow, 616), px(foot_r + grow, 684), px(foot_l - grow, 684)], fill=255)
    return mask(draw, blur)


def patch(image, toggle, shift):
    """Hide an upright stem behind steel from beside it; the socket is filled."""
    bare = fill_across(image, stem_mask(toggle, 5, 0.6))
    c = toggle[0]
    moved = Image.new("RGB", image.size)
    moved.paste(image, px(-shift, 0))
    cover = mask(lambda d: d.rectangle(px(c - 24, 592, c + 24, 658), fill=255), 2.5)
    return Image.composite(moved, bare, cover)


def grained(image, box):
    """Give a filled hole the grain of the plain steel beside it."""
    donor = image.crop(px(*PLAIN_STEEL))
    grain = np.asarray(donor, float) - np.asarray(donor.filter(ImageFilter.GaussianBlur(6 * WORK)), float)
    hole = np.asarray(image.crop(px(*box)), float)
    out = image.copy()
    out.paste(Image.fromarray(np.clip(hole + grain[:hole.shape[0], :hole.shape[1]] * 0.8, 0, 255).astype("uint8")), px(box[0], box[1]))
    return out


def thrown(image, toggle, shift):
    """The same toggle pointing at you: its stem turned over about its foot."""
    c = toggle[0]
    bare = patch(image, toggle, shift)
    box = px(c - 24, 598, c + 24, 686)
    stem = ImageOps.flip(image.crop(box)).resize(px(52, 78), Image.LANCZOS)
    cut = ImageOps.flip(stem_mask(toggle, -0.5, 0.7).crop(box)).resize(stem.size, Image.LANCZOS)
    at = px(c - 25, 678)
    shade = Image.new("L", bare.size, 0)
    shade.paste(cut, (at[0] + 9, at[1] + 7))
    shade = shade.filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * 0.6))
    bare.paste(Image.new("RGB", bare.size, (10, 6, 4)), (0, 0), shade)
    bare.paste(stem, at, cut)
    left, top, right, bottom = SWITCH_BOX
    # Only what changed is kept, so the picture underneath shows right up to it.
    changed = np.abs(np.asarray(bare, float) - np.asarray(image, float)).max(axis=2) > 5
    keep = Image.fromarray((changed * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.5))
    bare.putalpha(keep)
    return bare.crop(px(c + left, top, c + right, bottom))


def taller(image):
    """Stretch rows of the monitor. The steel each side gets its grain put back."""
    top, bottom, height = STRETCH
    left, right = 150, 985
    part = image.crop(px(left, top, right, bottom))
    size = (part.width, px(height)[0])
    tall = np.asarray(part.resize(size, Image.BICUBIC), float)
    grain = np.asarray(part, float) - np.asarray(part.filter(ImageFilter.GaussianBlur(5 * WORK)), float)
    turns = [grain if i % 2 == 0 else grain[::-1] for i in range(size[1] // grain.shape[0] + 1)]
    steel = np.zeros((1, size[0], 1))
    steel[:, :px(20)[0]] = steel[:, -px(22)[0]:] = 0.8
    tall = tall + np.concatenate(turns)[:size[1]] * steel
    head = image.crop(px(left, 0, right, top))
    foot = image.crop(px(left, bottom, right, 600))
    out = Image.new("RGB", (size[0], head.height + size[1] + foot.height))
    out.paste(head, (0, 0))
    out.paste(Image.fromarray(np.clip(tall, 0, 255).astype("uint8")), (0, head.height))
    out.paste(foot, (0, head.height + size[1]))
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    photo = Image.open(os.path.join(PHOTOS, "dashboard.jpg")).convert("RGB").resize(px(*SIZE), Image.LANCZOS)

    round_knob = [mask(lambda d, k=k: d.rounded_rectangle(px(*k), radius=39 * WORK, fill=255), 0.8) for k in KNOBS]
    knobs = Image.new("RGBA", px(280, 90), (0, 0, 0, 0))
    bare = photo
    for i, (k, m) in enumerate(zip(KNOBS, round_knob)):
        box = px(k[0] - 4, 572, k[0] + 136, 662)
        cut = photo.convert("RGBA")
        cut.putalpha(m)
        knobs.paste(cut.crop(box), px(140 * i, 0))
        bare = fill_across(bare, mask(lambda d, k=k: d.rounded_rectangle(px(k[0] - 1, k[1] - 2, k[2] + 1, k[3] + 2), radius=39 * WORK, fill=255), 0.6))
    for k in KNOBS:
        bare = grained(bare, (k[0] + 8, k[1] + 4, k[2] - 8, k[3] - 4))
    save(knobs, "knobs.webp", 80)

    down = [thrown(photo, t, s) for t, s in zip(TOGGLES, PATCH_FROM)]
    sheet = Image.new("RGBA", (down[0].width * 5, down[0].height))
    for i, d in enumerate(down):
        sheet.paste(d, (i * d.width, 0))
    save(sheet, "switches.webp", 80)

    dash = dim_tube(bare)
    save(dash, "dash.webp", 74)
    save(taller(dash), "monitor.webp", 72)
    strips = [dash.crop(px(1019, y - 66, 1375, y + 66)) for y in SCREEN_ROWS]
    screens = Image.new("RGB", (strips[0].width * 2, strips[0].height * 2))
    for i, s in enumerate(strips):
        screens.paste(s, ((i % 2) * s.width, (i // 2) * s.height))
    save(screens, "screens.webp", 74)
    save(dash.crop(px(300, 566, 1060, 806)), "deck.webp", 74)


if __name__ == "__main__":
    main()
