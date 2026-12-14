"""Dibuja los reels de la cuenta regresiva (1080x1920, 30 fps, 9 s) a partir de specs.json.

Uso: uv run --with pillow python scripts/reels.py reels/out/2026-12-14/specs.json
(normalmente lo llama `node scripts/reels.js`). Necesita ffmpeg (variable FFMPEG, el PATH o ~/.local/bin).

Guion de cada video:
  0,0–1,0 s  la pregunta aparece (gancho)
  0,8–3,4 s  el número de días cuenta hasta el valor real
  3,4–6,4 s  la fecha y si hay puente / fin de semana largo
  6,0–9,0 s  enlace a la página y "comenta FERIADOS"
Todo el texto queda dentro de la zona segura (la interfaz de TikTok/Reels tapa abajo y a la derecha).
"""
import json
import os
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS, SECS = 1080, 1920, 30, 9
BG = (18, 17, 16)
CARD = (34, 32, 30)
RED = (217, 43, 26)
CREAM = (243, 240, 234)
MUTE = (169, 163, 154)
X0, X1 = 90, 930  # zona segura horizontal


def font(size, weight=880, width=72):
    archivo = os.path.join(ROOT, "static", "fonts", "Archivo.ttf")
    if os.path.exists(archivo):
        f = ImageFont.truetype(archivo, size)
        try:
            f.set_variation_by_axes([weight, width])  # ejes de Archivo: [peso, ancho]
        except Exception:
            pass
        return f
    mac = "/System/Library/Fonts/Avenir Next Condensed.ttc"
    if os.path.exists(mac):
        return ImageFont.truetype(mac, size, index=8 if weight > 700 else 5)
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default(size)


def ffmpeg_bin():
    for c in [os.environ.get("FFMPEG"), shutil.which("ffmpeg"), os.path.expanduser("~/.local/bin/ffmpeg")]:
        if c and os.path.exists(c):
            return c
    sys.exit("✗ No encuentro ffmpeg (pon su ruta en la variable FFMPEG).")


def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= width or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def fit(draw, text, max_size, width, max_lines, weight=880, wdt=72):
    size = max_size
    while size > 30:
        f = font(size, weight, wdt)
        lines = wrap(draw, text, f, width)
        if len(lines) <= max_lines and all(draw.textlength(l, font=f) <= width for l in lines):
            return f, lines
        size -= 4
    f = font(size, weight, wdt)
    return f, wrap(draw, text, f, width)


def ease(t):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


def prog(t, a, b):
    return ease((t - a) / (b - a))


def blend(c, a):
    return tuple(int(BG[i] + (c[i] - BG[i]) * a) for i in range(3))


def centered(d, y, text, f, fill):
    w = d.textlength(text, font=f)
    d.text(((W - w) / 2, y), text, font=f, fill=fill)


def render(spec, out_path):
    probe = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    hook_f, hook_l = fit(probe, spec["hook"], 104, X1 - X0, 3)
    date_f, date_l = fit(probe, spec["dateText"], 58, X1 - X0 - 60, 2, 700, 78)
    cta_f, cta_l = fit(probe, spec["cta"], 46, X1 - X0 - 60, 2, 650, 90)
    url_f = fit(probe, spec["url"], 54, X1 - X0, 1, 820, 80)[0]
    pill_f = font(46, 820, 85)
    brand_f = font(54, 900, 80)
    sub_f = font(42, 650, 95)
    lab_f = font(70, 880, 80)
    n = int(spec["days"])

    ff = ffmpeg_bin()
    cmd = [ff, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest",
           "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
           "-movflags", "+faststart", out_path]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    hook_h = len(hook_l) * int(hook_f.size * 1.08)
    big_f = font(130, 900, 64)
    recap_f, recap_l = fit(probe, spec["dateText"], 60, X1 - X0, 2, 700, 85)
    for i in range(FPS * SECS):
        t = i / FPS
        im = Image.new("RGB", (W, H), BG)
        d = ImageDraw.Draw(im)
        # Marca y barra de progreso (da ritmo)
        d.text((X0, 150), "faltan", font=brand_f, fill=CREAM)
        d.text((X0 + d.textlength("faltan", font=brand_f), 150), ".", font=brand_f, fill=RED)
        d.rectangle([X0, 240, X0 + (X1 - X0) * (t / SECS), 246], fill=RED)
        # Gancho (siempre visible)
        a = prog(t, 0.0, 0.6)
        y = 300 + (1 - a) * 40
        for k, line in enumerate(hook_l):
            centered(d, y + k * int(hook_f.size * 1.08), line, hook_f, blend(CREAM, a))
        y_sub = 300 + hook_h + 20
        centered(d, y_sub, spec["sub"].upper(), sub_f, blend(MUTE, prog(t, 0.3, 0.9)))
        top = y_sub + 80
        # Escena 1: número de días, fecha y puente (se va a los 6 s)
        out = 1 - prog(t, 5.8, 6.2)
        if 0.8 <= t < 6.2:
            k = prog(t, 0.8, 3.0)
            num = str(round(n * k))
            size = 380 if len(num) <= 2 else 320
            pulse = 1 + 0.05 * max(0.0, 1 - abs(t - 3.1) / 0.25)
            nf = font(int(size * pulse), 900, 64)
            nw = d.textlength(num, font=nf)
            d.text(((W - nw) / 2, top + (size - size * pulse) / 2), num, font=nf, fill=blend(RED if t > 3.0 else CREAM, out))
            centered(d, top + size + 10, "DÍA" if n == 1 else "DÍAS", lab_f, blend(CREAM, min(prog(t, 1.0, 1.6), out)))
            if t >= 3.4:
                a = min(prog(t, 3.4, 4.0), out)
                cy = top + size + 130 + (1 - prog(t, 3.4, 4.0)) * 60
                lh = int(date_f.size * 1.15)
                ch = len(date_l) * lh + 150
                d.rounded_rectangle([X0, cy, X1, cy + ch], radius=36, fill=blend(CARD, a))
                for j, line in enumerate(date_l):
                    centered(d, cy + 30 + j * lh, line, date_f, blend(CREAM, a))
                if t >= 4.0:
                    b = min(prog(t, 4.0, 4.5), out)
                    pw = d.textlength(spec["pill"], font=pill_f) + 64
                    py = cy + 44 + len(date_l) * lh
                    d.rounded_rectangle([(W - pw) / 2, py, (W + pw) / 2, py + 76], radius=38, fill=blend(RED, b))
                    centered(d, py + 12, spec["pill"], pill_f, blend(CREAM, b))
        # Escena 2: resumen, enlace y "comenta"
        if t >= 6.1:
            a = prog(t, 6.1, 6.7)
            by = top + 40 + (1 - a) * 40
            centered(d, by, f"Faltan {n} {'día' if n == 1 else 'días'}", big_f, blend(RED, a))
            yy = by + 170
            for j, line in enumerate(recap_l):
                centered(d, yy + j * int(recap_f.size * 1.15), line, recap_f, blend(CREAM, a))
            yy += len(recap_l) * int(recap_f.size * 1.15) + 70
            centered(d, yy, "Cuenta regresiva en vivo", sub_f, blend(MUTE, a))
            centered(d, yy + 60, spec["url"], url_f, blend(CREAM, a))
            c = prog(t, 6.7, 7.3)
            ry = yy + 170
            rh = len(cta_l) * int(cta_f.size * 1.25) + 50
            d.rounded_rectangle([X0, ry, X1, ry + rh], radius=32, fill=blend(RED, c))
            for j, line in enumerate(cta_l):
                centered(d, ry + 25 + j * int(cta_f.size * 1.25), line, cta_f, blend(CREAM, c))
        proc.stdin.write(im.tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError("ffmpeg falló")
    return True


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    specs_path = sys.argv[1]
    data = json.load(open(specs_path, encoding="utf-8"))
    out = os.path.dirname(specs_path)
    done = 0
    for s in data["reels"]:
        target = os.path.join(out, f"{s['id']}.mp4")
        render(s, target)
        done += 1
        print(f"  ▶ {s['id']}.mp4  ({s['days']} días · {s['country']})")
    print(f"✓ {done} videos en {out}")


if __name__ == "__main__":
    main()
