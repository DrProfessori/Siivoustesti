"""Muodostaa test-raportit-haaran README.md:n: taulukko kaikista arkistoiduista testiajoista.

Käyttö: python tyokalut/raporttihakemisto.py raportit > README.md
Lukee jokaisen alikansion tulokset.json-tiedoston (conftest.py kirjoittaa ne).
"""
from __future__ import annotations

import json
import pathlib
import sys


def main(juuri: str) -> str:
    kansiot = sorted((p for p in pathlib.Path(juuri).iterdir() if p.is_dir()), reverse=True)
    rivit = []
    for k in kansiot:
        tiedosto = k / "tulokset.json"
        if not tiedosto.exists():
            continue
        y = json.loads(tiedosto.read_text(encoding="utf-8"))["yhteenveto"]
        merkki = "✅" if y["hylatty"] == 0 else "❌"
        kuvaus = (y.get("kuvaus") or "").splitlines()[0][:70].replace("|", "/") if y.get("kuvaus") else ""
        rivit.append(
            f"| {merkki} | {k.name} | {y['lapi']} / {y['testeja']} | {y['hylatty']} | {y['kesto_s']} s | "
            f"{y.get('haara', '')} | {y.get('commit', '')} | {kuvaus} | "
            f"[HTML]({k.as_posix()}/raportti.html) · [MD]({k.as_posix()}/yhteenveto.md) · [JSON]({k.as_posix()}/tulokset.json) |"
        )
    otsikko = [
        "# Vuorovahti – testiraporttien arkisto",
        "",
        "Tämän haaran sisällön kirjoittaa GitHub Actions automaattisesti (`.github/workflows/testit.yml`).",
        "Jokainen testiajo tallentuu omaan kansioonsa, eikä vanhoja raportteja poisteta. Uusimmat ensin.",
        "",
        "HTML-raportin saa luettavaksi lataamalla tiedoston tai avaamalla sen GitHubissa → *Raw* → tallenna → avaa selaimessa.",
        "",
        f"Ajoja yhteensä: **{len(rivit)}**",
        "",
        "| | Ajo | Läpi | Hylätty | Kesto | Haara | Commit | Kuvaus | Raportit |",
        "|---|---|---|---|---|---|---|---|---|",
    ]
    return "\n".join(otsikko + rivit) + "\n"


if __name__ == "__main__":
    print(main(sys.argv[1] if len(sys.argv) > 1 else "raportit"), end="")
