"""Puhtaan logiikan yksikkötestit (logiikka.js), ajetaan selaimen sisällä."""


def ajo(sivu, js):
    return sivu.evaluate(f"(() => {{ const L = VV.logiikka; return {js}; }})()")


def test_paivamaarat(sivu):
    """Viikon alku, viikkonumero, päivien lisäys ja suomalainen muotoilu."""
    assert ajo(sivu, "L.viikonAlku('2026-12-02')") == "2026-11-30"
    assert ajo(sivu, "L.viikonAlku('2026-12-06')") == "2026-11-30"
    assert ajo(sivu, "L.viikkonumero('2026-12-02')") == 49
    assert ajo(sivu, "L.viikkonumero('2027-01-01')") == 53
    assert ajo(sivu, "L.lisaaPaivia('2026-12-31', 1)") == "2027-01-01"
    assert ajo(sivu, "L.lisaaPaivia('2026-03-28', 2)") == "2026-03-30"  # kesäaikaan siirtyminen
    assert ajo(sivu, "L.fiPvm('2026-12-02')") == "ke 2.12."
    assert ajo(sivu, "L.onPvm('2026-02-30')") is False


def test_ajat_ja_paallekkaisyys(sivu):
    """Kellonajat, kesto ja päällekkäisyys (kosketus ei ole päällekkäisyys)."""
    assert ajo(sivu, "L.kesto({alku:'15:00', loppu:'21:00'})") == 6
    assert ajo(sivu, "L.paallekkain({alku:'15:00',loppu:'21:00'},{alku:'20:00',loppu:'22:00'})") is True
    assert ajo(sivu, "L.paallekkain({alku:'06:00',loppu:'10:00'},{alku:'10:00',loppu:'12:00'})") is False
    assert ajo(sivu, "Number.isNaN(L.minuutit('25:00'))") is True
    assert ajo(sivu, "L.tunnit(37.5)") == "37,5 h"


def test_oikeudet(sivu):
    """Oikeustaulukko: kuka saa tehdä mitä."""
    assert ajo(sivu, "L.voi({rooli:'tyonjohtaja'}, 'pyynnot.ratkaise')") is True
    assert ajo(sivu, "L.voi({rooli:'paallikko'}, 'pyynnot.ratkaise')") is False
    assert ajo(sivu, "L.voi({rooli:'paallikko'}, 'vuorot.muokkaa')") is True
    assert ajo(sivu, "L.voi({rooli:'tyontekija'}, 'vuorot.muokkaa')") is False
    assert ajo(sivu, "L.voi({rooli:'tyontekija'}, 'pyynnot.tee')") is True
    assert ajo(sivu, "L.voi(null, 'vuorot.nae-kaikki')") is False
    assert ajo(sivu, "L.voi({rooli:'tyonjohtaja'}, 'olematon.oikeus')") is False


def test_sijaisehdokkaiden_jarjestys(sivu):
    """Sijaisehdokkaat: vapaat ensin, varatut ja sairaat merkitään syineen."""
    tulos = ajo(sivu, """(() => {
        const t = VV.varasto.tila;
        const v = t.vuorot.find(x => x.tyontekijaId === 'k3' && x.pvm === '2026-12-02');
        return L.sijaisehdokkaat(t, Object.assign({}, v, {tyontekijaId: null, vapautti: 'k3'})).map(e => [e.kayttaja.id, e.vapaa, e.syyt.join('|')]);
    })()""")
    vapaat = [e for e in tulos if e[1]]
    assert tulos[: len(vapaat)] == vapaat, "vapaiden pitää olla listan alussa"
    sanakirja = {e[0]: e for e in tulos}
    assert sanakirja["k4"][1] is False and "päällekkäinen" in sanakirja["k4"][2]
    assert "vapautti" in sanakirja["k3"][2]
    assert sanakirja["k5"][1] is True


def test_kattavuusaukot(sivu):
    """Kattavuustarkistus löytää demodatan tarkoituksellisen aukon ensi viikolta."""
    aukot = ajo(sivu, "L.kattavuusaukot(VV.varasto.tila, '2026-12-07').map(a => [a.pvm, a.kohde.id, a.tila])")
    assert aukot == [["2026-12-10", "s5", "kattamatta"]]
    assert ajo(sivu, "L.kattavuusaukot(VV.varasto.tila, '2026-11-30').length") == 0


def test_vuoron_tarkistus_varoitukset(sivu):
    """Vuoron tarkistus antaa varoituksen ei-käyntipäivästä, menneisyydestä ja tekijän puuttumisesta."""
    r = ajo(sivu, "L.tarkistaVuoro(VV.varasto.tila, {kohdeId:'s2', pvm:'2026-11-29', alku:'06:00', loppu:'10:00', alueIdt:['a5'], tyontekijaId:null}, '2026-12-02')")
    assert r["virheet"] == []
    teksti = " ".join(r["varoitukset"])
    assert "sunnuntaisin" in teksti and "menneisyydessä" in teksti and "ei ole tekijää" in teksti


def test_xss_suojaus_esc(sivu):
    """esc() muuntaa HTML-erikoismerkit."""
    assert ajo(sivu, "L.esc('<img src=x onerror=\"a\">&\\'')") == "&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;"
