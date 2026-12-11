
  /* ======================================================================
     IL CERIMONIALE: il manuale come un libro (testi in content/cerimoniale.md)
     ====================================================================== */
  var LIBRO = __LIBRO__;
  function wCorti() {
    return '<div class="um-bk-corti">' + CORTI.map(function (c) {
      return '<article class="um-bk-c" style="--c:' + c.col + ";--img:url('" + c.img + "')\"><div class=\"um-bk-ci\"><i></i><span>" + (c.tipo === "sole" ? "Corte del sole" : "Corte della stagione") + "</span></div>" +
        '<div class="um-bk-cb"><h4>' + esc(c.n) + '</h4><p class="um-bk-cm">« ' + esc(c.motto) + " »</p>" +
        "<dl><div><dt>Chi regna</dt><dd>" + esc(c.sig) + "</dd></div><div><dt>Forza</dt><dd><b>" + esc(c.forza) + "</b>: " + esc(c.ft) + "</dd></div>" +
        "<div><dt>La terra</dt><dd>" + esc(c.terra) + "</dd></div><div><dt>La magia</dt><dd>" + esc(c.magia) + "</dd></div>" +
        "<div><dt>Sotto la Montagna</dt><dd>" + esc(c.ala) + "</dd></div><div><dt>Che cosa vuole</dt><dd>" + esc(c.vuole) + "</dd></div></dl></div></article>";
    }).join("") + "</div>";
  }
  function wAzioni() {
    return '<div class="um-bk-az">' + ATTR.map(function (a) {
      return '<section><h4>' + esc(a.n) + "<small>resiste a " + esc(a.res) + "</small></h4><dl>" + a.acts.map(function (x) { return "<div><dt>" + x[1] + "</dt><dd>" + esc(x[2]) + "</dd></div>"; }).join("") + "</dl></section>";
    }).join("") + "</div>";
  }
  function wVoc() {
    return '<div class="um-bk-voc">' + VOC.map(function (v, i) {
      var pts = v.punti.map(function (p) { return ACT[p[0]].n + " " + p[1]; }).join(", ");
      return '<details class="um-bk-v' + (v.adv ? " um-adv" : "") + '"' + (i ? "" : " open") + '><summary><span class="um-bk-vn">' + (v.adv ? "✦" : ROMAN[i + 1]) + "</span><b>" + esc(v.n) + "</b>" + (v.it ? "<em>" + esc(v.it) + "</em>" : "") +
        "<small>" + esc(v.g) + "</small></summary><div class=\"um-bk-vb\">" +
        '<dl class="um-bk-vd"><div><dt>Da Court of Blades</dt><dd>' + esc(v.cob) + (v.adv ? ", vocazione avanzata riscritta per Prythian" : "") + "</dd></div><div><dt>Esperienza</dt><dd>" + esc(v.px.charAt(0).toUpperCase() + v.px.slice(1)) + ".</dd></div>" +
        "<div><dt>Punti iniziali</dt><dd>" + esc(pts) + "</dd></div><div><dt>Armatura speciale</dt><dd>" + esc(v.arm.charAt(0).toUpperCase() + v.arm.slice(1)) + ".</dd></div><div><dt>Indulgenze tipiche</dt><dd>" + esc(v.vizi) + "</dd></div></dl>" +
        (v.firma ? '<h5>Di firma, sempre</h5><ul class="um-bk-ab um-bk-ab-f">' + v.firma.map(function (a) { return "<li><b>" + esc(a[0]) + "</b> " + esc(a[1]) + "</li>"; }).join("") + "</ul>" : "") +
        "<h5>" + (v.firma ? "Ne scegli una" : "Ne scegli due") + '</h5><ul class="um-bk-ab">' + v.ab.map(function (a) { return "<li><b>" + esc(a[0]) + "</b> " + esc(a[1]) + "</li>"; }).join("") + "</ul></div></details>";
    }).join("") + "</div>";
  }
  function wModello() { return '<pre class="um-pre">' + esc(MODELLO) + "</pre>"; }
  function chapterHTML(ch) {
    return ch.html.replace(/<p>\s*\[\[(\w+)\]\]\s*<\/p>|\[\[(\w+)\]\]/g, function (m, a, b) {
      var k = a || b;
      return k === "corti" ? wCorti() : k === "azioni" ? wAzioni() : k === "vocazioni" ? wVoc() : k === "modello" ? wModello() : "";
    });
  }
  function renderBook(root, want) {
    var idx = Math.max(0, LIBRO.map(function (c) { return c.id; }).indexOf(want));
    root.innerHTML = '<div class="um-book"><aside class="um-book-toc"><div class="um-book-cov">' + emblem() + '<p class="um-k">Prythian</p><h2>Il Cerimoniale</h2><small>il manuale della corte</small></div><ol>' +
      LIBRO.map(function (c) { return '<li><a href="#c-' + c.id + '" data-c="' + c.id + '"><span>' + c.num + "</span>" + esc(c.t) + "</a></li>"; }).join("") + "</ol></aside>" +
      '<article class="um-book-p"></article></div>';
    var page = $(".um-book-p", root);
    function show(i, scroll) {
      var ch = LIBRO[i];
      page.innerHTML = '<header class="um-book-h"><span class="um-book-n">' + ch.num + "</span><h2>" + esc(ch.t) + "</h2>" + (ch.sub ? "<p>" + esc(ch.sub) + "</p>" : "") + "</header>" +
        '<div class="um-book-c">' + chapterHTML(ch) + "</div>" +
        '<footer class="um-book-f">' + (i > 0 ? '<button type="button" class="um-btn" data-go="' + (i - 1) + '">' + icon("left") + esc(LIBRO[i - 1].t) + "</button>" : "<span></span>") +
        (i < LIBRO.length - 1 ? '<button type="button" class="um-btn um-btn-o" data-go="' + (i + 1) + '">' + esc(LIBRO[i + 1].t) + icon("arrow") + "</button>" : "") + "</footer>";
      $$(".um-book-toc a", root).forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-c") === ch.id); });
      addCopy(page);
      if (root.classList.contains("um-book-inline")) { try { history.replaceState(null, "", "#c-" + ch.id); } catch (e) {} }
      if (scroll) { var top = page.getBoundingClientRect().top; if (root.closest("#um-bookov")) page.scrollTop = 0; else if (top < 60 || top > innerHeight) scrollTo({ top: scrollY + top - 90, behavior: "smooth" }); }
    }
    root.addEventListener("click", function (e) {
      var a = e.target.closest("[data-c]"), b = e.target.closest("[data-go]");
      if (a) { e.preventDefault(); show(LIBRO.map(function (c) { return c.id; }).indexOf(a.getAttribute("data-c")), true); }
      else if (b) { e.preventDefault(); show(+b.getAttribute("data-go"), true); }
    });
    show(idx, false);
  }
  function openBook(id) {
    var ov = $("#um-bookov");
    if (!ov) {
      ov = el("div", "", '<div class="um-bookov-in"><button type="button" class="um-x" data-um-bookx title="Chiudi">' + icon("x") + '</button><div class="um-bookov-b"></div></div>');
      ov.id = "um-bookov";
      d.body.appendChild(ov);
      ov.addEventListener("click", function (e) { if (e.target === ov || e.target.closest("[data-um-bookx]")) closeBook(); });
    }
    renderBook($(".um-bookov-b", ov), id || "");
    H.classList.add("um-book-on");
  }
  function closeBook() { H.classList.remove("um-book-on"); }
