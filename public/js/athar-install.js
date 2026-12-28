(() => {
  const store="https://apps.apple.com/sa/app/id6800576937";
  const ua=navigator.userAgent;
  const ios=/iPhone|iPod|iPad/i.test(ua)||(navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
  if(ios){ location.replace(store);return; }
  const isAndroid=/Android/i.test(ua)||navigator.userAgentData?.platform==="Android";
  const standalone=()=>matchMedia("(display-mode: standalone)").matches;
  const url=new URL(location.href), start=document.documentElement.dataset.start;
  const key="athar.next.v1";
  const opts=new URLSearchParams();
  if(/^a-[0-9a-f]{16}$/.test(url.searchParams.get("invite")))opts.set("invite",url.searchParams.get("invite"));
  if(["funds","prizes","create","overview"].includes(url.searchParams.get("tab")))opts.set("tab",url.searchParams.get("tab"));
  function open(){
    let path=start,params=opts;
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      localStorage.removeItem(key);
      if(url.pathname==="/app" && start==="/" && saved?.until>Date.now() && ["/login","/signup","/forgot-password","/ambassador/home","/ambassador/prizes-gallery"].includes(saved.path)){
        path=saved.path;params=new URLSearchParams(saved.params);
      }
    }catch{}
    if(!["/signup","/forgot-password"].includes(path)){
      if(path==="/ambassador/create-fund")params.set("tab","create");
      if(path==="/ambassador/fund")params.set("tab","funds");
      if(path.includes("prizes"))params.set("tab","prizes");
      return location.replace("/mobile-console/run?"+params.toString());
    }
    params.set("_pwa","1");
    location.replace(path+"?"+params.toString());
  }
  if(standalone()){open();return;}
  if(isAndroid && start!=="/"){
    try{localStorage.setItem(key,JSON.stringify({path:start,params:opts.toString(),until:Date.now()+3600000}));}catch{}
  }
  let promptEvent=null;
  const el=id=>document.getElementById(id);
  if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).catch(()=>{});
  window.addEventListener("beforeinstallprompt",e=>{if(!isAndroid)return;e.preventDefault();promptEvent=e;});
  window.addEventListener("appinstalled",()=>{
    promptEvent=null;
    el("title").textContent="تم تثبيت أثر";
    el("intro").textContent="افتح التطبيق من أيقونة أثر على شاشة جوالك.";
    el("install").hidden=true;
    el("help").open=false;el("status").textContent="";
  });
  matchMedia("(display-mode: standalone)").addEventListener("change",e=>{if(e.matches)open()});
  document.addEventListener("DOMContentLoaded",()=>{
    if(!isAndroid){
      el("title").textContent="افتح الرابط من جوالك";
      el("intro").textContent="ثبّت أثر على أندرويد أو افتح الرابط على الآيفون للانتقال إلى App Store.";
      el("install").hidden=true;el("help").open=true;
    }
    el("install").onclick=async()=>{
      const e=promptEvent;
      promptEvent=null;
      if(e){
        try{await e.prompt();if((await e.userChoice).outcome==="accepted")return;}catch{}
      }
      el("status").textContent="إذا كان أثر مثبّتًا فافتح أيقونته. وإلا اتبع خطوات التثبيت أدناه.";
      el("help").open=true;
    };
    el("copy").onclick=async()=>{
      const target=new URL("/app",location.origin);
      if(["/signup","/login"].includes(start))target.searchParams.set("start",start.slice(1));
      if(opts.has("invite"))target.searchParams.set("invite",opts.get("invite"));
      try{await navigator.clipboard.writeText(target.href);el("copy").textContent="تم النسخ";}catch{el("status").textContent=target.href;}
    };
  });
})();
