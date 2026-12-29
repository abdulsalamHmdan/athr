const express = require("express");
const router = express.Router();
const base = "https://radeef.zeyadalsaloum.sbs/athar";
const cookie = "__Host-atharAndroid";
const attrs = { secure: true, httpOnly: true, sameSite: "strict", path: "/" };
const tokenRE = /^[a-zA-Z0-9_-]{43}$/;
const policy =
  "default-src 'self'; script-src 'self' https://radeef.zeyadalsaloum.sbs/athar/js/ " +
  base +
  "/android-assets/; style-src 'self' https://radeef.zeyadalsaloum.sbs/athar/css/ 'unsafe-inline'; img-src 'self' https: data: blob:; connect-src 'self' " +
  base +
  "/ https://*.kwikmotion.com; worker-src 'self' blob:; media-src https: blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
router.use((req, res, next) => {
  res.set({
    "Cache-Control": "private, no-store",
    "Content-Security-Policy": policy,
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
  });
  if (
    req.method !== "GET" &&
    (req.method !== "POST" ||
      req.get("origin") !== "https://sfeer.site" ||
      !req.is("application/json"))
  )
    return res.sendStatus(403);
  next();
});
router.get("/run", (req, res) =>
  /iPhone|iPod|iPad/i.test(req.get("User-Agent"))
    ? res.redirect("https://apps.apple.com/sa/app/id6800576937")
    : res.render("android"),
);
router.post("/session", (req, res) => {
  const { accessToken } = req.body;
  if (typeof accessToken !== "string" || !tokenRE.test(accessToken))
    return res.sendStatus(400);
  res.cookie(cookie, accessToken, { ...attrs, maxAge: 7 * 86400000 }).json({});
});
router.get(
  /^\/assets\/(js\/athar-(admin|central|studio)\.js|css\/(base|athar-(admin|central|studio))\.css)$/,
  (req, res) => res.redirect(base + "/" + req.params[0]),
);
async function forward(req, res) {
  const consolePage = req.path === "/console";
  const consoleAPI = req.path.startsWith("/admin/athar/");
  const path = consolePage
    ? "ambassador/central/access"
    : consoleAPI
      ? "ambassador/central/" + req.path.slice("/admin/athar/".length)
      : req.path.slice("/api/".length);
  if (
    !/^(config|auth\/logout|account\/delete|(?:ambassador|competitions)(?:\/[A-Za-z0-9._:-]+)+)$/.test(
      path,
    ) ||
    path.includes("..") ||
    path === "ambassador/push"
  )
    return res.sendStatus(404);
  const token = (req.get("cookie") || "")
    .split(/;\s*/)
    .find((x) => x.startsWith(cookie + "="))
    ?.slice(cookie.length + 1);
  const logout = path === "auth/logout";
  if (logout) res.clearCookie(cookie, attrs);
  if (path !== "config" && !tokenRE.test(token || ""))
    return res.status(401).json({ message: "سجّل الدخول للمتابعة" });
  const headers = {
    "Content-Type": "application/json",
    "X-Athar-Central": "native",
    "X-Athar-Content-Office": "1",
    "X-Athar-Version": "android-web-1",
    "X-Athar-Presence": "active",
  };
  if (token) headers.Authorization = "Bearer " + token;
  if (req.get("Idempotency-Key"))
    headers["Idempotency-Key"] = req.get("Idempotency-Key");
  if (consolePage) headers["X-Athar-Console"] = "android";
  try {
    const u = new URL(base + "/v1/" + path);
    if (path.startsWith("ambassador/central/"))
      u.search = new URL(req.originalUrl, "https://sfeer.site").search;
    const upstream = await fetch(u, {
      method: req.method,
      redirect: "error",
      headers,
      signal: AbortSignal.timeout(45000),
      body: req.method === "POST" ? JSON.stringify(req.body) : undefined,
    });
    if (upstream.status === 401 || (path === "account/delete" && upstream.ok))
      res.clearCookie(cookie, attrs);
    if (
      consolePage &&
      upstream.ok &&
      upstream.headers.get("content-type")?.includes("text/html")
    ) {
      const html = (await upstream.text())
        .replaceAll("/mobile-console/css/", "/mobile-console/assets/css/")
        .replaceAll("/mobile-console/js/", "/mobile-console/assets/js/");
      return res.send(
        html.replace(
          "<body>",
          '<body><script src="/js/console-entry.js"></script><a href="/app" style="display:block;padding:16px">العودة إلى أثر ←</a>',
        ),
      );
    }
    if (path === "ambassador/central/audit.csv" && upstream.ok)
      return res.attachment("audit.csv").send(await upstream.text());
    const data = await upstream
      .json()
      .catch(() => ({ message: "تعذّر إتمام الطلب" }));
    res.status(upstream.status).json(data);
  } catch {
    res.status(502).json({ message: "تعذّر الاتصال بخادم أثر، أعد المحاولة" });
  }
}
router.post("/subscribe", async (req, res) => {
  const token = (req.get("cookie") || "")
    .split(/;\s*/)
    .find((x) => x.startsWith(cookie + "="))
    ?.slice(cookie.length + 1);
  if (!tokenRE.test(token || "")) return res.sendStatus(401);
  const { endpoint, keys } = req.body.subscription || {};
  if (
    typeof endpoint !== "string" ||
    !/^https:\/\/fcm\.googleapis\.com\/(fcm|wp)\/[-a-zA-Z0-9_:/]{12,2048}$/.test(
      endpoint,
    ) ||
    typeof keys?.auth !== "string" ||
    typeof keys.p256dh !== "string" ||
    !/^[A-Za-z0-9_-]{22}$/.test(keys.auth) ||
    !/^[A-Za-z0-9_-]{87}$/.test(keys.p256dh)
  )
    return res.sendStatus(422);
  try {
    const r = await fetch(base + "/v1/ambassador/dashboard", {
      headers: { Authorization: "Bearer " + token },
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) return res.sendStatus(r.status);
    const { profile } = await r.json();
    if (!/^[0-9a-f]{24}$/.test(profile.id)) return res.sendStatus(403);
    const Subscription = require("../models/PushSubscription");
    if (req.body.test === true) {
      // Only this account's previously registered device. Never relay arbitrary content.
      const saved = await Subscription.findOneAndUpdate({
        endpoint, ambassador: profile.id, userAgent: "Athar Android",
        "keys.auth": keys.auth, "keys.p256dh": keys.p256dh,
        $or: [{ lastTestAt: null }, { lastTestAt: { $lt: new Date(Date.now() - 60000) } }],
      }, { $set: { lastTestAt: new Date() } });
      if (!saved) return res.status(429).json({message:"انتظر دقيقة أو أعد تفعيل التنبيهات لهذا الحساب"});
      const push = require("web-push");
      const {VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, VAPID_SUBJECT} = process.env;
      try {
        await push.sendNotification({endpoint: saved.endpoint, keys: saved.keys}, JSON.stringify({
          title:"أثر · اختبار التنبيهات", body:"وصل إشعار الاختبار إلى جهازك.", url:"/mobile-console/run"
        }), {TTL:120, timeout:12000, urgency:"high", vapidDetails:{
          publicKey,privateKey,subject:VAPID_SUBJECT || "mailto:admin@example.com"
        }});
        return res.json({accepted:true});
      } catch (error) {
        if ([404,410].includes(error.statusCode)) {
          await Subscription.deleteOne({_id:saved._id, ambassador:profile.id, endpoint});
          return res.status(410).json({message:"انتهى الاشتراك، أعد تفعيل التنبيهات"});
        }
        return res.status(502).json({message:"تعذّر إرسال إشعار الاختبار"});
      }
    }
    await Subscription.findOneAndUpdate(
      { endpoint },
      {
        $set: {
          ambassador: profile.id,
          endpoint,
          keys: { auth: keys.auth, p256dh: keys.p256dh },
          userAgent: "Athar Android",
        },
      },
      { upsert: true },
    );
    res.json({ ok: true });
  } catch {
    res.sendStatus(502);
  }
});
router.get("/console", forward);
router.all(["/api/*", "/admin/athar/*"], forward);
module.exports = router;
