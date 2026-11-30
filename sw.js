// Minimal service worker: lets the app be added to the home screen.
// Always uses the network so reports and the page are never stale.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

// (טל) התראה חצי שעה לפני העבודה. השרת שולח פוש ריק (בלי תוכן) — הטקסט כאן.
// לחיצה פותחת את סינל (HARMONY SMART) בחנות, ושם לוחצים "פתיחה". אם לא הצליח — את האפליקציה עם חלון סינל.
self.addEventListener("push", e => {
  e.waitUntil(self.registration.showNotification("עוד חצי שעה מתחילה העבודה", {
    body: "לא לשכוח להחתים כניסה בסינל. לחיצה פותחת את סינל.",
    icon: "icon-v3-192.png", badge: "icon-v3-192.png",
    tag: "sinel", renotify: true, lang: "he", dir: "rtl"
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const ios = /iPhone|iPad|iPod/i.test(self.navigator.userAgent || "");
  const store = ios ? "https://apps.apple.com/app/id1487604051" : "https://play.google.com/store/apps/details?id=harmony.smart.co.il.synel";
  e.waitUntil(self.clients.openWindow(store).catch(() => self.clients.openWindow("./?sinel=1")));
});
