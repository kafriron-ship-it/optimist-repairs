// (רון 17/12) "שכל האנימציות יהיו יותר חלקות": תנועה אחת לכל האפליקציה, עם קפיץ רך כמו אצל אפל.
//  1. מה שנפתח בתוך הדף (לשונית, שורה, טופס) גדל במקום שלו, ומה שמתחתיו זז יחד איתו. קודם הדף קפץ, ורק אחר כך התוכן הופיע.
//  2. מה שנסגר מתכווץ באותה הדרך.
// שכבת תצוגה בלבד: המצב עצמו (פתוח / סגור) נקבע כמו קודם, כאן רק רואים את המעבר. מי שביקש במכשיר "פחות תנועה" — בלי אנימציות.
(function(){
  "use strict";
  if(window.MV) return;
  var D = document, calm = false; try{ calm = matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
  if(!D.documentElement.animate || !window.MutationObserver) calm = true;
  // (טל 17/12 20:09) "הכל נראה תקוע, מלא לאגים": לשונית שגדלה בהדרגה גורמת לדפדפן לצייר את כל הדף מחדש בכל תמונה. אייפון עומד בזה, טלפון אנדרואיד ירד ל-6–10 תמונות בשנייה.
  // תנועה קלה (lite): הכול מצויר פעם אחת במקום הסופי, ואז רק זז ומתבהר, בלי ציור מחדש. באנדרואיד תמיד; מכשיר אחר שנמדד אצלו קצב איטי שלוש פעמים עובר לזה לבד
  var lite = false; try{ lite = /Android/i.test(navigator.userAgent || "") || localStorage.getItem("mv_lite") === "1"; }catch(e){}
  function setLite(){ lite = true; D.documentElement.classList.add("mvlite"); if(window.MV) MV.lite = true; }
  if(lite) setLite();
  // (רון 20/12) ספארי / אייפון: הדפדפן לא יודע לשבור אור דרך הזכוכית כמו כרום. הסימון lgwk מדליק ב-glass.css "שפה עבה": בשוליים רואים את התוכן חד ובהיר, ובאמצע הוא מטושטש
  try{ if(!navigator.userAgentData && /AppleWebKit/.test(navigator.userAgent || "") && !/Android/i.test(navigator.userAgent || "")) D.documentElement.classList.add("lgwk"); }catch(e){}
  var slow = 0;
  function watch(ms){ var t0 = performance.now(), n = 0; (function f(){ n++; var t = performance.now() - t0; if(t < ms){ requestAnimationFrame(f); return; }
    if(!D.hidden && t < ms * 4 && n < ms * .024 && ++slow >= 3 && !lite){ setLite(); try{ localStorage.setItem("mv_lite", "1"); }catch(e){} } })(); }

  // ----- קפיץ: z = ריסון (1 = בלי קפיצה), w = מהירות. דפדפן ישן — עקומה קרובה -----
  function spring(z, w, alt){
    var ok = false; try{ ok = CSS.supports("animation-timing-function", "linear(0, 1)"); }catch(e){}
    if(!ok) return alt;
    var N = 32, p = [], i, t, x, wd = w * Math.sqrt(Math.max(0, 1 - z * z));
    for(i = 0; i <= N; i++){ t = i / N; x = z < 1 ? 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t)) : 1 - Math.exp(-w * t) * (1 + w * t); p.push(i === N ? 1 : +x.toFixed(4)); }
    return "linear(" + p.join(",") + ")";
  }
  var SOFT = spring(1, 8, "cubic-bezier(.22,1,.36,1)"), BOUNCE = spring(.78, 9, "cubic-bezier(.3,1.25,.5,1)");

  // ----- נפתח / נסגר במקום -----
  var live = [];   // מה שנפתח עכשיו: {el, h}
  function dur(h){ return Math.round(Math.max(300, Math.min(460, 280 + h * .35))); }
  function drop(e){ live = live.filter(function(x){ return x.el !== e; }); if(!live.length && D.body) D.body.style.minHeight = ""; }
  function ease(e){ e.style.overflow = "clip"; e.style.boxSizing = "border-box"; e.style.minHeight = "0"; }
  function clean(e){ e.style.overflow = ""; e.style.boxSizing = ""; e.style.minHeight = ""; }
  function box(e){ var c = getComputedStyle(e); return { pt: c.paddingTop, pb: c.paddingBottom, mt: c.marginTop, mb: c.marginBottom, bt: c.borderTopWidth, bb: c.borderBottomWidth }; }
  // מה שמתחת ל-e (באותה עמודה, בכל הרמות) ונראה במסך: מחליק d פיקסלים עד למקום שלו
  function slide(e, d, ms){
    var L = [], vh = window.innerHeight || 700, bot = e.getBoundingClientRect().bottom - 4, n, s, r, p;
    for(n = e; n && n !== D.body && n.parentElement && L.length < 30; n = n.parentElement){
      if(n !== e && getComputedStyle(n).position === "fixed") break;
      for(s = n.nextElementSibling; s; s = s.nextElementSibling){ r = s.getBoundingClientRect(); if(r.height < 1 || r.top < bot || s.__mv) continue; if(r.top - Math.abs(d) > vh) break;
        p = getComputedStyle(s).position; if(p !== "fixed" && p !== "absolute") L.push(s); } }
    L.forEach(function(x){ x.animate([{ transform: "translateY(" + d + "px)" }, { transform: "none" }], { duration: ms, easing: SOFT }).id = "mv"; });
  }
  function near(h){ return Math.round(Math.min(h, 72)); }
  function unfold(e){
    if(calm || !e || !e.isConnected || e.__mv) return;
    var h = e.getBoundingClientRect().height; if(h < 6) return;
    if(lite){ e.__mv = 1; slide(e, -near(h), 300);
      var q = e.animate([{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 0, offset: .12 }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" }); q.id = "mv";
      var off = function(){ e.__mv = 0; }; q.onfinish = off; q.oncancel = off; setTimeout(off, 380); return; }
    var b = box(e), vh = window.innerHeight || 700, H = Math.min(h, vh), ms = dur(H);
    try{ D.body.style.minHeight = D.documentElement.scrollHeight + "px"; }catch(_){}   // הגלילה למקום החדש יודעת כבר עכשיו כמה הדף יהיה ארוך
    live.push({ el: e, h: h }); e.__mv = 1; ease(e); watch(ms);
    var a = e.animate([{ height: "0px", paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0, borderTopWidth: 0, borderBottomWidth: 0, opacity: 0 },
      { opacity: .9, offset: .5 }, { height: H + "px", paddingTop: b.pt, paddingBottom: b.pb, marginTop: b.mt, marginBottom: b.mb, borderTopWidth: b.bt, borderBottomWidth: b.bb, opacity: 1 }], { duration: ms, easing: SOFT });
    a.id = "mv";
    var fin = function(){ if(!e.__mv) return; e.__mv = 0; clean(e); drop(e); };
    a.onfinish = fin; a.oncancel = fin; setTimeout(fin, ms + 120);
  }
  function fold(e, done){   // e כבר לא "פתוח" מבחינת האפליקציה; נשאר עוד רגע כדי שיראו אותו נסגר
    var end = function(){ if(!done) return; var f = done; done = null; f(); };
    if(calm || !e || !e.isConnected){ end(); return; }
    var h = e.getBoundingClientRect().height; if(h < 6){ end(); return; }
    if(lite){ var pv = e.previousElementSibling, up = e.parentElement; end(); if(pv) slide(pv, near(h), 260); else if(up) slide(up, near(h), 260); return; }
    var b = box(e), H = Math.min(h, window.innerHeight || 700), ms = Math.round(dur(H) * .82);
    ease(e);
    var a = e.animate([{ height: H + "px", paddingTop: b.pt, paddingBottom: b.pb, marginTop: b.mt, marginBottom: b.mb, opacity: 1 },
      { opacity: 0, offset: .55 }, { height: "0px", paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0, borderTopWidth: 0, borderBottomWidth: 0, opacity: 0 }], { duration: ms, easing: SOFT, fill: "forwards" });
    a.id = "mv"; a.onfinish = function(){ end(); a.cancel(); clean(e); }; setTimeout(function(){ end(); try{ a.cancel(); }catch(_){} clean(e); }, ms + 120);
  }
  // כמה עוד יגדל מה שבתוך הכרטיס הזה (בשביל גלילה למקום הנכון בזמן שהוא נפתח)
  function extra(card){ var s = 0; live.forEach(function(x){ if(card.contains(x.el)) s += Math.max(0, x.h - x.el.getBoundingClientRect().height); }); return s; }
  function busy(){ return live.length > 0 || !!D.querySelector(".mvghost"); }

  // ----- המסכים נבנים מחדש אחרי כל לחיצה: משווים מה היה פתוח לפני הלחיצה ומה אחריה -----
  var SEL = ".clubbody,.wgbody,.hcdet,#subpanel>.card,#asgpanel>.card,#waoffer,.wpact,#hh_cal,#hh_form,#rq_form,.avbody,.afopt,.rows,.asbox,.delboatrow,.buyrow",
      GONE = ".clubbody,.wgbody,.avbody,.afopt,.rows,#subpanel>.card,.asbox",   // מה שמתכווץ כשנסגר
      HID = ".tddet,#meSlot,#fpanel,#fleetPanel,.seainwa,.seawa,#entForgotNote,[data-fold]";   // מה שנפתח ונסגר עם hidden
  var tapT = 0, before = {}, was = [];
  function key(p){ if(!p) return ""; if(p.id) return p.id; var c = p.getAttribute && (p.getAttribute("data-card") || p.getAttribute("data-wpd")); return c || p.textContent.slice(0, 40); }
  function sig(e){ if(/^(hh_cal|hh_form|rq_form|waoffer)$/.test(e.id)) return e.id; if(e.matches(".hcdet")) return "hcdet"; if(e.matches(".avbody")) return "avbody"; if(e.matches(".wpact")) return "wpact";
    var n = e.className.replace(/\b(vup|ain|stg)\b/g, "").trim(); return n + "|" + (e.matches(".clubbody,.wgbody,.rows,.delboatrow,.buyrow") ? key(e.previousElementSibling) : (e.id || e.textContent.slice(0, 60))); }
  function each(s, f){ try{ [].forEach.call(D.querySelectorAll(s), f); }catch(e){} }
  function anchor(e){ var p = e.previousElementSibling, q = e.parentElement;
    if(p && p.id) return { id: p.id, after: 1 };
    if(p && p.getAttribute && p.getAttribute("data-card")) return { sel: "[data-card=\"" + p.getAttribute("data-card").replace(/["\\]/g, "\\$&") + "\"]", after: 1 };
    return q && q.id ? { id: q.id } : null; }
  D.addEventListener("click", function(){
    tapT = Date.now(); before = {}; was = [];
    each(SEL, function(e){ if(!e.classList.contains("mvghost")) before[sig(e)] = 1; });
    if(!calm) each(GONE, function(e){ if(e.classList.contains("mvghost")) return; var a = anchor(e), h = a && e.getBoundingClientRect().height; if(a && h > 6) was.push({ s: sig(e), e: e, a: a, h: h }); });
  }, true);
  function turning(){ try{ var m = D.getElementById("main"); return !!m && m.getAnimations().some(function(a){ return /vin/.test(a.animationName || "") && (a.currentTime || 0) < 120; }); }catch(e){ return false; } }   // המסך כולו מתחלף: לא מקפלים כל לשונית בנפרד
  function ghosts(){
    var L = was; was = []; if(!L.length) return;
    var now = {}; each(GONE, function(e){ now[sig(e)] = 1; });
    L.forEach(function(x){
      if(x.e.isConnected){ was.push(x); return; } if(now[x.s]) return;
      var t = x.a.id ? D.getElementById(x.a.id) : D.querySelector(x.a.sel); if(!t) return;
      if(x.a.after && t.getAttribute("aria-expanded") === "true") return;
      if(lite){ slide(t, near(x.h), 260); return; }   // כבר נעלם: מה שמתחת עולה למקום
      [x.e].concat([].slice.call(x.e.querySelectorAll("[id]"))).forEach(function(n){ if(n.id) n.removeAttribute("id"); });
      x.e.classList.add("mvghost"); x.e.setAttribute("aria-hidden", "true"); try{ x.e.inert = true; }catch(_){}
      t.parentNode.insertBefore(x.e, t.nextSibling);   // ליד המקום שלו, לא בתוכו: האפליקציה בודקת אם המקום ריק כדי לדעת שהטופס נסגר
      fold(x.e, function(){ x.e.remove(); });
    });
  }
  function go(){
    new MutationObserver(function(ms){
      var fresh = [], any = false, fast = Date.now() - tapT < 700;
      ms.forEach(function(m){
        if(m.type === "attributes"){ var e = m.target; if(!e.matches || !e.matches(HID) || !fast || calm) return;
          if(!e.hidden && m.oldValue !== null){ e.classList.remove("mvx"); unfold(e); }
          else if(e.hidden && m.oldValue === null && !e.__fd){ e.__fd = 1; e.classList.add("mvx"); fold(e, function(){ e.__fd = 0; e.classList.remove("mvx"); }); }
          return; }
        if(!fast) return;
        if(m.removedNodes.length) any = true;
        [].forEach.call(m.addedNodes, function(n){ if(n.nodeType !== 1 || n.classList.contains("mvghost")) return;
          if(n.matches(SEL)) fresh.push(n); if(n.querySelectorAll) [].forEach.call(n.querySelectorAll(SEL), function(x){ fresh.push(x); }); });
      });
      if(calm || (!fresh.length && !any)) return;
      var turn = turning();
      fresh.forEach(function(e){ var s = sig(e); if(before[s] || !e.isConnected) return; before[s] = 1; if(!turn && !fresh.some(function(o){ return o !== e && o.contains(e) && o.__mv; })) unfold(e); });
      if(any && !turn) ghosts();
    }).observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"], attributeOldValue: true });
  }
  var css = D.createElement("style"); css.textContent = ".mvx[hidden]{display:block!important;pointer-events:none!important}.mvghost{pointer-events:none!important}.mvlite .hcalgrid.gin>.hcd,.mvlite .hcalgrid.gin>.hcd .fill{animation:none!important}.mvlite nav[role=tablist] button[data-tab]{transition:background-color .25s ease,transform .3s ease!important}"; (D.head || D.documentElement).appendChild(css);
  // נקודת הלחיצה: מסך שמתחלף "נכנס" מהמקום שלחצו עליו
  D.addEventListener("pointerdown", function(e){ try{ var s = D.documentElement.style; s.setProperty("--tapx", Math.round(e.clientX) + "px"); s.setProperty("--tapy", Math.round(e.clientY) + "px"); }catch(_){} }, { passive: true, capture: true });
  if(D.body) go(); else D.addEventListener("DOMContentLoaded", go);
  window.MV = { calm: calm, lite: lite, SOFT: SOFT, BOUNCE: BOUNCE, unfold: unfold, fold: fold, extra: extra, busy: busy };
})();
