/* =====================================================================
   VUOROVAHTI – KUVITTEELLINEN DEMODATA
   Kaikki nimet, osoitteet ja kohteet ovat keksittyjä. Ei oikeita henkilötietoja.
   Data luodaan suhteessa "tähän päivään", jotta demossa näkyy aina
   kuluva viikko. Tänään-päivän voi lukita URL-parametrilla ?paiva=VVVV-KK-PP
   (testit käyttävät tätä).
   ===================================================================== */
(function () {
  "use strict";
  const VV = (window.VV = window.VV || {});
  const L = VV.logiikka;

  const SALASANA = "testi"; // vain demoon – ks. README "Tietoturva"

  function luoDemodata(tanaan) {
    const ma = L.viikonAlku(tanaan);
    let seq = 1;
    const id = (p) => p + seq++;

    /* ---------- Käyttäjät ---------- */
    const kayttajat = [
      { id: "k1", tunnus: "pomo", salasana: SALASANA, nimi: "Sari Lindholm", rooli: "tyonjohtaja", maksimiTunnit: 40, aktiivinen: true, puhelin: "040 000 0001 (demo)" },
      { id: "k2", tunnus: "paallikko", salasana: SALASANA, nimi: "Jari Koskinen", rooli: "paallikko", maksimiTunnit: 40, aktiivinen: true, puhelin: "040 000 0002 (demo)" },
      { id: "k3", tunnus: "tyontekija", salasana: SALASANA, nimi: "Aino Virtanen", rooli: "tyontekija", maksimiTunnit: 37.5, aktiivinen: true, puhelin: "040 000 0003 (demo)" },
      { id: "k4", tunnus: "tyontekija2", salasana: SALASANA, nimi: "Mikael Nieminen", rooli: "tyontekija", maksimiTunnit: 37.5, aktiivinen: true, puhelin: "040 000 0004 (demo)" },
      { id: "k5", tunnus: "tyontekija3", salasana: SALASANA, nimi: "Laura Mäkinen", rooli: "tyontekija", maksimiTunnit: 37.5, aktiivinen: true, puhelin: "040 000 0005 (demo)" },
      { id: "k6", tunnus: "tyontekija4", salasana: SALASANA, nimi: "Ville Heikkinen", rooli: "tyontekija", maksimiTunnit: 30, aktiivinen: true, puhelin: "040 000 0006 (demo)" },
      { id: "k7", tunnus: "tyontekija5", salasana: SALASANA, nimi: "Elina Korhonen", rooli: "tyontekija", maksimiTunnit: 37.5, aktiivinen: true, puhelin: "040 000 0007 (demo)" },
    ];

    /* ---------- Kohteet ja niiden alueet ----------
       kayntipaivat: 0 = ma ... 6 = su */
    const kohteet = [
      {
        id: "s1", nimi: "Koivurinteen koulu", tyyppi: "Koulu", vari: "#2563eb",
        osoite: "Koivurinteentie 1, Demokaupunki", ohje: "Avain huoltomiehen kaapissa (demo). Hälytys pois ovipaneelista.",
        kayntipaivat: [0, 1, 2, 3, 4], oletusAika: ["15:00", "21:00"],
        alueet: [
          { id: "a1", nimi: "Luokat ja käytävät (lattiat, pinnat)" },
          { id: "a2", nimi: "WC- ja pesutilat" },
          { id: "a3", nimi: "Ruokala ja keittiö" },
          { id: "a4", nimi: "Liikuntasali ja pukuhuoneet" },
        ],
      },
      {
        id: "s2", nimi: "Satamakadun toimistotalo", tyyppi: "Toimisto", vari: "#9333ea",
        osoite: "Satamakatu 12, Demokaupunki", ohje: "Kulku pääovesta kulkukortilla (demo). Asiakastilat 2. krs.",
        kayntipaivat: [0, 1, 2, 3, 4], oletusAika: ["06:00", "10:00"],
        alueet: [
          { id: "a5", nimi: "Avotoimisto 2. krs" },
          { id: "a6", nimi: "Neuvotteluhuoneet" },
          { id: "a7", nimi: "Taukotila ja keittiö" },
          { id: "a8", nimi: "WC-tilat" },
        ],
      },
      {
        id: "s3", nimi: "Päiväkoti Pikkumetsä", tyyppi: "Päiväkoti", vari: "#16a34a",
        osoite: "Metsäpolku 3, Demokaupunki", ohje: "Kuraeteiset ensin. Lelut jätetään hyllyihin.",
        kayntipaivat: [0, 1, 2, 3, 4], oletusAika: ["17:30", "21:00"],
        alueet: [
          { id: "a9", nimi: "Ryhmähuoneet" },
          { id: "a10", nimi: "Eteiset ja kuraeteiset" },
          { id: "a11", nimi: "WC- ja vaippatilat" },
        ],
      },
      {
        id: "s4", nimi: "Terveysasema Lehtola", tyyppi: "Terveysasema", vari: "#dc2626",
        osoite: "Lehtolankuja 8, Demokaupunki", ohje: "Toimenpidehuone: desinfiointiohje seinällä. Jäteastiat eriteltävä.",
        kayntipaivat: [0, 1, 2, 3, 4, 5], oletusAika: ["19:00", "22:00"],
        alueet: [
          { id: "a12", nimi: "Vastaanottohuoneet" },
          { id: "a13", nimi: "Odotustilat" },
          { id: "a14", nimi: "Toimenpidehuone" },
        ],
      },
      {
        id: "s5", nimi: "Kauppakeskus Kide", tyyppi: "Kauppakeskus", vari: "#ea580c",
        osoite: "Kidekatu 20, Demokaupunki", ohje: "Aukeaa klo 9 – yleiset tilat valmiina ennen avausta.",
        kayntipaivat: [0, 1, 2, 3, 4, 5, 6], oletusAika: ["05:00", "09:00"],
        alueet: [
          { id: "a15", nimi: "Käytävät ja aulat" },
          { id: "a16", nimi: "Yleisö-WC:t" },
          { id: "a17", nimi: "Ruokamaailma" },
        ],
      },
    ];

    /* ---------- Vakiovuorot: kuka, missä, minä päivinä ---------- */
    const kaava = [
      { tt: "k3", kohde: "s1", paivat: [0, 1, 2, 3, 4], aika: ["15:00", "21:00"], alueet: ["a1"] },
      { tt: "k4", kohde: "s1", paivat: [0, 1, 2, 3, 4], aika: ["15:00", "21:00"], alueet: ["a2", "a3", "a4"] },
      { tt: "k4", kohde: "s5", paivat: [5], aika: ["05:00", "09:00"], alueet: ["a15", "a16", "a17"] },
      { tt: "k5", kohde: "s2", paivat: [0, 1, 2, 3, 4], aika: ["06:00", "10:00"], alueet: ["a5", "a6", "a7", "a8"] },
      { tt: "k5", kohde: "s4", paivat: [1, 3], aika: ["19:00", "22:00"], alueet: ["a12", "a13", "a14"] },
      { tt: "k6", kohde: "s3", paivat: [0, 1, 2, 3, 4], aika: ["17:30", "21:00"], alueet: ["a9", "a10", "a11"] },
      { tt: "k6", kohde: "s5", paivat: [6], aika: ["05:00", "09:00"], alueet: ["a15", "a16", "a17"] },
      { tt: "k7", kohde: "s5", paivat: [0, 1, 2, 3, 4], aika: ["05:00", "09:00"], alueet: ["a15", "a16", "a17"] },
      { tt: "k7", kohde: "s4", paivat: [0, 2, 4, 5], aika: ["19:00", "22:00"], alueet: ["a12", "a13", "a14"] },
    ];

    // Perustehtävät alueittain: luodaan jokaiseen vuoroon automaattisesti.
    const perustehtavat = {
      a1: ["Luokkien lattiat: imurointi ja nihkeäpyyhintä", "Pöytä- ja kosketuspinnat"],
      a2: ["WC-tilojen pesu ja täydennys (paperit, saippua)"],
      a3: ["Ruokalan pöydät ja lattia"],
      a4: ["Liikuntasalin lattian moppaus"],
      a5: ["Avotoimiston roskikset ja pinnat"],
      a6: ["Neuvotteluhuoneiden pöydät ja tuolit"],
      a7: ["Taukotilan tiskipöytä, mikro ja jääkaapin ovet"],
      a8: ["WC-tilojen pesu ja täydennys"],
      a9: ["Ryhmähuoneiden lattiat"],
      a10: ["Kuraeteisten lattiapesu"],
      a11: ["WC- ja vaippatilojen desinfiointi"],
      a12: ["Vastaanottohuoneiden kosketuspinnat (desinfiointi)"],
      a13: ["Odotustilan tuolit ja lattia"],
      a14: ["Toimenpidehuoneen desinfioiva siivous"],
      a15: ["Käytävien konepesu"],
      a16: ["Yleisö-WC:iden pesu ja täydennys"],
      a17: ["Ruokamaailman pöydät ja lattiat"],
    };

    const vuorot = [];
    const tehtavat = [];
    // Edellinen, kuluva ja seuraava viikko
    [-7, 0, 7].forEach((siirto) => {
      kaava.forEach((r) => {
        r.paivat.forEach((pv) => {
          const p = L.lisaaPaivia(ma, siirto + pv);
          // Tarkoituksellinen aukko: seuraavan viikon torstaina Kiden aamuvuoro puuttuu
          if (siirto === 7 && pv === 3 && r.kohde === "s5") return;
          const v = { id: id("v"), tyontekijaId: r.tt, kohdeId: r.kohde, pvm: p, alku: r.aika[0], loppu: r.aika[1], alueIdt: r.alueet.slice(), huomio: "", vapautti: null, vapautusSyy: null };
          vuorot.push(v);
          r.alueet.forEach((aId) => {
            (perustehtavat[aId] || []).forEach((otsikko) => {
              const mennyt = p < tanaan;
              tehtavat.push({ id: id("t"), vuoroId: v.id, tekijaId: null, kohdeId: r.kohde, alueId: aId, pvm: p, otsikko, kuvaus: "", kiireellinen: false, tila: mennyt ? "tehty" : "avoin", luoja: "k2", kommentit: [] });
            });
          });
        });
      });
    });

    const vuoroLoyda = (tt, kohde, p) => vuorot.find((v) => v.tyontekijaId === tt && v.kohdeId === kohde && v.pvm === p);
    const ts = (p, klo) => p + "T" + klo + ":00";

    // Lisätehtäviä (työnjohdon lisäämiä)
    const lisa = [
      { tt: "k3", kohde: "s1", alue: "a1", siirto: 2, otsikko: "Lisätyö: 2. kerroksen ikkunalaudat", kuvaus: "Opettajat pyysivät – pölyt ja tahrat ikkunalaudoilta luokat 201–206.", kiireellinen: false },
      { tt: "k4", kohde: "s1", alue: "a4", siirto: 3, otsikko: "Liikuntasalin lattian vahaus", kuvaus: "Vahaus koko salissa. Sali oltava kuiva klo 7 mennessä.", kiireellinen: true },
      { tt: "k5", kohde: "s2", alue: "a6", siirto: 4, otsikko: "Asiakastilaisuuden jälkeinen erikoissiivous", kuvaus: "Neuvotteluhuone Meri: tilaisuus to-iltana, kahvikupit ja tarjoiluastiat keittiöön.", kiireellinen: true },
      { tt: "k7", kohde: "s5", alue: "a17", siirto: 1, otsikko: "Ruokamaailman tuolien jalkojen puhdistus", kuvaus: "", kiireellinen: false },
    ];
    lisa.forEach((x) => {
      const p = L.lisaaPaivia(ma, x.siirto);
      const v = vuoroLoyda(x.tt, x.kohde, p);
      if (!v) return;
      tehtavat.push({ id: id("t"), vuoroId: v.id, tekijaId: null, kohdeId: x.kohde, alueId: x.alue, pvm: p, otsikko: x.otsikko, kuvaus: x.kuvaus, kiireellinen: x.kiireellinen, tila: p < tanaan ? "tehty" : "avoin", luoja: "k1", kommentit: [] });
    });

    // Valmis poikkeus 1: edellisen päivän tehtävä, jota ei voitu tehdä (Ville, päiväkoti)
    const eilen = L.lisaaPaivia(tanaan, -1);
    const pk = vuoroLoyda("k6", "s3", eilen) || vuorot.find((v) => v.tyontekijaId === "k6" && v.pvm < tanaan && v.kohdeId === "s3");
    if (pk) {
      const t = tehtavat.find((x) => x.vuoroId === pk.id && x.alueId === "a9");
      if (t) {
        t.tila = "estetty";
        t.kommentit.push({ id: id("c"), tekijaId: "k6", teksti: "Ryhmähuone Oravat oli lukittu, avainta ei löytynyt. Muut ryhmähuoneet tehty.", tyyppi: "este", aika: ts(pk.pvm, "20:40") });
      }
    }

    // Valmis poikkeus 2: Mikaelin vaihtopyyntö tämän viikon lauantaille
    const lauantai = L.lisaaPaivia(ma, 5);
    const lv = vuoroLoyda("k4", "s5", lauantai);
    const pyynnot = [];
    if (lv) {
      pyynnot.push({ id: id("p"), tyyppi: "vaihto", tyontekijaId: "k4", vuoroId: lv.id, ehdotettuId: "k7", syy: "Perhejuhlat lauantaiaamuna – Elina sanoi voivansa tehdä vuoron.", alku: lauantai, loppu: lauantai, tila: "odottaa", luotu: ts(L.lisaaPaivia(tanaan, -1), "12:15"), ratkaisija: null, ratkaistu: null, perustelu: "" });
    }

    // Yksi kommentti tavalliseen tehtävään
    const kt = tehtavat.find((t) => t.otsikko.startsWith("Lisätyö: 2. kerroksen"));
    if (kt) kt.kommentit.push({ id: id("c"), tekijaId: "k1", teksti: "Rehtori kiittää jo etukäteen. Luokka 204 vasta klo 17 jälkeen.", tyyppi: "kommentti", aika: ts(tanaan, "08:05") });

    const loki = [
      { aika: ts(L.lisaaPaivia(tanaan, -1), "12:15"), kayttajaId: "k4", teksti: "Pyysi vuoronvaihtoa (Kauppakeskus Kide " + L.fiPvm(lauantai) + ")." },
    ];
    if (pk) loki.push({ aika: ts(pk.pvm, "20:40"), kayttajaId: "k6", teksti: "Merkitsi tehtävän ei voitu tehdä (Päiväkoti Pikkumetsä)." });
    loki.sort((a, b) => (a.aika < b.aika ? 1 : -1));

    return { versio: 1, seq, kayttajat, kohteet, vuorot, tehtavat, pyynnot, loki };
  }

  VV.demodata = { luoDemodata, SALASANA };
})();
