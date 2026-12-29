// Czysta logika widoku (bez DOM), testowana w test/logika.test.js
import { MIASTA } from './miasta.js?v=1.17';
import { roznica } from './daty.js?v=1.17';

const R = Math.PI / 180;
export const odleglosc = (a, b, c, d) => 12742 * Math.asin(Math.sqrt(Math.sin((c - a) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin((d - b) * R / 2) ** 2));

/** Łączy lot z danymi o miejscu. Nieznane miasto dostaje dane z bazy lotnisk, bez czasów dojazdu. */
export function wzbogac(l, lotniska) {
  const lt = lotniska[l.do], m = MIASTA[l.do], z = lotniska[l.z];
  if (!lt) return null;
  const miejsce = m ? { ...m } : { iata: l.do, miasto: lt[0], emoji: '🧭', lat: lt[2], lon: lt[3], km: null, auto: null, kom: null, czym: '', atrakcje: [], imprezy: [] };
  const od = l.tam.wylot.slice(0, 10), do_ = l.powrot.wylot.slice(0, 10), dni = roznica(od, do_);
  const wPowietrzu = l.tam.minuty ?? (z ? Math.round((35 + odleglosc(z[2], z[3], lt[2], lt[3]) / 780 * 60) / 5) * 5 : null);
  const naMiejscu = l.tam.przylot ? Math.round((Date.parse(l.powrot.wylot + 'Z') - Date.parse(l.tam.przylot + 'Z')) / 3600000) : null;
  miejsce.kraj = lt[1];
  return { ...l, miejsce, kraj: lt[1], od, doDnia: do_, dni, wPowietrzu, naMiejscu };
}

export function ocenaPogody(p) {
  if (!p) return null;
  const t = Math.max(0, 100 - Math.abs(p.max - 24) * 4.2);
  return Math.round(Math.max(0, t * 0.6 + (100 - p.chmury) * 0.15 + (1 - p.deszcz) * 25));
}

/** „Najlepszy wypad”: cena, czas dojazdu i czas na miejscu. Pogoda, gdy już ją znamy. */
export function punkty(l, pogoda) {
  const cena = Math.max(0, 100 - l.cena / 8);
  const dojazd = l.miejsce.kom == null ? 40 : Math.max(0, 110 - l.miejsce.kom * 1.2);
  const pobyt = l.naMiejscu == null ? 60 : Math.min(100, (l.naMiejscu / (l.dni * 24)) * 100);
  const p = ocenaPogody(pogoda) ?? 50;
  return Math.round(cena * 0.45 + dojazd * 0.2 + pobyt * 0.1 + p * 0.25);
}

const inf = (x) => x ?? Infinity;
export const SORTOWANIA = [
  { id: 'cena', nazwa: 'Najtańsze', f: (l) => l.cena },
  { id: 'wypad', nazwa: 'Najlepszy wypad', f: (l, p) => -punkty(l, p), pogoda: true },
  { id: 'dzien', nazwa: 'Cena za dzień', f: (l) => l.cena / l.dni },
  { id: 'cieplo', nazwa: 'Najcieplej', f: (l, p) => (p ? -p.max : Infinity), pogoda: true },
  { id: 'sucho', nazwa: 'Najmniej deszczu', f: (l, p) => (p ? p.deszcz * 100 + p.chmury / 10 : Infinity), pogoda: true },
  { id: 'kom', nazwa: 'Najszybszy dojazd komunikacją', f: (l) => inf(l.miejsce.kom) },
  { id: 'auto', nazwa: 'Najszybszy dojazd autem', f: (l) => inf(l.miejsce.auto) },
  { id: 'km', nazwa: 'Lotnisko najbliżej centrum', f: (l) => inf(l.miejsce.km) },
  { id: 'pobyt', nazwa: 'Najwięcej czasu na miejscu', f: (l) => -(l.naMiejscu ?? 0) },
  { id: 'lot', nazwa: 'Najkrótszy lot', f: (l) => inf(l.wPowietrzu) },
  { id: 'data', nazwa: 'Najbliższy termin', f: (l) => Date.parse(l.tam.wylot + 'Z') },
];

export function posortuj(loty, id, pogoda = () => null) {
  const s = SORTOWANIA.find((x) => x.id === id) ?? SORTOWANIA[0];
  const cmp = (a, b) => (a === b ? 0 : a < b ? -1 : 1);
  return [...loty].sort((a, b) => cmp(s.f(a, pogoda(a)), s.f(b, pogoda(b))) || a.cena - b.cena);
}

export function przefiltruj(loty, f) {
  return loty.filter((l) => (!f.kraje.size || f.kraje.has(l.kraj))
    && (!f.budzet || l.cena <= f.budzet)
    && (!f.dojazd || (l.miejsce.kom != null && l.miejsce.kom <= f.dojazd))
    && (!f.ulubione || f.ulubione.has(l.do)));
}

/** Średnia z listy dni pogodowych. */
export function podsumuj(dni) {
  const sr = (k) => dni.reduce((s, d) => s + d[k], 0) / dni.length;
  return { max: Math.round(sr('max')), min: Math.round(sr('min')), chmury: Math.round(sr('chmury')), deszcz: dni.filter((d) => d.opad >= 1).length / dni.length, opad: Math.round(sr('opad') * 10) / 10 };
}
export const ikonaPogody = (p) => (p.max <= 1 && p.deszcz > 0.3 ? '🌨️' : p.deszcz >= 0.5 ? '🌧️' : p.deszcz >= 0.3 ? '🌦️' : p.chmury > 75 ? '☁️' : p.chmury > 45 ? '⛅' : p.chmury > 20 ? '🌤️' : '☀️');

/** Jedna karta na miasto: zostaje pierwsza oferta w danej kolejności, pozostałe trafiają do `inne`. */
export function grupuj(loty) {
  const m = new Map();
  for (const l of loty) {
    const k = `${l.kraj}|${l.miejsce.miasto}`;
    if (m.has(k)) m.get(k).inne.push(l); else m.set(k, { ...l, inne: [] });
  }
  return [...m.values()];
}
