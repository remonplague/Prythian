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
