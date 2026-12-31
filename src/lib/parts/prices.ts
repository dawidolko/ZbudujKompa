import type { PriceRecord } from './price-types.ts';

/**
 * Price data for the catalogue, and the only place a price is written down.
 *
 * Generated: scripts/update-prices.mjs rewrites this file, so an edit by hand
 * has to keep this shape.
 *
 * `min` is the lowest sensible new retail price and `max` the typical price at
 * a mainstream shop, both in PLN. `min` and `max` are null when no credible
 * Polish price was found, and `reason` then says why. `tier` is where the part
 * sits in its category, and follows the price. Records marked `manual` are not
 * touched by the automated refresh.
 */
export const priceRecords: Record<string, PriceRecord> = {
  'ryzen-5-7600': {
    min: 848,
    max: 929,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Madman Gaming',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 7600&prds=catalogid:15649429508520211300,productid:4434757629732034504,headlineOfferDocid:4694646846591078142,imageDocid:13305380820863971646,rds:PC_881490210037480765|PROD_PC_881490210037480765,gpcid:881490210037480765,mid:576462581961299459,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Taniomania.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 7600&prds=catalogid:8923206814553419003,productid:1466690598210978057,headlineOfferDocid:17508958085031803007,imageDocid:14326722108893848,rds:PC_1847207893197067504|PROD_PC_1847207893197067504,gpcid:1847207893197067504,mid:576462892685201247,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 7600&prds=catalogid:8923206814553419003,productid:1466690598210978057,headlineOfferDocid:9211790694036248933,imageDocid:14326722108893848,rds:PC_1847207893197067504|PROD_PC_1847207893197067504,gpcid:1847207893197067504,mid:576462892685201247,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'ryzen-7-7800x3d': {
    min: 1381,
    max: 1528,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Komputronik.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 7 7800X3D&prds=catalogid:14072215030660324520,productid:8214688416927438690,headlineOfferDocid:3834780264406963941,imageDocid:5975205831181910223,rds:PC_7249218054944417750|PROD_PC_7249218054944417750,gpcid:4398917039839329623,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 7 7800X3D&prds=catalogid:13774179635043640919,productid:14430298743801195627,headlineOfferDocid:18325583788505342347,imageDocid:16082788439640316879,rds:PC_7249218054944417750|PROD_PC_7249218054944417750,gpcid:7249218054944417750,mid:576462917244243429,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 7 7800X3D&prds=catalogid:13774179635043640919,productid:14430298743801195627,headlineOfferDocid:9502986242543739792,imageDocid:16082788439640316879,rds:PC_7249218054944417750|PROD_PC_7249218054944417750,gpcid:7249218054944417750,mid:576462917244243429,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'ryzen-7-9700x': {
    min: 1109,
    max: 1239,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Komputronik.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 7 9700X&prds=catalogid:98147212859604585,productid:4200251873067405871,headlineOfferDocid:15712022503586614909,imageDocid:16980956693272182219,rds:PC_2769626628640248236|PROD_PC_2769626628640248236,gpcid:2769626628640248236,mid:576462898591503447,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'techlord.pl',
        url: 'https://techlord.pl/amd-ryzen-7-9700x-box-am5-p-18786.html',
      },
      {
        label: 'x-kom.pl',
        url: 'https://www.x-kom.pl/p/1268715-procesor-amd-ryzen-7-amd-ryzen-7-9700x.html',
      },
    ],
  },
  'ryzen-9-9950x': {
    min: 1939,
    max: 2089,
    tier: 'flagship',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 9 9950X&prds=catalogid:9778633677919820213,productid:2890855291595764517,headlineOfferDocid:15758011166445008490,imageDocid:15484129808745016010,rds:PC_8476213027594585980|PROD_PC_8476213027594585980,gpcid:8476213027594585980,mid:576462916869658150,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 9 9950X&prds=catalogid:9778633677919820213,productid:2890855291595764517,headlineOfferDocid:15558957529551761908,imageDocid:15484129808745016010,rds:PC_8476213027594585980|PROD_PC_8476213027594585980,gpcid:8476213027594585980,mid:576462916869658150,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'x-kom.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 9 9950X&prds=catalogid:3384584436670908380,productid:1850525628285529174,headlineOfferDocid:17224907431730078371,imageDocid:14298848252043252130,rds:PC_1763363569445412909|PROD_PC_1763363569445412909,gpcid:15063324374891936170,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'ryzen-7-8700g': {
    min: 1200,
    max: 1297,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Net-s.pl',
        url: 'https://www.net-s.pl/produkt/amd-amd-ryzen-7-8700g-1598501;20-g-10',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 7 8700G&prds=catalogid:1634578644493521773,productid:4149856303875599741,headlineOfferDocid:15383667911428821699,imageDocid:12963776161230415179,rds:PC_12626827138090821922|PROD_PC_12626827138090821922,gpcid:12626827138090821922,mid:576462914766877900,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 7 8700G&prds=productid:11424611007796176003,headlineOfferDocid:11424611007796176003,imageDocid:11354095813401887764,rds:PC_12626827138090821922|PROD_PC_12626827138090821922,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'ryzen-5-5600': {
    min: 645,
    max: 659,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Komputronik.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 5600&prds=catalogid:14541321093222037555,productid:12409806112509861923,headlineOfferDocid:13855350546270497126,imageDocid:6781205325056365394,rds:PC_7697530206231579001|PROD_PC_7697530206231579001,gpcid:15202835303035158008,mid:576462918991721849,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Zakupowo',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 5600&prds=catalogid:4332214422884738018,productid:10721576293245410819,headlineOfferDocid:18323262095115596821,imageDocid:15578119435088318821,rds:PC_16621050550132386626|PROD_PC_16621050550132386626,gpcid:16621050550132386626,mid:576462919648177244,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'balta.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 5600&prds=catalogid:15702917850605001582,productid:8830437354809940145,headlineOfferDocid:18163383489354441275,imageDocid:11575820304299769760,gpcid:8459603317402946364,mid:576462919841477857,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'ryzen-7-5800x3d': {
    min: 1539,
    max: 1668,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Allegro',
        url: 'https://allegro.pl/produkt/procesor-amd-ryzen-7-5800x3d-10th-anniversary-edition-8-x-3-4-ghz-8faed951-27d1-4bae-84b1-8eb6ff08fee2?offerId=19234426677',
      },
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 7 5800X3D&prds=catalogid:10508911392278911329,productid:16159643743324477832,headlineOfferDocid:424272124332949627,imageDocid:3798243904049959502,rds:PC_566923926983988239|PROD_PC_566923926983988239,gpcid:566923926983988239,mid:576462916822895664,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.empik.com/procesor-amd-ryzen-7-5800x3d-box-amd,p1755479688,elektronika-p?mpShopId=6261',
      },
    ],
  },
  'core-ultra-5-245k': {
    min: 843,
    max: 897,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core Ultra 5 245K&prds=catalogid:12426178076217253577,productid:1242797993131344118,headlineOfferDocid:11768769923059956281,imageDocid:6449930469113745828,rds:PC_8286819878926912245|PROD_PC_8286819878926912245,gpcid:8286819878926912245,mid:576462892661699100,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Proshop.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core Ultra 5 245K&prds=catalogid:12426178076217253577,productid:1242797993131344118,headlineOfferDocid:8422307556919257559,imageDocid:6449930469113745828,rds:PC_8286819878926912245|PROD_PC_8286819878926912245,gpcid:8286819878926912245,mid:576462892661699100,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core Ultra 5 245K&prds=catalogid:12426178076217253577,productid:1242797993131344118,headlineOfferDocid:10560395916940694264,imageDocid:6449930469113745828,rds:PC_8286819878926912245|PROD_PC_8286819878926912245,gpcid:8286819878926912245,mid:576462892661699100,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'core-ultra-7-265k': {
    min: 1386,
    max: 1430,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core Ultra 7 265K&prds=catalogid:6613521476272724756,productid:324894146931566106,headlineOfferDocid:6434908550148788736,imageDocid:4471837670286960255,rds:PC_5527421296598225108|PROD_PC_5527421296598225108,gpcid:5527421296598225108,mid:576462575359730525,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core Ultra 7 265K&prds=catalogid:16586250633734304262,productid:9501110724451871100,headlineOfferDocid:17495007592283234407,imageDocid:10085871658403795283,rds:PC_5527421296598225108|PROD_PC_5527421296598225108,gpcid:13129956846932489577,mid:576462575359730525,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Kaufland.pl - Morelenet',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core Ultra 7 265K&prds=catalogid:6613521476272724756,productid:324894146931566106,headlineOfferDocid:9712386340693116835,imageDocid:4471837670286960255,rds:PC_5527421296598225108|PROD_PC_5527421296598225108,gpcid:5527421296598225108,mid:576462575359730525,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'core-i5-14400f': {
    min: 620,
    max: 706,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Alsen',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i5-14400F&prds=catalogid:13612440257991468122,productid:7204189588563998844,headlineOfferDocid:1749964165132793086,imageDocid:17820870538923988718,rds:PC_7798183786288172450|PROD_PC_7798183786288172450,gpcid:7798183786288172450,mid:576462918534285763,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'balta.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i5-14400F&prds=catalogid:8074218080565354295,productid:10501166620663891680,headlineOfferDocid:4241705485296115756,imageDocid:1304094808421091109,rds:PC_2861118394826514452|PROD_PC_2861118394826514452,gpcid:2861118394826514452,mid:576462793972299521,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Evento Woźniak Sp.J.',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i5-14400F&prds=productid:12498735961005709565,headlineOfferDocid:12498735961005709565,imageDocid:14257826919450176073,rds:PC_2861118394826514452|PROD_PC_2861118394826514452,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'core-i5-14600k': {
    min: 990,
    max: 1057,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'SuperTech.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i5-14600K&prds=catalogid:13646488709691962966,productid:3838124716270531609,headlineOfferDocid:16205886796005137038,imageDocid:17504283290666096042,rds:PC_4144649246888523930|PROD_PC_4144649246888523930,gpcid:4144649246888523930,mid:576462912495634650,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i5-14600K&prds=catalogid:13646488709691962966,productid:3838124716270531609,headlineOfferDocid:14057106829885441257,imageDocid:17504283290666096042,rds:PC_4144649246888523930|PROD_PC_4144649246888523930,gpcid:4144649246888523930,mid:576462912495634650,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i5-14600K&prds=catalogid:15523833586023833252,productid:13911682643105441435,headlineOfferDocid:5518355954696586127,imageDocid:8504253685250599441,rds:PC_11963316952990036613|PROD_PC_11963316952990036613,gpcid:11963316952990036613,mid:576462918592131436,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'ryzen-5-9600x': {
    min: 799,
    max: 845,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 9600X&prds=productid:17424140909059139553,headlineOfferDocid:17424140909059139553,imageDocid:10092427669875485292,rds:PC_8814122942210060012|PROD_PC_8814122942210060012,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Orange Market',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 9600X&prds=catalogid:18161238462327328910,productid:16246840893899868689,headlineOfferDocid:5695401668303793382,imageDocid:6610312707014159836,gpcid:9232646242608521503,mid:576462919431417476,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'RTV Euro AGD',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 9600X&prds=productid:930575332452673471,headlineOfferDocid:930575332452673471,imageDocid:4514388332818176697,rds:PC_8814122942210060012|PROD_PC_8814122942210060012,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'ryzen-9-7900x3d': {
    min: 2149,
    max: 2149,
    tier: 'flagship',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'RTV Euro AGD',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 9 7900X3D&prds=catalogid:3429139788648418872,productid:11887402911577604005,headlineOfferDocid:5767199244585390863,imageDocid:17615105346382229466,rds:PC_14417057830611764851|PROD_PC_14417057830611764851,gpcid:14417057830611764851,mid:576462530857753364,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://allegro.pl/produkt/procesor-amd-ryzen-9-7900x3d-12-x-4-4-ghz-gen-4-e6624129-a8b3-4492-8ae9-79c6f7cef418?offerId=18993567190',
      },
      {
        label: 'OleOle!',
        url: 'https://www.oleole.pl/procesory/amd-procesor-amd-ryzen-9-7900x3d-no-cooler.bhtml?from=dr',
      },
    ],
  },
  'ryzen-9-9950x3d': {
    min: 2699,
    max: 2827,
    tier: 'flagship',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 9 9950X3D&prds=catalogid:2741003527512259676,productid:2485114960926250825,headlineOfferDocid:8630163628506609161,imageDocid:6035710791589563845,rds:PC_4534263217469639897|PROD_PC_4534263217469639897,gpcid:4534263217469639897,mid:576462917347228142,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'x-kom.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 9 9950X3D&prds=catalogid:2741003527512259676,productid:2485114960926250825,headlineOfferDocid:15029553367720426311,imageDocid:6035710791589563845,rds:PC_4534263217469639897|PROD_PC_4534263217469639897,gpcid:4534263217469639897,mid:576462917347228142,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 9 9950X3D&prds=productid:13502019259692589580,headlineOfferDocid:13502019259692589580,imageDocid:9989735119928422842,rds:PC_4534263217469639897|PROD_PC_4534263217469639897,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'ryzen-5-5500': {
    min: 434,
    max: 479,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Komputronik.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 5500&prds=catalogid:11014790934219036926,productid:17459975991766864829,headlineOfferDocid:17624361433755849819,imageDocid:6781205325056365394,rds:PC_15810351135711607669|PROD_PC_15810351135711607669,gpcid:9586252260281181042,mid:576462582019139004,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 5500&prds=catalogid:10009097728544035770,productid:15092696372809534410,headlineOfferDocid:4028718064308158872,imageDocid:4428712860810768316,rds:PC_3984066335515255927|PROD_PC_3984066335515255927,gpcid:3984066335515255927,mid:576462918480047152,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 5 5500&prds=productid:835509441080596353,headlineOfferDocid:835509441080596353,imageDocid:12235359678264776257,rds:PC_14544401599678066447|PROD_PC_14544401599678066447,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'ryzen-7-5700x': {
    min: 695,
    max: 799,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 7 5700X&prds=catalogid:3864019882445002929,productid:8008568088522218195,headlineOfferDocid:9115015924977594395,imageDocid:3188181990905390223,rds:PC_5896536764903884978|PROD_PC_5896536764903884978,gpcid:5896536764903884978,mid:576462576561844869,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'art-comp24.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 7 5700X&prds=productid:16658103890337292497,headlineOfferDocid:16658103890337292497,imageDocid:7991997464479181355,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor AMD Ryzen 7 5700X&prds=catalogid:5148969693822713640,productid:3302990785366054200,headlineOfferDocid:14211840034552564083,imageDocid:14492495403069855854,rds:PC_12543677247848725235|PROD_PC_12543677247848725235,gpcid:12543677247848725235,mid:576462581990740690,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'core-ultra-9-285k': {
    min: 2428,
    max: 2563,
    tier: 'flagship',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core Ultra 9 285K&prds=catalogid:6610349368982144156,productid:4470164554300691415,headlineOfferDocid:9839824085266947285,imageDocid:12670190809203954065,rds:PC_13636946301737987652|PROD_PC_13636946301737987652,gpcid:9222204783017982225,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'SuperTech.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core Ultra 9 285K&prds=catalogid:8451974971478464017,productid:3838055067523310199,headlineOfferDocid:16978910830380549979,imageDocid:10840666818314249341,gpcid:10226137693347805898,mid:576462919751738088,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'RTV Euro AGD',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core Ultra 9 285K&prds=catalogid:2061390706667457852,productid:8683090835558538228,headlineOfferDocid:6983881749829887203,imageDocid:5921652341397381076,rds:PC_2845940803259351817|PROD_PC_2845940803259351817,gpcid:2845940803259351817,mid:576462915984186902,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'core-i7-14700k': {
    min: 1300,
    max: 1649,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i7-14700K&prds=catalogid:5082393201574364851,productid:3729038646947910011,headlineOfferDocid:5814848589108482676,imageDocid:16474818192754020719,rds:PC_8225417284974585206|PROD_PC_8225417284974585206,gpcid:8225417284974585206,mid:576462566984634884,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'CeX',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i7-14700K&prds=productid:9674134060120984330,headlineOfferDocid:9674134060120984330,imageDocid:2258714522001245086,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Zakupowo',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i7-14700K&prds=catalogid:5082393201574364851,productid:3729038646947910011,headlineOfferDocid:4268089164485196020,imageDocid:16474818192754020719,rds:PC_8225417284974585206|PROD_PC_8225417284974585206,gpcid:8225417284974585206,mid:576462566984634884,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'core-i3-14100f': {
    min: 380,
    max: 448,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Netland24',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i3-14100F&prds=catalogid:15347018618146413642,productid:11954378373149590870,headlineOfferDocid:2135950738418175102,imageDocid:12351609316471728563,rds:PC_7055136733588153051|PROD_PC_7055136733588153051,gpcid:7055136733588153051,mid:576462917142038080,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'x-kom.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i3-14100F&prds=catalogid:15347018618146413642,productid:11954378373149590870,headlineOfferDocid:13219698327629950601,imageDocid:12351609316471728563,rds:PC_7055136733588153051|PROD_PC_7055136733588153051,gpcid:7055136733588153051,mid:576462917142038080,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'TST Group Polska',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i3-14100F&prds=productid:13593301510525704583,headlineOfferDocid:13593301510525704583,imageDocid:11504114969125262180,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'b650m-pro-rs': {
    min: 606,
    max: 631,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'kacubo.pl',
        url: 'https://kacubo.pl/produkt/plyta-glowna-asrock-b650m-pro-rs/',
      },
      {
        label: 'SuperTech.pl',
        url: 'https://supertech.pl/produkt/asrock_b650m_pro_rs_amd_b650_gniazdo_am5_micro_atx_110280500.html',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=ASRock B650M Pro RS&prds=catalogid:1794292301663002105,productid:18089385605417658428,headlineOfferDocid:15382351312280406580,imageDocid:821303730479713283,rds:PC_4749150954819598253|PROD_PC_4749150954819598253,gpcid:4749150954819598253,mid:576462581579165729,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'tuf-b650-plus-wifi': {
    min: 605,
    max: 607,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'IwoComputers',
        url: 'https://www.google.pl/search?ibp=oshop&q=ASUS TUF Gaming B650-PLUS WiFi&prds=catalogid:8049220774521912223,productid:7106815854267602051,headlineOfferDocid:11646611520169367047,imageDocid:352812430927255218,rds:PC_426089030956516038|PROD_PC_426089030956516038,gpcid:426089030956516038,mid:576462916188141948,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'x-kom.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=ASUS TUF Gaming B650-PLUS WiFi&prds=catalogid:8049220774521912223,productid:7106815854267602051,headlineOfferDocid:7785872803924673519,imageDocid:352812430927255218,rds:PC_426089030956516038|PROD_PC_426089030956516038,gpcid:426089030956516038,mid:576462916188141948,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'ekonomat.hr',
        url: 'https://www.google.pl/search?ibp=oshop&q=ASUS TUF Gaming B650-PLUS WiFi&prds=catalogid:8049220774521912223,productid:7106815854267602051,headlineOfferDocid:5653678648019346205,imageDocid:352812430927255218,rds:PC_426089030956516038|PROD_PC_426089030956516038,gpcid:426089030956516038,mid:576462916188141948,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'x870e-tomahawk': {
    min: 1697,
    max: 1706,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'balta.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI MAG X870E TOMAHAWK WIFI&prds=productid:16162458712621319167,headlineOfferDocid:16162458712621319167,imageDocid:12706331159215350327,rds:PC_1302411760364360278|PROD_PC_1302411760364360278,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI MAG X870E TOMAHAWK WIFI&prds=catalogid:6473550658465680567,productid:5083726514457291385,headlineOfferDocid:8989590361234987712,imageDocid:4358604663523219121,rds:PC_6234493371923985860|PROD_PC_6234493371923985860,gpcid:6234493371923985860,mid:576462918108290882,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'arena.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI MAG X870E TOMAHAWK WIFI&prds=catalogid:9131213402322207451,productid:3096051177684253084,headlineOfferDocid:15905701908629040613,imageDocid:9127880022211841209,rds:PC_7977737576816789921|PROD_PC_7977737576816789921,gpcid:7977737576816789921,mid:576462576717720051,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'b650i-lightning': {
    min: null,
    max: null,
    tier: 'value',
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=b650i+lightning',
      },
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=b650i%20lightning',
      },
    ],
    note: 'x-kom listed it out of stock and the only Ceneo offer was 1437 zł from Allegro, which is no retail price.',
  },
  'b550-a-pro': {
    min: 528,
    max: 578,
    tier: 'budget',
    checkedAt: '2026-12-17',
    sources: [
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI B550-A PRO&prds=catalogid:2131300993584190863,productid:8040415290667158710,headlineOfferDocid:7066166499618539813,imageDocid:15495548155729828655,rds:PC_2997181251712077326|PROD_PC_2997181251712077326,gpcid:2997181251712077326,mid:576462898617022446,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Amazon.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI B550-A PRO&prds=catalogid:2131300993584190863,productid:8040415290667158710,headlineOfferDocid:3366521740712453180,imageDocid:15495548155729828655,rds:PC_2997181251712077326|PROD_PC_2997181251712077326,gpcid:2997181251712077326,mid:576462898617022446,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'tradimerce.erli.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI B550-A PRO&prds=catalogid:3659077659079456913,productid:10435879438559267188,headlineOfferDocid:17328815104825384711,imageDocid:335471311691576976,gpcid:4216136001956724409,mid:576462918752617745,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'z890-tomahawk': {
    min: 1269,
    max: 1401,
    tier: 'high',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=msi+mag+z890+tomahawk+wifi',
      },
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-msi+mag+z890+tomahawk+wifi',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=msi+mag+z890+tomahawk+wifi',
      },
    ],
  },
  'b860m-pro': {
    min: 769,
    max: 830,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI PRO B860M-A WIFI&prds=catalogid:3502769038790243764,productid:9520761075951910060,headlineOfferDocid:4966107341924290320,imageDocid:1896961800934897528,rds:PC_4450592184274429151|PROD_PC_4450592184274429151,gpcid:4450592184274429151,mid:576462563958742152,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Electro.pl',
        url: 'https://www.electro.pl/komputery-i-tablety/podzespoly-komputerowe/plyty-glowne/plyta-glowna-msi-pro-b860m-a-wifi',
      },
      {
        label: 'Avans',
        url: 'https://www.avans.pl/komputery-i-tablety/podzespoly-komputerowe/plyty-glowne/plyta-glowna-msi-pro-b860m-a-wifi',
      },
    ],
  },
  'prime-b760m-a': {
    min: 428,
    max: 437,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Empik.com',
        url: 'https://www.empik.com/biznesowa-plyta-glowna-asus-prime-b760m-a-csm-z-gniazdem-intel-lga-1700-intel-b760-matx-pamiec-dd-asus,p1448107108,elektronika-p?mpShopId=7432',
      },
      {
        label: 'SuperTech.pl',
        url: 'https://supertech.pl/produkt/asus_prime_b760m_a_csm_intel_b760_lga_1700_micro_atx_118591100.html',
      },
      {
        label: 'Kubartech sp z o.o',
        url: 'https://kubartech.pl/31044-asus-prime-b760m-a-csm-plyta-glowna-lga1700-micro-atx.html',
      },
    ],
  },
  'b760m-ddr4': {
    min: 479,
    max: 484,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI PRO B760M-P DDR4&prds=productid:4839981686912622409,headlineOfferDocid:4839981686912622409,imageDocid:5541556881579943898,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Komputronik.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI PRO B760M-P DDR4&prds=catalogid:3216315400922416437,productid:1538073400859526577,headlineOfferDocid:791092349378492115,imageDocid:5153755241258805845,rds:PC_10430680808822018559|PROD_PC_10430680808822018559,gpcid:10430680808822018559,mid:576462919635567654,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'balta.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI PRO B760M-P DDR4&prds=productid:11047079226732377957,headlineOfferDocid:11047079226732377957,imageDocid:10267997037779118061,rds:PC_10430680808822018559|PROD_PC_10430680808822018559,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'x670e-hero': {
    min: null,
    max: null,
    tier: 'flagship',
    reason: 'discontinued',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/p/1072680-plyta-glowna-socket-am5-asus-rog-crosshair-x670e-hero.html',
      },
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-asus+rog+crosshair+x670e+hero',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=rog+crosshair+x670e+hero',
      },
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=crosshair+x670e+hero',
      },
    ],
    note: 'x-kom marks it Produkt wycofany.',
  },
  'b850-tomahawk': {
    min: 1052,
    max: 1153,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Allegro',
        url: 'https://allegro.pl/produkt/plyta-glowna-atx-msi-mag-b850-tomahawk-wifi-cd0c77c2-24d3-4fe2-a20c-960200fc086f?offerId=18483805361',
      },
      {
        label: 'Buy-IT.pl',
        url: 'https://buy-it.pl/product/plyta-glowna-msi-mag-b850-tomahawk-wifi-50181/',
      },
      {
        label: 'Empik.com',
        url: 'https://www.empik.com/plyta-msi-mag-b850-tomahawk-wifi-amd-b850-ddr5-sata3-m-2-usb3-2-wifi-bt-pcie5-0-am5-atx-msi,p1704147927,elektronika-p?mpShopId=8872',
      },
    ],
  },
  'a620m-hdv': {
    min: null,
    max: null,
    tier: 'budget',
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-a620m-hdv',
      },
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=a620m-hdv%2Fm.2',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=asrock+a620m-hdv/m.2',
      },
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=asrock+a620m',
      },
    ],
    note: 'Only an out-of-stock x-kom listing at 399 zł.',
  },
  'z890-aorus-elite': {
    min: 1099,
    max: 1145,
    tier: 'midrange',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=z890+aorus+elite+wifi7',
      },
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=z890%20aorus%20elite%20wifi7',
      },
    ],
    note: 'x-kom listed it out of stock.',
  },
  'flare-x5-32-6000': {
    min: 3029,
    max: 3457,
    tier: 'midrange',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-g.skill+flare+x5+32gb+6000+cl30',
      },
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=flare%20x5%2032gb%206000%20cl30',
      },
    ],
  },
  'fury-beast-32-6000': {
    min: 3299,
    max: 3428,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Zadowolenie.pl',
        url: 'https://www.zadowolenie.pl/kingston-pamiec-ddr5-fury-beast-black-32gb-1-32gb-6000-cl36-expo',
      },
      {
        label: 'SuperTech.pl',
        url: 'https://supertech.pl/produkt/kingston_technology_fury_beast_32gb_6000mt_s_ddr5_cl36_dimm_czarny_expo_107944392.html',
      },
      {
        label: 'Bitcomputer',
        url: 'https://bitcomputer.pl/pl/p/Kingston-Pamiec-DDR5-Fury-Beast-Black-32GB132GB6000-CL36-EXPO/115831',
      },
    ],
  },
  'vengeance-64-6000': {
    min: 6531,
    max: 6636,
    tier: 'high',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-corsair+vengeance+64gb+6000+cl30',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=corsair+vengeance+64gb+6000+cl30',
      },
    ],
    note: 'x-kom showed 5419 zł out of stock.',
  },
  'fury-beast-16-5600': {
    min: 1379,
    max: 2223,
    tier: 'value',
    checkedAt: '2026-11-21',
    sources: [
      {
        label: 'arena.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Kingston Fury Beast 16GB DDR5-5600 CL36&prds=productid:14601508419558777600,headlineOfferDocid:14601508419558777600,imageDocid:12853167827095296953,rds:PC_16719457995202572025|PROD_PC_16719457995202572025,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'arena.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Kingston Fury Beast 16GB DDR5-5600 CL36&prds=productid:14188205408019672041,headlineOfferDocid:14188205408019672041,imageDocid:10604097519154919025,rds:PC_4312295782712901619|PROD_PC_4312295782712901619,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Kingston Fury Beast 16GB DDR5-5600 CL36&prds=catalogid:17518493323910130817,productid:3009304432726441187,headlineOfferDocid:3723441717566879905,imageDocid:4213376670294318855,rds:PC_8117050439766187242|PROD_PC_8117050439766187242,gpcid:8117050439766187242,mid:576462563955643436,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'lowprofile-32-6000': {
    min: null,
    max: null,
    tier: 'midrange',
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-corsair+vengeance+ddr5+low+profile+32gb+6000',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=corsair+low+profile+ddr5+32gb+6000',
      },
    ],
    note: 'No Corsair DDR5 kit with this name and a 22 mm height could be identified.',
  },
  'fury-beast-16-3200': {
    min: 739,
    max: 742,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.morele.net/pamiec-kingston-fury-beast-ddr4-16-gb-3200mhz-cl16-kf432c16bb1-16-8670510/',
      },
      {
        label: 'Madman Gaming',
        url: 'https://madmangaming.pl/podzespoly/pami/ddr4-16-gb-3200-mhz-cl16/kingston-fury-beast-ddr4-16-gb-3200mhz-cl16-fswb09gu19/',
      },
      {
        label: 'RTV Euro AGD',
        url: 'https://www.euro.com.pl/pamieci-ram/kingston-pamiec-ram-kingston-ddr4-16gb-3200-cl16.bhtml?from=gf&p=899.00&cr=0',
      },
    ],
  },
  'vengeance-32-3600': {
    min: null,
    max: null,
    tier: 'value',
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-CMK32GX4M2Z3600C18',
      },
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-corsair+vengeance+lpx+32gb+3600+cl18',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=corsair+vengeance+lpx+32gb+3600+cl18',
      },
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=vengeance+lpx+32gb+3600',
      },
    ],
    note: 'Only the RGB kit CMW32GX4M2Z3600C18 from one shop at 1654 zł.',
  },
  'trident-z5-32-6400': {
    min: 3749,
    max: 3860,
    tier: 'high',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-F5-6400J3239G16GX2-TZ5NR',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=g.skill+trident+z5+neo+32gb+6400+cl32',
      },
    ],
    note: 'x-kom asked 6999 zł in stock, nearly double every other shop, and was treated as an outlier.',
  },
  'fury-renegade-64-6000': {
    min: null,
    max: null,
    tier: 'high',
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-KF560C32RSK264',
      },
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=KF560C32RSK2-64',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=kingston+fury+renegade+64gb+6000',
      },
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=fury+renegade+64gb',
      },
    ],
  },
  'crucial-32-5600': {
    min: 3052,
    max: 3148,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Empik.com',
        url: 'https://www.empik.com/crucial-pamiec-ddr5-pro-32gb-5600-1-32gb-cl46-crucial,p1616808990,elektronika-p?mpShopId=7432',
      },
      {
        label: 'Morele.net',
        url: 'https://www.morele.net/pamiec-crucial-pro-ddr5-32-gb-5600mhz-cl46-cp32g56c46u5-13123206/',
      },
      {
        label: 'Kubartech sp z o.o',
        url: 'https://kubartech.pl/8997-crucial-pro-32gb-ddr5-5600-cl46-1x32gb.html',
      },
    ],
  },
  'rtx-5090': {
    min: 38902,
    max: 39266,
    tier: 'flagship',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Sferis.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5090&prds=catalogid:1684287252356102409,productid:326312784414716138,headlineOfferDocid:11196780309349661408,imageDocid:13962143974476649272,rds:PC_4424512377741839315|PROD_PC_4424512377741839315,gpcid:4424512377741839315,mid:576462917583962077,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5090&prds=catalogid:14277879859381159689,productid:9113180812130429610,headlineOfferDocid:14687790151555836846,imageDocid:405149247515256960,rds:PC_1724372845805648918|PROD_PC_1724372845805648918,gpcid:1724372845805648918,mid:576462841273731703,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'RTV Euro AGD',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5090&prds=catalogid:17368365758484528117,productid:8234653842812253600,headlineOfferDocid:2260557110307351672,imageDocid:10317374460231883546,rds:PC_336112867399214582|PROD_PC_336112867399214582,gpcid:336112867399214582,mid:576462872268236589,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'rtx-5080': {
    min: 8682,
    max: 10144,
    tier: 'flagship',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'balta.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5080&prds=catalogid:2214581738735367712,productid:2882854036402391244,headlineOfferDocid:6611828668023703667,imageDocid:10451784472918974191,rds:PC_1668744687060511167|PROD_PC_1668744687060511167,gpcid:1668744687060511167,mid:576462918535446143,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5080&prds=catalogid:5157723775907114934,productid:8807329852239011500,headlineOfferDocid:4865740386619954023,imageDocid:202239437180894122,rds:PC_12584455876520203238|PROD_PC_12584455876520203238,gpcid:12584455876520203238,mid:576462537348878290,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5080&prds=catalogid:11968163748103252365,productid:15332533544104107833,headlineOfferDocid:207654179338983032,imageDocid:12533367643691414921,rds:PC_3062681401031348355|PROD_PC_3062681401031348355,gpcid:3062681401031348355,mid:576462567151989546,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'rtx-5070-ti': {
    min: 6890,
    max: 8042,
    tier: 'flagship',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5070 Ti&prds=catalogid:2125164560211588126,productid:17720846262186134909,headlineOfferDocid:16208792570426464951,imageDocid:1484849827680307822,rds:PC_6153770296183790907|PROD_PC_6153770296183790907,gpcid:6153770296183790907,mid:576462896443368308,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Amazon.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5070 Ti&prds=catalogid:5340561058125743178,productid:9850868134087926333,headlineOfferDocid:12947351086422075328,imageDocid:1038878251558029166,rds:PC_2520675427385882003|PROD_PC_2520675427385882003,gpcid:2520675427385882003,mid:576462897712185070,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5070 Ti&prds=catalogid:16884268297224424258,productid:6681079010043837500,headlineOfferDocid:6889024587013816398,imageDocid:592450726578821986,rds:PC_11669251472695706543|PROD_PC_11669251472695706543,gpcid:11669251472695706543,mid:576462898838482218,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'rtx-5070': {
    min: 4399,
    max: 5145,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'KR System',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5070 12GB&prds=catalogid:4207988187296455316,productid:7036736439312302848,headlineOfferDocid:12338387195408243646,imageDocid:4713505397936806772,rds:PC_1092158891307128161|PROD_PC_1092158891307128161,gpcid:1092158891307128161,mid:576462896485447850,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5070 12GB&prds=catalogid:13267697954475051377,productid:12851136313678429328,headlineOfferDocid:6399463747498386573,imageDocid:8518384555452002856,rds:PC_7493774702122124866|PROD_PC_7493774702122124866,gpcid:15939596337381858912,mid:576462576581876798,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5070 12GB&prds=catalogid:7132847367740229326,productid:13357912592004034796,headlineOfferDocid:1664431963068925309,imageDocid:2891900525005574713,rds:PC_12110751813528587015|PROD_PC_12110751813528587015,gpcid:12110751813528587015,mid:576462567102615888,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'rx-9070-xt': {
    min: 5190,
    max: 5399,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Proshop.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 9070 XT&prds=catalogid:11690592004287933295,productid:7338821260152962332,headlineOfferDocid:4357500097831527496,imageDocid:1203350904033518978,rds:PC_1860684814613040841|PROD_PC_1860684814613040841,gpcid:1860684814613040841,mid:576462556859803511,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 9070 XT&prds=catalogid:3827470073599390753,productid:8920834435218086979,headlineOfferDocid:2753051413654949836,imageDocid:4329343564793034393,rds:PC_4571939399228978996|PROD_PC_4571939399228978996,gpcid:4571939399228978996,mid:576462886418536453,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'x-kom.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 9070 XT&prds=catalogid:1784962027822235626,productid:833262782833996473,headlineOfferDocid:332396981150618759,imageDocid:12952486137343114116,rds:PC_625105490084918774|PROD_PC_625105490084918774,gpcid:625105490084918774,mid:576462567110756558,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'rtx-5060-ti': {
    min: 4015,
    max: 4500,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'expertdomu.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5060 Ti 16GB&prds=productid:12219646826594903953,headlineOfferDocid:12219646826594903953,imageDocid:11593335083223222430,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Netland24',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5060 Ti 16GB&prds=catalogid:17090612311673576681,productid:1633688208375929754,headlineOfferDocid:2506031633470678852,imageDocid:9571791657753580453,rds:PC_4213558625260761804|PROD_PC_4213558625260761804,gpcid:6843081600020210361,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5060 Ti 16GB&prds=catalogid:5335731565675643840,productid:9256982818808892959,headlineOfferDocid:14962015185514495817,imageDocid:13244632430163790210,rds:PC_17468768970815999645|PROD_PC_17468768970815999645,gpcid:17468768970815999645,mid:576462895607356939,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'rx-9060-xt': {
    min: 3697,
    max: 3919,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Madman Gaming',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 9060 XT 16GB&prds=catalogid:14297883543243826746,productid:16602546319975028110,headlineOfferDocid:16634646992469442214,imageDocid:13363972561201211495,rds:PC_13817882763199904680|PROD_PC_13817882763199904680,gpcid:686202371025163586,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Etroniks.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 9060 XT 16GB&prds=productid:5665173360477947220,headlineOfferDocid:5665173360477947220,imageDocid:11605803158626158284,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Ropere.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 9060 XT 16GB&prds=catalogid:4701800564776971412,productid:17780641008845699285,headlineOfferDocid:12043209882681864519,imageDocid:15904402393102275558,rds:PC_7108151934950143720|PROD_PC_7108151934950143720,gpcid:3793257998413154258,mid:576462919384769314,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'rtx-5060': {
    min: 2499,
    max: 3002,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Sferis.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5060 8GB&prds=catalogid:12503897958569201233,productid:11498317157345332606,headlineOfferDocid:6391641264038179031,imageDocid:14696440946219581417,rds:PC_3255445836086637024|PROD_PC_3255445836086637024,gpcid:3255445836086637024,mid:576462568012065078,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5060 8GB&prds=catalogid:11169237399001315210,productid:3927450045850828575,headlineOfferDocid:3888079921640323171,imageDocid:280021500472860785,rds:PC_8911673847653800497|PROD_PC_8911673847653800497,gpcid:1067797586907794100,mid:576462912462916903,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5060 8GB&prds=catalogid:877172273796734759,productid:14489200244050184438,headlineOfferDocid:12967889320848038655,imageDocid:2172701799930479368,rds:PC_9035936200274008575|PROD_PC_9035936200274008575,gpcid:15708868486266526975,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'rx-7600': {
    min: 1698,
    max: 2299,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'expertdomu.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 7600 8GB&prds=productid:6306612764549526640,headlineOfferDocid:6306612764549526640,imageDocid:9320968546866246715,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Neonet',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 7600 8GB&prds=productid:4619443896377822203,headlineOfferDocid:4619443896377822203,imageDocid:7300274152724754273,rds:PC_7256685234112583166|PROD_PC_7256685234112583166,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Netland24',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 7600 8GB&prds=productid:4251202557038671953,headlineOfferDocid:4251202557038671953,imageDocid:18394870374048715409,rds:PC_7256685234112583166|PROD_PC_7256685234112583166,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'rx-9070': {
    min: 4450,
    max: 4999,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'RTV Euro AGD',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 9070 16GB&prds=catalogid:12780900277717164686,productid:1514416993517382402,headlineOfferDocid:16146505695859929684,imageDocid:7901638438244362838,rds:PC_1386007522157139027|PROD_PC_1386007522157139027,gpcid:2765461281896295044,mid:576462919159283573,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 9070 16GB&prds=catalogid:8895045621286134115,productid:11888952869083101868,headlineOfferDocid:14762121908265467328,imageDocid:17990964617059497087,rds:PC_1033727055527352287|PROD_PC_1033727055527352287,gpcid:1033727055527352287,mid:576462913324602438,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Radeon RX 9070 16GB&prds=catalogid:6883913530414877294,productid:5941311851806880985,headlineOfferDocid:6781555688040401390,imageDocid:6802165795590592222,rds:PC_4287270222184664115|PROD_PC_4287270222184664115,gpcid:4287270222184664115,mid:576462516990368791,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'rtx-5050': {
    min: 1377,
    max: 2190,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5050&prds=catalogid:16998750187908068236,productid:3861282189494454077,headlineOfferDocid:17950738329245622093,imageDocid:4894030608273252923,rds:PC_2000953043714891853|PROD_PC_2000953043714891853,gpcid:2000953043714891853,mid:576462917727116089,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'expertdomu.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5050&prds=productid:16409715420017856273,headlineOfferDocid:16409715420017856273,imageDocid:14548517628935580842,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Electro.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=GeForce RTX 5050&prds=catalogid:5288291424690430008,productid:1817210615494884248,headlineOfferDocid:2021620388225746995,imageDocid:13730341571204189828,rds:PC_523879084426332695|PROD_PC_523879084426332695,gpcid:523879084426332695,mid:576462919165778627,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'arc-b580': {
    min: 2000,
    max: 2000,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Intel Arc B580&prds=catalogid:3859208528761457002,productid:12106106471833250284,headlineOfferDocid:3970608852043978530,imageDocid:830478452316517041,rds:PC_927538535564623274|PROD_PC_927538535564623274,gpcid:927538535564623274,mid:576462896431762221,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Electro.pl',
        url: 'https://www.electro.pl/komputery-i-tablety/podzespoly-komputerowe/karty-graficzne/karta-graficzna-asrock-intel-arc-b580-challenger-oc-12gb',
      },
      {
        label: 'Avans',
        url: 'https://www.avans.pl/komputery-i-tablety/podzespoly-komputerowe/karty-graficzne/karta-graficzna-asrock-intel-arc-b580-challenger-oc-12gb',
      },
    ],
  },
  'nv3-1tb': {
    min: 635,
    max: 646,
    tier: 'budget',
    checkedAt: '2026-11-21',
    sources: [
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=kingston%20nv3',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=kingston+nv3',
      },
    ],
  },
  '990-evo-plus-2tb': {
    min: 1715,
    max: 2148,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Kaufland.pl - Qualifind',
        url: 'https://www.google.pl/search?ibp=oshop&q=Samsung 990 EVO Plus 2TB&prds=catalogid:3632252123337195435,productid:10430403263856370474,headlineOfferDocid:1560396184375162978,imageDocid:13015526105913506169,rds:PC_17998804852810787892|PROD_PC_17998804852810787892,gpcid:17998804852810787892,mid:576462815436564675,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Samsung.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Samsung 990 EVO Plus 2TB&prds=catalogid:3632252123337195435,productid:10430403263856370474,headlineOfferDocid:11834583081607208085,imageDocid:13015526105913506169,rds:PC_17998804852810787892|PROD_PC_17998804852810787892,gpcid:17998804852810787892,mid:576462815436564675,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'IT Planet',
        url: 'https://www.google.pl/search?ibp=oshop&q=Samsung 990 EVO Plus 2TB&prds=catalogid:3632252123337195435,productid:10430403263856370474,headlineOfferDocid:12329721695591259028,imageDocid:13015526105913506169,rds:PC_17998804852810787892|PROD_PC_17998804852810787892,gpcid:17998804852810787892,mid:576462815436564675,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  '990-pro-2tb': {
    min: 1879,
    max: 2299,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'x-kom.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Samsung 990 PRO 2TB&prds=catalogid:9036574896027631059,productid:4505862150289895230,headlineOfferDocid:3956700126337326618,imageDocid:7777031680384087505,rds:PC_1771359071691708116|PROD_PC_1771359071691708116,gpcid:1771359071691708116,mid:576462751670899455,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'easyshop.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Samsung 990 PRO 2TB&prds=productid:15832771114121696360,headlineOfferDocid:15832771114121696360,imageDocid:121984545941746259,rds:PC_17998804852810787892|PROD_PC_17998804852810787892,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Samsung 990 PRO 2TB&prds=catalogid:15055908189683192975,productid:9006776261991378354,headlineOfferDocid:3958152831842664906,imageDocid:16622952276574566407,rds:PC_13803215368113598911|PROD_PC_13803215368113598911,gpcid:13803215368113598911,mid:576462917703621173,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'wd-blue-4tb-hdd': {
    min: 944,
    max: 1017,
    tier: 'value',
    checkedAt: '2026-11-21',
    sources: [
      {
        label: 'kacubo.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=WD Blue 4TB WD40EZAX&prds=catalogid:11952609536088805551,productid:3712735979578412358,headlineOfferDocid:16870497706217669429,imageDocid:10491258723395330770,rds:PC_5310263990319914481|PROD_PC_5310263990319914481,gpcid:7698679050028779123,mid:576462563328256894,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'SMB',
        url: 'https://www.google.pl/search?ibp=oshop&q=WD Blue 4TB WD40EZAX&prds=catalogid:13338032151911422958,productid:6997663198089125037,headlineOfferDocid:10689515512909732382,imageDocid:9371436603269375007,rds:PC_5099998308046673320|PROD_PC_5099998308046673320,gpcid:4817963232924753363,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=WD Blue 4TB WD40EZAX&prds=catalogid:7197090702025845354,productid:3985044391483810325,headlineOfferDocid:10232258302533813097,imageDocid:7960332036508832998,rds:PC_10682447558375122828|PROD_PC_10682447558375122828,gpcid:14052234650370433606,mid:576462576402359075,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  't705-2tb': {
    min: 1499,
    max: 1936,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Net-s.pl',
        url: 'https://www.net-s.pl/produkt/crucial-dysk-ssd-t705-2tb-m2-nvme-2280-pcie-50-14500-12700-1548960;20-g-10',
      },
      {
        label: 'Kubartech sp z o.o',
        url: 'https://kubartech.pl/10046-dysk-ssd-t705-2tb-m-2-nvme-2280-pcie-5-0-14500-12700.html',
      },
      {
        label: 'Morele.net',
        url: 'https://www.morele.net/dysk-ssd-crucial-t705-2tb-m-2-2280-pci-e-x4-gen5-nvme-ct2000t705ssd3-13181670/',
      },
    ],
  },
  'nv3-2tb': {
    min: 1259,
    max: 1399,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'x-kom.pl',
        url: 'https://www.x-kom.pl/p/1273430-dysk-ssd-kingston-2tb-m.2-pcie-gen4-nvme-nv3.html',
      },
      {
        label: 'Neonet',
        url: 'https://neonet.pl/p/1273430-dysk-ssd-i-hdd-kingston-2tb-m.2-pcie-gen4-nvme-nv3.html',
      },
      {
        label: 'Allegro',
        url: 'https://allegro.pl/produkt/kingston-dysk-ssd-nv3-2tb-m-2-2280-pci-e-4-0-nvme-6000-5000-8b506a35-f981-4c48-a413-4713327f8eaa?offerId=18106893695',
      },
    ],
  },
  'sn850x-4tb': {
    min: 3862,
    max: 4514,
    tier: 'flagship',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Empik.com',
        url: 'https://www.empik.com/dysk-ssd-wd-black-sn850x-4tb-m-2-2280-pcie-nvme-7300-6600-mb-s-wds400t2x0e-western-digital,p1355228970,elektronika-p?mpShopId=7432',
      },
      {
        label: 'Kaufland.pl - SupertechPL',
        url: 'https://www.kaufland.pl/product/442182301/?id_unit=394516908134',
      },
      {
        label: 'SuperTech.pl',
        url: 'https://supertech.pl/produkt/western_digital_black_wd_black_sn850x_nvme_4_tb_m_2_pci_express_4_0_100925032.html',
      },
    ],
  },
  'ironwolf-8tb': {
    min: 1396,
    max: 1827,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Seagate IronWolf 8TB&prds=productid:10844575403941729951,headlineOfferDocid:10844575403941729951,imageDocid:15648107382124075448,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Sferis.pl',
        url: 'https://www.sferis.pl/dysk-twardy-hdd-seagate-ironwolf-8tb-3-5-sata-st8000vn002-i340341',
      },
      {
        label: 'Comel-it',
        url: 'https://sklep.comel-it.com/pl/products/st8000vn002-seagate-ironwolf-8tb-st8000vn002-28906.googleshoppingpl.html',
      },
    ],
  },
  'system-power-10-550': {
    min: null,
    max: null,
    tier: 'budget',
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-be+quiet+system+power+10+550w',
      },
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=system%20power%2010%20550w',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=be+quiet+system+power+10+550w',
      },
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=system+power+10+550w',
      },
    ],
    note: 'Replaced in shops by the System Power 11 550 W, 249 to 259 zł.',
  },
  'pure-power-12m-650': {
    min: null,
    max: null,
    tier: 'value',
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-be+quiet+pure+power+12+m+650w',
      },
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=pure%20power%2012%20m%20650w',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=be+quiet+pure+power+12+m+650w',
      },
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=pure+power+12+m',
      },
    ],
    note: 'One Ceneo offer at 1665 zł was treated as an outlier. x-kom sells the Pure Power 13 M 650 W at 469 zł.',
  },
  'pure-power-12m-750': {
    min: null,
    max: null,
    tier: 'midrange',
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-be+quiet+pure+power+12+m+750w',
      },
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=pure%20power%2012%20m%20750w',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=be+quiet+pure+power+12+m+650w',
      },
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=pure+power+12+m',
      },
    ],
    note: 'One Ceneo offer at 1347.50 zł was treated as an outlier. x-kom sells the Pure Power 13 M 750 W at 499 zł.',
  },
  'focus-gx-850': {
    min: 729,
    max: 762,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Seasonic Focus GX-850&prds=catalogid:8131953883043629313,productid:17343233759530696297,headlineOfferDocid:15806468338098502194,imageDocid:11981454215354285402,rds:PC_7082731900259790008|PROD_PC_7082731900259790008,gpcid:13988355572479791001,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Madman Gaming',
        url: 'https://www.google.pl/search?ibp=oshop&q=Seasonic Focus GX-850&prds=catalogid:4189803045846212247,productid:5706990137322464433,headlineOfferDocid:12717774155396125312,imageDocid:1986275641700124959,rds:PC_12138608549219488499|PROD_PC_12138608549219488499,gpcid:14934359980275381488,mid:576462919901425766,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'AiO',
        url: 'https://www.google.pl/search?ibp=oshop&q=Seasonic Focus GX-850&prds=catalogid:4189803045846212247,productid:5706990137322464433,headlineOfferDocid:4267106016580354711,imageDocid:1986275641700124959,rds:PC_12138608549219488499|PROD_PC_12138608549219488499,gpcid:14934359980275381488,mid:576462919901425766,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'prime-tx-1000': {
    min: null,
    max: null,
    tier: 'flagship',
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-seasonic+prime+tx+1000w+titanium',
      },
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-seasonic+prime+tx-1000',
      },
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=seasonic%20prime%20tx%201000',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=seasonic+prime+tx+1000',
      },
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=seasonic+prime+tx',
      },
    ],
  },
  sf750: {
    min: 703,
    max: 773,
    tier: 'midrange',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-corsair+sf750',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=corsair+sf750',
      },
    ],
    note: '2024 revision. x-kom listed it out of stock.',
  },
  rm850x: {
    min: 659,
    max: 694,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'GenAccord Tadeusz Trzaskowski',
        url: 'https://www.google.pl/search?ibp=oshop&q=Corsair RM850x&prds=productid:1301681290880236798,headlineOfferDocid:1301681290880236798,imageDocid:13263208443615731366,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Amazon.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Corsair RM850x&prds=catalogid:4744672154733375785,productid:18171335536875342153,headlineOfferDocid:1077754837593524528,imageDocid:14487309449281572761,rds:PC_15972542325721947821|PROD_PC_15972542325721947821,gpcid:15972542325721947821,mid:576462918593456915,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Corsair RM850x&prds=catalogid:10889416350509960847,productid:9631701807195438897,headlineOfferDocid:9070070881492803166,imageDocid:15287501714751854968,rds:PC_12947232585040841631|PROD_PC_12947232585040841631,gpcid:12947232585040841631,mid:576462581314771163,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'mpg-a1000g': {
    min: 499,
    max: 699,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'x-kom.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI MPG A1000G PCIE5&prds=catalogid:18027646796552315561,productid:16456503385150320304,headlineOfferDocid:6967849818393224208,imageDocid:15783149595323452518,rds:PC_2899543229082849692|PROD_PC_2899543229082849692,gpcid:2899543229082849692,mid:576462897991509208,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Taniomania.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI MPG A1000G PCIE5&prds=catalogid:12850104338967009312,productid:6227707667429369530,headlineOfferDocid:9787779749601458349,imageDocid:10626717661378874906,rds:PC_14861586063177090839|PROD_PC_14861586063177090839,gpcid:3167247389209849120,mid:576462892695691020,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Sklep online MSI',
        url: 'https://www.google.pl/search?ibp=oshop&q=MSI MPG A1000G PCIE5&prds=catalogid:14168768206158514930,productid:7990212929520259566,headlineOfferDocid:4963781903947667811,imageDocid:1824904338643302715,rds:PC_15664601432637607211|PROD_PC_15664601432637607211,gpcid:15799711205074017746,mid:576462918442862216,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  sf850l: {
    min: 649,
    max: 649,
    tier: 'midrange',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Proline',
        url: 'https://proline.pl/?qp=corsair+sf850l',
      },
    ],
    note: 'One shop only. Not listed on Ceneo, x-kom or Morele.',
  },
  'system-power-11-750': {
    min: 329,
    max: 349,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'ProLine SA',
        url: 'https://proline.pl/zasilacz-be-quiet-system-power-11-750w-bp012eu-p8369124',
      },
      {
        label: 'Zadowolenie.pl',
        url: 'https://www.zadowolenie.pl/be-quiet-zasilacz-system-power-11-750w-80-bronze',
      },
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=be quiet! System Power 11 750W&prds=catalogid:3754096984275402797,productid:9865761014031127365,headlineOfferDocid:3663397338213435246,imageDocid:12575812707870088709,rds:PC_5130587044199409000|PROD_PC_5130587044199409000,gpcid:5130587044199409000,mid:576462826142117271,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'focus-2': {
    min: 269,
    max: 349,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'techlord.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Focus 2&prds=catalogid:504504289905495113,productid:1771410594000520533,headlineOfferDocid:3696498292414315058,imageDocid:3866266161902056848,rds:PC_15130830350309708972|PROD_PC_15130830350309708972,gpcid:7174046415535077858,mid:576462915865662245,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Focus 2&prds=catalogid:504504289905495113,productid:1771410594000520533,headlineOfferDocid:6271070843732959077,imageDocid:3866266161902056848,rds:PC_15130830350309708972|PROD_PC_15130830350309708972,gpcid:7174046415535077858,mid:576462915865662245,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Amazon.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Focus 2&prds=catalogid:14535114196820785674,productid:18219404980396954437,headlineOfferDocid:7115411910106147933,imageDocid:857214109425503078,rds:PC_7174046415535077858|PROD_PC_7174046415535077858,gpcid:11776733299348363605,mid:576462915865662245,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  north: {
    min: 617,
    max: 680,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design North&prds=catalogid:5813659305840374213,productid:6042382488680801872,headlineOfferDocid:444662328845370978,imageDocid:11641538706932285498,rds:PC_7789615902845815040|PROD_PC_7789615902845815040,gpcid:7091480240335018370,mid:576462919172727003,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Apollo.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design North&prds=catalogid:17011270328668548681,productid:8533683356420373890,headlineOfferDocid:1908142097494137706,imageDocid:11697607732058784033,gpcid:8650832159615383670,mid:576462918410245284,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Kaufland.pl - SupertechPL',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design North&prds=catalogid:14315562422354673925,productid:1773943870369906101,headlineOfferDocid:5615279447943241719,imageDocid:13819833570331338331,rds:PC_1050030852388220568|PROD_PC_1050030852388220568,gpcid:1050030852388220568,mid:576462919172727003,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'define-7': {
    min: 771,
    max: 839,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'PCX Poland',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Define 7&prds=catalogid:3501532206490407763,productid:16584365643919864667,headlineOfferDocid:10519255428617066463,imageDocid:18070531467954753518,rds:PC_13847332516683251618|PROD_PC_13847332516683251618,gpcid:13847332516683251618,mid:576462809767951029,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Define 7&prds=catalogid:15356105355308710883,productid:1845978484625543151,headlineOfferDocid:7901733395660909444,imageDocid:10754228684502439341,rds:PC_13847332516683251618|PROD_PC_13847332516683251618,gpcid:8619853226656063751,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Buy-IT.pl',
        url: 'https://buy-it.pl/product/obudowa-define-7-black-tg-dark-tint-atx-117089/',
      },
    ],
  },
  terra: {
    min: 853,
    max: 944,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Vico - Komputery',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Terra&prds=catalogid:6080050680207378984,productid:540138897388152473,headlineOfferDocid:17673002913840115703,imageDocid:13969264827579358390,rds:PC_14742621546085635998|PROD_PC_14742621546085635998,gpcid:14742621546085635998,mid:576462895424743110,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Amazon.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Terra&prds=catalogid:6080050680207378984,productid:540138897388152473,headlineOfferDocid:370511967143119045,imageDocid:13969264827579358390,rds:PC_14742621546085635998|PROD_PC_14742621546085635998,gpcid:14742621546085635998,mid:576462895424743110,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Terra&prds=catalogid:809029413161409469,productid:17541232904974014024,headlineOfferDocid:8396413317538648644,imageDocid:13563963684626269164,rds:PC_4699838398702703295|PROD_PC_4699838398702703295,gpcid:4699838398702703295,mid:576462919751409657,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'node-304': {
    min: 394,
    max: 430,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.morele.net/obudowa-fractal-design-node-304-fd-ca-node-304-bl-536624/',
      },
      {
        label: 'kakto.pl',
        url: 'https://www.kakto.pl/fractal-design-fd-ca-node-304-bl',
      },
      {
        label: 'KR System',
        url: 'https://www.krsystem.pl/fractal_design_node_304-item-26079.html',
      },
    ],
  },
  'lancool-216': {
    min: 406,
    max: 475,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Empik.com',
        url: 'https://www.empik.com/lian-li-lancool-216-rgb-czarna-stal-szklo-hartowane-obudowa-komputera-mid-tower-atx-2-wentylatory-lian-li,p1448097722,elektronika-p?mpShopId=7847',
      },
      {
        label: 'Aquatuning',
        url: 'https://www.aquatuning.com/pl/detail/index/sArticle/25788?sPartner=googleshoppingpl',
      },
      {
        label: 'techlord.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Lian Li Lancool 216&prds=catalogid:11325103407663156861,productid:1171565275798214812,headlineOfferDocid:7047729864167849083,imageDocid:18284655929000184317,rds:PC_3509316932433901257|PROD_PC_3509316932433901257,gpcid:3509316932433901257,mid:576462581652012165,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'pop-air': {
    min: 361,
    max: 439,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Pop Air&prds=catalogid:17875294777813363132,productid:7020107769143334997,headlineOfferDocid:9330917428805964043,imageDocid:4169756498711978604,rds:PC_7443681412647033272|PROD_PC_7443681412647033272,gpcid:7443681412647033272,mid:576462581799006526,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Pop Air&prds=catalogid:10427725927023218048,productid:7133925401250208216,headlineOfferDocid:11929800323127921468,imageDocid:10228617572282923547,rds:PC_4470423623300086505|PROD_PC_4470423623300086505,gpcid:12873795108941199150,mid:576462852475594218,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Amazon.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Pop Air&prds=catalogid:10427725927023218048,productid:7133925401250208216,headlineOfferDocid:11061577260768990929,imageDocid:10228617572282923547,rds:PC_4470423623300086505|PROD_PC_4470423623300086505,gpcid:12873795108941199150,mid:576462852475594218,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'o11-dynamic-evo': {
    min: 793,
    max: 793,
    tier: 'high',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-lian+li+o11+dynamic+evo',
      },
    ],
    note: 'One white unit on Ceneo. Morele sells the RGB version at 699 to 769 zł.',
  },
  'meshify-2-compact': {
    min: 527,
    max: 594,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Empik.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Meshify 2 Compact&prds=catalogid:7645087818678836099,productid:448360210315447550,headlineOfferDocid:3755420374650262697,imageDocid:9144159622142248827,rds:PC_8273815255313386084|PROD_PC_8273815255313386084,gpcid:8273815255313386084,mid:576462737558463769,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Meshify 2 Compact&prds=catalogid:7645087818678836099,productid:448360210315447550,headlineOfferDocid:12106347920290752451,imageDocid:9144159622142248827,rds:PC_8273815255313386084|PROD_PC_8273815255313386084,gpcid:8273815255313386084,mid:576462737558463769,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Amazon.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Fractal Design Meshify 2 Compact&prds=catalogid:7645087818678836099,productid:448360210315447550,headlineOfferDocid:15046526957950189512,imageDocid:9144159622142248827,rds:PC_8273815255313386084|PROD_PC_8273815255313386084,gpcid:8273815255313386084,mid:576462737558463769,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'ncase-m1': {
    min: null,
    max: null,
    tier: 'flagship',
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-ncase+m1',
      },
      {
        label: 'x-kom',
        url: 'https://www.x-kom.pl/szukaj?q=ncase%20m1',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=ncase+m1',
      },
    ],
  },
  'assassin-x-120': {
    min: 63,
    max: 89,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'techlord.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Thermalright Assassin X 120 R SE&prds=catalogid:17875225766526565260,productid:12607778759346177624,headlineOfferDocid:15231946947470921888,imageDocid:2632237099067350163,rds:PC_11966400734799744311|PROD_PC_11966400734799744311,gpcid:11966400734799744311,mid:576462876737981164,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Thermalright Assassin X 120 R SE&prds=catalogid:17875225766526565260,productid:12607778759346177624,headlineOfferDocid:2827353928022827897,imageDocid:2632237099067350163,rds:PC_11966400734799744311|PROD_PC_11966400734799744311,gpcid:11966400734799744311,mid:576462876737981164,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Thermalright Assassin X 120 R SE&prds=productid:15557056937043890024,headlineOfferDocid:15557056937043890024,imageDocid:3746643438579125732,rds:PC_11966400734799744311|PROD_PC_11966400734799744311,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'peerless-assassin-120': {
    min: 125,
    max: 199,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=Thermalright Peerless Assassin 120 SE&prds=catalogid:2620049351462731410,productid:13254169872096563862,headlineOfferDocid:14634615450234812509,imageDocid:1577550168272501737,rds:PC_5885202554621238994|PROD_PC_5885202554621238994,gpcid:5885202554621238994,mid:576462917235192949,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Thermalright Peerless Assassin 120 SE&prds=productid:15247429500071294476,headlineOfferDocid:15247429500071294476,imageDocid:8972350148549027880,rds:PC_5488615386803592977|PROD_PC_5488615386803592977,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'techpaka.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Thermalright Peerless Assassin 120 SE&prds=catalogid:6984948372795417662,productid:4106006181582245098,headlineOfferDocid:11914528529279034996,imageDocid:12463916240996093526,rds:PC_3582283182597529846|PROD_PC_3582283182597529846,gpcid:3582283182597529846,mid:576462918344898050,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'nh-d15-g2': {
    min: 659,
    max: 659,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Noctua NH-D15 G2&prds=catalogid:17615717382206263245,productid:809139655802738621,headlineOfferDocid:2093840416506646023,imageDocid:18323338936554037890,rds:PC_4929882413932304746|PROD_PC_4929882413932304746,gpcid:4929882413932304746,mid:576462566979082182,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Komputronik.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Noctua NH-D15 G2&prds=catalogid:17877289817361828976,productid:2435354277802016712,headlineOfferDocid:14792048009309431149,imageDocid:14231524436183514810,rds:PC_4929882413932304746|PROD_PC_4929882413932304746,gpcid:7735437418242653994,mid:576462916470013166,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'x-kom.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Noctua NH-D15 G2&prds=catalogid:17615717382206263245,productid:809139655802738621,headlineOfferDocid:16223355168382518364,imageDocid:18323338936554037890,rds:PC_4929882413932304746|PROD_PC_4929882413932304746,gpcid:4929882413932304746,mid:576462566979082182,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'nh-l12s': {
    min: 324,
    max: 339,
    tier: 'midrange',
    checkedAt: '2026-12-17',
    sources: [
      {
        label: 'RTV Euro AGD',
        url: 'https://www.google.pl/search?ibp=oshop&q=Noctua NH-L12S&prds=catalogid:10351524447996213475,productid:8975720437328210333,headlineOfferDocid:1059158434242696784,imageDocid:5954751204897743491,rds:PC_6417291916546028246|PROD_PC_6417291916546028246,gpcid:6417291916546028246,mid:576462575311553952,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Sferis - ERLI.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Noctua NH-L12S&prds=productid:16404014888130963828,headlineOfferDocid:16404014888130963828,imageDocid:11802870424812846230,rds:PC_6417291916546028246|PROD_PC_6417291916546028246,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Microless.com',
        url: 'https://www.google.pl/search?ibp=oshop&q=Noctua NH-L12S&prds=catalogid:10351524447996213475,productid:8975720437328210333,headlineOfferDocid:526512054781431212,imageDocid:5954751204897743491,rds:PC_6417291916546028246|PROD_PC_6417291916546028246,gpcid:6417291916546028246,mid:576462575311553952,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'liquid-freezer-iii-240': {
    min: 429,
    max: 429,
    tier: 'midrange',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-ACFRE00150A',
      },
    ],
    note: 'Only the ARGB White non-Pro was listed. The Pro 240 sells from 349 zł.',
  },
  'liquid-freezer-iii-360': {
    min: 429,
    max: 599,
    tier: 'high',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-ACFRE00152A',
      },
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-arctic+liquid+freezer+iii+pro',
      },
    ],
    note: 'Non-Pro stock only. The Pro 360 sells from 422 zł.',
  },
  'phantom-spirit-120': {
    min: 147,
    max: 209,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Cablio',
        url: 'https://cablio-tech.pl/produkt/chlodzenie-cpu-thermalright-phantom-spirit-120-se-black/',
      },
      {
        label: 'KR System',
        url: 'https://www.krsystem.pl/thermalright_phantom_spirit_120_se_argb_cpu_cooler__120mm_dual-item-79208.html',
      },
      {
        label: 'Allegro',
        url: 'https://allegro.pl/produkt/thermalright-chlodnica-procesora-7-rurek-phantom-spirit-120-se-amd-intel-8b2431b7-2c73-41ff-91e8-06963d18471f?offerId=17542580635',
      },
    ],
  },
  'nh-u12a': {
    min: 522,
    max: 540,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'balta.pl',
        url: 'https://balta.pl/produkt/wentylator-cpu-noctua-nh-u12a-2/',
      },
      {
        label: 'SuperTech.pl',
        url: 'https://supertech.pl/produkt/noctua_nh_u12a_system_chlodzenia_komputerow_procesor_chlodnica_wentylator_12_cm_bezowy_brazowy_srebrny_1_szt__70119840.html',
      },
      {
        label: 'ProLine SA',
        url: 'https://proline.pl/noctua-nh-u12a-p1344571',
      },
    ],
  },
  ak620: {
    min: 239,
    max: 244,
    tier: 'midrange',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-deepcool+ak620+digital',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=deepcool+ak620+digital',
      },
    ],
    note: 'White version.',
  },
  'kraken-360': {
    min: 900,
    max: 900,
    tier: 'high',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-nzxt+kraken+360+rgb',
      },
    ],
    note: 'x-kom sells the newer Kraken Plus 360 RGB at 979 zł.',
  },
  'liquid-freezer-iii-420': {
    min: 459,
    max: 656,
    tier: 'high',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Mironet.pl',
        url: 'https://www.mironet.pl/arctic-liquid-freezer-iii-420-argb-bialy-3x-140-mm-225-db-przy-1900-obrmin-699-cfm-amd-intel+dp710051/',
      },
      {
        label: 'Buy-IT.pl',
        url: 'https://buy-it.pl/product/arctic-liquid-freezer-iii-argb-white-chlodzenie-165894/',
      },
      {
        label: 'Empik.com',
        url: 'https://www.empik.com/chlodzenie-wodne-arctic-liquid-freezer-iii-420-argb-white-acfre00153a-arctic,p1502554138,elektronika-p?mpShopId=28440',
      },
    ],
  },
  'stock-wraith': {
    min: 35,
    max: 37,
    tier: 'budget',
    checkedAt: '2026-12-17',
    sources: [
      {
        label: 'Morele.net',
        url: 'https://www.google.pl/search?ibp=oshop&q=AMD Wraith Stealth&prds=catalogid:1953027053418663739,productid:7304110247968421812,headlineOfferDocid:8916868200369076878,imageDocid:17288816950752236445,rds:PC_5074426293015544137|PROD_PC_5074426293015544137,gpcid:5074426293015544137,mid:576462581482148235,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=AMD Wraith Stealth&prds=productid:8674715690025526178,headlineOfferDocid:8674715690025526178,imageDocid:8883621707077862718,rds:PC_13742912446674444267|PROD_PC_13742912446674444267,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=AMD Wraith Stealth&prds=catalogid:14720218346181129716,productid:15235295917765602803,headlineOfferDocid:9854939598222132744,imageDocid:16617487175535254498,rds:PC_11379893147240411115|PROD_PC_11379893147240411115,gpcid:11379893147240411115,mid:576462917587685803,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'core-i5-14400': {
    min: 741,
    max: 779,
    tier: 'budget',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Komputronik.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i5-14400&prds=catalogid:17515181984559529381,productid:14705190815555592422,headlineOfferDocid:6559434850053962986,imageDocid:15230671788628450995,rds:PC_3290211446390791309|PROD_PC_3290211446390791309,gpcid:3290211446390791309,mid:576462793972299521,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i5-14400&prds=catalogid:17515181984559529381,productid:14705190815555592422,headlineOfferDocid:15264881175734082627,imageDocid:15230671788628450995,rds:PC_3290211446390791309|PROD_PC_3290211446390791309,gpcid:3290211446390791309,mid:576462793972299521,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Allegro',
        url: 'https://www.google.pl/search?ibp=oshop&q=Procesor Intel Core i5-14400&prds=catalogid:13072704297317027847,productid:2107684771523101432,headlineOfferDocid:14387693487484059662,imageDocid:16356932718692766273,rds:PC_11560384954296108749|PROD_PC_11560384954296108749,gpcid:16852418166583401134,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'b650i-ax': {
    min: 598,
    max: 710,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'Proshop.pl',
        url: 'https://www.proshop.pl/Plyta-glowna/GIGABYTE-B650I-AX-Plyta-glowna-AMD-B650-AMD-AM5-DDR5-RAM-Mini-ITX/3234420',
      },
      {
        label: 'Netland24',
        url: 'https://netland24.pl/sklep/645798/Plyta-glowna-GIGABYTE-B650I-AX',
      },
      {
        label: 'Morele.net',
        url: 'https://www.morele.net/plyta-glowna-gigabyte-b650i-ax-13132462/',
      },
    ],
  },
  'system-power-11-550': {
    min: 249,
    max: 283,
    tier: 'budget',
    checkedAt: '2026-11-21',
    sources: [
      {
        label: 'Backbone Krzysztof Raczyński',
        url: 'https://www.google.pl/search?ibp=oshop&q=be quiet! System Power 11 550W&prds=productid:4428705553405623661,headlineOfferDocid:4428705553405623661,imageDocid:2851795655883809779,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'balta.pl',
        url: 'https://www.google.pl/search?ibp=oshop&q=be quiet! System Power 11 550W&prds=productid:10650567898054498386,headlineOfferDocid:10650567898054498386,imageDocid:5734580819216618378,rds:PC_5364386741935077634|PROD_PC_5364386741935077634,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=be quiet! System Power 11 550W&prds=catalogid:17026253034443366051,productid:6874441350142195541,headlineOfferDocid:13395356408209349840,imageDocid:12575812707870088709,rds:PC_5364386741935077634|PROD_PC_5364386741935077634,gpcid:5364386741935077634,mid:576462517855401575,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'pure-power-13m-650': {
    min: 449,
    max: 479,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'x-kom.pl',
        url: 'https://www.x-kom.pl/p/1346045-zasilacz-do-komputera-be-quiet!-pure-power-13-m-650w-80-plus-gold.html',
      },
      {
        label: 'Neonet',
        url: 'https://neonet.pl/p/1346045-zasilacz-komputerowy-be-quiet!-pure-power-13-m-650w-80-plus-gold.html',
      },
      {
        label: 'Morele.net',
        url: 'https://www.morele.net/zasilacz-be-quiet-pure-power-13-m-650w-bp025eu-15310702/',
      },
    ],
  },
  'pure-power-13m-850': {
    min: 591,
    max: 675,
    tier: 'value',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'OleOle!',
        url: 'https://www.oleole.pl/zasilacze-do-komputerow-pc/be-quiet-zasilacz-pure-power-13m-850-gold-mod-b.bhtml?from=dr',
      },
      {
        label: 'Empik.com',
        url: 'https://www.empik.com/be-quiet-zasilacz-pure-power-13-m-850w-atx-3-1-80-gold-inny-producent,p1636211299,elektronika-p?mpShopId=4942',
      },
      {
        label: 'Media Expert',
        url: 'https://www.mediaexpert.pl/komputery-i-tablety/podzespoly-komputerowe/zasilacze/zasilacz-be-quiet-pure-power-13-m-850w-80-plus-gold',
      },
    ],
  },
  'liquid-freezer-iii-pro-360': {
    min: 379,
    max: 439,
    tier: 'midrange',
    checkedAt: '2026-12-31',
    sources: [
      {
        label: 'PCX Poland',
        url: 'https://www.google.pl/search?ibp=oshop&q=Arctic Liquid Freezer III Pro 360&prds=productid:9968262935479629053,headlineOfferDocid:9968262935479629053,imageDocid:8573868412429637225,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Media Expert',
        url: 'https://www.google.pl/search?ibp=oshop&q=Arctic Liquid Freezer III Pro 360&prds=catalogid:256479793367009982,productid:9831126383018367861,headlineOfferDocid:17975946965869683902,imageDocid:18170472534069314483,rds:PC_15809806876769694827|PROD_PC_15809806876769694827,gpcid:15809806876769694827,mid:576462556713096374,pvt:hg&hl=pl&gl=pl&udm=28',
      },
      {
        label: 'Kaufland.pl - Morelenet',
        url: 'https://www.google.pl/search?ibp=oshop&q=Arctic Liquid Freezer III Pro 360&prds=productid:13610268331791836821,headlineOfferDocid:13610268331791836821,imageDocid:12469015700822322149,rds:PC_1973547613412656114|PROD_PC_1973547613412656114,pvt:hg&hl=pl&gl=pl&udm=28',
      },
    ],
  },
  'class:custom-loop': {
    min: null,
    max: null,
    reason: 'no-offer',
    checkedAt: '2026-11-06',
    sources: [
      {
        label: 'Ceneo',
        url: 'https://www.ceneo.pl/;szukaj-ek+quantum+zestaw+chlodzenia+wodnego',
      },
      {
        label: 'Morele',
        url: 'https://www.morele.net/wyszukiwarka/?q=zestaw+chlodzenia+wodnego+custom+loop+ek',
      },
    ],
    note: 'Polish shops list single loop components, not complete kits.',
    manual: true,
  },
};
