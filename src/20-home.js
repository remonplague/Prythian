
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

  function homePage() {
    if (!/(^|\s)board(\s|$)/.test(d.body.id + " " + d.body.className) && !$("ul.board")) return;
    if (location.search && !/^\?(?:$|act=idx)/.test(location.search)) return;
    var F = boardData(), ST = statsData(), C = homeCfg(), now = new Date();
    H.classList.add("um-p-home");
    var host = stagioneDi(now), ora = oraDi(now), festa = prossimaFesta(now), anno = annoDi(now);
    if (C.ballo && C.ballo.d > now - 6 * 3600e3) festa = { d: C.ballo.d, n: C.ballo.n, c: null, href: C.ballo.href };
    var dd = Math.ceil((new Date(festa.d.getFullYear(), festa.d.getMonth(), festa.d.getDate()) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    var home = el("div", "", "");
    home.id = "um-home";

    /* --- la Galleria degli Specchi --- */
    function mirror(c) {
      var s = SEC[c.k], tag = [];
      if (c === host) tag.push("<em>ospite della Stagione</em>");
      if (c.k === ora.k) tag.push("<em>" + esc(ora.n) + "</em>");
      return '<a class="um-mir' + (c === host ? " um-host" : "") + (c.k === ora.k ? " um-now" : "") + '" href="' + fHref(c.k) + '" style="--c:' + c.col + ";--img:url('" + c.img + "')\" title=\"" + esc(c.n + " · " + c.forza) + '">' +
        (tag.length ? '<span class="um-mir-tag">' + tag.join("") + "</span>" : "") +
        '<span class="um-mir-n">' + esc(c.b) + "</span>" +
        '<span class="um-mir-f"><i class="um-mir-img"></i><i class="um-mir-sh"></i></span></a>';
    }
    var seasons = CORTI.filter(function (c) { return c.tipo === "stagione"; }), suns = CORTI.filter(function (c) { return c.tipo === "sole"; });
    var hero = '<section class="um-hero"><div class="um-hero-bg" style="--img:url(\'' + CITTA.img + '\')"></div><div class="um-dust" aria-hidden="true"></div>' + chandelier() +
      '<div class="um-hero-t"><p class="um-k">Valcorona, la città tra le montagne <i>✦</i> anno ' + anno + "</p>" +
      '<h1><span class="um-sc">la corte di</span><b>Prythian</b></h1>' +
      '<p class="um-hero-q">Otto Corti, un Trono, e una città che non dorme mai.</p>' +
      '<p class="um-hero-st"><span style="--c:' + host.col + '">Stagione ' + (host.k === "inverno" ? "d'" : host.k === "autunno" ? "d'" : host.k === "estate" ? "d'" : "di ") + esc(host.b) + "</span><i>✦</i><span>" + esc(ora.n) + "</span><i>✦</i><span>" + esc(festa.n) + " " + giorni(dd) + "</span></p></div>" +
      '<nav class="um-gal" aria-label="Le otto Corti">' + seasons.map(mirror).join("") +
      '<a class="um-mir um-mir-c" href="#um-citta" style="--c:' + CITTA.col + ";--img:url('" + CITY.alta + "')\"><span class=\"um-mir-n\"><small>la città tra le montagne</small>Valcorona</span>" +
      '<span class="um-mir-f"><i class="um-mir-img"></i><i class="um-mir-sh"></i></span></a>' +
      suns.map(mirror).join("") + "</nav>" +
      '<a class="um-enter" href="#um-alm">Entra' + icon("down") + "</a></section>";

    /* --- l'almanacco --- */
    var nextBell = ORE[(ORE.indexOf(ora) + 1) % ORE.length], sky = cielo(now, host), moon = luna(now);
    var endSeason = { inverno: "fine febbraio", primavera: "fine maggio", estate: "fine agosto", autunno: "fine novembre" }[host.k];
    var alm = '<section class="um-alm" id="um-alm">' +
      '<div class="um-alm-c um-alm-now"><small class="um-k">Oggi a Valcorona</small><b><span data-um-now>' + hhmm(now) + "</span> · " + now.getDate() + " " + MESI[now.getMonth()] + "</b><span>" + icon(sky.ic) + esc(sky.n) + ", " + sky.t + "° · " + moon.n.toLowerCase() + "</span></div>" +
      '<a class="um-alm-c" href="' + fHref(host.k) + '" style="--c:' + host.col + '"><small class="um-k">La Stagione</small><b>' + esc(host.n) + "</b><span>ospita la corte fino a " + endSeason + "</span></a>" +
      '<a class="um-alm-c" href="' + fHref(ora.k) + '" style="--c:' + CK[ora.k].col + '"><small class="um-k">Le campane</small><b>' + esc(ora.n.replace(/^l'ora /, "L'ora ")) + "</b><span>le lanterne sono " + ora.luce + " · " + esc(nextBell.n.replace("l'ora ", "")) + " alle " + (nextBell.da % 24) + "</span></a>" +
      '<' + (festa.href ? 'a href="' + esc(festa.href) + '"' : "div") + ' class="um-alm-c"' + (festa.c ? ' style="--c:' + festa.c.col + '"' : "") + '><small class="um-k">Il prossimo ballo</small><b>' + esc(festa.n) + "</b><span>" + giorni(dd) + (festa.c ? ", ospita " + esc(festa.c.n.replace("Corte ", "la Corte ").replace("la Corte della", "la Corte della")) : "") + "</span></" + (festa.href ? "a" : "div") + ">" +
      "</section>";

    /* --- la gazzetta --- */
    var all = Object.keys(F).map(function (k) { return F[k]; });
    var latest = all.filter(function (o) { return o.last; }).sort(function (a, b) { return parseWhen(b.last.when) - parseWhen(a.last.when); }).slice(0, 6);
    var news = (C.news.length ? C.news : [{ date: "", title: "Il Trono tace", href: fHref("bacheca"), html: "I decreti dello staff arriveranno qui." }]).slice(0, 3);
    var voci = C.voci.slice();
    var seed = seeded(String(now.toDateString()));
    for (var i = voci.length - 1; i > 0; i--) { var j = Math.floor(seed() * (i + 1)); var tmp = voci[i]; voci[i] = voci[j]; voci[j] = tmp; }
    voci = voci.slice(0, 3);
    var gaz = '<section class="um-gaz"><header class="um-gaz-h"><span class="um-k">numero del ' + now.getDate() + " " + MESI[now.getMonth()] + "</span><h2>La Gazzetta di Velluto</h2><span class=\"um-k\">si legge dietro il ventaglio</span></header>" +
      '<div class="um-gaz-c"><h3>' + icon("crown") + "Dal Trono</h3>" + (C.intro ? '<div class="um-gaz-intro">' + C.intro + "</div>" : "") +
      news.map(function (n) { return '<article class="um-news"><small>' + esc(n.date) + "</small>" + (n.href ? '<a href="' + esc(n.href) + '">' + esc(n.title) + "</a>" : "<b>" + esc(n.title) + "</b>") + "<p>" + n.html + "</p></article>"; }).join("") + "</div>" +
      '<div class="um-gaz-c um-gaz-v"><h3>' + icon("mask") + "Si mormora</h3>" +
      (voci.length ? voci.map(function (v) { return '<blockquote class="um-voce"><p>' + v.html + "</p>" + (v.da ? "<cite>" + esc(v.da) + "</cite>" : "") + "</blockquote>"; }).join("") : '<p class="um-empty">Stanotte, stranamente, nessuno parla.</p>') + "</div>" +
      '<div class="um-gaz-c"><h3>' + icon("feather") + "Ultimi sussurri</h3>" +
      (latest.length ? '<ol class="um-lat">' + latest.map(function (o) {
        var s = secOf(o.id);
        return '<li style="--c:' + (s && s.col ? s.col : "var(--or)") + ";--img:url('" + esc(s ? s.img : CITTA.img) + "')\"><i class=\"um-lat-i\"></i><a class=\"um-lat-t\" href=\"" + esc(o.last.href) + '">' + esc(o.last.t) + '</a><span><a href="' + o.href + '">' + esc(s ? s.n : o.n) + "</a> · " + esc(o.last.who) + " · " + esc(short(o.last.when)) + "</span></li>";
      }).join("") + "</ol>" : '<p class="um-empty">La sala è ancora silenziosa.</p>') + "</div></section>";

    /* --- la Precedenza --- */
    var prec = C.prec && C.prec.length ? C.prec.slice() : [];
    CORTI.forEach(function (c) { if (!prec.some(function (x) { return x.c === c; })) prec.push({ c: c, a: 0 }); });
    var precH = '<section class="um-prec">' + rule("La Precedenza", "l'ordine in cui le Corti entrano nella Sala del Trono") +
      '<ol class="um-prec-l">' + prec.map(function (p, i) {
        return '<li style="--c:' + p.c.col + ";--img:url('" + p.c.img + "')\"><a href=\"" + fHref(p.c.k) + '"><span class="um-prec-n">' + ROMAN[i + 1] + '</span><span class="um-med"><i></i>' + clockSVG(p.a, 12) + "</span><b>" + esc(p.c.b) + "</b><small>Ascesa " + p.a + "/12</small></a></li>";
      }).join("") + "</ol><p class=\"um-prec-note\">A fine Stagione la Corte che riempie l'orologio dell'Ascesa sale di un posto. Gli incarichi riusciti lo fanno avanzare.</p></section>";

    /* --- le sale --- */
    function row(k) {
      var s = SEC[k], o = F[s.id];
      return '<article class="um-row' + (o.fresh ? " um-fresh" : "") + '"><a class="um-row-i" href="' + o.href + '" style="--img:url(\'' + s.img + '\')">' + icon(s.ic) + "</a>" +
        '<div class="um-row-b"><h4><a href="' + o.href + '">' + esc(s.n) + "</a></h4><p>" + esc(o.desc || s.s) + "</p>" + lastLine(o.last) + "</div>" + counts(o) + "</article>";
    }
    function pic(k, big) {
      var s = SEC[k], o = F[s.id];
      return '<article class="um-pic' + (big ? " um-pic-big" : "") + (o.fresh ? " um-fresh" : "") + '" style="--img:url(\'' + s.img + '\')"><a class="um-pic-img" href="' + o.href + '"><i></i></a>' +
        '<div class="um-pic-t"><h4><a href="' + o.href + '">' + esc(s.n) + "</a></h4><p>" + esc(o.desc || s.s) + "</p>" + counts(o) + lastLine(o.last) + "</div></article>";
    }
    function portrait(k) {
      var s = SEC[k], o = F[s.id], c = s.corte;
      return '<article class="um-por' + (o.fresh ? " um-fresh" : "") + (c === host ? " um-host" : "") + (c.k === ora.k ? " um-now" : "") + '" style="--c:' + c.col + ";--img:url('" + c.img + "')\">" +
        '<a class="um-por-f" href="' + o.href + '"><i class="um-por-img"></i><i class="um-mir-sh"></i>' +
        (c === host ? '<em class="um-flag">ospite della Stagione</em>' : c.k === ora.k ? '<em class="um-flag">' + esc(ora.n) + "</em>" : "") + "</a>" +
        '<div class="um-por-b"><small class="um-k">' + esc(c.forza) + " · " + esc(c.ft) + '</small><h4><a href="' + o.href + '">' + esc(c.n) + '</a></h4><p class="um-por-s">' + esc(c.sig) + "</p>" +
        counts(o) + lastLine(o.last) + "</div></article>";
    }
    function has(k) { return SEC[k] && SEC[k].id && F[SEC[k].id]; }
    var blocks = "";
    var vis = CATS.map(function (c) { return c.ids.filter(has); });
    if (vis[0].length || vis[1].length) {
      blocks += '<section class="um-cat um-cat-duo">' +
        (vis[0].length ? '<div>' + rule(CATS[0].n, CATS[0].sub, "I") + vis[0].map(row).join("") + "</div>" : "") +
        (vis[1].length ? '<div>' + rule(CATS[1].n, CATS[1].sub, "II") + vis[1].map(row).join("") + "</div>" : "") + "</section>";
    }
    if (vis[2].length) blocks += '<section class="um-cat um-cat-mount" id="um-citta">' + rule(CATS[2].n, CATS[2].sub, "III") + '<div class="um-pics">' + vis[2].map(function (k, i) { return pic(k, i === 0); }).join("") + "</div></section>";
    if (vis[3].length) blocks += '<section class="um-cat um-cat-corti">' + rule(CATS[3].n, CATS[3].sub, "IV") + '<div class="um-pors">' + vis[3].map(portrait).join("") + "</div></section>";
    if (vis[4].length) blocks += '<section class="um-cat um-cat-oltre">' + rule(CATS[4].n, CATS[4].sub, "V") + '<div class="um-pics um-pics-3">' + vis[4].map(function (k) { return pic(k); }).join("") + "</div></section>";
    if (vis[5].length) blocks += '<section class="um-cat um-cat-fuori">' + rule(CATS[5].n, CATS[5].sub, "VI") + '<div class="um-rows3">' + vis[5].map(row).join("") + "</div></section>";
    if (!vis[2].length && !vis[3].length) blocks += '<section class="um-closed">' + emblem() + "<h3>Le sale sono chiuse</h3><p>La città si sta preparando. Le porte di Valcorona si apriranno presto: torna a trovarci.</p></section>";

    /* --- gli ospiti --- */
    var nums = ST.nums.map(function (x) { return '<div class="um-num"><b>' + esc(x[1]) + "</b><span>" + esc(x[0]) + "</span></div>"; }).join("");
    var osp = '<section class="um-osp">' + rule("Gli ospiti", "chi è a Valcorona stanotte") + '<div class="um-osp-g">' +
      '<div class="um-osp-c um-osp-n">' + (nums || '<p class="um-empty">I registri sono chiusi.</p>') + "</div>" +
      '<div class="um-osp-c um-osp-o"><h3>' + icon("candle") + "Al ballo, adesso</h3>" +
      (ST.online.length ? '<p class="um-guests">' + ST.online.map(function (u) { return '<a href="' + esc(u.href) + '"><i class="um-live"></i>' + esc(u.n) + "</a>"; }).join("") + "</p>" : '<p class="um-empty">Nessun nome sul carnet.</p>') +
      (ST.legend.length ? '<p class="um-legend">' + ST.legend.map(function (l) { return "<b>" + esc(l[0]) + "</b> " + esc(l[1]); }).join(" · ") + "</p>" : "") + "</div>" +
      '<div class="um-osp-c"><h3>' + icon("seal") + "Ultimi presentati a corte</h3><div class=\"um-arr-l\"><p class=\"um-empty\">Apro il Libro d'Oro…</p></div>" +
      '<a class="um-btn" href="/?act=Online">' + icon("eye") + "Tutti gli ospiti</a></div></div></section>";

    home.innerHTML = hero + '<div class="um-col">' + alm + gaz + precH + blocks + osp + "</div>";
    var cont = $(".container");
    cont.insertBefore(home, cont.firstChild);
    var tag = $(".container > div.tag");
    if (tag) { var slot = el("section", "um-tagslot", rule("Il Salotto delle voci", "la chiacchiera di sala")); slot.appendChild(tag); $(".um-col", home).insertBefore(slot, $(".um-osp", home)); }
    $(".um-enter", home).addEventListener("click", function (e) { e.preventDefault(); $("#um-alm").scrollIntoView({ behavior: "smooth" }); });
    var cm = $(".um-mir-c", home);
    if (cm) cm.addEventListener("click", function (e) { var t = $("#um-citta"); if (t) { e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 80, behavior: "smooth" }); } });
    var clk = $("[data-um-now]", home);
    if (clk) setInterval(function () { clk.textContent = hhmm(new Date()); }, 20000);
    /* gli ultimi presentati a corte, con il ritratto (dal Libro d'Oro) */
    registry().then(function (reg) {
      var last = reg.list.slice().sort(function (a, b) { return +b.tid - +a.tid; }).slice(0, 3), box = $(".um-arr-l", home);
      if (!box) return;
      if (!last.length) { box.innerHTML = '<p class="um-empty">Nessuno, per ora.</p>'; return; }
      return Promise.all(last.map(function (x) { return sheet(x.tid); })).then(function (cs) {
        box.innerHTML = cs.map(function (c, i) {
          var x = last[i], v = c ? VK[c.vk] : null;
          return '<a class="um-arr-p" href="/?t=' + x.tid + '"' + (c ? ' style="--c:' + charCol(c) + '"' : "") + '><span class="um-arr-pic">' + (c && c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "") + "</span>" +
            "<span><b>" + esc(c ? c.nome : x.title) + "</b><small>" + esc(c ? corteName(c) + (v ? " · " + v.n : "") : x.desc) + "</small></span></a>";
        }).join("");
      });
    }).catch(function () { var b = $(".um-arr-l", home); if (b) b.innerHTML = '<p class="um-empty">Nessuno, per ora.</p>'; });
  }
