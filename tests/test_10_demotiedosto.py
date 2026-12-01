"""Yhden tiedoston demo (demo/index.html): ajan tasalla ja toimii sellaisenaan."""
import importlib.util
import pathlib

from playwright.sync_api import expect

JUURI = pathlib.Path(__file__).resolve().parent.parent
DEMO = JUURI / "demo" / "index.html"


def _rakentaja():
    spec = importlib.util.spec_from_file_location("rakenna_demo", JUURI / "tyokalut" / "rakenna_demo.py")
    moduuli = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(moduuli)
    return moduuli


def test_demo_on_ajan_tasalla():
    """demo/index.html vastaa app/-kansiota (jos ei: aja python tyokalut/rakenna_demo.py)."""
    assert DEMO.exists(), "demo/index.html puuttuu – aja python tyokalut/rakenna_demo.py"
    assert DEMO.read_text(encoding="utf-8") == _rakentaja().rakenna(), "Demo on vanhentunut – aja python tyokalut/rakenna_demo.py"


def test_demo_ei_tarvitse_muita_tiedostoja():
    """Demotiedostossa ei ole viittauksia erillisiin CSS- tai JS-tiedostoihin."""
    html = DEMO.read_text(encoding="utf-8")
    assert 'src="js/' not in html and 'href="css/' not in html


def test_demo_toimii_yksinaan(selain, tmp_path):
    """Demotiedosto toimii, vaikka se kopioidaan yksinään toiseen kansioon (kuten latauksen jälkeen)."""
    kopio = tmp_path / "Vuorovahti-demo.html"
    kopio.write_text(DEMO.read_text(encoding="utf-8"), encoding="utf-8")
    konteksti = selain.new_context()
    sivu = konteksti.new_page()
    virheet = []
    sivu.on("pageerror", lambda e: virheet.append(str(e)))
    sivu.goto(kopio.as_uri() + "?paiva=2026-12-02")
    expect(sivu.get_by_test_id("demo-ohje")).to_contain_text("testi")
    sivu.get_by_test_id("kirjaus-tunnus").fill("manager")
    sivu.get_by_test_id("kirjaus-salasana").fill("testi")
    sivu.get_by_test_id("kirjaudu").click()
    expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_contain_text("Manager")
    sivu.get_by_test_id("nav-poikkeukset").click()
    expect(sivu.locator("#sisalto[data-nakyma='poikkeukset']")).to_have_count(1)
    konteksti.close()
    assert not virheet, virheet


def test_kirjautumissivulla_tunnukset_ja_salasana(sivu):
    """Kirjautumissivun ohjeessa näkyvät tunnukset pomo, manager, tyontekija ja salasana testi."""
    ohje = sivu.get_by_test_id("demo-ohje")
    for teksti in ["pomo", "manager", "tyontekija", "testi"]:
        expect(ohje).to_contain_text(teksti)


def test_readmessa_demolinkki():
    """README:n alussa on demolinkki ja tunnukset."""
    alku = (JUURI / "README.md").read_text(encoding="utf-8")[:2500]
    assert "drprofessori.github.io/Siivoustesti" in alku
    assert "manager" in alku and "testi" in alku
