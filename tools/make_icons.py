"""앱 아이콘(PNG) 생성기.  실행: py tools/make_icons.py

블록 2개를 쌓은 그림을 직접 그려서 icons/ 폴더에 저장한다.
(외부 그림·캐릭터를 쓰지 않음)
"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "icons"
BIG = 1024  # 크게 그린 뒤 줄여서 테두리를 부드럽게

BG = (30, 136, 229)      # 파랑
RED = (239, 65, 54)
YELLOW = (255, 201, 60)
GREEN = (60, 180, 75)


def brick(d: ImageDraw.ImageDraw, x, y, w, h, color, studs):
    """윗면에 동그란 돌기(stud)가 있는 블록."""
    r = h * 0.14
    sw, sh = w / (studs * 2.2), h * 0.22
    gap = (w - studs * sw) / (studs + 1)
    for i in range(studs):
        sx = x + gap + i * (sw + gap)
        d.rounded_rectangle([sx, y - sh, sx + sw, y + r], radius=sh * 0.45, fill=color)
    d.rounded_rectangle([x, y, x + w, y + h], radius=r, fill=color)
    dark = tuple(int(c * 0.8) for c in color)
    d.rounded_rectangle([x, y + h * 0.72, x + w, y + h], radius=r, fill=dark)
    d.rectangle([x, y + h * 0.72, x + w, y + h * 0.80], fill=color)


def plus(d, cx, cy, s, color=(255, 255, 255)):
    t = s * 0.3
    d.rounded_rectangle([cx - s / 2, cy - t / 2, cx + s / 2, cy + t / 2], radius=t / 2, fill=color)
    d.rounded_rectangle([cx - t / 2, cy - s / 2, cx + t / 2, cy + s / 2], radius=t / 2, fill=color)


def draw(scale: float, rounded: bool) -> Image.Image:
    """scale: 그림이 캔버스에서 차지하는 비율 (maskable은 안전 영역 안으로 작게)."""
    img = Image.new("RGBA", (BIG, BIG), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    if rounded:
        d.rounded_rectangle([0, 0, BIG, BIG], radius=BIG * 0.22, fill=BG)
    else:
        d.rectangle([0, 0, BIG, BIG], fill=BG)

    u = BIG * scale  # 그림 영역 크기
    ox = (BIG - u) / 2
    oy = (BIG - u) / 2
    # 아래: 빨강 큰 블록(+), 위: 노랑, 맨 위: 초록 작은 블록
    brick(d, ox + u * 0.05, oy + u * 0.58, u * 0.90, u * 0.34, RED, 4)
    plus(d, ox + u * 0.50, oy + u * 0.74, u * 0.20)
    brick(d, ox + u * 0.17, oy + u * 0.30, u * 0.62, u * 0.24, YELLOW, 3)
    brick(d, ox + u * 0.32, oy + u * 0.08, u * 0.34, u * 0.18, GREEN, 2)
    return img


def save(img: Image.Image, size: int, name: str, flatten=False):
    im = img.resize((size, size), Image.LANCZOS)
    if flatten:  # iOS는 투명 배경을 검게 칠하므로 불투명으로
        bg = Image.new("RGB", im.size, BG)
        bg.paste(im, mask=im.split()[3])
        im = bg
    im.save(OUT / name, optimize=True)
    print("saved", OUT / name)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    normal = draw(0.80, rounded=True)
    save(normal, 192, "icon-192.png")
    save(normal, 512, "icon-512.png")
    save(normal, 32, "favicon-32.png")
    maskable = draw(0.62, rounded=False)   # 안드로이드가 원/둥근네모로 잘라도 그림이 안 잘리게
    save(maskable, 512, "maskable-512.png")
    save(draw(0.72, rounded=False), 180, "apple-touch-icon.png", flatten=True)
