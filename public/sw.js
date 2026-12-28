/* Service Worker — نقاط الأثر */

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: 'نقاط الأثر', body: event.data ? event.data.text() : '' };
  }

  const title = data.title || 'نقاط الأثر';
  const options = {
    body: data.body || '',
    icon: '/img/athar-192.png',
    badge: '/img/logo.png',
    dir: 'rtl',
    lang: 'ar',
    data: { url: data.url || '/' },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) {
          client.navigate(url).catch(() => {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});

// Network-only for pages: never persist account, invitation or donation data.
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.mode!=='navigate'||req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  event.respondWith(fetch(req).catch(()=>new Response(
    '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>أثر</title><body style="background:#f5f7ef;color:#115646;font:18px system-ui;text-align:center;padding:22vh 15px"><h1>أثر</h1><p>تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى.</p><button onclick="location.reload()" style="font:inherit;background:#115646;color:white;padding:14px 30px;border:0;border-radius:15px">إعادة المحاولة</button></body></html>',
    {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )));
});
