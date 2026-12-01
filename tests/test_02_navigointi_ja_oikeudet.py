"""Navigointi näkymästä toiseen ja roolien oikeudet."""
import pytest
from playwright.sync_api import expect

VALIKKO = {
    "pomo": ["yleiskatsaus", "vuorot", "tehtavat", "poikkeukset", "kohteet", "kayttajat", "loki"],
    "paallikko": ["yleiskatsaus", "vuorot", "tehtavat", "poikkeukset", "kohteet", "loki"],
    "tyontekija": ["yleiskatsaus", "vuorot", "tehtavat", "pyynnot", "kohteet"],
}
KAIKKI = ["yleiskatsaus", "vuorot", "tehtavat", "poikkeukset", "pyynnot", "kohteet", "kayttajat", "loki"]


@pytest.mark.parametrize("tunnus", VALIKKO.keys())
def test_valikossa_vain_roolin_nakymat(sivu, apu, tunnus):
    """Valikossa näkyvät täsmälleen roolille kuuluvat näkymät."""
    apu.kirjaudu(sivu, tunnus)
    for n in KAIKKI:
        expect(sivu.get_by_test_id(f"nav-{n}")).to_have_count(1 if n in VALIKKO[tunnus] else 0)


@pytest.mark.parametrize("tunnus", VALIKKO.keys())
def test_jokaiseen_nakymaan_paasee_ja_takaisin(sivu, apu, tunnus):
    """Jokainen valikon linkki avaa oikean näkymän, ja selaimen Takaisin-nappi toimii."""
    apu.kirjaudu(sivu, tunnus)
    for n in VALIKKO[tunnus]:
        apu.mene(sivu, n)
        expect(sivu.get_by_test_id(f"nav-{n}")).to_have_attribute("aria-current", "page")
        expect(sivu.locator("#sisalto h1")).to_be_visible()
    sivu.go_back()
    expect(sivu.locator(f"#sisalto[data-nakyma='{VALIKKO[tunnus][-2]}']")).to_have_count(1)


def test_tyontekija_ei_paase_kielletyille_sivuille_osoitteella(sivu, apu):
    """Työntekijä ohjataan yleiskatsaukseen, jos hän kirjoittaa kielletyn sivun osoitteen."""
    apu.kirjaudu(sivu, "tyontekija")
    for n in ["kayttajat", "loki", "poikkeukset"]:
        sivu.goto(apu.url(hash_=f"#/{n}"))
        expect(sivu.locator("#sisalto[data-nakyma='yleiskatsaus']")).to_have_count(1)


def test_tyontekijalla_ei_muokkausnappeja(sivu, apu):
    """Työntekijä ei näe vuorojen tai tehtävien lisäys-, muokkaus- tai poistonappeja."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "vuorot")
    expect(sivu.get_by_test_id("uusi-vuoro")).to_have_count(0)
    sivu.get_by_test_id("nayta-kaikki").click()
    expect(sivu.get_by_test_id("lisaa-vuoro-soluun")).to_have_count(0)
    sivu.get_by_test_id("vuoro").first.click()
    expect(sivu.get_by_test_id("vuoro-muokkaa")).to_have_count(0)
    expect(sivu.get_by_test_id("vuoro-poista")).to_have_count(0)
    sivu.keyboard.press("Escape")
    apu.mene(sivu, "tehtavat")
    expect(sivu.get_by_test_id("uusi-tehtava")).to_have_count(0)
    expect(sivu.get_by_test_id("tehtava-muokkaa")).to_have_count(0)
    expect(sivu.get_by_test_id("tehtava-poista")).to_have_count(0)
    apu.mene(sivu, "kohteet")
    expect(sivu.get_by_test_id("uusi-kohde")).to_have_count(0)


def test_tyontekija_voi_kuitata_vain_omia_tehtavia(sivu, apu):
    """Kaikkien tehtävien listassa työntekijän kuittausnapit näkyvät vain omissa tehtävissä."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "tehtavat")
    sivu.get_by_test_id("suodatin-nayta").select_option("kaikki")
    sivu.get_by_test_id("suodatin-aika").select_option("tanaan")
    kortit = sivu.get_by_test_id("tehtava")
    assert kortit.count() > 3
    for i in range(kortit.count()):
        kortti = kortit.nth(i)
        oma = "(sinä)" in kortti.inner_text()
        assert (kortti.get_by_test_id("tehtava-tehty").count() > 0) == oma


def test_paallikko_suunnittelee_mutta_ei_hallitse_kayttajia(sivu, apu):
    """Vuoropäällikkö voi lisätä vuoroja ja tehtäviä, mutta ei ratkaista vaihtopyyntöjä eikä hallita käyttäjiä."""
    apu.kirjaudu(sivu, "paallikko")
    apu.mene(sivu, "vuorot")
    expect(sivu.get_by_test_id("uusi-vuoro")).to_be_visible()
    apu.mene(sivu, "tehtavat")
    expect(sivu.get_by_test_id("uusi-tehtava")).to_be_visible()
    apu.mene(sivu, "poikkeukset")
    expect(sivu.get_by_test_id("vaihtopyynto")).to_have_count(1)
    expect(sivu.get_by_test_id("ratkaise-vaihto")).to_have_count(0)
    expect(sivu.get_by_test_id("palauta-demo")).to_have_count(0)


def test_oikeudet_tarkistetaan_myos_logiikassa(sivu, apu):
    """Vaikka nappi ohitettaisiin, varasto kieltää työntekijältä vuoron poiston ja käyttäjän luonnin."""
    apu.kirjaudu(sivu, "tyontekija")
    tulos = sivu.evaluate("""() => {
        const k = VV.varasto.nykyinen();
        const v = VV.varasto.tila.vuorot[0].id;
        return [VV.varasto.poistaVuoro(k, v), VV.varasto.luoKayttaja(k, {nimi:'Hakkeri', tunnus:'hakkeri', salasana:'1234', rooli:'tyonjohtaja'})];
    }""")
    assert all(not t["ok"] and "oikeutta" in t["virhe"] for t in tulos)


def test_yleiskatsauksen_ruudut_vievat_nakymiin(sivu, apu):
    """Yleiskatsauksen tilastoruutujen klikkaus vie oikeaan näkymään."""
    apu.kirjaudu(sivu, "pomo")
    sivu.get_by_test_id("ruutu").nth(1).click()
    expect(sivu.locator("#sisalto[data-nakyma='poikkeukset']")).to_have_count(1)
    apu.mene(sivu, "yleiskatsaus")
    sivu.get_by_test_id("ruutu").nth(0).click()
    expect(sivu.locator("#sisalto[data-nakyma='vuorot']")).to_have_count(1)
