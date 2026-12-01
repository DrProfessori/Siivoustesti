/* =====================================================================
   VUOROVAHTI – TILA JA TOIMINNOT
   Kaikki tietoa muuttavat toiminnot kulkevat tämän tiedoston kautta:
   1) oikeus tarkistetaan, 2) syöte tarkistetaan, 3) tila muuttuu,
   4) tapahtuma kirjataan lokiin, 5) tila tallennetaan selaimeen.
   Toiminnot palauttavat { ok: true, ... } tai { ok: false, virhe: "..." }.
   ===================================================================== */
(function () {
  "use strict";
  const VV = (window.VV = window.VV || {});
  const L = VV.logiikka;

  const AVAIN = "vuorovahti.tila.v1";
  const ISTUNTO = "vuorovahti.istunto.v1";

  // Selaimen tallennus voi puuttua (esim. yksityinen tila) → toimitaan muistissa.
  const muisti = {};
  const talletus = {
    lue(k) { try { return window.localStorage.getItem(k); } catch (e) { return k in muisti ? muisti[k] : null; } },
    kirjoita(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { muisti[k] = v; } },
    poista(k) { try { window.localStorage.removeItem(k); } catch (e) { delete muisti[k]; } },
  };

  function tanaan() {
    try {
      const p = new URLSearchParams(window.location.search).get("paiva");
      if (p && L.onPvm(p)) return p;
    } catch (e) { /* ei parametria */ }
    return L.pvm(new Date());
  }
  function nytAika() {
    const d = new Date();
    return tanaan() + "T" + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + ":00";
  }

  let tila = null;

  function lataa() {
    const raaka = talletus.lue(AVAIN);
    if (raaka) {
      try {
        const t = JSON.parse(raaka);
        if (t && t.versio === 1 && Array.isArray(t.vuorot)) { tila = t; return; }
      } catch (e) { /* vioittunut → luodaan uusi */ }
    }
    tila = VV.demodata.luoDemodata(tanaan());
    tallenna();
  }
  function tallenna() { talletus.kirjoita(AVAIN, JSON.stringify(tila)); }
  function uusiId(etuliite) { tila.seq += 1; return etuliite + tila.seq; }
  function kirjaa(kayttaja, teksti) {
    tila.loki.unshift({ aika: nytAika(), kayttajaId: kayttaja ? kayttaja.id : null, teksti });
    if (tila.loki.length > 300) tila.loki.length = 300;
  }
  const ok = (x) => Object.assign({ ok: true }, x || {});
  const virhe = (v) => ({ ok: false, virhe: v });
  const eiOikeutta = () => virhe("Sinulla ei ole oikeutta tähän toimintoon.");
  function kohdeNimi(id) { const k = L.hae(tila.kohteet, id); return k ? k.nimi : "?"; }
  function kayttajaNimi(id) { const k = L.hae(tila.kayttajat, id); return k ? k.nimi : "ei tekijää"; }

  /* ---------- Istunto ---------- */
  function kirjaudu(tunnus, salasana) {
    const t = L.normalisoiTunnus(tunnus);
    if (!t || !salasana) return virhe("Anna käyttäjätunnus ja salasana.");
    const k = tila.kayttajat.find((x) => L.normalisoiTunnus(x.tunnus) === t);
    if (!k || k.salasana !== salasana) return virhe("Väärä käyttäjätunnus tai salasana.");
    if (!k.aktiivinen) return virhe("Käyttäjätunnus on poistettu käytöstä. Ota yhteys työnjohtoon.");
    talletus.kirjoita(ISTUNTO, k.id);
    return ok({ kayttaja: k });
  }
  function kirjauduUlos() { talletus.poista(ISTUNTO); }
  function nykyinen() {
    const id = talletus.lue(ISTUNTO);
    const k = id ? L.hae(tila.kayttajat, id) : null;
    return k && k.aktiivinen ? k : null;
  }
  function palautaDemo(kayttaja) {
    if (kayttaja && !L.voi(kayttaja, "demo.palauta")) return eiOikeutta();
    tila = VV.demodata.luoDemodata(tanaan());
    tallenna();
    return ok();
  }

  /* ---------- Vuorot ---------- */
  function tallennaVuoro(k, syote, vahvistettu) {
    if (!L.voi(k, "vuorot.muokkaa")) return eiOikeutta();
    const v = {
      id: syote.id || null,
      tyontekijaId: syote.tyontekijaId || null,
      kohdeId: syote.kohdeId,
      pvm: syote.pvm,
      alku: syote.alku,
      loppu: syote.loppu,
      alueIdt: (syote.alueIdt || []).slice(),
      huomio: String(syote.huomio || "").trim().slice(0, 300),
    };
    const tarkistus = L.tarkistaVuoro(tila, v, tanaan());
    if (tarkistus.virheet.length) return Object.assign(virhe(tarkistus.virheet[0]), tarkistus);
    if (tarkistus.varoitukset.length && !vahvistettu) return { ok: false, vahvistettava: true, ...tarkistus };

    if (v.id) {
      const vanha = L.hae(tila.vuorot, v.id);
      if (!vanha) return virhe("Vuoroa ei löytynyt.");
      const tekijaVaihtui = vanha.tyontekijaId !== v.tyontekijaId;
      Object.assign(vanha, v);
      if (v.tyontekijaId) { vanha.vapautti = null; vanha.vapautusSyy = null; }
      // Kohteen vaihtuessa liitetyt tehtävät seuraavat vuoroa
      tila.tehtavat.filter((t) => t.vuoroId === vanha.id).forEach((t) => { t.kohdeId = vanha.kohdeId; t.pvm = vanha.pvm; });
      kirjaa(k, "Muokkasi vuoroa: " + kohdeNimi(v.kohdeId) + " " + L.fiPvm(v.pvm) + (tekijaVaihtui ? " → " + kayttajaNimi(v.tyontekijaId) : "") + ".");
      tallenna();
      return ok({ vuoro: vanha, varoitukset: tarkistus.varoitukset });
    }
    v.id = uusiId("v");
    v.vapautti = null; v.vapautusSyy = null;
    tila.vuorot.push(v);
    kirjaa(k, "Lisäsi vuoron: " + kayttajaNimi(v.tyontekijaId) + ", " + kohdeNimi(v.kohdeId) + " " + L.fiPvm(v.pvm) + " " + v.alku + "–" + v.loppu + ".");
    tallenna();
    return ok({ vuoro: v, varoitukset: tarkistus.varoitukset });
  }

  function poistaVuoro(k, id) {
    if (!L.voi(k, "vuorot.muokkaa")) return eiOikeutta();
    const v = L.hae(tila.vuorot, id);
    if (!v) return virhe("Vuoroa ei löytynyt.");
    const poistetut = tila.tehtavat.filter((t) => t.vuoroId === id).length;
    tila.tehtavat = tila.tehtavat.filter((t) => t.vuoroId !== id);
    tila.vuorot = tila.vuorot.filter((x) => x.id !== id);
    tila.pyynnot.forEach((p) => { if (p.vuoroId === id && p.tila === "odottaa") p.tila = "peruttu"; });
    kirjaa(k, "Poisti vuoron: " + kohdeNimi(v.kohdeId) + " " + L.fiPvm(v.pvm) + " (" + poistetut + " tehtävää).");
    tallenna();
    return ok({ poistetutTehtavat: poistetut });
  }

  function asetaSijainen(k, vuoroId, tyontekijaId) {
    if (!L.voi(k, "sijainen.valitse")) return eiOikeutta();
    const v = L.hae(tila.vuorot, vuoroId);
    if (!v) return virhe("Vuoroa ei löytynyt.");
    const ehdokas = L.sijaisehdokkaat(tila, v).find((e) => e.kayttaja.id === tyontekijaId);
    if (!ehdokas) return virhe("Valitse työntekijä.");
    if (!ehdokas.vapaa) return virhe(ehdokas.kayttaja.nimi + " ei voi ottaa vuoroa: " + ehdokas.syyt.join(", ") + ".");
    const vapautti = v.vapautti;
    v.tyontekijaId = tyontekijaId;
    v.vapautti = null; v.vapautusSyy = null;
    kirjaa(k, "Asetti sijaiseksi " + ehdokas.kayttaja.nimi + ": " + kohdeNimi(v.kohdeId) + " " + L.fiPvm(v.pvm) + (vapautti ? " (alun perin " + kayttajaNimi(vapautti) + ")" : "") + ".");
    tallenna();
    return ok({ vuoro: v });
  }

  /* ---------- Tehtävät ---------- */
  function tallennaTehtava(k, s) {
    if (!L.voi(k, "tehtavat.muokkaa")) return eiOikeutta();
    const otsikko = String(s.otsikko || "").trim();
    if (otsikko.length < 3) return virhe("Anna tehtävälle otsikko (vähintään 3 merkkiä).");
    const kohde = L.hae(tila.kohteet, s.kohdeId);
    if (!kohde) return virhe("Valitse kohde.");
    if (s.alueId && !kohde.alueet.some((a) => a.id === s.alueId)) return virhe("Alue ei kuulu valittuun kohteeseen.");
    if (!L.onPvm(s.pvm)) return virhe("Anna päivämäärä.");
    let vuoroId = s.vuoroId || null;
    if (vuoroId) {
      const v = L.hae(tila.vuorot, vuoroId);
      if (!v || v.kohdeId !== s.kohdeId || v.pvm !== s.pvm) return virhe("Valittu vuoro ei ole samassa kohteessa samana päivänä.");
    }
    const tiedot = {
      otsikko: otsikko.slice(0, 120), kuvaus: String(s.kuvaus || "").trim().slice(0, 600),
      kohdeId: s.kohdeId, alueId: s.alueId || null, pvm: s.pvm, vuoroId,
      tekijaId: vuoroId ? null : s.tekijaId || null, kiireellinen: !!s.kiireellinen,
    };
    if (s.id) {
      const t = L.hae(tila.tehtavat, s.id);
      if (!t) return virhe("Tehtävää ei löytynyt.");
      Object.assign(t, tiedot);
      kirjaa(k, "Muokkasi tehtävää \"" + t.otsikko + "\".");
      tallenna();
      return ok({ tehtava: t });
    }
    const t = Object.assign({ id: uusiId("t"), tila: "avoin", luoja: k.id, kommentit: [] }, tiedot);
    tila.tehtavat.push(t);
    kirjaa(k, "Lisäsi tehtävän \"" + t.otsikko + "\" (" + kohdeNimi(t.kohdeId) + " " + L.fiPvm(t.pvm) + ").");
    tallenna();
    return ok({ tehtava: t });
  }

  function poistaTehtava(k, id) {
    if (!L.voi(k, "tehtavat.muokkaa")) return eiOikeutta();
    const t = L.hae(tila.tehtavat, id);
    if (!t) return virhe("Tehtävää ei löytynyt.");
    tila.tehtavat = tila.tehtavat.filter((x) => x.id !== id);
    kirjaa(k, "Poisti tehtävän \"" + t.otsikko + "\".");
    tallenna();
    return ok();
  }

  function voiKuitata(k, t) {
    if (L.voi(k, "tehtavat.muokkaa")) return true;
    return L.voi(k, "tehtavat.kuittaa-oma") && L.tehtavanTekija(tila, t) === k.id;
  }

  function merkitseTehdyksi(k, id) {
    const t = L.hae(tila.tehtavat, id);
    if (!t) return virhe("Tehtävää ei löytynyt.");
    if (!voiKuitata(k, t)) return virhe("Voit kuitata vain omia tehtäviäsi.");
    t.tila = "tehty";
    kirjaa(k, "Merkitsi tehdyksi: \"" + t.otsikko + "\".");
    tallenna();
    return ok({ tehtava: t });
  }

  function palautaAvoimeksi(k, id) {
    const t = L.hae(tila.tehtavat, id);
    if (!t) return virhe("Tehtävää ei löytynyt.");
    if (!voiKuitata(k, t)) return virhe("Voit muuttaa vain omia tehtäviäsi.");
    t.tila = "avoin";
    kirjaa(k, "Palautti avoimeksi: \"" + t.otsikko + "\".");
    tallenna();
    return ok({ tehtava: t });
  }

  // POIKKEUS: tehtävää ei voitu tehdä → pakollinen syy, kommentti allekirjoituksella
  function merkitseEstetyksi(k, id, syy) {
    const t = L.hae(tila.tehtavat, id);
    if (!t) return virhe("Tehtävää ei löytynyt.");
    if (!voiKuitata(k, t)) return virhe("Voit ilmoittaa esteen vain omiin tehtäviisi.");
    const teksti = String(syy || "").trim();
    if (teksti.length < 5) return virhe("Kerro syy, miksi tehtävää ei voitu tehdä (vähintään 5 merkkiä).");
    t.tila = "estetty";
    t.kommentit.push({ id: uusiId("c"), tekijaId: k.id, teksti: teksti.slice(0, 500), tyyppi: "este", aika: nytAika() });
    kirjaa(k, "Ilmoitti, ettei tehtävää voitu tehdä: \"" + t.otsikko + "\" (" + kohdeNimi(t.kohdeId) + ").");
    tallenna();
    return ok({ tehtava: t });
  }

  function kommentoi(k, id, teksti) {
    if (!L.voi(k, "tehtavat.kommentoi")) return eiOikeutta();
    const t = L.hae(tila.tehtavat, id);
    if (!t) return virhe("Tehtävää ei löytynyt.");
    const s = String(teksti || "").trim();
    if (!s) return virhe("Kommentti on tyhjä.");
    t.kommentit.push({ id: uusiId("c"), tekijaId: k.id, teksti: s.slice(0, 500), tyyppi: "kommentti", aika: nytAika() });
    kirjaa(k, "Kommentoi tehtävää \"" + t.otsikko + "\".");
    tallenna();
    return ok({ tehtava: t });
  }

  // Työnjohto siirtää estetyn tehtävän uudelle päivälle / vuoroon
  function siirraTehtava(k, id, uusiPvm, vuoroId) {
    if (!L.voi(k, "tehtavat.siirra")) return eiOikeutta();
    const t = L.hae(tila.tehtavat, id);
    if (!t) return virhe("Tehtävää ei löytynyt.");
    if (!L.onPvm(uusiPvm)) return virhe("Valitse uusi päivä.");
    if (uusiPvm < tanaan()) return virhe("Uusi päivä ei voi olla menneisyydessä.");
    if (vuoroId) {
      const v = L.hae(tila.vuorot, vuoroId);
      if (!v || v.pvm !== uusiPvm || v.kohdeId !== t.kohdeId) return virhe("Vuoro ei ole samassa kohteessa valittuna päivänä.");
    }
    const vanhaPvm = t.pvm;
    t.pvm = uusiPvm; t.vuoroId = vuoroId || null; t.tekijaId = null; t.tila = "avoin";
    t.kommentit.push({ id: uusiId("c"), tekijaId: k.id, teksti: "Siirretty päivältä " + L.fiPvm(vanhaPvm) + " päivälle " + L.fiPvm(uusiPvm) + (vuoroId ? " (" + kayttajaNimi(L.hae(tila.vuorot, vuoroId).tyontekijaId) + ")" : " – ei vielä tekijää") + ".", tyyppi: "jarjestelma", aika: nytAika() });
    kirjaa(k, "Siirsi tehtävän \"" + t.otsikko + "\" päivälle " + L.fiPvm(uusiPvm) + ".");
    tallenna();
    return ok({ tehtava: t });
  }

  function kuittaaEste(k, id) {
    if (!L.voi(k, "tehtavat.siirra")) return eiOikeutta();
    const t = L.hae(tila.tehtavat, id);
    if (!t || t.tila !== "estetty") return virhe("Tehtävä ei ole estetty.");
    t.tila = "kuitattu";
    t.kommentit.push({ id: uusiId("c"), tekijaId: k.id, teksti: "Este kuitattu – tehtävää ei tehdä uudelleen.", tyyppi: "jarjestelma", aika: nytAika() });
    kirjaa(k, "Kuittasi esteen: \"" + t.otsikko + "\".");
    tallenna();
    return ok({ tehtava: t });
  }

  /* ---------- Pyynnöt: sairauspoissaolo ja vuoronvaihto ---------- */
  // POIKKEUS: sairauspoissaolo vapauttaa vuorot heti → näkyvät työnjohdolle avoimina
  function ilmoitaSairaus(k, alku, loppu, viesti) {
    if (!L.voi(k, "pyynnot.tee")) return eiOikeutta();
    if (!L.onPvm(alku) || !L.onPvm(loppu)) return virhe("Anna poissaolon alku- ja loppupäivä.");
    if (loppu < alku) return virhe("Loppupäivä ei voi olla ennen alkupäivää.");
    if (alku < L.lisaaPaivia(tanaan(), -1)) return virhe("Sairauspoissaolon voi ilmoittaa aikaisintaan eiliselle.");
    if (L.lisaaPaivia(alku, 13) < loppu) return virhe("Yhdellä ilmoituksella enintään 14 päivää. Pidemmästä poissaolosta sovitaan työnjohdon kanssa.");
    const paallekkainen = tila.pyynnot.find((p) => p.tyyppi === "sairaus" && p.tyontekijaId === k.id && p.tila !== "peruttu" && p.alku <= loppu && alku <= p.loppu);
    if (paallekkainen) return virhe("Sinulla on jo sairauspoissaolo ajalle " + L.fiPvm(paallekkainen.alku) + "–" + L.fiPvm(paallekkainen.loppu) + ".");
    const vapautetut = tila.vuorot.filter((v) => v.tyontekijaId === k.id && v.pvm >= alku && v.pvm <= loppu);
    vapautetut.forEach((v) => { v.tyontekijaId = null; v.vapautti = k.id; v.vapautusSyy = "sairaus"; });
    // Odottavat vaihtopyynnöt samoihin vuoroihin eivät ole enää tarpeen
    tila.pyynnot.forEach((p) => { if (p.tyyppi === "vaihto" && p.tila === "odottaa" && vapautetut.some((v) => v.id === p.vuoroId)) p.tila = "peruttu"; });
    const p = { id: uusiId("p"), tyyppi: "sairaus", tyontekijaId: k.id, vuoroId: null, ehdotettuId: null, syy: String(viesti || "").trim().slice(0, 300), alku, loppu, tila: "uusi", luotu: nytAika(), ratkaisija: null, ratkaistu: null, perustelu: "", vapautetut: vapautetut.map((v) => v.id) };
    tila.pyynnot.unshift(p);
    kirjaa(k, "Ilmoitti sairauspoissaolon " + L.fiPvm(alku) + "–" + L.fiPvm(loppu) + " – " + vapautetut.length + " vuoroa vapautui sijaiselle.");
    tallenna();
    return ok({ pyynto: p, vapautetut });
  }

  function kuittaaSairaus(k, id) {
    if (!L.voi(k, "sairaus.kuittaa")) return eiOikeutta();
    const p = L.hae(tila.pyynnot, id);
    if (!p || p.tyyppi !== "sairaus") return virhe("Ilmoitusta ei löytynyt.");
    p.tila = "kuitattu"; p.ratkaisija = k.id; p.ratkaistu = nytAika();
    kirjaa(k, "Kuittasi sairauspoissaolon: " + kayttajaNimi(p.tyontekijaId) + ".");
    tallenna();
    return ok();
  }

  function pyydaVaihtoa(k, vuoroId, syy, ehdotettuId) {
    if (!L.voi(k, "pyynnot.tee")) return eiOikeutta();
    const v = L.hae(tila.vuorot, vuoroId);
    if (!v) return virhe("Vuoroa ei löytynyt.");
    if (v.tyontekijaId !== k.id) return virhe("Voit pyytää vaihtoa vain omaan vuoroosi.");
    if (v.pvm < tanaan()) return virhe("Mennyttä vuoroa ei voi vaihtaa.");
    const s = String(syy || "").trim();
    if (s.length < 5) return virhe("Kerro lyhyesti syy vaihtopyynnölle (vähintään 5 merkkiä).");
    if (tila.pyynnot.some((p) => p.vuoroId === vuoroId && p.tila === "odottaa")) return virhe("Tähän vuoroon on jo odottava vaihtopyyntö.");
    if (ehdotettuId && (ehdotettuId === k.id || !L.hae(tila.kayttajat, ehdotettuId))) return virhe("Ehdotettu työkaveri ei kelpaa.");
    const p = { id: uusiId("p"), tyyppi: "vaihto", tyontekijaId: k.id, vuoroId, ehdotettuId: ehdotettuId || null, syy: s.slice(0, 300), alku: v.pvm, loppu: v.pvm, tila: "odottaa", luotu: nytAika(), ratkaisija: null, ratkaistu: null, perustelu: "" };
    tila.pyynnot.unshift(p);
    kirjaa(k, "Pyysi vuoronvaihtoa (" + kohdeNimi(v.kohdeId) + " " + L.fiPvm(v.pvm) + ").");
    tallenna();
    return ok({ pyynto: p });
  }

  function peruPyynto(k, id) {
    const p = L.hae(tila.pyynnot, id);
    if (!p || p.tyontekijaId !== k.id) return virhe("Pyyntöä ei löytynyt.");
    if (p.tyyppi !== "vaihto" || p.tila !== "odottaa") return virhe("Vain odottavan vaihtopyynnön voi perua.");
    p.tila = "peruttu";
    kirjaa(k, "Perui vaihtopyynnön.");
    tallenna();
    return ok();
  }

  // Hyväksyntä: sijainen = ehdotettu / muu valittu / null (vuoro jää avoimeksi)
  function ratkaiseVaihto(k, id, hyvaksy, perustelu, sijainenId) {
    if (!L.voi(k, "pyynnot.ratkaise")) return eiOikeutta();
    const p = L.hae(tila.pyynnot, id);
    if (!p || p.tyyppi !== "vaihto" || p.tila !== "odottaa") return virhe("Pyyntö ei ole enää odottamassa.");
    const v = L.hae(tila.vuorot, p.vuoroId);
    if (!v) return virhe("Vuoroa ei enää ole.");
    const per = String(perustelu || "").trim();
    if (!hyvaksy) {
      if (per.length < 3) return virhe("Kirjoita perustelu hylkäykselle.");
      p.tila = "hylatty"; p.ratkaisija = k.id; p.ratkaistu = nytAika(); p.perustelu = per.slice(0, 300);
      kirjaa(k, "Hylkäsi vaihtopyynnön: " + kayttajaNimi(p.tyontekijaId) + " " + L.fiPvm(v.pvm) + ".");
      tallenna();
      return ok();
    }
    const alkuperainen = v.tyontekijaId;
    if (sijainenId) {
      v.tyontekijaId = null; v.vapautti = alkuperainen;
      const ehdokas = L.sijaisehdokkaat(tila, v).find((e) => e.kayttaja.id === sijainenId);
      if (!ehdokas || !ehdokas.vapaa) {
        v.tyontekijaId = alkuperainen; v.vapautti = null;
        return virhe((ehdokas ? ehdokas.kayttaja.nimi : "Valittu henkilö") + " ei ole vapaana tähän vuoroon" + (ehdokas ? ": " + ehdokas.syyt.join(", ") : "") + ".");
      }
      v.tyontekijaId = sijainenId; v.vapautti = null; v.vapautusSyy = null;
    } else {
      v.tyontekijaId = null; v.vapautti = alkuperainen; v.vapautusSyy = "vaihto";
    }
    p.tila = "hyvaksytty"; p.ratkaisija = k.id; p.ratkaistu = nytAika(); p.perustelu = per.slice(0, 300);
    kirjaa(k, "Hyväksyi vaihtopyynnön: " + kohdeNimi(v.kohdeId) + " " + L.fiPvm(v.pvm) + " → " + (sijainenId ? kayttajaNimi(sijainenId) : "avoimeksi") + ".");
    tallenna();
    return ok({ vuoro: v });
  }

  /* ---------- Käyttäjät ja kohteet ---------- */
  function luoKayttaja(k, s) {
    if (!L.voi(k, "kayttajat.hallitse")) return eiOikeutta();
    const nimi = String(s.nimi || "").trim();
    const tunnus = L.normalisoiTunnus(s.tunnus);
    if (nimi.length < 3) return virhe("Anna koko nimi.");
    if (!/^[a-z0-9._-]{3,20}$/.test(tunnus)) return virhe("Käyttäjätunnus: 3–20 merkkiä, vain a–z, 0–9, piste, viiva tai alaviiva.");
    if (tila.kayttajat.some((x) => L.normalisoiTunnus(x.tunnus) === tunnus)) return virhe("Käyttäjätunnus \"" + tunnus + "\" on jo käytössä.");
    if (String(s.salasana || "").length < 4) return virhe("Salasanan pitää olla vähintään 4 merkkiä.");
    if (!L.ROOLIT[s.rooli]) return virhe("Valitse rooli.");
    const tunnit = Number(String(s.maksimiTunnit || "37.5").replace(",", "."));
    if (!(tunnit > 0 && tunnit <= 60)) return virhe("Viikkotuntiraja pitää olla 1–60.");
    const uusi = { id: uusiId("k"), tunnus, salasana: String(s.salasana), nimi: nimi.slice(0, 60), rooli: s.rooli, maksimiTunnit: tunnit, aktiivinen: true, puhelin: "" };
    tila.kayttajat.push(uusi);
    kirjaa(k, "Loi käyttäjän " + uusi.nimi + " (" + L.ROOLIT[uusi.rooli].nimi + ").");
    tallenna();
    return ok({ kayttaja: uusi });
  }

  function vaihdaRooli(k, id, rooli) {
    if (!L.voi(k, "kayttajat.hallitse")) return eiOikeutta();
    const u = L.hae(tila.kayttajat, id);
    if (!u || !L.ROOLIT[rooli]) return virhe("Tuntematon käyttäjä tai rooli.");
    if (u.id === k.id) return virhe("Et voi muuttaa omaa rooliasi.");
    u.rooli = rooli;
    kirjaa(k, "Vaihtoi käyttäjän " + u.nimi + " roolin: " + L.ROOLIT[rooli].nimi + ".");
    tallenna();
    return ok();
  }

  function vaihdaAktiivisuus(k, id) {
    if (!L.voi(k, "kayttajat.hallitse")) return eiOikeutta();
    const u = L.hae(tila.kayttajat, id);
    if (!u) return virhe("Tuntematon käyttäjä.");
    if (u.id === k.id) return virhe("Et voi poistaa omaa tunnustasi käytöstä.");
    u.aktiivinen = !u.aktiivinen;
    kirjaa(k, (u.aktiivinen ? "Palautti käyttöön" : "Poisti käytöstä") + " käyttäjän " + u.nimi + ".");
    tallenna();
    return ok({ kayttaja: u });
  }

  function luoKohde(k, s) {
    if (!L.voi(k, "kohteet.hallitse")) return eiOikeutta();
    const nimi = String(s.nimi || "").trim();
    if (nimi.length < 3) return virhe("Anna kohteen nimi.");
    if (tila.kohteet.some((x) => x.nimi.toLowerCase() === nimi.toLowerCase())) return virhe("Samanniminen kohde on jo olemassa.");
    const alueet = String(s.alueet || "").split(/[\n,]/).map((x) => x.trim()).filter(Boolean);
    if (!alueet.length) return virhe("Anna vähintään yksi siivottava alue (pilkulla erotettuna).");
    const paivat = (s.kayntipaivat || []).map(Number).filter((n) => n >= 0 && n <= 6);
    if (!paivat.length) return virhe("Valitse vähintään yksi käyntipäivä.");
    const a = L.minuutit(s.alku), l = L.minuutit(s.loppu);
    if (isNaN(a) || isNaN(l) || l <= a) return virhe("Tarkista oletusaika (loppu alun jälkeen).");
    const kohde = {
      id: uusiId("s"), nimi: nimi.slice(0, 60), tyyppi: String(s.tyyppi || "Muu").slice(0, 30),
      vari: /^#[0-9a-f]{6}$/i.test(s.vari) ? s.vari : "#0891b2", osoite: String(s.osoite || "").slice(0, 100),
      ohje: String(s.ohje || "").slice(0, 300), kayntipaivat: paivat.sort(), oletusAika: [s.alku, s.loppu],
      alueet: alueet.slice(0, 12).map((n) => ({ id: uusiId("a"), nimi: n.slice(0, 60) })),
    };
    tila.kohteet.push(kohde);
    kirjaa(k, "Lisäsi kohteen " + kohde.nimi + ".");
    tallenna();
    return ok({ kohde });
  }

  VV.varasto = {
    lataa, tallenna, tanaan, nykyinen, kirjaudu, kirjauduUlos, palautaDemo,
    tallennaVuoro, poistaVuoro, asetaSijainen,
    tallennaTehtava, poistaTehtava, merkitseTehdyksi, palautaAvoimeksi, merkitseEstetyksi, kommentoi, siirraTehtava, kuittaaEste, voiKuitata,
    ilmoitaSairaus, kuittaaSairaus, pyydaVaihtoa, peruPyynto, ratkaiseVaihto,
    luoKayttaja, vaihdaRooli, vaihdaAktiivisuus, luoKohde,
    get tila() { return tila; },
  };
})();
