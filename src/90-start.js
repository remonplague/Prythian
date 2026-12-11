
  /* ======================================================================
     AVVIO
     ====================================================================== */
  function footer() {
    var f = $(".footer");
    var credit = el("div", "um-foot", emblem() + '<p><b>Prythian</b> · Valcorona, la città tra le montagne</p>' +
      '<p class="um-foot-s">Gioco amatoriale ispirato ad <i>A Court of Thorns and Roses</i> di Sarah J. Maas. Sistema adattato da <i>Court of Blades</i> (A Couple of Drakes), Forged in the Dark. ' +
      'Foto da Unsplash e Pinterest. Codice di Skylark.</p><button type="button" class="um-theme"></button>');
    if (f) f.parentNode.insertBefore(credit, f); else d.body.appendChild(credit);
  }
  function start() {
    if (!d.body || H.classList.contains("um-locked")) return;
    H.classList.add("um-on");
    try { frame(); } catch (e) { if (W.console) console.warn("Prythian: cornice", e); }
    try { footer(); } catch (e) {}
    $$(".big_list > li[id^=f]").forEach(function (li) { var s = secOf(li.id.slice(1)); if (s && s.col) li.style.setProperty("--c", s.col); });
    var run = [homePage, forumPage, topicPage];
    if (/[?&]act=Post/i.test(location.search) && isGame(param("f"))) run.push(function () { ventaglio(null); });
    run.forEach(function (fn) { try { fn(); } catch (e) { if (W.console) console.warn("Prythian", e); } });
    theme();
    if (/^#cerimoniale/.test(location.hash) && param("f") !== S.cerimoniale) openBook(location.hash.replace(/^#cerimoniale-?/, ""));
    H.classList.add("um-ready");
  }
  UM.registry = registry;
  UM.sheet = sheet;
  UM.openBook = openBook;
  UM.refresh = function () { store.wipe("s2:"); store.del("reg2"); location.reload(); };
  ready(start);
})();
