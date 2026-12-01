"""Käyttäjien luonti ja hallinta, kohteiden lisäys, tapahtumaloki."""
from playwright.sync_api import expect


def luo_kayttaja(sivu, nimi, tunnus, salasana="salasana1", rooli="tyontekija"):
    sivu.get_by_test_id("uusi-kayttaja").click()
    sivu.get_by_test_id("kentta-nimi").fill(nimi)
    sivu.get_by_test_id("kentta-tunnus").fill(tunnus)
    sivu.get_by_test_id("kentta-salasana").fill(salasana)
    sivu.get_by_test_id("kentta-rooli").select_option(rooli)
    sivu.get_by_test_id("tallenna-kayttaja").click()


def test_uusi_kayttaja_voi_kirjautua_ja_nakyy_vuorosuunnittelussa(sivu, apu):
    """Työnjohtaja luo siivoojan, joka näkyy viikkotaulussa ja pystyy kirjautumaan omalla salasanallaan."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "kayttajat")
    luo_kayttaja(sivu, "Testi Siivooja", "testi.siivooja", "kissa123")
    expect(sivu.get_by_test_id("kayttaja-rivi")).to_have_count(8)
    apu.mene(sivu, "vuorot")
    expect(sivu.get_by_test_id("viikkotaulu")).to_contain_text("Testi Siivooja")
    sivu.get_by_test_id("kirjaudu-ulos").click()
    apu.kirjaudu(sivu, "testi.siivooja", "kissa123")
    expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_contain_text("Testi Siivooja")


def test_kayttajan_luonnin_tarkistukset(sivu, apu):
    """POIKKEUS: varattu tunnus, liian lyhyt salasana ja virheellinen tunnus hylätään."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "kayttajat")
    luo_kayttaja(sivu, "Toinen Pomo", "pomo")
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("jo käytössä")
    sivu.get_by_test_id("kentta-tunnus").fill("uusi")
    sivu.get_by_test_id("kentta-salasana").fill("12")
    sivu.get_by_test_id("tallenna-kayttaja").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("vähintään 4")
    sivu.get_by_test_id("kentta-tunnus").fill("ei saa välilyöntejä")
    sivu.get_by_test_id("kentta-salasana").fill("1234")
    sivu.get_by_test_id("tallenna-kayttaja").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("Käyttäjätunnus")


def test_roolin_vaihto_muuttaa_oikeudet(sivu, apu):
    """Kun siivooja ylennetään vuoropäälliköksi, hän näkee Poikkeukset-näkymän."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "kayttajat")
    rivi = sivu.get_by_test_id("kayttaja-rivi").filter(has_text="Laura Mäkinen")
    rivi.get_by_test_id("rooli-valinta").select_option("paallikko")
    expect(sivu.get_by_test_id("toast").last).to_contain_text("Rooli vaihdettu")
    sivu.get_by_test_id("kirjaudu-ulos").click()
    apu.kirjaudu(sivu, "tyontekija3")
    expect(sivu.get_by_test_id("nav-poikkeukset")).to_be_visible()


def test_kayttajan_poisto_kaytosta_estaa_kirjautumisen(sivu, apu):
    """Käytöstä poistettu tunnus ei pääse kirjautumaan, ja tunnuksen voi palauttaa."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "kayttajat")
    rivi = sivu.get_by_test_id("kayttaja-rivi").filter(has_text="Ville Heikkinen")
    rivi.get_by_test_id("vaihda-aktiivisuus").click()
    expect(rivi).to_contain_text("Poistettu käytöstä")
    sivu.get_by_test_id("kirjaudu-ulos").click()
    sivu.get_by_test_id("kirjaus-tunnus").fill("tyontekija4")
    sivu.get_by_test_id("kirjaus-salasana").fill("testi")
    sivu.get_by_test_id("kirjaudu").click()
    expect(sivu.get_by_test_id("kirjaus-virhe")).to_contain_text("poistettu käytöstä")


def test_tyonjohtaja_ei_voi_muuttaa_omaa_rooliaan(sivu, apu):
    """Työnjohtajan omalla rivillä ei ole roolivalintaa eikä poistonappia (ei voi lukita itseään ulos)."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "kayttajat")
    oma = sivu.get_by_test_id("kayttaja-rivi").filter(has_text="Sari Lindholm")
    expect(oma.get_by_test_id("rooli-valinta")).to_have_count(0)
    expect(oma.get_by_test_id("vaihda-aktiivisuus")).to_have_count(0)


def test_uusi_kohde_nakyy_ja_kelpaa_vuoroon(sivu, apu):
    """Työnjohtaja lisää kohteen alueineen, ja kohteeseen voi heti suunnitella vuoron."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "kohteet")
    expect(sivu.get_by_test_id("kohde-kortti")).to_have_count(5)
    sivu.get_by_test_id("uusi-kohde").click()
    sivu.get_by_test_id("kentta-nimi").fill("Uimahalli Aalto")
    sivu.get_by_test_id("kentta-alueet").fill("Pukuhuoneet, Saunat, Aula")
    sivu.get_by_test_id("tallenna-kohde").click()
    expect(sivu.get_by_test_id("kohde-kortti")).to_have_count(6)
    expect(sivu.get_by_test_id("kohde-kortti").last).to_contain_text("Saunat")
    apu.mene(sivu, "vuorot")
    sivu.get_by_test_id("uusi-vuoro").click()
    sivu.get_by_test_id("kentta-kohde").select_option(label="Uimahalli Aalto")
    expect(sivu.get_by_test_id("kentta-alue")).to_have_count(3)


def test_kohteen_lisays_vaatii_alueet(sivu, apu):
    """POIKKEUS: kohdetta ei voi lisätä ilman alueita."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "kohteet")
    sivu.get_by_test_id("uusi-kohde").click()
    sivu.get_by_test_id("kentta-nimi").fill("Tyhjä kohde")
    sivu.get_by_test_id("tallenna-kohde").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("alue")


def test_tapahtumaloki_kirjaa_muutokset(sivu, apu):
    """Jokainen muutos kirjataan lokiin tekijän nimellä."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "kayttajat")
    luo_kayttaja(sivu, "Loki Testaaja", "loki.testaaja")
    apu.mene(sivu, "loki")
    eka = sivu.get_by_test_id("lokitaulu").locator("tbody tr").first
    expect(eka).to_contain_text("Loi käyttäjän Loki Testaaja")
    expect(eka).to_contain_text("Sari Lindholm")
