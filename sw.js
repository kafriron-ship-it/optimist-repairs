// Minimal service worker: lets the app be added to the home screen.
// Always uses the network so reports and the page are never stale.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

// (טל) התראה חצי שעה לפני העבודה. השרת שולח פוש ריק (בלי תוכן) — הטקסט כאן.
// לחיצה פותחת את סינל (HARMONY SMART) בחנות, ושם לוחצים "פתיחה". אם לא הצליח — את האפליקציה עם חלון סינל.
// (טל 1/12) גם "השעות שלך עודכנו": השרת שומר את הטקסט לכתובת של המכשיר, וכאן שואלים אותו (pushMsg). אין טקסט → תזכורת סינל כמו קודם.
const ATT_ENC = "DEAaQUBWSxsdUkEFFEBAVlwDA1gLH1ADCRsDUFAeC0dBQhwtL1IXUlEbLnZDUws/N1gkR2BYBw1cBR4tAGYtSGE+NHY3QgVZNURfZwc8KllcS1svPGVYCV1UUl0lAVAKCUQtdUoONXc0VQBZJRsLSVYP";
function attUrl(){ try{ const x = atob(ATT_ENC), k = "d4n13l"; let o = ""; for(let i = 0; i < x.length; i++) o += String.fromCharCode(x.charCodeAt(i) ^ k.charCodeAt(i % k.length)); return o; }catch(_){ return ""; } }
function sinel(){
  return self.registration.showNotification("עוד חצי שעה מתחילה העבודה", {
    body: "לא לשכוח להחתים כניסה בסינל. לחיצה פותחת את סינל.",
    icon: "icon-v3-192.png", badge: "icon-v3-192.png",
    tag: "sinel", renotify: true, lang: "he", dir: "rtl"
  });
}
async function onPush(){
  try{
    const sub = await self.registration.pushManager.getSubscription(), url = attUrl();
    if(sub && url){
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(url, { method: "POST", body: JSON.stringify({ action: "pushMsg", endpoint: sub.endpoint }), signal: ctl.signal });
      clearTimeout(t);
      const j = await r.json(), msgs = (j && j.msgs) || [];
      if(msgs.length){
        const m = msgs[msgs.length - 1], more = msgs.length > 1 ? " (+" + (msgs.length - 1) + ")" : "", sn = /[?&]sinel=1/.test(m.u || "");   // (טל 2/12) סוף העבודה: "להחתים יציאה" — לחיצה פותחת את סינל
        if(!sn) try{ (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).forEach(c => { try{ c.postMessage({ type: "appPush" }); }catch(_){} }); }catch(_){}   // (רון 19/12) האפליקציה פתוחה מקדימה: מתעדכנת מיד, בלי לצאת ולחזור
        return self.registration.showNotification(m.t || "מרכז דניאל לחתירה", {
          body: (m.b || "") + more, icon: "icon-v3-192.png", badge: "icon-v3-192.png",
          tag: sn ? "sinel" : "hreq", renotify: !j.again, lang: "he", dir: "rtl", data: sn ? {} : { url: m.u || "./#hours" }
        });
      }
      if(j && j.q) return self.registration.showNotification("מרכז דניאל לחתירה", { body: "יש עדכון באפליקציה. לחיצה פותחת אותה.", icon: "icon-v3-192.png", badge: "icon-v3-192.png", tag: "hreq", renotify: false, lang: "he", dir: "rtl", data: { url: "./" } });   // אין הודעה שמחכה: לא מציגים בטעות את תזכורת סינל
    }
  }catch(_){}
  return sinel();
}
self.addEventListener("push", e => { e.waitUntil(onPush()); });
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const go = e.notification.data && e.notification.data.url;
  if(go){   // הודעה מהאפליקציה — פותחים את האפליקציה (חלון קיים אם יש)
    let u = null; try{ u = new URL(go, self.registration.scope); }catch(_){}
    if(u && u.origin !== self.location.origin && u.protocol === "https:"){ e.waitUntil(self.clients.openWindow(u.href)); return; }   // (טל 8/12) הודעה להורים עם קישור חיצוני — נפתח בדפדפן, לא בתוך האפליקציה
    e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
      const c = cs.find(x => x.frameType !== "nested" && x.url.indexOf(self.registration.scope) === 0);   // החלון של האפליקציה, לא המסך המוטמע שבתוכו
      if(c){ c.navigate(new URL(go, self.registration.scope).href).catch(() => {}); return c.focus(); }
      return self.clients.openWindow(new URL(go, self.registration.scope).href);
    }));
    return;
  }
  const ios = /iPhone|iPad|iPod/i.test(self.navigator.userAgent || "");
  const store = ios ? "https://apps.apple.com/app/id1487604051" : "https://play.google.com/store/apps/details?id=harmony.smart.co.il.synel";
  e.waitUntil(self.clients.openWindow(store).catch(() => self.clients.openWindow("./?sinel=1")));
});
