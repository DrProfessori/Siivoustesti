# 03 – Testaus

## Testien ajaminen omalla koneella

```bash
pip install -r requirements-dev.txt          # pytest + playwright
python -m playwright install chromium        # selain testeille (kerran)
python -m pytest                             # kaikki testit (~45 s)
python -m pytest tests/test_05_poikkeukset.py -v   # yksi tiedosto, tarkempi tuloste
NAYTA_SELAIN=1 python -m pytest -k sairaus   # näe selain testin aikana (Windows PowerShell: $env:NAYTA_SELAIN=1)
```

Testit avaavat `app/index.html`:n suoraan tiedostona. Julkaistun demon voi testata asettamalla
`BASE_URL=https://.../index.html`.

## Mitä testataan (102 testiä)

| Tiedosto | Testejä | Sisältö |
|---|---:|---|
| `test_01_kirjautuminen.py` | 14 | Jokainen demotunnus, väärä salasana, tyhjät kentät, ä/ö-tunnus, pikakirjautumisnapit, uloskirjautuminen, istunnon säilyminen |
| `test_02_navigointi_ja_oikeudet.py` | 12 | Valikko roolin mukaan, jokainen näkymä + Takaisin-nappi, kielletyt osoitteet, muokkausnapit piilossa, oikeustarkistus logiikassa |
| `test_03_tyovuorot.py` | 12 | Oma viikko / kaikkien vuorot, viikkoselaus, vuoron tiedot, lisäys, päällekkäisyys, ajat, alueet, tuntiraja-varoitus, sairaan estäminen, muokkaus, poisto, kattamaton käynti |
| `test_04_tehtavat.py` | 8 | Suodattimet, lisäys vuoroon → näkyy tekijälle, pakollinen otsikko, kuittaus, kommentti allekirjoituksella, tyhjä kommentti, muokkaus ja poisto |
| `test_05_poikkeukset.py` | 9 | **Sairauspoissaolo päästä päähän** (ilmoitus → avoin vuoro → sijaisen valinta → kuittaus → sijainen näkee), sen tarkistukset, **vaihtopyyntö** (hyväksyntä, hylkäys, avoimeksi jättäminen, peruminen), **”ei voitu tehdä”** → siirto / kuittaus |
| `test_06_kayttajat_ja_kohteet.py` | 8 | Uusi käyttäjä kirjautuu ja näkyy suunnittelussa, tunnusten tarkistukset, roolin vaihto, käytöstä poisto, uusi kohde, loki |
| `test_07_logiikka.py` | 7 | Yksikkötestit: päivämäärät (vuodenvaihde, kesäaika, ISO-viikko), ajat, oikeudet, sijaisehdokkaat, kattavuus, varoitukset, `esc()` |
| `test_08_tallennus_ja_turvallisuus.py` | 9 | Tallennuksen säilyminen, demodatan palautus, rikkinäinen tallennus, XSS (kommentti, nimi), Esc/taustaklikkaus, näppäimistökirjautuminen, mobiili 390 px |
| `test_10_demotiedosto.py` | 5 | Yhden tiedoston demo on ajan tasalla, toimii yksinään kopioituna, kirjautumissivun tunnusohje, README:n demolinkki |
| `test_09_kaikki_napit.py` | 18 | **Savutesti:** jokainen erilainen nappi jokaisessa näkymässä jokaisella roolilla painetaan puhtaasta tilasta |

Kaikille testeille yhteistä (`conftest.py`):
- Jokainen testi alkaa puhtaasta selaimesta (tyhjä tallennus).
- ”Tänään” on lukittu päivään **2026-12-02** URL-parametrilla `?paiva=`, joten tulokset eivät riipu ajopäivästä.
- **Mikä tahansa JavaScript-virhe tai konsolivirhe sivulla kaataa testin**, vaikka itse tarkistukset menisivät läpi.
- Epäonnistuneesta testistä otetaan kuvakaappaus raporttiin.

## Raportit

Jokainen ajo kirjoittaa kansion `reports/<aikaleima>/`:

| Tiedosto | Sisältö |
|---|---|
| `raportti.html` | Värikoodattu raportti: yhteenvetoruudut, tiedostokohtaiset tulokset ja jokainen testi selkokielisellä kuvauksella |
| `yhteenveto.md` | Sama Markdown-taulukkona (näkyy myös GitHub Actionsin ajosivulla) |
| `tulokset.json` | Koneluettava tulos |
| `kuvat/` | Kuvakaappaukset epäonnistuneista testeistä |

`reports/viimeisin/` sisältää aina viimeisimmän ajon. Paikallinen `reports/` ei mene gitiin.

## GitHub Actions

Työnkulku `.github/workflows/testit.yml`:

1. **Milloin:** jokainen pull request mainiin, jokainen yhdistäminen mainiin ja käsin:
   **Actions → Testit → Run workflow** (voit kirjoittaa ajolle kuvauksen, joka tulee raporttiin).
2. **Testit** ajetaan Ubuntussa Chromiumilla. PR:ssä näkyy vihreä ✓ tai punainen ✗.
3. **Yhteenveto** näkyy ajon sivulla, ja koko raportti ladattavana artifaktina (säilyy 90 päivää).
4. **Arkistointi:** raportti kopioidaan haaraan **`test-raportit`** kansioon `raportit/<aika>_ajo<n>_<tapahtuma>/`,
   ja haaran `README.md` päivittyy taulukoksi kaikista ajoista. **Vanhoja raportteja ei poisteta**, joten historia säilyy.
   Myös epäonnistuneet ajot arkistoidaan. Main-haaraan ei kirjoiteta automaattisesti.

### Suositus: suojaa main-haara
GitHub → **Settings → Branches → Add branch ruleset** (tai *Add rule*), kohde `main`:
- ✅ *Require a pull request before merging*
- ✅ *Require status checks to pass* → valitse **Pytest + Playwright**

Silloin mitään ei voi yhdistää mainiin ilman PR:ää ja vihreitä testejä, ei edes vahingossa.

## Manuaalinen testaus

Automaattitestien lisäksi demo on käyty läpi selaimessa kaikilla rooleilla (työpöytä 1400 px ja puhelin 390 px).
Kuvakaappauksia tarkistettiin ulkoasun osalta: värikoodaus, taulukoiden reunat ja modaalit.
