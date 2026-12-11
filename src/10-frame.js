
  /* ======================================================================
     LA CORNICE: barra, Carnet, tema, ora della Montagna
     ====================================================================== */
  function me() {
    var a = $('.menuwrap a[class^="user"]');
    if (!a) return null;
    var m = a.className.match(/user(\d+)/);
    return { id: m ? m[1] : "", nick: ($(".nick", a) || a).textContent.trim(), href: a.getAttribute("href") };
  }
  function isAdmin() { return /(^|\s)admin(\s|$)/.test(d.body.className); }
  function theme(t) {
    if (t) { try { localStorage.setItem("um:tema", t); } catch (e) {} }
    else { try { t = localStorage.getItem("um:tema"); } catch (e) {} }
    t = t === "candele" ? "candele" : "ossidiana";
    H.classList.toggle("um-candele", t === "candele");
    H.classList.toggle("um-ossidiana", t !== "candele");
    $$(".um-theme").forEach(function (b) {
      b.innerHTML = icon(t === "candele" ? "moon" : "candle") + "<span>" + (t === "candele" ? "Ossidiana" : "Candele") + "</span>";
      b.title = t === "candele" ? "Torna al buio dell'ossidiana" : "Accendi le candele (tema chiaro)";
    });
    return t;
  }
  function setOra() {
    var now = new Date(), o = oraDi(now);
    H.setAttribute("data-ora", o.k);
    return o;
  }

  function frame() {
    var u = me();
    var nav = el("div", "um-nav",
      '<button type="button" class="um-nav-i um-nav-carnet" data-um-open="carnet" title="Il Carnet: tutte le sale">' + icon("fan") + "<span>Carnet</span></button>" +
      '<a class="um-nav-i" href="/" title="La prima pagina">' + icon("home") + "<span>La Montagna</span></a>" +
      '<a class="um-nav-i" href="' + fHref("cerimoniale") + '" data-um-book="" title="Il manuale">' + icon("book") + "<span>Cerimoniale</span></a>" +
      '<a class="um-nav-i" href="' + fHref("libro") + '" title="Le schede approvate">' + icon("crown") + "<span>Libro d'Oro</span></a>");
    var logo = el("a", "um-logo", emblem() + "<span><b>Prythian</b><small>la corte sotto la Montagna</small></span>");
    logo.href = "/";
    var mw = $(".menuwrap:not(.Ghost)");
    if (mw) {
      mw.classList.add("um-mw");
      mw.insertBefore(nav, mw.firstChild);
      mw.appendChild(logo);
      var th = el("button", "um-theme um-theme-mini", "");
      th.type = "button";
      mw.appendChild(th);
    }
    $$(".menuwrap.um-mw > ul.left > li > a").forEach(function (a) {
      if ($(".nick", a)) return;
      var t = a.textContent.trim(), k = /messenger|messaggi/i.test(t) ? "mail" : /discussion/i.test(t) ? "chat" : /notific/i.test(t) ? "bell" : /amministr|pannello/i.test(t) ? "key" : "";
      if (!k) return;
      a.title = t;
      a.classList.add("um-ffi");
      Array.prototype.slice.call(a.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.trim()) { var sp = el("span", "um-fft", esc(n.nodeValue.trim())); n.replaceWith(sp); } });
      a.insertAdjacentHTML("afterbegin", icon(k));
    });
    var up = el("a", "", icon("up"));
    up.id = "um-up"; up.href = "#"; up.title = "Torna su";
    up.onclick = function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); };
    d.body.appendChild(up);

    /* il Carnet: tutte le sale, come i balli di una sera */
    var c = el("div", "um-carnet", "");
    c.id = "um-carnet";
    c.setAttribute("role", "dialog");
    c.setAttribute("aria-label", "Il Carnet");
    var groups = CATS.map(function (g, i) {
      return '<section class="um-cn-g"><h3><span>' + ROMAN[i + 1] + "</span>" + esc(g.n) + "<small>" + esc(g.sub) + "</small></h3><ul>" +
        g.ids.map(function (k) {
          var s = SEC[k];
          return '<li><a href="' + fHref(k) + '"' + (s.col ? ' style="--c:' + s.col + '"' : "") + ">" + (s.corte ? '<i class="um-dot"></i>' : icon(s.ic)) + "<span>" + esc(s.n) + "</span></a></li>";
        }).join("") + "</ul></section>";
    }).join("");
    c.innerHTML = '<div class="um-cn-card"><button type="button" class="um-x" data-um-close title="Chiudi">' + icon("x") + "</button>" +
      '<header class="um-cn-h">' + emblem() + '<p class="um-k">ogni ballo ha il suo ordine</p><h2>Il Carnet</h2></header>' +
      '<form class="um-cn-s" action="https://www.google.com/search" method="get" target="_blank" rel="noopener">' + icon("search") +
      '<input type="search" name="q" placeholder="Cerca un nome, una sala, un segreto…" aria-label="Cerca nel forum"><input type="hidden" name="as_sitesearch" value="' + esc(location.hostname) + '"></form>' +
      '<div class="um-cn-l">' + groups + "</div>" +
      '<footer class="um-cn-f"><a href="/">' + icon("home") + "La Montagna</a>" +
      '<a href="' + fHref("cerimoniale") + '" data-um-book="">' + icon("book") + "Il Cerimoniale</a>" +
      '<a href="/?act=Members">' + icon("users") + "Gli iscritti</a>" +
      '<a href="/?act=Online">' + icon("eye") + "Chi c'è</a>" +
      (u ? '<a href="/?act=Msg&amp;CODE=01">' + icon("feather") + "Messaggi</a>" : '<a href="/?act=Login">' + icon("key") + "Entra</a>") +
      '<button type="button" class="um-theme"></button></footer></div>';
    d.body.appendChild(c);

    function close() { H.classList.remove("um-carnet-on"); }
    d.addEventListener("click", function (e) {
      var o = e.target.closest("[data-um-open]");
      if (o) { e.preventDefault(); H.classList.toggle("um-carnet-on"); if (H.classList.contains("um-carnet-on")) setTimeout(function () { var i = $(".um-cn-s input", c); if (i && innerWidth > 800) i.focus({ preventScroll: true }); }, 250); return; }
      if (e.target.closest("[data-um-close]") || e.target === c) { close(); return; }
      var bk = e.target.closest("[data-um-book]");
      if (bk && param("f") !== S.cerimoniale) { e.preventDefault(); close(); openBook(bk.getAttribute("data-um-book")); return; }
      var th = e.target.closest(".um-theme");
      if (th) { theme(H.classList.contains("um-candele") ? "ossidiana" : "candele"); }
    });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); closeBook(); } });
    theme();
    setOra();
    setInterval(setOra, 60000);
    onScroll(function () { H.classList.toggle("um-scrolled", scrollY > 80); });
  }
