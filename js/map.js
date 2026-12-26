/* World map: markers over img/world-dots.svg, projects per place in a side panel.
   Projection constants come from scripts/build_map.py (Equal Earth, cropped). */
(() => {
  'use strict';
  const root = document.querySelector('[data-map]');
  if (!root) return;
  const P = { X0: -0.45030765691197555, Y1: 1.2175001772818985, S: 404.87972875973014, W: 1000, H: 777.8 };
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
  const project = (lon, lat) => {
    const l = lon * Math.PI / 180, t = Math.asin(M * Math.sin(lat * Math.PI / 180));
    const t2 = t * t, t6 = t2 * t2 * t2;
    const x = l * Math.cos(t) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)));
    const y = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
    return [((x - P.X0) * P.S) / P.W * 100, ((P.Y1 - y) * P.S) / P.H * 100];
  };

  /* Places with projects. Source: the company presentation (DUETT GEN. PRESENT 2).
     Brussels, Kruševac and NEOM are named on the slides; the other places follow from the client. */
  const PLACES = [
    { id: 'koeln', lon: 6.96, lat: 50.94, hq: true,
      name: { de: 'Köln', en: 'Cologne', tr: 'Köln' }, country: { de: 'Deutschland', en: 'Germany', tr: 'Almanya' },
      items: [{ t: { de: 'Sitz der Duett Bau & Konzept GmbH', en: 'Head office of Duett Bau & Konzept GmbH', tr: 'Genel merkez' },
                d: { de: 'Architektur, Engineering und Projektleitung für alle Standorte.', en: 'Architecture, engineering and project management for every site.', tr: 'Tüm projelerin mimarlık, mühendislik ve proje yönetimi buradan yürütülür.' } }] },
    { id: 'bruessel', lon: 4.42, lat: 50.88, side: 'w',
      name: { de: 'Brüssel', en: 'Brussels', tr: 'Brüksel' }, country: { de: 'Belgien', en: 'Belgium', tr: 'Belçika' },
      items: [{ t: { de: 'NATO-Hauptquartier', en: 'NATO headquarters', tr: 'NATO Karargâhı' },
                d: { de: 'Vollständige Ausschreibungsunterlagen für die temporären Gebäude T2 und T3, 2025.', en: 'Complete tender documents for temporary buildings T2 and T3, 2025.', tr: 'Geçici T2 ve T3 binalarının eksiksiz ihale dosyası, 2025.' } }] },
    { id: 'krusevac', lon: 21.33, lat: 43.58,
      name: { de: 'Kruševac', en: 'Kruševac', tr: 'Kruševac' }, country: { de: 'Serbien', en: 'Serbia', tr: 'Sırbistan' },
      items: [{ t: { de: 'Arbeitercamp, Autobahn Morava-Korridor', en: 'Workers’ camp, Morava Corridor motorway', tr: 'İşçi kampı, Morava Koridoru otoyolu' },
                d: { de: 'Planung und Beratung für das Camp der Autobahnbaustelle, für Bechtel und ENKA.', en: 'Design and consulting for the motorway site camp, for Bechtel and ENKA.', tr: 'Bechtel-ENKA için otoyol şantiye kampının projesi ve danışmanlığı.' } }] },
    { id: 'ukraine', lon: 31.2, lat: 49.2,
      name: { de: 'Ukraine', en: 'Ukraine', tr: 'Ukrayna' }, country: null,
      items: [{ t: { de: 'Arbeitercamp', en: 'Workers’ camp', tr: 'İşçi kampı' },
                d: { de: 'Schlüsselfertige Planung und Beratung für Onur.', en: 'Turnkey design and consulting for Onur.', tr: 'Onur için anahtar teslim proje ve danışmanlık.' } }] },
    { id: 'tuerkei', lon: 33.6, lat: 39.4,
      name: { de: 'Türkei', en: 'Turkey', tr: 'Türkiye' }, country: null,
      items: [
        { t: { de: 'Kernkraftwerk Akkuyu, Mersin', en: 'Akkuyu nuclear power plant, Mersin', tr: 'Akkuyu Nükleer Güç Santrali, Mersin' },
          d: { de: 'Engineering der ringförmigen Stahlbühnen im Reaktorgebäude und einer Rohrbrücke.', en: 'Engineering of the ring-shaped steel platforms in the reactor building and a pipe rack.', tr: 'Reaktör binasındaki halka çelik platformların ve bir boru köprüsünün mühendisliği.' } },
        { t: { de: 'Offshore Technology Center', en: 'Offshore Technology Center', tr: 'Offshore Teknoloji Merkezi' },
          d: { de: 'Architektur des Verwaltungscampus für Türkiye Petrolleri.', en: 'Architecture of the administrative campus for Türkiye Petrolleri.', tr: 'Türkiye Petrolleri için idari kampüsün mimari projesi.' } },
        { t: { de: 'Wohnungen nach dem Erdbeben', en: 'Homes after the earthquake', tr: 'Deprem konutları' },
          d: { de: 'Architektur und Stahlleichtbau-Engineering für das Umwelt- und Bauministerium.', en: 'Architecture and light-gauge steel engineering for the Ministry of Environment and Urbanisation.', tr: 'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı için mimari proje ve hafif çelik mühendisliği.' } },
        { t: { de: 'Holzforschungszentrum, Kastamonu', en: 'Wood research centre, Kastamonu', tr: 'Ahşap araştırma merkezi, Kastamonu' },
          d: { de: 'Aufbau der Produktionslinie für die Universität Kastamonu.', en: 'Production line set-up for Kastamonu University.', tr: 'Kastamonu Üniversitesi için üretim hattı kurulumu.' } },
        { t: { de: 'Containerstädte nach Katastrophen', en: 'Container cities after disasters', tr: 'Afet bölgelerinde konteyner kentler' },
          d: { de: 'Schlüsselfertige Planung und Beratung für AFAD.', en: 'Turnkey design and consulting for AFAD.', tr: 'AFAD için anahtar teslim proje ve danışmanlık.' } },
      ] },
    { id: 'neom', lon: 35.3, lat: 28.1,
      name: { de: 'Saudi-Arabien', en: 'Saudi Arabia', tr: 'Suudi Arabistan' }, country: null,
      items: [{ t: { de: 'NEOM, Construction Villages', en: 'NEOM, construction villages', tr: 'NEOM şantiye kampları' },
                d: { de: 'Planung und Beratung für Arbeiterdörfer mit 10.860 Betten in 213 Unterkunftsgebäuden.', en: 'Design and consulting for workers’ villages with 10,860 beds in 213 accommodation buildings.', tr: '213 yatakhane binasında toplam 10.860 yataklık işçi kampları için proje ve danışmanlık.' } }] },
  ];
  /* Further countries from the presentation's world map (no project details published). */
  const COUNTRIES = [
    [-18.6, 64.9, 'Island', 'Iceland', 'İzlanda'], [5.3, 52.2, 'Niederlande', 'Netherlands', 'Hollanda'], [2.4, 46.6, 'Frankreich', 'France', 'Fransa'],
    [24.9, 45.9, 'Rumänien', 'Romania', 'Romanya'], [25.5, 42.7, 'Bulgarien', 'Bulgaria', 'Bulgaristan'], [28.6, 47.2, 'Moldau', 'Moldova', 'Moldova'],
    [67.0, 48.0, 'Kasachstan', 'Kazakhstan', 'Kazakistan'], [121.0, 23.7, 'Taiwan', 'Taiwan', 'Tayvan'], [43.7, 33.2, 'Irak', 'Iraq', 'Irak'],
    [35.2, 31.9, 'Palästina', 'Palestine', 'Filistin'], [8.7, 9.1, 'Nigeria', 'Nigeria', 'Nijerya'], [11.6, -0.8, 'Gabun', 'Gabon', 'Gabon'],
    [42.6, 11.8, 'Dschibuti', 'Djibouti', 'Cibuti'], [46.2, 5.2, 'Somalia', 'Somalia', 'Somali'], [34.9, -6.4, 'Tansania', 'Tanzania', 'Tanzanya'],
  ];

  const lang = () => (['en', 'tr'].includes(document.documentElement.lang) ? document.documentElement.lang : 'de');
  const T = {
    de: { all: 'Alle Länder', projects: n => (n === 1 ? '1 Projekt' : `${n} Projekte`), hq: 'Unser Sitz', lp: 'Projektort', lc: 'Weiteres Einsatzland' },
    en: { all: 'All countries', projects: n => (n === 1 ? '1 project' : `${n} projects`), hq: 'Our office', lp: 'Project location', lc: 'Other country we work in' },
    tr: { all: 'Tüm ülkeler', projects: n => `${n} proje`, hq: 'Genel merkez', lp: 'Proje yeri', lc: 'Çalıştığımız diğer ülkeler' },
  };
  const body = root.parentElement;
  const all = body.querySelector('.map-all');
  const place = body.querySelector('.map-place');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  /* Routes from the Cologne office to every project location, drawn as soft arcs. */
  const NS = 'http://www.w3.org/2000/svg';
  const routes = document.createElementNS(NS, 'svg');
  routes.setAttribute('class', 'routes'); routes.setAttribute('viewBox', `0 0 ${P.W} ${P.H}`);
  routes.setAttribute('aria-hidden', 'true'); routes.setAttribute('focusable', 'false');
  const toView = (lon, lat) => { const [x, y] = project(lon, lat); return [x * P.W / 100, y * P.H / 100]; };
  const hq = PLACES.find(q => q.hq);
  const [hx, hy] = toView(hq.lon, hq.lat);
  const routeFor = {};
  PLACES.filter(q => !q.hq).forEach((q, i) => {
    const [x, y] = toView(q.lon, q.lat), dx = x - hx, dy = y - hy, len = Math.hypot(dx, dy);
    const cx = (hx + x) / 2 + dy * 0.28, cy = (hy + y) / 2 - Math.abs(dx) * 0.28 - len * 0.08;
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', `M${hx.toFixed(1)} ${hy.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`);
    path.setAttribute('pathLength', '1'); path.style.setProperty('--n', i);
    routes.append(path); routeFor[q.id] = path;
  });
  root.append(routes);
  /* Route strokes are sized in map units, so scale them to stay about 1px on screen at any map width.
     (non-scaling-stroke would do this, but it also rescales the dash used for the draw-in and leaves lines short.) */
  const fit = () => routes.style.setProperty('--k', (P.W / (root.clientWidth || P.W)).toFixed(3));
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(root);

  /* Countries far from the project cluster carry a permanent name; the close ones show it on hover. */
  const NAMED = ['Island', 'Kasachstan', 'Taiwan', 'Nigeria', 'Gabun', 'Dschibuti', 'Somalia', 'Tansania'];
  const cdots = COUNTRIES.map(([lon, lat, de, en, tr]) => {
    const [x, y] = project(lon, lat);
    const d = el('span', 'cdot' + (NAMED.includes(de) ? ' named' : '')); d.style.left = x + '%'; d.style.top = y + '%';
    d.dataset.de = de; d.dataset.en = en; d.dataset.tr = tr;
    root.append(d); return d;
  });
  const pins = PLACES.map(p => {
    const [x, y] = project(p.lon, p.lat);
    const b = el('button', 'pin' + (p.hq ? ' hq' : '') + (p.side === 'w' ? ' w' : ''));
    b.type = 'button'; b.dataset.id = p.id; b.style.left = x + '%'; b.style.top = y + '%';
    b.setAttribute('aria-pressed', 'false');
    b.append(el('span', 'dot'), el('span', 'label'));
    b.addEventListener('click', () => select(b.getAttribute('aria-pressed') === 'true' ? null : p.id, true));
    root.append(b);
    return b;
  });

  /* Phones: markers in Western Europe sit too close to tap, so the same places come as a row of buttons. */
  const chips = el('div', 'map-chips');
  const chipBtns = PLACES.map(p => {
    const c = el('button', 'chip'); c.type = 'button'; c.dataset.id = p.id;
    c.addEventListener('click', () => select(c.getAttribute('aria-pressed') === 'true' ? null : p.id, true));
    chips.append(c); return c;
  });
  const legend = el('p', 'map-legend');
  const lp = el('span', 'lg-p'), lc = el('span', 'lg-c');
  legend.append(lp, lc);
  const col = el('div', 'map-col');
  root.before(col);
  col.append(root, legend, chips);

  /* Draw the routes once the map scrolls into view. */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { root.classList.add('live'); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(root);
  } else root.classList.add('live');

  let current = null;
  function render() {
    const L = lang(), t = T[L];
    for (const b of pins) {
      const p = PLACES.find(q => q.id === b.dataset.id);
      b.querySelector('.label').textContent = p.name[L];
      b.setAttribute('aria-label', `${p.name[L]}${p.country ? ', ' + p.country[L] : ''}: ${p.hq ? t.hq : t.projects(p.items.length)}`);
      b.setAttribute('aria-pressed', String(p.id === current));
    }
    for (const d of cdots) d.dataset.name = d.dataset[L];
    for (const [id, path] of Object.entries(routeFor)) path.classList.toggle('on', id === current);
    lp.textContent = t.lp; lc.textContent = t.lc;
    for (const c of chipBtns) {
      const p = PLACES.find(q => q.id === c.dataset.id);
      c.textContent = p.name[L];
      c.setAttribute('aria-pressed', String(p.id === current));
    }
    root.classList.toggle('has-current', !!current);
    const p = PLACES.find(q => q.id === current);
    all.hidden = !!p; place.hidden = !p;
    if (!p) return;
    place.replaceChildren();
    place.append(el('h3', null, p.name[L]));
    place.append(el('p', 'place-meta', [p.country?.[L], p.hq ? t.hq : t.projects(p.items.length)].filter(Boolean).join(' · ')));
    const ul = el('ul', 'place-list');
    for (const it of p.items) { const li = el('li'); li.append(el('strong', null, it.t[L]), el('span', null, it.d[L])); ul.append(li); }
    const back = el('button', 'place-back', t.all); back.type = 'button';
    back.addEventListener('click', () => { const id = current; select(null); pins.find(b => b.dataset.id === id)?.focus(); });
    place.append(ul, back);
  }
  function select(id, fromPin) {
    current = id; render();
    if (id && fromPin && matchMedia('(max-width: 760px)').matches) place.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && current) { const id = current; select(null); pins.find(b => b.dataset.id === id)?.focus(); } });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
