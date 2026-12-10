// (רון 10/12) כפתור שנפתח במגע, בסגנון אפל.
// כפתור שמציג רק סמל נפתח לקפסולה עם הכיתוב שלו בלחיצה ארוכה (או כשמרחפים מעליו עם עכבר, או מגיעים אליו במקלדת).
// לחיצה רגילה מפעילה את הכפתור מיד, בלי קפסולה. לחיצה ארוכה רק מציגה: מרימים את האצבע, הכיתוב נשאר פתוח שתי שניות (האצבע כבר לא מסתירה),
// והכפתור לא מופעל. לחיצה על הקפסולה הפתוחה מפעילה אותו. שכבת תצוגה בלבד: הכפתור עצמו לא משתנה.
// הכיתוב נלקח מ-data-xl, ואם אין — מ-aria-label / title / הטקסט המוסתר של הכפתור. כפתור שכבר מציג טקסט לא מקבל קפסולה.
// כיבוי לאזור שלם: data-xl-off על אב. כיבוי לכפתור: data-xl="-".
(function(){
  if(window.__xbtn) return; window.__xbtn = 1;
  var D = document, R = D.documentElement;
  var HOLD = 400, STAY = 2000, HOVER = 320, MINSHOW = 420, PAD = 16, EDGE = 8;
  var pill = null, ic = null, tx = null, cur = null, pend = null, st0 = null;
  var openT = 0, closeT = 0, hideT = 0, maxT = 0, eatT = 0, shownAt = 0, sx = 0, sy = 0, lastTouch = 0, peek = false, linger = false, eat = null, mine = false;
  var calm = false; try{ calm = matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}

  var css = D.createElement("style");
  css.textContent =
    ".xl-pill{position:fixed;z-index:2147483000;box-sizing:border-box;pointer-events:none;overflow:hidden;display:none;margin:0;padding:0;direction:rtl;" +
      "font:600 .9375rem/1 var(--body,system-ui,-apple-system,'Segoe UI',Arial,sans-serif);letter-spacing:0;white-space:nowrap;-webkit-font-smoothing:antialiased;" +
      "transition:width .42s cubic-bezier(.3,1.42,.42,1),box-shadow .3s ease,filter .3s ease;will-change:width}" +
    ".xl-pill.xl-out{transition:width .22s cubic-bezier(.4,0,.2,1),box-shadow .2s ease,filter .2s ease,opacity .12s ease}" +
    ".xl-pill.xl-on{filter:brightness(1.06) saturate(1.06)}" +
    ".xl-pill.xl-fill.xl-on{box-shadow:inset 0 1px 0 rgba(255,255,255,.38),0 12px 30px rgba(10,20,40,.30),0 2px 6px rgba(10,20,40,.16)!important}" +
    ".xl-pill.xl-glass{background:linear-gradient(180deg,rgba(255,255,255,.80),rgba(255,255,255,.56));border:1px solid rgba(255,255,255,.75);" +
      "-webkit-backdrop-filter:blur(22px) saturate(190%);backdrop-filter:blur(22px) saturate(190%);" +
      "box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -8px 14px -10px rgba(255,255,255,.7),0 0 0 .5px rgba(15,35,75,.10)}" +
    ".xl-pill.xl-glass.xl-on{box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -8px 14px -10px rgba(255,255,255,.7),0 14px 34px rgba(15,35,75,.24),0 2px 6px rgba(15,35,75,.12),0 0 0 .5px rgba(15,35,75,.10)}" +
    ".xl-pill.xl-glass.xl-dk{background:linear-gradient(180deg,rgba(86,104,138,.66),rgba(40,54,82,.62));border:1px solid rgba(255,255,255,.16);" +
      "box-shadow:inset 0 1px 0 rgba(255,255,255,.26),inset 0 -8px 14px -10px rgba(255,255,255,.14)}" +
    ".xl-pill.xl-glass.xl-dk.xl-on{box-shadow:inset 0 1px 0 rgba(255,255,255,.26),inset 0 -8px 14px -10px rgba(255,255,255,.14),0 14px 34px rgba(0,0,0,.5),0 2px 6px rgba(0,0,0,.3)}" +
    ".xl-ic{position:absolute;display:block;line-height:0}" +
    ".xl-tx{position:absolute;top:0;bottom:0;display:flex;align-items:center;overflow:hidden;text-overflow:ellipsis;opacity:0;transform:translateX(var(--xl-dx,8px));" +
      "transition:opacity .2s ease .07s,transform .42s cubic-bezier(.3,1.42,.42,1) .03s}" +
    ".xl-tx>b{font-weight:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".xl-on .xl-tx{opacity:1;transform:none}" +
    ".xl-out .xl-tx{transition:opacity .09s ease,transform .2s ease}" +
    ".xl-src{opacity:0!important}.xl-hold{transition:none!important;animation:none!important}" +
    "@media (prefers-reduced-motion: reduce){.xl-pill,.xl-tx{transition:opacity .15s ease!important;transform:none!important}}";
  (D.head || R).appendChild(css);

  function rgbaOf(s){ var m = /rgba?\(([^)]+)\)/.exec(s || ""), c = /color\(srgb ([^)]+)\)/.exec(s || ""), p;
    if(c && (!m || c.index < m.index)){ p = c[1].split(/[\s\/]+/).filter(String).map(parseFloat); return { r:p[0]*255, g:p[1]*255, b:p[2]*255, a:p.length > 3 ? p[3] : 1 }; }
    if(!m) return null; p = m[1].split(/[,\s\/]+/).filter(String).map(parseFloat); return { r:p[0], g:p[1], b:p[2], a:p.length > 3 ? p[3] : 1 }; }
  function dark(){ var t = R.getAttribute("data-theme"); if(t) return t === "dark"; try{ return matchMedia("(prefers-color-scheme: dark)").matches; }catch(e){ return false; } }

  // הטקסט שנראה על הכפתור, והטקסט שמוסתר בו (גופן בגודל אפס / מוסתר לקוראי מסך בלבד)
  function texts(b){ var w = D.createTreeWalker(b, NodeFilter.SHOW_TEXT, null), n, vis = "", hid = "";
    while((n = w.nextNode())){ var v = n.nodeValue.replace(/\s+/g, " ").trim(); if(!v) continue; var p = n.parentElement; if(!p || p.closest("svg,script,style")) continue;
      var cs = getComputedStyle(p), off = parseFloat(cs.fontSize) < 1 || cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0 || (p !== b && (p.offsetWidth <= 1 || p.offsetHeight <= 1));
      if(off) hid += " " + v; else vis += " " + v; }
    return { vis:vis.trim(), hid:hid.trim() }; }
  function label(b){
    var d = b.getAttribute("data-xl"); if(d === "-") return ""; if(d) return d.trim();
    var t = texts(b), pic = !!b.querySelector("svg,img");
    if(/[A-Za-z֐-׿؀-ۿ]/.test(t.vis)) return "";              // כבר מציג מילים
    if(!pic && !t.vis && d === null) return "";                                    // לא סמל (למשל תא ריק)
    if(!pic && /[0-9]/.test(t.vis) && d === null) return "";                       // מספר בלבד (יום בלוח שנה)
    return (b.getAttribute("aria-label") || b.getAttribute("title") || t.hid || "").replace(/\s+/g, " ").trim(); }
  function find(e){ var el = e.target; if(!el || !el.closest) return null;
    var b = el.closest("button,[role=button],summary,a[data-xl],label[data-xl]"); if(!b || b.disabled || b.getAttribute("aria-disabled") === "true") return null;
    if(b.closest("[data-xl-off]")) return null; return b; }

  function make(){ if(pill) return; pill = D.createElement("div"); pill.className = "xl-pill"; pill.setAttribute("aria-hidden", "true");
    ic = D.createElement("span"); ic.className = "xl-ic"; tx = D.createElement("span"); tx.className = "xl-tx"; tx.appendChild(D.createElement("b")); pill.appendChild(ic); pill.appendChild(tx); }
  function iconOf(b, cs, r){
    var src = b.querySelector("svg,img"), c, box;
    if(src && src.getClientRects().length){
      c = src.cloneNode(true); box = src.getBoundingClientRect();
      var A = [src].concat([].slice.call(src.querySelectorAll("*"))), Z = [c].concat([].slice.call(c.querySelectorAll("*")));
      A.forEach(function(el, i){ var s = getComputedStyle(el), z = Z[i].style;
        ["fill","stroke","strokeWidth","strokeLinecap","strokeLinejoin","strokeDasharray","opacity","fillOpacity","strokeOpacity","color"].forEach(function(k){ try{ z[k] = s[k]; }catch(e){} }); });
      c.removeAttribute("id"); c.removeAttribute("class"); c.style.width = box.width + "px"; c.style.height = box.height + "px"; c.style.margin = "0"; c.style.display = "block"; c.style.flex = "none";
      return { el:c, box:box };
    }
    c = b.cloneNode(true); [c].concat([].slice.call(c.querySelectorAll("[id]"))).forEach(function(x){ x.removeAttribute("id"); });   // סמל שמצויר ב-CSS או תו (✕): משכפלים את הכפתור כולו, בלי הרקע שלו
    c.classList.remove("xl-src", "xl-hold"); c.setAttribute("tabindex", "-1"); c.setAttribute("aria-hidden", "true");
    c.style.cssText += ";background:none!important;border-color:transparent!important;box-shadow:none!important;margin:0!important;position:static!important;transform:none!important;opacity:1!important;" +
      "-webkit-backdrop-filter:none!important;backdrop-filter:none!important;pointer-events:none!important;width:" + r.width + "px!important;height:" + r.height + "px!important;min-width:0!important;" +
      "font:" + cs.font + ";color:" + cs.color + ";box-sizing:border-box";
    return { el:c, box:r };
  }

  function open(b, t){
    shut(true); make();
    var r = b.getBoundingClientRect(); if(r.width < 8 || r.height < 8) return;
    var cs = getComputedStyle(b), vw = R.clientWidth, W = r.width, H = r.height, s = pill.style;
    var bg = rgbaOf(cs.backgroundColor), img = cs.backgroundImage && cs.backgroundImage !== "none", clear = (!bg || bg.a < .12) && !img;
    pill.className = "xl-pill " + (clear ? "xl-glass" + (dark() ? " xl-dk" : "") : "xl-fill");
    s.cssText = ""; s.display = "block"; s.top = r.top + "px"; s.height = H + "px"; s.width = W + "px"; s.color = cs.color;
    var rad = parseFloat(cs.borderTopLeftRadius) || 0; s.borderRadius = (rad >= H / 3 ? H / 2 : Math.max(rad, 10)) + "px";
    if(!clear){ s.background = cs.background; s.border = cs.borderTopWidth + " " + cs.borderTopStyle + " " + cs.borderTopColor; s.boxShadow = cs.boxShadow;
      if(cs.backdropFilter && cs.backdropFilter !== "none"){ s.backdropFilter = cs.backdropFilter; s.webkitBackdropFilter = cs.backdropFilter; } }
    if(!pill.parentNode || pill.parentNode !== D.body) D.body.appendChild(pill);
    var bw = parseFloat(getComputedStyle(pill).borderLeftWidth) || 0;
    // הכיתוב: נפתח לצד שיש בו מקום (בעברית — קודם שמאלה)
    var bEl = tx.firstChild; bEl.textContent = t; tx.style.cssText = ""; bEl.style.maxWidth = "none";
    var tw = Math.ceil(bEl.getBoundingClientRect().width), freeL = r.left - EDGE, freeR = vw - r.right - EDGE, need = tw + PAD, rtl = (cs.direction || "rtl") === "rtl";
    var left = rtl ? (need <= freeL || freeL >= freeR) : !(need <= freeR || freeR >= freeL), room = left ? freeL : freeR;
    if(need > room){ need = Math.max(0, room); bEl.style.maxWidth = Math.max(0, need - PAD) + "px"; }
    if(need < 26) { s.display = "none"; return; }                                  // אין מקום לכיתוב — לא פותחים
    if(left){ s.right = (vw - r.right) + "px"; s.left = "auto"; tx.style.right = (W - bw) + "px"; tx.style.paddingLeft = (PAD - 2) + "px"; pill.style.setProperty("--xl-dx", "10px"); }
    else { s.left = r.left + "px"; s.right = "auto"; tx.style.left = (W - bw) + "px"; tx.style.paddingRight = (PAD - 2) + "px"; pill.style.setProperty("--xl-dx", "-10px"); }
    // הסמל: נשאר בדיוק במקום שלו
    var k = iconOf(b, cs, r); ic.textContent = ""; ic.appendChild(k.el); ic.style.cssText = "";
    ic.style.top = (k.box.top - r.top - bw) + "px";
    if(left) ic.style.right = (r.right - k.box.right - bw) + "px"; else ic.style.left = (k.box.left - r.left - bw) + "px";
    st0 = { w:W, r:r }; cur = b; shownAt = Date.now();
    b.classList.add("xl-hold"); b.classList.add("xl-src");
    void pill.offsetWidth;
    pill.classList.add("xl-on"); s.width = (W + need) + "px";
    clearTimeout(maxT); maxT = setTimeout(function(){ shut(false); }, 8000);
  }
  function restore(b){ if(!b) return; b.classList.remove("xl-src"); requestAnimationFrame(function(){ b.classList.remove("xl-hold"); }); }
  function moved(b){ if(!b.isConnected || !b.getClientRects().length) return true; var r = b.getBoundingClientRect(), o = st0.r; return Math.abs(r.left - o.left) > 2 || Math.abs(r.top - o.top) > 2 || Math.abs(r.width - o.width) > 2; }
  // סגירה: הקפסולה מתכווצת חזרה לכפתור. אם הכפתור זז או נעלם (נפתח חלון, התחלף מסך) — נעלמת מיד
  function shut(now){
    clearTimeout(openT); clearTimeout(closeT); clearTimeout(maxT); pend = null; peek = false; linger = false;
    if(pill){ pill.style.pointerEvents = ""; pill.style.cursor = ""; }
    if(!cur) return; var b = cur; cur = null; clearTimeout(hideT);
    if(now || calm || moved(b)){ pill.style.display = "none"; pill.classList.remove("xl-on", "xl-out"); restore(b); return; }
    pill.classList.add("xl-out"); pill.classList.remove("xl-on"); pill.style.width = st0.w + "px";
    var n = 0, tick = function(){ if(cur) return; if(moved(b)){ clearTimeout(hideT); pill.style.display = "none"; pill.classList.remove("xl-out"); restore(b); return; } if(++n < 14) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    hideT = setTimeout(function(){ if(cur) return; pill.style.display = "none"; pill.classList.remove("xl-out"); restore(b); }, 230);
  }
  // עכבר: כיתוב שרק התחיל להיפתח נשאר עוד רגע, כדי שיספיקו לקרוא אותו
  function release(){ if(pend){ clearTimeout(openT); pend = null; } if(!cur) return; var left = MINSHOW - (Date.now() - shownAt); clearTimeout(closeT);
    if(left > 0) closeT = setTimeout(function(){ shut(false); }, left); else shut(false); }
  // (רון 10/12) האצבע הורמה אחרי לחיצה ארוכה: הכיתוב נשאר פתוח עוד שתי שניות, והכפתור לא מופעל. לחיצה על הקפסולה מפעילה אותו
  function stay(){ if(!cur) return; var b = cur; peek = false; linger = true; eat = b; clearTimeout(eatT); eatT = setTimeout(function(){ eat = null; }, 320);
    pill.style.pointerEvents = "auto"; pill.style.cursor = "pointer";
    clearTimeout(maxT); clearTimeout(closeT); closeT = setTimeout(function(){ shut(false); }, STAY); }

  D.addEventListener("pointerdown", function(e){
    if(pill && e.target && pill.contains(e.target)){ if(linger){ clearTimeout(closeT); closeT = setTimeout(function(){ shut(false); }, STAY); } return; }   // נגיעה בקפסולה הפתוחה: הלחיצה עליה תפעיל את הכפתור
    if(e.pointerType === "mouse"){ if(cur) release(); return; }                    // עכבר: נפתח בריחוף, נסגר בלחיצה
    lastTouch = Date.now(); var b = find(e); clearTimeout(openT); pend = null; if(cur) shut(false); if(!b) return;
    sx = e.clientX; sy = e.clientY; pend = b;
    openT = setTimeout(function(){ if(pend !== b) return; pend = null; var t = label(b); if(!t) return; open(b, t);
      if(cur === b) peek = true; }, HOLD);
  }, { capture:true, passive:true });
  D.addEventListener("pointermove", function(e){ if(e.pointerType === "mouse") return;
    if(pend && (Math.abs(e.clientX - sx) > 9 || Math.abs(e.clientY - sy) > 9)){ clearTimeout(openT); pend = null; }      // התחילו לגלול
  }, { capture:true, passive:true });
  D.addEventListener("pointerup", function(e){ if(e.pointerType === "mouse" || (pill && e.target && pill.contains(e.target))) return; lastTouch = Date.now();
    if(pend){ clearTimeout(openT); pend = null; } if(cur && peek) stay(); }, { capture:true, passive:true });
  D.addEventListener("pointercancel", function(e){ if(e.pointerType === "mouse") return; lastTouch = Date.now(); clearTimeout(openT); pend = null; if(cur && peek) stay(); }, { capture:true, passive:true });
  D.addEventListener("contextmenu", function(e){ if(cur && (peek || linger) && e.target && (cur.contains(e.target) || pill.contains(e.target))) e.preventDefault(); }, true);
  D.addEventListener("click", function(e){
    if(mine) return; var t = e.target;
    if(eat && t && (t === eat || eat.contains(t) || (pill && pill.contains(t)))){ e.preventDefault(); e.stopImmediatePropagation(); eat = null; return; }   // הרמת האצבע אחרי לחיצה ארוכה איננה לחיצה
    if(pill && t && pill.contains(t)){ e.preventDefault(); e.stopImmediatePropagation(); var b = cur; if(!b) return; shut(false);       // לחיצה על הקפסולה הפתוחה = לחיצה על הכפתור
      mine = true; try{ b.click(); } finally { mine = false; } return; }
    clearTimeout(openT); pend = null;
    if(cur && t && (linger || t === cur || cur.contains(t))){ clearTimeout(closeT); shut(false); }                                               // הפעולה קודמת: הקפסולה מפנה את המקום מיד
  }, true);
  // עכבר: ריחוף
  D.addEventListener("pointerover", function(e){ if(e.pointerType !== "mouse" || Date.now() - lastTouch < 800) return; var b = find(e); if(!b || b === cur) return;
    clearTimeout(openT); pend = b; openT = setTimeout(function(){ if(pend !== b) return; pend = null; var t = label(b); if(t && b.matches(":hover")) open(b, t); }, HOVER); }, true);
  D.addEventListener("pointerout", function(e){ if(e.pointerType !== "mouse") return; var b = find(e); if(!b) return; var to = e.relatedTarget; if(to && b.contains(to)) return;
    if(pend === b){ clearTimeout(openT); pend = null; } if(cur === b) shut(false); }, true);
  // מקלדת
  D.addEventListener("focusin", function(e){ var b = find(e), ok = false; if(!b) return; try{ ok = b.matches(":focus-visible"); }catch(x){} if(!ok || Date.now() - lastTouch < 800) return; var t = label(b); if(t) open(b, t); });
  D.addEventListener("focusout", function(){ if(cur) shut(false); });
  ["scroll", "resize"].forEach(function(n){ window.addEventListener(n, function(){ clearTimeout(openT); pend = null; if(cur) shut(true); }, { capture:true, passive:true }); });
  D.addEventListener("visibilitychange", function(){ if(D.hidden){ clearTimeout(openT); pend = null; if(cur) shut(true); } });
  window.xbtn = { open:function(b){ var t = label(b); if(t) open(b, t); return !!t; }, close:function(){ shut(false); }, label:label };
})();
