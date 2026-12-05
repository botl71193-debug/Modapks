"""
Membuat gambar card (1200x630) tiap aplikasi untuk preview WhatsApp.
Dijalankan setelah generate-share.js:  python3 make-cards.py
Butuh: pip install pillow
"""
import base64, io, json, os, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'share', 'img')
os.makedirs(OUT, exist_ok=True)
BASE = 'https://botl71193-debug.github.io/Modapks/'

def font(bold, size):
    names = (['Inter-Bold.otf', 'DejaVuSans-Bold.ttf', 'LiberationSans-Bold.ttf'] if bold
             else ['Inter-Regular.otf', 'DejaVuSans.ttf', 'LiberationSans-Regular.ttf'])
    for root, _, files in os.walk('/usr/share/fonts'):
        for n in names:
            if n in files:
                return ImageFont.truetype(os.path.join(root, n), size)
    return ImageFont.load_default()

def load_icon(src):
    try:
        if src.startswith('data:'):
            return Image.open(io.BytesIO(base64.b64decode(src.split(',', 1)[1]))).convert('RGBA')
        if src.startswith('//'): src = 'https:' + src
        if not src.startswith('http'):
            local = os.path.join(ROOT, src.lstrip('./'))
            if os.path.exists(local): return Image.open(local).convert('RGBA')
            src = BASE + src.lstrip('./')
        req = urllib.request.Request(src, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=20) as r:
            return Image.open(io.BytesIO(r.read())).convert('RGBA')
    except Exception as e:
        print('  ikon gagal:', e)
        return None

def rounded(im, size, radius):
    im = im.resize((size, size), Image.LANCZOS)
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius, fill=255)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(im, (0, 0), mask)
    return out

def wrap(draw, text, fnt, width, max_lines):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=fnt) <= width:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur: lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        while draw.textlength(lines[-1] + '…', font=fnt) > width and ' ' in lines[-1]:
            lines[-1] = lines[-1].rsplit(' ', 1)[0]
        lines[-1] += '…'
    return lines

def fit(draw, text, fnt_fn, size, width):
    while size > 28 and draw.textlength(text, font=fnt_fn(True, size)) > width:
        size -= 2
    return fnt_fn(True, size)

def draw_card(a):
    W, H = 1200, 630
    img = Image.new('RGB', (W, H), (9, 9, 11))
    # glow halus seperti latar web
    glow = Image.new('RGB', (W, H), (9, 9, 11))
    ImageDraw.Draw(glow).ellipse((300, -300, 900, 200), fill=(40, 40, 48))
    img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(120)), 1.0)
    d = ImageDraw.Draw(img)

    # card utama
    cx0, cy0, cx1, cy1 = 50, 36, 1150, 594
    d.rounded_rectangle((cx0, cy0, cx1, cy1), 36, fill=(20, 20, 21), outline=(52, 52, 56), width=2)

    # ikon
    isz = 220
    ix, iy = cx0 + 50, cy0 + 40
    d.rounded_rectangle((ix - 8, iy - 8, ix + isz + 8, iy + isz + 8), 44, fill=(39, 39, 42), outline=(63, 63, 70), width=2)
    icon = load_icon(a['imageUrl']) if a['imageUrl'] else None
    if icon is not None:
        bg = Image.new('RGBA', icon.size, (255, 255, 255, 0))
        img.paste(rounded(icon, isz, 36), (ix, iy), rounded(icon, isz, 36))
    else:
        d.rounded_rectangle((ix, iy, ix + isz, iy + isz), 36, fill=(52, 52, 56))
        f = font(True, 110)
        ch = (a['name'][:1] or '?').upper()
        d.text((ix + isz / 2, iy + isz / 2), ch, font=f, fill=(244, 244, 245), anchor='mm')

    # teks kanan
    tx = ix + isz + 50
    tw = cx1 - 50 - tx
    name_f = fit(d, a['name'], font, 78, tw)
    d.text((tx, iy - 4), a['name'], font=name_f, fill=(255, 255, 255))
    ver = ('Versi ' + a['version']) if a['version'] else ''
    d.text((tx, iy + 92), ver, font=font(False, 40), fill=(161, 161, 170))

    # badge
    bx, by = tx, iy + 160
    bf = font(True, 26)
    for t in [a['size'], ('Android ' + a['android']) if a['android'] else '', a['category']]:
        if not t: continue
        w = d.textlength(t, font=bf) + 36
        if bx + w > cx1 - 50: break
        d.rounded_rectangle((bx, by, bx + w, by + 52), 14, fill=(28, 28, 31), outline=(63, 63, 70), width=2)
        d.text((bx + 18, by + 26), t, font=bf, fill=(212, 212, 216), anchor='lm')
        bx += w + 14

    # kotak deskripsi
    dy0 = cy0 + 300
    d.rounded_rectangle((cx0 + 50, dy0, cx1 - 50, dy0 + 142), 20, fill=(9, 9, 11), outline=(39, 39, 42), width=2)
    df = font(False, 30)
    desc = a['description'] or 'Aplikasi Android Modded Premium dari MMK Team.'
    lines = wrap(d, ' '.join(desc.split()), df, cx1 - 50 - (cx0 + 50) - 50, 3)
    y = dy0 + 14
    for ln in lines:
        d.text((cx0 + 75, y), ln, font=df, fill=(161, 161, 170))
        y += 37

    # tombol UNDUH + brand
    d.rounded_rectangle((cx0 + 50, cy1 - 96, cx0 + 50 + 560, cy1 - 36), 16, fill=(212, 212, 216))
    d.text((cx0 + 50 + 280, cy1 - 66), 'UNDUH', font=font(True, 30), fill=(9, 9, 11), anchor='mm')
    d.text((cx1 - 50, cy1 - 66), 'MMK | MODS', font=font(True, 32), fill=(244, 244, 245), anchor='rm')
    return img


LOGO_URL = 'https://diverse-aqua-iq7wghij.edgeone.app/M.png'
BOOK_COLORS = [(122, 28, 44), (28, 52, 110), (22, 92, 62), (140, 78, 20), (88, 36, 120),
               (24, 96, 112), (120, 42, 96), (60, 64, 72), (150, 56, 28), (36, 80, 36)]

def fit_text(d, text, size, width, minsize=13):
    while size > minsize and d.textlength(text, font=font(True, size)) > width:
        size -= 1
    f = font(True, size)
    while d.textlength(text, font=f) > width and len(text) > 2:
        text = text[:-2].rstrip() + '…' if not text.endswith('…') else text[:-2].rstrip() + '…'
    return text, f

def vgrad(w, h, top, bottom):
    g = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(g)
    for y in range(h):
        t = y / max(1, h - 1)
        d.line((0, y, w, y), fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return g

def draw_home(apps):
    W, H = 1200, 630
    img = vgrad(W, H, (30, 17, 9), (58, 34, 16))
    d = ImageDraw.Draw(img)
    # papan kayu tipis di latar
    for x in range(0, W, 120):
        d.line((x, 0, x, H), fill=(40, 24, 12), width=2)

    # header
    d.rectangle((0, 0, W, 84), fill=(18, 10, 5))
    d.line((0, 84, W, 84), fill=(176, 132, 52), width=3)
    logo = load_icon(LOGO_URL)
    lx = 34
    if logo is not None:
        img.paste(rounded(logo, 52, 12), (lx, 16), rounded(logo, 52, 12))
    else:
        d.rounded_rectangle((lx, 16, lx + 52, 68), 12, fill=(120, 60, 180))
        d.text((lx + 26, 42), 'M', font=font(True, 34), fill='white', anchor='mm')
    d.text((lx + 70, 42), 'MMK | MODS', font=font(True, 38), fill=(255, 244, 220), anchor='lm')
    d.text((W - 34, 42), 'Perpustakaan Aplikasi Mod', font=font(False, 26), fill=(214, 178, 110), anchor='rm')

    shown = apps[:10]
    per_row, bw, bh, gap = 5, 190, 196, 26
    left = (W - (per_row * bw + (per_row - 1) * gap)) // 2
    row_tops = [106, 352]
    for idx, a in enumerate(shown):
        r, c = divmod(idx, per_row)
        x0 = left + c * (bw + gap)
        y0 = row_tops[r]
        col = BOOK_COLORS[sum(ord(ch) for ch in a['name']) % len(BOOK_COLORS)]
        dark = tuple(int(v * 0.62) for v in col)
        # bayangan + sampul buku
        d.rounded_rectangle((x0 + 5, y0 + 6, x0 + bw + 5, y0 + bh + 6), 12, fill=(12, 7, 3))
        d.rounded_rectangle((x0, y0, x0 + bw, y0 + bh), 12, fill=col, outline=(214, 170, 80), width=3)
        d.rounded_rectangle((x0, y0, x0 + 20, y0 + bh), 12, fill=dark)  # punggung buku
        d.line((x0 + 20, y0 + 6, x0 + 20, y0 + bh - 6), fill=(214, 170, 80), width=2)
        # ikon
        isz = 104
        ix, iy = x0 + 20 + (bw - 20 - isz) // 2, y0 + 16
        icon = load_icon(a['imageUrl']) if a['imageUrl'] else None
        if icon is not None:
            m = rounded(icon, isz, 22)
            img.paste(m, (ix, iy), m)
        else:
            d.rounded_rectangle((ix, iy, ix + isz, iy + isz), 22, fill=(236, 226, 206))
            d.text((ix + isz / 2, iy + isz / 2), (a['name'][:1] or '?').upper(), font=font(True, 56), fill=dark, anchor='mm')
        # papan nama
        tx = x0 + 20 + (bw - 20) / 2
        maxw = bw - 20 - 16
        label, nf = fit_text(d, a['name'], 24, maxw - 10)
        d.rounded_rectangle((x0 + 30, y0 + 134, x0 + bw - 10, y0 + 186), 8, fill=(246, 236, 212))
        d.text((tx, y0 + 153), label, font=nf, fill=(40, 22, 10), anchor='mm')
        if a['version']:
            d.text((tx, y0 + 174), 'v' + a['version'].lstrip('vV'), font=font(False, 17), fill=(110, 80, 40), anchor='mm')

    # rak kayu di bawah tiap baris
    for ty in row_tops[:2 if len(shown) > per_row else 1]:
        by = ty + bh + 8
        d.rectangle((40, by, W - 40, by + 26), fill=(110, 66, 30))
        d.rectangle((40, by, W - 40, by + 5), fill=(160, 104, 52))
        d.rectangle((40, by + 26, W - 40, by + 34), fill=(24, 13, 6))
    # footer
    d.text((W / 2, 604), 'Premium Modded Applications Database  •  %d aplikasi' % len(apps),
           font=font(False, 22), fill=(214, 178, 110), anchor='mm')
    return img

with open(os.path.join(ROOT, 'share', '_data.json'), encoding='utf8') as f:
    apps = json.load(f)
for a in apps:
    print('card:', a['slug'])
    draw_card(a).save(os.path.join(OUT, a['slug'] + '.png'), optimize=True)
print('Selesai:', len(apps), 'gambar card')

draw_home(apps).save(os.path.join(OUT, 'home.png'), optimize=True)
print('card: home')
