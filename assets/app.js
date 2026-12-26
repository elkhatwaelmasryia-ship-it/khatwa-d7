/* ============================================================
   Core: state, icons, helpers, router, chrome
   ============================================================ */
const KEY = "khatwa_d7_v1";
const DEF = {
  auth: false,
  user: { name: DB.user.name, phone: DB.user.phone, role: "student", stage: DB.user.stage },
  enrolled: ["c4"],
  saved: ["c3"],
  readNotifs: [],
  wallet: 640,
  points: 275,
  progress: { c4: 38, c1: 12 },
  lastLesson: { cid: "c4", i: 1 },
  notes: {},
  ratings: {},
  quizScores: {},
  settings: { accent: "green", dark: false, lang: "ar", font: "md", notifs: true, autoplay: true },
  teachersView: "grid",
  lastRoute: "#/home"
};
let S = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEF);
    const p = JSON.parse(raw);
    const s = structuredClone(DEF);
    Object.assign(s, p);
    s.settings = Object.assign({}, DEF.settings, p.settings || {});
    return s;
  } catch (e) { return structuredClone(DEF); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- tiny dom helpers ---------- */
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const on = (node, ev, fn, opts) => node && node.addEventListener(ev, fn, opts);

/* ---------- icon set (thin line, luxury) ---------- */
const ICONS = {
  home: '<path d="M3.5 10.4 12 3.6l8.5 6.8V20a.9.9 0 0 1-.9.9h-4.4v-6.2H8.8v6.2H4.4a.9.9 0 0 1-.9-.9z"/>',
  book: '<path d="M4 4.8h5.2A2.8 2.8 0 0 1 12 7.6v11.6a2.4 2.4 0 0 0-2.4-2.4H4z"/><path d="M20 4.8h-5.2A2.8 2.8 0 0 0 12 7.6v11.6a2.4 2.4 0 0 1 2.4-2.4H20z"/>',
  store: '<path d="M4 9.5h16V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M3 9.5 5 4h14l2 5.5"/><path d="M9 21v-6h6v6"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20.4c.6-3.6 3.5-5.6 7.2-5.6s6.6 2 7.2 5.6"/>',
  search: '<circle cx="11" cy="11" r="6.4"/><path d="m16 16 4 4"/>',
  bell: '<path d="M6.4 9.6a5.6 5.6 0 0 1 11.2 0c0 4 1.4 5.4 1.4 5.4H5s1.4-1.4 1.4-5.4z"/><path d="M10 18.6a2 2 0 0 0 4 0"/>',
  play: '<path d="M8 5.4v13.2L19 12z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.4 10.5V8a3.6 3.6 0 0 1 7.2 0v2.5"/>',
  unlock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.4 10.5V8a3.6 3.6 0 0 1 7-1.4"/>',
  star: '<path d="m12 3.8 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 17l-5.2 2.8 1-5.8L3.6 9.9l5.8-.8z"/>',
  bookmark: '<path d="M6.4 4h11.2v16.4L12 16.4l-5.6 4z"/>',
  wallet: '<path d="M4 7.5h13.5A2.5 2.5 0 0 1 20 10v7a2.5 2.5 0 0 1-2.5 2.5H6A2 2 0 0 1 4 17.5z"/><path d="M4 7.5A2 2 0 0 1 6 5.5h9"/><circle cx="16.4" cy="13.4" r="1.1"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.4-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.4l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z"/>',
  chev: '<path d="m6 9.5 6 6 6-6"/>',
  chevL: '<path d="m14.5 6-6 6 6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrowL: '<path d="M19 12H5m0 0 6-6m-6 6 6 6"/>',
  arrowR: '<path d="M5 12h14m0 0-6-6m6 6-6 6"/>',
  download: '<path d="M12 4v10m0 0 4-4m-4 4-4-4"/><path d="M5 18.5h14"/>',
  file: '<path d="M7 3.5h6.5L19 9v11.5H7z"/><path d="M13.5 3.5V9H19"/>',
  quiz: '<circle cx="12" cy="12" r="8.4"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.7.4-1.2.9-1.2 1.7v.3"/><circle cx="12" cy="17" r=".7" fill="currentColor" stroke="none"/>',
  note: '<path d="M5 4.5h14v15H5z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
  headset: '<path d="M4.6 14v-2a7.4 7.4 0 0 1 14.8 0v2"/><rect x="3.4" y="13.4" width="3.4" height="5.6" rx="1.6"/><rect x="17.2" y="13.4" width="3.4" height="5.6" rx="1.6"/><path d="M19 19v.6a2.4 2.4 0 0 1-2.4 2.4H13"/>',
  chart: '<path d="M4 20V9m5 11V4m5 16v-7m5 7V7"/>',
  users: '<circle cx="9" cy="8.4" r="3.2"/><path d="M3.4 19.6c.5-3.2 2.9-5 5.6-5s5.1 1.8 5.6 5"/><path d="M15.4 5.6a3.2 3.2 0 0 1 0 6.2"/><path d="M17 14.8c2 .5 3.4 2.2 3.8 4.8"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
  list: '<path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><circle cx="4.6" cy="6.5" r=".9" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="4.6" cy="17.5" r=".9" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
  logout: '<path d="M14 7V5.4A1.4 1.4 0 0 0 12.6 4H6.4A1.4 1.4 0 0 0 5 5.4v13.2A1.4 1.4 0 0 0 6.4 20h6.2a1.4 1.4 0 0 0 1.4-1.4V17"/><path d="M10 12h10m0 0-3.2-3.2M20 12l-3.2 3.2"/>',
  shield: '<path d="M12 3.6 5 6.4v5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9v-5z"/><path d="m9 12 2.2 2.2L15.4 10"/>',
  sparkle: '<path d="M12 3.6 13.8 9l5.4 1.8-5.4 1.8L12 18l-1.8-5.4L4.8 10.8 10.2 9z"/><path d="M18.6 16.4 19.4 18l1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8z"/>',
  edit: '<path d="M4.6 19.4h4l10-10a2.1 2.1 0 0 0-3-3l-10 10z"/><path d="M14.4 7.4l2.2 2.2"/>',
  pulse: '<path d="M3.4 12.4h3.2l2-4.8 3.2 9.6 2.4-6 1.6 1.2h4.8"/>',
  syringe: '<path d="m15.4 4.6 4 4M17.4 6.6 8.6 15.4l-1.4 3.4 3.4-1.4 8.8-8.8"/><path d="m6.4 17.6 2 2M9.6 12.4l2 2M12.4 9.6l2 2"/>',
  atom: '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="8.4" ry="3.6"/><ellipse cx="12" cy="12" rx="8.4" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="8.4" ry="3.6" transform="rotate(120 12 12)"/>',
  flask: '<path d="M9.4 3.6h5.2v4.6l4 9.6a1.8 1.8 0 0 1-1.6 2.6H7a1.8 1.8 0 0 1-1.6-2.6l4-9.6z"/><path d="M7.6 14.6h8.8"/>',
  code: '<path d="m9 7.6-4.4 4.4L9 16.4M15 7.6l4.4 4.4L15 16.4"/>',
  globe: '<circle cx="12" cy="12" r="8.4"/><path d="M3.8 12h16.4M12 3.6c2.2 2.4 3.4 5.4 3.4 8.4s-1.2 6-3.4 8.4c-2.2-2.4-3.4-5.4-3.4-8.4S9.8 6 12 3.6z"/>',
  briefcase: '<rect x="3.6" y="7.4" width="16.8" height="12" rx="2"/><path d="M9 7.4V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6v1.8M3.6 12.4h16.8"/>',
  shirt: '<path d="M8.4 4 4 6.4l1.6 3.4 2-.8V20h8.8V9l2 .8L20 6.4 15.6 4 12 6z"/>',
  bag: '<path d="M4.6 8.4h14.8V20H4.6z"/><path d="M8.6 8.4V6.6a3.4 3.4 0 0 1 6.8 0v1.8"/>',
  layers: '<path d="m12 3.6 8.4 4.4L12 12.4 3.6 8z"/><path d="m3.6 12.4 8.4 4.4 8.4-4.4M3.6 16.4l8.4 4.4 8.4-4.4"/>',
  trash: '<path d="M4.6 7h14.8M9 7V4.8h6V7M6.6 7l.8 12.2h9.2L17.4 7"/>',
  calendar: '<rect x="4" y="5.6" width="16" height="14.8" rx="2"/><path d="M8 3.6v3.6M16 3.6v3.6M4 10.4h16"/>',
  award: '<circle cx="12" cy="9" r="5.4"/><path d="m8.4 13.6-1.4 7 5-2.6 5 2.6-1.4-7"/>',
  filter: '<path d="M4 6.4h16l-6.2 7v6.2l-3.6-2v-4.2z"/>',
  mail: '<rect x="3.6" y="5.6" width="16.8" height="12.8" rx="2"/><path d="m4.4 7 7.6 5.6L19.6 7"/>',
  phone: '<path d="M7 3.8h2.6l1.6 4-2 1.4a11 11 0 0 0 5.6 5.6l1.4-2 4 1.6V17c0 1.6-1.4 2.8-3 2.6C9.4 18.8 5.2 14.6 4.4 6.8 4.2 5.2 5.4 3.8 7 3.8z"/>',
  whatsapp: '<path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/><path d="M9 9.4c0 3 2.6 5.6 5.6 5.6.6 0 1.1-.5 1.1-1.1l-1.4-.7-1 1a5.4 5.4 0 0 1-2.5-2.5l1-1-.7-1.4c-.6 0-1.1.5-1.1 1.1z"/>',
  google: '<path d="M20.4 12.2c0-.6-.1-1.2-.2-1.8H12v3.4h4.7a4 4 0 0 1-1.7 2.6v2.2h2.8c1.6-1.5 2.6-3.7 2.6-6.4z"/><path d="M12 21c2.3 0 4.2-.8 5.6-2.1l-2.8-2.2c-.8.5-1.7.8-2.8.8-2.2 0-4-1.5-4.7-3.5H4.4v2.3A9 9 0 0 0 12 21z"/><path d="M7.3 14a5.4 5.4 0 0 1 0-3.4V8.3H4.4a9 9 0 0 0 0 8z"/><path d="M12 6.6c1.2 0 2.3.4 3.2 1.2l2.4-2.4A9 9 0 0 0 4.4 8.3l2.9 2.3c.7-2 2.5-3.5 4.7-3.5z"/>',
  apple: '<path d="M15.6 12.2c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.7-3.1.7-.6 0-1.6-.7-2.7-.7-1.4 0-2.7.8-3.4 2-1.4 2.5-.4 6.2 1 8.2.7 1 1.5 2.1 2.6 2 1-.1 1.4-.7 2.7-.7s1.6.7 2.7.6c1.1 0 1.8-1 2.5-2 .8-1.2 1.1-2.3 1.1-2.4 0 0-2.2-.9-2.2-3z"/><path d="M13.7 6.1c.6-.7 1-1.7.9-2.7-.9.1-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2z"/>',
  google2: '<path d="M20.4 12.2c0-.6-.1-1.2-.2-1.8H12v3.4h4.7a4 4 0 0 1-1.7 2.6v2.2h2.8c1.6-1.5 2.6-3.7 2.6-6.4z"/>'
};
function svg(name, cls) {
  const p = ICONS[name] || ICONS.book;
  const solid = name === "google" || name === "apple" || name === "google2";
  return `<svg class="${cls || ""}" viewBox="0 0 24 24" fill="${solid ? "currentColor" : "none"}" stroke="${solid ? "none" : "currentColor"}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}

/* ---------- theme ---------- */
function applyTheme() {
  const st = S.settings;
  const root = document.documentElement;
  root.dataset.theme = st.dark ? "dark" : "light";
  root.dataset.accent = st.accent || "green";
  root.lang = st.lang === "en" ? "en" : "ar";
  root.dir = st.lang === "en" ? "ltr" : "rtl";
  document.body.dataset.font = st.font || "md";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", st.dark ? "#07150F" : "#0E3A2D");
}

/* ---------- toast / sheet ---------- */
let toastTimer = null;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("in");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("in"), 2400);
}
function openSheet(html, opts) {
  opts = opts || {};
  const root = $("#sheetRoot");
  root.innerHTML = `<div class="sheet-back"></div><div class="sheet"><div class="sheet-grab"></div>${html}</div>`;
  document.body.classList.add("sheet-open");
  requestAnimationFrame(() => {
    $(".sheet-back", root).classList.add("in");
    $(".sheet", root).classList.add("in");
  });
  on($(".sheet-back", root), "click", closeSheet);
  const closer = $("[data-close-sheet]", root);
  if (closer) on(closer, "click", closeSheet);
  if (opts.onMount) opts.onMount(root);
  return root;
}
function closeSheet() {
  const root = $("#sheetRoot");
  const sheet = $(".sheet", root);
  if (!sheet) return;
  sheet.classList.remove("in");
  $(".sheet-back", root).classList.remove("in");
  document.body.classList.remove("sheet-open");
  setTimeout(() => { root.innerHTML = ""; }, 320);
}

/* ---------- route table ---------- */
const ROUTES = {
  home: { title: "hdr.home", fn: "screenHome", tab: "home" },
  courses: { title: "hdr.courses", fn: "screenCourses", tab: "courses" },
  course: { title: "hdr.course", fn: "screenCourse", tab: "courses" },
  lesson: { title: "hdr.lesson", fn: "screenLesson", tab: "courses" },
  quiz: { title: "hdr.quiz", fn: "screenQuiz", tab: "courses" },
  teachers: { title: "hdr.teachers", fn: "screenTeachers", tab: "courses" },
  teacher: { title: "hdr.teacher", fn: "screenTeacher", tab: "courses" },
  packages: { title: "hdr.packages", fn: "screenPackages", tab: "store" },
  store: { title: "hdr.store", fn: "screenStore", tab: "store" },
  account: { title: "hdr.account", fn: "screenAccount", tab: "account" },
  my: { title: "hdr.my", fn: "screenMy", tab: "account" },
  saved: { title: "hdr.saved", fn: "screenSaved", tab: "account" },
  notifs: { title: "hdr.notifs", fn: "screenNotifs", tab: "account" },
  wallet: { title: "hdr.wallet", fn: "screenWallet", tab: "account" },
  settings: { title: "hdr.settings", fn: "screenSettings", tab: "account" },
  support: { title: "hdr.support", fn: "screenSupport", tab: "account" },
  admin: { title: "hdr.admin", fn: "screenAdmin", tab: "account" },
  ask: { title: "hdr.ask", fn: "screenAsk", tab: "ask" },
  auth: { title: "hdr.auth", fn: "screenAuth", tab: null, bare: true }
};

function parseHash() {
  const raw = (location.hash || "").replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean);
  const name = parts[0] || "home";
  return { name, params: parts.slice(1) };
}
function go(hash, replace) {
  if (replace) location.replace(hash);
  else location.hash = hash;
}

function render() {
  const { name, params } = parseHash();
  const route = ROUTES[name] || ROUTES.home;
  applyTheme();
  const view = $("#view");
  const fn = window[route.fn];
  view.className = "view" + (route.tab ? "" : " no-tab");
  view.innerHTML = fn ? fn(params) : `<div class="empty">${svg("book")}<b>الصفحة غير موجودة</b></div>`;
  view.scrollTop = 0;
  window.scrollTo(0, 0);
  renderChrome(route, name, params);
  S.lastRoute = "#/" + name + (params.length ? "/" + params.join("/") : "");
  save();
  const wire = window["wire_" + route.fn];
  if (typeof wire === "function") wire(params);
  wireCommon(view);
  const focusable = view.querySelector("h1, .page-title");
  if (focusable) focusable.setAttribute("tabindex", "-1");
}

function renderChrome(route, name, params) {
  const hdr = $("#hdr");
  const tabbar = $("#tabbar");
  if (route.bare) { hdr.classList.add("hide"); tabbar.classList.add("hide"); return; }
  hdr.classList.remove("hide");
  let title = t(route.title);
  if (name === "course" && params[0] && courseOf(params[0])) title = courseOf(params[0]).title;
  if (name === "lesson" && params[0] && courseOf(params[0])) {
    const c = courseOf(params[0]);
    const ls = allLessons(c);
    title = ls[+params[1] || 0] ? ls[+params[1] || 0].title : c.title;
  }
  $("#hdrTitle").textContent = title;
  $("#hdrSub").textContent = t("sub.academy");
  const unread = DB.notifications.filter(n => n.unread && !S.readNotifs.includes(n.id)).length;
  $("#bellDot").classList.toggle("on", unread > 0);
  renderTabbar(route.tab);
}

function renderTabbar(active) {
  const tabbar = $("#tabbar");
  if (!active) { tabbar.classList.add("hide"); return; }
  tabbar.classList.remove("hide");
  const items = [
    { k: "home", href: "#/home", icon: "home", label: "nav.home" },
    { k: "courses", href: "#/courses", icon: "book", label: "nav.courses" },
    { k: "ask", href: "#/ask", mid: true, label: "nav.ask" },
    { k: "store", href: "#/store", icon: "store", label: "nav.store" },
    { k: "account", href: "#/account", icon: "user", label: "nav.account" }
  ];
  tabbar.innerHTML = items.map(it => {
    if (it.mid) {
      return `<a class="tab tab-mid" href="${it.href}" aria-label="${esc(t(it.label))}">
        <span class="plaque"><img src="assets/logo.png" alt=""></span>
      </a>`;
    }
    return `<a class="tab ${active === it.k ? "on" : ""}" href="${it.href}">
      ${svg(it.icon)}<span>${esc(t(it.label))}</span></a>`;
  }).join("");
}

/* ---------- shared components ---------- */
function artHTML(c, ratio, opts) {
  opts = opts || {};
  return `<div class="art ${ratio || "art-16x10"} ${c.art || "art-a"}">
    ${opts.tag === false ? "" : `<span class="art-tag"><span class="chip" style="height:24px;font-size:10.5px;background:rgba(10,30,22,.45);border-color:rgba(214,191,141,.35);color:#F3E8CE">${esc(c.tag || "")}</span></span>`}
    ${opts.bm === false ? "" : `<button class="art-bm bm-btn ${S.saved.includes(c.id) ? "on" : ""}" data-save="${c.id}" aria-label="حفظ">${svg("bookmark")}</button>`}
    <div class="art-ico">${svg(c.icon || "book")}</div>
    ${opts.idx ? `<span class="art-idx">${opts.idx}</span>` : ""}
  </div>`;
}
function starsHTML(n, cls) {
  let out = "";
  for (let i = 1; i <= 5; i++) out += svg("star", i <= Math.round(n) ? "" : "off");
  return `<span class="stars ${cls || ""}">${out}</span>`;
}
function priceHTML(p) {
  return p === 0 ? `<span class="cc-price free">${esc(t("st.free"))}</span>`
    : `<span class="cc-price">${p.toLocaleString("en-US")}<span>ج.م</span></span>`;
}
function ratingHTML(c) {
  return `<span class="rating">${svg("star")}${c.rating}</span>`;
}
function courseCard(c) {
  const tc = teacherOf(c.teacherId);
  return `<article class="ccard" data-href="#/course/${c.id}">
    ${artHTML(c, "art-16x10", { idx: String(lessonCount(c)) + " " + t("st.lesson") })}
    <div class="cc-body">
      <h3>${esc(c.title)}</h3>
      <span class="cc-teacher">${svg("user")}${esc(tc ? tc.name : "")}</span>
      <div class="cc-meta">
        ${priceHTML(c.price)}
        ${ratingHTML(c)}
      </div>
    </div>
  </article>`;
}
function footHTML() {
  return `<footer class="foot">
    <span class="plaque"><img src="assets/logo.png" alt="الخطوة أكاديمي"></span>
    <span class="foot-name">${esc(DB.meta.academy)}</span>
    <span class="foot-note">${esc(DB.meta.tagline)} · نموذج تصميم تفاعلي — بيانات وهمية</span>
    <div class="foot-links">
      <a href="#/support">${esc(t("acc.support"))}</a>
      <a href="#/packages">${esc(t("acc.packages"))}</a>
      <a href="#/teachers">${esc(t("hdr.teachers"))}</a>
    </div>
    <span class="foot-copy">© 2026 الخطوة أكاديمي</span>
  </footer>`;
}
function isEnrolled(cid) { return S.enrolled.includes(cid) || (courseOf(cid) && courseOf(cid).price === 0); }

/* generic wiring: data-href, save buttons */
function wireCommon(root) {
  $$("[data-href]", root).forEach(el => on(el, "click", (e) => {
    if (e.target.closest("[data-save]")) return;
    go(el.dataset.href);
  }));
  $$("[data-save]", root).forEach(el => on(el, "click", (e) => {
    e.stopPropagation();
    const id = el.dataset.save;
    const i = S.saved.indexOf(id);
    if (i > -1) { S.saved.splice(i, 1); toast(t("toast.unsaved")); }
    else { S.saved.push(id); toast(t("toast.saved")); }
    save(); el.classList.toggle("on", S.saved.includes(id));
  }));
  $$("[data-soon]", root).forEach(el => on(el, "click", () => toast(t("toast.soon"))));
}

/* ---------- boot ---------- */
function boot() {
  applyTheme();
  renderTabbar("home");
  if (!location.hash || location.hash === "#" || location.hash === "#/") {
    const start = S.auth ? (S.lastRoute || "#/home") : "#/auth";
    history.replaceState(null, "", start);
  }
  render();
  setTimeout(() => $("#splash").classList.add("gone"), 1500);
  $("#btnSearch").innerHTML = svg("search");
  $("#btnBell").innerHTML = '<span class="dot" id="bellDot"></span>' + svg("bell");
  on($("#btnBell"), "click", () => go("#/notifs"));
  on($("#btnSearch"), "click", () => openSheet(`<h3>${esc(t("nav.courses"))}</h3><p class="sheet-sub">ابحث بالاسم أو المحاضر</p>
    <div class="field"><input class="input" id="globalSearch" placeholder="اكتب اسم الكورس…"></div>
    <div style="margin-top:12px" id="searchOut"></div>` , { onMount: wireSearchSheet }));
  let lastY = window.scrollY;
  on(window, "scroll", () => {
    const y = window.scrollY;
    const bar = $("#tabbar");
    if (!bar.classList.contains("hide")) {
      if (y > lastY + 8 && y > 80) bar.classList.add("hidden");
      else if (y < lastY - 8) bar.classList.remove("hidden");
    }
    lastY = y;
  }, { passive: true });
  on(window, "hashchange", render);
}
function wireSearchSheet(root) {
  const input = $("#globalSearch", root);
  const out = $("#searchOut", root);
  const draw = () => {
    const q = input.value.trim();
    if (!q) { out.innerHTML = `<p class="tiny muted">اكتب حرفين على الأقل…</p>`; return; }
    const res = DB.courses.filter(c => (c.title + " " + (teacherOf(c.teacherId) || {}).name).includes(q));
    out.innerHTML = res.length ? res.map(c => `<div class="crow" data-href="#/course/${c.id}" style="margin-bottom:8px">${artHTML(c, "art-16x10", { tag: false, bm: false })}<div class="crow-body"><h3>${esc(c.title)}</h3><span class="small muted">${esc((teacherOf(c.teacherId) || {}).name || "")}</span></div></div>`).join("")
      : `<div class="empty">${svg("search")}<b>لا نتائج</b></div>`;
    wireCommon(out);
    $$("[data-href]", out).forEach(el => on(el, "click", closeSheet));
  };
  on(input, "input", draw);
  draw();
}
document.addEventListener("DOMContentLoaded", boot);
