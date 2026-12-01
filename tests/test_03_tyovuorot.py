"""Työvuorolista: oma / kaikki -näkymä, viikkoselaus ja vuorosuunnittelu tarkistuksineen."""
from playwright.sync_api import expect


def avaa_uusi_vuoro(sivu, apu, tunnus="paallikko"):
    apu.kirjaudu(sivu, tunnus)
    apu.mene(sivu, "vuorot")
    sivu.get_by_test_id("uusi-vuoro").click()
    expect(sivu.get_by_test_id("modaali")).to_be_visible()


def test_tyontekija_nakee_oman_viikon_oletuksena(sivu, apu):
    """Työntekijälle aukeaa oma viikko: 7 päiväkorttia, vain omat vuorot ja niiden tehtävät."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "vuorot")
    expect(sivu.get_by_test_id("oma-viikko")).to_be_visible()
    expect(sivu.get_by_test_id("paivakortti")).to_have_count(7)
    expect(sivu.get_by_test_id("omavuoro")).to_have_count(5)  # Aino: koulu ma–pe
    expect(sivu.get_by_test_id("oma-viikko")).not_to_contain_text("Satamakadun")
    expect(sivu.get_by_test_id("paivakortti").nth(2)).to_contain_text("Luokkien lattiat")


def test_tyontekija_voi_vaihtaa_kaikkien_vuoroihin(sivu, apu):
    """Työntekijä voi halutessaan katsoa kaikkien siivoojien vuorot ja palata omaan näkymään."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "vuorot")
    sivu.get_by_test_id("nayta-kaikki").click()
    expect(sivu.get_by_test_id("viikkotaulu")).to_be_visible()
    expect(sivu.get_by_test_id("viikkorivi")).to_have_count(5)
    expect(sivu.get_by_test_id("viikkotaulu")).to_contain_text("Laura Mäkinen")
    expect(sivu.get_by_test_id("viikkotaulu")).to_contain_text("Aino Virtanen (sinä)")
    sivu.get_by_test_id("nayta-omat").click()
    expect(sivu.get_by_test_id("oma-viikko")).to_be_visible()


def test_viikon_selaus(sivu, apu):
    """Edellinen, seuraava ja 'Tämä viikko' -napit vaihtavat näytettävän viikon."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "vuorot")
    otsikko = sivu.get_by_test_id("viikko-otsikko")
    expect(otsikko).to_contain_text("Viikko 49")
    sivu.get_by_test_id("viikko-seuraava").click()
    expect(otsikko).to_contain_text("Viikko 50")
    sivu.get_by_test_id("viikko-edellinen").click()
    sivu.get_by_test_id("viikko-edellinen").click()
    expect(otsikko).to_contain_text("Viikko 48")
    sivu.get_by_test_id("viikko-tanaan").click()
    expect(otsikko).to_contain_text("Viikko 49")


def test_vuoron_avaus_nayttaa_tehtavat(sivu, apu):
    """Vuoron klikkaus avaa tiedot: kohde, osoite, alueet ja vuoroon kuuluvat tehtävät."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "vuorot")
    rivi = sivu.locator("[data-testid=viikkorivi][data-tyontekija=k3]")
    rivi.get_by_test_id("vuoro").nth(2).click()  # Aino ke
    m = sivu.get_by_test_id("modaali")
    expect(m).to_contain_text("Koivurinteen koulu")
    expect(m).to_contain_text("Koivurinteentie 1")
    expect(m.get_by_test_id("vuoro-tekija")).to_contain_text("Aino Virtanen")
    expect(m.get_by_test_id("tehtava")).to_have_count(3)
    sivu.get_by_test_id("sulje-modaali").click()
    expect(m).to_have_count(0)


def test_uuden_vuoron_lisays(sivu, apu):
    """Päällikkö lisää vuoron vapaalle päivälle ja se näkyy viikkotaulukossa."""
    apu.kirjaudu(sivu, "paallikko")
    apu.mene(sivu, "vuorot")
    rivi = sivu.locator("[data-testid=viikkorivi][data-tyontekija=k3]")
    rivi.get_by_test_id("lisaa-vuoro-soluun").first.click()  # Aino la
    sivu.get_by_test_id("kentta-kohde").select_option("s5")
    sivu.get_by_test_id("tallenna-vuoro").click()
    expect(sivu.get_by_test_id("modaali")).to_have_count(0)
    expect(rivi.get_by_test_id("vuoro")).to_have_count(6)
    expect(rivi).to_contain_text("Kauppakeskus Kide")
    assert any(v["tyontekijaId"] == "k3" and v["kohdeId"] == "s5" and v["pvm"] == "2026-12-05" for v in apu.tila(sivu)["vuorot"])


def test_paallekkainen_vuoro_estetaan(sivu, apu):
    """POIKKEUS: samalle henkilölle ei voi tallentaa päällekkäistä vuoroa."""
    avaa_uusi_vuoro(sivu, apu)
    sivu.get_by_test_id("kentta-tyontekija").select_option("k3")
    sivu.get_by_test_id("kentta-kohde").select_option("s3")
    sivu.get_by_test_id("kentta-pvm").fill("2026-12-03")
    sivu.get_by_test_id("kentta-alku").fill("18:00")
    sivu.get_by_test_id("kentta-loppu").fill("20:00")
    sivu.get_by_test_id("tallenna-vuoro").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("Päällekkäinen vuoro")
    expect(sivu.get_by_test_id("modaali")).to_be_visible()


def test_loppuaika_ennen_alkua_ja_alueet_pakollisia(sivu, apu):
    """POIKKEUS: loppuaika ennen alkua ja puuttuvat alueet estävät tallennuksen."""
    avaa_uusi_vuoro(sivu, apu)
    sivu.get_by_test_id("kentta-alku").fill("12:00")
    sivu.get_by_test_id("kentta-loppu").fill("10:00")
    sivu.get_by_test_id("tallenna-vuoro").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("loppuajan pitää olla alkuajan jälkeen")
    sivu.get_by_test_id("kentta-loppu").fill("14:00")
    for cb in sivu.get_by_test_id("kentta-alue").all():
        cb.uncheck()
    sivu.get_by_test_id("tallenna-vuoro").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("vähintään yksi")


def test_varoitus_viikkotunneista_vaatii_vahvistuksen(sivu, apu):
    """POIKKEUS: viikkotuntirajan ylitys näyttää varoituksen, ja tallennus vaatii 'Tallenna silti'."""
    avaa_uusi_vuoro(sivu, apu)
    sivu.get_by_test_id("kentta-tyontekija").select_option("k4")  # Mikael 34 h / 37,5 h
    sivu.get_by_test_id("kentta-kohde").select_option("s5")
    sivu.get_by_test_id("kentta-pvm").fill("2026-12-06")
    sivu.get_by_test_id("tallenna-vuoro").click()
    expect(sivu.get_by_test_id("lomake-varoitus")).to_contain_text("Viikkotunnit ylittyvät")
    expect(sivu.get_by_test_id("tallenna-vuoro")).to_have_text("Tallenna silti")
    sivu.get_by_test_id("tallenna-vuoro").click()
    expect(sivu.get_by_test_id("modaali")).to_have_count(0)


def test_sairaalle_ei_voi_antaa_vuoroa(sivu, apu):
    """POIKKEUS: sairauspoissaololla olevalle ei voi suunnitella vuoroa."""
    apu.kirjaudu(sivu, "tyontekija")
    sivu.evaluate("VV.varasto.ilmoitaSairaus(VV.varasto.nykyinen(), '2026-12-03', '2026-12-04', '')")
    sivu.get_by_test_id("kirjaudu-ulos").click()
    avaa_uusi_vuoro(sivu, apu)
    sivu.get_by_test_id("kentta-tyontekija").select_option("k3")
    sivu.get_by_test_id("kentta-kohde").select_option("s3")
    sivu.get_by_test_id("kentta-pvm").fill("2026-12-04")
    sivu.get_by_test_id("tallenna-vuoro").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("sairauspoissaolon")


def test_vuoron_muokkaus_siirtaa_tehtavat_uudelle_tekijalle(sivu, apu):
    """Kun vuoron tekijä vaihdetaan, vuoron tehtävät siirtyvät uudelle tekijälle."""
    apu.kirjaudu(sivu, "pomo")
    vuoro = next(v for v in apu.tila(sivu)["vuorot"] if v["tyontekijaId"] == "k3" and v["pvm"] == "2026-12-03")
    apu.mene(sivu, "vuorot")
    sivu.locator(f"[data-testid=vuoro][data-id={vuoro['id']}]").click()
    sivu.get_by_test_id("vuoro-muokkaa").click()
    sivu.get_by_test_id("kentta-tyontekija").select_option("k6")
    sivu.get_by_test_id("kentta-alku").fill("14:00")
    sivu.get_by_test_id("kentta-loppu").fill("17:00")
    sivu.get_by_test_id("tallenna-vuoro").click()
    expect(sivu.get_by_test_id("modaali")).to_have_count(0)
    sivu.locator(f"[data-testid=vuoro][data-id={vuoro['id']}]").click()
    expect(sivu.get_by_test_id("vuoro-tekija")).to_contain_text("Ville Heikkinen")


def test_vuoron_poisto_vahvistuksella(sivu, apu):
    """Vuoron poisto kysyy vahvistuksen; Peruuta ei poista, Poista poistaa vuoron ja sen tehtävät."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "vuorot")
    alku = sivu.get_by_test_id("vuoro").count()
    sivu.get_by_test_id("vuoro").first.click()
    sivu.get_by_test_id("vuoro-poista").click()
    sivu.get_by_test_id("vahvistus-peruuta").click()
    expect(sivu.get_by_test_id("vuoro")).to_have_count(alku)
    sivu.get_by_test_id("vuoro").first.click()
    sivu.get_by_test_id("vuoro-poista").click()
    sivu.get_by_test_id("vahvistus-ok").click()
    expect(sivu.get_by_test_id("vuoro")).to_have_count(alku - 1)


def test_kattamaton_kayntipaiva_naytetaan_ja_voidaan_paikata(sivu, apu):
    """Ensi viikon kattamaton käynti (Kide to) näkyy ja sen voi paikata yhdellä klikkauksella."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "vuorot")
    sivu.get_by_test_id("viikko-seuraava").click()
    expect(sivu.get_by_test_id("aukot-rivi")).to_contain_text("Kauppakeskus Kide")
    sivu.get_by_test_id("aukot-rivi").get_by_test_id("paikkaa-aukko").click()
    expect(sivu.get_by_test_id("kentta-kohde")).to_have_value("s5")
    expect(sivu.get_by_test_id("kentta-pvm")).to_have_value("2026-12-10")
    sivu.get_by_test_id("kentta-tyontekija").select_option("k6")
    sivu.get_by_test_id("tallenna-vuoro").click()
    expect(sivu.get_by_test_id("modaali")).to_have_count(0)
    expect(sivu.get_by_test_id("aukot-rivi")).to_have_count(0)
