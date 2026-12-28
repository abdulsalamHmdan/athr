const STORE = "https://apps.apple.com/sa/app/id6800576937";
const pages = new Set(["/", "/login", "/signup", "/forgot-password", "/ambassador/home",
  "/ambassador/fund", "/ambassador/prizes", "/ambassador/prizes-gallery", "/ambassador/create-fund"]);
module.exports = (req,res,next) => {
  const path=req.path.toLowerCase().replace(/\/+$/,"") || "/";
  if (req.method!=="GET" || (path!=="/app" && !pages.has(path))) return next();
  res.vary("User-Agent").vary("Sec-CH-UA-Platform").set("Cache-Control","private, no-store");
  const ua=(req.get("User-Agent")||"")+" "+(req.get("Sec-CH-UA-Platform")||"");
  // The native iOS client still opens /signup to create the initial account.
  if (/iPhone|iPad|iPod|\biOS\b/i.test(ua) && !["/signup","/forgot-password"].includes(path))
    return res.redirect(302,STORE);
  const android=/Android/i.test(ua);
  if (!android && path!=="/app" && req.query._pwa!=="1") return next();
  if (path==="/app" || req.query._pwa!=="1") {
    const start=path==="/app" ? "/" + (["signup","login"].includes(req.query.start) ? req.query.start : "") : path;
    return res.render("install",{start});
  }
  res.locals.atharPWA=true;
  next();
};
