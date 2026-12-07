'use strict';
/* رسومات «جهّزني للفاينال» للصف العاشر (7 ديسمبر 2026، طلب المعلم «بنفس الطريقة»):
   أشكال ملف «المراجعة النهائية للصف العاشر» مرسومة من جديد كرسومات متجهة (SVG) بنفس أسلوب رسومات الحادي عشر والثاني عشر،
   وتستخدم الدوال المساعدة من final-fig.js و final-fig12.js (لذلك يُحمَّل بعدهما).
   الاسم يبدأ بـ k10_ وهو قيمة img في final-q10.js. في أسئلة «قارن» الشكل (1) على اليمين والشكل (2) على اليسار.
   صور الأنابيب والكرتين تُظهر الأجسام قبل إفلاتها حتى لا تكشف الإجابة. */

// عدّاء يركض نحو اليمين (قدماه على y)
function fnRunner(x, y, c = {}) {
  const P = ([a, b]) => [x + a, y + b];
  return fnBody({ h: P([18, -94]), n: P([12, -80]), p: P([0, -48]), k1: P([-22, -36]), f1: P([-36, -52]), k2: P([22, -30]), f2: P([20, -4]),
    e1: P([-6, -64]), w1: P([-18, -72]), e2: P([26, -64]), w2: P([40, -74]) }, c);
}
// حصان يعدو نحو اليمين مع فارس (y الأرض)
function fnHorse(x, y, col, rider) {
  const L = (pts, w = 6) => fnPl(pts.map(([a, b]) => [x + a, y + b]), fnDk(col, .8), w);
  return `<g>${L([[-18, -40], [-34, -22], [-30, -2]])}${L([[20, -42], [44, -30], [52, -14]])}
    <path d="M${x - 34} ${y - 52}Q${x - 58} ${y - 50} ${x - 60} ${y - 26}Q${x - 48} ${y - 42} ${x - 32} ${y - 44}Z" fill="${fnDk(col, .6)}"/>
    <ellipse cx="${x}" cy="${y - 48}" rx="38" ry="15" fill="${col}"/>
    <path d="M${x + 24} ${y - 58}L${x + 40} ${y - 86}L${x + 54} ${y - 84}L${x + 40} ${y - 50}Z" fill="${col}"/>
    <ellipse cx="${x + 54}" cy="${y - 80}" rx="14" ry="7.5" fill="${col}" transform="rotate(28 ${x + 54} ${y - 80})"/>
    <path d="M${x + 40} ${y - 88}l3 -8 4 7z" fill="${col}"/><circle cx="${x + 52}" cy="${y - 84}" r="1.6" fill="#141A2B"/>
    <path d="M${x + 38} ${y - 86}Q${x + 30} ${y - 74} ${x + 26} ${y - 60}" stroke="${fnDk(col, .55)}" stroke-width="4" fill="none"/>
    ${L([[-24, -40], [-6, -24], [-14, -4]])}${L([[24, -40], [36, -18], [30, -2]])}
    ${rider ? `<rect x="${x - 6}" y="${y - 84}" width="15" height="22" rx="5" fill="${rider}"/><circle cx="${x + 6}" cy="${y - 92}" r="7" fill="${FK.skin}"/><path d="M${x - 1} ${y - 94}a7 7 0 0 1 14 0z" fill="${rider}"/>
      <line x1="${x + 6}" y1="${y - 76}" x2="${x + 30}" y2="${y - 70}" stroke="${FK.skin}" stroke-width="4" stroke-linecap="round"/><line x1="${x + 2}" y1="${y - 64}" x2="${x + 10}" y2="${y - 50}" stroke="#E8ECF4" stroke-width="5" stroke-linecap="round"/>` : ''}</g>`;
}
// ريشة طائر (من أعلى إلى أسفل حول (x, y))
const fnFeather = (x, y, r = 0) => `<g transform="rotate(${r} ${x} ${y})"><path d="M${x} ${y - 22}Q${x + 12} ${y - 6} ${x + 3} ${y + 18}L${x} ${y + 22}L${x - 3} ${y + 18}Q${x - 12} ${y - 6} ${x} ${y - 22}Z" fill="#E9EEF6"/><line x1="${x}" y1="${y - 20}" x2="${x}" y2="${y + 24}" stroke="#9AA6BA" stroke-width="1.4"/>${[-12, -4, 4].map(d => `<path d="M${x} ${y + d}l-6 4M${x} ${y + d}l6 4" stroke="#B9C3D3" stroke-width="1"/>`).join('')}</g>`;
// أنبوب زجاجي
const fnTube = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="rgba(160,210,255,.08)" stroke="#9FC4E8" stroke-width="2.4"/>
  <rect x="${x + 6}" y="${y + 14}" width="5" height="${h - 28}" rx="2.5" fill="#fff" opacity=".18"/><rect x="${x - 6}" y="${y - 8}" width="${w + 12}" height="12" rx="3" fill="#5E6878"/><rect x="${x - 6}" y="${y + h - 4}" width="${w + 12}" height="12" rx="3" fill="#5E6878"/>`;
// صندوق مخطط
function fnBox(x, y, w, h) {
  const hatch = Array.from({ length: Math.ceil((w + h) / 8) }, (_, i) => `<line x1="${x + i * 8}" y1="${y}" x2="${x + i * 8 - h}" y2="${y + h}" stroke="#5B8BD8" stroke-width="1.3"/>`).join('');
  return `<clipPath id="fnBx${x}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
    <path d="M${x} ${y}l12 -10h${w}l-12 10z" fill="#9CC0F2" stroke="#3E6FB8" stroke-width="1.4"/><path d="M${x + w} ${y}l12 -10v${h}l-12 10z" fill="#6E97D6" stroke="#3E6FB8" stroke-width="1.4"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#BFD6F7"/><g clip-path="url(#fnBx${x})">${hatch}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#3E6FB8" stroke-width="1.6"/>`;
}

Object.assign(FN_FIG, {
  /* ===================== ماذا يحدث ===================== */
  /* عملة وريشة داخل أنبوب مفرّغ من الهواء (قبل إفلاتهما) */
  k10_vac() {
    return fnSvg(360, 210, `${fnTube(150, 18, 60, 170)}
      <ellipse cx="166" cy="48" rx="9" ry="9" fill="${FNF.amb}"/><ellipse cx="166" cy="48" rx="5" ry="5" fill="none" stroke="#B8860B" stroke-width="1.4"/>${fnFeather(194, 50, 12)}
      ${fnArr(168, 66, 168, 100, FNF.mut, 1.8, '4 4')}${fnArr(194, 78, 194, 112, FNF.mut, 1.8, '4 4')}
      <rect x="174" y="196" width="12" height="10" fill="#5E6878"/>${fnAr(250, 110, 'أنبوب مُفرّغ', FNF.ink, 13, 'start')}${fnAr(250, 128, 'من الهواء', FNF.ink, 13, 'start')}
      ${fnAr(110, 52, 'عملة', FNF.amb, 13, 'end')}${fnAr(110, 72, 'ريشة', '#E9EEF6', 13, 'end')}`, 'عملة وريشة داخل أنبوب مفرّغ من الهواء');
  },
  /* كرة تتدحرج على سطح أفقي أملس: مواضعها في أزمنة متساوية */
  k10_roll() {
    const xs = [50, 112, 174, 236, 298];
    return fnSvg(360, 130, `${fnGround(20, 340, 84)}
      ${xs.map((x, i) => fnBall(x, 70, 13, FNF.ink, .35 + i * .16)).join('')}
      ${xs.slice(0, 4).map((x, i) => fnDim(x, xs[i + 1], 108, 'd')).join('')}
      ${fnArr(300, 36, 340, 36, FNF.blu, 2.4)}${fnM(320, 28, 'v', FNF.blu, 16)}${fnAr(60, 30, 'سطح أفقي أملس', FNF.mut, 12, 'start')}`, 'كرة تتدحرج على سطح أفقي أملس بمسافات متساوية');
  },
  /* كرة A تسقط رأسياً وكرة B تُقذف أفقياً في نفس اللحظة (صورة متتابعة) */
  k10_drop() {
    const ts = [0, 1, 2, 3, 4], Y = t => 30 + 9 * t * t;
    return fnSvg(360, 210, `<rect x="60" y="12" width="240" height="190" rx="8" fill="none" stroke="${FNF.faint}" stroke-width="2"/>
      ${ts.map(t => `<line x1="80" y1="${Y(t)}" x2="290" y2="${Y(t)}" stroke="${FNF.mut}" stroke-width="1" stroke-dasharray="3 5" opacity=".7"/>`).join('')}
      ${ts.map((t, i) => fnBall(104, Y(t), 9, FNF.blu, .45 + i * .13) + fnBall(126 + 38 * t, Y(t), 9, FNF.pnk, .45 + i * .13)).join('')}
      <line x1="70" y1="184" x2="290" y2="184" stroke="${FNF.mut}" stroke-width="2"/>${fnAr(104, 198, 'A', FNF.blu, 13)}${fnAr(278, 198, 'B', FNF.pnk, 13)}
      ${fnArr(140, 22, 174, 22, FNF.pnk, 1.8)}`, 'كرة تسقط رأسياً وكرة تُقذف أفقياً في نفس اللحظة');
  },

  /* ===================== علّل ===================== */
  /* رياضي يركض نحو الشرق وآخر يركض بنفس السرعة نحو الغرب */
  k10_run() {
    return fnSvg(360, 200, `<rect x="0" y="176" width="360" height="24" fill="rgba(142,153,173,.18)"/><line x1="0" y1="188" x2="360" y2="188" stroke="#E8ECF4" stroke-width="2" stroke-dasharray="14 10" opacity=".5"/>
      ${fnRunner(250, 176, { shirt: FNF.grn, pants: '#E8ECF4' })}${fnArr(262, 36, 330, 36, FNF.grn, 2.6)}${fnAr(296, 24, 'نحو الشرق', FNF.grn, 13)}
      ${fnFlip(110, fnRunner(110, 176, { shirt: FNF.amb, pants: '#E8ECF4' }))}${fnArr(98, 36, 30, 36, FNF.amb, 2.6)}${fnAr(64, 24, 'نحو الغرب', FNF.amb, 13)}`, 'رياضي يركض نحو الشرق وآخر نحو الغرب بنفس السرعة');
  },
  /* مسارا قذيفتين أُطلقتا بزاويتي 30° و 60° بنفس السرعة */
  k10_traj() {
    const X = m => fnR(46 + m * 4.7), Y = m => fnR(176 - m * 5.8), v2 = 599.8;
    const path = deg => { const a = deg * Math.PI / 180, R = v2 * Math.sin(2 * a) / 9.8, p = []; for (let i = 0; i <= 30; i++) { const x = R * i / 30, y = x * Math.tan(a) - 9.8 * x * x / (2 * v2 * Math.cos(a) ** 2); p.push(`${X(x)} ${Y(Math.max(0, y))}`); } return 'M' + p.join('L'); };
    const grid = [10, 20, 30, 40, 50, 60].map(m => `<line x1="${X(m)}" y1="${Y(25)}" x2="${X(m)}" y2="${Y(0)}" stroke="${FNF.faint}" stroke-width="1"/><text x="${X(m)}" y="${Y(0) + 15}" class="fm" fill="${FNF.mut}" font-size="11" text-anchor="middle">${m}</text>`).join('')
      + [5, 10, 15, 20, 25].map(m => `<line x1="${X(0)}" y1="${Y(m)}" x2="${X(60)}" y2="${Y(m)}" stroke="${FNF.faint}" stroke-width="1"/>`).join('');
    return fnSvg(360, 206, `${grid}<path d="M${X(0)} ${Y(25)}V${Y(0)}H${X(60)}" fill="none" stroke="${FNF.ink}" stroke-width="2"/>
      <text x="${X(0) - 6}" y="${Y(25) + 4}" class="fm" fill="${FNF.mut}" font-size="11" text-anchor="end">25</text><text x="${X(0) - 6}" y="${Y(0) + 4}" class="fm" fill="${FNF.mut}" font-size="11" text-anchor="end">0</text>
      <path d="${path(60)}" fill="none" stroke="${FNF.pnk}" stroke-width="2.4" stroke-dasharray="6 4"/><path d="${path(30)}" fill="none" stroke="${FNF.blu}" stroke-width="2.4" stroke-dasharray="6 4"/>
      ${fnM(X(27), Y(23) - 4, '60°', FNF.pnk, 14)}${fnM(X(27), Y(7.6) - 6, '30°', FNF.blu, 14)}
      <text x="${X(60) + 2}" y="${Y(0) + 15}" class="fm" fill="${FNF.ink}" font-size="12" text-anchor="end" dx="-14">x(m)</text>
      <text x="${X(0) - 30}" y="${Y(14)}" class="fm" fill="${FNF.ink}" font-size="12" transform="rotate(-90 ${X(0) - 30} ${Y(14)})" text-anchor="middle">y(m)</text>
      ${fnAr(X(30), 14, 'المسار', FNF.ink, 13)}`, 'مسارا قذيفتين بزاويتي 30 و60 درجة تصلان لنفس المدى');
  },

  /* ===================== قارن ===================== */
  /* صندوق تؤثر عليه قوتان: في نفس الاتجاه (1) ومتعاكستان (2) */
  k10_box() {
    const lab = (x, y, s, a = 'start') => `<text x="${x}" y="${y}" class="fm" fill="${FNF.ink}" font-size="14" font-weight="700" text-anchor="${a}">${s}</text>`;
    return fnSvg(360, 120, `
      ${fnBox(204, 50, 70, 48)}${fnArr(286, 60, 340, 60, FNF.red, 3)}${fnArr(286, 88, 326, 88, FNF.vio, 3)}${lab(312, 52, '80N', 'middle')}${lab(306, 108, '50N', 'middle')}${fnTag(346, 18, '(1)')}
      <line x1="180" y1="10" x2="180" y2="114" stroke="${FNF.faint}" stroke-width="2"/>
      ${fnBox(64, 50, 70, 48)}${fnArr(64, 74, 14, 74, FNF.red, 3)}${fnArr(146, 74, 176, 74, FNF.vio, 3)}${lab(36, 66, '80N', 'middle')}${lab(160, 94, '50N', 'middle')}${fnTag(14, 18, '(2)')}`, 'صندوق تؤثر عليه قوتان في نفس الاتجاه وصندوق تؤثر عليه قوتان متعاكستان');
  },
  /* المتجه A يصنع زاوية θ مع المتجه B */
  k10_ab() {
    return fnSvg(360, 130, `${fnArr(60, 108, 300, 108, FNF.blu, 3.2)}${fnArr(60, 108, 250, 26, FNF.vio, 3.2)}
      <path d="M118 108A58 58 0 0 0 113 85" fill="none" stroke="${FNF.amb}" stroke-width="2"/>${fnM(132, 100, 'θ', FNF.amb, 16)}
      ${fnVec(306, 100, 'B', FNF.blu, 18)}${fnVec(262, 26, 'A', FNF.vio, 18)}`, 'المتجه A يصنع زاوية θ مع المتجه B');
  },
  /* θ = 0°: المتجهان في نفس الاتجاه */
  k10_t0() {
    return fnSvg(360, 110, `${fnM(180, 30, 'θ = 0°', FNF.ink, 18)}${fnArr(320, 76, 186, 76, FNF.blu, 3.2)}${fnArr(186, 76, 50, 76, FNF.vio, 3.2)}
      ${fnVec(300, 64, 'B', FNF.blu, 17)}${fnVec(66, 64, 'A', FNF.vio, 17)}`, 'متجهان في نفس الاتجاه والزاوية بينهما صفر');
  },
  /* θ = 180°: المتجهان متعاكسان */
  k10_t180() {
    return fnSvg(360, 110, `${fnM(180, 26, 'θ = 180°', FNF.ink, 18)}${fnArr(180, 80, 50, 80, FNF.vio, 3.2)}${fnArr(180, 80, 310, 80, FNF.blu, 3.2)}
      <path d="M160 80A20 20 0 0 1 200 80" fill="none" stroke="${FNF.amb}" stroke-width="2"/>${fnDot(180, 80, FNF.ink, 3.5)}
      ${fnVec(66, 68, 'A', FNF.vio, 17)}${fnVec(296, 68, 'B', FNF.blu, 17)}`, 'متجهان متعاكسان والزاوية بينهما 180 درجة');
  },
  /* حاصل الضرب الاتجاهي: a و b ومتجهات C و E و D و A */
  k10_ce() {
    const O = [150, 112], a = [250, 112], b = [212, 58], A = [312, 58];
    return fnSvg(360, 210, `<rect x="20" y="10" width="320" height="190" rx="8" fill="rgba(255,255,255,.03)" stroke="${FNF.faint}" stroke-width="2"/>
      <path d="M${b[0]} ${b[1]}L${A[0]} ${A[1]}L${a[0]} ${a[1]}" fill="none" stroke="${FNF.mut}" stroke-width="1.6" stroke-dasharray="2 4"/>
      ${fnArr(O[0], O[1], A[0], A[1], FNF.mut, 2, '6 4')}${fnArr(O[0], O[1], 150, 24, FNF.amb, 2.4, '6 4')}${fnArr(O[0], O[1], 150, 192, FNF.pnk, 2.4, '6 4')}${fnArr(O[0], O[1], 58, 142, FNF.mut, 2, '6 4')}
      ${fnArr(O[0], O[1], a[0], a[1], FNF.blu, 3)}${fnArr(O[0], O[1], b[0], b[1], FNF.grn, 3)}
      <path d="M180 112A30 30 0 0 0 173 93" fill="none" stroke="${FNF.ink}" stroke-width="1.6"/>${fnM(190, 104, 'θ', FNF.ink, 13)}
      ${fnVec(232, 136, 'a', FNF.blu, 16)}${fnVec(206, 46, 'b', FNF.grn, 16)}${fnVec(324, 52, 'A', FNF.mut, 16)}${fnVec(132, 30, 'C', FNF.amb, 16)}${fnVec(132, 192, 'E', FNF.pnk, 16)}${fnVec(46, 152, 'D', FNF.mut, 16)}`, 'المتجهان a و b ومتجهات حاصل الضرب');
  },

  /* ===================== تطبيقات حياتية من وطني ===================== */
  /* أحمد يُفلت كرتين من نفس الارتفاع: ثقيلة (3m) وخفيفة (m) */
  k10_marbles() {
    return fnSvg(360, 220, `
      <path d="M0 64H120L132 220H0Z" fill="#8A6A44"/><path d="M0 64H120" stroke="#B8935F" stroke-width="4"/>${[90, 120, 150, 180].map(y => `<path d="M${10 + y % 40} ${y}h${50 + y % 30}" stroke="#6E5233" stroke-width="2"/>`).join('')}
      <rect x="132" y="200" width="228" height="20" fill="rgba(76,195,255,.25)"/>
      ${fnBall(176, 50, 17, '#8E99AD')}${fnBall(236, 52, 9, '#C9D3E2')}
      ${fnArr(176, 74, 176, 186, FNF.mut, 1.8, '5 5')}${fnArr(236, 68, 236, 186, FNF.mut, 1.8, '5 5')}
      ${fnAr(176, 22, 'ثقيلة (3m)', FNF.ink, 13)}${fnAr(250, 22, 'خفيفة (m)', FNF.ink, 13)}
      ${fnDimV(300, 50, 196, 'h')}`, 'كرتان ثقيلة وخفيفة تُفلتان من نفس الارتفاع');
  },
  /* نشاط نايف: أنبوب فيه هواء، وأنبوب موصول بمضخة التفريغ (العملة والريشة في الأعلى قبل الإفلات) */
  k10_tubes() {
    const inside = x => `${fnBall(x + 18, 46, 9, FNF.red)}${fnFeather(x + 42, 50, 10)}`;
    return fnSvg(360, 220, `
      ${fnTube(56, 22, 60, 160)}${inside(56)}${fnAr(86, 208, 'مع وجود الهواء', FNF.ink, 13)}
      ${fnTube(214, 22, 60, 160)}${inside(214)}${fnAr(244, 208, 'بعد تفريغ الهواء', FNF.ink, 13)}
      <path d="M274 170Q320 170 318 120" fill="none" stroke="#9AA6BA" stroke-width="5"/><rect x="302" y="84" width="40" height="36" rx="6" fill="#4A5266"/><circle cx="322" cy="102" r="9" fill="none" stroke="${FNF.amb}" stroke-width="2"/><line x1="322" y1="102" x2="328" y2="96" stroke="${FNF.amb}" stroke-width="2"/>
      ${fnAr(322, 76, 'مضخة', FNF.mut, 12)}`, 'أنبوبان زجاجيان فيهما كرة معدنية وريشة');
  },
  /* حالة الطقس كما نشرتها الأرصاد الجوية */
  k10_weather() {
    return `<div dir="rtl" style="max-width:300px;margin:0 auto;border-radius:16px;overflow:hidden;background:linear-gradient(160deg,#F4F9FF,#DCEBFB);color:#1B2B45;font:12.5px/1.65 system-ui,sans-serif;text-align:right;box-shadow:0 6px 18px rgba(0,0,0,.25)">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:radial-gradient(circle at 0 0,#3B7BE0 0 62%,transparent 63%)">
        <svg viewBox="0 0 80 60" width="80" height="60" aria-hidden="true"><circle cx="32" cy="24" r="14" fill="#FFC531"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="${32 + 18 * Math.cos(a * Math.PI / 180)}" y1="${24 + 18 * Math.sin(a * Math.PI / 180)}" x2="${32 + 24 * Math.cos(a * Math.PI / 180)}" y2="${24 + 24 * Math.sin(a * Math.PI / 180)}" stroke="#FFC531" stroke-width="3" stroke-linecap="round"/>`).join('')}<path d="M30 52a12 12 0 0 1 4-23a15 15 0 0 1 28 4a10 10 0 0 1 2 19z" fill="#fff" stroke="#C9D7EA"/></svg>
        <div dir="ltr" style="color:#fff;font:700 26px/1.15 system-ui,sans-serif;text-align:left">▲ 40°C<br>▼ 30°C</div></div>
      <div style="padding:6px 16px 14px"><b style="font-size:20px;color:#2463C9">نهاراً</b><p style="margin:2px 0 8px">حار وغائم جزئياً والرياح شمالية غربية إلى متقلبة الاتجاه خفيفة إلى معتدلة السرعة <bdi dir="ltr" style="white-space:nowrap">08 - 32</bdi> كم/ساعة.</p>
      <b style="font-size:20px;color:#2463C9">ليلاً</b><p style="margin:2px 0 0">مائل للحرارة إلى معتدل وغائم جزئياً والرياح متقلبة الاتجاه إلى شمالية غربية خفيفة إلى معتدلة السرعة <bdi dir="ltr" style="white-space:nowrap">06 - 28</bdi> كم/ساعة.</p></div></div>`;
  },
  /* ماراثون الكويت: عداءان في نفس الاتجاه */
  k10_marathon() {
    return fnSvg(360, 210, `<rect x="0" y="0" width="360" height="70" fill="rgba(76,195,255,.10)"/>
      ${[[40, 28, 9], [62, 40, 6]].map(([x, h, r]) => `<line x1="${x}" y1="70" x2="${x}" y2="${70 - h - 18}" stroke="#9FB4D0" stroke-width="2.4"/><circle cx="${x}" cy="${70 - h}" r="${r}" fill="#5D8FD8"/>`).join('')}
      <rect x="0" y="70" width="360" height="140" fill="rgba(142,153,173,.16)"/><line x1="0" y1="196" x2="360" y2="196" stroke="#E8ECF4" stroke-width="2" stroke-dasharray="14 10" opacity=".45"/>
      ${fnRunner(110, 186, { shirt: FNF.red, pants: '#1E2434' })}${fnRunner(250, 186, { shirt: FNF.blu, pants: '#1E2434' })}
      ${fnArr(98, 72, 162, 72, FNF.amb, 2.4)}<text x="130" y="64" class="fm" fill="${FNF.amb}" font-size="15" text-anchor="middle">72 km/h</text>
      ${fnArr(238, 72, 302, 72, FNF.amb, 2.4)}<text x="270" y="64" class="fm" fill="${FNF.amb}" font-size="15" text-anchor="middle">20 m/s</text>`, 'عداءان في ماراثون الكويت يركضان في نفس الاتجاه');
  },
  /* سباق الخيل: حصانان في نفس الاتجاه */
  k10_horses() {
    return fnSvg(360, 200, `<rect x="0" y="150" width="360" height="50" fill="rgba(181,123,72,.30)"/><line x1="0" y1="150" x2="360" y2="150" stroke="#E8ECF4" stroke-width="3" opacity=".5"/>
      ${fnHorse(90, 180, '#8A5A33', FNF.red)}${fnHorse(256, 180, '#C9965C', FNF.blu)}
      ${fnArr(64, 40, 130, 40, FNF.amb, 2.4)}<text x="97" y="32" class="fm" fill="${FNF.amb}" font-size="15" text-anchor="middle">72 km/h</text>
      ${fnArr(230, 40, 296, 40, FNF.amb, 2.4)}<text x="263" y="32" class="fm" fill="${FNF.amb}" font-size="15" text-anchor="middle">25 m/s</text>`, 'حصانان في سباق الخيل يجريان في نفس الاتجاه');
  },
});
