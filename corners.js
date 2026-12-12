// (רון 12/12) "הפינות של אפל": פינה רציפה (squircle) — העיקול מתחיל בהדרגה ולא כקשת של עיגול אחד.
// בדפדפן זו התכונה corner-shape. היא עובדת היום בכרום ובאנדרואיד; בספארי (אייפון) עדיין לא, ושם הסקריפט הזה לא עושה כלום
// והפינות נשארות עגולות כמו קודם. כשספארי יתמוך — זה יידלק לבד.
// איך: עוברים על כללי העיצוב של הדף, ולכל כלל שקובע רדיוס מוסיפים בסוף כלל תאום — אותו בורר, אותו סדר, אותה חשיבות —
// עם צורת הפינה ועם רדיוס מוגדל (פינה רציפה נראית חדה יותר באותו רדיוס, אז מגדילים כדי לשמור על אותה עגלגלות).
// עיגולים וקפסולות (50% / 999px) נשארים עגולים. אין רשימה ידנית של רכיבים, ולכן זה תמיד תואם לעיצוב.
(function(){
  "use strict";
  if(window.__corners) return; window.__corners = 1;
  var ok = false; try{ ok = !!(window.CSS && CSS.supports && CSS.supports("corner-shape", "squircle")); }catch(e){}
  if(!ok) return;
  var K = 1.6, MIN = 5, MAX = 48;   // רדיוס קטן מ-5 (סרגלים, תיבות סימון) או גדול מ-48 (קפסולה) נשאר כמו שהוא
  var C = [["border-top-left-radius", "corner-top-left-shape"], ["border-top-right-radius", "corner-top-right-shape"],
           ["border-bottom-right-radius", "corner-bottom-right-shape"], ["border-bottom-left-radius", "corner-bottom-left-shape"]];
  function one(v){
    if(v === "inherit") return { r: v, s: "inherit" };
    var m = /^(\d+(?:\.\d+)?)px(?: \1px)?$/.exec(v);
    if(!m) return { r: v, s: "round" };
    var n = +m[1];
    if(n < MIN || n > MAX) return { r: v, s: "round" };
    return { r: (Math.round(n * K * 10) / 10) + "px", s: "squircle" };
  }
  function decl(st){ var d = "", i, v, p, o;
    for(i = 0; i < 4; i++){ v = (st.getPropertyValue(C[i][0]) || "").trim(); if(!v) continue;
      p = st.getPropertyPriority(C[i][0]) ? "!important" : ""; o = one(v);
      d += C[i][0] + ":" + o.r + p + ";" + C[i][1] + ":" + o.s + p + ";"; }
    if(!d){ v = (st.getPropertyValue("border-radius") || "").trim();   // רדיוס ממשתנה: border-radius:var(--r)
      if(v && /^var\(--[\w-]+\)$/.test(v)){ p = st.getPropertyPriority("border-radius") ? "!important" : "";
        d = "border-radius:calc(" + v + " * " + K + ")" + p + ";corner-shape:squircle" + p + ";"; } }
    return d; }
  function walk(list){ var s = "", i, r, t, d;
    for(i = 0; i < list.length; i++){ r = list[i];
      if(r.style && r.selectorText){ d = decl(r.style); if(d) s += r.selectorText + "{" + d + "}"; }
      else if(r.cssRules && r.conditionText != null && !r.name){   // @media / @supports: אותו תנאי סביב הכללים התאומים
        t = walk(r.cssRules); if(t) s += (r.media ? "@media " : "@supports ") + r.conditionText + "{" + t + "}"; }
    }
    return s; }
  function go(){ var css = "", i, sh;
    for(i = 0; i < D.styleSheets.length; i++){ sh = D.styleSheets[i];
      if(sh.ownerNode && sh.ownerNode.id === "cornersCss") continue;
      try{ css += walk(sh.cssRules); }catch(e){}   // גיליון מאתר אחר (גופנים) — מדלגים
    }
    var el = D.getElementById("cornersCss"); if(!el){ el = D.createElement("style"); el.id = "cornersCss"; }
    el.textContent = css; (D.body || D.documentElement).appendChild(el);   // אחרון בדף: הכלל התאום תמיד אחרי המקור שלו
  }
  var D = document;
  if(D.readyState === "loading") D.addEventListener("DOMContentLoaded", go); else go();
  window.addEventListener("load", go);   // כללים שנוספו בזמן הטעינה
})();
