/* (רון 30/11) "בועת בחירה" כמו בבורר "איזו סירה" — בכל בורר: הבועה יושבת בתוך הבורר ונמתחת כמו טיפה בדרך לאפשרות החדשה.
   חלק מהבורר (לא שכבה צפה) — לכן לא נגררת כשהעמוד מתחלף. ממשיכה מהמקום הקודם גם כשהבורר מצטייר מחדש. */
(function(){
  if (window.__segpill) return; window.__segpill = 1;
  var SEL = window.SEGPILL_SEL || ".types,.branches,.seg2,.seg,.looks,.bfilter,.filters,#tfilter,nav[role=tablist],.msw";   // (רון 1/12) גם סרגל הלשוניות למטה   // (רון 1/12) בכל בורר של בחירה אחת — גם המסננים
  var calm = false; try{ calm = matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
  var st = document.createElement("style");
  st.textContent = ".pilled:not(nav){position:relative}.pilled{isolation:isolate}.pilled>button,.pilled>.segopt{position:relative;z-index:1}" +
    ".pilled>.segpill{position:absolute;z-index:0;left:0;top:0;width:0;height:0;pointer-events:none;box-sizing:border-box;border:1px solid transparent;opacity:0;transition:opacity .2s ease}" +
    ".pilled.pilled.pilled>button[aria-pressed=\"true\"],.pilled.pilled.pilled>button[aria-selected=\"true\"],.pilled.pilled.pilled>button.on,.pilled.pilled.pilled>.segopt.on{background:transparent!important;box-shadow:none!important;border-color:transparent!important}"+
    /* (רון 1/12) בזמן התנועה הבועה היא טיפת זכוכית מעל האפשרויות (כמו פעם), ובסוף נוחתת ונהיית הבחירה */
    ".pilled>.segpill.glassy{z-index:2;background:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.12) 50%,rgba(255,255,255,.24))!important;box-shadow:inset 0 1px 1px rgba(255,255,255,.98),inset 0 -1px 1px rgba(255,255,255,.5),inset 0 0 0 1px rgba(255,255,255,.55),inset 0 -8px 14px -6px rgba(255,255,255,.5),0 12px 26px rgba(20,40,80,.26)!important;-webkit-backdrop-filter:saturate(190%) brightness(1.12) contrast(1.04);backdrop-filter:saturate(190%) brightness(1.12) contrast(1.04)}"+
    "@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .pilled>.segpill.glassy{background:rgba(255,255,255,.12)!important}}:root[data-theme=\"dark\"] .pilled>.segpill.glassy{background:rgba(255,255,255,.12)!important}";
  document.head.appendChild(st);
  var last = new Map(), busy = false;
  function selOf(g){ return [].filter.call(g.querySelectorAll(':scope>button[aria-pressed="true"],:scope>button[aria-selected="true"],:scope>button.on,:scope>.segopt.on'), function(b){ return b.offsetWidth > 0; })[0] || null; }   // רק כפתור שמוצג
  function keyOf(g){ if (g.id) return "#" + g.id; var c = String(g.className || "").split(/\s+/).filter(function(x){ return x && x !== "pilled"; })[0];
    if (!c) return g.tagName;
    return "." + c + ":" + [].indexOf.call(document.querySelectorAll("." + c), g); }
  // המראה של הכפתור הנבחר (רקע, צל, פינות) — הבועה לובשת אותו
  // (רון 1/12) בלי מעבר (transition) בזמן המדידה — אחרת נמדד הצבע של תחילת המעבר (שקוף) והבועה לא נראית עד הלחיצה הראשונה
  function lookOf(g, b){ busy = true; var tr = b.style.transition; b.style.transition = "none"; g.classList.remove("pilled"); var cs = getComputedStyle(b);
    var L = { bi: cs.backgroundImage, bc: cs.backgroundColor, bo: cs.backgroundOrigin, bcl: cs.backgroundClip, sh: cs.boxShadow, br: cs.borderRadius };
    g.classList.add("pilled"); void b.offsetWidth; b.style.transition = tr; busy = false; return L; }
  function place(g, animate){
    var b = selOf(g), p = g.querySelector(":scope>.segpill");
    if (!b || !b.offsetWidth){ if (p) p.style.opacity = "0"; return; }
    if (!p){ p = document.createElement("i"); p.className = "segpill"; p.setAttribute("aria-hidden", "true"); g.insertBefore(p, g.firstChild); }
    if (!g._look) g._look = lookOf(g, b);
    if (p._lk !== g._look){ var L = p._lk = g._look;   // (רון 1/12) גם כשהבורר מצטייר מחדש והבועה נוצרת שוב — היא מקבלת את המראה (אחרת נשארה שקופה)
      p.style.backgroundImage = L.bi; p.style.backgroundColor = L.bc; p.style.backgroundOrigin = L.bo; p.style.backgroundClip = L.bcl; p.style.boxShadow = L.sh; p.style.borderRadius = L.br; }
    // (רון 1/12) בבורר מימין לשמאל הבועה נמדדת מהקצה הימני — כך היא נשארת על הכפתור גם כשהבורר מתרחב (סרגל הלשוניות)
    var rtl = getComputedStyle(g).direction === "rtl", side = rtl ? "right" : "left";
    var r = { l: rtl ? g.clientWidth - b.offsetLeft - b.offsetWidth : b.offsetLeft, t: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight }, k = keyOf(g), o = last.get(k); last.set(k, r);
    var f = function(x){ var o2 = { top: x.t + "px", width: x.w + "px", height: x.h + "px" }; o2[side] = x.l + "px"; return o2; };
    var s = f(r); p.style[rtl ? "left" : "right"] = "auto"; p.style[side] = s[side]; p.style.top = s.top; p.style.width = s.width; p.style.height = s.height; p.style.opacity = "1";
    if (animate && o && !calm && p.animate && (Math.abs(o.l - r.l) > 1 || Math.abs(o.t - r.t) > 1)){
      // (רון 1/12, כמו אצל אפל) בדרך הבועה נמתחת ומתרוממת (גדלה מעט, צל עמוק) — ונוחתת עם קפיצה קטנה
      var mw = Math.max(o.w, r.w) + Math.abs(r.l - o.l) * .5, mid = { l: (o.l + r.l) / 2 + (Math.max(o.w, r.w) - mw) / 2, t: (o.t + r.t) / 2, w: mw, h: Math.max(o.h, r.h) };
      var m = f(mid); m.offset = .42; m.transform = "scale(1.03,1.16)"; var k0 = f(o), k1 = f(r); k0.transform = "scale(1)"; k1.transform = "scale(1)";
      try{ p.classList.add("glassy"); clearTimeout(p._gt);
        var an=p.animate([k0, m, k1], { duration: 560, easing: "cubic-bezier(.3,1.3,.5,1)" });
        var land=function(){ clearTimeout(p._gt); p.classList.remove("glassy"); };
        an.onfinish=land; an.oncancel=land; p._gt=setTimeout(land, 800); }catch(e){ p.classList.remove("glassy"); }
    }
  }
  // גודל הבורר השתנה (למשל סרגל הלשוניות מתכווץ בגלילה, "תקלות" נפתח) — הבועה עוברת למקום בלי אנימציה
  var ro = window.ResizeObserver ? new ResizeObserver(function(es){ es.forEach(function(e){ var g = e.target.classList.contains("pilled") ? e.target : e.target.parentNode; if (g && g.classList && g.classList.contains("pilled")) place(g, false); }); }) : null;
  function scan(animate){ document.querySelectorAll(SEL).forEach(function(g){ if (g.closest("[hidden]")) return; if (!g.classList.contains("pilled")) g.classList.add("pilled");
    if (ro && !g._ro){ g._ro = 1; ro.observe(g); [].forEach.call(g.querySelectorAll(":scope>button,:scope>.segopt"), function(b){ ro.observe(b); }); }
    place(g, animate); }); }
  var raf = 0, pend = false;
  function later(){ if (busy) return; pend = true; if (raf) return; raf = requestAnimationFrame(function(){ raf = 0; if (pend){ pend = false; scan(true); } }); }
  function go(){
    scan(false);
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed", "aria-selected", "class", "hidden"] });
    window.addEventListener("resize", function(){ last.clear(); scan(false); }, { passive: true });
    // בהיר / כהה התחלף — מודדים שוב את המראה של הבחירה
    var relook = function(){ document.querySelectorAll(".pilled").forEach(function(g){ g._look = null; }); scan(false); };
    try{ matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function(){ setTimeout(relook, 50); }); }catch(e){}
    new MutationObserver(function(){ setTimeout(relook, 50); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-glass"] });
  }
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
})();
