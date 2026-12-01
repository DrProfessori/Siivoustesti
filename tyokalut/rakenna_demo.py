"""Rakentaa demo/index.html:n: koko sovellus (app/) yhtenä tiedostona.

Yksi tiedosto aukeaa tuplaklikkaamalla mistä tahansa (myös zipin sisältä) ja
linkkinä selaimessa ilman erillisiä CSS- ja JS-tiedostoja.

Aja aina, kun muutat app/-kansiota:  python tyokalut/rakenna_demo.py
Testi tests/test_10_demotiedosto.py huomauttaa, jos demo on vanhentunut.
"""
from __future__ import annotations

import pathlib
import sys

JUURI = pathlib.Path(__file__).resolve().parent.parent
APP = JUURI / "app"
KOHDE = JUURI / "demo" / "index.html"
SKRIPTIT = ["logiikka", "demodata", "varasto", "kayttoliittyma"]


def rakenna() -> str:
    html = (APP / "index.html").read_text(encoding="utf-8")
    css = (APP / "css" / "vuorovahti.css").read_text(encoding="utf-8")
    html = html.replace('<link rel="stylesheet" href="css/vuorovahti.css">', "<style>\n" + css + "</style>")
    for nimi in SKRIPTIT:
        js = (APP / "js" / f"{nimi}.js").read_text(encoding="utf-8").replace("</script", "<\\/script")
        html = html.replace(f'<script src="js/{nimi}.js"></script>', f"<script>/* {nimi}.js */\n{js}</script>")
    if 'src="js/' in html or 'href="css/' in html:
        raise SystemExit("Virhe: kaikkia tiedostoja ei saatu upotettua (onko index.html:n script-rivejä muutettu?)")
    huom = "<!-- AUTOMAATTISESTI RAKENNETTU tiedostosta app/ (tyokalut/rakenna_demo.py). Älä muokkaa käsin. -->\n"
    return html.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n" + huom, 1)


if __name__ == "__main__":
    KOHDE.parent.mkdir(exist_ok=True)
    KOHDE.write_text(rakenna(), encoding="utf-8", newline="\n")
    print(f"Rakennettu: {KOHDE.relative_to(JUURI)} ({KOHDE.stat().st_size // 1024} kt)")
    sys.exit(0)
