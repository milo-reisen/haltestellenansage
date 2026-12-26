/* Gerätespeicher der App: damit sie auch ohne Netz startet und alle Ansagen abspielt.
 * Die Zeile mit CACHE und DATEIEN schreibt werkzeug/fertig.py – nicht von Hand ändern. */
const CACHE = "hsa-2.16.1-c95e94a4be", DATEIEN = ["app.css?v=84b744fc8b", "fahrt.js?v=e51032ba34", "protokoll.js?v=7ac2bf2755", "app.js?v=630731e994", "verwaltung.js?v=898efee13a", "manifest.webmanifest", "zugang.json", "strecken/index.json", "strecken/rb31-nach-duisburg-hbf.json", "strecken/rb31-nach-moers.json", "strecken/rb31-nach-xanten-ab-duisburg.json", "strecken/rb31-nach-xanten-ab-moers.json", "strecken/rb36-nach-duisburg-ruhrort.json", "strecken/rb36-nach-oberhausen-hbf.json", "strecken/re10-express-duesseldorf-nach-kleve.json", "strecken/re10-express-kleve-nach-duesseldorf.json", "strecken/re10-express-kleve-nach-krefeld.json", "strecken/re10-express-krefeld-nach-kleve.json", "strecken/re10-lokal-nach-kleve.json", "strecken/re10-lokal-nach-krefeld-hbf.json", "strecken/re10-nach-duesseldorf-hbf.json", "strecken/re10-nach-krefeld-hbf.json", "strecken/re3-nach-herne-wanne-eickel-hbf.json", "strecken/re3-nach-oberhausen-hbf.json", "strecken/re42-nach-muenster-hbf.json", "strecken/re42-nach-wanne-eickel-hbf.json", "strecken/re44-nach-bottrop-ab-duisburg.json", "strecken/re44-nach-bottrop-ab-oberhausen.json", "strecken/re44-nach-duisburg-hbf.json", "strecken/re44-nach-oberhausen-hbf.json", "strecken/re47x-nach-duesseldorf-hbf.json", "strecken/re47x-nach-solingen-hbf.json", "strecken/s11-nach-duesseldorf-hbf.json", "strecken/s11-nach-koeln-worringen.json", "strecken/s11-nach-neuss-hbf.json", "fonts/barlow-latin-500-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "fonts/barlow-semi-condensed-latin-500-normal.woff2", "fonts/barlow-semi-condensed-latin-600-normal.woff2", "fonts/barlow-semi-condensed-latin-700-normal.woff2", "bilder/haltestelle.png", "bilder/sev.png", "logo/emblem-256.png", "logo/schriftzug-hell.png", "logo/schriftzug.png", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-192.png", "icons/maskable-512.png", "ton/rb31-begruessung-nach-duisburg-hbf.mp3", "ton/rb31-begruessung-nach-moers.mp3", "ton/rb31-begruessung-nach-xanten-ab-duisburg.mp3", "ton/rb31-begruessung-nach-xanten-ab-moers.mp3", "ton/rb31-endhalt-duisburg-hbf.mp3", "ton/rb31-endhalt-moers.mp3", "ton/rb31-endhalt-xanten.mp3", "ton/rb31-halt-alpen.mp3", "ton/rb31-halt-millingen.mp3", "ton/rb31-halt-moers.mp3", "ton/rb31-halt-rheinberg.mp3", "ton/rb31-halt-rheinhausen.mp3", "ton/rb31-halt-rumeln.mp3", "ton/rb31-halt-trompet.mp3", "ton/rb36-begruessung-nach-duisburg-ruhrort.mp3", "ton/rb36-begruessung-nach-oberhausen-hbf.mp3", "ton/rb36-endhalt-duisburg-ruhrort.mp3", "ton/rb36-endhalt-oberhausen-hbf.mp3", "ton/rb36-halt-meiderich-ost.mp3", "ton/rb36-halt-meiderich-sued.mp3", "ton/rb36-halt-obermeiderich.mp3", "ton/re10-begruessung-nach-duesseldorf-hbf.mp3", "ton/re10-begruessung-nach-krefeld-hbf.mp3", "ton/re10-endhalt-kleve.mp3", "ton/re10-endhalt-krefeld-hbf.mp3", "ton/re10-express-begruessung-duesseldorf-nach-kleve.mp3", "ton/re10-express-begruessung-kleve-nach-duesseldorf.mp3", "ton/re10-express-begruessung-kleve-nach-krefeld.mp3", "ton/re10-express-begruessung-krefeld-nach-kleve.mp3", "ton/re10-halt-aldekerk.mp3", "ton/re10-halt-bedburg-hau.mp3", "ton/re10-halt-geldern.mp3", "ton/re10-halt-goch.mp3", "ton/re10-halt-kempen.mp3", "ton/re10-halt-kevelaer.mp3", "ton/re10-halt-krefeld-hbf.mp3", "ton/re10-halt-krefeld-oppum.mp3", "ton/re10-halt-meerbusch-osterath.mp3", "ton/re10-halt-nieukerk.mp3", "ton/re10-halt-weeze.mp3", "ton/re10-lokal-begruessung-nach-kleve.mp3", "ton/re10-lokal-begruessung-nach-krefeld-hbf.mp3", "ton/re3-begruessung-nach-herne-wanne-eickel-hbf.mp3", "ton/re3-begruessung-nach-oberhausen-hbf.mp3", "ton/re3-endhalt-herne-wanne-eickel-hbf.mp3", "ton/re3-halt-gelsenkirchen-hbf.mp3", "ton/re42-begruessung-nach-muenster-hbf.mp3", "ton/re42-begruessung-nach-wanne-eickel-hbf.mp3", "ton/re42-endhalt-muenster-hbf.mp3", "ton/re42-endhalt-wanne-eickel-hbf.mp3", "ton/re42-halt-buldern.mp3", "ton/re42-halt-duelmen.mp3", "ton/re42-halt-haltern.mp3", "ton/re42-halt-marl-sinsen.mp3", "ton/re42-halt-muenster-albachten.mp3", "ton/re42-halt-nottuln-appelhuelsen.mp3", "ton/re42-halt-recklinghausen-hbf.mp3", "ton/re42-halt-recklinghausen-sued.mp3", "ton/re42-halt-senden-boesensell.mp3", "ton/re42-halt-sythen.mp3", "ton/re44-begruessung-nach-bottrop-ab-duisburg.mp3", "ton/re44-begruessung-nach-bottrop-ab-oberhausen.mp3", "ton/re44-begruessung-nach-duisburg-hbf.mp3", "ton/re44-begruessung-nach-oberhausen-hbf.mp3", "ton/re44-endhalt-bottrop-hbf.mp3", "ton/re44-halt-bottrop-vonderort.mp3", "ton/re44-halt-oberhausen-hbf.mp3", "ton/re44-halt-oberhausen-osterfeld-sued.mp3", "ton/re47x-begruessung-nach-duesseldorf-hbf.mp3", "ton/re47x-begruessung-nach-solingen-hbf.mp3", "ton/re47x-endhalt-solingen-hbf.mp3", "ton/s11-begruessung-nach-duesseldorf-hbf.mp3", "ton/s11-begruessung-nach-koeln-worringen.mp3", "ton/s11-begruessung-nach-neuss-hbf.mp3", "ton/s11-endhalt-duesseldorf-hbf.mp3", "ton/s11-endhalt-koeln-worringen.mp3", "ton/s11-endhalt-neuss-hbf.mp3", "ton/s11-halt-dormagen-chempark.mp3", "ton/s11-halt-dormagen.mp3", "ton/s11-halt-duesseldorf-bilk.mp3", "ton/s11-halt-duesseldorf-friedrichstadt.mp3", "ton/s11-halt-duesseldorf-hamm.mp3", "ton/s11-halt-duesseldorf-voelklinger-strasse.mp3", "ton/s11-halt-neuss-allerheiligen.mp3", "ton/s11-halt-neuss-am-kaiser.mp3", "ton/s11-halt-neuss-hbf.mp3", "ton/s11-halt-neuss-norf.mp3", "ton/s11-halt-neuss-rheinparkcenter.mp3", "ton/s11-halt-neuss-sued.mp3", "ton/s11-halt-nievenheim.mp3"];
const PRAEFIX = 'hsa-';
const BASIS = './';

/* Programm, Bilder und Schrift müssen alle da sein. Fahrpläne, Ansagen und zugang.json einzeln holen:
 * Löscht der Admin einen Fahrplan, fehlen dessen Dateien, bis werkzeug/fertig.py die Liste neu schreibt. */
const INHALT = d => /^(strecken|ton)\//.test(d) || d === 'zugang.json';
// cache: 'reload' – immer frisch vom Server, nicht aus dem Browser-Zwischenspeicher (sonst kämen z. B. geänderte
// Ansagen mit gleichem Dateinamen erst Minuten später an)
const frisch = d => new Request(d, { cache: 'reload' });
const vorrat = async c => {
  await c.addAll([BASIS].concat(DATEIEN.filter(d => !INHALT(d))).map(frisch));
  await Promise.all(DATEIEN.filter(INHALT).map(d => c.add(frisch(d)).catch(() => {})));
};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(vorrat).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.indexOf(PRAEFIX) === 0 && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Teilabruf (Range) für Audio aus dem Gerätespeicher beantworten. */
async function teilantwort(req, res) {
  const range = req.headers.get('range');
  if (!range || !res) return res;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  if (!m) return res;
  const buf = await res.arrayBuffer();
  const start = m[1] ? Number(m[1]) : 0;
  const ende = m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, ende + 1), {
    status: 206, statusText: 'Partial Content',
    headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + start + '-' + ende + '/' + buf.byteLength, 'Content-Length': String(ende - start + 1), 'Accept-Ranges': 'bytes' }
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  if (/\/version\.json$/.test(u.pathname)) return;                       // immer frisch aus dem Netz

  // Startseite, Fahrpläne und PINs: zuerst Netz (Änderungen kommen sofort an), sonst Gerätespeicher
  const inhalt = /\/(strecken\/[^/]+\.json|zugang\.json)$/.exec(u.pathname);
  if (req.mode === 'navigate' || inhalt) {
    const schluessel = req.mode === 'navigate' ? BASIS : inhalt[1];
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const kopie = res.clone(); caches.open(CACHE).then(c => c.put(schluessel, kopie)); }
      return res;
    }).catch(() => caches.open(CACHE).then(c => c.match(schluessel, { ignoreSearch: true }))));
    return;
  }

  // Alles andere (Programm, Bilder, Schrift, Ansagen): zuerst Gerätespeicher
  e.respondWith(caches.open(CACHE).then(c => {
    const ohneRange = new Request(req.url);
    return c.match(ohneRange).then(hit => hit || c.match(ohneRange, { ignoreSearch: true }).then(h2 => {
      if (h2 && !/\?v=/.test(u.search)) return h2;
      return fetch(ohneRange).then(res => { if (res.ok && res.status === 200) c.put(ohneRange, res.clone()); return res; });
    })).then(res => teilantwort(req, res));
  }).catch(() => fetch(req)));
});
