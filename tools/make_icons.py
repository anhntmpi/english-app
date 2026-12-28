# Tạo icon PWA. Chạy: python english-app/tools/make_icons.py
import pathlib
from PIL import Image, ImageDraw, ImageFont

OUT = pathlib.Path(__file__).resolve().parent.parent / "icons"
OUT.mkdir(exist_ok=True)


def font(size):
    for name in ["segoeuib.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"]:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


for size in (180, 192, 512):
    img = Image.new("RGB", (size, size), "#1f6feb")
    d = ImageDraw.Draw(img)
    f = font(int(size * 0.42))
    text = "En"
    box = d.textbbox((0, 0), text, font=f)
    w, h = box[2] - box[0], box[3] - box[1]
    d.text(((size - w) / 2 - box[0], (size - h) / 2 - box[1] - size * 0.03), text, font=f, fill="white")
    bar_w = size * 0.36
    d.rounded_rectangle([(size - bar_w) / 2, size * 0.74, (size + bar_w) / 2, size * 0.78], radius=size * 0.02, fill="#ffd33d")
    img.save(OUT / f"icon-{size}.png")
    print("saved", size)
