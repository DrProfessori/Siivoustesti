"""Tehtävälista: suodatus, lisäys, kuittaus, kommentointi allekirjoituksella."""
from playwright.sync_api import expect


def test_tyontekijan_oletuksena_omat_tehtavat_viikolta(sivu, apu):
    """Työntekijälle näytetään oletuksena omat tämän viikon tehtävät, ja jokaisella on kohde ja alue."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "tehtavat")
    kortit = sivu.get_by_test_id("tehtava")
    assert kortit.count() == 11  # 5 vuoroa x 2 + 1 lisätyö
    for i in range(kortit.count()):
        expect(kortit.nth(i)).to_contain_text("Koivurinteen koulu")
        expect(kortit.nth(i)).to_contain_text("(sinä)")


def test_suodattimet(sivu, apu):
    """Tila-, kohde- ja aikasuodattimet rajaavat listaa."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "tehtavat")
    maara = sivu.get_by_test_id("tehtava-maara")
    sivu.get_by_test_id("suodatin-aika").select_option("kaikki")
    sivu.get_by_test_id("suodatin-tila").select_option("estetty")
    expect(sivu.get_by_test_id("tehtava")).to_have_count(1)
    expect(maara).to_have_text("1 tehtävää")
    sivu.get_by_test_id("suodatin-tila").select_option("kaikki")
    sivu.get_by_test_id("suodatin-aika").select_option("tanaan")
    sivu.get_by_test_id("suodatin-kohde").select_option("s2")
    for k in sivu.get_by_test_id("tehtava").all():
        expect(k).to_contain_text("Satamakadun toimistotalo")
    sivu.get_by_test_id("suodatin-kohde").select_option("s1")
    sivu.get_by_test_id("suodatin-tila").select_option("tehty")
    expect(sivu.locator(".vv-tyhja")).to_contain_text("Ei tehtäviä")


def test_tehtavan_lisays_vuoroon_nakyy_tekijalle(sivu, apu):
    """Työnjohtaja lisää lisätehtävän Ainon vuoroon, ja Aino näkee sen omalla viikollaan."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "tehtavat")
    sivu.get_by_test_id("uusi-tehtava").click()
    sivu.get_by_test_id("kentta-otsikko").fill("Lisätyö: pukuhuoneiden kaapit")
    sivu.get_by_test_id("kentta-kohde").select_option("s1")
    sivu.get_by_test_id("kentta-pvm").fill("2026-12-03")
    sivu.get_by_test_id("kentta-pvm").dispatch_event("change")
    sivu.get_by_test_id("kentta-vuoro").select_option(label="15:00–21:00 · Aino Virtanen")
    sivu.get_by_test_id("kentta-alue").select_option("a4")
    sivu.get_by_test_id("kentta-kiireellinen").check()
    sivu.get_by_test_id("tallenna-tehtava").click()
    expect(sivu.get_by_test_id("modaali")).to_have_count(0)
    sivu.get_by_test_id("kirjaudu-ulos").click()
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "vuorot")
    kortti = sivu.get_by_test_id("paivakortti").nth(3)
    expect(kortti).to_contain_text("Lisätyö: pukuhuoneiden kaapit")
    expect(kortti).to_contain_text("Kiireellinen")


def test_tehtavan_lisays_vaatii_otsikon(sivu, apu):
    """POIKKEUS: tehtävää ei voi tallentaa ilman otsikkoa."""
    apu.kirjaudu(sivu, "paallikko")
    apu.mene(sivu, "tehtavat")
    sivu.get_by_test_id("uusi-tehtava").click()
    sivu.get_by_test_id("tallenna-tehtava").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("otsikko")


def test_tehtavan_kuittaus_ja_palautus(sivu, apu):
    """Työntekijä kuittaa tehtävän tehdyksi ja voi palauttaa sen avoimeksi."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "tehtavat")
    sivu.get_by_test_id("suodatin-aika").select_option("tanaan")
    eka = sivu.get_by_test_id("tehtava").first
    tid = eka.get_attribute("data-id")
    eka.get_by_test_id("tehtava-tehty").click()
    kortti = sivu.locator(f"[data-testid=tehtava][data-id={tid}]")
    expect(kortti.get_by_test_id("tila")).to_contain_text("Tehty")
    kortti.get_by_test_id("tehtava-avoimeksi").click()
    expect(kortti.get_by_test_id("tila")).to_contain_text("Avoin")


def test_kommentti_tallentuu_allekirjoituksella(sivu, apu):
    """Kommentti näkyy tehtävän alla kirjoittajan nimellä, roolilla ja ajalla, ja säilyy päivityksessä."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "tehtavat")
    kortti = sivu.get_by_test_id("tehtava").nth(3)
    tid = kortti.get_attribute("data-id")
    kortti.locator("summary").click()
    kortti.get_by_test_id("kommentti-teksti").fill("Mopin varsi rikki, tarvitaan uusi.")
    kortti.get_by_test_id("kommentti-laheta").click()
    kortti = sivu.locator(f"[data-testid=tehtava][data-id={tid}]")
    expect(kortti.get_by_test_id("kommentti").last).to_contain_text("Mopin varsi rikki")
    expect(kortti.get_by_test_id("allekirjoitus").last).to_contain_text("Aino Virtanen")
    expect(kortti.get_by_test_id("allekirjoitus").last).to_contain_text("Työntekijä")
    sivu.reload()
    expect(sivu.locator(f"[data-testid=tehtava][data-id={tid}]")).to_contain_text("Kommentit (1)")


def test_tyhja_kommentti_ei_tallennu(sivu, apu):
    """POIKKEUS: tyhjää kommenttia ei tallenneta."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "tehtavat")
    kortti = sivu.get_by_test_id("tehtava").first
    kortti.locator("summary").click()
    kortti.get_by_test_id("kommentti-laheta").click()
    expect(sivu.get_by_test_id("toast-virhe").last).to_contain_text("tyhjä")


def test_tehtavan_muokkaus_ja_poisto(sivu, apu):
    """Työnjohto voi muokata tehtävän otsikkoa ja poistaa tehtävän vahvistuksen jälkeen."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "tehtavat")
    eka = sivu.get_by_test_id("tehtava").first
    tid = eka.get_attribute("data-id")
    eka.get_by_test_id("tehtava-muokkaa").click()
    sivu.get_by_test_id("kentta-otsikko").fill("Muokattu otsikko")
    sivu.get_by_test_id("tallenna-tehtava").click()
    kortti = sivu.locator(f"[data-testid=tehtava][data-id={tid}]")
    expect(kortti).to_contain_text("Muokattu otsikko")
    kortti.get_by_test_id("tehtava-poista").click()
    sivu.get_by_test_id("vahvistus-ok").click()
    expect(sivu.locator(f"[data-testid=tehtava][data-id={tid}]")).to_have_count(0)
