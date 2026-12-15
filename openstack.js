// (טל 15/12 15:44) "כפתור חזור צריך גם לבטל את הפעולה האחרונה, גם אם אני במסך הראשי": זוכר מה נפתח בלחיצה (תפריט, שורה, טופס), לפי הסדר,
// ו"חזור" סוגר את האחרון. נטען גם במעטפת וגם במסכים המוטמעים. מזהה כל כפתור עם aria-expanded לפי id או data-*, כי המסכים נבנים מחדש אחרי כל לחיצה.
// מה שנסגר בלחיצה רגילה יוצא מהרשימה. סימוני נוכחות ושמירות לא מתבטלים ב"חזור".
(function(){
  var S = [], tick = 0, mute = "", muteT = 0;
  function q(v){ return String(v).replace(/["\\]/g, "\\$&"); }
  function selOf(b){
    if(b.id) return '[id="' + q(b.id) + '"]';
    for(var i = 0; i < b.attributes.length; i++){ var a = b.attributes[i]; if(/^data-/.test(a.name) && a.value) return b.tagName.toLowerCase() + "[" + a.name + '="' + q(a.value) + '"]'; }
    return "";
  }
  function view(){ try{ return window.osView_ ? String(window.osView_() || "") : ""; }catch(e){ return ""; } }
  function els(s){ try{ return [].slice.call(document.querySelectorAll(s)); }catch(e){ return []; } }
  function openEl(e){ return els(e.s).filter(function(x){ return x.getAttribute("aria-expanded") === "true"; })[0] || null; }
  function away(e){ return e.v === "home" && view() !== "home"; }   // נפתח במסך הראשי, ועכשיו במסך אחר: יחכה פתוח כשחוזרים
  function prune(){
    if(document.querySelector("#main .sk")) return;   // הרשימה נטענת: עוד לא יודעים
    S = S.filter(function(e){ return away(e) || (e.v === view() && !!openEl(e)); });
  }
  function seen(x){ return !!x && x.getClientRects().length > 0; }
  function shown(){ prune(); return S.filter(function(e){ return !away(e) && seen(openEl(e)); }); }
  document.addEventListener("click", function(ev){
    tick++;
    var n = tick, b = ev.target && ev.target.closest && ev.target.closest("button[aria-expanded]"), s = b ? selOf(b) : "", v = view();
    var look = function(){
      prune();
      if(s && !(s === mute && Date.now() - muteT < 900) && v === view() && !S.some(function(e){ return e.s === s && e.v === v; }) && openEl({s: s})) S.push({ s: s, v: v, n: n });
      try{ if(window.osTick_) window.osTick_(n); }catch(e){}
    };
    setTimeout(look, 0); setTimeout(look, 40); setTimeout(look, 450);
  }, true);
  window.osCount_ = function(){ prune(); return S.filter(function(e){ return away(e) || seen(openEl(e)); }).length; };
  window.osTop_ = function(){ var L = shown(), e = L[L.length - 1]; return e ? { n: e.n, el: openEl(e), e: e } : null; };
  window.osClose_ = function(t){ if(!t) return; S = S.filter(function(x){ return x !== t.e; }); mute = t.e.s; muteT = Date.now(); if(t.el) t.el.click(); };
})();
