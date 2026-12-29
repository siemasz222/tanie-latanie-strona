// Regiony świata. Żeby dodać nowy: dopisz kraje, ustaw `aktywny: true`
// i (opcjonalnie) uzupełnij miasta w miasta.js. Reszta aplikacji czyta tylko tę listę.
export const REGIONY = [
  { id: 'europa', nazwa: 'Europa', emoji: '🇪🇺', aktywny: true,
    kraje: 'AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS SE SI SK SM UA XK'.split(' ') },
  { id: 'bliski-wschod', nazwa: 'Turcja, Kaukaz i Bliski Wschód', emoji: '🕌', aktywny: false,
    kraje: 'TR GE AM AZ IL JO LB AE QA OM SA'.split(' ') },
  { id: 'afryka', nazwa: 'Afryka', emoji: '🐪', aktywny: false,
    kraje: 'MA TN EG CV SN'.split(' ') },
];
export const aktywneKraje = () => new Set(REGIONY.filter((r) => r.aktywny).flatMap((r) => r.kraje));
