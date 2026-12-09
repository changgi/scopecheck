#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Scopecheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (246, 243, 234)
CARD = (255, 253, 247)
INK = (27, 33, 26)
INK2 = (43, 51, 42)
MUT = (76, 84, 72)
FAINT = (95, 90, 74)
RULE = (216, 210, 194)
NAVY = (35, 75, 57)
SIGNAL = (138, 100, 16)
GREEN = (28, 92, 70)
TRACK = (228, 223, 210)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Scopecheck">\n'
    '<rect width="64" height="64" rx="13" fill="#234b39"/>\n'
    '<circle cx="32" cy="32" r="17" fill="none" stroke="#f3efe2" stroke-width="3"/>\n'
    '<circle cx="32" cy="32" r="5" fill="#e3c778"/>\n'
    '<path d="M32 9v7M32 48v7M9 32h7M48 32h7" stroke="#b9cdbf" stroke-width="3" stroke-linecap="round"/>\n'
    '</svg>\n'
)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        w = max(1, int(3 * s))
        d.ellipse([15 * s, 15 * s, 49 * s, 49 * s], outline=(243, 239, 226), width=w)
        r = max(2, int(5 * s))
        d.ellipse([32 * s - r, 32 * s - r, 32 * s + r, 32 * s + r], fill=(227, 199, 120))
        for x1, y1, x2, y2 in [(32, 9, 32, 17), (32, 47, 32, 55), (9, 32, 17, 32), (47, 32, 55, 32)]:
            d.line([x1 * s, y1 * s, x2 * s, y2 * s], fill=(185, 205, 191), width=w)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 223), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 223), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.ellipse([76, 66, 106, 96], outline=(243, 239, 226), width=3)
    d.ellipse([88, 78, 94, 84], fill=(227, 199, 120))
    for x1, y1, x2, y2 in [(91, 62, 91, 70), (91, 92, 91, 100), (62, 81, 70, 81), (112, 81, 120, 81)]:
        d.line([x1, y1, x2, y2], fill=(185, 205, 191), width=3)
    d.text((136, 50), "Scopecheck", font=serif_b(40), fill=INK)
    d.text((138, 106), "AI 에이전트 도구 권한 점검 · agent tool permissions", font=sans(17), fill=MUT)

    d.text((64, 168), "이 에이전트는", font=serif_b(52), fill=INK)
    d.text((64, 234), "무엇까지 할 수 있는가", font=serif_b(52), fill=INK)
    d.text((64, 330), "최소 권한·파괴적 동작·외부 전송·비밀 접근을", font=sans(22), fill=INK2)
    d.text((64, 366), "여덟 신호로 판정하고, 위험한 도구를 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 한빛기록원 기록 비서", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(251, 243, 220), outline=SIGNAL, width=2)
    d.text((794, 206), "C", font=serif_b(40), fill=SIGNAL)
    d.text((866, 196), "71.6", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(1, 0.86, "ok"), (2, 0.78, "mid"), (3, 0.68, "bad"), (4, 0.72, "mid"),
            (5, 0.55, "bad"), (6, 0.80, "mid"), (7, 0.62, "bad"), (8, 0.86, "ok"),
            (9, 0.74, "mid"), (10, 0.90, "ok"), (11, 0.64, "bad"), (12, 0.85, "ok")]
    y = 300
    for num, ratio, kind in bars:
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = SIGNAL if kind == "bad" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 8], radius=4, fill=col)
        y += 15
    d.text((770, 486), "최소 권한 9.3/14 · 승인 7.0/14 · 지적 15건", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/scopecheck · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
