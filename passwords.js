'use strict';
/* «نسيت كلمة المرور؟» و«غيّر كلمة المرور» (24 ديسمبر 2026، طلب المعلم بعد أن نسي كلمة مروره).
   - الطالب: من نافذة الدخول يكتب اسم المستخدم فيصل طلبه إلى لوحة المعلم (request_pw_reset). المعلم يعطيه كلمة مرور
     مؤقتة من 8 أرقام بضغطة زر (admin_set_password) ويرسلها له على واتساب. بعد أن يدخل بها يطلب منه التطبيق اختيار
     كلمة مرور خاصة به (user_metadata.temp_pw).
   - المعلم (يدخل ببريده): يصله رابط على بريده (resetPasswordForEmail)، والرابط يفتح التطبيق على نافذة «كلمة المرور الجديدة».
     PW_LINK يُقرأ في index.html قبل أن تمسح مكتبة Supabase الرابط من العنوان.
   - أي حساب: «غيّر كلمة المرور» في صفحة «حسابي» (بعد كتابة الحالية).
   الجدول والدوال في supabase-passwords.sql. يستخدم: db, USER, ADMIN, PROFILE, ADMIN_DATA, APP_URL, STUDENT_DOMAIN,
   sheet, closeSheet, toast, render, esc, icon, ago, authSheet, tdWa, GRADES, S. */

const PW = { list: null, at: 0, missing: false, asked: false };
const pwField = (id, label, ic, input, hint = '') => `<div class="afield"><label for="${id}">${label}</label><div class="ainput">${icon(ic)}${input}</div>${hint ? `<small class="hint">${hint}</small>` : ''}</div>`;
const pwPass = (id, ac, ph = '••••••') => `<input id="${id}" type="password" autocomplete="${ac}" dir="ltr" placeholder="${ph}" required><button type="button" class="peek" data-peek="${id}" aria-label="إظهار كلمة المرور">${icon('eye')}</button>`;
const pwHero = (title, sub) => `<div class="auth-hero"><div class="auth-orbits" aria-hidden="true"><i></i><i></i><i></i></div>
  <img class="auth-logo" src="icons/icon-192.png?v=4" alt=""><h2>${title}</h2><p>${sub}</p></div>`;
// أرقام لوحة المفاتيح العربية (٠١٢…) تُكتب كأرقام إنجليزية، حتى تعمل كلمة المرور المؤقتة من أي لوحة مفاتيح
const pwDigits = s => String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
// a weak connection must not leave a button on «جارٍ الإرسال…» forever: after 20 seconds it counts as a failed call
const pwWait = (p, ms = 20000) => Promise.race([Promise.resolve(p).catch(err => ({ error: err })), new Promise(r => setTimeout(() => r({ error: { message: 'timeout' } }), ms))]);
const pwTemp = () => !!(USER && USER.user_metadata && USER.user_metadata.temp_pw === true);
function pwPeeks() {
  layer.querySelectorAll('[data-peek]').forEach(pk => pk.onclick = () => { const i = document.getElementById(pk.dataset.peek); if (!i) return; i.type = i.type === 'password' ? 'text' : 'password'; pk.classList.toggle('on'); });
}
// the message sits under the field it is about (same as the sign-in form)
function pwFail(form, msg, id) {
  const err = form.querySelector('.err'), btn = form.querySelector('button[type=submit]'), inp = id && document.getElementById(id);
  form.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
  if (inp) { inp.closest('.afield').append(err); inp.setAttribute('aria-invalid', 'true'); inp.focus({ preventScroll: true }); } else btn.before(err);
  err.textContent = msg; btn.classList.remove('busy'); btn.textContent = btn.dataset.label;
  return false;
}
function pwDone(icn, title, body) {
  const sh = layer.querySelector('.sheet'); if (!sh) return;
  sh.querySelector('.auth-form').outerHTML = `<div class="pw-done"><span class="pw-big">${icn}</span><h3>${title}</h3>${body}<button class="btn auth-go wide" data-act="close">حسناً</button></div>`;
}

/* ---------- «نسيت كلمة المرور؟» ---------- */
function pwForgotSheet(pre = '') {
  if (!db) return;
  sheet(`${pwHero('نسيت كلمة المرور؟', 'لا تقلق، نرجعك إلى حسابك.')}
    <form id="pw-f" class="auth-form" novalidate>
      ${pwField('pw-fu', 'اسم المستخدم (أو بريد المعلم)', 'at', `<input id="pw-fu" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" dir="ltr" maxlength="60" placeholder="ahmad_12" value="${esc(pre)}" required>`)}
      <p class="err" id="pw-err" role="alert"></p>
      <button class="btn auth-go" type="submit" data-label="أرسل طلباً لمعلمك">أرسل طلباً لمعلمك</button>
      <p class="hint auth-foot" id="pw-how"></p>
      <button type="button" class="btn wide" data-act="login">رجوع إلى تسجيل الدخول</button>
    </form>`, 'auth-sheet');
  const form = document.getElementById('pw-f'), inp = document.getElementById('pw-fu'), go = form.querySelector('button[type=submit]'), how = document.getElementById('pw-how');
  const isMail = v => v.includes('@') && !v.toLowerCase().endsWith('@' + STUDENT_DOMAIN);
  const mode = () => {
    const mail = isMail(inp.value.trim());
    go.dataset.label = go.textContent = mail ? 'أرسل رابطاً إلى بريدي' : 'أرسل طلباً لمعلمك';
    how.textContent = mail ? 'سيصلك رابط على بريدك. اضغطه، ثم اكتب كلمة المرور الجديدة.'
      : 'يصل طلبك إلى معلمك، فيعطيك كلمة مرور جديدة (عادةً على واتساب). بعد أن تدخل بها تختار كلمة مرور خاصة بك.';
  };
  mode(); inp.oninput = () => { mode(); form.querySelector('.err').textContent = ''; };
  if (!pre) inp.focus({ preventScroll: true });
  form.onsubmit = async e => {
    e.preventDefault();
    const v = inp.value.trim();
    if (!v) return pwFail(form, 'اكتب اسم المستخدم الذي سجّلت به.', 'pw-fu');
    go.classList.add('busy'); go.textContent = 'جارٍ الإرسال…';
    if (isMail(v)) {
      const { error } = await pwWait(db.auth.resetPasswordForEmail(v, { redirectTo: APP_URL }));
      if (error) {
        const m = error.message || '';
        return pwFail(form, (error.status === 429 || /rate limit|seconds/i.test(m)) ? 'أرسلنا رسالة قبل قليل. انتظر دقائق ثم حاول مرة أخرى.'
          : /invalid/i.test(m) ? 'اكتب البريد بشكل صحيح.' : 'تعذّر إرسال الرسالة. تحقق من الإنترنت وحاول مرة أخرى.', 'pw-fu');
      }
      return pwDone('📧', 'أرسلنا رسالة إلى بريدك', `<p>افتح بريدك <b dir="ltr" class="nomath">${esc(v)}</b> واضغط الرابط في الرسالة. سيفتح التطبيق ويطلب منك كلمة المرور الجديدة.</p>
        <p class="hint">إن لم تجد الرسالة خلال دقائق، انظر في مجلد «الرسائل غير المرغوب فيها» (Spam).</p>`);
    }
    const user = v.toLowerCase().replace('@' + STUDENT_DOMAIN, '').replace(/^@/, '');
    if (!/^[a-z0-9_.]{3,20}$/.test(user)) return pwFail(form, 'اسم المستخدم بالأحرف الإنجليزية والأرقام فقط، كما كتبته عند التسجيل.', 'pw-fu');
    const { data, error } = await pwWait(db.rpc('request_pw_reset', { p_username: user }));
    if (error) return pwFail(form, 'تعذّر الإرسال. تحقق من الإنترنت وحاول مرة أخرى، أو أخبر معلمك مباشرة.');
    if (data === 'none') return pwFail(form, 'لا يوجد حساب بهذا الاسم. تأكد من كتابته كما سجّلت به (بالإنجليزي).', 'pw-fu');
    if (data === 'bad') return pwFail(form, 'اسم المستخدم بالأحرف الإنجليزية والأرقام فقط، كما كتبته عند التسجيل.', 'pw-fu');
    if (data === 'busy') return pwFail(form, 'طلبات كثيرة الآن. حاول بعد قليل، أو أخبر معلمك مباشرة.');
    pwDone('✅', 'وصل طلبك إلى معلمك', `<p>سيعطيك معلمك كلمة مرور جديدة قريباً (عادةً على واتساب). ادخل بها باسم المستخدم <b dir="ltr" class="nomath">${esc(user)}</b>، وبعدها يطلب منك التطبيق اختيار كلمة مرور خاصة بك.</p>`);
  };
}

/* ---------- كلمة مرور جديدة: من صفحة الحساب، أو بعد كلمة مرور مؤقتة، أو من رابط البريد ---------- */
function pwNewSheet(mode = 'change') {
  if (!db) return;
  if (!USER && mode !== 'recovery') return authSheet('login');
  const cur = mode === 'change';
  const [title, sub] = {
    change: ['غيّر كلمة المرور', 'اكتب كلمة المرور الحالية، ثم الجديدة مرتين.'],
    temp: ['اختر كلمة مرور خاصة بك', 'دخلت بكلمة مرور مؤقتة من معلمك. اختر الآن كلمة مرور تتذكرها.'],
    recovery: ['كلمة المرور الجديدة', 'اكتب كلمة المرور الجديدة لحسابك مرتين.'],
  }[mode] || [];
  sheet(`${pwHero(title, sub)}
    <form id="pw-n" class="auth-form" novalidate>
      ${cur ? pwField('pw-cur', 'كلمة المرور الحالية', 'lock', pwPass('pw-cur', 'current-password')) : ''}
      ${pwField('pw-new', 'كلمة المرور الجديدة', 'lock', pwPass('pw-new', 'new-password'), '6 أحرف أو أرقام على الأقل.')}
      ${pwField('pw-new2', 'أعد كتابة كلمة المرور الجديدة', 'lock', pwPass('pw-new2', 'new-password'))}
      <p class="err" id="pw-err" role="alert"></p>
      <button class="btn auth-go" type="submit" data-label="حفظ كلمة المرور">حفظ كلمة المرور</button>
      ${mode === 'temp' ? '<button type="button" class="btn wide" data-act="close">لاحقاً</button>' : ''}
      <p class="hint auth-foot">احفظها في مكان آمن، ولا ترسلها لأحد.</p>
    </form>`, 'auth-sheet');
  pwPeeks();
  const form = document.getElementById('pw-n'), go = form.querySelector('button[type=submit]');
  form.oninput = () => { form.querySelector('.err').textContent = ''; form.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid')); };
  form.onsubmit = async e => {
    e.preventDefault();
    const val = id => (document.getElementById(id) || {}).value || '';
    const old = val('pw-cur'), nw = val('pw-new'), nw2 = val('pw-new2');
    if (cur && !old) return pwFail(form, 'اكتب كلمة المرور الحالية.', 'pw-cur');
    if (nw.length < 6) return pwFail(form, 'كلمة المرور الجديدة 6 أحرف أو أرقام على الأقل.', 'pw-new');
    if (nw !== nw2) return pwFail(form, 'كلمتا المرور غير متطابقتين. اكتبها مرة أخرى.', 'pw-new2');
    if (cur && nw === old) return pwFail(form, 'اختر كلمة مرور مختلفة عن الحالية.', 'pw-new');
    go.classList.add('busy'); go.textContent = 'جارٍ الحفظ…';
    if (cur) {   // the current password is checked first, so nobody can change it from a phone left open
      let r = await pwWait(db.auth.signInWithPassword({ email: USER.email, password: old }));
      if (r.error && pwDigits(old) !== old) r = await pwWait(db.auth.signInWithPassword({ email: USER.email, password: pwDigits(old) }));
      if (r.error) return pwFail(form, /invalid login/i.test(r.error.message || '') ? 'كلمة المرور الحالية غير صحيحة.' : 'تعذّر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.', /invalid login/i.test(r.error.message || '') ? 'pw-cur' : null);
    }
    const { data, error } = await pwWait(db.auth.updateUser({ password: nw, data: { temp_pw: false } }));
    if (error) {
      const m = (error.message || '') + ' ' + (error.code || '');
      return pwFail(form, /same_password|different from the old/i.test(m) ? 'اختر كلمة مرور مختلفة عن الحالية.'
        : /weak|at least|characters/i.test(m) ? 'كلمة المرور ضعيفة. اجعلها 6 أحرف أو أرقام على الأقل.'
        : /session|JWT|expired|not authenticated/i.test(m) ? (mode === 'recovery' ? 'انتهت صلاحية الرابط. اطلب رابطاً جديداً من «نسيت كلمة المرور؟».' : 'انتهت جلستك. سجّل الدخول ثم حاول مرة أخرى.')
        : /reauth/i.test(m) ? 'تعذّر التغيير الآن. سجّل الخروج ثم ادخل وحاول مرة أخرى.'
        : 'تعذّر الحفظ. تحقق من الإنترنت وحاول مرة أخرى.', /same_password|different|weak|at least|characters/i.test(m) ? 'pw-new' : null);
    }
    if (data && data.user) USER = data.user;
    closeSheet(); render(false);
    toast('تم حفظ كلمة المرور الجديدة ✅');
  };
}
// right after signing in with the teacher's temporary password
function pwAfterLogin() {
  if (pwTemp() && !ADMIN) setTimeout(() => { if (!layer.children.length) pwNewSheet('temp'); }, 1700);   // after the welcome toast
}
// the row in «حسابي»
function pwRow() {
  if (!db || !USER) return '';
  const t = pwTemp();
  return `<button class="row${t ? ' pw-warn' : ''}" data-act="pw-change"><span class="t"><b>${t ? '🔑 ' : ''}غيّر كلمة المرور</b><small>${t ? 'كلمة مرورك الحالية مؤقتة من معلمك، غيّرها الآن' : 'اختر كلمة مرور جديدة لحسابك'}</small></span><span class="end">${icon('lock')}</span></button>`;
}

/* ---------- لوحة المعلم: طلبات الطلاب، وكلمة مرور مؤقتة لطالب ---------- */
async function pwLoad() {
  if (!db || !ADMIN) return;
  const { data, error } = await pwWait(db.rpc('admin_pw_requests'));
  PW.missing = !!error; PW.list = error ? null : (data || []); PW.at = Date.now();
  const top = S.stack[S.stack.length - 1];
  if (top && top.type === 'admin' && !layer.children.length) render(false);
  const box = document.getElementById('pw-reqs'); if (box) box.innerHTML = pwReqRows();
}
function pwAdminEntry() {
  if (!ADMIN || PW.missing) return '';
  const n = (PW.list || []).length;
  return `<button class="td-lb pw-entry${n ? ' hot' : ''}" data-act="pw-reqs"><span>🔑 طلبات «نسيت كلمة المرور»</span><span class="pw-n">${n ? `<b class="pw-badge">${n}</b>` : '<small>لا يوجد</small>'}${icon('chev')}</span></button>`;
}
function pwReqRows() {
  const L = PW.list || [];
  if (!L.length) return '<p class="td-empty">لا توجد طلبات الآن. عندما ينسى طالب كلمة مروره ويضغط «نسيت كلمة المرور؟» في نافذة الدخول، يظهر طلبه هنا.</p>';
  return `<div class="td-list">${L.map(r => `<div class="td-row pw-req">
    <span class="td-who"><span class="av">${esc((r.full_name || r.username || '?').trim()[0] || '?')}</span><span class="t"><b>${esc(r.full_name || r.username)}</b>
      <small><span dir="ltr" class="nomath">@${esc(r.username)}</span>${r.grade && GRADES[r.grade] ? ' · ' + esc(GRADES[r.grade].short) : ''} · ${esc(ago(r.created_at))}${r.times > 1 ? ` · طلب ${r.times} مرات` : ''}</small></span></span>
    <span class="pw-acts"><button class="btn primary" data-act="pw-set" data-id="${r.user_id}">🔑 أعطه كلمة مرور جديدة</button><button class="btn" data-act="pw-dismiss" data-id="${r.user_id}">تجاهل</button></span>
  </div>`).join('')}</div>`;
}
function pwReqSheet() {
  sheet(`<div class="td-sh"><h2>🔑 طلبات «نسيت كلمة المرور»</h2>
    <p class="hint">أعطِ الطالب كلمة مرور مؤقتة وأرسلها له على واتساب. بعد أن يدخل بها يطلب منه التطبيق اختيار كلمة مرور خاصة به.</p>
    <div id="pw-reqs">${pwReqRows()}</div><button class="btn wide" data-act="close">إغلاق</button></div>`, 'td-sheet');
  pwLoad();
}
const pwWho = id => (ADMIN_DATA.students || []).find(x => x.id === id) || (PW.list || []).map(r => ({ id: r.user_id, username: r.username, full_name: r.full_name, phone: r.phone, grade: r.grade })).find(x => x.id === id);
function pwSetSheet(id) {
  const p = pwWho(id); if (!p) return toast('لم أجد هذا الطالب. حدّث اللوحة وحاول مرة أخرى.');
  sheet(`<div class="td-sh"><h2>كلمة مرور جديدة لـ ${esc(p.full_name || p.username)}</h2>
    <p>سننشئ له <b>كلمة مرور مؤقتة من 8 أرقام</b>، وتتوقف كلمة مروره القديمة. أرسلها له، وبعد أن يدخل بها يطلب منه التطبيق اختيار كلمة مرور خاصة به.</p>
    <p class="hint">تقدّمه ونقاطه ونتائجه تبقى كما هي.</p>
    <button class="btn primary wide" data-act="pw-set-go" data-id="${id}">🔑 أنشئ كلمة المرور المؤقتة</button>
    <button class="btn wide" data-act="close">تراجع</button></div>`, 'td-sheet');
}
async function pwSetGo(id, el) {
  const p = pwWho(id); if (!p || !db) return;
  if (el) { el.disabled = true; el.textContent = 'جارٍ الإنشاء…'; }
  const n = new Uint32Array(2); crypto.getRandomValues(n);
  const code = String(n[0] % 90000000 + 10000000);   // 8 digits, never starting with 0
  const { error } = await pwWait(db.rpc('admin_set_password', { p_user: id, p_pass: code }));
  if (error) { if (el) { el.disabled = false; el.textContent = '🔑 أنشئ كلمة المرور المؤقتة'; } return toast(/not a student/i.test(error.message || '') ? 'هذا ليس حساب طالب.' : typeof dbError === 'function' ? dbError(error) : 'تعذّر الحفظ، حاول مرة أخرى'); }
  if (PW.list) PW.list = PW.list.filter(r => r.user_id !== id);
  const first = (p.full_name || '').trim().split(/\s+/)[0] || '';
  const msg = `مرحباً ${first} 👋\nهذه بيانات دخولك إلى تطبيق Physics Tube:\nاسم المستخدم: ${p.username}\nكلمة المرور المؤقتة: ${code}\nبعد الدخول سيطلب منك التطبيق اختيار كلمة مرور خاصة بك.\n${APP_URL}`;
  const wa = typeof tdWa === 'function' ? tdWa(p, msg) : '';
  PW.msg = msg;
  sheet(`<div class="td-sh pw-made"><h2>✅ كلمة المرور المؤقتة جاهزة</h2>
    <p>أرسلها إلى <b>${esc(p.full_name || p.username)}</b>:</p>
    <div class="pw-cred"><div><small>اسم المستخدم</small><b dir="ltr" class="nomath">${esc(p.username)}</b></div><div><small>كلمة المرور المؤقتة</small><b dir="ltr" class="pw-code">${code}</b></div></div>
    ${wa ? `<a class="btn primary wide" href="${wa}" target="_blank" rel="noopener">💬 أرسلها له على واتساب</a>` : '<p class="hint">لا يوجد رقم جوال لهذا الطالب. انسخ الرسالة وأرسلها له بنفسك.</p>'}
    <button class="btn wide" data-act="pw-copy">📋 نسخ الرسالة</button>
    <p class="hint">لن تظهر هذه الكلمة مرة أخرى. إن ضاعت، أنشئ له كلمة جديدة.</p>
    <button class="btn wide" data-act="close">تم</button></div>`, 'td-sheet');
  const top = S.stack[S.stack.length - 1]; if (top && top.type === 'admin') { const b = document.querySelector('.pw-entry'); if (b) b.outerHTML = pwAdminEntry(); }
}
async function pwDismiss(id) {
  const { error } = await pwWait(db.rpc('admin_pw_dismiss', { p_user: id }));
  if (error) return toast('تعذّر الحذف، حاول مرة أخرى');
  if (PW.list) PW.list = PW.list.filter(r => r.user_id !== id);
  const box = document.getElementById('pw-reqs'); if (box) box.innerHTML = pwReqRows();
  toast('تم تجاهل الطلب');
}
function pwAct(act, el) {
  if (act === 'pw-forgot') { const u = document.getElementById('au-user'); pwForgotSheet(u ? u.value.trim() : ''); }
  else if (act === 'pw-change') pwNewSheet(pwTemp() ? 'temp' : 'change');
  else if (act === 'pw-reqs') pwReqSheet();
  else if (act === 'pw-set') pwSetSheet(el.dataset.id);
  else if (act === 'pw-set-go') pwSetGo(el.dataset.id, el);
  else if (act === 'pw-dismiss') pwDismiss(el.dataset.id);
  else if (act === 'pw-copy') {
    Promise.resolve(navigator.clipboard && navigator.clipboard.writeText(PW.msg)).then(() => { if (!navigator.clipboard) throw 0; toast('تم نسخ الرسالة'); }).catch(() => prompt('انسخ الرسالة:', PW.msg));
  }
}

/* ---------- العودة من رابط البريد ---------- */
(function pwFromLink() {
  if (!db || typeof PW_LINK === 'undefined' || !PW_LINK) return;
  if (PW_LINK === 'expired') {
    history.replaceState(null, '', location.pathname + location.search);
    setTimeout(() => sheet(`<div class="pw-done"><span class="pw-big">⏳</span><h3>انتهت صلاحية الرابط</h3><p>الرابط يعمل مرة واحدة ولمدة محدودة. اطلب رابطاً جديداً من «نسيت كلمة المرور؟» في نافذة الدخول.</p>
      <button class="btn auth-go wide" data-act="pw-forgot">نسيت كلمة المرور؟</button><button class="btn wide" data-act="close">إغلاق</button></div>`, 'auth-sheet'), 700);
    return;
  }
  const open = () => { if (PW.asked) return; PW.asked = true; pwNewSheet('recovery'); };
  db.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setTimeout(open, 300); });
  db.auth.getSession().then(({ data }) => { if (data && data.session) setTimeout(open, 600); });
})();
