"""Yhteiset testiapurit ja testiraportin muodostus.

- Jokainen testi saa puhtaan selainikkunan (uusi selainkonteksti = tyhjä localStorage).
- "Tänään" lukitaan URL-parametrilla ?paiva=2026-12-02 (keskiviikko), jotta
  tulokset ovat aina samat päivästä riippumatta.
- Jos sivulla tapahtuu JavaScript-virhe, testi kaatuu automaattisesti.
- Ajon lopuksi kirjoitetaan raportti kansioon reports/<aikaleima>/:
  raportti.html, tulokset.json, yhteenveto.md ja kuvakaappaukset epäonnistuneista.
"""
from __future__ import annotations

import datetime as dt
import html
import json
import os
import pathlib
import platform

import pytest
from playwright.sync_api import Page, expect, sync_playwright

JUURI = pathlib.Path(__file__).resolve().parent.parent
SOVELLUS = JUURI / "app" / "index.html"
TESTIPAIVA = "2026-12-02"
SALASANA = "testi"

RAPORTTI_JUURI = pathlib.Path(os.environ.get("RAPORTTI_KANSIO", JUURI / "reports"))
AIKALEIMA = dt.datetime.now().strftime("%Y-%m-%d_%H%M%S")
RAPORTTI = RAPORTTI_JUURI / AIKALEIMA
_tulokset: list[dict] = []
_alku = dt.datetime.now()


def sovellus_url(paiva: str = TESTIPAIVA, hash_: str = "") -> str:
    """Sovelluksen osoite. Oletuksena avataan tiedosto suoraan (file://),
    BASE_URL-ympäristömuuttujalla voi testata julkaistua demoa."""
    base = os.environ.get("BASE_URL") or SOVELLUS.as_uri()
    return f"{base}?paiva={paiva}{hash_}"


# ---------------------------------------------------------------- selain
@pytest.fixture(scope="session")
def selain():
    with sync_playwright() as p:
        asetukset: dict = {"headless": os.environ.get("NAYTA_SELAIN") != "1"}
        if os.environ.get("PW_KANAVA"):
            asetukset["channel"] = os.environ["PW_KANAVA"]
        if os.environ.get("PW_SELAIN_POLKU"):
            asetukset["executable_path"] = os.environ["PW_SELAIN_POLKU"]
        b = p.chromium.launch(**asetukset)
        yield b
        b.close()


@pytest.fixture
def sivu(selain, request) -> Page:
    konteksti = selain.new_context(viewport={"width": 1400, "height": 900}, locale="fi-FI")
    pg = konteksti.new_page()
    pg.set_default_timeout(5000)
    virheet: list[str] = []
    pg.on("pageerror", lambda e: virheet.append(f"JS-virhe: {e}"))
    pg.on("console", lambda m: virheet.append(f"Konsolivirhe: {m.text}") if m.type == "error" else None)
    pg.on("dialog", lambda d: (virheet.append(f"Odottamaton selaimen dialogi: {d.message}"), d.dismiss()))
    pg.goto(sovellus_url())
    expect(pg.locator("html[data-valmis='1']")).to_have_count(1)
    yield pg
    tulos = getattr(request.node, "tulos_call", None)
    if tulos is not None and tulos.failed:
        (RAPORTTI / "kuvat").mkdir(parents=True, exist_ok=True)
        polku = RAPORTTI / "kuvat" / f"{request.node.name[:80]}.png"
        try:
            pg.screenshot(path=str(polku), full_page=True)
            request.node.kuvakaappaus = f"kuvat/{polku.name}"
        except Exception:  # noqa: BLE001 – kuvakaappaus ei saa kaataa raporttia
            pass
    konteksti.close()
    assert not virheet, "Sivulla tapahtui virheitä:\n" + "\n".join(virheet)


# ---------------------------------------------------------------- apurit
def kirjaudu(sivu: Page, tunnus: str, salasana: str = SALASANA) -> None:
    sivu.get_by_test_id("kirjaus-tunnus").fill(tunnus)
    sivu.get_by_test_id("kirjaus-salasana").fill(salasana)
    sivu.get_by_test_id("kirjaudu").click()
    expect(sivu.get_by_test_id("nykyinen-kayttaja")).to_be_visible()


def mene(sivu: Page, nakyma: str) -> None:
    sivu.get_by_test_id(f"nav-{nakyma}").click()
    expect(sivu.locator(f"#sisalto[data-nakyma='{nakyma}']")).to_have_count(1)


def tila(sivu: Page) -> dict:
    """Lukee sovelluksen tallennetun tilan suoraan selaimesta."""
    return sivu.evaluate("JSON.parse(localStorage.getItem('vuorovahti.tila.v1'))")


@pytest.fixture
def apu():
    class Apu:
        kirjaudu = staticmethod(kirjaudu)
        mene = staticmethod(mene)
        tila = staticmethod(tila)
        url = staticmethod(sovellus_url)
    return Apu


# ---------------------------------------------------------------- raportti
@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    rep = outcome.get_result()
    setattr(item, f"tulos_{rep.when}", rep)


def pytest_runtest_logreport(report):
    if report.when == "call" or (report.when == "setup" and report.outcome != "passed") or (report.when == "teardown" and report.failed):
        _tulokset.append({
            "testi": report.nodeid,
            "tiedosto": report.nodeid.split("::")[0],
            "nimi": report.nodeid.split("::")[-1],
            "tulos": "virhe" if report.when != "call" and report.failed else report.outcome,
            "vaihe": report.when,
            "kesto_s": round(report.duration, 3),
            "kuvaus": "",
            "viesti": str(report.longrepr)[-3000:] if report.failed else "",
        })


def pytest_collection_modifyitems(items):
    # Tallennetaan testien docstringit raporttiin (selkokielinen kuvaus)
    for item in items:
        doc = (getattr(item.function, "__doc__", "") or "").strip().splitlines()
        item.user_properties.append(("kuvaus", doc[0] if doc else ""))
        _kuvaukset[item.nodeid] = doc[0] if doc else ""


_kuvaukset: dict[str, str] = {}


def pytest_sessionfinish(session, exitstatus):
    if not _tulokset:
        return
    RAPORTTI.mkdir(parents=True, exist_ok=True)
    for t in _tulokset:
        t["kuvaus"] = _kuvaukset.get(t["testi"], "")
    loppu = dt.datetime.now()
    yht = {
        "aikaleima": AIKALEIMA,
        "alkoi": _alku.isoformat(timespec="seconds"),
        "kesto_s": round((loppu - _alku).total_seconds(), 1),
        "testeja": len(_tulokset),
        "lapi": sum(t["tulos"] == "passed" for t in _tulokset),
        "hylatty": sum(t["tulos"] in ("failed", "virhe") for t in _tulokset),
        "ohitettu": sum(t["tulos"] == "skipped" for t in _tulokset),
        "python": platform.python_version(),
        "kayttojarjestelma": platform.platform(),
        "commit": os.environ.get("GITHUB_SHA", "")[:7],
        "haara": os.environ.get("GITHUB_HEAD_REF") or os.environ.get("GITHUB_REF_NAME", ""),
        "ajo": os.environ.get("GITHUB_RUN_NUMBER", "paikallinen"),
        "kuvaus": os.environ.get("AJON_KUVAUS", ""),
    }
    (RAPORTTI / "tulokset.json").write_text(json.dumps({"yhteenveto": yht, "testit": _tulokset}, ensure_ascii=False, indent=2), encoding="utf-8")
    (RAPORTTI / "yhteenveto.md").write_text(_markdown(yht), encoding="utf-8")
    (RAPORTTI / "raportti.html").write_text(_html(yht), encoding="utf-8")
    # Kopio "viimeisin" -kansioon helppoa löytämistä varten
    viimeisin = RAPORTTI_JUURI / "viimeisin"
    viimeisin.mkdir(parents=True, exist_ok=True)
    for nimi in ("tulokset.json", "yhteenveto.md", "raportti.html"):
        (viimeisin / nimi).write_text((RAPORTTI / nimi).read_text(encoding="utf-8"), encoding="utf-8")
    print(f"\n📄 Testiraportti: {RAPORTTI / 'raportti.html'}")


def _markdown(y: dict) -> str:
    merkki = "✅" if y["hylatty"] == 0 else "❌"
    r = [f"## {merkki} Vuorovahti – testiraportti {y['aikaleima']}", "",
         f"**{y['lapi']} / {y['testeja']} läpi** · hylätty {y['hylatty']} · ohitettu {y['ohitettu']} · kesto {y['kesto_s']} s", ""]
    if y["kuvaus"]:
        r += [f"Ajon kuvaus: {y['kuvaus']}", ""]
    r += ["| Tulos | Tiedosto | Testi | Kuvaus | Kesto |", "|---|---|---|---|---|"]
    for t in _tulokset:
        ik = {"passed": "✅", "failed": "❌", "virhe": "💥", "skipped": "⏭️"}.get(t["tulos"], "?")
        r.append(f"| {ik} | `{t['tiedosto'].split('/')[-1]}` | `{t['nimi']}` | {t['kuvaus']} | {t['kesto_s']} s |")
    return "\n".join(r) + "\n"


def _html(y: dict) -> str:
    ok = y["hylatty"] == 0
    rivit = []
    for t in _tulokset:
        luokka = {"passed": "ok", "skipped": "ohi"}.get(t["tulos"], "hyl")
        teksti = {"passed": "Läpi", "failed": "Hylätty", "virhe": "Virhe", "skipped": "Ohitettu"}.get(t["tulos"], t["tulos"])
        viesti = f"<details><summary>Virheen tiedot</summary><pre>{html.escape(t['viesti'])}</pre></details>" if t["viesti"] else ""
        rivit.append(f"<tr class='{luokka}'><td><span class='m {luokka}'>{teksti}</span></td><td><code>{html.escape(t['tiedosto'].split('/')[-1])}</code></td>"
                     f"<td><code>{html.escape(t['nimi'])}</code></td><td>{html.escape(t['kuvaus'])}{viesti}</td><td class='n'>{t['kesto_s']:.2f} s</td></tr>")
    tiedostot: dict[str, list[int]] = {}
    for t in _tulokset:
        a = tiedostot.setdefault(t["tiedosto"].split("/")[-1], [0, 0])
        a[0] += t["tulos"] == "passed"
        a[1] += 1
    tiedostorivit = "".join(f"<tr class='{'ok' if a == b else 'hyl'}'><td><code>{html.escape(n)}</code></td><td class='n'>{a} / {b}</td></tr>" for n, (a, b) in tiedostot.items())
    return f"""<!DOCTYPE html><html lang="fi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Testiraportti {y['aikaleima']} – Vuorovahti</title><style>
body{{font:15px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#eef2f8;color:#0f1b2d;margin:0;padding:24px}}
.k{{max-width:1200px;margin:0 auto}} h1{{margin:0 0 4px}} .hero{{background:{'#065f46' if ok else '#991b1b'};color:#fff;border-radius:16px;padding:20px 24px;margin-bottom:16px}}
.ruudut{{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:16px}}
.r{{background:#fff;border:1px solid #d6deea;border-top:4px solid var(--c);border-radius:12px;padding:10px 14px}} .r b{{display:block;font-size:28px;color:var(--c)}}
.kaari{{border:1px solid #b9c5d8;border-radius:12px;overflow:hidden;background:#fff;margin-bottom:16px}}
table{{width:100%;border-collapse:collapse}} th,td{{padding:8px 10px;border-bottom:1px solid #d6deea;border-right:1px solid #d6deea;text-align:left;vertical-align:top}}
th{{background:#e8eef9;font-size:12px;text-transform:uppercase;letter-spacing:.04em}} tr:nth-child(even) td{{background:#f6f8fc}}
tr.hyl td:first-child{{box-shadow:inset 4px 0 0 #dc2626}} tr.ok td:first-child{{box-shadow:inset 4px 0 0 #059669}}
.m{{font-size:12px;font-weight:700;border-radius:999px;padding:2px 9px}} .m.ok{{background:#dcfce7;color:#065f46}} .m.hyl{{background:#fee2e2;color:#991b1b}} .m.ohi{{background:#f1f5f9;color:#475569}}
.n{{white-space:nowrap;font-variant-numeric:tabular-nums}} pre{{white-space:pre-wrap;font-size:12px;background:#fff5f5;padding:8px;border-radius:8px}} code{{font-size:13px}}
</style></head><body><div class="k">
<div class="hero"><h1>{'✅ Kaikki testit läpi' if ok else '❌ Testejä epäonnistui'}</h1>Vuorovahti · testiajo {y['aikaleima']} · ajo #{html.escape(str(y['ajo']))} {('· commit ' + html.escape(y['commit'])) if y['commit'] else ''} {('· ' + html.escape(y['kuvaus'])) if y['kuvaus'] else ''}</div>
<div class="ruudut"><div class="r" style="--c:#1d4ed8">Testejä<b>{y['testeja']}</b></div><div class="r" style="--c:#059669">Läpi<b>{y['lapi']}</b></div>
<div class="r" style="--c:#dc2626">Hylätty<b>{y['hylatty']}</b></div><div class="r" style="--c:#64748b">Ohitettu<b>{y['ohitettu']}</b></div><div class="r" style="--c:#d97706">Kesto<b>{y['kesto_s']} s</b></div></div>
<h2>Testitiedostot</h2><div class="kaari"><table><thead><tr><th>Tiedosto</th><th>Läpi</th></tr></thead><tbody>{tiedostorivit}</tbody></table></div>
<h2>Kaikki testit</h2><div class="kaari"><table><thead><tr><th>Tulos</th><th>Tiedosto</th><th>Testi</th><th>Mitä testataan</th><th>Kesto</th></tr></thead><tbody>{''.join(rivit)}</tbody></table></div>
<p style="color:#5a6577;font-size:13px">Python {y['python']} · {html.escape(y['kayttojarjestelma'])}</p></div></body></html>"""
