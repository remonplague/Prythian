/* PRYTHIAN - Valcorona, la città tra le montagne. Motore del forum (prythianprovegdr.forumfree.it).
   Codice di Skylark. Gioco amatoriale e non ufficiale ispirato ad A Court of Thorns and Roses (Sarah J. Maas),
   sistema adattato da Court of Blades (A Couple of Drakes), un gioco Forged in the Dark (Blades in the Dark, John Harper).
   Con localStorage "um:dev" = "1" il motore si ferma: serve per provare una copia nuova. */
(function () {
  "use strict";
  var W = window, d = document, H = d.documentElement;
  var UM = W.UM = W.UM || {};
  if (UM.started) return;
  try { if (localStorage.getItem("um:dev") === "1" && !UM.dev) return; } catch (e) {}
  UM.started = 1;

  /* ---------- attrezzi ---------- */
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(tag, cls, html) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ").replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  }
  function param(name, url) {
    var m = String(url || location.search).match(new RegExp("[?&]" + name + "=([^&#]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }
  function num(t) { var m = String(t || "").replace(/\./g, "").match(/-?\d+/); return m ? +m[0] : 0; }
  var ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
  var store = {
    get: function (k, ttl) {
      try { var o = JSON.parse(localStorage.getItem("um:" + k)); if (o && (!ttl || Date.now() - o.t < ttl)) return o.v; } catch (e) {}
      return null;
    },
    set: function (k, v) { try { localStorage.setItem("um:" + k, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem("um:" + k); } catch (e) {} },
    wipe: function (pre) { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("um:" + pre) === 0) localStorage.removeItem(k); }); } catch (e) {} }
  };
  /* le pagine del forum sono in windows-1252 */
  function getDoc(url) {
    return fetch(url, { credentials: "same-origin" })
      .then(function (r) { return r.arrayBuffer(); })
      .then(function (b) { return new DOMParser().parseFromString(new TextDecoder("windows-1252").decode(b), "text/html"); });
  }
  /* dadi uguali per tutti: il seme e' il numero del messaggio */
  function seeded(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      var t = (h ^= h >>> 16) >>> 0;
      return t / 4294967296;
    };
  }
  function onScroll(fn) {
    var busy = false;
    W.addEventListener("scroll", function () {
      if (busy) return;
      busy = true;
      requestAnimationFrame(function () { busy = false; fn(); });
    }, { passive: true });
    fn();
  }
  function ready(fn) { if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", fn); else fn(); }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
