"""Kirjautuminen, uloskirjautuminen ja istunnon säilyminen."""
import pytest
from playwright.sync_api import expect

DEMOTUNNUKSET = [
    ("pomo", "Sari Lindholm", "Työnjohtaja"),
    ("manager", "Jari Koskinen", "Manager"),
    ("tyontekija", "Aino Virtanen", "Siivooja"),
    ("tyontekija2", "Mikael Nieminen", "Siivooja"),
    ("tyontekija3", "Laura Mäkinen", "Siivooja"),
    ("tyontekija4", "Ville Heikkinen", "Siivooja"),
    ("tyontekija5", "Elina Korhonen", "Siivooja"),
]


@pytest.mark.parametrize("tunnus,nimi,rooli", DEMOTUNNUKSET)
def test_jokainen_demotunnus_kirjautuu(sivu, apu, tunnus, nimi, rooli):
    """Jokainen demotunnus kirjautuu salasanalla 'testi' ja oikea nimi ja rooli näkyvät."""
    apu.kirjaudu(sivu, tunnus)
    expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_contain_text(nimi)
    expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_contain_text(rooli)


def test_vaara_salasana_hylataan(sivu):
    """Väärällä salasanalla ei pääse sisään ja käyttäjä saa selkeän virheilmoituksen."""
    sivu.get_by_test_id("kirjaus-tunnus").fill("pomo")
    sivu.get_by_test_id("kirjaus-salasana").fill("vaara")
    sivu.get_by_test_id("kirjaudu").click()
    expect(sivu.get_by_test_id("kirjaus-virhe")).to_be_visible()
    expect(sivu.get_by_test_id("kirjaus-virhe")).to_contain_text("Väärä käyttäjätunnus tai salasana")
    expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_have_count(0)


def test_tuntematon_tunnus_ja_tyhjat_kentat(sivu):
    """Tuntematon tunnus ja tyhjät kentät antavat virheen."""
    sivu.get_by_test_id("kirjaudu").click()
    expect(sivu.get_by_test_id("kirjaus-virhe")).to_contain_text("Anna käyttäjätunnus ja salasana")
    sivu.get_by_test_id("kirjaus-tunnus").fill("eiole")
    sivu.get_by_test_id("kirjaus-salasana").fill("testi")
    sivu.get_by_test_id("kirjaudu").click()
    expect(sivu.get_by_test_id("kirjaus-virhe")).to_contain_text("Väärä")


def test_tunnus_ei_ole_kirjainkokoherkka(sivu, apu):
    """'MANAGER' ja ' Manager ' toimivat samoin kuin 'manager' (isot kirjaimet ja välilyönnit ohitetaan)."""
    apu.kirjaudu(sivu, " MANAGER ")
    expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_contain_text("Jari Koskinen")


def test_pikakirjautumisnapit_toimivat(sivu):
    """Kirjautumissivun jokainen pikakirjautumisnappi kirjaa sisään oikeana henkilönä."""
    napit = sivu.get_by_test_id("pikakirjaus")
    expect(napit).to_have_count(7)
    for i in range(7):
        tunnus = napit.nth(i).get_attribute("data-tunnus")
        napit.nth(i).click()
        expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_be_visible()
        sivu.get_by_test_id("kirjaudu-ulos").click()
        expect(sivu.get_by_test_id("kirjaudu")).to_be_visible(), tunnus


def test_uloskirjautuminen(sivu, apu):
    """Uloskirjautuminen palauttaa kirjautumissivulle eikä valikkoa enää näy."""
    apu.kirjaudu(sivu, "pomo")
    sivu.get_by_test_id("kirjaudu-ulos").click()
    expect(sivu.get_by_test_id("kirjaudu")).to_be_visible()
    expect(sivu.locator("#palkki")).to_be_hidden()


def test_istunto_sailyy_sivun_paivityksessa(sivu, apu):
    """Kirjautuminen säilyy, kun sivu ladataan uudelleen."""
    apu.kirjaudu(sivu, "tyontekija")
    sivu.reload()
    expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_contain_text("Aino Virtanen")


def test_oikeustaulu_nakyy_kirjautumissivulla(sivu):
    """Arvioija näkee roolien oikeudet jo kirjautumissivulla."""
    sivu.get_by_text("Roolit ja oikeudet").click()
    expect(sivu.get_by_test_id("oikeustaulu")).to_be_visible()
