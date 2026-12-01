## ✅ Vuorovahti – testiraportti 2026-12-01_174908

**102 / 102 läpi** · hylätty 0 · ohitettu 0 · kesto 37.7 s

Ajon kuvaus: Merge pull request #2 from DrProfessori/claude/demo-linkki

Demolinkki: demo-kansio, tunnusohje ja manager-tunnus

| Tulos | Tiedosto | Testi | Kuvaus | Kesto |
|---|---|---|---|---|
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[pomo-Sari Lindholm-Ty\xf6njohtaja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.07 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[manager-Jari Koskinen-Manager]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.072 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[tyontekija-Aino Virtanen-Siivooja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.072 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[tyontekija2-Mikael Nieminen-Siivooja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.073 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[tyontekija3-Laura M\xe4kinen-Siivooja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.067 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[tyontekija4-Ville Heikkinen-Siivooja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.06 s |
| ✅ | `test_01_kirjautuminen.py` | `test_jokainen_demotunnus_kirjautuu[tyontekija5-Elina Korhonen-Siivooja]` | Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät. | 0.07 s |
| ✅ | `test_01_kirjautuminen.py` | `test_vaara_salasana_hylataan` | Väärällä salasanalla ei pääse sisään ja käyttäjä saa selkeän virheilmoituksen. | 0.05 s |
| ✅ | `test_01_kirjautuminen.py` | `test_tuntematon_tunnus_ja_tyhjat_kentat` | Tuntematon tunnus ja tyhjät kentät antavat virheen. | 0.089 s |
| ✅ | `test_01_kirjautuminen.py` | `test_tunnus_ei_ole_kirjainkokoherkka` | 'MANAGER' ja ' Manager ' toimivat samoin kuin 'manager' (isot kirjaimet ja välilyönnit ohitetaan). | 0.077 s |
| ✅ | `test_01_kirjautuminen.py` | `test_pikakirjautumisnapit_toimivat` | Kirjautumissivun jokainen pikakirjautumisnappi kirjaa sisään oikeana henkilönä. | 0.899 s |
| ✅ | `test_01_kirjautuminen.py` | `test_uloskirjautuminen` | Uloskirjautuminen palauttaa kirjautumissivulle eikä valikkoa enää näy. | 0.104 s |
| ✅ | `test_01_kirjautuminen.py` | `test_istunto_sailyy_sivun_paivityksessa` | Kirjautuminen säilyy, kun sivu ladataan uudelleen. | 0.107 s |
| ✅ | `test_01_kirjautuminen.py` | `test_oikeustaulu_nakyy_kirjautumissivulla` | Arvioija näkee roolien oikeudet jo kirjautumissivulla. | 0.048 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_valikossa_vain_roolin_nakymat[pomo]` | Valikossa näkyvät täsmälleen roolille kuuluvat näkymät. | 0.088 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_valikossa_vain_roolin_nakymat[manager]` | Valikossa näkyvät täsmälleen roolille kuuluvat näkymät. | 0.071 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_valikossa_vain_roolin_nakymat[tyontekija]` | Valikossa näkyvät täsmälleen roolille kuuluvat näkymät. | 0.072 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_jokaiseen_nakymaan_paasee_ja_takaisin[pomo]` | Jokainen valikon linkki avaa oikean näkymän, ja selaimen Takaisin-nappi toimii. | 0.426 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_jokaiseen_nakymaan_paasee_ja_takaisin[manager]` | Jokainen valikon linkki avaa oikean näkymän, ja selaimen Takaisin-nappi toimii. | 0.354 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_jokaiseen_nakymaan_paasee_ja_takaisin[tyontekija]` | Jokainen valikon linkki avaa oikean näkymän, ja selaimen Takaisin-nappi toimii. | 0.349 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_tyontekija_ei_paase_kielletyille_sivuille_osoitteella` | Työntekijä ohjataan yleiskatsaukseen, jos hän kirjoittaa kielletyn sivun osoitteen. | 0.081 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_tyontekijalla_ei_muokkausnappeja` | Työntekijä ei näe vuorojen tai tehtävien lisäys-, muokkaus- tai poistonappeja. | 0.3 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_tyontekija_voi_kuitata_vain_omia_tehtavia` | Kaikkien tehtävien listassa työntekijän kuittausnapit näkyvät vain omissa tehtävissä. | 0.204 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_paallikko_suunnittelee_mutta_ei_hallitse_kayttajia` | Manager voi lisätä vuoroja ja tehtäviä, mutta ei ratkaista vaihtopyyntöjä eikä hallita käyttäjiä. | 0.211 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_oikeudet_tarkistetaan_myos_logiikassa` | Vaikka nappi ohitettaisiin, varasto kieltää työntekijältä vuoron poiston ja käyttäjän luonnin. | 0.071 s |
| ✅ | `test_02_navigointi_ja_oikeudet.py` | `test_yleiskatsauksen_ruudut_vievat_nakymiin` | Yleiskatsauksen tilastoruutujen klikkaus vie oikeaan näkymään. | 0.21 s |
| ✅ | `test_03_tyovuorot.py` | `test_tyontekija_nakee_oman_viikon_oletuksena` | Työntekijälle aukeaa oma viikko: 7 päiväkorttia, vain omat vuorot ja niiden tehtävät. | 0.133 s |
| ✅ | `test_03_tyovuorot.py` | `test_tyontekija_voi_vaihtaa_kaikkien_vuoroihin` | Työntekijä voi halutessaan katsoa kaikkien siivoojien vuorot ja palata omaan näkymään. | 0.203 s |
| ✅ | `test_03_tyovuorot.py` | `test_viikon_selaus` | Edellinen, seuraava ja 'Tämä viikko' -napit vaihtavat näytettävän viikon. | 0.25 s |
| ✅ | `test_03_tyovuorot.py` | `test_vuoron_avaus_nayttaa_tehtavat` | Vuoron klikkaus avaa tiedot: kohde, osoite, alueet ja vuoroon kuuluvat tehtävät. | 0.213 s |
| ✅ | `test_03_tyovuorot.py` | `test_uuden_vuoron_lisays` | Manager lisää vuoron vapaalle päivälle ja se näkyy viikkotaulukossa. | 0.277 s |
| ✅ | `test_03_tyovuorot.py` | `test_paallekkainen_vuoro_estetaan` | POIKKEUS: samalle henkilölle ei voi tallentaa päällekkäistä vuoroa. | 0.217 s |
| ✅ | `test_03_tyovuorot.py` | `test_loppuaika_ennen_alkua_ja_alueet_pakollisia` | POIKKEUS: loppuaika ennen alkua ja puuttuvat alueet estävät tallennuksen. | 0.37 s |
| ✅ | `test_03_tyovuorot.py` | `test_varoitus_viikkotunneista_vaatii_vahvistuksen` | POIKKEUS: viikkotuntirajan ylitys näyttää varoituksen, ja tallennus vaatii 'Tallenna silti'. | 0.237 s |
| ✅ | `test_03_tyovuorot.py` | `test_sairaalle_ei_voi_antaa_vuoroa` | POIKKEUS: sairauspoissaololla olevalle ei voi suunnitella vuoroa. | 0.347 s |
| ✅ | `test_03_tyovuorot.py` | `test_vuoron_muokkaus_siirtaa_tehtavat_uudelle_tekijalle` | Kun vuoron tekijä vaihdetaan, vuoron tehtävät siirtyvät uudelle tekijälle. | 0.335 s |
| ✅ | `test_03_tyovuorot.py` | `test_vuoron_poisto_vahvistuksella` | Vuoron poisto kysyy vahvistuksen; Peruuta ei poista, Poista poistaa vuoron ja sen tehtävät. | 0.351 s |
| ✅ | `test_03_tyovuorot.py` | `test_kattamaton_kayntipaiva_naytetaan_ja_voidaan_paikata` | Ensi viikon kattamaton käynti (Kide to) näkyy ja sen voi paikata yhdellä klikkauksella. | 0.249 s |
| ✅ | `test_04_tehtavat.py` | `test_tyontekijan_oletuksena_omat_tehtavat_viikolta` | Työntekijälle näytetään oletuksena omat tämän viikon tehtävät, ja jokaisella on kohde ja alue. | 0.165 s |
| ✅ | `test_04_tehtavat.py` | `test_suodattimet` | Tila-, kohde- ja aikasuodattimet rajaavat listaa. | 0.368 s |
| ✅ | `test_04_tehtavat.py` | `test_tehtavan_lisays_vuoroon_nakyy_tekijalle` | Työnjohtaja lisää lisätehtävän Ainon vuoroon, ja Aino näkee sen omalla viikollaan. | 0.539 s |
| ✅ | `test_04_tehtavat.py` | `test_tehtavan_lisays_vaatii_otsikon` | POIKKEUS: tehtävää ei voi tallentaa ilman otsikkoa. | 0.207 s |
| ✅ | `test_04_tehtavat.py` | `test_tehtavan_kuittaus_ja_palautus` | Työntekijä kuittaa tehtävän tehdyksi ja voi palauttaa sen avoimeksi. | 0.199 s |
| ✅ | `test_04_tehtavat.py` | `test_kommentti_tallentuu_allekirjoituksella` | Kommentti näkyy tehtävän alla kirjoittajan nimellä, roolilla ja ajalla, ja säilyy päivityksessä. | 0.232 s |
| ✅ | `test_04_tehtavat.py` | `test_tyhja_kommentti_ei_tallennu` | POIKKEUS: tyhjää kommenttia ei tallenneta. | 0.175 s |
| ✅ | `test_04_tehtavat.py` | `test_tehtavan_muokkaus_ja_poisto` | Työnjohto voi muokata tehtävän otsikkoa ja poistaa tehtävän vahvistuksen jälkeen. | 0.289 s |
| ✅ | `test_05_poikkeukset.py` | `test_sairauspoissaolo_koko_tyonkulku` | Aino ilmoittaa sairauden → vuorot vapautuvat → työnjohto valitsee sijaisen ja kuittaa → tehtävät siirtyvät sijaiselle. | 0.755 s |
| ✅ | `test_05_poikkeukset.py` | `test_sairauspoissaolon_tarkistukset` | POIKKEUS: loppu ennen alkua, liian vanha alku, yli 14 päivää ja päällekkäinen ilmoitus hylätään. | 0.344 s |
| ✅ | `test_05_poikkeukset.py` | `test_vaihtopyynto_hyvaksytaan_ehdotetulle` | Aino pyytää vaihtoa ja ehdottaa Lauraa → työnjohtaja hyväksyy → vuoro siirtyy Lauralle ja Aino näkee päätöksen. | 0.851 s |
| ✅ | `test_05_poikkeukset.py` | `test_vaihtopyynnon_hylkays_vaatii_perustelun` | POIKKEUS: hylkäys ilman perustelua estetään; perustelun kanssa pyyntö hylätään ja vuoro pysyy pyytäjällä. | 0.352 s |
| ✅ | `test_05_poikkeukset.py` | `test_hyvaksytty_vaihto_ilman_sijaista_jaa_avoimeksi` | Jos sijaista ei valita, hyväksytty vuoro jää avoimeksi ja näkyy 'Ilman tekijää' -rivillä. | 0.24 s |
| ✅ | `test_05_poikkeukset.py` | `test_vaihtopyynnon_peruminen_ja_kaksoispyynto` | Työntekijä voi perua odottavan pyynnön; samaan vuoroon ei voi tehdä kahta pyyntöä. | 0.154 s |
| ✅ | `test_05_poikkeukset.py` | `test_ei_voitu_tehda_ilmoitus_ja_siirto` | Aino ilmoittaa, ettei tehtävää voitu tehdä → syy jää kommentiksi allekirjoituksella → manager siirtää tehtävän huomiselle. | 0.606 s |
| ✅ | `test_05_poikkeukset.py` | `test_esteen_kuittaus` | Työnjohto voi kuitata esteen ('ei tehdä'), jolloin se poistuu poikkeuslistalta. | 0.158 s |
| ✅ | `test_05_poikkeukset.py` | `test_siirto_menneisyyteen_estetaan` | POIKKEUS: estettyä tehtävää ei voi siirtää menneelle päivälle. | 0.072 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_uusi_kayttaja_voi_kirjautua_ja_nakyy_vuorosuunnittelussa` | Työnjohtaja luo siivoojan, joka näkyy viikkotaulussa ja pystyy kirjautumaan omalla salasanallaan. | 0.365 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_kayttajan_luonnin_tarkistukset` | POIKKEUS: varattu tunnus, liian lyhyt salasana ja virheellinen tunnus hylätään. | 0.298 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_roolin_vaihto_muuttaa_oikeudet` | Kun siivooja ylennetään vuoropäälliköksi, hän näkee Poikkeukset-näkymän. | 0.193 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_kayttajan_poisto_kaytosta_estaa_kirjautumisen` | Käytöstä poistettu tunnus ei pääse kirjautumaan, ja tunnuksen voi palauttaa. | 0.214 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_tyonjohtaja_ei_voi_muuttaa_omaa_rooliaan` | Työnjohtajan omalla rivillä ei ole roolivalintaa eikä poistonappia (ei voi lukita itseään ulos). | 0.117 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_uusi_kohde_nakyy_ja_kelpaa_vuoroon` | Työnjohtaja lisää kohteen alueineen, ja kohteeseen voi heti suunnitella vuoron. | 0.353 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_kohteen_lisays_vaatii_alueet` | POIKKEUS: kohdetta ei voi lisätä ilman alueita. | 0.228 s |
| ✅ | `test_06_kayttajat_ja_kohteet.py` | `test_tapahtumaloki_kirjaa_muutokset` | Jokainen muutos kirjataan lokiin tekijän nimellä. | 0.306 s |
| ✅ | `test_07_logiikka.py` | `test_paivamaarat` | Viikon alku, viikkonumero, päivien lisäys ja suomalainen muotoilu. | 0.008 s |
| ✅ | `test_07_logiikka.py` | `test_ajat_ja_paallekkaisyys` | Kellonajat, kesto ja päällekkäisyys (kosketus ei ole päällekkäisyys). | 0.008 s |
| ✅ | `test_07_logiikka.py` | `test_oikeudet` | Oikeustaulukko: kuka saa tehdä mitä. | 0.013 s |
| ✅ | `test_07_logiikka.py` | `test_sijaisehdokkaiden_jarjestys` | Sijaisehdokkaat: vapaat ensin, varatut ja sairaat merkitään syineen. | 0.003 s |
| ✅ | `test_07_logiikka.py` | `test_kattavuusaukot` | Kattavuustarkistus löytää demodatan tarkoituksellisen aukon ensi viikolta. | 0.004 s |
| ✅ | `test_07_logiikka.py` | `test_vuoron_tarkistus_varoitukset` | Vuoron tarkistus antaa varoituksen ei-käyntipäivästä, menneisyydestä ja tekijän puuttumisesta. | 0.005 s |
| ✅ | `test_07_logiikka.py` | `test_xss_suojaus_esc` | esc() muuntaa HTML-erikoismerkit. | 0.006 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_muutokset_sailyvat_paivityksessa` | Lisätty vuoro säilyy, kun sivu ladataan uudelleen. | 0.356 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_demodatan_palautus_tyonjohtajana` | 'Demodata'-nappi palauttaa alkutilan vahvistuksen jälkeen. | 0.318 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_demodatan_palautus_kirjautumissivulta` | Arvioija voi palauttaa demodatan myös kirjautumissivulta. | 0.246 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_vioittunut_tallennus_ei_kaada_sovellusta` | Jos selaimen tallennus on rikki, sovellus luo demodatan uudelleen. | 0.175 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_xss_kommentissa_ei_suoriteta` | Kommenttiin kirjoitettu HTML/JS näkyy tekstinä eikä suoritu. | 0.213 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_xss_kayttajan_nimessa` | Käyttäjän nimeen syötetty skripti ei suoritu missään näkymässä. | 0.238 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_modaali_sulkeutuu_escilla_ja_taustasta` | Modaali sulkeutuu Esc-näppäimellä ja taustaa klikkaamalla. | 0.224 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_kirjautuminen_nappaimistolla` | Kirjautuminen onnistuu pelkällä näppäimistöllä (Tab + Enter). | 0.038 s |
| ✅ | `test_08_tallennus_ja_turvallisuus.py` | `test_mobiilinakyma` | Puhelinleveydellä (390 px) sivu ei vieritä vaakasuunnassa ja oma viikko näkyy. | 0.424 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-yleiskatsaus]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.679 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-vuorot]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.879 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-tehtavat]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.801 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-poikkeukset]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.746 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-kohteet]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.265 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-kayttajat]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.366 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[pomo-loki]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.131 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[manager-yleiskatsaus]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.67 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[manager-vuorot]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.799 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[manager-tehtavat]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.774 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[manager-poikkeukset]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.603 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[manager-kohteet]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.112 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[manager-loki]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.121 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[tyontekija-yleiskatsaus]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.671 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[tyontekija-vuorot]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 1.009 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[tyontekija-tehtavat]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.45 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[tyontekija-pyynnot]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.317 s |
| ✅ | `test_09_kaikki_napit.py` | `test_jokainen_nappi_toimii[tyontekija-kohteet]` | Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa. | 0.118 s |
| ✅ | `test_10_demotiedosto.py` | `test_demo_on_ajan_tasalla` | demo/index.html vastaa app/-kansiota (jos ei: aja python tyokalut/rakenna_demo.py). | 0.003 s |
| ✅ | `test_10_demotiedosto.py` | `test_demo_ei_tarvitse_muita_tiedostoja` | Demotiedostossa ei ole viittauksia erillisiin CSS- tai JS-tiedostoihin. | 0.001 s |
| ✅ | `test_10_demotiedosto.py` | `test_demo_toimii_yksinaan` | Demotiedosto toimii, vaikka se kopioidaan yksinään toiseen kansioon (kuten latauksen jälkeen). | 0.209 s |
| ✅ | `test_10_demotiedosto.py` | `test_kirjautumissivulla_tunnukset_ja_salasana` | Kirjautumissivun ohjeessa näkyvät tunnukset pomo, manager, tyontekija ja salasana testi. | 0.006 s |
| ✅ | `test_10_demotiedosto.py` | `test_readmessa_demolinkki` | README:n alussa on demolinkki ja tunnukset. | 0.0 s |
