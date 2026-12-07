/* Protokoll – Haltestellenansage Milo Reisen
 * Merkt sich je Fahrt, wann welche Ansage lief und ob sie bis zum Ende abgespielt wurde, und schickt das an
 * milo-reisen.de (WordPress-Plugin „Milo Haltestellenansage – Protokoll“, Quelltext in wordpress/).
 * Ohne Internet bleibt alles auf dem Tablet in einer Warteschlange und geht raus, sobald wieder Netz da ist.
 * Die Fahrt selbst hängt nie vom Protokoll ab – Fehler hier werden geschluckt.
 * Der rechnende Teil (Fahrt anlegen, Ansagen eintragen, Ergebnis bestimmen) ist in Node testbar.
 */
(function (global) {
  'use strict';
  const ZIEL = 'https://milo-reisen.de/wp-json/milo-hsa/v1/fahrt';
  const SCHLUESSEL = 'hsa-Rlb4b9bHn0KBiwbEG24-L0gQ';   // nur zum Senden; steht auch im Plugin
  const iso = ms => new Date(ms).toISOString();
  const neueId = () => (global.crypto && crypto.randomUUID ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2, 12));

  /* ---------- rechnender Teil ---------- */
  function neueFahrt(strecke, geraet, jetzt) {
    const h = strecke.halte || [];
    const ziel = strecke.ziel || (h.length ? h[h.length - 1].name : '');
    return {
      id: neueId(), geraet_id: geraet.id, geraet_name: geraet.name,
      fahrplan: strecke.id || '', linie: strecke.linie || '',
      titel: ((strecke.linie ? strecke.linie + ' ' : '') + (strecke.variante ? strecke.variante + ' ' : '') + 'nach ' + ziel).trim(),
      start_halt: h.length ? h[0].name : '', ziel,
      beginn: iso(jetzt), ende: null, status: 'laeuft',
      angesagt: 0, gesamt: Math.max(0, h.length - 1), ansagen: []
    };
  }
  /* art: begruessung | halt | endhalt | wiederholung – liefert die Nummer der Ansage */
  function neueAnsage(f, art, name, jetzt) {
    f.ansagen.push({ art, name, von: iso(jetzt), bis: null, komplett: null, computer: false });
    zaehle(f);
    return f.ansagen.length - 1;
  }
  function ansageEnde(f, nr, komplett, computer, jetzt) {
    const a = f.ansagen[nr];
    if (!a || a.bis) return;
    a.bis = iso(jetzt); a.komplett = !!komplett; a.computer = !!computer;
  }
  function zaehle(f) {
    f.angesagt = new Set(f.ansagen.filter(a => a.art === 'halt' || a.art === 'endhalt').map(a => a.name)).size;
  }
  function ergebnis(f) {
    if (!f.ende) return 'laeuft';
    if (f.ansagen.some(a => a.art === 'endhalt' && a.komplett)) return 'komplett';
    return f.unterbrochen ? 'unterbrochen' : 'abgebrochen';
  }
  /* unterbrochen: App wurde mitten in der Fahrt geschlossen – Ende ist dann der letzte bekannte Zeitpunkt */
  function fahrtEnde(f, jetzt, unterbrochen) {
    for (const a of f.ansagen) if (!a.bis) { a.bis = unterbrochen ? (a.von) : iso(jetzt); a.komplett = false; }
    if (unterbrochen) {
      const zeiten = [f.beginn].concat(f.ansagen.map(a => a.bis || a.von)).sort();
      f.ende = zeiten[zeiten.length - 1];
      f.unterbrochen = true;
    } else f.ende = iso(jetzt);
    f.status = ergebnis(f);
    return f;
  }

  const api = { neueFahrt, neueAnsage, ansageEnde, fahrtEnde, ergebnis };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------- im Browser: speichern und senden ---------- */
  const lies = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* voll oder gesperrt */ } };

  function geraet() {
    let g = lies('hsa.geraet', null);
    if (!g || !g.id) { const id = neueId().replace(/-/g, '').slice(0, 10); g = { id, name: 'Tablet ' + id.slice(0, 4).toUpperCase() }; schreib('hsa.geraet', g); }
    return g;
  }
  function setzeName(name) {
    const g = geraet(); g.name = String(name || '').trim().slice(0, 60) || 'Tablet ' + g.id.slice(0, 4).toUpperCase();
    schreib('hsa.geraet', g);
  }

  let aktuell = null;
  function merke() { schreib('hsa.protokoll.aktuell', aktuell); if (aktuell) inAusgang(aktuell); }

  /* Ausgang: neuester Stand je Fahrt, bis der Server ihn angenommen hat */
  function inAusgang(f) {
    const aus = lies('hsa.protokoll.ausgang', {});
    aus[f.id] = { f: JSON.parse(JSON.stringify(f)), v: Date.now() + Math.random() };
    const ids = Object.keys(aus);
    if (ids.length > 300) ids.sort((a, b) => aus[a].v - aus[b].v).slice(0, ids.length - 300).forEach(i => delete aus[i]);
    schreib('hsa.protokoll.ausgang', aus);
    bald();
  }
  let sendet = false, zeitgeber = null;
  function bald() { clearTimeout(zeitgeber); zeitgeber = setTimeout(sende, 1500); }
  async function sende() {
    if (sendet || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
    sendet = true;
    try {
      const aus = lies('hsa.protokoll.ausgang', {});
      for (const id of Object.keys(aus)) {
        const { f, v } = aus[id];
        const res = await fetch(ZIEL, {
          method: 'POST', cache: 'no-store',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },   // „einfache“ Anfrage: kein Vorab-Abruf nötig
          body: JSON.stringify(Object.assign({ schluessel: SCHLUESSEL }, f))
        });
        if (!res.ok && res.status !== 400) break;                      // Server gerade nicht erreichbar: später
        const jetzt = lies('hsa.protokoll.ausgang', {});
        if (jetzt[id] && jetzt[id].v === v) { delete jetzt[id]; schreib('hsa.protokoll.ausgang', jetzt); }
      }
    } catch (e) { /* offline – später nochmal */ }
    sendet = false;
  }
  setInterval(sende, 60 * 1000);
  global.addEventListener('online', bald);

  const P = {
    geraet, setzeName,
    fahrtBeginn(strecke) {
      try { if (aktuell) P.fahrtEnde(); aktuell = neueFahrt(strecke, geraet(), Date.now()); merke(); } catch (e) { console.warn(e); }
    },
    ansage(art, name) {
      try { if (!aktuell) return -1; const nr = neueAnsage(aktuell, art, name, Date.now()); merke(); return nr; } catch (e) { return -1; }
    },
    ansageEnde(nr, komplett, computer) {
      try { if (!aktuell || nr < 0) return; ansageEnde(aktuell, nr, komplett, computer, Date.now()); merke(); } catch (e) { /* egal */ }
    },
    fahrtEnde() {
      try { if (!aktuell) return; fahrtEnde(aktuell, Date.now(), false); const f = aktuell; aktuell = null; schreib('hsa.protokoll.aktuell', null); inAusgang(f); } catch (e) { /* egal */ }
    },
    sende
  };
  // War die App mitten in einer Fahrt zu (Tablet aus, Absturz)? Dann diese Fahrt als „unterbrochen“ abschließen.
  try {
    const offen = lies('hsa.protokoll.aktuell', null);
    if (offen && offen.id) { fahrtEnde(offen, Date.now(), true); schreib('hsa.protokoll.aktuell', null); inAusgang(offen); }
  } catch (e) { /* egal */ }
  bald();
  global.HSAProtokoll = Object.assign(api, P);
})(typeof window !== 'undefined' ? window : globalThis);
