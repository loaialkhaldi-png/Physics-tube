'use strict';
/* رسومات «جهّزني للفاينال» (7 ديسمبر 2026، طلب المعلم): كل أشكال ملف المراجعة النهائية للحادي عشر مرسومة من جديد
   كرسومات متجهة (SVG) بنفس محتوى أشكال المعلم (نفس الحروف والزوايا والمواضع)، وبألوان التطبيق الداكنة.
   FN_FIG[اسم الشكل]() يعيد الرسم، والاسم هو قيمة img في final-q11.js. */

const FNF = { ink: '#E3EAF7', mut: '#7F8CA8', faint: 'rgba(227,234,247,.16)', blu: '#4CC3FF', amb: '#FFB547', pnk: '#FF6B8E', grn: '#3EDC8E', vio: '#B79BFF', red: '#FF5A5A' };
const fnR = n => Math.round(n * 10) / 10;
// سهم: خط ورأس مثلث مرسوم (بلا marker ليعمل في كل المتصفحات)
function fnArr(x1, y1, x2, y2, c, w = 3, dash = '', op = 1) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6 + 6, hw = w * 1.5 + 3;
  const bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a), px = -Math.sin(a) * hw, py = Math.cos(a) * hw;
  return `<g opacity="${op}"><line x1="${fnR(x1)}" y1="${fnR(y1)}" x2="${fnR(bx)}" y2="${fnR(by)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>
    <path d="M${fnR(x2)} ${fnR(y2)}L${fnR(bx + px)} ${fnR(by + py)}L${fnR(bx - px)} ${fnR(by - py)}Z" fill="${c}"/></g>`;
}
// حرف فيزيائي مائل (مع حرف سفلي اختياري) ومتجه بسهم فوق الحرف
const fnM = (x, y, s, c = FNF.ink, sz = 18, sub = '', anchor = 'middle') => `<text x="${x}" y="${y}" class="fm" fill="${c}" font-size="${sz}" text-anchor="${anchor}">${s}${sub ? `<tspan font-size="${sz * .62}" dy="${sz * .22}">${sub}</tspan>` : ''}</text>`;
const fnVec = (x, y, s, c = FNF.ink, sz = 18) => `${fnM(x, y, s, c, sz)}<path d="M${x - sz * .32} ${y - sz * .86}h${sz * .62}m-${sz * .2} -${sz * .14}l${sz * .2} ${sz * .14}-${sz * .2} ${sz * .14}" stroke="${c}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const fnAr = (x, y, s, c = FNF.ink, sz = 13, anchor = 'middle') => `<text x="${x}" y="${y}" class="fa" fill="${c}" font-size="${sz}" text-anchor="${anchor}">${s}</text>`;
const fnDot = (x, y, c = FNF.ink, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const fnBall = (x, y, r, c, op = 1) => `<g opacity="${op}"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${fnR(x - r * .35)}" cy="${fnR(y - r * .35)}" r="${fnR(r * .32)}" fill="#fff" opacity=".45"/></g>`;
const fnSvg = (w, h, body, label) => `<svg class="fn-svg" viewBox="0 0 ${w} ${h}" dir="ltr" role="img" aria-label="${label || 'الشكل'}">${body}</svg>`;
const fnGround = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${FNF.mut}" stroke-width="2"/>${Array.from({ length: Math.floor((x2 - x1) / 14) }, (_, i) => `<line x1="${x1 + 8 + i * 14}" y1="${y + 1}" x2="${x1 + i * 14}" y2="${y + 9}" stroke="${FNF.mut}" stroke-width="1.2" opacity=".6"/>`).join('')}`;

const FN_FIG = {
  /* متجهان a و b من نقطة واحدة، والمتجه b يدور نصف دورة مروراً بالنقطتين C و d */
  w3() {
    const ox = 180, oy = 160, R = 118;
    return fnSvg(360, 196, `
      <line x1="${ox}" y1="${oy + 10}" x2="${ox}" y2="${oy - R - 8}" stroke="${FNF.mut}" stroke-width="1.6" stroke-dasharray="5 5"/>
      <path d="M${ox + R} ${oy}A${R} ${R} 0 0 0 ${ox - R} ${oy}" fill="none" stroke="${FNF.ink}" stroke-width="2.4" stroke-dasharray="1 7" stroke-linecap="round"/>
      ${fnArr(ox - R, oy - 14, ox - R, oy - 2, FNF.ink, 2)}
      ${fnArr(ox, oy, ox, oy - R + 6, FNF.amb, 2.4, '6 5', .35)}${fnArr(ox, oy, ox - R + 6, oy, FNF.amb, 2.4, '6 5', .35)}
      ${fnArr(ox, oy, ox + R, oy, FNF.amb, 4.2)}${fnArr(ox, oy, ox + 66, oy, FNF.blu, 3.4)}
      ${fnDot(ox, oy)}${fnDot(ox, oy - R, FNF.ink, 4.5)}${fnDot(ox - R, oy, FNF.ink, 4.5)}
      ${fnM(ox + 10, oy - R - 6, 'C', FNF.ink, 19, '', 'start')}${fnM(ox - R - 10, oy + 6, 'd', FNF.ink, 19, '', 'end')}
      ${fnVec(ox + 36, oy + 27, 'a', FNF.blu)}${fnVec(ox + R - 10, oy + 27, 'b', FNF.amb)}`, 'متجهان a و b والمتجه b يدور نصف دورة');
  },
  /* كرة تسقط رأسياً لأسفل: مواضعها في أزمنة متساوية والمسافات تتزايد */
  w8() {
    const ys = [1, 4, 9, 16, 25].map(k => 18 + k * 7);
    return fnSvg(360, 226, `
      <line x1="180" y1="12" x2="180" y2="204" stroke="${FNF.faint}" stroke-width="2" stroke-dasharray="4 6"/>
      ${ys.map((y, i) => fnBall(180, y, 9, FNF.blu, .35 + i * .16)).join('')}
      ${fnGround(110, 250, 208)}
      ${ys.slice(1).map((y, i) => `<line x1="206" y1="${ys[i]}" x2="206" y2="${y}" stroke="${FNF.amb}" stroke-width="2"/><line x1="200" y1="${y}" x2="212" y2="${y}" stroke="${FNF.amb}" stroke-width="2"/>`).join('')}
      <line x1="200" y1="${ys[0]}" x2="212" y2="${ys[0]}" stroke="${FNF.amb}" stroke-width="2"/>`, 'كرة تسقط رأسياً لأسفل');
  },
  /* كرة تتدحرج على سطح أفقي عديم الاحتكاك: مواضعها في أزمنة متساوية */
  w9() {
    const xs = [52, 116, 180, 244, 308];
    return fnSvg(360, 118, `
      ${xs.map((x, i) => fnBall(x, 70, 13, FNF.amb, .35 + i * .16)).join('')}
      ${fnGround(20, 340, 84)}
      ${xs.slice(1).map((x, i) => `<line x1="${xs[i]}" y1="40" x2="${x}" y2="40" stroke="${FNF.blu}" stroke-width="2"/><line x1="${x}" y1="34" x2="${x}" y2="46" stroke="${FNF.blu}" stroke-width="2"/>`).join('')}
      <line x1="52" y1="34" x2="52" y2="46" stroke="${FNF.blu}" stroke-width="2"/>`, 'كرة تتدحرج على سطح أفقي');
  },
  /* كرتان: A تسقط رأسياً، وB تقذف أفقياً في الوقت نفسه */
  w10() {
    const ys = [0, 1, 4, 9, 16].map(k => 30 + k * 10.5), xb = [112, 152, 192, 232, 272];
    return fnSvg(360, 250, `
      ${ys.map(y => `<line x1="70" y1="${y}" x2="300" y2="${y}" stroke="${FNF.faint}" stroke-width="1.2" stroke-dasharray="3 6"/>`).join('')}
      ${ys.map((y, i) => fnBall(90, y, 8, FNF.blu, .4 + i * .15)).join('')}
      ${ys.map((y, i) => fnBall(xb[i], y, 8, FNF.amb, .4 + i * .15)).join('')}
      ${fnArr(112, 30, 146, 30, FNF.amb, 2.2, '', .9)}
      ${fnGround(40, 320, 210)}
      ${fnM(90, 236, 'A', FNF.blu, 19)}${fnM(272, 236, 'B', FNF.amb, 19)}`, 'كرة A تسقط رأسياً وكرة B تقذف أفقياً');
  },
  /* قرص يدور: c مركز الدوران، a منتصف نصف القطر، b على الحافة */
  w17() {
    const cx = 170, cy = 110, R = 88, ax = cx + R / 2, bx = cx + R;
    const t = a => [fnR(cx + (R + 14) * Math.cos(a)), fnR(cy + (R + 14) * Math.sin(a))];
    const [s1, s2] = [t(-1.85), t(-.5)];
    const tick = x => `<path d="M${x - 5} ${cy + 7}l6 -14M${x + 1} ${cy + 7}l6 -14" stroke="${FNF.ink}" stroke-width="1.6"/>`;
    return fnSvg(360, 220, `
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="rgba(76,195,255,.07)" stroke="${FNF.ink}" stroke-width="2.4"/>
      <path d="M${s1[0]} ${s1[1]}A${R + 14} ${R + 14} 0 0 1 ${s2[0]} ${s2[1]}" fill="none" stroke="${FNF.grn}" stroke-width="3" stroke-linecap="round"/>
      ${fnArr(s2[0] - 8, s2[1] - 9, s2[0] + 3, s2[1] + 4, FNF.grn, 3)}
      <line x1="${cx}" y1="${cy}" x2="${bx}" y2="${cy}" stroke="${FNF.ink}" stroke-width="2"/>
      ${tick((cx + ax) / 2 - 1)}${tick((ax + bx) / 2 - 1)}
      ${fnDot(cx, cy, FNF.pnk, 5)}${fnDot(ax, cy, FNF.blu, 5)}${fnDot(bx, cy, FNF.amb, 5)}
      ${fnM(cx - 12, cy + 6, 'c', FNF.pnk, 20, '', 'end')}${fnM(ax, cy - 14, 'a', FNF.blu, 20)}${fnM(bx + 12, cy + 6, 'b', FNF.amb, 20, '', 'start')}`, 'قرص يدور حول مركزه c');
  },
  /* لعبة الكراسي الدوارة: الطفل (أ) أبعد عن محور الدوران من الطفل (ب) */
  w19() {
    const ax = 180, top = 58;
    const seat = (x, y, c, op = 1) => `<g opacity="${op}"><path d="M${x - 15} ${y - 4}h30v10a8 8 0 0 1 -8 8h-14a8 8 0 0 1 -8 -8z" fill="${c}"/>
      <circle cx="${x}" cy="${y - 17}" r="8" fill="#F6C9A4"/><path d="M${x - 8} ${y - 21}a8 8 0 0 1 16 0" fill="#5B3A29"/><rect x="${x - 7}" y="${y - 9}" width="14" height="8" rx="3" fill="#fff" opacity=".85"/></g>`;
    const chain = (x1, x2, y2, op = 1) => `<line x1="${x1}" y1="${top + 6}" x2="${x2}" y2="${y2 - 24}" stroke="${FNF.mut}" stroke-width="1.6" opacity="${op}"/>`;
    const bub = (x, y, s, c) => `<rect x="${x - 19}" y="${y - 15}" width="38" height="26" rx="13" fill="${c}"/>${fnAr(x, y + 4, s, '#0B1226', 15)}`;
    return fnSvg(360, 250, `
      <line x1="${ax}" y1="18" x2="${ax}" y2="240" stroke="${FNF.mut}" stroke-width="1.4" stroke-dasharray="6 5"/>
      <rect x="${ax - 6}" y="${top}" width="12" height="172" rx="3" fill="#3A4766"/>
      <path d="M${ax - 132} ${top + 4}Q${ax} ${top - 36} ${ax + 132} ${top + 4}Z" fill="#7A5BFF" opacity=".85"/>
      <ellipse cx="${ax}" cy="${top + 4}" rx="132" ry="11" fill="#9B83FF"/>
      <path d="M${ax - 60} ${top + 24}A70 14 0 0 0 ${ax + 50} ${top + 26}" fill="none" stroke="${FNF.grn}" stroke-width="2.6"/>${fnArr(ax + 38, top + 27, ax + 54, top + 24, FNF.grn, 2.6)}
      ${chain(ax - 46, ax - 70, 168, .45)}${chain(ax - 98, ax - 140, 148, .45)}${seat(ax - 70, 168, '#56657F', .6)}${seat(ax - 140, 148, '#56657F', .6)}
      ${chain(ax + 46, ax + 70, 168)}${chain(ax + 98, ax + 140, 148)}
      ${seat(ax + 70, 168, FNF.blu)}${seat(ax + 140, 148, FNF.amb)}
      ${bub(ax + 140, 112, '(أ)', FNF.amb)}${bub(ax + 70, 132, '(ب)', FNF.blu)}
      <line x1="${ax + 70}" y1="186" x2="${ax + 70}" y2="208" stroke="${FNF.blu}" stroke-width="1.2" stroke-dasharray="3 3"/><line x1="${ax + 140}" y1="166" x2="${ax + 140}" y2="232" stroke="${FNF.amb}" stroke-width="1.2" stroke-dasharray="3 3"/>
      ${fnArr(ax + 6, 204, ax + 70, 204, FNF.blu, 2)}${fnArr(ax + 6, 228, ax + 140, 228, FNF.amb, 2)}
      ${fnM(ax + 38, 199, 'r', FNF.blu, 16)}${fnM(ax + 104, 223, '2r', FNF.amb, 16)}
      ${fnAr(ax - 10, 30, 'محور الدوران', FNF.mut, 12, 'end')}`, 'الطفل أ أبعد عن محور الدوران من الطفل ب');
  },
  /* سيارة تنعطف على مسار دائري أفقي */
  w22() {
    const ox = 120, oy = 36, R = 156, th = 58 * Math.PI / 180, cx = ox + R * Math.cos(th), cy = oy + R * Math.sin(th);
    const P = a => `${fnR(ox + R * Math.cos(a))} ${fnR(oy + R * Math.sin(a))}`, d = Math.PI / 180;
    const ang = Math.atan2(-Math.cos(th), Math.sin(th)) / d;
    return fnSvg(360, 220, `
      <path d="M${P(128 * d)}A${R} ${R} 0 0 0 ${P(8 * d)}" fill="none" stroke="${FNF.mut}" stroke-width="2.2" stroke-dasharray="9 7"/>
      <path d="M${P(48 * d)}A${R} ${R} 0 0 0 ${P(22 * d)}" fill="none" stroke="${FNF.grn}" stroke-width="3"/>${fnArr(ox + R * Math.cos(25 * d), oy + R * Math.sin(25 * d), ox + R * Math.cos(19 * d), oy + R * Math.sin(19 * d), FNF.grn, 3)}
      ${fnArr(cx - 18 * Math.cos(th), cy - 18 * Math.sin(th), ox + 14 * Math.cos(th), oy + 14 * Math.sin(th), FNF.pnk, 3.4)}
      ${fnDot(ox, oy, FNF.ink, 5)}
      <g transform="translate(${fnR(cx)} ${fnR(cy)}) rotate(${fnR(ang)})"><rect x="-26" y="-13" width="52" height="26" rx="9" fill="#E8453C"/><rect x="-6" y="-10" width="15" height="20" rx="4" fill="#BFE6FF"/><rect x="-21" y="-9" width="9" height="18" rx="3" fill="#BFE6FF" opacity=".8"/><rect x="16" y="-11" width="6" height="5" rx="1.5" fill="#FFE08A"/><rect x="16" y="6" width="6" height="5" rx="1.5" fill="#FFE08A"/></g>
      ${fnAr(ox + 8, oy - 8, 'مركز الانحناء', FNF.ink, 13, 'start')}
      ${fnAr(ox + 20, oy + 98, 'القوة الجاذبة', FNF.pnk, 13, 'end')}${fnAr(ox + 20, oy + 115, 'المركزية', FNF.pnk, 13, 'end')}`, 'سيارة تنعطف على مسار دائري أفقي');
  },
  /* مسطرة متزنة بقوة واحدة لأعلى عند مركز ثقلها */
  w26() {
    const xs = Array.from({ length: 10 }, (_, i) => 48 + i * 29.3);
    return fnSvg(360, 168, `
      ${fnArr(180, 62, 180, 14, FNF.grn, 3.6)}
      <rect x="30" y="64" width="300" height="16" rx="3" fill="#E9C46A" stroke="#B8902E" stroke-width="1.5"/>
      ${Array.from({ length: 29 }, (_, i) => `<line x1="${40 + i * 10}" y1="64" x2="${40 + i * 10}" y2="${i % 5 ? 70 : 74}" stroke="#7A5A14" stroke-width="1"/>`).join('')}
      ${xs.map(x => fnArr(x, 84, x, 104, FNF.mut, 1.8)).join('')}
      <path d="M164 152V116q0 -30 16 -30t16 30v36" fill="#F2C29B" stroke="#C98E66" stroke-width="2"/><path d="M171 100q9 -6 18 0" stroke="#C98E66" stroke-width="1.6" fill="none"/>
      ${fnDot(180, 72, FNF.pnk, 4.5)}`, 'مسطرة متزنة على إصبع عند مركز ثقلها');
  },
  /* الكواكب مصطفة على خط مستقيم في جانب واحد من الشمس */
  w29() {
    const pl = [[100, 4, '#B9B9B9'], [124, 6, '#E8C27A'], [151, 6.5, '#5CA8FF'], [176, 5, '#E4673C'], [222, 15, '#D9A46B'], [272, 12, '#E9D39B'], [310, 8.5, '#8FE3EE'], [340, 8, '#4F7BFF']];
    return fnSvg(360, 112, `
      <line x1="40" y1="56" x2="352" y2="56" stroke="${FNF.faint}" stroke-width="1.4" stroke-dasharray="4 6"/>
      ${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<line x1="${fnR(42 + 34 * Math.cos(a))}" y1="${fnR(56 + 34 * Math.sin(a))}" x2="${fnR(42 + 44 * Math.cos(a))}" y2="${fnR(56 + 44 * Math.sin(a))}" stroke="#FFC233" stroke-width="3" stroke-linecap="round"/>`; }).join('')}
      <circle cx="42" cy="56" r="30" fill="#FFD43B"/><circle cx="42" cy="56" r="30" fill="none" stroke="#FFB020" stroke-width="3"/>
      ${pl.map(([x, r, c]) => `<circle cx="${x}" cy="56" r="${r}" fill="${c}"/>`).join('')}
      <ellipse cx="272" cy="56" rx="20" ry="4" fill="none" stroke="#E9D39B" stroke-width="1.6"/>`, 'الشمس والكواكب على خط مستقيم');
  },
  /* سباح يعبر النهر من النقطة a إلى النقطة b */
  r5() {
    return fnSvg(360, 210, `
      <rect x="10" y="14" width="340" height="34" rx="6" fill="#C9A86A"/><rect x="10" y="162" width="340" height="34" rx="6" fill="#C9A86A"/>
      <rect x="10" y="48" width="340" height="114" fill="#1E5F99"/>
      ${[66, 90, 114, 138].map((y, j) => Array.from({ length: 6 }, (_, i) => `<path d="M${22 + i * 58 + (j % 2) * 26} ${y}q8 -5 16 0t16 0" stroke="#7CC8FF" stroke-width="2" fill="none" opacity=".55"/>`).join('')).join('')}
      ${[[50, 78], [290, 102], [60, 126], [300, 150]].map(([x, y]) => fnArr(x, y, x + 34, y, '#BDE6FF', 2, '', .75)).join('')}
      ${fnArr(180, 160, 180, 54, FNF.grn, 4)}
      ${fnDot(180, 162, '#0B1226', 5)}${fnDot(180, 48, '#0B1226', 5)}
      ${fnM(180, 42, 'b', '#0B1226', 20)}${fnM(180, 188, 'a', '#0B1226', 20)}`, 'نهر وسباح من a إلى b');
  },
  /* مسار قذيفتين بزاويتي 30° و60° تصلان إلى نفس المدى الأفقي */
  r24() {
    const X = x => 52 + x * 4.8, Y = y => 172 - y * 5.6, Rg = 56;
    const path = t => Array.from({ length: 41 }, (_, i) => { const x = Rg * i / 40, y = x * t * (1 - x / Rg); return `${i ? 'L' : 'M'}${fnR(X(x))} ${fnR(Y(y))}`; }).join('');
    const grid = [...[10, 20, 30, 40, 50, 60].map(x => `<line x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(25)}"/>`), ...[5, 10, 15, 20, 25].map(y => `<line x1="${X(0)}" y1="${Y(y)}" x2="${X(60)}" y2="${Y(y)}"/>`)].join('');
    return fnSvg(360, 214, `
      <g stroke="${FNF.faint}" stroke-width="1">${grid}</g>
      <path d="M${X(0)} ${Y(0)}H${X(61)}M${X(0)} ${Y(0)}V${Y(26)}" stroke="${FNF.ink}" stroke-width="2" fill="none"/>
      <path d="${path(Math.tan(Math.PI / 3))}" fill="none" stroke="${FNF.pnk}" stroke-width="3" stroke-dasharray="7 5"/>
      <path d="${path(Math.tan(Math.PI / 6))}" fill="none" stroke="${FNF.blu}" stroke-width="3" stroke-dasharray="7 5"/>
      ${fnBall(X(0), Y(0) - 6, 6, FNF.ink)}
      ${fnM(X(28), Y(24.2) + 20, '60°', FNF.pnk, 16)}${fnM(X(28), Y(8.1) + 18, '30°', FNF.blu, 16)}
      ${fnM(X(0) - 6, Y(0) + 17, '0', FNF.mut, 13)}${fnM(X(60), Y(0) + 17, '60', FNF.mut, 13)}${fnM(X(0) - 8, Y(25) + 5, '25', FNF.mut, 13, '', 'end')}
      ${fnM(X(30), Y(0) + 32, 'x', FNF.ink, 15, '', 'end')}${fnAr(X(30) + 1, Y(0) + 32, '(m)', FNF.mut, 12, 'start')}
      <text transform="translate(18 ${Y(12.5)}) rotate(-90)" class="fm" fill="${FNF.ink}" font-size="15" text-anchor="middle">y <tspan class="fa" fill="${FNF.mut}" font-size="12">(m)</tspan></text>
      ${fnAr(X(60), 20, 'المسار', FNF.ink, 14, 'end')}`, 'مسار قذيفتين بزاويتي 30 و60 درجة');
  },
  /* جسم يتحرك حركة دائرية منتظمة: السرعة الخطية مماس للدائرة عند كل نقطة */
  r32() {
    const cx = 180, cy = 112, R = 74;
    return fnSvg(360, 226, `
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="rgba(76,195,255,.06)" stroke="${FNF.ink}" stroke-width="2.4"/>
      ${fnArr(cx + R, cy, cx + R, cy - 62, FNF.amb, 3.2)}${fnArr(cx, cy - R, cx - 62, cy - R, FNF.amb, 3.2)}
      ${fnArr(cx - R, cy, cx - R, cy + 62, FNF.amb, 3.2)}${fnArr(cx, cy + R, cx + 62, cy + R, FNF.amb, 3.2)}
      ${[[cx + R, cy], [cx, cy - R], [cx - R, cy], [cx, cy + R]].map(([x, y]) => fnDot(x, y, FNF.blu, 5)).join('')}
      ${fnDot(cx, cy, FNF.ink, 4.5)}${fnM(cx, cy + 22, 'c', FNF.ink, 19)}
      ${fnM(cx + R + 14, cy - 50, 'V', FNF.amb, 18, '', 'start')}${fnM(cx - 56, cy - R - 10, 'V', FNF.amb, 18)}
      ${fnM(cx - R - 14, cy + 58, 'V', FNF.amb, 18, '', 'end')}${fnM(cx + 58, cy + R + 22, 'V', FNF.amb, 18)}`, 'حركة دائرية منتظمة والسرعة مماس للدائرة');
  },
  /* لعبة (دمية) قاعدتها نصف كرة ثقيلة، ومركز ثقلها في القاعدة */
  r44() {
    return fnSvg(360, 226, `
      ${fnGround(70, 290, 204)}
      <path d="M124 146a56 56 0 0 0 112 0z" fill="#6D6AE8"/><path d="M124 146a56 56 0 0 0 112 0" fill="none" stroke="#B3B1FF" stroke-width="2"/>
      <path d="M140 146l14 -58h52l14 58z" fill="#FF7B92"/>${[112, 128].map(y => `<circle cx="180" cy="${y}" r="4.5" fill="#fff" opacity=".85"/>`).join('')}
      <path d="M154 96l-30 -16M206 96l30 -16" stroke="#FF7B92" stroke-width="9" stroke-linecap="round"/><circle cx="122" cy="79" r="7" fill="#C9B6FF"/><circle cx="238" cy="79" r="7" fill="#C9B6FF"/>
      <circle cx="180" cy="66" r="25" fill="#F6CFAE"/><path d="M155 58q25 -30 50 0z" fill="#A98BFF"/><circle cx="180" cy="32" r="6" fill="#FF7B92"/>
      <circle cx="171" cy="66" r="2.6" fill="#2B2B3A"/><circle cx="189" cy="66" r="2.6" fill="#2B2B3A"/><path d="M171 76q9 7 18 0" stroke="#2B2B3A" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${fnDot(180, 176, FNF.red, 6)}${fnArr(96, 192, 170, 178, FNF.ink, 2)}
      ${fnDot(180, 202, FNF.grn, 4)}`, 'لعبة قاعدتها نصف كرة ثقيلة');
  },
  /* كتلتان نقطيتان M وm على محور السينات */
  r51() {
    return fnSvg(360, 120, `
      ${fnArr(20, 76, 344, 76, FNF.mut, 1.8)}${fnM(346, 96, 'x', FNF.mut, 16, '', 'end')}
      <line x1="84" y1="76" x2="278" y2="76" stroke="${FNF.ink}" stroke-width="4"/>
      ${fnBall(84, 76, 18, FNF.blu)}${fnBall(278, 76, 9, FNF.amb)}
      ${fnM(84, 40, 'M', FNF.blu, 22)}${fnM(278, 50, 'm', FNF.amb, 20)}`, 'كتلتان M و m على محور السينات');
  },
  /* الضرب الاتجاهي: المتجهان a وb في مستوى، وA وD وC وE */
  c8() {
    const ox = 150, oy = 122, a = [96, 0], b = [52, -46], s = [ox + a[0] + b[0], oy + a[1] + b[1]];
    return fnSvg(360, 236, `
      <path d="M${ox - 112} ${oy + 44}L${ox + 30} ${oy + 44}L${ox + 182} ${oy - 70}L${ox + 40} ${oy - 70}Z" fill="rgba(183,155,255,.09)" stroke="rgba(183,155,255,.3)" stroke-width="1.2"/>
      <path d="M${ox + a[0]} ${oy}L${s[0]} ${s[1]}L${ox + b[0]} ${oy + b[1]}" fill="none" stroke="${FNF.mut}" stroke-width="1.6" stroke-dasharray="2 5"/>
      ${fnArr(ox, oy, ox, oy - 104, FNF.grn, 2.6, '6 5')}${fnArr(ox, oy, ox, oy + 102, FNF.pnk, 2.6, '6 5')}
      ${fnArr(ox, oy, s[0], s[1], FNF.vio, 2.6, '7 5')}${fnArr(ox, oy, ox - 104, oy + 36, FNF.mut, 2.6, '7 5')}
      ${fnArr(ox, oy, ox + a[0], oy + a[1], FNF.blu, 3.6)}${fnArr(ox, oy, ox + b[0], oy + b[1], FNF.amb, 3.6)}
      <path d="M${ox + 26} ${oy}A26 26 0 0 0 ${fnR(ox + 26 * Math.cos(-0.724))} ${fnR(oy + 26 * Math.sin(-0.724))}" fill="none" stroke="${FNF.ink}" stroke-width="1.6"/>${fnM(ox + 34, oy - 8, 'θ', FNF.ink, 15, '', 'start')}
      ${fnDot(ox, oy)}
      ${fnVec(ox + a[0] - 6, oy + 26, 'a', FNF.blu)}${fnVec(ox + b[0] - 18, oy + b[1] - 4, 'b', FNF.amb)}${fnVec(s[0] + 14, s[1] - 4, 'A', FNF.vio)}
      ${fnVec(ox - 18, oy - 92, 'C', FNF.grn)}${fnVec(ox - 18, oy + 98, 'E', FNF.pnk)}${fnVec(ox - 112, oy + 34, 'D', FNF.mut)}`, 'متجهان a و b والمتجهات A و C و D و E');
  },
  /* جسم على مستوى مائل بزاوية 30°: الوزن ومركبتاه */
  c9() {
    const x0 = 24, y0 = 192, L = 300, t = Math.PI / 6, u = [Math.cos(t), -Math.sin(t)], n = [-Math.sin(t), -Math.cos(t)];
    const P = [x0 + 168 * u[0], y0 + 168 * u[1]], C = [P[0] + 19 * n[0], P[1] + 19 * n[1]], W = 98;
    const Wy = [C[0] - n[0] * W * Math.cos(t), C[1] - n[1] * W * Math.cos(t)], Wx = [C[0] - u[0] * W * Math.sin(t), C[1] - u[1] * W * Math.sin(t)];
    const sq = [[-19, 0], [19, 0], [19, 38], [-19, 38]].map(([s, h]) => `${fnR(P[0] + s * u[0] + h * n[0])} ${fnR(P[1] + s * u[1] + h * n[1])}`);
    return fnSvg(360, 214, `
      <path d="M${x0} ${y0}H${fnR(x0 + L * Math.cos(t))}V${fnR(y0 - L * Math.sin(t))}Z" fill="rgba(76,195,255,.08)" stroke="${FNF.ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M${x0 + 46} ${y0}A46 46 0 0 0 ${fnR(x0 + 46 * Math.cos(t))} ${fnR(y0 - 46 * Math.sin(t))}" fill="none" stroke="${FNF.ink}" stroke-width="1.6"/>${fnM(x0 + 64, y0 - 8, '30°', FNF.ink, 14)}
      ${fnArr(C[0], C[1], C[0] + n[0] * 70, C[1] + n[1] * 70, FNF.grn, 2.4, '', .55)}
      <path d="M${sq.join('L')}Z" fill="#E9C46A" fill-opacity=".55" stroke="#E9C46A" stroke-width="2"/>
      ${fnArr(C[0], C[1], Wy[0], Wy[1], FNF.blu, 2.8, '6 4')}${fnArr(C[0], C[1], Wx[0], Wx[1], FNF.amb, 2.8, '6 4')}
      ${fnArr(C[0], C[1], C[0], C[1] + W, FNF.pnk, 3.4)}
      <path d="M${C[0]} ${C[1] + 30}A30 30 0 0 0 ${fnR(C[0] - n[0] * 30)} ${fnR(C[1] - n[1] * 30)}" fill="none" stroke="${FNF.ink}" stroke-width="1.4"/>
      ${fnDot(C[0], C[1], FNF.ink, 3.5)}
      ${fnM(C[0] - 9, C[1] + W * .62, 'W', FNF.pnk, 18, '', 'end')}${fnM(C[0] + 11, C[1] + 44, 'θ', FNF.ink, 14, '', 'start')}
      ${fnM(Wy[0] + 8, Wy[1] + 8, 'W', FNF.blu, 17, 'y', 'start')}${fnM(Wx[0] - 6, Wx[1] - 2, 'W', FNF.amb, 17, 'x', 'end')}`, 'جسم على مستوى مائل بزاوية 30 درجة');
  },
  /* عقرب الثواني (طوله 2 cm) عند الرقم 12 وعند الرقم 3 */
  c27() {
    const cx = 180, cy = 108, R = 80;
    return fnSvg(360, 220, `
      <circle cx="${cx}" cy="${cy}" r="${R + 8}" fill="#1A2747" stroke="#3B4E7A" stroke-width="3"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="rgba(76,195,255,.08)"/>
      ${Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180, l = i % 5 ? 5 : 10; return `<line x1="${fnR(cx + (R - l) * Math.sin(a))}" y1="${fnR(cy - (R - l) * Math.cos(a))}" x2="${fnR(cx + R * Math.sin(a))}" y2="${fnR(cy - R * Math.cos(a))}" stroke="${FNF.ink}" stroke-width="${i % 5 ? 1 : 2.2}" opacity="${i % 5 ? .45 : .9}"/>`; }).join('')}
      ${[[12, 0, -1], [3, 1, 0], [6, 0, 1], [9, -1, 0]].map(([s, dx, dy]) => fnM(cx + dx * (R - 23), cy + dy * (R - 23) + 6, s, s === 12 || s === 3 ? FNF.ink : FNF.mut, s === 12 || s === 3 ? 18 : 14)).join('')}
      ${fnArr(cx, cy, cx, cy - R + 38, FNF.blu, 3.2)}${fnArr(cx, cy, cx + R - 40, cy, FNF.amb, 3.2)}
      ${fnDot(cx, cy, FNF.ink, 5)}
      ${fnM(cx - 8, cy - 18, '2 cm', FNF.blu, 13, '', 'end')}`, 'ساعة: عقرب الثواني عند 12 وعند 3');
  },
  /* كرسي ووعاء */
  c36() {
    return fnSvg(360, 176, `
      <rect x="6" y="6" width="168" height="164" rx="14" fill="rgba(76,195,255,.07)"/><rect x="186" y="6" width="168" height="164" rx="14" fill="rgba(255,181,71,.07)"/>
      <g stroke="${FNF.ink}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M78 86V128M138 86V122" opacity=".45"/>
        <path d="M78 86V24M138 86V24M78 24H138M98 24V86M118 24V86"/>
        <path d="M52 100H112L138 86H78Z" fill="#2C3B62"/><path d="M52 100V146M112 100V146"/>
      </g>
      ${fnAr(90, 162, 'كرسي', FNF.ink, 14)}
      <path d="M200 64h60v44q0 12 -12 12h-36q-12 0 -12 -12z" fill="#2C3B62" stroke="${FNF.ink}" stroke-width="3"/><ellipse cx="230" cy="64" rx="30" ry="8" fill="#0F1730" stroke="${FNF.ink}" stroke-width="3"/>
      <path d="M200 76q-9 0 -9 9t9 9M260 76q9 0 9 9t-9 9" fill="none" stroke="${FNF.ink}" stroke-width="3"/>
      <path d="M276 70a36 36 0 0 0 72 0z" fill="#2C3B62" stroke="${FNF.ink}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="312" cy="70" rx="36" ry="8" fill="#0F1730" stroke="${FNF.ink}" stroke-width="3"/>
      ${fnAr(270, 162, 'وعاء', FNF.ink, 14)}`, 'كرسي ووعاء');
  },
};
