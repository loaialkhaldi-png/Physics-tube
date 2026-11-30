#!/usr/bin/env python3
"""يبني ملفَّي PDF لأسئلة «نماذج اختبارات فاينال تجريبية» بدون إجابات (الحادي عشر والثاني عشر علمي).

المصدر: نفس أسئلة التطبيق في mock-q11.js و mock-q12.js (window.MKQ) ورسوماتها في mockfig/،
وتُكتب النصوص بنفس دوال التطبيق (mkxIso و qtext و fixRoots) فيبقى ترتيب الرموز والمعادلات كما في الاختبار التفاعلي.
لا يظهر في الملف أي جواب: لا الإجابة الصحيحة للاختيار والصواب، ولا المصطلحات، ولا الحلول، ولا صور الرسوم البيانية (تظهر محاور فارغة للرسم).

ترتيب الصفحات (طلب المعلم): غلاف، ثم كل نموذج في 7 صفحات بالضبط:
  1) السؤال الأول (أ)   2) السؤال الأول (ب)   3) السؤال الثاني (أ و ب)   4–7) السؤال الثالث، الرابع، الخامس، السادس (كل سؤال صفحة).
كل صفحة بارتفاع ثابت، وأماكن الكتابة تتمدد لتملأها؛ وإن زاد سؤال عن صفحته يُصغَّر خطه قليلاً حتى يتسع (fit()).
التصميم والخط (Cairo) بنفس شكل صفحات «نموذج الإجابة» في mock11/ و mock12/ (طلب المعلم).

التشغيل من جذر المستودع (بعد أي تعديل على mock-q11.js أو mock-q12.js):
    python3 tools/mock-questions-pdf.py
الناتج: mockpdf/questions-g11.pdf و mockpdf/questions-g12.pdf (النماذج الخمسة مع الغلاف)،
وملفا «الأسئلة مع الإجابات» mockpdf/answers-g11.pdf و answers-g12.pdf (صفحات نموذج الإجابة كما هي) وملف لكل نموذج answers-<صف>-m<نموذج>.pdf،
وملف لكل نموذج وحده mockpdf/questions-g11-m1.pdf … questions-g12-m5.pdf (7 صفحات، لزر «الأسئلة PDF» في بطاقة النموذج).
"""
import base64, functools, http.server, pathlib, subprocess, sys, tarfile, tempfile, threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'mockpdf'
FONT_PKG = '@fontsource/cairo'   # نفس خط «نموذج الإجابة» (Cairo من Google Fonts)
PAGES_PER_MODEL = 7


def font_css():
    tmp = pathlib.Path(tempfile.gettempdir()) / 'pt-fonts-cairo'
    files = tmp / 'package' / 'files'
    if not files.exists():
        tmp.mkdir(exist_ok=True)
        subprocess.run(['npm', 'pack', FONT_PKG, '--silent'], cwd=tmp, check=True, stdout=subprocess.DEVNULL)
        tgz = next(tmp.glob('*.tgz'))
        with tarfile.open(tgz) as t:
            t.extractall(tmp, **({'filter': 'data'} if hasattr(tarfile, 'data_filter') else {}))
    css = []
    for w in (400, 500, 600, 700, 800):
        for sub, rng in (('arabic', 'U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E'), ('latin', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD')):
            data = base64.b64encode((files / f'cairo-{sub}-{w}-normal.woff2').read_bytes()).decode()
            css.append(f"@font-face{{font-family:'Cairo';font-weight:{w};src:url(data:font/woff2;base64,{data}) format('woff2');unicode-range:{rng};}}")
    return '\n'.join(css)


def tinos_css():
    # خط كلمة «Physics Tube» في الشعار (Tinos من Google Fonts، بشكل خط أيقونة التطبيق)
    tmp = pathlib.Path(tempfile.gettempdir()) / 'pt-fonts-tinos'
    files = tmp / 'package' / 'files'
    if not files.exists():
        tmp.mkdir(exist_ok=True)
        subprocess.run(['npm', 'pack', '@fontsource/tinos', '--silent'], cwd=tmp, check=True, stdout=subprocess.DEVNULL)
        with tarfile.open(next(tmp.glob('*.tgz'))) as t:
            t.extractall(tmp, **({'filter': 'data'} if hasattr(tarfile, 'data_filter') else {}))
    data = base64.b64encode((files / 'tinos-latin-700-normal.woff2').read_bytes()).decode()
    return f"@font-face{{font-family:'Tinos';font-weight:700;src:url(data:font/woff2;base64,{data}) format('woff2');}}"


def app_math_css():
    # قواعد شكل الجذر والكسر والحرف السفلي كما في index.html
    keep = ('.rt', '.fr', 'code sub')
    return '\n'.join(l for l in (ROOT / 'index.html').read_text(encoding='utf-8').splitlines() if l.startswith(keep))


# يُنفَّذ داخل صفحة التطبيق: يستعمل MKQ و MK_DATA و MKG_GR و mkxIso و qtext و esc و fixRoots كما هي
# التصميم على شكل «نموذج الإجابة» (صفحات mock11/ و mock12/): رأس داكن، أشرطة المجموعات، بطاقات الأسئلة، خيارات في مربعات 2×2، جداول، خط Cairo
BUILD_JS = r"""
(g) => {
  const D = MK_DATA[g], Q = MKQ[g], ORD = MK_ORD, EORD = MKX_ORD, NP = %NP%;
  const T = t => qtext(mkxIso(t));
  const fig = (n, cls = '') => n ? `<div class="fbox ${cls}"><img src="mockfig/${n}.webp" alt=""></div>` : '';
  const ans = (n, w = 1) => `<div class="ans" style="--n:${n};--w:${w}"></div>`;          // مكان كتابة بسطور منقّطة يتمدد ليملأ الصفحة
  const tag = t => `<span class="tag">${t}</span>`;
  const sub = s => esc(s).replace(/_([A-Za-z0-9]+)/g, '<tspan baseline-shift="sub" font-size="72%">$1</tspan>');
  const axes = (y, x) => `<svg class="axes" viewBox="0 0 220 170" aria-hidden="true">
      <path d="M34 150V18M34 150H204" stroke="#1E293B" stroke-width="2.2" fill="none"/>
      <path d="M34 10l-5 10h10zM212 150l-10-5v10z" fill="#1E293B"/>
      <text x="42" y="16" font-size="15" direction="ltr" text-anchor="start">${sub(y)}</text>
      <text x="206" y="168" font-size="15" direction="ltr" text-anchor="end">${sub(x)}</text>
      <text x="22" y="164" font-size="13">0</text></svg>`;
  const qh = (t, d) => `<div class="qh"><b>${t}</b><span class="pill">${d}</span></div>`;
  const grp = (t, d, cls = '') => `<div class="grp ${cls}"><b>${t}</b><span>${d}</span></div>`;
  const ln = l => esc(l).replace(/^\(([^)]*)\)/, '($1)');

  const part = p => {
    if (p[0] === 'qa') return `<div class="card e" style="--g:2"><div class="ch">${ln(p[1])}: ${T(p[2])}</div>
      <div class="cb"><div class="wl grow">${tag(/علل/.test(p[1]) ? 'التعليل' : 'الإجابة')}${ans(2)}</div></div></div>`;
    if (p[0] === 'what') return `<div class="card e" style="--g:2"><div class="ch">${ln(p[1])}: ${T(p[2])}</div>
      <div class="cb"><div class="wl">${tag('الحدث')}${ans(1, 0)}</div><div class="wl grow">${tag('التفسير')}${ans(1)}</div></div></div>`;
    if (p[0] === 'cmp') return `<div class="card e" style="--g:1"><div class="ch">${ln(p[1])} وجه المقارنة: ${T(p[2])}</div>
      <div class="cb vs"><div class="col a"><b>${T(p[3][0][0])}</b><i></i></div><span class="mq">مقابل</span><div class="col b"><b>${T(p[3][1][0])}</b><i></i></div></div></div>`;
    if (p[0] === 'gr') { const G = (typeof MKG_GR === 'object' && MKG_GR[p[3]]) || ['y', 'x'];
      return `<div class="gcard">${axes(G[0], G[1])}<p><b>${ln(p[1])}</b> ارسم العلاقة البيانية بين: ${T(p[2])}</p></div>`; }
    if (p[0] === 'prob') return `<div class="card e prob" style="--g:4"><div class="ph"><p>${ln(p[1])}: ${T(p[2])}</p>${fig(p[3], 'pf')}</div>
      <div class="steps">${p[4].map((s, i) => `<div class="step"><p class="sh">${i + 1}) ${T(s[0])}</p>${ans(2)}</div>`).join('')}</div></div>`;
    return '';
  };
  // الرسوم البيانية المتتالية تُجمع في صف واحد
  const parts = ps => { let h = '', grs = [];
    const flush = () => { if (grs.length) { h += `<div class="grs n${grs.length}">${grs.join('')}</div>`; grs = []; } };
    ps.forEach(p => { if (p[0] === 'gr') grs.push(part(p)); else { flush(); h += part(p); } }); flush(); return h; };

  const model = (M, i) => {
    const run = n => `<div class="run"><span>${MK_EM[i]} النموذج المتوقع ${ORD[i]} · ${esc(D.models[i])}</span><span>${esc(D.name)} · صفحة ${n} من ${NP}</span></div>`;
    const page = (n, inner) => `<section class="pg" style="--mc:${MK_C[i]}">${n > 1 ? run(n) : ''}${inner}</section>`;
    const mcq = M.mcq.map((q, k) => `<div class="card o mcq"><div class="qm"><p class="qt"><span class="qn">${k + 1}.</span> ${T(q[0])}</p>
        <div class="opts">${q[1].map(o => `<span class="opt"><i class="box"></i><span>${T(o)}</span></span>`).join('')}</div></div>${fig(q[3])}</div>`).join('');
    const tf = M.tf.map((q, k) => `<tr><td class="n">${k + 1}</td><td>${T(q[0])}${fig(q[2], 'tfig')}</td><td class="a"><i class="abox"></i></td></tr>`).join('');
    const terms = M.terms.map((q, k) => `<tr><td class="n">${k + 1}</td><td>${T(q[0])}</td><td class="a"></td></tr>`).join('');
    const fill = M.fill.map((q, k) => `<div class="card o fl"><p><span class="fn">${k + 1}.</span> ${T(q[0]).replace('……', '<span class="gap"></span>')}</p></div>`).join('');
    const ess = (E, qi) => qh(`السؤال ${EORD[qi]}: <small>${esc(E.t)}</small>`, '10 درجات') + parts(E.p);
    return [
      page(1, `<header class="mh"><div class="mt"><h2>${MK_EM[i]} النموذج المتوقع ${ORD[i]} <small>(${esc(D.models[i])})</small></h2><span class="pill">الدرجة الكلية: 54 درجة</span></div>
        <div class="mm"><span>المادة: الفيزياء – الصف ${esc(D.name)}</span><span>الفترة الدراسية الأولى</span><span>الزمن: ساعتان وربع</span><span>حيثما لزم اعتبر: <bdi dir="ltr">${esc(D.consts).replace(/ · /g, ' ، ')}</bdi></span></div></header>
        <div class="who"><span>اسم الطالب: <i></i></span><span>الصف: <i></i></span><span>الدرجة: <i class="s"></i> / 54</span></div>
        ${grp('المجموعة الأولى: الأسئلة الموضوعية (إجبارية)', '22 درجة')}
        ${qh('السؤال الأول (أ): ضع علامة (✓) في المربع الواقع أمام أنسب إجابة:', '5 درجات')}${mcq}`),
      page(2, `${qh('السؤال الأول (ب): ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام غير الصحيحة:', '6 درجات')}
        <table class="tb tf"><thead><tr><th class="n">#</th><th>العبارة</th><th class="a">الإجابة</th></tr></thead><tbody>${tf}</tbody></table>`),
      page(3, `${qh('السؤال الثاني (أ): اكتب الاسم أو المصطلح العلمي الدال على كل عبارة:', '5 درجات')}
        <table class="tb tm"><thead><tr><th class="n">#</th><th>العبارة العلمية</th><th class="a">المصطلح العلمي</th></tr></thead><tbody>${terms}</tbody></table>
        ${qh('السؤال الثاني (ب): أكمل العبارات التالية بما يناسبها علمياً:', '6 درجات')}<div class="fls">${fill}</div>`),
      ...M.ess.map((E, qi) => page(4 + qi, (qi ? '' : grp('المجموعة الثانية: الأسئلة المقالية (أجب عن ثلاثة أسئلة فقط من الأربعة)', '30 درجة (10 لكل سؤال)', 'g2'))
        + ess(E, qi) + (qi === M.ess.length - 1 ? `<p class="end">انتهت أسئلة النموذج ${ORD[i]} · نموذج الإجابة وتصحيح إجاباتك في تطبيق Physics Tube</p>` : ''))),
    ].join('');
  };

  const cover = `<section class="cover">
    <div class="ctop"><div><p>دولة الكويت – وزارة التربية</p><p>الصف ${esc(D.name)} – الفصل الدراسي الأول</p><p>المجال الدراسي: الفيزياء</p></div>
      <span class="cpill gold">المراجعة النهائية وليلة الامتحان</span></div>
    <div class="cmid">
      <img class="clogo" src="icons/icon-512.png" alt="Physics Tube">
      <span class="cbase">${esc(D.base)}</span>
      <h1>5 نماذج اختبارات متوقعة<br>في مادة الفيزياء</h1>
      <p class="cmark" dir="ltr"><span>Physics</span><b>Tube</b></p>
      <span class="cpill gold big">🎯 الأكثر تكراراً وتوقعاً لنهاية الفترة الدراسية الأولى</span>
      <span class="cnoans">📝 ورقة الأسئلة فقط · بدون إجابات</span>
    </div>
    <ol class="ctoc">${D.models.map((t, i) => `<li style="--mc:${MK_C[i]}"><span>${MK_EM[i]}</span><b>النموذج ${ORD[i]}</b><em>${esc(t)}</em><small>${NP} صفحات</small></li>`).join('')}</ol>
    <div class="cstats"><span><b>5</b>نماذج متكاملة</span><span><b>54</b>درجة لكل نموذج</span><span><b>${NP}</b>صفحات لكل نموذج</span><span><b>2:15</b>الزمن المعتمد</span></div>
    <div class="cdist"><b>توزيع الدرجات والثوابت:</b><span>الموضوعي: 22 درجة • المقالي (3 من 4): 30 درجة</span><bdi dir="ltr">${esc(D.consts).replace(/ · /g, '  |  ')}</bdi></div>
    <div class="cfoot"><span>${D.units.map(esc).join(' • ')}</span><span class="cpill green">ورقة الأسئلة (الطالب)</span></div>
    <p class="chow">✅ بعد الحل: افتح النموذج نفسه في تطبيق Physics Tube لترى نموذج الإجابة، أو حلّه هناك ليصحّحه لك التطبيق · <b dir="ltr">physics-tube.com</b></p>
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
body { margin: 0; width: 186mm; font-family: 'Cairo', 'DejaVu Sans', sans-serif; direction: rtl; color: #0F172A; font-size: 11.5pt; line-height: 1.6; }
p { margin: 0; }
bdi.nw { white-space: nowrap; }
/* القيم والرموز داخل الجمل: شريحة رمادية صغيرة كما في نموذج الإجابة */
.pg bdi[dir="ltr"] { display: inline-block; padding: 0 .3em; margin: 0 .12em; border-radius: .3em; background: #F1F5F9; font-size: .86em; font-weight: 700; line-height: 1.45; color: #0F172A; }
.pg .mm bdi[dir="ltr"], .pg .run bdi[dir="ltr"] { background: none; padding: 0; margin: 0; font-size: 1em; color: inherit; }

/* ---------- الغلاف (بطاقة داكنة كغلاف نموذج الإجابة) ---------- */
.cover { height: 270mm; overflow: hidden; border-radius: 6mm; padding: 8mm 10mm 6mm; color: #E2E8F0; display: flex; flex-direction: column; gap: 3.6mm;
  background: radial-gradient(70mm 55mm at 18% 8%, rgba(56,189,248,.16), transparent 70%), radial-gradient(70mm 60mm at 85% 92%, rgba(250,204,21,.12), transparent 70%), linear-gradient(160deg, #0F1E45 0%, #13265A 45%, #0B1736 100%); }
.ctop { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 4mm; border-bottom: 1px solid rgba(255,255,255,.14); }
.ctop p { font-weight: 600; font-size: 11pt; line-height: 1.75; color: #F1F5F9; }
.cpill { display: inline-block; padding: 1.2mm 5mm; border-radius: 99px; font-weight: 700; font-size: 10pt; }
.cpill.gold { color: #FCD34D; border: 1.2px solid rgba(252,211,77,.35); background: rgba(255,255,255,.04); }
.cpill.gold.big { font-size: 11pt; padding: 2mm 7mm; border-radius: 3mm; color: #E7C76A; }
.cpill.green { background: #22C55E; color: #052E16; }
.cmid { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 2.6mm; padding-top: 1mm; }
.clogo { width: 23mm; height: 23mm; border-radius: 5.2mm; box-shadow: 0 0 0 .8mm rgba(255,255,255,.2), 0 2mm 5mm rgba(0,0,0,.35); }
.cmark { display: flex; align-items: center; gap: 2.4mm; font: 700 22pt/1 'Tinos', serif; color: #fff; }
.cmark b { font-weight: 700; background: #E0452B; padding: .7mm 2.8mm 1.3mm; border-radius: 1.8mm; }
.cbase { padding: 1.3mm 6mm; border-radius: 99px; background: linear-gradient(90deg, #0EA5E9, #14B8A6); color: #04202B; font-weight: 800; font-size: 10.5pt; }
.cover h1 { margin: 0; font-size: 27pt; font-weight: 800; line-height: 1.3; color: #fff; }
.cnoans { padding: 1.5mm 6mm; border-radius: 3mm; background: rgba(244,63,94,.14); border: 1.2px solid rgba(251,113,133,.5); color: #FDA4AF; font-weight: 800; font-size: 12pt; }
.ctoc { list-style: none; margin: 0; padding: 0; display: grid; gap: 1.6mm; }
.ctoc li { display: flex; align-items: center; gap: 3mm; padding: 1mm 4mm; border-radius: 2.5mm; background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.1); border-right: 4px solid var(--mc); }
.ctoc b { min-width: 30mm; color: #fff; } .ctoc em { flex: 1; font-style: normal; color: #CBD5E1; } .ctoc small { color: #94A3B8; font-size: 9pt; }
.cstats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; }
.cstats span { display: grid; justify-items: center; padding: 2.5mm 2mm; border-radius: 3mm; background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.12); font-size: 9.5pt; color: #CBD5E1; }
.cstats b { font-size: 19pt; line-height: 1.35; color: #38BDF8; font-weight: 800; }
.cdist { display: flex; align-items: center; gap: 4mm; padding: 2.5mm 5mm; border-radius: 3mm; background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.12); font-size: 10pt; white-space: nowrap; }
.cdist b { color: #FCD34D; } .cdist span { flex: 1; font-weight: 700; color: #fff; } .cdist bdi { font-weight: 700; color: #fff; }
.cfoot { margin-top: auto; display: flex; justify-content: space-between; align-items: center; gap: 4mm; padding-top: 4mm; border-top: 1px solid rgba(255,255,255,.14); font-size: 9.5pt; color: #94A3B8; }
.chow { font-size: 9pt; color: #94A3B8; text-align: center; } .chow b { color: #7DD3FC; white-space: nowrap; }

/* ---------- كل صفحة: ارتفاع ثابت، والمحتوى عمود مرن يوزّع المساحة الزائدة على أماكن الكتابة ---------- */
.pg { break-before: page; height: 270mm; overflow: hidden; display: flex; flex-direction: column; gap: 2.2mm; font-size: calc(11.5pt * var(--k, 1)); }
.run { flex: none; display: flex; justify-content: space-between; padding: 0 1mm .35em; border-bottom: 1px solid #E2E8F0; font-size: .76em; font-weight: 600; color: #64748B; }

/* رأس النموذج الداكن */
.mh { flex: none; padding: .75em 1.1em .65em; border-radius: 3mm; border-right: 5px solid var(--mc); background: linear-gradient(135deg, #0F1E45, #1B2F66); color: #E2E8F0; }
.mh .mt { display: flex; justify-content: space-between; align-items: center; gap: 3mm; padding-bottom: .45em; border-bottom: 1px solid rgba(255,255,255,.14); }
.mh h2 { margin: 0; font-size: 1.42em; font-weight: 800; line-height: 1.45; color: #fff; } .mh h2 small { font-size: .82em; font-weight: 700; color: #fff; }
.mh .pill { flex: none; background: transparent; padding: .15em .9em; border-radius: 99px; border: 1px solid rgba(255,255,255,.3); color: #FDE68A; font-weight: 700; font-size: .8em; }
.mh .mm { display: flex; justify-content: space-between; flex-wrap: wrap; gap: .2em 4mm; padding-top: .45em; font-size: .8em; font-weight: 600; color: #CBD5E1; }
.who { flex: none; display: flex; justify-content: space-between; gap: 4mm; padding: .45em 1em; border: 1px solid #E2E8F0; border-radius: 2.5mm; font-size: .86em; font-weight: 600; color: #334155; }
.who i { display: inline-block; width: 40mm; border-bottom: 1.2px dotted #64748B; } .who i.s { width: 13mm; }

/* أشرطة المجموعات ورؤوس الأسئلة */
.grp { flex: none; display: flex; justify-content: space-between; align-items: center; gap: 3mm; padding: .45em 1em; border-radius: 2.5mm; background: #EFF6FF; border: 1px solid #DBEAFE; border-right: 4px solid #2563EB; color: #1E3A8A; font-size: .98em; }
.grp b { font-weight: 800; } .grp span { flex: none; font-weight: 800; color: #1E40AF; }
.grp.g2 { background: #ECFDF5; border-color: #A7F3D0; border-right-color: #10B981; color: #065F46; } .grp.g2 span { color: #047857; }
.qh { flex: none; display: flex; justify-content: space-between; align-items: center; gap: 3mm; padding: .4em 1em; border-radius: 2.5mm; background: #F8FAFC; border: 1px solid #E2E8F0; border-right: 4px solid #2563EB; }
.qh b { font-weight: 800; font-size: .95em; } .qh b small { font-weight: 800; font-size: 1em; color: #0F172A; }
.pill { flex: none; padding: .1em .75em; border-radius: 99px; background: #E5E7EB; color: #374151; font-weight: 700; font-size: .76em; }

/* بطاقات الأسئلة */
.card { border: 1px solid #E5E7EB; border-radius: 3mm; background: #fff; overflow: hidden; }
.card.o { flex: 1 1 auto; }                     /* الأسئلة الموضوعية: البطاقات تتمدد بالتساوي لتملأ الصفحة (مكان للحل) */
.card.e { flex: var(--g, 1) 1 auto; display: flex; flex-direction: column; }
.mcq { display: flex; gap: 4mm; align-items: flex-start; padding: .55em .9em .65em; }
.qm { flex: 1; min-width: 0; }
.qt { font-weight: 700; font-size: 1.08em; line-height: 1.6; }
.qn { font-weight: 800; margin-left: .2em; }
.opts { display: grid; grid-template-columns: 1fr 1fr; gap: .4em 3mm; margin-top: .5em; }
.opt { display: flex; align-items: center; gap: .55em; padding: .3em .8em; border: 1px solid #E5E7EB; border-radius: 2mm; background: #F9FAFB; font-size: .92em; font-weight: 600; }
.box { flex: none; width: 1.05em; height: 1.05em; border: 1.6px solid #94A3B8; border-radius: .25em; background: #fff; }
.fbox { flex: none; padding: 1.5mm; border: 1px solid #E5E7EB; border-radius: 2.5mm; background: #fff; }
.fbox img { display: block; max-width: 52mm; max-height: 9em; }
.fbox.tfig { display: inline-block; margin-top: .3em; } .fbox.tfig img { max-width: 48mm; max-height: 7em; }

/* جداول الصواب والخطأ والمصطلحات */
.tb { width: 100%; border-collapse: separate; border-spacing: 0; border: 1px solid #E5E7EB; border-radius: 3mm; overflow: hidden; }
.tb.tf { flex: 1 1 auto; } .tb.tm { flex: 5 1 auto; }
.tb th { background: #F1F5F9; padding: .45em .9em; text-align: right; font-weight: 800; font-size: 1em; border-bottom: 1.5px solid #E2E8F0; }
.tb td { padding: .4em .9em; border-bottom: 1px solid #EEF2F7; vertical-align: middle; font-weight: 500; }
.tb tr:last-child td { border-bottom: 0; }
.tb .n { width: 2.4em; text-align: center; color: #2563EB; font-weight: 800; }
.tb th.n { color: #0F172A; }
.tb .a { border-right: 1px solid #EEF2F7; text-align: center; }
.tf .a { width: 5.5em; } .tm .a { width: 30%; }
.abox { display: inline-block; width: 2.1em; height: 2.1em; border: 1.5px solid #CBD5E1; border-radius: .45em; }
.fls { flex: 6 1 auto; display: flex; flex-direction: column; gap: 1.6mm; }
.fl { display: flex; align-items: center; padding: .4em .9em; }
.fl p { font-weight: 500; line-height: 2; }
.fn { color: #2563EB; font-weight: 800; margin-left: .25em; }
.gap { display: inline-block; min-width: 32mm; border-bottom: 1.5px solid #64748B; margin: 0 1.2mm; vertical-align: -.25em; }

/* الأسئلة المقالية */
.ch { flex: none; padding: .5em .95em; background: #F8FAFC; border-bottom: 1px solid #EEF2F7; font-weight: 800; font-size: 1.04em; line-height: 1.6; }
.cb { flex: 1 1 auto; display: flex; flex-direction: column; padding: .3em .95em .45em; }
.tag { flex: none; align-self: flex-start; margin-top: .6em; padding: 0 .65em; border-radius: .35em; background: #EFF6FF; border: 1px solid #BFDBFE; color: #1D4ED8; font-size: .76em; font-weight: 800; line-height: 1.75; }
.wl { display: flex; align-items: flex-end; gap: .6em; } .wl:not(.grow) .tag { align-self: flex-end; margin: 0 0 .3em; } .wl.grow { flex: 1 1 auto; align-items: stretch; } .wl .ans { flex: 1; }
.vs { flex-direction: row; align-items: stretch; gap: 3mm; padding: .55em .95em .65em; }
.vs .col { flex: 1; display: flex; flex-direction: column; border: 1px solid #E5E7EB; border-radius: 2.5mm; overflow: hidden; }
.vs .col b { padding: .3em .6em; text-align: center; font-weight: 800; font-size: .92em; border-bottom: 1px solid #E5E7EB; }
.vs .col.a b { background: #EFF6FF; color: #1D4ED8; } .vs .col.b b { background: #ECFDF5; color: #047857; }
.vs .col i { flex: 1 1 auto; min-height: 2.4em; }
.mq { flex: none; align-self: center; display: grid; place-items: center; width: 2.9em; height: 2.9em; border-radius: 50%; background: #F1F5F9; border: 1px solid #E2E8F0; color: #475569; font-size: .72em; font-weight: 800; }
.grs { flex: none; display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; }
.grs.n2 { grid-template-columns: repeat(2, 1fr); } .grs.n1 { grid-template-columns: 1fr; }
.gcard { border: 1px solid #E5E7EB; border-radius: 3mm; padding: 1.5mm 2.5mm 2mm; background: #fff; }
.gcard p { font-size: .82em; font-weight: 600; line-height: 1.55; text-align: center; min-height: 3.1em; color: #334155; } .gcard p b { color: #0F172A; }
.axes { display: block; width: 100%; max-height: 11.5em; height: auto; font-family: 'Cairo', sans-serif; }
.axes text { fill: #1E293B; font-weight: 700; }
.prob { flex: 4 1 auto; }
.ph { flex: none; display: flex; gap: 4mm; align-items: flex-start; padding: .55em .95em; background: #F8FAFC; border-bottom: 1px solid #EEF2F7; }
.ph p { flex: 1; font-weight: 800; font-size: 1.04em; line-height: 1.75; }
.ph .fbox img { max-width: 50mm; max-height: 8.5em; }
.steps { flex: 1 1 auto; display: flex; flex-direction: column; }
.step { flex: 1 1 auto; display: flex; flex-direction: column; padding: .3em .95em .35em; border-top: 1px dashed #E2E8F0; }
.step:first-child { border-top: 0; }
.sh { color: #1E3A8A; font-weight: 800; font-size: 1.04em; }
.end { flex: none; text-align: center; font-size: .8em; font-weight: 600; color: #64748B; }
/* مكان الكتابة يتمدد حسب --w، ثم تُرسم فيه سطور منقّطة كل 2em تملؤه (FIT_JS) */
.ans { flex: var(--w, 1) 1 0; min-height: calc(2em * var(--n, 1)); overflow: hidden; }
.ans .ln { height: 2em; border-bottom: 1.1px dotted #94A3B8; }
"""

FOOT = """<div style="width:100%;font-size:8px;color:#6b7280;text-align:center;font-family:sans-serif">
physics-tube.com &nbsp;·&nbsp; <span class="pageNumber"></span> / <span class="totalPages"></span></div>"""


# ---------- ملف «الأسئلة مع الإجابات» (نموذج الإجابة) ----------
# صفحات ملف المعلم كما هي (صور mock11/ و mock12/ التي يعرضها التطبيق في «نموذج الإجابة»)، كل صفحة على ورقة A4 مستقلة،
# وأعلى كل صفحة سطر صغير باسم النموذج ورقم الصفحة. الصور تُحوَّل إلى JPEG فيبقى حجم الملف مناسباً للتحميل من الجوال.
ANS_JPEG_Q = 85
ANS_CSS = r"""
@page { size: A4; margin: 8mm 8mm 12mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; width: 194mm; font-family: 'Cairo', 'DejaVu Sans', sans-serif; direction: rtl; color: #0F172A; }
.ap { break-before: page; height: 277mm; overflow: hidden; }
.ap:first-child { break-before: auto; }
.rh { width: 100%; display: flex; justify-content: space-between; padding: 0 1mm 1.2mm; margin-bottom: 2.5mm; border-bottom: 1px solid #E2E8F0; font-size: 8.5pt; font-weight: 600; color: #64748B; }
.rh b { color: #0F172A; font-weight: 700; } .rh .ok { color: #047857; font-weight: 700; }
.ap img { display: block; margin: 0 auto; border-radius: 2mm; }
"""


def jpeg_img(path, max_h):
    # الصورة بحجم ثابت بالمليمتر: بعرض 194mm، أو أقل إن كانت أطول من المساحة (max_h)
    from PIL import Image
    import io
    im = Image.open(path).convert('RGB')
    w = 194.0; h = w * im.height / im.width
    if h > max_h: w, h = w * max_h / h, max_h
    b = io.BytesIO()
    im.save(b, 'JPEG', quality=ANS_JPEG_Q, optimize=True)
    return f'<img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w:.2f}mm;height:{h:.2f}mm" alt="">' 


def build_answers(ctx, app, fonts, g):
    D = app.evaluate("g => ({ name: MK_DATA[g].name, dir: MK_DATA[g].dir, models: MK_DATA[g].models, n: MK_DATA[g].h.map(x => x.length), em: MK_EM, ord: MK_ORD })", g)
    pages = [f'<section class="ap cv">{jpeg_img(ROOT / D["dir"] / "cover.webp", 276)}</section>']
    for m, title in enumerate(D['models'], 1):
        n = D['n'][m - 1]
        for k in range(1, n + 1):
            rh = (f'<div class="rh"><span>{D["em"][m - 1]} <b>النموذج المتوقع {D["ord"][m - 1]}</b> · {title} · <span class="ok">نموذج الإجابة</span></span>'
                  f'<span>{D["name"]} · صفحة {k} من {n}</span></div>')
            pages.append(f'<section class="ap" data-m="{m}">{rh}{jpeg_img(ROOT / D["dir"] / f"m{m}-{k}.webp", 266)}</section>')
    html = f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>نماذج اختبارات فاينال تجريبية مع الإجابات - {D["name"]}</title><style>{fonts}{ANS_CSS}</style></head><body>{''.join(pages)}</body></html>"""
    pg = ctx.new_page()
    pg.set_viewport_size({'width': 794, 'height': 1123})
    pg.set_content(html, wait_until='networkidle')
    pg.evaluate('document.fonts.ready')
    pg.evaluate('Promise.all([...document.images].map(i => i.decode()))')
    opts = dict(format='A4', print_background=True, prefer_css_page_size=True,
                display_header_footer=True, header_template='<span></span>', footer_template=FOOT)
    out = OUT / f'answers-{g}.pdf'
    pg.pdf(path=str(out), **opts)
    print(out.relative_to(ROOT), f'{out.stat().st_size / 1024:.0f} KB', f'pages={len(pages)} (want {1 + sum(D["n"])})')
    for m in range(1, len(D['models']) + 1):
        pg.evaluate("m => document.querySelectorAll('.ap').forEach(p => p.style.display = +p.dataset.m === m ? '' : 'none')", m)
        one = OUT / f'answers-{g}-m{m}.pdf'
        pg.pdf(path=str(one), **opts)
        print('  ', one.relative_to(ROOT), f'{one.stat().st_size / 1024:.0f} KB')
    pg.close()


def main():
    OUT.mkdir(exist_ok=True)
    fonts = font_css() + tinos_css() + app_math_css()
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
            build_answers(ctx, app, fonts, g)
        b.close()
    srv.shutdown()


if __name__ == '__main__':
    main()
