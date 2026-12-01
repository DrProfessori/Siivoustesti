/* =====================================================================
   VUOROVAHTI – PUHDAS LOGIIKKA (ei DOM-viittauksia)
   Kaikki päivämäärä-, oikeus- ja tarkistuslogiikka on tässä tiedostossa,
   jotta sitä voi testata erikseen (tests/test_07_logiikka.py).
   Vertaus PLC-maailmaan: tämä on "ohjelmalohko", data.js on "parametrit"
   ja kayttoliittyma.js on "HMI".
   ===================================================================== */
(function () {
  "use strict";
  const VV = (window.VV = window.VV || {});

  /* ---------- Roolit ja oikeudet ---------- */
  const ROOLIT = {
    tyonjohtaja: { nimi: "Työnjohtaja", lyhyt: "Työnjohto", vari: "#7c3aed" },
    paallikko: { nimi: "Vuoropäällikkö", lyhyt: "Päällikkö", vari: "#0369a1" },
    tyontekija: { nimi: "Siivooja", lyhyt: "Työntekijä", vari: "#059669" },
  };

  // Oikeus → mille rooleille se kuuluu. Tämä on ainoa paikka, jossa oikeudet määritellään.
  const OIKEUDET = {
    "vuorot.nae-kaikki": ["tyonjohtaja", "paallikko", "tyontekija"],
    "vuorot.muokkaa": ["tyonjohtaja", "paallikko"],
    "tehtavat.muokkaa": ["tyonjohtaja", "paallikko"],
    "tehtavat.kommentoi": ["tyonjohtaja", "paallikko", "tyontekija"],
    "tehtavat.kuittaa-oma": ["tyontekija"],
    "poikkeukset.nae": ["tyonjohtaja", "paallikko"],
    "sijainen.valitse": ["tyonjohtaja", "paallikko"],
    "tehtavat.siirra": ["tyonjohtaja", "paallikko"],
    "pyynnot.ratkaise": ["tyonjohtaja"],
    "sairaus.kuittaa": ["tyonjohtaja"],
    "pyynnot.tee": ["tyontekija"],
    "kayttajat.hallitse": ["tyonjohtaja"],
    "kohteet.hallitse": ["tyonjohtaja"],
    "loki.nae": ["tyonjohtaja", "paallikko"],
    "demo.palauta": ["tyonjohtaja"],
  };

  function voi(kayttaja, oikeus) {
    if (!kayttaja || !OIKEUDET[oikeus]) return false;
    return OIKEUDET[oikeus].includes(kayttaja.rooli);
  }

  /* ---------- Päivämäärät (aina paikallinen aika, muoto VVVV-KK-PP) ---------- */
  const VKPAIVAT = ["ma", "ti", "ke", "to", "pe", "la", "su"];
  const VKPAIVAT_PITKA = ["maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai", "sunnuntai"];
  const VKPAIVAT_ISIN = ["maanantaisin", "tiistaisin", "keskiviikkoisin", "torstaisin", "perjantaisin", "lauantaisin", "sunnuntaisin"];

  function pvm(d) {
    const k = String(d.getMonth() + 1).padStart(2, "0");
    const p = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + k + "-" + p;
  }
  function jasenna(s) {
    const [v, k, p] = String(s).split("-").map(Number);
    return new Date(v, k - 1, p, 12, 0, 0); // klo 12 → ei kesäaikaongelmia
  }
  function onPvm(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s))) return false;
    return pvm(jasenna(s)) === s;
  }
  function lisaaPaivia(s, n) {
    const d = jasenna(s);
    d.setDate(d.getDate() + n);
    return pvm(d);
  }
  function viikonpaiva(s) {
    return (jasenna(s).getDay() + 6) % 7; // 0 = maanantai
  }
  function viikonAlku(s) {
    return lisaaPaivia(s, -viikonpaiva(s));
  }
  function viikonPaivat(maanantai) {
    return Array.from({ length: 7 }, (_, i) => lisaaPaivia(maanantai, i));
  }
  function viikkonumero(s) {
    // ISO 8601 -viikko
    const d = jasenna(s);
    const torstai = new Date(d);
    torstai.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
    const ekaTorstai = new Date(torstai.getFullYear(), 0, 4, 12);
    return 1 + Math.round(((torstai - ekaTorstai) / 86400000 - 3 + ((ekaTorstai.getDay() + 6) % 7)) / 7);
  }
  function fiPvm(s, pitka) {
    const d = jasenna(s);
    const vp = pitka ? VKPAIVAT_PITKA[viikonpaiva(s)] : VKPAIVAT[viikonpaiva(s)];
    return vp + " " + d.getDate() + "." + (d.getMonth() + 1) + ".";
  }
  function minuutit(aika) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(aika || ""));
    if (!m) return NaN;
    const h = Number(m[1]), mi = Number(m[2]);
    if (h > 23 || mi > 59) return NaN;
    return h * 60 + mi;
  }
  function kesto(vuoro) {
    return (minuutit(vuoro.loppu) - minuutit(vuoro.alku)) / 60;
  }
  function paallekkain(a, b) {
    return minuutit(a.alku) < minuutit(b.loppu) && minuutit(b.alku) < minuutit(a.loppu);
  }
  function tunnit(n) {
    const r = Math.round(n * 10) / 10;
    return String(r).replace(".", ",") + " h";
  }

  /* ---------- Hakuapurit ---------- */
  function hae(lista, id) {
    return lista.find((x) => x.id === id) || null;
  }
  function onSairaana(tila, tyontekijaId, paiva) {
    return tila.pyynnot.some(
      (p) => p.tyyppi === "sairaus" && p.tyontekijaId === tyontekijaId && p.tila !== "peruttu" &&
        p.alku <= paiva && paiva <= p.loppu
    );
  }
  function viikonTunnit(tila, tyontekijaId, maanantai, ohitaId) {
    const sunnuntai = lisaaPaivia(maanantai, 6);
    return tila.vuorot
      .filter((v) => v.tyontekijaId === tyontekijaId && v.id !== ohitaId && v.pvm >= maanantai && v.pvm <= sunnuntai)
      .reduce((s, v) => s + kesto(v), 0);
  }
  function tehtavanTekija(tila, tehtava) {
    if (tehtava.vuoroId) {
      const v = hae(tila.vuorot, tehtava.vuoroId);
      return v ? v.tyontekijaId : null;
    }
    return tehtava.tekijaId || null;
  }

  /* ---------- Vuoron tarkistus ----------
     Palauttaa { virheet: [], varoitukset: [] }.
     Virhe estää tallennuksen, varoitus vaatii vahvistuksen. */
  function tarkistaVuoro(tila, v, tanaan) {
    const virheet = [], varoitukset = [];
    const kohde = hae(tila.kohteet, v.kohdeId);
    if (!kohde) virheet.push("Valitse kohde.");
    if (!onPvm(v.pvm)) virheet.push("Päivämäärä puuttuu tai on virheellinen.");
    const a = minuutit(v.alku), l = minuutit(v.loppu);
    if (isNaN(a) || isNaN(l)) virheet.push("Anna alku- ja loppuaika muodossa hh:mm.");
    else if (l <= a) virheet.push("Vuoron loppuajan pitää olla alkuajan jälkeen (yön yli meneviä vuoroja ei tueta demossa).");
    if (kohde && kohde.alueet.length && (!v.alueIdt || v.alueIdt.length === 0))
      virheet.push("Valitse vähintään yksi siivottava alue.");

    if (v.tyontekijaId && virheet.length === 0) {
      const tt = hae(tila.kayttajat, v.tyontekijaId);
      if (!tt || !tt.aktiivinen) virheet.push("Valittu työntekijä ei ole aktiivinen.");
      const paalle = tila.vuorot.find(
        (x) => x.id !== v.id && x.tyontekijaId === v.tyontekijaId && x.pvm === v.pvm && paallekkain(x, v)
      );
      if (paalle) {
        const k2 = hae(tila.kohteet, paalle.kohdeId);
        virheet.push(
          "Päällekkäinen vuoro: " + (tt ? tt.nimi : "työntekijällä") + " on jo " + (k2 ? k2.nimi : "toisessa kohteessa") +
            " klo " + paalle.alku + "–" + paalle.loppu + "."
        );
      }
      if (onSairaana(tila, v.tyontekijaId, v.pvm))
        virheet.push((tt ? tt.nimi : "Työntekijä") + " on ilmoittanut sairauspoissaolon tälle päivälle.");
      if (tt && virheet.length === 0) {
        const yht = viikonTunnit(tila, v.tyontekijaId, viikonAlku(v.pvm), v.id) + kesto(v);
        if (yht > tt.maksimiTunnit)
          varoitukset.push(
            "Viikkotunnit ylittyvät: " + tt.nimi + " " + tunnit(yht) + " (raja " + tunnit(tt.maksimiTunnit) + ")."
          );
      }
    }
    if (kohde && onPvm(v.pvm) && !kohde.kayntipaivat.includes(viikonpaiva(v.pvm)))
      varoitukset.push(kohde.nimi + ": kohteessa ei tavallisesti siivota " + VKPAIVAT_ISIN[viikonpaiva(v.pvm)] + ".");
    if (onPvm(v.pvm) && tanaan && v.pvm < tanaan) varoitukset.push("Vuoro on menneisyydessä.");
    if (!v.tyontekijaId) varoitukset.push("Vuorolla ei ole tekijää – se näkyy poikkeuksissa avoimena vuorona.");
    return { virheet, varoitukset };
  }

  /* ---------- Sijaisehdokkaat avoimelle vuorolle ----------
     Järjestys: vapaat ensin, sitten vähiten viikkotunteja. */
  function sijaisehdokkaat(tila, vuoro) {
    const maanantai = viikonAlku(vuoro.pvm);
    return tila.kayttajat
      .filter((k) => k.rooli === "tyontekija" && k.aktiivinen)
      .map((k) => {
        const syyt = [];
        if (k.id === vuoro.vapautti) syyt.push("vapautti vuoron itse");
        if (onSairaana(tila, k.id, vuoro.pvm)) syyt.push("sairaana");
        const paalle = tila.vuorot.find(
          (x) => x.id !== vuoro.id && x.tyontekijaId === k.id && x.pvm === vuoro.pvm && paallekkain(x, vuoro)
        );
        if (paalle) syyt.push("päällekkäinen vuoro " + paalle.alku + "–" + paalle.loppu);
        const viikko = viikonTunnit(tila, k.id, maanantai, vuoro.id);
        const yli = viikko + kesto(vuoro) > k.maksimiTunnit;
        return { kayttaja: k, vapaa: syyt.length === 0, syyt, viikkotunnit: viikko, ylittyy: yli };
      })
      .sort((a, b) => (b.vapaa - a.vapaa) || (a.ylittyy - b.ylittyy) || (a.viikkotunnit - b.viikkotunnit));
  }

  /* ---------- Kohteiden kattavuus viikolla ----------
     Palauttaa listan { pvm, kohde, tila: "kattamatta" | "avoin" } */
  function kattavuusaukot(tila, maanantai) {
    const aukot = [];
    viikonPaivat(maanantai).forEach((p) => {
      tila.kohteet.forEach((k) => {
        if (!k.kayntipaivat.includes(viikonpaiva(p))) return;
        const vuorot = tila.vuorot.filter((v) => v.kohdeId === k.id && v.pvm === p);
        if (vuorot.length === 0) aukot.push({ pvm: p, kohde: k, tila: "kattamatta" });
        else if (vuorot.some((v) => !v.tyontekijaId)) aukot.push({ pvm: p, kohde: k, tila: "avoin" });
      });
    });
    return aukot;
  }

  /* ---------- Muut ---------- */
  function normalisoiTunnus(s) {
    return String(s || "").trim().toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/å/g, "a");
  }
  function nimikirjaimet(nimi) {
    return String(nimi || "?").split(/\s+/).map((o) => o[0] || "").join("").slice(0, 2).toUpperCase();
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  VV.logiikka = {
    ROOLIT, OIKEUDET, VKPAIVAT, VKPAIVAT_PITKA,
    voi, pvm, jasenna, onPvm, lisaaPaivia, viikonpaiva, viikonAlku, viikonPaivat, viikkonumero, fiPvm,
    minuutit, kesto, paallekkain, tunnit, hae, onSairaana, viikonTunnit, tehtavanTekija,
    tarkistaVuoro, sijaisehdokkaat, kattavuusaukot, normalisoiTunnus, nimikirjaimet, esc,
  };
})();
