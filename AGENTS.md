# Ohje tekoälyavustajille (Claude, ChatGPT/Codex, Copilot …)

Tämä repo on **Vuorovahti**: selaimessa toimiva minidemo siivousyrityksen vuorosuunnitteluun ja työnjohtoon.
Se on työnhakutehtävä, joten **laatu, selkeys ja toimivuus ovat tärkeämpiä kuin määrä**.
Omistaja on DrProfessori (sähkö- ja automaatiotekniikan insinööri, ei web-koodari). Selitä asiat selkokielellä.

Lue ensin: `README.md`, `docs/01-maarittely.md` ja `docs/TEHTAVAT.md` (missä työ on menossa).

---

## 1. Ehdottomat säännöt

1. **Älä koskaan pushaa tai committaa suoraan `main`-haaraan.** Tee aina oma haara ja pull request.
   - Haaran nimi: `claude/<aihe>`, `codex/<aihe>` tai `copilot/<aihe>` (esim. `claude/vuoron-kopiointi`).
   - **Omistaja tarkistaa ja yhdistää jokaisen PR:n itse.** Älä yhdistä (merge) PR:ää itse.
2. **Älä tee mitään omin päin, mitä ei ole pyydetty.** Jos huomaat parannettavaa, ehdota sitä PR:n kuvauksessa
   tai vastauksessasi, mutta älä toteuta sitä samassa PR:ssä.
3. **Aja testit ennen PR:ää:** `python -m pytest`. Kaikkien pitää mennä läpi. Jos jokin ei mene, kerro se PR:ssä.
4. **Jokaiselle uudelle toiminnolle tai korjatulle bugille lisätään testi** kansioon `tests/`.
5. **Ei oikeita henkilötietoja**, salasanoja, avaimia tai sähköpostiosoitteita mihinkään tiedostoon.
   Kaikki data on kuvitteellista (`app/js/demodata.js`). Demosalasana `testi` on sallittu.
6. **Älä poista tai muuta olemassa olevia testejä**, jotta ne menisivät läpi. Jos testi on oikeasti väärä, perustele muutos PR:ssä.
7. **Älä lisää riippuvuuksia sovellukseen** (`app/`). Sovelluksen pitää aueta tiedostona ilman asennuksia tai build-vaihetta.
8. Kirjoita kaikki **suomeksi**: käyttöliittymä, commitit, PR:t ja dokumentaatio.

## 2. Tarkista aina

Ennen PR:ää käy läpi:

- [ ] `python -m pytest` → kaikki läpi (raportti: `reports/viimeisin/raportti.html`)
- [ ] Avaa `app/index.html` selaimessa ja katso muutos omin silmin kaikilla rooleilla, joita se koskee
- [ ] Toimiiko puhelinleveydellä (n. 390 px)?
- [ ] Onko käyttäjän syöttämä teksti suojattu `esc()`-funktiolla?
- [ ] Tarkistetaanko oikeus `varasto.js`:ssä (ei pelkästään piilottamalla nappia)?
- [ ] Onko dokumentaatio päivitetty (README, `docs/`, `docs/TEHTAVAT.md`)?

## 3. Arkkitehtuuri lyhyesti

| Tiedosto | Tehtävä | Sääntö |
|---|---|---|
| `app/js/logiikka.js` | Puhdas logiikka: päivämäärät, oikeudet, tarkistukset | Ei DOM-viittauksia. Oikeudet määritellään vain `OIKEUDET`-taulukossa. |
| `app/js/demodata.js` | Kuvitteellinen data | Data luodaan suhteessa "tähän päivään". |
| `app/js/varasto.js` | Kaikki tilan muutokset | Järjestys: oikeus → tarkistus → muutos → loki → tallennus. Palauttaa `{ok, virhe}`. |
| `app/js/kayttoliittyma.js` | Näkymät ja tapahtumat | Napit: `data-toiminto` + `TOIMINNOT`-taulukko. Lomakkeet: `data-lomake`. Testejä varten `data-testid`. |
| `app/css/vuorovahti.css` | Ulkoasu | Värit `--vv-`-muuttujina. Selkeät lokerot: taulukoissa reunat, otsikkorivi ja raidat. |

Ulkoasun periaate (omistajan toive): **kaiken pitää erottua selvästi.** Rooleilla, kohteilla ja tiloilla on omat värinsä,
taulukoissa on reunaviivat, ja jokainen asia on omassa laatikossaan. Ei yksivärisiä taulukoita ilman viivoja.

## 4. Testit

- Testit: `tests/test_XX_*.py`, yhteiset apurit: `tests/conftest.py` (`apu.kirjaudu`, `apu.mene`, `apu.tila`).
- Testipäivä on lukittu: `?paiva=2026-12-02` (keskiviikko, viikko 49).
- Jokaisen testin ensimmäinen docstring-rivi näkyy raportissa, joten kirjoita se selkokielellä.
- JS-virhe sivulla kaataa testin automaattisesti.
- Raportit: paikallisesti `reports/`, GitHubissa haara `test-raportit` (kaikki ajot säilyvät).

## 4b. Demotiedosto

Kun muutat `app/`-kansiota, aja `python tyokalut/rakenna_demo.py`, joka päivittää `demo/index.html`:n (koko demo yhtenä tiedostona). Testi huomauttaa, jos se unohtuu.

## 5. Istunnon lopuksi

Päivitä `docs/TEHTAVAT.md`: mitä tehtiin, mihin jäätiin ja mitä on seuraavaksi. Seuraava istunto (ihminen tai tekoäly) jatkaa siitä.

## 6. PR:n kuvaus

Käytä pohjaa `.github/pull_request_template.md`. Kerro lyhyesti: mitä muuttui, miksi, miten testattu,
ja mainitse, jos jotain jäi kesken tai vaatii omistajan päätöksen.
