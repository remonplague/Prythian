# Prythian · la corte sotto la Montagna

Skin, motore e manuale del forum **Prythian** su ForumFree: [prythianprovegdr.forumfree.it](https://prythianprovegdr.forumfree.it) (prima gdrtentativi).
Gioco di ruolo play by forum in un universo alternativo di *A Court of Thorns and Roses*, senza personaggi canonici.
Codice di Skylark. Il forum carica i file da qui tramite jsDelivr, sempre con il codice di un commit preciso.

## Il mondo in breve

Anno 487 della Montagna. I Daglan, i tiranni venuti da un altro cielo, sono stati cacciati a Hybern con il Calderone.
Nella loro reggia, sotto la Montagna al centro di Prythian, regnano l'Alto Re Caedan e l'Alta Regina Ysolde, e ogni Corte
deve tenerci una delegazione: una Versailles fatata dove le Corti non si fanno la guerra, si fanno la corte.
Otto Corti: Primavera, Estate, Autunno, Inverno (le stagioni) e Alba, Giorno, Crepuscolo, Notte (il sole).
Sistema: *Court of Blades* (Forged in the Dark) adattato, con le vocazioni avanzate riscritte come **High-Made** e **Cauldron-Made**.

## L'identità: ossidiana e oro

La Galleria degli Specchi sotto la montagna. Nero d'ossidiana (tema "Ossidiana") o avorio alla luce delle candele
(tema "Candele"), oro a lamina, foto in bianco e nero che prendono il colore della Corte al passaggio.
La luce dei lampadari cambia con l'ora vera: rosa all'alba, oro di giorno, viola al crepuscolo, argento di notte.
La Corte ospite cambia con la stagione vera. Caratteri: Monsieur La Doulaise (calligrafia), Bodoni Moda (titoli),
Newsreader (lettura), Tenor Sans (etichette). Cornici, lampadario e stelle a otto punte sono disegnati nel codice.

## I file

| File | Che cosa fa |
| --- | --- |
| `um-boot.js` | Si carica per primo: tema, ora della Montagna, porte chiuse per chi non ha un account. |
| `um.js` | Il motore: barra e Carnet, prima pagina (Galleria degli Specchi, almanacco, Gazzetta di Velluto, Precedenza, sale, ospiti), testate delle sale, Libro d'Oro e schede, giocate con dadi, Tensione, ferite e orologi, il Ventaglio dei tag, il Cerimoniale. |
| `um.css` | La grafica, anche delle pagine di ForumFree (profilo, messenger, editor, utenti, ricerca). |
| `src/` | I sorgenti: `tools/build.py` li unisce in `um.js` e `um.css`. |
| `content/cerimoniale.md` | Il manuale, in italiano: lo script lo trasforma nel libro. |
| `forumfree/` | I riquadri HTML ("in cima" e "homepage") e la base per "Colori e stili". |

## Chi vede il sito

Tutte le sezioni sono invisibili e chiuse a visitatori e utenti: le vede solo lo staff.
Chi non ha un account vede il portone chiuso della Montagna.

## Aggiornare

1. Cambiare i sorgenti e lanciare `python3 tools/build.py`.
2. Caricare `um.js`, `um.css`, `um-boot.js` su GitHub.
3. Scrivere il codice del nuovo commit nel riquadro "in cima" al posto del vecchio (tre volte).

## Crediti

*A Court of Thorns and Roses* © Sarah J. Maas: gioco amatoriale e non ufficiale. Sistema adattato (in parole nostre) da
*Court of Blades* di A Couple of Drakes, un gioco *Forged in the Dark* basato su *Blades in the Dark* di John Harper (One Seven Design), licenza CC BY 3.0.
Foto da Unsplash (licenza Unsplash); le immagini delle Corti vengono dal vecchio forum di prova (Pinterest).
