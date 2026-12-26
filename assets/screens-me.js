/* الشاشات: الحساب وما يتبعه + الدعم + الأدمن + المساعد */

function screenAccount() {
  const roleLabel = S.user.role === "student" ? "طالب · " + S.user.stage : S.user.role === "parent" ? "ولي أمر" : "محاضر";
  const unread = DB.notifications.filter(n => n.unread && !S.readNotifs.includes(n.id)).length;
  const rows = [
    ["#/my", "acc.my", S.enrolled.length + " كورس", "book"],
    ["#/saved", "acc.saved", S.saved.length + " عنصر", "bookmark"],
    ["#/notifs", "acc.notifs", unread ? unread + " جديد" : "لا جديد", "bell"],
    ["#/wallet", "acc.wallet", S.wallet + " ج.م", "wallet"],
    ["#/packages", "acc.packages", "3 باقات", "layers"],
    ["#/settings", "acc.settings", "اللون · الدارك · اللغة", "settings"],
    ["#/support", "acc.support", "السبت–الخميس 9ص–4م", "headset"],
    ["#/admin", "acc.admin", "عرض تجريبي", "shield"]
  ];
  return `<section class="acc-hero">
    <div class="row">
      <span class="avatar">${esc((S.user.name || "أ").charAt(0))}</span>
      <div class="grow">
        <div class="acc-name">${esc(S.user.name)}</div>
        <div class="acc-role">${esc(roleLabel)}</div>
      </div>
      <button class="acc-edit" id="editProfile" aria-label="${esc(t("btn.edit"))}">${svg("edit")}</button>
    </div>
    <div class="acc-chips">
      <span class="chip">${svg("wallet")} ${S.wallet} ج.م</span>
      <span class="chip">${svg("sparkle")} ${S.points} نقطة</span>
      <span class="chip">${svg("calendar")} عضو منذ ${esc(S.user.joined || "سبتمبر 2026")}</span>
    </div>
  </section>

  <div class="wallet-row">
    <a class="wcell" href="#/wallet"><span class="tiny">${esc(t("acc.wallet"))}</span><b>${S.wallet}<span> ج.م</span></b></a>
    <a class="wcell" href="#/my"><span class="tiny">${esc(t("acc.my"))}</span><b>${S.enrolled.length}<span> كورس</span></b></a>
  </div>

  <div class="card menu-card">
    <div class="menu-title">الحساب</div>
    <div class="rows">
      ${rows.slice(0, 5).map(r => `<a class="list-row" href="${r[0]}">
        <span class="lr-ico">${svg(r[3])}</span>
        <span class="grow"><span class="lr-title" style="display:block">${esc(t(r[1]))}</span></span>
        <span class="lr-val">${esc(r[2])}${svg("chevL")}</span></a>`).join("")}
    </div>
  </div>

  <div class="card menu-card">
    <div class="menu-title">المنصة</div>
    <div class="rows">
      ${rows.slice(5).map(r => `<a class="list-row" href="${r[0]}">
        <span class="lr-ico">${svg(r[3])}</span>
        <span class="grow"><span class="lr-title" style="display:block">${esc(t(r[1]))}</span></span>
        <span class="lr-val">${esc(r[2])}${svg("chevL")}</span></a>`).join("")}
      <button class="list-row" id="logout">
        <span class="lr-ico" style="color:var(--danger)">${svg("logout")}</span>
        <span class="grow"><span class="lr-title" style="display:block;color:var(--danger)">${esc(t("acc.logout"))}</span></span>
      </button>
    </div>
  </div>
  ${footHTML()}`;
}
function wire_screenAccount() {
  on($("#editProfile"), "click", () => openSheet(`<h3>${esc(t("acc.editTitle"))}</h3>
    <p class="sheet-sub">البيانات محفوظة محليًا في المتصفح (localStorage).</p>
    <div class="field" style="margin-bottom:10px"><label>${esc(t("acc.name"))}</label><input class="input" id="pfName" value="${esc(S.user.name)}"></div>
    <div class="field" style="margin-bottom:12px"><label>${esc(t("acc.phone"))}</label><input class="input" id="pfPhone" inputmode="numeric" value="${esc(S.user.phone)}"></div>
    <button class="btn btn-primary btn-block" id="pfSave">${esc(t("btn.save"))}</button>
    <button class="btn btn-ghost btn-block" data-close-sheet style="margin-top:6px">${esc(t("btn.close"))}</button>`,
    { onMount: (root) => on($("#pfSave", root), "click", () => {
      const n = ($("#pfName", root).value || "").trim();
      const p = ($("#pfPhone", root).value || "").trim();
      if (n.length < 3) { toast("اكتب اسم صحيح"); return; }
      S.user.name = n; if (p) S.user.phone = p; save();
      closeSheet(); toast(t("toast.profile")); render();
    }) }));
  on($("#logout"), "click", () => openSheet(`<h3>${esc(t("acc.logout"))}</h3>
    <p class="sheet-sub">هتخرج من الحساب التجريبي، وبياناتك المحلية تفضل محفوظة.</p>
    <button class="btn btn-primary btn-block" id="loOk">${esc(t("acc.logout"))}</button>
    <button class="btn btn-ghost btn-block" data-close-sheet style="margin-top:6px">${esc(t("btn.close"))}</button>`,
    { onMount: (root) => on($("#loOk", root), "click", () => { S.auth = false; save(); closeSheet(); go("#/auth"); }) }));
}

/* ---------------- my courses ---------------- */
function screenMy() {
  const list = DB.courses.filter(c => S.enrolled.includes(c.id));
  return `<div class="page-head"><h1 class="page-title">${esc(t("acc.my"))}</h1>
    <p class="page-sub">${list.length} كورس · تقدمك محفوظ تلقائيًا</p></div>
  ${list.length ? `<div class="clist">${list.map(c => {
    const pct = S.progress[c.id] || 0;
    const ls = allLessons(c);
    return `<article class="card" style="padding:12px">
      <div class="row" style="align-items:flex-start;gap:12px">
        <a href="#/course/${c.id}" style="width:96px;flex:none">${artHTML(c, "art-16x10", { tag: false, bm: false })}</a>
        <div class="grow" style="display:grid;gap:5px">
          <a href="#/course/${c.id}"><b style="font-family:var(--ff-d);font-size:14.5px;line-height:1.4;display:block">${esc(c.title)}</b></a>
          <span class="tiny muted">${esc((teacherOf(c.teacherId) || {}).name || "")} · ${ls.length} درس</span>
          <div class="row" style="gap:6px"><span class="bar" style="flex:1"><i style="width:${pct}%"></i></span><b class="tiny gold">${pct}%</b></div>
          <a class="btn btn-primary btn-sm" href="#/lesson/${c.id}/${Math.min(S.lastLesson.cid === c.id ? S.lastLesson.i : 0, ls.length - 1)}">${svg("play")} ${esc(t("btn.continue"))}</a>
        </div>
      </div></article>`;
  }).join("")}</div>` : `<div class="empty">${svg("book")}<b>${esc(t("empty.my"))}</b><span class="small">${esc(t("empty.mySub"))}</span>
      <a class="btn btn-primary btn-sm" href="#/courses">${esc(t("hdr.courses"))}</a></div>`}
  ${footHTML()}`;
}
function wire_screenMy() {}

/* ---------------- saved ---------------- */
function screenSaved() {
  const list = DB.courses.filter(c => S.saved.includes(c.id));
  return `<div class="page-head"><h1 class="page-title">${esc(t("acc.saved"))}</h1>
    <p class="page-sub">${list.length} عنصر محفوظ</p></div>
  ${list.length ? `<div class="clist">${list.map(c => `<article class="crow" data-href="#/course/${c.id}">
      ${artHTML(c, "art-16x10")}
      <div class="crow-body"><h3>${esc(c.title)}</h3>
        <span class="tiny muted">${esc((teacherOf(c.teacherId) || {}).name || "")}</span>
        <div class="crow-foot">${priceHTML(c.price)}${ratingHTML(c)}</div>
      </div></article>`).join("")}</div>`
    : `<div class="empty">${svg("bookmark")}<b>${esc(t("empty.saved"))}</b><span class="small">${esc(t("empty.savedSub"))}</span>
       <a class="btn btn-primary btn-sm" href="#/courses">${esc(t("hdr.courses"))}</a></div>`}
  ${footHTML()}`;
}
function wire_screenSaved() {}

/* ---------------- notifications ---------------- */
function screenNotifs() {
  const list = DB.notifications;
  return `<div class="page-head row between"><div><h1 class="page-title">${esc(t("hdr.notifs"))}</h1>
    <p class="page-sub">${list.filter(n => !S.readNotifs.includes(n.id)).length} غير مقروء</p></div>
    <button class="chip" id="readAll">تعليم الكل كمقروء</button></div>
  <div class="card card-flush">
    ${list.map(n => `<div class="notif ${S.readNotifs.includes(n.id) ? "" : "unread"}">
      <span class="n-ico">${svg(n.type)}</span>
      <div class="n-t"><b>${esc(n.title)}</b><p>${esc(n.body)}</p><span class="tiny muted">${esc(n.time)}</span></div>
    </div>`).join("")}
  </div>
  ${footHTML()}`;
}
function wire_screenNotifs() {
  on($("#readAll"), "click", () => { S.readNotifs = DB.notifications.map(n => n.id); save(); render(); toast("تم التعليم كمقروء"); });
}

/* ---------------- wallet ---------------- */
function screenWallet() {
  return `<section class="acc-hero" style="display:grid;gap:10px">
    <span class="hero-eyebrow">${esc(t("acc.wallet"))}</span>
    <div class="acc-name" style="font-size:26px">${S.wallet.toLocaleString("en-US")} <span style="font-size:13px;font-family:var(--ff-b);opacity:.7">ج.م</span></div>
    <div class="acc-role">الرصيد المتاح للاستخدام في الاشتراكات والمتجر</div>
    <div class="row" style="gap:8px;margin-top:6px">
      <button class="btn btn-gold btn-sm" id="topUp">${svg("plus")} إيداع رصيد</button>
      <span class="chip" style="background:rgba(255,255,255,.06);border-color:rgba(214,191,141,.3);color:#F6EFDC">${svg("sparkle")} ${S.points} نقطة</span>
    </div>
  </section>
  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">آخر العمليات</h2></div>
    <div class="card">
      ${DB.transactions.map(x => `<div class="tx">
        <span class="t-ico">${svg(x.plus ? "plus" : "wallet")}</span>
        <span class="t-t">${esc(x.t)}<span>${esc(x.d)} · ${esc(x.time)}</span></span>
        <span class="amt ${x.plus ? "plus" : "minus"}"><span class="ltr">${x.plus ? "+" : "−"}${Math.abs(x.amt).toLocaleString("en-US")}</span> ج.م</span>
      </div>`).join("")}
    </div>
  </section>
  <div class="card card-pad center" style="margin-top:12px"><p class="tiny muted">الإيداع والدفع غير مفعّلين في النسخة التجريبية.</p></div>
  ${footHTML()}`;
}
function wire_screenWallet() {
  on($("#topUp"), "click", () => openSheet(`<h3>إيداع رصيد</h3><p class="sheet-sub">اختر المبلغ (تجريبي — لن يتم خصم أي مبلغ)</p>
    <div class="grid2" style="gap:8px">
      ${[100, 200, 500, 1000].map(v => `<button class="btn btn-quiet" data-amt="${v}">${v} ج.م</button>`).join("")}
    </div>
    <button class="btn btn-ghost btn-block" data-close-sheet style="margin-top:10px">${esc(t("btn.close"))}</button>`,
    { onMount: (root) => $$("[data-amt]", root).forEach(b => on(b, "click", () => {
      S.wallet += +b.dataset.amt; save(); closeSheet(); toast("تم إضافة الرصيد (تجريبي)"); render();
    })) }));
}

/* ---------------- settings ---------------- */
const ACCENTS = [
  { k: "green", c: "#0E3A2D", n: "أخضر" },
  { k: "gold", c: "#8B6A2C", n: "ذهبي" },
  { k: "wine", c: "#5C2230", n: "نبيتي" },
  { k: "navy", c: "#1B3352", n: "كحلي" }
];
function screenSettings() {
  const st = S.settings;
  return `<div class="page-head"><h1 class="page-title">${esc(t("hdr.settings"))}</h1>
    <p class="page-sub">التغييرات تُطبّق فورًا على كل الشاشات</p></div>
  <div class="card">
    <div class="set-block">
      <div class="set-row" style="align-items:flex-start">
        <div><div class="set-label">${esc(t("set.accent"))}</div><div class="set-hint">${esc(t("set.accentHint"))}</div></div>
      </div>
      <div class="swatches">
        ${ACCENTS.map(a => `<button class="swatch ${st.accent === a.k ? "on" : ""}" data-accent-pick="${a.k}" style="background:${a.c}" aria-label="${esc(a.n)}">${svg("check")}</button>`).join("")}
      </div>
    </div>
    <div class="set-block">
      <div class="set-row"><div><div class="set-label">${esc(t("set.dark"))}</div><div class="set-hint">${esc(t("set.darkHint"))}</div></div>
        <button class="switch ${st.dark ? "on" : ""}" id="swDark" role="switch" aria-checked="${st.dark}"><i></i></button></div>
    </div>
    <div class="set-block">
      <div class="set-row" style="align-items:flex-start"><div><div class="set-label">${esc(t("set.lang"))}</div><div class="set-hint">${esc(t("set.langHint"))}</div></div></div>
      <div class="seg" style="margin-top:10px">
        <button class="${st.lang === "ar" ? "on" : ""}" data-lang="ar">العربية</button>
        <button class="${st.lang === "en" ? "on" : ""}" data-lang="en">English</button>
      </div>
    </div>
    <div class="set-block">
      <div class="set-row" style="align-items:flex-start"><div><div class="set-label">${esc(t("set.font"))}</div></div></div>
      <div class="seg" style="margin-top:10px">
        ${[["sm", "set.fontSm"], ["md", "set.fontMd"], ["lg", "set.fontLg"]].map(([k, key]) => `<button class="${st.font === k ? "on" : ""}" data-font="${k}">${esc(t(key))}</button>`).join("")}
      </div>
    </div>
    <div class="set-block">
      <div class="set-row"><div class="set-label">${esc(t("set.notifs"))}</div>
        <button class="switch ${st.notifs ? "on" : ""}" id="swNotifs" role="switch" aria-checked="${st.notifs}"><i></i></button></div>
      <div class="set-row"><div class="set-label">${esc(t("set.autoplay"))}</div>
        <button class="switch ${st.autoplay ? "on" : ""}" id="swAuto" role="switch" aria-checked="${st.autoplay}"><i></i></button></div>
    </div>
    <div class="set-block">
      <button class="btn btn-quiet btn-block btn-sm" id="resetSet">${svg("settings")} ${esc(t("set.reset"))}</button>
    </div>
  </div>
  <p class="tiny muted center" style="margin-top:12px">الإعدادات محفوظة في المتصفح وتُستعاد بعد الريفريش.</p>
  ${footHTML()}`;
}
function wire_screenSettings() {
  $$("[data-accent-pick]").forEach(b => on(b, "click", () => { S.settings.accent = b.dataset.accentPick; save(); applyTheme(); render(); toast("تم تغيير اللون"); }));
  $$("[data-lang]").forEach(b => on(b, "click", () => { S.settings.lang = b.dataset.lang; save(); applyTheme(); render(); toast(t("toast.lang")); }));
  $$("[data-font]").forEach(b => on(b, "click", () => { S.settings.font = b.dataset.font; save(); applyTheme(); render(); }));
  on($("#swDark"), "click", () => { S.settings.dark = !S.settings.dark; save(); applyTheme(); render(); });
  on($("#swNotifs"), "click", () => { S.settings.notifs = !S.settings.notifs; save(); render(); });
  on($("#swAuto"), "click", () => { S.settings.autoplay = !S.settings.autoplay; save(); render(); });
  on($("#resetSet"), "click", () => { S.settings = Object.assign({}, DEF.settings); save(); applyTheme(); render(); toast(t("toast.settingsReset")); });
}

/* ---------------- support ---------------- */
const FAQ = [
  { q: "إزاي أشترك في كورس؟", a: "افتح صفحة الكورس واضغط «اشترك في الكورس»، اختار طريقة الدفع، وبعد التأكيد هتلاقي الدروس مفتوحة في «كورساتي»." },
  { q: "الاشتراك بيفتح لمدة قد إيه؟", a: "الاشتراك بيفتح كل دروس الكورس ومرفقاته لمدة غير محدودة، إلا لو الكورس مكتوب عليه مدة معينة." },
  { q: "نقاط الخطوات بتستخدم في إيه؟", a: "بتجمع نقطة لكل 15 دقيقة مشاهدة ونقطتين لكل فيديو تخلصه بنسبة 90٪، و365 نقطة = كورس مجاني." },
  { q: "أقدر أسترجع فلوسي؟", a: "الإلغاء متاح خلال 7 أيام من الاشتراك بشرط عدم إتمام أكثر من 20٪ من الكورس." }
];
function screenSupport() {
  return `<div class="card sup-hero">
      <span class="ico">${svg("headset")}</span>
      <h1 class="page-title" style="font-size:20px">${esc(t("sup.title"))}</h1>
      <p class="small muted">${esc(t("sup.sub"))}</p>
    </div>
  <div class="card card-flush" style="margin-top:12px">
    <a class="list-row" href="tel:${DB.meta.support.replace(/\s/g, "")}"><span class="lr-ico">${svg("phone")}</span>
      <span class="grow"><span class="lr-title">${esc(t("sup.call"))}</span><span class="lr-sub ltr">${esc(DB.meta.support)}</span></span>${svg("chevL")}</a>
    <a class="list-row" href="https://wa.me/${DB.meta.supportWa}" target="_blank" rel="noopener"><span class="lr-ico">${svg("whatsapp")}</span>
      <span class="grow"><span class="lr-title">${esc(t("sup.wa"))}</span><span class="lr-sub">رد سريع خلال ساعات العمل</span></span>${svg("chevL")}</a>
    <a class="list-row" href="mailto:${DB.meta.mail}"><span class="lr-ico">${svg("mail")}</span>
      <span class="grow"><span class="lr-title">${esc(t("sup.mail"))}</span><span class="lr-sub ltr">${esc(DB.meta.mail)}</span></span>${svg("chevL")}</a>
  </div>
  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">${esc(t("sup.faq"))}</h2></div>
    <div class="card">${FAQ.map((f, i) => `<div class="faq ${i === 0 ? "open" : ""}" data-faq>
      <button class="faq-q"><span class="grow">${esc(f.q)}</span>${svg("chev", "chev")}</button>
      <div class="faq-a">${esc(f.a)}</div></div>`).join("")}</div>
  </section>
  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">${esc(t("sup.msg"))}</h2></div>
    <div class="card card-pad">
      <textarea class="input" id="supMsg" placeholder="${esc(t("sup.msgPh"))}"></textarea>
      <button class="btn btn-primary btn-block" style="margin-top:10px" id="supSend">${svg("mail")} ${esc(t("btn.send"))}</button>
    </div>
  </section>
  <div class="card card-pad center" style="margin-top:12px"><p class="tiny muted">${esc(DB.meta.address)}</p></div>
  ${footHTML()}`;
}
function wire_screenSupport() {
  $$("[data-faq] .faq-q").forEach(b => on(b, "click", () => b.closest("[data-faq]").classList.toggle("open")));
  on($("#supSend"), "click", () => {
    const v = ($("#supMsg").value || "").trim();
    if (v.length < 5) { toast("اكتب رسالتك بالتفصيل"); return; }
    $("#supMsg").value = "";
    toast(t("toast.sent"));
  });
}

/* ---------------- admin ---------------- */
function screenAdmin() {
  const a = DB.admin;
  return `<div class="admin-top">
      <span class="ico">${svg("shield")}</span>
      <div class="grow"><b style="font-family:var(--ff-d);font-size:15px">${esc(t("adm.title"))}</b>
        <div class="tiny muted">${esc(t("adm.sub"))}</div></div>
      <span class="badge badge-gold">تجريبي</span>
    </div>
  <div class="astats">
    ${a.stats.map(s => `<div class="astat"><span class="tiny">${esc(s.k)}</span><b>${esc(s.v)}</b>
      <span class="delta ${s.up ? "" : "dn"}">${esc(s.d)}</span></div>`).join("")}
  </div>
  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">${esc(t("adm.week"))}</h2><span class="small muted">إيراد بالألف</span></div>
    <div class="card"><div class="chart">
      ${a.chart.map((v, i) => `<div class="cb"><i style="height:${v}%"></i><span>${esc(a.days[i])}</span></div>`).join("")}
    </div></div>
  </section>
  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">${esc(t("adm.recent"))}</h2></div>
    <div class="card card-flush" style="overflow-x:auto">
      <table class="atable">
        <thead><tr><th>${esc(t("adm.student"))}</th><th>${esc(t("adm.course"))}</th><th>${esc(t("adm.status"))}</th><th>${esc(t("adm.date"))}</th></tr></thead>
        <tbody>${a.rows.map(r => `<tr><td>${esc(r.n)}</td><td>${esc(r.c)}</td>
          <td><span class="astatus ${r.s === "مؤكد" ? "" : "wait"}">${esc(r.s)}</span></td><td class="tiny muted">${esc(r.d)}</td></tr>`).join("")}</tbody>
      </table>
    </div>
  </section>
  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">أعلى الكورسات</h2></div>
    <div class="card">
      ${DB.courses.slice(0, 4).map((c, i) => `<div class="list-row">
        <span class="lr-ico" style="font-family:var(--ff-l);color:var(--gold)">${i + 1}</span>
        <span class="grow"><span class="lr-title" style="display:block">${esc(c.title)}</span>
          <span class="lr-sub">${c.students.toLocaleString("en-US")} طالب · ${c.rating} ★</span></span>
        <span class="lr-val">${c.price ? c.price.toLocaleString("en-US") + " ج.م" : "مجاني"}</span>
      </div>`).join("")}
    </div>
  </section>
  <div class="card card-pad center" style="margin-top:12px"><p class="tiny muted">وضع تجريبي — البيانات وهمية ولا تُعدّل أي شيء حقيقي.</p></div>
  ${footHTML()}`;
}
function wire_screenAdmin() {}

/* ---------------- ask (AI) ---------------- */
let CHAT = [
  { me: false, t: "أهلًا أحمد 👋 أنا مساعد خطوة. أقدر أساعدك تختار كورس، أو أشرح درس، أو أرشحلك باقة مناسبة." },
  { me: false, t: "جرّب تسألني: «إيه أنسب باقة ليا؟» أو «اشرحلي الفرق بين الكورسين»." }
];
function screenAsk() {
  return `<div class="page-head"><h1 class="page-title">${esc(t("hdr.ask"))}</h1>
    <p class="page-sub">مساعد تجريبي — ردود جاهزة للعرض فقط</p></div>
  <div class="chat" id="chat">
    ${CHAT.map(m => `<div class="msg ${m.me ? "me" : "bot"}">${esc(m.t)}<span class="tiny">${m.me ? "أنت" : "مساعد خطوة"}</span></div>`).join("")}
  </div>
  <div class="sugg">
    ${["إيه أنسب باقة ليا؟", "اشرحلي درس التشريح", "إزاي أجمع نقاط؟", "الكورسات المجانية"].map(s => `<button data-sugg="${esc(s)}">${esc(s)}</button>`).join("")}
  </div>
  <div class="composer">
    <input class="input" id="askInput" placeholder="اكتب سؤالك…">
    <button class="send" id="askSend" aria-label="${esc(t("btn.send"))}">${svg("arrowL")}</button>
  </div>
  ${footHTML()}`;
}
function wire_screenAsk() {
  const send = (txt) => {
    if (!txt) return;
    CHAT.push({ me: true, t: txt });
    render();
    setTimeout(() => {
      const reply = txt.includes("باقة") ? "لو هدفك الثانوية العامة، باقة الثانوية هي الأنسب: 4 كورسات بـ950 ج.م بدل 1580، وفيها مراجعات نهائية ومذكرات."
        : txt.includes("نقاط") ? "بتاخد نقطتين لكل فيديو تخلصه بنسبة 90٪، ونقطة لكل 15 دقيقة مشاهدة. عند 365 نقطة تحصل على كورس مجاني."
        : txt.includes("مجان") ? "عندنا كورس «مهارات الدراسة وإدارة الوقت» مجاني بالكامل — تقدر تبدأه من صفحة الكورسات."
        : "سؤال جميل — في النسخة الكاملة المساعد بيشرح من محتوى الكورسات. دلوقتي أقدر أرشحلك كورس أو باقة تناسب مستواك.";
      CHAT.push({ me: false, t: reply });
      render();
      const c = $("#chat"); if (c) c.scrollIntoView({ block: "end", behavior: "smooth" });
    }, 700);
  };
  on($("#askSend"), "click", () => { const v = ($("#askInput").value || "").trim(); $("#askInput").value = ""; send(v); });
  on($("#askInput"), "keydown", (e) => { if (e.key === "Enter") $("#askSend").click(); });
  $$("[data-sugg]").forEach(b => on(b, "click", () => send(b.dataset.sugg)));
}
