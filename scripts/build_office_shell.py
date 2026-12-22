#!/usr/bin/env python3
"""Compose the office floor and walls from the supplied Imersa Studios tilesets."""

from pathlib import Path
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
OUT = ASSETS / "Generated/office_shell.png"
TILE = 32
COLS, ROWS = 36, 22


def tile_sheet(path, columns, rows):
    sheet = Image.open(path).convert("RGBA")
    return [
        sheet.crop(((i % columns) * TILE, (i // columns) * TILE, (i % columns + 1) * TILE, (i // columns + 1) * TILE))
        for i in range(columns * rows)
    ]


def put(canvas, tile, col, row):
    if 0 <= col < COLS and 0 <= row < ROWS:
        canvas.alpha_composite(tile, (col * TILE, row * TILE))


def main():
    floors = tile_sheet(ASSETS / "Tilesets/Floors/office_floors_tileset.png", 3, 1)
    room = tile_sheet(ASSETS / "Rooms/Meeting_Room/meeting_room_tileset.png", 8, 2)
    canvas = Image.new("RGBA", (COLS * TILE, ROWS * TILE), (42, 45, 57, 255))

    # Base carpet across the entire interior.
    for row in range(2, ROWS - 1):
        for col in range(1, COLS - 1):
            put(canvas, floors[1], col, row)

    # Vinyl aisle through the middle of the office.
    for row in range(10, 15):
        for col in range(12, 22):
            put(canvas, floors[2], col, row)
    for row in range(18, 21):
        for col in range(4, 10):
            put(canvas, floors[2], col, row)

    # Kitchen / break room wood.
    for row in range(17, 21):
        for col in range(27, 35):
            put(canvas, floors[0], col, row)

    # Meeting room and manager's office use the supplied room floor.
    for row in range(4, 10):
        for col in range(2, 12):
            put(canvas, room[0], col, row)
    for row in range(4, 8):
        for col in range(23, 35):
            put(canvas, room[0], col, row)

    # Entrance mat and open doorway in the bottom wall.
    for row in (20, 21):
        for col in (5, 6):
            put(canvas, floors[2], col, row)

    # Outer walls: two-tile-high top wall, one-tile side/bottom walls.
    put(canvas, room[1], 0, 0)
    for col in range(1, COLS - 1):
        put(canvas, room[2], col, 0)
    put(canvas, room[3], COLS - 1, 0)
    put(canvas, room[4], 0, 1)
    for col in range(1, COLS - 1):
        put(canvas, room[5], col, 1)
    put(canvas, room[6], COLS - 1, 1)
    for row in range(2, ROWS - 1):
        put(canvas, room[7], 0, row)
        put(canvas, room[8], COLS - 1, row)
    put(canvas, room[9], 0, ROWS - 1)
    for col in range(1, COLS - 1):
        if col not in (5, 6):
            put(canvas, room[10], col, ROWS - 1)
    put(canvas, room[11], COLS - 1, ROWS - 1)

    # Meeting room partition (cols 1..12, rows 2..10) with a doorway at col 11.
    for row in range(2, 10):
        put(canvas, room[7], 1, row)
        put(canvas, room[8], 12, row)
    put(canvas, room[9], 1, 10)
    for col in range(2, 11):
        put(canvas, room[10], col, 10)
    put(canvas, room[11], 12, 10)

    # Manager's office partition (cols 22..34, rows 2..8), door at cols 24-25.
    for row in range(2, 8):
        put(canvas, room[7], 22, row)
    put(canvas, room[9], 22, 8)
    put(canvas, room[10], 23, 8)
    for col in range(26, 34):
        put(canvas, room[10], col, 8)
    put(canvas, room[11], 34, 8)

    # Doormat in the open entrance.
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((172, 680, 212, 697), fill=(37, 74, 103, 255), outline=(116, 188, 209, 255))
    for x in range(179, 207, 8):
        draw.line((x, 684, x + 4, 693), fill=(239, 201, 111, 255), width=2)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT)


if __name__ == "__main__":
    main()
