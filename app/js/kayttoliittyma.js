/* =====================================================================
   VUOROVAHTI – KÄYTTÖLIITTYMÄ
   - Näkymät piirretään render()-funktiolla tilan perusteella.
   - Napit käyttävät data-toiminto="nimi" -attribuuttia ja yhtä yhteistä
     klikkikuuntelijaa (TOIMINNOT-taulukko alempana).
   - Lomakkeet käyttävät data-lomake="nimi" (LOMAKKEET-taulukko).
   - Kaikki käyttäjän syöttämä teksti kulkee esc()-funktion läpi (XSS-suoja).
   ===================================================================== */
(function () {
  "use strict";
  const VV = window.VV;
  const L = VV.logiikka;
  const S = VV.varasto;
  const esc = L.esc;
  const $ = (sel, juuri) => (juuri || document).querySelector(sel);

  const ui = {
    viikko: null,          // näytettävän viikon maanantai
    vuoronakyma: null,     // "omat" | "kaikki"
    suodatin: null,        // tehtävälistan suodattimet
    modaaliPaluu: null,    // elementti, johon fokus palaa modaalin jälkeen
  };

  /* =================== Apurit =================== */
  const tila = () => S.tila;
  const mina = () => S.nykyinen();
  const kayttaja = (id) => L.hae(tila().kayttajat, id);
  const kohde = (id) => L.hae(tila().kohteet, id);
  const vuoro = (id) => L.hae(tila().vuorot, id);
  const tehtava = (id) => L.hae(tila().tehtavat, id);
  const alueNimi = (k, aId) => { const a = k && k.alueet.find((x) => x.id === aId); return a ? a.nimi : ""; };
  const tyontekijat = (vainAktiiviset) => tila().kayttajat.filter((k) => k.rooli === "tyontekija" && (!vainAktiiviset || k.aktiivinen));
  const onJohto = (k) => k && (k.rooli === "tyonjohtaja" || k.rooli === "paallikko");

  function toast(teksti, onVirhe) {
    const el = document.createElement("div");
    el.className = "vv-toast" + (onVirhe ? " vv-virhe" : "");
    el.setAttribute("data-testid", onVirhe ? "toast-virhe" : "toast");
    el.textContent = teksti;
    $("#toastit").appendChild(el);
    setTimeout(() => el.remove(), onVirhe ? 6000 : 3500);
  }
  function tulos(t, onnistui) {
    if (t.ok) { if (onnistui) toast(onnistui); return true; }
    if (t.virhe) toast(t.virhe, true);
    return false;
  }
  function aikaFi(iso) {
    const [p, klo] = String(iso).split("T");
    return L.fiPvm(p) + " klo " + (klo || "").slice(0, 5);
  }
  function avatar(k) {
    if (!k) return '<span class="vv-avatar" style="--r:#94a3b8">?</span>';
    return '<span class="vv-avatar vv-rooli-' + k.rooli + '" title="' + esc(k.nimi) + '">' + esc(L.nimikirjaimet(k.nimi)) + "</span>";
  }
  function rooliMerkki(rooli) {
    return '<span class="vv-merkki vv-merkki-rooli vv-rooli-' + rooli + '" data-testid="roolimerkki">' + esc(L.ROOLIT[rooli].nimi) + "</span>";
  }
  function kohdeMerkki(k) {
    if (!k) return "";
    return '<span class="vv-kohdemerkki" style="--k:' + k.vari + '"><i></i>' + esc(k.nimi) + "</span>";
  }
  function alueChip(k, aId) {
    return '<span class="vv-alue" style="--k:' + (k ? k.vari : "#64748b") + '">' + esc(alueNimi(k, aId) || "Koko kohde") + "</span>";
  }
  const TEHTAVATILAT = { avoin: "Avoin", tehty: "Tehty", estetty: "Ei voitu tehdä", kuitattu: "Kuitattu – ei tehdä" };
  const PYYNTOTILAT = { odottaa: "Odottaa", uusi: "Uusi – ei kuitattu", kuitattu: "Kuitattu", hyvaksytty: "Hyväksytty", hylatty: "Hylätty", peruttu: "Peruttu" };
  function tilaMerkki(t) { return '<span class="vv-merkki vv-merkki-' + t + '" data-testid="tila">' + (t === "tehty" ? "✓ " : t === "estetty" ? "⛔ " : "") + TEHTAVATILAT[t] + "</span>"; }
  function pyyntoMerkki(t) { return '<span class="vv-merkki vv-merkki-' + t + '" data-testid="pyynto-tila">' + PYYNTOTILAT[t] + "</span>"; }
  const KUVAKKEET = { Koulu: "🏫", Toimisto: "🏢", "Päiväkoti": "🧸", Terveysasema: "🏥", Kauppakeskus: "🛍️" };

  function laskurit() {
    const t = tila(), nyt = S.tanaan();
    return {
      avoimetVuorot: t.vuorot.filter((v) => !v.tyontekijaId && v.pvm >= nyt).length,
      odottavat: t.pyynnot.filter((p) => p.tila === "odottaa").length,
      uudetSairaudet: t.pyynnot.filter((p) => p.tyyppi === "sairaus" && p.tila === "uusi").length,
      estetyt: t.tehtavat.filter((x) => x.tila === "estetty").length,
    };
  }

  /* =================== Navigointi =================== */
  function nakymat(k) {
    const n = [{ id: "yleiskatsaus", nimi: "Yleiskatsaus", kuvake: "🏠" }, { id: "vuorot", nimi: "Työvuorot", kuvake: "🗓️" }, { id: "tehtavat", nimi: "Tehtävät", kuvake: "✅" }];
    if (L.voi(k, "poikkeukset.nae")) n.push({ id: "poikkeukset", nimi: "Poikkeukset", kuvake: "⚠️" });
    else n.push({ id: "pyynnot", nimi: "Omat pyynnöt", kuvake: "📨" });
    n.push({ id: "kohteet", nimi: "Kohteet", kuvake: "📍" });
    if (L.voi(k, "kayttajat.hallitse")) n.push({ id: "kayttajat", nimi: "Käyttäjät", kuvake: "👥" });
    if (L.voi(k, "loki.nae")) n.push({ id: "loki", nimi: "Tapahtumaloki", kuvake: "📜" });
    return n;
  }
  function nykyinenNakyma(k) {
    const h = (location.hash || "").replace(/^#\/?/, "");
    const sallitut = nakymat(k).map((n) => n.id);
    return sallitut.includes(h) ? h : "yleiskatsaus";
  }
  function siirry(nakyma) {
    if (location.hash === "#/" + nakyma) render();
    else location.hash = "#/" + nakyma;
  }

  /* =================== Pääpiirto =================== */
  function render() {
    const k = mina();
    const palkki = $("#palkki"), sisalto = $("#sisalto");
    if (!k) {
      palkki.hidden = true;
      sisalto.setAttribute("data-nakyma", "kirjautuminen");
      sisalto.innerHTML = nakymaKirjautuminen();
      return;
    }
    if (!ui.viikko) ui.viikko = L.viikonAlku(S.tanaan());
    if (!ui.vuoronakyma) ui.vuoronakyma = onJohto(k) ? "kaikki" : "omat";
    if (!ui.suodatin) ui.suodatin = { nayta: onJohto(k) ? "kaikki" : "omat", aika: onJohto(k) ? "tanaan" : "viikko", tila: "kaikki", kohde: "" };

    const nak = nykyinenNakyma(k);
    const lk = laskurit();
    palkki.hidden = false;
    $("#kayttajatiedot").innerHTML =
      avatar(k) + '<div class="vv-kayttaja-nimi" data-testid="nykyinen-kayttaja">' + esc(k.nimi) + "<br><small>" + rooliMerkki(k.rooli) + "</small></div>" +
      (L.voi(k, "demo.palauta") ? '<button class="vv-nappi vv-nappi-pieni" data-toiminto="palautaDemo" data-testid="palauta-demo" title="Palauta alkuperäiset esimerkkitiedot">↺ Demodata</button>' : "") +
      '<button class="vv-nappi vv-nappi-pieni" data-toiminto="kirjauduUlos" data-testid="kirjaudu-ulos">Kirjaudu ulos</button>';
    $("#valikko").innerHTML = nakymat(k).map((n) => {
      let lisa = "";
      if (n.id === "poikkeukset") { const s = lk.avoimetVuorot + lk.odottavat + lk.estetyt + lk.uudetSairaudet; if (s) lisa = '<span class="vv-laskuri" data-testid="poikkeus-laskuri">' + s + "</span>"; }
      if (n.id === "pyynnot") { const s = tila().pyynnot.filter((p) => p.tyontekijaId === k.id && p.tila === "odottaa").length; if (s) lisa = '<span class="vv-laskuri vv-laskuri-keltainen">' + s + "</span>"; }
      return '<a href="#/' + n.id + '" data-testid="nav-' + n.id + '"' + (n.id === nak ? ' class="vv-tama" aria-current="page"' : "") + "><span aria-hidden=\"true\">" + n.kuvake + "</span>" + n.nimi + lisa + "</a>";
    }).join("");

    sisalto.setAttribute("data-nakyma", nak);
    const piirtajat = { yleiskatsaus: nakymaYleiskatsaus, vuorot: nakymaVuorot, tehtavat: nakymaTehtavat, poikkeukset: nakymaPoikkeukset, pyynnot: nakymaPyynnot, kohteet: nakymaKohteet, kayttajat: nakymaKayttajat, loki: nakymaLoki };
    sisalto.innerHTML = piirtajat[nak](k);
    document.title = (nakymat(k).find((n) => n.id === nak) || {}).nimi + " – Vuorovahti (demo)";
  }

  /* =================== Kirjautuminen =================== */
  function nakymaKirjautuminen() {
    const t = tila();
    const tilit = t.kayttajat.filter((k) => k.aktiivinen).map((k) =>
      '<button type="button" class="vv-tili" style="--r:var(--vv-rooli-' + k.rooli + ')" data-toiminto="pikakirjaus" data-tunnus="' + esc(k.tunnus) + '" data-testid="pikakirjaus">' +
        avatar(k) + "<span><b>" + esc(k.nimi) + "</b><small>" + esc(L.ROOLIT[k.rooli].nimi) + " · <code>" + esc(k.tunnus) + "</code></small></span></button>"
    ).join("");
    return '' +
      '<div class="vv-kirjautuminen">' +
      '<section class="vv-hero"><span class="vv-demo-lappu">DEMO · KUVITTEELLISET TIEDOT</span>' +
      "<h1>Vuorovahti – siivoustyön vuorot ja tehtävät yhdessä paikassa</h1>" +
      "<p>Työnjohto suunnittelee vuorot ja jakaa tehtävät kohteittain. Siivooja näkee oman viikkonsa, kuittaa tehtävät ja ilmoittaa poikkeukset – sairauspoissaolon, vaihtotarpeen tai esteen – suoraan sovelluksesta.</p></section>" +
      '<section class="vv-demo-ohje" data-testid="demo-ohje" aria-label="Demotunnukset"><h2>🔑 Demotunnukset – salasana kaikille: <code>testi</code></h2>' +
      '<div class="vv-taulu-kaari"><table class="vv-taulu"><thead><tr><th>Käyttäjätunnus</th><th>Salasana</th><th>Rooli</th><th>Mitä näet</th></tr></thead><tbody>' +
      '<tr><td><code>pomo</code></td><td><code>testi</code></td><td>' + rooliMerkki("tyonjohtaja") + '</td><td>Kaikki: vuorot, tehtävät, poikkeusten hyväksyntä, käyttäjät</td></tr>' +
      '<tr><td><code>manager</code></td><td><code>testi</code></td><td>' + rooliMerkki("paallikko") + '</td><td>Vuorosuunnittelu, tehtävien jako, sijaisten valinta</td></tr>' +
      '<tr><td><code>tyontekija</code></td><td><code>testi</code></td><td>' + rooliMerkki("tyontekija") + '</td><td>Oma viikko ja tehtävät, sairausilmoitus, vaihtopyyntö</td></tr>' +
      '</tbody></table></div><p>Muut siivoojat: <code>tyontekija2</code> … <code>tyontekija5</code> (salasana sama). Voit myös klikata nimeä alempana, niin kirjaudut suoraan.</p></section>' +
      '<div class="vv-kirjaus-ruudukko">' +
      '<section class="vv-laatikko"><h2 style="font-size:19px;margin-bottom:10px">Kirjaudu sisään</h2>' +
      '<form class="vv-lomake" data-lomake="kirjaudu" novalidate>' +
      '<label class="vv-kentta"><span>Käyttäjätunnus</span><input id="kirjaus-tunnus" name="tunnus" autocomplete="username" required data-testid="kirjaus-tunnus"></label>' +
      '<label class="vv-kentta"><span>Salasana</span><input id="kirjaus-salasana" name="salasana" type="password" autocomplete="current-password" required data-testid="kirjaus-salasana"></label>' +
      '<div id="kirjaus-virhe" class="vv-virhel" data-testid="kirjaus-virhe" role="alert" hidden></div>' +
      '<div class="vv-napit"><button class="vv-nappi vv-nappi-paa" type="submit" data-testid="kirjaudu">Kirjaudu</button>' +
      '<button class="vv-nappi" type="button" data-toiminto="palautaDemoKirjaus" data-testid="palauta-demo-kirjaus">↺ Palauta demodata</button></div>' +
      "</form>" +
      '<div class="vv-info" style="font-size:13px">Tiedot tallentuvat vain tämän selaimen muistiin – voit kokeilla vapaasti ja palauttaa alkutilan napista.</div>' +
      "</section>" +
      '<section class="vv-laatikko"><h2 style="font-size:19px;margin-bottom:10px">Pikakirjautuminen demotunnuksilla</h2><div class="vv-tilit">' + tilit + "</div>" +
      '<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Roolit ja oikeudet</summary>' + oikeustaulu() + "</details></section>" +
      "</div></div>";
  }
  function oikeustaulu() {
    const rivit = [
      ["Oma viikko ja kaikkien vuorot", 1, 1, 1],
      ["Tehtävien kuittaus (omat) ja kommentointi", 1, 1, 1],
      ["Sairauspoissaolo- ja vaihtopyyntö", 0, 0, 1],
      ["Vuorojen suunnittelu (lisää, muokkaa, poista)", 1, 1, 0],
      ["Tehtävien lisäys ja muokkaus", 1, 1, 0],
      ["Sijaisen valinta avoimeen vuoroon", 1, 1, 0],
      ["Estettyjen tehtävien siirto / kuittaus", 1, 1, 0],
      ["Vaihtopyyntöjen hyväksyntä ja hylkäys", 1, 0, 0],
      ["Sairauspoissaolojen kuittaus", 1, 0, 0],
      ["Käyttäjät ja kohteet", 1, 0, 0],
      ["Tapahtumaloki", 1, 1, 0],
    ];
    const s = (x) => (x ? '<span class="vv-ok-teksti">✓</span>' : '<span style="color:#cbd5e1">–</span>');
    return '<div class="vv-taulu-kaari" style="margin-top:8px"><table class="vv-taulu" data-testid="oikeustaulu"><thead><tr><th>Toiminto</th><th>' + rooliMerkki("tyonjohtaja") + "</th><th>" + rooliMerkki("paallikko") + "</th><th>" + rooliMerkki("tyontekija") + "</th></tr></thead><tbody>" +
      rivit.map((r) => "<tr><td>" + r[0] + '</td><td style="text-align:center">' + s(r[1]) + '</td><td style="text-align:center">' + s(r[2]) + '</td><td style="text-align:center">' + s(r[3]) + "</td></tr>").join("") + "</tbody></table></div>";
  }

  /* =================== Yleiskatsaus =================== */
  function nakymaYleiskatsaus(k) {
    const t = tila(), nyt = S.tanaan();
    if (!onJohto(k)) return yleiskatsausTyontekija(k);
    const lk = laskurit();
    const tanaanVuorot = t.vuorot.filter((v) => v.pvm === nyt).sort((a, b) => a.alku.localeCompare(b.alku));
    const aukot = L.kattavuusaukot(t, L.viikonAlku(nyt)).filter((a) => a.pvm >= nyt && a.tila === "kattamatta");
    const aukotSeur = L.kattavuusaukot(t, L.lisaaPaivia(L.viikonAlku(nyt), 7)).filter((a) => a.tila === "kattamatta");
    const kaikkiAukot = aukot.concat(aukotSeur);
    const rivit = tanaanVuorot.map((v) => {
      const kk = kohde(v.kohdeId), tt = kayttaja(v.tyontekijaId);
      const teht = t.tehtavat.filter((x) => x.vuoroId === v.id);
      const tehty = teht.filter((x) => x.tila === "tehty").length, est = teht.filter((x) => x.tila === "estetty").length;
      return '<tr class="' + (!v.tyontekijaId ? "vv-rivi-virhe" : est ? "vv-rivi-varoitus" : "") + '"><td class="vv-num">' + v.alku + "–" + v.loppu + "</td><td>" + kohdeMerkki(kk) + "</td><td>" +
        (tt ? esc(tt.nimi) : '<span class="vv-virhe-teksti">Sijainen puuttuu</span>') + "</td><td>" + v.alueIdt.map((a) => alueChip(kk, a)).join("") + '</td><td class="vv-num">' +
        tehty + " / " + teht.length + (est ? ' <span class="vv-merkki vv-merkki-estetty">' + est + " estetty</span>" : "") +
        '</td><td><button class="vv-nappi vv-nappi-pieni" data-toiminto="avaaVuoro" data-id="' + v.id + '" data-testid="avaa-vuoro">Avaa</button></td></tr>';
    }).join("");
    return '' +
      '<div class="vv-otsikkorivi"><div><h1>Hei ' + esc(k.nimi.split(" ")[0]) + "!</h1><p>Tänään on " + L.fiPvm(nyt, true) + " (viikko " + L.viikkonumero(nyt) + "). Tässä päivän tilanne.</p></div>" +
      '<div class="vv-napit">' + (L.voi(k, "vuorot.muokkaa") ? '<button class="vv-nappi vv-nappi-paa" data-toiminto="uusiVuoro" data-testid="uusi-vuoro">＋ Uusi vuoro</button>' : "") +
      (L.voi(k, "tehtavat.muokkaa") ? '<button class="vv-nappi" data-toiminto="uusiTehtava" data-testid="uusi-tehtava">＋ Uusi tehtävä</button>' : "") + "</div></div>" +
      '<div class="vv-ruudut" data-testid="tilastot">' +
      ruutu("Vuoroja tänään", tanaanVuorot.length, "kohteissa " + new Set(tanaanVuorot.map((v) => v.kohdeId)).size, "var(--vv-paa)", "vuorot") +
      ruutu("Avoimet vuorot", lk.avoimetVuorot, "sijainen puuttuu", lk.avoimetVuorot ? "var(--vv-virhe)" : "var(--vv-ok)", "poikkeukset") +
      ruutu("Odottavat pyynnöt", lk.odottavat + lk.uudetSairaudet, "vaihdot ja sairausilmoitukset", lk.odottavat + lk.uudetSairaudet ? "var(--vv-varoitus)" : "var(--vv-ok)", "poikkeukset") +
      ruutu("Estetyt tehtävät", lk.estetyt, "ei voitu tehdä – vaatii päätöksen", lk.estetyt ? "var(--vv-virhe)" : "var(--vv-ok)", "poikkeukset") +
      ruutu("Kattamattomat käynnit", kaikkiAukot.length, "tämä ja ensi viikko", kaikkiAukot.length ? "var(--vv-varoitus)" : "var(--vv-ok)", "vuorot") +
      "</div>" +
      '<h2 class="vv-osio">🧹 Tänään käynnissä <small>' + tanaanVuorot.length + " vuoroa</small></h2>" +
      (rivit ? '<div class="vv-taulu-kaari"><table class="vv-taulu" data-testid="tanaan-taulu"><thead><tr><th>Aika</th><th>Kohde</th><th>Tekijä</th><th>Alueet</th><th>Tehtävät</th><th></th></tr></thead><tbody>' + rivit + "</tbody></table></div>" : '<div class="vv-tyhja">Ei vuoroja tänään.</div>') +
      (kaikkiAukot.length ? '<h2 class="vv-osio">📭 Kattamattomat käynnit <small>kohteen käyntipäivä ilman vuoroa</small></h2><div class="vv-taulu-kaari"><table class="vv-taulu" data-testid="aukkotaulu"><thead><tr><th>Päivä</th><th>Kohde</th><th>Tavallinen aika</th><th></th></tr></thead><tbody>' +
        kaikkiAukot.map((a) => '<tr class="vv-rivi-varoitus"><td>' + L.fiPvm(a.pvm, true) + "</td><td>" + kohdeMerkki(a.kohde) + '</td><td class="vv-num">' + a.kohde.oletusAika.join("–") + "</td><td>" +
          (L.voi(k, "vuorot.muokkaa") ? '<button class="vv-nappi vv-nappi-pieni vv-nappi-varoitus" data-toiminto="uusiVuoro" data-pvm="' + a.pvm + '" data-kohde="' + a.kohde.id + '" data-testid="paikkaa-aukko">＋ Lisää vuoro</button>' : "") + "</td></tr>").join("") + "</tbody></table></div>" : "") +
      '<h2 class="vv-osio">📜 Viimeisimmät tapahtumat</h2>' + lokiTaulu(t.loki.slice(0, 6));
  }
  function ruutu(otsikko, arvo, selite, vari, nakyma) {
    return '<button class="vv-ruutu" style="--c:' + vari + '" data-toiminto="siirry" data-nakyma="' + nakyma + '" data-testid="ruutu"><span>' + otsikko + "</span><b>" + arvo + "</b><small>" + selite + "</small></button>";
  }

  function yleiskatsausTyontekija(k) {
    const t = tila(), nyt = S.tanaan();
    const omat = t.vuorot.filter((v) => v.tyontekijaId === k.id && v.pvm >= nyt).sort((a, b) => (a.pvm + a.alku).localeCompare(b.pvm + b.alku));
    const seuraava = omat[0];
    const sairas = t.pyynnot.find((p) => p.tyyppi === "sairaus" && p.tyontekijaId === k.id && p.tila !== "peruttu" && p.alku <= nyt && nyt <= p.loppu);
    const tanaanTehtavat = t.tehtavat.filter((x) => x.pvm === nyt && L.tehtavanTekija(t, x) === k.id);
    const tehdyt = tanaanTehtavat.filter((x) => x.tila === "tehty").length;
    const pyynnot = t.pyynnot.filter((p) => p.tyontekijaId === k.id).slice(0, 4);
    const viikkoh = L.viikonTunnit(t, k.id, L.viikonAlku(nyt));
    return '' +
      '<div class="vv-otsikkorivi"><div><h1>Hei ' + esc(k.nimi.split(" ")[0]) + "!</h1><p>Tänään on " + L.fiPvm(nyt, true) + " (viikko " + L.viikkonumero(nyt) + ").</p></div>" +
      '<div class="vv-napit"><button class="vv-nappi vv-nappi-varoitus" data-toiminto="ilmoitaSairaus" data-testid="ilmoita-sairaus">🤒 Ilmoita sairauspoissaolo</button>' +
      '<button class="vv-nappi" data-toiminto="pyydaVaihtoa" data-testid="pyyda-vaihtoa">🔁 Pyydä vuoronvaihtoa</button></div></div>' +
      (sairas ? '<div class="vv-varoitusl" data-testid="sairas-ilmoitus">🤒 Olet ilmoittanut sairauspoissaolon ' + L.fiPvm(sairas.alku) + "–" + L.fiPvm(sairas.loppu) + ". Vuorosi on vapautettu sijaiselle. Pikaista paranemista!</div>" : "") +
      '<div class="vv-ruudut">' +
      ruutu("Seuraava vuoro", seuraava ? L.fiPvm(seuraava.pvm) : "–", seuraava ? seuraava.alku + "–" + seuraava.loppu + " · " + esc(kohde(seuraava.kohdeId).nimi) : "ei tulevia vuoroja", "var(--vv-paa)", "vuorot") +
      ruutu("Tehtävät tänään", tehdyt + " / " + tanaanTehtavat.length, "tehty", tanaanTehtavat.length && tehdyt === tanaanTehtavat.length ? "var(--vv-ok)" : "var(--vv-info)", "tehtavat") +
      ruutu("Tunnit tällä viikolla", L.tunnit(viikkoh), "raja " + L.tunnit(k.maksimiTunnit), viikkoh > k.maksimiTunnit ? "var(--vv-virhe)" : "var(--vv-rooli-tyontekija)", "vuorot") +
      ruutu("Odottavat pyynnöt", t.pyynnot.filter((p) => p.tyontekijaId === k.id && p.tila === "odottaa").length, "vaihtopyynnöt", "var(--vv-varoitus)", "pyynnot") +
      "</div>" +
      '<div class="vv-kaksi" style="margin-top:6px"><section><h2 class="vv-osio">✅ Tämän päivän tehtävät</h2>' +
      (tanaanTehtavat.length ? tanaanTehtavat.map((x) => tehtavaKortti(x, k, false)).join("") : '<div class="vv-tyhja">Ei tehtäviä tänään.</div>') +
      '</section><section><h2 class="vv-osio">📨 Omat pyynnöt</h2>' + (pyynnot.length ? pyyntoTaulu(pyynnot, k) : '<div class="vv-tyhja">Ei pyyntöjä.</div>') + "</section></div>";
  }

  /* =================== Työvuorot =================== */
  function nakymaVuorot(k) {
    const ma = ui.viikko, su = L.lisaaPaivia(ma, 6);
    const valinta = '<div class="vv-valinta" role="group" aria-label="Näytä vuorot">' +
      '<button data-toiminto="vuoronakyma" data-arvo="omat" aria-pressed="' + (ui.vuoronakyma === "omat") + '" data-testid="nayta-omat"' + (onJohto(k) ? " hidden" : "") + ">👤 Oma viikko</button>" +
      '<button data-toiminto="vuoronakyma" data-arvo="kaikki" aria-pressed="' + (ui.vuoronakyma === "kaikki") + '" data-testid="nayta-kaikki">👥 Kaikkien vuorot</button></div>';
    const tyokalut = '<div class="vv-tyokalut">' +
      '<button class="vv-nappi vv-nappi-pieni" data-toiminto="viikko" data-siirto="-7" data-testid="viikko-edellinen" aria-label="Edellinen viikko">◀</button>' +
      '<span class="vv-viikko-otsikko" data-testid="viikko-otsikko">Viikko ' + L.viikkonumero(ma) + " · " + L.fiPvm(ma) + "–" + L.fiPvm(su) + L.jasenna(su).getFullYear() + "</span>" +
      '<button class="vv-nappi vv-nappi-pieni" data-toiminto="viikko" data-siirto="7" data-testid="viikko-seuraava" aria-label="Seuraava viikko">▶</button>' +
      '<button class="vv-nappi vv-nappi-pieni" data-toiminto="viikko" data-siirto="0" data-testid="viikko-tanaan">Tämä viikko</button>' +
      '<span class="vv-vali"></span>' + valinta +
      (L.voi(k, "vuorot.muokkaa") ? '<button class="vv-nappi vv-nappi-paa" data-toiminto="uusiVuoro" data-testid="uusi-vuoro">＋ Uusi vuoro</button>' : "") + "</div>";
    const sisus = ui.vuoronakyma === "omat" && !onJohto(k) ? omaViikko(k) : viikkotaulu(k);
    return '<div class="vv-otsikkorivi"><div><h1>Työvuorot</h1><p>' +
      (onJohto(k) ? "Klikkaa vuoroa nähdäksesi tehtävät ja muokataksesi. Tyhjään soluun voit lisätä vuoron suoraan." : "Näet oman viikkosi tehtävineen. Kaikkien vuorot -näkymästä näet, kuka hoitaa mitäkin.") +
      "</p></div></div>" + tyokalut + sisus;
  }

  function viikkotaulu(k) {
    const t = tila(), ma = ui.viikko, nyt = S.tanaan();
    const paivat = L.viikonPaivat(ma);
    const muokkaa = L.voi(k, "vuorot.muokkaa");
    const otsikot = paivat.map((p) => '<th class="vv-paiva' + (p === nyt ? " vv-tanaan" : "") + '">' + L.VKPAIVAT[L.viikonpaiva(p)] + "<small>" + L.fiPvm(p).split(" ")[1] + (p === nyt ? " · tänään" : "") + "</small></th>").join("");
    const solu = (vuorot, p, ttId) => {
      const sis = vuorot.map((v) => vuoroChip(v)).join("");
      const sairas = ttId && L.onSairaana(t, ttId, p) ? '<span class="vv-merkki vv-merkki-sairas" data-testid="sairas-merkki">Sairauspoissaolo</span>' : "";
      const tyhja = !sis && !sairas ? (muokkaa && ttId ? '<button class="vv-tyhja-solu" data-toiminto="uusiVuoro" data-pvm="' + p + '" data-tyontekija="' + ttId + '" data-testid="lisaa-vuoro-soluun" aria-label="Lisää vuoro">＋</button>' : '<span class="vv-vapaa">vapaa</span>') : "";
      return '<td class="' + (p === nyt ? "vv-tanaan" : "") + '">' + sairas + sis + tyhja + "</td>";
    };
    const rivit = tyontekijat(false).filter((tt) => tt.aktiivinen || t.vuorot.some((v) => v.tyontekijaId === tt.id && v.pvm >= ma)).map((tt) => {
      const vk = L.viikonTunnit(t, tt.id, ma);
      const yli = vk > tt.maksimiTunnit;
      return '<tr class="' + (tt.id === k.id ? "vv-oma" : "") + '" data-testid="viikkorivi" data-tyontekija="' + tt.id + '"><td class="vv-henkilo"><div class="vv-henkilo-sisa">' + avatar(tt) + "<div><b>" + esc(tt.nimi) + (tt.id === k.id ? " (sinä)" : "") + "</b><small" + (yli ? ' class="vv-virhe-teksti"' : "") + ">" + L.tunnit(vk) + " / " + L.tunnit(tt.maksimiTunnit) + (yli ? " ⚠" : "") + "</small></div></div></td>" +
        paivat.map((p) => solu(t.vuorot.filter((v) => v.tyontekijaId === tt.id && v.pvm === p).sort((a, b) => a.alku.localeCompare(b.alku)), p, tt.id)).join("") + "</tr>";
    }).join("");
    const avoimet = paivat.map((p) => t.vuorot.filter((v) => !v.tyontekijaId && v.pvm === p));
    const avoinRivi = avoimet.some((x) => x.length) ? '<tr class="vv-avoimet" data-testid="avoimet-rivi"><td class="vv-henkilo"><div class="vv-henkilo-sisa"><span class="vv-avatar" style="--r:#dc2626">!</span><div><b>Ilman tekijää</b><small class="vv-virhe-teksti">sijainen puuttuu</small></div></div></td>' + avoimet.map((vs, i) => '<td class="' + (paivat[i] === nyt ? "vv-tanaan" : "") + '">' + vs.map(vuoroChip).join("") + "</td>").join("") + "</tr>" : "";
    const aukot = L.kattavuusaukot(t, ma).filter((a) => a.tila === "kattamatta");
    const aukkoRivi = aukot.length ? '<tr class="vv-aukot" data-testid="aukot-rivi"><td class="vv-henkilo"><div class="vv-henkilo-sisa"><span class="vv-avatar" style="--r:#d97706">∅</span><div><b>Kattamatta</b><small>käyntipäivä ilman vuoroa</small></div></div></td>' +
      paivat.map((p) => "<td>" + aukot.filter((a) => a.pvm === p).map((a) => (muokkaa ? '<button class="vv-aukko" style="cursor:pointer;width:100%;text-align:left" data-toiminto="uusiVuoro" data-pvm="' + p + '" data-kohde="' + a.kohde.id + '" data-testid="paikkaa-aukko">＋ ' + esc(a.kohde.nimi) + "</button>" : '<span class="vv-aukko">' + esc(a.kohde.nimi) + "</span>")).join("") + "</td>").join("") + "</tr>" : "";
    const selite = '<div class="vv-selite">' + t.kohteet.map((kk) => kohdeMerkki(kk)).join("") + '<span><span class="vv-merkki vv-merkki-sairas">Sairauspoissaolo</span></span><span class="vv-virhe-teksti">Raidallinen = sijainen puuttuu</span></div>';
    return '<div class="vv-taulu-kaari"><table class="vv-taulu vv-viikko" data-testid="viikkotaulu"><thead><tr><th>Työntekijä · viikkotunnit</th>' + otsikot + "</tr></thead><tbody>" + rivit + avoinRivi + aukkoRivi + "</tbody></table></div>" + selite;
  }

  function vuoroChip(v) {
    const kk = kohde(v.kohdeId);
    const teht = tila().tehtavat.filter((x) => x.vuoroId === v.id);
    const tehty = teht.filter((x) => x.tila === "tehty").length, est = teht.some((x) => x.tila === "estetty");
    return '<button class="vv-vuoro' + (!v.tyontekijaId ? " vv-vuoro-avoin" : "") + '" style="--k:' + kk.vari + '" data-toiminto="avaaVuoro" data-id="' + v.id + '" data-testid="vuoro">' +
      "<b>" + esc(kk.nimi) + '</b><span class="vv-aika">' + v.alku + "–" + v.loppu + '</span> <span class="vv-pieni">· ' + tehty + "/" + teht.length + " teht." + (est ? " ⛔" : "") + "</span></button>";
  }

  function omaViikko(k) {
    const t = tila(), nyt = S.tanaan();
    const kortit = L.viikonPaivat(ui.viikko).map((p) => {
      const vuorot = t.vuorot.filter((v) => v.tyontekijaId === k.id && v.pvm === p).sort((a, b) => a.alku.localeCompare(b.alku));
      const sairas = L.onSairaana(t, k.id, p);
      const irtotehtavat = t.tehtavat.filter((x) => !x.vuoroId && x.tekijaId === k.id && x.pvm === p);
      let sis = vuorot.map((v) => {
        const kk = kohde(v.kohdeId);
        const teht = t.tehtavat.filter((x) => x.vuoroId === v.id);
        return '<div class="vv-omavuoro" style="--k:' + kk.vari + '" data-testid="omavuoro"><h4><button class="vv-nappi vv-nappi-pieni" style="border:0;padding:0;background:none;font-size:15px;font-weight:800;color:inherit" data-toiminto="avaaVuoro" data-id="' + v.id + '" data-testid="avaa-vuoro">' + esc(kk.nimi) + "</button><span>" + v.alku + "–" + v.loppu + "</span></h4>" +
          "<p>📍 " + esc(kk.osoite) + "</p>" + v.alueIdt.map((a) => alueChip(kk, a)).join("") +
          (teht.length ? '<div style="margin-top:8px">' + teht.map((x) => tehtavaKortti(x, k, true)).join("") + "</div>" : "") + "</div>";
      }).join("");
      sis += irtotehtavat.map((x) => tehtavaKortti(x, k, true)).join("");
      if (sairas) sis = '<div class="vv-varoitusl" style="margin-top:0">🤒 Sairauspoissaolo</div>' + sis;
      if (!sis) sis = '<span class="vv-vapaa">Vapaapäivä</span>';
      return '<article class="vv-paivakortti' + (p === nyt ? " vv-tanaan" : "") + '" data-testid="paivakortti"><header><span>' + L.fiPvm(p, true) + "</span>" + (p === nyt ? '<span class="vv-merkki vv-merkki-odottaa">Tänään</span>' : "") + '</header><div class="vv-sisa">' + sis + "</div></article>";
    }).join("");
    return '<div class="vv-paivat" data-testid="oma-viikko">' + kortit + "</div>";
  }

  /* =================== Tehtävät =================== */
  function tehtavaKortti(x, k, kompakti) {
    const t = tila(), kk = kohde(x.kohdeId), v = x.vuoroId ? vuoro(x.vuoroId) : null;
    const tekijaId = L.tehtavanTekija(t, x), tekija = kayttaja(tekijaId);
    const omani = tekijaId === k.id;
    const voiKuitata = S.voiKuitata(k, x);
    const napit = [];
    if (voiKuitata && x.tila === "avoin") {
      napit.push('<button class="vv-nappi vv-nappi-pieni vv-nappi-ok" data-toiminto="tehtavaTehty" data-id="' + x.id + '" data-testid="tehtava-tehty">✓ Tehty</button>');
      napit.push('<button class="vv-nappi vv-nappi-pieni vv-nappi-vaara" data-toiminto="tehtavaEste" data-id="' + x.id + '" data-testid="tehtava-este">⛔ Ei voitu tehdä</button>');
    }
    if (voiKuitata && (x.tila === "tehty" || (x.tila === "estetty" && omani))) napit.push('<button class="vv-nappi vv-nappi-pieni" data-toiminto="tehtavaAvoimeksi" data-id="' + x.id + '" data-testid="tehtava-avoimeksi">↺ Avoimeksi</button>');
    if (L.voi(k, "tehtavat.siirra") && x.tila === "estetty") {
      napit.push('<button class="vv-nappi vv-nappi-pieni vv-nappi-varoitus" data-toiminto="siirraTehtava" data-id="' + x.id + '" data-testid="siirra-tehtava">📅 Siirrä uudelle päivälle</button>');
      napit.push('<button class="vv-nappi vv-nappi-pieni" data-toiminto="kuittaaEste" data-id="' + x.id + '" data-testid="kuittaa-este">Kuittaa – ei tehdä</button>');
    }
    if (L.voi(k, "tehtavat.muokkaa")) {
      napit.push('<button class="vv-nappi vv-nappi-pieni" data-toiminto="muokkaaTehtava" data-id="' + x.id + '" data-testid="tehtava-muokkaa">✎ Muokkaa</button>');
      napit.push('<button class="vv-nappi vv-nappi-pieni vv-nappi-vaara" data-toiminto="poistaTehtava" data-id="' + x.id + '" data-testid="tehtava-poista" aria-label="Poista tehtävä">🗑</button>');
    }
    const kommentit = x.kommentit.map((c) => {
      const kt = kayttaja(c.tekijaId);
      const etuliite = c.tyyppi === "este" ? "<b>⛔ Ei voitu tehdä:</b> " : "";
      return '<div class="vv-kommentti vv-kommentti-' + c.tyyppi + '" data-testid="kommentti">' + etuliite + esc(c.teksti) +
        '<span class="vv-allekirjoitus" data-testid="allekirjoitus">— <b>' + esc(kt ? kt.nimi : "Tuntematon") + "</b>" + (kt ? " (" + esc(L.ROOLIT[kt.rooli].lyhyt) + ")" : "") + " · " + aikaFi(c.aika) + "</span></div>";
    }).join("");
    const voiKommentoida = L.voi(k, "tehtavat.kommentoi");
    const avataanko = x.tila === "estetty" ? " open" : "";
    return '<article class="vv-tehtava vv-tila-' + x.tila + (kompakti ? " vv-kompakti" : "") + '" style="--k:' + kk.vari + '" data-testid="tehtava" data-id="' + x.id + '">' +
      '<div class="vv-teht-yla"><span class="vv-teht-otsikko">' + esc(x.otsikko) + "</span><span>" + (x.kiireellinen ? '<span class="vv-merkki vv-merkki-kiire">❗ Kiireellinen</span> ' : "") + tilaMerkki(x.tila) + "</span></div>" +
      '<div class="vv-teht-meta">' + (kompakti ? "" : kohdeMerkki(kk) + " ") + (kompakti && v && v.alueIdt.length < 2 ? "" : alueChip(kk, x.alueId)) +
      (kompakti ? "" : "<span>🗓️ " + L.fiPvm(x.pvm) + (v ? " " + v.alku + "–" + v.loppu : "") + "</span><span>👤 " + (tekija ? esc(tekija.nimi) + (omani ? " (sinä)" : "") : '<span class="vv-virhe-teksti">ei tekijää</span>') + "</span>") + "</div>" +
      (x.kuvaus ? '<p class="vv-teht-kuvaus">' + esc(x.kuvaus) + "</p>" : "") +
      (napit.length ? '<div class="vv-teht-ala"><span></span><div class="vv-napit">' + napit.join("") + "</div></div>" : "") +
      (kommentit || voiKommentoida ? '<details class="vv-kommentit"' + avataanko + "><summary>Kommentit (" + x.kommentit.length + ")</summary>" + kommentit +
        (voiKommentoida ? '<form class="vv-kommenttilomake" data-lomake="kommentti" data-id="' + x.id + '"><input name="teksti" maxlength="500" placeholder="Kirjoita kommentti…" aria-label="Kommentti" data-testid="kommentti-teksti"><button class="vv-nappi vv-nappi-pieni vv-nappi-paa" type="submit" data-testid="kommentti-laheta">Lähetä</button></form>' : "") +
        "</details>" : "") +
      "</article>";
  }

  function nakymaTehtavat(k) {
    const t = tila(), nyt = S.tanaan(), f = ui.suodatin;
    const ma = L.viikonAlku(nyt), su = L.lisaaPaivia(ma, 6);
    let lista = t.tehtavat.slice();
    if (f.nayta === "omat") lista = lista.filter((x) => L.tehtavanTekija(t, x) === k.id);
    if (f.aika === "tanaan") lista = lista.filter((x) => x.pvm === nyt);
    if (f.aika === "viikko") lista = lista.filter((x) => x.pvm >= ma && x.pvm <= su);
    if (f.aika === "tulevat") lista = lista.filter((x) => x.pvm >= nyt);
    if (f.tila !== "kaikki") lista = lista.filter((x) => x.tila === f.tila);
    if (f.kohde) lista = lista.filter((x) => x.kohdeId === f.kohde);
    lista.sort((a, b) => (a.pvm + (a.vuoroId ? vuoro(a.vuoroId).alku : "99")).localeCompare(b.pvm + (b.vuoroId ? vuoro(b.vuoroId).alku : "99")) || (b.kiireellinen - a.kiireellinen));
    const sel = (nimi, arvo, vaihtoehdot) => '<select name="' + nimi + '" data-muutos="suodatin" data-testid="suodatin-' + nimi + '">' + vaihtoehdot.map((o) => '<option value="' + o[0] + '"' + (o[0] === arvo ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("") + "</select>";
    const suodattimet = '<div class="vv-suodattimet">' +
      "<label>Näytä" + sel("nayta", f.nayta, [["omat", "Omat tehtävät"], ["kaikki", "Kaikkien tehtävät"]]) + "</label>" +
      "<label>Aikaväli" + sel("aika", f.aika, [["tanaan", "Tänään"], ["viikko", "Tämä viikko"], ["tulevat", "Tänään ja tulevat"], ["kaikki", "Kaikki"]]) + "</label>" +
      "<label>Tila" + sel("tila", f.tila, [["kaikki", "Kaikki tilat"], ["avoin", "Avoimet"], ["tehty", "Tehdyt"], ["estetty", "Ei voitu tehdä"], ["kuitattu", "Kuitatut"]]) + "</label>" +
      "<label>Kohde" + sel("kohde", f.kohde, [["", "Kaikki kohteet"]].concat(t.kohteet.map((kk) => [kk.id, kk.nimi]))) + "</label>" +
      '<span style="flex:1"></span><span style="font-size:13px;color:var(--vv-himmea)" data-testid="tehtava-maara">' + lista.length + " tehtävää</span></div>";
    let html = "", edellinen = null;
    lista.forEach((x) => {
      if (x.pvm !== edellinen) { html += '<div class="vv-paivaryhma' + (x.pvm === nyt ? " vv-tanaan" : "") + '">' + L.fiPvm(x.pvm, true) + (x.pvm === nyt ? " · tänään" : "") + "</div>"; edellinen = x.pvm; }
      html += tehtavaKortti(x, k, false);
    });
    return '<div class="vv-otsikkorivi"><div><h1>Tehtävät</h1><p>Tehtävät on sidottu kohteeseen ja alueeseen. Vuoroon liitetty tehtävä siirtyy automaattisesti, jos vuoron tekijä vaihtuu.</p></div>' +
      (L.voi(k, "tehtavat.muokkaa") ? '<button class="vv-nappi vv-nappi-paa" data-toiminto="uusiTehtava" data-testid="uusi-tehtava">＋ Uusi tehtävä</button>' : "") + "</div>" +
      suodattimet + '<div data-testid="tehtavalista">' + (html || '<div class="vv-tyhja">Ei tehtäviä valituilla suodattimilla.</div>') + "</div>";
  }

  /* =================== Poikkeukset (työnjohto) =================== */
  function nakymaPoikkeukset(k) {
    const t = tila(), nyt = S.tanaan();
    const avoimet = t.vuorot.filter((v) => !v.tyontekijaId && v.pvm >= nyt).sort((a, b) => (a.pvm + a.alku).localeCompare(b.pvm + b.alku));
    const vaihdot = t.pyynnot.filter((p) => p.tyyppi === "vaihto" && p.tila === "odottaa");
    const sairaudet = t.pyynnot.filter((p) => p.tyyppi === "sairaus" && (p.tila === "uusi" || (p.loppu >= nyt && p.tila !== "peruttu")));
    const estetyt = t.tehtavat.filter((x) => x.tila === "estetty");
    const historia = t.pyynnot.filter((p) => !(p.tyyppi === "vaihto" && p.tila === "odottaa")).slice(0, 12);

    const avoinRivit = avoimet.map((v) => {
      const kk = kohde(v.kohdeId), vap = kayttaja(v.vapautti);
      return '<tr class="vv-rivi-virhe" data-testid="avoin-vuoro"><td>' + L.fiPvm(v.pvm, true) + '</td><td class="vv-num">' + v.alku + "–" + v.loppu + "</td><td>" + kohdeMerkki(kk) + "</td><td>" +
        (vap ? esc(vap.nimi) + ' <span class="vv-merkki vv-merkki-' + (v.vapautusSyy === "sairaus" ? "estetty" : "odottaa") + '">' + (v.vapautusSyy === "sairaus" ? "sairaus" : v.vapautusSyy === "vaihto" ? "vaihto" : "") + "</span>" : "–") + "</td><td>" + t.tehtavat.filter((x) => x.vuoroId === v.id).length + "</td><td>" +
        (L.voi(k, "sijainen.valitse") ? '<button class="vv-nappi vv-nappi-pieni vv-nappi-paa" data-toiminto="valitseSijainen" data-id="' + v.id + '" data-testid="valitse-sijainen">Valitse sijainen</button>' : "") + "</td></tr>";
    }).join("");

    const vaihtoRivit = vaihdot.map((p) => {
      const v = vuoro(p.vuoroId), kk = v ? kohde(v.kohdeId) : null, ehd = kayttaja(p.ehdotettuId);
      return '<tr class="vv-rivi-varoitus" data-testid="vaihtopyynto"><td>' + esc(kayttaja(p.tyontekijaId).nimi) + "</td><td>" + (v ? L.fiPvm(v.pvm) + " " + v.alku + "–" + v.loppu + "<br>" + kohdeMerkki(kk) : "–") + "</td><td>" + esc(p.syy) + "</td><td>" + (ehd ? esc(ehd.nimi) : "–") + '</td><td class="vv-num">' + aikaFi(p.luotu) + "</td><td>" +
        (L.voi(k, "pyynnot.ratkaise") ? '<button class="vv-nappi vv-nappi-pieni vv-nappi-paa" data-toiminto="ratkaiseVaihto" data-id="' + p.id + '" data-testid="ratkaise-vaihto">Käsittele</button>' : '<span class="vv-merkki vv-merkki-odottaa">Odottaa työnjohtajaa</span>') + "</td></tr>";
    }).join("");

    const sairausRivit = sairaudet.map((p) => '<tr data-testid="sairausilmoitus"><td>' + esc(kayttaja(p.tyontekijaId).nimi) + "</td><td>" + L.fiPvm(p.alku) + "–" + L.fiPvm(p.loppu) + "</td><td>" + (p.vapautetut ? p.vapautetut.length : 0) + " vuoroa</td><td>" + (p.syy ? esc(p.syy) : "–") + "</td><td>" + pyyntoMerkki(p.tila) + "</td><td>" +
      (p.tila === "uusi" && L.voi(k, "sairaus.kuittaa") ? '<button class="vv-nappi vv-nappi-pieni vv-nappi-ok" data-toiminto="kuittaaSairaus" data-id="' + p.id + '" data-testid="kuittaa-sairaus">✓ Kuittaa vastaanotetuksi</button>' : "") + "</td></tr>").join("");

    return '<div class="vv-otsikkorivi"><div><h1>Poikkeukset</h1><p>Kaikki päivän työnjohtoa vaativat asiat yhdessä paikassa: avoimet vuorot, pyynnöt ja tehtävät, joita ei voitu tehdä.</p></div></div>' +
      (k.rooli === "paallikko" ? '<div class="vv-info">Managerina voit valita sijaiset ja siirtää estettyjä tehtäviä. Vaihtopyynnöt hyväksyy tai hylkää työnjohtaja.</div>' : "") +
      '<h2 class="vv-osio">🚨 Avoimet vuorot <small>sijainen puuttuu (' + avoimet.length + ")</small></h2>" +
      (avoimet.length ? '<div class="vv-taulu-kaari"><table class="vv-taulu" data-testid="avoimet-taulu"><thead><tr><th>Päivä</th><th>Aika</th><th>Kohde</th><th>Vapautti</th><th>Tehtäviä</th><th></th></tr></thead><tbody>' + avoinRivit + "</tbody></table></div>" : '<div class="vv-tyhja" data-testid="ei-avoimia">✓ Kaikilla tulevilla vuoroilla on tekijä.</div>') +
      '<h2 class="vv-osio">🔁 Vaihtopyynnöt <small>odottaa (' + vaihdot.length + ")</small></h2>" +
      (vaihdot.length ? '<div class="vv-taulu-kaari"><table class="vv-taulu" data-testid="vaihto-taulu"><thead><tr><th>Pyytäjä</th><th>Vuoro</th><th>Syy</th><th>Ehdotettu tekijä</th><th>Lähetetty</th><th></th></tr></thead><tbody>' + vaihtoRivit + "</tbody></table></div>" : '<div class="vv-tyhja">Ei odottavia vaihtopyyntöjä.</div>') +
      '<h2 class="vv-osio">🤒 Sairauspoissaolot <small>voimassa olevat ja kuittaamattomat (' + sairaudet.length + ")</small></h2>" +
      (sairaudet.length ? '<div class="vv-taulu-kaari"><table class="vv-taulu" data-testid="sairaus-taulu"><thead><tr><th>Työntekijä</th><th>Ajalle</th><th>Vapautui</th><th>Viesti</th><th>Tila</th><th></th></tr></thead><tbody>' + sairausRivit + "</tbody></table></div>" : '<div class="vv-tyhja">Ei voimassa olevia sairauspoissaoloja.</div>') +
      '<h2 class="vv-osio">⛔ Tehtävät, joita ei voitu tehdä <small>(' + estetyt.length + ")</small></h2>" +
      '<div data-testid="estetyt-lista">' + (estetyt.length ? estetyt.map((x) => tehtavaKortti(x, k, false)).join("") : '<div class="vv-tyhja">Ei estettyjä tehtäviä.</div>') + "</div>" +
      '<h2 class="vv-osio">🗂️ Käsitellyt pyynnöt</h2>' + (historia.length ? pyyntoTaulu(historia, k, true) : '<div class="vv-tyhja">Ei käsiteltyjä pyyntöjä.</div>');
  }

  /* =================== Omat pyynnöt (työntekijä) =================== */
  function nakymaPyynnot(k) {
    const omat = tila().pyynnot.filter((p) => p.tyontekijaId === k.id);
    return '<div class="vv-otsikkorivi"><div><h1>Omat pyynnöt</h1><p>Ilmoita sairauspoissaolo tai pyydä vuoronvaihtoa. Työnjohto näkee ilmoituksen heti.</p></div>' +
      '<div class="vv-napit"><button class="vv-nappi vv-nappi-varoitus" data-toiminto="ilmoitaSairaus" data-testid="ilmoita-sairaus">🤒 Ilmoita sairauspoissaolo</button>' +
      '<button class="vv-nappi vv-nappi-paa" data-toiminto="pyydaVaihtoa" data-testid="pyyda-vaihtoa">🔁 Pyydä vuoronvaihtoa</button></div></div>' +
      '<div class="vv-kaksi"><div class="vv-laatikko"><h3 style="margin-bottom:6px">🤒 Sairauspoissaolo</h3><p style="margin:0;font-size:14px">Ilmoitus vapauttaa vuorosi heti sijaiselle, eikä sitä tarvitse odottaa hyväksytyksi. Älä kirjoita terveystietoja – pelkkä ilmoitus riittää.</p></div>' +
      '<div class="vv-laatikko"><h3 style="margin-bottom:6px">🔁 Vuoronvaihto</h3><p style="margin:0;font-size:14px">Vaihto vaatii työnjohtajan hyväksynnän. Voit ehdottaa työkaveria – järjestelmä tarkistaa, onko hän vapaa.</p></div></div>' +
      '<h2 class="vv-osio">📨 Lähetetyt pyynnöt</h2>' + (omat.length ? pyyntoTaulu(omat, k) : '<div class="vv-tyhja">Ei pyyntöjä.</div>');
  }

  function pyyntoTaulu(lista, k, naytaHenkilo) {
    const rivit = lista.map((p) => {
      const v = p.vuoroId ? vuoro(p.vuoroId) : null, kk = v ? kohde(v.kohdeId) : null, r = kayttaja(p.ratkaisija);
      const kohdeTxt = p.tyyppi === "sairaus" ? L.fiPvm(p.alku) + "–" + L.fiPvm(p.loppu) : v ? L.fiPvm(v.pvm) + " " + v.alku + "–" + v.loppu + "<br>" + kohdeMerkki(kk) : L.fiPvm(p.alku);
      const peru = p.tyontekijaId === k.id && p.tyyppi === "vaihto" && p.tila === "odottaa" ? '<button class="vv-nappi vv-nappi-pieni vv-nappi-vaara" data-toiminto="peruPyynto" data-id="' + p.id + '" data-testid="peru-pyynto">Peru</button>' : "";
      return '<tr data-testid="pyynto"><td>' + (p.tyyppi === "sairaus" ? "🤒 Sairauspoissaolo" : "🔁 Vuoronvaihto") + "</td>" + (naytaHenkilo ? "<td>" + esc(kayttaja(p.tyontekijaId).nimi) + "</td>" : "") + "<td>" + kohdeTxt + "</td><td>" + (p.syy ? esc(p.syy) : "–") + "</td><td>" + pyyntoMerkki(p.tila) +
        (r ? '<span class="vv-allekirjoitus">' + esc(r.nimi) + " · " + aikaFi(p.ratkaistu) + "</span>" : "") + (p.perustelu ? '<span class="vv-allekirjoitus">”' + esc(p.perustelu) + "”</span>" : "") + "</td><td>" + peru + "</td></tr>";
    }).join("");
    return '<div class="vv-taulu-kaari"><table class="vv-taulu" data-testid="pyyntotaulu"><thead><tr><th>Tyyppi</th>' + (naytaHenkilo ? "<th>Henkilö</th>" : "") + "<th>Koskee</th><th>Syy / viesti</th><th>Tila</th><th></th></tr></thead><tbody>" + rivit + "</tbody></table></div>";
  }

  /* =================== Kohteet =================== */
  function nakymaKohteet(k) {
    const t = tila(), ma = L.viikonAlku(S.tanaan()), su = L.lisaaPaivia(ma, 6);
    const kortit = t.kohteet.map((kk) => {
      const tekijat = [...new Set(t.vuorot.filter((v) => v.kohdeId === kk.id && v.pvm >= ma && v.pvm <= su && v.tyontekijaId).map((v) => v.tyontekijaId))].map((id) => kayttaja(id).nimi);
      return '<article class="vv-kortti" style="--k:' + kk.vari + '" data-testid="kohde-kortti"><h3><span class="vv-kuvake">' + (KUVAKKEET[kk.tyyppi] || "📍") + "</span><span>" + esc(kk.nimi) + '<br><small style="font-weight:600;color:var(--vv-himmea);font-size:12px">' + esc(kk.tyyppi) + "</small></span></h3><dl>" +
        "<dt>Osoite</dt><dd>" + esc(kk.osoite || "–") + "</dd>" +
        "<dt>Käyntipäivät</dt><dd>" + L.VKPAIVAT.map((d, i) => '<span class="vv-paivachip' + (kk.kayntipaivat.includes(i) ? " vv-on" : "") + '">' + d + "</span>").join("") + "</dd>" +
        '<dt>Tavallinen aika</dt><dd class="vv-num">' + kk.oletusAika.join("–") + "</dd>" +
        "<dt>Alueet</dt><dd>" + kk.alueet.map((a) => alueChip(kk, a.id)).join("") + "</dd>" +
        "<dt>Ohje</dt><dd>" + esc(kk.ohje || "–") + "</dd>" +
        "<dt>Tällä viikolla</dt><dd>" + (tekijat.length ? tekijat.map(esc).join(", ") : '<span class="vv-virhe-teksti">ei tekijää</span>') + "</dd></dl></article>";
    }).join("");
    return '<div class="vv-otsikkorivi"><div><h1>Kohteet</h1><p>Siivottavat kohteet, niiden alueet ja käyntipäivät. Jokaisella kohteella on oma värinsä, joka toistuu vuoroissa ja tehtävissä.</p></div>' +
      (L.voi(k, "kohteet.hallitse") ? '<button class="vv-nappi vv-nappi-paa" data-toiminto="uusiKohde" data-testid="uusi-kohde">＋ Uusi kohde</button>' : "") + '</div><div class="vv-kortit">' + kortit + "</div>";
  }

  /* =================== Käyttäjät =================== */
  function nakymaKayttajat(k) {
    const t = tila(), ma = L.viikonAlku(S.tanaan());
    const rivit = t.kayttajat.map((u) => {
      const itse = u.id === k.id;
      const rooliValinta = itse ? rooliMerkki(u.rooli) + ' <small style="color:var(--vv-himmea)">(sinä)</small>' :
        '<select data-muutos="rooli" data-id="' + u.id + '" data-testid="rooli-valinta" aria-label="Rooli: ' + esc(u.nimi) + '">' + Object.keys(L.ROOLIT).map((r) => '<option value="' + r + '"' + (r === u.rooli ? " selected" : "") + ">" + L.ROOLIT[r].nimi + "</option>").join("") + "</select>";
      return '<tr class="' + (u.aktiivinen ? "" : "vv-rivi-virhe") + '" data-testid="kayttaja-rivi"><td><div class="vv-henkilo-sisa">' + avatar(u) + "<b>" + esc(u.nimi) + "</b></div></td><td><code>" + esc(u.tunnus) + "</code></td><td>" + rooliValinta + '</td><td class="vv-num">' + (u.rooli === "tyontekija" ? L.tunnit(L.viikonTunnit(t, u.id, ma)) + " / " + L.tunnit(u.maksimiTunnit) : "–") + "</td><td>" +
        (u.aktiivinen ? '<span class="vv-merkki vv-merkki-tehty">Aktiivinen</span>' : '<span class="vv-merkki vv-merkki-peruttu">Poistettu käytöstä</span>') + "</td><td>" +
        (itse ? "" : '<button class="vv-nappi vv-nappi-pieni' + (u.aktiivinen ? " vv-nappi-vaara" : "") + '" data-toiminto="vaihdaAktiivisuus" data-id="' + u.id + '" data-testid="vaihda-aktiivisuus">' + (u.aktiivinen ? "Poista käytöstä" : "Palauta käyttöön") + "</button>") + "</td></tr>";
    }).join("");
    return '<div class="vv-otsikkorivi"><div><h1>Käyttäjät</h1><p>Luo tunnuksia ja hallitse rooleja. Uusi siivooja ilmestyy heti vuorosuunnitteluun.</p></div>' +
      '<button class="vv-nappi vv-nappi-paa" data-toiminto="uusiKayttaja" data-testid="uusi-kayttaja">＋ Uusi käyttäjä</button></div>' +
      '<div class="vv-taulu-kaari"><table class="vv-taulu" data-testid="kayttajataulu"><thead><tr><th>Nimi</th><th>Tunnus</th><th>Rooli</th><th>Tunnit (tämä vko)</th><th>Tila</th><th></th></tr></thead><tbody>' + rivit + "</tbody></table></div>" +
      '<h2 class="vv-osio">🔐 Roolit ja oikeudet</h2>' + oikeustaulu();
  }

  /* =================== Loki =================== */
  function lokiTaulu(rivit) {
    if (!rivit.length) return '<div class="vv-tyhja">Ei tapahtumia.</div>';
    return '<div class="vv-taulu-kaari"><table class="vv-taulu" data-testid="lokitaulu"><thead><tr><th>Aika</th><th>Kuka</th><th>Tapahtuma</th></tr></thead><tbody>' +
      rivit.map((r) => { const u = kayttaja(r.kayttajaId); return '<tr><td class="vv-num">' + aikaFi(r.aika) + "</td><td>" + (u ? esc(u.nimi) + " " + rooliMerkki(u.rooli) : "Järjestelmä") + "</td><td>" + esc(r.teksti) + "</td></tr>"; }).join("") + "</tbody></table></div>";
  }
  function nakymaLoki() {
    return '<div class="vv-otsikkorivi"><div><h1>Tapahtumaloki</h1><p>Jokainen muutos kirjataan: kuka teki, mitä ja milloin. Uusimmat ensin.</p></div></div>' + lokiTaulu(tila().loki);
  }

  /* =================== Modaali =================== */
  function avaaModaali(o) {
    ui.modaaliPaluu = document.activeElement;
    const m = $("#modaali");
    m.innerHTML = '<div class="vv-modaali' + (o.levea ? " vv-levea" : "") + '" role="dialog" aria-modal="true" aria-labelledby="modaali-otsikko" data-testid="modaali">' +
      '<header style="--k:' + (o.vari || "var(--vv-paa)") + '"><h2 id="modaali-otsikko">' + o.otsikko + '</h2><button class="vv-sulje" data-toiminto="suljeModaali" aria-label="Sulje" data-testid="sulje-modaali">×</button></header>' +
      '<div class="vv-modaali-sisa">' + o.sisalto + "</div>" + (o.alaosa ? "<footer>" + o.alaosa + "</footer>" : "") + "</div>";
    m.hidden = false;
    const eka = m.querySelector("input:not([type=hidden]):not([type=checkbox]), select, textarea") || m.querySelector(".vv-sulje");
    if (eka) eka.focus();
  }
  function suljeModaali() {
    const m = $("#modaali");
    m.hidden = true; m.innerHTML = "";
    if (ui.modaaliPaluu && document.contains(ui.modaaliPaluu)) ui.modaaliPaluu.focus();
  }
  function lomakeViesti(lomake, virheet, varoitukset) {
    let el = lomake.querySelector(".vv-lomake-viesti");
    if (!el) { el = document.createElement("div"); el.className = "vv-lomake-viesti"; lomake.prepend(el); }
    el.innerHTML = (virheet && virheet.length ? '<div class="vv-virhel" role="alert" data-testid="lomake-virhe"><b>Ei tallennettu:</b><ul>' + virheet.map((v) => "<li>" + esc(v) + "</li>").join("") + "</ul></div>" : "") +
      (varoitukset && varoitukset.length ? '<div class="vv-varoitusl" role="alert" data-testid="lomake-varoitus"><b>Tarkista ennen tallennusta:</b><ul>' + varoitukset.map((v) => "<li>" + esc(v) + "</li>").join("") + "</ul></div>" : "");
  }

  /* ---------- Vuoron tiedot ---------- */
  function vuoroModaali(id) {
    const k = mina(), t = tila(), v = vuoro(id);
    if (!v) return;
    const kk = kohde(v.kohdeId), tt = kayttaja(v.tyontekijaId), vap = kayttaja(v.vapautti);
    const teht = t.tehtavat.filter((x) => x.vuoroId === v.id);
    const odottava = t.pyynnot.find((p) => p.vuoroId === v.id && p.tila === "odottaa");
    const nyt = S.tanaan();
    const napit = [];
    if (L.voi(k, "vuorot.muokkaa")) {
      napit.push('<button class="vv-nappi vv-nappi-vaara vv-vasen" data-toiminto="poistaVuoro" data-id="' + v.id + '" data-testid="vuoro-poista">🗑 Poista vuoro</button>');
      napit.push('<button class="vv-nappi" data-toiminto="uusiTehtava" data-vuoro="' + v.id + '" data-testid="vuoro-lisaa-tehtava">＋ Tehtävä tähän vuoroon</button>');
      napit.push('<button class="vv-nappi vv-nappi-paa" data-toiminto="muokkaaVuoro" data-id="' + v.id + '" data-testid="vuoro-muokkaa">✎ Muokkaa</button>');
    }
    if (!v.tyontekijaId && L.voi(k, "sijainen.valitse")) napit.push('<button class="vv-nappi vv-nappi-ok" data-toiminto="valitseSijainen" data-id="' + v.id + '" data-testid="vuoro-valitse-sijainen">Valitse sijainen</button>');
    if (v.tyontekijaId === k.id && L.voi(k, "pyynnot.tee") && v.pvm >= nyt && !odottava) napit.push('<button class="vv-nappi vv-nappi-varoitus" data-toiminto="pyydaVaihtoa" data-vuoro="' + v.id + '" data-testid="vuoro-pyyda-vaihto">🔁 Pyydä vaihtoa</button>');
    napit.push('<button class="vv-nappi" data-toiminto="suljeModaali" data-testid="modaali-sulje-nappi">Sulje</button>');
    avaaModaali({
      otsikko: esc(kk.nimi) + " · " + L.fiPvm(v.pvm, true), vari: kk.vari, levea: true,
      sisalto:
        (!v.tyontekijaId ? '<div class="vv-virhel">🚨 Vuorolla ei ole tekijää' + (vap ? " – " + esc(vap.nimi) + " vapautti vuoron (" + (v.vapautusSyy === "sairaus" ? "sairauspoissaolo" : "vaihto") + ")" : "") + ".</div>" : "") +
        (odottava ? '<div class="vv-varoitusl">🔁 Vuoroon on odottava vaihtopyyntö: ”' + esc(odottava.syy) + "”</div>" : "") +
        '<div class="vv-taulu-kaari"><table class="vv-taulu" data-testid="vuoro-tiedot"><tbody>' +
        "<tr><th>Aika</th><td class=\"vv-num\">" + L.fiPvm(v.pvm, true) + " klo " + v.alku + "–" + v.loppu + " (" + L.tunnit(L.kesto(v)) + ")</td></tr>" +
        "<tr><th>Kohde</th><td>" + kohdeMerkki(kk) + "<br><small>📍 " + esc(kk.osoite) + "</small></td></tr>" +
        "<tr><th>Tekijä</th><td data-testid=\"vuoro-tekija\">" + (tt ? avatar(tt) + " " + esc(tt.nimi) : '<span class="vv-virhe-teksti">Sijainen puuttuu</span>') + "</td></tr>" +
        "<tr><th>Alueet</th><td>" + v.alueIdt.map((a) => alueChip(kk, a)).join("") + "</td></tr>" +
        "<tr><th>Kohteen ohje</th><td>" + esc(kk.ohje || "–") + "</td></tr>" +
        (v.huomio ? "<tr><th>Huomio</th><td>" + esc(v.huomio) + "</td></tr>" : "") +
        "</tbody></table></div>" +
        '<h3 class="vv-osio" style="font-size:16px">✅ Vuoron tehtävät (' + teht.length + ")</h3>" +
        '<div data-testid="vuoro-tehtavat">' + (teht.length ? teht.map((x) => tehtavaKortti(x, k, true)).join("") : '<div class="vv-tyhja">Ei tehtäviä.</div>') + "</div>",
      alaosa: napit.join(""),
    });
    $("#modaali").setAttribute("data-vuoro", v.id);
  }

  /* ---------- Vuorolomake ---------- */
  function vuoroLomake(arvot) {
    const t = tila();
    const kk = kohde(arvot.kohdeId) || t.kohteet[0];
    const alku = arvot.alku || kk.oletusAika[0], loppu = arvot.loppu || kk.oletusAika[1];
    const valitut = arvot.alueIdt || kk.alueet.map((a) => a.id);
    avaaModaali({
      otsikko: arvot.id ? "Muokkaa vuoroa" : "Uusi vuoro", vari: kk.vari,
      sisalto:
        '<form class="vv-lomake" data-lomake="vuoro" id="vuorolomake" novalidate>' +
        (arvot.id ? '<input type="hidden" name="id" value="' + arvot.id + '">' : "") +
        '<div class="vv-kentat">' +
        '<label class="vv-kentta"><span>Työntekijä</span><select name="tyontekijaId" data-testid="kentta-tyontekija"><option value="">— ei tekijää (avoin vuoro) —</option>' +
        tyontekijat(true).map((u) => '<option value="' + u.id + '"' + (u.id === arvot.tyontekijaId ? " selected" : "") + ">" + esc(u.nimi) + "</option>").join("") + "</select></label>" +
        '<label class="vv-kentta"><span>Kohde</span><select name="kohdeId" data-muutos="vuoroKohde" data-testid="kentta-kohde">' + t.kohteet.map((x) => '<option value="' + x.id + '"' + (x.id === kk.id ? " selected" : "") + ">" + esc(x.nimi) + "</option>").join("") + "</select></label>" +
        "</div>" +
        '<div class="vv-kentat">' +
        '<label class="vv-kentta"><span>Päivä</span><input type="date" name="pvm" value="' + (arvot.pvm || S.tanaan()) + '" required data-testid="kentta-pvm"></label>' +
        '<label class="vv-kentta"><span>Alkaa</span><input type="time" name="alku" value="' + alku + '" required data-testid="kentta-alku"></label>' +
        '<label class="vv-kentta"><span>Päättyy</span><input type="time" name="loppu" value="' + loppu + '" required data-testid="kentta-loppu"></label>' +
        "</div>" +
        '<fieldset class="vv-ryhma" id="alueryhma"><legend>Siivottavat alueet</legend>' + alueValinnat(kk, valitut) + "</fieldset>" +
        '<label class="vv-kentta"><span>Huomio tekijälle (valinnainen)</span><textarea name="huomio" maxlength="300" data-testid="kentta-huomio">' + esc(arvot.huomio || "") + "</textarea></label>" +
        "</form>",
      alaosa: '<button class="vv-nappi" data-toiminto="suljeModaali">Peruuta</button><button class="vv-nappi vv-nappi-paa" type="submit" form="vuorolomake" data-testid="tallenna-vuoro">Tallenna vuoro</button>',
    });
  }
  function alueValinnat(kk, valitut) {
    return '<div class="vv-valinnat">' + kk.alueet.map((a) => '<label><input type="checkbox" name="alue" value="' + a.id + '"' + (valitut.includes(a.id) ? " checked" : "") + ' data-testid="kentta-alue">' + esc(a.nimi) + "</label>").join("") + "</div>";
  }

  /* ---------- Sijaisen valinta ---------- */
  function sijainenModaali(vuoroId) {
    const v = vuoro(vuoroId); if (!v) return;
    const kk = kohde(v.kohdeId);
    const ehd = L.sijaisehdokkaat(tila(), v);
    avaaModaali({
      otsikko: "Valitse sijainen", vari: kk.vari,
      sisalto: '<p style="margin-top:0">' + kohdeMerkki(kk) + " · " + L.fiPvm(v.pvm, true) + " klo " + v.alku + "–" + v.loppu + "</p>" +
        '<div class="vv-vinkki">Vapaat työntekijät ensin, vähiten tunteja tehneet ylimpänä. Tarkistus huomioi päällekkäiset vuorot, sairauspoissaolot ja viikkotuntirajan.</div>' +
        '<div data-testid="ehdokkaat">' + ehd.map((e) => '<div class="vv-ehdokas' + (e.vapaa ? "" : " vv-ei-vapaa") + '" data-testid="ehdokas" data-vapaa="' + e.vapaa + '">' + avatar(e.kayttaja) +
          '<div class="vv-ehd-tiedot"><b>' + esc(e.kayttaja.nimi) + "</b>" + (e.vapaa ? '<span class="vv-ok-teksti">✓ Vapaa</span>' : '<span class="vv-virhe-teksti">✗ ' + esc(e.syyt.join(", ")) + "</span>") +
          " · " + L.tunnit(e.viikkotunnit) + " tällä viikolla" + (e.ylittyy && e.vapaa ? ' <span class="vv-varoitus-teksti">⚠ ylittää ' + L.tunnit(e.kayttaja.maksimiTunnit) + "</span>" : "") + "</div>" +
          '<button class="vv-nappi vv-nappi-pieni ' + (e.vapaa ? "vv-nappi-ok" : "") + '" data-toiminto="asetaSijainen" data-vuoro="' + v.id + '" data-id="' + e.kayttaja.id + '" data-testid="aseta-sijainen"' + (e.vapaa ? "" : " disabled") + ">Valitse</button></div>").join("") + "</div>",
      alaosa: '<button class="vv-nappi" data-toiminto="suljeModaali">Peruuta</button>',
    });
  }

  /* ---------- Tehtävälomake ---------- */
  function tehtavaLomake(arvot) {
    const t = tila();
    const kk = kohde(arvot.kohdeId) || t.kohteet[0];
    const pvm = arvot.pvm || S.tanaan();
    avaaModaali({
      otsikko: arvot.id ? "Muokkaa tehtävää" : "Uusi tehtävä", vari: kk.vari,
      sisalto: '<form class="vv-lomake" data-lomake="tehtava" id="tehtavalomake" novalidate>' + (arvot.id ? '<input type="hidden" name="id" value="' + arvot.id + '">' : "") +
        '<label class="vv-kentta"><span>Otsikko</span><input name="otsikko" maxlength="120" value="' + esc(arvot.otsikko || "") + '" placeholder="esim. Ikkunalaudat 2. krs" required data-testid="kentta-otsikko"></label>' +
        '<div class="vv-kentat"><label class="vv-kentta"><span>Kohde</span><select name="kohdeId" data-muutos="tehtavaKohde" data-testid="kentta-kohde">' + t.kohteet.map((x) => '<option value="' + x.id + '"' + (x.id === kk.id ? " selected" : "") + ">" + esc(x.nimi) + "</option>").join("") + "</select></label>" +
        '<label class="vv-kentta"><span>Alue</span><select name="alueId" id="tehtava-alue" data-testid="kentta-alue">' + alueOptiot(kk, arvot.alueId) + "</select></label>" +
        '<label class="vv-kentta"><span>Päivä</span><input type="date" name="pvm" value="' + pvm + '" data-muutos="tehtavaPvm" data-testid="kentta-pvm"></label></div>' +
        '<label class="vv-kentta"><span>Liitä vuoroon</span><select name="vuoroId" id="tehtava-vuoro" data-testid="kentta-vuoro">' + vuoroOptiot(kk.id, pvm, arvot.vuoroId) + "</select><small>Vuoroon liitetty tehtävä näkyy vuoron tekijälle. Jos vuoroa ei ole, tehtävä jää ilman tekijää.</small></label>" +
        '<label class="vv-kentta"><span>Kuvaus (valinnainen)</span><textarea name="kuvaus" maxlength="600" data-testid="kentta-kuvaus">' + esc(arvot.kuvaus || "") + "</textarea></label>" +
        '<div class="vv-valinnat"><label><input type="checkbox" name="kiireellinen"' + (arvot.kiireellinen ? " checked" : "") + ' data-testid="kentta-kiireellinen"> ❗ Kiireellinen</label></div></form>',
      alaosa: '<button class="vv-nappi" data-toiminto="suljeModaali">Peruuta</button><button class="vv-nappi vv-nappi-paa" type="submit" form="tehtavalomake" data-testid="tallenna-tehtava">Tallenna tehtävä</button>',
    });
  }
  function alueOptiot(kk, valittu) {
    return '<option value="">Koko kohde</option>' + kk.alueet.map((a) => '<option value="' + a.id + '"' + (a.id === valittu ? " selected" : "") + ">" + esc(a.nimi) + "</option>").join("");
  }
  function vuoroOptiot(kohdeId, pvm, valittu) {
    const vs = tila().vuorot.filter((v) => v.kohdeId === kohdeId && v.pvm === pvm);
    if (!vs.length) return '<option value="">Ei vuoroja tässä kohteessa tänä päivänä</option>';
    return vs.map((v, i) => { const u = kayttaja(v.tyontekijaId); return '<option value="' + v.id + '"' + (v.id === valittu || (!valittu && i === 0) ? " selected" : "") + ">" + v.alku + "–" + v.loppu + " · " + esc(u ? u.nimi : "ei tekijää") + "</option>"; }).join("") + '<option value="">— älä liitä vuoroon —</option>';
  }

  /* ---------- Poikkeuslomakkeet ---------- */
  function esteModaali(id) {
    const x = tehtava(id); if (!x) return;
    const kk = kohde(x.kohdeId);
    const pikasyyt = ["Tila lukittu / ei pääsyä", "Tilassa tilaisuus tai työ käynnissä", "Siivousaineet tai tarvikkeet loppu", "Vaatii erikoisvälineen", "Aika ei riittänyt"];
    avaaModaali({
      otsikko: "⛔ Tehtävää ei voitu tehdä", vari: "var(--vv-virhe)",
      sisalto: '<p style="margin-top:0"><b>' + esc(x.otsikko) + "</b><br>" + kohdeMerkki(kk) + " · " + alueChip(kk, x.alueId) + "</p>" +
        '<form class="vv-lomake" data-lomake="este" data-id="' + x.id + '" id="estelomake" novalidate>' +
        '<fieldset class="vv-ryhma"><legend>Nopea valinta</legend><div class="vv-valinnat">' + pikasyyt.map((s, i) => '<label><input type="radio" name="pikasyy" value="' + esc(s) + '" data-muutos="pikasyy" data-testid="pikasyy-' + i + '">' + esc(s) + "</label>").join("") + "</div></fieldset>" +
        '<label class="vv-kentta"><span>Kuvaile tilanne</span><textarea name="syy" maxlength="500" required placeholder="esim. Luokka 204 oli lukossa, avainta ei löytynyt." data-testid="kentta-syy"></textarea><small>Ilmoitus tallentuu tehtävän kommentteihin nimelläsi ja kellonajalla, ja työnjohto näkee sen poikkeuksissa.</small></label></form>',
      alaosa: '<button class="vv-nappi" data-toiminto="suljeModaali">Peruuta</button><button class="vv-nappi vv-nappi-vaara" type="submit" form="estelomake" data-testid="tallenna-este">Lähetä ilmoitus</button>',
    });
  }

  function sairausModaali() {
    const nyt = S.tanaan();
    avaaModaali({
      otsikko: "🤒 Ilmoita sairauspoissaolo", vari: "var(--vv-varoitus)",
      sisalto: '<form class="vv-lomake" data-lomake="sairaus" id="sairauslomake" novalidate><div class="vv-kentat">' +
        '<label class="vv-kentta"><span>Alkaen</span><input type="date" name="alku" value="' + nyt + '" min="' + L.lisaaPaivia(nyt, -1) + '" data-testid="kentta-alku"></label>' +
        '<label class="vv-kentta"><span>Päättyen</span><input type="date" name="loppu" value="' + nyt + '" min="' + L.lisaaPaivia(nyt, -1) + '" data-testid="kentta-loppu"></label></div>' +
        '<label class="vv-kentta"><span>Viesti työnjohdolle (valinnainen)</span><textarea name="viesti" maxlength="300" placeholder="esim. Toimitan todistuksen myöhemmin." data-testid="kentta-viesti"></textarea><small>⚠ Älä kirjoita diagnoosia tai muita terveystietoja.</small></label>' +
        '<div class="vv-info">Kaikki vuorosi valitulla ajalla vapautuvat heti sijaiselle ja näkyvät työnjohdolle avoimina vuoroina.</div></form>',
      alaosa: '<button class="vv-nappi" data-toiminto="suljeModaali">Peruuta</button><button class="vv-nappi vv-nappi-varoitus" type="submit" form="sairauslomake" data-testid="tallenna-sairaus">Lähetä ilmoitus</button>',
    });
  }

  function vaihtoModaali(vuoroId) {
    const k = mina(), t = tila(), nyt = S.tanaan();
    const omat = t.vuorot.filter((v) => v.tyontekijaId === k.id && v.pvm >= nyt && !t.pyynnot.some((p) => p.vuoroId === v.id && p.tila === "odottaa")).sort((a, b) => (a.pvm + a.alku).localeCompare(b.pvm + b.alku));
    if (!omat.length) { toast("Sinulla ei ole tulevia vuoroja, joihin voisi pyytää vaihtoa.", true); return; }
    const valittu = vuoroId && omat.some((v) => v.id === vuoroId) ? vuoroId : omat[0].id;
    avaaModaali({
      otsikko: "🔁 Pyydä vuoronvaihtoa",
      sisalto: '<form class="vv-lomake" data-lomake="vaihto" id="vaihtolomake" novalidate>' +
        '<label class="vv-kentta"><span>Vuoro</span><select name="vuoroId" data-muutos="vaihtoVuoro" data-testid="kentta-vuoro">' + omat.map((v) => '<option value="' + v.id + '"' + (v.id === valittu ? " selected" : "") + ">" + L.fiPvm(v.pvm) + " " + v.alku + "–" + v.loppu + " · " + esc(kohde(v.kohdeId).nimi) + "</option>").join("") + "</select></label>" +
        '<label class="vv-kentta"><span>Syy</span><textarea name="syy" maxlength="300" required placeholder="esim. Lapsen koulun juhla" data-testid="kentta-syy"></textarea></label>' +
        '<label class="vv-kentta"><span>Ehdota työkaveria (valinnainen)</span><select name="ehdotettuId" id="vaihto-ehdokas" data-testid="kentta-ehdotettu">' + ehdokasOptiot(valittu) + "</select><small>✓ = vapaana vuoron aikaan</small></label></form>",
      alaosa: '<button class="vv-nappi" data-toiminto="suljeModaali">Peruuta</button><button class="vv-nappi vv-nappi-paa" type="submit" form="vaihtolomake" data-testid="tallenna-vaihto">Lähetä pyyntö</button>',
    });
  }
  function ehdokasOptiot(vuoroId) {
    const k = mina(), v = vuoro(vuoroId);
    return '<option value="">— ei ehdotusta —</option>' + L.sijaisehdokkaat(tila(), v).filter((e) => e.kayttaja.id !== k.id).map((e) => '<option value="' + e.kayttaja.id + '">' + (e.vapaa ? "✓ " : "✗ ") + esc(e.kayttaja.nimi) + (e.vapaa ? "" : " (" + esc(e.syyt.join(", ")) + ")") + "</option>").join("");
  }

  function ratkaiseModaali(id) {
    const p = L.hae(tila().pyynnot, id); if (!p) return;
    const v = vuoro(p.vuoroId), kk = kohde(v.kohdeId);
    v.tyontekijaId = null; // väliaikaisesti, jotta ehdokaslaskenta ei näe pyytäjän omaa vuoroa esteenä
    const vapautti = v.vapautti; v.vapautti = p.tyontekijaId;
    const ehd = L.sijaisehdokkaat(tila(), v);
    v.tyontekijaId = p.tyontekijaId; v.vapautti = vapautti;
    const ehdotettu = ehd.find((e) => e.kayttaja.id === p.ehdotettuId);
    avaaModaali({
      otsikko: "Käsittele vaihtopyyntö", vari: kk.vari,
      sisalto: '<div class="vv-taulu-kaari"><table class="vv-taulu"><tbody><tr><th>Pyytäjä</th><td>' + esc(kayttaja(p.tyontekijaId).nimi) + "</td></tr><tr><th>Vuoro</th><td>" + kohdeMerkki(kk) + " · " + L.fiPvm(v.pvm, true) + " " + v.alku + "–" + v.loppu + "</td></tr><tr><th>Syy</th><td>" + esc(p.syy) + "</td></tr>" +
        "<tr><th>Ehdotettu</th><td>" + (ehdotettu ? esc(ehdotettu.kayttaja.nimi) + " " + (ehdotettu.vapaa ? '<span class="vv-ok-teksti">✓ vapaana</span>' : '<span class="vv-virhe-teksti">✗ ' + esc(ehdotettu.syyt.join(", ")) + "</span>") : "–") + "</td></tr></tbody></table></div>" +
        '<form class="vv-lomake" data-lomake="ratkaisu" data-id="' + p.id + '" id="ratkaisulomake" style="margin-top:12px" novalidate>' +
        '<label class="vv-kentta"><span>Kuka tekee vuoron, jos hyväksyt?</span><select name="sijainenId" data-testid="kentta-sijainen"><option value="">— jätä avoimeksi (valitaan myöhemmin) —</option>' +
        ehd.filter((e) => e.vapaa).map((e) => '<option value="' + e.kayttaja.id + '"' + (ehdotettu && ehdotettu.vapaa && e.kayttaja.id === ehdotettu.kayttaja.id ? " selected" : "") + ">" + esc(e.kayttaja.nimi) + " · " + L.tunnit(e.viikkotunnit) + (e.ylittyy ? " ⚠" : "") + "</option>").join("") + "</select><small>Listassa vain vapaana olevat.</small></label>" +
        '<label class="vv-kentta"><span>Perustelu / viesti pyytäjälle</span><textarea name="perustelu" maxlength="300" placeholder="Pakollinen hylätessä" data-testid="kentta-perustelu"></textarea></label>' +
        '<input type="hidden" name="paatos" value=""></form>',
      alaosa: '<button class="vv-nappi vv-nappi-vaara vv-vasen" data-toiminto="paatos" data-arvo="hylkaa" data-testid="hylkaa-vaihto">✗ Hylkää</button><button class="vv-nappi" data-toiminto="suljeModaali">Peruuta</button><button class="vv-nappi vv-nappi-ok" data-toiminto="paatos" data-arvo="hyvaksy" data-testid="hyvaksy-vaihto">✓ Hyväksy</button>',
    });
  }

  function siirtoModaali(id) {
    const x = tehtava(id); if (!x) return;
    const kk = kohde(x.kohdeId), pvm = L.lisaaPaivia(S.tanaan(), 1);
    avaaModaali({
      otsikko: "📅 Siirrä tehtävä uudelle päivälle", vari: kk.vari,
      sisalto: '<p style="margin-top:0"><b>' + esc(x.otsikko) + "</b><br>" + kohdeMerkki(kk) + "</p>" +
        '<form class="vv-lomake" data-lomake="siirto" data-id="' + x.id + '" id="siirtolomake" novalidate>' +
        '<label class="vv-kentta"><span>Uusi päivä</span><input type="date" name="pvm" value="' + pvm + '" min="' + S.tanaan() + '" data-muutos="siirtoPvm" data-kohde="' + kk.id + '" data-testid="kentta-pvm"></label>' +
        '<label class="vv-kentta"><span>Vuoro</span><select name="vuoroId" id="siirto-vuoro" data-testid="kentta-vuoro">' + vuoroOptiot(kk.id, pvm, null) + "</select></label></form>",
      alaosa: '<button class="vv-nappi" data-toiminto="suljeModaali">Peruuta</button><button class="vv-nappi vv-nappi-paa" type="submit" form="siirtolomake" data-testid="tallenna-siirto">Siirrä</button>',
    });
  }

  function vahvistus(otsikko, teksti, toiminto, id, napinTeksti) {
    avaaModaali({
      otsikko, vari: "var(--vv-virhe)",
      sisalto: "<p style=\"margin:0\">" + teksti + "</p>",
      alaosa: '<button class="vv-nappi" data-toiminto="suljeModaali" data-testid="vahvistus-peruuta">Peruuta</button><button class="vv-nappi vv-nappi-vaara" data-toiminto="' + toiminto + '" data-id="' + (id || "") + '" data-vahvistettu="1" data-testid="vahvistus-ok">' + napinTeksti + "</button>",
    });
  }

  function kayttajaModaali() {
    avaaModaali({
      otsikko: "Uusi käyttäjä",
      sisalto: '<form class="vv-lomake" data-lomake="kayttaja" id="kayttajalomake" novalidate><div class="vv-kentat">' +
        '<label class="vv-kentta"><span>Koko nimi</span><input name="nimi" maxlength="60" data-testid="kentta-nimi"></label>' +
        '<label class="vv-kentta"><span>Käyttäjätunnus</span><input name="tunnus" maxlength="20" autocomplete="off" data-testid="kentta-tunnus"><small>a–z, 0–9, piste tai viiva</small></label></div><div class="vv-kentat">' +
        '<label class="vv-kentta"><span>Salasana</span><input name="salasana" type="password" autocomplete="new-password" data-testid="kentta-salasana"><small>Vähintään 4 merkkiä (demo)</small></label>' +
        '<label class="vv-kentta"><span>Rooli</span><select name="rooli" data-testid="kentta-rooli">' + Object.keys(L.ROOLIT).map((r) => '<option value="' + r + '"' + (r === "tyontekija" ? " selected" : "") + ">" + L.ROOLIT[r].nimi + "</option>").join("") + "</select></label>" +
        '<label class="vv-kentta"><span>Viikkotuntiraja</span><input name="maksimiTunnit" value="37,5" inputmode="decimal" data-testid="kentta-tunnit"></label></div></form>',
      alaosa: '<button class="vv-nappi" data-toiminto="suljeModaali">Peruuta</button><button class="vv-nappi vv-nappi-paa" type="submit" form="kayttajalomake" data-testid="tallenna-kayttaja">Luo käyttäjä</button>',
    });
  }

  function kohdeModaali() {
    avaaModaali({
      otsikko: "Uusi kohde",
      sisalto: '<form class="vv-lomake" data-lomake="kohde" id="kohdelomake" novalidate><div class="vv-kentat">' +
        '<label class="vv-kentta"><span>Nimi</span><input name="nimi" maxlength="60" data-testid="kentta-nimi"></label>' +
        '<label class="vv-kentta"><span>Tyyppi</span><select name="tyyppi" data-testid="kentta-tyyppi">' + ["Koulu", "Toimisto", "Päiväkoti", "Terveysasema", "Kauppakeskus", "Muu"].map((x) => "<option>" + x + "</option>").join("") + "</select></label>" +
        '<label class="vv-kentta"><span>Väri</span><input type="color" name="vari" value="#0891b2" data-testid="kentta-vari"></label></div>' +
        '<label class="vv-kentta"><span>Osoite (kuvitteellinen)</span><input name="osoite" maxlength="100" data-testid="kentta-osoite"></label>' +
        '<label class="vv-kentta"><span>Siivottavat alueet</span><input name="alueet" placeholder="esim. Aula, WC-tilat, Toimistohuoneet" data-testid="kentta-alueet"><small>Erota pilkulla.</small></label>' +
        '<fieldset class="vv-ryhma"><legend>Käyntipäivät</legend><div class="vv-valinnat">' + L.VKPAIVAT.map((d, i) => '<label><input type="checkbox" name="paiva" value="' + i + '"' + (i < 5 ? " checked" : "") + ">" + d + "</label>").join("") + "</div></fieldset>" +
        '<div class="vv-kentat"><label class="vv-kentta"><span>Tavallinen alku</span><input type="time" name="alku" value="06:00" data-testid="kentta-alku"></label><label class="vv-kentta"><span>Tavallinen loppu</span><input type="time" name="loppu" value="09:00" data-testid="kentta-loppu"></label></div>' +
        '<label class="vv-kentta"><span>Ohje siivoojalle</span><textarea name="ohje" maxlength="300" data-testid="kentta-ohje"></textarea></label></form>',
      alaosa: '<button class="vv-nappi" data-toiminto="suljeModaali">Peruuta</button><button class="vv-nappi vv-nappi-paa" type="submit" form="kohdelomake" data-testid="tallenna-kohde">Lisää kohde</button>',
    });
  }

  /* =================== Toiminnot (napit) =================== */
  function paivitaModaaliJaNakyma() {
    const m = $("#modaali"), vId = m.getAttribute("data-vuoro");
    render();
    if (!m.hidden && vId && vuoro(vId) && m.querySelector('[data-testid="vuoro-tehtavat"]')) vuoroModaali(vId);
  }

  const TOIMINNOT = {
    pikakirjaus(d) {
      const f = document.querySelector('[data-lomake="kirjaudu"]');
      f.tunnus.value = d.tunnus; f.salasana.value = VV.demodata.SALASANA;
      f.requestSubmit();
    },
    kirjauduUlos() { S.kirjauduUlos(); ui.viikko = ui.vuoronakyma = ui.suodatin = null; suljeModaali(); try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { location.hash = ""; } render(); },
    palautaDemoKirjaus(d) {
      if (!d.vahvistettu) return vahvistus("Palauta demodata?", "Kaikki muutokset poistetaan ja esimerkkitiedot palautetaan alkutilaan.", "palautaDemoKirjaus", "", "Palauta");
      S.palautaDemo(null); suljeModaali(); render(); toast("Demodata palautettu alkutilaan.");
    },
    palautaDemo(d) {
      if (!d.vahvistettu) return vahvistus("Palauta demodata?", "Kaikki muutokset poistetaan ja esimerkkitiedot palautetaan alkutilaan. Pysyt kirjautuneena.", "palautaDemo", "", "Palauta");
      if (tulos(S.palautaDemo(mina()), "Demodata palautettu alkutilaan.")) { suljeModaali(); render(); }
    },
    siirry(d) { siirry(d.nakyma); },
    suljeModaali() { suljeModaali(); },
    viikko(d) { const s = Number(d.siirto); ui.viikko = s === 0 ? L.viikonAlku(S.tanaan()) : L.lisaaPaivia(ui.viikko, s); render(); },
    vuoronakyma(d) { ui.vuoronakyma = d.arvo; render(); },
    avaaVuoro(d) { vuoroModaali(d.id); },
    uusiVuoro(d) {
      const kk = d.kohde ? kohde(d.kohde) : null;
      vuoroLomake({ pvm: d.pvm, tyontekijaId: d.tyontekija, kohdeId: kk ? kk.id : null });
    },
    muokkaaVuoro(d) { const v = vuoro(d.id); if (v) vuoroLomake(v); },
    poistaVuoro(d) {
      const v = vuoro(d.id); if (!v) return;
      if (!d.vahvistettu) {
        const n = tila().tehtavat.filter((x) => x.vuoroId === v.id).length;
        return vahvistus("Poista vuoro?", esc(kohde(v.kohdeId).nimi) + " " + L.fiPvm(v.pvm, true) + " " + v.alku + "–" + v.loppu + ". Vuoroon liitetyt " + n + " tehtävää poistetaan myös. Toimintoa ei voi perua.", "poistaVuoro", v.id, "Poista vuoro");
      }
      if (tulos(S.poistaVuoro(mina(), d.id), "Vuoro poistettu.")) { suljeModaali(); render(); }
    },
    valitseSijainen(d) { sijainenModaali(d.id); },
    asetaSijainen(d) {
      if (tulos(S.asetaSijainen(mina(), d.vuoro, d.id), "Sijainen asetettu: " + kayttaja(d.id).nimi + ".")) { suljeModaali(); render(); }
    },
    uusiTehtava(d) {
      const v = d.vuoro ? vuoro(d.vuoro) : null;
      tehtavaLomake(v ? { kohdeId: v.kohdeId, pvm: v.pvm, vuoroId: v.id, alueId: v.alueIdt[0] } : {});
    },
    muokkaaTehtava(d) { const x = tehtava(d.id); if (x) tehtavaLomake(x); },
    poistaTehtava(d) {
      const x = tehtava(d.id); if (!x) return;
      if (!d.vahvistettu) return vahvistus("Poista tehtävä?", "”" + esc(x.otsikko) + "” ja sen kommentit poistetaan.", "poistaTehtava", x.id, "Poista tehtävä");
      if (tulos(S.poistaTehtava(mina(), d.id), "Tehtävä poistettu.")) { suljeModaali(); render(); }
    },
    tehtavaTehty(d) { if (tulos(S.merkitseTehdyksi(mina(), d.id), "Merkitty tehdyksi ✓")) paivitaModaaliJaNakyma(); },
    tehtavaAvoimeksi(d) { if (tulos(S.palautaAvoimeksi(mina(), d.id), "Palautettu avoimeksi.")) paivitaModaaliJaNakyma(); },
    tehtavaEste(d) { esteModaali(d.id); },
    siirraTehtava(d) { siirtoModaali(d.id); },
    kuittaaEste(d) { if (tulos(S.kuittaaEste(mina(), d.id), "Este kuitattu.")) paivitaModaaliJaNakyma(); },
    ilmoitaSairaus() { sairausModaali(); },
    pyydaVaihtoa(d) { vaihtoModaali(d.vuoro); },
    peruPyynto(d) { if (tulos(S.peruPyynto(mina(), d.id), "Pyyntö peruttu.")) render(); },
    ratkaiseVaihto(d) { ratkaiseModaali(d.id); },
    paatos(d) {
      const f = $("#ratkaisulomake"); if (!f) return;
      const hyv = d.arvo === "hyvaksy";
      const r = S.ratkaiseVaihto(mina(), f.dataset.id, hyv, f.perustelu.value, hyv ? f.sijainenId.value : null);
      if (!r.ok) { lomakeViesti(f, [r.virhe]); return; }
      toast(hyv ? "Vaihtopyyntö hyväksytty." : "Vaihtopyyntö hylätty.");
      suljeModaali(); render();
    },
    kuittaaSairaus(d) { if (tulos(S.kuittaaSairaus(mina(), d.id), "Sairauspoissaolo kuitattu.")) render(); },
    uusiKayttaja() { kayttajaModaali(); },
    vaihdaAktiivisuus(d) { const r = S.vaihdaAktiivisuus(mina(), d.id); if (tulos(r, r.ok ? (r.kayttaja.aktiivinen ? "Käyttäjä palautettu käyttöön." : "Käyttäjä poistettu käytöstä.") : "")) render(); },
    uusiKohde() { kohdeModaali(); },
  };

  /* =================== Lomakkeet =================== */
  const LOMAKKEET = {
    kirjaudu(f) {
      const r = S.kirjaudu(f.tunnus.value, f.salasana.value);
      const v = $("#kirjaus-virhe");
      if (!r.ok) { v.textContent = r.virhe; v.hidden = false; f.salasana.value = ""; f.salasana.focus(); return; }
      ui.viikko = ui.vuoronakyma = ui.suodatin = null;
      if (location.hash !== "#/yleiskatsaus") location.hash = "#/yleiskatsaus"; else render();
      render();
      const s = $("#sisalto"); if (s) s.focus();
    },
    vuoro(f) {
      const syote = {
        id: f.id ? f.id.value : null, tyontekijaId: f.tyontekijaId.value, kohdeId: f.kohdeId.value, pvm: f.pvm.value, alku: f.alku.value, loppu: f.loppu.value,
        alueIdt: [...f.querySelectorAll('input[name="alue"]:checked')].map((x) => x.value), huomio: f.huomio.value,
      };
      const r = S.tallennaVuoro(mina(), syote, f.dataset.vahvistettu === "1");
      if (r.vahvistettava) {
        lomakeViesti(f, [], r.varoitukset);
        f.dataset.vahvistettu = "1";
        const n = $('[data-testid="tallenna-vuoro"]'); n.textContent = "Tallenna silti"; n.classList.add("vv-nappi-varoitus"); n.classList.remove("vv-nappi-paa");
        return;
      }
      if (!r.ok) { lomakeViesti(f, r.virheet || [r.virhe], r.varoitukset); f.dataset.vahvistettu = ""; return; }
      suljeModaali(); render(); toast(syote.id ? "Vuoro päivitetty." : "Vuoro lisätty.");
    },
    tehtava(f) {
      const r = S.tallennaTehtava(mina(), { id: f.id ? f.id.value : null, otsikko: f.otsikko.value, kohdeId: f.kohdeId.value, alueId: f.alueId.value, pvm: f.pvm.value, vuoroId: f.vuoroId.value, kuvaus: f.kuvaus.value, kiireellinen: f.kiireellinen.checked });
      if (!r.ok) { lomakeViesti(f, [r.virhe]); return; }
      suljeModaali(); render(); toast("Tehtävä tallennettu.");
    },
    kommentti(f) {
      const r = S.kommentoi(mina(), f.dataset.id, f.teksti.value);
      if (!tulos(r, "Kommentti lisätty.")) return;
      paivitaModaaliJaNakyma();
      const uusi = document.querySelector('[data-testid="tehtava"][data-id="' + f.dataset.id + '"] details');
      if (uusi) uusi.open = true;
    },
    este(f) {
      const r = S.merkitseEstetyksi(mina(), f.dataset.id, f.syy.value);
      if (!r.ok) { lomakeViesti(f, [r.virhe]); return; }
      suljeModaali(); paivitaModaaliJaNakyma(); toast("Ilmoitus lähetetty työnjohdolle.");
    },
    sairaus(f) {
      const r = S.ilmoitaSairaus(mina(), f.alku.value, f.loppu.value, f.viesti.value);
      if (!r.ok) { lomakeViesti(f, [r.virhe]); return; }
      suljeModaali(); render(); toast("Sairauspoissaolo ilmoitettu. " + r.vapautetut.length + " vuoroa vapautui sijaiselle.");
    },
    vaihto(f) {
      const r = S.pyydaVaihtoa(mina(), f.vuoroId.value, f.syy.value, f.ehdotettuId.value);
      if (!r.ok) { lomakeViesti(f, [r.virhe]); return; }
      suljeModaali(); render(); toast("Vaihtopyyntö lähetetty työnjohdolle.");
    },
    ratkaisu() { /* napit hoitavat (paatos) */ },
    siirto(f) {
      const r = S.siirraTehtava(mina(), f.dataset.id, f.pvm.value, f.vuoroId.value);
      if (!r.ok) { lomakeViesti(f, [r.virhe]); return; }
      suljeModaali(); render(); toast("Tehtävä siirretty.");
    },
    kayttaja(f) {
      const r = S.luoKayttaja(mina(), { nimi: f.nimi.value, tunnus: f.tunnus.value, salasana: f.salasana.value, rooli: f.rooli.value, maksimiTunnit: f.maksimiTunnit.value });
      if (!r.ok) { lomakeViesti(f, [r.virhe]); return; }
      suljeModaali(); render(); toast("Käyttäjä " + r.kayttaja.nimi + " luotu. Tunnus: " + r.kayttaja.tunnus);
    },
    kohde(f) {
      const r = S.luoKohde(mina(), { nimi: f.nimi.value, tyyppi: f.tyyppi.value, vari: f.vari.value, osoite: f.osoite.value, alueet: f.alueet.value, kayntipaivat: [...f.querySelectorAll('input[name="paiva"]:checked')].map((x) => x.value), alku: f.alku.value, loppu: f.loppu.value, ohje: f.ohje.value });
      if (!r.ok) { lomakeViesti(f, [r.virhe]); return; }
      suljeModaali(); render(); toast("Kohde lisätty.");
    },
  };

  /* =================== Muutostapahtumat (select / input) =================== */
  const MUUTOKSET = {
    suodatin(el) { ui.suodatin[el.name] = el.value; render(); },
    rooli(el) { if (tulos(S.vaihdaRooli(mina(), el.dataset.id, el.value), "Rooli vaihdettu.")) render(); else render(); },
    vuoroKohde(el) {
      const kk = kohde(el.value), f = el.form;
      $("#alueryhma").innerHTML = "<legend>Siivottavat alueet</legend>" + alueValinnat(kk, kk.alueet.map((a) => a.id));
      if (!f.id) { f.alku.value = kk.oletusAika[0]; f.loppu.value = kk.oletusAika[1]; }
      f.dataset.vahvistettu = "";
    },
    tehtavaKohde(el) {
      const kk = kohde(el.value), f = el.form;
      $("#tehtava-alue").innerHTML = alueOptiot(kk, null);
      $("#tehtava-vuoro").innerHTML = vuoroOptiot(kk.id, f.pvm.value, null);
    },
    tehtavaPvm(el) { $("#tehtava-vuoro").innerHTML = vuoroOptiot(el.form.kohdeId.value, el.value, null); },
    siirtoPvm(el) { $("#siirto-vuoro").innerHTML = vuoroOptiot(el.dataset.kohde, el.value, null); },
    vaihtoVuoro(el) { $("#vaihto-ehdokas").innerHTML = ehdokasOptiot(el.value); },
    pikasyy(el) { const ta = el.form.syy; if (!ta.value.trim() || ta.dataset.pika === "1") { ta.value = el.value + ". "; ta.dataset.pika = "1"; } ta.focus(); },
  };

  /* =================== Tapahtumakuuntelijat =================== */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-toiminto]");
    if (el && !el.disabled) {
      const f = TOIMINNOT[el.dataset.toiminto];
      if (f) { e.preventDefault(); f(Object.assign({}, el.dataset), el); }
      return;
    }
    if (e.target.id === "modaali") suljeModaali(); // klikkaus taustaan
  });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-lomake]");
    if (!f) return;
    e.preventDefault();
    if (LOMAKKEET[f.dataset.lomake]) LOMAKKEET[f.dataset.lomake](f);
  });
  document.addEventListener("change", (e) => {
    const el = e.target.closest("[data-muutos]");
    if (el && MUUTOKSET[el.dataset.muutos]) MUUTOKSET[el.dataset.muutos](el);
  });
  document.addEventListener("input", (e) => { if (e.target.name === "syy") e.target.dataset.pika = ""; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modaali").hidden) suljeModaali(); });
  window.addEventListener("hashchange", () => { suljeModaali(); render(); });

  // Käynnistys
  S.lataa();
  render();
  VV.ui = { render, siirry }; // testejä ja konsolikokeiluja varten
  document.documentElement.setAttribute("data-valmis", "1");
})();
