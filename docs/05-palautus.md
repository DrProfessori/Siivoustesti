# 05 – Palautus työnantajalle

## A. Ennen palautusta: julkaise demolinkki (kerran)

Valitse yksi:

**Vaihtoehto 1: GitHub Pages (suositus, jos repo on julkinen)**
1. Tee reposta julkinen: *Settings → General → Danger Zone → Change visibility → Public*
   (tarpeen, koska arvioijat tarvitsevat myös lähdekoodilinkin; yksityisen repon Pages vaatii maksullisen tilin).
2. *Settings → Pages → Build and deployment → Source:* **GitHub Actions**.
3. *Actions → Julkaisu (GitHub Pages) → Run workflow*.
4. Demo aukeaa osoitteessa `https://drprofessori.github.io/Siivoustesti/`.

**Vaihtoehto 2: Cloudflare Pages** (sama tapa kuin TalousC:ssä, repo voi pysyä yksityisenä)
- *Workers & Pages → Create → Pages → Connect to Git* → valitse repo → *Build output directory:* `app` → Deploy.
- Lähdekoodi annetaan silloin ZIP-tiedostona: GitHub → *Code → Download ZIP*.

## B. Palautusteksti (kopioi ja täydennä linkit)

---

**Demolinkki:** https://drprofessori.github.io/Siivoustesti/
**Tunnukset (vain demoon):** `pomo` / `testi` (työnjohtaja) · `paallikko` / `testi` (vuoropäällikkö) · `tyontekija` / `testi` (siivooja)
Kirjautumissivulla on myös pikakirjautumisnapit kaikille seitsemälle demohenkilölle ja nappi demodatan palauttamiseen.

**Lähdekoodi:** https://github.com/DrProfessori/Siivoustesti (käynnistysohje README:ssä: avaa `app/index.html`, asennuksia ei tarvita)

**Ratkaistu ongelma.** Siivousyrityksessä vuorot, tehtävät ja poikkeukset hoidetaan usein Excelillä ja puhelimella,
jolloin sairastumiset, vaihtotarpeet ja tekemättä jääneet työt hukkuvat viesteihin. Vuorovahti kokoaa ne
yhteen näkymään roolin mukaan. Siivooja näkee oman viikkonsa kohteineen ja tehtävineen, ja työnjohto näkee
kaikki ratkaisua vaativat asiat yhdellä Poikkeukset-sivulla.

**Työnkulku ja poikkeukset.** Perustyönkulku: vuorosuunnittelu → tehtävät kohteittain ja alueittain → siivooja kuittaa.
Poikkeuksia on kolme, ja kaikki toimivat päästä päähän:
(1) *sairauspoissaolo* vapauttaa vuorot heti, ja sijainen valitaan listasta, joka tarkistaa päällekkäiset vuorot,
sairaudet ja viikkotunnit. Tehtävät siirtyvät sijaiselle automaattisesti.
(2) *vuoronvaihtopyyntö*: työnjohtaja hyväksyy ehdotetulle tai muulle vapaalle tai hylkää perustellen.
(3) *”tehtävää ei voitu tehdä”*: pakollinen syy tallentuu tekijän nimellä ja ajalla, ja työnjohto siirtää tai kuittaa tehtävän.
Lisäksi vuorosuunnittelu estää päällekkäiset vuorot, varoittaa tuntirajan ylityksestä ja näyttää kohteiden kattamattomat käyntipäivät.

**Tärkeimmät valinnat.** Puhdas HTML/CSS/JS ilman kehyksiä ja riippuvuuksia, jotta demo aukeaa suoraan tiedostona.
Data on kuvitteellista ja vain selaimen muistissa, joten yhteyksiä oikeisiin järjestelmiin ei ole. Logiikka, tila ja
käyttöliittymä ovat erillään. Oikeudet tarkistetaan muutostoiminnoissa, ei vain piilottamalla nappeja.
Tehtävät on sidottu vuoroon, joten tekijän vaihtuessa ne seuraavat automaattisesti.

**Testaus.** 97 automaattista selaintestiä (pytest + Playwright): kaikki työnkulut ja poikkeukset päästä päähän,
oikeudet, syötteiden tarkistukset, XSS-suoja, mobiilinäkymä sekä savutesti, joka painaa jokaista nappia jokaisella
roolilla. GitHub Actions ajaa testit jokaisessa muutoksessa ja arkistoi jokaisen ajon raportin pysyvästi.

**Keskeneräistä / rajauksia.** Ei palvelinta: eri käyttäjien muutokset näkyvät vain samassa selaimessa, ja kirjautuminen
on demonstraatio (salasanat selaimessa). Yön yli menevät vuorot ja ilmoitukset tekstiviestillä puuttuvat.
Tuotantoversion muutokset on kuvattu dokumentaatiossa (docs/02-arkkitehtuuri.md).

**Ajankäyttö ja työtapa.** [täydennä oma arviosi]. Toteutuksessa käytettiin tekoälyavustajaa (Claude).
Työtapa ja laadunvarmistus on kuvattu tiedostossa docs/04-ai-tyoskentely.md.

---
