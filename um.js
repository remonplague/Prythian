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
  /* ======================================================================
     IL MONDO: le Corti, le azioni, le vocazioni (testi originali, in italiano)
     ====================================================================== */
  var PIN = "https://i.pinimg.com/564x/";
  /* le immagini delle Corti: quelle del vecchio forum di prova (Pinterest), riusate */
  var IMG = {
    crepuscolo: PIN + "21/3f/82/213f827d7dd2f8f1745f50ff1ecc1a5a.jpg",
    notte: PIN + "ac/6f/a5/ac6fa562f77dd3f391fa2fb18b1d8635.jpg",
    giorno: PIN + "0c/65/ea/0c65ea4c3fda7abed6b1e60e59b07104.jpg",
    alba: PIN + "c2/d0/9f/c2d09fb7a86365f454bba8fc9998d97c.jpg",
    montagna: PIN + "dc/91/0f/dc910fbb0f1f8f776ae3b2ff099a5644.jpg",
    primavera: PIN + "7b/a5/5d/7ba55d6a6558e9b6a906bf7e7a4e08a7.jpg",
    estate: PIN + "bf/4b/bb/bf4bbb04223b6b68a5244a56f6f67770.jpg",
    autunno: PIN + "8a/b1/19/8ab11993f58f32e3d84113e8cdb660f2.jpg",
    inverno: PIN + "2c/28/74/2c28749a89b3e3dcc2a6efdfe1147a34.jpg"
  };
  /* Valcorona, la città tra le montagne: foto Unsplash (licenza Unsplash) */
  function ufoto(id, w) { return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + (w || 900) + "&q=70"; }
  var CITY = {
    valle: ufoto("1641053433241-9b5426db84db", 2000), reggia: ufoto("1546617605-31567bc8c7d3", 1200),
    alta: ufoto("1702049723113-e384e7054ff9", 1200), bassa: ufoto("1729834998191-06806c5def31", 900), lago: ufoto("1734941932467-825ef7cc4096", 900),
    vetta: ufoto("1506905925346-21bda4d32df4", 2000), angelo: ufoto("1711962889474-a6e4f36e398d", 1000)
  };

  var CORTI = [
    { k: "primavera", n: "Corte della Primavera", b: "Primavera", tipo: "stagione", col: "#e4a3b1", forza: "Favore", ft: "feste, alleanze, il cuore della gente",
      sig: "Alta Signora Briallen, la Giardiniera", motto: "Tutto ciò che è sepolto rifiorisce.",
      terra: "Colline in fiore e boschi dove è sempre aprile. Confina con le Terre Mortali: per secoli è stata la Corte più vicina agli umani, e la più ferita dalla guerra.",
      magia: "Far crescere ciò che vive, guarire le piante e le bestie, prendere la forma di un animale.",
      ala: "Il Palazzo del Roseto, sulla terrazza più soleggiata della Città Alta: le sue serre fioriscono anche a gennaio.",
      vuole: "Ultima nella Precedenza dopo le nozze mancate di tre Stagioni fa, vuole tornare al centro della sala. A qualunque prezzo." },
    { k: "estate", n: "Corte dell'Estate", b: "Estate", tipo: "stagione", col: "#63c3bd", forza: "Ricchezza", ft: "porti, perle, commerci, la flotta",
      sig: "Alto Signore Mareth, il Principe delle Maree", motto: "Ogni marea torna a riva.",
      terra: "Isole bianche, città sul mare, scogliere calde. Adriata, la capitale, ha più navi che strade.",
      magia: "L'acqua e le maree, il calore del sole sul mare, il respiro sott'acqua.",
      ala: "Il Palazzo delle Fontane, sul Lungofiume, con il Banco delle Maree: metà delle Corti gli devono dei soldi.",
      vuole: "Farsi restituire i prestiti, uno alla volta, nel momento peggiore per chi li ha presi." },
    { k: "autunno", n: "Corte dell'Autunno", b: "Autunno", tipo: "stagione", col: "#d8743f", forza: "Armi", ft: "cacciatori, guerrieri, duellanti",
      sig: "Alto Signore Corvan, il Cacciatore Rosso", motto: "La preda migliore è quella che crede di cacciare.",
      terra: "Foreste rosse e oro, castelli di pietra scura, cacce che durano giorni. Corvan ha sette figli e nessuno si fida degli altri sei.",
      magia: "Il fuoco, la caccia, il fiuto di una bestia.",
      ala: "La Fucina, ai piedi della Reggia: armerie, canili e la sala d'armi dove si preparano i duelli d'onore.",
      vuole: "Un posto nel consiglio della Guardia d'Ossidiana. E il nome di chi ha ucciso il suo quinto figlio in duello." },
    { k: "inverno", n: "Corte dell'Inverno", b: "Inverno", tipo: "stagione", col: "#a7cbe0", forza: "Scorte", ft: "ghiaccio, grano, la pazienza di chi resiste",
      sig: "Alta Signora Ilsabet, la Paziente", motto: "L'inverno aspetta sempre.",
      terra: "Neve, pinete senza fine, cervi bianchi, fiumi gelati che cantano. Si vive a lungo, e si dimentica poco.",
      magia: "Il gelo, la neve, il silenzio che ferma il cuore.",
      ala: "Le Dispense di Ghiaccio, scavate nella roccia sopra il fiume: dentro c'è il grano di mezza Valcorona. Se l'Inverno se ne va, la città ha fame.",
      vuole: "Un'alleanza di sangue con la Notte. La Signora sa aspettare, ma non per sempre." },
    { k: "alba", n: "Corte dell'Alba", b: "Alba", tipo: "sole", col: "#efb08c", forza: "Ingegno", ft: "guaritori, inventori, orologiai",
      sig: "Alto Signore Orren, l'Orologiaio", motto: "Nulla è rotto per sempre.",
      terra: "Scogliere a oriente, città di vetro e ottone che prendono la prima luce. I suoi guaritori sono i migliori di Prythian.",
      magia: "La guarigione, la luce rosa del mattino, le cose che ricominciano.",
      ala: "Gli Ingranaggi: le funicolari che salgono alla Reggia, i lampioni della città e il grande Orologio delle Ore sono opera loro.",
      vuole: "Il segreto di una macchina dei Daglan murata nelle viscere della Montagna." },
    { k: "giorno", n: "Corte del Giorno", b: "Giorno", tipo: "sole", col: "#e9c868", forza: "Sapere", ft: "biblioteche, archivi, verità",
      sig: "Alta Signora Aurenne, la Lettrice", motto: "Nessun segreto sopravvive al mezzogiorno.",
      terra: "Città bianche sotto un sole a picco, biblioteche grandi come foreste, sapienti che non dormono mai.",
      magia: "La luce, il fuoco del sole, la verità: spezzare incanti, sentire le menzogne.",
      ala: "La Biblioteca del Sole, che custodisce anche i libri dei Daglan. Quasi tutti.",
      vuole: "La chiave della Biblioteca Sigillata, che il Trono tiene chiusa da quattro secoli." },
    { k: "crepuscolo", n: "Corte del Crepuscolo", b: "Crepuscolo", tipo: "sole", col: "#c97a6d", forza: "Passaggi", ft: "strade, soglie, messaggeri, porte segrete",
      sig: "Alto Signore Vesper, il Traghettatore", motto: "Tra il giorno e la notte c'è sempre una porta.",
      terra: "Canyon profondi e valli di nebbia color brace, fiumi che corrono nell'ombra. Nata con il Patto, è la più giovane delle Corti.",
      magia: "Le ombre lunghe, le soglie, le illusioni, il passare da un luogo all'altro in un battito.",
      ala: "La Torre delle Soglie: il Crepuscolo custodisce le porte di Valcorona e le scale che scendono nei Sottopassi.",
      vuole: "Essere trattato come un pari dalle sette Corti antiche. Prima con le buone." },
    { k: "notte", n: "Corte della Notte", b: "Notte", tipo: "sole", col: "#89a3dc", forza: "Segreti", ft: "spie, sussurri, sogni",
      sig: "Alta Signora Morvane, la Tessitrice di Sogni", motto: "Ascolta. La notte parla per prima.",
      terra: "Montagne sotto le stelle, una città di pietra scavata nella roccia e, dicono, una città di luce che nessuno straniero ha mai visto.",
      magia: "L'oscurità, i sogni, la mente: chi è nato qui a volte legge i pensieri.",
      ala: "Le Logge dei Sussurri, un palazzo di loggiati dove l'eco porta ogni parola a chi sa ascoltare.",
      vuole: "Restare prima nella Precedenza. È lì da undici Stagioni e non ha intenzione di scendere." }
  ];
  var CK = {};
  CORTI.forEach(function (c, i) { c.i = i; c.img = IMG[c.k]; CK[c.k] = c; });
  var CITTA = { k: "citta", n: "Valcorona", b: "Valcorona", col: "#d2ae72", img: CITY.valle };

  /* le ore di Valcorona: le battono le campane della Reggia, per le Corti del sole */
  var ORE = [
    { k: "alba", da: 5, a: 10, n: "l'ora dell'Alba", luce: "rosa" },
    { k: "giorno", da: 10, a: 17, n: "l'ora del Giorno", luce: "oro" },
    { k: "crepuscolo", da: 17, a: 21, n: "l'ora del Crepuscolo", luce: "ambra" },
    { k: "notte", da: 21, a: 29, n: "l'ora della Notte", luce: "argento" }
  ];
  function oraDi(d) {
    var h = d.getHours(); if (h < 5) h += 24;
    for (var i = 0; i < ORE.length; i++) if (h >= ORE[i].da && h < ORE[i].a) return ORE[i];
    return ORE[3];
  }
  /* la Stagione: la Corte ospite e' quella della stagione vera */
  function stagioneDi(d) {
    var m = d.getMonth();
    return CK[m === 11 || m < 2 ? "inverno" : m < 5 ? "primavera" : m < 8 ? "estate" : "autunno"];
  }
  /* l'anno del gioco: 2026 = anno 487 del Patto */
  function annoDi(d) { return d.getFullYear() - 1539; }
  var FESTE = [
    [12, 21, "Il Solstizio d'Inverno", "inverno"], [3, 20, "Nynsar, la festa della semina", "primavera"], [4, 30, "Calanmai", "primavera"],
    [6, 21, "Il Solstizio d'Estate", "estate"], [9, 22, "Il Ballo del Raccolto", "autunno"], [10, 31, "La Notte dei Veli", "autunno"]
  ];
  function prossimaFesta(d) {
    var best = null;
    FESTE.forEach(function (f) {
      var x = new Date(d.getFullYear(), f[0] - 1, f[1], 21, 0, 0);
      if (x < d - 6 * 3600e3) x = new Date(d.getFullYear() + 1, f[0] - 1, f[1], 21, 0, 0);
      if (!best || x < best.d) best = { d: x, n: f[2], c: CK[f[3]] };
    });
    return best;
  }
  var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

  /* ---------- il sistema: dodici azioni in tre attributi (da Court of Blades) ---------- */
  var ATTR = [
    { k: "corpo", n: "Corpo", res: "il dolore, la fatica, la forza", acts: [
      ["duellare", "Duellare", "Combattere a viso aperto, con la lama o con gli artigli."],
      ["manovrare", "Manovrare", "Muoversi con grazia: ballare, schivare, arrampicarsi, cavalcare."],
      ["celarsi", "Celarsi", "Passare non visti, nascondersi, seguire senza farsi notare."],
      ["spezzare", "Spezzare", "La forza bruta: sfondare, abbattere, distruggere."]] },
    { k: "mente", n: "Mente", res: "gli inganni, la paura, la confusione", acts: [
      ["braccare", "Braccare", "Seguire una traccia, cacciare, colpire da lontano."],
      ["studiare", "Studiare", "Leggere, ricercare, analizzare, ricordare."],
      ["scrutare", "Scrutare", "Osservare un luogo o una persona, leggere una stanza."],
      ["ingegnare", "Ingegnare", "Serrature, veleni, congegni, falsi, rimedi."]] },
    { k: "spirito", n: "Spirito", res: "la magia, la seduzione, lo scandalo", acts: [
      ["incantare", "Incantare", "Usare la magia, sentire il potere, spezzare un incanto."],
      ["comandare", "Comandare", "Dare ordini, intimidire, imporsi."],
      ["frequentare", "Frequentare", "Avere conoscenze, muoversi nei salotti, ottenere favori."],
      ["persuadere", "Persuadere", "Convincere con il fascino, l'inganno o la ragione."]] }
  ];
  var ACT = {};
  ATTR.forEach(function (a) { a.acts.forEach(function (x) { ACT[x[0]] = { k: x[0], n: x[1], d: x[2], attr: a.k }; }); });
  var POS = { sicura: "Sicura", rischiosa: "Rischiosa", disperata: "Disperata" };
  var EFF = { scarso: "Scarso", normale: "Normale", grande: "Grande" };
  var SCANDALI = ["Chiacchierato", "Indebitato", "Compromesso", "Sfrontato", "Ossessionato", "Sospettato", "Disonorato", "Ricattato"];

  /* ---------- le vocazioni ---------- */
  var VOC = [
    { k: "lama", n: "La Lama", cob: "Bravo", g: "Spada giurata della sua Corte: duella, protegge, intimidisce con eleganza.",
      px: "quando affronti una sfida con la violenza o con la spavalderia", punti: [["duellare", 2], ["manovrare", 1]],
      arm: "per resistere a una conseguenza durante un duello", vizi: "il gioco, il vino, la gloria",
      ab: [["Prima stoccata", "Nel primo scambio di un duello o di uno scontro il tuo effetto sale di un grado."],
        ["Scudo vivente", "Quando prendi una conseguenza al posto di qualcuno, resisti con un dado in più."],
        ["Fama d'acciaio", "Chi conosce il tuo nome esita: +1 dado a Comandare quando minacci apertamente."],
        ["Passo di danza", "Puoi Manovrare invece di Duellare quando combatti in un luogo affollato o durante un ballo."],
        ["Sangue freddo", "Una volta per giocata ignori una ferita di livello 1 o 2 fino alla fine della scena."]] },
    { k: "falco", n: "Il Falco", cob: "Hawk", g: "Cacciatore di taglie e segugio: trova chi non vuole essere trovato.",
      px: "quando affronti una sfida con l'inseguimento o l'osservazione", punti: [["braccare", 2], ["scrutare", 1]],
      arm: "per resistere a una conseguenza durante una caccia", vizi: "la caccia, la solitudine, la fede",
      ab: [["Fiuto", "Quando cerchi una persona ottieni sempre una pista, anche con un 1-3."],
        ["Preda segnata", "Una volta per giocata dichiari una preda: contro di lei il tuo effetto sale di un grado."],
        ["Occhio lontano", "Con arco o balestra colpisci a distanze impossibili senza perdere effetto."],
        ["Non mi sfuggi", "Paghi 2 Tensione e arrivi per primo dove la tua preda sta andando."],
        ["Calma del predatore", "+1 dado per resistere alla paura e alle magie della mente."]] },
    { k: "occhio", n: "L'Occhio", cob: "Eye", g: "Spia e infiltrato: guanti, maschera e dieci nomi diversi.",
      px: "quando affronti una sfida con la furtività o con la percezione", punti: [["celarsi", 2], ["ingegnare", 1]],
      arm: "contro chi cerca di scoprirti o di sorvegliarti", vizi: "il lusso, i segreti, l'amore",
      ab: [["Un volto tra tanti", "A un ballo o a una festa nessuno ti nota finché non agisci."],
        ["Serrature e sigilli", "+1 dado a Ingegnare per aprire, falsificare o richiudere senza lasciare tracce."],
        ["Orecchio al muro", "Quando Scruti una stanza, fai una domanda in più su ciò che vi succede."],
        ["Dieci nomi", "Hai sempre un'identità falsa pronta, con lettere e documenti credibili."],
        ["Sparire", "Paghi 2 Tensione ed esci da una scena senza che nessuno ti veda andare."]] },
    { k: "randagio", n: "Il Randagio", cob: "Couth", g: "Salito dalle cucine, dal porto o dalla strada: fortuna, caos e amici ovunque.",
      px: "quando affronti una sfida con la fuga o con lo scompiglio", punti: [["manovrare", 1], ["frequentare", 1], ["spezzare", 1]],
      arm: "per resistere a una conseguenza mentre scappi", vizi: "il gioco, la compagnia, il furto",
      ab: [["Fortuna sfacciata", "Una volta per giocata ritiri tutti i dadi di un tiro."],
        ["Gente di sotto", "+1 dado a Frequentare tra servitù, fate minori e popolo della Città Bassa."],
        ["Scompiglio", "Quando crei il caos (una rissa, un incendio, un brindisi sbagliato) il tuo Seguito ha +1 dado nell'azione successiva."],
        ["Svelto di mano", "Rubi, scambi e fai sparire piccoli oggetti senza tirare, se nessuno ti sta guardando."],
        ["Cadere in piedi", "Le conseguenze di una caduta o di una fuga scendono di un livello."]] },
    { k: "dono", n: "Il Dono", cob: "Knack", g: "Mago di corte: la magia della sua Corte scorre forte in lui, e la studia.",
      px: "quando affronti una sfida con il sapere o con il potere arcano", punti: [["incantare", 2], ["studiare", 1]],
      arm: "contro la magia e le sue conseguenze", vizi: "lo studio, l'orgoglio, il vino fatato",
      ab: [["Il dono della Corte", "La magia della tua Corte è forte in te: quando la usi, il tuo effetto sale di un grado."],
        ["Rito", "Con tempo e ingredienti compi un rito (un orologio) che altri non saprebbero fare."],
        ["Leggere la magia", "Riconosci a colpo d'occhio incanti, glamour e patti magici."],
        ["Sciogliere", "+1 dado a Incantare per spezzare un incantesimo, un glamour o un patto."],
        ["Il prezzo", "Puoi spingere la magia oltre il limite: +2 gradi di effetto, ma prendi una ferita di livello 1."]] },
    { k: "chiave", n: "La Chiave", cob: "Key", g: "Mente politica: apre porte, combina matrimoni, rovina carriere con un sorriso.",
      px: "quando affronti una sfida con la parola o con l'intrigo", punti: [["persuadere", 2], ["frequentare", 1]],
      arm: "per resistere a uno scandalo", vizi: "il lusso, il potere, l'amore",
      ab: [["Il carnet", "Una volta per giocata dichiari che un personaggio dello staff presente ti deve un favore."],
        ["Lingua d'argento", "+1 dado a Persuadere quando parli in pubblico o davanti al Trono."],
        ["Il piano", "Quando prepari un incarico il tuo Seguito parte da una posizione migliore."],
        ["Rovinare un nome", "Con una voce ben messa (un orologio da 4) affibbi uno Scandalo a un personaggio dello staff."],
        ["Calma di corte", "Puoi prendere su di te la Tensione di un compagno, punto per punto."]] },
    { k: "highmade", n: "High-Made", it: "Plasmata dagli Otto", cob: "Kiss", adv: true, g: "Umana resa fata dal Dono degli Otto: porta una scintilla di ogni Corte, e un debito con tutte.",
      px: "quando affronti una sfida con il potere fae o con il controllo di te", punti: [["incantare", 1], ["persuadere", 1]],
      arm: "contro la magia fae", vizi: "il ricordo di casa, il lusso, la solitudine",
      firma: [["Le otto scintille", "Hai una scintilla di ogni Corte. Due sono già sveglie: le scegli tu. Con una scintilla sveglia usi la magia di quella Corte con un normale tiro di Incantare. Con una dormiente puoi provarci solo in posizione disperata, pagando 2 Tensione: se fai 6, la scintilla si sveglia per sempre."],
        ["Il debito degli Otto", "Ogni Alto Signore tiene un filo su di te. Una volta per Stagione lo staff può chiederti un favore a nome di una Corte: se rifiuti, prendi uno Scandalo."]],
      ab: [["Ricordo mortale", "Ricordi cosa vuol dire essere umani: +1 dado con gli umani, e i piccoli glamour non ti ingannano."],
        ["Imparare in fretta", "Se vedi usare la magia di una Corte, puoi copiarne un effetto semplice in posizione rischiosa anche se la scintilla dorme."],
        ["Ospite di ogni Ala", "In ogni Ala di Valcorona sei ospite d'onore: puoi entrare dove gli altri aspettano fuori."],
        ["Controllo", "+1 dado per resistere a chi vuole leggerti, comandarti o possederti."],
        ["Tutto insieme", "Una volta per giocata usi due scintille nella stessa azione: il tuo effetto sale di un grado."]] },
    { k: "cauldronmade", n: "Cauldron-Made", it: "Nata dal Calderone", cob: "Curse", adv: true, g: "Umana gettata nel Calderone di Hybern: ne è uscita fata, e qualcos'altro. Il Calderone la sente ancora.",
      px: "quando affronti una sfida con freddo disprezzo o con una resistenza che non è di questo mondo", punti: [["spezzare", 1], ["incantare", 1]],
      arm: "contro le ferite: il tuo corpo non è più del tutto di carne", vizi: "la rabbia, il silenzio, la vendetta",
      firma: [["Ciò che hai preso", "Il Calderone ti ha dato un potere. Scegline uno: Morte (una forza d'argento che distrugge e presagisce la fine), Visione (frammenti di ciò che sarà), Fattura (gli oggetti che crei prendono vita e potere), Fame (bevi la magia di chi tocchi)."],
        ["Il richiamo", "Il Calderone ti chiama. Ogni volta che usi il tuo potere al massimo, segna uno spicchio del suo orologio da 8. Quando è pieno, il Calderone ti trova: una scena in cui perdi il controllo, o in cui Hybern sente dove sei. Poi l'orologio riparte."]],
      ab: [["Rancore", "Dai un nome a chi ti ha gettato nel Calderone: +1 dado contro di lui e contro chi lo serve."],
        ["Ciò che il Calderone sa", "Una volta per giocata conosci un fatto antico: una lingua morta, un nome vero, un patto dimenticato."],
        ["Arma antica", "Hai un'arma o un oggetto Fatto che nessun fabbro sa forgiare: +1 grado di effetto quando lo usi."],
        ["Gelo nel sangue", "+1 dado per resistere alla paura, alla seduzione e agli ordini."],
        ["L'eco", "Senti gli altri Nati dal Calderone e le reliquie dei Daglan quando sono vicini."]] }
  ];
  var VK = {};
  VOC.forEach(function (v) { VK[v.k] = v; });

  /* ---------- il modello di scheda ---------- */
  var MODELLO = [
    "Nome: ",
    "Titolo: ",
    "Età: ",
    "Popolo: Alto Fae / Fae minore / Illiriano / Mezzosangue / Umano / High-Made / Cauldron-Made",
    "Corte: Primavera / Estate / Autunno / Inverno / Alba / Giorno / Crepuscolo / Notte / Il Trono / Nessuna",
    "Vocazione: La Lama / Il Falco / L'Occhio / Il Randagio / Il Dono / La Chiave / High-Made / Cauldron-Made",
    "Seguito: ",
    "Prestavolto: ",
    "Ritratto: https://",
    "Giocatore: ",
    "",
    "Duellare: 0", "Manovrare: 0", "Celarsi: 0", "Spezzare: 0",
    "Braccare: 0", "Studiare: 0", "Scrutare: 0", "Ingegnare: 0",
    "Incantare: 0", "Comandare: 0", "Frequentare: 0", "Persuadere: 0",
    "",
    "Abilità: prima abilità | seconda abilità",
    "Poteri: (High-Made: le due scintille sveglie; Cauldron-Made: ciò che hai preso; gli altri: la magia del personaggio)",
    "Indulgenza: ",
    "Amato: ",
    "Scandali: nessuno",
    "Corone: 2",
    "",
    "Aspetto:",
    "Com'è, come si veste, che cosa si nota per primo.",
    "",
    "Carattere:",
    "Pregi, difetti, paure, desideri.",
    "",
    "Storia:",
    "Da dove viene, perché è a Valcorona, che cosa vuole.",
    "",
    "Legami:",
    "Persone importanti, alleati, nemici."
  ].join("\n");

  /* ======================================================================
     CONFIGURAZIONE: sezioni, foto, icone
     ====================================================================== */
  /* i numeri delle sezioni del forum (ForumFree): {"bacheca": "65110607", "cerimoniale": "65110606", "anticamera": "65112840", "alleanze": "65112841", "attesa": "65110683", "libro": "65112837", "ritratti": "65112838", "legami": "65112839", "seguiti": "65112842", "trono": "65110608", "gallerie": "65110684", "sottopassi": "65112836", "primavera": "65123780", "estate": "65123781", "autunno": "65123782", "inverno": "65123783", "alba": "65123784", "giorno": "65123785", "crepuscolo": "65123786", "notte": "65123787", "mortali": "65123788", "nessuno": "65123789", "hybern": "65123790", "tempi": "65123791", "salotto": "65123792", "archivio": "65123793"} li scrive build.py */
  var S = {"bacheca": "65110607", "cerimoniale": "65110606", "anticamera": "65112840", "alleanze": "65112841", "attesa": "65110683", "libro": "65112837", "ritratti": "65112838", "legami": "65112839", "seguiti": "65112842", "trono": "65110608", "gallerie": "65110684", "sottopassi": "65112836", "primavera": "65123780", "estate": "65123781", "autunno": "65123782", "inverno": "65123783", "alba": "65123784", "giorno": "65123785", "crepuscolo": "65123786", "notte": "65123787", "mortali": "65123788", "nessuno": "65123789", "hybern": "65123790", "tempi": "65123791", "salotto": "65123792", "archivio": "65123793"};
  var FORUM_CID = "1088608";

  /* foto: Unsplash (licenza Unsplash), in bianco e nero e tinte dal CSS */
  function unsplash(id, w) { return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + (w || 900) + "&q=70"; }
  var PH = {
    trono: CITY.reggia, gallerie: CITY.alta, sottopassi: CITY.bassa, sala: unsplash("1790501028651-b62b529c4e1d"),
    mortali: unsplash("1671172260943-6e746f0111b3"), nessuno: unsplash("1509010008-a77006ce0b63"), hybern: unsplash("1509711575058-3967b95ff004"),
    bacheca: unsplash("1642069526127-75907e007187", 600), cerimoniale: unsplash("1419640303358-44f0d27f48e7", 600), anticamera: unsplash("1706372053737-aba2f9488b41", 600),
    alleanze: unsplash("1774891937497-96df6a794bd9", 600), attesa: unsplash("1590966237968-8ef11924362d", 600), libro: unsplash("1472173148041-00294f0814a2", 600),
    ritratti: unsplash("1764323088008-2abaf128140e", 600), legami: unsplash("1777936235876-63747f6ca84d", 600), seguiti: unsplash("1778088167724-16513f05e02e", 600),
    tempi: unsplash("1708175048317-0a13f95bc1f0", 600), salotto: unsplash("1740644544854-fab320fef7df", 600), archivio: unsplash("1535905496755-26ae35d0ae54", 600)
  };

  /* ogni sezione: chiave, nome, riga breve, icona */
  var SEC = {}, BYID = {};
  [
    ["bacheca", "Bacheca", "Decreti del Trono, eventi, assenze.", "bell"],
    ["cerimoniale", "Il Cerimoniale", "Il manuale: il mondo, le regole, il sistema.", "book"],
    ["anticamera", "L'Anticamera", "Presentati, chiedi, domanda udienza allo staff.", "candle"],
    ["alleanze", "Alleanze", "Forum amici, partner e banner.", "seal"],
    ["attesa", "In attesa d'udienza", "Le schede da approvare.", "quill"],
    ["libro", "Il Libro d'Oro", "Le schede approvate, con il sigillo.", "crown"],
    ["ritratti", "I Ritratti", "I prestavolti prenotati.", "mask"],
    ["legami", "Legami e cuori", "Relazioni, ricerche, cercasi.", "heart"],
    ["seguiti", "I Seguiti", "Le compagnie al servizio delle Corti, e i loro incarichi.", "users"],
    ["trono", "La Reggia", "La corte dell'Alto Trono: la Sala del Trono, la Galleria degli Specchi, i Giardini di Pietra.", "crown"],
    ["gallerie", "La Città Alta", "Le Otto Ali delle Corti, i salotti, il Teatro, il Mercato dei Fiori, le terrazze sulla valle.", "mirror"],
    ["sottopassi", "La Città Bassa", "Il fiume, i mercati, le locande, la Porta Mortale. E sotto, i Sottopassi.", "key"],
    ["primavera", "Corte della Primavera", "Colline in fiore e una corte che vuole tornare a contare.", "star"],
    ["estate", "Corte dell'Estate", "Adriata, le isole bianche e il Banco delle Maree.", "star"],
    ["autunno", "Corte dell'Autunno", "Foreste rosse, cacce lunghe, sette figli e un trono.", "star"],
    ["inverno", "Corte dell'Inverno", "Neve, silenzio e la pazienza di chi resiste.", "star"],
    ["alba", "Corte dell'Alba", "Scogliere d'oriente, guaritori e orologiai.", "star"],
    ["giorno", "Corte del Giorno", "Città bianche, biblioteche e verità a mezzogiorno.", "star"],
    ["crepuscolo", "Corte del Crepuscolo", "Canyon di nebbia color brace e porte tra i luoghi.", "star"],
    ["notte", "Corte della Notte", "Montagne di stelle, città di pietra e sogni.", "star"],
    ["mortali", "Le Terre Mortali", "Villaggi, città e strade del sud, dove la magia arriva come un'eco lontana.", "candle"],
    ["nessuno", "Terre di nessuno", "Rovine, isole, santuari: luoghi che non appartengono a nessuna Corte.", "key"],
    ["hybern", "Hybern e il mare", "L'isola dei Daglan, il Calderone, il mare dei Patti.", "eye"],
    ["tempi", "Altri tempi", "Flashback, ricordi e universi alternativi.", "clock"],
    ["salotto", "Il Salotto", "Fuori dal personaggio: chiacchiere, giochi, contest.", "mask"],
    ["archivio", "Archivio", "Le giocate concluse.", "book"]
  ].forEach(function (r) {
    var c = CK[r[0]];
    SEC[r[0]] = { k: r[0], id: S[r[0]] || "", n: r[1], s: r[2], ic: r[3], img: c ? c.img : PH[r[0]], col: c ? c.col : "", corte: c || null };
    if (S[r[0]]) BYID[S[r[0]]] = SEC[r[0]];
  });
  var CATS = [
    { k: "vestibolo", n: "Il Vestibolo", sub: "per chi arriva", ids: ["bacheca", "cerimoniale", "anticamera", "alleanze"] },
    { k: "libro", n: "Il Libro d'Oro", sub: "chi è presentato a corte", ids: ["attesa", "libro", "ritratti", "legami", "seguiti"] },
    { k: "citta", n: "Valcorona", sub: "la città tra le montagne", ids: ["trono", "gallerie", "sottopassi"] },
    { k: "corti", n: "Le Otto Corti", sub: "quattro stagioni, quattro ore", ids: ["primavera", "estate", "autunno", "inverno", "alba", "giorno", "crepuscolo", "notte"] },
    { k: "oltre", n: "Oltre Prythian", sub: "dove il Patto arriva a fatica", ids: ["mortali", "nessuno", "hybern"] },
    { k: "fuori", n: "Fuori dalla corte", sub: "dietro le quinte", ids: ["tempi", "salotto", "archivio"] }
  ];
  var CATOF = {};
  CATS.forEach(function (c) { c.ids.forEach(function (k) { CATOF[k] = c; }); });
  var GAMEK = { trono: 1, gallerie: 1, sottopassi: 1, mortali: 1, nessuno: 1, hybern: 1, tempi: 1 };
  CORTI.forEach(function (c) { GAMEK[c.k] = 1; });
  function secOf(id) { return BYID[id] || null; }
  function isGame(id) { var s = BYID[id]; return !!(s && GAMEK[s.k]); }
  function fHref(k) { return SEC[k] && SEC[k].id ? "/?f=" + SEC[k].id : "#"; }

  /* ---------- icone (disegnate per Prythian) ---------- */
  function star8(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 16; i++) { var a = Math.PI / 8 * i - Math.PI / 2, rr = i % 2 ? r : R; p.push((cx + rr * Math.cos(a)).toFixed(2) + "," + (cy + rr * Math.sin(a)).toFixed(2)); }
    return '<polygon points="' + p.join(" ") + '"/>';
  }
  var IC = {
    fan: '<path d="M12 20 3.6 12.6M12 20 6.2 8.4M12 20V5.4M12 20l5.8-11.6M12 20l8.4-7.4M3.6 12.6C4.2 7.6 7.6 5.5 12 5.4c4.4.1 7.8 2.2 8.4 7.2"/><circle cx="12" cy="20" r="1.2"/>',
    home: '<path d="M2.5 20 9 8.5l3.6 6 2.9-4.3L21.5 20Z"/><path d="M9 4.6v1.6M8.2 5.4h1.6"/>',
    book: '<path d="M3.5 5.5c3-1.6 5.8-1.6 8.5.4 2.7-2 5.5-2 8.5-.4v13c-3-1.4-5.8-1.4-8.5.5-2.7-1.9-5.5-1.9-8.5-.5ZM12 5.9v13.5"/>',
    seal: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><path d="M12 9.3v5.4M9.3 12h5.4"/>',
    mask: '<path d="M2.8 9.2c0-2.2 1.6-3 3.6-3 2.4 0 3.8 1 5.6 2.4 1.8-1.4 3.2-2.4 5.6-2.4 2 0 3.6.8 3.6 3 0 4.4-2.4 6.4-5 6.4-2.2 0-3.4-1.6-4.2-3.4-.8 1.8-2 3.4-4.2 3.4-2.6 0-5-2-5-6.4Z"/><circle cx="7.6" cy="10.6" r="1.4"/><circle cx="16.4" cy="10.6" r="1.4"/>',
    quill: '<path d="M20 3.5C11 5 7 9.5 5.5 17L4 20.5"/><path d="M20 3.5c-1 5.4-4.2 9.4-12.6 10.4M8.6 11.6l3.4.2"/>',
    crown: '<path d="M3.5 17.5 5 8l4.5 4.8L12 5.5l2.5 7.3L19 8l1.5 9.5Z"/><path d="M3.5 20.5h17"/>',
    candle: '<path d="M9.5 10h5v11h-5Z"/><path d="M12 2.8c1.6 1.6 2 3.6 0 5.4-2-1.8-1.6-3.8 0-5.4Z"/>',
    key: '<circle cx="8" cy="8" r="4.2"/><path d="m11 11 9.5 9.5M17.4 17.4l2-2M14.8 14.8l2-2"/>',
    eye: '<path d="M2 12c2.6-4.4 6-6.6 10-6.6S19.4 7.6 22 12c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    heart: '<path d="M12 20.2C5 15.2 3 12 3 8.8 3 6.4 4.8 4.8 7 4.8c2 0 3.6 1.2 5 3.2 1.4-2 3-3.2 5-3.2 2.2 0 4 1.6 4 4 0 3.2-2 6.4-9 11.4Z"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c.4-3.4 2.6-5.2 6-5.2s5.6 1.8 6 5.2"/><circle cx="17" cy="9" r="2.4"/><path d="M15.8 14.4c2.8.2 4.6 1.8 5.2 4.6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>',
    bell: '<path d="M6 16.5V11c0-3.6 2.4-6 6-6s6 2.4 6 6v5.5l1.8 1.8H4.2Z"/><path d="M10 20.5c.8 1 3.2 1 4 0"/>',
    mirror: '<path d="M6 21V9a6 6 0 0 1 12 0v12Z"/><path d="M9.5 9.5 13 6M9.5 13l5-5"/>',
    sword: '<path d="M5 19 18.5 5.5M15 4h5v5M3.5 16.5l4 4M3 21l2-2"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.3"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
    moon2: '<path d="M19 15.5A8 8 0 0 1 8.5 5a8 8 0 1 0 10.5 10.5Z"/>',
    cloud: '<path d="M7 18.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.4A3.3 3.3 0 0 0 7 18.5Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    snow: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
    bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z"/>',
    rain: '<path d="M7 15.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.4A3.3 3.3 0 0 0 7 15.5ZM9 18l-1 3M13 18l-1 3M17 18l-1 3"/>',
    fog: '<path d="M4 9h16M2.5 13h19M5 17h14"/>',
    wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8"/>',
    star: star8(12, 12, 9.5, 3.8),
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    moon: '<path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 6 6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    left: '<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.1"/><circle cx="15" cy="15" r="1.1"/><circle cx="12" cy="12" r="1.1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V4.5H4.5V16H8"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="1"/><path d="m3.6 6.4 8.4 6.6 8.4-6.6"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4Z"/><path d="M8 9.5h8M8 12.5h5"/>',
    feather: '<path d="M20 4c-6 0-11 5-12 12l-3 4M8 16c4 0 8-2 10-6"/>'
  };
  function icon(k, cls) { return '<svg class="um-i' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || "") + "</svg>"; }
  /* l'emblema: la stella delle otto Corti sopra Valcorona, la città tra due montagne */
  function emblem(cls) {
    return '<svg class="um-emb' + (cls ? " " + cls : "") + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<g class="um-emb-s">' + star8(50, 22, 14, 4.6) + "</g>" +
      '<path class="um-emb-l" d="M4 90 28 50 44 74M96 90 72 50 56 74M40 90V78h5v-5h4v-6h2v6h4v5h5v12M4 90h92"/>' +
      '<circle class="um-emb-d" cx="50" cy="22" r="1.9"/></svg>';
  }
  /* il lampadario: bracci, candele e gocce di cristallo */
  function chandelier() {
    var s = '<svg class="um-lamp" viewBox="0 0 480 250" aria-hidden="true"><defs><radialGradient id="umFl"><stop offset="0" stop-color="#fff8e6"/><stop offset=".45" stop-color="var(--ora)"/><stop offset="1" stop-color="var(--ora)" stop-opacity="0"/></radialGradient></defs>';
    s += '<path class="um-lamp-c" d="M240 0v58"/>';
    s += '<path class="um-lamp-b" d="M226 58h28l-6 18h-16Z M222 76h36q6 26-18 40-24-14-18-40Z M232 116h16l-3 20h-10Z"/>';
    var arms = [[1, 150, 128, 66], [1, 95, 118, 40], [1, 205, 140, 86]];
    var cand = [];
    arms.forEach(function (a, i) {
      [-1, 1].forEach(function (sg) {
        var x = 240 + sg * a[1], y = a[2];
        s += '<path class="um-lamp-a" d="M240 ' + (96 + i * 8) + " Q" + (240 + sg * a[1] * 0.45) + " " + (y + 52) + " " + x + " " + (y + 14) + '"/>';
        s += '<path class="um-lamp-a" d="M' + (x - 9) + " " + (y + 14) + "h18l-3 6h-12Z" + '"/>';
        cand.push([x, y]);
        for (var k = 1; k <= 3; k++) {
          var cx = 240 + sg * a[1] * (k / 3.4), cy = 104 + i * 8 + (y + 30 - 104) * (k / 3.4) + 18;
          s += '<path class="um-lamp-g" d="M' + cx.toFixed(1) + " " + (cy - 6).toFixed(1) + "v" + (6 + k * 3) + '"/><path class="um-lamp-k" d="M' + cx.toFixed(1) + " " + (cy + k * 3).toFixed(1) + "l3 6-3 7-3-7Z" + '"/>';
        }
      });
    });
    cand.push([240, 40]);
    cand.forEach(function (c, i) {
      s += '<rect class="um-lamp-v" x="' + (c[0] - 3) + '" y="' + (c[1] - 6) + '" width="6" height="20"/>' +
        '<g class="um-fl" style="--d:' + (i * 0.37).toFixed(2) + 's"><circle cx="' + c[0] + '" cy="' + (c[1] - 12) + '" r="22" fill="url(#umFl)" opacity=".55"/>' +
        '<path d="M' + c[0] + " " + (c[1] - 22) + "c4 5 4 9 0 11-4-2-4-6 0-11Z" + '" fill="#fff3d0"/></g>';
    });
    for (var j = -3; j <= 3; j++) s += '<path class="um-lamp-g" d="M' + (240 + j * 7) + ' 136v' + (14 + (3 - Math.abs(j)) * 7) + '"/><path class="um-lamp-k" d="M' + (240 + j * 7) + " " + (150 + (3 - Math.abs(j)) * 7) + 'l3 6-3 8-3-8Z"/>';
    return s + "</svg>";
  }

  /* ======================================================================
     LA CORNICE: barra, Carnet, ricerca, tema, ora di Valcorona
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
    var u = me(), now = new Date(), host = stagioneDi(now);
    var logo = el("a", "um-logo", "<b>Prythian</b>");
    logo.href = "/";
    logo.title = "La prima pagina";
    var find = el("button", "um-find", "<span>Ricerca</span><kbd>Ctrl K</kbd>");
    find.type = "button";
    find.setAttribute("data-um-find", "");
    find.title = "Cerca una sala, un personaggio, un capitolo";
    var mw = $(".menuwrap:not(.Ghost)");
    if (mw) {
      mw.classList.add("um-mw");
      mw.insertBefore(logo, mw.firstChild);
      mw.appendChild(find);
      var th = el("button", "um-theme um-theme-mini", "");
      th.type = "button";
      mw.appendChild(th);
    }
    /* la colonna di icone a sinistra (come in Oltre la Foschia e nelle Cronache) */
    var f0 = param("f") || "", here = function (k) { return SEC[k] && SEC[k].id === f0 ? " on" : ""; };
    var lr = el("nav", "", '<a class="um-lr-me" href="' + (u ? "/?act=Profile&amp;MID=" + u.id : "/?act=Login") + '" title="' + (u ? esc(u.nick) : "Entra") + '"><i></i></a><span class="um-lr-sep"></span>' +
      '<a class="um-lr-i' + (H.classList.contains("um-p-home") || !location.search ? " on" : "") + '" href="/" title="La prima pagina">' + icon("home") + "</a>" +
      '<a class="um-lr-i' + here("cerimoniale") + '" href="' + fHref("cerimoniale") + '" data-um-book="" title="Il Cerimoniale">' + icon("book") + "</a>" +
      '<button type="button" class="um-lr-i" data-um-open="carnet" title="Il Carnet: tutte le sale">' + icon("fan") + "</button><span class=\"um-lr-sep\"></span>" +
      '<a class="um-lr-i' + here("libro") + '" href="' + fHref("libro") + '" title="Il Libro d\'Oro">' + icon("crown") + "</a>" +
      '<a class="um-lr-i' + here("attesa") + '" href="' + fHref("attesa") + '" title="Scrivi la scheda">' + icon("quill") + "</a>" +
      '<a class="um-lr-i' + here("ritratti") + '" href="' + fHref("ritratti") + '" title="I Ritratti: prenota un volto">' + icon("mask") + "</a><span class=\"um-lr-sep\"></span>" +
      '<a class="um-lr-i' + here("trono") + '" href="' + fHref("trono") + '" title="La Reggia">' + icon("pin") + "</a>" +
      '<a class="um-lr-i' + here(host.k) + '" href="' + fHref(host.k) + '" title="La Corte ospite: ' + esc(host.n) + '">' + icon("star") + "</a>" +
      '<a class="um-lr-i' + here("salotto") + '" href="' + fHref("salotto") + '" title="Il Salotto">' + icon("chat") + "</a>" +
      '<span class="um-lr-fill"></span><button type="button" class="um-lr-i" data-um-top title="Torna su">' + icon("up") + "</button>" +
      '<button type="button" class="um-lr-i um-theme" title="Cambia tema"></button>' +
      '<button type="button" class="um-lr-i um-lr-dn" data-um-bottom title="In fondo">' + icon("up") + "</button>");
    lr.id = "um-lr";
    d.body.appendChild(lr);
    var lrPic = $(".um-lr-me i", lr);
    lr.addEventListener("click", function (e) {
      if (e.target.closest("[data-um-top]")) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); }
      else if (e.target.closest("[data-um-bottom]")) { e.preventDefault(); scrollTo({ top: d.documentElement.scrollHeight, behavior: "smooth" }); }
    });
    $$(".menuwrap.um-mw > ul.left > li > a").forEach(function (a) {
      if ($(".nick", a) || /^user\d/.test(a.className)) { a.parentNode.classList.add("um-li-me"); return; }
      var t = a.textContent.trim(), k = /messenger|messaggi/i.test(t) ? "mail" : /discussion/i.test(t) ? "chat" : /notific/i.test(t) ? "bell" : /amministr|pannello/i.test(t) ? "key" : /moderaz/i.test(t) ? "seal" : "";
      if (!k) return;
      a.title = t.replace(/\d+/g, "").trim();
      a.classList.add("um-ffi");
      Array.prototype.slice.call(a.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.trim()) { var sp = el("span", "um-fft", esc(n.nodeValue.trim())); n.replaceWith(sp); } });
      a.insertAdjacentHTML("afterbegin", icon(k));
    });
    /* chi gioca: il ritratto del primo personaggio nel Libro d'Oro, altrimenti l'avatar */
    var meA = $(".menuwrap.um-mw li.um-li-me > a");
    if (meA && u) {
      var av = $(".avatar img", meA), pic = el("span", "um-me-pic", av ? '<img src="' + esc(av.getAttribute("src")) + '" alt="">' : "");
      if (av && lrPic) lrPic.innerHTML = '<img src="' + esc(av.getAttribute("src")) + '" alt="">';
      var tx = el("span", "um-me-t", "<small>Ospite</small><b>" + esc(u.nick) + "</b>");
      meA.insertBefore(tx, meA.firstChild);
      meA.insertBefore(pic, meA.firstChild);
      registry().then(function (reg) {
        var mine = reg.byUser[u.id] || reg.byNick[norm(u.nick)] || [];
        if (!mine.length) return null;
        return sheet(mine[0].tid);
      }).then(function (c) {
        if (!c) return;
        $("small", tx).textContent = "Gioca come";
        $("b", tx).textContent = c.nome;
        if (c.ritratto) { pic.innerHTML = '<img src="' + esc(c.ritratto) + '" alt="">'; if (lrPic) lrPic.innerHTML = pic.innerHTML; }
        var me2 = $(".um-lr-me", lr); if (me2) { me2.href = "/?t=" + c.tid; me2.title = "Il mio personaggio: " + c.nome; }
      }).catch(function () {});
    }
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
      '<input type="search" name="q" placeholder="Cerca una sala, un personaggio, un capitolo…" aria-label="Cerca nel forum" autocomplete="off"><input type="hidden" name="as_sitesearch" value="' + esc(location.hostname) + '"><kbd>Invio: cerca nei messaggi</kbd></form>' +
      '<div class="um-cn-r" hidden></div>' +
      '<div class="um-cn-l">' + groups + "</div>" +
      '<footer class="um-cn-f"><a href="/">' + icon("home") + "La prima pagina</a>" +
      '<a href="' + fHref("cerimoniale") + '" data-um-book="">' + icon("book") + "Il Cerimoniale</a>" +
      '<a href="/?act=Members">' + icon("users") + "Gli iscritti</a>" +
      '<a href="/?act=Online">' + icon("eye") + "Chi c'è</a>" +
      (u ? '<a href="/?act=Msg&amp;CODE=01">' + icon("feather") + "Messaggi</a>" : '<a href="/?act=Login">' + icon("key") + "Entra</a>") +
      '<button type="button" class="um-theme"></button></footer></div>';
    d.body.appendChild(c);
    /* la ricerca nel Carnet: sale, personaggi e capitoli, mentre scrivi */
    var qIn = $(".um-cn-s input[name=q]", c), res = $(".um-cn-r", c), lst = $(".um-cn-l", c), REG = null;
    function find(q) {
      q = norm(q);
      if (!q) { res.hidden = true; lst.hidden = false; return; }
      if (!REG) { REG = []; registry().then(function (r) { REG = r.list || []; find(qIn.value); }).catch(function () {}); }
      var hits = [];
      Object.keys(SEC).forEach(function (k) { var s = SEC[k]; if (s.id && (norm(s.n).indexOf(q) >= 0 || norm(s.s).indexOf(q) >= 0)) hits.push(['<a href="' + fHref(k) + '"' + (s.col ? ' style="--c:' + s.col + '"' : "") + ">" + (s.corte ? '<i class="um-dot"></i>' : icon(s.ic)) + "<span>" + esc(s.n) + "<small>" + esc(s.s) + "</small></span></a>", "Sale"]); });
      (REG || []).forEach(function (x) { if (norm(x.title).indexOf(q) >= 0 || norm(x.desc).indexOf(q) >= 0) hits.push(['<a href="/?t=' + x.tid + '">' + icon("crown") + "<span>" + esc(x.title) + "<small>" + esc(x.desc || "dal Libro d'Oro") + "</small></span></a>", "Personaggi"]); });
      LIBRO.forEach(function (ch) { if (norm(ch.t + " " + ch.sub).indexOf(q) >= 0) hits.push(['<a href="' + fHref("cerimoniale") + "#c-" + ch.id + '" data-um-book="' + ch.id + '">' + icon("book") + "<span>" + esc(ch.num + ". " + ch.t) + "<small>" + esc(ch.sub) + "</small></span></a>", "Nel Cerimoniale"]); });
      var by = {};
      hits.forEach(function (h) { (by[h[1]] = by[h[1]] || []).push(h[0]); });
      res.innerHTML = Object.keys(by).map(function (g) { return '<section><h3 class="um-k">' + g + "</h3>" + by[g].slice(0, 8).join("") + "</section>"; }).join("") +
        '<p class="um-cn-g2">' + (hits.length ? "" : "Nessuna sala, nessun nome. ") + "Premi <b>Invio</b> per cercare «" + esc(qIn.value) + "» in tutti i messaggi.</p>";
      res.hidden = false; lst.hidden = true;
    }
    qIn.addEventListener("input", function () { find(qIn.value); });
    function openCarnet(focus) {
      H.classList.add("um-carnet-on");
      if (focus) setTimeout(function () { qIn.focus({ preventScroll: true }); qIn.select(); }, 200);
    }

    function close() { H.classList.remove("um-carnet-on"); }
    d.addEventListener("click", function (e) {
      var o = e.target.closest("[data-um-open]");
      if (o) { e.preventDefault(); if (H.classList.contains("um-carnet-on")) close(); else openCarnet(innerWidth > 800); return; }
      if (e.target.closest("[data-um-find]")) { e.preventDefault(); openCarnet(true); return; }
      if (e.target.closest("[data-um-close]") || e.target === c) { close(); return; }
      var bk = e.target.closest("[data-um-book]");
      if (bk && param("f") !== S.cerimoniale) { e.preventDefault(); close(); openBook(bk.getAttribute("data-um-book")); return; }
      var th = e.target.closest(".um-theme");
      if (th) { theme(H.classList.contains("um-candele") ? "ossidiana" : "candele"); }
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { close(); closeBook(); return; }
      var typing = /input|textarea|select/i.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "k" || e.key === "K")) { e.preventDefault(); if (H.classList.contains("um-carnet-on")) close(); else openCarnet(true); }
      else if (e.key === "/" && !typing && !H.classList.contains("um-carnet-on")) { e.preventDefault(); openCarnet(true); }
    });
    theme();
    setOra();
    setInterval(setOra, 60000);
    onScroll(function () { H.classList.toggle("um-scrolled", scrollY > 80); });
  }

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

  /* ======================================================================
     LE SALE: la testata di ogni sezione (il proscenio) e l'elenco delle giocate
     ====================================================================== */
  function proscenio(id, title, desc, small) {
    var s = secOf(id), c = s ? s.corte : null, cat = s ? CATOF[s.k] : null;
    var img = s ? s.img : CITTA.img, col = s && s.col ? s.col : "";
    title = title || (s ? s.n : "");
    var crumbs = '<p class="um-crumbs"><a href="/">Prythian</a>' + (cat ? "<i>◆</i><span>" + esc(cat.n) + "</span>" : "") + "<i>◆</i><b>" + esc(title) + "</b></p>";
    var info = "";
    if (c && !small) {
      info = '<section class="um-info" style="--c:' + col + '"><header><b>■ ' + esc(c.n) + '</b><span class="um-k">' + esc(c.tipo === "sole" ? "Corte solare" : "Corte stagionale") + "</span></header>" +
        '<div class="um-info-b"><div class="um-info-x"><p>' + esc(c.terra) + "</p><p>" + esc(c.magia) + "</p></div>" +
        '<dl><div><dt>Chi regna</dt><dd>' + esc(c.sig) + "</dd></div><div><dt>Forza</dt><dd>" + esc(c.forza) + " · " + esc(c.ft) + "</dd></div>" +
        "<div><dt>A Valcorona</dt><dd>" + esc(c.ala) + "</dd></div><div><dt>Che cosa vuole</dt><dd>" + esc(c.vuole) + "</dd></div></dl></div></section>";
    }
    return '<section class="um-pros' + (small ? " um-pros-s" : "") + (c ? " um-pros-corte" : "") + '"' + (col ? ' style="--c:' + col + '"' : "") + ">" +
      '<div class="um-pros-img" style="--img:url(\'' + img + '\')"></div>' +
      '<div class="um-pros-t">' + crumbs + "<h1>" + esc(title) + "</h1>" +
      ((desc || (s && s.s)) ? '<p class="um-pros-p">' + esc(desc || s.s) + "</p>" : "") +
      (c ? '<p class="um-pros-l">' + esc(c.forza) + " ◆ " + esc(c.ft) + "</p>" + '<p class="um-pros-q">« ' + esc(c.motto) + " »</p>" : "") + "</div></section>" + info;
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
    var wrap = el("div", "", proscenio(f, title, "", false)), hero = wrap.firstChild, ref = nav ? nav.nextSibling : cont.firstChild;
    while (wrap.firstChild) cont.insertBefore(wrap.firstChild, ref);
    if (nav) nav.classList.add("um-nav-ff");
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
      return '<span class="um-chip um-chip-s"' + (ck ? ' style="--c:' + ck.col + '"' : "") + ">" + icon("star") + "Scintilla " + (ck ? esc(ck.n.replace(/^Corte /, "")) : esc(args.trim())) + "</span>";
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
      when: (($(".when", li) || {}).textContent || "").replace(/Inviato il/i, "").trim(), tools: $(".mini_buttons.rt", li) || $(".mini_buttons", li),
      len: ((postBody(li) || {}).textContent || "").replace(TAG, "").replace(/\s+/g, " ").trim().length
    };
  }
  /* il messaggio come in Avatar ed Excelsior: la testata, il personaggio a sinistra, il racconto a destra */
  function cardShell(post, cls, aside, label) {
    var li = post.li, tbl = $(":scope > table", li);
    var head = el("div", "um-ph", '<span class="um-ph-w">' + (label ? label + " <i>✦</i> " : "Inviato il ") + esc(post.when) + "</span>" +
      '<span class="um-ph-r"><span class="um-pc-tools"></span></span>');
    if (post.tools) $(".um-pc-tools", head).appendChild(post.tools);
    li.insertBefore(head, tbl);
    if (aside) { var w = el("aside", "um-pa " + cls, aside); li.insertBefore(w, tbl); }
    li.classList.add("um-post");
    if (!aside) li.classList.add("um-post-wide");
    return head;
  }
  function staffOf(post) { return /amministr|moderat|staff/i.test(post.group || "") ? '<em>' + esc(/moderat/i.test(post.group) ? "Mod" : "Staff") + "</em>" : ""; }
  function accLine(post) {
    return '<a class="um-pa-acc" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="">' : "") +
      "<span>Interpretato da <b>" + esc(post.nick) + "</b></span>" + staffOf(post) + "</a>";
  }
  function accountCard(post) {
    cardShell(post, "um-pa-acc-only",
      '<a class="um-pa-pic um-pa-sq" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="" loading="lazy">' : "<b>" + esc(post.nick.charAt(0)) + "</b>") + "</a>" +
      '<div class="um-pa-n"><a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a><small>" + esc(post.group || "Ospite") + "</small></div>" +
      '<p class="um-pa-m">' + esc(post.posts || "0") + " messaggi" + staffOf(post) + "</p>");
  }
  function slimCard(post, what) {
    cardShell(post, "", "", esc(what || "Scritto da") + ' <a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a>");
  }
  function tensBar(n) {
    var s = "";
    for (var i = 0; i < 9; i++) s += '<i class="' + (i < n ? "on" : "") + (i >= 6 ? " hot" : "") + '"></i>';
    return '<span class="um-bar9" title="Tensione ' + n + '/9">' + s + "</span>";
  }
  function gameCard(post, idx, place) {
    var c = post.c, p = post.p, v = c ? VK[c.vk] : null, tens = post.after ? post.after.tens : p ? p.tens : 0, col = c ? charCol(c) : "";
    var ck = c ? CK[c.ck] : null;
    var hurt = p && p.ferite.length ? '<p class="um-pa-hurt">' + p.ferite.slice(-2).map(function (f) { return '<span class="um-f' + f.l + '">' + icon("sword") + ["", "lieve", "seria", "grave", "mortale"][f.l] + (f.t ? ": " + esc(f.t) : "") + "</span>"; }).join("") + "</p>" : "";
    var aside = c ?
      '<a class="um-pa-pic" href="/?t=' + c.tid + '">' + (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<b>" + esc(c.nome.charAt(0)) + "</b>") +
        '<span class="um-pa-crest" title="' + esc(corteName(c)) + '">' + (ck ? icon("star") : emblem()) + "</span></a>" +
      '<div class="um-pa-n"><a href="/?t=' + c.tid + '">' + esc(c.nome) + "</a><small>" + esc(corteName(c)) + (v ? " · " + esc(v.n) : "") + "</small></div>" +
      (c.titolo ? '<p class="um-pa-ti">' + esc(c.titolo) + "</p>" : "") +
      '<div class="um-pa-st">' + ATTR.map(function (a) {
        return "<div><b>" + a.n + " <em>" + (c.attr[a.k] || 0) + "</em></b>" + a.acts.map(function (x) {
          var v = c.act[x[0]] || 0, q = "";
          for (var k = 0; k < 4; k++) q += '<i class="' + (k < v ? "on" : "") + '"></i>';
          return '<span class="' + (v ? "has" : "") + '"><small>' + x[1] + "</small><span>" + q + "</span></span>";
        }).join("") + "</div>";
      }).join("") + "</div>" +
      '<div class="um-pa-tn"><span>Tensione</span>' + tensBar(tens) + "<b>" + tens + "/9</b></div>" + hurt +
      (v ? '<p class="um-pa-ab">' + (v.firma || []).map(function (f) { return f[0]; }).concat(c.ab || []).filter(function (x, i, A) { return x && A.indexOf(x) === i; }).slice(0, 3).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</p>" : "") +
      (p && (p.scandali.length || num(c.scandali && c.sc ? c.sc.length : 0)) ? '<p class="um-pa-sc">' + icon("mask") + (c.sc.length + p.scandali.length) + " Scandal" + (c.sc.length + p.scandali.length === 1 ? "o" : "i") + "</p>" : "") +
      accLine(post)
      :
      '<a class="um-pa-pic" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="" loading="lazy">' : "<b>" + esc(post.nick.charAt(0)) + "</b>") + "</a>" +
      '<div class="um-pa-n"><a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a><small>Nessuna scheda nel Libro d'Oro</small></div>" + accLine(post);
    cardShell(post, "um-pa-game", aside);
    if (col) post.li.style.setProperty("--c", col);
    /* il piede del racconto: il numero e il luogo */
    var tc = post.td && post.td.closest("table.color");
    if (tc) {
      post.td.classList.add("um-narr");
      tc.parentNode.insertBefore(el("div", "um-pf", '<span class="um-pf-n">N° <b>' + idx + "</b></span><i></i>" + (place ? '<span class="um-pf-l">' + icon("pin") + esc(place) + "</span>" : "")), tc.nextSibling);
    }
  }
  /* le battute tra «caporali» o “virgolette” in grassetto chiaro, come nei romanzi */
  function voices(td) {
    if (!td) return;
    var w = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) if (/[«“"]/.test(n.nodeValue)) nodes.push(n);
    nodes.forEach(function (t) {
      var par = t.parentNode;
      if (!par || par.closest(".um-roll,.um-chip,.um-oro,a,code,pre,.quote,.code,.um-say")) return;
      var html = esc(t.nodeValue).replace(/(«[^»]{1,900}»|“[^”]{1,900}”|&quot;[^&\n]{1,900}?&quot;)/g, '<span class="um-say">$1</span>');
      if (html.indexOf("um-say") < 0) return;
      var sp = el("span", "", html);
      while (sp.firstChild) par.insertBefore(sp.firstChild, t);
      par.removeChild(t);
    });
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
  function statePanel(t, g, info) {
    var list = g.order.map(function (k) { return g.pg[k]; }).filter(function (p) { return p.known; });
    var clocks = Object.keys(g.clocks);
    var facts = [["pin", "Luogo", info.place || "—"], ["calendar", "Iniziata", info.first || "—"], ["feather", "Messaggi", String(info.count || 0)], ["clock", "Ultimo", info.last || "—"]];
    var box = el("section", "um-sum", '<header class="um-sum-h"><span class="um-badge">Riepilogo</span><h3>La scena</h3><small>La Tensione parte da quella della scheda e cambia con i tag dei messaggi.</small></header>' +
      '<div class="um-sum-f">' + facts.map(function (f) { return "<div>" + icon(f[0]) + "<span>" + f[1] + "</span><b>" + esc(f[2]) + "</b></div>"; }).join("") + "</div>" +
      (list.length ? '<div class="um-sum-who">' + list.map(function (p) {
        var v = VK[p.c.vk];
        return '<a class="um-sum-p" href="/?t=' + p.c.tid + '" style="--c:' + charCol(p.c) + '"><span class="um-sum-pic">' + (p.c.ritratto ? '<img src="' + esc(p.c.ritratto) + '" alt="" loading="lazy">' : "") + "</span>" +
          '<span class="um-sum-id"><b>' + esc(p.name) + "</b><small>" + esc(corteName(p.c)) + (v ? " · " + esc(v.n) : "") + "</small>" +
          "<em>" + (info.per[p.key] || 0) + " " + ((info.per[p.key] || 0) === 1 ? "messaggio" : "messaggi") + "</em></span>" +
          '<span class="um-sum-st"><span>Tensione ' + p.tens + "/9</span>" + tensBar(p.tens) +
          (p.ferite.length ? '<small class="um-f' + p.ferite[p.ferite.length - 1].l + '">' + p.ferite.length + (p.ferite.length === 1 ? " ferita" : " ferite") + "</small>" : "") +
          (p.ardore ? "<small>Ardore " + p.ardore + "</small>" : "") + (p.scandali.length ? "<small>+" + p.scandali.length + " Scandalo</small>" : "") + "</span></a>";
      }).join("") + "</div>" : "") +
      (clocks.length ? '<div class="um-sum-c"><span class="um-k">Gli orologi</span>' + clocks.map(function (k) { return clockHTML(k, g.clocks[k].v, g.clocks[k].m); }).join("") + "</div>" : ""));
    var list0 = $("ol.List, ol.list", t), host = list0 ? list0.closest(".skin_tbl") || list0 : null;
    if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling); else t.appendChild(box);
  }
  function topicHead(t, sec) {
    var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
    var title = h1 ? h1.textContent.trim() : d.title;
    var ds = $(".mback_center .desc, .mtitle .desc, .mback_center h2", t);
    var s = secOf(sec), cat = s ? CATOF[s.k] : null;
    var hd = el("header", "um-th", '<div class="um-th-img" style="--img:url(\'' + (s ? s.img : CITTA.img) + '\')"></div>' +
      '<div class="um-th-t"><p class="um-crumbs"><a href="/">Prythian</a>' + (s ? '<i>◆</i><a href="' + fHref(s.k) + '">' + esc(s.n) + "</a>" : "") + "<i>◆</i><b>" + esc(title) + "</b></p>" +
      "<h1>" + esc(title) + "</h1>" + (ds && ds.textContent.trim() ? "<p>" + esc(ds.textContent.trim()) + "</p>" : "") + "</div>");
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
    var g = new Giocata(), SEC0 = secOf(topicSection()), INFO = { place: SEC0 ? SEC0.n : "", per: {}, count: posts.length, first: "", last: "" };
    t.classList.add("um-loading");
    registry().then(function (reg) {
      return (st > 0 ? prevPages(st) : Promise.resolve([])).then(function (docs) {
        var older = [];
        docs.forEach(function (doc) { if (doc) $$("li.post", doc).forEach(function (li) { older.push(readPost(li)); }); });
        var everyone = older.concat(posts);
        return Promise.all(everyone.map(function (p) { return charOf(p, reg).then(function (c) { p.c = c; }); })).then(function () {
          older.forEach(function (p) { runPost(p, g, false); });
          var place = SEC0 ? SEC0.n : "";
          posts.forEach(function (p, i) { runPost(p, g, true); voices(p.td); gameCard(p, st + i + 1, place); });
          everyone.forEach(function (p) { if (p.p) INFO.per[p.p.key] = (INFO.per[p.p.key] || 0) + 1; });
          INFO.count = everyone.length;
          INFO.first = everyone.length && st === 0 ? short(everyone[0].when) : older.length ? short(older[0].when) : "";
          INFO.last = everyone.length ? short(everyone[everyone.length - 1].when) : "";
        });
      });
    }).catch(function (e) {
      if (W.console) console.warn("Prythian:", e);
      posts.forEach(function (p) { if (!p.li.classList.contains("um-post")) accountCard(p); });
    }).then(function () {
      t.classList.remove("um-loading");
      statePanel(t, g, INFO);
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

  /* ======================================================================
     IL CERIMONIALE: il manuale come un libro (testi in content/cerimoniale.md)
     ====================================================================== */
  var LIBRO = [{"id": "invito", "num": "I", "t": "L'invito", "sub": "Che cos'è Prythian, e come si entra", "html": "<blockquote>Valcorona non dorme mai: quando la Reggia spegne i lampadari, la Città Bassa accende le lanterne.</blockquote><p><b>Prythian</b> è un gioco di ruolo play by forum ambientato in un universo alternativo del mondo fatato di <i>A Court of Thorns and Roses</i>. Non ci sono personaggi canonici e nessun evento dei libri è già accaduto: Prythian è nostra, e la storia la scriviamo noi.</p><p>Il cuore del mondo è <b>Valcorona</b>, la città tra le montagne. Un tempo, nella montagna che la sovrasta, c'era la reggia dei Daglan, i tiranni che regnavano su fate e umani. Quando furono cacciati, i vincitori non la abbatterono: la aprirono, la riempirono di musica, e nella valle ai suoi piedi crebbe una città intera. Oggi lassù vive la corte più splendida di Prythian, quella dell'Alto Re e dell'Alta Regina; sulle terrazze ogni Corte tiene il suo palazzo; lungo il fiume ci sono mercati, locande e teatri. Fate, umani, emissari, servitori, spie e amanti: tutti, prima o poi, passano la Porta dei Re.</p><h3>Che cosa si gioca</h3><ul><li><b>Intrigo di corte.</b> Balli, udienze, duelli d'onore, matrimoni combinati, debiti, ricatti, voci che rovinano un nome in una sera.</li><li><b>Romanticismo.</b> Amori proibiti, legami tra compagni, cuori spezzati tra un valzer e l'altro.</li><li><b>Pericolo.</b> Sotto la seta ci sono le lame: sotto la città corrono gallerie che nessuno ricorda, e Hybern guarda dal mare.</li></ul><p>Il tono è quello di una <i>romantasy</i> adulta: passione, tensione e violenza ci sono, ma raccontate con gusto. I contenuti più espliciti si chiudono dietro una porta o dentro uno spoiler.</p><h3>Il sistema in una riga</h3><p>Usiamo <b>Court of Blades</b>, il gioco Forged in the Dark di intrighi e duelli, adattato a Prythian: dodici azioni, dadi a sei facce, Tensione e Scandali, e due vocazioni speciali riscritte per questo mondo, <b>High-Made</b> e <b>Cauldron-Made</b>. Il forum tira i dadi da solo, dentro i messaggi.</p><h3>Come si entra, in quattro passi</h3><ol><li><b>Leggi il Cerimoniale.</b> Questo libro: il mondo, le regole, il sistema.</li><li><b>Prenota un volto</b> nei Ritratti, se usi un prestavolto.</li><li><b>Scrivi la scheda</b> con il modello del capitolo XI e pubblicala in <i>In attesa d'udienza</i>.</li><li><b>Ricevi il sigillo.</b> Quando lo staff approva, la scheda entra nel <i>Libro d'Oro</i> e il tuo personaggio può entrare a Valcorona.</li></ol><div class=\"um-note\"><h5>Un account, un personaggio</h5><p>Su ForumFree ogni personaggio ha il suo account. Se ne hai più di uno, scrivilo nella scheda alla voce <i>Giocatore</i>: così lo staff sa che siete la stessa persona.</p></div>"}, {"id": "prythian", "num": "II", "t": "Prythian, anno 487", "sub": "La storia che i bardi raccontano, e quella che tacciono", "html": "<blockquote>Non abbiamo ucciso i Daglan. Li abbiamo solo convinti ad andarsene. È diverso.</blockquote><h3>I Daglan</h3><p>Per tremila anni Prythian ebbe dei padroni. I Daglan venivano da un altro cielo: alti, bellissimi, freddi come la luce delle stelle. Non regnavano con le armi ma con la fame: si nutrivano del potere dei loro sudditi, fate e umani, come si beve da una fonte. Chi aveva molta magia viveva in catene dorate; chi ne aveva poca serviva.</p><p>Il loro trono era scavato nel cuore di una montagna al centro del mondo, e da lì si decidevano le sorti di ogni Corte. Nella valle ai suoi piedi c'erano solo le baracche dei servi e le strade dei tributi.</p><h3>La Sollevazione</h3><p>Quattrocentottantasette anni fa le Corti e gli umani si sollevarono insieme. Fu una guerra lunga e sporca, e nessuno la vinse davvero. I Daglan non si possono uccidere come si uccide una fata: si possono solo respingere. Alla fine si ritirarono oltre il mare, sull'isola di <b>Hybern</b>, portando con sé il <b>Calderone</b>, il vaso da cui, dicono, nacque il mondo.</p><p>Fu firmata una tregua che regge ancora: i Daglan restano a Hybern, Prythian non attraversa il mare.</p><h3>Il Patto della Montagna</h3><p>Rimaste sole, le Corti stavano per sbranarsi a vicenda. Le salvò il <b>Patto della Montagna</b>. Gli Alti Signori elessero un Alto Re e un'Alta Regina, li misero sul trono dei Daglan e giurarono tre cose:</p><ul><li><b>Nessuna guerra tra le Corti.</b> Le dispute si risolvono a Valcorona, davanti al Trono: con la parola, con un duello d'onore, con un matrimonio.</li><li><b>Ogni Corte tiene un'Ala a Valcorona</b>, un palazzo nella Città Alta, e vi passa la Stagione con i suoi nobili migliori. Chi manca, perde la voce.</li><li><b>Gli umani sono ospiti.</b> Le Terre Mortali non sono più servitù: i loro ambasciatori siedono a corte e la Porta Mortale non si chiude mai.</li></ul><p>Intorno alle otto Ali e alla Reggia, in quattro secoli e mezzo, è cresciuta una città: chi serviva i palazzi ci ha messo casa, chi vendeva qualcosa ci ha aperto bottega, e il nome è venuto da sé. Da allora le Corti non si fanno la guerra. Si fanno qualcosa di peggio: si fanno la corte.</p><h3>Il Gioco della Precedenza</h3><p>A ogni ballo le Corti entrano nella Sala del Trono in un ordine preciso: la <b>Precedenza</b>. Essere primi significa parlare per primi, sedere più vicini al Trono, avere l'orecchio della Regina. Essere ultimi significa essere dimenticati.</p><p>La Precedenza cambia di Stagione in Stagione, a seconda di chi ha servito meglio il Trono e di chi è caduto nello scandalo. Per salire servono favori, alleanze, segreti, e persone fidate che sappiano usare il coltello e il ventaglio. Servono <b>voi</b>.</p><h3>Oggi</h3><p>È l'anno <b>487 del Patto</b>. Il Patto ha retto per quasi cinque secoli, ma qualcosa scricchiola:</p><ul><li>Dieci anni fa il Trono ha ripreso un rito dimenticato, il <b>Dono degli Otto</b>: gli Alti Signori insieme possono trasformare un umano in fata. Ogni Corte vuole decidere chi.</li><li>Da Hybern arrivano sempre più spesso fuggiaschi strani: umani che il Calderone ha cambiato. Li chiamano <b>Nati dal Calderone</b>, e nessuno sa di chi siano davvero.</li><li>L'Emissario di Hybern siede a corte da tre Stagioni. Sorride molto.</li></ul>"}, {"id": "citta", "num": "III", "t": "Valcorona", "sub": "La città tra le montagne, i suoi quartieri e il suo cerimoniale", "html": "<blockquote>Valcorona ha due cieli: quello vero, stretto tra le montagne, e quello dei lampadari della Reggia, che non tramonta mai.</blockquote><h3>La città</h3><p><b>Valcorona</b> sorge dove la montagna dei Daglan si apre in due: una valle stretta, un fiume freddo, il <b>Lume</b>, che la attraversa da nord a sud, ponti, scalinate e tetti d'ardesia arrampicati sulle pareti di roccia. Le funicolari dell'Alba salgono dalla riva alla Reggia; di notte la città è un nastro di lanterne steso tra due ombre.</p><p>Non appartiene a nessuna Corte: è del Trono, e quindi di tutti. Ci vivono fate di ogni Corte, fate minori, umani delle Terre Mortali, fuggiaschi di Hybern, artisti, banchieri, spie. Qui si fa tutto quello che il Patto vieta di fare altrove: si tratta, si tradisce, ci si sposa, ci si sfida.</p><h3>L'Alto Trono</h3><p><b>L'Alto Re Caedan, detto Mano d'Oro</b>, e <b>l'Alta Regina Ysolde, detta l'Insonne</b>, regnano dal giorno del Patto. Non appartengono a nessuna Corte: il loro potere viene dai giuramenti degli Alti Signori, legati alla <b>Corona d'Ossidiana</b> che portano a turno. Caedan è generoso in pubblico e implacabile in privato. Ysolde non dorme, dicono, da quattro secoli: ascolta.</p><p>Il Trono tiene le Corti vicine come si tiene un mazzo di carte: tutte in mano, nessuna troppo in alto. Sono personaggi dello staff.</p><h3>La Casa del Trono</h3><ul><li><b>La Guardia d'Ossidiana.</b> Soldati mascherati di nero, legati al Trono e a nessuna Corte. Tengono le porte della città e non parlano mai durante il servizio.</li><li><b>Il Gran Ciambellano.</b> Decide chi entra a corte, dove siede e quando parla. Conosce la Precedenza meglio di chiunque.</li><li><b>La Voce del Trono.</b> L'araldo: legge i decreti sulla piazza e annuncia gli ospiti a palazzo.</li><li><b>L'Archivista del Libro d'Oro.</b> Registra ogni nome presentato a corte. Chi non è nel Libro, a Valcorona non esiste.</li></ul><h3>I quartieri</h3><h4>La Reggia</h4><p>In alto, scavata nel fianco della montagna: l'antico palazzo dei Daglan, oggi la corte dell'Alto Trono.</p><ul><li><b>La Sala del Trono.</b> Pavimenti d'ossidiana lucida come acqua nera, colonne d'oro, otto lampadari, uno per Corte. Qui si tengono udienze, processi e balli.</li><li><b>I Giardini di Pietra.</b> Serre dentro la roccia, illuminate da luci fatate e da un frammento di sole che la Corte del Giorno regalò al Trono.</li><li><b>La Cappella della Madre.</b> Matrimoni, giuramenti e funerali.</li><li><b>Le Vecchie Prigioni.</b> Le celle dei Daglan, murate dopo la Sollevazione. Ufficialmente.</li></ul><h4>La Città Alta</h4><p>Sulle terrazze tra la Reggia e il fiume: la città dei nobili.</p><ul><li><b>La Galleria degli Specchi.</b> Il passaggio coperto che scende dalla Reggia alla Città Alta: trecento specchi di vetro scuro. Dicono che di notte mostrino chi eri prima di arrivare.</li><li><b>Le Otto Ali.</b> I palazzi delle Corti, uno per ciascuna, con appartamenti, saloni e segreti. Entrarci senza invito è un'offesa.</li><li><b>Il Teatro delle Maschere, i salotti, le case da gioco.</b> Dove si va per farsi vedere, e per vedere chi non vuole farsi vedere.</li><li><b>Il Mercato dei Fiori.</b> Profumi, sete, gioielli, e messaggi nascosti nei bouquet.</li></ul><h4>La Città Bassa</h4><p>Lungo il Lume, in fondo alla valle: la città di tutti gli altri.</p><ul><li><b>Il Lungofiume e il Porto delle Chiatte.</b> Merci da ogni Corte, contrabbandieri, ponti che si alzano di notte.</li><li><b>Le locande e i mercati.</b> Fate minori, umani, artigiani, musicisti: chi conosce la Città Bassa sa tutto prima della Reggia.</li><li><b>La Porta Mortale.</b> A sud, verso le Terre Mortali: per il Patto non si chiude mai.</li><li><b>I Sottopassi.</b> Le vecchie gallerie dei Daglan, sotto la città e dentro la montagna. Servitù, contrabbando, scorciatoie. Chi conosce i corridoi di servizio arriva ovunque, anche nella Reggia.</li></ul><h3>Il Cerimoniale</h3><p>La vita a Valcorona segue regole antiche. Infrangerle non è un crimine: è peggio, è uno <b>scandalo</b>.</p><ul><li><b>Le ore.</b> Le campane della Reggia battono le ore delle Corti solari: l'<b>Alba</b>, il <b>Giorno</b>, il <b>Crepuscolo</b> e la <b>Notte</b>. A ogni campana i lampioni della città cambiano colore: rosa, oro, ambra, argento.</li><li><b>La Stagione.</b> Ogni stagione dell'anno ha una Corte ospite, quella del suo nome: l'Inverno da dicembre a febbraio, la Primavera fino a maggio, l'Estate fino ad agosto, l'Autunno fino a novembre. La Corte ospite apre e chiude la Stagione con un ballo.</li><li><b>Le maschere.</b> Ai balli in maschera nessuno ha un nome. Ciò che si dice dietro una maschera non si può riportare. In teoria.</li><li><b>I colori.</b> Si veste il colore della propria Corte. Vestire quello di un'altra è una dichiarazione: d'amore, di alleanza o di guerra.</li><li><b>Il duello d'onore.</b> È l'unica violenza ammessa a Valcorona, davanti a testimoni e con il permesso del Ciambellano. Il primo sangue chiude la questione. Quasi sempre.</li><li><b>Gli ospiti.</b> Gli umani e i fuggiaschi di Hybern sono ospiti del Trono. Torcergli un capello è offendere la Regina.</li></ul>"}, {"id": "corti", "num": "IV", "t": "Le otto Corti", "sub": "Quattro stagioni, quattro ore del giorno", "html": "<blockquote>Primavera, Estate, Autunno, Inverno: le Corti delle stagioni. Alba, Giorno, Crepuscolo, Notte: le Corti del sole. E in mezzo, Valcorona.</blockquote><p>Prythian è divisa in otto Corti. Ognuna ha un Alto Signore o un'Alta Signora, una terra, una magia e una <b>Forza</b>: ciò che sa fare meglio delle altre e che porta al Trono. I personaggi possono nascere in una Corte, servirne un'altra, o non appartenere a nessuna.</p><p>Gli Alti Signori sono personaggi dello staff. I loro figli, consiglieri, emissari e rivali sono tutti giocabili.</p>[[corti]]<div class=\"um-note\"><h5>La Corte del Crepuscolo</h5><p>È la più giovane. Prima della Sollevazione non esisteva: nacque con il Patto, come ricompensa per le fate che aprirono ai ribelli le vie segrete dentro la montagna dei Daglan. Le Corti antiche non l'hanno mai trattata come una pari.</p></div><h3>Il Trono e i senza Corte</h3><p>Chi non serve una Corte può servire il <b>Trono</b>: guardie, dame della Regina, funzionari, spie del Ciambellano. Oppure nessuno: mercenari, artisti, umani in cerca di fortuna, fuggiaschi di Hybern. A Valcorona c'è posto per tutti, finché qualcuno paga.</p>"}, {"id": "popoli", "num": "V", "t": "Popoli e nascite", "sub": "Chi siete, e da dove venite", "html": "<blockquote>Nato fata, fatto fata, o rimasto umano: a Valcorona lo chiedono sempre per primo.</blockquote><h3>Alti Fae</h3><p>La nobiltà di Prythian. Immortali o quasi, bellissimi, forti, con orecchie a punta e una magia legata alla loro Corte. Molti possono <b>trasportarsi</b>: sparire in un punto e ricomparire in un altro, in un battito.</p><h3>Fae minori</h3><p>Spiriti delle acque e dei boschi, creature con ali, corna, squame, pelle di corteccia. Alcuni servono, altri tramano, molti sono più antichi delle Corti. A Valcorona lavorano nelle cucine, nei teatri e sul fiume, e sanno tutto.</p><h3>Illiriani</h3><p>Guerrieri alati delle montagne della Notte. Clan fieri e duri, poca magia, ali come lame. Pochi arrivano a corte, e chi ci arriva non si fa dimenticare.</p><h3>Mezzosangue</h3><p>Figli di una fata e di un umano. Vivono più a lungo degli umani e meno delle fate, e nessuna delle due parti li vuole del tutto.</p><h3>Umani</h3><p>Vengono dalle <b>Terre Mortali</b>, a sud. Il Patto li ha resi ospiti e non più servi, ma la memoria è lunga: per molte fate restano fragili, brevi, un po' ridicoli. Per altri sono la cosa più interessante di Valcorona. Gli umani non hanno magia, ma hanno fretta, e la fretta a corte è un'arma.</p><h3>High-Made, i Plasmati dagli Otto</h3><p>Umani trasformati in fate dal <b>Dono degli Otto</b>: un rito in cui tutti gli Alti Signori, insieme, versano una scintilla del loro potere in un corpo mortale. Ne esce un Alto Fae nuovo, con un po' della magia di ogni Corte. Il rito era perduto da secoli; il Trono l'ha ripreso dieci anni fa. È un premio, una promessa e un guinzaglio: un High-Made deve qualcosa a tutte e otto le Corti.</p><h3>Cauldron-Made, i Nati dal Calderone</h3><p>Umani gettati nel <b>Calderone</b> dai Daglan di Hybern. Il Calderone prende sempre qualcosa e dà sempre qualcosa: chi ne esce vivo è una fata, e qualcos'altro. Morte, visioni, mani che danno vita agli oggetti, una fame che beve la magia altrui. Quelli che arrivano a Prythian sono fuggiaschi, o così dicono. Il Calderone li sente ancora.</p><h3>Il legame tra compagni</h3><p>Raramente due anime si riconoscono: è il <b>legame</b>, il filo che unisce due compagni per sempre. Non si sceglie e non si spezza. Nel gioco è rarissimo, va chiesto allo staff e si conquista giocando (capitolo X).</p>"}, {"id": "regole", "num": "VI", "t": "Il regolamento", "sub": "Le regole di casa", "html": "<blockquote>Il Cerimoniale vale anche fuori dal gioco.</blockquote><h3>Personaggi</h3><ul><li><b>Solo personaggi originali.</b> Nessun personaggio dei libri. Gli Alti Signori, l'Alto Re e l'Alta Regina sono dello staff.</li><li><b>Maggiorenni.</b> Tutti i personaggi hanno almeno diciotto anni (o l'aspetto e la mente di un adulto, per le fate).</li><li><b>Un account per personaggio</b>, con il nome del personaggio. Nella scheda scrivi il tuo nick principale alla voce <i>Giocatore</i>.</li><li><b>Prestavolti.</b> Ammessi volti reali e disegni. Ogni volto si prenota nei <i>Ritratti</i> e appartiene a un solo personaggio. Niente volti di minorenni.</li><li><b>High-Made e Cauldron-Made</b> sono vocazioni rare: al massimo una ogni dieci personaggi approvati. Lo staff tiene il conto.</li></ul><h3>Giocate</h3><ul><li>Si scrive in terza persona, al passato o al presente, come preferisci. Nessun minimo di lunghezza.</li><li><b>Turni:</b> in una giocata si risponde entro <b>dieci giorni</b>. Se non puoi, segnalalo nelle Assenze in Bacheca: il tuo turno resta fermo.</li><li>Le giocate possono essere libere (tra giocatori) o narrate dallo staff (eventi, balli, incarichi).</li><li>Dentro le giocate si usano i <b>tag</b> del sistema per tirare i dadi (capitolo VII). Il forum li legge e li trasforma.</li></ul><h3>Rispetto e consenso</h3><ul><li><b>Morte e ferite gravi</b> di un personaggio solo con il consenso del suo giocatore.</li><li>Le scene esplicite si sfumano o si chiudono in uno spoiler. Niente contenuti con minori, mai.</li><li>Rivalità tra personaggi sì, tra giocatori no. Chi porta il veleno fuori dal gioco viene accompagnato alla porta.</li><li>I dubbi si portano allo staff, in privato o nell'Anticamera.</li></ul><h3>Assenze e inattività</h3><p>Un personaggio che non scrive per <b>sessanta giorni</b>, senza assenza segnalata, va in <i>riposo</i>: la scheda passa nell'archivio e può essere riaperta chiedendo allo staff.</p>"}, {"id": "sistema", "num": "VII", "t": "La lama e il favore", "sub": "Il sistema: tirare i dadi a Valcorona", "html": "<blockquote>La fortuna è della Madre. Il resto è tuo.</blockquote><p>Il sistema viene da <b>Court of Blades</b>, un gioco <i>Forged in the Dark</i>. Lo abbiamo adattato a Prythian e al forum: i dadi li tira il forum, i numeri li tiene la scheda.</p><h3>Le azioni</h3><p>Ogni personaggio ha <b>dodici azioni</b>, divise in tre attributi. Ogni azione ha da 0 a 4 punti: i punti sono i dadi che tiri.</p>[[azioni]]<p>Il valore di un <b>attributo</b> (Corpo, Mente, Spirito) è il numero delle sue azioni con almeno un punto: serve a resistere.</p><h3>Il tiro</h3><ol><li>Dichiari <b>che cosa fai</b> e scegli l'azione più adatta.</li><li>Si stabiliscono <b>posizione</b> ed <b>effetto</b> (vedi sotto). Nelle giocate libere li proponi tu e gli altri giocatori possono discuterli; negli eventi li decide lo staff.</li><li>Tiri tanti dadi quanti sono i punti dell'azione e <b>tieni il più alto</b>.</li></ol><div class=\"um-tw\"><table><thead><tr><th>Risultato</th><th>Che cosa succede</th></tr></thead><tbody><tr><td>6</td><td>Riesci, senza prezzo.</td></tr><tr><td>Due 6</td><td><b>Critico</b>: riesci e ottieni qualcosa in più.</td></tr><tr><td>4 o 5</td><td>Riesci, ma c'è un prezzo: una conseguenza, un costo, una complicazione.</td></tr><tr><td>1, 2 o 3</td><td>Le cose vanno male. Arriva la conseguenza.</td></tr></tbody></table></div><p>Con <b>zero punti</b> tiri due dadi e tieni il <b>più basso</b>.</p><h3>Posizione ed effetto</h3><p>La <b>posizione</b> dice quanto rischi:</p><ul><li><b>Sicura.</b> Hai il controllo. Se va male, puoi riprovare o cambiare strada.</li><li><b>Rischiosa.</b> La normalità a corte. Se va male, ti fai male davvero.</li><li><b>Disperata.</b> Sei con le spalle al muro. Se va male, è grave. Ma si guadagna esperienza.</li></ul><p>L'<b>effetto</b> dice quanto ottieni: <b>scarso</b>, <b>normale</b> o <b>grande</b>.</p><h3>Aiutarsi e osare</h3><ul><li><b>Il Favore della Madre.</b> Puoi aggiungere <b>1 dado</b> se accetti una complicazione: un testimone, un debito, una voce che comincia a girare. La sceglie chi narra.</li><li><b>Spingersi.</b> Paghi <b>2 Tensione</b> e aggiungi 1 dado, oppure alzi l'effetto di un grado.</li><li><b>Aiutare.</b> Un altro personaggio può pagare <b>1 Tensione</b> per darti 1 dado, se nella scena può davvero aiutarti.</li></ul><h3>Resistere</h3><p>Quando arriva una conseguenza puoi <b>resistere</b>: tiri l'attributo giusto (Corpo per il dolore e la fatica, Mente per gli inganni e la paura, Spirito per la magia, la seduzione e lo scandalo). La conseguenza si riduce o sparisce, e paghi <b>6 Tensione meno il dado più alto</b>. Con un critico, recuperi 1 Tensione.</p><h3>Tensione e Scandali</h3><p>La <b>Tensione</b> va da 0 a 9: è la fatica di stare sempre sul filo. Quando dovresti superare 9, la Tensione torna a 0 e prendi uno <b>Scandalo</b>: un segno che resta e che tutta la corte conosce.</p><div class=\"um-tw\"><table><thead><tr><th>Scandalo</th><th>Che cosa dice di te</th></tr></thead><tbody><tr><td>Chiacchierato</td><td>Il tuo nome è in ogni pettegolezzo.</td></tr><tr><td>Indebitato</td><td>Devi qualcosa a qualcuno, e lo sanno tutti.</td></tr><tr><td>Compromesso</td><td>Qualcuno ha una prova contro di te.</td></tr><tr><td>Sfrontato</td><td>Hai offeso chi non si poteva offendere.</td></tr><tr><td>Ossessionato</td><td>C'è una persona, o una cosa, che non riesci a lasciare.</td></tr><tr><td>Sospettato</td><td>Ti credono una spia, un traditore, un assassino.</td></tr><tr><td>Disonorato</td><td>Hai mancato a un giuramento davanti a tutti.</td></tr><tr><td>Ricattato</td><td>Qualcuno ti tiene al guinzaglio.</td></tr></tbody></table></div><p>Al <b>quarto Scandalo</b> il personaggio cade in disgrazia: lascia il servizio della sua Corte. Può ritirarsi, andare in esilio, o tornare in un'altra veste con l'aiuto dello staff.</p><h3>Ferite e armatura</h3><p>Le ferite hanno tre livelli: <b>1</b> (lieve, nessun effetto), <b>2</b> (seria, -1 dado alle azioni che la toccano), <b>3</b> (grave, non puoi agire senza aiuto). Un quarto livello è la morte, e solo con il consenso del giocatore. L'<b>armatura</b> (e l'armatura speciale della vocazione) può annullare una conseguenza una volta per giocata.</p><h3>Indulgenze</h3><p>Quando una giocata finisce puoi <b>indulgere</b> nel tuo vizio per scaricare la Tensione: tiri tanti dadi quanto il tuo attributo più basso e togli dalla Tensione il dado più alto. Se togli più di quanta ne hai, hai esagerato: qualcuno ti ha visto.</p><p>Esempi: il gioco d'azzardo, il vino fatato, l'amore, la fede nella Madre, il lusso, l'arte, la solitudine, la caccia.</p><h3>Orologi</h3><p>Un <b>orologio</b> è un cerchio diviso in spicchi (4, 6, 8 o 12) che segna un pericolo o un progetto: <i>l'allarme della Guardia</i>, <i>la cerimonia del Dono</i>, <i>il ricatto che si stringe</i>. Ogni passo riempie uno o più spicchi. Quando è pieno, succede.</p><h3>Esperienza</h3><p>Alla fine di ogni giocata segna i PX:</p><ul><li><b>1 PX</b> all'attributo che hai usato in una posizione disperata;</li><li><b>1-3 PX</b> alla vocazione: hai agito secondo la tua vocazione, hai mostrato il tuo carattere, hai pagato per i tuoi legami o per il tuo vizio.</li></ul><p>Con <b>8 PX di vocazione</b> prendi una nuova abilità; con <b>6 PX in un attributo</b> aggiungi un punto a una sua azione (massimo 3, il quarto si sblocca dopo la prima Stagione).</p><h3>I tag nei messaggi</h3><p>Il forum legge i tag fra parentesi quadre e li trasforma: i dadi sono uguali per tutti e non si possono rifare, perché dipendono dal messaggio.</p><div class=\"um-tw\"><table><thead><tr><th>Scrivi</th><th>Ottieni</th></tr></thead><tbody><tr><td>[tiro Duellare rischiosa normale]</td><td>Il tiro con i tuoi punti, posizione ed effetto.</td></tr><tr><td>[tiro Persuadere sicura grande favore]</td><td>Con il Favore della Madre (+1 dado). Anche: spingi, aiuto.</td></tr><tr><td>[tiro 3d]</td><td>Tre dadi, se non hai ancora una scheda.</td></tr><tr><td>[resisti Spirito]</td><td>Un tiro di resistenza.</td></tr><tr><td>[tensione +2]</td><td>Tensione su o giù.</td></tr><tr><td>[ferita 2 Taglio al fianco]</td><td>Una ferita, con il suo livello.</td></tr><tr><td>[orologio Il ballo crolla 3/6]</td><td>Un orologio.</td></tr><tr><td>[indulgenza]</td><td>Scarichi la Tensione a fine giocata.</td></tr><tr><td>[pg Nome]</td><td>Scegli quale personaggio scrive, se ne hai più d'uno sullo stesso account.</td></tr></tbody></table></div><p>Il pannello <b>Il Ventaglio</b> sopra la risposta rapida li scrive per te.</p>"}, {"id": "vocazioni", "num": "VIII", "t": "Le vocazioni", "sub": "Chi sei al servizio della tua Corte", "html": "<blockquote>Ogni Corte ha bisogno di una spada, di un segugio, di un'ombra, di un ladro, di un mago e di una lingua d'argento. Le più fortunate hanno anche un miracolo.</blockquote><p>Una <b>vocazione</b> è il tuo mestiere a corte: ti dà i primi punti, il modo in cui guadagni esperienza e le <b>abilità</b> speciali. Scegli una vocazione e <b>due abilità</b> dalla sua lista (High-Made e Cauldron-Made hanno già la loro abilità di firma: ne scelgono <b>una</b> in più).</p><p>Poi distribuisci <b>4 punti</b> liberi tra le azioni (massimo 2 per azione all'inizio).</p>[[vocazioni]]<div class=\"um-note\"><h5>Perché High-Made e Cauldron-Made?</h5><p>In <i>Court of Blades</i> ci sono due vocazioni avanzate: una legata al sangue fatato, l'altra a una magia oscura e dimenticata. Qui le abbiamo riscritte per Prythian. <b>High-Made</b> è chi è stato reso fata dal dono degli Alti Signori, e ha un po' del potere di tutte le Corti. <b>Cauldron-Made</b> è chi è uscito vivo dal Calderone, con qualcosa in più e qualcosa in meno.</p></div>"}, {"id": "stagione", "num": "IX", "t": "La Corte e la Stagione", "sub": "Seguiti, incarichi, la scalata della Precedenza", "html": "<blockquote>Un ballo dura una notte. Una Stagione, tre balli. Una reputazione, finché qualcuno non sbaglia.</blockquote><h3>Il Seguito</h3><p>I personaggi lavorano in gruppo: un <b>Seguito</b> è una compagnia di due-cinque personaggi al servizio della stessa Corte (o del Trono). Ha un nome, un capo e un luogo dove ritrovarsi, e si registra nella sezione <i>I Seguiti</i>. Un personaggio può stare in un solo Seguito alla volta, ma nessuno vieta di tradirlo.</p><h3>La Forza della Corte</h3><p>Servire una Corte ha un vantaggio: una volta per incarico il Seguito può usare la <b>Forza</b> della sua Corte (Favore, Ricchezza, Armi, Scorte, Ingegno, Sapere, Passaggi, Segreti) per migliorare di un grado la posizione o l'effetto di un'azione, se ha senso nella storia.</p><h3>Gli incarichi</h3><p>Un <b>incarico</b> è una missione affidata dalla Corte o dal Trono: portare un messaggio, rubare una lettera, vincere un duello, combinare un fidanzamento, scoprire chi ha avvelenato il vino. Si apre una giocata con il titolo dell'incarico e il tag di sezione. Si comincia con un <b>tiro d'apertura</b>: un dado per il piano, uno per la preparazione, e il più alto stabilisce la posizione di partenza.</p><p>Ogni Stagione un Seguito può portare a termine <b>tre incarichi</b>. Gli altri giochi sono liberi: la vita di corte non si ferma mai.</p><h3>L'Ascesa e la Precedenza</h3><p>Ogni Corte ha un <b>orologio dell'Ascesa</b> da 12 spicchi. Un incarico riuscito lo fa avanzare di 1, uno brillante di 2; uno fallito in modo clamoroso lo fa tornare indietro. A fine Stagione, la Corte che ha riempito l'orologio sale di un posto nella <b>Precedenza</b> e scavalca quella sopra di lei; l'orologio riparte da zero.</p><p>La Precedenza attuale è sempre in prima pagina, sotto <i>La Precedenza</i>.</p><h3>La Stagione e i balli</h3><p>Ogni stagione dell'anno vero è una Stagione a corte. La Corte ospite la apre e la chiude con un ballo, narrato dallo staff: gli eventi dove si incontrano tutti, si combinano gli intrighi e si raccolgono gli Scandali. Le feste fisse sono:</p><div class=\"um-tw\"><table><thead><tr><th>Festa</th><th>Quando</th><th>Chi la ospita</th></tr></thead><tbody><tr><td>Il Solstizio d'Inverno</td><td>21 dicembre</td><td>Inverno</td></tr><tr><td>Nynsar, la festa della semina</td><td>20 marzo</td><td>Primavera</td></tr><tr><td>Calanmai</td><td>30 aprile</td><td>Primavera</td></tr><tr><td>Il Solstizio d'Estate</td><td>21 giugno</td><td>Estate</td></tr><tr><td>Il Ballo del Raccolto</td><td>22 settembre</td><td>Autunno</td></tr><tr><td>La Notte dei Veli</td><td>31 ottobre</td><td>Autunno</td></tr></tbody></table></div><h3>Corone</h3><p>La moneta di Prythian è la <b>corona</b> d'oro. I personaggi ne hanno qualcuna nella scheda; gli incarichi ne fanno guadagnare, i vizi e le cadute ne fanno perdere. A corte, però, valgono di più i <b>favori</b>: chi te ne deve uno è una moneta che nessuno può rubarti.</p>"}, {"id": "cuori", "num": "X", "t": "Cuori", "sub": "L'amore, il desiderio e il legame", "html": "<blockquote>A Valcorona si sposa per alleanza e si ama per rovina.</blockquote><h3>L'Amato</h3><p>Ogni personaggio può avere un <b>Amato</b> o un'<b>Amata</b>: la persona a cui pensa quando non dovrebbe. Può essere un altro personaggio (con il consenso del suo giocatore) o un personaggio dello staff. Se ne può avere uno solo alla volta; cambiarlo costa sempre qualcosa.</p><h3>L'orologio del cuore</h3><p>Ogni coppia ha un <b>orologio del cuore</b> da 6 spicchi. Avanza nelle scene in cui l'amore cresce: una confessione, un rischio corso per l'altro, una notte rubata. Si segna con il tag <i>[cuore +1]</i>.</p><p>Quando è pieno, il personaggio ottiene <b>3 Ardore</b> e l'orologio riparte. L'Ardore si spende così:</p><ul><li><b>+1 dado</b> quando agisci per l'Amato o al suo fianco;</li><li><b>togli 2 Tensione</b> passando una scena con lui o con lei;</li><li><b>resisti al posto suo</b> a una conseguenza, se sei nella scena.</li></ul><p>Se l'Ardore finisce mentre ne avresti bisogno, o se lo spendi per ferire l'Amato, nasce un <b>intreccio</b>: una complicazione romantica che lo staff (o l'altro giocatore) ti mette davanti.</p><h3>Il legame tra compagni</h3><p>Il legame è il destino, non una scelta. Per averlo serve che l'orologio del cuore di una coppia si sia riempito <b>tre volte</b> e il permesso dello staff. Una volta accettato, i compagni si sentono a distanza, possono parlarsi nella mente nelle emergenze e resistono l'uno per l'altra con +1 dado. Il legame non si spezza, nemmeno con un'altra persona. Per questo, a corte, fa così paura.</p>"}, {"id": "scheda", "num": "XI", "t": "La scheda", "sub": "Come presentarsi a corte", "html": "<blockquote>Chi non è nel Libro d'Oro, a Valcorona non esiste.</blockquote><p>La scheda si scrive in un messaggio solo, nella sezione <b>In attesa d'udienza</b>, copiando il modello qui sotto. Ogni riga ha il suo nome seguito dai due punti: il forum la legge e la trasforma in una pagina del Libro d'Oro. Il titolo della discussione è il <b>nome del personaggio</b>; la descrizione è la sua <b>Corte</b>.</p><ul><li>I punti delle azioni sono numeri da 0 a 4.</li><li>Le abilità si separano con una barra verticale ( | ).</li><li><i>Ritratto</i> è l'indirizzo di un'immagine verticale (almeno 300 pixel di larghezza).</li><li>Le sezioni lunghe (Aspetto, Carattere, Storia) possono andare a capo quante volte vuoi.</li></ul>[[modello]]<h3>Dopo l'approvazione</h3><p>Lo staff controlla la scheda, chiede eventuali correzioni nella discussione e, quando è tutto a posto, la sposta nel <b>Libro d'Oro</b> con il sigillo. Da quel momento il forum mostra il tuo ritratto e i tuoi numeri accanto a ogni messaggio di gioco.</p>"}];
  function wCorti() {
    return '<div class="um-bk-corti">' + CORTI.map(function (c) {
      return '<article class="um-bk-c" style="--c:' + c.col + ";--img:url('" + c.img + "')\"><div class=\"um-bk-ci\"><i></i><span>" + (c.tipo === "sole" ? "Corte del sole" : "Corte della stagione") + "</span></div>" +
        '<div class="um-bk-cb"><h4>' + esc(c.n) + '</h4><p class="um-bk-cm">« ' + esc(c.motto) + " »</p>" +
        "<dl><div><dt>Chi regna</dt><dd>" + esc(c.sig) + "</dd></div><div><dt>Forza</dt><dd><b>" + esc(c.forza) + "</b>: " + esc(c.ft) + "</dd></div>" +
        "<div><dt>La terra</dt><dd>" + esc(c.terra) + "</dd></div><div><dt>La magia</dt><dd>" + esc(c.magia) + "</dd></div>" +
        "<div><dt>A Valcorona</dt><dd>" + esc(c.ala) + "</dd></div><div><dt>Che cosa vuole</dt><dd>" + esc(c.vuole) + "</dd></div></dl></div></article>";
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
