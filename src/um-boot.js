/* Prythian - avvio (prythianprovegdr.forumfree.it). Codice di Skylark.
   Si carica per primo dal riquadro "in cima": tema (Ossidiana o Candele), l'ora di Valcorona
   e le porte chiuse: chi non ha un account vede solo il portone. */
(function () {
  var H = document.documentElement, t = null, h = new Date().getHours();
  try { t = localStorage.getItem("um:tema"); } catch (e) {}
  if (h < 5) h += 24;
  H.classList.add("um-on", t === "candele" ? "um-candele" : "um-ossidiana");
  H.setAttribute("data-ora", h < 10 ? "alba" : h < 17 ? "giorno" : h < 21 ? "crepuscolo" : "notte");
  var b = document.body;
  if (!b || !/(^|\s)guest(\s|$)/.test(b.className)) return;
  if (/[?&]act=(Login|Reg|Lost_?Pass|Activate|Privacy|Validate|Auth)/i.test(location.search)) return;
  H.classList.add("um-locked");
  var light = t === "candele";
  var css = document.createElement("style");
  css.textContent =
    "html.um-locked body>*:not(#um-gate){display:none!important}" +
    "html.um-locked,html.um-locked body{overflow:hidden!important;margin:0!important;padding:0!important;background:" + (light ? "#ece6db" : "#09080a") + "!important}" +
    "#um-gate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;overflow:hidden;font-family:'Tenor Sans',sans-serif;color:" + (light ? "#3a332a" : "#cfc7ba") + "}" +
    "#um-gate:before{content:'';position:absolute;inset:-30px;background:url('https://i.pinimg.com/564x/dc/91/0f/dc910fbb0f1f8f776ae3b2ff099a5644.jpg') center/cover;filter:grayscale(1) blur(3px) brightness(" + (light ? "1.25" : ".35") + ");opacity:" + (light ? ".35" : "1") + "}" +
    "#um-gate:after{content:'';position:absolute;inset:0;background:radial-gradient(60% 55% at 50% 45%,transparent," + (light ? "rgba(236,230,219,.9)" : "rgba(9,8,10,.92)") + ")}" +
    "#um-gate .ug{position:relative;z-index:1;width:min(460px,88vw);padding:44px 38px 36px;text-align:center;border:1px solid rgba(217,183,112,.35);background:" + (light ? "rgba(247,243,234,.9)" : "rgba(15,13,16,.86)") + ";box-shadow:inset 0 0 0 6px " + (light ? "#f7f3ea" : "#0f0d10") + ",inset 0 0 0 7px rgba(217,183,112,.2),0 40px 90px rgba(0,0,0,.5);animation:ugIn 1s cubic-bezier(.2,.8,.2,1)}" +
    "#um-gate svg{width:58px;height:58px;fill:none;stroke:" + (light ? "#9d7633" : "#d9b770") + ";stroke-width:1.3}" +
    "#um-gate svg polygon{fill:" + (light ? "#9d7633" : "#d9b770") + ";stroke:none}" +
    "#um-gate small{display:block;margin-top:14px;font-size:10.5px;letter-spacing:.32em;text-transform:uppercase;color:" + (light ? "#9d7633" : "#d9b770") + "}" +
    "#um-gate h1{margin:8px 0 0;font:400 60px/1 'Monsieur La Doulaise',cursive;color:" + (light ? "#1d1812" : "#f1e8d8") + "}" +
    "#um-gate h1 b{display:block;margin-top:-6px;font:500 30px/1 'Bodoni Moda',serif;letter-spacing:.32em;text-transform:uppercase}" +
    "#um-gate p{margin:22px 0 26px;font:italic 400 17px/1.6 'Newsreader',serif}" +
    "#um-gate .ub{display:flex;gap:10px;justify-content:center}" +
    "#um-gate a{display:inline-flex;align-items:center;justify-content:center;min-width:132px;height:42px;font-size:11px;letter-spacing:.24em;text-transform:uppercase;text-decoration:none;color:" + (light ? "#1d1812" : "#f1e8d8") + ";border:1px solid rgba(217,183,112,.45);transition:background .3s,color .3s}" +
    "#um-gate a.on,#um-gate a:hover{background:linear-gradient(90deg,#9e7c3d,#e9cf8e,#9e7c3d);color:#0b0a0c;border-color:transparent}" +
    "@keyframes ugIn{from{opacity:0;transform:translateY(18px) scale(.98)}}@media (prefers-reduced-motion:reduce){#um-gate .ug{animation:none}}";
  document.head.appendChild(css);
  var g = document.createElement("div");
  g.id = "um-gate";
  g.innerHTML = '<div class="ug"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,13 52.1,24.9 62,17.9 55.1,27.9 67,30 55.1,32.1 62,42.1 52.1,35.1 50,47 47.9,35.1 38,42.1 44.9,32.1 33,30 44.9,27.9 38,17.9 47.9,24.9"/><path d="M10 86 50 44 90 86M27 86 50 62 73 86M6 90h88"/></svg>' +
    "<small>Valcorona, la città tra le montagne</small><h1>la corte di<b>Prythian</b></h1>" +
    "<p>Le porte di Valcorona sono chiuse.<br>La città si sta preparando, e si entra solo su invito.</p>" +
    '<div class="ub"><a class="on" href="/?act=Login">Entra</a><a href="https://accounts.forumfree.it/?act=Reg&amp;cid=1088608">Registrati</a></div></div>';
  b.appendChild(g);
})();
