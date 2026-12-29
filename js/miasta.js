// Ręcznie przygotowana baza kierunków. Odległości i czasy są ORIENTACYJNE (bez korków).
// IATA | miasto | emoji | środek miasta | km drogą | autem min | komunikacją min | czym dojechać | atrakcje | imprezy (miesiące:nazwa)
const SUROWE = `
BGY|Bergamo i Mediolan|🍕|45.6983,9.6773|6|12|20|autobus ATB nr 1; do Mediolanu ok. 60 min autokarem|Górne miasto Città Alta;Mury weneckie;Katedra w Mediolanie (ok. 50 km)|6:Festiwal Donizettiego nocą;12:Jarmarki bożonarodzeniowe
MXP|Mediolan|👗|45.4642,9.1900|50|50|55|pociąg Malpensa Express|Katedra Duomo i jej dach;Galeria Vittorio Emanuele II;Kanały Navigli wieczorem|2,9:Tydzień Mody;4:Targi designu Salone del Mobile;12:Targ Oh Bej! Oh Bej!
LIN|Mediolan|👗|45.4642,9.1900|8|20|15|metro M4|Katedra Duomo i jej dach;Galeria Vittorio Emanuele II;Kanały Navigli wieczorem|2,9:Tydzień Mody;4:Targi designu Salone del Mobile;12:Targ Oh Bej! Oh Bej!
CIA|Rzym|🏛️|41.9009,12.5020|15|30|45|autobus do dworca Termini|Koloseum i Forum Romanum;Fontanna di Trevi;Zatybrze wieczorem|4:Urodziny Rzymu (21 kwietnia);6,7,8:Letnie koncerty w Termach Karakalli
FCO|Rzym|🏛️|41.9009,12.5020|31|45|35|pociąg Leonardo Express|Koloseum i Forum Romanum;Fontanna di Trevi;Zatybrze wieczorem|4:Urodziny Rzymu (21 kwietnia);6,7,8:Letnie koncerty w Termach Karakalli
NAP|Neapol|🌋|40.8518,14.2681|7|18|25|autobus Alibus|Pompeje;Podziemia Neapolu;Spacer nabrzeżem Lungomare|5:Maj zabytków Maggio dei Monumenti;9:Święto San Gennaro;12:Szopki na San Gregorio Armeno
BLQ|Bolonia|🍝|44.4949,11.3426|7|17|15|kolejka Marconi Express|Dwie Wieże;Portyki do San Luca;Targ Quadrilatero|6,7:Kino pod chmurką Il Cinema Ritrovato;11:Święto czekolady Cioccoshow
VCE|Wenecja|🎭|45.4380,12.3350|13|20|25|autobus na Piazzale Roma|Plac św. Marka;Most Rialto;Kolorowa wyspa Burano|1,2:Karnawał wenecki;7:Festa del Redentore;8,9:Festiwal filmowy
TSF|Treviso i Wenecja|🎭|45.6669,12.2430|4|10|15|autobus nr 6; do Wenecji ok. 40-70 min autokarem|Kanały Treviso;Wenecja na jeden dzień;Prosecco na wzgórzach|1,2:Karnawał wenecki;7:Festa del Redentore w Wenecji
PSA|Piza|🗼|43.7160,10.3966|3|8|10|kolejka PisaMover|Krzywa Wieża;Campo dei Miracoli;Florencja pociągiem (ok. 1 h)|6:Luminara di San Ranieri (16 czerwca)
FLR|Florencja|🎨|43.7696,11.2558|7|18|22|tramwaj T2|Galeria Uffizi;Kopuła Brunelleschiego;Zachód słońca z Piazzale Michelangelo|4:Scoppio del Carro w Wielkanoc;6:Calcio Storico
TRN|Turyn|🍫|45.0703,7.6869|16|28|45|autobus albo pociąg|Mole Antonelliana;Muzeum Egipskie;Kawiarnie z bicerinem|11:Festiwal jazzowy i filmowy;12,1:Luci d'Artista
BRI|Bari|🐙|41.1171,16.8719|11|20|20|pociąg Ferrotramviaria|Stare miasto Bari Vecchia;Polignano a Mare;Domki trulli w Alberobello|5:Święto św. Mikołaja
BDS|Brindisi i Salento|🏖️|40.6327,17.9418|6|12|20|autobus miejski|Barokowe Lecce;Plaże Salento;Ostuni, białe miasto|8:Notte della Taranta w regionie
CTA|Katania|🌋|37.5079,15.0830|6|15|20|autobus Alibus|Etna;Targ rybny La Pescheria;Taormina|2:Święto św. Agaty (3-5 lutego)
PMO|Palermo|🍋|38.1157,13.3615|31|35|50|pociąg albo autobus|Kaplica Palatyńska;Targ Ballarò;Plaża Mondello|7:Święto św. Rozalii (14-15 lipca)
TPS|Trapani|⛵|38.0176,12.5140|16|22|30|autobus AST|Erice na wzgórzu;Saliny z wiatrakami;Wyspa Favignana|9:Cous Cous Fest w San Vito Lo Capo
CAG|Cagliari|🦩|39.2238,9.1217|8|15|10|pociąg|Dzielnica Castello;Plaża Poetto;Flamingi w Molentargius|5:Sagra di Sant'Efisio (1 maja)
AHO|Alghero|🐚|40.5580,8.3190|10|15|25|autobus miejski|Katalońska starówka;Grota Neptuna;Plaża Maria Pia|6:Święto św. Jana
OLB|Olbia|🏝️|40.9236,9.4964|4|10|15|autobus miejski|Costa Smeralda;Archipelag La Maddalena;Porto Cervo|5:Święto San Simplicio
PSR|Pescara|🌊|42.4618,14.2161|5|12|15|autobus miejski|Długa piaszczysta plaża;Costa dei Trabocchi;Stare miasto|7:Pescara Jazz
RMI|Rimini|🏖️|44.0678,12.5695|7|15|20|autobus nr 9|Szeroka plaża;Most Tyberiusza;San Marino na pół dnia|7:Notte Rosa
VRN|Werona|💘|45.4384,10.9916|12|18|20|autobus lotniskowy|Arena di Verona;Dom Julii;Jezioro Garda|2:Verona in Love;6,7,8:Opera w Arenie
BCN|Barcelona|🦎|41.3874,2.1686|15|25|35|Aerobús albo metro|Sagrada Família;Park Güell;Plaża Barceloneta|4:Sant Jordi (23 kwietnia);6:Primavera Sound;9:La Mercè
GRO|Girona i Costa Brava|🌸|41.9794,2.8214|13|18|30|autokar Sagalés|Starówka i mury;Plaże Costa Brava;Barcelona pociągiem|5:Festiwal kwiatów Temps de Flors
MAD|Madryt|💃|40.4168,-3.7038|15|25|35|metro linia 8|Muzeum Prado;Park Retiro;Tapas w La Latina|5:San Isidro;6,7:Madrid Pride;1:Orszak Trzech Króli
AGP|Malaga|☀️|36.7213,-4.4214|9|17|15|pociąg Cercanías C1|Alcazaba;Muzeum Picassa;Caminito del Rey|3,4:Semana Santa;8:Feria de Málaga
ALC|Alicante|🌴|38.3452,-0.4810|11|17|25|autobus C6|Zamek Santa Bárbara;Plaża Postiguet;Wyspa Tabarca|6:Hogueras de San Juan
VLC|Walencja|🍊|39.4699,-0.3763|10|18|25|metro linie 3 i 5|Miasto Sztuki i Nauki;Targ Mercado Central;Plaża Malvarrosa|3:Las Fallas;7:Gran Fira de València
SVQ|Sewilla|🌹|37.3891,-5.9845|10|18|35|autobus EA|Plac Hiszpański;Alkazar;Flamenco w Trianie|4:Feria de Abril;3,4:Semana Santa
PMI|Palma de Mallorca|🏝️|39.5696,2.6502|10|15|25|autobus A1|Katedra La Seu;Serra de Tramuntana;Plaża Es Trenc|1:Sant Sebastià;6:Noc św. Jana
IBZ|Ibiza|🎧|38.9067,1.4206|8|13|20|autobus L10|Dalt Vila;Zachód słońca w San Antonio;Formentera|5,6:Otwarcia klubów;10:Zamknięcia klubów
SDR|Santander|🏄|43.4623,-3.8100|6|10|15|autobus lotniskowy|Plaża El Sardinero;Pałac Magdalena;Centrum Botín|7:Semana Grande
BIO|Bilbao|🎨|43.2630,-2.9350|12|15|20|autobus A3247|Muzeum Guggenheima;Pintxos w Casco Viejo;San Juan de Gaztelugatxe|7:Bilbao BBK Live;8:Aste Nagusia
TFS|Teneryfa Południowa|🌋|28.0522,-16.7170|18|18|35|autobus TITSA do Los Cristianos|Wulkan Teide;Wąwóz Masca;Plaże Los Cristianos|2,3:Karnawał w Santa Cruz
LPA|Gran Canaria|🏜️|28.1235,-15.4363|22|22|35|autobus Global nr 60|Wydmy Maspalomas;Dzielnica Vegueta;Plaża Las Canteras|2,3:Karnawał w Las Palmas
FUE|Fuerteventura|🪁|28.5004,-13.8627|6|10|15|autobus nr 3|Wydmy Corralejo;Plaża Cofete;Wyspa Lobos|11:Festiwal latawców w Corralejo
ACE|Lanzarote|🌋|28.9630,-13.5477|6|10|20|autobus nr 22 i 23|Park Timanfaya;Jameos del Agua;Winnice La Geria|2,3:Karnawał w Arrecife
LIS|Lizbona|🚋|38.7223,-9.1393|8|18|30|metro linia czerwona|Alfama i tramwaj 28;Wieża Belém;Sintra|6:Santo António i festyny w Alfamie
OPO|Porto|🍷|41.1496,-8.6110|14|22|32|metro linia E|Piwnice wina w Gaia;Most Ludwika I;Dzielnica Ribeira|6:São João (23 czerwca);6:Primavera Sound Porto
FAO|Faro i Algarve|🐬|37.0194,-7.9322|7|12|20|autobus nr 16|Laguna Ria Formosa;Klify w Lagos;Jaskinia Benagil|8:Festival do Marisco w Olhão
FNC|Funchal (Madera)|🌺|32.6496,-16.9086|18|22|40|Aerobus|Wędrówki lewadami;Pico do Arieiro;Ogrody Monte|4,5:Święto Kwiatów;12:Sylwestrowe fajerwerki
STN|Londyn|🎡|51.5074,-0.1278|64|75|55|pociąg Stansted Express|British Museum;Targ Borough;Spacer South Bankiem|8:Karnawał Notting Hill;12:Winter Wonderland;6:Trooping the Colour
LTN|Londyn|🎡|51.5074,-0.1278|55|65|50|kolejka DART i pociąg|British Museum;Targ Borough;Spacer South Bankiem|8:Karnawał Notting Hill;12:Winter Wonderland;6:Trooping the Colour
LGW|Londyn|🎡|51.5074,-0.1278|47|75|40|pociąg do Victoria|British Museum;Targ Borough;Spacer South Bankiem|8:Karnawał Notting Hill;12:Winter Wonderland;6:Trooping the Colour
LHR|Londyn|🎡|51.5074,-0.1278|27|55|45|Elizabeth line|British Museum;Targ Borough;Spacer South Bankiem|8:Karnawał Notting Hill;12:Winter Wonderland;6:Trooping the Colour
MAN|Manchester|🐝|53.4808,-2.2426|15|25|22|pociąg|Northern Quarter;Biblioteka Johna Rylandsa;Stadiony piłkarskie|6:Parklife;8:Manchester Pride
LPL|Liverpool|🎸|53.4084,-2.9916|13|25|35|autobus 500 albo 86|Muzeum Beatlesów;Royal Albert Dock;Cavern Club|8:International Beatleweek;4:Grand National
BHX|Birmingham|🍛|52.4862,-1.8904|14|25|15|pociąg|Kanały;Świat Cadbury;Targ Bullring|11,12:Jarmark niemiecki
BRS|Bristol|🎈|51.4545,-2.5879|13|25|30|autobus Airport Flyer A1|Most Clifton;Murale Banksy'ego;SS Great Britain|8:Balloon Fiesta
LBA|Leeds|🏭|53.8008,-1.5491|13|25|40|autobus Flyer|Royal Armouries;Pasaże handlowe;York pociągiem|8:Leeds Festival
NCL|Newcastle|🌉|54.9783,-1.6178|11|18|25|metro Tyne and Wear|Most Milenijny;Wał Hadriana;Plaża Tynemouth|9:Great North Run
EDI|Edynburg|🏰|55.9533,-3.1883|13|25|30|tramwaj|Zamek;Wzgórze Arthur's Seat;Royal Mile|8:Festiwal Fringe;12:Hogmanay
GLA|Glasgow|🎶|55.8642,-4.2518|14|18|25|autobus 500|Muzeum Kelvingrove;Dzielnica West End;Jezioro Loch Lomond|1:Celtic Connections;7:TRNSMT
PIK|Glasgow Prestwick|🎶|55.8642,-4.2518|51|45|50|pociąg|Muzeum Kelvingrove;Dzielnica West End;Wybrzeże Ayrshire|1:Celtic Connections;7:TRNSMT
BFS|Belfast|🚢|54.5973,-5.9301|29|30|45|autobus 300|Muzeum Titanica;Grobla Olbrzyma;Murale|10,11:Festiwal Belfast International Arts
DUB|Dublin|☘️|53.3498,-6.2603|11|25|35|autobus 16, 41 albo Dublin Express|Trinity College i Księga z Kells;Temple Bar;Klify Howth|3:Dzień św. Patryka;6:Bloomsday
ORK|Cork|🧀|51.8985,-8.4756|7|15|25|autobus 226|English Market;Zamek Blarney;Kolorowe Cobh|10:Cork Jazz Festival
SNN|Shannon i Limerick|🏰|52.6638,-8.6267|24|25|45|autobus 343|Klify Moher;Zamek Króla Jana;Zamek Bunratty|5:Riverfest Limerick
BVA|Paryż|🗼|48.8566,2.3522|85|80|100|autokar Aérobus do Paryża|Wieża Eiffla;Luwr;Montmartre|6:Święto Muzyki (21 czerwca);7:Dzień Bastylii;10:Nuit Blanche
CDG|Paryż|🗼|48.8566,2.3522|32|50|45|RER B|Wieża Eiffla;Luwr;Montmartre|6:Święto Muzyki (21 czerwca);7:Dzień Bastylii
ORY|Paryż|🗼|48.8566,2.3522|18|40|35|metro linia 14|Wieża Eiffla;Luwr;Montmartre|6:Święto Muzyki (21 czerwca);7:Dzień Bastylii
MRS|Marsylia|⛵|43.2965,5.3698|26|28|35|autobus L091|Stary Port;Park Calanques;Dzielnica Le Panier|7:Dzień Bastylii nad portem
NCE|Nicea|🌊|43.7102,7.2620|7|17|25|tramwaj linia 2|Promenada Anglików;Wzgórze Zamkowe;Monako i Èze|2:Karnawał w Nicei;5:Grand Prix Monako
LYS|Lyon|🦁|45.7640,4.8357|28|32|35|Rhônexpress|Stare miasto i traboules;Bazylika Fourvière;Bistra bouchon|12:Święto Świateł;5:Nuits Sonores
GNB|Grenoble|⛷️|45.1885,5.7245|42|40|50|autobus lotniskowy|Kolejka na Bastille;Alpy na wyciągnięcie ręki;Muzeum Grenoble|3:Festiwal Detours de Babel
CRL|Bruksela|🧇|50.8503,4.3517|60|50|60|autokar Flibco do Bruksela-Midi|Grand Place;Atomium;Gofry i frytki|7:Ommegang;8:Dywan z kwiatów (lata parzyste);12:Winter Wonders
BRU|Bruksela|🧇|50.8503,4.3517|14|25|20|pociąg|Grand Place;Atomium;Gofry i frytki|7:Ommegang;8:Dywan z kwiatów (lata parzyste);12:Winter Wonders
EIN|Eindhoven|💡|51.4416,5.4697|8|15|25|autobus 400|Muzeum Van Abbe;Dzielnica Strijp-S;Szlak Van Gogha|11:Festiwal świateł GLOW;10:Dutch Design Week
AMS|Amsterdam|🚲|52.3676,4.9041|17|25|17|pociąg|Kanały i rowery;Muzeum Van Gogha;Dzielnica Jordaan|4:Dzień Króla (27 kwietnia);8:Pride na kanałach;10:Amsterdam Dance Event
CGN|Kolonia|⛪|50.9375,6.9603|16|18|15|kolejka S-Bahn|Katedra;Muzeum Czekolady;Most zakochanych|2:Karnawał;12:Jarmarki bożonarodzeniowe
NRN|Weeze i Düsseldorf|🍻|51.2277,6.7735|80|60|80|autokar albo autobus i pociąg|Starówka w Düsseldorfie;Wieża Rheinturm;Park w Xanten|2:Karnawał;12:Jarmarki bożonarodzeniowe
DUS|Düsseldorf|🍻|51.2277,6.7735|8|18|15|kolejka S-Bahn|Starówka;Wieża Rheinturm;Architektura MedienHafen|2:Karnawał;5:Dzień Japoński;7:Rheinkirmes
DTM|Dortmund|⚽|51.5136,7.4653|13|20|30|AirportExpress|Stadion Borussii;Muzeum Piłki;Dawne kopalnie|12:Jarmark z wielką choinką
HHN|Frankfurt-Hahn|🏙️|50.1109,8.6821|120|85|110|autokar Flibco|Wzgórze Römerberg;Wieża Main Tower;Dolina Mozeli|8:Museumsuferfest;12:Jarmark
FRA|Frankfurt|🏙️|50.1109,8.6821|13|18|15|kolejka S-Bahn|Römerberg;Main Tower;Muzea nad Menem|8:Museumsuferfest;10:Targi Książki;12:Jarmark
MUC|Monachium|🥨|48.1351,11.5820|38|38|42|kolejka S1 albo S8|Marienplatz;Ogród Angielski;Muzeum BMW|9,10:Oktoberfest;12:Jarmarki
FMM|Memmingen|🏔️|47.9838,10.1810|5|10|15|autobus miejski; Monachium ok. 80 min|Starówka;Zamek Neuschwanstein;Alpy Allgäu|7:Fischertag
NUE|Norymberga|🎁|49.4521,11.0767|6|15|13|metro U2|Zamek cesarski;Muzeum Zabawek;Starówka|12:Christkindlesmarkt;7:Bardentreffen
HAM|Hamburg|⚓|53.5511,9.9937|11|25|25|kolejka S1|Filharmonia Elbphilharmonie;Miniatur Wunderland;Speicherstadt|5:Urodziny portu;12:Jarmarki
BRE|Brema|🐴|53.0793,8.8017|4|12|15|tramwaj nr 6|Muzykanci z Bremy;Dzielnica Schnoor;Ratusz i Roland|10:Freimarkt
BER|Berlin|🐻|52.5200,13.4050|27|40|30|pociąg FEX|Wyspa Muzeów;East Side Gallery;Brama Brandenburska|2:Berlinale;5:Karnawał Kultur;10:Festiwal Świateł
VIE|Wiedeń|🎻|48.2082,16.3738|19|25|25|pociąg S7 albo Railjet|Pałac Schönbrunn;Katedra św. Szczepana;Prater|1,2:Sezon balów;11,12:Jarmarki;6:Donauinselfest
SZG|Salzburg|🎼|47.8095,13.0550|5|12|20|trolejbus|Twierdza Hohensalzburg;Dom Mozarta;Ogrody Mirabell|7,8:Festiwal Salzburski;12:Jarmark
BTS|Bratysława|🏰|48.1486,17.1077|9|17|25|autobus nr 61|Zamek;Most UFO;Ruiny Devína|9:Winobranie w okolicy;12:Jarmark
BUD|Budapeszt|♨️|47.4979,19.0402|22|32|40|autobus 100E|Termy Széchenyi;Baszta Rybacka;Ruin bary|8:Sziget;8:Święto św. Stefana (20 sierpnia);12:Jarmark
PRG|Praga|🍺|50.0755,14.4378|16|28|40|trolejbus 59 i metro|Most Karola;Hradczany;Stare Miasto|5:Praska Wiosna;12:Jarmarki
ZAD|Zadar|🌅|44.1194,15.2314|12|17|25|autobus Liburnija|Morskie Organy;Rzymskie forum;Wyspy Kornati|7,8:Pełnia księżyca i koncerty letnie
SPU|Split|⛵|43.5081,16.4402|24|30|40|autobus nr 37|Pałac Dioklecjana;Wzgórze Marjan;Wyspa Brač|7:Ultra Europe;7,8:Splitskie Lato
DBV|Dubrownik|🏰|42.6507,18.0944|21|28|35|autobus lotniskowy|Mury miejskie;Kolejka na Srđ;Wyspa Lokrum|7,8:Letni Festiwal;2:Święto św. Błażeja
ZAG|Zagrzeb|🎄|45.8150,15.9819|16|25|35|autobus lotniskowy|Górne Miasto;Muzeum Zerwanych Związków;Targ Dolac|12:Adwent w Zagrzebiu;6:INmusic
PUY|Pula|🏟️|44.8666,13.8496|7|12|15|autobus lotniskowy|Rzymski amfiteatr;Rovinj;Przylądek Kamenjak|7:Festiwal filmowy
LJU|Lublana|🐉|46.0569,14.5058|26|27|45|autobus|Smoczy Most;Zamek;Jezioro Bled|7,8:Festiwal Lublański;12:Jarmark
TGD|Podgorica|⛰️|42.4304,19.2594|12|17|30|pociąg albo taxi|Jezioro Szkoderskie;Monastyr Ostrog;Bar i wybrzeże|7:Sea Dance w regionie
TIV|Tivat i Kotor|⛵|42.4247,18.7712|8|13|25|autobus z głównej drogi|Mury Kotoru;Zatoka Kotorska;Perast|2:Karnawał w Kotorze;8:Bokeljska Noc
TIA|Tirana|🦅|41.3275,19.8187|17|28|35|autobus lotniskowy|Plac Skanderbega;Bunk'Art;Kolejka na Dajti|3:Dita e Verës (14 marca)
SKP|Skopje|🗿|41.9981,21.4254|22|25|35|autobus Vardar Express|Stary Bazar;Kanion Matka;Twierdza Kale|10:Skopje Jazz Festival
BEG|Belgrad|🎺|44.8125,20.4612|18|25|40|autobus 72 albo A1|Twierdza Kalemegdan;Kluby na rzece;Świątynia św. Sawy|8:Beer Fest;10:BITEF i jesień festiwali
SJJ|Sarajewo|☕|43.8563,18.4131|10|20|35|autobus i tramwaj|Baščaršija;Tunel Nadziei;Tor bobslejowy|8:Festiwal filmowy
SOF|Sofia|⛰️|42.6977,23.3219|10|20|25|metro linia 4|Sobór Newskiego;Góra Witosza;Monastyr Rilski|5:Dzień Kultury (24 maja)
BOJ|Burgas|🏖️|42.5048,27.4626|10|15|25|autobus nr 15|Nesebyr;Sozopol;Słoneczny Brzeg|8:Spirit of Burgas
VAR|Warna|🏖️|43.2141,27.9147|9|17|30|autobus nr 409|Park Morski;Kamienny Las;Złote Piaski|7,8:Letni festiwal
OTP|Bukareszt|🏛️|44.4268,26.1025|17|30|35|pociąg albo autobus 100|Pałac Parlamentu;Stare miasto Lipscani;Termy Therme|9:Festiwal Enescu (lata nieparzyste)
CLJ|Kluż-Napoka|🎪|46.7712,23.6236|9|20|30|autobus nr 5|Kopalnia soli Turda;Plac Unirii;Ogród Botaniczny|8:Untold;6:TIFF
RMO|Kiszyniów|🍇|47.0105,28.8638|14|22|40|trolejbus nr 30|Piwnice win Cricova;Orheiul Vechi;Park Centralny|10:Narodowy Dzień Wina
ATH|Ateny|🏛️|37.9838,23.7275|35|38|42|metro linia 3|Akropol;Dzielnica Plaka;Zachód słońca z Lykavittos|6,7,8:Festiwal Ateny-Epidauros
SKG|Saloniki|🥙|40.6401,22.9444|16|25|45|autobus 01X|Biała Wieża;Górne Miasto;Plaże Chalkidiki|11:Festiwal filmowy;9:Targi międzynarodowe
CHQ|Chania (Kreta)|🏝️|35.5138,24.0180|14|22|30|autobus KTEL|Port wenecki;Laguna Balos;Wąwóz Samaria|8:Festiwale wina na wyspie
HER|Heraklion (Kreta)|🏺|35.3387,25.1442|5|12|15|autobus miejski|Pałac w Knossos;Muzeum Archeologiczne;Spinalonga|7,8:Heraklion Summer Arts
RHO|Rodos|🏰|36.4349,28.2176|14|22|30|autobus KTEL|Miasto rycerzy;Lindos;Zatoka Anthony'ego Quinna|5:Medieval Rose Festival
CFU|Korfu|🫒|39.6243,19.9217|3|8|15|autobus nr 15|Stara Forteca;Paleokastritsa;Plaża Porto Timoni|4:Wielkanoc na Korfu
KGS|Kos|🚲|36.8932,27.2877|24|28|40|autobus KTEL|Asklepiejon;Rowerem wzdłuż morza;Wulkan Nisyros|7,8:Hippokrateia
JTR|Santoryn|🌅|36.4167,25.4315|6|13|15|autobus KTEL|Zachód słońca w Oia;Czerwona Plaża;Akrotiri|8:Ifestia
ZTH|Zakynthos|🐢|37.7879,20.8990|5|10|15|taxi (mało autobusów)|Zatoka Wraku z klifu;Żółwie w Laganas;Błękitne Groty|8:Święto św. Dionizego
MLA|Malta (Valletta)|🐴|35.8989,14.5146|8|18|30|autobus X4|Valletta;Błękitna Laguna na Comino;Mdina|2:Karnawał;4:Festiwal fajerwerków;10:Notte Bianca
PFO|Pafos|🏺|34.7754,32.4245|10|18|30|autobus 612|Mozaiki w Pafos;Skała Afrodyty;Półwysep Akamas|9:Paphos Aphrodite Festival
LCA|Larnaka|🦩|34.9182,33.6201|6|12|20|autobus 425|Promenada Finikoudes;Słone Jezioro;Agia Napa|6:Kataklysmos
ARN|Sztokholm|👑|59.3293,18.0686|40|38|20|Arlanda Express (taniej autokar, 45 min)|Gamla Stan;Muzeum Vasa;Archipelag|6:Midsommar;12:Święto Łucji;12:Nagrody Nobla
NYO|Sztokholm Skavsta|👑|59.3293,18.0686|105|75|80|autokar|Gamla Stan;Muzeum Vasa;Archipelag|6:Midsommar;12:Święto Łucji
GOT|Göteborg|🦐|57.7089,11.9746|24|25|30|autokar Flygbussarna|Park rozrywki Liseberg;Wyspy archipelagu;Dzielnica Haga|8:Way Out West;12:Święta w Lisebergu
MMX|Malmö|🌉|55.6050,13.0038|31|30|45|autokar|Turning Torso;Most nad Sundem;Kopenhaga pociągiem|8:Malmöfestivalen
CPH|Kopenhaga|🧜|55.6761,12.5683|9|20|15|metro M2|Nyhavn;Ogrody Tivoli;Christiania|6:Distortion;7:Jazz Festival;12:Święta w Tivoli
BLL|Billund i Legoland|🧱|55.7308,9.1153|3|6|10|autobus|Legoland;Lego House;Lalandia|12:Zima w Legolandzie
AAR|Aarhus|🌈|56.1629,10.2039|41|38|50|autobus lotniskowy|Tęczowa panorama ARoS;Den Gamle By;Plaże|8,9:Aarhus Festuge
OSL|Oslo|⛷️|59.9139,10.7522|50|42|23|pociąg|Opera, po której się chodzi;Muzeum Muncha;Park Vigelanda|3:Holmenkollen;5:Święto Narodowe (17 maja);8:Øya
TRF|Oslo Torp|⛷️|59.9139,10.7522|118|85|110|pociąg albo autokar|Opera, po której się chodzi;Muzeum Muncha;Park Vigelanda|3:Holmenkollen;5:Święto Narodowe (17 maja)
BGO|Bergen|🌧️|60.3913,5.3221|18|25|45|kolejka Bybanen|Nabrzeże Bryggen;Kolejka Fløibanen;Fiordy|5,6:Festspillene;11,12:Miasto z piernika
SVG|Stavanger|🥾|58.9700,5.7331|14|20|30|autobus Flybussen|Preikestolen;Stare miasto;Muzeum Ropy|7:Gladmat
TRD|Trondheim|⛪|63.4305,10.3951|33|32|40|autokar albo pociąg|Katedra Nidaros;Bakklandet;Twierdza|7,8:Olavsfest
TOS|Tromsø|🌌|69.6492,18.9553|5|10|15|autobus 40 albo 42|Zorza polarna;Katedra Arktyczna;Kolejka Fjellheisen|1:Festiwal filmowy TIFF;2:Tydzień Saamów
HEL|Helsinki|🧖|60.1699,24.9384|19|28|30|pociąg P albo I|Twierdza Suomenlinna;Sauny Löyly;Kościół w skale|8:Flow;1:Lux Helsinki
TKU|Turku|🏰|60.4518,22.2666|8|15|25|autobus nr 1|Zamek;Katedra;Archipelag|7:Ruisrock;6:Jarmark średniowieczny
KEF|Reykjavik|🌋|64.1466,-21.9426|50|43|50|autokar Flybus|Złoty Krąg;Błękitna Laguna;Hallgrímskirkja|11:Iceland Airwaves;6:Dzień Niepodległości
RIX|Ryga|🐱|56.9496,24.1052|11|20|30|autobus nr 22|Secesja na Alberta iela;Domy Bractwa Czarnogłowych;Targ Centralny|6:Noc Świętojańska Līgo;12:Jarmark
VNO|Wilno|⛪|54.6872,25.2797|6|14|20|autobus albo pociąg|Ostra Brama;Republika Zarzecza;Zamek w Trokach|3:Kaziuki;1:Festiwal świateł
KUN|Kowno|🏰|54.8985,23.9036|14|20|40|autobus 29G|Murale;Zamek;Modernizm z listy UNESCO|4:Kaunas Jazz;5:Dni Kowna
TLL|Tallinn|🏰|59.4370,24.7536|6|10|15|tramwaj albo autobus nr 2|Stare Miasto;Dzielnica Telliskivi;Wieża Toompea|7:Dni Starego Miasta i folk;12:Jarmark
BSL|Bazylea|🎨|47.5596,7.5886|6|15|20|autobus nr 50|Muzeum Sztuki;Katedra;Fondation Beyeler|2,3:Karnawał Basler Fasnacht;6:Art Basel;11:Herbstmesse
GVA|Genewa|⛲|46.2044,6.1432|5|15|7|pociąg|Fontanna Jet d'Eau;CERN;Stare miasto|12:Fête de l'Escalade
ZRH|Zurych|🍫|47.3769,8.5417|11|18|11|pociąg|Stare miasto;Góra Uetliberg;Muzeum czekolady Lindt|4:Sechseläuten;8:Street Parade
LUX|Luksemburg|🏰|49.6116,6.1319|7|15|25|tramwaj (za darmo)|Kazamaty Bock;Dzielnica Grund;Zamek Vianden|6:Święto Narodowe (23 czerwca);8,9:Schueberfouer
IST|Stambuł|🕌|41.0082,28.9784|45|50|60|metro M11 albo autokar Havaist|Hagia Sophia;Wielki Bazar;Rejs po Bosforze|4:Festiwal Tulipanów;7:Jazz Festival
SAW|Stambuł (Sabiha)|🕌|41.0082,28.9784|45|60|75|metro M4 albo autokar Havabus|Hagia Sophia;Wielki Bazar;Rejs po Bosforze|4:Festiwal Tulipanów;7:Jazz Festival
AYT|Antalya|🌴|36.8969,30.7133|13|22|35|tramwaj T1|Starówka Kaleiçi;Wodospady Düden;Teatr w Aspendos|9:Festiwal opery w Aspendos
RAK|Marrakesz|🐪|31.6295,-7.9811|6|15|25|autobus nr 19|Plac Dżamaa al-Fina;Ogród Majorelle;Góry Atlas|7:Festiwal sztuki ludowej
AGA|Agadir|🏄|30.4278,-9.5981|24|28|50|autobus albo taxi|Długa plaża;Surfing w Taghazout;Dolina Rajska|7:Timitar
FEZ|Fez|🏺|34.0181,-5.0078|14|22|40|autobus nr 16|Medyna;Garbarnie Chouara;Medresa Bou Inania|6:Festiwal muzyki sakralnej
AMM|Amman|🐫|31.9539,35.9106|33|38|55|autobus Sariyah|Cytadela;Petra;Morze Martwe|7:Festiwal w Dżarasz
TLV|Tel Awiw|🏖️|32.0853,34.7818|20|25|25|pociąg|Jafa;Plaże;Białe Miasto|6:Pride
EVN|Erywań|⛰️|40.1792,44.4991|13|22|30|autobus nr 201|Kaskada;Klasztor Geghard;Jezioro Sewan|10:Urodziny miasta Erebuni
TBS|Tbilisi|🍷|41.7151,44.8271|18|25|40|autobus 337|Stare Miasto i łaźnie;Twierdza Narikala;Mccheta|10:Tbilisoba
KUT|Kutaisi|🍷|42.2679,42.7181|22|25|35|autobus lotniskowy|Klasztor Gelati;Jaskinia Prometeusza;Kaniony Martvili|5:Kutaisoba
HRG|Hurghada|🐠|27.2579,33.8116|8|15|25|taxi albo Uber|Rafa koralowa;Wyspa Giftun;Safari na pustyni|2:Sezon na słońce, szczyt pogody
DXB|Dubaj|🏙️|25.2048,55.2708|15|20|30|metro linia czerwona|Burdż Chalifa;Stara dzielnica Al Fahidi;Pustynia|1:Shopping Festival
TRS|Triest|☕|45.6495,13.7768|34|35|30|pociąg|Zamek Miramare;Piazza Unità d'Italia;Kawiarnie z tradycją|10:Regaty Barcolana
SUF|Lamezia Terme (Kalabria)|🌶️|38.9660,16.3090|12|18|30|autobus i pociąg|Tropea;Plaże Kalabrii;Góry Sila|7,8:Letnie festyny w Tropei
REG|Reggio di Calabria|🗿|38.1112,15.6470|5|12|20|autobus miejski|Brązy z Riace;Promenada Falcomatà;Scilla|9:Festa della Madonna
PEG|Perugia|🍫|43.1107,12.3908|14|20|35|autobus lotniskowy|Średniowieczne centrum;Asyż;Podziemia Rocca Paolina|7:Umbria Jazz;10:Eurochocolate
AOI|Ankona|⚓|43.6158,13.5189|18|22|30|pociąg z Castelferretti albo autobus|Riwiera Conero;Katedra San Ciriaco;Jaskinie Frasassi|5:Święto San Ciriaco
BBU|Bukareszt|🏛️|44.4268,26.1025|9|25|40|autobus 131 albo 335|Pałac Parlamentu;Stare miasto Lipscani;Termy Therme|9:Festiwal Enescu (lata nieparzyste)
BOH|Bournemouth|🏖️|50.7192,-1.8808|9|18|30|autobus|Piaszczyste plaże;Klify Old Harry Rocks;Durdle Door|8:Bournemouth Air Festival
EMA|Nottingham|🏹|52.9548,-1.1581|22|30|60|autobus Skylink|Zamek;Jaskinie pod miastem;Las Sherwood|10:Goose Fair
ABZ|Aberdeen|🐬|57.1497,-2.0943|10|22|35|autobus 727|Zamek Dunnottar;Delfiny w porcie;Old Aberdeen|2:Festiwal światła Spectra
SFT|Skellefteå|🛷|64.7507,20.9528|20|20|30|autobus lotniskowy|Miasteczko kościelne Bonnstan;Drewniane centrum Sara;Zorza polarna|7:Trästocksfestivalen
VXO|Växjö|🌲|56.8777,14.8091|9|14|25|autobus|Katedra;Szklane Królestwo;Jeziora Smalandii|8:Karl-Oskar-dagar
TLS|Tuluza|🚀|43.6047,1.4442|8|20|30|autobus lotniskowy|Miasto Kosmosu;Bazylika Saint-Sernin;Carcassonne|6:Rio Loco;12:Jarmark
LDE|Lourdes|🙏|43.0947,-0.0458|11|15|25|autobus|Sanktuarium;Pireneje;Zamek|2:Święto Matki Boskiej z Lourdes (11 lutego)
CDT|Castellón de la Plana|🍊|39.9864,-0.0513|34|32|45|autobus lotniskowy|Plaże Benicàssim;Peñíscola;Stare miasto|3:Fiestas de la Magdalena;7:FIB Benicàssim
SCQ|Santiago de Compostela|🐚|42.8782,-8.5448|12|18|35|autobus 6A|Katedra;Stare miasto;Przylądek Finisterre|7:Święto św. Jakuba (25 lipca)
ZAZ|Saragossa|🏰|41.6488,-0.8891|13|18|30|autobus 501|Bazylika del Pilar;Pałac Aljafería;Tapas w El Tubo|10:Fiestas del Pilar
LUZ|Lublin|🐐|51.2465,22.5684|13|20|20|pociąg albo autobus|Zamek i kaplica;Stare Miasto;Brama Krakowska|7:Carnaval Sztukmistrzów;8:Jarmark Jagielloński
KRK|Kraków|🐉|50.0614,19.9366|12|25|20|pociąg|Wawel;Kazimierz;Kopalnia w Wieliczce|6:Wianki;7:Festiwal Kultury Żydowskiej
GDN|Gdańsk|⚓|54.3520,18.6466|14|25|35|kolej PKM|Długi Targ;Muzeum II Wojny;Plaża w Sopocie|7:Open'er w Gdyni;7,8:Jarmark św. Dominika
WRO|Wrocław|🧙|51.1079,17.0385|11|25|35|autobus 106|Krasnale;Ostrów Tumski;Hydropolis|12:Jarmark;11:Jazztopad
WAW|Warszawa|🧜|52.2297,21.0122|9|22|25|kolejka SKM|Stare Miasto;Łazienki;Muzeum POLIN|8:Chopin i jego Europa
WMI|Warszawa|🧜|52.2297,21.0122|40|45|60|autobus i pociąg|Stare Miasto;Łazienki;Muzeum POLIN|8:Chopin i jego Europa
SZZ|Szczecin|⛵|53.4285,14.5528|45|40|55|autokar albo pociąg|Wały Chrobrego;Filharmonia;Podziemne trasy|6:Dni Morza;8:Pyromagic
`;

export const MIASTA = Object.fromEntries(SUROWE.trim().split('\n').map((w) => {
  const [iata, miasto, emoji, srodek, km, auto, kom, czym, atr, imp] = w.split('|');
  const [lat, lon] = srodek.split(',').map(Number);
  return [iata, {
    iata, miasto, emoji, lat, lon, km: +km, auto: +auto, kom: +kom, czym,
    atrakcje: atr.split(';'),
    imprezy: imp.split(';').map((x) => {
      const i = x.indexOf(':');
      return { miesiace: x.slice(0, i).split(',').map(Number), nazwa: x.slice(i + 1) };
    }),
  }];
}));

// Polskie lotniska wylotu (do zaznaczania jednego lub kilku)
export const WYLOTY = [
  ['WAW', 'Warszawa Chopina'], ['WMI', 'Warszawa Modlin'], ['KRK', 'Kraków'], ['KTW', 'Katowice'],
  ['GDN', 'Gdańsk'], ['WRO', 'Wrocław'], ['POZ', 'Poznań'], ['RZE', 'Rzeszów'], ['LUZ', 'Lublin'],
  ['LCJ', 'Łódź'], ['BZG', 'Bydgoszcz'], ['SZZ', 'Szczecin'], ['RDO', 'Radom'], ['SZY', 'Olsztyn-Mazury'],
  ['IEG', 'Zielona Góra'],
];
