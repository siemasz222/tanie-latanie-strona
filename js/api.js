import { API, DEMO } from './config.js?v=1.15';
import { MIASTA } from './miasta.js?v=1.15';
import { dodaj, dzis, roznica, dzienTyg } from './daty.js?v=1.15';
import { podsumuj } from './logika.js?v=1.15';

export const pamiec = {
  czytaj(k, d) { try { return JSON.parse(localStorage.getItem(`tl.${k}`)) ?? d; } catch { return d; } },
  zapisz(k, v) { try { localStorage.setItem(`tl.${k}`, JSON.stringify(v)); } catch { /* tryb prywatny */ } },
};

export const zapytanie = (p) => new URLSearchParams({ z: p.z.join(','), od: p.od, do: p.do, min: p.min, max: p.max, ...(p.przesiadki && { przesiadki: '1' }), ...(p.dni?.length && { dni: p.dni.join(',') }), ...(p.cel && { cel: p.cel }) });

let klucz;
function urzadzenie() {
  klucz ??= pamiec.czytaj('urzadzenie', null);
  if (!klucz) {
    klucz = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join('');
    pamiec.zapisz('urzadzenie', klucz);
  }
  return klucz;
}

async function serwer(akcja, { q = '', dane, moje = false } = {}) {
  let r;
  try {
    r = await fetch(akcja === 'okazje' ? API.replace(/loty$/, 'okazje') : `${API}?akcja=${akcja}${q ? `&${q}` : ''}`, {
      method: dane ? 'POST' : 'GET', body: dane && JSON.stringify(dane), signal: AbortSignal.timeout(90000),
      headers: { ...(dane && { 'Content-Type': 'application/json' }), ...((dane || moje) && { 'x-urzadzenie': urzadzenie() }) },
    });
  } catch { throw new Error('Nie mogę połączyć się z serwerem. Sprawdź internet i spróbuj ponownie.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.blad ?? 'Serwer chwilowo nie odpowiada. Spróbuj ponownie za moment.');
  return j;
}

export const szukaj = (p) => (DEMO ? Promise.resolve(demo(p)) : serwer('szukaj', { q: zapytanie(p) }));
export const terminy = (p) => (DEMO ? Promise.resolve(demoTerminy(p)) : serwer('terminy', { q: zapytanie(p) }));
export async function okazje() {
  if (DEMO) return { okazje: [] };
  // Fly4free czasem odrzuca serwer: próbujemy dwa razy, a potem pokazujemy ostatnio wczytane (do 2 dni)
  for (let i = 0; i < 2; i++) {
    try { const w = await serwer('okazje'); pamiec.zapisz('okazje', { t: Date.now(), w }); return w; } catch { await new Promise((ok) => setTimeout(ok, 2500)); }
  }
  const z = pamiec.czytaj('okazje', null);
  return z && Date.now() - z.t < 2 * 86400000 ? z.w : { okazje: [] };
}
export const maKonto = () => Boolean(pamiec.czytaj('urzadzenie', null));
export const moje = () => (DEMO || !maKonto() ? Promise.resolve({ alerty: [], powiadomienia: [], push: false }) : serwer('moje', { moje: true }));
export const wyslij = (akcja, dane) => (DEMO ? Promise.reject(new Error('W wersji pokazowej śledzenie jest wyłączone.')) : serwer(akcja, { dane }));
export const kluczPush = () => serwer('klucz-push');

// ---------- Pogoda: Open-Meteo. Do 15 dni naprzód prognoza, dalej średnia z 3 ostatnich lat. ----------
const ZMIENNE = 'temperature_2m_max,temperature_2m_min,cloud_cover_mean,precipitation_sum';
const wezDni = (j) => (j.daily?.time ?? []).map((data, i) => ({
  data, max: j.daily.temperature_2m_max[i], min: j.daily.temperature_2m_min[i], chmury: j.daily.cloud_cover_mean[i], opad: j.daily.precipitation_sum[i],
})).filter((d) => [d.max, d.min, d.chmury, d.opad].every((x) => x != null));

const kolejka = []; let wToku = 0;
function wKolejce(f) {
  return new Promise((ok, zle) => { kolejka.push([f, ok, zle]); ruszaj(); });
}
function ruszaj() {
  while (wToku < 3 && kolejka.length) {
    const [f, ok, zle] = kolejka.shift(); wToku++;
    f().then(ok, zle).finally(() => { wToku--; ruszaj(); });
  }
}
const meteo = (host, sciezka, m, od, do_) => wKolejce(async () => {
  const q = new URLSearchParams({ latitude: m.lat, longitude: m.lon, daily: ZMIENNE, timezone: 'auto', start_date: od, end_date: do_ });
  let r;
  for (let proba = 0; proba < 4; proba++) { // 429 oznacza za dużo zapytań naraz: chwila przerwy i jeszcze raz
    if (proba) await new Promise((ok) => setTimeout(ok, 1500 * proba));
    r = await fetch(`https://${host}/v1/${sciezka}?${q}`, { signal: AbortSignal.timeout(15000) });
    if (r.status !== 429) break;
  }
  if (!r.ok) throw new Error('pogoda');
  return wezDni(await r.json());
});

const wLatach = (d, ile) => { const s = `${+d.slice(0, 4) - ile}${d.slice(4)}`; return s.endsWith('02-29') ? `${s.slice(0, 4)}-02-28` : s; };
const pogody = new Map();
export const znanaPogoda = (l) => pogody.get(kluczPogody(l))?.wynik ?? null;
const kluczPogody = (l) => `${l.miejsce.miasto}|${l.od}|${l.doDnia}`;

export function pogoda(l) {
  const k = kluczPogody(l);
  if (!pogody.has(k)) {
    const w = { wynik: null };
    w.obietnica = policzPogode(l).then((x) => (w.wynik = x)).catch(() => { pogody.delete(k); return null; });
    pogody.set(k, w);
  }
  return pogody.get(k).obietnica;
}

async function policzPogode(l) {
  if (DEMO) return demoPogoda(l);
  const kl = `p2.${kluczPogody(l)}`, z = pamiec.czytaj(kl, null);
  if (z && Date.now() - z.t < (z.v.typ === 'prognoza' ? 3 : 24 * 60) * 3600000) return z.v;
  let v;
  if (roznica(dzis(), l.doDnia) <= 15) {
    const dni = await meteo('api.open-meteo.com', 'forecast', l.miejsce, l.od, l.doDnia);
    if (!dni.length) throw new Error('brak');
    v = { typ: 'prognoza', dni, ...podsumuj(dni) };
  } else {
    // archiwum kończy się kilka dni temu, więc dla dat pod koniec roku zaczynamy rok wcześniej
    const p = wLatach(dodaj(l.doDnia, 2), 1) <= dodaj(dzis(), -7) ? 1 : 2;
    const lata = await Promise.all([p, p + 1, p + 2].map((n) => meteo('archive-api.open-meteo.com', 'archive', l.miejsce, wLatach(dodaj(l.od, -2), n), wLatach(dodaj(l.doDnia, 2), n))));
    const dni = lata.flat();
    if (!dni.length) throw new Error('brak');
    v = { typ: 'zwykle', dni: null, ...podsumuj(dni) };
  }
  pamiec.zapisz(kl, { t: Date.now(), v });
  return v;
}

// ---------- Atrakcje: polska Wikipedia, hasła w okolicy, do których prowadzi najwięcej linków ----------
const CIEKAWE = /bazylik|katedr|muze|zamek|zamk|pałac|\bplac\b|\bmost|twierdz|\bfort|mury|amfiteatr|koloseum|kaplic|ogr[oó]d|\bpark\b|parku|plaż|wież|kości[oó]ł|świątyn|akwarium|\btarg\b|fontann|teatr|\boper|wzg[oó]r|\błuk\b|termy|ratusz|galeri|klasztor|meczet|synagog|alcazab|rynek|jaskini|latarni|budowla/i;
const NUDNE = /stacj|dworzec|dzielnic|gmin|lotnisk|klub|uczeln|uniwersyt|szpital|ambasad|diecez|prowincj|przedsiębior|bitwa|zawod|turniej|konkurs|zakon |partia|akademi|zamach/i;
export async function atrakcje(m) {
  if (DEMO) return [];
  const q = new URLSearchParams({
    action: 'query', format: 'json', origin: '*', generator: 'search', gsrlimit: '50', gsrsort: 'incoming_links_desc',
    gsrsearch: `nearcoord:10km,${m.lat},${m.lon} muzeum OR zamek OR katedra OR bazylika OR pałac OR park OR plaża OR most OR twierdza OR amfiteatr`,
    prop: 'pageimages|description|info', inprop: 'url', piprop: 'thumbnail', pithumbsize: '320', pilimit: '50',
  });
  const r = await fetch(`https://pl.wikipedia.org/w/api.php?${q}`, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error('wiki');
  const j = await r.json();
  return Object.values(j.query?.pages ?? {}).sort((a, b) => a.index - b.index)
    .map((s) => ({ nazwa: s.title, opis: s.description ?? '', foto: s.thumbnail?.source, link: s.fullurl }))
    .filter((s) => s.foto && CIEKAWE.test(`${s.nazwa} ${s.opis}`) && !NUDNE.test(`${s.nazwa} ${s.opis}`)).slice(0, 8);
}

// ---------- Wersja pokazowa: zmyślone, ale powtarzalne dane, zawsze oznaczone w widoku ----------
const los = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
function demo(p) {
  const loty = [];
  for (const z of p.z) for (const m of Object.values(MIASTA)) {
    if (los(z + m.iata) > 0.34 || m.iata === z || ['WAW', 'WMI', 'KRK', 'GDN', 'WRO', 'SZZ'].includes(m.iata)) continue;
    const n = p.min + Math.floor(los(m.iata + z + 'n') * (p.max - p.min + 1)), zapas = roznica(p.od, p.do) - n;
    if (zapas < 0) continue;
    let od = dodaj(p.od, Math.floor(los(z + m.iata + 'd') * (zapas + 1)));
    for (let i = 0; p.dni?.length && i < 7 && !p.dni.includes(dzienTyg(od)); i++) od = dodaj(od, 1);
    const do_ = dodaj(od, n);
    if (do_ > p.do || (p.dni?.length && !p.dni.includes(dzienTyg(od)))) continue;
    const g = (s, a) => String(a + Math.floor(los(s) * 5)).padStart(2, '0'), prz = p.przesiadki && los(m.iata) > 0.7 ? 1 : 0;
    const h1 = g(z + m.iata, 6), h2 = g(m.iata + z, 15);
    loty.push({ id: `D-${z}-${m.iata}`, zrodlo: 'Przykład', linia: 'Linia pokazowa', z, do: m.iata, cena: 78 + Math.floor(los(z + m.iata + 'c') ** 2 * 620), waluta: 'PLN', przesiadki: prz,
      tam: { wylot: `${od}T${h1}:20`, przylot: `${od}T${String(+h1 + 2).padStart(2, '0')}:35`, nr: '' }, powrot: { wylot: `${do_}T${h2}:05`, przylot: `${do_}T${String(+h2 + 2).padStart(2, '0')}:20`, nr: '' }, link: null });
  }
  return { loty, zrodla: { ryanair: 'ok', aviasales: 'ok' }, demo: true };
}
function demoTerminy(p) {
  const w = [];
  for (let i = 0; i < 8; i++) { const n = p.min + (i % (p.max - p.min + 1)), od = dodaj(p.od, i * 2); if (dodaj(od, n) <= p.do) w.push({ od, do: dodaj(od, n), dni: n, cena: 95 + i * 17, link: null }); }
  return { terminy: w };
}
function demoPogoda(l) {
  const lato = Math.cos(((+l.od.slice(5, 7) - 7.5) / 12) * 2 * Math.PI), max = Math.round(34 - Math.abs(l.miejsce.lat - 30) * 0.62 + (lato - 1) * 8 + los(l.do) * 3);
  return { typ: 'zwykle', dni: null, max, min: max - 7, chmury: Math.round(20 + los(l.do + 'c') * 65), deszcz: Math.round(los(l.do + 'r') * 6) / 10, opad: 1.2 };
}
