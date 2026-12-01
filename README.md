# 🧽 Vuorovahti – siivousyrityksen vuorosuunnittelu ja työnjohto (demo)

[![Testit](https://github.com/DrProfessori/Siivoustesti/actions/workflows/testit.yml/badge.svg)](https://github.com/DrProfessori/Siivoustesti/actions/workflows/testit.yml)

## ▶ [Avaa demo selaimessa](https://drprofessori.github.io/Siivoustesti/) · [demo-kansio ja ohjeet](demo/)

**Tunnukset – salasana kaikille `testi`:** `pomo` (työnjohtaja) · `manager` (manager) · `tyontekija` (siivooja)

Selaimessa toimiva minidemo kuvitteelliselle siivousyritykselle (*Kiiltoapu Oy*).
Työnjohto suunnittelee viikon vuorot ja jakaa tehtävät kohteittain. Siivooja näkee oman viikkonsa,
kuittaa tehtävät ja ilmoittaa **poikkeukset** suoraan sovelluksesta:

- 🤒 **sairauspoissaolo**: vuorot vapautuvat heti, ja työnjohto valitsee sijaisen tarkistetusta ehdokaslistasta
- 🔁 **vuoronvaihtopyyntö**: työnjohtaja hyväksyy tai hylkää, ja järjestelmä tarkistaa, onko ehdotettu työkaveri vapaana
- ⛔ **”tehtävää ei voitu tehdä”**: pakollinen syy jää tehtävän alle kommentiksi tekijän nimellä ja kellonajalla, ja työnjohto siirtää tehtävän tai kuittaa sen

> **Kaikki tiedot ovat kuvitteellisia.** Demo ei ole yhteydessä mihinkään järjestelmään. Tiedot tallentuvat vain oman selaimen muistiin.

---

## 🚀 Kokeile

| Tapa | Ohje |
|---|---|
| **Demolinkki** | https://drprofessori.github.io/Siivoustesti/ (varalinkki: [raw.githack.com/…/demo/index.html](https://raw.githack.com/DrProfessori/Siivoustesti/main/demo/index.html)) |
| **Yksi tiedosto** | [`demo/index.html`](demo/index.html): lataa (Download raw file) ja tuplaklikkaa. Koko demo samassa tiedostossa. |
| **Koko projekti** | Code → Download ZIP → **Pura kaikki** (ei avata zipin sisältä) → avaa `app/index.html`. Asennuksia ei tarvita. |

### Demotunnukset (salasana kaikilla: `testi`)

| Tunnus | Henkilö | Rooli | Mitä kannattaa kokeilla |
|---|---|---|---|
| `pomo` | Sari Lindholm | 🟣 Työnjohtaja | Poikkeukset → käsittele vaihtopyyntö, valitse sijainen, käyttäjien luonti |
| `manager` | Jari Koskinen | 🔵 Manager | Työvuorot → lisää vuoro tyhjään soluun, kattamattoman käynnin paikkaus |
| `tyontekija` | Aino Virtanen | 🟢 Siivooja | Oma viikko, tehtävän kuittaus, ”Ei voitu tehdä”, sairauspoissaolo |
| `tyontekija2`–`5` | Mikael, Laura, Ville, Elina | 🟢 Siivooja | Muiden siivoojien näkymät |

Kirjautumissivulla on myös pikakirjautumisnapit ja **”Palauta demodata”**, joka palauttaa alkutilan.

### Suositeltu 3 minuutin kokeilu
1. Kirjaudu `tyontekija` → **🤒 Ilmoita sairauspoissaolo** tälle päivälle → kirjaudu ulos.
2. Kirjaudu `pomo` → valikossa **Poikkeukset (punainen laskuri)** → **Valitse sijainen**: varatut on estetty syineen, Laura on vapaa → valitse.
3. Kirjaudu `tyontekija3` (Laura) → **Työvuorot**: koulun vuoro ja sen tehtävät näkyvät nyt Lauralla.

---

## 🧭 Mitä demossa on

| Näkymä | Työnjohtaja | Manager | Siivooja |
|---|:-:|:-:|:-:|
| Yleiskatsaus (päivän tilanne, tunnusluvut) | ✓ | ✓ | ✓ oma |
| Työvuorot: oma viikko / kaikkien viikkotaulukko | ✓ muokkaus | ✓ muokkaus | ✓ katselu |
| Tehtävät kohteittain ja alueittain + kommentit | ✓ muokkaus | ✓ muokkaus | ✓ kuittaus omiin |
| Poikkeukset (avoimet vuorot, pyynnöt, estetyt tehtävät) | ✓ kaikki päätökset | ✓ sijaiset ja siirrot | – |
| Omat pyynnöt (sairaus, vaihto) | – | – | ✓ |
| Kohteet | ✓ lisäys | ✓ | ✓ |
| Käyttäjät ja roolit | ✓ | – | – |
| Tapahtumaloki | ✓ | ✓ | – |

Tarkempi määrittely: [docs/01-maarittely.md](docs/01-maarittely.md).

---

## 🧪 Testit

102 automaattista selaintestiä (pytest + Playwright): kirjautuminen jokaisella tunnuksella, navigointi, oikeudet,
vuorosuunnittelun tarkistukset, kaikki kolme poikkeustyönkulkua päästä päähän, XSS-suojaus, mobiilinäkymä
sekä **savutesti, joka painaa jokaista nappia jokaisessa näkymässä jokaisella roolilla**.

```bash
pip install -r requirements-dev.txt
python -m playwright install chromium
python -m pytest
```

Raportti syntyy kansioon `reports/<aikaleima>/raportti.html` (sekä `reports/viimeisin/`).
GitHub Actions ajaa testit jokaisessa pull requestissa ja arkistoi **jokaisen ajon raportin pysyvästi**
haaraan [`test-raportit`](../../tree/test-raportit). Lisätietoa: [docs/03-testaus.md](docs/03-testaus.md).

---

## 📁 Rakenne

```
app/                      Sovellus (avaa index.html) – ei build-vaihetta, ei riippuvuuksia
  index.html
  css/vuorovahti.css      Ulkoasu: värimuuttujat, roolien ja kohteiden värit
  js/logiikka.js          Puhdas logiikka: päivämäärät, oikeudet, tarkistukset, sijaisehdokkaat
  js/demodata.js          Kuvitteellinen esimerkkidata (suhteessa tähän päivään)
  js/varasto.js           Tila + kaikki muutostoiminnot (oikeus → tarkistus → muutos → loki → tallennus)
  js/kayttoliittyma.js    Näkymät, modaalit ja tapahtumat
tests/                    Pytest + Playwright -testit ja raporttien muodostus (conftest.py)
demo/                     Yhden tiedoston demo (rakennetaan: python tyokalut/rakenna_demo.py) + linkit ja ohjeet
tyokalut/                 Apuskriptit (demon rakennus, raporttiarkiston hakemisto)
docs/                     Määrittely, arkkitehtuuri, testaus, AI-työskentely, palautusteksti, tehtävälista
.github/workflows/        testit.yml (testit + arkisto), julkaisu.yml (GitHub Pages)
AGENTS.md                 Säännöt tekoälyavustajille (Claude, Codex, Copilot)
```

## 📚 Dokumentaatio

| Tiedosto | Sisältö |
|---|---|
| [docs/01-maarittely.md](docs/01-maarittely.md) | Ongelma, käyttäjät, työnkulut, poikkeustilanteet, rajaukset |
| [docs/02-arkkitehtuuri.md](docs/02-arkkitehtuuri.md) | Teknologiavalinnat ja perustelut, tietomalli |
| [docs/03-testaus.md](docs/03-testaus.md) | Testien ajaminen, kattavuus, raporttien arkisto |
| [docs/04-ai-tyoskentely.md](docs/04-ai-tyoskentely.md) | Miten tekoälyä käytettiin ja miten työ tarkistetaan |
| [docs/05-palautus.md](docs/05-palautus.md) | Valmis palautusteksti työnantajalle + julkaisuohje |
| [docs/TEHTAVAT.md](docs/TEHTAVAT.md) | Missä mennään, keskeneräiset asiat, jatkoideat |

## 🔐 Tietoturva (demo)

Demo toimii kokonaan selaimessa ilman palvelinta, joten **kirjautuminen on vain demonstraatio**.
Salasanat ovat selaimen muistissa selväkielisinä, eikä niitä saa koskaan käyttää oikeassa järjestelmässä.
Oikeassa tuotteessa tunnistautuminen ja oikeustarkistukset tehtäisiin palvelimella (ks. [docs/02-arkkitehtuuri.md](docs/02-arkkitehtuuri.md#tuotantoversio)).
Käyttöliittymä suojaa kuitenkin käyttäjän syöttämän tekstin (XSS), ja oikeudet tarkistetaan myös logiikkakerroksessa, ei vain piilottamalla napit.
