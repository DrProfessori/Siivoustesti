## ✅ Vuorovahti – testiraportti 2026-12-01_153627

**97 / 97 läpi** · hylätty 0 · ohitettu 0 · kesto 53.1 s

Ajon kuvaus: Vuorovahti v1: vuorosuunnittelu, tehtävät ja poikkeukset + testit ja CI

| Tulos | Tiedosto | Testi | Kuvaus | Kesto |
|---|---|---|---|---|
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[pomo-Sari Lindholm-Ty\xf6njohtaja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.108 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[paallikko-Jari Koskinen-Vuorop\xe4\xe4llikk\xf6]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.089 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[tyontekija-Aino Virtanen-Siivooja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.097 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[tyontekija2-Mikael Nieminen-Siivooja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.102 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[tyontekija3-Laura M\xe4kinen-Siivooja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.105 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[tyontekija4-Ville Heikkinen-Siivooja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.086 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[tyontekija5-Elina Korhonen-Siivooja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.109 s |
| ✅ | `test_01_kirjautuminen.py` | `test_vaara_salasana_hylataan` | Väärällä salasanalla ei pääse sisään ja käyttäjä saa selkeän virheilmoituksen. | 0.07 s |
| ✅ | `test_01_kirjautuminen.py` | `test_tuntematon_tunnus_ja_tyhjat_kentat` | Tuntematon tunnus ja tyhjät kentät antavat virheen. | 0.076 s |
| ✅ | `test_01_kirjautuminen.py` | `test_tunnus_ei_ole_kirjainkokoherkka_ja_aakkoset_kayvat` | 'PÄÄLLIKKÖ' toimii samoin kuin 'paallikko' (ä/ö muunnetaan). | 0.094 s |
| ✅ | `test_01_kirjautuminen.py` | `test_pikakirjautumisnapit_toimivat` | Kirjautumissivun jokainen pikakirjautumisnappi kirjaa sisään oikeana henkilönä. | 0.917 s |
| ✅ | `test_01_kirjautuminen.py` | `test_uloskirjautuminen` | Uloskirjautuminen palauttaa kirjautumissivulle eikä valikkoa enää näy. | 0.143 s |
| ✅ | `test_01_kirjautuminen.py` | `test_istunto_sailyy_sivun_paivityksessa` | Kirjautuminen säilyy, kun sivu ladataan uudelleen. | 0.147 s |
| ✅ | `test_01_kirjautuminen.py` | `test_oikeustaulu_nakyy_kirjautumissivulla` | Arvioija näkee roolien oikeudet jo kirjautumissivulla. | 0.04 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_valikossa_vain_roolin_nakymat[pomo]` | Valikossa näkyvät täsmälleen roolille kuuluvat näkymät. | 0.106 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_valikossa_vain_roolin_nakymat[paallikko]` | Valikossa näkyvät täsmälleen roolille kuuluvat näkymät. | 0.098 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_valikossa_vain_roolin_nakymat[tyontekija]` | Valikossa näkyvät täsmälleen roolille kuuluvat näkymät. | 0.197 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_jokaiseen_nakymaan_paasee_ja_takaisin[pomo]` | Jokainen valikon linkki avaa oikean näkymän, ja selaimen Takaisin-nappi toimii. | 0.698 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_jokaiseen_nakymaan_paasee_ja_takaisin[paallikko]` | Jokainen valikon linkki avaa oikean näkymän, ja selaimen Takaisin-nappi toimii. | 0.464 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_jokaiseen_nakymaan_paasee_ja_takaisin[tyontekija]` | Jokainen valikon linkki avaa oikean näkymän, ja selaimen Takaisin-nappi toimii. | 0.392 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_tyontekija_ei_paase_kielletyille_sivuille_osoitteella` | Työntekijä ohjataan yleiskatsaukseen, jos hän kirjoittaa kielletyn sivun osoitteen. | 0.111 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_tyontekijalla_ei_muokkausnappeja` | Työntekijä ei näe vuorojen tai tehtävien lisäys-, muokkaus- tai poistonappeja. | 0.381 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_tyontekija_voi_kuitata_vain_omia_tehtavia` | Kaikkien tehtävien listassa työntekijän kuittausnapit näkyvät vain omissa tehtävissä. | 0.281 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_paallikko_suunnittelee_mutta_ei_hallitse_kayttajia` | Vuoropäällikkö voi lisätä vuoroja ja tehtäviä, mutta ei ratkaista vaihtopyyntöjä eikä hallita käyttäjiä. | 0.282 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_oikeudet_tarkistetaan_myos_logiikassa` | Vaikka nappi ohitettaisiin, varasto kieltää työntekijältä vuoron poiston ja käyttäjän luonnin. | 0.082 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_yleiskatsauksen_ruudut_vievat_nakymiin` | Yleiskatsauksen tilastoruutujen klikkaus vie oikeaan näkymään. | 0.271 s |
| ✅ | `test_03_tyovuorot.py` | `test_tyontekija_nakee_oman_viikon_oletuksena` | Työntekijälle aukeaa oma viikko: 7 päiväkorttia, vain omat vuorot ja niiden tehtävät. | 0.154 s |
| ✅ | `test_03_tyovuorot.py` | `test_tyontekija_voi_vaihtaa_kaikkien_vuoroihin` | Työntekijä voi halutessaan katsoa kaikkien siivoojien vuorot ja palata omaan näkymään. | 0.237 s |
| ✅ | `test_03_tyovuorot.py` | `test_viikon_selaus` | Edellinen, seuraava ja 'Tämä viikko' -napit vaihtavat näytettävän viikon. | 0.3 s |
| ✅ | `test_03_tyovuorot.py` | `test_vuoron_avaus_nayttaa_tehtavat` | Vuoron klikkaus avaa tiedot: kohde, osoite, alueet ja vuoroon kuuluvat tehtävät. | 0.247 s |
| ✅ | `test_03_tyovuorot.py` | `test_uuden_vuoron_lisays` | Päällikkö lisää vuoron vapaalle päivälle ja se näkyy viikkotaulukossa. | 0.354 s |
| ✅ | `test_03_tyovuorot.py` | `test_paallekkainen_vuoro_estetaan` | POIKKEUS: samalle henkilölle ei voi tallentaa päällekkäistä vuoroa. | 0.272 s |
| ✅ | `test_03_tyovuorot.py` | `test_loppuaika_ennen_alkua_ja_alueet_pakollisia` | POIKKEUS: loppuaika ennen alkua ja puuttuvat alueet estävät tallennuksen. | 0.439 s |
| ✅ | `test_03_tyovuorot.py` | `test_varoitus_viikkotunneista_vaatii_vahvistuksen` | POIKKEUS: viikkotuntirajan ylitys näyttää varoituksen, ja tallennus vaatii 'Tallenna silti'. | 0.291 s |
| ✅ | `test_03_tyovuorot.py` | `test_sairaalle_ei_voi_antaa_vuoroa` | POIKKEUS: sairauspoissaololla olevalle ei voi suunnitella vuoroa. | 0.348 s |
| ✅ | `test_03_tyovuorot.py` | `test_vuoron_muokkaus_siirtaa_tehtavat_uudelle_tekijalle` | Kun vuoron tekijä vaihdetaan, vuoron tehtävät siirtyvät uudelle tekijälle. | 0.451 s |
| ✅ | `test_03_tyovuorot.py` | `test_vuoron_poisto_vahvistuksella` | Vuoron poisto kysyy vahvistuksen; Peruuta ei poista, Poista poistaa vuoron ja sen tehtävät. | 0.37 s |
| ✅ | `test_03_tyovuorot.py` | `test_kattamaton_kayntipaiva_naytetaan_ja_voidaan_paikata` | Ensi viikon kattamaton käynti (Kide to) näkyy ja sen voi paikata yhdellä klikkauksella. | 0.299 s |
| ✅ | `test_04_tehtavat.py` | `test_tyontekijan_oletuksena_omat_tehtavat_viikolta` | Työntekijälle näytetään oletuksena omat tämän viikon tehtävät, ja jokaisella on kohde ja alue. | 0.197 s |
| ✅ | `test_04_tehtavat.py` | `test_suodattimet` | Tila-, kohde- ja aikasuodattimet rajaavat listaa. | 0.534 s |
| ✅ | `test_04_tehtavat.py` | `test_tehtavan_lisays_vuoroon_nakyy_tekijalle` | Työnjohtaja lisää lisätehtävän Ainon vuoroon, ja Aino näkee sen omalla viikollaan. | 0.551 s |
| ✅ | `test_04_tehtavat.py` | `test_tehtavan_lisays_vaatii_otsikon` | POIKKEUS: tehtävää ei voi tallentaa ilman otsikkoa. | 0.262 s |
| ✅ | `test_04_tehtavat.py` | `test_tehtavan_kuittaus_ja_palautus` | Työntekijä kuittaa tehtävän tehdyksi ja voi palauttaa sen avoimeksi. | 0.233 s |
| ✅ | `test_04_tehtavat.py` | `test_kommentti_tallentuu_allekirjoituksella` | Kommentti näkyy tehtävän alla kirjoittajan nimellä, roolilla ja ajalla, ja säilyy päivityksessä. | 0.331 s |
| ✅ | `test_04_tehtavat.py` | `test_tyhja_kommentti_ei_tallennu` | POIKKEUS: tyhjää kommenttia ei tallenneta. | 0.225 s |
| ✅ | `test_04_tehtavat.py` | `test_tehtavan_muokkaus_ja_poisto` | Työnjohto voi muokata tehtävän otsikkoa ja poistaa tehtävän vahvistuksen jälkeen. | 0.325 s |
| ✅ | `test_05_poikkeukset.py` | `test_sairauspoissaolo_koko_tyonkulku` | Aino ilmoittaa sairauden → vuorot vapautuvat → työnjohto valitsee sijaisen ja kuittaa → tehtävät siirtyvät sijaiselle. | 0.835 s |
| ✅ | `test_05_poikkeukset.py` | `test_sairauspoissaolon_tarkistukset` | POIKKEUS: loppu ennen alkua, liian vanha alku, yli 14 päivää ja päällekkäinen ilmoitus hylätään. | 0.433 s |
| ✅ | `test_05_poikkeukset.py` | `test_vaihtopyynto_hyvaksytaan_ehdotetulle` | Aino pyytää vaihtoa ja ehdottaa Lauraa → työnjohtaja hyväksyy → vuoro siirtyy Lauralle ja Aino näkee päätöksen. | 0.98 s |
| ✅ | `test_05_poikkeukset.py` | `test_vaihtopyynnon_hylkays_vaatii_perustelun` | POIKKEUS: hylkäys ilman perustelua estetään; perustelun kanssa pyyntö hylätään ja vuoro pysyy pyytäjällä. | 0.441 s |
| ✅ | `test_05_poikkeukset.py` | `test_hyvaksytty_vaihto_ilman_sijaista_jaa_avoimeksi` | Jos sijaista ei valita, hyväksytty vuoro jää avoimeksi ja näkyy 'Ilman tekijää' -rivillä. | 0.315 s |
| ✅ | `test_05_poikkeukset.py` | `test_vaihtopyynnon_peruminen_ja_kaksoispyynto` | Työntekijä voi perua odottavan pyynnön; samaan vuoroon ei voi tehdä kahta pyyntöä. | 0.204 s |
| ✅ | `test_05_poikkeukset.py` | `test_ei_voitu_tehda_ilmoitus_ja_siirto` | Aino ilmoittaa, ettei tehtävää voitu tehdä → syy jää kommentiksi allekirjoituksella → päällikkö siirtää tehtävän huomiselle. | 0.741 s |
| ✅ | `test_05_poikkeukset.py` | `test_esteen_kuittaus` | Työnjohto voi kuitata esteen ('ei tehdä'), jolloin se poistuu poikkeuslistalta. | 0.181 s |
| ✅ | `test_05_poikkeukset.py` | `test_siirto_menneisyyteen_estetaan` | POIKKEUS: estettyä tehtävää ei voi siirtää menneelle päivälle. | 0.085 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_uusi_kayttaja_voi_kirjautua_ja_nakyy_vuorosuunnittelussa` | Työnjohtaja luo siivoojan, joka näkyy viikkotaulussa ja pystyy kirjautumaan omalla salasanallaan. | 0.451 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_kayttajan_luonnin_tarkistukset` | POIKKEUS: varattu tunnus, liian lyhyt salasana ja virheellinen tunnus hylätään. | 0.382 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_roolin_vaihto_muuttaa_oikeudet` | Kun siivooja ylennetään vuoropäälliköksi, hän näkee Poikkeukset-näkymän. | 0.257 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_kayttajan_poisto_kaytosta_estaa_kirjautumisen` | Käytöstä poistettu tunnus ei pääse kirjautumaan, ja tunnuksen voi palauttaa. | 0.295 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_tyonjohtaja_ei_voi_muuttaa_omaa_rooliaan` | Työnjohtajan omalla rivillä ei ole roolivalintaa eikä poistonappia (ei voi lukita itseään ulos). | 0.157 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_uusi_kohde_nakyy_ja_kelpaa_vuoroon` | Työnjohtaja lisää kohteen alueineen, ja kohteeseen voi heti suunnitella vuoron. | 0.394 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_kohteen_lisays_vaatii_alueet` | POIKKEUS: kohdetta ei voi lisätä ilman alueita. | 0.263 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_tapahtumaloki_kirjaa_muutokset` | Jokainen muutos kirjataan lokiin tekijän nimellä. | 0.347 s |
| ✅ | `test_07_logiikka.py` | `test_paivamaarat` | Viikon alku, viikkonumero, päivien lisäys ja suomalainen muotoilu. | 0.014 s |
| ✅ | `test_07_logiikka.py` | `test_ajat_ja_paallekkaisyys` | Kellonajat, kesto ja päällekkäisyys (kosketus ei ole päällekkäisyys). | 0.009 s |
| ✅ | `test_07_logiikka.py` | `test_oikeudet` | Oikeustaulukko: kuka saa tehdä mitä. | 0.013 s |
| ✅ | `test_07_logiikka.py` | `test_sijaisehdokkaiden_jarjestys` | Sijaisehdokkaat: vapaat ensin, varatut ja sairaat merkitään syineen. | 0.005 s |
| ✅ | `test_07_logiikka.py` | `test_kattavuusaukot` | Kattavuustarkistus löytää demodatan tarkoituksellisen aukon ensi viikolta. | 0.006 s |
| ✅ | `test_07_logiikka.py` | `test_vuoron_tarkistus_varoitukset` | Vuoron tarkistus antaa varoituksen ei-käyntipäivästä, menneisyydestä ja tekijän puuttumisesta. | 0.004 s |
| ✅ | `test_07_logiikka.py` | `test_xss_suojaus_esc` | esc() muuntaa HTML-erikoismerkit. | 0.003 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_muutokset_sailyvat_paivityksessa` | Lisätty vuoro säilyy, kun sivu ladataan uudelleen. | 0.497 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_demodatan_palautus_tyonjohtajana` | 'Demodata'-nappi palauttaa alkutilan vahvistuksen jälkeen. | 0.455 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_demodatan_palautus_kirjautumissivulta` | Arvioija voi palauttaa demodatan myös kirjautumissivulta. | 0.304 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_vioittunut_tallennus_ei_kaada_sovellusta` | Jos selaimen tallennus on rikki, sovellus luo demodatan uudelleen. | 0.26 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_xss_kommentissa_ei_suoriteta` | Kommenttiin kirjoitettu HTML/JS näkyy tekstinä eikä suoritu. | 0.244 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_xss_kayttajan_nimessa` | Käyttäjän nimeen syötetty skripti ei suoritu missään näkymässä. | 0.289 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_modaali_sulkeutuu_escilla_ja_taustasta` | Modaali sulkeutuu Esc-näppäimellä ja taustaa klikkaamalla. | 0.335 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_kirjautuminen_nappaimistolla` | Kirjautuminen onnistuu pelkällä näppäimistöllä (Tab + Enter). | 0.069 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_mobiilinakyma` | Puhelinleveydellä (390 px) sivu ei vieritä vaakasuunnassa ja oma viikko näkyy. | 0.589 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-yleiskatsaus]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.998 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-vuorot]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 1.172 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-tehtavat]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 1.135 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-poikkeukset]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 1.037 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-kohteet]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.336 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-kayttajat]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.497 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-loki]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.132 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[paallikko-yleiskatsaus]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.984 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[paallikko-vuorot]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 1.225 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[paallikko-tehtavat]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 1.218 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[paallikko-poikkeukset]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.826 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[paallikko-kohteet]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.137 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[paallikko-loki]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.132 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[tyontekija-yleiskatsaus]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.935 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[tyontekija-vuorot]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 1.501 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[tyontekija-tehtavat]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.698 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[tyontekija-pyynnot]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.469 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[tyontekija-kohteet]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.138 s |
