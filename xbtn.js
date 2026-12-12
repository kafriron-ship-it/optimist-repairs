// (רון 10/12) כפתור שנפתח במגע, בסגנון אפל.
// כפתור שמציג רק סמל נפתח לקפסולה עם הכיתוב שלו בלחיצה ארוכה (או כשמרחפים מעליו עם עכבר, או מגיעים אליו במקלדת).
// לחיצה רגילה מפעילה את הכפתור מיד, בלי קפסולה. לחיצה ארוכה רק מציגה: מרימים את האצבע, הכיתוב נשאר פתוח עוד רגע (לפי האורך שלו; האצבע כבר לא מסתירה),
// והכפתור לא מופעל. לחיצה על הקפסולה הפתוחה מפעילה אותו. שכבת תצוגה בלבד: הכפתור עצמו לא משתנה.
// הכיתוב נלקח מ-data-xl, ואם אין — מ-aria-label / title / הטקסט המוסתר של הכפתור. כפתור שכבר מציג טקסט לא מקבל קפסולה.
// כיבוי לאזור שלם: data-xl-off על אב. כיבוי לכפתור: data-xl="-".
(function(){
  if(window.__xbtn) return; window.__xbtn = 1;
  var D = document, R = D.documentElement;
  var HOLD = 400, HOVER = 320, MINSHOW = 420, PAD = 16, EDGE = 8;
  var pill = null, ic = null, tx = null, cur = null, pend = null, st0 = null;
  var openT = 0, closeT = 0, hideT = 0, maxT = 0, eatT = 0, shownAt = 0, sx = 0, sy = 0, lastTouch = 0, peek = false, linger = false, eat = null, mine = false, lastKey = 0, watchT = 0;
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
    "button,[role=button]{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    "@media (prefers-reduced-motion: reduce){.xl-pill,.xl-tx{transition:opacity .15s ease!important;transform:none!important}}";
  (D.head || R).appendChild(css);

  // ===== כפתורים שהופכים לסמל: [בורר, סמל, כיתוב (אם ריק — הטקסט של הכפתור עצמו), "sq" = נשאר בצורה שלו] =====
  // הטקסט של הכפתור נשאר בדף (לקוראי מסך ולקפסולה), רק לא מוצג. הסרה של שורה מחזירה את הכפתור לטקסט.
  var IC = {
    x:'<path d="M18 6 6 18M6 6l12 12"/>', check:'<path d="M20 6 9 17l-5-5"/>', back:'<path d="m9 18 6-6-6-6"/>', plus:'<path d="M5 12h14M12 5v14"/>',
    userplus:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    checks:'<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
    eraser:'<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    phoneplus:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/><path d="M18 2v6M15 5h6"/>',
    undo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13"/>',   // מימין לשמאל: "אחורה" מצביע ימינה
    logout:'<path d="M15 21h4a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-4"/><path d="m8 17-5-5 5-5"/><path d="M3 12h12"/>',   // מימין לשמאל: החץ יוצא לכיוון הסוף
    filter:'<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
    pen:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>'
  };
  var MAP = [
    // נוכחות של קבוצה
    ["#assignbtn", "link", "שיוך שעות קבועות למדריך"], ["#allp", "checks", "סימון כולם נוכחים"], ["#clrm", "eraser", "ניקוי הסימונים"], ["#addst", "userplus", "הוספת שייט"],
    ["#backhome", "back", "חזרה לרשימה"], ["#ovx", "x", "סגירה"], ["#nadd", "plus", "הוספת הערה"],
    // מרכז המדריכים
    ["#lk_add", "plus", "קישור חדש"], ["#mb_add", "plus", "סירה חדשה"], ["#tm_add", "userplus", ""], [".tmac .ab.tmph", "phoneplus", "הוספת טלפון", "sq"],
    [".lkrow .linkbtn[data-quitb]", "undo", "החזרה לחניכים ללא קבוצה"],
    // הורים ושייטים
    ["#pm_add", "userplus", "ילד נוסף"], ["#pm_out", "logout", "התנתקות"],
    // תקלות
    ["#fbtn", "filter", "סינון"], ["#fleetEdit[aria-expanded=\"true\"]", "x", ""], ["#fleetEdit", "pen", ""]
  ];
  var HI = ":not(#_):not(#_)", ALLSEL = MAP.map(function(m){ return m[0]; }).join(",");
  function svgOf(k, col){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="' + (col || "currentColor") + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</svg>'; }
  var CANMASK = false; try{ CANMASK = CSS.supports("-webkit-mask-size", "contain") || CSS.supports("mask-size", "contain"); }catch(e){}
  function mapped(b){ if(!CANMASK || !b.matches || !b.matches(ALLSEL)) return null; for(var i = 0; i < MAP.length; i++) if(b.matches(MAP[i][0])) return MAP[i]; return null; }
  function tidy(t){ return String(t || "").replace(/^[\s\u2713\u2715\u2717+\u2039\u203a\u25be\u25b4\u2022\u00b7\-\u2013]+|[\s\u25be\u25b4\u2039\u203a]+$/g, "").replace(/\s+/g, " ").trim(); }
  css.textContent += "@supports ((-webkit-mask-size:contain) or (mask-size:contain)){" + MAP.map(function(m){ var S = m[0] + HI, sq = m[3] === "sq";
    return S + "{font-size:0!important;line-height:0!important;letter-spacing:0!important;width:44px!important;min-width:44px!important;max-width:44px!important;height:44px!important;min-height:44px!important;max-height:44px!important;" +
        "padding:0!important;gap:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 44px!important;overflow:hidden!important;white-space:nowrap!important;position:relative;" +
        (sq ? "" : "border-radius:999px!important;") + "--xi:url(\"data:image/svg+xml," + encodeURIComponent(svgOf(m[1], "black")) + "\")}" +
      S + "[hidden]{display:none!important}" +
      S + ">*{display:none!important}" +
      S + "::before{content:\"\"!important;display:block!important;position:static!important;flex:none!important;width:22px!important;height:22px!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;" +
        "box-shadow:none!important;opacity:1!important;transform:none!important;filter:none!important;inset:auto!important;background:currentColor!important;" +
        "-webkit-mask:var(--xi) center/contain no-repeat!important;mask:var(--xi) center/contain no-repeat!important}";
  }).join("") +
    // סינון: המונה של הסינונים הפעילים נשאר, כתג קטן על הכפתור
    "#fbtn" + HI + "{overflow:visible!important}#fbtn" + HI + ">.fcnt:not([hidden]){display:flex!important;position:absolute;top:-4px;inset-inline-end:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:999px;align-items:center;justify-content:center;" +
      "font:800 .6875rem/1 var(--body,system-ui);background:var(--navy,#2161ad);color:#fff}" + "}";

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
    var t = texts(b), pic = !!b.querySelector("svg,img"), m = mapped(b);
    if(m) return m[2] || tidy(t.hid) || (b.getAttribute("aria-label") || "").trim();
    if(/[A-Za-z֐-׿؀-ۿ]/.test(t.vis)) return "";              // כבר מציג מילים
    if(!pic && !t.vis && d === null) return "";                                    // לא סמל (למשל תא ריק)
    if(!pic && /[0-9]/.test(t.vis) && d === null) return "";                       // מספר בלבד (יום בלוח שנה)
    return (b.getAttribute("aria-label") || b.getAttribute("title") || b.getAttribute("data-name") || t.hid || "").replace(/\s+/g, " ").trim(); }   // data-name: השם המלא של לשונית בסרגל התחתון
  function find(e){ var el = e.target; if(!el || !el.closest) return null;
    var b = el.closest("button,[role=button],summary,a[data-xl],label[data-xl]"); if(!b || b.disabled || b.getAttribute("aria-disabled") === "true") return null;
    if(b.closest("[data-xl-off],.seg,.segc,.hcalgrid") || (!b.hasAttribute("data-xl") && b.closest(".pilled:not(nav)"))) return null; return b; }

  function make(){ if(pill) return; pill = D.createElement("div"); pill.className = "xl-pill"; pill.setAttribute("aria-hidden", "true");
    ic = D.createElement("span"); ic.className = "xl-ic"; tx = D.createElement("span"); tx.className = "xl-tx"; tx.appendChild(D.createElement("b")); pill.appendChild(ic); pill.appendChild(tx); }
  function iconOf(b, cs, r){
    var src = b.querySelector("svg,img"), c, box, m = mapped(b);
    if(m){ var h = D.createElement("span"); h.innerHTML = svgOf(m[1]); c = h.firstChild; c.style.cssText = "display:block;width:22px;height:22px";
      var L = r.left + (r.width - 22) / 2, T = r.top + (r.height - 22) / 2; return { el:c, box:{ left:L, top:T, right:L + 22, bottom:T + 22, width:22, height:22 } }; }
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
      var blur = cs.backdropFilter && cs.backdropFilter !== "none" ? cs.backdropFilter : (cs.webkitBackdropFilter && cs.webkitBackdropFilter !== "none" ? cs.webkitBackdropFilter : "");
      // הקפסולה נפתחת מעל הכפתורים השכנים: צבע שקוף-למחצה היה נותן להם להיראות דרך המילים. לכן שכבת בסיס אטומה מתחת לצבע של הכפתור, וטשטוש
      if(img || !bg || bg.a < .995){ var fg = rgbaOf(cs.color), lightInk = !!fg && (0.2126 * fg.r + 0.7152 * fg.g + 0.0722 * fg.b) > 140, base = lightInk ? "rgba(17,27,44,.86)" : "rgba(255,255,255,.88)";
        s.backgroundImage = (img ? cs.backgroundImage + ", " : "") + (bg && bg.a > 0 ? "linear-gradient(" + cs.backgroundColor + "," + cs.backgroundColor + "), " : "") + "linear-gradient(" + base + "," + base + ")";
        s.backgroundColor = "transparent"; if(!blur && (img || !bg || bg.a < .92)) blur = "blur(18px) saturate(170%)"; }
      if(blur){ s.backdropFilter = blur; s.webkitBackdropFilter = blur; } }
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
    clearInterval(watchT); watchT = setInterval(function(){ if(cur && moved(cur)) shut(true); }, 200);
  }
  function restore(b){ if(!b) return; b.classList.remove("xl-src"); requestAnimationFrame(function(){ b.classList.remove("xl-hold"); }); }
  function moved(b){ if(!b.isConnected || !b.getClientRects().length) return true; var r = b.getBoundingClientRect(), o = st0.r; return Math.abs(r.left - o.left) > 2 || Math.abs(r.top - o.top) > 2 || Math.abs(r.width - o.width) > 2; }
  // סגירה: הקפסולה מתכווצת חזרה לכפתור. אם הכפתור זז או נעלם (נפתח חלון, התחלף מסך) — נעלמת מיד
  function shut(now){
    clearTimeout(openT); clearTimeout(closeT); clearTimeout(maxT); clearInterval(watchT); pend = null; peek = false; linger = false;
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
  // (רון 10/12) האצבע הורמה אחרי לחיצה ארוכה: הכיתוב נשאר פתוח עוד רגע, והכפתור לא מופעל. לחיצה על הקפסולה מפעילה אותו.
  // הזמן לפי אורך הכיתוב: מילה קצרה כשלושה רבעי שנייה, כיתוב ארוך עד שנייה וחצי
  function stayMs(){ var n = tx ? tx.textContent.length : 0; return Math.max(750, Math.min(1500, 600 + 45 * n)); }
  function stay(){ if(!cur) return; var b = cur; peek = false; linger = true; eat = b; clearTimeout(eatT); eatT = setTimeout(function(){ eat = null; }, 320);
    pill.style.pointerEvents = "auto"; pill.style.cursor = "pointer";
    clearTimeout(maxT); clearTimeout(closeT); closeT = setTimeout(function(){ shut(false); }, stayMs()); }

  D.addEventListener("pointerdown", function(e){
    if(pill && e.target && pill.contains(e.target)){ if(linger){ clearTimeout(closeT); closeT = setTimeout(function(){ shut(false); }, stayMs()); } return; }   // נגיעה בקפסולה הפתוחה: הלחיצה עליה תפעיל את הכפתור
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
    if(pill && t && pill.contains(t)){ e.preventDefault(); e.stopImmediatePropagation(); var b = cur; if(!b) return; var gone = moved(b); shut(gone); if(gone || b.disabled) return;       // לחיצה על הקפסולה הפתוחה = לחיצה על הכפתור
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
  D.addEventListener("keydown", function(e){ if(e.key === "Tab") lastKey = Date.now(); }, true);
  D.addEventListener("focusin", function(e){ if(Date.now() - lastKey > 700) return; var b = find(e), ok = false; if(!b) return; try{ ok = b.matches(":focus-visible"); }catch(x){} if(!ok) return; var t = label(b); if(t) open(b, t); });
  D.addEventListener("focusout", function(){ if(cur) shut(false); });
  ["scroll", "resize"].forEach(function(n){ window.addEventListener(n, function(){ clearTimeout(openT); pend = null; if(cur) shut(true); }, { capture:true, passive:true }); });
  D.addEventListener("visibilitychange", function(){ if(D.hidden){ clearTimeout(openT); pend = null; if(cur) shut(true); } });
  window.xbtn = { open:function(b){ var t = label(b); if(t) open(b, t); return !!t; }, close:function(){ shut(false); }, label:label };
})();
