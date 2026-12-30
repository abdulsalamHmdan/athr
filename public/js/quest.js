"use strict";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  nav = $("nav"),
  head = $("header"),
  sheet = $("dialog");
const host = "https://radeef.zeyadalsaloum.sbs/athar",
  assets = host + "/android-assets/",
  base = "/mobile-console/",
  amb = "ambassador/",
  central = amb + "central/";
const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"),
  num = (v) =>
    Number(v || 0).toLocaleString("ar-EG", { maximumFractionDigits: 2 }),
  date = (v) =>
    new Date(v).toLocaleString("ar-SA-u-ca-gregory", {
      dateStyle: "short",
      timeStyle: "short",
    });
const url = (v) => {
  try {
    const u = new URL(v, host + "/");
    return v && u.protocol === "https:" ? esc(u.href) : "";
  } catch {
    return "";
  }
};
const icon = (k) => `<i data-lucide="${esc(k)}"></i>`,
  paint = () => window.lucide?.createIcons();
const buttons = new Map();
let seq = 0;
function bind(fn) {
  buttons.set(++seq, fn);
  return 'data-action="' + seq + '"';
}
const btn = (title, fn, cls = "btn", symbol = "") =>
  `<button type="button" class="${cls}" ${bind(fn)} aria-label="${esc(title)}">${symbol ? icon(symbol) : ""}${cls === "round" ? "" : esc(title)}</button>`;
const link = (label, v) =>
  url(v)
    ? `<a class="btn alt" target="_blank" rel="noopener noreferrer" href="${url(v)}">${esc(label)}</a>`
    : "";
const text = (t) => esc(studio.copy?.[t] || cfg.copy?.[t] || t);
const feature = (title, desc, sym, fn) =>
  `<button class="feature" ${bind(fn)}><span class="icon">${icon(sym)}</span><span class="grow">${text(title)}<small>${text(desc)}</small></span>${icon("chevron-left")}</button>`;
const card = (s) => `<section class="card">${s}</section>`,
  stack = (s) => `<div class="stack">${s}</div>`,
  empty = (t) => card("<p>" + esc(t) + "</p>"),
  meter = (v, m) =>
    `<progress value="${Number(v) || 0}" max="${Number(m) || 1}"></progress>`;
function field(label, name, type = "text", value = "", extra = "required") {
  return `<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
}
const form = (body, label, fn) =>
  `<form ${bind(fn)}>${body}<button class="btn" type="submit">${esc(label)}</button></form>`;
let generation = 0;
let cfg = {},
  studio = {},
  data,
  tab = "home",
  timer,
  toastTimer,
  stopSheet = () => {},
  filter = "الكل",
  search = "",
  opened = false;
const tones = {
  oasis: ["واحة", "176b57", "16342c", "f5f8f6", "ddf4ea", "66736f", "e6ece9"],
  ocean: ["بحر", "205e88", "183647", "f1f7fb", "dfeff8", "506673", "d9e8f0"],
  plum: ["بنفسج", "734386", "392841", "f8f3fa", "eedff2", "67546c", "e9dfec"],
  clay: ["طين", "964a34", "452d25", "fbf4ef", "f7e4d9", "70574d", "efdcd1"],
};
function theme(key) {
  const colors = tones[key] || tones.oasis;
  ["a", "ink", "bg", "soft", "sub", "line"].forEach((k, i) =>
    document.documentElement.style.setProperty("--" + k, "#" + colors[i + 1]),
  );
  $("meta[name=theme-color]").content = "#" + colors[3];
}
function note(msg) {
  clearTimeout(toastTimer);
  $(".toast")?.remove();
  const n = document.createElement("div");
  n.className = "toast";
  n.role = "status";
  n.textContent = msg;
  (sheet.open ? sheet : document.body).append(n);
  toastTimer = setTimeout(() => n.remove(), 4300);
}
function clean() {
  const live = new Set(
    Array.from(
      document.querySelectorAll("[data-action]"),
      (e) => +e.dataset.action,
    ),
  );
  for (const k of buttons.keys()) if (!live.has(k)) buttons.delete(k);
}
let viewRevision = 0;
function closeSheet() {
  viewRevision++;
  stopSheet();
  stopSheet = () => {};
  clearTimeout(timer);
  sheet.close();
  sheet.innerHTML = "";
  sheet.className = "";
  clean();
}
function heading(title, subtitle, symbol) {
  return `<div class="heading"><span class="icon">${icon(symbol)}</span><div><h1>${text(title)}</h1>${subtitle ? "<p>"+text(subtitle)+"</p>" : ""}</div></div>`;
}
function modal(title, html) {
  viewRevision++;
  closeSheetBeforeRender();
  const page = data && !["تفعيل الإشعارات","صندوق جديد","إنشاء صندوق","ملخص أثرك","تأكيد رقم الجوال"].includes(title);
  sheet.dataset.kind = page ? "page" : "sheet";
  sheet.dataset.screen = title;
  const play = {
    "ذاكرة الواحة":["brain","اعثر على البطاقات المتطابقة"],
    "ترتيب الإشارات":["sparkles","احفظ الرموز وأعد ترتيبها"],
    "الرقم المطلوب":["hash","اجمع الأرقام لبلوغ الهدف"]
  };
  const intro = Object.hasOwn(play,title) ? heading(title,play[title][1],play[title][0]) : "";
  sheet.innerHTML =
    `<div class="row bar">${btn("إغلاق", closeSheet, "round", page ? "chevron-right" : "x")}<h2>${text(title)}</h2></div>` +
    stack(intro + html) + (page && nav.innerHTML ? "<nav>"+nav.innerHTML+"</nav>" : "");
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  paint();
  clean();
}
function closeSheetBeforeRender() {
  stopSheet();
  stopSheet = () => {};
  clearTimeout(timer);
  sheet.className = "";
}
sheet.oncancel = (e) => {
  e.preventDefault();
  closeSheet();
};
async function run(el, arg) {
  if (!el || el.dataset.busy) return;
  const fn = buttons.get(+el.dataset.action);
  if (!fn) return;
  el.dataset.busy = "1";
  const b = el.tagName === "FORM" ? el.querySelector("[type=submit]") : el;
  b.disabled = true;
  try {
    await fn(arg, el);
  } catch (e) {
    if (e.name !== "AbortError") note(e.message);
  } finally {
    b.disabled = false;
    delete el.dataset.busy;
  }
}
document.onclick = (e) => run(e.target.closest("button[data-action]"));
document.onsubmit = (e) => {
  e.preventDefault();
  run(e.target, Object.fromEntries(new FormData(e.target)));
};
async function json(path, body, key) {
  const r = await fetch(path, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: body
      ? {
          "Content-Type": "application/json",
          ...(path.startsWith(base)
            ? { "Idempotency-Key": key || crypto.randomUUID() }
            : {}),
        }
      : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const value = await r
    .json()
    .catch(() => ({ message: "تعذّر تحميل البيانات" }));
  if (!r.ok) {
    if (r.status === 401 && data && path.startsWith(base)) login();
    throw Object.assign(Error(value.message || "تعذّر إتمام الطلب"), {
      status: r.status,
    });
  }
  return value;
}
const api = (path, body, key) => json(base + "api/" + path, body, key);
const local = (k) => "athar:" + data.profile.id + ":" + k;
function login() {
  generation++;
  const a = $("audio");
  a.pause();
  a.hls?.destroy();
  a.hls = null;
  a.removeAttribute("src");
  a.load();
  theme("oasis");
  search = "";
  filter = "الكل";
  finished = false;
  boxOrder = "newest";
  data = null;
  studio = {};
  opened = false;
  closeSheet();
  main.dataset.tab = "login";
  nav.innerHTML = head.innerHTML = "";
  main.innerHTML =
    `<div class="welcome"><div class="watermark">${icon("leaf")}</div><span>${icon("leaf")}</span><h1>أثر</h1><p>تابع صناديقك وتبرعاتك ومهامك.</p></div>` +
    card(
      "<h2>تسجيل الدخول</h2><p>أدخل رقم جوالك المسجل في نقاط الأثر، يصلك رمز التحقق.</p>" +
        form(
          field(
            "رقم الجوال",
            "phone",
            "tel",
            "",
            'required dir="ltr" autocomplete="tel" placeholder="05xxxxxxxx"',
          ) +
            `<label>طريقة التحقق<select name="channel">${(cfg.otpChannels || [])
              .slice()
              .reverse()
              .map(
                (x) =>
                  `<option value="${esc(x)}">${x === "sms" ? "رسالة نصية" : "واتساب"}</option>`,
              )
              .join(
                "",
              )}<option value="password">كلمة المرور</option></select></label><div id="password"></div>`,
          "طلب رمز واتساب",
          async (f) => {
            const phone = f.phone
              .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632)
              .replace(/\s/g, "");
            if (f.channel === "password")
              return signIn("login", { phone, password: f.password });
            const c = await json(host + "/v1/auth/otp/request", {
              phone,
              channel: f.channel,
            });
            modal(
              "تأكيد رقم الجوال",
              form(
                "<p>" +
                  esc(c.message) +
                  "</p>" +
                  field(
                    "رمز التحقق",
                    "code",
                    "text",
                    "",
                    'required inputmode="numeric" autocomplete="one-time-code"',
                  ) +
                  field(
                    "كود الدعوة (اختياري)",
                    "referralCode",
                    "text",
                    "",
                    'maxlength="100"',
                  ),
                "تأكيد",
                (v) =>
                  signIn("otp/verify", {
                    challengeID: c.challengeID,
                    code: v.code.trim(),
                    referralCode: v.referralCode.trim() || undefined,
                  }),
              ),
            );
          },
        ) +
        '<a class="btn alt" href="/signup">إنشاء حساب سفير</a><a class="link" href="/forgot-password">نسيت كلمة المرور؟</a>',
    ) +
    link("سياسة الخصوصية", cfg.privacyURL);
  const channel = $("select");
  channel.onchange = () => {
    $("main form [type=submit]").textContent = channel.value === "password" ? "تسجيل الدخول" : channel.value === "sms" ? "طلب رمز برسالة نصية" : "طلب رمز واتساب";
    $("#password").innerHTML =
      channel.value === "password"
        ? field("كلمة المرور", "password", "password")
        : "";
  };
  channel.onchange();
  paint();
  clean();
}
async function signIn(path, body) {
  const r = await json(host + "/v1/auth/" + path, body);
  await json(base + "session", { accessToken: r.accessToken });
  closeSheet();
  cfg = await api("config");
  await load();
  if (!data.profile.appearance) appearance();
  if (r.referralAccepted) note("تم ربط الدعوة بنجاح");
}
async function load() {
  const epoch = ++generation;
  const [d, s] = await Promise.all([
    api(amb + "dashboard"),
    api(amb + "studio"),
  ]);
  if (epoch !== generation) return;
  data = d;
  studio = s;
  if (d.products.some((p) => !p.imageURL))
    json("/api/prizes")
      .then((c) => {
        if (data !== d) return;
        for (const p of d.products) {
          const img = c.prizes?.find((v) => v.id === p.id)?.image;
          if (
            !p.imageURL &&
            img &&
            new URL(img, location.origin).origin === location.origin
          )
            p.imageURL = new URL(img, location.origin).href;
        }
        if (tab === "store") render();
      })
      .catch(() => {});
  if (!opened && !cfg.reviewMode) {
    opened = true;
    setTimeout(() => offerNotifications(d.profile.id), 0);
    api(amb + "opening", { event: crypto.randomUUID() }).catch(() => {});
  }
  render();
}
async function start() {
  if (document.documentElement.hidden) return;
  try {
    cfg = await api("config");
    if (!cfg.enabled) throw Error(cfg.maintenanceMessage || "أثر تحت الصيانة");
    await load();
  } catch (e) {
    if (e.status === 401) login();
    else main.innerHTML = empty(e.message) + btn("إعادة المحاولة", start);
  }
}
const tabs = {
  home: ["الرئيسية", "house"],
  missions: ["المهام", "list-checks"],
  game: ["المسابقة", "trophy"],
  boxes: ["الصناديق", "gift"],
  store: ["المتجر", "shopping-bag"],
};
function go(id) {
  closeSheet();
  tab = id;
  scrollTo(0, 0);
  render();
}
function render() {
  if (!data) return;
  if (!cfg.enabled) {
    head.innerHTML = nav.innerHTML = "";
    main.innerHTML =
      empty(cfg.maintenanceMessage || "أثر تحت الصيانة") +
      btn("إعادة المحاولة", start);
    clean();
    return;
  }
  if (
    !Object.hasOwn(tabs, tab) &&
    !studio.layout?.pages?.some((p) => p.id === tab)
  )
    tab = "home";
  theme(
    tones[studio.layout?.theme]
      ? studio.layout.theme
      : data.profile.appearance?.color,
  );
  const list =
    studio.layout?.tabs ||
    Object.keys(tabs).map((id) => ({ id, title: tabs[id][0] }));
  nav.innerHTML = list
    .map((t) =>
      btn(
        t.title,
        () => go(t.id),
        tab === t.id ? "active" : "",
        tabs[t.id]?.[1],
      ),
    )
    .join("");
  const pending = cfg.missionsEnabled ? data.missions.filter(m=>m.state !== "claimed").length : 0;
  if (pending) {
    const task = nav.querySelector?.('button[aria-label="المهام"]');
    if (task) task.dataset.count = num(pending);
  }
  head.innerHTML =
    btn(
      "إذاعة القرآن",
      radio,
      "round",
      $("audio").paused ? "radio" : "audio-lines",
    ) +
    "<b>" +
    text(tab === "home" ? "أثر" : tabs[tab]?.[0] || "أثر") +
    "</b>" +
    btn("حسابي", profile, "round", "circle-user-round");
  if (tab !== "home") head.innerHTML = "";
  main.dataset.tab = tab;
  main.innerHTML = Object.hasOwn(tabs, tab)
    ? { home, missions, game: games, boxes, store }[tab]()
    : btn("العودة للرئيسية", () => go("home"), "link", "chevron-right") +
      custom(studio.layout.pages.find((p) => p.id === tab));
  for (const service of studio.services || []) {
    if (service.placement === tab)
      main.insertAdjacentHTML("beforeend",btn(service.title,()=>openService(service),"btn alt","layers"));
  }
  paint();
  clean();
  if (tab === "game" && cfg.competitionsEnabled) schedule();
}
async function changed(msg) {
  closeSheet();
  try {
    await load();
    note(msg);
  } catch {
    note(msg + " · حدّث الصفحة لعرض التغيير");
  }
}
const adminEntry = (where) =>
  studio.central?.placement === where
    ? feature(
        studio.central.title || "الإدارة المركزية",
        "متابعة النشاط وإدارة الصلاحيات المتاحة لك",
        "chart-column",
        admin,
      )
    : "";
const stat = (title, v) =>
  card((title==="رصيد المتجر"?icon("coins"):title==="نقاط التدريب"?icon("sprout"):"")+"<small>" + esc(title) + "</small><h2>" + num(v) + "</h2>");
function home() {
  const p = data.profile,
    i = data.impact,
    f = data.followUp;
  const blocks =
    studio.layout?.pages?.[0]?.blocks ||
    [
      "announcements",
      "reading",
      "competition",
      "balances",
      "mission",
      "impact",
      "collective",
    ].map((kind) => ({ kind }));
  const content = {
    announcements: announcement,
    reading: () =>
      feature(
        "ختمة رمضان",
        "المصحف الكامل ومتابعة القراءة",
        "book-open",
        reading,
      ),
    competition: () =>
      cfg.competitionsEnabled
        ? `<button class="card hero" ${bind(() => go("game"))}><div class="row"><span class="pill">◉ المسابقات المباشرة</span><b>مكافآت الأثر</b></div><div class="row">${icon("trophy")}<div><h2>${text("مسابقات الأثر")}</h2><p>${text("أجب أسرع، اصعد في الترتيب، واقتسم المكافآت")}</p></div></div></button>`
        : "",
    balances: () =>
      '<div class="grid">' +
      stat("نقاط التدريب", p.gameSeeds) +
      stat("رصيد المتجر", p.rewardPoints) +
      "</div>",
    mission: () => {
      const m = data.missions.find((m) => m.state !== "claimed");
      return cfg.missionsEnabled && m
        ? "<div><h2>مهمتك الآن</h2><p>خطوة صغيرة كل مرة</p></div>" +
            feature(m.title, m.detail, "list-checks", () => {
              finished = false;
              go("missions");
            })
        : "";
    },
    impact: () =>
      "<div><h2>أثرك</h2><p>التبرعات ونشاط المشاركة</p></div>" +
      feature("ملخص الأثر", "شاهد القصة", "chart-no-axes-combined", () =>
        story(0),
      ) +
      '<div class="grid">' +
      stat("تبرعات عبرك · ر.س", i.totalRaised) +
      stat("عمليات تبرع", i.donors) +
      stat("مشاركة", i.successfulShares) +
      stat("صناديق نشطة", i.activeBoxes) +
      "</div>",
    collective: () =>
      i.collectiveSeasonTarget
        ? card(
            "<h3>أثرنا معًا</h3>" +
              meter(i.collectiveSeasonRaised, i.collectiveSeasonTarget) +
              num(i.collectiveSeasonRaised) +
              " من " +
              num(i.collectiveSeasonTarget) +
              " ر.س",
          )
        : "",
  };
  return (
    `<div class="row"><div class="grow"><h1>${text("حيّاك الله،")} ${esc(p.name)}</h1><p>${text("كل خطوة منك توسّع دائرة الأثر")}</p></div><span class="pill">المستوى ${num(p.level)}</span></div>` +
    adminEntry("home") +
    (f?.isFollower
      ? feature(
          "متابعة السفراء",
          "المتابعات المفتوحة " + f.inbox.length,
          "bell",
          follow,
        )
      : "") +
    blocks.map((b) => content[b.kind]?.() ?? block(b)).join("") +
    feature("دعوة سفير", "شارك أثر مع من تحب", "user-plus", invite) +
    btn("مشاركة رابط التبرع", () => share(), "btn alt", "share-2")
  );
}
function block(b) {
  if (b.kind === "faq")
    return card(
      "<details><summary>" +
        esc(b.title) +
        "</summary>" +
        esc(b.detail) +
        "</details>",
    );
  if (!b.action && b.kind !== "share")
    return card("<h3>" + esc(b.title) + "</h3><p>" + esc(b.detail) + "</p>");
  return feature(b.title, b.detail, "sparkles", () =>
    b.kind === "share" ? share(null, b.detail) : go(b.action),
  );
}
function custom(p) {
  return (
    "<h2>" + esc(p?.title) + "</h2>" + (p?.blocks || []).map(block).join("")
  );
}
function announcement() {
  const k = local("first"),
    now = Date.now();
  if (!localStorage[k]) localStorage[k] = now;
  const day = (now - Number(localStorage[k])) / 86400000;
  const a = announcements.find(
    (a) => day >= a.startDay && day < a.endDay && !localStorage[local(a.id)],
  );
  return a
    ? `<div class="row banner">${feature(a.title, a.subtitle, "sparkles", a.destination === "impactStory" ? () => story(0) : a.destination === "ramadan" ? reading : guide)}${btn(
        "إغلاق",
        () => {
          localStorage[local(a.id)] = 1;
          render();
        },
        "round",
        "x",
      )}</div>`
    : "";
}
function story(k) {
  const i = data.impact,
    slides = [
      ["لكل خطوة أثر", "قصة نشاطك المسجّل في أثر حتى الآن.", "leaf"],
      ["تبرعات وصلت عبرك", num(i.totalRaised) + " ر.س", "heart"],
      ["كل عملية تبرع تُحتسب", num(i.donors) + " عملية", "users"],
      ["شاركْت الخير", num(i.successfulShares), "send"],
      ["صناديقك النشطة", num(i.activeBoxes), "gift"],
      ["قصتك مستمرة", "تقدر ترجع إلى ملخص أثرك في أي وقت.", "sparkles"],
    ];
  if (k === slides.length) return closeSheet();
  const [label, v, sym] = slides[k];
  modal(
    "ملخص أثرك",
    meter(k + 1, slides.length) +
      `<div class="center">${icon(sym)}<h1>${label}</h1><div class="big">${esc(v)}</div></div>` +
      btn(
        k === slides.length - 1 ? "إنهاء" : "التالي",
        () => story(k + 1),
        "btn alt",
      ) +
      (k ? btn("السابق", () => story(k - 1), "link") : "") +
      btn(
        "إيقاف مؤقت",
        (_, button) => {
          if (timer) {
            clearTimeout(timer);
            timer = null;
            button.textContent = "متابعة";
          } else {
            timer = setTimeout(() => story(k + 1), 6000);
            button.textContent = "إيقاف مؤقت";
          }
        },
        "link",
      ),
  );
  sheet.className = "story";
  timer = setTimeout(() => story(k + 1), 6000);
  const area = sheet.querySelector(".center");
  let startX = 0;
  area.onpointerdown = (e) => {
    startX = e.clientX;
    clearTimeout(timer);
  };
  area.onpointerup = (e) =>
    story(Math.max(0, k + (e.clientX - startX > 45 ? -1 : 1)));
}
const announcements = [
  {
    id: "impact-summary",
    startDay: 0,
    endDay: 7,
    destination: "impactStory",
    title: "ملخص الأثر",
    subtitle: "شاهد أثر تبرعاتك ومشاركاتك في قصة قصيرة",
    symbol: "chart.bar.xaxis",
  },
  {
    id: "box-guide",
    startDay: 7,
    endDay: 14,
    destination: "boxGuide",
    title: "كيف تفتح صندوقًا؟",
    subtitle: "تعرّف على خطوات الإنشاء ومشاركة الرابط",
    symbol: "gift.fill",
  },
  {
    id: "ramadan-reading",
    startDay: 14,
    endDay: 28,
    destination: "ramadan",
    title: "ختمة رمضان",
    subtitle: "اقرأ المصحف وتابع تقدم ختمتك",
    symbol: "book.fill",
  },
];
async function send(message) {
  if (navigator.share) {
    await navigator.share({ text: message });
    return true;
  }
  await navigator.clipboard.writeText(message);
  note("تم نسخ الرسالة");
  return false;
}
async function share(box, msg) {
  const template =
    studio.copy?.["share.box"] ||
    "ساهم في صندوق «{{title}}» وشارك الرابط مع من تحب.";
  const m =
    msg ||
    (box
      ? template.replaceAll("{{title}}", () => box.title)
      : "شارك في تعليم القرآن الكريم");
  const u = box?.shareURL || data.generalShareURL;
  if (!url(u)) throw Error("الرابط غير متاح");
  if (await send(m + (m.includes(u) ? "" : "\n" + u))) {
    await api(amb + "events/share", {
      resourceID: box?.id,
      destination: "system",
    });
    await changed("تمت المشاركة");
  }
}
function invite() {
  const r = data.referral;
  if (!r) return note("الدعوات غير متاحة");
  const u = host + "/join?code=" + encodeURIComponent(r.code);
  modal(
    "دعوة سفير",
    card(
      '<small>كود دعوتك</small><b class="big" dir="ltr">' +
        esc(r.code) +
        "</b>" +
        btn(
          "مشاركة الدعوة",
          () =>
            send(
              (
                studio.copy?.["share.referral"] ||
                "انضم إلى أثر. كود دعوتي {{code}}"
              ).replaceAll("{{code}}", () => r.code) +
                "\n" +
                u,
            ),
          "btn",
          "share-2",
        ) +
        btn(
          "نسخ الكود",
          async () => {
            await navigator.clipboard.writeText(r.code);
            note("تم النسخ");
          },
          "btn alt",
        ),
    ) +
      '<div class="grid">' +
      stat("السفراء الجدد", r.count) +
      stat("نقاط الدعوات", r.earnedPoints) +
      "</div>" +
      r.tiers
        .map((t) =>
          card(
            num(t.count) +
              " سفراء · " +
              num(t.points) +
              " نقطة" +
              meter(r.count, t.count),
          ),
        )
        .join("") +
      (r.canEnterCode
        ? form(field("لدي كود دعوة", "code"), "ربط الدعوة", async (v) => {
            await api(amb + "invitations/redeem", v);
            await changed("تم ربط الدعوة");
          })
        : ""),
  );
}

function playOptions() {
  modal(
    "أسلوب اللعب",
    '<div class="grid">' +
      ["هادئ", "تحدّي الوقت"]
        .map((v, i) =>
          btn(
            v,
            () => {
              localStorage[local("style")] = i ? "challenge" : "calm";
              playOptions();
            },
            ((localStorage[local("style")] || "calm") === "challenge") === !!i
              ? "btn"
              : "btn alt",
          ),
        )
        .join("") +
      "</div>" +
      [
        ["haptic", "الاهتزاز"],
        ["sound", "أصوات اللعب"],
      ]
        .map(
          ([key, label]) =>
            `<label class="card"><span><input type="checkbox" data-pref="${key}" ${localStorage[local(key)] !== "off" ? "checked" : ""}> ${label}</span></label>`,
        )
        .join("") +
      btn("حفظ", profile),
  );
  sheet.querySelectorAll("[data-pref]").forEach(
    (el) =>
      (el.onchange = () => {
        localStorage[local(el.dataset.pref)] = el.checked ? "on" : "off";
      }),
  );
}
function profile() {
  const p = data.profile;
  modal(
    "الملف الشخصي",
    card(
      `<div class="avatar">${esc(Array.from(p.name || "أ")[0])}</div><h2>` +
        esc(p.name) +
        "</h2>" +
        '<span class="pill">المستوى ' + num(p.level) + "</span>" + meter(p.levelProgress, 1),
    ) +
      adminEntry("profile") +
      feature("دعوة سفير", "شارك رابطك وكود دعوتك", "send", invite) +
      feature("لون التطبيق وأيقونته", "خصّص مظهر أثر", "palette", () => appearance()) +
      feature(
        "أسلوب اللعب",
        "النمط والأصوات والاهتزاز",
        "settings-2",
        playOptions,
      ) +

      feature(
        "أداء السفير",
        "متابعة الأداء والتقدم",
        "chart-column",
        performanceView,
      ) +
      feature(
        "التنبيهات",
        "إشعارات منصة نقاط الأثر",
        "bell",
        notificationSettings,
      ) +
      feature("طلباتي", "سجل الاستبدال", "package", orders) +
      btn(
        "تحديث بياناتي",
        async () => {
          closeSheet();
          await refresh();
        },
        "btn alt",
      ) +
      link("الدعم", cfg.supportURL) +
      link("الشروط والأحكام", cfg.termsURL) +
      link("سياسة الخصوصية", cfg.privacyURL) +
      btn("تسجيل الخروج", logout, "btn alt") +
      btn(
        "حذف الحساب",
        () =>
          modal(
            "حذف الحساب",
            form(
              "سيُحذف الحساب نهائيًا. " +
                field("اكتب حذف للتأكيد", "confirmation"),
              "تأكيد الحذف",
              async (v) => {
                if (v.confirmation !== "حذف") throw Error("اكتب حذف للتأكيد");
                await api("account/delete", { confirmation: "DELETE" });
                login();
              },
            ),
          ),
        "btn danger",
      ),
  );
}
async function logout() {
  try {
    await disablePush();
  } catch {}
  await api("auth/logout", {});
  login();
  await start();
}
function appearance(
  color = data.profile.appearance?.color || "oasis",
  launcher = document.cookie.match(
    /(?:^|; *)atharIcon=(plum|ocean|clay)/,
  )?.[1] || "oasis",
) {
  theme(color);
  modal(
    "خصّص مظهر أثر",
    `<div class="preview"><img width="56" src="/img/${launcher==="oasis"?"athar":launcher}-192.png" alt="">معاينة التطبيق</div>` +
      '<h3>لون التطبيق</h3><div class="grid">' +
      Object.entries(tones)
        .map(
          ([k, v]) =>
            `<button class="btn choice" aria-pressed="${color===k}" style="--swatch:#${v[1]}" ${bind(() => appearance(k, launcher))}>${color === k ? "✓ " : ""}${v[0]}</button>`,
        )
        .join("") +
      '</div><h3>أيقونة التطبيق</h3><div class="grid">' +
      Object.entries(tones)
        .map(
          ([k, v]) =>
            `<button class="btn alt" ${bind(() => appearance(color, k))}><img style="border-radius:11px" width="38" src="/img/${k === "oasis" ? "athar" : k}-192.png" alt="">${launcher === k ? "✓ " : ""}${v[0]}</button>`,
        )
        .join("") +
      "</div><small>قد يتأخر ظهور الأيقونة على الشاشة الرئيسية إلى أن يحدّثها أندرويد.</small>" +
      btn("حفظ المظهر", async () => {
        const owner = data.profile.id;
        await api(amb + "appearance", {
          color,
          icon: data.profile.appearance?.icon || "leaf",
        });
        if (data?.profile.id !== owner) return;
        data.profile.appearance = { ...data.profile.appearance, color };
        document.cookie =
          "atharIcon=" +
          launcher +
          "; Max-Age=31536000; Path=/; SameSite=Lax; Secure";
        await changed("تم حفظ المظهر");
      }),
  );
  theme(color);
  stopSheet = () => theme(data?.profile.appearance?.color);
}
function missionAction(m) {
  switch (m.kind) {
    case "weeklyImpact":
    case "shareGeneralLink":
      return share(
        null,
        studio.copy?.["ساهم معنا في تعليم كتاب الله، وانشر الأثر لمن تحب."] ||
          "ساهم معنا في تعليم كتاب الله، وانشر الأثر لمن تحب.",
      );
    case "playPuzzle":
      return go("game");
    default:
      return go("boxes");
  }
}
function missions() {
  if (!cfg.missionsEnabled) return empty("المهام متوقفة حاليًا");
  const list = data.missions.filter(
    (m) => (m.state === "claimed") === finished,
  );
  return (
    heading("مهام الأثر","أنشطة قصيرة تربط اللعب بالعمل الحقيقي","list-checks") +
    (studio.central?.contentApprover
      ? feature(
          "مراجعة المحتوى",
          "راجع النصوص والمهام واعتمد التعديلات",
          "file-check",
          () => content(),
        )
      : "") +
    (finished ? [] : data.followUp?.assigned || [])
      .map((t) =>
        card(
          "<h3>" +
            esc(t.title) +
            "</h3><p>" +
            esc(t.action) +
            "</p>" +
            date(t.dueAt) +
            btn(
              "عرض المهمة",
              () => {
                const b = data.boxes.find((b) => b.id === t.boxID);
                if (b) return boxDetail(b);
                const m = data.missions.find((m) => m.id === t.missionID);
                if (!m) return note(t.action);
                if (m.state === "completed")
                  return note("استلم المكافأة من بطاقة المهمة");
                return missionAction(m);
              },
              "btn alt",
            ),
        ),
      )
      .join("") +
    '<div class="grid">' +
    ["الحالية", "المكتملة"]
      .map((label, i) =>
        btn(
          label,
          () => {
            finished = !!i;
            render();
          },
          finished === !!i ? "btn" : "btn alt",
        ),
      )
      .join("") +
    "</div>" +
    (list.length
      ? list
          .map((m) =>
            card(
              `<div class="mission-title"><span class="icon">${icon(m.kind === "shareGeneralLink" ? "send" : "puzzle")}</span><div><h3>${esc(m.title)}</h3><p>${esc(m.detail)}</p></div></div>` +
                meter(m.progress, m.target) +
                `<div class="row"><small>${num(m.progress)} من ${num(m.target)}</small><small>${m.state === "claimed" ? "تم الاستلام" : m.state === "completed" ? "مكتملة" : "قيد التقدم"}</small></div>` +
                `<div class="wrap">${m.rewardPointBonus ? '<b class="pill">+'+num(m.rewardPointBonus)+' نقطة</b>' : ""}${m.seedReward ? '<b class="pill">+'+num(m.seedReward)+' بذرة</b>' : ""}</div>` +
                (m.state === "claimed"
                  ? "<b>تم الاستلام ✓</b>"
                  : m.state === "completed"
                    ? btn("استلام المكافأة", async () => {
                        await api(amb + "missions/claim", { missionID: m.id });
                        await changed("تم الاستلام");
                      })
                    : btn(
                        m.actionTitle || "ابدأ",
                        () => missionAction(m),
                        "btn alt",
                      )),
            ),
          )
          .join("")
      : empty(finished ? "لا توجد مهام مكتملة بعد" : "أنجزت كل شيء"))
  );
}
async function follow() {
  const f = await api(amb + "follow-ups");
  modal(
    "متابعة السفراء",
    f.inbox
      .map((t) =>
        card(
          "<h3>" +
            esc(t.title) +
            "</h3><b>" +
            esc(t.ambassadorName) +
            "</b><small>" +
            date(t.dueAt) +
            "</small><p>" +
            esc(t.action) +
            "</p>" +
            (t.state === "claimed"
              ? "<p>" +
                esc(t.message) +
                "</p>" +
                link("التواصل مع السفير", t.contactURL) +
                form(
                  field(
                    "نتيجة التواصل",
                    "note",
                    "text",
                    "",
                    'required minlength="3" maxlength="500"',
                  ),
                  "سجّل النتيجة وأنهِ المتابعة",
                  async (v) => {
                    await api(amb + "follow-ups/" + t.id, {
                      ...v,
                      action: "close",
                    });
                    await changed("تم إغلاق المتابعة");
                  },
                )
              : btn("استلم المتابعة", async () => {
                  await api(amb + "follow-ups/" + t.id, {
                    action: "claim",
                    note: "",
                  });
                  await follow();
                })),
        ),
      )
      .join("") || empty("لا توجد متابعات مفتوحة"),
  );
}

let boxOrder = "newest",
  finished = false;
function status(b, now = Date.now()) {
  if (b.state === "completed" || (b.target > 0 && +b.raised >= +b.target))
    return "مكتمل";
  if (b.state === "pendingReview") return "بانتظار التأكيد";
  if (b.state === "paused" || b.activity === "paused") return "متوقف";
  if (["slowing", "dormant", "needsActivation"].includes(b.activity))
    return "يحتاج تنشيط";
  if (
    !b.activity &&
    !Number(b.raised) &&
    !Number(b.donors) &&
    Math.floor((now - Date.parse(b.createdAt)) / 86400000) > 15
  )
    return "يحتاج تنشيط";
  return "نشط";
}
function normalizeQuery(t) {
  return String(t || "")
    .normalize("NFD")
    .replace(/[\u064B-\u065F\u0670ـ]/gu, "")
    .replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) % 16))
    .replace(/ٱ/g, "ا")
    .replace(/[ىی]/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .trim();
}
function boxResults(list, query, state, order) {
  const words = normalizeQuery(query).split(/\s+/).filter(Boolean);
  const match = list.filter(
    (b) =>
      (state === "الكل" || status(b) === state) &&
      words.every((w) =>
        normalizeQuery(b.title + " " + b.deceasedName).includes(w),
      ),
  );
  const cmp = new Intl.Collator("ar-SA", {
    sensitivity: "base",
    numeric: true,
  });
  return match.sort(
    (a, b) =>
      (order === "raised"
        ? b.raised - a.raised
        : order === "name"
          ? cmp.compare(a.title, b.title)
          : 0) ||
      Date.parse(b.createdAt) - Date.parse(a.createdAt) ||
      cmp.compare(a.id, b.id),
  );
}
function boxes() {
  const counts = {
    الكل: data.boxes.length,
    نشط: 0,
    متوقف: 0,
    "يحتاج تنشيط": 0,
    مكتمل: 0,
    "بانتظار التأكيد": 0,
  };
  let total = 0;
  for (const b of data.boxes) {
    counts[status(b)]++;
    total += Number(b.raised) || 0;
  }
  const choose = (items, value) =>
    Object.entries(items)
      .map(
        ([k, v]) =>
          `<option value="${esc(k)}" ${value === k ? "selected" : ""}>${esc(v)}</option>`,
      )
      .join("");
  return (
    adminEntry("boxes") +
    `<div class="row"><h1>صناديقي</h1><div class="row">${cfg.boxesEnabled ? btn("صندوق جديد", () => createBox(), "round", "plus") : ""}${btn("تحديث", refresh, "round", "refresh-cw")}</div></div>` +
    `<div class="search-field">${icon("search")}<input id="search" type="search" placeholder="ابحث باسم الصندوق" aria-label="ابحث باسم الصندوق" value="${esc(search)}"></div>` +
    feature("الفرص", "خطوات مقترحة لصناديقك", "sparkles", ideas) +
    (!cfg.boxesEnabled && cfg.boxProducts?.length
      ? feature(
          "معاينة إنشاء صندوق",
          "استعرض مجالات التبرع ومبالغها دون إنشاء صندوق فعلي.",
          "eye",
          () => createBox(null, true),
        )
      : "") +
    `<div class="fund-total row"><div>إجمالي التبرعات في صناديقك<h2>${num(total)} ر.س</h2></div><b class="pill">${num(counts["نشط"])} صناديق نشطة</b></div><div class="grid filters">` +
    Object.keys(counts)
      .slice(0, 4)
      .map(
        (k) =>
          `<button class="row" aria-pressed="${filter === k}" ${bind(() => {
            filter = k;
            render();
          })}>${k === "الكل" ? "كل الصناديق" : k}<b>${num(counts[k])}</b></button>`,
      )
      .join("") +
    `</div><div class="row box-tools"><select id="boxFilter" aria-label="الحالة">${choose(Object.fromEntries(Object.keys(counts).map((k) => [k, k === "الكل" ? "الحالة" : k])), filter)}</select><select id="sort" aria-label="ترتيب الصناديق">${choose({ newest: "الأحدث", raised: "الأعلى تبرعًا", name: "الاسم" }, boxOrder)}</select></div><div class="stack" id="results">${boxList()}</div>`
  );
}
function shareable(b) {
  return (
    b.state === "active" &&
    b.raised < b.target &&
    !b.id.startsWith("athar-preview-") &&
    b.hasOwnLink !== false &&
    !!url(b.shareURL)
  );
}
function boxDetail(b) {
  const label = status(b);
  modal(
    "تفاصيل الصندوق",
    `<div class="fund-title"><b class="pill">${esc(label)}</b><h1>${esc(b.title)}</h1></div>` +
    card(
      `<div class="row"><b>${label}</b><small>${b.createdAt ? date(b.createdAt) : ""}</small></div><p>${esc(b.deceasedName)}</p>${meter(b.raised, b.target)}<h2>${num(b.raised)} من ${num(b.target)} ر.س</h2><p>المتبقي ${num(Math.max(0, b.target - b.raised))} ر.س · ${num(b.donors)} عملية تبرع</p>`,
    ) +
      (b.outreachRequested ? empty("طُلب التواصل مع المستفيد") : "") +
      (shareable(b)
        ? btn("مشاركة الصندوق", () => share(b), "btn", "share-2") +
          '<div class="grid">'+btn("نسخ الرابط",async()=>{
            await navigator.clipboard.writeText(new URL(b.shareURL,host+"/").href);
            note("تم نسخ الرابط");
          },"btn alt","copy")+link("فتح صفحة التبرع", b.shareURL)+"</div>"
        : label === "بانتظار التأكيد"
          ? empty("يظهر رابط الصندوق بعد تأكيد إنشائه. لا تعد إنشاءه.")
          : "") +
      (data.opportunities?.some((o) => o.boxID === b.id)
        ? btn("فرص هذا الصندوق", () => ideas(b.id), "btn alt")
        : "") +
      (shareable(b) ? card("<h3>كيف تنشر صندوقك؟</h3><p>١. اكتب سبب اختيارك للمشروع وأرفق رابط الصندوق.</p><p>٢. ابدأ بالمقرّبين، ثم شارك الرابط مع المجموعات المهتمة.</p><p>٣. شارك تقدّم الصندوق واشكر كل من ساهم فيه.</p>") : ""),
  );
}
function boxList() {
  const rows = boxResults(data.boxes, search, filter, boxOrder);
  return (
    `<small aria-live="polite">عدد الصناديق: ${rows.length}</small>` +
    (rows
      .map((b) => {
        const state = status(b);
        return `<div class="row fund"><button class="row grow" ${bind(() => boxDetail(b))}><span class="icon">${icon(state === "مكتمل" ? "badge-check" : state === "متوقف" ? "pause-circle" : state === "نشط" ? "circle-check" : "clock")}</span><span class="grow">${esc(b.title)}<small>${state} · ${b.state === "pendingReview" ? "الهدف " + num(b.target) : "المحصّل " + num(b.raised)} ر.س</small></span>${icon("chevron-left")}</button>${shareable(b) ? btn("مشاركة الصندوق", () => share(b), "round", "share-2") : ""}</div>`;
      })
      .join("") || empty("لا توجد صناديق بهذا الوصف"))
  );
}
document.addEventListener("change", (e) => {
  if (e.target.id === "boxFilter") {
    filter = e.target.value;
    render();
  }
  if (e.target.id === "sort") {
    boxOrder = e.target.value;
    render();
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "search") {
    search = e.target.value;
    $("#results").innerHTML = boxList();
    paint();
    clean();
  }
});
function guide() {
  modal(
    "كيف تفتح صندوقًا؟",
    card(
      "١. اختر المشروع والمستهدف.<br>٢. اكتب اسم الصندوق وبيانات المستفيد.<br>٣. بعد التفعيل شارك الرابط مع من تحب.",
    ) +
      (cfg.boxProducts?.length
        ? btn(cfg.boxesEnabled ? "صندوق جديد" : "معاينة إنشاء صندوق", () =>
            createBox(null, !cfg.boxesEnabled),
          )
        : ""),
  );
}
function ideas(id) {
  modal(
    "الفرص",
    (data.opportunities || [])
      .filter((o) => !id || o.boxID === id)
      .map((o) => {
        const b = data.boxes.find((x) => x.id === o.boxID);
        return card(
          "<h3>" +
            esc(o.title) +
            "</h3><b>" +
            esc(o.boxTitle) +
            "</b><p>" +
            esc(o.detail) +
            "</p>" +
            (o.estimatedPoints
              ? "<small>النقاط المحتملة " + num(o.estimatedPoints) + "</small>"
              : "") +
            (o.id.startsWith("athar-preview-")
              ? "معاينة"
              : o.kind === "newProject"
                ? cfg.boxesEnabled
                  ? btn("إنشاء للمستفيد نفسه", () => createBox(o))
                  : empty("إنشاء الصناديق متوقف حاليًا")
                : o.kind === "review"
                  ? link("تواصل مع الدعم", cfg.supportURL)
                  : b && shareable(b)
                    ? btn("مشاركة الرسالة", () => share(b, o.message))
                    : ""),
        );
      })
      .join("") || empty("لا توجد فرص جديدة الآن"),
  );
}
function createBox(o, preview = false) {
  if ((!preview && !cfg.boxesEnabled) || !cfg.boxProducts?.length)
    return note("إنشاء الصناديق غير متاح");
  const products = cfg.boxProducts,
    key = crypto.randomUUID();
  modal(
    preview ? "معاينة إنشاء صندوق" : "صندوق جديد",
    form(
      '<div class="preview">سيظهر رابط التبرع بعد إنشاء الصندوق وتأكيده.</div><h2>بيانات الصندوق</h2>' +
      field("اسم الصندوق", "title", "text", "", 'required maxlength="200"') +
        field(
          "باسم من؟ (اختياري)",
          "deceasedName",
          "text",
          "",
          'maxlength="100"',
        ) +
        (o
          ? "<p>المستفيد من " +
            esc(o.boxTitle) +
            "</p><label><input type=checkbox name=outreach> طلب تواصل الإدارة مع المستفيد</label>"
          : field(
              "جوال المستفيد (داخلي واختياري)",
              "ownerPhone",
              "tel",
              "",
              'dir="ltr"',
            )) +
      '<h2>هدف التبرع</h2><label>مجال التبرع<select name="productID" id="product">' +
        products
          .map(
            (p) =>
              `<option value="${Number(p.id)}" ${p.id === o?.productID ? "selected" : ""}>${esc(p.name)}</option>`,
          )
          .join("") +
        '</select></label><div id="portfolio" hidden></div><label>المستهدف<select name="target" id="target"></select></label>',
      "إنشاء الصندوق",
      async (v) => {
        if (preview || !cfg.boxesEnabled) return;
        const b = await api(
          amb + "boxes",
          {
            ...v,
            target: +v.target,
            productID: +v.productID,
            formRevision: products.find(p => +p.id === +v.productID)?.formRevision,
            fieldAnswers: Object.fromEntries([...sheet.querySelectorAll("[data-answer]")].filter(x => x.value.trim()).map(x => [x.dataset.answer, x.value.trim()])) ,
            sourceBoxID: o?.boxID,
            outreachSourceBoxID: v.outreach ? o?.boxID : undefined,
          },
          key,
        );
        filter = "الكل";
        search = "";
        tab = "boxes";
        await changed("تم إنشاء الصندوق · " + status(b));
      },
    ),
  );
  const update = () => {
    const portfolio = $("#portfolio");
    const product = products.find((p) => +p.id === +$("#product").value);
    portfolio.replaceChildren();
    portfolio.hidden = !product.fields?.length;
    for (const field of product.fields || []) {
      const label = document.createElement("label");
      label.textContent = field.label + (field.required ? " (مطلوب)" : " (اختياري)");
      const input = document.createElement("input");
      label.append(input);
      portfolio.append(label);
      if (field.kind !== "select") {
        input.dataset.answer = field.id;
        input.required = field.required;
        input.maxLength = 250;
        if (field.kind === "number") {
          input.inputMode = "numeric";
          input.pattern = "[0-9٠-٩۰-۹]{1,18}";
        }
        continue;
      }
      input.type = "search";
      input.autocomplete = "off";
      input.placeholder = "ابحث في " + field.label;
      const list = document.createElement("select"), status = document.createElement("small");
      list.setAttribute("aria-label", "اختر " + field.label);
      list.dataset.answer = field.id;
      list.required = field.required;
      status.setAttribute("role","status");
      portfolio.append(list,status);
      const normalize = s => s.replace(/[ً-ٟـ\s]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
      const filterOptions = () => {
        const matches = field.options.filter(d => normalize(d.name).includes(normalize(input.value)));
        list.replaceChildren(new Option(field.required ? "اختر " + field.label : "بدون تحديد", ""));
        for (const d of matches) list.add(new Option(d.name,d.id));
        status.textContent = matches.length ? "" : "لا توجد نتائج";
      };
      input.oninput = filterOptions;
      filterOptions();
    }
    ($("#target").innerHTML = products
      .find((p) => +p.id === +$("#product").value)
      .amounts.map(
        (x) =>
          `<option value="${Number(x)}" ${o?.target === x ? "selected" : ""}>${num(x)} ر.س</option>`,
      )
      .join(""));
  };
  if (preview) {
    for (const child of sheet.querySelectorAll("input"))
      child.closest("label").remove();
    sheet.querySelector("form").onsubmit = (e) => {
      e.stopPropagation();
      e.preventDefault();
    };
    sheet
      .querySelector("[type=submit]")
      .replaceWith("المعاينة فقط · الإنشاء متوقف حاليًا");
  }
  $("#product").onchange = update;
  update();
}
function store() {
  if (!cfg.storeEnabled)
    return (
      empty("متجر المكافآت قريبًا · ستظهر المكافآت عند إتاحتها في أثر.") +
      btn("طلباتي", orders, "btn alt")
    );
  return (
    heading("متجر المكافآت","استبدل إنجازاتك الموثّقة بمنتجات عينية","shopping-bag") +
    '<div class="grid">' +
    stat("رصيد المتجر", data.profile.rewardPoints) +
    stat("نقاط التدريب", data.profile.gameSeeds) +
    "</div>" +
    empty("يمكنك استبدال رصيد المتجر بالمكافآت. تُستخدم نقاط التدريب للعب.") +
    btn("طلباتي السابقة", orders, "btn alt orders", "package") +
    (data.products.length
      ? "<h2>المنتجات المتاحة</h2>"
      : empty("مكافآت جديدة قريبًا")) +
    '<div class="stack store-items">' +
    data.products
      .map((p) =>
        card(
          (url(p.imageURL)
            ? '<img class="product" loading="lazy" src="' +
              url(p.imageURL) +
              '" alt="">'
            : icon(p.name.includes("كوب")?"coffee":p.name.includes("كتاب")||p.name.includes("دفتر")?"library":"gift")) +
            "<h3>" +
            esc(p.name) +
            "</h3><b>" +
            num(p.pointCost) +
            " نقطة</b>" +
            btn("التفاصيل", () => product(p), "btn"),
        ),
      )
      .join("") +
    "</div>"
  );
}
function product(p) {
  const key = crypto.randomUUID(),
    can =
      cfg.storeEnabled &&
      p.stock > 0 &&
      data.profile.rewardPoints >= p.pointCost;
  modal(
    p.name,
    card(
      "<p>" +
        esc(p.detail) +
        "</p>" +
        num(p.pointCost) +
        " نقطة · المتاح " +
        num(p.stock),
    ) +
      (can
        ? form(
            p.requiresShipping ? field("عنوان الشحن", "shippingAddress") : "",
            "تأكيد استبدال " + num(p.pointCost) + " نقطة",
            async (v) => {
              await api(
                amb + "store/redemptions",
                { productID: p.id, shippingAddress: v.shippingAddress || "" },
                key,
              );
              await changed("تم تسجيل الطلب");
            },
          )
        : empty(
            !cfg.storeEnabled
              ? "الاستبدال متوقف"
              : !p.stock
                ? "نفد المخزون"
                : "الرصيد غير كافٍ",
          )),
  );
}
async function orders() {
  const revision = viewRevision;
  const rows = await api(amb + "store/orders");
  if (viewRevision !== revision) return;
  modal(
    "طلباتي",
    rows
      .map((x) =>
        card(
          "<h3>" +
            esc(x.productName) +
            "</h3>" +
            num(x.pointsSpent) +
            " نقطة<p>" +
            esc(x.statusText) +
            "</p>",
        ),
      )
      .join("") || empty("لا توجد طلبات"),
  );
}
async function performanceView() {
  // Review runs without the campaign service. Use only this account's dashboard data.
  if (cfg.reviewMode) {
    const i = data.impact;
    return modal("أداء السفير",
      empty("ملخص حساب التجربة · لا تتوفر بيانات الأداء الأسبوعي لهذا الحساب.") +
      '<div class="grid">' + stat("تبرعات عبرك · ر.س", i.totalRaised) +
      stat("عمليات تبرع", i.donors) + stat("مشاركة", i.successfulShares) +
      stat("صناديق نشطة", i.activeBoxes) + "</div>");
  }
  const revision = viewRevision;
  const p = await api(amb + "progress");
  if (viewRevision !== revision) return;
  modal(
    "أداء السفير",
    card("المستهدف " + num(p.target) + " ر.س") +
      p.weeks
        .slice()
        .reverse()
        .map(([d, b, r, v, o]) => {
          const a = [b, r / 100, v, o].slice(0, d >= p.openingStart ? 4 : 3),
            score = a.filter((x) => x > 0).length / a.length;
          return card(
            "<b>" +
              esc(d) +
              " · التفاعل " +
              num(score * 100) +
              "٪</b>" +
              meter(score, 1) +
              a
                .map(
                  (x, i) =>
                    ["الصناديق", "الإيرادات", "الزيارات", "فتح التطبيق"][i] +
                    " " +
                    num(x),
                )
                .join(" · "),
          );
        })
        .join(""),
  );
}
async function admin() {
  if (!studio.central?.verified)
    return modal(
      "تأكيد الهوية",
      empty("سجّل الدخول مجددًا برمز تحقق لتفعيل صلاحيات الإدارة.") +
        btn("تسجيل الدخول مجددًا", logout),
    );
  const account = data;
  const a = await api(central + "access");
  const can = (right) => a.owner || a.scopes?.includes(right);
  const panel = (right,title,sym,subtitle="",count=null) => {
    if (!(right==="central" ? ["overview","performance","presence"].some(can) :
          right==="grants" ? a.owner : can(right))) return "";
    const badge = count==null ? `<span class="icon">${icon(sym)}</span>` :
      `<b class="pill">${num(count)}</b>`;
    return `<a class="feature" href="/mobile-console/console#${right}">${badge}<span class="grow">${text(title)}<small>${text(subtitle)}</small></span>${icon("chevron-left")}</a>`;
  };
  const group = (title,items) => items ? "<h2>"+text(title)+"</h2>"+items : "";
  let summary = "", presence = "";
  if (can("overview") || can("presence")) {
    try {
      const {totals:t, active, today} = await api(central+"central");
      if (can("presence") && active != null) presence = panel("central","المتصلون الآن","users",num(active)+" الآن · "+num(today)+" خلال آخر ٢٤ ساعة");
      if (t && can("overview")) {
        const metrics = [["صندوق",t.count],["مكتمل",t.complete],["مستخدم",t.people]]
          .filter(([,v])=>v!=null)
          .map(([name,count])=>`<b>${num(count)}<small>${text(name)}</small></b>`).join("");
        summary = `<section class="dashboard"><div class="row"><div><small>إجمالي تبرعات الصناديق</small><h1>${num(t.amount)} ريال</h1><small>كل الفترات</small></div>${icon("leaf")}</div><div class="row">${metrics}</div></section>`+
          group("بانتظارك",
            panel("orders","طلبات بانتظار الاعتماد","package","",t.orders)+
            panel("follow-up","متابعات متأخرة","bell","",t.late)+
            panel("boxes","صناديق بانتظار التأكيد","gift","",t.pending));
      }
    } catch { summary=empty("تعذّر تحميل المؤشرات"); }
  }
  if (data !== account || !studio.central?.verified) return;
  modal(
    studio.central.title || "الإدارة المركزية",
    summary +
    group("السفراء", presence +
      panel("central","أداء السفراء","chart-column","المؤشرات والنشاط")+
      panel("grants","الصلاحيات","users","إدارة صلاحيات السفراء")) +
    group("المحتوى",
      (can("content") ? feature("مراجعة المحتوى","النصوص والمهام والمشاركة","file-check",()=>content()) : "")+
      panel("studio","استوديو أثر","palette")) +
    group("العمل الميداني",
      panel("boxes","الصناديق","gift")+panel("follow-up","المتابعة","bell")+
      panel("missions","المهام","list-checks")+panel("competitions","المسابقات","trophy"))+
    group("المتجر",
      (a.pointTiers ? feature("فئات النقاط","تعديل نقاط الفئات وعرض منتجاتها","layers",tiers) : "")+
      panel("products","المنتجات","shopping-bag")+panel("orders","الطلبات","package"))+
    group("الإدارة",panel("settings","الإعدادات","settings")+panel("audit","سجل الإدارة","history"))+
    '<a class="btn" href="/mobile-console/console">فتح لوحة الإدارة المركزية</a>',
  );
}
async function tiers() {
  const result = await api(central + "products/tiers");
  modal(
    "فئات النقاط",
    result.tiers
      .map((t) =>
        card(
          "<h3>الفئة " +
            esc(
              {
                bronze: "البرونزية",
                silver: "الفضية",
                gold: "الذهبية",
                diamond: "الماسية",
              }[t.tier] || t.tier,
            ) +
            "</h3><details><summary>المنتجات · " +
            t.items.length +
            "</summary>" +
            t.items
              .map(
                (i) =>
                  "<p>" +
                  esc(i.name) +
                  " · " +
                  num(i.points) +
                  (i.custom ? " (مخصص)" : "") +
                  "</p>",
              )
              .join("") +
            "</details>" +
            form(
              field(
                "عدد النقاط",
                "points",
                "number",
                t.points,
                'min="1" required',
              ),
              "حفظ الفئة",
              async (v) => {
                if (
                  !confirm("تطبيق السعر الجديد على منتجات الفئة غير المخصصة؟")
                )
                  return;
                await api(central + "products/tiers", {
                  tier: t.tier,
                  version: t.version,
                  points: +v.points,
                });
                await tiers();
                note("تم الحفظ");
              },
            ),
        ),
      )
      .join(""),
  );
}
async function content(section = "copy", page = 0) {
  if (!studio.central?.verified) return admin();
  const x = await api(central + "content/" + section + "/" + page);
  modal(
    "مراجعة المحتوى",
    '<select id="sections">' +
      x.sections
        .map(
          (t) =>
            `<option value="${esc(t.id)}" ${t.id === section ? "selected" : ""}>${esc(t.title)}</option>`,
        )
        .join("") +
      '</select><input id="find" type="search" placeholder="بحث في القسم"><div id="items" class="stack"></div>' +
      (page ? btn("السابق", () => content(section, page - 1), "btn alt") : "") +
      (x.hasMore ? btn("المزيد", () => content(section, page + 1)) : ""),
  );
  $("#sections").onchange = (e) => content(e.target.value);
  const show = () => {
    const rows = x.items.filter((i) =>
      (i.group + i.label + i.value).includes($("#find").value),
    );
    $("#items").innerHTML =
      rows
        .map((i) =>
          feature(
            i.label,
            i.group + " · " + (i.reviewed ? "معتمد" : "بانتظار الاعتماد"),
            i.reviewed ? "check" : "pencil",
            () =>
              modal(
                "اعتماد المحتوى",
                form(
                  "<h3>" +
                    esc(i.label) +
                    '</h3><textarea name="value" rows="6">' +
                    esc(i.value) +
                    "</textarea>",
                  "حفظ واعتماد",
                  async (v) => {
                    await api(central + "content", {
                      ...v,
                      previous: i.value,
                      id: i.id,
                      revision: i.revision,
                    });
                    await content(section, page);
                    note("تم الاعتماد");
                  },
                ) + btn("رجوع", () => content(section, page), "btn alt"),
              ),
          ),
        )
        .join("") || "لا توجد نتائج";
    paint();
    clean();
  };
  $("#find").oninput = show;
  show();
}
function radio() {
  const a = $("audio"),
    u =
      "https://live.kwikmotion.com/sbrksaquranradiolive/srpksaquranradio/playlist.m3u8";
  modal(
    "إذاعة القرآن الكريم",
    card(
      "<h2>إذاعة القرآن من الرياض</h2><p>هيئة الإذاعة والتلفزيون · بث مباشر</p>" +
        btn(
          a.paused ? "استمع الآن" : "إيقاف البث",
          async () => {
            if (!a.paused) {
              a.pause();
              a.hls?.destroy();
              a.hls = null;
              a.removeAttribute("src");
              a.load();
            } else {
              if (a.canPlayType("application/vnd.apple.mpegurl")) a.src = u;
              else {
                if (!window.Hls)
                  await new Promise((resolve, reject) => {
                    const s = document.createElement("script");
                    s.src = assets + "hls.min.js";
                    s.onload = resolve;
                    s.onerror = () => reject(Error("تعذّر تحميل المشغل"));
                    document.head.append(s);
                  });
                a.hls?.destroy();
                a.hls = new Hls({ enableWorker: false });
                a.hls.loadSource(u);
                a.hls.attachMedia(a);
              }
              await a.play();
            }
            render();
            if (sheet.open) radio();
          },
          "btn",
          a.paused ? "play" : "pause",
        ),
    ),
  );
}
let pdf,
  index,
  verses,
  readerID = 0;

function partMask() {
  const saved = localStorage[local("partMask")];
  // Earlier Android builds only counted completed parts.
  return saved == null
    ? 2 ** Math.min(30, +localStorage[local("parts")] || 0) - 1
    : Number(saved) & 0x3fffffff;
}
function partAction(part, after) {
  const bit = 1 << (part - 1);
  return partMask() & bit
    ? "<small>الجزء " + part + " مكتمل ✓</small>"
    : btn(
        "أتممت الجزء " + part,
        () => {
          localStorage[local("partMask")] = partMask() | bit;
          return after();
        },
        "btn alt",
      );
}
async function reading() {
  const k = local("page");
  if (!index) index = await json(assets + "Quran-Index.json");
  const page = Number(localStorage[k]) || 1,
    mask = partMask(),
    count = index.parts.filter((t) => mask & (1 << (t.id - 1))).length;
  const locate = (start) => index.pageStarts.filter((v) => v <= start).length;
  modal(
    "ختمة رمضان",
    heading("ختمة رمضان","المصحف الكامل ومتابعة القراءة","book-open") + card(
      "<h3>وردك اليومي</h3>" +
        meter(count, 30) +
        "أتممت " +
        count +
        " من 30 جزءًا" +
        btn("متابعة القراءة · صفحة " + page, () => read(page),"feature resume","book-marked"),
    ) +
      '<details><summary>انتقل لصفحة</summary>' + form(
        field("انتقل لصفحة", "p", "number", page, 'min="1" max="604" required'),
        "فتح المصحف",
        (v) => read(+v.p),
      ) +
      '</details><div class="grid chapters">' +
      btn("الأجزاء", () => show(false), "btn alt") +
      btn("السور", () => show(true), "btn alt") +
      '</div><input type="search" id="surahSearch" placeholder="ابحث باسم السورة" hidden><div class="stack" id="bookList"></div>' +
      btn(
        "بداية ختمة جديدة",
        () => {
          if (confirm("تصفير تقدم الختمة؟")) {
            localStorage[k] = 1;
            localStorage[local("partMask")] = 0;
            return reading();
          }
        },
        "btn alt",
      ) +
      link(
        "مصحف المدينة · مجمع الملك فهد",
        "https://qurancomplex.gov.sa/mushaf-printing",
      ) +
      link(
        "فهرس السور والأجزاء · تنزيل",
        "https://tanzil.net/docs/Quran_Metadata",
      ),
  );
  const query = $("#surahSearch");
  function show(surahs) {
    query.hidden = !surahs;
    sheet.querySelectorAll(".chapters button").forEach((button,i)=>{
      button.classList.toggle("alt", Boolean(i)!==surahs);
      button.setAttribute("aria-pressed",String(Boolean(i)===surahs));
    });
    $("#bookList").innerHTML = surahs
      ? index.surahs
          .filter((t) =>
            normalizeQuery(t.name).includes(normalizeQuery(query.value)),
          )
          .map((t) =>
            feature("سورة " + t.name, t.count + " آية", "book-open", () =>
              read(locate(t.start)),
            ),
          )
          .join("") || empty("لا توجد سورة بهذا الاسم.")
      : index.parts
          .map((t) => {
            const done = mask & (1 << (t.id - 1));
            return (
              '<div class="row">' +
              feature(
                "الجزء " + t.id,
                done ? "مكتمل" : "اقرأ الجزء",
                done ? "check" : "book-open",
                () => read(locate(t.start)),
              ) +
              btn(
                (done ? "إلغاء إتمام الجزء " : "إتمام الجزء ") + t.id,
                () => {
                  localStorage[local("partMask")] =
                    partMask() ^ (1 << (t.id - 1));
                  const y = sheet.scrollTop;
                  reading().then(() => (sheet.scrollTop = y));
                },
                "round",
                done ? "circle-check" : "circle",
              ) +
              "</div>"
            );
          })
          .join("");
    paint();
    clean();
  }
  query.oninput = () => show(true);
  show(false);
}
async function read(p) {
  const id = ++readerID,
    k = local("page"),
    verse = index.pageStarts[p - 1];
  const title =
    index.surahs.filter((s) => s.start <= verse).at(-1).name + " · " + p;
  modal(
    "المصحف",
    '<div class="paper"><small>جارٍ فتح المصحف…</small><canvas id="page"></canvas></div><div class="reader-controls">' +
      (p > 1 ? btn("السابقة", () => read(p - 1), "round","chevron-right") : "<span></span>") +
      btn("الصفحة "+num(p)+" من ٦٠٤", reading, "link") +
      (p < 604 ? btn("التالية", () => read(p + 1),"round","chevron-left") : "<span></span>") +
      "</div>",
  );
  const paper = $(".paper");
  paper.setAttribute("aria-label",title);
  sheet.querySelector(".bar").insertAdjacentHTML("beforeend",btn("الفهرس",reading,"round","list"));
  paint();
  paper.onclick = () => paper.classList.toggle("zoom");
  let x;
  paper.ontouchstart = (e) => (x = e.touches[0].clientX);
  paper.ontouchend = (e) => {
    const dx = e.changedTouches[0].clientX - x;
    if (
      !paper.classList.contains("zoom") &&
      Math.abs(dx) > 80 &&
      p + Math.sign(dx) > 0 &&
      p + Math.sign(dx) <= 604
    )
      read(p + Math.sign(dx));
  };
  try {
    if (!pdf) {
      const lib = await import(assets + "pdf.min.mjs");
      lib.GlobalWorkerOptions.workerSrc = assets + "pdf.worker.min.mjs";
      pdf = await lib.getDocument({
        url: assets + "MadinahMushaf-Hafs.pdf",
        disableAutoFetch: true,
        disableStream: true,
        isEvalSupported: false,
      }).promise;
    }
    if (id !== readerID || !paper.isConnected) return;
    if (pdf.numPages !== 604) throw Error();
    const page = await pdf.getPage(p),
      canvas = paper.querySelector("canvas"),
      viewport = page.getViewport({
        scale: 1100 / page.getViewport({ scale: 1 }).width,
      });
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport })
      .promise;
    page.cleanup();
    paper.querySelector("small").remove();
  } catch {
    if (!verses)
      verses = (await (await fetch(assets + "Quran-Uthmani.txt")).text())
        .split("\n")
        .filter((s) => /^\d+\|/.test(s));
    if (verses.length !== 6236) throw Error("تعذّر فتح المصحف");
    paper.innerHTML =
      '<div style="font:24px/2.1 serif">' +
      verses
        .slice(verse - 1, (index.pageStarts[p] || 6237) - 1)
        .map((row) => {
          const [, n, t] = row.split("|");
          return esc(t) + " ﴿" + num(n) + "﴾";
        })
        .join(" ") +
      "</div>";
  }
  if (id === readerID && paper.isConnected) {
    localStorage[k] = p;
    const first = index.parts.filter((t) => t.start <= verse).at(-1).id;
    const last = index.parts
      .filter((t) => t.start <= (index.pageStarts[p] || 6237) - 1)
      .at(-1).id;
    const actions = document.createElement("details");
    actions.innerHTML =
      "<summary>خيارات المصحف</summary>" +
      stack(
        btn("تكبير الصفحة", () => paper.classList.toggle("zoom"), "btn alt") +
          form(
            field(
              "انتقل إلى صفحة",
              "page",
              "number",
              p,
              'min="1" max="604" required',
            ),
            "انتقال",
            (v) => read(+v.page),
          ) +
          index.parts
            .filter((t) => t.id >= first && t.id <= last)
            .map((t) => partAction(t.id, () => read(p)))
            .join(""),
      );
    paper.parentNode.append(actions);
  }
}
async function disablePush() {
  if (!("serviceWorker" in navigator) || !window.PushManager) return;
  const r = await navigator.serviceWorker.getRegistration("/");
  const s = await r?.pushManager.getSubscription();
  if (!s) return;
  await s.unsubscribe();
  await json("/api/push/unsubscribe", { endpoint: s.endpoint });
}
function offerNotifications(account) {
  if (!data || data.profile.id !== account || cfg.reviewMode || !cfg.enabled ||
      !window.PushManager || !window.Notification || !navigator.serviceWorker ||
      Notification.permission !== "default") return;
  if (sheet.open) {
    sheet.addEventListener("close", () => offerNotifications(account), {once:true});
    return;
  }
  notificationSettings(true).catch(() => {});
}
async function notificationSettings(invite = false) {
  invite = invite === true;
  if (!window.PushManager || !window.Notification)
    return note("التنبيهات غير مدعومة على هذا الجهاز");
  const account = data?.profile.id;
  const r = await navigator.serviceWorker.ready;
  const prior = await r.pushManager.getSubscription();
  if (!data || data.profile.id !== account) return;
  if (invite && (prior || Notification.permission !== "default")) return;
  if (invite && sheet.open) return offerNotifications(account);
  modal(
    invite ? "تفعيل الإشعارات" : "التنبيهات",
    empty(invite ? "فعّل الإشعارات لتصلك تذكيرات أثر على جوالك حتى والتطبيق مغلق." : "استقبل إشعارات منصة نقاط الأثر على جوالك.") +
      (prior && Notification.permission === "granted" ? btn("إرسال إشعار تجريبي", async () => {
        await json(base + "subscribe", { subscription: prior.toJSON(), test: true });
        note("قُبل طلب الإرسال، تحقق من إشعارات جهازك");
      }, "btn alt") : "") +
      btn(prior ? "إيقاف تنبيهات الجهاز" : invite ? "تفعيل الإشعارات" : "تفعيل التنبيهات", async () => {
        if (prior) {
          await disablePush();
          closeSheet();
          note("توقفت التنبيهات");
          return;
        }
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          if (invite) closeSheet();
          if (permission === "denied") note("يمكنك تفعيل الإشعارات من إعدادات الجهاز");
          return;
        }
        const { key } = await json("/api/push/public-key");
        if (!key) throw Error("التنبيهات غير متاحة حاليًا");
        const sub = await r.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key,
        });
        try {
          await json(base + "subscribe", { subscription: sub.toJSON() });
        } catch (e) {
          await sub.unsubscribe();
          throw e;
        }
        closeSheet();
        note("تم تفعيل التنبيهات");
      }) + (invite ? btn("لاحقًا", closeSheet, "btn alt") : ""),
  );
}

async function openService(service) {
  modal(service.title, '<div id="service-view" aria-live="polite"></div>');
  const panel = $("#service-view");
  let busy = false;
  async function step(values) {
    if (busy || !panel.isConnected) return;
    busy = true;
    panel.setAttribute("aria-busy","true");
    try {
      const response = await api(amb+"service", {...values, service:service.id}, crypto.randomUUID());
      if (!panel.isConnected) return;
      const frame = document.createElement("iframe");
      frame.title = service.title;
      frame.style.cssText = "width:100%;height:65dvh;border:none";
      frame.setAttribute("sandbox","allow-same-origin allow-forms");
      frame.onload = () => {
        const doc = frame.contentDocument;
        if (!doc) return;
        doc.addEventListener("submit", event => {
          event.preventDefault();
          const payload = Object.fromEntries(new FormData(event.target,event.submitter));
          step(payload);
        });
      };
      frame.srcdoc = '<meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;; img-src data:; form-action &apos;none&apos;; base-uri &apos;none&apos;">' + response.html;
      panel.replaceChildren(frame);
    } catch (err) { note(err.message); }
    finally { busy = false; panel.removeAttribute("aria-busy"); }
  }
  await step({});
}
