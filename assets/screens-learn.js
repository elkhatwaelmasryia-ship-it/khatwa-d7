/* الشاشات: الكورسات، صفحة الكورس */

function screenCourses(params) {
  const cat = params[0] || "all";
  const view = S.coursesView || "list";
  const list = DB.courses.filter(c => cat === "all" || c.cat === cat);
  return `
  <div class="page-head">
    <h1 class="page-title">${esc(t("hdr.courses"))}</h1>
    <p class="page-sub">${DB.courses.length} كورس · ${DB.categories.length - 1} أقسام · محاضرون معتمدون</p>
  </div>
  <div class="filters">
    ${DB.categories.map(c => `<a class="chip ${cat === c.id ? "on" : ""}" href="#/courses/${c.id}">${esc(c.name)}</a>`).join("")}
  </div>
  <div class="row between" style="margin:6px 0 12px">
    <span class="small muted">${list.length} نتيجة</span>
    <div class="seg" style="width:132px">
      <button class="${view === "grid" ? "on" : ""}" data-cview="grid">${svg("grid")}</button>
      <button class="${view === "list" ? "on" : ""}" data-cview="list">${svg("list")}</button>
    </div>
  </div>
  ${list.length === 0 ? `<div class="empty">${svg("filter")}<b>لا كورسات في القسم ده</b><span class="small">جرّب قسم تاني</span></div>`
    : view === "grid"
      ? `<div class="grid2">${list.map(c => `<article class="scard" data-href="#/course/${c.id}">
          ${artHTML(c, "art-16x10")}
          <div class="sc-body"><h4 style="font-size:13px">${esc(c.title)}</h4>
            <span class="tiny muted">${esc((teacherOf(c.teacherId) || {}).name || "")}</span>
            <div class="sc-foot">${priceHTML(c.price)}${ratingHTML(c)}</div>
          </div></article>`).join("")}</div>`
      : `<div class="clist">${list.map(c => `<article class="crow" data-href="#/course/${c.id}">
          ${artHTML(c, "art-16x10", { bm: false, tag: false })}
          <div class="crow-body">
            <h3>${esc(c.title)}</h3>
            <span class="tiny muted">${esc((teacherOf(c.teacherId) || {}).name || "")} · ${lessonCount(c)} ${esc(t("st.lesson"))}</span>
            <div class="crow-foot">${priceHTML(c.price)}${ratingHTML(c)}</div>
          </div></article>`).join("")}</div>`}
  ${footHTML()}`;
}
function wire_screenCourses() {
  $$("[data-cview]").forEach(b => on(b, "click", () => { S.coursesView = b.dataset.cview; save(); render(); }));
}

/* ---------------- course page ---------------- */
function screenCourse(params) {
  const c = courseOf(params[0]);
  if (!c) return `<div class="empty">${svg("book")}<b>الكورس غير موجود</b><a class="btn btn-quiet btn-sm" href="#/courses">${esc(t("hdr.courses"))}</a></div>`;
  const tc = teacherOf(c.teacherId);
  const enrolled = isEnrolled(c.id);
  const ls = allLessons(c);
  const done = S.progress[c.id] || 0;
  const openCh = 0;

  return `
  <section class="banner">
    <div class="art-ico">${svg(c.icon)}</div>
    <div class="banner-chips">
      <span class="chip">${esc((DB.categories.find(k => k.id === c.cat) || {}).name || "")}</span>
      <span class="chip">${esc(c.level)}</span>
      ${enrolled ? `<span class="chip" style="color:#B9E0C6;border-color:rgba(185,224,198,.4)">${svg("check")}${esc(t("st.enrolled"))}</span>` : ""}
    </div>
    <h1>${esc(c.title)}</h1>
    <div class="banner-meta">
      <span class="rating">${svg("star")}${c.rating} <span style="color:rgba(246,239,220,.55)">(${c.reviews})</span></span>
      <span>${svg("users")} ${c.students.toLocaleString("en-US")} ${esc(t("st.student"))}</span>
      <span>${svg("clock")} ${c.hours} ${esc(t("st.hours"))}</span>
      <span>${svg("book")} ${ls.length} ${esc(t("st.lesson"))}</span>
    </div>
  </section>

  <section class="sect">
    <div class="card teacher-row" data-href="#/teacher/${tc.id}">
      <span class="avatar">${esc(tc.initials)}</span>
      <div class="grow">
        <span class="tr-name">${esc(tc.name)} ${svg("shield")}</span>
        <span class="tr-sub">${esc(tc.title)} · ${tc.courses} ${esc(t("tc.courses"))}</span>
      </div>
      <span class="chip">${esc(t("btn.details"))}</span>
    </div>
  </section>

  <section class="sect" style="margin-top:14px">
    <div class="card price-card">
      <div class="price-row">
        <div>
          <span class="tiny muted">${esc(t("course.price"))}</span>
          <div class="price-main">${c.price === 0 ? esc(t("st.free")) : c.price.toLocaleString("en-US") + '<span>ج.م</span>'}
            ${c.was ? `<span style="text-decoration:line-through;opacity:.5;margin-inline-start:6px">${c.was.toLocaleString("en-US")}</span>` : ""}</div>
        </div>
        <span class="badge badge-gold">${esc(t("course.subNote"))}</span>
      </div>
      ${enrolled
        ? `<div class="enrolled-note">${svg("check")} ${esc(t("st.enrolled"))} — ${done}% مكتمل</div>
           <button class="btn btn-primary btn-block" data-href="#/lesson/${c.id}/${Math.min(S.lastLesson.cid === c.id ? S.lastLesson.i : 0, ls.length - 1)}">${esc(t("btn.start"))} ${svg("arrowL")}</button>`
        : `<button class="btn btn-primary btn-block" id="subscribe">${esc(t("btn.subscribe"))} · ${c.price === 0 ? esc(t("st.free")) : c.price.toLocaleString("en-US") + " ج.م"}</button>
           <p class="price-note center">الدفع غير مفعّل في النسخة التجريبية — أي اشتراك هنا تجريبي.</p>`}
    </div>
  </section>

  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">${esc(t("course.about"))}</h2></div>
    <div class="card card-pad"><p class="small" style="line-height:1.95">${esc(c.desc)}</p></div>
  </section>

  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">${esc(t("course.learn"))}</h2></div>
    <div class="card"><ul class="learn-list">${c.learn.map(l => `<li>${esc(l)}</li>`).join("")}</ul></div>
  </section>

  <section class="sect">
    <div class="sect-head">
      <h2 class="sect-title">${esc(t("course.content"))}</h2>
      <span class="small muted">${c.chapters.length} ${esc(t("course.chapter"))} · ${ls.length} ${esc(t("st.lesson"))}</span>
    </div>
    <div class="card">
      ${c.chapters.map((ch, ci) => {
        const chLessons = ls.filter(x => x.ch === ci);
        return `<div class="acc ${ci === openCh ? "open" : ""}" data-acc>
          <button class="acc-head">
            <span class="acc-idx">${String(ci + 1).padStart(2, "0")}</span>
            <span class="acc-t"><b>${esc(ch.t)}</b><span>${chLessons.length} ${esc(t("st.lesson"))}</span></span>
            ${enrolled || chLessons.every(x => x.free) ? `<span class="badge badge-green">${esc(t("st.open"))}</span>` : `<span class="badge badge-lock">${svg("lock")} ${esc(t("st.locked"))}</span>`}
            ${svg("chev", "chev")}
          </button>
          <div class="acc-body">
            ${chLessons.map(x => {
              const i = ls.findIndex(y => y.ch === x.ch && y.li === x.li);
              const locked = !enrolled && !x.free;
              return `<button class="lesson-row ${locked ? "locked" : ""}" data-lesson="${i}">
                <span class="pl">${locked ? svg("lock") : svg("play")}</span>
                <span class="lt">${esc(x.title)}</span>
                ${x.free && !enrolled ? `<span class="badge badge-gold">${esc(t("ls.preview"))}</span>` : ""}
                <span class="ld">${x.dur}:00</span>
              </button>`;
            }).join("")}
          </div>
        </div>`;
      }).join("")}
    </div>
  </section>

  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">${esc(t("course.reviews"))}</h2><span class="small muted">${c.reviews} تقييم</span></div>
    <div class="card">
      <div class="rating-summary">
        <div class="center"><div class="rating-big">${c.rating}</div>${starsHTML(c.rating)}<div class="tiny muted">${c.reviews} تقييم</div></div>
        <div class="rating-bars">
          ${[5, 4, 3, 2, 1].map(s => `<div class="rbar"><span>${s}</span><span class="bar"><i style="width:${s === 5 ? 82 : s === 4 ? 12 : 3}%"></i></span></div>`).join("")}
        </div>
      </div>
      <div class="hairline"></div>
      ${(c.reviewsList || []).map(r => `<div class="review">
        <div class="review-head"><span class="avatar avatar-sm">${esc(r.n.charAt(0))}</span><b>${esc(r.n)}</b>${starsHTML(r.s)}<span class="small">${esc(r.d)}</span></div>
        <p>${esc(r.t)}</p></div>`).join("")}
    </div>
  </section>
  ${footHTML()}`;
}

function wire_screenCourse(params) {
  const c = courseOf(params[0]);
  if (!c) return;
  const ls = allLessons(c);
  $$("[data-acc] .acc-head").forEach(h => on(h, "click", () => h.closest("[data-acc]").classList.toggle("open")));
  $$("[data-lesson]").forEach(b => on(b, "click", () => {
    const i = +b.dataset.lesson;
    const x = ls[i];
    if (!isEnrolled(c.id) && !x.free) { toast(t("toast.needSub")); return; }
    S.lastLesson = { cid: c.id, i };
    save();
    go(`#/lesson/${c.id}/${i}`);
  }));
  const sub = $("#subscribe");
  if (sub) on(sub, "click", () => openPaySheet(c, () => {
    if (!S.enrolled.includes(c.id)) S.enrolled.push(c.id);
    if (c.price > 0) S.wallet = Math.max(0, S.wallet - c.price);
    S.progress[c.id] = S.progress[c.id] || 0;
    save();
    toast(t("toast.enrolled"));
    closeSheet();
    render();
  }));
}

function openPaySheet(c, done) {
  const methods = [
    { k: "wallet", n: "محفظة الخطوة", d: "الرصيد: " + S.wallet + " ج.م", i: "wallet" },
    { k: "visa", n: "فيزا / ماستركارد", d: "بطاقة تنتهي بـ 4821", i: "chart" },
    { k: "fawry", n: "فوري", d: "كود دفع في أقرب منفذ", i: "store" },
    { k: "vodafone", n: "فودافون كاش", d: "0101 ••• 456", i: "phone" },
    { k: "instapay", n: "إنستاباي", d: "تحويل فوري", i: "arrowR" }
  ];
  openSheet(`<h3>${esc(t("btn.subscribe"))}</h3>
    <p class="sheet-sub">${esc(c.title)} · ${c.price === 0 ? esc(t("st.free")) : c.price.toLocaleString("en-US") + " ج.م"}</p>
    <div class="card" style="overflow:hidden">
      ${methods.map((m, i) => `<button class="list-row" data-pm="${m.k}" style="border-bottom:1px solid var(--line-2)">
        <span class="lr-ico">${svg(m.i)}</span>
        <span class="grow"><span class="lr-title" style="display:block">${esc(m.n)}</span><span class="lr-sub">${esc(m.d)}</span></span>
        <span class="pm-radio ${i === 0 ? "on" : ""}" data-pm-chip>${i === 0 ? svg("check") : ""}</span>
      </button>`).join("")}
    </div>
    <div class="kv" style="margin-top:12px"><span>الإجمالي</span><b>${c.price === 0 ? esc(t("st.free")) : c.price.toLocaleString("en-US") + " ج.م"}</b></div>
    <div class="kv"><span>رسوم إضافية</span><b>0 ج.م</b></div>
    <p class="tiny muted" style="margin:10px 0 12px">نسخة تجريبية — لن يتم خصم أي مبلغ، والاشتراك يفتح المحتوى للعرض فقط.</p>
    <button class="btn btn-primary btn-block" id="payConfirm">${esc(t("btn.confirm"))} · ${c.price === 0 ? esc(t("st.free")) : c.price.toLocaleString("en-US") + " ج.م"}</button>
    <button class="btn btn-ghost btn-block" data-close-sheet style="margin-top:6px">${esc(t("btn.close"))}</button>`,
    { onMount: (root) => {
      $$("[data-pm]", root).forEach(b => on(b, "click", () => {
        $$("[data-pm]", root).forEach(x => { x.querySelector("[data-pm-chip]").classList.remove("on"); x.querySelector("[data-pm-chip]").innerHTML = ""; });
        b.querySelector("[data-pm-chip]").classList.add("on");
        b.querySelector("[data-pm-chip]").innerHTML = svg("check");
      }));
      on($("#payConfirm", root), "click", done);
    } });
}

/* ---------------- lesson player ---------------- */
let LTAB = "attachments";
let PLAYING = false;

function screenLesson(params) {
  const c = courseOf(params[0]) || DB.courses[0];
  const ls = allLessons(c);
  const i = Math.max(0, Math.min(ls.length - 1, +(params[1] || 0)));
  const l = ls[i];
  const next = ls[i + 1];
  const notes = (S.notes[c.id] || []);
  const myRate = S.ratings[c.id] || 0;
  const tabs = [
    { k: "attachments", n: "ls.attachments", i: "file" },
    { k: "quiz", n: "ls.quiz", i: "quiz" },
    { k: "notes", n: "ls.notes", i: "note" },
    { k: "rate", n: "ls.rate", i: "star" },
    { k: "support", n: "ls.support", i: "headset" }
  ];
  const body = {
    attachments: `<div class="card card-flush">
        ${[["ملخص الدرس", "PDF · 2.4 ميجا", "file"], ["شرائح العرض", "PDF · 5.1 ميجا", "file"], ["ورقة تمارين", "DOCX · 320 كيلو", "note"]]
          .map(f => `<button class="attach" data-soon><span class="at-ico">${svg(f[2])}</span>
            <span class="at-t"><b>${esc(f[0])}</b><span class="ltr">${esc(f[1])}</span></span>${svg("download")}</button>`).join("")}
      </div>`,
    quiz: `<div class="card card-pad">
        <div class="row between"><div><b style="font-family:var(--ff-d);font-size:16px">${esc(DB.quiz.title)}</b>
          <p class="tiny muted">${DB.quiz.questions.length} أسئلة · 10 دقايق · محاولات غير محدودة</p></div>${svg("quiz")}</div>
        <button class="btn btn-primary btn-block" style="margin-top:12px" data-href="#/quiz/${c.id}">${esc(t("quiz.start"))}</button>
      </div>`,
    notes: `<div class="card card-pad">
        <textarea class="input" id="noteText" placeholder="اكتب ملاحظتك عن الدرس…"></textarea>
        <button class="btn btn-quiet btn-block btn-sm" style="margin-top:8px" id="saveNote">${svg("note")} ${esc(t("ls.saveNote"))}</button>
      </div>
      <div class="notes-saved" id="notesList">${notes.length ? notes.map(n => `<div class="note-item">${esc(n.t)}<span class="tiny">${esc(n.d)}</span></div>`).join("") : `<p class="small muted center">${esc(t("ls.notesEmpty"))}</p>`}</div>`,
    rate: `<div class="card rate-box">
        <b style="font-family:var(--ff-d);font-size:16px">${esc(t("ls.rateTitle"))}</b>
        <p class="tiny muted">${esc(t("ls.rateSub"))}</p>
        <div class="stars lg" id="rateStars">${[1, 2, 3, 4, 5].map(n => `<button data-rate="${n}" class="${n <= myRate ? "" : "off"}">${svg("star")}</button>`).join("")}</div>
        <button class="btn btn-primary btn-sm" id="sendRate">${esc(t("btn.send"))}</button>
      </div>`,
    support: `<div class="card card-flush">
        <a class="list-row" href="tel:${DB.meta.support.replace(/\s/g, "")}"><span class="lr-ico">${svg("phone")}</span><span class="grow"><span class="lr-title">${esc(t("sup.call"))}</span><span class="lr-sub ltr">${esc(DB.meta.support)}</span></span>${svg("chevL")}</a>
        <a class="list-row" href="https://wa.me/${DB.meta.supportWa}" target="_blank" rel="noopener"><span class="lr-ico">${svg("whatsapp")}</span><span class="grow"><span class="lr-title">${esc(t("sup.wa"))}</span><span class="lr-sub">رد خلال ساعات العمل</span></span>${svg("chevL")}</a>
        <a class="list-row" href="#/support"><span class="lr-ico">${svg("headset")}</span><span class="grow"><span class="lr-title">${esc(t("sup.title"))}</span><span class="lr-sub">الأسئلة الشائعة والمساعدة</span></span>${svg("chevL")}</a>
      </div>`
  }[LTAB];

  return `
  <div class="player ${PLAYING ? "playing" : ""}" id="player">
    <span class="player-note"><span class="badge">فيديو تجريبي</span></span>
    <button class="play-big" id="playBtn" aria-label="تشغيل">${svg("play")}</button>
    <div class="player-bar"><span class="bar"><i id="pbar" style="width:${PLAYING ? 34 : 0}%"></i></span><span id="ptime">0:00 / ${l.dur}:00</span></div>
  </div>

  <div class="lesson-head">
    <h1>${esc(l.title)}</h1>
    <div class="lesson-meta">
      <span>${svg("book")} ${esc(c.title)}</span>
      <span>${svg("clock")} ${l.dur} دقيقة</span>
      ${l.free ? `<span class="badge badge-gold">${esc(t("ls.preview"))}</span>` : ""}
    </div>
  </div>

  <div class="ltabs">
    ${tabs.map(x => `<button class="${LTAB === x.k ? "on" : ""}" data-ltab="${x.k}">${svg(x.i)}${esc(t(x.n))}</button>`).join("")}
  </div>
  <div class="ltab-body">${body}</div>

  <section class="sect">
    ${next
      ? `<div class="card next-lesson" data-href="#/lesson/${c.id}/${i + 1}">
          <span class="nl-ico">${svg("arrowL")}</span>
          <span class="nl-t"><b>${esc(next.title)}</b><span>${esc(t("ls.nextLesson"))} · ${next.dur} دقيقة</span></span>
          ${svg("chevL")}</div>`
      : `<div class="card card-pad center"><p class="small muted">${esc(t("ls.noNext"))}</p></div>`}
  </section>
  <div class="row" style="gap:8px;margin-top:12px">
    <a class="btn btn-quiet grow" href="#/course/${c.id}">${esc(t("btn.back"))}</a>
    <a class="btn btn-gold grow" href="#/quiz/${c.id}">${svg("quiz")} ${esc(t("ls.quiz"))}</a>
  </div>
  ${footHTML()}`;
}

function wire_screenLesson(params) {
  const c = courseOf(params[0]) || DB.courses[0];
  const i = +(params[1] || 0);
  const ls = allLessons(c);
  on($("#playBtn"), "click", () => {
    PLAYING = true;
    const p = $("#player");
    p.classList.add("playing");
    const bar = $("#pbar");
    let v = 0;
    const timer = setInterval(() => {
      v += 4;
      if (bar) bar.style.width = Math.min(100, v) + "%";
      if (v >= 100) { clearInterval(timer); PLAYING = false; }
    }, 220);
    S.lastLesson = { cid: c.id, i };
    S.progress[c.id] = Math.max(S.progress[c.id] || 0, Math.min(100, (S.progress[c.id] || 0) + 6));
    save();
    toast("فيديو تجريبي — التشغيل محاكاة فقط");
  });
  $$("[data-ltab]").forEach(b => on(b, "click", () => { LTAB = b.dataset.ltab; render(); }));
  const saveBtn = $("#saveNote");
  if (saveBtn) on(saveBtn, "click", () => {
    const ta = $("#noteText");
    const v = (ta.value || "").trim();
    if (!v) { toast("اكتب الملاحظة الأول"); return; }
    S.notes[c.id] = S.notes[c.id] || [];
    S.notes[c.id].unshift({ t: v, d: "الآن · " + ls[i].title });
    save();
    toast(t("toast.savedNote"));
    render();
  });
  $$("[data-rate]").forEach(b => on(b, "click", () => {
    $$("[data-rate]").forEach(x => x.classList.add("off"));
    const n = +b.dataset.rate;
    $$("[data-rate]").forEach(x => { if (+x.dataset.rate <= n) x.classList.remove("off"); });
    S.ratings[c.id] = n;
  }));
  const sendRate = $("#sendRate");
  if (sendRate) on(sendRate, "click", () => { save(); toast(t("toast.rated")); });
}

/* ---------------- quiz ---------------- */
let QZ = null;
function screenQuiz(params) {
  const c = courseOf(params[0]) || DB.courses[0];
  if (!QZ || QZ.cid !== c.id) QZ = { cid: c.id, i: 0, answers: {}, done: false, started: false };
  const qs = DB.quiz.questions;
  const prevScore = S.quizScores[c.id];

  if (!QZ.started) {
    return `<div class="page-head"><h1 class="page-title">${esc(t("quiz.performance"))}</h1>
      <p class="page-sub">${esc(c.title)}</p></div>
      <div class="card card-pad" style="display:grid;gap:14px;justify-items:center;text-align:center">
        <div class="ring" style="--p:${prevScore != null ? Math.round((prevScore / qs.length) * 100) : 0};width:88px;height:88px"><b>${prevScore != null ? Math.round((prevScore / qs.length) * 100) + "%" : "—"}</b></div>
        <div><b style="font-family:var(--ff-d);font-size:17px">${esc(DB.quiz.title)}</b>
          <p class="small muted">${qs.length} أسئلة · 10 دقايق · محاولات غير محدودة</p></div>
        <div class="result-stats" style="width:100%">
          <div><b>${qs.length}</b><span>أسئلة</span></div>
          <div><b>${prevScore != null ? prevScore : "—"}</b><span>آخر نتيجة</span></div>
          <div><b>${S.points}</b><span>نقاط</span></div>
        </div>
        <button class="btn btn-primary btn-block" id="qStart">${esc(t("quiz.start"))}</button>
      </div>
      <div class="row" style="margin-top:12px"><a class="btn btn-quiet btn-block" href="#/lesson/${c.id}/0">${esc(t("quiz.backLesson"))}</a></div>
      ${footHTML()}`;
  }

  if (QZ.done) {
    const score = qs.reduce((n, q, idx) => n + (QZ.answers[idx] === q.a ? 1 : 0), 0);
    const pct = Math.round((score / qs.length) * 100);
    const msg = pct >= 80 ? t("quiz.excellent") : pct >= 50 ? t("quiz.good") : t("quiz.weak");
    return `<div class="card result">
        <span class="eyebrow">${esc(t("quiz.result"))}</span>
        <div class="score">${score}<span>/${qs.length}</span></div>
        ${starsHTML(pct / 20)}
        <h2>${pct}%</h2>
        <p>${esc(msg)}</p>
        <div class="result-stats">
          <div><b>${score}</b><span>${esc(t("quiz.correct"))}</span></div>
          <div><b>${qs.length - score}</b><span>${esc(t("quiz.wrong"))}</span></div>
          <div><b>+${score * 2}</b><span>نقاط</span></div>
        </div>
        <div class="row" style="width:100%;gap:8px;margin-top:6px">
          <button class="btn btn-quiet grow" id="qRetry">${esc(t("btn.retry"))}</button>
          <a class="btn btn-primary grow" href="#/lesson/${c.id}/0">${esc(t("quiz.backLesson"))}</a>
        </div>
      </div>
      <section class="sect">
        <div class="sect-head"><h2 class="sect-title">${esc(t("quiz.review"))}</h2></div>
        <div class="card">
          ${qs.map((q, idx) => {
            const ok = QZ.answers[idx] === q.a;
            return `<div class="review-q">
              <div class="rq-top" style="color:${ok ? "var(--ok)" : "var(--danger)"}">${svg(ok ? "check" : "x")}<b style="color:var(--ink)">${idx + 1}. ${esc(q.q)}</b></div>
              <div class="rq-ans">إجابتك: ${esc(q.opts[QZ.answers[idx]] || "—")} · الصحيح: ${esc(q.opts[q.a])}</div>
              <div class="rq-exp">${esc(q.exp)}</div>
            </div>`;
          }).join("")}
        </div>
      </section>
      ${footHTML()}`;
  }

  const q = qs[QZ.i];
  const chosen = QZ.answers[QZ.i];
  return `<div class="qhead">
      <div class="qprogress"><span class="bar"><i style="width:${((QZ.i + 1) / qs.length) * 100}%"></i></span>
        <b>${QZ.i + 1} ${esc(t("quiz.of"))} ${qs.length}</b></div>
    </div>
    <div class="card qcard">
      <p class="qtext">${esc(q.q)}</p>
      <div class="opts">
        ${q.opts.map((o, k) => `<button class="opt ${chosen === k ? "on" : ""}" data-opt="${k}">
          <span class="k">${["أ", "ب", "ج", "د"][k]}</span><span>${esc(o)}</span></button>`).join("")}
      </div>
    </div>
    <div class="row" style="margin-top:12px;gap:8px">
      <button class="btn btn-quiet" ${QZ.i === 0 ? "disabled" : ""} id="qPrev">${svg("chevL")} ${esc(t("btn.prev"))}</button>
      <button class="btn btn-primary grow" id="qNext">${QZ.i === qs.length - 1 ? esc("إنهاء الكويز") : esc(t("btn.next"))}</button>
    </div>
    ${footHTML()}`;
}

function wire_screenQuiz(params) {
  const c = courseOf(params[0]) || DB.courses[0];
  const qs = DB.quiz.questions;
  const start = $("#qStart");
  if (start) on(start, "click", () => { QZ = { cid: c.id, i: 0, answers: {}, done: false, started: true }; render(); });
  $$("[data-opt]").forEach(b => on(b, "click", () => {
    QZ.answers[QZ.i] = +b.dataset.opt;
    $$("[data-opt]").forEach(x => x.classList.toggle("on", x === b));
  }));
  const next = $("#qNext");
  if (next) on(next, "click", () => {
    if (QZ.answers[QZ.i] == null) { toast("اختر إجابة الأول"); return; }
    if (QZ.i === qs.length - 1) {
      QZ.done = true;
      const score = qs.reduce((n, q, idx) => n + (QZ.answers[idx] === q.a ? 1 : 0), 0);
      S.quizScores[c.id] = score;
      S.points += score * 2;
      save();
    } else QZ.i++;
    render();
  });
  const prev = $("#qPrev");
  if (prev) on(prev, "click", () => { if (QZ.i > 0) { QZ.i--; render(); } });
  const retry = $("#qRetry");
  if (retry) on(retry, "click", () => { QZ = { cid: c.id, i: 0, answers: {}, done: false, started: true }; render(); });
}

/* ---------------- teachers ---------------- */
function screenTeachers() {
  const v = S.teachersView || "grid";
  return `<div class="page-head"><h1 class="page-title">${esc(t("hdr.teachers"))}</h1>
    <p class="page-sub">${DB.teachers.length} محاضر · ${DB.courses.length} كورس</p></div>
  <div class="row between" style="margin-bottom:12px">
    <span class="small muted">${DB.teachers.reduce((n, x) => n + x.students, 0).toLocaleString("en-US")} طالب مسجل</span>
    <div class="seg" style="width:150px">
      <button class="${v === "grid" ? "on" : ""}" data-tview="grid">${svg("grid")} ${esc(t("tc.grid"))}</button>
      <button class="${v === "list" ? "on" : ""}" data-tview="list">${svg("list")} ${esc(t("tc.list"))}</button>
    </div>
  </div>
  ${v === "grid"
    ? `<div class="tgrid">${DB.teachers.map(tc => `<a class="tcard" href="#/teacher/${tc.id}">
        <span class="avatar">${esc(tc.initials)}</span>
        <b>${esc(tc.name)}</b><span>${esc(tc.title)}</span>
        <div class="tstats"><span><b>${tc.courses}</b> ${esc(t("tc.courses"))}</span><span><b>${tc.rating}</b> ★</span></div>
      </a>`).join("")}</div>`
    : `<div class="tlist">${DB.teachers.map(tc => `<a class="trow" href="#/teacher/${tc.id}">
        <span class="avatar">${esc(tc.initials)}</span>
        <span class="grow"><b>${esc(tc.name)} ${svg("shield")}</b><span>${esc(tc.title)} · ${tc.courses} ${esc(t("tc.courses"))}</span></span>
        <span class="tnum"><b>${tc.rating}</b><span>★ ${tc.students.toLocaleString("en-US")}</span></span>
      </a>`).join("")}</div>`}
  ${footHTML()}`;
}
function wire_screenTeachers() {
  $$("[data-tview]").forEach(b => on(b, "click", () => { S.teachersView = b.dataset.tview; save(); render(); }));
}

function screenTeacher(params) {
  const tc = teacherOf(params[0]);
  if (!tc) return `<div class="empty">${svg("users")}<b>المحاضر غير موجود</b></div>`;
  const cs = DB.courses.filter(c => c.teacherId === tc.id);
  return `<div class="profile-head">
      <span class="avatar avatar-lg">${esc(tc.initials)}</span>
      <h1>${esc(tc.name)} ${svg("shield")}</h1>
      <span class="ph-sub">${esc(tc.title)} · ${esc(tc.tag)}</span>
      <div class="pstats">
        <div><b>${tc.courses}</b><span>${esc(t("tc.courses"))}</span></div>
        <div><b>${tc.students.toLocaleString("en-US")}</b><span>${esc(t("tc.students"))}</span></div>
        <div><b>${tc.rating}</b><span>${esc(t("tc.rating"))}</span></div>
      </div>
    </div>
    <div class="card"><p class="bio">${esc(tc.bio)}</p></div>
    <section class="sect">
      <div class="sect-head"><h2 class="sect-title">كورسات المحاضر</h2><span class="small muted">${cs.length}</span></div>
      <div class="clist">
        ${cs.length ? cs.map(c => `<article class="crow" data-href="#/course/${c.id}">
          ${artHTML(c, "art-16x10", { bm: false, tag: false })}
          <div class="crow-body"><h3>${esc(c.title)}</h3>
            <span class="tiny muted">${esc(c.level)} · ${lessonCount(c)} ${esc(t("st.lesson"))}</span>
            <div class="crow-foot">${priceHTML(c.price)}${ratingHTML(c)}</div>
          </div></article>`).join("") : `<div class="empty">${svg("book")}<b>لا كورسات منشورة</b></div>`}
      </div>
    </section>
    ${footHTML()}`;
}
function wire_screenTeacher() {}

/* ---------------- packages ---------------- */
function screenPackages() {
  return `<div class="page-head"><h1 class="page-title">${esc(t("hdr.packages"))}</h1>
    <p class="page-sub">باقات مجمّعة بخصم عن شراء الكورسات منفصلة</p></div>
  <div class="pkgs">
    ${DB.packages.map(p => `<article class="pkg ${p.hot ? "hot" : ""}">
      ${p.hot ? `<span class="pkg-ribbon">${esc(t("pk.popular"))}</span>` : ""}
      <h3>${esc(p.name)}</h3>
      <p class="pkg-sub">${esc(p.sub)}</p>
      <div class="pkg-price">${p.price.toLocaleString("en-US")}<span>ج.م</span>
        <s style="font-size:12px;opacity:.55;margin-inline-start:6px">${p.was.toLocaleString("en-US")}</s></div>
      <ul class="pkg-feats">${p.feats.map(f => `<li>${svg("check")}${esc(f)}</li>`).join("")}</ul>
      <button class="btn btn-gold btn-block" data-pkg="${p.id}">${esc(t("pk.subscribe"))}</button>
      <p class="pkg-note">توفير ${(p.was - p.price).toLocaleString("en-US")} ج.م · إلغاء متاح خلال 7 أيام</p>
    </article>`).join("")}
  </div>
  <section class="sect">
    <div class="sect-head"><h2 class="sect-title">عروض سارية</h2></div>
    <div class="card card-flush">
      <div class="list-row"><span class="lr-ico">${svg("sparkle")}</span>
        <span class="grow"><span class="lr-title">خصم 20٪ على باقة التمريض</span>
        <span class="lr-sub">ينتهي 31 ديسمبر · كود KHOTWA20</span></span>
        <span class="badge badge-gold">عرض</span></div>
      <div class="list-row"><span class="lr-ico">${svg("award")}</span>
        <span class="grow"><span class="lr-title">نقاط مضاعفة</span>
        <span class="lr-sub">على كل درس تخلصه قبل نهاية الشهر</span></span>
        <span class="badge badge-green">نقاط</span></div>
    </div>
  </section>
  ${footHTML()}`;
}
function wire_screenPackages() {
  $$("[data-pkg]").forEach(b => on(b, "click", () => {
    const p = DB.packages.find(x => x.id === b.dataset.pkg);
    openSheet(`<h3>${esc(p.name)}</h3><p class="sheet-sub">${esc(p.sub)}</p>
      <div class="kv"><span>سعر الباقة</span><b>${p.price.toLocaleString("en-US")} ج.م</b></div>
      <div class="kv"><span>بدل ${p.was.toLocaleString("en-US")} ج.م</span><b class="gold">توفير ${(p.was - p.price).toLocaleString("en-US")} ج.م</b></div>
      <p class="tiny muted" style="margin:10px 0 12px">نسخة تجريبية — الدفع غير مفعّل. اختيار الباقة هنا لا يخصم أي مبلغ.</p>
      <button class="btn btn-primary btn-block" id="pkgOk">${esc(t("btn.confirm"))}</button>
      <button class="btn btn-ghost btn-block" data-close-sheet style="margin-top:6px">${esc(t("btn.close"))}</button>`,
      { onMount: (root) => on($("#pkgOk", root), "click", () => { closeSheet(); toast(t("toast.enrolled")); }) });
  }));
}

/* ---------------- store ---------------- */
let STORE_CAT = "all";
function screenStore() {
  const cats = ["all", ...new Set(DB.products.map(p => p.cat))];
  const list = DB.products.filter(p => STORE_CAT === "all" || p.cat === STORE_CAT);
  return `<div class="page-head"><h1 class="page-title">${esc(t("hdr.store"))}</h1>
    <p class="page-sub">كتب ومذكرات وملابس وأدوات — استلام من الأكاديمية أو توصيل</p></div>
  <div class="filters">
    ${cats.map(c => `<button class="chip ${STORE_CAT === c ? "on" : ""}" data-scat="${c}">${esc(c === "all" ? "الكل" : c)}</button>`).join("")}
  </div>
  <div class="store-grid">
    ${list.map(p => `<article class="prod" data-prod="${p.id}">
      ${artHTML(p, "art-16x10", { tag: false, bm: false })}
      <div class="prod-body">
        <span class="prod-cat">${esc(p.cat)}</span>
        <h3>${esc(p.name)}</h3>
        <div class="prod-foot"><span class="prod-price">${p.price.toLocaleString("en-US")}<span> ج.م</span></span>
          <span class="btn btn-quiet" data-buy="${p.id}">${esc(t("btn.buy"))}</span></div>
      </div></article>`).join("")}
  </div>
  <div class="divider"><i></i></div>
  <div class="card card-pad center"><p class="small muted">الاستلام من استقبال الأكاديمية بالزقازيق — السبت للخميس 9ص إلى 4م.</p></div>
  ${footHTML()}`;
}
function wire_screenStore() {
  $$("[data-scat]").forEach(b => on(b, "click", () => { STORE_CAT = b.dataset.scat; render(); }));
  const openProd = (id) => {
    const p = DB.products.find(x => x.id === id);
    openSheet(`<div class="sheet-prod">
      ${artHTML(p, "art-16x10", { tag: false, bm: false })}
      <div><span class="prod-cat">${esc(p.cat)}</span><h3 style="margin-top:4px">${esc(p.name)}</h3>
        <p class="small muted" style="margin-top:6px">${esc(p.desc)}</p></div>
      <div class="kv"><span>السعر</span><b>${p.price.toLocaleString("en-US")} ج.م</b></div>
      <div class="kv"><span>التوفر</span><b style="color:var(--ok)">متاح</b></div>
      <p class="tiny muted">نسخة تجريبية — لا يوجد دفع أو شحن فعلي.</p>
      <button class="btn btn-primary btn-block" id="prodOk">${esc(t("btn.buy"))} · ${p.price.toLocaleString("en-US")} ج.م</button>
      <button class="btn btn-ghost btn-block" data-close-sheet>${esc(t("btn.close"))}</button>
    </div>`, { onMount: (root) => on($("#prodOk", root), "click", () => { closeSheet(); toast("تم تسجيل الطلب (تجريبي)"); }) });
  };
  $$("[data-prod]").forEach(el => on(el, "click", (e) => { e.stopPropagation(); openProd(el.dataset.prod); }));
  $$("[data-buy]").forEach(el => on(el, "click", (e) => { e.stopPropagation(); openProd(el.dataset.buy); }));
}
