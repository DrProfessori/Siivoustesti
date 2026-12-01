# 04 – Tekoälyn käyttö projektissa

Projekti on tehty tekoälyavusteisesti, ja se kerrotaan avoimesti. Tässä kuvataan, miten tekoälyä käytettiin
ja miten sen tuottaman koodin laatu varmistetaan.

## Työnjako

| Ihminen (omistaja) | Tekoäly (Claude) |
|---|---|
| Valitsi ongelman, roolit ja poikkeustilanteet | Tarkensi määrittelyn ja ehdotti lisäpoikkeuksia (päällekkäisyys, tuntiraja, kattavuus) |
| Määritteli ulkoasun periaatteet (selkeät lokerot, eri värit eri asioille) | Toteutti sovelluksen, testit ja dokumentaation |
| Tarkistaa ja hyväksyy jokaisen pull requestin | Ajaa testit ja katsoo sivun selaimessa ennen PR:ää |
| Päättää, mitä tehdään seuraavaksi | Ehdottaa parannuksia, mutta ei toteuta niitä pyytämättä |

## Miten tekoäly kytkeytyy repoon

1. **Tekoälyllä on pääsy repoon** GitHub-sovelluksen kautta vain tähän repoon.
2. Repossa on **pysyvä ohje tekoälylle**: [`AGENTS.md`](../AGENTS.md) (yhteinen kaikille työkaluille: Claude, Codex, Copilot)
   ja lyhyt [`CLAUDE.md`](../CLAUDE.md), joka ohjaa samaan ohjeeseen. Jokainen istunto lukee ne ensin.
3. Tekoäly **työskentelee aina omassa haarassa** (`claude/<aihe>`) ja avaa **pull requestin**. Main-haaraan ei pushata suoraan.
4. **GitHub Actions** ajaa testit PR:ssä automaattisesti, joten omistaja näkee tuloksen ennen hyväksyntää.
5. Istunnon lopuksi tekoäly päivittää [`TEHTAVAT.md`](TEHTAVAT.md):n, jotta seuraava istunto tietää, mihin jäätiin.

```
Omistaja: "Lisää X"  →  Claude: haara claude/x → koodi + testi → pytest ✓ → PR
                     →  GitHub Actions: testit ✓ + raportti arkistoon
                     →  Omistaja: tarkistaa PR:n → Merge  →  julkaisu (Pages)
```

## Laadunvarmistus tekoälyn koodille

Tekoälyn kirjoittamaan koodiin ei luoteta sellaisenaan. Siksi:

- **Testit ensin todisteeksi:** 102 selaintestiä, joista osa testaa nimenomaan reunatapauksia ja väärinkäyttöä
  (oikeuksien ohitus konsolista, XSS, rikkinäinen tallennus).
- **Savutesti jokaiselle napille:** varmistaa, ettei mikään nappi aiheuta JavaScript-virhettä millään roolilla.
- **JS-virhe kaataa testin** aina, joten hiljaiset virheet eivät jää huomaamatta.
- **Visuaalinen tarkistus:** tekoäly ottaa kuvakaappaukset ja tarkistaa ulkoasun ennen PR:ää.
  Esimerkiksi avatarien värivirhe ja tehtävälistan liian pitkä oletusnäkymä löytyivät näin ja korjattiin.
- **Ihmisen katselmointi:** omistaja hyväksyy jokaisen muutoksen PR:n kautta.

## Mitä tekoäly ei saa tehdä (AGENTS.md)

- pushata mainiin tai yhdistää PR:ää itse
- lisätä toimintoja, joita ei pyydetty
- poistaa tai heikentää testejä, jotta ne menisivät läpi
- lisätä oikeita henkilötietoja, avaimia tai riippuvuuksia sovellukseen
