/* (טל 1/12 15:43) פנייה לפי מין: שואלים פעם אחת "זכר / נקבה" — נשמר רק בטלפון (localStorage "att_fem": "1" נקבה, "0" זכר).
   הקובץ הזה: כפתורים שכתובים בלשון זכר ("שמור", "שלח לרכז") מוצגים בלשון נקבה למי שבחרה נקבה.
   רק כיתובים מהרשימה למטה, מילה במילה — שם של שייט ("אשר") או של סירה לא ייגע. בלי בחירה, או זכר — לא משתנה כלום. */
(function(){
  if (window.genx) return;
  var X = {
    "שמור":"שמרי", "שמור שייט":"שמרי שייט", "שמור סיבה":"שמרי סיבה", "שמור פעילות קבועה":"שמרי פעילות קבועה", "שמור ומלא החודש":"שמרי ומלאי החודש",
    "סגור":"סגרי", "בטל":"בטלי", "המשך":"המשיכי", "דלג":"דלגי",
    "הוסף":"הוסיפי", "הוסף שייט":"הוסיפי שייט", "הוסף הערה":"הוסיפי הערה", "הוסף לאנשי קשר":"הוסיפי לאנשי קשר", "הוסף פעילות קבועה":"הוסיפי פעילות קבועה", "הוסף למסך הבית":"הוסיפי למסך הבית",
    "שלח":"שלחי", "שלח דיווח":"שלחי דיווח", "שלח בקשה":"שלחי בקשה", "שלח בקשת דחייה":"שלחי בקשת דחייה", "שלח לקבוצת ההורים":"שלחי לקבוצת ההורים", "שלח לרכז":"שלחי לרכז", "שלח שוב":"שלחי שוב",
    "העתק":"העתיקי", "העתק קישור":"העתיקי קישור", "העתק רשימת חלקים":"העתיקי רשימת חלקים",
    "אשר דחייה":"אשרי דחייה", "אשר החלפה":"אשרי החלפה", "אשר ופתח":"אשרי ופתחי", "בחר מחליף":"בחרי מחליף", "רשום החלפה":"רשמי החלפה",
    "סמן את כולם נוכחים":"סמני את כולם נוכחים", "סמן כתוקן":"סמני כתוקן", "נקה":"נקי", "נקה סימונים":"נקי סימונים",
    "מחק דיווח":"מחקי דיווח", "ערוך שמות חלקים":"ערכי שמות חלקים", "התנתק":"התנתקי", "הסר שייט מהקבוצה":"הסירי שייט מהקבוצה"
  };
  var HE = /[א-ת]/, memo = new WeakMap(), touched = false;
  function fem(){ try{ return localStorage.getItem("att_fem") === "1"; }catch(e){ return false; } }
  function fixNode(t, on){
    var m = memo.get(t);
    if (m && t.data !== m.out) { memo.delete(t); m = null; }      // הקוד כתב טקסט חדש מאז — מתחילים מחדש
    if (!on) { if (m) { t.data = m.orig; memo.delete(t); } return; }
    if (m || !HE.test(t.data)) return;
    var a = t.data.match(/^([^א-ת]*)([\s\S]*?)([^א-ת]*)$/); if (!a) return;
    var key = a[2].replace(/\s+/g, " "), to = X[key];
    if (!to) return;
    var out = a[1] + to + a[3];
    memo.set(t, { orig: t.data, out: out }); t.data = out; touched = true;
  }
  function scan(){
    var on = fem(); if (!on && !touched) return;
    var bs = document.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var w = document.createTreeWalker(bs[i], NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) fixNode(n, on);
    }
    if (!on) touched = false;
  }
  var raf = 0;
  function later(){ if (raf || (!touched && !fem())) return; raf = requestAnimationFrame(function(){ raf = 0; scan(); }); }
  function go(){
    scan();
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener("storage", function(e){ if (!e.key || e.key === "att_fem") scan(); });
  }
  window.genx = { refresh: scan, fem: fem };
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
})();
