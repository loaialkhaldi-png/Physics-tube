'use strict';
/* تصحيح الاختبار التفاعلي حسب نموذج الإجابة + لوحة الرسم البياني (mockx في mock.js).
   - الإجابات المكتوبة (علل، ماذا يحدث، المقارنات، المصطلحات والإكمال): مقارنة كلمات الطالب بالكلمات الأساسية في نموذج الإجابة،
     مع الانتباه للمعنى المعاكس (يزداد/يقل، موجب/سالب، محفوظة/غير محفوظة).
   - المسائل: مقارنة الناتج العددي بناتج نموذج الإجابة (فرق مسموح 3%، والإشارة).
   - الرسم البياني: الطالب يرسم بإصبعه على محاور جاهزة، ويُقارن شكل الرسم بشكل الرسم في نموذج الإجابة (mockfig/).
   التصحيح الآلي تقريبي؛ الطالب يرى نموذج الإجابة ويستطيع تعديل الدرجة (✓ / ½ / ✗).
   Uses (من mock.js و index.html): S, esc, mkxGet, mkxPut. */

/* المحاور وشكل الرسم في نموذج الإجابة لكل سؤال «ارسم العلاقة البيانية» (من صور mockfig/<id>.webp كما هي):
   [المحور الرأسي, المحور الأفقي, الشكل]
   flat خط أفقي · up خط مستقيم من نقطة الأصل لأعلى · down خط مستقيم نازل بين المحورين · inv منحنى متناقص · bell منحنى يرتفع ثم ينخفض */
const MKG_GR = {
  'g11-m1-gr1': ['v_x', 't (s)', 'flat'], 'g11-m1-gr2': ['f', '1/T', 'up'], 'g11-m1-gr3': ['a_c', 'r (m)', 'inv'],
  'g11-m2-gr1': ['v_x', 't (s)', 'flat'], 'g11-m2-gr2': ['F_c', 'r (m)', 'inv'], 'g11-m2-gr3': ['ω', 'f (Hz)', 'up'],
  'g11-m3-gr1': ['v', 'r (m)', 'up'], 'g11-m3-gr2': ['F_c', 'v²', 'up'], 'g11-m3-gr3': ['ω', 'θ', 'up'],
  'g11-m4-gr1': ['v_x', 't (s)', 'flat'], 'g11-m4-gr2': ['a_c', 'r (m)', 'inv'], 'g11-m4-gr3': ['ω', 'T (s)', 'inv'],
  'g11-m5-gr1': ['f', '1/T', 'up'], 'g11-m5-gr2': ['v', 'r (m)', 'up'], 'g11-m5-gr3': ['F_c', 'r (m)', 'inv'],
  'g12-m1-gr1': ['ME', 't (s)', 'flat'], 'g12-m1-gr2': ['τ', 'd (m)', 'up'], 'g12-m1-gr3': ['F (N)', 't (s)', 'bell'],
  'g12-m2-gr1': ['KE', 'v²', 'up'], 'g12-m2-gr2': ['KE', 'PE', 'down'], 'g12-m2-gr3': ['P', 'v', 'up'],
  'g12-m3-gr1': ['W (J)', 'd (m)', 'up'], 'g12-m3-gr2': ['F (N)', 'x (m)', 'up'], 'g12-m3-gr3': ['F_avg', 't (s)', 'flat'],
  'g12-m4-gr1': ['ME', 'h (m)', 'flat'], 'g12-m4-gr2': ['τ', 'd (m)', 'up'], 'g12-m4-gr3': ['P', 'v (m/s)', 'up'],
  'g12-m5-gr1': ['KE', 'ω²', 'up'], 'g12-m5-gr2': ['F (N)', 't (s)', 'bell'], 'g12-m5-gr3': ['ME', 't (s)', 'flat'],
};
const MKG_SHAPE = {
  flat: 'خط مستقيم أفقي (القيمة ثابتة)',
  up: 'خط مستقيم يبدأ من نقطة الأصل ويميل لأعلى',
  down: 'خط مستقيم نازل يبدأ من المحور الرأسي وينتهي على المحور الأفقي',
  inv: 'منحنى متناقص (ينزل بسرعة ثم ببطء)',
  bell: 'منحنى يرتفع ثم ينخفض',
};

/* ---------------- أدوات النص العربي ---------------- */
function mkgNorm(t) {
  return String(t == null ? '' : t)
    .replace(/[ً-ْٰـ]/g, '')                 // التشكيل والتطويل
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/٫/g, '.').replace(/[−–]/g, '-')
    .toLowerCase();
}
const MKG_STOP = new Set(('لان لانه لانها بسبب حيث التي الذي الذين علي في من الي عن مع هو هي او ثم عند عندما بين كل هذا هذه ذلك تلك ' +
  'ما ان فان كان كانت يكون تكون قد مما بينما اي به بها له لها حتي اذا فقط ايضا يتم تم فيه فيها منه منها اما لكي كي لكن وذلك لذلك ' +
  'ولذلك اثناء خلال و ف ب ل يصبح تصبح اصبح الجسم جسم').split(' '));
// كلمات المعنى: تُوحَّد حتى يُقبل المرادف ويُكشف المعنى المعاكس
const MKG_POL = [
  ['UP', 'زاد يزداد تزداد يزيد تزيد زياده ازدياد ازداد ازدادت يكبر تكبر كبر اكبر يرتفع ترتفع ارتفاع ارتفعت اكثر اعلي يتزايد تتزايد تزايد يتضاعف'],
  ['DOWN', 'قل يقل تقل قلت نقص ينقص تنقص نقصان تناقص يتناقص تتناقص انخفاض ينخفض تنخفض انخفضت اقل اصغر يصغر تصغر صغر يضعف تضعف'],
  ['ZERO', 'صفر صفرا ينعدم تنعدم انعدام منعدم منعدمه تنعدمان 0'],
  ['CONST', 'ثابت ثابته ثابتا ثبات منتظم منتظمه منتظما'],
  ['POS', 'موجب موجبه موجبا'],
  ['NEG', 'سالب سالبه سالبا'],
  ['NOT', 'غير لا دون بدون ليس ليست عدم لم لن'],
].map(([k, w]) => [k, new Set(w.split(' '))]);
// مصطلحان بمعنى واحد في المنهج: طاقة الوضع = الطاقة الكامنة
const MKG_SYN = { 'وضع': 'كامن', 'وضعه': 'كامن' };
const MKG_POL_AR = { UP: 'يزداد', DOWN: 'يقل', ZERO: 'صفر', CONST: 'ثابت', POS: 'موجب', NEG: 'سالب', NOT: 'غير/لا' };
function mkgStripPre(w) {
  for (const p of ['وبال', 'وال', 'فال', 'بال', 'كال', 'لل', 'ال']) if (w.startsWith(p) && w.length - p.length >= 2) return [w.slice(p.length), true];
  return [w, false];
}
function mkgPol(w) { for (const [k, set] of MKG_POL) if (set.has(w)) return k; return null; }
function mkgStem(w) {
  if (!/[؀-ۿ]/.test(w)) return w;                     // رموز ومعادلات وأرقام كما هي
  let [s, al] = mkgStripPre(w);
  if (!al && s.length >= 5 && s[0] === 'و') s = s.slice(1);
  for (let n = 0; n < 2; n++) {
    const suf = ['هما', 'ها', 'هم', 'ات', 'ان', 'ين', 'ون', 'يه', 'يا', 'ه', 'ي', 'ا'].find(x => s.endsWith(x) && s.length - x.length >= 3);
    if (!suf) break; s = s.slice(0, -suf.length);
  }
  return s;
}
// الهيكل: نحذف حروف المد داخل الكلمة (عزوم = عزم، تناقص ⊃ نقص)
const mkgSkel = s => s.length <= 3 ? s : s[0] + s.slice(1).replace(/[اوي]/g, '');
// يحوّل النص إلى كلمات: { k: المفتاح الموحّد, o: الكلمة الأصلية }
function mkgTokens(text) {
  const out = [];
  const orig = String(text || '').split(/[\s،,؛;:.()\[\]«»"'?!؟\-−–=÷×+/|⇒]+/).filter(Boolean);
  orig.forEach(o => {
    const n = mkgNorm(o).replace(/[^\p{L}\p{N}.]+/gu, '');
    if (!n) return;
    let [bare, al] = mkgStripPre(n);
    if (!al && bare.length >= 5 && bare[0] === 'و' && mkgPol(bare.slice(1))) bare = bare.slice(1);
    let pol = mkgPol(n) || mkgPol(bare);
    if (!pol && al && bare.startsWith('لا') && bare.length >= 5) { out.push({ k: '#NOT', o, pol: 'NOT' }); bare = bare.slice(2); }   // اللامرن = غير مرن
    else if (!pol && /^لا(مرن|محدود|نهائي)/.test(bare)) { out.push({ k: '#NOT', o, pol: 'NOT' }); bare = bare.slice(2); }
    pol = pol || mkgPol(bare) || (/^[لبفوك]/.test(bare) && bare.length >= 4 ? mkgPol(bare.slice(1)) : null);   // لزيادة، بنقصان
    if (pol) { out.push({ k: '#' + pol, o, pol }); return; }
    if (MKG_STOP.has(n) || MKG_STOP.has(bare)) return;
    let st = mkgStem(n);
    if (MKG_SYN[st]) st = MKG_SYN[st];
    if (/[؀-ۿ]/.test(st) ? st.length < 2 : st.length < 1) return;
    out.push({ k: st, o });
  });
  return out;
}
function mkgBi(s) { const b = new Set(); for (let i = 0; i < s.length - 1; i++) b.add(s.slice(i, i + 2)); return b; }
function mkgSame(a, b) {
  if (a === b) return true;
  if (a[0] === '#' || b[0] === '#') return false;
  const ar = /[؀-ۿ]/.test(a) && /[؀-ۿ]/.test(b);
  if (!ar) return false;                                          // الرموز والأرقام يجب أن تتطابق تماماً
  const x = mkgSkel(a), y = mkgSkel(b);
  if (x === y) return true;
  const [s, l] = x.length <= y.length ? [x, y] : [y, x];
  if (s.length >= 3 && l.includes(s) && l.length - s.length <= 2) return true;
  if (s.length >= 4) { const A = mkgBi(x), B = mkgBi(y); let c = 0; A.forEach(z => { if (B.has(z)) c++; }); if (2 * c / (A.size + B.size) >= .66) return true; }
  return false;
}
const mkgPolSet = toks => new Set(toks.filter(t => t.pol).map(t => t.pol));
// تعارض في المعنى: النموذج «يزداد» والطالب «يقل»، أو «موجب» و«سالب»، و(للإجابات القصيرة) «محفوظة» و«غير محفوظة»
function mkgConflict(M, T, short) {
  const opp = [['UP', 'DOWN'], ['POS', 'NEG']];
  for (const [a, b] of opp) {
    if (M.has(a) && !M.has(b) && T.has(b) && !T.has(a)) return `نموذج الإجابة: «${MKG_POL_AR[a]}» وأنت كتبت «${MKG_POL_AR[b]}»`;
    if (M.has(b) && !M.has(a) && T.has(a) && !T.has(b)) return `نموذج الإجابة: «${MKG_POL_AR[b]}» وأنت كتبت «${MKG_POL_AR[a]}»`;
  }
  if (short && M.has('NOT') !== T.has('NOT')) return M.has('NOT') ? 'نموذج الإجابة فيه نفي (غير / لا / دون)' : 'إجابتك فيها نفي ليس في نموذج الإجابة';
  return '';
}
// نسبة الكلمات الأساسية من نموذج الإجابة الموجودة في إجابة الطالب
function mkgOverlap(model, student) {
  const M = mkgTokens(model), T = mkgTokens(student), seen = new Set(), keys = [];
  M.forEach(t => { if (!seen.has(t.k)) { seen.add(t.k); keys.push(t); } });
  const hit = [], miss = [];
  keys.forEach(t => (T.some(s => mkgSame(t.k, s.k)) ? hit : miss).push(t.o.replace(/[()]/g, '')));
  return { r: keys.length ? hit.length / keys.length : 0, hit, miss, M: mkgPolSet(M), T: mkgPolSet(T), n: keys.length };
}

/* ---------------- الإجابات المكتوبة ---------------- */
// إجابة طويلة (علل، فسّر، اذكر عاملين…)
function mkgLong(model, student) {
  const o = mkgOverlap(model, student), c = mkgConflict(o.M, o.T, false);
  let v = o.r >= .55 ? 1 : o.r >= .3 ? .5 : 0;
  if (c && v === 1) v = .5;
  const why = c || (v === 1 ? 'إجابتك تحتوي على الأفكار الأساسية في نموذج الإجابة' : v ? 'إجابتك ناقصة: قارنها بنموذج الإجابة' : 'إجابتك بعيدة عن نموذج الإجابة');
  return { v, why, hit: o.hit, miss: o.miss };
}
// بدائل نموذج الإجابة: «الكتلة أو الزمن أو المسافة» = ثلاث إجابات صحيحة، يكفي الطالب أن يكتب واحدة منها
const mkgOr = m => String(m).split(/\s+أو\s+/).map(s => s.trim()).filter(Boolean);
// إجابة قصيرة (مصطلح، إكمال، خانة مقارنة، الحدث): تُقبل أي صيغة من صيغ النموذج، مثل «الجول (J)» = «الجول» أو «J»
function mkgShortOk(model, student) {
  const parts = mkgOr(model);
  if (parts.length > 1) {
    let best = null;
    parts.forEach(p => { const r = mkgShortOk(p, student); if (!best || (r.ok && !best.ok) || (r.ok === best.ok && (r.o.r || 0) > (best.o.r || 0))) best = r; });
    if (!best.ok) best.o = Object.assign({}, best.o, { miss: [parts.join(' أو ').replace(/[()]/g, '')] });   // الناقص: أي واحدة من البدائل
    return best;
  }
  const m = String(model), alts = [m.replace(/\([^)]*\)/g, ' ').trim()];
  (m.match(/\(([^)]*)\)/g) || []).forEach(x => { const y = x.slice(1, -1).trim(); if (y && !/^[−+\-]$/.test(y)) alts.push(y); });
  let best = null;
  alts.filter(Boolean).forEach(a => {
    const o = mkgOverlap(a, student), c = mkgConflict(o.M, o.T, true);
    const need = o.n >= 4 ? .75 : 1;                                // المصطلح القصير يجب أن يكون كاملاً
    const ok = !c && o.r >= need;
    const cand = { ok, c, o };
    if (!best || (ok && !best.ok) || (ok === best.ok && o.r > best.o.r)) best = cand;
  });
  // الأرقام في النموذج (مثل 180°) يجب أن تظهر في إجابة الطالب
  const nums = mkgNums(m), sn = mkgNums(student);
  if (best && nums.length && !best.c && nums.every(x => sn.some(y => Math.abs(x - y) < 1e-9))) best.ok = true;
  return best || { ok: false, c: '', o: { r: 0, hit: [], miss: [] } };
}
function mkgShort(model, student) {
  const b = mkgShortOk(model, student);
  return { v: b.ok ? 1 : 0, why: b.c || (b.ok ? 'إجابتك تطابق نموذج الإجابة' : 'إجابتك لا تطابق نموذج الإجابة'), hit: b.o.hit, miss: b.ok ? [] : b.o.miss };
}
// ماذا يحدث مع التفسير: الحدث (قصير) + التفسير (طويل)
function mkgWhat(ev, ex, sEv, sEx) {
  const a = sEv ? mkgShortOk(ev, sEv) : null;
  let evOk = a && a.ok;
  if (a && !evOk && !a.c && mkgOverlap(ev, sEv).r >= .5) evOk = true;
  const b = sEx ? mkgLong(ex, sEx) : { v: 0, hit: [], miss: [] };
  const v = evOk && b.v === 1 ? 1 : (evOk || b.v > 0) ? .5 : 0;
  const why = a && a.c ? 'الحدث: ' + a.c : v === 1 ? 'الحدث والتفسير صحيحان' : !evOk ? 'الحدث (ماذا يحدث) لا يطابق نموذج الإجابة' : 'الحدث صحيح، والتفسير ناقص';
  return { v, why, hit: (a ? a.o.hit : []).concat(b.hit), miss: (a && !evOk ? a.o.miss : []).concat(b.miss) };
}
// المقارنة: خانتان
// إذا كان في نموذج الإجابة بدائل («الكتلة أو الزمن أو المسافة») يكفي مثال واحد صحيح في كل خانة،
// ولا يُقبل أن يكتب الطالب في الخانة مثالاً من الخانة الأخرى (مثل «المسافة والإزاحة» في الخانتين)
function mkgCmp(m1, m2, s1, s2) {
  const a = s1 ? mkgShortOk(m1, s1) : null, b = s2 ? mkgShortOk(m2, s2) : null;
  const near = (m, s) => Math.max(...mkgOr(m).map(p => mkgOverlap(p, s).r)) >= .5;
  let ok1 = !!(a && (a.ok || (!a.c && near(m1, s1)))), ok2 = !!(b && (b.ok || (!b.c && near(m2, s2))));
  let mix = '';
  if (mkgOr(m1).length > 1 || mkgOr(m2).length > 1) {
    if (ok1 && mkgShortOk(m2, s1).ok) { ok1 = false; mix = 'في الخانة الأولى'; }
    if (ok2 && mkgShortOk(m1, s2).ok) { ok2 = false; mix = mix ? 'في الخانتين' : 'في الخانة الثانية'; }
  }
  const v = ok1 && ok2 ? 1 : ok1 || ok2 ? .5 : 0;
  const why = mix ? `${mix} كتبت مثالاً من الخانة الأخرى` :
    v === 1 ? 'الخانتان صحيحتان' : v ? `الخانة ${ok1 ? 'الثانية' : 'الأولى'} لا تطابق نموذج الإجابة` : 'الخانتان لا تطابقان نموذج الإجابة';
  return { v, why, hit: [].concat(a ? a.o.hit : [], b ? b.o.hit : []), miss: [].concat(a && !ok1 && !mix ? a.o.miss : [], b && !ok2 && !mix ? b.o.miss : []) };
}

/* ---------------- المسائل: الناتج العددي ---------------- */
function mkgNums(t) {
  const s = mkgNorm(t).replace(/(\d),(?=\d{3}(\D|$))/g, '$1').replace(/[₀-₉⁰-⁹²³]/g, ' ');
  return (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
}
// نواتج نموذج الإجابة: الرقم بعد آخر «=» في كل جزء مفصول بـ |
function mkgTargets(ans) {
  const out = [];
  String(ans || '').split(' | ').forEach(seg => {
    const i = seg.lastIndexOf('=');
    if (i >= 0) { const n = mkgNums(seg.slice(i + 1)); if (n.length) out.push({ n: n[0] }); }
    else mkgNums(seg).filter(x => x !== 0).forEach(x => out.push({ n: x, any: 1 }));   // إحداثيات مثل m₂(10 , 0)
  });
  return out;
}
const mkgClose = (a, b) => Math.abs(a - b) <= Math.max(.03 * Math.abs(b), .006);
const mkgFmt = x => String(+(+x).toFixed(4)).replace('-', '−');
function mkgStep(step, work, res) {
  const T = mkgTargets(step[1]);
  if (!T.length) return step[2] ? mkgShort(step[2], [work, res].join(' ')) : null;
  const all = mkgNums([work, res].join(' '));
  let pool;
  if (res && mkgNums(res).length) pool = mkgNums(res);
  else { const i = work.lastIndexOf('='); pool = mkgNums(i >= 0 ? work.slice(i + 1) : work); if (!pool.length) pool = all; }
  let good = 0, sign = 0;
  T.forEach(t => {
    const P = t.any ? all : pool;
    if (P.some(x => mkgClose(x, t.n))) good++;
    else if (t.n !== 0 && P.some(x => mkgClose(-x, t.n))) sign++;
  });
  const want = T.map(t => mkgFmt(t.n)).join(' ، ');
  if (good === T.length) return { v: 1, why: `الناتج صحيح (${want})`, hit: [], miss: [] };
  if (good + sign === T.length) return { v: .5, why: `القيمة صحيحة لكن انتبه للإشارة: الناتج في نموذج الإجابة ${want}`, hit: [], miss: [] };
  if (good + sign > 0) return { v: .5, why: `جزء من الناتج صحيح. الناتج في نموذج الإجابة: ${want}`, hit: [], miss: [] };
  return { v: 0, why: pool.length || all.length ? `الناتج غير صحيح. الناتج في نموذج الإجابة: ${want}` : `لم تكتب الناتج. الناتج في نموذج الإجابة: ${want}`, hit: [], miss: [] };
}

/* ---------------- الرسم البياني: شكل الرسم ---------------- */
function mkgFit(P) {
  const n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0; P.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; });
  const a = sxx ? sxy / sxx : 0, b = my - a * mx, r2 = sxx && syy ? (sxy * sxy) / (sxx * syy) : 0;
  return { a, b, r2 };
}
function mkgShape(strokes, want) {
  const pts = [];
  (strokes || []).forEach(s => {
    const P = []; for (let i = 0; i + 1 < s.length; i += 2) P.push([s[i] / 1000, s[i + 1] / 1000]);
    if (P.length < 3) return;
    if (P.every(p => Math.abs(p[1]) < .04) || P.every(p => Math.abs(p[0]) < .04)) return;   // خط فوق أحد المحورين
    pts.push(...P);
  });
  const exp = `الشكل في نموذج الإجابة: ${MKG_SHAPE[want] || ''}`;
  const res = (v, why) => ({ v, why: v === 1 ? `رسمك يطابق نموذج الإجابة: ${MKG_SHAPE[want]}` : `${why}. ${exp}`, hit: [], miss: [] });
  if (pts.length < 6) return res(0, 'الرسم قصير جداً أو غير واضح');
  const u0 = Math.min(...pts.map(p => p[0])), u1 = Math.max(...pts.map(p => p[0])), span = u1 - u0;
  if (span < .25) return res(0, 'ارسم الخط على امتداد المحور الأفقي');
  const N = 16, B = [];
  for (let b = 0; b < N; b++) {
    const lo = u0 + span * b / N, hi = u0 + span * (b + 1) / N;
    const vs = pts.filter(p => p[0] >= lo && (p[0] < hi || (b === N - 1 && p[0] <= hi))).map(p => p[1]);
    if (vs.length) B.push([(lo + hi) / 2, vs.reduce((s, x) => s + x, 0) / vs.length]);
  }
  const V = B.map(p => p[1]), vmax = Math.max(...V), vmin = Math.min(...V), f = B[0], l = B[B.length - 1];
  const fit = mkgFit(B), mean = V.reduce((s, x) => s + x, 0) / V.length;
  const straight = () => { const s1 = third(0), s3 = third(2); return fit.r2 >= .9 && s1 * s3 > 0 && Math.min(Math.abs(s1), Math.abs(s3)) / Math.max(Math.abs(s1), Math.abs(s3)) >= .35; };
  const third = k => mkgFit(B.slice(Math.floor(k * B.length / 3), Math.max(Math.floor(k * B.length / 3) + 2, Math.floor((k + 1) * B.length / 3)))).a;
  if (want === 'flat') {
    if (vmax - vmin > .16) return res(0, 'رسمك ليس خطاً أفقياً');
    if (mean < .06) return res(0, 'الخط منطبق على المحور الأفقي');
    return res(1);
  }
  if (want === 'up') {
    if (fit.a < .15 || vmax - vmin < .15) return res(0, 'رسمك لا يميل لأعلى');
    if (!straight()) return res(0, 'رسمك ليس خطاً مستقيماً');
    const fromO = Math.abs(fit.b) <= .13 && u0 <= .25;
    return fromO ? res(1) : res(.5, 'الخط مستقيم لكنه لا يبدأ من نقطة الأصل');
  }
  if (want === 'down') {
    if (fit.a > -.15 || vmax - vmin < .2) return res(0, 'رسمك لا ينزل لأسفل');
    if (!straight()) return res(0, 'رسمك ليس خطاً مستقيماً');
    const axes = u0 <= .15 && f[1] >= .35 && l[1] <= .14;
    return axes ? res(1) : res(.5, 'الخط مستقيم لكنه لا يصل إلى المحورين');
  }
  if (want === 'inv') {
    if (f[1] - l[1] < .3) return res(0, 'رسمك لا يتناقص');
    const s1 = third(0), s3 = third(2);
    if (!(s1 < 0 && s1 <= 2 * s3 - .3)) return res(0, fit.r2 > .93 ? 'رسمك خط مستقيم وليس منحنى' : 'شكل المنحنى مختلف');
    return res(1);
  }
  if (want === 'bell') {
    const im = V.indexOf(vmax), pos = (B[im][0] - u0) / span;
    if (pos < .2 || pos > .8 || vmax - f[1] < .3 || vmax - l[1] < .3) return res(0, 'رسمك لا يرتفع ثم ينخفض');
    return res(1);
  }
  return null;
}

/* ---------------- لوحة الرسم على المحاور ---------------- */
// يرسم رمزاً مع حرف سفلي: v_x و F_avg
function mkgLabel(c, txt, x, y, align) {
  const m = String(txt).match(/^([^_]+)_(\S+)(.*)$/);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const parts = m ? [[m[1], 15, 0], [m[2], 11, 4], [m[3], 15, 0]] : [[txt, 15, 0]];
  const w = parts.reduce((s, [t, sz]) => { c.font = `italic 600 ${sz}px Georgia, "Times New Roman", serif`; return s + c.measureText(t).width; }, 0);
  let cx = align === 'right' ? x - w : x;
  parts.forEach(([t, sz, dy]) => { c.font = `italic 600 ${sz}px Georgia, "Times New Roman", serif`; c.fillText(t, cx, y + dy); cx += c.measureText(t).width; });
}
function mkgPaint(cv) {
  const L = cv._L; if (!L) return;
  const c = cv.getContext('2d'), { W, H, ox, oy, gw, gh } = L;
  c.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
  c.clearRect(0, 0, W, H); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  // ورق رسم بياني
  c.lineWidth = 1;
  for (let x = ox, i = 0; x <= W; x += 10, i++) { c.strokeStyle = i % 5 ? '#EEF2F7' : '#D9E2EE'; c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, H); c.stroke(); }
  for (let x = ox - 10, i = 1; x >= 0; x -= 10, i++) { c.strokeStyle = i % 5 ? '#EEF2F7' : '#D9E2EE'; c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, H); c.stroke(); }
  for (let y = oy, i = 0; y >= 0; y -= 10, i++) { c.strokeStyle = i % 5 ? '#EEF2F7' : '#D9E2EE'; c.beginPath(); c.moveTo(0, y + .5); c.lineTo(W, y + .5); c.stroke(); }
  for (let y = oy + 10, i = 1; y <= H; y += 10, i++) { c.strokeStyle = i % 5 ? '#EEF2F7' : '#D9E2EE'; c.beginPath(); c.moveTo(0, y + .5); c.lineTo(W, y + .5); c.stroke(); }
  // المحوران مع السهمين
  c.strokeStyle = '#111'; c.fillStyle = '#111'; c.lineWidth = 2.2; c.lineCap = 'round';
  const xe = ox + gw + 12, ye = oy - gh - 12;
  c.beginPath(); c.moveTo(ox, oy); c.lineTo(xe, oy); c.moveTo(ox, oy); c.lineTo(ox, ye); c.stroke();
  c.beginPath(); c.moveTo(xe + 4, oy); c.lineTo(xe - 6, oy - 5); c.lineTo(xe - 6, oy + 5); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(ox, ye - 4); c.lineTo(ox - 5, ye + 6); c.lineTo(ox + 5, ye + 6); c.closePath(); c.fill();
  mkgLabel(c, L.y, ox + 9, ye + 8, 'left');
  mkgLabel(c, L.x, xe + 2, oy + 21, 'right');
  c.font = 'italic 600 13px Georgia, serif'; c.textAlign = 'right'; c.fillText('0', ox - 5, oy + 15);
  // رسم الطالب بالحبر الأزرق
  c.strokeStyle = '#1D4ED8'; c.lineWidth = 3; c.lineJoin = 'round'; c.lineCap = 'round';
  (cv._strokes || []).concat(cv._cur ? [cv._cur] : []).forEach(s => {
    if (s.length < 2) return;
    c.beginPath();
    for (let i = 0; i + 1 < s.length; i += 2) { const x = ox + s[i] / 1000 * gw, y = oy - s[i + 1] / 1000 * gh; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    if (s.length === 2) c.lineTo(ox + s[0] / 1000 * gw + .1, oy - s[1] / 1000 * gh);
    c.stroke();
  });
}
function mkgTop() { const t = S.stack[S.stack.length - 1]; return t && t.type === 'mockx' ? t : null; }
function mkgSetup(cv) {
  const box = cv.parentElement, W = Math.max(240, box.clientWidth), H = Math.round(Math.min(290, Math.max(210, W * .6)));
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cv._L = { W, H, dpr, ox: 34, oy: H - 30, gw: W - 34 - 30, gh: H - 30 - 34, y: cv.dataset.y || '', x: cv.dataset.x || '' };
  const top = mkgTop(), st = top && mkxGet(top.k, +top.i);
  cv._strokes = (st && st.d && st.d[cv.dataset.k]) || [];
  mkgPaint(cv);
  if (cv._on) return; cv._on = 1;
  const at = e => { const r = cv.getBoundingClientRect(), L = cv._L;
    const u = Math.max(-.05, Math.min(1.08, (e.clientX - r.left - L.ox) / L.gw)), v = Math.max(-.05, Math.min(1.08, (L.oy - (e.clientY - r.top)) / L.gh));
    return [Math.round(u * 1000), Math.round(v * 1000)]; };
  cv.addEventListener('pointerdown', e => {
    if (cv.dataset.lock) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    cv._cur = at(e); cv._pid = e.pointerId; mkgPaint(cv);
  });
  cv.addEventListener('pointermove', e => {
    if (!cv._cur || e.pointerId !== cv._pid) return;
    e.preventDefault();
    const p = at(e), s = cv._cur, L = cv._L;
    if (Math.hypot((p[0] - s[s.length - 2]) / 1000 * L.gw, (p[1] - s[s.length - 1]) / 1000 * L.gh) < 2.5) return;
    s.push(p[0], p[1]); mkgPaint(cv);
  });
  const end = e => {
    if (!cv._cur || e.pointerId !== cv._pid) return;
    const s = cv._cur; cv._cur = null;
    if (s.length >= 4) mkgSave(cv, d => d.push(s));
    mkgPaint(cv);
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
}
function mkgSave(cv, fn) {
  const top = mkgTop(); if (!top) return;
  const st = mkxGet(top.k, +top.i); if (!st) return;
  st.d = st.d || {}; const d = st.d[cv.dataset.k] = st.d[cv.dataset.k] || [];
  fn(d); if (!d.length) delete st.d[cv.dataset.k];
  mkxPut(top.k, +top.i, st); cv._strokes = d;
  if (typeof mkxBtnSync === 'function') mkxBtnSync(cv);
}
function mkgUndo(k, all) {
  const cv = document.querySelector(`.mkx-cv[data-k="${k}"]`); if (!cv || cv.dataset.lock) return;
  mkgSave(cv, d => { if (all) d.length = 0; else d.pop(); }); mkgPaint(cv);
}
// مربعات الكتابة تكبر مع النص
function mkgGrow(t) { t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight + 2, 36) + 'px'; }
function mkgAfter() {
  document.querySelectorAll('.mkx-cv').forEach(mkgSetup);
  document.querySelectorAll('.mkx-ta').forEach(mkgGrow);
}
let mkgRz = 0;
window.addEventListener('resize', () => { clearTimeout(mkgRz); mkgRz = setTimeout(() => { if (mkgTop()) document.querySelectorAll('.mkx-cv').forEach(mkgSetup); }, 150); });
