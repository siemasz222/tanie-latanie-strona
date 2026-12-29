import { MIASTA, WYLOTY } from './miasta.js?v=1.21';
import { aktywneKraje } from './regiony.js?v=1.21';
import { DEMO, WERSJA } from './config.js?v=1.21';
import * as D from './daty.js?v=1.21';
import { wzbogac, posortuj, przefiltruj, SORTOWANIA, ikonaPogody, punkty, grupuj } from './logika.js?v=1.21';
import { pamiec, szukaj, terminy, pogoda, znanaPogoda, atrakcje, moje, okazje, wyslij, kluczPush, zapytanie } from './api.js?v=1.21';

const $ = (s, w = document) => w.querySelector(s);
/** Bezpieczny szablon: wszystko, co wstawiane, jest zamieniane na zwykły tekst, chyba że samo jest z html``. */
class Surowe { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = (x) => (x instanceof Surowe ? x.s : Array.isArray(x) ? x.map(esc).join('') : x == null || x === false ? '' : String(x).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`));
const html = (t, ...w) => new Surowe(t.reduce((a, s, i) => a + s + (i < w.length ? esc(w[i]) : ''), ''));
const wstaw = (el, h) => { el.innerHTML = esc(h); return el; };
const bezp = (u) => (typeof u === 'string' && u.startsWith('https://') ? u : null);

const nazwyKrajow = new Intl.DisplayNames(['pl'], { type: 'region' });
const kraj = (k) => (k === 'XK' ? 'Kosowo' : nazwyKrajow.of(k));
const flaga = (k) => html`<img class="flaga" src="flags/${k.toLowerCase()}.svg" alt="" loading="lazy">`;
const nazwaLot = (z) => WYLOTY.find((w) => w[0] === z)?.[1] ?? z;
const KOLORY = ['#ffd45c', '#8fe3c4', '#ffb3a1', '#a8d8ff', '#d9c2ff', '#ffc2dc', '#c8eb8a'];
const kolor = (l) => KOLORY[[...l.kraj].reduce((a, c) => a * 7 + c.charCodeAt(0), 0) % KOLORY.length];
const zl = (n) => `${n.toLocaleString('pl-PL')} zł`;
const ofert = (n) => (n === 1 ? '1 kierunek' : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? `${n} kierunki` : `${n} kierunków`);

// ---------- Stan ----------
const domyslne = { z: ['WAW', 'WMI', 'KRK', 'KTW'], od: D.dodaj(D.dzis(), 14), do: D.dodaj(D.dzis(), 60), min: 2, max: 4, przesiadki: false, weekend: false, ruchome: false };
const RUCHOME = 91; // „3 najbliższe miesiące” liczone zawsze od dziś
const adres = new URLSearchParams(location.search);
const p = { ...domyslne, ...pamiec.czytaj('szukaj', {}) };
if (adres.get('z')) Object.assign(p, { z: adres.get('z').split(','), od: adres.get('od'), do: adres.get('do'), min: +adres.get('min') || 2, max: +adres.get('max') || 4, przesiadki: adres.has('przesiadki'), weekend: adres.has('dni'), ruchome: adres.has('ruchome') });
p.z = p.z.filter((z) => WYLOTY.some((w) => w[0] === z));
if (!/^\d{4}-\d\d-\d\d$/.test(p.od) || !/^\d{4}-\d\d-\d\d$/.test(p.do) || p.do < D.dzis()) Object.assign(p, { od: domyslne.od, do: domyslne.do });
if (p.od < D.dzis()) p.od = D.dzis();
function przesunOkres() { if (p.ruchome) { p.od = D.dzis(); p.do = D.dodaj(p.od, RUCHOME); } }
przesunOkres();
p.min = Math.min(21, Math.max(1, p.min)); p.max = Math.min(21, Math.max(p.min, p.max));

let lotniska = null, loty = [], ile = 24, konto = { alerty: [], powiadomienia: [], push: false }, szukane = null, numer = 0;
const f = { kraje: new Set(), budzet: 0, dojazd: 0, ulubione: null };
const ulubione = new Set(pamiec.czytaj('ulubione', []));
const parametry = () => ({ z: p.z, od: p.od, do: p.do, min: p.min, max: p.max, przesiadki: p.przesiadki, dni: p.weekend ? [4, 5, 6] : [] });

function rysujFormularz() {
  $('#w-lotniska').textContent = p.z.length === WYLOTY.length ? 'Cała Polska' : p.z.length ? p.z.map(nazwaLot).join(', ') : 'Wybierz lotniska';
  $('#w-termin').textContent = `${p.ruchome ? 'Od dziś: ' : ''}${D.krotko(p.od)} – ${D.krotko(p.do)}`;
  $('#ruchome').checked = p.ruchome;
  $('#w-min').textContent = p.min; $('#w-max').textContent = p.max;
  $('#przesiadki').checked = p.przesiadki; $('#weekend').checked = p.weekend;
  pamiec.zapisz('szukaj', p);
}

// ---------- Okno ----------
// `stos` pamięta otwarte ekrany. Każdy ma wpis w historii przeglądarki, więc „Wstecz” w telefonie też cofa o jeden ekran.
const okno = $('#okno');
let stos = [];
function otworz(h) { wstaw($('#tresc'), h); if (!okno.open) okno.showModal(); okno.scrollTop = 0; return $('#tresc'); }
/** Otwiera nowy ekran. `zamiast` podmienia bieżący, więc cofanie go pominie. */
function ekran(rysuj, zamiast = false) {
  if (zamiast && stos.length) stos[stos.length - 1] = { rysuj, y: 0 };
  else {
    if (stos.length) stos[stos.length - 1].y = okno.scrollTop;
    stos.push({ rysuj, y: 0 }); history.pushState({ okno: stos.length }, '');
  }
  rysuj();
}
window.addEventListener('popstate', () => {
  const ile = history.state?.okno ?? 0;
  if (ile >= stos.length) return;
  stos = stos.slice(0, ile);
  if (!ile) { okno.close(); return; }
  const e = stos[ile - 1]; e.rysuj(); okno.scrollTop = e.y;
});
okno.addEventListener('close', () => { const n = stos.length; stos = []; if (n) history.go(-n); });
$('.wroc').addEventListener('click', () => history.back());
$('.zamknij').addEventListener('click', () => okno.close());
okno.addEventListener('click', (e) => { if (e.target === okno) okno.close(); });
function toast(t) {
  $('#toast')?.remove();
  const d = document.createElement('div'); d.id = 'toast'; d.setAttribute('role', 'status'); d.textContent = t;
  (okno.open ? okno : document.body).append(d); setTimeout(() => d.remove(), 4000);
}

// ---------- Lotniska wylotu ----------
$('#p-lotniska').addEventListener('click', () => ekran(() => {
  const t = otworz(html`<div class="wn"><h2>Skąd lecisz?</h2><p>Zaznacz jedno lotnisko albo kilka.</p>
    <div class="rzad"><button type="button" class="drugi" data-ust="wsz">Cała Polska</button><button type="button" class="drugi" data-ust="">Wyczyść</button></div>
    <div class="zaznacz">${WYLOTY.map(([k, n]) => html`<label><input type="checkbox" value="${k}" ${p.z.includes(k) ? new Surowe('checked') : ''}>${n}<small>${k}</small></label>`)}</div>
    <button type="button" class="glowny" data-ok>Gotowe</button></div>`);
  const pola = [...t.querySelectorAll('input')];
  const zapisz = () => { p.z = pola.filter((x) => x.checked).map((x) => x.value); rysujFormularz(); };
  t.querySelectorAll('[data-ust]').forEach((b) => b.addEventListener('click', () => { pola.forEach((x) => { x.checked = Boolean(b.dataset.ust); }); zapisz(); }));
  pola.forEach((x) => x.addEventListener('change', zapisz));
  $('[data-ok]', t).addEventListener('click', () => okno.close());
}));

// ---------- Kalendarz ----------
const MAX_OKNO = 365;
// na telefonie jeden miesiąc, na szerszym ekranie dwa: całe okno ma się mieścić bez przewijania
const dwaMies = matchMedia('(min-width:640px) and (min-height:481px)');
let przerysujKal = null;
dwaMies.addEventListener('change', () => { if (okno.open && $('.plan')) przerysujKal?.(); });
$('#p-termin').addEventListener('click', () => {
  let a = p.od, b = p.do, widok = p.od.slice(0, 7), tryb = 'od', uwaga = '';
  const dzis = D.dzis(), kon = D.dodaj(dzis, 365);
  const najdalej = () => { const m = D.dodaj(a, MAX_OKNO); return m < kon ? m : kon; };
  const najblizej = () => D.dodaj(a, p.min);
  if (b > najdalej()) b = najdalej();
  if (b < najblizej()) b = null;
  const nast = (m, n) => { const t = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)); return t.toISOString().slice(0, 7); };
  const miesiac = (m) => {
    const start = D.dzienTyg(`${m}-01`), pusto = (start + 6) % 7, n = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate();
    return html`<div><h3>${D.MIES[+m.slice(5) - 1]} ${m.slice(0, 4)}</h3><div class="kal">${['pn.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.', 'nd.'].map((x) => html`<span>${x}</span>`)}${Array.from({ length: pusto }, () => html`<i></i>`)}${Array.from({ length: n }, (_, i) => {
      const d = `${m}-${String(i + 1).padStart(2, '0')}`, kr = d === a || d === b, doMax = najdalej();
      const klasa = [kr ? 'kraniec' : b && d > a && d < b ? 'wsrod' : tryb === 'do' && d >= najblizej() && d <= doMax ? 'mozna' : '', tryb === 'do' && d > doMax ? 'poza' : '', tryb === 'do' && d === doMax ? 'ostatni' : ''].join(' ');
      const wyl = d < dzis || d > kon || (tryb === 'do' && d > a && d < najblizej());
      return html`<button type="button" data-d="${d}" class="${klasa}" aria-pressed="${kr}" aria-label="${D.zDniem(d)}${tryb === 'do' && d === doMax ? ', najdalszy możliwy dzień' : ''}" ${wyl ? new Surowe('disabled') : ''}>${i + 1}</button>`;
    })}</div></div>`;
  };
  const rysuj = () => {
    const y = okno.open ? okno.scrollTop : 0, dl = najdalej(), ile = dwaMies.matches ? 2 : 1;
    if (nast(widok, ile - 1) > kon.slice(0, 7)) widok = nast(kon.slice(0, 7), 1 - ile);
    const t = otworz(html`<div class="wn plan"><h2>Kiedy możesz lecieć?</h2>
      <div class="konce" role="group" aria-label="Którą datę ustawiasz"><button type="button" data-tryb="od" aria-pressed="${tryb === 'od'}"><span class="etykieta">Wylot najwcześniej</span><b>${D.zDniem(a)}</b></button><button type="button" data-tryb="do" aria-pressed="${tryb === 'do'}"><span class="etykieta">Powrót najpóźniej</span><b>${b ? D.zDniem(b) : 'wybierz dzień'}</b></button></div>
      <div class="okresy">${[['Miesiąc', 30], ['3 miesiące', 91], ['Pół roku', 182], ['Cały rok', 365]].map(([n, x]) => html`<button type="button" class="chip" data-okres="${x}">${n}</button>`)}</div>
      <div class="podp" role="status">${uwaga ? html`<p class="uwaga-kal">${uwaga}</p>` : html`<p>${tryb === 'od' ? 'Kliknij pierwszy możliwy dzień wylotu.' : `Kliknij powrót, najdalej ${D.krotko(dl)}.`}</p>`}</div>
      <div class="miesiace"><button type="button" class="strz" data-m="-1" aria-label="Wcześniej" ${widok <= dzis.slice(0, 7) ? new Surowe('disabled') : ''}>←</button><button type="button" class="strz" data-m="1" aria-label="Później" ${nast(widok, ile - 1) >= kon.slice(0, 7) ? new Surowe('disabled') : ''}>→</button>${miesiac(widok)}${ile > 1 ? miesiac(nast(widok, 1)) : ''}</div>
      <div class="stopka">${tryb === 'do' && b !== dl ? html`<button type="button" class="drugi" data-max aria-label="Weź najdalszą datę: ${D.krotko(dl)}">Najdalej</button>` : ''}<button type="button" class="glowny" data-ok ${b ? '' : new Surowe('disabled')}>Wybierz ten termin</button></div></div>`);
    okno.scrollTop = y;
    const pokaz = (d) => { const m = d.slice(0, 7); const ile = dwaMies.matches ? 2 : 1; if (m < widok || m > nast(widok, ile - 1)) widok = m === dzis.slice(0, 7) ? m : nast(m, 1 - ile); };
    t.querySelectorAll('[data-m]').forEach((x) => x.addEventListener('click', () => { widok = nast(widok, +x.dataset.m); rysuj(); $(`[data-m="${x.dataset.m}"]`)?.focus({ preventScroll: true }); }));
    t.querySelectorAll('[data-tryb]').forEach((x) => x.addEventListener('click', () => { tryb = x.dataset.tryb; uwaga = ''; pokaz(tryb === 'od' ? a : b ?? a); rysuj(); $(`[data-tryb="${tryb}"]`)?.focus({ preventScroll: true }); }));
    t.querySelectorAll('[data-okres]').forEach((x) => x.addEventListener('click', () => { a = dzis; b = D.dodaj(dzis, +x.dataset.okres); tryb = 'do'; uwaga = ''; widok = dzis.slice(0, 7); rysuj(); $(`[data-okres="${x.dataset.okres}"]`)?.focus({ preventScroll: true }); }));
    $('[data-max]', t)?.addEventListener('click', () => { b = najdalej(); uwaga = ''; pokaz(b); rysuj(); $('[data-ok]', okno)?.focus({ preventScroll: true }); });
    t.querySelectorAll('[data-d]').forEach((x) => x.addEventListener('click', () => {
      const d = x.dataset.d; uwaga = '';
      if (tryb === 'od' || d <= a) { // nowy początek; koniec zostaje, jeśli nadal pasuje
        a = d; tryb = 'do';
        if (b && b > najdalej()) { b = najdalej(); uwaga = `Najwyżej rok, czyli do ${D.krotko(b)}.`; }
        if (b && b < najblizej()) b = null;
      } else if (d > najdalej()) {
        b = najdalej(); uwaga = `Najwyżej rok, czyli do ${D.krotko(b)}.`; pokaz(b);
      } else b = d;
      rysuj(); ($(`[data-d="${d}"]`) ?? $('[data-ok]', okno))?.focus({ preventScroll: true });
    }));
    $('[data-ok]', t).addEventListener('click', () => { p.od = a; p.do = b; p.ruchome = false; rysujFormularz(); okno.close(); });
  };
  przerysujKal = rysuj;
  ekran(rysuj);
});

document.querySelectorAll('[data-krok]').forEach((b) => b.addEventListener('click', () => {
  const [k, d] = b.dataset.krok.split(','); p[k] = Math.min(21, Math.max(1, p[k] + +d));
  if (p.max < p.min) p[k === 'min' ? 'max' : 'min'] = p[k];
  rysujFormularz();
}));
$('#ruchome').addEventListener('change', (e) => { p.ruchome = e.target.checked; przesunOkres(); rysujFormularz(); });
// strona otwarta przez noc: po powrocie do niej zakres też jest aktualny
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && p.ruchome && p.od !== D.dzis()) { przesunOkres(); rysujFormularz(); } });
$('#przesiadki').addEventListener('change', (e) => { p.przesiadki = e.target.checked; rysujFormularz(); });
$('#weekend').addEventListener('change', (e) => { p.weekend = e.target.checked; rysujFormularz(); });

// ---------- Szukanie ----------
$('#formularz').addEventListener('submit', (e) => { e.preventDefault(); start(); });
async function start() {
  przesunOkres(); rysujFormularz();
  if (!p.z.length) { $('#p-lotniska').click(); return; }
  if (D.roznica(p.od, p.do) < p.min) { toast('Termin jest krótszy niż wyjazd. Wydłuż go w kalendarzu.'); return; }
  const ja = ++numer; szukane = { ...parametry(), ...(p.ruchome && { ruchome: RUCHOME }) };
  const q = zapytanie(szukane); if (DEMO) q.set('demo', '1'); if (p.ruchome) q.set('ruchome', '1');
  history.replaceState(null, '', `?${q}`);
  const btn = $('.glowny[type=submit]'); btn.disabled = true;
  $('#pasek').hidden = true; $('#wiecej').hidden = true; wstaw($('#lista'), '');
  wstaw($('#komunikat'), html`<div class="info leci"><img src="icons/192.png" alt="">Sprawdzam ceny z ${szukane.z.length === 1 ? 'jednego lotniska' : `${szukane.z.length} lotnisk`}…${D.roznica(szukane.od, szukane.do) > 100 ? ' To długi okres, więc może potrwać do pół minuty.' : ''}</div>`);
  $('#wyniki').scrollIntoView({ block: 'start' });
  try {
    lotniska ??= await fetch('data/airports.json').then((r) => { if (!r.ok) throw new Error('Nie udało się wczytać listy lotnisk. Odśwież stronę.'); return r.json(); });
    const w = await szukaj(szukane);
    if (ja !== numer) return;
    const kraje = aktywneKraje();
    loty = w.loty.map((l) => wzbogac(l, lotniska)).filter((l) => l && kraje.has(l.kraj) && !(l.kraj === 'PL' && szukane.z.includes(l.do)));
    ile = 24; f.kraje.clear(); $('#sort').value = 'cena'; // każde szukanie zaczyna od najtańszych
    komunikaty(w); rysuj(); $('#wyniki').scrollIntoView({ block: 'start' });
  } catch (e) {
    if (ja !== numer) return;
    wstaw($('#komunikat'), html`<div class="info uwaga"><h2>Nie udało się pobrać lotów</h2><p>${e.message}</p><button type="button" class="drugi">Spróbuj ponownie</button></div>`);
    $('#komunikat button').addEventListener('click', start);
  } finally { if (ja === numer) btn.disabled = false; }
}

function komunikaty(w) {
  const t = [];
  if (w.demo) t.push(html`<div class="info uwaga"><p><b>Wersja pokazowa.</b> Ceny, godziny i pogoda są tu zmyślone. Prawdziwe zobaczysz w aplikacji.</p></div>`);
  const z = w.zrodla;
  if (z.ryanair === 'blad' && z.aviasales !== 'ok') t.push(html`<div class="info uwaga"><p>Linie lotnicze chwilowo nie odpowiadają. Spróbuj ponownie za kilka minut.</p></div>`);
  else if (z.aviasales === 'brak-klucza') t.push(html`<div class="info uwaga"><p>Ceny na liście pochodzą z Ryanaira. ${szukane.przesiadki ? 'Lotów z przesiadką tu nie ma. ' : ''}Wizz Air, LOT i pozostałe linie sprawdzisz przez linki z gotową trasą i datami.</p><p><button type="button" class="drugi" data-innelinie>Sprawdź Wizz Air i inne linie</button></p></div>`);
  else if ([z.ryanair, z.aviasales].some((x) => x !== 'ok')) t.push(html`<div class="info uwaga"><p>Część cen się nie wczytała, więc lista może być niepełna.</p></div>`);
  else t.push(html`<div class="info uwaga"><p>Ceny Ryanaira są bieżące. Ceny z dopiskiem „ok.” to najniższe znalezione w ostatnich 7 dniach, często u pośredników. U przewoźnika zwykle jest drożej, więc sprawdź cenę przez link przy locie.</p><p><button type="button" class="drugi" data-innelinie>Sprawdź dowolną trasę</button></p></div>`);
  if (!loty.length) t.push(html`<div class="info"><h2>Pusto w tym terminie</h2><p>Spróbuj dłuższego okresu, innej liczby dni albo zaznacz więcej lotnisk.</p></div>`);
  wstaw($('#komunikat'), t);
}

// ---------- Wyniki ----------
wstaw($('#sort'), SORTOWANIA.map((s) => html`<option value="${s.id}">${s.nazwa}</option>`));
$('#sort').value = 'cena';
$('#sort').addEventListener('change', () => { ile = 24; rysuj(); });
$('#budzet').addEventListener('change', (e) => { f.budzet = +e.target.value; ile = 24; rysuj(); });
$('#dojazd').addEventListener('change', (e) => { f.dojazd = +e.target.value; ile = 24; rysuj(); });
$('#ulubione').addEventListener('change', (e) => { f.ulubione = e.target.checked ? ulubione : null; ile = 24; rysuj(); });
$('#wiecej').addEventListener('click', () => { ile += 24; rysuj(); });

const widoczne = () => grupuj(posortuj(przefiltruj(loty, f), $('#sort').value, znanaPogoda));
const podgladacz = new IntersectionObserver((w) => w.forEach((x) => { if (x.isIntersecting) { podgladacz.unobserve(x.target); doczytaj(x.target); } }), { rootMargin: '300px' });
let doczytywanie = 0;

function rysuj() {
  $('#pasek').hidden = !loty.length;
  if (!loty.length) { wstaw($('#lista'), ''); $('#wiecej').hidden = true; return; }
  const w = widoczne(), s = SORTOWANIA.find((x) => x.id === $('#sort').value);
  $('#ile').textContent = ofert(w.length);
  const licz = new Map(); grupuj(przefiltruj(loty, { ...f, kraje: new Set() })).forEach((l) => licz.set(l.kraj, (licz.get(l.kraj) ?? 0) + 1));
  f.kraje.forEach((k) => licz.has(k) || licz.set(k, 0));
  const pas = $('#kraje').scrollLeft;
  wstaw($('#kraje'), [html`<button type="button" class="chip" data-k="" aria-pressed="${!f.kraje.size}">Wszystkie kraje</button>`, ...[...licz].sort((a, b) => kraj(a[0]).localeCompare(kraj(b[0]), 'pl')).map(([k, n]) => html`<button type="button" class="chip" data-k="${k}" aria-pressed="${f.kraje.has(k)}">${flaga(k)}${kraj(k)} <small>${n}</small></button>`)]);
  $('#kraje').scrollLeft = pas;
  wstaw($('#lista'), w.length ? w.slice(0, ile).map(bilet) : html`<div class="info"><h3>Nic nie pasuje do filtrów</h3><p>Poluzuj budżet, dojazd albo wybór krajów.</p></div>`);
  $('#lista').querySelectorAll('.pogoda').forEach((x) => podgladacz.observe(x));
  $('#wiecej').hidden = w.length <= ile;
  if (s.pogoda) dociagnijPogode();
}
async function dociagnijPogode() {
  const brak = przefiltruj(loty, f).filter((l) => !znanaPogoda(l)).slice(0, 80);
  if (!brak.length) return;
  const ja = ++doczytywanie, n = numer;
  const w = await Promise.all(brak.map(pogoda));
  if (ja === doczytywanie && n === numer && w.some(Boolean)) {
    const pas = SORTOWANIA.find((x) => x.id === $('#sort').value); if (!pas.pogoda) return;
    wstaw($('#lista'), widoczne().slice(0, ile).map(bilet));
    $('#lista').querySelectorAll('.pogoda').forEach((x) => podgladacz.observe(x));
  }
}

const opisPogody = (x) => (x ? html`<span>${ikonaPogody(x)} ${x.max}° / ${x.min}°</span><span>☁️ ${x.chmury}%</span><span>☔ ${Math.round(x.deszcz * 100)}% dni z deszczem</span><small>${x.typ === 'prognoza' ? 'prognoza' : 'zwykle o tej porze'}</small>` : html`<small>Pogoda chwilowo niedostępna</small>`);
async function doczytaj(el) { const l = loty.find((x) => x.id === el.dataset.id); if (l) wstaw(el, opisPogody(await pogoda(l))); }
const dojazd = (m) => (m.km == null ? html`<span>Brak danych o dojeździe</span>` : html`<span>🚗 ${D.czas(m.auto)}</span><span>🚌 ${D.czas(m.kom)}</span><span>📍 ${m.km} km do centrum</span>`);

// Logo linii według kodu IATA z numeru lotu. Nowe logo: dopisz w scripts/logotypy.py i tutaj. Bez logo widać sam kod.
const LOGA = new Set(['AF', 'BA', 'DY', 'FR', 'KL', 'LH', 'LO', 'PC', 'TK', 'U2', 'W6']);
const TA_SAMA = { RR: 'FR', W4: 'W6', W9: 'W6', D8: 'DY', EC: 'U2' };
const logo = (l, odcinek) => {
  const linia = odcinek.linia ?? l.linia, kod = [odcinek.nr, odcinek.linia ? '' : l.tam.nr].map((n) => /^[A-Z0-9]{2}/.exec(n ?? '')?.[0]).find(Boolean) ?? '✈', k = TA_SAMA[kod] ?? kod;
  return html`<span class="logol" title="${linia}">${LOGA.has(k) ? html`<img src="logos/${k}.svg" alt="${linia}" width="28" height="28">` : html`<b role="img" aria-label="${linia}">${kod}</b>`}</span>`;
};
const przewoznik = (l) => {
  const nr = [l.tam.nr, l.powrot.nr].filter((x) => /\d/.test(x ?? '')).join(', ');
  return html`<p class="linia"><span aria-hidden="true">✈️</span> <span>Przewoźnik:</span> <b>${l.linia}</b>${nr ? html` <small>${nr}</small>` : ''}</p>`;
};
const strona = (u, opis) => (bezp(u) ? html`<a class="oferta" href="${u}" target="_blank" rel="noopener">${opis}: ${new URL(u).hostname.replace('www.', '')} ↗</a>` : '');
// Ceny spoza Ryanaira są zapamiętane (do 7 dni), więc zawsze piszemy „ok.” i odsyłamy do przewoźnika, nie do pośrednika.
const orientacyjna = (l) => l.zrodlo === 'Aviasales' || Boolean(l.laczony);
const cenaTxt = (l) => `${orientacyjna(l) ? 'ok. ' : ''}${zl(l.cena)}`;
const podCena = (l) => (orientacyjna(l) ? html`<small class="spr">sprawdź aktualną cenę, u przewoźnika zwykle drożej${l.zDnia ? ` (ta jest z ${D.krotko(l.zDnia)})` : ''}</small>` : '');
const uWizz = (z, d, od, doDnia) => `https://www.wizzair.com/pl-pl/booking/select-flight/${z}/${d}/${od}/${doDnia ?? 'null'}/1/0/0/null`;
const uGoogle = (z, d, od, doDnia) => `https://www.google.com/travel/flights?hl=pl&curr=PLN&q=${encodeURIComponent(doDnia ? `flights from ${z} to ${d} on ${od} through ${doDnia}` : `one way flights from ${z} to ${d} on ${od}`)}`;
// Linie, których strony nie da się otworzyć od razu z trasą i datami: prowadzimy na stronę główną.
const STRONY = { LOT: 'lot.com/pl/pl', KLM: 'klm.pl', Lufthansa: 'lufthansa.com/pl/pl', 'Air France': 'airfrance.pl', easyJet: 'easyjet.com/pl', Norwegian: 'norwegian.com/pl', SAS: 'flysas.com/pl-pl', Austrian: 'austrian.com/pl/pl', SWISS: 'swiss.com/pl/pl', TAP: 'flytap.com/pl-pl', 'British Airways': 'britishairways.com', Eurowings: 'eurowings.com', Vueling: 'vueling.com', Aegean: 'aegeanair.com', Finnair: 'finnair.com/pl-pl', 'Brussels Airlines': 'brusselsairlines.com', airBaltic: 'airbaltic.com', 'Air Arabia': 'airarabia.com', 'Air Dolomiti': 'airdolomiti.eu', 'Aer Lingus': 'aerlingus.com', Iberia: 'iberia.com', 'Air Serbia': 'airserbia.com', TAROM: 'tarom.ro', 'Bulgaria Air': 'air.bg', 'Croatia Airlines': 'croatiaairlines.com', 'KM Malta Airlines': 'kmmaltairlines.com', Luxair: 'luxair.lu', SunExpress: 'sunexpress.com', AJet: 'ajet.com', 'Enter Air': 'enterair.pl', Pegasus: 'flypgs.com', 'Turkish Airlines': 'turkishairlines.com', 'ITA Airways': 'ita-airways.com', Transavia: 'transavia.com' };
/** Gdzie kupić: zawsze przewoźnik. Nieznana linia: porównywarka Google Flights, nigdy pośrednik. */
const uPrzewoznika = (linia, link, z, d, od, doDnia) => (linia === 'Ryanair' && link?.startsWith('https://www.ryanair.com/') ? link
  : linia === 'Wizz Air' ? uWizz(z, d, od, doDnia) : !link ? null : STRONY[linia] ? `https://www.${STRONY[linia]}` : uGoogle(z, d, od, doDnia));
const linkCaly = (l) => uPrzewoznika(l.linia, l.link, l.z, l.do, l.tam.wylot.slice(0, 10), l.powrot.wylot.slice(0, 10));
const linkTam = (l) => uPrzewoznika(l.tam.linia, l.tam.link, l.z, l.do, l.tam.wylot.slice(0, 10));
const linkPowrot = (l) => uPrzewoznika(l.powrot.linia, l.powrot.link, l.do, l.z, l.powrot.wylot.slice(0, 10));
const odcinekTxt = (n, o) => `${n} ${o.linia === 'Ryanair' ? '' : 'ok. '}${zl(o.cena)}`;
// Tam i powrót różnymi liniami to dwa bilety, więc i dwa linki.
const linkOferty = (l) => (l.laczony ? html`<div class="rzad">${strona(linkTam(l), odcinekTxt('Tam', l.tam))}${strona(linkPowrot(l), odcinekTxt('Powrót', l.powrot))}</div>` : strona(linkCaly(l), orientacyjna(l) ? 'Aktualna cena' : 'Strona oferty'));
const kup = (l) => [l.laczony ? [linkTam(l), `Lot tam: ${l.tam.linia}`] : [linkCaly(l), !orientacyjna(l) ? 'Kup u przewoźnika' : l.linia === 'Wizz Air' ? 'Sprawdź cenę w Wizz Air' : STRONY[l.linia] ? `Sprawdź cenę: ${l.linia}` : 'Sprawdź aktualną cenę'], l.laczony && [linkPowrot(l), `Powrót: ${l.powrot.linia}`]]
  .filter((x) => x && bezp(x[0])).map(([u, t]) => html`<a class="glowny" href="${u}" target="_blank" rel="noopener">${t}</a>`);
function bilet(l) {
  const m = l.miejsce, u = ulubione.has(l.do), pg = znanaPogoda(l);
  return html`<article class="bilet" style="--k:${kolor(l)}">
    <div class="wstega"><span class="em" aria-hidden="true">${m.emoji}</span><div><h3>${m.miasto}</h3><p>${flaga(l.kraj)}${kraj(l.kraj)}</p></div>
      <button type="button" class="serce" data-ulub="${l.do}" aria-pressed="${u}" aria-label="Ulubione: ${m.miasto}">${u ? '♥' : '♡'}</button></div>
    <div class="srodek">
      <div class="trasa"><span>Tam</span><span>${D.zDniem(l.od)}, ${l.z} → ${l.do}</span>${logo(l, l.tam)}<span>${D.godz(l.tam.wylot)}</span><span>Powrót</span><span>${D.zDniem(l.doDnia)}, ${l.do} → ${l.z}</span>${logo(l, l.powrot)}<span>${D.godz(l.powrot.wylot)}</span></div>
      <div class="fakty"><span>${D.dni(l.dni)}</span>${l.wPowietrzu ? html`<span>lot ok. ${D.czas(l.wPowietrzu)}</span>` : ''}<span>${l.przesiadki ? `przesiadki: ${l.przesiadki}` : 'bez przesiadek'}</span><span>${l.linia}</span></div>
      <div class="zmapa"><div class="dojazd">${dojazd(m)}</div><button type="button" class="okragly mapka" data-mapa="${l.id}" aria-label="Pokaż na mapie: ${m.miasto}">🗺️</button></div>
      <div class="pogoda" data-id="${l.id}">${pg ? opisPogody(pg) : html`<small>Sprawdzam pogodę…</small>`}</div>
      ${linkOferty(l)}
    </div>
    <div class="odcinek"><div><span class="cena">${cenaTxt(l)}</span><small>w obie strony, za osobę${l.inne?.length ? `, +${l.inne.length} z innych lotnisk` : ''}</small>${podCena(l)}</div><button type="button" class="drugi" data-szcz="${l.id}">Zobacz</button></div>
  </article>`;
}
$('#kraje').addEventListener('click', (e) => {
  const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
  if (!k) f.kraje.clear(); else if (!f.kraje.delete(k)) f.kraje.add(k);
  ile = 24; rysuj(); $(`#kraje [data-k="${k}"]`)?.focus({ preventScroll: true });
});
$('#lista').addEventListener('click', (e) => {
  const u = e.target.closest('[data-ulub]'), s = e.target.closest('[data-szcz]'), mp = e.target.closest('[data-mapa]');
  if (u) {
    const k = u.dataset.ulub; if (!ulubione.delete(k)) ulubione.add(k);
    pamiec.zapisz('ulubione', [...ulubione]);
    document.querySelectorAll(`[data-ulub="${k}"]`).forEach((x) => { x.textContent = ulubione.has(k) ? '♥' : '♡'; x.setAttribute('aria-pressed', ulubione.has(k)); });
  }
  if (mp) { const m = loty.find((l) => l.id === mp.dataset.mapa).miejsce; ekran(() => otworz(html`<div class="wn"><h2>${m.emoji} ${m.miasto}</h2>${mapa(m)}</div>`)); }
  if (s) szczegoly(loty.find((l) => l.id === s.dataset.szcz));
});

// ---------- Szczegóły ----------
// Mapa Google wczytuje się dopiero po kliknięciu, wcześniej nic nie wysyłamy do Google.
// Szukamy po nazwie, bo wtedy Google stawia pinezkę i podpis.
const naMapie = (m) => encodeURIComponent(`${m.miasto.split(/ i |[/(]/)[0].replace(/ (Torp|Skavsta|Prestwick)|-Hahn/, '').trim()}, ${kraj(m.kraj)}`);
const mapa = (m) => html`<iframe class="mapa" title="Mapa: ${m.miasto}" src="https://www.google.com/maps?q=${naMapie(m)}&z=5&hl=pl&output=embed" referrerpolicy="no-referrer-when-downgrade"></iframe>
  <p><a href="https://www.google.com/maps/search/?api=1&query=${m.lat},${m.lon}" target="_blank" rel="noopener">Otwórz w Mapach Google</a></p>`;
const bezKresek = (d) => d.slice(2).replaceAll('-', '');
const porownaj = (l) => [
  ['Wizz Air', uWizz(l.z, l.do, l.od, l.doDnia)],
  ['Skyscanner', `https://www.skyscanner.pl/transport/loty/${l.z.toLowerCase()}/${l.do.toLowerCase()}/${bezKresek(l.od)}/${bezKresek(l.doDnia)}/`],
  ['Google Flights', `https://www.google.com/travel/flights?hl=pl&curr=PLN&q=${encodeURIComponent(`flights from ${l.z} to ${l.do} on ${l.od} through ${l.doDnia}`)}`],
];
const chipy = (l) => porownaj(l).map(([n, u]) => html`<a class="chip" href="${u}" target="_blank" rel="noopener">${n}</a>`);

// Linie, których cen nie mamy: wybór trasy i dat, a potem gotowe linki.
function inneLinie() {
  const cele = Object.values(MIASTA).filter((m) => !WYLOTY.some((w) => w[0] === m.iata)).sort((a, b) => a.miasto.localeCompare(b.miasto, 'pl'));
  const od = szukane.od, t = otworz(html`<div class="wn"><h2>Wizz Air i inne linie</h2><p>Wybierz trasę i daty, a potem stronę, na której chcesz sprawdzić cenę.</p>
    <div class="pola"><label>Skąd<select name="z">${WYLOTY.map(([k, n]) => html`<option value="${k}">${n}</option>`)}</select></label>
      <label>Dokąd<select name="do">${cele.map((m) => html`<option value="${m.iata}">${m.miasto} (${m.iata})</option>`)}</select></label>
      <label>Wylot<input type="date" name="od" min="${D.dzis()}" value="${D.dodaj(od, 14) <= szukane.do ? D.dodaj(od, 14) : od}"></label><label>Powrót<input type="date" name="doDnia"></label></div>
    <div class="rzad" id="il-linki"></div><p>Jeśli linia nie lata na tej trasie lub w tym dniu, jej strona to pokaże.</p></div>`);
  const pole = (n) => $(`[name="${n}"]`, t);
  pole('z').value = szukane.z[0]; pole('doDnia').value = D.dodaj(pole('od').value, szukane.min);
  const odswiez = () => {
    const a = pole('od').value, b = pole('doDnia');
    if (a) { b.min = a; if (!b.value || b.value < a) b.value = D.dodaj(a, szukane.min); }
    wstaw($('#il-linki', t), a && b.value ? chipy({ z: pole('z').value, do: pole('do').value, od: a, doDnia: b.value }) : html`<p>Podaj obie daty.</p>`);
  };
  $('.pola', t).addEventListener('change', odswiez); odswiez(); // nie na t, bo ono żyje dłużej niż ten ekran
}
$('#komunikat').addEventListener('click', (e) => { if (e.target.closest('[data-innelinie]')) ekran(inneLinie); });
const szczegoly = (l) => ekran(() => rysujSzczegoly(l));
function rysujSzczegoly(l) {
  const m = l.miejsce, mies = new Set([+l.od.slice(5, 7), +l.doDnia.slice(5, 7)]);
  const inne = loty.filter((x) => x.id !== l.id && x.miejsce.miasto === m.miasto && x.kraj === l.kraj).sort((a, b) => a.cena - b.cena).slice(0, 8);
  const imp = m.imprezy.filter((i) => i.miesiace.some((x) => mies.has(x)));
  const q = encodeURIComponent, nm = D.MIES[+l.od.slice(5, 7) - 1], rok = l.od.slice(0, 4);
  const t = otworz(html`<div class="duza" style="--k:${kolor(l)}"><span class="em" aria-hidden="true">${m.emoji}</span><div><h2>${m.miasto}</h2><p>${flaga(l.kraj)}${kraj(l.kraj)}</p></div></div>
  <div class="wn">
    <div class="naglowek"><div><span class="cena">${cenaTxt(l)}</span> <small>w obie strony, za osobę</small>${podCena(l)}</div>
      <div class="rzad">${kup(l)}<button type="button" class="drugi" data-sledz>🔔 Śledź cenę</button></div></div>
    <section><h3>Lot</h3>${przewoznik(l)}<div class="trasa"><span>Tam</span><span>${D.zDniem(l.od)}, ${nazwaLot(l.z)} → ${l.do}</span>${logo(l, l.tam)}<span>${D.godz(l.tam.wylot)}${l.tam.przylot ? `–${D.godz(l.tam.przylot)}` : ''}</span><span>Powrót</span><span>${D.zDniem(l.doDnia)}, ${l.do} → ${nazwaLot(l.z)}</span>${logo(l, l.powrot)}<span>${D.godz(l.powrot.wylot)}${l.powrot.przylot ? `–${D.godz(l.powrot.przylot)}` : ''}</span></div>
      <div class="fakty"><span>${l.przesiadki ? `przesiadki: ${l.przesiadki}` : 'bez przesiadek'}</span>${l.naMiejscu ? html`<span>${l.naMiejscu} godzin na miejscu</span>` : ''}<span>godziny lokalne</span></div>${[l.linia, l.tam.linia, l.powrot.linia].some((x) => STRONY[x]) ? html`<p>Link prowadzi na stronę główną linii, więc trasę i daty wpisz tam ręcznie.</p>` : ''}${l.laczony ? html`<p>To dwa osobne bilety u dwóch przewoźników. Kup oba tego samego dnia, bo zmiana jednego nie przesuwa drugiego.</p>` : ''}${linkOferty(l)}</section>
    ${inne.length ? html`<section><h3>Do tego miasta także</h3><div class="rzad">${inne.map((x) => html`<button type="button" class="chip" data-inny="${x.id}">${nazwaLot(x.z)} → ${x.do}, ${D.krotko(x.od)}, ${x.linia} <b>${cenaTxt(x)}</b></button>`)}</div></section>` : ''}
    <section class="gdzie"><div><h3>Z lotniska do centrum</h3><div class="dojazd">${dojazd(m)}</div>${m.czym ? html`<p>Komunikacją: ${m.czym}.</p>` : ''}
      <p><a href="https://www.google.com/maps/dir/?api=1&origin=${q(`${l.do} airport`)}&destination=${m.lat},${m.lon}&travelmode=transit" target="_blank" rel="noopener">Sprawdź trasę w Mapach Google</a></p></div>
      <div id="s-mapa"><button type="button" class="kafel" data-mapa><span aria-hidden="true">🗺️</span>Pokaż mapę: ${m.miasto}</button></div></section>
    <section><h3>Pogoda</h3><div id="s-pogoda"><p>Sprawdzam…</p></div></section>
    ${l.linia === 'Ryanair' || l.zrodlo === 'Przykład' ? html`<section><h3>Inne tanie terminy, ${l.linia}</h3><div id="s-terminy"><p>Szukam…</p></div></section>` : ''}
    <section><h3>Porównaj ceny gdzie indziej</h3><div class="rzad">${chipy(l)}</div><p>Linki otwierają się z wpisaną trasą i datami. Skyscanner i Google Flights tylko porównują ceny. Bilet kupuj na stronie linii, a nie u pośrednika z ich listy.</p></section>
    <section><h3>Tam jedną linią, powrót inną</h3><div class="rzad">${[['Tylko tam', l.z, l.do, l.od], ['Tylko powrót', l.do, l.z, l.doDnia]].map(([n, a, b, d]) => html`<a class="chip" href="https://www.google.com/travel/flights?hl=pl&curr=PLN&q=${q(`one way flights from ${a} to ${b} on ${d}`)}" target="_blank" rel="noopener">${n}: ${a} → ${b}, ${D.krotko(d)}</a>`)}</div><p>Google Flights pokaże loty wszystkich linii w jedną stronę. Dwa bilety u różnych przewoźników bywają tańsze.</p></section>
    <section><h3>Co zobaczyć</h3>${m.atrakcje.length ? html`<ul class="lis">${m.atrakcje.map((a) => html`<li><a href="https://www.google.com/search?q=${q(`${a} ${m.miasto}`)}" target="_blank" rel="noopener">${a}</a></li>`)}</ul>` : ''}<div id="s-atr"></div></section>
    <section><h3>Imprezy i wydarzenia</h3>${imp.length ? html`<ul class="lis">${imp.map((i) => html`<li>${i.nazwa}</li>`)}</ul><p>To imprezy, które zwykle odbywają się w miesiącu Twojego wyjazdu. Dokładną datę sprawdź przed zakupem.</p>` : html`<p>Nie mam w bazie dużej imprezy w tym terminie.</p>`}
      <p><a href="https://www.google.com/search?q=${q(`wydarzenia koncerty ${m.miasto} ${nm} ${rok}`)}" target="_blank" rel="noopener">Poszukaj koncertów i wydarzeń: ${nm} ${rok}</a></p></section>
  </div>`);
  $('[data-mapa]', t).addEventListener('click', () => { wstaw($('#s-mapa', t), mapa(m)); $('iframe', t).focus(); });
  t.querySelectorAll('[data-inny]').forEach((b) => b.addEventListener('click', () => szczegoly(loty.find((x) => x.id === b.dataset.inny))));
  $('[data-sledz]', t).addEventListener('click', () => oknoSledzenia({ ...szukane, z: [l.z], cel: l.do }, `${nazwaLot(l.z)} → ${m.miasto}`, l.cena));
  pogoda(l).then((x) => { const el = $('#s-pogoda', t); if (el) wstaw(el, x?.dni ? html`<div class="dnip">${x.dni.map((d) => html`<div>${D.zDniem(d.data)}<em>${ikonaPogody({ max: d.max, chmury: d.chmury, deszcz: d.opad >= 1 ? 1 : 0 })}</em><b>${Math.round(d.max)}°</b> / ${Math.round(d.min)}°<br>☁️ ${Math.round(d.chmury)}%<br>☔ ${d.opad} mm</div>`)}</div>` : html`<div class="pogoda">${opisPogody(x)}</div>${x ? html`<p>Do wyjazdu jest ponad dwa tygodnie, więc to średnia z trzech ostatnich lat. Prognoza pojawi się bliżej wylotu.</p>` : ''}`); });
  const tt = $('#s-terminy', t);
  if (tt) terminy({ ...szukane, z: [l.z], cel: l.do }).then((w) => tt.isConnected && wstaw(tt, w.terminy.length ? html`<div class="terminy">${w.terminy.map((x) => { const s = html`<span>${D.zDniem(x.od)} – ${D.zDniem(x.do)}</span><b>${zl(x.cena)}</b>`; return bezp(x.link) ? html`<a class="termin" href="${x.link}" target="_blank" rel="noopener">${s}</a>` : html`<div class="termin">${s}</div>`; })}</div>` : html`<p>W tym okresie nie ma innych dat.</p>`)).catch((e) => tt.isConnected && wstaw(tt, html`<p>${e.message}</p>`));
  atrakcje(m).then((a) => { const el = $('#s-atr', t); if (el && a.length) wstaw(el, html`<p>Najbardziej znane miejsca w okolicy według Wikipedii:</p><div class="atr">${a.map((x) => html`<a href="${bezp(x.link)}" target="_blank" rel="noopener"><img src="${bezp(x.foto)}" alt="" loading="lazy">${x.nazwa}<small>${x.opis}</small></a>`)}</div>`); }).catch(() => {});
}

// ---------- Zaskocz mnie ----------
$('#losuj').addEventListener('click', () => {
  const w = przefiltruj(loty, f).sort((a, b) => punkty(b, znanaPogoda(b)) - punkty(a, znanaPogoda(a))).slice(0, 15);
  if (!w.length) { toast('Najpierw poluzuj filtry.'); return; }
  const cel = w[Math.floor(Math.random() * w.length)], b = $('#losuj'), napis = b.textContent;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { szczegoly(cel); return; }
  b.disabled = true; let i = 0;
  const t = setInterval(() => {
    const l = w[Math.floor(Math.random() * w.length)]; b.textContent = `${l.miejsce.emoji} ${l.miejsce.miasto}`;
    if (++i > 11) { clearInterval(t); b.disabled = false; b.textContent = napis; szczegoly(cel); }
  }, 90);
});

// ---------- Śledzenie i powiadomienia ----------
$('#sledz').addEventListener('click', () => {
  const kraje = f.kraje.size ? [...f.kraje] : [...aktywneKraje()];
  const najt = przefiltruj(loty, { kraje: f.kraje }).reduce((a, l) => Math.min(a, l.cena), Infinity);
  const gdzie = f.kraje.size ? [...f.kraje].slice(0, 3).map(kraj).join(', ') + (f.kraje.size > 3 ? ' i inne' : '') : 'cała Europa';
  oknoSledzenia({ ...szukane, kraje }, `${gdzie}, ${szukane.ruchome ? '3 najbliższe miesiące' : `${D.krotko(szukane.od)} – ${D.krotko(szukane.do)}`}`, Number.isFinite(najt) ? najt : null);
});
const oknoSledzenia = (...a) => ekran(() => rysujSledzenie(...a));
function rysujSledzenie(kryteria, opis, cena) {
  const t = otworz(html`<form class="wn"><h2>Śledź cenę</h2><p><b>${opis}</b>${cena ? `, teraz od ${zl(cena)}` : ''}. Sprawdzam ceny co 4 godziny.${kryteria.ruchome ? ' Zakres dat codziennie przesuwa się sam.' : ''}</p>
    <label>Daj znać, gdy cena spadnie do (zł)<input type="number" id="cel-ceny" inputmode="numeric" min="1" max="99999" value="${cena ? Math.max(1, Math.floor(cena * 0.85 / 10) * 10) : ''}"></label>
    <p>Gdy zostawisz puste pole, powiadomię Cię o spadku o co najmniej 10%.</p><p class="blad" role="alert"></p>
    <button class="glowny">Włącz śledzenie</button></form>`);
  $('form', t).addEventListener('submit', async (e) => {
    e.preventDefault(); const b = $('.glowny', t), v = $('#cel-ceny', t).value; b.disabled = true; $('.blad', t).textContent = '';
    try { await wyslij('alert', { kryteria, opis, cena_max: v ? +v : null, cena_startowa: cena }); await odswiezKonto(); if (t.isConnected && $('form', t)) panelAlertow(true); toast('Śledzę! Dam znać, gdy będzie taniej.'); }
    catch (x) { b.disabled = false; $('.blad', t).textContent = x.message; }
  });
}
async function odswiezKonto() {
  try { konto = await moje(); } catch { return; }
  const n = konto.powiadomienia.filter((x) => !x.przeczytane).length;
  $('#licznik').hidden = !n; $('#licznik').textContent = n;
}
const panelAlertow = (zamiast) => ekran(rysujAlerty, zamiast);
function rysujAlerty() {
  const pushOk = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !DEMO;
  const ios = /iPhone|iPad/.test(navigator.userAgent);
  const t = otworz(html`<div class="wn"><h2>Moje oferty</h2>
    <section><h3>Powiadomienia</h3><div class="stos">${konto.powiadomienia.length ? konto.powiadomienia.map((x) => html`<div class="wpis ${x.przeczytane ? '' : 'nowe'}"><div><b>${x.tresc.tytul}</b><p>${x.tresc.tekst}</p></div>${bezp(x.tresc.link) ? html`<a class="drugi" href="${(x.tresc.lot && (x.tresc.lot.laczony ? linkTam(x.tresc.lot) : linkCaly(x.tresc.lot))) || x.tresc.link}" target="_blank" rel="noopener">Zobacz</a>` : ''}</div>`) : html`<p>Jeszcze nic nie potaniało. Tu pojawią się okazje.</p>`}</div></section>
    <section><h3>Śledzone</h3><div class="stos">${konto.alerty.length ? konto.alerty.map((a) => html`<div class="wpis"><div><b>${a.opis}</b><p>${a.aktywny ? (a.cena_max ? `Czekam na ${zl(a.cena_max)}` : 'Czekam na spadek o 10%') : 'Termin minął'}${a.ostatnia_cena ? `, ostatnio ${zl(a.ostatnia_cena)}` : ''}</p></div><button type="button" class="drugi" data-usun="${a.id}" aria-label="Przestań śledzić: ${a.opis}">Usuń</button></div>`) : html`<p>Wyszukaj loty i kliknij „Śledź”, a będę pilnować ceny.</p>`}</div></section>
    <section><h3>Gdzie dawać znać</h3>
      <label class="przelacznik"><input type="checkbox" checked disabled><i></i>W aplikacji (zawsze)</label><br>
      <label class="przelacznik"><input type="checkbox" id="push" ${konto.push ? new Surowe('checked') : ''} ${pushOk ? '' : new Surowe('disabled')}><i></i>Na ekranie telefonu lub komputera</label><br>
      ${pushOk || DEMO ? '' : html`<p>${ios ? 'Na iPhonie najpierw dodaj aplikację do ekranu początkowego (Udostępnij, potem „Do ekranu początkowego”) i otwórz ją stamtąd.' : 'Ta przeglądarka nie obsługuje takich powiadomień.'}</p>`}
      <label class="przelacznik"><input type="checkbox" disabled><i></i>Mailem (wkrótce)</label></section></div>`);
  t.querySelectorAll('[data-usun]').forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true; try { await wyslij('usun-alert', { id: b.dataset.usun }); await odswiezKonto(); if (b.isConnected) rysujAlerty(); } catch (e) { b.disabled = false; toast(e.message); }
  }));
  $('#push', t).addEventListener('change', async (e) => {
    const el = e.target; el.disabled = true;
    try { await ustawPush(el.checked); konto.push = el.checked; toast(el.checked ? 'Powiadomienia na ekranie włączone.' : 'Powiadomienia na ekranie wyłączone.'); }
    catch (x) { el.checked = !el.checked; toast(x.message); }
    el.disabled = false;
  });
  if (konto.powiadomienia.some((x) => !x.przeczytane)) wyslij('przeczytane', {}).then(() => { konto.powiadomienia.forEach((x) => { x.przeczytane = true; }); $('#licznik').hidden = true; }).catch(() => {});
}
async function ustawPush(wlacz) {
  const r = await navigator.serviceWorker.ready;
  if (!wlacz) { await wyslij('push', { wlacz: false }); await (await r.pushManager.getSubscription())?.unsubscribe(); return; }
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('Przeglądarka blokuje powiadomienia. Zezwól na nie w ustawieniach strony.');
  const { klucz } = await kluczPush();
  const k = Uint8Array.from(atob(klucz.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const sub = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
  await wyslij('push', { wlacz: true, sub: sub.toJSON() });
}
$('#dzwonek').addEventListener('click', async () => { await odswiezKonto(); panelAlertow(); });

// ---------- Ikona na pulpicie ----------
// Chrome i Edge same zgłaszają, że można zainstalować (zdarzenie), reszta przeglądarek dostaje krótką instrukcję.
const wApce = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
const instaluj = $('#instaluj');
let propozycja = null;
instaluj.textContent = ios || android ? '📲 Dodaj ikonę na telefon' : '🖥️ Zainstaluj na pulpicie';
instaluj.hidden = wApce || pamiec.czytaj('zainstalowana', false);
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); propozycja = e; pamiec.zapisz('zainstalowana', false); instaluj.hidden = wApce; });
window.addEventListener('appinstalled', () => { propozycja = null; pamiec.zapisz('zainstalowana', true); instaluj.hidden = true; toast('Gotowe! Ikona z samolotem jest już u Ciebie.'); });
function jakZainstalowac() {
  if (ios) return ['Na iPhonie i iPadzie', ['Dotknij ikony udostępniania (kwadrat ze strzałką w górę).', 'Wybierz „Do ekranu początkowego”.', 'Dotknij „Dodaj”.']];
  if (android) return ['Na telefonie z Androidem', ['Otwórz menu przeglądarki (trzy kropki albo trzy kreski).', 'Wybierz „Dodaj do ekranu głównego” albo „Zainstaluj aplikację”.', 'Potwierdź.']];
  if (/Edg\//.test(ua)) return ['W Edge', ['Kliknij trzy kropki w prawym górnym rogu.', 'Wybierz „Aplikacje”, a potem „Zainstaluj tę witrynę jako aplikację”.', 'Kliknij „Zainstaluj” i zaznacz skrót na pulpicie.']];
  if (/Chrome\//.test(ua)) return ['W Chrome', ['Kliknij trzy kropki w prawym górnym rogu.', 'Wybierz „Przesyłaj, zapisuj i udostępniaj”, a potem „Zainstaluj stronę jako aplikację”.', 'Kliknij „Zainstaluj”.']];
  if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Firefox/.test(ua)) return ['W Safari', ['Otwórz menu „Plik”.', 'Wybierz „Dodaj do Docka”.', 'Kliknij „Dodaj”.']];
  return ['Otwórz stronę w Chrome albo Edge', ['Skopiuj adres przyciskiem poniżej.', 'Wklej go w Chrome albo Edge.', 'Kliknij tam ten sam przycisk „Zainstaluj na pulpicie”.']];
}
instaluj.addEventListener('click', async () => {
  if (propozycja) { const e = propozycja; propozycja = null; e.prompt(); await e.userChoice.catch(() => {}); return; }
  const [gdzie, kroki] = jakZainstalowac(), url = new URL('./', location.href).href;
  ekran(() => {
    const t = otworz(html`<div class="wn"><h2>Ikona Tanie latanie</h2><h3>${gdzie}</h3><ol class="lis">${kroki.map((k) => html`<li>${k}</li>`)}</ol>
      ${!ios && !android && /Chrome\//.test(ua) ? html`<p>Jeśli zamiast tego widzisz „Otwórz w aplikacji”, aplikacja jest już zainstalowana i znajdziesz ją w menu Start. Zwykłą ikonę na pulpicie zrobi też „Utwórz skrót” w tym samym menu.</p>` : ''}
      <button type="button" class="drugi" data-kopiuj>Skopiuj adres strony</button></div>`);
    $('[data-kopiuj]', t).addEventListener('click', () => navigator.clipboard.writeText(url).then(() => toast('Adres skopiowany.'), () => toast(url)));
  });
});

// ---------- Start ----------
rysujFormularz();
wstaw($('#komunikat'), html`<div class="start">${[['🧳', 'Krótkie wypady', 'Od jednego dnia do trzech tygodni, zawsze z lotem powrotnym.'], ['🚌', 'Bez niespodzianek', 'Od razu widać, ile zajmie dojazd z lotniska do centrum.'], ['☀️', 'Pogoda na miejscu', 'Temperatura, chmury i deszcz na czas Twojego pobytu.']].map(([e, a, b]) => html`<div class="info"><h3>${e} ${a}</h3><p>${b}</p></div>`)}</div>`);
okazje().then(({ okazje: o }) => {
  if (o.length) wstaw($('#okazje'), html`<h2>Świeże okazje z Fly4free</h2><div class="stos">${o.slice(0, 6).map((x) => html`<a class="wpis okazja" href="${bezp(x.link)}" target="_blank" rel="noopener"><b>${x.tytul}</b><span aria-hidden="true">↗</span></a>`)}</div>`);
  else if (!DEMO) wstaw($('#okazje'), html`<h2>Okazje z sieci</h2><a class="wpis okazja" href="https://www.fly4free.pl/" target="_blank" rel="noopener"><b>Zobacz dzisiejsze okazje na Fly4free</b><span aria-hidden="true">↗</span></a>`);
}).catch(() => {});
if ('serviceWorker' in navigator && !DEMO) navigator.serviceWorker.register('sw.js').catch(() => {});
odswiezKonto().then(() => { if (location.hash === '#alerty') panelAlertow(); });
setInterval(() => document.visibilityState === 'visible' && odswiezKonto(), 600000);
// Apka bywa otwarta całymi dniami (zwłaszcza zainstalowana), więc po powrocie do niej sprawdzamy, czy wyszła nowa wersja.
async function sprawdzWersje(naStarcie = false) {
  if (WERSJA === 'robocza' || document.visibilityState !== 'visible') return;
  const x = await fetch('wersja.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (x?.wersja && x.wersja !== WERSJA) {
    // Zaraz po otwarciu odświeżamy sami (raz na wersję), później tylko proponujemy, żeby nie przerywać oglądania.
    if (naStarcie && sessionStorage.getItem('wersja') !== x.wersja) { sessionStorage.setItem('wersja', x.wersja); location.reload(); return; }
    $('#nowa').textContent = `Jest nowa wersja ${x.wersja}. Odśwież`; $('#nowa').hidden = false;
  }
}
$('#wersja').textContent = `wersja ${WERSJA}`;
sprawdzWersje(true);
$('#nowa').addEventListener('click', () => location.reload());
document.addEventListener('visibilitychange', () => sprawdzWersje());
setInterval(() => sprawdzWersje(), 600000);
if (adres.get('z') && p.z.length) start();
