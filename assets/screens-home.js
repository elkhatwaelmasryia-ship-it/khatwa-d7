/* الشاشات: الدخول + الرئيسية */

let AUTH = { mode: "login", role: "student", err: "" };

function screenAuth() {
  const roles = [
    { k: "student", label: "طالب", icon: "user" },
    { k: "parent", label: "ولي أمر", icon: "users" },
    { k: "teacher", label: "محاضر", icon: "award" }
  ];
  return `<div class="auth">
    <div class="auth-head">
      <span class="plaque plaque-md"><img src="assets/logo.png" alt="الخطوة أكاديمي"></span>
      <h1 class="auth-title">أهلًا بك في الخطوة</h1>
      <p class="auth-sub">منصة الخطوة أكاديمي — دورات مهنية وتعلم منظم خطوة بخطوة.</p>
    </div>

    <div class="roles" role="tablist" aria-label="نوع الحساب">
      ${roles.map(r => `<button class="role ${AUTH.role === r.k ? "on" : ""}" data-role="${r.k}" role="tab" aria-selected="${AUTH.role === r.k}">
        ${svg(r.icon)}<span>${r.label}</span></button>`).join("")}
    </div>

    <div class="seg" style="margin-bottom:14px">
      <button class="${AUTH.mode === "login" ? "on" : ""}" data-mode="login">تسجيل الدخول</button>
      <button class="${AUTH.mode === "signup" ? "on" : ""}" data-mode="signup">حساب جديد</button>
    </div>

    <div class="auth-form">
      ${AUTH.mode === "signup" ? `<div class="field"><label for="fName">الاسم بالكامل</label><input class="input" id="fName" placeholder="مثال: أحمد محمود" autocomplete="name"></div>` : ""}
      <div class="field"><label for="fPhone">رقم الموبايل</label><input class="input" id="fPhone" inputmode="numeric" placeholder="01xxxxxxxxx" value="${AUTH.mode === "login" ? "01012345678" : ""}" autocomplete="tel"></div>
      <div class="field"><label for="fPass">كلمة المرور</label><input class="input" id="fPass" type="password" placeholder="••••••••" value="${AUTH.mode === "login" ? "demo1234" : ""}" autocomplete="current-password"></div>
      <p class="err-msg" id="authErr">${esc(AUTH.err)}</p>
      <button class="btn btn-primary btn-block" id="authGo">${AUTH.mode === "login" ? t("btn.login") : t("btn.signup")}</button>
    </div>

    <div class="or">أو</div>
    <div class="social">
      <button class="btn btn-quiet" data-soon>${svg("google")} Google</button>
      <button class="btn btn-quiet" data-soon>${svg("apple")} Apple</button>
    </div>

    <p class="auth-foot">نسخة تجريبية — أي رقم موبايل يفتح الدخول، ولا يتم إرسال أي بيانات.<br>
      بالمتابعة أنت توافق على شروط الاستخدام وسياسة الخصوصية.</p>
    <div class="auth-legal"><a href="#/support">الشروط</a><span>·</span><a href="#/support">الخصوصية</a><span>·</span><a href="#/support">المساعدة</a></div>
    ${footHTML()}
  </div>`;
}

function wire_screenAuth() {
  $$("[data-role]").forEach(b => on(b, "click", () => { AUTH.role = b.dataset.role; AUTH.err = ""; render(); }));
  $$("[data-mode]").forEach(b => on(b, "click", () => { AUTH.mode = b.dataset.mode; AUTH.err = ""; render(); }));
  const goBtn = $("#authGo");
  on(goBtn, "click", () => {
    const phone = ($("#fPhone").value || "").trim();
    const name = AUTH.mode === "signup" ? ($("#fName").value || "").trim() : "";
    const pass = ($("#fPass").value || "").trim();
    if (!/^01\d{9}$/.test(phone)) { AUTH.err = "اكتب رقم موبايل صحيح (11 رقم يبدأ بـ 01)."; render(); return; }
    if (pass.length < 6) { AUTH.err = "كلمة المرور 6 أحرف على الأقل."; render(); return; }
    if (AUTH.mode === "signup" && name.length < 3) { AUTH.err = "اكتب اسمك بالكامل."; render(); return; }
    S.auth = true;
    S.user.phone = phone;
    if (name) S.user.name = name;
    S.user.role = AUTH.role;
    save();
    toast(t("toast.loginOk"));
    go("#/home");
  });
  on($("#fPass"), "keydown", (e) => { if (e.key === "Enter") goBtn.click(); });
}

/* ---------------- home ---------------- */
function screenHome() {
  const name = S.user.name.split(" ")[0] || "أحمد";
  const cont = S.lastLesson && courseOf(S.lastLesson.cid) ? S.lastLesson : { cid: "c1", i: 0 };
  const cc = courseOf(cont.cid);
  const cl = allLessons(cc)[cont.i] || allLessons(cc)[0];
  const pct = S.progress[cc.id] || 8;
  const picked = [DB.courses[0], DB.courses[2], DB.courses[4], DB.courses[5]];
  const pkg = DB.packages[0];

  return `
  <section class="hero">
    <span class="hero-eyebrow">Al-Khotwa · ${esc(t("sub.academy"))}</span>
    <h1 class="hero-title">أهلًا <b>${esc(name)}</b>،<br>خطوتك الجاية مستنياك</h1>
    <p class="hero-sub">${esc(t("home.heroSub"))}</p>
    <div class="hero-stats">
      <div class="hstat"><b>${S.points}</b><span>${esc(t("home.points"))}</span></div>
      <div class="hstat"><b>${S.enrolled.length}</b><span>${esc(t("home.coursesCount"))}</span></div>
      <div class="hstat"><b>${S.wallet}<span style="font-size:9px"> ج.م</span></b><span>${esc(t("home.wallet"))}</span></div>
    </div>
  </section>

  <section class="sect">
    <div class="sect-head">
      <h2 class="sect-title">${esc(t("home.continue"))}</h2>
      <a class="sect-link" href="#/my">${esc(t("seeAll"))} ${svg("chevL")}</a>
    </div>
    <div class="card continue" data-href="#/lesson/${cc.id}/${cont.i}">
      ${artHTML(cc, "art-16x10", { tag: false, bm: false })}
      <div class="continue-txt">
        <span class="continue-title">${esc(cc.title)}</span>
        <span class="continue-lesson">${svg("play")}${esc(cl.title)}</span>
        <div class="continue-bar"><span class="bar"><i style="width:${pct}%"></i></span><b>${pct}%</b></div>
      </div>
      <button class="mini-play" aria-label="${esc(t("btn.continue"))}" data-href="#/lesson/${cc.id}/${cont.i}">${svg("play")}</button>
    </div>
  </section>

  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">${esc(t("home.cats"))}</h2></div>
    <div class="cats">
      ${DB.categories.filter(c => c.id !== "all").map(c => `<a class="chip" href="#/courses/${c.id}">${esc(c.name)}</a>`).join("")}
      <a class="chip gold" href="#/courses">${esc(t("seeAll"))}</a>
    </div>
  </section>

  <section class="sect">
    <div class="sect-head">
      <h2 class="sect-title">${esc(t("home.picked"))}</h2>
      <a class="sect-link" href="#/courses">${esc(t("seeAll"))} ${svg("chevL")}</a>
    </div>
    <div class="hscroll">${picked.map(courseCard).join("")}</div>
  </section>

  <section class="sect">
    <div class="sect-head">
      <h2 class="sect-title">${esc(t("home.packages"))}</h2>
      <a class="sect-link" href="#/packages">${esc(t("seeAll"))} ${svg("chevL")}</a>
    </div>
    <a class="pkg-wide" href="#/packages">
      <span class="badge badge-gold">${esc(t("pk.popular"))}</span>
      <h3 style="margin-top:8px">${esc(pkg.name)}</h3>
      <div class="pkg-meta"><span>${esc(pkg.sub)}</span></div>
      <div class="pkg-foot">
        <div class="pkg-price">${pkg.price.toLocaleString("en-US")}<span>ج.م</span><s>${pkg.was.toLocaleString("en-US")}</s></div>
        <span class="btn btn-gold btn-sm">${esc(t("btn.details"))} ${svg("chevL")}</span>
      </div>
    </a>
  </section>

  <section class="sect">
    <div class="sect-head">
      <h2 class="sect-title">${esc(t("home.teachers"))}</h2>
      <a class="sect-link" href="#/teachers">${esc(t("seeAll"))} ${svg("chevL")}</a>
    </div>
    <div class="hscroll">
      ${DB.teachers.map(tc => `<a class="tcirc" href="#/teacher/${tc.id}">
        <span class="avatar">${esc(tc.initials)}</span><span>${esc(tc.name)}</span></a>`).join("")}
    </div>
  </section>

  <section class="sect">
    <div class="sect-head">
      <h2 class="sect-title">${esc(t("home.store"))}</h2>
      <a class="sect-link" href="#/store">${esc(t("seeAll"))} ${svg("chevL")}</a>
    </div>
    <div class="grid2">
      ${DB.products.slice(0, 2).map(p => `<article class="scard" data-href="#/store">
        ${artHTML(p, "art-16x10", { tag: false, bm: false })}
        <div class="sc-body"><h4>${esc(p.name)}</h4>
          <div class="sc-foot"><span class="sc-price">${p.price.toLocaleString("en-US")}<span> ج.م</span></span>
          <span class="btn btn-quiet">${esc(t("btn.buy"))}</span></div>
        </div></article>`).join("")}
    </div>
  </section>
  ${footHTML()}`;
}

function wire_screenHome() {}
