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

## L'identità: nero, avorio e un filo di rosa

Impaginazione da rivista notturna, sulla stessa linea di *Oltre la Foschia* e *Cronache dei Sette Regni*:
binario di icone a sinistra, barra piatta, copertina a tutto schermo, capitoli con grandi numeri romani,
mosaici di foto in bianco e nero, testate delle sale con un pannello informativo, giocate con il ritratto incorniciato.
Fondo nero, testo avorio, un rosa antico (#e0738d) per quello che è vivo; ogni Corte porta il suo colore solo nei dettagli.
Tema scuro "Ossidiana" e tema chiaro "Candele". Caratteri: Playfair Display (titoli), Source Serif 4 (lettura),
IBM Plex Mono (etichette), Source Sans 3. Lo stemma (una stella sopra la città tra due montagne) è disegnato nel codice.

## I file

| File | Che cosa fa |
| --- | --- |
| `um-boot.js` | Si carica per primo: tema, ora di Valcorona, porte chiuse per chi non ha un account. |
| `um.js` | Il motore: barra, Carnet e ricerca (Ctrl K), binario di icone, prima pagina (copertina, striscia della città, Dal Trono e ultime giocate, i capitoli: Vestibolo, Libro d'Oro con i volti, Valcorona, le otto Corti in ordine di Precedenza, Oltre Prythian), testate delle sale, Libro d'Oro e schede, giocate con dadi, Tensione, ferite e orologi, il riepilogo della scena, il Ventaglio dei tag, il Cerimoniale. |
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
