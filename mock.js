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
const mkGrade = () => MK.g && MK_DATA[MK.g] ? MK.g : MK_DATA[S.grade] ? S.grade : 'g11';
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
    <span class="t"><span class="mk-new">جديد · ليلة الامتحان</span><b>نماذج اختبارات فاينال تجريبية</b><small>${n ? `راجعت ${ar(n)} من 5 نماذج` : '5 نماذج متوقعة محلولة بالكامل'} · ${esc(D.short)}</small></span>
    <span class="qb-go">افتح ${icon('chev')}</span></button>`;
}

/* ---------- صفحة النماذج ---------- */
function vMock() {
  const g = mkGrade(), D = MK_DATA[g], done = mkDone()[g] || [];
  const pct = Math.round(done.length / D.models.length * 100);
  const card = (t, i) => {
    const m = i + 1, ok = done.includes(m);
    return `<button class="mk-model ${ok ? 'ok' : ''}" data-go="mockm:${g}:${m}" style="--mc:${MK_C[i]}">
      <span class="mk-medal">${MK_EM[i]}</span>
      <span class="t"><small>النموذج المتوقع ${MK_ORD[i]}</small><b>${esc(t)}</b>
        <span class="mk-meta"><span>52 درجة</span><span>${ar(mkPages(g, m))} صفحات مع الحل</span></span></span>
      <span class="mk-st">${ok ? '✓ راجعته' : 'ابدأ'}</span></button>`;
  };
  return `<div class="view push mk">${navBar()}
    <section class="mk-hero">
      <div class="mk-seg" role="tablist" aria-label="اختر الصف">${Object.keys(MK_DATA).map(k => `<button role="tab" aria-selected="${k === g}" class="${k === g ? 'on' : ''}" data-act="mk-g" data-k="${k}">${esc(MK_DATA[k].short)}</button>`).join('')}</div>
      <span class="mk-ic">${MK_ART}</span>
      <span class="mk-base">${esc(D.base)}</span>
      <h1>نماذج اختبارات فاينال تجريبية</h1>
      <p>5 نماذج متوقعة في مادة الفيزياء<br>${esc(D.name)} · الفصل الدراسي الأول<br>مطابقة 100% لهيكل وتوزيع درجات الاختبار الرسمي لوزارة التربية</p>
      <div class="mk-stats"><span><b>5</b><small>نماذج متكاملة</small></span><span><b>52</b><small>درجة لكل نموذج</small></span><span><b>2:15</b><small>الزمن</small></span><span><b>100%</b><small>محلولة</small></span></div>
      <div class="mk-dist"><span>📝 الموضوعي: <b>22 درجة</b></span><span>✍️ المقالي (3 من 4): <b>30 درجة</b></span><span dir="ltr">${D.consts}</span></div>
    </section>
    <div class="mk-prog"><div class="mk-prog-t"><b>تقدّمك في المراجعة</b><span>${ar(done.length)} من 5</span></div><span class="mk-bar"><i style="width:${pct}%"></i></span></div>
    <h2 class="sec">النماذج الخمسة <small>كل نموذج مع نموذج الإجابة</small></h2>
    <div class="mk-list">${D.models.map(card).join('')}</div>
    <button class="mk-cover" data-act="mk-zoom" data-g="${g}" data-m="0" data-p="1"><img src="${mkSrc(g, 0)}" width="1191" height="1576" alt="" loading="lazy" decoding="async"><span><b>غلاف النماذج</b><small>معلومات النماذج وتوزيع الدرجات</small></span>${icon('chev')}</button>
    <div class="mk-units"><b>الوحدات المشمولة</b><div>${D.units.map(u => `<span>${esc(u)}</span>`).join('')}</div></div>
    <p class="mk-tip">💡 حل النموذج على ورقة أولاً بدون النظر إلى الإجابات، ثم صحّح نفسك من نموذج الإجابة.</p>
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
  if (act === 'mk-g') { MK.g = el.dataset.k; render(false); }
  else if (act === 'mk-done') {
    const g = el.dataset.g, m = +el.dataset.m, d = mkDone(), xs = (d[g] || []).filter(x => x !== m);
    const on = !mkIsDone(g, m); if (on) xs.push(m);
    d[g] = xs.sort(); store.set('mkDone', d); render(false);
    toast(on ? (xs.length === 5 ? 'أحسنت! راجعت النماذج الخمسة كلها 🏆' : 'أحسنت! تم حفظ تقدّمك') : 'تم إلغاء العلامة');
  }
  else if (act === 'mk-zoom') mkZoom(el.dataset.g, +el.dataset.m, +el.dataset.p);
  else if (act === 'mk-zclose') mkZoomClose();
  else if (act === 'mk-znext') mkZoomGo(1);
  else if (act === 'mk-zprev') mkZoomGo(-1);
  else if (act === 'mk-zin') mkZoomBy(1.6);
  else if (act === 'mk-zout') mkZoomBy(1 / 1.6);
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
