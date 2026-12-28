"use strict";
const levels = [
    {
      title: "أول قطرة",
      size: 5,
      path: [20, 21, 16, 11, 12, 13, 8, 3],
      scramble: [1, 2, 3, 1, 2, 1],
      time: 75,
    },
    {
      title: "غصن جديد",
      size: 5,
      path: [24, 19, 18, 17, 12, 7, 6, 1],
      scramble: [3, 1, 2, 3, 2, 1],
      time: 72,
    },
    {
      title: "الدرب الأخضر",
      size: 5,
      path: [20, 15, 10, 11, 6, 7, 12, 17, 18, 13, 8, 3],
      scramble: [1, 3, 2, 1, 2, 3, 1, 2, 1, 3],
      time: 88,
    },
    {
      title: "ظل النخلة",
      size: 5,
      path: [0, 5, 6, 11, 16, 17, 18, 23, 24],
      scramble: [2, 1, 3, 1, 2, 3, 1],
      time: 78,
    },
    {
      title: "منعطف الوادي",
      size: 5,
      path: [24, 23, 18, 13, 12, 11, 16, 15, 10, 5, 0],
      scramble: [1, 2, 3, 2, 1, 3, 2, 1, 3],
      time: 84,
    },
    {
      title: "عين الماء",
      size: 5,
      path: [4, 9, 8, 7, 12, 11, 16, 21, 20],
      scramble: [3, 2, 1, 3, 1, 2, 3],
      time: 76,
    },
    {
      title: "ثلاث نخلات",
      size: 5,
      path: [20, 21, 16, 17, 12, 7, 8, 13, 18, 19, 14, 9, 4],
      scramble: [1, 3, 2, 1, 2, 3, 1, 3, 2, 1, 3],
      time: 96,
    },
    {
      title: "مجرى بعيد",
      size: 5,
      path: [0, 1, 6, 7, 12, 13, 8, 9, 14, 19, 24],
      scramble: [2, 1, 3, 2, 1, 3, 2, 1, 3],
      time: 85,
    },
    {
      title: "قلب الواحة",
      size: 5,
      path: [22, 17, 16, 11, 6, 7, 8, 13, 18, 19, 14, 9, 4],
      scramble: [1, 2, 3, 1, 3, 2, 1, 2, 3, 1, 2],
      time: 92,
    },
    {
      title: "ماء ونور",
      size: 5,
      path: [2, 7, 6, 11, 10, 15, 20, 21, 22, 17, 18, 13, 8, 3],
      scramble: [3, 1, 2, 3, 1, 2, 1, 3, 2, 1, 3, 2],
      time: 100,
    },
    {
      title: "الجدول الكبير",
      size: 5,
      path: [24, 23, 18, 17, 22, 21, 16, 11, 12, 7, 8, 13, 14, 9, 4],
      scramble: [1, 2, 3, 1, 2, 3, 2, 1, 3, 2, 1, 3, 2],
      time: 108,
    },
    {
      title: "الواحة العامرة",
      size: 5,
      path: [20, 15, 16, 21, 22, 17, 12, 11, 6, 7, 8, 13, 18, 19, 14, 9, 4],
      scramble: [2, 1, 3, 2, 1, 3, 1, 2, 3, 2, 1, 3, 2, 1, 3],
      time: 120,
    },
  ],
  bank = [
    [
      "ما المعنى الأقرب لكلمة «الأثر»؟",
      ["نتيجة يتركها عمل", "تاريخ العمل", "اسم العمل"],
      0,
      "الأثر هو ما يبقى أو ينتج عن العمل.",
    ],
    [
      "كيف تتأكد من وجهة رابط تبرع قبل مشاركته؟",
      [
        "أعتمد على صورة الإعلان",
        "أراجع الرابط عبر موقع الجهة الرسمي",
        "أعتمد على عدد المشاركات",
      ],
      1,
      "موقع الجهة الرسمي يتيح التحقق من الرابط والجهة المستفيدة.",
    ],
    [
      "صندوق هدفه ١٠٠٠ ريال، جُمع منه ٢٥٠. كم بقي لتحقيق الهدف؟",
      ["٥٠٠ ريال", "٨٥٠ ريالًا", "٧٥٠ ريالًا"],
      2,
      "المتبقي هو الهدف ناقص المبلغ المحصّل، أي ١٠٠٠ − ٢٥٠ = ٧٥٠ ريالًا.",
    ],
    [
      "أي إجراء يحفظ خصوصية المستفيد عند نشر رابط الصندوق؟",
      [
        "أشارك الرابط دون رقم جوال المستفيد",
        "أضع رقم جواله في العنوان",
        "أنشر البيانات في صورة مرفقة",
      ],
      0,
      "يمكن مشاركة رابط الصندوق من دون نشر بيانات المستفيد الشخصية.",
    ],
    [
      "أي مبلغ يمثّل نصف هدف قدره ١٢٠٠ ريال؟",
      ["٤٠٠ ريال", "٦٠٠ ريال", "٩٠٠ ريال"],
      1,
      "نصف ١٢٠٠ ريال يساوي ٦٠٠ ريال.",
    ],
  ];
function games() {
  const hero = cfg.gameEnabled
    ? `<button class="card hero" ${bind(stages)}><div class="row"><small>✦ لعبة مميزة</small>${icon("droplets")}</div><h1>مسار الماء</h1><p>أوصل الماء من المنبع إلى الشتلة عبر ١٢ مرحلة.</p><b>◀ العب الآن</b></button>`
    : "";
  return (
    "<div><h1>العب وتنافس</h1><p>ألعاب أثر ومسابقاته</p></div>" +
    hero +
    "<h2>المسابقات</h2>" +
    feature("مسابقة تدريبية", "اختبر معلوماتك في خمسة أسئلة", "brain", () =>
      quiz(),
    ) +
    (cfg.competitionsEnabled
      ? feature("مسابقات الأثر", "جدول المسابقات والنتائج", "trophy", schedule)
      : empty("المسابقات المباشرة غير متاحة حاليًا")) +
    (cfg.gameEnabled
      ? "<h2>ألعاب التدريب</h2>" +
        feature(
          "ذاكرة الواحة",
          "اعثر على البطاقات المتطابقة",
          "grid-2x2",
          memory,
        ) +
        feature(
          "ترتيب الإشارات",
          "احفظ الرموز وأعد ترتيبها",
          "list-ordered",
          sequence,
        ) +
        feature(
          "الرقم المطلوب",
          "اجمع الأرقام لبلوغ الهدف",
          "calculator",
          numbers,
        )
      : "")
  );
}
const states = {
  scheduled: "قريبًا",
  paused: "متوقفة مؤقتًا",
  live: "مباشر",
  question: "استقبال الإجابات",
  reveal: "الحل",
  calculating: "احتساب النتائج",
  published: "النتائج",
};
async function schedule() {
  const rows = await api("competitions/upcoming");
  modal(
    "مسابقات الأثر",
    rows
      .map((c) =>
        feature(
          c.title,
          [
            states[c.state],
            date(c.scheduledAt),
            num(c.rewardPool) + " نقطة",
            c.questionCount + " أسئلة",
          ].join(" · "),
          "trophy",
          () => contest(c.id),
        ),
      )
      .join("") || empty("لا توجد مسابقة مجدولة حاليًا"),
  );
}
async function contest(id) {
  const path = "competitions/" + id + "/";
  let active = true,
    waiting = false;
  async function act(route, v = {}) {
    waiting = true;
    clearTimeout(timer);
    try {
      await api(path + route, v);
    } finally {
      waiting = false;
      await sync();
    }
  }
  async function sync() {
    if (!active || waiting) return;
    const c = await api(path + "snapshot");
    if (!active || waiting) return;
    const q = c.question;
    let html = card(
      '<div class="row"><b>' +
        esc(states[c.state] || c.state) +
        "</b><small>" +
        num(c.participantCount) +
        " مشارك</small></div>",
    );
    if (c.joined && c.state === "scheduled")
      html += empty(
        "أنت في صالة الانتظار · تبدأ الجولة عند تشغيلها من المشرف.",
      );
    if (c.state === "calculating")
      html += empty("انتهت الأسئلة. تظهر النتائج بعد اعتمادها من المشرف.");
    if (!c.joined && ["scheduled", "question", "live"].includes(c.state))
      html += btn("انضم للمسابقة", () => act("join"));
    if (q)
      html += card(
        "<b>السؤال " +
          num(q.index) +
          " من " +
          num(c.questionCount) +
          " · " +
          Math.max(
            0,
            Math.ceil(
              (Date.parse(q.closesAt) - Date.parse(c.serverTime)) / 1000,
            ),
          ) +
          " ث</b><h3>" +
          esc(q.text) +
          "</h3>" +
          q.choices
            .map((x, i) =>
              q.answered || c.state !== "question"
                ? "<p>" +
                  (i === q.correctIndex ? "✓ " : "") +
                  esc(x) +
                  (i === q.selectedChoice ? " · إجابتك" : "") +
                  "</p>"
                : btn(
                    x,
                    () =>
                      act("questions/" + q.id + "/answers", { choiceID: i }),
                    "btn alt",
                  ),
            )
            .join("") +
          "<p>" +
          esc(q.explanation) +
          " " +
          esc(q.reference) +
          "</p>",
      );
    if (c.state === "published")
      html += card(
        "ترتيبك " +
          (c.rank || "—") +
          " · " +
          num(c.rewardPoints) +
          " نقطة" +
          (c.claimed
            ? "✓ تم الاستلام"
            : c.rewardPoints
              ? btn("استلام النقاط", async () => {
                  await api(path + "rewards/claim", {});
                  await changed("تم استلام النقاط");
                })
              : ""),
      );
    html += c.leaderboard
      .map(
        (r) =>
          '<div class="row"><b>' +
          num(r.rank) +
          " · " +
          esc(r.name) +
          "</b>" +
          num(r.score) +
          "</div>",
      )
      .join("");
    stopSheet = () => {};
    modal(c.title, html);
    stopSheet = () => (active = false);
    if (c.state !== "published")
      timer = setTimeout(() => sync().catch((e) => note(e.message)), 2200);
  }
  await sync();
}
function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function won(title, retry) {
  modal(
    "أحسنت!",
    card("<h2>" + esc(title) + "</h2>") +
      btn("جولة أخرى", retry) +
      btn("إنهاء", closeSheet, "btn alt"),
  );
}
function quiz(rows = shuffle(bank), i = 0, score = 0) {
  if (i === rows.length)
    return won(score + " من " + rows.length + " إجابات صحيحة", () => quiz());
  const [title, options, answer, why] = rows[i];
  modal(
    "مسابقة تدريبية",
    meter(i + 1, rows.length) +
      "<h2>" +
      text(title) +
      "</h2>" +
      options
        .map((o, k) =>
          btn(
            o,
            () =>
              modal(
                k === answer ? "إجابة صحيحة" : "الإجابة الصحيحة",
                card("<h3>" + text(options[answer]) + "</h3>" + text(why)) +
                  btn("متابعة", () =>
                    quiz(rows, i + 1, score + Number(k === answer)),
                  ),
              ),
            "btn alt",
          ),
        )
        .join(""),
  );
}
const marks = ["🌿", "💧", "🌙", "☀️"];
const board = (cols, rows) =>
  '<div class="board" style="grid-template-columns:repeat(' +
  cols +
  ',1fr)">' +
  rows.join("") +
  "</div>";
function memory() {
  const cards = shuffle([...marks, ...marks]),
    hits = new Set();
  let open = [],
    tries = 0;
  function draw() {
    if (hits.size === 8)
      return won("أكملت الجولة في " + tries + " محاولات", memory);
    modal(
      "ذاكرة الواحة",
      "الأزواج " +
        hits.size / 2 +
        " من 4 · المحاولات " +
        tries +
        board(
          4,
          cards.map((m, i) =>
            btn(
              hits.has(i) || open.includes(i) ? m : "؟",
              () => {
                if (open.length >= 2 || hits.has(i) || open.includes(i)) return;
                open.push(i);
                draw();
                if (open.length === 2) {
                  tries++;
                  timer = setTimeout(() => {
                    if (cards[open[0]] === cards[open[1]])
                      open.forEach((x) => hits.add(x));
                    open = [];
                    draw();
                  }, 750);
                }
              },
              hits.has(i) ? "on" : "",
            ),
          ),
        ),
    );
  }
  draw();
}
function sequence() {
  const pattern = shuffle(marks);
  let i = 0;
  function draw() {
    if (i === 4) return won("رتّبت الإشارات بشكل صحيح", sequence);
    modal(
      "ترتيب الإشارات",
      "اختر الرمز رقم " +
        (i + 1) +
        board(
          4,
          marks.map((m) =>
            btn(
              m,
              () => {
                if (m === pattern[i]) {
                  i++;
                  draw();
                } else {
                  i = 0;
                  show();
                }
              },
              "",
            ),
          ),
        ),
    );
  }
  function show() {
    modal(
      "احفظ الإشارات من اليسار",
      board(
        4,
        pattern.map((m) => "<button disabled>" + m + "</button>"),
      ) + btn("جاهز", draw),
    );
  }
  show();
}
function numbers() {
  const values = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6),
    target = shuffle(values)
      .slice(0, Math.random() < 0.5 ? 2 : 3)
      .reduce((a, b) => a + b),
    selected = new Set();
  function draw() {
    const total = [...selected].reduce((a, b) => a + b, 0);
    if (total === target) return won("بلغت الهدف " + target, numbers);
    modal(
      "الرقم المطلوب",
      "المجموع " +
        total +
        " من " +
        target +
        board(
          3,
          values.map((n) =>
            btn(
              n,
              () => {
                selected.has(n) ? selected.delete(n) : selected.add(n);
                draw();
              },
              selected.has(n) ? "on" : "",
            ),
          ),
        ) +
        (total > target
          ? "تجاوزت الهدف، أزل رقمًا"
          : "مجموع الأرقام يساوي الهدف"),
    );
  }
  draw();
}
function stages() {
  const g = data.gameProgress;
  modal(
    "مسار الماء",
    card(
      "أشجار الواحة · " +
        num(g.treesGrown) +
        "<br>المراحل المكتملة · " +
        num(g.totalPuzzlesSolved),
    ) +
      '<p>أوصل الماء من القطرة إلى الشجرة بتدوير الأنابيب</p><div class="grid">' +
      levels
        .map((l, i) =>
          i < g.unlockedLevel
            ? btn(
                i +
                  1 +
                  " · " +
                  l.title +
                  " " +
                  "★".repeat(g.bestStarsByLevel?.[i + 1] || 0),
                () =>
                  modal(
                    l.title,
                    btn("لعب هادئ", () => pipes(i, false)) +
                      btn(
                        "تحدّي الوقت · " + l.time + " ث",
                        () => pipes(i, true),
                        "btn alt",
                      ),
                  ),
                "btn alt",
              )
            : "<button disabled>🔒 " + esc(l.title) + "</button>",
        )
        .join("") +
      "</div>",
  );
}
function pipes(i, challenge) {
  const { size: n, path, scramble, time, title } = levels[i],
    start = Date.now(),
    delta = [-n, 1, n, -1],
    goal = path.at(-1);
  let moves = 0,
    hints = 0,
    optimal = 0;
  const rotate = (a) => a.map((x) => (x + 1) % 4),
    sorted = (a) => [...a].sort().join("");
  const cells = Array.from({ length: n * n }, (_, x) => {
    const j = path.indexOf(x),
      h = Math.floor(x / n) * 11 + (x % n) * 7 + (i + 1) * 5;
    if (j < 0) {
      let ports = [[0, 1], [0, 2], [0, 1, 3], [0, 1], [0, 2], []][h % 6];
      for (let z = 0; z < Math.floor(h / 3) % 4; z++) ports = rotate(ports);
      return { ports };
    }
    const correct = [path[j - 1], path[j + 1]]
      .filter((y) => y !== undefined)
      .map((y) => delta.indexOf(y - x));
    let ports = correct;
    if (correct.length === 2) {
      for (let z = 0; z < scramble[(j - 1) % scramble.length]; z++)
        ports = rotate(ports);
      for (let a = ports; sorted(a) !== sorted(correct); a = rotate(a))
        optimal++;
    }
    return { ports, correct: sorted(correct) };
  });
  const elapsed = () => Math.max(1, Math.floor((Date.now() - start) / 1000));
  async function draw(hint = -1) {
    const wet = new Set([path[0]]);
    for (const x of wet)
      for (const d of cells[x].ports) {
        const y = x + delta[d];
        if (
          Math.abs((y % n) - (x % n)) <= 1 &&
          cells[y]?.ports.includes((d + 2) % 4)
        )
          wet.add(y);
      }
    if (wet.has(goal)) {
      const sec = elapsed(),
        ratio = 1 - sec / time;
      const stars = challenge
        ? ratio >= 0.5 && !hints
          ? 3
          : ratio >= 0.18 && hints <= 1
            ? 2
            : 1
        : moves <= optimal + 3 && !hints
          ? 3
          : moves <= optimal + 10 && hints <= 2
            ? 2
            : 1;
      modal(
        "وصل الماء!",
        "<h1>" + "⭐".repeat(stars) + "</h1><p>جارٍ تسجيل المرحلة</p>",
      );
      const save = async () => {
        await api(amb + "game/completions", {
          level: i + 1,
          stars,
          elapsedSeconds: sec,
        });
        await load();
        won(title + " · " + "⭐".repeat(stars), stages);
      };
      try {
        await save();
      } catch (e) {
        modal(
          "تعذّر تسجيل المرحلة",
          empty(e.message) + btn("إعادة المحاولة", save),
        );
      }
      return;
    }
    modal(
      title,
      '<p id="moves">الحركات ' +
        moves +
        "</p>" +
        board(
          n,
          cells.map(
            ({ ports }, x) =>
              `<button aria-label="أنبوب ${x + 1}" class="${wet.has(x) ? "on" : ""}" style="${x === hint ? "outline:3px solid orange" : ""}" ${bind(
                () => {
                  if (ports.length < 2) return;
                  cells[x].ports = rotate(ports);
                  moves++;
                  return draw();
                },
              )}>${x === path[0] ? "💧" : x === goal ? "🌳" : `<svg viewBox="0 0 100 100">${ports.map((d) => `<path d="M50 50V0" transform="rotate(${90 * d} 50 50)" stroke="currentColor" stroke-width="15" stroke-linecap="round"/>`).join("")}</svg>`}</button>`,
          ),
        ) +
        btn(
          "تلميح",
          () => {
            hints++;
            return draw(
              path.find((x) => cells[x].correct !== sorted(cells[x].ports)),
            );
          },
          "btn alt",
        ),
    );
    if (challenge) {
      const tick = () => {
        if (elapsed() >= time)
          return modal(
            "انتهى الوقت",
            btn("أعد المحاولة", () => pipes(i, true)),
          );
        $("#moves").textContent =
          "المتبقي " + (time - elapsed()) + " ث · الحركات " + moves;
        timer = setTimeout(tick, 500);
      };
      tick();
    }
  }
  return draw();
}
const requested = new URLSearchParams(location.search).get("tab");
tab = { create: "boxes", funds: "boxes", prizes: "store" }[requested] || "home";
start().then(() => {
  if (data && requested === "create") createBox();
});
async function refresh() {
  if (document.hidden || !data || sheet.open) return;
  try {
    cfg = await api("config");
    await load();
  } catch (e) {
    if (e.status !== 401) note(e.message);
  }
}
setInterval(async () => {
  if (!document.hidden && data && !sheet.open)
    try {
      const s = await api(amb + "studio");
      if (
        JSON.stringify([studio.central, studio.layout, studio.copy]) !==
        JSON.stringify([s.central, s.layout, s.copy])
      ) {
        studio = s;
        render();
      }
    } catch {}
}, 30000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
