'use strict';
/* «جهّزني للفاينال» — المراجعة النهائية التفاعلية للعاشر والحادي عشر والثاني عشر (7 ديسمبر 2026، طلب المعلم).
   بطاقة في الرئيسية تحت القرص الدوّار مباشرة (طلاب الصفوف الثلاثة)، وصفحة أقسام (fn)، وجولة أسئلة (fnx).
   كل أسئلة ملف المعلم لكل صف (final-q10.js → FNQ10، final-q11.js → FNQ11، final-q12.js → FNQ12) اختيار من متعدد: الطالب لا يكتب شيئاً.
   ترتيب الأسئلة وترتيب الاختيارات عشوائي في كل جولة. «ماذا يحدث» خطوتان: الحدث ثم التفسير.
   الحالة لكل صف وحده (FN_CFG): pt.fn10 / pt.fn11 / pt.fn12 (آخر نتيجة لكل سؤال m[id] = 1 صح / 0 خطأ، وأفضل نتيجة)،
   و pt.fn10run / pt.fn11run / pt.fn12run (الجولة الحالية لتُستأنف). يظهر القسم فقط إن كان له أسئلة في ملف الصف.
   Uses: S, store, esc, icon, navBar, go, render, toast, ring, QCOL, starRow, stars, visit. */

const FN_SEC = [
  { k: 't', t: 'المصطلح العلمي', s: 'اختر المصطلح الصحيح', em: '🔤', c: '#38BDF8' },
  { k: 'w', t: 'ماذا يحدث؟', s: 'الحدث ثم التفسير', em: '💥', c: '#FF8A4C' },
  { k: 'r', t: 'علّل', s: 'اختر السبب الصحيح', em: '🧠', c: '#A78BFA' },
  { k: 'f', t: 'العوامل', s: 'ما يتوقف عليه كل مقدار', em: '🧩', c: '#2BD4B0' },
  { k: 'c', t: 'قارن', s: 'اختر المقارنة الصحيحة', em: '⚖️', c: '#FFB020' },
  { k: 'p', t: 'متى يُبذل شغل؟', s: 'حدد من الصورة', em: '🖼️', c: '#60A5FA' },
  { k: 'a', t: 'تطبيقات حياتية من وطني', s: 'مواقف من الكويت', em: '🏙️', c: '#A3E635' },
  { k: 'g', t: 'العلاقات البيانية', s: 'اختر الرسم الصحيح', em: '📈', c: '#FF5C8A' },
];
const FN_L = ['أ', 'ب', 'ج', 'د'];
const FN_SHAPES = ['up', 'flat', 'inv', 'down'];
const FN_CFG = { g10: { d: 'FNQ10', st: 'fn10', run: 'fn10run' }, g11: { d: 'FNQ11', st: 'fn11', run: 'fn11run' }, g12: { d: 'FNQ12', st: 'fn12', run: 'fn12run' } };
const FN_ART = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="21" cy="27" r="16" fill="#24104A" stroke="#FF5C8A" stroke-width="2.6"/><circle cx="21" cy="27" r="10" fill="none" stroke="#A78BFA" stroke-width="2.6"/><circle cx="21" cy="27" r="4.2" fill="#FFD27A"/>
  <path d="M22.5 25.5 40 8" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><path d="M35 6.5h6.5V13" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M41 26l1.4 2.8 3 .5-2.2 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.2-2.1 3-.5z" fill="#FFD27A"/></svg>`;

/* ---------- نقاط لوحة المتصدرين: كل إجابة تُرسل على دفعات إلى log_final (supabase-leaderboard.sql) ---------- */
const FN_LOGQ = []; let FN_LOGT = 0;
function fnLog(id, ok) {
  if (!db || !USER || !PROFILE || ADMIN || PROFILE.grade !== S.grade) return;
  FN_LOGQ.push({ q: String(id), ok: !!ok });
  clearTimeout(FN_LOGT); FN_LOGT = setTimeout(fnLogFlush, 4000);
  if (FN_LOGQ.length >= 30) fnLogFlush();
}
function fnLogFlush() {
  clearTimeout(FN_LOGT);
  if (!FN_LOGQ.length || !db || !USER) return;
  db.rpc('log_final', { p: FN_LOGQ.splice(0, 60) }).then(r => { if (r && !r.error && typeof lbDirty === 'function') lbDirty(); }, () => {});
  if (FN_LOGQ.length) FN_LOGT = setTimeout(fnLogFlush, 1000);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') fnLogFlush(); });
addEventListener('pagehide', fnLogFlush);

/* ---------- البيانات والحالة ---------- */
let FN_ALL = null, FN_MAP = null, FN_FOR = null;
const fnCfg = () => FN_CFG[S.grade] || null;
const fnD = () => { const c = fnCfg(); return (c && window[c.d]) || null; };
function fnData() {
  if (FN_ALL && FN_FOR === S.grade) return FN_ALL;
  const D = fnD(); if (!D) { FN_ALL = FN_MAP = FN_FOR = null; return []; }
  FN_ALL = []; FN_MAP = {}; FN_FOR = S.grade;
  FN_SEC.forEach(s => (D[s.k] || []).forEach((q, i) => { const x = Object.assign({ id: s.k + (i + 1), s: s.k }, q); FN_ALL.push(x); FN_MAP[x.id] = x; }));
  return FN_ALL;
}
const fnQ = id => (fnData(), FN_MAP && FN_MAP[id]);
const fnSec = k => FN_SEC.find(s => s.k === k) || FN_SEC[0];
const fnSecs = () => { const D = fnD() || {}; return FN_SEC.filter(s => (D[s.k] || []).length); };
const fnOn = () => !!fnCfg() && fnData().length > 0;
function fnSt() { const c = fnCfg(), v = c ? store.get(c.st, null) : null; return Object.assign({ m: {}, best: null, runs: 0 }, v && typeof v === 'object' ? v : {}); }
const fnSaveSt = st => { const c = fnCfg(); if (c) store.set(c.st, st); };
function fnRun() { const c = fnCfg(), r = c ? store.get(c.run, null) : null; return r && Array.isArray(r.ids) && r.ids.length && r.ids.every(id => fnQ(id)) ? r : null; }
const fnSaveRun = r => { const c = fnCfg(); if (c) store.set(c.run, r); };
// اختيارات السؤال بترتيبها الأصلي (الأول هو الصحيح): عددها 4 عادة، و2 في أسئلة الصور
function fnOpts(q, step) {
  if (q.s === 'g') return [q.a, ...(q.o || ((fnD() || {}).shapes || FN_SHAPES).filter(x => x !== q.a)).slice(0, 3)];
  return step === 2 ? [q.b, ...q.p] : [q.a, ...q.o];
}
const fnRange = n => Array.from({ length: n }, (_, i) => i);
function fnShuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function fnStats(list) {
  const m = fnSt().m, L = list || fnData(); let ok = 0, no = 0;
  L.forEach(q => { if (m[q.id] === 1) ok++; else if (m[q.id] === 0) no++; });
  return { n: L.length, ok, no, fresh: L.length - ok - no, pct: L.length ? Math.round(ok / L.length * 100) : 0 };
}
const fnQWord = n => n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالان' : n <= 10 ? `${n} أسئلة` : `${n} سؤالاً`;
// ما بين علامتي ` ` معادلة (code): تُكتب من اليسار إلى اليمين، وتتحول ÷ إلى كسر و√ إلى جذر والحروف السفلية تلقائياً.
const fnT = s => String(s).split('`').map((x, i) => i % 2 ? `<code>${esc(x)}</code>` : esc(x)).join('');

/* ---------- الرسوم البيانية (اختيارات قسم العلاقات البيانية) ---------- */
function fnLbl(s) {
  const SUB = { '₀': '0', 'ₓ': 'x', 'ᵧ': 'y', '₁': '1', '₂': '2' };
  let base = '', sub = '', post = '';
  [...String(s)].forEach(ch => { if (SUB[ch]) sub += SUB[ch]; else if (!sub) base += ch; else post += ch; });
  const m = /^(.+)_(.+)$/.exec(base); if (m) { base = m[1]; sub = m[2] + sub; }
  return esc(base) + (sub ? `<tspan class="sb" dy="4">${esc(sub)}</tspan>` : '') + (sub && post ? `<tspan dy="-4">${esc(post)}</tspan>` : '');
}
const FN_CSH = ['U', 'hump', 'flatc', 'upc', 'ex', 'exs', 'exd', 'exl'];
// رسوم البندول (محور y في المنتصف) ورسم تبادل الطاقة
function fnGraphC(q, shape) {
  const cx = 80, oy = 96, par = (f, a, b) => { const p = []; for (let i = 0; i <= 24; i++) { const x = a + (b - a) * i / 24; p.push(`${x.toFixed(1)} ${f(x).toFixed(1)}`); } return 'M' + p.join('L'); };
  const U = x => oy - 70 * Math.pow((x - cx) / 46, 2), H = x => 26 + 70 * Math.pow((x - cx) / 46, 2);
  const lb = (x, y, s, c, a = 'start') => `<text x="${x}" y="${y}" class="lb" fill="${c}" text-anchor="${a}">${s}</text>`;
  const G = '#3EDC8E', A = '#FFB547', R = '#FF5C5C';
  let cv = '';
  if (shape === 'U') cv = `<path class="cv" d="${par(U, 34, 126)}"/>`;
  else if (shape === 'hump') cv = `<path class="cv" d="${par(H, 34, 126)}"/>`;
  else if (shape === 'flatc') cv = `<path class="cv" d="M30 46H130"/>`;
  else if (shape === 'upc') cv = `<path class="cv" d="M30 90L130 26"/>`;
  else {
    const kU = shape === 'exs', lin = shape === 'exl';
    const ke = lin ? 'M34 96L126 26' : par(kU ? U : H, 34, 126), pe = lin ? 'M34 26L126 96' : par(kU ? H : U, 34, 126);
    const me = shape === 'exd' ? 'M34 18L126 58' : 'M34 22H126';
    cv = `<path class="cv3" d="${me}"/><path class="cv" d="${pe}"/><path class="cv2" d="${ke}"/>
      ${lb(28, 20, 'ME', A, 'end')}${lb(28, kU ? 92 : 44, 'PE', R, 'end')}${lb(28, kU ? 44 : 92, 'KE', G, 'end')}`;
  }
  return `<svg class="fn-g" viewBox="-8 0 160 112" dir="ltr" role="img" aria-label="رسم بياني"><path class="ax" d="M${cx} ${oy + 4}V10M${cx - 4} 15l4-6 4 6M12 ${oy}H146M140 ${oy - 4}l6 4-6 4"/>${cv}
    <text x="${cx + 6}" y="16">${fnLbl(q.y)}</text><text x="144" y="${oy + 15}" text-anchor="end">${fnLbl(q.x)}</text></svg>`;
}
function fnGraph(q, shape) {
  if (FN_CSH.includes(shape)) return fnGraphC(q, shape);
  const down = shape === 'down', ox = 24, oy = down ? 58 : 96, x2 = 140;
  const axes = down
    ? `<path class="ax" d="M${ox} 104V10M${ox - 4} 15l4-6 4 6M${ox - 4} 99l4 6 4-6M${ox} ${oy}H${x2}M${x2 - 6} ${oy - 4}l6 4-6 4"/>`
    : `<path class="ax" d="M${ox} ${oy}V10M${ox - 4} 15l4-6 4 6M${ox} ${oy}H${x2}M${x2 - 6} ${oy - 4}l6 4-6 4"/>`;
  let cv = '', lv = '';
  if (shape === 'up') cv = `<path class="cv" d="M${ox} ${oy}L118 26"/>`;
  else if (shape === 'flat') { cv = `<path class="cv" d="M${ox} 48H128"/>`; if (q.v) lv = `<text x="${ox - 4}" y="52" text-anchor="end" class="v">${fnLbl(q.v)}</text>`; }
  else if (shape === 'inv') { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(`${(34 + 94 * t).toFixed(1)} ${(oy - 74 * (.12 / (t + .12))).toFixed(1)}`); } cv = `<path class="cv" d="M${pts.join('L')}"/>`; }
  else if (shape === 'dec') cv = `<path class="cv" d="M${ox} 26L122 ${oy}"/>`;
  else if (shape === 'upi') cv = `<path class="cv" d="M${ox} 70L124 26"/>`;
  else if (shape === 'cup') cv = `<path class="cv" d="M${ox} ${oy}Q90 ${oy} 118 22"/>`;
  else if (shape === 'cdown') cv = `<path class="cv" d="M${ox} ${oy}Q36 34 124 30"/>`;
  else if (shape === 'traj') cv = `<path class="cv" d="M34 80Q78 -22 124 ${oy}"/><path class="ax" style="stroke-dasharray:3 4;opacity:.6" d="M34 80V${oy}"/>`;
  else if (shape === 'bell') cv = `<path class="cv" d="M44 ${oy}C64 ${oy} 68 26 83 26C98 26 102 ${oy} 122 ${oy}"/><text x="${ox - 4}" y="${oy + 14}" text-anchor="end" class="v">O</text>
    <text x="44" y="${oy + 14}" text-anchor="middle" class="v">${fnLbl('t₁')}</text><text x="122" y="${oy + 14}" text-anchor="middle" class="v">${fnLbl('t₂')}</text>`;
  else if (shape === 'rect') cv = `<path class="dl" d="M46 ${oy}V50M116 ${oy}V50"/><path class="cv" d="M46 50H116"/>`;
  else { cv = `<path class="cv" d="M${ox} 24L112 96"/>`; if (q.v) lv = `<text x="${ox - 4}" y="28" text-anchor="end" class="v">${fnLbl(q.v)}</text>`; }
  return `<svg class="fn-g" viewBox="-8 0 160 112" dir="ltr" role="img" aria-label="رسم بياني">${axes}${cv}
    <text x="${ox + 6}" y="16">${fnLbl(q.y)}</text><text x="${x2 - 2}" y="${oy + 17}" text-anchor="end">${fnLbl(q.x)}</text>${lv}</svg>`;
}

/* ---------- بطاقة الرئيسية (تحت القرص الدوّار) ---------- */
function fnCard() {
  if (!fnOn()) return '';
  const s = fnStats(), r = fnRun(), going = r && !r.done;
  return `<button class="fn-entry" data-go="fn"><span class="gi">${FN_ART}</span>
    <span class="t"><span class="fn-new">جديد · المراجعة النهائية</span><b>جهّزني للفاينال</b>
      <small>${going ? `تابع جولتك: السؤال ${r.i + 1} من ${r.ids.length}` : s.ok || s.no ? `جاهزيتك ${s.pct}% · أتقنت ${s.ok} من ${s.n} سؤالاً` : `${s.n} سؤالاً اختيار من متعدد بترتيب عشوائي`}</small>
      <span class="fn-mini"><i style="width:${s.pct}%"></i></span></span>
    <span class="qb-go">${going ? 'تابع' : 'ابدأ'} ${icon('chev')}</span></button>`;
}

/* ---------- صفحة الأقسام ---------- */
function vFn() {
  if (!fnOn()) return `<div class="view push fn">${navBar()}<section class="fn-hero"><span class="fn-art">${FN_ART}</span><h1>جهّزني للفاينال</h1>
    <p>المراجعة النهائية متاحة الآن لطلاب العاشر والحادي عشر والثاني عشر.<br>اختر صفك من الصفحة الرئيسية لتظهر لك.</p></section></div>`;
  const all = fnData(), s = fnStats(), r = fnRun(), going = r && !r.done, st = fnSt(), D = fnD(), secs = fnSecs();
  const col = s.pct >= 90 ? '#32D17A' : s.pct >= 60 ? '#2BD4B0' : s.pct >= 30 ? '#FFB020' : '#FF5C8A';
  const lvl = s.pct >= 90 ? 'جاهز للفاينال 💪' : s.pct >= 60 ? 'شبه جاهز، بقي القليل' : s.pct >= 30 ? 'في الطريق الصحيح' : s.ok + s.no ? 'بداية قوية، استمر' : 'ابدأ الآن وراقب جاهزيتك ترتفع';
  return `<div class="view push fn">${navBar()}
    <section class="fn-hero">
      <small>${esc(D.title)}</small><h1>جهّزني للفاينال</h1>
      <span class="fn-gauge">${ring(s.pct, 150, col, 12)}<span class="v"><b>${s.pct}%</b><small>جاهزيتك</small></span></span>
      <p class="fn-lvl">${lvl}</p>
      <div class="fn-stats"><span><b>${s.ok}</b><small>أتقنتها ✅</small></span><span><b>${s.no}</b><small>للمراجعة 🎯</small></span><span><b>${s.fresh}</b><small>لم تحلها ⏳</small></span></div>
    </section>
    ${going ? `<button class="fn-main" data-go="fnx"><span class="e">▶️</span><span class="t"><b>تابع جولتك</b><small>السؤال ${r.i + 1} من ${r.ids.length} · ${esc(fnModeName(r))}</small></span>${icon('chev', 'style="transform:scaleX(-1)"')}</button>` : ''}
    <button class="fn-main ${going ? 'alt' : ''}" data-act="fn-start" data-m="all"><span class="e">🚀</span><span class="t"><b>${going ? 'ابدأ مراجعة شاملة جديدة' : 'المراجعة الشاملة'}</b><small>كل الأسئلة (${all.length}) بترتيب عشوائي</small></span>${icon('chev', 'style="transform:scaleX(-1)"')}</button>
    <div class="fn-row2">
      <button class="fn-mini-b" data-act="fn-start" data-m="quick"><b>⚡ تحدٍّ سريع</b><small>10 أسئلة منوّعة</small></button>
      <button class="fn-mini-b" data-act="fn-start" data-m="wrong" ${s.no ? '' : 'aria-disabled="true"'}><b>🎯 أخطائي</b><small>${s.no ? fnQWord(s.no) + ' للمراجعة' : 'لا توجد أخطاء بعد'}</small></button>
    </div>
    ${st.best != null ? `<p class="fn-best">🏆 أفضل نتيجة لك في المراجعة الشاملة: <b>${st.best}%</b></p>` : ''}
    <h2 class="sec">راجع قسماً <small>${secs.length} أقسام</small></h2>
    <div class="fn-secs">${secs.map(c => { const L = all.filter(q => q.s === c.k), x = fnStats(L); return `<button class="fn-sec" data-act="fn-start" data-m="${c.k}" style="--sc:${c.c}">
      <span class="e">${c.em}</span><b>${c.t}</b><small>${fnQWord(L.length)} · ${c.s}</small>
      <span class="bar"><i style="width:${x.pct}%"></i></span><small class="p">أتقنت ${x.ok} من ${x.n}</small></button>`; }).join('')}</div>
    <p class="fn-note">الأسئلة كلها من ملف «${esc(D.title)}» بلا حذف، وكلها اختيار من متعدد. ترتيب الأسئلة والاختيارات يتغير في كل جولة، وتقدّمك محفوظ على هذا الجهاز.</p>
  </div>`;
}
function fnModeName(r) {
  if (r.mode === 'all') return 'المراجعة الشاملة';
  if (r.mode === 'quick') return 'تحدٍّ سريع';
  if (r.mode === 'wrong') return 'أخطائي';
  if (r.mode === 'retry') return 'إعادة الأسئلة الخاطئة';
  const c = FN_SEC.find(s => s.k === r.mode); return c ? `قسم ${c.t}` : 'جولة';
}

/* ---------- بدء جولة ---------- */
function fnStart(mode, ids) {
  const all = fnData(), m = fnSt().m;
  let L = [];
  if (mode === 'all') L = all;
  else if (mode === 'quick') L = fnShuffle(all.filter(q => m[q.id] !== 1)).concat(fnShuffle(all.filter(q => m[q.id] === 1))).slice(0, 10);
  else if (mode === 'wrong') L = all.filter(q => m[q.id] === 0);
  else if (mode === 'retry') L = (ids || []).map(fnQ).filter(Boolean);
  else L = all.filter(q => q.s === mode);
  if (!L.length) return null;
  L = fnShuffle(L.map(q => q.id));
  const perm = {}, perm2 = {};
  L.forEach(id => { const q = fnQ(id); perm[id] = fnShuffle(fnRange(fnOpts(q, 1).length)); if (q.b) perm2[id] = fnShuffle(fnRange(fnOpts(q, 2).length)); });
  const r = { mode, ids: L, perm, perm2, i: 0, ans: {}, t0: Date.now(), streak: 0, top: 0 };
  fnSaveRun(r);
  return r;
}

/* ---------- الجولة ---------- */
function fnLead(q) {
  return { t: 'ما المصطلح العلمي الذي تدل عليه العبارة؟', w: 'ماذا يحدث…', r: 'علّل لما يأتي:', f: 'العوامل التي يتوقف عليها:', c: 'قارن بين الأعمدة من حيث:', p: 'متى يُبذل شغل؟ ومتى لا يُبذل شغل؟ حدد للصورة الآتية:', a: 'تطبيقات حياتية من وطني:', g: 'اختر الرسم البياني الذي يمثل العلاقة بين:' }[q.s];
}
function fnOptBody(q, opt, step) {
  if (q.s === 'g') return fnGraph(q, opt);
  if (q.s === 'c' && step === 1) return `<span class="fn-cells" style="--n:${q.h.length}">${opt.map(v => `<span>${fnT(v)}</span>`).join('')}</span>`;
  return `<span class="qt">${fnT(opt)}</span>`;
}
function fnOptions(q, step, perm, pick) {
  const opts = fnOpts(q, step);
  const head = q.s === 'c' && step === 1 ? `<div class="fn-chead" style="--n:${q.h.length}">${q.h.map(h => `<span>${fnT(h)}</span>`).join('')}</div>` : '';
  return `<div class="qopts ${q.s === 'g' ? 'fn-gopts' : ''} ${head ? 'fn-copts' : ''}">${head}${perm.map((k, j) => {
    const st = pick != null ? (k === 0 ? 'right' : pick === k ? 'wrong' : 'dim') : '';
    return `<button class="qopt ${st}" data-act="fn-pick" data-k="${k}" ${pick != null ? 'disabled' : ''}><span class="ql">${FN_L[j]}</span>${fnOptBody(q, opts[k], step)}${st === 'right' ? icon('checkc') : ''}</button>`;
  }).join('')}</div>`;
}
function fnModel(q) {
  if (q.s === 'w') return `<p><b>الحدث:</b> ${fnT(q.a)}</p>${q.b ? `<p><b>التفسير:</b> ${fnT(q.b)}</p>` : ''}`;
  if (q.s === 'a' && q.b) return `<p><b>الإجابة:</b> ${fnT(q.a)}</p><p><b>التفسير:</b> ${fnT(q.b)}</p>`;
  if (q.s === 'c') return `<div class="fn-mtab">${q.h.map((h, j) => `<span class="h">${fnT(h)}</span><span class="v">${fnT(q.a[j])}</span>`).join('')}</div>${q.w ? `<p class="fn-work">${fnT(q.w)}</p>` : ''}`;
  if (q.s === 'g') return `<div class="fn-mg">${fnGraph(q, q.a)}</div>`;
  return `<p>${fnT(q.a)}</p>`;
}
const FN_PRAISE = ['إجابة صحيحة! 👏', 'أحسنت! 🌟', 'ممتاز! 💪', 'رائع! 🎯', 'بطل! 🏆'];
function vFnRun() {
  if (!fnOn()) return vFn();
  const r = fnRun();
  if (!r) return `<div class="view push fn">${navBar()}<div class="live-msg"><div class="em">🎯</div><h1>لا توجد جولة الآن</h1><p>ابدأ جولة جديدة من صفحة «جهّزني للفاينال».</p>
    <button class="btn primary" data-act="back">جهّزني للفاينال</button></div></div>`;
  if (r.done) return vFnResult(r);
  const id = r.ids[r.i], q = fnQ(id), c = fnSec(q.s), a = r.ans[id] || {}, n = r.ids.length;
  const done = r.ids.filter(x => r.ans[x] && r.ans[x].fin), okN = done.filter(x => r.ans[x].res).length;
  const two = !!q.b, fin = !!a.fin, ok = fin && !!a.res;
  const w1 = q.s === 'w' ? 'الحدث' : 'الإجابة';
  const step1 = `${two ? `<span class="fn-stepl">الخطوة ١ · اختر ${w1}</span>` : ''}${fnOptions(q, 1, r.perm[id], a.k)}`;
  const step2 = two && a.k != null ? `<div class="fn-step2"><span class="fn-stepl">الخطوة ٢ · اختر التفسير</span>${fnOptions(q, 2, r.perm2[id], a.k2)}</div>` : '';
  const head = !fin ? '' : ok ? FN_PRAISE[(r.i + okN) % FN_PRAISE.length] : two && a.ok && !a.ok2 ? `${w1 === 'الحدث' ? 'الحدث صحيح' : 'الإجابة صحيحة'}، لكن التفسير غير صحيح` : two && !a.ok && a.ok2 ? `التفسير صحيح، لكن ${w1} غير ${w1 === 'الحدث' ? 'صحيح' : 'صحيحة'}` : 'إجابة غير صحيحة';
  const showModel = fin && (q.s === 'w' || (q.s === 'a' && two) || (!ok && q.s !== 'g') || q.w);
  const fb = fin ? `<div class="qfb ${ok ? 'ok' : 'no'}"><b>${head}</b>
      ${showModel ? `<div class="qwhy fn-why"><small>نموذج الإجابة</small>${fnModel(q)}</div>` : ''}
      <button class="btn primary" data-act="fn-next">${r.i + 1 < n ? 'السؤال التالي' : 'شاهد النتيجة'} ${icon('chev', 'style="transform:scaleX(-1)"')}</button></div>` : '';
  return `<div class="view push qrun fn fnr" style="--qc:${c.c}">
    <div class="nav"><button class="circle" data-act="back" aria-label="رجوع (تُحفظ جولتك)">${icon('back')}</button>
      <span class="qhead"><b>جهّزني للفاينال</b><small>سؤال ${r.i + 1} من ${n} · ${esc(fnModeName(r))}</small></span>
      <span class="qstreak ${r.streak >= 3 ? 'hot' : ''}" title="إجابات صحيحة متتالية">${icon('bolt2')}${r.streak || 0}</span></div>
    <div class="fn-bar"><i style="width:${(done.length / n * 100).toFixed(1)}%"></i></div>
    <div class="fn-tally"><span>✅ ${okN}</span><span>❌ ${done.length - okN}</span><span>⏳ ${n - done.length}</span></div>
    <div class="qcard">
      <span class="qtype">${c.em} ${c.t}</span>
      <p class="fn-lead">${fnLead(q)}</p>
      <h2 class="qq">${q.s === 'c' ? fnT(q.k) : q.s === 'f' ? `<span class="fn-big">${fnT(q.q)}</span>` : fnT(q.q)}</h2>
      ${q.img && typeof FN_FIG !== 'undefined' && FN_FIG[q.img] ? `<div class="fn-figbox">${FN_FIG[q.img]()}</div>` : ''}
      ${step1}${step2}
    </div>
    ${fb}
    ${done.length ? `<button class="fn-end" data-act="fn-finish">إنهاء الجولة الآن وعرض النتيجة</button>` : ''}
  </div>`;
}

/* ---------- النتيجة ---------- */
function vFnResult(r) {
  const done = r.ids.filter(x => r.ans[x] && r.ans[x].fin), ok = done.filter(x => r.ans[x].res).length, n = done.length;
  const pct = n ? Math.round(ok / n * 100) : 0, wrong = done.filter(x => !r.ans[x].res);
  const secs = Math.max(0, Math.round(((r.t1 || Date.now()) - r.t0) / 1000)), mins = Math.floor(secs / 60);
  const msg = pct >= 90 ? ['ممتاز! 🏆', 'أنت جاهز للفاينال، حافظ على هذا المستوى.'] : pct >= 70 ? ['جيد جداً! 🌟', 'راجع الأسئلة التي أخطأت فيها لتصل إلى الامتياز.'] : pct >= 50 ? ['جيد 👍', 'أنت على الطريق الصحيح، أعد الأسئلة الخاطئة حتى تتقنها.'] : ['تحتاج إلى مراجعة 💪', 'راجع نموذج الإجابة لكل سؤال أخطأت فيه، ثم أعد المحاولة.'];
  const secs6 = FN_SEC.map(c => { const L = done.filter(x => fnQ(x).s === c.k); return L.length ? { c, n: L.length, ok: L.filter(x => r.ans[x].res).length } : null; }).filter(Boolean);
  return `<div class="view push qrun fn" style="--qc:#FF5C8A">${navBar()}
    <section class="qres">
      ${pct >= 70 ? '<div class="confetti" aria-hidden="true">' + Array.from({ length: 28 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * .12}s;--c:${QCOL[i % QCOL.length]}"></i>`).join('') + '</div>' : ''}
      <span class="qr-ring">${ring(pct, 150, pct >= 70 ? '#32D17A' : pct >= 50 ? '#FFB020' : '#FF6B6B', 12)}<b>${pct}%</b><small>${ok} من ${n}</small></span>
      ${starRow(stars(pct))}
      <h1>${msg[0]}</h1><p>${msg[1]}</p>
      <div class="qr-stats"><div><b>${ok}</b><small>صحيحة</small></div><div><b>${n - ok}</b><small>خاطئة</small></div><div><b>${mins ? mins + ':' + String(secs % 60).padStart(2, '0') : secs + ' ث'}</b><small>الوقت</small></div><div><b>${r.top || 0}</b><small>أطول سلسلة</small></div></div>
      ${r.newBest ? '<span class="qr-badge">🎉 أفضل نتيجة جديدة لك في المراجعة الشاملة</span>' : ''}
    </section>
    ${secs6.length > 1 ? `<div class="fn-rsecs">${secs6.map(x => `<div style="--sc:${x.c.c}"><span>${x.c.em} ${x.c.t}</span><span class="bar"><i style="width:${Math.round(x.ok / x.n * 100)}%"></i></span><b>${x.ok}/${x.n}</b></div>`).join('')}</div>` : ''}
    <div class="actions">
      ${wrong.length ? `<button class="btn primary" data-act="fn-retry">${icon('replay')}أعد الأسئلة الخاطئة (${wrong.length})</button>` : `<button class="btn primary" data-act="fn-again">${icon('replay')}جولة جديدة</button>`}
      <button class="btn" data-act="back">${icon('exam')}كل الأقسام</button>
      ${wrong.length ? `<button class="btn wide" data-act="fn-again">${icon('replay')}جولة جديدة بترتيب جديد</button>` : ''}
    </div>
    ${wrong.length ? `<h2 class="sec">الأسئلة التي أخطأت فيها <small>${wrong.length}</small></h2>
    <div class="qlist">${wrong.map(x => { const q = fnQ(x), c = fnSec(q.s); return `<details class="qli no">
      <summary><span class="n">${c.em}</span><span class="t"><b>${c.t}:</b> ${q.s === 'c' ? `${q.h.map(fnT).join(' / ')} — ${fnT(q.k)}` : fnT(q.q)}</span></summary>
      <div class="qli-b"><span class="lbl">نموذج الإجابة:</span>${fnModel(q)}</div></details>`; }).join('')}</div>` : ''}
  </div>`;
}

/* ---------- الأزرار ---------- */
function fnAct(act, el) {
  if (act === 'fn-start') {
    const m = el.dataset.m;
    if (m === 'wrong' && !fnStats().no) return toast('لا توجد أخطاء للمراجعة بعد 👌');
    const cur = fnRun();
    if (cur && !cur.done && Object.keys(cur.ans).length && !el.dataset.sure) {
      el.dataset.sure = '1'; toast('عندك جولة لم تكملها، اضغط مرة أخرى لبدء جولة جديدة'); return;
    }
    if (!fnStart(m)) return toast('لا توجد أسئلة هنا');
    return go('fnx');
  }
  const r = fnRun(); if (!r) return;
  if (act === 'fn-pick') {
    if (r.done) return;
    const id = r.ids[r.i], q = fnQ(id), a = r.ans[id] || {}, k = +el.dataset.k;
    if (a.k == null) { a.k = k; a.ok = k === 0; }
    else if (q.b && a.k2 == null) { a.k2 = k; a.ok2 = k === 0; }
    else return;
    if (!q.b || a.k2 != null) {
      const ok = a.ok && (!q.b || a.ok2), st = fnSt();
      a.fin = 1; a.res = ok ? 1 : 0;
      r.streak = ok ? (r.streak || 0) + 1 : 0; r.top = Math.max(r.top || 0, r.streak);
      st.m[id] = a.res; fnSaveSt(st);
      fnLog(id, ok);
      if (ok && [3, 5, 10, 15, 20, 30, 50].includes(r.streak)) setTimeout(() => toast(`🔥 ${r.streak} إجابات صحيحة متتالية!`), 250);
    }
    if (navigator.vibrate) navigator.vibrate(k === 0 ? 15 : [30, 40, 30]);
    r.ans[id] = a; fnSaveRun(r); render(false);
    const t = document.querySelector(a.fin ? '.fnr .qfb' : '.fn-step2');
    if (t) t.scrollIntoView({ behavior: 'smooth', block: a.fin ? 'nearest' : 'start' });
  }
  else if (act === 'fn-next') {
    if (r.i + 1 < r.ids.length) { r.i++; fnSaveRun(r); return render(); }
    fnFinish(r);
  }
  else if (act === 'fn-finish') fnFinish(r);
  else if (act === 'fn-retry') {
    const wrong = r.ids.filter(x => r.ans[x] && r.ans[x].fin && !r.ans[x].res);
    if (fnStart('retry', wrong)) render();
  }
  else if (act === 'fn-again') { if (fnStart(r.mode === 'retry' ? 'wrong' : r.mode) || fnStart('all')) render(); }
}
function fnFinish(r) {
  const done = r.ids.filter(x => r.ans[x] && r.ans[x].fin);
  if (!done.length) return toast('أجب عن سؤال واحد على الأقل');
  r.done = 1; r.t1 = Date.now();
  const st = fnSt(); st.runs = (st.runs || 0) + 1;
  if (r.mode === 'all' && done.length === r.ids.length) {
    const pct = Math.round(done.filter(x => r.ans[x].res).length / done.length * 100);
    if (st.best == null || pct > st.best) { st.best = pct; r.newBest = 1; }
  }
  fnSaveSt(st); fnSaveRun(r);
  if (typeof visit === 'function') visit('view', (S.grade === 'g11' ? 'fn-done:' : S.grade === 'g10' ? 'fn10-done:' : 'fn12-done:') + r.mode);
  render();
}
