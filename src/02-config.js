
  /* ======================================================================
     CONFIGURAZIONE: sezioni, foto, icone
     ====================================================================== */
  /* i numeri delle sezioni del forum (ForumFree): __SEZIONI__ li scrive build.py */
  var S = __SEZIONI__;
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
