#!/usr/bin/env python3
"""تعديل صور ملف المعلم (نموذج الإجابة) بطلب المعلم — 30 نوفمبر 2026:
  1) الدرجة الكلية 54 بدل 52: في شارة «الدرجة الكلية: 52 درجة» أعلى الصفحة الأولى من كل نموذج (m<n>-1.webp)،
     وفي مربع «52 درجة لكل نموذج» في الغلاف (cover.webp). يُستبدل الرقم فقط بنفس الخط (Cairo) واللون والحجم.
  2) حذف عبارة «مطابقة 100% لهيكل وتوزيع درجات الاختبار الرسمي لوزارة التربية» من الغلاف.
  3) شعار Physics Tube: أيقونة التطبيق مكان أيقونة الغلاف، وكلمة «Physics Tube» مكان العبارة المحذوفة.

الصور الأصلية تُقرأ من git (ORIG_REV) فيمكن إعادة التشغيل دون أن يتراكم التعديل:
    python3 tools/mock-brand-edit.py
ثم أعد بناء ملفات PDF: python3 tools/mock-questions-pdf.py
"""
import base64, importlib.util, io, pathlib, subprocess, tarfile, tempfile

import cv2
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
ORIG_REV = '0fcba29'          # آخر نسخة فيها صور المعلم الأصلية
GRADES = ('mock11', 'mock12')
RED = '#E0452B'               # لون مربع «Tube» في أيقونة التطبيق

spec = importlib.util.spec_from_file_location('mqp', ROOT / 'tools' / 'mock-questions-pdf.py')
mqp = importlib.util.module_from_spec(spec); spec.loader.exec_module(mqp)


def orig(path):
    data = subprocess.run(['git', 'show', f'{ORIG_REV}:{path}'], cwd=ROOT, check=True, capture_output=True).stdout
    return np.array(Image.open(io.BytesIO(data)).convert('RGB')).astype(np.float32)


class Renderer:
    """يرسم نصاً أو عنصراً بخلفية شفافة ويعيده مصفوفة RGBA."""
    def __init__(self, p):
        self.b = p.chromium.launch()
        self.pg = self.b.new_page(viewport={'width': 1400, 'height': 400})
        self.css = mqp.font_css() + mqp.tinos_css()

    def html(self, inner, w=1200, h=300):
        self.pg.set_content(f"""<!doctype html><html><head><meta charset="utf-8"><style>{self.css}
html,body{{margin:0;background:transparent}} #c{{position:absolute;left:0;top:0;width:{w}px;height:{h}px}}</style></head>
<body><div id="c">{inner}</div></body></html>""", wait_until='networkidle')
        self.pg.evaluate('document.fonts.ready')
        self.pg.evaluate('Promise.all([...document.images].map(i => i.decode()))')
        png = self.pg.locator('#c').screenshot(omit_background=True)
        return np.array(Image.open(io.BytesIO(png)).convert('RGBA')).astype(np.float32)

    def digits(self, text, size, weight, color):
        return self.html(f'<span style="position:absolute;left:10px;top:10px;font:{weight} {size}px/1.2 Cairo;color:{color};direction:ltr;white-space:nowrap">{text}</span>', 220, 120)


def tight(a, *more):
    """أصغر مستطيل يجمع النص في كل الرسومات (نفس القص للجميع حتى يبقى الموضع واحداً)."""
    m = np.zeros(a.shape[:2], bool)
    for x in (a,) + more: m |= x[..., 3] > 8
    ys, xs = np.where(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def lum(img):
    return img[..., 0] * .299 + img[..., 1] * .587 + img[..., 2] * .114


def erase(img, x0, y0, x1, y1):
    """يمسح المستطيل بخلفيته: كل عمود يُملأ بتدرّج بين الصف فوقه والصف تحته (الخلفية تدرّج ناعم)."""
    top, bot = img[y0 - 1, x0:x1], img[y1, x0:x1]
    t = np.linspace(0, 1, y1 - y0 + 2)[1:-1][:, None, None]
    img[y0:y1, x0:x1] = top[None] * (1 - t) + bot[None] * t


def paste(img, rgba, x, y):
    h, w = rgba.shape[:2]
    a = rgba[..., 3:4] / 255
    img[y:y + h, x:x + w] = img[y:y + h, x:x + w] * (1 - a) + rgba[..., :3] * a


def find(img, tpl, region):
    """يجد موضع الرقم «52» في المنطقة بمطابقة الشكل."""
    x0, y0, x1, y1 = region
    res = cv2.matchTemplate(lum(img[y0:y1, x0:x1]).astype(np.float32), tpl.astype(np.float32), cv2.TM_CCOEFF_NORMED)
    _, score, _, (x, y) = cv2.minMaxLoc(res)
    return x + x0, y + y0, score


def swap_number(R, img, region, sizes, weights, old='52', new='54', min_score=.8):
    """يستبدل «52» بـ«54»: يجرّب أحجام الخط وسماكته ويختار الأنسب، ثم يمسح القديم ويرسم الجديد بنفس اللون."""
    best = None
    for s in sizes:
        for w in weights:
            a, b = R.digits(old, s, w, '#fff'), R.digits(new, s, w, '#fff')
            cx0, cy0, cx1, cy1 = tight(a, b)
            tpl = a[cy0:cy1, cx0:cx1, 3]
            x, y, sc = find(img, tpl, region)
            if not best or sc > best[0]: best = (sc, s, w, x, y, (cx0, cy0, cx1, cy1))
    sc, s, w, x, y, (cx0, cy0, cx1, cy1) = best
    assert sc >= min_score, f'number not found (score {sc:.2f})'
    a = R.digits(old, s, w, '#fff')[cy0:cy1, cx0:cx1, 3] > 170
    col = np.median(img[y:y + a.shape[0], x:x + a.shape[1]][a], axis=0)       # لون الرقم الأصلي
    hexc = '#%02x%02x%02x' % tuple(int(v) for v in col)
    newr = R.digits(new, s, w, hexc)[cy0:cy1, cx0:cx1]
    h, wd = newr.shape[:2]
    erase(img, x - 2, y - 3, x + wd + 2, y + h + 3)
    paste(img, newr, x, y)
    return dict(score=round(float(sc), 3), size=s, weight=w, at=(x, y), color=hexc)


def ink_box(img, region, thr):
    """حدود ما يختلف عن الخلفية داخل منطقة (للعبارة وللأيقونة)."""
    x0, y0, x1, y1 = region
    L = lum(img[y0:y1, x0:x1])
    bg = np.median(L, axis=1, keepdims=True)                    # خلفية كل صف
    ys, xs = np.where(np.abs(L - bg) > thr)
    return xs.min() + x0, ys.min() + y0, xs.max() + 1 + x0, ys.max() + 1 + y0


def erase_phrase(img, region):
    """العبارة سطر بحروف زرقاء فاتحة تحت العنوان الأبيض: تُحدَّد صفوفها تحت آخر صف من العنوان،
    ثم يُمسح شريطها كاملاً بتدرّج الخلفية (فلا يبقى أثر خفيف للحروف) دون لمس العنوان."""
    x0, y0, x1, y1 = region
    reg = img[y0:y1, x0:x1]
    L = lum(reg)
    white = (L > 170) & (reg[..., 2] - reg[..., 0] < 40)
    blue = (L > 90) & (reg[..., 2] - reg[..., 0] > 35)
    title_bottom = max(y for y in range(reg.shape[0]) if white[y].any() and y < reg.shape[0] // 2)
    rows = [y for y in range(title_bottom + 4, reg.shape[0]) if blue[y].sum() > 5]
    py0, py1 = rows[0], rows[-1]
    xs = np.where(blue[py0:py1 + 1].any(axis=0))[0]
    bx0, bx1 = xs.min() + x0 - 10, xs.max() + x0 + 11
    by0, by1 = max(py0 - 4, title_bottom + 4) + y0, py1 + 6 + y0
    erase(img, bx0, by0, bx1, by1)
    return bx0, by0, bx1, by1


def main():
    icon = 'data:image/png;base64,' + base64.b64encode((ROOT / 'icons' / 'icon-512.png').read_bytes()).decode()
    with sync_playwright() as p:
        R = Renderer(p)
        for g in GRADES:
            # الصفحة الأولى من كل نموذج: شارة «الدرجة الكلية: 52 درجة»
            for m in range(1, 6):
                path = f'{g}/m{m}-1.webp'
                img = orig(path)
                info = swap_number(R, img, (0, 0, 1155, 320), range(18, 23), (700, 800))
                Image.fromarray(img.clip(0, 255).astype(np.uint8)).save(ROOT / path, 'WEBP', quality=92, method=6)
                print(path, info)
            # الغلاف
            path = f'{g}/cover.webp'
            img = orig(path)
            info = swap_number(R, img, (600, 1100, 870, 1240), range(30, 40), (700, 800))
            print(path, 'number', info)
            # حذف العبارة (بين العنوان وشارة «الأكثر تكراراً»): حروفها زرقاء فاتحة والعنوان فوقها أبيض،
            # فتُحدَّد حروفها باللون وتُملأ من الخلفية حولها (inpaint) دون لمس العنوان
            sx0, sy0, sx1, sy1 = erase_phrase(img, (60, 730, 1130, 870))
            print(path, 'phrase erased', (sx0, sy0, sx1, sy1))
            # أيقونة الغلاف ← أيقونة التطبيق
            ix0, iy0, ix1, iy1 = ink_box(img, (480, 320, 710, 500), 10)
            erase(img, ix0 - 6, iy0 - 6, ix1 + 6, iy1 + 6)
            cx, cy = (ix0 + ix1) // 2, (iy0 + iy1) // 2
            S = 150
            logo = R.html(f'<img src="{icon}" style="position:absolute;left:20px;top:20px;width:{S}px;height:{S}px;border-radius:34px;'
                          f'box-shadow:0 0 0 3px rgba(255,255,255,.22),0 10px 26px rgba(0,0,0,.35)">', S + 40, S + 50)
            paste(img, logo, cx - S // 2 - 20, cy - S // 2 - 20)
            print(path, 'logo at', (cx, cy), 'old icon', (ix0, iy0, ix1, iy1))
            # كلمة Physics Tube مكان العبارة المحذوفة
            mark = R.html(f'<div style="position:absolute;left:0;top:0;width:900px;height:110px;display:flex;align-items:center;justify-content:center;gap:12px;direction:ltr">'
                          f'<span style="font:700 50px/1 Tinos;color:#fff;letter-spacing:.5px">Physics</span>'
                          f'<span style="font:700 50px/1 Tinos;color:#fff;background:{RED};padding:6px 14px 9px;border-radius:9px">Tube</span></div>', 900, 110)
            my = (sy0 + sy1) // 2
            paste(img, mark, 1191 // 2 - 450, my - 55)
            Image.fromarray(img.clip(0, 255).astype(np.uint8)).save(ROOT / path, 'WEBP', quality=92, method=6)
            print(path, 'wordmark at y', my)
        R.b.close()


if __name__ == '__main__':
    main()
