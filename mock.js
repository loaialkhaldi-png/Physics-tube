'use strict';
/* نماذج اختبارات فاينال تجريبية: 5 نماذج متوقعة محلولة لكل من الحادي عشر علمي والثاني عشر علمي.
   المصدر: ملفا المعلم (PDF) كما هما؛ كل صفحة صورة في mock11/ و mock12/ (cover.webp و m<نموذج>-<صفحة>.webp)، بلا حذف أي سؤال.
   Uses: S, GRADES, store, esc, icon, ar, go, render, toast. */

const MK_ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'];
const MK_EM = ['🥇', '🥈', '🥉', '⭐', '🏆'];
const MK_C = ['#FFB020', '#38BDF8', '#22C55E', '#A855F7', '#F43F5E']; // لون شريط كل نموذج في ملف المعلم
const MK_W = 1155;                                                      // عرض صفحات النماذج (الغلاف 1191×1576)
const MK_DATA = {
  g11: {
    dir: 'mock11', name: 'الحادي عشر علمي', short: 'الحادي عشر',
    base: 'مبنية على تحليل 12 اختباراً وزارياً (2014 – 2026)', consts: 'g = 10 m/s² · π = 3.14',
    units: ['المتجهات وتحليلها', 'حركة المقذوفات', 'الحركة الدائرية', 'مركز الثقل ومركز الكتلة'],
    models: ['الأكثر تكراراً', 'أسئلة التميّز والفهم', 'تحليل القوى والحركة الدائرية', 'المنعطفات والمثلث القائم', 'مراجعة شاملة ليلة الامتحان'],
    h: [[1770, 802, 1581, 1573, 1338, 1165, 1470], [1890, 850, 1464, 1488, 1453, 1281, 1455], [1954, 802, 1512, 1536, 1296, 1239, 1476],
        [1834, 802, 1500, 1501, 1363, 1135, 1377], [1954, 802, 1459, 1468, 1453, 1089, 1428]],
  },
  g12: {
    dir: 'mock12', name: 'الثاني عشر علمي', short: 'الثاني عشر',
    base: 'مبنية على تحليل 11 اختباراً وزارياً (2015 – 2026)', consts: 'g = 10 m/s²',
    units: ['الشغل والطاقة', 'حفظ الطاقة', 'العزوم والقصور الذاتي الدوراني', 'كمية الحركة والتصادمات'],
    models: ['الأكثر تكراراً', 'أسئلة التميّز والرسومات', 'شامل للأفكار الدقيقة', 'تطبيقات الطاقة والتصادمات', 'مراجعة شاملة ليلة الامتحان'],
    h: [[1810, 706, 1477, 1543, 1324, 1500, 1371], [1810, 706, 1318, 1380, 1332, 1486, 1468], [1753, 802, 1651, 1434, 1270, 1428, 1438],
        [1810, 955, 1611, 1380, 1324, 1536, 1413], [1696, 802, 1603, 1386, 1270, 1375, 1426]],
  },
};
const MK = { g: null, z: null };
const mkGrade = () => MK_DATA[S.grade] ? S.grade : null;      // كل طالب يرى نماذج صفّه فقط
const mkDone = () => { const d = store.get('mkDone', {}); return d && typeof d === 'object' ? d : {}; };
const mkIsDone = (g, m) => (mkDone()[g] || []).includes(m);
const mkSrc = (g, m, p) => `${MK_DATA[g].dir}/${m ? `m${m}-${p}` : 'cover'}.webp`;
const mkSize = (g, m, p) => m ? [MK_W, MK_DATA[g].h[m - 1][p - 1]] : [1191, 1576];
const mkTitle = (g, m) => m ? `النموذج ${MK_ORD[m - 1]}` : 'غلاف النماذج';
const mkPages = (g, m) => m ? MK_DATA[g].h[m - 1].length : 1;

/* ---------- بطاقة الرئيسية ---------- */
const MK_ART = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="5" width="26" height="34" rx="5" fill="#0E1B3D" stroke="#38BDF8" stroke-width="2.6"/>
  <path d="M15 14h14" stroke="#FFD27A" stroke-width="2.6" stroke-linecap="round"/><path d="M15 20h14M15 26h8" stroke="#38BDF8" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="34" cy="35" r="8.5" fill="#22C55E"/><path d="m30.3 35.2 2.6 2.6 4.9-5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function mkCard() {
  const D = MK_DATA[S.grade]; if (!D) return '';
  const n = (mkDone()[S.grade] || []).length;
  return `<button class="mk-entry" data-go="mock"><span class="gi">${MK_ART}</span>
    <span class="t"><span class="mk-new">جديد · تفاعلية</span><b>نماذج اختبارات فاينال تجريبية</b><small>${n ? `أنهيت ${ar(n)} من 5 نماذج` : '5 نماذج تفاعلية · الدرجة من 54'} · ${esc(D.short)}</small></span>
    <span class="qb-go">افتح ${icon('chev')}</span></button>`;
}

/* ---------- صفحة النماذج ---------- */
function vMock() {
  const g = mkGrade();
  if (!g) return `<div class="view push mk">${navBar()}<section class="mk-hero"><span class="mk-ic">${MK_ART}</span><h1>نماذج اختبارات فاينال تجريبية</h1>
    <p>النماذج متاحة الآن لطلاب الحادي عشر علمي والثاني عشر علمي.<br>اختر صفك من الصفحة الرئيسية لتظهر لك نماذجه.</p></section></div>`;
  const D = MK_DATA[g], done = mkDone()[g] || [];
  const pct = Math.round(done.length / D.models.length * 100);
  const card = (t, i) => {
    const m = i + 1, ok = done.includes(m), best = mkBest(g, m), st = mkxGet(g, m), going = st && !st.sub;
    return `<div class="mk-model ${ok ? 'ok' : ''}" style="--mc:${MK_C[i]}">
      <button class="mk-mm" data-go="mockx:${g}:${m}"><span class="mk-medal">${MK_EM[i]}</span>
        <span class="t"><small>النموذج المتوقع ${MK_ORD[i]}</small><b>${esc(t)}</b>
          <span class="mk-meta"><span>${best != null ? `أفضل نتيجة: <b>${mkNum(best)} من 54</b>` : 'اختبار تفاعلي · الدرجة من 54'}</span></span></span>
        <span class="mk-st">${going ? 'تابع' : ok ? 'أعد' : 'ابدأ'}</span></button>
      <div class="mk-pdfs"><button class="mk-pdf mk-pdfq" data-act="mk-qpdf" data-k="q" data-g="${g}" data-m="${m}">📥 الأسئلة PDF</button>
        <button class="mk-pdf mk-pdfa" data-act="mk-qpdf" data-k="a" data-g="${g}" data-m="${m}">✅ الأسئلة والإجابات</button>
        <button class="mk-pdf mk-pdfp" data-act="mk-pdfs" data-g="${g}" data-m="${m}">🖨️ طباعة</button></div></div>`;
  };
  return `<div class="view push mk">${navBar()}
    <section class="mk-hero">
      <span class="mk-ic">${MK_ART}</span>
      <span class="mk-base">${esc(D.base)}</span>
      <h1>نماذج اختبارات فاينال تجريبية</h1>
      <p>5 نماذج متوقعة في مادة الفيزياء<br>${esc(D.name)} · الفصل الدراسي الأول</p>
      <div class="mk-stats"><span><b>5</b><small>نماذج متكاملة</small></span><span><b>54</b><small>الدرجة الكلية</small></span><span><b>2:15</b><small>الزمن</small></span><span><b>100%</b><small>محلولة</small></span></div>
      <div class="mk-dist"><span>📝 الموضوعي: <b>22</b></span><span>✍️ المقالي (3 من 4): <b>30</b></span><span>🎯 النتيجة النهائية من <b>54</b></span><span dir="ltr">${D.consts}</span></div>
    </section>
    <div class="mk-prog"><div class="mk-prog-t"><b>النماذج التي أنهيتها</b><span>${ar(done.length)} من 5</span></div><span class="mk-bar"><i style="width:${pct}%"></i></span></div>
    <h2 class="sec">النماذج الخمسة <small>اضغط على النموذج لتبدأ الاختبار</small></h2>
    <div class="mk-list">${D.models.map(card).join('')}</div>
    <button class="mk-qpdf" data-act="mk-qpdf" data-k="q" data-g="${g}" data-m="0"><span class="mk-qpdf-ic" aria-hidden="true">📥</span>
      <span class="t"><b>حمّل أسئلة النماذج الخمسة</b><small>ملف PDF · الأسئلة فقط بدون إجابات · للطباعة والحل على الورق</small></span><span class="mk-qpdf-go">تحميل</span></button>
    <button class="mk-qpdf a" data-act="mk-qpdf" data-k="a" data-g="${g}" data-m="0"><span class="mk-qpdf-ic" aria-hidden="true">✅</span>
      <span class="t"><b>حمّل النماذج الخمسة مع الإجابات</b><small>ملف PDF · نموذج الإجابة كاملاً · للمراجعة والتصحيح</small></span><span class="mk-qpdf-go">تحميل</span></button>
    <button class="mk-qprint" data-act="mk-pdfs" data-g="${g}" data-m="0">🖨️ طباعة النماذج الخمسة</button>
    <button class="mk-cover" data-act="mk-zoom" data-g="${g}" data-m="0" data-p="1"><img src="${mkSrc(g, 0)}" width="1191" height="1576" alt="" loading="lazy" decoding="async"><span><b>غلاف النماذج</b><small>معلومات النماذج وتوزيع الدرجات</small></span>${icon('chev')}</button>
    <div class="mk-units"><b>الوحدات المشمولة</b><div>${D.units.map(u => `<span>${esc(u)}</span>`).join('')}</div></div>
    <p class="mk-tip">💡 اكتب إجاباتك داخل ورقة الاختبار، وارسم العلاقات البيانية بإصبعك على المحاور. يصحّح التطبيق كل إجابة حسب نموذج الإجابة، ويمكنك مراجعة التصحيح وتعديل الدرجة.</p>
  </div>`;
}

/* ---------- صفحات نموذج واحد ---------- */
function vMockModel(g, m) {
  const D = MK_DATA[g]; m = +m;
  if (!D || !D.h[m - 1]) return vMock();
  const n = mkPages(g, m), ok = mkIsDone(g, m);
  const pages = D.h[m - 1].map((h, i) => `<figure class="mk-pg" data-p="${i + 1}"><button data-act="mk-zoom" data-g="${g}" data-m="${m}" data-p="${i + 1}" aria-label="تكبير الصفحة ${ar(i + 1)}">
      <img src="${mkSrc(g, m, i + 1)}" width="${MK_W}" height="${h}" alt="${esc(mkTitle(g, m))} – صفحة ${ar(i + 1)}" ${i > 1 ? 'loading="lazy"' : ''} decoding="async"></button>
      <figcaption>صفحة ${ar(i + 1)} من ${ar(n)} <span>· 🔍 اضغط للتكبير</span></figcaption></figure>`).join('');
  const nav = (k, t) => D.h[k - 1] ? `<button class="mk-nb" data-go="mockm:${g}:${k}" data-replace="1"><small>${t}</small><b>${MK_EM[k - 1]} النموذج ${MK_ORD[k - 1]}</b></button>` : '<span></span>';
  return `<div class="view push mk mkv" style="--mc:${MK_C[m - 1]}">
    <div class="mk-top"><button class="circle" data-act="back" aria-label="رجوع">${icon('back')}</button>
      <div class="t"><b>${MK_EM[m - 1]} ${esc(mkTitle(g, m))}</b><small>${esc(D.models[m - 1])} · ${esc(D.short)}</small></div>
      <span class="mk-pc" id="mk-pc">1 / ${ar(n)}</span><span class="mk-rd"><i id="mk-rd"></i></span></div>
    <button class="mk-tox" data-go="mockx:${g}:${m}" data-replace="1">✍️ حلّ هذا النموذج تفاعلياً واحصل على درجتك من 54</button>
    <button class="mk-apdf" data-act="mk-pdfs" data-g="${g}" data-m="${m}">🖨️ اطبع أو حمّل هذا النموذج PDF <small>الأسئلة فقط أو مع الإجابات</small></button>
    <p class="mk-hint">اضغط على أي صفحة لتكبيرها · الإجابات الصحيحة مظلّلة بالأخضر</p>
    <div class="mk-pages">${pages}</div>
    <button class="mk-done ${ok ? 'ok' : ''}" data-act="mk-done" data-g="${g}" data-m="${m}">${ok ? '✓ راجعت هذا النموذج' : 'أنهيت مراجعة هذا النموذج'}</button>
    <div class="mk-nav">${nav(m + 1, 'التالي')}${nav(m - 1, 'السابق')}</div>
  </div>`;
}

/* عدّاد الصفحات وشريط القراءة أعلى النموذج */
let mkScroll = null;
function mkAfterRender(top) {
  if (mkScroll) { window.removeEventListener('scroll', mkScroll); mkScroll = null; }
  mkxAfterRender(top);
  if (!top || top.type !== 'mockm') return;
  const figs = [...document.querySelectorAll('.mk-pg')], pc = document.getElementById('mk-pc'), rd = document.getElementById('mk-rd');
  if (!figs.length || !pc) return;
  mkScroll = () => {
    const mid = innerHeight * .4; let cur = 1;
    figs.forEach(f => { if (f.getBoundingClientRect().top < mid) cur = +f.dataset.p; });
    pc.textContent = `${cur} / ${figs.length}`;
    const box = document.querySelector('.mk-pages'), r = box.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight * .2)));
    if (rd) rd.style.width = Math.round(p * 100) + '%';
  };
  window.addEventListener('scroll', mkScroll, { passive: true });
  mkScroll();
}

function mkAct(act, el) {
  if (act === 'mk-done') {
    const g = el.dataset.g, m = +el.dataset.m, d = mkDone(), xs = (d[g] || []).filter(x => x !== m);
    const on = !mkIsDone(g, m); if (on) xs.push(m);
    d[g] = xs.sort(); store.set('mkDone', d); render(false);
    toast(on ? (xs.length === 5 ? 'أحسنت! راجعت النماذج الخمسة كلها 🏆' : 'أحسنت! تم حفظ تقدّمك') : 'تم إلغاء العلامة');
  }
  else if (act === 'mk-pdfs') { const g = el.dataset.g, m = +el.dataset.m || 0; if (MK_DATA[g] && needLogin(() => mkPdfSheet(g, m))) mkPdfSheet(g, m); }
  else if (act === 'mk-qpdf' || act === 'mk-qprint') { const g = el.dataset.g, m = +el.dataset.m || 0, k = el.dataset.k === 'a' ? 'a' : 'q', pr = act === 'mk-qprint';
    if (MK_DATA[g] && needLogin(() => mkQPdf(g, m, k, pr, el))) mkQPdf(g, m, k, pr, el); }
  else if (act === 'mk-zoom') mkZoom(el.dataset.g, +el.dataset.m, +el.dataset.p);
  else if (act.startsWith('mk-x')) mkxAct(act, el);
  else if (act === 'mk-zclose') mkZoomClose();
  else if (act === 'mk-znext') mkZoomGo(1);
  else if (act === 'mk-zprev') mkZoomGo(-1);
  else if (act === 'mk-zin') mkZoomBy(1.6);
  else if (act === 'mk-zout') mkZoomBy(1 / 1.6);
}

/* ملفات PDF للطباعة (تُبنى كلها بـ tools/mock-questions-pdf.py):
   k = 'q' الأسئلة فقط بدون إجابات: mockpdf/questions-<صف>.pdf (النماذج الخمسة مع الغلاف) و questions-<صف>-m<نموذج>.pdf (7 صفحات)
   k = 'a' الأسئلة مع الإجابات (صفحات «نموذج الإجابة» كما هي): mockpdf/answers-<صف>.pdf و answers-<صف>-m<نموذج>.pdf */
const mkQPdfSrc = (g, m, k = 'q') => `mockpdf/${k === 'a' ? 'answers' : 'questions'}-${g}${m ? `-m${m}` : ''}.pdf`;
const mkQPdfName = (g, m, k) => `${m ? `النموذج المتوقع ${MK_ORD[m - 1]}` : 'نماذج الفاينال التجريبية'} ${k === 'a' ? 'مع الإجابات' : '- الأسئلة فقط'} - ${MK_DATA[g].name}.pdf`;
function mkQPdf(g, m, k = 'q', print = false, btn = null) {
  if (print) return mkPrint(g, m, k, btn);
  closeSheet();
  const a = document.createElement('a');
  a.href = mkQPdfSrc(g, m, k); a.download = mkQPdfName(g, m, k); a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  toast(`جارٍ تحميل ${k === 'a' ? 'ملف الأسئلة مع الإجابات' : 'ملف الأسئلة'}… ستجده في التنزيلات 📥`);
}

/* الطباعة:
   - الآيفون والآيباد: فتح ملف PDF في نافذة لا يُظهر خيار الطباعة داخل التطبيق المثبّت، لذلك يُرسل الملف نفسه إلى قائمة المشاركة
     (navigator.share مع الملف) وفيها «طباعة». المشاركة يجب أن تبدأ بضغطة مباشرة، فالملف يُجهَّز مسبقاً (MK_FILE) عند فتح نافذة الطباعة،
     وإن لم يكن جاهزاً بعد يتحول الزر إلى «اضغط للطباعة» بعد تجهيزه.
   - الكمبيوتر: الملف في إطار مخفي ثم نافذة الطباعة مباشرة (وفي سفاري يُفتح الملف في نافذة جديدة).
   - أندرويد: يُحمَّل الملف، ويُطبع من عارض PDF (⋮ ← طباعة). */
const MK_FILE = {}, MK_FILEP = {};
const mkIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const mkAndroid = () => /Android/i.test(navigator.userAgent);
function mkFile(g, m, k) {
  const src = mkQPdfSrc(g, m, k);
  if (!MK_FILEP[src]) MK_FILEP[src] = fetch(src).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then(b => (MK_FILE[src] = new File([b], mkQPdfName(g, m, k), { type: 'application/pdf' })))
    .catch(e => { delete MK_FILEP[src]; throw e; });
  return MK_FILEP[src];
}
const mkCanShareFiles = () => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] })); } catch (e) { return false; } };
function mkPrint(g, m, k, btn) {
  const src = mkQPdfSrc(g, m, k);
  if (mkIOS() && mkCanShareFiles()) {
    const f = MK_FILE[src];
    if (f) {
      navigator.share({ files: [f], title: f.name }).catch(e => { if (!e || e.name !== 'AbortError') toast('اضغط «طباعة» مرة أخرى'); });
      if (btn) btn.closest('.mk-dlr')?.classList.add('sent');
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = '⏳ جارٍ التجهيز…'; }
    mkFile(g, m, k).then(() => {
      if (btn) { btn.disabled = false; btn.textContent = '🖨️ اضغط للطباعة'; btn.classList.add('ready'); }
      toast('الملف جاهز ✅ اضغط «اضغط للطباعة»');
    }, () => {
      if (btn) { btn.disabled = false; btn.textContent = '🖨️ طباعة'; }
      toast('تعذّر تجهيز الملف، تأكد من اتصال الإنترنت ثم حاول مرة أخرى');
    });
    return;
  }
  if (mkAndroid()) {   // كروم أندرويد لا يطبع ملف PDF من داخل الصفحة: يُحمَّل ويُفتح من التنزيلات ثم ⋮ ← طباعة
    mkQPdf(g, m, k);
    toast('يُحمَّل الملف الآن… افتحه من التنزيلات ثم اضغط ⋮ ← «طباعة»');
    return;
  }
  closeSheet();
  if (/^((?!chrome|chromium|crios|edg|android).)*safari/i.test(navigator.userAgent)) {   // سفاري على الماك: نافذة جديدة ثم ⌘P
    const w = window.open(src, '_blank'); if (w) { try { w.opener = null; } catch (e) {} } else mkQPdf(g, m, k);
    toast('يُفتح الملف… اضغط ⌘ + P للطباعة');
    return;
  }
  document.getElementById('mk-prf')?.remove();
  const fr = document.createElement('iframe');
  fr.id = 'mk-prf'; fr.title = 'طباعة'; fr.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
  fr.onload = () => setTimeout(() => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { const w = window.open(src, '_blank'); if (!w) mkQPdf(g, m, k); } }, 300);
  fr.src = src; document.body.appendChild(fr);
  toast('جارٍ فتح نافذة الطباعة… 🖨️');
}
// نافذة الطباعة والتحميل: الأسئلة فقط أو الأسئلة مع الإجابات
function mkPdfSheet(g, m) {
  const D = MK_DATA[g], n = m ? D.h[m - 1].length : 1 + D.h.reduce((s, x) => s + x.length, 0), ios = mkIOS() && mkCanShareFiles();
  const row = (k, ic, t, d) => `<div class="mk-dlr ${k}"><span class="ic">${ic}</span><span class="t"><b>${t}</b><small>${d} · ${ar(n)} ${n > 2 && n < 11 ? 'صفحات' : 'صفحة'}</small></span>
      <span class="bt"><button data-act="mk-qprint" data-k="${k}" data-g="${g}" data-m="${m}">🖨️ طباعة</button><button data-act="mk-qpdf" data-k="${k}" data-g="${g}" data-m="${m}">📥 تحميل</button></span></div>`;
  sheet(`<div class="mk-dl"><h2>${m ? `${MK_EM[m - 1]} النموذج المتوقع ${MK_ORD[m - 1]}` : '📚 النماذج الخمسة'}</h2><p>${esc(m ? D.models[m - 1] : D.name)} · اختر ما تريد طباعته</p>
    ${row('q', '📝', 'الأسئلة فقط', 'بدون إجابات · للحل على الورق')}
    ${row('a', '✅', 'الأسئلة مع الإجابات', 'نموذج الإجابة كاملاً · للمراجعة والتصحيح')}
    <p class="mk-dlh">${ios ? '💡 بعد الضغط على «طباعة» تظهر قائمة المشاركة: انزل فيها واختر <b>«طباعة»</b>، ثم اختر الطابعة.' : mkAndroid() ? '💡 «طباعة» يحمّل الملف: افتحه من التنزيلات ثم اضغط ⋮ ← «طباعة».' : '💡 «طباعة» يفتح نافذة الطباعة مباشرة، و«تحميل» يحفظ الملف في جهازك.'}</p>
    <button class="btn wide" data-act="close">إغلاق</button></div>`);
  if (ios && m) { mkFile(g, m, 'q').catch(() => {}); mkFile(g, m, 'a').catch(() => {}); }   // تجهيز مسبق حتى تفتح قائمة المشاركة من أول ضغطة
}

/* ---------- تكبير الصفحة: إصبعان للتكبير، إصبع للتحريك، ضغطتان للتكبير السريع ---------- */
function mkZoom(g, m, p) {
  mkZoomClose(true);
  const el = document.createElement('div');
  el.className = 'mk-zoom'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="mk-zt"><button class="circle" data-act="mk-zclose" aria-label="إغلاق">✕</button><b id="mk-zt"></b>
      <span class="zb"><button class="circle" data-act="mk-zout" aria-label="تصغير">−</button><button class="circle" data-act="mk-zin" aria-label="تكبير">＋</button></span></div>
    <div class="mk-stage"><img alt="" draggable="false"></div>
    <div class="mk-zf"><button data-act="mk-zprev">→ السابقة</button><span>إصبعان للتكبير · ضغطتان سريعتان</span><button data-act="mk-znext">التالية ←</button></div>`;
  document.body.appendChild(el); document.body.classList.add('mk-lock');
  const Z = MK.z = { el, g, m, p, s: 1, x: 0, y: 0, bw: 0, bh: 0, stage: el.querySelector('.mk-stage'), img: el.querySelector('.mk-stage img') };
  const pts = new Map(); let pin = null, pan = null, tap = 0, moved = false;
  const W = () => Z.stage.clientWidth, H = () => Z.stage.clientHeight;
  const clampDraw = () => {
    const cw = Z.bw * Z.s, ch = Z.bh * Z.s;
    Z.x = cw <= W() ? (W() - cw) / 2 : Math.min(0, Math.max(W() - cw, Z.x));
    Z.y = ch <= H() ? (H() - ch) / 2 : Math.min(0, Math.max(H() - ch, Z.y));
    Z.img.style.transform = `translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;
  };
  Z.draw = clampDraw;
  Z.at = (s, cx, cy) => { s = Math.min(5, Math.max(1, s)); const ix = (cx - Z.x) / Z.s, iy = (cy - Z.y) / Z.s; Z.s = s; Z.x = cx - ix * s; Z.y = cy - iy * s; clampDraw(); };
  const local = e => { const r = Z.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  Z.stage.addEventListener('pointerdown', e => {
    Z.stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, local(e)); moved = false;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pin = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: Z.s, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, x: Z.x, y: Z.y }; pan = null;
    } else if (pts.size === 1) { const q = local(e); pan = { sx: q.x, sy: q.y, x: Z.x, y: Z.y, t: Date.now() }; }
  });
  Z.stage.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e));
    if (pin && pts.size >= 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      const s = Math.min(5, Math.max(1, pin.s * d / pin.d)), ix = (pin.cx - pin.x) / pin.s, iy = (pin.cy - pin.y) / pin.s;
      Z.s = s; Z.x = cx - ix * s; Z.y = cy - iy * s; moved = true; clampDraw();
    } else if (pan) {
      const q = local(e), dx = q.x - pan.sx, dy = q.y - pan.sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (Z.s > 1.01) { Z.x = pan.x + dx; Z.y = pan.y + dy; clampDraw(); }
      else { Z.img.style.transform = `translate(${Z.x + dx * .5}px,${Z.y}px) scale(1)`; }
    }
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return;
    const q = local(e); pts.delete(e.pointerId);
    if (pin) { if (pts.size < 2) { pin = null; if (pts.size === 1) { const r = [...pts.values()][0]; pan = { sx: r.x, sy: r.y, x: Z.x, y: Z.y, t: Date.now() }; } } return; }
    if (!pan) return;
    const dx = q.x - pan.sx, dy = q.y - pan.sy; pan = null;
    if (Z.s <= 1.01 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) return mkZoomGo(dx > 0 ? 1 : -1);
    if (!moved) {
      const now = Date.now();
      if (now - tap < 320) { tap = 0; Z.s > 1.01 ? (Z.s = 1, clampDraw()) : Z.at(2.5, q.x, q.y); }
      else tap = now;
    }
    clampDraw();
  };
  Z.stage.addEventListener('pointerup', up); Z.stage.addEventListener('pointercancel', up);
  Z.stage.addEventListener('wheel', e => { e.preventDefault(); const q = local(e); Z.at(Z.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), q.x, q.y); }, { passive: false });
  Z.onkey = e => { if (e.key === 'Escape') mkZoomClose(); else if (e.key === 'ArrowLeft') mkZoomGo(1); else if (e.key === 'ArrowRight') mkZoomGo(-1); };
  Z.onresize = () => { mkZoomFit(); };
  document.addEventListener('keydown', Z.onkey); window.addEventListener('resize', Z.onresize);
  mkZoomLoad();
}
function mkZoomFit() {
  const Z = MK.z; if (!Z) return;
  const [w, h] = mkSize(Z.g, Z.m, Z.p), W = Z.stage.clientWidth, H = Z.stage.clientHeight;
  const k = Math.min(W / w, H / h);
  Z.bw = w * k; Z.bh = h * k; Z.s = 1;
  Z.img.style.width = Z.bw + 'px'; Z.img.style.height = Z.bh + 'px';
  Z.draw();
}
function mkZoomLoad() {
  const Z = MK.z; if (!Z) return;
  const n = mkPages(Z.g, Z.m);
  Z.img.src = mkSrc(Z.g, Z.m, Z.p); Z.img.alt = `${mkTitle(Z.g, Z.m)} – صفحة ${Z.p}`;
  Z.el.querySelector('#mk-zt').textContent = Z.m ? `${mkTitle(Z.g, Z.m)} · صفحة ${Z.p} من ${n}` : mkTitle(Z.g, 0);
  Z.el.querySelector('[data-act="mk-zprev"]').disabled = Z.p <= 1;
  Z.el.querySelector('[data-act="mk-znext"]').disabled = Z.p >= n;
  mkZoomFit();
  [Z.p - 1, Z.p + 1].forEach(q => { if (q >= 1 && q <= n) new Image().src = mkSrc(Z.g, Z.m, q); }); // تجهيز الصفحتين المجاورتين
}
function mkZoomGo(d) {
  const Z = MK.z; if (!Z) return;
  const p = Z.p + d; if (p < 1 || p > mkPages(Z.g, Z.m)) { Z.draw(); return; }
  Z.p = p; mkZoomLoad();
  const f = document.querySelector(`.mk-pg[data-p="${p}"]`); if (f && Z.m) f.scrollIntoView({ block: 'start' });
}
function mkZoomBy(k) { const Z = MK.z; if (Z) Z.at(Z.s * k, Z.stage.clientWidth / 2, Z.stage.clientHeight / 2); }
function mkZoomClose(quiet) {
  const Z = MK.z; if (!Z) return;
  document.removeEventListener('keydown', Z.onkey); window.removeEventListener('resize', Z.onresize);
  Z.el.remove(); MK.z = null; document.body.classList.remove('mk-lock');
}

/* ======================================================================
   الاختبار التفاعلي (mockx): الأسئلة من mock-q11.js و mock-q12.js
   - الاختيار من متعدد والصواب والخطأ: تصحيح تلقائي.
   - المصطلحات والإكمال والمقالي: يكشف الطالب الإجابة ثم يقيّم نفسه (✓ / ✗).
   - الدرجة: الموضوعي من 22 + أفضل 3 أسئلة مقالية (10 لكل سؤال) = من 52، وتُعرض محوّلة إلى 54 (طلب المعلم).
   - وضعان: «اختبار بالوقت» (ساعتان وربع، التصحيح بعد التسليم) و«تدريب» (التصحيح فوراً).
   الحالة محفوظة على الجهاز: pt.mkx.<صف>.<نموذج>، وأفضل نتيجة في pt.mkBest.
   ====================================================================== */
const MKX_TIME = 135 * 60;                    // ساعتان وربع بالثواني
const MKX_ORD = ['الثالث', 'الرابع', 'الخامس', 'السادس'];
const mkxKey = (g, m) => `mkx.${g}.${m}`;
const mkxGet = (g, m) => { const s = store.get(mkxKey(g, m), null); return s && typeof s === 'object' && s.a ? s : null; };
const mkxPut = (g, m, s) => store.set(mkxKey(g, m), s);
const mkxQ = (g, m) => window.MKQ && MKQ[g] && MKQ[g][m - 1];
const mkNum = v => String(+(+v).toFixed(1));
function mkBest(g, m) { const b = store.get('mkBest', {}); return b && b[g] && b[g][m] != null ? b[g][m] : null; }
function mkSetBest(g, m, v) { const b = store.get('mkBest', {}) || {}; b[g] = b[g] || {}; if (b[g][m] == null || v > b[g][m]) { b[g][m] = v; store.set('mkBest', b); } }
const mkxFig = (n, alt = '') => n ? `<figure class="mkx-fig"><img src="mockfig/${n}.webp" alt="${esc(alt)}" loading="lazy" decoding="async"></figure>` : '';
// يحفظ اتجاه الرموز داخل النص العربي: ما بين قوسين بلا حروف عربية مثل (v₁′) و (−g) و (3 , 3√3)، والقيم ذات الإشارة مثل +ΔU و −0.5 m/s
function mkxIso(t) {
  t = String(t);
  if (!/[\u0600-\u06FF]/.test(t)) return '\u2066' + t + '\u2069';
  t = t.replace(/(^|[^A-Za-z0-9₀-₉²³′″)\u2066])\(([^()\u0600-\u06FF\u2066\u2069]*[A-Za-z0-9ΔΣθωπτμα][^()\u0600-\u06FF\u2066\u2069]*)\)/g, (m, a, b) => `${a}\u2066(${b})\u2069`);
  // ما بقي خارج الأقواس المعزولة: القيم ذات الإشارة (+ΔU، −0.5 m/s) والمعادلات داخل الجملة (θ = 180°، m₁ = 1 kg)
  return t.split(/(\u2066[^\u2069]*\u2069)/).map((x, i) => i % 2 ? x : x
    .replace(/(^|[\u0600-\u06FF،:]\s)([+−][0-9A-Za-zΔ][^\s،]*(?:\s(?:m\/s|N|J|kg|m))?)(?=\s|$|،|\.)/g, (m, a, b) => `${a}\u2066${b}\u2069`)
    .split(/(\u2066[^\u2069]*\u2069)/).map((y, k) => k % 2 ? y : y.replace(/[^\u0600-\u06FF،؛():]*=[^\u0600-\u06FF،؛():]*/g, m => {
      const lead = m.match(/^\s*/)[0], trail = m.slice(lead.length).match(/[\s.:]*$/)[0], core = m.slice(lead.length, m.length - trail.length);
      return core ? `${lead}\u2066${core}\u2069${trail}` : m;
    })).join('')).join('');
}
const mkxT = t => (typeof qtext === 'function' ? qtext(mkxIso(t)) : esc(t));
const mkxF = t => `<code class="mkx-eq" dir="ltr">${esc(t)}</code>`;

const mkxVal = x => x === 1 ? 1 : x === .5 ? .5 : 0;              // ✓ = 1 · ½ = نصف · ✗ = 0
const mkxCls = v => v === 1 ? 'good' : v === .5 ? 'part' : v === 0 ? 'bad' : '';
// ما كتبه الطالب ورسمه: st.w[مفتاح] للنص (والخانة الثانية مفتاح#2)، st.d[مفتاح] للرسم، st.g[مفتاح] نتيجة التصحيح الآلي
const mkxW = (st, key) => (st.w && st.w[key]) || '';
function mkxHas(st, k) {
  if (k[0] === 'k' || k[0] === 'f') return !!String(st.a[k[0] + 'x' + k.slice(1)] || '').trim();
  return !!(mkxW(st, k).trim() || mkxW(st, k + '#2').trim() || (st.d && st.d[k] && st.d[k].length));
}
// تصحيح إجابة واحدة حسب نموذج الإجابة (mock-grade.js)؛ يرجع null إذا لم يكتب الطالب شيئاً
function mkxGradeKey(g, m, st, k) {
  if (typeof mkgLong !== 'function' || !mkxHas(st, k)) return null;
  const Q = mkxQ(g, m), t = k[0];
  if (t === 'k' || t === 'f') { const i = +k.slice(1), q = (t === 'k' ? Q.terms : Q.fill)[i]; return mkgShort(q[1], st.a[t + 'x' + i]); }
  if (t !== 'e') return null;
  const [qi, pi, si] = k.slice(1).split('.').map(Number), p = Q.ess[qi].p[pi], w1 = mkxW(st, k).trim(), w2 = mkxW(st, k + '#2').trim();
  if (p[0] === 'prob') return mkgStep(p[4][si], w1, w2);
  if (p[0] === 'gr') { const G = MKG_GR[p[3]]; return G ? mkgShape(st.d[k], G[2]) : null; }
  if (p[0] === 'qa') return mkgLong(p[3], w1);
  if (p[0] === 'what') return mkgWhat(p[3], p[4], w1, w2);
  if (p[0] === 'cmp') return mkgCmp(p[3][0][1], p[3][1][1], w1, w2);
  return null;
}
function mkxApply(g, m, st, k) {
  const r = mkxGradeKey(g, m, st, k); if (!r) return false;
  st.a[k] = r.v; (st.g = st.g || {})[k] = { v: r.v, why: r.why, hit: (r.hit || []).slice(0, 10), miss: (r.miss || []).slice(0, 10) };
  return true;
}
function mkxGradeAll(g, m, st) {
  const Q = mkxQ(g, m), one = k => { if (st.a[k] == null) mkxApply(g, m, st, k); };
  Q.terms.forEach((q, i) => one('k' + i)); Q.fill.forEach((q, i) => one('f' + i));
  Q.ess.forEach((E, qi) => mkxEssKeys(E, qi).forEach(one));
}

// مفاتيح أجزاء السؤال المقالي التي يقيّمها الطالب
function mkxEssKeys(E, qi) {
  const ks = [];
  E.p.forEach((p, pi) => { if (p[0] === 'prob') p[4].forEach((s, si) => ks.push(`e${qi}.${pi}.${si}`)); else ks.push(`e${qi}.${pi}`); });
  return ks;
}
function mkxScore(g, m, st) {
  const Q = mkxQ(g, m), a = st.a;
  let auto = 0, self = 0;
  Q.mcq.forEach((q, i) => { if (a['m' + i] === q[2]) auto++; });
  Q.tf.forEach((q, i) => { if (a['t' + i] === q[1]) auto++; });
  Q.terms.forEach((q, i) => { self += mkxVal(a['k' + i]); });
  Q.fill.forEach((q, i) => { self += mkxVal(a['f' + i]); });
  const es = Q.ess.map((E, qi) => { const ks = mkxEssKeys(E, qi), ok = ks.reduce((s, k) => s + mkxVal(a[k]), 0); return { s: ks.length ? 10 * ok / ks.length : 0, marked: ks.filter(k => a[k] != null).length, n: ks.length }; });
  const top3 = es.map((x, i) => [x.s, i]).sort((x, y) => y[0] - x[0]).slice(0, 3);
  const ess = top3.reduce((s, x) => s + x[0], 0), obj = auto + self, raw = obj + ess;
  const marked = Object.keys(a).filter(k => /^(k|f|e)\d/.test(k) && (a[k] === 0 || a[k] === .5 || a[k] === 1)).length;
  return { auto, self, obj, es, ess, raw, top: top3.map(x => x[1]), marked, total: Math.round(raw / 52 * 54 * 2) / 2 };
}
const mkxShown = (st, k, auto) => !!st.sub || (st.mode === 'learn' && (auto ? st.a[k] != null : !!st.a['r' + k]));

/* ---------- أجزاء الشاشة ---------- */
function mkxSelf(st, k, half = true) {
  const v = st.a[k], auto = st.g && st.g[k];
  const b = (val, t, c) => `<button class="${v === val ? 'on ' + c : ''}" data-act="mk-xself" data-k="${k}" data-v="${val}">${t}</button>`;
  return `<div class="mkx-self ${half ? 'h3' : ''}"><span>${auto ? 'عدّل الدرجة إن لزم:' : mkxHas(st, k) ? 'قيّم إجابتك:' : 'إن حللته على ورقة قيّم نفسك:'}</span>${b(1, '✓ صحيحة', 'ok')}${half ? b(.5, '½ ناقصة', 'part') : ''}${b(0, '✗ خطأ', 'no')}</div>`;
}
// نتيجة التصحيح الآلي تحت إجابة الطالب
function mkxAutoBox(st, k) {
  const r = st.g && st.g[k]; if (!r) return '';
  const cls = r.v === 1 ? 'ok' : r.v ? 'part' : 'no', t = r.v === 1 ? '✓ صحيحة' : r.v ? '½ ناقصة' : '✗ خطأ';
  const chips = (r.hit && r.hit.length ? `<span class="h">✓ ${r.hit.map(esc).join(' · ')}</span>` : '') + (r.miss && r.miss.length ? `<span class="m">ناقص: ${r.miss.map(esc).join(' · ')}</span>` : '');
  return `<div class="mkx-auto ${cls}"><b><i>${t}</i> التصحيح حسب نموذج الإجابة</b><small>${mkxT(r.why)}</small>${chips ? `<div class="mkx-kw">${chips}</div>` : ''}</div>`;
}
const mkxShowTxt = has => has ? '✔️ صحّح إجابتي' : '👁️ اكشف الإجابة';
function mkxReveal(st, k, inner, half = true) {
  if (mkxShown(st, k)) return `${mkxAutoBox(st, k)}<div class="mkx-ans"><span class="mkx-anst">📘 نموذج الإجابة</span>${inner}</div>${mkxSelf(st, k, half)}`;
  if (st.mode === 'learn') { const has = mkxHas(st, k); return `<button class="mkx-show ${has ? 'go' : ''}" data-act="mk-xshow" data-k="${k}">${mkxShowTxt(has)}</button>`; }
  return '';
}
// خانات الكتابة: سطور مثل ورقة الاختبار، والكتابة بالحبر الأزرق
function mkxTA(st, key, ph, sh) {
  const v = mkxW(st, key);
  if (sh && !v.trim()) return '<p class="mkx-empty">— لم تكتب إجابة هنا —</p>';
  return `<textarea class="mkx-ta" data-w="${key}" rows="2" dir="auto" placeholder="${esc(ph)}" aria-label="${esc(ph)}" ${sh ? 'disabled' : ''}>${esc(v)}</textarea>`;
}
function mkxLine(st, key, ph, sh) {
  const v = mkxW(st, key);
  if (sh && !v.trim()) return '<span class="mkx-empty">— لم تكتب —</span>';
  return `<input class="mkx-in mkx-line" data-w="${key}" value="${esc(v)}" dir="auto" placeholder="${esc(ph)}" aria-label="${esc(ph)}" ${sh ? 'disabled' : ''} autocomplete="off">`;
}
function mkxItem(g, m, st, k) {
  const Q = mkxQ(g, m), a = st.a, t = k[0], i = +k.slice(1);
  if (t === 'm') {
    const q = Q.mcq[i], v = a[k], sh = mkxShown(st, k, 1), L = ['أ', 'ب', 'ج', 'د'];
    const res = sh ? (v === q[2] ? '<span class="mkx-res ok">✓ إجابة صحيحة</span>' : v == null ? '<span class="mkx-res no">لم تُجب</span>' : '<span class="mkx-res no">✗ إجابة خاطئة</span>') : '';
    return `<div class="mkx-card ${sh ? (v === q[2] ? 'good' : 'bad') : ''}" id="mkx-${k}"><div class="mkx-q"><span class="mkx-n">${i + 1}</span><p>${mkxT(q[0])}</p></div>${mkxFig(q[3], 'شكل السؤال')}
      <div class="mkx-opts">${q[1].map((o, j) => { const cls = sh ? (j === q[2] ? 'right' : j === v ? 'wrong' : 'dim') : (j === v ? 'pick' : '');
        return `<button class="mkx-opt ${cls}" data-act="mk-xpick" data-k="${k}" data-v="${j}" ${sh ? 'disabled' : ''}><span class="l">${L[j]}</span><span class="o">${mkxT(o)}</span></button>`; }).join('')}</div>${res}</div>`;
  }
  if (t === 't') {
    const q = Q.tf[i], v = a[k], sh = mkxShown(st, k, 1);
    const b = (val, txt) => { const cls = sh ? (val === q[1] ? 'right' : val === v ? 'wrong' : 'dim') : (val === v ? 'pick' : ''); return `<button class="mkx-tfb ${cls}" data-act="mk-xtf" data-k="${k}" data-v="${val}" ${sh ? 'disabled' : ''}>${txt}</button>`; };
    const res = sh ? (v === q[1] ? '<span class="mkx-res ok">✓ صحيح</span>' : v == null ? `<span class="mkx-res no">لم تُجب · العبارة ${q[1] ? 'صحيحة' : 'خاطئة'}</span>` : `<span class="mkx-res no">✗ العبارة ${q[1] ? 'صحيحة' : 'خاطئة'}</span>`) : '';
    return `<div class="mkx-card ${sh ? (v === q[1] ? 'good' : 'bad') : ''}" id="mkx-${k}"><div class="mkx-q"><span class="mkx-n">${i + 1}</span><p>${mkxT(q[0])}</p></div>${mkxFig(q[2], 'شكل العبارة')}
      <div class="mkx-tf">${b(1, '✓ صحيحة')}${b(0, '✗ خطأ')}</div>${res}</div>`;
  }
  if (t === 'k' || t === 'f') {
    const q = (t === 'k' ? Q.terms : Q.fill)[i], sh = mkxShown(st, k), typed = a[t + 'x' + i] || '';
    const stem = t === 'f' ? mkxT(q[0]).replace('……', '<span class="mkx-gap">……</span>') : mkxT(q[0]);
    const inp = sh && !typed ? '<p class="mkx-empty">— لم تكتب إجابة هنا —</p>' : `<input class="mkx-in mkx-line" data-k="${t}x${i}" value="${esc(typed)}" dir="auto" placeholder="${t === 'k' ? 'اكتب المصطلح العلمي هنا' : 'اكتب الكلمة الناقصة هنا'}" ${sh ? 'disabled' : ''} autocomplete="off" aria-label="إجابتك">`;
    const v = a[k];
    return `<div class="mkx-card ${sh ? mkxCls(v) : ''}" id="mkx-${k}"><div class="mkx-q"><span class="mkx-n">${i + 1}</span><p>${stem}</p></div>${inp}
      ${mkxReveal(st, k, `<small>الإجابة</small><b>${mkxT(q[1])}</b>`, false)}</div>`;
  }
  if (t === 'e') {
    const [qi, pi] = k.slice(1).split('.').map(Number), p = Q.ess[qi].p[pi];
    if (p[0] === 'prob') {
      const steps = p[4].map((s, si) => { const sk = `${k}.${si}`, v = a[sk], ssh = mkxShown(st, sk);
        const num = s[1] && typeof mkgTargets === 'function' && mkgTargets(s[1]).length;
        return `<div class="mkx-step ${ssh ? mkxCls(v) : ''}" id="mkx-${sk}"><p class="mkx-sq"><b>${si + 1})</b> ${mkxT(s[0])}</p>
          <span class="mkx-wl">الحل:</span>${mkxTA(st, sk, 'اكتب القانون، ثم التعويض، ثم الناتج', ssh)}
          ${num ? `<div class="mkx-resl"><span>الناتج النهائي:</span>${mkxLine(st, sk + '#2', 'الرقم مع الوحدة', ssh)}</div>` : ''}
          ${mkxReveal(st, sk, `${s[1] ? mkxF(s[1]) : ''}${s[2] ? `<b class="mkx-note">${mkxT(s[2])}</b>` : ''}`)}</div>`; }).join('');
      return `<div class="mkx-card mkx-prob" id="mkx-${k}"><p class="mkx-lab">${esc(p[1])}</p><div class="mkx-pq">${mkxFig(p[3], 'شكل المسألة')}<p>${mkxT(p[2])}</p></div>${steps}</div>`;
    }
    const v = a[k], sh = mkxShown(st, k), cls = sh ? mkxCls(v) : '';
    let head, body, ans;
    if (p[0] === 'qa') {
      const lab = /علل/.test(p[1]) ? 'التعليل' : /فسر/.test(p[1]) ? 'التفسير' : 'الإجابة';
      head = `<p class="mkx-lab">${esc(p[1])}</p><p>${mkxT(p[2])}</p>`;
      body = `<span class="mkx-wl">${lab}:</span>${mkxTA(st, k, `اكتب ${lab} هنا`, sh)}`;
      ans = `<small>${lab}</small><b>${mkxT(p[3])}</b>`;
    } else if (p[0] === 'what') {
      head = `<p class="mkx-lab">${esc(p[1])}</p><p>${mkxT(p[2])}</p>`;
      body = `<span class="mkx-wl">ماذا يحدث:</span>${mkxTA(st, k, 'اكتب ماذا يحدث', sh)}<span class="mkx-wl">التفسير:</span>${mkxTA(st, k + '#2', 'اكتب التفسير', sh)}`;
      ans = `<small>الحدث</small><b>${mkxT(p[3])}</b><small>التفسير</small><b>${mkxT(p[4])}</b>`;
    } else if (p[0] === 'cmp') {
      head = `<p class="mkx-lab">${esc(p[1])} وجه المقارنة</p><p><b>${mkxT(p[2])}</b></p><div class="mkx-cmp-h"><span>${mkxT(p[3][0][0])}</span><i>مقابل</i><span>${mkxT(p[3][1][0])}</span></div>`;
      body = `<div class="mkx-cmpw">${mkxTA(st, k, 'إجابتك', sh)}${mkxTA(st, k + '#2', 'إجابتك', sh)}</div>`;
      ans = `<div class="mkx-cmp"><div><small>${mkxT(p[3][0][0])}</small><b>${mkxT(p[3][0][1])}</b></div><div><small>${mkxT(p[3][1][0])}</small><b>${mkxT(p[3][1][1])}</b></div></div>`;
    } else {
      const G = (typeof MKG_GR === 'object' && MKG_GR[p[3]]) || ['', ''], drew = !!(st.d && st.d[k] && st.d[k].length);
      head = `<p class="mkx-lab">${esc(p[1])} ارسم العلاقة البيانية بين:</p><p><b>${mkxT(p[2])}</b></p>`;
      body = `<div class="mkx-draw"><canvas class="mkx-cv" data-k="${k}" data-y="${esc(G[0])}" data-x="${esc(G[1])}" ${sh ? 'data-lock="1"' : ''} role="img" aria-label="لوحة الرسم: ارسم العلاقة بإصبعك على المحاور"></canvas>
        ${sh ? (drew ? '<span class="mkx-dcap">رسمك</span>' : '<p class="mkx-empty">— لم ترسم —</p>') : `<div class="mkx-dtools"><span>✍️ ارسم بإصبعك على المحاور</span><button data-act="mk-xundo" data-k="${k}">↶ تراجع</button><button data-act="mk-xclear" data-k="${k}">مسح</button></div>`}</div>`;
      ans = mkxFig(p[3], 'الرسم البياني في نموذج الإجابة');
    }
    return `<div class="mkx-card ${cls}" id="mkx-${k}">${head}${body}${mkxReveal(st, k, ans)}</div>`;
  }
  return '';
}
function mkxResult(g, m, st) {
  const R = mkxScore(g, m, st), pct = R.total / 54;
  const msg = pct >= .9 ? 'ممتاز! أنت جاهز للفاينال 🏆' : pct >= .75 ? 'أداء رائع، راجع أخطاءك القليلة 💪' : pct >= .5 ? 'جيد، راجع الأسئلة التي أخطأت فيها 📚' : 'لا بأس، راجع الدروس ثم أعد المحاولة 🔁';
  const C = 2 * Math.PI * 52, off = C * (1 - Math.min(1, pct));
  return `<section class="mkx-result" id="mkx-result">
    <div class="mkx-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" stroke="rgba(255,255,255,.12)"/><circle cx="60" cy="60" r="52" stroke="url(#mkxg)" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 60 60)"/>
      <defs><linearGradient id="mkxg"><stop offset="0" stop-color="#22C55E"/><stop offset="1" stop-color="#5CC8FF"/></linearGradient></defs></svg>
      <div><b>${mkNum(R.total)}</b><small>من 54</small></div></div>
    <p class="mkx-msg">${msg}</p>
    <div class="mkx-brk"><span><b>${mkNum(R.obj)}</b><small>الموضوعي من 22</small></span><span><b>${mkNum(R.ess)}</b><small>المقالي من 30</small></span><span><b>${R.auto}</b><small>اختيار وصواب من 11</small></span></div>
    <p class="mkx-note2">المقالي يُحسب بأفضل 3 أسئلة. صحّح التطبيق إجاباتك المكتوبة ورسوماتك حسب نموذج الإجابة؛ راجع كل إجابة بالأسفل، وعدّل الدرجة بزر ✓ أو ½ أو ✗ إن لزم، والدرجة تتحدّث مباشرة.</p>
    <div class="mkx-acts"><button class="btn" data-act="mk-xreset" data-g="${g}" data-m="${m}">🔁 أعد الاختبار</button><button class="btn" data-go="mockm:${g}:${m}">📄 نموذج الإجابة</button></div>
  </section>`;
}
function mkxIntro(g, m) {
  const D = MK_DATA[g], best = mkBest(g, m);
  return `<section class="mkx-intro" style="--mc:${MK_C[m - 1]}">
    <span class="mkx-medal">${MK_EM[m - 1]}</span>
    <small>${esc(D.name)} · الفصل الدراسي الأول</small>
    <h1>النموذج المتوقع ${MK_ORD[m - 1]}</h1><p class="mkx-sub">${esc(D.models[m - 1])}</p>
    <div class="mk-stats"><span><b>54</b><small>الدرجة</small></span><span><b>2:15</b><small>الزمن</small></span><span><b>22</b><small>موضوعي</small></span><span><b>3 من 4</b><small>مقالي</small></span></div>
    ${best != null ? `<p class="mkx-best">🏅 أفضل نتيجة لك: <b>${mkNum(best)} من 54</b></p>` : ''}
    <button class="mkx-mode main" data-act="mk-xstart" data-mode="exam"><span>⏱️</span><b>اختبار حقيقي بالوقت</b><small>ساعتان وربع، والإجابات تظهر بعد التسليم</small></button>
    <button class="mkx-mode" data-act="mk-xstart" data-mode="learn"><span>✍️</span><b>تدرّب مع التصحيح الفوري</b><small>تعرف إجابة كل سؤال مباشرة بعد حلّه</small></button>
    <button class="mkx-link" data-go="mockm:${g}:${m}">📄 نموذج الإجابة كما في الملف</button>
  </section>`;
}
function vMockX(g, m) {
  m = +m; const D = MK_DATA[g], Q = mkxQ(g, m);
  if (!D || !Q) return vMock();
  const st = mkxGet(g, m);
  const top = (chip) => `<div class="mk-top" style="--mc:${MK_C[m - 1]}"><button class="circle" data-act="back" aria-label="رجوع">${icon('back')}</button>
      <div class="t"><b>${MK_EM[m - 1]} النموذج ${MK_ORD[m - 1]}</b><small>${st ? (st.mode === 'exam' ? 'اختبار بالوقت' : 'تدريب') + ' · ' : ''}${esc(D.short)}</small></div>${chip}</div>`;
  if (!st) return `<div class="view push mk mkx">${top('')}${mkxIntro(g, m)}</div>`;
  const R = mkxScore(g, m, st);
  const chip = st.mode === 'exam' && !st.sub ? `<span class="mk-pc mkx-timer" id="mkx-timer">⏱ ${mkxClock(g, m, st)}</span>` : `<span class="mk-pc" id="mkx-chip">${mkNum(R.total)} / 54</span>`;
  const keys = (pre, n) => Array.from({ length: n }, (_, i) => mkxItem(g, m, st, pre + i)).join('');
  const sub = (t, d) => `<div class="mkx-sub-h"><b>${t}</b><span>${d}</span></div>`;
  const ess = Q.ess.map((E, qi) => `<section class="mkx-ess" id="mkx-q${qi}">${sub(`السؤال ${MKX_ORD[qi]}: ${esc(E.t)}`, '10 درجات')}
      ${E.p.map((p, pi) => mkxItem(g, m, st, `e${qi}.${pi}`)).join('')}</section>`).join('');
  const answered = Q.mcq.filter((q, i) => st.a['m' + i] != null).length + Q.tf.filter((q, i) => st.a['t' + i] != null).length;
  const sw = st.sub ? '' : `<button class="mkx-switch" data-act="mk-xswitch" data-g="${g}" data-m="${m}">${st.mode === 'exam' ? '✍️ غيّر إلى: تدرّب مع التصحيح الفوري' : '⏱️ غيّر إلى: اختبار حقيقي بالوقت'}</button>`;
  return `<div class="view push mk mkx" style="--mc:${MK_C[m - 1]}">${top(chip)}
    ${st.sub ? mkxResult(g, m, st) : `<p class="mk-hint">${st.mode === 'exam' ? '⏱️ اكتب إجاباتك في الأماكن المخصّصة وارسم العلاقات البيانية بإصبعك على المحاور. بعد التسليم يصحّح التطبيق إجاباتك حسب نموذج الإجابة.' : '✍️ تدريب: الاختيار والصواب يُصحَّحان فوراً. اكتب إجابتك ثم اضغط «صحّح إجابتي» لتقارنها بنموذج الإجابة.'}</p>`}
    ${sw}
    <div class="mkx-grp"><b>المجموعة الأولى: الأسئلة الموضوعية (إجبارية)</b><span>22 درجة</span></div>
    ${sub('السؤال الأول (أ): ضع علامة (✓) في المربع الواقع أمام أنسب إجابة:', '5 درجات')}${keys('m', Q.mcq.length)}
    ${sub('السؤال الأول (ب): ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام غير الصحيحة:', '6 درجات')}${keys('t', Q.tf.length)}
    ${sub('السؤال الثاني (أ): اكتب الاسم أو المصطلح العلمي الدال على كل عبارة:', '5 درجات')}${keys('k', Q.terms.length)}
    ${sub('السؤال الثاني (ب): أكمل العبارات التالية بما يناسبها علمياً:', '6 درجات')}${keys('f', Q.fill.length)}
    <div class="mkx-grp two"><b>المجموعة الثانية: الأسئلة المقالية (أجب عن ثلاثة أسئلة فقط من الأربعة)</b><span>30 درجة</span></div>
    ${ess}
    ${st.sub ? `<button class="mkx-totop" data-act="mk-xtop">⬆️ العودة إلى نتيجتك: ${mkNum(R.total)} من 54</button>`
      : `<button class="mkx-submit" data-act="mk-xsub" data-g="${g}" data-m="${m}">${st.mode === 'exam' ? `✅ سلّم الاختبار <small>(أجبت ${answered} من 11 سؤال اختيار وصواب)</small>` : '✅ أنهيت التدريب، اعرض درجتي'}</button>${sw}`}
  </div>`;
}
function mkxClock(g, m, st) {
  const left = Math.max(0, MKX_TIME - Math.floor((Date.now() - st.t0) / 1000));
  const h = Math.floor(left / 3600), mm = Math.floor(left % 3600 / 60), ss = left % 60;
  return `${h}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
let mkxTick = 0;
function mkxAfterRender(top) {
  if (mkxTick) { clearInterval(mkxTick); mkxTick = 0; }
  if (!top || top.type !== 'mockx') return;
  if (typeof mkgAfter === 'function') mkgAfter();
  const g = top.k, m = +top.i, st = mkxGet(g, m);
  if (!st || st.sub || st.mode !== 'exam') return;
  const run = () => {
    const el = document.getElementById('mkx-timer'), s = mkxGet(g, m);
    if (!el || !s || s.sub) { clearInterval(mkxTick); mkxTick = 0; return; }
    if (Date.now() - s.t0 >= MKX_TIME * 1000) { clearInterval(mkxTick); mkxTick = 0; mkxSubmit(g, m, 'انتهى الوقت! تم تسليم الاختبار تلقائياً ⏱️'); return; }
    el.textContent = '⏱ ' + mkxClock(g, m, s);
    el.classList.toggle('low', MKX_TIME - (Date.now() - s.t0) / 1000 < 600);
  };
  run(); mkxTick = setInterval(run, 1000);
}
function mkxSubmit(g, m, msg) {
  const st = mkxGet(g, m); if (!st || st.sub) return;
  mkxGradeAll(g, m, st);                                                 // تصحيح كل ما كتبه الطالب ورسمه حسب نموذج الإجابة
  st.sub = Date.now(); mkxPut(g, m, st);
  const d = mkDone(), xs = (d[g] || []).filter(x => x !== m); xs.push(m); d[g] = xs.sort(); store.set('mkDone', d);
  const total = mkxScore(g, m, st).total;
  mkSetBest(g, m, total);
  // نقاط لوحة المتصدرين: الدرجة من 54 في الاختبار بالوقت، ونصفها في التدريب (supabase-leaderboard.sql)
  if (db && USER && PROFILE && !ADMIN && PROFILE.grade === g) {
    db.rpc('log_mock', { p_model: m, p_score: total, p_timed: st.mode !== 'learn' }).then(r => { if (!r.error && typeof lbDirty === 'function') lbDirty(); }, () => {});
    msg = `${msg ? msg + ' · ' : ''}+${Math.round(st.mode === 'learn' ? total / 2 : total)} نقطة في لوحة المتصدرين 🏆`;
  }
  render(false); window.scrollTo({ top: 0, behavior: 'smooth' });
  if (msg) toast(msg);
}
// يحدّث سؤالاً واحداً ودرجة الشاشة بدل إعادة رسم الصفحة كلها
function mkxRefresh(g, m, k) {
  const st = mkxGet(g, m); if (!st) return;
  const host = k[0] === 'e' && k.split('.').length === 3 ? k.split('.').slice(0, 2).join('.') : k;
  const el = document.getElementById('mkx-' + host);
  if (el) { el.outerHTML = mkxItem(g, m, st, host); if (typeof mkgAfter === 'function') mkgAfter(); }
  const R = mkxScore(g, m, st), chip = document.getElementById('mkx-chip');
  if (chip) chip.textContent = `${mkNum(R.total)} / 54`;
  const res = document.getElementById('mkx-result');
  if (res) { res.outerHTML = mkxResult(g, m, st); mkSetBest(g, m, R.total); }
  const tt = document.querySelector('.mkx-totop'); if (tt) tt.textContent = `⬆️ العودة إلى نتيجتك: ${mkNum(R.total)} من 54`;
}
function mkxAct(act, el) {
  const top = S.stack[S.stack.length - 1];
  const g = el.dataset.g || (top && top.k), m = +(el.dataset.m || (top && top.i));
  if (!MK_DATA[g] || !mkxQ(g, m)) return;
  let st = mkxGet(g, m);
  const k = el.dataset.k, v = el.dataset.v != null ? +el.dataset.v : null;
  if (act === 'mk-xstart') { if (el.closest('.sheet')) closeSheet(); mkxPut(g, m, { mode: el.dataset.mode === 'exam' ? 'exam' : 'learn', t0: Date.now(), a: {}, sub: 0 }); render(); return; }
  // تغيير الطريقة أثناء الحل: من الاختبار بالوقت إلى التدريب (تبقى الإجابات)، أو من التدريب إلى اختبار جديد بالوقت
  if (act === 'mk-xswitch' && st && !st.sub) {
    sheet(st.mode === 'exam'
      ? `<div class="lw-done"><div class="em">✍️</div><h2>تحويل إلى التدريب مع التصحيح الفوري؟</h2><p>يتوقف الوقت، وتبقى كل إجاباتك التي كتبتها، وتعرف إجابة كل سؤال مباشرة بعد حلّه.</p>
        <button class="btn primary wide" data-act="mk-xtolearn" data-g="${g}" data-m="${m}">نعم، حوّل إلى التدريب</button>
        <button class="btn wide" data-act="mk-xresetok" data-g="${g}" data-m="${m}" style="margin-top:8px">ابدأ من جديد واختر الطريقة</button>
        <button class="btn wide" data-act="close" style="margin-top:8px">إلغاء</button></div>`
      : `<div class="lw-done"><div class="em">⏱️</div><h2>بدء اختبار حقيقي بالوقت؟</h2><p>يبدأ اختبار جديد مدته ساعتان وربع، وتُمسح إجاباتك في التدريب لأن بعض الإجابات ظهرت لك.</p>
        <button class="btn primary wide" data-act="mk-xstart" data-mode="exam" data-g="${g}" data-m="${m}">نعم، ابدأ الاختبار بالوقت</button>
        <button class="btn wide" data-act="close" style="margin-top:8px">إلغاء</button></div>`);
    return;
  }
  if (act === 'mk-xtolearn' && st && !st.sub) { closeSheet(); st.mode = 'learn'; mkxPut(g, m, st); render(); toast('صار الحل تدريباً مع التصحيح الفوري، وإجاباتك محفوظة'); return; }
  if (act === 'mk-xreset') {
    sheet(`<div class="lw-done"><div class="em">🔁</div><h2>إعادة الاختبار؟</h2><p>ستُمسح إجاباتك في هذا النموذج وتبدأ من جديد. أفضل نتيجة لك تبقى محفوظة.</p>
      <button class="btn primary wide" data-act="mk-xresetok" data-g="${g}" data-m="${m}">نعم، أعد الاختبار</button><button class="btn wide" data-act="close" style="margin-top:8px">إلغاء</button></div>`);
    return;
  }
  if (act === 'mk-xresetok') { closeSheet(); store.set(mkxKey(g, m), null); render(); return; }
  if (act === 'mk-xtop') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (!st) return;
  if (act === 'mk-xsub') {
    if (st.mode === 'learn') return mkxSubmit(g, m);
    const Q = mkxQ(g, m), n = Q.mcq.filter((q, i) => st.a['m' + i] != null).length + Q.tf.filter((q, i) => st.a['t' + i] != null).length;
    sheet(`<div class="lw-done"><div class="em">✅</div><h2>تسليم الاختبار؟</h2><p>أجبت ${n} من 11 سؤال اختيار وصواب.${n < 11 ? ' الأسئلة التي لم تُجب عنها تُحسب خطأ.' : ''}<br>بعد التسليم يصحّح التطبيق إجاباتك المكتوبة ورسوماتك حسب نموذج الإجابة، وتظهر لك كل الإجابات.</p>
      <button class="btn primary wide" data-act="mk-xsubok" data-g="${g}" data-m="${m}">نعم، سلّم الاختبار</button><button class="btn wide" data-act="close" style="margin-top:8px">أكمل الحل</button></div>`);
    return;
  }
  if (act === 'mk-xsubok') { closeSheet(); mkxSubmit(g, m, 'تم التسليم وصُحّحت إجاباتك! راجعها بالأسفل'); return; }
  if (!k) return;
  if (act === 'mk-xpick' || act === 'mk-xtf') {
    if (st.sub || (st.mode === 'learn' && st.a[k] != null)) return;
    st.a[k] = v; mkxPut(g, m, st); mkxRefresh(g, m, k);
    if (st.mode === 'learn' && navigator.vibrate) { const Q = mkxQ(g, m), q = k[0] === 'm' ? Q.mcq[+k.slice(1)] : Q.tf[+k.slice(1)]; if (v !== (k[0] === 'm' ? q[2] : q[1])) try { navigator.vibrate(60); } catch (e) {} }
    return;
  }
  if (act === 'mk-xshow') { if (st.a[k] == null) mkxApply(g, m, st, k); st.a['r' + k] = 1; mkxPut(g, m, st); mkxRefresh(g, m, k); return; }
  if (act === 'mk-xundo' || act === 'mk-xclear') { if (typeof mkgUndo === 'function') mkgUndo(k, act === 'mk-xclear'); mkxBtnSync(el); return; }
  if (act === 'mk-xself') { st.a[k] = st.a[k] === v ? null : v; if (st.a[k] == null) delete st.a[k]; mkxPut(g, m, st); mkxRefresh(g, m, k); return; }
}
// في التدريب: زر «صحّح إجابتي» يظهر بدل «اكشف الإجابة» بمجرد أن يكتب الطالب أو يرسم
function mkxBtnSync(el) {
  const top = S.stack[S.stack.length - 1]; if (!top || top.type !== 'mockx' || !el || !el.closest) return;
  const st = mkxGet(top.k, +top.i), box = el.closest('.mkx-step') || el.closest('.mkx-card'); if (!st || !box) return;
  const b = [...box.children].find(x => x.classList.contains('mkx-show')); if (!b) return;
  const has = mkxHas(st, b.dataset.k); b.classList.toggle('go', has); b.textContent = mkxShowTxt(has);
}
// ما يكتبه الطالب يُحفظ على الجهاز أولاً بأول دون إعادة رسم الشاشة
document.addEventListener('input', e => {
  const t = e.target; if (!t.dataset || (t.dataset.w == null && !(t.classList && t.classList.contains('mkx-in')))) return;
  const top = S.stack[S.stack.length - 1]; if (!top || top.type !== 'mockx') return;
  const st = mkxGet(top.k, +top.i); if (!st) return;
  if (t.dataset.w != null) { st.w = st.w || {}; const v = t.value.slice(0, 2000); if (v.trim()) st.w[t.dataset.w] = v; else delete st.w[t.dataset.w]; }
  else st.a[t.dataset.k] = t.value.slice(0, 120);
  mkxPut(top.k, +top.i, st);
  if (t.tagName === 'TEXTAREA' && typeof mkgGrow === 'function') mkgGrow(t);
  mkxBtnSync(t);
});
