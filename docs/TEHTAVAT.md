# Tehtävälista ja tilanne

> Päivitä tämä jokaisen työistunnon lopuksi (ihminen tai tekoäly): mitä tehtiin, mihin jäätiin, mitä seuraavaksi.

## Tilanne 1.12.2026

**Versio 1 valmis (PR #1, odottaa omistajan hyväksyntää).** Tehty:
- Sovellus: kirjautuminen (3 roolia, 7 demotunnusta), yleiskatsaus, työvuorot (oma viikko + viikkotaulukko),
  tehtävät suodattimineen ja kommentteineen, poikkeukset, omat pyynnöt, kohteet, käyttäjät, tapahtumaloki
- Poikkeukset: sairauspoissaolo, vuoronvaihto, ”ei voitu tehdä” + vuorosuunnittelun tarkistukset ja kattavuus
- 97 testiä (pytest + Playwright), oma HTML-raportti
- GitHub Actions: testit jokaisessa PR:ssä, raporttiarkisto `test-raportit`-haaraan, Pages-julkaisu
- Dokumentaatio: README, AGENTS.md, docs/01–05

## 1.12.2026 ilta: demolinkki (PR #2)
- `demo/`-kansio: koko demo yhtenä tiedostona (`demo/index.html`) + README linkkeineen ja tunnuksineen
- Kirjautumissivulle iso tunnusohje (pomo / manager / tyontekija, salasana testi)
- Tunnus `paallikko` → `manager`, roolin nimi Vuoropäällikkö → Manager (sisäinen avain `paallikko` ennallaan)
- Linkki toimii vasta, kun repo on julkinen + Pages päällä (ks. alla)

## Omistajan tehtävät (ennen palautusta)
- [ ] Katso PR läpi ja yhdistä (Merge)
- [ ] Suojaa main-haara (ohje: docs/03-testaus.md → ”Suojaa main-haara”)
- [ ] Päätä julkaisutapa: julkinen repo + GitHub Pages TAI Cloudflare Pages (docs/05-palautus.md)
- [ ] Kokeile demo itse kaikilla rooleilla
- [ ] Täydennä palautustekstiin ajankäyttö ja lähetä

## Jatkoideat (ei toteutettu – päätä ensin, tehdäänkö)
- [ ] Vuoron kopiointi seuraavalle viikolle / toistuvat vuoropohjat
- [ ] Tulostettava viikkolista (PDF) kohteittain
- [ ] Yön yli menevät vuorot
- [ ] Sijaisen ”kuittaa vastaanotetuksi” -toiminto (sijainen vahvistaa ottavansa vuoron)
- [ ] Tehtävien kuvat (ennen/jälkeen) – esim. vahinkoilmoituksiin
- [ ] Kieliversio (englanti) – siivousalalla paljon eri kieliä puhuvia
- [ ] Oikea taustapalvelin (ks. docs/02-arkkitehtuuri.md → Tuotantoversio)
