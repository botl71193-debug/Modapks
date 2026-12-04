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

with open(os.path.join(ROOT, 'share', '_data.json'), encoding='utf8') as f:
    apps = json.load(f)
for a in apps:
    print('card:', a['slug'])
    draw_card(a).save(os.path.join(OUT, a['slug'] + '.png'), optimize=True)
print('Selesai:', len(apps), 'gambar card')
