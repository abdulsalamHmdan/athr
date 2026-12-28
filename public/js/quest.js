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
    Number(v || 0).toLocaleString("en-US", { maximumFractionDigits: 2 }),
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
  for (const k of buttons.keys())
    if (!document.querySelector('[data-action="' + k + '"]')) buttons.delete(k);
}
function closeSheet() {
  stopSheet();
  stopSheet = () => {};
  clearTimeout(timer);
  sheet.close();
  sheet.innerHTML = "";
  sheet.className = "";
  clean();
}
function modal(title, html) {
  closeSheetBeforeRender();
  sheet.innerHTML =
    `<div class="row"><h2>${text(title)}</h2>${btn("إغلاق", closeSheet, "round", "x")}</div>` +
    stack(html);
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
  const a = $("audio");
  a.pause();
  a.hls?.destroy();
  a.hls = null;
  a.removeAttribute("src");
  a.load();
  theme("oasis");
  search = "";
  filter = "الكل";
  data = null;
  studio = {};
  opened = false;
  closeSheet();
  nav.innerHTML = head.innerHTML = "";
  main.innerHTML =
    `<div class="center"><img src="/img/athar-192.png" width="88" alt=""><h1>أثر</h1><p>تابع صناديقك وتبرعاتك ومهامك.</p></div>` +
    card(
      "<h2>تسجيل الدخول</h2>" +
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
          "متابعة",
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
  $("select").onchange = (e) =>
    ($("#password").innerHTML =
      e.target.value === "password"
        ? field("كلمة المرور", "password", "password")
        : "");
  clean();
}
async function signIn(path, body) {
  const r = await json(host + "/v1/auth/" + path, body);
  await json(base + "session", { accessToken: r.accessToken });
  closeSheet();
  await load();
  if (!data.profile.appearance) appearance();
  if (r.referralAccepted) note("تم ربط الدعوة بنجاح");
}
async function load() {
  const [d, s] = await Promise.all([
    api(amb + "dashboard"),
    api(amb + "studio"),
  ]);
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
  if (!opened) {
    opened = true;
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
  main.innerHTML =
    { home, missions, game: games, boxes, store }[tab]?.() ||
    custom(studio.layout.pages.find((p) => p.id === tab));
  paint();
  clean();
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
  card("<small>" + esc(title) + "</small><h2>" + num(v) + "</h2>");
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
      stat("نقاط المكافآت", p.rewardPoints) +
      stat("بذور اللعب", p.gameSeeds) +
      "</div>",
    mission: () =>
      cfg.missionsEnabled && data.missions.length
        ? feature(
            "مهامك",
            data.missions.find((m) => m.state !== "claimed")?.title ||
              "أنجزت مهامك",
            "list-checks",
            () => go("missions"),
          )
        : "",
    impact: () =>
      feature(
        "ملخص أثرك",
        num(i.totalRaised) + " ر.س · " + num(i.donors) + " متبرع",
        "chart-no-axes-combined",
        () => story(0),
      ),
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
      btn("إيقاف مؤقت", () => clearTimeout(timer), "link"),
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
function profile() {
  const p = data.profile;
  modal(
    "حسابي",
    card(
      "<h2>" +
        esc(p.name) +
        "</h2>" +
        meter(p.levelProgress, 1) +
        "المستوى " +
        num(p.level),
    ) +
      adminEntry("profile") +
      feature("خصّص مظهر أثر", "ألوان التطبيق", "palette", () => appearance()) +
      feature("دعوة سفير", "شارك رابطك وكود دعوتك", "send", invite) +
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
      btn("تحديث بياناتي", () => changed("تم التحديث"), "btn alt") +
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
    card('<div class="center big">أثر</div>') +
      '<h3>لون التطبيق</h3><div class="grid">' +
      Object.entries(tones)
        .map(
          ([k, v]) =>
            `<button class="btn" style="background:#${v[1]}" ${bind(() => appearance(k, launcher))}>${color === k ? "✓ " : ""}${v[0]}</button>`,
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
        await api(amb + "appearance", {
          color,
          icon: data.profile.appearance?.icon || "leaf",
        });
        document.cookie =
          "atharIcon=" +
          launcher +
          "; Max-Age=31536000; Path=/; SameSite=Lax; Secure";
        await changed("تم حفظ المظهر");
      }),
  );
  theme(color);
  stopSheet = () => theme(data.profile.appearance?.color);
}
function missions() {
  if (!cfg.missionsEnabled) return empty("المهام متوقفة حاليًا");
  const list = data.missions;
  return (
    (studio.central?.contentApprover
      ? feature(
          "مراجعة المحتوى",
          "اعتماد نصوص أثر حسب القسم",
          "file-check",
          () => content(),
        )
      : "") +
    (data.followUp?.assigned || [])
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
              () => go(t.boxID ? "boxes" : "missions"),
              "btn alt",
            ),
        ),
      )
      .join("") +
    (list.length
      ? list
          .map((m) =>
            card(
              '<div class="row"><h3>' +
                esc(m.title) +
                '</h3><span class="pill">' +
                num(m.rewardPointBonus) +
                " نقطة</span></div><p>" +
                esc(m.detail) +
                "</p>" +
                meter(m.progress, m.target) +
                num(m.progress) +
                " / " +
                num(m.target) +
                " · " +
                num(m.seedReward) +
                " بذرة" +
                (m.state === "claimed"
                  ? "<b>تم الاستلام ✓</b>"
                  : m.state === "completed"
                    ? btn("استلام المكافأة", async () => {
                        await api(amb + "missions/claim", { missionID: m.id });
                        await changed("تم الاستلام");
                      })
                    : btn(
                        m.actionTitle || "ابدأ",
                        () =>
                          m.kind === "shareGeneralLink"
                            ? share()
                            : m.kind === "createMemorialBox"
                              ? createBox()
                              : go(m.kind === "playPuzzle" ? "game" : "boxes"),
                        "btn alt",
                      )),
            ),
          )
          .join("")
      : empty("لا توجد مهام حاليًا"))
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
                    "نتيجة المتابعة",
                    "note",
                    "text",
                    "",
                    'required minlength="3" maxlength="500"',
                  ),
                  "إغلاق المتابعة",
                  async (v) => {
                    await api(amb + "follow-ups/" + t.id, {
                      ...v,
                      action: "close",
                    });
                    await changed("تم إغلاق المتابعة");
                  },
                )
              : btn("قبول المتابعة", async () => {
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
const status = (b) =>
  b.state === "completed" || (b.raised >= b.target && b.target > 0)
    ? "مكتمل"
    : b.state === "pendingReview"
      ? "قيد التأكيد"
      : b.state === "paused"
        ? "متوقف"
        : { needsActivation: "يحتاج تنشيط", paused: "متوقف" }[b.activity] ||
          "نشط";
function boxes() {
  const counts = [
    "الكل",
    "نشط",
    "يحتاج تنشيط",
    "متوقف",
    "مكتمل",
    "قيد التأكيد",
  ];
  return (
    adminEntry("boxes") +
    (cfg.boxesEnabled
      ? btn("صندوق جديد", () => createBox(), "btn", "plus")
      : empty("إنشاء الصناديق متوقف حاليًا")) +
    feature(
      "الفرص",
      data.opportunities?.length
        ? data.opportunities.length + " فرص لصناديقك"
        : "فرص مبنية على نشاط صناديقك",
      "sparkles",
      ideas,
    ) +
    '<div class="strip">' +
    counts
      .map((x) =>
        btn(
          x +
            " " +
            data.boxes.filter((b) => x === "الكل" || status(b) === x).length,
          () => {
            filter = x;
            render();
          },
          filter === x ? "active" : "",
        ),
      )
      .join("") +
    '</div><input id="search" type="search" placeholder="ابحث باسم الصندوق" value="' +
    esc(search) +
    '"><div class="stack" id="results">' +
    boxList() +
    "</div>"
  );
}
function boxList() {
  return (
    data.boxes
      .filter(
        (b) =>
          (filter === "الكل" || status(b) === filter) &&
          (b.title + " " + b.deceasedName).includes(search),
      )
      .map((b) =>
        card(
          '<div class="row"><h3>' +
            esc(b.title) +
            '</h3><span class="pill">' +
            status(b) +
            "</span></div><p>" +
            esc(b.deceasedName) +
            "</p>" +
            meter(b.raised, b.target) +
            "<b>" +
            num(b.raised) +
            " من " +
            num(b.target) +
            " ر.س</b><small>" +
            num(b.donors) +
            " متبرع · المتبقي " +
            num(Math.max(0, b.target - b.raised)) +
            " ر.س</small>" +
            (b.state === "active" &&
            b.raised < b.target &&
            !b.id.startsWith("athar-preview-")
              ? btn("مشاركة الصندوق", () => share(b), "btn alt", "share-2") +
                link("فتح الصندوق", b.shareURL)
              : ""),
        ),
      )
      .join("") || empty("لا توجد صناديق بهذا الوصف")
  );
}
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
    ) + btn("صندوق جديد", () => createBox()),
  );
}
function ideas() {
  modal(
    "الفرص",
    (data.opportunities || [])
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
                ? btn("إنشاء للمستفيد نفسه", () => createBox(o))
                : o.kind === "review"
                  ? link("تواصل مع الدعم", cfg.supportURL)
                  : b && b.state === "active"
                    ? btn("مشاركة الرسالة", () => share(b, o.message))
                    : ""),
        );
      })
      .join("") || empty("لا توجد فرص جديدة الآن"),
  );
}
function createBox(o) {
  if (!cfg.boxesEnabled || !cfg.boxProducts?.length)
    return note("إنشاء الصناديق غير متاح");
  const products = cfg.boxProducts,
    key = crypto.randomUUID();
  modal(
    "صندوق جديد",
    form(
      '<label>المشروع<select name="productID" id="product">' +
        products
          .map(
            (p) =>
              `<option value="${Number(p.id)}" ${p.id === o?.productID ? "selected" : ""}>${esc(p.name)}</option>`,
          )
          .join("") +
        '</select></label><label>المستهدف<select name="target" id="target"></select></label>' +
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
            )),
      "إنشاء الصندوق",
      async (v) => {
        const b = await api(
          amb + "boxes",
          {
            ...v,
            target: +v.target,
            productID: +v.productID,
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
  const update = () =>
    ($("#target").innerHTML = products
      .find((p) => +p.id === +$("#product").value)
      .amounts.map(
        (x) =>
          `<option value="${Number(x)}" ${o?.target === x ? "selected" : ""}>${num(x)} ر.س</option>`,
      )
      .join(""));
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
    card(
      "<small>رصيدك المتاح</small><h1>" +
        num(data.profile.rewardPoints) +
        " نقطة</h1>" +
        btn("طلباتي", orders, "btn alt", "package"),
    ) +
    (!cfg.storeEnabled ? empty("استبدال النقاط متوقف حاليًا") : "") +
    '<div class="grid">' +
    data.products
      .map((p) =>
        card(
          (url(p.imageURL)
            ? '<img class="product" loading="lazy" src="' +
              url(p.imageURL) +
              '" alt="">'
            : icon("gift")) +
            "<h3>" +
            esc(p.name) +
            "</h3><b>" +
            num(p.pointCost) +
            " نقطة</b>" +
            btn("التفاصيل", () => product(p), "btn alt"),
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
  const rows = await api(amb + "store/orders");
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
  const p = await api(amb + "progress");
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
  const a = await api(central + "access");
  modal(
    studio.central.title || "الإدارة المركزية",
    (a.owner || a.scopes.includes("content")
      ? feature(
          "مراجعة المحتوى",
          "النصوص والمهام والمشاركة",
          "file-check",
          () => content(),
        )
      : "") +
      (a.pointTiers
        ? feature(
            "فئات النقاط",
            "تعديل نقاط الفئات وعرض منتجاتها",
            "layers",
            tiers,
          )
        : "") +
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
async function reading() {
  const k = local("page"),
    done = local("parts");
  if (!index) index = await json(assets + "Quran-Index.json");
  const page = Number(localStorage[k]) || 1,
    parts = Number(localStorage[done]) || 0;
  const locate = (start) => index.pageStarts.filter((v) => v <= start).length;
  modal(
    "ختمة رمضان",
    card(
      "<h3>وردك اليومي</h3>" +
        meter(parts, 30) +
        "أتممت " +
        parts +
        " من 30 جزءًا" +
        btn("متابعة القراءة · صفحة " + page, () => read(page)) +
        btn(
          "تسجيل إتمام جزء",
          () => {
            localStorage[done] = Math.min(30, parts + 1);
            reading();
          },
          "btn alt",
        ),
    ) +
      form(
        field("انتقل لصفحة", "p", "number", page, 'min="1" max="604" required'),
        "فتح المصحف",
        (v) => read(+v.p),
      ) +
      '<select id="surah"><option>السور والأجزاء</option>' +
      index.surahs
        .map(
          (s) => `<option value="${locate(s.start)}">${esc(s.name)}</option>`,
        )
        .join("") +
      index.parts
        .map((s) => `<option value="${locate(s.start)}">الجزء ${s.id}</option>`)
        .join("") +
      "</select>" +
      btn(
        "بداية ختمة جديدة",
        () => {
          if (confirm("تصفير تقدم الختمة؟")) {
            localStorage[k] = 1;
            localStorage[done] = 0;
            reading();
          }
        },
        "btn alt",
      ) +
      link(
        "مصحف المدينة · مجمع الملك فهد",
        "https://qurancomplex.gov.sa/mushaf-printing",
      ),
  );
  $("#surah").onchange = (e) => {
    if (+e.target.value) read(+e.target.value);
  };
}
async function read(p) {
  const id = ++readerID,
    k = local("page"),
    verse = index.pageStarts[p - 1];
  const title =
    index.surahs.filter((s) => s.start <= verse).at(-1).name + " · " + p;
  modal(
    title,
    '<div class="paper"><small>جارٍ فتح المصحف…</small><canvas id="page"></canvas></div><div class="row">' +
      (p > 1 ? btn("السابقة", () => read(p - 1), "btn alt") : "") +
      btn("الفهرس", reading, "btn alt") +
      (p < 604 ? btn("التالية", () => read(p + 1)) : "") +
      "</div>",
  );
  const paper = $(".paper");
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
  if (id === readerID && paper.isConnected) localStorage[k] = p;
}
async function disablePush() {
  if (!("serviceWorker" in navigator) || !window.PushManager) return;
  const r = await navigator.serviceWorker.getRegistration("/");
  const s = await r?.pushManager.getSubscription();
  if (!s) return;
  await s.unsubscribe();
  await json("/api/push/unsubscribe", { endpoint: s.endpoint });
}
async function notificationSettings() {
  if (!window.PushManager || !window.Notification)
    return note("التنبيهات غير مدعومة على هذا الجهاز");
  const r = await navigator.serviceWorker.ready;
  const prior = await r.pushManager.getSubscription();
  modal(
    "التنبيهات",
    empty("استقبل إشعارات منصة نقاط الأثر على جوالك.") +
      btn(prior ? "إيقاف تنبيهات الجهاز" : "تفعيل التنبيهات", async () => {
        if (prior) {
          await disablePush();
          closeSheet();
          note("توقفت التنبيهات");
          return;
        }
        if ((await Notification.requestPermission()) !== "granted")
          throw Error("اسمح بالتنبيهات من إعدادات الجهاز");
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
      }),
  );
}
