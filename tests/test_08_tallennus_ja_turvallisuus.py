"""Tietojen säilyminen, demodatan palautus, XSS-suoja ja käytettävyys (näppäimistö, mobiili)."""
from playwright.sync_api import expect


def test_muutokset_sailyvat_paivityksessa(sivu, apu):
    """Lisätty vuoro säilyy, kun sivu ladataan uudelleen."""
    apu.kirjaudu(sivu, "pomo")
    ennen = len(apu.tila(sivu)["vuorot"])
    apu.mene(sivu, "vuorot")
    sivu.get_by_test_id("lisaa-vuoro-soluun").first.click()
    sivu.get_by_test_id("kentta-kohde").select_option("s5")
    sivu.get_by_test_id("tallenna-vuoro").click()
    sivu.reload()
    assert len(apu.tila(sivu)["vuorot"]) == ennen + 1


def test_demodatan_palautus_tyonjohtajana(sivu, apu):
    """'Demodata'-nappi palauttaa alkutilan vahvistuksen jälkeen."""
    apu.kirjaudu(sivu, "pomo")
    alku = len(apu.tila(sivu)["vuorot"])
    sivu.evaluate("VV.varasto.poistaVuoro(VV.varasto.nykyinen(), VV.varasto.tila.vuorot[0].id)")
    assert len(apu.tila(sivu)["vuorot"]) == alku - 1
    sivu.get_by_test_id("palauta-demo").click()
    sivu.get_by_test_id("vahvistus-ok").click()
    expect(sivu.get_by_test_id("toast").last).to_contain_text("palautettu")
    assert len(apu.tila(sivu)["vuorot"]) == alku
    expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_contain_text("Sari Lindholm")


def test_demodatan_palautus_kirjautumissivulta(sivu, apu):
    """Arvioija voi palauttaa demodatan myös kirjautumissivulta."""
    apu.kirjaudu(sivu, "pomo")
    sivu.evaluate("VV.varasto.tila.vuorot.length = 0; VV.varasto.tallenna()")
    sivu.get_by_test_id("kirjaudu-ulos").click()
    sivu.get_by_test_id("palauta-demo-kirjaus").click()
    sivu.get_by_test_id("vahvistus-ok").click()
    assert len(apu.tila(sivu)["vuorot"]) > 50


def test_vioittunut_tallennus_ei_kaada_sovellusta(sivu, apu):
    """Jos selaimen tallennus on rikki, sovellus luo demodatan uudelleen."""
    sivu.evaluate("localStorage.setItem('vuorovahti.tila.v1', '{rikki')")
    sivu.reload()
    apu.kirjaudu(sivu, "pomo")
    assert len(apu.tila(sivu)["vuorot"]) > 50


def test_xss_kommentissa_ei_suoriteta(sivu, apu):
    """Kommenttiin kirjoitettu HTML/JS näkyy tekstinä eikä suoritu."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "tehtavat")
    kortti = sivu.get_by_test_id("tehtava").first
    tid = kortti.get_attribute("data-id")
    kortti.locator("summary").click()
    haitta = '<img src=x onerror="window.__xss=1"><b>lihava</b>'
    kortti.get_by_test_id("kommentti-teksti").fill(haitta)
    kortti.get_by_test_id("kommentti-laheta").click()
    kortti = sivu.locator(f"[data-testid=tehtava][data-id={tid}]")
    expect(kortti.get_by_test_id("kommentti").last).to_contain_text("<img src=x")
    assert sivu.evaluate("window.__xss") is None
    expect(kortti.get_by_test_id("kommentti").last).to_contain_text("<b>lihava</b>")
    assert kortti.get_by_test_id("kommentti").last.locator("img").count() == 0


def test_xss_kayttajan_nimessa(sivu, apu):
    """Käyttäjän nimeen syötetty skripti ei suoritu missään näkymässä."""
    apu.kirjaudu(sivu, "pomo")
    sivu.evaluate("""VV.varasto.luoKayttaja(VV.varasto.nykyinen(), {nimi:'<script>window.__xss=2</script>Paha', tunnus:'paha', salasana:'1234', rooli:'tyontekija'})""")
    for n in ["kayttajat", "vuorot", "loki"]:
        apu.mene(sivu, n)
    assert sivu.evaluate("window.__xss") is None


def test_modaali_sulkeutuu_escilla_ja_taustasta(sivu, apu):
    """Modaali sulkeutuu Esc-näppäimellä ja taustaa klikkaamalla."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "vuorot")
    sivu.get_by_test_id("uusi-vuoro").click()
    expect(sivu.get_by_test_id("modaali")).to_be_visible()
    sivu.keyboard.press("Escape")
    expect(sivu.get_by_test_id("modaali")).to_have_count(0)
    sivu.get_by_test_id("uusi-vuoro").click()
    sivu.locator("#modaali").click(position={"x": 5, "y": 5})
    expect(sivu.get_by_test_id("modaali")).to_have_count(0)


def test_kirjautuminen_nappaimistolla(sivu):
    """Kirjautuminen onnistuu pelkällä näppäimistöllä (Tab + Enter)."""
    sivu.get_by_test_id("kirjaus-tunnus").focus()
    sivu.keyboard.type("pomo")
    sivu.keyboard.press("Tab")
    sivu.keyboard.type("testi")
    sivu.keyboard.press("Enter")
    expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_be_visible()


def test_mobiilinakyma(selain, apu):
    """Puhelinleveydellä (390 px) sivu ei vieritä vaakasuunnassa ja oma viikko näkyy."""
    konteksti = selain.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    sivu = konteksti.new_page()
    sivu.goto(apu.url())
    apu.kirjaudu(sivu, "tyontekija")
    for n in ["yleiskatsaus", "vuorot", "tehtavat", "pyynnot", "kohteet"]:
        apu.mene(sivu, n)
        leveys = sivu.evaluate("document.documentElement.scrollWidth")
        assert leveys <= 392, f"{n}: sivu leveämpi kuin näyttö ({leveys}px)"
    expect(sivu.get_by_test_id("oma-viikko")).to_have_count(0)
    apu.mene(sivu, "vuorot")
    expect(sivu.get_by_test_id("oma-viikko")).to_be_visible()
    konteksti.close()
