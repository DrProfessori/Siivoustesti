# 01 – Projektin määrittely

## Tehtävänanto (työnantajalta)

> Rakenna selaimessa kokeiltava minidemo, joka helpottaa siivousyrityksen vuorosuunnittelua tai päivittäistä työnjohtoa.
> Toteuta vähintään yksi toimiva työnkulku ja siihen liittyvän poikkeustilanteen käsittely. Lisää kuvitteelliset
> esimerkkitiedot. Käytä erillistä demoympäristöä: ei oikeita henkilötietoja, luottamuksellista aineistoa tai yhteyksiä
> oikeisiin yritysjärjestelmiin. Arvioimme hyödyllisyyttä, toimivuutta, selkeyttä ja teknistä laatua.

## Ratkaistava ongelma

Siivousyrityksen työnjohto pyörittää usein vuoroja Excelillä, WhatsApp-ryhmillä ja puhelinsoitoilla. Silloin:

1. **Siivooja ei näe yhdestä paikasta**, missä hän on milloinkin ja mitä kohteessa pitää tehdä.
2. **Poikkeukset hukkuvat viesteihin:** sairastuminen aamulla klo 5, lukittu ovi tai vaihtotarve.
   Työnjohto joutuu soittelemaan sijaisia tietämättä, kuka on oikeasti vapaana.
3. **Tekemättä jääneet työt unohtuvat**, koska syy ja tieto siitä, kuka asian ilmoitti, eivät tallennu mihinkään.

Vuorovahti kokoaa vuorot, tehtävät ja poikkeukset yhteen näkymään roolin mukaan.

## Käyttäjät ja roolit

| Rooli | Kuka | Tarve |
|---|---|---|
| 🟣 **Työnjohtaja** | Vastaa koko toiminnasta | Näkee kaiken ja tekee lopulliset päätökset (vaihtopyynnöt, sairauspoissaolojen kuittaus, käyttäjät, kohteet) |
| 🔵 **Manager** (vuoropäällikkö) | Avustaa työnjohtajaa | Suunnittelee vuorot, jakaa tehtävät, valitsee sijaiset ja siirtää estettyjä tehtäviä |
| 🟢 **Siivooja** | 5 kenttätyöntekijää | Näkee oman viikon ja tehtävät, kuittaa tehdyt, ilmoittaa poikkeukset; voi katsoa myös muiden vuorot |

Oikeudet on määritelty yhdessä paikassa (`app/js/logiikka.js` → `OIKEUDET`) ja tarkistetaan jokaisessa
muutostoiminnossa (`varasto.js`), ei vain käyttöliittymässä.

## Kuvitteellinen ympäristö

- **Yritys:** Kiiltoapu Oy
- **Kohteet (5):** Koivurinteen koulu, Satamakadun toimistotalo, Päiväkoti Pikkumetsä, Terveysasema Lehtola,
  Kauppakeskus Kide. Jokaisella kohteella on alueet (esim. koulussa *Luokat ja käytävät*, *WC- ja pesutilat*,
  *Ruokala*, *Liikuntasali*), käyntipäivät, tavallinen siivousaika ja oma värinsä.
- **Henkilöt (7):** 1 työnjohtaja, 1 manager, 5 siivoojaa. Eri siivoojilla on eri kohteita ja
  eri alueita samassa kohteessa (esim. koulussa Aino tekee luokat, Mikael WC:t, ruokalan ja salin).
- **Vuorot:** edellinen, kuluva ja seuraava viikko luodaan suhteessa tähän päivään, joten demossa näkyy aina ajantasainen viikko.
- **Valmiit poikkeukset:** yksi odottava vaihtopyyntö, yksi tehtävä, jota ei voitu tehdä, ja yksi kattamaton käynti ensi viikolla.

## Työnkulut

### Perustyönkulku: vuorosuunnittelu → tehtävät → kuittaus
1. Manager lisää vuoron (henkilö, kohde, päivä, aika, alueet). Tyhjän solun klikkaus esitäyttää henkilön ja päivän.
2. Vuoroon liitetään tehtävät. Perustehtävät tulevat alueittain, ja lisätehtäviä voi lisätä (myös kiireellisenä).
3. Siivooja näkee oman viikkonsa päiväkortteina: kohde, osoite, alueet ja tehtävälista.
4. Siivooja kuittaa tehtävät tehdyiksi, ja työnjohto näkee edistymisen (esim. *2 / 3*) viikkotaulukossa ja yleiskatsauksessa.

### Poikkeus 1: sairauspoissaolo
1. Siivooja ilmoittaa poissaolon (alku–loppu, valinnainen viesti; terveystietoja ei kysytä).
2. Kaikki hänen vuoronsa ajalta **vapautuvat heti** ja näkyvät työnjohdolle punaisina avoimina vuoroina.
   Laskuri näkyy valikossa.
3. Työnjohto avaa **sijaisehdokkaat**: järjestelmä tarkistaa jokaisen siivoojan kohdalla päällekkäiset vuorot,
   sairauspoissaolot ja viikkotuntirajan. Vapaat ovat ensin, ja vähiten tunteja tehnyt on ylimpänä. Varattuja ei voi valita.
4. Sijaisen valinnan jälkeen **vuoron tehtävät siirtyvät automaattisesti** sijaiselle.
5. Työnjohtaja kuittaa ilmoituksen vastaanotetuksi.

### Poikkeus 2: vuoronvaihtopyyntö
1. Siivooja avaa vuoronsa → **Pyydä vaihtoa** → kirjoittaa syyn ja ehdottaa halutessaan työkaveria (✓/✗ = vapaana vai ei).
2. Työnjohtaja hyväksyy (ehdotetulle, muulle vapaalle tai jättää avoimeksi) tai hylkää. Hylkäys vaatii perustelun.
3. Siivooja näkee päätöksen, päättäjän nimen ja perustelun omissa pyynnöissään. Odottavan pyynnön voi perua.

### Poikkeus 3: tehtävää ei voitu tehdä
1. Siivooja valitsee tehtävästä **⛔ Ei voitu tehdä** ja syyn (pikavalinnat + oma teksti, pakollinen).
2. Syy tallentuu tehtävän alle punaisena kommenttina **siivoojan nimellä, roolilla ja kellonajalla**.
3. Tehtävä näkyy Poikkeukset-näkymässä. Työnjohto joko **siirtää sen uudelle päivälle** (ja tiettyyn vuoroon)
   tai **kuittaa**, ettei sitä tehdä. Molemmista jää järjestelmäkommentti.

### Muut poikkeus- ja virhetilanteet, jotka käsitellään
| Tilanne | Käsittely |
|---|---|
| Päällekkäinen vuoro samalle henkilölle | Estetään, ja virhe kertoo, missä henkilö on jo |
| Vuoro sairauspoissaololla olevalle | Estetään |
| Loppuaika ennen alkua / ei alueita | Estetään |
| Viikkotuntiraja ylittyy | Varoitus, tallennus vaatii ”Tallenna silti” |
| Vuoro päivälle, jolloin kohteessa ei siivota / menneisyyteen / ilman tekijää | Varoitus |
| Kohteen käyntipäivä ilman vuoroa | Näytetään ”Kattamatta”-rivinä, ja yhdellä klikkauksella voi lisätä vuoron |
| Tyhjä kommentti, liian lyhyt syy, hylkäys ilman perustelua | Estetään selkeällä viestillä |
| Sairauspoissaolo päällekkäin aiemman kanssa / yli 14 pv / liian vanha | Estetään |
| Kaksi vaihtopyyntöä samaan vuoroon | Estetään |
| Käytöstä poistettu tunnus | Ei pääse kirjautumaan |
| Selaimen tallennus rikki | Demodata luodaan uudelleen, sovellus ei kaadu |

## Rajaukset (tietoisesti jätetty pois demosta)

- Ei palvelinta: data on yhden selaimen muistissa. Eri käyttäjät näkevät toistensa muutokset vain samassa selaimessa.
- Yön yli menevät vuorot (esim. 22–06) eivät ole tuettuja.
- Ei ilmoituksia sähköpostilla / tekstiviestillä, ei toistuvien vuorojen pohjia, ei tuntikirjanpitoa palkanlaskentaan.

Nämä on kirjattu jatkokehitykseksi: [TEHTAVAT.md](TEHTAVAT.md).
