"""Poikkeustilanteet päästä päähän: sairauspoissaolo, vuoronvaihto ja tehtävä, jota ei voitu tehdä."""
from playwright.sync_api import expect


def kirjaudu_ulos(sivu):
    sivu.get_by_test_id("kirjaudu-ulos").click()


# ------------------------------------------------------------ sairauspoissaolo
def test_sairauspoissaolo_koko_tyonkulku(sivu, apu):
    """Aino ilmoittaa sairauden → vuorot vapautuvat → työnjohto valitsee sijaisen ja kuittaa → tehtävät siirtyvät sijaiselle."""
    # 1. Työntekijä ilmoittaa
    apu.kirjaudu(sivu, "tyontekija")
    sivu.get_by_test_id("ilmoita-sairaus").click()
    sivu.get_by_test_id("kentta-alku").fill("2026-12-02")
    sivu.get_by_test_id("kentta-loppu").fill("2026-12-03")
    sivu.get_by_test_id("kentta-viesti").fill("Toimitan todistuksen myöhemmin.")
    sivu.get_by_test_id("tallenna-sairaus").click()
    expect(sivu.get_by_test_id("toast").last).to_contain_text("2 vuoroa vapautui")
    expect(sivu.get_by_test_id("sairas-ilmoitus")).to_be_visible()
    apu.mene(sivu, "vuorot")
    expect(sivu.get_by_test_id("paivakortti").nth(2)).to_contain_text("Sairauspoissaolo")
    kirjaudu_ulos(sivu)

    # 2. Työnjohto näkee avoimet vuorot ja ilmoituksen
    apu.kirjaudu(sivu, "pomo")
    expect(sivu.get_by_test_id("poikkeus-laskuri")).to_be_visible()
    apu.mene(sivu, "poikkeukset")
    expect(sivu.get_by_test_id("avoin-vuoro")).to_have_count(2)
    expect(sivu.get_by_test_id("sairausilmoitus")).to_contain_text("Aino Virtanen")

    # 3. Sijaisen valinta: varattu henkilö on estetty, vapaa valitaan
    sivu.get_by_test_id("avoin-vuoro").first.get_by_test_id("valitse-sijainen").click()
    ehdokkaat = sivu.get_by_test_id("ehdokas")
    mikael = ehdokkaat.filter(has_text="Mikael Nieminen")  # on samaan aikaan koululla
    expect(mikael).to_have_attribute("data-vapaa", "false")
    expect(mikael.get_by_test_id("aseta-sijainen")).to_be_disabled()
    expect(ehdokkaat.filter(has_text="Aino Virtanen")).to_contain_text("sairaana")
    laura = ehdokkaat.filter(has_text="Laura Mäkinen")
    expect(laura).to_have_attribute("data-vapaa", "true")
    laura.get_by_test_id("aseta-sijainen").click()
    expect(sivu.get_by_test_id("toast").last).to_contain_text("Laura Mäkinen")
    expect(sivu.get_by_test_id("avoin-vuoro")).to_have_count(1)

    # 4. Kuittaus
    sivu.get_by_test_id("kuittaa-sairaus").click()
    expect(sivu.get_by_test_id("sairausilmoitus").get_by_test_id("pyynto-tila")).to_have_text("Kuitattu")
    kirjaudu_ulos(sivu)

    # 5. Sijainen näkee vuoron ja sen tehtävät omalla viikollaan
    apu.kirjaudu(sivu, "tyontekija3")
    apu.mene(sivu, "vuorot")
    paiva = sivu.get_by_test_id("paivakortti").nth(2)
    expect(paiva).to_contain_text("Koivurinteen koulu")
    expect(paiva).to_contain_text("Luokkien lattiat")


def test_sairauspoissaolon_tarkistukset(sivu, apu):
    """POIKKEUS: loppu ennen alkua, liian vanha alku, yli 14 päivää ja päällekkäinen ilmoitus hylätään."""
    apu.kirjaudu(sivu, "tyontekija")
    sivu.get_by_test_id("ilmoita-sairaus").click()
    tapaukset = [
        ("2026-12-04", "2026-12-03", "ennen alkupäivää"),
        ("2026-11-20", "2026-11-21", "aikaisintaan eiliselle"),
        ("2026-12-02", "2026-12-31", "enintään 14"),
    ]
    for alku, loppu, odotettu in tapaukset:
        sivu.get_by_test_id("kentta-alku").fill(alku)
        sivu.get_by_test_id("kentta-loppu").fill(loppu)
        sivu.get_by_test_id("tallenna-sairaus").click()
        expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text(odotettu)
    sivu.get_by_test_id("kentta-alku").fill("2026-12-02")
    sivu.get_by_test_id("kentta-loppu").fill("2026-12-02")
    sivu.get_by_test_id("tallenna-sairaus").click()
    sivu.get_by_test_id("ilmoita-sairaus").click()
    sivu.get_by_test_id("tallenna-sairaus").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("jo sairauspoissaolo")


# ------------------------------------------------------------ vuoronvaihto
def test_vaihtopyynto_hyvaksytaan_ehdotetulle(sivu, apu):
    """Aino pyytää vaihtoa ja ehdottaa Lauraa → työnjohtaja hyväksyy → vuoro siirtyy Lauralle ja Aino näkee päätöksen."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "vuorot")
    sivu.get_by_test_id("paivakortti").nth(4).get_by_test_id("avaa-vuoro").click()  # pe
    sivu.get_by_test_id("vuoro-pyyda-vaihto").click()
    sivu.get_by_test_id("kentta-syy").fill("Lapsen joulujuhla perjantaina")
    sivu.get_by_test_id("kentta-ehdotettu").select_option("k5")
    sivu.get_by_test_id("tallenna-vaihto").click()
    expect(sivu.get_by_test_id("toast").last).to_contain_text("Vaihtopyyntö lähetetty")
    apu.mene(sivu, "pyynnot")
    expect(sivu.get_by_test_id("pyynto").first.get_by_test_id("pyynto-tila")).to_have_text("Odottaa")
    kirjaudu_ulos(sivu)

    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "poikkeukset")
    rivi = sivu.get_by_test_id("vaihtopyynto").filter(has_text="Aino Virtanen")
    rivi.get_by_test_id("ratkaise-vaihto").click()
    expect(sivu.get_by_test_id("kentta-sijainen")).to_have_value("k5")
    sivu.get_by_test_id("kentta-perustelu").fill("Ok, Laura tekee.")
    sivu.get_by_test_id("hyvaksy-vaihto").click()
    expect(sivu.get_by_test_id("toast").last).to_contain_text("hyväksytty")
    kirjaudu_ulos(sivu)

    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "pyynnot")
    expect(sivu.get_by_test_id("pyynto").first).to_contain_text("Hyväksytty")
    expect(sivu.get_by_test_id("pyynto").first).to_contain_text("Ok, Laura tekee.")
    apu.mene(sivu, "vuorot")
    expect(sivu.get_by_test_id("paivakortti").nth(4)).to_contain_text("Vapaapäivä")
    vuorot = apu.tila(sivu)["vuorot"]
    assert any(v["tyontekijaId"] == "k5" and v["kohdeId"] == "s1" and v["pvm"] == "2026-12-04" for v in vuorot)


def test_vaihtopyynnon_hylkays_vaatii_perustelun(sivu, apu):
    """POIKKEUS: hylkäys ilman perustelua estetään; perustelun kanssa pyyntö hylätään ja vuoro pysyy pyytäjällä."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "poikkeukset")
    sivu.get_by_test_id("ratkaise-vaihto").first.click()  # valmis demopyyntö: Mikael la
    sivu.get_by_test_id("hylkaa-vaihto").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("perustelu")
    sivu.get_by_test_id("kentta-perustelu").fill("Elina on jo täydet tunnit.")
    sivu.get_by_test_id("hylkaa-vaihto").click()
    expect(sivu.get_by_test_id("vaihtopyynto")).to_have_count(0)
    p = next(x for x in apu.tila(sivu)["pyynnot"] if x["tyyppi"] == "vaihto")
    assert p["tila"] == "hylatty"
    v = next(x for x in apu.tila(sivu)["vuorot"] if x["id"] == p["vuoroId"])
    assert v["tyontekijaId"] == "k4"


def test_hyvaksytty_vaihto_ilman_sijaista_jaa_avoimeksi(sivu, apu):
    """Jos sijaista ei valita, hyväksytty vuoro jää avoimeksi ja näkyy 'Ilman tekijää' -rivillä."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "poikkeukset")
    sivu.get_by_test_id("ratkaise-vaihto").first.click()
    sivu.get_by_test_id("kentta-sijainen").select_option("")
    sivu.get_by_test_id("hyvaksy-vaihto").click()
    expect(sivu.get_by_test_id("avoin-vuoro")).to_have_count(1)
    apu.mene(sivu, "vuorot")
    expect(sivu.get_by_test_id("avoimet-rivi")).to_contain_text("Kauppakeskus Kide")


def test_vaihtopyynnon_peruminen_ja_kaksoispyynto(sivu, apu):
    """Työntekijä voi perua odottavan pyynnön; samaan vuoroon ei voi tehdä kahta pyyntöä."""
    apu.kirjaudu(sivu, "tyontekija2")
    apu.mene(sivu, "pyynnot")
    sivu.get_by_test_id("peru-pyynto").click()
    expect(sivu.get_by_test_id("pyynto").first.get_by_test_id("pyynto-tila")).to_have_text("Peruttu")
    r = sivu.evaluate("""() => { const k = VV.varasto.nykyinen();
        const v = VV.varasto.tila.vuorot.find(x => x.tyontekijaId === k.id && x.pvm === '2026-12-03');
        return [VV.varasto.pyydaVaihtoa(k, v.id, 'Syy numero yksi', ''), VV.varasto.pyydaVaihtoa(k, v.id, 'Syy numero kaksi', '')]; }""")
    assert r[0]["ok"] and not r[1]["ok"] and "jo odottava" in r[1]["virhe"]


# ------------------------------------------------------------ este tehtävässä
def test_ei_voitu_tehda_ilmoitus_ja_siirto(sivu, apu):
    """Aino ilmoittaa, ettei tehtävää voitu tehdä → syy jää kommentiksi allekirjoituksella → päällikkö siirtää tehtävän huomiselle."""
    apu.kirjaudu(sivu, "tyontekija")
    apu.mene(sivu, "tehtavat")
    sivu.get_by_test_id("suodatin-aika").select_option("tanaan")
    kortti = sivu.get_by_test_id("tehtava").first
    tid = kortti.get_attribute("data-id")
    kortti.get_by_test_id("tehtava-este").click()
    sivu.get_by_test_id("tallenna-este").click()
    expect(sivu.get_by_test_id("lomake-virhe")).to_contain_text("Kerro syy")
    sivu.get_by_test_id("pikasyy-0").check()
    sivu.get_by_test_id("kentta-syy").type("Luokka 204 lukossa.")
    sivu.get_by_test_id("tallenna-este").click()
    kortti = sivu.locator(f"[data-testid=tehtava][data-id={tid}]")
    expect(kortti.get_by_test_id("tila")).to_contain_text("Ei voitu tehdä")
    expect(kortti.get_by_test_id("kommentti").last).to_contain_text("Tila lukittu / ei pääsyä. Luokka 204 lukossa.")
    expect(kortti.get_by_test_id("allekirjoitus").last).to_contain_text("Aino Virtanen")
    kirjaudu_ulos(sivu)

    apu.kirjaudu(sivu, "paallikko")
    apu.mene(sivu, "poikkeukset")
    lista = sivu.get_by_test_id("estetyt-lista")
    expect(lista.get_by_test_id("tehtava")).to_have_count(2)
    lista.locator(f"[data-testid=tehtava][data-id={tid}]").get_by_test_id("siirra-tehtava").click()
    expect(sivu.get_by_test_id("kentta-pvm")).to_have_value("2026-12-03")
    sivu.get_by_test_id("tallenna-siirto").click()
    expect(sivu.get_by_test_id("estetyt-lista").get_by_test_id("tehtava")).to_have_count(1)
    t = next(x for x in apu.tila(sivu)["tehtavat"] if x["id"] == tid)
    assert t["tila"] == "avoin" and t["pvm"] == "2026-12-03" and t["vuoroId"]
    assert t["kommentit"][-1]["tyyppi"] == "jarjestelma"


def test_esteen_kuittaus(sivu, apu):
    """Työnjohto voi kuitata esteen ('ei tehdä'), jolloin se poistuu poikkeuslistalta."""
    apu.kirjaudu(sivu, "pomo")
    apu.mene(sivu, "poikkeukset")
    sivu.get_by_test_id("estetyt-lista").get_by_test_id("kuittaa-este").click()
    expect(sivu.get_by_test_id("estetyt-lista").get_by_test_id("tehtava")).to_have_count(0)


def test_siirto_menneisyyteen_estetaan(sivu, apu):
    """POIKKEUS: estettyä tehtävää ei voi siirtää menneelle päivälle."""
    apu.kirjaudu(sivu, "pomo")
    r = sivu.evaluate("""() => { const t = VV.varasto.tila.tehtavat.find(x => x.tila === 'estetty');
        return VV.varasto.siirraTehtava(VV.varasto.nykyinen(), t.id, '2026-11-01', ''); }""")
    assert not r["ok"] and "menneisyydessä" in r["virhe"]
