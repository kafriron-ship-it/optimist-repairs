/* (רון 30/11) צלילים עדינים למקשים ולפעולות — נוצרים בקוד (Web Audio), בלי קבצים.
   לחיצה = "קליק" רך · פתיחת חלון/לשונית = "פופ" עולה · סגירה = יורד · הצלחה = צליל כפול · שגיאה = צליל נמוך.
   אפשר לכבות: בחלון הפרופיל → "צלילים" (נשמר בטלפון, localStorage "sfx"). באייפון: מכבד את מתג השקט ולא עוצר מוזיקה. */
(function(){
  if (window.sfx) return;
  var ctx = null, last = {};
  function on(){ try{ return localStorage.getItem("sfx") !== "0"; }catch(e){ return true; } }
  try{ if (navigator.audioSession) navigator.audioSession.type = "ambient"; }catch(e){}
  function ac(){
    if (!ctx){ var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try{ ctx = new C(); }catch(e){ return null; } }
    if (ctx.state === "suspended"){ try{ ctx.resume(); }catch(e){} }
    return ctx;
  }
  function tone(f0, f1, dur, type, vol, delay){
    var c = ac(); if (!c || c.state !== "running") return;
    var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  var S = {
    tap:   function(){ tone(1700, 950, 0.03, "sine", 0.05); },
    open:  function(){ tone(380, 700, 0.10, "sine", 0.055); },
    close: function(){ tone(640, 360, 0.09, "sine", 0.045); },
    ok:    function(){ tone(988, 0, 0.11, "triangle", 0.06); tone(1480, 0, 0.2, "triangle", 0.055, 0.09); },
    send:  function(){ tone(520, 1250, 0.14, "sine", 0.055); tone(1568, 0, 0.18, "triangle", 0.05, 0.13); },
    err:   function(){ tone(260, 210, 0.09, "triangle", 0.07); tone(260, 210, 0.11, "triangle", 0.07, 0.13); },
    del:   function(){ tone(520, 190, 0.16, "triangle", 0.06); }
  };
  // לא לנגן את אותו צליל פעמיים באותו רגע (שני מאזינים לאותה פעולה)
  window.sfx = function(n){ if (!on()) return; var now = Date.now(); if (last[n] && now - last[n] < 90) return; last[n] = now; try{ (S[n] || S.tap)(); }catch(e){} };
  window.sfxOn = on;
  window.sfxSet = function(v){ try{ localStorage.setItem("sfx", v ? "1" : "0"); }catch(e){} if (v) window.sfx("ok"); };
  // הדפדפן מרשה צליל רק אחרי נגיעה — מעירים את הצליל בנגיעה הראשונה
  ["pointerup", "touchend", "keydown"].forEach(function(t){ document.addEventListener(t, function(){ if (on()) ac(); }, {capture:true, passive:true}); });
  // קליק רך על כל מקש
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("button,a[href],[role=button],[role=tab],.hcd,label,select,input[type=checkbox],input[type=radio]");
    if (!b || b.disabled || b.getAttribute("aria-disabled") === "true") return;
    window.sfx("tap");
  }, true);
  // חלון / גיליון נפתח או נסגר
  function watch(){
    new MutationObserver(function(ms){ ms.forEach(function(m){ var t = m.target;
      if (m.attributeName !== "hidden" || !t.classList || !(t.classList.contains("pick") || t.classList.contains("ov"))) return;
      window.sfx(t.hidden ? "close" : "open"); }); }).observe(document.documentElement, {attributes:true, subtree:true, attributeFilter:["hidden"]});
  }
  if (document.body) watch(); else document.addEventListener("DOMContentLoaded", watch);
})();
