'use strict';
/* رسومات «جهّزني للفاينال» للصف الثاني عشر (7 ديسمبر 2026، طلب المعلم «بنفس الطريقة»):
   كل أشكال ملف «المراجعة النهائية للصف الثاني عشر» مرسومة من جديد كرسومات متجهة (SVG) بنفس محتوى أشكال المعلم،
   وبنفس أسلوب رسومات الحادي عشر (final-fig.js، ومنه الدوال المساعدة FNF و fnArr و fnM و fnAr ...).
   الاسم يبدأ بـ k_ وهو قيمة img في final-q12.js.
   في أسئلة «قارن» يكون الشكل (1) دائماً على اليمين والشكل (2) على اليسار، مثل ترتيب الأعمدة في الجدول. */

const FK = { skin: '#F1C6A0', hair: '#3A2A20', wood: '#B57B48', woodD: '#7E5230', steel: '#B8C6DA', steelD: '#7D8FA8', door: '#F2A765', doorD: '#C77E3E', gold: '#E8C25A', brick: '#B9654A' };
function fnDk(hex, k = .72) {
  const n = parseInt(hex.slice(1), 16), c = v => Math.round(v * k).toString(16).padStart(2, '0');
  return '#' + c(n >> 16 & 255) + c(n >> 8 & 255) + c(n & 255);
}
const fnPl = (pts, col, w, extra = '') => `<polyline points="${pts.map(p => p.map(fnR).join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
// شخص من مفاصل: h الرأس، n الرقبة، p الحوض، k1/f1 الساق الخلفية، k2/f2 الأمامية، e1/w1 الذراع الخلفية، e2/w2 الأمامية
function fnBody(j, c = {}) {
  const sh = c.shirt || FNF.blu, pa = c.pants || '#3E5590', so = c.shoe || '#1E2434', face = c.face || 1;
  const shoe = f => `<ellipse cx="${fnR(f[0] + face * 4)}" cy="${fnR(f[1] - 1)}" rx="7.5" ry="3.8" fill="${so}"/>`;
  const hand = w => `<circle cx="${fnR(w[0])}" cy="${fnR(w[1])}" r="3.9" fill="${FK.skin}"/>`;
  const [hx, hy] = j.h, r = c.r || 10.5;
  return `<g>${fnPl([j.p, j.k1, j.f1], fnDk(pa), 9)}${shoe(j.f1)}${c.back || ''}
    ${fnPl([j.n, j.e1, j.w1], fnDk(sh), 7)}${hand(j.w1)}
    ${fnPl([j.n, j.p], sh, 16)}
    ${fnPl([j.p, j.k2, j.f2], pa, 9)}${shoe(j.f2)}
    ${fnPl([j.n, j.e2, j.w2], sh, 7)}${hand(j.w2)}
    <circle cx="${fnR(hx)}" cy="${fnR(hy)}" r="${r}" fill="${FK.skin}"/>
    <path d="M${fnR(hx - r)} ${fnR(hy - 1)}A${r} ${r} 0 0 1 ${fnR(hx + r)} ${fnR(hy - 1)}Q${fnR(hx + face * 2)} ${fnR(hy - r * .55)} ${fnR(hx - r)} ${fnR(hy - 1)}Z" fill="${c.hair || FK.hair}"/>
    <circle cx="${fnR(hx + face * 4.6)}" cy="${fnR(hy + 1)}" r="1.4" fill="#2A1E16"/>${c.front || ''}</g>`;
}
// يقلب الرسم أفقياً حول x = cx (ليصبح الشخص متجهاً لليسار)
const fnFlip = (cx, s) => `<g transform="matrix(-1 0 0 1 ${2 * cx} 0)">${s}</g>`;
// شخص يمشي متجهاً لليمين، قدماه على y
function fnWalk(x, y, c = {}, d = {}) {
  const j = Object.assign({ h: [x + 5, y - 101], n: [x + 2, y - 86], p: [x, y - 50], k1: [x - 9, y - 26], f1: [x - 18, y - 2], k2: [x + 11, y - 27], f2: [x + 17, y - 2],
    e1: [x - 9, y - 67], w1: [x - 13, y - 50], e2: [x + 11, y - 68], w2: [x + 18, y - 54] }, d);
  return fnBody(j, c);
}
// سيارة جانبية (y الأرض)
function fnCar(x, y, w, col, dir = 1) {
  const X = t => fnR(dir > 0 ? x + t * w : x + w - t * w), gl = 'rgba(190,225,255,.75)';
  return `<g>
    <path d="M${X(0)} ${y - 11}L${X(0)} ${y - 25}Q${X(.01)} ${y - 31} ${X(.08)} ${y - 32}L${X(.27)} ${y - 33}Q${X(.36)} ${y - 52} ${X(.45)} ${y - 52}L${X(.72)} ${y - 52}Q${X(.8)} ${y - 51} ${X(.87)} ${y - 33}L${X(.97)} ${y - 30}Q${X(1)} ${y - 28} ${X(1)} ${y - 21}L${X(1)} ${y - 11}Z" fill="${col}"/>
    <path d="M${X(.36)} ${y - 35}Q${X(.4)} ${y - 48} ${X(.46)} ${y - 48}L${X(.6)} ${y - 48}L${X(.6)} ${y - 35}Z" fill="${gl}"/>
    <path d="M${X(.63)} ${y - 35}L${X(.63)} ${y - 48}L${X(.71)} ${y - 48}Q${X(.77)} ${y - 47} ${X(.82)} ${y - 35}Z" fill="${gl}"/>
    <rect x="${Math.min(X(.95), X(1)) }" y="${y - 27}" width="${fnR(w * .05)}" height="5" rx="2" fill="#FFE28A"/>
    ${[.22, .8].map(t => `<circle cx="${X(t)}" cy="${y - 10}" r="${fnR(w * .085)}" fill="#1C2130"/><circle cx="${X(t)}" cy="${y - 10}" r="${fnR(w * .038)}" fill="#AEB8C8"/>`).join('')}</g>`;
}
function fnTruck(x, y, w, col) {
  return `<g><rect x="${x}" y="${y - 66}" width="${fnR(w * .66)}" height="52" rx="3" fill="${col}"/>
    <path d="M${fnR(x + w * .68)} ${y - 14}L${fnR(x + w * .68)} ${y - 48}L${fnR(x + w * .86)} ${y - 48}L${x + w} ${y - 30}L${x + w} ${y - 14}Z" fill="${fnDk(col, .85)}"/>
    <path d="M${fnR(x + w * .74)} ${y - 32}L${fnR(x + w * .74)} ${y - 43}L${fnR(x + w * .84)} ${y - 43}L${fnR(x + w * .93)} ${y - 32}Z" fill="rgba(190,225,255,.75)"/>
    <rect x="${x}" y="${y - 16}" width="${w}" height="5" fill="#2A3142"/>
    ${[.14, .3, .84].map(t => `<circle cx="${fnR(x + t * w)}" cy="${y - 9}" r="9.5" fill="#1C2130"/><circle cx="${fnR(x + t * w)}" cy="${y - 9}" r="4" fill="#AEB8C8"/>`).join('')}</g>`;
}
// خطوط حركة خلف جسم يتحرك لليمين (x الحافة الخلفية)
const fnSpeed = (x, y, n = 3, len = 26) => Array.from({ length: n }, (_, i) => `<line x1="${x - 8 - (i % 2) * 8}" y1="${y + i * 9}" x2="${x - 8 - len - (i % 2) * 8}" y2="${y + i * 9}" stroke="${FNF.mut}" stroke-width="2" stroke-linecap="round"/>`).join('');
// إطار رقم الشكل (1) و(2)
const fnTag = (x, y, s) => fnAr(x, y, s, FNF.mut, 14);
// بندول داخل إطار: (cx, top) نقطة التعليق، L طول الخيط، br نصف قطر الكرة
function fnPendFig(cx, top, L, br, w = 150, a = .62) {
  const Ax = cx - L * Math.sin(a), Ay = top + L * Math.cos(a), Cx = cx + L * Math.sin(a), By = top + L;
  const arc = `M${fnR(Ax)} ${fnR(Ay)}A${L} ${L} 0 0 0 ${fnR(Cx)} ${fnR(Ay)}`;
  return `<rect x="${cx - w / 2}" y="${top - 8}" width="${w}" height="${L + 34}" rx="6" fill="none" stroke="${FNF.faint}" stroke-width="2"/>
    <line x1="${cx - w / 2 + 14}" y1="${top}" x2="${cx + w / 2 - 14}" y2="${top}" stroke="${FNF.ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="${arc}" fill="none" stroke="${FNF.mut}" stroke-width="1.8" stroke-dasharray="4 5"/>
    <line x1="${cx}" y1="${top}" x2="${fnR(Ax)}" y2="${fnR(Ay)}" stroke="${FNF.mut}" stroke-width="1.6" stroke-dasharray="5 4"/>
    <line x1="${cx}" y1="${top}" x2="${fnR(Cx)}" y2="${fnR(Ay)}" stroke="${FNF.mut}" stroke-width="1.6" stroke-dasharray="5 4"/>
    <circle cx="${fnR(Ax)}" cy="${fnR(Ay)}" r="${br}" fill="none" stroke="${FNF.mut}" stroke-width="1.6" stroke-dasharray="3 3"/>
    <circle cx="${fnR(Cx)}" cy="${fnR(Ay)}" r="${br}" fill="none" stroke="${FNF.mut}" stroke-width="1.6" stroke-dasharray="3 3"/>
    <line x1="${cx}" y1="${top}" x2="${cx}" y2="${fnR(By)}" stroke="${FNF.ink}" stroke-width="2"/>
    ${fnBall(cx, fnR(By), br, FNF.amb)}
    ${fnM(fnR(Ax - br - 4), fnR(Ay - 6), 'A', FNF.ink, 15, '', 'end')}${fnM(fnR(Cx + br + 4), fnR(Ay - 6), 'C', FNF.ink, 15, '', 'start')}${fnM(cx + br + 6, fnR(By + 4), 'B', FNF.ink, 15, '', 'start')}`;
}
// باب أمامي (مقابل) داخل إطار، المفصلات على اليسار
function fnDoorFront(x, y, w, h) {
  return `<rect x="${x - 7}" y="${y - 7}" width="${w + 14}" height="${h + 7}" fill="${FK.woodD}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${FK.door}"/>
    ${[1, 2, 3].map(i => `<line x1="${fnR(x + w * i / 4)}" y1="${y + 6}" x2="${fnR(x + w * i / 4)}" y2="${y + h - 4}" stroke="${FK.doorD}" stroke-width="1.4" opacity=".7"/>`).join('')}
    <rect x="${x + 1}" y="${y + 18}" width="5" height="14" rx="1.5" fill="${FK.gold}"/><rect x="${x + 1}" y="${y + h - 34}" width="5" height="14" rx="1.5" fill="${FK.gold}"/>`;
}
// باب مفتوح قليلاً بالمنظور (أشكال «ماذا يحدث» للباب)، المفصلات على اليسار
function fnDoorPersp() {
  return `<line x1="40" y1="198" x2="320" y2="198" stroke="${FNF.mut}" stroke-width="2"/>
    <rect x="58" y="12" width="246" height="12" fill="${FK.woodD}"/><rect x="58" y="12" width="13" height="186" fill="${FK.woodD}"/><rect x="291" y="12" width="13" height="186" fill="${FK.woodD}"/>
    <path d="M71 26L250 44L250 210L71 192Z" fill="${FK.door}"/>
    <path d="M250 44L262 40L262 204L250 210Z" fill="${FK.doorD}"/>
    <line x1="71" y1="110" x2="250" y2="127" stroke="#3A2A20" stroke-width="1.6"/>
    <rect x="71" y="44" width="6" height="15" rx="1.5" fill="${FK.gold}"/><rect x="71" y="160" width="6" height="15" rx="1.5" fill="${FK.gold}"/>`;
}
// حذاء لاعب (جورب أبيض وحذاء بني) و قدمه تتجه لليمين، (x, y) أسفل الكعب
function fnBoot(x, y) {
  return `<rect x="${x}" y="${y - 108}" width="30" height="58" fill="#EEF2F8" stroke="#9AA6BA" stroke-width="1.5"/>
    <line x1="${x}" y1="${y - 96}" x2="${x + 30}" y2="${y - 96}" stroke="#9AA6BA" stroke-width="1.5"/>
    <path d="M${x} ${y - 50}L${x + 30} ${y - 50}L${x + 30} ${y - 26}Q${x + 38} ${y - 17} ${x + 52} ${y - 16}Q${x + 64} ${y - 15} ${x + 64} ${y - 5}L${x + 64} ${y}L${x} ${y}Z" fill="#6B2F18"/>`;
}
// كرة قدم (خماسيات)
function fnSoccer(cx, cy, r) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F4F6FA" stroke="#5B6578" stroke-width="1.6"/>
    <path d="M${cx} ${fnR(cy - r * .32)}l${fnR(r * .3)} ${fnR(r * .22)}-${fnR(r * .12)} ${fnR(r * .36)}h-${fnR(r * .36)}l-${fnR(r * .12)}-${fnR(r * .36)}Z" fill="#2A3142"/>
    ${[[-.8, -.45], [.8, -.45], [0, .95], [-.62, .7], [.62, .7]].map(([a, b]) => `<circle cx="${fnR(cx + a * r * .78)}" cy="${fnR(cy + b * r * .62)}" r="${fnR(r * .16)}" fill="#2A3142"/>`).join('')}`;
}
// يد مبسوطة: الأصابع نحو اليسار، down=true راحة اليد لأسفل
function fnPalm(x, y, down) {
  const s = down ? 1 : -1;
  return `<path d="M${x} ${y - 9}L${x - 62} ${y - 9}Q${x - 76} ${y - 8} ${x - 76} ${y}Q${x - 76} ${y + 8} ${x - 62} ${y + 9}L${x} ${y + 9}Z" fill="${FK.skin}"/>
    <path d="M${x - 30} ${y + s * 7}Q${x - 46} ${y + s * 16} ${x - 52} ${y + s * 12}Q${x - 44} ${y + s * 6} ${x - 34} ${y + s * 2}Z" fill="${fnDk(FK.skin, .88)}"/>
    ${[-3, 3].map(d => `<line x1="${x - 68}" y1="${y + d}" x2="${x - 30}" y2="${y + d}" stroke="${fnDk(FK.skin, .78)}" stroke-width="1" opacity=".7"/>`).join('')}
    <rect x="${x - 2}" y="${y - 11}" width="40" height="22" rx="6" fill="${FNF.blu}" opacity=".85"/>`;
}
// قبضة يد
const fnFist = (x, y, w = 22, h = 26) => `<rect x="${fnR(x - w / 2)}" y="${fnR(y - h / 2)}" width="${w}" height="${h}" rx="7" fill="${FK.skin}"/>${[-.25, 0, .25].map(t => `<line x1="${fnR(x - w / 2 + 3)}" y1="${fnR(y + t * h)}" x2="${fnR(x + w / 2 - 3)}" y2="${fnR(y + t * h)}" stroke="${fnDk(FK.skin, .8)}" stroke-width="1.2"/>`).join('')}`;
// مفتاح ربط من صامولة (x1) إلى نهاية الذراع (x2)
const fnWrench = (x1, x2, y) => `<circle cx="${x1}" cy="${y}" r="13" fill="${FK.steel}"/><path d="M${x1 - 9} ${y - 5}h-7v10h7z" fill="#121826"/><rect x="${x1 - 6}" y="${y - 6}" width="12" height="12" fill="${FNF.mut}" transform="rotate(30 ${x1} ${y})"/>
  <rect x="${x1 + 10}" y="${y - 5}" width="${x2 - x1 - 10}" height="10" rx="5" fill="${FK.steel}"/><line x1="${x1 + 16}" y1="${y}" x2="${x2 - 8}" y2="${y}" stroke="${FK.steelD}" stroke-width="2" stroke-dasharray="6 4"/>`;
// خط قياس أفقي بسهمين ونص
const fnDim = (x1, x2, y, s, c = FNF.mut) => `${fnArr((x1 + x2) / 2, y, x1, y, c, 1.6)}${fnArr((x1 + x2) / 2, y, x2, y, c, 1.6)}<line x1="${x1}" y1="${y - 6}" x2="${x1}" y2="${y + 6}" stroke="${c}" stroke-width="1.6"/><line x1="${x2}" y1="${y - 6}" x2="${x2}" y2="${y + 6}" stroke="${c}" stroke-width="1.6"/>
  <rect x="${fnR((x1 + x2) / 2 - 16)}" y="${y - 10}" width="32" height="20" rx="6" fill="#141A2B"/>${fnM((x1 + x2) / 2, y + 6, s, FNF.ink, 16)}`;
const fnDimV = (x, y1, y2, s, c = FNF.mut) => `${fnArr(x, (y1 + y2) / 2, x, y1, c, 1.6)}${fnArr(x, (y1 + y2) / 2, x, y2, c, 1.6)}<line x1="${x - 6}" y1="${y1}" x2="${x + 6}" y2="${y1}" stroke="${c}" stroke-width="1.6"/><line x1="${x - 6}" y1="${y2}" x2="${x + 6}" y2="${y2}" stroke="${c}" stroke-width="1.6"/>
  <rect x="${x - 19}" y="${fnR((y1 + y2) / 2 - 10)}" width="38" height="20" rx="6" fill="#141A2B"/>${fnAr(x, (y1 + y2) / 2 + 5, s, FNF.ink, 13)}`;
// سهم دائري حول نقطة: cw=true مع عقارب الساعة
function fnSpin(cx, cy, r, cw, c = FNF.ink) {
  const a1 = cw ? 200 : -20, a2 = cw ? 470 : -290, P = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  const [x1, y1] = P(a1), [x2, y2] = P(a2), [x3, y3] = P(a2 + (cw ? -14 : 14));
  return `<path d="M${fnR(x1)} ${fnR(y1)}A${r} ${r} 0 1 ${cw ? 1 : 0} ${fnR(x3)} ${fnR(y3)}" fill="none" stroke="${c}" stroke-width="2.2"/>${fnArr(x3, y3, x2, y2, c, 2.2)}<circle cx="${cx}" cy="${cy}" r="3" fill="none" stroke="${c}" stroke-width="1.6"/>`;
}
// سهم دوران حول محور رأسي (قطع ناقص)
const fnAxisSpin = (x, y, rx = 26) => `<path d="M${x + rx * .2} ${y + 7}A${rx} 7 0 1 1 ${x + rx} ${y}" fill="none" stroke="${FNF.ink}" stroke-width="1.8"/>${fnArr(x + rx * .55, y + 6.4, x + rx * .15, y + 7, FNF.ink, 1.8)}`;
// قضيب أسطواني مائل قليلاً بين نقطتين
const fnRod = (x1, y1, x2, y2, t = 11) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8C96A8" stroke-width="${t}" stroke-linecap="round"/><line x1="${x1}" y1="${y1 - t * .22}" x2="${x2}" y2="${y2 - t * .22}" stroke="#DDE3EC" stroke-width="${t * .32}" stroke-linecap="round" opacity=".8"/><ellipse cx="${x1}" cy="${y1}" rx="${t * .32}" ry="${t * .52}" fill="#C9D1DD" stroke="#5E6878" stroke-width="1"/>`;
// قرص دمبل
const fnDisc = (x, y, h = 34, w = 12) => `<rect x="${fnR(x - w / 2)}" y="${fnR(y - h / 2)}" width="${w}" height="${h}" rx="5" fill="#7C6FB0"/><rect x="${fnR(x - w / 2 + 2)}" y="${fnR(y - h / 2 + 3)}" width="3" height="${h - 6}" rx="1.5" fill="#B7ACE6" opacity=".7"/>`;
// مظلي
function fnChute(cx, y) {
  const cols = [FNF.red, '#F4F6FA', FNF.red, '#F4F6FA', FNF.red];
  return `${cols.map((c, i) => { const a = -50 + i * 20, b = a + 20; return `<path d="M${cx} ${y}L${fnR(cx + 50 * Math.sin(a * Math.PI / 180))} ${fnR(y - 2 - 30 * Math.cos(a * Math.PI / 180))}A50 30 0 0 1 ${fnR(cx + 50 * Math.sin(b * Math.PI / 180))} ${fnR(y - 2 - 30 * Math.cos(b * Math.PI / 180))}Z" fill="${c}"/>`; }).join('')}
    <path d="M${cx - 38} ${y - 6}L${cx - 6} ${y + 30}M${cx + 38} ${y - 6}L${cx + 6} ${y + 30}M${cx - 14} ${y - 2}L${cx - 3} ${y + 30}M${cx + 14} ${y - 2}L${cx + 3} ${y + 30}" stroke="${FNF.mut}" stroke-width="1"/>
    <circle cx="${cx}" cy="${y + 30}" r="6" fill="${FK.skin}"/><rect x="${cx - 6}" y="${y + 36}" width="12" height="16" rx="4" fill="${FNF.vio}"/>
    <line x1="${cx - 3}" y1="${y + 52}" x2="${cx - 5}" y2="${y + 64}" stroke="#3E5590" stroke-width="4" stroke-linecap="round"/><line x1="${cx + 3}" y1="${y + 52}" x2="${cx + 5}" y2="${y + 64}" stroke="#3E5590" stroke-width="4" stroke-linecap="round"/>`;
}

Object.assign(FN_FIG, {
  /* ===================== ماذا يحدث ===================== */
  /* مستويان مائلان بزاويتين مختلفتين لنفس الارتفاع */
  k_incl2() {
    return fnSvg(360, 196, `
      <path d="M60 174L60 34L326 174Z" fill="rgba(76,195,255,.07)"/>
      <line x1="60" y1="34" x2="182" y2="174" stroke="${FNF.ink}" stroke-width="3"/><line x1="60" y1="34" x2="326" y2="174" stroke="${FNF.ink}" stroke-width="3"/>
      <line x1="60" y1="34" x2="60" y2="174" stroke="${FNF.ink}" stroke-width="2.4"/>${fnGround(30, 340, 174)}
      <g transform="rotate(48.9 120 102)"><rect x="104" y="86" width="32" height="20" rx="3" fill="${FNF.amb}"/></g>
      <g transform="rotate(27.8 220 118)"><rect x="204" y="100" width="32" height="20" rx="3" fill="${FNF.pnk}"/></g>
      ${fnDimV(32, 34, 174, 'h')}
      <path d="M166 174A16 16 0 0 0 171 162" fill="none" stroke="${FNF.amb}" stroke-width="2"/><path d="M296 174A30 30 0 0 0 299 160" fill="none" stroke="${FNF.pnk}" stroke-width="2"/>
      ${fnM(152, 166, 'θ', FNF.amb, 15, '1', 'end')}${fnM(280, 166, 'θ', FNF.pnk, 15, '2', 'end')}`, 'مستويان مائلان لنفس الارتفاع بزاويتين مختلفتين');
  },
  /* سيارتان: الأولى بسرعة v والثانية بسرعة 2v */
  k_cars() {
    return fnSvg(360, 140, `
      ${fnCar(206, 118, 130, '#8B97AB')}${fnArr(240, 46, 290, 46, FNF.blu, 2.6)}${fnM(268, 38, 'v', FNF.blu, 18)}${fnTag(330, 136, '(1)')}
      ${fnCar(22, 118, 130, '#56627A')}${fnArr(40, 46, 140, 46, FNF.amb, 2.6)}${fnM(92, 38, '2v', FNF.amb, 18)}${fnTag(30, 136, '(2)')}
      <line x1="180" y1="20" x2="180" y2="130" stroke="${FNF.faint}" stroke-width="2"/>${fnGround(12, 168, 118)}${fnGround(196, 352, 118)}`, 'سيارة بسرعة v وسيارة بسرعة 2v');
  },
  /* مطرقة تسقط على مسمار في قطعة خشبية */
  k_hammer() {
    return fnSvg(360, 214, `
      <rect x="60" y="168" width="240" height="34" rx="3" fill="${FK.wood}"/><path d="M70 178h80M190 190h90M100 194h60" stroke="${FK.woodD}" stroke-width="1.6"/>
      <rect x="176" y="146" width="8" height="26" fill="${FK.steel}"/><rect x="166" y="140" width="28" height="7" rx="2" fill="${FK.steel}"/>
      <rect x="208" y="40" width="10" height="92" rx="4" fill="${FK.woodD}" transform="rotate(-62 213 86)"/>
      <rect x="158" y="44" width="44" height="34" rx="4" fill="#8E99AD"/><rect x="162" y="78" width="36" height="8" rx="2" fill="#6E7990"/>
      ${fnArr(180, 92, 180, 132, FNF.pnk, 2.6, '6 5')}
      ${fnDimV(112, 86, 140, 'h')}`, 'مطرقة تسقط على مسمار في قطعة خشبية');
  },
  /* تفاحة تسقط سقوطاً حراً من غصن */
  k_apple() {
    const ys = [64, 88, 124, 172];
    return fnSvg(360, 206, `
      <path d="M40 30Q120 20 196 40" stroke="${FK.woodD}" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${[[70, 20, -20], [110, 18, 25], [150, 26, -10], [184, 34, 30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="16" ry="7" fill="${FNF.grn}" transform="rotate(${r} ${x} ${y})"/>`).join('')}
      <line x1="180" y1="38" x2="180" y2="52" stroke="${FK.woodD}" stroke-width="2.4"/>
      ${ys.map((y, i) => `<g opacity="${(.3 + i * .23).toFixed(2)}"><circle cx="180" cy="${y}" r="13" fill="${FNF.red}"/><path d="M180 ${y - 13}q3 -6 7 -7" stroke="${FK.woodD}" stroke-width="2" fill="none"/><circle cx="175" cy="${y - 4}" r="3.6" fill="#fff" opacity=".45"/></g>`).join('')}
      ${fnArr(214, 70, 214, 168, FNF.amb, 2.4)}${fnAr(226, 124, 'سقوط حر', FNF.amb, 13, 'start')}${fnGround(120, 250, 192)}`, 'تفاحة تسقط سقوطاً حراً');
  },
  /* بندول بسيط: A و C أعلى نقطتين وB أدنى نقطة */
  k_pend() {
    return fnSvg(360, 184, fnPendFig(180, 20, 130, 11, 230), 'بندول بسيط بين النقطتين A و C ويمر بالنقطة B');
  },
  /* طفل بزلاجة على مستوى أملس منحنٍ: الموضع (2) على ارتفاع 1 m والموضع (3) أقصى ارتفاع */
  k_ramp() {
    const P = t => [Math.pow(1 - t, 2) * 40 + 2 * (1 - t) * t * 250 + t * t * 300, Math.pow(1 - t, 2) * 190 + 2 * (1 - t) * t * 188 + t * t * 30];
    const D = t => [2 * (1 - t) * 210 + 2 * t * 50, 2 * (1 - t) * -2 + 2 * t * -158];
    const skater = (t, n) => {
      const [x, y] = P(t), [dx, dy] = D(t), ang = Math.atan2(dy, dx) * 180 / Math.PI;
      return `<g transform="translate(${fnR(x)} ${fnR(y)}) rotate(${fnR(ang)})"><rect x="-17" y="-7" width="34" height="5" rx="2.5" fill="${FNF.pnk}"/><circle cx="-10" cy="-1.5" r="2.6" fill="#1C2130"/><circle cx="10" cy="-1.5" r="2.6" fill="#1C2130"/>
        <g transform="scale(.42) translate(0 -18)">${fnWalk(0, 0, { shirt: FNF.amb }, { k1: [-12, -24], f1: [-14, -2], k2: [14, -26], f2: [14, -2], e1: [-16, -70], w1: [-30, -76], e2: [16, -72], w2: [30, -80] })}</g></g>
        <circle cx="${fnR(x - 26)}" cy="${fnR(y + 2)}" r="9" fill="none" stroke="${FNF.pnk}" stroke-width="1.6"/>${fnAr(fnR(x - 26), fnR(y + 7), n, FNF.pnk, 12)}`;
    };
    const pts = Array.from({ length: 31 }, (_, i) => P(i / 30));
    const [x2, y2] = P(.45);
    return fnSvg(360, 204, `
      <path d="M${pts.map(p => p.map(fnR).join(' ')).join('L')}L300 190Z" fill="rgba(76,195,255,.08)"/>
      <path d="M${pts.map(p => p.map(fnR).join(' ')).join('L')}" fill="none" stroke="${FNF.ink}" stroke-width="3"/>
      <line x1="300" y1="30" x2="300" y2="190" stroke="${FNF.ink}" stroke-width="2"/>${fnGround(30, 330, 190)}
      ${fnArr(fnR(x2 + 12), 172, fnR(x2 + 12), fnR(y2 + 4), FNF.red, 1.8)}${fnArr(fnR(x2 + 12), 172, fnR(x2 + 12), 188, FNF.red, 1.8)}${fnAr(fnR(x2 + 30), 178, '1 m', FNF.red, 12)}
      ${skater(.45, '2')}${skater(.92, '3')}`, 'طفل بزلاجة على مستوى منحنٍ أملس');
  },
  /* باب: القوة عند الطرف البعيد عمودية على الباب */
  k_door1() {
    return fnSvg(360, 214, `${fnDoorPersp()}${fnArr(248, 126, 162, 150, FNF.blu, 3.6)}${fnVec(170, 178, 'F', '#1F2A44', 20)}`, 'قوة عند الطرف البعيد للباب');
  },
  /* باب: القوة عند محور الدوران (المفصلات) */
  k_door2() {
    return fnSvg(360, 214, `${fnDoorPersp()}${fnArr(74, 110, 150, 82, FNF.blu, 3.6)}${fnVec(176, 92, 'F', '#1F2A44', 20)}`, 'قوة عند مفصلات الباب');
  },
  /* باب: القوة على امتداد الباب نحو محور الدوران */
  k_door3() {
    return fnSvg(360, 214, `${fnDoorPersp()}${fnArr(244, 126.4, 164, 118.8, FNF.blu, 3.6)}${fnVec(150, 156, 'F', '#1F2A44', 20)}`, 'قوة على امتداد الباب نحو المفصلات');
  },
  /* موقع الثقل خارج المساحة الحاملة: جسم على شكل L وشخص ظهره للحائط */
  k_wall() {
    const cg = (x, y, by, b1, b2) => `${fnDot(x, y, FNF.vio, 5)}<line x1="${x}" y1="${y}" x2="${x}" y2="${by}" stroke="${FNF.vio}" stroke-width="2" stroke-dasharray="5 4"/>${fnArr(x, by - 18, x, by, FNF.vio, 2)}
      <line x1="${b1}" y1="${by + 3}" x2="${b2}" y2="${by + 3}" stroke="${FNF.grn}" stroke-width="4" stroke-linecap="round"/>`;
    return fnSvg(360, 214, `
      ${fnGround(14, 346, 196)}
      <path d="M30 196L30 52L130 52L130 82L58 82L58 196Z" fill="${FNF.red}"/>
      ${cg(102, 67, 193, 30, 58)}<path d="M120 36A58 58 0 0 1 148 92" fill="none" stroke="${FNF.mut}" stroke-width="1.8" stroke-dasharray="4 4"/>${fnArr(146, 82, 149, 96, FNF.mut, 1.8)}
      <rect x="182" y="30" width="18" height="166" fill="${FK.brick}"/>${[50, 80, 110, 140, 170].map(y => `<line x1="182" y1="${y}" x2="200" y2="${y}" stroke="#7E3C2A" stroke-width="1.4"/>`).join('')}
      ${fnBody({ h: [290, 140], n: [272, 124], p: [208, 112], k1: [207, 152], f1: [206, 192], k2: [210, 152], f2: [210, 192], e1: [278, 150], w1: [282, 180], e2: [272, 150], w2: [276, 182] }, { shirt: FNF.grn, pants: '#7A4A2A', face: 1 })}
      ${cg(250, 118, 193, 202, 230)}<path d="M300 112A44 44 0 0 1 318 160" fill="none" stroke="${FNF.mut}" stroke-width="1.8" stroke-dasharray="4 4"/>${fnArr(316, 150, 318, 164, FNF.mut, 1.8)}`, 'موقع الثقل خارج المساحة الحاملة للجسم');
  },
  /* ركل كرة القدم على خط مستقيم مع مركز ثقلها */
  k_kick1() {
    return fnSvg(360, 160, `${fnBoot(110, 148)}${fnSoccer(200, 132, 22)}${fnArr(176, 132, 238, 132, FNF.blu, 2.8)}${fnDot(200, 132, FNF.red, 3.4)}${fnGround(80, 290, 154)}`, 'ركل الكرة على خط مستقيم مع مركز ثقلها');
  },
  /* ركل كرة القدم من نقطة أسفل مركز ثقلها */
  k_kick2() {
    return fnSvg(360, 160, `<g transform="rotate(-18 120 148)">${fnBoot(110, 148)}</g>${fnSoccer(206, 110, 22)}${fnArr(180, 128, 234, 106, FNF.blu, 2.8)}${fnDot(206, 110, FNF.red, 3.4)}${fnGround(80, 290, 154)}`, 'ركل الكرة من نقطة أسفل مركز ثقلها');
  },
  /* العصا تدور حول محور يمر بمنتصفها، ثم حول محور عند أحد طرفيها */
  k_rods() {
    const panel = (ax, x1, x2) => `<line x1="${ax}" y1="18" x2="${ax}" y2="150" stroke="${FNF.ink}" stroke-width="1.8"/>${fnAxisSpin(ax - 13, 34, 26)}
      ${fnRod(x1, 104, x2, 92)}<line x1="${x1}" y1="114" x2="${x1}" y2="134" stroke="${FNF.mut}" stroke-dasharray="3 3"/><line x1="${x2}" y1="102" x2="${x2}" y2="134" stroke="${FNF.mut}" stroke-dasharray="3 3"/>${fnDim(x1, x2, 128, 'L')}`;
    return fnSvg(360, 160, `${panel(98, 46, 150)}${panel(318, 214, 318)}${fnTag(330, 156, '(1)')}${fnTag(30, 156, '(2)')}<line x1="180" y1="16" x2="180" y2="150" stroke="${FNF.faint}" stroke-width="2"/>`, 'عصا تدور حول محور بمنتصفها وحول محور عند طرفها');
  },
  /* شخصان: ساقان مستقيمتان، وساقان مثنيتان أثناء الجري */
  k_run() {
    return fnSvg(360, 190, `${fnGround(20, 340, 176)}
      ${fnWalk(100, 176, { shirt: FNF.pnk, pants: '#5B6CB8' }, { k1: [92, 150], f1: [84, 174], k2: [108, 150], f2: [116, 174] })}
      ${fnBody({ h: [262, 82], n: [256, 96], p: [244, 128], k1: [222, 140], f1: [208, 124], k2: [266, 146], f2: [264, 172], e1: [238, 112], w1: [226, 104], e2: [270, 112], w2: [284, 102] }, { shirt: FNF.pnk, pants: '#5B6CB8' })}
      ${fnSpeed(198, 98, 3, 22)}`, 'ساقان مستقيمتان وساقان مثنيتان أثناء الجري');
  },
  /* بهلوان على حبل يمسك عصا طويلة */
  k_rope() {
    return fnSvg(360, 190, `
      <path d="M10 150Q180 166 350 150" fill="none" stroke="${FNF.mut}" stroke-width="2.4"/>
      ${fnBody({ h: [180, 52], n: [180, 66], p: [180, 106], k1: [172, 132], f1: [176, 157], k2: [190, 130], f2: [186, 158], e1: [160, 86], w1: [150, 96], e2: [200, 86], w2: [210, 96] }, { shirt: FNF.vio, pants: '#5B6CB8' })}
      <rect x="168" y="28" width="24" height="16" rx="3" fill="#3A2F6B"/><rect x="162" y="42" width="36" height="5" rx="2" fill="#3A2F6B"/>
      <path d="M40 112Q180 88 320 112" fill="none" stroke="${FNF.red}" stroke-width="5" stroke-linecap="round"/>`, 'بهلوان على حبل يمسك عصا طويلة');
  },
  /* تصادم تام المرونة: كتلتان متساويتان 2 kg */
  k_col1() {
    return fnSvg(360, 120, `
      <rect x="14" y="10" width="332" height="100" rx="12" fill="none" stroke="${FNF.faint}" stroke-width="2"/>
      <circle cx="80" cy="52" r="20" fill="none" stroke="${FNF.ink}" stroke-width="7"/>${fnArr(108, 52, 158, 52, FNF.blu, 2.6)}${fnVec(140, 42, 'v', FNF.blu, 16)}
      <circle cx="262" cy="52" r="20" fill="none" stroke="${FNF.ink}" stroke-width="7"/>
      <text x="80" y="98" class="fm" fill="${FNF.ink}" font-size="16" text-anchor="middle">m<tspan font-size="10" dy="3">1</tspan><tspan dy="-3"> = 2 kg</tspan></text>
      <text x="262" y="98" class="fm" fill="${FNF.ink}" font-size="16" text-anchor="middle">m<tspan font-size="10" dy="3">2</tspan><tspan dy="-3"> = 2 kg</tspan></text>`, 'جسم متحرك يصطدم بجسم ساكن مساوٍ له في الكتلة');
  },
  /* تصادم لا مرن تماماً: قبل التصادم وبعده */
  k_col2() {
    const blk = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity=".9"/>${Array.from({ length: Math.ceil((w + h) / 9) }, (_, i) => `<line x1="${Math.max(x, x + i * 9 - h)}" y1="${Math.min(y + h, y + h - (x + i * 9 - h < x ? x - (x + i * 9 - h) : 0))}" x2="${Math.min(x + w, x + i * 9)}" y2="${y + Math.max(0, x + i * 9 - (x + w))}" stroke="#121826" stroke-width="1" opacity=".45"/>`).join('')}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${FNF.ink}" stroke-width="1.5"/>`;
    const t = (x, y, s, sub, rest) => `<text x="${x}" y="${y}" class="fm" fill="${FNF.ink}" font-size="15" text-anchor="middle">${s}<tspan font-size="10" dy="3">${sub}</tspan><tspan dy="-3">${rest}</tspan></text>`;
    return fnSvg(360, 214, `
      ${fnAr(344, 54, 'قبل التصادم', FNF.mut, 12, 'end')}
      ${blk(70, 46, 52, 40, FNF.blu)}${blk(222, 62, 30, 24, FNF.pnk)}<line x1="40" y1="86" x2="300" y2="86" stroke="${FNF.mut}" stroke-width="2"/>
      ${fnArr(70, 30, 122, 30, FNF.blu, 2.2)}${t(96, 22, 'v', '1', ' = (2) m/s')}${fnArr(252, 46, 214, 46, FNF.pnk, 2.2)}${t(234, 38, 'v', '2', ' = (1) m/s')}
      ${t(96, 104, 'm', '1', ' = (6) kg')}${t(238, 104, 'm', '2', ' = (2) kg')}
      ${fnAr(344, 160, 'بعد التصادم', FNF.mut, 12, 'end')}
      ${blk(124, 150, 52, 40, FNF.blu)}${blk(176, 166, 30, 24, FNF.pnk)}<line x1="40" y1="190" x2="300" y2="190" stroke="${FNF.mut}" stroke-width="2"/>
      ${fnArr(214, 150, 262, 150, FNF.amb, 2.2)}${fnM(240, 142, 'v′', FNF.amb, 15)}${fnAr(240, 172, '(للجسمين معاً)', FNF.amb, 11)}
      <text x="165" y="208" class="fm" fill="${FNF.ink}" font-size="15" text-anchor="middle">(m<tspan font-size="10" dy="3">1</tspan><tspan dy="-3"> + m</tspan><tspan font-size="10" dy="3">2</tspan><tspan dy="-3">)</tspan></text>`, 'كتلتان قبل التصادم وبعده');
  },
  /* سؤال بنك: كتلتان على قضيب، المحور في المنتصف (a) ثم عند إحدى الكتلتين (b) */
  k_bar2() {
    const mass = x => `<ellipse cx="${x}" cy="80" rx="8" ry="22" fill="#4A5266"/><ellipse cx="${x}" cy="80" rx="4" ry="15" fill="#6F7A92"/>${fnM(x, 48, 'm', FNF.ink, 15)}`;
    const panel = (x1, x2, ax, lbl, dims) => `<line x1="${x1}" y1="80" x2="${x2}" y2="80" stroke="#8C96A8" stroke-width="4"/>${mass(x1)}${mass(x2)}
      <line x1="${ax}" y1="18" x2="${ax}" y2="134" stroke="${FNF.ink}" stroke-width="1.6" stroke-dasharray="5 4"/>${fnAxisSpin(ax - 11, 26, 22)}${dims}${fnAr((x1 + x2) / 2, 156, lbl, FNF.mut, 13)}`;
    return fnSvg(360, 166, `
      ${panel(24, 156, 90, '(a)', fnDim(24, 90, 116, 'R') + fnDim(90, 156, 116, 'R'))}
      ${panel(206, 338, 206, '(b)', fnDim(206, 338, 116, '2R'))}
      <line x1="180" y1="16" x2="180" y2="150" stroke="${FNF.faint}" stroke-width="2"/>`, 'كتلتان على قضيب والمحور في المنتصف ثم عند إحدى الكتلتين');
  },
  /* سؤال بنك: لاعب يمسك مضرب البيسبول من طرفه */
  k_bat() {
    return fnSvg(360, 200, `${fnGround(60, 300, 186)}
      ${fnBody({ h: [168, 50], n: [166, 66], p: [160, 110], k1: [140, 140], f1: [128, 184], k2: [182, 142], f2: [196, 184], e1: [150, 86], w1: [184, 82], e2: [180, 88], w2: [190, 80] }, { shirt: '#4A5A9A', pants: '#E8ECF4', shoe: '#2A3142' })}
      <rect x="166" y="38" width="24" height="9" rx="3" fill="#2E3C78"/>
      <line x1="190" y1="80" x2="300" y2="30" stroke="#C99860" stroke-width="7" stroke-linecap="round"/><line x1="230" y1="62" x2="300" y2="30" stroke="#C99860" stroke-width="11" stroke-linecap="round"/>
      <path d="M318 46A130 130 0 0 1 300 150" fill="none" stroke="${FNF.mut}" stroke-width="2" stroke-dasharray="5 5"/>${fnArr(304, 136, 298, 152, FNF.mut, 2)}
      ${fnDot(190, 80, FNF.red, 4)}`, 'لاعب يمسك مضرب البيسبول من طرفه ويدوّره');
  },

  /* ===================== علّل ===================== */
  /* ولد يمسك الباب من خلفه */
  k_door0() {
    return fnSvg(360, 210, `${fnGround(60, 300, 196)}${fnDoorFront(124, 22, 110, 174)}
      <circle cx="248" cy="74" r="13" fill="${FK.skin}"/><path d="M235 72A13 13 0 0 1 261 72Q250 64 235 72Z" fill="${FK.hair}"/><circle cx="243" cy="75" r="1.6" fill="#2A1E16"/>
      <rect x="230" y="90" width="12" height="16" rx="5" fill="${FK.skin}"/>`, 'ولد يمسك باباً');
  },
  /* نبلة بها حجر، وقوس بسهم: الخيط المطاطي مشدود للخلف */
  k_sling() {
    return fnSvg(360, 200, `
      <path d="M110 186L110 120M110 122L92 76M110 122L128 76" stroke="${FK.woodD}" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M92 78L48 120M128 78L48 120" stroke="${FNF.amb}" stroke-width="3"/><circle cx="46" cy="121" r="9" fill="#8E99AD"/>
      ${fnArr(38, 128, 12, 150, FNF.pnk, 2.6)}${fnM(22, 172, 'F', FNF.pnk, 18)}
      ${fnAr(98, 62, 'شريط مطاطي', FNF.amb, 12)}${fnAr(60, 150, 'حجر', FNF.ink, 12)}
      <line x1="180" y1="16" x2="180" y2="190" stroke="${FNF.faint}" stroke-width="2"/>
      <path d="M262 24Q312 100 262 176" fill="none" stroke="${FK.woodD}" stroke-width="7" stroke-linecap="round"/>
      <path d="M262 24L214 100L262 176" fill="none" stroke="${FNF.ink}" stroke-width="1.6"/>
      <line x1="214" y1="100" x2="330" y2="100" stroke="#C99860" stroke-width="3"/><path d="M342 100L326 93L326 107Z" fill="#AEB8C8"/><path d="M214 100l-8 -6v12z" fill="${FNF.red}"/>
      ${fnArr(214, 112, 196, 128, FNF.pnk, 2.2)}`, 'نبلة بها حجر وقوس بسهم مشدودان للخلف');
  },
  /* رفع كرة إلى ارتفاع 2 m بثلاث طرق: درج، مستوى مائل، رأسياً */
  k_stairs() {
    const st = [0, 1, 2, 3].map(i => `<rect x="${24 + i * 22}" y="${180 - (i + 1) * 27.5}" width="${88 - i * 22}" height="27.5" fill="#5D6C9E" stroke="#3A466E"/>`).join('');
    return fnSvg(360, 196, `${fnGround(10, 350, 180)}
      ${st}${fnBall(100, 60, 9, FNF.pnk)}${fnDimV(132, 70, 180, '2 m')}
      <path d="M158 180L248 70L248 180Z" fill="rgba(76,195,255,.08)"/><line x1="158" y1="180" x2="248" y2="70" stroke="${FNF.ink}" stroke-width="3"/>${fnBall(244, 60, 9, FNF.pnk)}${fnBall(196, 124, 9, FNF.pnk, .3)}${fnDimV(272, 70, 180, '2 m')}
      <line x1="320" y1="70" x2="320" y2="180" stroke="${FNF.mut}" stroke-width="1.6" stroke-dasharray="4 4"/>${fnBall(320, 60, 9, FNF.pnk)}${fnBall(320, 170, 9, FNF.pnk, .3)}${fnArr(338, 160, 338, 78, FNF.amb, 2)}`, 'كرة ترفع إلى ارتفاع 2 m بالدرج وبالمستوى المائل ورأسياً');
  },
  /* سيارة لعبة بنابض: طاقة كامنة 10 J تتحول إلى 8 J حركية و2 J حرارية */
  k_toycar() {
    const coil = Array.from({ length: 5 }, (_, i) => `<ellipse cx="${150 + i * 7}" cy="70" rx="${26 - i * 4}" ry="${22 - i * 3}" fill="none" stroke="#C9D3E2" stroke-width="3"/>`).join('');
    return fnSvg(360, 200, `${fnGround(30, 330, 182)}
      <path d="M70 140L250 120L276 150L96 170Z" fill="#7A47B8"/><path d="M70 140L96 170L96 182L70 152Z" fill="#5C3292"/>
      ${coil}<rect x="146" y="96" width="44" height="34" rx="6" fill="#8B97AB"/>
      ${[[100, 168], [262, 150], [84, 150], [240, 132]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${i < 2 ? 15 : 13}" ry="${i < 2 ? 18 : 16}" fill="${i < 2 ? FNF.red : fnDk(FNF.red)}"/><ellipse cx="${x}" cy="${y}" rx="5" ry="6" fill="#FFD2D2"/>`).join('')}
      ${fnSpeed(60, 112, 3, 28)}
      ${fnAr(214, 44, '(10) J PE', FNF.amb, 14, 'start')}${fnAr(270, 98, '(8) J KE', FNF.blu, 14, 'start')}${fnAr(186, 196, 'طاقة حرارية', FNF.pnk, 13, 'end')}<text x="108" y="196" class="fa" fill="${FNF.pnk}" font-size="13" text-anchor="end" direction="ltr">(2) J</text>
      <path d="M112 186q4 -6 0 -12t0 -12M124 186q4 -6 0 -12t0 -12" stroke="${FNF.pnk}" stroke-width="1.6" fill="none"/>`, 'سيارة لعبة بنابض وتحولات الطاقة');
  },
  /* مظلي يهبط بسرعته الحدية */
  k_para() {
    return fnSvg(360, 220, `
      ${fnChute(110, 40)}${fnChute(110, 150)}
      ${fnArr(110, 112, 110, 140, FNF.amb, 2.4)}
      <text x="190" y="40" class="fm" fill="${FNF.ink}" font-size="15">V = constant</text><text x="190" y="62" class="fm" fill="${FNF.ink}" font-size="15">ΔKE = 0</text>
      <text x="190" y="118" class="fm" fill="${FNF.amb}" font-size="15">ΔPE ↓</text>${fnAr(190, 138, 'طاقة حرارية ↑', FNF.pnk, 13, 'start')}
      <text x="190" y="192" class="fm" fill="${FNF.ink}" font-size="15">ΔKE = 0</text>`, 'مظلي يهبط بسرعته الحدية');
  },
  /* مطرقة مخلبية ذات ذراع طويلة تسحب مسماراً */
  k_claw() {
    return fnSvg(360, 210, `
      <rect x="30" y="160" width="300" height="36" rx="3" fill="${FK.wood}"/><path d="M40 172h90M180 184h120M60 188h70" stroke="${FK.woodD}" stroke-width="1.6"/>
      <rect x="104" y="132" width="7" height="34" fill="${FK.steel}"/><rect x="96" y="128" width="23" height="6" rx="2" fill="${FK.steel}"/>
      <path d="M100 134Q104 118 128 116L156 116Q172 120 170 160L150 160Q150 136 132 136L118 136Q112 140 106 140Z" fill="#8E99AD"/>
      <line x1="160" y1="124" x2="296" y2="36" stroke="${FK.woodD}" stroke-width="12" stroke-linecap="round"/>
      ${fnDot(160, 160, FNF.red, 5)}<line x1="160" y1="160" x2="300" y2="40" stroke="${FNF.amb}" stroke-width="1.8" stroke-dasharray="6 5"/>${fnM(240, 86, 'd', FNF.amb, 18)}
      ${fnArr(298, 34, 334, 76, FNF.pnk, 3)}${fnVec(336, 56, 'F', FNF.pnk, 18)}`, 'مطرقة مخلبية ذات ذراع طويلة تسحب مسماراً');
  },
  /* مفتاحان: ذراع d وذراع 2d */
  k_wr2() {
    return fnSvg(360, 214, `
      ${fnWrench(54, 186, 54)}${fnFist(196, 54)}${fnArr(196, 40, 196, 8, FNF.pnk, 2.6)}${fnVec(214, 26, 'F', FNF.pnk, 16)}${fnDim(54, 196, 84, 'd')}${fnAr(310, 60, 'عزم دوران أكبر', FNF.ink, 13)}
      ${fnWrench(54, 300, 150)}${fnFist(310, 150)}${fnArr(310, 136, 310, 104, FNF.pnk, 2.6)}${fnVec(328, 122, 'F', FNF.pnk, 16)}${fnDim(54, 310, 182, '2d')}${fnAr(180, 210, 'عزم دوران أكبر بكثير', FNF.ink, 13)}`, 'مفتاح ذراعه d ومفتاح ذراعه 2d');
  },
  /* باب تؤثر عليه قوة توازي ذراعها */
  k_door4() {
    return fnSvg(360, 210, `${fnGround(60, 300, 196)}${fnDoorFront(110, 22, 140, 174)}<circle cx="238" cy="116" r="4.5" fill="${FK.gold}"/>
      ${fnArr(222, 96, 140, 96, FNF.blu, 3.4)}${fnVec(176, 84, 'F', '#1F2A44', 20)}`, 'قوة توازي ذراعها على باب');
  },
  /* دمبل: القرصان قريبان من اليد (1) ثم بعيدان عنها (2) */
  k_dumb2() {
    const row = (y, d, lbl) => `<line x1="30" y1="${y}" x2="330" y2="${y}" stroke="#5A4E92" stroke-width="7" stroke-linecap="round"/>${fnDisc(180 - d, y)}${fnDisc(180 - d - 14, y)}${fnDisc(180 + d, y)}${fnDisc(180 + d + 14, y)}${fnFist(180, y)}${fnAr(330, y + 38, lbl, FNF.mut, 13, 'end')}`;
    return fnSvg(360, 210, `${row(52, 34, '(1) من السهل أن يدور')}${row(148, 120, '(2) من الصعب أن يدور')}`, 'دمبل قرصاه قريبان من اليد ثم بعيدان عنها');
  },
  /* اصطدام سيارة بكومة قش (أ) وبحائط إسمنتي (ب) */
  k_crash() {
    const hay = `<path d="M262 122Q270 58 304 54Q338 58 346 122Z" fill="#E5C14B"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${270 + i * 8} ${118 - (i % 3) * 3}q4 -24 ${i % 2 ? 6 : -4} -44" stroke="#B8932A" stroke-width="1.4" fill="none"/>`).join('')}`;
    return fnSvg(360, 150, `
      ${fnCar(208, 122, 80, '#F08A3C')}${fnSpeed(210, 92, 3, 8)}${hay}${fnAr(304, 40, 'قش', FNF.ink, 13)}${fnAr(352, 18, '(أ)', FNF.mut, 14, 'end')}
      <line x1="180" y1="12" x2="180" y2="140" stroke="${FNF.faint}" stroke-width="2"/>
      ${fnCar(64, 122, 80, '#F08A3C')}${fnSpeed(64, 92, 3, 16)}
      <rect x="148" y="40" width="14" height="82" fill="#8E99AD"/>${[52, 68, 84, 100, 116].map(y => `<line x1="148" y1="${y}" x2="162" y2="${y}" stroke="#5E6878" stroke-width="1.2"/>`).join('')}
      ${fnAr(126, 32, 'حائط إسمنتي', FNF.ink, 13)}${fnAr(14, 18, '(ب)', FNF.mut, 14, 'start')}
      ${fnGround(10, 172, 122)}${fnGround(188, 352, 122)}`, 'سيارة تصطدم بكومة قش وسيارة تصطدم بحائط إسمنتي');
  },

  /* ===================== قارن ===================== */
  /* منحنى (القوة – الاستطالة): المساحة تحته (1) وميله (2) */
  k_fx() {
    const ax = (ox, oy) => `<path d="M${ox} ${oy}V${oy - 96}M${ox - 4} ${oy - 91}l4 -6 4 6M${ox} ${oy}H${ox + 120}M${ox + 115} ${oy - 4}l6 4-6 4" stroke="${FNF.ink}" stroke-width="2" fill="none" stroke-linecap="round"/>${fnM(ox + 10, oy - 88, 'F', FNF.ink, 15, '', 'start')}${fnM(ox + 118, oy + 18, 'ΔX', FNF.ink, 14, '', 'end')}`;
    return fnSvg(360, 140, `
      <path d="M214 120L300 44L300 120Z" fill="rgba(255,181,71,.35)"/>${ax(214, 120)}<line x1="214" y1="120" x2="310" y2="36" stroke="${FNF.red}" stroke-width="3"/>${fnTag(344, 22, '(1)')}
      ${ax(30, 120)}<line x1="30" y1="120" x2="126" y2="36" stroke="${FNF.red}" stroke-width="3"/><path d="M66 88.5H102V57" fill="none" stroke="${FNF.blu}" stroke-width="2"/>${fnM(84, 102, 'Δx', FNF.blu, 12)}${fnM(106, 77, 'ΔF', FNF.blu, 12, '', 'start')}${fnTag(160, 22, '(2)')}
      <line x1="180" y1="14" x2="180" y2="130" stroke="${FNF.faint}" stroke-width="2"/>`, 'منحنى القوة والاستطالة: المساحة تحته وميله');
  },
  /* ولد يسحب عربة (1)، ويد تسحب سيارة متحركة للخلف (2) */
  k_work2() {
    return fnSvg(360, 170, `
      <rect x="194" y="116" width="74" height="22" rx="3" fill="${FNF.red}"/><circle cx="208" cy="142" r="7" fill="#1C2130"/><circle cx="254" cy="142" r="7" fill="#1C2130"/>
      <line x1="268" y1="122" x2="300" y2="96" stroke="#9AA6BA" stroke-width="2.4"/>
      ${fnWalk(312, 148, { shirt: FNF.blu, pants: FNF.red }, { e1: [306, 92], w1: [300, 96], e2: [324, 80], w2: [334, 72] })}
      ${fnArr(210, 162, 270, 162, FNF.amb, 2)}${fnM(282, 167, 'd', FNF.amb, 15, '', 'start')}${fnTag(346, 20, '(1)')}
      <line x1="180" y1="14" x2="180" y2="160" stroke="${FNF.faint}" stroke-width="2"/>
      ${fnCar(52, 130, 112, '#8B97AB')}${fnArr(52, 112, 22, 84, FNF.pnk, 2.6)}${fnM(36, 80, 'F', FNF.pnk, 17)}<rect x="10" y="70" width="18" height="16" rx="6" fill="${FK.skin}"/>
      ${fnArr(80, 152, 150, 152, FNF.amb, 2)}${fnM(162, 157, 'd', FNF.amb, 15, '', 'start')}${fnTag(14, 20, '(2)')}
      ${fnGround(10, 172, 130)}${fnGround(188, 352, 150)}`, 'ولد يسحب عربة ويد تسحب سيارة متحركة للخلف');
  },
  /* كرة كتلتها 2m (1) وكرة كتلتها m (2) بنفس السرعة v */
  k_balls() {
    return fnSvg(360, 120, `
      ${fnSoccer(270, 70, 30)}${fnAr(270, 116, '2m', FNF.amb, 15)}${fnArr(250, 24, 200, 24, FNF.blu, 2.4)}${fnM(226, 18, 'v', FNF.blu, 16)}${[0, 1, 2].map(i => `<line x1="${308 + i * 4}" y1="${58 + i * 12}" x2="${340 + i * 4}" y2="${58 + i * 12}" stroke="${FNF.mut}" stroke-width="2" stroke-linecap="round"/>`).join('')}
      <line x1="180" y1="10" x2="180" y2="114" stroke="${FNF.faint}" stroke-width="2"/>
      ${fnBall(90, 70, 24, '#8E99AD')}${fnAr(90, 116, 'm', FNF.amb, 15)}${fnArr(70, 24, 20, 24, FNF.blu, 2.4)}${fnM(46, 18, 'v', FNF.blu, 16)}${[0, 1, 2].map(i => `<line x1="${122 + i * 4}" y1="${60 + i * 10}" x2="${154 + i * 4}" y2="${60 + i * 10}" stroke="${FNF.mut}" stroke-width="2" stroke-linecap="round"/>`).join('')}`, 'كرة كتلتها 2m وكرة كتلتها m بنفس السرعة');
  },
  /* كرة تسقط أسفل اليد (1)، وكرة مقذوفة لأعلى فوق اليد (2) */
  k_hands() {
    const marks = (x, y) => [-10, 10].map(d => `<line x1="${x + d}" y1="${y - 8}" x2="${x + d}" y2="${y + 8}" stroke="${FNF.mut}" stroke-width="2" stroke-linecap="round"/>`).join('');
    return fnSvg(360, 160, `
      ${fnPalm(320, 36, true)}${fnBall(272, 112, 18, '#C9E84A')}${marks(272, 76)}${fnArr(306, 82, 306, 132, FNF.amb, 2.2)}${fnTag(340, 154, '(1)')}
      <line x1="180" y1="10" x2="180" y2="154" stroke="${FNF.faint}" stroke-width="2"/>
      ${fnPalm(150, 126, false)}${fnBall(96, 48, 18, '#C9E84A')}${marks(96, 86)}${fnArr(130, 102, 130, 52, FNF.amb, 2.2)}${fnTag(20, 154, '(2)')}`, 'كرة تسقط أسفل اليد وكرة مقذوفة لأعلى فوق اليد');
  },
  /* ساقان طولهما 2 m: المحور عند طرف والقوة 10 N عند الطرف الآخر */
  k_bars() {
    const panel = (x1, x2, pivot, force, cw) => `<line x1="${x1}" y1="62" x2="${x2}" y2="62" stroke="${FK.woodD}" stroke-width="6" stroke-linecap="round"/>
      <path d="M${pivot} 64L${pivot - 14} 86L${pivot + 14} 86Z" fill="#8E99AD"/><circle cx="${pivot}" cy="62" r="5" fill="#E3EAF7" stroke="#5E6878" stroke-width="1.5"/>
      ${fnArr(force, 84, force, 40, FNF.grn, 3.2)}${fnAr(force + (force > pivot ? -8 : 8), 104, '10 N', FNF.grn, 13, force > pivot ? 'end' : 'start')}
      ${fnDim(x1, x2, 24, '2 m')}${fnSpin((x1 + x2) / 2, 120, 15, cw)}`;
    return fnSvg(360, 150, `${panel(204, 340, 340, 204, true)}${fnTag(346, 148, '(1)')}<line x1="180" y1="10" x2="180" y2="144" stroke="${FNF.faint}" stroke-width="2"/>${panel(20, 156, 20, 156, false)}${fnTag(14, 148, '(2)')}`, 'ساق طولها 2 m تؤثر عليها قوة 10 N عند طرفها');
  },
  /* مفتاح ربط: القوة بزاوية θ (1) والقوة عمودية (2) */
  k_wr() {
    return fnSvg(360, 150, `
      ${fnWrench(206, 312, 96)}${fnFist(318, 96)}${fnArr(318, 96, 286, 30, FNF.pnk, 2.6)}<line x1="318" y1="96" x2="318" y2="36" stroke="${FNF.mut}" stroke-width="1.4" stroke-dasharray="4 4"/>
      <path d="M318 62A34 34 0 0 0 303 65" fill="none" stroke="${FNF.amb}" stroke-width="1.8"/>${fnM(308, 54, 'θ', FNF.amb, 13)}${fnVec(278, 36, 'F', FNF.pnk, 16)}${fnDim(206, 318, 128, 'd')}${fnTag(346, 148, '(1)')}
      <line x1="180" y1="10" x2="180" y2="144" stroke="${FNF.faint}" stroke-width="2"/>
      ${fnWrench(26, 134, 96)}${fnFist(140, 96)}${fnArr(140, 82, 140, 26, FNF.pnk, 2.6)}<path d="M140 74h-10v10" fill="none" stroke="${FNF.amb}" stroke-width="1.6"/>${fnVec(158, 44, 'F', FNF.pnk, 16)}${fnDim(26, 140, 128, 'd')}${fnTag(14, 148, '(2)')}`, 'مفتاح ربط تؤثر عليه قوة بزاوية وقوة عمودية');
  },
  /* ركل الكرة على خط مع مركز ثقلها (1) وأسفل مركز ثقلها (2) */
  k_kicks() {
    return fnSvg(360, 160, `
      <g transform="translate(190 0) scale(.85) translate(0 22)">${fnBoot(10, 148)}${fnSoccer(100, 132, 22)}${fnArr(76, 132, 138, 132, FNF.blu, 2.8)}${fnDot(100, 132, FNF.red, 3.4)}</g>${fnTag(346, 20, '(1)')}
      <line x1="180" y1="10" x2="180" y2="154" stroke="${FNF.faint}" stroke-width="2"/>
      <g transform="translate(30 0) scale(.85) translate(0 22)"><g transform="rotate(-18 20 148)">${fnBoot(10, 148)}</g>${fnSoccer(106, 110, 22)}${fnArr(80, 128, 134, 106, FNF.blu, 2.8)}${fnDot(106, 110, FNF.red, 3.4)}</g>${fnTag(14, 20, '(2)')}`, 'ركل الكرة على خط مع مركز ثقلها وأسفل مركز ثقلها');
  },
  /* دمبل قرصاه بعيدان عن اليد (1) وقريبان منها (2) */
  k_dumb() {
    const db = (cx, d) => `<line x1="${cx - 76}" y1="70" x2="${cx + 76}" y2="70" stroke="#5A4E92" stroke-width="7" stroke-linecap="round"/>${fnDisc(cx - d, 70)}${fnDisc(cx - d - 13, 70)}${fnDisc(cx + d, 70)}${fnDisc(cx + d + 13, 70)}${fnFist(cx, 70)}`;
    return fnSvg(360, 130, `${db(270, 52)}${fnTag(346, 124, '(1)')}<line x1="180" y1="10" x2="180" y2="124" stroke="${FNF.faint}" stroke-width="2"/>${db(90, 24)}${fnTag(14, 124, '(2)')}`, 'دمبل قرصاه بعيدان عن اليد وآخر قرصاه قريبان منها');
  },
  /* بندولان: M = 0.4 kg (1) و M = 0.8 kg (2)، وكلاهما L = 1 m */
  k_pm1() {
    return fnSvg(360, 178, `${fnPendFig(270, 20, 110, 8, 160, .5)}${fnPendFig(90, 20, 110, 11, 160, .5)}${fnTag(270, 172, '(1)')}${fnTag(90, 172, '(2)')}`, 'بندولان طولهما 1 m وكتلتاهما 0.4 kg و 0.8 kg');
  },
  /* بندولان كتلتاهما 0.8 kg: L = 1.2 m (1) و L = 1 m (2) */
  k_pm2() {
    return fnSvg(360, 200, `${fnPendFig(270, 20, 132, 11, 160, .5)}${fnPendFig(90, 20, 110, 11, 160, .5)}${fnTag(270, 196, '(1)')}${fnTag(90, 174, '(2)')}`, 'بندولان كتلتاهما 0.8 kg وطولاهما 1.2 m و 1 m');
  },
  /* كرة مصمتة (1) وحلقة مفرغة (2) تدوران حول محور يمر بمركز الكتلة */
  k_ring() {
    const axis = cx => `<line x1="${cx - 50}" y1="128" x2="${cx + 44}" y2="20" stroke="${FNF.ink}" stroke-width="1.6" stroke-dasharray="6 4"/><g transform="rotate(-41 ${cx + 30} 36)">${fnAxisSpin(cx + 14, 36, 18)}</g>`;
    return fnSvg(360, 150, `
      <circle cx="270" cy="78" r="40" fill="#3A4256"/><circle cx="256" cy="64" r="12" fill="#fff" opacity=".12"/>${axis(270)}${fnTag(346, 146, '(1)')}
      <line x1="180" y1="10" x2="180" y2="144" stroke="${FNF.faint}" stroke-width="2"/>
      <circle cx="90" cy="78" r="36" fill="none" stroke="#8E99AD" stroke-width="9"/>${axis(90)}${fnTag(14, 146, '(2)')}`, 'كرة مصمتة وحلقة مفرغة تدوران حول محور يمر بمركزهما');
  },
  /* صفيحة مستطيلة رقيقة: المحور عند حافتها (1) ويمر بمنتصفها (2) */
  k_plates() {
    const plate = (x1, ax) => `<path d="M${x1} 60L${x1 + 110} 42L${x1 + 110} 114L${x1} 132Z" fill="#8E99AD" opacity=".9"/><path d="M${x1 + 110} 42L${x1 + 116} 40L${x1 + 116} 112L${x1 + 110} 114Z" fill="#5E6878"/>
      <line x1="${ax}" y1="14" x2="${ax}" y2="150" stroke="${FNF.ink}" stroke-width="1.8"/>${fnAxisSpin(ax - 13, 24, 26)}
      <line x1="${x1}" y1="134" x2="${x1}" y2="150" stroke="${FNF.mut}" stroke-dasharray="3 3"/><line x1="${x1 + 110}" y1="116" x2="${x1 + 110}" y2="150" stroke="${FNF.mut}" stroke-dasharray="3 3"/>${fnDim(x1, x1 + 110, 146, 'L')}`;
    return fnSvg(360, 162, `${plate(214, 216)}${fnTag(346, 160, '(1)')}<line x1="180" y1="10" x2="180" y2="156" stroke="${FNF.faint}" stroke-width="2"/>${plate(30, 85)}${fnTag(14, 160, '(2)')}`, 'صفيحة محورها عند حافتها وصفيحة محورها يمر بمنتصفها');
  },
  /* سيارة صغيرة (1) وشاحنة (2) بنفس السرعة 60 m/s */
  k_truck() {
    return fnSvg(360, 130, `
      ${fnCar(208, 112, 120, '#C8B28A')}${fnArr(230, 30, 300, 30, FNF.blu, 2.4)}<text x="266" y="22" class="fm" fill="${FNF.blu}" font-size="14" text-anchor="middle">V = 60 m/s</text>${fnTag(346, 128, '(1)')}
      <line x1="180" y1="10" x2="180" y2="124" stroke="${FNF.faint}" stroke-width="2"/>
      ${fnTruck(20, 112, 140, FNF.red)}${fnArr(46, 30, 116, 30, FNF.blu, 2.4)}<text x="82" y="22" class="fm" fill="${FNF.blu}" font-size="14" text-anchor="middle">V = 60 m/s</text>${fnTag(14, 128, '(2)')}
      ${fnGround(10, 172, 112)}${fnGround(188, 352, 112)}`, 'سيارة صغيرة وشاحنة بنفس السرعة');
  },

  /* ===================== متى يُبذل شغل؟ ===================== */
  /* طالب يحمل حقيبة على ظهره ويمشي ناحية الغرب */
  k_bag() {
    const bag = `<rect x="160" y="104" width="22" height="34" rx="6" fill="#8A5A33"/><rect x="163" y="122" width="16" height="9" rx="3" fill="#6E4422"/>`;
    return fnSvg(360, 150, `<g transform="translate(0 -50)"><rect x="0" y="176" width="360" height="24" fill="rgba(62,220,142,.12)"/>
      ${fnFlip(180, fnWalk(180, 176, { shirt: FNF.blu, pants: '#3E5590', back: bag }, { e1: [174, 120], w1: [176, 138], e2: [188, 118], w2: [194, 136] }))}
      ${fnArr(214, 110, 214, 156, FNF.red, 3)}${fnVec(232, 140, 'F', FNF.red, 17)}
      ${fnArr(120, 190, 50, 190, FNF.blu, 2.4)}${fnM(132, 195, 'd', FNF.blu, 16, '', 'start')}</g>`, 'طالب يحمل حقيبة ويمشي ناحية الغرب');
  },
  /* ولد يسحب حقيبة بعجلات ناحية الغرب */
  k_suit() {
    return fnSvg(360, 150, `<g transform="translate(0 -50)"><rect x="0" y="176" width="360" height="24" fill="rgba(62,220,142,.12)"/>
      ${fnFlip(170, fnWalk(170, 176, { shirt: FNF.amb, pants: '#2E3C78' }, { e1: [158, 124], w1: [148, 142], e2: [182, 120], w2: [190, 134] }))}
      <line x1="192" y1="142" x2="234" y2="140" stroke="#5E6878" stroke-width="3"/>
      <rect x="226" y="132" width="52" height="38" rx="6" fill="#D23A3A"/><rect x="236" y="138" width="5" height="26" rx="2" fill="#A22A2A"/><rect x="262" y="138" width="5" height="26" rx="2" fill="#A22A2A"/>
      <circle cx="236" cy="172" r="5" fill="#1C2130"/><circle cx="268" cy="172" r="5" fill="#1C2130"/>
      ${fnArr(120, 190, 50, 190, FNF.blu, 2.4)}${fnM(132, 195, 'd', FNF.blu, 16, '', 'start')}</g>`, 'ولد يسحب حقيبة ناحية الغرب');
  },
  /* شخص يدفع عربة طفل ناحية الشرق */
  k_stroll() {
    return fnSvg(360, 150, `<g transform="translate(0 -50)"><rect x="0" y="176" width="360" height="24" fill="rgba(62,220,142,.12)"/>
      ${fnWalk(150, 176, { shirt: '#9A4BC0', pants: '#2E3C78' }, { e1: [168, 112], w1: [184, 116], e2: [170, 106], w2: [188, 110] })}
      <line x1="188" y1="112" x2="206" y2="132" stroke="#5E6878" stroke-width="3"/>
      <path d="M204 132L262 132Q266 160 236 162L214 162Q204 160 204 132Z" fill="#F07AA0"/><path d="M204 132Q206 104 236 108L236 132Z" fill="#D45E86"/>
      <circle cx="214" cy="170" r="6" fill="#1C2130"/><circle cx="252" cy="170" r="6" fill="#1C2130"/>
      ${fnArr(240, 190, 310, 190, FNF.blu, 2.4)}${fnM(322, 195, 'd', FNF.blu, 16, '', 'start')}</g>`, 'شخص يدفع عربة طفل ناحية الشرق');
  },
  /* شخص يحاول دفع حائط إسمنتي */
  k_push() {
    const bricks = Array.from({ length: 9 }, (_, r) => Array.from({ length: 3 }, (_, c) => `<rect x="${20 + c * 28 - (r % 2) * 14}" y="${18 + r * 18}" width="26" height="16" fill="#8E99AD" stroke="#5E6878" stroke-width="1"/>`).join('')).join('');
    return fnSvg(360, 150, `<g transform="translate(0 -50)"><rect x="0" y="176" width="360" height="24" fill="rgba(142,153,173,.18)"/>
      <clipPath id="fnPw"><rect x="20" y="18" width="80" height="160"/></clipPath><g clip-path="url(#fnPw)">${bricks}</g>
      ${fnBody({ h: [130, 72], n: [140, 86], p: [178, 118], k1: [200, 146], f1: [228, 174], k2: [190, 148], f2: [212, 174], e1: [122, 98], w1: [104, 96], e2: [120, 90], w2: [104, 86] }, { shirt: '#3FAF5A', pants: '#2E3C78', face: -1 })}</g>`, 'شخص يحاول دفع حائط إسمنتي');
  },
});
