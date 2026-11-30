#!/usr/bin/env python3
"""يبني ملفَّي PDF لأسئلة «نماذج اختبارات فاينال تجريبية» بدون إجابات (الحادي عشر والثاني عشر علمي).

المصدر: نفس أسئلة التطبيق في mock-q11.js و mock-q12.js (window.MKQ) ورسوماتها في mockfig/،
وتُكتب النصوص بنفس دوال التطبيق (mkxIso و qtext و fixRoots) فيبقى ترتيب الرموز والمعادلات كما في الاختبار التفاعلي.
لا يظهر في الملف أي جواب: لا الإجابة الصحيحة للاختيار والصواب، ولا المصطلحات، ولا الحلول، ولا صور الرسوم البيانية (تظهر محاور فارغة للرسم).

ترتيب الصفحات (طلب المعلم): غلاف، ثم كل نموذج في 7 صفحات بالضبط:
  1) السؤال الأول (أ)   2) السؤال الأول (ب)   3) السؤال الثاني (أ و ب)   4–7) السؤال الثالث، الرابع، الخامس، السادس (كل سؤال صفحة).
كل صفحة بارتفاع ثابت، وأماكن الكتابة تتمدد لتملأها؛ وإن زاد سؤال عن صفحته يُصغَّر خطه قليلاً حتى يتسع (fit()).

التشغيل من جذر المستودع (بعد أي تعديل على mock-q11.js أو mock-q12.js):
    python3 tools/mock-questions-pdf.py
الناتج: mockpdf/questions-g11.pdf و mockpdf/questions-g12.pdf (النماذج الخمسة مع الغلاف)،
وملف لكل نموذج وحده mockpdf/questions-g11-m1.pdf … questions-g12-m5.pdf (7 صفحات، لزر «الأسئلة PDF» في بطاقة النموذج).
"""
import base64, functools, http.server, pathlib, subprocess, sys, tarfile, tempfile, threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'mockpdf'
FONT_PKG = '@fontsource/ibm-plex-sans-arabic'   # نفس خط التطبيق (IBM Plex Sans Arabic)
PAGES_PER_MODEL = 7


def font_css():
    tmp = pathlib.Path(tempfile.gettempdir()) / 'pt-fonts'
    files = tmp / 'package' / 'files'
    if not files.exists():
        tmp.mkdir(exist_ok=True)
        subprocess.run(['npm', 'pack', FONT_PKG, '--silent'], cwd=tmp, check=True, stdout=subprocess.DEVNULL)
        tgz = next(tmp.glob('*.tgz'))
        with tarfile.open(tgz) as t:
            t.extractall(tmp, **({'filter': 'data'} if hasattr(tarfile, 'data_filter') else {}))
    css = []
    for w in (400, 500, 700):
        for sub, rng in (('arabic', 'U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E'), ('latin', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD')):
            data = base64.b64encode((files / f'ibm-plex-sans-arabic-{sub}-{w}-normal.woff2').read_bytes()).decode()
            css.append(f"@font-face{{font-family:'Plex';font-weight:{w};src:url(data:font/woff2;base64,{data}) format('woff2');unicode-range:{rng};}}")
    return '\n'.join(css)


def app_math_css():
    # قواعد شكل الجذر والكسر والحرف السفلي كما في index.html
    keep = ('.rt', '.fr', 'code sub')
    return '\n'.join(l for l in (ROOT / 'index.html').read_text(encoding='utf-8').splitlines() if l.startswith(keep))


# يُنفَّذ داخل صفحة التطبيق: يستعمل MKQ و MK_DATA و MKG_GR و mkxIso و qtext و esc و fixRoots كما هي
BUILD_JS = r"""
(g) => {
  const D = MK_DATA[g], Q = MKQ[g], ORD = MK_ORD, EORD = MKX_ORD, L = ['أ', 'ب', 'ج', 'د'], NP = %NP%;
  const T = t => qtext(mkxIso(t));
  const fig = (n, cls = '') => n ? `<img class="fig ${cls}" src="mockfig/${n}.webp" alt="">` : '';
  const ans = (n, w = 1) => `<div class="ans" style="--n:${n};--w:${w}"></div>`;          // مكان كتابة بسطور منقّطة يتمدد ليملأ الصفحة
  const sub = s => esc(s).replace(/_([A-Za-z0-9]+)/g, '<tspan baseline-shift="sub" font-size="72%">$1</tspan>');
  const axes = (y, x) => `<svg class="axes" viewBox="0 0 220 170" aria-hidden="true">
      <path d="M34 150V18M34 150H204" stroke="#111827" stroke-width="2" fill="none"/>
      <path d="M34 10l-5 10h10zM212 150l-10-5v10z" fill="#111827"/>
      <text x="40" y="16" font-size="15" direction="ltr" text-anchor="start">${sub(y)}</text>
      <text x="206" y="168" font-size="15" direction="ltr" text-anchor="end">${sub(x)}</text>
      <text x="22" y="164" font-size="13">0</text></svg>`;
  const head = (t, d) => `<div class="qh"><b>${t}</b><span>${d}</span></div>`;

  const part = p => {
    if (p[0] === 'qa') return `<div class="it e" style="--g:2"><p><span class="lab">${esc(p[1])}</span> ${T(p[2])}</p>${ans(2)}</div>`;
    if (p[0] === 'what') return `<div class="it e" style="--g:2"><p><span class="lab">${esc(p[1])}</span> ${T(p[2])}</p>
      <div class="wl"><span>الحدث:</span>${ans(1, 0)}</div><div class="wl grow"><span>التفسير:</span>${ans(1)}</div></div>`;
    if (p[0] === 'cmp') return `<div class="it e" style="--g:.6"><p><span class="lab">${esc(p[1])}</span> قارن حسب الجدول التالي:</p>
      <table class="cmp"><tr><th>وجه المقارنة</th><th>${T(p[3][0][0])}</th><th>${T(p[3][1][0])}</th></tr>
      <tr><td>${T(p[2])}</td><td></td><td></td></tr></table></div>`;
    if (p[0] === 'gr') { const G = (typeof MKG_GR === 'object' && MKG_GR[p[3]]) || ['y', 'x'];
      return `<div class="gr"><p><span class="lab">${esc(p[1])}</span> ارسم العلاقة البيانية بين: <b>${T(p[2])}</b></p>${axes(G[0], G[1])}</div>`; }
    if (p[0] === 'prob') return `<div class="it e prob" style="--g:4"><p><span class="lab">${esc(p[1])}</span> ${T(p[2])}</p>
      <div class="pb"><div class="steps">${p[4].map((s, i) => `<div class="step"><p><b>${i + 1})</b> ${T(s[0])}</p>${ans(2)}</div>`).join('')}</div>${fig(p[3], 'pf')}</div></div>`;
    return '';
  };
  // الرسوم البيانية المتتالية تُجمع في صف واحد
  const parts = ps => { let h = '', grs = [];
    const flush = () => { if (grs.length) { h += `<div class="grs">${grs.join('')}</div>`; grs = []; } };
    ps.forEach(p => { if (p[0] === 'gr') grs.push(part(p)); else { flush(); h += part(p); } }); flush(); return h; };

  const model = (M, i) => {
    const run = n => `<div class="run"><span>النموذج المتوقع ${ORD[i]} · ${esc(D.name)}</span><span>صفحة ${n} من ${NP}</span></div>`;
    const page = (n, inner) => `<section class="pg" style="--mc:${MK_C[i]}">${n > 1 ? run(n) : ''}${inner}</section>`;
    const mcq = M.mcq.map((q, k) => `<div class="it o"><p><span class="n">${k + 1}</span>${T(q[0])}</p>${fig(q[3])}
        <div class="opts">${q[1].map((o, j) => `<span><i class="box"></i>${L[j]}) ${T(o)}</span>`).join('')}</div></div>`).join('');
    const tf = M.tf.map((q, k) => `<div class="it o row"><span class="pr">(&emsp;&ensp;)</span><div><p><span class="n">${k + 1}</span>${T(q[0])}</p>${fig(q[2])}</div></div>`).join('');
    const terms = M.terms.map((q, k) => `<div class="it o"><p><span class="n">${k + 1}</span>${T(q[0])} <span class="br">(<span class="gap"></span>)</span></p></div>`).join('');
    const fill = M.fill.map((q, k) => `<div class="it o"><p><span class="n">${k + 1}</span>${T(q[0]).replace('……', '<span class="gap"></span>')}</p></div>`).join('');
    const ess = (E, qi) => head(`السؤال ${EORD[qi]}: <small>${esc(E.t)}</small>`, '10 درجات') + parts(E.p);
    return [
      page(1, `<header class="mh"><div><small>${esc(D.name)} · الفصل الدراسي الأول</small><h2>النموذج المتوقع ${ORD[i]}</h2><p>${esc(D.models[i])}</p></div>
        <div class="mm"><span>الدرجة: <b>54</b> · الزمن: <b>ساعتان وربع</b></span><span dir="ltr">${esc(D.consts)}</span><span>صفحة 1 من ${NP}</span></div></header>
        <div class="who"><span>اسم الطالب: <i></i></span><span>الصف: <i></i></span><span>الدرجة: <i></i> / 54</span></div>
        <div class="grp"><b>المجموعة الأولى: الأسئلة الموضوعية (إجبارية)</b><span>22 درجة</span></div>
        ${head('السؤال الأول (أ): ضع علامة (✓) في المربع الواقع أمام أنسب إجابة:', '5 درجات')}${mcq}`),
      page(2, `${head('السؤال الأول (ب): ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام غير الصحيحة:', '6 درجات')}${tf}`),
      page(3, `${head('السؤال الثاني (أ): اكتب الاسم أو المصطلح العلمي الدال على كل عبارة:', '5 درجات')}${terms}
        ${head('السؤال الثاني (ب): أكمل العبارات التالية بما يناسبها علمياً:', '6 درجات')}${fill}`),
      ...M.ess.map((E, qi) => page(4 + qi, (qi ? '' : '<div class="grp"><b>المجموعة الثانية: الأسئلة المقالية (أجب عن ثلاثة أسئلة فقط من الأربعة)</b><span>30 درجة</span></div>')
        + ess(E, qi) + (qi === M.ess.length - 1 ? `<p class="end">انتهت أسئلة النموذج ${ORD[i]} · نموذج الإجابة وتصحيح إجاباتك في تطبيق Physics Tube</p>` : ''))),
    ].join('');
  };

  const cover = `<section class="cover">
    <img class="logo" src="icons/icon-192.png" alt="">
    <p class="brand">Physics Tube · فيزياء تيوب</p>
    <span class="base">${esc(D.base)}</span>
    <h1>نماذج اختبارات فاينال تجريبية</h1>
    <p class="g">مادة الفيزياء · ${esc(D.name)} · الفصل الدراسي الأول</p>
    <p class="noans">الأسئلة فقط · بدون إجابات</p>
    <div class="stats"><span><b>5</b>نماذج</span><span><b>54</b>الدرجة</span><span><b>2:15</b>الزمن</span><span dir="ltr"><b style="font-size:13pt">${esc(D.consts)}</b><bdi dir="rtl">الثوابت</bdi></span></div>
    <ol class="toc">${D.models.map((t, i) => `<li style="--mc:${MK_C[i]}"><b>النموذج ${ORD[i]}</b><span>${esc(t)}</span><small>${NP} صفحات</small></li>`).join('')}</ol>
    <div class="units"><b>الوحدات المشمولة</b><div>${D.units.map(u => `<span>${esc(u)}</span>`).join('')}</div></div>
    <p class="how">📝 كل نموذج ${NP} صفحات: السؤال الأول (أ) ثم (ب)، ثم السؤال الثاني، ثم الأسئلة المقالية من الثالث إلى السادس (كل سؤال في صفحة). المجموعة الأولى (الموضوعية) إجبارية من 22 درجة، والمجموعة الثانية (المقالية) أجب فيها عن ثلاثة أسئلة من أربعة، 10 درجات لكل سؤال.<br>
      ✅ بعد الحل: افتح النموذج نفسه في تطبيق Physics Tube لترى نموذج الإجابة، أو حلّه هناك ليصحّحه لك التطبيق.</p>
    <p class="site" dir="ltr">physics-tube.com</p>
  </section>`;
  // نفس معالجة التطبيق للمعادلات: v_x و m₁ حرف سفلي، و √ جذر بخط، و ÷ كسر (fixRoots في index.html)
  const box = document.createElement('div');
  box.innerHTML = cover + Q.map(model).join('');
  if (typeof fixRoots === 'function') fixRoots(box);
  return box.innerHTML;
}
""".replace('%NP%', str(PAGES_PER_MODEL))

# إن زاد محتوى صفحة عن ارتفاعها يُصغَّر خطها خطوة خطوة حتى يتسع (ولا يقل عن 78%)
FIT_JS = r"""
() => [...document.querySelectorAll('.pg')].map((pg, i) => {
  let k = 1;
  while (pg.scrollHeight > pg.clientHeight + 1 && k > .78) { k = +(k - .02).toFixed(2); pg.style.setProperty('--k', k); }
  // سطور الكتابة: أكبر عدد يتسع في كل مكان بعد توزيع المساحة
  pg.querySelectorAll('.ans').forEach(a => {
    const lh = 2 * parseFloat(getComputedStyle(a).fontSize), n = Math.max(1, Math.floor((a.clientHeight + 1) / lh));
    a.innerHTML = '<div class="ln"></div>'.repeat(n);
  });
  return { i, k, over: pg.scrollHeight - pg.clientHeight };
})
"""

CSS = r"""
@page { size: A4; margin: 11mm 12mm 13mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; width: 186mm; font-family: 'Plex', 'DejaVu Sans', sans-serif; direction: rtl; color: #111827; font-size: 11.5pt; line-height: 1.7; }
p { margin: 0; }
bdi.nw { white-space: nowrap; }
.cover { height: 270mm; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4mm; padding-top: 6mm; }
.cover .logo { width: 26mm; height: 26mm; border-radius: 6mm; }
.cover .brand { font-weight: 700; color: #1D4ED8; letter-spacing: .02em; }
.cover .base { font-size: 10pt; color: #92400E; background: #FEF3C7; border-radius: 99px; padding: 1mm 4mm; }
.cover h1 { font-size: 27pt; margin: 2mm 0 0; line-height: 1.3; }
.cover .g { font-size: 14pt; font-weight: 500; color: #374151; }
.cover .noans { font-size: 13pt; font-weight: 700; color: #B91C1C; border: 1.5px solid #FCA5A5; background: #FEF2F2; border-radius: 3mm; padding: 1mm 6mm; }
.cover .stats { display: flex; gap: 4mm; margin-top: 2mm; }
.cover .stats span { display: grid; min-width: 28mm; padding: 2mm 4mm; border: 1px solid #E5E7EB; border-radius: 3mm; font-size: 9.5pt; color: #6B7280; }
.cover .stats b { font-size: 17pt; color: #111827; line-height: 1.4; }
.cover .toc { list-style: none; padding: 0; margin: 3mm 0 0; width: 138mm; display: grid; gap: 2mm; }
.cover .toc li { display: flex; gap: 4mm; align-items: center; padding: 2mm 4mm; border: 1px solid #E5E7EB; border-right: 5px solid var(--mc); border-radius: 2.5mm; text-align: right; }
.cover .toc b { min-width: 30mm; } .cover .toc span { flex: 1; color: #374151; } .cover .toc small { color: #6B7280; font-size: 9pt; }
.cover .units { width: 150mm; }
.cover .units div { display: flex; flex-wrap: wrap; justify-content: center; gap: 2mm; margin-top: 1.5mm; }
.cover .units span { padding: .5mm 3.5mm; background: #EFF6FF; color: #1E3A8A; border-radius: 99px; font-size: 10pt; }
.cover .how { width: 165mm; font-size: 10pt; color: #374151; text-align: right; background: #F9FAFB; border-radius: 3mm; padding: 3mm 5mm; }
.cover .site { margin-top: auto; font-weight: 700; color: #1D4ED8; font-size: 13pt; }

/* كل صفحة: ارتفاع ثابت، والمحتوى عمود مرن يوزّع المساحة الزائدة على أماكن الكتابة */
.pg { break-before: page; height: 270mm; overflow: hidden; display: flex; flex-direction: column; font-size: calc(11.5pt * var(--k, 1)); }
.run { flex: none; display: flex; justify-content: space-between; padding-bottom: .4em; margin-bottom: .2em; border-bottom: 1px solid #E5E7EB; font-size: .78em; color: #6B7280; }
.mh { flex: none; display: flex; justify-content: space-between; align-items: flex-end; gap: 4mm; padding: .6em 1.2em .6em 1em; border-right: 6px solid var(--mc); background: #F8FAFC; border-radius: 2.5mm; }
.mh small { color: #6B7280; font-size: .82em; }
.mh h2 { margin: 0; font-size: 1.5em; line-height: 1.35; }
.mh p { font-size: .92em; color: #374151; }
.mh .mm { display: grid; gap: .1em; font-size: .82em; color: #374151; text-align: left; white-space: nowrap; }
.who { flex: none; display: flex; gap: 6mm; margin: .7em 0 .2em; font-size: .87em; color: #374151; }
.who i { display: inline-block; width: 38mm; border-bottom: 1px dotted #6B7280; }
.who span:last-child i { width: 14mm; }
.grp { flex: none; display: flex; justify-content: space-between; gap: 3mm; margin: .7em 0 .3em; padding: .35em 1em; background: #111827; color: #fff; border-radius: 2mm; font-size: .96em; }
.qh { flex: none; display: flex; justify-content: space-between; gap: 3mm; margin: .8em 0 .2em; padding-bottom: .25em; border-bottom: 2px solid var(--mc); }
.qh b { font-size: 1em; } .qh b small { font-weight: 500; color: #6B7280; font-size: .82em; }
.qh span { flex: none; font-size: .82em; font-weight: 700; color: #374151; }
.run + .qh, .run + .grp { margin-top: .4em; }
.it { padding: .45em 0 .5em; border-bottom: 1px solid #F1F5F9; display: flex; flex-direction: column; }
.it.o { flex: 1 1 auto; }                        /* الأسئلة الموضوعية: مسافات متساوية تملأ الصفحة (مكان للحل) */
.it.e { flex: var(--g, 1) 1 auto; }
.it.row { flex-direction: row; gap: 2mm; align-items: flex-start; }
.it.row > div { flex: 1; }
.n { display: inline-grid; place-items: center; width: 1.55em; height: 1.55em; margin-left: .5em; border-radius: 50%; background: #F1F5F9; font-size: .8em; font-weight: 700; vertical-align: .1em; }
.pr { flex: none; font-weight: 700; padding-top: .05em; }
.opts { display: grid; grid-template-columns: repeat(4, 1fr); gap: .25em 3mm; margin: .35em 2em 0 0; }
.opts span { display: flex; align-items: center; gap: .4em; }
.box { flex: none; width: 1em; height: 1em; border: 1.4px solid #374151; border-radius: .2em; }
.gap { display: inline-block; min-width: 34mm; border-bottom: 1.3px dotted #374151; margin: 0 1mm; vertical-align: -.25em; }
.br { white-space: nowrap; margin-right: 1mm; }
.br .gap { min-width: 40mm; }
.fig { display: block; max-width: 62mm; max-height: 9.5em; margin: .35em auto 0; }
.lab { font-weight: 700; color: #1F2937; margin-left: .25em; }
/* مكان الكتابة يتمدد حسب --w، ثم تُرسم فيه سطور منقّطة كل 2em تملؤه (lines() في FIT_JS) */
.ans { flex: var(--w, 1) 1 0; min-height: calc(2em * var(--n, 1)); margin-top: .1em; overflow: hidden; }
.ans .ln { height: 2em; border-bottom: 1.1px dotted #9CA3AF; }
.wl { display: flex; align-items: flex-end; gap: .5em; } .wl.grow { flex: 1 1 auto; align-items: stretch; }
.wl > span { flex: none; font-weight: 700; font-size: .87em; padding-top: .9em; } .wl .ans { flex: 1; }
.cmp { width: 100%; border-collapse: collapse; margin-top: .4em; font-size: .92em; }
.cmp th, .cmp td { border: 1px solid #9CA3AF; padding: .35em .6em; text-align: center; vertical-align: middle; }
.cmp th { background: #F3F4F6; }
.cmp td { height: 3.4em; } .it.e .cmp { flex: 1 1 auto; } .cmp td:first-child { width: 34%; font-weight: 500; }
.grs { flex: none; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; padding: .5em 0; border-bottom: 1px solid #F1F5F9; }
.gr p { font-size: .87em; line-height: 1.55; min-height: 3.2em; }
.axes { display: block; width: 100%; max-height: 13em; height: auto; margin-top: .2em; font-family: 'Plex', sans-serif; }
.axes text { fill: #111827; font-weight: 700; }
.pb { flex: 1 1 auto; display: flex; gap: 4mm; align-items: stretch; }
.steps { flex: 1; display: flex; flex-direction: column; }
.step { flex: 1 1 auto; display: flex; flex-direction: column; margin-top: .35em; }
.step p { font-weight: 500; }
.pf { flex: none; align-self: flex-start; max-width: 56mm; max-height: 10em; margin: .4em 0 0; }
.end { flex: none; margin-top: .6em; text-align: center; font-size: .8em; color: #6B7280; }
"""

FOOT = """<div style="width:100%;font-size:8px;color:#6b7280;text-align:center;font-family:sans-serif">
physics-tube.com &nbsp;·&nbsp; <span class="pageNumber"></span> / <span class="totalPages"></span></div>"""


def main():
    OUT.mkdir(exist_ok=True)
    fonts = font_css() + app_math_css()
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = functools.partial(Quiet, directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_address[1]}/'
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(service_workers='block')
        app = ctx.new_page()
        app.goto(base + 'index.html', wait_until='domcontentloaded')
        app.wait_for_function("window.MKQ && MKQ.g11 && MKQ.g12 && typeof mkxIso === 'function' && typeof qtext === 'function' && typeof MKG_GR === 'object'")
        for g in ('g11', 'g12'):
            body = app.evaluate(BUILD_JS, g)
            name = app.evaluate("g => MK_DATA[g].name", g)
            models = app.evaluate("g => MKQ[g].length", g)
            html = f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><base href="{base}">
<title>أسئلة نماذج اختبارات فاينال تجريبية - {name}</title><style>{fonts}{CSS}</style></head><body>{body}</body></html>"""
            pg = ctx.new_page()
            pg.emulate_media(media='print')
            pg.set_viewport_size({'width': 794, 'height': 1123})   # عرض A4 تقريباً، ليكون القياس كالطباعة
            pg.set_content(html, wait_until='networkidle')
            pg.evaluate('document.fonts.ready')
            fit = pg.evaluate(FIT_JS)
            shrunk = [f for f in fit if f['k'] < 1]
            bad = [f for f in fit if f['over'] > 1]
            out = OUT / f'questions-{g}.pdf'
            pg.pdf(path=str(out), format='A4', print_background=True, prefer_css_page_size=True,
                   display_header_footer=True, header_template='<span></span>', footer_template=FOOT)
            if '--keep-html' in sys.argv:
                pg.evaluate("() => document.querySelectorAll('.pg').forEach(p => p.dataset.k = getComputedStyle(p).getPropertyValue('--k'))")
                (OUT / f'questions-{g}.html').write_text(pg.content(), encoding='utf-8')
            want = 1 + models * PAGES_PER_MODEL
            print(out.relative_to(ROOT), f'{out.stat().st_size / 1024:.0f} KB', f'pages={len(fit) + 1} (want {want})',
                  'shrunk:', [(f['i'] // PAGES_PER_MODEL + 1, f['i'] % PAGES_PER_MODEL + 1, f['k']) for f in shrunk],
                  'STILL OVERFLOWING:' if bad else '', bad if bad else '')
            # ملف لكل نموذج (زر «الأسئلة PDF» بجانب «نموذج الإجابة» في بطاقة النموذج):
            # نفس الصفحات بعد ضبطها، بلا غلاف، وترقيم الصفحات من 1 إلى 7
            for m in range(1, models + 1):
                pg.evaluate("""([m, NP]) => {
                  document.querySelector('.cover').style.display = 'none';
                  document.querySelectorAll('.pg').forEach((p, i) => p.style.display = Math.floor(i / NP) + 1 === m ? '' : 'none');
                }""", [m, PAGES_PER_MODEL])
                one = OUT / f'questions-{g}-m{m}.pdf'
                pg.pdf(path=str(one), format='A4', print_background=True, prefer_css_page_size=True,
                       display_header_footer=True, header_template='<span></span>', footer_template=FOOT)
                print('  ', one.relative_to(ROOT), f'{one.stat().st_size / 1024:.0f} KB')
            pg.evaluate("() => { document.querySelector('.cover').style.display = ''; document.querySelectorAll('.pg').forEach(p => p.style.display = ''); }")
            pg.close()
        b.close()
    srv.shutdown()


if __name__ == '__main__':
    main()
