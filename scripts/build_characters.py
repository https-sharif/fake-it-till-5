#!/usr/bin/env python3
"""Build four distinct NPC sheets from the supplied Imersa Studios worker sprite."""

from pathlib import Path
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets/Characters/office_worker/office_worker.png"
OUT_DIR = ROOT / "assets/Characters/custom"

# Source palette (RGBA) from the supplied 32x32 worker sheet.
CLEAR = (0, 0, 0, 0)
OUTLINE = (42, 33, 49, 255)
SKIN = (240, 194, 155, 255)
SKIN_SHADE = (184, 148, 128, 255)
BLUSH = (237, 160, 134, 255)
HAIR = (107, 68, 41, 255)
HAIR_MID = (84, 55, 48, 255)
HAIR_LIGHT = (151, 124, 105, 255)
HAIR_DARK = (58, 44, 38, 255)
SHIRT = (244, 244, 240, 255)
SHIRT_SHADE = (193, 190, 195, 255)
TIE = (61, 114, 196, 255)
PANTS = (62, 68, 88, 255)
PANTS_DARK = (52, 51, 75, 255)
SHOES = (58, 44, 38, 255)


def rgba(hex_color):
    value = hex_color.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4)) + (255,)


def swap_palette(image, mapping):
    result = image.copy()
    pixels = result.load()
    for y in range(result.height):
        for x in range(result.width):
            source = pixels[x, y]
            if source in mapping:
                pixels[x, y] = mapping[source]
    return result


def put(image, frame, x, y, color):
    """Draw one pixel in a frame; frame uses the source 4x8 sheet layout."""
    if 0 <= x < 32 and 0 <= y < 32:
        image.putpixel((frame % 4 * 32 + x, frame // 4 * 32 + y), color)


def put_many(image, frame, pixels, color):
    for x, y in pixels:
        put(image, frame, x, y, color)


def draw_glasses(image, frame, row, color, highlight=None):
    direction = row % 4
    if direction == 0:  # facing camera
        put_many(image, frame, [(11, 11), (12, 11), (14, 11), (15, 11), (16, 11), (17, 11), (19, 11), (20, 11),
                                (11, 12), (14, 12), (17, 12), (20, 12)], color)
        if highlight:
            put_many(image, frame, [(12, 12), (19, 12)], highlight)
    elif direction == 1:  # facing left
        put_many(image, frame, [(10, 11), (11, 11), (12, 11), (13, 11), (10, 12), (12, 12)], color)
    elif direction == 2:  # facing right
        put_many(image, frame, [(18, 11), (19, 11), (20, 11), (21, 11), (18, 12), (20, 12)], color)


def add_long_hair(image, frame, row, hair, hair_light, hair_dark):
    direction = row % 4
    if direction == 0:
        for y in range(8, 15):
            put(image, frame, 7, y, hair_dark if y in (8, 14) else hair)
            put(image, frame, 24, y, hair_dark if y in (8, 14) else hair)
        put_many(image, frame, [(7, 10), (7, 11), (24, 10), (24, 11)], hair_light)
    elif direction == 1:
        for y in range(9, 15):
            put(image, frame, 23, y, hair_dark if y == 14 else hair)
            put(image, frame, 24, y, hair if y in (10, 11) else hair_dark)
        put_many(image, frame, [(23, 10), (23, 11), (24, 10)], hair_light)
    elif direction == 2:
        for y in range(9, 15):
            put(image, frame, 8, y, hair_dark if y == 14 else hair)
            put(image, frame, 7, y, hair if y in (10, 11) else hair_dark)
        put_many(image, frame, [(8, 10), (8, 11), (7, 10)], hair_light)
    else:
        for x in range(9, 23):
            put(image, frame, x, 16, hair_dark if x in (9, 22) else hair)
        for x in range(10, 22):
            put(image, frame, x, 17, hair_dark if x in (10, 21) else hair)
        for x in range(11, 21):
            put(image, frame, x, 18, hair_dark if x in (11, 20) else hair)
        put_many(image, frame, [(12, 17), (13, 17), (18, 17), (19, 17)], hair_light)


def add_bun(image, frame, row, hair, hair_light, hair_dark, accent):
    put_many(image, frame, [(14, 0), (15, 0), (16, 0), (17, 0)], OUTLINE)
    put_many(image, frame, [(14, 1), (15, 1), (16, 1), (17, 1)], hair)
    put_many(image, frame, [(15, 1), (16, 1), (13, 2), (14, 2)], hair_light)
    put_many(image, frame, [(15, 2), (16, 2), (17, 2), (18, 2)], hair_dark)
    put_many(image, frame, [(14, 3), (17, 3)], accent)
    if row % 4 == 3:
        for x in range(12, 20):
            put(image, frame, x, 9, hair_dark if x in (12, 19) else hair)
        put_many(image, frame, [(14, 9), (15, 9), (16, 9), (17, 9)], accent)


def add_headphones(image, frame, row, band, cup, cup_light):
    direction = row % 4
    if direction == 0:
        put_many(image, frame, [(12, 1), (13, 1), (14, 1), (15, 1), (16, 1), (17, 1), (18, 1), (19, 1)], band)
        for y in range(9, 14):
            put(image, frame, 7, y, band)
            put(image, frame, 24, y, band)
            put(image, frame, 8, y, cup_light if y in (10, 11) else cup)
            put(image, frame, 23, y, cup_light if y in (10, 11) else cup)
    elif direction == 1:
        put_many(image, frame, [(16, 1), (17, 1), (18, 1), (19, 1), (20, 1), (21, 1), (22, 1), (23, 1)], band)
        for y in range(9, 14):
            put(image, frame, 23, y, cup_light if y in (10, 11) else cup)
            put(image, frame, 24, y, band)
    elif direction == 2:
        put_many(image, frame, [(8, 1), (9, 1), (10, 1), (11, 1), (12, 1), (13, 1), (14, 1), (15, 1)], band)
        for y in range(9, 14):
            put(image, frame, 8, y, cup_light if y in (10, 11) else cup)
            put(image, frame, 7, y, band)
    else:
        put_many(image, frame, [(12, 1), (13, 1), (14, 1), (15, 1), (16, 1), (17, 1), (18, 1), (19, 1)], band)
        for y in range(9, 14):
            put(image, frame, 7, y, band)
            put(image, frame, 24, y, band)
            put(image, frame, 8, y, cup_light if y in (10, 11) else cup)
            put(image, frame, 23, y, cup_light if y in (10, 11) else cup)


def build_michael(source):
    gray, gray_light, gray_dark = rgba("#777b8a"), rgba("#b3b5be"), rgba("#4a4c5e")
    suit, suit_shadow = rgba("#343f56"), rgba("#242d41")
    image = swap_palette(source, {
        HAIR: gray, HAIR_MID: gray_dark, HAIR_LIGHT: gray_light, HAIR_DARK: gray_dark,
        SHIRT: suit, SHIRT_SHADE: suit_shadow, TIE: rgba("#c83e4d"),
        PANTS: rgba("#2d3549"), PANTS_DARK: rgba("#202638"),
    })
    rim = rgba("#1d2230")
    for frame in range(32):
        draw_glasses(image, frame, frame // 4, rim, rgba("#8ec5e8"))
    return image


def build_sarah(source):
    hair, hair_light, hair_dark = rgba("#a84f3c"), rgba("#df7e59"), rgba("#6d3440")
    blouse, blouse_shadow = rgba("#45aaa5"), rgba("#2c7f82")
    pants, pants_dark = rgba("#b29779"), rgba("#876f5c")
    image = swap_palette(source, {
        HAIR: hair, HAIR_MID: hair_dark, HAIR_LIGHT: hair_light, HAIR_DARK: hair_dark,
        SHIRT: blouse, SHIRT_SHADE: blouse_shadow, TIE: rgba("#ffd18d"),
        PANTS: pants, PANTS_DARK: pants_dark,
    })
    for frame in range(32):
        add_long_hair(image, frame, frame // 4, hair, hair_light, hair_dark)
    return image


def build_jessica(source):
    hair, hair_light, hair_dark = rgba("#2e3047"), rgba("#626685"), rgba("#1c1d2d")
    blazer, blazer_shadow = rgba("#7b3e68"), rgba("#572a4c")
    gold = rgba("#e4b454")
    image = swap_palette(source, {
        HAIR: hair, HAIR_MID: hair_dark, HAIR_LIGHT: hair_light, HAIR_DARK: hair_dark,
        SHIRT: blazer, SHIRT_SHADE: blazer_shadow, TIE: gold,
        PANTS: rgba("#343247"), PANTS_DARK: rgba("#242337"),
    })
    for frame in range(32):
        row = frame // 4
        add_bun(image, frame, row, hair, hair_light, hair_dark, gold)
        draw_glasses(image, frame, row, gold, rgba("#fff1c7"))
    return image


def build_alex(source):
    hair, hair_light, hair_dark = rgba("#4d4055"), rgba("#7b6d83"), rgba("#2f2638")
    hoodie, hoodie_shadow = rgba("#e9884f"), rgba("#b85f3e")
    image = swap_palette(source, {
        HAIR: hair, HAIR_MID: hair_dark, HAIR_LIGHT: hair_light, HAIR_DARK: hair_dark,
        SHIRT: hoodie, SHIRT_SHADE: hoodie_shadow, TIE: rgba("#fff0c4"),
        PANTS: rgba("#31515c"), PANTS_DARK: rgba("#223b44"),
    })
    for frame in range(32):
        row = frame // 4
        add_headphones(image, frame, row, rgba("#272b3a"), rgba("#39b9c7"), rgba("#79e0e9"))
        if row % 4 == 0:
            put_many(image, frame, [(14, 18), (15, 18), (16, 18), (17, 18)], rgba("#fff0c4"))
    return image


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    source = Image.open(SOURCE).convert("RGBA")
    sheets = {
        "michael_manager": build_michael(source),
        "sarah_coworker": build_sarah(source),
        "jessica_hr": build_jessica(source),
        "alex_it": build_alex(source),
    }
    for name, image in sheets.items():
        image.resize((128, 256), Image.Resampling.NEAREST).save(OUT_DIR / f"{name}.png")

    # A compact visual contact sheet for the project README.
    preview = Image.new("RGBA", (5 * 128 + 32, 96), (19, 28, 48, 255))
    draw = ImageDraw.Draw(preview)
    all_sheets = [("YOU", source)] + list(sheets.items())
    for index, (name, image) in enumerate(all_sheets):
        frame = image.crop((0, 0, 32, 32)).resize((96, 96), Image.Resampling.NEAREST)
        x = 16 + index * 128
        preview.alpha_composite(frame, (x, 0))
        draw.text((x + 2, 100), name, fill=(244, 234, 214, 255))
    preview.save(OUT_DIR / "characters_preview.png")


if __name__ == "__main__":
    main()
