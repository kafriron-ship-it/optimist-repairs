// (רון 12/12) "כשאתה פותח משהו — שזה יחליק ויגדל, וכשאתה סוגר — שתוכל להחליק למטה וזה ייסגר באותה הצורה, ממש כמו שאפל עושים".
// כל חלון שנפתח מעל המסך (במסך הראשי: .pick, המשוב והשיתוף · במסכי הנוכחות והשעות: .ov) מתנהג כמו גיליון של אפל:
//  1. נפתח: עולה מלמטה וגדל מעט, והרקע מתעמעם.
//  2. נסגר — בכפתור, בלחיצה בחוץ או בהחלקה: יורד וקטן באותה תנועה, והרקע מתבהר.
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
  var OPEN = 500, CLOSE = 400, BACK = 420;

  // ----- מראה: פתיחה (CSS, כדי שתעבוד גם בפתיחה הראשונה), "רוח" של חלון שנסגר, ידית -----
  var css = D.createElement("style");
  css.textContent =
    ".shx[hidden]{display:flex!important;pointer-events:none!important}" +
    ".sh-s>.sh-c{transform-origin:50% 100%;overscroll-behavior:contain}" +
    ".ov>.box{position:relative}" +
    ".ov>.box::before{content:\"\";display:block;width:38px;height:5px;margin:-7px auto 6px;border-radius:3px;background:color-mix(in srgb,var(--ink,#123) 22%,transparent)}" +
    "@media (min-width:900px){.ov>.box::before{content:none}}" +
    (calm ? "" :
    "@keyframes shUp{from{transform:translateY(calc(100% + 48px)) scale(.94)}}" +
    "@keyframes shPop{from{opacity:0;transform:scale(.92)}}" +
    "@keyframes shDim{from{background-color:transparent;-webkit-backdrop-filter:blur(0);backdrop-filter:blur(0)}}" +
    ".sh-s:not([hidden]){animation:shDim .32s ease-out!important}" +
    ".sh-s:not([hidden])>.sh-c{animation:shUp " + OPEN + "ms " + EASE + "!important}" +
    ".sh-d:not([hidden]){animation:shDim .26s ease-out!important}" +
    ".sh-d:not([hidden])>.sh-c{animation:shPop .34s " + EASE + "!important}");
  (D.head || R).appendChild(css);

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
  function run(el, frames, ms, ease){ try{ var a = el.animate(frames, { duration: ms, easing: ease || EASE, fill: "both" }); a.id = "sh"; return a; }catch(e){ return null; } }

  // ----- סגירה: החלון כבר "מוסתר" מבחינת האפליקציה; הוא רק נשאר על המסך עוד רגע, יורד ונעלם -----
  function leave(ov){ var c = cardOf(ov); if(!c) return;
    var d = ov.__shD || null; ov.__shD = null;
    if(calm || !ov.isConnected){ rest(ov, c); return; }
    var sheet = ov.classList.contains("sh-s"), bg = rgba(ov), from = c.style.transform || "none", h = c.getBoundingClientRect().height || 300;
    var ms = CLOSE; if(d){ ms = Math.max(140, Math.min(CLOSE, (h - d.y) / Math.max(d.v, .9))); }
    ov.classList.add("shx"); try{ ov.inert = true; }catch(e){}
    stop(ov); stop(c); c.style.animation = "none"; ov.style.animation = "none";
    var a = run(c, sheet ? [{ transform: from }, { transform: "translateY(calc(100% + 48px)) scale(.94)" }] : [{ transform: from, opacity: 1 }, { transform: "scale(.94)", opacity: 0 }], ms, d ? "cubic-bezier(.2,.6,.4,1)" : EASE);
    var cs = getComputedStyle(ov), bf = cs.backdropFilter || cs.webkitBackdropFilter || "", f0 = {}, f1 = {};   // הרקע מתבהר והטשטוש שלו נמוג יחד עם החלון
    if(bg){ f0.backgroundColor = ov.style.backgroundColor || col(bg, 1); f1.backgroundColor = col(bg, 0); }
    if(bf && bf !== "none"){ f0.backdropFilter = f0.webkitBackdropFilter = bf; f1.backdropFilter = f1.webkitBackdropFilter = "blur(0px)"; }
    if(bg || f0.backdropFilter) run(ov, [f0, f1], ms, "ease-out");
    var done = false, end = function(){ if(done) return; done = true; if(ov.__shEnd === end) rest(ov, c); };
    ov.__shEnd = end; if(a) a.onfinish = end; setTimeout(end, ms + 80);
  }
  function rest(ov, c){ ov.__shEnd = null; stop(ov); stop(c); ov.classList.remove("shx"); try{ ov.inert = false; }catch(e){}
    c.style.transform = ""; c.style.transition = ""; c.style.animation = ""; ov.style.backgroundColor = ""; ov.style.animation = ""; }
  function enter(ov){ var c = tag(ov); if(!c) return; if(ov.__shEnd || ov.classList.contains("shx")) rest(ov, c); }

  new MutationObserver(function(recs){
    var seen = [], was = [];   // לכל חלון: המצב לפני רצף השינויים הזה (רק מעבר אמיתי מ"פתוח" ל"סגור" מקבל אנימציה)
    for(var i = 0; i < recs.length; i++){ var r = recs[i], ov = r.target;
      if(r.type === "childList"){ [].forEach.call(r.addedNodes, function(n){ if(n.nodeType === 1 && n.matches && n.matches(OV) && !n.hidden) tag(n); }); continue; }
      if(!ov.matches || !ov.matches(OV) || seen.indexOf(ov) >= 0) continue;
      seen.push(ov); was.push(r.oldValue === null);
    }
    seen.forEach(function(ov, k){ if(!ov.hidden) enter(ov); else if(was[k]) leave(ov); });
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
  function hold(){ g.on = true; stop(g.card); g.card.style.animation = "none"; g.card.style.transition = "none"; g.ov.style.animation = "none"; }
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
    var fin = function(){ stop(c); stop(ov); c.style.animation = ""; ov.style.animation = ""; };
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
