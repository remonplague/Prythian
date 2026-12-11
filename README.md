# Prythian · Valcorona, la città tra le montagne

Skin, motore e manuale del forum **Prythian** su ForumFree: [prythianprovegdr.forumfree.it](https://prythianprovegdr.forumfree.it) (prima gdrtentativi).
Gioco di ruolo play by forum in un universo alternativo di *A Court of Thorns and Roses*, senza personaggi canonici.
Codice di Skylark. Il forum carica i file da qui tramite jsDelivr, sempre con il codice di un commit preciso.

## Il mondo in breve

Anno 487 del Patto. I Daglan, i tiranni venuti da un altro cielo, sono stati cacciati a Hybern con il Calderone.
La loro reggia era scavata in una montagna al centro di Prythian: i vincitori l'hanno aperta, e nella valle ai suoi piedi
è cresciuta **Valcorona**, la città tra le montagne. In alto la Reggia dell'Alto Re Caedan e dell'Alta Regina Ysolde,
sulle terrazze la Città Alta con i palazzi delle otto Corti, lungo il fiume la Città Bassa: una Versailles fatata
grande come una città, dove le Corti non si fanno la guerra, si fanno la corte.
Otto Corti: Primavera, Estate, Autunno, Inverno (le stagioni) e Alba, Giorno, Crepuscolo, Notte (il sole).
Sistema: *Court of Blades* (Forged in the Dark) adattato, con le vocazioni avanzate riscritte come **High-Made** e **Cauldron-Made**.

## L'identità: notte calda e lanterne

Valcorona di notte: bruni caldi, oro morbido, un rosso brace per quello che è vivo (nuovi messaggi, chi è online, i riepiloghi).
Tema scuro "Ossidiana" e tema chiaro "Candele". Dietro la pagina la foto della valle e il parquet a losanghe della Reggia.
Il colore dell'ora cambia con l'ora vera (rosa all'alba, oro di giorno, ambra al crepuscolo, argento di notte),
la Corte ospite con la stagione vera. Caratteri: Monsieur La Doulaise (calligrafia), Bodoni Moda (titoli),
Newsreader (lettura), Tenor Sans (etichette). Lo stemma (una stella sopra la città tra due montagne) è disegnato nel codice.

## I file

| File | Che cosa fa |
| --- | --- |
| `um-boot.js` | Si carica per primo: tema, ora di Valcorona, porte chiuse per chi non ha un account. |
| `um.js` | Il motore: barra, Carnet e ricerca (Ctrl K), prima pagina (almanacco, bollettino, ultime attività, chi è in città, ultimi arrivi, le otto Corti in ordine di Precedenza, la città), testate delle sale, Libro d'Oro e schede, giocate con dadi, Tensione, ferite e orologi, il riepilogo della scena, il Ventaglio dei tag, il Cerimoniale. |
| `um.css` | La grafica, anche delle pagine di ForumFree (profilo, messenger, editor, utenti, ricerca). |
| `src/` | I sorgenti: `tools/build.py` li unisce in `um.js` e `um.css`. |
| `content/cerimoniale.md` | Il manuale, in italiano: lo script lo trasforma nel libro. |
| `forumfree/` | I riquadri HTML ("in cima" e "homepage") e la base per "Colori e stili". |

## Chi vede il sito

Tutte le sezioni sono invisibili e chiuse a visitatori e utenti: le vede solo lo staff.
Chi non ha un account vede le porte chiuse di Valcorona.

## Aggiornare

1. Cambiare i sorgenti e lanciare `python3 tools/build.py`.
2. Caricare `um.js`, `um.css`, `um-boot.js` su GitHub.
3. Scrivere il codice del nuovo commit nel riquadro "in cima" al posto del vecchio (tre volte).

## Crediti

*A Court of Thorns and Roses* © Sarah J. Maas: gioco amatoriale e non ufficiale. Sistema adattato (in parole nostre) da
*Court of Blades* di A Couple of Drakes, un gioco *Forged in the Dark* basato su *Blades in the Dark* di John Harper (One Seven Design), licenza CC BY 3.0.
Foto da Unsplash (licenza Unsplash); le immagini delle Corti vengono dal vecchio forum di prova (Pinterest).
