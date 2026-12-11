
  /* ======================================================================
     LE SALE: la testata di ogni sezione (il proscenio) e l'elenco delle giocate
     ====================================================================== */
  function proscenio(id, title, desc, small) {
    var s = secOf(id), c = s ? s.corte : null, cat = s ? CATOF[s.k] : null;
    var img = s ? s.img : MONTAGNA.img, col = s && s.col ? s.col : "";
    var crumbs = ["Prythian"];
    if (cat) crumbs.push(cat.n);
    var info = "";
    if (c) {
      info = '<p class="um-pros-m">« ' + esc(c.motto) + " »</p>" +
        '<dl class="um-pros-d"><div><dt>Chi regna</dt><dd>' + esc(c.sig) + "</dd></div><div><dt>Forza</dt><dd>" + esc(c.forza) + " · " + esc(c.ft) + "</dd></div>" +
        "<div><dt>La terra</dt><dd>" + esc(c.terra) + "</dd></div><div><dt>Sotto la Montagna</dt><dd>" + esc(c.ala) + "</dd></div>" +
        "<div><dt>Che cosa vuole</dt><dd>" + esc(c.vuole) + "</dd></div><div><dt>La magia</dt><dd>" + esc(c.magia) + "</dd></div></dl>";
    }
    return '<section class="um-pros' + (small ? " um-pros-s" : "") + (c ? " um-pros-corte" : "") + '"' + (col ? ' style="--c:' + col + '"' : "") + ">" +
      '<div class="um-pros-img" style="--img:url(\'' + img + '\')"><i></i></div>' +
      '<div class="um-pros-t"><p class="um-k">' + crumbs.map(esc).join(" <i>✦</i> ") + "</p><h1>" + esc(title || (s ? s.n : "")) + "</h1>" +
      ((desc || (s && s.s)) ? '<p class="um-pros-p">' + esc(desc || s.s) + "</p>" : "") + info + "</div></section>";
  }
  function forumPage() {
    var fo = $(".forum");
    if (!fo) return;
    var f = param("f"), s = secOf(f);
    H.classList.add("um-p-forum");
    H.setAttribute("data-um-sec", s ? s.k : f);
    if (isGame(f)) H.classList.add("um-game");
    var cont = $(".container"), nav = $(".container > ul.nav");
    var t = $(".mback_center h1, .mtitle h1, .mback .mtitle", fo) || $("h1");
    var title = s ? s.n : t ? t.textContent.trim() : d.title;
    var hero = el("div", "", proscenio(f, title, "", false)).firstChild;
    cont.insertBefore(hero, nav ? nav.nextSibling : cont.firstChild);
    $$("ol.big_list > li", fo).forEach(function (li, i) {
      var aa = $(".aa", li);
      if (aa) aa.setAttribute("data-n", ROMAN[i + 1] || String(i + 1));
      if (!$(".bb h3 a", li)) li.classList.add("um-li-empty");
    });
    if (f === S.cerimoniale) {
      var bk = el("div", "um-book-inline", "");
      cont.insertBefore(bk, hero.nextSibling);
      renderBook(bk, location.hash.replace(/^#c-/, ""));
      H.classList.add("um-p-book");
    }
    if (f === S.libro) courtFilter(fo);
  }
  function courtFilter(fo) {
    var rows = $$("ol.big_list > li", fo).filter(function (li) { return $(".bb h3 a", li); });
    if (!rows.length) return;
    var cnt = {};
    rows.forEach(function (li) {
      var t = norm((($(".bb .desc", li) || {}).textContent || "") + " " + (($(".bb h3", li) || {}).textContent || ""));
      var k = CORTI.filter(function (c) { return t.indexOf(c.k) >= 0; })[0];
      var key = k ? k.k : /trono/.test(t) ? "trono" : "altro";
      li.setAttribute("data-c", key);
      if (k) li.style.setProperty("--c", k.col);
      cnt[key] = (cnt[key] || 0) + 1;
    });
    var bar = el("div", "um-filter", '<span class="um-k">Sfoglia per Corte</span><button type="button" class="on" data-c="">Tutte <em>' + rows.length + "</em></button>" +
      CORTI.filter(function (c) { return cnt[c.k]; }).map(function (c) { return '<button type="button" data-c="' + c.k + '" style="--c:' + c.col + '"><i class="um-dot"></i>' + esc(c.b) + " <em>" + cnt[c.k] + "</em></button>"; }).join("") +
      (cnt.trono ? '<button type="button" data-c="trono">Il Trono <em>' + cnt.trono + "</em></button>" : "") +
      (cnt.altro ? '<button type="button" data-c="altro">Senza Corte <em>' + cnt.altro + "</em></button>" : ""));
    fo.parentNode.insertBefore(bar, fo);
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var v = b.getAttribute("data-c");
      $$("button", bar).forEach(function (x) { x.classList.toggle("on", x === b); });
      rows.forEach(function (li) { li.style.display = !v || li.getAttribute("data-c") === v ? "" : "none"; });
    });
  }
