"""Savutesti: jokainen näkymän nappi jokaisella roolilla.

Testi käy läpi jokaisen roolin jokaisen näkymän ja painaa jokaista erilaista nappia
(data-testid-tunnuksen mukaan) puhtaasta tilasta. Nappi ei saa aiheuttaa
JavaScript-virhettä (conftest kaataa testin virheestä) eikä jättää sovellusta rikki.
"""
import pytest
from playwright.sync_api import expect

ROOLIT = {
    "pomo": ["yleiskatsaus", "vuorot", "tehtavat", "poikkeukset", "kohteet", "kayttajat", "loki"],
    "paallikko": ["yleiskatsaus", "vuorot", "tehtavat", "poikkeukset", "kohteet", "loki"],
    "tyontekija": ["yleiskatsaus", "vuorot", "tehtavat", "pyynnot", "kohteet"],
}
TAPAUKSET = [(r, n) for r, ns in ROOLIT.items() for n in ns]


def nappien_tunnukset(sivu):
    return sivu.evaluate("""() => [...new Set([...document.querySelectorAll('#sisalto button[data-testid]:not([disabled])')]
        .filter(b => b.offsetParent !== null).map(b => b.dataset.testid))]""")


@pytest.mark.parametrize("tunnus,nakyma", TAPAUKSET, ids=[f"{r}-{n}" for r, n in TAPAUKSET])
def test_jokainen_nappi_toimii(sivu, apu, tunnus, nakyma):
    """Jokainen näkyvä nappi reagoi ilman virheitä, ja sovellus jatkaa toimintaansa."""
    apu.kirjaudu(sivu, tunnus)
    apu.mene(sivu, nakyma)
    tunnukset = nappien_tunnukset(sivu)
    # Joissain näkymissä (esim. loki) ei ole nappeja lainkaan – silloin riittää, että näkymä aukeaa.
    for t in tunnukset:
        # Puhdas lähtötila jokaiselle napille
        sivu.evaluate("localStorage.removeItem('vuorovahti.tila.v1')")
        sivu.goto(apu.url(hash_=f"#/{nakyma}"))
        sivu.reload()
        expect(sivu.locator(f"#sisalto[data-nakyma='{nakyma}']")).to_have_count(1)
        nappi = sivu.locator(f"#sisalto button[data-testid='{t}']:not([disabled])").first
        if not nappi.is_visible():
            continue
        nappi.click()
        # Jos nappi avasi modaalin, sen pitää myös sulkeutua
        if sivu.get_by_test_id("modaali").count():
            sivu.get_by_test_id("sulje-modaali").click()
            expect(sivu.get_by_test_id("modaali")).to_have_count(0)
        # Sovellus on edelleen käyttökunnossa: valikko vastaa
        expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_be_visible()
