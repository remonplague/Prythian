
  /* ======================================================================
     LE GIOCATE: messaggi, ritratti, dadi, Tensione, orologi, il Ventaglio
     ====================================================================== */
  function Giocata() { this.pg = {}; this.order = []; this.clocks = {}; }
  Giocata.prototype.get = function (c, key, name) {
    if (!this.pg[key]) { this.pg[key] = { key: key, c: c, name: name, tens: num(c && c.tensione), ferite: [], cuore: 0, ardore: 0, richiamo: 0, scandali: [], known: !!c }; this.order.push(key); }
    return this.pg[key];
  };
  function rollDice(n, rnd) {
    var zero = n <= 0, k = zero ? 2 : n, dice = [];
    for (var i = 0; i < k; i++) dice.push(1 + Math.floor(rnd() * 6));
    var hi = zero ? Math.min.apply(null, dice) : Math.max.apply(null, dice);
    var six = dice.filter(function (x) { return x === 6; }).length;
    return { dice: dice, hi: hi, zero: zero, crit: !zero && six >= 2 };
  }
  var PIPS = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]] };
  function dieSVG(v, hi) {
    return '<svg class="um-die' + (hi ? " hi" : "") + '" viewBox="0 0 100 100" aria-label="' + v + '"><rect x="6" y="6" width="88" height="88" rx="16"/>' +
      PIPS[v].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8"/>'; }).join("") + "</svg>";
  }
  function outcome(r) {
    if (r.crit) return ["crit", "Critico", "Riesci, e ottieni qualcosa in più."];
    if (r.hi === 6) return ["ok", "Successo", "Riesci, senza prezzo."];
    if (r.hi >= 4) return ["mix", "Successo con un prezzo", "Riesci, ma qualcosa costa."];
    return ["ko", "Va male", "Arriva la conseguenza."];
  }
  function rollHTML(title, r, meta, note, oc) {
    var o = oc || outcome(r), hiIdx = r.dice.indexOf(r.hi);
    return '<span class="um-roll um-roll-' + o[0] + '"><span class="um-roll-h"><b>' + esc(title) + "</b>" + (meta ? "<em>" + meta + "</em>" : "") + "</span>" +
      '<span class="um-roll-d">' + r.dice.map(function (v, i) { return dieSVG(v, i === hiIdx); }).join("") + "</span>" +
      '<span class="um-roll-o"><strong>' + o[1] + "</strong><small>" + o[2] + (r.zero ? " Senza punti: due dadi, il più basso." : "") + "</small>" + (note ? '<small class="um-roll-n">' + note + "</small>" : "") + "</span></span>";
  }
  function clockHTML(name, v, m) {
    return '<span class="um-oro">' + clockSVG(v, m) + '<span><b>' + esc(name) + "</b><small>" + v + "/" + m + (v >= m ? " · è successo" : "") + "</small></span></span>";
  }
  function tensPips(n) {
    var s = "";
    for (var i = 0; i < 9; i++) s += '<i class="' + (i < n ? "on" : "") + '"></i>';
    return '<span class="um-tens" title="Tensione ' + n + '/9">' + s + "</span>";
  }
  function findAct(word) {
    var w = norm(word);
    if (!w || w.length < 3) return null;
    for (var k in ACT) if (k === w || k.indexOf(w) === 0) return ACT[k];
    return null;
  }
  function addTens(p, n, notes) {
    p.tens += n;
    if (p.tens < 0) p.tens = 0;
    if (p.tens > 9) {
      p.tens = 0;
      p.scandali.push(1);
      notes.push("La Tensione supera il limite: <b>uno Scandalo</b>. La Tensione torna a 0.");
    }
  }
  var TAG = /\[(tiro|resisti|tensione|ferita|orologio|indulgenza|cuore|ardore|scintilla|richiamo|pg)\b([^\]\n]{0,120})\]/gi;
  function applyTag(kind, args, ctx) {
    var p = ctx.p, c = p.c, tk = String(args || "").replace(/ /g, " ").trim().split(/\s+/).filter(Boolean), notes = [], m;
    kind = kind.toLowerCase();
    if (kind === "pg") return "";
    if (kind === "tiro") {
      var act = null, n = null, pos = "rischiosa", eff = "normale", bonus = 0, opts = [];
      tk.forEach(function (t) {
        var x = norm(t);
        if ((m = x.match(/^(\d)d$/))) n = +m[1];
        else if (/^sic/.test(x)) pos = "sicura"; else if (/^ris/.test(x)) pos = "rischiosa"; else if (/^dis/.test(x)) pos = "disperata";
        else if (/^sca/.test(x)) eff = "scarso"; else if (/^nor/.test(x)) eff = "normale"; else if (/^gra/.test(x)) eff = "grande";
        else if (/^fav/.test(x)) { bonus++; opts.push("Favore della Madre"); }
        else if (/^spin/.test(x)) { bonus++; opts.push("si spinge (+2 Tensione)"); addTens(p, 2, notes); }
        else if (/^aiut/.test(x)) { bonus++; opts.push("con aiuto"); }
        else if (!act) act = findAct(x);
      });
      var base = n != null ? n : (c && act ? c.act[act.k] || 0 : 0);
      if (n == null && !c && !act) base = 1;
      var r = rollDice(base + bonus, ctx.rnd);
      var title = act ? act.n : n != null ? n + " dadi" : "Tiro";
      var meta = POS[pos] + " · effetto " + EFF[eff].toLowerCase() + (opts.length ? " · " + opts.join(" · ") : "");
      if (r.crit && pos === "disperata") notes.push("Un critico in posizione disperata: la storia gira a tuo favore.");
      return rollHTML(title, r, meta, notes.join(" "));
    }
    if (kind === "resisti") {
      var at = null, n2 = null;
      tk.forEach(function (t) { var x = norm(t); if ((m = x.match(/^(\d)d$/))) n2 = +m[1]; else ATTR.forEach(function (a) { if (a.k.indexOf(x) === 0 && x.length > 2) at = a; }); });
      var dice = n2 != null ? n2 : c && at ? c.attr[at.k] || 0 : 1;
      var rr = rollDice(dice, ctx.rnd), cost = Math.max(0, 6 - rr.hi);
      if (rr.crit) cost = -1;
      addTens(p, cost, notes);
      return rollHTML("Resiste" + (at ? " · " + at.n : ""), rr, at ? at.n + " " + dice : dice + " dadi", notes.join(" "),
        ["res", cost < 0 ? "Resiste, e respira" : cost === 0 ? "Resiste senza sforzo" : "Resiste, a caro prezzo", cost < 0 ? "La conseguenza si riduce e recupera 1 Tensione." : "La conseguenza si riduce o sparisce: costa " + cost + " Tensione."]);
    }
    if (kind === "tensione") {
      m = args.match(/([+-]?\s*\d+)/);
      var dn = m ? +m[1].replace(/\s/g, "") : 1;
      addTens(p, dn, notes);
      return '<span class="um-chip um-chip-t">' + icon("candle") + "Tensione " + (dn >= 0 ? "+" : "") + dn + " <b>" + p.tens + "/9</b>" + (notes.length ? "<small>" + notes.join(" ") + "</small>" : "") + "</span>";
    }
    if (kind === "ferita") {
      m = args.trim().match(/^(\d)\s*(.*)$/);
      var lv = m ? Math.min(4, +m[1]) : 1, tx = m ? m[2] : args.trim();
      p.ferite.push({ l: lv, t: tx });
      return '<span class="um-chip um-chip-f um-f' + lv + '">' + icon("sword") + "Ferita " + ["", "lieve", "seria", "grave", "mortale"][lv] + (tx ? ": " + esc(tx) : "") + "</span>";
    }
    if (kind === "orologio") {
      m = args.trim().match(/^(.*?)\s*(\d+)\s*\/\s*(\d+)\s*$/);
      if (!m) return '<span class="um-chip">' + icon("clock") + esc(args) + "</span>";
      var nm = m[1].trim() || "Orologio", v = +m[2], mx = Math.min(12, Math.max(2, +m[3]));
      ctx.g.clocks[nm] = { v: Math.min(v, mx), m: mx };
      return clockHTML(nm, Math.min(v, mx), mx);
    }
    if (kind === "indulgenza") {
      var lo = c ? Math.min(c.attr.corpo, c.attr.mente, c.attr.spirito) : 1;
      m = args.match(/(\d)d/);
      if (m) lo = +m[1];
      var ri = rollDice(lo, ctx.rnd), before = p.tens;
      p.tens = Math.max(0, p.tens - ri.hi);
      var over = ri.hi > before;
      return rollHTML("Indulgenza" + (c && c.vizio ? " · " + c.vizio : ""), ri, lo + " dadi, l'attributo più basso", "",
        ["ind", over ? "Ha esagerato" : "Si concede il vizio", "Toglie " + ri.hi + " Tensione" + (over ? ": più di quanta ne avesse. Qualcuno l'ha visto." : ".")]);
    }
    if (kind === "cuore") {
      m = args.match(/([+-]?\d+)/);
      p.cuore += m ? +m[1] : 1;
      var full = p.cuore >= 6;
      if (full) { p.cuore -= 6; p.ardore += 3; }
      return '<span class="um-chip um-chip-h">' + icon("heart") + (full ? "L'orologio del cuore è pieno: <b>+3 Ardore</b>" : "Cuore " + p.cuore + "/6") + "</span>";
    }
    if (kind === "ardore") {
      m = args.match(/([+-]?\d+)/);
      p.ardore = Math.max(0, p.ardore + (m ? +m[1] : -1));
      return '<span class="um-chip um-chip-h">' + icon("heart") + "Ardore <b>" + p.ardore + "</b></span>";
    }
    if (kind === "scintilla") {
      var ck = findCorte(args);
      return '<span class="um-chip um-chip-s"' + (ck ? ' style="--c:' + ck.col + '"' : "") + ">" + icon("star") + "Scintilla " + (ck ? (ck.tipo === "sole" ? "del" : "della") + " " + esc(ck.b) : esc(args.trim())) + "</span>";
    }
    if (kind === "richiamo") {
      m = args.match(/([+-]?\d+)/);
      p.richiamo = Math.max(0, p.richiamo + (m ? +m[1] : 1));
      var hit = p.richiamo >= 8;
      if (hit) p.richiamo = 0;
      return '<span class="um-chip um-chip-r">' + icon("eye") + (hit ? "<b>Il Calderone chiama.</b> L'orologio riparte." : "Il richiamo del Calderone " + p.richiamo + "/8") + "</span>";
    }
    return "";
  }
  function runPost(post, g, live) {
    var c = post.c, key = c ? "s" + c.tid : "n" + norm(post.nick);
    post.p = g.get(c, key, c ? c.nome : post.nick);
    post.before = { tens: post.p.tens };
    var td = post.td;
    if (!td) return;
    var rnd = seeded("um" + post.id), ctx = { p: post.p, g: g, rnd: rnd, post: post };
    if (!live) {
      (td.textContent.match(TAG) || []).forEach(function (t) { var mm = t.match(/\[(\w+)\b([^\]]*)\]/); applyTag(mm[1], mm[2], ctx); });
      return;
    }
    var walker = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, null), nodes = [];
    while (walker.nextNode()) if (/\[(tiro|resisti|tensione|ferita|orologio|indulgenza|cuore|ardore|scintilla|richiamo|pg)\b/i.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var html = esc(node.nodeValue).replace(TAG, function (all, k, a) { return applyTag(k, a.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"'), ctx); });
      var span = el("span", "um-w", html);
      node.parentNode.replaceChild(span, node);
    });
    post.after = { tens: post.p.tens };
  }

  /* ---------- i messaggi ---------- */
  function topicSection() {
    var a = $$('ul.nav a[href*="f="]');
    return a.length ? param("f", a[a.length - 1].getAttribute("href")) : "";
  }
  function readPost(li) {
    var nk = $(".nick a", li), m = li.className.match(/box_m(\d+)/), av = $(".details .avatar img", li);
    return {
      li: li, id: (li.id.match(/\d+/) || [""])[0], td: postBody(li), uid: m ? m[1] : "",
      nick: nk ? nk.textContent.trim() : "", userHref: nk ? nk.getAttribute("href") : "",
      avatar: av ? av.getAttribute("src") : "", group: (($(".u_group dd", li) || {}).textContent || "").trim(),
      posts: (($(".u_posts dd", li) || {}).textContent || "").trim(),
      when: (($(".when", li) || {}).textContent || "").replace(/Inviato il/i, "").trim(), tools: $(".mini_buttons.rt", li) || $(".mini_buttons", li)
    };
  }
  function cardShell(post, cls, html) {
    var w = el("div", "um-pc " + cls, html);
    var tb = $(".um-pc-tools", w);
    if (tb && post.tools) tb.appendChild(post.tools);
    var tbl = $(":scope > table", post.li);
    post.li.insertBefore(w, tbl);
    post.li.classList.add("um-post");
    return w;
  }
  function accountCard(post) {
    cardShell(post, "um-pc-acc",
      '<a class="um-pc-av" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="">' : "<b>" + esc(post.nick.charAt(0)) + "</b>") + "</a>" +
      '<div class="um-pc-d"><a class="um-pc-nk" href="' + esc(post.userHref) + '">' + esc(post.nick) + '</a><span class="um-tags"><em>' + esc(post.group || "Ospite") + "</em><em>" + esc(post.posts || "0") + " messaggi</em><em>" + esc(post.when) + "</em></span></div>" +
      '<div class="um-pc-tools"></div>');
  }
  function slimCard(post, what) {
    cardShell(post, "um-pc-slim", '<span class="um-k">' + esc(what || "Scritto da") + ' <a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a> <i>✦</i> " + esc(post.when) + '</span><div class="um-pc-tools"></div>');
  }
  function gameCard(post) {
    var c = post.c, p = post.p, v = c ? VK[c.vk] : null;
    var hurt = p && p.ferite.length ? '<div class="um-pc-hurt">' + p.ferite.slice(-3).map(function (f) { return '<span class="um-f' + f.l + '">' + ["", "lieve", "seria", "grave", "mortale"][f.l] + (f.t ? ": " + esc(f.t) : "") + "</span>"; }).join("") + "</div>" : "";
    cardShell(post, "um-pc-game",
      '<a class="um-pc-art" href="' + (c ? "/?t=" + c.tid : esc(post.userHref)) + '">' + (c ? oval(c, "um-oval-m") : '<span class="um-oval um-oval-m um-oval-0"><b>' + esc(post.nick.charAt(0)) + "</b></span>") + "</a>" +
      '<div class="um-pc-n"><b>' + esc(c ? c.nome : post.nick) + "</b><small>" + esc(c ? (c.titolo || corteName(c)) : "nessuna scheda nel Libro d'Oro") + "</small>" +
      (c ? '<span class="um-pc-c" style="--c:' + charCol(c) + '"><i class="um-dot"></i>' + esc(corteName(c)) + (v ? " · " + esc(v.n) : "") + "</span>" : "") + "</div>" +
      (c ? '<div class="um-pc-st"><span class="um-k">Tensione</span>' + tensPips(post.after ? post.after.tens : p.tens) + hurt + "</div>" : "") +
      '<div class="um-pc-f"><span>interpretato da <a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a></span><span>" + esc(post.when) + '</span><div class="um-pc-tools"></div></div>');
    if (c) post.li.style.setProperty("--c", charCol(c));
  }
  function charOf(post, reg) {
    var list = reg.byUser[post.uid] || reg.byNick[norm(post.nick)] || [];
    var m = ((post.td && post.td.textContent) || "").match(/\[pg\s+([^\]]+)\]/i), pick = null;
    if (m) {
      var n = norm(m[1]);
      pick = list.filter(function (x) { var t = norm(x.title); return t === n || t.indexOf(n) >= 0 || n.indexOf(t) >= 0; })[0] || null;
    }
    if (!pick && list.length) {
      var nn = norm(post.nick);
      pick = list.filter(function (x) { return norm(x.title) === nn; })[0] || list[0];
    }
    return pick ? sheet(pick.tid) : Promise.resolve(null);
  }
  function prevPages(st) {
    var tid = param("t"), steps = $$('a[href*="st="]').map(function (a) { return +param("st", a.getAttribute("href")); }).filter(function (x) { return x > 0; });
    steps.push(st);
    var step = Math.min.apply(null, steps), list = [];
    for (var x = 0; x < st; x += step) list.push(x);
    return Promise.all(list.map(function (s) { return getDoc("/?t=" + tid + "&st=" + s).catch(function () { return null; }); }));
  }
  function statePanel(t, g) {
    var list = g.order.map(function (k) { return g.pg[k]; }).filter(function (p) { return p.known; });
    var clocks = Object.keys(g.clocks);
    if (!list.length && !clocks.length) return;
    var box = el("section", "um-state", '<header><span class="um-k">lo stato della scena</span><small>La Tensione parte da quella della scheda e cambia con i tag dei messaggi.</small></header>' +
      '<div class="um-state-l">' + list.map(function (p) {
        return '<a class="um-state-p" href="/?t=' + p.c.tid + '" style="--c:' + charCol(p.c) + '">' + oval(p.c, "um-oval-s") + "<div><b>" + esc(p.name) + "</b>" + tensPips(p.tens) +
          (p.ferite.length ? '<small class="um-f' + p.ferite[p.ferite.length - 1].l + '">' + p.ferite.length + (p.ferite.length === 1 ? " ferita" : " ferite") + "</small>" : "") +
          (p.ardore ? "<small>Ardore " + p.ardore + "</small>" : "") + (p.scandali.length ? "<small>+" + p.scandali.length + " Scandalo</small>" : "") + "</div></a>";
      }).join("") + "</div>" + (clocks.length ? '<div class="um-state-c">' + clocks.map(function (k) { return clockHTML(k, g.clocks[k].v, g.clocks[k].m); }).join("") + "</div>" : ""));
    var hd = $(".um-th", t);
    t.insertBefore(box, hd ? hd.nextSibling : t.firstChild);
  }
  function topicHead(t, sec) {
    var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
    var title = h1 ? h1.textContent.trim() : d.title;
    var ds = $(".mback_center .desc, .mtitle .desc, .mback_center h2", t);
    var s = secOf(sec);
    var hd = el("header", "um-th", "");
    hd.innerHTML = proscenio(sec, title, ds && ds.textContent.trim() ? ds.textContent.trim() : "", true).replace(/^<section/, "<div").replace(/<\/section>$/, "</div>");
    if (s && s.col) hd.style.setProperty("--c", s.col);
    t.insertBefore(hd, t.firstChild);
  }
  function addCopy(root) {
    $$(".um-pre", root).forEach(function (pre) {
      if (pre.previousElementSibling && pre.previousElementSibling.classList.contains("um-copy")) return;
      var b = el("button", "um-btn um-copy", icon("copy") + " Copia");
      b.type = "button";
      b.onclick = function () {
        var done = function () { b.innerHTML = icon("seal") + " Copiato"; setTimeout(function () { b.innerHTML = icon("copy") + " Copia"; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, function () {}); else { var r = d.createRange(); r.selectNodeContents(pre); getSelection().removeAllRanges(); getSelection().addRange(r); }
      };
      pre.parentNode.insertBefore(b, pre);
    });
  }
  function topicPage() {
    var t = $(".topic");
    if (!t) return;
    var sec = topicSection(), st = +param("st") || 0, s = secOf(sec);
    H.classList.add("um-p-topic");
    H.setAttribute("data-um-sec", s ? s.k : sec);
    topicHead(t, sec);
    var posts = $$("ol.List > li.post, ol.list > li.post", t).map(readPost);
    if ((sec === S.libro || sec === S.attesa) && posts.length) {
      H.classList.add("um-p-sheet");
      posts.forEach(function (p, i) {
        if (i === 0 && st === 0 && p.td) {
          var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
          var c = parseSheet(p.td, h1 ? h1.textContent.trim() : "");
          c.tid = param("t");
          if (sec === S.libro) store.set("s2:" + c.tid, c);
          var raw = el("div", "um-raw");
          raw.hidden = true;
          while (p.td.firstChild) raw.appendChild(p.td.firstChild);
          p.td.innerHTML = goldPage(c, sec === S.libro, p.nick);
          p.td.appendChild(raw);
          bindTabs(p.td);
          p.li.classList.add("um-post-sheet");
          slimCard(p, sec === S.libro ? "Pagina del Libro d'Oro · scritta da" : "Scheda in attesa · scritta da");
        } else accountCard(p);
      });
      return;
    }
    if (!isGame(sec)) { posts.forEach(accountCard); return; }
    H.classList.add("um-game");
    gameTopic(t, posts, st);
  }
  function gameTopic(t, posts, st) {
    var g = new Giocata();
    t.classList.add("um-loading");
    registry().then(function (reg) {
      return (st > 0 ? prevPages(st) : Promise.resolve([])).then(function (docs) {
        var older = [];
        docs.forEach(function (doc) { if (doc) $$("li.post", doc).forEach(function (li) { older.push(readPost(li)); }); });
        var everyone = older.concat(posts);
        return Promise.all(everyone.map(function (p) { return charOf(p, reg).then(function (c) { p.c = c; }); })).then(function () {
          older.forEach(function (p) { runPost(p, g, false); });
          posts.forEach(function (p) { runPost(p, g, true); gameCard(p); });
        });
      });
    }).catch(function (e) {
      if (W.console) console.warn("Prythian:", e);
      posts.forEach(function (p) { if (!p.li.classList.contains("um-post")) accountCard(p); });
    }).then(function () {
      t.classList.remove("um-loading");
      statePanel(t, g);
      ventaglio(g);
    });
  }

  /* ---------- il Ventaglio: i tag a portata di clic sopra la risposta ---------- */
  function insertAt(ta, text) {
    var s = ta.selectionStart != null ? ta.selectionStart : ta.value.length, e = ta.selectionEnd != null ? ta.selectionEnd : s;
    var before = ta.value.slice(0, s), pre = before && !/\s$/.test(before) ? " " : "";
    ta.value = before + pre + text + ta.value.slice(e);
    ta.focus();
    ta.selectionStart = ta.selectionEnd = s + pre.length + text.length;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function ventaglio(g) {
    var ta = $("form[name=REPLIER] textarea[name=Post]") || $("textarea[name=Post]");
    var u = me();
    if (!ta || !u || $(".um-vt")) return;
    var box = el("div", "um-vt", '<header class="um-vt-h">' + icon("fan") + '<b>Il Ventaglio</b><small class="um-vt-s">Apro il Libro d\'Oro…</small>' +
      '<a href="' + fHref("cerimoniale") + '#c-sistema" data-um-book="sistema">' + icon("book") + " Come si tira</a>" +
      '<button type="button" class="um-vt-t" title="Apri o chiudi">' + icon("down") + '</button></header><div class="um-vt-b"></div>');
    ta.parentNode.insertBefore(box, ta);
    var opt = { pos: "rischiosa", eff: "normale", favore: false, spingi: false, aiuto: false }, list = [], cur = null;
    var body = $(".um-vt-b", box), sum = $(".um-vt-s", box);
    try { if (localStorage.getItem("um:vt") === "0") box.classList.add("um-vt-closed"); } catch (e) {}
    function seg(k, vals) {
      return '<div class="um-seg" data-k="' + k + '">' + Object.keys(vals).map(function (v) { return '<button type="button" data-v="' + v + '"' + (opt[k] === v ? ' class="on"' : "") + ">" + vals[v] + "</button>"; }).join("") + "</div>";
    }
    function render() {
      var p = g && cur ? g.pg["s" + cur.tid] : null, v = cur ? VK[cur.vk] : null;
      sum.textContent = cur ? cur.nome + " · Tensione " + (p ? p.tens : num(cur.tensione)) + "/9" : "Nessuna scheda nel Libro d'Oro: per tirare scrivi tu i dadi, per esempio [tiro 2d].";
      var extra = [["[resisti Corpo]", "Resisti · Corpo"], ["[resisti Mente]", "Resisti · Mente"], ["[resisti Spirito]", "Resisti · Spirito"], ["[tensione +1]", "Tensione +1"], ["[tensione +2]", "Tensione +2"],
        ["[ferita 1 descrizione]", "Ferita"], ["[orologio Nome 0/6]", "Orologio"], ["[indulgenza]", "Indulgenza"], ["[cuore +1]", "Cuore +1"]];
      if (v && v.k === "highmade") extra.push(["[scintilla Notte]", "Scintilla"]);
      if (v && v.k === "cauldronmade") extra.push(["[richiamo +1]", "Richiamo +1"]);
      if (cur && list.length > 1) extra.push(["[pg " + cur.nome + "]", "Scrive: " + cur.nome.split(" ")[0]]);
      body.innerHTML =
        (list.length > 1 ? '<label class="um-vt-pg">Personaggio <select>' + list.map(function (x, i) { return '<option value="' + i + '"' + (x === cur ? " selected" : "") + ">" + esc(x.nome) + "</option>"; }).join("") + "</select></label>" : "") +
        '<div class="um-vt-o">' + seg("pos", POS) + seg("eff", EFF) +
        ["favore", "spingi", "aiuto"].map(function (k) { return '<label class="um-ck"><input type="checkbox" data-k="' + k + '"' + (opt[k] ? " checked" : "") + "> " + { favore: "Favore della Madre", spingi: "Spingersi (2 Tensione)", aiuto: "Con aiuto" }[k] + "</label>"; }).join("") + "</div>" +
        '<div class="um-vt-cols">' + ATTR.map(function (a) {
          return '<div class="um-vt-col"><small class="um-k">' + a.n + "</small>" + a.acts.map(function (x) {
            return '<button type="button" data-roll="' + x[1] + '" title="' + esc(x[2]) + '"><span>' + x[1] + "</span>" + (cur ? dots(cur.act[x[0]] || 0, 4) : "") + "</button>";
          }).join("") + "</div>";
        }).join("") + "</div>" +
        '<div class="um-vt-q">' + extra.map(function (x) { return '<button type="button" data-ins="' + esc(x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>";
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      e.preventDefault();
      if (b.classList.contains("um-vt-t")) { box.classList.toggle("um-vt-closed"); try { localStorage.setItem("um:vt", box.classList.contains("um-vt-closed") ? "0" : "1"); } catch (x) {} return; }
      var sg = b.closest(".um-seg");
      if (sg) { opt[sg.getAttribute("data-k")] = b.getAttribute("data-v"); render(); return; }
      var tail = " " + opt.pos + " " + opt.eff + (opt.favore ? " favore" : "") + (opt.spingi ? " spingi" : "") + (opt.aiuto ? " aiuto" : "");
      if (b.hasAttribute("data-roll")) return insertAt(ta, "[tiro " + b.getAttribute("data-roll") + (cur ? "" : " 2d") + tail + "]");
      if (b.hasAttribute("data-ins")) return insertAt(ta, b.getAttribute("data-ins"));
    });
    box.addEventListener("change", function (e) {
      var k = e.target.getAttribute("data-k");
      if (k) { opt[k] = e.target.checked; return; }
      if (e.target.tagName === "SELECT") { cur = list[+e.target.value]; render(); }
    });
    registry().then(function (reg) {
      var mine = reg.byUser[u.id] || reg.byNick[norm(u.nick)] || [];
      return Promise.all(mine.map(function (x) { return sheet(x.tid); }));
    }).then(function (ls) { list = (ls || []).filter(Boolean); cur = list[0] || null; render(); })
      .catch(function () { render(); });
  }
