"""Turn the one dashboard picture into the pieces the page is laid out on.

    python3 tools/make_hull.py        (needs Pillow and numpy; skin/photos -> skin/hull)

The owner turned down drawn metal, lit scans, photos of steel in CSS boxes, and
separate panels on a wall. What he asked for is one real dashboard in front of him
with the screens set into it, and dashboard.jpg (made with an image generator, his
pick) is that. A wide window shows it whole:

    dash.webp      the dashboard, with the big tube dimmed as if switched on,
                   the lever's knob lifted off and the second lever taken out
    switches.webp  the two toggles in layers (empty socket, stem up, stem down), so
                   a live shadow can fall between the socket and the stem
    keys.webp      the four buttons' symbols as they look with the lamp on behind them
    knobs.webp     the lever's knob, so the page can slide it

A phone is upright and the picture is not, so the same hardware is regrouped:

    monitor.webp   the big monitor, made taller
    screens.webp   the eight small ones, four across
    deck.webp      two switches, the lever and the four buttons

The page has one moving lamp (glare.js), so highlights the photo froze onto the
switch tips, the knob and the buttons are taken off here and drawn live instead.
The label tape is stuck on here too, because a label laid over a photo looks laid
over it: this takes its light, dust and wear from the steel under it. (Engraving
looked better still, and could not be read in the dark.)

All measurements are in units of a 1600 px wide picture; hull.css uses the same.
"""

import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
PHOTOS = os.path.join(HERE, "..", "skin", "photos")
OUT = os.path.join(HERE, "..", "skin", "hull")

WORK = 1.5                                   # pixels per unit
SIZE = (1600, 904)
TUBE = (226, 60, 920, 555)
TOGGLES = ((348, 342, 363), (440, 430, 450))
# The photo has three more toggles than the page has uses for. Where they stood, and
# the streaks of light below them.
SPARE_TOGGLES = ((574, 595, 733, 718), (590, 700, 624, 772), (674, 700, 708, 772))
# The third one goes in a pass of its own: a hole this wide has no steel near its
# middle to take the light from, and came out as a dark square.
SPARE_THIRD = ((486, 595, 592, 718), (508, 700, 542, 776))
SPARE_KNOB = ((914, 602, 1084, 694),)
CLEAR_STEEL = (254, 712, 470, 832)            # plain, with its real scratches
KNOBS = ((791, 576, 919, 658), (923, 576, 1060, 657))
# The second lever's slot, and the shadow its knob threw.
SPARE_SLOT = ((926, 640), (1096, 640), (1096, 706), (1078, 808), (978, 808))
LAMPS = ((1184, 628), (1305, 625), (1216, 698), (1348, 696))
FONT = "/System/Library/Fonts/Supplemental/DIN Alternate Bold.ttf"
LABELS = (("MENU", 348, 786), ("SCREEN", 440, 786), ("VOLUME", 858, 816))                    # the music buttons have symbols moulded in
# The flat top of each button as the camera sees it: centre, half width, half height,
# and how far its right side hangs below its middle.
FACES = ((1184, 621, 33, 16, 1.2), (1305.5, 621, 34, 16, 1.8), (1217.5, 693, 36, 17, 1.4), (1349, 692, 37, 17, 1.8))
DOME = 2.2                                   # how far the middle of a face stands up
KEY = (80, 44)                               # a symbol's cell
LEVER_ROD = ((818, 655), (891, 655), (894, 716), (820, 716))
TAPE = 23                                    # height; the letters are 13 tall
SWITCH_BOX = (-46, 594, 46, 764)             # round a toggle's centre
# Clean steel to cover each toggle's upright stem with: how far along it is.
PATCH_FROM = (46, 42)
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


def unlit(image, m, cap):
    """Take a frozen highlight off: nothing under the mask is brighter than cap."""
    a = np.asarray(image, float)
    light = a.mean(axis=2, keepdims=True)
    soft = np.where(light > cap, cap + (light - cap) * 0.12, light)
    return Image.composite(Image.fromarray((a * soft / np.maximum(light, 1)).astype("uint8")), image, m)


def symbols():
    """What is moulded into the music buttons, as outlines from -1 to 1."""
    top, low = -0.5, 0.5

    def bar(x, wide=0.17):
        return [(x, top), (x + wide, top), (x + wide, low), (x, low)]

    def arrow(x, tip):
        return [(x, top), (tip, 0), (x, low)]
    return {
        "PLAY": [arrow(-0.7, 0.08), bar(0.22), bar(0.54)],
        "MUTE": [[(-0.76, -0.2), (-0.5, -0.2), (-0.1, -0.56), (-0.1, 0.56), (-0.5, 0.2), (-0.76, 0.2)],
                 [(0.12, -0.34), (0.26, -0.46), (0.76, 0.34), (0.62, 0.46)], [(0.62, -0.46), (0.76, -0.34), (0.26, 0.46), (0.12, 0.34)]],
        "PREV": [bar(-0.76), arrow(0.1, -0.52), arrow(0.74, 0.12)],
        "NEXT": [arrow(-0.74, -0.12), arrow(-0.1, 0.52), bar(0.59)],
    }


def tape(text, rng):
    """One strip from a hand embosser: black vinyl, letters stretched white, both worn."""
    big = 6
    unit = WORK * big
    font = ImageFont.truetype(FONT, int(18 * unit))
    pitch = 11.6                                        # the wheel moves the same step for every letter
    w, h = int((pitch * len(text) + 11) * unit), int(TAPE * unit)

    def cloud(grain):
        n = rng.integers(0, 255, (int(h / grain) + 2, int(w / grain) + 2)).astype("uint8")
        return np.asarray(Image.fromarray(n).resize((w, h), Image.BICUBIC), float) / 255

    letters = Image.new("L", (w, h), 0)
    pen = ImageDraw.Draw(letters)
    for i, ch in enumerate(text):
        x = (5.5 + pitch * (i + 0.5)) * unit
        y = h * 0.5 + rng.normal(0, 0.35) * unit
        pen.text((x, y), ch, font=font, fill=int(rng.uniform(222, 255)), anchor="mm")
    m = np.asarray(letters.filter(ImageFilter.GaussianBlur(0.55 * unit)), float) / 255
    raised = np.clip((m - 0.28) * 2.6, 0, 1)            # soft shoulders: pressed, not printed
    tired = 0.9 + 0.2 * cloud(5 * unit)
    yy = np.linspace(0, 1, h)[:, None]
    vinyl = 19 + 15 * np.exp(-((yy - 0.16) / 0.09) ** 2) + 5 * cloud(9 * unit) + 5 * cloud(0.7 * unit)
    slope = np.gradient(np.asarray(letters.filter(ImageFilter.GaussianBlur(0.9 * unit)), float) / 255, axis=0) * unit
    face = vinyl[..., None] * np.array([1, 0.95, 0.9]) + (slope * 26)[..., None]
    white = np.array([255, 249, 234.]) * tired[..., None]
    out = face * (1 - raised[..., None]) + white * raised[..., None]
    # Dust settles along the bottom edge and in the corners, and scuffs grey the vinyl.
    xx = np.linspace(-1, 1, w)[None, :]
    lie = np.clip(cloud(2 * unit) * 1.5 - 0.95 + 0.75 * yy ** 7 + 0.5 * np.abs(xx) ** 14, 0, 0.75)[..., None]
    out = out * (1 - lie) + np.array([150, 112, 72.]) * lie
    shape = Image.new("L", (w, h), 0)
    n = lambda: rng.uniform(0, 1.3) * unit              # cut with scissors
    ImageDraw.Draw(shape).polygon([(n(), 0), (w - n(), 0), (w - n(), h), (n(), h)], fill=255)
    strip = Image.fromarray(np.clip(out, 0, 255).astype("uint8")).convert("RGBA")
    strip.putalpha(shape)
    margin = int(4 * unit)
    room = Image.new("RGBA", (w + margin * 2, h + margin * 2), (20, 17, 15, 0))
    room.paste(strip, (margin, margin))
    room = room.rotate(rng.uniform(-1.5, 1.5), Image.BICUBIC)
    return room.resize((room.width // big, room.height // big), Image.LANCZOS)


def on_face(face, shape, big):
    """A symbol as the camera sees it, lying on the button's top: squashed, nearer
    edge wider, leaning as the button leans, and bowed over its slight dome."""
    cx, cy, a, b, lean = face
    ink = Image.new("L", tuple(v * big for v in px(*KEY)), 0)
    for polygon in shape:
        path = []
        for (u0, v0), (u1, v1) in zip(polygon, polygon[1:] + polygon[:1]):
            for t in np.linspace(0, 1, 12, endpoint=False):
                u, v = u0 + (u1 - u0) * t, v0 + (v1 - v0) * t
                x = a * u * (1 + 0.1 * v)
                y = b * v * (1 + 0.08 * v) + lean * u - DOME * (1 - u * u - v * v)
                path.append(((x + KEY[0] / 2) * WORK * big, (y + KEY[1] / 2) * WORK * big))
        ImageDraw.Draw(ink).polygon(path, fill=255)
    return ink.filter(ImageFilter.GaussianBlur(0.45 * WORK * big)).point(lambda v: max(0, min(255, (v - 90) * 4)))


def keyed(image):
    """Mould the symbols into the buttons: a shallow groove with old paint in it. The
    paint takes the light, colour and scratches of the resin it sits in."""
    big = 6
    rng = np.random.default_rng(3)
    out = np.asarray(image, float).copy()
    w, h = px(*KEY)
    for face, shape in zip(FACES, symbols().values()):
        x0, y0 = px(face[0] - KEY[0] / 2, face[1] - KEY[1] / 2)
        ink = on_face(face, shape, big)
        small = lambda im: np.asarray(im.resize((w, h), Image.LANCZOS), float)[..., None] / 255
        m = small(ink)
        # The groove: its far wall is in shadow, its near lip catches the light.
        deep = int(1.1 * WORK * big)
        moved = lambda dy: Image.fromarray(np.roll(np.asarray(ink), dy, axis=0))
        wall = np.clip(m - small(moved(deep)), 0, 1)
        lip = np.clip(small(moved(deep)) - m, 0, 1)
        halo = small(ink.filter(ImageFilter.GaussianBlur(1.6 * WORK * big)))
        face_px = out[y0:y0 + h, x0:x0 + w]
        light = face_px.mean(axis=2)
        broad = np.asarray(Image.fromarray(light.astype("uint8")).filter(ImageFilter.GaussianBlur(3 * WORK)), float)
        shade = np.clip(broad / max(broad.mean(), 1), 0.72, 1.3)[..., None]
        grain = np.clip(light / np.maximum(broad, 6), 0.72, 1.35)[..., None]     # the resin's own marks run on through the paint
        rub = np.asarray(Image.fromarray(rng.integers(0, 255, (h // 5 + 2, w // 5 + 2)).astype("uint8")).resize((w, h), Image.BICUBIC), float)[..., None] / 255
        tint = face_px.mean(axis=(0, 1)) / max(face_px.mean(), 1)
        paint = np.array([242, 228, 198.]) * (0.82 + 0.18 * tint) * shade * grain
        a = m * np.clip(1.12 - 0.42 * rub, 0.62, 0.95)
        base = face_px * (1 - 0.38 * halo * (1 - m))
        done = base * (1 - a) + paint * a
        done = done * (1 - 0.62 * wall) + np.array([255, 214, 160.]) * 0.2 * lip
        out[y0:y0 + h, x0:x0 + w] = done
    return Image.fromarray(np.clip(out, 0, 255).astype("uint8"))


def lit_keys():
    """The same symbols dark, for when the lamp behind them is on."""
    w, h = px(*KEY)
    sheet = Image.new("RGBA", (w * 4, h), (44, 14, 4, 0))
    for i, (face, shape) in enumerate(zip(FACES, symbols().values())):
        ink = on_face(face, shape, 6).resize((w, h), Image.LANCZOS)
        cell = Image.new("RGBA", (w, h), (44, 14, 4, 0))
        cell.putalpha(ink.filter(ImageFilter.GaussianBlur(0.7)).point(lambda v: int(v * 0.8)))
        sheet.paste(cell, (i * w, 0))
    return sheet


def label(image):
    """Stick the tapes down, under the light that falls where each one is."""
    rng = np.random.default_rng(23)
    out = image.convert("RGB")
    around = np.asarray(image.convert("L").filter(ImageFilter.GaussianBlur(24)), float)
    for text, x, y in LABELS:
        strip = tape(text, rng)
        cx, cy = px(x, y)
        at = (cx - strip.width // 2, cy - strip.height // 2)
        light = float(np.clip(around[cy, cx] / 72, 0.96, 1.12))
        a = np.asarray(strip, float)
        a[..., :3] *= np.array([1, 0.965, 0.9]) * light     # the room is warm
        strip = Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
        gap = Image.new("L", out.size, 0)
        gap.paste(strip.getchannel("A"), (at[0] + 1, at[1] + 2))
        out = Image.composite(Image.new("RGB", out.size, (8, 5, 3)), out, gap.filter(ImageFilter.GaussianBlur(2.2)).point(lambda v: int(v * 0.75)))
        out.paste(strip.convert("RGB"), at, strip.getchannel("A").filter(ImageFilter.GaussianBlur(0.4)))
    return out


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


def resurfaced(image, boxes, donor_box):
    """Put bare steel where the boxes are: the light comes from the steel around them,
    the scratches and stains from a clear stretch of the same panel."""
    hole = mask(lambda d: [d.rounded_rectangle(px(*b), radius=14 * WORK, fill=255) for b in boxes], 0)
    grown = np.asarray(hole.filter(ImageFilter.MaxFilter(9)), float) > 0
    a = np.asarray(image, float)
    x0, y0, x1, y1 = px(min(b[0] for b in boxes) - 60, min(b[1] for b in boxes) - 4, max(b[2] for b in boxes) + 60, max(b[3] for b in boxes) + 30)
    near = a[y0:y1, x0:x1]
    grey = near.mean(axis=2)
    known = ~grown[y0:y1, x0:x1]
    usual = np.median(grey[known])
    known &= (grey > usual * 0.6) & (grey < usual * 1.35)       # not sand, screws or shadow

    def spread(v):
        r = int(22 * WORK)
        bell = np.exp(-0.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2)
        for axis in (0, 1):
            v = np.apply_along_axis(lambda line: np.convolve(line, bell, "full")[3 * r:-3 * r], axis, v)
        return v
    weight = np.maximum(spread(known.astype(float)), 1e-6)
    light = np.stack([spread(near[..., c] * known) / weight for c in range(3)], axis=2)

    donor = image.crop(px(*donor_box))
    marks = np.asarray(donor, float) - np.asarray(donor.filter(ImageFilter.GaussianBlur(16 * WORK)), float)
    h, w = light.shape[:2]
    marks = np.pad(marks, ((0, max(0, h - marks.shape[0])), (0, max(0, w - marks.shape[1])), (0, 0)), mode="reflect")[:h, :w]
    out = a.copy()
    out[y0:y1, x0:x1] = light + marks
    # A ragged, soft edge, so nothing lines up along a straight cut.
    rng = np.random.default_rng(9)
    ragged = Image.fromarray(rng.integers(0, 255, (image.height // 14 + 1, image.width // 14 + 1)).astype("uint8")).resize(image.size, Image.BICUBIC)
    edge = np.asarray(hole.filter(ImageFilter.GaussianBlur(5 * WORK)), float) / 255
    edge = np.clip((edge - 0.5) * 2.6 + 0.75 + (np.asarray(ragged, float) / 255 - 0.5) * 0.5, 0, 1)[..., None]
    return Image.fromarray(np.clip(a * (1 - edge) + out * edge, 0, 255).astype("uint8"))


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
    soft = Image.new("L", (hole.shape[1], hole.shape[0]), 0)
    soft.paste(255, (12, 12, hole.shape[1] - 12, hole.shape[0] - 12))
    out.paste(Image.fromarray(np.clip(hole + grain[:hole.shape[0], :hole.shape[1]] * 0.8, 0, 255).astype("uint8")), px(box[0], box[1]),
              soft.filter(ImageFilter.GaussianBlur(5)))
    return out


def layers(image, toggle, shift):
    """The toggle in layers. Down is the same stem turned over about its foot."""
    c = toggle[0]
    bare = patch(image, toggle, shift)
    box = px(c - 24, 598, c + 24, 686)
    stem = ImageOps.flip(image.crop(box)).resize(px(52, 78), Image.LANCZOS)
    cut = ImageOps.flip(stem_mask(toggle, -0.5, 0.7).crop(box)).resize(stem.size, Image.LANCZOS)
    left, top, right, bottom = SWITCH_BOX
    frame = px(c + left, top, c + right, bottom)
    # Only what changed is kept, so the picture underneath shows right up to it.
    changed = np.abs(np.asarray(bare, float) - np.asarray(image, float)).max(axis=2) > 5
    bare.putalpha(Image.fromarray((changed * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.5)))
    up = image.convert("RGBA")
    up.putalpha(stem_mask(toggle, 0, 0.7))
    down = Image.new("RGBA", image.size, (0, 0, 0, 0))
    down.paste(stem.convert("RGBA"), px(c - 25, 678))
    placed = Image.new("L", image.size, 0)
    placed.paste(cut, px(c - 25, 678))
    down.putalpha(placed)
    return [layer.crop(frame) for layer in (bare, up, down)]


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


def phone_deck(image):
    """Two switches, the lever and the buttons side by side, joints feathered."""
    top, bottom, feather = 572, 832, 12
    out = Image.new("RGB", px(724, bottom - top))
    at = 0
    for left, right in ((300, 570), (775, 925), (1112, 1416)):
        lead = feather if at else 0
        part = image.crop(px(left - lead, top, right, bottom))
        fade = Image.linear_gradient("L").rotate(90).resize((px(lead)[0] or 1, part.height))
        joint = Image.new("L", part.size, 255)
        if lead:
            joint.paste(fade, (0, 0))
        out.paste(part, (px(at - lead)[0], 0), joint)
        at += right - left
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    photo = Image.open(os.path.join(PHOTOS, "dashboard.jpg")).convert("RGB").resize(px(*SIZE), Image.LANCZOS)

    tips = mask(lambda d: [d.ellipse(px(c - 17, 599, c + 17, 634), fill=255) for c, _, _ in TOGGLES], 1)
    domes = mask(lambda d: [d.ellipse(px(x - 38, y - 27, x + 38, y + 24), fill=255) for x, y in LAMPS], 2)
    photo = unlit(unlit(photo, tips, 78), domes, 74)

    k = KNOBS[0]
    cut = unlit(photo, mask(lambda d: d.rounded_rectangle(px(*k), radius=39 * WORK, fill=255), 0), 34).convert("RGBA")
    cut.putalpha(mask(lambda d: d.rounded_rectangle(px(*k), radius=39 * WORK, fill=255), 0.8))
    save(cut.crop(px(k[0] - 4, 572, k[0] + 136, 662)), "knobs.webp", 80)

    bare = photo
    for k in KNOBS:
        bare = fill_across(bare, mask(lambda d, k=k: d.rounded_rectangle(px(k[0] - 1, k[1] - 2, k[2] + 1, k[3] + 2), radius=39 * WORK, fill=255), 0.6))
        bare = grained(bare, (k[0] + 8, k[1] + 4, k[2] - 8, k[3] - 4))
    bare = fill_across(bare, mask(lambda d: d.polygon([px(*p) for p in SPARE_SLOT], fill=255), 6))
    bare = grained(bare, (940, 658, 1082, 744))
    bare = grained(bare, (962, 744, 1082, 806))

    bare = resurfaced(bare, SPARE_TOGGLES, CLEAR_STEEL)
    bare = resurfaced(bare, SPARE_THIRD, CLEAR_STEEL)
    bare = resurfaced(bare, SPARE_KNOB, CLEAR_STEEL)

    # The lever's rod is part of the photo too: cover it with the slot from lower down.
    lower = Image.new("RGB", bare.size)
    lower.paste(bare, px(-4, -59))
    bare = Image.composite(lower, bare, mask(lambda d: d.polygon([px(*p) for p in LEVER_ROD], fill=255), 1))

    save(lit_keys(), "keys.webp", 85)
    cells = [layers(photo, t, s) for t, s in zip(TOGGLES, PATCH_FROM)]
    w, h = cells[0][0].size
    sheet = Image.new("RGBA", (w * len(cells), h * 3), (0, 0, 0, 0))
    for i, cell in enumerate(cells):
        for row, layer in enumerate(cell):
            sheet.paste(layer, (i * w, row * h))
    save(sheet, "switches.webp", 80)

    dash = keyed(label(dim_tube(bare)))
    save(dash, "dash.webp", 74)
    save(taller(dash), "monitor.webp", 72)
    strips = [dash.crop(px(1019, y - 66, 1375, y + 66)) for y in SCREEN_ROWS]
    screens = Image.new("RGB", (strips[0].width * 2, strips[0].height * 2))
    for i, s in enumerate(strips):
        screens.paste(s, ((i % 2) * s.width, (i // 2) * s.height))
    save(screens, "screens.webp", 74)
    save(phone_deck(dash), "deck.webp", 74)


if __name__ == "__main__":
    main()
