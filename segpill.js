/* (רון 30/11) "בועת בחירה" כמו בבורר "איזו סירה" — בכל בורר: הבועה יושבת בתוך הבורר ונמתחת כמו טיפה בדרך לאפשרות החדשה.
   חלק מהבורר (לא שכבה צפה) — לכן לא נגררת כשהעמוד מתחלף. ממשיכה מהמקום הקודם גם כשהבורר מצטייר מחדש. */
(function(){
  if (window.__segpill) return; window.__segpill = 1;
  var SEL = window.SEGPILL_SEL || ".types,.branches,.seg2,.seg,.looks";
  var calm = false; try{ calm = matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
  var st = document.createElement("style");
  st.textContent = ".pilled{position:relative;isolation:isolate}.pilled>button{position:relative;z-index:1}" +
    ".pilled>.segpill{position:absolute;z-index:0;left:0;top:0;width:0;height:0;pointer-events:none;box-sizing:border-box;border:1px solid transparent;opacity:0;transition:opacity .2s ease}" +
    ".pilled.pilled.pilled>button[aria-pressed=\"true\"],.pilled.pilled.pilled>button.on{background:transparent!important;box-shadow:none!important;border-color:transparent!important}";
  document.head.appendChild(st);
  var last = new Map(), busy = false;
  function selOf(g){ return [].filter.call(g.querySelectorAll(':scope>button[aria-pressed="true"],:scope>button.on'), function(b){ return b.offsetWidth > 0; })[0] || null; }   // רק כפתור שמוצג
  function keyOf(g){ if (g.id) return "#" + g.id; var c = String(g.className || "").split(/\s+/).filter(function(x){ return x && x !== "pilled"; })[0] || "g";
    return "." + c + ":" + [].indexOf.call(document.querySelectorAll("." + c), g); }
  // המראה של הכפתור הנבחר (רקע, צל, פינות) — הבועה לובשת אותו
  function lookOf(g, b){ busy = true; g.classList.remove("pilled"); var cs = getComputedStyle(b);
    var L = { bi: cs.backgroundImage, bc: cs.backgroundColor, bo: cs.backgroundOrigin, bcl: cs.backgroundClip, sh: cs.boxShadow, br: cs.borderRadius };
    g.classList.add("pilled"); busy = false; return L; }
  function place(g, animate){
    var b = selOf(g), p = g.querySelector(":scope>.segpill");
    if (!b || !b.offsetWidth){ if (p) p.style.opacity = "0"; return; }
    if (!p){ p = document.createElement("i"); p.className = "segpill"; p.setAttribute("aria-hidden", "true"); g.insertBefore(p, g.firstChild); }
    if (!g._look){ var L = g._look = lookOf(g, b);
      p.style.backgroundImage = L.bi; p.style.backgroundColor = L.bc; p.style.backgroundOrigin = L.bo; p.style.backgroundClip = L.bcl; p.style.boxShadow = L.sh; p.style.borderRadius = L.br; }
    var r = { l: b.offsetLeft, t: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight }, k = keyOf(g), o = last.get(k); last.set(k, r);
    var f = function(x){ return { left: x.l + "px", top: x.t + "px", width: x.w + "px", height: x.h + "px" }; };
    var s = f(r); p.style.left = s.left; p.style.top = s.top; p.style.width = s.width; p.style.height = s.height; p.style.opacity = "1";
    if (animate && o && !calm && p.animate && (Math.abs(o.l - r.l) > 1 || Math.abs(o.t - r.t) > 1)){
      var mw = Math.max(o.w, r.w) + Math.abs(r.l - o.l) * .55, mid = { l: (o.l + r.l) / 2 + (Math.max(o.w, r.w) - mw) / 2, t: (o.t + r.t) / 2 + Math.min(o.h, r.h) * .08, w: mw, h: Math.min(o.h, r.h) * .84 };
      var m = f(mid); m.offset = .45;
      try{ p.animate([f(o), m, f(r)], { duration: 540, easing: "cubic-bezier(.3,1.25,.5,1)" }); }catch(e){}
    }
  }
  function scan(animate){ document.querySelectorAll(SEL).forEach(function(g){ if (g.closest("[hidden]")) return; if (!g.classList.contains("pilled")) g.classList.add("pilled"); place(g, animate); }); }
  var raf = 0, pend = false;
  function later(){ if (busy) return; pend = true; if (raf) return; raf = requestAnimationFrame(function(){ raf = 0; if (pend){ pend = false; scan(true); } }); }
  function go(){
    scan(false);
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed", "class", "hidden"] });
    window.addEventListener("resize", function(){ last.clear(); scan(false); }, { passive: true });
  }
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
})();
