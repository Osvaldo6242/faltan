"""Genera las imágenes para compartir (Open Graph, 1200x630) y los íconos de la app.

Uso (después de `npm run build`):
    uv run --with pillow python scripts/og.py          # imágenes de dist/og-manifest.json → dist/og/
    uv run --with pillow python scripts/og.py icons    # íconos → static/icons/ (sólo hace falta una vez)

Tipografía: usa static/fonts/Archivo.ttf si existe (la del sitio, la descarga el workflow
de GitHub), si no Avenir Next Condensed (macOS) o DejaVu Sans (Linux).
"""
import hashlib
import json
import os
import shutil
import sys
from datetime import date

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")

RED = (217, 43, 26)
RED_SOFT = (253, 233, 230)
INK = (21, 20, 19)
MUTE = (94, 89, 82)
PAPER = (245, 242, 237)
WHITE = (255, 255, 255)
STYLE = "v2"  # súbelo al cambiar el diseño: invalida las imágenes guardadas en .cache/og
MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
DAYS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
DAYS_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def font(size, weight="heavy"):
    archivo = os.path.join(ROOT, "static", "fonts", "Archivo.ttf")
    if os.path.exists(archivo):
        f = ImageFont.truetype(archivo, size)
        try:
            # Ejes de Archivo: [peso, ancho]
            f.set_variation_by_axes([880 if weight == "heavy" else 520, 72 if weight == "heavy" else 100])
        except Exception:
            pass
        return f
    mac = "/System/Library/Fonts/Avenir Next Condensed.ttc"
    if os.path.exists(mac):
        return ImageFont.truetype(mac, size, index=8 if weight == "heavy" else 5)
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default(size)


def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= width:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def fit(draw, text, width, max_lines, sizes):
    for s in sizes:
        f = font(s)
        lines = wrap(draw, text, f, width)
        if len(lines) <= max_lines and all(draw.textlength(l, font=f) <= width for l in lines):
            return f, lines, s
    f = font(sizes[-1])
    return f, wrap(draw, text, f, width)[:max_lines], sizes[-1]


def logo(draw, x, y, scale=1.0):
    w, h = int(30 * scale), int(33 * scale)
    draw.rounded_rectangle([x, y + 4 * scale, x + w, y + h], radius=int(7 * scale), fill=RED)
    draw.rounded_rectangle([x, y + 4 * scale + (h - 4 * scale) / 2, x + w, y + h], radius=int(7 * scale), fill=RED_SOFT)
    draw.rectangle([x, y + 4 * scale + (h - 4 * scale) / 2, x + w, y + 4 * scale + (h - 4 * scale) / 2 + 8 * scale], fill=RED_SOFT)
    for dx in (7, 20):
        draw.rounded_rectangle([x + dx * scale, y, x + (dx + 4) * scale, y + 10 * scale], radius=int(2 * scale), fill=INK)
    f = font(int(40 * scale))
    draw.text((x + w + 12 * scale, y + h / 2 + 2 * scale), "faltan", font=f, fill=INK, anchor="lm")
    tw = draw.textlength("faltan", font=f)
    draw.text((x + w + 12 * scale + tw, y + h / 2 + 2 * scale), ".", font=f, fill=RED, anchor="lm")


def leaf(img, d, cx, cy, lang="es"):
    months, days = (MONTHS_EN, DAYS_EN) if lang == "en" else (MONTHS, DAYS)
    """Hoja de calendario de escritorio, ligeramente girada."""
    W, H = 330, 360
    card = Image.new("RGBA", (W + 80, H + 80), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    # sombra
    shadow = Image.new("RGBA", card.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle([46, 58, 46 + W, 58 + H], radius=26, fill=(0, 0, 0, 60))
    from PIL import ImageFilter
    shadow = shadow.filter(ImageFilter.GaussianBlur(16))
    card.alpha_composite(shadow)
    ox, oy = 40, 40
    cd.rounded_rectangle([ox, oy, ox + W, oy + H], radius=26, fill=WHITE, outline=(229, 224, 216), width=2)
    cd.rounded_rectangle([ox, oy, ox + W, oy + 92], radius=26, fill=RED)
    cd.rectangle([ox, oy + 60, ox + W, oy + 92], fill=RED)
    cd.text((ox + W / 2, oy + 48), months[d.month - 1].upper(), font=font(44), fill=WHITE, anchor="mm")
    cd.text((ox + W / 2, oy + 200), str(d.day), font=font(190), fill=INK, anchor="mm")
    cd.text((ox + W / 2, oy + 318), f"{days[d.weekday()]} {d.year}", font=font(34, "medium"), fill=MUTE, anchor="mm")
    card = card.rotate(-3, resample=Image.BICUBIC, expand=True)
    img.alpha_composite(card, (int(cx - card.width / 2), int(cy - card.height / 2)))


def og(spec, out):
    img = Image.new("RGBA", (1200, 630), WHITE + (255,))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1200, 630], fill=WHITE)
    d.rectangle([0, 600, 1200, 630], fill=RED)
    logo(d, 64, 54, 1.25)
    text_w = 640
    f, lines, size = fit(d, spec.get("title", "Faltan"), text_w, 3, [96, 88, 80, 72, 64, 58, 52])
    lh = int(size * 1.02)
    y = 330 - (len(lines) * lh) / 2 - 10
    for l in lines:
        d.text((64, y), l, font=f, fill=INK)
        y += lh
    sub = spec.get("sub")
    if sub:
        fs = font(34, "medium")
        for l in wrap(d, sub, fs, text_w)[:2]:
            d.text((64, y + 18), l, font=fs, fill=MUTE)
            y += 44
    dt = spec.get("date")
    try:
        dd = date.fromisoformat(dt[:10]) if dt else date.today()
    except Exception:
        dd = date.today()
    leaf(img, dd, 952, 318, spec.get("lang", "es"))
    img.convert("RGB").save(out, "PNG", optimize=True)


def icons():
    outdir = os.path.join(ROOT, "static", "icons")
    os.makedirs(outdir, exist_ok=True)
    for size, name, pad in [(512, "icon-512.png", 0.0), (192, "icon-192.png", 0.0), (180, "apple-touch-icon.png", 0.0)]:
        S = 1024
        im = Image.new("RGB", (S, S), RED)
        dr = ImageDraw.Draw(im)
        # hoja blanca centrada (cabe en la zona segura de un ícono "maskable")
        x0, y0, x1, y1 = 262, 250, 762, 790
        dr.rounded_rectangle([x0, y0, x1, y1], radius=70, fill=WHITE)
        dr.rounded_rectangle([x0, y0, x1, y0 + 150], radius=70, fill=INK)
        dr.rectangle([x0, y0 + 90, x1, y0 + 150], fill=INK)
        for dx in (120, 340):
            dr.rounded_rectangle([x0 + dx, y0 - 50, x0 + dx + 40, y0 + 60], radius=20, fill=INK)
        dr.text(((x0 + x1) / 2, y0 + 345), "!", font=font(400), fill=RED, anchor="mm")
        im.resize((size, size), Image.LANCZOS).save(os.path.join(outdir, name), "PNG", optimize=True)
    print("✓ íconos en static/icons/")


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "icons":
        icons()
        return
    man = os.path.join(DIST, "og-manifest.json")
    if not os.path.exists(man):
        sys.exit("Primero ejecuta: npm run build")
    specs = json.load(open(man, encoding="utf-8"))
    outdir = os.path.join(DIST, "og")
    os.makedirs(outdir, exist_ok=True)
    # Caché: una imagen sólo se vuelve a dibujar si cambia su texto o su fecha.
    # Con miles de páginas publicadas cada día, esto baja el tiempo de minutos a segundos.
    cache = os.path.join(ROOT, ".cache", "og")
    os.makedirs(cache, exist_ok=True)
    seen, made = set(), 0
    specs.append({"key": "default", "title": "¿Cuánto falta?", "sub": "Feriados, puentes y cuentas regresivas en vivo", "date": date.today().isoformat()})
    for s in specs:
        if s["key"] in seen:
            continue
        seen.add(s["key"])
        h = hashlib.md5((STYLE + json.dumps(s, sort_keys=True, ensure_ascii=False)).encode()).hexdigest()[:12]
        cached = os.path.join(cache, f"{s['key']}.{h}.png")
        if not os.path.exists(cached):
            og(s, cached)
            made += 1
        shutil.copyfile(cached, os.path.join(outdir, s["key"] + ".png"))
    print(f"✓ {len(seen)} imágenes en dist/og/ ({made} nuevas, {len(seen) - made} de la caché)")


if __name__ == "__main__":
    main()
