
  /* ======================================================================
     IL LIBRO D'ORO: schede, registro dei personaggi, la pagina del Libro
     ====================================================================== */
  var KEYS = {
    "nome": "nome", "nome completo": "nome", "titolo": "titolo", "rango": "titolo", "carica": "titolo", "eta": "eta",
    "popolo": "popolo", "razza": "popolo", "nascita": "popolo", "corte": "corte", "vocazione": "voc", "seguito": "seguito",
    "prestavolto": "volto", "volto": "volto", "ritratto": "ritratto", "immagine": "ritratto", "avatar": "ritratto",
    "giocatore": "giocatore", "interpretato da": "giocatore",
    "abilita": "abilita", "abilita speciali": "abilita", "poteri": "poteri", "magia": "poteri", "doni": "poteri",
    "indulgenza": "vizio", "vizio": "vizio", "amato": "amato", "amata": "amato", "amato a": "amato", "scandali": "scandali",
    "corone": "corone", "tensione": "tensione", "ferite": "ferite", "px": "px",
    "aspetto": "aspetto", "aspetto fisico": "aspetto", "carattere": "carattere", "storia": "storia", "legami": "legami", "note": "note"
  };
  var LONG = { aspetto: 1, carattere: 1, storia: 1, legami: 1, note: 1 };
  var TEXTS = [["aspetto", "Aspetto"], ["carattere", "Carattere"], ["storia", "Storia"], ["legami", "Legami"], ["note", "Note"]];

  function postBody(p) { return $("table.color > tbody > tr:last-child > td", p) || $("table.color td", p); }
  function textLines(node) {
    var c = node.cloneNode(true);
    $$(".um-raw", c).forEach(function (r) { r.remove(); });
    $$("img", c).forEach(function (i) { i.replaceWith(" " + (i.getAttribute("src") || "") + " "); });
    $$("a[href]", c).forEach(function (a) { if (/^https?:/.test(a.getAttribute("href")) && /^https?:\/\//.test(a.textContent.trim())) a.replaceWith(a.getAttribute("href")); });
    $$("br", c).forEach(function (b) { b.replaceWith("\n"); });
    $$("p,div,li,tr,h1,h2,h3,h4,blockquote,table", c).forEach(function (e) { e.append("\n"); });
    return c.textContent.split("\n");
  }
  function findCorte(t) {
    var n = norm(t);
    if (!n) return null;
    for (var i = 0; i < CORTI.length; i++) if (n.indexOf(CORTI[i].k) >= 0) return CORTI[i];
    return null;
  }
  function findVoc(t) {
    var n = norm(t).replace(/[\s-]/g, "");
    if (!n) return null;
    if (/highmade|plasmat|donodegliotto/.test(n)) return VK.highmade;
    if (/cauldron|calderone/.test(n)) return VK.cauldronmade;
    for (var i = 0; i < VOC.length; i++) { var k = VOC[i].k; if (n.indexOf(k) >= 0 || n.indexOf(norm(VOC[i].cob)) >= 0) return VOC[i]; }
    return null;
  }
  function parseSheet(td, title) {
    var c = { act: {}, text: {} }, cur = null;
    textLines(td).forEach(function (raw) {
      var line = raw.replace(/ /g, " ").trim();
      var m = line.match(/^([^:]{2,32}?)\s*:\s*(.*)$/), key = null;
      if (m && !/https?$/i.test(m[1])) {
        var k = norm(m[1]).replace(/^[\s\-•*]+/, "");
        if (KEYS[k]) key = KEYS[k];
        else if (ACT[k]) key = "act:" + k;
      }
      if (key) {
        cur = null;
        var val = m[2].trim();
        if (key.indexOf("act:") === 0) {
          var dots = (val.match(/[●•■★◆✦]/g) || []).length;
          c.act[key.slice(4)] = Math.max(0, Math.min(4, num(val) || dots));
          return;
        }
        if (LONG[key]) { cur = key; c.text[key] = val ? [val] : []; return; }
        c[key] = val;
        return;
      }
      if (!cur) return;
      if (!line) { if (c.text[cur].length) c.text[cur].push(""); return; }
      c.text[cur].push(line);
    });
    if (c.ritratto) { var u = c.ritratto.match(/https?:\/\/\S+/); c.ritratto = u ? u[0] : ""; }
    if (!c.nome) c.nome = title || "Senza nome";
    return finish(c);
  }
  function finish(c) {
    c.attr = {};
    ATTR.forEach(function (a) { c.attr[a.k] = a.acts.filter(function (x) { return (c.act[x[0]] || 0) > 0; }).length; });
    var ck = findCorte(c.corte);
    c.ck = ck ? ck.k : /trono/i.test(c.corte || "") ? "trono" : "";
    var v = findVoc(c.voc);
    c.vk = v ? v.k : "";
    c.ab = String(c.abilita || "").split(/\s*[|,;]\s*/).map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^\(.*\)$/.test(x); });
    c.sc = String(c.scandali || "").split(/\s*[|,;]\s*/).map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^(nessuno|nessuna|-|0)$/i.test(x); });
    return c;
  }
  function topicRows(doc) {
    return $$("ol.big_list > li", doc).map(function (li) {
      var a = $(".bb h3 a", li) || $("h3 a", li);
      if (!a) return null;
      var t = param("t", a.getAttribute("href")) || ((li.className.match(/\bt(\d{5,})\b/) || [])[1]);
      var mm = li.className.match(/\bm(\d+)\b/), au = $(".xx a", li);
      return { tid: t, title: a.textContent.trim(), desc: (($(".bb .desc", li) || $(".bb h4", li) || {}).textContent || "").trim(), uid: mm ? mm[1] : "", nick: au ? au.textContent.trim() : "" };
    }).filter(function (x) { return x && x.tid; });
  }
  var regP = null;
  function registry(force) {
    if (!S.libro) return Promise.resolve({ byUser: {}, byNick: {}, list: [] });
    if (!force) { var r = store.get("reg2", 6e5); if (r) return Promise.resolve(r); }
    if (regP && !force) return regP;
    regP = getDoc("/?f=" + S.libro).then(function (doc) {
      var reg = { byUser: {}, byNick: {}, list: [] };
      function add(rows) {
        rows.forEach(function (x) {
          if (reg.list.some(function (y) { return y.tid === x.tid; })) return;
          reg.list.push(x);
          (reg.byUser[x.uid] = reg.byUser[x.uid] || []).push(x);
          (reg.byNick[norm(x.nick)] = reg.byNick[norm(x.nick)] || []).push(x);
        });
      }
      add(topicRows(doc));
      var steps = [];
      $$('a[href*="st="]', doc).forEach(function (a) { var s = +param("st", a.getAttribute("href")); if (s && steps.indexOf(s) < 0) steps.push(s); });
      return Promise.all(steps.slice(0, 8).map(function (s) { return getDoc("/?f=" + S.libro + "&st=" + s).catch(function () { return null; }); }))
        .then(function (docs) { docs.forEach(function (x) { if (x) add(topicRows(x)); }); store.set("reg2", reg); return reg; });
    }).catch(function () { return { byUser: {}, byNick: {}, list: [] }; });
    return regP;
  }
  var shP = {};
  function sheet(tid, force) {
    if (!force) { var s = store.get("s2:" + tid, 6e5); if (s) return Promise.resolve(s); }
    if (shP[tid] && !force) return shP[tid];
    shP[tid] = getDoc("/?t=" + tid).then(function (doc) {
      var p = $("li.post", doc), h1 = $(".mback_center h1", doc) || $(".mtitle h1", doc);
      var c = p ? parseSheet(postBody(p), h1 ? h1.textContent.trim() : "") : finish({ nome: "?", act: {}, text: {} });
      c.tid = tid;
      store.set("s2:" + tid, c);
      return c;
    }).catch(function () { return null; });
    return shP[tid];
  }

  /* ---------- pezzi della scheda ---------- */
  function dots(n, max) {
    var s = "";
    for (var i = 0; i < (max || 4); i++) s += '<i class="' + (i < n ? "on" : "") + '"></i>';
    return '<span class="um-dots" aria-label="' + n + " su " + (max || 4) + '">' + s + "</span>";
  }
  function paras(lines) {
    var out = [], cur = [];
    (lines || []).forEach(function (l) { if (!l) { if (cur.length) out.push(cur.join(" ")); cur = []; } else cur.push(l); });
    if (cur.length) out.push(cur.join(" "));
    return out.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  }
  function charCol(c) { return c && CK[c.ck] ? CK[c.ck].col : "var(--or)"; }
  function corteName(c) { return CK[c.ck] ? CK[c.ck].n : c.ck === "trono" ? "Al servizio del Trono" : c.corte || "Senza Corte"; }
  function oval(c, cls) {
    var ini = String(c.nome || "?").trim().charAt(0);
    return '<span class="um-oval' + (cls ? " " + cls : "") + (c.ritratto ? "" : " um-oval-0") + '" style="--c:' + charCol(c) + '">' +
      (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<b>" + esc(ini) + "</b>") + "</span>";
  }
  function abDesc(name, v) {
    var n = norm(name), lists = [];
    if (v) lists.push((v.firma || []).concat(v.ab));
    VOC.forEach(function (x) { if (x !== v) lists.push((x.firma || []).concat(x.ab)); });
    for (var i = 0; i < lists.length; i++) for (var j = 0; j < lists[i].length; j++) {
      var a = norm(lists[i][j][0]);
      if (a === n || (n.length > 4 && (a.indexOf(n) === 0 || n.indexOf(a) === 0))) return lists[i][j];
    }
    return null;
  }
  /* la scheda diventa una pagina del Libro d'Oro */
  function goldPage(c, approved, author) {
    var v = VK[c.vk], col = charCol(c);
    var chips = [["Popolo", c.popolo], ["Corte", corteName(c)], ["Vocazione", v ? v.n + (v.it ? " · " + v.it : "") : c.voc], ["Seguito", c.seguito], ["Età", c.eta]]
      .filter(function (x) { return x[1] && !/\//.test(x[1]); }).map(function (x) { return "<span><small>" + x[0] + "</small>" + esc(x[1]) + "</span>"; }).join("");
    var acts = ATTR.map(function (a) {
      return '<div class="um-attr"><h4>' + esc(a.n) + "<b>" + (c.attr[a.k] || 0) + '</b></h4><p class="um-attr-r">resiste a ' + esc(a.res) + "</p>" +
        a.acts.map(function (x) { return '<div class="um-act"><span title="' + esc(x[2]) + '">' + x[1] + "</span>" + dots(c.act[x[0]] || 0, 4) + "</div>"; }).join("") + "</div>";
    }).join("");
    var firma = v && v.firma ? v.firma.map(function (f) { return '<div class="um-ab um-ab-f"><b>' + esc(f[0]) + "</b><p>" + esc(f[1]) + "</p></div>"; }).join("") : "";
    var abil = c.ab.map(function (a) {
      var dsc = abDesc(a, v);
      if (dsc && v && v.firma && v.firma.some(function (f) { return f[0] === dsc[0]; })) return "";
      return '<div class="um-ab"><b>' + esc(dsc ? dsc[0] : a) + "</b>" + (dsc ? "<p>" + esc(dsc[1]) + "</p>" : "") + "</div>";
    }).join("");
    var sc = "";
    for (var i = 0; i < 4; i++) sc += '<span class="' + (c.sc[i] ? "on" : "") + '">' + esc(c.sc[i] || "") + "</span>";
    var texts = TEXTS.filter(function (t) { return c.text[t[0]] && c.text[t[0]].join("").trim(); });
    var tabs = texts.length ? '<section class="um-gp-tx"><nav>' + texts.map(function (t, i) { return '<button type="button" class="' + (i ? "" : "on") + '" data-tx="' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</nav>" +
      texts.map(function (t, i) { return '<div class="um-gp-tp' + (i ? "" : " on") + '" data-tx="' + t[0] + '">' + paras(c.text[t[0]]) + "</div>"; }).join("") + "</section>" : "";
    return '<article class="um-gp" style="--c:' + col + '">' +
      '<header class="um-gp-h">' + oval(c, "um-oval-xl") +
      '<div class="um-gp-t"><p class="um-k">' + (approved ? "Il Libro d'Oro" : "In attesa d'udienza") + " <i>✦</i> " + esc(corteName(c)) + "</p>" +
      "<h2>" + esc(c.nome) + "</h2>" + (c.titolo ? '<p class="um-gp-ti">' + esc(c.titolo) + "</p>" : "") +
      '<div class="um-chips">' + chips + "</div>" +
      (v ? '<p class="um-gp-v"><b>' + esc(v.n) + "</b> " + esc(v.g) + ' <span>Guadagna esperienza ' + esc(v.px) + ".</span></p>" : "") + "</div>" +
      (approved ? '<span class="um-wax" title="Approvata dallo staff">' + emblem() + "<small>sigillo</small></span>" : '<span class="um-wax um-wax-0" title="In attesa del sigillo">' + icon("quill") + "<small>in attesa</small></span>") + "</header>" +
      '<div class="um-gp-g"><section class="um-gp-a"><h3 class="um-gp-k">Le azioni</h3><div class="um-attrs">' + acts + "</div>" +
      '<dl class="um-gp-dl">' + [["Indulgenza", c.vizio], ["Amato", c.amato], ["Corone", c.corone], ["Armatura speciale", v ? v.arm : ""]].filter(function (x) { return x[1]; }).map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl>" +
      '<h3 class="um-gp-k um-gp-k2">Scandali</h3><div class="um-sc">' + sc + "</div></section>" +
      '<section class="um-gp-s"><h3 class="um-gp-k">Abilità</h3>' + (firma + abil || '<p class="um-empty">Nessuna abilità indicata.</p>') +
      (c.poteri ? '<h3 class="um-gp-k">Poteri</h3><p class="um-gp-p">' + esc(c.poteri) + "</p>" : "") + "</section></div>" + tabs +
      '<footer class="um-gp-f">' + [["Prestavolto", c.volto], ["Giocatore", c.giocatore], ["Scritta da", author]].filter(function (x) { return x[1]; }).map(function (x) { return "<span><small>" + x[0] + "</small>" + esc(x[1]) + "</span>"; }).join("") + "</footer></article>";
  }
  function bindTabs(root) {
    root.addEventListener("click", function (e) {
      var b = e.target.closest(".um-gp-tx nav button");
      if (!b) return;
      var box = b.closest(".um-gp-tx"), k = b.getAttribute("data-tx");
      $$("nav button", box).forEach(function (x) { x.classList.toggle("on", x === b); });
      $$(".um-gp-tp", box).forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-tx") === k); });
    });
  }
