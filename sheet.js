// (רון 12/12) "כשאתה פותח משהו — שזה יחליק ויגדל, וכשאתה סוגר — שתוכל להחליק למטה וזה ייסגר באותה הצורה, ממש כמו שאפל עושים".
// כל חלון שנפתח מעל המסך (במסך הראשי: .pick, המשוב והשיתוף · במסכי הנוכחות והשעות: .ov) מתנהג כמו גיליון של אפל:
//  1. (רון 17/12 "שייפתח מהעיגול ויתרכב יפה משם, ולא יקפוץ מלמטה") נפתח מתוך מה שלחצו עליו: הזכוכית גדלה מהכפתור אל החלון, והתוכן נכנס שורה אחרי שורה.
//     חלון שנפתח לבד (בלי לחיצה) מופיע ברכות במקום שלו.
//  2. נסגר — בכפתור או בלחיצה בחוץ: חוזר אל הכפתור שממנו יצא. בהחלקה: יורד עם האצבע. והרקע מתבהר.
//  3. החלקה למטה מכל מקום בחלון (כשהתוכן שלו בראש הגלילה) מזיזה אותו עם האצבע. שחרור אחרי שליש מהגובה או בתנועה מהירה סוגר;
//     אחרת החלון חוזר למקום. חלון שאי אפשר לסגור (אין בו "ביטול" / "סגירה") רק נמתח מעט וחוזר.
// שכבת תצוגה בלבד: הסגירה עצמה היא לחיצה על כפתור הסגירה של החלון, כך שכל חלון נסגר בדיוק כמו קודם.
// מי שביקש במכשיר "פחות תנועה": בלי אנימציות; ההחלקה לסגירה עדיין עובדת.
(function(){
  "use strict";
  if(window.__sheet) return; window.__sheet = 1;
  var D = document, R = D.documentElement;
  var calm = false; try{ calm = matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
  var OV = ".pick:not(.landing):not(.lightbox),.ov,#fbModal,#shareModal";
  var EASE = "cubic-bezier(.32,.72,0,1)";   // העקומה של גיליון ב-iOS: מהיר בהתחלה, נעצר ברכות
  var OPEN = 500, CLOSE = 400, BACK = 420, GROW = 540, SHRINK = 400;
  var SOFT = (window.MV && MV.SOFT) || EASE;

  // ----- מראה: פתיחה (CSS, כדי שתעבוד גם בפתיחה הראשונה), "רוח" של חלון שנסגר, ידית -----
  var css = D.createElement("style");
  css.textContent =
    ".shx[hidden]{display:flex!important;pointer-events:none!important}" +
    ".sh-s>.sh-c{transform-origin:50% 100%;overscroll-behavior:contain}" +
    ".ov>.box{position:relative}" +
    ".ov>.box::before{content:\"\";display:block;width:38px;height:5px;margin:-7px auto 6px;border-radius:3px;background:color-mix(in srgb,var(--ink,#123) 22%,transparent)}" +
    "@media (min-width:900px){.ov>.box::before{content:none}}" +
    (calm ? "" :
    "@keyframes shUp{from{opacity:0;transform:translateY(44px) scale(.95)}}" +
    "@keyframes shPop{from{opacity:0;transform:scale(.92)}}" +
    "@keyframes shDim{from{background-color:transparent}}" +
    ".sh-m:not([hidden])>.sh-c{animation:none!important}" +
    ".shsrc{opacity:0!important;transition:none!important}" +
    ".sh-c>i.shrim{position:absolute!important;z-index:9;pointer-events:none;margin:0;padding:0;box-sizing:border-box;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.42),inset 0 1px 14px rgba(255,255,255,.30),inset 0 -10px 22px -12px rgba(255,255,255,.35)}" +
    "i.shshade{position:absolute!important;z-index:-1;pointer-events:none;margin:0}" +
    ".sh-s:not([hidden]){animation:shDim .32s ease-out!important}" +
    ".sh-s:not(.sh-m):not([hidden])>.sh-c{animation:shUp " + OPEN + "ms " + SOFT + "!important}" +
    ".mvlite .sh-s:not(.sh-m):not([hidden])>.sh-c{animation-duration:.32s!important}" +
    ".sh-d:not([hidden]){animation:shDim .26s ease-out!important}" +
    ".sh-d:not(.sh-m):not([hidden])>.sh-c{animation:shPop .4s " + SOFT + "!important}");
  (D.head || R).appendChild(css);

  function light(){ return !!(window.MV && MV.lite); }   // (טל 17/12) טלפון שקשה לו: החלון עולה ונמוג בלי חיתוך שמצויר מחדש בכל תמונה (motion.js)
  function cardOf(ov){ for(var c = ov.firstElementChild; c; c = c.nextElementSibling){ if(c.tagName === "DIV" && !c.classList.contains("grab")) return c; } return null; }
  function isSheet(ov){ try{ return /end/.test(getComputedStyle(ov).alignItems || ""); }catch(e){ return false; } }   // צמוד לתחתית = גיליון; במרכז = חלון
  function usable(b){ return !!b && !b.disabled && !b.hidden && !(b.closest && b.closest("[hidden]")); }   // כפתור שהוסתר במראה בלבד (הידית מחליפה אותו) עדיין סוגר
  // הכפתור שסוגר את החלון. אין כפתור כזה (או שהוא מוסתר) — החלון לא נסגר בהחלקה
  function closer(card){ var ov = card.parentElement, c;
    if(ov && ov.id === "meSheet") c = D.getElementById("meClose");
    if(!c) c = card.querySelector(".x");
    if(!c) c = [].filter.call(card.querySelectorAll("button"), function(b){ return /^(ביטול|סגירה|סגור|סגרי|לא עכשיו|אחר כך)$/.test((b.textContent || "").trim()) || /(Cancel|Close|Skip)$/.test(b.id || ""); }).filter(usable)[0];
    return usable(c) ? c : null; }
  // סימון: איזה חלון הוא גיליון (צמוד לתחתית) ואיזה חלון במרכז — לפי המראה שלו עכשיו
  function tag(ov){ var c = cardOf(ov); if(!c) return null; var s = isSheet(ov);
    ov.classList.toggle("sh-s", s); ov.classList.toggle("sh-d", !s); c.classList.add("sh-c"); return c; }
  function all(f){ try{ [].forEach.call(D.querySelectorAll(OV), f); }catch(e){} }
  function rgba(ov){ var m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(ov).backgroundColor || ""); if(!m) return null;
    var p = m[1].split(/[,\/ ]+/).filter(Boolean).map(parseFloat); return { r: p[0] || 0, g: p[1] || 0, b: p[2] || 0, a: p.length > 3 ? p[3] : 1 }; }
  function col(c, k){ return "rgba(" + c.r + "," + c.g + "," + c.b + "," + (c.a * k).toFixed(3) + ")"; }
  function stop(el){ try{ (el.getAnimations ? el.getAnimations() : []).forEach(function(a){ if(a.id === "sh") a.cancel(); }); }catch(e){} }
  function run(el, frames, ms, ease){ try{ var a = el.animate(frames, { duration: ms, easing: ease || EASE, fill: "both" }); a.id = "sh"; el.__shr = 1; return a; }catch(e){ return null; } }

  // ----- מאיפה החלון נפתח: הדבר האחרון שלחצו עליו -----
  var TAP = null;
  function selOf(b){ if(b.id) return "#" + (window.CSS && CSS.escape ? CSS.escape(b.id) : b.id);
    for(var i = 0; i < b.attributes.length; i++){ var a = b.attributes[i]; if(/^data-/.test(a.name) && a.value && a.value.length < 120) return b.tagName.toLowerCase() + "[" + a.name + "=\"" + a.value.replace(/["\\]/g, "\\$&") + "\"]"; } return ""; }
  function rad(el, w, h){ var m = Math.min(w, h) / 2, v = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0; return Math.min(m, v || 12); }
  function rectOf(el){ var r = el.getBoundingClientRect(); return (r.width < 8 || r.height < 8) ? null : { left: r.left, top: r.top, width: r.width, height: r.height, rad: rad(el, r.width, r.height) }; }
  D.addEventListener("click", function(e){
    var t = e.target; if(!t || !t.closest) return;
    var b = t.closest("button,a,[role=button],summary,label,[onclick]") || t, r = rectOf(b); if(!r) return;
    if(r.height > (window.innerHeight || 700) * .45){ if(!e.clientX && !e.clientY) return; r = { left: e.clientX - 28, top: e.clientY - 28, width: 56, height: 56, rad: 28 }; b = null; }   // אזור גדול: יוצאים מהאצבע
    TAP = { el: b, sel: b ? selOf(b) : "", r: r, y: window.scrollY || 0, t: Date.now() };
  }, true);
  function seen(r){ return !!r && r.top + r.height > 0 && r.top < (window.innerHeight || 700) && r.left + r.width > 0 && r.left < (window.innerWidth || 400); }
  function fromOf(ov){ var id = ov.getAttribute("data-from"), el = id && D.getElementById(id), r = el && rectOf(el);
    if(r && seen(r)) return { el: el, sel: "#" + id, r: r, y: window.scrollY || 0, keep: 1 };
    if(!TAP || Date.now() - TAP.t > 1500 || !seen(TAP.r) || (TAP.el && ov.contains(TAP.el))) return null;
    return { el: TAP.el, sel: TAP.sel, r: TAP.r, y: TAP.y }; }
  // איפה הכפתור הזה עכשיו (המסך אולי נבנה מחדש בינתיים). לא נמצא — בלי לחזור אליו
  function backTo(s){ var el = s.el && s.el.isConnected ? s.el : null; if(!el && s.sel){ try{ el = D.querySelector(s.sel); }catch(e){} }
    var r = el ? rectOf(el) : null; if(r && seen(r)) return r;
    return !el && !s.sel && (window.scrollY || 0) === s.y ? s.r : null; }

  // הצורה שממנה מתחילים: חתך בגודל הכפתור, והחלון מוזז כך שהחתך יושב בדיוק עליו
  function geo(c, s){
    var r = c.getBoundingClientRect(); if(r.width < 20 || r.height < 20) return null;
    var w = Math.min(s.width, r.width), h = Math.min(s.height, r.height), l = s.left + (s.width - w) / 2, t = s.top + (s.height - h) / 2;
    var tx = l < r.left ? l - r.left : l + w > r.right ? l + w - r.right : 0, ty = t < r.top ? t - r.top : t + h > r.bottom ? t + h - r.bottom : 0;
    var L = l - r.left - tx, T = t - r.top - ty, RR = r.width - L - w, B = r.height - T - h, cs = getComputedStyle(c), R = parseFloat(cs.borderTopLeftRadius) || 0;
    var sq = (cs.getPropertyValue("corner-top-left-shape") || "").indexOf("squircle") >= 0;
    var px = function(n){ return Math.max(0, n).toFixed(1) + "px"; };
    return { tr: "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px)", clip: "inset(" + [T, RR, B, L].map(px).join(" ") + " round " + px(s.rad) + ")", full: "inset(0px 0px 0px 0px round " + px(sq ? R * .5 : R) + ")",
      rim0: { top: px(T), right: px(RR), bottom: px(B), left: px(L), borderRadius: px(s.rad) }, rim1: { top: "0px", right: "0px", bottom: "0px", left: "0px", borderRadius: px(R) }, r: r, R: R, down: t + h / 2 < r.top + r.height / 2 }; }
  // מה שבתוך החלון נכנס שורה אחרי שורה. מה שמסומן data-still נשאר במקום (העיגול של הפרופיל)
  function kids(c){
    var ok = function(x){ return x.tagName !== "I" && !x.hidden && !x.classList.contains("grab") && x.getClientRects().length > 0; }, L = [].filter.call(c.children, ok), out = [];
    if(L.length === 1 && L[0].children.length > 1) L = [].filter.call(L[0].children, ok);
    L.forEach(function(x){ if(x.hasAttribute("data-still")) return; if(x.querySelector("[data-still]")) [].forEach.call(x.children, function(y){ if(!y.hasAttribute("data-still") && ok(y)) out.push(y); }); else out.push(x); });
    return out.slice(0, 18); }
  function extras(ov, c){ [].forEach.call(ov.querySelectorAll(":scope>i.shshade"), function(i){ i.remove(); }); [].forEach.call(c.querySelectorAll(":scope>i.shrim"), function(i){ i.remove(); }); }
  function rim(c, g, inn, ms){ if(c.scrollTop > 0) return; var i = D.createElement("i"); i.className = "shrim"; i.setAttribute("aria-hidden", "true"); c.appendChild(i);
    var k = inn ? [g.rim0, g.rim1] : [g.rim1, g.rim0]; run(i, k, ms, SOFT); run(i, inn ? [{ opacity: 1 }, { opacity: 1, offset: .35 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1, offset: .5 }, { opacity: 1 }], ms, "linear"); }
  function bloom(ov, c, s){
    ov.classList.add("sh-m");   // לפני המדידה: בלי התנועה של חלון שנפתח לבד, אחרת המיקום נמדד באמצע תנועה
    var g = geo(c, s.r); if(!g){ ov.classList.remove("sh-m"); return false; }
    ov.__src = s; c.style.willChange = "clip-path,transform";
    if(s.keep && s.el) s.el.classList.add("shsrc");
    var A = run(c, [{ clipPath: g.clip, transform: g.tr }, { clipPath: g.full, transform: "translate(0px,0px)" }], GROW, SOFT); if(!A){ c.style.willChange = ""; return false; }
    if(!s.keep) run(c, [{ opacity: 0 }, { opacity: 1 }], 110, "linear");
    rim(c, g, true, GROW);
    var sh = D.createElement("i"); sh.className = "shshade"; sh.setAttribute("aria-hidden", "true");   // הצל של החלון נכנס רק כשהוא כבר כמעט בגודל המלא
    sh.style.cssText = "left:" + g.r.left + "px;top:" + g.r.top + "px;width:" + g.r.width + "px;height:" + g.r.height + "px;border-radius:" + g.R + "px;box-shadow:" + getComputedStyle(c).boxShadow.replace(/[^,]*\([^)]*\)[^,]*inset/g, "0 0 0 transparent");
    ov.appendChild(sh); run(sh, [{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], GROW, "linear");
    var dy = g.down ? -12 : 14;
    kids(c).forEach(function(k, i){ try{ var a = k.animate([{ opacity: 0, transform: "translateY(" + dy + "px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 400, delay: 70 + Math.min(i, 9) * 30, easing: SOFT, fill: "backwards" }); a.id = "shk"; }catch(e){} });
    var fin = function(){ if(ov.__op !== A) return; ov.__op = null; if(ov.hidden) return; stop(c); extras(ov, c); c.style.willChange = ""; };
    ov.__op = A; A.onfinish = fin; setTimeout(fin, GROW + 120);
    return true;
  }
  function kstop(c){ try{ c.getAnimations({ subtree: true }).forEach(function(a){ if(a.id === "shk") a.cancel(); }); }catch(e){} }
  function unsrc(ov){ var s = ov.__src; ov.__src = null; if(s && s.keep && s.el) s.el.classList.remove("shsrc"); }

  // ----- סגירה: החלון כבר "מוסתר" מבחינת האפליקציה; הוא רק נשאר על המסך עוד רגע, חוזר למקום שממנו יצא ונעלם -----
  function leave(ov){ var c = cardOf(ov); if(!c) return;
    var d = ov.__shD || null; ov.__shD = null;
    if(calm || !ov.isConnected){ rest(ov, c); return; }
    var sheet = ov.classList.contains("sh-s"), bg = rgba(ov), from = c.style.transform || "none", s = ov.__src, op = ov.__op, mid = op && op.playState === "running" ? Math.min(1, (op.currentTime || 0) / GROW) : 1;
    ov.classList.add("shx"); try{ ov.inert = true; }catch(e){}
    c.style.removeProperty("--lgf");   // בלי עדשה בזמן תנועה (כבד לטלפון)
    stop(ov); ov.style.animation = "none";
    var ms, done = false, end = function(){ if(done) return; done = true; if(ov.__shEnd === end) rest(ov, c); };
    if(op && mid < .55 && !d){   // נסגר באמצע הפתיחה: אותה תנועה לאחור, מהמקום שבו היא נמצאת
      ms = Math.max(120, Math.round(GROW * mid)); ov.__op = null;
      try{ ov.getAnimations({ subtree: true }).forEach(function(a){ if(a.id === "sh" || a.id === "shk") a.reverse(); }); }catch(e){}
      op.onfinish = end;
    } else {
      ov.__op = null; stop(c); kstop(c); extras(ov, c);
      var r = s && !d ? backTo(s) : null, g = r ? geo(c, r) : null, a;
      if(g){ ms = SHRINK;
        kids(c).forEach(function(k){ run(k, [{ opacity: 1 }, { opacity: 0 }], 130, "ease-out"); });
        a = run(c, [{ clipPath: g.full, transform: "translate(0px,0px)" }, { clipPath: g.clip, transform: g.tr }], ms, SOFT);
        run(c, [{ opacity: 1 }, { opacity: 1, offset: s.keep ? .62 : .45 }, { opacity: 0 }], ms, "linear");
        if(s.keep && s.el) setTimeout(function(){ if(ov.__shEnd === end) s.el.classList.remove("shsrc"); }, ms * .6);   // העיגול האמיתי חוזר מתחת לזכוכית שנמוגה
        rim(c, g, false, ms);
      } else {
        var h = c.getBoundingClientRect().height || 300; ms = d ? Math.max(140, Math.min(CLOSE, (h - d.y) / Math.max(d.v, .9))) : 260;
        a = run(c, d ? [{ transform: from }, { transform: "translateY(calc(100% + 48px)) scale(.94)" }] : [{ transform: from, opacity: 1 }, { transform: (sheet ? "translateY(28px) " : "") + "scale(.95)", opacity: 0 }], ms, d ? "cubic-bezier(.2,.6,.4,1)" : "cubic-bezier(.4,0,.6,1)");
      }
      if(a) a.onfinish = end;
    }
    if(bg) run(ov, [{ backgroundColor: ov.style.backgroundColor || col(bg, mid) }, { backgroundColor: col(bg, 0) }], Math.min(ms, 300), "ease-out");   // הרקע מתבהר יחד עם החלון
    ov.__shEnd = end; setTimeout(end, ms + 120);
  }
  function rest(ov, c){ ov.__shEnd = null; ov.__op = null; stop(ov); stop(c); kstop(c); [].forEach.call(c.querySelectorAll("*"), function(k){ if(k.__shr) stop(k); }); extras(ov, c); ov.classList.remove("shx", "sh-m"); unsrc(ov); try{ ov.inert = false; }catch(e){}
    c.style.transform = ""; c.style.transition = ""; c.style.animation = ""; c.style.willChange = ""; ov.style.backgroundColor = ""; ov.style.animation = ""; under(); }
  function enter(ov){ var c = tag(ov); if(!c) return; if(ov.__shEnd || ov.classList.contains("shx")) rest(ov, c);
    if(calm || light()) return; var s = fromOf(ov); if(s) bloom(ov, c, s); }

  // מסך פנימי (iframe שקוף): באנדרואיד הזכוכית מטשטשת רק את מה שבתוך המסך עצמו, והטקסט נשאר חד דרכה. כל עוד חלון פתוח — אותו רקע בדיוק, באותו מקום, גם בתוך המסך הפנימי
  function under(){ if(!R.classList.contains("embed")) return; var on = !!D.querySelector(".ov:not([hidden]),.ov.shx");
    if(on && !R.classList.contains("ovon")){ try{ var q = window.frameElement.getBoundingClientRect(), w = window.parent; R.style.setProperty("--fx", (-q.left) + "px"); R.style.setProperty("--fy", (-q.top) + "px"); R.style.setProperty("--fw", w.innerWidth + "px"); R.style.setProperty("--fh", w.innerHeight + "px"); }catch(e){ return; } }
    R.classList.toggle("ovon", on); }

  new MutationObserver(function(recs){
    var seen = [], was = [];   // לכל חלון: המצב לפני רצף השינויים הזה (רק מעבר אמיתי מ"פתוח" ל"סגור" מקבל אנימציה)
    for(var i = 0; i < recs.length; i++){ var r = recs[i], ov = r.target;
      if(r.type === "childList"){ [].forEach.call(r.addedNodes, function(n){ if(n.nodeType === 1 && n.matches && n.matches(OV) && !n.hidden) tag(n); }); continue; }
      if(!ov.matches || !ov.matches(OV) || seen.indexOf(ov) >= 0) continue;
      seen.push(ov); was.push(r.oldValue === null);
    }
    if(seen.length){ under(); try{ if(R.classList.contains("embed") && window.parent.syncIfModal_) window.parent.syncIfModal_(); }catch(e){} }   // ההאפלה של כל האפליקציה נכנסת באותו רגע
    seen.forEach(function(ov, k){ if(!ov.hidden) enter(ov); else if(was[k]) leave(ov); });
    if(seen.length) under();
  }).observe(D.documentElement, { attributes: true, attributeFilter: ["hidden"], attributeOldValue: true, subtree: true, childList: true });
  function boot(){ all(tag); } if(D.body) boot(); D.addEventListener("DOMContentLoaded", boot);
  try{ matchMedia("(min-width:900px)").addEventListener("change", function(){ all(function(ov){ if(!ov.hidden) tag(ov); }); }); }catch(e){}

  // ----- החלקה למטה -----
  var g = null;
  function chainTop(t, card){ for(var n = t; n && n !== card.parentElement; n = n.parentElement){ if(n.scrollTop > 0) return false; } return true; }
  function begin(ov, card, x, y, mouse, t){
    var can = !!closer(card), h = card.getBoundingClientRect().height || 300;
    if(!can && h > (window.innerHeight || 700) - 60) return;   // מסך מלא שאין לו סגירה הוא מסך, לא גיליון — לא זז
    g = { ov: ov, card: card, x0: x, y0: y, y: 0, on: false, no: false, mouse: !!mouse, t: t, can: can, bg: rgba(ov), h: h, s: [{ y: y, t: Date.now() }] };
    if(mouse) hold();
  }
  function hold(){ g.on = true; g.ov.__op = null; stop(g.card); extras(g.ov, g.card); g.card.style.willChange = "transform"; g.card.style.animation = "none"; g.card.style.transition = "none"; g.ov.style.animation = "none"; }
  function move(x, y, e){ if(!g || g.no) return;
    var dx = x - g.x0, dy = y - g.y0;
    if(!g.on){
      if(Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      if(dy <= 0 || Math.abs(dx) > Math.abs(dy) || !chainTop(g.t, g.card) || (e && e.cancelable === false)){ g.no = true; return; }
      hold();
    }
    if(e && e.cancelable) e.preventDefault();
    var d = Math.max(0, dy); if(!g.can) d = 46 * (1 - Math.exp(-d / 160));   // חלון שלא נסגר: נמתח מעט ונעצר
    g.y = d; g.card.style.transform = "translateY(" + d.toFixed(1) + "px)";
    if(g.bg && g.can) g.ov.style.backgroundColor = col(g.bg, 1 - Math.min(1, d / g.h) * .85);
    var now = Date.now(); g.s.push({ y: y, t: now }); while(g.s.length > 2 && now - g.s[0].t > 90) g.s.shift();
  }
  function end(cancel){ if(!g) return; var q = g; g = null; if(!q.on) return;
    var a = q.s[0], b = q.s[q.s.length - 1], dt = Date.now() - a.t, v = dt > 0 ? (b.y - a.y) / dt : 0;   // פיקסלים לאלפית שנייה, חיובי = למטה. אצבע שנעצרה לפני ההרמה — מהירות אפס
    if(!cancel && q.can && v > -.15 && (q.y > q.h * .33 || (q.y > 24 && v > .4))){
      var c = closer(q.card); q.ov.__shD = { y: q.y, v: v };
      if(c){ try{ c.click(); }catch(e){} }
      if(q.ov.hidden || !q.ov.isConnected) return;   // נסגר: התנועה ממשיכה מהמקום שבו האצבע עזבה (leave)
      q.ov.__shD = null;
    }
    back(q);
  }
  function back(q){ var c = q.card, ov = q.ov, from = c.style.transform || "none", bg0 = ov.style.backgroundColor;
    c.style.transform = ""; c.style.transition = ""; ov.style.backgroundColor = "";
    var fin = function(){ stop(c); stop(ov); c.style.animation = ""; ov.style.animation = ""; c.style.willChange = ""; };
    if(calm){ fin(); return; }
    var a = run(c, [{ transform: from }, { transform: "none" }], BACK, "cubic-bezier(.2,.9,.3,1.12)");
    if(bg0 && q.bg) run(ov, [{ backgroundColor: bg0 }, { backgroundColor: col(q.bg, 1) }], 260, "ease-out");
    if(a) a.onfinish = fin; setTimeout(fin, BACK + 80);
  }
  function hit(t){ if(!t || !t.closest) return null; var ov = t.closest(OV); if(!ov || ov.hidden || !ov.classList.contains("sh-s")) return null;
    var card = cardOf(ov); if(!card || !card.contains(t)) return null; return { ov: ov, card: card }; }
  D.addEventListener("touchstart", function(e){ if(g || e.touches.length !== 1) return; var t = e.target, h = hit(t); if(!h) return;
    if(t.closest("input[type=range],textarea,select,canvas,[data-nodrag]")) return;
    var p = e.touches[0]; begin(h.ov, h.card, p.clientX, p.clientY, false, t); if(g) g.id = p.identifier;
  }, { passive: true, capture: true });
  D.addEventListener("touchmove", function(e){ if(!g || g.mouse) return; var p = null;
    for(var i = 0; i < e.touches.length; i++) if(e.touches[i].identifier === g.id) p = e.touches[i];
    if(!p || e.touches.length > 1){ if(g.on) end(true); else g = null; return; }
    move(p.clientX, p.clientY, e);
  }, { passive: false, capture: true });
  D.addEventListener("touchend", function(){ if(g && !g.mouse) end(false); }, { passive: true, capture: true });
  D.addEventListener("touchcancel", function(){ if(g && !g.mouse) end(true); }, { passive: true, capture: true });
  // עכבר: גוררים מהידית שבראש החלון
  D.addEventListener("pointerdown", function(e){ if(g || e.pointerType !== "mouse" || e.button !== 0) return; var gr = e.target.closest && e.target.closest(".grab"); if(!gr) return;
    var h = hit(gr.parentElement); if(!h) return; begin(h.ov, h.card, e.clientX, e.clientY, true, gr); if(!g) return; g.id = e.pointerId; try{ gr.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); }, true);
  D.addEventListener("pointermove", function(e){ if(g && g.mouse && e.pointerId === g.id) move(e.clientX, e.clientY, null); }, true);
  D.addEventListener("pointerup", function(e){ if(g && g.mouse && e.pointerId === g.id) end(false); }, true);
  D.addEventListener("pointercancel", function(e){ if(g && g.mouse && e.pointerId === g.id) end(true); }, true);
})();
