export const MIES = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
export const MIES_K = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
export const DNI_K = ['nd.', 'pn.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'];
const DZ = 86400000;
const ms = (d) => Date.parse(`${d}T00:00:00Z`);
export const iso = (t) => new Date(t).toISOString().slice(0, 10);
export const dodaj = (d, n) => iso(ms(d) + n * DZ);
export const roznica = (a, b) => Math.round((ms(b) - ms(a)) / DZ);
export const dzienTyg = (d) => new Date(ms(d)).getUTCDay();
export const dzis = () => { const t = new Date(); return iso(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())); };
// rok dopisujemy przy datach odległych, żeby „29 gru” za rok nie wyglądało jak dziś
export const krotko = (d) => `${+d.slice(8, 10)} ${MIES_K[+d.slice(5, 7) - 1]}${roznica(dzis(), d) > 300 ? ` ${d.slice(0, 4)}` : ''}`;
export const zDniem = (d) => `${DNI_K[dzienTyg(d)]} ${krotko(d)}`;
export const godz = (dt) => dt.slice(11, 16);
export const dni = (n) => (n === 1 ? '1 dzień' : `${n} dni`);
export function czas(min) {
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`;
}
