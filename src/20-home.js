
  /* ======================================================================
     LA PRIMA PAGINA: la galleria degli specchi delle Corti con Valcorona al centro,
     l'almanacco, la gazzetta, la Precedenza, le sale, gli ospiti
     ====================================================================== */
  function boardData() {
    var F = {};
    $$("ul.board li[id^=f]").forEach(function (li) {
      var id = li.id.slice(1), a = $(".bb h3 a", li), z = $(".zz", li);
      var o = {
        id: id, n: a ? a.textContent.trim() : "", href: "/?f=" + id,
        desc: (($(".bb .desc", li) || {}).textContent || "").trim(),
        topics: num(($(".topics em", li) || {}).textContent), replies: num(($(".replies em", li) || {}).textContent),
        fresh: /(^|\s)on(\s|$)/.test(li.className), last: null
      };
      if (z) {
        var w = $(".where a", z), who = $(".who a", z);
        if (w) o.last = { when: (($(".when", z) || {}).textContent || "").trim(), t: w.textContent.trim(), href: w.getAttribute("href"), who: who ? who.textContent.trim() : "", whoHref: who ? who.getAttribute("href") : "" };
      }
      F[id] = o;
    });
    return F;
  }
  function statsData() {
    var o = { nums: [], online: [], legend: [] }, b = $("ul.stats li.bottom"), t = $("ul.stats li.top");
    if (b) {
      $$(".zz span", b).forEach(function (s) {
        var B = s.querySelector(":scope > b"), L = s.querySelector(":scope > span");
        if (B && L) o.nums.push([L.textContent.trim().replace(/:$/, ""), B.textContent.trim()]);
      });
      var lr = $(".lastreg dd a, .lastreg a", b);
      if (lr) o.last = { n: lr.textContent.trim(), href: lr.getAttribute("href") };
      var rec = $(".record, .max", b);
      if (rec) o.record = rec.textContent.replace(/\s+/g, " ").trim();
    }
    if (t) {
      o.online = $$("ol.users li a", t).map(function (a) { return { n: a.textContent.trim(), href: a.getAttribute("href") }; });
      $$("#online_legends > span", t).forEach(function (s) { var B = $("b", s); if (B) o.legend.push([B.textContent.trim(), s.textContent.replace(B.textContent, "").replace(/[,.]/g, "").trim()]); });
      var h = $(".mtitle", t);
      if (h) o.title = h.textContent.replace(/\s+/g, " ").trim();
    }
    return o;
  }
  function parseWhen(s) {
    s = String(s || "");
    var now = new Date(), hm = s.match(/(\d{1,2}):(\d{2})/) || [], m, x;
    if (/oggi/i.test(s)) { x = new Date(now); x.setHours(+hm[1] || 0, +hm[2] || 0, 0, 0); return x; }
    if (/ieri/i.test(s)) { x = new Date(now); x.setDate(x.getDate() - 1); x.setHours(+hm[1] || 0, +hm[2] || 0, 0, 0); return x; }
    if ((m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/))) { var y = +m[3]; if (y < 100) y += 2000; return new Date(y, +m[2] - 1, +m[1], +hm[1] || 0, +hm[2] || 0); }
    return new Date(0);
  }
  function short(s) { return String(s || "").replace(/,?\s*\d{1,2}:\d{2}$/, "").replace(/\/20(\d\d)/, "/$1"); }
  function homeCfg() {
    var c = $("#um-cfg"), o = { intro: "", news: [], voci: [], prec: null, ballo: null };
    if (!c) return o;
    var i = $("[data-intro]", c);
    if (i) o.intro = i.innerHTML;
    $$("[data-news]", c).forEach(function (n) { o.news.push({ date: n.getAttribute("data-date") || "", title: n.getAttribute("data-title") || "", href: n.getAttribute("data-href") || "", html: n.innerHTML }); });
    $$("[data-voce]", c).forEach(function (n) { o.voci.push({ da: n.getAttribute("data-da") || "", html: n.innerHTML }); });
    var p = $("[data-precedenza]", c);
    if (p) {
      o.prec = [];
      p.textContent.split(/[,;\n]+/).forEach(function (part) {
        var m = norm(part).match(/([a-z]+)\s*(\d+)?/);
        if (m && CK[m[1]] && !o.prec.some(function (x) { return x.c === CK[m[1]]; })) o.prec.push({ c: CK[m[1]], a: Math.min(12, +(m[2] || 0)) });
      });
    }
    var b = $("[data-ballo]", c);
    if (b) {
      var parts = b.getAttribute("data-ballo").split("|"), dt = new Date(parts[0]);
      if (!isNaN(dt)) o.ballo = { d: dt, n: parts[1] || "Il ballo", href: parts[2] || "" };
    }
    return o;
  }

  /* ---------- pezzi riutilizzati ---------- */
  function rule(t, sub, n) {
    return '<header class="um-rule">' + (n ? '<span class="um-rule-n">' + n + "</span>" : "") + '<h2>' + esc(t) + "</h2>" + (sub ? "<small>" + esc(sub) + "</small>" : "") +
      '<i class="um-rule-l"></i>' + icon("star", "um-rule-s") + '<i class="um-rule-l"></i></header>';
  }
  function lastLine(l) {
    if (!l) return '<p class="um-last um-last-0">Nessuno ha ancora preso la parola.</p>';
    return '<p class="um-last"><a class="um-last-t" href="' + esc(l.href) + '">' + esc(l.t) + '</a> <span>' + (l.who ? 'di <a href="' + esc(l.whoHref) + '">' + esc(l.who) + "</a> · " : "") + esc(short(l.when)) + "</span></p>";
  }
  function counts(o) { return '<span class="um-cnt"><span><b>' + o.topics + "</b> " + (o.topics === 1 ? "discussione" : "discussioni") + "</span><i>·</i><span><b>" + o.replies + "</b> " + (o.replies === 1 ? "risposta" : "risposte") + "</span></span>"; }
  function clockSVG(v, max, cls) {
    max = max || 12; v = Math.max(0, Math.min(max, v || 0));
    var s = '<svg class="um-clock' + (cls ? " " + cls : "") + '" viewBox="0 0 40 40" aria-hidden="true">', r = 17;
    for (var i = 0; i < max; i++) {
      var a0 = (i / max) * 2 * Math.PI - Math.PI / 2 + 0.05, a1 = ((i + 1) / max) * 2 * Math.PI - Math.PI / 2 - 0.05;
      s += '<path class="' + (i < v ? "on" : "") + '" d="M' + (20 + r * Math.cos(a0)).toFixed(2) + " " + (20 + r * Math.sin(a0)).toFixed(2) + " A" + r + " " + r + " 0 0 1 " + (20 + r * Math.cos(a1)).toFixed(2) + " " + (20 + r * Math.sin(a1)).toFixed(2) + '"/>';
    }
    return s + "</svg>";
  }
  function giorni(n) { return n <= 0 ? "stasera" : n === 1 ? "domani" : "fra " + n + " giorni"; }

  /* il cielo sopra Valcorona: cambia ogni sei ore, uguale per tutti */
  var CIELO = {
    inverno: [["snow", "Neve leggera", -3, 1], ["sun", "Cielo terso e gelo", -8, -2], ["fog", "Nebbia nella valle", -2, 2], ["wind", "Vento dai passi", -5, 0], ["snow", "Neve fitta", -6, -1]],
    primavera: [["rain", "Pioggia sottile", 8, 13], ["sun", "Sole tra le nuvole", 12, 18], ["cloud", "Nuvole basse", 9, 14], ["wind", "Vento di fiori", 11, 16], ["fog", "Foschia al mattino", 7, 12]],
    estate: [["sun", "Sole pieno", 24, 31], ["bolt", "Temporale sui monti", 19, 25], ["sun", "Afa nella valle", 26, 33], ["cloud", "Cielo velato", 21, 27], ["wind", "Brezza dal fiume", 20, 26]],
    autunno: [["rain", "Pioggia", 7, 12], ["fog", "Nebbia sul fiume", 5, 10], ["wind", "Vento di foglie", 8, 14], ["cloud", "Grigio e quieto", 6, 11], ["sun", "Sole basso e oro", 10, 16]]
  };
  function cielo(now, host) {
    var r = seeded("cielo" + now.toDateString() + Math.floor(now.getHours() / 6)), list = CIELO[host.k] || CIELO.inverno;
    var w = list[Math.floor(r() * list.length)], t = Math.round(w[2] + r() * (w[3] - w[2]));
    return { ic: w[0], n: w[1], t: t };
  }
  function luna(now) {
    var syn = 29.530588853, ph = ((now - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 % syn + syn) % syn / syn;
    var names = ["Luna nuova", "Falce crescente", "Primo quarto", "Gibbosa crescente", "Luna piena", "Gibbosa calante", "Ultimo quarto", "Falce calante"];
    return { n: names[Math.round(ph * 8) % 8], p: Math.round((1 - Math.cos(2 * Math.PI * ph)) / 2 * 100) };
  }
  function hhmm(d) { return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2); }
  var GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];

  /* ---------- la prima pagina, come Oltre la Foschia e le Cronache: ingresso a tutto schermo, striscia, capitoli ---------- */
  function chapter(n, t, sub, stats) {
    return '<header class="um-ch"><span class="um-ch-n" aria-hidden="true">' + n + '</span><div class="um-ch-t"><h2>' + esc(t) + "</h2>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</div>" +
      (stats ? '<span class="um-ch-s">' + stats + "</span>" : "") + '<i class="um-ch-d"><b></b><b></b><b></b></i></header>';
  }
  function statLine(ids, F) {
    var t = 0, r = 0, n = 0;
    ids.forEach(function (k) { var s = SEC[k], o = s && s.id ? F[s.id] : null; if (o) { n++; t += o.topics; r += o.replies; } });
    return "<b>" + n + "</b> " + (n === 1 ? "sezione" : "sezioni") + " · <b>" + t + "</b> discussioni · <b>" + r + "</b> risposte";
  }
  function lastFoot(o) {
    if (!o || !o.last) return '<span class="um-cd-0">Nessun messaggio, per ora.</span>';
    return '<a class="um-cd-lt" href="' + esc(o.last.href) + '">' + esc(o.last.t) + "</a><span>" + (o.last.who ? esc(o.last.who) + " · " : "") + esc(short(o.last.when)) + "</span>";
  }
  function numOf(ST, re) { var x = ST.nums.filter(function (n) { return re.test(n[0]); })[0]; return x ? x[1] : "0"; }

  function homePage() {
    if (!/(^|\s)board(\s|$)/.test(d.body.id + " " + d.body.className) && !$("ul.board")) return;
    if (location.search && !/^\?(?:$|act=idx)/.test(location.search)) return;
    var F = boardData(), ST = statsData(), C = homeCfg(), now = new Date();
    H.classList.add("um-p-home");
    var host = stagioneDi(now), ora = oraDi(now), festa = prossimaFesta(now), anno = annoDi(now);
    if (C.ballo && C.ballo.d > now - 6 * 3600e3) festa = { d: C.ballo.d, n: C.ballo.n, c: null, href: C.ballo.href };
    var dd = Math.ceil((new Date(festa.d.getFullYear(), festa.d.getMonth(), festa.d.getDate()) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    var sky = cielo(now, host), moon = luna(now), nextBell = ORE[(ORE.indexOf(ora) + 1) % ORE.length];
    function has(k) { return SEC[k] && SEC[k].id && F[SEC[k].id]; }
    var home = el("div", "", "");
    home.id = "um-home";

    /* l'ingresso */
    var intro = "Otto Corti, un Trono e una città che non dorme mai. Le storie, qui, le scrivete voi.";
    var hero = '<section class="um-hero" id="um-s0"><div class="um-hero-img" style="--img:url(\'' + CITY.vetta + '\')"></div><div class="um-hero-t">' +
      '<p class="um-k"><b>■</b> Prythian <i>·</i> gioco di ruolo <i>·</i> play by forum</p>' +
      "<h1><small>La corte di</small>Prythian</h1>" +
      '<p class="um-hero-box"><em>Anno ' + anno + " del Patto.</em> " + intro + "</p>" +
      '<div class="um-hero-b"><a class="um-btn um-btn-o" href="#um-s1" data-um-go>Entra a Valcorona</a>' +
      '<a class="um-btn" href="' + fHref("cerimoniale") + '" data-um-book="">Il Cerimoniale</a>' +
      '<a class="um-btn" href="' + fHref("attesa") + '">Scrivi la scheda</a></div></div>' +
      '<a class="um-scorri" href="#um-s1" data-um-go>Scorri<i></i></a></section>';

    /* la striscia */
    var news = C.news.slice(0, 2), voci = C.voci.slice(), seed = seeded(String(now.toDateString()));
    for (var i = voci.length - 1; i > 0; i--) { var j = Math.floor(seed() * (i + 1)); var tmp = voci[i]; voci[i] = voci[j]; voci[j] = tmp; }
    var online = ST.online.length;
    var strip = '<section class="um-strip">' +
      '<div class="um-sc-c"><p class="um-k"><b>■</b> A Valcorona</p><b class="um-big">' + esc(host.b) + '</b><p class="um-it">Ospita la ' + esc(host.n) + " fino a " + ({ inverno: "fine febbraio", primavera: "fine maggio", estate: "fine agosto", autunno: "fine novembre" }[host.k]) + ".</p></div>" +
      '<div class="um-sc-c"><p class="um-k"><b>■</b> Il prossimo ballo</p><b class="um-mid">' + (festa.href ? '<a href="' + esc(festa.href) + '">' + esc(festa.n) + "</a>" : esc(festa.n)) + '</b><span class="um-tag">' + giorni(dd) + "</span></div>" +
      '<div class="um-sc-c"><p class="um-k"><b>■</b> Le campane</p><b class="um-big" data-um-now>' + hhmm(now) + '</b><p class="um-it">' + esc(ora.n.charAt(0).toUpperCase() + ora.n.slice(1)) + ". " + icon(sky.ic) + esc(sky.n) + ", " + sky.t + "°, " + moon.n.toLowerCase() + ".</p></div>" +
      '<div class="um-sc-c um-sc-n"><p class="um-k"><b>■</b> In città ora</p>' +
      '<div class="um-sc-g"><span><b>' + online + "</b>" + (online === 1 ? "ospite" : "ospiti") + "</span><span><b>" + esc(numOf(ST, /utent|iscritt/i)) + "</b>iscritti</span><span><b>" + esc(numOf(ST, /discuss/i)) + "</b>discussioni</span><span><b>" + esc(numOf(ST, /messag/i)) + "</b>messaggi</span></div>" +
      (online ? '<p class="um-sc-o">' + ST.online.slice(0, 6).map(function (u) { return '<a href="' + esc(u.href) + '"><i class="um-live"></i>' + esc(u.n) + "</a>"; }).join("") + "</p>" : "") + "</div>" +
      '<div class="um-sc-c"><p class="um-k"><b>■</b> Si mormora</p>' + (voci.length ? '<blockquote class="um-q"><p>' + voci[0].html + "</p>" + (voci[0].da ? "<cite>" + esc(voci[0].da) + "</cite>" : "") + "</blockquote>" : '<p class="um-it">Per ora, nessuno sussurra.</p>') + "</div>" +
      "</section>";

    /* dal Trono e ultime giocate */
    var latest = Object.keys(F).map(function (k) { return F[k]; }).filter(function (o) { return o.last; }).sort(function (a, b) { return parseWhen(b.last.when) - parseWhen(a.last.when); });
    var game = latest.filter(function (o) { return isGame(o.id); }).slice(0, 4), off = latest.filter(function (o) { return !isGame(o.id); }).slice(0, 4);
    function lrow(o, i) { var s = secOf(o.id); return '<li><em>' + ("0" + (i + 1)).slice(-2) + '</em><span><a href="' + esc(o.last.href) + '">' + esc(o.last.t) + "</a><small>" + esc(o.last.who || "") + " · " + esc(s ? s.n : o.n) + " · " + esc(short(o.last.when)) + "</small></span></li>"; }
    var news2 = '<section class="um-news2"><div><p class="um-k"><b>■</b> Dal Trono</p>' +
      (news.length ? news.map(function (n) { return '<article><time>' + esc(n.date) + "</time><div>" + (n.href ? '<a href="' + esc(n.href) + '">' + esc(n.title) + "</a>" : "<b>" + esc(n.title) + "</b>") + "<p>" + n.html + "</p></div></article>"; }).join("") : '<p class="um-it">Il Trono tace.</p>') + "</div>" +
      '<div><p class="um-k"><b>■</b> Ultime giocate</p>' + (game.length ? "<ol>" + game.map(lrow).join("") + "</ol>" : '<p class="um-it">Nessuna giocata, per ora.</p>') + "</div>" +
      '<div><p class="um-k"><b>■</b> Fuori dal gioco</p>' + (off.length ? "<ol>" + off.map(lrow).join("") + "</ol>" : '<p class="um-it">Silenzio, per ora.</p>') + "</div></section>";

    /* capitolo I: il Vestibolo */
    var vis = CATS.map(function (c) { return c.ids.filter(has); });
    var n = 0, ROM = ["I", "II", "III", "IV", "V", "VI", "VII"], out = "";
    function card(k, i) {
      var s = SEC[k], o = F[s.id];
      return '<article class="um-cd' + (o.fresh ? " um-fresh" : "") + '"><a class="um-cd-img" href="' + o.href + '" style="--img:url(\'' + s.img + '\')"><em class="um-no">' + ("0" + i).slice(-2) + '</em><em class="um-ct">' + o.topics + " discussioni · " + o.replies + " risposte</em></a>" +
        '<div class="um-cd-b"><h3><a href="' + o.href + '">' + esc(s.n) + "</a></h3><p>" + esc(o.desc || s.s) + '</p></div><div class="um-cd-f">' + lastFoot(o) + "</div></article>";
    }
    var ix = 0;
    if (vis[0].length) {
      out += '<section class="um-cap" id="um-s' + (++n) + '">' + chapter(ROM[n - 1], CATS[0].n, CATS[0].sub, statLine(vis[0], F)) +
        '<div class="um-cards um-cards-' + Math.min(4, vis[0].length) + '">' + vis[0].map(function (k) { return card(k, ++ix); }).join("") + "</div></section>";
    }
    /* capitolo II: il Libro d'Oro, come uno schedario */
    if (vis[1].length) {
      var lib = SEC.libro, lo = has("libro") ? F[SEC.libro.id] : null, WAIT = has("attesa") ? F[SEC.attesa.id].topics : 0;
      out += '<section class="um-cap" id="um-s' + (++n) + '">' + chapter(ROM[n - 1], CATS[1].n, CATS[1].sub, statLine(vis[1], F)) +
        '<div class="um-sch"><div class="um-sch-l"><a class="um-sch-img" href="' + fHref("libro") + '" style="--img:url(\'' + CITY.angelo + '\')"><span class="um-stamp">Archivio<br>del Trono</span><b>Il Libro d\'Oro</b><small>Schede, volti e legami</small></a>' +
        "<p>Ogni nome che entra a Valcorona passa da qui: l'Archivista lo legge, lo sigilla e lo scrive in oro.</p>" +
        '<ol class="um-sch-list">' + vis[1].map(function (k) { var s = SEC[k], o = F[s.id]; return '<li><a href="' + o.href + '"><em>' + ("0" + (++ix)).slice(-2) + "</em><b>" + esc(s.n) + "</b><span>" + (o.topics ? o.topics : "") + "</span>" + icon("right") + "</a></li>"; }).join("") + "</ol>" +
        '<p class="um-k um-sch-how"><b>■</b> Come si entra a corte</p><ol class="um-steps"><li><b>I</b><span>Leggi il Cerimoniale<small>il mondo, le regole, il sistema</small></span></li><li><b>II</b><span>Prenota un volto<small>nei Ritratti</small></span></li><li><b>III</b><span>Scrivi la scheda<small>il Trono la legge e la sigilla</small></span></li></ol></div>' +
        '<div class="um-sch-r"><p class="um-k"><b>■</b> Il registro del Trono</p><h3>Chi vive a Valcorona</h3><p class="um-sch-st" data-um-reg data-wait="' + WAIT + '">' +
        "<b>" + (lo ? lo.topics : 0) + "</b> personaggi sigillati / <b>…</b> Corti abitate / <b>" + WAIT + "</b> in attesa</p>" +
        '<div class="um-sch-h"><p class="um-k"><b>■</b> I volti della corte</p><span data-um-volti></span></div><div class="um-wall" data-um-wall>' + [0, 1, 2, 3].map(function () { return '<span class="um-face um-face-0"><i></i><b>Il prossimo volto</b><small>scelto dal Trono</small></span>'; }).join("") + "</div>" +
        '<div class="um-cg">' + CORTI.map(function (c) { return '<a class="um-cgi" href="' + fHref(c.k) + '" data-ck="' + c.k + '" style="--c:' + c.col + '"><b>' + esc(c.b.charAt(0)) + "</b>" + icon("star") + "<span>" + esc(c.n.replace(/^Corte /, "")) + "</span><i></i></a>"; }).join("") + "</div>" +
        '<p class="um-sch-f"><a href="' + fHref("libro") + '">Tutte le schede ' + icon("right") + '</a><a href="' + fHref("ritratti") + '">Prenota un volto ' + icon("right") + "</a></p></div></div></section>";
    }
    /* capitolo III: Valcorona, a mosaico */
    function tile(k, i, cls, sub) {
      var s = SEC[k], o = F[s.id];
      return '<article class="um-tl ' + (cls || "") + (o.fresh ? " um-fresh" : "") + '" style="--img:url(\'' + s.img + '\')' + (s.col ? ";--c:" + s.col : "") + '"><a class="um-tl-a" href="' + o.href + '"><span class="um-tl-i"></span>' +
        '<em class="um-no">' + ("0" + i).slice(-2) + '</em><em class="um-ct">' + o.topics + " " + (o.topics === 1 ? "giocata" : "giocate") + "</em>" +
        '<span class="um-tl-t"><b>' + esc(s.n) + "</b>" + (sub ? '<small class="um-k">' + sub + "</small>" : "") + "<i>" + esc(o.desc || s.s) + "</i></span></a>" +
        '<div class="um-tl-f">' + lastFoot(o) + icon("right") + "</div></article>";
    }
    /* capitolo III: Valcorona al centro, le otto Corti intorno (lo stesso mosaico dei Sette Regni delle Cronache) */
    if (vis[2].length || vis[3].length) {
      var prec = C.prec && C.prec.length ? C.prec.slice() : [];
      CORTI.forEach(function (c) { if (!prec.some(function (x) { return x.c === c; })) prec.push({ c: c, a: 0 }); });
      var order = prec.filter(function (p) { return has(p.c.k); });
      var city = vis[2].length ? '<article class="um-tl um-tl-big um-tl-city" style="--img:url(\'' + CITY.valle + '\')">' +
        '<a class="um-tl-a" href="' + fHref("cerimoniale") + '#c-citta" data-um-book="citta"><span class="um-tl-i"></span><em class="um-no">' + ("0" + (++ix)).slice(-2) + "</em>" +
        '<span class="um-tl-t"><b>' + esc(CITTA.n) + "</b><i>La città tra le montagne: la Reggia in alto, le terrazze delle Corti a metà, il fiume e i sottopassi in fondo.</i></span></a>" +
        '<p class="um-tl-pl">' + vis[2].map(function (k) { return '<a href="' + F[SEC[k].id].href + '">' + esc(SEC[k].n) + "</a>"; }).join("<i>◆</i>") + "</p></article>" : "";
      out += '<section class="um-cap" id="um-s' + (++n) + '">' + chapter(ROM[n - 1], CATS[3].n, "Valcorona e le Corti intorno", statLine(vis[2].concat(vis[3]), F)) +
        '<div class="um-mos um-mos-9' + (city ? "" : " um-mos-nocity") + '">' + city + order.map(function (p) {
          var c = p.c, s = SEC[c.k], o = F[s.id];
          return '<article class="um-tl um-tl-c' + (o.fresh ? " um-fresh" : "") + '" style="--img:url(\'' + c.img + "');--c:" + c.col + '"><a class="um-tl-a" href="' + o.href + '"><span class="um-tl-i"></span>' +
            '<em class="um-no">' + ("0" + (++ix)).slice(-2) + "</em>" + (c === host ? '<em class="um-ct">ospite della Stagione</em>' : "") +
            '<span class="um-tl-t"><b>' + esc(c.n) + "</b></span></a></article>";
        }).join("") + "</div>" +
        /* la Precedenza, come nel primo Prythian: l'orologio dell'Ascesa di ogni Corte */
        '<div class="um-prec"><header class="um-prec-h"><p class="um-k"><b>■</b> L\'ordine della Sala del Trono</p><h3>La Precedenza</h3></header>' +
        '<ol class="um-prec-l">' + prec.map(function (p, i) {
          return '<li style="--c:' + p.c.col + ";--img:url('" + p.c.img + "')\"><a href=\"" + fHref(p.c.k) + '"><span class="um-prec-n">' + ROMAN[i + 1] + '</span><span class="um-med"><i></i>' + clockSVG(p.a, 12) + "</span><b>" + esc(p.c.b) + "</b><small>Ascesa " + p.a + "/12</small></a></li>";
        }).join("") + "</ol><p class=\"um-prec-note\">A fine Stagione la Corte che riempie l'orologio dell'Ascesa sale di un posto. Gli incarichi riusciti lo fanno avanzare.</p></div></section>";
    }
    /* capitolo V e VI */
    if (vis[4].length) {
      out += '<section class="um-cap" id="um-s' + (++n) + '">' + chapter(ROM[n - 1], CATS[4].n, CATS[4].sub, statLine(vis[4], F)) +
        '<div class="um-mos um-mos-row">' + vis[4].map(function (k) { return tile(k, ++ix, "", ""); }).join("") + "</div></section>";
    }
    if (vis[5].length) {
      out += '<section class="um-cap" id="um-s' + (++n) + '">' + chapter(ROM[n - 1], CATS[5].n, CATS[5].sub, statLine(vis[5], F)) +
        '<div class="um-cards um-cards-' + Math.min(4, vis[5].length) + '">' + vis[5].map(function (k) { return card(k, ++ix); }).join("") + "</div></section>";
    }
    if (!vis[2].length && !vis[3].length) out += '<section class="um-closed"><h3>Le porte sono chiuse</h3><p>La città si sta preparando. Le porte di Valcorona si apriranno presto.</p></section>';

    home.innerHTML = hero + '<div class="um-col">' + strip + out + "</div>";
    var cont = $(".container");
    cont.insertBefore(home, cont.firstChild);
    var tag = $(".container > div.tag");
    if (tag) { var slot = el("section", "um-cap um-tagslot", chapter("✦", "Il Salotto", "la chiacchiera di sala", "")); slot.appendChild(tag); $(".um-col", home).appendChild(slot); }

    var clk = $("[data-um-now]", home);
    if (clk) setInterval(function () { clk.textContent = hhmm(new Date()); }, 20000);
    home.addEventListener("click", function (e) {
      var a = e.target.closest("[data-um-go]"); if (!a) return;
      var t = d.getElementById(a.getAttribute("href").slice(1)); if (!t) return;
      e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 60, behavior: "smooth" });
    });
    dots(home);
    /* il registro: volti e Corti abitate, dal Libro d'Oro */
    if ($("[data-um-wall]", home)) registry().then(function (reg) {
      var cnt = {};
      reg.list.forEach(function (x) { var t = norm(x.desc + " " + x.title), c = CORTI.filter(function (k) { return t.indexOf(k.k) >= 0; })[0]; if (c) cnt[c.k] = (cnt[c.k] || 0) + 1; });
      var abit = Object.keys(cnt).length, st = $("[data-um-reg]", home);
      if (st) st.innerHTML = "<b>" + reg.list.length + "</b> " + (reg.list.length === 1 ? "personaggio sigillato" : "personaggi sigillati") + " / <b>" + abit + "</b> " + (abit === 1 ? "Corte abitata" : "Corti abitate") + " / <b>" + (st.getAttribute("data-wait") || 0) + "</b> in attesa";
      $$(".um-cgi", home).forEach(function (a) { var v = cnt[a.getAttribute("data-ck")]; if (v) { a.classList.add("on"); $("i", a).textContent = v; } });
      var last = reg.list.slice().sort(function (a, b) { return +b.tid - +a.tid; }).slice(0, 4);
      var vv = $("[data-um-volti]", home); if (vv) vv.textContent = reg.list.length + (reg.list.length === 1 ? " volto" : " volti");
      return Promise.all(last.map(function (x) { return sheet(x.tid); })).then(function (cs) {
        var wall = $("[data-um-wall]", home), html = cs.map(function (c, i) {
          if (!c) return "";
          return '<a class="um-face" href="/?t=' + c.tid + '" style="--c:' + charCol(c) + '"><i>' + (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "") + "<em>" + esc(CK[c.ck] ? CK[c.ck].b.charAt(0) : "T") + "</em></i><b>" + esc(c.nome) + "</b><small>" + esc(c.titolo || corteName(c)) + "</small></a>";
        }).join("");
        var k = cs.filter(Boolean).length;
        wall.innerHTML = html + [0, 1, 2, 3].slice(k).map(function () { return '<span class="um-face um-face-0"><i></i><b>Il prossimo volto</b><small>scelto dal Trono</small></span>'; }).join("");
      });
    }).catch(function () {});
  }

  /* i puntini a destra: un salto per ogni capitolo */
  function dots(home) {
    var parts = $$("section[id^=um-s]", home);
    if (parts.length < 2) return;
    var r = el("nav", "", parts.map(function (p) { var h = $("h2, h1", p); return '<a href="#' + p.id + '" title="' + esc(h ? h.textContent.replace(/\s+/g, " ").trim() : "") + '"></a>'; }).join(""));
    r.id = "um-dots";
    d.body.appendChild(r);
    r.addEventListener("click", function (e) {
      var a = e.target.closest("a"); if (!a) return;
      e.preventDefault();
      var t = d.getElementById(a.getAttribute("href").slice(1));
      if (t) scrollTo({ top: t.id === "um-s0" ? 0 : t.getBoundingClientRect().top + scrollY - 60, behavior: "smooth" });
    });
    var links = $$("a", r);
    onScroll(function () {
      var cur = 0;
      parts.forEach(function (p, i) { if (p.getBoundingClientRect().top < innerHeight * .42) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
    });
  }
