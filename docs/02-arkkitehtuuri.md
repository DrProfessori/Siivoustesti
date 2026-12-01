# 02 – Arkkitehtuuri ja teknologiavalinnat

## Valinnat ja perustelut

| Valinta | Miksi |
|---|---|
| **Pelkkä HTML + CSS + JavaScript, ei kehystä** | Arvioija voi avata `index.html`:n suoraan ilman asennuksia, build-vaihetta tai palvelinta. Koko koodi on luettavissa 4 tiedostosta. |
| **Ei ulkoisia kirjastoja** | Ei riippuvuuspäivityksiä eikä toimitusketjuriskiä. Demo toimii myös ilman verkkoyhteyttä. |
| **Tila selaimen `localStorage`:ssa** | Tehtävänanto kieltää yhteydet oikeisiin järjestelmiin. Demo pysyy erillään kaikesta, ja muutokset säilyvät päivityksessä. Jos tallennus ei ole käytettävissä, tila pidetään muistissa. |
| **Logiikka, data, tila ja käyttöliittymä omissa tiedostoissaan** | Logiikkaa voi testata erikseen, ja käyttöliittymän voisi vaihtaa (esim. Reactiin) koskematta sääntöihin. |
| **Oikeustarkistus muutostoiminnoissa, ei vain napeissa** | Piilotettu nappi ei ole tietoturvaa. Testi `test_oikeudet_tarkistetaan_myos_logiikassa` varmistaa tämän. |
| **Kaikki käyttäjän teksti `esc()`-funktion kautta** | Estää XSS:n (testattu kommentilla ja käyttäjän nimellä). |
| **Pytest + Playwright** | Testit ajetaan oikeassa selaimessa kuten käyttäjä käyttäisi sovellusta. Pythonilla testit ovat luettavia myös ei-JS-kehittäjälle. |
| **GitHub Actions + test-raportit-haara** | Jokainen PR testataan automaattisesti, ja kaikkien ajojen raportit säilyvät historiana. |

## Tiedostot ja vastuut

```
index.html ──► logiikka.js ──► demodata.js ──► varasto.js ──► kayttoliittyma.js
               (säännöt)       (esimerkit)     (tila+toiminnot)  (näkymät)
```

- **`logiikka.js`** – puhtaat funktiot ilman DOMia: päivämäärät (ISO-viikot, kesäaika huomioitu), `OIKEUDET`,
  `tarkistaVuoro()` (virheet/varoitukset), `sijaisehdokkaat()`, `kattavuusaukot()`, `esc()`.
- **`varasto.js`** – jokainen muutos kulkee kaavalla **oikeus → syötteen tarkistus → muutos → lokikirjaus → tallennus**
  ja palauttaa `{ ok: true, ... }` tai `{ ok: false, virhe: "selkokielinen syy" }`.
- **`kayttoliittyma.js`** – `render()` piirtää näkymän tilasta. Napit käyttävät `data-toiminto`-attribuuttia ja yhtä
  delegoitua kuuntelijaa, ja lomakkeet `data-lomake`-attribuuttia. Reititys hoidetaan URL-hashilla (`#/vuorot`), joten
  selaimen Takaisin-nappi toimii.

## Tietomalli

```text
Kayttaja { id, tunnus, salasana*, nimi, rooli: tyonjohtaja|paallikko|tyontekija, maksimiTunnit, aktiivinen }
Kohde    { id, nimi, tyyppi, vari, osoite, ohje, kayntipaivat[0..6], oletusAika[alku,loppu], alueet[{id,nimi}] }
Vuoro    { id, tyontekijaId|null, kohdeId, pvm, alku, loppu, alueIdt[], huomio, vapautti|null, vapautusSyy }
Tehtava  { id, vuoroId|null, tekijaId|null, kohdeId, alueId, pvm, otsikko, kuvaus, kiireellinen,
           tila: avoin|tehty|estetty|kuitattu, luoja, kommentit[{tekijaId, teksti, tyyppi: kommentti|este|jarjestelma, aika}] }
Pyynto   { id, tyyppi: sairaus|vaihto, tyontekijaId, vuoroId, ehdotettuId, syy, alku, loppu,
           tila: uusi|odottaa|kuitattu|hyvaksytty|hylatty|peruttu, ratkaisija, ratkaistu, perustelu }
Loki     { aika, kayttajaId, teksti }
```
\* demossa selväkielisenä, ks. alla.

**Keskeinen suunnitteluratkaisu:** tehtävä viittaa vuoroon, ei suoraan henkilöön. Kun vuoron tekijä vaihtuu
(sairaus, vaihto, muokkaus), tehtävät siirtyvät automaattisesti, eikä mitään tarvitse kopioida.

## Tuotantoversio

Jos demosta tehtäisiin oikea tuote, muuttuisi ainakin tämä:

| Demossa | Tuotannossa |
|---|---|
| Data selaimessa | Palvelin + tietokanta (esim. PostgreSQL), REST/GraphQL-rajapinta |
| Salasanat selväkielisinä, tarkistus selaimessa | Tunnistautuminen palvelimella (esim. Entra ID / OAuth), salasanat hajautettuina, istuntotokenit |
| Oikeudet tarkistetaan JS:ssä | Samat säännöt palvelimella (selaimen tarkistus vain käytettävyyttä varten) |
| Ilmoitukset sovelluksen sisällä | Push-ilmoitus / tekstiviesti sijaiselle ja työnjohdolle |
| Yksi kieli | Monikielisyys (siivousalalla paljon eri kieliä puhuvia) |
| Ei tietosuojakäsittelyä | Sairauspoissaolot ovat terveystietoa → minimointi, säilytysajat, pääsynhallinta (GDPR) |

Logiikka (`logiikka.js`) on tehty niin, että sen voisi siirtää sellaisenaan Node.js-palvelimelle.
