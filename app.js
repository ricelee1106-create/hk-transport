/* © 2026 米等車（RICE LEE）版權所有。官方網站：https://ricelee1106-create.github.io/hk-transport/
   未經授權不得複製、改作、冒充或作商業用途／收費轉售。
   交通資料屬各營辦商／政府所有；本聲明涵蓋程式碼、設計、名稱同標誌。 */
'use strict';
/* 米等車 Android — UI + logic. Pure logic is exported for node tests. */
try { console.log('%c© 2026 米等車（RICE LEE）版權所有\n官方網站：https://ricelee1106-create.github.io/hk-transport/\n未經授權不得複製、改作、冒充或作商業用途／收費轉售。', 'color:#047857;font-weight:bold'); } catch (e) {}
const MODE_KEYS = ['kmb', 'ctb', 'gmb', 'mtr', 'nlb'];
const MODE_NAMES = ['九巴／龍運', '城巴', '綠色小巴', '港鐵', '嶼巴'];
const MODE_SHORT = ['九巴', '城巴', '小巴', '港鐵', '嶼巴'];
const MODE_COLOURS = ['#c8102e', '#0057a8', '#009444', '#0369a1', '#e67e22'];
/* MTR line colours as shown on the MTR system map (Wikipedia line
   infoboxes "Color on map", cross-checked 2026-12-21; 屯馬綫 brown
   inherited from 馬鞍山綫 #923011). Text colour chosen per line for
   readable contrast on the badge (dark ink on light lines). */
const MTR_LINE_COLOURS = {
  '觀塘綫':   { bg: '#00AB4E', fg: '#14231F' }, // green
  '荃灣綫':   { bg: '#ED1D24', fg: '#FFFFFF' }, // red
  '港島綫':   { bg: '#007DC5', fg: '#FFFFFF' }, // dark blue
  '東鐵綫':   { bg: '#53B7E8', fg: '#14231F' }, // light blue
  '屯馬綫':   { bg: '#923011', fg: '#FFFFFF' }, // brown
  '將軍澳綫': { bg: '#7D499D', fg: '#FFFFFF' }, // purple
  '東涌綫':   { bg: '#F7943E', fg: '#14231F' }, // orange
  '機場快綫': { bg: '#00888A', fg: '#FFFFFF' }, // teal
  '迪士尼綫': { bg: '#F173AC', fg: '#14231F' }, // pink
  '南港島綫': { bg: '#BAC429', fg: '#14231F' }  // lime
};
function mtrLineColour(code) {
  return MTR_LINE_COLOURS[code] || { bg: '#0369A1', fg: '#FFFFFF' };
}
/* Inline badge style: MTR badges take their line colour; other modes
   keep operator identity colours from style.css. */
function badgeStyleFor(mode, code) {
  if (mode !== 3) return '';
  const c = mtrLineColour(code);
  return ' style="background:' + c.bg + ';color:' + c.fg + '"';
}
const WAIT_EST = [5, 6, 7, 3, 6];        // default wait minutes per mode
const SPEED_KMH = [21, 21, 24, 38, 21];   // in-vehicle speed estimate
const DWELL_MIN = [0.35, 0.35, 0.3, 0.5, 0.35];

const PLACES = [
  ['中環',22.2819,114.1582],['金鐘',22.2799,114.1648],['灣仔',22.2770,114.1736],
  ['銅鑼灣',22.2802,114.1849],['北角',22.2911,114.2006],['筲箕灣',22.2793,114.2297],
  ['柴灣',22.2647,114.2372],['上環',22.2859,114.1522],['西環',22.2876,114.1287],
  ['香港大學',22.2840,114.1371],['香港仔',22.2483,114.1550],['黃竹坑',22.2478,114.1683],
  ['鴨脷洲',22.2417,114.1530],['海洋公園',22.2467,114.1757],['赤柱',22.2187,114.2120],
  ['中環碼頭',22.2872,114.1606],['尖沙咀',22.2988,114.1722],['尖沙咀碼頭',22.2937,114.1688],
  ['佐敦',22.3049,114.1717],['油麻地',22.3132,114.1706],['旺角',22.3193,114.1694],
  ['太子',22.3245,114.1687],['深水埗',22.3302,114.1622],['長沙灣',22.3356,114.1547],
  ['美孚',22.3375,114.1378],['石硤尾',22.3318,114.1689],['九龍塘',22.3373,114.1759],
  ['樂富',22.3380,114.1868],['黃大仙',22.3420,114.1933],['鑽石山',22.3402,114.2017],
  ['慈雲山',22.3490,114.2010],['新蒲崗',22.3372,114.1986],['彩虹',22.3347,114.2086],
  ['九龍灣',22.3236,114.2088],['牛頭角',22.3168,114.2187],['觀塘',22.3123,114.2263],
  ['藍田',22.3066,114.2336],['油塘',22.2976,114.2375],['秀茂坪',22.3180,114.2347],
  ['紅磡',22.3033,114.1816],['土瓜灣',22.3186,114.1887],['何文田',22.3097,114.1827],
  ['啟德',22.3233,114.1927],['將軍澳',22.3079,114.2603],['寶琳',22.3224,114.2579],
  ['康城',22.2953,114.2700],['調景嶺',22.3047,114.2518],['西貢',22.3819,114.2735],
  ['沙田',22.3817,114.1876],['大圍',22.3733,114.1785],['火炭',22.3926,114.1910],
  ['馬鞍山',22.4243,114.2312],['烏溪沙',22.4297,114.2386],['科學園',22.4273,114.2110],
  ['大埔',22.4500,114.1642],['粉嶺',22.4920,114.1381],['上水',22.5016,114.1278],
  ['荃灣',22.3717,114.1136],['葵芳',22.3573,114.1294],['葵涌',22.3637,114.1313],
  ['青衣',22.3586,114.1080],['屯門',22.3917,113.9767],['元朗',22.4445,114.0222],
  ['天水圍',22.4596,114.0033],['東涌',22.2895,113.9413],['機場',22.3153,113.9368],
  ['迪士尼樂園',22.3130,114.0413],['大澳',22.2520,113.8620],['長洲',22.2084,114.0288],
  ['香港國際機場',22.3153,113.9368]
].map(p => ({ name: p[0], lat: p[1], lng: p[2], kind: '地區／地點' }));

/* v2.54 keyword landmark search; v2.66 mall table expanded
   (91 more malls/plazas, ALS-checked) and district+partial-name
   typing (「銅鑼灣時」) now suggests Times Square. Original:
   v2.54 friend feedback: keyword landmark search. Government ALS
   knows buildings/estates but not shop/mall names, so
   "causeway bay donki" / "causway bay sogo" found nothing while
   Google Maps understood. This small table of popular malls,
   landmarks, chain branches, universities and hospitals (coords +
   address from ALS / station data, checked 2026-12-22) is matched
   locally and instantly, with spelling tolerance; ALS still runs
   for everything else. [name, nameEn, lat, lng, address, aliases,
   district keywords] */
const LANDMARKS = [["唐吉訶德銅鑼灣名珠城店","DON DON DONKI Causeway Bay",22.28088,114.18562,"灣仔區 · 記利佐治街25號","donki|don don donki|唐吉訶德|唐吉柯德","銅鑼灣 causeway bay"],["唐吉訶德尖沙咀美麗華店","DON DON DONKI Tsim Sha Tsui",22.30027,114.17243,"油尖旺區 · 彌敦道118號","donki|don don donki|唐吉訶德","尖沙咀 tsim sha tsui tst"],["唐吉訶德荃灣海之戀店","DON DON DONKI Tsuen Wan",22.36766,114.11017,"荃灣區 · 海之戀 · 大河道100號","donki|don don donki|唐吉訶德","荃灣 tsuen wan"],["唐吉訶德將軍澳店","DON DON DONKI Tseung Kwan O",22.3071,114.25819,"西貢區 · 將軍澳中心 · 唐德街9號","donki|don don donki|唐吉訶德","將軍澳 tseung kwan o tko"],["唐吉訶德黃埔店","DON DON DONKI Whampoa",22.30404,114.18985,"九龍城區 · 黃埔花園 · 船景街10號","donki|don don donki|唐吉訶德","黃埔 紅磡 whampoa hung hom"],["崇光百貨銅鑼灣店","SOGO Causeway Bay",22.28032,114.18446,"灣仔區 · 軒尼詩道555號","sogo|崇光","銅鑼灣 causeway bay"],["崇光百貨啟德店","SOGO Kai Tak",22.33262,114.20072,"九龍城區 · 雙子匯 · 協調道12號","sogo|崇光","啟德 kai tak"],["宜家家居銅鑼灣店","IKEA Causeway Bay",22.28125,114.18648,"灣仔區 · 告士打道310號","ikea|宜家","銅鑼灣 causeway bay"],["宜家家居沙田店","IKEA Sha Tin",22.38532,114.18758,"沙田區 · 新城市中央廣場 · 沙田鄉事會路138號","ikea|宜家","沙田 sha tin"],["宜家家居九龍灣店","IKEA Kowloon Bay",22.31957,114.20848,"觀塘區 · 企業廣場五期 · 宏照道38號","ikea|宜家|megabox","九龍灣 kowloon bay"],["宜家家居荃灣店","IKEA Tsuen Wan",22.37085,114.1113,"荃灣區 · 荃灣廣場 · 大壩街4號","ikea|宜家","荃灣 tsuen wan"],["海港城","Harbour City",22.29868,114.16783,"油尖旺區 · 海港城 · 廣東道21號","harbour city|海港城","尖沙咀 tsim sha tsui tst"],["時代廣場","Times Square",22.27821,114.18257,"灣仔區 · 勿地臣街1號","times square|時代廣場","銅鑼灣 causeway bay"],["希慎廣場","Hysan Place",22.27979,114.18382,"灣仔區 · 軒尼詩道500號","hysan|希慎","銅鑼灣 causeway bay"],["國際金融中心商場","IFC Mall",22.28602,114.15763,"中西區 · 國際金融中心 · 金融街8號","ifc|國際金融中心","中環 central"],["圓方","Elements",22.30406,114.16157,"油尖旺區 · UNION SQUARE · 柯士甸道西1號","elements|圓方|icc","尖沙咀 西九龍 tsim sha tsui west kowloon"],["K11 MUSEA","K11 MUSEA",22.29418,114.17393,"油尖旺區 · VICTORIA DOCKSIDE · 梳士巴利道18號","k11 musea|k11","尖沙咀 tsim sha tsui tst"],["又一城","Festival Walk",22.33705,114.17487,"深水埗區 · 達之路80號","festival walk|又一城","九龍塘 kowloon tong"],["朗豪坊","Langham Place",22.31883,114.16848,"油尖旺區 · 朗豪坊 · 亞皆老街8號","langham place|朗豪坊","旺角 mong kok"],["創紀之城五期 apm","apm",22.31322,114.222,"觀塘區 · 觀塘道392號","apm|創紀之城","觀塘 kwun tong"],["德福廣場","Telford Plaza",22.32285,114.21224,"觀塘區 · 德福花園 · 偉業街33號","telford|德福","九龍灣 kowloon bay"],["太古城中心","Cityplaza",22.28676,114.21734,"東區 · 太古城 · 太古城道18號","cityplaza|太古城中心","太古 鰂魚涌 taikoo quarry bay"],["新城市廣場","New Town Plaza",22.38192,114.18828,"沙田區 · 新城市廣場 · 沙田正街18號","new town plaza|新城市","沙田 sha tin"],["形點","YOHO Mall",22.44542,114.0377,"元朗區 · 朗日路9號","yoho|形點","元朗 yuen long"],["屯門市廣場","tmtplaza",22.39406,113.97625,"屯門區 · 屯門市廣場 · 屯隆街3號","tmt plaza|tmtplaza|屯門市廣場","屯門 tuen mun"],["荃灣廣場","Tsuen Wan Plaza",22.37085,114.1113,"荃灣區 · 荃灣廣場 · 大壩街4號","tsuen wan plaza|荃灣廣場","荃灣 tsuen wan"],["新都會廣場","Metroplaza",22.35754,114.12676,"葵青區 · 新都會廣場 · 興芳路223號","metroplaza|新都會","葵芳 kwai fong"],["青衣城","Maritime Square",22.35927,114.10771,"葵青區 · 盈翠半島 · 青敬路33號","maritime square|青衣城","青衣 tsing yi"],["東薈城名店倉","Citygate Outlets",22.29117,113.94233,"離島區 · 東薈城 · 文東路51號","citygate|東薈城","東涌 tung chung"],["東港城","East Point City",22.31654,114.26467,"西貢區 · 東港城 · 重華路8號","east point city|東港城","坑口 hang hau 將軍澳"],["PopCorn","PopCorn",22.30767,114.25994,"西貢區 · 天晉 · 唐賢街9號","popcorn","將軍澳 tseung kwan o tko"],["新都城中心","Metro City Plaza",22.32241,114.25686,"西貢區 · 新都城 · 貿業路8號","metro city|新都城","寶琳 po lam 將軍澳"],["荷里活廣場","Hollywood Plaza",22.34081,114.20178,"黃大仙區 · 星河明居 · 龍蟠街3號","hollywood plaza|荷里活","鑽石山 diamond hill"],["黃大仙中心","Temple Mall",22.34132,114.19417,"黃大仙區 · 黃大仙下邨(二區) · 正德街103號","temple mall|黃大仙中心","黃大仙 wong tai sin"],["樂富廣場","Lok Fu Place",22.33777,114.18651,"黃大仙區 · 樂富邨 · 聯合道198號","lok fu place|樂富廣場","樂富 lok fu"],["Mikiki","Mikiki",22.33355,114.19686,"黃大仙區 · 譽‧港灣 · 太子道東638號","mikiki","新蒲崗 san po kong"],["始創中心","Pioneer Centre",22.32277,114.16902,"油尖旺區 · 彌敦道750號","pioneer centre|始創","太子 prince edward"],["西九龍中心","Dragon Centre",22.3312,114.15988,"深水埗區 · 欽州街37K號","dragon centre|西九龍中心","深水埗 sham shui po"],["美麗華廣場","Mira Place",22.30027,114.17243,"油尖旺區 · 彌敦道118號","mira place|美麗華","尖沙咀 tsim sha tsui tst"],["iSQUARE 國際廣場","iSQUARE",22.29676,114.17187,"油尖旺區 · 彌敦道63號","isquare|i square","尖沙咀 tsim sha tsui tst"],["黃埔天地","The Whampoa",22.305,114.19076,"九龍城區 · 黃埔花園 · 德安街7號","the whampoa|黃埔天地","黃埔 紅磡 whampoa hung hom"],["大埔超級城","Tai Po Mega Mall",22.45286,114.17106,"大埔區 · 大埔中心 · 安邦路3號","tai po mega mall|大埔超級城","大埔 tai po"],["上水廣場","Landmark North",22.50254,114.12783,"北區 · 龍琛路39號","landmark north|上水廣場","上水 sheung shui"],["馬鞍山廣場","Ma On Shan Plaza",22.4255,114.23136,"沙田區 · 海栢花園 · 西沙路608號","ma on shan plaza|馬鞍山廣場","馬鞍山 ma on shan"],["海洋公園","Ocean Park",22.24571,114.17458,"南區 · 黃竹坑道180號","ocean park|海洋公園","黃竹坑 wong chuk hang"],["香港迪士尼樂園","Hong Kong Disneyland",22.31611,114.04575,"離島區 · 大嶼山迪士尼樂園","disneyland|迪士尼","大嶼山 lantau"],["山頂凌霄閣","The Peak Tower",22.27125,114.14988,"中西區 · 山頂道128號","the peak|peak tower|山頂|凌霄閣","山頂 peak"],["天壇大佛","Big Buddha",22.25552,113.90821,"離島區 · 昂坪寶蓮禪寺","big buddha|大佛|天壇大佛","昂坪 ngong ping 大嶼山"],["西九文化區","West Kowloon Cultural District",22.3012,114.1575,"油尖旺區 · 西九文化區","west kowloon|西九文化區|西九","西九龍 west kowloon"],["香港故宮文化博物館","Hong Kong Palace Museum",22.30157,114.1559,"油尖旺區 · 博物館道8號","palace museum|故宮","西九 west kowloon"],["M+ 博物館","M+ Museum",22.30086,114.15914,"油尖旺區 · 博物館道38號","m+|m plus","西九 west kowloon"],["香港會議展覽中心","HKCEC",22.28318,114.17307,"灣仔區 · 香港會議展覽中心 · 博覽道1號","hkcec|convention centre|會展","灣仔 wan chai"],["香港體育館（紅館）","Hong Kong Coliseum",22.30146,114.18206,"油尖旺區 · 暢運道9號","coliseum|紅館","紅磡 hung hom"],["啟德體育園","Kai Tak Sports Park",22.32536,114.19674,"九龍城區 · 啟德體育園 · 承啟道38號","kai tak sports park|啟德體育園","啟德 kai tak"],["香港大球場","Hong Kong Stadium",22.27411,114.18998,"灣仔區 · 東院道55號","hong kong stadium|大球場","掃桿埔 causeway bay"],["跑馬地馬場","Happy Valley Racecourse",22.27426,114.17997,"灣仔區 · 體育道1號","happy valley racecourse|跑馬地馬場","跑馬地 happy valley"],["沙田馬場","Sha Tin Racecourse",22.39902,114.20352,"沙田區 · 彭福公園","sha tin racecourse|沙田馬場","沙田 sha tin"],["香港科學館","Hong Kong Science Museum",22.30109,114.17766,"油尖旺區 · 科學館道2號","science museum|科學館","尖沙咀 tsim sha tsui"],["香港歷史博物館","Hong Kong Museum of History",22.30175,114.17741,"油尖旺區 · 香港歷史博物館 · 漆咸道南100號","museum of history|歷史博物館","尖沙咀 tsim sha tsui"],["香港太空館","Hong Kong Space Museum",22.29424,114.17187,"油尖旺區 · 梳士巴利道10號","space museum|太空館","尖沙咀 tsim sha tsui"],["大館","Tai Kwun",22.28179,114.15412,"中西區 · 大館古蹟及藝術館 · 荷李活道10號","tai kwun|大館","中環 central"],["廟街","Temple Street",22.31171,114.16996,"油尖旺區 · 廟街1號","temple street|廟街","油麻地 佐敦 yau ma tei jordan"],["女人街（通菜街）","Ladies Market",22.32597,114.16936,"油尖旺區 · 通菜街248號","ladies market|女人街","旺角 mong kok"],["黃大仙祠","Wong Tai Sin Temple",22.34295,114.19416,"黃大仙區 · 嗇色園 · 龍翔道","wong tai sin temple|黃大仙祠|黃大仙廟","黃大仙 wong tai sin"],["車公廟","Che Kung Temple",22.37475,114.18611,"沙田區 · 車公廟路8號","che kung temple|車公廟","沙田 大圍 sha tin tai wai"],["香港大學","The University of Hong Kong",22.28131,114.14016,"中西區 · 香港大學 · 大學徑1號","hku|香港大學|港大","西環 sai wan"],["香港中文大學","The Chinese University of Hong Kong",22.42754,114.20401,"沙田區 · 香港中文大學 · 大埔公路馬料水段","cuhk|中文大學|中大","沙田 大學 sha tin"],["香港科技大學","HKUST",22.33859,114.26203,"西貢區 · 清水灣大學道","hkust|科技大學|科大","清水灣 clear water bay"],["香港理工大學","PolyU",22.3027,114.1792,"油尖旺區 · 香港理工大學 · 育才道11號","polyu|理工大學|理大","紅磡 hung hom"],["香港城市大學","CityU",22.33741,114.17227,"深水埗區 · 香港城市大學 · 達之路81號","cityu|城市大學|城大","九龍塘 kowloon tong"],["香港浸會大學","HKBU",22.33539,114.18252,"九龍城區 · 香港浸會大學 · 浸會大學道5號","hkbu|浸會大學|浸大","九龍塘 kowloon tong"],["嶺南大學","Lingnan University",22.41056,113.98366,"屯門區 · 嶺南大學","lingnan|嶺南大學|嶺大","屯門 tuen mun"],["香港教育大學","EdUHK",22.46902,114.1943,"大埔區 · 香港教育大學 · 露屏路10號","eduhk|教育大學|教大","大埔 tai po"],["瑪麗醫院","Queen Mary Hospital",22.26867,114.13189,"南區 · 瑪麗醫院 · 薄扶林道102號","queen mary hospital|瑪麗醫院","薄扶林 pok fu lam"],["威爾斯親王醫院","Prince of Wales Hospital",22.37918,114.20098,"沙田區 · 威爾斯親王醫院 · 銀城街30號","prince of wales hospital|威爾斯醫院|威院","沙田 sha tin"],["伊利沙伯醫院","Queen Elizabeth Hospital",22.30824,114.17483,"油尖旺區 · 伊利沙伯醫院 · 加士居道30號","queen elizabeth hospital|伊利沙伯醫院|伊院","佐敦 油麻地 jordan"],["廣華醫院","Kwong Wah Hospital",22.31447,114.17188,"油尖旺區 · 窩打老道25號","kwong wah hospital|廣華醫院","油麻地 yau ma tei"],["屯門醫院","Tuen Mun Hospital",22.40827,113.97676,"屯門區 · 屯門醫院 · 青松觀路23號","tuen mun hospital|屯門醫院","屯門 tuen mun"],["將軍澳醫院","Tseung Kwan O Hospital",22.31796,114.27021,"西貢區 · 寶寧里2號","tseung kwan o hospital|將軍澳醫院","將軍澳 坑口 tseung kwan o"],["東區尤德夫人那打素醫院","Pamela Youde Nethersole Eastern Hospital",22.2693,114.23643,"東區 · 東區尤德夫人那打素醫院 · 樂民道3號","eastern hospital|東區醫院","柴灣 chai wan"],["香港國際機場","Hong Kong International Airport",22.31617,113.93595,"離島區 · 赤鱲角1號客運大樓","airport|hkia|機場","赤鱲角 chek lap kok"],["港珠澳大橋香港口岸","Hong Kong-Zhuhai-Macao Bridge Hong Kong Port",22.31807,113.95132,"離島區 · 順暉路33號","hzmb|港珠澳大橋|大橋口岸","赤鱲角 機場 airport"],["西九龍站","West Kowloon Station",22.2993,114.1579,"油尖旺區 · 柯士甸道西","west kowloon station|高鐵站|西九龍站","西九龍 west kowloon"],["Airside","AIRSIDE",22.3308,114.19804,"九龍城區 · 協調道2號","airside","啟德 kai tak"],["利園","Lee Garden",22.27845,114.1846,"灣仔區 · 利園一期 · 希慎道33號","lee garden|利園","銅鑼灣 causeway bay"],["利舞臺廣場","Lee Theatre Plaza",22.2784,114.18314,"灣仔區 · 波斯富街99號","lee theatre|利舞臺|利舞臺廣場","銅鑼灣 causeway bay"],["皇室堡","Windsor House",22.28027,114.18652,"灣仔區 · 告士打道311號","windsor house|皇室堡","銅鑼灣 causeway bay"],["世貿中心","World Trade Centre",22.28208,114.18388,"灣仔區 · 告士打道280號","world trade centre|wtc|世貿|世貿中心","銅鑼灣 causeway bay"],["名店坊","Fashion Walk",22.28088,114.18516,"灣仔區 · 記利佐治街19號","fashion walk|名店坊","銅鑼灣 causeway bay"],["金百利商場","Island Beverley",22.28051,114.18487,"灣仔區 · 記利佐治街1號","island beverley|金百利|金百利商場","銅鑼灣 causeway bay"],["太古廣場","Pacific Place",22.27699,114.16433,"中西區 · 金鐘道88號","pacific place|太古廣場","金鐘 admiralty"],["置地廣場","LANDMARK",22.28058,114.15789,"中西區 · 雪廠街12號","landmark|置地廣場","中環 central"],["中環街市","Central Market",22.28429,114.15578,"中西區 · 德輔道中80號","central market|中環街市","中環 central"],["信德中心","Shun Tak Centre",22.28806,114.15105,"中西區 · 干諾道中168號","shun tak centre|信德中心","上環 sheung wan"],["西港城","Western Market",22.28716,114.15032,"中西區 · 德輔道中323號","western market|西港城","上環 sheung wan"],["合和中心","Hopewell Centre",22.2745,114.1715,"灣仔區 · 堅尼地道17號","hopewell centre|合和中心","灣仔 wan chai"],["灣仔電腦城","Wan Chai Computer Centre",22.27738,114.17266,"灣仔區 · 修頓中心 · 軒尼詩道130號","wan chai computer centre|灣仔電腦城","灣仔 wan chai"],["北角匯","Harbour North",22.29286,114.19932,"東區 · 北角邨里1號","harbour north|北角匯","北角 north point"],["和富商場","Worfu",22.29242,114.19655,"東區 · 和富中心 · 和富道21號","worfu|和富|和富商場","北角 north point"],["康怡廣場","Kornhill Plaza",22.28502,114.21611,"東區 · 康怡花園 · 康山道1號","kornhill plaza|康怡廣場","鰂魚涌 太古 quarry bay taikoo"],["杏花新城","Paradise Mall",22.27653,114.24011,"東區 · 杏花邨 · 盛泰道100號","paradise mall|杏花新城","柴灣 杏花邨 chai wan"],["愛東商場","Oi Tung Shopping Centre",22.28086,114.22777,"東區 · 愛東邨 · 愛賢街18號","oi tung|愛東商場","筲箕灣 shau kei wan"],["新翠商場","New Jade Shopping Arcade",22.26369,114.23631,"東區 · 新翠花園 · 柴灣道233號","new jade|新翠商場","柴灣 chai wan"],["小西灣廣場","Siu Sai Wan Plaza",22.26266,114.24876,"東區 · 小西灣邨 · 小西灣道10號","siu sai wan plaza|小西灣廣場","小西灣 siu sai wan"],["赤柱廣場","Stanley Plaza",22.21969,114.20962,"南區 · 佳美道23號","stanley plaza|赤柱廣場","赤柱 stanley"],["淺水灣影灣園","The Pulse",22.23978,114.19541,"南區 · 影灣園 · 淺水灣道109號","the pulse|影灣園|淺水灣影灣園","淺水灣 repulse bay"],["香港仔中心","Aberdeen Centre",22.24913,114.15366,"南區 · 南寧街13號","aberdeen centre|香港仔中心","香港仔 aberdeen"],["THE SOUTHSIDE","THE SOUTHSIDE",22.24681,114.1678,"南區 · 香葉道11號","the southside|southside|THE SOUTHSIDE","黃竹坑 wong chuk hang"],["海怡廣場","Marina Square",22.24384,114.14685,"南區 · 海怡半島 · 海怡路12A號","marina square|海怡廣場","鴨脷洲 海怡半島 ap lei chau"],["利東商場","Lei Tung Commercial Centre",22.24107,114.15583,"南區 · 利東邨 · 利東邨道5號","lei tung|利東商場","鴨脷洲 ap lei chau"],["數碼港商場","The Arcade Cyberport",22.26258,114.12995,"南區 · 數碼港 · 數碼港道100號","cyberport|數碼港|數碼港商場","薄扶林 pok fu lam"],["置富南區廣場","Chi Fu Landmark",22.25792,114.1386,"南區 · 置富花園 · 置富道","chi fu landmark|置富南區|置富南區廣場","薄扶林 pok fu lam"],["西寶城","The Westwood",22.28504,114.13331,"中西區 · 寶翠園 · 卑路乍街8號","the westwood|西寶城","西環 sai wan"],["海運大廈","Ocean Terminal",22.29525,114.16804,"油尖旺區 · 海港城 · 廣東道3號","ocean terminal|海運大廈","尖沙咀 tsim sha tsui tst"],["K11購物藝術館","K11 Art Mall",22.29756,114.17363,"油尖旺區 · 河內道18號","k11 art mall|k11|K11購物藝術館","尖沙咀 tsim sha tsui tst"],["The ONE","The ONE",22.29982,114.17257,"油尖旺區 · 彌敦道100號","the one|The ONE","尖沙咀 tsim sha tsui tst"],["中港城","China Hong Kong City",22.29951,114.16716,"油尖旺區 · 廣東道33號","china hong kong city|中港城","尖沙咀 tsim sha tsui tst"],["新港中心","Silvercord",22.29755,114.16946,"油尖旺區 · 廣東道30號","silvercord|新港中心","尖沙咀 tsim sha tsui tst"],["港威商場","Gateway Arcade",22.29777,114.16853,"油尖旺區 · 海港城 · 廣東道13號","gateway arcade|港威商場","尖沙咀 tsim sha tsui tst"],["永安廣場","Wing On Plaza",22.29662,114.17643,"油尖旺區 · 麼地道62號","wing on plaza|永安廣場","尖沙咀東 tsim sha tsui east"],["MOKO新世紀廣場","MOKO",22.32295,114.17264,"油尖旺區 · 新世紀廣場 · 太子道西193號","moko|新世紀廣場|MOKO新世紀廣場","旺角東 旺角 mong kok"],["T.O.P This is Our Place","T.O.P",22.32055,114.16946,"油尖旺區 · 彌敦道700號","top this is our place|t.o.p|T.O.P This is Our Place","旺角 mong kok"],["旺角中心","Argyle Centre",22.31997,114.16962,"油尖旺區 · 亞皆老街65號","argyle centre|旺角中心","旺角 mong kok"],["裕民坊","Yue Man Square",22.31437,114.22271,"觀塘區 · 裕民中心 · 牛頭角道300號","yue man square|ym2|裕民坊","觀塘 kwun tong"],["MegaBox","MegaBox",22.31957,114.20848,"觀塘區 · 企業廣場五期 · 宏照道38號","megabox|MegaBox","九龍灣 kowloon bay"],["淘大商場","Amoy Plaza",22.32409,114.21643,"觀塘區 · 淘大花園 · 牛頭角道77號","amoy plaza|淘大商場","牛頭角 九龍灣 ngau tau kok kowloon bay"],["雙子匯","The Twins",22.33262,114.20072,"九龍城區 · 協調道12號","the twins|雙子匯","啟德 kai tak"],["啟德零售館","Kai Tak Mall",22.32657,114.19653,"九龍城區 · 啟德體育園 · 承啟道38號","kai tak mall|啟德零售館","啟德 kai tak"],["九龍城廣場","Kowloon City Plaza",22.33099,114.18783,"九龍城區 · 賈炳達道128號","kowloon city plaza|九龍城廣場","九龍城 kowloon city"],["置富都會","Fortune Metropolis",22.30229,114.18246,"油尖旺區 · 國際都會 · 都會道6號","fortune metropolis|置富都會","紅磡 hung hom"],["何文田廣場","Ho Man Tin Plaza",22.31621,114.18183,"九龍城區 · 何文田邨 · 佛光街80號","ho man tin plaza|何文田廣場","何文田 ho man tin"],["愛民廣場","Oi Man Plaza",22.31238,114.17901,"九龍城區 · 愛民邨 · 忠孝街60號","oi man plaza|愛民廣場","何文田 ho man tin"],["D2 Place","D2 Place",22.33611,114.14887,"深水埗區 · 長義街9號","d2 place|D2 Place","荔枝角 lai chi kok"],["長沙灣廣場","Cheung Sha Wan Plaza",22.3371,114.14871,"深水埗區 · 長沙灣道833號","cheung sha wan plaza|長沙灣廣場","長沙灣 cheung sha wan"],["V Walk","V Walk",22.32689,114.15381,"深水埗區 · 匯璽 · 深旺道28號","v walk|V Walk","南昌 nam cheong"],["奧海城","Olympian City",22.31879,114.15761,"油尖旺區 · 奧海城1期 · 海輝道11號","olympian city|奧海城","大角咀 奧運 tai kok tsui olympic"],["西九匯","West Kowloon Plaza",22.3186,114.1614,"油尖旺區 · 海桃灣 · 櫻桃街38號","west kowloon plaza|西九匯","長沙灣 cheung sha wan"],["黃金電腦商場","Golden Computer Arcade",22.33181,114.16229,"深水埗區 · 福華街146號","golden computer arcade|黃金商場|黃金電腦|黃金電腦商場","深水埗 sham shui po"],["慈雲山中心","Tsz Wan Shan Shopping Centre",22.34821,114.20061,"黃大仙區 · 毓華街23號","tsz wan shan shopping centre|慈雲山中心","慈雲山 tsz wan shan"],["龍翔廣場","Lung Cheung Plaza",22.34194,114.19281,"黃大仙區 · 黃大仙中心北館 · 龍翔道136號","lung cheung plaza|龍翔廣場","黃大仙 wong tai sin"],["大本型","Domain",22.29622,114.23862,"觀塘區 · 高超道38號","domain|大本型","油塘 yau tong"],["啟田商場","Kai Tin Shopping Centre",22.30867,114.23494,"觀塘區 · 啟田邨 · 啟田道50號","kai tin shopping centre|啟田商場","藍田 lam tin"],["匯景廣場","Sceneway Plaza",22.30696,114.23329,"觀塘區 · 滙景花園 · 匯景道8號","sceneway plaza|匯景廣場","藍田 lam tin"],["秀茂坪商場","Sau Mau Ping Shopping Centre",22.31962,114.23205,"觀塘區 · 秀茂坪邨 · 秀明道101號","sau mau ping shopping centre|秀茂坪商場","秀茂坪 sau mau ping"],["順利商場","Shun Lee Shopping Centre",22.33026,114.22607,"觀塘區 · 順利邨 · 利安道15號","shun lee shopping centre|順利商場","順利 shun lee"],["彩明商場","Choi Ming Shopping Centre",22.30686,114.2524,"西貢區 · 彩明苑 · 彩明街1號","choi ming shopping centre|彩明商場","調景嶺 tiu keng leng"],["將軍澳中心","Park Central",22.3071,114.25819,"西貢區 · 唐德街9號","park central|將軍澳中心","將軍澳 tseung kwan o tko"],["日出康城商場","The LOHAS",22.29454,114.2684,"西貢區 · 日出康城 · 康城路1號","the lohas|lohas park|日出康城|日出康城商場","康城 lohas park 將軍澳"],["尚德廣場","Sheung Tak Plaza",22.3104,114.25706,"西貢區 · 尚德邨 · 唐明街2號","sheung tak plaza|尚德廣場","將軍澳 tseung kwan o"],["厚德商場","Hau Tak Shopping Centre",22.31877,114.26482,"西貢區 · 厚德邨 · 常寧路2號","hau tak shopping centre|厚德商場","坑口 hang hau 將軍澳"],["圍方","The Wai",22.37303,114.17959,"沙田區 · 柏傲莊 · 車公廟路18號","the wai|圍方","大圍 tai wai"],["好運中心","Lucky Plaza",22.38345,114.19055,"沙田區 · 橫壆街1號","lucky plaza|好運中心","沙田 sha tin"],["沙田中心","Sha Tin Centre",22.38212,114.19041,"沙田區 · 橫壆街2號","sha tin centre|沙田中心","沙田 sha tin"],["連城廣場","Citylink Plaza",22.38219,114.18736,"沙田區 · 沙田車站 · 沙田車站圍1號","citylink plaza|連城廣場","沙田 sha tin"],["新港城中心","MOSTown",22.42273,114.23145,"沙田區 · 新港城 · 鞍誠街8號","mostown|新港城中心","馬鞍山 ma on shan"],["上水中心","Sheung Shui Centre",22.50105,114.12965,"北區 · 智昌路3號","sheung shui centre|上水中心","上水 sheung shui"],["粉嶺名都商場","Fanling Town Centre",22.49183,114.14014,"北區 · 粉嶺名都 · 粉嶺車站路18號","fanling town centre|粉嶺名都|粉嶺名都商場","粉嶺 fanling"],["粉嶺中心","Fanling Centre",22.48998,114.14255,"北區 · 新運路33號","fanling centre|粉嶺中心","粉嶺 fanling"],["荃新天地","Citywalk",22.37,114.11433,"荃灣區 · 萬景峯 · 楊屋道1號","citywalk|荃新天地","荃灣 tsuen wan"],["海之戀商場","OP Mall",22.36766,114.11017,"荃灣區 · 海之戀 · 大河道100號","op mall|海之戀|海之戀商場","荃灣 tsuen wan"],["如心廣場","Nina Mall",22.36878,114.11296,"荃灣區 · 楊屋道8號","nina mall|如心廣場","荃灣 tsuen wan"],["綠楊坊","Luk Yeung Galleria",22.37309,114.11911,"荃灣區 · 綠楊新邨 · 蕙荃路22號","luk yeung galleria|綠楊坊","荃灣 tsuen wan"],["千色匯","KOLOUR",22.37128,114.11867,"荃灣區 · 荃灣城市中心II · 荃灣街市街67號","kolour|千色匯","荃灣 tsuen wan"],["葵涌廣場","Kwai Chung Plaza",22.35824,114.12742,"葵青區 · 葵富路7號","kwai chung plaza|葵涌廣場","葵芳 kwai fong"],["V city","V city",22.39548,113.97396,"屯門區 · 瓏門 · 屯門鄉事會路83號","v city|V city","屯門 tuen mun"],["屯門時代廣場","Tuen Mun Times Square",22.39227,113.97583,"屯門區 · 時代廣場 · 屯合街2號","tuen mun times square|屯門時代廣場","屯門 tuen mun"],["卓爾廣場","Chelsea Heights",22.40217,113.97484,"屯門區 · 卓爾居 · 石排頭徑1號","chelsea heights|卓爾廣場","屯門 tuen mun"],["元朗廣場","Yuen Long Plaza",22.44495,114.02403,"元朗區 · 青山公路元朗段249號","yuen long plaza|元朗廣場","元朗 yuen long"],["元朗千色匯","KOLOUR Yuen Long",22.44263,114.02841,"元朗區 · 教育路1號","kolour yuen long|元朗千色匯|千色匯","元朗 yuen long"],["T Town","T Town",22.4615,113.99777,"元朗區 · 天頌苑 · 天華路30號","t town|T Town","天水圍 tin shui wai"],["天耀廣場","Tin Yiu Plaza",22.45146,114.00261,"元朗區 · 天耀邨","tin yiu plaza|天耀廣場","天水圍 tin shui wai"],["頌富廣場","Chung Fu Plaza",22.46243,113.99784,"元朗區 · T Town North · 天華路33號","chung fu plaza|頌富廣場","天水圍 tin shui wai"],["映灣園商場","Coastal Skyline Plaza",22.29206,113.94924,"離島區 · 映灣園 · 健東路1號","coastal skyline|映灣園商場","東涌 tung chung"],["愉景灣商場","D'Deck",22.29462,114.02352,"離島區 · 愉景灣 · 愉景灣道2號","ddeck|d'deck|愉景灣商場","愉景灣 discovery bay"],["珀麗灣商場","Park Island Commercial Centre",22.34995,114.06127,"荃灣區 · 珀麗灣 · 珀麗路8號","park island|珀麗灣商場","馬灣 ma wan"],["海濱匯","The Quayside",22.31661,114.21316,"觀塘區 · 海濱道77號","the quayside|海濱匯|海濱滙","觀塘 牛頭角 kwun tong ngau tau kok"],["宏利廣場","Manulife Place",22.315,114.2171,"觀塘區 · 觀塘道348號","manulife place|manulife|宏利廣場|宏利","觀塘 kwun tong"]].map(p => ({
  name: p[0], nameEn: p[1], lat: p[2], lng: p[3], kind: '地標／商場',
  sub: '地標／商場 · ' + p[4], subEn: p[1],
  aliases: p[5].split('|'), districtKw: p[6], landmark: true
}));
/* English district names -> PLACES entries, so "causeway bay"
   alone also suggests 銅鑼灣. */
const DISTRICT_EN = {
  'causeway bay': '銅鑼灣', 'tsim sha tsui': '尖沙咀', 'tst': '尖沙咀',
  'mong kok': '旺角', 'sha tin': '沙田', 'tsuen wan': '荃灣',
  'kwun tong': '觀塘', 'central': '中環', 'wan chai': '灣仔',
  'north point': '北角', 'quarry bay': '北角', 'tai koo': '北角',
  'kowloon tong': '九龍塘', 'wong tai sin': '黃大仙',
  'diamond hill': '鑽石山', 'kowloon bay': '九龍灣',
  'tseung kwan o': '將軍澳', 'tko': '將軍澳', 'tuen mun': '屯門',
  'yuen long': '元朗', 'tai po': '大埔', 'sheung shui': '上水',
  'fanling': '粉嶺', 'ma on shan': '馬鞍山', 'tung chung': '東涌',
  'hung hom': '紅磡', 'whampoa': '紅磡', 'jordan': '佐敦',
  'yau ma tei': '油麻地', 'sham shui po': '深水埗',
  'cheung sha wan': '長沙灣', 'lai chi kok': '長沙灣',
  'kwai fong': '葵芳', 'tsing yi': '青衣', 'kai tak': '啟德',
  'to kwa wan': '土瓜灣', 'lam tin': '藍田', 'yau tong': '油塘',
  'chai wan': '柴灣', 'aberdeen': '香港仔', 'stanley': '赤柱',
  'sai kung': '西貢', 'airport': '機場', 'disneyland': '迪士尼樂園',
  'ocean park': '海洋公園', 'happy valley': '銅鑼灣',
  'prince edward': '太子', 'lok fu': '樂富', 'san po kong': '新蒲崗',
  'ngau tau kok': '牛頭角', 'hang hau': '將軍澳', 'po lam': '寶琳'
};

let DATA = null;
let FREQ = null;          // service-hours/frequency snapshot (freq.js)
let holidaySet = new Set();
let stopRoutes = [];      // stopIdx -> [[routeIdx, pos], ...]
let grid = new Map();     // "gx,gy" -> [stopIdx]
let nameIndex = [];       // suggestion entries {name, lat, lng, kind}
let stationName = {};     // MTR code -> TC name
let favKeyIndex = new Map();
const cumDistCache = new Map();
const CELL_LAT = 0.0045, CELL_LNG = 0.005;

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
const stopMode = i => DATA.stops[i][0];
const stopId = i => DATA.stops[i][1];
const stopName = i => DATA.stops[i][2];
const stopLat = i => DATA.stops[i][3];
const stopLng = i => DATA.stops[i][4];
const routeMode = r => DATA.routes[r][0];
const routeCode = r => DATA.routes[r][1];
const routeOrig = r => DATA.routes[r][2];
const routeDest = r => DATA.routes[r][3];
const routeStops = r => DATA.routes[r][4];
const routeEtaParam = r => DATA.routes[r][5];
const routeExtra = r => DATA.routes[r][6] || '';

function initData(data) {
  DATA = data;
  stopRoutes = DATA.stops.map(() => []);
  grid = new Map(); stationName = {}; favKeyIndex = new Map();
  cumDistCache.clear();
  DATA.stops.forEach((s, i) => {
    if (s[3] != null && s[4] != null) {
      const key = Math.floor(s[3] / CELL_LAT) + ',' + Math.floor(s[4] / CELL_LNG);
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push(i);
    }
    if (s[0] === 3) stationName[s[1]] = s[2];
  });
  DATA.routes.forEach((route, r) => {
    route[4].forEach((stopIdx, pos) => {
      if (stopRoutes[stopIdx]) stopRoutes[stopIdx].push([r, pos]);
      favKeyIndex.set(favKey(r, stopIdx), [r, pos]);
    });
  });
  // Suggestion index: places + MTR stations (with line names, so
  // 「黃大仙地鐵」 finds 黃大仙站・港鐵觀塘綫） + unique stop names
  // (centroid of same-name stops).
  const stationLines = new Map(); // station name -> [line names]
  DATA.routes.forEach(route => {
    if (route[0] !== 3) return;
    for (const stopIdx of route[4]) {
      const nm = DATA.stops[stopIdx][2];
      if (!stationLines.has(nm)) stationLines.set(nm, []);
      if (!stationLines.get(nm).includes(route[1]))
        stationLines.get(nm).push(route[1]);
    }
  });
  const mtrEntries = [];
  DATA.stops.forEach((s) => {
    if (s[0] !== 3 || s[3] == null) return;
    const lines = stationLines.get(s[2]) || [];
    mtrEntries.push({
      name: s[2], lat: s[3], lng: s[4], kind: '港鐵站', mtr: true,
      lines, sub: '港鐵' + lines.join('／')
    });
  });
  const mtrNames = new Set(mtrEntries.map(e => e.name));
  const byName = new Map();
  DATA.stops.forEach((s) => {
    if (s[3] == null || mtrNames.has(s[2])) return;
    const e = byName.get(s[2]);
    if (e) { e.lat += s[3]; e.lng += s[4]; e.n++; }
    else byName.set(s[2], { name: s[2], lat: s[3], lng: s[4], n: 1, kind: '車站' });
  });
  nameIndex = PLACES.concat(mtrEntries, [...byName.values()].map(e =>
    ({ name: e.name, lat: e.lat / e.n, lng: e.lng / e.n, kind: e.kind })));
}

function favKey(routeIdx, stopIdx) {
  return routeMode(routeIdx) + '|' + routeCode(routeIdx) + '|' +
    routeEtaParam(routeIdx) + '|' + stopId(stopIdx);
}

/* Journey leg -> route-detail target. The leg already carries the exact
   route-direction index plus boarding/alighting positions, so tapping it
   must open that same direction (not a same-number route the other way)
   and highlight the boarding stop. Returns null if inconsistent. */
function legDetailTarget(leg) {
  if (!leg || leg.route == null || !DATA.routes[leg.route]) return null;
  const stops = routeStops(leg.route);
  if (stops[leg.boardPos] !== leg.boardStop) return null;
  if (leg.alightPos != null && stops[leg.alightPos] !== leg.alightStop)
    return null;
  return {
    route: leg.route, boardPos: leg.boardPos,
    alightPos: leg.alightPos == null ? null : leg.alightPos,
    boardStop: leg.boardStop, alightStop: leg.alightStop
  };
}

/* Nearest boarding stop on one route-direction to a point (the
   terminus is arrival-only, so it is never a boarding stop).
   Used to highlight the user's own nearby boarding stop in route
   detail even when the nearby centre is a searched place. */
function nearestStopPosOnRoute(routeIdx, lat, lng) {
  const stops = routeStops(routeIdx);
  let best = null;
  stops.forEach((stopIdx, pos) => {
    if (pos >= stops.length - 1) return;
    if (stopLat(stopIdx) == null) return;
    const dist = haversine(lat, lng, stopLat(stopIdx), stopLng(stopIdx));
    if (!best || dist < best.dist) best = { pos, stop: stopIdx, dist };
  });
  return best;
}
const distText = m => m < 1000 ? '約 ' + Math.round(m) + ' 米'
  : '約 ' + (m / 1000).toFixed(1) + ' 公里';

/* v2.96 route-detail map model (KMB-app style: map on top, stop
   list below). Pure data for the Leaflet layer + node tests:
   every stop with coordinates, in order, operator/MTR-official
   colour, termini flagged, MTR interchange stations flagged with
   their other lines. The polyline joins stop positions with
   straight segments (approximate, labelled in the UI). */
let _mtrLinesByStation = null;
let _mtrLinesData = null;
function mtrLinesByStation() {
  if (_mtrLinesByStation && _mtrLinesData === DATA)
    return _mtrLinesByStation;
  const byName = new Map();
  DATA.routes.forEach(route => {
    if (route[0] !== 3) return;
    for (const stopIdx of route[4]) {
      const nm = DATA.stops[stopIdx][2];
      if (!byName.has(nm)) byName.set(nm, []);
      if (!byName.get(nm).includes(route[1])) byName.get(nm).push(route[1]);
    }
  });
  _mtrLinesByStation = byName;
  _mtrLinesData = DATA;
  return byName;
}
function detailMapModel(routeIdx) {
  const mode = routeMode(routeIdx);
  const code = routeCode(routeIdx);
  const stops = routeStops(routeIdx);
  const linesByStation = mode === 3 ? mtrLinesByStation() : null;
  const points = [];
  stops.forEach((stopIdx, pos) => {
    if (stopLat(stopIdx) == null || stopLng(stopIdx) == null) return;
    const name = stopName(stopIdx);
    const lines = linesByStation ? (linesByStation.get(name) || []) : [];
    points.push({
      pos, stop: stopIdx, lat: stopLat(stopIdx), lng: stopLng(stopIdx),
      name, terminus: pos === 0 || pos === stops.length - 1,
      interchange: lines.length > 1, lines
    });
  });
  return {
    route: routeIdx, mode, code,
    colour: mode === 3 ? mtrLineColour(code).bg : MODE_COLOURS[mode],
    points, stopCount: stops.length
  };
}

function stopsNear(lat, lng, radiusM) {
  const dLat = radiusM / 111000, dLng = radiusM / 102000;
  const x0 = Math.floor((lat - dLat) / CELL_LAT), x1 = Math.floor((lat + dLat) / CELL_LAT);
  const y0 = Math.floor((lng - dLng) / CELL_LNG), y1 = Math.floor((lng + dLng) / CELL_LNG);
  const out = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    const cell = grid.get(x + ',' + y);
    if (!cell) continue;
    for (const i of cell) {
      const d = haversine(lat, lng, stopLat(i), stopLng(i));
      if (d <= radiusM) out.push({ stop: i, dist: d });
    }
  }
  out.sort((a, b) => a.dist - b.dist);
  return out;
}

/* Nearby route-directions: nearest boarding stop per route within radius. */
function nearbyRoutes(lat, lng, radiusM, modes) {
  const best = new Map(); // routeIdx -> {route, stop, pos, dist}
  for (const { stop, dist } of stopsNear(lat, lng, radiusM)) {
    if (modes && !modes.has(stopMode(stop))) continue;
    for (const [r, pos] of stopRoutes[stop]) {
      if (pos >= routeStops(r).length - 1) continue; // terminus arrival only
      const cur = best.get(r);
      if (!cur || dist < cur.dist) best.set(r, { route: r, stop, pos, dist });
    }
  }
  const dedup = new Map();
  for (const item of best.values()) {
    const key = routeMode(item.route) + '|' + routeCode(item.route) + '|' +
      routeDest(item.route);
    const cur = dedup.get(key);
    if (!cur || item.dist < cur.dist) dedup.set(key, item);
  }
  return [...dedup.values()].sort((a, b) => a.dist - b.dist);
}

function searchRoutes(query, modes, limit) {
  const q = (query || '').trim().toUpperCase();
  if (!q) return [];
  const scored = [];
  DATA.routes.forEach((route, r) => {
    if (modes && !modes.has(route[0])) return;
    const code = String(route[1]).toUpperCase();
    let score = -1;
    if (code === q) score = 0;
    else if (code.startsWith(q)) score = 1;
    else if (route[2].includes(query.trim()) || route[3].includes(query.trim())) score = 2;
    else if (code.includes(q)) score = 3;
    if (score >= 0) scored.push({ route: r, score });
  });
  if (scored.length < 10) { // fall back to stop-name matches
    const seen = new Set(scored.map(s => s.route));
    DATA.stops.forEach((s, i) => {
      if (!s[2].includes(query.trim())) return;
      for (const [r] of stopRoutes[i]) {
        if (modes && !modes.has(routeMode(r))) continue;
        if (!seen.has(r)) { seen.add(r); scored.push({ route: r, score: 4 }); }
      }
    });
  }
  scored.sort((a, b) => a.score - b.score ||
    String(routeCode(a.route)).localeCompare(String(routeCode(b.route)), 'en', { numeric: true }));
  const seenLabel = new Set(), out = [];
  for (const s of scored) {
    const r = s.route;
    const key = routeMode(r) + '|' + routeCode(r) + '|' + routeOrig(r) + '|' +
      routeDest(r) + '|' + routeExtra(r);
    if (seenLabel.has(key)) continue;
    seenLabel.add(key); out.push(r);
    if (out.length >= (limit || 80)) break;
  }
  return out;
}

/* Station-aware query normalisation: 「黃大仙地鐵」「黃大仙港鐵站」
   「長沙灣MTR」 all mean the MTR station. Strip station suffixes /
   prefixes for matching and remember the intent so station results
   rank above ALS building junk （黃大仙上邨垃圾站…). */
function normalizePlaceQuery(query) {
  let q = String(query || '').trim().replace(/\s+/g, '');
  let stationIntent = false;
  const suffix = /(地鐵站|港鐵站|地鐵|港鐵|mtr站|mtr|station)$/i;
  const prefix = /^(地鐵站|港鐵站|地鐵|港鐵|mtr)/i;
  while (suffix.test(q) && q.replace(suffix, '').length >= 2) {
    stationIntent = true;
    q = q.replace(suffix, '');
  }
  if (prefix.test(q) && q.replace(prefix, '').length >= 2) {
    stationIntent = true;
    q = q.replace(prefix, '');
  }
  // Trailing 站： 黃大仙站 -> 黃大仙 (station intent), but keep a
  // usable core (never strip 「站」 alone or one-char cores).
  if (q.length >= 3 && q.endsWith('站')) {
    stationIntent = true;
    q = q.slice(0, -1);
  }
  return { core: q, stationIntent };
}
/* v2.54: keyword landmark matching with spelling tolerance.
   "causeway bay donki" = district + chain alias; "causway" is one
   edit from "causeway". lmScore 0 = alias/name + district (or exact
   full name) — resolves directly; 1 = alias/name only — branches
   are offered as choices; 2 = partial alias while typing. */
const normKw = s => String(s || '').toLowerCase()
  .replace(/[\s・．·\-—_()（）,，、/／]/g, '');
function editDistAtMost1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
const kwTokens = s => String(s || '').toLowerCase()
  .split(/[^a-z0-9+]+/).filter(t => t.length >= 2);
function kwFuzzyIn(queryNorm, queryTokens, phrase) {
  const p = normKw(phrase);
  if (!p) return false;
  if (queryNorm.includes(p)) return true;
  const pt = kwTokens(phrase);
  if (!pt.length) return false;
  // Phrases with a one-letter word ("i square") must match whole,
  // else every "... square" query hits iSQUARE.
  if (String(phrase).toLowerCase().split(/[^a-z0-9+]+/)
      .some(w => w.length === 1)) return false;
  // Every word of the phrase appears in the query, allowing one
  // spelling slip per long word （causway -> causeway).
  return pt.every(w => queryTokens.some(t => t === w ||
    (w.length >= 5 && t.length >= 4 && t[0] === w[0] &&
     editDistAtMost1(t, w))));
}
function landmarkHits(query) {
  const q = (query || '').trim();
  if (q.length < 2) return [];
  const qn = normKw(q), qt = kwTokens(q);
  const out = [];
  for (const e of LANDMARKS) {
    const nameHit = e.name === q || normKw(e.name) === qn ||
      (qn.length >= 3 && normKw(e.name).includes(qn)) ||
      (qn.length === 2 && normKw(e.name).startsWith(qn));
    let aliasHit = false, aliasPartial = false;
    for (const a of e.aliases) {
      const an = normKw(a);
      if (!an) continue;
      if (qn === an || (an.length >= 3 && qn.includes(an)) ||
          kwFuzzyIn(qn, qt, a)) { aliasHit = true; break; }
      if (qn.length >= 2 && an.startsWith(qn)) aliasPartial = true;
    }
    const districtHit = e.districtKw.split(' ').some(kw =>
      kw && normKw(kw).length >= 2 &&
      (qn.includes(normKw(kw)) || kwFuzzyIn(qn, qt, kw))) ||
      Object.keys(DISTRICT_EN).some(en =>
        e.districtKw.includes(DISTRICT_EN[en]) &&
        kwFuzzyIn(qn, qt, en));
    // v2.66: district + start of the name while still typing,
    // e.g. 「銅鑼灣時」 -> 時代廣場, 「沙田新城」 -> 新城市廣場.
    let districtPartial = false;
    if (districtHit) {
      for (const kw of e.districtKw.split(' ')) {
        const kwn = normKw(kw);
        if (!kwn || !qn.includes(kwn)) continue;
        const rest = qn.replace(kwn, '');
        if (rest && (normKw(e.name).startsWith(rest) ||
            e.aliases.some(a => normKw(a).startsWith(rest))))
          districtPartial = true;
      }
    }
    if (!nameHit && !aliasHit && !aliasPartial && !districtPartial)
      continue;
    let lmScore;
    if ((nameHit && normKw(e.name) === qn) ||
        ((aliasHit || nameHit) && districtHit)) lmScore = 0;
    else if (districtPartial) lmScore = 1;
    else if (aliasHit || nameHit) lmScore = 1;
    else lmScore = 2;
    out.push({ ...e, lmScore });
  }
  out.sort((a, b) => a.lmScore - b.lmScore ||
    a.name.length - b.name.length);
  return out;
}
function suggestPlaces(query, limit) {
  const q = (query || '').trim();
  if (!q) return [];
  const { core, stationIntent } = normalizePlaceQuery(q);
  const qu = q.toUpperCase(), cu = core.toUpperCase();
  const hits = [];
  for (const e of nameIndex) {
    const n = e.name;
    const bare = n.endsWith('站') ? n.slice(0, -1) : n;
    let score = -1;
    if (n === q) score = 0;
    else if (core && (n === core || bare === core)) score = 0;
    else if (n.startsWith(q) || (core && n.startsWith(core))) score = 1;
    else if (n.toUpperCase().startsWith(qu) ||
             (core && n.toUpperCase().startsWith(cu))) score = 1;
    else if (n.includes(q) || (core && core.length >= 2 && n.includes(core)))
      score = 2;
    if (score < 0) continue;
    // Exact station-name matches first; with station intent MTR
    // stations outrank everything else at the same match level.
    const stationExact = e.mtr && core && bare === core ? 0 : 1;
    const kindRank = stationIntent
      ? (e.mtr ? 0 : e.kind === '車站' ? 1 : 2)
      : (e.mtr && score === 0 ? 0 : 1);
    hits.push({ e, score, stationExact, kindRank });
  }
  hits.sort((a, b) => a.stationExact - b.stationExact ||
    a.score - b.score || a.kindRank - b.kindRank ||
    a.e.name.length - b.e.name.length);
  // v2.54: landmark keyword hits rank just below an exact MTR
  // station, above generic stop-name matches; an English district
  // name alone suggests that district.
  const lm = stationIntent ? [] : landmarkHits(q);
  const districtPlace = !stationIntent && DISTRICT_EN[q.toLowerCase()]
    ? PLACES.find(p => p.name === DISTRICT_EN[q.toLowerCase()]) : null;
  const seen = new Set(), out = [];
  const push = e => {
    if (!e || seen.has(e.name)) return;
    seen.add(e.name); out.push(e);
  };
  for (const h of hits) if (h.stationExact === 0) push(h.e);
  for (const e of lm) if (e.lmScore === 0) push(e);
  if (districtPlace) push(districtPlace);
  for (const e of lm) if (e.lmScore === 1) push(e);
  for (const h of hits) push(h.e);
  for (const e of lm) push(e);
  return out.slice(0, limit || 8);
}

/* ---------- 政府地址搜尋服務 (ALS) place lookup (pure) ---------- */
function alsUrl(query) {
  return 'https://www.als.gov.hk/lookup?q=' + encodeURIComponent(query) + '&n=10';
}
const normPlace = s => String(s || '').toUpperCase()
  .replace(/[\s・．·\-—_()（）,，、/／]/g, '');
function commonSubLen(a, b) {
  if (!a || !b) return 0;
  let best = 0;
  const dp = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : 0;
      if (dp[j] > best) best = dp[j];
      prev = tmp;
    }
  }
  return best;
}
/* How strongly an ALS result actually matches what the user typed.
   ALS fuzzy-matches even nonsense queries, so quality 0/1 results are
   dropped rather than sending the user to a random building. */
function alsQuality(query, building, estate, street, streetNo) {
  const q = normPlace(query), b = normPlace(building),
    e = normPlace(estate), s = normPlace(street);
  if (!q) return 0;
  if (b === q || e === q) return 5;
  if (s && q.startsWith(s)) {
    const rest = q.slice(s.length).replace(/號$/, '');
    if (!rest) return 4;
    if (streetNo && rest === String(streetNo).toUpperCase()) return 5;
    return 2;
  }
  if ((b && (b.startsWith(q) || b.includes(q))) ||
      (e && (e.startsWith(q) || e.includes(q)))) return 4;
  if (q.length >= 3 && ((b && b.length >= 2 && q.includes(b)) ||
      (e && e.length >= 2 && q.includes(e)))) return 4;
  if (s && s.includes(q)) return 3;
  const common = Math.max(commonSubLen(q, b), commonSubLen(q, e),
    commonSubLen(q, s));
  if (common >= 3) return 3;
  if (common === 2) return 2;
  return 0;
}
/* ALS English names arrive SHOUTING (CASTLE PEAK ROAD); title-case
   for display, keeping short acronyms (MTR, HSBC) intact. */
function titleCaseEn(s) {
  return String(s || '').trim().replace(/[A-Za-z][A-Za-z']*/g, w =>
    (w.length <= 3 && w === w.toUpperCase() &&
     ['MTR', 'HSBC', 'KMB', 'LWB', 'AEL', 'HKU', 'CUHK', 'HKUST',
      'IFC', 'ICC', 'APM', 'K11', 'SOGO', 'AEON'].includes(w))
      ? w : w[0].toUpperCase() + w.slice(1).toLowerCase());
}
function parseAls(json, query) {
  const q = (query || '').trim();
  let list = (json && json.SuggestedAddress) || [];
  if (!Array.isArray(list)) list = [list];
  const out = [];
  for (const item of list) {
    const premises = item && item.Address && item.Address.PremisesAddress;
    if (!premises) continue;
    const chi = premises.ChiPremisesAddress;
    const eng = premises.EngPremisesAddress;
    const c = chi || eng;
    if (!c) continue;
    const district = (c.ChiDistrict && c.ChiDistrict.DcDistrict) ||
      (c.EngDistrict && c.EngDistrict.DcDistrict) || '';
    const streetObj = c.ChiStreet || c.EngStreet || {};
    const street = streetObj.StreetName || '';
    const streetNo = streetObj.BuildingNoFrom || '';
    const estate = (c.ChiEstate && c.ChiEstate.EstateName) ||
      (c.EngEstate && c.EngEstate.EstateName) || '';
    const building = c.BuildingName || '';
    // v2.33: ALS also returns the official English address; keep it
    // alongside so saved/recent places display properly in English
    // instead of partial character replacement （青山道438號 must be
    // 438 Castle Peak Road, never 青Hill Road438號）.
    const engDistrict = eng && eng.EngDistrict &&
      eng.EngDistrict.DcDistrict || '';
    const engStreetObj = (eng && eng.EngStreet) || {};
    const engStreet = engStreetObj.StreetName || '';
    const engStreetNo = engStreetObj.BuildingNoFrom || streetNo;
    const engEstate = eng && eng.EngEstate &&
      eng.EngEstate.EstateName || '';
    const engBuilding = eng && eng.BuildingName || '';
    const geo = premises.GeospatialInformation || {};
    const lat = parseFloat(geo.Latitude), lng = parseFloat(geo.Longitude);
    if (!isFinite(lat) || !isFinite(lng)) continue;
    if (lat < 22.1 || lat > 22.6 || lng < 113.8 || lng > 114.5) continue;
    /* v2.84: English building names ("Manulife Place") were
       dropped because quality only compared the query with the
       Chinese premises fields. Score English fields too. */
    const quality = Math.max(
      alsQuality(q, building, estate, street, streetNo),
      alsQuality(q, engBuilding, engEstate, engStreet, engStreetNo));
    if (quality < 2) continue;
    const streetAddr = street ? street + (streetNo ? streetNo + '號' : '') : '';
    const streetAddrEn = engStreet
      ? (engStreetNo ? engStreetNo + ' ' : '') + titleCaseEn(engStreet) : '';
    const qn = normPlace(q);
    let name, nameEn;
    if (street && qn.startsWith(normPlace(street))) {
      name = streetAddr; nameEn = streetAddrEn;
    } else if (estate && normPlace(estate) === qn) {
      name = estate; nameEn = titleCaseEn(engEstate);
    } else if (building && (normPlace(building) === qn ||
        normPlace(building).includes(qn) || qn.includes(normPlace(building)))) {
      name = building; nameEn = titleCaseEn(engBuilding);
    } else if (estate && (normPlace(estate).includes(qn) ||
        qn.includes(normPlace(estate)))) {
      name = estate; nameEn = titleCaseEn(engEstate);
    } else {
      name = building || estate || streetAddr || streetObj.LocationName || q;
      nameEn = titleCaseEn(engBuilding) || titleCaseEn(engEstate) ||
        streetAddrEn;
    }
    const subParts = [], subPartsEn = [];
    if (district) {
      subParts.push(district);
      if (engDistrict) subPartsEn.push(titleCaseEn(engDistrict));
    }
    if (estate && estate !== name && !name.includes(estate)) {
      subParts.push(estate);
      if (engEstate) subPartsEn.push(titleCaseEn(engEstate));
    }
    if (streetAddr && streetAddr !== name) {
      subParts.push(streetAddr);
      if (streetAddrEn) subPartsEn.push(streetAddrEn);
    }
    out.push({
      name, nameEn: nameEn || '', sub: subParts.join(' · '),
      subEn: subPartsEn.join(' · '), lat, lng, kind: '地址',
      building, estate, district, street: streetAddr, quality,
      score: (item.ValidationInformation &&
        item.ValidationInformation.Score) || 0
    });
  }
  out.sort((a, b) => b.quality - a.quality || b.score - a.score);
  const deduped = [];
  for (const cand of out) {
    // Same name + district and (same street address or nearby
    // coordinates) = same place: estate blocks （田灣邨） and ALS
    // duplicates （黃大仙上邨垃圾站・黃大仙道8號 twice).
    if (deduped.some(x => x.name === cand.name &&
        x.district === cand.district &&
        ((x.street && x.street === cand.street) ||
         haversine(x.lat, x.lng, cand.lat, cand.lng) < 350))) continue;
    deduped.push(cand);
  }
  return deduped.slice(0, 10);
}
/* Decide a free-typed field: one clear place, a list of choices to tap,
   or nothing. localHits = suggestPlaces(), alsCandidates = parseAls(). */
function pickResolvedPlace(query, localHits, alsCandidates) {
  const q = (query || '').trim();
  if (!q) return { none: true, empty: true };
  const local = localHits || [];
  const exactLocal = local.find(h => h.name === q);
  if (exactLocal) return { place: exactLocal };
  // 「黃大仙地鐵」/「長沙灣站」: an exact MTR station match beats
  // any ALS building result, no choices prompt.
  const { core, stationIntent } = normalizePlaceQuery(q);
  if (core) {
    const station = local.find(h => h.mtr &&
      (h.name === core || h.name === core + '站'));
    if (station && (stationIntent || q === station.name))
      return { place: station };
  }
  // v2.54: keyword landmark — district+alias ("causeway bay donki")
  // resolves straight to that branch; alias alone ("donki") offers
  // the branches as choices instead of guessing one.
  const districtPlace = DISTRICT_EN[q.toLowerCase()] &&
    local.find(h => h.name === DISTRICT_EN[q.toLowerCase()]);
  if (districtPlace) return { place: districtPlace };
  const lm = local.filter(h => h.landmark);
  const lmStrong = lm.filter(h => h.lmScore === 0);
  if (lmStrong.length === 1) return { place: lmStrong[0] };
  if (lmStrong.length > 1) return { choices: lmStrong.slice(0, 6) };
  const lmAlias = lm.filter(h => h.lmScore === 1);
  if (lmAlias.length === 1 &&
      lmAlias[0].aliases.some(a => normKw(a) === normKw(q)))
    return { place: lmAlias[0] };
  if (lmAlias.length > 1 &&
      lmAlias.some(h => h.aliases.some(a => normKw(a) === normKw(q))))
    return { choices: lmAlias.slice(0, 6) };
  const cands = alsCandidates || [];
  if (cands.length) {
    const top = cands[0];
    const rivals = cands.slice(1).filter(c =>
      haversine(top.lat, top.lng, c.lat, c.lng) > 700 &&
      c.quality >= 4 && c.score >= top.score - 12 &&
      !(top.quality >= 5 && c.quality < 5));
    // Very generic words （廣場／中心…) match dozens of places: always ask.
    const generic = ['廣場', '中心', '大廈', '花園', '商場', '邨', '站', '街']
      .includes(q);
    const genericRivals = generic && cands.slice(1).some(c =>
      haversine(top.lat, top.lng, c.lat, c.lng) > 700 && c.quality >= 3);
    if (top.quality >= 4 && !rivals.length && !genericRivals)
      return { place: top };
    if (top.quality === 3 && q.length >= 3 &&
        cands.filter(c => c.quality >= 3)
          .every(c => haversine(top.lat, top.lng, c.lat, c.lng) <= 800))
      return { place: top };
    const choices = [];
    for (const c of cands) {
      // One choice per area: same-complex blocks give near-identical journeys
      if (choices.some(x =>
          haversine(x.lat, x.lng, c.lat, c.lng) <= 700)) continue;
      choices.push(c);
      if (choices.length >= 6) break;
    }
    if (choices.length === 1) return { place: choices[0] };
    if (choices.length) return { choices };
  }
  const hit = local[0];
  if (hit && (hit.name.startsWith(q) || q.startsWith(hit.name) ||
      (core && (hit.name === core || hit.name === core + '站' ||
        hit.name.startsWith(core)))))
    return { place: hit };
  return { none: true };
}
function mergeSuggestions(localHits, remoteHits, query, limit) {
  const q = (query || '').trim();
  const { core, stationIntent } = normalizePlaceQuery(q);
  const local = (localHits || []).map(e => ({ ...e, sub: e.sub || e.kind }));
  let remote = remoteHits || [];
  // Clear station intent with an exact station hit: ALS buildings
  // （垃圾站／大廈） are noise — station/stop suggestions only.
  const stationExact = local.some(e => e.mtr && core &&
    (e.name === core || e.name === core + '站'));
  if (stationIntent && stationExact) remote = [];
  // v2.54: an ALS building at the same spot as a landmark hit is
  // the same place with a duller name （珠城大廈 vs 唐吉訶德…店） —
  // keep the landmark, which carries the full address.
  remote = remote.filter(c => !local.some(x => x.landmark &&
    haversine(x.lat, x.lng, c.lat, c.lng) < 150));
  const all = local.concat(remote);
  const out = [];
  for (const e of all) {
    if (out.some(x => x.name === e.name &&
        (haversine(x.lat, x.lng, e.lat, e.lng) < 600 ||
         (x.sub && e.sub && x.sub === e.sub)))) continue;
    out.push(e);
  }
  // Local order is already ranked (stations first); only float an
  // exact-name match to the very top, never let ALS jump the queue.
  const exactIdx = out.findIndex(e => e.name === q ||
    (core && e.mtr && e.name === core + '站'));
  if (exactIdx > 0) out.unshift(out.splice(exactIdx, 1)[0]);
  return out.slice(0, limit || 10);
}

function routeCumDist(r) {
  if (cumDistCache.has(r)) return cumDistCache.get(r);
  const stops = routeStops(r), cum = [0];
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i];
    let d = 0;
    if (stopLat(a) != null && stopLat(b) != null)
      d = haversine(stopLat(a), stopLng(a), stopLat(b), stopLng(b));
    cum.push(cum[i - 1] + Math.max(d, 120));
  }
  cumDistCache.set(r, cum);
  return cum;
}
/* v3.05: MTR lines run at very different speeds — East Rail /
   Tuen Ma / Tung Chung / Airport Express are much faster than
   urban lines. One 38 km/h for all overstated 九龍塘->羅湖 by
   ~5 min vs Google (44.5 vs ~40), making feeder+MTR look worse
   than it is. Speeds are in-vehicle estimates incl. dwell. */
const MTR_LINE_SPEED = { AEL: 72, EAL: 48, TCL: 52, TML: 42,
  TKL: 42, DRL: 40 };
/* v3.26: road speed by inter-stop segment length. One 21 km/h
   for every bus made airport A-routes absurd: A29 九龍灣->機場
   priced at 88 min (Google ~40) because the 青嶼幹線 expressway
   segments are 12 km stop-to-stop at motorway speed, not urban
   crawl. Long segments are expressway/tunnel running; short
   ones are street running. Straight-line distance understates
   road distance, so long segments carry a 1.15 road factor.
   米 2026-12-25 宏利廣場->機場 vs Google: A28/A29 combos
   (54-57 min) were buried under 73-93 min MTR/AEL options. */
function roadSegmentSpeedKmh(segKm, mode) {
  if (segKm >= 4) return 58;
  if (segKm >= 2) return 48;
  if (segKm >= 1) return 36;
  if (segKm >= 0.5) return 26;
  return SPEED_KMH[mode];
}
function rideMinutes(r, fromPos, toPos) {
  const cum = routeCumDist(r);
  const mode = routeMode(r);
  if (mode === 3) {
    const distKm = Math.max(cum[toPos] - cum[fromPos], 0) / 1000;
    const line = String(routeEtaParam(r) || '').split('/')[0];
    const speed = MTR_LINE_SPEED[line] || SPEED_KMH[3];
    return distKm / speed * 60 + (toPos - fromPos) * DWELL_MIN[3];
  }
  let mins = 0;
  for (let i = fromPos; i < toPos; i++) {
    const segKm = Math.max(cum[i + 1] - cum[i], 0) / 1000;
    const roadKm = segKm >= 2 ? segKm * 1.15 : segKm;
    mins += roadKm / roadSegmentSpeedKmh(segKm, mode) * 60;
  }
  return mins + (toPos - fromPos) * DWELL_MIN[mode];
}
const walkMinutes = distM => distM / 75; // ~4.5 km/h
/* v2.67: options may have 2 transfers (feeder bus/minibus -> MTR ->
   MTR). transferWalks[i] is the walk between leg i and leg i+1;
   transferWalk stays as the sum for older display/sort code. */
const transferWalkAt = (o, i) => Array.isArray(o.transferWalks)
  ? (o.transferWalks[i] || 0) : (o.transferWalk || 0);
/* v3.14 (item 4): realistic MTR interchange walk minutes.
   Audit: interchange time used to be straight-line distance
   between station coordinates / 75 m-per-min, so a same-station
   change cost ~0 min and long-corridor stations （美孚/金鐘/
   九龍塘/北角…) were badly understated, while designated pairs
   尖沙咀-尖東 (~540 m) and 旺角-旺角東 were beyond the 350 m
   transfer cap and never generated at all. Estimates below are
   platform-to-platform walking incl. escalators/concourse, by
   station id; cross-platform changes （太子/油麻地/茘景/油塘/
   調景嶺） stay ~1 min. 柯士甸-佐敦 is NOT a designated MTR
   interchange, so it is deliberately not a pair here. */
const MTR_INTERCHANGE_MIN = {
  MEF: 6, ADM: 5, KOT: 5, NOP: 5, QUB: 4, HUH: 4, NAC: 4,
  DIH: 4, HOM: 4, TAW: 3, TSY: 3, SUN: 2,
  YAT: 1.5, TIK: 1, LAK: 1, PRE: 1, YMT: 1
};
const MTR_INTERCHANGE_PAIR_MIN = {
  'CEN|HOK': 6, 'ETS|TST': 7, 'MKK|MOK': 8
};
const MTR_INTERCHANGE_DEFAULT_MIN = 3;
function mtrInterchangeMinutes(legA, legB) {
  if (!legA || !legB || routeMode(legA.route) !== 3 ||
      routeMode(legB.route) !== 3) return null;
  const a = stopId(legA.alightStop), b = stopId(legB.boardStop);
  if (a === b)
    return MTR_INTERCHANGE_MIN[a] != null
      ? MTR_INTERCHANGE_MIN[a] : MTR_INTERCHANGE_DEFAULT_MIN;
  const key = [a, b].sort().join('|');
  return MTR_INTERCHANGE_PAIR_MIN[key] != null
    ? MTR_INTERCHANGE_PAIR_MIN[key] : null;
}
function isMtrInterchangePair(stopA, stopB) {
  if (stopMode(stopA) !== 3 || stopMode(stopB) !== 3) return false;
  const key = [stopId(stopA), stopId(stopB)].sort().join('|');
  return MTR_INTERCHANGE_PAIR_MIN[key] != null;
}
/* Minutes for the walk between leg i and i+1: station-table value
   for MTR interchange, street distance otherwise. */
function transferMinutesAt(o, i) {
  const m = o && o.legs ? mtrInterchangeMinutes(o.legs[i], o.legs[i + 1])
    : null;
  return m != null ? m : walkMinutes(transferWalkAt(o, i));
}
function transferMinutesBetween(legA, legB, distM) {
  const m = mtrInterchangeMinutes(legA, legB);
  return m != null ? m : walkMinutes(distM || 0);
}
function transferMinutesSum(legs, transferWalks) {
  let sum = 0;
  for (let i = 0; i + 1 < legs.length; i++)
    sum += transferMinutesBetween(legs[i], legs[i + 1],
      (transferWalks && transferWalks[i]) || 0);
  return sum;
}
const transferCountText = o => o._walkOnly ? '🚶 步行直達'
  : o.legs.length === 1 ? '直達'
  : o.legs.length === 2 ? '轉一次車' : '轉兩次車';

/* ---------- Departure-time planning (frequency snapshot) ----------
   FREQ.routes[r] = [[dayMask, startMin, endMin, headwayLowTenths,
   headwayHighTenths, flags], ...] terminus departure windows, or null.
   Sources: TD GTFS headway dataset (KMB/CTB), GMB official headways,
   MTR published average frequency + first/last trains. All times derived
   from these windows are estimates, never live/exact departures. */
function initFreq(freq) {
  FREQ = freq || null;
  holidaySet = new Set((FREQ && FREQ.holidays) || []);
}
const pad2 = n => String(n).padStart(2, '0');
function clockText(ms) {
  const d = new Date(ms);
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}
function dateKey(d) {
  return '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate());
}
function isHolidayDate(d) { return holidaySet.has(dateKey(d)); }
/* Window applies on a service date? Public holidays run Sunday service
   (TD calendar_dates: Mon-Fri/Mon-Sat removed, Sunday added), except
   GMB entries explicitly flagged holiday (1) / non-holiday (2). */
function windowApplies(w, serviceDate) {
  const flags = w[5] || 0;
  if (isHolidayDate(serviceDate)) {
    if (flags === 1) return true;
    if (flags === 2) return false;
    return (w[0] & 64) !== 0; // Sunday bit
  }
  const bit = serviceDate.getDay() === 0 ? 64 : (1 << (serviceDate.getDay() - 1));
  return (w[0] & bit) !== 0;
}
/* Fallback for route-directions with no frequency data (mostly special
   event routes): conservative generic hours, clearly labelled in UI. */
const FALLBACK_HEADWAY = [12, 12, 15, 6, 12];
function freqWindows(routeIdx) {
  const wins = FREQ && FREQ.routes && FREQ.routes[routeIdx];
  if (wins && wins.length) return { wins, fallback: false };
  const head = FALLBACK_HEADWAY[routeMode(routeIdx)] * 10;
  return { wins: [[127, 360, 1410, head, head, 0]], fallback: true };
}
/* ---------- Christmas / New Year MTR special service (v2.1) ----------
   MTR announcement 2026-12-19 (PR-26-086, via HK01/HKTV News):
   - 冬至 12-22, 平安夜 12-24, 除夕 12-31 from 15:00: 8 local lines
     progressively strengthen to evening-peak frequencies.
   - 平安夜 + 除夕 nights: local lines run overnight, EXCEPT Airport
     Express, Disneyland Resort Line and East Rail trips to/from
     Lo Wu / Lok Ma Chau (7 Light Rail routes also overnight; not
     covered by this app, banner mentions it).
   - 除夕: Disneyland line extended to 02:00; last East Rail train
     Admiralty -> Lo Wu departs 01:56 (2027-01-01); Lok Ma Chau
     not extended.
   - Airport Express: 12-23..25 first train Hong Kong Stn 05:35;
     12-27 + 2027-01-03 last train AsiaWorld-Expo extended to 01:00
     (bundled AEL window already runs to 01:13, so no change needed).
   Christmas Eve overnight headway modelled as every 8-15 min
   (estimate). New Year's Eve per-line headways ARE published
   (MTR PR-26-086 Annex 3, re-verified 2026-12-27 against the
   official press release): 2027-01-01 00:30-02:30 Island 3.6,
   Tsuen Wan 3.1 then 3.6, Kwun Tong 5, East Rail (Admiralty-
   Sheung Shui) 3.5-6, Tuen Ma 3-6, Tung Chung 6 then 8,
   South Island 8, Tseung Kwan O 6-12 (branch-inclusive range);
   02:30-03:30 mostly 8-15; after 03:30 every 20. Disneyland
   Line 00:00-02:00 every 5. Labelled estimates in the UI.
   Date-driven only; nothing outside 2026-12-19..2027-01-04. */
const MTR_LOCAL_LINES = ['KTL', 'TWL', 'ISL', 'EAL', 'TML', 'TKL', 'TCL', 'SIL'];
const FEST_STRENGTHEN_DAYS = ['20261222', '20261224', '20261231'];
const FEST_OVERNIGHT_DAYS = ['20261224', '20261231'];
/* v3.30: NYE per-line overnight headways (tenths of a minute),
   windows in service-date minutes (1470 = 01 Jan 00:30). */
const NYE_HEADWAYS = {
  ISL: [[1410, 1590, 36, 36], [1590, 1650, 80, 80], [1650, 1800, 200, 200]],
  TWL: [[1410, 1530, 31, 31], [1530, 1590, 36, 36], [1590, 1650, 80, 80], [1650, 1800, 200, 200]],
  KTL: [[1410, 1590, 50, 50], [1590, 1650, 80, 80], [1650, 1800, 200, 200]],
  TKL: [[1410, 1590, 60, 120], [1590, 1650, 120, 120], [1650, 1800, 200, 200]],
  SIL: [[1410, 1590, 80, 80], [1590, 1650, 120, 120], [1650, 1800, 200, 200]],
  TCL: [[1410, 1530, 60, 60], [1530, 1590, 80, 80], [1590, 1650, 150, 150], [1650, 1800, 200, 200]],
  EAL: [[1410, 1590, 35, 60], [1590, 1650, 100, 100], [1650, 1770, 200, 200]],
  TML: [[1410, 1590, 30, 60], [1590, 1650, 100, 100], [1650, 1770, 200, 200]]
};
const NYE_NOTE = '🎆 除夕通宵班次（按港鐵12月19日公布逐綫班次估算）';
function mtrLineCode(routeIdx) {
  return routeMode(routeIdx) === 3
    ? String(routeEtaParam(routeIdx)).split('/')[0] : null;
}
/* Extra date-specific windows for a service date (the evening the
   service starts), same encoding as freq windows plus a note at [6].
   alightPos may be null (generic lookup): then a local alighting is
   assumed; the journey planner always passes the real alighting
   station, so border legs are excluded there. */
function festivalWindows(routeIdx, boardPos, alightPos, serviceDate) {
  const line = mtrLineCode(routeIdx);
  if (!line) return [];
  const key = dateKey(serviceDate);
  const stops = routeStops(routeIdx);
  const boardId = stopId(stops[boardPos]);
  const alightId = alightPos == null ? null : stopId(stops[alightPos]);
  const out = [];
  if (MTR_LOCAL_LINES.includes(line) &&
      FEST_STRENGTHEN_DAYS.includes(key)) {
    const { wins } = freqWindows(routeIdx);
    const peak = Math.min(...wins.map(w => w[3]));
    out.push([127, 900, 1050, peak, peak, 0, '節日加密班次（估計）']);
  }
  if (FEST_OVERNIGHT_DAYS.includes(key)) {
    const borderBoard = boardId === 'LOW' || boardId === 'LMC';
    const borderAlight = alightId === 'LOW' || alightId === 'LMC';
    if (MTR_LOCAL_LINES.includes(line) && !borderBoard && !borderAlight) {
      if (key === '20261231' && NYE_HEADWAYS[line])
        for (const w of NYE_HEADWAYS[line])
          out.push([127, w[0], w[1], w[2], w[3], 0, NYE_NOTE]);
      else
        out.push([127, 1410, 1800, 80, 150, 0,
          '🎄 通宵班次，每8–15分鐘一班（估計，港鐵公布）']);
    }
    // 除夕 Lo Wu-bound only: last train Admiralty 01:56.
    if (key === '20261231' && line === 'EAL' && !borderBoard &&
        alightId === 'LOW')
      out.push([127, 1410, 1556, 35, 60, 0,
        '除夕往羅湖尾班車金鐘01:56開出（估計）']);
    if (key === '20261231' && line === 'DRL')
      out.push([127, 1410, 1560, 50, 50, 0,
        '除夕迪士尼綫延長至凌晨2時，每5分鐘一班（港鐵公布）']);
  }
  if (line === 'AEL' && routeEtaParam(routeIdx) === 'AEL/UP' &&
      ['20261223', '20261224', '20261225'].includes(key))
    out.push([127, 335, 335, 100, 100, 0,
      '聖誕期間香港站頭班車提早05:35（港鐵公布）']);
  return out;
}
/* Cantonese festival notice for a moment (now, or the chosen planning
   time). Returns null outside the festival period (auto-expires). */
function festivalBanner(ms) {
  const d = new Date(ms), key = dateKey(d);
  const mins = d.getHours() * 60 + d.getMinutes();
  const src = '（來源：港鐵12月19日公布；除夕班次按公布逐綫估算，以港鐵為準）';
  if (key === '20261222')
    return '🌕 冬至：今日下午3時起，8條港鐵本地綫逐步加密至晚上繁忙班次。' + src;
  if (key === '20261223')
    return '🎄 聖誕安排：機場快綫12月23–25日香港站頭班車提早至05:35；平安夜（24日）港鐵本地綫通宵行駛。' + src;
  if (key === '20261224')
    return '🎄 平安夜：下午3時起8條本地綫加密；今晚港鐵本地綫通宵行駛（機場快綫、迪士尼綫及東鐵往羅湖／落馬洲除外），輕鐵7條綫亦通宵。' + src;
  if (key === '20261225' && mins < 360)
    return '🎄 平安夜通宵港鐵行駛中：本地綫通宵（機場快綫、迪士尼綫及東鐵往羅湖／落馬洲除外）。' + src;
  if (key === '20261231')
    return '🎆 除夕：下午3時起8條本地綫加密；今晚港鐵本地綫通宵行駛（機場快綫及東鐵往落馬洲除外），迪士尼綫延長至凌晨2時，東鐵往羅湖尾班車金鐘凌晨1:56開出。' + src;
  if (key === '20270101' && mins < 360)
    return '🎆 除夕通宵港鐵行駛中：本地綫通宵，迪士尼綫至凌晨2時，東鐵往羅湖尾班車金鐘01:56開出（落馬洲不延長）。' + src;
  if (key === '20261227' || key === '20270103')
    return '🎄 聖誕新年安排：今晚機場快綫博覽館站尾班車延至凌晨1時；東鐵綫及港島綫部分時間加密（至1月3日）。' + src;
  if (key >= '20261219' && key <= '20270103')
    return '🎄 聖誕新年期間：東鐵綫及港島綫部分時間加密班次（至1月3日）；平安夜同除夕港鐵本地綫通宵行駛。' + src;
  return null;
}
/* --- v3.27 Stanley Christmas market road closures ---
   Verified 2026-12-25 from Transport Department traffic notice
   (td.gov.hk index_id_90439) and Government press release
   2026-12-17: market at Stanley Plaza Dec 18-20 & 24-27; each
   day 11:00-21:00 Stanley New Street (Stanley Village Road to
   Stanley Market Road) intermittently closed to all vehicles
   except local residents, police, emergency and permit vehicles;
   11:00-23:00 Stanley Main Street and Stanley Market Road are
   pedestrianised; Citybus 6/6X/63/65/260 and Hong Kong Island
   GMB 40/40X/52 strengthened as demand requires. This release
   ships Dec 25 evening, so the notice is shown for the remaining
   Dec 26-27 only and auto-expires after Dec 27. */
const STANLEY_MARKET_DAYS = ['20261226', '20261227'];
const STANLEY_SUMMARY = '🎄 赤柱市集封路';
const STANLEY_DETAIL =
  '🎄 赤柱聖誕市集封路（12月26–27日）：赤柱新街（赤柱村道至赤柱市場道一段）' +
  '每日11:00–21:00間歇性封閉（當區居民、警方、緊急車輛及持許可證車輛除外）；' +
  '赤柱大街及赤柱市場道每日11:00–23:00實施行人專用區。' +
  '城巴6、6X、63、65、260號線，同港島專線小巴40、40X、52號線會視乎乘客需求加強服務。' +
  '赤柱一帶交通預計繁忙，泊車位有限，盡量搭公共交通工具，預鬆時間。' +
  '（來源：運輸署12月17日公布）';
function stanleyMarketNotice(ms) {
  const d = new Date(ms == null ? Date.now() : ms);
  if (!STANLEY_MARKET_DAYS.includes(dateKey(d))) return null;
  return { summary: STANLEY_SUMMARY, detail: STANLEY_DETAIL };
}
/* Journey warning when the destination is Stanley itself (name in
   any language, or coordinates in the Stanley village/market area)
   on Dec 26-27 2026. A timed search for those dates warns too;
   outside the dates it returns null (auto-expires). */
function isStanleyPlace(place) {
  if (!place) return false;
  const name = String(place.name || '') + ' ' +
    String(place.nameEn || '');
  if (/赤柱|stanley/i.test(name)) return true;
  const lat = Number(place.lat), lng = Number(place.lng);
  return isFinite(lat) && isFinite(lng) &&
    lat >= 22.205 && lat <= 22.235 && lng >= 114.205 && lng <= 114.225;
}
function stanleyJourneyWarning(place, ms) {
  if (!isStanleyPlace(place)) return null;
  const n = stanleyMarketNotice(ms);
  return n ? '⚠️ ' + n.detail : null;
}
/* --- v2.87 Christmas atmosphere (米: 聖誕幾日加點氣氛) ---
   Santa hat beside the header title (v2.88: 米 said on the logo
   looked odd, 「放係米等車標題隔離就好」), gentle snow behind the cards and
   a greeting in the one-line notice. Date-gated to Dec 24-26
   local time every year, so it switches itself off on Dec 27
   with no manual step. Decoration only: pointer-events none,
   behind opaque cards, never over text/routes/taps. */
const XMAS_GREETING = '🎄 聖誕快樂，夜歸平安';
function isChristmasPeriod(ms) {
  const d = new Date(ms == null ? Date.now() : ms);
  return d.getMonth() === 11 && d.getDate() >= 24 && d.getDate() <= 26;
}
/* --- v3.13 New Year atmosphere (米揀 2+3,唔要出門倒數) ---
   Dec 31 - Jan 1 local time every year, like Christmas Dec 24-26:
   greeting in the one-line notice, gentle confetti behind the
   opaque cards, 🎆 beside the title (never over the logo), and
   the NYE overnight MTR arrangement in the notice summary.
   Auto-off Jan 2; the optional 新年快樂 scene theme is never
   forced. Festival service data itself is the verified v2.1
   table above (expires after Jan 3), unchanged here. */
const NY_GREETING = '🎆 新年快樂，夜歸平安';
function isNewYearPeriod(ms) {
  const d = new Date(ms == null ? Date.now() : ms);
  return (d.getMonth() === 11 && d.getDate() === 31) ||
    (d.getMonth() === 0 && d.getDate() === 1);
}
function newYearGreeting(ms) {
  const d = new Date(ms == null ? Date.now() : ms);
  return d.getMonth() === 11 ? '🎆 除夕快樂，夜歸平安' : NY_GREETING;
}
/* v3.14 (item 8): festival transport page model. One page lists
   the upcoming festivals with what is actually known:
   - Christmas/New Year 2026-27: the verified MTR announcement
     already modelled above (PR-26-086); after it expires the
     entry rolls to next Christmas with check-announcement
     wording, never invented overnight details.
   - Lunar New Year: dates from LUNAR_NEW_YEAR; special service
     is NOT announced yet, so the page says so plainly.
   - Easter: computus (easterSunday); Good Friday and Easter
     Monday are public holidays, so the planner's holiday
     (Sunday) service estimate applies — labelled as such.
   status 'now' auto-highlights the current festival period. */
const FEST_CHECK_LINE =
  '特別班次安排未公布：通宵／加密班次要等港鐵同巴士公司公布先知，唔好估；公布後米等車會更新。';
const FEST_HOLIDAY_LINE =
  '公眾假期日間，本 App 按假期（星期日）班次估計時間，實際以營辦商公布為準。';
function festDateText(d) {
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' +
    pad2(d.getDate()) + '（星期' + week + '）';
}
function festivalEntries(nowMs) {
  const now = new Date(nowMs == null ? Date.now() : nowMs);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = (y, m, d) => new Date(y, m, d);
  const entries = [];
  // Christmas / New Year
  if (today <= day(2027, 0, 3)) {
    entries.push({
      key: 'christmas', icon: '🎄', title: '聖誕／新年',
      start: day(2026, 11, 22), end: day(2027, 0, 1),
      dateText: '2026-12-22（冬至）至2027-01-01（元旦）',
      lines: [
        '冬至（12月22日）、平安夜（12月24日）、除夕（12月31日）下午3時起，8條港鐵本地綫逐步加密至晚上繁忙班次。',
        '平安夜同除夕晚，港鐵本地綫通宵行駛（機場快綫、迪士尼綫及東鐵往羅湖／落馬洲除外；輕鐵7條綫亦通宵）。',
        '除夕迪士尼綫延長至凌晨2時；東鐵往羅湖尾班車金鐘凌晨1:56開出，落馬洲不延長。',
        '機場快綫12月23至25日香港站頭班車提早05:35；12月27日同1月3日晚博覽館站尾班車延至凌晨1時。',
        '除夕凌晨00:30–02:30主要綫約每3至6分鐘一班（港島3.6、荃灣3.1–3.6、觀塘5、東鐵3.5–6、屯馬3–6分鐘），按港鐵公布逐綫估算；平安夜通宵每8至15分鐘一班係估計。以港鐵公布為準。來源：港鐵12月19日公布。'
      ]
    });
  } else {
    const y = today.getMonth() === 0 && today.getDate() <= 3
      ? today.getFullYear() - 1 : today.getFullYear();
    entries.push({
      key: 'christmas', icon: '🎄', title: '聖誕／新年',
      start: day(y, 11, 24), end: day(y + 1, 0, 1),
      dateText: festDateText(day(y, 11, 24)) + '（平安夜）至' +
        festDateText(day(y + 1, 0, 1)) + '（元旦）',
      lines: [FEST_CHECK_LINE, FEST_HOLIDAY_LINE]
    });
  }
  // Lunar New Year (first whose 年初三 has not passed)
  for (const y of Object.keys(LUNAR_NEW_YEAR).map(Number)
      .sort((a, b) => a - b)) {
    const [m, d] = LUNAR_NEW_YEAR[y];
    const first = day(y, m, d);
    const eve = day(y, m, d - 1), third = day(y, m, d + 2);
    if (today > third) continue;
    entries.push({
      key: 'lunar', icon: '🧧', title: '農曆新年',
      start: eve, end: third,
      dateText: festDateText(eve) + '（年三十）至' +
        festDateText(third) + '（年初三）',
      lines: [
        '年初一係' + festDateText(first) + '；年三十晚同年初一至年初三係公眾假期。',
        FEST_CHECK_LINE, FEST_HOLIDAY_LINE
      ]
    });
    break;
  }
  // Easter (computus; first whose Easter Monday has not passed)
  for (let y = today.getFullYear() - 1; y <= today.getFullYear() + 2; y++) {
    const e = easterSunday(y);
    const sunday = day(e.y, e.m, e.d);
    const friday = day(e.y, e.m, e.d - 2);
    const monday = day(e.y, e.m, e.d + 1);
    if (today > monday) continue;
    entries.push({
      key: 'easter', icon: '🐣', title: '復活節',
      start: friday, end: monday,
      dateText: festDateText(friday) + '（耶穌受難節）至' +
        festDateText(monday) + '（復活節星期一）',
      lines: [
        '復活節主日係' + festDateText(sunday) +
          '；耶穌受難節同復活節星期一係公眾假期。',
        FEST_CHECK_LINE, FEST_HOLIDAY_LINE
      ]
    });
    break;
  }
  entries.sort((a, b) => a.start - b.start);
  let nextMarked = false;
  for (const e of entries) {
    e.status = today >= e.start && today <= e.end ? 'now'
      : (!nextMarked && today < e.start ? 'next' : '');
    if (e.status === 'next') nextMarked = true;
  }
  return entries;
}
/* Next estimated boarding at boardPos at/after readyMs, from terminus
   departure windows shifted by the ride time terminus -> boarding stop.
   Departures are modelled on the window grid (start + k*headway), which
   matches how the published frequency bands are anchored. */
function nextDeparture(routeIdx, boardPos, readyMs, maxWaitMin, alightPos) {
  const { wins, fallback } = freqWindows(routeIdx);
  const offsetMs = rideMinutes(routeIdx, 0, boardPos) * 60000;
  const limitMs = readyMs + (maxWaitMin == null ? 240 : maxWaitMin) * 60000;
  let best = null;
  for (let dayOff = -1; dayOff <= 1; dayOff++) {
    const base = new Date(readyMs);
    base.setHours(0, 0, 0, 0);
    base.setDate(base.getDate() + dayOff);
    const festWins = festivalWindows(routeIdx, boardPos, alightPos, base);
    /* v3.30: festival overnight windows supersede the normal
       late-night window (23:30+) on that service date, so the
       published NYE headway is what journeys estimate with. */
    const festOvernight = festWins.some(w => w[1] >= 1410);
    const dayWins = wins.filter(w => windowApplies(w, base) &&
        !(festOvernight && w[1] >= 1410)).concat(festWins);
    for (const w of dayWins) {
      const headwayMin = (w[3] + w[4]) / 20; // tenths -> mid minutes
      const boardStart = base.getTime() + w[1] * 60000 + offsetMs;
      const boardEnd = base.getTime() + w[2] * 60000 + offsetMs;
      if (boardEnd < readyMs - 30000 || boardStart > limitMs) continue;
      let dep;
      if (readyMs <= boardStart) dep = boardStart;
      else if (w[1] === w[2]) continue; // single scheduled departure missed
      else {
        const k = Math.ceil((readyMs - boardStart) / (headwayMin * 60000));
        dep = boardStart + k * headwayMin * 60000;
        if (dep > boardEnd + 30000) continue;
      }
      if (dep > limitMs) continue;
      if (!best || dep < best.boardMs - 30000 ||
          (dep < best.boardMs + 30000 && headwayMin < best.headwayMin)) {
        best = {
          boardMs: dep, waitMin: Math.max(0, (dep - readyMs) / 60000),
          headwayMin, headwayLow: w[3] / 10, headwayHigh: w[4] / 10,
          exact: w[1] === w[2], fallback, festival: w[6] || null
        };
      }
    }
  }
  return best;
}
/* Time one candidate option departing origin at departMs. Returns null
   if any leg has no service within the wait cap (e.g. after last bus,
   or a transfer that misses the last connecting service). */
function evaluateTimedOption(option, departMs) {
  let t = departMs + walkMinutes(option.walk1) * 60000;
  const legs = [];
  for (let i = 0; i < option.legs.length; i++) {
    const leg = option.legs[i];
    const nd = nextDeparture(leg.route, leg.boardPos, t, i === 0 ? 240 : 120, leg.alightPos);
    if (!nd) return null;
    const alightMs = nd.boardMs + leg.rideMin * 60000;
    legs.push({
      ...leg, boardMs: nd.boardMs, alightMs, waitMin: nd.waitMin,
      headwayLow: nd.headwayLow, headwayHigh: nd.headwayHigh,
      exact: nd.exact, fallback: nd.fallback, festival: nd.festival
    });
    t = alightMs;
    if (i < option.legs.length - 1)
      t += transferMinutesAt(option, i) * 60000;
  }
  const arrivalMs = t + walkMinutes(option.walk2) * 60000;
  return {
    ...option, legs, departMs, arrivalMs,
    total: (arrivalMs - departMs) / 60000, timed: true
  };
}
/* Latest sensible departure arriving by targetMs (iterative: waits
   depend on the departure grid, so re-evaluate as we shift). */
function evaluateArriveBy(option, targetMs) {
  let depart = targetMs - option.total * 60000;
  let best = null;
  for (let i = 0; i < 8; i++) {
    const ev = evaluateTimedOption(option, depart);
    if (!ev) {
      if (best) break;
      depart -= 20 * 60000; // maybe last service was missed; try earlier
      continue;
    }
    if (ev.arrivalMs <= targetMs + 30000) {
      if (!best || ev.departMs > best.departMs) best = ev;
      const slack = targetMs - ev.arrivalMs;
      if (slack < 3 * 60000) break;
      depart += slack * 0.92;
    } else {
      depart -= (ev.arrivalMs - targetMs) + 2 * 60000;
    }
    if (depart < targetMs - 8 * 3600000) break;
  }
  return best;
}

/* v2.78: does this option actually run if leaving at nowMs?
   true = every leg has a departure within a sensible wait;
   false = some leg definitively has none (e.g. morning-peak-only
   234D at 14:23); null = unknown (no freq data / fallback hours),
   never punished. Sequential ready times, like approxAvailable. */
function optionServiceNow(option, nowMs) {
  if (!FREQ || !option || !option.legs || !option.legs.length) return null;
  let t = (nowMs == null ? Date.now() : nowMs) +
    walkMinutes(option.walk1) * 60000;
  let unknown = false;
  for (let i = 0; i < option.legs.length; i++) {
    const leg = option.legs[i];
    const nd = nextDeparture(leg.route, leg.boardPos, t,
      i === 0 ? 120 : 90, leg.alightPos);
    if (!nd) {
      if (freqWindows(leg.route).fallback) { unknown = true; continue; }
      return false;
    }
    if (nd.fallback) unknown = true;
    t = nd.boardMs + leg.rideMin * 60000;
    if (i < option.legs.length - 1)
      t += transferMinutesAt(option, i) * 60000;
  }
  return unknown ? null : true;
}
/* Stable partition: options running now (or unknown) first,
   definitively-not-running last. Used for leave-now ranking so
   morning-peak-only routes cannot lead an afternoon search. */
function demoteNoServiceNow(sorted) {
  const arr = sorted || [];
  if (!arr.some(o => o._serviceNow === false)) return [...arr];
  return [...arr.filter(o => o._serviceNow !== false),
          ...arr.filter(o => o._serviceNow === false)];
}

/* v3.05: leave-now totals must include the REAL first-leg wait.
   米 screenshot 2026-12-25 10:16 長沙灣->羅湖： 86A card said
   「下一班 55 分鐘（約11:11開出）」yet total 70 min arriving
   11:26 — impossible. Root cause: planJourney totals used a
   fixed WAIT_EST (5 min bus) and the live check only stamped
   _liveFirst without ever feeding the actual wait back into
   total/arrival/ranking. 86A on Sunday/holiday service does
   not start until ~11:05 from terminus, so the honest total
   is ~2 hours, and it should rank far below 6D/286A/pure MTR.
   Fix: adjust total = baseTotal - WAIT_EST + actual first wait,
   first from the frequency grid (nextDeparture), then from
   live ETAs when they arrive. Later legs keep estimates. */
function adjustOptionWait(option, waitMin, source) {
  if (!option || !option.legs || !option.legs.length) return option;
  if (option._baseTotal == null) option._baseTotal = option.total;
  const est = WAIT_EST[routeMode(option.legs[0].route)];
  option.total = option._baseTotal - est + Math.max(0, waitMin);
  option._firstWaitMin = Math.max(0, waitMin);
  option._waitSource = source;
  return option;
}
function applyScheduledWait(option, nowMs) {
  if (!option || !option.legs || !option.legs.length ||
      option.timed || option._waitSource === 'live') return option;
  if (!FREQ) return option;
  const first = option.legs[0];
  const readyMs = (nowMs == null ? Date.now() : nowMs) +
    walkMinutes(option.walk1) * 60000;
  const nd = nextDeparture(first.route, first.boardPos, readyMs,
    240, first.alightPos);
  if (nd) adjustOptionWait(option, nd.waitMin, 'scheduled');
  return option;
}
/* Live ETAs are minutes from now at the boarding stop; the rider
   still has to walk there, so a bus leaving before they arrive
   is not catchable — take the first catchable one (1 min grace).
   Returns true when the total was updated from live data. */
function applyLiveWait(option, etas, nowMs) {
  if (!option || !option.legs || !option.legs.length ||
      option.timed || !etas || !etas.length) return false;
  const walkMin = walkMinutes(option.walk1);
  const cand = etas.find(e => e && e.mins != null &&
    e.mins >= walkMin - 1);
  if (!cand) return false;
  adjustOptionWait(option, Math.max(0, cand.mins - walkMin), 'live');
  return true;
}

/* Journey planner: direct + one transfer (incl. cross-mode, walk <=350m).
   opts.timed = { mode: 'depart'|'arrive', atMs } for departure-time
   planning; without it, existing live behaviour is unchanged. */
function planJourney(origin, dest, modes, opts) {
  const timed = opts && opts.timed ? opts.timed : null;
  const maxResults = (opts && opts.maxResults) || 12;
  const WALK_MAX = 900, TRANSFER_WALK = 350;
  const oStops = stopsNear(origin.lat, origin.lng, WALK_MAX)
    .filter(s => !modes || modes.has(stopMode(s.stop)));
  const dStops = stopsNear(dest.lat, dest.lng, WALK_MAX)
    .filter(s => !modes || modes.has(stopMode(s.stop)));
  if (!oStops.length || !dStops.length) return [];

  // Best boarding per route from origin; best alighting per route to dest.
  const board = new Map(), alight = new Map();
  for (const { stop, dist } of oStops)
    for (const [r, pos] of stopRoutes[stop]) {
      if (pos >= routeStops(r).length - 1) continue;
      const cur = board.get(r);
      if (!cur || dist < cur.walk) board.set(r, { stop, pos, walk: dist });
    }
  for (const { stop, dist } of dStops)
    for (const [r, pos] of stopRoutes[stop]) {
      if (pos === 0) continue;
      const cur = alight.get(r);
      if (!cur || dist < cur.walk) alight.set(r, { stop, pos, walk: dist });
    }

  const options = [];
  const makeLeg = (r, b, a) => ({
    route: r, boardStop: b.stop, boardPos: b.pos,
    alightStop: a.stop, alightPos: a.pos,
    rideMin: rideMinutes(r, b.pos, a.pos), waitMin: WAIT_EST[routeMode(r)]
  });

  // Direct
  for (const [r, b] of board) {
    const a = alight.get(r);
    if (!a || a.pos <= b.pos) continue;
    const leg = makeLeg(r, b, a);
    options.push({
      legs: [leg], walk1: b.walk, walk2: a.walk, transferWalk: 0,
      total: walkMinutes(b.walk) + leg.waitMin + leg.rideMin + walkMinutes(a.walk)
    });
  }

  // One transfer: index alighting-route boarding stops in a grid for lookup.
  const destRoutes = new Set(alight.keys());
  const boardStopsOfDest = [];
  for (const r of destRoutes) {
    const a = alight.get(r);
    routeStops(r).forEach((stop, pos) => {
      if (pos < a.pos && stopLat(stop) != null)
        boardStopsOfDest.push({ route: r, stop, pos });
    });
  }
  const tGrid = new Map();
  for (const e of boardStopsOfDest) {
    const key = Math.floor(stopLat(e.stop) / CELL_LAT) + ',' +
      Math.floor(stopLng(e.stop) / CELL_LNG);
    if (!tGrid.has(key)) tGrid.set(key, []);
    tGrid.get(key).push(e);
  }
  const nearDestBoarding = (lat, lng, fromStop) => {
    const out = [];
    const x0 = Math.floor((lat - 0.0035) / CELL_LAT), x1 = Math.floor((lat + 0.0035) / CELL_LAT);
    const y0 = Math.floor((lng - 0.0035) / CELL_LNG), y1 = Math.floor((lng + 0.0035) / CELL_LNG);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
      const cell = tGrid.get(x + ',' + y);
      if (!cell) continue;
      for (const e of cell) {
        const d = haversine(lat, lng, stopLat(e.stop), stopLng(e.stop));
        // v3.14: designated MTR pairs （尖沙咀-尖東/旺角-旺角東）
        // sit beyond the street-transfer cap; allow them by name.
        if (d <= TRANSFER_WALK ||
            (d <= 750 && fromStop != null &&
             isMtrInterchangePair(fromStop, e.stop)))
          out.push({ ...e, walk: d });
      }
    }
    return out;
  };

  const boardSorted = [...board.entries()]
    .sort((a, b) => a[1].walk - b[1].walk);
  const boardList = boardSorted
    .slice(0, timed || maxResults > 12 ? 280 : 90);
  /* v3.26: MTR boarding routes near the origin are never cut by
     the walk-sorted slice — in Kwun Tong dozens of bus routes
     board closer than 牛頭角站, so 觀塘綫+A28 (Google's 57-min
     option 宏利廣場->機場) was never even generated. */
  for (const e of boardSorted)
    if (routeMode(e[0]) === 3 && !boardList.includes(e))
      boardList.push(e);
  const bestPair = new Map();
  for (const [rA, bA] of boardList) {
    const stopsA = routeStops(rA);
    const maxPos = Math.min(stopsA.length - 1, bA.pos + 55);
    for (let pos = bA.pos + 1; pos <= maxPos; pos++) {
      const sA = stopsA[pos];
      if (stopLat(sA) == null) continue;
      // Prune backtracking: transfer point much further from dest than origin
      if (haversine(stopLat(sA), stopLng(sA), dest.lat, dest.lng) >
          haversine(origin.lat, origin.lng, dest.lat, dest.lng) + 1500) continue;
      for (const cand of nearDestBoarding(stopLat(sA), stopLng(sA), sA)) {
        if (cand.route === rA) continue;
        const aB = alight.get(cand.route);
        if (!aB || aB.pos <= cand.pos) continue;
        const legA = makeLeg(rA, bA, { stop: sA, pos });
        const legB = makeLeg(cand.route,
          { stop: cand.stop, pos: cand.pos }, aB);
        const total = walkMinutes(bA.walk) + legA.waitMin + legA.rideMin +
          transferMinutesBetween(legA, legB, cand.walk) +
          legB.waitMin + legB.rideMin + walkMinutes(aB.walk);
        const key = rA + '>' + cand.route;
        const cur = bestPair.get(key);
        if (!cur || total < cur.total) {
          bestPair.set(key, {
            legs: [legA, legB], walk1: bA.walk, walk2: aB.walk,
            transferWalk: cand.walk, total
          });
        }
      }
    }
  }
  options.push(...bestPair.values());

  /* v2.67 feeder-to-MTR: 樂瑤樓 -> Times Square forced a 9-minute
     walk downhill to the MTR because the planner only built direct
     and one-transfer (2-leg) options. The natural journey is a
     short feeder bus/minibus to 荔枝角/南昌 (90M/47M/91A/411/
     45/46/30), then two MTR legs — three legs in total, so it was
     never generated at all, not merely ranked out. Build those:
     road leg from near the origin to near an MTR station, then an
     MTR-only sub-journey (1 or 2 legs) to the destination. */
  if ((!modes || modes.has(3)) && (!modes || [0, 1, 2].some(m => modes.has(m))) &&
      !(opts && opts._mtrSub)) {
    // MTR station stops indexed in the same grid for lookup.
    const mtrGrid = new Map();
    DATA.stops.forEach((st, i) => {
      if (st[0] !== 3 || stopLat(i) == null) return;
      const key = Math.floor(stopLat(i) / CELL_LAT) + ',' +
        Math.floor(stopLng(i) / CELL_LNG);
      if (!mtrGrid.has(key)) mtrGrid.set(key, []);
      mtrGrid.get(key).push(i);
    });
    const mtrNear = (lat, lng) => {
      const out = [];
      const x0 = Math.floor((lat - 0.0035) / CELL_LAT), x1 = Math.floor((lat + 0.0035) / CELL_LAT);
      const y0 = Math.floor((lng - 0.0035) / CELL_LNG), y1 = Math.floor((lng + 0.0035) / CELL_LNG);
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
        const cell = mtrGrid.get(x + ',' + y);
        if (!cell) continue;
        for (const i of cell) {
          const d = haversine(lat, lng, stopLat(i), stopLng(i));
          if (d <= TRANSFER_WALK) out.push({ stop: i, walk: d });
        }
      }
      return out;
    };
    // Best feeder leg per (road route, MTR station name).
    const feederBest = new Map();
    for (const [rA, bA] of boardList) {
      if (routeMode(rA) === 3) continue;
      const stopsA = routeStops(rA);
      const maxPos = Math.min(stopsA.length - 1, bA.pos + 35);
      for (let pos = bA.pos + 1; pos <= maxPos; pos++) {
        const sA = stopsA[pos];
        if (stopLat(sA) == null) continue;
        const ride = rideMinutes(rA, bA.pos, pos);
        if (ride > 30) break;
        // Station must be a real saving over walking from origin.
        for (const m of mtrNear(stopLat(sA), stopLng(sA))) {
          const originToStation = haversine(origin.lat, origin.lng,
            stopLat(m.stop), stopLng(m.stop));
          if (originToStation < 400) continue;
          if (haversine(stopLat(m.stop), stopLng(m.stop), dest.lat, dest.lng) >
              haversine(origin.lat, origin.lng, dest.lat, dest.lng) + 1500) continue;
          const leg = makeLeg(rA, bA, { stop: sA, pos });
          const cost = walkMinutes(bA.walk) + leg.waitMin + leg.rideMin +
            walkMinutes(m.walk);
          const key = rA + '|' + stopName(m.stop);
          const cur = feederBest.get(key);
          if (!cur || cost < cur.cost)
            feederBest.set(key, { leg, walk1: bA.walk, station: m.stop,
              stationWalk: m.walk, cost });
        }
      }
    }
    const feeders = [...feederBest.values()]
      .sort((a, b) => a.cost - b.cost).slice(0, 180);
    const subCache = new Map();
    const feederOptions = [];
    for (const f of feeders) {
      const stKey = stopName(f.station);
      if (!subCache.has(stKey)) {
        subCache.set(stKey, planJourney(
          { lat: stopLat(f.station), lng: stopLng(f.station) }, dest,
          new Set([3]), { maxResults: 6, _mtrSub: true }));
      }
      for (const sub of subCache.get(stKey).slice(0, 3)) {
        if (!sub.legs.length) continue;
        const firstMtr = sub.legs[0];
        const tWalk1 = haversine(stopLat(f.leg.alightStop),
          stopLng(f.leg.alightStop), stopLat(firstMtr.boardStop),
          stopLng(firstMtr.boardStop));
        if (tWalk1 > TRANSFER_WALK + 150) continue;
        const transferWalks = [tWalk1];
        if (sub.legs.length > 1) transferWalks.push(sub.transferWalk || 0);
        const legs = [f.leg, ...sub.legs.map(l => ({ ...l }))];
        const total = walkMinutes(f.walk1) + f.leg.waitMin + f.leg.rideMin +
          transferMinutesSum(legs, transferWalks) +
          sub.legs.reduce((sum, l) => sum + l.waitMin + l.rideMin, 0) +
          walkMinutes(sub.walk2);
        feederOptions.push({
          legs, walk1: f.walk1, walk2: sub.walk2,
          transferWalk: transferWalks.reduce((a, b) => a + b, 0),
          transferWalks, total, _feederMtr: true
        });
      }
    }
    // Keep the best few per feeder route so one route cannot flood
    // the pool, while different feeders (90M vs 45 vs 411) survive.
    feederOptions.sort((a, b) => a.total - b.total);
    const perRoute = new Map();
    for (const o of feederOptions) {
      const k = o.legs[0].route;
      const n = perRoute.get(k) || 0;
      if (n >= 3) continue;
      perRoute.set(k, n + 1);
      options.push(o);
    }
  }
  options.sort((a, b) => a.total - b.total);
  // Dedupe near-identical (same legs routes + boarding stops). Timed mode
  // keeps route variants apart (e.g. 107 normal vs via Ocean Park run on
  // different days) and a bigger pool, since services not running at the
  // chosen time are filtered out afterwards.
  const seen = new Set(), dedupedAll = [];
  const optionKey = o => o.legs.map(l => (timed ? l.route : routeMode(l.route) + '|' +
      routeCode(l.route)) + '|' + stopName(l.boardStop) + '|' +
      stopName(l.alightStop)).join('>');
  /* v2.78: leave-now pool must look past peak-only variants.
     麗城花園->海濱滙 at 14:23: the fastest 24 options were all
     morning-peak-only 234D variants, so a plain top-30 pool held
     no all-day simple option (40 direct ranked ~244th) and the
     friend was shown morning buses in the afternoon. Dedupe a
     wider pool, stamp service-now, running options first. */
  const poolCap = timed ? Infinity
    : (FREQ ? Math.max(maxResults, 300) : maxResults);
  /* v3.05: re-rank the wide pool by wait-adjusted totals before
     truncating, so a bus whose next departure is ~an hour away
     (86A Sunday start) cannot hold a top slot on a 5-min wait
     assumption, and catchable-soon options surface. */
  let poolSource = options;
  if (!timed && FREQ) {
    const nowMsAdj = (opts && opts.nowMs != null) ? opts.nowMs
      : Date.now();
    poolSource = options.slice(0, 600);
    poolSource.forEach(o => applyScheduledWait(o, nowMsAdj));
    poolSource.sort((a, b) => a.total - b.total);
  }
  for (const o of poolSource) {
    const key = optionKey(o);
    if (seen.has(key)) continue;
    seen.add(key); dedupedAll.push(o);
    if (!timed && dedupedAll.length >= poolCap) break;
  }
  let deduped = dedupedAll;
  if (!timed && FREQ) {
    const nowMs = (opts && opts.nowMs != null) ? opts.nowMs : Date.now();
    for (const o of dedupedAll) o._serviceNow = optionServiceNow(o, nowMs);
    deduped = demoteNoServiceNow(dedupedAll).slice(0, maxResults);
  } else if (!timed) {
    deduped = dedupedAll.slice(0, maxResults);
  }
  if (!timed) {
    const nowMs2 = (opts && opts.nowMs != null) ? opts.nowMs : Date.now();
    const serviceNowOf = o => {
      applyScheduledWait(o, nowMs2);
      return o._serviceNow !== undefined ? o._serviceNow
        : (o._serviceNow = FREQ ? optionServiceNow(o, nowMs2) : null);
    };
    /* v2.62: reserve the fastest direct option in the candidate pool.
       Enterprise Square -> Tin Wan: direct 107 (~64 min) ranked below
       100 faster-looking transfers, so a plain top-30 pool dropped it
       entirely and only transfer options were ever shown. */
    if (deduped.length &&
        !deduped.some(o => o.legs.length === 1 &&
          o._serviceNow !== false)) {
      const direct = options.find(o => o.legs.length === 1 &&
          serviceNowOf(o) !== false && !deduped.includes(o)) ||
        (!deduped.some(o => o.legs.length === 1)
          ? options.find(o => o.legs.length === 1 &&
              !deduped.includes(o))
          : null);
      if (direct) {
        direct._directPick = true;
        if (deduped.length < maxResults) deduped.push(direct);
        else {
          let idx = deduped.findIndex(o => o.legs.length === 1 &&
            o._serviceNow === false);
          if (idx < 0) idx = deduped.length - 1;
          deduped[idx] = direct;
        }
      }
    }
    /* v2.67: reserve the fastest feeder-to-MTR option too, so a
       short bus/minibus down to the station is always choosable
       instead of only the long walk to the station. */
    if (deduped.length && !deduped.some(o => o._feederMtr)) {
      const feeder = options.find(o => o._feederMtr &&
          serviceNowOf(o) !== false && !deduped.includes(o)) ||
        options.find(o => o._feederMtr && !deduped.includes(o));
      if (feeder) {
        feeder._feederPick = true;
        if (deduped.length < maxResults) deduped.push(feeder);
        else {
          // Replace the last card that is not the guaranteed direct.
          let idx = deduped.length - 1;
          while (idx > 0 && deduped[idx].legs.length === 1) idx--;
          deduped[idx] = feeder;
        }
      }
    }
    /* v2.69: reserve EVERY distinct GREEN MINIBUS feeder route
       (best option per route code, within +25 min of the fastest,
       up to 8 routes). 米 chose 逐條都顯示: 樂瑤樓 -> 時代廣場
       91A/411 were in the pool but 47M/90M were cut, so only the
       fastest minibus feeder ever showed. */
    const isMinibusFeeder = o => o._feederMtr && o.legs.length &&
      routeMode(o.legs[0].route) === 2;
    if (deduped.length) {
      const bestByCode = new Map();
      for (const o of options) {
        if (!isMinibusFeeder(o) || serviceNowOf(o) === false ||
            o.total > deduped[0].total + 25) continue;
        const code = routeCode(o.legs[0].route);
        if (!bestByCode.has(code)) bestByCode.set(code, o);
      }
      const picks = [...bestByCode.values()]
        .sort((a, b) => a.total - b.total).slice(0, 8);
      for (const mini of picks) {
        mini._minibusFeederPick = true;
        if (deduped.includes(mini)) continue;
        if (deduped.length < maxResults) { deduped.push(mini); continue; }
        let idx = deduped.length - 1;
        while (idx > 0 && (deduped[idx].legs.length === 1 ||
               deduped[idx]._feederPick ||
               deduped[idx]._minibusFeederPick)) idx--;
        if (idx <= 0) break;
        deduped[idx] = mini;
      }
    }
    return deduped;
  }
  // Timed pool: prefer options whose legs actually run near the chosen
  // time (otherwise daytime routes crowd out overnight routes at 02:00).
  // If almost nothing runs then, keep other candidates too so the first
  // morning service can still be shown.
  const approxAvailable = o => {
    let t = (timed.mode === 'arrive'
      ? timed.atMs - o.total * 60000 : timed.atMs) +
      walkMinutes(o.walk1) * 60000;
    for (let i = 0; i < o.legs.length; i++) {
      const leg = o.legs[i];
      if (!nextDeparture(leg.route, leg.boardPos, t, i === 0 ? 150 : 90, leg.alightPos))
        return false;
      t += (leg.waitMin + leg.rideMin) * 60000 +
        (i < o.legs.length - 1 ? transferMinutesAt(o, i) * 60000 : 0);
    }
    return true;
  };
  const running = deduped.filter(approxAvailable);
  const out = running.slice(0, 90);
  if (out.length < 12)
    for (const o of deduped) {
      if (out.length >= 90) break;
      if (!out.includes(o)) out.push(o);
    }
  // v2.62: keep a running direct option in the timed pool too.
  if (out.length && !out.some(o => o.legs.length === 1)) {
    const direct = running.find(o => o.legs.length === 1);
    if (direct) out[out.length - 1] = direct;
  }
  // v2.69: timed pool likewise keeps every distinct minibus feeder
  // route (best per code, +25 min, up to 8) so evaluation cannot
  // cut 47M/90M before the display guarantee sees them.
  if (out.length && running.length) {
    const isMini = o => o._feederMtr && o.legs.length &&
      routeMode(o.legs[0].route) === 2;
    const bestByCode = new Map();
    for (const o of running) {
      if (!isMini(o) || o.total > running[0].total + 25) continue;
      const code = routeCode(o.legs[0].route);
      if (!bestByCode.has(code)) bestByCode.set(code, o);
    }
    for (const mini of [...bestByCode.values()]
        .sort((a, b) => a.total - b.total).slice(0, 8)) {
      mini._minibusFeederPick = true;
      if (out.includes(mini)) continue;
      if (out.length < 90) { out.push(mini); continue; }
      let idx = out.length - 1;
      while (idx > 0 && (out[idx].legs.length === 1 ||
             out[idx]._minibusFeederPick)) idx--;
      if (idx <= 0) break;
      out[idx] = mini;
    }
  }
  const evaluated = [];
  for (const o of out) {
    const ev = timed.mode === 'arrive'
      ? evaluateArriveBy(o, timed.atMs)
      : evaluateTimedOption(o, timed.atMs);
    if (ev) evaluated.push(ev);
  }
  if (timed.mode === 'arrive')
    evaluated.sort((a, b) => (b.departMs - a.departMs) || (a.total - b.total));
  else
    evaluated.sort((a, b) => (a.arrivalMs - b.arrivalMs) || (a.total - b.total));
  // Collapse variants that end up identical at this time.
  const seen2 = new Set(), final = [];
  for (const o of evaluated) {
    const key = o.legs.map(l => routeMode(l.route) + '|' + routeCode(l.route) +
      '|' + stopName(l.boardStop) + '|' + stopName(l.alightStop)).join('>');
    if (seen2.has(key)) continue;
    seen2.add(key); final.push(o);
    if (final.length >= maxResults) break;
  }
  if (final.length && !final.some(o => o.legs.length === 1)) {
    const direct = evaluated.find(o => o.legs.length === 1 &&
      !final.includes(o));
    if (direct) {
      direct._directPick = true;
      if (final.length < maxResults) final.push(direct);
      else final[final.length - 1] = direct;
    }
  }
  if (final.length && !final.some(o => o._feederMtr)) {
    const feeder = evaluated.find(o => o._feederMtr &&
      !final.includes(o));
    if (feeder) {
      feeder._feederPick = true;
      if (final.length < maxResults) final.push(feeder);
      else {
        let idx = final.length - 1;
        while (idx > 0 && final[idx].legs.length === 1) idx--;
        final[idx] = feeder;
      }
    }
  }
  const isMiniFeeder = o => o._feederMtr && o.legs.length &&
    routeMode(o.legs[0].route) === 2;
  if (final.length) {
    const bestByCode = new Map();
    for (const o of evaluated) {
      if (!isMiniFeeder(o) || o.total > final[0].total + 25) continue;
      const code = routeCode(o.legs[0].route);
      if (!bestByCode.has(code)) bestByCode.set(code, o);
    }
    for (const mini of [...bestByCode.values()]
        .sort((a, b) => a.total - b.total).slice(0, 8)) {
      mini._minibusFeederPick = true;
      if (final.includes(mini)) continue;
      if (final.length < maxResults) { final.push(mini); continue; }
      let idx = final.length - 1;
      while (idx > 0 && (final[idx].legs.length === 1 ||
             final[idx]._feederPick ||
             final[idx]._minibusFeederPick)) idx--;
      if (idx <= 0) break;
      final[idx] = mini;
    }
  }
  return final;
}

/* ---------- Live ETA: URL builders + parsers (pure) ---------- */
function etaUrl(routeIdx, stopIdx, pos) {
  const mode = routeMode(routeIdx), code = routeCode(routeIdx);
  const param = routeEtaParam(routeIdx), sid = stopId(stopIdx);
  if (mode === 0) { // kmb param = bound+service_type e.g. O1
    return 'https://data.etabus.gov.hk/v1/transport/kmb/eta/' +
      encodeURIComponent(sid) + '/' + encodeURIComponent(code) + '/' + param.slice(1);
  }
  if (mode === 1) return 'https://rt.data.gov.hk/v2/transport/citybus/eta/CTB/' +
    encodeURIComponent(sid) + '/' + encodeURIComponent(code);
  if (mode === 4) { // NLB param = routeId; official estimated arrivals
    return 'https://rt.data.gov.hk/v2/transport/nlb/stop.php?' +
      'action=estimatedArrivals&routeId=' + encodeURIComponent(param) +
      '&stopId=' + encodeURIComponent(sid) + '&language=zh';
  }
  if (mode === 2) { // gmb param = routeId/routeSeq ; stop_seq = pos+1
    const [rid, rseq] = param.split('/');
    return 'https://data.etagmb.gov.hk/eta/route-stop/' + rid + '/' + rseq + '/' + (pos + 1);
  }
  return 'https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line=' +
    encodeURIComponent(param.split('/')[0]) + '&sta=' + encodeURIComponent(sid);
}

function minsUntil(iso, nowMs) {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (isNaN(t)) return null;
  return Math.round((t - (nowMs || Date.now())) / 60000);
}
/* v2.60 live countdown: every ETA carries its target arrival time
   (at, epoch ms) so the display can tick down each minute without
   refetching. Pure helpers, exported for tests. */
function etaTargetMs(iso, mins, nowMs) {
  const t = iso ? Date.parse(String(iso).replace(' ', 'T') +
    (/[+Zz-]\d*:?\d*$/.test(String(iso).slice(10)) ? '' : '+08:00')) : NaN;
  if (!isNaN(t)) return t;
  return mins == null ? null : (nowMs || Date.now()) + mins * 60000;
}
function etaMinsLeft(atMs, nowMs) {
  if (atMs == null) return null;
  return Math.round((atMs - (nowMs || Date.now())) / 60000);
}
function etaCountdownText(atMs, nowMs) {
  const left = etaMinsLeft(atMs, nowMs);
  if (left == null) return '';
  if (left <= -1) return '已到站';
  if (left <= 0) return '即將到站';
  return left + ' 分鐘';
}

/* Normalise an ETA response to [{mins, rmk, dest}] for one route-direction stop. */
function parseEta(routeIdx, json, nowMs) {
  const mode = routeMode(routeIdx), param = routeEtaParam(routeIdx);
  const out = [];
  try {
    if (mode === 0 || mode === 1) {
      const dir = param[0];
      for (const e of (json && json.data) || []) {
        if (e.dir !== dir) continue;
        const mins = minsUntil(e.eta, nowMs);
        out.push({ mins, at: etaTargetMs(e.eta, mins, nowMs), rmk: (e.rmk_tc || '').trim(), dest: e.dest_tc || '' });
      }
    } else if (mode === 2) {
      if (json && json.data && json.data.enabled === false) return out;
      const list = (json && json.data && json.data.eta) || [];
      for (const e of list) {
        const gmins = typeof e.diff === 'number' ? e.diff
          : minsUntil(e.timestamp, nowMs);
        out.push({
          mins: gmins, at: etaTargetMs(e.timestamp, gmins, nowMs),
          rmk: (e.remarks_tc || '').trim(), dest: routeDest(routeIdx)
        });
      }
    } else if (mode === 4) {
      // NLB estimatedArrivals: estimatedArrivalTime 'YYYY-MM-DD HH:MM:SS'
      // (HKT); departed=1 already left terminus, noGPS = timetable-based.
      for (const e of (json && json.estimatedArrivals) || []) {
        const iso = String(e.estimatedArrivalTime || '').replace(' ', 'T') + '+08:00';
        const mins = minsUntil(iso, nowMs);
        out.push({ mins, at: etaTargetMs(iso, mins, nowMs),
          rmk: e.noGPS ? '按班次表' : '', dest: routeDest(routeIdx) });
      }
    } else {
      if (!json || json.status !== 1) return out;
      const line = param.split('/')[0], dirKey = param.split('/')[1];
      const key = Object.keys(json.data || {})[0];
      const trains = (key && json.data[key] && json.data[key][dirKey]) || [];
      for (const t of trains) {
        if (t.valid === 'N') continue;
        const mmins = parseInt(t.ttnt, 10);
        out.push({
          mins: mmins, at: etaTargetMs(t.time, mmins, nowMs),
          rmk: t.plat ? t.plat + '號月台' : '',
          dest: stationName[t.dest] || t.dest || ''
        });
      }
      void line;
    }
  } catch (err) { /* return what we have */ }
  return out.filter(e => e.mins == null || e.mins >= -1)
    .sort((a, b) => (a.mins == null ? 999 : a.mins) - (b.mins == null ? 999 : b.mins))
    .slice(0, 3);
}

/* ---------- HKO weather parsing (pure) ---------- */
const HKO_ICONS = {
  50: '☀️ 晴朗', 51: '🌤️ 晴間多雲', 52: '🌤️ 晴間多雲', 53: '🌦️ 晴間驟雨',
  54: '🌦️ 驟雨', 60: '☁️ 多雲', 61: '☁️ 密雲', 62: '🌧️ 微雨', 63: '🌧️ 雨',
  64: '🌧️ 大雨', 65: '⛈️ 暴雨', 70: '🌙 天晴', 71: '🌙 天晴', 72: '🌙 天晴',
  73: '🌙 天晴', 74: '🌙 天晴', 75: '🌙 天晴', 76: '☁️ 多雲', 77: '🌤️ 大致天晴',
  80: '🌬️ 大風', 81: '🌬️ 乾燥', 82: '🌫️ 潮濕', 83: '🌫️ 霧', 84: '🌫️ 薄霧',
  85: '🌫️ 煙霞', 90: '🥵 炎熱', 91: '🥶 寒冷', 92: '❄️ 寒冷', 93: '❄️ 寒冷'
};
function parseWeather(rhr, warnsum, warnInfo, flw, fnd) {
  const w = { warnings: [], stations: [], districts: [], forecast9: [] };
  if (rhr) {
    const temps = (rhr.temperature && rhr.temperature.data) || [];
    w.stations = temps.map(t => ({ place: t.place, value: t.value }));
    const hko = temps.find(t => t.place === '香港天文台') || temps[0];
    w.temp = hko ? hko.value : null;
    if (temps.length) {
      w.tempMin = Math.min(...temps.map(t => t.value));
      w.tempMax = Math.max(...temps.map(t => t.value));
    }
    const hum = (rhr.humidity && rhr.humidity.data) || [];
    w.humidity = hum.length ? hum[0].value : null;
    const rain = (rhr.rainfall && rhr.rainfall.data) || [];
    w.districts = rain.map(d => ({ place: d.place, max: d.max }));
    w.rainMax = rain.length ? Math.max(...rain.map(d => d.max || 0)) : 0;
    if (rhr.uvindex && typeof rhr.uvindex === 'object' &&
        Array.isArray(rhr.uvindex.data) && rhr.uvindex.data.length) {
      w.uv = rhr.uvindex.data[0].value;
      w.uvDesc = rhr.uvindex.data[0].desc || '';
    }
    const icon = Array.isArray(rhr.icon) ? rhr.icon[0] : null;
    w.conditions = HKO_ICONS[icon] || '🌤️';
    w.updateTime = rhr.updateTime || '';
  }
  if (warnsum && typeof warnsum === 'object') {
    for (const key of Object.keys(warnsum)) {
      const v = warnsum[key];
      if (!v || v.actionCode === 'CANCEL') continue;
      w.warnings.push({ name: (v.type ? v.type : '') + (v.name || key), code: v.code || key });
    }
  }
  if (warnInfo && Array.isArray(warnInfo.details)) {
    const active = new Set(w.warnings.map(x => x.code));
    w.warningDetails = warnInfo.details
      .filter(d => active.size === 0 || active.has(d.warningStatementCode) ||
        [...active].some(c => d.warningStatementCode &&
          (c.startsWith(d.warningStatementCode) || d.warningStatementCode.startsWith(c))))
      .map(d => (d.contents || []).join('\n'));
  }
  if (flw) {
    w.general = flw.generalSituation || '';
    w.forecastDesc = flw.forecastDesc || '';
    w.outlook = flw.outlook || '';
  }
  if (fnd && Array.isArray(fnd.weatherForecast)) {
    w.forecast9 = fnd.weatherForecast.map(d => ({
      date: d.forecastDate, week: d.week, weather: d.forecastWeather,
      max: d.forecastMaxtemp && d.forecastMaxtemp.value,
      min: d.forecastMintemp && d.forecastMintemp.value,
      psr: d.PSR || ''
    }));
  }
  return w;
}


/* ---------- v3.29 nearby weather (pure) ----------
   米: weather should auto-detect the weather near me. Coordinates
   are used only on this device to pick the nearest HKO station
   (temperature) and district (past-hour rainfall) from data
   already fetched; they are never sent to HKO, never stored.
   Station/district coordinates are approximate centres. */
const HKO_STATION_COORDS = {
  '京士柏': [22.311, 114.172, '京士柏', "King's Park"],
  '香港天文台': [22.302, 114.174, '香港天文台', 'HK Observatory'],
  '黃竹坑': [22.247, 114.168, '黄竹坑', 'Wong Chuk Hang'],
  '打鼓嶺': [22.528, 114.157, '打鼓岭', 'Ta Kwu Ling'],
  '流浮山': [22.469, 113.984, '流浮山', 'Lau Fau Shan'],
  '大埔': [22.450, 114.164, '大埔', 'Tai Po'],
  '沙田': [22.402, 114.210, '沙田', 'Sha Tin'],
  '屯門': [22.391, 113.977, '屯门', 'Tuen Mun'],
  '將軍澳': [22.316, 114.264, '将军澳', 'Tseung Kwan O'],
  '西貢': [22.376, 114.274, '西贡', 'Sai Kung'],
  '長洲': [22.201, 114.027, '长洲', 'Cheung Chau'],
  '赤鱲角': [22.309, 113.918, '赤鱲角', 'Chek Lap Kok'],
  '青衣': [22.345, 114.102, '青衣', 'Tsing Yi'],
  '石崗': [22.436, 114.078, '石岗', 'Shek Kong'],
  '荃灣可觀': [22.383, 114.111, '荃湾可观', 'Tsuen Wan Ho Koon'],
  '荃灣城門谷': [22.375, 114.126, '荃湾城门谷', 'Tsuen Wan Shing Mun Valley'],
  '香港公園': [22.278, 114.162, '香港公园', 'Hong Kong Park'],
  '筲箕灣': [22.279, 114.224, '筲箕湾', 'Shau Kei Wan'],
  '九龍城': [22.328, 114.187, '九龙城', 'Kowloon City'],
  '跑馬地': [22.270, 114.184, '跑马地', 'Happy Valley'],
  '黃大仙': [22.342, 114.194, '黄大仙', 'Wong Tai Sin'],
  '赤柱': [22.214, 114.214, '赤柱', 'Stanley'],
  '觀塘': [22.313, 114.224, '观塘', 'Kwun Tong'],
  '深水埗': [22.331, 114.159, '深水埗', 'Sham Shui Po'],
  '啟德跑道公園': [22.304, 114.216, '启德跑道公园', 'Kai Tak Runway Park'],
  '元朗公園': [22.441, 114.018, '元朗公园', 'Yuen Long Park'],
  '大美督': [22.475, 114.235, '大美督', 'Tai Mei Tuk']
};
const HKO_DISTRICT_COORDS = {
  '中西區': [22.286, 114.150, '中西区', 'Central and Western'],
  '東區': [22.285, 114.225, '东区', 'Eastern'],
  '葵青': [22.357, 114.117, '葵青', 'Kwai Tsing'],
  '離島區': [22.280, 113.950, '离岛区', 'Islands'],
  '北區': [22.495, 114.138, '北区', 'North'],
  '西貢': [22.345, 114.272, '西贡', 'Sai Kung'],
  '沙田': [22.387, 114.195, '沙田', 'Sha Tin'],
  '南區': [22.247, 114.158, '南区', 'Southern'],
  '大埔': [22.450, 114.168, '大埔', 'Tai Po'],
  '荃灣': [22.371, 114.113, '荃湾', 'Tsuen Wan'],
  '屯門': [22.391, 113.977, '屯门', 'Tuen Mun'],
  '灣仔': [22.277, 114.173, '湾仔', 'Wan Chai'],
  '元朗': [22.445, 114.022, '元朗', 'Yuen Long'],
  '油尖旺': [22.313, 114.171, '油尖旺', 'Yau Tsim Mong'],
  '深水埗': [22.330, 114.162, '深水埗', 'Sham Shui Po'],
  '九龍城': [22.328, 114.191, '九龙城', 'Kowloon City'],
  '黃大仙': [22.342, 114.194, '黄大仙', 'Wong Tai Sin'],
  '觀塘': [22.313, 114.226, '观塘', 'Kwun Tong']
};
function nearestWeather(lat, lng, weather) {
  if (lat == null || lng == null || !weather) return null;
  if (!isFinite(lat) || !isFinite(lng)) return null;
  let station = null, district = null;
  (weather.stations || []).forEach(st => {
    const c = HKO_STATION_COORDS[st.place];
    if (!c) return;
    const d = haversine(lat, lng, c[0], c[1]) / 1000;
    if (!station || d < station.distKm)
      station = { place: st.place, value: st.value, distKm: d };
  });
  (weather.districts || []).forEach(di => {
    const c = HKO_DISTRICT_COORDS[di.place];
    if (!c) return;
    const d = haversine(lat, lng, c[0], c[1]) / 1000;
    if (!district || d < district.distKm)
      district = { place: di.place, max: di.max, distKm: d };
  });
  if (!station && !district) return null;
  return { station, district };
}
function localRainActive(weather, local) {
  if (!weather) return false;
  const warn = (weather.warnings || []).some(w =>
    /雨|WRAIN|雷暴/.test((w.name || '') + (w.code || '')));
  if (warn) return true;
  if (local && local.district && local.district.max != null)
    return local.district.max >= 0.5;
  return weather.rainMax != null && weather.rainMax >= 0.5;
}

/* ---------- Live road traffic (TD open data, pure) ----------
   Sources (all Transport Department, fetched live on device):
   - Segment speeds: resource.data.one.gov.hk/td/traffic-detectors/
     irnAvgSpeed-all.xml (processed, ~2 min) matched to bundled segment
     geometry (traffic-segments.js, Road Network v2 CENTERLINE).
   - Journey Time Indicators: resource.data.one.gov.hk/td/jss/
     Journeytimev2.xml (~2 min) — sign-to-tunnel journey times.
   - Special Traffic News: www.td.gov.hk/tc/special_news/trafficnews.xml
     (real-time incidents/closures).
   Matching is approximate: the bus path is approximated by straight lines
   between stop coordinates, and speed segments near that corridor with a
   compatible direction are aggregated. Weak matches report no data. */
const TRAFFIC_URLS = {
  speeds: 'https://resource.data.one.gov.hk/td/traffic-detectors/irnAvgSpeed-all.xml',
  jti: 'https://resource.data.one.gov.hk/td/jss/Journeytimev2.xml',
  news: 'https://www.td.gov.hk/tc/special_news/trafficnews.xml'
};
let trafficSegs = [];        // {id, street, pts, len, bearing, midLat, midLng}
let trafficGrid = new Map(); // "gx,gy" (0.01 deg cells) -> [segIdx]
function segBearing(a, b) {
  const y = Math.sin((b[1] - a[1]) * Math.PI / 180) *
    Math.cos(b[0] * Math.PI / 180);
  const x = Math.cos(a[0] * Math.PI / 180) * Math.sin(b[0] * Math.PI / 180) -
    Math.sin(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) *
    Math.cos((b[1] - a[1]) * Math.PI / 180);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}
function initTrafficSegments(data) {
  trafficSegs = [];
  trafficGrid = new Map();
  if (!data || !Array.isArray(data.segments)) return;
  data.segments.forEach(([id, street, pts]) => {
    if (!pts || pts.length < 2) return;
    let len = 0;
    for (let i = 1; i < pts.length; i++)
      len += haversine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
    const seg = {
      id, street: street || '', pts, len,
      bearing: segBearing(pts[0], pts[pts.length - 1]),
      midLat: pts.reduce((s, p) => s + p[0], 0) / pts.length,
      midLng: pts.reduce((s, p) => s + p[1], 0) / pts.length
    };
    const idx = trafficSegs.length;
    trafficSegs.push(seg);
    const cells = new Set(pts.map(p =>
      Math.floor(p[0] / 0.01) + ',' + Math.floor(p[1] / 0.01)));
    cells.forEach(k => {
      if (!trafficGrid.has(k)) trafficGrid.set(k, []);
      trafficGrid.get(k).push(idx);
    });
  });
}
const xmlText = s => String(s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();
const xmlTag = (s, tag) => {
  const m = s.match(new RegExp('<' + tag + '>([\\s\\S]*?)</' + tag + '>'));
  return m ? xmlText(m[1]) : '';
};
function parseSegmentSpeeds(xml) {
  const out = { speeds: new Map(), at: '' };
  if (!xml) return out;
  const date = xmlTag(xml, 'date'), time = xmlTag(xml, 'time');
  out.at = time ? time.slice(0, 5) : '';
  out.date = date;
  const re = /<segment><segment_id>(\d+)<\/segment_id><speed>([\d.]+)<\/speed><valid>([YN])<\/valid><\/segment>/g;
  let m;
  while ((m = re.exec(xml))) {
    if (m[3] === 'Y') out.speeds.set(Number(m[1]), Number(m[2]));
  }
  return out;
}
function parseJourneyTimes(xml) {
  const rows = [];
  if (!xml) return rows;
  const re = /<jtis_journey_time>([\s\S]*?)<\/jtis_journey_time>/g;
  let m;
  while ((m = re.exec(xml))) {
    const s = m[1];
    if (xmlTag(s, 'JOURNEY_TYPE') !== '1') continue;
    const mins = Number(xmlTag(s, 'JOURNEY_DATA'));
    if (!isFinite(mins)) continue;
    rows.push({
      loc: xmlTag(s, 'LOCATION_ID'), dest: xmlTag(s, 'DESTINATION_ID'),
      mins, colour: Number(xmlTag(s, 'COLOUR_ID')) || 3,
      at: (xmlTag(s, 'CAPTURE_DATE').split('T')[1] || '').slice(0, 5)
    });
  }
  return rows;
}
function parseTrafficNews(xml) {
  const rows = [];
  if (!xml) return rows;
  const re = /<message>([\s\S]*?)<\/message>/g;
  let m;
  while ((m = re.exec(xml))) {
    const s = m[1];
    const lat = parseFloat(xmlTag(s, 'LATITUDE'));
    const lng = parseFloat(xmlTag(s, 'LONGITUDE'));
    rows.push({
      heading: xmlTag(s, 'INCIDENT_HEADING_CN'),
      detail: xmlTag(s, 'INCIDENT_DETAIL_CN'),
      location: xmlTag(s, 'LOCATION_CN'),
      district: xmlTag(s, 'DISTRICT_CN'),
      direction: xmlTag(s, 'DIRECTION_CN'),
      content: xmlTag(s, 'CONTENT_CN'),
      status: xmlTag(s, 'INCIDENT_STATUS_CN'),
      at: (xmlTag(s, 'ANNOUNCEMENT_DATE').split('T')[1] || '').slice(0, 5),
      lat: isFinite(lat) ? lat : null, lng: isFinite(lng) ? lng : null
    });
  }
  return rows;
}
/* Distance (m) from point p to polyline pts, plus bearing of closest edge. */
function distToPolyline(p, pts) {
  const kx = 111320 * Math.cos(p[0] * Math.PI / 180), ky = 110540;
  let best = Infinity, bestBearing = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const ax = (a[1] - p[1]) * kx, ay = (a[0] - p[0]) * ky;
    const bx = (b[1] - p[1]) * kx, by = (b[0] - p[0]) * ky;
    const dx = bx - ax, dy = by - ay;
    const L2 = dx * dx + dy * dy;
    let t = L2 ? -(ax * dx + ay * dy) / L2 : 0;
    t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) { best = d; bestBearing = segBearing(a, b); }
  }
  return { dist: best, bearing: bestBearing };
}
const angleDiff = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};
function legCorridor(leg) {
  const stops = routeStops(leg.route);
  const pts = [];
  for (let pos = leg.boardPos; pos <= leg.alightPos; pos++) {
    const s = stops[pos];
    if (stopLat(s) != null) pts.push([stopLat(s), stopLng(s)]);
  }
  return pts;
}
function matchLegSegments(leg, speeds) {
  const corridor = legCorridor(leg);
  if (corridor.length < 2 || !trafficSegs.length) return [];
  let corridorLen = 0;
  for (let i = 1; i < corridor.length; i++)
    corridorLen += haversine(corridor[i - 1][0], corridor[i - 1][1],
      corridor[i][0], corridor[i][1]);
  const cand = new Set();
  corridor.forEach(p => {
    const gx = Math.floor(p[0] / 0.01), gy = Math.floor(p[1] / 0.01);
    for (let x = gx - 1; x <= gx + 1; x++)
      for (let y = gy - 1; y <= gy + 1; y++) {
        const cell = trafficGrid.get(x + ',' + y);
        if (cell) cell.forEach(i => cand.add(i));
      }
  });
  const matched = [];
  cand.forEach(i => {
    const seg = trafficSegs[i];
    const speed = speeds.get(seg.id);
    if (speed == null) return;
    // Sample segment vertices + edge midpoints against the corridor.
    let best = Infinity, corrBearing = 0;
    const samples = [];
    seg.pts.forEach((p, j) => {
      samples.push(p);
      if (j > 0) samples.push([(p[0] + seg.pts[j - 1][0]) / 2,
        (p[1] + seg.pts[j - 1][1]) / 2]);
    });
    samples.forEach(p => {
      const r = distToPolyline(p, corridor);
      if (r.dist < best) { best = r.dist; corrBearing = r.bearing; }
    });
    if (best > 120) return;
    if (seg.len >= 40 && angleDiff(seg.bearing, corrBearing) > 50) return;
    matched.push({ seg, speed, dist: best });
  });
  // Drop near-duplicate parallel pieces (same street, midpoints close),
  // keeping the one closest to the corridor.
  matched.sort((a, b) => a.dist - b.dist);
  const kept = [];
  matched.forEach(m => {
    const dup = kept.some(k => k.seg.street === m.seg.street &&
      haversine(k.seg.midLat, k.seg.midLng, m.seg.midLat, m.seg.midLng) < 40);
    if (!dup) kept.push(m);
  });
  kept.corridorLen = corridorLen;
  kept.corridor = corridor;
  return kept;
}
function classifyTraffic(avgSpeed, slowShare) {
  if (avgSpeed == null) return 'nodata';
  if (avgSpeed < 22 || slowShare >= 0.4) return 'congested';
  if (avgSpeed < 35 || slowShare >= 0.2) return 'slow';
  return 'smooth';
}
const TUNNEL_JTI = [
  { name: '海底隧道', aka: ['紅隧'], dest: 'CH', harbour: true },
  { name: '東區海底隧道', aka: ['東隧'], dest: 'EH', harbour: true },
  { name: '西區海底隧道', aka: ['西隧'], dest: 'WH', harbour: true },
  { name: '香港仔隧道', aka: [], dest: 'ABT', side: 'H' },
  { name: '將軍澳隧道', aka: [], dest: 'TKOT', side: 'N' },
  { name: '獅子山隧道', aka: [], dest: 'LRT', side: 'SJ' },
  { name: '城門隧道', aka: [], dest: 'SMT', side: 'SJ' }
];
function matchIncidents(keywords, incidents) {
  const keys = [...new Set(keywords.filter(k => k && k.length >= 3))];
  return (incidents || []).filter(inc => {
    const text = inc.location + ' ' + inc.district + ' ' + inc.content;
    if (/現已取消|已經取消|措施.*取消/.test(inc.content) &&
        !/封閉|封路|意外|擠塞|改道|暫停/.test(inc.content)) return false;
    return keys.some(k => text.includes(k));
  });
}
function summariseLegTraffic(leg, traffic) {
  const mode = routeMode(leg.route);
  if (mode === 3) return { status: 'mtr', legs: [] };
  const matched = matchLegSegments(leg, traffic.speeds);
  const corridorLen = matched.corridorLen || 0;
  const matchedLen = matched.reduce((s, m) => s + m.seg.len, 0);
  // Coverage = share of corridor sample points (every ~100 m) that have a
  // matched segment within 150 m. (Matched segment length can exceed the
  // corridor length where roads overlap, so it is not used directly.)
  let coverage = 0;
  if (matched.length && matched.corridor) {
    let samples = 0, covered = 0;
    const pts = matched.corridor;
    for (let i = 1; i < pts.length; i++) {
      const segLen = haversine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
      const steps = Math.max(1, Math.round(segLen / 100));
      for (let k = 0; k < steps; k++) {
        const p = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k / steps,
                   pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k / steps];
        samples++;
        if (matched.some(m => distToPolyline(p, m.seg.pts).dist <= 150))
          covered++;
      }
    }
    coverage = samples ? covered / samples : 0;
  }
  const stops = routeStops(leg.route);
  const stopNames = [];
  for (let pos = leg.boardPos; pos <= leg.alightPos; pos++)
    stopNames.push(stopName(stops[pos]));
  const streets = [...new Set(matched.map(m => m.seg.street).filter(Boolean))];
  const incidents = matchIncidents(
    [...streets, ...stopNames], traffic.incidents);
  // Tunnel journey-time indicators for tunnels on this leg.
  const haystack = streets.join(' ') + ' ' + stopNames.join(' ');
  const tunnels = [];
  TUNNEL_JTI.forEach(t => {
    if (!haystack.includes(t.name) &&
        !t.aka.some(a => haystack.includes(a))) return;
    let prefixes;
    if (t.harbour) {
      const boardLat = stopLat(leg.boardStop);
      prefixes = boardLat != null && boardLat < 22.29 ? ['H'] : ['K', 'N'];
    } else prefixes = [t.side];
    const rows = (traffic.jti || []).filter(r => r.dest === t.dest &&
      prefixes.some(p => r.loc.startsWith(p)));
    if (!rows.length) return;
    tunnels.push({
      name: t.name,
      min: Math.min(...rows.map(r => r.mins)),
      max: Math.max(...rows.map(r => r.mins)),
      colour: Math.min(...rows.map(r => r.colour))
    });
  });
  const segments = matched.map(m => ({
    pts: m.seg.pts, speed: m.speed, street: m.seg.street
  }));
  if (matchedLen < 300 || coverage < 0.08) {
    return { status: 'nodata', matched: matched.length, coverage,
             incidents, tunnels, streets, segments };
  }
  const avgSpeed = matched.reduce((s, m) => s + m.speed * m.seg.len, 0) /
    matchedLen;
  const slowShare = matched.filter(m => m.speed < 25)
    .reduce((s, m) => s + m.seg.len, 0) / matchedLen;
  const byStreet = new Map();
  matched.forEach(m => {
    const name = m.seg.street || '主要幹道';
    const cur = byStreet.get(name) || { name, len: 0, wSpeed: 0 };
    cur.len += m.seg.len; cur.wSpeed += m.speed * m.seg.len;
    byStreet.set(name, cur);
  });
  const slowest = [...byStreet.values()]
    .map(s => ({ name: s.name, len: s.len, speed: s.wSpeed / s.len }))
    .filter(s => s.len >= 80)
    .sort((a, b) => a.speed - b.speed).slice(0, 3);
  return {
    status: classifyTraffic(avgSpeed, slowShare),
    avgSpeed, slowShare, coverage, matched: matched.length,
    slowest, incidents, tunnels, streets, segments
  };
}
const TRAFFIC_RANK = { congested: 3, slow: 2, smooth: 1, nodata: 0, mtr: 0 };
function summariseOptionTraffic(option, traffic) {
  const legs = option.legs.map(leg => summariseLegTraffic(leg, traffic));
  const road = legs.filter(l => l.status !== 'mtr');
  let status = 'mtr';
  if (road.length) {
    status = road.reduce((worst, l) =>
      TRAFFIC_RANK[l.status] > TRAFFIC_RANK[worst] ? l.status : worst,
      'nodata');
    if (status === 'nodata' && road.some(l => l.status !== 'nodata'))
      status = road.find(l => l.status !== 'nodata').status;
  }
  const incidents = [];
  const seen = new Set();
  legs.forEach(l => (l.incidents || []).forEach(inc => {
    const key = inc.heading + '|' + inc.location + '|' + inc.at;
    if (!seen.has(key)) { seen.add(key); incidents.push(inc); }
  }));
  return { status, legs, incidents };
}


/* ================= v2.0 pure logic =================
   Fares, disruption, sorting/personalisation, reminders, data-update
   validation. FARE_DATA / ACCESS_DATA are bundled snapshots (fares.js /
   access.js) that the in-app data update can replace; every fare shown
   comes from those datasets — unknown fares stay unknown, never guessed. */
let FARE_DATA = null;    // see tools/build_fares.py for schema
let ACCESS_DATA = null;  // MTR station step-free/lift data (access.js)
function initFares(f) { FARE_DATA = f || null; }
function initAccess(a) { ACCESS_DATA = a || null; }

/* Fare types: adult Octopus default; child; $2 concession (elderly /
   eligible persons with disabilities — pay min($2, fare) on eligible
   services; see README for scheme rules + exclusions). */
const FARE_TYPES = [
  { key: 'adult', name: '成人八達通' },
  { key: 'child', name: '小童八達通' },
  { key: 'concession', name: '長者／合資格人士 $2 優惠' }
];
const fareText = v => v == null ? '車費資料暫缺'
  : '$' + (Math.round(v * 10) / 10).toFixed(1);

/* Sectional fare for one leg from bundled fare snapshot.
   Returns {fare, fullFare, source} or null when unknown.
   FARE_DATA schema (compact arrays, indices align with DATA.routes):
     routes: [fareSpec|null] per route-direction, where fareSpec =
       [adultFromEachStop...] sectional fare boarding at pos -> terminus
       (bus/GMB: fare depends on boarding stop; alighting earlier does
       not reduce franchised-bus fare), or
       {flat: x} handled as [x] with flag in FARE_DATA.flat set, or
     mtr: {stationCode: {stationCode: [adult, child, concession?]}}
     bbi: transfer-discount rules (see applyTransferDiscounts)
   Child fare: dataset value when present, else half adult rounded to
   nearest $0.1 (standard franchised-bus/MTR child rule, labelled). */
function legFare(leg, fareType) {
  if (!FARE_DATA) return null;
  const mode = routeMode(leg.route);
  let adult = null, child = null, concessionFare = null, source = '';
  if (mode === 3) {
    const from = stopId(leg.boardStop), to = stopId(leg.alightStop);
    const matrix = (routeCode(leg.route) === '機場快綫' && FARE_DATA.ael)
      ? FARE_DATA.ael : FARE_DATA.mtr;
    const row = matrix && matrix[from];
    const cell = row && row[to];
    if (!cell) return null;
    adult = cell[0]; child = cell[1] != null ? cell[1] : null;
    concessionFare = cell[2] != null ? cell[2] : null;
    source = '港鐵車費表';
  } else {
    const spec = FARE_DATA.routes && FARE_DATA.routes[leg.route];
    if (!spec) return null;
    // spec[boardPos]: number (same fare wherever you alight), or
    // [[maxAlightPos, fare], ...] sectional breakpoints, or null.
    const entry = spec[Math.min(leg.boardPos, spec.length - 1)];
    if (entry == null) return null;
    if (Array.isArray(entry)) {
      const seg = entry.find(([maxOff]) => leg.alightPos <= maxOff) ||
        entry[entry.length - 1];
      adult = seg ? seg[1] : null;
    } else {
      adult = entry;
    }
    if (adult == null) return null;
    const cspec = FARE_DATA.childRoutes && FARE_DATA.childRoutes[leg.route];
    if (cspec) {
      const ce = cspec[Math.min(leg.boardPos, cspec.length - 1)];
      if (typeof ce === 'number') child = ce;
      else if (Array.isArray(ce)) {
        const seg = ce.find(([maxOff]) => leg.alightPos <= maxOff) ||
          ce[ce.length - 1];
        child = seg ? seg[1] : null;
      }
    }
    source = ['九巴／龍運車費表', '城巴車費表', '綠色小巴車費表', '', '嶼巴車費表'][mode];
  }
  if (adult == null || !(adult > 0)) return null;
  let fare, estimated = false;
  if (fareType === 'child') {
    if (child != null) fare = child;
    else { fare = Math.ceil(adult * 5) / 10; estimated = true; }
  } else if (fareType === 'concession') {
    // $2 優惠（2026-04 起「兩蚊兩折」）：車費 $10 或以下付 $2
    // （車費低過 $2 付原價），$10 以上付原價兩折。
    // MTR dataset carries the exact concession fare (cell[2]); use it.
    // Airport Express / first-class etc. exclusions flagged in data.
    const excluded = mode === 3
      ? (FARE_DATA.noConcessionLines || []).includes(routeCode(leg.route))
      : (FARE_DATA.noConcession || []).includes(leg.route) ||
        ((mode === 0 || mode === 1) &&
          /^(NA|A|R|P|H)\d/.test(routeCode(leg.route) || ''));
    if (excluded) {
      fare = adult;
      source += '（不適用 $2 優惠）';
    } else if (concessionFare != null) {
      fare = concessionFare;
    } else {
      fare = adult <= 10 ? Math.min(2, adult)
        : Math.round(adult * 2) / 10;
    }
  } else {
    fare = adult;
  }
  return { fare, adultFare: adult, source, estimated };
}

/* Transfer discounts from FARE_DATA.bbi rules:
   [{fromMode, fromCode|'*', toMode, toCode|'*', discount, note}]
   Applied only when a rule matches both legs; discount capped at the
   second leg's fare. Returns {discount, note} or null. */
function transferDiscount(legA, legB, fareB, fareType) {
  if (!FARE_DATA || !Array.isArray(FARE_DATA.bbi) || fareB == null)
    return null;
  if (fareType === 'concession') return null; // $2 already applied
  const mA = routeMode(legA.route), mB = routeMode(legB.route);
  const cA = routeCode(legA.route), cB = routeCode(legB.route);
  let best = null;
  for (const rule of FARE_DATA.bbi) {
    if (rule.fromMode !== mA || rule.toMode !== mB) continue;
    if (rule.fromCode !== '*' && rule.fromCode !== cA) continue;
    if (rule.toCode !== '*' && rule.toCode !== cB) continue;
    const d = Math.min(rule.discount, fareB);
    if (d > 0 && (!best || d > best.discount))
      best = { discount: d, note: rule.note || '轉乘優惠' };
  }
  return best;
}

/* MTR interchange inside the paid area is ONE journey fare from the
   first boarding station to the final alighting station — never the
   sum of per-line fares (米 2026-12-23: 長沙灣→北角 via 金鐘 is
   $15.8, not $13.2+$7.4=$20.6). Same-station interchange plus the
   designated Central/Hong Kong and Tsim Sha Tsui/East Tsim Sha Tsui
   interchanges count as through journeys. Walking out to a different
   station is a new fare, and Airport Express stays separate (its
   fares are not in the through matrix). */
const MTR_THROUGH_PAIRS = new Set(
  ['CEN|HOK', 'HOK|CEN', 'TST|ETS', 'ETS|TST']);
function mtrThroughTransfer(legA, legB) {
  return routeMode(legA.route) === 3 && routeMode(legB.route) === 3 &&
    routeCode(legA.route) !== '機場快綫' &&
    routeCode(legB.route) !== '機場快綫' &&
    (legA.alightStop === legB.boardStop ||
     MTR_THROUGH_PAIRS.has(stopId(legA.alightStop) + '|' +
       stopId(legB.boardStop)));
}
/* Whole-option fare: {legs:[fareObj|null] aligned with option.legs
   for step display, components:[fareObj|null] actually charged,
   discount, total|null, known:boolean}. Consecutive through-MTR
   legs form one component priced origin→destination; later legs in
   the group carry includedInMtrThrough instead of a second fare.
   total is null if any component fare unknown. */
function optionFare(option, fareType) {
  const legs = new Array(option.legs.length).fill(null);
  const components = [];
  for (let i = 0; i < option.legs.length;) {
    let j = i;
    while (j + 1 < option.legs.length &&
           mtrThroughTransfer(option.legs[j], option.legs[j + 1])) j++;
    let grouped = null;
    if (j > i) {
      const first = option.legs[i], last = option.legs[j];
      grouped = legFare({ route: first.route,
        boardStop: first.boardStop, boardPos: first.boardPos,
        alightStop: last.alightStop, alightPos: last.alightPos },
        fareType);
    }
    if (grouped) {
      const comp = Object.assign({}, grouped,
        { mtrThrough: true, legCount: j - i + 1,
          _firstLeg: option.legs[i], _lastLeg: option.legs[j] });
      components.push(comp);
      legs[i] = comp;
      for (let k = i + 1; k <= j; k++)
        legs[k] = { fare: null, includedInMtrThrough: true,
          source: grouped.source, estimated: false };
      i = j + 1;
    } else {
      // Single leg, or through fare unknown in the matrix: price
      // this leg on its own rather than guessing a through fare.
      const f = legFare(option.legs[i], fareType);
      legs[i] = f;
      components.push(f && Object.assign({}, f,
        { _firstLeg: option.legs[i], _lastLeg: option.legs[i] }));
      i++;
    }
  }
  let discount = null;
  for (let c = 1; c < components.length; c++) {
    if (!components[c - 1] || !components[c]) continue;
    const d = transferDiscount(components[c - 1]._lastLeg,
      components[c]._firstLeg, components[c].fare, fareType);
    if (!d) continue;
    if (!discount) discount = { discount: 0, notes: [] };
    discount.discount += d.discount;
    if (!discount.notes.includes(d.note)) discount.notes.push(d.note);
  }
  if (discount) discount.note = discount.notes.join('＋');
  const known = components.every(l => l != null);
  const total = known
    ? components.reduce((s, l) => s + l.fare, 0) -
      (discount ? discount.discount : 0)
    : null;
  return { legs, components, discount, total, known };
}

/* ---------- personalised sorting ---------- */
const SORT_MODES = [
  { key: 'fast', name: '最快' },
  { key: 'cheap', name: '最平' },
  { key: 'walk', name: '最少步行' },
  { key: 'transfer', name: '最少轉車' },
  { key: 'access', name: '無障礙優先' }
];
const optionWalkM = o => o.walk1 + o.transferWalk + o.walk2;
/* Step-free score: +2 per MTR leg whose boarding+alighting stations are
   confirmed step-free in ACCESS_DATA, -2 if confirmed not step-free,
   0 when unknown (bus/GMB stops: no reliable data — labelled unknown).
   Returns {score, label}. */
function stepFreeInfo(option) {
  if (option._walkOnly)
    return { score: 0, label: '♿ 步行路段無障礙資料不詳（路面情況以現場為準）',
             known: 0, unknownLegs: 0 };
  let score = 0, known = 0, bad = 0, unknownLegs = 0;
  for (const leg of option.legs) {
    if (routeMode(leg.route) !== 3 || !ACCESS_DATA || !ACCESS_DATA.stations) {
      unknownLegs++;
      continue;
    }
    const a = ACCESS_DATA.stations[stopId(leg.boardStop)];
    const b = ACCESS_DATA.stations[stopId(leg.alightStop)];
    if (a == null || b == null) { unknownLegs++; continue; }
    known++;
    if (a && b) score += 2;
    else { score -= 2; bad++; }
  }
  let label;
  if (bad) label = '♿ 有港鐵站未確認無障礙通道';
  else if (known && !unknownLegs) label = '♿ 港鐵站有無障礙出入口';
  else if (known) label = '♿ 港鐵站有無障礙出入口；巴士低地台，車站路面無障礙資料不詳';
  else label = option.legs.some(l => routeMode(l.route) === 0 ||
    routeMode(l.route) === 1)
    ? '♿ 巴士低地台可供輪椅上落；車站路面無障礙資料不詳'
    : '♿ 無障礙資料不詳';
  return { score, label, known, unknownLegs };
}
/* v2.86 wheelchair badge (user feedback: mark accessible buses/
   routes clearly for wheelchair users). Data actually available:
   - KMB/LWB (mode 0) and Citybus (mode 1) fleets are low-floor
     wheelchair-accessible (government yearbook: whole fleets);
     badge is operator/fleet level, actual vehicle/space varies.
   - MTR (mode 3): badge only when boarding (and alighting, when
     given) stations are confirmed step-free in ACCESS_DATA
     (MTR facilities snapshot, not live lift status).
   - Green minibus (mode 2): no reliable accessible data -> no
     badge, never guessed. Unknown = no badge. */
function wheelchairInfo(routeIdx, boardStop, alightStop) {
  const mode = routeMode(routeIdx);
  if (mode === 0 || mode === 1) return { badge: true, kind: 'bus' };
  if (mode === 3 && boardStop != null && ACCESS_DATA &&
      ACCESS_DATA.stations) {
    const a = ACCESS_DATA.stations[stopId(boardStop)];
    const b = alightStop == null ? true
      : ACCESS_DATA.stations[stopId(alightStop)];
    if (a === true && b === true) return { badge: true, kind: 'mtr' };
  }
  return { badge: false, kind: null };
}
const WHEELCHAIR_LEGEND = '♿ 輪椅標誌：九巴／龍運、城巴路線牌旁有 ♿，代表營辦商車隊屬低地台巴士，可供輪椅上落（實際車輛同輪椅位以到站車輛為準）；港鐵有 ♿ 代表上落車站按港鐵設施資料有無障礙出入口（唔係升降機即時狀態）。綠色小巴同嶼巴冇可靠無障礙資料，所以唔標；冇標唔等於一定上唔到，路面同車站環境請以現場為準。';

/* v3.17 無障礙模式 (item 10): per-option accessibility score for
   the opt-in mode. Evidence only, same honesty rules as the ♿
   badges: low-floor bus fleet +2, MTR leg with both stations
   confirmed step-free +3, MTR leg with a station confirmed NOT
   step-free -4, green minibus (no reliable data) -3 so it is
   deprioritised but never hidden or labelled inaccessible.
   Unknown stays unknown in the label. */
function optionAccessInfo(option) {
  if (!option || option._walkOnly || !option.legs ||
      !option.legs.length)
    return { score: 0, unknownLegs: 1, hasGmb: false,
      hasBadMtr: false, stepFree: false,
      label: '♿ 無障礙資料不詳', shortLabel: '♿ 無障礙不詳' };
  let score = 0, unknownLegs = 0, knownGood = 0;
  let hasGmb = false, hasBadMtr = false;
  for (const leg of option.legs) {
    const mode = routeMode(leg.route);
    if (mode === 0 || mode === 1) { score += 2; knownGood++; continue; }
    if (mode === 2) { score -= 3; hasGmb = true; unknownLegs++; continue; }
    if (mode === 4) { unknownLegs++; continue; } // NLB: no fleet data bundled
    const a = ACCESS_DATA && ACCESS_DATA.stations
      ? ACCESS_DATA.stations[stopId(leg.boardStop)] : null;
    const b = ACCESS_DATA && ACCESS_DATA.stations
      ? ACCESS_DATA.stations[stopId(leg.alightStop)] : null;
    if (a === true && b === true) { score += 3; knownGood++; }
    else if (a === false || b === false) { score -= 4; hasBadMtr = true; }
    else unknownLegs++;
  }
  const stepFree = knownGood > 0 && !hasBadMtr && !hasGmb;
  let label, shortLabel;
  if (hasBadMtr) {
    label = '♿ 有港鐵站未確認無障礙通道，無障礙模式排後咗';
    shortLabel = '♿ 有站未確認無障礙';
  } else if (hasGmb) {
    label = '♿ 綠色小巴無障礙資料不詳，無障礙模式排後咗（唔代表上唔到）';
    shortLabel = '♿ 小巴無障礙不詳';
  } else if (stepFree && !unknownLegs) {
    label = '♿ 無障礙出入口／低地台巴士';
    shortLabel = '♿ 無障礙／低地台';
  } else if (knownGood) {
    label = '♿ 巴士低地台／港鐵無障礙出入口；車站路面無障礙資料不詳';
    shortLabel = '♿ 無障礙／低地台';
  } else {
    label = '♿ 無障礙資料不詳';
    shortLabel = '♿ 無障礙不詳';
  }
  return { score, unknownLegs, hasGmb, hasBadMtr, stepFree,
           label, shortLabel };
}
/* Stable re-rank for 無障礙模式： step-free first, green-minibus
   and non-step-free MTR options sink, nothing is hidden.
   Walk-first / absurd / not-running tiers keep their meaning. */
/* v3.26: accessibility is a preference worth a few minutes,
   never a licence to bury a much faster journey. Score used to
   dominate time outright: 宏利廣場->機場 put a 73-min all-MTR
   option (score 12) ahead of 54-min A29 combos (score 5).
   Effective time = total minus a capped bonus (max 6 min), so
   step-free options win near-ties but a 19-min-faster option
   still leads. */
function accessEffectiveMin(o) {
  const bonus = Math.max(-6, Math.min(6,
    optionAccessInfo(o).score));
  return o.total - bonus;
}
function accessibleSort(options) {
  const tier = o => [
    (o._walkOnly && o._walkFirst) ? 0 : 1,
    o._absurdWalk ? 1 : 0,
    o._serviceNow === false ? 1 : 0];
  return (options || []).map((o, i) => [o, i]).sort((x, y) => {
    const tx = tier(x[0]), ty = tier(y[0]);
    for (let k = 0; k < tx.length; k++)
      if (tx[k] !== ty[k]) return tx[k] - ty[k];
    return (accessEffectiveMin(x[0]) - accessEffectiveMin(y[0])) ||
      (x[0].total - y[0].total) || (x[1] - y[1]);
  }).map(pair => pair[0]);
}
/* Sort journey options. fareType needed for 'cheap'; disruption penalty
   (option.disruptionSeverity 0..2) always deprioritises severe options
   except it never hides them. Unknown-fare options go last in 'cheap'
   (labelled in UI), never treated as $0. */
function sortOptions(options, sortMode, fareType) {
  const arr = [...options];
  const fareOf = o => o._fare || (o._fare = optionFare(o, fareType || 'adult'));
  const sev = o => o.disruptionSeverity || 0;
  const bySev = (a, b) => (sev(a) >= 2) - (sev(b) >= 2);
  switch (sortMode) {
    case 'cheap':
      arr.sort((a, b) => bySev(a, b) ||
        (fareOf(b).known - fareOf(a).known) ||
        ((fareOf(a).total == null ? 1e9 : fareOf(a).total) -
         (fareOf(b).total == null ? 1e9 : fareOf(b).total)) ||
        (a.total - b.total));
      break;
    case 'walk':
      arr.sort((a, b) => bySev(a, b) ||
        (optionWalkM(a) - optionWalkM(b)) || (a.total - b.total));
      break;
    case 'transfer':
      arr.sort((a, b) => bySev(a, b) ||
        (a.legs.length - b.legs.length) || (a.total - b.total));
      break;
    case 'access':
      arr.sort((a, b) => bySev(a, b) ||
        (stepFreeInfo(b).score - stepFreeInfo(a).score) ||
        (optionWalkM(a) - optionWalkM(b)) || (a.total - b.total));
      break;
    default: // fast
      arr.sort((a, b) => bySev(a, b) || (a.total - b.total));
  }
  return arr;
}

/* ---------- journey mode diversity / preference (pure) ----------
   米：搜尋黃大仙，下面冇地鐵線揀。Guarantee a reasonable
   MTR-including option is visible and let the user re-rank by
   mode preference without re-searching. */
const optionHasMtr = o => o.legs.some(l => routeMode(l.route) === 3);
const optionIsDirect = o => !!o && o.legs.length === 1;
const JOURNEY_MODE_PREFS = [
  { key: 'all', name: '全部' },
  { key: 'direct', name: '➡️ 直達優先' },
  { key: 'mtr', name: '🚇 港鐵優先' },
  { key: 'road', name: '🚌 巴士／小巴優先' }
];
function applyModePref(sorted, pref) {
  /* v2.97: a short walk that clearly beats every ride stays first
     whatever mode preference is tapped. */
  const walkFirst = sorted.find(o => o._walkOnly && o._walkFirst);
  if (walkFirst && sorted[0] !== walkFirst)
    sorted = [walkFirst, ...sorted.filter(o => o !== walkFirst)];
  if (pref === 'direct')
    return [...sorted.filter(o => optionIsDirect(o) ||
              (o._walkOnly && o._walkFirst)),
            ...sorted.filter(o => !optionIsDirect(o) &&
              !(o._walkOnly && o._walkFirst))];
  if (pref !== 'mtr' && pref !== 'road') return [...sorted];
  const want = pref === 'mtr';
  /* v3.07: category group first, duration order inside the group
     (input is already criterion-sorted). No pinning a pick to the
     front out of time order — 米：時間應該由最短開始顯示. */
  return [...sorted.filter(o => optionHasMtr(o) === want ||
            (o._walkOnly && o._walkFirst)),
          ...sorted.filter(o => optionHasMtr(o) !== want &&
            !(o._walkOnly && o._walkFirst))];
}
/* v2.62: fastest direct option in a pool (by total, or arrival for
   timed options), however much slower than the transfers it is.
   Marks it so the card can carry a ⭐ 最快直達 tag. */
function fastestDirectOption(pool) {
  /* v2.78: a direct bus that is not running now (morning-peak-only
     234D in the afternoon) must not take the ⭐最快直達 slot from
     an all-day direct (40) that is. Live first, then service-now,
     then any direct (still shown labelled when nothing runs). */
  const tier = o => o._liveFirst === true ? 0
    : (o._liveFirst === false || o._serviceNow === false) ? 2 : 1;
  let best = null;
  for (const o of pool || []) {
    if (!optionIsDirect(o)) continue;
    const score = o.arrivalMs != null ? o.arrivalMs : o.total;
    const bestScore = best == null ? null
      : (best.arrivalMs != null ? best.arrivalMs : best.total);
    if (!best || tier(o) < tier(best) ||
        (tier(o) === tier(best) && score < bestScore)) best = o;
  }
  if (best) {
    (pool || []).forEach(o => { o._fastestDirect = o === best; });
    best._directPick = true;
  }
  return best;
}
/* v2.67: fastest feeder-to-MTR option (road leg first, then MTR),
   marked for a 🚌 接駁港鐵 tag and guaranteed a display slot so
   riders are not forced to walk to the station. */
const optionIsFeederMtr = o => !!o && !!o._feederMtr;
function fastestFeederOption(pool) {
  let best = null;
  for (const o of pool || []) {
    if (!optionIsFeederMtr(o)) continue;
    const score = o.arrivalMs != null ? o.arrivalMs : o.total;
    const bestScore = best == null ? null
      : (best.arrivalMs != null ? best.arrivalMs : best.total);
    if (!best || score < bestScore) best = o;
  }
  if (best) {
    (pool || []).forEach(o => { o._fastestFeeder = o === best; });
    best._feederPick = true;
  }
  return best;
}
/* v3.05: fastest pure-MTR option (walk to station, MTR only).
   米 vs Google 2026-12-25: Google's best was walk 8 min to
   長沙灣站， 荃灣綫>觀塘綫>東鐵綫 61 min — three MTR legs, which
   the planner never generated (direct + one transfer only, plus
   road-feeder three-leg). Pure MTR was missing entirely. */
const optionIsPureMtr = o => !!o && o.legs.length > 0 &&
  o.legs.every(l => routeMode(l.route) === 3);
function fastestPureMtrOption(pool) {
  let best = null;
  for (const o of pool || []) {
    if (!optionIsPureMtr(o)) continue;
    const score = o.arrivalMs != null ? o.arrivalMs : o.total;
    const bestScore = best == null ? null
      : (best.arrivalMs != null ? best.arrivalMs : best.total);
    if (!best || score < bestScore) best = o;
  }
  if (best) {
    (pool || []).forEach(o => { o._fastestPureMtr = o === best; });
    best._pureMtrPick = true;
  }
  return best;
}
/* v3.06: pure MTR buried at #12 by live-first re-ranking read as
   missing, so it keeps a guaranteed display slot. v3.07: 米
   10:37 screenshot — 57, 59, then 全程港鐵 53 min third:
   「今次有，但時間應該有最短開始顯示」. The guarantee is
   inclusion only; orderShownOptions then places it by total
   duration like every other card, so the shortest leads. */
function placePureMtrNearTop(shown, sorted, limit) {
  const pure = fastestPureMtrOption(sorted);
  if (!pure || !shown.length || shown.includes(pure)) return shown;
  const out = [...shown];
  const cap = limit || 12;
  if (out.length >= cap) out.length = cap - 1;
  out.push(pure);
  return out;
}
/* v3.07 final display order. Selection (diversity guarantees,
   live-first hiding) decides WHICH cards show; this decides the
   order they are read in: the chosen priority criterion
   ascending — total duration for 最快 — with guaranteed picks
   (direct / feeder / pure MTR / minibus) sitting at their own
   duration position, never appended or pinned out of order.
   Mode-pref filters keep their category group first, criterion
   order inside each group. Exceptions that stay demoted because
   their printed total cannot be trusted as-is: walk-first leads
   (it is the shortest anyway), absurd loop rides and
   definitively-not-running options sit below sensible running
   ones, severe disruption is demoted inside sortOptions. */
function orderShownOptions(shown, opts) {
  const o = opts || {};
  const arr = o.raining ? rainBoostSort(shown)
    : sortOptions(shown, o.sortMode || 'fast', o.fareType || 'adult');
  const prefGroup = x => {
    if (o.pref === 'direct') return optionIsDirect(x) ? 0 : 1;
    if (o.pref === 'mtr') return optionHasMtr(x) ? 0 : 1;
    if (o.pref === 'road') return optionHasMtr(x) ? 1 : 0;
    return 0;
  };
  const tier = x => [
    (x._walkOnly && x._walkFirst) ? 0 : 1,
    x._absurdWalk ? 1 : 0,
    x._serviceNow === false ? 1 : 0,
    prefGroup(x)];
  arr.sort((a, b) => {
    const ta = tier(a), tb = tier(b);
    for (let i = 0; i < ta.length; i++)
      if (ta[i] !== tb[i]) return ta[i] - tb[i];
    // v3.17 無障礙模式： step-free preference inside every tier.
    // v3.26: capped-bonus effective time, and under 最快 the
    // fastest overall still leads (米 rule: shortest first).
    if (o.accessMode && (o.sortMode || 'fast') === 'fast') {
      const d = accessEffectiveMin(a) - accessEffectiveMin(b);
      if (d) return d;
    }
    /* v3.20 深夜安全： safety-preferred first only while the
       toggle is on; fastest stays shown + labelled ⚡. */
    if (o.nightMode)
      return nightSafetyInfo(b).score - nightSafetyInfo(a).score;
    return 0; // stable: criterion order from sortOptions stands
  });
  /* v3.26: under 最快 with no mode-pref group, the fastest
     sensible running option leads whatever preference is on. */
  if ((o.sortMode || 'fast') === 'fast' && !o.pref &&
      !o.nightMode && arr.length > 1) {
    let bi = -1;
    arr.forEach((x, i) => {
      if (x._absurdWalk || x._serviceNow === false) return;
      if (bi < 0 || x.total < arr[bi].total) bi = i;
    });
    if (bi > 0 && !(arr[0]._walkOnly && arr[0]._walkFirst))
      arr.unshift(arr.splice(bi, 1)[0]);
  }
  return arr;
}
/* Display list that always contains the fastest direct option (and,
   when includeMtr, a reasonable MTR option within +20 min), swapping
   out the last non-essential cards. The fastest option overall and
   required picks are never swapped out. */
/* v2.69: EVERY distinct green-minibus feeder route gets a display
   slot (best option per route code, within +25 min of the fastest
   option overall). 米 chose 逐條都顯示 after 47M/90M/411 were
   crowded out by faster near-duplicates. Journey list (12) keeps
   up to 8 routes; Nearby inline (3) keeps the fastest 1. */
const optionIsMinibusFeeder = o => optionIsFeederMtr(o) &&
  o.legs.length && routeMode(o.legs[0].route) === 2;
function minibusFeederPicks(pool, maxPicks) {
  if (!pool || !pool.length) return [];
  const fastest = Math.min(...pool.map(o => o.total));
  const bestByCode = new Map();
  for (const o of pool) {
    if (!optionIsMinibusFeeder(o) || o.total > fastest + 25) continue;
    const code = routeCode(o.legs[0].route);
    const score = o.arrivalMs != null ? o.arrivalMs : o.total;
    const cur = bestByCode.get(code);
    const curScore = cur == null ? null
      : (cur.arrivalMs != null ? cur.arrivalMs : cur.total);
    if (!cur || score < curScore) bestByCode.set(code, o);
  }
  const picks = [...bestByCode.values()].sort((a, b) =>
    ((a.arrivalMs != null ? a.arrivalMs : a.total) -
     (b.arrivalMs != null ? b.arrivalMs : b.total)))
    .slice(0, maxPicks || 6);
  pool.forEach(o => {
    o._minibusFeederPick = picks.includes(o);
    o._fastestMinibusFeeder = picks[0] === o;
  });
  return picks;
}
function fastestMinibusFeederOption(pool) {
  return minibusFeederPicks(pool, 6)[0] || null;
}
function ensureJourneyDiversity(sorted, limit, includeMtr, opts) {
  const shown = sorted.slice(0, limit);
  if (!shown.length) return shown;
  const required = [];
  const walkFirst = sorted.find(o => o._walkOnly && o._walkFirst);
  if (walkFirst) required.push(walkFirst);
  const direct = fastestDirectOption(sorted);
  if (direct) required.push(direct);
  for (const mini of minibusFeederPicks(sorted, limit >= 12 ? 8 : limit >= 6 ? 4 : 1))
    if (!required.includes(mini)) required.push(mini);
  const feeder = fastestFeederOption(sorted);
  if (feeder && feeder.total <= Math.min(...sorted.map(o => o.total)) + 20 &&
      !required.includes(feeder) &&
      !(limit < 6 && required.some(o => o._minibusFeederPick)))
    required.push(feeder);
  const pureMtr = fastestPureMtrOption(sorted);
  if (pureMtr && !required.includes(pureMtr))
    required.push(pureMtr);
  if (includeMtr && !sorted.some(o => optionHasMtr(o) &&
      required.includes(o))) {
    const fastest = Math.min(...sorted.map(o => o.total));
    const mtr = sorted.find(o => optionHasMtr(o) &&
      o.total <= fastest + 20 && !required.includes(o));
    if (mtr) { mtr._mtrPick = true; required.push(mtr); }
  }
  if (opts && opts.nightMode) {
    const picks = markNightPicks(sorted);
    for (const req of [picks.night, picks.fastest])
      if (req && !required.includes(req)) required.push(req);
  }
  for (const req of required) {
    if (shown.includes(req)) continue;
    if (shown.length < limit) { shown.push(req); continue; }
    for (let i = shown.length - 1; i >= 1; i--) {
      if (required.includes(shown[i])) continue;
      shown[i] = req; break;
    }
  }
  return orderShownOptions(placePureMtrNearTop(shown, sorted, limit), opts);
}
function ensureDirectOption(sorted, limit) {
  return ensureJourneyDiversity(sorted, limit, false);
}
/* Live-check pool: top N plus the fastest direct, so its live state
   is known even when it ranks below the checked slice. */
function liveCheckPool(sorted, limit) {
  const pool = demoteNoServiceNow(sorted.filter(o => !o._walkOnly)).slice(0, limit);
  const direct = fastestDirectOption(sorted);
  if (direct && !pool.includes(direct)) pool.push(direct);
  const feeder = fastestFeederOption(sorted);
  if (feeder && !pool.includes(feeder)) pool.push(feeder);
  const pureMtr = fastestPureMtrOption(sorted);
  if (pureMtr && !pool.includes(pureMtr)) pool.push(pureMtr);
  for (const mini of minibusFeederPicks(sorted, 8))
    if (!pool.includes(mini)) pool.push(mini);
  return pool;
}
/* Top-`limit` display list; if none includes MTR but the pool has
   one within +20 min of the fastest, swap it in (labelled). */
function ensureMtrOption(sorted, limit) {
  const shown = sorted.slice(0, limit);
  if (!shown.length || shown.some(optionHasMtr)) return shown;
  const fastest = Math.min(...sorted.map(o => o.total));
  const mtr = sorted.find(o => optionHasMtr(o) &&
    o.total <= fastest + 20);
  if (!mtr) return shown;
  mtr._mtrPick = true;
  if (shown.length < limit) shown.push(mtr);
  else shown[shown.length - 1] = mtr;
  return shown;
}
/* v2.56 live-first ranking (pure): 米 screenshot — 49 had no live
   times, only an estimate, yet ranked #2. First leg decides: a
   transfer leg's live times now say nothing about boarding later.
   etas null = fetch failed (unknown, never punished as no-service);
   [] / no mins = operator reports no live service. */
function liveEtaState(etas) {
  if (!etas) return null;
  return etas.some(e => e && e.mins != null);
}
/* v3.14 (item 9): green-minibus live-ETA coverage badge.
   Every GMB route in the bundled data carries a government
   etagmb route_id/route_seq (1167 route-directions), i.e. it is
   in the TD GMB arrival system; sampled live checks across
   regions returned enabled:true. But an enabled route can still
   report no times (outside service hours / operator not
   supplying), and times marked 未開出 are timetable-based, not
   GPS. So the badge has honest states, learned from real ETA
   fetches this session and cached per route:
   'live' 有即時 / 'sched' 班次表時間 / 'none' 暫無即時班次資料 /
   'system' in-system, not checked yet this session. */
function gmbInEtaSystem(routeIdx) {
  return routeMode(routeIdx) === 2 &&
    /^\d+\/\d+$/.test(String(routeEtaParam(routeIdx) || ''));
}
function gmbLiveStateFromEtas(etas) {
  if (!etas) return null; // fetch failed: unknown, never 'none'
  const usable = etas.filter(e => e && e.mins != null);
  if (!usable.length) return 'none';
  return usable.some(e => !/未開出/.test(e.rmk || '')) ? 'live' : 'sched';
}
const GMB_LIVE_BADGE = {
  live: '✅ 有即時班次',
  sched: '🕐 有班次時間（按班次表）',
  none: '⚠️ 暫無即時班次資料',
  system: '🕐 即時班次資料：㩒入睇'
};
function gmbLiveBadgeText(state) {
  return GMB_LIVE_BADGE[state] || GMB_LIVE_BADGE.system;
}
/* v3.31 (Threads feedback afterworkaiapps.hk): walking to a stop,
   riders want one glance at which nearby bus/minibus leaves
   soonest, and whether they can actually catch it. Buffer =
   wait minus walk (walk estimated at 75 m/min): >=2 min spare
   is comfortable, 0-2 means hurry, negative means that bus is
   not catchable from here — show the next one instead of
   sending people running for a bus they will miss. */
function catchState(waitMin, walkMin) {
  if (waitMin == null || walkMin == null) return null;
  const buffer = waitMin - walkMin;
  if (buffer >= 2) return 'ok';
  if (buffer >= 0) return 'hurry';
  return 'miss';
}
const CATCH_LABEL = {
  ok: '✅ 夠時間',
  hurry: '🏃 要快步',
  miss: '❌ 趕唔切呢班'
};
function etaWaitMins(e, nowMs) {
  if (!e) return null;
  if (e.at != null) return etaMinsLeft(e.at, nowMs);
  return e.mins != null ? e.mins : null;
}
/* Merge nearby items + their ETAs into soonest-first rows.
   items: [{route,stop,pos,dist}]; etaMap: Map 'route:stop'->etas
   (undefined = still loading, [] = no live times). A missed
   first bus is replaced by the next one as the row's wait, with
   the missed wait kept for display. No-ETA rows sink to the
   bottom by distance; ties break by distance then route so the
   order stays stable between refreshes. */
function nearbyFastestRows(items, etaMap, nowMs) {
  const rows = (items || []).map(item => {
    const etas = etaMap && etaMap.get(item.route + ':' + item.stop);
    const usable = (etas || [])
      .map(e => ({ e, wait: etaWaitMins(e, nowMs) }))
      .filter(x => x.wait != null && x.wait >= -1)
      .sort((a, b) => a.wait - b.wait);
    const walkMin = walkMinutes(item.dist || 0);
    const first = usable[0] || null;
    const firstCatch = first ? catchState(first.wait, walkMin) : null;
    const chosen = firstCatch === 'miss' && usable[1]
      ? usable[1] : first;
    return {
      ...item, etas: etas === undefined ? null : etas,
      walkMin, waitMin: chosen ? chosen.wait : null,
      firstWaitMin: first ? first.wait : null,
      missedWaitMin: firstCatch === 'miss' ? first.wait : null,
      catch: chosen ? catchState(chosen.wait, walkMin) : null,
      bufferMin: chosen ? chosen.wait - walkMin : null,
      loading: etas === undefined
    };
  });
  // Catchable buses first by wait; a bus you cannot catch (and
  // no next one known) sinks below them, no-ETA rows last.
  const rank = r => r.waitMin == null ? 2 : r.catch === 'miss' ? 1 : 0;
  rows.sort((a, b) => {
    const wa = a.waitMin == null ? 9999 : a.waitMin;
    const wb = b.waitMin == null ? 9999 : b.waitMin;
    return rank(a) - rank(b) || wa - wb ||
      (a.dist || 0) - (b.dist || 0) || a.route - b.route;
  });
  return rows;
}
/* v3.31: green-minibus ETA suddenly vanishing. The etagmb feed
   can drop a bus that was showing minutes ago (vehicle left,
   GPS lost, operator stopped supplying) and the row used to go
   blank, leaving riders guessing. Track per route-stop: when a
   recently-seen ETA disappears (no times, or the next time
   jumps far later), keep a grey 'just disappeared, may have
   left' note with the last-seen clock for a few minutes, next
   to whatever next time exists. It expires by itself, clears
   if a similar time reappears, and never re-triggers for the
   same vanished bus. A failed fetch is unknown, not vanished:
   callers only feed successful responses in here. */
const GMB_ETA_GONE_MS = 4 * 60000;
const GMB_ETA_RECENT_MS = 3 * 60000;
function trackGmbEta(prev, nextEtas, nowMs) {
  const st = prev || { lastEtas: null, lastSeenMs: 0, gone: null,
    goneDoneFor: 0 };
  const usable = (nextEtas || [])
    .filter(e => e && etaWaitMins(e, nowMs) != null);
  let gone = st.gone || null;
  if (gone && nowMs - gone.sinceMs > GMB_ETA_GONE_MS) {
    st.goneDoneFor = gone.lastSeenMs;
    gone = null;
  }
  const prevFirst = st.lastEtas && st.lastEtas[0];
  const prevExpected = prevFirst ? etaWaitMins(prevFirst, nowMs) : null;
  const recent = st.lastSeenMs &&
    nowMs - st.lastSeenMs <= GMB_ETA_RECENT_MS;
  if (usable.length) {
    const nextWait = etaWaitMins(usable[0], nowMs);
    if (!gone && recent && prevExpected != null &&
        prevExpected <= 12 && nextWait - prevExpected >= 9 &&
        st.goneDoneFor !== st.lastSeenMs) {
      gone = { sinceMs: nowMs, lastSeenMs: st.lastSeenMs,
        eta: prevFirst };
    } else if (gone) {
      const goneExpected = etaWaitMins(gone.eta, nowMs);
      if (goneExpected != null && nextWait <= goneExpected + 4) {
        st.goneDoneFor = gone.lastSeenMs;
        gone = null; // a similar time is back: recovered
      }
    }
    st.lastEtas = usable;
    st.lastSeenMs = nowMs;
  } else if (!gone && recent && prevFirst &&
      st.goneDoneFor !== st.lastSeenMs) {
    gone = { sinceMs: nowMs, lastSeenMs: st.lastSeenMs,
      eta: prevFirst };
  }
  st.gone = gone;
  return { state: st, gone };
}
function prioritizeLiveOptions(sorted, limit, opts) {
  const live = sorted.filter(o => o._liveFirst === true);
  const unknown = sorted.filter(o => o._liveFirst !== true &&
    o._liveFirst !== false);
  const noLive = sorted.filter(o => o._liveFirst === false);
  const sufficient = Math.min(limit, limit <= 3 ? 3 : 6);
  const hideNoLive = live.length >= sufficient;
  const pool = hideNoLive ? [...live, ...unknown]
    : [...live, ...unknown, ...noLive];
  let shown = pool.slice(0, limit);
  let hiddenNoLive = hideNoLive ? noLive.length : 0;
  /* v2.62: the fastest direct option is never hidden, even when it
     is slower than every transfer or has no live times yet — it is
     shown labelled (✅/⚠️) so riders keep the no-transfer choice. */
  const direct = fastestDirectOption(sorted);
  if (direct && shown.length && !shown.includes(direct)) {
    if (shown.length < limit) shown.push(direct);
    else shown[shown.length - 1] = direct;
    if (hideNoLive && direct._liveFirst === false && hiddenNoLive > 0)
      hiddenNoLive--;
  }
  const feeder = fastestFeederOption(sorted);
  for (const mini of minibusFeederPicks(sorted, limit >= 12 ? 8 : limit >= 6 ? 4 : 1)) {
    if (!shown.length || shown.includes(mini)) continue;
    if (shown.length < limit) shown.push(mini);
    else {
      let idx = shown.length - 1;
      while (idx > 0 && (shown[idx] === direct || shown[idx]._walkFirst ||
             shown[idx]._fastestDirect ||
             shown[idx]._minibusFeederPick)) idx--;
      if (idx <= 0) break;
      shown[idx] = mini;
    }
    if (hideNoLive && mini._liveFirst === false && hiddenNoLive > 0)
      hiddenNoLive--;
  }
  if (feeder && shown.length && !shown.includes(feeder) &&
      feeder.total <= Math.min(...sorted.map(o => o.total)) + 20) {
    if (shown.length < limit) shown.push(feeder);
    else {
      let idx = shown.length - 1;
      while (idx > 0 && (shown[idx] === direct || shown[idx]._walkFirst ||
             shown[idx]._fastestDirect ||
             shown[idx]._minibusFeederPick)) idx--;
      if (idx > 0) shown[idx] = feeder;
    }
    if (hideNoLive && feeder._liveFirst === false && hiddenNoLive > 0)
      hiddenNoLive--;
  }
  const pureMtr = fastestPureMtrOption(sorted);
  if (pureMtr && shown.length) {
    const wasShown = shown.includes(pureMtr);
    shown = placePureMtrNearTop(shown, sorted, limit);
    if (!wasShown && hideNoLive && pureMtr._liveFirst === false &&
        hiddenNoLive > 0)
      hiddenNoLive--;
  }
  if (opts && opts.nightMode && shown.length) {
    const picks = markNightPicks(sorted);
    for (const req of [picks.night, picks.fastest]) {
      if (!req || shown.includes(req)) continue;
      if (shown.length < limit) { shown.push(req); continue; }
      let idx = shown.length - 1;
      while (idx > 0 && (shown[idx]._fastestDirect ||
             shown[idx]._walkFirst ||
             shown[idx]._minibusFeederPick ||
             shown[idx]._nightPick ||
             shown[idx]._fastestOverall)) idx--;
      if (idx > 0) shown[idx] = req;
    }
  }
  return { shown: orderShownOptions(shown, opts), hiddenNoLive,
           liveCount: live.length, noLiveCount: noLive.length };
}
/* Planner pool with diversity: main pool + MTR-only pool merged,
   so a pure-MTR journey （長沙灣站荃灣綫→太子轉觀塘綫→黃大仙站）
   is always in the pool when one exists, even if slower buses
   crowd the top results. */
/* v2.97 walk-only option + absurd-loop suppression.
   米 screenshot 2026-12-25 02:48: origin already <1 min walk from
   青山道438號, yet results taught N122+N241, 19 min, 489 m of
   walking, $28.1, ending near where he started. 米's rule:
   「正常如果步行3分鐘內既路程，應該唔使出車程，只出步行
   地圖就可以」. Walking speed is walkMinutes (75 m/min), so
   3 min = 225 m straight-line. Thresholds:
   - walk <= 3 min (<=225 m): ONLY the walk option, no transit.
   - walk <= 1000 m: walk option included; <=300 m pinned first.
   - transit whose total walking >= the direct walk, or whose
     alighting stop is farther from the destination than the
     origin is, is absurd: demoted below everything sensible,
     labelled, capped at 3 shown when direct walk <=500 m.
   Guarantees (direct/MTR/feeder) still apply above 3 min, but a
   guaranteed pick that is absurd sits below the walk option. */
const WALK_ONLY_NEAR_MIN = 3;
const WALK_OPTION_MAX_M = 1000;
const WALK_FIRST_M = 300;
const WALK_ABSURD_CAP_M = 500;
function walkOnlyOption(origin, dest, opts) {
  if (!origin || !dest || origin.lat == null || dest.lat == null)
    return null;
  const dist = haversine(origin.lat, origin.lng, dest.lat, dest.lng);
  if (dist > WALK_OPTION_MAX_M) return null;
  const total = Math.max(0.5, walkMinutes(dist));
  const o = {
    legs: [], walk1: dist, walk2: 0, transferWalk: 0, total,
    _walkOnly: true, _walkDist: dist,
    _walkNear: total <= WALK_ONLY_NEAR_MIN,
    _walkFirst: dist <= WALK_FIRST_M,
    _serviceNow: true, _liveFirst: true
  };
  const timed = opts && opts.timed;
  if (timed) {
    o.timed = true;
    if (timed.mode === 'arrive') {
      o.arrivalMs = timed.atMs;
      o.departMs = timed.atMs - total * 60000;
    } else {
      o.departMs = timed.atMs;
      o.arrivalMs = timed.atMs + total * 60000;
    }
  }
  return o;
}
function isAbsurdTransit(option, origin, dest, directDist) {
  if (!option.legs.length) return false;
  if (optionWalkM(option) >= directDist) return true;
  const last = option.legs[option.legs.length - 1];
  if (stopLat(last.alightStop) != null &&
      haversine(stopLat(last.alightStop), stopLng(last.alightStop),
        dest.lat, dest.lng) > directDist + 30) return true;
  return false;
}
function applyWalkOnly(options, origin, dest, opts) {
  const walk = walkOnlyOption(origin, dest, opts);
  if (!walk) return options;
  if (walk._walkNear) return [walk];
  const sensible = [], absurd = [];
  for (const o of options) {
    if (isAbsurdTransit(o, origin, dest, walk._walkDist)) {
      o._absurdWalk = true;
      absurd.push(o);
    } else sensible.push(o);
  }
  const capped = walk._walkDist <= WALK_ABSURD_CAP_M
    ? absurd.slice(0, 3) : absurd;
  return [walk, ...sensible, ...capped];
}
/* v3.05: walk-to-station pure-MTR journeys via Dijkstra over
   the MTR station graph (any number of MTR legs). A 2-leg
   sub-journey is not enough: 長沙灣->羅湖 is 荃灣綫>觀塘綫>東鐵綫,
   three legs, which is exactly the option Google showed and
   米等車 missed. Boarding wait estimate per leg, interchange
   walk from stop coordinates, line speeds from rideMinutes. */
let mtrGraphCache = null;
function mtrGraph() {
  if (mtrGraphCache) return mtrGraphCache;
  const adj = new Map();
  DATA.routes.forEach((r, ri) => {
    if (r[0] !== 3) return;
    const stops = r[4];
    for (let pos = 0; pos + 1 < stops.length; pos++) {
      const a = stops[pos], b = stops[pos + 1];
      if (stopLat(a) == null || stopLat(b) == null) continue;
      const from = stopName(a);
      if (!adj.has(from)) adj.set(from, []);
      adj.get(from).push({ to: stopName(b), route: ri,
        fromPos: pos, toPos: pos + 1, fromStop: a, toStop: b,
        ride: rideMinutes(ri, pos, pos + 1) });
    }
  });
  mtrGraphCache = adj;
  return adj;
}
function walkMtrOptions(origin, dest, opts) {
  if (!DATA || !origin || !dest) return [];
  const adj = mtrGraph();
  const nearStations = (pt) => {
    const byName = new Map();
    DATA.stops.forEach((st, i) => {
      if (st[0] !== 3 || stopLat(i) == null) return;
      const d = haversine(pt.lat, pt.lng, stopLat(i), stopLng(i));
      if (d > 900) return;
      const name = stopName(i);
      const cur = byName.get(name);
      if (!cur || d < cur.walk)
        byName.set(name, { stop: i, name, walk: d });
    });
    return [...byName.values()].sort((a, b) => a.walk - b.walk);
  };
  const starts = nearStations(origin).slice(0, 3);
  const goals = new Map(nearStations(dest)
    .map(g => [g.name, g]));
  if (!starts.length || !goals.size) return [];
  // v3.14: designated interchange pairs as walk edges in the graph
  // （中環-香港/尖沙咀-尖東/旺角-旺角東）, minutes from the table.
  const pairOf = new Map();
  const stopById = new Map();
  DATA.stops.forEach((st, i) => { if (st[0] === 3) stopById.set(st[1], i); });
  for (const key of Object.keys(MTR_INTERCHANGE_PAIR_MIN)) {
    const [a, b] = key.split('|');
    const ia = stopById.get(a), ib = stopById.get(b);
    if (ia == null || ib == null) continue;
    const d = haversine(stopLat(ia), stopLng(ia), stopLat(ib), stopLng(ib));
    pairOf.set(stopName(ia), { name: stopName(ib), stop: ib, dist: d,
      mins: MTR_INTERCHANGE_PAIR_MIN[key] });
    pairOf.set(stopName(ib), { name: stopName(ia), stop: ia, dist: d,
      mins: MTR_INTERCHANGE_PAIR_MIN[key] });
  }
  const out = [];
  for (const start of starts) {
    // Dijkstra over station|route; cost in minutes from origin.
    const dist = new Map(), prev = new Map();
    const startKey = start.name + '|-1';
    dist.set(startKey, walkMinutes(start.walk));
    const pq = [[dist.get(startKey), startKey, start.name, -1,
      start.stop, false]];
    let goalKey = null;
    while (pq.length) {
      let bi = 0;
      for (let i = 1; i < pq.length; i++)
        if (pq[i][0] < pq[bi][0]) bi = i;
      const [cost, key, station, route, stopIdx, walkedPair] =
        pq.splice(bi, 1)[0];
      if (cost > (dist.get(key) == null ? Infinity : dist.get(key)))
        continue;
      if (route !== -1 && !walkedPair && goals.has(station)) {
        goalKey = key; break;
      }
      // Walk to the designated paired station, then board there.
      const pair = route !== -1 && !walkedPair ? pairOf.get(station) : null;
      if (pair) {
        const nc = cost + pair.mins;
        const nKey = pair.name + '|' + route + '|w';
        if (nc < (dist.get(nKey) == null ? Infinity : dist.get(nKey))) {
          dist.set(nKey, nc);
          prev.set(nKey, { key, tWalk: pair.dist, edge: {
            walkPair: true, route, fromStop: stopIdx,
            toStop: pair.stop } });
          pq.push([nc, nKey, pair.name, route, pair.stop, true]);
        }
      }
      for (const e of adj.get(station) || []) {
        const boarding = e.route !== route;
        const tWalk = boarding && route !== -1
          ? haversine(stopLat(stopIdx), stopLng(stopIdx),
              stopLat(e.fromStop), stopLng(e.fromStop)) : 0;
        // v3.14: same-station change costs the station-table
        // minutes; a pair walk was already charged above.
        const tMins = boarding && route !== -1 && !walkedPair
          ? (MTR_INTERCHANGE_MIN[stopId(stopIdx)] != null
            ? MTR_INTERCHANGE_MIN[stopId(stopIdx)]
            : MTR_INTERCHANGE_DEFAULT_MIN) : 0;
        const nc = cost + e.ride +
          (boarding ? WAIT_EST[3] + tMins : 0);
        const nKey = e.to + '|' + e.route;
        if (nc < (dist.get(nKey) == null ? Infinity
            : dist.get(nKey))) {
          dist.set(nKey, nc);
          prev.set(nKey, { key, edge: e, tWalk });
          pq.push([nc, nKey, e.to, e.route, e.toStop, false]);
        }
      }
    }
    if (!goalKey) continue;
    const edges = [];
    for (let k = goalKey; prev.has(k); k = prev.get(k).key)
      edges.unshift(prev.get(k));
    if (!edges.length) continue;
    const legs = [], transferWalks = [];
    let pendingPairWalk = null;
    for (const { edge, tWalk } of edges) {
      if (edge.walkPair) { pendingPairWalk = tWalk || 0; continue; }
      const last = legs[legs.length - 1];
      if (last && last.route === edge.route &&
          last.alightPos === edge.fromPos) {
        last.alightStop = edge.toStop;
        last.alightPos = edge.toPos;
        last.rideMin += edge.ride;
      } else {
        if (legs.length)
          transferWalks.push(pendingPairWalk != null
            ? pendingPairWalk : (tWalk || 0));
        pendingPairWalk = null;
        legs.push({ route: edge.route, boardStop: edge.fromStop,
          boardPos: edge.fromPos, alightStop: edge.toStop,
          alightPos: edge.toPos, rideMin: edge.ride,
          waitMin: WAIT_EST[3] });
      }
    }
    const goal = goals.get(stopName(legs[legs.length - 1]
      .alightStop));
    const walk2 = goal ? goal.walk : 0;
    const base = walkMinutes(start.walk) +
      legs.reduce((sum, l) => sum + l.waitMin + l.rideMin, 0) +
      transferMinutesSum(legs, transferWalks) + walkMinutes(walk2);
    const o = { legs, walk1: start.walk, walk2,
      transferWalk: transferWalks.reduce((a, b) => a + b, 0),
      transferWalks, total: base, _pureMtr: true,
      _mtrOnlyWalk: true };
    if (opts && opts.timed) {
      const ev = opts.timed.mode === 'arrive'
        ? evaluateArriveBy(o, opts.timed.atMs)
        : evaluateTimedOption(o, opts.timed.atMs);
      if (ev) out.push({ ...ev, _pureMtr: true,
        _mtrOnlyWalk: true });
    } else {
      o._serviceNow = FREQ
        ? optionServiceNow(o,
            (opts && opts.nowMs != null) ? opts.nowMs : Date.now())
        : null;
      applyScheduledWait(o,
        (opts && opts.nowMs != null) ? opts.nowMs : Date.now());
      out.push(o);
    }
  }
  out.sort((a, b) => (a.arrivalMs != null ? a.arrivalMs : a.total) -
    (b.arrivalMs != null ? b.arrivalMs : b.total));
  return out.slice(0, 4);
}
function planJourneyDiverse(origin, dest, modes, opts) {
  const main = planJourney(origin, dest, modes, opts);
  let out = main;
  if (modes && modes.has(3)) {
    const extra = [];
    if (modes.size >= 2)
      extra.push(...planJourney(origin, dest, new Set([3]),
        { ...(opts || {}), maxResults: 6 }));
    extra.push(...walkMtrOptions(origin, dest, opts));
    if (extra.length) {
      const keyOf = o => o.legs.map(l => routeMode(l.route) + '|' +
        routeCode(l.route) + '|' + stopName(l.boardStop) + '|' +
        stopName(l.alightStop)).join('>');
      const seen = new Set(main.map(keyOf));
      out = [...main];
      for (const o of extra)
        if (!seen.has(keyOf(o))) { seen.add(keyOf(o)); out.push(o); }
    }
  }
  return applyWalkOnly(out, origin, dest, opts);
}

/* ---------- v3.00 font size + home destination ETA (pure) ---------- */
const FONT_SIZES = [
  { key: 'standard', name: '標準', scale: 1 },
  { key: 'large', name: '大', scale: 1.15 },
  { key: 'xl', name: '特大', scale: 1.3 }
];
function fontSizeOf(key) {
  return FONT_SIZES.find(f => f.key === key) || FONT_SIZES[0];
}
/* Fastest estimated minutes origin -> destination place, from the
   same planner the journey search uses (scheduled/frequency wait
   estimates, no live API calls). Walk-only rule applies: within
   a 3-minute walk the only option is walking. Returns
   { mins, walk } or null when no sensible option exists — the
   home button then shows no estimate rather than a made-up one. */
function destEtaEstimate(origin, place) {
  if (!origin || !place || origin.lat == null || place.lat == null)
    return null;
  try {
    const opts = planJourneyDiverse(
      { name: origin.name || '', lat: origin.lat, lng: origin.lng },
      { name: place.name || '', lat: place.lat, lng: place.lng },
      new Set([0, 1, 2, 3, 4]), { maxResults: 12 })
      .filter(o => !o._absurdWalk && isFinite(o.total));
    if (!opts.length) return null;
    const best = opts.reduce((a, b) => (b.total < a.total ? b : a));
    return { mins: Math.max(1, Math.round(best.total)),
             walk: !!best._walkOnly };
  } catch (e) { return null; }
}

/* ---------- v3.18 item 4: 一鍵返屋企/返工加強 (pure) ----------
   Home/work are the favDests entries with kind 'home'/'work'
   (seeded/migrated from savedPlaces in v2.90, kept in sync).
   destFastestSummary is destEtaEstimate plus the first leg's
   mode/route and its next-departure wait, so the big home
   buttons can show 「邊條線 · 下一班幾耐 · 全程幾耐」 at a
   glance. Wait/total are frequency estimates (live:false);
   the UI may replace the wait with a live ETA for the first
   leg and must then label it 即時. Null = no honest estimate. */
function homeWorkDests(list) {
  const dests = sortDestinations(list);
  return {
    home: dests.find(d => d.kind === 'home' || d.id === 'home') || null,
    work: dests.find(d => d.kind === 'work' || d.id === 'work') || null
  };
}
function destFastestSummary(origin, place, nowMs) {
  if (!origin || !place || origin.lat == null || place.lat == null)
    return null;
  try {
    const opts = planJourneyDiverse(
      { name: origin.name || '', lat: origin.lat, lng: origin.lng },
      { name: place.name || '', lat: place.lat, lng: place.lng },
      new Set([0, 1, 2, 3, 4]),
      { maxResults: 12, nowMs: nowMs == null ? Date.now() : nowMs })
      .filter(o => !o._absurdWalk && isFinite(o.total));
    if (!opts.length) return null;
    const best = opts.reduce((a, b) => (b.total < a.total ? b : a));
    const mins = Math.max(1, Math.round(best.total));
    if (best._walkOnly || !best.legs.length)
      return { mins, walk: true, mode: null, code: '',
               waitMin: null, live: false,
               route: null, boardStop: null, boardPos: null };
    const leg = best.legs[0];
    const wait = best._firstWaitMin != null ? best._firstWaitMin
      : leg.waitMin;
    return { mins, walk: false, mode: routeMode(leg.route),
             code: routeCode(leg.route),
             waitMin: wait == null ? null
               : Math.max(0, Math.round(wait)),
             live: false, route: leg.route,
             boardStop: leg.boardStop, boardPos: leg.boardPos };
  } catch (e) { return null; }
}
/* One-line summary text for a home/work button. liveWaitMin
   (from a fresh first-leg ETA) replaces the estimated wait and
   shifts the total by the difference; without it everything is
   labelled 估計. Returns '' when there is nothing honest to say
   (caller keeps 「㩒入查時間」). */
const FASTEST_STRINGS = {
  tc: { walk: '🚶 步行約 ', mins: ' 分鐘', next: '下一班約 ',
        liveNext: '即時下一班 ', total: ' · 全程約 ',
        est: '（估計）', live: '（即時等車）' },
  sc: { walk: '🚶 步行约 ', mins: ' 分钟', next: '下一班约 ',
        liveNext: '实时下一班 ', total: ' · 全程约 ',
        est: '（估计）', live: '（实时等车）' },
  en: { walk: '🚶 Walk about ', mins: ' min', next: 'next in about ',
        liveNext: 'live next in ', total: ' · about ',
        est: ' (estimate)', live: ' (live wait)' }
};
function fastestSummaryText(sum, lang, liveWaitMin) {
  if (!sum) return '';
  const L = FASTEST_STRINGS[lang] || FASTEST_STRINGS.tc;
  if (sum.walk) return L.walk + sum.mins + L.mins;
  const live = liveWaitMin != null && isFinite(liveWaitMin);
  const wait = live ? Math.max(0, Math.round(liveWaitMin))
    : sum.waitMin;
  const total = live && sum.waitMin != null
    ? Math.max(1, sum.mins - sum.waitMin + wait) : sum.mins;
  const modeName = sum.mode != null ? MODE_NAMES[sum.mode] : '';
  return (modeName ? modeName + ' ' : '') + sum.code +
    (wait != null
      ? ' · ' + (live ? L.liveNext : L.next) + wait + L.mins : '') +
    L.total + total + L.mins + (live ? L.live : L.est);
}

/* ---------- v3.18 item 9: 搜尋歷史智能建議 (pure, on-device) ----------
   Suggestions come only from this device's recent searches and
   favourite destinations (usage counts + the home/work time-of-
   day pattern). Nothing is uploaded and no location is stored
   beyond the existing session/manual position: history entries
   carry the destination the user searched and when, never GPS.
   Ranked, deduped by place, capped at 3. `now` may be ms or a
   Date (tests pin it). Reason keys: 'time' (you usually go
   around this hour), 'often' (frequent), 'recent', 'home',
   'work'. */
function smartHourBucket(hour) {
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 16) return 'midday';
  if (hour >= 16 && hour < 22) return 'evening';
  return 'night';
}
function smartSuggestions(history, dests, now) {
  const nowMs = now instanceof Date ? now.getTime()
    : (now == null ? Date.now() : now);
  const nowDate = new Date(nowMs);
  const hour = nowDate.getHours();
  const bucket = smartHourBucket(hour);
  const weekday = nowDate.getDay() >= 1 && nowDate.getDay() <= 5;
  const byKey = new Map();
  const keyOf = place => place.name + '|' +
    Math.round(place.lat / 0.001) + ',' +
    Math.round(place.lng / 0.001);
  const add = (place, score, reason, extra) => {
    if (!place || !place.name || !isFinite(place.lat) ||
        !isFinite(place.lng)) return;
    const key = keyOf(place);
    const cur = byKey.get(key);
    if (cur) {
      cur.score += score;
      if (score > cur._top) { cur._top = score; cur.reason = reason; }
      if (extra && extra.destId && !cur.destId) {
        cur.destId = extra.destId; cur.icon = extra.icon;
        cur.label = extra.label;
      }
      return;
    }
    byKey.set(key, {
      name: place.name, nameEn: place.nameEn || '',
      lat: place.lat, lng: place.lng,
      label: (extra && extra.label) || place.name,
      icon: (extra && extra.icon) || '🕘',
      destId: (extra && extra.destId) || '',
      kind: (extra && extra.kind) || '',
      score, reason, _top: score
    });
  };
  // Recent searches: frequency + recency + same time of day.
  const histSeen = new Map();
  (Array.isArray(history) ? history : []).forEach((h, i) => {
    const place = h && (h.to || h.place || h);
    if (!place || place.name === '我嘅位置') return;
    let score = 10 - Math.min(i, 8);        // most recent first
    let reason = 'recent';
    const at = h && (h.at != null ? h.at : h.ts);
    if (at != null && isFinite(at)) {
      const ageDays = Math.max(0, (nowMs - at) / 86400000);
      score += Math.max(0, 6 - ageDays);    // fades over ~a week
      const hHour = new Date(at).getHours();
      const diff = Math.min(Math.abs(hHour - hour),
                            24 - Math.abs(hHour - hour));
      if (diff <= 2) { score += 14; reason = 'time'; }
      else if (smartHourBucket(hHour) === bucket) score += 5;
    }
    const hk = keyOf(place);
    const seenCount = histSeen.get(hk) || 0;
    histSeen.set(hk, seenCount + 1);
    if (seenCount) score *= Math.pow(0.5, seenCount);
    add(place, score, reason);
  });
  // Favourite destinations: usage, plus home-in-the-evening /
  // work-on-a-weekday-morning pattern.
  sortDestinations(dests).forEach(d => {
    let score = Math.min(d.uses, 20) * 1.2;
    let reason = d.uses >= 3 ? 'often' : 'recent';
    if (d.kind === 'work' && weekday && bucket === 'morning') {
      score += 40; reason = 'work';
    } else if (d.kind === 'home' &&
               (bucket === 'evening' || bucket === 'night')) {
      score += 40; reason = 'home';
    } else if (d.kind === 'home' && bucket === 'morning') {
      score -= 4; // heading out, home is unlikely first choice
    } else if (d.kind === 'work' && bucket === 'evening') {
      score -= 4;
    }
    if (score <= 0 && d.uses === 0 && !d.kind) return;
    add(d.place, Math.max(score, 1), reason,
        { destId: d.id, icon: d.icon, label: d.label, kind: d.kind });
  });
  return [...byKey.values()]
    .sort((a, b) => b.score - a.score ||
                    a.label.localeCompare(b.label))
    .slice(0, 3)
    .map(({ _top, ...rest }) => rest);
}
const SMART_REASON_STRINGS = {
  tc: { time: '你通常呢個鐘數去', often: '你成日去',
        recent: '最近搜尋過', home: '夜晚通常返屋企',
        work: '朝早通常返工' },
  sc: { time: '你通常这个钟数去', often: '你经常去',
        recent: '最近搜寻过', home: '晚上通常回家',
        work: '早上通常上班' },
  en: { time: 'You usually go around this time',
        often: 'You go here often', recent: 'Recently searched',
        home: 'Usually heading home now',
        work: 'Usually heading to work now' }
};

/* ---------- v3.18 item 8: 節日倒數分享卡 (pure data) ----------
   Greeting + countdown + overnight-arrangement summary for the
   current (or next) festival, from the same verified festival
   data as the v3.14 festival page: Christmas/New Year 2026-27
   lines are the MTR announcement already modelled in
   festivalEntries; Lunar New Year / Easter special service is
   NOT announced, so the card says so instead of inventing
   overnight details. No payment QR, no version number. */
const FEST_SHARE_STRINGS = {
  christmas: {
    tc: { greeting: '🎄 聖誕快樂，夜歸平安', title: '聖誕／新年交通安排',
      lines: ['平安夜（12月24日）同除夕（12月31日）港鐵本地綫通宵行駛（機場快綫、迪士尼綫及東鐵往羅湖／落馬洲除外；輕鐵7條綫亦通宵）。',
              '冬至、平安夜、除夕下午3時起，8條港鐵本地綫加密至繁忙班次。',
              '除夕迪士尼綫延長至凌晨2時；東鐵往羅湖尾班車金鐘凌晨1:56開出。',
              '除夕凌晨主要綫約每3至6分鐘一班，按港鐵公布逐綫估算；平安夜通宵約每8至15分鐘一班（估計）。'] },
    sc: { greeting: '🎄 圣诞快乐，夜归平安', title: '圣诞／新年交通安排',
      lines: ['平安夜（12月24日）和除夕（12月31日）港铁本地线通宵行驶（机场快线、迪士尼线及东铁往罗湖／落马洲除外；轻铁7条线亦通宵）。',
              '冬至、平安夜、除夕下午3时起，8条港铁本地线加密至繁忙班次。',
              '除夕迪士尼线延长至凌晨2时；东铁往罗湖尾班车金钟凌晨1:56开出。',
              '除夕凌晨主要线约每3至6分钟一班，按港铁公布逐线估算；平安夜通宵约每8至15分钟一班（估计）。'] },
    en: { greeting: '🎄 Merry Christmas — get home safe',
      title: 'Christmas / New Year transport',
      lines: ['MTR local lines run overnight on Christmas Eve (24 Dec) and New Year’s Eve (31 Dec), except Airport Express, Disneyland Resort Line and East Rail to Lo Wu / Lok Ma Chau; 7 Light Rail routes also run overnight.',
              'From 3pm on Winter Solstice, Christmas Eve and New Year’s Eve, 8 local lines step up to peak frequency.',
              'Disneyland Resort Line runs to 2am on New Year’s Eve; last East Rail train to Lo Wu leaves Admiralty at 1:56am.',
              'New Year’s Eve early hours: main lines about every 3–6 min, estimated per line from the MTR announcement; Christmas Eve overnight about every 8–15 min (estimate).'] }
  },
  lunar: {
    tc: { greeting: '🧧 農曆新年快樂，恭喜發財', title: '農曆新年交通安排',
      lines: ['年三十晚同年初一至年初三係公眾假期，日間按假期（星期日）班次估計。',
              '通宵／加密班次安排未公布，等港鐵同巴士公司公布後米等車會更新，唔好估。'] },
    sc: { greeting: '🧧 农历新年快乐，恭喜发财', title: '农历新年交通安排',
      lines: ['年三十晚和年初一至年初三是公众假期，日间按假期（星期日）班次估计。',
              '通宵／加密班次安排未公布，等港铁和巴士公司公布后米等车会更新，不要估。'] },
    en: { greeting: '🧧 Happy Lunar New Year', title: 'Lunar New Year transport',
      lines: ['Lunar New Year’s Eve and the first three days are public holidays; daytime services follow the holiday (Sunday) pattern as an estimate.',
              'Overnight / strengthened services are not announced yet — Mai Dang Che will update once MTR and bus operators publish them. No guessing.'] }
  },
  easter: {
    tc: { greeting: '🐣 復活節快樂', title: '復活節交通安排',
      lines: ['耶穌受難節同復活節星期一係公眾假期，日間按假期（星期日）班次估計。',
              '特別班次安排未公布，等港鐵同巴士公司公布後米等車會更新，唔好估。'] },
    sc: { greeting: '🐣 复活节快乐', title: '复活节交通安排',
      lines: ['耶稣受难节和复活节星期一是公众假期，日间按假期（星期日）班次估计。',
              '特别班次安排未公布，等港铁和巴士公司公布后米等车会更新，不要估。'] },
    en: { greeting: '🐣 Happy Easter', title: 'Easter transport',
      lines: ['Good Friday and Easter Monday are public holidays; daytime services follow the holiday (Sunday) pattern as an estimate.',
              'Special services are not announced yet — Mai Dang Che will update once MTR and bus operators publish them. No guessing.'] }
  }
};
const FEST_UNANNOUNCED_LINES = {
  tc: '通宵／加密班次安排未公布，等港鐵同巴士公司公布後米等車會更新，唔好估。',
  sc: '通宵／加密班次安排未公布，等港铁和巴士公司公布后米等车会更新，不要估。',
  en: 'Overnight / strengthened services are not announced yet — Mai Dang Che will update once MTR and bus operators publish them. No guessing.'
};
const FEST_COUNTDOWN_STRINGS = {
  tc: { now: '節日進行中', today: '就係今日', days: n => '仲有 ' + n + ' 日',
        check: '查即時班次同搭法：', identity: '♥ 由一個普通香港人自己研發，方便大眾嘅交通 APP' },
  sc: { now: '节日进行中', today: '就是今日', days: n => '还有 ' + n + ' 日',
        check: '查实时班次和路线：', identity: '♥ 由一个普通香港人自己研发，方便大众的交通 APP' },
  en: { now: 'Festival in progress', today: 'Starts today',
        days: n => n + (n === 1 ? ' day to go' : ' days to go'),
        check: 'Live times and journeys: ',
        identity: '♥ A transport app made by an ordinary Hong Kong person, for everyone' }
};
/* Pick the festival to share: the one in progress, else the
   next upcoming; `key` forces a specific festival (festival
   page per-card button). Countdown counts whole local days to
   the festival start (0 = today / in progress). */
function festivalShareData(nowMs, lang, key) {
  const L = ['tc', 'sc', 'en'].includes(lang) ? lang : 'tc';
  const entries = festivalEntries(nowMs);
  const entry = (key && entries.find(e => e.key === key)) ||
    entries.find(e => e.status === 'now') ||
    entries.find(e => e.status === 'next') || entries[0];
  if (!entry) return null;
  const now = new Date(nowMs == null ? Date.now() : nowMs);
  const today = new Date(now.getFullYear(), now.getMonth(),
                         now.getDate());
  const days = Math.max(0,
    Math.round((entry.start - today) / 86400000));
  const S = (FEST_SHARE_STRINGS[entry.key] || {})[L] ||
    FEST_SHARE_STRINGS.christmas[L];
  /* Rolled-over Christmas (next year) has no announced special
     service yet: never reuse this year's verified overnight
     lines for it. */
  const unannounced = entry.lines &&
    entry.lines.includes(FEST_CHECK_LINE) &&
    entry.key === 'christmas';
  const lines = unannounced ? [FEST_UNANNOUNCED_LINES[L]] : S.lines;
  const C = FEST_COUNTDOWN_STRINGS[L];
  return {
    key: entry.key, icon: entry.icon, lang: L,
    greeting: S.greeting, title: S.title, lines: lines.slice(),
    dateText: entry.dateText, status: entry.status,
    countdownDays: days,
    countdownText: entry.status === 'now' ? C.now
      : days === 0 ? C.today : C.days(days)
  };
}
/* Share text: site link exactly once (native image share and
   clipboard have no url field; text-only share passes url:''). */
function festivalShareText(data) {
  if (!data) return '';
  const C = FEST_COUNTDOWN_STRINGS[data.lang] ||
    FEST_COUNTDOWN_STRINGS.tc;
  return [data.greeting + '（' + data.countdownText + '）',
          data.title + '：' + data.dateText,
          ...data.lines,
          C.check + SHARE_SITE_URL,
          C.identity].join('\n');
}

/* ---------- v3.01 daily / festival Bible verses (pure) ----------
   米 asked for a little of his faith in his own app: a small
   verse card on Home, one verse a day, festival verses at
   Christmas / Easter / New Year / Lunar New Year. Short
   quotations only, always with book/chapter/verse attribution.
   繁體 follows the Chinese Union Version wording, 簡體 is the
   same text in simplified characters, English is a short
   well-known rendering. Rotation is deterministic by local
   date so everyone sees the same verse on the same day. */
function verseEntry(refTc, refSc, refEn, tc, sc, en) {
  return { ref: { tc: refTc, sc: refSc, en: refEn },
           text: { tc, sc, en } };
}
const DAILY_VERSES = [
  verseEntry('詩篇 121:8', '诗篇 121:8', 'Psalm 121:8',
    '你出你入，耶和華要保護你，從今時直到永遠。',
    '你出你入，耶和华要保护你，从今时直到永远。',
    'The LORD will watch over your coming and going both now and forevermore.'),
  verseEntry('以賽亞書 40:31', '以赛亚书 40:31', 'Isaiah 40:31',
    '那等候耶和華的，必從新得力；他們必如鷹展翅上騰。',
    '那等候耶和华的，必从新得力；他们必如鹰展翅上腾。',
    'Those who hope in the LORD will renew their strength. They will soar on wings like eagles.'),
  verseEntry('約書亞記 1:9', '约书亚记 1:9', 'Joshua 1:9',
    '你當剛強壯膽！不要懼怕，也不要驚惶；因為你無論往哪裡去，耶和華你的神必與你同在。',
    '你当刚强壮胆！不要惧怕，也不要惊惶；因为你无论往哪里去，耶和华你的神必与你同在。',
    'Be strong and courageous. Do not be afraid; do not be discouraged, for the LORD your God will be with you wherever you go.'),
  verseEntry('腓立比書 4:6', '腓立比书 4:6', 'Philippians 4:6',
    '應當一無掛慮，只要凡事藉著禱告、祈求，和感謝，將你們所要的告訴神。',
    '应当一无挂虑，只要凡事借着祷告、祈求，和感谢，将你们所要的告诉神。',
    'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.'),
  verseEntry('詩篇 23:1', '诗篇 23:1', 'Psalm 23:1',
    '耶和華是我的牧者，我必不致缺乏。',
    '耶和华是我的牧者，我必不致缺乏。',
    'The LORD is my shepherd, I lack nothing.'),
  verseEntry('箴言 3:5', '箴言 3:5', 'Proverbs 3:5',
    '你要專心仰賴耶和華，不可倚靠自己的聰明。',
    '你要专心仰赖耶和华，不可倚靠自己的聪明。',
    'Trust in the LORD with all your heart and lean not on your own understanding.'),
  verseEntry('馬太福音 11:28', '马太福音 11:28', 'Matthew 11:28',
    '凡勞苦擔重擔的人可以到我這裡來，我就使你們得安息。',
    '凡劳苦担重担的人可以到我这里来，我就使你们得安息。',
    'Come to me, all you who are weary and burdened, and I will give you rest.'),
  verseEntry('耶利米書 29:11', '耶利米书 29:11', 'Jeremiah 29:11',
    '我知道我向你們所懷的意念是賜平安的意念，不是降災禍的意念，要叫你們末後有指望。',
    '我知道我向你们所怀的意念是赐平安的意念，不是降灾祸的意念，要叫你们末后有指望。',
    'For I know the plans I have for you, plans to prosper you and not to harm you, plans to give you hope and a future.'),
  verseEntry('詩篇 46:1', '诗篇 46:1', 'Psalm 46:1',
    '神是我們的避難所，是我們的力量，是我們在患難中隨時的幫助。',
    '神是我们的避难所，是我们的力量，是我们在患难中随时的帮助。',
    'God is our refuge and strength, an ever-present help in trouble.'),
  verseEntry('羅馬書 15:13', '罗马书 15:13', 'Romans 15:13',
    '但願使人有盼望的神，因信將諸般的喜樂、平安充滿你們的心。',
    '但愿使人有盼望的神，因信将诸般的喜乐、平安充满你们的心。',
    'May the God of hope fill you with all joy and peace as you trust in him.'),
  verseEntry('詩篇 118:24', '诗篇 118:24', 'Psalm 118:24',
    '這是耶和華所定的日子，我們在其中要高興歡喜！',
    '这是耶和华所定的日子，我们在其中要高兴欢喜！',
    'The LORD has done it this very day; let us rejoice today and be glad.'),
  verseEntry('申命記 31:8', '申命记 31:8', 'Deuteronomy 31:8',
    '耶和華必在你前面行；他必與你同在，必不撇下你，也不丟棄你。',
    '耶和华必在你前面行；他必与你同在，必不撇下你，也不丢弃你。',
    'The LORD himself goes before you and will be with you; he will never leave you nor forsake you.'),
  verseEntry('詩篇 37:5', '诗篇 37:5', 'Psalm 37:5',
    '當將你的事交託耶和華，並倚靠他，他就必成全。',
    '当将你的事交托耶和华，并倚靠他，他就必成全。',
    'Commit your way to the LORD; trust in him and he will do this.'),
  verseEntry('以賽亞書 41:10', '以赛亚书 41:10', 'Isaiah 41:10',
    '你不要害怕，因為我與你同在；不要驚惶，因為我是你的神。我必堅固你，我必幫助你。',
    '你不要害怕，因为我与你同在；不要惊惶，因为我是你的神。我必坚固你，我必帮助你。',
    'Do not fear, for I am with you; do not be dismayed, for I am your God. I will strengthen you and help you.'),
  verseEntry('約翰福音 14:27', '约翰福音 14:27', 'John 14:27',
    '我留下平安給你們；我將我的平安賜給你們。',
    '我留下平安给你们；我将我的平安赐给你们。',
    'Peace I leave with you; my peace I give you.'),
  verseEntry('詩篇 90:12', '诗篇 90:12', 'Psalm 90:12',
    '求你指教我們怎樣數算自己的日子，好叫我們得著智慧的心。',
    '求你指教我们怎样数算自己的日子，好叫我们得着智慧的心。',
    'Teach us to number our days, that we may gain a heart of wisdom.'),
  verseEntry('哥林多前書 13:4', '哥林多前书 13:4', '1 Corinthians 13:4',
    '愛是恆久忍耐，又有恩慈。',
    '爱是恒久忍耐，又有恩慈。',
    'Love is patient, love is kind.'),
  verseEntry('歌羅西書 3:23', '歌罗西书 3:23', 'Colossians 3:23',
    '無論做甚麼，都要從心裡做，像是給主做的，不是給人做的。',
    '无论做什么，都要从心里做，像是给主做的，不是给人做的。',
    'Whatever you do, work at it with all your heart, as working for the Lord.'),
  verseEntry('詩篇 19:14', '诗篇 19:14', 'Psalm 19:14',
    '耶和華我的磐石，我的救贖主啊，願我口中的言語、心裡的意念在你面前蒙悅納。',
    '耶和华我的磐石，我的救赎主啊，愿我口中的言语、心里的意念在你面前蒙悦纳。',
    'May these words of my mouth and this meditation of my heart be pleasing in your sight, LORD, my Rock and my Redeemer.'),
  verseEntry('彌迦書 6:8', '弥迦书 6:8', 'Micah 6:8',
    '世人哪，耶和華已指示你何為善。他向你所要的是甚麼呢？只要你行公義，好憐憫，存謙卑的心，與你的神同行。',
    '世人哪，耶和华已指示你何为善。他向你所要的是什么呢？只要你行公义，好怜悯，存谦卑的心，与你的神同行。',
    'He has shown you what is good. And what does the LORD require of you? To act justly and to love mercy and to walk humbly with your God.'),
  verseEntry('詩篇 34:8', '诗篇 34:8', 'Psalm 34:8',
    '你們要嘗嘗主恩的滋味，便知道他是美善；投靠他的人有福了！',
    '你们要尝尝主恩的滋味，便知道他是美善；投靠他的人有福了！',
    'Taste and see that the LORD is good; blessed is the one who takes refuge in him.'),
  verseEntry('彼得前書 5:7', '彼得前书 5:7', '1 Peter 5:7',
    '你們要將一切的憂慮卸給神，因為他顧念你們。',
    '你们要将一切的忧虑卸给神，因为他顾念你们。',
    'Cast all your anxiety on him because he cares for you.'),
  verseEntry('約翰一書 4:19', '约翰一书 4:19', '1 John 4:19',
    '我們愛，因為神先愛我們。',
    '我们爱，因为神先爱我们。',
    'We love because he first loved us.'),
  verseEntry('詩篇 27:1', '诗篇 27:1', 'Psalm 27:1',
    '耶和華是我的亮光，是我的拯救，我還怕誰呢？',
    '耶和华是我的亮光，是我的拯救，我还怕谁呢？',
    'The LORD is my light and my salvation — whom shall I fear?'),
  verseEntry('以賽亞書 43:2', '以赛亚书 43:2', 'Isaiah 43:2',
    '你從水中經過，我必與你同在；你逕過江河，水必不漫過你。',
    '你从水中经过，我必与你同在；你径过江河，水必不漫过你。',
    'When you pass through the waters, I will be with you; and when you pass through the rivers, they will not sweep over you.'),
  verseEntry('加拉太書 6:9', '加拉太书 6:9', 'Galatians 6:9',
    '我們行善，不可喪志；若不灰心，到了時候就要收成。',
    '我们行善，不可丧志；若不灰心，到了时候就要收成。',
    'Let us not become weary in doing good, for at the proper time we will reap a harvest if we do not give up.'),
  verseEntry('詩篇 62:1', '诗篇 62:1', 'Psalm 62:1',
    '我的心默默無聲，專等候神；我的救恩是從他而來。',
    '我的心默默无声，专等候神；我的救恩是从他而来。',
    'Truly my soul finds rest in God; my salvation comes from him.'),
  verseEntry('羅馬書 8:28', '罗马书 8:28', 'Romans 8:28',
    '萬事都互相效力，叫愛神的人得益處。',
    '万事都互相效力，叫爱神的人得益处。',
    'In all things God works for the good of those who love him.'),
  verseEntry('馬太福音 6:34', '马太福音 6:34', 'Matthew 6:34',
    '不要為明天憂慮，因為明天自有明天的憂慮；一天的難處一天當就夠了。',
    '不要为明天忧虑，因为明天自有明天的忧虑；一天的难处一天当就够了。',
    'Do not worry about tomorrow, for tomorrow will worry about itself. Each day has enough trouble of its own.'),
  verseEntry('詩篇 145:18', '诗篇 145:18', 'Psalm 145:18',
    '凡求告耶和華的，就是誠心求告他的，耶和華便與他們相近。',
    '凡求告耶和华的，就是诚心求告他的，耶和华便与他们相近。',
    'The LORD is near to all who call on him, to all who call on him in truth.'),
  verseEntry('尼希米記 8:10', '尼希米记 8:10', 'Nehemiah 8:10',
    '靠耶和華而得的喜樂是你們的力量。',
    '靠耶和华而得的喜乐是你们的力量。',
    'The joy of the LORD is your strength.'),
  verseEntry('詩篇 121:1-2', '诗篇 121:1-2', 'Psalm 121:1-2',
    '我要向山舉目；我的幫助從何而來？我的幫助從造天地的耶和華而來。',
    '我要向山举目；我的帮助从何而来？我的帮助从造天地的耶和华而来。',
    'I lift up my eyes to the mountains — where does my help come from? My help comes from the LORD, the Maker of heaven and earth.'),
  verseEntry('詩篇 121:3', '诗篇 121:3', 'Psalm 121:3',
    '他必不叫你的腳搖動；保護你的必不打盹。',
    '他必不叫你的脚摇动；保护你的必不打盹。',
    'He will not let your foot slip — he who watches over you will not slumber.'),
  verseEntry('詩篇 121:5', '诗篇 121:5', 'Psalm 121:5',
    '保護你的是耶和華；耶和華在你右邊蔭庇你。',
    '保护你的是耶和华；耶和华在你右边荫庇你。',
    'The LORD watches over you — the LORD is your shade at your right hand.'),
  verseEntry('詩篇 121:7', '诗篇 121:7', 'Psalm 121:7',
    '耶和華要保護你，免受一切的災害；他要保護你的性命。',
    '耶和华要保护你，免受一切的灾害；他要保护你的性命。',
    'The LORD will keep you from all harm — he will watch over your life.'),
  verseEntry('詩篇 23:4', '诗篇 23:4', 'Psalm 23:4',
    '我雖然行過死蔭的幽谷，也不怕遭害，因為你與我同在。',
    '我虽然行过死荫的幽谷，也不怕遭害，因为你与我同在。',
    'Even though I walk through the darkest valley, I will fear no evil, for you are with me.'),
  verseEntry('詩篇 23:6', '诗篇 23:6', 'Psalm 23:6',
    '我一生一世必有恩惠慈愛隨著我。',
    '我一生一世必有恩惠慈爱随着我。',
    'Surely your goodness and love will follow me all the days of my life.'),
  verseEntry('詩篇 27:14', '诗篇 27:14', 'Psalm 27:14',
    '要等候耶和華！當壯膽，堅固你的心！我再說，要等候耶和華！',
    '要等候耶和华！当壮胆，坚固你的心！我再说，要等候耶和华！',
    'Wait for the LORD; be strong and take heart and wait for the LORD.'),
  verseEntry('詩篇 31:24', '诗篇 31:24', 'Psalm 31:24',
    '凡仰望耶和華的人，你們都要壯膽，堅固你們的心！',
    '凡仰望耶和华的人，你们都要壮胆，坚固你们的心！',
    'Be strong and take heart, all you who hope in the LORD.'),
  verseEntry('詩篇 34:18', '诗篇 34:18', 'Psalm 34:18',
    '耶和華靠近傷心的人，拯救靈性痛悔的人。',
    '耶和华靠近伤心的人，拯救灵性痛悔的人。',
    'The LORD is close to the brokenhearted and saves those who are crushed in spirit.'),
  verseEntry('詩篇 37:4', '诗篇 37:4', 'Psalm 37:4',
    '又要以耶和華為樂，他就將你心裏所求的賜給你。',
    '又要以耶和华为乐，他就将你心里所求的赐给你。',
    'Take delight in the LORD, and he will give you the desires of your heart.'),
  verseEntry('詩篇 37:7', '诗篇 37:7', 'Psalm 37:7',
    '你當默然倚靠耶和華，耐性等候他。',
    '你当默然倚靠耶和华，耐性等候他。',
    'Be still before the LORD and wait patiently for him.'),
  verseEntry('詩篇 42:11', '诗篇 42:11', 'Psalm 42:11',
    '應當仰望神，因我還要稱讚他。',
    '应当仰望神，因我还要称赞他。',
    'Put your hope in God, for I will yet praise him.'),
  verseEntry('詩篇 46:10', '诗篇 46:10', 'Psalm 46:10',
    '你們要休息，要知道我是神！',
    '你们要休息，要知道我是神！',
    'Be still, and know that I am God.'),
  verseEntry('詩篇 55:22', '诗篇 55:22', 'Psalm 55:22',
    '你要把你的重擔卸給耶和華，他必撫養你。',
    '你要把你的重担卸给耶和华，他必撫养你。',
    'Cast your cares on the LORD and he will sustain you.'),
  verseEntry('詩篇 56:3', '诗篇 56:3', 'Psalm 56:3',
    '我懼怕的時候要倚靠你。',
    '我惧怕的时候要倚靠你。',
    'When I am afraid, I put my trust in you.'),
  verseEntry('詩篇 62:5', '诗篇 62:5', 'Psalm 62:5',
    '我的心哪，你當默默無聲，專等候神，因為我的盼望是從他而來。',
    '我的心哪，你当默默无声，专等候神，因为我的盼望是从他而来。',
    'Yes, my soul, find rest in God; my hope comes from him.'),
  verseEntry('詩篇 73:26', '诗篇 73:26', 'Psalm 73:26',
    '神是我心裏的力量，又是我的福分，直到永遠。',
    '神是我心里的力量，又是我的福分，直到永远。',
    'God is the strength of my heart and my portion forever.'),
  verseEntry('詩篇 84:11', '诗篇 84:11', 'Psalm 84:11',
    '耶和華神是日頭，是盾牌，要賜下恩惠和榮耀。',
    '耶和华神是日头，是盾牌，要赐下恩惠和荣耀。',
    'For the LORD God is a sun and shield; the LORD bestows favour and honour.'),
  verseEntry('詩篇 91:1', '诗篇 91:1', 'Psalm 91:1',
    '住在至高者隱密處的，必住在全能者的蔭下。',
    '住在至高者隱密处的，必住在全能者的荫下。',
    'Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty.'),
  verseEntry('詩篇 91:11', '诗篇 91:11', 'Psalm 91:11',
    '因他要為你吩咐他的使者，在你行的一切道路上保護你。',
    '因他要为你吩咐他的使者，在你行的一切道路上保护你。',
    'For he will command his angels concerning you to guard you in all your ways.'),
  verseEntry('詩篇 94:19', '诗篇 94:19', 'Psalm 94:19',
    '我心裏多憂多疑，你安慰我，就使我歡樂。',
    '我心里多忧多疑，你安慰我，就使我欢乐。',
    'When anxiety was great within me, your consolation brought me joy.'),
  verseEntry('詩篇 100:5', '诗篇 100:5', 'Psalm 100:5',
    '因為耶和華本為善。他的慈愛存到永遠；他的信實直到萬代。',
    '因为耶和华本为善。他的慈爱存到永远；他的信实直到万代。',
    'For the LORD is good and his love endures forever; his faithfulness continues through all generations.'),
  verseEntry('詩篇 103:2', '诗篇 103:2', 'Psalm 103:2',
    '我的心哪，你要稱頌耶和華！不可忘記他的一切恩惠！',
    '我的心哪，你要称颂耶和华！不可忘记他的一切恩惠！',
    'Praise the LORD, my soul, and forget not all his benefits.'),
  verseEntry('詩篇 103:8', '诗篇 103:8', 'Psalm 103:8',
    '耶和華有憐憫，有恩典，不輕易發怒，且有豐盛的慈愛。',
    '耶和华有怜悯，有恩典，不轻易发怒，且有丰盛的慈爱。',
    'The LORD is compassionate and gracious, slow to anger, abounding in love.'),
  verseEntry('詩篇 107:1', '诗篇 107:1', 'Psalm 107:1',
    '你們要稱謝耶和華，因他本為善；他的慈愛永遠長存！',
    '你们要称谢耶和华，因他本为善；他的慈爱永远長存！',
    'Give thanks to the LORD, for he is good; his love endures forever.'),
  verseEntry('詩篇 119:105', '诗篇 119:105', 'Psalm 119:105',
    '你的話是我腳前的燈，是我路上的光。',
    '你的话是我脚前的灯，是我路上的光。',
    'Your word is a lamp for my feet, a light on my path.'),
  verseEntry('詩篇 119:114', '诗篇 119:114', 'Psalm 119:114',
    '你是我藏身之處，又是我的盾牌；我甚仰望你的話語。',
    '你是我藏身之处，又是我的盾牌；我甚仰望你的话语。',
    'You are my refuge and my shield; I have put my hope in your word.'),
  verseEntry('詩篇 126:5', '诗篇 126:5', 'Psalm 126:5',
    '流淚撒種的，必歡呼收割！',
    '流泪撒種的，必欢呼收割！',
    'Those who sow with tears will reap with songs of joy.'),
  verseEntry('詩篇 130:5', '诗篇 130:5', 'Psalm 130:5',
    '我等候耶和華，我的心等候；我也仰望他的話。',
    '我等候耶和华，我的心等候；我也仰望他的话。',
    'I wait for the LORD, my whole being waits, and in his word I put my hope.'),
  verseEntry('詩篇 139:14', '诗篇 139:14', 'Psalm 139:14',
    '我要稱謝你，因我受造，奇妙可畏。',
    '我要称谢你，因我受造，奇妙可畏。',
    'I praise you because I am fearfully and wonderfully made.'),
  verseEntry('詩篇 143:8', '诗篇 143:8', 'Psalm 143:8',
    '求你使我清晨得聽你慈愛之言，因我倚靠你。',
    '求你使我清晨得听你慈爱之言，因我倚靠你。',
    'Let the morning bring me word of your unfailing love, for I have put my trust in you.'),
  verseEntry('詩篇 145:9', '诗篇 145:9', 'Psalm 145:9',
    '耶和華善待萬民；他的慈悲覆庇他一切所造的。',
    '耶和华善待万民；他的慈悲覆庇他一切所造的。',
    'The LORD is good to all; he has compassion on all he has made.'),
  verseEntry('詩篇 147:3', '诗篇 147:3', 'Psalm 147:3',
    '他醫好傷心的人，裹好他們的傷處。',
    '他医好伤心的人，裹好他们的伤处。',
    'He heals the brokenhearted and binds up their wounds.'),
  verseEntry('詩篇 150:6', '诗篇 150:6', 'Psalm 150:6',
    '凡有氣息的都要讚美耶和華！',
    '凡有气息的都要赞美耶和华！',
    'Let everything that has breath praise the LORD.'),
  verseEntry('箴言 3:6', '箴言 3:6', 'Proverbs 3:6',
    '在你一切所行的事上都要認定他，他必指引你的路。',
    '在你一切所行的事上都要认定他，他必指引你的路。',
    'In all your ways submit to him, and he will make your paths straight.'),
  verseEntry('箴言 4:23', '箴言 4:23', 'Proverbs 4:23',
    '你要保守你心，勝過保守一切，因為一生的果效是由心發出。',
    '你要保守你心，胜过保守一切，因为一生的果效是由心发出。',
    'Above all else, guard your heart, for everything you do flows from it.'),
  verseEntry('箴言 16:3', '箴言 16:3', 'Proverbs 16:3',
    '你所做的，要交託耶和華，你所謀的，就必成立。',
    '你所做的，要交托耶和华，你所谋的，就必成立。',
    'Commit to the LORD whatever you do, and he will establish your plans.'),
  verseEntry('箴言 16:9', '箴言 16:9', 'Proverbs 16:9',
    '人心籌算自己的道路；惟耶和華指引他的腳步。',
    '人心筹算自己的道路；惟耶和华指引他的脚步。',
    'In their hearts humans plan their course, but the LORD establishes their steps.'),
  verseEntry('箴言 17:17', '箴言 17:17', 'Proverbs 17:17',
    '朋友乃時常親愛，弟兄為患難而生。',
    '朋友乃时常亲爱，弟兄为患难而生。',
    'A friend loves at all times, and a brother is born for a time of adversity.'),
  verseEntry('箴言 18:10', '箴言 18:10', 'Proverbs 18:10',
    '耶和華的名是堅固臺；義人奔入便得安穩。',
    '耶和华的名是坚固台；义人奔入便得安稳。',
    'The name of the LORD is a fortified tower; the righteous run to it and are safe.'),
  verseEntry('箴言 19:21', '箴言 19:21', 'Proverbs 19:21',
    '人心多有計謀；惟有耶和華的籌算才能立定。',
    '人心多有计谋；惟有耶和华的筹算才能立定。',
    'Many are the plans in a person’s heart, but it is the LORD’s purpose that prevails.'),
  verseEntry('以賽亞書 26:3', '以赛亚书 26:3', 'Isaiah 26:3',
    '堅心倚賴你的，你必保守他十分平安，因為他倚靠你。',
    '坚心倚赖你的，你必保守他十分平安，因为他倚靠你。',
    'You will keep in perfect peace those whose minds are steadfast, because they trust in you.'),
  verseEntry('以賽亞書 30:15', '以赛亚书 30:15', 'Isaiah 30:15',
    '你們得救在乎歸回安息；你們得力在乎平靜安穩。',
    '你们得救在乎归回安息；你们得力在乎平静安稳。',
    'In repentance and rest is your salvation, in quietness and trust is your strength.'),
  verseEntry('以賽亞書 40:29', '以赛亚书 40:29', 'Isaiah 40:29',
    '疲乏的，他賜能力；軟弱的，他加力量。',
    '疲乏的，他赐能力；软弱的，他加力量。',
    'He gives strength to the weary and increases the power of the weak.'),
  verseEntry('以賽亞書 41:13', '以赛亚书 41:13', 'Isaiah 41:13',
    '因為我耶和華你的神必攙扶你的右手，對你說：不要害怕！我必幫助你。',
    '因为我耶和华你的神必搀扶你的右手，对你说：不要害怕！我必帮助你。',
    'For I am the LORD your God who takes hold of your right hand and says to you, Do not fear; I will help you.'),
  verseEntry('以賽亞書 43:1', '以赛亚书 43:1', 'Isaiah 43:1',
    '不要害怕！因為我救贖了你。我曾提你的名召你，你是屬我的。',
    '不要害怕！因为我救赎了你。我曾提你的名召你，你是属我的。',
    'Do not fear, for I have redeemed you; I have summoned you by name; you are mine.'),
  verseEntry('以賽亞書 43:19', '以赛亚书 43:19', 'Isaiah 43:19',
    '看哪，我要做一件新事；如今要發現，你們豈不知道嗎？',
    '看哪，我要做一件新事；如今要发现，你们岂不知道嗎？',
    'See, I am doing a new thing! Now it springs up; do you not perceive it?'),
  verseEntry('以賽亞書 49:15', '以赛亚书 49:15', 'Isaiah 49:15',
    '婦人焉能忘記她吃奶的嬰孩，不憐恤她所生的兒子？即或有忘記的，我卻不忘記你。',
    '妇人焉能忘记她吃奶的婴孩，不怜恤她所生的儿子？即或有忘记的，我却不忘记你。',
    'Can a mother forget the baby at her breast? Though she may forget, I will not forget you.'),
  verseEntry('以賽亞書 54:10', '以赛亚书 54:10', 'Isaiah 54:10',
    '大山可以挪開，小山可以遷移；但我的慈愛必不離開你。',
    '大山可以挪开，小山可以迁移；但我的慈爱必不离开你。',
    'Though the mountains be shaken and the hills be removed, yet my unfailing love for you will not be shaken.'),
  verseEntry('以賽亞書 55:8', '以赛亚书 55:8', 'Isaiah 55:8',
    '耶和華說：我的意念非同你們的意念；我的道路非同你們的道路。',
    '耶和华说：我的意念非同你们的意念；我的道路非同你们的道路。',
    'For my thoughts are not your thoughts, neither are your ways my ways, declares the LORD.'),
  verseEntry('以賽亞書 58:11', '以赛亚书 58:11', 'Isaiah 58:11',
    '耶和華必常常引導你，在乾旱之地使你心滿意足，骨頭強壯。',
    '耶和华必常常引导你，在干旱之地使你心满意足，骨头强壮。',
    'The LORD will guide you always; he will satisfy your needs in a sun-scorched land.'),
  verseEntry('耶利米書 17:7', '耶利米书 17:7', 'Jeremiah 17:7',
    '倚靠耶和華、以耶和華為可靠的，那人有福了！',
    '倚靠耶和华、以耶和华为可靠的，那人有福了！',
    'Blessed is the one who trusts in the LORD, whose confidence is in him.'),
  verseEntry('耶利米書 31:3', '耶利米书 31:3', 'Jeremiah 31:3',
    '我以永遠的愛愛你，因此我以慈愛吸引你。',
    '我以永远的爱爱你，因此我以慈爱吸引你。',
    'I have loved you with an everlasting love; I have drawn you with unfailing kindness.'),
  verseEntry('耶利米書 33:3', '耶利米书 33:3', 'Jeremiah 33:3',
    '你求告我，我就應允你，並將你所不知道、又大又難的事指示你。',
    '你求告我，我就应允你，并将你所不知道、又大又难的事指示你。',
    'Call to me and I will answer you and tell you great and unsearchable things you do not know.'),
  verseEntry('申命記 31:6', '申命记 31:6', 'Deuteronomy 31:6',
    '你們當剛強壯膽，不要害怕，也不要畏懼他們，因為耶和華你的神和你同去。',
    '你们当刚强壮胆，不要害怕，也不要畏惧他们，因为耶和华你的神和你同去。',
    'Be strong and courageous. Do not be afraid, for the LORD your God goes with you.'),
  verseEntry('約書亞記 24:15', '约书亚记 24:15', 'Joshua 24:15',
    '至於我和我家，我們必定事奉耶和華。',
    '至于我和我家，我们必定事奉耶和华。',
    'As for me and my household, we will serve the LORD.'),
  verseEntry('出埃及記 14:14', '出埃及记 14:14', 'Exodus 14:14',
    '耶和華必為你們爭戰；你們只管靜默，不要作聲。',
    '耶和华必为你们争战；你们只管静默，不要作声。',
    'The LORD will fight for you; you need only to be still.'),
  verseEntry('創世記 28:15', '创世记 28:15', 'Genesis 28:15',
    '我也與你同在。你無論往哪裏去，我必保佑你。',
    '我也与你同在。你无论往哪里去，我必保佑你。',
    'I am with you and will watch over you wherever you go.'),
  verseEntry('民數記 23:19', '民数记 23:19', 'Numbers 23:19',
    '神非人，必不致說謊，也非人子，必不致後悔。',
    '神非人，必不致说谎，也非人子，必不致后悔。',
    'God is not human, that he should lie, not a human being, that he should change his mind.'),
  verseEntry('歷代志下 7:14', '歷代志下 7:14', '2 Chronicles 7:14',
    '這稱為我名下的子民，若是自卑、禱告，尋求我的面，轉離他們的惡行，我必從天上垂聽。',
    '这称为我名下的子民，若是自卑、祷告，寻求我的面，转离他们的恶行，我必从天上垂听。',
    'If my people will humble themselves and pray and seek my face, then I will hear from heaven.'),
  verseEntry('約伯記 42:2', '约伯记 42:2', 'Job 42:2',
    '我知道，你萬事都能做；你的旨意不能攔阻。',
    '我知道，你万事都能做；你的旨意不能拦阻。',
    'I know that you can do all things; no purpose of yours can be thwarted.'),
  verseEntry('傳道書 3:1', '传道书 3:1', 'Ecclesiastes 3:1',
    '凡事都有定期，天下萬務都有定時。',
    '凡事都有定期，天下万务都有定时。',
    'There is a time for everything, and a season for every activity under the heavens.'),
  verseEntry('傳道書 3:11', '传道书 3:11', 'Ecclesiastes 3:11',
    '神造萬物，各按其時成為美好。',
    '神造万物，各按其时成为美好。',
    'He has made everything beautiful in its time.'),
  verseEntry('雅歌 2:16', '雅歌 2:16', 'Song of Songs 2:16',
    '良人屬我，我也屬他。',
    '良人属我，我也属他。',
    'My beloved is mine and I am his.'),
  verseEntry('哈巴谷書 3:19', '哈巴谷书 3:19', 'Habakkuk 3:19',
    '主耶和華是我的力量；他使我的腳快如母鹿的蹄，又使我穩行在高處。',
    '主耶和华是我的力量；他使我的脚快如母鹿的蹄，又使我稳行在高处。',
    'The Sovereign LORD is my strength; he makes my feet like the feet of a deer.'),
  verseEntry('西番雅書 3:17', '西番雅书 3:17', 'Zephaniah 3:17',
    '耶和華你的神是施行拯救、大有能力的主。',
    '耶和华你的神是施行拯救、大有能力的主。',
    'The LORD your God is with you, the Mighty Warrior who saves.'),
  verseEntry('撒迦利亞書 4:6', '撒迦利亚书 4:6', 'Zechariah 4:6',
    '不是倚靠勢力，不是倚靠才能，乃是倚靠我的靈方能成事。',
    '不是倚靠势力，不是倚靠才能，乃是倚靠我的灵方能成事。',
    'Not by might nor by power, but by my Spirit, says the LORD Almighty.'),
  verseEntry('馬太福音 5:9', '马太福音 5:9', 'Matthew 5:9',
    '使人和睦的人有福了！因為他們必稱為神的兒子。',
    '使人和睦的人有福了！因为他们必称为神的儿子。',
    'Blessed are the peacemakers, for they will be called children of God.'),
  verseEntry('馬太福音 5:16', '马太福音 5:16', 'Matthew 5:16',
    '你們的光也當這樣照在人前，叫他們看見你們的好行為，便將榮耀歸給你們在天上的父。',
    '你们的光也当这樣照在人前，叫他们看見你们的好行为，便将荣耀归给你们在天上的父。',
    'Let your light shine before others, that they may see your good deeds and glorify your Father in heaven.'),
  verseEntry('馬太福音 6:33', '马太福音 6:33', 'Matthew 6:33',
    '你們要先求他的國和他的義，這些東西都要加給你們了。',
    '你们要先求他的国和他的义，这些东西都要加给你们了。',
    'But seek first his kingdom and his righteousness, and all these things will be given to you as well.'),
  verseEntry('馬太福音 7:7', '马太福音 7:7', 'Matthew 7:7',
    '你們祈求，就給你們；尋找，就尋見；叩門，就給你們開門。',
    '你们祈求，就给你们；寻找，就寻見；叩门，就给你们开门。',
    'Ask and it will be given to you; seek and you will find; knock and the door will be opened to you.'),
  verseEntry('馬太福音 19:26', '马太福音 19:26', 'Matthew 19:26',
    '在人這是不能的，在神凡事都能。',
    '在人这是不能的，在神凡事都能。',
    'With man this is impossible, but with God all things are possible.'),
  verseEntry('馬太福音 28:20', '马太福音 28:20', 'Matthew 28:20',
    '我就常與你們同在，直到世界的末了。',
    '我就常与你们同在，直到世界的末了。',
    'And surely I am with you always, to the very end of the age.'),
  verseEntry('馬可福音 10:27', '马可福音 10:27', 'Mark 10:27',
    '在人是不能，在神卻不然，因為神凡事都能。',
    '在人是不能，在神却不然，因为神凡事都能。',
    'With man this is impossible, but not with God; all things are possible with God.'),
  verseEntry('路加福音 1:37', '路加福音 1:37', 'Luke 1:37',
    '因為，出於神的話，沒有一句不帶能力的。',
    '因为，出于神的话，没有一句不带能力的。',
    'For no word from God will ever fail.'),
  verseEntry('路加福音 18:27', '路加福音 18:27', 'Luke 18:27',
    '在人所不能的事，在神卻能。',
    '在人所不能的事，在神却能。',
    'What is impossible with man is possible with God.'),
  verseEntry('約翰福音 1:5', '约翰福音 1:5', 'John 1:5',
    '光照在黑暗裏，黑暗卻不接受光。',
    '光照在黑暗里，黑暗却不接受光。',
    'The light shines in the darkness, and the darkness has not overcome it.'),
  verseEntry('約翰福音 3:16', '约翰福音 3:16', 'John 3:16',
    '神愛世人，甚至將他的獨生子賜給他們，叫一切信他的，不至滅亡，反得永生。',
    '神爱世人，甚至将他的独生子赐给他们，叫一切信他的，不至灭亡，反得永生。',
    'For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.'),
  verseEntry('約翰福音 8:12', '约翰福音 8:12', 'John 8:12',
    '我是世界的光。跟從我的，就不在黑暗裏走，必要得著生命的光。',
    '我是世界的光。跟从我的，就不在黑暗里走，必要得着生命的光。',
    'I am the light of the world. Whoever follows me will never walk in darkness, but will have the light of life.'),
  verseEntry('約翰福音 10:10', '约翰福音 10:10', 'John 10:10',
    '我來了，是要叫羊得生命，並且得的更豐盛。',
    '我来了，是要叫羊得生命，并且得的更丰盛。',
    'I have come that they may have life, and have it to the full.'),
  verseEntry('約翰福音 14:1', '约翰福音 14:1', 'John 14:1',
    '你們心裏不要憂愁；你們信神，也當信我。',
    '你们心里不要忧愁；你们信神，也当信我。',
    'Do not let your hearts be troubled. You believe in God; believe also in me.'),
  verseEntry('約翰福音 15:5', '约翰福音 15:5', 'John 15:5',
    '我是葡萄樹，你們是枝子。常在我裏面的，我也常在他裏面，這人就多結果子。',
    '我是葡萄树，你们是枝子。常在我里面的，我也常在他里面，这人就多结果子。',
    'I am the vine; you are the branches. If you remain in me and I in you, you will bear much fruit.'),
  verseEntry('約翰福音 16:33', '约翰福音 16:33', 'John 16:33',
    '在世上，你們有苦難；但你們可以放心，我已經勝了世界。',
    '在世上，你们有苦难；但你们可以放心，我已经胜了世界。',
    'In this world you will have trouble. But take heart! I have overcome the world.'),
  verseEntry('使徒行傳 1:8', '使徒行传 1:8', 'Acts 1:8',
    '但聖靈降臨在你們身上，你們就必得著能力。',
    '但圣灵降临在你们身上，你们就必得着能力。',
    'But you will receive power when the Holy Spirit comes on you.'),
  verseEntry('羅馬書 5:8', '罗马书 5:8', 'Romans 5:8',
    '惟有基督在我們還作罪人的時候為我們死，神的愛就在此向我們顯明了。',
    '惟有基督在我们还作罪人的时候为我们死，神的爱就在此向我们显明了。',
    'But God demonstrates his own love for us in this: While we were still sinners, Christ died for us.'),
  verseEntry('羅馬書 8:31', '罗马书 8:31', 'Romans 8:31',
    '神若幫助我們，誰能敵擋我們呢？',
    '神若帮助我们，誰能敌挡我们呢？',
    'If God is for us, who can be against us?'),
  verseEntry('羅馬書 8:38', '罗马书 8:38', 'Romans 8:38',
    '我深信無論是死，是生，是天使，是掌權的，都不能叫我們與神的愛隔絕。',
    '我深信无论是死，是生，是天使，是掌权的，都不能叫我们与神的爱隔绝。',
    'For I am convinced that neither death nor life, nor angels nor demons, will be able to separate us from the love of God.'),
  verseEntry('羅馬書 12:12', '罗马书 12:12', 'Romans 12:12',
    '在指望中要喜樂，在患難中要忍耐，禱告要恆切。',
    '在指望中要喜乐，在患难中要忍耐，祷告要恒切。',
    'Be joyful in hope, patient in affliction, faithful in prayer.'),
  verseEntry('羅馬書 15:4', '罗马书 15:4', 'Romans 15:4',
    '從前所寫的聖經都是為教訓我們寫的，叫我們因聖經所生的忍耐和安慰可以得著盼望。',
    '从前所写的圣经都是为教训我们写的，叫我们因圣经所生的忍耐和安慰可以得着盼望。',
    'Everything that was written in the past was written to teach us, so that through endurance we might have hope.'),
  verseEntry('哥林多前書 10:13', '哥林多前书 10:13', '1 Corinthians 10:13',
    '神是信實的，必不叫你們受試探過於所能受的。',
    '神是信实的，必不叫你们受试探过于所能受的。',
    'God is faithful; he will not let you be tempted beyond what you can bear.'),
  verseEntry('哥林多前書 13:13', '哥林多前书 13:13', '1 Corinthians 13:13',
    '如今常存的有信，有望，有愛這三樣，其中最大的是愛。',
    '如今常存的有信，有望，有爱这三樣，其中最大的是爱。',
    'And now these three remain: faith, hope and love. But the greatest of these is love.'),
  verseEntry('哥林多前書 16:14', '哥林多前书 16:14', '1 Corinthians 16:14',
    '凡你們所做的都要憑愛心而做。',
    '凡你们所做的都要凭爱心而做。',
    'Do everything in love.'),
  verseEntry('哥林多後書 5:17', '哥林多后书 5:17', '2 Corinthians 5:17',
    '若有人在基督裏，他就是新造的人，舊事已過，都變成新的了。',
    '若有人在基督里，他就是新造的人，旧事已过，都变成新的了。',
    'Therefore, if anyone is in Christ, the new creation has come: The old has gone, the new is here!'),
  verseEntry('哥林多後書 12:9', '哥林多后书 12:9', '2 Corinthians 12:9',
    '我的恩典夠你用的，因為我的能力是在人的軟弱上顯得完全。',
    '我的恩典够你用的，因为我的能力是在人的软弱上显得完全。',
    'My grace is sufficient for you, for my power is made perfect in weakness.'),
  verseEntry('加拉太書 5:22', '加拉太书 5:22', 'Galatians 5:22',
    '聖靈所結的果子，就是仁愛、喜樂、和平、忍耐、恩慈、良善、信實。',
    '圣灵所结的果子，就是仁爱、喜乐、和平、忍耐、恩慈、良善、信实。',
    'But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness.'),
  verseEntry('以弗所書 2:8', '以弗所书 2:8', 'Ephesians 2:8',
    '你們得救是本乎恩，也因著信；這並不是出於自己，乃是神所賜的。',
    '你们得救是本乎恩，也因着信；这并不是出于自己，乃是神所赐的。',
    'For it is by grace you have been saved, through faith — and this is not from yourselves, it is the gift of God.'),
  verseEntry('以弗所書 3:20', '以弗所书 3:20', 'Ephesians 3:20',
    '神能照著運行在我們心裏的大力，充充足足地成就一切，超過我們所求所想的。',
    '神能照着运行在我们心里的大力，充充足足地成就一切，超过我们所求所想的。',
    'Now to him who is able to do immeasurably more than all we ask or imagine.'),
  verseEntry('以弗所書 4:32', '以弗所书 4:32', 'Ephesians 4:32',
    '並要以恩慈相待，存憐憫的心，彼此饒恕，正如神在基督裏饒恕了你們一樣。',
    '并要以恩慈相待，存怜悯的心，彼此饶恕，正如神在基督里饶恕了你们一樣。',
    'Be kind and compassionate to one another, forgiving each other, just as in Christ God forgave you.'),
  verseEntry('腓立比書 4:7', '腓立比书 4:7', 'Philippians 4:7',
    '神所賜、出人意外的平安必在基督耶穌裏保守你們的心懷意念。',
    '神所赐、出人意外的平安必在基督耶穌里保守你们的心怀意念。',
    'And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.'),
  verseEntry('腓立比書 4:13', '腓立比书 4:13', 'Philippians 4:13',
    '我靠著那加給我力量的，凡事都能做。',
    '我靠着那加给我力量的，凡事都能做。',
    'I can do all this through him who gives me strength.'),
  verseEntry('腓立比書 4:19', '腓立比书 4:19', 'Philippians 4:19',
    '我的神必照他榮耀的豐富，在基督耶穌裏使你們一切所需用的都充足。',
    '我的神必照他荣耀的丰富，在基督耶穌里使你们一切所需用的都充足。',
    'And my God will meet all your needs according to the riches of his glory in Christ Jesus.'),
  verseEntry('歌羅西書 3:17', '歌罗西书 3:17', 'Colossians 3:17',
    '無論做甚麼，或說話或行事，都要奉主耶穌的名，藉著他感謝父神。',
    '无论做甚么，或说话或行事，都要奉主耶穌的名，借着他感谢父神。',
    'And whatever you do, whether in word or deed, do it all in the name of the Lord Jesus.'),
  verseEntry('帖撒羅尼迦前書 5:16', '帖撒罗尼迦前书 5:16', '1 Thessalonians 5:16',
    '要常常喜樂。',
    '要常常喜乐。',
    'Rejoice always.'),
  verseEntry('帖撒羅尼迦前書 5:18', '帖撒罗尼迦前书 5:18', '1 Thessalonians 5:18',
    '凡事謝恩；因為這是神在基督耶穌裏向你們所定的旨意。',
    '凡事谢恩；因为这是神在基督耶穌里向你们所定的旨意。',
    'Give thanks in all circumstances; for this is God’s will for you in Christ Jesus.'),
  verseEntry('提摩太後書 1:7', '提摩太后书 1:7', '2 Timothy 1:7',
    '因為神賜給我們，不是膽怯的心，乃是剛強、仁愛、謹守的心。',
    '因为神赐给我们，不是胆怯的心，乃是刚强、仁爱、谨守的心。',
    'For the Spirit God gave us does not make us timid, but gives us power, love and self-discipline.'),
  verseEntry('希伯來書 11:1', '希伯来书 11:1', 'Hebrews 11:1',
    '信就是所望之事的實底，是未見之事的確據。',
    '信就是所望之事的实底，是未見之事的确据。',
    'Now faith is confidence in what we hope for and assurance about what we do not see.'),
  verseEntry('希伯來書 13:5', '希伯来书 13:5', 'Hebrews 13:5',
    '我總不撇下你，也不丟棄你。',
    '我總不撇下你，也不丢弃你。',
    'Never will I leave you; never will I forsake you.'),
  verseEntry('雅各書 1:5', '雅各书 1:5', 'James 1:5',
    '你們中間若有缺少智慧的，應當求那厚賜與眾人、也不斥責人的神，主就必賜給他。',
    '你们中間若有缺少智慧的，应当求那厚赐与众人、也不斥责人的神，主就必赐给他。',
    'If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault.'),
  verseEntry('雅各書 1:17', '雅各书 1:17', 'James 1:17',
    '各樣美善的恩賜和各樣全備的賞賜都是從上頭來的。',
    '各樣美善的恩赐和各樣全备的赏赐都是从上头来的。',
    'Every good and perfect gift is from above.'),
  verseEntry('彼得前書 5:10', '彼得前书 5:10', '1 Peter 5:10',
    '那賜諸般恩典的神曾在基督裏召你們，得享他永遠的榮耀。',
    '那赐诸般恩典的神曾在基督里召你们，得享他永远的荣耀。',
    'And the God of all grace, who called you to his eternal glory in Christ.'),
  verseEntry('約翰一書 4:8', '约翰一书 4:8', '1 John 4:8',
    '沒有愛心的，就不認識神，因為神就是愛。',
    '没有爱心的，就不认识神，因为神就是爱。',
    'Whoever does not love does not know God, because God is love.'),
  verseEntry('約翰一書 4:18', '约翰一书 4:18', '1 John 4:18',
    '愛裏沒有懼怕；愛既完全，就把懼怕除去。',
    '爱里没有惧怕；爱既完全，就把惧怕除去。',
    'There is no fear in love. But perfect love drives out fear.'),
  verseEntry('啟示錄 21:4', '启示录 21:4', 'Revelation 21:4',
    '神要擦去他們一切的眼淚；不再有死亡，也不再有悲哀、哭號、疼痛。',
    '神要擦去他们一切的眼泪；不再有死亡，也不再有悲哀、哭号、疼痛。',
    'He will wipe every tear from their eyes. There will be no more death or mourning or crying or pain.'),
  verseEntry('啟示錄 22:13', '启示录 22:13', 'Revelation 22:13',
    '我是阿拉法，我是俄梅戛；我是首先的，我是末後的；我是初，我是終。',
    '我是阿拉法，我是俄梅戛；我是首先的，我是末后的；我是初，我是终。',
    'I am the Alpha and the Omega, the First and the Last, the Beginning and the End.'),
  verseEntry('詩篇 19:1', '诗篇 19:1', 'Psalm 19:1',
    '諸天述說神的榮耀；穹蒼傳揚他的手段。',
    '诸天述说神的荣耀；穹苍传扬他的手段。',
    'The heavens declare the glory of God; the skies proclaim the work of his hands.'),
  verseEntry('詩篇 25:4', '诗篇 25:4', 'Psalm 25:4',
    '耶和華啊，求你將你的道指示我，將你的路教訓我！',
    '耶和华啊，求你将你的道指示我，将你的路教训我！',
    'Show me your ways, LORD, teach me your paths.'),
  verseEntry('詩篇 32:8', '诗篇 32:8', 'Psalm 32:8',
    '我要教導你，指示你當行的路；我要定睛在你身上勸戒你。',
    '我要教导你，指示你当行的路；我要定睛在你身上劝戒你。',
    'I will instruct you and teach you in the way you should go; I will counsel you with my loving eye on you.'),
  verseEntry('詩篇 40:1', '诗篇 40:1', 'Psalm 40:1',
    '我曾耐性等候耶和華；他垂聽我的呼求。',
    '我曾耐性等候耶和华；他垂听我的呼求。',
    'I waited patiently for the LORD; he turned to me and heard my cry.'),
  verseEntry('詩篇 51:10', '诗篇 51:10', 'Psalm 51:10',
    '神啊，求你為我造清潔的心，使我裏面重新有正直的靈。',
    '神啊，求你为我造清洁的心，使我里面重新有正直的灵。',
    'Create in me a pure heart, O God, and renew a steadfast spirit within me.'),
  verseEntry('詩篇 63:3', '诗篇 63:3', 'Psalm 63:3',
    '因你的慈愛比生命更好，我的嘴唇要頌讚你。',
    '因你的慈爱比生命更好，我的嘴唇要颂赞你。',
    'Because your love is better than life, my lips will glorify you.'),
  verseEntry('詩篇 71:5', '诗篇 71:5', 'Psalm 71:5',
    '主耶和華啊，你是我所盼望的；從我年幼，你是我所倚靠的。',
    '主耶和华啊，你是我所盼望的；从我年幼，你是我所倚靠的。',
    'For you have been my hope, Sovereign LORD, my confidence since my youth.'),
  verseEntry('詩篇 86:15', '诗篇 86:15', 'Psalm 86:15',
    '主啊，你是有憐憫有恩典的神，不輕易發怒，並有豐盛的慈愛和誠實。',
    '主啊，你是有怜悯有恩典的神，不轻易发怒，并有丰盛的慈爱和诚实。',
    'But you, Lord, are a compassionate and gracious God, slow to anger, abounding in love and faithfulness.'),
  verseEntry('詩篇 95:6', '诗篇 95:6', 'Psalm 95:6',
    '來啊，我們要屈身敬拜，在造我們的耶和華面前跪下。',
    '来啊，我们要屈身敬拜，在造我们的耶和华面前跪下。',
    'Come, let us bow down in worship, let us kneel before the LORD our Maker.'),
  verseEntry('詩篇 104:24', '诗篇 104:24', 'Psalm 104:24',
    '耶和華啊，你所造的何其多！都是你用智慧造成的。',
    '耶和华啊，你所造的何其多！都是你用智慧造成的。',
    'How many are your works, LORD! In wisdom you made them all.'),
  verseEntry('詩篇 116:1', '诗篇 116:1', 'Psalm 116:1',
    '我愛耶和華，因為他聽了我的聲音和我的懇求。',
    '我爱耶和华，因为他听了我的声音和我的恳求。',
    'I love the LORD, for he heard my voice; he heard my cry for mercy.'),
  verseEntry('詩篇 124:8', '诗篇 124:8', 'Psalm 124:8',
    '我們得幫助，是在乎倚靠造天地之耶和華的名。',
    '我们得帮助，是在乎倚靠造天地之耶和华的名。',
    'Our help is in the name of the LORD, the Maker of heaven and earth.'),
  verseEntry('箴言 15:1', '箴言 15:1', 'Proverbs 15:1',
    '回答柔和，使怒消退；言語暴戾，觸動怒氣。',
    '回答柔和，使怒消退；言语暴戾，触动怒气。',
    'A gentle answer turns away wrath, but a harsh word stirs up anger.'),
  verseEntry('箴言 22:6', '箴言 22:6', 'Proverbs 22:6',
    '教養孩童，使他走當行的道，就是到老他也不偏離。',
    '教养孩童，使他走当行的道，就是到老他也不偏离。',
    'Start children off on the way they should go, and even when they are old they will not turn from it.'),
  verseEntry('以賽亞書 12:2', '以赛亚书 12:2', 'Isaiah 12:2',
    '看哪！神是我的拯救；我要倚靠他，並不懼怕。',
    '看哪！神是我的拯救；我要倚靠他，并不惧怕。',
    'Surely God is my salvation; I will trust and not be afraid.'),
  verseEntry('以賽亞書 25:1', '以赛亚书 25:1', 'Isaiah 25:1',
    '耶和華啊，你是我的神；我要尊崇你，我要稱讚你的名。',
    '耶和华啊，你是我的神；我要尊崇你，我要称赞你的名。',
    'LORD, you are my God; I will exalt you and praise your name.'),
  verseEntry('但以理書 2:20', '但以理书 2:20', 'Daniel 2:20',
    '神的名是應當稱頌的，從亙古直到永遠！因為智慧能力都屬乎他。',
    '神的名是应当称颂的，从亘古直到永远！因为智慧能力都属乎他。',
    'Praise be to the name of God for ever and ever; wisdom and power are his.'),
  verseEntry('何西阿書 6:3', '何西阿书 6:3', 'Hosea 6:3',
    '我們務要認識耶和華，竭力追求認識他。',
    '我们务要认识耶和华，竭力追求认识他。',
    'Let us acknowledge the LORD; let us press on to acknowledge him.'),
  verseEntry('約珥書 2:13', '约珥书 2:13', 'Joel 2:13',
    '你們要撕裂心腸，不撕裂衣服。歸向耶和華你們的神；因為他有恩典，有憐憫。',
    '你们要撕裂心肠，不撕裂衣服。归向耶和华你们的神；因为他有恩典，有怜悯。',
    'Rend your heart and not your garments. Return to the LORD your God, for he is gracious and compassionate.'),
  verseEntry('阿摩司書 5:24', '阿摩司书 5:24', 'Amos 5:24',
    '惟願公平如大水滾滾，使公義如江河滔滔。',
    '惟願公平如大水滚滚，使公义如江河滔滔。',
    'But let justice roll on like a river, righteousness like a never-failing stream!'),
  verseEntry('約拿書 2:9', '约拿书 2:9', 'Jonah 2:9',
    '救恩出於耶和華。',
    '救恩出于耶和华。',
    'Salvation comes from the LORD.'),
  verseEntry('瑪拉基書 3:10', '玛拉基书 3:10', 'Malachi 3:10',
    '萬軍之耶和華說：你們要將當納的十分之一全然送入倉庫，以此試試我，是否為你們敞開天上的窗戶。',
    '万军之耶和华说：你们要将当纳的十分之一全然送入仓库，以此试试我，是否为你们敞开天上的窗户。',
    'Bring the whole tithe into the storehouse. Test me in this, says the LORD Almighty, and see if I will not throw open the floodgates of heaven.'),
  verseEntry('馬太福音 4:4', '马太福音 4:4', 'Matthew 4:4',
    '人活著，不是單靠食物，乃是靠神口裏所出的一切話。',
    '人活着，不是单靠食物，乃是靠神口里所出的一切话。',
    'Man shall not live on bread alone, but on every word that comes from the mouth of God.'),
  verseEntry('馬太福音 11:30', '马太福音 11:30', 'Matthew 11:30',
    '因為我的軛是容易的，我的擔子是輕省的。',
    '因为我的轭是容易的，我的担子是轻省的。',
    'For my yoke is easy and my burden is light.'),
  verseEntry('路加福音 12:7', '路加福音 12:7', 'Luke 12:7',
    '就是你們的頭髮，也都被數過了。不要懼怕，你們比許多麻雀還貴重！',
    '就是你们的头发，也都被数过了。不要惧怕，你们比许多麻雀还贵重！',
    'Indeed, the very hairs of your head are all numbered. Don’t be afraid; you are worth more than many sparrows.'),
  verseEntry('約翰福音 15:13', '约翰福音 15:13', 'John 15:13',
    '人為朋友捨命，人的愛心沒有比這個大的。',
    '人为朋友舍命，人的爱心没有比这个大的。',
    'Greater love has no one than this: to lay down one’s life for one’s friends.'),
  verseEntry('羅馬書 10:9', '罗马书 10:9', 'Romans 10:9',
    '你若口裏認耶穌為主，心裏信神叫他從死裏復活，就必得救。',
    '你若口里认耶穌为主，心里信神叫他从死里复活，就必得救。',
    'If you declare with your mouth, “Jesus is Lord,” and believe in your heart that God raised him from the dead, you will be saved.'),
  verseEntry('哥林多前書 15:58', '哥林多前书 15:58', '1 Corinthians 15:58',
    '你們務要堅固，不可搖動，常常竭力多做主工。',
    '你们务要坚固，不可摇动，常常竭力多做主工。',
    'Stand firm. Let nothing move you. Always give yourselves fully to the work of the Lord.'),
  verseEntry('腓立比書 1:6', '腓立比书 1:6', 'Philippians 1:6',
    '我深信那在你們心裏動了善工的，必成全這工，直到耶穌基督的日子。',
    '我深信那在你们心里动了善工的，必成全这工，直到耶穌基督的日子。',
    'He who began a good work in you will carry it on to completion until the day of Christ Jesus.'),
  verseEntry('提摩太前書 6:6', '提摩太前书 6:6', '1 Timothy 6:6',
    '然而，敬虔加上知足的心便是大利了。',
    '然而，敬虔加上知足的心便是大利了。',
    'But godliness with contentment is great gain.'),
  verseEntry('希伯來書 4:16', '希伯来书 4:16', 'Hebrews 4:16',
    '所以，我們只管坦然無懼地來到施恩的寶座前，為要得憐恤，蒙恩惠，作隨時的幫助。',
    '所以，我们只管坦然无惧地来到施恩的宝座前，为要得怜恤，蒙恩惠，作随时的帮助。',
    'Let us then approach God’s throne of grace with confidence, so that we may receive mercy and find grace to help us in our time of need.'),
  verseEntry('希伯來書 12:2', '希伯来书 12:2', 'Hebrews 12:2',
    '仰望為我們信心創始成終的耶穌。',
    '仰望为我们信心创始成终的耶穌。',
    'Fixing our eyes on Jesus, the pioneer and perfecter of faith.'),
  verseEntry('彼得後書 3:9', '彼得后书 3:9', '2 Peter 3:9',
    '主所應許的尚未成就，有人以為他是耽延，其實不是耽延，乃是寬容你們。',
    '主所应许的尚未成就，有人以为他是耽延，其实不是耽延，乃是宽容你们。',
    'The Lord is not slow in keeping his promise, as some understand slowness. Instead he is patient with you.'),
  verseEntry('詩篇 1:2', '诗篇 1:2', 'Psalm 1:2',
    '惟喜愛耶和華的律法，晝夜思想，這人便為有福。',
    '惟喜爱耶和华的律法，昼夜思想，这人便为有福。',
    'But his delight is in the law of the LORD, and on his law he meditates day and night.'),
  verseEntry('詩篇 1:3', '诗篇 1:3', 'Psalm 1:3',
    '要像一棵樹栽在溪水旁，按時候結果子。',
    '要像一棵树栽在溪水旁，按时候结果子。',
    'He is like a tree planted by streams of water that yields its fruit in its season.'),
  verseEntry('詩篇 4:8', '诗篇 4:8', 'Psalm 4:8',
    '我必安然躺下睡覺，因為獨有你耶和華使我安然居住。',
    '我必安然躺下睡觉，因为独有你耶和华使我安然居住。',
    'In peace I will lie down and sleep, for you alone, LORD, make me dwell in safety.'),
  verseEntry('詩篇 5:3', '诗篇 5:3', 'Psalm 5:3',
    '耶和華啊，早晨你必聽我的聲音。',
    '耶和华啊，早晨你必听我的声音。',
    'In the morning, LORD, you hear my voice.'),
  verseEntry('詩篇 8:1', '诗篇 8:1', 'Psalm 8:1',
    '耶和華我們的主啊，你的名在全地何其美。',
    '耶和华我们的主啊，你的名在全地何其美。',
    'LORD, our Lord, how majestic is your name in all the earth!'),
  verseEntry('詩篇 9:10', '诗篇 9:10', 'Psalm 9:10',
    '耶和華啊，認識你名的人要倚靠你。',
    '耶和华啊，认识你名的人要倚靠你。',
    'Those who know your name trust in you.'),
  verseEntry('詩篇 13:5', '诗篇 13:5', 'Psalm 13:5',
    '但我倚靠你的慈愛，我的心因你的救恩快樂。',
    '但我倚靠你的慈爱，我的心因你的救恩快乐。',
    'But I trust in your unfailing love; my heart rejoices in your salvation.'),
  verseEntry('詩篇 16:8', '诗篇 16:8', 'Psalm 16:8',
    '我將耶和華常擺在我面前，因他在我右邊，我便不致搖動。',
    '我将耶和华常摆在我面前，因他在我右边，我便不致摇动。',
    'I keep my eyes always on the LORD. With him at my right hand, I will not be shaken.'),
  verseEntry('詩篇 16:11', '诗篇 16:11', 'Psalm 16:11',
    '在你面前有滿足的喜樂，在你右手中有永遠的福樂。',
    '在你面前有满足的喜乐，在你右手中有永远的福乐。',
    'In your presence there is fullness of joy; at your right hand are pleasures forevermore.'),
  verseEntry('詩篇 17:8', '诗篇 17:8', 'Psalm 17:8',
    '求你保護我，如同保護眼中的瞳人。',
    '求你保护我，如同保护眼中的瞳人。',
    'Keep me as the apple of your eye.'),
  verseEntry('詩篇 18:2', '诗篇 18:2', 'Psalm 18:2',
    '耶和華是我的巖石，我的山寨，我的救主。',
    '耶和华是我的岩石，我的山寨，我的救主。',
    'The LORD is my rock, my fortress and my deliverer.'),
  verseEntry('詩篇 18:30', '诗篇 18:30', 'Psalm 18:30',
    '至於神，他的道是完全的。',
    '至于神，他的道是完全的。',
    'As for God, his way is perfect.'),
  verseEntry('詩篇 20:7', '诗篇 20:7', 'Psalm 20:7',
    '有人靠車，有人靠馬，但我們要提到耶和華我們神的名。',
    '有人靠車，有人靠马，但我们要提到耶和华我们神的名。',
    'Some trust in chariots and some in horses, but we trust in the name of the LORD our God.'),
  verseEntry('詩篇 22:24', '诗篇 22:24', 'Psalm 22:24',
    '他沒有藐視憎惡受苦的人。',
    '他没有藐视憎恶受苦的人。',
    'He has not despised or scorned the suffering of the afflicted one.'),
  verseEntry('詩篇 23:2', '诗篇 23:2', 'Psalm 23:2',
    '他使我躺臥在青草地上，領我在可安歇的水邊。',
    '他使我躺卧在青草地上，领我在可安歇的水边。',
    'He makes me lie down in green pastures, he leads me beside quiet waters.'),
  verseEntry('詩篇 23:3', '诗篇 23:3', 'Psalm 23:3',
    '他使我的靈魂甦醒，為自己的名引導我走義路。',
    '他使我的灵魂苏醒，为自己的名引导我走义路。',
    'He refreshes my soul. He guides me along the right paths for his name\'s sake.'),
  verseEntry('詩篇 23:5', '诗篇 23:5', 'Psalm 23:5',
    '在我敵人面前，你為我擺設筵席。',
    '在我敌人面前，你为我摆设筵席。',
    'You prepare a table before me in the presence of my enemies.'),
  verseEntry('詩篇 24:1', '诗篇 24:1', 'Psalm 24:1',
    '地和其中所充滿的，世界和住在其間的，都屬耶和華。',
    '地和其中所充满的，世界和住在其间的，都属耶和华。',
    'The earth is the LORD\'s, and everything in it, the world, and all who live in it.'),
  verseEntry('詩篇 25:5', '诗篇 25:5', 'Psalm 25:5',
    '求你以你的真理引導我，教訓我。',
    '求你以你的真理引导我，教训我。',
    'Guide me in your truth and teach me.'),
  verseEntry('詩篇 27:4', '诗篇 27:4', 'Psalm 27:4',
    '我一生一世要住在耶和華的殿中。',
    '我一生一世要住在耶和华的殿中。',
    'That I may dwell in the house of the LORD all the days of my life.'),
  verseEntry('詩篇 28:7', '诗篇 28:7', 'Psalm 28:7',
    '耶和華是我的力量，是我的盾牌，我心裏倚靠他就得幫助。',
    '耶和华是我的力量，是我的盾牌，我心里倚靠他就得帮助。',
    'The LORD is my strength and my shield; my heart trusts in him, and he helps me.'),
  verseEntry('詩篇 29:11', '诗篇 29:11', 'Psalm 29:11',
    '耶和華必賜力量給他的百姓，耶和華必賜平安的福給他的百姓。',
    '耶和华必赐力量给他的百姓，耶和华必赐平安的福给他的百姓。',
    'The LORD gives strength to his people; the LORD blesses his people with peace.'),
  verseEntry('詩篇 30:5', '诗篇 30:5', 'Psalm 30:5',
    '一宿雖然有哭泣，早晨便必歡呼。',
    '一宿虽然有哭泣，早晨便必欢呼。',
    'Weeping may stay for the night, but rejoicing comes in the morning.'),
  verseEntry('詩篇 31:14', '诗篇 31:14', 'Psalm 31:14',
    '耶和華啊，我仍舊倚靠你，我說：你是我的神。',
    '耶和华啊，我仍旧倚靠你，我说：你是我的神。',
    'But I trust in you, LORD; I say, You are my God.'),
  verseEntry('詩篇 32:7', '诗篇 32:7', 'Psalm 32:7',
    '你是我藏身之處，你必保佑我脫離苦難。',
    '你是我藏身之处，你必保佑我脱离苦难。',
    'You are my hiding place; you will protect me from trouble.'),
  verseEntry('詩篇 33:4', '诗篇 33:4', 'Psalm 33:4',
    '耶和華的言語正直，凡他所做的盡都誠實。',
    '耶和华的言语正直，凡他所做的尽都诚实。',
    'For the word of the LORD is right and true; he is faithful in all he does.'),
  verseEntry('詩篇 33:18', '诗篇 33:18', 'Psalm 33:18',
    '耶和華的眼目看顧敬畏他的人和仰望他慈愛的人。',
    '耶和华的眼目看顾敬畏他的人和仰望他慈爱的人。',
    'The eyes of the LORD are on those who fear him, on those whose hope is in his unfailing love.'),
  verseEntry('詩篇 34:10', '诗篇 34:10', 'Psalm 34:10',
    '尋求耶和華的甚麼好處都不缺。',
    '寻求耶和华的什么好处都不缺。',
    'Those who seek the LORD lack no good thing.'),
  verseEntry('詩篇 34:19', '诗篇 34:19', 'Psalm 34:19',
    '義人多有苦難，但耶和華救他脫離這一切。',
    '义人多有苦难，但耶和华救他脱离这一切。',
    'The righteous person may have many troubles, but the LORD delivers him from them all.'),
  verseEntry('詩篇 36:7', '诗篇 36:7', 'Psalm 36:7',
    '神啊，你的慈愛何其寶貴，世人投靠在你翅膀的蔭下。',
    '神啊，你的慈爱何其宝贵，世人投靠在你翅膀的荫下。',
    'How priceless is your unfailing love, O God! People take refuge in the shadow of your wings.'),
  verseEntry('詩篇 37:23', '诗篇 37:23', 'Psalm 37:23',
    '義人的腳步被耶和華立定，他的道路，耶和華也喜愛。',
    '义人的脚步被耶和华立定，他的道路，耶和华也喜爱。',
    'The LORD makes firm the steps of the one who delights in him.'),
  verseEntry('詩篇 37:39', '诗篇 37:39', 'Psalm 37:39',
    '但義人得救是由於耶和華，他在患難時作他們的營寨。',
    '但义人得救是由于耶和华，他在患难时作他们的营寨。',
    'The salvation of the righteous comes from the LORD; he is their stronghold in time of trouble.'),
  verseEntry('詩篇 40:2', '诗篇 40:2', 'Psalm 40:2',
    '他從禍坑裏，從淤泥中，把我拉上來。',
    '他从祸坑里，从淤泥中，把我拉上来。',
    'He lifted me out of the slimy pit, out of the mud and mire.'),
  verseEntry('詩篇 40:4', '诗篇 40:4', 'Psalm 40:4',
    '那倚靠耶和華的，這人便為有福。',
    '那倚靠耶和华的，这人便为有福。',
    'Blessed is the one who trusts in the LORD.'),
  verseEntry('詩篇 41:3', '诗篇 41:3', 'Psalm 41:3',
    '他病重在榻，耶和華必扶持他。',
    '他病重在榻，耶和华必扶持他。',
    'The LORD sustains them on their sickbed.'),
  verseEntry('詩篇 42:1', '诗篇 42:1', 'Psalm 42:1',
    '神啊，我的心切慕你，如鹿切慕溪水。',
    '神啊，我的心切慕你，如鹿切慕溪水。',
    'As the deer pants for streams of water, so my soul pants for you, my God.'),
  verseEntry('詩篇 42:8', '诗篇 42:8', 'Psalm 42:8',
    '白晝，耶和華必向我施慈愛；黑夜，我要歌頌禱告賜我生命的神。',
    '白昼，耶和华必向我施慈爱；黑夜，我要歌颂祷告赐我生命的神。',
    'By day the LORD directs his love, at night his song is with me.'),
  verseEntry('詩篇 43:3', '诗篇 43:3', 'Psalm 43:3',
    '求你發出你的亮光和真實，好引導我。',
    '求你发出你的亮光和真实，好引导我。',
    'Send me your light and your faithful care, let them lead me.'),
  verseEntry('詩篇 46:5', '诗篇 46:5', 'Psalm 46:5',
    '神在其中，城必不動搖。',
    '神在其中，城必不动摇。',
    'God is within her, she will not fall.'),
  verseEntry('詩篇 47:1', '诗篇 47:1', 'Psalm 47:1',
    '萬民哪，你們都要拍掌，要用誇勝的聲音向神呼喊。',
    '万民哪，你们都要拍掌，要用夸胜的声音向神呼喊。',
    'Clap your hands, all you nations; shout to God with cries of joy.'),
  verseEntry('詩篇 48:14', '诗篇 48:14', 'Psalm 48:14',
    '因為這神永永遠遠為我們的神，他必作我們引路的，直到死時。',
    '因为这神永永远远为我们的神，他必作我们引路的，直到死时。',
    'For this God is our God for ever and ever; he will be our guide even to the end.'),
  verseEntry('詩篇 50:15', '诗篇 50:15', 'Psalm 50:15',
    '並要在患難之日求告我，我必搭救你，你也要榮耀我。',
    '并要在患难之日求告我，我必搭救你，你也要荣耀我。',
    'Call on me in the day of trouble; I will deliver you, and you will honour me.'),
  verseEntry('詩篇 51:12', '诗篇 51:12', 'Psalm 51:12',
    '求你使我仍得救恩之樂，賜我樂意的靈扶持我。',
    '求你使我仍得救恩之乐，赐我乐意的灵扶持我。',
    'Restore to me the joy of your salvation and grant me a willing spirit, to sustain me.'),
  verseEntry('詩篇 52:8', '诗篇 52:8', 'Psalm 52:8',
    '我永永遠遠倚靠神的慈愛。',
    '我永永远远倚靠神的慈爱。',
    'I trust in God\'s unfailing love for ever and ever.'),
  verseEntry('詩篇 54:4', '诗篇 54:4', 'Psalm 54:4',
    '神是幫助我的，是扶持我命的。',
    '神是帮助我的，是扶持我命的。',
    'Surely God is my help; the Lord is the one who sustains me.'),
  verseEntry('詩篇 56:11', '诗篇 56:11', 'Psalm 56:11',
    '我倚靠神，必不懼怕，人能把我怎麼樣呢。',
    '我倚靠神，必不惧怕，人能把我怎么样呢。',
    'In God I trust and am not afraid. What can man do to me?'),
  verseEntry('詩篇 57:1', '诗篇 57:1', 'Psalm 57:1',
    '我要投靠在你翅膀的蔭下，等到災害過去。',
    '我要投靠在你翅膀的荫下，等到灾害过去。',
    'I will take refuge in the shadow of your wings until the disaster has passed.'),
  verseEntry('詩篇 59:16', '诗篇 59:16', 'Psalm 59:16',
    '但我要歌頌你的力量，早晨要高唱你的慈愛。',
    '但我要歌颂你的力量，早晨要高唱你的慈爱。',
    'But I will sing of your strength, in the morning I will sing of your love.'),
  verseEntry('詩篇 60:12', '诗篇 60:12', 'Psalm 60:12',
    '我們倚靠神才得施展大能。',
    '我们倚靠神才得施展大能。',
    'With God we will gain the victory.'),
  verseEntry('詩篇 61:2', '诗篇 61:2', 'Psalm 61:2',
    '我心裏發昏的時候，我要從地極求告你，求你領我到那比我更高的磐石。',
    '我心里发昏的时候，我要从地极求告你，求你领我到那比我更高的磐石。',
    'When my heart is overwhelmed, lead me to the rock that is higher than I.'),
  verseEntry('詩篇 62:2', '诗篇 62:2', 'Psalm 62:2',
    '惟獨他是我的磐石，我的拯救，他是我的高臺，我必不很動搖。',
    '惟独他是我的磐石，我的拯救，他是我的高台，我必不很动摇。',
    'Truly he is my rock and my salvation; he is my fortress, I will never be shaken.'),
  verseEntry('詩篇 62:8', '诗篇 62:8', 'Psalm 62:8',
    '你們眾民當時時倚靠他，在他面前傾心吐意。',
    '你们众民当时时倚靠他，在他面前倾心吐意。',
    'Trust in him at all times, you people; pour out your hearts to him.'),
  verseEntry('詩篇 63:1', '诗篇 63:1', 'Psalm 63:1',
    '神啊，你是我的神，我要切切地尋求你。',
    '神啊，你是我的神，我要切切地寻求你。',
    'You, God, are my God, earnestly I seek you.'),
  verseEntry('詩篇 65:4', '诗篇 65:4', 'Psalm 65:4',
    '你所揀選、使他親近你、住在你院中的，這人便為有福。',
    '你所拣选、使他亲近你、住在你院中的，这人便为有福。',
    'Blessed are those you choose and bring near to live in your courts.'),
  verseEntry('詩篇 66:20', '诗篇 66:20', 'Psalm 66:20',
    '神是應當稱頌的，他並沒有推卻我的禱告，也沒有叫他的慈愛離開我。',
    '神是应当称颂的，他并没有推却我的祷告，也没有叫他的慈爱离开我。',
    'Praise be to God, who has not rejected my prayer or withheld his love from me.'),
  verseEntry('詩篇 68:19', '诗篇 68:19', 'Psalm 68:19',
    '天天背負我們重擔的主，就是拯救我們的神，是應當稱頌的。',
    '天天背负我们重担的主，就是拯救我们的神，是应当称颂的。',
    'Praise be to the Lord, to God our Saviour, who daily bears our burdens.'),
  verseEntry('詩篇 70:4', '诗篇 70:4', 'Psalm 70:4',
    '願一切尋求你的，因你高興歡喜。',
    '愿一切寻求你的，因你高兴欢喜。',
    'May all who seek you rejoice and be glad in you.'),
  verseEntry('詩篇 71:14', '诗篇 71:14', 'Psalm 71:14',
    '我卻要常常盼望，並要越發讚美你。',
    '我却要常常盼望，并要越发赞美你。',
    'As for me, I will always have hope; I will praise you more and more.'),
  verseEntry('詩篇 72:18', '诗篇 72:18', 'Psalm 72:18',
    '獨行奇事的耶和華以色列的神是應當稱頌的。',
    '独行奇事的耶和华以色列的神是应当称颂的。',
    'Praise be to the LORD God, the God of Israel, who alone does marvellous deeds.'),
  verseEntry('詩篇 73:28', '诗篇 73:28', 'Psalm 73:28',
    '但我親近神是與我有益，我以主耶和華為我的避難所。',
    '但我亲近神是与我有益，我以主耶和华为我的避难所。',
    'But as for me, it is good to be near God. I have made the Sovereign LORD my refuge.'),
  verseEntry('詩篇 77:14', '诗篇 77:14', 'Psalm 77:14',
    '你是行奇事的神，你曾在列邦中彰顯你的能力。',
    '你是行奇事的神，你曾在列邦中彰显你的能力。',
    'You are the God who performs miracles; you display your power among the peoples.'),
  verseEntry('詩篇 80:3', '诗篇 80:3', 'Psalm 80:3',
    '神啊，求你使我們回轉，使你的臉發光，我們便要得救。',
    '神啊，求你使我们回转，使你的脸发光，我们便要得救。',
    'Restore us, O God; make your face shine on us, that we may be saved.'),
  verseEntry('詩篇 81:10', '诗篇 81:10', 'Psalm 81:10',
    '你要大大張口，我就給你充滿。',
    '你要大大张口，我就给你充满。',
    'Open wide your mouth and I will fill it.'),
  verseEntry('詩篇 84:10', '诗篇 84:10', 'Psalm 84:10',
    '在你的院宇住一日，勝似在別處住千日。',
    '在你的院宇住一日，胜似在别处住千日。',
    'Better is one day in your courts than a thousand elsewhere.'),
  verseEntry('詩篇 86:5', '诗篇 86:5', 'Psalm 86:5',
    '主啊，你本為良善，樂意饒恕人。',
    '主啊，你本为良善，乐意饶恕人。',
    'You, Lord, are forgiving and good, abounding in love to all who call to you.'),
  verseEntry('詩篇 86:11', '诗篇 86:11', 'Psalm 86:11',
    '耶和華啊，求你將你的道指教我，我要照你的真理行。',
    '耶和华啊，求你将你的道指教我，我要照你的真理行。',
    'Teach me your way, LORD, that I may rely on your faithfulness.'),
  verseEntry('詩篇 89:1', '诗篇 89:1', 'Psalm 89:1',
    '我要歌唱耶和華的慈愛，直到永遠。',
    '我要歌唱耶和华的慈爱，直到永远。',
    'I will sing of the LORD\'s great love for ever.'),
  verseEntry('詩篇 90:14', '诗篇 90:14', 'Psalm 90:14',
    '求你使我們早早飽得你的慈愛，好叫我們一生一世歡呼喜樂。',
    '求你使我们早早饱得你的慈爱，好叫我们一生一世欢呼喜乐。',
    'Satisfy us in the morning with your unfailing love, that we may sing for joy all our days.'),
  verseEntry('詩篇 90:17', '诗篇 90:17', 'Psalm 90:17',
    '願主我們神的榮美歸於我們身上。',
    '愿主我们神的荣美归于我们身上。',
    'May the favour of the Lord our God rest on us.'),
  verseEntry('詩篇 91:2', '诗篇 91:2', 'Psalm 91:2',
    '我要論到耶和華說：他是我的避難所，是我的山寨。',
    '我要论到耶和华说：他是我的避难所，是我的山寨。',
    'I will say of the LORD, He is my refuge and my fortress, my God, in whom I trust.'),
  verseEntry('詩篇 91:4', '诗篇 91:4', 'Psalm 91:4',
    '他必用自己的翎毛遮蔽你，你要投靠在他的翅膀底下。',
    '他必用自己的翎毛遮蔽你，你要投靠在他的翅膀底下。',
    'He will cover you with his feathers, and under his wings you will find refuge.'),
  verseEntry('詩篇 91:14', '诗篇 91:14', 'Psalm 91:14',
    '神說：因為他專心愛我，我就要搭救他。',
    '神说：因为他专心爱我，我就要搭救他。',
    'Because he loves me, says the LORD, I will rescue him.'),
  verseEntry('詩篇 92:2', '诗篇 92:2', 'Psalm 92:2',
    '早晨傳揚你的慈愛，每夜傳揚你的信實。',
    '早晨传扬你的慈爱，每夜传扬你的信实。',
    'Proclaiming your love in the morning and your faithfulness at night.'),
  verseEntry('詩篇 92:12', '诗篇 92:12', 'Psalm 92:12',
    '義人要發旺如棕樹，生長如黎巴嫩的香柏樹。',
    '义人要发旺如棕树，生长如黎巴嫩的香柏树。',
    'The righteous will flourish like a palm tree, they will grow like a cedar of Lebanon.'),
  verseEntry('詩篇 94:18', '诗篇 94:18', 'Psalm 94:18',
    '我正說我失了腳，耶和華啊，那時你的慈愛扶助我。',
    '我正说我失了脚，耶和华啊，那时你的慈爱扶助我。',
    'When I said, My foot is slipping, your unfailing love, LORD, supported me.'),
  verseEntry('詩篇 95:1', '诗篇 95:1', 'Psalm 95:1',
    '來啊，我們要向耶和華歌唱，向拯救我們的磐石歡呼。',
    '来啊，我们要向耶和华歌唱，向拯救我们的磐石欢呼。',
    'Come, let us sing for joy to the LORD; let us shout aloud to the Rock of our salvation.'),
  verseEntry('詩篇 97:11', '诗篇 97:11', 'Psalm 97:11',
    '散布亮光是為義人，預備喜樂是為正直人。',
    '散布亮光是为义人，预备喜乐是为正直人。',
    'Light shines on the righteous and joy on the upright in heart.'),
  verseEntry('詩篇 98:1', '诗篇 98:1', 'Psalm 98:1',
    '你們要向耶和華唱新歌，因為他行過奇妙的事。',
    '你们要向耶和华唱新歌，因为他行过奇妙的事。',
    'Sing to the LORD a new song, for he has done marvellous things.'),
  verseEntry('詩篇 100:2', '诗篇 100:2', 'Psalm 100:2',
    '你們當樂意事奉耶和華，當來向他歌唱。',
    '你们当乐意事奉耶和华，当来向他歌唱。',
    'Worship the LORD with gladness; come before him with joyful songs.'),
  verseEntry('詩篇 100:3', '诗篇 100:3', 'Psalm 100:3',
    '你們當曉得耶和華是神，我們是他造的，也是屬他的。',
    '你们当晓得耶和华是神，我们是他造的，也是属他的。',
    'Know that the LORD is God. It is he who made us, and we are his.'),
  verseEntry('詩篇 100:4', '诗篇 100:4', 'Psalm 100:4',
    '當稱謝進入他的門，當讚美進入他的院。',
    '当称谢进入他的门，当赞美进入他的院。',
    'Enter his gates with thanksgiving and his courts with praise.'),
  verseEntry('詩篇 102:27', '诗篇 102:27', 'Psalm 102:27',
    '惟有你永不改變，你的年數沒有窮盡。',
    '惟有你永不改变，你的年数没有穷尽。',
    'But you remain the same, and your years will never end.'),
  verseEntry('詩篇 103:1', '诗篇 103:1', 'Psalm 103:1',
    '我的心哪，你要稱頌耶和華，凡在我裏面的，也要稱頌他的聖名。',
    '我的心哪，你要称颂耶和华，凡在我里面的，也要称颂他的圣名。',
    'Praise the LORD, my soul; all my inmost being, praise his holy name.'),
  verseEntry('詩篇 103:12', '诗篇 103:12', 'Psalm 103:12',
    '東離西有多遠，他叫我們的過犯離我們也有多遠。',
    '东离西有多远，他叫我们的过犯离我们也有多远。',
    'As far as the east is from the west, so far has he removed our transgressions from us.'),
  verseEntry('詩篇 103:17', '诗篇 103:17', 'Psalm 103:17',
    '但耶和華的慈愛歸於敬畏他的人，從亙古到永遠。',
    '但耶和华的慈爱归于敬畏他的人，从亘古到永远。',
    'From everlasting to everlasting the LORD\'s love is with those who fear him.'),
  verseEntry('箴言 1:7', '箴言 1:7', 'Proverbs 1:7',
    '敬畏耶和華是知識的開端。',
    '敬畏耶和华是知识的开端。',
    'The fear of the LORD is the beginning of knowledge.'),
  verseEntry('箴言 2:6', '箴言 2:6', 'Proverbs 2:6',
    '因為耶和華賜人智慧，知識和聰明都由他口而出。',
    '因为耶和华赐人智慧，知识和聪明都由他口而出。',
    'For the LORD gives wisdom; from his mouth come knowledge and understanding.'),
  verseEntry('箴言 3:1', '箴言 3:1', 'Proverbs 3:1',
    '我兒，不要忘記我的法則，你心要謹守我的誡命。',
    '我儿，不要忘记我的法则，你心要谨守我的诫命。',
    'My son, do not forget my teaching, but keep my commands in your heart.'),
  verseEntry('箴言 3:3', '箴言 3:3', 'Proverbs 3:3',
    '不可使慈愛、誠實離開你，要繫在你頸項上，刻在你心版上。',
    '不可使慈爱、诚实离开你，要系在你颈項上，刻在你心版上。',
    'Let love and faithfulness never leave you; bind them round your neck, write them on the tablet of your heart.'),
  verseEntry('箴言 3:12', '箴言 3:12', 'Proverbs 3:12',
    '因為耶和華所愛的，他必責備。',
    '因为耶和华所爱的，他必责备。',
    'The LORD disciplines those he loves.'),
  verseEntry('箴言 3:24', '箴言 3:24', 'Proverbs 3:24',
    '你躺下，必不懼怕，你躺臥，睡得香甜。',
    '你躺下，必不惧怕，你躺卧，睡得香甜。',
    'When you lie down, you will not be afraid; when you lie down, your sleep will be sweet.'),
  verseEntry('箴言 4:18', '箴言 4:18', 'Proverbs 4:18',
    '但義人的路好像黎明的光，越照越明，直到日午。',
    '但义人的路好像黎明的光，越照越明，直到日午。',
    'The path of the righteous is like the morning sun, shining ever brighter till the full light of day.'),
  verseEntry('箴言 8:35', '箴言 8:35', 'Proverbs 8:35',
    '因為尋得我的，就尋得生命，也必蒙耶和華的恩惠。',
    '因为寻得我的，就寻得生命，也必蒙耶和华的恩惠。',
    'For those who find me find life and receive favour from the LORD.'),
  verseEntry('箴言 10:12', '箴言 10:12', 'Proverbs 10:12',
    '愛能遮掩一切過錯。',
    '爱能遮掩一切过错。',
    'Love covers over all wrongs.'),
  verseEntry('箴言 11:25', '箴言 11:25', 'Proverbs 11:25',
    '好施捨的必得豐裕，滋潤人的必得滋潤。',
    '好施舍的必得丰裕，滋润人的必得滋润。',
    'A generous person will prosper; whoever refreshes others will be refreshed.'),
  verseEntry('箴言 12:18', '箴言 12:18', 'Proverbs 12:18',
    '智慧人的舌頭卻為醫人的良藥。',
    '智慧人的舌头却为医人的良药。',
    'The tongue of the wise brings healing.'),
  verseEntry('箴言 14:30', '箴言 14:30', 'Proverbs 14:30',
    '心中安靜是肉體的生命。',
    '心中安静是肉体的生命。',
    'A heart at peace gives life to the body.'),
  verseEntry('箴言 15:13', '箴言 15:13', 'Proverbs 15:13',
    '心中喜樂，面帶笑容。',
    '心中喜乐，面带笑容。',
    'A happy heart makes the face cheerful.'),
  verseEntry('箴言 16:24', '箴言 16:24', 'Proverbs 16:24',
    '良言如同蜂房，使心覺甘甜，使骨得醫治。',
    '良言如同蜂房，使心觉甘甜，使骨得医治。',
    'Gracious words are a honeycomb, sweet to the soul and healing to the bones.'),
  verseEntry('箴言 18:24', '箴言 18:24', 'Proverbs 18:24',
    '但有一朋友比弟兄更親密。',
    '但有一朋友比弟兄更亲密。',
    'But there is a friend who sticks closer than a brother.'),
  verseEntry('箴言 20:24', '箴言 20:24', 'Proverbs 20:24',
    '人的腳步為耶和華所定。',
    '人的脚步为耶和华所定。',
    'A person\'s steps are directed by the LORD.'),
  verseEntry('箴言 21:31', '箴言 21:31', 'Proverbs 21:31',
    '馬是為打仗之日預備的，得勝乃在乎耶和華。',
    '马是为打仗之日预备的，得胜乃在乎耶和华。',
    'The horse is made ready for the day of battle, but victory rests with the LORD.'),
  verseEntry('箴言 22:1', '箴言 22:1', 'Proverbs 22:1',
    '美名勝過大財，恩寵強如金銀。',
    '美名胜过大财，恩宠强如金银。',
    'A good name is more desirable than great riches.'),
  verseEntry('箴言 23:18', '箴言 23:18', 'Proverbs 23:18',
    '因為至終必有善報，你的指望也不致斷絕。',
    '因为至终必有善报，你的指望也不致断绝。',
    'There is surely a future hope for you, and your hope will not be cut off.'),
  verseEntry('箴言 24:16', '箴言 24:16', 'Proverbs 24:16',
    '義人雖七次跌倒，仍必興起。',
    '义人虽七次跌倒，仍必兴起。',
    'Though the righteous fall seven times, they rise again.'),
  verseEntry('箴言 25:11', '箴言 25:11', 'Proverbs 25:11',
    '一句話說得合宜，就如金蘋果在銀網子裏。',
    '一句话说得合宜，就如金苹果在银网子里。',
    'Like apples of gold in settings of silver is a ruling rightly given.'),
  verseEntry('箴言 27:9', '箴言 27:9', 'Proverbs 27:9',
    '膏油與香料使人心喜悅，朋友誠實的勸教也是如此甘美。',
    '膏油与香料使人心喜悦，朋友诚实的劝教也是如此甘美。',
    'Perfume and incense bring joy to the heart, and the pleasantness of a friend springs from their heartfelt advice.'),
  verseEntry('箴言 28:1', '箴言 28:1', 'Proverbs 28:1',
    '義人卻膽壯像獅子。',
    '义人却胆壮像狮子。',
    'The righteous are as bold as a lion.'),
  verseEntry('箴言 29:25', '箴言 29:25', 'Proverbs 29:25',
    '惟有倚靠耶和華的，必得安穩。',
    '惟有倚靠耶和华的，必得安稳。',
    'Whoever trusts in the LORD is kept safe.'),
  verseEntry('箴言 31:25', '箴言 31:25', 'Proverbs 31:25',
    '能力和威儀是她的衣服，她想到日後的景況就喜笑。',
    '能力和威仪是她的衣服，她想到日后的景况就喜笑。',
    'She is clothed with strength and dignity; she can laugh at the days to come.'),
  verseEntry('以賽亞書 2:5', '以赛亚书 2:5', 'Isaiah 2:5',
    '雅各家啊，來吧，我們在耶和華的光明中行走。',
    '雅各家啊，来吧，我们在耶和华的光明中行走。',
    'Come, let us walk in the light of the LORD.'),
  verseEntry('以賽亞書 6:8', '以赛亚书 6:8', 'Isaiah 6:8',
    '我說：我在這裏，請差遣我。',
    '我说：我在这里，请差遣我。',
    'Then I said, Here am I. Send me!'),
  verseEntry('以賽亞書 12:3', '以赛亚书 12:3', 'Isaiah 12:3',
    '所以你們必從救恩的泉源歡然取水。',
    '所以你们必从救恩的泉源欢然取水。',
    'With joy you will draw water from the wells of salvation.'),
  verseEntry('以賽亞書 26:4', '以赛亚书 26:4', 'Isaiah 26:4',
    '你們當倚靠耶和華直到永遠，因為耶和華是永久的磐石。',
    '你们当倚靠耶和华直到永远，因为耶和华是永久的磐石。',
    'Trust in the LORD for ever, for the LORD himself is the Rock eternal.'),
  verseEntry('以賽亞書 32:17', '以赛亚书 32:17', 'Isaiah 32:17',
    '公義的果效必是平安。',
    '公义的果效必是平安。',
    'The fruit of that righteousness will be peace.'),
  verseEntry('以賽亞書 35:4', '以赛亚书 35:4', 'Isaiah 35:4',
    '你們心裏懼怕的人要剛強，不要懼怕。',
    '你们心里惧怕的人要刚强，不要惧怕。',
    'Say to those with fearful hearts, Be strong, do not fear.'),
  verseEntry('以賽亞書 35:10', '以赛亚书 35:10', 'Isaiah 35:10',
    '耶和華救贖的民必歸回，歌唱來到錫安，永樂必歸到他們的頭上。',
    '耶和华救赎的民必归回，歌唱来到锡安，永乐必归到他们的头上。',
    'Those the LORD has rescued will return. They will enter Zion with singing; everlasting joy will crown their heads.'),
  verseEntry('以賽亞書 40:11', '以赛亚书 40:11', 'Isaiah 40:11',
    '他必像牧人牧養自己的羊群，用膀臂聚集羊羔抱在懷中。',
    '他必像牧人牧养自己的羊群，用膀臂聚集羊羔抱在怀中。',
    'He tends his flock like a shepherd: He gathers the lambs in his arms.'),
  verseEntry('耶利米書 1:5', '耶利米书 1:5', 'Jeremiah 1:5',
    '我未將你造在腹中，我已曉得你。',
    '我未将你造在腹中，我已晓得你。',
    'Before I formed you in the womb I knew you.'),
  verseEntry('耶利米書 17:14', '耶利米书 17:14', 'Jeremiah 17:14',
    '耶和華啊，求你醫治我，我便痊癒，拯救我，我便得救。',
    '耶和华啊，求你医治我，我便痊癒，拯救我，我便得救。',
    'Heal me, LORD, and I will be healed; save me and I will be saved.'),
  verseEntry('耶利米書 32:27', '耶利米书 32:27', 'Jeremiah 32:27',
    '我是耶和華，是凡有血氣者的神，豈有我難成的事嗎。',
    '我是耶和华，是凡有血气者的神，岂有我难成的事吗。',
    'I am the LORD, the God of all mankind. Is anything too hard for me?'),
  verseEntry('耶利米哀歌 3:25', '耶利米哀歌 3:25', 'Lamentations 3:25',
    '凡等候耶和華，心裏尋求他的，耶和華必施恩給他。',
    '凡等候耶和华，心里寻求他的，耶和华必施恩给他。',
    'The LORD is good to those whose hope is in him, to the one who seeks him.'),
  verseEntry('以西結書 36:26', '以西结书 36:26', 'Ezekiel 36:26',
    '我也要賜給你們一個新心，將新靈放在你們裏面。',
    '我也要赐给你们一个新心，将新灵放在你们里面。',
    'I will give you a new heart and put a new spirit in you.'),
  verseEntry('但以理書 3:17', '但以理书 3:17', 'Daniel 3:17',
    '我們所事奉的神能將我們從烈火的窯中救出來。',
    '我们所事奉的神能将我们从烈火的窑中救出来。',
    'The God we serve is able to deliver us from the blazing furnace.'),
  verseEntry('彌迦書 7:7', '弥迦书 7:7', 'Micah 7:7',
    '至於我，我要仰望耶和華，要等候那救我的神。',
    '至于我，我要仰望耶和华，要等候那救我的神。',
    'But as for me, I watch in hope for the LORD, I wait for God my Saviour.'),
  verseEntry('那鴻書 1:7', '那鸿书 1:7', 'Nahum 1:7',
    '耶和華本為善，在患難的日子為人的保障。',
    '耶和华本为善，在患难的日子为人的保障。',
    'The LORD is good, a refuge in times of trouble.'),
  verseEntry('哈巴谷書 3:18', '哈巴谷书 3:18', 'Habakkuk 3:18',
    '然而，我要因耶和華歡欣，因救我的神喜樂。',
    '然而，我要因耶和华欢欣，因救我的神喜乐。',
    'Yet I will rejoice in the LORD, I will be joyful in God my Saviour.'),
  verseEntry('哈該書 2:9', '哈该书 2:9', 'Haggai 2:9',
    '這殿後來的榮耀必大過先前的榮耀。',
    '这殿后来的荣耀必大过先前的荣耀。',
    'The glory of this present house will be greater than the glory of the former house.'),
  verseEntry('撒迦利亞書 9:9', '撒迦利亚书 9:9', 'Zechariah 9:9',
    '看哪，你的王來到你這裏，他是公義的，並且施行拯救。',
    '看哪，你的王来到你这里，他是公义的，并且施行拯救。',
    'See, your king comes to you, righteous and victorious.'),
  verseEntry('瑪拉基書 4:2', '玛拉基书 4:2', 'Malachi 4:2',
    '但向你們敬畏我名的人必有公義的日頭出現，其光線有醫治之能。',
    '但向你们敬畏我名的人必有公义的日头出现，其光线有医治之能。',
    'But for you who revere my name, the sun of righteousness will rise with healing in its rays.'),
  verseEntry('創世記 1:27', '创世记 1:27', 'Genesis 1:27',
    '神就照着自己的形像造人。',
    '神就照着自己的形像造人。',
    'So God created mankind in his own image.'),
  verseEntry('創世記 50:20', '创世记 50:20', 'Genesis 50:20',
    '從前你們的意思是要害我，但神的意思原是好的。',
    '从前你们的意思是要害我，但神的意思原是好的。',
    'You intended to harm me, but God intended it for good.'),
  verseEntry('出埃及記 15:2', '出埃及记 15:2', 'Exodus 15:2',
    '耶和華是我的力量，我的詩歌，也成了我的拯救。',
    '耶和华是我的力量，我的诗歌，也成了我的拯救。',
    'The LORD is my strength and my defence; he has become my salvation.'),
  verseEntry('出埃及記 33:14', '出埃及记 33:14', 'Exodus 33:14',
    '耶和華說：我必親自和你同去，使你得安息。',
    '耶和华说：我必亲自和你同去，使你得安息。',
    'My Presence will go with you, and I will give you rest.'),
  verseEntry('利未記 19:18', '利未记 19:18', 'Leviticus 19:18',
    '要愛人如己，我是耶和華。',
    '要爱人如己，我是耶和华。',
    'Love your neighbour as yourself. I am the LORD.'),
  verseEntry('民數記 14:18', '民数记 14:18', 'Numbers 14:18',
    '耶和華不輕易發怒，並有豐盛的慈愛。',
    '耶和华不轻易发怒，并有丰盛的慈爱。',
    'The LORD is slow to anger, abounding in love.'),
  verseEntry('申命記 6:5', '申命记 6:5', 'Deuteronomy 6:5',
    '你要盡心、盡性、盡力愛耶和華你的神。',
    '你要尽心、尽性、尽力爱耶和华你的神。',
    'Love the LORD your God with all your heart and with all your soul and with all your strength.'),
  verseEntry('申命記 33:27', '申命记 33:27', 'Deuteronomy 33:27',
    '永生的神是你的居所，他永久的膀臂在你以下。',
    '永生的神是你的居所，他永久的膀臂在你以下。',
    'The eternal God is your refuge, and underneath are the everlasting arms.'),
  verseEntry('約書亞記 1:5', '约书亚记 1:5', 'Joshua 1:5',
    '我必不撇下你，也不丟棄你。',
    '我必不撇下你，也不丢弃你。',
    'I will never leave you nor forsake you.'),
  verseEntry('路得記 1:16', '路得记 1:16', 'Ruth 1:16',
    '你的國就是我的國，你的神就是我的神。',
    '你的国就是我的国，你的神就是我的神。',
    'Your people will be my people and your God my God.'),
  verseEntry('撒母耳記上 16:7', '撒母耳记上 16:7', '1 Samuel 16:7',
    '因為耶和華是看內心。',
    '因为耶和华是看内心。',
    'The LORD looks at the heart.'),
  verseEntry('撒母耳記下 22:31', '撒母耳记下 22:31', '2 Samuel 22:31',
    '至於神，他的道是完全的，耶和華的話是煉淨的。',
    '至于神，他的道是完全的，耶和华的话是炼净的。',
    'As for God, his way is perfect: The LORD\'s word is flawless.'),
  verseEntry('列王紀上 8:56', '列王纪上 8:56', '1 Kings 8:56',
    '耶和華是應當稱頌的，因為他照着一切所應許的賜平安給他的民以色列人。',
    '耶和华是应当称颂的，因为他照着一切所应许的赐平安给他的民以色列人。',
    'Praise be to the LORD, who has given rest to his people Israel just as he promised.'),
  verseEntry('歷代志上 16:11', '历代志上 16:11', '1 Chronicles 16:11',
    '要尋求耶和華與他的能力，時常尋求他的面。',
    '要寻求耶和华与他的能力，时常寻求他的面。',
    'Look to the LORD and his strength; seek his face always.'),
  verseEntry('歷代志下 20:15', '历代志下 20:15', '2 Chronicles 20:15',
    '因為勝敗不在乎你們，乃在乎神。',
    '因为胜败不在乎你们，乃在乎神。',
    'For the battle is not yours, but God\'s.'),
  verseEntry('馬太福音 5:3', '马太福音 5:3', 'Matthew 5:3',
    '虛心的人有福了，因為天國是他們的。',
    '虚心的人有福了，因为天国是他们的。',
    'Blessed are the poor in spirit, for theirs is the kingdom of heaven.'),
  verseEntry('馬太福音 5:14', '马太福音 5:14', 'Matthew 5:14',
    '你們是世上的光。',
    '你们是世上的光。',
    'You are the light of the world.'),
  verseEntry('馬太福音 6:21', '马太福音 6:21', 'Matthew 6:21',
    '因為你的財寶在哪裏，你的心也在那裏。',
    '因为你的财宝在哪里，你的心也在那里。',
    'For where your treasure is, there your heart will be also.'),
  verseEntry('馬太福音 7:12', '马太福音 7:12', 'Matthew 7:12',
    '你們願意人怎樣待你們，你們也要怎樣待人。',
    '你们愿意人怎样待你们，你们也要怎样待人。',
    'So in everything, do to others what you would have them do to you.'),
  verseEntry('馬太福音 18:20', '马太福音 18:20', 'Matthew 18:20',
    '因為無論在哪裏，有兩三個人奉我的名聚會，那裏就有我在他們中間。',
    '因为无论在哪里，有两三个人奉我的名聚会，那里就有我在他们中间。',
    'For where two or three gather in my name, there am I with them.'),
  verseEntry('馬太福音 22:37', '马太福音 22:37', 'Matthew 22:37',
    '你要盡心、盡性、盡意愛主你的神。',
    '你要尽心、尽性、尽意爱主你的神。',
    'Love the Lord your God with all your heart and with all your soul and with all your mind.'),
  verseEntry('馬可福音 9:23', '马可福音 9:23', 'Mark 9:23',
    '你若能信，在信的人，凡事都能。',
    '你若能信，在信的人，凡事都能。',
    'Everything is possible for one who believes.'),
  verseEntry('馬可福音 10:45', '马可福音 10:45', 'Mark 10:45',
    '人子來，並不是要受人的服事，乃是要服事人。',
    '人子来，并不是要受人的服事，乃是要服事人。',
    'For even the Son of Man did not come to be served, but to serve.'),
  verseEntry('路加福音 11:9', '路加福音 11:9', 'Luke 11:9',
    '你們祈求，就給你們；尋找，就尋見；叩門，就給你們開門。',
    '你们祈求，就给你们；寻找，就寻見；叩门，就给你们开门。',
    'Ask and it will be given to you; seek and you will find; knock and the door will be opened to you.'),
  verseEntry('路加福音 15:7', '路加福音 15:7', 'Luke 15:7',
    '一個罪人悔改，在天上也要這樣為他歡喜。',
    '一个罪人悔改，在天上也要这样为他欢喜。',
    'There will be more rejoicing in heaven over one sinner who repents.'),
  verseEntry('路加福音 19:10', '路加福音 19:10', 'Luke 19:10',
    '人子來，為要尋找、拯救失喪的人。',
    '人子来，为要寻找、拯救失丧的人。',
    'For the Son of Man came to seek and to save the lost.'),
  verseEntry('約翰福音 1:1', '约翰福音 1:1', 'John 1:1',
    '太初有道，道與神同在，道就是神。',
    '太初有道，道与神同在，道就是神。',
    'In the beginning was the Word, and the Word was with God, and the Word was God.'),
  verseEntry('約翰福音 6:35', '约翰福音 6:35', 'John 6:35',
    '耶穌說：我就是生命的糧，到我這裏來的，必定不餓。',
    '耶稣说：我就是生命的粮，到我这里来的，必定不饿。',
    'I am the bread of life. Whoever comes to me will never go hungry.'),
  verseEntry('約翰福音 13:34', '约翰福音 13:34', 'John 13:34',
    '我賜給你們一條新命令，乃是叫你們彼此相愛。',
    '我赐给你们一条新命令，乃是叫你们彼此相爱。',
    'A new command I give you: Love one another.'),
  verseEntry('約翰福音 14:6', '约翰福音 14:6', 'John 14:6',
    '耶穌說：我就是道路、真理、生命。',
    '耶稣说：我就是道路、真理、生命。',
    'Jesus answered, I am the way and the truth and the life.'),
  verseEntry('約翰福音 15:11', '约翰福音 15:11', 'John 15:11',
    '這些事我已經對你們說了，是要叫我的喜樂存在你們心裏，並叫你們的喜樂可以滿足。',
    '这些事我已经对你们说了，是要叫我的喜乐存在你们心里，并叫你们的喜乐可以满足。',
    'I have told you this so that my joy may be in you and that your joy may be complete.'),
  verseEntry('約翰福音 17:3', '约翰福音 17:3', 'John 17:3',
    '認識你獨一的真神，並且認識你所差來的耶穌基督，這就是永生。',
    '认识你独一的真神，并且认识你所差来的耶稣基督，这就是永生。',
    'Now this is eternal life: that they know you, the only true God, and Jesus Christ, whom you have sent.'),
  verseEntry('使徒行傳 4:12', '使徒行传 4:12', 'Acts 4:12',
    '除他以外，別無拯救。',
    '除他以外，别无拯救。',
    'Salvation is found in no one else.'),
  verseEntry('使徒行傳 16:31', '使徒行传 16:31', 'Acts 16:31',
    '當信主耶穌，你和你一家都必得救。',
    '当信主耶稣，你和你一家都必得救。',
    'Believe in the Lord Jesus, and you will be saved - you and your household.'),
  verseEntry('羅馬書 6:23', '罗马书 6:23', 'Romans 6:23',
    '惟有神的恩賜，在我們的主基督耶穌裏，乃是永生。',
    '惟有神的恩赐，在我们的主基督耶稣里，乃是永生。',
    'But the gift of God is eternal life in Christ Jesus our Lord.'),
  verseEntry('羅馬書 8:1', '罗马书 8:1', 'Romans 8:1',
    '如今，那些在基督耶穌裏的就不定罪了。',
    '如今，那些在基督耶稣里的就不定罪了。',
    'Therefore, there is now no condemnation for those who are in Christ Jesus.'),
  verseEntry('羅馬書 8:37', '罗马书 8:37', 'Romans 8:37',
    '然而，靠着愛我們的主，在這一切的事上已經得勝有餘了。',
    '然而，靠着爱我们的主，在这一切的事上已经得胜有余了。',
    'In all these things we are more than conquerors through him who loved us.'),
  verseEntry('羅馬書 12:2', '罗马书 12:2', 'Romans 12:2',
    '不要效法這個世界，只要心意更新而變化。',
    '不要效法这个世界，只要心意更新而变化。',
    'Do not conform to the pattern of this world, but be transformed by the renewing of your mind.'),
  verseEntry('羅馬書 12:21', '罗马书 12:21', 'Romans 12:21',
    '你不可為惡所勝，反要以善勝惡。',
    '你不可为恶所胜，反要以善胜恶。',
    'Do not be overcome by evil, but overcome evil with good.'),
  verseEntry('哥林多前書 2:9', '哥林多前书 2:9', '1 Corinthians 2:9',
    '神為愛他的人所預備的是眼睛未曾看見，耳朵未曾聽見，人心也未曾想到的。',
    '神为爱他的人所预备的是眼睛未曾看見，耳朵未曾听見，人心也未曾想到的。',
    'What God has prepared for those who love him: what no eye has seen, what no ear has heard.'),
  verseEntry('哥林多前書 13:7', '哥林多前书 13:7', '1 Corinthians 13:7',
    '凡事包容，凡事相信，凡事盼望，凡事忍耐。',
    '凡事包容，凡事相信，凡事盼望，凡事忍耐。',
    'It always protects, always trusts, always hopes, always perseveres.'),
  verseEntry('哥林多後書 4:18', '哥林多后书 4:18', '2 Corinthians 4:18',
    '原來我們不是顧念所見的，乃是顧念所不見的。',
    '原来我们不是顾念所見的，乃是顾念所不見的。',
    'So we fix our eyes not on what is seen, but on what is unseen.'),
  verseEntry('加拉太書 2:20', '加拉太书 2:20', 'Galatians 2:20',
    '現在活着的不再是我，乃是基督在我裏面活着。',
    '现在活着的不再是我，乃是基督在我里面活着。',
    'I no longer live, but Christ lives in me.'),
  verseEntry('加拉太書 5:1', '加拉太书 5:1', 'Galatians 5:1',
    '基督釋放了我們，叫我們得以自由。',
    '基督释放了我们，叫我们得以自由。',
    'It is for freedom that Christ has set us free.'),
  verseEntry('以弗所書 4:2', '以弗所书 4:2', 'Ephesians 4:2',
    '凡事謙虛、溫柔、忍耐，用愛心互相寬容。',
    '凡事谦虚、温柔、忍耐，用爱心互相宽容。',
    'Be completely humble and gentle; be patient, bearing with one another in love.'),
  verseEntry('以弗所書 6:10', '以弗所书 6:10', 'Ephesians 6:10',
    '你們要靠着主，倚賴他的大能大力作剛強的人。',
    '你们要靠着主，倚赖他的大能大力作刚强的人。',
    'Finally, be strong in the Lord and in his mighty power.'),
  verseEntry('腓立比書 4:8', '腓立比书 4:8', 'Philippians 4:8',
    '凡是真實的、可敬的、公義的、清潔的、可愛的、有美名的，你們都要思念。',
    '凡是真实的、可敬的、公义的、清洁的、可爱的、有美名的，你们都要思念。',
    'Whatever is true, whatever is noble, whatever is right, whatever is pure, whatever is lovely, whatever is admirable - think about these things.'),
  verseEntry('歌羅西書 3:15', '歌罗西书 3:15', 'Colossians 3:15',
    '又要叫基督的平安在你們心裏作主。',
    '又要叫基督的平安在你们心里作主。',
    'Let the peace of Christ rule in your hearts.'),
  verseEntry('帖撒羅尼迦前書 5:11', '帖撒罗尼迦前书 5:11', '1 Thessalonians 5:11',
    '所以，你們該彼此勸慰，互相建立。',
    '所以，你们该彼此劝慰，互相建立。',
    'Therefore encourage one another and build each other up.'),
  verseEntry('帖撒羅尼迦後書 3:3', '帖撒罗尼迦后书 3:3', '2 Thessalonians 3:3',
    '但主是信實的，要堅固你們，保護你們脫離那惡者。',
    '但主是信实的，要坚固你们，保护你们脱离那恶者。',
    'But the Lord is faithful, and he will strengthen you and protect you from the evil one.'),
  verseEntry('提摩太前書 4:12', '提摩太前书 4:12', '1 Timothy 4:12',
    '不可叫人小看你年輕，總要在言語、行為、愛心、信心、清潔上，都作信徒的榜樣。',
    '不可叫人小看你年轻，总要在言语、行为、爱心、信心、清洁上，都作信徒的榜样。',
    'Do not let anyone look down on you because you are young, but set an example for the believers.'),
  verseEntry('提摩太後書 3:16', '提摩太后书 3:16', '2 Timothy 3:16',
    '聖經都是神所默示的。',
    '圣经都是神所默示的。',
    'All Scripture is God-breathed.'),
  verseEntry('希伯來書 10:23', '希伯来书 10:23', 'Hebrews 10:23',
    '也要堅守我們所承認的指望，不至搖動，因為那應許我們的是信實的。',
    '也要坚守我们所承认的指望，不至摇动，因为那应许我们的是信实的。',
    'Let us hold unswervingly to the hope we profess, for he who promised is faithful.'),
  verseEntry('希伯來書 13:8', '希伯来书 13:8', 'Hebrews 13:8',
    '耶穌基督昨日、今日、一直到永遠，是一樣的。',
    '耶稣基督昨日、今日、一直到永远，是一样的。',
    'Jesus Christ is the same yesterday and today and for ever.'),
  verseEntry('雅各書 1:2', '雅各书 1:2', 'James 1:2',
    '我的弟兄們，你們落在百般試煉中，都要以為大喜樂。',
    '我的弟兄们，你们落在百般试炼中，都要以为大喜乐。',
    'Consider it pure joy, my brothers and sisters, whenever you face trials of many kinds.'),
  verseEntry('彼得前書 3:15', '彼得前书 3:15', '1 Peter 3:15',
    '只要心裏尊主基督為聖。',
    '只要心里尊主基督为圣。',
    'But in your hearts revere Christ as Lord.'),
  verseEntry('約翰一書 3:1', '约翰一书 3:1', '1 John 3:1',
    '你看父賜給我們是何等的慈愛，使我們得稱為神的兒女。',
    '你看父赐给我们是何等的慈爱，使我们得称为神的儿女。',
    'See what great love the Father has lavished on us, that we should be called children of God!'),
];
const FESTIVAL_VERSES = {
  christmas: {
    label: { tc: '🎄 聖誕經文', sc: '🎄 圣诞经文',
             en: '🎄 Christmas verse' },
    verses: [
      verseEntry('以賽亞書 9:6', '以赛亚书 9:6', 'Isaiah 9:6',
        '因有一嬰孩為我們而生，有一子賜給我們。',
        '因有一婴孩为我们而生，有一子赐给我们。',
        'For to us a child is born, to us a son is given.'),
      verseEntry('路加福音 2:11', '路加福音 2:11', 'Luke 2:11',
        '今天在大衛的城裡，為你們生了救主，就是主基督。',
        '今天在大卫的城里，为你们生了救主，就是主基督。',
        'Today in the town of David a Saviour has been born to you; he is the Messiah, the Lord.')
    ]
  },
  easter: {
    label: { tc: '🕊 復活節經文', sc: '🕊 复活节经文',
             en: '🕊 Easter verse' },
    verses: [
      verseEntry('約翰福音 11:25', '约翰福音 11:25', 'John 11:25',
        '復活在我，生命也在我。信我的人雖然死了，也必復活。',
        '复活在我，生命也在我。信我的人虽然死了，也必复活。',
        'I am the resurrection and the life. The one who believes in me will live, even though they die.'),
      verseEntry('馬太福音 28:6', '马太福音 28:6', 'Matthew 28:6',
        '他不在這裡，照他所說的，已經復活了。',
        '他不在这里，照他所说的，已经复活了。',
        'He is not here; he has risen, just as he said.')
    ]
  },
  newyear: {
    label: { tc: '🎆 新年經文', sc: '🎆 新年经文',
             en: '🎆 New Year verse' },
    verses: [
      verseEntry('詩篇 65:11', '诗篇 65:11', 'Psalm 65:11',
        '你以恩典為年歲的冠冕；你的路徑都滴下脂油。',
        '你以恩典为年岁的冠冕；你的路径都滴下脂油。',
        'You crown the year with your bounty, and your carts overflow with abundance.'),
      verseEntry('耶利米哀歌 3:22-23', '耶利米哀歌 3:22-23',
        'Lamentations 3:22-23',
        '我們不致消滅，是出於耶和華諸般的慈愛，是因他的憐憫不致斷絕。每早晨，這都是新的；你的誠實極其廣大！',
        '我们不致消灭，是出于耶和华诸般的慈爱，是因他的怜悯不致断绝。每早晨，这都是新的；你的诚实极其广大！',
        'Because of the LORD’s great love we are not consumed, for his compassions never fail. They are new every morning; great is your faithfulness.')
    ]
  },
  lunar: {
    label: { tc: '🧧 農曆新年祝福', sc: '🧧 农历新年祝福',
             en: '🧧 Lunar New Year blessing' },
    verses: [
      verseEntry('民數記 6:24-26', '民数记 6:24-26', 'Numbers 6:24-26',
        '願耶和華賜福給你，保護你。願耶和華使他的臉光照你，賜恩給你。',
        '愿耶和华赐福给你，保护你。愿耶和华使他的脸光照你，赐恩给你。',
        'The LORD bless you and keep you; the LORD make his face shine on you and be gracious to you.'),
      verseEntry('詩篇 20:4', '诗篇 20:4', 'Psalm 20:4',
        '願他將你心所願的賜給你，成就你的一切籌算。',
        '愿他将你心所愿的赐给你，成就你的一切筹算。',
        'May he give you the desire of your heart and make all your plans succeed.')
    ]
  }
};
/* Easter Sunday by the Gregorian computus (no table to go stale). */
function easterSunday(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=Mar 4=Apr
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { y: year, m: month - 1, d: day };
}
/* Lunar New Year （年初一） dates; blessing shows 年初一至年初三. */
const LUNAR_NEW_YEAR = {
  2026: [1, 17], 2027: [1, 6], 2028: [0, 26], 2029: [1, 13],
  2030: [1, 3], 2031: [0, 23], 2032: [1, 11], 2033: [0, 31],
  2034: [1, 19], 2035: [1, 8]
};
function verseDayNumber(d) {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(),
    d.getDate()) / 86400000);
}
/* Which festival (if any) a local date falls in:
   Christmas Dec 24-26, Easter Good Friday..Easter Monday,
   New Year Dec 31-Jan 1, Lunar New Year 年初一..年初三. */
function festivalVerseKey(ms) {
  const d = new Date(ms == null ? Date.now() : ms);
  const y = d.getFullYear(), mo = d.getMonth(), da = d.getDate();
  if (mo === 11 && da >= 24 && da <= 26) return 'christmas';
  const e = easterSunday(y);
  const diff = verseDayNumber(d) -
    verseDayNumber(new Date(e.y, e.m, e.d));
  if (diff >= -2 && diff <= 1) return 'easter';
  const lunar = LUNAR_NEW_YEAR[y];
  if (lunar) {
    const ld = verseDayNumber(d) -
      verseDayNumber(new Date(y, lunar[0], lunar[1]));
    if (ld >= 0 && ld <= 2) return 'lunar';
  }
  if ((mo === 11 && da === 31) || (mo === 0 && da === 1))
    return 'newyear';
  return null;
}
/* v3.04: festival verses first (unchanged), then that day's
   8 daily verses; on ordinary days the 8 daily verses are the
   sequence. Daily 8 are picked deterministically by local date
   (seeded shuffle — same for everyone that day, a different set
   every day, no repeats within the 8). The first daily verse
   strides through the whole pool (step 53, coprime with the
   pool size) so it does not repeat until the pool is exhausted.
   Pool is 365 unique short verses (v3.12, was 178), so the
   primary verse does not repeat within a year, and the daily
   set of 8 differs every day. */
function verseSeededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const DAILY_VERSE_COUNT = 8;
function dailyVersesForDate(ms) {
  const d = new Date(ms == null ? Date.now() : ms);
  const day = verseDayNumber(d);
  const n = DAILY_VERSES.length;
  const primary = ((day * 53) % n + n) % n;
  const rest = [];
  for (let i = 0; i < n; i++) if (i !== primary) rest.push(i);
  const rand = verseSeededRandom(day * 2654435761);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = rest[i]; rest[i] = rest[j]; rest[j] = tmp;
  }
  return [DAILY_VERSES[primary]]
    .concat(rest.slice(0, DAILY_VERSE_COUNT - 1)
      .map(i => DAILY_VERSES[i]));
}
/* Full sequence for a date: festival verses (if any) first,
   then the day's 8 daily verses. */
function verseSequenceForDate(ms) {
  const d = new Date(ms == null ? Date.now() : ms);
  const fest = festivalVerseKey(d.getTime());
  const festVerses = fest ? FESTIVAL_VERSES[fest].verses : [];
  return {
    festival: fest,
    festivalCount: festVerses.length,
    verses: festVerses.concat(dailyVersesForDate(d.getTime()))
  };
}
/* The verse to show at a tap offset within today's sequence;
   wraps back to the first verse after the last. Returns
   { verse, festival, index, position, total, inFestival }. */
function verseForDate(ms, offset) {
  const seq = verseSequenceForDate(ms);
  const total = seq.verses.length;
  const idx = ((offset || 0) % total + total) % total;
  return { verse: seq.verses[idx], festival: seq.festival,
           index: idx, position: idx + 1, total,
           inFestival: idx < seq.festivalCount };
}

/* ---------- saved places / recents / favourite journeys (pure) ---------- */
function addRecent(list, entry, max) {
  const key = entry.from.name + '→' + entry.to.name;
  const out = [entry, ...(list || []).filter(e =>
    (e.from.name + '→' + e.to.name) !== key)];
  return out.slice(0, max || 8);
}
function journeyKey(from, to) {
  return from.name + '→' + to.name;
}
/* Place input history （最近入過嘅地點）: device-only, most-recent-first,
   deduped by name + ~100 m cell, capped. GPS ("我嘅位置") is never
   recorded — only places the user actually typed/picked. */
const PLACE_HISTORY_MAX = 12;
function placeHistoryKey(p) {
  return p.name + '|' + Math.round(p.lat / 0.001) + ',' +
    Math.round(p.lng / 0.001);
}
function addPlaceHistory(list, place, max) {
  const cur = Array.isArray(list) ? list : [];
  if (!place || !place.name || place.name === '我嘅位置' ||
      !isFinite(place.lat) || !isFinite(place.lng)) return cur;
  const entry = {
    name: place.name, nameEn: place.nameEn || '',
    sub: (place.sub || place.kind || '')
      .replace(/^🕘 最近入過( · )?/, ''),
    subEn: place.subEn || '',
    lat: place.lat, lng: place.lng, kind: place.kind || ''
  };
  const key = placeHistoryKey(entry);
  return [entry, ...cur.filter(e => e && e.name &&
    isFinite(e.lat) && isFinite(e.lng) && placeHistoryKey(e) !== key)]
    .slice(0, max || PLACE_HISTORY_MAX);
}
function filterPlaceHistory(list, query) {
  const q = (query || '').trim();
  const cur = (Array.isArray(list) ? list : [])
    .filter(e => e && e.name && isFinite(e.lat) && isFinite(e.lng));
  if (!q) return cur;
  return cur.filter(e => e.name.includes(q) ||
    (e.sub || '').includes(q));
}
function toggleFavJourney(list, entry) {
  const key = journeyKey(entry.from, entry.to);
  const cur = list || [];
  if (cur.some(e => journeyKey(e.from, e.to) === key))
    return cur.filter(e => journeyKey(e.from, e.to) !== key);
  return [entry, ...cur].slice(0, 20);
}

/* ---------- v2.90 favourite destinations (pure) ----------
   Saved destinations live on-device only. Home/work saved places
   migrate in as kind:'home'/'work' entries and stay in sync both
   ways, so there is one list, not two confusing ones. Tap = fresh
   GPS detect as origin + saved place as destination + search. */
const DEST_MAX = 12;
const DEST_ICONS = ['🏠', '💼', '🏥', '🛍️', '🎓', '🍽️', '⭐', '📍'];
function normalizeDest(d) {
  if (!d || !d.place || !isFinite(d.place.lat) ||
      !isFinite(d.place.lng) || !d.place.name) return null;
  const label = String(d.label || '').trim().slice(0, 20) ||
    d.place.name;
  return {
    id: String(d.id || ('d' + Math.abs(Math.round(
      d.place.lat * 1e5) * 31 + Math.round(d.place.lng * 1e5)))),
    label,
    icon: DEST_ICONS.includes(d.icon) ? d.icon : '📍',
    kind: d.kind === 'home' || d.kind === 'work' ? d.kind : '',
    place: {
      name: d.place.name, nameEn: d.place.nameEn || '',
      sub: d.place.sub || d.place.kind || '',
      subEn: d.place.subEn || '',
      lat: d.place.lat, lng: d.place.lng
    },
    uses: Math.max(0, Math.floor(Number(d.uses) || 0)),
    seq: Math.floor(Number(d.seq) || 0),
    group: typeof d.group === 'string' ? d.group : '',
    ord: isFinite(Number(d.ord)) && d.ord != null
      ? Number(d.ord) : Math.floor(Number(d.seq) || 0)
  };
}
function sortDestinations(list) {
  return (Array.isArray(list) ? list : [])
    .map(normalizeDest).filter(Boolean)
    .sort((a, b) => (b.uses - a.uses) || (a.seq - b.seq) ||
      a.label.localeCompare(b.label));
}
/* Returns {list} or {error:'full'} — never silently drops one. */
function addDestination(list, entry) {
  const cur = sortDestinations(list);
  const e = normalizeDest(entry);
  if (!e) return { error: 'invalid' };
    if (cur.some(d => d.id === e.id))
    return { list: cur.map(d => d.id === e.id
      ? { ...e, uses: d.uses, seq: d.seq, ord: d.ord,
          group: e.group || d.group } : d) };
  if (cur.length >= DEST_MAX) return { error: 'full' };
  e.seq = cur.reduce((m, d) => Math.max(m, d.seq), 0) + 1;
  e.ord = cur.filter(d => d.group === e.group)
    .reduce((m, d) => Math.max(m, d.ord), -1) + 1;
  return { list: [...cur, e] };
}
function updateDestination(list, id, patch) {
  return sortDestinations(list).map(d => {
    if (d.id !== id) return d;
    const next = normalizeDest({ ...d, ...patch,
      place: patch.place || d.place });
    return next ? { ...next, uses: d.uses, seq: d.seq,
                    kind: d.kind,
                    group: patch.group != null ? next.group : d.group,
                    ord: patch.ord != null ? next.ord : d.ord } : d;
  });
}
function removeDestination(list, id) {
  return sortDestinations(list).filter(d => d.id !== id);
}
function bumpDestUsage(list, id) {
  return sortDestinations(list).map(d =>
    d.id === id ? { ...d, uses: d.uses + 1 } : d);
}
/* Seed from existing home/work (first run only, when no list yet). */
function seedDestinations(savedPlaces) {
  const out = [];
  const sp = savedPlaces || {};
  if (sp.home && isFinite(sp.home.lat))
    out.push({ id: 'home', kind: 'home', label: '屋企', icon: '🏠',
               place: sp.home, uses: 0, seq: 1 });
  if (sp.work && isFinite(sp.work.lat))
    out.push({ id: 'work', kind: 'work', label: '公司', icon: '💼',
               place: sp.work, uses: 0, seq: 2 });
  return sortDestinations(out);
}
/* Settings home/work save/clear -> destination list sync. */
function syncSavedPlaceDest(list, kind, place) {
  const cur = sortDestinations(list);
  const rest = cur.filter(d => d.kind !== kind);
  if (!place) return rest;
  const old = cur.find(d => d.kind === kind);
  const entry = normalizeDest({
    id: kind, kind,
    label: old ? old.label : (kind === 'home' ? '屋企' : '公司'),
    icon: old ? old.icon : (kind === 'home' ? '🏠' : '💼'),
    place, uses: old ? old.uses : 0,
    group: old ? old.group : '', ord: old ? old.ord : 0,
    seq: old ? old.seq
      : cur.reduce((m, d) => Math.max(m, d.seq), 0) + 1
  });
  return entry ? [...rest, entry] : rest;
}


/* ---------- v3.16 favourite groups + offline status (pure) ----------
   Groups: built-in 返工/放假/屋企人 plus user-created groups.
   Favourite routes and favourite destinations each carry
   {group, ord}; '' group = 未分組 (migration target for every
   pre-v3.16 favourite — nothing is lost or auto-sorted).
   Device-only, like all favourites. Home quick buttons keep
   using sortDestinations (most-used first), untouched. */
const FAV_BUILTIN_GROUPS = [
  { id: 'work', name: '返工' },
  { id: 'holiday', name: '放假' },
  { id: 'family', name: '屋企人' }
];
const FAV_GROUP_MAX = 12;
function normalizeFavGroups(list) {
  const seen = new Set(FAV_BUILTIN_GROUPS.map(g => g.id));
  const out = [];
  (Array.isArray(list) ? list : []).forEach((g, i) => {
    if (!g || !g.id || seen.has(String(g.id))) return;
    const name = String(g.name || '').trim().slice(0, 12);
    if (!name) return;
    seen.add(String(g.id));
    out.push({ id: String(g.id), name,
               seq: Math.floor(Number(g.seq) || i + 1) });
  });
  return out.sort((a, b) => a.seq - b.seq)
    .slice(0, FAV_GROUP_MAX);
}
function allFavGroups(custom) {
  return [...FAV_BUILTIN_GROUPS, ...normalizeFavGroups(custom)];
}
function favGroupName(id, custom) {
  if (!id) return '未分組';
  const g = allFavGroups(custom).find(x => x.id === id);
  return g ? g.name : '未分組';
}
function createFavGroup(list, name, id) {
  const cur = normalizeFavGroups(list);
  const nm = String(name || '').trim().slice(0, 12);
  if (!nm) return { error: 'empty' };
  if (allFavGroups(cur).some(g => g.name === nm))
    return { error: 'dup' };
  if (cur.length >= FAV_GROUP_MAX) return { error: 'full' };
  const group = { id: String(id || ('g' + Date.now().toString(36))),
    name: nm,
    seq: cur.reduce((m, g) => Math.max(m, g.seq), 0) + 1 };
  return { list: [...cur, group], group };
}
function renameFavGroup(list, id, name) {
  const cur = normalizeFavGroups(list);
  const nm = String(name || '').trim().slice(0, 12);
  if (!nm) return { error: 'empty' };
  if (!cur.some(g => g.id === id)) return { error: 'builtin' };
  if (allFavGroups(cur).some(g => g.id !== id && g.name === nm))
    return { error: 'dup' };
  return { list: cur.map(g => g.id === id ? { ...g, name: nm } : g) };
}
function deleteFavGroup(list, id) {
  const cur = normalizeFavGroups(list);
  if (!cur.some(g => g.id === id)) return { error: 'builtin' };
  return { list: cur.filter(g => g.id !== id) };
}
/* Items (routes keyed by .key, destinations by .id) in one group,
   manual order first. Unknown group ids fall back to 未分組. */
function itemsInGroup(list, groupId, custom) {
  const valid = new Set(allFavGroups(custom).map(g => g.id));
  const want = valid.has(groupId) ? groupId : '';
  return (Array.isArray(list) ? list : [])
    .filter(x => x && (valid.has(x.group) ? x.group : '') === want)
    .slice()
    .sort((a, b) => ((Number(a.ord) || 0) - (Number(b.ord) || 0)) ||
      ((Number(b.uses) || 0) - (Number(a.uses) || 0)));
}
function assignItemGroup(list, itemId, idOf, groupId, custom) {
  const valid = new Set(allFavGroups(custom).map(g => g.id));
  const gid = valid.has(groupId) ? groupId : '';
  const cur = Array.isArray(list) ? list : [];
  const nextOrd = itemsInGroup(cur, gid, custom)
    .reduce((m, x) => Math.max(m, Number(x.ord) || 0), -1) + 1;
  return cur.map(x => idOf(x) === itemId
    ? { ...x, group: gid, ord: nextOrd } : x);
}
function unassignGroup(list, groupId) {
  return (Array.isArray(list) ? list : []).map(x =>
    x && x.group === groupId ? { ...x, group: '' } : x);
}
/* Swap ord with the neighbour inside the same group. dir -1/+1.
   At the edge (or unknown item) the list is returned unchanged. */
function moveItemWithinGroup(list, itemId, idOf, dir, custom) {
  const cur = (Array.isArray(list) ? list : []).map(x => ({ ...x }));
  const item = cur.find(x => idOf(x) === itemId);
  if (!item) return cur;
  const group = itemsInGroup(cur, item.group || '', custom);
  const i = group.findIndex(x => idOf(x) === itemId);
  const j = i + (dir < 0 ? -1 : 1);
  if (i < 0 || j < 0 || j >= group.length) return cur;
  // Renumber the whole group so legacy duplicate ords cannot stick.
  group.forEach((x, k) => { x.ord = k; });
  const a = group[i], b = group[j];
  const tmp = a.ord; a.ord = b.ord; b.ord = tmp;
  return cur;
}
/* Migration: pre-v3.16 favourites gain group:'' （未分組） and an
   ord preserving their existing order. Idempotent. */
function migrateFavRoutes(list) {
  return (Array.isArray(list) ? list : [])
    .filter(f => f && f.key)
    .map((f, i) => ({
      ...f,
      group: typeof f.group === 'string' ? f.group : '',
      ord: isFinite(Number(f.ord)) && f.ord != null
        ? Number(f.ord) : i
    }));
}
function favGroupSections(custom, favs, dests) {
  const groups = [...allFavGroups(custom),
                  { id: '', name: '未分組' }];
  return groups.map(g => ({
    id: g.id, name: g.name,
    routes: itemsInGroup(favs, g.id, custom),
    dests: itemsInGroup(dests, g.id, custom)
  }));
}

/* v3.16 offline honesty: bundled/cached data keeps route, stop
   and journey search working; live times are never faked. The
   banner names the data date and when the shell was cached (or
   the last successful live fetch), so stale is labelled stale. */
function fmtDateTime(ms) {
  if (!ms || !isFinite(ms)) return '';
  const d = new Date(ms);
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' +
    pad2(d.getDate()) + ' ' + clockText(ms);
}
function offlineBannerText(opts) {
  const o = opts || {};
  let text = '📴 而家離線（冇網絡）：路線／車站／行程搜尋照用' +
    '裝置入面嘅資料（資料日期 ' + (o.dataDate || '內置版') + '）';
  if (o.cacheAt) text += '，網站資料快取於 ' + fmtDateTime(o.cacheAt);
  else if (o.bundled) text += '，App 內置資料';
  text += '；即時班次、天氣同路面交通暫時攞唔到，' +
    '顯示嘅時間係估計，唔好當即時資料。';
  if (o.lastLiveAt)
    text += '上次成功攞到即時資料：' + fmtDateTime(o.lastLiveAt) + '。';
  return text;
}
function etaStaleLabel(opts) {
  const o = opts || {};
  let text = o.offline
    ? '📴 離線 · 暫無即時班次'
    : '⚠️ 暫無即時班次（攞唔到即時資料）';
  if (o.lastLiveAt)
    text += ' · 上次即時資料 ' + clockText(o.lastLiveAt) +
      '，唔好當而家班次';
  return text;
}

/* ---------- v2.91 route keypad + auto nearby (pure) ----------
   Friend feedback: 查路線 text too small, wants a big keypad like
   other apps, and opening 查路線 should auto-detect nearby buses.
   User refinement: letter buttons are DYNAMIC — after entering
   digits only letters that actually combine with the current
   prefix into real routes in the dataset are shown (typing 6
   shows A C D E F P R X; typing 68 shows only 68x letters that
   exist). Derived from DATA every keypress, never a fixed list.
   MTR lines have no route numbers, so they never appear here. */
function routeCodesForKeypad(modes) {
  const codes = new Set();
  if (!DATA) return codes;
  DATA.routes.forEach(route => {
    if (route[0] === 3) return; // MTR: line names, not numbers
    if (modes && !modes.has(route[0])) return;
    codes.add(String(route[1]).toUpperCase());
  });
  return codes;
}
/* Letters that can follow `prefix` in a real route code. Empty
   prefix = letters that start a code (A11, B1, E33, N...). */
function keypadLetters(prefix, modes) {
  const p = String(prefix || '').toUpperCase();
  const out = new Set();
  for (const code of routeCodesForKeypad(modes)) {
    if (!code.startsWith(p) || code.length <= p.length) continue;
    const ch = code[p.length];
    if (/[A-Z]/.test(ch)) out.add(ch);
  }
  return [...out].sort();
}
/* One keypad press -> new prefix. 'clear' empties, 'back' deletes
   one char, digits/letters append (max 6 chars, longest codes). */
function keypadPress(code, key) {
  const cur = String(code || '').toUpperCase();
  if (key === 'clear') return '';
  if (key === 'back') return cur.slice(0, -1);
  const k = String(key || '').toUpperCase();
  if (!/^[0-9A-Z]$/.test(k) || cur.length >= 6) return cur;
  return cur + k;
}
/* Code-mode search: prefix match on route number only, exact
   route first (v2.79), then shorter/numeric order. No stop-name
   fallback — that is what 站名搜尋 mode is for. */
function searchRouteCodes(prefix, modes, limit) {
  const p = String(prefix || '').trim().toUpperCase();
  if (!p || !DATA) return [];
  const scored = [];
  DATA.routes.forEach((route, r) => {
    if (route[0] === 3) return;
    if (modes && !modes.has(route[0])) return;
    const code = String(route[1]).toUpperCase();
    if (!code.startsWith(p)) return;
    scored.push({ route: r, exact: code === p ? 0 : 1, code });
  });
  scored.sort((a, b) => a.exact - b.exact ||
    a.code.length - b.code.length ||
    a.code.localeCompare(b.code, 'en', { numeric: true }));
  const seen = new Set(), out = [];
  for (const s of scored) {
    const r = s.route;
    const key = routeMode(r) + '|' + routeCode(r) + '|' +
      routeOrig(r) + '|' + routeDest(r) + '|' + routeExtra(r);
    if (seen.has(key)) continue;
    seen.add(key); out.push(r);
    if (out.length >= (limit || 60)) break;
  }
  return out;
}
/* Group nearbyRoutes() output by mode for the 查路線 nearby
   section: KMB/LWB, Citybus, green minibus, MTR order, each
   group nearest-first, capped per group unless expanded. */
function groupNearbyByMode(list, perMode) {
  const groups = [[], [], [], [], []];
  (list || []).forEach(item => {
    const m = routeMode(item.route);
    if (groups[m]) groups[m].push(item);
  });
  return groups.map((items, mode) => ({
    mode,
    items: perMode ? items.slice(0, perMode) : items,
    total: items.length
  })).filter(g => g.total > 0);
}
/* Cached nearby position is fresh for 5 minutes; after that (or
   on manual refresh) opening 查路線 re-detects. */
const ROUTE_NEARBY_FRESH_MS = 5 * 60 * 1000;
function routeNearbyFresh(atMs, nowMs) {
  return !!atMs && (nowMs - atMs) < ROUTE_NEARBY_FRESH_MS;
}

/* ---------- reminders (pure scheduling maths) ---------- */
/* Last estimated boarding at boardPos on the service day containing
   dayMs (for last-bus warnings). Returns ms or null; fallback routes
   (no frequency data) return null — never warn on a guess. */
function lastDeparture(routeIdx, boardPos, dayMs, alightPos) {
  const { wins, fallback } = freqWindows(routeIdx);
  if (fallback) return null;
  const offsetMs = rideMinutes(routeIdx, 0, boardPos) * 60000;
  let best = null;
  for (let dayOff = -1; dayOff <= 0; dayOff++) {
    const base = new Date(dayMs);
    base.setHours(0, 0, 0, 0);
    base.setDate(base.getDate() + dayOff);
    const dayWins = wins.filter(w => windowApplies(w, base));
    // Festival overnight: last train is not the normal last train.
    // Border destinations keep the normal last train (except 除夕
    // Lo Wu 01:56 from Admiralty), so a warning is never late.
    const line = mtrLineCode(routeIdx);
    const stops = routeStops(routeIdx);
    const boardId = stopId(stops[boardPos]);
    const destId = alightPos != null ? stopId(stops[alightPos])
      : stopId(stops[stops.length - 1]);
    if (line && FEST_OVERNIGHT_DAYS.includes(dateKey(base)) &&
        boardId !== 'LOW' && boardId !== 'LMC') {
      if (MTR_LOCAL_LINES.includes(line) &&
          destId !== 'LOW' && destId !== 'LMC')
        dayWins.push([127, 1410, 1800, 80, 150, 0]);
      else if (dateKey(base) === '20261231' && line === 'EAL' &&
               destId === 'LOW')
        dayWins.push([127, 1410, 1556, 80, 150, 0]);
      else if (dateKey(base) === '20261231' && line === 'DRL')
        dayWins.push([127, 1410, 1560, 80, 150, 0]);
    }
    for (const w of dayWins) {
      const end = base.getTime() + w[2] * 60000 + offsetMs;
      // Only count as "today's last" if it falls on/after start of dayMs day
      const dayStart = new Date(dayMs); dayStart.setHours(0, 0, 0, 0);
      if (end < dayStart.getTime()) continue;
      if (end > dayStart.getTime() + 36 * 3600000) continue; // overnight/festival windows end ~06:00 next day + offset
      if (!best || end > best) best = end;
    }
  }
  return best;
}
/* Leave-reminder trigger: departMs minus lead; null if already past. */
function leaveReminderAt(departMs, leadMin, nowMs) {
  const at = departMs - leadMin * 60000;
  return at > nowMs + 30000 ? at : null;
}
/* Favourite-bus reminder: bus in etaMins, remind leadMin before arrival. */
function favReminderAt(nowMs, etaMins, leadMin) {
  if (etaMins == null) return null;
  const at = nowMs + (etaMins - leadMin) * 60000;
  return at > nowMs + 20000 ? at : null;
}

/* ---------- service disruption (pure matching) ----------
   Disruption item: {id, source, title, detail, lines:[MTR line names],
   codes:[route codes], modes:[..], severity:1|2, at, url}
   severity 2 = suspension/major, 1 = delay/notice. */
function legDisruptions(leg, disruptions) {
  const mode = routeMode(leg.route), code = routeCode(leg.route);
  const stops = routeStops(leg.route);
  const stopNames = [];
  for (let pos = leg.boardPos; pos <= leg.alightPos; pos++)
    stopNames.push(stopName(stops[pos]));
  return (disruptions || []).filter(d => {
    if (d.modes && d.modes.length && !d.modes.includes(mode)) return false;
    if (mode === 3 && d.lines && d.lines.length)
      return d.lines.includes(code);
    if (d.codes && d.codes.length && d.codes.includes(code)) return true;
    if (d.keywords && d.keywords.length)
      return d.keywords.some(k => k && k.length >= 3 &&
        stopNames.some(n => n.includes(k) || k.includes(n)));
    if (d.codes && d.codes.length) return false;
    return !(d.lines && d.lines.length);
  });
}
function optionDisruption(option, disruptions) {
  const items = [];
  const seen = new Set();
  option.legs.forEach(leg => {
    legDisruptions(leg, disruptions).forEach(d => {
      if (!seen.has(d.id)) { seen.add(d.id); items.push(d); }
    });
  });
  const severity = items.reduce((m, d) => Math.max(m, d.severity || 1), 0);
  return { items, severity };
}

/* ---------- data auto-update validation (pure) ----------
   A downloaded dataset is accepted only if structure + counts are sane
   vs the bundled snapshot; otherwise the old data is kept. */
function validateDataset(data, bundled) {
  const errs = [];
  if (!data || !Array.isArray(data.stops) || !Array.isArray(data.routes))
    return { ok: false, errs: ['格式不正確'] };
  if (data.stops.length < 5000) errs.push('車站數目太少（' + data.stops.length + '）');
  if (data.routes.length < 1000) errs.push('路線數目太少（' + data.routes.length + '）');
  if (bundled) {
    const sr = data.stops.length / bundled.stops.length;
    const rr = data.routes.length / bundled.routes.length;
    if (sr < 0.8 || sr > 1.25) errs.push('車站數目變化異常');
    if (rr < 0.8 || rr > 1.25) errs.push('路線數目變化異常');
  }
  const modes = new Set(data.routes.map(r => r[0]));
  if (modes.size < 4) errs.push('缺少某種交通工具資料');
  let badStops = 0;
  for (const r of data.routes) {
    if (!Array.isArray(r[4]) || r[4].length < 2) { badStops++; continue; }
    if (r[4].some(i => i < 0 || i >= data.stops.length)) badStops++;
  }
  if (badStops > data.routes.length * 0.02) errs.push('路線車站對應有誤');
  const withCoords = data.stops.filter(s => s[3] != null && s[4] != null).length;
  if (withCoords < data.stops.length * 0.9) errs.push('車站座標不足');
  return { ok: errs.length === 0, errs };
}
function validateFreq(freq, routeCount) {
  if (!freq || !Array.isArray(freq.routes)) return { ok: false, errs: ['班次格式不正確'] };
  const covered = freq.routes.filter(w => w && w.length).length;
  if (covered < routeCount * 0.5)
    return { ok: false, errs: ['班次覆蓋率太低（' + covered + '/' + routeCount + '）'] };
  return { ok: true, errs: [], covered };
}


/* ---------- data auto-update: rebuild dataset from official sources ----------
   Pure builders mirroring tools/build_data.py, run on-device with freshly
   downloaded operator data. Bundled stop coords are reused for CTB/GMB
   stops the update did not refetch (only new stops are fetched). */
const MTR_LINE_NAMES = {
  AEL: '機場快綫', DRL: '迪士尼綫', EAL: '東鐵綫', ISL: '港島綫',
  KTL: '觀塘綫', SIL: '南港島綫', TCL: '東涌綫', TKL: '將軍澳綫',
  TML: '屯馬綫', TWL: '荃灣綫'
};
const MTR_MANUAL_COORDS = {"HOK": [22.2852, 114.1577], "KOW": [22.3049, 114.1617], "OLY": [22.3179, 114.1602], "NAC": [22.3259, 114.1476], "LAK": [22.3484, 114.1267], "TSY": [22.3583, 114.1073], "SUN": [22.3315, 114.0547], "AIR": [22.3153, 113.9368], "AWE": [22.3207, 113.9433], "DIS": [22.3156, 114.0432], "LOW": [22.528, 114.113], "LMC": [22.5149, 114.0658], "SHS": [22.5016, 114.1279], "FAN": [22.4919, 114.1387], "TWO": [22.4521, 114.1714], "UNI": [22.4133, 114.2103], "RAC": [22.4002, 114.2026], "FOT": [22.3947, 114.187], "SHT": [22.3817, 114.1876], "TAW": [22.3733, 114.1785], "KOT": [22.3496, 114.1763], "HUH": [22.3033, 114.1816], "EXC": [22.2819, 114.1641], "ADM": [22.2797, 114.1648], "OCP": [22.2483, 114.1757], "WCH": [22.241, 114.1667], "LET": [22.2508, 114.1683], "SOH": [22.2457, 114.1508], "POA": [22.3224, 114.2579], "HAH": [22.315, 114.2647], "TKO": [22.3079, 114.2603], "LHP": [22.2953, 114.27], "TIK": [22.3047, 114.2518], "YAT": [22.2986, 114.2372], "QUB": [22.2911, 114.2088], "NOP": [22.2911, 114.2006], "TAK": [22.2846, 114.2165], "TUM": [22.3953, 113.9733], "SIH": [22.4107, 113.9786], "TIS": [22.4163, 113.9898], "LOP": [22.4205, 114.0048], "YUL": [22.4453, 114.0356], "KSR": [22.4339, 114.0643], "TWW": [22.433, 114.0945], "KWH": [22.3637, 114.1313], "WKS": [22.4297, 114.2386], "HFC": [22.277, 114.2386], "SKW": [22.2789, 114.2295], "SWH": [22.2813, 114.2217], "CAB": [22.2802, 114.1849], "WAC": [22.277, 114.1736], "SYP": [22.2856, 114.1423], "HKU": [22.284, 114.1352], "CHH": [22.3347, 114.2086], "WTS": [22.342, 114.1933], "PRE": [22.3245, 114.1687], "YMT": [22.3132, 114.1706], "WHA": [22.3053, 114.1901], "MOS": [22.4243, 114.2312], "HEO": [22.4173, 114.2279], "TSH": [22.4087, 114.2288], "SHM": [22.3875, 114.2058], "STW": [22.3736, 114.1948], "CKT": [22.3753, 114.1856], "HIK": [22.3635, 114.1709], "KAT": [22.3233, 114.1927], "SUW": [22.3273, 114.1917], "TKW": [22.3186, 114.1887], "ETS": [22.2956, 114.177], "MEF": [22.3375, 114.1378], "LCK": [22.3376, 114.1483], "SSP": [22.3302, 114.1622], "JOR": [22.3049, 114.1717], "TST": [22.2975, 114.1722]};
function parseCsvRows(text) {
  const lines = String(text || '').replace(/^﻿/, '').split(/\r?\n/)
    .filter(l => l.trim());
  if (!lines.length) return [];
  const split = line => {
    const out = [];
    let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (inQ) {
        if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') inQ = false;
        else cur += c;
      } else if (c === '"') inQ = true;
      else if (c === ',') { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out;
  };
  const head = split(lines[0]).map(h => h.trim());
  return lines.slice(1).map(line => {
    const cells = split(line);
    const row = {};
    head.forEach((h, i) => { row[h] = (cells[i] || '').trim(); });
    return row;
  });
}
function buildDatasetFromSources(src) {
  const stops = [], routes = [];
  const stopIndex = new Map();
  const bundledStop = new Map();
  (src.bundled ? src.bundled.stops : []).forEach(s =>
    bundledStop.set(s[0] + '|' + s[1], s));
  const round5 = v => v == null || isNaN(v) ? null
    : Math.round(v * 100000) / 100000;
  function addStop(mode, sid, name, lat, lng) {
    sid = String(sid);
    const key = mode + '|' + sid;
    if (stopIndex.has(key)) {
      const idx = stopIndex.get(key);
      if (stops[idx][3] == null && lat != null) {
        stops[idx][3] = round5(lat); stops[idx][4] = round5(lng);
      }
      return idx;
    }
    if (lat == null) {
      const b = bundledStop.get(key);
      if (b) { lat = b[3]; lng = b[4]; if (!name || name === sid) name = b[2]; }
    }
    const idx = stops.length;
    stopIndex.set(key, idx);
    stops.push([mode, sid, name, round5(lat), round5(lng)]);
    return idx;
  }
  // KMB
  const kmbStops = {};
  (src.kmbStop.data || []).forEach(s => { kmbStops[s.stop] = s; });
  const kmbMeta = {};
  (src.kmbRoute.data || []).forEach(r => {
    kmbMeta[r.route + '|' + r.bound + '|' + r.service_type] = r;
  });
  const kmbRs = {};
  (src.kmbRouteStop.data || []).forEach(row => {
    const k = row.route + '|' + row.bound + '|' + row.service_type;
    (kmbRs[k] = kmbRs[k] || []).push([Number(row.seq), row.stop]);
  });
  Object.keys(kmbMeta).sort().forEach(k => {
    const meta = kmbMeta[k];
    const rows = (kmbRs[k] || []).sort((a, b) => a[0] - b[0]);
    if (!rows.length) return;
    const idxs = [];
    rows.forEach(([, sid]) => {
      const s = kmbStops[sid];
      if (s) idxs.push(addStop(0, sid, s.name_tc,
        parseFloat(s.lat), parseFloat(s.long)));
    });
    if (idxs.length < 2) return;
    routes.push([0, meta.route, meta.orig_tc, meta.dest_tc, idxs,
      meta.bound + meta.service_type,
      meta.service_type === '1' ? ''
        : '特別班次（服務類型 ' + meta.service_type + '）']);
  });
  // Citybus
  const ctbMeta = {};
  (src.ctbRoutes.data || []).forEach(r => { ctbMeta[r.route] = r; });
  Object.keys(ctbMeta).sort().forEach(route => {
    const meta = ctbMeta[route];
    [['outbound', 'O'], ['inbound', 'I']].forEach(([direction, bound]) => {
      const rows = ((src.ctbRouteStops[route + '-' + direction] || [])
        .slice().sort((a, b) => a.seq - b.seq));
      if (rows.length < 2) return;
      const idxs = rows.map(row => {
        const s = src.ctbStops[row.stop];
        return s
          ? addStop(1, row.stop, s.name_tc, parseFloat(s.lat), parseFloat(s.long))
          : addStop(1, row.stop, row.stop, null, null);
      });
      routes.push([1, route,
        bound === 'O' ? meta.orig_tc : meta.dest_tc,
        bound === 'O' ? meta.dest_tc : meta.orig_tc,
        idxs, bound, '']);
    });
  });
  // Green minibus
  const regionNames = { HKI: '港島', KLN: '九龍', NT: '新界' };
  (src.gmbVariants || []).forEach(variant => {
    (variant.directions || []).forEach(d => {
      const rows = ((src.gmbRouteStops[variant.route_id + '-' + d.route_seq] || [])
        .slice().sort((a, b) => a.stop_seq - b.stop_seq));
      if (rows.length < 2) return;
      const idxs = rows.map(row => {
        const c = src.gmbStopCoords[String(row.stop_id)];
        return addStop(2, row.stop_id, row.name_tc,
          c ? c[0] : null, c ? c[1] : null);
      });
      const desc = (variant.description_tc || '').trim();
      let extra = regionNames[variant.region] || variant.region;
      if (desc && desc !== '正常班次') extra += ' · ' + desc;
      routes.push([2, variant.route_code, d.orig_tc, d.dest_tc, idxs,
        variant.route_id + '/' + d.route_seq, extra]);
    });
  });
  // MTR
  const mtrRows = parseCsvRows(src.mtrCsv)
    .filter(r => r['Line Code'] && r['Station Code']);
  const stationInfo = {};
  mtrRows.forEach(r => {
    const code = r['Station Code'].trim();
    if (!stationInfo[code]) stationInfo[code] = r['Chinese Name'].trim();
  });
  const deriveCoords = name => {
    const cand = stops.filter(s => s[0] !== 3 && s[3] != null &&
      (s[2] === '港鐵' + name + '站' || s[2] === name + '站' ||
       s[2].startsWith('港鐵' + name + '站') ||
       s[2].startsWith(name + '站(') || s[2].startsWith(name + '站（')));
    if (!cand.length) return null;
    const med = arr => {
      const a = arr.slice().sort((x, y) => x - y);
      return a[Math.floor(a.length / 2)];
    };
    const mLat = med(cand.map(s => s[3])), mLng = med(cand.map(s => s[4]));
    const near = cand.filter(s =>
      Math.abs(s[3] - mLat) < 0.01 && Math.abs(s[4] - mLng) < 0.01);
    return [near.reduce((sum, s) => sum + s[3], 0) / near.length,
            near.reduce((sum, s) => sum + s[4], 0) / near.length];
  };
  Object.keys(stationInfo).forEach(code => {
    const name = stationInfo[code];
    const bundled = bundledStop.get('3|' + code);
    const coords = (bundled && bundled[3] != null
      ? [bundled[3], bundled[4]] : null) ||
      MTR_MANUAL_COORDS[code] || deriveCoords(name) || [null, null];
    addStop(3, code, name + '站', coords[0], coords[1]);
  });
  const byLineDir = {};
  mtrRows.forEach(r => {
    const k = r['Line Code'].trim() + '|' + r['Direction'].trim();
    (byLineDir[k] = byLineDir[k] || []).push(r);
  });
  Object.keys(byLineDir).sort().forEach(k => {
    const [line, direction] = k.split('|');
    const rows = byLineDir[k].slice()
      .sort((a, b) => parseFloat(a.Sequence) - parseFloat(b.Sequence));
    const idxs = rows.map(r =>
      stopIndex.get('3|' + r['Station Code'].trim()));
    if (idxs.length < 2 || idxs.some(i => i == null)) return;
    const lineName = MTR_LINE_NAMES[line] || line;
    routes.push([3, lineName,
      rows[0]['Chinese Name'].trim(),
      rows[rows.length - 1]['Chinese Name'].trim(),
      idxs, line + '/' + (direction.endsWith('UT') ? 'UP' : 'DOWN'),
      '港鐵' + lineName]);
  });
  // v2.94: website cannot fetch MTR/GMB official sources (no CORS);
  // keep those modes from the bundled dataset, honestly labelled.
  (src.keepModes || []).forEach(mode => {
    ((src.bundled && src.bundled.routes) || [])
      .filter(r => r[0] === mode).forEach(r => {
        const idxs = r[4].map(i => {
          const b = src.bundled.stops[i];
          return b ? addStop(b[0], b[1], b[2], b[3], b[4]) : null;
        });
        if (idxs.length >= 2 && idxs.every(i => i != null))
          routes.push([r[0], r[1], r[2], r[3], idxs, r[5], r[6]]);
      });
  });
  return { date: src.date, stops, routes };
}
/* Carry frequency/fare arrays across a dataset rebuild by route identity. */
function routeIdentityKey(r) {
  return r[0] + '|' + r[1] + '|' + r[5] + '|' + r[2] + '|' + r[3];
}
function remapByRouteIdentity(oldData, newData, oldArray) {
  if (!oldArray) return null;
  const byKey = new Map(), byLoose = new Map();
  oldData.routes.forEach((r, i) => {
    if (oldArray[i] == null) return;
    if (!byKey.has(routeIdentityKey(r))) byKey.set(routeIdentityKey(r), oldArray[i]);
    const loose = r[0] + '|' + r[1] + '|' + r[5];
    if (!byLoose.has(loose)) byLoose.set(loose, oldArray[i]);
  });
  return newData.routes.map(r =>
    byKey.get(routeIdentityKey(r)) ||
    byLoose.get(r[0] + '|' + r[1] + '|' + r[5]) || null);
}


/* MTR alert-page JSON parsers (public website data files, not open data;
   fail-soft to the official isdelay flag). Defensive: incident shapes
   were inferred from the alert page JS, not observed live. */
const MTR_LINE_CODE_NAMES = {
  AEL: '機場快綫', DRL: '迪士尼綫', EAL: '東鐵綫', ISL: '港島綫',
  KTL: '觀塘綫', SIL: '南港島綫', TCL: '東涌綫', TKL: '將軍澳綫',
  TML: '屯馬綫', TWL: '荃灣綫'
};
function parseMtrRyg(json) {
  const items = [];
  const lines = json && json.ryg_status && json.ryg_status.line;
  if (!Array.isArray(lines)) return items;
  const at = (json.ryg_status.lastBuildDate || '').slice(11, 16);
  lines.forEach(l => {
    if (!l || (l.status !== 'red' && l.status !== 'yellow')) return;
    const name = l.line_name_tc || MTR_LINE_CODE_NAMES[l.line_code] ||
      l.line_code;
    items.push({
      id: 'mtr-ryg-' + l.line_code,
      source: '港鐵服務狀況頁',
      title: name + (l.status === 'red' ? '服務受阻' : '服務延誤'),
      detail: '港鐵服務狀況顯示' + name +
        (l.status === 'red' ? '服務受阻' : '有延誤') +
        '，行程時間可能耐過估計。',
      lines: [name], modes: [3],
      severity: l.status === 'red' ? 2 : 1, at
    });
  });
  return items;
}
function stripHtml(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}
function parseMtrAlerts(json) {
  const items = [];
  const data = json && Array.isArray(json.data) ? json.data : [];
  data.forEach(d => {
    if (!d) return;
    const type = String(d.newsType || '').toLowerCase();
    if (!['1', '2', 'alert', 'resumption'].includes(type)) return;
    const codes = [];
    const raw = d.lineCodes;
    if (Array.isArray(raw)) raw.forEach(c =>
      String(c).split(/[/&]/).forEach(x => codes.push(x.trim())));
    else if (typeof raw === 'string')
      raw.split(/[/&]/).forEach(x => codes.push(x.trim()));
    const lines = codes.map(c => MTR_LINE_CODE_NAMES[c]).filter(Boolean);
    items.push({
      id: 'mtr-alert-' + (d.id || items.length),
      source: '港鐵服務狀況頁',
      title: d.alertTitleTc || d.alertTitle || '港鐵服務提示',
      detail: stripHtml(d.alertContentTc || d.alertContent || ''),
      lines, modes: [3],
      severity: type === 'resumption' ? 1 : 2,
      at: (d.issuedTime || '').slice(11, 16)
    });
  });
  return items;
}
/* TD Traffic Notices (planned diversions/service adjustments).
   Filter StartEffectiveDate window -3..+14 days, dedupe TNID. */
function parseTdNotices(xml, nowMs) {
  const items = [];
  if (!xml) return items;
  const seen = new Set();
  const re = /<Notice>([\s\S]*?)<\/Notice>/g;
  let m;
  while ((m = re.exec(xml))) {
    const s = m[1];
    const tnid = xmlTag(s, 'TNID');
    if (!tnid || seen.has(tnid)) continue;
    seen.add(tnid);
    const dateStr = xmlTag(s, 'StartEffectiveDate'); // dd.MM.yyyy
    const dm = dateStr.match(/(\d{2})\.(\d{2})\.(\d{4})/);
    if (!dm) continue;
    const startMs = new Date(Number(dm[3]), Number(dm[2]) - 1,
      Number(dm[1])).getTime();
    const diffDays = (startMs - nowMs) / 86400000;
    if (diffDays < -3 || diffDays > 14) continue;
    const title = xmlTag(s, 'Title_TC');
    if (!title) continue;
    if (/車費/.test(title) && !/改道|暫停|停駛|搬遷|調整服務|服務調整/.test(title))
      continue;
    const content = stripHtml(xmlTag(s, 'Content_TC'));
    const text = title + ' ' + content;
    const modes = [];
    if (/九巴|龍運/.test(text)) modes.push(0);
    if (/城巴/.test(text)) modes.push(1);
    if (/專線小巴|綠色小巴/.test(text)) modes.push(2);
    if (/港鐵/.test(text)) modes.push(3);
    if (!modes.length) modes.push(0, 1, 2);
    // Route codes named in the title (conservative: title only)
    const codes = [...new Set(
      (title.match(/\b[A-Z]?\d{1,3}[A-Z]?\b/g) || [])
        .filter(c => /\d/.test(c)))];
    items.push({
      id: 'td-notice-' + tnid,
      source: '運輸署交通通告',
      title,
      detail: (content && !/filemanager/.test(content)
        ? content.slice(0, 300) : '') +
        '（生效日期 ' + dateStr + '；詳情見運輸署通告）',
      codes, modes, severity: 1,
      at: dateStr,
      url: 'https://www.td.gov.hk/tc/traffic_notices/index_id_' +
        tnid + '.html'
    });
  }
  return items;
}


/* TD routes-fares bulk XML for green minibuses (3 requests instead of
   ~1,740 operator calls; ROUTE_ID/STOP_ID are the operator IDs, so ETA
   parameters carry over). TD edition is biweekly — labelled in UI. */
function tdTerminusClean(name) {
  return String(name || '')
    .replace(/[（(][^）)]*(循環線|特別班次|經[^）)]*)[）)]\s*$/g, '')
    .trim();
}
function parseTdGmb(routeXml, rstopXml) {
  const variants = [];
  const byId = new Map();
  const routeRe = /<ROUTE>([\s\S]*?)<\/ROUTE>/g;
  let m;
  while ((m = routeRe.exec(routeXml || ''))) {
    const s = m[1];
    const variant = {
      route_id: xmlTag(s, 'ROUTE_ID'),
      route_code: xmlTag(s, 'ROUTE_NAMEC'),
      region: xmlTag(s, 'DISTRICT'),
      description_tc: '',
      _start: tdTerminusClean(xmlTag(s, 'LOC_START_NAMEC')),
      _end: tdTerminusClean(xmlTag(s, 'LOC_END_NAMEC')),
      directions: []
    };
    if (!variant.route_id || !variant.route_code) continue;
    variants.push(variant);
    byId.set(variant.route_id, variant);
  }
  const routeStops = {};
  const seqsByRoute = new Map();
  const rstopRe = /<RSTOP>([\s\S]*?)<\/RSTOP>/g;
  while ((m = rstopRe.exec(rstopXml || ''))) {
    const s = m[1];
    const rid = xmlTag(s, 'ROUTE_ID'), seq = xmlTag(s, 'ROUTE_SEQ');
    if (!rid || !seq) continue;
    const key = rid + '-' + seq;
    (routeStops[key] = routeStops[key] || []).push({
      stop_seq: Number(xmlTag(s, 'STOP_SEQ')),
      stop_id: xmlTag(s, 'STOP_ID'),
      name_tc: xmlTag(s, 'STOP_NAMEC')
    });
    if (!seqsByRoute.has(rid)) seqsByRoute.set(rid, new Set());
    seqsByRoute.get(rid).add(seq);
  }
  variants.forEach(v => {
    const seqs = [...(seqsByRoute.get(v.route_id) || [])]
      .sort((a, b) => Number(a) - Number(b));
    v.directions = seqs.map(seq => ({
      route_seq: seq,
      orig_tc: seq === '2' ? v._end : v._start,
      dest_tc: seq === '2' ? v._start : v._end
    }));
    delete v._start; delete v._end;
  });
  return { variants: variants.filter(v => v.directions.length), routeStops };
}
/* 1823 public holidays JSON -> sorted YYYYMMDD list (future only). */
function parseHolidays1823(json, nowMs) {
  const out = new Set();
  try {
    const events = json.vcalendar[0].vevent || [];
    events.forEach(e => {
      const d = Array.isArray(e.dtstart) ? e.dtstart[0] : e.dtstart;
      const v = typeof d === 'string' ? d : (d && (d.value || d['#text']));
      const m = String(v || '').match(/(\d{4})-?(\d{2})-?(\d{2})/);
      if (!m) return;
      const key = m[1] + m[2] + m[3];
      const ms = new Date(Number(m[1]), Number(m[2]) - 1,
        Number(m[3])).getTime();
      if (ms >= nowMs - 86400000) out.add(key);
    });
  } catch (e) { /* return what we have */ }
  return [...out].sort();
}


/* ---------- v2.17 ten features (pure helpers) ---------- */
/* 3. 尾班車警告: warn when last estimated boarding is within
   60 min or just passed (festival-aware via lastDeparture).
   Fallback routes (no freq data) -> null, never guess. */
function lastBusWarning(routeIdx, boardPos, nowMs) {
  const last = lastDeparture(routeIdx, boardPos, nowMs);
  if (last == null) return null;
  const minsLeft = Math.round((last - nowMs) / 60000);
  if (minsLeft > 60) return null;
  if (minsLeft < -180) return null; // long gone; not tonight's story
  return { lastMs: last, minsLeft, passed: minsLeft < 0 };
}
/* v3.11 尾班車提醒 (米 approved optimisation 1): is the next
   departure from this stop the final service of the day, has it
   already gone (no more tonight), or is service still running?
   All from the frequency snapshot + festival windows, so times
   are estimates unless the window is an exact scheduled one.
   Fallback routes (no data) -> null, never guess. */
function lastServiceInfo(routeIdx, boardPos, alightPos, readyMs) {
  const cand = lastDeparture(routeIdx, boardPos, readyMs, alightPos);
  if (cand == null) return null;
  // After midnight, tonight's last departure belongs to yesterday's
  // service day; lastDeparture(readyMs) returns tomorrow night's.
  const prevLast = lastDeparture(routeIdx, boardPos,
    readyMs - 12 * 3600000, alightPos);
  const last = prevLast != null && prevLast >= readyMs - 30 * 60000 &&
    prevLast < cand ? prevLast : cand;
  if (prevLast != null && readyMs > prevLast &&
      readyMs - prevLast < 6 * 3600000) {
    const nd0 = nextDeparture(routeIdx, boardPos, readyMs, 720,
      alightPos);
    if (!nd0 || nd0.boardMs - readyMs > 90 * 60000)
      return { state: 'passed', lastMs: prevLast,
               nextMs: nd0 ? nd0.boardMs : null };
  }
  const nd = nextDeparture(routeIdx, boardPos, readyMs, 720, alightPos);
  if (nd && nd.boardMs <= last + 30 * 60000) {
    const following = nextDeparture(routeIdx, boardPos,
      nd.boardMs + 90000, 240, alightPos);
    if (!following || following.boardMs > last + 60 * 60000)
      return { state: 'last', lastMs: last, boardMs: nd.boardMs,
               exact: !!nd.exact, festival: nd.festival || null };
    return { state: 'running', lastMs: last, boardMs: nd.boardMs };
  }
  if (readyMs > last && readyMs - last < 6 * 3600000)
    return { state: 'passed', lastMs: last,
             nextMs: nd ? nd.boardMs : null };
  return { state: 'running', lastMs: last,
           boardMs: nd ? nd.boardMs : null };
}
/* Sequential per-leg last-service warnings for one option.
   departMs = leaving origin; timed legs carry boardMs/alightMs.
   A later leg whose ready time is after its last departure is a
   missed connection; a first leg already past last is no service
   tonight. Returns [{legIndex, state, lastMs, nextMs}]. */
function optionLastServiceWarnings(option, departMs) {
  if (!option || !option.legs || !option.legs.length) return [];
  const out = [];
  let t = departMs + walkMinutes(option.walk1) * 60000;
  for (let i = 0; i < option.legs.length; i++) {
    const leg = option.legs[i];
    const ready = leg.boardMs != null
      ? Math.min(t, leg.boardMs) : t;
    let info = null;
    try {
      info = lastServiceInfo(leg.route, leg.boardPos, leg.alightPos,
        ready);
    } catch (e) { info = null; }
    if (info && info.state === 'last')
      out.push({ legIndex: i, state: 'last', lastMs: info.lastMs,
                 boardMs: info.boardMs, exact: info.exact });
    else if (info && info.state === 'passed')
      out.push({ legIndex: i,
                 state: i === 0 ? 'no-service' : 'missed-connection',
                 lastMs: info.lastMs, nextMs: info.nextMs });
    const board = leg.boardMs != null ? leg.boardMs
      : t + (leg.waitMin || 5) * 60000;
    t = (leg.alightMs != null ? leg.alightMs
      : board + (leg.rideMin || 0) * 60000);
    if (i < option.legs.length - 1)
      t += transferMinutesAt(option, i) * 60000;
  }
  return out;
}
/* v3.17 首班車提示 (item 1), mirror of the v3.11 last-service
   logic: earliest estimated boarding at boardPos on the service
   day containing dayMs, from frequency windows + festival
   windows shifted by terminus->boarding ride time. Fallback
   routes (no frequency data) -> null, never guess. Evening-only
   windows (start >= 20:00) are not a "first service" worth an
   early-morning label. */
function firstDeparture(routeIdx, boardPos, dayMs, alightPos) {
  const { wins, fallback } = freqWindows(routeIdx);
  if (fallback) return null;
  const offsetMs = rideMinutes(routeIdx, 0, boardPos) * 60000;
  const base = new Date(dayMs);
  base.setHours(0, 0, 0, 0);
  const dayWins = wins.filter(w => windowApplies(w, base))
    .concat(festivalWindows(routeIdx, boardPos, alightPos, base));
  let best = null;
  for (const w of dayWins) {
    if (w[1] >= 1200) continue;
    const start = base.getTime() + w[1] * 60000 + offsetMs;
    if (!best || start < best.firstMs)
      best = { firstMs: start, exact: w[1] === w[2],
               festival: w[6] || null,
               headwayLow: w[3] / 10, headwayHigh: w[4] / 10 };
  }
  return best;
}
/* State at readyMs: 'before-first' (尚未開車，首班約 HH:MM),
   'first' (this boarding is the first service), or 'running'.
   Festival overnight service from yesterday counts as running:
   a departure before today's first means trains are still
   running overnight, never a false 尚未開車. */
function firstServiceInfo(routeIdx, boardPos, alightPos, readyMs) {
  const fd = firstDeparture(routeIdx, boardPos, readyMs, alightPos);
  if (!fd) return null;
  if (readyMs <= fd.firstMs + 30000) {
    const nd = nextDeparture(routeIdx, boardPos, readyMs, 720,
      alightPos);
    if (nd && nd.boardMs < fd.firstMs - 60000)
      return { state: 'running', firstMs: fd.firstMs,
               boardMs: nd.boardMs, festival: nd.festival || null };
    return { state: readyMs >= fd.firstMs - 90000
               ? 'first' : 'before-first',
             firstMs: fd.firstMs,
             waitMin: Math.max(0, (fd.firstMs - readyMs) / 60000),
             exact: fd.exact, festival: fd.festival };
  }
  return { state: 'running', firstMs: fd.firstMs, exact: fd.exact };
}
/* Sequential per-leg first-service notes for one option, like
   optionLastServiceWarnings. Only near-term first services are
   noted (within 4 hours) so daytime/evening cards stay quiet. */
function optionFirstServiceWarnings(option, departMs) {
  if (!option || !option.legs || !option.legs.length) return [];
  const out = [];
  let t = departMs + walkMinutes(option.walk1) * 60000;
  for (let i = 0; i < option.legs.length; i++) {
    const leg = option.legs[i];
    const ready = leg.boardMs != null
      ? Math.min(t, leg.boardMs) : t;
    let info = null;
    try {
      info = firstServiceInfo(leg.route, leg.boardPos,
        leg.alightPos, ready);
    } catch (e) { info = null; }
    if (info && info.state !== 'running' && info.waitMin <= 240)
      out.push({ legIndex: i, state: info.state,
                 firstMs: info.firstMs, waitMin: info.waitMin,
                 exact: info.exact });
    const board = leg.boardMs != null ? leg.boardMs
      : t + (leg.waitMin || 5) * 60000;
    t = (leg.alightMs != null ? leg.alightMs
      : board + (leg.rideMin || 0) * 60000);
    if (i < option.legs.length - 1)
      t += transferMinutesAt(option, i) * 60000;
  }
  return out;
}
/* v3.17 班次異常提示 (item 5): NO fabricated history. Only the
   gap this device just observed in live ETAs, compared with the
   published frequency headway. Warn when the next live departure
   is at least 10 minutes away AND more than 1.5x the published
   headway (upper end of the band), and clearly later than the
   scheduled grid says, so a sparse period or a service break is
   never dressed up as an anomaly. Timetable-marked times
   （未開出） are not live observations and are ignored.
   extraMin = observed wait minus published headway. */
function serviceGapInfo(etas, headwayMin, opts) {
  const o = opts || {};
  const nowMs = o.nowMs == null ? Date.now() : o.nowMs;
  if (!etas || !etas.length || !(headwayMin > 0)) return null;
  const waits = etas
    .filter(e => e && !/未開出/.test(e.rmk || ''))
    .map(e => e.at != null ? (e.at - nowMs) / 60000 : e.mins)
    .filter(v => v != null && isFinite(v) && v >= -1)
    .sort((a, b) => a - b);
  if (!waits.length) return null;
  const waitMin = Math.max(0, waits[0]);
  if (waitMin < 10 || waitMin <= 1.5 * headwayMin) return null;
  if (o.scheduledWaitMin != null &&
      waitMin < o.scheduledWaitMin + 10) return null;
  return { waitMin: Math.round(waitMin), headwayMin,
           gapMin: Math.round(waitMin),
           extraMin: Math.max(1, Math.round(waitMin - headwayMin)) };
}
/* Card-level gap check for an option's first leg from its live
   ETAs. Before the first service a long wait is expected, not
   sparse; fallback routes (no published headway) never warn. */
function optionServiceGap(option, etas, nowMs) {
  if (!option || option._walkOnly || !option.legs ||
      !option.legs.length || !etas || !etas.length) return null;
  const leg = option.legs[0];
  const walkMin = walkMinutes(option.walk1);
  const readyMs = nowMs + walkMin * 60000;
  const fs = firstServiceInfo(leg.route, leg.boardPos,
    leg.alightPos, readyMs);
  if (fs && fs.state === 'before-first') return null;
  const nd = nextDeparture(leg.route, leg.boardPos, readyMs, 240,
    leg.alightPos);
  if (!nd || nd.fallback) return null;
  const catchable = etas.filter(e => e && e.mins != null &&
    e.mins >= walkMin - 1);
  if (!catchable.length) return null;
  return serviceGapInfo(catchable, nd.headwayHigh,
    { nowMs, scheduledWaitMin: walkMin + nd.waitMin });
}
/* 6. 落雨: HKO rain warning active or measurable rain past hour. */
function rainActive(weather, local) {
  return localRainActive(weather, local);
}
/* Rain re-rank: least walking first, MTR bonus (covered), keep
   severe-disruption options deprioritised. Returns new array. */
function rainBoostSort(options) {
  return [...options].sort((a, b) =>
    ((b.disruptionSeverity >= 2) - (a.disruptionSeverity >= 2)) ||
    ((optionWalkM(a) - (optionHasMtr(a) ? 300 : 0)) -
     (optionWalkM(b) - (optionHasMtr(b) ? 300 : 0))) ||
    (a.total - b.total));
}
/* 4. 分享行程 text summary. v3.13 一鍵分享俾家人: the chosen
   option as a family-ready message — origin→destination, legs,
   departure/arrival labelled estimate, live next departure at
   share time labelled with the clock time it was checked (or an
   honest no-live note), fare, and the site link exactly once.
   Trilingual via opts.lang; place/stop names go through the
   official-name translator. Link lives in the text (caption)
   once — native image share and clipboard have no url field,
   and text-only share passes url:'' so it never doubles. */
const SHARE_SITE_URL = 'https://ricelee1106-create.github.io/hk-transport/';
const SHARE_STRINGS = {
  tc: { head: '🚌 米等車搭法：', total: '全程約 ', mins: ' 分鐘',
    fare: '車費約 $', walk: '步行約 ', metres: ' 米',
    depart: '出發約 ', arrive: '到達約 ', estimate: '（估計）',
    walkOnly: '🚶 步行直達，約 ', walkOnly2: ' 米，唔使搭車',
    change: '轉車：', towards: ' 往', board: '上車 → ',
    alight: '落車（', stops: ' 個站，約 ', rideEnd: ' 分鐘）',
    liveAt: '🕐 即時班次（', liveChecked: ' 查）：下一班 ',
    liveIn: ' 分鐘（約 ', liveDeparts: ' 開出）· ',
    liveNow: '即將到站（約 ', noLive: '⚠️ 暫無即時班次，上面時間係估計',
    more: '即時班次同其他搭法：',
    identity: '♥ 由一個普通香港人自己研發，方便大眾嘅交通 APP' },
  sc: { head: '🚌 米等车路线：', total: '全程约 ', mins: ' 分钟',
    fare: '车费约 $', walk: '步行约 ', metres: ' 米',
    depart: '出发约 ', arrive: '到达约 ', estimate: '（估计）',
    walkOnly: '🚶 步行直达，约 ', walkOnly2: ' 米，不用乘车',
    change: '转车：', towards: ' 往', board: '上车 → ',
    alight: '下车（', stops: ' 个站，约 ', rideEnd: ' 分钟）',
    liveAt: '🕐 实时班次（', liveChecked: ' 查）：下一班 ',
    liveIn: ' 分钟（约 ', liveDeparts: ' 开出）· ',
    liveNow: '即将到站（约 ', noLive: '⚠️ 暂无实时班次，上面时间是估计',
    more: '实时班次和其他路线：',
    identity: '♥ 由一个普通香港人自己研发，方便大众的交通 APP' },
  en: { head: '🚌 Mai Dang Che journey: ', total: 'About ',
    mins: ' min in total', fare: 'Fare about $', walk: 'walk about ',
    metres: ' m', depart: 'Leave about ', arrive: 'arrive about ',
    estimate: ' (estimate)',
    walkOnly: '🚶 Walk direct, about ', walkOnly2: ' m, no vehicle needed',
    change: 'Change: ', towards: ' towards ', board: ' board → ',
    alight: ' alight (', stops: ' stops, about ', rideEnd: ' min)',
    liveAt: '🕐 Live departures (checked ', liveChecked: '): next in ',
    liveIn: ' min (departs about ', liveDeparts: ') · ',
    liveNow: 'arriving now (about ', noLive:
      '⚠️ No live departures right now; times above are estimates',
    more: 'Live times and other journeys: ',
    identity: '♥ A transport app made by an ordinary Hong Kong person, for everyone' }
};
function shareName(name, lang) {
  if (!name) return '';
  return lang === 'tc' ? name : translateUiText(name, lang);
}
function shareJourneyText(from, to, option, fareTotal, opts) {
  const o = opts || {};
  const lang = ['tc', 'sc', 'en'].includes(o.lang) ? o.lang : 'tc';
  const L = SHARE_STRINGS[lang];
  const nowMs = o.nowMs == null ? Date.now() : o.nowMs;
  const fromName = lang === 'en' && from.nameEn ? from.nameEn
    : shareName(from.name, lang);
  const toName = lang === 'en' && to.nameEn ? to.nameEn
    : shareName(to.name, lang);
  const lines = [L.head + fromName + ' → ' + toName,
    L.total + Math.round(option.total) + L.mins +
    (fareTotal != null ? ' · ' + L.fare + fareTotal : '') +
    ' · ' + L.walk + Math.round(optionWalkM(option)) + L.metres];
  const depMs = option.departMs != null ? option.departMs : nowMs;
  const arrMs = option.arrivalMs != null ? option.arrivalMs
    : depMs + option.total * 60000;
  lines.push(L.depart + clockText(depMs) + ' · ' + L.arrive +
    clockText(arrMs) + L.estimate);
  if (option._walkOnly) {
    lines.push(L.walkOnly + Math.round(option._walkDist) + L.walkOnly2);
  } else {
    const eta = (option._firstEtas || []).find(e => e && e.mins != null);
    if (eta && option.legs.length) {
      const etaMs = eta.at != null ? eta.at : nowMs + eta.mins * 60000;
      const wait = Math.max(0, Math.round((etaMs - nowMs) / 60000));
      lines.push(wait <= 0
        ? L.liveAt + clockText(nowMs) + L.liveChecked + L.liveNow +
          clockText(etaMs) + L.liveDeparts +
          routeCode(option.legs[0].route)
        : L.liveAt + clockText(nowMs) + L.liveChecked + wait +
          L.liveIn + clockText(etaMs) + L.liveDeparts +
          routeCode(option.legs[0].route));
    } else if (option._liveFirst === false) {
      lines.push(L.noLive);
    }
    option.legs.forEach((leg, i) => {
      lines.push((i ? L.change : '') + routeCode(leg.route) +
        L.towards + shareName(routeDest(leg.route), lang) +
        (lang === 'en' ? ', ' : '，') +
        shareName(stopName(leg.boardStop), lang) + L.board +
        shareName(stopName(leg.alightStop), lang) + L.alight +
        (leg.alightPos - leg.boardPos) + L.stops +
        Math.round(leg.rideMin) + L.rideEnd);
    });
  }
  lines.push(L.more + SHARE_SITE_URL);
  lines.push(L.identity);
  return lines.join('\n');
}
/* v3.15 item 1: one-time location snapshot for family. The user
   taps during a journey; we take a FRESH GPS fix at tap time and
   share that single point (Google Maps link) with destination and,
   when the fix is plausibly on the chosen journey, stops
   remaining / ETA labelled as estimates. This is NOT live
   tracking: no backend, no background sharing, the fix is never
   stored — the message itself says so. Link discipline: the map
   link appears exactly once in the text; the site link rides in
   the share url field (native bridge / navigator.share append it
   once) and is only written into the text for the clipboard
   fallback (includeSite), so no receiver ever shows it twice. */
const LOC_SHARE_STRINGS = {
  tc: { head: '📍 我而家喺呢度（米等車位置分享）',
    at: '🕐 位置時間：', accuracy: '（GPS 誤差約 ', accuracy2: ' 米）',
    dest: '🎯 我去緊：', route: '🚌 搭緊：',
    stopsLeft: '仲有約 ', stopsLeft2: ' 個站到落車站「',
    stopsLeft3: '」，預計約 ', etaMins: ' 分鐘到目的地（估計）',
    map: '🗺 我而家位置（Google 地圖）：',
    snapshot: '⚠️ 呢個係㩒嗰刻嘅位置，唔會自動更新，唔係即時追蹤；想知最新位置要我再㩒多次分享。',
    privacy: '🔒 位置只係因為我㩒咗分享先俾你睇，米等車唔會儲存我嘅位置。',
    site: '米等車：' },
  sc: { head: '📍 我现在在这里（米等车位置分享）',
    at: '🕐 位置时间：', accuracy: '（GPS 误差约 ', accuracy2: ' 米）',
    dest: '🎯 我正在去：', route: '🚌 正在乘：',
    stopsLeft: '还有约 ', stopsLeft2: ' 个站到下车站「',
    stopsLeft3: '」，预计约 ', etaMins: ' 分钟到目的地（估计）',
    map: '🗺 我现在位置（Google 地图）：',
    snapshot: '⚠️ 这个是点击那刻的位置，不会自动更新，不是实时追踪；想知最新位置要我再点多次分享。',
    privacy: '🔒 位置只是因为我点了分享才给你看，米等车不会储存我的位置。',
    site: '米等车：' },
  en: { head: '📍 I am here right now (Mai Dang Che location share)',
    at: '🕐 Location time: ', accuracy: ' (GPS accuracy about ±',
    accuracy2: ' m)',
    dest: '🎯 I am heading to: ', route: '🚌 Riding: ',
    stopsLeft: 'About ', stopsLeft2: ' stop(s) to my alighting stop “',
    stopsLeft3: '”, arriving in about ', etaMins: ' min (estimate)',
    map: '🗺 My current location (Google Maps): ',
    snapshot: '⚠️ This is my location at the moment I tapped share. It does not update automatically and is not live tracking — I need to tap share again for a newer position.',
    privacy: '🔒 You can see this only because I tapped share; Mai Dang Che does not store my location.',
    site: 'Mai Dang Che: ' }
};
function googleMapsPointUrl(lat, lng) {
  return 'https://www.google.com/maps/search/?api=1&query=' +
    Number(lat).toFixed(6) + ',' + Number(lng).toFixed(6);
}
/* Where on the chosen journey is this fix? Nearest stop along
   each leg; only claim progress when the fix is plausibly on the
   journey (within 1.5 km of a leg stop) — otherwise return null
   and the share simply omits stops/ETA rather than inventing. */
function journeyProgressAt(option, lat, lng) {
  if (!option || !option.legs || !option.legs.length ||
      lat == null || lng == null) return null;
  let best = null;
  option.legs.forEach((leg, li) => {
    const stops = routeStops(leg.route);
    for (let pos = leg.boardPos; pos <= leg.alightPos; pos++) {
      const si = stops[pos];
      if (si == null || stopLat(si) == null) continue;
      const d = haversine(lat, lng, stopLat(si), stopLng(si));
      if (!best || d < best.distM)
        best = { legIndex: li, pos, distM: d };
    }
  });
  if (!best || best.distM > 1500) return null;
  const leg = option.legs[best.legIndex];
  const stopsLeft = Math.max(0, leg.alightPos - best.pos);
  const span = Math.max(1, leg.alightPos - leg.boardPos);
  let etaMin = (leg.rideMin || 0) * stopsLeft / span;
  for (let i = best.legIndex + 1; i < option.legs.length; i++)
    etaMin += (option.legs[i].waitMin || 0) +
      (option.legs[i].rideMin || 0);
  etaMin += (option.walk2 || 0) / 80;
  return { legIndex: best.legIndex, stopsLeft,
    alightStop: leg.alightStop, distM: Math.round(best.distM),
    etaMin: Math.max(0, Math.round(etaMin)) };
}
function locationShareText(opts) {
  const o = opts || {};
  const lang = ['tc', 'sc', 'en'].includes(o.lang) ? o.lang : 'tc';
  const L = LOC_SHARE_STRINGS[lang];
  const nowMs = o.nowMs == null ? Date.now() : o.nowMs;
  const lines = [L.head,
    L.at + clockText(nowMs) +
      (o.accuracy != null && o.accuracy > 0
        ? L.accuracy + Math.round(o.accuracy) + L.accuracy2 : '')];
  if (o.toName) lines.push(L.dest + shareName(o.toName, lang));
  const option = o.option;
  if (option && option.legs && option.legs.length)
    lines.push(L.route + option.legs.map(l => routeCode(l.route))
      .join(lang === 'en' ? ' → ' : ' 轉 '));
  const prog = o.progress !== undefined ? o.progress
    : journeyProgressAt(option, o.lat, o.lng);
  if (prog)
    lines.push(L.stopsLeft + prog.stopsLeft + L.stopsLeft2 +
      shareName(stopName(prog.alightStop), lang) + L.stopsLeft3 +
      prog.etaMin + L.etaMins);
  lines.push(L.map + googleMapsPointUrl(o.lat, o.lng));
  lines.push(L.snapshot);
  lines.push(L.privacy);
  if (o.includeSite) lines.push(L.site + SHARE_SITE_URL);
  return lines.join('\n');
}

/* v3.15 item 3: monthly fare estimate — device-only trip log.
   「搭咗呢程」 records date / mode(s) / route(s) / fare estimate
   from the journey option (optionFare total, so MTR through
   fares and published interchange discounts already counted the
   same way as the fare line). Unknown fare stays null and is
   excluded from totals, labelled — never guessed as $0.
   Bus-to-bus interchange (BBI) discounts have no public dataset
   and are not counted; the UI and export say so. Entries live
   only on this device (store: localStorage on web, app storage
   on Android); nothing is uploaded. */
const TRIP_LOG_KEY = 'tripLogV1';
const TRIP_MODE_NAMES = {
  tc: ['九巴／龍運', '城巴', '綠色小巴', '港鐵', '嶼巴'],
  sc: ['九巴／龙运', '城巴', '绿色小巴', '港铁', '屿巴'],
  en: ['KMB/LWB', 'Citybus', 'Green minibus', 'MTR', 'NLB']
};
function monthKeyOf(atMs) {
  const d = new Date(atMs);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}
function shiftMonth(ym, delta) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(ym || ''));
  if (!m) return monthKeyOf(Date.now());
  const d = new Date(Number(m[1]), Number(m[2]) - 1 + delta, 1);
  return monthKeyOf(d.getTime());
}
function sanitizeTripEntry(e) {
  if (!e || typeof e !== 'object') return null;
  const at = Number(e.at);
  if (!isFinite(at) || at <= 0) return null;
  const legs = (Array.isArray(e.legs) ? e.legs : [])
    .filter(l => l && [0, 1, 2, 3, 4].includes(Number(l.mode)))
    .map(l => ({ mode: Number(l.mode),
      code: String(l.code || '').slice(0, 24),
      fare: l.fare == null || !isFinite(Number(l.fare))
        ? null : Math.max(0, Math.round(Number(l.fare) * 10) / 10) }));
  const fare = e.fare == null || !isFinite(Number(e.fare))
    ? null : Math.max(0, Math.round(Number(e.fare) * 10) / 10);
  return { id: String(e.id || ('t' + at)).slice(0, 40), at,
    from: String(e.from || '').slice(0, 60),
    to: String(e.to || '').slice(0, 60),
    legs, fare, manual: !!e.manual };
}
function sanitizeTripLog(raw) {
  let arr = raw;
  if (typeof raw === 'string') {
    try { arr = JSON.parse(raw); } catch (e) { arr = []; }
  }
  if (!Array.isArray(arr)) return [];
  return arr.map(sanitizeTripEntry).filter(Boolean)
    .sort((a, b) => b.at - a.at).slice(0, 2000);
}
function tripEntryFromOption(from, to, option, fare, atMs) {
  const at = atMs == null ? Date.now() : atMs;
  if (option && option._walkOnly)
    return sanitizeTripEntry({ id: 't' + at, at,
      from: from && from.name, to: to && to.name,
      legs: [], fare: 0 });
  const comps = fare && (fare.components || fare.legs) || [];
  const legs = (option.legs || []).map((leg, i) => {
    const comp = comps.find(c => c && c._firstLeg === leg);
    const included = comps.some(c => c && c._firstLeg !== leg &&
      c._lastLeg && option.legs.indexOf(c._firstLeg) < i &&
      option.legs.indexOf(c._lastLeg) >= i);
    return { mode: routeMode(leg.route), code: routeCode(leg.route),
      fare: comp ? comp.fare : included ? 0 : null };
  });
  return sanitizeTripEntry({ id: 't' + at, at,
    from: from && from.name, to: to && to.name, legs,
    fare: fare && fare.known ? fare.total : null });
}
function manualTripEntry(input) {
  const o = input || {};
  const mode = Number(o.mode);
  if (![0, 1, 2, 3, 4].includes(mode)) return { error: 'mode' };
  const fare = Number(o.fare);
  if (o.fare === '' || o.fare == null || !isFinite(fare) || fare < 0 ||
      fare > 1000) return { error: 'fare' };
  let at = o.atMs;
  if (at == null && o.dateStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(o.dateStr));
    if (!m) return { error: 'date' };
    at = new Date(Number(m[1]), Number(m[2]) - 1,
      Number(m[3]), 12).getTime();
  }
  if (at == null || !isFinite(at)) return { error: 'date' };
  const entry = sanitizeTripEntry({ id: 't' + at + 'm', at,
    from: o.from || '', to: o.to || '',
    legs: [{ mode, code: String(o.route || '').trim(), fare }],
    fare, manual: true });
  return entry ? { entry } : { error: 'date' };
}
function monthlyTripSummary(entries, ym) {
  const list = sanitizeTripLog(entries)
    .filter(e => monthKeyOf(e.at) === ym);
  const byMode = {};
  let total = 0, unknown = 0;
  list.forEach(e => {
    if (e.fare == null) unknown++;
    else total += e.fare;
    const seen = new Set();
    e.legs.forEach(l => {
      if (!byMode[l.mode]) byMode[l.mode] = { total: 0, trips: 0 };
      if (l.fare != null) byMode[l.mode].total += l.fare;
      if (!seen.has(l.mode)) { byMode[l.mode].trips++; seen.add(l.mode); }
    });
  });
  Object.values(byMode).forEach(v =>
    { v.total = Math.round(v.total * 10) / 10; });
  return { ym, entries: list, trips: list.length, unknown,
    total: Math.round(total * 10) / 10, byMode };
}
function tripMonths(entries) {
  const set = new Set(sanitizeTripLog(entries)
    .map(e => monthKeyOf(e.at)));
  set.add(monthKeyOf(Date.now()));
  return [...set].sort().reverse();
}
const TRIP_STRINGS = {
  tc: { head: '🧾 米等車車費月結估算（', head2: '）',
    total: '本月估計總車費：$', trips: '程數：', trips2: ' 程',
    unknown: '（另有 ', unknown2: ' 程車費資料暫缺，未計入總數）',
    byMode: '按交通工具（估計）：', modeTrips: ' 程',
    note: '⚠️ 車費係估算：巴士轉巴士轉乘優惠（BBI）冇公開電子資料，未能計入，實際俾嘅錢可能少啲；長者／小童等優惠以你揀嘅車費類型計。記錄只存喺呢部裝置，冇上載。',
    site: '米等車：' },
  sc: { head: '🧾 米等车车费月结估算（', head2: '）',
    total: '本月估计总车费：$', trips: '程数：', trips2: ' 程',
    unknown: '（另有 ', unknown2: ' 程车费资料暂缺，未计入总数）',
    byMode: '按交通工具（估计）：', modeTrips: ' 程',
    note: '⚠️ 车费是估算：巴士转巴士转乘优惠（BBI）没有公开电子资料，未能计入，实际付的钱可能少些；长者／小童等优惠按你选的车费类型计。记录只存在这部装置，没有上载。',
    site: '米等车：' },
  en: { head: '🧾 Mai Dang Che monthly fare estimate (', head2: ')',
    total: 'Estimated fares this month: $', trips: 'Trips: ',
    trips2: '',
    unknown: ' (plus ', unknown2: ' trip(s) with fare data unavailable, excluded from the total)',
    byMode: 'By mode (estimate):', modeTrips: ' trip(s)',
    note: '⚠️ Fares are estimates: bus-to-bus interchange (BBI) discounts have no public dataset and are not counted, so you may actually pay less. Concession fares follow your chosen fare type. Records stay on this device only — nothing is uploaded.',
    site: 'Mai Dang Che: ' }
};
function tripSummaryText(entries, ym, lang, includeSite) {
  const lg = ['tc', 'sc', 'en'].includes(lang) ? lang : 'tc';
  const L = TRIP_STRINGS[lg];
  const s = monthlyTripSummary(entries, ym);
  const lines = [L.head + ym + L.head2,
    L.total + s.total.toFixed(1) + ' · ' + L.trips + s.trips +
      L.trips2 +
      (s.unknown ? L.unknown + s.unknown + L.unknown2 : '')];
  const modes = Object.keys(s.byMode).map(Number).sort();
  if (modes.length) {
    lines.push(L.byMode);
    modes.forEach(m => lines.push('· ' + TRIP_MODE_NAMES[lg][m] +
      ' $' + s.byMode[m].total.toFixed(1) + '（' +
      s.byMode[m].trips + L.modeTrips + '）'));
  }
  lines.push(L.note);
  if (includeSite !== false) lines.push(L.site + SHARE_SITE_URL);
  return lines.join('\n');
}
/* 10. 每日小結 direction by hour: morning -> work, evening -> home. */
function commuteDirection(hour) {
  if (hour >= 5 && hour < 12) return 'work';
  if (hour >= 16 && hour < 24) return 'home';
  return 'work';
}
/* 1. 大字倒數 label from ETA list. */
function countdownLabel(etas, nowMs) {
  const list = (etas || []).filter(e => e.mins != null);
  if (!list.length) return { big: '—', sub: '暫時冇即時班次' };
  const first = list[0];
  const left = first.at != null ? etaMinsLeft(first.at, nowMs) : first.mins;
  const left2 = list[1] && list[1].at != null
    ? etaMinsLeft(list[1].at, nowMs)
    : (list[1] ? list[1].mins : null);
  return {
    big: left <= -1 ? '已到站' : left <= 0 ? '即將到站' : String(left),
    unit: left <= 0 ? '' : '分鐘',
    sub: left2 != null
      ? '再下一班 ' + (left2 <= 0 ? '即將到站' : left2 + ' 分鐘')
      : '之後班次暫未有資料'
  };
}
/* 9. 港鐵出口/設施提示: exits only if bundled data exists
   (window.MTR_EXITS), else accessible-entrance info, honestly
   labelled. Never invent an exit letter. */
const escHtml = s => String(s == null ? '' : s).replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STEP_FREE_KIND = {
  same: '同層出入口', ramp: '斜道', lift: '升降機',
  liftNonMtr: '升降機（非港鐵管理）'
};
/* v3.31 (Alison suggestion, honest phase 1): which exit, and
   which exits are step-free. Sources checked 2026-12-27:
   exit letters/positions from OpenStreetMap (97 stations, 645
   exits, bundled exits.js); step-free exit letters + kind
   (same-level/ramp/lift) from MTR open-data barrier-free
   facilities (90 stations, 241 exits, access.js). Car-door to
   exit mapping is NOT published: MTR open data has only
   lines/fares/barrier-free CSVs, Exit_Coordinate_X_Y is empty
   in every row, and 快捷出站 car/door advice lives only inside
   MTR Mobile. So we never invent a car number; the hint says
   so and points riders who want it to MTR Mobile. */
function mtrExitAdvice(stopIdx, destLat, destLng, exitsData,
    accessData, accessible) {
  const code = stopId(stopIdx);
  const raw = (exitsData && exitsData[code]) || [];
  const byExit = new Map();
  raw.forEach(e => {
    if (!e || !e.exit) return;
    const d = destLat != null && e.lat != null
      ? haversine(destLat, destLng, e.lat, e.lng) : null;
    const prev = byExit.get(e.exit);
    if (!prev || (d != null && (prev.distM == null || d < prev.distM)))
      byExit.set(e.exit, { exit: e.exit, desc: e.desc || '',
        lat: e.lat, lng: e.lng, distM: d });
  });
  const exits = [...byExit.values()];
  const stepFree = ((accessData && accessData.exits &&
    accessData.exits[code]) || []).map(x => {
      const hit = byExit.get(x.exit);
      return { exit: x.exit, kind: x.kind,
        distM: hit ? hit.distM : null,
        desc: hit ? hit.desc : '' };
    });
  if (!exits.length && !stepFree.length) return null;
  const nearest = list => list.filter(x => x.distM != null)
    .sort((a, b) => a.distM - b.distM)[0] || list[0] || null;
  let main = nearest(exits);
  if (accessible && stepFree.length) {
    const sf = nearest(stepFree);
    if (sf) main = { exit: sf.exit, desc: sf.desc,
      distM: sf.distM, stepFreeKind: sf.kind };
  }
  return { code, main, exits, stepFree,
    stationStepFree: accessData && accessData.stations
      ? accessData.stations[code] : null };
}
function mtrStationHint(stopIdx, destLat, destLng, exitsData,
    accessible) {
  if (routeMode === undefined) return '';
  const advice = mtrExitAdvice(stopIdx, destLat, destLng,
    exitsData, ACCESS_DATA, accessible);
  if (advice && advice.main) {
    const m = advice.main;
    let html = '🚪 ' + stopName(stopIdx) + '建議用 ' +
      '<span class="nowrap">' + escHtml(m.exit) + ' 出口</span>' +
      (m.desc ? '（' + escHtml(m.desc) + '）' : '') +
      (m.distM != null ? '，<span class="nowrap">距目的地約 ' +
        Math.round(m.distM) + ' 米</span>' : '');
    if (advice.stepFree.length)
      html += '；♿ 無障礙出口：' + advice.stepFree.map(x =>
        escHtml(x.exit) + '（' +
        (STEP_FREE_KIND[x.kind] || x.kind) + '）').join('、') +
        '（港鐵無障礙設施資料，唔係升降機即時狀態）';
    html += '（出口資料：OpenStreetMap，僅供參考，以站內指示牌為準）' +
      '<br>🚇 車廂門對應出口未有公開資料，米等車唔估車卡編號；' +
      '想按出口知邊卡邊道門上車，可用 MTR Mobile「快捷出站」查。';
    return html;
  }
  const code = stopId(stopIdx);
  const acc = ACCESS_DATA && ACCESS_DATA.stations
    ? ACCESS_DATA.stations[code] : null;
  if (acc === true)
    return '♿ ' + stopName(stopIdx) +
      '有無障礙出入口（港鐵設施資料，唔係升降機即時狀態）；' +
      '出口位置請跟站內指示牌。';
  if (acc === false)
    return '♿ ' + stopName(stopIdx) +
      '未確認有無障礙出入口，出口位置請跟站內指示牌。';
  return '';
}
/* 7. 繁/簡/英 UI dictionary (core strings; place/route names
   stay original; untranslated keys fall back to 繁體）. */
const LANGS = [
  { key: 'tc', name: '繁體中文' },
  { key: 'sc', name: '简体中文' },
  { key: 'en', name: 'English' }
];
const I18N = {
  nearby: ['附近', '附近', 'Nearby'],
  journey: ['去邊度', '去哪里', 'Journey'],
  routes: ['查路線', '查路线', 'Routes'],
  favs: ['收藏', '收藏', 'Favourites'],
  settings: ['設定', '设置', 'Settings'],
  detect: ['📍 偵測位置', '📍 定位', '📍 Locate me'],
  search: ['搜尋', '搜索', 'Search'],
  returnLoc: ['📍 返去我而家位置', '📍 回到我现在位置', '📍 Back to my location'],
  goHome: ['🏠 返屋企', '🏠 回家', '🏠 Home'],
  goWork: ['💼 返工', '💼 上班', '💼 Work'],
  origin: ['起點', '起点', 'Origin'],
  destination: ['目的地', '目的地', 'Destination'],
  swap: ['⇅ 調轉起點／目的地', '⇅ 交换起点／目的地', '⇅ Swap'],
  departTime: ['出發時間', '出发时间', 'Departure time'],
  nowDepart: ['而家出發', '现在出发', 'Leave now'],
  departAt: ['指定出發時間', '指定出发时间', 'Depart at'],
  arriveBy: ['指定到達時間', '指定到达时间', 'Arrive by'],
  sort: ['優先', '优先', 'Priority'],
  fastest: ['最快', '最快', 'Fastest'],
  cheapest: ['最平', '最便宜', 'Cheapest'],
  leastWalk: ['最少步行', '最少步行', 'Least walking'],
  leastTransfer: ['最少轉車', '最少换乘', 'Fewest transfers'],
  accessFirst: ['無障礙優先', '无障碍优先', 'Step-free first'],
  searchJourney: ['搜尋搭法', '搜索路线', 'Search journeys'],
  theme: ['🎨 介面主題', '🎨 界面主题', '🎨 Theme'],
  fareType: ['車費類型', '车费类型', 'Fare type'],
  reminder: ['提醒', '提醒', 'Reminders'],
    dataUpdate: ['資料更新', '数据更新', 'Data update'],
  language: ['🌐 語言 / Language', '🌐 语言 / Language', '🌐 Language'],
  share: ['📤 分享行程', '📤 分享行程', '📤 Share journey'],
  copied: ['已複製行程文字，可以貼去 WhatsApp 俾朋友。',
    '已复制行程文字，可以粘贴到 WhatsApp 给朋友。',
    'Journey copied — paste it into WhatsApp to share.'],
  countdown: ['⏱ 大字倒數', '⏱ 大字倒数', '⏱ Big countdown'],
  nextBus: ['下一班', '下一班', 'Next'],
  close: ['關閉', '关闭', 'Close'],
  lastBus: ['尾班車', '末班车', 'Last service'],
  rainPick: ['🌧 落雨推介：少步行', '🌧 下雨推荐：少步行',
    '🌧 Rain pick: less walking'],
  commute: ['每日通勤小結', '每日通勤小结', 'Daily commute'],
  getOffNow: ['下一站落車！', '下一站下车！', 'Get off at the next stop!'],
  getOffOk: ['知道喇', '知道了', 'Got it'],
  getOffAt: ['落車', '下车', 'Get off here'],
  lastServiceEst: ['尾班車（按班次頻率估計）', '末班车（按班次频率估计）',
    'Last service (estimated from frequency)'],
  lastServiceGone: ['尾班車已開出，今晚冇車（估計）',
    '末班车已开出，今晚没车（估计）',
    'Last service has gone — no more tonight (estimate)'],
  lastServiceNext: ['下一班約', '下一班约', 'Next service about'],
  missedConnection: ['趕唔切尾班車接駁（估計）', '赶不上末班车接驳（估计）',
    'Misses the last connecting service (estimate)'],
  thisIsLast: ['呢班係尾班車，唔好錯過', '这班是末班车，不要错过',
    'This is the last service — do not miss it'],
  firstServiceEst: ['首班車（按班次頻率估計）', '首班车（按班次频率估计）',
    'First service (estimated from frequency)'],
  notStartedYet: ['尚未開車', '尚未开车', 'Service not started yet'],
  firstServiceAbout: ['首班約', '首班约', 'First service about'],
  thisIsFirst: ['呢班係首班車', '这班是首班车',
    'This is the first service'],
  serviceGap: ['班次疏咗，預多', '班次疏了，预多',
    'Service is sparse — allow about '],
  serviceGapMins: ['分鐘（按即時班次）', '分钟（按实时班次）',
    ' min extra (from live times)'],
  appName: ['米等車', '米等车', 'Mai Dang Che']
};
function t(key, lang) {
  const row = I18N[key];
  if (!row) return key;
  const i = lang === 'sc' ? 1 : lang === 'en' ? 2 : 0;
  return row[i] || row[0];
}

/* v2.31 full i18n phrase table: [繁體， 简体， English].
   Applied to rendered UI text (longest match); place/route/stop
   proper names are not in this table and stay original. */
const I18N_PHRASES = [
['米等車','米等车','Mai Dang Che'],
['九巴 · 城巴 · 港鐵 · 綠色小巴 · 嶼巴','九巴 · 城巴 · 港铁 · 绿色小巴 · 屿巴','KMB · Citybus · MTR · Green minibuses · NLB'],
['九巴／龍運','九巴／龙运','KMB/LWB'],
['綠色小巴','绿色小巴','Green minibus'],
['九巴','九巴','KMB'],['城巴','城巴','Citybus'],['港鐵','港铁','MTR'],
['小巴','小巴','Minibus'],['巴士','巴士','Bus'],
['東鐵綫','东铁线','East Rail Line'],['觀塘綫','观塘线','Kwun Tong Line'],
['荃灣綫','荃湾线','Tsuen Wan Line'],['港島綫','港岛线','Island Line'],
['屯馬綫','屯马线','Tuen Ma Line'],['將軍澳綫','将军澳线','Tseung Kwan O Line'],
['東涌綫','东涌线','Tung Chung Line'],['機場快綫','机场快线','Airport Express'],
['迪士尼綫','迪士尼线','Disneyland Resort Line'],['南港島綫','南港岛线','South Island Line'],
['天氣載入中…','天气载入中…','Loading weather…'],
['天氣資料暫時攞唔到，㩒詳情再試','天气资料暂时取不到，点击详情再试','Weather unavailable — tap Details to retry'],
['詳情 ▾','详情 ▾','Details ▾'],['收起詳情 ▴','收起详情 ▴','Hide details ▴'],
['詳情','详情','Details'],['展開 ▸','展开 ▸','Expand ▸'],['收起 ▴','收起 ▴','Collapse ▴'],
['🎄 聖誕安排','🎄 圣诞安排','🎄 Christmas arrangements'],['則提示','则提示',' alert(s)'],['⛔ 嚴重提示','⛔ 严重提示','⛔ Serious alert'],
['展開','展开','Expand'],['收起','收起','Collapse'],
['搜尋目的地：地點／車站／大廈','搜索目的地：地点／车站／大厦','Search destination: place / station / building'],
['篩選／睇其他地區附近嘅車','筛选／看其他地区附近的车','Filters / buses near other districts'],
['點用：先㩒「偵測位置」，再喺上面搜尋目的地，就會列出由你位置去嗰度嘅唔同交通搭法，目的地附近嘅車喺下面。想睇其他地區附近嘅車，㩒下面地區掣轉中心。入過嘅地點會自動記低（只存喺呢部機）；GPS 位置唔會儲存。','用法：先点击「定位」，再在上面搜索目的地，就会列出从你位置到那里的不同交通路线，目的地附近的车在下面。想看其他地区附近的车，点击下面地区按钮切换中心。输入过的地点会自动记录（只存在这部手机）；GPS 位置不会储存。','How to use: tap Locate me first, then search a destination above to see transport options from your location, with buses near the destination below. To browse another district, tap a district below. Entered places are remembered on this device only; your GPS location is never stored.'],
['300米','300米','300 m'],['500米','500米','500 m'],['800米','800米','800 m'],
['最近','最近','Nearest'],['最快有車','最快有车','Soonest bus'],
['🗺 地圖睇附近車站','🗺 地图看附近车站','🗺 Map of nearby stops'],
['入起點：大廈／屋邨／街道／站名','输入起点：大厦／屋邨／街道／站名','Enter origin: building / estate / street / station'],
['入目的地：大廈／屋邨／街道／站名','输入目的地：大厦／屋邨／街道／站名','Enter destination: building / estate / street / station'],
['用我嘅位置','用我的位置','Use my location'],
['指定時間嘅搭法按班次頻率估計，唔係確實開車時間，亦唔係即時班次；冇行嗰個時間嘅路線唔會顯示。','指定时间的路线按班次频率估计，不是确切开车时间，也不是实时班次；那个时间没有服务的路线不会显示。','Timed journeys are estimated from service frequencies, not exact departure times or live data; routes not running then are hidden.'],
['入路線編號／站名／總站名，例：1、6、40、68X','输入路线编号／站名／总站名，例：1、6、40、68X','Enter route no. / stop / terminus, e.g. 1, 6, 40, 68X'],
['㩒入路線睇沿途每個站嘅即時等候時間。','点击路线看沿途每个站的实时等候时间。','Tap a route to see live waiting times at every stop.'],
['介面文字切換；站名用官方譯名，冇官方譯名嘅地點保持原名。','界面文字切换；站名用官方译名，没有官方译名的地点保持原名。','Interface language; station names use official translations, places without one stay original.'],
['顯示每日通勤小結（附近頁頂部）','显示每日通勤小结（附近页顶部）','Show daily commute summary (top of Nearby)'],
['落雨嗰陣推介少步行／港鐵搭法','下雨时推荐少步行／港铁路线','Recommend less-walking / MTR options when raining'],
['揀你鍾意嘅顏色，即刻生效，選擇會記喺呢部機。港鐵線路顏色同巴士公司徽章唔受主題影響，照跟官方顏色。','选你喜欢的颜色，即时生效，选择会记在这部手机。港铁线路颜色和巴士公司徽章不受主题影响，照跟官方颜色。','Pick a colour — it applies instantly and is remembered on this device. MTR line colours and operator badges always stay official.'],
['成人八達通','成人八达通','Adult Octopus'],['小童','小童','Child'],
['長者／合資格 $2','长者／合资格 $2','Elderly / eligible $2'],
['車費已計入港鐵一程','车费已计入港铁一程','Fare included in the through MTR fare'],
['（港鐵轉綫一程計）','（港铁转线一程计）',' (MTR interchange charged as one journey)'],
['車費來源：運輸署／港鐵公司開放數據（DATA.GOV.HK），按上落車站分段計算；港鐵站內轉綫唔出閘，車費按起點站去終點站計一程，唔會逐段相加。轉乘優惠只計港鐵公佈嘅港鐵↔綠色小巴同指定路線優惠，巴士轉巴士優惠冇公開電子資料，未能計入，總車費可能高過實際。冇資料嘅路線會寫「車費資料暫缺」，唔會估。','车费来源：运输署／港铁公司开放数据（DATA.GOV.HK），按上落车站分段计算；港铁站内转线不出闸，车费按起点站去终点站计一程，不会逐段相加。转乘优惠只计港铁公布的港铁↔绿色小巴和指定路线优惠，巴士转巴士优惠没有公开电子资料，未能计入，总车费可能高于实际。没有资料的路线会写「车费资料暂缺」，不会估。','Fares from Transport Department / MTR open data (DATA.GOV.HK), by boarding/alighting section; MTR interchange within the paid area is charged as one journey from origin to destination station, never summed per line. Only published MTR↔green-minibus and specified interchange discounts are counted; bus-to-bus discounts have no public dataset, so totals may exceed the actual charge. Routes without fare data are labelled, never guessed.'],
['預設提早幾耐提醒出門','默认提前多久提醒出门','Default leave-home reminder lead time'],
['通知狀態載入中…','通知状态载入中…','Loading notification status…'],
['開啟通知權限','开启通知权限','Enable notifications'],
['開啟準時提醒','开启准时提醒','Enable exact reminders'],
['落車提醒會喺搭車期間用 GPS（前景服務，通知欄會顯示進行中，可隨時停止）；位置唔會儲存或者傳送。提醒會用少少電，唔用嗰陣唔會追蹤位置。','下车提醒会在乘车期间用 GPS（前景服务，通知栏会显示进行中，可随时停止）；位置不会储存或传送。提醒会用少少电，不用时不会追踪位置。','Get-off reminders use GPS during the ride (foreground service shown in notifications, stop anytime); location is never stored or sent. No tracking when not in use.'],
['直接喺上面入屋企／公司地點（大廈、屋邨、站名都得），㩒「儲存」就得；附近頁一㩒返屋企／返工即刻出搭法。','直接在上面输入家里／公司地点（大厦、屋邨、站名都可以），点击「储存」即可；附近页一键回家／上班即刻出路线。','Enter home/work above (building, estate or station) and tap Save; one-tap Home/Work on Nearby then shows journeys instantly.'],
['資料版本載入中…','资料版本载入中…','Loading data version…'],
['檢查同更新資料','检查和更新资料','Check & update data'],
['還原內置資料','还原内置资料','Restore built-in data'],
['取消更新','取消更新','Cancel update'],
['每日夜晚 12 點後自動檢查更新（App 版背景約午夜檢查一次，有新資料會提示，唔會靜靜雞下載；網站版開頁或頁面開住過午夜會檢查）','每日晚上 12 点后自动检查更新（App 版背景约午夜检查一次，有新资料会提示，不会悄悄下载；网站版开页或页面开着过午夜会检查）','Check daily after midnight (app checks in the background around midnight and prompts if new data is available — never downloads silently; website checks on open, or at midnight if left open)'],
['更新直接向官方公開數據下載（九巴／城巴／綠色小巴／港鐵／運輸署），驗證合格先會換，失敗會保留舊資料。路面交通路段幾何唔可以自動更新，會顯示佢嘅日期；綠色小巴用運輸署雙週版資料，可能比營辦商遲一至三星期。','更新直接向官方公开数据下载（九巴／城巴／绿色小巴／港铁／运输署），验证合格才会换，失败会保留旧资料。路面交通路段几何不可以自动更新，会显示它的日期；绿色小巴用运输署双周版资料，可能比营办商迟一至三星期。','Updates download from official open data (KMB/Citybus/green minibus/MTR/TD) and only replace data after validation; failures keep old data. Traffic segment geometry cannot auto-update (its date is shown); green-minibus data is the TD biweekly edition and may lag operators by 1–3 weeks.'],
['主畫面小工具','主画面小工具','Home-screen widget'],
['長㩒手機主畫面空白位 → 小工具 → 揀「米等車收藏」拖出嚟，就會顯示收藏路線下一班車同天氣，每 30 分鐘自動更新，㩒 ↻ 可以即時更新。','长按手机主画面空白处 → 小工具 → 选「米等车收藏」拖出来，就会显示收藏路线下一班车和天气，每 30 分钟自动更新，点击 ↻ 可以即时更新。','Long-press your home screen → Widgets → drag out “Mai Dang Che Favourites” to see next departures and weather, updated every 30 minutes (tap ↻ to refresh).'],
['💬 意見收集箱','💬 意见收集箱','💬 Feedback box'],
['做得好想讚賞、有咩想改善、想要咩新功能，或者發現資料有錯，都歡迎話俾開發者知，一齊令「米等車」越做越好。','做得好想赞赏、有什么想改善、想要什么新功能，或发现资料有错，都欢迎告诉开发者，一起令「米等车」越做越好。','Praise, improvements, feature ideas or data errors — tell the developer and help make Mai Dang Che better.'],
['意見類型','意见类型','Feedback type'],
['💛 讚賞／鼓勵','💛 赞赏／鼓励','💛 Praise / encouragement'],
['功能建議','功能建议','Feature suggestion'],['報問題','报问题','Report a problem'],
['路線資料有錯','路线资料有错','Route data error'],['其他','其他','Other'],
['意見內容','意见内容','Your feedback'],
['邊樣功能幫到你？話俾開發者知，等佢知邊度做得好 💛','哪样功能帮到你？告诉开发者，让他知道哪里做得好 💛','Which feature helped you? Tell the developer what works well 💛'],
['想要咩新功能？點解有用？','想要什么新功能？为什么有用？','What new feature, and why would it help?'],
['發生咩問題？邊條路線／邊個地點？','发生什么问题？哪条路线／哪个地点？','What went wrong? Which route / place?'],
['邊條路線／邊個站資料有錯？正確係點？','哪条路线／哪个站资料有错？正确是怎样？','Which route/stop data is wrong? What is correct?'],
['寫低你嘅意見…','写下你的意见…','Write your feedback…'],
['聯絡方法（可留空）','联络方法（可留空）','Contact (optional)'],
['電郵／電話（想開發者覆你先填）','电邮／电话（想开发者回复才填）','Email / phone (only if you want a reply)'],
['提交會開你嘅電郵 app，㩒傳送就得；意見會 email 俾開發者。聯絡方法可留空，唔填都交到；填咗即係同意開發者用嚟回覆你。','提交会打开你的电邮 app，点击传送即可；意见会 email 给开发者。联络方法可留空，不填也交到；填了即同意开发者用来回复你。','Submitting opens your email app — just tap send. Contact is optional; if given, the developer may reply to it.'],
['📧 提交意見','📧 提交意见','📧 Send feedback'],
['複製意見文字','复制意见文字','Copy feedback text'],
['☕ 支持小弟（官方收款碼）','☕ 支持开发者（官方收款码）','☕ Support the developer (official codes)'],
['個 App 完全免費。如果覺得好用，歡迎隨心支持，請我飲杯茶、食個包。官方收款碼放喺 app 入面，唔怕俾人改圖換碼。','这个 App 完全免费。如果觉得好用，欢迎随心支持，请我喝杯茶、吃个包。官方收款码放在 app 里面，不怕被人改图换码。','The app is completely free. If it helps, voluntary support (a cup of tea and a bun) is welcome. Official payment codes live inside the app so they cannot be swapped in shared images.'],
['睇官方收款碼','看官方收款码','View official payment codes'],
['PayMe 冇通用一㩒付款連結（瀏覽器開會出 Forbidden）：請長按儲存圖片，再喺 PayMe App 掃碼／由相簿識別；或者用另一部手機掃上面個碼。','PayMe 没有通用一键付款链接（浏览器打开会出 Forbidden）：请长按保存图片，再在 PayMe App 扫码／从相册识别；或用另一部手机扫上面的码。','PayMe has no universal tap-to-pay link (it shows Forbidden in a browser): long-press to save the image, then scan it or pick it from your album in the PayMe app — or scan the code above with another phone.'],
['支付寶HK 冇通用一㩒付款連結：請長按儲存圖片，再喺支付寶HK App 掃碼／由相簿識別；或者用另一部手機掃上面個碼。','支付宝HK 没有通用一键付款链接：请长按保存图片，再在支付宝HK App 扫码／从相册识别；或用另一部手机扫上面的码。','Alipay HK has no universal tap-to-pay link: long-press to save the image, then scan it or pick it from your album in the Alipay HK app — or scan the code above with another phone.'],
['轉數快冇通用一㩒連結：請長按儲存圖片，再喺銀行 App 掃碼／由相簿識別；或者用另一部手機掃上面個碼。','转数快没有通用一键链接：请长按保存图片，再在银行 App 扫码／从相册识别；或用另一部手机扫上面的码。','FPS has no universal tap-to-pay link: long-press to save the image, then scan it or pick it from your album in your bank app — or scan the code above with another phone.'],
['📜 使用條款及免責聲明','📜 使用条款及免责声明','📜 Terms & disclaimer'],
['用之前請睇一睇：私隱及個人資料政策、免責條款、同營辦商冇關嘅聲明、商標同隨心支持嘅講法都寫喺入面。','用之前请看一看：私隐及个人资料政策、免责条款、与营办商无关的声明、商标和随心支持的说法都写在里面。','Please read: privacy & personal data policy, disclaimer, non-affiliation statement, trademarks and voluntary support are explained inside.'],
['睇使用條款及免責聲明','看使用条款及免责声明','Read terms & disclaimer'],
['© 2026 米等車（RICE LEE）版權所有','© 2026 米等车（RICE LEE）版权所有','© 2026 Mai Dang Che (RICE LEE). All rights reserved'],
['官方網站：','官方网站：','Official website: '],
['未經授權不得複製、改作、冒充或作商業用途／收費轉售。','未经授权不得复制、改作、冒充或作商业用途／收费转售。','No unauthorised copying, adaptation, impersonation, commercial use or paid resale.'],
['即時班次：九龍巴士（一九三三）有限公司（九巴）、龍運巴士有限公司（龍運）、城巴有限公司（城巴）、新大嶼山巴士（1973）有限公司（嶼巴）、香港鐵路有限公司（港鐵）同各綠色專線小巴營辦商公開數據；天氣：香港天文台；地址搜尋：政府地址搜尋服務；路面交通：運輸署主要幹道車速、行車時間顯示同特別交通消息（路段配對按車站位置估計）。紅色小巴冇即時數據，所以唔包括。等候時間只供參考，以營辦商公佈為準。','实时班次：九龙巴士（一九三三）有限公司（九巴）、龙运巴士有限公司（龙运）、城巴有限公司（城巴）、新大屿山巴士（1973）有限公司（屿巴）、香港铁路有限公司（港铁）和各绿色专线小巴营办商公开数据；天气：香港天文台；地址搜索：政府地址搜索服务；路面交通：运输署主要干道车速、行车时间显示和特别交通消息（路段配对按车站位置估计）。红色小巴没有实时数据，所以不包括。等候时间只供参考，以营办商公布为准。','Live times: open data from The Kowloon Motor Bus Co. (1933) Ltd (KMB), Long Win Bus Company Limited (LWB), Citybus Limited (Citybus), New Lantao Bus Company (1973) Limited (NLB), MTR Corporation Limited (MTR) and green minibus operators; weather: Hong Kong Observatory; address search: Government Address Lookup Service; road traffic: TD speeds, journey-time indicators and special traffic news (segment matching estimated from stop locations). Red minibuses have no live data and are excluded. Waiting times are for reference; operators prevail.'],
['← 返回','← 返回','← Back'],['地圖','地图','Map'],
['如果大家覺得個 App 好用，歡迎隨心支持小弟繼續研發更多方便香港人嘅 App，請我飲杯茶、食個包 ☕','如果大家觉得这个 App 好用，欢迎随心支持开发者继续研发更多方便香港人的 App，请我喝杯茶、吃个包 ☕','If this app helps you, voluntary support to keep building useful apps for Hong Kong people is welcome — treat me to tea and a bun ☕'],
['唔支持都完全冇問題，個 App 照樣免費任用！','不支持也完全没问题，这个 App 照样免费任用！','No support is completely fine — the app stays free to use!'],
['⚠️ 官方收款人：','⚠️ 官方收款人：','⚠️ Official recipient: '],
['。掃碼後請核對收款人名稱，唔啱名唔好俾錢。','。扫码后请核对收款人名称，不对名不要付款。','. After scanning, check the recipient name — do not pay if it differs.'],
['本 App 完全免費，冇收費版／解鎖費；如有人向你收費，即屬假冒。','本 App 完全免费，没有收费版／解锁费；如有人向你收费，即属假冒。','This app is completely free with no paid version or unlock fee; anyone charging you is an impostor.'],
['呢一頁係官方收款碼嘅正式來源：如果宣傳海報上面嘅碼掃出嚟收款人唔同，以 app 入面呢頁為準，唔好俾錢俾其他人。','这一页是官方收款码的正式来源：如果宣传海报上面的码扫出来收款人不同，以 app 里面这页为准，不要付款给其他人。','This page is the official source of the payment codes: if a poster code shows a different recipient, trust this page and do not pay anyone else.'],
['轉數快 FPS','转数快 FPS','FPS'],
['支付寶HK・RICE LEE','支付宝HK・RICE LEE','Alipay HK · RICE LEE'],
['♥ 由一個普通香港人自己研發，方便大眾嘅交通 APP','♥ 由一个普通香港人自己研发，方便大众的交通 APP','♥ Built by an ordinary Hong Kong person, for everyone'],
['歡迎使用「米等車」（下稱「本 App／網站」）。本 App／網站由一位普通香港市民個人研發，免費俾大家查香港公共交通資料。使用本 App／網站，即表示你同意以下條款；如果唔同意，請唔好使用。','欢迎使用「米等车」（下称「本 App／网站」）。本 App／网站由一位普通香港市民个人研发，免费给大家查香港公共交通资料。使用本 App／网站，即表示你同意以下条款；如果不同意，请不要使用。','Welcome to Mai Dang Che (the App/Website), built by an ordinary Hong Kong resident to check public transport for free. By using it you agree to these terms; if you do not agree, please do not use it.'],
['1. 免費個人使用','1. 免费个人使用','1. Free personal use'],
['本 App／網站供個人、非商業用途免費使用。你唔可以將本 App／網站或者入面嘅資料用作收費服務、轉售，或者冒充官方渠道向其他人收費。','本 App／网站供个人、非商业用途免费使用。你不可以将本 App／网站或里面的资料用作收费服务、转售，或冒充官方渠道向其他人收费。','For personal, non-commercial use only. You must not use the App/Website or its data for paid services, resale, or impersonating official channels to charge others.'],
['2. 資料來源','2. 资料来源','2. Data sources'],
['路線、車站、即時等候時間、車費、路面交通、天氣、地圖同地址等資料，嚟自官方公開數據，包括運輸署、香港鐵路有限公司（下稱「港鐵」）、九龍巴士（一九三三）有限公司（下稱「九巴」）、龍運巴士有限公司（下稱「龍運」）、城巴有限公司（下稱「城巴」）、新大嶼山巴士（1973）有限公司（下稱「嶼巴」）、各綠色專線小巴營辦商、香港天文台、地政總署（地圖）同政府地址搜尋服務等，版權屬各資料提供者所有。本 App／網站只係將公開資料整理顯示，方便大家查閱。介面入面用簡稱（例如九巴、港鐵）只係方便閱讀，正式名稱以本段為準。','路线、车站、实时等候时间、车费、路面交通、天气、地图和地址等资料，来自官方公开数据，包括运输署、香港铁路有限公司（下称「港铁」）、九龙巴士（一九三三）有限公司（下称「九巴」）、龙运巴士有限公司（下称「龙运」）、城巴有限公司（下称「城巴」）、新大屿山巴士（1973）有限公司（下称「屿巴」）、各绿色专线小巴营办商、香港天文台、地政总署（地图）和政府地址搜索服务等，版权属各资料提供者所有。本 App／网站只是将公开资料整理显示，方便大家查阅。界面里面用简称（例如九巴、港铁）只是方便阅读，正式名称以本段为准。','Routes, stops, live waiting times, fares, traffic, weather, maps and addresses come from official open data, including the Transport Department, MTR Corporation Limited (MTR), The Kowloon Motor Bus Co. (1933) Ltd (KMB), Long Win Bus Company Limited (LWB), Citybus Limited (Citybus), New Lantao Bus Company (1973) Limited (NLB), green minibus operators, the Hong Kong Observatory, Lands Department maps and the Address Lookup Service. Copyright belongs to the providers; this app only organises public data for easy checking. Short names in the interface (e.g. KMB, MTR) are for readability; the full names in this section prevail.'],
['3. 資料只供參考，唔保證準確','3. 资料只供参考，不保证准确','3. Reference only, no accuracy guarantee'],
['公開數據可能有延誤、遺漏或者錯誤；顯示嘅等候時間、行程時間、車費、塞車情況、節日加密／通宵班次頻率等，有部分係按班次頻率同一般情況作出嘅估計，唔係營辦商嘅正式承諾。實際班次、收費同服務安排，一律以營辦商同官方最新公布為準。出門搭車前，特別係趕時間、尾班車或者節日特別安排，請再核對官方消息。','公开数据可能有延误、遗漏或错误；显示的等候时间、行程时间、车费、塞车情况、节日加密／通宵班次频率等，有部分是按班次频率和一般情况作出的估计，不是营办商的正式承诺。实际班次、收费和服务安排，一律以营办商和官方最新公布为准。出门乘车前，特别是赶时间、末班车或节日特别安排，请再核对官方消息。','Open data may be delayed, incomplete or wrong. Waiting/journey times, fares, congestion and festival/overnight frequencies are partly estimates, not operator commitments. Actual services and fares follow operators’ latest announcements — check official sources for tight connections, last services and festival arrangements.'],
['4. 同營辦商／政府冇關','4. 与营办商／政府无关','4. No affiliation'],
['本 App／網站係獨立個人項目，同香港鐵路有限公司、九龍巴士（一九三三）有限公司、龍運巴士有限公司、城巴有限公司、新大嶼山巴士（1973）有限公司、各綠色專線小巴營辦商、運輸署或者香港政府冇任何從屬、合作、授權或者背書關係，亦唔係任何營辦商嘅官方渠道。各公司全名、簡稱、路線名稱、標誌同商標，權利屬其擁有人所有；本 App／網站提及只係為咗識別路線同服務，唔代表有關公司認可或者推薦本 App／網站。','本 App／网站是独立个人项目，与香港铁路有限公司、九龙巴士（一九三三）有限公司、龙运巴士有限公司、城巴有限公司、新大屿山巴士（1973）有限公司、各绿色专线小巴营办商、运输署或香港政府没有任何从属、合作、授权或背书关系，也不是任何营办商的官方渠道。各公司全名、简称、路线名称、标志和商标，权利属其拥人所有；本 App／网站提及只是为了识别路线和服务，不代表有关公司认可或推荐本 App／网站。','An independent personal project with no affiliation, partnership, authorisation or endorsement from MTR Corporation Limited, The Kowloon Motor Bus Co. (1933) Ltd, Long Win Bus Company Limited, Citybus Limited, New Lantao Bus Company (1973) Limited, green minibus operators, the Transport Department or the Hong Kong Government, and not an official channel of any operator. Company full/short names, route names, logos and trademarks belong to their owners; mentions here only identify routes and services and do not imply endorsement.'],
['5. 免責同責任限制','5. 免责和责任限制','5. Disclaimer & liability'],
['本 App／網站按「現況」提供，唔保證冇錯誤、唔中斷或者完全符合你嘅需要。你根據本 App／網站資料作出嘅出行決定，由你自己負責。喺香港法律容許嘅最大範圍內，開發者唔會就使用或者無法使用本 App／網站而引致嘅任何損失（包括錯過班車、遲到、額外車費等）承擔責任。呢條唔會影響你喺法律下唔可以被排除嘅權利。','本 App／网站按「现状」提供，不保证没错误、不中断或完全符合你的需要。你根据本 App／网站资料作出的出行决定，由你自己负责。在香港法律容许的最大范围内，开发者不会就使用或无法使用本 App／网站而引致的任何损失（包括错过班车、迟到、额外车费等）承担责任。这条不会影响你在法律下不可以被排除的权利。','Provided “as is” without guarantee of being error-free, uninterrupted or fit for your needs. Travel decisions are your own. To the maximum extent permitted by Hong Kong law, the developer is not liable for losses from using or being unable to use it (missed services, lateness, extra fares). Non-excludable legal rights are unaffected.'],
['6. 私隱及個人資料政策','6. 私隐及个人资料政策','6. Privacy & personal data policy'],
['位置只會喺你㩒「偵測我嘅位置」、用位置搵上車站、開啟落車提醒、㩒「分享我而家位置俾家人」，或者定位之後喺本機揀最近天文台站顯示你附近天氣嗰陣使用（座標唔會傳俾天文台）；分享俾家人嗰次係你㩒嗰刻嘅一次性位置，經你揀嘅程式傳俾你揀嘅人，唔會自動更新，亦唔係即時追蹤。除此之外位置唔會儲存，亦唔會傳送俾開發者或者第三方。收藏、收藏目的地、車費月結記錄、入過嘅地點記錄同設定，只會存喺你自己部裝置入面，你可以隨時喺 App／網站入面清除或者刪除。本 App／網站唔使登入，冇廣告追蹤。網站版會用 GoatCounter 做匿名流量統計，只計頁面瀏覽同 Android 版下載掣㩒咗幾多次，唔用 cookie、唔儲存 IP 位址、唔追蹤個人身份，位置亦唔會傳俾統計服務。','位置只会在你点击「侦测我的位置」、用位置找上车站、开启下车提醒、点击「分享我现在位置给家人」，或定位之后在本机选最近天文台站显示你附近天气时使用（坐标不会传给天文台）；分享给家人那次是你点击那刻的一次性位置，经你选的程式传给你选的人，不会自动更新，也不是实时追踪。除此之外位置不会储存，也不会传送给开发者或第三方。收藏、收藏目的地、车费月结记录、输入过的地点记录和设置，只会存在你自己部装置里面，你可以随时在 App／网站里面清除或删除。本 App／网站不用登入，没有广告追踪。网站版会用 GoatCounter 做匿名流量统计，只计页面浏览和 Android 版下载按钮点了多少次，不用 cookie、不储存 IP 地址、不追踪个人身份，位置也不会传给统计服务。','Location is used only when you tap Locate, find a boarding stop, enable get-off reminders, tap “Share my location with family”, or after a locate, to pick the nearest Observatory station on this device for weather near you (coordinates are never sent to the Observatory). That family share is a one-time snapshot of the moment you tapped, sent through the app and to the person you choose — it never auto-updates and is not live tracking. Otherwise location is never stored or sent to the developer or third parties. Favourites, saved destinations, monthly fare records, history and settings stay on your device and can be cleared anytime. No login, no ad tracking. The website uses GoatCounter for anonymous traffic statistics, counting only page views and Android download-button clicks — no cookies, no stored IP addresses, no personal tracking, and location is never sent to the statistics service.'],
['車費、轉乘優惠、無障礙設施同輪椅標誌只供參考，實際收費、優惠資格、車輛同設施狀況以營辦商同現場為準。本 App／網站入面嘅外部連結（例如地圖或者營辦商網站）由第三方提供，內容同私隱做法由嗰啲第三方負責，開發者唔保證其準確性或者可用性。','车费、转乘优惠、无障碍设施和轮椅标志只供参考，实际收费、优惠资格、车辆和设施状况以营办商和现场为准。本 App／网站里面的外部链接（例如地图或营办商网站）由第三方提供，内容和私隐做法由那些第三方负责，开发者不保证其准确性或可用性。','Fares, interchange discounts, accessibility facilities and wheelchair badges are for reference only; actual charges, discount eligibility, vehicles and facility conditions follow the operators and conditions on site. External links in this app (e.g. maps or operator sites) are provided by third parties, who are responsible for their content and privacy practices; the developer does not guarantee their accuracy or availability.'],
['意見收集箱係自願使用：你提交嘅意見同你自願填寫嘅聯絡方法，會經電郵傳俾開發者，只用嚟回覆同改善本 App／網站，唔會賣俾或者交俾第三方作推廣；唔想俾聯絡方法可以留空。隨心支持會經第三方付款服務（例如 PayMe、轉數快、支付寶HK）處理，嗰啲服務點收集同使用你嘅資料，受佢哋自己嘅條款同私隱政策約束，開發者唔會收到你嘅付款帳戶密碼。','意见收集箱是自愿使用：你提交的意见和你自愿填写的联络方法，会经电邮传给开发者，只用来回复和改善本 App／网站，不会卖给或交给第三方作推广；不想给联络方法可以留空。随心支持会经第三方付款服务（例如 PayMe、转数快、支付宝HK）处理，那些服务如何收集和使用你的资料，受他们自己的条款和私隐政策约束，开发者不会收到你的付款账户密码。','The feedback box is voluntary: feedback and any contact details you choose to provide are emailed to the developer and used only to reply and improve this app; they are not sold or given to third parties for marketing, and contact details may be left blank. Voluntary support is processed by third-party payment services (e.g. PayMe, FPS, Alipay HK), whose own terms and privacy policies govern how they collect and use your data; the developer never receives your payment account password.'],
['本 App／網站唔設帳戶，唔會要求你俾登入密碼。如果你認為開發者持有你嘅個人資料（例如你經意見收集箱提交嘅內容），想查閱、改正或者刪除，可以經意見收集箱聯絡開發者。','本 App／网站不设账户，不会要求你给登入密码。如果你认为开发者持有你的个人资料（例如你经意见收集箱提交的内容），想查阅、改正或删除，可以经意见收集箱联络开发者。','This app has no accounts and never asks for a login password. If you believe the developer holds your personal data (e.g. feedback you submitted) and wish to access, correct or delete it, contact the developer via the feedback box.'],
['呢份條款係一般講法，唔係法律意見；如有疑問，請諮詢你自己嘅法律顧問。','这份条款是一般说法，不是法律意见；如有疑问，请咨询你自己的法律顾问。','These terms are general wording, not legal advice; consult your own legal adviser if in doubt.'],
['7. 隨心支持','7. 随心支持','7. Voluntary support'],
['如果你覺得好用，可以隨心支持開發者，請佢飲杯茶、食個包。支持係自願嘅，唔係購買產品或者服務，亦唔係慈善捐款，唔會換取任何權益、功能或者優先服務，一般亦唔設退款。唔支持完全冇問題，本 App／網站照樣免費任用。付款之前，請核對收款人係 ','如果你觉得好用，可以随心支持开发者，请他喝杯茶、吃个包。支持是自愿的，不是购买产品或服务，也不是慈善捐款，不会换取任何权益、功能或优先服务，一般也不设退款。不支持完全没问题，本 App／网站照样免费任用。付款之前，请核对收款人是 ','If it helps, you may voluntarily support the developer (tea and a bun). Support is not a purchase or charity donation, buys no rights/features/priority, and is generally non-refundable. Not supporting is fine — it stays free. Before paying, check the recipient is '],
['，唔啱名唔好俾錢；官方收款碼以本 App／網站「設定」入面嘅官方支持頁為準。','，不对名不要付款；官方收款码以本 App／网站「设置」里面的官方支持页为准。',' — do not pay a different name; official codes are on the support page in Settings.'],
['8. 版權、知識產權同唔好冒充','8. 版权、知识产权和不要冒充','8. Copyright & no impersonation'],
['「米等車」名稱、標誌、本 App／網站嘅程式碼、版面設計同原創內容，版權屬開發者 RICE LEE 所有，受香港版權法例保護。','「米等车」名称、标志、本 App／网站的程序码、版面设计和原创内容，版权属开发者 RICE LEE 所有，受香港版权法例保护。','The Mai Dang Che name, logo, code, design and original content belong to developer RICE LEE under Hong Kong copyright law.'],
['未經開發者書面授權，唔可以複製、改作、重新包裝、換名冒充本 App／網站，亦唔可以將佢或者改版用作商業用途、收費服務或者轉售收費。請唔好將改版或者冒充嘅版本當係官方版本散播，更加唔好用嚟向其他人收費或者呃人付款。','未经开发者书面授权，不可以复制、改作、重新包装、换名冒充本 App／网站，也不可以将它或改版用作商业用途、收费服务或转售收费。请不要将改版或冒充的版本当是官方版本散播，更加不要用来向其他人收费或骗人付款。','Without written permission you must not copy, adapt, repackage or rebrand it, or use it/modifications commercially or for paid resale. Do not distribute imitations as official or use them to charge or defraud others.'],
['要分清楚：路線、班次、車費、天氣等公共交通資料，係嚟自運輸署、港鐵、巴士／小巴營辦商、香港天文台等嘅公開數據，版權屬各營辦商／政府所有，開發者唔會聲稱擁有呢啲資料；其他人用同一啲公開資料整自己嘅工具，唔受呢條限制。受保護嘅係本 App／網站嘅程式碼、設計、名稱同標誌。','要分清楚：路线、班次、车费、天气等公共交通资料，是来自运输署、港铁、巴士／小巴营办商、香港天文台等的公开数据，版权属各营办商／政府所有，开发者不会声称拥有这些资料；其他人用同一批公开资料做自己的工具，不受这条限制。受保护的是本 App／网站的程序码、设计、名称和标志。','To be clear: transport data comes from public open data owned by operators/government; the developer claims no ownership, and others may build their own tools from the same data. What is protected is this app’s code, design, name and logo.'],
['官方渠道只有：官方網站 ','官方渠道只有：官方网站 ','Official channels only: '],
[' 同本 App／網站「設定」入面嘅官方支持頁（官方收款人：RICE LEE）。其他網站、App 或者收款碼如果聲稱係「米等車」官方，唔好輕信，唔好俾錢。',' 和本 App／网站「设置」里面的官方支持页（官方收款人：RICE LEE）。其他网站、App 或收款码如果声称是「米等车」官方，不要轻信，不要付款。',' and the official support page in Settings (recipient: RICE LEE). Do not trust or pay other sites/apps/codes claiming to be official.'],
['如果你發現有人抄襲、冒充或者收費轉售本 App／網站，歡迎經官方網站聯絡開發者舉報，開發者保留要求下架同追究嘅權利。','如果你发现有人抄袭、冒充或收费转售本 App／网站，欢迎经官方网站联络开发者举报，开发者保留要求下架和追究的权利。','If you find copying, impersonation or paid resale, please report it via the official website; the developer reserves takedown and legal rights.'],
['9. 條款更新','9. 条款更新','9. Terms updates'],
['開發者可以按功能或者資料來源變化，更新呢份條款，更新會跟新版本一齊公布，繼續使用即表示接受更新後嘅條款。','开发者可以按功能或资料来源变化，更新这份条款，更新会跟新版本一起公布，继续使用即表示接受更新后的条款。','Terms may be updated with new versions as features/data change; continued use means acceptance.'],
['♥ 由一個普通香港人自己研發，方便大眾嘅交通 APP。多謝你使用同支持。','♥ 由一个普通香港人自己研发，方便大众的交通 APP。多谢你使用和支持。','♥ Built by an ordinary Hong Kong person, for everyone. Thank you for using and supporting it.'],
['綠藍','绿蓝','Green-blue'],['深海藍','深海蓝','Deep sea blue'],['櫻花粉','樱花粉','Sakura pink'],
['活力橙','活力橙','Vivid orange'],['葡萄紫','葡萄紫','Grape purple'],['薄荷綠','薄荷绿','Mint green'],
['海洋冒險','海洋冒险','Ocean adventure'],['劍士之夜','剑士之夜','Swordsman night'],
['粉紅蝴蝶結','粉红蝴蝶结','Pink bow'],
['獵人森林','猎人森林','Hunter forest'],['貓咪日常','猫咪日常','Cat Life'],
['狗狗散步','狗狗散步','Dog Walk'],['星空夜行','星空夜行','Starry night'],
['日落海灘','日落海滩','Sunset beach'],['熊貓竹林','熊猫竹林','Panda bamboo'],
['兔仔草原','兔子草原','Rabbit meadow'],['企鵝冰原','企鹅冰原','Penguin ice'],
['狐狸秋林','狐狸秋林','Fox autumn'],['漸變主題色','渐变主题色','Gradient themes'],['場景主題色','场景主题色','Scene themes'],['動物主題色','动物主题色','Animal themes'],
['㩒「偵測位置」睇你附近嘅車，或者搜尋目的地，即刻列出由你位置去嗰度嘅唔同交通。','点击「定位」看你附近的车，或搜索目的地，即刻列出从你位置到那里的不同交通。','Tap Locate me for nearby transport, or search a destination for options from your location.'],
['入路線編號（例：1、6、40、68X）','输入路线编号（例：1、6、40、68X）','Enter a route number (e.g. 1, 6, 40, 68X)'],['港九新界各站名或總站名搜尋。','港九新界各站名或总站名搜索。','or search by station/terminus across HK, Kowloon & NT.'],
['呢個範圍內冇站。試吓加大到 800 米，或者揀過第二個地點。','这个范围内没有站。试下加大到 800 米，或选过第二个地点。','No stops in this range. Try 800 m or another place.'],
['搵唔到直達或者轉一次車嘅搭法，試吓㩒下面睇晒所有搭法或者改目的地。','找不到直达或转一次车的路线，试下点击下面看所有路线或改目的地。','No direct or one-transfer journey found. Try all options below or change destination.'],
['搵唔到相關路線，試吓入少啲字。','找不到相关路线，试下输入少些字。','No matching routes. Try fewer characters.'],
['未有收藏。喺「附近」或者路線詳情㩒 ☆，就可以收藏常用路線同車站。','未有收藏。在「附近」或路线详情点击 ☆，就可以收藏常用路线和车站。','No favourites yet. Tap ☆ in Nearby or route details to save routes and stops.'],
['睇晒所有搭法 ›','看所有路线 ›','See all options ›'],
['清除記錄','清除记录','Clear history'],
['🕘 最近入過（只存喺呢部機）','🕘 最近输入过（只存在这部手机）','🕘 Recent (on this device only)'],
['🕘 最近入過','🕘 最近输入过','🕘 Recent'],
['路段交通詳情','路段交通详情','Road traffic details'],
['⚠️ 天氣警告','⚠️ 天气警告','⚠️ Weather warnings'],
['現時冇警告生效。','现时没有警告生效。','No warnings in force.'],
['⚠️ 生效中警告','⚠️ 生效中警告','⚠️ Warnings in force'],
['九天天氣預報','九天天气预报','9-day forecast'],
['各地氣溫','各地气温','Temperatures by district'],
['天氣概況','天气概况','Weather summary'],['展望','展望','Outlook'],
['本港預測','本港预测','Local forecast'],
['過去一小時各區雨量（毫米）','过去一小时各区雨量（毫米）','Past-hour rainfall by district (mm)'],
['資料：香港天文台','资料：香港天文台','Source: Hong Kong Observatory'],
['🎄 聖誕新年港鐵安排','🎄 圣诞新年港铁安排','🎄 Christmas/New Year MTR arrangements'],
['暫時冇即時班次，等車約 ','暂时没有实时班次，等车约 ','No live times; wait about '],
['⚠️ 暫無即時班次','⚠️ 暂无实时班次','⚠️ No live times'],
['✅ 有即時班次','✅ 有实时班次','✅ Live times'],
['預定開出 ','预定开出 ','Scheduled departure '],
['㩒入睇詳盡教學 ▾','点击看详细教学 ▾','Tap for step-by-step directions ▾'],
['收起教學 ▴','收起教学 ▴','Hide directions ▴'],
['約 ','约 ','About '],
[' 分鐘到達',' 分钟到达',' min to arrive'],
['暫時冇即時班次，唔代表而家有車；等車約 ','暂时没有实时班次，不代表现在有车；等车约 ','No live times — may not be running now; wait about '],
['已收起 ','已收起 ','Hid '],
[' 個暫無即時班次嘅搭法，只顯示真係有車嘅。',' 个暂无实时班次的路线，只显示真的有车的。',' option(s) with no live times — showing only services actually running.'],
['按總時間由短至長排；暫無即時班次會標明，唔會扮有車。','按总时间由短至长排；暂无实时班次会标明，不会扮有车。','Shortest total time first; options with no live times are labelled, never dressed up as running.'],
['暫時冇即時班次','暂时没有实时班次','No live times'],
['暫時冇車','暂时没有车','No service now'],
['路線資料已更新，搵唔返呢個收藏','路线资料已更新，找不到这个收藏','Route data updated; this favourite no longer exists'],
['載入中…','载入中…','Loading…'],
['再下一班 ','再下一班 ','Then '],['已到站','已到站','Arrived'],['即將到站','即将到站','Arriving'],['下一班 ','下一班 ','Next '],
['呢條路線冇班次資料，用一般估計','这条路线没有班次资料，用一般估计','No timetable data for this route; general estimate'],
['車費資料暫缺','车费资料暂缺','Fare data unavailable'],
['睇全線等車時間 ›','看全线等车时间 ›','All stops & waiting times ›'],
['㩒入睇全線等車時間 ›','点击看全线等车时间 ›','Tap for all stops & waiting times ›'],
['落車站','下车站','Alighting stop'],['上車站','上车站','Boarding stop'],
['📍 我附近上車站','📍 我附近上车站','📍 Boarding stop near me'],
['🚗 攞緊路面交通…','🚗 正在取路面交通…','🚗 Loading road traffic…'],
['🚗 暫時攞唔到路面交通資料','🚗 暂时取不到路面交通资料','🚗 Road traffic unavailable'],
['建議用 ','建议用 ',' suggested exit '],
['出口','出口','exit'],
['距目的地約 ','距目的地约 ','about '],
['（出口資料：OpenStreetMap，僅供參考，以站內指示牌為準）','（出口资料：OpenStreetMap，仅供参考，以站内指示牌为准）',' (exit data: OpenStreetMap, reference only — follow station signs)'],
['有無障礙出入口（港鐵設施資料，唔係升降機即時狀態）；出口位置請跟站內指示牌。','有无障碍出入口（港铁设施资料，不是升降机实时状态）；出口位置请跟站内指示牌。',' has a step-free entrance (MTR facilities data, not live lift status); follow station signs for exits.'],
['未確認有無障礙出入口，出口位置請跟站內指示牌。','未确认有无障碍出入口，出口位置请跟站内指示牌。',' step-free entrance not confirmed; follow station signs for exits.'],
['♿ 有港鐵站未確認無障礙通道','♿ 有港铁站未确认无障碍通道','♿ Some MTR stations have unconfirmed step-free access'],
['♿ 港鐵站有無障礙出入口；巴士低地台，車站路面無障礙資料不詳','♿ 港铁站有无障碍出入口；巴士低地台，车站路面无障碍资料不详','♿ MTR stations step-free; buses low-floor; stop surface access unknown'],
['♿ 巴士低地台可供輪椅上落；車站路面無障礙資料不詳','♿ 巴士低地台可供轮椅上落；车站路面无障碍资料不详','♿ Low-floor bus, wheelchair boarding; stop surface access unknown'],
['低地台巴士，可供輪椅上落','低地台巴士，可供轮椅上落','Low-floor bus, wheelchair boarding'],
['無障礙出入口','无障碍出入口','Step-free entrance'],
['♿ 輪椅標誌：九巴／龍運、城巴路線牌旁有 ♿，代表營辦商車隊屬低地台巴士，可供輪椅上落（實際車輛同輪椅位以到站車輛為準）；港鐵有 ♿ 代表上落車站按港鐵設施資料有無障礙出入口（唔係升降機即時狀態）。綠色小巴同嶼巴冇可靠無障礙資料，所以唔標；冇標唔等於一定上唔到，路面同車站環境請以現場為準。','♿ 轮椅标志：九巴／龙运、城巴路线牌旁有 ♿，代表营办商车队属低地台巴士，可供轮椅上落（实际车辆和轮椅位以到站车辆为准）；港铁有 ♿ 代表上落车站按港铁设施资料有无障碍出入口（不是升降机实时状态）。绿色小巴和屿巴没有可靠无障碍资料，所以不标；没有标不等于一定上不到，路面和车站环境请以现场为准。','♿ Wheelchair badge: ♿ beside a KMB/LWB or Citybus route means the operator fleet is low-floor with wheelchair boarding (actual vehicle and wheelchair space depend on the bus that arrives). ♿ on MTR means boarding and alighting stations have step-free entrances in MTR facilities data (not live lift status). Green minibuses and NLB have no reliable accessibility data bundled, so they are not badged; no badge does not always mean boarding is impossible — check conditions on site.'],
['♿ 港鐵站有無障礙出入口','♿ 港铁站有无障碍出入口','♿ MTR stations have step-free entrances'],
['♿ 無障礙資料不詳','♿ 无障碍资料不详','♿ Step-free data unknown'],
['⚠️ 服務提示','⚠️ 服务提示','⚠️ Service alerts'],
['⚠️ 請先寫低意見內容，先提交到。','⚠️ 请先写下意见内容，才能提交。','⚠️ Please write your feedback first.'],
['⚪ 冇車速資料','⚪ 没有车速资料','⚪ No speed data'],
['⚪ 暫時冇車速資料','⚪ 暂时没有车速资料','⚪ No speed data for now'],
['⛔ 受事故影響','⛔ 受事故影响','⛔ Affected by incident'],
['✅ 已儲存','✅ 已储存','✅ Saved'],
['✅ 暫時冇服務受阻提示','✅ 暂时没有服务受阻提示','✅ No disruption alerts'],
['。路段配對按車站位置估計，唔係巴士實際行車路線；','。路段配对按车站位置估计，不是巴士实际行车路线；','. Segment matching is estimated from stop locations, not the actual bus path; '],
['。（未開啟準時提醒，通知可能遲幾分鐘；去「設定」可以開啟）','。（未开启准时提醒，通知可能迟几分钟；去「设置」可以开启）',' (exact reminders off — notifications may be a few minutes late; enable in Settings)'],
['」上車','」上车','” to board'],['」落車','」下车','” to alight'],
['」做中心','」做中心','” as centre'],
['」嘅地址…','」的地址…','” address…'],
['」嘅搭法暫時顯示唔到，請再試一次。','」的路线暂时显示不到，请再试一次。','” journey cannot be shown right now — please retry.'],
['」嘅搭法。','」的路线。','” journey.'],
['」已揀好。㩒下面偵測你而家位置，就會列出唔同交通搭法。','」已选好。点击下面侦测你现在位置，就会列出不同交通路线。','” selected. Tap below to locate you and see transport options.'],
['」已記住；俾返位置權限再㩒「偵測位置」，就會顯示由你位置去嗰度嘅搭法。','」已记住；给回位置权限再点击「定位」，就会显示从你位置到那里的路线。','” remembered; grant location permission and tap Locate me to see journeys from you.'],
['」排序，顯示 ','」排序，显示 ','” sorted, showing '],
['」會全屏提示加震機。','」会全屏提示加震机。','” with full-screen alert and vibration.'],
['」會震機通知你。通知欄可以隨時停止；位置只會喺提醒期間使用。','」会震机通知你。通知栏可以随时停止；位置只会在提醒期间使用。','” with vibration. Stop anytime from notifications; location used only during the reminder.'],
['」有幾個相似地點，請㩒一個：','」有几个相似地点，请点击一个：','” has several similar places — tap one:'],
['」附近嘅車；㩒「返去我而家位置」或者「偵測位置」返去你位置。','」附近的车；点击「回到我现在位置」或「定位」回到你位置。','” nearby transport; tap Back to my location or Locate me to return.'],
['」附近嘅車','」附近的车','” nearby transport'],
['」（距你','」（距你','” (' ],['距你','距你','from you '],
['」，入埋起點再㩒「搜尋搭法」就得。','」，输入起点再点击「搜索路线」即可。','”, enter an origin and tap Search journeys.'],
['」，試吓加地區或者街道，例：觀塘宏利廣場。','」，试下加地区或街道，例：观塘宏利广场。','” — try adding district/street, e.g. Kwun Tong Manulife Plaza.'],
['」：下面係由你位置去嗰度嘅唔同交通搭法。','」：下面是从你位置到那里的不同交通路线。','”: transport options from your location are below.'],
['」；行近窗口再㩒「偵測位置」就會轉返去你嘅位置。','」；走近窗口再点击「定位」就会转回你的位置。','”; move near a window and tap Locate me to return to your position.'],
['㩒車站睇等車時間。地圖：地政總署。','点击车站看等车时间。地图：地政总署。','Tap a stop for waiting times. Map: Lands Department.'],
['㩒車站睇路線同等車時間。地圖：地政總署。','点击车站看路线和等车时间。地图：地政总署。','Tap a stop for routes and waiting times. Map: Lands Department.'],
['上次成功更新：','上次成功更新：','Last successful update: '],
['下載九巴路線／車站資料…（官方 data.etabus.gov.hk）','下载九巴路线／车站资料…（官方 data.etabus.gov.hk）','Downloading KMB routes/stops… (official data.etabus.gov.hk)'],
['下載城巴路線車站… ','下载城巴路线车站… ','Downloading Citybus routes/stops… '],
['下載新車站座標…（城巴 ','下载新车站坐标…（城巴 ','Downloading new stop coordinates… (Citybus '],
['下面即刻顯示由你位置','下面即刻显示从你位置','Journeys from your location appear below'],
['中心仍然係「','中心仍然是「','Centre is still “'],
['主要幹道','主要干道','major roads'],
['之後班次暫未有資料','之后班次暂未有资料','later departures unavailable'],
['九巴／龍運車費表','九巴／龙运车费表','KMB/LWB fare table'],
['城巴車費表','城巴车费表','Citybus fare table'],
['港鐵車費表','港铁车费表','MTR fare table'],
['綠色小巴車費表','绿色小巴车费表','Green-minibus fare table'],
['交通消息','交通消息','traffic news'],
['今晚尾班車約 ','今晚末班车约 ','Last service tonight about '],
['例：觀塘宏利廣場、田灣街，或者揀建議入面嘅站名。','例：观塘宏利广场、田湾街，或选建议里面的站名。','E.g. Kwun Tong Manulife Plaza, Tin Wan Street, or pick a suggested station.'],
['偵測唔到位置（可能室內訊號弱）。試吓行近窗口，或者手動入地點。','侦测不到位置（可能室内讯号弱）。试下走近窗口，或手动输入地点。','Could not locate you (weak indoor signal). Move near a window or enter a place manually.'],
['偵測唔到位置，請俾位置權限，或者去「去邊度」手動入起點。','侦测不到位置，请给位置权限，或去「去哪里」手动输入起点。','Could not locate you — grant location permission or enter an origin in Journey.'],
['偵測唔到位置，請再㩒多次「偵測位置」。','侦测不到位置，请再点击「定位」。','Could not locate you — tap Locate me again.'],
['偵測緊位置…','正在侦测位置…','Locating…'],
['偵測緊你嘅位置…','正在侦测你的位置…','Locating you…'],
['入公司地點／大廈／屋邨／站名','输入公司地点／大厦／屋邨／站名','Enter work place / building / estate / station'],
['入好地點，再儲存。','输入好地点，再储存。','Enter a place, then save.'],
['入好新地點㩒「搜尋」就會轉過去。','输入新地点点击「搜索」就会转过去。','Enter a new place and tap Search to switch.'],
['入屋企地點／大廈／屋邨／站名','输入家里地点／大厦／屋邨／站名','Enter home place / building / estate / station'],
['內置版','内置版','built-in'],
['全程約 ','全程约 ','Total about '],
['全部','全部','All'],['公司','公司','Work'],['屋企','家里','Home'],
['公眾假期清單：更新資料嗰陣會向 1823 攞最新版','公众假期清单：更新资料时会向 1823 取最新版','Public holidays: refreshed from 1823 on data update'],
['冇探測器嘅街道唔包括。','没有探测器的街道不包括。','Streets without detectors are excluded.'],
['到 ','到 ','to '],
['即將到站','即将到站','Arriving'],
['即時班次同其他搭法：','实时班次和其他路线：','Live times & other options:'],
['去「設定」可以檢查同更新資料。','去「设置」可以检查和更新资料。','Check/update data in Settings.'],
['可以喺設定關閉）','可以在设置关闭）','can turn off in Settings)'],
['呢個時間搵唔到直達或者轉一次車嘅搭法，可能已經收車或者未開車。試吓改第二個時間，','这个时间找不到直达或转一次车的路线，可能已经收车或未开车。试下改第二个时间，','No direct/one-transfer journey at this time — services may have ended or not started. Try another time, '],
['呢度','这里','here'],
['呢條路線冇班次頻率資料，估唔到尾班車時間，唔會亂提醒。','这条路线没有班次频率资料，估不到末班车时间，不会乱提醒。','No frequency data for this route, so last-service time cannot be estimated.'],
['呢部機偵測唔到位置，請手動入地點。','这部手机侦测不到位置，请手动输入地点。','This device cannot locate you; enter a place manually.'],
['呢部裝置唔支援位置追蹤，開唔到落車提醒。','这部装置不支持位置追踪，开不到下车提醒。','This device does not support location tracking for get-off reminders.'],
['唔係你所揀時間嘅預測。','不是你所选时间的预测。','not a prediction for your chosen time.'],
['地圖元件載入唔到，下面搭法照樣睇到，或者用 Google 地圖連結。','地图元件载入不到，下面路线照样看到，或用 Google 地图链接。','Map failed to load; options below still work, or use the Google Maps link.'],
['地圖元件載入唔到，請用 Google 地圖連結。','地图元件载入不到，请用 Google 地图链接。','Map failed to load; use the Google Maps link.'],
['地圖圖磚載入唔到（可能冇網絡），路線同車站標示仍然會顯示。','地图图砖载入不到（可能没有网络），路线和车站标示仍然会显示。','Map tiles failed (maybe offline); route and stops still shown.'],
['地圖圖磚載入唔到（可能冇網絡），路線同車站標示仍然會顯示；','地图图砖载入不到（可能没有网络），路线和车站标示仍然会显示；','Map tiles failed (maybe offline); route and stops still shown; '],
['地點改咗，㩒「儲存」用新地點再試。','地点改了，点击「储存」用新地点再试。','Place changed — tap Save to use the new place.'],
['地點改咗，㩒「查搭法」用新地點再查。','地点改了，点击「查路线」用新地点再查。','Place changed — tap Plan to search the new place.'],
['地點，例：宏利廣場、田灣邨、旺角站。','地点，例：宏利广场、田湾邨、旺角站。','place, e.g. Manulife Plaza, Tin Wan Estate, Mong Kok Station.'],
['定時班次（估計）','定时班次（估计）','Scheduled (estimated)'],
['寫入新資料…','写入新资料…','Writing new data…'],
['寫入新資料失敗，舊資料保留。','写入新资料失败，旧资料保留。','Writing new data failed; old data kept.'],
['就可以更新路線／車站資料（建議用 Wi-Fi）。','就可以更新路线／车站资料（建议用 Wi-Fi）。','to update route/stop data (Wi-Fi recommended).'],
['就快到','快到了','arriving soon'],
['就快要出門喇（預計 ','快要出门了（预计 ','Time to leave soon (estimated '],
['就用到。','就可以用。','to use it.'],
['尾班車約 ','末班车约 ','Last service about '],
['尾班車警告','末班车警告','Last-service warning'],
['已偵測到你嘅位置（誤差約 ','已侦测到你的位置（误差约 ','Located you (accuracy about '],
['已偵測到你嘅位置','已侦测到你的位置','Located you'],
['已取消收藏呢個行程。','已取消收藏这个行程。','Journey removed from favourites.'],
['已取消更新，舊資料保留。','已取消更新，旧资料保留。','Update cancelled; old data kept.'],
['已填入「','已填入「','Filled in “'],
['已將「','已将「','Saved “'],
['已收藏呢個行程，喺上面「常用行程」或者「收藏」分頁一㩒就查到。','已收藏这个行程，在上面「常用行程」或「收藏」分页一键就查到。','Journey saved — find it in Saved journeys above or Favourites.'],
['已清除','已清除','Cleared'],
['已複製，貼去電郵寄俾開發者就得。','已复制，粘贴到电邮寄给开发者即可。','Copied — paste into an email to the developer.'],
['已還原內置資料，重新開 app 就會生效。','已还原内置资料，重新开 app 就会生效。','Built-in data restored; reopen the app to apply.'],
['已開啟','已开启','On'],['未開啟（提醒可能遲幾分鐘）','未开启（提醒可能迟几分钟）','Off (reminders may be late)'],
['未開啟','未开启','Off'],
['我嘅位置','我的位置','My location'],
['或者用 Google 地圖睇。','或用 Google 地图看。','or view in Google Maps.'],
['手機定位未開。開返定位，或者手動入地點。','手机定位未开。开回定位，或手动输入地点。','Phone location is off. Turn it on or enter a place manually.'],
['搜尋地點附近站','搜索地点附近站','Stop near searched place'],
['搜尋地點','搜索地点','Search place'],
['搭到總站，','坐到总站，','ride to terminus, '],
['搵唔到「','找不到「','Could not find “'],
['搵唔到直達或者轉一次車嘅搭法。試吓揀近啲嘅站名做起點／目的地，','找不到直达或转一次车的路线。试下选近些的站名做起点／目的地，','No direct/one-transfer journey. Try nearer stations as origin/destination, '],
['搵緊「','正在找「','Searching “'],['搵緊地點…','正在找地点…','Searching places…'],
['收藏車站','收藏车站','Favourite stop'],
['收起地圖 ▴','收起地图 ▴','Hide map ▴'],
['新資料驗證唔合格（','新资料验证不合格（','New data failed validation ('],
['方向行車時間顯示：約 ','方向行车时间显示：约 ','direction journey time: about '],
['日（星期','日（星期',' ('],
['時間係估計，等車時間係即時。','时间是估计，等车时间是实时。','Times estimated; waiting times live.'],
['時間太接近，嚟唔切提醒喇。','时间太接近，来不及提醒了。','Too soon to set a reminder.'],
['暫缺','暂缺','unavailable'],
['更新失敗：','更新失败：','Update failed: '],
['更新完成：','更新完成：','Update complete: '],
['最快搭法。','最快路线。','fastest journey.'],
['最遲約 ','最迟约 ','Latest about '],
['有官方資料下載唔到，更新取消，舊資料保留。','有官方资料下载不到，更新取消，旧资料保留。','Some official data could not download; update cancelled, old data kept.'],
['有延誤','有延误','delayed'],
['有網絡嗰陣重新開地圖就會有底圖。','有网络时重新开地图就会有底图。','Reopen the map when online for the base map.'],
['服務受阻','服务受阻','disruption'],['服務延誤','服务延误','service delay'],
['未俾位置權限。可以去手機設定俾返，或者手動入地點。','未给位置权限。可以去手机设置给回，或手动输入地点。','Location permission not granted. Enable it in phone settings or enter a place manually.'],
['未俾位置權限或者偵測唔到位置，開唔到落車提醒。','未给位置权限或侦测不到位置，开不到下车提醒。','No location permission or fix — get-off reminder cannot start.'],
['未俾通知權限，提醒唔會響。可以去「設定」開啟通知權限再試。','未给通知权限，提醒不会响。可以去「设置」开启通知权限再试。','Notifications not allowed, so reminders will not sound. Enable in Settings and retry.'],
['未俾通知權限，落車提醒唔會響。去「設定」開啟通知權限再試。','未给通知权限，下车提醒不会响。去「设置」开启通知权限再试。','Notifications not allowed, so get-off alerts will not sound. Enable in Settings and retry.'],
['未設定','未设置','Not set'],
['港鐵即時班次資料','港铁实时班次资料','MTR live train data'],
['港鐵即時資料顯示','港铁实时资料显示','MTR live data shows'],
['港鐵服務提示','港铁服务提示','MTR service alert'],
['港鐵服務狀況頁','港铁服务状况页','MTR service status page'],
['港鐵服務狀況顯示','港铁服务状况显示','MTR service status shows'],
['港鐵站','港铁站','MTR station'],
['特別交通消息','特别交通消息','Special traffic news'],
['特別班次（服務類型 ','特别班次（服务类型 ','Special service (type '],
['班次格式不正確','班次格式不正确','Invalid timetable format'],
['班次覆蓋率太低（','班次覆盖率太低（','Timetable coverage too low ('],
['班次頻率按路線對應保留，新路線用一般估計並會標明','班次频率按路线对应保留，新路线用一般估计并会标明','Frequencies carried over by route; new routes use labelled general estimates'],
['班次頻率資料：運輸署 ','班次频率资料：运输署 ','Frequency data: Transport Department '],
['現時有延誤，行程時間可能耐過估計。','现时有延误，行程时间可能长过估计。','Delays now; journey may take longer than estimated.'],
['目的地「','目的地「','Destination “'],
['目的地已填好「','目的地已填好「','Destination set to “'],
['直達','直达','Direct'],
['睇緊「','正在看「','Viewing “'],
['節日加密班次（估計）','节日加密班次（估计）','Festival extra services (estimated)'],
['紅／黃／綠粗線係即時路面交通路段（運輸署車速，配對為估計）；','红／黄／绿粗线是实时路面交通路段（运输署车速，配对为估计）；','Red/yellow/green lines are live traffic segments (TD speeds, matching estimated); '],
['綠色小巴路線：運輸署雙週版（可能比營辦商遲一至三星期）；','绿色小巴路线：运输署双周版（可能比营办商迟一至三星期）；','Green-minibus routes: TD biweekly edition (may lag operators 1–3 weeks); '],
['網站','网站','Website'],
['缺少某種交通工具資料','缺少某种交通工具资料','Missing a transport mode’s data'],
['而家冇即時班次，設定唔到提醒。','现在没有实时班次，设置不到提醒。','No live times now, so no reminder can be set.'],
['而家冇網絡，更新唔到。舊資料會保留。','现在没有网络，更新不到。旧资料会保留。','Offline — cannot update. Old data kept.'],
['而家連唔到地址搜尋（可能冇網絡），搵唔到「','现在连不到地址搜索（可能没有网络），找不到「','Cannot reach address search (maybe offline); could not find “'],
['而家連唔到地址搜尋，試吓入站名／地區，例：尖沙咀、旺角站。','现在连不到地址搜索，试下输入站名／地区，例：尖沙咀、旺角站。','Cannot reach address search — try a station/district, e.g. Tsim Sha Tsui, Mong Kok Station.'],
['聖誕期間香港站頭班車提早05:35（港鐵公布）','圣诞期间香港站头班车提早05:35（港铁公布）','Christmas: first Airport Express from Hong Kong Station 05:35 (MTR)'],
['落車提醒已開啟（網頁版要保持頁面開住）：就到「','下车提醒已开启（网页版要保持页面开住）：快到「','Get-off reminder on (keep this page open on web): near “'],
['落車提醒已開啟：就到「','下车提醒已开启：快到「','Get-off reminder on: near “'],
['落車步行約 ','下车步行约 ','then walk about '],
['解析運輸署綠色小巴資料…','解析运输署绿色小巴资料…','Parsing TD green-minibus data…'],
['計緊搭法…','正在计算路线…','Planning journeys…'],
['設定屋企同公司之後，呢度會顯示','设置家里和公司之后，这里会显示','After setting home and work, this shows'],
['請先偵測位置或者入地點，先可以開地圖。','请先侦测位置或输入地点，才可以开地图。','Locate or enter a place first to open the map.'],
['請先喺','请先在','Please first '],
['請入目的地地點，例：尖沙咀、宏利廣場、旺角站。','请输入目的地地点，例：尖沙咀、宏利广场、旺角站。','Enter a destination, e.g. Tsim Sha Tsui, Manulife Plaza, Mong Kok Station.'],
['請入','请输入','Enter '],
['請揀日期同時間（今日起計 7 日內）。','请选择日期和时间（今日起计 7 日内）。','Pick a date and time (within 7 days).'],
['⏳ 檢查同更新緊資料…','⏳ 检查和更新资料中…','⏳ Checking and updating data…'],
['✅ 資料已更新到 ','✅ 资料已更新到 ','✅ Data updated to '],
['⚠️ 更新失敗：','⚠️ 更新失败：','⚠️ Update failed: '],
['，舊資料保留，稍後再㩒一次。','，旧资料保留，稍后再按一次。','. Old data kept — tap again later.'],
['港鐵／綠色小巴官方源瀏覽器攞唔到，保留內置版；九巴／城巴已更新。','港铁／绿色小巴官方源浏览器拿不到，保留内置版；九巴／城巴已更新。','MTR/green-minibus sources cannot be fetched by browsers, so those stay built-in; KMB/Citybus updated.'],
['瀏覽器儲存唔到新資料（可能儲存空間不足或者私密模式），舊資料保留。','浏览器存不到新资料（可能储存空间不足或私密模式），旧资料保留。','The browser could not store the new data (storage full or private mode); old data kept.'],
['已還原內置資料，重新載入緊…','已还原内置资料，重新载入中…','Built-in data restored; reloading…'],
['而家網站版本：','现在网站版本：','Website version: '],
['注意：「檢查同更新資料」會下載九巴／城巴最新路線資料（港鐵／綠色小巴保留內置版），同時網站新版會自動更新。','注意：「检查和更新资料」会下载九巴／城巴最新路线资料（港铁／绿色小巴保留内置版），同时网站新版会自动更新。','Note: “Check & update data” downloads the latest KMB/Citybus route data (MTR/green minibus stay built-in); new website versions update automatically.'],
['（九巴／城巴已更新，港鐵／綠色小巴內置版）','（九巴／城巴已更新，港铁／绿色小巴内置版）',' (KMB/Citybus updated; MTR/green minibus built-in)'],
['起點「','起点「','Origin “'],
['起點已設做你嘅位置。','起点已设做你的位置。','Origin set to your location.'],
['路線按車站位置直線連接（近似）；地圖：地政總署。㩒上面時間或者卡片可以轉搭法，地圖會跟住轉。','路线按车站位置直线连接（近似）；地图：地政总署。点击上面时间或卡片可以转路线，地图会跟着转。','Route drawn straight between stops (approximate); map: Lands Department. Tap a time/card to switch option.'],
['路線數目太少（','路线数目太少（','Too few routes ('],
['路線數目變化異常','路线数目变化异常','Route count changed abnormally'],
['路線線條按車站位置直線連接（近似，唔係實際行車路線）；','路线线条按车站位置直线连接（近似，不是实际行车路线）；','Route line is straight between stops (approximate, not actual road path); '],
['路線車站對應有誤','路线车站对应有误','Route-stop mapping error'],
['路線／車站資料：','路线／车站资料：','Route/stop data: '],
['而家 App 版本：','现在 App 版本：','Current app version: '],
['而家網站版本：','现在网站版本：','Current website version: '],
['路面交通路段幾何：','路面交通路段几何：','Traffic segment geometry: '],
['車站座標不足','车站坐标不足','Insufficient stop coordinates'],
['車站數目太少（','车站数目太少（','Too few stops ('],
['車站數目變化異常','车站数目变化异常','Stop count changed abnormally'],
['車費資料：','车费资料：','Fare data: '],
['轉一次車','转一次车','1 transfer'],
['轉兩次車','转两次车','2 transfers'],
['🚌 接駁港鐵','🚌 接驳港铁','🚌 Feeder to MTR'],
['🚐 小巴接駁港鐵','🚐 小巴接驳港铁','🚐 Minibus feeder to MTR'],
['轉乘優惠','转乘优惠','Interchange discount'],
['轉車：','转车：','Transfer: '],
['通知提醒只喺 Android app 入面用到。','通知提醒只在 Android app 里面用到。','Notification reminders are only in the Android app.'],
['通知權限：','通知权限：','Notification permission: '],
['運輸署交通通告','运输署交通通告','TD traffic notices'],
['運輸署小巴資料唔完整，更新取消，舊資料保留。','运输署小巴资料不完整，更新取消，旧资料保留。','TD minibus data incomplete; update cancelled, old data kept.'],
['運輸署特別交通消息','运输署特别交通消息','TD special traffic news'],
['重建路線資料同驗證…','重建路线资料和验证…','Rebuilding and validating route data…'],
['開唔到落車提醒，請再試。','开不到下车提醒，请再试。','Could not start get-off reminder — please retry.'],
['開緊你嘅電郵 app…㩒傳送就交到俾開發者，多謝你嘅意見！','正在打开你的电邮 app…点击传送就交到给开发者，多谢你的意见！','Opening your email app… tap send to deliver it. Thank you!'],
['附近上車嘅路線 · ','附近上车的路线 · ','routes boarding nearby · '],
['附近車站','附近车站','Nearby stops'],
['除夕往羅湖尾班車金鐘01:56開出（估計）','除夕往罗湖末班车金钟01:56开出（估计）','New Year’s Eve last train to Lo Wu departs Admiralty 01:56 (estimated)'],
['除夕迪士尼綫延長至凌晨2時，每5分鐘一班（港鐵公布）','除夕迪士尼线延长至凌晨2时，每5分钟一班（港铁公布）','New Year’s Eve Disneyland Line extended to 02:00, every 5 min (per MTR)'],
['🎆 除夕通宵班次（按港鐵12月19日公布逐綫班次估算）','🎆 除夕通宵班次（按港铁12月19日公布逐线班次估算）','🎆 New Year’s Eve overnight service (estimated per line from MTR 19 Dec announcement)'],
['預計 ','预计 ','Estimated '],
['香港天文台','香港天文台','Hong Kong Observatory'],
['（上車站）','（上车站）','(boarding stop)'],
['（不適用 $2 優惠）','（不适用 $2 优惠）','($2 scheme not applicable)'],
['（來源：港鐵12月19日公布；除夕班次按公布逐綫估算，以港鐵為準）','（来源：港铁12月19日公布；除夕班次按公布逐线估算，以港铁为准）','(Source: MTR 19 Dec announcement; New Year’s Eve frequencies estimated per line, MTR prevails)'],
['（內置版）','（内置版）','(built-in)'],
['（全港 ','（全港 ','(territory-wide '],
['（呢段路附近冇足夠主要幹道車速探測，唔代表暢順）','（这段路附近没有足够主要干道车速探测，不代表畅顺）','(not enough speed detectors near this leg — does not mean smooth)'],
['（唔可以自動更新，要新版 app）','（不可以自动更新，要新版 app）','(cannot auto-update; needs new app version)'],
['（天文台有雨／暴雨警告，搭法按少步行＋港鐵優先排；','（天文台有雨／暴雨警告，路线按少步行＋港铁优先排；','(Rain/rainstorm warning — options sorted by less walking + MTR first; '],
['（已更新版）','（已更新版）','(updated)'],
['（已知部分 ','（已知部分 ','(known part '],
['（按班次頻率估計），已經過咗或者就快開出。','（按班次频率估计），已经过了或快开出。','(frequency estimate) has passed or is about to depart.'],
['（時間係估計，等車時間會更新做即時）','（时间是估计，等车时间会更新做实时）','(times estimated; waiting times update live)'],
['（未設定）','（未设置）','(not set)'],
['（生效日期 ','（生效日期 ','(effective '],
['（落車站）','（下车站）','(alighting stop)'],
['（誤差約 ','（误差约 ','(accuracy about '],
['（車速 ','（车速 ','(speed '],
['（配對到約 ','（配对到约 ','(matched about '],
['（附近冇足夠主要幹道車速探測，唔代表暢順）','（附近没有足够主要干道车速探测，不代表畅顺）','(not enough nearby speed detectors — does not mean smooth)'],
['（顯示最近 ','（显示最近 ','(showing nearest '],
['），舊資料保留。','），旧资料保留。','), old data kept.'],
['，下面係去「','，下面是去「',', below is to “'],
['，主要幹道平均車速約 ','，主要干道平均车速约 ',', major-road average speed about '],
['，仲有約 ','，还有约 ',', about '],
['，全程約 ','，全程约 ',', total about '],
['，公眾假期','，公众假期',', public holiday'],
['，尾班車已開出（按班次頻率估計）','，末班车已开出（按班次频率估计）',', last service has departed (frequency estimate)'],
['，最慢路段 ','，最慢路段 ',', slowest segment '],
['，最慢 ','，最慢 ',', slowest '],
['，行程時間可能耐過估計。','，行程时间可能长过估计。',', journey may take longer than estimated.'],
['，路段配對為估計','，路段配对为估计',', segment matching estimated'],
['：下一班約 ','：下一班约 ',': next about '],
['：今晚尾班車約 ','：今晚末班车约 ',': last service tonight about '],
['：喺收藏頁「我嘅目的地」加返就得，一㩒就查到點去。','：在设置「常用地点」直接输入地点点击储存即可。',': enter places directly in Settings → Saved places.'],
['：平均車速約 ','：平均车速约 ',': average speed about '],
['；再下一班 ','；再下一班 ','; then '],
['；按班次頻率估計，唔係確實開車時間）','；按班次频率估计，不是确切开车时间）','; frequency estimate, not exact departure)'],
['；最慢 ','；最慢 ','; slowest '],
['；準時提醒：','；准时提醒：','; exact reminders: '],
['；♿ 巴士＝低地台可上輪椅，港鐵＝站有無障礙出入口，車站路面資料不詳','；无障碍资料主要来自港铁站设施，巴士／小巴站不详','; step-free data mainly from MTR facilities, bus/minibus stops unknown'],
['；詳情見運輸署通告）','；详情见运输署通告）','; see TD notice)'],
['；車費資料暫缺嘅搭法會排最後，唔會當 $0','；车费资料暂缺的路线会排最后，不会当 $0','; options without fare data sort last, never as $0'],
['🆕 官方交通資料有更新，去「設定」㩒「檢查同更新資料」就可以更新路線／車站資料（建議用 Wi-Fi）。','🆕 官方交通资料有更新，去「设置」点击「检查和更新资料」就可以更新路线／车站资料（建议用 Wi-Fi）。','🆕 Official transport data updated — in Settings tap Check & update data (Wi-Fi recommended).'],
['🌕 冬至：今日下午3時起，8條港鐵本地綫逐步加密至晚上繁忙班次。','🌕 冬至：今日下午3时起，8条港铁本地线逐步加密至晚上繁忙班次。','🌕 Winter solstice: from 15:00, 8 local MTR lines step up to evening-peak frequency.'],
['🌙 天晴','🌙 天晴','🌙 Clear'],['☀️ 晴朗','☀️ 晴朗','☀️ Sunny'],
['🌤️ 大致天晴','🌤️ 大致天晴','🌤️ Mainly fine'],['🌤️ 晴間多雲','🌤️ 晴间多云','🌤️ Sunny intervals'],
['☁️ 多雲','☁️ 多云','☁️ Cloudy'],['☁️ 密雲','☁️ 密云','☁️ Overcast'],
['🌦️ 晴間驟雨','🌦️ 晴间骤雨','🌦️ Sunny with showers'],['🌦️ 驟雨','🌦️ 骤雨','🌦️ Showers'],
['🌧️ 大雨','🌧️ 大雨','🌧️ Heavy rain'],['🌧️ 微雨','🌧️ 微雨','🌧️ Light rain'],['🌧️ 雨','🌧️ 雨','🌧️ Rain'],
['⛈️ 暴雨','⛈️ 暴雨','⛈️ Rainstorm'],['🌫️ 潮濕','🌫️ 潮湿','🌫️ Humid'],
['🌫️ 煙霞','🌫️ 烟霞','🌫️ Haze'],['🌫️ 薄霧','🌫️ 薄雾','🌫️ Mist'],['🌫️ 霧','🌫️ 雾','🌫️ Fog'],
['🌬️ 乾燥','🌬️ 干燥','🌬️ Dry'],['🌬️ 大風','🌬️ 大风','🌬️ Windy'],
['🥵 炎熱','🥵 炎热','🥵 Hot'],['🥶 寒冷','🥶 寒冷','🥶 Cold'],['❄️ 寒冷','❄️ 寒冷','❄️ Cold'],
['🎄 平安夜通宵港鐵行駛中：本地綫通宵（機場快綫、迪士尼綫及東鐵往羅湖／落馬洲除外）。','🎄 平安夜通宵港铁行驶中：本地线通宵（机场快线、迪士尼线及东铁往罗湖／落马洲除外）。','🎄 Christmas Eve overnight MTR running: local lines overnight (except Airport Express, Disneyland Line, East Rail to Lo Wu/Lok Ma Chau).'],
['🎄 平安夜：下午3時起8條本地綫加密；今晚港鐵本地綫通宵行駛（機場快綫、迪士尼綫及東鐵往羅湖／落馬洲除外），輕鐵7條綫亦通宵。','🎄 平安夜：下午3时起8条本地线加密；今晚港铁本地线通宵行驶（机场快线、迪士尼线及东铁往罗湖／落马洲除外），轻铁7条线亦通宵。','🎄 Christmas Eve: 8 local lines strengthened from 15:00; local MTR lines run overnight (except Airport Express, Disneyland Line, East Rail to Lo Wu/Lok Ma Chau); 7 Light Rail routes also overnight.'],
['🎄 聖誕安排：機場快綫12月23–25日香港站頭班車提早至05:35；平安夜（24日）港鐵本地綫通宵行駛。','🎄 圣诞安排：机场快线12月23–25日香港站头班车提早至05:35；平安夜（24日）港铁本地线通宵行驶。','🎄 Christmas: Airport Express first train from Hong Kong Station 05:35 on 23–25 Dec; local lines overnight on Christmas Eve.'],
['🎄 聖誕新年安排：今晚機場快綫博覽館站尾班車延至凌晨1時；東鐵綫及港島綫部分時間加密（至1月3日）。','🎄 圣诞新年安排：今晚机场快线博览馆站末班车延至凌晨1时；东铁线及港岛线部分时间加密（至1月3日）。','🎄 Festive arrangements: Airport Express last train from AsiaWorld-Expo extended to 01:00 tonight; East Rail & Island lines strengthened at times (to 3 Jan).'],
['🎄 聖誕新年期間：東鐵綫及港島綫部分時間加密班次（至1月3日）；平安夜同除夕港鐵本地綫通宵行駛。','🎄 圣诞新年期间：东铁线及港岛线部分时间加密班次（至1月3日）；平安夜和除夕港铁本地线通宵行驶。','🎄 Festive period: East Rail & Island lines strengthened at times (to 3 Jan); local lines overnight on Christmas Eve & New Year’s Eve.'],
['🎄 通宵班次，每8–15分鐘一班（估計，港鐵公布）','🎄 通宵班次，每8–15分钟一班（估计，港铁公布）','🎄 Overnight every 8–15 min (estimated, per MTR)'],
['🎆 除夕通宵港鐵行駛中：本地綫通宵，迪士尼綫至凌晨2時，東鐵往羅湖尾班車金鐘01:56開出（落馬洲不延長）。','🎆 除夕通宵港铁行驶中：本地线通宵，迪士尼线至凌晨2时，东铁往罗湖末班车金钟01:56开出（落马洲不延长）。','🎆 New Year’s Eve overnight MTR running: local lines overnight, Disneyland Line to 02:00, last East Rail to Lo Wu departs Admiralty 01:56 (Lok Ma Chau not extended).'],
['🎆 除夕：下午3時起8條本地綫加密；今晚港鐵本地綫通宵行駛（機場快綫及東鐵往落馬洲除外），迪士尼綫延長至凌晨2時，東鐵往羅湖尾班車金鐘凌晨1:56開出。','🎆 除夕：下午3时起8条本地线加密；今晚港铁本地线通宵行驶（机场快线及东铁往落马洲除外），迪士尼线延长至凌晨2时，东铁往罗湖末班车金钟凌晨1:56开出。','🎆 New Year’s Eve: 8 local lines strengthened from 15:00; local lines overnight (except Airport Express & East Rail to Lok Ma Chau), Disneyland Line to 02:00, last train to Lo Wu departs Admiralty 01:56.'],
['🏠 屋企','🏠 家里','🏠 Home'],['💼 公司','💼 公司','💼 Work'],
['📍 以「','📍 以「','📍 Centred on “'],
['📍 用我位置搵上車站','📍 用我位置找上车站','📍 Find boarding stop near me'],
['🔍 搵緊「','🔍 正在找「','🔍 Searching “'],
['🔔 出門喇：','🔔 出门了：','🔔 Time to leave: '],
['🔴 你有 ','🔴 你有 ','🔴 You have '],
['🔴 擠塞','🔴 挤塞','🔴 Congested'],['🟡 緩慢','🟡 缓慢','🟡 Slow'],['🟢 暢順','🟢 畅顺','🟢 Smooth'],
['🗺 顯示地圖','🗺 显示地图','🗺 Show map'],
['🚇 港鐵搭法','🚇 港铁路线','🚇 MTR option'],
['🚇 全程港鐵','🚇 全程港铁','🚇 All-MTR'],
['🚇 港鐵優先','🚇 港铁优先','🚇 MTR first'],
['➡️ 直達優先','➡️ 直达优先','➡️ Direct first'],
['⭐ 最快直達','⭐ 最快直达','⭐ Fastest direct'],
['🚶 步行直達','🚶 步行直达','🚶 Walk direct'],
['目的地好近，步行約 ','目的地好近，步行约 ','Destination is very close — about '],
[' 分鐘就到，唔使搭車',' 分钟就到，不用乘车',' min walk, no need to ride'],
['唔使等車','不用等车','no waiting for a bus'],
['免費步行','免费步行','free to walk'],
['💰 車費：免費步行（唔使搭車）','💰 车费：免费步行（不用乘车）','💰 Fare: free — just walk'],
['⚠️ 步行仲多過直接行過去','⚠️ 步行还多过直接走过去','⚠️ More walking than walking there directly'],
['步行時間按約每分鐘 75 米估計','步行时间按约每分钟 75 米估计','walking time estimated at about 75 m per minute'],
['🚗 路面交通（參考）：步行唔受路面交通影響','🚗 路面交通：步行不受路面交通影响','🚗 Road traffic: walking is unaffected'],
['♿ 步行路段無障礙資料不詳（路面情況以現場為準）','♿ 步行路段无障碍资料不详（路面情况以现场为准）','♿ Step-free data for the walking route unknown (check conditions on site)'],
['已收起 ','已收起 ','Hidden '],
[' 個暫無即時班次嘅搭法；最快直達會保留並標明。',' 个暂无实时班次的路线；最快直达会保留并标明。',' option(s) with no live times; the fastest direct option is kept and labelled.'],
['。已收起 ','。已收起 ','. Hidden '],
[' 個暫無即時班次嘅搭法；最快直達會保留並標明',' 个暂无实时班次的路线；最快直达会保留并标明',' option(s) with no live times; the fastest direct option is kept and labelled'],
['🚌 巴士／小巴優先','🚌 巴士／小巴优先','🚌 Bus/minibus first'],
['🚌 米等車搭法：','🚌 米等车路线：','🚌 Mai Dang Che journey: '],
['🚗 而家路面交通：','🚗 现在路面交通：','🚗 Road traffic now: '],
['🚗 路面交通（參考）：⚪ 暫時冇呢段路嘅即時車速資料','🚗 路面交通：⚪ 暂时没有这段路的实时车速资料','🚗 Road traffic: ⚪ no live speed data for this leg'],
['🚗 路面交通（參考）：全程港鐵，不受路面交通影響','🚗 路面交通：全程港铁，不受路面交通影响','🚗 Road traffic: all MTR, unaffected'],
['🚗 路面交通：暫時攞唔到資料','🚗 路面交通：暂时取不到资料','🚗 Road traffic: unavailable'],
['🚗 路面交通：港鐵不受路面交通影響','🚗 路面交通：港铁不受路面交通影响','🚗 Road traffic: MTR unaffected'],
['🚗 路面交通：','🚗 路面交通：','🚗 Road traffic: '],
['🧭 由我而家位置去「','🧭 从我现在位置去「','🧭 From my location to “'],
['🧭 由我位置去「','🧭 从我位置去「','🧭 From my location to “'],
['🧭 偵測位置去「','🧭 侦测位置去「','🧭 Locate me to go to “'],
['🧭 去呢度','🧭 去这里','🧭 Go here'],
['⭐ 常用行程：','⭐ 常用行程：','⭐ Saved journeys: '],
['⭐ 常用行程','⭐ 常用行程','⭐ Saved journeys'],
['常用：','常用：','Saved: '],['最近搜尋：','最近搜索：','Recent: '],
['⭐ 收藏行程','⭐ 收藏行程','⭐ Save journey'],
['查搭法','查路线','Plan'],
['第 ','第 ','Step '],[' 步',' 步',''],
['🚶 步行','🚶 步行','🚶 Walk'],['乘車','乘车','Ride'],
['🔁 轉車','🔁 转车','🔁 Transfer'],['🏁 到達','🏁 到达','🏁 Arrive'],
['ℹ️ 參考資料（唔係步驟）','ℹ️ 参考资料（不是步骤）','ℹ️ Reference (not a step)'],
['🚗 路面交通（參考）：','🚗 路面交通（参考）：','🚗 Road traffic (reference): '],
['🚗 攞緊路面交通…','🚗 正在取路面交通…','🚗 Loading road traffic…'],
['🚗 暫時攞唔到路面交通資料','🚗 暂时取不到路面交通资料','🚗 Road traffic unavailable'],
['⚠️ 服務提示（參考）','⚠️ 服务提示（参考）','⚠️ Service alerts (reference)'],
['⛔ 受事故影響（參考）','⛔ 受事故影响（参考）','⛔ Affected by incident (reference)'],
['喺 Google 地圖開呢程 ›','在 Google 地图打开这程 ›','Open this journey in Google Maps ›'],
['Google 地圖路線由 Google 決定，可能同上面搭法唔同。','Google 地图路线由 Google 决定，可能与上面路线不同。','Google Maps chooses its own route, which may differ from the option above.'],
['Google 地圖睇成程 ›','Google 地图看全程 ›','Whole journey in Google Maps ›'],
['用 Google 地圖睇路線','用 Google 地图看路线','View route in Google Maps'],
['Google 地圖點行 ›','Google 地图点行 ›','Walking in Google Maps ›'],
['地圖 ›','地图 ›','Map ›'],
['🗺 地圖睇路線','🗺 地图看路线','🗺 Route map'],
['⇅ 回程','⇅ 回程','⇅ Return'],
['知道喇','知道了','Got it'],
['㩒嚟載入等車時間…','点击载入等车时间…','Tap to load waiting times…'],
['最慢路段：','最慢路段：','Slowest segment: '],
['💰 車費（','💰 车费（','💰 Fare ('],
['車費（','车费（','Fare ('],
['成人八達通）：','成人八达通）：','Adult Octopus): '],
['小童）：','小童）：','Child): '],
['長者／合資格人士 $2 優惠）：','长者／合资格人士 $2 优惠）：','Elderly/eligible $2 scheme): '],
['車費 ','车费 ','Fare '],['車費','车费','Fare'],
['等車約 ','等车约 ','wait about '],
['預計等車約 ','预计等车约 ','estimated wait about '],
['原定班次','原定班次','scheduled'],
['大字倒數','大字倒数','Big countdown'],
['即時班次，每 20 秒自動更新','实时班次，每 20 秒自动更新','Live times, refreshed every 20 seconds'],
['上車','上车',' board'],['落車','下车',' alight'],
['步行約 ','步行约 ','walk about '],
['步行','步行','walk'],
['約 ','约 ','about '],
['分鐘','分钟',' min'],
['分鐘一班','分钟一班',' min headway'],
['個站，約 ','个站，约 ',' stops, about '],
['個站','个站',' stops'],
['個搭法','个路线',' options'],
['條路線','条路线',' routes'],
['條收藏路線而家擠塞，考慮提早出門或者轉搭港鐵。','条收藏路线现在挤塞，考虑提早出门或转乘港铁。',' favourite route(s) congested now — leave earlier or take MTR.'],
['則服務／交通提示','则服务／交通提示',' service/traffic alert(s)'],
['現時有 ','现时有 ','There are '],
['則，㩒嚟睇）','则，点击看）',' — tap to view)'],
['宗相關交通消息','宗相关交通消息',' related traffic message(s)'],
['服務提示（','服务提示（','Service alerts ('],
['提醒你','提醒你','remind you'],
['分鐘提醒我','分钟提醒我',' min before'],
['分鐘提醒。','分钟提醒。','-minute reminder.'],
['分鐘提醒；可以去「設定」改短提醒時間。','分钟提醒；可以去「设置」改短提醒时间。','-minute reminder; shorten it in Settings.'],
['分鐘就到，嚟唔切提早 ','分钟就到，来不及提早 ',' min away — too soon for a '],
['分鐘後到站，準備出門。','分钟后到站，准备出门。',' min — get ready to leave.'],
['出發），嚟唔切提早 ','出发），来不及提早 ',' departure) — too soon for a '],
['開出（按班次頻率估計，唔係確實時間），唔好錯過。','开出（按班次频率估计，不是确切时间），不要错过。',' departure (frequency estimate, not exact) — do not miss it.'],
['公里／小時（運輸署即時數據）','公里／小时（运输署实时数据）',' km/h (TD live data)'],
['公里／小時','公里／小时',' km/h'],
['公里','公里',' km'],
['毫米','毫米',' mm'],
['米內 ','米内 ',' m: '],
['米','米',' m'],
['往 ','往 ','to '],['往','往','to'],
['轉 ','转 ','transfer '],
['出發','出发','depart'],['到達','到达','arrive'],
['前到達','前到达','before arrival'],
['公佈','公布','announced'],
['更新','更新','updated'],
['版 · 即時班次、天氣、路面交通同服務消息係即時攞。','版 · 实时班次、天气、路面交通和服务消息是实时取。',' · live times, weather, traffic and service news fetched live.'],
['版（指定時間搭法按頻率估計）· 車費：','版（指定时间路线按频率估计）· 车费：',' (timed journeys estimated) · Fares: '],
['版）。重新載入緊…','版）。正在重新载入…','). Reloading…'],
['· 下面係而家即時等車時間，唔係你揀嗰個時間嘅班次','· 下面是现在实时等车时间，不是你选那个时间的班次','· live waiting times below, not for your chosen time'],
['· 即時時間自動更新','· 实时时间自动更新','· live times auto-update'],
['· 每 10 分鐘自動更新','· 每 10 分钟自动更新','· updates every 10 minutes'],
['· 每個站下面係即時等候時間，30 秒自動更新','· 每个站下面是实时等候时间，30 秒自动更新','· live waiting time under every stop, refreshed every 30 seconds'],
['· 濕度 ','· 湿度 ','· humidity '],
['· 班次頻率：運輸署 ','· 班次频率：运输署 ','· frequencies: Transport Department '],
['· 紫外線 ','· 紫外线 ','· UV '],
['· 路線／車站資料：','· 路线／车站资料：','· route/stop data: '],
['· 車費約 $','· 车费约 $','· fare about $'],
['· 過去一小時雨量最高 ','· 过去一小时雨量最高 ','· max past-hour rainfall '],
['· 📍 你附近上車站係「','· 📍 你附近上车站是「','· 📍 Your nearby boarding stop is “'],
['你附近上車站係「','你附近上车站是「','Your nearby boarding stop is “'],
['搜尋地點附近站','搜索地点附近站','stop near searched place'],
['收藏車站','收藏车站','favourite stop'],
['取消收藏','取消收藏','Remove favourite'],
['收藏','收藏','Favourite'],
['搭法選擇','路线选择','Journey options'],
['交通工具偏好','交通工具偏好','Transport preference'],
['儲存','储存','Save'],['刪除','删除','Delete'],['取消','取消','Cancel'],['清除','清除','Clear'],
['🌙 尾班車提醒','🌙 末班车提醒','🌙 Last-service reminder'],
['🔔 出門提醒','🔔 出门提醒','🔔 Leave-home reminder'],
['🔔 車到前 ','🔔 车到前 ','🔔 Alert '],
['落車提醒','下车提醒','Get-off reminder'],
['已設定嘅提醒','已设置的提醒','Set reminders'],
['未有已設定嘅提醒。喺行程結果或者收藏㩒「出門提醒」就可以加。','未有已设置的提醒。在行程结果或收藏点击「出门提醒」就可以加。','No reminders set. Add one from journey results or favourites.'],
['按「','按「','By “'],
['而家出發，巴士／港鐵／小巴全部計埋；','现在出发，巴士／港铁／小巴全部计算在内；','Leaving now, all modes counted; '],
['時間係估計，等車時間係即時。','时间是估计，等车时间是实时。','Times estimated; waiting times live.'],
['以下係而家嘅路面情況，只供參考，','以下是现在的路面情况，只供参考，','Current road conditions below, reference only, '],
['資料：運輸署主要幹道車速／行車時間顯示／','资料：运输署主要干道车速／行车时间显示／','Source: TD major-road speeds / journey-time indicators / '],
['資料：','资料：','Source: '],
['運輸署','运输署','Transport Department'],
['香港天文台','香港天文台','Hong Kong Observatory'],
['地政總署','地政总署','Lands Department'],
['目的地：','目的地：','Destination: '],['起點：','起点：','Origin: '],
['目的地','目的地','Destination'],['起點','起点','Origin'],
['小童八達通','小童八达通','Child Octopus'],
['長者／合資格人士 $2 優惠','长者／合资格人士 $2 优惠','Elderly/eligible $2 scheme'],
['最平','最便宜','Cheapest'],['最快','最快','Fastest'],
['最少步行','最少步行','Least walking'],['最少轉車','最少换乘','Fewest transfers'],
['無障礙優先','无障碍优先','Step-free first'],
['提早 ','提早 ',''],['自動更新','自动更新','Auto-update'],
['免費下載','免费下载','Free download'],['免費','免费','Free'],
['桌面圖示','桌面图标','Home-screen icon'],
['完全免費 · 隨心','完全免费 · 随心','Free · voluntary'],
['資料來源 · 私隱','资料来源 · 私隐','Sources · privacy'],
['話俾開發者知','告诉开发者','Tell the developer'],
['設定屋企同公司之後，呢度會顯示','设置家里和公司之后，这里会显示','Set home and work to see your '],
['最快搭法。','最快路线。','fastest journey here.'],
['返工最快搭法。','上班最快路线。','fastest journey to work here.'],
['返屋企最快搭法。','回家最快路线。','fastest journey home here.'],
['每日通勤小結','每日通勤小结','Daily commute'],
['寒冷天氣警告','寒冷天气警告','Cold Weather Warning'],
['酷熱天氣警告','酷热天气警告','Very Hot Weather Warning'],
['強烈季候風信號','强烈季候风信号','Strong Monsoon Signal'],
['雷暴警告','雷暴警告','Thunderstorm Warning'],
['黃色暴雨警告信號','黄色暴雨警告信号','Amber Rainstorm Warning'],
['紅色暴雨警告信號','红色暴雨警告信号','Red Rainstorm Warning'],
['黑色暴雨警告信號','黑色暴雨警告信号','Black Rainstorm Warning'],
['霜凍警告','霜冻警告','Frost Warning'],
['火災危險警告','火灾危险警告','Fire Danger Warning'],
['山泥傾瀉警告','山泥倾泻警告','Landslip Warning'],
['新界北部水浸特別報告','新界北部水浸特别报告','Northern NT Flooding Special Announcement'],
['一號戒備信號','一号戒备信号','Standby Signal No. 1'],
['三號強風信號','三号强风信号','Strong Wind Signal No. 3'],
['八號烈風或暴風信號','八号烈风或暴风信号','Gale or Storm Signal No. 8'],
['九號烈風或暴風風力增強信號','九号烈风或暴风风力增强信号','Increasing Gale or Storm Signal No. 9'],
['十號颶風信號','十号飓风信号','Hurricane Signal No. 10'],
['星期日','星期日','Sunday'],['星期一','星期一','Monday'],['星期二','星期二','Tuesday'],
['星期三','星期三','Wednesday'],['星期四','星期四','Thursday'],['星期五','星期五','Friday'],
['星期六','星期六','Saturday'],
['月','月','/'],['日（','日（',' ('],
['全線等車時間','全线等车时间','all stops waiting times'],
['睇 ','看 ','View '],
['每','每','every '],
['約','约','about '],
['去 ','去 ','to '],
['轉車','转车','transfer'],
['直達','直达','Direct'],
['地區','地区','District'],
['搜尋','搜索','Search'],
['偵測位置','侦测位置','Locate me'],
['返去我而家位置','回到我现在位置','Back to my location'],
['返屋企','回家','Home'],['返工','上班','Work'],
['去邊度','去哪里','Journey'],['附近','附近','Nearby'],['查路線','查路线','Routes'],
['設定','设置','Settings'],
['介面主題','界面主题','Theme'],['車費類型','车费类型','Fare type'],
['提醒','提醒','Reminders'],
['資料更新','数据更新','Data update'],
['語言','语言','Language'],
['起點','起点','Origin'],['目的地','目的地','Destination'],
['調轉起點／目的地','交换起点／目的地','Swap'],
['出發時間','出发时间','Departure time'],
['而家出發','现在出发','Leave now'],
['指定出發時間','指定出发时间','Depart at'],
['指定到達時間','指定到达时间','Arrive by'],
['優先','优先','Priority'],
['搜尋搭法','搜索路线','Search journeys'],
['分享行程','分享行程','Share journey'],
['已複製行程文字，可以貼去 WhatsApp 俾朋友。','已复制行程文字，可以粘贴到 WhatsApp 给朋友。','Journey copied — paste it into WhatsApp to share.'],
['下一班','下一班','Next'],
['關閉','关闭','Close'],
['尾班車','末班车','Last service'],
['落雨推介：少步行','下雨推荐：少步行','Rain pick: less walking'],
['下一站落車！','下一站下车！','Get off at the next stop!'],
['日期','日期','Date'],['時間','时间','Time'],
['儲存','储存','Save'],
['屋企','家里','Home'],['公司','公司','Work'],
['已設定','已设置','Set'],
['未設定','未设置','Not set'],
['清除','清除','Clear'],
['相似地點','相似地点','Similar places'],
['搵唔到','找不到','Not found'],
['試吓','试下','Try '],
['請再試一次','请再试一次','please retry'],
['再試一次','再试一次','Retry'],
['🔄 再試一次','🔄 再试一次','🔄 Retry'],
['📍 偵測位置睇搭法','📍 侦测位置看路线','📍 Locate me to see journeys'],
['想知你自己附近邊個站上車？','想知你自己附近哪个站上车？','Which stop near you to board?'],
['🧭 由我位置去「','🧭 从我位置去「','🧭 From my location to “'],
['Android 網站','Android 网站','Android website'],
['iPhone/iPad 網站','iPhone/iPad 网站','iPhone/iPad website'],
['（請電郵去 ','（请电邮去 ','(email to '],
['如果冇反應，可以㩒「複製意見文字」再貼去電郵寄去 ','如果没有反应，可以点击「复制意见文字」再粘贴到电邮寄去 ','If nothing happens, tap Copy feedback text and email it to '],
['⚠️ 請先寫低意見內容，先提交到。','⚠️ 请先写下意见内容，才能提交。','⚠️ Please write your feedback first.'],
['好，會喺 ','好，会在 ','OK, will remind at '],
['提醒你','提醒你',''],
['就用到。','就可以用。','to use it.'],
['格式不正確','格式不正确','Invalid format'],
['暫缺','暂缺','unavailable'],
['總站','总站','terminus'],
['車站','车站','station'],
['路線','路线','route'],
['搭法','路线','journey'],
['等車時間','等车时间','waiting times'],
['即時','实时','live'],
['估計','估计','estimated'],
['（估計）','（估计）','(estimated)'],
['（估計）。','（估计）。','(estimated).'],
['分鐘（估計）','分钟（估计）',' min (estimated)'],
['分鐘（按班次頻率估計）','分钟（按班次频率估计）',' min (frequency estimate)'],
['，尾班車已開出（按班次頻率估計）','，末班车已开出（按班次频率估计）',', last service departed (frequency estimate)'],
['，仲有約 ','，还有约 ',', about '],
['尾班車已開出','末班车已开出','last service departed'],
['仲有約','还有约','about'],
['路線資料','路线资料','route data'],['資料','资料','data'],
['地區／地點','地区／地点','District / place'],['地點','地点','place'],
['📍 偵測位置','📍 定位','📍 Locate me'],
['條）','条）',')'],['條','条',''],
['總站','总站',' terminus'],
['港島','港岛','Hong Kong Island'],['新界','新界','New Territories'],['九龍','九龙','Kowloon'],
['短程班次','短程班次','short-working'],['額外班次','额外班次','extra service'],
['輔助服務','辅助服务','auxiliary service'],['循環線','循环线','circular'],
['經：','经：','via: '],['經','经','via '],
['未有收藏。','未有收藏。','No favourites yet.'],
['喺「','在「','In “'],['」或者路線詳情㩒 ☆，','」或路线详情点击 ☆，','” or route details, tap ☆,'],
['就可以收藏常用路線同車站。','就可以收藏常用路线和车站。','to save frequent routes and stops.'],
['✓ 使用中','✓ 使用中','✓ In use'],['使用中','使用中','In use'],
['（由','（由','(from '],['搭到總站','坐到总站','ride to terminus'],
['轉車站','转车站',' interchange station'],
['路線詳情','路线详情','route details'],
['常用路線','常用路线','frequent routes'],
['交通工具偏好','交通工具偏好','Transport preference'],
['搭法選擇','路线选择','Journey options'],
['：港鐵不受路面交通影響','：港铁不受路面交通影响',': MTR unaffected by road traffic'],
['港鐵不受路面交通影響','港铁不受路面交通影响','MTR unaffected by road traffic'],
['」','」','”'],['「','「','“'],
['上車 · 步行約 ','上车 · 步行约 ',' board · walk about '],
['建議用','建议用',' suggested exit'],
['車費（成人八達通）： =','车费（成人八达通）： =','Fare (Adult Octopus): ='],

/* v2.32: web-only settings cards + long paragraphs as WHOLE
   sentences (partial phrase replacement made mixed text), plus
   district names. Station/stop names come from names.js. */
['加到主畫面','加到主画面','Add to Home Screen'],
['iPhone（Safari）：㩒下面「分享」掣 →「加入主畫面」。Android（Chrome）：㩒右上「⋮」→「加到主畫面／安裝應用程式」。加完桌面會有「米等車」圖示，開出嚟同 app 一樣，仲可以離線開到。','iPhone（Safari）：点击下面「分享」按钮 →「加入主画面」。Android（Chrome）：点击右上「⋮」→「加到主画面／安装应用程序」。加完桌面会有「米等车」图标，打开和 app 一样，还可以离线打开。','iPhone (Safari): tap Share below → Add to Home Screen. Android (Chrome): tap ⋮ top-right → Add to Home screen / Install app. You get an Mai Dang Che icon that opens like an app and works offline.'],
['📱 Android App 版下載','📱 Android App 版下载','📱 Android app download'],
['Android App 版下載','Android App 版下载','Android app download'],
['下載 Android 版','下载 Android 版','Download Android app'],
['安裝嗰陣 Android 會問允唔允許安裝呢個檔案，要揀允許；Play Protect 可能彈警告，揀「仍然安裝」就得。呢個係因為唔係經 Play Store 上架，唔係個 app 有問題。覆蓋更新唔會唔見收藏。','安装时 Android 会问允不允许安装这个档案，要选允许；Play Protect 可能弹警告，选「仍然安装」即可。这是因为不是经 Play Store 上架，不是 app 有问题。覆盖更新不会不见收藏。','Android will ask whether to allow installing this file — choose Allow. Play Protect may warn; tap “Install anyway”. That is because it is not on the Play Store, not because the app is faulty. Updating over the old version keeps your favourites.'],
['官方檔案指紋（SHA-256，核對係原裝正版）：','官方档案指纹（SHA-256，核对是原装正版）：','Official file fingerprint (SHA-256, verify it is genuine):'],
['iPhone 裝唔到 Android 版，唔緊要：用上面「加到主畫面」將網站版加去桌面，功能一樣齊，仲自動更新，唔使自己裝新版。','iPhone 装不到 Android 版，不要紧：用上面「加到主画面」将网站版加到桌面，功能一样齐，还自动更新，不用自己装新版。','iPhone cannot install the Android app — no problem: use Add to Home Screen above to put the website on your home screen. Same features, auto-updates, nothing to install.'],
['資料同版本更新','资料和版本更新','Data & version updates'],
['網站版會自動更新：有新版本嗰陣會自己更新同重新載入，唔使㩒任何掣，亦唔使自己下載安裝。更新完頁面頂會顯示「已自動更新到新版本」。路線／車站資料跟網站版本一齊更新；即時班次、天氣同路面交通就每次即時向官方公開數據攞。','网站版会自动更新：有新版本时会自动更新和重新载入，不用点击任何按钮，也不用自己下载安装。更新完页面顶部会显示「已自动更新到新版本」。路线／车站资料跟网站版本一起更新；实时班次、天气和路面交通就每次实时向官方公开数据取。','The website updates itself: when a new version arrives it reloads automatically — no buttons to tap, nothing to download. Route/stop data updates with the site version; live times, weather and traffic are fetched live from official open data.'],
['而家用緊網站版','现在使用网站版','You are using the website version'],
['🔄 檢查更新','🔄 检查更新','🔄 Check for updates'],
['檢查更新','检查更新','Check for updates'],
['公眾假期清單：跟網站版本更新','公众假期清单：跟网站版本更新','Public holidays: updated with the website version'],
['網站版提醒只會喺呢個頁面開住（或者加到主畫面開住）嗰陣有效，閂咗頁面就唔會響；落車提醒期間會用 GPS，位置唔會儲存或者傳送。想要閂咗都響嘅提醒同桌面小工具，可以用 Android app 版。','网站版提醒只会在这个页面开着（或者加到主画面开着）时有效，关了页面就不会响；下车提醒期间会用 GPS，位置不会储存或传送。想要关了也响的提醒和桌面小工具，可以用 Android app 版。','Website reminders only work while this page stays open (or open from your home screen); closing it stops them. Get-off reminders use GPS during the ride; location is never stored or sent. For reminders that ring when closed, plus the home-screen widget, use the Android app.'],
['網站版提醒：保持頁面開住先會響。通知權限：','网站版提醒：保持页面开着才会响。通知权限：','Website reminders: keep this page open for them to ring. Notification permission: '],
['未開啟（未開都照有頁面提示同震機）','未开启（未开也有页面提示和震机）','Off (on-page alerts and vibration still work)'],
['。iPhone 要先「加入主畫面」先有機會收到通知。','。iPhone 要先「加入主画面」才有机会收到通知。','. On iPhone, add to Home Screen first to receive notifications.'],
['📴 而家冇網絡：路線／車站資料照睇到，即時班次、天氣同路面交通暫時攞唔到，唔好當係即時資料。','📴 现在没有网络：路线／车站资料照样看到，实时班次、天气和路面交通暂时取不到，不要当作实时资料。','📴 Offline: route/stop data still works, but live times, weather and traffic are unavailable — do not treat them as live.'],
['🆕 有新版本，自動更新緊…唔使㩒任何掣','🆕 有新版本，自动更新中…不用点击任何按钮','🆕 New version — updating automatically, no need to tap anything'],
['🆕 有新版本 v','🆕 有新版本 v','🆕 New version v'],
['，自動更新緊… ','，自动更新中… ',', updating automatically… '],
['㩒更新','点击更新','Update now'],
['✅ 已自動更新到新版本，唔使㩒任何掣，照用就得。','✅ 已自动更新到新版本，不用点击任何按钮，照用即可。','✅ Updated to the new version automatically — just keep using it.'],
['🆕 更新緊…唔使㩒任何掣','🆕 更新中…不用点击任何按钮','🆕 Updating… no need to tap anything'],
['📴 而家冇網絡，檢查唔到更新，連返網再試。','📴 现在没有网络，检查不到更新，连回网络再试。','📴 Offline — cannot check for updates. Reconnect and try again.'],
['，更新緊…','，更新中…',', updating…'],
['✅ 已經係最新版（v','✅ 已经是最新版（v','✅ Already on the latest version (v'],
['⚠️ 檢查唔到更新（網絡問題），稍後再試。','⚠️ 检查不到更新（网络问题），稍后再试。','⚠️ Could not check for updates (network problem) — try later.'],
['檢查緊有冇新版本…','检查中有没有新版本…','Checking for a new version…'],
['準備緊下載…（','准备下载中…（','Preparing download… ('],
['準備緊下載…核對檔案中','准备下载中…核对档案中','Preparing download… verifying file'],
['檔案指紋唔啱，可能未更新完成','档案指纹不对，可能未更新完成','File fingerprint mismatch — update may be incomplete'],
['✅ 已準備好下載，㩒安裝就得。','✅ 已准备好下载，点击安装即可。','✅ Download ready — tap to install.'],
['⚠️ 下載唔到：','⚠️ 下载不到：','⚠️ Download failed: '],
['網絡問題','网络问题','network problem'],
['。請檢查網絡，稍後再㩒一次下載掣重試。','。请检查网络，稍后再点击一次下载按钮重试。','. Check your network and tap download again later.'],
['📱 Android 用戶：可以下載 App 版，多咗桌面小工具同閂頁都響嘅提醒，唔夠 1MB、免費。','📱 Android 用户：可以下载 App 版，多了桌面小工具和关页也响的提醒，不到 1MB、免费。','📱 Android users: download the app for the home-screen widget and reminders that ring when closed. Under 1 MB, free.'],
['下載 App 版','下载 App 版','Download the app'],
['唔使喇','不用了','No thanks'],
['📲 加「米等車」去主畫面，開出嚟同 app 一樣，仲可以離線開。','📲 加「米等车」到主画面，打开和 app 一样，还可以离线开。','📲 Add Mai Dang Che to your home screen — opens like an app, works offline.'],
['📲 iPhone 加去主畫面：㩒 Safari 下面「分享」掣 →「加入主畫面」，桌面就會有「米等車」圖示，開出嚟同 app 一樣。','📲 iPhone 加到主画面：点击 Safari 下面「分享」按钮 →「加入主画面」，桌面就会有「米等车」图标，打开和 app 一样。','📲 iPhone: tap Share in Safari → Add to Home Screen for a Mai Dang Che icon that opens like an app.'],
['📲 加到主畫面，下次一㩒就開到','📲 加到主画面，下次一按就开到','📲 Add to Home Screen — one tap to open next time'],
['同 app 一樣，仲可以離線開，唔使再搵返條連結。','和 app 一样，还可以离线开，不用再找链接。','Opens like an app, works offline, no need to find the link again.'],
['加入','加入','Add'],
['iPhone：㩒 Safari 下面「分享」掣 →「加入主畫面」，桌面就會有「米等車」圖示。','iPhone：点击 Safari 下面「分享」按钮 →「加入主画面」，桌面就会有「米等车」图标。','iPhone: tap Share in Safari → Add to Home Screen for a Mai Dang Che icon.'],
['（網站版要保持呢個頁面開住先會響，閂咗頁面就唔會提醒）','（网站版要保持这个页面开着才会响，关了页面就不会提醒）',' (website version: keep this page open, or the reminder will not ring)'],
['未俾通知權限，落車提醒唔會響。去「設定」開啟通知權限再試。','未给通知权限，下车提醒不会响。去「设置」开启通知权限再试。','Notification permission not granted — get-off reminders will not ring. Enable it in Settings and retry.'],
['呢個瀏覽器唔支援定位，開唔到落車提醒。','这个浏览器不支持定位，开不到下车提醒。','This browser does not support location, so get-off reminders cannot start.'],
['🔔 就到喇，準備落車：','🔔 快到了，准备下车：','🔔 Almost there — get ready to alight: '],
['，距離落車站約 ','，距离下车站约 ',', about '],
['落車提醒已開啟（網站版）：保持呢個頁面開住，就到「','下车提醒已开启（网站版）：保持这个页面开着，快到「','Get-off reminder on (website): keep this page open; within about 700 m of “'],
['」約 700 米內會震機提示你。閂咗頁面或者鎖屏太耐可能會停，唔好完全依賴；位置只會喺提醒期間使用，唔會儲存。','」约 700 米内会震机提示你。关了页面或者锁屏太久可能会停，不要完全依赖；位置只会在提醒期间使用，不会储存。','” your phone will vibrate. Closing the page or long screen-off may stop it — do not rely on it fully. Location is only used during the reminder and never stored.'],
['官方網站：','官方网站：','Official website: '],
['未經授權不得複製、改作、冒充或作商業用途／收費轉售。','未经授权不得复制、改作、冒充或作商业用途／收费转售。','Unauthorised copying, adaptation, impersonation, commercial use or paid resale is prohibited.'],
['個 App 完全免費。如果覺得好用，歡迎隨心支持，請我飲杯茶、食個包。官方收款碼放喺呢個官方網站入面，唔怕俾人改圖換碼。','这个 App 完全免费。如果觉得好用，欢迎随心支持，请我喝杯茶、吃个包。官方收款码放在这个官方网站里面，不怕被人改图换码。','The app is completely free. If it helps, voluntary support (a cup of tea and a bun) is welcome. Official payment codes live on this official website so they cannot be swapped in shared images.'],
['呢一頁係官方收款碼嘅正式來源：如果宣傳海報上面嘅碼掃出嚟收款人唔同，以呢個官方網站呢頁為準，唔好俾錢俾其他人。','这一页是官方收款码的正式来源：如果宣传海报上面的码扫出来收款人不同，以这个官方网站这一页为准，不要给钱给其他人。','This page is the official source of the payment codes: if a poster code shows a different recipient, trust this official website page and do not pay anyone else.'],
['米等車網站版 v','米等车网站版 v','Mai Dang Che website v'],
['網站版','网站版','website version'],['版本','版本',''],
['㩒「偵測位置」睇你附近嘅車，或者搜尋目的地，即刻列出由你位置去嗰度嘅唔同交通。','点击「定位」看你附近的车，或者搜索目的地，即刻列出从你位置到那里的不同交通。','Tap “Locate me” for buses near you, or search a destination to see transport options from your location.'],
['入路線編號（例：1、6、40、68X）','输入路线编号（例：1、6、40、68X）','Enter a route number (e.g. 1, 6, 40, 68X)'],['港九新界各站名或總站名搜尋。','港九新界各站名或总站名搜索。','or search by station/terminus across HK, Kowloon & NT.'],
['旺角','旺角','Mong Kok'],['尖沙咀','尖沙咀','Tsim Sha Tsui'],
['中環','中环','Central'],['銅鑼灣','铜锣湾','Causeway Bay'],
['沙田','沙田','Sha Tin'],['荃灣','荃湾','Tsuen Wan'],
['屯門','屯门','Tuen Mun'],['元朗','元朗','Yuen Long'],
['觀塘','观塘','Kwun Tong'],['將軍澳','将军澳','Tseung Kwan O'],
['大埔','大埔','Tai Po'],['東涌','东涌','Tung Chung'],
['黃大仙','黄大仙','Wong Tai Sin'],['長沙灣','长沙湾','Cheung Sha Wan'],
['深水埗','深水埗','Sham Shui Po'],['九龍灣','九龙湾','Kowloon Bay'],
['牛頭角','牛头角','Ngau Tau Kok'],['太子','太子','Prince Edward'],
['佐敦','佐敦','Jordan'],['油麻地','油麻地','Yau Ma Tei'],
['灣仔','湾仔','Wan Chai'],['北角','北角','North Point'],
['柴灣','柴湾','Chai Wan'],['香港仔','香港仔','Aberdeen'],
['赤柱','赤柱','Stanley'],['大澳','大澳','Tai O'],
['梅窩','梅窝','Mui Wo'],['愉景灣','愉景湾','Discovery Bay'],
['馬鞍山','马鞍山','Ma On Shan'],['粉嶺','粉岭','Fanling'],
['上水','上水','Sheung Shui'],['大圍','大围','Tai Wai'],
['火炭','火炭','Fo Tan'],['葵芳','葵芳','Kwai Fong'],
['青衣','青衣','Tsing Yi'],['天水圍','天水围','Tin Shui Wai'],
['元州街','元州街','Un Chau Street'],
['㩒「偵測位置」睇你附近嘅車，','点击「定位」看你附近的车，','Tap “Locate me” for buses near you,'],
['或者搜尋目的地，即刻列出由你位置去嗰度嘅唔同交通。','或者搜索目的地，即刻列出从你位置到那里的不同交通。','or search a destination to see transport options from your location.'],
['入路線編號（例：1、6、40、68X）','输入路线编号（例：1、6、40、68X）','Enter a route number (e.g. 1, 6, 40, 68X)'],['港九新界各站名或總站名搜尋。','港九新界各站名或总站名搜索。','or search by station/terminus across HK, Kowloon & NT.'],
['），完全免費。比網站版多咗桌面小工具，同閂咗頁面都響嘅出門／落車提醒。','），完全免费。比网站版多了桌面小工具，和关了页面也响的出门／下车提醒。','), completely free. Adds the home-screen widget and leave-home/get-off reminders that ring even when the page is closed.'],
['網站版會自動更新，唔使自己下載。','网站版会自动更新，不用自己下载。','The website updates itself — nothing to download.'],
['📱 Android 用戶：可以下載 App 版，多咗桌面小工具同閂頁都響嘅提醒，免費。','📱 Android 用户：可以下载 App 版，多了桌面小工具和关页也响的提醒，免费。','📱 Android users: download the app for the home-screen widget and reminders that ring when closed. Free.'],
['Android 版 v','Android 版 v','Android app v'],
['喺','在','at '],['去','去','to '],
['（約 ','（约 ',' (about '],
];
/* v2.33 street dictionary: whole street names only. Address text
   is handled as a unit (青山道438號 -> 438 Castle Peak Road) before
   phrase matching, so a shorter street name inside a longer one
   （山道 Hill Road inside 青山道） can never cut it apart. Unknown
   street+number addresses pass through whole, untranslated. */

const I18N_PHRASES_V244 = [
['⭐ 我嘅常用','⭐ 我的常用','⭐ My usual'],
['常用路線下一班','常用路线下一班','Next departures on favourite routes'],
['未有收藏路線：去「附近」或者「查路線」㩒 ☆ 收藏常用車，之後一開網站就喺度睇到下一班。','未有收藏路线：去「附近」或者「查路线」点击 ☆ 收藏常用车，之后一开网站就在这里看到下一班。','No favourite routes yet: tap ☆ in Nearby or Routes to save your usual buses, then see their next departures here as soon as you open the site.'],
['去收藏常用車','去收藏常用车','Add favourite routes'],
['📣 分享俾朋友','📣 分享给朋友','📣 Share with friends'],
['覺得好用，分享俾朋友一齊查車：一個網站查齊九巴、城巴、港鐵同綠色小巴，免費、唔使登入、冇廣告。','觉得好用，分享给朋友一起查车：一个网站查齐九巴、城巴、港铁和绿色小巴，免费、不用登录、没有广告。','If this helps, share it with friends: one site for KMB, Citybus, MTR and green minibuses — free, no login, no ads.'],
['已複製分享文字，可以貼去 WhatsApp 俾朋友。','已复制分享文字，可以粘贴到 WhatsApp 给朋友。','Share text copied — paste it into WhatsApp for your friends.'],
['🆕 最近更新','🆕 最近更新','🆕 Recent updates'],
['🧭 搵替代搭法','🧭 找替代路线','🧭 Find an alternative journey'],
['⚠️ 嚴重服務／天氣提示','⚠️ 严重服务／天气提示','⚠️ Major service / weather alert'],
['🌧 落雨提示：早啲出門','🌧 落雨提示：早点出门','🌧 Rain prompt: leave earlier'],
['天文台資料顯示現時落雨／有雨警告，路面可能濕滑、車程可能耐啲。帶遮，早少少出門，搭法會優先少步行同港鐵。','天文台资料显示现时落雨／有雨警告，路面可能湿滑、车程可能久些。带伞，早少少出门，路线会优先少步行和港铁。','Observatory data shows rain or a rain warning now; roads may be slippery and journeys slower. Take an umbrella, leave a bit earlier — options favour less walking and the MTR.'],
['🚗 交通提示：可能塞車／延誤，早啲出門','🚗 交通提示：可能塞车／延误，早点出门','🚗 Traffic prompt: possible congestion/delays — leave earlier'],
['則交通／服務延誤消息，車程可能耐過平時。預鬆少少時間，或者㩒下面搵替代搭法。','则交通／服务延误消息，车程可能久过平时。预留少少时间，或者按下面找替代路线。',' traffic/service delay reports now; journeys may take longer than usual. Allow extra time, or tap below for alternative routes.'],
['現時有 ','现时有 ','There are '],
['知道喇','知道了','Got it'],
['資料來源','资料来源','Source'],
['呢個站所有路線','这个站所有路线','All routes at this stop'],
['㩒路線睇全線等車時間','点击路线看全线等车时间','Tap a route for waiting times at every stop'],
['車站頁','车站页','Station page'],
['睇呢個站所有車','看这个站所有车','See all routes at this stop'],
['暫時冇路線資料','暂时没有路线资料','No route data for this stop'],
['屋企／公司快捷搭法','家里／公司快捷路线','Home / work shortcuts'],
];
I18N_PHRASES.push(...I18N_PHRASES_V244);

/* v2.49 關於米等車 */
const I18N_PHRASES_V249 = [
['ℹ️ 關於米等車','ℹ️ 关于米等车','ℹ️ About Mai Dang Che'],
['🧢 米仔陪你等車，唔使俾廣告阻住。','🧢 米仔陪你等车，不用被广告挡住。','🧢 Mai Jai waits with you — no ads in the way.'],
['♥ 由一個普通香港人自己研發，方便大眾嘅交通 APP——一個網站查齊九巴／龍運、城巴、港鐵同綠色小巴，唔使逐個 app 切換。','♥ 由一个普通香港人自己研发，方便大众的交通 APP——一个网站查齐九巴／龙运、城巴、港铁和绿色小巴，不用逐个 app 切换。','♥ Built by an ordinary Hong Konger for everyone — one site for KMB/LWB, Citybus, MTR and green minibuses, no switching between apps.'],
['資料來源：運輸署、香港鐵路有限公司（港鐵）、九龍巴士（一九三三）有限公司（九巴）、龍運巴士有限公司（龍運）、城巴有限公司（城巴）、各綠色專線小巴營辦商同香港天文台嘅公開數據；地址搜尋用政府地址搜尋服務。等候時間只供參考，以營辦商公佈為準。','资料来源：运输署、香港铁路有限公司（港铁）、九龙巴士（一九三三）有限公司（九巴）、龙运巴士有限公司（龙运）、城巴有限公司（城巴）、各绿色专线小巴营办商和香港天文台的公开数据；地址搜索用政府地址搜索服务。等候时间只供参考，以营办商公布为准。','Sources: open data from the Transport Department, MTR Corporation Limited (MTR), The Kowloon Motor Bus Co. (1933) Ltd (KMB), Long Win Bus Company Limited (LWB), Citybus Limited (Citybus), New Lantao Bus Company (1973) Limited (NLB), green minibus operators and the Hong Kong Observatory; Address Lookup Service for addresses. Waiting times are for reference; operators prevail.'],
['完全免費、唔使登入、唔使俾密碼、冇廣告。定位只用嚟查附近路線，唔會儲存或者傳送。','完全免费、不用登录、不用给密码、没有广告。定位只用来查附近路线，不会储存或者传送。','Completely free, no login, no password, no ads. Location is only used to find nearby routes and is never stored or sent anywhere.'],
['想支持小弟，可以去下面獨立嘅「☕ 支持小弟（官方收款碼）」卡，嗰度有官方收款碼。','想支持开发者，可以去下面独立的「☕ 支持开发者（官方收款码）」卡，那里有官方收款码。','To support the developer, see the separate “☕ Support the developer (official codes)” card below for the official payment codes.'],
['💬 去意見收集箱','💬 去意见收集箱','💬 Go to the feedback box'],
['開發者 · 資料來源','开发者 · 资料来源','Developer · data sources'],
];
I18N_PHRASES.push(...I18N_PHRASES_V249);
/* v2.71 首次大掣／常用大字／分享靚圖 */
const I18N_PHRASES_V271 = [
['㩒一個就開始，唔使諗','点一个就开始，不用想','Tap one to start — no thinking needed'],
['📍 我附近有咩車','📍 我附近有什么车','📍 Buses near me'],
['🧭 去邊度？','🧭 去哪里？','🧭 Where to?'],
['分享行程圖','分享行程图','Share journey image'],
['已生成行程圖，可以分享俾朋友。','已生成行程图，可以分享给朋友。','Journey image ready to share.'],
];
I18N_PHRASES.push(...I18N_PHRASES_V271);

/* v2.50 開發者故事文章（米原文，繁體照用） */
const I18N_PHRASES_V250 = [
["☕ 點解會有呢個網站？","☕ 为什么会有这个网站？","☕ Why does this site exist?"],
["呢個網站，一開始唔係為咗做生意，係為咗屋企人，同埋方便自己。","这个网站，一开始不是为了做生意，是为了家人，也是为了方便自己。","This site didn't start as a business. It started for my family, and to make life easier for myself."],
["我成日都要搭車：返工要搭，返屋企要搭，幫屋企人買嘢、接屋企人，都要搭。但每次趕時間嗰陣，都係最嬲嗰陣。","我经常要坐车：上班要坐，回家要坐，帮家人买东西、接家人，都要坐。但每次赶时间的时候，都是最生气的时候。","I'm always taking transport: to work, back home, shopping for my family, picking them up. But the times I'm in a rush are always the most frustrating."],
["打開九巴 App，架車仲未嚟，廣告就先彈出嚟。想轉去睇地鐵，又要開多個 App，又係廣告。想睇小巴、城巴，又要再開多幾個 App。","打开九巴 App，车还没来，广告就先弹出来。想转去看地铁，又要多开一个 App，又是广告。想看小巴、城巴，又要再多开几个 App。","Open the KMB app, and before the bus arrives, an ad pops up first. Switch to check the MTR, and that's another app — and more ads. Green minibuses, Citybus: yet more apps."],
["明明只係想知一樣嘢：架車仲有幾耐嚟？點解要等廣告播完，先俾我睇到？","明明只想知道一件事：车还有多久来？为什么要等广告播完，才让我看到？","I only want to know one thing: how long until my bus comes? Why do I have to sit through an ad before I can see it?"],
["嗰下我諗，與其每次都嬲，不如自己整一個。唔使登入，唔使俾密碼，唔使等廣告。開嚟就查到，九巴、城巴、港鐵、綠色小巴，一次過睇晒。","那一刻我想，与其每次都生气，不如自己做一个。不用登录，不用给密码，不用等广告。打开就能查，九巴、城巴、港铁、绿色小巴，一次看齐。","That's when I thought: instead of getting annoyed every time, why not build my own? No login, no password, no waiting for ads. Open it and check — KMB, Citybus, MTR and green minibuses, all in one place."],
["一開始，真係只係整嚟方便屋企人同自己。但整整下就諗：既然我自己都咁需要，香港咁多人日日都要搭車，點解唔順便開埋俾大家用？","一开始，真的只是做来方便家人和自己。但做着做着就想：既然我自己都这么需要，香港这么多人每天都要坐车，为什么不顺便开放给大家用？","At first it really was just for my family and myself. But as I kept building, I thought: if I need this so much, and so many people in Hong Kong take transport every day, why not open it up for everyone?"],
["所以，就有咗呢個網站。","所以，就有了这个网站。","So this site came to be."],
["呢度冇廣告，冇花臣。我只係想，香港人趕時間嗰陣，開一個網頁，幾秒就知道架車幾時嚟，唔使再俾廣告阻住。","这里没有广告，没有花哨。我只想，香港人赶时间的时候，打开一个网页，几秒就知道车什么时候来，不用再被广告挡住。","There are no ads here, nothing fancy. I just want Hong Kongers in a rush to open one page and know within seconds when their bus or train is coming, without ads getting in the way."],
["呢個係個人項目，唔係公司。因為自己身體狀況停咗職半年以上，所以有時間去創作。大家支持全憑心意，唔支持都用到全部功能，唔會有任何分別。","这是个人项目，不是公司。因为自己身体状况停工半年以上，所以有时间去创作。大家支持全凭心意，不支持也能用全部功能，不会有任何分别。","This is a personal project, not a company. I've been off work for over half a year because of my health, which gave me the time to create this. Support is entirely voluntary — without it, you still get every feature, with no difference at all."],
["如果你用呢個網站，準時上到車，準時返到屋企，我覺得咁就已經好足夠。","如果你用这个网站，准时上到车，准时回到家，我觉得这样就已经足够了。","If this site helps you catch your bus on time and get home on time, that's more than enough for me."],
];
I18N_PHRASES.push(...I18N_PHRASES_V250);

/* v2.54 friend feedback: landmark keywords, circular fares, walking */
const I18N_PHRASES_V254 = [
['🧭 步行導航 ›','🧭 步行导航 ›','🧭 Walking directions ›'],
['地標／商場','地标／商场','Landmark / mall'],
['乘車路線按車站位置直線連接（近似）；🚶 虛線係步行段（直線近似），㩒搭法入面「🧭 步行導航」睇 Google 地圖實際步行路線。地圖：地政總署。㩒上面時間或者卡片可以轉搭法，地圖會跟住轉。','乘车路线按车站位置直线连接（近似）；🚶 虚线是步行段（直线近似），点击路线里面的「🧭 步行导航」看 Google 地图实际步行路线。地图：地政总署。点击上面时间或者卡片可以换路线，地图会跟着换。','Ride legs join stop positions with straight lines (approximate); the 🚶 dotted line is the walking leg (straight-line approximation) — tap “🧭 Walking directions” in the option for the actual walking route in Google Maps. Map: Lands Department. Tap a time or card above to switch options; the map follows.'],
['🚶 步行段','🚶 步行段','🚶 Walking leg'],
['虛線係直線近似；實際步行路線㩒搭法入面「🧭 步行導航」。','虚线是直线近似；实际步行路线点击路线里面的「🧭 步行导航」。','The dotted line is a straight-line approximation; tap “🧭 Walking directions” in the option for the actual walking route.'],
];
I18N_PHRASES.push(...I18N_PHRASES_V254);
/* v2.84 friend feedback five points */
const I18N_PHRASES_V284 = [
['落車前經過：','落车前经过：','Stops before yours: '],
['（落車）','（落车）',' (get off here)'],
['🗺 本頁地圖睇步行段','🗺 本页地图看步行段','🗺 Walking leg on this page'],
['收起步行地圖 ▴','收起步行地图 ▴','Hide walking map ▴'],
['🧭 Google 步行導航 ›','🧭 Google 步行导航 ›','🧭 Google walking directions ›'],
['虛線係直線近似，實際街道點行睇 Google 步行導航。地圖：地政總署。','虚线是直线近似，实际街道怎么走看 Google 步行导航。地图：地政总署。','Dotted line is a straight-line approximation; for actual streets use Google walking directions. Map: Lands Department.'],
];
I18N_PHRASES.push(...I18N_PHRASES_V284);

const I18N_PHRASES_V287 = [
['🎄 聖誕快樂，夜歸平安','🎄 圣诞快乐，夜归平安','🎄 Merry Christmas, get home safe'],
['聖誕快樂','圣诞快乐','Merry Christmas'],
];
I18N_PHRASES.push(...I18N_PHRASES_V287);

/* v3.13 New Year atmosphere + optional theme */
const I18N_PHRASES_V313 = [
['🎆 除夕快樂，夜歸平安','🎆 除夕快乐，夜归平安','🎆 Happy New Year’s Eve, get home safe'],
['🎆 新年快樂，夜歸平安','🎆 新年快乐，夜归平安','🎆 Happy New Year, get home safe'],
['🎆 除夕安排','🎆 除夕安排','🎆 New Year’s Eve arrangements'],
['🎆 新年安排','🎆 新年安排','🎆 New Year arrangements'],
['新年快樂','新年快乐','Happy New Year'],
];
I18N_PHRASES.push(...I18N_PHRASES_V313);

/* v3.15 location snapshot share + monthly fare estimate */
const I18N_PHRASES_V315 = [
['📍 分享我而家位置俾家人','📍 分享我现在位置给家人','📍 Share my location with family'],
['🧾 搭咗呢程，記低車費','🧾 乘了这程，记下车费','🧾 I rode this — log the fare'],
['偵測緊你而家位置…（只會分享㩒嗰刻嘅位置，唔會自動更新，位置唔會儲存）','侦测你现在位置中…（只会分享点击那刻的位置，不会自动更新，位置不会储存）','Finding your current location… (only this moment’s position is shared — no auto-updates, never stored)'],
['偵測唔到位置，冇分享任何位置出去。','侦测不到位置，没有分享任何位置出去。','Could not get your location — nothing was shared.'],
['已取消分享，位置冇傳送出去。','已取消分享，位置没有传送出去。','Share cancelled — your location was not sent.'],
['已複製位置分享文字，可以貼去 WhatsApp 俾家人。','已复制位置分享文字，可以粘贴到 WhatsApp 给家人。','Location message copied — paste it into WhatsApp for your family.'],
['已記低呢程（車費估計 $','已记下这程（车费估计 $','Trip logged (fare estimate $'],
['），喺「收藏」頁「車費月結估算」睇到。','），在「收藏」页「车费月结估算」看到。',' — see it under Favourites → Monthly fare estimate.'],
['已記低呢程；呢程車費資料暫缺，月結會標明未計入。喺「收藏」頁「車費月結估算」睇到。','已记下这程；这程车费资料暂缺，月结会标明未计入。在「收藏」页「车费月结估算」看到。','Trip logged; fare data is unavailable for it, so the monthly total will label it as excluded. See Favourites → Monthly fare estimate.'],
['啱啱已記低呢程，唔使重複㩒。','刚刚已记下这程，不用重复点。','Just logged this trip — no need to tap again.'],
['🧾 車費月結估算','🧾 车费月结估算','🧾 Monthly fare estimate'],
['搭完車喺搭法詳情㩒「搭咗呢程，記低車費」，或者喺下面手動加一程；呢度會按月計估計總車費。記錄只存喺呢部裝置，冇上載，唔會俾任何人睇到。','乘完车在路线详情点「乘了这程，记下车费」，或在下面手动加一程；这里会按月计估计总车费。记录只存在这部装置，没有上载，不会给任何人看到。','After riding, tap “I rode this — log the fare” in the journey details, or add a trip manually below. Monthly estimated totals appear here. Records stay on this device only — never uploaded, never shown to anyone.'],
['◀ 上個月','◀ 上个月','◀ Previous month'],
['下個月 ▶','下个月 ▶','Next month ▶'],
['（本月）','（本月）',' (this month)'],
['本月估計總車費：$','本月估计总车费：$','Estimated fares this month: $'],
['程數：','程数：','Trips: '],
[' 程',' 程',''],
['另有 ','另有 ','Plus '],
[' 程車費資料暫缺，未計入總數。',' 程车费资料暂缺，未计入总数。',' trip(s) with fare data unavailable, excluded from the total.'],
['按交通工具（估計）','按交通工具（估计）','By mode (estimate)'],
['⚠️ 車費係估算：巴士轉巴士轉乘優惠（BBI）冇公開電子資料，未能計入，實際俾嘅錢可能少啲；長者／小童等優惠以你揀嘅車費類型計。記錄只存喺呢部裝置，冇上載。','⚠️ 车费是估算：巴士转巴士转乘优惠（BBI）没有公开电子资料，未能计入，实际付的钱可能少些；长者／小童等优惠按你选的车费类型计。记录只存在这部装置，没有上载。','⚠️ Fares are estimates: bus-to-bus interchange (BBI) discounts have no public dataset and are not counted, so you may actually pay less. Concession fares follow your chosen fare type. Records stay on this device only — nothing is uploaded.'],
['呢個月未有記錄。搭完車喺搭法詳情㩒「搭咗呢程，記低車費」就會記低。','这个月未有记录。乘完车在路线详情点「乘了这程，记下车费」就会记下。','No trips logged this month yet. After riding, tap “I rode this — log the fare” in the journey details.'],
['手動加一程','手动加一程','Add a trip manually'],
['日期','日期','Date'],
['交通工具','交通工具','Mode'],
['路線（可留空）','路线（可留空）','Route (optional)'],
['例：68X','例：68X','e.g. 68X'],
['車費 $（估計）','车费 $（估计）','Fare $ (estimate)'],
['加呢程','加这程','Add trip'],
['請揀日期。','请选日期。','Please pick a date.'],
['請入車費（$0 或以上）。','请输入车费（$0 或以上）。','Please enter a fare ($0 or more).'],
['已加一程，月結更新咗。','已加一程，月结更新了。','Trip added — monthly total updated.'],
['📤 分享／匯出本月小結','📤 分享／导出本月小结','📤 Share / export this month'],
['已複製本月小結，可以貼去任何地方。','已复制本月小结，可以粘贴到任何地方。','Monthly summary copied — paste it anywhere.'],
['清除全部記錄','清除全部记录','Clear all records'],
['真係清除全部車費記錄？清除咗唔可以復原。','真的清除全部车费记录？清除后不可以复原。','Really clear all fare records? This cannot be undone.'],
['確認清除','确认清除','Yes, clear all'],
['取消','取消','Cancel'],
['已清除全部車費記錄。','已清除全部车费记录。','All fare records cleared.'],
['刪除','删除','Delete'],
['確認刪除？','确认删除？','Delete this trip?'],
['已刪除嗰程記錄。','已删除那程记录。','Trip record deleted.'],
['（手動）','（手动）',' (manual)'],
['步行','步行','Walk'],
];
I18N_PHRASES.push(...I18N_PHRASES_V315);
/* v3.16 offline mode + favourite groups */
const I18N_PHRASES_V316 = [
['🗂 收藏分組','🗂 收藏分组','🗂 Favourite groups'],
['將收藏路線同目的地分組：返工、放假、屋企人，或者自己加組。㩒上面嘅組可以篩選；每項下面可以揀組同用 ↑↓ 調次序。分組只存喺呢部裝置，唔會上載。','将收藏路线和目的地分组：返工、放假、屋企人，或者自己加组。点上面的组可以筛选；每项下面可以选组和用 ↑↓ 调次序。分组只存在这部装置，不会上载。','Group favourite routes and destinations: Work, Days off, Family, or your own groups. Tap a group above to filter; under each item pick its group and reorder with ↑↓. Groups stay on this device only — never uploaded.'],
['全部','全部','All'],
['返工','返工','Work'],
['放假','放假','Days off'],
['屋企人','屋企人','Family'],
['未分組','未分组','Ungrouped'],
['➕ 加自訂組','➕ 加自订组','➕ Add custom group'],
['新組名（例：去醫院、星期六）','新组名（例：去医院、星期六）','New group name (e.g. Hospital, Saturdays)'],
['加組','加组','Add group'],
['請入組名。','请入组名。','Please enter a group name.'],
['已經有同名嘅組。','已经有同名的组。','A group with that name already exists.'],
['自訂組最多 12 個，刪走一個先再加啦。','自订组最多 12 个，删走一个先再加啦。','Up to 12 custom groups — delete one before adding another.'],
['已加組「','已加组「','Group added: “'],
['已改組名做「','已改组名做「','Group renamed to “'],
['改名','改名','Rename'],
['刪除呢組','删除这组','Delete group'],
['真係刪除「','真系删除「','Really delete “'],
['」？入面嘅收藏會變返未分組，唔會唔見。','」？里面的收藏会变返未分组，不会不见。','”? Its favourites become Ungrouped — nothing is deleted.'],
['確認刪除組','确认删除组','Yes, delete group'],
['已刪除組，入面嘅收藏變返未分組。','已删除组，里面的收藏变返未分组。','Group deleted; its favourites are now Ungrouped.'],
['分組：','分组：','Group: '],
['上移','上移','Move up'],
['下移','下移','Move down'],
['呢組未有收藏。喺每項下面嘅「分組」揀返呢組就得。','这组未有收藏。在每项下面的「分组」选返这组就得。','Nothing in this group yet. Pick this group under any item below.'],
['條路線','条路线',' route(s)'],
['個目的地','个目的地',' destination(s)'],
['📴 而家離線（冇網絡）：路線／車站／行程搜尋照用裝置入面嘅資料（資料日期 ','📴 现在离线（没有网络）：路线／车站／行程搜索照用装置里面的资料（资料日期 ','📴 Offline (no network): route, stop and journey search still work from data on this device (data date '],
['），網站資料快取於 ','），网站资料快取于 ','), website data cached at '],
['），App 內置資料','），App 内置资料','), built into the app'],
['；即時班次、天氣同路面交通暫時攞唔到，顯示嘅時間係估計，唔好當即時資料。','；实时班次、天气和路面交通暂时取不到，显示的时间是估计，不要当实时资料。','; live times, weather and traffic are unavailable — times shown are estimates, not live.'],
['上次成功攞到即時資料：','上次成功取到实时资料：','Last live data fetched: '],
['📴 離線 · 暫無即時班次','📴 离线 · 暂无实时班次','📴 Offline · no live times'],
['⚠️ 暫無即時班次（攞唔到即時資料）','⚠️ 暂无实时班次（取不到实时资料）','⚠️ No live times (live data unavailable)'],
[' · 上次即時資料 ',' · 上次实时资料 ',' · last live data '],
['，唔好當而家班次','，不要当现在班次',' — not current departures'],
['暫時冇即時班次','暂时没有实时班次','No live times right now'],
];
I18N_PHRASES.push(...I18N_PHRASES_V316);
/* v3.17 first service + sparse service + accessible mode */
const I18N_PHRASES_V317 = [
['♿ 無障礙模式','♿ 无障碍模式','♿ Accessible mode'],
['無障礙模式（輪椅／嬰兒車）','无障碍模式（轮椅／婴儿车）','Accessible mode (wheelchair / stroller)'],
['開咗之後，搭法會優先排無障礙出入口嘅港鐵站同低地台巴士；綠色小巴冇可靠無障礙資料、未確認無障礙通道嘅港鐵站會排後啲，但唔會收埋，卡面會標明。冇標或者資料不詳唔等於上唔到，實際車輛、輪椅位同路面情況以現場為準。選擇會記喺呢部機。','开了之后，路线会优先排无障碍出入口的港铁站和低地台巴士；绿色小巴没有可靠无障碍资料、未确认无障碍通道的港铁站会排后些，但不会收起，卡面会标明。没有标或资料不详不等于上不到，实际车辆、轮椅位和路面情况以现场为准。选择会记在这部机。','When on, journeys prefer MTR stations with step-free entrances and low-floor buses. Green minibuses (no reliable accessibility data) and MTR stations not confirmed step-free rank lower but are never hidden, and cards label them. No label or “unknown” does not mean boarding is impossible — the actual vehicle, wheelchair space and street conditions on the day prevail. Your choice is remembered on this device.'],
['♿ 無障礙模式開咗：優先無障礙出入口／低地台巴士，小巴同未確認無障礙嘅站排後啲（唔會收埋）；資料不詳唔等於上唔到。','♿ 无障碍模式开了：优先无障碍出入口／低地台巴士，小巴和未确认无障碍的站排后些（不会收起）；资料不详不等于上不到。','♿ Accessible mode on: step-free entrances and low-floor buses first; minibuses and stations not confirmed step-free rank lower (never hidden). Unknown does not mean impossible.'],
['♿ 無障礙資料不詳','♿ 无障碍资料不详','♿ Accessibility unknown'],
['♿ 無障礙不詳','♿ 无障碍不详','♿ Access unknown'],
['♿ 有港鐵站未確認無障礙通道，無障礙模式排後咗','♿ 有港铁站未确认无障碍通道，无障碍模式排后了','♿ An MTR station is not confirmed step-free — ranked lower in Accessible mode'],
['♿ 有站未確認無障礙','♿ 有站未确认无障碍','♿ Station not confirmed step-free'],
['♿ 綠色小巴無障礙資料不詳，無障礙模式排後咗（唔代表上唔到）','♿ 绿色小巴无障碍资料不详，无障碍模式排后了（不代表上不到）','♿ Green minibus accessibility unknown — ranked lower in Accessible mode (not impossible)'],
['♿ 小巴無障礙不詳','♿ 小巴无障碍不详','♿ Minibus access unknown'],
['♿ 無障礙出入口／低地台巴士','♿ 无障碍出入口／低地台巴士','♿ Step-free entrances / low-floor bus'],
['♿ 巴士低地台／港鐵無障礙出入口；車站路面無障礙資料不詳','♿ 巴士低地台／港铁无障碍出入口；车站路面无障碍资料不详','♿ Low-floor bus / step-free MTR entrances; street-level access unknown'],
['♿ 無障礙／低地台','♿ 无障碍／低地台','♿ Step-free / low-floor'],
];
I18N_PHRASES.push(...I18N_PHRASES_V317);
/* v3.18 home/work big buttons + smart suggestions + festival card */
const I18N_PHRASES_V318 = [
['一㩒返屋企／返工','一键回家／上班','One-tap home / work'],
['返屋企','回家','Home'],
['返工','上班','Work'],
['💡 你可能想去','💡 你可能想去','💡 You may want to go to'],
['🔒 只喺你部機計算，唔會上傳','🔒 只在你部机计算，不会上传','🔒 Calculated on your device only — never uploaded'],
['💡 智能建議','💡 智能建议','💡 Smart suggestions'],
['首頁顯示「你可能想去」智能建議','首页显示「你可能想去」智能建议','Show “You may want to go to” smart suggestions on Home'],
['按你最近搜尋過嘅目的地、收藏目的地用得幾多，同埋通常邊個鐘數去邊度，喺首頁建議最多三個目的地，一㩒就由你而家位置查點去。🔒 只喺你部機計算，唔會上傳；唔會儲存你嘅位置。唔想用可以喺度關咗佢。','按你最近搜寻过的目的地、收藏目的地用得多少，和通常哪个钟数去哪里，在首页建议最多三个目的地，一点就由你现在位置查怎么去。🔒 只在你部机计算，不会上传；不会储存你的位置。不想用可以在这里关掉。','Suggests up to three destinations on Home from your recent searches, how often you use saved destinations, and the time of day you usually go — one tap plans the journey from where you are now. 🔒 Calculated on your device only, never uploaded; your location is not stored. Turn it off here any time.'],
['清除搜尋歷史','清除搜寻历史','Clear search history'],
['已清除搜尋歷史，智能建議會重新學習。','已清除搜寻历史，智能建议会重新学习。','Search history cleared — suggestions will learn again.'],
['已清除搜尋歷史。','已清除搜寻历史。','Search history cleared.'],
['🎉 分享節日倒數卡','🎉 分享节日倒数卡','🎉 Share festival countdown card'],
['🎉 分享節日卡','🎉 分享节日卡','🎉 Share festival card'],
['已生成節日分享卡，可以分享俾朋友。','已生成节日分享卡，可以分享给朋友。','Festival card created — share it with friends.'],
];
I18N_PHRASES.push(...I18N_PHRASES_V318);
/* v3.19 backup / help / tour card titles (bodies render
   per-language with data-no-i18n) */
const I18N_PHRASES_V319 = [
['💾 收藏備份／還原','💾 收藏备份／还原','💾 Backup & restore favourites'],
['🆘 一鍵截圖求助','🆘 一键截图求助','🆘 One-tap help card'],
['🎓 新用戶導覽','🎓 新用户导览','🎓 New-user tour'],
];
I18N_PHRASES.push(...I18N_PHRASES_V319);
/* v3.20 night safety / gateway card titles */
const I18N_PHRASES_V320 = [
['🌙 深夜安全搭法','🌙 深夜安全路线','🌙 Night-safety journeys'],
['✈️ 機場／口岸','✈️ 机场／口岸','✈️ Airport / border'],
['✈️ 機場／口岸專頁','✈️ 机场／口岸专页','✈️ Airport & border crossings'],
['🌙 深夜安全','🌙 深夜安全','🌙 Night safety'],
['⚡ 最快','⚡ 最快','⚡ Fastest'],
];
I18N_PHRASES.push(...I18N_PHRASES_V320);
/* v3.21 favourites collapsible sections */
const I18N_PHRASES_V321 = [
['⭐ 收藏路線','⭐ 收藏路线','⭐ Favourite routes'],
['個行程','个行程',' journey(s)'],
['組收藏','组收藏',' group(s)'],
['項收藏','项收藏',' item(s)'],
['本月約','本月约','This month about '],
];
I18N_PHRASES.push(...I18N_PHRASES_V321);
/* v3.23 map open mode */
const I18N_PHRASES_V323 = [
['🗺 地圖開啟方式','🗺 地图打开方式','🗺 How maps open'],
['App 內地圖','App 内地图','In-app map'],
['直接用 Google 地圖','直接用 Google 地图','Open Google Maps directly'],
['🧭 用 Google 地圖開 ›','🧭 用 Google 地图打开 ›','🧭 Open in Google Maps ›'],
['🧭 用 Google 地圖開步行段','🧭 用 Google 地图打开步行段','🧭 Walking leg in Google Maps'],
['用 Google 地圖開','用 Google 地图打开','Open in Google Maps'],
['Google 地圖 ›','Google 地图 ›','Google Maps ›'],
['揀「直接用 Google 地圖」之後，㩒任何地圖（步行地圖、路線地圖、附近地圖、搭法地圖）都會直接開 Google 地圖；揀「App 內地圖」就照舊喺本頁睇，每張地圖都有「用 Google 地圖開」掣。Google 地圖路線由 Google 決定，可能同米等車搭法唔同。選擇會記喺呢部機。',
 '选「直接用 Google 地图」之后，点击任何地图（步行地图、路线地图、附近地图、路线地图）都会直接打开 Google 地图；选「App 内地图」就照旧在本页看，每张地图都有「用 Google 地图打开」按钮。Google 地图路线由 Google 决定，可能和米等车路线不同。选择会记在这部机。',
 'With “Open Google Maps directly”, tapping any map (walking map, route map, nearby map, journey map) opens Google Maps; with “In-app map” maps stay on this page as before, and every map has an “Open in Google Maps” button. Google Maps chooses its own route, which may differ from the Mai Dang Che journey. Your choice is remembered on this device.'],
];
I18N_PHRASES.push(...I18N_PHRASES_V323);
/* v3.24 Amap basemap status */
const I18N_PHRASES_V324 = [
['地圖：高德地圖。','地图：高德地图。','Map: Amap.'],
['App 內地圖底圖：高德地圖。','App 内地图底图：高德地图。','In-app basemap: Amap.'],
['App 內地圖底圖：地政總署（高德地圖要申請開發者 key，先至可以轉）。','App 内地图底图：地政总署（高德地图要申请开发者 key，才可以转）。','In-app basemap: Lands Department (Amap needs a developer key before it can switch).'],
];
I18N_PHRASES.push(...I18N_PHRASES_V324);
/* v3.25 OpenStreetMap basemap (Amap needs mainland phone Mai lacks) */
const I18N_PHRASES_V325 = [
['地圖底圖','地图底图','Map basemap'],
['OpenStreetMap（預設）','OpenStreetMap（预设）','OpenStreetMap (default)'],
['地政總署','地政总署','Lands Department'],
['地圖：OpenStreetMap。','地图：OpenStreetMap。','Map: OpenStreetMap.'],
['App 內地圖底圖：OpenStreetMap。','App 内地图底图：OpenStreetMap。','In-app basemap: OpenStreetMap.'],
['App 內地圖底圖：地政總署。','App 内地图底图：地政总署。','In-app basemap: Lands Department.'],
['底圖可以揀 OpenStreetMap（預設，街道標籤齊）或者地政總署（官方地圖）。OpenStreetMap 圖磚載入唔到嗰陣會自動退回地政總署。選擇會記喺呢部機，重新開地圖生效。',
 '底图可以选 OpenStreetMap（预设，街道标签齐）或者地政总署（官方地图）。OpenStreetMap 图砖载入不到时会自动退回地政总署。选择会记在这部机，重新开地图生效。',
 'Choose the basemap: OpenStreetMap (default, full street labels) or Lands Department (official map). If OpenStreetMap tiles fail to load, maps fall back to Lands Department automatically. Your choice is remembered on this device and applies when maps reopen.'],
];
I18N_PHRASES.push(...I18N_PHRASES_V325);
/* v3.27 Stanley Christmas market closures (whole strings first) */
const I18N_PHRASES_V327 = [
['🎄 赤柱市集封路','🎄 赤柱市集封路','🎄 Stanley market road closures'],
['🎄 赤柱聖誕市集封路（12月26–27日）：赤柱新街（赤柱村道至赤柱市場道一段）每日11:00–21:00間歇性封閉（當區居民、警方、緊急車輛及持許可證車輛除外）；赤柱大街及赤柱市場道每日11:00–23:00實施行人專用區。城巴6、6X、63、65、260號線，同港島專線小巴40、40X、52號線會視乎乘客需求加強服務。赤柱一帶交通預計繁忙，泊車位有限，盡量搭公共交通工具，預鬆時間。（來源：運輸署12月17日公布）',
 '🎄 赤柱圣诞市集封路（12月26–27日）：赤柱新街（赤柱村道至赤柱市场道一段）每日11:00–21:00间歇性封闭（当区居民、警方、紧急车辆及持许可证车辆除外）；赤柱大街及赤柱市场道每日11:00–23:00实施行人专用区。城巴6、6X、63、65、260号线，和港岛专线小巴40、40X、52号线会视乎乘客需求加强服务。赤柱一带交通预计繁忙，停车位有限，尽量乘搭公共交通工具，预留多点时间。（来源：运输署12月17日公布）',
 '🎄 Stanley Christmas market road closures (26–27 Dec): Stanley New Street (between Stanley Village Road and Stanley Market Road) closes intermittently daily 11:00–21:00 (except local residents, police, emergency and permit vehicles); Stanley Main Street and Stanley Market Road are pedestrianised daily 11:00–23:00. Citybus routes 6, 6X, 63, 65 and 260, and Hong Kong Island green minibus routes 40, 40X and 52, will be strengthened as demand requires. Traffic around Stanley is expected to be busy and parking is limited — use public transport and allow extra time. (Source: Transport Department, 17 Dec)'],
];
I18N_PHRASES.push(...I18N_PHRASES_V327);

/* v3.29 nearby weather */
const I18N_PHRASES_V329 = [
['📍 你附近天氣','📍 你附近天气','📍 Weather near you'],
['最近天文台站','最近天文台站','Nearest Observatory station'],
['約','约','about '],
['公里','公里',' km'],
['過去一小時雨量','过去一小时雨量','Rain in the past hour'],
['毫米','毫米',' mm'],
['㩒「偵測位置」就會自動顯示你附近天氣（最近天文台站）。位置只喺呢部機用嚟揀最近站，唔會傳送、唔會儲存。',
 '点「定位」就会自动显示你附近天气（最近天文台站）。位置只在这部机用来选最近站，不会传送、不会储存。',
 'Tap Locate me and weather near you (nearest Observatory station) shows automatically. Your location is only used on this device to pick the nearest station — never sent, never stored.'],
['全港','全港','Hong Kong '],
['濕度','湿度','Humidity '],
['紫外線','紫外线','UV '],
];
I18N_PHRASES.push(...I18N_PHRASES_V329);
/* v3.31 nearby soonest-first + GMB ETA vanished */
const I18N_PHRASES_V331 = [
['⚡ 最快開出','⚡ 最快开出','⚡ Soonest first'],
['最近車站','最近车站','Nearest stops'],
['✅ 夠時間','✅ 够时间','✅ Plenty of time'],
['🏃 要快步','🏃 要快步','🏃 Hurry'],
['❌ 趕唔切呢班','❌ 赶不上这班','❌ Can’t catch this one'],
['趕唔切','赶不上','can’t catch'],
['步行約 ','步行约 ','Walk about '],
['分鐘（估計）','分钟（估计）',' min walk (estimate)'],
['等車 ','等车 ','Wait '],
['下一班約 ','下一班约 ','Next about '],
['剛剛消失，可能已開出','刚刚消失，可能已开出','Just disappeared — may have left'],
['最後見到 ','最后见到 ','last seen '],
['下一班估計約 ','下一班估计约 ','Next bus estimated in about '],
['分鐘（按班次估算）','分钟（按班次估算）',' min (timetable estimate)'],
['下一班暫時冇資料','下一班暂时没有资料','No next-bus data right now'],
['資料更新 ','资料更新 ','Updated '],
['班次可能不穩，以現場為準','班次可能不稳，以现场为准','Times may be unstable — check on site'],
['⚡ 最快開出一覽：附近巴士同綠色小巴按等車時間最短排，步行時間係估計，趕唔切嗰班顯示下一班。',
 '⚡ 最快开出一览：附近巴士和绿色小巴按等车时间最短排，步行时间是估计，赶不上那班显示下一班。',
 '⚡ Soonest first: nearby buses and green minibuses sorted by shortest wait. Walking time is an estimate; a bus you can’t catch is replaced by the next one.'],
['暫時冇即時班次','暂时没有即时班次','No live times right now'],
];
I18N_PHRASES.push(...I18N_PHRASES_V331);
const I18N_PHRASES_V332 = [
['嶼巴','屿巴','NLB'],
['嶼巴車費表','屿巴车费表','NLB fare table'],
['九巴 · 城巴 · 港鐵 · 綠色小巴 · 嶼巴','九巴 · 城巴 · 港铁 · 绿色小巴 · 屿巴','KMB · Citybus · MTR · Green minibuses · NLB'],
['按班次表','按班次表','Scheduled'],
];
I18N_PHRASES.push(...I18N_PHRASES_V332);
const I18N_PHRASES_V331B = [
['♿ 無障礙出口：','♿ 无障碍出口：','♿ Step-free exits: '],
['同層出入口','同层出入口','same-level entrance'],
['斜道','斜道','ramp'],
['升降機（非港鐵管理）','升降机（非港铁管理）','lift (not MTR-managed)'],
['升降機','升降机','lift'],
['（港鐵無障礙設施資料，唔係升降機即時狀態）','（港铁无障碍设施资料，不是升降机实时状态）',' (MTR barrier-free facilities data, not live lift status)'],
['🚇 車廂門對應出口未有公開資料，米等車唔估車卡編號；想按出口知邊卡邊道門上車，可用 MTR Mobile「快捷出站」查。',
 '🚇 车厢门对应出口未有公开资料，米等车不估车卡编号；想按出口知哪卡哪道门上车，可用 MTR Mobile「快捷出站」查。',
 '🚇 Car-door to exit mapping is not published, so Mai Dang Che does not guess car numbers. For which car and door to board for your exit, check “Quick Exit” in MTR Mobile.'],
['建議用 ','建议用 ','use '],
['距目的地約 ','距目的地约 ','about '],
];
I18N_PHRASES.push(...I18N_PHRASES_V331B);
Object.keys(HKO_STATION_COORDS).forEach(k => {
  const c = HKO_STATION_COORDS[k];
  I18N_PHRASES.push([k, c[2], c[3]]);
});
Object.keys(HKO_DISTRICT_COORDS).forEach(k => {
  const c = HKO_DISTRICT_COORDS[k];
  if (!HKO_STATION_COORDS[k]) I18N_PHRASES.push([k, c[2], c[3]]);
});


/* v2.89 friend feedback: walking map popup + labels on every leg */
const I18N_PHRASES_V289 = [
['🔍 放大','🔍 放大','🔍 Enlarge'],
['✕ 關閉','✕ 关闭','✕ Close'],
['上車站：','上车站：','Boarding stop: '],
['落車站：','下车站：','Alighting stop: '],
['轉車站：','转车站：','Transfer stop: '],
['終點：','终点：','Destination: '],
['步行地圖','步行地图','Walking map'],
];
I18N_PHRASES.push(...I18N_PHRASES_V289);

/* v2.90 favourite destinations */
const I18N_PHRASES_V290 = [
['📍 我嘅目的地','📍 我的目的地','📍 My destinations'],
['㩒一下就自動偵測你而家位置，即刻查點去。目的地只存喺你部裝置，定位唔會儲存。','点一下就自动侦测你现在位置，即刻查怎么去。目的地只存在你部装置，定位不会储存。','One tap detects where you are now and plans the journey there. Destinations stay on your device; your location is never stored.'],
['未有收藏目的地。加屋企、公司、阿媽屋企等等，之後一㩒就查到點去。','未有收藏目的地。加家里、公司、妈妈家等等，之后一点就查到怎么去。','No saved destinations yet. Add home, work, mum\'s place and so on — then one tap plans the journey.'],
['➕ 加目的地','➕ 加目的地','➕ Add destination'],
['目的地名（例：屋企、阿媽屋企）','目的地名（例：家里、妈妈家）','Destination name (e.g. Home, Mum\'s place)'],
['入目的地地點／大廈／屋邨／站名','入目的地地点／大厦／屋邨／站名','Enter place / building / estate / station'],
['揀圖示','选图示','Choose an icon'],
['儲存目的地','储存目的地','Save destination'],
['取消','取消','Cancel'],
['改','改','Edit'],
['刪除','删除','Delete'],
['編輯目的地','编辑目的地','Edit destination'],
['請先入目的地名，同埋喺建議入面揀一個地點。','请先入目的地名，同埋在建议里面选一个地点。','Please enter a name and pick a place from the suggestions.'],
['最多收藏 12 個目的地，刪走一個先再加啦。','最多收藏 12 个目的地，删走一个先再加啦。','You can save up to 12 destinations — delete one before adding another.'],
['已儲存目的地，首頁同收藏頁一㩒就查到點去。','已储存目的地，首页和收藏页一点就查到怎么去。','Destination saved — one tap on Home or Favourites plans the journey.'],
['已刪除目的地。','已删除目的地。','Destination deleted.'],
['偵測緊你嘅位置，去「','侦测紧你的位置，去「','Locating you, heading to “'],
['」…','」…','”…'],
['偵測唔到位置，用返你之前揀嘅位置做起點去「','侦测不到位置，用回你之前选的位置做起点去「','Could not locate you, so your previously chosen position is the origin for “'],
['」。想用而家位置，可以再㩒多次目的地。','」。想用现在位置，可以再点多次目的地。','”. Tap the destination again to retry locating.'],
['目的地已填好「','目的地已填好「','Destination filled in: “'],
['」，入埋起點再㩒「搜尋搭法」就得。','」，入埋起点再点「搜索路线」就得。','”. Enter an origin and tap Search journeys.'],
['㩒去查點去','点去查怎么去','Tap to plan the journey'],
['去收藏目的地','去收藏目的地','Save a destination'],
['一㩒查點去嘅目的地','一点查怎么去的目的地','One-tap destinations'],
['屋企','家里','Home'],
['公司','公司','Work'],
];
I18N_PHRASES.push(...I18N_PHRASES_V290);

/* v2.91 route keypad + auto nearby on 查路線 tab */
const I18N_PHRASES_V291 = [
['🔢 路線編號','🔢 路线编号','🔢 Route number'],
['🔤 站名搜尋','🔤 站名搜索','🔤 Stop name'],
['入站名／總站名，例：黃大仙、尖沙咀碼頭','入站名／总站名，例：黄大仙、尖沙咀码头','Enter stop / terminus, e.g. Wong Tai Sin, Tsim Sha Tsui Ferry Pier'],
['撳下面大鍵盤入路線編號，例：6、40、68X','点下面大键盘入路线编号，例：6、40、68X','Tap the big keypad below to enter a route number, e.g. 6, 40, 68X'],
['字母掣只顯示真係配到路線嘅字母。','字母按钮只显示真系配到路线的字母。','Letter buttons only show letters that really form a route.'],
['清除','清除','Clear'],
['刪除一個字','删除一个字','Delete one character'],
['收起鍵盤','收起键盘','Hide keypad'],
['入路線編號','入路线编号','Enter route number'],
['顯示鍵盤','显示键盘','Show keypad'],
['⌨️ 開鍵盤入編號','⌨️ 开键盘入编号','⌨️ Open keypad to enter route number'],
['搵唔到呢個編號嘅路線，㩒 ✕ 清除再試。','找不到这个编号的路线，点 ✕ 清除再试。','No route with this number — tap ✕ to clear and try again.'],
['📍 你附近嘅車（','📍 你附近的车（','📍 Buses near you ('],
[' 米內）',' 米内）',' m)'],
['偵測緊你嘅位置…','侦测紧你的位置…','Locating you…'],
['🔄 重新偵測','🔄 重新侦测','🔄 Locate again'],
['📍 偵測位置睇附近嘅車','📍 定位看附近的车','📍 Locate me to see nearby buses'],
['偵測唔到位置，附近嘅車暫時顯示唔到。你照樣可以用上面搜尋路線，或者㩒下面再試。','侦测不到位置，附近的车暂时显示不到。你照样可以用上面搜索路线，或者点下面再试。','Could not locate you, so nearby buses cannot be shown for now. You can still search routes above, or tap below to try again.'],
['呢度附近暫時搵唔到車站，照樣可以用上面搜尋路線。','这里附近暂时找不到车站，照样可以用上面搜索路线。','No stops found near here for now — you can still search routes above.'],
['展開全部附近路線','展开全部附近路线','Show all nearby routes'],
['收起附近路線','收起附近路线','Show fewer nearby routes'],
['位置只用嚟顯示附近嘅車，唔會儲存。','位置只用来显示附近的车，不会储存。','Location is only used to show nearby buses and is never stored.'],
];
I18N_PHRASES.push(...I18N_PHRASES_V291);

/* v2.96 route-detail map on top (all modes) */
const I18N_PHRASES_V296 = [
['🗺 路線地圖','🗺 路线地图','🗺 Route map'],
['㩒地圖上面嘅站，會跳去下面嗰站嘅等車時間；㩒下面個站，地圖會去返嗰度。','点地图上面的站，会跳去下面那站的等车时间；点下面个站，地图会去回那里。','Tap a stop on the map to jump to its waiting times below; tap a stop below and the map moves there.'],
['路線按車站位置直線連接（近似），唔係實際行車路線。地圖：地政總署。','路线按车站位置直线连接（近似），不是实际行车路线。地图：地政总署。','The line joins stop positions with straight segments (approximate), not the actual road route. Map: Lands Department.'],
['你嘅位置','你的位置','Your location'],
['地圖載入唔到，下面車站同等車時間照樣睇到。','地图载入不到，下面车站和等车时间照样看到。','Map failed to load — stops and waiting times below still work.'],
['我附近上車站','我附近上车站','Boarding stop near me'],
];
I18N_PHRASES.push(...I18N_PHRASES_V296);

/* v3.00 font size + home destination ETA */
const I18N_PHRASES_V300 = [
['🔤 字體大小','🔤 字体大小','🔤 Font size'],
['字體大小','字体大小','Font size'],
['成個 App 嘅字一齊放大，即刻生效，選擇會記喺呢部機。睇字吃力可以揀「特大」。','整个 App 的字一起放大，即刻生效，选择会记在这部机。看字吃力可以选「特大」。','Scales every word in the app at once, applies immediately and is remembered on this device. Pick “Extra large” if reading is a strain.'],
['分鐘到','分钟到',' min'],
['㩒入查時間','点入查时间','Tap to check time'],
];
I18N_PHRASES.push(...I18N_PHRASES_V300);

/* v3.01 daily verse settings labels */
const I18N_PHRASES_V301 = [
['🕊 每日經文','🕊 每日经文','🕊 Daily verse'],
['每日經文','每日经文','Daily verse'],
['顯示每日經文（首頁）','显示每日经文（首页）','Show the daily verse (Home)'],
['落車提醒震機（全屏大字提示）','下车提醒震机（全屏大字提示）','Vibrate on get-off alert (full-screen)'],
['落車提醒會喺搭車期間用 GPS（前景服務，通知欄會顯示進行中，可隨時停止）；位置唔會儲存或者傳送。提醒會用少少電，唔用嗰陣唔會追蹤位置。就到落車站會全屏大字顯示「下一站落車」加震機，㩒「知道喇」先停；網站版要保持頁面開住先會響。','下车提醒会在乘车期间用 GPS（前景服务，通知栏会显示进行中，可随时停止）；位置不会储存或传送。提醒会用少少电，不用时不会追踪位置。就到下车站会全屏大字显示「下一站下车」加震机，点「知道了」才停；网站版要保持页面开着才会响。','Get-off reminders use GPS while you ride (foreground service, shown in notifications, stop anytime); location is never stored or sent. It uses a little battery and never tracks when off. Near your stop it shows a full-screen “Get off at the next stop” alert and vibrates until you tap Got it; on the website the page must stay open.'],
['首頁最頂會用一行顯示一句聖經經文，每日一句，節日有節日經文；㩒「展開」睇全文同下一句。唔想睇可以喺度關咗佢，或者展開後揀「今日唔再顯示」／「關閉經文」。','首页最顶会用一行显示一句圣经经文，每日一句，节日有节日经文；点「展开」看全文和下一句。不想看可以在这里关掉，或者展开后选「今天不再显示」／「关闭经文」。','The top of Home shows one Bible verse a day on a single line, with festival verses at Christmas, Easter and New Year; tap Expand for the full verse and the next one. Turn it off here, or after expanding choose “Hide for today” / “Turn off verse”, if you would rather not see it.'],
['顯示','显示','On'],
['已關閉','已关闭','Off'],
['今日隱藏','今日隐藏','Hidden today'],
];
I18N_PHRASES.push(...I18N_PHRASES_V301);

/* v3.08 severe alert collapse */
const I18N_PHRASES_V308 = [
['生效中（資料來源：香港天文台）','生效中（资料来源：香港天文台）',' in force (source: Hong Kong Observatory)'],
['生效中','生效中',' in force'],
['服務可能暫停或者改道，出門前請再核對官方公布。','服务可能暂停或者改道，出门前请再核对官方公布。','Services may be suspended or diverted — check official announcements before you leave.'],
['項嚴重提示','项严重提示',' major alerts'],
];
I18N_PHRASES.push(...I18N_PHRASES_V308);

/* v3.14 interchange minutes / GMB live badge / festival page */
const I18N_PHRASES_V314 = [
['站內轉車步行約','站内转车步行约','Walk inside the station about '],
['步行去轉車約','步行去转车约','Walk to change about '],
['分鐘（估計）','分钟（估计）',' min (estimate)'],
['，喺 ','，在 ',', change at '],
['，去 ','，去 ',', change at '],
['（通道較長，預鬆少少時間）','（通道较长，预留多一点时间）',' (long interchange walk — allow a little extra time)'],
['✅ 有即時班次','✅ 有实时班次','✅ Live times'],
['🕐 有班次時間（按班次表）','🕐 有班次时间（按班次表）','🕐 Times from timetable'],
['⚠️ 暫無即時班次資料','⚠️ 暂无实时班次资料','⚠️ No live times right now'],
['🕐 即時班次資料：㩒入睇','🕐 实时班次资料：点击查看','🕐 Live times: tap to check'],
['🎉 節日交通安排','🎉 节日交通安排','🎉 Festival transport'],
['🎉 節日交通','🎉 节日交通','🎉 Festival transport'],
['🎉 睇節日交通安排','🎉 看节日交通安排','🎉 See festival transport'],
['聖誕／新年、農曆新年、復活節嘅交通安排一頁睇晒：邊啲係已公布、邊啲未公布會老實寫明，唔估通宵班次。','圣诞／新年、农历新年、复活节的交通安排一页看完：哪些已公布、哪些未公布会老实写明，不估通宵班次。','Christmas/New Year, Lunar New Year and Easter transport on one page: what is announced is labelled, what is not is said plainly — overnight services are never guessed.'],
['聖誕／農曆新年／復活節','圣诞／农历新年／复活节','Christmas / Lunar New Year / Easter'],
['嚟緊嘅節日交通安排一頁睇晒。已公布嘅會寫明來源；未公布嘅唔會估通宵或者加密班次，等港鐵同巴士公司公布後會更新。','即将到来的节日交通安排一页看完。已公布的会写明来源；未公布的不会估通宵或者加密班次，等港铁和巴士公司公布后会更新。','Upcoming festival transport on one page. Announced arrangements name their source; unannounced overnight or extra services are never guessed and will be added once MTR and bus operators announce them.'],
['㩒入睇節日交通一頁 ›','点击看节日交通一页 ›','Tap for the festival transport page ›'],
['進行中','进行中','On now'],
['下一個節日','下一个节日','Next festival'],
['聖誕／新年','圣诞／新年','Christmas / New Year'],
['農曆新年','农历新年','Lunar New Year'],
['復活節','复活节','Easter'],
['（冬至）至','（冬至）至',' (Winter Solstice) to '],
['（元旦）','（元旦）',' (New Year’s Day)'],
['（平安夜）至','（平安夜）至',' (Christmas Eve) to '],
['（年三十）至','（年三十）至',' (Lunar New Year’s Eve) to '],
['（年初三）','（年初三）',' (3rd day of Lunar New Year)'],
['（耶穌受難節）至','（耶稣受难节）至',' (Good Friday) to '],
['（復活節星期一）','（复活节星期一）',' (Easter Monday)'],
['冬至（12月22日）、平安夜（12月24日）、除夕（12月31日）下午3時起，8條港鐵本地綫逐步加密至晚上繁忙班次。','冬至（12月22日）、平安夜（12月24日）、除夕（12月31日）下午3时起，8条港铁本地线逐步加密至晚上繁忙班次。','Winter Solstice (22 Dec), Christmas Eve (24 Dec) and New Year’s Eve (31 Dec): from 3 pm, 8 MTR local lines step up to evening-peak frequency.'],
['平安夜同除夕晚，港鐵本地綫通宵行駛（機場快綫、迪士尼綫及東鐵往羅湖／落馬洲除外；輕鐵7條綫亦通宵）。','平安夜和除夕晚，港铁本地线通宵行驶（机场快线、迪士尼线及东铁往罗湖／落马洲除外；轻铁7条线也通宵）。','Christmas Eve and New Year’s Eve nights: MTR local lines run overnight (except Airport Express, Disneyland Resort Line and East Rail to Lo Wu / Lok Ma Chau; 7 Light Rail routes also overnight).'],
['除夕迪士尼綫延長至凌晨2時；東鐵往羅湖尾班車金鐘凌晨1:56開出，落馬洲不延長。','除夕迪士尼线延长至凌晨2时；东铁往罗湖尾班车金钟凌晨1:56开出，落马洲不延长。','New Year’s Eve: Disneyland Resort Line extended to 2 am; last East Rail train to Lo Wu departs Admiralty at 1:56 am; Lok Ma Chau not extended.'],
['機場快綫12月23至25日香港站頭班車提早05:35；12月27日同1月3日晚博覽館站尾班車延至凌晨1時。','机场快线12月23至25日香港站头班车提早05:35；12月27日和1月3日晚博览馆站尾班车延至凌晨1时。','Airport Express: first train from Hong Kong Station at 05:35 on 23–25 Dec; last train from AsiaWorld-Expo extended to 1 am on the nights of 27 Dec and 3 Jan.'],
['除夕凌晨00:30–02:30主要綫約每3至6分鐘一班（港島3.6、荃灣3.1–3.6、觀塘5、東鐵3.5–6、屯馬3–6分鐘），按港鐵公布逐綫估算；平安夜通宵每8至15分鐘一班係估計。以港鐵公布為準。來源：港鐵12月19日公布。','除夕凌晨00:30–02:30主要线约每3至6分钟一班（港岛3.6、荃湾3.1–3.6、观塘5、东铁3.5–6、屯马3–6分钟），按港铁公布逐线估算；平安夜通宵每8至15分钟一班是估计。以港铁公布为准。来源：港铁12月19日公布。','New Year’s Eve 00:30–02:30 main lines about every 3–6 min (Island 3.6, Tsuen Wan 3.1–3.6, Kwun Tong 5, East Rail 3.5–6, Tuen Ma 3–6), estimated per line from the MTR announcement; Christmas Eve overnight every 8–15 min is an estimate. MTR announcements prevail. Source: MTR, 19 Dec.'],
['年初一係','年初一是','Lunar New Year’s Day is '],
['；年三十晚同年初一至年初三係公眾假期。','；年三十晚和年初一至年初三是公众假期。','; Lunar New Year’s Eve and the first three days are public holidays.'],
['復活節主日係','复活节主日是','Easter Sunday is '],
['；耶穌受難節同復活節星期一係公眾假期。','；耶稣受难节和复活节星期一是公众假期。','; Good Friday and Easter Monday are public holidays.'],
['特別班次安排未公布：通宵／加密班次要等港鐵同巴士公司公布先知，唔好估；公布後米等車會更新。','特别班次安排未公布：通宵／加密班次要等港铁和巴士公司公布才知，不要估；公布后米等车会更新。','Special services not yet announced: overnight or extra services will only be known once MTR and bus operators announce them — do not guess; Mai Dang Che will update after the announcement.'],
['公眾假期日間，本 App 按假期（星期日）班次估計時間，實際以營辦商公布為準。','公众假期日间，本 App 按假期（星期日）班次估计时间，实际以营办商公布为准。','On public-holiday daytime, this app estimates times from holiday (Sunday) frequencies; operators’ announcements prevail.'],
['（星期日）','（星期日）',' (Sun)'],['（星期一）','（星期一）',' (Mon)'],
['（星期二）','（星期二）',' (Tue)'],['（星期三）','（星期三）',' (Wed)'],
['（星期四）','（星期四）',' (Thu)'],['（星期五）','（星期五）',' (Fri)'],
['（星期六）','（星期六）',' (Sat)'],
];
I18N_PHRASES.push(...I18N_PHRASES_V314);

const STREET_NAMES = {
'青山道':['青山道','Castle Peak Road'],
'青山公路':['青山公路','Castle Peak Road'],
'青山公路-元朗段':['青山公路-元朗段','Castle Peak Road-Yuen Long'],
'青山公路-葵涌段':['青山公路-葵涌段','Castle Peak Road-Kwai Chung'],
'青山公路-荃灣段':['青山公路-荃湾段','Castle Peak Road-Tsuen Wan'],
'青山公路-新墟段':['青山公路-新墟段','Castle Peak Road-San Hui'],
'青山公路-大欖段':['青山公路-大榄段','Castle Peak Road-Tai Lam'],
'青山公路-青龍頭段':['青山公路-青龙头段','Castle Peak Road-Tsing Lung Tau'],
'青山公路-汀九段':['青山公路-汀九段','Castle Peak Road-Ting Kau'],
'青山公路-深井段':['青山公路-深井段','Castle Peak Road-Sham Tseng'],
'青山公路-嶺南段':['青山公路-岭南段','Castle Peak Road-Lingnan'],
'青山公路-藍地段':['青山公路-蓝地段','Castle Peak Road-Lam Tei'],
'青山公路-洪水橋段':['青山公路-洪水桥段','Castle Peak Road-Hung Shui Kiu'],
'青山公路-屏山段':['青山公路-屏山段','Castle Peak Road-Ping Shan'],
'青山公路-米埔段':['青山公路-米埔段','Castle Peak Road-Mai Po'],
'青山公路-古洞段':['青山公路-古洞段','Castle Peak Road-Kwu Tung'],
'青山公路-洲頭段':['青山公路-洲头段','Castle Peak Road-Chau Tau'],
'青山公路-新田段':['青山公路-新田段','Castle Peak Road-San Tin'],
'青山公路-落馬洲段':['青山公路-落马洲段','Castle Peak Road-Lok Ma Chau'],
'彌敦道':['弥敦道','Nathan Road'],
'英皇道':['英皇道','King\'s Road'],
'軒尼詩道':['轩尼诗道','Hennessy Road'],
'告士打道':['告士打道','Gloucester Road'],
'干諾道':['干诺道','Connaught Road'],
'干諾道中':['干诺道中','Connaught Road Central'],
'干諾道西':['干诺道西','Connaught Road West'],
'皇后大道':['皇后大道','Queen\'s Road'],
'皇后大道中':['皇后大道中','Queen\'s Road Central'],
'皇后大道東':['皇后大道东','Queen\'s Road East'],
'皇后大道西':['皇后大道西','Queen\'s Road West'],
'德輔道':['德辅道','Des Voeux Road'],
'德輔道中':['德辅道中','Des Voeux Road Central'],
'德輔道西':['德辅道西','Des Voeux Road West'],
'旺角道':['旺角道','Mong Kok Road'],
'太子道':['太子道','Prince Edward Road'],
'太子道西':['太子道西','Prince Edward Road West'],
'太子道東':['太子道东','Prince Edward Road East'],
'窩打老道':['窝打老道','Waterloo Road'],
'亞皆老街':['亚皆老街','Argyle Street'],
'界限街':['界限街','Boundary Street'],
'長沙灣道':['长沙湾道','Cheung Sha Wan Road'],
'荔枝角道':['荔枝角道','Lai Chi Kok Road'],
'欽州街':['钦州街','Yen Chow Street'],
'元州街':['元州街','Un Chau Street'],
'觀塘道':['观塘道','Kwun Tong Road'],
'開源道':['开源道','Hoi Yuen Road'],
'協和街':['协和街','Hip Wo Street'],
'康寧道':['康宁道','Hong Ning Road'],
'牛頭角道':['牛头角道','Ngau Tau Kok Road'],
'偉業街':['伟业街','Wai Yip Street'],
'宏照道':['宏照道','Wang Chiu Road'],
'沙田正街':['沙田正街','Sha Tin Centre Street'],
'瀝源街':['沥源街','Lek Yuen Street'],
'大埔道':['大埔道','Tai Po Road'],
'吐露港公路':['吐露港公路','Tolo Highway'],
'屯門公路':['屯门公路','Tuen Mun Road'],
'元朗大馬路':['元朗大马路','Castle Peak Road-Yuen Long'],
'朗日路':['朗日路','Long Yip Street'],
'加士居道':['加士居道','Gascoigne Road'],
'漆咸道':['漆咸道','Chatham Road'],
'漆咸道南':['漆咸道南','Chatham Road South'],
'漆咸道北':['漆咸道北','Chatham Road North'],
'梳士巴利道':['梳士巴利道','Salisbury Road'],
'廣東道':['广东道','Canton Road'],
'上海街':['上海街','Shanghai Street'],
'砵蘭街':['砵兰街','Portland Street'],
'廟街':['庙街','Temple Street'],
'西洋菜南街':['西洋菜南街','Sai Yeung Choi Street South'],
'西洋菜街':['西洋菜街','Sai Yeung Choi Street'],
'通菜街':['通菜街','Tung Choi Street'],
'花園街':['花园街','Fa Yuen Street'],
'洗衣街':['洗衣街','Sai Yee Street'],
'柯士甸道':['柯士甸道','Austin Road'],
'柯士甸路':['柯士甸路','Austin Avenue'],
'佐敦道':['佐敦道','Jordan Road'],
'渡船街':['渡船街','Ferry Street'],
'大角咀道':['大角咀道','Tai Kok Tsui Road'],
'櫻桃街':['樱桃街','Cherry Street'],
'海輝道':['海辉道','Hoi Fai Road'],
'深旺道':['深旺道','Sham Mong Road'],
'連翔道':['连翔道','Lin Cheung Road'],
'西九龍公路':['西九龙公路','West Kowloon Highway'],
'葵涌道':['葵涌道','Kwai Chung Road'],
'荃灣路':['荃湾路','Tsuen Wan Road'],
'呈祥道':['呈祥道','Ching Cheung Road'],
'龍翔道':['龙翔道','Lung Cheung Road'],
'彩虹道':['彩虹道','Choi Hung Road'],
'新清水灣道':['新清水湾道','New Clear Water Bay Road'],
'清水灣道':['清水湾道','Clear Water Bay Road'],
'將軍澳道':['将军澳道','Tseung Kwan O Road'],
'寶琳路':['宝琳路','Po Lam Road'],
'環保大道':['环保大道','Wan Po Road'],
'寶順路':['宝顺路','Po Shun Road'],
'唐明街':['唐明街','Tong Ming Street'],
'尚德街':['尚德街','Sheung Tak Street'],
'運亨路':['运亨路','Wan Hang Road'],
'康城路':['康城路','LOHAS Park Road'],
'石澳道':['石澳道','Shek O Road'],
'大潭道':['大潭道','Tai Tam Road'],
'淺水灣道':['浅水湾道','Repulse Bay Road'],
'黃竹坑道':['黄竹坑道','Wong Chuk Hang Road'],
'香港仔大道':['香港仔大道','Aberdeen Main Road'],
'薄扶林道':['薄扶林道','Pok Fu Lam Road'],
'域多利道':['域多利道','Victoria Road'],
'摩星嶺道':['摩星岭道','Mount Davis Road'],
'堅尼地城海旁':['坚尼地城海旁','Kennedy Town Praya'],
'夏慤道':['夏悫道','Harcourt Road'],
'添美道':['添美道','Tim Mei Avenue'],
'龍和道':['龙和道','Lung Wo Road'],
'民光街':['民光街','Man Kwong Street'],
'民耀街':['民耀街','Man Yiu Street'],
'港灣道':['港湾道','Harbour Road'],
'分域街':['分域街','Fenwick Street'],
'莊士敦道':['庄士敦道','Johnston Road'],
'堅拿道':['坚拿道','Canal Road'],
'堅拿道東':['坚拿道东','Canal Road East'],
'堅拿道西':['坚拿道西','Canal Road West'],
'怡和街':['怡和街','Yee Wo Street'],
'邊寧頓街':['边宁顿街','Pennington Street'],
'波斯富街':['波斯富街','Percival Street'],
'謝斐道':['谢斐道','Jaffe Road'],
'駱克道':['骆克道','Lockhart Road'],
'杜老誌道':['杜老志道','Tonnochy Road'],
'會議道':['会议道','Convention Avenue'],
'博覽道':['博览道','Expo Drive'],
'耀星街':['耀星街','Yiu Sing Street'],
'惠民路':['惠民路','Wai Man Road'],
'北角道':['北角道','North Point Road'],
'渣華道':['渣华道','Java Road'],
'書局街':['书局街','Shu Kuk Street'],
'糖水道':['糖水道','Tong Shui Road'],
'健康東街':['健康东街','Healthy Street East'],
'健康西街':['健康西街','Healthy Street West'],
'筲箕灣道':['筲箕湾道','Shau Kei Wan Road'],
'柴灣道':['柴湾道','Chai Wan Road'],
'小西灣道':['小西湾道','Siu Sai Wan Road'],
'環翠道':['环翠道','Wan Tsui Road'],
'歌連臣角道':['歌连臣角道','Cape Collinson Road'],
'大浪灣道':['大浪湾道','Big Wave Bay Road'],
'沙田鄉事會路':['沙田乡事会路','Sha Tin Rural Committee Road'],
'源禾路':['源禾路','Yuen Wo Road'],
'沙角街':['沙角街','Sha Kok Street'],
'崗背街':['岗背街','Kong Pui Street'],
'牛皮沙街':['牛皮沙街','Ngau Pei Sha Street'],
'恆康街':['恒康街','Hang Hong Street'],
'亞公角街':['亚公角街','A Kung Kok Street'],
'小瀝源路':['小沥源路','Siu Lek Yuen Road'],
'廣善街':['广善街','Kwong Sin Street'],
'安睦街':['安睦街','On Muk Street'],
'大涌橋路':['大涌桥路','Tai Chung Kiu Road'],
'馬鞍山路':['马鞍山路','Ma On Shan Road'],
'西沙路':['西沙路','Sai Sha Road'],
'錦英路':['锦英路','Kam Ying Road'],
'恆錦街':['恒锦街','Hang Kam Street'],
'寧泰路':['宁泰路','Ning Tai Road'],
'保泰街':['保泰街','Po Tai Street'],
'汀角路':['汀角路','Ting Kok Road'],
'大埔公路':['大埔公路','Tai Po Road'],
'寶鄉街':['宝乡街','Po Heung Street'],
'廣福道':['广福道','Kwong Fuk Road'],
'安邦路':['安邦路','On Pong Road'],
'頌雅路':['颂雅路','Chung Nga Road'],
'汀麗路':['汀丽路','Ting Lai Road'],
'達運道':['达运道','Tat Wan Road'],
'南運路':['南运道','Nam Wan Road'],
'運頭街':['运头街','Wan Tau Street'],
'懷仁街':['怀仁街','Wai Yan Street'],
'仁興街':['仁兴街','Yan Hing Street'],
'馬會道':['马会道','Jockey Club Road'],
'龍琛路':['龙琛路','Lung Sum Avenue'],
'龍運街':['龙运街','Lung Wan Street'],
'新運路':['新运路','San Wan Road'],
'寶石湖路':['宝石湖路','Po Shek Wu Road'],
'彩園路':['彩园路','Choi Yuen Road'],
'掃管埔路':['扫管埔路','So Kwun Po Road'],
'百和路':['百和路','Pak Wo Road'],
'聯和道':['联和道','Luen Wo Road'],
'和滿街':['和满街','Wo Mun Street'],
'和泰街':['和泰街','Wo Tai Street'],
'一鳴路':['一鸣路','Yat Ming Road'],
'沙頭角公路':['沙头角公路','Sha Tau Kok Road'],
'粉錦公路':['粉锦公路','Fan Kam Road'],
'錦田公路':['锦田公路','Kam Tin Road'],
'錦上路':['锦上路','Kam Sheung Road'],
'林錦公路':['林锦公路','Lam Kam Road'],
'荃錦公路':['荃锦公路','Route Twisk'],
'大帽山道':['大帽山道','Tai Mo Shan Road'],
'屯門鄉事會路':['屯门乡事会路','Tuen Mun Heung Sze Wui Road'],
'青雲路':['青云路','Tsing Wun Road'],
'青麟路':['青麟路','Tsing Lun Road'],
'青田路':['青田路','Tsing Tin Road'],
'鳴琴路':['鸣琴路','Ming Kum Road'],
'石排頭路':['石排头路','Shek Pai Tau Road'],
'震寰路':['震寰路','Tsun Wen Road'],
'田景路':['田景路','Tin King Road'],
'杯渡路':['杯渡路','Pui To Road'],
'海榮路':['海荣路','Hoi Wing Road'],
'湖山路':['湖山路','Wu Shan Road'],
'龍門路':['龙门路','Lung Mun Road'],
'皇珠路':['皇珠路','Wong Chu Road'],
'朗樂路':['朗乐路','Long Lok Road'],
'朗屏路':['朗屏路','Long Ping Road'],
'鳳攸北街':['凤攸北街','Fung Yau Street North'],
'鳳攸南街':['凤攸南街','Fung Yau Street South'],
'合益路':['合益路','Hop Yick Road'],
'教育路':['教育路','Kau Yuk Road'],
'大棠路':['大棠路','Tai Tong Road'],
'僑興路':['侨兴路','Kiu Hing Road'],
'媽廟路':['妈庙路','Ma Miu Road'],
'錦繡大道':['锦绣大道','Fairview Park Boulevard'],
'八鄉路':['八乡路','Pat Heung Road'],
'天福路':['天福路','Tin Fuk Road'],
'天華路':['天华路','Tin Wah Road'],
'天瑞路':['天瑞路','Tin Shui Road'],
'天耀路':['天耀路','Tin Yiu Road'],
'天葵路':['天葵路','Tin Kwai Road'],
'天秀路':['天秀路','Tin Sau Road'],
'天城路':['天城路','Tin Shing Road'],
'天榮路':['天荣路','Tin Wing Road'],
'屏廈路':['屏厦路','Ping Ha Road'],
'廈村路':['厦村路','Ha Tsuen Road'],
'流浮山道':['流浮山道','Lau Fau Shan Road'],
'機場路':['机场路','Airport Road'],
'暢達路':['畅达路','Cheung Tat Road'],
'暢航路':['畅航路','Cheung Hong Road'],
'達東路':['达东路','Tat Tung Road'],
'順東路':['顺东路','Shun Tung Road'],
'迎東路':['迎东路','Ying Tung Road'],
'迎禧路':['迎禧路','Ying Hei Road'],
'怡東路':['怡东路','Yi Tung Road'],
'文東路':['文东路','Man Tung Road'],
'美東街':['美东街','Mei Tung Street'],
'慶東街':['庆东街','Hing Tung Street'],
'東涌海濱路':['东涌海滨路','Tung Chung Waterfront Road'],
'翔東路':['翔东路','Cheung Tung Road'],
'北大嶼山公路':['北大屿山公路','North Lantau Highway'],
'青嶼幹線':['青屿干线','Lantau Link'],
'汲水門大橋':['汲水门大桥','Kap Shui Mun Bridge'],
'青馬大橋':['青马大桥','Tsing Ma Bridge'],
'興芳路':['兴芳路','Hing Fong Road'],
'葵富路':['葵富路','Kwai Fu Road'],
'葵仁路':['葵仁路','Kwai Yan Road'],
'葵義路':['葵义路','Kwai Yi Road'],
'葵盛圍':['葵盛围','Kwai Shing Circuit'],
'大窩口道':['大窝口道','Tai Wo Hau Road'],
'德士古道':['德士古道','Texaco Road'],
'沙咀道':['沙咀道','Sha Tsui Road'],
'楊屋道':['杨屋道','Yeung Uk Road'],
'眾安街':['众安街','Chung On Street'],
'河背街':['河背街','Ho Pui Street'],
'川龍街':['川龙街','Chuen Lung Street'],
'大河道':['大河道','Tai Ho Road'],
'西樓角路':['西楼角路','Sai Lau Kok Road'],
'青荃路':['青荃路','Tsing Tsuen Road'],
'長青公路':['长青公路','Cheung Tsing Highway'],
'青衣路':['青衣路','Tsing Yi Road'],
'青衣鄉事會路':['青衣乡事会路','Tsing Yi Heung Sze Wui Road'],
'青康路':['青康路','Tsing Hong Road'],
'青衣西路':['青衣西路','Tsing Yi Road West'],
'寮肚路':['寮肚路','Liu To Road'],
'楓樹窩路':['枫树窝路','Fung Shue Wo Road'],
'長環街':['长环街','Cheung Wan Street'],
'長達路':['长达路','Cheung Tat Road'],
'宏開道':['宏开道','Wang Hoi Road'],
'宏光道':['宏光道','Wang Kwong Road'],
'巧明街':['巧明街','How Ming Street'],
'駿業街':['骏业街','Tsun Yip Street'],
'成業街':['成业街','Shing Yip Street'],
'勵業街':['励业街','Lai Yip Street'],
'鴻圖道':['鸿图道','Hung To Road'],
'敬業街':['敬业街','King Yip Street'],
'觀塘海濱道':['观塘海滨道','Kwun Tong Waterfront Road'],
'茶果嶺道':['茶果岭道','Cha Kwo Ling Road'],
'油塘道':['油塘道','Yau Tong Road'],
'高超道':['高超道','Ko Chiu Road'],
'碧雲道':['碧云道','Pik Wan Road'],
'鯉魚門道':['鲤鱼门道','Lei Yue Mun Road'],
'秀茂坪道':['秀茂坪道','Sau Mau Ping Road'],
'曉光街':['晓光街','Hiu Kwong Street'],
'功樂道':['功乐道','Kung Lok Road'],
'康利道':['康利道','Hong Lee Road'],
'振華道':['振华道','Chun Wah Road'],
'彩霞道':['彩霞道','Choi Ha Road'],
'彩盈道':['彩盈道','Choi Ying Road'],
'彩興路':['彩兴路','Choi Hing Road'],
'彩榮路':['彩荣路','Choi Wing Road'],
'佐敦谷北道':['佐敦谷北道','Jordan Valley North Road'],
'啟祥道':['启祥道','Kai Cheung Road'],
'啟福道':['启福道','Kai Fuk Road'],
'承啟道':['承启道','Shing Kai Road'],
'承豐道':['承丰道','Shing Fung Road'],
'協調道':['协调道','Concorde Road'],
'大有街':['大有街','Tai Yau Street'],
'景福街':['景福街','King Fuk Street'],
'爵祿街':['爵禄街','Tsuek Luk Street'],
'衍慶街':['衍庆街','Yin Hing Street'],
'崇齡街':['崇龄街','Shung Ling Street'],
'康強街':['康强街','Hong Keung Street'],
'蒲崗村道':['蒲岗村道','Po Kong Village Road'],
'鳳德道':['凤德道','Fung Tak Road'],
'竹園道':['竹园道','Chuk Yuen Road'],
'牛池灣街':['牛池湾街','Ngau Chi Wan Street'],
'彩雲道':['彩云道','Choi Wan Road'],
'彩鳳街':['彩凤街','Choi Fung Street'],
'雙鳳街':['双凤街','Sheung Fung Street'],
'慈雲山道':['慈云山道','Tsz Wan Shan Road'],
'毓華街':['毓华街','Yuk Wah Street'],
'雲華街':['云华街','Wan Wah Street'],
'崇華街':['崇华街','Shung Wah Street'],
'惠華街':['惠华街','Wai Wah Street'],
'斧山道':['斧山道','Hammer Hill Road'],
'大磡道':['大磡道','Tai Hom Road'],
'龍蟠街':['龙蟠街','Lung Poon Street'],
'鳳舞街':['凤舞街','Fung Mo Street'],
'鳳禮道':['凤礼道','Fung Lai Road'],
'東京街':['东京街','Tonkin Street'],
'福華街':['福华街','Fuk Wa Street'],
'福榮街':['福荣街','Fuk Wing Street'],
'南昌街':['南昌街','Nam Cheong Street'],
'石硤尾街':['石硖尾街','Shek Kip Mei Street'],
'巴域街':['巴域街','Berwick Street'],
'窩仔街':['窝仔街','Woh Chai Street'],
'偉智街':['伟智街','Wai Chi Street'],
'歌和老街':['歌和老街','Cornwall Street'],
'聯合道':['联合道','Junction Road'],
'喇沙利道':['喇沙利道','La Salle Road'],
'弼街':['弼街','Bute Street'],
'甘肅街':['甘肃街','Kansu Street'],
'寧波街':['宁波街','Ning Po Street'],
'白加士街':['白加士街','Parkes Street'],
'文匯街':['文汇街','Man Wui Street'],
'文蔚街':['文蔚街','Man Wai Street'],
'文昌街':['文昌街','Man Cheong Street'],
'吳松街':['吴松街','Woosung Street'],
'寶靈街':['宝灵街','Bowring Street'],
'德興街':['德兴街','Tak Hing Street'],
'德昌街':['德昌街','Tak Cheong Street'],
'加拿芬道':['加拿芬道','Carnarvon Road'],
'堪富利士道':['堪富利士道','Humphreys Avenue'],
'金馬倫道':['金马伦道','Cameron Road'],
'寶勒巷':['宝勒巷','Prat Avenue'],
'亞士厘道':['亚士厘道','Ashley Road'],
'漢口道':['汉口道','Hankow Road'],
'樂道':['乐道','Lock Road'],
'北京道':['北京道','Peking Road'],
'海防道':['海防道','Haiphong Road'],
'九龍公園徑':['九龙公园径','Kowloon Park Drive'],
'馬頭圍道':['马头围道','Ma Tau Wai Road'],
'馬頭角道':['马头角道','Ma Tau Kok Road'],
'土瓜灣道':['土瓜湾道','To Kwa Wan Road'],
'蕪湖街':['芜湖街','Wuhu Street'],
'德民街':['德民街','Tak Man Street'],
'黃埔街':['黄埔街','Whampoa Street'],
'紅磡道':['红磡道','Hung Hom Road'],
'差館里':['差馆里','Station Lane'],
'寶其利街':['宝其利街','Bulkeley Street'],
'庇利街':['庇利街','Bailey Street'],
'必嘉街':['必嘉街','Baker Street'],
'培正道':['培正道','Pui Ching Road'],
'何文田街':['何文田街','Ho Man Tin Street'],
'勝利道':['胜利道','Victory Avenue'],
'嘉道理道':['嘉道理道','Kadoorie Avenue'],
'布力架街':['布力架街','Braga Circuit'],
'梭椏道':['梭桠道','Soares Avenue'],
'棗梨雅道':['枣梨雅道','Julia Avenue'],
'石鼓街':['石鼓街','Shek Ku Street'],
'忠孝街':['忠孝街','Chung Hau Street'],
'愛民街':['爱民街','Oi Man Street'],
'海濱道':['海滨道','Hoi Bun Road'],
'祥業街':['祥业街','Cheung Yip Street'],
'興華街':['兴华街','Hing Wah Street'],
'保安道':['保安道','Po On Road'],
'山道':['山道','Hill Road']
};
const STREET_KEYS = Object.keys(STREET_NAMES)
  .sort((a, b) => b.length - a.length);
/* ALS English names captured for saved/recent/history places,
   registered at runtime and merged into the phrase index so the
   whole place name translates (and 繁體 restores) everywhere. */
const dynamicNames = new Map();
function registerPlaceName(tc, en) {
  if (!tc || !en || tc === en) return;
  const cur = dynamicNames.get(tc);
  if (cur && cur[1] === en) return;
  dynamicNames.set(tc, [tc, en]);
  i18nPhraseIndex._m = null;
}
function registerPlaceNames(place) {
  if (!place) return;
  registerPlaceName(place.name, place.nameEn);
  registerPlaceName(place.sub, place.subEn);
  if (place.from) registerPlaceNames(place.from);
  if (place.to) registerPlaceNames(place.to);
}
function dynamicNameRows() {
  return [...dynamicNames.entries()]
    .map(([tc, v]) => [tc, scNameConvert(tc), v[1], 1]);
}
function i18nPhraseIndex() {
  if (i18nPhraseIndex._m) return i18nPhraseIndex._m;
  const m = new Map();
  for (const row of I18N_PHRASES.concat(i18nNameRows(), dynamicNameRows())) {
    const k = row[0][0];
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(row);
  }
  for (const list of m.values())
    list.sort((a, b) => b[0].length - a[0].length);
  i18nPhraseIndex._m = m;
  return m;
}
/* Translate one UI string by longest phrase match. Proper names
   (stations/routes/places) are absent from the table and pass
   through unchanged. */
/* Official stop/station names (names.js, window.NAMES):
   繁體 -> [简体， English]; merged into the phrase index so
   longest-match still wins. Absent file = names stay original. */
/* Common 繁->简 chars for proper names with no official 简体 form
   in names.js (e.g. 黃大仙站 -> 黄大仙站）. Names only, not UI text. */
const SC_NAME_CHARS = { '黃': '黄', '灣': '湾', '鐵': '铁', '綫': '线', '島': '岛', '區': '区', '廣': '广',
  '場': '场', '廈': '厦', '樓': '楼', '閣': '阁', '圍': '围', '徑': '径', '號': '号',
  '龍': '龙', '馬': '马', '頭': '头', '門': '门', '橋': '桥', '嶼': '屿', '館': '馆',
  '園': '园', '樂': '乐', '東': '东', '車': '车', '轉': '转', '達': '达', '運': '运',
  '輸': '输', '書': '书', '記': '记', '錄': '录', '證': '证', '醫': '医', '學': '学',
  '總': '总', '碼': '码', '機': '机', '體': '体', '圖': '图', '彌': '弥', '軒': '轩',
  '詩': '诗', '諾': '诺', '輔': '辅', '窩': '窝', '亞': '亚', '長': '长', '欽': '钦',
  '觀': '观', '開': '开', '協': '协', '寧': '宁', '偉': '伟', '瀝': '沥', '麗': '丽',
  '興': '兴', '華': '华', '榮': '荣', '豐': '丰', '啟': '启', '調': '调', '祿': '禄',
  '慶': '庆', '齡': '龄', '強': '强', '鳳': '凤', '雲': '云', '雙': '双', '禮': '礼',
  '硤': '硖', '聯': '联', '肅': '肃', '匯': '汇', '吳': '吴', '寶': '宝', '靈': '灵',
  '漢': '汉', '勝': '胜', '愛': '爱', '將': '将', '軍': '军', '嶺': '岭', '錦': '锦',
  '恆': '恒', '頌': '颂', '懷': '怀', '鳴': '鸣', '掃': '扫', '鄉': '乡', '媽': '妈',
  '廟': '庙', '繡': '绣', '暢': '畅', '順': '顺', '濱': '滨', '義': '义', '楊': '杨',
  '眾': '众', '楓': '枫', '樹': '树', '環': '环', '駿': '骏', '業': '业', '勵': '励',
  '鴻': '鸿', '鯉': '鲤', '魚': '鱼', '曉': '晓', '崗': '岗', '椏': '桠', '棗': '枣',
  '蕪': '芜', '僑': '侨', '鑽': '钻' };
function scNameConvert(s) {
  return String(s || '').replace(/[\u4e00-\u9fff]/g,
    c => SC_NAME_CHARS[c] || c);
}
function i18nNameRows() {
  const names = (typeof window !== 'undefined' && window.NAMES) ||
    (typeof NAMES !== 'undefined' ? NAMES : null);
  if (!names) return [];
  return Object.keys(names).map(tc => {
    const v = names[tc];
    // row[3] marks proper-name rows: street-like names must not
    // match inside a longer proper name.
    return [tc, v[0] || scNameConvert(tc), v[1] || tc, 1];
  });
}
/* Chars that may precede a street name inside a sentence without
   being part of the name （去青山道， 喺彌敦道100號）. Any other Chinese
   char before it means the street is inside a longer proper name
   （青山道大廈） and must not be translated piecemeal. */
const STREET_PREV_OK = '去喺由到往向至經经轉转搭乘行沿順顺近對对面外內内前後后旁邊边口交界與与和及或將将從从返回入出上落嘅的：:「（(→·、,，/／ \t';
const STREET_NEXT_BAD = ['大廈', '廣場', '中心', '花園', '商場', '邨',
  '苑', '閣', '樓', '大樓', '醫院', '學校', '公園', '站', '總站',
  '轉車站', '碼頭', '機場', '市場', '體育館', '圖書館'];
const ADDR_NO_RE = /^(\d+[A-Za-z]?(?:\s*[-–]\s*\d+[A-Za-z]?)?)號/;
function translateUiText(s, lang) {
  if (!s || lang === 'tc' || !/[\u4e00-\u9fff]/.test(s)) return s;
  const idx = lang === 'sc' ? 1 : 2;
  const map = i18nPhraseIndex();
  let out = '', i = 0;
  while (i < s.length) {
    // Whole-address handling first: known street (+ building no.)
    const prevOk = i === 0 || STREET_PREV_OK.includes(s[i - 1]) ||
      !/[\u4e00-\u9fff]/.test(s[i - 1]);
    if (prevOk && /[\u4e00-\u9fff]/.test(s[i])) {
      const street = STREET_KEYS.find(k => s.startsWith(k, i));
      if (street) {
        const rest = s.slice(i + street.length);
        const no = rest.match(ADDR_NO_RE);
        const badNext = !no && STREET_NEXT_BAD.find(b =>
          rest.startsWith(b));
        // Street name directly followed by more name chars is a
        // longer proper name （青山道大廈 / 青山道麗群閣）: keep whole.
        const longerName = !no && !badNext && rest &&
          /[\u4e00-\u9fff]/.test(rest[0]) &&
          !/^(上車|落車|轉車|附近|交界|路口|方向|東行|西行|南行|北行|一帶|往|去|到|嘅|的)/.test(rest);
        if (badNext || longerName) {
          const keep = street + (badNext || '');
          out += lang === 'sc' ? scNameConvert(keep) : keep;
          i += keep.length;
          continue;
        }
        if (!badNext) {
          const tr = STREET_NAMES[street][idx - 1];
          if (no) {
            out += lang === 'en' ? no[1] + ' ' + tr
              : tr + no[1] + '号';
            i += street.length + no[0].length;
          } else {
            out += tr;
            i += street.length;
          }
          continue;
        }
      }
      // Unknown street + number: keep the whole address original
      // rather than translating a fragment inside it. Function
      // chars are excluded so 喺某新道12號 does not swallow 喺.
      const unk = s.slice(i).match(
        /^[^\s去喺由到嘅咗喇呢嗰邊度㩒揀入填已將存做屋企公司起點目的地搜尋附近位置\u4e00-\u9fff]*([\u4e00-\u9fff]{1,7}?(?:大道|公路|道|街|路|里|巷|徑|坊|圍))(\d+[A-Za-z]?(?:[-–]\d+[A-Za-z]?)?號)/);
      if (unk && unk[1].length >= 2 &&
          !STREET_KEYS.some(k => unk[1].includes(k))) {
        out += lang === 'sc'
          ? unk[0].replace(/號$/, '号').replace(/徑/g, '径')
            .replace(/圍/g, '围')
          : unk[0];
        i += unk[0].length;
        continue;
      }
    }
    if (s[i] === '第') {
      const no = s.slice(i + 1).match(ADDR_NO_RE);
      if (no) {
        out += lang === 'en' ? 'No. ' + no[1] : '第' + no[1] + '号';
        i += 1 + no[0].length;
        continue;
      }
    }
    // Standalone building number: 438號 -> No. 438 / 438号
    if (/\d/.test(s[i])) {
      const no = s.slice(i).match(ADDR_NO_RE);
      if (no) {
        out += lang === 'en' ? 'No. ' + no[1] : no[1] + '号';
        i += no[0].length;
        continue;
      }
    }
    const list = map.get(s[i]);
    let hit = null;
    if (list) for (const row of list) {
      if (!s.startsWith(row[0], i)) continue;
      if (row[3] && /(大道|公路|道|街|路|里|巷|徑|坊|圍)$/.test(row[0]) &&
          i > 0 && /[\u4e00-\u9fff]/.test(s[i - 1]) &&
          !STREET_PREV_OK.includes(s[i - 1])) continue;
      hit = row; break;
    }
    if (hit) { out += hit[idx]; i += hit[0].length; }
    else { out += s[i]; i++; }
  }
  return out;
}
/* Display name for a place object in a language: captured ALS
   English first, then whole-name/address translation. */
function placeDisplayName(place, lang) {
  if (!place) return '';
  if (lang === 'en' && place.nameEn) return place.nameEn;
  return translateUiText(place.name || '', lang);
}



/* --- v2.21 意見收集箱 (feedback box); v2.22 adds 讚賞／鼓勵 first --- */
const FEEDBACK_EMAIL = 'hk.city.transport@gmail.com';
/* Values stay emoji-free so mail subjects filter cleanly
   (【米等車意見】讚賞／鼓勵); the 💛 lives only in the button label. */
const FEEDBACK_TYPES = ['讚賞／鼓勵', '功能建議', '報問題', '路線資料有錯', '其他'];
const FEEDBACK_PLACEHOLDERS = {
  '讚賞／鼓勵': '邊樣功能幫到你？話俾開發者知，等佢知邊度做得好 💛',
  '功能建議': '想要咩新功能？點解有用？',
  '報問題': '發生咩問題？邊條路線／邊個地點？',
  '路線資料有錯': '邊條路線／邊個站資料有錯？正確係點？',
  '其他': '寫低你嘅意見…'
};
function feedbackPlaceholder(type) {
  return FEEDBACK_PLACEHOLDERS[type] || FEEDBACK_PLACEHOLDERS['其他'];
}
const APP_VERSION = '3.34';
function feedbackText(type, content, contact, platform) {
  const t = FEEDBACK_TYPES.includes(type) ? type : '其他';
  return '【米等車意見】' + t + '\n\n' +
    '意見內容：\n' + String(content || '').trim() + '\n\n' +
    '聯絡方法：' + (String(contact || '').trim() || '（冇留）') + '\n' +
    'App 版本：v' + APP_VERSION + '\n' +
    '平台：' + (platform || '未知') + '\n';
}
function feedbackMailto(type, content, contact, platform) {
  const t = FEEDBACK_TYPES.includes(type) ? type : '其他';
  return 'mailto:' + FEEDBACK_EMAIL +
    '?subject=' + encodeURIComponent('【米等車意見】' + t) +
    '&body=' + encodeURIComponent(feedbackText(t, content, contact, platform));
}

/* v2.34: Google Maps directions steered through our chosen stops.
   Friend feedback: plain origin/destination made Google show its
   own best route, not the option tapped. Waypoints = boarding and
   alighting (and transfer) stop coords. Google may still choose
   differently in transit mode, so UI labels say so honestly. */
function googleTransitUrl(from, to, option) {
  let url = 'https://www.google.com/maps/dir/?api=1&origin=' +
    from.lat + ',' + from.lng +
    '&destination=' + to.lat + ',' + to.lng + '&travelmode=transit';
  const pts = [];
  if (option && option.legs) {
    option.legs.forEach(leg => {
      [leg.boardStop, leg.alightStop].forEach(stopIdx => {
        if (stopIdx == null) return;
        const la = stopLat(stopIdx), ln = stopLng(stopIdx);
        if (la == null || ln == null) return;
        const pt = la + ',' + ln;
        if (pts[pts.length - 1] !== pt) pts.push(pt);
      });
    });
  }
  if (pts.length)
    url += '&waypoints=' + encodeURIComponent(pts.join('|'));
  return url;
}
/* v2.54 friend feedback: walking legs need an actual walking route,
   not just a distance. Google Maps walking directions between the
   exact coordinates of this step (origin -> boarding stop, alighting
   -> transfer stop, alighting -> destination). */
function googleWalkUrl(from, to) {
  return 'https://www.google.com/maps/dir/?api=1&origin=' +
    from.lat + ',' + from.lng +
    '&destination=' + to.lat + ',' + to.lng + '&travelmode=walking';
}
const stopCoord = stopIdx => ({ lat: stopLat(stopIdx), lng: stopLng(stopIdx) });
/* v3.23: every map can open in Google Maps; Settings 地圖開啟方式
   chooses App內地圖 (default, existing behaviour) or 直接用
   Google 地圖 (tapping any map entry opens Google Maps). */
const MAP_OPEN_MODES = ['inapp', 'google'];
function mapOpenModeOf(v) { return v === 'google' ? 'google' : 'inapp'; }
function currentMapOpenMode() {
  try { return mapOpenModeOf(store.get('mapOpenMode')); }
  catch (e) { return 'inapp'; }
}
const googleMapsOpen = () => currentMapOpenMode() === 'google';
/* v3.24: in-app basemap can switch to Amap (高德地圖) JS API.
   Amap requires a developer account with real-name verification and
   a Web (JS API) key + securityJsCode (lbs.amap.com -> 控制台 ->
   应用管理 -> 创建新应用 -> 添加 Key, 服务平台选「Web端(JS API)」;
   domain allowlist must include ricelee1106-create.github.io).
   Fill both values below and every in-app map (route detail,
   walking, nearby, journey, station) uses Amap; until then maps
   honestly stay on Lands Department tiles. Google Maps open
   buttons and the map-open setting are unchanged either way.
   Free personal quota is for non-commercial use; check current
   Amap terms before enabling on a public site. */
const AMAP_CONFIG = { key: '', securityJsCode: '', convertCoords: true };
function amapConfigured() { return !!(AMAP_CONFIG.key && AMAP_CONFIG.securityJsCode); }
/* v3.25: basemap choice — OpenStreetMap default (Amap needs a
   mainland phone for real-name signup, which Mai does not have;
   Amap code above stays dormant), Lands Department optional. */
const BASEMAPS = ['osm', 'landsd'];
function basemapOf(v) { return v === 'landsd' ? 'landsd' : 'osm'; }
function currentBasemap() {
  try { return basemapOf(store.get('basemapProvider')); }
  catch (e) { return 'osm'; }
}
function mapBaseProvider() { return currentBasemap(); }
function mapProviderNote() {
  return mapBaseProvider() === 'landsd'
    ? '地圖：地政總署。' : '地圖：OpenStreetMap。';
}
/* Amap uses GCJ-02; our stop/GPS coordinates are WGS84. Standard
   forward transform (Krasovsky ellipsoid), deterministic. */
function gcjDelta(lat, lng, origLat) {
  const a = 6378245.0, ee = 0.00669342162296594323;
  let dLat = -100 + 2 * lng + 3 * lat + 0.2 * lat * lat +
    0.1 * lng * lat + 0.2 * Math.sqrt(Math.abs(lng));
  dLat += (20 * Math.sin(6 * lng * Math.PI) +
    20 * Math.sin(2 * lng * Math.PI)) * 2 / 3;
  dLat += (20 * Math.sin(lat * Math.PI) +
    40 * Math.sin(lat / 3 * Math.PI)) * 2 / 3;
  dLat += (160 * Math.sin(lat / 12 * Math.PI) +
    320 * Math.sin(lat * Math.PI / 30)) * 2 / 3;
  let dLng = 300 + lng + 2 * lat + 0.1 * lng * lng +
    0.1 * lng * lat + 0.1 * Math.sqrt(Math.abs(lng));
  dLng += (20 * Math.sin(6 * lng * Math.PI) +
    20 * Math.sin(2 * lng * Math.PI)) * 2 / 3;
  dLng += (20 * Math.sin(lng * Math.PI) +
    40 * Math.sin(lng / 3 * Math.PI)) * 2 / 3;
  dLng += (150 * Math.sin(lng / 12 * Math.PI) +
    300 * Math.sin(lng / 30 * Math.PI)) * 2 / 3;
  const radLat = origLat / 180 * Math.PI;
  let magic = Math.sin(radLat);
  magic = 1 - ee * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = dLat * 180 / ((a * (1 - ee)) / (magic * sqrtMagic) * Math.PI);
  dLng = dLng * 180 / (a / sqrtMagic * Math.cos(radLat) * Math.PI);
  return [dLat, dLng];
}
function wgs84ToGcj02(lat, lng) {
  if (lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271)
    return [lat, lng];
  const [dLat, dLng] = gcjDelta(lat - 35, lng - 105, lat);
  return [lat + dLat, lng + dLng];
}
function gcj02ToWgs84(lat, lng) {
  let guess = [lat, lng];
  for (let i = 0; i < 5; i++) {
    const conv = wgs84ToGcj02(guess[0], guess[1]);
    guess = [guess[0] + (lat - conv[0]), guess[1] + (lng - conv[1])];
  }
  return guess;
}
function googlePinUrl(lat, lng) {
  return 'https://www.google.com/maps/search/?api=1&query=' + lat + ',' + lng;
}
/* Whole-route Google link: first stop -> last stop, intermediate
   stops sampled as waypoints (Google caps waypoints; sampled
   stops steer it along the route, Google still chooses roads). */
function googleRouteStopsUrl(coords) {
  const pts = (coords || []).filter(c => c && c.lat != null && c.lng != null);
  if (!pts.length) return null;
  if (pts.length === 1) return googlePinUrl(pts[0].lat, pts[0].lng);
  const mid = pts.slice(1, -1);
  const picked = [];
  const step = Math.max(1, Math.ceil(mid.length / 8));
  for (let i = 0; i < mid.length && picked.length < 8; i += step)
    picked.push(mid[i].lat + ',' + mid[i].lng);
  let url = 'https://www.google.com/maps/dir/?api=1&origin=' +
    pts[0].lat + ',' + pts[0].lng + '&destination=' +
    pts[pts.length - 1].lat + ',' + pts[pts.length - 1].lng +
    '&travelmode=transit';
  if (picked.length)
    url += '&waypoints=' + encodeURIComponent(picked.join('|'));
  return url;
}
/* v2.89: friend feedback — the in-page walking map was too small
   and the final alighting walk often had no map at all. Root
   cause: walkNavHtml returned '' under 30 m, and the alighting
   stop is frequently within 30 m of the destination, so the last
   leg silently lost its map (and Google button). Map button now
   shows from 10 m on every walking leg (initial, transfer and
   final); under 10 m the step text alone is clearer than a map.
   The Google walking button keeps its 30 m rule inline. Labels
   name both ends (起點/上車站/落車站/轉車站/終點) with the
   distance, on the inline map and in the enlarge popup. */
const WALK_MAP_MIN_M = 10;
function walkNavHtml(from, to, distM, labels) {
  if (!from || !to || from.lat == null || to.lat == null ||
      distM == null ||
      (distM < WALK_MAP_MIN_M && !(labels && labels.force))) return '';
  labels = labels || {};
  const fromLabel = labels.from || '起點';
  const toLabel = labels.to || '終點';
  const dist = Math.round(distM);
  const coords = from.lat + ',' + from.lng + ',' + to.lat + ',' + to.lng;
  const data = 'data-walk-map="' + coords + '" data-walk-from="' +
    escHtml(fromLabel) + '" data-walk-to="' + escHtml(toLabel) +
    '" data-walk-dist="' + dist + '"';
  return ' <button type="button" class="map-link walk-map-btn" ' +
    data + '>' + (googleMapsOpen()
      ? '🧭 用 Google 地圖開步行段' : '🗺 本頁地圖睇步行段') + '</button>' +
    ' <a class="map-link walk-nav" href="#" data-walk-nav="' + coords +
    '">🧭 用 Google 地圖開 ›</a>' +
    '<span class="walk-map-wrap hidden">' +
    '<span class="walk-map-labels"><b>🟢 ' + escHtml(fromLabel) +
    '</b> → <b>🟠 ' + escHtml(toLabel) + '</b> · 步行約 ' + dist +
    ' 米</span>' +
    '<span class="walk-map"></span>' +
    '<button type="button" class="btn small walk-popup-btn" ' +
    'data-walk-popup="' + coords + '" data-walk-from="' +
    escHtml(fromLabel) + '" data-walk-to="' + escHtml(toLabel) +
    '" data-walk-dist="' + dist + '">🔍 放大</button>' +
    '<span class="hint walk-map-note">' +
    '虛線係直線近似，實際街道點行睇 Google 步行導航。' + mapProviderNote() +
    '</span></span>';
}
/* v2.84: the 2-3 stops before the alighting stop, so riders can
   recognise their stop coming up even when stop names differ
   between operators. Excludes the boarding stop. */
function alightPrevStopNames(leg, count) {
  const stops = routeStops(leg.route);
  const out = [];
  const start = Math.max(leg.boardPos + 1,
    leg.alightPos - (count || 3));
  for (let pos = start; pos < leg.alightPos; pos++)
    out.push(stopName(stops[pos]));
  return out;
}
/* v2.44 pure helpers */
const SHARE_APP_URL = 'https://ricelee1106-create.github.io/hk-transport/';
function shareAppText(lang, includeUrl) {
  lang = lang || (typeof curLang === 'function' ? curLang() : 'tc');
  /* navigator.share appends its url field (WhatsApp etc.), so the
     native-share text omits the URL to avoid showing it twice.
     Clipboard fallback keeps exactly one copy in the text. */
  const urlLine = includeUrl === false ? '' : SHARE_APP_URL + '\n';
  if (lang === 'en')
    return '🚌 Mai Dang Che (Hong Kong Transport) — one site for KMB, Citybus, MTR and green minibuses: live waiting times, journey planning, fares and traffic. Free, no login, no ads, works on iPhone and Android.\n' +
      urlLine + 'Made by an ordinary Hong Konger for everyone.';
  if (lang === 'sc')
    return '🚌 米等车 — 一个网站查齐九巴、城巴、港铁和绿色小巴：实时等候时间、行程规划、车费和路面交通。免费、不用登录、没有广告，iPhone 和 Android 都用得。\n' +
      urlLine + '由一个普通香港人自己研发，方便大众的交通网站。';
  return '🚌 米等車 — 一個網站查齊九巴、城巴、港鐵同綠色小巴：即時等候時間、行程規劃、車費同路面交通。免費、唔使登入、冇廣告，iPhone 同 Android 都用得。\n' +
    urlLine + '由一個普通香港人自己研發，方便大眾嘅交通網站。';
}
function severeWeatherItems(weather) {
  const names = ((weather && weather.warnings) || []).map(w => w.name || '');
  return names.filter(n =>
    /八號|九號|十號|黑色暴雨|紅色暴雨|山泥傾瀉|海嘯|強烈季候風/.test(n) &&
    !/一號|三號/.test(n));
}
/* v3.08: severe alert collapse. Identity = the set of active
   severe items; collapsed state is remembered for that exact
   set on that day only, so a new or escalated alert (different
   set) always re-expands for safety. */
function severeAlertKey(wx, severe) {
  const a = (wx || []).slice().sort().map(n => 'wx:' + n);
  const b = (severe || []).map(d =>
    'd:' + (d.id || '') + '|' + (d.title || '')).sort();
  return a.concat(b).join('\n');
}
function severeAlertCollapsed(key, stored, today) {
  return !!(key && stored && stored.key === key &&
    stored.day === today);
}
/* v2.73 proactive home prompt: rain / congestion only, silent
   otherwise. Severe weather/incidents already have the red alert,
   so they are not repeated here. Planned TD notices excluded. */
function proactivePromptItems(weather, disruptions, local) {
  const items = [];
  if (rainActive(weather, local) && !severeWeatherItems(weather).length)
    items.push({ kind: 'rain',
      title: '🌧 落雨提示：早啲出門',
      detail: '天文台資料顯示現時落雨／有雨警告，路面可能濕滑、車程可能耐啲。帶遮，早少少出門，搭法會優先少步行同港鐵。' });
  const traffic = (disruptions || []).filter(d =>
    d && d.id && !d.id.startsWith('td-notice-') &&
    (d.severity || 1) < 2 &&
    (d.id.startsWith('td-news-') || d.id.startsWith('mtr-delay-')));
  if (traffic.length)
    items.push({ kind: 'traffic',
      title: '🚗 交通提示：可能塞車／延誤，早啲出門',
      detail: '現時有 ' + traffic.length +
        ' 則交通／服務延誤消息，車程可能耐過平時。預鬆少少時間，或者㩒下面搵替代搭法。' });
  return items;
}
function searchStations(query, modes, limit) {
  const q = (query || '').trim();
  if (q.length < 2 || !DATA) return [];
  const byKey = new Map();
  DATA.stops.forEach((s, i) => {
    if (!s[2] || !s[2].includes(q)) return;
    if (modes && !modes.has(s[0])) return;
    const key = s[0] + '|' + s[2];
    const cur = byKey.get(key);
    const routeCount = (stopRoutes[i] || []).length;
    if (!cur || routeCount > cur.routes)
      byKey.set(key, { stop: i, name: s[2], mode: s[0],
        routes: routeCount, exact: s[2] === q });
  });
  return [...byKey.values()]
    .sort((a, b) => (b.exact - a.exact) || b.routes - a.routes)
    .slice(0, limit || 6);
}
function stationRouteList(stopIdx) {
  const name = stopName(stopIdx), mode = stopMode(stopIdx);
  const stopIdxs = mode === 3
    ? DATA.stops.map((s, i) => i).filter(i =>
        DATA.stops[i][0] === 3 && DATA.stops[i][2] === name)
    : [stopIdx];
  const seen = new Set(), out = [];
  stopIdxs.forEach(si => {
    (stopRoutes[si] || []).forEach(([r, pos]) => {
      if (pos >= routeStops(r).length - 1 && routeStops(r).length > 1)
        return; // terminus arrival only
      const key = r + ':' + pos;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ route: r, stop: si, pos });
    });
  });
  out.sort((a, b) => routeMode(a.route) - routeMode(b.route) ||
    String(routeCode(a.route)).localeCompare(
      String(routeCode(b.route)), 'en', { numeric: true }));
  return out;
}
/* --- v3.19 item 9: 收藏備份／還原 (pure) ---
   Export/import favourites, saved destinations, favourite
   journeys, custom groups, home/work and settings as a
   downloadable JSON file or a copyable text code. Deliberately
   EXCLUDED: GPS/manual centre, payment data (none is stored),
   trip/fare log, recent journeys and place history — the UI
   says so plainly. Everything stays on the user's devices;
   nothing is uploaded. Import validates shape, caps sizes,
   whitelists setting values and HK-range coordinates, and
   offers merge (keep mine, add theirs) vs replace. */
const BACKUP_KIND = 'mai-dang-che-backup';
const BACKUP_SETTING_KEYS = ['theme', 'lang', 'fontSize', 'verseOff',
  'accessMode', 'fareType', 'sortMode', 'jModePref', 'leadMin',
  'rainBoost', 'commuteOff', 'smartSuggestOff', 'getOffVibrate',
  'routeSearchMode', 'dataAutoCheck', 'nightSafety', 'mapOpenMode',
  'basemapProvider'];
const BACKUP_SETTING_VALUES = {
  lang: ['tc', 'sc', 'en'],
  fontSize: ['standard', 'large', 'xl'],
  verseOff: ['0', '1'], accessMode: ['0', '1'],
  fareType: ['adult', 'child', 'concession'],
  sortMode: ['fast', 'cheap', 'walk', 'transfer', 'access'],
  jModePref: ['all', 'direct', 'mtr', 'road'],
  leadMin: ['5', '10', '15', '20'],
  rainBoost: ['0', '1'], commuteOff: ['0', '1'],
  smartSuggestOff: ['0', '1'], getOffVibrate: ['0', '1'],
  routeSearchMode: ['code', 'text'], dataAutoCheck: ['0', '1'],
  nightSafety: ['on', 'off', ''],
  mapOpenMode: ['inapp', 'google'],
  basemapProvider: ['osm', 'landsd']
};
function backupCleanStr(v, max) {
  return typeof v === 'string' ? v.trim().slice(0, max || 120) : '';
}
function backupCleanPlace(p) {
  if (!p || typeof p !== 'object') return null;
  const lat = Number(p.lat), lng = Number(p.lng);
  const name = backupCleanStr(p.name, 120);
  if (!name || !isFinite(lat) || !isFinite(lng) ||
      lat < 22.0 || lat > 22.7 || lng < 113.7 || lng > 114.6)
    return null;
  const out = { name, lat, lng };
  const nameEn = backupCleanStr(p.nameEn, 120);
  if (nameEn) out.nameEn = nameEn;
  return out;
}
function backupCleanSettings(s) {
  const out = {};
  if (!s || typeof s !== 'object') return out;
  for (const k of BACKUP_SETTING_KEYS) {
    if (s[k] == null) continue;
    const v = String(s[k]);
    if (k === 'theme') {
      if (/^[a-z]{3,20}$/.test(v)) out[k] = v;
    } else if ((BACKUP_SETTING_VALUES[k] || []).includes(v)) out[k] = v;
  }
  return out;
}
function backupCleanData(d) {
  const src = (d && typeof d === 'object') ? d : {};
  const favourites = (Array.isArray(src.favourites)
    ? src.favourites : []).slice(0, 300).map(f => {
      if (!f || typeof f !== 'object') return null;
      const key = backupCleanStr(f.key, 200);
      if (!key) return null;
      return { key,
        mode: [0, 1, 2, 3, 4].includes(Number(f.mode)) ? Number(f.mode) : 0,
        code: backupCleanStr(f.code, 20),
        dest: backupCleanStr(f.dest, 80),
        stopName: backupCleanStr(f.stopName, 80),
        pos: Math.max(0, Math.min(500, Number(f.pos) || 0)),
        stopId: backupCleanStr(f.stopId, 60),
        group: backupCleanStr(f.group, 60),
        ord: Number(f.ord) || 0 };
    }).filter(Boolean);
  const favDestinations = (Array.isArray(src.favDestinations)
    ? src.favDestinations : []).slice(0, 100).map(x => {
      if (!x || typeof x !== 'object') return null;
      const place = backupCleanPlace(x.place);
      const label = backupCleanStr(x.label, 60);
      if (!place || !label) return null;
      return { id: backupCleanStr(x.id, 60) ||
                 'd' + Math.abs(place.lat * 1e5 | 0) + '-' +
                 Math.abs(place.lng * 1e5 | 0),
        kind: ['home', 'work'].includes(x.kind) ? x.kind : '',
        label, icon: backupCleanStr(x.icon, 8) || '⭐',
        uses: Math.max(0, Number(x.uses) || 0),
        seq: Number(x.seq) || 0, place,
        group: backupCleanStr(x.group, 60),
        ord: Number(x.ord) || 0 };
    }).filter(Boolean);
  const favGroups = (Array.isArray(src.favGroups)
    ? src.favGroups : []).slice(0, 50).map(g => {
      if (!g || typeof g !== 'object') return null;
      const id = backupCleanStr(g.id, 60);
      const name = backupCleanStr(g.name, 40);
      return id && name ? { id, name } : null;
    }).filter(Boolean);
  const favJourneys = (Array.isArray(src.favJourneys)
    ? src.favJourneys : []).slice(0, 100).map(j => {
      if (!j || typeof j !== 'object') return null;
      const from = backupCleanPlace(j.from);
      const to = backupCleanPlace(j.to);
      return from && to ? { from, to,
        at: Number(j.at) || 0 } : null;
    }).filter(Boolean);
  const savedPlaces = {};
  if (src.savedPlaces && typeof src.savedPlaces === 'object') {
    for (const k of ['home', 'work']) {
      const p = backupCleanPlace(src.savedPlaces[k]);
      if (p) savedPlaces[k] = p;
    }
  }
  return { favourites, favDestinations, favGroups, favJourneys,
           savedPlaces, settings: backupCleanSettings(src.settings) };
}
function buildBackup(data, nowMs) {
  return { app: 'mai-dang-che', kind: BACKUP_KIND, version: 1,
    appVersion: APP_VERSION,
    exportedAt: new Date(nowMs == null ? Date.now() : nowMs)
      .toISOString(),
    data: backupCleanData(data) };
}
function backupChecksum(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++)
    h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
const B64_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function utf8ToB64Url(text) {
  const bytes = unescape(encodeURIComponent(text));
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes.charCodeAt(i);
    const b = i + 1 < bytes.length ? bytes.charCodeAt(i + 1) : 0;
    const c = i + 2 < bytes.length ? bytes.charCodeAt(i + 2) : 0;
    out += B64_CHARS[a >> 2] + B64_CHARS[((a & 3) << 4) | (b >> 4)] +
      (i + 1 < bytes.length
        ? B64_CHARS[((b & 15) << 2) | (c >> 6)] : '=') +
      (i + 2 < bytes.length ? B64_CHARS[c & 63] : '=');
  }
  return out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64UrlToUtf8(code) {
  const s = String(code).replace(/-/g, '+').replace(/_/g, '/');
  let bytes = '';
  let buf = 0, bits = 0;
  for (const ch of s) {
    const v = B64_CHARS.indexOf(ch);
    if (v < 0) throw new Error('bad-code');
    buf = (buf << 6) | v; bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes += String.fromCharCode((buf >> bits) & 255);
    }
  }
  return decodeURIComponent(escape(bytes));
}
function backupToCode(backup) {
  const body = utf8ToB64Url(JSON.stringify(backup));
  return 'MDC1.' + body + '.' + backupChecksum(body);
}
/* Accepts the text code OR raw backup JSON (file contents).
   Returns {ok:true, backup} or {ok:false, error} where error is
   'empty' | 'bad-code' | 'bad-checksum' | 'bad-shape'. */
function parseBackupInput(text) {
  const raw = String(text || '').trim();
  if (!raw) return { ok: false, error: 'empty' };
  let obj = null;
  if (raw.startsWith('{')) {
    try { obj = JSON.parse(raw); }
    catch (e) { return { ok: false, error: 'bad-code' }; }
  } else {
    const m = raw.replace(/\s+/g, '')
      .match(/^MDC1\.([A-Za-z0-9_-]+)\.([a-z0-9]+)$/);
    if (!m) return { ok: false, error: 'bad-code' };
    if (backupChecksum(m[1]) !== m[2])
      return { ok: false, error: 'bad-checksum' };
    try { obj = JSON.parse(b64UrlToUtf8(m[1])); }
    catch (e) { return { ok: false, error: 'bad-code' }; }
  }
  if (!obj || obj.kind !== BACKUP_KIND || !obj.data ||
      typeof obj.data !== 'object')
    return { ok: false, error: 'bad-shape' };
  return { ok: true, backup: { app: 'mai-dang-che',
    kind: BACKUP_KIND, version: 1,
    appVersion: backupCleanStr(obj.appVersion, 20),
    exportedAt: backupCleanStr(obj.exportedAt, 40),
    data: backupCleanData(obj.data) } };
}
function backupCounts(data) {
  const d = backupCleanData(data);
  return { favourites: d.favourites.length,
    destinations: d.favDestinations.length,
    groups: d.favGroups.length,
    journeys: d.favJourneys.length,
    settings: Object.keys(d.settings).length };
}
/* Merge: keep current, add imported items not already present
   (favourites by key, destinations by kind or label+place,
   groups by id/name with reference remapping, journeys by
   from/to, home/work only into empty slots, settings only
   where currently unset). Replace: imported sections win
   wholesale. Pure — inputs are not mutated. */
function mergeBackup(current, imported, mode) {
  const cur = backupCleanData(current);
  const imp = backupCleanData(imported);
  if (mode === 'replace') return imp;
  const groupRemap = {};
  const groups = [...cur.favGroups];
  for (const g of imp.favGroups) {
    const byId = groups.find(x => x.id === g.id);
    const byName = groups.find(x => x.name === g.name);
    if (byId) continue;
    if (byName) { groupRemap[g.id] = byName.id; continue; }
    groups.push(g);
  }
  const remap = id => groupRemap[id] || id || '';
  const favKeys = new Set(cur.favourites.map(f => f.key));
  const favourites = [...cur.favourites,
    ...imp.favourites.filter(f => !favKeys.has(f.key))
      .map(f => ({ ...f, group: remap(f.group) }))];
  const destKey = d => d.kind
    ? 'kind:' + d.kind
    : d.label + '|' + d.place.lat.toFixed(4) + ',' +
      d.place.lng.toFixed(4);
  const destKeys = new Set(cur.favDestinations.map(destKey));
  const destIds = new Set(cur.favDestinations.map(d => d.id));
  const favDestinations = [...cur.favDestinations];
  for (const d of imp.favDestinations) {
    if (destKeys.has(destKey(d))) continue;
    const copy = { ...d, group: remap(d.group) };
    if (destIds.has(copy.id)) copy.id = copy.id + '-imp';
    destIds.add(copy.id);
    favDestinations.push(copy);
  }
  const journeyKey = j => j.from.name + '>' + j.to.name + '|' +
    j.from.lat.toFixed(4) + ',' + j.to.lat.toFixed(4);
  const journeyKeys = new Set(cur.favJourneys.map(journeyKey));
  const favJourneys = [...cur.favJourneys,
    ...imp.favJourneys.filter(j => !journeyKeys.has(journeyKey(j)))];
  const savedPlaces = { ...imp.savedPlaces, ...cur.savedPlaces };
  const settings = { ...imp.settings, ...cur.settings };
  return { favourites, favDestinations, favGroups: groups,
           favJourneys, savedPlaces, settings };
}
const BACKUP_STRINGS = {
  tc: { title: '💾 收藏備份／還原',
    intro: '將收藏路線、收藏目的地、收藏行程、分組同設定（主題／語言／字體／經文／無障礙等）備份做一個檔案或者一段文字碼，換機或者重裝之後貼返入嚟就還原到。唔包括 GPS 位置、付款資料、車費月結記錄同搜尋歷史。備份只喺你手上，唔會上傳。',
    exportFile: '⬇️ 下載備份檔案', exportCode: '📋 複製備份碼',
    shareCode: '📤 分享備份碼',
    counts: c => '而家有：收藏路線 ' + c.favourites + ' 條、收藏目的地 ' +
      c.destinations + ' 個、分組 ' + c.groups + ' 個、收藏行程 ' +
      c.journeys + ' 個、設定 ' + c.settings + ' 項。',
    importHead: '還原：貼上備份碼（或者揀備份檔案）',
    importPlaceholder: '貼上 MDC1. 開頭嘅備份碼…',
    importFile: '📁 揀備份檔案', merge: '合併（保留而家嘅，加埋備份嘅）',
    replace: '取代（用備份完全取代而家嘅收藏同設定）',
    doImport: '還原', copied: '備份碼已複製，貼去記事簿或者傳俾自己保存。',
    downloaded: '備份檔案已下載，請保存好。',
    imported: (m, c) => '還原完成（' + (m === 'replace' ? '取代' : '合併') +
      '）：收藏路線 ' + c.favourites + ' 條、收藏目的地 ' +
      c.destinations + ' 個、分組 ' + c.groups + ' 個。',
    errEmpty: '未貼上備份碼。',
    errBad: '備份碼唔正確，唔係米等車備份碼，請檢查有冇貼漏或者貼錯。',
    errChecksum: '備份碼損壞或者唔完整（校驗唔通過），請重新複製完整備份碼再試。',
    errShape: '呢段文字唔係米等車備份，冇還原任何嘢。',
    appFileNote: 'App 版下載檔案可能唔支援，請用「複製／分享備份碼」保存；還原就貼返備份碼。' },
  sc: { title: '💾 收藏备份／还原',
    intro: '将收藏路线、收藏目的地、收藏行程、分组和设置（主题／语言／字体／经文／无障碍等）备份成一个档案或者一段文字码，换机或者重装之后贴回来就还原到。不包括 GPS 位置、付款资料、车费月结记录和搜寻历史。备份只在你手上，不会上传。',
    exportFile: '⬇️ 下载备份档案', exportCode: '📋 复制备份码',
    shareCode: '📤 分享备份码',
    counts: c => '现在有：收藏路线 ' + c.favourites + ' 条、收藏目的地 ' +
      c.destinations + ' 个、分组 ' + c.groups + ' 个、收藏行程 ' +
      c.journeys + ' 个、设置 ' + c.settings + ' 项。',
    importHead: '还原：贴上备份码（或者选备份档案）',
    importPlaceholder: '贴上 MDC1. 开头的备份码…',
    importFile: '📁 选备份档案', merge: '合并（保留现在的，加上备份的）',
    replace: '取代（用备份完全取代现在的收藏和设置）',
    doImport: '还原', copied: '备份码已复制，贴去记事簿或者传给自己保存。',
    downloaded: '备份档案已下载，请保存好。',
    imported: (m, c) => '还原完成（' + (m === 'replace' ? '取代' : '合并') +
      '）：收藏路线 ' + c.favourites + ' 条、收藏目的地 ' +
      c.destinations + ' 个、分组 ' + c.groups + ' 个。',
    errEmpty: '未贴上备份码。',
    errBad: '备份码不正确，不是米等车备份码，请检查有没有贴漏或者贴错。',
    errChecksum: '备份码损坏或者不完整（校验不通过），请重新复制完整备份码再试。',
    errShape: '这段文字不是米等车备份，没有还原任何东西。',
    appFileNote: 'App 版下载档案可能不支援，请用「复制／分享备份码」保存；还原就贴回备份码。' },
  en: { title: '💾 Backup & restore favourites',
    intro: 'Back up favourite routes, saved destinations, saved journeys, groups and settings (theme, language, font size, verse, accessibility and more) as a file or a text code, then paste it back after changing phones or reinstalling. GPS location, payment data, the fare log and search history are NOT included. The backup stays with you — nothing is uploaded.',
    exportFile: '⬇️ Download backup file', exportCode: '📋 Copy backup code',
    shareCode: '📤 Share backup code',
    counts: c => 'You have: ' + c.favourites + ' favourite routes, ' +
      c.destinations + ' saved destinations, ' + c.groups +
      ' groups, ' + c.journeys + ' saved journeys, ' +
      c.settings + ' settings.',
    importHead: 'Restore: paste a backup code (or choose a backup file)',
    importPlaceholder: 'Paste a backup code starting with MDC1.…',
    importFile: '📁 Choose backup file',
    merge: 'Merge (keep mine, add the backup)',
    replace: 'Replace (backup replaces my favourites and settings)',
    doImport: 'Restore',
    copied: 'Backup code copied — paste it into notes or send it to yourself.',
    downloaded: 'Backup file downloaded — keep it safe.',
    imported: (m, c) => 'Restore done (' +
      (m === 'replace' ? 'replace' : 'merge') + '): ' +
      c.favourites + ' favourite routes, ' + c.destinations +
      ' saved destinations, ' + c.groups + ' groups.',
    errEmpty: 'No backup code pasted yet.',
    errBad: 'That is not a valid Mai Dang Che backup code — check nothing was missed or mistyped.',
    errChecksum: 'The backup code is damaged or incomplete (checksum failed) — copy the whole code again and retry.',
    errShape: 'That text is not a Mai Dang Che backup — nothing was restored.',
    appFileNote: 'File download may not work in the app — use Copy/Share backup code to save, and paste the code to restore.' }
};

/* --- v3.19 item 14: 一鍵截圖求助 (pure) ---
   A help card image + text a user can send to family or the
   developer: app version, current screen, last journey/route
   summary, feedback email. Personal location is included ONLY
   when the user explicitly ticks the opt-in box. */
const HELP_TAB_NAMES = {
  tc: { journey: '去邊度（查搭法）', nearby: '附近', routes: '查路線',
        favs: '收藏', settings: '設定' },
  sc: { journey: '去哪里（查路线）', nearby: '附近', routes: '查路线',
        favs: '收藏', settings: '设置' },
  en: { journey: 'Journey planner', nearby: 'Nearby',
        routes: 'Route search', favs: 'Favourites',
        settings: 'Settings' }
};
const HELP_STRINGS = {
  tc: { title: '🆘 一鍵截圖求助',
    intro: '㩒一個掣，生成一張求助圖加一段文字，經系統分享俾家人或者開發者。入面有 App 版本、你而家喺邊一頁、最近查嘅搭法／路線，同意見電郵。預設唔包括你嘅位置；要俾家人知你喺邊，先剔下面個格。',
    includeLoc: '包括我而家位置（只會喺今次分享入面，唔會儲存）',
    go: '🆘 生成求助圖同文字分享',
    head: '🆘 米等車求助', version: 'App 版本：v', screen: '而家畫面：',
    journey: '最近搭法：', route: '最近路線：', time: '時間：',
    email: '意見電郵：', none: '（未查搭法）',
    loc: '我而家位置：', locLink: '地圖連結：',
    locating: '偵測緊位置…（只會加喺今次求助入面）',
    locFail: '偵測唔到位置，求助圖照樣生成，冇包括位置。',
    done: '已生成求助圖，可以分享俾家人或者開發者。',
    copied: '求助文字已複製，可以貼去 WhatsApp 或者電郵。' },
  sc: { title: '🆘 一键截图求助',
    intro: '点一个按钮，生成一张求助图加一段文字，经系统分享给家人或者开发者。里面有 App 版本、你现在在哪一页、最近查的路线，和意见电邮。默认不包括你的位置；要给家人知你在哪里，先勾下面个格。',
    includeLoc: '包括我现在位置（只会在今次分享里面，不会储存）',
    go: '🆘 生成求助图和文字分享',
    head: '🆘 米等车求助', version: 'App 版本：v', screen: '现在画面：',
    journey: '最近路线：', route: '最近路线：', time: '时间：',
    email: '意见电邮：', none: '（未查路线）',
    loc: '我现在位置：', locLink: '地图链接：',
    locating: '侦测紧位置…（只会加在今次求助里面）',
    locFail: '侦测不到位置，求助图照样生成，没有包括位置。',
    done: '已生成求助图，可以分享给家人或者开发者。',
    copied: '求助文字已复制，可以贴去 WhatsApp 或者电邮。' },
  en: { title: '🆘 One-tap help card',
    intro: 'One tap makes a help image plus text to share with family or the developer: app version, which screen you are on, your last journey/route, and the feedback email. Your location is NOT included by default — tick the box below only if you want family to see where you are.',
    includeLoc: 'Include my current location (this share only, never stored)',
    go: '🆘 Create help image & text to share',
    head: '🆘 Mai Dang Che help', version: 'App version: v',
    screen: 'Current screen: ', journey: 'Last journey: ',
    route: 'Last route: ', time: 'Time: ',
    email: 'Feedback email: ', none: '(no journey searched yet)',
    loc: 'My location: ', locLink: 'Map link: ',
    locating: 'Detecting location… (added to this help card only)',
    locFail: 'Location unavailable — help card created without it.',
    done: 'Help image created — share it with family or the developer.',
    copied: 'Help text copied — paste it into WhatsApp or email.' }
};
function helpCardData(opts) {
  const o = opts || {};
  const lang = ['tc', 'sc', 'en'].includes(o.lang) ? o.lang : 'tc';
  const L = HELP_STRINGS[lang];
  const nowMs = o.nowMs == null ? Date.now() : o.nowMs;
  const d = new Date(nowMs);
  const pad = n => String(n).padStart(2, '0');
  const timeText = d.getFullYear() + '-' + pad(d.getMonth() + 1) +
    '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' +
    pad(d.getMinutes());
  const lines = [
    L.version + (o.version || APP_VERSION),
    L.screen + ((HELP_TAB_NAMES[lang] || {})[o.tab] || o.tab || '-'),
    L.time + timeText
  ];
  if (o.journey) lines.push(L.journey + o.journey);
  else if (o.route) lines.push(L.route + o.route);
  else lines.push(L.journey + L.none);
  if (o.location && o.location.lat != null)
    lines.push(L.loc + Number(o.location.lat).toFixed(5) + ', ' +
      Number(o.location.lng).toFixed(5));
  lines.push(L.email + FEEDBACK_EMAIL);
  return { lang, head: L.head, lines, timeText,
    location: o.location && o.location.lat != null
      ? { lat: o.location.lat, lng: o.location.lng } : null };
}
function helpShareText(data) {
  const L = HELP_STRINGS[data.lang] || HELP_STRINGS.tc;
  let text = data.head + '\n' + data.lines.join('\n');
  if (data.location)
    text += '\n' + L.locLink + 'https://www.google.com/maps?q=' +
      data.location.lat + ',' + data.location.lng;
  text += '\n' + SHARE_SITE_URL;
  return text;
}

/* --- v3.19 item 15: 新用戶導覽 (pure) ---
   Three large-text steps on first open only. Returning users
   (any favourites/destinations/history/settings already on the
   device) never see it and are never blocked. Replay lives in
   Settings. */
const TOUR_STEPS = {
  tc: [
    { icon: '🧭', title: '查車：去邊度？',
      body: '喺「去邊度」入目的地，或者㩒「📍 我附近有咩車」，即刻睇到巴士、港鐵、小巴點搭、幾耐到、車費幾多。唔使登入，冇廣告。' },
    { icon: '⭐', title: '收藏：常用一㩒就查',
      body: '將屋企、公司同常用路線加入收藏，之後喺首頁一㩒「返屋企／返工」就自動偵測位置查搭法，唔使再入過。' },
    { icon: '📣', title: '分享：俾家人朋友',
      body: '查好搭法可以一㩒分享俾家人，連圖帶文字；覺得好用，喺設定分享俾朋友一齊查車。' }
  ],
  sc: [
    { icon: '🧭', title: '查车：去哪里？',
      body: '在「去哪里」入目的地，或者点「📍 我附近有什么车」，即刻看到巴士、港铁、小巴怎么乘、多久到、车费多少。不用登入，没有广告。' },
    { icon: '⭐', title: '收藏：常用一点就查',
      body: '将家里、公司和常用路线加入收藏，之后在首页一点「回家／上班」就自动侦测位置查路线，不用再入过。' },
    { icon: '📣', title: '分享：给家人朋友',
      body: '查好路线可以一点分享给家人，连图带文字；觉得好用，在设置分享给朋友一起查车。' }
  ],
  en: [
    { icon: '🧭', title: 'Find your ride',
      body: 'Enter a destination in Journey, or tap “📍 Buses near me” to see bus, MTR and minibus options with times and fares. No login, no ads.' },
    { icon: '⭐', title: 'Favourites: one tap',
      body: 'Save home, work and your usual routes. Then one tap on Home/Work detects where you are and plans the journey — no typing again.' },
    { icon: '📣', title: 'Share with family',
      body: 'Share a journey with family in one tap, image and text together. If it helps you, share the app with friends from Settings.' }
  ]
};
const TOUR_STRINGS = {
  tc: { skip: '跳過', next: '下一步', done: '開始用', step: (a, b) =>
          '第 ' + a + '／' + b + ' 步', replay: '🎓 重溫新用戶導覽',
        replayHint: '三步睇晒點查車、收藏同分享，大字版，隨時可以跳過。' },
  sc: { skip: '跳过', next: '下一步', done: '开始用', step: (a, b) =>
          '第 ' + a + '／' + b + ' 步', replay: '🎓 重温新用户导览',
        replayHint: '三步看完怎么查车、收藏和分享，大字版，随时可以跳过。' },
  en: { skip: 'Skip', next: 'Next', done: 'Start', step: (a, b) =>
          'Step ' + a + ' of ' + b, replay: '🎓 Replay the new-user tour',
        replayHint: 'Three large-text steps: find a ride, favourites, sharing. Skippable any time.' }
};
function shouldShowTour(evidence) {
  const e = evidence || {};
  if (e.tourSeen) return false;
  /* Any sign of a returning user: never block them. */
  if (e.hasFavourites || e.hasDestinations || e.hasRecents ||
      e.hasHistory || e.hasSettings) return false;
  return true;
}

/* --- v3.20 item 10: 深夜安全搭法 (pure) ---
   Night-safety preference: major/interchange stations and
   shorter walking legs rank first. Honest limits, said in the
   UI: there is NO street-lighting data — this is an estimate
   from station type + walking distance only. The faster
   option is never hidden: guarantees (direct / MTR / feeder)
   still apply, the fastest card is labelled ⚡ 最快， and the
   safety-preferred card carries 🌙 深夜安全. Ordering rule:
   safety-first only while the toggle is on (or auto-suggested
   22:00-06:00 and accepted); off = shortest-first as before. */
function isNightHours(ms) {
  const h = new Date(ms == null ? Date.now() : ms).getHours();
  return h >= 22 || h < 6;
}
/* stored: 'on' | 'off' | '' (unset = auto-suggest at night) */
function nightSafetyState(stored, ms) {
  const night = isNightHours(ms);
  return { on: stored === 'on', night,
    suggest: stored !== 'on' && stored !== 'off' && night };
}
function nightSafetyInfo(option) {
  if (!option || option._walkOnly || !option.legs.length) {
    const walkM = option ? Math.round(option._walkDist ||
      optionWalkM(option)) : 0;
    return { score: -1000 - walkM, walkM, maxWalkM: walkM,
      mtrLegs: 0, interchangeStops: 0, transfers: 0,
      label: '🌙 步行直達（深夜留意路面）' };
  }
  const walkM = Math.round(optionWalkM(option));
  const maxWalkM = Math.round(Math.max(option.walk1 || 0,
    option.transferWalk || 0, option.walk2 || 0));
  let mtrLegs = 0, interchangeStops = 0;
  const linesByStation = (typeof DATA !== 'undefined' && DATA)
    ? mtrLinesByStation() : null;
  for (const leg of option.legs) {
    if (routeMode(leg.route) !== 3) continue;
    mtrLegs++;
    if (linesByStation) {
      for (const stopIdx of [leg.boardStop, leg.alightStop]) {
        const lines = linesByStation.get(stopName(stopIdx)) || [];
        if (lines.length > 1) interchangeStops++;
      }
    }
  }
  const transfers = option.legs.length - 1;
  /* Higher = safer-feeling at night: MTR + interchange stations
     up, total walk + longest single walk + transfers down. */
  const score = mtrLegs * 120 + interchangeStops * 45 -
    walkM * 0.35 - maxWalkM * 0.55 - transfers * 35;
  const label = mtrLegs
    ? '🌙 深夜安全：港鐵' +
      (interchangeStops ? '轉車大站' : '站') +
      '＋步行約 ' + walkM + ' 米'
    : '🌙 深夜安全：步行約 ' + walkM + ' 米（最長一段約 ' +
      maxWalkM + ' 米）';
  return { score, walkM, maxWalkM, mtrLegs, interchangeStops,
    transfers, label };
}
/* Mark _nightPick (best safety score among sensible running
   options) and _fastestOverall; returns {night, fastest}. */
function markNightPicks(options) {
  const pool = (options || []).filter(o => o && !o._absurdWalk &&
    o._serviceNow !== false);
  let night = null, fastest = null;
  for (const o of pool) {
    if (!fastest || o.total < fastest.total) fastest = o;
    if (o._walkOnly && !o._walkFirst) continue;
    if (!night ||
        nightSafetyInfo(o).score > nightSafetyInfo(night).score)
      night = o;
  }
  (options || []).forEach(o => {
    o._nightPick = o === night;
    o._fastestOverall = o === fastest;
  });
  return { night, fastest };
}
const NIGHT_STRINGS = {
  tc: { title: '🌙 深夜安全搭法',
    toggle: '深夜安全模式（夜晚優先大站／短步行）',
    intro: '開咗之後，搭法會優先排港鐵轉車大站同其他大站、步行路段較短嘅選擇，卡面有「🌙 深夜安全」標籤；最快嗰個照樣顯示並標明「⚡ 最快」，唔會收埋。老實講：我哋冇街燈／路面照明資料，呢個只係按車站類型同步行距離嘅估計，唔代表條路一定光或者安全，請以現場環境為準。夜晚 10 點至朝早 6 點會自動建議開，你可以隨時關。',
    suggest: '🌙 而家係深夜，要唔要開「深夜安全搭法」？優先大站同短步行，最快嗰個照樣顯示。',
    suggestOn: '開深夜安全', suggestOff: '唔使，照最快排',
    banner: '🌙 深夜安全模式開咗：優先大站／短步行（按車站類型同步行距離估計，冇街燈資料）；⚡ 最快嗰個照樣喺度，冇收埋。',
    badge: '🌙 深夜安全', fastest: '⚡ 最快' },
  sc: { title: '🌙 深夜安全路线',
    toggle: '深夜安全模式（夜晚优先大站／短步行）',
    intro: '开了之后，路线会优先排港铁转车大站和其他大站、步行路段较短的选择，卡面有「🌙 深夜安全」标签；最快那个照样显示并标明「⚡ 最快」，不会收起。老实讲：我们没有街灯／路面照明资料，这个只是按车站类型和步行距离的估计，不代表条路一定光或者安全，请以现场环境为准。夜晚 10 点至早上 6 点会自动建议开，你可以随时关。',
    suggest: '🌙 现在是深夜，要不要开「深夜安全路线」？优先大站和短步行，最快那个照样显示。',
    suggestOn: '开深夜安全', suggestOff: '不用，照最快排',
    banner: '🌙 深夜安全模式开了：优先大站／短步行（按车站类型和步行距离估计，没有街灯资料）；⚡ 最快那个照样在这里，没有收起。',
    badge: '🌙 深夜安全', fastest: '⚡ 最快' },
  en: { title: '🌙 Night-safety journeys',
    toggle: 'Night-safety mode (major stations / shorter walks at night)',
    intro: 'When on, journeys prefer MTR interchange and other major stations with shorter walking legs, labelled “🌙 Night safety”. The fastest option is still shown and labelled “⚡ Fastest” — never hidden. Honestly: we have no street-lighting data, so this is an estimate from station type and walking distance only; it does not promise a lit or safe street — judge conditions on the spot. Suggested automatically 10pm–6am; turn it off any time.',
    suggest: '🌙 It is late — turn on Night-safety journeys? Major stations and shorter walks first; the fastest option stays visible.',
    suggestOn: 'Turn on night safety', suggestOff: 'No, fastest first',
    banner: '🌙 Night-safety mode on: major stations / shorter walks first (estimated from station type and walking distance — no lighting data). The ⚡ fastest option is still here, never hidden.',
    badge: '🌙 Night safety', fastest: '⚡ Fastest' }
};

/* --- v3.20 item 11: 機場／口岸專頁 (pure) ---
   Four gateways; tap = journey from current location (origin
   detected fresh, destination fixed — never the reverse).
   Last-train notes come from the existing frequency data and
   are labelled estimates. Border opening hours are NOT
   invented: notes tell users to check the Immigration
   Department / operator for the day. */
const GATEWAYS = [
  { key: 'airport', icon: '✈️',
    name: '香港國際機場', nameSc: '香港国际机场',
    nameEn: 'Hong Kong International Airport',
    lat: 22.31617, lng: 113.93595, station: '機場站',
    note: {
      tc: '機場快綫直達機場站；巴士 A 線同 E 線都到。去機場請按航空公司建議預早到達，尾班時間係按班次頻率估計，出發前請核對港鐵公布。',
      sc: '机场快线直达机场站；巴士 A 线和 E 线都到。去机场请按航空公司建议预早到达，末班时间是按班次频率估计，出发前请核对港铁公布。',
      en: 'Airport Express runs direct to Airport Station; A- and E-route buses also serve the airport. Arrive as early as your airline advises. Last-train times are frequency estimates — check MTR announcements before leaving.' } },
  { key: 'lohu', icon: '🚆',
    name: '羅湖', nameSc: '罗湖', nameEn: 'Lo Wu',
    lat: 22.528, lng: 114.113, station: '羅湖站',
    note: {
      tc: '東鐵綫羅湖站過關去深圳羅湖口岸。過關需要有效旅遊證件；口岸開放時間同通關安排以入境事務處公布為準，唔好靠估計時間趕尾班。',
      sc: '东铁线罗湖站过关去深圳罗湖口岸。过关需要有效旅游证件；口岸开放时间和通关安排以入境事务处公布为准，不要靠估计时间赶末班。',
      en: 'East Rail to Lo Wu Station for the Lo Wu border crossing into Shenzhen. Valid travel documents required; border opening hours and clearance arrangements follow the Immigration Department — do not rely on estimated times for the last train.' } },
  { key: 'lokmachau', icon: '🚆',
    name: '落馬洲', nameSc: '落马洲', nameEn: 'Lok Ma Chau',
    lat: 22.5149, lng: 114.0658, station: '落馬洲站',
    note: {
      tc: '東鐵綫落馬洲站過關去深圳福田口岸。過關需要有效旅遊證件；口岸開放時間同通關安排以入境事務處公布為準，尾班時間係估計，請預鬆時間。',
      sc: '东铁线落马洲站过关去深圳福田口岸。过关需要有效旅游证件；口岸开放时间和通关安排以入境事务处公布为准，末班时间是估计，请预留时间。',
      en: 'East Rail to Lok Ma Chau Station for the Futian border crossing into Shenzhen. Valid travel documents required; opening hours follow the Immigration Department. Last-train times are estimates — allow extra time.' } },
  { key: 'hzmb', icon: '🌉',
    name: '港珠澳大橋香港口岸', nameSc: '港珠澳大桥香港口岸',
    nameEn: 'Hong Kong-Zhuhai-Macao Bridge Hong Kong Port',
    lat: 22.31807, lng: 113.95132, station: '',
    note: {
      tc: '巴士去港珠澳大橋香港口岸旅檢大樓，再轉金巴去珠海／澳門。金巴班次、口岸開放時間同證件要求以營辦商同入境事務處公布為準；㩒入查搭法睇巴士點去。',
      sc: '巴士去港珠澳大桥香港口岸旅检大楼，再转金巴去珠海／澳门。金巴班次、口岸开放时间和证件要求以营办商和入境事务处公布为准；点入查路线看巴士怎么去。',
      en: 'Bus to the HZMB Hong Kong Port passenger building, then the shuttle bus to Zhuhai/Macao. Shuttle times, port opening hours and document requirements follow the operator and the Immigration Department — tap to plan the bus journey.' } }
];
const GATEWAY_STRINGS = {
  tc: { title: '✈️ 機場／口岸', head: '✈️ 機場／口岸專頁',
    intro: '㩒一個目的地，即刻偵測你而家位置查點去。尾班車時間按班次頻率估計，口岸開放時間以入境事務處／營辦商公布為準。',
    go: '由我而家位置去 ›',
    lastTrain: (line, from, time) => '🌙 ' + line + '由' + from +
      '尾班約 ' + time + '（按班次頻率估計）',
    noLast: '尾班時間請查營辦商公布，呢度唔估。',
    homeBtn: '✈️ 機場／口岸' },
  sc: { title: '✈️ 机场／口岸', head: '✈️ 机场／口岸专页',
    intro: '点一个目的地，即刻侦测你现在位置查怎么去。末班车时间按班次频率估计，口岸开放时间以入境事务处／营办商公布为准。',
    go: '由我现在位置去 ›',
    lastTrain: (line, from, time) => '🌙 ' + line + '由' + from +
      '末班约 ' + time + '（按班次频率估计）',
    noLast: '末班时间请查营办商公布，这里不估。',
    homeBtn: '✈️ 机场／口岸' },
  en: { title: '✈️ Airport / border', head: '✈️ Airport & border crossings',
    intro: 'Tap a destination and we detect where you are now and plan the journey. Last-train times are frequency estimates; border opening hours follow the Immigration Department / operator.',
    go: 'Go from where I am ›',
    lastTrain: (line, from, time) => '🌙 Last ' + line + ' from ' +
      from + ' about ' + time + ' (frequency estimate)',
    noLast: 'Check the operator for last departures — not estimated here.',
    homeBtn: '✈️ Airport / border' }
};
function gatewayByKey(key) {
  return GATEWAYS.find(g => g.key === key) || null;
}
function gatewayPlace(g, lang) {
  return { name: g.name, nameEn: g.nameEn, lat: g.lat, lng: g.lng };
}
/* Last MTR departure towards the gateway station, from the
   bundled frequency data (estimate). Finds the MTR direction
   whose terminus is the gateway station and reads its last
   departure from its city terminus. Null when no data — the UI
   then says check the operator, never guesses. */
function gatewayLastTrain(gateway, nowMs) {
  if (!gateway || !gateway.station ||
      typeof DATA === 'undefined' || !DATA) return null;
  const ready = nowMs == null ? Date.now() : nowMs;
  let best = null;
  DATA.routes.forEach((route, r) => {
    if (route[0] !== 3) return;
    const stops = route[4];
    if (!stops.length) return;
    /* Gateway station may be the terminus （羅湖/落馬洲） or
       just before it （機場站 before 博覽館）: any direction
       that calls there after its origin counts. */
    const alightPos = stops.findIndex(
      idx => DATA.stops[idx][2] === gateway.station);
    /* Towards the gateway only: station at/near the terminus
       end, never the citybound direction calling there early. */
    if (alightPos < stops.length - 2) return;
    let info = null;
    try {
      info = lastServiceInfo(r, 0, alightPos, ready);
    } catch (e) { info = null; }
    if (info && info.lastMs && (!best || info.lastMs > best.lastMs))
      best = { route: r, line: route[1],
        from: DATA.stops[stops[0]][2], lastMs: info.lastMs,
        state: info.state };
  });
  return best;
}

/* --- v3.21 favourites collapsible sections (pure) --- */
const FAV_SECTION_IDS = ['groups', 'destinations', 'journeys',
  'triplog', 'routes'];
function favCollapseMap(raw) {
  let m = raw;
  if (typeof raw === 'string') {
    try { m = JSON.parse(raw || '{}'); } catch (e) { m = {}; }
  }
  if (!m || typeof m !== 'object' || Array.isArray(m)) return {};
  const out = {};
  Object.keys(m).forEach(k => { if (m[k]) out[k] = true; });
  return out;
}
function favIsCollapsed(map, id) {
  return !!favCollapseMap(map)[id];
}
function toggleFavCollapse(map, id) {
  const out = favCollapseMap(map);
  if (out[id]) delete out[id]; else out[id] = true;
  return out;
}

const CHANGELOG = [
  ['v3.34', '九巴 270／273B 重組跟上：搜尋九巴最新消息發現，12月28日起 270 同 273B 重組，但米等車資料仲係舊循環線，而家按運輸署交通通告同九巴乘客通告補返。270 改為雙向翠麗花園↔太平（北區醫院），全日服務（翠麗花園開 05:25–00:30、太平開 05:30–00:30，7–20 分鐘一班），途經天平邨、上水站、掃管埔村、清河邨、曾梅千禧學校、北區醫院；星期一至五另有 06:50、07:06 兩班翠麗花園往上水站特別班次（不經天平邨）。273B 改為雙向清河邨↔上水站，只於星期一至五繁忙時間行走（清河邨開 06:30–09:00、上水站開 17:30–20:00），非繁忙時間同假日由 270 取代。兩線全程車費維持 $4.3。查路線打 270／273B 即刻睇到新總站同逐站，附近、行程規劃同即時到站照樣包括。同批 12月28日嘅 49／49E／X42C 改動上一版已經入咗。實際班次以九巴公布同現場為準。',
    '九巴 270／273B 重组跟上：搜寻九巴最新消息发现，12月28日起 270 和 273B 重组，但米等车资料还是旧循环线，现在按运输署交通通告和九巴乘客通告补回。270 改为双向翠丽花园↔太平（北区医院），全日服务（翠丽花园开 05:25–00:30、太平开 05:30–00:30，7–20 分钟一班），途经天平邨、上水站、扫管埔村、清河邨、曾梅千禧学校、北区医院；星期一至五另有 06:50、07:06 两班翠丽花园往上水站特别班次（不经天平邨）。273B 改为双向清河邨↔上水站，只于星期一至五繁忙时间行走（清河邨开 06:30–09:00、上水站开 17:30–20:00），非繁忙时间和假日由 270 取代。两线全程车费维持 $4.3。查路线打 270／273B 立刻看到新总站和逐站，附近、行程规划和实时到站照样包括。同批 12月28日的 49／49E／X42C 改动上一版已经入了。实际班次以九巴公布和现场为准。',
    'KMB 270 / 273B reorganisation caught up: searching the latest KMB news found routes 270 and 273B are reorganised from 28 December, while Mai Dang Che still held the old circular arrangements — now updated from the Transport Department traffic advice and the KMB passenger notice. Route 270 becomes two-way Tsui Lai Garden ↔ Tai Ping (North District Hospital), all day (from Tsui Lai Garden 05:25–00:30, from Tai Ping 05:30–00:30, every 7–20 min) via Tin Ping Estate, Sheung Shui Station, So Kwun Po Village, Ching Ho Estate, Tsang Mui Millennium School and North District Hospital, plus two Mon–Fri special departures from Tsui Lai Garden to Sheung Shui Station at 06:50 and 07:06 not via Tin Ping Estate. Route 273B becomes two-way Ching Ho Estate ↔ Sheung Shui Station, Mon–Fri peak hours only (from Ching Ho 06:30–09:00, from Sheung Shui Station 17:30–20:00); off-peak and holidays are covered by route 270. Both routes keep the $4.3 full fare. Search 270 / 273B to see the new termini and every stop; Nearby, journey planning and live arrivals include them as usual. The other 28 December changes (49 / 49E / X42C) already arrived in the previous version. Actual services follow KMB announcements and conditions on the day.'],
  ['v3.33', '全面資料審計，補齊嶼巴成個網絡同九巴新線：米問除咗 B2／XB2，仲有冇類似漏咗嘅資料。我哋逐間營辦商對官方清單審計咗一次：嶼巴之前只補咗 B2 系列，而家補齊成個網絡——大嶼山 1、1R、2、3M、4、7S、11、11A、21、23、34、34S、36、36M、36X、37、37A、37H、37M、37P、37S、38、38X、39M、A35（梅窩↔大橋香港口岸）、B4（大橋口岸↔機場）、B6／B6S、B12（烏溪沙站↔皇崗口岸）、通宵 N1、N35、N37、N38、NB2 同 X11R，連官方即時到站、車費同班次（運輸署公開資料；NB2 全程 $23.7 按嶼巴官方票價）。九巴資料更新到今日官方清單，補返新線 49E（青衣長宏邨↔將軍澳工業邨）、通宵特別線 N43、N243、N272、N600、N603、N64P 同 B10 青衣站特別班次。城巴、綠色專線小巴同港鐵十條綫對過官方清單，冇新線漏咗。老實講明未包括嘅：B2X 暫停服務唔加；輕鐵、港鐵巴士（K 字頭接駁線）、電車、渡輪同紅色小巴暫時未入米等車，會分批研究點加，唔會扮有。嶼巴大嶼山路線假日車費可能同平日唔同，以上車時收費為準；嶼巴冇可靠無障礙車隊資料，唔標 ♿。',
    '全面资料审计，补齐屿巴整个网络和九巴新线：米问除了 B2／XB2，还有没有类似漏了的资料。我们逐间营办商对官方清单审计了一次：屿巴之前只补了 B2 系列，现在补齐整个网络——大屿山 1、1R、2、3M、4、7S、11、11A、21、23、34、34S、36、36M、36X、37、37A、37H、37M、37P、37S、38、38X、39M、A35（梅窝↔大桥香港口岸）、B4（大桥口岸↔机场）、B6／B6S、B12（乌溪沙站↔皇岗口岸）、通宵 N1、N35、N37、N38、NB2 和 X11R，连官方实时到站、车费和班次（运输署公开资料；NB2 全程 $23.7 按屿巴官方票价）。九巴资料更新到今日官方清单，补回新线 49E（青衣长宏邨↔将军澳工业邨）、通宵特别线 N43、N243、N272、N600、N603、N64P 和 B10 青衣站特别班次。城巴、绿色专线小巴和港铁十条线对过官方清单，没有新线漏了。老实讲明未包括的：B2X 暂停服务不加；轻铁、港铁巴士（K 字头接驳线）、电车、渡轮和红色小巴暂时未入米等车，会分批研究点加，不会扮有。屿巴大屿山路线假日车费可能和平日不同，以上车时收费为准；屿巴没有可靠无障碍车队资料，不标 ♿。',
    'Full data audit — the whole NLB network and new KMB routes added: Mai asked whether anything else was missing like B2/XB2. We audited every operator against its official route list. NLB previously had only the B2 family; now the whole network is in — Lantau 1, 1R, 2, 3M, 4, 7S, 11, 11A, 21, 23, 34, 34S, 36, 36M, 36X, 37, 37A, 37H, 37M, 37P, 37S, 38, 38X, 39M, A35 (Mui Wo ↔ HZMB Hong Kong Port), B4 (HZMB Port ↔ Airport), B6/B6S, B12 (Wu Kai Sha Station ↔ Huanggang Port), overnight N1, N35, N37, N38 and NB2, plus X11R — with official live arrivals, fares and frequencies (Transport Department open data; NB2 flat $23.7 from the official NLB fare). KMB data refreshed to today’s official list: new route 49E (Tsing Yi Cheung Wang Estate ↔ Tseung Kwan O Industrial Estate), overnight specials N43, N243, N272, N600, N603, N64P and B10 Tsing Yi Station special departures. Citybus, green minibuses and all ten MTR lines checked against official lists — no new routes missing. Said plainly, not included yet: B2X (suspended), Light Rail, MTR Bus K-prefix feeder routes, trams, ferries and red minibuses — to be studied in batches, never faked. NLB Lantau holiday fares can differ from weekday fares; the fare charged on boarding prevails. No reliable NLB accessibility fleet data, so no ♿ badge.'],
  ['v3.32', '補返嶼巴 B2／XB2／B2P，查路線終於搜尋到：朋友話查路線搜尋唔到 XB2 同 B2，查證係米等車資料集之前冇嶼巴（新大嶼山巴士）呢間營辦商，所以成個深圳灣 B2 系列都缺席，唔係搜尋壞咗。而家按嶼巴官方公開資料補齊 B2（元朗港鐵站↔深圳灣口岸）、XB2 假日特快（星期六、日及公眾假期，元朗港鐵站 07:35–15:35、深圳灣口岸 17:40–22:40，每20分鐘）同 B2P（天水圍天慈邨↔深圳灣口岸）：查路線打 B2／XB2 即刻搵到（大小寫都得，鍵盤字母都配到），路線詳情逐站睇到，嶼巴官方即時到站時間照接（按班次表嘅會標明），車費同班次按運輸署公開資料（B2／XB2 全程 $15.8，洪水橋起 $11.3；B2P 全程 $11.3），行程規劃同附近最快開出都會包括埋，模式掣多咗「嶼巴」。老實講明：B2X 現時暫停服務、NB2 通宵循環線未有齊公開班次資料，暫時未加；大嶼山其他嶼巴路線亦未包括。嶼巴冇可靠無障礙車隊資料，唔會亂標 ♿。多謝朋友指出 🙏',
    '补回屿巴 B2／XB2／B2P，查路线终于搜寻到：朋友说查路线搜寻不到 XB2 和 B2，查证是米等车资料集之前没有屿巴（新大屿山巴士）这间营办商，所以整个深圳湾 B2 系列都缺席，不是搜寻坏了。现在按屿巴官方公开资料补齐 B2（元朗港铁站↔深圳湾口岸）、XB2 假日特快（星期六、日及公众假期，元朗港铁站 07:35–15:35、深圳湾口岸 17:40–22:40，每20分钟）和 B2P（天水围天慈邨↔深圳湾口岸）：查路线打 B2／XB2 立刻找到（大小写都可以，键盘字母也配到），路线详情逐站看到，屿巴官方实时到站时间照接（按班次表的会标明），车费和班次按运输署公开资料（B2／XB2 全程 $15.8，洪水桥起 $11.3；B2P 全程 $11.3），行程规划和附近最快开出也会包括，模式按钮多了「屿巴」。老实说明：B2X 现时暂停服务、NB2 通宵循环线未有齐公开班次资料，暂时未加；大屿山其他屿巴路线也未包括。屿巴没有可靠无障碍车队资料，不会乱标 ♿。多谢朋友指出 🙏',
    'NLB B2 / XB2 / B2P added — route search finds them at last: a friend reported XB2 and B2 could not be found in route search. The cause: the dataset had no New Lantao Bus (NLB) operator at all, so the whole Shenzhen Bay B2 family was missing — search itself was fine. From official NLB open data we have added B2 (Yuen Long MTR Station ↔ Shenzhen Bay Port), XB2 weekend/holiday express (Sat, Sun & public holidays, Yuen Long 07:35–15:35, Shenzhen Bay Port 17:40–22:40, every 20 min) and B2P (Tin Shui Wai Tin Tsz Estate ↔ Shenzhen Bay Port): search B2 / XB2 in either case (keypad letters included), open full stop-by-stop detail, live NLB arrival times connected (timetable-based ones labelled), fares and frequencies from Transport Department open data (B2/XB2 full fare $15.8, $11.3 from Hung Shui Kiu; B2P $11.3), and they now appear in journey planning and the nearby soonest-first list, with a new “NLB” mode chip. Honestly: B2X is currently suspended and the NB2 overnight circular has no complete public frequency data, so neither is added yet; other Lantau NLB routes are not included either. No reliable NLB accessibility fleet data is bundled, so no ♿ badge is guessed. Thank you to our friend for spotting it 🙏'],
  ['v3.31', '附近加「最快開出」一覽，綠色小巴 ETA 消失唔再空白：多謝 Threads 朋友 afterworkaiapps.hk 留言支持，指出行去車站途中想一眼睇晒附近唔同巴士／小巴邊架最快有車走，同埋綠色小巴 ETA 成日突然消失好難估。而家附近頁頂有大掣揀「最近車站」定「⚡ 最快開出」（記住你嘅選擇）：最快開出將附近巴士同綠色小巴撈埋一張表，按等車時間最短排，每行大字寫路線、方向、車站、步行約幾多分鐘（估計）同等車幾多分鐘，仲有「✅ 夠時間／🏃 要快步／❌ 趕唔切呢班」提示——用等車時間減步行時間計，趕唔切嗰班會直接顯示下一班，唔叫你追唔切嘅車。綠色小巴 ETA 突然消失嗰陣，唔會即刻空白：會灰色保留「剛剛消失，可能已開出」加最後見到時間幾分鐘，同時顯示下一班即時時間，冇就俾按班次估算嘅下一班（標明估算）同資料更新時間；過幾分鐘自動清除，重新有時間即恢復正常。附近、路線詳情、車站、收藏同行程入面嘅小巴時間都適用。步行同班次估算以現場為準。另外做埋 Alison 建議嘅快捷出站第一階段：行程港鐵段會建議落車用邊個出口（97 個站出口資料：OpenStreetMap），並列出邊啲出口有升降機／斜道／同層無障礙出入口（90 個站、241 個出口，港鐵開放數據無障礙設施資料，唔係升降機即時狀態）；開咗無障礙模式，會優先建議最近目的地嘅無障礙出口。老實講明：邊卡車邊道門對應邊個出口，港鐵冇公開資料（開放數據只有路線、車費同無障礙設施），米等車唔會估車卡編號；想按出口知邊卡上車，介面會提你用 MTR Mobile「快捷出站」查。',
    '附近加「最快开出」一览，绿色小巴 ETA 消失不再空白：多谢 Threads 朋友 afterworkaiapps.hk 留言支持，指出行去车站途中想一眼看尽附近不同巴士／小巴哪架最快有车走，以及绿色小巴 ETA 经常突然消失很难估。现在附近页顶有大按钮选「最近车站」还是「⚡ 最快开出」（记住你的选择）：最快开出将附近巴士和绿色小巴汇成一张表，按等车时间最短排，每行大字写路线、方向、车站、步行约多少分钟（估计）和等车多少分钟，还有「✅ 够时间／🏃 要快步／❌ 赶不上这班」提示——用等车时间减步行时间计，赶不上那班会直接显示下一班，不叫你追赶不上的车。绿色小巴 ETA 突然消失时，不会即刻空白：会灰色保留「刚刚消失，可能已开出」加最后见到时间几分钟，同时显示下一班即时时间，没有就给按班次估算的下一班（标明估算）和资料更新时间；过几分钟自动清除，重新有时间即恢复正常。附近、路线详情、车站、收藏和行程里面的小巴时间都适用。步行和班次估算以现场为准。另外做埋 Alison 建议的快捷出站第一阶段：行程港铁段会建议下车用哪个出口（97 个站出口资料：OpenStreetMap），并列出哪些出口有升降机／斜道／同层无障碍出入口（90 个站、241 个出口，港铁开放数据无障碍设施资料，不是升降机实时状态）；开了无障碍模式，会优先建议最近目的地的无障碍出口。老实讲明：哪卡车哪道门对应哪个出口，港铁没有公开资料（开放数据只有路线、车费和无障碍设施），米等车不会估车卡编号；想按出口知哪卡上车，界面会提你用 MTR Mobile「快捷出站」查。',
    'Nearby gains a “Soonest first” list, and vanishing green-minibus ETAs no longer go blank — thank you to Threads friend afterworkaiapps.hk, who pointed out that walking to a stop you want one glance at which nearby bus or minibus leaves soonest, and that green-minibus ETAs keep suddenly disappearing. The Nearby page now has big buttons at the top, “Nearest stops” or “⚡ Soonest first” (your choice is remembered): Soonest first merges nearby buses and green minibuses into one list sorted by shortest wait, each row in large text with route, direction, stop, about how many minutes’ walk (estimate) and how long the wait is, plus a “✅ Plenty of time / 🏃 Hurry / ❌ Can’t catch this one” cue worked out from wait minus walk — a bus you cannot catch is replaced by the next one instead of sending you running. When a green-minibus ETA suddenly vanishes it no longer blanks out: a grey “Just disappeared — may have left” note with the last-seen time stays for a few minutes beside the next live time, or a timetable-estimated next bus (labelled estimate) and the data update time when there is none; it clears by itself after a few minutes and normal display returns as soon as times reappear. Applies to minibus times in Nearby, route detail, station, favourites and journeys. Walking and frequency estimates depend on conditions on site. Also phase one of Alison’s quick-exit suggestion: MTR legs now suggest which exit to use when alighting (exit data for 97 stations from OpenStreetMap) and list which exits have a lift, ramp or same-level step-free entrance (90 stations, 241 exits, from MTR open-data barrier-free facilities — not live lift status); with Accessible mode on, the step-free exit nearest your destination is recommended first. Said plainly: which car and door line up with which exit is not published by MTR (its open data covers only lines, fares and barrier-free facilities), so Mai Dang Che does not guess car numbers — the hint points you to “Quick Exit” in MTR Mobile for boarding car by exit.'],
  ['v3.30', '除夕通宵班次改用港鐵公布版本：之前除夕凌晨一律估每8至15分鐘一班，散場時間會估得太耐。而家按港鐵12月19日公布逐綫估算：元旦凌晨00:30–02:30港島綫約3.6分鐘、荃灣綫3.1–3.6分鐘、觀塘綫5分鐘、東鐵綫（金鐘至上水）3.5–6分鐘、屯馬綫3–6分鐘、東涌綫6–8分鐘、南港島綫8分鐘、將軍澳綫6–12分鐘一班；02:30–03:30約8–15分鐘，03:30後約20分鐘。迪士尼綫延長至凌晨2時、每5分鐘一班；東鐵往羅湖尾班車金鐘01:56照舊。平安夜同平日班次冇改。實際班次以港鐵公布同現場為準。',
    '除夕通宵班次改用港铁公布版本：之前除夕凌晨一律估每8至15分钟一班，散场时间会估得太久。现在按港铁12月19日公布逐线估算：元旦凌晨00:30–02:30港岛线约3.6分钟、荃湾线3.1–3.6分钟、观塘线5分钟、东铁线（金钟至上水）3.5–6分钟、屯马线3–6分钟、东涌线6–8分钟、南港岛线8分钟、将军澳线6–12分钟一班；02:30–03:30约8–15分钟，03:30后约20分钟。迪士尼线延长至凌晨2时、每5分钟一班；东铁往罗湖尾班车金钟01:56照旧。平安夜和平日班次没有改。实际班次以港铁公布和现场为准。',
    'New Year’s Eve overnight frequencies now follow the MTR announcement: previously the whole night was estimated at every 8–15 minutes, overstating post-countdown journeys. Now estimated per line from the MTR 19 Dec announcement — 00:30–02:30 on 1 Jan: Island about every 3.6 min, Tsuen Wan 3.1–3.6, Kwun Tong 5, East Rail (Admiralty–Sheung Shui) 3.5–6, Tuen Ma 3–6, Tung Chung 6–8, South Island 8, Tseung Kwan O 6–12; 02:30–03:30 about 8–15 min, after 03:30 about 20 min. Disneyland Resort Line to 02:00 every 5 min; last East Rail train to Lo Wu still leaves Admiralty at 01:56. Christmas Eve and normal days unchanged. Actual services follow MTR announcements and conditions on the night.'],
  ['v3.29', '天氣自動偵測你附近：米話想天氣嗰度自動偵測埋自己附近位置天氣。而家㩒「偵測位置」（或者查附近、收藏目的地等任何一次定位）之後，首頁天氣一行同展開詳情會自動變成你附近天氣：最近天文台站名、約幾多公里、嗰站氣溫、你嗰區過去一小時雨量，濕度同紫外線照舊，警告照舊醒目；位置郁咗再定位，天氣跟住更新。未定位之前照舊顯示全港天氣，展開詳情會提你㩒「偵測位置」。私隱講明：你嘅座標只喺呢部機入面用嚟揀最近天文台站，唔會傳送俾天文台、唔會儲存，閂咗 App 就冇。落雨提示亦跟返你嗰區雨量，唔會因為第二區落雨就叫你改搭法（天文台雨警告生效就照舊全港提示）。',
    '天气自动侦测你附近：米说想天气那里自动侦测自己附近位置天气。现在点「定位」（或者查附近、收藏目的地等任何一次定位）之后，首页天气一行和展开详情会自动变成你附近天气：最近天文台站名、约多少公里、那站气温、你那区过去一小时雨量，湿度同紫外线照旧，警告照旧醒目；位置动了再定位，天气跟着更新。未定位之前照旧显示全港天气，展开详情会提你点「定位」。私隐讲明：你的坐标只在这部机里面用来选最近天文台站，不会传送给天文台、不会储存，关了 App 就没有。下雨提示亦跟回你那区雨量，不会因为第二区下雨就叫你改路线（天文台雨警告生效就照旧全港提示）。',
    'Weather now detects where you are — Mai asked for weather near his own location. After tapping Locate me (or any locate from Nearby, a favourite destination and so on), the one-line Home weather and its expanded detail switch automatically to weather near you: nearest Observatory station, roughly how many kilometres away, that station temperature, and past-hour rainfall for your district, with humidity, UV and warnings as before. Locate again after moving and the weather follows. Before any locate it stays Hong Kong-wide, and the detail prompts you to tap Locate me. Privacy, plainly: your coordinates are used only inside this device to pick the nearest station — never sent to the Observatory, never stored, gone when the app closes. Rain prompts now follow rainfall in your district too, instead of another district raining (an Observatory rain warning still prompts Hong Kong-wide).'],
  ['v3.28', '收藏路線加返輪椅標誌 ♿：米影相見到收藏入面 6、6C 冇 ♿，原來收藏同首頁常用車嗰兩處路線牌係另外寫，漏咗標誌。而家收藏路線（連分組）、首頁常用車、查路線、路線詳情標題同大字倒數，全部同其他位置一樣：九巴／龍運、城巴低地台巴士有 ♿，港鐵上車站確認無障礙出入口先標，綠色小巴冇可靠資料唔標；實際車輛同輪椅位以到站車輛同現場為準。多謝米影相指出 🙏',
    '收藏路线加回轮椅标志 ♿：米拍照见到收藏里面 6、6C 没有 ♿，原来收藏和首页常用车那两处路线牌是另外写，漏了标志。现在收藏路线（连分组）、首页常用车、查路线、路线详情标题和大字倒数，全部和其他位置一样：九巴／龙运、城巴低地台巴士有 ♿，港铁上车站确认无障碍出入口才标，绿色小巴没有可靠资料不标；实际车辆和轮椅位以到站车辆和现场为准。多谢米拍照指出 🙏',
    'Wheelchair badge ♿ on favourite routes too: Mai photographed Favourites and route 6 / 6C had no ♿ — the favourite and Home common-route badges were drawn separately and missed it. Favourite routes (including groups), Home common routes, route search, the route-detail title and the big countdown now match everywhere else: KMB/LWB and Citybus low-floor buses carry ♿, MTR is badged only when the boarding station is confirmed step-free, and green minibuses stay unbadged for lack of reliable data. Actual vehicle and wheelchair space depend on the bus that arrives and conditions on site. Thank you for the photo 🙏'],
  ['v3.27', '赤柱聖誕市集封路通知：12月26至27日去赤柱要留意，赤柱新街（赤柱村道至赤柱市場道一段）每日上午11時至晚上9時間歇性封閉，赤柱大街同赤柱市場道每日上午11時至晚上11時行人專用區；城巴6、6X、63、65、260同港島專線小巴40、40X、52會視乎需求加強服務。首頁通知一行會寫「赤柱市集封路」，㩒展開睇詳情；查搭法去赤柱嗰陣，結果上面亦會有警告，預鬆時間、盡量搭公共交通工具。通知只喺12月26至27日顯示，之後自動消失。資料來源：運輸署12月17日公布。',
    '赤柱圣诞市集封路通知：12月26至27日去赤柱要留意，赤柱新街（赤柱村道至赤柱市场道一段）每日上午11时至晚上9时间歇性封闭，赤柱大街和赤柱市场道每日上午11时至晚上11时行人专用区；城巴6、6X、63、65、260和港岛专线小巴40、40X、52会视乎需求加强服务。首页通知一行会写「赤柱市集封路」，点击展开看详情；查路线去赤柱时，结果上面也会有警告，预留多点时间、尽量乘搭公共交通工具。通知只在12月26至27日显示，之后自动消失。资料来源：运输署12月17日公布。',
    'Stanley Christmas market road closures: heading to Stanley on 26–27 December? Stanley New Street (between Stanley Village Road and Stanley Market Road) closes intermittently daily 11:00–21:00, and Stanley Main Street and Stanley Market Road are pedestrianised daily 11:00–23:00; Citybus 6, 6X, 63, 65 and 260 plus Hong Kong Island green minibuses 40, 40X and 52 are strengthened as demand requires. The one-line Home notice shows “Stanley market road closures” — tap Expand for details — and journey results to Stanley carry the same warning: allow extra time and use public transport. The notice shows on 26–27 December only, then disappears by itself. Source: Transport Department, 17 December.'],
  ['v3.26', '搭法時間同 Google 對照校正：米影相對比宏利廣場去機場，Google 最快 54–57 分鐘（觀塘綫／巴士轉 A28、A29 機場巴士），米等車就排 73 分鐘全程港鐵加機場快綫喺頭，A28／A29 唔見影。查到三個原因：一，巴士車程一律用市區速度計，A29 九龍灣去機場行青嶼幹線高速公路嗰段俾計到 88 分鐘，實際約 40 分鐘，而家長路段按高速公路速度計；二，觀塘太多巴士站近過牛頭角站，觀塘綫上車路線俾截走，根本冇生成到，而家港鐵上車路線唔會俾截；三，無障礙模式之前用分數排先過時間，而家無障礙只係值幾分鐘偏好，最快嗰個照排第一。修正後宏利廣場去機場最快約 55 分鐘，A28／A29 組合入返頭排。老實講明：我哋冇辦法每次查車即時問 Google 地圖對比（Google 路線 API 要付費帳戶），所以整咗一組 14 條代表性路線對照測試（機場、羅湖、跨區），每次出新版之前自動跑，時間偏差太大就會攔住唔出。',
    '路线时间与 Google 对照校正：米拍照对比宏利广场去机场，Google 最快 54–57 分钟（观塘线／巴士转 A28、A29 机场巴士），米等车却排 73 分钟全程港铁加机场快线在头，A28／A29 不见影。查到三个原因：一，巴士车程一律用市区速度计，A29 九龙湾去机场行青屿干线高速公路那段被计到 88 分钟，实际约 40 分钟，现在长路段按高速公路速度计；二，观塘太多巴士站近过牛头角站，观塘线上车路线被截走，根本没有生成，现在港铁上车路线不会被截；三，无障碍模式之前用分数排先过时间，现在无障碍只是值几分钟偏好，最快那个照排第一。修正后宏利广场去机场最快约 55 分钟，A28／A29 组合入回头排。老实讲明：我们没有办法每次查车实时问 Google 地图对比（Google 路线 API 要付费帐户），所以做了一组 14 条代表性路线对照测试（机场、罗湖、跨区），每次出新版之前自动跑，时间偏差太大就会拦住不出。',
    'Journey times calibrated against Google — Mai compared Manulife Place to the Airport: Google fastest 54–57 min (Kwun Tong Line / bus to A28/A29 airport buses), while Mai Dang Che led with a 73-min all-MTR + Airport Express option and A28/A29 were nowhere. Three causes found: bus ride time used one urban speed, so A29 Kowloon Bay to Airport over the Lantau Link expressway priced at 88 min instead of about 40 — long segments now use expressway speed; in Kwun Tong so many bus stops board closer than Ngau Tau Kok Station that the Kwun Tong Line boarding route was cut from the pool and never generated — MTR boarding routes are now never cut; Accessible mode ranked by score ahead of time — it is now worth only a few minutes of preference and the fastest option still leads. After the fix Manulife Place to Airport is about 55 min with A28/A29 combos up front. Said plainly: we cannot ask Google Maps live on every search (its Directions API needs a billed account), so a 14-journey benchmark set (airport, Lo Wu, cross-district) now runs automatically before every release and blocks it if times drift too far.'],
  ['v3.25', 'App 內地圖轉 OpenStreetMap 底圖：高德地圖登記要用內地電話，米冇，所以改用 OpenStreetMap。所有 App 內地圖（路線詳情分站、步行地圖同彈窗、附近／車站、搭法地圖）底圖一齊轉 OpenStreetMap，街道標籤齊，風格接近 Google 地圖，免費唔使登記，標明 © OpenStreetMap contributors。設定「地圖開啟方式」下面新加「地圖底圖」可以揀返地政總署官方地圖，選擇記喺部機；OpenStreetMap 圖磚載入唔到嗰陣會自動退回地政總署，唔會空白。所有「用 Google 地圖開」掣同地圖開啟方式完全不變。',
    'App 内地图转 OpenStreetMap 底图：高德地图登记要用内地电话，米没有，所以改用 OpenStreetMap。所有 App 内地图（路线详情分站、步行地图和弹窗、附近／车站、路线地图）底图一起转 OpenStreetMap，街道标签齐，风格接近 Google 地图，免费不用登记，标明 © OpenStreetMap contributors。设置「地图打开方式」下面新加「地图底图」可以选回地政总署官方地图，选择记在机上；OpenStreetMap 图砖载入不到时会自动退回地政总署，不会空白。所有「用 Google 地图打开」按钮和地图打开方式完全不变。',
    'In-app maps switch to OpenStreetMap — Amap signup needs a mainland phone number, which Mai does not have, so OpenStreetMap it is. Every in-app map (route-detail stops, walking map and popup, nearby/station, journey) now uses OpenStreetMap basemap tiles with full street labels in a Google-Maps-like style, free with no signup, credited © OpenStreetMap contributors. Settings gains a Map basemap choice under How maps open to switch back to the official Lands Department map, remembered on this device; if OpenStreetMap tiles fail to load, maps fall back to Lands Department automatically instead of going blank. Every “Open in Google Maps” button and the how-maps-open setting are unchanged.'],
  ['v3.24', 'App 內地圖準備轉高德地圖：米問路線分站地圖可唔可以轉高德地圖，轉到就所有顯示地圖一齊轉，Google 地圖掣維持不變。查證結果：高德地圖 JS API 要開發者實名帳戶同專屬 key（免費個人配額只限非商業用途），唔可以直接拎佢啲圖磚嚟用。今次先將所有 App 內地圖（路線詳情、步行地圖同彈窗、附近／車站、搭法地圖）統一經同一個地圖層顯示，並寫好高德接入同座標轉換（香港車站 WGS84 座標轉高德 GCJ-02）：申請到 key 填入設定，所有地圖即刻一齊轉高德；未有 key 之前，老實照舊用地政總署地圖，唔會扮轉咗。所有「用 Google 地圖開」掣同設定「地圖開啟方式」完全不變。設定「地圖開啟方式」下面會寫明而家底圖係邊間。',
    'App 内地图准备转高德地图：米问路线分站地图可不可以转高德地图，转到就所有显示地图一起转，Google 地图按钮维持不变。查证结果：高德地图 JS API 要开发者实名帐户和专属 key（免费个人配额只限非商业用途），不可以直接拿它的图砖来用。这次先将所有 App 内地图（路线详情、步行地图和弹窗、附近／车站、路线地图）统一经同一个地图层显示，并写好高德接入和坐标转换（香港车站 WGS84 坐标转高德 GCJ-02）：申请到 key 填入设置，所有地图即刻一起转高德；未有 key 之前，老实照旧用地政总署地图，不会扮转了。所有「用 Google 地图打开」按钮和设置「地图打开方式」完全不变。设置「地图打开方式」下面会写明现在底图是哪间。',
    'In-app maps ready for Amap — Mai asked whether the route stop map can switch to Amap, and if so every displayed map should switch together while the Google Maps buttons stay. Checked: the Amap JS API needs a real-name developer account and its own key (the free personal quota is non-commercial only), and its tiles may not simply be lifted. So this version routes every in-app map (route detail, walking map and popup, nearby/station, journey) through one map layer with the Amap integration and coordinate conversion (Hong Kong stop WGS84 to Amap GCJ-02) written and tested: once a key is applied for and filled in, all maps switch to Amap together; until then they honestly stay on Lands Department maps. Every “Open in Google Maps” button and the How-maps-open setting are unchanged, and Settings now states which basemap is in use.'],
  ['v3.23', '所有地圖可以直接用 Google 地圖開：米問所有顯示地圖有冇得直接連 Google 地圖。而家每張地圖（步行地圖、路線詳情地圖、附近車站地圖、搭法地圖、每站地圖）都有清楚嘅「🧭 用 Google 地圖開」掣，開出嚟係啱嘅位置：步行段係 Google 步行路線、車站係嗰個站嘅標記、成條路線係總站去總站加中途站、搭法係起點去目的地加上下車站。設定新加「🗺 地圖開啟方式」：揀「App 內地圖」就照舊喺本頁睇（預設）；揀「直接用 Google 地圖」，之後㩒任何地圖都會直接開 Google 地圖，唔使再入本頁地圖。老實講明：Google 地圖路線由 Google 決定，可能同米等車上面嘅搭法唔同；選擇會記喺呢部機。',
    '所有地图可以直接用 Google 地图打开：米问所有显示地图有没有得直接连 Google 地图。现在每张地图（步行地图、路线详情地图、附近车站地图、路线地图、每站地图）都有清楚的「🧭 用 Google 地图打开」按钮，打开是正确位置：步行段是 Google 步行路线、车站是那个站的标记、整条路线是总站去总站加中途站、路线是起点去目的地加上下车站。设置新加「🗺 地图打开方式」：选「App 内地图」就照旧在本页看（预设）；选「直接用 Google 地图」，之后点击任何地图都会直接打开 Google 地图，不用再入本页地图。老实讲明：Google 地图路线由 Google 决定，可能和米等车上面的路线不同；选择会记在这部机。',
    'Every map can open in Google Maps — Mai asked whether all the maps can link straight to Google Maps. Now every map (walking map, route-detail map, nearby-stops map, journey map, per-stop map) has a clear “🧭 Open in Google Maps” button opening the right place: walking legs as Google walking directions, a stop as its pin, a whole route terminus to terminus with intermediate stops, a journey from origin to destination via its boarding and alighting stops. Settings gains “🗺 How maps open”: “In-app map” keeps maps on this page as before (the default); “Open Google Maps directly” makes tapping any map open Google Maps straight away. Said plainly: Google Maps chooses its own route, which may differ from the Mai Dang Che journey above; your choice is remembered on this device.'],
  ['v3.22', '設定頁面精簡：米話設定入面「一鍵截圖求助」「新用戶導覽」「深夜安全搭法」「機場／口岸」四張卡唔需要，而家全部移除，設定頁短返好多，「收藏備份／還原」同「每日經文」照舊保留。功能本身冇刪：機場／口岸入口照舊喺首頁，深夜時段查搭法照舊會自動建議深夜安全搭法（你之前開咗／關咗嘅選擇照舊記住），新用戶第一次開 App 照舊有三步導覽。',
    '设置页面精简：米说设置里面「一键截图求助」「新用户导览」「深夜安全路线」「机场／口岸」四张卡不需要，现在全部移除，设置页短了很多，「收藏备份／还原」和「每日经文」照旧保留。功能本身没有删：机场／口岸入口照旧在首页，深夜时段查路线照旧会自动建议深夜安全路线（你之前开了／关了的选择照旧记住），新用户第一次开 App 照旧有三步导览。',
    'Settings tidied up — Mai said the One-tap help card, New-user tour, Night-safety journeys and Airport / border cards in Settings were not needed, so all four are removed and Settings is much shorter; Backup & restore favourites and Daily verse stay. The features themselves are not deleted: Airport / border is still on Home, night-time journey searches still suggest night-safety journeys automatically (your previous on/off choice is still remembered), and first-time users still get the three-step tour.'],
  ['v3.21', '收藏每一欄可以展開收起：米話收藏頁每一欄都要可以展開及收起。而家收藏分組、我嘅目的地、常用行程、車費月結估算、收藏路線，每一欄標題右邊都有「收起 ▴／展開 ▸」同一個位嘅掣，㩒完唔跳位；收起嗰陣標題隔離會寫明有幾多項（車費月結寫本月約幾多錢），唔使展開都知入面有咩。分組入面每一組（返工／放假／屋企人等）嘅目的地同路線都可以逐組收起。收起咗邊欄會記喺呢部裝置，重新開 App 照舊；預設全部展開，唔會自己收埋。',
    '收藏每一栏可以展开收起：米说收藏页每一栏都要可以展开及收起。现在收藏分组、我的目的地、常用行程、车费月结估算、收藏路线，每一栏标题右边都有「收起 ▴／展开 ▸」同一个位的按钮，点完不跳位；收起时标题旁边会写明有多少项（车费月结写本月约多少钱），不用展开都知道里面有什么。分组里面每一组（返工／放假／屋企人等）的目的地和路线都可以逐组收起。收起了哪栏会记在这部装置，重新开 App 照旧；预设全部展开，不会自己收埋。',
    'Every Favourites section expands and collapses — Mai asked for each section on the Favourites tab to fold away. Favourite groups, My destinations, Saved journeys, Monthly fare estimate and Favourite routes now each have a Collapse / Expand button in the same spot at the right of the heading, so it never jumps; while collapsed the heading shows how many items are inside (the fare section shows about how much this month), so you know what is there without opening it. Each group (Work / Days off / Family and so on) folds separately for destinations and routes too. Which sections you collapsed is remembered on this device across restarts; everything starts expanded.'],
  ['v3.20', '深夜安全搭法＋機場／口岸專頁：米揀咗兩樣優化。第一，「🌙 深夜安全搭法」：設定可以開關，夜晚 10 點至朝早 6 點查搭法會自動建議開；開咗之後搭法優先排港鐵轉車大站同其他大站、步行路段較短嘅選擇，卡面有「🌙 深夜安全」標籤，最快嗰個照樣顯示並標明「⚡ 最快」，直達／港鐵／小巴接駁保證照舊，唔會收埋任何選擇。老實講明：我哋冇街燈／路面照明資料，呢個只係按車站類型同步行距離嘅估計，唔代表條路一定光或者安全，請以現場環境為準。第二，「✈️ 機場／口岸」專頁：首頁同設定都有入口，香港國際機場、羅湖、落馬洲、港珠澳大橋香港口岸一頁睇晒，㩒一個即刻偵測你而家位置查點去；機場快綫同東鐵綫尾班時間按班次頻率估計並標明，口岸開放時間同證件要求老實寫明以入境事務處／營辦商公布為準，唔會估通關時間。',
    '深夜安全路线＋机场／口岸专页：米选了两样优化。第一，「🌙 深夜安全路线」：设置可以开关，夜晚 10 点至早上 6 点查路线会自动建议开；开了之后路线优先排港铁转车大站和其他大站、步行路段较短的选择，卡面有「🌙 深夜安全」标签，最快那个照样显示并标明「⚡ 最快」，直达／港铁／小巴接驳保证照旧，不会收起任何选择。老实讲明：我们没有街灯／路面照明资料，这个只是按车站类型和步行距离的估计，不代表条路一定光或者安全，请以现场环境为准。第二，「✈️ 机场／口岸」专页：首页和设置都有入口，香港国际机场、罗湖、落马洲、港珠澳大桥香港口岸一页看完，点一个即刻侦测你现在位置查怎么去；机场快线和东铁线末班时间按班次频率估计并标明，口岸开放时间和证件要求老实写明以入境事务处／营办商公布为准，不会估通关时间。',
    'Night-safety journeys plus an Airport & border page — two of Mai’s picks. First, “🌙 Night-safety journeys”: a Settings toggle, suggested automatically when you search between 10pm and 6am. When on, journeys prefer MTR interchange and other major stations with shorter walking legs, labelled “🌙 Night safety”; the fastest option is still shown and labelled “⚡ Fastest”, and the direct / MTR / minibus-feeder guarantees still apply — nothing is hidden. Said plainly: we have no street-lighting data, so this is an estimate from station type and walking distance only and does not promise a lit or safe street; judge conditions on the spot. Second, an “✈️ Airport / border” page from Home and Settings: Hong Kong International Airport, Lo Wu, Lok Ma Chau and the HZMB Hong Kong Port on one page — tap one and we detect where you are now and plan the journey. Airport Express and East Rail last-train times are labelled frequency estimates, and border opening hours and document requirements honestly point to the Immigration Department / operator rather than guessing clearance times.'],
  ['v3.19', '收藏備份／還原＋一鍵截圖求助＋新用戶導覽：米揀咗三樣優化。第一，設定新加「💾 收藏備份／還原」：收藏路線、收藏目的地、收藏行程、分組同設定（主題／語言／字體／經文／無障礙等）可以備份做一個檔案或者一段文字碼，換機或者重裝之後貼返入嚟就還原到；還原可以揀合併（保留而家嘅，加埋備份嘅）或者取代，備份碼打錯或者唔完整會清楚話你知，唔會亂還原。唔包括 GPS 位置、付款資料、車費月結記錄同搜尋歷史，備份只喺你手上，唔會上傳。第二，「🆘 一鍵截圖求助」：㩒一個掣生成求助圖加文字，經系統分享俾家人或者開發者，入面有 App 版本、你而家喺邊一頁、最近查嘅搭法／路線同意見電郵；預設唔包括位置，要俾家人知你喺邊，先自己剔格加入，位置唔會儲存。第三，新用戶第一次開 App 會有三步大字導覽（查車／收藏／分享），隨時跳過；用開嘅朋友唔會俾佢阻住，想重溫可以喺設定「🎓 新用戶導覽」再睇。',
    '收藏备份／还原＋一键截图求助＋新用户导览：米选了三样优化。第一，设置新加「💾 收藏备份／还原」：收藏路线、收藏目的地、收藏行程、分组和设置（主题／语言／字体／经文／无障碍等）可以备份成一个档案或者一段文字码，换机或者重装之后贴回来就还原到；还原可以选合并（保留现在的，加上备份的）或者取代，备份码打错或者不完整会清楚告诉你，不会乱还原。不包括 GPS 位置、付款资料、车费月结记录和搜寻历史，备份只在你手上，不会上传。第二，「🆘 一键截图求助」：点一个按钮生成求助图加文字，经系统分享给家人或者开发者，里面有 App 版本、你现在在哪一页、最近查的路线和意见电邮；默认不包括位置，要给家人知你在哪里，先自己勾格加入，位置不会储存。第三，新用户第一次开 App 会有三步大字导览（查车／收藏／分享），随时跳过；用开的朋友不会被它阻住，想重温可以在设置「🎓 新用户导览」再看。',
    'Backup & restore, one-tap help card and a new-user tour — three of Mai’s picks. First, Settings gains “💾 Backup & restore favourites”: favourite routes, saved destinations, saved journeys, groups and settings (theme, language, font size, verse, accessibility and more) back up to a file or a text code, and paste back after changing phones or reinstalling. Restore can merge (keep mine, add the backup) or replace, and a mistyped or incomplete code is reported clearly — never restored blindly. GPS location, payment data, the fare log and search history are not included, and the backup stays with you, never uploaded. Second, “🆘 One-tap help card”: one tap makes a help image plus text to share with family or the developer — app version, which screen you are on, your last journey/route and the feedback email. Location is excluded by default; tick the box yourself only if you want family to see where you are, and it is never stored. Third, first-time users get a three-step large-text tour (find a ride / favourites / share), skippable any time; existing users are never blocked, and the tour can be replayed from Settings.'],
  ['v3.18', '一鍵返屋企／返工加強＋智能建議＋節日倒數分享卡：米揀咗三樣優化。第一，首頁「我嘅常用」最頂有「🏠 返屋企」「💼 返工」大掣（用返收藏目的地入面嘅屋企／公司，唔使入兩次），掣下面直接寫最快搭法：邊種交通邊條線、下一班約等幾耐、全程約幾耐；攞到即時班次會標明「即時等車」，攞唔到就老實寫估計，未偵測到位置就寫「㩒入查時間」唔亂估，一㩒照舊自動偵測位置查搭法。第二，首頁加咗「💡 你可能想去」智能建議：按你最近搜尋過嘅目的地、收藏目的地用得幾多，同埋你通常邊個鐘數去邊度（例如朝早返工、夜晚返屋企），建議最多三個，一㩒就由你而家位置查點去；🔒 只喺你部機計算，唔會上傳，唔會儲存你嘅位置。設定新加「💡 智能建議」卡，可以關咗佢，或者清除搜尋歷史重新學習。第三，節日倒數分享卡：設定「🎉 節日交通」每張節日卡同首頁節日提示都有分享掣，生成一張圖加文字俾家人朋友——節日祝福、仲有幾多日、通宵班次安排（已公布嘅寫明，未公布嘅老實寫未公布，唔估），加網站連結，繁／簡／英跟你嘅語言；冇收款碼，純粹分享節日安排。',
    '一键回家／上班加强＋智能建议＋节日倒数分享卡：米选了三样优化。第一，首页「我的常用」最顶有「🏠 回家」「💼 上班」大按钮（用回收藏目的地里面的家里／公司，不用入两次），按钮下面直接写最快路线：哪种交通哪条线、下一班约等多久、全程约多久；取到实时班次会标明「实时等车」，取不到就老实写估计，未侦测到位置就写「点入查时间」不乱估，一点照旧自动侦测位置查路线。第二，首页加了「💡 你可能想去」智能建议：按你最近搜寻过的目的地、收藏目的地用得多少，和你通常哪个钟数去哪里（例如早上上班、晚上回家），建议最多三个，一点就由你现在位置查怎么去；🔒 只在你部机计算，不会上传，不会储存你的位置。设定新加「💡 智能建议」卡，可以关掉它，或者清除搜寻历史重新学习。第三，节日倒数分享卡：设定「🎉 节日交通」每张节日卡和首页节日提示都有分享按钮，生成一张图加文字给家人朋友——节日祝福、还有多少日、通宵班次安排（已公布的写明，未公布的老实写未公布，不估），加网站连结，繁／简／英跟你的语言；没有收款码，纯粹分享节日安排。',
    'One-tap Home/Work upgrade + smart suggestions + festival countdown card: three improvements Mai picked. First, Home now starts with big “🏠 Home” and “💼 Work” buttons (using the home/work already in your saved destinations — no entering twice), each showing the fastest journey underneath: which mode and route, how long to the next departure, and the total time. A live wait is labelled live, otherwise it honestly says estimate, and with no position yet it says “Tap to check time” rather than guessing; one tap still detects where you are and plans the journey. Second, Home gains “💡 You may want to go to” smart suggestions: up to three places from your recent searches, how often you use saved destinations, and the time of day you usually go (work in the morning, home in the evening) — one tap plans from where you are now. 🔒 Calculated on your device only, never uploaded, and your location is not stored. A new Settings card can turn suggestions off or clear the search history to relearn. Third, a festival countdown share card: every festival card in Settings and the Home festival notice now has a share button that makes an image plus text for family and friends — greeting, days to go, and the overnight arrangements (announced ones stated, unannounced ones honestly marked as not announced), with the site link, in your language. No payment QR — just the festival arrangements.'],
  ['v3.17', '首班車提示＋班次疏咗提示＋無障礙模式：米揀咗三樣優化。第一，清晨查搭法，每程會標明首班車：未開車會老實寫「尚未開車 · 首班約幾點（按班次頻率估計）」，搭正首班會寫「呢班係首班車」；平安夜同除夕港鐵通宵行駛中唔會誤報未開車，冇班次資料嘅路線唔會亂估。第二，班次異常提示：即時班次同公布班次頻率比較，下一班等候明顯耐過平時班距（超過一點五倍班距兼至少十分鐘），卡面會寫「⚠️ 班次疏咗，預多X分鐘」；只用你部機啱啱攞到嘅即時班次計，唔會作歷史數據，未開車或者班次本身疏嘅時段唔會亂報。第三，設定加咗「♿ 無障礙模式」（輪椅／嬰兒車）：開咗搭法優先排無障礙出入口嘅港鐵站同低地台巴士，綠色小巴無障礙資料不詳、未確認無障礙通道嘅站會排後啲但唔會收埋，卡面同教學會標明 ♿ 或者資料不詳；資料不詳唔等於上唔到，實際以現場為準。唔開就同以前一樣，選擇會記喺呢部機。',
    '首班车提示＋班次疏了提示＋无障碍模式：米选了三样优化。第一，清晨查路线，每程会标明首班车：未开车会老实写「尚未开车 · 首班约几点（按班次频率估计）」，搭正首班会写「这班是首班车」；平安夜和除夕港铁通宵行驶中不会误报未开车，没有班次资料的路线不会乱估。第二，班次异常提示：实时班次和公布班次频率比较，下一班等候明显耐过平时间距（超过一点五倍班距兼至少十分钟），卡面会写「⚠️ 班次疏了，预多X分钟」；只用你部机刚刚取到的实时班次计，不会作历史数据，未开车或者班次本身疏的时段不会乱报。第三，设置加了「♿ 无障碍模式」（轮椅／婴儿车）：开了路线优先排无障碍出入口的港铁站和低地台巴士，绿色小巴无障碍资料不详、未确认无障碍通道的站会排后些但不会收起，卡面和教学会标明 ♿ 或者资料不详；资料不详不等于上不到，实际以现场为准。不开就和以前一样，选择会记在这部机。',
    'First-service notes, sparse-service warning and Accessible mode — three of Mai’s picks. First, early-morning journeys now label the first service on every leg: before service starts the card and teaching steps honestly say “Service not started yet · First service about HH:MM (estimated from frequency)”, and boarding the first departure is labelled “This is the first service”. Christmas Eve and New Year’s Eve overnight MTR services are respected and never reported as not started, and routes without frequency data are never guessed. Second, a sparse-service warning compares live times with the published frequency: when the next live departure is clearly later than the usual headway (over 1.5× the headway and at least 10 minutes), the card says “⚠️ Service is sparse — allow about X min extra”. It uses only the live gap your device just observed — no fabricated history — and stays quiet before the first service or in genuinely sparse periods. Third, Settings gains “♿ Accessible mode” (wheelchair / stroller): journeys then prefer MTR stations with step-free entrances and low-floor buses, while green minibuses (accessibility unknown) and stations not confirmed step-free rank lower but are never hidden, with ♿ / unknown labels on cards and in the teaching steps. Unknown does not mean boarding is impossible; conditions on the day prevail. Off means exactly as before, and your choice is remembered on this device.'],
  ['v3.16', '離線模式加強＋收藏分組：米揀咗嘅優化最後一批。第一，冇網絡都照查到車：網站版會預先快取成個介面同路線／車站／車費／班次／無障礙資料，App 版資料本身喺裝置入面；離線嗰陣頁頂會出橫額，寫明資料日期同快取時間，路線、車站同行程搜尋照用裝置資料。攞唔到即時班次會老實標明「📴 離線 · 暫無即時班次」同上次成功攞到即時資料嘅時間，唔會扮即時、唔會扮冇車；顯示嘅時間係班次估計。連返網會自動回復即時。第二，收藏可以分組：內置「返工／放假／屋企人」三組，仲可以自己加組、改名、刪除組（刪組唔會刪收藏，入面嘅會變返未分組）；收藏路線同收藏目的地都可以揀組，收藏頁上面㩒組篩選，每項可以用 ↑↓ 調次序。舊收藏自動變「未分組」，一樣都唔會唔見；首頁目的地快掣照舊用得最多排前。分組只存喺你部裝置。',
    '离线模式加强＋收藏分组：米选的优化最后一批。第一，没有网络都照样查到车：网站版会预先快取整个介面和路线／车站／车费／班次／无障碍资料，App 版资料本身在装置里面；离线时页顶会出横额，写明资料日期和快取时间，路线、车站和行程搜索照用装置资料。取不到实时班次会老实标明「📴 离线 · 暂无实时班次」和上次成功取到实时资料的时间，不会扮实时、不会扮没有车；显示的时间是班次估计。连返网会自动回复实时。第二，收藏可以分组：内置「返工／放假／屋企人」三组，还可以自己加组、改名、删除组（删组不会删收藏，里面的会变返未分组）；收藏路线和收藏目的地都可以选组，收藏页上面点组筛选，每项可以用 ↑↓ 调次序。旧收藏自动变「未分组」，一样都不会不见；首页目的地快按钮照旧用得最多排前。分组只存在你部装置。',
    'Stronger offline mode + favourite groups: the final batch of Mai’s chosen optimisations. First, no network still finds your bus: the website pre-caches the whole interface plus route, stop, fare, frequency and accessibility data, and the app carries its data on-device. Offline, a banner at the top names the data date and when it was cached, and route, stop and journey search keep working from on-device data. When live times cannot be fetched they are honestly labelled “📴 Offline · no live times” with the time live data last succeeded — never dressed up as live, never as no service; times shown are timetable estimates. Reconnecting restores live times automatically. Second, favourites can be grouped: built-in Work / Days off / Family groups, plus your own groups you can create, rename and delete (deleting a group never deletes favourites — they become Ungrouped). Favourite routes and destinations can each be assigned a group, the Favourites tab filters by group, and ↑↓ reorders within a group. Existing favourites migrate to Ungrouped, none lost; home destination quick buttons still show most-used first. Groups stay on your device only.'],
  ['v3.15', '分享位置俾家人＋車費月結估算：米揀咗嘅優化第二批。第一，搭緊車嗰陣，喺搭法詳情㩒「📍 分享我而家位置俾家人」，會即刻重新偵測你而家位置，經系統分享俾屋企人：位置時間、去緊邊度、搭緊邊條線、仲有約幾多個站同預計幾耐到（估計，位置唔喺搭法附近就唔會亂估），加一條 Google 地圖連結，一㩒就睇到你喺邊。老實講明：呢個係㩒嗰刻嘅一次性位置，唔會自動更新，唔係即時追蹤，想更新要再㩒多次；位置只係因為你㩒咗分享先俾對方睇，米等車唔會儲存。偵測唔到位置會老實話你知，唔會分享錯位置；落車提醒全屏提示嗰陣都有呢個掣。第二，車費月結估算：搭完喺搭法詳情㩒「🧾 搭咗呢程，記低車費」，就會記低日期、交通工具、路線同車費估計；「收藏」頁新加「🧾 車費月結估算」，按月睇估計總車費、程數同每種交通工具幾多，可以睇返上個月、手動加一程、刪除一程或者清除全部（要確認），仲可以分享／匯出本月小結。車費係估算，巴士轉巴士優惠（BBI）冇公開資料未能計入，實際可能俾少啲；車費資料暫缺嘅程會標明未計入，唔會當 $0。記錄只存喺你部裝置，冇上載。',
    '分享位置给家人＋车费月结估算：米选的优化第二批。第一，乘车时在路线详情点「📍 分享我现在位置给家人」，会即刻重新侦测你现在位置，经系统分享给家人：位置时间、正在去哪里、正在乘哪条线、还有约多少个站和预计多久到（估计，位置不在路线附近就不会乱估），加一条 Google 地图链接，一点就看到你在哪里。老实讲明：这个是点击那刻的一次性位置，不会自动更新，不是实时追踪，想更新要再点多次；位置只是因为你点了分享才给对方看，米等车不会储存。侦测不到位置会老实告诉你，不会分享错位置；下车提醒全屏提示时也有这个按钮。第二，车费月结估算：乘完在路线详情点「🧾 乘了这程，记下车费」，就会记下日期、交通工具、路线和车费估计；「收藏」页新加「🧾 车费月结估算」，按月看估计总车费、程数和每种交通工具多少，可以看回上个月、手动加一程、删除一程或者清除全部（要确认），还可以分享／导出本月小结。车费是估算，巴士转巴士优惠（BBI）没有公开资料未能计入，实际可能付少些；车费资料暂缺的程会标明未计入，不会当 $0。记录只存在你部装置，没有上载。',
    'Share your location with family, plus a monthly fare estimate — the second batch of Mai’s picks. First, while riding, tap “📍 Share my location with family” in the journey details: it takes a fresh GPS fix at that moment and sends it through the system share sheet — the location time, where you are heading, which route you are on, about how many stops remain and the estimated arrival (labelled an estimate, and omitted rather than guessed when your position is not near the journey), plus one Google Maps link so family can see where you are in one tap. Said plainly: this is a one-time snapshot of the moment you tapped, it does not update automatically and is not live tracking — tap again for a newer position. Your location is shared only because you tapped share, and Mai Dang Che never stores it. If no fix is available it says so honestly instead of sharing a wrong place, and the same button sits on the full-screen get-off alert. Second, monthly fare estimate: after riding, tap “🧾 I rode this — log the fare” to record the date, mode, route and fare estimate. Favourites gains “🧾 Monthly fare estimate” with the month’s estimated total, trip count and a by-mode breakdown; browse previous months, add a trip manually, delete one trip or clear all (with confirmation), and share/export the monthly summary. Fares are estimates — bus-to-bus interchange (BBI) discounts have no public dataset and are not counted, so you may actually pay less; trips with fare data unavailable are labelled and excluded, never counted as $0. Records stay on your device only, never uploaded.'],
  ['v3.14', '轉車時間校正＋小巴即時提示＋節日交通一頁：米揀咗三樣優化一齊做。第一，港鐵轉車步行時間以前只計站與站直線距離，同站轉綫近乎當 0 分鐘，美孚、金鐘、九龍塘、北角呢啲長通道站嚴重低估；尖沙咀去尖東、旺角去旺角東更加因為距離太遠，以前根本唔會出現喺搭法入面。而家每個轉車站按實際通道估計分鐘（美孚約6分鐘、尖沙咀↔尖東約7分鐘、旺角↔旺角東約8分鐘；太子、油塘、調景嶺同月台轉車照約1分鐘），全程時間、排序同教學步驟都用返呢個數，標明係估計，長通道會提你預鬆少少。第二，綠色小巴加咗即時覆蓋標籤：查路線、附近同搭法每程都會寫明「有即時班次」「有班次時間（按班次表）」定「暫無即時班次資料」，查路線嗰陣會預先查埋先俾你睇，唔使㩒入去先知有冇即時。第三，設定加咗「🎉 節日交通」一頁，聖誕／新年已公布安排、農曆新年（2027年2月5日年三十、2月6日年初一）同復活節（2027年3月26日耶穌受難節至3月29日）一頁睇晒；未公布嘅通宵／加密班次會老實寫明未公布，唔會估，進行中嘅節日會自動標示；通知入面嘅節日安排㩒入都開到呢頁。',
    '转车时间校正＋小巴实时提示＋节日交通一页：米选了三样优化一起做。第一，港铁转车步行时间以前只计站与站直线距离，同站转线近乎当 0 分钟，美孚、金钟、九龙塘、北角这些长通道站严重低估；尖沙咀去尖东、旺角去旺角东更因为距离太远，以前根本不会出现在路线里面。现在每个转车站按实际通道估计分钟（美孚约6分钟、尖沙咀↔尖东约7分钟、旺角↔旺角东约8分钟；太子、油塘、调景岭同站台转车照约1分钟），全程时间、排序和教学步骤都用这个数，标明是估计，长通道会提醒你预留多一点。第二，绿色小巴加了实时覆盖标签：查路线、附近和路线每程都会写明「有实时班次」「有班次时间（按班次表）」还是「暂无实时班次资料」，查路线时会预先查好才给你看，不用点进去才知有没有实时。第三，设置加了「🎉 节日交通」一页，圣诞／新年已公布安排、农历新年（2027年2月5日年三十、2月6日年初一）和复活节（2027年3月26日耶稣受难节至3月29日）一页看完；未公布的通宵／加密班次会老实写明未公布，不会估，进行中的节日会自动标示；通知里面的节日安排点进去也开到这一页。',
    'Realistic interchange times, minibus live badges and a festival page — three of Mai’s picks in one update. First, MTR interchange walking used to be straight-line distance between station coordinates, so a same-station change cost almost 0 minutes and long-corridor stations such as Mei Foo, Admiralty, Kowloon Tong and North Point were badly understated; Tsim Sha Tsui ↔ East Tsim Sha Tsui and Mong Kok ↔ Mong Kok East never appeared in journeys at all because they sat beyond the transfer cap. Now every interchange uses realistic platform-to-platform minutes (Mei Foo about 6, Tsim Sha Tsui ↔ East Tsim Sha Tsui about 7, Mong Kok ↔ Mong Kok East about 8; cross-platform changes at Prince Edward, Yau Tong and Tiu Keng Leng stay about 1), feeding journey totals, ordering and the teaching steps, labelled as estimates, with a “allow a little extra” note on long walks. Second, green minibuses get a live-coverage badge in route search, Nearby and every journey leg — “Live times”, “Times from timetable” or “No live times right now” — and route search checks ahead so you know before opening the route. Third, Settings gains a “🎉 Festival transport” page: the announced Christmas/New Year arrangements, Lunar New Year (New Year’s Eve 5 Feb 2027, New Year’s Day 6 Feb) and Easter (Good Friday 26 Mar to Easter Monday 29 Mar 2027) on one page; unannounced overnight or extra services are said plainly, never guessed, the current festival is highlighted automatically, and tapping the festival notice opens the same page.'],
  ['v3.13', '搭法一鍵分享俾家人＋新年版面：米揀咗兩樣優化（出門倒數唔要，就唔做）。而家揀好搭法㩒「分享行程」，會生成一張圖加一段文字，一齊經系統分享俾屋企人（WhatsApp 都得）：起點去目的地、每程點搭、出發同到達時間（標明估計）、分享嗰刻嘅即時下一班（標明幾點查，冇即時班次會老實寫明）、車費，網站連結只出現一次，唔會重複；繁／簡／英跟你嘅語言，圖入面係草帽米仔標誌。另一樣係新年版面：每年 12 月 31 日至 1 月 1 日自動出除夕／新年祝福、標題隔離煙花、背景彩紙（喺內容後面，唔遮字唔阻撳掣，減少動態設定會自動停），通知一行會顯示除夕通宵港鐵安排，1 月 2 日自動消失；設定場景主題色加咗金色「新年快樂」主題，鍾意先揀，唔會強制轉你嘅主題。聖誕 12 月 24 至 26 日版面照舊。',
    '路线一键分享给家人＋新年版面：米选了两样优化（出门倒数不要，就不做）。现在选好路线点「分享行程」，会生成一张图加一段文字，一起经系统分享给家人（WhatsApp 也可以）：起点去目的地、每程怎么搭、出发和到达时间（标明估计）、分享那刻的实时下一班（标明几点查，没有实时班次会老实写明）、车费，网站链接只出现一次，不会重复；繁／简／英跟你的语言，图里面是草帽米仔标志。另一项是新年版面：每年 12 月 31 日至 1 月 1 日自动出除夕／新年祝福、标题旁边烟花、背景彩纸（在内容后面，不遮字不阻点击，减少动态设置会自动停），通知一行会显示除夕通宵港铁安排，1 月 2 日自动消失；设置场景主题色加了金色「新年快乐」主题，喜欢才选，不会强制转你的主题。圣诞 12 月 24 至 26 日版面照旧。',
    'One-tap journey sharing for family, plus a New Year look: Mai picked two improvements (the leave-by countdown was declined, so it is not built). Tap Share journey on a chosen option and an image plus message go together through the system share sheet (WhatsApp included): origin to destination, every leg, departure and arrival labelled as estimates, the live next departure at the moment of sharing labelled with the time checked (or an honest no-live note), the fare, and the site link exactly once, never duplicated. Traditional, Simplified and English follow your language, and the image carries the straw-hat logo. Also new: every 31 December to 1 January the app shows a New Year greeting, fireworks beside the title and gentle confetti behind the cards (never over text or taps, off under reduced-motion), the one-line notice names the New Year’s Eve overnight MTR arrangements, and it switches itself off on 2 January. Settings gains an optional gold “Happy New Year” scene theme — never forced. The Christmas 24–26 December look is unchanged.'],
  ['v3.12', '經文庫加到 365 句：之前老實講過經文庫得 178 句，未夠一年 365 日每日唔同；今次加多 187 句，合共 365 句獨一無二，全部短句附出處，繁／簡／英齊，節日經文照舊排頭、每日 8 句照舊按日期抽選，第一句全年唔會重複。位置、展開收起、今日唔再顯示同設定關閉全部照舊，唔想睇可以喺設定「🕊 每日經文」關咗佢，尊重唔同信仰。',
    '经文库加到 365 句：之前老实讲过经文库得 178 句，未够一年 365 日每日不同；今次加多 187 句，合共 365 句独一无二，全部短句附出处，繁／简／英齐，节日经文照旧排头、每日 8 句照旧按日期抽选，第一句全年不会重复。位置、展开收起、今日不再显示和设置关闭全部照旧，不想看可以在设置「🕊 每日经文」关掉它，尊重不同信仰。',
    'Verse library reaches 365: we said honestly before that the pool held 178 verses, not yet one for every day of the year. This update adds 187 more — 365 unique short verses in total, always with reference, in Traditional, Simplified and English. Festival verses still come first, the daily 8 are still drawn by date, and the first verse now does not repeat within a year. Position, expand/collapse, hide-for-today and the Settings off switch are unchanged; turn it off in Settings → Daily verse if you prefer — every faith respected.'],
  ['v3.11', '尾班車提醒加落車震機加強：夜晚查搭法，而家每程都會標明係咪尾班車——下一班就係尾班會寫「呢班係尾班車，唔好錯過」，尾班已開出會老實寫「今晚冇車」同下一班約幾點，轉車趕唔切尾班接駁都會喺卡面警告，唔使去到站先知；平安夜同除夕港鐵通宵照樣計，唔會誤報尾班已過。時間按班次頻率估計，會標明估計。落車提醒就加強咗：就到落車站全屏大字「下一站落車」加站名，震機每 4 秒震一次，㩒「知道喇」先停，電話放袋都感覺到；設定「提醒」可以關震機。網站版要保持頁面開住先會響，App 版照舊背景都得。',
    '末班车提醒加下车震机加强：晚上查路线，现在每程都会标明是不是末班车——下一班就是末班会写「这班是末班车，不要错过」，末班已开出会老实写「今晚没车」和下一班约几点，转车赶不上末班接驳也会在卡面警告，不用去到站才知；平安夜和除夕港铁通宵照样计，不会误报末班已过。时间按班次频率估计，会标明估计。下车提醒加强了：就到下车站全屏大字「下一站下车」加站名，震机每 4 秒震一次，点「知道了」才停，电话放袋都感觉到；设置「提醒」可以关震机。网站版要保持页面开着才会响，App 版照旧背景都得。',
    'Last-service warnings and a stronger get-off alert: at night every leg now says whether it is the last service — “This is the last service, do not miss it”, an honest “no more tonight” with the next service time after the last one has gone, and a warning on the card if a connection misses the last onward service, so you know before reaching the stop. Christmas Eve and New Year’s Eve overnight MTR services are respected and never reported as finished early. Times are estimated from published frequency and labelled as estimates. The get-off alert now shows a full-screen “Get off at the next stop” with the stop name and vibrates every 4 seconds until you tap Got it, so a phone in your pocket still gets noticed; vibration can be turned off in Settings → Reminders. On the website the page must stay open; the app works in the background as before.'],
  ['v3.10', '法律聲明補齊：米嘅律師朋友提醒要留意私隱、免責、同營辦商冇關嘅聲明同商標全名，我哋逐項對照原有條款，補齊缺少嘅部分。設定「使用條款及免責聲明」而家有完整私隱及個人資料政策（位置唔儲存、收藏只存裝置、匿名統計唔用 cookie 唔存 IP、意見自願提交、付款經第三方服務、冇帳戶唔使密碼）；免責條款寫明資料延誤或者唔準確引致錯過班車等損失、車費同無障礙只供參考、外部連結由第三方負責；聲明寫明米等車係獨立個人項目，同各營辦商同政府冇從屬、合作、授權或者背書關係；資料來源同聲明入面用返營辦商全名——香港鐵路有限公司、九龍巴士（一九三三）有限公司、龍運巴士有限公司、城巴有限公司，介面簡稱照舊方便閱讀。多謝米同律師朋友提醒🙏',
    '法律声明补齐：米的律师朋友提醒要留意私隐、免责、与营办商无关的声明和商标全名，我们逐项对照原有条款，补齐缺少的部分。设置「使用条款及免责声明」现在有完整私隐及个人资料政策（位置不储存、收藏只存装置、匿名统计不用 cookie 不存 IP、意见自愿提交、付款经第三方服务、没有账户不用密码）；免责条款写明资料延误或不准确引致错过班车等损失、车费和无障碍只供参考、外部链接由第三方负责；声明写明米等车是独立个人项目，与各营办商和政府没有从属、合作、授权或背书关系；资料来源和声明里面用回营办商全名——香港铁路有限公司、九龙巴士（一九三三）有限公司、龙运巴士有限公司、城巴有限公司，界面简称照旧方便阅读。谢谢米和律师朋友提醒🙏',
    'Legal notices completed: Mai’s lawyer friend flagged privacy, disclaimer, non-affiliation and trademark full names, so we audited the existing terms item by item and filled the gaps. Terms & disclaimer in Settings now has a full privacy & personal data policy (location never stored, favourites on-device only, anonymous statistics with no cookies and no stored IPs, voluntary feedback, third-party payment services, no accounts or passwords); the disclaimer covers losses from delayed or inaccurate data such as missed services, fares/accessibility for reference only, and third-party external links; the statement makes clear Mai Dang Che is an independent personal project with no affiliation, partnership, authorisation or endorsement from operators or government; and data sources/statements now use operators’ full names — MTR Corporation Limited, The Kowloon Motor Bus Co. (1933) Ltd, Long Win Bus Company Limited and Citybus Limited — while short names stay in the interface for readability. Thank you to Mai and the lawyer friend 🙏'],
  ['v3.09', '常用路線下一班版面修好：米影相話我知，首頁「常用路線下一班」6 號車嗰行亂晒，「往尖沙咀碼頭・興華街上車」俾擠到一個字一行直落，等車時間牌又疊住。原因係嗰行冇換行，等車牌佔晒闊度，目的地文字冇位。而家路線牌同目的地喺第一行正常顯示，等車時間牌搬去第二行自己一排，窄機同特大字都唔會再直排或者重疊；順便檢查埋收藏、附近同路線結果嗰啲行，同一類擠壓一齊修好。多謝米影相俾意見🙏',
    '常用路线下一班版面修好：米拍照告诉我，首页「常用路线下一班」6 号车那行乱晒，「往尖沙咀码头・兴华街上车」被挤到一个字一行直落，等车时间牌又叠住。原因是那行没有换行，等车牌占晒宽度，目的地文字没有位。现在路线牌和目的地在第一行正常显示，等车时间牌搬去第二行自己一排，窄机和特大字都不会再直排或者重叠；顺便检查埋收藏、附近和路线结果那些行，同一类挤压一齐修好。谢谢米拍照给意见🙏',
    'Favourite-route next departures layout fixed: Mai photographed Home — the route 6 row under “Next departures on favourite routes” was a mess, “to Tsim Sha Tsui Ferry Pier · board at Hing Wah Street” squeezed into one character per line with the waiting-time chips overlapping. The row never wrapped, so the chips took the whole width and left the destination no room. Route badge and destination now sit properly on the first line and the waiting-time chips get their own line below; narrow phones and the largest font size no longer go vertical or overlap. Favourites, Nearby and route-result rows were audited for the same squeeze and guarded too. Thank you for the photo 🙏'],
  ['v3.08', '嚴重提示可以收起：米影相話我知，聖誕日首頁「嚴重服務／天氣提示」紅色大卡（強烈季候風信號）佔咗半個畫面，提示完想有收起選項。而家展開嗰陣右上角有「收起 ▴」，㩒完收成一行紅色摘要（例「⚠️ 強烈季候風信號生效中」），唔阻查車；「展開 ▸」同「收起 ▴」係右邊同一個位，㩒完唔會跳。收起咗會記喺呢部機，重新開 App 都係一行；但如果有新嘅嚴重提示或者升級（例如多咗八號風球），會自動重新展開提醒你，唔會收埋唔知。展開嗰陣「🧭 搵替代搭法」照舊喺度。多謝米影相俾意見🙏',
    '严重提示可以收起：米拍照告诉我，圣诞日首页「严重服务／天气提示」红色大卡（强烈季候风信号）占了半个画面，提示完想有收起选项。现在展开时右上角有「收起 ▴」，点完收成一行红色摘要（例「⚠️ 强烈季候风信号生效中」），不阻查车；「展开 ▸」和「收起 ▴」是右边同一个位，点完不会跳。收起了会记在这部机，重新开 App 都是一行；但如果有新的严重提示或者升级（例如多了八号风球），会自动重新展开提醒你，不会收埋不知。展开时「🧭 找替代路线」照旧在那里。谢谢米拍照给意见🙏',
    'Major alert can be collapsed: Mai photographed Home on Christmas Day — the big red “Major service / weather alert” card (Strong Monsoon Signal) took half the screen, and he asked for a collapse option once read. Expanded, it now has “Collapse ▴” at the top right; tapping tucks it into one red summary line (e.g. “⚠️ Strong Monsoon Signal in force”) so search is unblocked, and Expand ▸ / Collapse ▴ share the same spot on the right so the control never jumps. Collapsing is remembered on this device across reloads — but a new or escalated alert (say a No. 8 signal joining) re-expands automatically, so nothing serious stays hidden. “🧭 Find an alternative journey” remains in the expanded card. Thank you for the photo 🙏'],
  ['v3.07', '搭法按時間由短至長排：米影相話全程港鐵 53 分鐘明明最快，卻排喺 57、59 分鐘後面第三位，時間應該由最短開始顯示。原因係上一版為咗唔好俾全程港鐵沉底，固定咗佢入頭三位，冇跟返時間排；而家保證顯示嘅搭法（全程港鐵、直達、接駁港鐵、小巴接駁）照樣保留，但全部按總時間由短至長入列，最快嗰個排第一。揀「最平／最少步行／最少轉車／無障礙」就按嗰個準則排；「直達優先／港鐵優先／巴士小巴優先」嗰類先排，類入面照時間短至長。即時班次更新令時間變咗會重新排，展開緊嘅教學同睇緊嘅位置會保留，唔會跳走。多謝米影相指正🙏',
    '搭法按时间由短至长排：米拍照说全程港铁 53 分钟明明最快，却排在 57、59 分钟后面第三位，时间应该由最短开始显示。原因是上一版为了不让全程港铁沉底，固定了它进头三位，没有跟回时间排；现在保证显示的搭法（全程港铁、直达、接驳港铁、小巴接驳）照样保留，但全部按总时间由短至长入列，最快那个排第一。选「最平／最少步行／最少转车／无障碍」就按那个准则排；「直达优先／港铁优先／巴士小巴优先」那类先排，类里面照时间短至长。实时班次更新令时间变了会重新排，展开中的教学和看着的位置会保留，不会跳走。谢谢米拍照指正🙏',
    'Journeys sorted shortest first: Mai’s screenshot showed the all-MTR option at 53 minutes — the fastest — sitting third behind 57 and 59 minutes, and said times should start from the shortest. The previous release had pinned all-MTR into the top three so it could not sink out of sight, without regard to its time. Guaranteed options (all-MTR, direct, feeder-to-MTR, minibus feeders) are still always shown, but now every card sits at its own total-duration position, fastest first. Cheapest / least walking / fewest changes / step-free sort by that criterion instead; Direct first / MTR first / Bus-minibus first put that category first, shortest first inside it. When live departures change a total, the list re-sorts while keeping your expanded directions and scroll position. Thank you for the screenshot 🙏'],
  ['v3.06', '全程港鐵搭法放返頭三位：米更新後再查長沙灣去羅湖，話始終冇長沙灣站轉東鐵嗰個方法。查返原來全程港鐵（步行去長沙灣站，荃灣綫轉觀塘綫再轉東鐵綫）有生成，但即時班次重排嗰陣，巴士有即時班次排晒前面，純港鐵俾推到第 12 位最尾，要拉到最底先見到，睇落好似冇咗。而家全程港鐵搭法保留頭三位顯示，㩒「全部」定「港鐵優先」都一眼見到，仲加咗「🚇 全程港鐵」標籤同接駁港鐵分開。多謝米即刻影相話我知🙏',
    '全程港铁搭法放回头三位：米更新后再查长沙湾去罗湖，说始终没有长沙湾站转东铁那个方法。查回原来全程港铁（步行去长沙湾站，荃湾线转观塘线再转东铁线）有生成，但实时班次重排时，巴士有实时班次排在前面，纯港铁被推到第 12 位最后，要拉到最底才见到，看起来好像没有了。现在全程港铁搭法保留头三位显示，点「全部」或「港铁优先」都一眼见到，还加了「🚇 全程港铁」标签和接驳港铁分开。谢谢米即刻拍照告诉我🙏',
    'All-MTR journey kept in the top three: Mai searched Cheung Sha Wan to Lo Wu again and said the walk-to-Cheung-Sha-Wan-station East Rail option was still missing. It was being generated, but live-first re-ranking pushed it to 12th — the very last card — behind every bus with live times, so it looked absent. The all-MTR option now keeps a top-three slot under both All and MTR first, with a “🚇 All-MTR” tag to tell it apart from feeder-plus-MTR options. Thank you for the screenshot straight away 🙏'],
  ['v3.05', '等車時間計入總時間，純港鐵搭法唔再漏：米同 Google 地圖對比長沙灣去羅湖，發現 86A 寫住「下一班 55 分鐘」但總時間只係 70 分鐘、到達時間仲早過開車，根本唔合理；Google 最快嘅步行去長沙灣站轉荃灣綫、觀塘綫、東鐵綫，米等車又冇顯示。而家總時間會用真實等車時間計：先用班次頻率估下一班幾時到，即時班次到咗再更新，下一班要等成粒鐘嘅搭法會排返後面，唔會扮快；步行去港鐵站、全程港鐵（可以轉兩次車）嘅搭法而家會生成同保留顯示；東鐵、屯馬、東涌、機場快綫車程按本身速度計，唔再一律當市區綫咁慢。多謝米影相俾我對比🙏',
    '等车时间计入总时间，纯港铁搭法不再漏：米和 Google 地图对比长沙湾去罗湖，发现 86A 写着「下一班 55 分钟」但总时间只是 70 分钟、到达时间还早过开车，根本不合理；Google 最快的步行去长沙湾站转荃湾线、观塘线、东铁线，米等车又没有显示。现在总时间会用真实等车时间计：先用班次频率估下一班何时到，即时班次到了再更新，下一班要等一小时的搭法会排回后面，不会扮快；步行去港铁站、全程港铁（可以转两次车）的搭法现在会生成和保留显示；东铁、屯马、东涌、机场快线车程按本身速度计，不再一律当市区线那么慢。多谢米拍照给我对比🙏',
    'Waiting time now counts in the total, and pure-MTR journeys are no longer missing: Mai compared Cheung Sha Wan to Lo Wu with Google Maps and found 86A saying “next bus 55 minutes” yet totalling 70 minutes, arriving before it even departed; Google’s fastest — walk to Cheung Sha Wan station, Tsuen Wan Line, Kwun Tong Line, East Rail — was not shown at all. Totals now use the real first-leg wait, first from the frequency grid and then from live departures, so a bus an hour away ranks honestly behind sooner options instead of pretending to be fast. Walk-to-station all-MTR journeys (up to two interchanges) are now generated and kept visible, and East Rail / Tuen Ma / Tung Chung / Airport Express ride times use their own faster speeds. Thanks Mai for the comparison screenshots 🙏'],
  ['v3.04', '每日 8 句經文，節日經文撳完接日常：米話一開頭節日經文好好，想撳「下一句」完晒節日經文之後，仲有多 8 句日常經文，節日經文不變，每日日常 8 句隨機變，最好一年 365 日都唔同。而家聖誕、復活節、新年、農曆新年照舊節日經文排頭，撳完就接嗰日嘅 8 句日常經文；平日就係嗰 8 句，展開會寫明「今日經文第幾／共幾句」，撳到最後一句，掣會變「返第一句」。經文庫由 32 句擴大到 178 句（出門、平安、等候、鼓勵、感恩、力量主題，全部短句附出處，繁／簡／英齊）。老實講：未夠 365 句獨一無二，第一句會隔 178 日先重複；但每日 8 句嘅組合按日期抽選，同一日人人一樣、每日都唔同組，全年唔會撞組。經文位置、展開收起同一個位、關閉選擇全部照舊，唔想睇可以喺設定關咗佢，尊重唔同信仰。多謝米俾意見🙏',
    '每日 8 句经文，节日经文点完接日常：米说一开头节日经文很好，想点「下一句」完晒节日经文之后，还有多 8 句日常经文，节日经文不变，每日日常 8 句随机变，最好一年 365 日都不同。现在圣诞、复活节、新年、农历新年照旧节日经文排头，点完就接那日的 8 句日常经文；平日就是那 8 句，展开会写明「今日经文第几／共几句」，点到最后一句，按钮会变「回第一句」。经文库由 32 句扩大到 178 句（出门、平安、等候、鼓励、感恩、力量主题，全部短句附出处，繁／简／英齐）。老实讲：未够 365 句独一无二，第一句会隔 178 日才重复；但每日 8 句的组合按日期抽选，同一日人人一样、每日都不同组，全年不会撞组。经文位置、展开收起同一个位、关闭选择全部照旧，不想看可以在设置关掉它，尊重不同信仰。谢谢米给意见🙏',
    'Eight daily verses, festival verses flowing into everyday ones: Mai liked the festival verse first and asked that after tapping through the festival verses there be 8 more everyday verses — festival verses unchanged, the daily 8 changing every day, ideally different all 365 days. Christmas, Easter, New Year and Lunar New Year still lead with their festival verses, then Next verse continues into that day’s 8 daily verses; on ordinary days the 8 are the sequence. Expanded view shows “Verse X of Y today”, and on the last verse the button becomes “Back to first”. The verse pool grows from 32 to 178 short verses (going out, peace, waiting, encouragement, gratitude, strength — always with reference, in Traditional, Simplified and English). Honestly: not yet 365 unique verses, so the first verse repeats after 178 days; but each day’s set of 8 is drawn by date — the same for everyone that day, a different set every day, never repeating a set within the year. Position, same-spot expand/collapse and close choices are unchanged; turn it off in Settings if you prefer — every faith respected. Thank you for the idea 🙏'],
  ['v3.03', '經文搬去首頁最頂，展開收起同一個位：米話想將段經文放喺一開始上面，而家經文一行就喺首頁最頂、天氣通知下面、大掣上面，一開 App 就見到，查車照樣喺下面做主角。「展開」同「收起」而家係同一行右邊同一個掣，㩒完唔會跳去第二度，唔使搵。展開之後「下一句」隔離有多個關閉選擇：「今日唔再顯示」收埋今日、聽日自動返嚟；「關閉經文」就完全關閉，想睇返去設定「🕊 每日經文」開返。節日經文同每日一句照舊，尊重唔同信仰。多謝米俾意見🙏',
    '经文搬去首页最顶，展开收起同一个位：米说想将段经文放在一开始上面，现在经文一行就在首页最顶、天气通知下面、大按钮上面，一开 App 就见到，查车照样在下面做主角。「展开」和「收起」现在是同一行右边同一个按钮，点完不会跳去第二处，不用找。展开之后「下一句」旁边有多个关闭选择：「今天不再显示」收起今天、明天自动回来；「关闭经文」就完全关闭，想看回去设置「🕊 每日经文」开返。节日经文和每日一句照旧，尊重不同信仰。谢谢米给意见🙏',
    'Verse at the very top of Home, Expand and Collapse in the same spot: Mai asked for the verse right at the start, so the one line now sits at the top of Home, under the weather notice and above the big buttons — seen the moment the app opens, with journey search still leading below. Expand and Collapse are now the same pill at the right end of that line; it never jumps elsewhere, so there is nothing to hunt for. Beside Next verse after expanding there are now close choices: “Hide for today” tucks it away until tomorrow, and “Turn off verse” switches it off until you turn it back on in Settings → “🕊 Daily verse”. Festival and daily verses carry on as before — every faith respected. Thank you for the idea 🙏'],
  ['v3.02', '經文收成一行，唔阻查車：米試完經文卡，話幾好但佔太多位置，問可唔可以唔用嗰個位、改用展開方式睇。而家經文收成一行，同天氣通知差唔多高：「🕊 今日經文：你出你入，耶和華要保護你…（詩篇 121:8）展開 ▸」，首頁即刻慳返好多位，查車照樣係主角。㩒「展開」先出完整經文、下一句同關閉掣，㩒「收起」返一行；每次開 App 都預設收起，唔會自己彈開阻住你。聖誕、復活節、新年、農曆新年嗰行會寫明節日經文（例如「🎄 聖誕經文」）。唔想睇嘅朋友照舊可以喺設定「🕊 每日經文」關咗佢，成行都唔會出，尊重唔同信仰。多謝米試完即刻俾意見🙏',
    '经文收成一行，不阻查车：米试完经文卡，说几好但占太多位置，问可不可以不用那个位、改用展开方式看。现在经文收成一行，和天气通知差不多高：「🕊 今日经文：你出你入，耶和华要保护你…（诗篇 121:8）展开 ▸」，首页即刻省回好多位，查车照样是主角。点「展开」才出完整经文、下一句和关闭按钮，点「收起」回一行；每次开 App 都预设收起，不会自己弹开阻住你。圣诞、复活节、新年、农历新年那行会写明节日经文（例如「🎄 圣诞经文」）。不想看的朋友照旧可以在设置「🕊 每日经文」关掉它，整行都不会出，尊重不同信仰。多谢米试完即刻给意见🙏',
    'Verse on one line, never blocking search: Mai tried the verse card, liked it, but said it took too much space and asked for an expand-to-read layout instead. The verse now sits on a single line, about the height of the weather notice: “🕊 Verse today: The LORD will watch over your coming and going… (Psalm 121:8) Expand ▸”, giving Home its space back with journey search still leading. Tap Expand for the full verse, the next verse and the close button; tap Collapse to return to one line. It starts collapsed every time you open the app, never springing open in your way. At Christmas, Easter, New Year and Lunar New Year the line names the festival verse (e.g. “🎄 Christmas verse”). If you would rather not see it, turn it off in Settings → “🕊 Daily verse” and the whole line disappears — every faith respected. Thank you for trying it and telling me straight away 🙏'],
  ['v3.01', '每日經文：米想加少少聖經經文元素，先試試個版面。首頁大掣下面加咗一張細細張經文卡，每日一句（出門、平安、等候、鼓勵主題，例如詩篇 121:8「你出你入，耶和華要保護你」），㩒一下睇下一句，唔阻查車，搜尋照樣係主角。聖誕、復活節、新年同農曆新年會有節日經文（聖誕係以賽亞書 9:6，農曆新年係民數記祝福）。唔想睇嘅朋友，㩒經文卡右上角 ✕ 或者去設定「🕊 每日經文」關咗佢就得，尊重唔同信仰；想睇返隨時喺設定開返。經文繁／簡／英都有，附出處。多謝米俾意見🙏',
    '每日经文：米想加少少圣经经文元素，先试试个版面。首页大按钮下面加了一张细细张经文卡，每日一句（出门、平安、等候、鼓励主题，例如诗篇 121:8「你出你入，耶和华要保护你」），点一下看下一句，不阻查车，搜索照样是主角。圣诞、复活节、新年和农历新年会有节日经文（圣诞是以赛亚书 9:6，农历新年是民数记祝福）。不想看的朋友，点经文卡右上角 ✕ 或者去设置「🕊 每日经文」关掉就得，尊重不同信仰；想看回随时在设置开返。经文繁／简／英都有，附出处。多谢米给意见🙏',
    'Daily verse: Mai wanted a little of his faith in the app, trying the layout first. A small verse card now sits under the Home big buttons — one verse a day on going out, peace, waiting and encouragement (for example Psalm 121:8, “The LORD will watch over your coming and going”), tap for the next one, never blocking journey search. Christmas, Easter, New Year and Lunar New Year bring festival verses (Isaiah 9:6 at Christmas, the Numbers blessing at Lunar New Year). If you would rather not see it, tap ✕ on the card or turn it off in Settings → “🕊 Daily verse” — every faith respected; turn it back on there any time. Verses in Traditional, Simplified and English, always with their reference. Thank you for the idea 🙏'],
  ['v3.00', '字體大小可以揀特大，首頁目的地有預計時間：米問仲有咩可以優化，揀咗兩樣。第一，設定加咗「🔤 字體大小」，標準／大／特大任揀，成個 App 嘅字一齊放大，即刻生效，選擇會記喺呢部機；老人家睇字吃力，揀「特大」就唔使戴眼鏡都睇到，特大嗰陣版面照樣企理，唔會擠爆或者要橫拉。第二，首頁 HOME／工作等目的地大掣下面，而家會寫埋預計時間，例「約 25 分鐘到」，朝早趕時間一眼就知要幾耐，唔使㩒入去先知；目的地好近就寫「🚶 步行約 X 分鐘」；未偵測到位置就寫「㩒入查時間」，唔會亂估。預計時間用返平時搜尋搭法嘅最快估計（按班次頻率，唔係即時班次），實際以即時等車時間為準。多謝米俾意見🙏',
    '字体大小可以选特大，首页目的地有预计时间：米问还有什么可以优化，选了两样。第一，设置加了「🔤 字体大小」，标准／大／特大任选，整个 App 的字一起放大，即刻生效，选择会记在这部机；老人家看字吃力，选「特大」就不用戴眼镜都看到，特大时版面照样企理，不会挤爆或者要横拉。第二，首页 HOME／工作等目的地大按钮下面，现在会写埋预计时间，例「约 25 分钟到」，早上赶时间一眼就知要几耐，不用点进去才知；目的地好近就写「🚶 步行约 X 分钟」；未侦测到位置就写「点入查时间」，不会乱估。预计时间用回平时搜索路线的最快估计（按班次频率，不是实时班次），实际以实时等车时间为准。多谢米给意见🙏',
    'Font size up to extra large, and Home destinations show estimated time: Mai asked what else could be improved and picked two. First, Settings gains “🔤 Font size” — Standard / Large / Extra large scales every word in the app at once, applies immediately and is remembered on this device; older eyes can pick Extra large and read without glasses, and the layout stays tidy at that size with no squeezing or sideways scrolling. Second, the Home destination buttons (HOME, work and friends) now show the estimated journey time underneath, e.g. “About 25 min”, so a rushed morning needs one glance, not a tap; a very close destination reads “🚶 About X min walk”, and before your position is known it honestly says “Tap to check time” instead of guessing. The estimate uses the same fastest-journey estimate as search (frequency-based, not live departures); live waiting times remain the real check. Thank you for the ideas 🙏'],
  ['v2.99', '車費類型一次過顯示晒：米影相話我知，設定入面「車費類型」第三個掣「長者／合資格 $2」俾畫面切走一半，要拉過去先睇到。而家三個車費掣分兩行排列，成人八達通、小童、長者／合資格 $2 全部一次過顯示晒，唔使拉嚟拉去，掣仲大粒咗易㩒。順便檢查晒全 App 所有選擇掣（語言、主題、出發時間、優先、篩選、提醒、意見類型等等）喺窄屏同英文版會唔會切走或者重疊：出發時間三個掣同行程時間掣都改成分行顯示，唔再要拉過去先睇得晒。多謝米即刻影相話我知🙏',
    '车费类型一次过显示完：米拍照告诉我，设置里面「车费类型」第三个按钮「长者／合资格 $2」被画面切走一半，要拉过去才看到。现在三个车费按钮分两行排列，成人八达通、小童、长者／合资格 $2 全部一次过显示完，不用拉来拉去，按钮还大粒了易点。顺便检查完整个 App 所有选择按钮（语言、主题、出发时间、优先、筛选、提醒、意见类型等等）在窄屏和英文版会不会切走或者重叠：出发时间三个按钮和行程时间按钮都改成分行显示，不再要拉过去才看得完。谢谢米即刻拍照告诉我🙏',
    'Fare type fully visible at once: Mai photographed Settings — the third fare-type button, “Elderly / eligible $2”, was cut off by the screen edge and needed a sideways scroll to see. The three fare buttons now sit in two rows — Adult Octopus, Child and Elderly / eligible $2 all fully visible at once, no sideways scrolling, with larger tap targets. Every selector in the app (language, themes, departure time, priority, filters, reminder, feedback type and more) was also audited at narrow widths in Chinese and English for clipping or overlap: the departure-time buttons and journey time chips now wrap into rows too, so nothing needs a sideways scroll to read. Thank you for the instant photo 🙏'],
  ['v2.98', '㩒目的地自動跳落方法：米試用常去地點，㩒落 HOME／工作查到步行直達，但要自己碌落去先睇到下面嘅方法，叫我一㩒就自動跳落去。而家㩒首頁或者收藏頁嘅目的地、㩒「搜尋搭法」、或者㩒常用／最近行程，結果一出就會自動碌去第一個搭法，唔使自己拉；偵測唔到位置嗰陣會碌去提示嗰度講明點做。轉優先／篩選、即時等車時間更新嗰陣唔會亂跳，你睇緊邊度就留喺邊度。手機開咗「減少動態」會即刻跳過去，唔做滑動動畫。順便修好意見收集箱五個類型掣擠埋一行重疊嘅問題，而家分兩欄排列、隻隻字睇得清，優先同篩選掣亦唔再擠埋。多謝米試用完即刻話我知🙏',
    '点目的地自动跳落方法：米试用常去地点，点落 HOME／工作查到步行直达，但要自己滚下去才看到下面的方法，叫我一点就自动跳下去。现在点首页或者收藏页的目的地、点「搜索路线」、或者点常用／最近行程，结果一出就会自动滚去第一个路线，不用自己拉；侦测不到位置时会滚去提示那里讲明点做。转优先／筛选、实时等车时间更新时不会乱跳，你看紧哪里就留在那里。手机开了「减少动态」会即刻跳过去，不做滑动动画。顺便修好意见收集箱五个类型按钮挤埋一行重叠的问题，现在分两栏排列、个个字看得清，优先和筛选按钮亦不再挤埋。设置里面重复的「常用地点」卡亦移除了，家里／公司统一在收藏「我的目的地」管理，附近回家／上班和首页快按钮照用。多谢米试用完即刻告诉我🙏',
    'Tapping a destination jumps straight to the methods: Mai tried his saved places — tapping HOME/work found the walk-direct result, but he had to scroll down himself to see the methods below, and asked for an automatic jump. Now tapping a destination on Home or in Favourites, tapping Search journeys, or tapping a saved/recent journey scrolls to the first method as soon as results render; if locating fails it scrolls to the message explaining what to do. Changing priority/filters and live waiting-time updates never yank the scroll — you stay where you are reading. With Reduce Motion on, it jumps instantly with no sliding animation. Also fixed the five feedback-type buttons overlapping in one squeezed row — they now sit in two clear columns, and priority/filter buttons no longer squeeze either. The duplicate “Saved places” card in Settings is gone too: home/work are managed in Favourites → My destinations, while Nearby home/work and the Home quick buttons keep working. Thank you for telling me straight after trying it 🙏'],
  ['v2.97', '目的地好近就唔使搭車：米半夜影相話我知，明明自己位置已經喺青山道438號附近，行路唔使 1 分鐘，個 App 仲教佢搭 N122 轉 N241 兜個圈 19 分鐘、行 489 米、俾 $28.1，最後返返去原來位置附近。米講得啱：正常步行 3 分鐘內嘅路程，唔使出車程，只出步行地圖就可以。而家目的地步行約 3 分鐘內（直線約 225 米），只會顯示「🚶 步行直達」同「目的地好近，步行約 X 分鐘就到，唔使搭車」，連本頁步行地圖（可以放大）同 Google 步行導航，唔再出任何車程。步行 3 分鐘以上至約 1 公里，會加「🚶 步行直達」俾你揀（免費，唔使等車），近嘅會排第一；搭車反而行得仲多過直接行過去、或者落車站離目的地仲遠過你起點嗰啲兜圈搭法，會排到最後並標明「⚠️ 步行仲多過直接行過去」，唔會再排頭位呃你上車。步行時間按約每分鐘 75 米估計，實際街道點行睇地圖。多謝米即刻影相話我知🙏',
    '目的地好近就不用乘车：米半夜拍照告诉我，明明自己位置已经在青山道438号附近，走路不用 1 分钟，个 App 还教他搭 N122 转 N241 兜个圈 19 分钟、行 489 米、付 $28.1，最后回回原来位置附近。米讲得对：正常步行 3 分钟内的路程，不用出车程，只出步行地图就可以。现在目的地步行约 3 分钟内（直线约 225 米），只会显示「🚶 步行直达」和「目的地好近，步行约 X 分钟就到，不用乘车」，连本页步行地图（可以放大）和 Google 步行导航，不再出任何车程。步行 3 分钟以上至约 1 公里，会加「🚶 步行直达」给你选（免费，不用等车），近的会排第一；乘车反而行得还多过直接走过去、或者下车站离目的地还远过你起点那些兜圈路线，会排到最后并标明「⚠️ 步行还多过直接走过去」，不会再排头位骗你上车。步行时间按约每分钟 75 米估计，实际街道怎么走看地图。多谢米即刻拍照告诉我🙏',
    'Very close destination? No ride needed: Mai photographed it after midnight — he was already within a minute’s walk of 438 Castle Peak Road, yet the app taught him N122 then N241, a 19-minute loop with 489 m of walking and a $28.1 fare, ending near where he started. Mai is right: within a 3-minute walk there should be no ride options at all, just the walking map. Now, when the destination is about a 3-minute walk or less (about 225 m straight-line), only “🚶 Walk direct” shows, with “Destination is very close — about X min walk, no need to ride”, the in-page walking map (enlargeable) and Google walking directions, and no transit options. Between 3 minutes and about 1 km, a free “🚶 Walk direct” option is added and ranked first when close; ride options that walk more in total than walking straight there, or alight farther from the destination than you started, are demoted to the end and labelled “⚠️ More walking than walking there directly”, never leading the list. Walking time is estimated at about 75 m per minute; the map shows actual streets. Thank you for the instant photo 🙏'],
  ['v2.96', '路線詳情上面有地圖：米影九巴 App 俾我睇，話㩒入去睇站嗰陣，想好似九巴咁上面有地圖、下面先係站名，城巴、小巴、港鐵一次過做晒。而家㩒入任何路線，上面即刻有「🗺 路線地圖」：成條線畫晒出嚟，每個站有編號標記，總站寫明站名，你附近上車站會放大標示，有定位仲會顯示你嘅位置（唔會儲存）。㩒地圖上面嘅站，會跳去下面嗰站嘅等車時間；㩒下面個站，地圖會去返嗰度。地圖可以收起，收起咗變一條幼邊，唔阻睇站；每個站下面即時等候、車費、♿ 同收藏照舊。港鐵用官方綫色，轉車站會特別圈住。路線線條按車站位置直線連接（近似），唔係實際行車路線，地圖係地政總署。順便修好米張相入面「興華街」站名俾標籤擠到直排嘅問題，標籤而家放第二行，站名唔再擠埋。多謝米影相提議🙏',
    '路线详情上面有地图：米拍九巴 App 给我看，说点进去看站时，想好像九巴那样上面有地图、下面才是站名，城巴、小巴、港铁一次过做完。现在点入任何路线，上面即刻有「🗺 路线地图」：整条线画出来，每个站有编号标记，总站写明站名，你附近上车站会放大标示，有定位还会显示你的位置（不会储存）。点地图上面的站，会跳去下面那站的等车时间；点下面个站，地图会去回那里。地图可以收起，收起变一条幼边，不阻看站；每个站下面实时等候、车费、♿ 和收藏照旧。港铁用官方线色，转车站会特别圈住。路线线条按车站位置直线连接（近似），不是实际行车路线，地图是地政总署。顺便修好米照片里面「兴华街」站名被标签挤到直排的问题，标签现在放第二行，站名不再挤埋。多谢米拍照提议🙏',
    'Route map on top of route details: Mai photographed the KMB app and asked for the same — map on top, stops below — for Citybus, minibuses and MTR too, all at once. Opening any route now shows a “🗺 Route map” first: the whole line drawn, every stop a numbered pin, termini labelled, your nearby boarding stop enlarged, and your position shown when located (never stored). Tap a pin to jump to that stop’s waiting times below; tap a stop below and the map moves there. The map collapses to a thin bar so it never buries the list; live waits under every stop, fares, ♿ and favourites are unchanged. MTR uses official line colours with interchange stations ringed. The line joins stop positions with straight segments (approximate), not the actual road route; map by the Lands Department. Also fixed the stop name in Mai’s photo （興華街） being squeezed vertical by its tag — tags now sit on their own line. Thank you for the photo and the idea 🙏'],
  ['v2.95', '查路線鍵盤收起咗都易開返：米夜晚影相話我知，收起鍵盤之後，開返鍵盤個掣放咗喺最底，要碌過附近嘅車先㩒到，好唔方便。而家收起鍵盤嗰陣，「入路線編號」搜尋框正下面會有一粒大掣「⌨️ 開鍵盤入編號」，㩒搜尋框本身亦開得返，唔使碌去最底；入咗嘅數字會保留，開返照樣係編號、結果、鍵盤同一版面。入查路線頁預設開住鍵盤，你收起咗就唔會自己彈返出嚟騷擾你。多謝米即刻影相話我知🙏',
    '查路线键盘收起了都易开回：米夜晚拍照告诉我，收起键盘之后，开回键盘的按钮放在最底，要滚过附近的车才点到，好不方便。现在收起键盘时，「入路线编号」搜索框正下面会有一粒大按钮「⌨️ 开键盘入编号」，点搜索框本身亦开得回，不用滚去最底；入了的数字会保留，开回照样是编号、结果、键盘同一版面。入查路线页预设开着键盘，你收起了就不会自己弹回来骚扰你。多谢米即刻拍照告诉我🙏',
    'Collapsed route keypad is easy to reopen: Mai photographed it at night — after hiding the keypad, the button to bring it back sat at the very bottom, below the nearby buses, so reopening meant scrolling all the way down. Now, while the keypad is hidden, a large “⌨️ Open keypad to enter route number” button sits directly under the route-number search box, and tapping the search box itself reopens it too. Digits you already entered are kept, and reopening restores the number, results and keypad on one screen. The Routes tab still opens with the keypad shown, but once you hide it, it stays hidden until you reopen it. Thank you for the instant photo 🙏'],
  ['v2.94', '網站都有「檢查同更新資料」：米發現網站版路線資料停喺 12 月 21 日，App 㩒過更新就去到 12 月 24 日，兩邊唔一致。原因係網站版之前冇更新資料掣，只靠新版本帶新資料。而家網站「設定」都有「檢查同更新資料」：㩒一下即刻向官方公開數據下載九巴／城巴最新路線車站，驗證合格先換，結果即刻顯示喺掣下面，頁頂「路線資料」日期同「上次成功更新」時間會跟住變，重新整理都保留（存喺瀏覽器入面）。瀏覽器攞唔到港鐵同綠色小巴官方源（對方唔俾跨網站下載），嗰兩部分保留內置版並會寫明，唔會扮全更新；更新失敗會保留舊資料講明原因。網站亦會每日自動檢查一次官方資料有冇變，有新資料先提示你㩒更新，唔會靜靜雞下載大檔案。App 版照舊全模式更新。',
    '网站都有「检查和更新资料」：米发现网站版路线资料停在 12 月 21 日，App 按过更新就去到 12 月 24 日，两边不一致。原因是网站版之前没有更新资料按钮，只靠新版本带新资料。现在网站「设置」都有「检查和更新资料」：点一下即刻向官方公开数据下载九巴／城巴最新路线车站，验证合格才换，结果即刻显示在按钮下面，页顶「路线资料」日期和「上次成功更新」时间会跟着变，重新整理都保留（存在浏览器里面）。浏览器拿不到港铁和绿色小巴官方源（对方不让跨网站下载），那两部分保留内置版并会写明，不会扮全更新；更新失败会保留旧资料讲明原因。网站亦会每日自动检查一次官方资料有没有变，有新资料才提示你按更新，不会静静鸡下载大档案。App 版照旧全模式更新。',
    'The website now has “Check & update data” too: Mai noticed the website route data was stuck at 21 Dec while the app, after a data update, showed 24 Dec. The website simply had no data-update button and only got new data with new releases. Settings on the website now has the same button: one tap downloads the latest KMB/Citybus routes and stops from official open data, validates before swapping, reports the result right under the button, and the header route-data date plus “last successful update” time follow — kept across reloads in browser storage. Browsers cannot fetch the MTR and green-minibus official sources (they do not allow cross-site downloads), so those parts stay on the built-in edition and say so plainly rather than pretending to be fully updated; failures keep the old data and explain why. The website also checks once a day whether official data changed and only prompts then — it never silently downloads the big files. The app still updates every mode.'],
  ['v2.93', '版面唔再左右移：米夜晚用網站版影相話我知，收藏頁畫面會移左移右、一次過顯示唔晒，右邊俾切走，「刪除」掣仲擠到直排。原因係目的地大掣入面地址太長，成行俾撐闊過畫面。而家目的地名同地址會自己縮同省略，改／刪除掣固定大細唔再直排；其他頁（去邊度、附近、查路線鍵盤、設定、行程結果、路線詳情）亦逐頁檢查過窄屏，成版唔會再左右移，唔使拉嚟拉去先睇晒。多謝米即刻影相話我知🙏',
    '版面不再左右移：米夜晚用网站版拍照告诉我，收藏页画面会移左移右、一次过显示不完，右边被切走，「删除」按钮还挤到直排。原因是目的地大按钮里面地址太长，整行被撑宽过画面。现在目的地名和地址会自己缩和省略，改／删除按钮固定大小不再直排；其他页（去哪里、附近、查路线键盘、设置、行程结果、路线详情）亦逐页检查过窄屏，整版不会再左右移，不用拉来拉去才看完。多谢米即刻拍照告诉我🙏',
    'No more sideways shifting: Mai photographed the website at night — the Favourites page was wider than the screen, shifting left and right with the right side cut off and the Delete button squeezed vertical. The long address inside the destination button was stretching the whole row past the viewport. Destination names and addresses now shrink and ellipsis properly, Edit/Delete keep a fixed size, and every other tab (Journey, Nearby, Routes keypad, Settings, journey results, route detail) was checked at narrow widths, so nothing shifts sideways any more. Thank you for the instant photo 🙏'],
  ['v2.92', '查路線鍵盤唔再遮住輸入：米夜晚出街試 v2.91，截圖話輸入唔錯，但鍵盤太大，入咗咩數字、結果係咩都要拉落先睇到。而家開住鍵盤嗰陣頁頂會縮細，入咗嘅編號大字顯示喺鍵盤正上面，結果喺中間自己碌，數字掣、字母掣、結果同編號同一版面睇晒，唔使拉上拉落。鍵盤掣仍然大粒易㩒，字母照樣跟數字變（入 6 出 A、C、D、E、F、P、R、X），附近嘅車喺未入數字前照樣自動顯示。收起鍵盤就回復平時版面。多謝米即刻截圖話我知🙏',
    '查路线键盘不再遮住输入：米夜晚出街试 v2.91，截图说输入不错，但键盘太大，入了什么数字、结果是什么都要拉下才看到。现在开着键盘时页顶会缩细，入了的编号大字显示在键盘正上面，结果在中间自己滚，数字按钮、字母按钮、结果和编号同一版面看完，不用拉上拉下。键盘按钮仍然大粒易点，字母照样跟数字变（入 6 出 A、C、D、E、F、P、R、X），附近的车在未入数字前照样自动显示。收起键盘就回复平时版面。多谢米即刻截图告诉我🙏',
    'Route keypad no longer hides what you typed: Mai tried v2.91 out at night and sent a screenshot — typing felt good, but the keypad filled the screen and the entered number and results were off-screen above. Now, while the keypad is open the header shrinks, the number you entered shows in large text directly above the keypad, and results scroll in their own area between them, so digits, letters, results and your entry are all visible together with no page scrolling. Buttons stay large and easy to tap, letters still follow your digits (type 6 for A, C, D, E, F, P, R, X), and nearby buses still show automatically before you type. Hiding the keypad restores the usual layout. Thank you for the instant screenshot 🙏'],
  ['v2.91', '查路線大字版＋一㩒睇附近車：朋友話查路線啲字同顯示太細，想用大字模式，又想一㩒查路線就偵測埋附近有咩巴士。而家查路線預設「🔢 路線編號」大鍵盤，數字掣大粒，字母掣會跟住你入嘅數字即時變——只顯示真係配到路線嘅字母（例如入 6 就出 A、C、D、E、F、P、R、X，入 68 就只出 68 開頭真係有嘅字母），唔會㩒到冇嘅車。結果列表字體加大，路線號碼同目的地一眼睇清，㩒入照樣睇沿途每個站等候時間。想用站名查，㩒「🔤 站名搜尋」就得，選擇會記住。一入查路線頁亦會自動偵測位置，上面列出「📍 你附近嘅車」，九巴／龍運、城巴、綠色小巴、港鐵分組大字顯示最近上車站、步行距離同即時等候；偵測唔到會講明，你照樣可以搜尋路線。位置只用嚟顯示附近嘅車，唔會儲存。多謝朋友意見🙏',
    '查路线大字版＋一点看附近车：朋友说查路线的字和显示太小，想用大字模式，又想一点查路线就侦测埋附近有什么巴士。现在查路线预设「🔢 路线编号」大键盘，数字按钮大粒，字母按钮会跟着你入的数字即时变——只显示真系配到路线的字母（例如入 6 就出 A、C、D、E、F、P、R、X，入 68 就只出 68 开头真系有的字母），不会点到没有的车。结果列表字体加大，路线号码和目的地一眼看清，点入照样看沿途每个站等候时间。想用站名查，点「🔤 站名搜索」就得，选择会记住。一入查路线页亦会自动侦测位置，上面列出「📍 你附近的车」，九巴／龙运、城巴、绿色小巴、港铁分组大字显示最近上车站、步行距离和实时等候；侦测不到会讲明，你照样可以搜索路线。位置只用来显示附近的车，不会储存。多谢朋友意见🙏',
    'Routes tab in big text, plus nearby buses on open: a friend said route search text was too small and wanted a big-text mode, with nearby buses detected as soon as the Routes tab opens. Routes now defaults to a “🔢 Route number” big keypad with large digit buttons, and the letter buttons change as you type — only letters that really combine with your digits into a route are shown (type 6 and you get A, C, D, E, F, P, R, X; type 68 and only real 68x letters appear), so you cannot tap a bus that does not exist. Result rows are larger, route number and destination clear at a glance, tapping still shows live waiting times at every stop. “🔤 Stop name” keeps station-name search, and your choice is remembered. Opening Routes also locates you and lists “📍 Buses near you” grouped by KMB/LWB, Citybus, green minibus and MTR in large text with nearest boarding stop, walking distance and live waits; if locating fails it says so and route search still works. Location is only used to show nearby buses and is never stored. Thank you for the feedback 🙏'],
  ['v2.90', '收藏目的地一㩒查點去：米提議收藏位置可以收藏目的地，㩒入去就自動偵測當前位置點去到。而家「收藏」頁有「📍 我嘅目的地」，可以加屋企、公司、阿媽屋企等等（自訂名、揀圖示 🏠💼🏥🛍️🎓🍽️⭐📍，最多 12 個），地點用返平時搜尋建議揀。㩒一下目的地就會即刻偵測你而家位置做起點、目的地填好、自動搜尋搭法；偵測唔到會用返之前揀嘅位置，或者叫你入起點，唔會卡住。首頁「我嘅常用」亦有最多 4 個目的地大掣，用得最多自動排前。之前設定咗嘅屋企／公司會自動變成目的地，兩邊同步，唔使入兩次。目的地只存喺你部裝置，定位唔會儲存。',
    '收藏目的地一点查怎么去：米提议收藏位置可以收藏目的地，点进去就自动侦测当前位置怎么去到。现在「收藏」页有「📍 我的目的地」，可以加家里、公司、妈妈家等等（自订名、选图示 🏠💼🏥🛍️🎓🍽️⭐📍，最多 12 个），地点用回平时搜索建议选。点一下目的地就会即刻侦测你现在位置做起点、目的地填好、自动搜索路线；侦测不到会用回之前选的位置，或者叫你入起点，不会卡住。首页「我的常用」亦有最多 4 个目的地大按钮，用得最多自动排前。之前设置了的家里／公司会自动变成目的地，两边同步，不用入两次。目的地只存在你部装置，定位不会储存。',
    'Saved destinations, one tap to plan: Mai suggested saving destinations you can tap to auto-detect where you are and see how to get there. Favourites now has “📍 My destinations” — add home, work, mum\'s place and more (custom name, icon 🏠💼🏥🛍️🎓🍽️⭐📍, up to 12), picking the place from the usual search suggestions. One tap locates you as the origin, fills the destination and searches journeys straight away; if locating fails it falls back to your previously chosen position or asks for an origin, never hanging. Home shows up to 4 large destination buttons, most-used first. Existing home/work places become destinations automatically and stay in sync, so nothing is entered twice. Destinations stay on your device; your location is never stored.'],
  ['v2.89', '步行地圖放大＋落車都有地圖：朋友話步行地圖太細、最好可以放大，又問落車之後點解冇地圖去終點。而家每段步行（去上車、轉車、落車去終點）都有「🗺 本頁地圖睇步行段」，㩒地圖或者「🔍 放大」會彈出接近全屏嘅大視窗，可以雙指放大、拖嚟睇，右上角大粒「✕ 關閉」返去原本步驟。地圖兩端加咗大字標籤同距離（起點／上車站／落車站／終點），老人家都睇得清。之前落車站離終點近過 30 米，成個地圖掣會唔出，而家 10 米以上就有地圖；虛線仍然係直線近似，實際街道點行睇 Google 步行導航。多謝朋友意見🙏',
    '步行地图放大＋下车都有地图：朋友说步行地图太小、最好可以放大，又问下车之后为什么没有地图去终点。现在每段步行（去上车、转车、下车去终点）都有「🗺 本页地图看步行段」，点击地图或者「🔍 放大」会弹出接近全屏的大视窗，可以双指放大、拖来看，右上角大粒「✕ 关闭」回去原本步骤。地图两端加了大字标签和距离（起点／上车站／下车站／终点），老人家都看得清。之前下车站离终点近过 30 米，整个地图按钮会不出，现在 10 米以上就有地图；虚线仍然是直线近似，实际街道怎么走看 Google 步行导航。多谢朋友意见🙏',
    'Bigger walking map, and a map after alighting too: a friend said the walking map was too small and asked why there was no map from the alighting stop to the destination. Every walking leg (to boarding, transfer, and alighting to destination) now has the in-page walking map; tapping the map or “🔍 Enlarge” opens a near-fullscreen popup you can pinch-zoom and drag, with a big “✕ Close” back to the same step. Both ends carry large labels with the distance (start / boarding / alighting / destination). Previously, when the alighting stop was under 30 m from the destination the whole map button vanished; it now shows from 10 m. The dotted line is still a straight-line approximation — Google walking directions remain for actual streets. Thank you for the feedback 🙏'],
  ['v2.88', '聖誕帽搬去標題隔離：米睇完 v2.87 截圖話聖誕帽加喺圓形 logo 上面怪怪哋，遮住草帽同巴士，叫我放喺「米等車」標題隔離就好。而家頂帽斜戴喺標題右邊，唔遮標題字、副題同版本行；落雪、聖誕祝福同紅綠金主題照舊，12 月 24 至 26 日出現、27 日自動消失。聖誕快樂，夜歸平安🎅',
    '圣诞帽搬去标题隔壁：米看完 v2.87 截图说圣诞帽加在圆形 logo 上面怪怪的，遮住草帽和巴士，叫我放在「米等车」标题隔壁就好。现在帽子斜戴在标题右边，不遮标题字、副题和版本行；落雪、圣诞祝福和红绿金主题照旧，12 月 24 至 26 日出现、27 日自动消失。圣诞快乐，夜归平安🎅',
    'Santa hat moved beside the title: Mai saw the v2.87 screenshot and said the hat over the round logo looked odd, covering the straw hat and bus — better beside the “Mai Dang Che” title. The hat now sits tilted at the right of the title, clear of the title text, subtitle and version line. Snow, the Christmas greeting and the red/green/gold theme are unchanged, showing 24–26 December and switching off on the 27th. Merry Christmas, and get home safe 🎅'],
  ['v2.87', '聖誕氣氛三樣齊：米話聖誕幾日朋友一開 App／網站可以加點聖誕氣氛。而家 12 月 24 至 26 日，頁頂米仔會戴聖誕帽，背景有雪花輕輕飄（喺內容後面，唔遮字、唔阻撳掣），通知嗰一行會加「🎄 聖誕快樂，夜歸平安」；12 月 27 日自動消失，唔使手動閂，每年聖誕自動再出現。設定「介面主題」場景主題色亦加咗紅綠金「聖誕快樂」主題，鍾意先揀，唔會強制轉你而家嘅主題，過咗聖誕都留得。港鐵官方綫色不變。聖誕快樂，夜歸平安🎅',
    '圣诞气氛三样齐：米说圣诞几天朋友一开 App／网站可以加点圣诞气氛。现在 12 月 24 至 26 日，页顶米仔会戴圣诞帽，背景有雪花轻轻飘（在内容后面，不遮字、不阻点击），通知那一行会加「🎄 圣诞快乐，夜归平安」；12 月 27 日自动消失，不用手动关，每年圣诞自动再出现。设置「界面主题」场景主题色亦加了红绿金「圣诞快乐」主题，喜欢才选，不会强制转你现在的主题，过了圣诞都留得。港铁官方线色不变。圣诞快乐，夜归平安🎅',
    'Christmas atmosphere, all three: Mai wanted the app/website to feel festive when friends open it over Christmas. From 24 to 26 December the header mascot wears a Santa hat, snow falls gently behind the content (never over text or taps), and the one-line notice adds “🎄 Merry Christmas, get home safe”. It switches itself off on 27 December and returns each Christmas. Settings → Theme also gains a red/green/gold “Merry Christmas” scene theme — optional only, your current theme is never changed for you, and it stays available after Christmas. Official MTR line colours are unchanged. Merry Christmas, and get home safe 🎅'],
  ['v2.86', '加輪椅標誌 ♿：有用戶建議標示邊啲巴士同路線無障礙，方便輪椅人士睇清楚。而家九巴／龍運、城巴路線牌旁邊會加 ♿，代表營辦商車隊屬低地台巴士、可供輪椅上落（實際車輛同輪椅位以到站嗰架為準）；港鐵上落車站按港鐵設施資料有無障礙出入口先會加 ♿（唔係升降機即時狀態）。行程列表、教學步驟、附近路線、查路線、路線詳情同車站頁都睇到，行程參考資料同設定「關於米等車」有圖例講明。綠色小巴冇可靠無障礙資料，所以唔標，唔會亂估；冇標唔等於一定上唔到，路面同車站環境以現場為準。多謝用戶意見🙏',
    '加轮椅标志 ♿：有用户建议标示哪些巴士和路线无障碍，方便轮椅人士看清楚。现在九巴／龙运、城巴路线牌旁边会加 ♿，代表营办商车队属低地台巴士、可供轮椅上落（实际车辆和轮椅位以到站那架为准）；港铁上落车站按港铁设施资料有无障碍出入口才会加 ♿（不是升降机实时状态）。行程列表、教学步骤、附近路线、查路线、路线详情和车站页都看到，行程参考资料和设置「关于米等车」有图例讲明。绿色小巴没有可靠无障碍资料，所以不标，不会乱估；没有标不等于一定上不到，路面和车站环境以现场为准。多谢用户意见🙏',
    'Wheelchair badge ♿ added: a user suggested marking which buses and routes are accessible so wheelchair users can see clearly. KMB/LWB and Citybus route badges now carry ♿, meaning the operator fleet is low-floor with wheelchair boarding (actual vehicle and wheelchair space depend on the bus that arrives). MTR legs carry ♿ only when boarding and alighting stations have step-free entrances in MTR facilities data (not live lift status). It shows in journey lists, step guides, Nearby, route search, route details and station pages, with a legend in journey reference material and Settings → About. Green minibuses have no reliable accessibility data, so they are not badged rather than guessed; no badge does not always mean boarding is impossible — check conditions on site. Thank you for the feedback 🙏'],
  ['v2.85', '㩒檢查更新即刻見到新版提示：米喺設定㩒「檢查同更新資料」，明明有 v2.84 新版都冇提示出嚟。原因係新版提示之前插喺頁面最頂，喺設定下面㩒掣根本睇唔到；如果開 App 嗰陣已經出咗提示喺頂，㩒掣嗰陣仲會因為「提示已經存在」直接唔再出。而家手動㩒掣會即刻喺掣下面顯示檢查結果：有新版就將下載提示搬去掣隔籬俾你㩒，已經最新會寫明，查唔到（例如冇網絡）亦會講明唔再靜雞雞。',
    '按检查更新即刻见到新版提示：米在设置按「检查和更新资料」，明明有 v2.84 新版都没有提示出来。原因是新版提示之前插在页面最顶，在设置下面按按钮根本看不到；如果开 App 时已经出了提示在顶，按按钮时还会因为「提示已经存在」直接不再出。现在手动按按钮会即刻在按钮下面显示检查结果：有新版就将下载提示搬去按钮旁边给你按，已经最新会写明，查不到（例如没有网络）亦会讲明不再静悄悄。',
    'Tapping check for updates now shows the result where you tapped: Mai tapped Check & update data in Settings and saw no prompt even though v2.84 existed. The new-version banner was inserted at the very top of the page, out of view from Settings, and if the launch check had already created it there, the manual check returned early because a banner already existed. A manual tap now reports right under the button: a newer version moves the download prompt next to the button, already-latest is stated, and a failed check (e.g. offline) is reported instead of staying silent.'],
  ['v2.84', '朋友五點意見逐樣改：① 英文地點名搜得到——之前打「Manulife Place」會俾地址搜尋篩走，而家英文大廈名照樣出到宏利廣場，宏利廣場亦加入地點資料即刻有建議；② 車費同服務提示唔再霸頭位，行程教學步驟行先，車費／提示／交通資料收去下面「參考資料」；③ 巴士密度有得睇——即時搭法每程都會顯示「每幾多分鐘一班」加下一班／再下一班，miss 咗都知要等幾耐；④ 落車前兩三個站寫明，教學入面會列「落車前經過：…→ 落車站」，站名唔同都對得返；⑤ 步行唔使跳去 Google——步行段可以喺本頁地圖睇（虛線直線近似，有標明），Google 步行導航保留做逐條街導航選項。',
    '朋友五点意见逐样改：① 英文地点名搜得到——之前打「Manulife Place」会被地址搜索筛走，现在英文大厦名照样出到宏利广场，宏利广场亦加入地点资料即刻有建议；② 车费和服务提示不再霸头位，行程教学步骤行先，车费／提示／交通资料收去下面「参考资料」；③ 巴士密度有得看——实时搭法每程都会显示「每几多分钟一班」加下一班／再下一班，错过了都知道要等多久；④ 落车前两三个站写明，教学里面会列「落车前经过：…→ 落车站」，站名不同都对得返；⑤ 步行不用跳去 Google——步行段可以在本页地图看（虚线直线近似，有标明），Google 步行导航保留做逐条街导航选项。',
    'Five friend-feedback fixes: ① English place names work — “Manulife Place” was being filtered out of address search; English building names now resolve (Manulife Place is also in the local place data for instant suggestions). ② Fares and service alerts no longer lead the detail view: step-by-step directions come first, with fare/alerts/traffic under Reference below. ③ Service frequency shown — every leg of a leave-now journey now shows the headway (“every X–Y min”) plus next and following departures, so a missed bus is not a mystery. ④ The 2–3 stops before yours are listed in the step guide (“Stops before yours: … → your stop”), so differing stop names still line up. ⑤ Walking without leaving the page — each walking leg can open an in-page map (dashed straight-line approximation, labelled), with Google walking directions kept for turn-by-turn streets.'],
  ['v2.83', '頁頂顯示版本：米想一眼知自己用緊邊版，而家頁頂「路線資料」下面加咗一行「米等車 v2.83版本」，App 同網站都顯示而家版本，唔使入設定先睇到。更新完開返，睇頁頂就知係咪最新。',
    '页顶显示版本：米想一眼知自己用紧哪版，现在页顶「路线资料」下面加了一行「米等车 v2.83版本」，App 和网站都显示现在版本，不用入设置才看到。更新完打开，看页顶就知是不是最新。',
    'Version shown in the header: Mai wanted to see at a glance which version is running, so a third line under the route data date now reads “Mai Dang Che v2.83” in both the app and the website — no need to open Settings. After updating, the header tells you if you are on the latest.'],
  ['v2.82', '更新提示唔再留低＋顯示而家版本：米㩒完更新，提示仲喺度，仲寫住「你而家用 v2.0」。原因係 App 入面有個版本號由 v2.0 起寫死咗冇跟住更新，App 以為自己永遠係舊版，所以提示唔消失。而家 App 會讀返真正安裝咗嘅版本，更新成功之後提示自動消失；設定「資料」入面路線資料下面亦會顯示「而家 App 版本：vX.XX」，一眼知自己用緊邊版。',
    '更新提示不再留低＋显示现在版本：米按完更新，提示还在，还写着「你现在用 v2.0」。原因是 App 里面有个版本号由 v2.0 起写死了没有跟着更新，App 以为自己永远是旧版，所以提示不消失。现在 App 会读回真正安装了的版本，更新成功之后提示自动消失；设置「资料」里面路线资料下面亦会显示「现在 App 版本：vX.XX」，一眼知自己用紧哪版。',
    'Update prompt clears itself, current version shown: after updating, Mai still saw the prompt claiming “you have v2.0”. A version string inside the app had been hard-coded since v2.0 and never bumped, so the app always thought it was out of date. The app now reads the actually installed version, the prompt disappears once you are up to date, and Settings → Data shows “Current app version: vX.XX” under the route data line.'],
  ['v2.81', '㩒檢查更新，App 自己同步新版：米問可唔可以㩒「檢查更新」就所有嘢跟網站一樣。而家 App 發現有新版嗰陣，㩒提示就會喺 App 入面直接下載新版並彈出系統安裝畫面，唔使再去網站㩒下載；設定「檢查同更新資料」亦會同時檢查 App 新版。Android 規定安裝新版一定要你㩒「安裝」確認，第一次仲要容許米等車安裝更新，之後就順。覆蓋安裝收藏同設定保留。網站版照舊自動更新。',
    '按检查更新，App 自己同步新版：米问可不可以按「检查更新」就所有东西跟网站一样。现在 App 发现有新版时，按提示就会在 App 里面直接下载新版并弹出系统安装画面，不用再去网站按下载；设置「检查和更新资料」亦会同时检查 App 新版。Android 规定安装新版一定要你按「安装」确认，第一次还要容许米等车安装更新，之后就顺。覆盖安装收藏和设置保留。网站版照旧自动更新。',
    'Tap check for updates and the app syncs itself: Mai asked whether one tap could make everything match the website. Now when a newer version exists, tapping the prompt downloads it inside the app and opens the system install screen — no trip to the website download button. Check & update data in Settings also checks for a new app version. Android still requires you to tap Install to confirm, and the first time you must allow Mai Dang Che to install updates; after that it is smooth. Installing over keeps favourites and settings. The website still updates itself.'],
  ['v2.80', 'App 同網站版面一致＋新版提示：米發現 App 更新咗資料之後，版面都仲同網站唔同（天氣／提示／聖誕安排冇合併一行）。原因係「更新資料」只更新路線資料，唔會更新 App 本身，舊版 App 版面唔會自己變新。而家 App 開啟嗰陣會自己向網站查有冇新版本，有新版會出提示，一㩒去網站下載新版覆蓋安裝（收藏保留）；設定「資料」亦講明更新資料唔等於更新 App。網站版照舊自動更新，唔使理。',
    'App 与网站版面一致＋新版提示：米发现 App 更新了资料之后，版面都还与网站不同（天气／提示／圣诞安排没有合并一行）。原因是「更新资料」只更新路线资料，不会更新 App 本身，旧版 App 版面不会自己变新。现在 App 开启时会自己向网站查有没有新版本，有新版会出提示，一按去网站下载新版覆盖安装（收藏保留）；设置「资料」亦讲明更新资料不等于更新 App。网站版照旧自动更新，不用理。',
    'App matches the website, with a new-version prompt: Mai found that after updating data in the app, the layout still differed from the website (weather/alerts/Christmas not merged into one line). “Update data” only refreshes route data — it never updates the app itself, so an old app keeps its old layout. The app now checks the website for a newer version on launch and shows a prompt linking to the download; installing over the old app keeps favourites. Settings now states plainly that updating data is not updating the app. The website still updates itself.'],
  ['v2.79', '公開前全面檢查修正：查路線入準確路線編號（例如 40）嗰陣，路線本身排最前，唔再俾地址有「40」嘅車站霸頭位；「海濱匯／海濱滙」加入地點資料，入名即刻有建議，唔使等地址搜尋。逐頁檢查過搜尋、附近、查路線、收藏、設定、主題、語言同分享，冇發現其他問題。',
    '公开前全面检查修正：查路线入准确路线编号（例如 40）的时候，路线本身排最前，不再被地址有「40」的车站霸头位；「海滨汇」加入地点资料，入名即刻有建议，不用等地址搜索。逐页检查过搜索、附近、查路线、收藏、设置、主题、语言和分享，没有发现其他问题。',
    'Pre-launch full check fixes: typing an exact route number (e.g. 40) in route search now puts the route itself first instead of stops whose address contains “40”; The Quayside （海濱匯） is now in the place data so it suggests instantly without waiting for address lookup. Search, Nearby, Routes, Favourites, Settings, themes, languages and sharing were all checked page by page with no other problems found.'],
  ['v2.78', '唔再俾朝早先有嘅車你：朋友麗城花園去海濱滙，下晝搜尋出嚟頭幾架全部係朝早繁忙時間先有嘅 234D，最簡單而家有車嘅 40 直達反而冇出現。原因係「而家出發」搜尋之前冇計班次時間，朝早車排晒前面霸住名單。而家搜尋會先計邊啲搭法而家真係有車，嗰啲排前面同優先保留（包括直達車），朝早／繁忙時間先有嘅車唔會再霸位；如果真係冇車，照舊會顯示並標明暫無即時班次。另外地址建議清單而家可以手指拉上落捲動，唔會一觸碰就即時揀咗，放手㩒先算揀。',
    '不再给你早上才有的车：朋友丽城花园去海滨汇，下午搜索出来头几架全部是早上繁忙时间才有的 234D，最简单现在有车的 40 直达反而没有出现。原因是「现在出发」搜索之前没有计班次时间，早上车排在前面霸住名单。现在搜索会先计哪些搭法现在真的有车，那些排前面和优先保留（包括直达车），早上／繁忙时间才有的车不会再霸位；如果真的没有车，照旧会显示并标明暂无即时班次。另外地址建议清单现在可以手指拉上落滚动，不会一触碰就即时选了，放手按才算选。',
    'No more morning-only buses in the afternoon: a friend searching Belvedere Garden to The Quayside in the afternoon was shown morning-peak-only 234D options first, while the simple all-day direct 40 never appeared. Leave-now search did not check service hours, so peak-only variants filled the list. Search now checks which journeys actually run now and ranks and reserves those first (direct included); morning/peak-only services no longer take the slots. When nothing runs, options still show, labelled as having no live times. Address suggestion lists can now be scrolled with a finger drag instead of picking on first touch; a tap picks on release.'],
  ['v2.77', '港鐵轉綫車費計一程：米發現長沙灣去北角喺金鐘轉綫，之前車費逐段相加（$13.2+$7.4=$20.6），但港鐵站內轉綫唔出閘，實際只收一程 $15.8。而家所有港鐵站內轉綫（包括中環／香港、尖沙咀／尖東指定轉乘）都按起點站去終點站計一程車費，小童同長者優惠一樣跟一程計；教學入面第二段會寫「車費已計入港鐵一程」，唔再逐段顯示。巴士／小巴接駁港鐵再轉綫都一樣，港鐵部分只計一程。機場快綫車費照舊分開計。',
    '港铁转线车费计一程：米发现长沙湾去北角在金钟转线，之前车费逐段相加（$13.2+$7.4=$20.6），但港铁站内转线不出闸，实际只收一程 $15.8。现在所有港铁站内转线（包括中环／香港、尖沙咀／尖东指定转乘）都按起点站去终点站计一程车费，小童和长者优惠一样跟一程计；教学里面第二段会写「车费已计入港铁一程」，不再逐段显示。巴士／小巴接驳港铁再转线都一样，港铁部分只计一程。机场快线车费照旧分开计。',
    'MTR interchange fares charged as one journey: Mai found Cheung Sha Wan to North Point changing at Admiralty was priced per line ($13.2+$7.4=$20.6), but interchange inside the paid area is a single $15.8 fare. All MTR interchanges (including the designated Central/Hong Kong and Tsim Sha Tsui/East Tsim Sha Tsui transfers) now price origin station to destination station as one fare, child and concession fares included; the second leg in the step guide says the fare is included in the through MTR fare instead of showing a second amount. Bus/minibus feeder plus MTR interchange works the same way. Airport Express fares stay separate.'],
  ['v2.76', '首頁通知合併一行：天氣、服務／交通提示同聖誕新年港鐵安排唔再各佔一條，合併做頂欄一行摘要（例如「🌤 19°C · ⚠️ 1 則提示 · 🎄 聖誕安排」），預設收起，㩒「展開」先見三項詳情，等版面主力落喺交通搜尋度。嚴重事故／打風紅色提示同落雨塞車提示照舊獨立醒目顯示，唔會收埋。',
    '首页通知合并一行：天气、服务／交通提示和圣诞新年港铁安排不再各占一条，合并做顶栏一行摘要（例如「🌤 19°C · ⚠️ 1 则提示 · 🎄 圣诞安排」），默认收起，按「展开」才见三项详情，让版面主力落在交通搜索。严重事故／台风红色提示和落雨塞车提示照旧独立醒目显示，不会收起。',
    'Home notices merged into one line: weather, service/traffic alerts and Christmas/New Year MTR arrangements no longer take a banner each. They now share one summary line in the header (e.g. “🌤 19°C · ⚠️ 1 alert · 🎄 Christmas arrangements”), collapsed by default — tap Expand for the three details, so transport search leads the page. Serious-incident/typhoon red alerts and rain/congestion prompts still show separately and are never hidden.'],
  ['v2.75', '最近更新唔再洗版：設定「最近更新」只顯示最近 8 項，唔會更新到 100 次就拉到手軟；每項加埋更新日期同時間，一眼知幾時改嘅。',
    '最近更新不再刷屏：设置「最近更新」只显示最近 8 项，不会更新到 100 次就拉到手软；每项加上更新日期和时间，一眼知什么时候改的。',
    'Recent updates no longer flood the page: Settings now shows only the latest 8 updates, however many releases there have been, and each one carries its update date and time.'],
  ['v2.74', '網站主畫面圖示換新 Logo：米發現 Android App 圖示已更新，但網站「加到主畫面」仲係舊巴士圖。原因係網站上載路線只傳到文字檔，圖示圖片檔傳唔到新版。而家將新稻草帽 Logo 直接嵌入網站清單（manifest）入面，重新加到主畫面應該會用新圖；舊圖示檔案保留做後備，唔支援嘅瀏覽器都唔會冇圖。已經加咗嘅舊圖示唔會自動變，要刪走再重新加一次。',
    '网站主画面图标换新 Logo：米发现 Android App 图标已更新，但网站「加到主画面」还是旧巴士图。原因是网站上传路线只传到文字档，图标图片档传不到新版。现在将新稻草帽 Logo 直接嵌入网站清单（manifest）里面，重新加到主画面应该会用新图；旧图标文件保留做后备，不支援的浏览器也不会没图。已经加了的旧图标不会自动变，要删走再重新加一次。',
    'New logo for the website home-screen icon: Mai found the Android app icon had updated but the website “Add to Home Screen” icon was still the old bus. The website upload route only carries text files, so the new icon image files could not reach the live site. The new straw-hat logo is now embedded directly in the web app manifest, so re-adding to the home screen should use the new icon; the old icon files remain as a fallback so unsupported browsers still get an icon. An already-added old icon will not change by itself — remove it and add it again.'],
  ['v2.73', '落雨塞車主動提示：首頁會按天文台同運輸署即時資料，喺落雨／有雨警告，或者有塞車、封路改道、港鐵延誤消息嗰陣，醒目提示早啲出門、帶遮同預鬆時間，仲可以一㩒搵替代搭法。冇事嗰陣完全唔出，唔騷擾；嚴重打風／紅黑暴雨同嚴重事故照舊用紅色提示。㩒「知道喇」當日唔再提同一樣嘢。',
    '落雨塞车主动提示：首页会按天文台和运输署实时资料，在落雨／有雨警告，或者有塞车、封路改道、港铁延误消息时，醒目提示早点出门、带伞和预留时间，还可以一按找替代路线。没事时完全不出现，不骚扰；严重台风／红黑暴雨和严重事故照旧用红色提示。按「知道了」当日不再提同一件事。',
    'Rain and congestion prompts: using live Observatory and Transport Department data, the home page now prompts you to leave earlier, take an umbrella and allow extra time when it is raining or a rain warning is in force, or when congestion, road closures/diversions or MTR delays are reported — with one tap to find alternative routes. Nothing shows when all is normal; severe typhoon/red-black rainstorm and major incidents still use the red alert. Tapping “Got it” silences that prompt for the day.'],
  ['v2.72', '分享行程圖換新 Logo：分享圖頂部唔再係舊巴士 emoji，改用稻草帽米等車圓徽章，同頂欄、海報一樣。圖像載入唔到嗰陣會自動改用純文字標題，分享照常。',
    '分享行程图换新 Logo：分享图顶部不再是旧巴士 emoji，改用稻草帽米等车圆徽章，和顶栏、海报一样。图像载入不到时会改用纯文字标题，分享照常。',
    'New logo on journey share images: the top of the share image now uses the straw-hat Mai Dang Che round badge, matching the header and poster, instead of the old bus emoji. If the image cannot load, it falls back to a text title and sharing still works.'],
  ['v2.71', '三項方便優化：首次入站頂部有兩個大掣「📍 我附近有咩車／🧭 去邊度？」，新朋友一㩒就開始；首頁「我嘅常用」大字顯示，返屋企／返工同常用路線下一班一㩒就查到；分享行程會生成一張靚圖（起點去目的地、全程時間、車費同每程車），連文字一齊分享俾朋友，朋友見到就知點搭。',
    '三项方便优化：首次进站顶部有两个大按钮「📍 我附近有什么车／🧭 去哪里？」，新朋友一按就开始；首页「我的常用」大字显示，回家／上班和常用路线下一班一按就查到；分享行程会生成一张靓图（起点去目的地、全程时间、车费和每程车），连文字一起分享给朋友，朋友见到就知怎么坐。',
    'Three ease-of-use upgrades: two big buttons at the top on first arrival (“📍 Buses near me / 🧭 Where to?”) so new users start with one tap; the home “My usual” section is now large-text, with Home/Work and next departures one tap away; sharing a journey now creates a nice image (origin to destination, total time, fare and each leg) shared together with the text, so friends can see how to ride.'],
  ['v2.70', '匿名流量統計：網站版加入 GoatCounter，只計頁面瀏覽同 Android 版下載掣㩒咗幾多次，等米知道有幾多人用同下載。唔用 cookie、唔追蹤個人身份，位置唔會傳俾統計服務；私隱條款已寫明。',
    '匿名流量统计：网站版加入 GoatCounter，只计页面浏览和 Android 版下载按钮点了多少次，让米知道有多少人用和下载。不用 cookie、不追踪个人身份，位置不会传给统计服务；私隐条款已写明。',
    'Anonymous traffic statistics: the website now uses GoatCounter to count page views and Android download-button clicks, so Mai can see how many people use and download it. No cookies, no personal tracking, and location is never sent to the statistics service; this is stated in the privacy terms.'],
  ['v2.69', '小巴接駁逐條顯示：米揀咗每條小巴接駁都保留一格。樂瑤樓去時代廣場，90M／411／47M／91A 每條綠色小巴接駁港鐵路線（同一路線唔重複，計最快嗰個搭法）都會入「去邊度」頭 12 個方案，標明「🚐 小巴接駁港鐵」，有冇即時班次都唔會收起；附近頭 3 個就保留最快一條小巴路線，㩒「睇晒所有搭法」見到全部。指定時間一樣。',
    '小巴接驳逐条显示：米选了每条小巴接驳都保留一格。乐瑶楼去时代广场，90M／411／47M／91A 每条绿色小巴接驳港铁路线（同一路线不重复，计最快那个搭法）都会进「去哪里」头 12 个方案，标明「🚐 小巴接驳港铁」，有没有即时班次都不会收起；附近头 3 个就保留最快一条小巴路线，点「看全部搭法」见到全部。指定时间一样。',
    'Every minibus feeder shown: Mai chose a reserved slot for each minibus feeder route. For Lok Yiu House to Times Square, each green-minibus feeder route (90M/411/47M/91A, best option per route, no duplicates) now appears in the 12-option journey list labelled “🚐 Minibus feeder to MTR”, kept even without live times. The Nearby top 3 keeps the fastest minibus route; tap to see all options for the rest. Timed planning too.'],
  ['v2.68', '小巴接駁保證顯示：米問小巴係咪冇相關接駁。實測樂瑤樓去時代廣場，91A 小巴接駁入到頭 12 個方案，但 47M／90M／411 俾候選名額截走，附近頭 3 個亦只有巴士接駁，所以睇落好似冇小巴。而家最快綠色小巴接駁港鐵方案會保留入候選同「去邊度」頭 12 個顯示，標明「🚐 小巴接駁港鐵」，有冇即時班次都唔會收起；指定時間一樣。',
    '小巴接驳保证显示：米问小巴是否没有相关接驳。实测乐瑶楼去时代广场，91A 小巴接驳进到头 12 个方案，但 47M／90M／411 被候选名额截走，附近头 3 个亦只有巴士接驳，所以看起来像没有小巴。现在最快绿色小巴接驳港铁方案会保留进候选和「去哪里」头 12 个显示，标明「🚐 小巴接驳港铁」，有没有即时班次都不会收起；指定时间一样。',
    'Minibus feeder guaranteed: Mai asked whether minibuses had no feeder option. Testing Lok Yiu House to Times Square, the 91A minibus feeder reached the top 12, but 47M/90M/411 were cut from the candidate pool and the Nearby top 3 only showed a bus feeder, so minibuses looked absent. The fastest green-minibus feeder to MTR is now reserved in the pool and the 12-option journey list, labelled “🚐 Minibus feeder to MTR”, kept even without live times, in timed planning too.'],
  ['v2.67', '接駁港鐵方案：朋友反映樂瑤樓去時代廣場要步行 9 分鐘落山轉東涌綫，冇小巴／巴士落山接駁。原因係之前行程規劃只計直達同轉一次車（兩程），接駁車去港鐵站再轉兩程港鐵共三程，根本冇生成。而家會生成「短程巴士／小巴去港鐵站，再轉港鐵」三程方案（例如 30／45／46／91A／47M／90M／411 落山接駁），最快接駁方案會保留並標明「🚌 接駁港鐵」，唔使硬行落山。附近、去邊度同指定時間都適用。',
    '接驳港铁方案：朋友反映乐瑶楼去时代广场要步行 9 分钟下山转东涌线，没有小巴／巴士下山接驳。原因是之前行程规划只计直达和转一次车（两程），接驳车去港铁站再转两程港铁共三程，根本没有生成。现在会生成「短程巴士／小巴去港铁站，再转港铁」三程方案（例如 30／45／46／91A／47M／90M／411 下山接驳），最快接驳方案会保留并标明「🚌 接驳港铁」，不用硬走下山。附近、去哪里和指定时间都适用。',
    'Feeder-to-MTR journeys: a friend found Lok Yiu House to Times Square forced a 9-minute walk downhill to the Tung Chung Line, with no bus/minibus feeder. The planner only built direct and one-transfer (2-leg) options, so feeder + two MTR legs (3 legs) was never generated. It now builds short bus/minibus-to-station plus MTR journeys (e.g. 30/45/46/91A/47M/90M/411 downhill), keeps the fastest feeder option labelled “🚌 Feeder to MTR”, and applies in Nearby, Journey and timed planning.'],
  ['v2.66', '商場搜尋補齊：新增 91 個香港主要商場／廣場（太古廣場、利園、MegaBox、元朗廣場、圍方、奧海城、D2 Place 等），地址座標經政府地址搜尋核對；打「銅鑼灣時」未打完都會即刻出時代廣場，簡稱同英文名都搜到。',
    '商场搜索补齐：新增 91 个香港主要商场／广场（太古广场、利园、MegaBox、元朗广场、围方、奥海城、D2 Place 等），地址坐标经政府地址搜索核对；打「铜锣湾时」未打完都会即刻出时代广场，简称和英文名都搜到。',
    'Mall search completed: 91 more Hong Kong malls and plazas added (Pacific Place, Lee Garden, MegaBox, Yuen Long Plaza, The Wai, Olympian City, D2 Place and more), with addresses and coordinates checked against the government address lookup. Typing “銅鑼灣時” now suggests Times Square before you finish, and short forms and English names work too.'],
  ['v2.65', '頂欄 Logo 再放大：跟米畫嘅白框大細，頂欄草帽圓徽章放大到約 96px（窄屏 90px），車身「米等車」三字更清楚；副題分兩行整齊顯示（交通工具一行、路線資料日期一行），唔再孤字跌行，窄屏都唔會爆版。',
    '顶栏 Logo 再放大：跟米画的白框大小，顶栏草帽圆徽章放大到约 96px（窄屏 90px），车身「米等车」三字更清楚；副题分两行整齐显示（交通工具一行、路线资料日期一行），不再孤字跌行，窄屏都不会爆版。',
    'Header logo enlarged again: following the white box Mai drew, the straw-hat round badge in the header is now about 96px (90px on narrow screens), so the “米等车” lettering on the bus is clearer. The subtitle is now two tidy lines (modes, then route-data date) with no orphaned digits, and narrow screens do not overflow.'],
  ['v2.64', 'Logo 再執靚：用預覽 A 草帽置中——黃草帽紅帽帶戴喺車頂，3 粒米圓框，冇藍綠正方形框；車身「米等車」三字再加大，頂欄 logo 亦放大，網站顯示都容易睇到車上面嘅字。App 圖示、頂欄、網站、海報同分享圖一次過換晒。',
    'Logo 再优化：用预览 A 草帽置中——黄草帽红帽带戴在车顶，3 粒米圆框，没有蓝绿正方形框；车身「米等车」三字再加大，顶栏 logo 亦放大，网站显示都容易看到车上面的字。App 图标、顶栏、网站、海报和分享图一次过换好。',
    'Logo refined (preview A, straw hat centred): a yellow straw hat with a red band on the bus roof, a round frame with 3 rice grains, and no blue-green square frame. The “米等车” lettering on the bus is bigger and the header logo is larger, so the words stay readable on the website. App icon, header, website, poster and share images all updated together.'],
  ['v2.63', '換新 Logo：朋友話舊巴士圖示似 emoji，而家換成第 4 款圓形徽章・米粒造型——白底圓徽章、金圈、頂部米粒，車身寫住「米等車」，米仔做司機。App 圖示、頂欄、海報同分享圖一次過換晒。',
    '换新 Logo：朋友说旧巴士图标像 emoji，现在换成第 4 款圆形徽章・米粒造型——白底圆徽章、金圈、顶部米粒，车身写着「米等车」，米仔做司机。App 图标、顶栏、海报和分享图一次过换好。',
    'New logo: a friend said the old bus icon looked like an emoji, so it is now design 4 — a circular badge with rice grains on top, “米等车” on the bus side and Mai Jai driving. App icon, header, poster and share images all updated together.'],
  ['v2.62', '直達方案保證顯示：朋友反映去田灣商場明明 107 一程直達，之前只顯示轉車快啲嘅搭法。原因係直達慢啲、排喺大量轉車方案之後，俾候選名額截走。而家最快直達一定會列出並標明「⭐ 最快直達」，就算慢啲都俾你揀；上面仲有「➡️ 直達優先」掣，一㩒直達排前面。附近同去邊度、指定時間都一樣。',
    '直达方案保证显示：朋友反映去田湾商场明明 107 一程直达，之前只显示转车快些的路线。原因是直达慢些、排在大量转车方案之后，被候选名额截走。现在最快直达一定会列出并标明「⭐ 最快直达」，就算慢些都给你选；上面还有「➡️ 直达优先」按钮，一按直达排前面。附近和去哪里、指定时间都一样。',
    'Direct option guaranteed: a friend pointed out route 107 runs direct to Tin Wan Shopping Centre, but only faster transfer options were shown — the slower direct option ranked below many transfers and fell outside the candidate pool. The fastest direct option is now always listed and labelled “⭐ Fastest direct”, however much slower, with a “➡️ Direct first” button to rank direct options first. Applies to Nearby, Journey and timed planning.'],
  ['v2.61', '資料自動檢查改每日：由每星期改做每日夜晚 12 點後自動檢查更新。App 版會喺背景約午夜檢查一次（Android 可能延遲少少），有新官方資料會通知提示，唔會靜靜雞下載；開 App 時如過咗午夜未查都會補查。網站版開頁會檢查，頁面開住過午夜亦會自動檢查。設定可以熄。',
    '资料自动检查改每日：由每星期改做每日晚上 12 点后自动检查更新。App 版会在背景约午夜检查一次（Android 可能延迟少少），有新官方资料会通知提示，不会悄悄下载；开 App 时如过了午夜未查都会补查。网站版开页会检查，页面开着过午夜亦会自动检查。设置可以关。',
    'Daily data check: automatic update checks move from weekly to daily after midnight. The app checks in the background around midnight (Android may delay it slightly) and notifies you if new official data is available — it never downloads silently; opening the app after midnight also catches up. The website checks on open, and at midnight if left open. Can be turned off in Settings.'],
  ['v2.60', '等車時間即時倒數：所有即時班次（行程、附近、查路線、收藏、車站頁）會按目標到站時間每分鐘自己減，唔使等更新先由 17 分鐘變 16 分鐘；到站會顯示「即將到站／已到站」。',
    '等车时间实时倒数：所有实时班次（行程、附近、查路线、收藏、车站页）会按目标到站时间每分钟自己减，不用等更新才由 17 分钟变 16 分钟；到站会显示「即将到站／已到站」。',
    'Live countdown: every live departure (journeys, Nearby, Routes, Favourites, station pages) now ticks down each minute from its target arrival time — no waiting for a refresh to see 17 become 16. Arriving/arrived is shown at zero.'],
  ['v2.59', '字體放大＋行程列表簡化：列表似地圖 App 咁大字顯示總時間、起訖時間、步行同路線牌、預定開出／下一班，㩒入方案先展開詳盡教學；乘搭教學、上落車、車費等主要文字放大到接近路線牌大細，窄屏自動換行唔爆版。',
    '字体放大＋行程列表简化：列表大字显示总时间、起讫时间、步行和路线牌、预定开出／下一班，点击方案才展开详细教学；主要文字放大到接近路线牌大小，窄屏自动换行不爆版。',
    'Larger text and a simpler journey list: big total time, start–finish times, walking and route badges, and scheduled/next departure first; tap an option for step-by-step directions. Main text is close to route-badge size, with wrapping checked on narrow screens.'],
  ['v2.58', '收款碼提示修正：實測 PayMe 同支付寶HK 收款連結一㩒都唔可以直接付款（PayMe 瀏覽器開會出 Forbidden，支付寶HK 只去下載／掃碼頁），所以移除誤導嘅一㩒付款連結，三個碼（PayMe／轉數快／支付寶HK）統一提示長按儲存圖片，再喺對應 App 掃碼／由相簿識別。付款前照舊核對收款人 RICE LEE。',
    '收款码提示修正：实测 PayMe 和支付宝HK 收款链接一键都不能直接付款（PayMe 浏览器打开会出 Forbidden，支付宝HK 只去下载／扫码页），所以移除误导的一键付款链接，三个码（PayMe／转数快／支付宝HK）统一提示长按保存图片，再在对应 App 扫码／从相册识别。付款前照旧核对收款人 RICE LEE。',
    'Payment-code hints corrected: testing showed neither PayMe nor Alipay HK links can pay in one tap (PayMe shows Forbidden in a browser; Alipay HK only opens a download/scan page), so the misleading tap-to-pay links are removed. All three codes (PayMe / FPS / Alipay HK) now explain saving the image and scanning it in the matching app. Still check the recipient is RICE LEE before paying.'],
  ['v2.57', '支持頁收款碼一㩒付款：PayMe 同支付寶HK 收款圖㩒入去會直接開對應 App 付款；轉數快冇通用一㩒連結，頁面會提示長按儲存圖片再喺銀行 App 掃碼／由相簿識別。付款前照舊核對收款人 RICE LEE。',
    '支持页收款码一键付款：PayMe 和支付宝HK 收款图点进去会直接打开对应 App 付款；转数快没有通用一键链接，页面会提示长按保存图片再在银行 App 扫码／从相册识别。付款前照旧核对收款人 RICE LEE。',
    'Tap-to-pay on the support page: tapping the PayMe or Alipay HK code opens that app to pay. FPS has no universal tap-to-pay link, so the page explains saving the image and scanning it in your bank app instead. Still check the recipient is RICE LEE before paying.'],
  ['v2.56', '行程方案識分有冇車：而家出發嘅搭法會先查第一程有冇即時班次，有車嘅排前面；暫無即時班次嘅會標明、排最後，有足夠有車方案時會收起，唔再用估計扮有車。全部都冇即時班次先會顯示估計並標明。',
    '行程方案识分有没有车：现在出发的路线会先查第一程有没有实时班次，有车的排前面；暂无实时班次的会标明、排最后，有足够有车方案时会收起，不再用估计扮有车。全部都没有实时班次才会显示估计并标明。',
    'Journeys now check for a real bus/train first: options whose first leg has live times rank first; options with no live times are labelled, ranked last, and hidden when enough live options exist — estimates no longer pretend a service is coming. Estimates show only when nothing has live times, clearly labelled.'],
  ['v2.55', '分享修復：設定「分享俾朋友」同行程分享，喺 App 入面會直接出系統分享俾你揀 WhatsApp 等平台，唔再淨係複製文字；網站版照用瀏覽器分享，唔支援先複製。連結只出現一次。',
    '分享修复：设置「分享给朋友」和行程分享，在 App 里会直接出系统分享让你选 WhatsApp 等平台，不再只是复制文字；网站版照用浏览器分享，不支持才复制。链接只出现一次。',
    'Share fixed: “Share with friends” in Settings and journey sharing now open the system share sheet in the app so you can pick WhatsApp or another app, instead of only copying text. The website uses browser sharing, with copy as fallback. The link appears only once.'],
  ['v2.54', '朋友意見三連改：① 地點搜尋識關鍵字，打「causeway bay donki」「causway bay sogo」都識去邊，熱門商場地標即出完整地址，串錯少少都得；② 城巴循環線車費補齊（例如 25A 寶馬山→會展站），唔再一邊有車費一邊暫缺；③ 步行段有「🧭 步行導航」掣睇 Google 地圖實際步行路線，地圖虛線加 🚶 標記。',
    '朋友意见三连改：① 地点搜索识关键字，打「causeway bay donki」「causway bay sogo」都识去哪里，热门商场地标即出完整地址，拼错少少都行；② 城巴循环线车费补齐（例如 25A 宝马山→会展站），不再一边有车费一边暂缺；③ 步行段有「🧭 步行导航」按钮看 Google 地图实际步行路线，地图虚线加 🚶 标记。',
    'Three friend-feedback fixes: ① place search understands keywords — “causeway bay donki” and even “causway bay sogo” now find the right branch with its full address; ② Citybus circular-route fares completed (e.g. 25A Braemar Hill → Exhibition Centre Station), no more fare one way and “unavailable” the other; ③ walking legs get a “🧭 Walking directions” button for the actual Google Maps walking route, and the map dotted line carries a 🚶 marker.'],
  ['v2.53', '改名喇！「香港交通」正式改做「米等車」，人物叫米仔，陪你等車唔使俾廣告阻住。網址同收藏唔變，舊連結照樣用到。',
    '改名啦！「香港交通」正式改做「米等车」，人物叫米仔，陪你等车不用被广告挡住。网址和收藏不变，旧链接照样能用。',
    'New name! HK Transport is now “Mai Dang Che” (米等車), with mascot Mai Jai keeping you company while you wait — no ads in the way. Same website and favourites; old links still work.'],
  ['v2.52', '網站版查到車之後，底部會輕輕提示加到主畫面，下次一㩒就開到；㩒「唔使喇」14 日內唔再提，已加咗唔會彈。',
    '网站版查到车之后，底部会轻轻提示加到主画面，下次一按就开到；按「不用了」14 日内不再提，已加了不会弹。',
    'On the website, after a successful search a small prompt offers Add to Home Screen for one-tap opening next time. Dismissing it snoozes it for 14 days, and it never shows once installed.'],
  ['v2.51', '「關於米等車」故事更新一小段，補充創作背景；支持小弟保持獨立一卡。',
    '「关于米等车」故事更新一小段，补充创作背景；支持开发者保持独立一卡。',
    'A small update to the story in “About Mai Dang Che”, adding background on how it was created — support stays on its own card.'],
  ['v2.50', '「關於米等車」加入開發者故事《點解會有呢個網站？》，講點解整呢個網站；支持小弟保持獨立一卡。',
    '「关于米等车」加入开发者故事《为什么会有这个网站？》，讲为什么做这个网站；支持开发者保持独立一卡。',
    '“About Mai Dang Che” now carries the developer’s story, “Why does this site exist?” — support stays on its own card.'],
  ['v2.49', '設定新增「關於米等車」：開發者介紹、資料來源同私隱講法，支持小弟保持獨立一卡容易睇到。',
    '设置新增「关于米等车」：开发者介绍、资料来源和隐私说法，支持开发者保持独立一卡容易看到。',
    'New “About Mai Dang Che” in Settings: who made it, data sources and privacy — support stays on its own card.'],
  ['v2.48', '最近更新只顯示 v2.47 起嘅版本，版面更簡潔。',
    '最近更新只显示 v2.47 起的版本，版面更简洁。',
    'Recent updates now start from v2.47 for a tidier page.'],
  ['v2.47', '分享俾朋友嘅文字修正，網站連結只會出現一次，唔再重複。',
    '分享给朋友的文字修正，网站链接只会出现一次，不再重复。',
    'Share text fixed — the website link now appears only once.']
];

function parseReleaseVersion(text) {
  const m = String(text || '').match(/(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}
function isNewerRelease(candidate, current) {
  const a = parseReleaseVersion(candidate);
  const b = parseReleaseVersion(current);
  if (!a || !b) return false;
  return a[0] !== b[0] ? a[0] > b[0] : a[1] > b[1];
}
const CHANGELOG_DATES = { 'v3.34': '2026-12-27 20:50', 'v3.33': '2026-12-27 20:28', 'v3.32': '2026-12-27 20:35', 'v3.31': '2026-12-27 19:30', 'v3.30': '2026-12-27 15:30', 'v3.29': '2026-12-26 11:45', 'v3.28': '2026-12-26 00:15', 'v3.27': '2026-12-25 21:00', 'v3.26': '2026-12-25 19:30', 'v3.25': '2026-12-25 18:50', 'v3.24': '2026-12-25 17:55', 'v3.23': '2026-12-25 17:45', 'v3.22': '2026-12-25 17:35', 'v3.21': '2026-12-25 17:30', 'v3.20': '2026-12-25 23:15', 'v3.19': '2026-12-25 22:30', 'v3.18': '2026-12-25 21:45', 'v3.17': '2026-12-25 21:00', 'v3.16': '2026-12-25 20:30', 'v3.15': '2026-12-25 19:30', 'v3.14': '2026-12-25 18:30', 'v3.13': '2026-12-25 17:30', 'v3.12': '2026-12-25 16:00', 'v3.11': '2026-12-25 15:30', 'v3.10': '2026-12-25 14:45', 'v3.09': '2026-12-25 12:10', 'v3.08': '2026-12-25 12:00', 'v3.07': '2026-12-25 10:45', 'v3.06': '2026-12-25 10:35', 'v3.05': '2026-12-25 10:40', 'v3.04': '2026-12-25 04:50', 'v3.03': '2026-12-25 04:35', 'v3.02': '2026-12-25 04:20', 'v3.01': '2026-12-25 04:10', 'v3.00': '2026-12-25 03:45', 'v2.99': '2026-12-25 03:25', 'v2.98': '2026-12-25 03:10', 'v2.97': '2026-12-25 02:55', 'v2.96': '2026-12-25 00:55', 'v2.95': '2026-12-25 00:40', 'v2.94': '2026-12-24 22:40', 'v2.93': '2026-12-24 22:35', 'v2.92': '2026-12-24 20:40', 'v2.91': '2026-12-24 20:45', 'v2.90': '2026-12-24 20:25', 'v2.89': '2026-12-24 18:40', 'v2.88': '2026-12-24 16:35', 'v2.87': '2026-12-24 16:30', 'v2.86': '2026-12-24 13:35', 'v2.85': '2026-12-24 02:30', 'v2.84': '2026-12-24 02:15', 'v2.83': '2026-12-23 20:58', 'v2.82': '2026-12-23 20:50', 'v2.81': '2026-12-23 20:45', 'v2.80': '2026-12-23 20:35', 'v2.79': '2026-12-23 14:45', 'v2.78': '2026-12-23 14:30', 'v2.77': '2026-12-23 12:25', 'v2.76': '2026-12-23 03:30', 'v2.75': '2026-12-23 03:15', 'v2.74': '2026-12-23 02:04', 'v2.73': '2026-12-23 02:00', 'v2.72': '2026-12-23 01:51', 'v2.71': '2026-12-23 01:46', 'v2.70': '2026-12-22 23:51', 'v2.69': '2026-12-22 18:28', 'v2.68': '2026-12-22 18:14' };
const CHANGELOG_VISIBLE = 8;
function changelogVisible() { return CHANGELOG.slice(0, CHANGELOG_VISIBLE); }

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initData, initFreq, nearbyRoutes, searchRoutes, suggestPlaces, planJourney,
    nextDeparture, evaluateTimedOption, evaluateArriveBy, clockText,
    festivalBanner, festivalWindows, festivalEntries, festDateText,
    stanleyMarketNotice, stanleyJourneyWarning, isStanleyPlace,
    STANLEY_SUMMARY, STANLEY_DETAIL, translateUiText,
    FEST_CHECK_LINE, FEST_HOLIDAY_LINE,
    MTR_INTERCHANGE_MIN, MTR_INTERCHANGE_PAIR_MIN,
    mtrInterchangeMinutes, isMtrInterchangePair, transferMinutesAt,
    transferMinutesBetween, transferMinutesSum,
    gmbInEtaSystem, gmbLiveStateFromEtas, gmbLiveBadgeText,
    catchState, CATCH_LABEL, nearbyFastestRows, trackGmbEta,
    GMB_ETA_GONE_MS,
    GMB_LIVE_BADGE,
    isChristmasPeriod, XMAS_GREETING,
    isNewYearPeriod, newYearGreeting, NY_GREETING, SHARE_STRINGS, SHARE_SITE_URL,
    etaUrl, parseEta, parseWeather, haversine, favKey, legDetailTarget,
    nearestStopPosOnRoute, distText,
    alsUrl, parseAls, pickResolvedPlace, mergeSuggestions,
    normalizePlaceQuery, optionHasMtr, applyModePref, ensureMtrOption,
    planJourneyDiverse, walkOnlyOption, applyWalkOnly, isAbsurdTransit,
    FONT_SIZES, fontSizeOf, destEtaEstimate,
    homeWorkDests, destFastestSummary, fastestSummaryText,
    FASTEST_STRINGS, smartSuggestions, smartHourBucket,
    SMART_REASON_STRINGS, festivalShareData, festivalShareText,
    FEST_SHARE_STRINGS, FEST_COUNTDOWN_STRINGS,
    DAILY_VERSES, FESTIVAL_VERSES, easterSunday, festivalVerseKey,
    verseForDate, verseSequenceForDate, dailyVersesForDate,
    DAILY_VERSE_COUNT, LUNAR_NEW_YEAR,
    WALK_ONLY_NEAR_MIN, WALK_OPTION_MAX_M, JOURNEY_MODE_PREFS, liveEtaState, prioritizeLiveOptions,
    optionIsDirect, fastestDirectOption, ensureDirectOption,
    optionServiceNow, demoteNoServiceNow,
    optionIsFeederMtr, fastestFeederOption, transferWalkAt,
    adjustOptionWait, applyScheduledWait, applyLiveWait,
    optionIsPureMtr, fastestPureMtrOption, walkMtrOptions,
    ensureJourneyDiversity, liveCheckPool, minibusFeederPicks,
    placePureMtrNearTop, orderShownOptions, applyModePref,
    initTrafficSegments, parseSegmentSpeeds, parseJourneyTimes,
    parseTrafficNews, matchLegSegments, classifyTraffic, matchIncidents,
    summariseLegTraffic, summariseOptionTraffic, TRAFFIC_URLS,
    MTR_LINE_COLOURS, mtrLineColour, badgeStyleFor,
    initFares, initAccess, legFare, optionFare, transferDiscount, fareText,
    mtrThroughTransfer,
    FARE_TYPES, SORT_MODES, sortOptions, stepFreeInfo, optionWalkM,
    wheelchairInfo, WHEELCHAIR_LEGEND,
    addRecent, toggleFavJourney, journeyKey,
    DEST_MAX, DEST_ICONS, normalizeDest, sortDestinations,
    addDestination, updateDestination, removeDestination,
    bumpDestUsage, seedDestinations, syncSavedPlaceDest,
    routeCodesForKeypad, keypadLetters, keypadPress,
    detailMapModel, mtrLinesByStation, MODE_COLOURS,
    searchRouteCodes, groupNearbyByMode, routeNearbyFresh,
    ROUTE_NEARBY_FRESH_MS,
    addPlaceHistory, filterPlaceHistory, PLACE_HISTORY_MAX,
    lastDeparture, leaveReminderAt, favReminderAt,
    legDisruptions, optionDisruption, validateDataset, validateFreq,
    parseCsvRows, buildDatasetFromSources, remapByRouteIdentity,
    parseMtrRyg, parseMtrAlerts, parseTdNotices, stripHtml,
    lastBusWarning, lastServiceInfo, optionLastServiceWarnings,
    firstDeparture, firstServiceInfo, optionFirstServiceWarnings,
    serviceGapInfo, optionServiceGap,
    optionAccessInfo, accessibleSort, accessEffectiveMin,
    roadSegmentSpeedKmh, rideMinutes,
    rainActive, rainBoostSort, shareJourneyText,
    commuteDirection, countdownLabel, etaTargetMs, etaMinsLeft,
    etaCountdownText, mtrStationHint, mtrExitAdvice, STEP_FREE_KIND, I18N, LANGS, t,
    I18N_PHRASES, translateUiText, STREET_NAMES, titleCaseEn,
    registerPlaceNames, placeDisplayName, googleTransitUrl, googleWalkUrl,
    MAP_OPEN_MODES, mapOpenModeOf, googlePinUrl, googleRouteStopsUrl,
    AMAP_CONFIG, amapConfigured, mapBaseProvider, wgs84ToGcj02, gcj02ToWgs84,
    BASEMAPS, basemapOf, currentBasemap, mapProviderNote,
    LANDMARKS, landmarkHits, DISTRICT_EN, alightPrevStopNames,
    walkNavHtml, WALK_MAP_MIN_M,
    parseTdGmb, parseHolidays1823,
    FEEDBACK_EMAIL, FEEDBACK_TYPES, FEEDBACK_PLACEHOLDERS,
    feedbackPlaceholder, feedbackText, feedbackMailto,
    searchStations, stationRouteList, shareAppText, severeWeatherItems,
    severeAlertKey, severeAlertCollapsed,
    proactivePromptItems, nearestWeather, localRainActive,
    HKO_STATION_COORDS, HKO_DISTRICT_COORDS, parseReleaseVersion, isNewerRelease, CHANGELOG, CHANGELOG_DATES, CHANGELOG_VISIBLE, changelogVisible,
    FAV_BUILTIN_GROUPS, FAV_GROUP_MAX, normalizeFavGroups,
    allFavGroups, favGroupName, createFavGroup, renameFavGroup,
    deleteFavGroup, itemsInGroup, assignItemGroup, unassignGroup,
    moveItemWithinGroup, migrateFavRoutes, favGroupSections,
    fmtDateTime, offlineBannerText, etaStaleLabel,
    LOC_SHARE_STRINGS, googleMapsPointUrl, journeyProgressAt,
    locationShareText, TRIP_LOG_KEY, TRIP_MODE_NAMES, monthKeyOf,
    shiftMonth, sanitizeTripEntry, sanitizeTripLog,
    tripEntryFromOption, manualTripEntry, monthlyTripSummary,
    tripMonths, TRIP_STRINGS, tripSummaryText,
    BACKUP_KIND, BACKUP_SETTING_KEYS, buildBackup, backupToCode,
    parseBackupInput, backupCounts, mergeBackup, BACKUP_STRINGS,
    HELP_STRINGS, HELP_TAB_NAMES, helpCardData, helpShareText,
    TOUR_STEPS, TOUR_STRINGS, shouldShowTour,
    FAV_SECTION_IDS, favCollapseMap, favIsCollapsed,
    toggleFavCollapse,
    isNightHours, nightSafetyState, nightSafetyInfo, markNightPicks,
    NIGHT_STRINGS, GATEWAYS, GATEWAY_STRINGS, gatewayByKey,
    gatewayPlace, gatewayLastTrain,
    get DATA() { return DATA; },
    get trafficSegCount() { return trafficSegs.length; }
  };
}

/* ================= UI (browser / WebView only) ================= */
if (typeof document !== 'undefined') {
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bridge = window.NativeBridge || null;

/* --- storage --- */
const store = {
  get(k) {
    try {
      if (bridge) return bridge.storeGet(k) || '';
      return localStorage.getItem(k) || '';
    } catch (e) { return ''; }
  },
  set(k, v) {
    try {
      if (bridge) bridge.storeSet(k, v); else localStorage.setItem(k, v);
    } catch (e) {}
  },
  remove(k) {
    try {
      if (bridge && bridge.storeRemove) bridge.storeRemove(k);
      else if (bridge) bridge.storeSet(k, '');
      else localStorage.removeItem(k);
    } catch (e) {}
  }
};
const storeJson = (k, dflt) => {
  try { const v = store.get(k); return v ? JSON.parse(v) : dflt; }
  catch (e) { return dflt; }
};
/* --- v2.12 interface themes （設定揀顏色；港鐵官方綫色／營辦商徽章不變） --- */
const THEMES = [
  { id: 'greenblue', name: '綠藍', group: 'gradient', swatch: 'linear-gradient(120deg,#047857,#0369a1)', bar: '#047857' },
  { id: 'ocean', name: '深海藍', group: 'gradient', swatch: 'linear-gradient(120deg,#075985,#0e7490)', bar: '#075985' },
  { id: 'sakura', name: '櫻花粉', group: 'gradient', swatch: 'linear-gradient(120deg,#db2777,#9333ea)', bar: '#db2777' },
  { id: 'orange', name: '活力橙', group: 'gradient', swatch: 'linear-gradient(120deg,#ea580c,#d97706)', bar: '#ea580c' },
  { id: 'purple', name: '葡萄紫', group: 'gradient', swatch: 'linear-gradient(120deg,#7c3aed,#4f46e5)', bar: '#7c3aed' },
  { id: 'mint', name: '薄荷綠', group: 'gradient', swatch: 'linear-gradient(120deg,#059669,#0d9488)', bar: '#059669' },
  { id: 'adventure', name: '海洋冒險', group: 'scene', motif: '⚓', swatch: 'linear-gradient(120deg,#b91c1c,#d97706 55%,#0369a1)', bar: '#7f1d1d' },
  { id: 'swordsman', name: '劍士之夜', group: 'scene', motif: '⚔️', swatch: 'repeating-conic-gradient(#166534 0% 25%,#052e16 0% 50%) 0 0/16px 16px', bar: '#052e16' },
  { id: 'bow', name: '粉紅蝴蝶結', group: 'scene', motif: '🎀', swatch: 'linear-gradient(120deg,#f9a8d4,#db2777 60%,#e11d48)', bar: '#be185d' },
  { id: 'hunter', name: '獵人森林', group: 'scene', motif: '🌿', swatch: 'linear-gradient(120deg,#16a34a,#84cc16 55%,#ea580c)', bar: '#14532d' },
  { id: 'starry', name: '星空夜行', group: 'scene', motif: '🌙', swatch: 'linear-gradient(120deg,#0f172a,#1e3a8a 55%,#b45309)', bar: '#0f172a' },
  { id: 'sunset', name: '日落海灘', group: 'scene', motif: '🌅', swatch: 'linear-gradient(120deg,#581c87,#9a3412 55%,#0f766e)', bar: '#581c87' },
  { id: 'xmas', name: '聖誕快樂', group: 'scene', motif: '🎄', swatch: 'linear-gradient(120deg,#14532d,#b91c1c 55%,#d97706)', bar: '#14532d' },
  { id: 'newyear', name: '新年快樂', group: 'scene', motif: '🎆', swatch: 'linear-gradient(120deg,#1e1b4b,#7c2d12 55%,#d97706)', bar: '#1e1b4b' },
  { id: 'cat', name: '貓咪日常', group: 'animal', motif: '🐱', swatch: 'linear-gradient(120deg,#fde68a,#ea580c 60%,#9a3412)', bar: '#9a3412' },
  { id: 'dog', name: '狗狗散步', group: 'animal', motif: '🐶', swatch: 'linear-gradient(120deg,#7dd3fc,#0369a1 55%,#7c4a21)', bar: '#075985' },
  { id: 'panda', name: '熊貓竹林', group: 'animal', motif: '🐼', swatch: 'linear-gradient(120deg,#111827,#166534 60%,#a3e635)', bar: '#14532d' },
  { id: 'rabbit', name: '兔仔草原', group: 'animal', motif: '🐰', swatch: 'linear-gradient(120deg,#f9a8d4,#be185d 45%,#166534)', bar: '#14532d' },
  { id: 'penguin', name: '企鵝冰原', group: 'animal', motif: '🐧', swatch: 'linear-gradient(120deg,#e0f2fe,#0369a1 55%,#082f49)', bar: '#082f49' },
  { id: 'fox', name: '狐狸秋林', group: 'animal', motif: '🦊', swatch: 'linear-gradient(120deg,#f59e0b,#9a3412 60%,#431407)', bar: '#7c2d12' },
];
const THEME_GROUPS = [
  { id: 'gradient', name: '漸變主題色' },
  { id: 'scene', name: '場景主題色' },
  { id: 'animal', name: '動物主題色' }
];
function currentTheme() {
  const t = store.get('theme');
  return THEMES.some(x => x.id === t) ? t : 'greenblue';
}
function applyTheme(id) {
  const theme = THEMES.find(x => x.id === id) || THEMES[0];
  document.documentElement.dataset.theme = theme.id;
  store.set('theme', theme.id);
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = theme.bar;
  $$('#theme-picker .theme-opt').forEach(b => {
    const on = b.dataset.theme === theme.id;
    b.classList.toggle('on', on);
    const chk = b.querySelector('.tcheck');
    if (chk) chk.textContent = on ? '✓ 使用中' : '';
  });
  if (typeof updateSettingsSummaries === 'function')
    updateSettingsSummaries();
}
/* --- v3.00 font size （標準／大／特大）: --fs scales every px
   font-size in style.css; applies immediately, remembered here. */
const FONT_LABELS = {
  tc: { standard: '標準', large: '大', xl: '特大' },
  sc: { standard: '标准', large: '大', xl: '特大' },
  en: { standard: 'Standard', large: 'Large', xl: 'Extra large' }
};
function currentFontSize() {
  return fontSizeOf(store.get('fontSize')).key;
}
function applyFontSize(key) {
  const f = fontSizeOf(key);
  document.documentElement.dataset.font = f.key;
  store.set('fontSize', f.key);
  const labels = FONT_LABELS[curLang()] || FONT_LABELS.tc;
  $$('#font-size-seg button').forEach(b => {
    b.classList.toggle('on', b.dataset.fs === f.key);
    b.textContent = labels[b.dataset.fs] || b.textContent;
  });
  if (typeof updateSettingsSummaries === 'function')
    updateSettingsSummaries();
}
function initFontSize() {
  applyFontSize(currentFontSize());
  $$('#font-size-seg button').forEach(b =>
    b.addEventListener('click', () => applyFontSize(b.dataset.fs)));
}
/* v3.23: 地圖開啟方式 seg (App內地圖 / 直接用 Google 地圖) */
function applyMapOpenMode(key) {
  const mode = mapOpenModeOf(key);
  store.set('mapOpenMode', mode);
  $$('#map-open-seg button').forEach(b =>
    b.classList.toggle('on', b.dataset.mapOpen === mode));
  if (typeof updateSettingsSummaries === 'function')
    updateSettingsSummaries();
}
function applyBasemap(key) {
  const base = basemapOf(key);
  store.set('basemapProvider', base);
  $$('#basemap-seg button').forEach(b =>
    b.classList.toggle('on', b.dataset.basemap === base));
  const baseNote = document.getElementById('map-base-note');
  if (baseNote) baseNote.textContent = base === 'landsd'
    ? 'App 內地圖底圖：地政總署。'
    : 'App 內地圖底圖：OpenStreetMap。';
}
function initMapOpenMode() {
  applyMapOpenMode(currentMapOpenMode());
  $$('#map-open-seg button').forEach(b =>
    b.addEventListener('click', () => applyMapOpenMode(b.dataset.mapOpen)));
  applyBasemap(currentBasemap());
  $$('#basemap-seg button').forEach(b =>
    b.addEventListener('click', () => applyBasemap(b.dataset.basemap)));
}
/* --- v3.01 daily verse, v3.02 collapsed one-line, v3.03 top of
   Home + same-spot toggle + close choices （米：放喺一開始上面，
   展開同收起都係同一個位置，下一句隔離有多個關閉選擇） ---
   One line at the very top of Home, directly under the notice
   line and above the big buttons (「🕊 今日經文：…（出處）
   展開 ▸」). The expand/collapse pill sits at the right end of
   that same line in BOTH states — 展開 ▸ becomes 收起 ▴ in the
   same spot, controls never jump. Expanded actions beside
   下一句： 今日唔再顯示 (hide today only, back tomorrow) and
   關閉經文 (off until re-enabled in Settings). Default collapsed
   every load so journey search leads. Festival label replaces
   今日經文 in its period. Every faith respected. Rendered
   per-language, data-no-i18n so the DOM translator never
   rewrites verse text. */
const VERSE_LABELS = {
  tc: { daily: '🕊 每日經文', today: '🕊 今日經文',
        expand: '展開 ▸', collapse: '收起 ▴',
        next: '下一句', hideToday: '今日唔再顯示',
        close: '關閉經文', restart: '返第一句',
        count: (a, b) => '今日經文第 ' + a + '／' + b + ' 句' },
  sc: { daily: '🕊 每日经文', today: '🕊 今日经文',
        expand: '展开 ▸', collapse: '收起 ▴',
        next: '下一句', hideToday: '今天不再显示',
        close: '关闭经文', restart: '回第一句',
        count: (a, b) => '今日经文第 ' + a + '／' + b + ' 句' },
  en: { daily: '🕊 Daily verse', today: '🕊 Verse today',
        expand: 'Expand ▸', collapse: 'Collapse ▴',
        next: 'Next verse', hideToday: 'Hide for today',
        close: 'Turn off verse', restart: 'Back to first',
        count: (a, b) => 'Verse ' + a + ' of ' + b + ' today' }
};
let verseOffset = 0;
let verseExpanded = false; // default collapsed every load (v3.02)
function verseEnabled() { return store.get('verseOff') !== '1'; }
function verseTodayKey() {
  const d = new Date();
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}
function verseHiddenToday() {
  return store.get('verseHideDate') === verseTodayKey();
}
function renderVerseCard() {
  const box = $('#verse-card');
  if (!box) return;
  const toggle = $('#verse-toggle');
  if (toggle) toggle.checked = verseEnabled();
  if (!verseEnabled() || verseHiddenToday()) {
    box.innerHTML = ''; return;
  }
  const lang = curLang();
  const labels = VERSE_LABELS[lang] || VERSE_LABELS.tc;
  const picked = verseForDate(Date.now(), verseOffset);
  const v = picked.verse;
  /* v3.04: festival label only while in the festival verses;
     after them the daily 8 carry the 今日經文 label. */
  const lineHead = picked.inFestival
    ? FESTIVAL_VERSES[picked.festival].label[lang] : labels.today;
  /* v3.03: one shared line in both states; the expand/collapse
     pill is the last item at the right end either way, so the
     control never jumps （米：展開同收起都係同一個位置）. */
  const toggleBtn =
    '<button type="button" class="verse-toggle-btn ' +
    (verseExpanded ? 'verse-collapse' : 'verse-expand') +
    '" aria-expanded="' + (verseExpanded ? 'true' : 'false') +
    '">' + esc(verseExpanded ? labels.collapse : labels.expand) +
    '</button>';
  let html =
    '<div class="card verse-card' +
    (verseExpanded ? '' : ' verse-collapsed') + '" data-no-i18n>' +
    '<div class="verse-line">' +
    '<button type="button" class="verse-line-main" ' +
    'aria-expanded="' + (verseExpanded ? 'true' : 'false') +
    '" aria-label="' + esc(lineHead) + '">' +
    '<span class="verse-line-text">' + esc(lineHead) + '：' +
    esc(v.text[lang]) + '</span>' +
    '<span class="verse-line-ref">（' + esc(v.ref[lang]) +
    '）</span></button>' + toggleBtn + '</div>';
  if (verseExpanded) {
    html +=
      '<p class="verse-text">「' + esc(v.text[lang]) + '」</p>' +
      '<p class="verse-ref">' + esc(v.ref[lang]) + ' · ' +
      esc(labels.count(picked.position, picked.total)) + '</p>' +
      '<div class="verse-actions">' +
      '<button type="button" class="verse-action verse-next-btn">' +
      esc(picked.position >= picked.total
        ? labels.restart : labels.next) + '</button>' +
      '<button type="button" class="verse-action verse-hide-today">' +
      esc(labels.hideToday) + '</button>' +
      '<button type="button" class="verse-action verse-close">' +
      esc(labels.close) + '</button></div>';
  }
  box.innerHTML = html + '</div>';
  const flip = () => { verseExpanded = !verseExpanded;
    renderVerseCard(); };
  box.querySelector('.verse-toggle-btn')
    .addEventListener('click', flip);
  box.querySelector('.verse-line-main')
    .addEventListener('click', flip);
  if (!verseExpanded) return;
  box.querySelector('.verse-next-btn')
    .addEventListener('click', () => {
      verseOffset++; renderVerseCard();
    });
  box.querySelector('.verse-hide-today')
    .addEventListener('click', () => {
      store.set('verseHideDate', verseTodayKey());
      verseExpanded = false;
      renderVerseCard();
      updateSettingsSummaries();
    });
  box.querySelector('.verse-close')
    .addEventListener('click', () => {
      store.set('verseOff', '1');
      verseExpanded = false;
      renderVerseCard();
      updateSettingsSummaries();
    });
}
function initVerse() {
  const toggle = $('#verse-toggle');
  if (toggle && !toggle.dataset.verseReady) {
    toggle.dataset.verseReady = '1';
    toggle.addEventListener('change', () => {
    store.set('verseOff', toggle.checked ? '0' : '1');
    if (toggle.checked) store.set('verseHideDate', '');
    verseOffset = 0; verseExpanded = false;
      renderVerseCard();
      updateSettingsSummaries();
    });
  }
  renderVerseCard();
  // Left open past midnight: roll to the new day's verse.
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(),
    now.getDate() + 1, 0, 0, 5);
  setTimeout(() => { verseOffset = 0; verseExpanded = false;
    renderVerseCard(); initVerse(); },
    Math.max(1000, nextMidnight - now));
}
function renderThemePicker() {
  const box = $('#theme-picker');
  if (!box) return;
  box.innerHTML = THEME_GROUPS.map(g =>
    '<div class="theme-group">' + g.name + '</div>' +
    THEMES.filter(t => t.group === g.id).map(t =>
      '<button type="button" class="theme-opt" data-theme="' + t.id + '">' +
      '<span class="swatch" style="background:' + t.swatch + '">' + (t.motif || '') + '</span>' +
      '<span class="tname">' + t.name + '</span>' +
      '<span class="tcheck"></span></button>').join('')
  ).join('');
  box.querySelectorAll('.theme-opt').forEach(b =>
    b.addEventListener('click', () => applyTheme(b.dataset.theme)));
  applyTheme(currentTheme());
}

/* --- v2.15: 設定 sections collapsible （米想設定版面企理啲） ---
   Every settings card becomes a header row (title + current summary
   + 展開/收起） with the controls in a body below. Default all
   collapsed; expanded state remembered per section on this device.
   Runtime wrap only — index.html structure unchanged, so the web
   build transforms keep working; web-only cards （加到主畫面 /
   Android App 下載 / 資料同版本更新） get the same treatment. */
const SET_SECTION_KEYS = [
  ['介面主題', 'theme'], ['車費類型', 'fare'], ['提醒', 'reminder'],
  ['資料', 'data'], ['主畫面', 'home'],
  ['Android App', 'apk'], ['關於米等車', 'about'], ['支持小弟', 'support'],
  ['使用條款', 'terms'], ['語言', 'lang'], ['字體大小', 'font'],
  ['意見收集箱', 'feedback'], ['每日經文', 'verse'],
  ['分享俾朋友', 'share'], ['最近更新', 'changelog'],
  ['節日交通', 'festival'], ['收藏備份', 'backup'],
  ['地圖開啟', 'mapopen']
];
function settingsSummary(key) {
  try {
    if (key === 'theme') {
      const t = THEMES.find(x => x.id === currentTheme());
      return t ? t.name : '';
    }
    if (key === 'fare') {
      const f = FARE_TYPES.find(x => x.key === state.fareType);
      return f ? f.name : '';
    }
    if (key === 'reminder')
      return '提早 ' + state.leadMin + ' 分鐘';
    if (key === 'data') {
      const el = $('#data-status');
      const txt = el ? el.textContent.trim() : '';
      return txt && !/載入中/.test(txt) ? txt.split('。')[0] : '自動更新';
    }
    if (key === 'apk') {
      const btn = $('#apk-link');
      const m = btn && btn.textContent.match(/v[\d.]+/);
      return m ? m[0] + ' · 免費' : '免費下載';
    }
    if (key === 'home') return '桌面圖示';
    if (key === 'about') return '開發者 · 資料來源';
    if (key === 'support') return '完全免費 · 隨心';
    if (key === 'terms') return '資料來源 · 私隱';
    if (key === 'feedback') return '話俾開發者知';
    if (key === 'lang') return (LANGS.find(x => x.key === curLang()) || {}).name || '';
    if (key === 'font')
      return (FONT_LABELS[curLang()] || FONT_LABELS.tc)[currentFontSize()];
    if (key === 'verse')
      return !verseEnabled() ? '已關閉'
        : verseHiddenToday() ? '今日隱藏' : '顯示';
    if (key === 'share') return '一㩒轉發';
    if (key === 'changelog') return 'v' + APP_VERSION;
    if (key === 'festival') return '聖誕／農曆新年／復活節';
    if (key === 'backup') return '換機唔使重新收藏';
    if (key === 'mapopen')
      return googleMapsOpen() ? '直接用 Google 地圖' : 'App 內地圖';
  } catch (e) { /* summary is decorative; never break settings */ }
  return '';
}
function updateSettingsSummaries() {
  $$('#tab-settings .set-card').forEach(card => {
    const sum = card.querySelector('.set-summary');
    if (sum) sum.textContent = settingsSummary(card.dataset.setKey);
  });
}
function initSettingsCollapse() {
  const page = $('#tab-settings');
  if (!page || page.dataset.collapseReady) return;
  page.dataset.collapseReady = '1';
  $$('#tab-settings > .card').forEach((card, i) => {
    const h = card.querySelector('.set-h');
    if (!h) return;
    const title = h.textContent.trim();
    const found = SET_SECTION_KEYS.find(([frag]) => title.includes(frag));
    const key = found ? found[1] : 'sec' + i;
    card.classList.add('set-card');
    card.dataset.setKey = key;
    const body = document.createElement('div');
    body.className = 'set-body';
    while (card.firstChild) body.appendChild(card.firstChild);
    const head = document.createElement('button');
    head.type = 'button';
    head.className = 'set-head';
    head.innerHTML = '<span class="set-title"></span>' +
      '<span class="set-summary"></span>' +
      '<span class="set-chevron"></span>';
    head.querySelector('.set-title').textContent = title;
    h.remove();
    card.appendChild(head);
    card.appendChild(body);
    const expanded = store.get('setOpen_' + key) === '1';
    const apply = open => {
      body.classList.toggle('hidden', !open);
      card.classList.toggle('set-open', open);
      head.setAttribute('aria-expanded', String(open));
      head.querySelector('.set-chevron').textContent =
        open ? '收起 ▴' : '展開 ▸';
    };
    apply(expanded);
    head.addEventListener('click', () => {
      const open = body.classList.contains('hidden');
      apply(open);
      store.set('setOpen_' + key, open ? '1' : '0');
      if (open) updateSettingsSummaries();
    });
  });
  updateSettingsSummaries();
}

/* --- HTTP via native bridge (avoids WebView CORS), queue + cache --- */
let cbSeq = 0;
const cbMap = new Map();
window.__bridgeCb = (id, payload) => {
  const fn = cbMap.get(id);
  if (fn) { cbMap.delete(id); fn(payload); }
};
function bridgeCall(register) {
  return new Promise(resolve => {
    const id = 'cb' + (++cbSeq);
    const timer = setTimeout(() => { cbMap.delete(id); resolve(null); }, 25000);
    cbMap.set(id, payload => {
      clearTimeout(timer);
      try { resolve(JSON.parse(payload)); } catch (e) { resolve(null); }
    });
    register(id);
  });
}
const httpCache = new Map();
let httpActive = 0;
const httpQueue = [];
function httpPump() {
  while (httpActive < 6 && httpQueue.length) {
    const job = httpQueue.shift();
    httpActive++;
    job().finally(() => { httpActive--; httpPump(); });
  }
}
function httpGetText(url, cacheMs, headers, priority) {
  const now = Date.now();
  const cacheKey = url + '|' + JSON.stringify(headers || {});
  const hit = httpCache.get(cacheKey);
  if (hit && now - hit.at < (cacheMs || 25000)) return hit.promise;
  const promise = new Promise(resolve => {
    const job = async () => {
      let body = null;
      try {
        if (bridge) {
          const res = await bridgeCall(id => {
            if (headers && bridge.httpGetH)
              bridge.httpGetH(url, JSON.stringify(headers), id);
            else bridge.httpGet(url, id);
          });
          if (res && res.status >= 200 && res.status < 300 && res.body)
            body = res.body;
        } else {
          const resp = await fetch(url, headers ? { headers } : undefined);
          if (resp.ok) body = await resp.text();
        }
      } catch (e) { body = null; }
      resolve(body);
    };
    // Priority jobs (ALS place lookup while typing/searching) jump
    // ahead of queued ETA refreshes; latest typed query first.
    if (priority) httpQueue.unshift(job); else httpQueue.push(job);
    httpPump();
  });
  httpCache.set(cacheKey, { at: now, promise });
  return promise;
}
async function httpGetJson(url, cacheMs, headers, priority) {
  const body = await httpGetText(url, cacheMs, headers, priority);
  if (!body) return null;
  try { return JSON.parse(body.replace(/^\uFEFF/, '')); }
  catch (e) { return null; }
}
/* 政府地址搜尋服務：大廈／屋邨／街道 → 座標。只快取成功結果。 */
const alsCache = new Map();
async function alsLookup(query) {
  const q = (query || '').trim();
  if (q.length < 2) return { candidates: [] };
  const hit = alsCache.get(q);
  if (hit && Date.now() - hit.at < 600000) return { candidates: hit.candidates };
  // v2.29: ALS must never hang the 搜尋 button. Suggestion taps
  // bypass resolveField, so 米 saw taps work but free-text search
  // show nothing: the ALS await had no timeout and a slow/stuck
  // bridge callback left doNearbyPlace pending forever. Race it.
  const json = await Promise.race([
    httpGetJson(alsUrl(q), 600000, {
      'Accept': 'application/json', 'Accept-Language': 'zh-Hant'
    }, true), // priority: never stuck behind ETA queue while typing
    new Promise(r => setTimeout(() => r(null), 6000))
  ]);
  if (!json) return { candidates: [], error: true };
  const candidates = parseAls(json, q);
  alsCache.set(q, { at: Date.now(), candidates });
  return { candidates };
}
function openUrl(url) {
  if (bridge) bridge.openUrl(url); else window.open(url, '_blank');
}
const mapsStopUrl = stopIdx =>
  'https://www.google.com/maps/search/?api=1&query=' +
  stopLat(stopIdx) + ',' + stopLng(stopIdx);
const mapsWalkUrl = (from, stopIdx) =>
  'https://www.google.com/maps/dir/?api=1&origin=' + from.lat + ',' + from.lng +
  '&destination=' + stopLat(stopIdx) + ',' + stopLng(stopIdx) + '&travelmode=walking';
const mapsTransitUrl = (a, b, option) => googleTransitUrl(a, b, option);

/* --- state --- */
const state = {
  tab: 'journey',
  modes: { nearby: new Set([0, 1, 2, 3, 4]), journey: new Set([0, 1, 2, 3, 4]),
           routes: new Set([0, 1, 2, 3, 4]) },
  centre: storeJson('manualCentre', null),
  lastGps: null, // in-session GPS fix only; never stored/transmitted
  radius: 500, nearbySort: store.get('nearbySort') === 'eta' ? 'eta' : 'dist',
  nearbyList: [], nearbyEta: new Map(),
  jFrom: null, jTo: null, jTimeMode: 'now', jSearched: false,
  detailRoute: null, detailTimer: null, detailOpts: null,
  detailReturnScroll: 0,
  traffic: null, trafficAt: 0, trafficTimer: null, jTrafficCtx: null,
  favs: storeJson('favourites', []),
  favGroups: storeJson('favGroups', []), // v3.16 custom groups
  favGroupFilter: store.get('favGroupFilter') || 'all',
  lastLiveAt: Number(store.get('lastLiveAt')) || 0,
  offlineCacheAt: Number(store.get('offlineCacheAt')) || 0,
  weather: null,
  // v2.0
  sortMode: store.get('sortMode') || 'fast',
  jModePref: store.get('jModePref') || 'all', // all | mtr | road
  fareType: store.get('fareType') || 'adult',
  leadMin: Number(store.get('leadMin')) || 10,
  savedPlaces: storeJson('savedPlaces', {}),   // {home:{name,lat,lng}, work:{...}}
  favDests: storeJson('favDestinations', null), // v2.90 null = never set (seed home/work)
  // v2.91 查路線 big keypad + auto nearby
  routeMode: store.get('routeSearchMode') === 'text' ? 'text' : 'code',
  routeCode: '', routeKeypadOpen: true,
  routeNearby: null, // {status, at, lat, lng, radius, list, expanded}
  routeNearbyGen: 0,
  recents: storeJson('recentJourneys', []),
  favJourneys: storeJson('favJourneys', []),
  placeHistory: storeJson('placeHistory', []),
  disruptions: [], disruptionsAt: 0,
  jOptions: null, jFromPlace: null, jToPlace: null, jTimed: null,
  inlineJourney: null, // v2.9 cache {key, options, from, to, etaAt}
  nearbyDest: null, // v2.28: 附近搜尋 = 目的地；中心留喺我位置
  dataMeta: storeJson('dataMeta', null),
  mapObj: null,
  // v2.11: Google-style journey map selection + collapsible banners
  jMapSel: 0,
  jMapCollapsed: store.get('jMapCollapsed') === '1',
  detailMapCollapsed: store.get('detailMapCollapsed') === '1',
  festivalText: '', festivalMs: null, noticeOpen: false,
  weatherMainHtml: '', weatherShortHtml: '',
  stationStop: null, stationTimer: null, homeCommonTimer: null
};
/* First run with place history: seed it from what the user already
   has on this device (recent journeys, home/work, remembered manual
   centre) so tapping an input is useful straight away. */
if (!Array.isArray(state.placeHistory)) state.placeHistory = [];
if (!state.placeHistory.length) {
  let seed = [];
  const seedAdd = p => { seed = addPlaceHistory(seed, p); };
  // oldest first so addPlaceHistory's MRU order ends up newest-first
  [...(state.recents || [])].reverse().forEach(j => {
    if (j) { seedAdd(j.from); seedAdd(j.to); }
  });
  if (state.savedPlaces) {
    seedAdd(state.savedPlaces.work);
    seedAdd(state.savedPlaces.home);
  }
  if (state.centre && state.centre.label)
    seedAdd({ name: state.centre.label, lat: state.centre.lat,
              lng: state.centre.lng });
  if (seed.length) {
    state.placeHistory = seed;
    store.set('placeHistory', JSON.stringify(seed));
  }
}
function savePlaceHistory(place) {
  registerPlaceNames(place);
  const next = addPlaceHistory(state.placeHistory, place);
  if (next !== state.placeHistory) {
    state.placeHistory = next;
    store.set('placeHistory', JSON.stringify(next));
  }
}
function clearPlaceHistory() {
  state.placeHistory = [];
  store.set('placeHistory', '[]');
}
/* v2.33: register English names captured in earlier sessions so
   saved/recent/history places translate whole in English. */
[state.savedPlaces && state.savedPlaces.home,
 state.savedPlaces && state.savedPlaces.work,
 ...(state.recents || []), ...(state.favJourneys || []),
 ...(state.placeHistory || [])].forEach(registerPlaceNames);
/* v2.90 favourite destinations: seed once from home/work, then the
   list is the single source; settings home/work edits sync in via
   syncSavedPlaceDest, destination edits of kind home/work sync back
   to savedPlaces (nearby 返屋企/返工 + commute keep working). */
if (!Array.isArray(state.favDests)) {
  state.favDests = seedDestinations(state.savedPlaces);
  store.set('favDestinations', JSON.stringify(state.favDests));
} else {
  state.favDests = sortDestinations(state.favDests);
}
state.favDests.forEach(d => registerPlaceNames(d.place));
/* v3.19 tour evidence captured at load, BEFORE init writes
   default theme/lang into the store (which would make every
   brand-new user look like a returning one). */
const TOUR_EVIDENCE_AT_LOAD = {
  tourSeen: store.get('tourSeen') === '1',
  hasFavourites: !!(state.favs && state.favs.length),
  hasDestinations: !!(state.favDests && state.favDests.length),
  hasRecents: !!(state.recents && state.recents.length),
  hasHistory: !!(state.placeHistory && state.placeHistory.length),
  hasSettings: !!(store.get('lang') || store.get('theme') ||
    store.get('fontSize'))
};
/* v3.16 migration: existing favourites/destinations become
   未分組 with order preserved; nothing lost, nothing auto-sorted. */
state.favGroups = normalizeFavGroups(state.favGroups);
state.favs = migrateFavRoutes(state.favs);
store.set('favourites', JSON.stringify(state.favs));
store.set('favDestinations', JSON.stringify(state.favDests));
if (state.favGroupFilter !== 'all' &&
    !allFavGroups(state.favGroups)
      .some(g => g.id === state.favGroupFilter) &&
    state.favGroupFilter !== '')
  state.favGroupFilter = 'all';
function saveFavDests() {
  state.favDests = sortDestinations(state.favDests);
  store.set('favDestinations', JSON.stringify(state.favDests));
}
function syncDestToSavedPlace(dest) {
  if (!dest || !dest.kind) return;
  state.savedPlaces[dest.kind] = { ...dest.place };
  store.set('savedPlaces', JSON.stringify(state.savedPlaces));
}
const favSet = () => new Set(state.favs.map(f => f.key));
function saveFavs() { store.set('favourites', JSON.stringify(state.favs)); }
function toggleFav(routeIdx, stopIdx) {
  const key = favKey(routeIdx, stopIdx);
  const i = state.favs.findIndex(f => f.key === key);
  if (i >= 0) state.favs.splice(i, 1);
  else state.favs.push({
    key, mode: routeMode(routeIdx), code: routeCode(routeIdx),
    dest: routeDest(routeIdx), stopName: stopName(stopIdx),
    pos: routeStops(routeIdx).indexOf(stopIdx), stopId: stopId(stopIdx),
    group: state.favGroupFilter !== 'all' ? state.favGroupFilter : '',
    ord: itemsInGroup(state.favs,
      state.favGroupFilter !== 'all' ? state.favGroupFilter : '',
      state.favGroups)
      .reduce((m, x) => Math.max(m, Number(x.ord) || 0), -1) + 1
  });
  saveFavs();
  return i < 0;
}

/* v2.60: a waiting-time span that ticks down every second check /
   each minute change, from the ETA target time, no refetch needed.
   Prefix/suffix are Traditional Chinese; the i18n observer translates
   the rewritten text node like other dynamic text. */
function etaSpanHtml(e, prefix, suffix) {
  const at = e && e.at != null ? e.at
    : e && e.mins != null ? Date.now() + e.mins * 60000 : null;
  const text = (prefix || '') + etaCountdownText(at) + (suffix || '');
  if (at == null) return esc(text);
  return '<span data-eta-at="' + at + '" data-eta-prefix="' +
    esc(prefix || '') + '" data-eta-suffix="' + esc(suffix || '') + '">' +
    esc(text) + '</span>';
}
function etaChipsPairHtml(etas) {
  return '<span class="eta-chip' + (etas[0].mins <= 3 ? ' soon' : '') +
    '">' + etaSpanHtml(etas[0], '下一班 ') + '</span>' +
    (etas[1] && etas[1].mins != null
      ? '<span class="eta-chip">' + etaSpanHtml(etas[1], '再下一班 ') +
        '</span>' : '');
}
let etaTickerStarted = false;
function startEtaTicker() {
  if (etaTickerStarted || typeof document === 'undefined') return;
  etaTickerStarted = true;
  setInterval(() => {
    const now = Date.now();
    document.querySelectorAll('[data-eta-at]').forEach(el => {
      const at = Number(el.dataset.etaAt);
      if (!at) return;
      const next = (el.dataset.etaPrefix || '') +
        etaCountdownText(at, now) + (el.dataset.etaSuffix || '');
      if (el.textContent !== next &&
          el.dataset.etaLast !== next) {
        el.dataset.etaLast = next;
        el.textContent = next;
      }
      const chip = el.closest('.eta-chip');
      if (chip) chip.classList.toggle('soon', etaMinsLeft(at, now) <= 3);
    });
  }, 1000);
}
/* v3.16: is the device offline right now? Native bridge network
   type wins in the app; navigator.onLine on the web. A failed
   live fetch while "online" still labels stale, never fake. */
function isOfflineNow() {
  try {
    if (bridge && bridge.networkType)
      return bridge.networkType() === 'none';
  } catch (e) {}
  return typeof navigator !== 'undefined' &&
    navigator.onLine === false;
}
function etaFailedHtml() {
  return '<span class="eta-chip none">' + esc(etaStaleLabel({
    offline: isOfflineNow(), lastLiveAt: state.lastLiveAt })) +
    '</span>';
}
async function refreshOfflineBanner() {
  const bar = $('#offline-banner');
  if (!bar) return;
  if (!isOfflineNow()) { bar.classList.add('hidden'); return; }
  let cacheAt = state.offlineCacheAt || 0;
  if (!bridge && window.caches) {
    try {
      const hit = await caches.match('__cache_meta__');
      if (hit) cacheAt = Number(await hit.text()) || cacheAt;
    } catch (e) {}
  }
  bar.textContent = offlineBannerText({
    dataDate: (typeof DATA !== 'undefined' && DATA && DATA.date) || '',
    cacheAt: bridge ? 0 : cacheAt,
    bundled: !!bridge,
    lastLiveAt: state.lastLiveAt
  });
  bar.classList.remove('hidden');
}
function initOfflineStatus() {
  refreshOfflineBanner();
  window.addEventListener('online', () => {
    store.set('offlineCacheAt', String(Date.now()));
    state.offlineCacheAt = Date.now();
    refreshOfflineBanner();
  });
  window.addEventListener('offline', refreshOfflineBanner);
  if (!isOfflineNow() && !bridge) {
    // Shell+data are precached by the SW; remember when this
    // device last had a full online copy for the offline banner.
    store.set('offlineCacheAt', String(Date.now()));
    state.offlineCacheAt = Date.now();
  }
  setInterval(refreshOfflineBanner, 30000);
}
function gmbGoneHtml(etas, ctx) {
  const gone = etas && etas.goneInfo;
  if (!gone) return '';
  let html = '<span class="eta-chip gone">⚠️ 剛剛消失，可能已開出' +
    '（最後見到 ' + clockText(gone.lastSeenMs) + '）</span>';
  const usable = etas.filter(e => e && e.mins != null);
  if (!usable.length) {
    let est = null;
    if (ctx && ctx.route != null) {
      try {
        const nd = nextDeparture(ctx.route, ctx.pos || 0,
          Date.now(), 240);
        if (nd && nd.waitMin != null) est = Math.round(nd.waitMin);
      } catch (e) { est = null; }
    }
    html += est != null
      ? '<span class="eta-chip none">下一班估計約 ' + est +
        ' 分鐘（按班次估算）</span>'
      : '<span class="eta-chip none">下一班暫時冇資料</span>';
  }
  if (etas.fetchedAt)
    html += '<span class="eta-rmk">資料更新 ' +
      clockText(etas.fetchedAt) + ' · 班次可能不穩，以現場為準</span>';
  return html;
}
function etaChipsHtml(etas, ctx) {
  if (etas == null) return '<span class="eta-chip none">載入中…</span>';
  const goneHtml = gmbGoneHtml(etas, ctx);
  if (!etas.length || etas.every(e => e.mins == null)) {
    const rmk = etas.map(e => e.rmk).filter(Boolean)[0];
    return goneHtml + (goneHtml ? ''
      : '<span class="eta-chip none">暫時冇車' +
        (rmk ? ' · ' + esc(rmk) : '') + '</span>');
  }
  return goneHtml + etas.filter(e => e.mins != null).map(e => {
    return '<span class="eta-chip' + (e.mins <= 3 ? ' soon' : '') + '">' +
      etaSpanHtml(e) + '</span>' +
      (e.rmk ? '<span class="eta-rmk">' + esc(e.rmk) + '</span>' : '');
  }).join('');
}
/* v3.14: per-route GMB live state learned from real fetches. */
const gmbLiveCache = new Map();
/* v3.31: per route-stop GMB ETA disappearance tracking (session
   only, never stored). fetchEta feeds every successful GMB
   response through trackGmbEta and stamps the result. */
const gmbEtaTrack = new Map();
function gmbLiveBadgeHtml(routeIdx) {
  if (!gmbInEtaSystem(routeIdx)) return '';
  const st = gmbLiveCache.get(routeIdx) || 'system';
  return ' <span class="gmb-live-badge ' + st +
    '" data-gmb-live="' + routeIdx + '">' +
    gmbLiveBadgeText(st) + '</span>';
}
function refreshGmbLiveBadges(routeIdx) {
  const st = gmbLiveCache.get(routeIdx);
  if (!st) return;
  document.querySelectorAll('[data-gmb-live="' + routeIdx + '"]')
    .forEach(el => {
      el.className = 'gmb-live-badge ' + st;
      el.textContent = gmbLiveBadgeText(st);
    });
}
async function fetchEta(routeIdx, stopIdx, pos) {
  const json = await httpGetJson(etaUrl(routeIdx, stopIdx, pos));
  if (!json) return null;
  state.lastLiveAt = Date.now();
  store.set('lastLiveAt', String(state.lastLiveAt));
  const etas = parseEta(routeIdx, json);
  if (routeMode(routeIdx) === 2) {
    const st = gmbLiveStateFromEtas(etas);
    if (st && gmbLiveCache.get(routeIdx) !== st) {
      gmbLiveCache.set(routeIdx, st);
      refreshGmbLiveBadges(routeIdx);
    }
    const key = routeIdx + ':' + stopIdx + ':' + pos;
    const tracked = trackGmbEta(gmbEtaTrack.get(key), etas,
      Date.now());
    gmbEtaTrack.set(key, tracked.state);
    etas.goneInfo = tracked.gone;
    etas.fetchedAt = Date.now();
  }
  return etas;
}
/* Route search: probe GMB results at their terminus (capped) so
   the with/without-live badge is real before opening the route,
   not just "in system". Badges update in place via fetchEta. */
function probeGmbLive(routeIdxs) {
  (routeIdxs || []).filter(r => gmbInEtaSystem(r) &&
    !gmbLiveCache.has(r)).slice(0, 16).forEach(r => {
    const stops = routeStops(r);
    if (stops.length) fetchEta(r, stops[0], 0).catch(() => null);
  });
}
function wheelchairBadgeHtml(routeIdx, boardStop, alightStop) {
  const info = wheelchairInfo(routeIdx, boardStop, alightStop);
  if (!info.badge) return '';
  const label = info.kind === 'mtr' ? '無障礙出入口'
    : '低地台巴士，可供輪椅上落';
  return '<span class="wc-badge" role="img" aria-label="' + label +
    '" title="' + label + '">♿</span>';
}
function badgeHtml(routeIdx, boardStop, alightStop) {
  return '<span class="badge ' + MODE_KEYS[routeMode(routeIdx)] + '"' +
    badgeStyleFor(routeMode(routeIdx), routeCode(routeIdx)) + '>' +
    esc(routeCode(routeIdx)) + '</span>' +
    wheelchairBadgeHtml(routeIdx, boardStop, alightStop);
}
/* v3.28: favourite/home rows stored only mode/code; resolve to
   route+boarding stop so ♿ follows same honesty rules. */
function favBadgeHtml(f, resolved) {
  if (resolved) return badgeHtml(resolved[0],
    routeStops(resolved[0])[resolved[1]]);
  return '<span class="badge ' + MODE_KEYS[f.mode] + '"' +
    badgeStyleFor(f.mode, f.code) + '>' + esc(f.code) + '</span>' +
    ((f.mode === 0 || f.mode === 1)
      ? '<span class="wc-badge" role="img" aria-label="低地台巴士，可供輪椅上落" title="低地台巴士，可供輪椅上落">♿</span>' : '');
}
function starHtml(routeIdx, stopIdx) {
  const on = favSet().has(favKey(routeIdx, stopIdx));
  return '<button class="star' + (on ? ' on' : '') + '" data-fav="' +
    routeIdx + ':' + stopIdx + '" aria-label="收藏">' + (on ? '★' : '☆') + '</button>';
}

/* --- mode chips --- */
function renderModeChips() {
  $$('.mode-chips').forEach(box => {
    const section = box.dataset.modes;
    box.innerHTML = MODE_KEYS.map((k, m) =>
      '<button class="chip' + (state.modes[section].has(m) ? ' on' : '') +
      '" data-section="' + section + '" data-mode="' + m + '">' +
      MODE_SHORT[m] + '</button>').join('');
  });
}
/* v2.89: tap (not drag) on the inline walking map opens the
   enlarge popup; remember where the finger went down so panning
   the small map does not pop it open on release. */
let walkMapTapAt = null;
document.addEventListener('pointerdown', e => {
  walkMapTapAt = (e.target.closest && e.target.closest('.walk-map') &&
    !e.target.closest('.leaflet-control'))
    ? { x: e.clientX, y: e.clientY } : null;
}, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeWalkPopup();
});
document.addEventListener('click', e => {
  const popupClose = e.target.closest &&
    e.target.closest('[data-walk-popup-close]');
  if (popupClose || (e.target.classList &&
      e.target.classList.contains('walk-popup'))) {
    e.preventDefault(); e.stopPropagation();
    closeWalkPopup();
    return;
  }
  const popupBtn = e.target.closest &&
    e.target.closest('[data-walk-popup]');
  if (popupBtn) {
    e.preventDefault(); e.stopPropagation();
    openWalkPopup(popupBtn);
    return;
  }
  const inlineMap = e.target.closest && e.target.closest('.walk-map');
  if (inlineMap && walkMapTapAt &&
      Math.hypot(e.clientX - walkMapTapAt.x,
        e.clientY - walkMapTapAt.y) < 10 &&
      !(e.target.closest && e.target.closest('.leaflet-control'))) {
    const step = inlineMap.closest('.j-step-body') ||
      inlineMap.parentElement.parentElement;
    const src = step && step.querySelector('[data-walk-popup]');
    if (src) { e.preventDefault(); e.stopPropagation(); openWalkPopup(src); }
    walkMapTapAt = null;
    return;
  }
  walkMapTapAt = null;
  const walkMapBtn = e.target.closest &&
    e.target.closest('[data-walk-map]');
  if (walkMapBtn) {
    e.preventDefault(); e.stopPropagation();
    toggleWalkMap(walkMapBtn);
    return;
  }
  const walkNav = e.target.closest && e.target.closest('[data-walk-nav]');
  if (walkNav) {
    e.preventDefault(); e.stopPropagation();
    const [a, b, c, d] = walkNav.dataset.walkNav.split(',').map(Number);
    openUrl(googleWalkUrl({ lat: a, lng: b }, { lat: c, lng: d }));
    return;
  }
  const chip = e.target.closest('.mode-chips .chip');
  if (chip) {
    const set = state.modes[chip.dataset.section];
    const m = Number(chip.dataset.mode);
    if (set.has(m) && set.size > 1) set.delete(m); else set.add(m);
    renderModeChips();
    if (chip.dataset.section === 'nearby') renderNearby(false);
    if (chip.dataset.section === 'routes') {
      renderRouteSearch();
      const rn = state.routeNearby;
      if (rn && rn.status === 'ok') fillRouteNearby(rn.lat, rn.lng);
    }
    if (chip.dataset.section === 'journey' && state.jSearched) renderJourney();
    return;
  }
  const star = e.target.closest('[data-fav]');
  if (star) {
    e.stopPropagation();
    const [r, s] = star.dataset.fav.split(':').map(Number);
    toggleFav(r, s);
    star.classList.toggle('on');
    star.textContent = star.classList.contains('on') ? '★' : '☆';
    if (state.tab === 'favs') renderFavs();
    if (typeof renderHomeCommon === 'function') renderHomeCommon();
    return;
  }
  const opener = e.target.closest('[data-open-route]');
  if (opener && !e.target.closest('a') &&
      !e.target.closest('[data-fav]') && !e.target.closest('[data-unfav]')) {
    const opts = {};
    if (opener.dataset.boardPos != null && opener.dataset.boardPos !== '')
      opts.boardPos = Number(opener.dataset.boardPos);
    if (opener.dataset.alightPos != null && opener.dataset.alightPos !== '')
      opts.alightPos = Number(opener.dataset.alightPos);
    if (opener.dataset.timed) opts.timedNote = true;
    if (opener.dataset.detailSource) opts.source = opener.dataset.detailSource;
    if (opts.source === 'nearby' && state.nearbyDest &&
        state.centre && state.centre.kind === 'gps')
      opts.centre = { lat: state.nearbyDest.lat, lng: state.nearbyDest.lng,
                      label: state.nearbyDest.name, kind: 'manual' };
    else if (opts.source === 'nearby' && state.centre)
      opts.centre = { lat: state.centre.lat, lng: state.centre.lng,
                      label: state.centre.label, kind: state.centre.kind };
    openDetail(Number(opener.dataset.openRoute), opts);
  }
});

/* --- suggestions: 🕘 place history + instant local (站名／地區)
   + debounced ALS 地址 --- */
function renderSuggestBox(input, box, hits, onPick, opts) {
  opts = opts || {};
  // v2.27: 米 tapped a 尖沙咀 suggestion and nothing was applied.
  // The old per-item handlers died whenever ALS results (or an IME
  // compositionend) rebuilt the box between touchstart and click,
  // and the rebuilt list could also shift under the finger. Now:
  // (1) one delegated handler on the box itself survives re-renders;
  // (2) re-renders are frozen while a finger is down on the box;
  // (3) picking cancels pending ALS renders so the box cannot
  //     reopen / re-apply over the chosen centre.
  if (box._hideTimer) { clearTimeout(box._hideTimer); box._hideTimer = null; }
  if (box._pointerDown && !opts.force) {
    box._pendingRender = [input, box, hits, onPick, opts];
    return;
  }
  box._pendingRender = null;
  box._hits = hits; box._onPick = onPick; box._input = input;
  box._opts = opts;
  if (!box._delegated) {
    box._delegated = true;
    const pickFromEvent = ev => {
      /* v2.78: a finger drag scrolls the list, it must not pick.
         Picking happens on click (after finger-up); if the finger
         moved, suppress that click even if the WebView fires one. */
      if (box._dragMoved) { box._dragMoved = false; return; }
      const clearBtn = ev.target.closest &&
        ev.target.closest('.suggest-clear');
      if (clearBtn) {
        ev.preventDefault(); ev.stopPropagation();
        if (box._opts && box._opts.onClear) box._opts.onClear();
        box.classList.add('hidden');
        if (box._input) box._input.focus();
        return;
      }
      const div = ev.target.closest &&
        ev.target.closest('div[data-i]');
      if (!div || !box.contains(div)) return;
      const h = (box._hits || [])[Number(div.dataset.i)];
      if (!h) return;
      // pointerdown+touchstart+mousedown+click can all fire for one
      // tap; apply exactly once per tap.
      const now = Date.now();
      if (box._lastPickName === h.name && now - (box._lastPickAt || 0) < 800)
        return;
      box._lastPickName = h.name; box._lastPickAt = now;
      ev.preventDefault(); ev.stopPropagation();
      if (box._cancelSuggest) box._cancelSuggest();
      box._pendingRender = null;
      // The finger may lift over a different element once the box
      // hides, so pointerup may never reach the box; never leave
      // _pointerDown stuck or later renders would freeze forever.
      box._pointerDown = false;
      box.classList.add('hidden');
      const inp = box._input;
      if (inp) inp.value = h.name;
      if (box._onPick) box._onPick(h);
      // Close the keyboard so the applied centre/list is visible
      // （顯示唔到入去） instead of staying covered by suggestions.
      if (inp && inp.blur) inp.blur();
    };
    const down = ev => {
      // Freeze re-renders while the finger is down (v2.27), but do
      // NOT pick yet: the user may be starting a scroll drag.
      box._pointerDown = true;
      const t = (ev.touches && ev.touches[0]) || ev;
      box._downX = t.clientX; box._downY = t.clientY;
      box._dragMoved = false;
    };
    const move = ev => {
      if (!box._pointerDown) return;
      const t = (ev.touches && ev.touches[0]) || ev;
      if (Math.abs(t.clientY - (box._downY || 0)) > 10 ||
          Math.abs(t.clientX - (box._downX || 0)) > 10)
        box._dragMoved = true;
    };
    const up = () => {
      box._pointerDown = false;
      const pending = box._pendingRender;
      box._pendingRender = null;
      if (pending && !box.classList.contains('hidden'))
        setTimeout(() => renderSuggestBox(...pending), 30);
    };
    box.addEventListener('pointerdown', down);
    box.addEventListener('touchstart', down, { passive: true });
    box.addEventListener('pointermove', move);
    box.addEventListener('touchmove', move, { passive: true });
    box.addEventListener('click', pickFromEvent);
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);
    box.addEventListener('touchend', up);
    box.addEventListener('touchcancel', up);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('touchend', up);
    window.addEventListener('touchcancel', up);
  }
  if (!hits.length && !opts.note) { box.classList.add('hidden'); return; }
  box.innerHTML =
    (opts.header
      ? '<div class="suggest-head"><span>' + esc(opts.header) + '</span>' +
        (opts.onClear
          ? '<button type="button" class="suggest-clear">清除記錄</button>'
          : '') + '</div>'
      : '') +
    hits.map((h, i) =>
      '<div data-i="' + i + '">' + esc(h.name) +
      (h.mtr && h.lines && h.lines.length
        ? h.lines.map(line =>
            '<span class="suggest-badge"' + badgeStyleFor(3, line) + '>' +
            esc(line) + '</span>').join('')
        : '') +
      '<span class="sub">' + esc(h.sub || h.kind || '') + '</span></div>').join('') +
    (opts.note
      ? '<div class="suggest-note">' + esc(opts.note) + '</div>' : '');
  box.classList.remove('hidden');
}
function attachSuggest(input, box, onPick, opts) {
  opts = opts || {};
  let localTimer = null, remoteTimer = null, seq = 0;
  // Let a save/search flow cancel pending suggestion renders so a
  // late ALS suggestion list cannot overwrite an ambiguous-choices
  // list rendered in the same box (v2.18 saved-places save).
  box._cancelSuggest = () => {
    seq++; clearTimeout(localTimer); clearTimeout(remoteTimer);
  };
  const historyHits = q => opts.history
    ? filterPlaceHistory(state.placeHistory, q).map(h => ({
        ...h, sub: '🕘 最近入過' + (h.sub ? ' · ' + h.sub : '')
      }))
    : [];
  const showHistory = () => {
    const hits = historyHits('');
    if (!hits.length) { box.classList.add('hidden'); return; }
    renderSuggestBox(input, box, hits, onPick, {
      header: '🕘 最近入過（只存喺呢部機）',
      onClear: clearPlaceHistory
    });
  };
  const mergeWithHistory = (q, suggestions) => {
    const hist = historyHits(q);
    if (!hist.length) return suggestions;
    // An exact MTR station match （黃大仙地鐵 -> 黃大仙站） stays on
    // top, ahead of history and ALS buildings.
    const { core } = normalizePlaceQuery(q);
    const stationTop = suggestions.length && suggestions[0].mtr && core &&
      (suggestions[0].name === core || suggestions[0].name === core + '站');
    const out = stationTop ? [suggestions[0], ...hist] : [...hist];
    for (const s of suggestions) {
      if (out.some(x => x.name === s.name &&
          haversine(x.lat, x.lng, s.lat, s.lng) < 600)) continue;
      out.push(s);
    }
    return out.slice(0, 10);
  };
  const renderMerged = (q, suggestions, note) => {
    const hits = mergeWithHistory(q, suggestions);
    renderSuggestBox(input, box, hits, onPick, {
      ...(hits.some(h => (h.sub || '').startsWith('🕘'))
        ? { header: '🕘 最近入過（只存喺呢部機）',
            onClear: clearPlaceHistory }
        : {}),
      ...(note ? { note } : {})
    });
    return hits;
  };
  // Tapping/focusing the input offers previous places straight away
  // （朋友一㩒輸入就有得揀返之前入過嘅資料）.
  input.addEventListener('focus', () => {
    if (box._hideTimer) { clearTimeout(box._hideTimer); box._hideTimer = null; }
    // Select existing text so typing a second place replaces the
    // first instead of appending to it （大埔 + 旺角 → 查唔到）.
    if (opts.selectOnFocus && input.value) {
      try { input.select(); } catch (e) { /* older WebView */ }
    }
    if (!opts.history) return;
    const q = input.value.trim();
    if (!q) showHistory();
    else renderMerged(q, mergeSuggestions(suggestPlaces(q, 6), [], q, 10));
  });
  let composing = false;
  const onType = () => {
    // v2.27: do not rebuild suggestions mid-IME-composition; the
    // rebuild killed the tap target when 米 tapped a suggestion.
    if (composing) return;
    onPick(null);
    const mySeq = ++seq;
    const q = input.value.trim();
    clearTimeout(localTimer); clearTimeout(remoteTimer);
    if (!q) { showHistory(); return; }
    // v2.26: local 站名／地區 suggestions render synchronously on
    // every keystroke (no debounce), and a visible 搵緊 note shows
    // while ALS building/estate results load, so typing never
    // looks like nothing is happening.
    const localHits = renderMerged(q,
      mergeSuggestions(suggestPlaces(q, 6), [], q, 10),
      q.length >= 2 ? '🔍 搵緊「' + q + '」嘅地址…' : null);
    if (q.length >= 2) {
      remoteTimer = setTimeout(async () => {
        const res = await alsLookup(q);
        if (mySeq !== seq || input.value.trim() !== q) return;
        if (res.candidates.length) {
          renderMerged(q,
            mergeSuggestions(suggestPlaces(q, 6), res.candidates, q, 10));
        } else if (!localHits.length) {
          renderMerged(q, [],
            res.error
              ? '而家連唔到地址搜尋，試吓入站名／地區，例：尖沙咀、旺角站。'
              : '搵唔到「' + q + '」，試吓加地區或者街道，例：觀塘宏利廣場。');
        } else {
          // ALS found nothing extra: drop the 搵緊 note, keep local.
          renderMerged(q, mergeSuggestions(suggestPlaces(q, 6), [], q, 10));
        }
      }, 300);
    }
  };
  input.addEventListener('input', onType);
  input.addEventListener('compositionstart', () => { composing = true; });
  // Some Android IMEs commit Chinese text with compositionend
  // without a following input event; refresh suggestions then too.
  input.addEventListener('compositionend', () => {
    composing = false; onType();
  });
  input.addEventListener('blur', () => {
    if (box._hideTimer) clearTimeout(box._hideTimer);
    box._hideTimer = setTimeout(() => box.classList.add('hidden'), 250);
  });
}
/* Free-typed field → place / choices / none, using ALS when needed. */
async function resolveField(input, selected) {
  const q = input.value.trim();
  if (selected && q === selected.name) return { place: selected };
  if (!q) return { none: true, empty: true, query: q };
  const local = suggestPlaces(q, 8);
  if (local.some(h => h.name === q)) return { place: local.find(h => h.name === q) };
  const { core, stationIntent } = normalizePlaceQuery(q);
  const station = core && local.find(h => h.mtr &&
    (h.name === core || h.name === core + '站'));
  if (station && stationIntent) return { place: station };
  // v2.54: a unique strong landmark keyword match needs no ALS wait.
  const lmStrong = local.filter(h => h.landmark && h.lmScore === 0);
  if (lmStrong.length === 1) return { place: lmStrong[0] };
  const als = await alsLookup(q);
  const decision = pickResolvedPlace(q, local, als.candidates);
  decision.query = q;
  decision.alsError = !!als.error;
  return decision;
}
function notFoundText(decision, label) {
  if (decision.empty) return '請入' + label + '地點，例：宏利廣場、田灣邨、旺角站。';
  if (decision.alsError)
    return '而家連唔到地址搜尋（可能冇網絡），搵唔到「' + decision.query +
      '」。請揀建議入面嘅站名／地區，或者等有網絡再試。';
  return '搵唔到「' + decision.query + '」。試吓加地區或者街道，' +
    '例：觀塘宏利廣場、田灣街，或者揀建議入面嘅站名。';
}

/* --- location --- */
function requestLocation() {
  return new Promise(resolve => {
    let settled = false;
    const timer = setTimeout(() => done({ error: 'TIMEOUT' }), 18000);
    const done = res => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      // Remember the fix for this session only (route detail uses it
      // to highlight the user's own boarding stop). Never persisted.
      if (res && res.lat != null) {
        state.lastGps = { lat: res.lat, lng: res.lng,
                          accuracy: res.accuracy, at: Date.now() };
        // v3.00: home destination ETAs follow the fresh position.
        if (typeof renderHomeCommon === 'function') renderHomeCommon();
        // v3.29: nearby weather follows the fresh position too.
        if (typeof renderWeather === 'function') renderWeather();
      }
      resolve(res);
    };
    if (bridge) {
      bridgeCall(id => bridge.requestLocation(id)).then(done);
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        p => done({ lat: p.coords.latitude, lng: p.coords.longitude,
                    accuracy: p.coords.accuracy }),
        () => done({ error: 'PERMISSION_DENIED' }),
        { timeout: 15000, maximumAge: 0 });
    } else done({ error: 'NO_LOCATION_SERVICE' });
  });
}
const LOC_ERRORS = {
  PERMISSION_DENIED: '未俾位置權限。可以去手機設定俾返，或者手動入地點。',
  LOCATION_OFF: '手機定位未開。開返定位，或者手動入地點。',
  TIMEOUT: '偵測唔到位置（可能室內訊號弱）。試吓行近窗口，或者手動入地點。',
  NO_LOCATION_SERVICE: '呢部機偵測唔到位置，請手動入地點。',
  SUPERSEDED: '偵測唔到位置，請再㩒多次「偵測位置」。'
};

/* --- v2.0: 設定／常用地點／提醒橋 --- */
const saveSettings = () => {
  store.set('sortMode', state.sortMode);
  store.set('fareType', state.fareType);
  store.set('leadMin', String(state.leadMin));
  store.set('savedPlaces', JSON.stringify(state.savedPlaces));
  store.set('recentJourneys', JSON.stringify(state.recents));
  store.set('favJourneys', JSON.stringify(state.favJourneys));
};
function notifState() {
  try {
    if (bridge && bridge.notifState) return JSON.parse(bridge.notifState());
    return { granted: ('Notification' in window) &&
      Notification.permission === 'granted', exactAlarm: false };
  } catch (e) { return { granted: false, exactAlarm: false }; }
}
async function ensureNotifPermission() {
  if (bridge && bridge.requestNotifPermission) {
    const res = await bridgeCall(id => bridge.requestNotifPermission(id));
    return !!(res && res.granted);
  }
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  try { return (await Notification.requestPermission()) === 'granted'; }
  catch (e) { return false; }
}
/* Web reminders: page must stay open. Stored in localStorage, armed with
   setTimeout; fire = Notification (if granted) + vibrate + in-page banner. */
const webReminderTimers = new Map();
function webReminders() { return storeJson('webReminders', []); }
function saveWebReminders(list) {
  store.set('webReminders', JSON.stringify(list));
}
function fireWebReminder(r) {
  webReminderTimers.delete(r.id);
  saveWebReminders(webReminders().filter(x => x.id !== r.id));
  if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 500]);
  const box = $('#web-alert');
  if (box) {
    box.textContent = r.title + (r.body ? ' — ' + r.body : '');
    box.classList.remove('hidden');
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => box.classList.add('hidden'), 60000);
  }
  if (('Notification' in window) && Notification.permission === 'granted') {
    try { new Notification(r.title, { body: r.body || '',
      icon: 'icon-192.png' }); } catch (e) {}
  }
  renderReminderList();
}
function armWebReminder(r) {
  const delay = r.at - Date.now();
  if (delay <= 0) return;
  if (webReminderTimers.has(r.id)) clearTimeout(webReminderTimers.get(r.id));
  webReminderTimers.set(r.id,
    setTimeout(() => fireWebReminder(r), Math.min(delay, 2147483647)));
}
function armAllWebReminders() {
  const list = webReminders().filter(r => r.at > Date.now());
  saveWebReminders(list);
  list.forEach(armWebReminder);
}
/* Schedule a reminder; returns {mode:'exact'|'inexact'|'web'|'past'|'denied'} */
async function scheduleReminder(id, atMs, title, body) {
  if (atMs <= Date.now()) return { mode: 'past' };
  if (bridge && bridge.scheduleReminder) {
    const granted = await ensureNotifPermission();
    if (!granted) return { mode: 'denied' };
    return { mode: bridge.scheduleReminder(id, atMs, title, body) };
  }
  await ensureNotifPermission(); // best-effort; banner fires regardless
  const r = { id, at: atMs, title, body };
  saveWebReminders(webReminders().filter(x => x.id !== id).concat([r]));
  armWebReminder(r);
  renderReminderList();
  return { mode: 'web' };
}
function reminderResultText(res, atMs, what) {
  if (res.mode === 'denied')
    return '未俾通知權限，提醒唔會響。可以去「設定」開啟通知權限再試。';
  if (res.mode === 'past') return '時間太接近，嚟唔切提醒喇。';
  return '好，會喺 ' + clockText(atMs) + ' 提醒你' + what +
    (res.mode === 'web'
      ? '。（網站版要保持呢個頁面開住先會響，閂咗頁面就唔會提醒）'
      : res.mode === 'inexact'
        ? '。（未開啟準時提醒，通知可能遲幾分鐘；去「設定」可以開啟）' : '。');
}
function renderReminderList() {
  const box = $('#reminder-list');
  if (!box) return;
  let list = [];
  try {
    list = bridge && bridge.listReminders
      ? JSON.parse(bridge.listReminders()) : webReminders();
  } catch (e) { list = []; }
  list = list.filter(r => r.at > Date.now())
    .sort((a, b) => a.at - b.at);
  box.innerHTML = list.length
    ? '<label class="field-label">已設定嘅提醒</label>' + list.map(r =>
        '<div class="reminder-item"><span>🔔 ' +
        esc(new Date(r.at).toLocaleString('zh-HK',
          { month: 'numeric', day: 'numeric', hour: '2-digit',
            minute: '2-digit', hour12: false })) +
        ' · ' + esc(r.title) + '</span>' +
        '<button class="btn small" data-cancel-reminder="' +
        esc(r.id) + '">取消</button></div>').join('')
    : '<p class="hint">未有已設定嘅提醒。喺行程結果或者收藏㩒「出門提醒」就可以加。</p>';
  box.querySelectorAll('[data-cancel-reminder]').forEach(b =>
    b.addEventListener('click', () => {
      if (bridge && bridge.cancelReminder)
        bridge.cancelReminder(b.dataset.cancelReminder);
      else {
        const id = b.dataset.cancelReminder;
        if (webReminderTimers.has(id)) {
          clearTimeout(webReminderTimers.get(id));
          webReminderTimers.delete(id);
        }
        saveWebReminders(webReminders().filter(x => x.id !== id));
      }
      renderReminderList();
    }));
}
function renderNotifStatus() {
  const el = $('#notif-status');
  if (!el) return;
  const st = notifState();
  el.textContent = bridge
    ? '通知權限：' + (st.granted ? '已開啟' : '未開啟') +
      '；準時提醒：' + (st.exactAlarm ? '已開啟' : '未開啟（提醒可能遲幾分鐘）')
    : '網站版提醒：保持頁面開住先會響。通知權限：' +
      (st.granted ? '已開啟' : '未開啟（未開都照有頁面提示同震機）') +
      '。iPhone 要先「加入主畫面」先有機會收到通知。';
}
/* Saved places （屋企／公司） + recents + favourite journeys chips */
function placeChipHtml(kind, label, place) {
  return '<button class="chip place" data-saved-place="' + kind + '">' +
    label + (place ? '：' + esc(place.name) : '（未設定）') + '</button>';
}
function renderSavedBox() {
  const box = $('#j-saved');
  if (!box) return;
  const sp = state.savedPlaces;
  let h = '<div class="saved-row"><span class="saved-label">常用：</span>' +
    placeChipHtml('home', '🏠 屋企', sp.home) +
    placeChipHtml('work', '💼 公司', sp.work) + '</div>';
  if (state.favJourneys.length) {
    h += '<div class="saved-row"><span class="saved-label">⭐ 常用行程：</span>' +
      state.favJourneys.map((j, i) =>
        '<button class="chip journey" data-fav-journey="' + i + '">' +
        esc(j.from.name) + ' → ' + esc(j.to.name) + '</button>').join('') +
      '</div>';
  }
  if (state.recents.length) {
    h += '<div class="saved-row"><span class="saved-label">最近搜尋：</span>' +
      state.recents.slice(0, 4).map((j, i) =>
        '<button class="chip" data-recent-journey="' + i + '">' +
        esc(j.from.name) + ' → ' + esc(j.to.name) + '</button>').join('') +
      '</div>';
  }
  box.innerHTML = h;
  box.querySelectorAll('[data-saved-place]').forEach(b =>
    b.addEventListener('click', () => {
      const kind = b.dataset.savedPlace;
      const place = state.savedPlaces[kind];
      if (!place) {
        $('#j-status').textContent = '未設定' +
          (kind === 'home' ? '屋企' : '公司') +
          '：喺收藏頁「我嘅目的地」加返就得，一㩒就查到點去。';
        return;
      }
      // 屋企填起點，公司填目的地；如果嗰格已有嘢就填另一格
      if (kind === 'home' || !$('#j-to').value) {
        state.jFrom = place; $('#j-from').value = place.name;
      } else {
        state.jTo = place; $('#j-to').value = place.name;
      }
      $('#j-status').textContent = '已填入「' + place.name + '」。';
    }));
  const runJourney = j => {
    state.jFrom = j.from; state.jTo = j.to;
    $('#j-from').value = j.from.name;
    $('#j-to').value = j.to.name;
    renderJourney({ scroll: true });
  };
  box.querySelectorAll('[data-fav-journey]').forEach(b =>
    b.addEventListener('click', () =>
      runJourney(state.favJourneys[Number(b.dataset.favJourney)])));
  box.querySelectorAll('[data-recent-journey]').forEach(b =>
    b.addEventListener('click', () =>
      runJourney(state.recents[Number(b.dataset.recentJourney)])));
}
/* v2.98: 設定「常用地點」卡移除（米：有收藏目的地就唔使重複）。
   屋企／公司統一喺收藏「我嘅目的地」管理；savedPlaces 底層資料
   同目的地同步保留，附近返屋企／返工、通勤小結、首頁快掣照用。 */
let destEditingId = null;
let destFormIcon = '📍';
let destSelectedPlace = null;
async function goToDestination(dest) {
  if (!dest || !dest.place) return;
  state.favDests = bumpDestUsage(state.favDests, dest.id);
  saveFavDests();
  if (typeof renderHomeCommon === 'function') renderHomeCommon();
  renderFavDestinations();
  if (state.detailRoute != null) closeDetail();
  switchTab('journey');
  state.jTimeMode = 'now';
  $$('#j-time-seg button').forEach(b =>
    b.classList.toggle('on', b.dataset.t === 'now'));
  $('#j-time-picker').classList.add('hidden');
  $('#j-time-hint').classList.add('hidden');
  renderFestivalStrip(Date.now());
  const place = dest.place;
  state.jTo = { name: place.name, nameEn: place.nameEn || '',
                lat: place.lat, lng: place.lng };
  registerPlaceNames(place);
  $('#j-to').value = place.name;
  $('#j-to-suggest').classList.add('hidden');
  $('#j-status').textContent =
    '偵測緊你嘅位置，去「' + dest.label + '」…';
  const res = await requestLocation();
  if (res && res.lat != null) {
    state.jFrom = { name: '我嘅位置', lat: res.lat, lng: res.lng };
    $('#j-from').value = '我嘅位置';
    $('#j-from-suggest').classList.add('hidden');
    renderJourney({ scroll: true });
    return;
  }
  const fallback = (state.centre && state.centre.kind !== 'gps'
      ? { name: state.centre.label || '之前揀嘅位置',
          lat: state.centre.lat, lng: state.centre.lng }
      : state.lastGps
        ? { name: '我嘅位置', lat: state.lastGps.lat,
            lng: state.lastGps.lng }
        : null);
  if (fallback) {
    state.jFrom = fallback;
    $('#j-from').value = fallback.name;
    $('#j-from-suggest').classList.add('hidden');
    await renderJourney({ scroll: true });
    $('#j-status').textContent =
      '偵測唔到位置，用返你之前揀嘅位置做起點去「' +
      dest.label + '」。想用而家位置，可以再㩒多次目的地。';
    return;
  }
  state.jFrom = null;
  $('#j-from').value = '';
  $('#j-status').textContent =
    (LOC_ERRORS[res && res.error] || LOC_ERRORS.TIMEOUT) +
    '目的地已填好「' + dest.label +
    '」，入埋起點再㩒「搜尋搭法」就得。';
  scrollJourneyStatus();
  $('#j-from').focus();
}

/* ---------- v3.16 favourite groups UI ---------- */
let favGroupDeleteArm = null;
function saveFavGroups() {
  state.favGroups = normalizeFavGroups(state.favGroups);
  store.set('favGroups', JSON.stringify(state.favGroups));
}
function favGroupFilterValid() {
  const f = state.favGroupFilter;
  return f === 'all' || f === '' ||
    allFavGroups(state.favGroups).some(g => g.id === f);
}
function groupOptionsHtml(current) {
  const opts = [...allFavGroups(state.favGroups),
                { id: '', name: '未分組' }];
  return opts.map(g => '<option value="' + esc(g.id) + '"' +
    (g.id === (current || '') ? ' selected' : '') + '>' +
    esc(g.name) + '</option>').join('');
}
/* Per-item controls: group picker + phone-friendly up/down.
   kind: 'route' (id = fav key) or 'dest' (id = destination id). */
function groupControlsHtml(kind, id, current) {
  return '<div class="fav-group-row">' +
    '<label class="fav-group-label">分組：' +
    '<select class="fav-group-select" data-group-kind="' + kind +
    '" data-group-item="' + esc(id) + '" aria-label="分組">' +
    groupOptionsHtml(current) + '</select></label>' +
    '<button type="button" class="btn small fav-move" ' +
    'data-move-kind="' + kind + '" data-move-item="' + esc(id) +
    '" data-move-dir="-1" aria-label="上移">↑</button>' +
    '<button type="button" class="btn small fav-move" ' +
    'data-move-kind="' + kind + '" data-move-item="' + esc(id) +
    '" data-move-dir="1" aria-label="下移">↓</button></div>';
}
function bindGroupControls(root) {
  root.querySelectorAll('.fav-group-select[data-group-item]').forEach(sel =>
    sel.addEventListener('change', e => {
      e.stopPropagation();
      if (sel.dataset.groupKind === 'route') {
        state.favs = assignItemGroup(state.favs,
          sel.dataset.groupItem, f => f.key, sel.value,
          state.favGroups);
        saveFavs();
      } else {
        state.favDests = assignItemGroup(state.favDests,
          sel.dataset.groupItem, d => d.id, sel.value,
          state.favGroups);
        saveFavDests();
      }
      renderFavGroups(); renderFavDestinations(); renderFavs();
    }));
  root.querySelectorAll('.fav-group-select[data-group-item]').forEach(sel =>
    sel.addEventListener('click', e => e.stopPropagation()));
  root.querySelectorAll('[data-move-item]').forEach(btn =>
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const dir = Number(btn.dataset.moveDir);
      if (btn.dataset.moveKind === 'route') {
        state.favs = moveItemWithinGroup(state.favs,
          btn.dataset.moveItem, f => f.key, dir, state.favGroups);
        saveFavs(); renderFavs();
      } else {
        state.favDests = moveItemWithinGroup(state.favDests,
          btn.dataset.moveItem, d => d.id, dir, state.favGroups);
        saveFavDests(); renderFavDestinations();
      }
    }));
}
/* v3.21: every favourites section collapsible; toggle stays in
   the same spot at the heading's right, summary count shows
   while collapsed, state remembered on device. */
function favCollapsed(id) {
  return favIsCollapsed(storeJson('favCollapsed', {}), id);
}
function favHeadHtml(id, title, summary, level) {
  const c = favCollapsed(id);
  const tag = level === 3 ? 'h3' : 'h2';
  const cls = level === 3 ? 'fav-group-head' : 'set-h';
  return '<div class="fav-sec-head"><' + tag + ' class="' + cls +
    '">' + title +
    (summary ? ' <span class="fav-sec-sum' + (c ? '' : ' hidden') +
      '" data-fav-sum="' + esc(id) + '">' + summary + '</span>' : '') +
    '</' + tag + '>' +
    '<button type="button" class="btn small fav-collapse-btn" ' +
    'data-fav-collapse="' + esc(id) + '" aria-expanded="' +
    (c ? 'false' : 'true') + '">' +
    (c ? '展開 ▸' : '收起 ▴') + '</button></div>';
}
function favBodyOpen(id) {
  return '<div class="fav-sec-body' +
    (favCollapsed(id) ? ' hidden' : '') +
    '" data-fav-body="' + esc(id) + '">';
}
function favBodyHtml(id, body) {
  return '<div class="fav-sec-body' +
    (favCollapsed(id) ? ' hidden' : '') +
    '" data-fav-body="' + esc(id) + '">' + body + '</div>';
}
function bindFavCollapse(box) {
  if (!box) return;
  box.querySelectorAll('[data-fav-collapse]').forEach(b =>
    b.addEventListener('click', e => {
      e.stopPropagation();
      const id = b.dataset.favCollapse;
      const map = toggleFavCollapse(
        storeJson('favCollapsed', {}), id);
      store.set('favCollapsed', JSON.stringify(map));
      const c = !!map[id];
      const body = box.querySelector(
        '[data-fav-body="' + id + '"]');
      if (body) body.classList.toggle('hidden', c);
      const sum = box.querySelector('[data-fav-sum="' + id + '"]');
      if (sum) sum.classList.toggle('hidden', !c);
      b.textContent = translateUiText(
        c ? '展開 ▸' : '收起 ▴', curLang());
      b.setAttribute('aria-expanded', c ? 'false' : 'true');
    }));
}
function renderFavGroups() {
  const box = $('#fav-groups');
  if (!box) return;
  if (!favGroupFilterValid()) state.favGroupFilter = 'all';
  const sections = favGroupSections(state.favGroups,
    state.favs, state.favDests);
  const countOf = id => {
    const sec = sections.find(x => x.id === id);
    return sec ? sec.routes.length + sec.dests.length : 0;
  };
  const chip = (id, name) =>
    '<button type="button" class="chip fav-group-chip' +
    (state.favGroupFilter === id ? ' on' : '') +
    '" data-fav-group-filter="' + esc(id) + '">' + esc(name) +
    (id !== 'all' ? '（' + countOf(id) + '）' : '') + '</button>';
  let h = '<div class="card">' +
    favHeadHtml('groups', '🗂 收藏分組',
      '（' + sections.length + '組收藏 · ' +
      (state.favs.length + state.favDests.length) + '項收藏）') +
    favBodyOpen('groups') +
    '<p class="hint">將收藏路線同目的地分組：返工、放假、' +
    '屋企人，或者自己加組。㩒上面嘅組可以篩選；每項下面可以' +
    '揀組同用 ↑↓ 調次序。分組只存喺呢部裝置，唔會上載。</p>' +
    '<div class="fav-group-chips">' + chip('all', '全部') +
    sections.map(sec => chip(sec.id, sec.name)).join('') +
    '</div>';
  state.favGroups.forEach(g => {
    h += '<div class="fav-group-manage">' +
      '<input type="text" maxlength="12" value="' + esc(g.name) +
      '" data-group-rename-input="' + esc(g.id) +
      '" aria-label="改名">' +
      '<button type="button" class="btn small" ' +
      'data-group-rename="' + esc(g.id) + '">改名</button>' +
      (favGroupDeleteArm === g.id
        ? '<span class="hint">真係刪除「' + esc(g.name) +
          '」？入面嘅收藏會變返未分組，唔會唔見。</span>' +
          '<button type="button" class="btn small" ' +
          'data-group-delete-confirm="' + esc(g.id) +
          '">確認刪除組</button>' +
          '<button type="button" class="btn small" ' +
          'data-group-delete-cancel="1">取消</button>'
        : '<button type="button" class="btn small" ' +
          'data-group-delete="' + esc(g.id) + '">刪除呢組</button>') +
      '</div>';
  });
  h += '<div class="fav-group-manage">' +
    '<input type="text" id="fav-group-new" maxlength="12" ' +
    'placeholder="新組名（例：去醫院、星期六）" autocomplete="off">' +
    '<button type="button" class="btn small primary" ' +
    'id="btn-fav-group-add">➕ 加自訂組</button></div>' +
    '<p class="hint" id="fav-group-status"></p></div></div>';
  box.innerHTML = h;
  bindFavCollapse(box);
  const status = box.querySelector('#fav-group-status');
  const errText = e => e === 'dup' ? '已經有同名嘅組。'
    : e === 'full' ? '自訂組最多 12 個，刪走一個先再加啦。'
    : '請入組名。';
  box.querySelectorAll('[data-fav-group-filter]').forEach(b =>
    b.addEventListener('click', () => {
      state.favGroupFilter = b.dataset.favGroupFilter;
      store.set('favGroupFilter', state.favGroupFilter);
      favGroupDeleteArm = null;
      renderFavGroups(); renderFavDestinations(); renderFavs();
    }));
  const addBtn = box.querySelector('#btn-fav-group-add');
  if (addBtn) addBtn.addEventListener('click', () => {
    const input = box.querySelector('#fav-group-new');
    const res = createFavGroup(state.favGroups, input.value);
    if (res.error) { status.textContent = errText(res.error); return; }
    state.favGroups = res.list;
    saveFavGroups();
    renderFavGroups(); renderFavDestinations(); renderFavs();
    toastMsg('已加組「' + res.group.name + '」。');
  });
  box.querySelectorAll('[data-group-rename]').forEach(b =>
    b.addEventListener('click', () => {
      const input = box.querySelector(
        '[data-group-rename-input="' + b.dataset.groupRename + '"]');
      const res = renameFavGroup(state.favGroups,
        b.dataset.groupRename, input && input.value);
      if (res.error) { status.textContent = errText(res.error); return; }
      state.favGroups = res.list;
      saveFavGroups();
      renderFavGroups(); renderFavDestinations(); renderFavs();
      toastMsg('已改組名做「' + input.value.trim() + '」。');
    }));
  box.querySelectorAll('[data-group-delete]').forEach(b =>
    b.addEventListener('click', () => {
      favGroupDeleteArm = b.dataset.groupDelete;
      renderFavGroups();
    }));
  box.querySelectorAll('[data-group-delete-cancel]').forEach(b =>
    b.addEventListener('click', () => {
      favGroupDeleteArm = null;
      renderFavGroups();
    }));
  box.querySelectorAll('[data-group-delete-confirm]').forEach(b =>
    b.addEventListener('click', () => {
      const id = b.dataset.groupDeleteConfirm;
      const res = deleteFavGroup(state.favGroups, id);
      if (res.error) return;
      state.favGroups = res.list;
      state.favs = unassignGroup(state.favs, id);
      state.favDests = unassignGroup(state.favDests, id);
      if (state.favGroupFilter === id) {
        state.favGroupFilter = 'all';
        store.set('favGroupFilter', 'all');
      }
      favGroupDeleteArm = null;
      saveFavGroups(); saveFavs(); saveFavDests();
      renderFavGroups(); renderFavDestinations(); renderFavs();
      toastMsg('已刪除組，入面嘅收藏變返未分組。');
    }));
}
/* Sections to show under the current filter (all = every
   non-empty group; a specific group shows even when empty). */
function visibleFavSections() {
  const sections = favGroupSections(state.favGroups,
    state.favs, state.favDests);
  if (state.favGroupFilter === 'all')
    return sections.filter(sec =>
      sec.routes.length || sec.dests.length);
  return sections.filter(sec => sec.id === state.favGroupFilter);
}
function favSectionHeadHtml(sec, kind) {
  const n = kind === 'route' ? sec.routes.length : sec.dests.length;
  return favHeadHtml('grp-' + kind + '-' + sec.id,
    '🗂 ' + esc(sec.name),
    '（' + n + (kind === 'route' ? '條路線' : '個目的地') + '）', 3);
}
function favGroupBodyHtml(sec, kind, body) {
  return favBodyHtml('grp-' + kind + '-' + sec.id, body);
}

function renderFavDestinations() {
  const box = $('#fav-destinations');
  if (!box) return;
  const dests = sortDestinations(state.favDests);
  const editing = dests.find(d => d.id === destEditingId) || null;
  let h = '<div class="card">' +
    favHeadHtml('destinations', '📍 我嘅目的地',
      '（' + dests.length + '個目的地）') +
    favBodyOpen('destinations') +
    '<p class="hint">㩒一下就自動偵測你而家位置，即刻查點去。' +
    '目的地只存喺你部裝置，定位唔會儲存。</p>';
  if (dests.length) {
    const destRow = d =>
      '<div class="dest-row">' +
      '<button type="button" class="btn primary dest-go" ' +
      'data-dest-go="' + esc(d.id) + '">' +
      '<span class="dest-icon">' + d.icon + '</span>' +
      '<span class="dest-text"><b>' + esc(d.label) + '</b>' +
      '<span class="dest-sub">' + esc(d.place.name) +
      (d.place.sub ? ' · ' + esc(d.place.sub) : '') +
      '</span></span></button>' +
      '<button type="button" class="btn small dest-edit" data-dest-edit="' +
      esc(d.id) + '">改</button>' +
      '<button type="button" class="btn small dest-del" data-dest-del="' +
      esc(d.id) + '">刪除</button></div>' +
      groupControlsHtml('dest', d.id, d.group);
    const secs = visibleFavSections();
    if (secs.length) {
      h += secs.map(sec => favSectionHeadHtml(sec, 'dest') +
        favGroupBodyHtml(sec, 'dest',
          sec.dests.length ? sec.dests.map(destRow).join('')
          : '<p class="hint">呢組未有收藏。喺每項下面嘅' +
            '「分組」揀返呢組就得。</p>')).join('');
    } else {
      h += dests.map(destRow).join('');
    }
  } else {
    h += '<p class="hint">未有收藏目的地。加屋企、公司、' +
      '阿媽屋企等等，之後一㩒就查到點去。</p>';
  }
  h += '<div class="dest-form">' +
    '<label class="field-label">' +
    (editing ? '編輯目的地' : '➕ 加目的地') + '</label>' +
    '<input id="dest-label" type="text" maxlength="20" ' +
    'placeholder="目的地名（例：屋企、阿媽屋企）" autocomplete="off" ' +
    'value="' + (editing ? esc(editing.label) : '') + '">' +
    '<div class="dest-icons" role="group" aria-label="揀圖示">' +
    DEST_ICONS.map(ic =>
      '<button type="button" class="dest-icon-btn' +
      (ic === destFormIcon ? ' on' : '') +
      '" data-dest-icon="' + ic + '">' + ic + '</button>').join('') +
    '</div>' +
    '<label class="field-label">分組：' +
    '<select id="dest-group" class="fav-group-select">' +
    groupOptionsHtml(editing ? editing.group
      : state.favGroupFilter !== 'all'
        ? state.favGroupFilter : '') +
    '</select></label>' +
    '<div class="suggest-wrap">' +
    '<input id="dest-place" type="text" ' +
    'placeholder="入目的地地點／大廈／屋邨／站名" autocomplete="off" ' +
    'value="' + (editing ? esc(editing.place.name) : '') + '">' +
    '<div id="dest-place-suggest" class="suggest hidden"></div></div>' +
    '<div class="btn-row">' +
    '<button type="button" class="btn primary" id="btn-dest-save">' +
    '儲存目的地</button>' +
    (editing
      ? '<button type="button" class="btn" id="btn-dest-cancel">' +
        '取消</button>' : '') +
    '</div><p class="hint" id="dest-status"></p></div></div></div>';
  box.innerHTML = h;
  bindFavCollapse(box);
  const status = box.querySelector('#dest-status');
  box.querySelectorAll('[data-dest-go]').forEach(b =>
    b.addEventListener('click', () => {
      const d = dests.find(x => x.id === b.dataset.destGo);
      if (d) goToDestination(d);
    }));
  box.querySelectorAll('[data-dest-edit]').forEach(b =>
    b.addEventListener('click', () => {
      const d = dests.find(x => x.id === b.dataset.destEdit);
      if (!d) return;
      destEditingId = d.id;
      destFormIcon = d.icon;
      destSelectedPlace = d.place;
      renderFavDestinations();
      const inp = $('#dest-label');
      if (inp) inp.focus();
    }));
  box.querySelectorAll('[data-dest-del]').forEach(b =>
    b.addEventListener('click', () => {
      const d = dests.find(x => x.id === b.dataset.destDel);
      state.favDests = removeDestination(state.favDests,
        b.dataset.destDel);
      if (d && d.kind) {
        delete state.savedPlaces[d.kind];
        store.set('savedPlaces', JSON.stringify(state.savedPlaces));
        renderSavedBox();
      }
      if (destEditingId === b.dataset.destDel) destEditingId = null;
      saveFavDests();
      renderFavGroups();
      renderFavDestinations();
      if (typeof renderHomeCommon === 'function') renderHomeCommon();
      toastMsg('已刪除目的地。');
    }));
  box.querySelectorAll('[data-dest-icon]').forEach(b =>
    b.addEventListener('click', () => {
      destFormIcon = b.dataset.destIcon;
      box.querySelectorAll('[data-dest-icon]').forEach(x =>
        x.classList.toggle('on', x === b));
    }));
  const placeInput = box.querySelector('#dest-place');
  const sug = box.querySelector('#dest-place-suggest');
  if (placeInput && sug)
    attachSuggest(placeInput, sug, hit => {
      destSelectedPlace = hit;
    }, { history: true, selectOnFocus: true });
  const cancel = box.querySelector('#btn-dest-cancel');
  if (cancel) cancel.addEventListener('click', () => {
    destEditingId = null;
    destSelectedPlace = null;
    destFormIcon = '📍';
    renderFavDestinations();
  });
  const saveBtn = box.querySelector('#btn-dest-save');
  if (saveBtn) saveBtn.addEventListener('click', async () => {
    const label = box.querySelector('#dest-label').value.trim();
    if (sug && sug._cancelSuggest) sug._cancelSuggest();
    if (sug) sug.classList.add('hidden');
    if (!label || !placeInput.value.trim()) {
      status.textContent =
        '請先入目的地名，同埋喺建議入面揀一個地點。';
      return;
    }
    status.textContent = '搵緊「' + placeInput.value.trim() + '」…';
    const res = await resolveField(placeInput, destSelectedPlace);
    if (res.choices) {
      status.textContent = '「' + res.query +
        '」有幾個相似地點，請㩒一個：';
      renderSuggestBox(placeInput, sug, res.choices, hit => {
        destSelectedPlace = hit;
        saveBtn.click();
      });
      return;
    }
    if (!res.place) {
      status.textContent = notFoundText(res, '目的地');
      return;
    }
    const place = {
      name: res.place.name, nameEn: res.place.nameEn || '',
      sub: res.place.sub || res.place.kind || '',
      subEn: res.place.subEn || '',
      lat: res.place.lat, lng: res.place.lng
    };
    const groupSel = box.querySelector('#dest-group');
    const destGroup = groupSel ? groupSel.value : '';
    if (editing) {
      state.favDests = updateDestination(state.favDests, editing.id,
        { label, icon: destFormIcon, place, group: destGroup });
      const updated = state.favDests.find(d => d.id === editing.id);
      syncDestToSavedPlace(updated);
    } else {
      const added = addDestination(state.favDests, {
        id: 'd' + Date.now().toString(36),
        label, icon: destFormIcon, place, group: destGroup
      });
      if (added.error === 'full') {
        status.textContent =
          '最多收藏 12 個目的地，刪走一個先再加啦。';
        return;
      }
      if (added.error) {
        status.textContent =
          '請先入目的地名，同埋喺建議入面揀一個地點。';
        return;
      }
      state.favDests = added.list;
    }
    saveFavDests();
    savePlaceHistory(place);
    destEditingId = null;
    destSelectedPlace = null;
    destFormIcon = '📍';
    renderFavDestinations();
    renderSavedBox();
    if (typeof renderHomeCommon === 'function') renderHomeCommon();
    toastMsg('已儲存目的地，首頁同收藏頁一㩒就查到點去。');
  });
  bindGroupControls(box);
}
function renderFavJourneys() {
  const box = $('#fav-journeys');
  if (!box) return;
  if (!state.favJourneys.length) { box.innerHTML = ''; return; }
  box.innerHTML = '<div class="card">' +
    favHeadHtml('journeys', '⭐ 常用行程',
      '（' + state.favJourneys.length + '個行程）') +
    favBodyHtml('journeys',
    state.favJourneys.map((j, i) =>
      '<div class="reminder-item"><span>' + esc(j.from.name) + ' → ' +
      esc(j.to.name) + '</span><span>' +
      '<button class="btn small" data-run-fav-journey="' + i + '">查搭法</button> ' +
      '<button class="btn small" data-del-fav-journey="' + i + '">刪除</button>' +
      '</span></div>').join('')) + '</div>';
  bindFavCollapse(box);
  box.querySelectorAll('[data-run-fav-journey]').forEach(b =>
    b.addEventListener('click', () => {
      const j = state.favJourneys[Number(b.dataset.runFavJourney)];
      switchTab('journey');
      state.jFrom = j.from; state.jTo = j.to;
      $('#j-from').value = j.from.name;
      $('#j-to').value = j.to.name;
      renderJourney({ scroll: true });
    }));
  box.querySelectorAll('[data-del-fav-journey]').forEach(b =>
    b.addEventListener('click', () => {
      state.favJourneys.splice(Number(b.dataset.delFavJourney), 1);
      saveSettings();
      renderFavJourneys();
      renderSavedBox();
    }));
}

/* --- 附近 --- */
/* Centre-switch generation: every user centre action (GPS tap, manual
   search, suggestion pick, district chip) bumps centreReq, so a slow
   async result (GPS fix / ALS lookup) from an earlier action can never
   overwrite the centre the user chose afterwards. */
let centreReq = 0;
let nearbyRenderGen = 0;
function updateReturnLocationBtn() {
  const b = $('#btn-return-location');
  if (!b) return;
  // Manual place/district centre -> one-tap way back to current
  // location. GPS centre (or none) -> hidden; 偵測掣 acts as refresh.
  const manual = state.centre && state.centre.kind !== 'gps';
  b.classList.toggle('hidden', !manual);
  // v2.8: the searched place is the DESTINATION (Google-Maps style):
  // 米 in 長沙灣 searched 黃大仙 and wanted 由邊度上車去到目的地，
  // not just routes boarding at 黃大仙. One tap plans the journey
  // from the user's current location to the searched place.
  const go = $('#btn-go-to-centre');
  if (go) {
    // v2.28: destination picked but no GPS fix yet -> CTA detects
    // (from this tap) then shows the journey. Browsing another
    // district centre -> CTA turns it into a destination journey.
    const pendingDest = state.nearbyDest && !state.lastGps;
    go.classList.toggle('hidden', !pendingDest && !manual);
    if (pendingDest)
      go.textContent = '🧭 偵測位置去「' + state.nearbyDest.name + '」';
    else if (manual)
      go.textContent = '🧭 去「' + (state.centre.label || '呢度') + '」';
  }
  // v2.12: compact centre pill + hide the action row when empty
  const pill = $('#centre-pill');
  if (pill) {
    pill.classList.toggle('hidden', !state.centre);
    if (state.centre)
      pill.textContent = '📍 以「' + (state.centre.label || '呢度') + '」做中心';
  }
  const actions = document.querySelector('.centre-actions');
  if (actions)
    actions.classList.toggle('hidden',
      b.classList.contains('hidden') &&
      (!go || go.classList.contains('hidden')));
}
/* v2.8: plan 我而家位置 -> searched place in 去邊度. Origin is the
   in-session GPS fix when we have one; otherwise detect fresh on
   this tap (tap-only location rule). Destination keeps the searched
   place's resolved coords. GPS denied -> destination retained,
   origin left for manual entry with a clear message. */
async function planJourneyToPlace(place) {
  if (!place || place.lat == null) return;
  if (state.detailRoute != null) closeDetail();
  switchTab('journey');
  state.jTimeMode = 'now';
  $$('#j-time-seg button').forEach(b =>
    b.classList.toggle('on', b.dataset.t === 'now'));
  $('#j-time-picker').classList.add('hidden');
  $('#j-time-hint').classList.add('hidden');
  renderFestivalStrip(Date.now());
  state.jTo = { name: place.name, lat: place.lat, lng: place.lng };
  $('#j-to').value = place.name;
  $('#j-to-suggest').classList.add('hidden');
  let fix = state.lastGps;
  if (!fix) {
    $('#j-status').textContent = '偵測緊你嘅位置…';
    const res = await requestLocation();
    if (res && res.lat != null) fix = res;
    else {
      state.jFrom = null;
      $('#j-from').value = '';
      $('#j-status').textContent =
        (LOC_ERRORS[res && res.error] || LOC_ERRORS.TIMEOUT) +
        '目的地已填好「' + place.name + '」，入埋起點再㩒「搜尋搭法」就得。';
      scrollJourneyStatus();
      $('#j-from').focus();
      return;
    }
  }
  state.jFrom = { name: '我嘅位置', lat: fix.lat, lng: fix.lng };
  $('#j-from').value = '我嘅位置';
  $('#j-from-suggest').classList.add('hidden');
  renderJourney({ scroll: true });
}

/* --- v2.9: Google-style instant journey in 附近 ---
   米 searched 黃大仙 while in 長沙灣 and wanted the journey from
   his own location shown straight away, all modes/lines, not just
   routes boarding at the destination （觀塘綫 at 黃大仙）. When the
   centre is a manually searched place and we have a session GPS
   fix, plan 我位置 -> searched place immediately and show the top
   3 options inline above the destination's nearby routes. Cached
   by destination+GPS so the 30s ETA refresh never re-plans; only
   the waiting-time chips refresh. */
function nearbyDestPlace() {
  if (state.nearbyDest) return state.nearbyDest;
  // Legacy/manual centre (not district browsing) still counts.
  if (state.centre && state.centre.kind === 'manual')
    return { name: state.centre.label || '目的地',
             lat: state.centre.lat, lng: state.centre.lng };
  return null;
}
function inlineJourneyKey() {
  const dest = nearbyDestPlace();
  if (!dest || !state.lastGps) return null;
  return [dest.lat.toFixed(5), dest.lng.toFixed(5),
          state.lastGps.lat.toFixed(4), state.lastGps.lng.toFixed(4),
          state.sortMode, state.fareType].join('|');
}
function modePrefChipsHtml() {
  return '<div class="seg seg-wide j-mode-pref" role="group" ' +
    'aria-label="交通工具偏好">' +
    JOURNEY_MODE_PREFS.map(p =>
      '<button type="button" data-mode-pref="' + p.key + '"' +
      (state.jModePref === p.key ? ' class="on"' : '') + '>' +
      esc(p.name) + '</button>').join('') + '</div>';
}
function wireModePrefChips(box, rerender) {
  box.querySelectorAll('[data-mode-pref]').forEach(b =>
    b.addEventListener('click', () => {
      if (state.jModePref === b.dataset.modePref) return;
      state.jModePref = b.dataset.modePref;
      store.set('jModePref', state.jModePref);
      rerender();
    }));
}
const mtrTagHtml = o => optionIsPureMtr(o)
  ? ' <span class="mtr-tag">🚇 全程港鐵</span>'
  : optionHasMtr(o)
  ? ' <span class="mtr-tag">🚇 港鐵搭法</span>' : '';
const directTagHtml = o => o._fastestDirect
  ? ' <span class="direct-tag">⭐ 最快直達</span>' : '';
const feederTagHtml = o => o._minibusFeederPick
  ? ' <span class="direct-tag">🚐 小巴接駁港鐵</span>'
  : o._fastestFeeder
    ? ' <span class="direct-tag">🚌 接駁港鐵</span>' : '';

/* --- v2.11: Google-style journey map + option time chips ---
   米 compared our results with Google Maps (map + 30/42/44分鐘
   option chips) and wanted the same: after searching, a map with
   the route drawn and each option's time to tap between. Shown at
   the top of 去邊度 results and in the 附近 inline journey block.
   Leaflet + Lands Department tiles (same as the full map overlay);
   lazy-init after render so searching isn't slowed; collapsible. */
const journeyMaps = {}; // panelId -> {map, layer}
function optionChipLabel(o) {
  if (o._walkOnly) return '🚶 步行直達';
  return o.legs.map(l =>
    ['🚌', '🚌', '🚐', '🚇'][routeMode(l.route)] + routeCode(l.route))
    .join(' → ');
}
/* v2.13/v2.14: 米 wants the journey method cards first （第一時間
   睇到方法會實用好多）, map after — including its 顯示地圖／
   收起地圖 toggle. Order in both 附近 inline and 去邊度:
   mode pref chips -> option time chips -> detail cards ->
   map toggle + map panel. Chips and map are separate blocks so
   the toggle can never sit above the cards. */
const J_MAP_NOTE =
  '乘車路線按車站位置直線連接（近似）；🚶 虛線係步行段（直線近似），㩒搭法入面「🧭 步行導航」睇 Google 地圖實際步行路線。地圖：地政總署。㩒上面時間或者卡片可以轉搭法，地圖會跟住轉。';
function journeyChipsHtml(panelId, options, sel) {
  if (!options.length) return '';
  return '<div class="j-opt-chips" data-jmap-chips="' + panelId +
    '" role="group" aria-label="搭法選擇">' +
    options.map((o, i) =>
      '<button type="button" class="j-opt-chip' + (i === sel ? ' on' : '') +
      '" data-jmap-chip="' + i + '"><b>約 ' + Math.round(o.total) +
      ' 分鐘</b><span>' + esc(optionChipLabel(o)) + '</span></button>'
    ).join('') + '</div>';
}
function journeyMapPanelHtml(panelId, options, sel) {
  if (!options.length) return '';
  const collapsed = state.jMapCollapsed;
  return '<div class="journey-map-panel" data-jmap-panel="' + panelId + '">' +
    '<button type="button" class="btn small j-map-toggle" ' +
    'data-jmap-toggle="1">' + (collapsed ? '🗺 顯示地圖' : '收起地圖 ▴') +
    '</button> ' +
    '<button type="button" class="btn small j-map-google" ' +
    'data-jmap-google="1">🧭 用 Google 地圖開</button>' +
    '<div id="' + panelId + '-map" class="journey-map' +
    (collapsed ? ' hidden' : '') + '"></div>' +
    '<p class="hint j-map-note" id="' + panelId + '-note">' +
    (collapsed ? '' : J_MAP_NOTE.replace('地圖：地政總署。', mapProviderNote())) +
    '</p></div>';
}
function destroyJourneyMap(panelId) {
  const entry = journeyMaps[panelId];
  if (entry) {
    try { entry.map.remove(); } catch (e) { /* already gone */ }
    delete journeyMaps[panelId];
  }
}
/* Draw one option (origin/destination, walking dashed, ride legs in
   operator/MTR line colours, boarding/alighting markers) onto a
   Leaflet layer; returns bounds points. Shared by the inline panel
   and the full-screen map overlay. */
function drawJourneyLayer(layer, option, from, to) {
  const bounds = [];
  const addPt = p => { bounds.push(p); return p; };
  M.circleMarker(addPt([from.lat, from.lng]), {
    radius: 8, color: '#065f46', weight: 3, fillColor: '#a7f3d0',
    fillOpacity: 1
  }).bindPopup('<b>起點：' + esc(from.name) + '</b>').addTo(layer);
  M.circleMarker(addPt([to.lat, to.lng]), {
    radius: 8, color: '#b45309', weight: 3, fillColor: '#fde68a',
    fillOpacity: 1
  }).bindPopup('<b>目的地：' + esc(to.name) + '</b>').addTo(layer);
  const firstBoard = option.legs.length ? option.legs[0].boardStop : null;
  const lastLeg = option.legs[option.legs.length - 1];
  const walkLine = (a, b) => {
    M.polyline([a, b],
      { color: '#047857', weight: 4, dashArray: '2 7', lineCap: 'round' })
      .addTo(layer);
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (haversine(a[0], a[1], b[0], b[1]) >= 60)
      M.marker(mid, { icon: M.divIcon({
        className: 'walk-pin', html: '🚶', iconSize: [22, 22],
        iconAnchor: [11, 11] }) })
        .bindPopup('<b>🚶 步行段</b><br>虛線係直線近似；實際步行路線㩒搭法入面「🧭 步行導航」。')
        .addTo(layer);
  };
  if (option._walkOnly) {
    walkLine([from.lat, from.lng], [to.lat, to.lng]);
    return bounds;
  }
  walkLine([from.lat, from.lng],
    [stopLat(firstBoard), stopLng(firstBoard)]);
  walkLine([stopLat(lastLeg.alightStop), stopLng(lastLeg.alightStop)],
    [to.lat, to.lng]);
  for (let i = 1; i < option.legs.length; i++)
    walkLine(
      [stopLat(option.legs[i - 1].alightStop),
       stopLng(option.legs[i - 1].alightStop)],
      [stopLat(option.legs[i].boardStop),
       stopLng(option.legs[i].boardStop)]);
  option.legs.forEach(leg => {
    const stops = routeStops(leg.route);
    const pts = [];
    for (let pos = leg.boardPos; pos <= leg.alightPos; pos++) {
      const s = stops[pos];
      if (stopLat(s) == null) continue;
      pts.push(addPt([stopLat(s), stopLng(s)]));
      const isBoard = pos === leg.boardPos;
      const isAlight = pos === leg.alightPos;
      stopMarker(s, {
        route: leg.route, pos,
        big: isBoard || isAlight,
        colour: legColour(leg),
        fill: isBoard ? '#a7f3d0' : isAlight ? '#fde68a' : '#ffffff',
        label: routeCode(leg.route) + ' 往' + routeDest(leg.route) +
          (isBoard ? '（上車站）' : isAlight ? '（落車站）' : '')
      }).addTo(layer);
    }
    if (pts.length > 1)
      M.polyline(pts, { color: legColour(leg), weight: 5, opacity: 0.85 })
        .addTo(layer);
  });
  return bounds;
}
function initJourneyMap(panelId, option, from, to) {
  if (state.jMapCollapsed || !option || googleMapsOpen()) return;
  // Lazy: let the results paint first, then build the map.
  setTimeout(async () => {
    const el = document.getElementById(panelId + '-map');
    if (!el || el.classList.contains('hidden')) return;
    let entry = journeyMaps[panelId];
    if (!entry || !el.contains(entry.map.getContainer())) {
      destroyJourneyMap(panelId);
      const map = await createBaseMap(el,
        { zoomControl: true, scrollWheelZoom: false }, () => {
          const note = document.getElementById(panelId + '-note');
          if (note) note.textContent =
            '地圖圖磚載入唔到（可能冇網絡），路線同車站標示仍然會顯示。';
        });
      if (!map) {
        const note = document.getElementById(panelId + '-note');
        if (note) note.textContent =
          '地圖元件載入唔到，下面搭法照樣睇到，或者用 Google 地圖連結。';
        return;
      }
      entry = { map, layer: M.layerGroup() };
      entry.layer.addTo(map);
      journeyMaps[panelId] = entry;
    }
    entry.layer.clearLayers();
    const bounds = drawJourneyLayer(entry.layer, option, from, to);
    entry.map.invalidateSize();
    if (bounds.length)
      entry.map.fitBounds(bounds, { padding: [30, 30] });
  }, 30);
}
/* v2.84: in-page walking-leg map (Lands Department tiles, dashed
   straight-line approximation between the two ends). */
function toggleWalkMap(btn) {
  if (googleMapsOpen()) {
    const [ga, gb, gc, gd] =
      btn.dataset.walkMap.split(',').map(Number);
    openUrl(googleWalkUrl({ lat: ga, lng: gb }, { lat: gc, lng: gd }));
    return;
  }
  const wrap = btn.parentElement &&
    btn.parentElement.querySelector('.walk-map-wrap');
  if (!wrap) return;
  const open = wrap.classList.toggle('hidden') === false;
  btn.textContent = open ? '收起步行地圖 ▴' : '🗺 本頁地圖睇步行段';
  if (!open) return;
  const el = wrap.querySelector('.walk-map');
  const [a, b, c, d] = btn.dataset.walkMap.split(',').map(Number);
  const draw = async () => {
    if (!el) return;
    if (!el._walkMap) {
      const map = await createBaseMap(el,
        { zoomControl: true, scrollWheelZoom: false });
      if (!map) return;
      M.polyline([[a, b], [c, d]], {
        color: '#047857', weight: 4, dashArray: '2 7', lineCap: 'round'
      }).addTo(map);
      M.circleMarker([a, b], {
        radius: 9, color: '#065f46', weight: 3,
        fillColor: '#a7f3d0', fillOpacity: 1
      }).addTo(map).bindTooltip(esc(btn.dataset.walkFrom || '起點'),
        { permanent: true, direction: 'top', className: 'walk-tip' });
      M.circleMarker([c, d], {
        radius: 9, color: '#b45309', weight: 3,
        fillColor: '#fde68a', fillOpacity: 1
      }).addTo(map).bindTooltip(esc(btn.dataset.walkTo || '終點'),
        { permanent: true, direction: 'top', className: 'walk-tip' });
      el._walkMap = map;
    }
    el._walkMap.invalidateSize();
    el._walkMap.fitBounds([[a, b], [c, d]],
      { padding: [36, 36], maxZoom: 18 });
  };
  setTimeout(draw, 30);
}
/* v2.89: near-fullscreen walking-map popup (friend: 地圖太細，
   不如彈 pop up 視窗). Pinch-zoom + drag, big close button,
   large end labels + distance, Google walking link retained.
   Overlay sits above snow/theme decoration and the tab bar;
   background scroll locked; closing restores scroll + focus so
   the rider lands back on the same journey step. */
let walkPopupState = null;
function closeWalkPopup() {
  if (!walkPopupState) return;
  const st = walkPopupState;
  walkPopupState = null;
  if (st.map) st.map.remove();
  st.overlay.remove();
  document.documentElement.classList.remove('walk-popup-open');
  document.body.classList.remove('walk-popup-open');
  window.scrollTo(0, st.scrollY);
  if (st.opener && st.opener.focus) st.opener.focus();
}
function openWalkPopup(src) {
  closeWalkPopup();
  const [a, b, c, d] = src.dataset.walkPopup.split(',').map(Number);
  const fromLabel = src.dataset.walkFrom || '起點';
  const toLabel = src.dataset.walkTo || '終點';
  const dist = src.dataset.walkDist || '';
  const overlay = document.createElement('div');
  overlay.className = 'walk-popup';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '步行地圖');
  overlay.innerHTML =
    '<div class="walk-popup-card">' +
    '<div class="walk-popup-head"><div class="walk-popup-title">' +
    '<b>🟢 ' + esc(fromLabel) + '</b> → <b>🟠 ' + esc(toLabel) +
    '</b>' + (dist ? '<span class="walk-popup-dist">步行約 ' +
      esc(dist) + ' 米</span>' : '') + '</div>' +
    '<button type="button" class="walk-popup-close" ' +
    'data-walk-popup-close="1" aria-label="關閉">✕ 關閉</button></div>' +
    '<div class="walk-popup-map"></div>' +
    '<div class="walk-popup-foot">' +
    '<span class="hint walk-map-note">' +
    '虛線係直線近似，實際街道點行睇 Google 步行導航。' + mapProviderNote() +
    '</span>' +
    '<a class="btn small walk-popup-google" href="#" data-walk-nav="' +
    a + ',' + b + ',' + c + ',' + d + '">🧭 用 Google 地圖開 ›</a>' +
    '</div></div>';
  document.body.appendChild(overlay);
  document.documentElement.classList.add('walk-popup-open');
  document.body.classList.add('walk-popup-open');
  walkPopupState = { overlay, map: null, opener: src,
    scrollY: window.scrollY || 0 };
  const el = overlay.querySelector('.walk-popup-map');
  const draw = async () => {
    if (!walkPopupState || walkPopupState.overlay !== overlay) return;
    const map = await createBaseMap(el,
      { zoomControl: true, scrollWheelZoom: true });
    if (!map || !walkPopupState || walkPopupState.overlay !== overlay) {
      if (map) map.remove();
      return;
    }
    M.polyline([[a, b], [c, d]], {
      color: '#047857', weight: 5, dashArray: '2 8', lineCap: 'round'
    }).addTo(map);
    M.circleMarker([a, b], {
      radius: 11, color: '#065f46', weight: 3,
      fillColor: '#a7f3d0', fillOpacity: 1
    }).addTo(map).bindTooltip(esc(fromLabel),
      { permanent: true, direction: 'top', className: 'walk-tip' });
    M.circleMarker([c, d], {
      radius: 11, color: '#b45309', weight: 3,
      fillColor: '#fde68a', fillOpacity: 1
    }).addTo(map).bindTooltip(esc(toLabel),
      { permanent: true, direction: 'top', className: 'walk-tip' });
    walkPopupState.map = map;
    setTimeout(() => {
      map.invalidateSize();
      map.fitBounds([[a, b], [c, d]],
        { padding: [48, 48], maxZoom: 18 });
    }, 30);
  };
  setTimeout(draw, 30);
  const closeBtn = overlay.querySelector('.walk-popup-close');
  if (closeBtn) closeBtn.focus();
}
/* Wire chips + map toggle + card selection for one panel.
   getSel/setSel own the selected index; cardAttr marks result cards. */
function wireJourneyMapPanel(box, panelId, options, from, to,
                             getSel, setSel, cardAttr) {
  const panel = box.querySelector('[data-jmap-panel="' + panelId + '"]');
  if (!panel) return;
  // v2.14: chips above cards, map toggle+panel below cards; wire both.
  const chipsBox = box.querySelector('[data-jmap-chips="' + panelId + '"]');
  const select = idx => {
    if (idx < 0 || idx >= options.length) return;
    setSel(idx);
    (chipsBox || panel).querySelectorAll('[data-jmap-chip]')
      .forEach((c, i) => c.classList.toggle('on', i === idx));
    box.querySelectorAll('[' + cardAttr + ']').forEach((card, i) =>
      card.classList.toggle('selected', i === idx));
    initJourneyMap(panelId, options[idx], from, to);
  };
  (chipsBox || panel).querySelectorAll('[data-jmap-chip]').forEach(chip =>
    chip.addEventListener('click', () =>
      select(Number(chip.dataset.jmapChip))));
  const openGoogleJourney = () => {
    const opt = options[getSel()];
    openUrl(opt && opt._walkOnly ? googleWalkUrl(from, to)
      : mapsTransitUrl(from, to, opt));
  };
  const gBtn = panel.querySelector('[data-jmap-google]');
  if (gBtn) gBtn.addEventListener('click', openGoogleJourney);
  const toggle = panel.querySelector('[data-jmap-toggle]');
  if (toggle) toggle.addEventListener('click', () => {
    if (googleMapsOpen()) { openGoogleJourney(); return; }
    state.jMapCollapsed = !state.jMapCollapsed;
    store.set('jMapCollapsed', state.jMapCollapsed ? '1' : '0');
    const mapEl = document.getElementById(panelId + '-map');
    const note = document.getElementById(panelId + '-note');
    toggle.textContent = state.jMapCollapsed ? '🗺 顯示地圖' : '收起地圖 ▴';
    if (mapEl) mapEl.classList.toggle('hidden', state.jMapCollapsed);
    if (note) note.textContent = state.jMapCollapsed ? '' : J_MAP_NOTE.replace('地圖：地政總署。', mapProviderNote());
    if (!state.jMapCollapsed)
      initJourneyMap(panelId, options[getSel()], from, to);
  });
  box.querySelectorAll('[data-j-expand]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('[' + cardAttr + ']');
      const detail = card && card.querySelector('.j-detail');
      if (!detail) return;
      const open = detail.classList.toggle('hidden') === false;
      btn.setAttribute('aria-expanded', String(open));
      const label = btn.querySelector('.j-expand-label');
      if (label) label.textContent = open ? '收起教學 ▴' : '㩒入睇詳盡教學 ▾';
      const idx = Number(card.getAttribute(cardAttr));
      if (open) select(idx);
    });
  });
  box.querySelectorAll('[' + cardAttr + ']').forEach((card, i) => {
    card.classList.toggle('selected', i === getSel());
    card.addEventListener('click', e => {
      // Buttons/links inside the card keep their own actions.
      if (e.target.closest('button, a, details, summary')) return;
      select(i);
    });
  });
  initJourneyMap(panelId, options[getSel()], from, to);
}
/* v2.23: keep number+unit together so 米/分鐘 never orphan on wrap */
function nw(text){ return '<span class="nowrap">' + text + '</span>'; }
function journeyHeadHtml(o, extraHtml){
  const liveTag = o._liveFirst === false
    ? ' <span class="live-tag none">⚠️ 暫無即時班次</span>'
    : o._liveFirst === true
      ? ' <span class="live-tag">✅ 有即時班次</span>' : '';
  return '<div class="j-total"><span class="j-head-main">' +
    nw(transferCountText(o) + directTagHtml(o) + feederTagHtml(o) + mtrTagHtml(o) + liveTag) +
    nw('· 步行約 ' + Math.round(o.walk1 + o.transferWalk + o.walk2) + ' 米') +
    (extraHtml || '') + '</span>' +
    '<span class="mins nowrap">約 ' + Math.round(o.total) + ' 分鐘</span></div>';
}
function journeySummaryHtml(o, timed) {
  if (o._walkOnly) {
    const nowW = Date.now();
    const depW = timed ? o.departMs : nowW;
    const arrW = timed ? o.arrivalMs : nowW + o.total * 60000;
    const minsW = Math.max(1, Math.round(o.total));
    return '<button type="button" class="j-summary" data-j-expand="1" ' +
      'aria-expanded="false">' +
      '<span class="j-summary-top"><span class="j-summary-time">' +
      clockText(depW) + ' – ' + clockText(arrW) + '</span>' +
      '<span class="j-summary-total">約 ' + minsW + ' 分鐘</span></span>' +
      '<span class="j-seq"><span class="j-seq-walk">🚶 步行直達</span></span>' +
      '<span class="j-summary-next">' +
      (o._walkNear
        ? '目的地好近，步行約 ' + minsW + ' 分鐘就到，唔使搭車'
        : '步行約 ' + Math.round(o._walkDist) + ' 米，唔使等車') +
      '</span>' +
      '<span class="j-summary-meta"><span>🚶 步行直達' +
      ' · 步行約 ' + Math.round(o._walkDist) + ' 米 · 免費步行</span>' +
      '<span class="j-expand-label">㩒入睇詳盡教學 ▾</span></span>' +
      '</button>';
  }
  const now = Date.now();
  const departMs = timed ? o.departMs : now;
  const arrivalMs = timed ? o.arrivalMs : now + o.total * 60000;
  const first = o.legs[0];
  const eta = o._firstEtas && (o._firstEtas.find(e => e &&
    e.mins != null && e.mins >= walkMinutes(o.walk1) - 1) ||
    o._firstEtas[0]);
  const boardMs = timed && first.boardMs ? first.boardMs
    : eta && eta.mins != null ? now + eta.mins * 60000
    : now + (walkMinutes(o.walk1) + first.waitMin) * 60000;
  const liveTag = o._liveFirst === false
    ? '<span class="live-tag none">⚠️ 暫無即時班次</span>'
    : o._liveFirst === true
      ? '<span class="live-tag">✅ 有即時班次</span>' : '';
  const walkSeg = (dist) => Math.round(dist) >= 30
    ? '<span class="j-seq-walk">🚶 ' + Math.max(1, Math.round(walkMinutes(dist))) + ' 分鐘</span>'
    : '';
  const seq = [walkSeg(o.walk1)];
  o.legs.forEach((leg, i) => {
    if (i) {
      const tMins = transferMinutesAt(o, i - 1);
      seq.push(tMins >= 0.75
        ? '<span class="j-seq-walk">🚶 ' +
          Math.max(1, Math.round(tMins)) + ' 分鐘</span>'
        : walkSeg(transferWalkAt(o, i - 1)));
    }
    seq.push(badgeHtml(leg.route, leg.boardStop, leg.alightStop));
  });
  seq.push(walkSeg(o.walk2));
  const seqHtml = seq.filter(Boolean).join('<span class="j-seq-arrow">›</span>');
  const nextHtml = timed
    ? esc('預定開出 ' + clockText(boardMs) + ' · ' + routeCode(first.route))
    : eta && eta.mins != null
      ? etaSpanHtml(eta, '下一班 ',
          '（約 ' + clockText(eta.at != null ? eta.at : boardMs) +
          ' 開出）· ' + routeCode(first.route))
      : esc(o._liveFirst === false
        ? '暫無即時班次 · 預定開出約 ' + clockText(boardMs) + '（估計）'
        : '下一班約 ' + Math.round(first.waitMin) + ' 分鐘（估計）· ' +
          routeCode(first.route));
  const fare = o._fare || (o._fare = optionFare(o, state.fareType));
  return '<button type="button" class="j-summary" data-j-expand="1" ' +
    'aria-expanded="false">' +
    '<span class="j-summary-top"><span class="j-summary-time">' +
    clockText(departMs) + ' – ' + clockText(arrivalMs) + '</span>' +
    '<span class="j-summary-total">約 ' + Math.round(o.total) + ' 分鐘</span></span>' +
    '<span class="j-seq">' + seqHtml + '</span>' +
    '<span class="j-summary-next" data-summary-next="' + first.route + ':' +
    first.boardStop + ':' + first.boardPos + '">' + nextHtml + '</span>' +
    '<span class="j-summary-meta">' + liveTag + directTagHtml(o) + feederTagHtml(o) + mtrTagHtml(o) + nightTagHtml(o) +
    optionLastServiceHtml(o, timed) + optionFirstServiceHtml(o, timed) +
    optionServiceGapHtml(o, timed) +
    (accessModeOn()
      ? '<span class="access-tag">' +
        esc(optionAccessInfo(o).shortLabel) + '</span>' : '') +
    '<span>' + transferCountText(o) +
    (o._absurdWalk ? ' · ⚠️ 步行仲多過直接行過去' : '') +
    ' · 步行約 ' + Math.round(o.walk1 + o.transferWalk + o.walk2) + ' 米' +
    (fare.known ? ' · 車費 ' + fareText(fare.total) : ' · 車費資料暫缺') +
    '</span><span class="j-expand-label">㩒入睇詳盡教學 ▾</span></span>' +
    '</button>';
}
function inlineJourneyCardHtml(o, from, to, idx) {
  o._fare = optionFare(o, state.fareType);
  o._disruption = optionDisruption(o, state.disruptions);
  o.disruptionSeverity = o._disruption.severity;
  return '<div class="result-card static inline-journey-card" ' +
    'data-inline-card="' + idx + '">' +
    journeySummaryHtml(o, null) +
    '<div class="j-detail hidden">' +
    (accessModeOn()
      ? '<div class="access-line">' +
        esc(optionAccessInfo(o).label) + '</div>' : '') +
    journeyStepsHtml(o, from, to, null) +
    '<div class="j-ref"><div class="j-ref-label">' +
    'ℹ️ 參考資料（唔係步驟）</div>' + fareLineHtml(o) +
    disruptionHtml(o) +
    (accessModeOn()
      ? '<p class="hint wc-legend">' + esc(WHEELCHAIR_LEGEND) +
        '</p>' : '') + '</div>' +
    '<div class="action-row"><button class="btn small" data-inline-share="' +
    idx + '">' + T('share') + '</button>' +
    '<button class="btn small" data-inline-locshare="' + idx +
    '">📍 分享我而家位置俾家人</button>' +
    '<button class="btn small" data-inline-triplog="' + idx +
    '">🧾 搭咗呢程，記低車費</button></div>' +
    '<p class="hint" data-inline-note="' + idx + '"></p></div></div>';
}
/* v2.56: check first-leg live times for a candidate pool (deduped),
   stamp _liveFirst/_firstEtas, return true if anything changed. */
async function checkFirstLegLive(options) {
  const jobs = new Map();
  options = options.filter(o => !o._walkOnly);
  options.forEach(o => {
    const leg = o.legs[0];
    const key = leg.route + ':' + leg.boardStop + ':' + leg.boardPos;
    if (!jobs.has(key)) jobs.set(key, fetchEta(leg.route, leg.boardStop, leg.boardPos));
    o._liveKey = key;
  });
  const results = new Map();
  await Promise.all([...jobs.entries()].map(async ([k, pr]) => {
    results.set(k, await pr.catch(() => null));
  }));
  let changed = false;
  options.forEach(o => {
    const etas = results.get(o._liveKey);
    const st = liveEtaState(etas);
    if (o._liveFirst !== st) changed = true;
    o._liveFirst = st; o._firstEtas = etas;
    /* v3.05: actual live wait replaces the estimate in the
       total, so arrival time and ranking tell the truth. */
    const before = o.total;
    if (applyLiveWait(o, etas) && Math.abs(o.total - before) > 0.5)
      changed = true;
  });
  return changed;
}
function updateSummaryNext(box, leg, etas) {
  box.querySelectorAll('[data-summary-next="' + leg.route + ':' +
    leg.boardStop + ':' + leg.boardPos + '"]').forEach(el => {
    if (etas && etas.length && etas[0].mins != null)
      el.innerHTML = etaSpanHtml(etas[0], '下一班 ', '（約 ' +
        clockText(etas[0].at != null ? etas[0].at
          : Date.now() + etas[0].mins * 60000) + ' 開出）· ' +
        routeCode(leg.route));
    else
      el.textContent = '暫無即時班次 · 預定開出約 ' +
        clockText(Date.now() + leg.waitMin * 60000) + '（估計）';
  });
}
function refreshInlineJourneyEtas(box, options) {
  options.forEach(o => o.legs.forEach(async leg => {
    const etas = (leg === o.legs[0] && o._firstEtas !== undefined)
        ? o._firstEtas : await fetchEta(leg.route, leg.boardStop, leg.boardPos);
    if (leg === o.legs[0]) updateSummaryNext(box, leg, etas);
    box.querySelectorAll('[data-j-eta="' + leg.route + ':' +
      leg.boardStop + ':' + leg.boardPos + '"]').forEach(el => {
      if (etas && etas.length && etas[0].mins != null)
        el.innerHTML = gmbGoneHtml(etas,
          { route: leg.route, pos: leg.boardPos }) +
          etaChipsPairHtml(etas);
      else
        el.innerHTML = (etas ? gmbGoneHtml(etas,
            { route: leg.route, pos: leg.boardPos }) : '') +
          '<span class="eta-chip none">暫時冇即時班次，唔代表而家有車；等車約 ' +
          leg.waitMin + ' 分鐘（估計）</span>';
    });
  }));
}
async function locateForNearbyDest() {
  const req = ++centreReq;
  setLocateStatus('偵測緊你嘅位置…');
  const res = await requestLocation();
  if (req !== centreReq) return;
  if (res && res.lat != null) {
    setCentre({ lat: res.lat, lng: res.lng, label: '我嘅位置',
                kind: 'gps' },
      '已偵測到你嘅位置' + (res.accuracy > 0
        ? '（誤差約 ' + Math.round(res.accuracy) + ' 米）' : '') +
      (state.nearbyDest
        ? '，下面係去「' + state.nearbyDest.name + '」嘅搭法。' : ''),
      false);
  } else {
    setLocateStatus((LOC_ERRORS[res && res.error] || LOC_ERRORS.TIMEOUT) +
      (state.nearbyDest
        ? '目的地「' + state.nearbyDest.name +
          '」已記住；俾返位置權限再㩒「偵測位置」，就會顯示由你位置去嗰度嘅搭法。'
        : ''));
    updateReturnLocationBtn();
    updateInlineJourney();
  }
}
function syncDestChrome() {
  // v2.30: while a destination journey is active, commute summary
  // and home/work buttons must not push the journey below the fold.
  const active = !!state.nearbyDest;
  const cc = $('#commute-card');
  if (cc) cc.classList.toggle('hidden', active);
  const hw = document.querySelector('.home-work-row');
  if (hw) hw.classList.toggle('hidden', active);
}
function updateInlineJourney() {
  const box = $('#nearby-journey');
  if (!box) return;
  syncDestChrome();
  const key = inlineJourneyKey();
  if (!key) {
    destroyJourneyMap('inline');
    state.inlineJourney = null;
    const dest = nearbyDestPlace();
    if (dest && !state.lastGps) {
      box.innerHTML = '<div class="empty">目的地「' + esc(dest.name) +
        '」已揀好。㩒下面偵測你而家位置，就會列出唔同交通搭法。' +
        '<br><button id="btn-inline-locate" class="btn primary" ' +
        'style="margin-top:10px">📍 偵測位置睇搭法</button></div>';
      const b = box.querySelector('#btn-inline-locate');
      if (b) b.addEventListener('click', locateForNearbyDest);
    } else if (box.innerHTML) box.innerHTML = '';
    return;
  }
  const cached = state.inlineJourney;
  if (cached && cached.key === key && box.innerHTML) {
    // Same destination + same fix: keep the plan, just refresh the
    // live waiting-time chips at most once a minute.
    if (Date.now() - cached.etaAt > 60000) {
      cached.etaAt = Date.now();
      refreshInlineJourneyEtas(box, cached.options);
    }
    return;
  }
  const from = { name: '我嘅位置', lat: state.lastGps.lat,
                 lng: state.lastGps.lng };
  const dest = nearbyDestPlace();
  const to = { name: dest.name || '目的地', lat: dest.lat, lng: dest.lng };
  // All modes/lines, whatever the nearby filter chips say; pool
  // includes pure-MTR journeys so 港鐵搭法 is always choosable.
  try {
    const pool = planJourneyDiverse(from, to, new Set([0, 1, 2, 3, 4]),
      { maxResults: 30 });
    state.inlineJourney = { key, pool, options: [], from, to,
                            etaAt: Date.now() };
    renderInlineJourneyBox();
  } catch (e) {
    // v2.30: never silently fall back to nearby routes (米 saw
    // 59X/1/104 instead of 東鐵綫 to 沙田）. Honest retry card.
    state.inlineJourney = null;
    box.innerHTML = '<div class="empty">🧭 由我而家位置去「' +
      esc(to.name) + '」嘅搭法暫時顯示唔到，請再試一次。' +
      '<br><button id="btn-inline-retry" class="btn primary" ' +
      'style="margin-top:10px">🔄 再試一次</button></div>';
    const rb = box.querySelector('#btn-inline-retry');
    if (rb) rb.addEventListener('click', () => {
      state.inlineJourney = null; updateInlineJourney();
    });
  }
}
function renderInlineJourneyBox() {
  const box = $('#nearby-journey');
  const cached = state.inlineJourney;
  if (!box || !cached) return;
  const { pool, to } = cached;
  const raining = rainActive(state.weather, localWeather()) &&
    store.get('rainBoost') !== '0';
  const accessMode = accessModeOn();
  const nightMode = nightSafetyOn();
  let sorted = demoteNoServiceNow(applyModePref(raining
    ? rainBoostSort(sortOptions(pool, state.sortMode, state.fareType))
    : sortOptions(pool, state.sortMode, state.fareType), state.jModePref));
  if (accessMode) sorted = accessibleSort(sorted);
  const orderOpts = { sortMode: state.sortMode,
    fareType: state.fareType, pref: state.jModePref, raining,
    accessMode, nightMode };
  if (nightMode) markNightPicks(sorted);
  const prevSelOpt = cached.options && cached.options[cached.sel];
  let options, hiddenNoLive = 0;
  if (cached.liveChecked) {
    const sel = prioritizeLiveOptions(sorted, 3, orderOpts);
    options = sel.shown; hiddenNoLive = sel.hiddenNoLive;
    if (state.jModePref === 'all' && options.length &&
        !options.some(optionHasMtr)) {
      const mtr = sorted.find(o => optionHasMtr(o) &&
        o._liveFirst !== false &&
        o.total <= Math.min(...sorted.map(x => x.total)) + 20);
      if (mtr && !options.includes(mtr)) {
        // swap out the last card that is not the guaranteed direct
        for (let i = options.length - 1; i >= 1; i--) {
          if (options[i]._fastestDirect) continue;
          options[i] = mtr; break;
        }
        options = orderShownOptions(options, orderOpts);
      }
    }
  } else {
    options = ensureJourneyDiversity(sorted, 3,
      state.jModePref === 'all', orderOpts);
  }
  cached.options = options;
  cached.etaAt = Date.now();
  cached.sel = prevSelOpt && options.includes(prevSelOpt)
    ? options.indexOf(prevSelOpt) : 0;
  destroyJourneyMap('inline');
  box.innerHTML =
    '<h2 class="inline-journey-head">🧭 由我而家位置去「' + esc(to.name) +
    '」</h2>' +
    '<p class="hint" style="margin:2px 2px 10px">而家出發，巴士／港鐵／小巴全部計埋；' +
    '時間係估計，等車時間係即時。' +
    (options.length === 1 && options[0]._walkOnly
      ? '目的地好近，步行就到，唔使搭車。'
      : cached.liveChecked
      ? (hiddenNoLive
          ? '已收起 ' + hiddenNoLive + ' 個暫無即時班次嘅搭法；最快直達會保留並標明。'
          : '按總時間由短至長排；暫無即時班次會標明，唔會扮有車。')
      : '') + '</p>' +
    modePrefChipsHtml() +
    nightBannerHtml() +
    (stanleyJourneyWarning(to, Date.now())
      ? '<div class="stanley-banner">' +
        esc(stanleyJourneyWarning(to, Date.now())) +
        '</div>' : '') +
    (raining ? '<div class="rain-banner">' + T('rainPick') + '</div>' : '') +
    (options.length
      ? options.map((o, i) => inlineJourneyCardHtml(o, cached.from, to, i)).join('')
      : '<div class="empty">搵唔到直達或者轉一次車嘅搭法，試吓㩒下面睇晒所有搭法或者改目的地。</div>') +
    journeyMapPanelHtml('inline', options, cached.sel) +
    '<button id="btn-inline-all" class="btn primary big">睇晒所有搭法 ›</button>' +
    '<h2 class="inline-journey-head">📍 「' + esc(to.name) + '」附近嘅車</h2>';
  wireModePrefChips(box, renderInlineJourneyBox);
  wireNightBanner(box, renderInlineJourneyBox);
  wireJourneyMapPanel(box, 'inline', options, cached.from, to,
    () => cached.sel, i => { cached.sel = i; }, 'data-inline-card');
  box.querySelectorAll('[data-inline-share]').forEach(b =>
    b.addEventListener('click', () => shareJourney(cached.from, to,
      options[Number(b.dataset.inlineShare)])));
  const inlineNote = (i, t) => {
    const el = box.querySelector('[data-inline-note="' + i + '"]');
    if (el) el.textContent = t;
  };
  box.querySelectorAll('[data-inline-locshare]').forEach(b =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.inlineLocshare);
      shareMyLocation(cached.from, to, options[i],
        t => inlineNote(i, t));
    }));
  box.querySelectorAll('[data-inline-triplog]').forEach(b =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.inlineTriplog);
      recordTrip(cached.from, to, options[i],
        t => inlineNote(i, t));
    }));
  const all = box.querySelector('#btn-inline-all');
  if (all) all.addEventListener('click', () => planJourneyToPlace(to));
  if (options.length) refreshInlineJourneyEtas(box, options);
  if (!cached.liveChecked && !cached.liveChecking && sorted.length) {
    cached.liveChecking = true;
    const keyAtStart = cached.key;
    checkFirstLegLive(liveCheckPool(sorted, 12)).then(() => {
      cached.liveChecking = false;
      if (state.inlineJourney !== cached || cached.key !== keyAtStart)
        return;
      cached.liveChecked = true;
      renderInlineJourneyBox();
    }).catch(() => { cached.liveChecking = false; });
  }
}

/* v2.24: centre pill is the single centre line; status line only
   shows transient/error notes, hidden when empty. */
function setLocateStatus(text) {
  const el = $('#locate-status');
  if (!el) return;
  el.textContent = text || '';
  el.classList.toggle('hidden', !text);
}
function setCentre(centre, label, save) {
  centreReq++;
  if (!centre.kind) centre.kind = save ? 'manual' : 'gps';
  state.centre = centre;
  state.nearbyEta.clear();
  if (save) store.set('manualCentre', JSON.stringify(centre));
  // v2.27: a GPS centre must not be overridden on reopen by the
  // previously searched place （偵測位置跟左搜尋位置）.
  else store.remove('manualCentre');
  setLocateStatus(label);
  updateReturnLocationBtn();
  renderNearby(true);
}
/* v3.31: catch cue for one nearby row (colour + words, never
   colour alone). Missed first bus names the next one. */
function catchChipHtml(item, etas) {
  if (!etas) return '';
  const row = nearbyFastestRows([item],
    new Map([[item.route + ':' + item.stop, etas]]))[0];
  if (!row || row.waitMin == null)
    return '<span class="catch-chip none">暫時冇即時班次</span>';
  const waitText = w => w <= 0 ? '即將到站' : w + ' 分鐘';
  const walkText = '步行約 ' +
    Math.max(1, Math.round(row.walkMin)) + ' 分鐘（估計）';
  if (row.missedWaitMin != null)
    return '<span class="catch-chip miss">' + CATCH_LABEL.miss +
      '（' + waitText(row.missedWaitMin) + '）</span>' +
      '<span class="catch-chip ' + row.catch + '">下一班約 ' +
      waitText(row.waitMin) + ' · ' + CATCH_LABEL[row.catch] +
      '</span><span class="catch-walk">' + walkText + '</span>';
  return '<span class="catch-chip ' + row.catch + '">' +
    CATCH_LABEL[row.catch] + '</span>' +
    '<span class="catch-walk">' + walkText + ' · 等車 ' +
    waitText(row.waitMin) + '</span>';
}
async function renderNearby(fetchEtas) {
  const gen = ++nearbyRenderGen;
  updateInlineJourney();
  const box = $('#nearby-results');
  if (!state.centre && !state.nearbyDest) {
    box.innerHTML = '<div class="empty">㩒「偵測位置」睇你附近嘅車，<br>或者搜尋目的地，即刻列出由你位置去嗰度嘅唔同交通。</div>';
    return;
  }
  // v2.28: with a destination + GPS centre, the list below the
  // journey options is the destination's nearby routes.
  const listCentre = (state.nearbyDest && state.centre &&
      state.centre.kind === 'gps')
    ? { lat: state.nearbyDest.lat, lng: state.nearbyDest.lng,
        label: '「' + state.nearbyDest.name + '」' }
    : state.centre;
  if (!listCentre) { box.innerHTML = ''; return; }
  const list = nearbyRoutes(listCentre.lat, listCentre.lng,
    state.radius, state.modes.nearby);
  state.nearbyList = list;
  if (!list.length) {
    box.innerHTML = '<div class="empty">呢個範圍內冇站。試吓加大到 800 米，或者揀過第二個地點。</div>';
    return;
  }
  const shown = list.slice(0, 40);
  const etaOf = item => state.nearbyEta.get(item.route + ':' + item.stop);
  const fastest = state.nearbySort === 'eta';
  const sorted = fastest
    ? nearbyFastestRows(shown, state.nearbyEta)
    : shown;
  box.innerHTML =
    '<p class="hint" style="margin:2px 2px 10px">' + esc(listCentre.label || '') +
    '附近上車嘅路線 · ' + state.radius + ' 米內 ' + list.length + ' 條路線' +
    (list.length > shown.length ? '（顯示最近 ' + shown.length + ' 條）' : '') +
    ' · 即時時間自動更新</p>' +
    (fastest ? '<p class="hint fastest-hint">⚡ 最快開出一覽：附近巴士同綠色小巴按等車時間最短排，步行時間係估計，趕唔切嗰班顯示下一班。</p>' : '') +
    sorted.map(item => {
      const r = item.route;
      return '<div class="result-card" data-open-route="' + r +
        '" data-board-pos="' + item.pos + '" data-detail-source="nearby">' +
        '<div class="rc-top">' + badgeHtml(r, item.stop) +
        '<div class="rc-dest">往 ' + esc(routeDest(r)) + '</div>' +
        starHtml(r, item.stop) + '</div>' +
        '<div class="rc-sub">' + MODE_NAMES[routeMode(r)] +
        gmbLiveBadgeHtml(r) +
        (routeExtra(r) ? ' · ' + esc(routeExtra(r)) : '') +
        ' · <button type="button" class="stop-name-link" data-open-station="' +
        item.stop + '">' + esc(stopName(item.stop)) + '</button>上車 · 步行約 ' +
        Math.round(item.dist) + ' 米 ' +
        '<a class="map-link" href="#" data-walk="' + item.stop + '">Google 地圖點行 ›</a>' +
        ' <span class="open-hint">㩒入睇全線等車時間 ›</span></div>' +
        '<div class="eta-row" data-eta-for="' + r + ':' + item.stop + '">' +
        etaChipsHtml(etaOf(item) === undefined ? null : etaOf(item),
        { route: r, pos: item.pos }) + '</div>' +
        '<div class="catch-row" data-catch-for="' + r + ':' +
        item.stop + '">' +
        catchChipHtml(item, etaOf(item)) + '</div>' +
        lastBusHtml(r, item.pos) +
        '<div class="action-row"><button class="btn small" data-countdown="' +
        r + ':' + item.stop + ':' + item.pos + '">' + T('countdown') +
        '</button></div></div>';
    }).join('');
  box.querySelectorAll('[data-countdown]').forEach(b =>
    b.addEventListener('click', e => {
      e.stopPropagation();
      const [r, st, pos] = b.dataset.countdown.split(':').map(Number);
      openCountdown(r, st, pos);
    }));
  box.querySelectorAll('[data-walk]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      openUrl(mapsWalkUrl(listCentre, Number(a.dataset.walk)));
    });
  });
  if (!fetchEtas) return;
  let pending = shown.length;
  shown.forEach(async item => {
    const etas = await fetchEta(item.route, item.stop, item.pos);
    if (gen !== nearbyRenderGen) return; // centre/list changed meanwhile
    state.nearbyEta.set(item.route + ':' + item.stop, etas || []);
    const el = box.querySelector('[data-eta-for="' + item.route + ':' + item.stop + '"]');
    if (el) el.innerHTML = (etas ? etaChipsHtml(etas,
        { route: item.route, pos: item.pos }) : etaFailedHtml());
    const catchEl = box.querySelector('[data-catch-for="' +
      item.route + ':' + item.stop + '"]');
    if (catchEl) catchEl.innerHTML = catchChipHtml(item, etas);
    if (--pending === 0 && state.nearbySort === 'eta' && state.tab === 'nearby')
      renderNearby(false);
  });
}

/* --- 去邊度 --- */
function freqText(leg) {
  if (leg.exact) return '定時班次（估計）';
  const lo = Math.round(leg.headwayLow), hi = Math.round(leg.headwayHigh);
  return '每' + (hi > lo ? lo + '–' + hi : '約 ' + lo) + ' 分鐘一班';
}
/* v2.84: leave-now legs show service frequency too (friend: no
   density info, fear of missing a bus not knowing the next one).
   Headway from the frequency snapshot for right now; generic
   fallback headways are labelled as estimates. */
function legFreqChipHtml(leg) {
  let nd = leg.headwayLow != null ? leg : null;
  if (!nd) {
    try {
      nd = nextDeparture(leg.route, leg.boardPos, Date.now(), 240,
        leg.alightPos);
    } catch (e) { nd = null; }
  }
  if (!nd || nd.headwayLow == null) return '';
  return '<span class="freq-chip">' + freqText(nd) +
    (nd.fallback ? '（估計）' : '') + '</span>';
}
function legBodyHtml(leg, isFirst, timed, fareObj, readyMs) {
  const r = leg.route;
  const clock = timed
    ? '<br><span class="leg-clock">約 ' + clockText(leg.boardMs) + ' 上車 → 約 ' +
      clockText(leg.alightMs) + ' 落車</span>'
    : '';
  const etaRow = timed
    ? '<div class="eta-row"><span class="freq-chip">' + freqText(leg) +
      '</span><span class="eta-chip none">預計等車約 ' +
      Math.round(leg.waitMin) + ' 分鐘</span>' +
      (leg.fallback
        ? '<span class="eta-rmk">呢條路線冇班次資料，用一般估計</span>' : '') +
      (leg.festival
        ? '<span class="eta-rmk">' + esc(leg.festival) + '</span>' : '') +
      '</div>'
    : '<div class="eta-row">' + legFreqChipHtml(leg) +
      '<span data-j-eta="' + r + ':' + leg.boardStop + ':' +
      leg.boardPos + '"><span class="eta-chip none">等車約 ' + leg.waitMin +
      ' 分鐘（估計）</span></span></div>';
  return '<button type="button" class="leg-route" data-open-route="' + r +
    '" data-detail-source="journey" data-board-pos="' + leg.boardPos +
    '" data-alight-pos="' + leg.alightPos + '"' +
    (timed ? ' data-timed="1"' : '') +
    ' aria-label="睇 ' + esc(routeCode(r)) + ' 全線等車時間">' +
    badgeHtml(r, leg.boardStop, leg.alightStop) + ' <b>往 ' + esc(routeDest(r)) + '</b> ' +
    '<span class="rc-sub">' + MODE_NAMES[routeMode(r)] +
    gmbLiveBadgeHtml(r) +
    (routeExtra(r) ? ' · ' + esc(routeExtra(r)) : '') + '</span>' +
    '<span class="leg-route-hint">睇全線等車時間 ›</span></button><br>' +
    esc(stopName(leg.boardStop)) + ' 上車 → ' + esc(stopName(leg.alightStop)) +
    ' 落車（' + (leg.alightPos - leg.boardPos) + ' 個站，約 ' +
    Math.round(leg.rideMin) + ' 分鐘）' +
    (alightPrevStopNames(leg).length
      ? '<br><span class="prev-stops">落車前經過：' +
        alightPrevStopNames(leg).map(n => esc(n)).join(' → ') +
        ' → <b>' + esc(stopName(leg.alightStop)) + '（落車）</b></span>'
      : '') +
    (fareObj && fareObj.includedInMtrThrough
      ? ' <span class="leg-fare">車費已計入港鐵一程</span>'
      : fareObj ? ' <span class="leg-fare">車費 ' + fareText(fareObj.fare) +
        (fareObj.mtrThrough ? '（港鐵轉綫一程計）' : '') +
        (fareObj.estimated ? '（估計）' : '') + '</span>'
      : ' <span class="fare-unknown">車費資料暫缺</span>') +
    clock + etaRow + lastBusHtml(r, leg.boardPos, leg.alightPos,
      leg.boardMs != null ? leg.boardMs : Date.now()) +
    firstBusHtml(r, leg.boardPos, leg.alightPos,
      leg.boardMs != null ? leg.boardMs : readyMs) +
    mtrHintHtml(leg, state.jToPlace ||
      (state.inlineJourney && state.inlineJourney.to) || null);
}
/* v2.34: numbered step timeline. Friend feedback: at first glance
   the route box and the traffic box looked like the steps, and the
   traffic box is not a step. Steps are now 1 walk / 2 ride /
   3 walk (transfer adds steps) on a vertical line; traffic and
   alerts sit outside the sequence as reference material. */
function journeyStepsHtml(o, from, to, timed) {
  if (o._walkOnly) {
    const minsW = Math.max(1, Math.round(o.total));
    const body = (o._walkNear
      ? '目的地好近，步行約 ' + minsW + ' 分鐘就到，唔使搭車。'
      : '') +
      nw('步行約 ' + Math.round(o._walkDist) + ' 米') + '到 ' +
      esc(to.name) + '（步行時間按約每分鐘 75 米估計）' +
      walkNavHtml(from, to, o._walkDist,
        { from: '起點：' + (from.name || '你嘅位置'),
          to: '終點：' + (to.name || '目的地'), force: true });
    return '<div class="j-steps"><div class="j-step">' +
      '<div class="j-step-num" aria-hidden="true">1</div>' +
      '<div class="j-step-body"><div class="j-step-label">' +
      '第 1 步 · 🚶 步行直達</div>' + body + '</div></div></div>';
  }
  const steps = [];
  steps.push({ label: '🚶 步行', body:
    nw('步行約 ' + Math.round(o.walk1) + ' 米') + '去 ' +
    esc(stopName(o.legs[0].boardStop)) + ' 上車' +
    walkNavHtml(from, stopCoord(o.legs[0].boardStop), o.walk1,
      { from: '起點：' + (from.name || '你嘅位置'),
        to: '上車站：' + stopName(o.legs[0].boardStop) }) });
  let readyT = (timed && o.departMs ? o.departMs : Date.now()) +
    walkMinutes(o.walk1) * 60000;
  o.legs.forEach((leg, li) => {
    if (li > 0) {
      // v3.14: MTR interchange shows realistic walk minutes
      // (labelled estimate); street transfers keep metres.
      const icMins = mtrInterchangeMinutes(o.legs[li - 1], leg);
      const sameStation = o.legs[li - 1].alightStop === leg.boardStop;
      const body = icMins != null
        ? nw((sameStation ? '站內轉車步行約 ' : '步行去轉車約 ') +
            Math.max(1, Math.round(icMins)) + ' 分鐘（估計）') +
          (sameStation ? '，喺 ' : '，去 ') +
          esc(stopName(leg.boardStop)) + ' 轉車' +
          (icMins >= 5 ? '（通道較長，預鬆少少時間）' : '') +
          (sameStation ? '' : walkNavHtml(
            stopCoord(o.legs[li - 1].alightStop),
            stopCoord(leg.boardStop), transferWalkAt(o, li - 1),
            { from: '落車站：' + stopName(o.legs[li - 1].alightStop),
              to: '轉車站：' + stopName(leg.boardStop) }))
        : nw('落車步行約 ' + Math.round(transferWalkAt(o, li - 1)) +
            ' 米') + '去 ' + esc(stopName(leg.boardStop)) + ' 轉車' +
          walkNavHtml(stopCoord(o.legs[li - 1].alightStop),
            stopCoord(leg.boardStop), transferWalkAt(o, li - 1),
            { from: '落車站：' + stopName(o.legs[li - 1].alightStop),
              to: '轉車站：' + stopName(leg.boardStop) });
      steps.push({ label: '🔁 轉車', body });
    }
    steps.push({
      label: ['🚌', '🚌', '🚐', '🚇'][routeMode(leg.route)] + ' 乘車',
      body: legBodyHtml(leg, li === 0, timed,
        o._fare && o._fare.legs[li], readyT) });
    const boardT = leg.boardMs != null ? leg.boardMs
      : readyT + (leg.waitMin || 5) * 60000;
    readyT = (leg.alightMs != null ? leg.alightMs
      : boardT + (leg.rideMin || 0) * 60000) +
      (li < o.legs.length - 1
        ? transferMinutesAt(o, li) * 60000 : 0);
  });
  steps.push({ label: '🏁 到達', body:
    nw('落車步行約 ' + Math.round(o.walk2) + ' 米') + '到 ' +
    esc(to.name) +
    walkNavHtml(stopCoord(o.legs[o.legs.length - 1].alightStop),
      to, o.walk2,
      { from: '落車站：' +
          stopName(o.legs[o.legs.length - 1].alightStop),
        to: '終點：' + (to.name || '目的地') }) });
  return '<div class="j-steps">' + steps.map((st, i) =>
    '<div class="j-step"><div class="j-step-num" aria-hidden="true">' +
    (i + 1) + '</div><div class="j-step-body">' +
    '<div class="j-step-label">第 ' + (i + 1) + ' 步 · ' + st.label +
    '</div>' + st.body + '</div></div>').join('') + '</div>';
}
/* --- v2.76: top notices merged into one line ---
   米: weather + service alerts + festival each took a banner, so
   notifications filled a third of the home screen and pushed
   transport search down. Now one summary line in the header
   (temp/warnings · alert count · festival), collapsed by default
   on every load; tapping 展開 shows the three details in full.
   Severe red alert and rain/congestion prompt stay separate and
   are never hidden inside. */
function noticeSummaryParts() {
  const parts = [];
  const xmas = isChristmasPeriod();
  if (xmas) parts.push(XMAS_GREETING);
  const newYear = isNewYearPeriod();
  if (newYear) parts.push(newYearGreeting());
  const w = state.weather;
  if (w) {
    const local = (typeof localWeather === 'function')
      ? localWeather() : null;
    let wx = '🌤 ' + (local && local.station
      ? local.station.place + ' ' + local.station.value + '°C'
      : (w.temp != null ? w.temp + '°C' : '天氣'));
    if (w.warnings && w.warnings.length)
      wx += ' ⚠️' + w.warnings[0].name +
        (w.warnings.length > 1 ? ' +' + (w.warnings.length - 1) : '');
    parts.push(wx);
  } else if (state.weatherShortHtml) {
    parts.push('🌤 天氣資料暫時攞唔到');
  } else {
    parts.push('🌤 天氣載入中…');
  }
  const items = (state.disruptions || []).filter(d =>
    !d.id.startsWith('td-notice-'));
  if (items.length)
    parts.push(items.some(d => d.severity >= 2)
      ? '⛔ 嚴重提示'
      : '⚠️ ' + items.length + ' 則提示');
  if (stanleyMarketNotice()) parts.push(STANLEY_SUMMARY);
  if (state.festivalText && !xmas)
    parts.push(newYear
      ? (new Date().getMonth() === 11 ? '🎆 除夕安排' : '🎆 新年安排')
      : '🎄 聖誕安排');
  return parts;
}
function renderNoticeSummary() {
  const text = $('#notice-summary-text');
  const btn = $('#notice-summary');
  const body = $('#notice-body');
  const toggle = $('#notice-toggle');
  if (!text || !btn || !body) return;
  text.textContent = noticeSummaryParts().join(' · ');
  body.classList.toggle('hidden', !state.noticeOpen);
  btn.setAttribute('aria-expanded', String(!!state.noticeOpen));
  if (toggle) toggle.textContent = state.noticeOpen ? '收起 ▴' : '展開 ▸';
  const items = (state.disruptions || []).filter(d =>
    !d.id.startsWith('td-notice-'));
  btn.classList.toggle('notice-severe',
    items.some(d => d.severity >= 2) ||
    severeWeatherItems(state.weather).length > 0);
  btn.classList.toggle('notice-amber',
    !btn.classList.contains('notice-severe') &&
    (items.length > 0 ||
     !!(state.weather && state.weather.warnings &&
        state.weather.warnings.length)));
}

/* Festival strip: full notice for now, or for the chosen planning
   time in 指定出發/到達 mode. Hidden outside the festival period
   (festivalBanner returns null). Shown inside the notice body. */
function renderFestivalStrip(ms) {
  const el = $('#festival-strip');
  if (!el) return;
  if (ms != null) state.festivalMs = ms;
  const atMs = state.festivalMs == null ? Date.now() : state.festivalMs;
  const text = festivalBanner(atMs);
  const stanley = stanleyMarketNotice(atMs);
  state.festivalText = text || '';
  el.classList.toggle('hidden', !text && !stanley);
  el.innerHTML = (text ? '<span class="banner-full">' + esc(text) +
    ' <span class="festival-more">㩒入睇節日交通一頁 ›</span></span>' +
    '<button type="button" class="btn small festival-share-btn" ' +
    'data-fest-share="">🎉 分享節日卡</button>' : '') +
    (stanley ? '<span class="banner-full stanley-detail">' +
      esc(stanley.detail) + '</span>' : '');
  renderNoticeSummary();
}
function journeyTimedOpts() {
  if (state.jTimeMode === 'now') return null;
  const dateVal = $('#j-date').value, timeVal = $('#j-time').value;
  if (!dateVal || !timeVal) return null;
  const [y, mo, d] = dateVal.split('-').map(Number);
  const [h, mi] = timeVal.split(':').map(Number);
  if (!y || !mo || !d || isNaN(h) || isNaN(mi)) return null;
  return {
    mode: state.jTimeMode,
    atMs: new Date(y, mo - 1, d, h, mi).getTime()
  };
}
function journeyWhenText(ms) {
  const d = new Date(ms);
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  const holiday = isHolidayDate(d) ? '，公眾假期' : '';
  return (d.getMonth() + 1) + '月' + d.getDate() + '日（星期' + week +
    holiday + '）' + clockText(ms);
}
/* v2.52: website-only add-to-home prompt listens for this; the
   Android app has no listener, so nothing shows there. */
function notifySearchSuccess() {
  try { window.dispatchEvent(new CustomEvent('hk:search-success')); }
  catch (e) {}
}
/* v2.98: 米試用常去地點，㩒落目的地想自動跳落下面方法。
   Explicit searches (destination tap / 搜尋搭法 / saved journey)
   scroll to the results once rendered; filter, priority, mode-pref
   and live-ETA re-renders never yank the scroll. */
function scrollToJourneyResults() {
  const box = $('#j-results');
  if (!box || !box.scrollIntoView) return;
  const reduced = typeof window !== 'undefined' && window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bar = $('#appbar');
  if (bar && bar.offsetHeight)
    box.style.scrollMarginTop = (bar.offsetHeight + 8) + 'px';
  const go = () => box.scrollIntoView(
    { behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  if (typeof requestAnimationFrame === 'function')
    requestAnimationFrame(() => requestAnimationFrame(go));
  else setTimeout(go, 0);
}
function scrollJourneyStatus() {
  const el = $('#j-status');
  if (!el || !el.scrollIntoView) return;
  const reduced = typeof window !== 'undefined' && window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bar = $('#appbar');
  if (bar && bar.offsetHeight)
    el.style.scrollMarginTop = (bar.offsetHeight + 8) + 'px';
  el.scrollIntoView(
    { behavior: reduced ? 'auto' : 'smooth', block: 'center' });
}
async function renderJourney(opts) {
  const wantScroll = !!(opts && opts.scroll);
  await ensureJourneyDatasets();
  const status = $('#j-status'), box = $('#j-results');
  status.textContent = '搵緊地點…';
  const qFrom = $('#j-from').value.trim(), qTo = $('#j-to').value.trim();
  const [fromRes, toRes] = await Promise.all([
    resolveField($('#j-from'), state.jFrom),
    resolveField($('#j-to'), state.jTo)
  ]);
  if ($('#j-from').value.trim() !== qFrom ||
      $('#j-to').value.trim() !== qTo) {
    // Edited while resolving: don't clobber the newer text/results.
    status.textContent = '地點改咗，㩒「查搭法」用新地點再查。';
    return;
  }
  if (fromRes.choices) {
    status.textContent = '起點「' + fromRes.query + '」有幾個相似地點，請㩒一個：';
    renderSuggestBox($('#j-from'), $('#j-from-suggest'), fromRes.choices, h => {
      state.jFrom = h; renderJourney({ scroll: wantScroll });
    });
    $('#j-from').scrollIntoView({ block: 'center' });
    return;
  }
  if (toRes.choices) {
    if (fromRes.place) state.jFrom = fromRes.place;
    status.textContent = '目的地「' + toRes.query + '」有幾個相似地點，請㩒一個：';
    renderSuggestBox($('#j-to'), $('#j-to-suggest'), toRes.choices, h => {
      state.jTo = h; renderJourney({ scroll: wantScroll });
    });
    $('#j-to').scrollIntoView({ block: 'center' });
    return;
  }
  if (!fromRes.place) { status.textContent = notFoundText(fromRes, '起點'); if (wantScroll) scrollJourneyStatus(); return; }
  if (!toRes.place) {
    state.jFrom = fromRes.place;
    status.textContent = notFoundText(toRes, '目的地');
    if (wantScroll) scrollJourneyStatus();
    return;
  }
  const from = fromRes.place, to = toRes.place;
  state.jFrom = from; state.jTo = to;
  // Remember successfully used places for one-tap reuse
  // (device-only; "我嘅位置"/GPS is never recorded).
  savePlaceHistory(to);
  savePlaceHistory(from);
  $('#j-from').value = from.name; $('#j-to').value = to.name;
  const timed = journeyTimedOpts();
  if (state.jTimeMode !== 'now' && !timed) {
    status.textContent = '請揀日期同時間（今日起計 7 日內）。';
    if (wantScroll) scrollJourneyStatus();
    return;
  }
  renderFestivalStrip(timed ? timed.atMs : Date.now());
  state.jSearched = true;
  status.textContent = '計緊搭法…';
  await new Promise(r => setTimeout(r, 30));
  const options = planJourneyDiverse(from, to, state.modes.journey,
    timed ? { timed, maxResults: 30 } : { maxResults: 30 });
  if (!options.length) {
    status.textContent = '';
    box.innerHTML = '<div class="empty">' +
      (timed
        ? '呢個時間搵唔到直達或者轉一次車嘅搭法，<br>可能已經收車或者未開車。試吓改第二個時間，'
        : '搵唔到直達或者轉一次車嘅搭法。<br>試吓揀近啲嘅站名做起點／目的地，') +
      '或者用 Google 地圖睇。<br><br>' +
      '<button class="btn primary" id="j-gmaps">用 Google 地圖睇路線</button></div>';
    $('#j-gmaps').addEventListener('click', () => openUrl(mapsTransitUrl(from, to)));
    if (wantScroll) scrollToJourneyResults();
    return;
  }
  if (timed) {
    const when = journeyWhenText(timed.atMs);
    status.textContent = from.name + ' → ' + to.name + '（' + (timed.mode === 'arrive'
        ? '指定 ' + when + ' 前到達'
        : '指定 ' + when + ' 出發') +
      '；按班次頻率估計，唔係確實開車時間）';
  } else {
    status.textContent = from.name + ' → ' + to.name +
      '（時間係估計，等車時間會更新做即時）';
  }
  state.jOptions = options;
  state.jFromPlace = from; state.jToPlace = to; state.jTimed = timed;
  state.jMapSel = 0;
  state.recents = addRecent(state.recents,
    { at: Date.now(),
      from: { name: from.name, nameEn: from.nameEn || '',
              subEn: from.subEn || '', lat: from.lat, lng: from.lng },
      to: { name: to.name, nameEn: to.nameEn || '',
            subEn: to.subEn || '', lat: to.lat, lng: to.lng } });
  registerPlaceNames(from); registerPlaceNames(to);
  saveSettings();
  renderSavedBox();
  renderJourneyResults();
  notifySearchSuccess();
  if (wantScroll) scrollToJourneyResults();
}

function fareLineHtml(option) {
  if (option._walkOnly)
    return '<div class="fare-line">💰 車費：免費步行（唔使搭車）</div>';
  const f = option._fare || (option._fare = optionFare(option, state.fareType));
  const typeName = (FARE_TYPES.find(t => t.key === state.fareType) || {}).name;
  const comps = f.components || f.legs;
  if (!f.known) {
    const knownPart = comps.filter(Boolean)
      .map(l => fareText(l.fare)).join(' + ');
    return '<div class="fare-line">💰 車費（' + esc(typeName) + '）：' +
      '<span class="fare-unknown">車費資料暫缺' +
      (knownPart ? '（已知部分 ' + knownPart + '）' : '') +
      '</span></div>';
  }
  const parts = comps.map(l => '<span class="nowrap">' + fareText(l.fare) + '</span>').join(' + ');
  return '<div class="fare-line">💰 車費（' + esc(typeName) + '）：' +
    (comps.length > 1 ? parts + ' ' : '') +
    (f.discount
      ? '− 轉乘優惠 ' + fareText(f.discount.discount) + '（' +
        esc(f.discount.note) + '）' : '') +
    ' = <span class="fare-total nowrap">' + fareText(f.total) + '</span></div>';
}
function disruptionHtml(option) {
  const d = option._disruption ||
    (option._disruption = optionDisruption(option, state.disruptions));
  option.disruptionSeverity = d.severity;
  if (!d.items.length) return '';
  const severe = d.severity >= 2;
  return '<details class="disruption-box' + (severe ? '' : ' amber') + '">' +
    '<summary>' + (severe ? '⛔ 受事故影響（參考）' : '⚠️ 服務提示（參考）') +
    '（' + d.items.length + ' 則，㩒嚟睇）</summary>' +
    d.items.map(x =>
      '<p><b>' + esc(x.title) + '</b>' +
      (x.detail ? '<br>' + esc(x.detail) : '') +
      '<br><span class="traffic-note">資料：' + esc(x.source) +
      (x.at ? ' · ' + esc(x.at) : '') + '</span></p>').join('') +
    '</details>';
}
function renderJourneyResults() {
  const box = $('#j-results');
  const options = state.jOptions;
  if (!options || !options.length) return;
  const from = state.jFromPlace, to = state.jToPlace, timed = state.jTimed;
  options.forEach(o => {
    o._fare = optionFare(o, state.fareType);
    o._disruption = optionDisruption(o, state.disruptions);
    o.disruptionSeverity = o._disruption.severity;
  });
  const raining = rainActive(state.weather, localWeather()) &&
    store.get('rainBoost') !== '0';
  const accessMode = accessModeOn();
  const nightMode = nightSafetyOn();
  let ranked = demoteNoServiceNow(applyModePref(raining
    ? rainBoostSort(sortOptions(options, state.sortMode, state.fareType))
    : sortOptions(options, state.sortMode, state.fareType), state.jModePref));
  if (accessMode) ranked = accessibleSort(ranked);
  const orderOpts = { sortMode: state.sortMode,
    fareType: state.fareType, pref: state.jModePref, raining,
    accessMode, nightMode };
  if (nightMode) markNightPicks(ranked);
  /* v3.07: live re-sort must not yank the reader — remember which
     cards are expanded, which is selected and where the page is
     scrolled, then restore after the re-render. Only when this
     is the same pool re-rendering (live/filter/priority), never
     a fresh search. */
  const prevShown = state.jShown || [];
  const expandedOpts = new Set();
  box.querySelectorAll('[data-j-card]').forEach((card, i) => {
    const d = card.querySelector('.j-detail');
    if (d && !d.classList.contains('hidden') && prevShown[i])
      expandedOpts.add(prevShown[i]);
  });
  const prevSelOpt = prevShown[state.jMapSel];
  const prevScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
  let sorted, hiddenNoLive = 0;
  const liveReady = !timed && state.jLiveCheckedFor === options;
  if (liveReady) {
    const sel = prioritizeLiveOptions(ranked, 12, orderOpts);
    sorted = sel.shown; hiddenNoLive = sel.hiddenNoLive;
    if (state.jModePref === 'all' && sorted.length &&
        !sorted.some(optionHasMtr)) {
      const mtr = ranked.find(o => optionHasMtr(o) &&
        o._liveFirst !== false &&
        o.total <= Math.min(...ranked.map(x => x.total)) + 20);
      if (mtr && !sorted.includes(mtr)) {
        for (let i = sorted.length - 1; i >= 1; i--) {
          if (sorted[i]._fastestDirect) continue;
          sorted[i] = mtr; break;
        }
        sorted = orderShownOptions(sorted, orderOpts);
      }
    }
  } else {
    sorted = ensureJourneyDiversity(ranked, 12,
      state.jModePref === 'all', orderOpts);
  }
  state.jShown = sorted;
  state.jMapSel = prevSelOpt && sorted.includes(prevSelOpt)
    ? sorted.indexOf(prevSelOpt) : 0;
  const samePool = prevShown.some(o => sorted.includes(o));
  const sortName = (SORT_MODES.find(m => m.key === state.sortMode) || {}).name;
  destroyJourneyMap('journey');
  box.innerHTML =
    modePrefChipsHtml() +
    '<p class="hint" style="margin:2px 2px 10px">按「' + esc(sortName) +
    '」排序，顯示 ' + sorted.length + ' 個搭法' +
    (state.sortMode === 'cheap'
      ? '；車費資料暫缺嘅搭法會排最後，唔會當 $0' : '') +
    (state.sortMode === 'access'
      ? '；♿ 巴士＝低地台可上輪椅，港鐵＝站有無障礙出入口，車站路面資料不詳' : '') +
    (accessMode
      ? '。♿ 無障礙模式開咗：優先無障礙出入口／低地台巴士，小巴同未確認無障礙嘅站排後啲（唔會收埋）；資料不詳唔等於上唔到' : '') +
    (sorted.length === 1 && sorted[0]._walkOnly
      ? '。目的地好近，步行就到，唔使搭車'
      : !timed && liveReady
      ? (hiddenNoLive
          ? '。已收起 ' + hiddenNoLive + ' 個暫無即時班次嘅搭法；最快直達會保留並標明'
          : '。按總時間由短至長排；暫無即時班次會標明，唔會扮有車')
      : '') +
    '</p>' +
    nightBannerHtml() +
    (stanleyJourneyWarning(to, timed ? timed.atMs : Date.now())
      ? '<div class="stanley-banner">' +
        esc(stanleyJourneyWarning(to, timed ? timed.atMs : Date.now())) +
        '</div>' : '') +
    (raining ? '<div class="rain-banner">' + T('rainPick') +
      '（天文台有雨／暴雨警告，搭法按少步行＋港鐵優先排；' +
      '可以喺設定關閉）</div>' : '') +
    sorted.map((o, idx) =>
    '<div class="result-card static" data-j-card="' + idx + '">' +
    journeySummaryHtml(o, timed) +
    '<div class="j-detail hidden">' +
    (accessMode || state.sortMode === 'access'
      ? '<div class="access-line">' + esc(accessMode
          ? optionAccessInfo(o).label : stepFreeInfo(o).label) +
        '</div>'
      : '') +
    journeyStepsHtml(o, from, to, timed) +
    '<div class="j-ref"><div class="j-ref-label">' +
    'ℹ️ 參考資料（唔係步驟）</div>' + fareLineHtml(o) +
    disruptionHtml(o) +
    '<p class="hint wc-legend">' + esc(WHEELCHAIR_LEGEND) + '</p>' +
    '<div class="traffic-box" data-traffic="' + idx + '">' +
    '<span class="traffic-loading">🚗 攞緊路面交通…</span></div></div>' +
    '<div class="action-row">' +
    '<button class="btn small" data-opt-map="' + idx + '">🗺 地圖睇路線</button>' +
    (o._walkOnly ? '' :
      '<button class="btn small" data-opt-leave="' + idx + '">🔔 出門提醒</button>') +
    o.legs.map((leg, li) =>
      '<button class="btn small" data-opt-getoff="' + idx + ':' + li +
      '">🔔 ' + esc(routeCode(leg.route)) + ' 落車提醒</button>').join('') +
    '<button class="btn small" data-opt-favjourney="' + idx + '">⭐ 收藏行程</button>' +
    '<button class="btn small" data-opt-share="' + idx + '">' + T('share') +
    '</button>' +
    '<button class="btn small" data-opt-locshare="' + idx +
    '">📍 分享我而家位置俾家人</button>' +
    '<button class="btn small" data-opt-triplog="' + idx +
    '">🧾 搭咗呢程，記低車費</button>' +
    '<a class="map-link" href="#" data-j-map="' + idx +
    '" style="align-self:center">喺 Google 地圖開呢程 ›</a></div>' +
    '<p class="hint">Google 地圖路線由 Google 決定，可能同上面搭法唔同。</p>' +
    '<p class="hint" data-opt-note="' + idx + '"></p></div></div>'
  ).join('') +
    journeyMapPanelHtml('journey', sorted, state.jMapSel);
  wireModePrefChips(box, renderJourneyResults);
  wireNightBanner(box, renderJourneyResults);
  wireJourneyMapPanel(box, 'journey', sorted, from, to,
    () => state.jMapSel, i => { state.jMapSel = i; }, 'data-j-card');
  const note = (idx, text) => {
    const el = box.querySelector('[data-opt-note="' + idx + '"]');
    if (el) el.textContent = text;
  };
  box.querySelectorAll('[data-j-map]').forEach(a =>
    a.addEventListener('click', e => {
      e.preventDefault();
      const opt = sorted[Number(a.dataset.jMap)];
      openUrl(opt && opt._walkOnly ? googleWalkUrl(from, to)
        : mapsTransitUrl(from, to, opt));
    }));
  box.querySelectorAll('[data-opt-share]').forEach(b =>
    b.addEventListener('click', () =>
      shareJourney(from, to, sorted[Number(b.dataset.optShare)])));
  box.querySelectorAll('[data-opt-locshare]').forEach(b =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.optLocshare);
      shareMyLocation(from, to, sorted[i], t => note(i, t));
    }));
  box.querySelectorAll('[data-opt-triplog]').forEach(b =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.optTriplog);
      recordTrip(from, to, sorted[i], t => note(i, t));
    }));
  box.querySelectorAll('[data-opt-map]').forEach(b =>
    b.addEventListener('click', () => {
      const opt = sorted[Number(b.dataset.optMap)];
      if (googleMapsOpen())
        openUrl(opt && opt._walkOnly ? googleWalkUrl(from, to)
          : mapsTransitUrl(from, to, opt));
      else openJourneyMap(opt, from, to);
    }));
  box.querySelectorAll('[data-opt-favjourney]').forEach(b =>
    b.addEventListener('click', () => {
      const entry = {
        from: { name: from.name, nameEn: from.nameEn || '',
                subEn: from.subEn || '', lat: from.lat, lng: from.lng },
        to: { name: to.name, nameEn: to.nameEn || '',
              subEn: to.subEn || '', lat: to.lat, lng: to.lng }
      };
      const before = state.favJourneys.length;
      state.favJourneys = toggleFavJourney(state.favJourneys, entry);
      saveSettings();
      renderSavedBox();
      note(Number(b.dataset.optFavjourney),
        state.favJourneys.length > before
          ? '已收藏呢個行程，喺上面「常用行程」或者「收藏」分頁一㩒就查到。'
          : '已取消收藏呢個行程。');
    }));
  box.querySelectorAll('[data-opt-leave]').forEach(b =>
    b.addEventListener('click', async () => {
      const idx = Number(b.dataset.optLeave);
      const o = sorted[idx];
      let departMs;
      if (timed) {
        departMs = o.departMs;
      } else {
        // Now-mode: next bus at boarding stop minus walk to stop.
        const leg = o.legs[0];
        const etas = (leg === o.legs[0] && o._firstEtas !== undefined)
        ? o._firstEtas : await fetchEta(leg.route, leg.boardStop, leg.boardPos);
        const mins = etas && etas.length && etas[0].mins != null
          ? etas[0].mins : leg.waitMin;
        departMs = Date.now() + mins * 60000 -
          walkMinutes(o.walk1) * 60000;
      }
      const at = leaveReminderAt(departMs, state.leadMin, Date.now());
      if (!at) {
        note(idx, '就快要出門喇（預計 ' + clockText(departMs) +
          ' 出發），嚟唔切提早 ' + state.leadMin + ' 分鐘提醒。');
        return;
      }
      const res = await scheduleReminder(
        'leave-' + Date.now(), at,
        '🔔 出門喇：' + from.name + ' → ' + to.name,
        '預計 ' + clockText(departMs) + ' 出發，搭 ' +
        o.legs.map(l => routeCode(l.route)).join(' 轉 ') +
        '，全程約 ' + Math.round(o.total) + ' 分鐘。');
      note(idx, reminderResultText(res, at, '出門'));
    }));
  box.querySelectorAll('[data-opt-getoff]').forEach(b =>
    b.addEventListener('click', async () => {
      const [idx, li] = b.dataset.optGetoff.split(':').map(Number);
      const leg = sorted[idx].legs[li];
      state.getOffCtx = { from, to, option: sorted[idx], leg };
      const stops = routeStops(leg.route);
      const prevPos = leg.alightPos - 1;
      await ensureNotifPermission(); // best-effort on web
      const loc = await requestLocation();
      if (!loc || loc.lat == null) {
        note(idx, '未俾位置權限或者偵測唔到位置，開唔到落車提醒。');
        return;
      }
      const webWatch = startGetOffWatch(leg);
      if (!bridge || !bridge.startGetOff) {
        note(idx, webWatch
          ? '落車提醒已開啟（網頁版要保持頁面開住）：就到「' +
            stopName(leg.alightStop) + '」會全屏提示加震機。'
          : '呢部裝置唔支援位置追蹤，開唔到落車提醒。');
        return;
      }
      const payload = {
        lat: stopLat(leg.alightStop), lng: stopLng(leg.alightStop),
        name: stopName(leg.alightStop),
        route: routeCode(leg.route) + ' 往' + routeDest(leg.route)
      };
      if (prevPos > leg.boardPos && stopLat(stops[prevPos]) != null) {
        payload.prevLat = stopLat(stops[prevPos]);
        payload.prevLng = stopLng(stops[prevPos]);
        payload.prevName = stopName(stops[prevPos]);
      }
      const res = bridge.startGetOff(JSON.stringify(payload));
      note(idx, res === 'started'
        ? '落車提醒已開啟：就到「' + stopName(leg.alightStop) +
          '」會震機通知你。通知欄可以隨時停止；位置只會喺提醒期間使用。'
        : '開唔到落車提醒，請再試。');
    }));
  if (samePool && expandedOpts.size) {
    box.querySelectorAll('[data-j-card]').forEach((card, i) => {
      if (!expandedOpts.has(sorted[i])) return;
      const d = card.querySelector('.j-detail');
      if (d) d.classList.remove('hidden');
      const btn = card.querySelector('[data-j-expand]');
      if (btn) {
        btn.setAttribute('aria-expanded', 'true');
        const label = btn.querySelector('.j-expand-label');
        if (label) label.textContent = '收起教學 ▴';
      }
    });
  }
  if (samePool && typeof window !== 'undefined' && window.scrollTo &&
      Math.abs((window.scrollY || 0) - prevScrollY) > 1)
    window.scrollTo(0, prevScrollY);
  updateJourneyTraffic(sorted, timed);
  if (timed) return;
  if (state.jLiveCheckedFor !== options && !state.jLiveChecking) {
    state.jLiveChecking = true;
    const optsAtStart = options;
    checkFirstLegLive(liveCheckPool(ranked, 18)).then(() => {
      state.jLiveChecking = false;
      if (state.jOptions !== optsAtStart) return;
      state.jLiveCheckedFor = optsAtStart;
      renderJourneyResults();
    }).catch(() => { state.jLiveChecking = false; });
  }
  sorted.forEach(o => {
    o.legs.forEach(async leg => {
      const etas = (leg === o.legs[0] && o._firstEtas !== undefined)
        ? o._firstEtas : await fetchEta(leg.route, leg.boardStop, leg.boardPos);
      if (leg === o.legs[0]) updateSummaryNext(box, leg, etas);
      const el = box.querySelector('[data-j-eta="' + leg.route + ':' +
        leg.boardStop + ':' + leg.boardPos + '"]');
      if (el && etas && etas.length && etas[0].mins != null)
        el.innerHTML = etaChipsPairHtml(etas);
      else if (el)
        el.innerHTML = '<span class="eta-chip none">暫時冇即時班次，唔代表而家有車；等車約 ' +
          leg.waitMin + ' 分鐘（估計）</span>';
    });
  });
}


/* Web get-off alert: watchPosition while page stays open. */
let webGetOffWatch = null;
function startWebGetOff(leg, idx, note) {
  if (!navigator.geolocation) {
    note(idx, '呢個瀏覽器唔支援定位，開唔到落車提醒。');
    return;
  }
  if (webGetOffWatch != null) {
    navigator.geolocation.clearWatch(webGetOffWatch);
    webGetOffWatch = null;
  }
  const aLat = stopLat(leg.alightStop), aLng = stopLng(leg.alightStop);
  const name = stopName(leg.alightStop);
  let fired = false;
  webGetOffWatch = navigator.geolocation.watchPosition(p => {
    if (fired) return;
    const d = haversine(p.coords.latitude, p.coords.longitude, aLat, aLng);
    if (d <= 700) {
      fired = true;
      navigator.geolocation.clearWatch(webGetOffWatch);
      webGetOffWatch = null;
      fireWebReminder({ id: 'getoff-' + Date.now(), at: Date.now(),
        title: '🔔 就到喇，準備落車：' + name,
        body: routeCode(leg.route) + ' 往' + routeDest(leg.route) +
          '，距離落車站約 ' + Math.round(d) + ' 米。' });
    }
  }, () => {}, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
  note(idx, '落車提醒已開啟（網站版）：保持呢個頁面開住，就到「' + name +
    '」約 700 米內會震機提示你。閂咗頁面或者鎖屏太耐可能會停，唔好完全依賴；位置只會喺提醒期間使用，唔會儲存。');
}

/* --- 路面交通（運輸署即時數據） --- */
const TRAFFIC_LABEL = {
  smooth: '🟢 暢順', slow: '🟡 緩慢', congested: '🔴 擠塞',
  nodata: '⚪ 暫時冇車速資料', mtr: '🚇 港鐵不受路面交通影響'
};
async function loadTrafficData() {
  if (state.traffic && Date.now() - state.trafficAt < 180000)
    return state.traffic;
  const [speedXml, jtiXml, newsXml] = await Promise.all([
    httpGetText(TRAFFIC_URLS.speeds, 180000),
    httpGetText(TRAFFIC_URLS.jti, 180000),
    httpGetText(TRAFFIC_URLS.news, 180000)
  ]);
  if (!speedXml && !jtiXml && !newsXml) return null;
  const speeds = parseSegmentSpeeds(speedXml);
  state.traffic = {
    speeds: speeds.speeds, speedAt: speeds.at,
    jti: parseJourneyTimes(jtiXml),
    incidents: parseTrafficNews(newsXml)
  };
  state.trafficAt = Date.now();
  return state.traffic;
}
function trafficLegDetailHtml(leg, sum) {
  const code = routeCode(leg.route);
  if (sum.status === 'mtr')
    return '<div class="traffic-leg"><b>' + esc(code) + '</b>：港鐵不受路面交通影響</div>';
  let h = '<div class="traffic-leg"><b>' + esc(code) + ' 往 ' +
    esc(routeDest(leg.route)) + '</b>：' + TRAFFIC_LABEL[sum.status];
  if (sum.status === 'nodata') {
    h += '（呢段路附近冇足夠主要幹道車速探測，唔代表暢順）';
  } else {
    h += '，主要幹道平均車速約 ' + Math.round(sum.avgSpeed) + ' 公里／小時' +
      '（配對到約 ' + Math.round(sum.coverage * 100) + '% 路段）';
    if (sum.slowest && sum.slowest.length)
      h += '<br>最慢路段：' + sum.slowest.map(x =>
        esc(x.name) + ' 約 ' + Math.round(x.speed) + ' 公里／小時').join('；');
  }
  (sum.tunnels || []).forEach(t => {
    h += '<br>🚇 ' + esc(t.name) + '方向行車時間顯示：約 ' +
      (t.min === t.max ? t.min : t.min + '–' + t.max) + ' 分鐘';
  });
  return h + '</div>';
}
function trafficOptionHtml(option, traffic, timed) {
  if (option._walkOnly)
    return '<div class="traffic-compact">🚗 路面交通（參考）：' +
      '步行唔受路面交通影響</div>';
  const sum = summariseOptionTraffic(option, traffic);
  const roadLegs = sum.legs.filter(l => l.status !== 'mtr');
  let compact;
  if (!roadLegs.length) {
    compact = '🚗 路面交通（參考）：全程港鐵，不受路面交通影響';
  } else if (sum.status === 'nodata') {
    compact = '🚗 路面交通（參考）：⚪ 暫時冇呢段路嘅即時車速資料';
  } else {
    const slowest = roadLegs.flatMap(l => l.slowest || [])
      .sort((a, b) => a.speed - b.speed)[0];
    compact = '🚗 路面交通（參考）：' + TRAFFIC_LABEL[sum.status] +
      (slowest && sum.status !== 'smooth'
        ? '，最慢 ' + esc(slowest.name) + ' 約 ' +
          Math.round(slowest.speed) + ' 公里／小時'
        : slowest
          ? '，最慢路段 ' + esc(slowest.name) + ' 約 ' +
            Math.round(slowest.speed) + ' 公里／小時'
          : '');
  }
  if (sum.incidents.length)
    compact += ' · ⚠️ ' + sum.incidents.length + ' 宗相關交通消息';
  const incHtml = sum.incidents.map(inc =>
    '<div class="traffic-incident">⚠️ ' + esc(inc.heading || '交通消息') +
    (inc.location ? '：' + esc(inc.location) : '') +
    (inc.direction ? '（' + esc(inc.direction) + '）' : '') +
    (inc.at ? ' · ' + esc(inc.at) + ' 公佈' : '') +
    (inc.content ? '<br>' + esc(inc.content) : '') + '</div>').join('');
  return '<div class="traffic-compact">' + compact + '</div>' +
    '<details class="traffic-details"><summary>路段交通詳情</summary>' +
    (timed
      ? '<div class="traffic-note">以下係而家嘅路面情況，只供參考，' +
        '唔係你所揀時間嘅預測。</div>'
      : '') +
    option.legs.map((leg, i) => trafficLegDetailHtml(leg, sum.legs[i])).join('') +
    incHtml +
    '<div class="traffic-note">資料：運輸署主要幹道車速／行車時間顯示／' +
    '特別交通消息' + (traffic.speedAt ? '（車速 ' + traffic.speedAt + ' 更新）' : '') +
    '。路段配對按車站位置估計，唔係巴士實際行車路線；' +
    '冇探測器嘅街道唔包括。</div></details>';
}
async function updateJourneyTraffic(options, timed) {
  state.jTrafficCtx = { options, timed: !!timed };
  const traffic = await loadTrafficData();
  const box = $('#j-results');
  if (!box || !state.jTrafficCtx || state.jTrafficCtx.options !== options)
    return;
  options.forEach((o, idx) => {
    const el = box.querySelector('[data-traffic="' + idx + '"]');
    if (!el) return;
    el.innerHTML = traffic
      ? trafficOptionHtml(o, traffic, timed)
      : '<span class="traffic-loading">🚗 暫時攞唔到路面交通資料</span>';
  });
  clearInterval(state.trafficTimer);
  state.trafficTimer = setInterval(() => {
    if (state.jSearched && state.jTrafficCtx)
      updateJourneyTraffic(state.jTrafficCtx.options, state.jTrafficCtx.timed);
  }, 180000);
}
async function updateDetailTraffic(routeIdx, boardPos, alightPos) {
  const el = $('#detail-traffic');
  if (!el) return;
  if (routeMode(routeIdx) === 3) {
    el.innerHTML = '🚗 路面交通：港鐵不受路面交通影響';
    return;
  }
  const traffic = await loadTrafficData();
  if (!el.isConnected || state.detailRoute !== routeIdx) return;
  if (!traffic) {
    el.innerHTML = '🚗 路面交通：暫時攞唔到資料';
    return;
  }
  const stops = routeStops(routeIdx);
  const leg = {
    route: routeIdx,
    boardStop: stops[boardPos != null ? boardPos : 0],
    boardPos: boardPos != null ? boardPos : 0,
    alightStop: stops[alightPos != null ? alightPos : stops.length - 1],
    alightPos: alightPos != null ? alightPos : stops.length - 1
  };
  const sum = summariseLegTraffic(leg, traffic);
  el.innerHTML = '🚗 而家路面交通：' + TRAFFIC_LABEL[sum.status] +
    (sum.status !== 'nodata'
      ? '，主要幹道平均車速約 ' + Math.round(sum.avgSpeed) + ' 公里／小時' +
        ((sum.slowest || []).length
          ? '；最慢 ' + sum.slowest.map(x => esc(x.name) + ' 約 ' +
            Math.round(x.speed) + ' 公里／小時').join('；')
          : '')
      : '（附近冇足夠主要幹道車速探測，唔代表暢順）') +
    (sum.incidents.length
      ? '<br>⚠️ ' + sum.incidents.map(inc =>
          esc(inc.heading || '交通消息') +
          (inc.location ? '：' + esc(inc.location) : '')).join('；')
      : '') +
    '<br><span class="traffic-note">運輸署' +
    (traffic.speedAt ? ' ' + traffic.speedAt + ' 更新' : '') +
    '，路段配對為估計</span>';
}

/* --- 地圖模式 (Leaflet bundled; Lands Department basemap tiles) --- */
/* v3.25: basemap tiles. OpenStreetMap default per OSM tile usage
   policy: normal browsing only, no bulk/offline scraping, proper
   attribution shown. Lands Department optional + automatic
   fallback when OSM tiles fail. */
const MAP_TILES = {
  osm: {
    base: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    label: null, maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
  },
  landsd: {
    base: 'https://mapapi.hkmapservice.gov.hk/gs/api/v1.0.0/xyz/basemap/WGS84/{z}/{x}/{y}.png',
    label: 'https://mapapi.hkmapservice.gov.hk/gs/api/v1.0.0/xyz/label/hk/tc/WGS84/{z}/{x}/{y}.png',
    maxZoom: 20,
    attribution: '© Map information from Lands Department'
  }
};
/* v3.24: unified in-app map layer. Every in-app map (route detail,
   walking inline + popup, nearby/station overlay, journey) is built
   through createBaseMap + M.* descriptors, so the basemap provider
   is decided in one place: Amap JS API when AMAP_CONFIG has a key
   (coordinates converted WGS84 -> GCJ-02, Amap logo/attribution
   built in), otherwise Leaflet + Lands Department tiles exactly as
   before. Any Amap load failure falls back to Lands Department. */
let amapLoadPromise = null;
function ensureAmap() {
  if (!amapConfigured()) return Promise.resolve(false);
  if (typeof window !== 'undefined' && window.AMap) return Promise.resolve(true);
  if (amapLoadPromise) return amapLoadPromise;
  amapLoadPromise = new Promise(resolve => {
    const timer = setTimeout(() => resolve(false), 8000);
    window._AMapSecurityConfig = { securityJsCode: AMAP_CONFIG.securityJsCode };
    const sc = document.createElement('script');
    sc.src = 'https://webapi.amap.com/maps?v=2.0&key=' +
      encodeURIComponent(AMAP_CONFIG.key);
    sc.onload = () => { clearTimeout(timer); resolve(!!window.AMap); };
    sc.onerror = () => { clearTimeout(timer); resolve(false); };
    document.head.appendChild(sc);
  });
  return amapLoadPromise;
}
const toGcj = ll => AMAP_CONFIG.convertCoords
  ? wgs84ToGcj02(ll[0], ll[1]) : [ll[0], ll[1]];
function mapDescriptor(kind, latlng, opts) {
  return {
    kind, latlng, opts: opts || {}, popup: null, tooltip: null,
    tooltipOpts: {}, handlers: {}, _real: null, _label: null,
    _el: null, _parent: null, children: kind === 'group' ? [] : null,
    bindPopup(html) { this.popup = html; return this; },
    bindTooltip(html, o) { this.tooltip = html; this.tooltipOpts = o || {}; return this; },
    on(ev, fn) { this.handlers[ev] = fn; return this; },
    getLatLng() { return { lat: this.latlng[0], lng: this.latlng[1] }; },
    getElement() { return this._el; },
    openTooltip() { if (this._showTip) this._showTip(); },
    addTo(target) { materializeDescriptor(this, target); return this; },
    clearLayers() {
      if (this._leafGroup) this._leafGroup.clearLayers();
      (this.children || []).slice().forEach(c => removeDescriptor(c));
      this.children = [];
    }
  };
}
const M = {
  circleMarker: (ll, o) => mapDescriptor('circleMarker', ll, o),
  circle: (ll, o) => mapDescriptor('circle', ll, o),
  polyline: (pts, o) => mapDescriptor('polyline', pts, o),
  marker: (ll, o) => mapDescriptor('marker', ll, o),
  divIcon: o => o,
  layerGroup: () => mapDescriptor('group', null, {})
};
function removeDescriptor(d) {
  if (d.kind === 'group') { d.clearLayers(); return; }
  if (!d._real) return;
  const parent = d._parent;
  try {
    if (parent && parent.provider === 'amap') {
      parent._map.remove(d._real);
      if (d._label) parent._map.remove(d._label);
    } else if (d._real.remove) d._real.remove();
  } catch (e) { /* already gone */ }
  d._real = null; d._label = null;
}
function materializeDescriptor(d, target) {
  if (d.kind === 'group') {
    d._parent = target;
    if (target.provider === 'leaflet' && !d._leafGroup)
      d._leafGroup = L.layerGroup().addTo(target._map);
    d.children.forEach(c => materializeDescriptor(c, target));
    return;
  }
  if (target && target.kind === 'group') d._groupTarget = target._leafGroup;
  const mapFacade = target && target.kind === 'group' ? target._parent : target;
  if (target && target.kind === 'group' && !target.children.includes(d))
    target.children.push(d);
  if (!mapFacade || d._real) return;
  d._parent = mapFacade;
  if (mapFacade.provider === 'amap') materializeAmap(d, mapFacade);
  else materializeLeaflet(d, mapFacade);
}
function materializeLeaflet(d, mapFacade) {
  const layer = d._groupTarget || mapFacade._map;
  let real;
  if (d.kind === 'circleMarker') real = L.circleMarker(d.latlng, d.opts);
  else if (d.kind === 'circle') real = L.circle(d.latlng, d.opts);
  else if (d.kind === 'polyline') real = L.polyline(d.latlng, d.opts);
  else if (d.kind === 'marker')
    real = L.marker(d.latlng, Object.assign({}, d.opts,
      { icon: L.divIcon(d.opts.icon || {}) }));
  if (d.popup) real.bindPopup(d.popup);
  if (d.tooltip) real.bindTooltip(d.tooltip, d.tooltipOpts);
  Object.keys(d.handlers).forEach(ev => real.on(ev, d.handlers[ev]));
  real.addTo(layer);
  d._real = real;
  d._el = real.getElement ? real.getElement() : null;
  d._showTip = () => { if (real.openTooltip) real.openTooltip(); };
  const origGetEl = d.getElement.bind(d);
  d.getElement = () => (real.getElement && real.getElement()) || origGetEl();
}
function materializeAmap(d, mapFacade) {
  const A = window.AMap, map = mapFacade._map, o = d.opts;
  let real = null;
  if (d.kind === 'circleMarker') {
    const [la, ln] = toGcj(d.latlng);
    real = new A.CircleMarker({
      center: [ln, la], radius: o.radius || 6,
      strokeColor: o.color || '#0369a1', strokeWeight: o.weight || 2,
      fillColor: o.fillColor || '#ffffff',
      fillOpacity: o.fillOpacity != null ? o.fillOpacity : 1,
      zIndex: 120
    });
  } else if (d.kind === 'circle') {
    const [la, ln] = toGcj(d.latlng);
    real = new A.Circle({
      center: [ln, la], radius: o.radius || 100,
      strokeColor: o.color || '#047857', strokeWeight: o.weight || 1,
      fillColor: o.fillColor || o.color || '#047857',
      fillOpacity: o.fillOpacity != null ? o.fillOpacity : 0.05
    });
  } else if (d.kind === 'polyline') {
    real = new A.Polyline({
      path: d.latlng.map(p => { const g = toGcj(p); return [g[1], g[0]]; }),
      strokeColor: o.color || '#0369a1', strokeWeight: o.weight || 4,
      strokeOpacity: o.opacity != null ? o.opacity : 0.9,
      strokeStyle: o.dashArray ? 'dashed' : 'solid',
      lineJoin: 'round', lineCap: 'round'
    });
  } else if (d.kind === 'marker') {
    const [la, ln] = toGcj(d.latlng);
    const icon = o.icon || {};
    const size = icon.iconSize || [24, 24];
    const wrap = document.createElement('div');
    wrap.className = icon.className || '';
    wrap.style.width = size[0] + 'px';
    wrap.style.height = size[1] + 'px';
    wrap.innerHTML = icon.html || '';
    d._el = wrap;
    real = new A.Marker({
      position: [ln, la], content: wrap, anchor: 'center',
      zIndex: 130 + (o.zIndexOffset ? Math.round(o.zIndexOffset / 100) : 0)
    });
  }
  if (!real) return;
  map.add(real);
  d._real = real;
  const showInfo = html => {
    const div = document.createElement('div');
    div.innerHTML = html;
    const info = new A.InfoWindow({ content: div, offset: new A.Pixel(0, -14) });
    const anchor = d.kind === 'polyline'
      ? toGcj(d.latlng[Math.floor(d.latlng.length / 2)]) : toGcj(d.latlng);
    info.open(map, [anchor[1], anchor[0]]);
    if (d.handlers.popupopen)
      d.handlers.popupopen({ popup: { getElement: () => div } });
  };
  if (d.tooltip && d.tooltipOpts.permanent && d.kind !== 'polyline') {
    const [la, ln] = toGcj(d.latlng);
    const tip = document.createElement('div');
    tip.className = 'amap-tip ' + (d.tooltipOpts.className || '');
    tip.innerHTML = d.tooltip;
    d._label = new A.Marker({
      position: [ln, la], content: tip, anchor: 'bottom-center',
      offset: new A.Pixel(0, -18), zIndex: 140
    });
    map.add(d._label);
  }
  d._showTip = () => { if (d.tooltip) showInfo(d.tooltip); };
  real.on('click', () => {
    if (d.handlers.click) d.handlers.click();
    else if (d.popup) showInfo(d.popup);
    else if (d.tooltip && !d.tooltipOpts.permanent) showInfo(d.tooltip);
    if (d.popup && d.handlers.click) showInfo(d.popup);
  });
}
function mapFacade(provider, el, rawMap) {
  return {
    provider, _map: rawMap, _el: el,
    getContainer() { return el; },
    invalidateSize() {
      if (provider === 'leaflet') rawMap.invalidateSize();
      else if (rawMap.resize) rawMap.resize();
    },
    fitBounds(pts, opts) {
      opts = opts || {};
      if (!pts || !pts.length) return;
      if (provider === 'leaflet') {
        rawMap.fitBounds(pts, opts);
        return;
      }
      const lats = pts.map(p => p[0]), lngs = pts.map(p => p[1]);
      const sw = toGcj([Math.min(...lats), Math.min(...lngs)]);
      const ne = toGcj([Math.max(...lats), Math.max(...lngs)]);
      rawMap.setBounds(new window.AMap.Bounds([sw[1], sw[0]], [ne[1], ne[0]]));
      if (opts.maxZoom && rawMap.getZoom() > opts.maxZoom)
        rawMap.setZoom(opts.maxZoom);
    },
    setView(ll, zoom) {
      if (!Array.isArray(ll)) ll = [ll.lat, ll.lng];
      if (provider === 'leaflet') { rawMap.setView(ll, zoom); return; }
      const g = toGcj(ll);
      rawMap.setZoomAndCenter(zoom || rawMap.getZoom(), [g[1], g[0]]);
    },
    panTo(ll) {
      if (!Array.isArray(ll)) ll = [ll.lat, ll.lng];
      if (provider === 'leaflet') { rawMap.panTo(ll); return; }
      const g = toGcj(ll);
      rawMap.panTo([g[1], g[0]]);
    },
    remove() {
      try {
        if (provider === 'leaflet') rawMap.remove();
        else rawMap.destroy();
      } catch (e) { /* already gone */ }
    }
  };
}
async function createBaseMap(el, opts, onTileError) {
  opts = opts || {};
  /* Amap dormant (needs mainland phone); OSM/LandsD Leaflet below */
  if (typeof L === 'undefined' && typeof ensureLeaflet === 'function')
    await ensureLeaflet();
  if (typeof L === 'undefined') return null;
  const raw = L.map(el, {
    zoomControl: opts.zoomControl !== false,
    scrollWheelZoom: opts.scrollWheelZoom !== false
  });
  const addTiles = provider => {
    const t = MAP_TILES[provider];
    const layers = [L.tileLayer(t.base, {
      minZoom: 10, maxZoom: t.maxZoom, attribution: t.attribution
    }).addTo(raw)];
    if (t.label) layers.push(L.tileLayer(t.label, {
      minZoom: 10, maxZoom: t.maxZoom, attribution: ''
    }).addTo(raw));
    return layers;
  };
  const addLandsLogo = () => {
    const logo = L.control({ position: 'bottomleft' });
    logo.onAdd = () => {
      const div = L.DomUtil.create('div', 'landsd-logo');
      div.innerHTML = '<img src="landsd-logo.jpg" alt="地政總署" ' +
        'style="height:' + (opts.logoHeight || 30) +
        'px;background:#fff;border-radius:4px;padding:2px">';
      return div;
    };
    logo.addTo(raw);
  };
  let provider = currentBasemap();
  let layers = addTiles(provider);
  if (provider === 'landsd') addLandsLogo();
  let tileErrors = 0, fellBack = false;
  layers[0].on('tileerror', () => {
    if (++tileErrors < 4) return;
    if (provider === 'osm' && !fellBack) {
      /* OSM tiles failing: fall back to Lands Department */
      fellBack = true;
      layers.forEach(l => raw.removeLayer(l));
      provider = 'landsd';
      layers = addTiles(provider);
      addLandsLogo();
      tileErrors = 0;
      layers[0].on('tileerror', () => {
        if (++tileErrors === 4 && onTileError) onTileError();
      });
    } else if (onTileError) onTileError();
  });
  return mapFacade('leaflet', el, raw);
}

function legColour(leg) {
  const mode = routeMode(leg.route);
  return mode === 3 ? mtrLineColour(routeCode(leg.route)).bg
    : MODE_COLOURS[mode];
}
async function ensureMap() {
  if (!state.mapObj) {
    state.mapObj = await createBaseMap(document.getElementById('map'),
      { zoomControl: true, logoHeight: 36 }, () => {
        $('#map-note').textContent =
          '地圖圖磚載入唔到（可能冇網絡），路線同車站標示仍然會顯示；' +
          '有網絡嗰陣重新開地圖就會有底圖。';
      });
    if (!state.mapObj) return null;
    state.mapLayer = M.layerGroup();
    state.mapLayer.addTo(state.mapObj);
  }
  return state.mapObj;
}
let mapOverlayGoogleUrl = null;
async function openMapOverlay(title, note, googleUrl) {
  mapOverlayGoogleUrl = googleUrl || null;
  const gBtn = $('#btn-map-google');
  if (gBtn) gBtn.classList.toggle('hidden', !mapOverlayGoogleUrl);
  $('#map-title').textContent = title;
  $('#map-note').textContent = note || '';
  $('#map-overlay').classList.remove('hidden');
  const map = await ensureMap();
  if (map) {
    state.mapLayer.clearLayers();
    setTimeout(() => map.invalidateSize(), 60);
  }
  return map;
}
function closeMap() {
  $('#map-overlay').classList.add('hidden');
}
function stopMarker(stopIdx, opts) {
  opts = opts || {};
  const marker = M.circleMarker([stopLat(stopIdx), stopLng(stopIdx)], {
    radius: opts.big ? 9 : 5,
    color: opts.colour || '#0369a1',
    weight: opts.big ? 3 : 2,
    fillColor: opts.fill || '#ffffff',
    fillOpacity: 1
  });
  marker.bindPopup('<b>' + esc(stopName(stopIdx)) + '</b>' +
    (opts.label ? '<br>' + esc(opts.label) : '') +
    '<br><span data-map-eta>㩒嚟載入等車時間…</span>');
  if (opts.route != null) {
    marker.on('popupopen', async e => {
      const el = e.popup.getElement() &&
        e.popup.getElement().querySelector('[data-map-eta]');
      const etas = await fetchEta(opts.route, stopIdx, opts.pos);
      if (el) el.innerHTML = etas && etas.length && etas[0].mins != null
        ? esc(routeCode(opts.route)) + ' ' +
          etaSpanHtml(etas[0], '下一班：') +
          (etas[1] && etas[1].mins != null
            ? '；' + etaSpanHtml(etas[1], '再下一班 ') : '')
        : etaStaleLabel({ offline: isOfflineNow(),
            lastLiveAt: state.lastLiveAt });
    });
  }
  return marker;
}
async function openJourneyMap(option, from, to) {
  const map = await openMapOverlay(from.name + ' → ' + to.name,
    '路線線條按車站位置直線連接（近似，唔係實際行車路線）；' +
    '紅／黃／綠粗線係即時路面交通路段（運輸署車速，配對為估計）；' +
    '㩒車站睇等車時間。' + mapProviderNote(),
    option && option._walkOnly ? googleWalkUrl(from, to)
      : mapsTransitUrl(from, to, option));
  if (!map) {
    $('#map-note').textContent = '地圖元件載入唔到，請用 Google 地圖連結。';
    return;
  }
  const layer = state.mapLayer;
  const bounds = drawJourneyLayer(layer, option, from, to);
  if (bounds.length)
    map.fitBounds(bounds, { padding: [36, 36] });
  // live traffic segments overlay
  const traffic = await loadTrafficData();
  if (!traffic || $('#map-overlay').classList.contains('hidden')) return;
  option.legs.forEach(leg => {
    if (routeMode(leg.route) === 3) return;
    const sum = summariseLegTraffic(leg, traffic);
    (sum.segments || []).forEach(seg => {
      const colour = seg.speed < 22 ? '#dc2626'
        : seg.speed < 35 ? '#f59e0b' : '#16a34a';
      M.polyline(seg.pts, { color: colour, weight: 8, opacity: 0.45 })
        .bindPopup(esc(seg.street || '主要幹道') + '：平均車速約 ' +
          Math.round(seg.speed) + ' 公里／小時（運輸署即時數據）')
        .addTo(layer);
    });
  });
}
async function openNearbyMap() {
  if (!state.centre) {
    setLocateStatus('請先偵測位置或者入地點，先可以開地圖。');
    return;
  }
  const map = await openMapOverlay('附近車站',
    '㩒車站睇路線同等車時間。' + mapProviderNote(),
    googlePinUrl(state.centre.lat, state.centre.lng));
  if (!map) return;
  const layer = state.mapLayer;
  M.circleMarker([state.centre.lat, state.centre.lng], {
    radius: 8, color: '#065f46', weight: 3, fillColor: '#a7f3d0',
    fillOpacity: 1
  }).bindPopup('<b>' + esc(state.centre.label || '我嘅位置') + '</b>')
    .addTo(layer);
  M.circle([state.centre.lat, state.centre.lng], {
    radius: state.radius, color: '#047857', weight: 1, fillOpacity: 0.05
  }).addTo(layer);
  const seen = new Set();
  (state.nearbyList || []).slice(0, 60).forEach(item => {
    if (seen.has(item.stop)) return;
    seen.add(item.stop);
    stopMarker(item.stop, {
      route: item.route, pos: item.pos,
      colour: legColour({ route: item.route }),
      label: routeCode(item.route) + ' 往' + routeDest(item.route) +
        ' · 步行約 ' + Math.round(item.dist) + ' 米'
    }).addTo(layer);
  });
  map.setView([state.centre.lat, state.centre.lng],
    state.radius <= 300 ? 17 : state.radius <= 500 ? 16 : 15);
}

/* --- 查路線 (v2.91 big keypad + auto nearby) ---
   Friend: text too small, wants a big keypad like other apps;
   opening 查路線 should auto-detect nearby buses. Letter buttons
   are dynamic (keypadLetters): only letters that really combine
   with the entered prefix into a route in the data. Nearby uses
   its own cached fix — journey origin/centre state is untouched. */
function routeBigRowHtml(r, extraSub, boardPos) {
  return '<div class="result-card route-big-row" data-open-route="' + r +
    '" data-detail-source="routes"' +
    (boardPos != null ? ' data-board-pos="' + boardPos + '"' : '') + '>' +
    '<div class="rc-top">' + badgeHtml(r, boardPos != null ? routeStops(r)[boardPos] : undefined) +
    '<div class="route-big-dest">往 ' + esc(routeDest(r)) + '</div></div>' +
    '<div class="route-big-sub">' + esc(routeOrig(r)) + ' → ' +
    esc(routeDest(r)) + ' · ' + MODE_NAMES[routeMode(r)] +
    gmbLiveBadgeHtml(r) +
    (routeExtra(r) ? ' · ' + esc(routeExtra(r)) : '') +
    ' · ' + routeStops(r).length + ' 個站' +
    (extraSub || '') + '</div></div>';
}
/* v2.92: while the keypad is open on 查路線, body classes compact
   the header/card and give results/nearby their own scroll area, so
   entered digits + top results + keypad are all visible together
   without page scrolling (米 screenshot: keypad filled the screen,
   typed digits/results were off-screen above). */
function updateRouteLayoutClass() {
  const open = state.tab === 'routes' && state.routeMode === 'code' &&
    state.routeKeypadOpen;
  document.body.classList.toggle('route-keypad-open', !!open);
  document.body.classList.toggle('route-typing',
    !!(open && state.routeCode));
}
function renderRouteKeypad() {
  const box = $('#route-keypad');
  if (!box) return;
  const codeMode = state.routeMode === 'code';
  // v2.95: collapsed keypad reopens from a large button directly
  // under the search display (米 photo: the old reopen control sat
  // at the very bottom below 附近車, inconvenient). The bottom
  // keypad box only exists while the keypad is open.
  box.classList.toggle('hidden', !codeMode || !state.routeKeypadOpen);
  updateRouteLayoutClass();
  const reopen = $('#route-keypad-reopen');
  if (!codeMode) { if (reopen) reopen.innerHTML = ''; return; }
  const disp = $('#route-code-display');
  if (disp) {
    disp.textContent = state.routeCode || '入路線編號';
    disp.classList.toggle('empty', !state.routeCode);
  }
  if (!state.routeKeypadOpen) {
    box.innerHTML = '';
    if (reopen) reopen.innerHTML =
      '<button type="button" class="keypad-reopen" ' +
      'data-keypad-toggle>⌨️ 開鍵盤入編號</button>';
    return;
  }
  if (reopen) reopen.innerHTML = '';
  const letters = keypadLetters(state.routeCode, state.modes.routes);
  const digitBtn = k =>
    '<button type="button" class="keypad-btn" data-keypad="' + k +
    '" aria-label="' + k + '">' + k + '</button>';
  box.innerHTML =
    '<div class="keypad-display-row">' +
    '<div class="keypad-display' + (state.routeCode ? '' : ' empty') +
    '" aria-live="polite">' + esc(state.routeCode || '入路線編號') +
    '</div>' +
    '<button type="button" class="keypad-toggle keypad-hide" ' +
    'data-keypad-toggle>收起鍵盤</button></div>' +
    '<div class="keypad-main"><div class="keypad-digits">' +
    ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(digitBtn).join('') +
    '<button type="button" class="keypad-btn keypad-clear" ' +
    'data-keypad="clear" aria-label="清除">✕</button>' +
    digitBtn('0') +
    '<button type="button" class="keypad-btn keypad-back" ' +
    'data-keypad="back" aria-label="刪除一個字">⌫</button>' +
    '</div><div class="keypad-letters">' +
    letters.map(l =>
      '<button type="button" class="keypad-btn keypad-letter" ' +
      'data-keypad="' + l + '" aria-label="' + l + '">' + l +
      '</button>').join('') +
    '</div></div>';
}
function setRouteMode(mode) {
  state.routeMode = mode === 'text' ? 'text' : 'code';
  store.set('routeSearchMode', state.routeMode);
  $$('#route-mode-seg button').forEach(b =>
    b.classList.toggle('on', b.dataset.rmode === state.routeMode));
  $('#route-code-mode').classList.toggle('hidden',
    state.routeMode !== 'code');
  $('#route-text-mode').classList.toggle('hidden',
    state.routeMode !== 'text');
  renderRouteKeypad();
  renderRouteSearch();
  renderRouteNearby();
}
function routeSearchActive() {
  return state.routeMode === 'code'
    ? !!state.routeCode
    : !!($('#route-q') && $('#route-q').value.trim());
}
function renderRouteSearch() {
  const box = $('#route-results');
  if (!box) return;
  if (state.routeMode === 'code') {
    renderRouteKeypad();
    if (!state.routeCode) { box.innerHTML = ''; renderRouteNearby(); return; }
    const results = searchRouteCodes(state.routeCode,
      state.modes.routes, 60);
    box.innerHTML = results.length
      ? results.map(r => routeBigRowHtml(r)).join('')
      : '<div class="empty">搵唔到呢個編號嘅路線，㩒 ✕ 清除再試。</div>';
    probeGmbLive(results);
    if (results.length) notifySearchSuccess();
    renderRouteNearby();
    return;
  }
  const q = $('#route-q').value;
  if (!q.trim()) { box.innerHTML = ''; renderRouteNearby(); return; }
  const results = searchRoutes(q, state.modes.routes, 80);
  const stationHits = searchStations(q, state.modes.routes, 6);
  if (!results.length && !stationHits.length) {
    box.innerHTML = '<div class="empty">搵唔到相關路線，試吓入少啲字。</div>';
    renderRouteNearby();
    return;
  }
  const exactCode = results.some(r =>
    String(routeCode(r)).toUpperCase() === q.trim().toUpperCase());
  const stationHtml = stationHits.map(h =>
    '<div class="result-card station-hit route-big-row" data-open-station="' + h.stop + '">' +
    '<div class="rc-top"><span class="badge station-badge">🚏</span>' +
    '<div class="route-big-dest">' + esc(h.name) + '</div></div>' +
    '<div class="route-big-sub">車站頁 · ' + h.routes + ' 條路線 · 睇呢個站所有車 ›</div></div>'
  ).join('');
  const routeHtml = results.map(r => routeBigRowHtml(r)).join('');
  // v2.79: typing an exact route number (40) means the route,
  // not stops whose address contains 40 — routes first then.
  box.innerHTML = exactCode ? routeHtml + stationHtml
    : stationHtml + routeHtml;
  probeGmbLive(results);
  notifySearchSuccess();
  renderRouteNearby();
}
/* Auto nearby on opening 查路線. Cached fix reused for 5 min so
   tab-hopping does not re-detect annoyingly; 🔄 forces a fresh
   detect. Never touches state.centre / journey origin. */
async function ensureRouteNearby(force) {
  const cur = state.routeNearby;
  if (!force && cur && cur.status === 'ok' &&
      routeNearbyFresh(cur.at, Date.now())) {
    renderRouteNearby();
    return;
  }
  if (!force && cur && cur.status === 'loading') return;
  if (!force && state.lastGps &&
      routeNearbyFresh(state.lastGps.at, Date.now())) {
    fillRouteNearby(state.lastGps.lat, state.lastGps.lng);
    return;
  }
  const gen = ++state.routeNearbyGen;
  state.routeNearby = { status: 'loading', expanded: false };
  renderRouteNearby();
  const res = await requestLocation();
  if (gen !== state.routeNearbyGen) return;
  if (res && res.lat != null) {
    fillRouteNearby(res.lat, res.lng);
  } else {
    state.routeNearby = { status: 'error', expanded: false };
    renderRouteNearby();
  }
}
function fillRouteNearby(lat, lng) {
  let radius = 500;
  let list = nearbyRoutes(lat, lng, radius, state.modes.routes);
  if (list.length < 4) {
    radius = 800;
    list = nearbyRoutes(lat, lng, radius, state.modes.routes);
  }
  state.routeNearby = {
    status: 'ok', at: Date.now(), lat, lng, radius, list,
    expanded: !!(state.routeNearby && state.routeNearby.expanded)
  };
  renderRouteNearby();
  loadRouteNearbyEtas();
}
async function loadRouteNearbyEtas() {
  const cur = state.routeNearby;
  if (!cur || cur.status !== 'ok') return;
  const gen = state.routeNearbyGen;
  const groups = groupNearbyByMode(cur.list,
    cur.expanded ? 0 : 3);
  const shown = groups.flatMap(g => g.items);
  await Promise.all(shown.map(async item => {
    const etas = await fetchEta(item.route, item.stop, item.pos);
    if (gen !== state.routeNearbyGen) return;
    const el = document.querySelector(
      '[data-route-nearby-eta="' + item.route + ':' + item.stop + '"]');
    if (el) el.innerHTML = (etas ? etaChipsHtml(etas) : etaFailedHtml());
  }));
}
function renderRouteNearby() {
  const box = $('#route-nearby');
  if (!box) return;
  // While searching, nearby steps aside so results are not buried.
  if (routeSearchActive()) { box.innerHTML = ''; return; }
  const cur = state.routeNearby;
  if (!cur) { box.innerHTML = ''; return; }
  if (cur.status === 'loading') {
    box.innerHTML = '<div class="card route-nearby-card">' +
      '<div class="route-nearby-title">📍 你附近嘅車（500 米內）</div>' +
      '<p class="hint">偵測緊你嘅位置…</p></div>';
    return;
  }
  if (cur.status === 'error') {
    box.innerHTML = '<div class="card route-nearby-card">' +
      '<div class="route-nearby-title">📍 你附近嘅車（500 米內）</div>' +
      '<p class="hint">偵測唔到位置，附近嘅車暫時顯示唔到。你照樣可以用上面搜尋路線，或者㩒下面再試。</p>' +
      '<button type="button" class="btn primary route-nearby-more" ' +
      'data-route-nearby-retry>📍 偵測位置睇附近嘅車</button></div>';
    return;
  }
  const groups = groupNearbyByMode(cur.list, cur.expanded ? 0 : 3);
  const total = cur.list.length;
  const shownCount = groups.reduce((n, g) => n + g.items.length, 0);
  let html = '<div class="card route-nearby-card">' +
    '<div class="route-nearby-head">' +
    '<div class="route-nearby-title">📍 你附近嘅車（' + cur.radius +
    ' 米內）</div>' +
    '<button type="button" class="btn small route-nearby-refresh" ' +
    'data-route-nearby-retry>🔄 重新偵測</button></div>' +
    '<p class="hint">位置只用嚟顯示附近嘅車，唔會儲存。</p>';
  if (!total) {
    html += '<p class="hint">呢度附近暫時搵唔到車站，照樣可以用上面搜尋路線。</p>';
  }
  groups.forEach(g => {
    html += '<div class="route-nearby-group">' + MODE_NAMES[g.mode] +
      ' · ' + g.total + ' 條路線</div>' +
      g.items.map(item => {
        const r = item.route;
        return '<div class="result-card route-big-row" data-open-route="' +
          r + '" data-board-pos="' + item.pos +
          '" data-detail-source="routes">' +
          '<div class="rc-top">' + badgeHtml(r, item.stop) +
          '<div class="route-big-dest">往 ' + esc(routeDest(r)) +
          '</div></div>' +
          '<div class="route-big-sub">' + esc(stopName(item.stop)) +
          '上車 · 步行約 ' + Math.round(item.dist) + ' 米' +
          gmbLiveBadgeHtml(r) + '</div>' +
          '<div class="eta-row" data-route-nearby-eta="' + r + ':' +
          item.stop + '">' + etaChipsHtml(null) + '</div></div>';
      }).join('');
  });
  if (total > shownCount || cur.expanded) {
    html += '<button type="button" class="btn outline route-nearby-more" ' +
      'data-route-nearby-expand>' +
      (cur.expanded ? '收起附近路線' : '展開全部附近路線') +
      '</button>';
  }
  html += '</div>';
  box.innerHTML = html;
}

/* --- 路線詳情 --- */
function findReverse(routeIdx) {
  const mode = routeMode(routeIdx), code = routeCode(routeIdx);
  const param = routeEtaParam(routeIdx);
  for (let r = 0; r < DATA.routes.length; r++) {
    if (r === routeIdx || routeMode(r) !== mode || routeCode(r) !== code) continue;
    const p = routeEtaParam(r);
    if (mode === 0 && p[0] !== param[0] && p.slice(1) === param.slice(1)) return r;
    if (mode === 1 && p !== param) return r;
    if (mode === 2 && p.split('/')[0] === param.split('/')[0] && p !== param) return r;
    if (mode === 3 && p.split('/')[0] === param.split('/')[0] && p !== param &&
        routeOrig(r) === routeDest(routeIdx)) return r;
  }
  // MTR branches: any opposite-direction same line
  if (mode === 3) {
    for (let r = 0; r < DATA.routes.length; r++) {
      if (r !== routeIdx && routeMode(r) === 3 && routeCode(r) === code &&
          routeEtaParam(r) !== param) return r;
    }
  }
  return -1;
}
async function loadDetailEtas(routeIdx) {
  const stops = routeStops(routeIdx);
  stops.forEach(async (stopIdx, pos) => {
    const etas = await fetchEta(routeIdx, stopIdx, pos);
    if (state.detailRoute !== routeIdx) return;
    const el = document.querySelector('[data-detail-eta="' + pos + '"]');
    if (el) el.innerHTML = (etas ? etaChipsHtml(etas,
      { route: routeIdx, pos }) : etaFailedHtml());
  });
}
function detailFareHtml(routeIdx, boardPos) {
  const stops = routeStops(routeIdx);
  const leg = {
    route: routeIdx,
    boardStop: stops[boardPos != null ? boardPos : 0],
    boardPos: boardPos != null ? boardPos : 0,
    alightStop: stops[stops.length - 1],
    alightPos: stops.length - 1
  };
  const f = legFare(leg, state.fareType);
  const typeName = (FARE_TYPES.find(t => t.key === state.fareType) || {}).name;
  return '<div class="card fare-line" style="margin-bottom:12px">💰 車費（' +
    esc(typeName) + '）：' +
    (f ? '<span class="fare-total">' + fareText(f.total != null ? f.total : f.fare) +
        '</span>（由' + (boardPos != null ? '上車站' : '總站') +
        '搭到總站，' + esc(f.source) + '）'
      : '<span class="fare-unknown">車費資料暫缺</span>') +
    '</div>';
}
function detailDisruptionHtml(routeIdx) {
  const stops = routeStops(routeIdx);
  const leg = { route: routeIdx, boardStop: stops[0], boardPos: 0,
    alightStop: stops[stops.length - 1], alightPos: stops.length - 1 };
  const d = optionDisruption({ legs: [leg] }, state.disruptions);
  if (!d.items.length) return '';
  return '<div class="card" style="padding:0;border:none;box-shadow:none">' +
    disruptionHtml({ legs: [leg], _disruption: d }) + '</div>';
}
/* v2.96: route-detail map on top like the KMB app （米 screenshots
   2026-12-25: our stop list vs KMB map + list). All modes: KMB/LWB,
   Citybus, green minibus, MTR (official line colour, interchange
   stations ringed). Sticky under the overlay bar with a collapse
   toggle so the stop list is never buried; numbered stop pins;
   tap a pin to jump to that stop's waiting times, tap a stop row
   to centre its pin. User dot only from the in-session GPS fix
   (never stored). Tiles offline: pins/line still draw, list works. */
const DETAIL_MAP_NOTE =
  '㩒地圖上面嘅站，會跳去下面嗰站嘅等車時間；㩒下面個站，地圖會去返嗰度。' +
  '路線按車站位置直線連接（近似），唔係實際行車路線。地圖：地政總署。';
let detailMapState = null; // {map, markers:Map pos->marker, ctx}
function detailMapPanelHtml() {
  const collapsed = state.detailMapCollapsed || googleMapsOpen();
  return '<div class="detail-map-panel" id="detail-map-panel">' +
    '<div class="detail-map-head"><span class="detail-map-title">' +
    '🗺 路線地圖</span>' +
    '<button type="button" class="btn small" id="btn-detail-map-toggle" ' +
    'aria-expanded="' + String(!collapsed) + '">' +
    (collapsed ? '🗺 顯示地圖' : '收起地圖 ▴') + '</button> ' +
    '<button type="button" class="btn small" id="btn-detail-map-google">' +
    '🧭 用 Google 地圖開</button></div>' +
    '<div id="detail-map" class="detail-map' +
    (collapsed ? ' hidden' : '') + '"></div>' +
    '<p class="hint detail-map-note" id="detail-map-note">' +
    (collapsed ? '' : DETAIL_MAP_NOTE.replace('地圖：地政總署。', mapProviderNote())) + '</p></div>';
}
function detailRouteGoogleUrl(routeIdx) {
  return googleRouteStopsUrl(
    routeStops(routeIdx).map(s => stopCoord(s)));
}
function destroyDetailMap() {
  if (detailMapState && detailMapState.map) {
    try { detailMapState.map.remove(); } catch (e) { /* gone */ }
  }
  detailMapState = null;
}
function detailStickyOffset() {
  const bar = document.querySelector('#route-detail .overlay-bar');
  const panel = document.getElementById('detail-map-panel');
  return (bar ? bar.offsetHeight : 0) +
    (panel ? panel.offsetHeight : 0) + 10;
}
function scrollDetailToPos(pos, flash) {
  const overlay = $('#route-detail');
  const row = overlay &&
    overlay.querySelector('[data-stop-pos="' + pos + '"]');
  if (!overlay || !row) return;
  const delta = row.getBoundingClientRect().top -
    overlay.getBoundingClientRect().top - detailStickyOffset();
  overlay.scrollTop = Math.max(0, overlay.scrollTop + delta);
  if (flash) {
    overlay.querySelectorAll('.stop-row.map-focus')
      .forEach(r => r.classList.remove('map-focus'));
    row.classList.add('map-focus');
    setTimeout(() => row.classList.remove('map-focus'), 1800);
  }
}
function focusDetailMarker(pos) {
  if (!detailMapState || !detailMapState.map) return;
  const marker = detailMapState.markers.get(pos);
  if (!marker) return;
  detailMapState.markers.forEach(m => {
    const el = m.getElement && m.getElement();
    if (el) el.classList.toggle('is-focus', m === marker);
  });
  detailMapState.map.panTo(marker.getLatLng(), { animate: true });
  if (marker.openTooltip) marker.openTooltip();
}
function initDetailMap(ctx) {
  if (state.detailMapCollapsed || !ctx || googleMapsOpen()) return;
  setTimeout(async () => {
    if (state.detailRoute !== ctx.routeIdx) return;
    const el = document.getElementById('detail-map');
    if (!el || el.classList.contains('hidden')) return;
    if (detailMapState && detailMapState.map &&
        el.contains(detailMapState.map.getContainer()) &&
        detailMapState.ctx.routeIdx === ctx.routeIdx) {
      detailMapState.map.invalidateSize();
      return;
    }
    destroyDetailMap();
    const model = detailMapModel(ctx.routeIdx);
    const map = await createBaseMap(el,
      { zoomControl: true, scrollWheelZoom: false, logoHeight: 26 },
      () => {
        const note = document.getElementById('detail-map-note');
        if (note) note.textContent =
          '地圖圖磚載入唔到（可能冇網絡），路線同車站標示仍然會顯示。';
      });
    if (!map) {
      const note = document.getElementById('detail-map-note');
      if (note) note.textContent =
        '地圖載入唔到，下面車站同等車時間照樣睇到。';
      return;
    }
    if (state.detailRoute !== ctx.routeIdx) { map.remove(); return; }
    const pts = model.points.map(p => [p.lat, p.lng]);
    if (pts.length > 1) {
      M.polyline(pts, { color: '#ffffff', weight: 9, opacity: 0.9 })
        .addTo(map);
      M.polyline(pts, { color: model.colour, weight: 5, opacity: 0.95 })
        .addTo(map);
    }
    const markers = new Map();
    model.points.forEach(p => {
      const isPrimary = p.pos === ctx.primaryPos;
      const isAlight = p.pos === ctx.alightPos;
      const big = isPrimary || isAlight || p.terminus;
      const size = big ? 30 : 22;
      const cls = 'detail-pin' +
        (isPrimary ? ' is-primary' : '') +
        (isAlight ? ' is-alight' : '') +
        (p.terminus ? ' is-terminus' : '') +
        (p.interchange ? ' is-interchange' : '');
      const marker = M.marker([p.lat, p.lng], {
        icon: M.divIcon({
          className: 'detail-pin-wrap',
          html: '<span class="' + cls + '" style="--pin:' +
            model.colour + '">' + (p.pos + 1) + '</span>',
          iconSize: [size, size], iconAnchor: [size / 2, size / 2]
        }),
        keyboard: false,
        zIndexOffset: isPrimary ? 1000 : p.terminus ? 500 : 0
      }).addTo(map);
      const tip = (p.pos + 1) + '. ' + p.name +
        (p.terminus ? '（總站）' : '') +
        (p.interchange ? '（轉車站：' + p.lines.join('／') + '）' : '') +
        (isPrimary && ctx.gpsNear ? '（📍 我附近上車站）' : '') +
        (isAlight ? '（落車站）' : '');
      marker.bindTooltip(esc(tip), {
        permanent: !!(p.terminus || isPrimary),
        direction: 'top', offset: [0, -size / 2],
        className: 'detail-pin-tip'
      });
      marker.on('click', () => {
        focusDetailMarker(p.pos);
        scrollDetailToPos(p.pos, true);
      });
      markers.set(p.pos, marker);
    });
    const bounds = pts.slice();
    if (state.lastGps) {
      M.circleMarker([state.lastGps.lat, state.lastGps.lng], {
        radius: 8, color: '#ffffff', weight: 3,
        fillColor: '#2563eb', fillOpacity: 1
      }).bindTooltip('你嘅位置', { direction: 'top' }).addTo(map);
      if (ctx.gpsNear && ctx.gpsNear.dist <= 1500)
        bounds.push([state.lastGps.lat, state.lastGps.lng]);
    }
    detailMapState = { map, markers, ctx };
    map.invalidateSize();
    if (bounds.length === 1) map.setView(bounds[0], 16);
    else if (bounds.length > 1)
      map.fitBounds(bounds, { padding: [28, 28] });
  }, 30);
}
function wireDetailMap(ctx) {
  const panel = document.getElementById('detail-map-panel');
  if (!panel) return;
  const bar = document.querySelector('#route-detail .overlay-bar');
  if (bar) panel.style.top = bar.offsetHeight + 'px';
  const gBtn = document.getElementById('btn-detail-map-google');
  if (gBtn) gBtn.addEventListener('click', () => {
    const url = detailRouteGoogleUrl(ctx.routeIdx);
    if (url) openUrl(url);
  });
  const toggle = document.getElementById('btn-detail-map-toggle');
  if (toggle) toggle.addEventListener('click', () => {
    if (googleMapsOpen()) {
      const url = detailRouteGoogleUrl(ctx.routeIdx);
      if (url) openUrl(url);
      return;
    }
    state.detailMapCollapsed = !state.detailMapCollapsed;
    store.set('detailMapCollapsed',
      state.detailMapCollapsed ? '1' : '0');
    const mapEl = document.getElementById('detail-map');
    const note = document.getElementById('detail-map-note');
    toggle.textContent = state.detailMapCollapsed
      ? '🗺 顯示地圖' : '收起地圖 ▴';
    toggle.setAttribute('aria-expanded',
      String(!state.detailMapCollapsed));
    if (mapEl) mapEl.classList.toggle('hidden',
      state.detailMapCollapsed);
    if (note) note.textContent = state.detailMapCollapsed
      ? '' : DETAIL_MAP_NOTE.replace('地圖：地政總署。', mapProviderNote());
    if (!state.detailMapCollapsed) initDetailMap(ctx);
  });
  $$('#detail-body .stop-row').forEach(row => {
    row.addEventListener('click', e => {
      if (e.target.closest('button, a, .star')) return;
      const pos = Number(row.dataset.stopPos);
      focusDetailMarker(pos);
      overlayFlashRow(row);
    });
  });
  initDetailMap(ctx);
}
function overlayFlashRow(row) {
  const overlay = $('#route-detail');
  if (!overlay || !row) return;
  overlay.querySelectorAll('.stop-row.map-focus')
    .forEach(r => r.classList.remove('map-focus'));
  row.classList.add('map-focus');
  setTimeout(() => row.classList.remove('map-focus'), 1800);
}
function openDetail(routeIdx, opts) {
  opts = opts || {};
  const stops = routeStops(routeIdx);
  const boardPos = (opts.boardPos != null && stops[opts.boardPos] != null)
    ? opts.boardPos : null;
  const alightPos = (opts.alightPos != null && stops[opts.alightPos] != null)
    ? opts.alightPos : null;
  /* v2.7: outside the journey planner, the highlighted boarding stop
     is the one nearest the USER (in-session GPS fix), not the stop
     nearest a searched place. 米 in 長沙灣 searched 鑽石山 and tapped
     觀塘綫: the detail highlighted 鑽石山站 as 上車站, but his own
     boarding stop is the KTL station nearest him. The searched
     place's stop keeps a secondary label for context. Journey legs
     are unchanged: boarding/alighting are the planned stops. */
  const isJourney = opts.source === 'journey' || alightPos != null;
  const centre = opts.centre || null;
  let searchedPos = isJourney ? null : boardPos;
  if (!isJourney && searchedPos == null && centre &&
      centre.kind !== 'gps') {
    const n = nearestStopPosOnRoute(routeIdx, centre.lat, centre.lng);
    if (n) searchedPos = n.pos;
  }
  const gpsNear = (!isJourney && state.lastGps)
    ? nearestStopPosOnRoute(routeIdx, state.lastGps.lat, state.lastGps.lng)
    : null;
  const primaryPos = isJourney ? boardPos
    : gpsNear ? gpsNear.pos : searchedPos;
  const secondaryPos = (!isJourney && gpsNear && searchedPos != null &&
    searchedPos !== gpsNear.pos) ? searchedPos : null;
  const searchedLabel = opts.source === 'favs' ? '收藏車站' : '搜尋地點附近站';
  // Remember where the user was (e.g. journey results) so back returns
  // there untouched; opening the reverse direction keeps that anchor.
  if (state.detailRoute == null) state.detailReturnScroll = window.scrollY || 0;
  state.detailRoute = routeIdx;
  state.detailOpts = { boardPos, alightPos, source: opts.source,
                       centre, primaryPos, secondaryPos };
  const reverse = findReverse(routeIdx);
  const bar = document.querySelector('.overlay-bar');
  if (bar) bar.style.borderBottom = routeMode(routeIdx) === 3
    ? '5px solid ' + mtrLineColour(routeCode(routeIdx)).bg : '';
  $('#detail-title').innerHTML = badgeHtml(routeIdx, primaryPos != null ? stops[primaryPos] : undefined) + ' ' +
    esc(routeOrig(routeIdx)) + ' → ' + esc(routeDest(routeIdx));
  let headNote = '';
  if (isJourney) {
    headNote = (boardPos != null
      ? ' · 你喺「' + esc(stopName(stops[boardPos])) + '」上車' +
        (alightPos != null
          ? '，「' + esc(stopName(stops[alightPos])) + '」落車' : '')
      : '') +
      (opts.timedNote
        ? ' · 下面係而家即時等車時間，唔係你揀嗰個時間嘅班次' : '');
  } else if (gpsNear) {
    headNote = ' · 📍 你附近上車站係「' + esc(stopName(stops[gpsNear.pos])) +
      '」（距你' + distText(gpsNear.dist) + '）' +
      (secondaryPos != null
        ? '；「' + esc(stopName(stops[secondaryPos])) + '」係' + searchedLabel
        : '');
  } else if (searchedPos != null) {
    headNote = ' · 「' + esc(stopName(stops[searchedPos])) + '」係' +
      searchedLabel;
  }
  const gpsBtn = (!isJourney && !state.lastGps)
    ? '<div class="card" style="display:flex;justify-content:space-between;' +
      'align-items:center;gap:8px"><span class="rc-sub" style="margin:0" ' +
      'id="detail-gps-note">想知你自己附近邊個站上車？</span>' +
      '<button class="btn small" id="btn-detail-gps">' +
      '📍 用我位置搵上車站</button></div>'
    : '';
  // v2.8: detail opened from a manual searched centre -> the searched
  // place is the destination; offer the Google-Maps-style journey
  // from the user's current location to it (where to board, where to
  // alight), not just this route's stops at the destination.
  const goDest = (!isJourney && centre && centre.kind !== 'gps' &&
                  centre.label)
    ? { name: centre.label, lat: centre.lat, lng: centre.lng } : null;
  const goBtn = goDest
    ? '<button class="btn primary big" id="btn-detail-go" ' +
      'style="margin-bottom:12px">🧭 由我位置去「' + esc(goDest.name) +
      '」（邊度上車、邊度落車）</button>'
    : '';
  destroyDetailMap();
  $('#detail-body').innerHTML =
    detailMapPanelHtml() +
    '<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
    '<span class="rc-sub" style="margin:0">' + MODE_NAMES[routeMode(routeIdx)] +
    (routeExtra(routeIdx) ? ' · ' + esc(routeExtra(routeIdx)) : '') +
    ' · 每個站下面係即時等候時間，30 秒自動更新' + headNote + '</span>' +
    (reverse >= 0 ? '<button class="btn small" id="btn-reverse">⇅ 回程</button>' : '') +
    '</div>' + gpsBtn + goBtn +
    detailFareHtml(routeIdx, primaryPos) +
    detailDisruptionHtml(routeIdx) +
    (primaryPos != null ? lastBusHtml(routeIdx, primaryPos) : '') +
    '<div class="card traffic-detail-card" id="detail-traffic">' +
    '🚗 攞緊路面交通…</div>' +
    stops.map((stopIdx, pos) => {
      const isPrimary = pos === primaryPos;
      const isSecondary = pos === secondaryPos;
      const isAlight = pos === alightPos;
      let tags = '';
      if (isJourney) {
        if (isPrimary) tags += '<span class="stop-tag board">上車站</span>';
      } else if (isPrimary && gpsNear) {
        tags += '<span class="stop-tag board">📍 我附近上車站</span>' +
          '<span class="stop-dist">距你' + distText(gpsNear.dist) + '</span>';
        if (searchedPos === pos)
          tags += '<span class="stop-tag nearby">' + searchedLabel + '</span>';
      } else if (isPrimary) {
        tags += '<span class="stop-tag nearby">' + searchedLabel + '</span>';
      }
      if (isSecondary)
        tags += '<span class="stop-tag nearby">' + searchedLabel + '</span>';
      if (isAlight) tags += '<span class="stop-tag alight">落車站</span>';
      if (routeMode(routeIdx) === 3)
        tags += wheelchairBadgeHtml(routeIdx, stopIdx);
      return '<div class="stop-row' +
        (isPrimary ? ' highlight-board' : '') +
        (isSecondary ? ' highlight-nearby' : '') +
        (isAlight ? ' highlight-alight' : '') +
        '" data-stop-pos="' + pos + '"><div class="stop-head">' +
        '<span class="stop-seq"' +
        badgeStyleFor(routeMode(routeIdx), routeCode(routeIdx)) + '>' +
        (pos + 1) + '</span>' +
        '<button type="button" class="stop-name stop-name-link" data-open-station="' +
        stopIdx + '" title="睇呢個站所有車">' + esc(stopName(stopIdx)) +
        '</button>' +
        (stopLat(stopIdx) != null
          ? '<a class="map-link" href="#" data-stop-map="' + stopIdx + '">Google 地圖 ›</a>' : '') +
        starHtml(routeIdx, stopIdx) + '</div>' +
        /* v2.96: tags on their own line — inline tags squeezed the
           stop name into a vertical column （興華街 photo). */
        (tags ? '<div class="stop-tags">' + tags + '</div>' : '') +
        '<div class="eta-row" data-detail-eta="' + pos + '">' +
        etaChipsHtml(null) + '</div></div>';
    }).join('');
  const overlay = $('#route-detail');
  overlay.classList.remove('hidden');
  overlay.dataset.scrollPos = primaryPos != null ? String(primaryPos) : '';
  const revBtn = $('#btn-reverse');
  if (revBtn) revBtn.addEventListener('click', () =>
    openDetail(reverse, isJourney ? {} :
      { source: opts.source, centre }));
  const goBtnEl = $('#btn-detail-go');
  if (goBtnEl && goDest)
    goBtnEl.addEventListener('click', () => planJourneyToPlace(goDest));
  const gpsBtnEl = $('#btn-detail-gps');
  if (gpsBtnEl) gpsBtnEl.addEventListener('click', async () => {
    gpsBtnEl.disabled = true;
    gpsBtnEl.textContent = '偵測緊位置…';
    const res = await requestLocation();
    if (state.detailRoute !== routeIdx) return;
    if (res && res.lat != null) {
      // Re-open same detail: now the GPS-nearest stop is primary.
      openDetail(routeIdx, opts);
    } else {
      gpsBtnEl.disabled = false;
      gpsBtnEl.textContent = '📍 用我位置搵上車站';
      const note = $('#detail-gps-note');
      if (note) note.textContent =
        LOC_ERRORS[res && res.error] || LOC_ERRORS.TIMEOUT;
    }
  });
  $$('#detail-body [data-stop-map]').forEach(a =>
    a.addEventListener('click', e => {
      e.preventDefault(); openUrl(mapsStopUrl(Number(a.dataset.stopMap)));
    }));
  wireDetailMap({ routeIdx, primaryPos, alightPos, gpsNear });
  if (primaryPos != null) {
    /* Boarding stop just below the sticky map, so map + its
       waiting time are visible together on open. */
    requestAnimationFrame(() => scrollDetailToPos(primaryPos, false));
  } else {
    overlay.scrollTop = 0;
  }
  loadDetailEtas(routeIdx);
  updateDetailTraffic(routeIdx, primaryPos, alightPos);
  clearInterval(state.detailTimer);
  state.detailTimer = setInterval(() => {
    if (state.detailRoute === routeIdx) loadDetailEtas(routeIdx);
  }, 30000);
}
function closeDetail() {
  destroyDetailMap();
  state.detailRoute = null;
  state.detailOpts = null;
  clearInterval(state.detailTimer);
  $('#route-detail').classList.add('hidden');
  // Journey/nearby/favourites DOM was never rebuilt, so results are
  // intact; just restore the scroll position the user left from.
  window.scrollTo(0, state.detailReturnScroll || 0);
}

/* --- 收藏 --- */
async function renderFavs() {
  const box = $('#fav-results');
  if (!state.favs.length) {
    box.innerHTML = '<div class="card">' +
      favHeadHtml('routes', '⭐ 收藏路線', '（0條路線）') +
      favBodyHtml('routes',
        '<div class="empty">未有收藏。<br>喺「附近」或者路線詳情㩒 ☆，<br>就可以收藏常用路線同車站。</div>') +
      '</div>';
    bindFavCollapse(box);
    return;
  }
  const favCard = (f, i) => {
    const resolved = favKeyIndex.get(f.key);
    return '<div class="result-card"' +
      (resolved ? ' data-open-route="' + resolved[0] +
        '" data-board-pos="' + resolved[1] +
        '" data-detail-source="favs"' : '') + '>' +
      '<div class="rc-top">' + favBadgeHtml(f, resolved) +
      '<div class="rc-dest">往 ' + esc(f.dest) + '</div>' +
      '<button class="star on" data-unfav="' + i + '" aria-label="取消收藏">★</button></div>' +
      '<div class="rc-sub">' + MODE_NAMES[f.mode] +
      (resolved ? gmbLiveBadgeHtml(resolved[0]) : '') +
      ' · ' + esc(f.stopName) + '上車' +
      ' <span class="open-hint">㩒入睇全線等車時間 ›</span></div>' +
      '<div class="eta-row" data-fav-eta="' + i + '">' + etaChipsHtml(null) +
      ' <span class="traffic-chip" data-fav-traffic="' + i + '"></span></div>' +
      (resolved ? lastBusHtml(resolved[0], resolved[1]) : '') +
      (resolved
        ? '<div class="action-row">' +
          '<button class="btn small" data-fav-leave="' + i + '">🔔 車到前 ' +
          state.leadMin + ' 分鐘提醒我</button>' +
          '<button class="btn small" data-fav-last="' + i + '">🌙 尾班車提醒</button>' +
          '<button class="btn small" data-fav-countdown="' + i + '">' +
          T('countdown') + '</button>' +
          '</div><p class="hint" data-fav-note="' + i + '"></p>'
        : '') +
      groupControlsHtml('route', f.key, f.group) +
      '</div>';
  };
  const secs = visibleFavSections();
  box.innerHTML = '<div class="card">' +
    favHeadHtml('routes', '⭐ 收藏路線',
      '（' + state.favs.length + '條路線）') +
    favBodyHtml('routes', secs.length
    ? secs.map(sec => favSectionHeadHtml(sec, 'route') +
        favGroupBodyHtml(sec, 'route', sec.routes.length
          ? sec.routes.map(f =>
              favCard(f, state.favs.indexOf(f))).join('')
          : '<p class="hint">呢組未有收藏。喺每項下面嘅' +
            '「分組」揀返呢組就得。</p>')).join('')
    : state.favs.map(favCard).join('')) + '</div>';
  bindFavCollapse(box);
  bindGroupControls(box);
  box.querySelectorAll('[data-fav-countdown]').forEach(btn =>
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const f = state.favs[Number(btn.dataset.favCountdown)];
      const resolved = f && favKeyIndex.get(f.key);
      if (resolved) openCountdown(resolved[0],
        routeStops(resolved[0])[resolved[1]], resolved[1]);
    }));
  updateFavTraffic();
  box.querySelectorAll('[data-unfav]').forEach(btn =>
    btn.addEventListener('click', e => {
      e.stopPropagation();
      state.favs.splice(Number(btn.dataset.unfav), 1);
      saveFavs(); renderFavGroups(); renderFavs();
    }));
  const favNote = (i, text) => {
    const el = box.querySelector('[data-fav-note="' + i + '"]');
    if (el) el.textContent = text;
  };
  box.querySelectorAll('[data-fav-leave]').forEach(btn =>
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      const i = Number(btn.dataset.favLeave);
      const f = state.favs[i];
      const resolved = favKeyIndex.get(f.key);
      if (!resolved) return;
      const [r, pos] = resolved;
      const etas = await fetchEta(r, routeStops(r)[pos], pos);
      const mins = etas && etas.length ? etas[0].mins : null;
      if (mins == null) {
        favNote(i, '而家冇即時班次，設定唔到提醒。');
        return;
      }
      // Pick the first bus that still leaves room for the lead time.
      const target = etas.find(x => x.mins != null &&
        favReminderAt(Date.now(), x.mins, state.leadMin));
      if (!target) {
        favNote(i, '下一班 ' + mins + ' 分鐘就到，嚟唔切提早 ' +
          state.leadMin + ' 分鐘提醒；可以去「設定」改短提醒時間。');
        return;
      }
      const at = favReminderAt(Date.now(), target.mins, state.leadMin);
      const res = await scheduleReminder('fav-' + f.key, at,
        '🔔 ' + f.code + ' 往' + f.dest + '就快到',
        f.stopName + '：下一班約 ' + state.leadMin +
        ' 分鐘後到站，準備出門。');
      favNote(i, reminderResultText(res, at, '出門'));
    }));
  box.querySelectorAll('[data-fav-last]').forEach(btn =>
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      const i = Number(btn.dataset.favLast);
      const f = state.favs[i];
      const resolved = favKeyIndex.get(f.key);
      if (!resolved) return;
      const [r, pos] = resolved;
      const last = lastDeparture(r, pos, Date.now());
      if (!last) {
        favNote(i, '呢條路線冇班次頻率資料，估唔到尾班車時間，唔會亂提醒。');
        return;
      }
      const at = leaveReminderAt(last, 30, Date.now());
      if (!at) {
        favNote(i, '今晚尾班車約 ' + clockText(last) +
          '（按班次頻率估計），已經過咗或者就快開出。');
        return;
      }
      const res = await scheduleReminder('last-' + f.key, at,
        '🌙 ' + f.code + ' 往' + f.dest + '尾班車警告',
        f.stopName + '：今晚尾班車約 ' + clockText(last) +
        ' 開出（按班次頻率估計，唔係確實時間），唔好錯過。');
      favNote(i, reminderResultText(res, at, '尾班車') +
        '尾班車約 ' + clockText(last) + '（估計）。');
    }));
  state.favs.forEach(async (f, i) => {
    const resolved = favKeyIndex.get(f.key);
    const el = box.querySelector('[data-fav-eta="' + i + '"]');
    if (!resolved) {
      if (el) el.innerHTML = '<span class="eta-chip none">路線資料已更新，搵唔返呢個收藏</span>';
      return;
    }
    const [r, pos] = resolved;
    const etas = await fetchEta(r, routeStops(r)[pos], pos);
    if (el) el.innerHTML = (etas ? etaChipsHtml(etas) : etaFailedHtml());
  });
}

/* --- 天氣 --- */
const HKO = t => 'https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=' +
  t + '&lang=tc';
function renderWeatherStrip() {
  const strip = $('#weather-strip');
  if (!strip) return;
  const main = $('.wx-main'), more = $('.wx-more');
  if (main) main.innerHTML = state.weatherMainHtml || '🌤 天氣載入中…';
  if (more) more.classList.remove('hidden');
  renderNoticeSummary();
}
async function loadWeather() {
  const [rhr, warnsum, warnInfo, flw, fnd] = await Promise.all([
    httpGetJson(HKO('rhrread'), 600000), httpGetJson(HKO('warnsum'), 600000),
    httpGetJson(HKO('warningInfo'), 600000), httpGetJson(HKO('flw'), 600000),
    httpGetJson(HKO('fnd'), 600000)
  ]);
  if (!rhr && !warnsum) {
    state.weatherMainHtml = '🌤 天氣資料暫時攞唔到，㩒詳情再試';
    state.weatherShortHtml = state.weatherMainHtml;
    renderWeatherStrip();
    return;
  }
  const w = parseWeather(rhr, warnsum, warnInfo, flw, fnd);
  state.weather = w;
  renderWeather();
}
function localWeather() {
  return state.lastGps
    ? nearestWeather(state.lastGps.lat, state.lastGps.lng, state.weather)
    : null;
}
function renderWeather() {
  const w = state.weather;
  if (!w) return;
  const local = localWeather();
  const warnHtml = w.warnings.map(x =>
    '<span class="wx-warn">' + esc(x.name) + '</span>').join('');
  const localTemp = local && local.station ? local.station.value : null;
  state.weatherMainHtml = local && local.station
    ? '📍 你附近天氣 · ' + esc(local.station.place) + ' ' +
      esc(w.conditions || '🌤️') + ' <b>' + localTemp + '°C</b>' +
      '（最近天文台站 · 約' + local.station.distKm.toFixed(1) + '公里）' +
      (local.district
        ? ' · ' + esc(local.district.place) + '過去一小時雨量 ' +
          (local.district.max != null ? local.district.max : 0) + '毫米' : '') +
      (w.humidity != null ? ' · 濕度 ' + w.humidity + '%' : '') +
      (w.uv != null ? ' · 紫外線 ' + w.uv : '') + warnHtml
    : esc(w.conditions || '🌤️') + ' ' +
      (w.temp != null ? '<b>' + w.temp + '°C</b>' : '') +
      (w.tempMin != null ? '（全港 ' + w.tempMin + '–' + w.tempMax + '°C）' : '') +
      (w.humidity != null ? ' · 濕度 ' + w.humidity + '%' : '') +
      (w.uv != null ? ' · 紫外線 ' + w.uv : '') +
      (w.rainMax > 0 ? ' · 過去一小時雨量最高 ' + w.rainMax + ' 毫米' : '') +
      warnHtml;
  // One-line collapsed summary: nearby temperature once located.
  state.weatherShortHtml = '🌤 ' +
    (localTemp != null
      ? esc(local.station.place) + ' <b>' + localTemp + '°C</b>'
      : (w.temp != null ? '<b>' + w.temp + '°C</b>' : '天氣')) + warnHtml;
  renderWeatherStrip();
  if (typeof renderSevereAlert === 'function') renderSevereAlert();
  if (typeof renderProactivePrompt === 'function') renderProactivePrompt();
  const detail = $('#weather-detail');
  detail.innerHTML =
    (local && local.station
      ? '<h3>📍 你附近天氣</h3><p>' + esc(local.station.place) +
        '（最近天文台站 · 約' + local.station.distKm.toFixed(1) +
        '公里）<b>' + local.station.value + '°C</b>' +
        (local.district
          ? ' · ' + esc(local.district.place) + '過去一小時雨量 ' +
            (local.district.max != null ? local.district.max : 0) + '毫米'
          : '') +
        (w.humidity != null ? ' · 濕度 ' + w.humidity + '%' : '') +
        (w.uv != null ? ' · 紫外線 ' + w.uv : '') + '</p>'
      : '<p class="hint">㩒「偵測位置」就會自動顯示你附近天氣（最近天文台站）。位置只喺呢部機用嚟揀最近站，唔會傳送、唔會儲存。</p>') +
    (w.warnings.length
      ? '<h3>⚠️ 生效中警告</h3>' + w.warnings.map(x =>
          '<p><span class="wx-warn">' + esc(x.name) + '</span></p>').join('') +
        (w.warningDetails || []).map(d =>
          '<p>' + esc(d).replace(/\n/g, '<br>') + '</p>').join('')
      : '<h3>⚠️ 天氣警告</h3><p>現時冇警告生效。</p>') +
    (w.forecastDesc ? '<h3>本港預測</h3><p>' + esc(w.forecastDesc) + '</p>' : '') +
    (w.outlook ? '<h3>展望</h3><p>' + esc(w.outlook) + '</p>' : '') +
    (w.general ? '<h3>天氣概況</h3><p>' + esc(w.general) + '</p>' : '') +
    (w.districts.length
      ? '<h3>過去一小時各區雨量（毫米）</h3><div class="wx-grid">' +
        w.districts.map(d => '<div class="wx-cell">' + esc(d.place) +
          '<b>' + d.max + '</b></div>').join('') + '</div>' : '') +
    (w.stations.length
      ? '<h3>各地氣溫</h3><div class="wx-grid">' +
        w.stations.map(s => '<div class="wx-cell">' + esc(s.place) +
          '<b>' + s.value + '°C</b></div>').join('') + '</div>' : '') +
    (w.forecast9.length
      ? '<h3>九天天氣預報</h3>' + w.forecast9.map(d => {
          const dt = String(d.date || '');
          const label = dt.length === 8
            ? Number(dt.slice(4, 6)) + '月' + Number(dt.slice(6, 8)) + '日' : dt;
          return '<div class="fnd-row"><span>' + label + ' ' + esc(d.week || '') +
            '</span><span>' + esc(d.weather || '') + '</span><b>' +
            d.min + '–' + d.max + '°C</b></div>';
        }).join('') : '') +
    '<p class="hint">資料：香港天文台' +
    (w.updateTime ? ' · 更新 ' + esc(w.updateTime.replace('T', ' ').slice(0, 16)) : '') +
    ' · 每 10 分鐘自動更新</p>';
}

/* --- 服務受阻即時提示 ---
   Sources (real feeds only):
   - MTR next-train API isdelay flag per line (rt.data.gov.hk)
   - TD Special Traffic News (already used for road traffic): severe
     incidents （封路／改道／暫停服務） matched to legs by location keywords
   - TD public transport notices feed added when schema confirmed. */
async function loadDisruptions() {
  if (Date.now() - state.disruptionsAt < 240000 && state.disruptions.length)
    return state.disruptions;
  const items = [];
  // MTR delay flag: one representative station per line
  try {
    const seenLine = new Map();
    DATA.routes.forEach((r, idx) => {
      if (r[0] !== 3) return;
      const lineCode = r[5].split('/')[0];
      if (!seenLine.has(lineCode))
        seenLine.set(lineCode, { name: r[1], sta: stopId(r[4][0]) });
    });
    await Promise.all([...seenLine.entries()].map(async ([lineCode, info]) => {
      const json = await httpGetJson(
        'https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line=' +
        encodeURIComponent(lineCode) + '&sta=' +
        encodeURIComponent(info.sta), 240000);
      if (json && json.isdelay === 'Y') {
        items.push({
          id: 'mtr-delay-' + lineCode,
          source: '港鐵即時班次資料',
          title: info.name + '服務延誤',
          detail: '港鐵即時資料顯示' + info.name +
            '現時有延誤，行程時間可能耐過估計。',
          lines: [info.name], modes: [3], severity: 1,
          at: (json.sys_time || '').slice(11, 16)
        });
      }
    }));
  } catch (e) { /* keep other sources */ }
  // MTR alert-page JSON (richest; fail-soft)
  try {
    const [ryg, alerts] = await Promise.all([
      httpGetJson('https://www.mtr.com.hk/alert/ryg_line_status.json', 180000),
      httpGetJson('https://www.mtr.com.hk/alert/alert.json', 180000)
    ]);
    const rygItems = parseMtrRyg(ryg);
    const alertItems = parseMtrAlerts(alerts);
    // Prefer detailed alert text; add ryg lines not covered by alerts
    items.push(...alertItems);
    rygItems.forEach(r => {
      if (!alertItems.some(a => a.lines &&
          a.lines.some(l => r.lines.includes(l)))) items.push(r);
    });
  } catch (e) { /* fall back to isdelay above */ }
  // TD planned public-transport notices (daily cache; 3.5MB file)
  try {
    const cached = storeJson('tdNoticesCache', null);
    if (cached && Date.now() - cached.at < 86400000) {
      items.push(...cached.items);
    } else {
      const xml = await httpGetText(
        'https://www.td.gov.hk/datagovhk_tis/traffic-notices/' +
        'Notices_on_Public_Transports.xml', 1);
      const notices = parseTdNotices(xml, Date.now());
      if (xml) {
        store.set('tdNoticesCache',
          JSON.stringify({ at: Date.now(), items: notices }));
        items.push(...notices);
      } else if (cached) {
        items.push(...cached.items);
      }
    }
  } catch (e) { /* ignore */ }
  // TD special traffic news: severe road incidents
  try {
    const traffic = await loadTrafficData();
    (traffic && traffic.incidents || []).forEach((inc, i) => {
      const text = (inc.heading || '') + (inc.content || '');
      if (!/封閉|封路|改道|暫停|停駛|嚴重擠塞/.test(text)) return;
      if (/現已取消|已經取消/.test(inc.content || '') &&
          !/封閉|封路|改道/.test(text)) return;
      const keywords = [inc.location, inc.district]
        .filter(Boolean)
        .flatMap(x => x.split(/[、，,／/\s]+/))
        .filter(x => x.length >= 3);
      items.push({
        id: 'td-news-' + i + '-' + (inc.at || ''),
        source: '運輸署特別交通消息',
        title: inc.heading || '交通消息',
        detail: [inc.location, inc.direction, inc.content]
          .filter(Boolean).join(' · '),
        keywords, modes: [0, 1, 2],
        severity: /暫停|停駛|全線封閉/.test(text) ? 2 : 1,
        at: inc.at || ''
      });
    });
  } catch (e) { /* ignore */ }
  state.disruptions = items;
  state.disruptionsAt = Date.now();
  renderDisruptionStrip();
  if (state.jOptions) {
    state.jOptions.forEach(o => { o._disruption = null; });
    if (state.tab === 'journey') renderJourneyResults();
  }
  return items;
}
function renderDisruptionStrip() {
  const strip = $('#disruption-strip');
  if (!strip) return;
  const items = state.disruptions.filter(d =>
    !d.id.startsWith('td-notice-'));
  if (!items.length) {
    strip.classList.add('hidden');
    strip.innerHTML = '';
    renderNoticeSummary();
    if (typeof renderSevereAlert === 'function') renderSevereAlert();
    if (typeof renderProactivePrompt === 'function') renderProactivePrompt();
    return;
  }
  const severe = items.some(d => d.severity >= 2);
  strip.classList.remove('hidden');
  strip.classList.toggle('amber', !severe);
  strip.classList.toggle('prominent', severe);
  strip.innerHTML = '<span class="banner-summary">' +
    (severe ? '⛔ 嚴重服務／交通提示：' : '⚠️') + ' 現時有 ' + items.length +
    ' 則服務／交通提示</span>' +
    items.map(d => '<br>• <b>' + esc(d.title) + '</b>' +
        (d.detail ? '：' + esc(d.detail) : '') +
        '（資料來源：' + esc(d.source) + (d.at ? ' ' + esc(d.at) : '') + '）').join('') +
      '<br><button type="button" class="btn small alert-plan-btn" data-alert-plan>🧭 搵替代搭法</button>';
  renderNoticeSummary();
  if (typeof renderSevereAlert === 'function') renderSevereAlert();
  if (typeof renderProactivePrompt === 'function') renderProactivePrompt();
}

/* --- 資料自動更新：載入已更新數據／狀態／還原 --- */
/* v2.94: website data-update parity. Updated datasets persist in
   IndexedDB (dataset ~1.5MB, too big for localStorage quota on some
   browsers); loaded once at startup into this cache. */
let _webDatasets = null, _webDatasetsPromise = null;
function webIdb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no idb')); return; }
    const req = indexedDB.open('mai-dang-che', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('datasets');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function webDatasetOp(mode, fn) {
  const db = await webIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('datasets', mode);
    const req = fn(tx.objectStore('datasets'));
    tx.oncomplete = () => resolve(req && req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('idb abort'));
  });
}
function loadWebDatasets() {
  if (_webDatasets) return Promise.resolve(_webDatasets);
  if (_webDatasetsPromise) return _webDatasetsPromise;
  _webDatasetsPromise = (async () => {
    const out = {};
    try {
      for (const k of ['dataset', 'freq', 'fares']) {
        const v = await webDatasetOp('readonly', st => st.get(k));
        if (v) out[k === 'dataset' ? 'data' : k] = v;
      }
    } catch (e) { /* built-in data still works */ }
    _webDatasets = out;
    return out;
  })();
  return _webDatasetsPromise;
}
async function webDatasetWrite(key, obj) {
  await webDatasetOp('readwrite', st => st.put(obj, key));
  if (!_webDatasets) _webDatasets = {};
  _webDatasets[key === 'dataset' ? 'data' : key] = obj;
}
async function webDatasetClear() {
  await webDatasetOp('readwrite', st => st.clear());
  _webDatasets = {};
}
function loadUpdatedDatasets() {
  const out = {};
  if (!bridge || !bridge.fileRead) {
    const c = _webDatasets || {};
    if (c.data && validateDataset(c.data, window.DATA).ok) {
      out.data = c.data;
      if (c.freq && validateFreq(c.freq, c.data.routes.length).ok)
        out.freq = c.freq;
      if (c.fares && Array.isArray(c.fares.routes)) out.fares = c.fares;
    }
    return out;
  }
  try {
    const raw = bridge.fileRead('dataset.json');
    if (raw) {
      const data = JSON.parse(raw);
      if (validateDataset(data, window.DATA).ok) out.data = data;
    }
  } catch (e) { /* fall back to bundled */ }
  try {
    const rawF = bridge.fileRead('freq.json');
    if (rawF && out.data) {
      const freq = JSON.parse(rawF);
      if (validateFreq(freq, out.data.routes.length).ok) out.freq = freq;
    }
  } catch (e) { /* bundled freq */ }
  try {
    const rawFare = bridge.fileRead('fares.json');
    if (rawFare) {
      const fares = JSON.parse(rawFare);
      if (fares && Array.isArray(fares.routes)) out.fares = fares;
    }
  } catch (e) { /* bundled fares */ }
  return out;
}
function dataStatusText() {
  const meta = state.dataMeta;
  const lines = [];
  lines.push('路線／車站資料：' + (DATA.date || '內置版') +
    (meta && meta.datasetDate && meta.datasetDate === DATA.date
      ? (meta.partial
          ? '（九巴／城巴已更新，港鐵／綠色小巴內置版）' : '（已更新版）')
      : '（內置版）'));
  lines.push(bridge
    ? '而家 App 版本：v' + currentAppVersion()
    : '而家網站版本：v' + currentAppVersion());
  lines.push('班次頻率資料：運輸署 ' + ((FREQ && FREQ.date) || '內置版'));
  lines.push('車費資料：' +
    ((FARE_DATA && FARE_DATA.date) ? FARE_DATA.date + ' 版' : '暫缺'));
  lines.push('路面交通路段幾何：' +
    ((window.TRAFFIC_SEGMENTS && window.TRAFFIC_SEGMENTS.date) || '內置版') +
    '（唔可以自動更新，要新版 app）');
  lines.push('公眾假期清單：跟網站版本更新');
  lines.push('綠色小巴路線：運輸署雙週版（可能比營辦商遲一至三星期）；' +
    '班次頻率按路線對應保留，新路線用一般估計並會標明');
  lines.push(bridge
    ? '注意：「檢查同更新資料」更新路線資料，同時檢查 App 新版；有新版會出提示，㩒一下喺 App 入面下載安裝，版面就同網站一樣。'
    : '注意：「檢查同更新資料」會下載九巴／城巴最新路線資料（港鐵／綠色小巴保留內置版），同時網站新版會自動更新。');
  if (meta && meta.updatedAt)
    lines.push('上次成功更新：' +
      new Date(meta.updatedAt).toLocaleString('zh-HK', { hour12: false }));
  return lines.join('\n');
}

/* v2.80: app self-check for a newer release. 米 updated route
   data in an old app and the layout stayed old — data update is
   not app update. On launch (Android bridge only; the website
   auto-updates) fetch the site version.txt and, if newer than
   this app, show a prompt to download the new APK. Dismiss is
   remembered per version. */

/* v2.81: native in-app update progress callback. */
function updateStatusText(state, detail) {
  const lang = curLang();
  const t = {
    checking: ['⏳ 檢查緊新版…', '⏳ 检查新版中…', '⏳ Checking for the new version…'],
    downloading: ['⬇️ 下載緊新版（' + detail + '）…唔好閂 App',
      '⬇️ 下载新版中（' + detail + '）…不要关 App',
      '⬇️ Downloading the new version (' + detail + ')… keep the app open'],
    verifying: ['🔒 核對緊檔案…', '🔒 核对档案中…', '🔒 Verifying the file…'],
    installing: ['📦 下載完成，彈出安裝畫面嗰陣㩒「安裝」就得，收藏保留。',
      '📦 下载完成，弹出安装画面时按「安装」就可以，收藏保留。',
      '📦 Downloaded — tap Install on the system screen; favourites are kept.'],
    needPermission: ['⚙️ 第一次要容許米等車安裝更新：喺彈出嘅設定頁開「容許」，返嚟再㩒一次提示。',
      '⚙️ 第一次要容许米等车安装更新：在弹出的设置页开「容许」，回来再按一次提示。',
      '⚙️ First time only: allow Mai Dang Che to install updates on the settings screen, then tap the prompt again.'],
    error: ['⚠️ 更新唔到（' + detail + '），檢查網絡再㩒一次；或者去網站下載新版。',
      '⚠️ 更新不到（' + detail + '），检查网络再按一次；或者去网站下载新版。',
      '⚠️ Update failed (' + detail + '). Check the network and tap again, or download from the website.']
  }[state] || [state, state, state];
  return lang === 'en' ? t[2] : lang === 'sc' ? t[1] : t[0];
}
if (typeof window !== 'undefined') {
  window.__updateStatus = (state, detail) => {
    const bar = $('#app-update-banner');
    const span = bar && bar.querySelector('span');
    if (span) span.textContent = updateStatusText(state, detail);
    if (state === 'error' && bar) {
      bar.onclick = null;
    }
  };
}
function currentAppVersion() {
  /* v2.82: bridge.appVersion() was hard-coded "2.0" in Java, so the
     update prompt never cleared. Trust the newer of the installed
     versionName and the bundled APP_VERSION. */
  let native = '';
  try { native = (bridge && bridge.appVersion && bridge.appVersion()) || ''; }
  catch (e) { native = ''; }
  return isNewerRelease(APP_VERSION, native) ? APP_VERSION
    : (native || APP_VERSION);
}
function appUpdateMsg(kind, ver, current) {
  const lang = curLang();
  const t = {
    checking: ['⏳ 檢查緊有冇新版 App…', '⏳ 检查有没有新版 App…',
      '⏳ Checking for a new app version…'],
    latest: ['✅ 已經係最新版（v' + current + '），唔使更新。',
      '✅ 已经是最新版（v' + current + '），不用更新。',
      '✅ Already on the latest version (v' + current + ').'],
    failed: ['⚠️ 而家查唔到新版（可能冇網絡），稍後再㩒一次；或者去網站睇最新版。',
      '⚠️ 现在查不到新版（可能没有网络），稍后再按一次；或者去网站看最新版。',
      '⚠️ Could not check for updates (maybe offline). Tap again later, or check the website.'],
    newer: ['🆕 有新版 App v' + ver + '（你而家用 v' + current +
        '）。㩒呢度即刻喺 App 入面下載安裝新版，版面同網站一樣，收藏保留。',
      '🆕 有新版 App v' + ver + '（你现在用 v' + current +
        '）。点这里即刻在 App 里面下载安装新版，版面跟网站一样，收藏保留。',
      '🆕 A newer app version v' + ver + ' is available (you have v' +
        current + '). Tap to download and install it inside the app; ' +
        'favourites are kept.']
  }[kind];
  return lang === 'en' ? t[2] : lang === 'sc' ? t[1] : t[0];
}
function showAppUpdateStatus(text) {
  const el = $('#app-update-status');
  if (!el) return;
  el.textContent = text;
  el.classList.remove('hidden');
}
async function fetchLatestAppVersion() {
  /* version.txt first, update.json as fallback — a manual check must
     not fail silently just because one file was cached/missing. */
  try {
    const r = await fetch(
      'https://ricelee1106-create.github.io/hk-transport/version.txt?r=' +
      Date.now(), { cache: 'no-store' });
    if (r.ok) {
      const v = (await r.text()).trim();
      if (parseReleaseVersion(v)) return v;
    }
  } catch (e) { /* try update.json */ }
  const r2 = await fetch(
    'https://ricelee1106-create.github.io/hk-transport/update.json?r=' +
    Date.now(), { cache: 'no-store' });
  if (!r2.ok) throw new Error('update check http ' + r2.status);
  const j = await r2.json();
  if (!j || !parseReleaseVersion(j.version))
    throw new Error('update check bad version');
  return String(j.version);
}
async function checkAppUpdate(force) {
  if (!bridge || !bridge.appVersion) return;
  /* v2.85: 米 tapped Check in Settings and saw nothing. The banner
     was prepended to #main (top of page, out of view from Settings)
     and an existing launch banner made the manual check return
     early. Manual (force) checks now always report under the
     button and move the banner next to it. */
  if (force) showAppUpdateStatus(appUpdateMsg('checking'));
  try {
    const latest = await fetchLatestAppVersion();
    const current = currentAppVersion();
    if (!isNewerRelease(latest, current)) {
      const old = $('#app-update-banner');
      if (old) old.remove();
      if (force) showAppUpdateStatus(appUpdateMsg('latest', '', current));
      return;
    }
    const ver = latest.replace(/-web\.\d+$/, '');
    if (!force && store.get('appUpdateDismissed') === ver) return;
    let bar = $('#app-update-banner');
    if (!bar) {
      const lang = curLang();
      bar = document.createElement('div');
      bar.id = 'app-update-banner';
      bar.className = 'app-update-banner';
      bar.innerHTML = '<span></span>' +
        '<button type="button" class="banner-toggle" id="app-update-dismiss">' +
        (lang === 'en' ? 'Later' : lang === 'sc' ? '稍后' : '稍後') +
        '</button>';
      bar.addEventListener('click', e => {
        if (e.target.id === 'app-update-dismiss') {
          store.set('appUpdateDismissed', ver);
          bar.remove();
          return;
        }
        if (bridge && bridge.installUpdate) {
          const span = bar.querySelector('span');
          if (span) span.textContent = updateStatusText('checking', '');
          bridge.installUpdate();
        } else {
          openUrl('https://ricelee1106-create.github.io/hk-transport/');
        }
      });
    }
    const span = bar.querySelector('span');
    if (span) span.textContent = appUpdateMsg('newer', ver, current);
    if (force) {
      /* Put it where the user just tapped and bring it into view. */
      const status = $('#app-update-status');
      if (status && status.parentNode) {
        status.parentNode.insertBefore(bar, status.nextSibling);
        showAppUpdateStatus(appUpdateMsg('newer', ver, current));
      } else {
        const main = $('#main');
        if (main) main.prepend(bar);
      }
      if (bar.scrollIntoView)
        bar.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (!bar.parentNode) {
      const main = $('#main');
      if (main) main.prepend(bar);
    }
  } catch (e) {
    if (force) showAppUpdateStatus(appUpdateMsg('failed'));
    /* launch check offline: stay silent */
  }
}
function renderDataStatus() {
  const el = $('#data-status');
  if (el) el.innerText = dataStatusText();
  const foot = $('#foot-note');
  if (foot) {
    foot.textContent = '米等車網站版 v3.34-web.1' +
      ' · 路線／車站資料：' + (DATA.date || '') +
      ' · 班次頻率：運輸署 ' + ((FREQ && FREQ.date) || '') +
      ' 版（指定時間搭法按頻率估計）· 車費：' +
      ((FARE_DATA && FARE_DATA.date) || '暫缺') +
      ' 版 · 即時班次、天氣、路面交通同服務消息係即時攞。' +
      '去「設定」可以檢查同更新資料，網站新版會自動更新。';
  }
  const dd = $('#data-date');
  if (dd) dd.innerHTML = '<span class="appbar-sub-line">九巴 · 城巴 · 港鐵 · 綠色小巴 · 嶼巴</span>' +
    '<span class="appbar-sub-line">路線資料 ' + (DATA.date || '') + '</span>' +
    '<span class="appbar-sub-line">米等車 v' + currentAppVersion() + '版本</span>';
}
async function resetDataUpdate() {
  if (bridge && bridge.fileWrite) {
    bridge.fileWrite('dataset.json', '');
    bridge.fileWrite('freq.json', '');
    bridge.fileWrite('fares.json', '');
  } else {
    try { await webDatasetClear(); } catch (e) { /* nothing stored */ }
  }
  state.dataMeta = null;
  store.set('dataMeta', '');
  $('#data-status').textContent = bridge
    ? '已還原內置資料，重新開 app 就會生效。'
    : '已還原內置資料，重新載入緊…';
  if (!bridge) setTimeout(() => window.location.reload(), 800);
}
function showDataUpdateStatus(text) {
  /* v2.85 lesson: result goes under the button the user just tapped. */
  const el = $('#data-update-status') || $('#app-update-status') ||
    $('#web-update-status');
  if (!el) return;
  el.textContent = text;
  el.classList.remove('hidden');
}

/* --- 資料自動更新流程 ---
   Downloads fresh route/stop data directly from official operator APIs,
   rebuilds the dataset on-device, validates it, and only then swaps it
   in (atomic file replace in native bridge). Frequency + fare arrays are
   carried across by route identity; their source dates stay labelled.
   Failure at any step keeps the previous data. */
let dataUpdateCancel = false;
function dataProgress(pct, text) {
  const box = $('#data-progress');
  if (!box) return;
  box.classList.remove('hidden');
  $('#data-progress-fill').style.width = Math.round(pct) + '%';
  $('#data-progress-text').textContent = text;
}
async function fetchFreshJson(url) {
  return httpGetJson(url, 1);
}
async function runDataUpdate(manual) {
  dataUpdateCancel = false;
  if (manual) showDataUpdateStatus('⏳ 檢查同更新緊資料…');
  const btn = $('#btn-data-update');
  btn.disabled = true;
  const cancelBtn = $('#btn-data-cancel');
  if (cancelBtn) cancelBtn.classList.remove('hidden');
  const check = () => { if (dataUpdateCancel) throw new Error('CANCELLED'); };
  try {
    const net = bridge && bridge.networkType ? bridge.networkType() : 'other';
    if (net === 'none' || (!bridge && navigator.onLine === false))
      throw new Error('而家冇網絡，更新唔到。');
    dataProgress(2, '下載九巴路線／車站資料…（官方 data.etabus.gov.hk）');
    const [kmbRoute, kmbStop, kmbRouteStop, mtrCsv, ctbRoutes,
           tdGmbRouteXml, tdGmbRstopXml, holidaysJson] =
      await Promise.all([
        fetchFreshJson('https://data.etabus.gov.hk/v1/transport/kmb/route/'),
        fetchFreshJson('https://data.etabus.gov.hk/v1/transport/kmb/stop/'),
        fetchFreshJson('https://data.etabus.gov.hk/v1/transport/kmb/route-stop/'),
        httpGetText('https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv', 1),
        fetchFreshJson('https://rt.data.gov.hk/v2/transport/citybus/route/CTB'),
        httpGetText('https://static.data.gov.hk/td/routes-fares-xml/ROUTE_GMB.xml', 1),
        httpGetText('https://static.data.gov.hk/td/routes-fares-xml/RSTOP_GMB.xml', 1),
        fetchFreshJson('https://www.1823.gov.hk/common/ical/tc.json')
      ]);
    check();
    if (!kmbRoute || !kmbStop || !kmbRouteStop || !ctbRoutes)
      throw new Error('有官方資料下載唔到，更新取消。');
    /* v2.94: MTR/TD-GMB sources send no CORS headers, so browsers
       cannot fetch them; website keeps those modes built-in. */
    const keepModes = [];
    if (!mtrCsv) keepModes.push(3);
    if (!tdGmbRouteXml || !tdGmbRstopXml) keepModes.push(2);
    if (bridge && keepModes.length)
      throw new Error('有官方資料下載唔到，更新取消。');
    // Citybus route-stops (~800 requests, queued 6 at a time)
    const ctbCodes = (ctbRoutes.data || []).map(r => r.route);
    const ctbRouteStops = {};
    let done = 0;
    const ctbJobs = [];
    ctbCodes.forEach(code => ['outbound', 'inbound'].forEach(dir =>
      ctbJobs.push([code, dir])));
    await Promise.all(ctbJobs.map(async ([code, dir]) => {
      check();
      const json = await fetchFreshJson(
        'https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/' +
        encodeURIComponent(code) + '/' + dir);
      ctbRouteStops[code + '-' + dir] = (json && json.data) || [];
      if (++done % 80 === 0)
        dataProgress(5 + 25 * done / ctbJobs.length,
          '下載城巴路線車站… ' + done + '/' + ctbJobs.length);
    }));
    check();
    // GMB from TD bulk XML (3 files total; biweekly edition)
    dataProgress(35, '解析運輸署綠色小巴資料…');
    const tdGmb = keepModes.includes(2)
      ? { variants: [], routeStops: {} }
      : parseTdGmb(tdGmbRouteXml, tdGmbRstopXml);
    const gmbVariants = tdGmb.variants;
    const gmbRouteStops = tdGmb.routeStops;
    if (!keepModes.includes(2) && gmbVariants.length < 500)
      throw new Error('運輸署小巴資料唔完整，更新取消。');
    check();
    // Fetch coords only for stops not in the current dataset
    const knownStop = new Set(DATA.stops.map(s => s[0] + '|' + s[1]));
    const ctbNewStops = new Set(), gmbNewStops = new Set();
    Object.values(ctbRouteStops).flat().forEach(r => {
      if (!knownStop.has('1|' + r.stop)) ctbNewStops.add(r.stop);
    });
    Object.values(gmbRouteStops).flat().forEach(r => {
      if (!knownStop.has('2|' + r.stop_id)) gmbNewStops.add(r.stop_id);
    });
    dataProgress(72, '下載新車站座標…（城巴 ' + ctbNewStops.size +
      ' 個、小巴 ' + gmbNewStops.size + ' 個）');
    const ctbStops = {}, gmbStopCoords = {};
    await Promise.all([...ctbNewStops].map(async sid => {
      const json = await fetchFreshJson(
        'https://rt.data.gov.hk/v2/transport/citybus/stop/' +
        encodeURIComponent(sid));
      if (json && json.data) ctbStops[sid] = json.data;
    }));
    await Promise.all([...gmbNewStops].map(async sid => {
      const json = await fetchFreshJson(
        'https://data.etagmb.gov.hk/stop/' + sid);
      const w = json && json.data && json.data.coordinates &&
        json.data.coordinates.wgs84;
      if (w) gmbStopCoords[String(sid)] = [w.latitude, w.longitude];
    }));
    check();
    dataProgress(80, '重建路線資料同驗證…');
    const today = new Date();
    const dateStr = today.getFullYear() + '-' + pad2(today.getMonth() + 1) +
      '-' + pad2(today.getDate());
    const built = buildDatasetFromSources({
      date: dateStr, bundled: DATA,
      kmbRoute, kmbStop, kmbRouteStop, ctbRoutes, ctbRouteStops, ctbStops,
      gmbVariants, gmbRouteStops, gmbStopCoords, mtrCsv, keepModes
    });
    const validation = validateDataset(built, DATA);
    if (!validation.ok)
      throw new Error('新資料驗證唔合格（' + validation.errs.join('；') + '）。');
    // Carry frequency + fares across by route identity; GMB headways are
    // refreshed from the freshly downloaded variants where available.
    const newFreqRoutes = remapByRouteIdentity(DATA, built,
      FREQ ? FREQ.routes : null);
    // TD GMB XML has no headways: frequency windows are carried across
    // by route identity (new routes use the labelled fallback).
    const freshHolidays = holidaysJson
      ? parseHolidays1823(holidaysJson, Date.now()) : [];
    const newFreq = {
      date: FREQ ? FREQ.date : dateStr,
      holidays: freshHolidays.length >= 10
        ? freshHolidays : (FREQ ? FREQ.holidays : []),
      routes: newFreqRoutes
    };
    const freqCheck = validateFreq(newFreq, built.routes.length);
    dataProgress(90, '寫入新資料…');
    const newFares = FARE_DATA ? { ...FARE_DATA,
      routes: remapByRouteIdentity(DATA, built, FARE_DATA.routes),
      childRoutes: FARE_DATA.childRoutes
        ? remapByRouteIdentity(DATA, built, FARE_DATA.childRoutes) : null }
      : null;
    if (bridge && bridge.fileWrite) {
      const okData = bridge.fileWrite('dataset.json', JSON.stringify(built));
      if (!okData) throw new Error('寫入新資料失敗。');
      if (freqCheck.ok)
        bridge.fileWrite('freq.json', JSON.stringify(newFreq));
      if (newFares)
        bridge.fileWrite('fares.json', JSON.stringify(newFares));
    } else {
      try {
        /* freq/fares first, dataset last = commit marker on load */
        if (freqCheck.ok) await webDatasetWrite('freq', newFreq);
        if (newFares) await webDatasetWrite('fares', newFares);
        await webDatasetWrite('dataset', built);
      } catch (e) {
        throw new Error('瀏覽器儲存唔到新資料（可能儲存空間不足或者私密模式），舊資料保留。');
      }
    }
    state.dataMeta = {
      updatedAt: Date.now(), datasetDate: dateStr,
      stops: built.stops.length, routes: built.routes.length,
      partial: keepModes.length > 0
    };
    store.set('dataMeta', JSON.stringify(state.dataMeta));
    store.set('dataLastCheck', String(Date.now()));
    dataProgress(100, '更新完成：' + built.routes.length + ' 條路線方向、' +
      built.stops.length + ' 個車站（' + dateStr + ' 版）。重新載入緊…');
    showDataUpdateStatus('✅ 資料已更新到 ' + dateStr +
      (keepModes.length
        ? '。港鐵／綠色小巴官方源瀏覽器攞唔到，保留內置版；九巴／城巴已更新。'
        : '。'));
    setTimeout(() => window.location.reload(), 1200);
  } catch (e) {
    dataProgress(0, e.message === 'CANCELLED'
      ? '已取消更新，舊資料保留。'
      : '更新失敗：' + e.message);
    if (manual && e.message !== 'CANCELLED')
      showDataUpdateStatus('⚠️ 更新失敗：' + e.message +
        '，舊資料保留，稍後再㩒一次。');
  } finally {
    btn.disabled = false;
    if (cancelBtn) cancelBtn.classList.add('hidden');
  }
}
/* GMB direction headways -> freq windows (same encoding as freq.js).
   headways shape from data.etagmb.gov.hk: [{weekdays:[bool x7],
   public_holiday:bool, headway: minutes | {min,max}, start_time,
   end_time}] — parsed defensively; unknown shapes return null. */
function gmbHeadwayToWindows(headways) {
  try {
    const wins = [];
    (headways || []).forEach(h => {
      let mask = 0;
      (h.weekdays || []).forEach((on, i) => { if (on) mask |= (1 << i); });
      if (!mask) return;
      const toMin = t => {
        const p = String(t || '').split(':');
        return p.length >= 2 ? Number(p[0]) * 60 + Number(p[1]) : null;
      };
      const start = toMin(h.start_time);
      let end = toMin(h.end_time);
      if (start == null || end == null) return;
      if (end <= start) end += 1440;
      const low = Math.max(1, Math.round((h.frequency || 15) * 10));
      const high = Math.max(low,
        Math.round((h.frequency_upper || h.frequency || 15) * 10));
      wins.push([mask, start, end, low, high,
        h.public_holiday ? 1 : 2]);
    });
    return wins.length ? wins : null;
  } catch (e) {
    return null;
  }
}
let midnightCheckTimer = null;
function armMidnightDataCheck() {
  // While the app/page stays open past midnight, check again then.
  if (midnightCheckTimer) clearTimeout(midnightCheckTimer);
  const next = new Date(); next.setHours(24, 0, 5, 0);
  midnightCheckTimer = setTimeout(() => {
    armAllWebReminders(); maybeAutoCheckData(); armMidnightDataCheck();
  }, Math.min(next.getTime() - Date.now(), 2147483647));
}
async function maybeAutoCheckData() {
  armMidnightDataCheck();
  if (store.get('dataAutoCheck') === '0') return;
  const last = Number(store.get('dataLastCheck')) || 0;
  const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
  // Daily after midnight: due if not yet checked since today's 00:00.
  if (last >= startOfToday.getTime()) return;
  if (bridge && bridge.networkType && bridge.networkType() !== 'wifi')
    return;
  if (!bridge && navigator.onLine === false) return;
  try {
    const [gtfsDate, kmbRoute] = await Promise.all([
      httpGetText(
        'https://static.data.gov.hk/td/pt-headway-en/DATA_LAST_UPDATED_DATE.csv', 1),
      fetchFreshJson('https://data.etabus.gov.hk/v1/transport/kmb/route/')
    ]);
    store.set('dataLastCheck', String(Date.now()));
    const routeCount = kmbRoute && kmbRoute.data ? kmbRoute.data.length : null;
    const prevCount = Number(store.get('dataKmbRouteCount')) || null;
    if (routeCount) store.set('dataKmbRouteCount', String(routeCount));
    const gtfs = gtfsDate ? gtfsDate.trim().split(/\r?\n/).pop() : null;
    const prevGtfs = store.get('dataGtfsDate');
    if (gtfs) store.set('dataGtfsDate', gtfs);
    /* v2.94: website built-in data can go stale between releases;
       prompt (never silent-download) when it is over a week old. */
    const staleWeb = !bridge && !(state.dataMeta &&
      state.dataMeta.datasetDate === DATA.date) &&
      DATA.date && (Date.now() - Date.parse(DATA.date)) > 7 * 86400000;
    const changed = staleWeb ||
      (prevCount && routeCount && prevCount !== routeCount) ||
      (prevGtfs && gtfs && prevGtfs !== gtfs);
    if (changed) {
      const strip = $('#disruption-strip');
      if (strip) {
        strip.classList.remove('hidden');
        strip.classList.add('amber');
        strip.innerHTML = '🆕 官方交通資料有更新，去「設定」㩒「檢查同更新資料」' +
          '就可以更新路線／車站資料（建議用 Wi-Fi）。';
      }
    }
  } catch (e) { /* silent: auto-check is best-effort */ }
}


/* --- init / wiring --- */
/* ================= v2.17 ten features (UI) ================= */
const curLang = () => {
  const l = store.get('lang');
  return ['tc', 'sc', 'en'].includes(l) ? l : 'tc';
};
const T = key => t(key, curLang());
function toastMsg(text) {
  let el = $('#hk-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'hk-toast'; el.className = 'hk-toast hidden';
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('hidden'), 3500);
}
/* 7. language (v2.31 full i18n): every rendered UI text node and
   placeholder/title/aria-label is translated by phrase table;
   originals are remembered so switching back restores 繁體.
   A MutationObserver translates dynamic renders (journey cards,
   route detail, toasts, banners) as they appear. Proper names
   (stations/routes/places) are not in the table and stay original.
   User-typed input values are never touched. */
const i18nOriginals = new WeakMap();
const i18nLastSet = new WeakMap();
const i18nAttrOriginals = new WeakMap();
let i18nObserver = null, i18nApplying = false;
function i18nSkipNode(node) {
  const el = node.parentElement;
  if (!el) return true;
  if (el.closest('script,style,textarea')) return true;
  if (el.closest('#lang-seg')) return true; // language names stay native
  if (el.closest('[data-no-i18n]')) return true; // verse text renders per-language
  return false;
}
function translateDom(root, lang) {
  if (!root || i18nApplying) return;
  i18nApplying = true;
  try {
    const walker = document.createTreeWalker(root,
      NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (i18nSkipNode(node)) continue;
      // App code may rewrite an existing node with fresh 繁體 text
      // (status lines, summaries): if current value is not what we
      // last set, it is a new original.
      if (!i18nOriginals.has(node) ||
          (i18nLastSet.has(node) &&
           node.nodeValue !== i18nLastSet.get(node))) {
        if (!/[\u4e00-\u9fff]/.test(node.nodeValue) &&
            !i18nOriginals.has(node)) continue;
        i18nOriginals.set(node, node.nodeValue);
      }
      const orig = i18nOriginals.get(node);
      const next = lang === 'tc' ? orig : translateUiText(orig, lang);
      if (node.nodeValue !== next) node.nodeValue = next;
      i18nLastSet.set(node, node.nodeValue);
    }
    const els = root.querySelectorAll ?
      [...root.querySelectorAll('[placeholder],[title],[aria-label]')] : [];
    if (root.nodeType === 1 &&
        (root.hasAttribute('placeholder') || root.hasAttribute('title') ||
         root.hasAttribute('aria-label'))) els.unshift(root);
    els.forEach(el => {
      if (el.closest('#lang-seg')) return;
      let rec = i18nAttrOriginals.get(el);
      if (!rec) { rec = {}; i18nAttrOriginals.set(el, rec); }
      for (const attr of ['placeholder', 'title', 'aria-label']) {
        const cur = el.getAttribute(attr);
        if (cur == null) continue;
        if (!(attr in rec) || cur !== rec[attr + '_set']) {
          if (!/[\u4e00-\u9fff]/.test(cur) && !(attr in rec)) continue;
          rec[attr] = cur;
        }
        const next = lang === 'tc' ? rec[attr]
          : translateUiText(rec[attr], lang);
        if (cur !== next) el.setAttribute(attr, next);
        rec[attr + '_set'] = el.getAttribute(attr);
      }
    });
    if (lang !== 'tc')
      document.title = translateUiText('米等車', lang);
    else document.title = '米等車';
  } finally { i18nApplying = false; }
}
function applyLanguage(lang) {
  store.set('lang', lang);
  document.documentElement.lang =
    lang === 'en' ? 'en' : lang === 'sc' ? 'zh-Hans' : 'zh-Hant-HK';
  $$('#lang-seg button').forEach(b =>
    b.classList.toggle('on', b.dataset.lang === lang));
  updateSettingsSummaries();
  renderCommuteCard();
  translateDom(document.body, lang);
  applyFontSize(currentFontSize()); // seg labels follow language
  renderVerseCard(); // verse text follows language
  if (typeof renderBackupCard === 'function') renderBackupCard();
  if (typeof renderHelpCard === 'function') renderHelpCard();
  if (typeof renderTourCard === 'function') renderTourCard();
  if (typeof renderNightCard === 'function') renderNightCard();
  if (typeof renderGatewayCard === 'function') renderGatewayCard();
  const gwBtn = $('#btn-home-gateway');
  if (gwBtn) gwBtn.textContent =
    (GATEWAY_STRINGS[lang] || GATEWAY_STRINGS.tc).homeBtn;
  if (!i18nObserver && typeof MutationObserver !== 'undefined') {
    i18nObserver = new MutationObserver(muts => {
      if (i18nApplying || curLang() === 'tc') return;
      for (const m of muts) {
        if (m.type === 'childList')
          m.addedNodes.forEach(n => {
            if (n.nodeType === 1) translateDom(n, curLang());
            else if (n.nodeType === 3 && n.parentElement)
              translateDom(n.parentElement, curLang());
          });
        else if (m.type === 'characterData' && m.target.parentElement)
          translateDom(m.target.parentElement, curLang());
        else if (m.type === 'attributes' && m.target.nodeType === 1)
          translateDom(m.target, curLang());
      }
    });
    i18nObserver.observe(document.body,
      { childList: true, subtree: true, characterData: true,
        attributes: true,
        attributeFilter: ['placeholder', 'title', 'aria-label'] });
  }
}
/* 3. last-bus banner html (empty when not relevant) */
function lastBusHtml(routeIdx, boardPos, alightPos, readyMs) {
  try {
    const ready = readyMs == null ? Date.now() : readyMs;
    const info = lastServiceInfo(routeIdx, boardPos,
      alightPos == null ? null : alightPos, ready);
    if (info && info.state === 'last')
      return '<div class="last-bus-banner">🌙 ' + T('thisIsLast') +
        ' · ' + clockText(info.boardMs) + '（' +
        T('lastServiceEst') + '）</div>';
    if (info && info.state === 'passed')
      return '<div class="last-bus-banner">🌙 ' +
        T('lastServiceGone') + ' · ' + clockText(info.lastMs) +
        (info.nextMs ? ' · ' + T('lastServiceNext') + ' ' +
          clockText(info.nextMs) : '') + '</div>';
    const w = lastBusWarning(routeIdx, boardPos, ready);
    if (!w || w.passed) return '';
    return '<div class="last-bus-banner">🌙 ' + T('lastBus') + ' ' +
      clockText(w.lastMs) + '（' + T('lastServiceEst') + '）</div>';
  } catch (e) { return ''; }
}
/* Option-level last-service warnings shown on the summary card,
   so a missed last connection is visible before expanding. */
function optionLastServiceHtml(o, timed) {
  try {
    const departMs = timed && o.departMs ? o.departMs : Date.now();
    const warns = optionLastServiceWarnings(o, departMs);
    if (!warns.length) return '';
    return warns.map(w => {
      const leg = o.legs[w.legIndex];
      const label = w.state === 'missed-connection'
        ? T('missedConnection')
        : w.state === 'no-service' ? T('lastServiceGone')
        : T('thisIsLast');
      return '<span class="last-bus-banner option-last">🌙 ' +
        esc(routeCode(leg.route)) + ' ' + label + ' · ' +
        clockText(w.lastMs) + '</span>';
    }).join('');
  } catch (e) { return ''; }
}
/* v3.17 無障礙模式 toggle (Settings, persisted on device). */
function accessModeOn() { return store.get('accessMode') === '1'; }
/* v3.17 首班車 banner for one leg (teaching steps). */
function firstBusHtml(routeIdx, boardPos, alightPos, readyMs) {
  try {
    const ready = readyMs == null ? Date.now() : readyMs;
    const info = firstServiceInfo(routeIdx, boardPos,
      alightPos == null ? null : alightPos, ready);
    if (!info || info.state === 'running') return '';
    if (info.state === 'first')
      return '<div class="last-bus-banner first-bus-banner">🌅 ' +
        T('thisIsFirst') + ' · ' + clockText(info.firstMs) +
        (info.exact ? '' : '（' + T('firstServiceEst') + '）') +
        '</div>';
    if (info.waitMin > 240) return '';
    return '<div class="last-bus-banner first-bus-banner">🌅 ' +
      T('notStartedYet') + ' · ' + T('firstServiceAbout') + ' ' +
      clockText(info.firstMs) +
      (info.exact ? '' : '（' + T('firstServiceEst') + '）') +
      '</div>';
  } catch (e) { return ''; }
}
/* Option-level first-service notes on the summary card. */
function optionFirstServiceHtml(o, timed) {
  try {
    const departMs = timed && o.departMs ? o.departMs : Date.now();
    const warns = optionFirstServiceWarnings(o, departMs);
    if (!warns.length) return '';
    return warns.map(w => {
      const leg = o.legs[w.legIndex];
      const label = w.state === 'first' ? T('thisIsFirst')
        : T('notStartedYet') + ' · ' + T('firstServiceAbout');
      return '<span class="last-bus-banner option-last first-bus-banner">🌅 ' +
        esc(routeCode(leg.route)) + ' ' + label + ' ' +
        clockText(w.firstMs) + '</span>';
    }).join('');
  } catch (e) { return ''; }
}
/* v3.17 班次疏咗 card label: live-vs-schedule only, device-
   observed gap, never fabricated history. */
function optionServiceGapHtml(o, timed) {
  try {
    if (timed || !o._firstEtas) return '';
    const gap = optionServiceGap(o, o._firstEtas, Date.now());
    if (!gap) return '';
    return '<span class="last-bus-banner option-last gap-banner">⚠️ ' +
      T('serviceGap') + gap.extraMin + T('serviceGapMins') + '</span>';
  } catch (e) { return ''; }
}
/* 9. MTR exit/facility hint for a leg's alighting station */
function mtrHintHtml(leg, dest) {
  if (routeMode(leg.route) !== 3) return '';
  const hint = mtrStationHint(leg.alightStop,
    dest ? dest.lat : null, dest ? dest.lng : null,
    window.MTR_EXITS || null, accessModeOn());
  return hint ? '<div class="mtr-hint">' + hint + '</div>' : ''; // hint escapes its data parts; contains nowrap spans (v2.23)
}
/* 1. full-screen big countdown */
let countdownTimer = null, countdownWake = null;
async function openCountdown(routeIdx, stopIdx, pos) {
  let ov = $('#countdown-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'countdown-overlay';
    ov.className = 'countdown-overlay hidden';
    document.body.appendChild(ov);
  }
  ov.classList.remove('hidden');
  const draw = etas => {
    const c = countdownLabel(etas);
    ov.innerHTML =
      '<button class="btn countdown-close" id="btn-countdown-close">' +
      '✕ ' + T('close') + '</button>' +
      '<div class="countdown-route">' + badgeHtml(routeIdx, stopIdx) +
      ' 往 ' + esc(routeDest(routeIdx)) + '</div>' +
      '<div class="countdown-stop">' + esc(stopName(stopIdx)) + '上車</div>' +
      '<div class="countdown-label">' + T('nextBus') + '</div>' +
      '<div class="countdown-big">' + esc(c.big) +
      (c.unit ? '<span class="countdown-unit">' + c.unit + '</span>' : '') +
      '</div><div class="countdown-sub">' + esc(c.sub) + '</div>' +
      lastBusHtml(routeIdx, pos) +
      '<p class="hint">即時班次，每 20 秒自動更新</p>';
    ov.querySelector('#btn-countdown-close')
      .addEventListener('click', closeCountdown);
  };
  draw(null);
  let lastEtas = null, tickCount = 0;
  const refresh = async () => {
    const etas = await fetchEta(routeIdx, stopIdx, pos);
    lastEtas = etas || [];
    if (!ov.classList.contains('hidden')) draw(lastEtas);
  };
  refresh();
  clearInterval(countdownTimer);
  countdownTimer = setInterval(() => {
    if (ov.classList.contains('hidden')) return;
    if (++tickCount % 20 === 0) refresh();
    else if (lastEtas) draw(lastEtas); // tick down from target time
  }, 1000);
  try {
    if (navigator.wakeLock)
      countdownWake = await navigator.wakeLock.request('screen');
  } catch (e) { /* wake lock optional */ }
}
function closeCountdown() {
  clearInterval(countdownTimer);
  const ov = $('#countdown-overlay');
  if (ov) ov.classList.add('hidden');
  if (countdownWake) { countdownWake.release().catch(() => {}); countdownWake = null; }
}
/* v2.55 share: Android WebView has no navigator.share, so the app
   must go through the native bridge (Intent chooser) first; the
   website uses navigator.share; clipboard is only the fallback.
   Text passed here never contains the URL when url is given, so
   the link appears exactly once however the receiver renders it. */
async function systemShare(title, text, url) {
  if (window.NativeBridge && NativeBridge.shareText) {
    NativeBridge.shareText(title || '', text || '', url || '');
    return true;
  }
  const payload = { title: title || '', text: text || '' };
  if (url) payload.url = url;
  if (navigator.share &&
      (!navigator.canShare || navigator.canShare(payload))) {
    await navigator.share(payload);
    return true;
  }
  return false;
}
/* v2.71 分享行程靚圖: canvas image + text together. */
function journeyShareImageData(from, to, option, fareTotal, opts) {
  const o = opts || {};
  const lang = ['tc', 'sc', 'en'].includes(o.lang) ? o.lang : 'tc';
  const nowMs = o.nowMs == null ? Date.now() : o.nowMs;
  const depMs = option.departMs != null ? option.departMs : nowMs;
  const arrMs = option.arrivalMs != null ? option.arrivalMs
    : depMs + option.total * 60000;
  const eta = !option._walkOnly &&
    (option._firstEtas || []).find(e => e && e.mins != null);
  return {
    lang,
    from: lang === 'en' && from.nameEn ? from.nameEn
      : shareName(from.name, lang),
    to: lang === 'en' && to.nameEn ? to.nameEn
      : shareName(to.name, lang),
    total: Math.round(option.total),
    fare: fareTotal, walk: Math.round(optionWalkM(option)),
    depart: clockText(depMs), arrive: clockText(arrMs),
    live: eta ? {
      checked: clockText(nowMs),
      wait: Math.max(0, Math.round(
        ((eta.at != null ? eta.at : nowMs + eta.mins * 60000) - nowMs) /
        60000)),
      departs: clockText(eta.at != null ? eta.at
        : nowMs + eta.mins * 60000),
      code: option.legs.length ? routeCode(option.legs[0].route) : ''
    } : null,
    noLive: !eta && option._liveFirst === false && !option._walkOnly,
    legs: option.legs.map(leg => ({
      code: routeCode(leg.route),
      dest: shareName(routeDest(leg.route), lang),
      board: shareName(stopName(leg.boardStop), lang),
      alight: shareName(stopName(leg.alightStop), lang),
      stops: leg.alightPos - leg.boardPos, mins: Math.round(leg.rideMin)
    }))
  };
}
function wrapCanvasText(ctx, text, x, y, maxW, lineH, maxLines) {
  const chars = String(text).split(''); let line = '', lines = 0;
  for (const ch of chars) {
    if (ctx.measureText(line + ch).width > maxW && line) {
      ctx.fillText(line, x, y); y += lineH; lines++; line = ch;
      if (maxLines && lines >= maxLines) return y;
    } else line += ch;
  }
  if (line) { ctx.fillText(line, x, y); y += lineH; }
  return y;
}
/* v2.72: share-image logo = the straw-hat badge already in the
   header. The website header img is a data URI (text-only push)
   and the Android app uses the logo.png asset, so reusing that
   src covers both; failure falls back to a text-only title. */
function loadShareLogo() {
  return new Promise(resolve => {
    try {
      const headerImg = document.querySelector('.logo img');
      const src = (headerImg && (headerImg.currentSrc || headerImg.src)) ||
        'logo.png';
      const img = new Image();
      const timer = setTimeout(() => resolve(null), 3000);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = src;
    } catch (e) { resolve(null); }
  });
}
async function makeJourneyShareImage(from, to, option, fareTotal, opts) {
  const d = journeyShareImageData(from, to, option, fareTotal, opts);
  const L = SHARE_STRINGS[d.lang];
  const IMG = {
    tc: { title: '米等車', sub: '米仔陪你等車，唔使俾廣告阻住',
      open: '㩒開即用：ricelee1106-create.github.io/hk-transport',
      change: '轉 ' },
    sc: { title: '米等车', sub: '米仔陪你等车，不用被广告阻住',
      open: '点开即用：ricelee1106-create.github.io/hk-transport',
      change: '转 ' },
    en: { title: 'Mai Dang Che',
      sub: 'No ads between you and your bus',
      open: 'Open: ricelee1106-create.github.io/hk-transport',
      change: 'Change ' }
  }[d.lang];
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0a7a4a'); g.addColorStop(1, '#0b5fa5');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const logo = await loadShareLogo();
  ctx.fillStyle = '#ffffff';
  let titleX = 64;
  if (logo) {
    ctx.drawImage(logo, 56, 28, 150, 150);
    titleX = 232;
  }
  ctx.font = '800 72px sans-serif'; ctx.fillText(IMG.title, titleX, 110);
  ctx.font = '400 36px sans-serif';
  ctx.fillText(IMG.sub, titleX, 168);
  // white card
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(48, 210, W - 96, 900, 36);
  else ctx.rect(48, 210, W - 96, 900);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.fillStyle = '#123524';
  ctx.font = '800 58px sans-serif';
  let y = wrapCanvasText(ctx, d.from + ' → ' + d.to, 88, 306, W - 176, 68, 2);
  ctx.fillStyle = '#0a7a4a'; ctx.font = '800 64px sans-serif';
  ctx.fillText(L.total + d.total + L.mins, 88, y + 30); y += 104;
  ctx.fillStyle = '#33566b'; ctx.font = '400 40px sans-serif';
  y = wrapCanvasText(ctx, L.depart + d.depart + ' · ' + L.arrive +
    d.arrive + L.estimate, 88, y, W - 176, 52, 2);
  y = wrapCanvasText(ctx, (d.fare != null ? L.fare + d.fare + ' · ' : '') +
    L.walk + d.walk + L.metres, 88, y, W - 176, 52, 2);
  if (d.live) {
    ctx.fillStyle = '#0a7a4a'; ctx.font = '700 40px sans-serif';
    y = wrapCanvasText(ctx, d.live.wait <= 0
      ? L.liveAt + d.live.checked + L.liveChecked + L.liveNow +
        d.live.departs + L.liveDeparts + d.live.code
      : L.liveAt + d.live.checked + L.liveChecked + d.live.wait +
        L.liveIn + d.live.departs + L.liveDeparts + d.live.code,
      88, y, W - 176, 52, 2);
  } else if (d.noLive) {
    ctx.fillStyle = '#b45309'; ctx.font = '700 38px sans-serif';
    y = wrapCanvasText(ctx, L.noLive, 88, y, W - 176, 50, 2);
  }
  y += 18;
  /* Legs shrink when there are many, and drawing stops at the
     card bottom (1110) so text never overlaps the footer. */
  const compact = d.legs.length > 3;
  d.legs.slice(0, 4).forEach((leg, i) => {
    if (y > 990) return;
    ctx.fillStyle = '#0b5fa5';
    ctx.font = '800 ' + (compact ? 44 : 52) + 'px sans-serif';
    y = wrapCanvasText(ctx, (i ? IMG.change : '') + leg.code +
      L.towards + leg.dest, 88, y, W - 176, compact ? 54 : 62, 2);
    ctx.fillStyle = '#123524';
    ctx.font = '400 ' + (compact ? 36 : 42) + 'px sans-serif';
    y = wrapCanvasText(ctx, leg.board + L.board + leg.alight +
      L.alight + leg.stops + L.stops + leg.mins + L.rideEnd,
      88, y, W - 176, compact ? 46 : 56, 2);
    y += compact ? 22 : 36;
  });
  ctx.fillStyle = '#ffffff'; ctx.font = '700 40px sans-serif';
  ctx.fillText(IMG.open, 64, 1200);
  ctx.font = '400 36px sans-serif';
  y = wrapCanvasText(ctx, L.identity, 64, 1264, W - 128, 44, 1);
  return new Promise(resolve => cv.toBlob(resolve, 'image/png'));
}
/* 4. share journey */
async function shareJourney(from, to, option) {
  /* Official stop names live in names.js; make sure they are in
     before building sc/en share text, and rebuild the phrase
     index so they are actually used. */
  if (curLang() !== 'tc' && !window.NAMES) {
    try {
      await loadScriptOnce('names.js');
      i18nPhraseIndex._m = null;
    } catch (e) { /* names stay original, share still works */ }
  }
  const fare = option._fare || optionFare(option, state.fareType);
  const shareOpts = { lang: curLang(), nowMs: Date.now() };
  const fareTotal = option._walkOnly ? null
    : fare && fare.known ? fare.total : null;
  const text = shareJourneyText(from, to, option, fareTotal, shareOpts);
  try {
    const blob = await makeJourneyShareImage(from, to, option,
      fareTotal, shareOpts);
    if (blob && window.NativeBridge && NativeBridge.shareImage) {
      const b64 = await new Promise(res => {
        const r = new FileReader();
        r.onload = () => res(String(r.result).split(',')[1] || '');
        r.onerror = () => res('');
        r.readAsDataURL(blob);
      });
      if (b64) { NativeBridge.shareImage(T('appName'), text, b64); return; }
    }
    if (blob && navigator.share && navigator.canShare) {
      const file = new File([blob], 'mai-dang-che-journey.png',
        { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title: T('appName'), text, files: [file] });
        return;
      }
    }
    if (blob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mai-dang-che-journey.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toastMsg('已生成行程圖，可以分享俾朋友。');
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  try {
    if (await systemShare(T('appName'), text, '')) return;
    throw new Error('no share');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    try {
      await navigator.clipboard.writeText(text);
      toastMsg(T('copied'));
    } catch (e2) {
      toastMsg(text);
    }
  }
}
/* v3.18 item 8: 節日倒數分享卡 — canvas greeting card like the
   journey share image: straw-hat logo, greeting, countdown,
   overnight-arrangement summary from the verified festival
   data, site link as text (no QR drawn, no payment QR, no
   version number). Native bridge first, web share with file,
   download/clipboard fallbacks; cancelling never falls through
   to copying. Link appears exactly once in the text. */
async function makeFestivalShareImage(data) {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0a7a4a'); g.addColorStop(1, '#0b5fa5');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const logo = await loadShareLogo();
  ctx.fillStyle = '#ffffff';
  let titleX = 64;
  if (logo) { ctx.drawImage(logo, 56, 28, 150, 150); titleX = 232; }
  const brand = data.lang === 'en' ? 'Mai Dang Che'
    : data.lang === 'sc' ? '米等车' : '米等車';
  ctx.font = '800 72px sans-serif'; ctx.fillText(brand, titleX, 110);
  ctx.font = '400 36px sans-serif';
  ctx.fillText(data.lang === 'en'
    ? 'No ads between you and your bus'
    : data.lang === 'sc' ? '米仔陪你等车，不用被广告阻住'
    : '米仔陪你等車，唔使俾廣告阻住', titleX, 168);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(48, 210, W - 96, 900, 36);
  else ctx.rect(48, 210, W - 96, 900);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.fillStyle = '#123524'; ctx.font = '800 64px sans-serif';
  let y = wrapCanvasText(ctx, data.greeting, 88, 320, W - 176, 76, 2);
  ctx.fillStyle = '#b45309'; ctx.font = '800 56px sans-serif';
  y = wrapCanvasText(ctx, '⏳ ' + data.countdownText, 88, y + 16,
                     W - 176, 66, 1);
  ctx.fillStyle = '#0a7a4a'; ctx.font = '800 48px sans-serif';
  y = wrapCanvasText(ctx, data.title, 88, y + 20, W - 176, 58, 2);
  ctx.fillStyle = '#33566b'; ctx.font = '400 40px sans-serif';
  y = wrapCanvasText(ctx, data.dateText, 88, y, W - 176, 52, 2);
  y += 14;
  ctx.fillStyle = '#123524'; ctx.font = '400 42px sans-serif';
  for (const line of data.lines) {
    if (y > 1010) break;
    y = wrapCanvasText(ctx, '• ' + line, 88, y, W - 176, 56, 4);
    y += 16;
  }
  ctx.fillStyle = '#ffffff'; ctx.font = '700 40px sans-serif';
  const open = data.lang === 'en'
    ? 'Open: ricelee1106-create.github.io/hk-transport'
    : data.lang === 'sc'
      ? '点开即用：ricelee1106-create.github.io/hk-transport'
      : '㩒開即用：ricelee1106-create.github.io/hk-transport';
  ctx.fillText(open, 64, 1200);
  ctx.font = '400 36px sans-serif';
  wrapCanvasText(ctx,
    (FEST_COUNTDOWN_STRINGS[data.lang] ||
     FEST_COUNTDOWN_STRINGS.tc).identity, 64, 1264, W - 128, 44, 1);
  return new Promise(resolve => cv.toBlob(resolve, 'image/png'));
}
async function shareFestivalCard(key) {
  if (curLang() !== 'tc' && !window.NAMES) {
    try {
      await loadScriptOnce('names.js');
      i18nPhraseIndex._m = null;
    } catch (e) { /* share still works */ }
  }
  const data = festivalShareData(Date.now(), curLang(), key);
  if (!data) return;
  const text = festivalShareText(data);
  try {
    const blob = await makeFestivalShareImage(data);
    if (blob && window.NativeBridge && NativeBridge.shareImage) {
      const b64 = await new Promise(res => {
        const r = new FileReader();
        r.onload = () => res(String(r.result).split(',')[1] || '');
        r.onerror = () => res('');
        r.readAsDataURL(blob);
      });
      if (b64) { NativeBridge.shareImage(T('appName'), text, b64); return; }
    }
    if (blob && navigator.share && navigator.canShare) {
      const file = new File([blob], 'mai-dang-che-festival.png',
        { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title: T('appName'), text, files: [file] });
        return;
      }
    }
    if (blob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mai-dang-che-festival.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toastMsg('已生成節日分享卡，可以分享俾朋友。');
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  try {
    if (await systemShare(T('appName'), text, '')) return;
    throw new Error('no share');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    try {
      await navigator.clipboard.writeText(text);
      toastMsg(T('copied'));
    } catch (e2) { toastMsg(text); }
  }
}
/* v3.15 item 1: share a one-time location snapshot with family.
   Fresh GPS fix on tap (requestLocation never uses a cached
   fix); nothing is stored — state.lastGps is session-only and
   the shared text says the snapshot does not auto-update.
   Native bridge on Android, system share on web, clipboard
   fallback; cancelling the share sheet never falls through to
   copying. Site link rides in the url field; clipboard text
   carries map link once + site link once. */
async function shareMyLocation(from, to, option, noteFn) {
  const say = noteFn || (t => toastMsg(t));
  say('偵測緊你而家位置…（只會分享㩒嗰刻嘅位置，唔會自動更新，位置唔會儲存）');
  const loc = await requestLocation();
  if (!loc || loc.lat == null) {
    say('偵測唔到位置，冇分享任何位置出去。' +
      (LOC_ERRORS[loc && loc.error] || LOC_ERRORS.TIMEOUT));
    return;
  }
  if (curLang() !== 'tc' && !window.NAMES) {
    try {
      await loadScriptOnce('names.js');
      i18nPhraseIndex._m = null;
    } catch (e) { /* names stay original, share still works */ }
  }
  const base = { lat: loc.lat, lng: loc.lng,
    accuracy: loc.accuracy, toName: to && to.name, option,
    lang: curLang(), nowMs: Date.now() };
  const text = locationShareText(base);
  try {
    if (await systemShare(T('appName'), text, SHARE_SITE_URL)) {
      say('');
      return;
    }
    throw new Error('no share');
  } catch (e) {
    if (e && e.name === 'AbortError') {
      say('已取消分享，位置冇傳送出去。');
      return;
    }
    try {
      await navigator.clipboard.writeText(
        locationShareText(Object.assign({}, base,
          { includeSite: true })));
      say('已複製位置分享文字，可以貼去 WhatsApp 俾家人。');
    } catch (e2) {
      say(text);
    }
  }
}
/* v3.15 item 3: device-only trip log + monthly fare estimate.
   Stored via the store abstraction (localStorage on web, app
   storage on Android) — never uploaded. */
function loadTripLog() {
  return sanitizeTripLog(store.get(TRIP_LOG_KEY));
}
function saveTripLog(entries) {
  store.set(TRIP_LOG_KEY,
    JSON.stringify(sanitizeTripLog(entries)));
}
function recordTrip(from, to, option, noteFn) {
  const say = noteFn || (t => toastMsg(t));
  const now = Date.now();
  if (option && option._tripLoggedAt &&
      now - option._tripLoggedAt < 5000) {
    say('啱啱已記低呢程，唔使重複㩒。');
    return;
  }
  const fare = option._walkOnly ? null
    : option._fare || optionFare(option, state.fareType);
  const entry = tripEntryFromOption(from, to, option, fare, now);
  const entries = loadTripLog();
  entries.unshift(entry);
  saveTripLog(entries);
  if (option) option._tripLoggedAt = now;
  say(entry.fare == null
    ? '已記低呢程；呢程車費資料暫缺，月結會標明未計入。喺「收藏」頁「車費月結估算」睇到。'
    : '已記低呢程（車費估計 $' + entry.fare.toFixed(1) +
      '），喺「收藏」頁「車費月結估算」睇到。');
  if (typeof renderTripLog === 'function') renderTripLog();
}
let tripConfirmClear = false;
let tripConfirmDeleteId = null;
function renderTripLog() {
  const box = $('#trip-log');
  if (!box) return;
  const entries = loadTripLog();
  const curYm = monthKeyOf(Date.now());
  if (!state.tripMonth || state.tripMonth > curYm)
    state.tripMonth = curYm;
  const ym = state.tripMonth;
  const sum = monthlyTripSummary(entries, ym);
  const today = new Date();
  const todayStr = today.getFullYear() + '-' +
    String(today.getMonth() + 1).padStart(2, '0') + '-' +
    String(today.getDate()).padStart(2, '0');
  const modeRows = Object.keys(sum.byMode).map(Number).sort()
    .map(m => '<div class="trip-mode-row"><span>' +
      esc(MODE_NAMES[m]) + '</span><span class="nowrap">$' +
      sum.byMode[m].total.toFixed(1) + ' · ' + sum.byMode[m].trips +
      ' 程</span></div>').join('');
  const entryRows = sum.entries.slice(0, 100).map(e => {
    const d = new Date(e.at);
    const dateText = (d.getMonth() + 1) + '/' + d.getDate();
    const codes = e.legs.length
      ? e.legs.map(l => l.code || MODE_NAMES[l.mode]).join(' 轉 ')
      : '步行';
    const where = (e.from || e.to)
      ? esc(e.from) + (e.from && e.to ? ' → ' : '') + esc(e.to)
      : '';
    const confirming = tripConfirmDeleteId === e.id;
    return '<div class="trip-entry"><div class="trip-entry-main">' +
      '<span class="nowrap">' + dateText + '</span> ' +
      '<b>' + esc(codes) + '</b>' +
      (e.manual ? '（手動）' : '') +
      (where ? '<br><span class="trip-where">' + where +
        '</span>' : '') +
      '</div><span class="nowrap trip-fare">' +
      (e.fare == null ? '車費資料暫缺' : '$' + e.fare.toFixed(1)) +
      '</span>' +
      (confirming
        ? '<span class="trip-confirm">確認刪除？' +
          '<button type="button" class="btn small" data-trip-del-yes="' +
          esc(e.id) + '">刪除</button>' +
          '<button type="button" class="btn small" data-trip-del-no="1">取消</button></span>'
        : '<button type="button" class="btn small" data-trip-del="' +
          esc(e.id) + '">刪除</button>') +
      '</div>';
  }).join('');
  box.innerHTML =
    '<div class="card trip-card">' +
    favHeadHtml('triplog', '🧾 車費月結估算',
      '（本月約 $' + sum.total.toFixed(1) + ' · ' +
      sum.trips + ' 程）') +
    favBodyHtml('triplog',
    '<p class="hint">搭完車喺搭法詳情㩒「搭咗呢程，記低車費」，或者喺下面手動加一程；呢度會按月計估計總車費。記錄只存喺呢部裝置，冇上載，唔會俾任何人睇到。</p>' +
    '<div class="trip-month-row">' +
    '<button type="button" class="btn small" data-trip-month="1"' +
    (ym <= shiftMonth(curYm, -24) ? ' disabled' : '') +
    '>◀ 上個月</button>' +
    '<b class="trip-month">' + ym +
    (ym === monthKeyOf(Date.now()) ? '（本月）' : '') + '</b>' +
    '<button type="button" class="btn small" data-trip-month="-1"' +
    (ym >= curYm ? ' disabled' : '') + '>下個月 ▶</button></div>' +
    '<p class="trip-total">本月估計總車費：$' +
    sum.total.toFixed(1) + ' · 程數：' + sum.trips + ' 程</p>' +
    (sum.unknown
      ? '<p class="hint">另有 ' + sum.unknown +
        ' 程車費資料暫缺，未計入總數。</p>' : '') +
    (modeRows
      ? '<p class="hint" style="margin-bottom:2px">按交通工具（估計）</p>' +
        modeRows : '') +
    '<p class="hint">⚠️ 車費係估算：巴士轉巴士轉乘優惠（BBI）冇公開電子資料，未能計入，實際俾嘅錢可能少啲；長者／小童等優惠以你揀嘅車費類型計。記錄只存喺呢部裝置，冇上載。</p>' +
    (sum.entries.length ? entryRows
      : '<p class="hint">呢個月未有記錄。搭完車喺搭法詳情㩒「搭咗呢程，記低車費」就會記低。</p>') +
    '<h3 class="about-sub">手動加一程</h3>' +
    '<div class="trip-form">' +
    '<label class="trip-field">日期' +
    '<input type="date" id="tl-date" class="fb-input" value="' +
    todayStr + '"></label>' +
    '<label class="trip-field">交通工具' +
    '<select id="tl-mode" class="fb-input">' +
    MODE_NAMES.map((n, m) => '<option value="' + m + '">' +
      esc(n) + '</option>').join('') + '</select></label>' +
    '<label class="trip-field">路線（可留空）' +
    '<input type="text" id="tl-route" class="fb-input" ' +
    'placeholder="例：68X" autocomplete="off"></label>' +
    '<label class="trip-field">車費 $（估計）' +
    '<input type="number" id="tl-fare" class="fb-input" min="0" ' +
    'step="0.1" inputmode="decimal" placeholder="0.0"></label>' +
    '</div>' +
    '<div class="btn-row">' +
    '<button type="button" class="btn primary" id="tl-add">加呢程</button>' +
    '<button type="button" class="btn" id="tl-share">📤 分享／匯出本月小結</button>' +
    '</div>' +
    '<p class="hint" id="tl-status"></p>' +
    (entries.length
      ? (tripConfirmClear
          ? '<p class="hint">真係清除全部車費記錄？清除咗唔可以復原。</p>' +
            '<div class="btn-row">' +
            '<button type="button" class="btn" id="tl-clear-yes">確認清除</button>' +
            '<button type="button" class="btn small" id="tl-clear-no">取消</button></div>'
          : '<div class="btn-row"><button type="button" class="btn small" id="tl-clear">清除全部記錄</button></div>')
      : '')) + '</div>';
  bindFavCollapse(box);
  const status = t => {
    const el = $('#tl-status');
    if (el) el.textContent = t;
  };
  box.querySelectorAll('[data-trip-month]').forEach(b =>
    b.addEventListener('click', () => {
      state.tripMonth = shiftMonth(ym, -Number(b.dataset.tripMonth));
      tripConfirmDeleteId = null;
      renderTripLog();
    }));
  box.querySelectorAll('[data-trip-del]').forEach(b =>
    b.addEventListener('click', () => {
      tripConfirmDeleteId = b.dataset.tripDel;
      renderTripLog();
    }));
  box.querySelectorAll('[data-trip-del-no]').forEach(b =>
    b.addEventListener('click', () => {
      tripConfirmDeleteId = null;
      renderTripLog();
    }));
  box.querySelectorAll('[data-trip-del-yes]').forEach(b =>
    b.addEventListener('click', () => {
      saveTripLog(loadTripLog()
        .filter(e => e.id !== b.dataset.tripDelYes));
      tripConfirmDeleteId = null;
      renderTripLog();
      const el = $('#tl-status');
      if (el) el.textContent = '已刪除嗰程記錄。';
    }));
  const add = $('#tl-add');
  if (add) add.addEventListener('click', () => {
    const res = manualTripEntry({
      dateStr: $('#tl-date').value,
      mode: $('#tl-mode').value,
      route: $('#tl-route').value,
      fare: $('#tl-fare').value === ''
        ? '' : Number($('#tl-fare').value)
    });
    if (res.error) {
      status(res.error === 'fare'
        ? '請入車費（$0 或以上）。' : '請揀日期。');
      return;
    }
    const list = loadTripLog();
    list.unshift(res.entry);
    saveTripLog(list);
    state.tripMonth = monthKeyOf(res.entry.at);
    renderTripLog();
    const el = $('#tl-status');
    if (el) el.textContent = '已加一程，月結更新咗。';
  });
  const shareBtn = $('#tl-share');
  if (shareBtn) shareBtn.addEventListener('click', async () => {
    const lang = curLang();
    const textNoSite = tripSummaryText(loadTripLog(), ym, lang,
      false);
    try {
      if (await systemShare(T('appName'), textNoSite,
          SHARE_SITE_URL)) return;
      throw new Error('no share');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(
          tripSummaryText(loadTripLog(), ym, lang, true));
        status('已複製本月小結，可以貼去任何地方。');
      } catch (e2) { status(textNoSite); }
    }
  });
  const clearBtn = $('#tl-clear');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    tripConfirmClear = true;
    renderTripLog();
  });
  const clearNo = $('#tl-clear-no');
  if (clearNo) clearNo.addEventListener('click', () => {
    tripConfirmClear = false;
    renderTripLog();
  });
  const clearYes = $('#tl-clear-yes');
  if (clearYes) clearYes.addEventListener('click', () => {
    saveTripLog([]);
    tripConfirmClear = false;
    tripConfirmDeleteId = null;
    renderTripLog();
    const el = $('#tl-status');
    if (el) el.textContent = '已清除全部車費記錄。';
  });
}
/* 2. one-tap home/work */
async function goSavedPlace(kind) {
  const place = state.savedPlaces && state.savedPlaces[kind];
  if (!place) {
    toastMsg('未設定' + (kind === 'home' ? '屋企' : '公司') +
      '：喺收藏頁「我嘅目的地」加返就得，一㩒就查到點去。');
    switchTab('settings');
    return;
  }
  if (!state.lastGps) {
    toastMsg('偵測緊你嘅位置…');
    const res = await requestLocation();
    if (!res || res.lat == null) {
      toastMsg('偵測唔到位置，請俾位置權限，或者去「去邊度」手動入起點。');
      return;
    }
  }
  state.nearbyDest = { name: place.name, nameEn: place.nameEn || '',
    subEn: place.subEn || '', lat: place.lat, lng: place.lng };
  registerPlaceNames(place);
  const inp = $('#nearby-place');
  if (inp) inp.value = place.name;
  setCentre({ lat: state.lastGps.lat, lng: state.lastGps.lng,
              label: '我嘅位置', kind: 'gps' },
    '下面即刻顯示由你位置' + (kind === 'home' ? '返屋企' : '返工') +
    '嘅搭法。', false);
  switchTab('nearby');
}
/* 5. get-off full-screen alert (web page-open watch + Android) */
let getOffWatchId = null;
let getOffVibrateTimer = null;
function getOffVibrateEnabled() {
  return store.get('getOffVibrate') !== '0';
}
function getOffBuzz() {
  if (!getOffVibrateEnabled()) return;
  try {
    if (bridge && bridge.vibrate) bridge.vibrate();
    else if (navigator.vibrate)
      navigator.vibrate([400, 200, 400, 200, 600]);
  } catch (e) { /* vibration is best-effort */ }
}
function showGetOffAlert(stopLabel) {
  let ov = $('#getoff-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'getoff-overlay';
    ov.className = 'getoff-overlay hidden';
    document.body.appendChild(ov);
  }
  ov.innerHTML = '<div class="getoff-big">🔔 ' + T('getOffNow') + '</div>' +
    '<div class="getoff-stop">' + esc(stopLabel) + '</div>' +
    '<button class="btn primary big" id="btn-getoff-ok">' +
    T('getOffOk') + '</button>' +
    (state.getOffCtx
      ? '<button class="btn big" id="btn-getoff-locshare">' +
        '📍 分享我而家位置俾家人</button>' : '');
  const locBtn = ov.querySelector('#btn-getoff-locshare');
  if (locBtn) locBtn.addEventListener('click', () => {
    const ctx = state.getOffCtx || {};
    shareMyLocation(ctx.from, ctx.to, ctx.option, null);
  });
  ov.classList.remove('hidden');
  getOffBuzz();
  // Keep buzzing every 4s until dismissed (phone in pocket).
  if (getOffVibrateTimer) clearInterval(getOffVibrateTimer);
  getOffVibrateTimer = setInterval(getOffBuzz, 4000);
  ov.querySelector('#btn-getoff-ok').addEventListener('click', () => {
    ov.classList.add('hidden');
    if (getOffVibrateTimer) clearInterval(getOffVibrateTimer);
    getOffVibrateTimer = null;
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {}
    if (getOffWatchId != null && navigator.geolocation)
      navigator.geolocation.clearWatch(getOffWatchId);
    getOffWatchId = null;
  });
}
function startGetOffWatch(leg) {
  const stops = routeStops(leg.route);
  const prevPos = leg.alightPos - 1;
  const target = { lat: stopLat(leg.alightStop), lng: stopLat(leg.alightStop) };
  target.lng = stopLng(leg.alightStop);
  const prev = prevPos > leg.boardPos
    ? { lat: stopLat(stops[prevPos]), lng: stopLng(stops[prevPos]) } : null;
  if (!navigator.geolocation || !navigator.geolocation.watchPosition)
    return false;
  if (getOffWatchId != null)
    navigator.geolocation.clearWatch(getOffWatchId);
  let fired = false;
  getOffWatchId = navigator.geolocation.watchPosition(p => {
    if (fired) return;
    const here = { lat: p.coords.latitude, lng: p.coords.longitude };
    state.lastGps = here;
    const dAlight = haversine(here.lat, here.lng, target.lat, target.lng);
    const dPrev = prev
      ? haversine(here.lat, here.lng, prev.lat, prev.lng) : Infinity;
    if (dAlight < 500 || dPrev < 250) {
      fired = true;
      showGetOffAlert(stopName(leg.alightStop) + ' · ' + T('getOffAt'));
    }
  }, () => {}, { enableHighAccuracy: true, maximumAge: 10000 });
  return true;
}
/* 8. favourite-route traffic chips */
async function updateFavTraffic() {
  const box = $('#fav-results');
  if (!box || !state.favs.length) return;
  const traffic = await loadTrafficData();
  if (!traffic) return;
  let congested = 0;
  state.favs.forEach((f, i) => {
    const el = box.querySelector('[data-fav-traffic="' + i + '"]');
    const resolved = favKeyIndex.get(f.key);
    if (!el || !resolved) return;
    const [r, pos] = resolved;
    const stops = routeStops(r);
    const leg = { route: r, boardPos: pos,
      alightPos: Math.min(pos + 10, stops.length - 1),
      boardStop: stops[pos],
      alightStop: stops[Math.min(pos + 10, stops.length - 1)] };
    const sum = summariseLegTraffic(leg, traffic);
    const label = { smooth: '🟢 暢順', slow: '🟡 緩慢',
      congested: '🔴 擠塞', nodata: '⚪ 冇車速資料',
      mtr: '🚇 港鐵' }[sum.status] || '';
    el.textContent = label;
    el.className = 'traffic-chip ' + sum.status;
    if (sum.status === 'congested') congested++;
    const card = el.closest('.result-card');
    if (card) card.classList.toggle('fav-congested',
      sum.status === 'congested');
  });
  let banner = box.querySelector('.fav-traffic-banner');
  if (congested > 0) {
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'fav-traffic-banner last-bus-banner';
      box.prepend(banner);
    }
    banner.textContent = '🔴 你有 ' + congested +
      ' 條收藏路線而家擠塞，考慮提早出門或者轉搭港鐵。';
  } else if (banner) banner.remove();
}
/* 10. daily commute card */
async function renderCommuteCard() {
  const box = $('#commute-card');
  if (!box) return;
  syncDestChrome();
  if (store.get('commuteOff') === '1') { box.innerHTML = ''; return; }
  const hour = new Date().getHours();
  const dir = commuteDirection(hour);
  const sp = state.savedPlaces || {};
  const fromP = dir === 'work' ? sp.home : sp.work;
  const toP = dir === 'work' ? sp.work : sp.home;
  const collapsed = store.get('commuteCollapsed') === '1';
  const w = state.weather;
  const wx = w ? (w.conditions || '') + ' ' +
    (w.temp != null ? w.temp + '°C' : '') +
    ((w.warnings || []).length
      ? ' ⚠️ ' + w.warnings.map(x => x.name).join('、') : '')
    : '天氣載入中…';
  const alerts = state.disruptions && state.disruptions.length
    ? '⚠️ ' + state.disruptions.length + ' 則服務／交通提示'
    : '✅ 暫時冇服務受阻提示';
  let journeyLine = '';
  if (fromP && toP) {
    try {
      const opts = planJourneyDiverse(
        { name: fromP.name, lat: fromP.lat, lng: fromP.lng },
        { name: toP.name, lat: toP.lat, lng: toP.lng },
        new Set([0, 1, 2, 3, 4]), { maxResults: 10 });
      if (opts.length) {
        const best = sortOptions(opts, 'fast', state.fareType)[0];
        journeyLine = (dir === 'work' ? '💼 返工' : '🏠 返屋企') + '：' +
          (best._walkOnly ? '🚶 步行直達'
            : best.legs.map(l => routeCode(l.route)).join(' → ')) +
          '，約 ' + Math.round(best.total) + ' 分鐘（估計）';
      }
    } catch (e) { /* decorative */ }
  } else {
    journeyLine = '設定屋企同公司之後，呢度會顯示' +
      (dir === 'work' ? '返工' : '返屋企') + '最快搭法。';
  }
  box.innerHTML = '<div class="card commute-card">' +
    '<div class="commute-head"><b>🌅 ' + T('commute') + '</b>' +
    '<button class="btn small" id="btn-commute-toggle">' +
    (collapsed ? '展開 ▸' : '收起 ▴') + '</button></div>' +
    (collapsed ? '' :
      '<div class="commute-body"><div>' + esc(wx) + '</div>' +
      '<div>' + esc(journeyLine) + '</div>' +
      '<div>' + esc(alerts) + '</div>' +
      '<div class="commute-favs" id="commute-favs"></div></div>') +
    '</div>';
  const tg = box.querySelector('#btn-commute-toggle');
  if (tg) tg.addEventListener('click', () => {
    store.set('commuteCollapsed', collapsed ? '0' : '1');
    renderCommuteCard();
  });
  if (!collapsed && state.favs.length) {
    const favBox = box.querySelector('#commute-favs');
    const lines = [];
    for (const f of state.favs.slice(0, 3)) {
      const resolved = favKeyIndex.get(f.key);
      if (!resolved) continue;
      const [r, pos] = resolved;
      const etas = await fetchEta(r, routeStops(r)[pos], pos);
      const mins = etas && etas.length && etas[0].mins != null
        ? etas[0].mins : null;
      lines.push('⭐ ' + f.code + ' 往' + f.dest + '：' +
        (mins == null ? '暫時冇即時班次'
          : mins <= 0 ? '即將到站' : mins + ' 分鐘'));
    }
    if (favBox && lines.length)
      favBox.innerHTML = lines.map(esc).join('<br>');
  }
}
function initV217() {
  const homeBtn = $('#btn-go-home'), workBtn = $('#btn-go-work');
  if (homeBtn) homeBtn.addEventListener('click', () => goSavedPlace('home'));
  if (workBtn) workBtn.addEventListener('click', () => goSavedPlace('work'));
  $$('#lang-seg button').forEach(b =>
    b.addEventListener('click', () => applyLanguage(b.dataset.lang)));
  const commuteToggle = $('#commute-toggle');
  if (commuteToggle) {
    commuteToggle.checked = store.get('commuteOff') !== '1';
    commuteToggle.addEventListener('change', () => {
      store.set('commuteOff', commuteToggle.checked ? '0' : '1');
      renderCommuteCard();
    });
  }
  const rainToggle = $('#rain-toggle');
  if (rainToggle) {
    rainToggle.checked = store.get('rainBoost') !== '0';
    rainToggle.addEventListener('change', () => {
      store.set('rainBoost', rainToggle.checked ? '1' : '0');
      if (state.jOptions) renderJourneyResults();
      renderInlineJourneyBox();
    });
  }
  const accessToggle = $('#access-mode-toggle');
  if (accessToggle) {
    accessToggle.checked = accessModeOn();
    accessToggle.addEventListener('change', () => {
      store.set('accessMode', accessToggle.checked ? '1' : '0');
      if (state.jOptions) renderJourneyResults();
      renderInlineJourneyBox();
    });
  }
  /* v3.18 item 9: smart-suggestion toggle + clear history. */
  const smartToggle = $('#smart-suggest-toggle');
  if (smartToggle) {
    smartToggle.checked = store.get('smartSuggestOff') !== '1';
    smartToggle.addEventListener('change', () => {
      store.set('smartSuggestOff', smartToggle.checked ? '0' : '1');
      if (typeof renderHomeCommon === 'function') renderHomeCommon();
    });
  }
  const clearHistBtn = $('#btn-clear-search-history');
  if (clearHistBtn) clearHistBtn.addEventListener('click', () => {
    state.recents = [];
    store.set('recentJourneys', '[]');
    clearPlaceHistory();
    renderSavedBox();
    if (typeof renderHomeCommon === 'function') renderHomeCommon();
    const st = $('#clear-history-status');
    if (st) st.textContent = '已清除搜尋歷史，智能建議會重新學習。';
    toastMsg('已清除搜尋歷史。');
  });
  applyLanguage(curLang());
  startEtaTicker();
  renderCommuteCard();
}

/* ================= v2.44 batch (1,2,5,6,7,8) ================= */
/* 6. Lazy datasets: initial load is data.js + app.js only.
   freq/fares/access/traffic/names/exits load at idle; Leaflet
   loads when a map is opened (or idle). Offline: service worker
   precaches all files; Android assets are local. */
const _scriptPromises = {};
function loadScriptOnce(src) {
  if (_scriptPromises[src]) return _scriptPromises[src];
  _scriptPromises[src] = new Promise(resolve => {
    if (typeof document === 'undefined') { resolve(false); return; }
    const el = document.createElement('script');
    el.src = src; el.async = true;
    const timer = setTimeout(() => resolve(false), 4000);
    el.onload = () => { clearTimeout(timer); resolve(true); };
    el.onerror = () => { clearTimeout(timer); resolve(false); };
    document.head.appendChild(el);
  });
  return _scriptPromises[src];
}
let _coreDataPromise = null;
function ensureCoreDatasets() {
  if (window.FREQ && window.FARES && window.ACCESS &&
      window.TRAFFIC_SEGMENTS && window.NAMES && window.MTR_EXITS)
    return Promise.resolve(true);
  if (_coreDataPromise) return _coreDataPromise;
  _coreDataPromise = (async () => {
    if (!bridge) { try { await loadWebDatasets(); } catch (e) {} }
    const updated = (typeof loadUpdatedDatasets === 'function')
      ? loadUpdatedDatasets() : {};
    await Promise.all([
      window.FREQ ? null : loadScriptOnce('freq.js'),
      window.FARES ? null : loadScriptOnce('fares.js'),
      window.ACCESS ? null : loadScriptOnce('access.js'),
      window.TRAFFIC_SEGMENTS ? null : loadScriptOnce('traffic-segments.js'),
      window.NAMES ? null : loadScriptOnce('names.js'),
      window.MTR_EXITS ? null : loadScriptOnce('exits.js')
    ]);
    if (!FREQ) initFreq(updated.freq || window.FREQ);
    if (!FARE_DATA) initFares(updated.fares || window.FARES);
    if (!ACCESS_DATA) initAccess(window.ACCESS);
    if (!trafficSegs.length) initTrafficSegments(window.TRAFFIC_SEGMENTS);
    if (curLang() !== 'tc') translateDom(document.body, curLang());
    renderDataStatus();
  checkAppUpdate();
    return true;
  })();
  return _coreDataPromise;
}
async function ensureJourneyDatasets() {
  if (window.FREQ && window.FARES && window.ACCESS &&
      window.TRAFFIC_SEGMENTS) return true;
  // Wait at most 1.2s: planner has labelled fallbacks, never hang search.
  await Promise.race([ensureCoreDatasets(),
    new Promise(r => setTimeout(r, 1200))]);
  return true;
}
let _leafletPromise = null;
function ensureLeaflet() {
  if (typeof L !== 'undefined') return Promise.resolve(true);
  if (_leafletPromise) return _leafletPromise;
  _leafletPromise = (async () => {
    if (!document.querySelector('link[href="leaflet.css"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = 'leaflet.css';
      document.head.appendChild(link);
    }
    return loadScriptOnce('leaflet.js');
  })();
  return _leafletPromise;
}

/* 1. 首頁「我嘅常用」 */
/* v3.00 home destination ETA: fastest-estimate minutes under each
   quick button, computed async after render from the last known
   position (session GPS, else the manually chosen centre) with
   the normal planner — frequency estimates only, no live API
   calls. Cached 5 min per destination + ~100 m position cell.
   Unknown position / no sensible option keeps 「㩒入查時間」. */
const homeDestEtaCache = new Map();
function homeDestOrigin() {
  if (state.lastGps) return state.lastGps;
  if (state.centre && state.centre.lat != null) return state.centre;
  return null;
}
function fillHomeDestEtas(box, dests) {
  const origin = homeDestOrigin();
  if (!origin) return;
  dests.forEach((d, i) => {
    const el = box.querySelector('[data-home-dest-eta="' +
      (window.CSS && CSS.escape ? CSS.escape(d.id) : d.id) + '"]');
    if (!el) return;
    const key = d.id + '|' + origin.lat.toFixed(3) + ',' +
      origin.lng.toFixed(3);
    const hit = homeDestEtaCache.get(key);
    const big = d.kind === 'home' || d.kind === 'work';
    const show = est => {
      if (!el.isConnected || !est) return;
      el.textContent = big
        ? fastestSummaryText(est, curLang())
        : est.walk
          ? '🚶 步行約 ' + est.mins + ' 分鐘'
          : '約 ' + est.mins + ' 分鐘到';
      /* v3.18 item 4: home/work buttons then try a live ETA for
         the fastest first leg; success relabels the wait 即時,
         failure keeps the honest estimate. */
      if (big && est && !est.walk && est.route != null &&
          typeof fetchEta === 'function') {
        fetchEta(est.route, est.boardStop, est.boardPos)
          .then(etas => {
            const first = (etas || []).find(e => e &&
              (e.mins != null || e.at != null));
            if (!first || !el.isConnected) return;
            const liveWait = first.at != null
              ? (first.at - Date.now()) / 60000 : first.mins;
            el.textContent = fastestSummaryText(est, curLang(),
                                                liveWait);
          }).catch(() => {});
      }
    };
    if (hit && Date.now() - hit.at < 300000) { show(hit.est); return; }
    // Yield between destinations so home render never blocks;
    // start after any tap-search + auto-scroll has settled.
    setTimeout(() => {
      const est = destFastestSummary(origin, d.place);
      homeDestEtaCache.set(key, { at: Date.now(), est });
      show(est);
    }, 700 + i * 50);
  });
}
let homeSmartSuggestions = [];
async function renderHomeCommon() {
  const box = $('#home-common');
  if (!box) return;
  const collapsed = store.get('homeCommonCollapsed') === '1';
  const sp = state.savedPlaces || {};
  const favs = (state.favs || []).slice(0, 6);
  let body = '';
  let homeDests = [];
  if (!collapsed) {
    // v2.90: one-tap destinations (max 4, most-used first) replace
    // the old home/work pair — home/work migrated into the list.
    // v3.18 item 4: saved home/work get their own big buttons
    // first (返屋企/返工 + fastest summary line), other saved
    // destinations fill the remaining slots up to the same 4.
    const allDests = sortDestinations(state.favDests);
    const hw = homeWorkDests(state.favDests);
    const bigDests = [hw.home, hw.work].filter(Boolean);
    const otherDests = allDests
      .filter(d => !bigDests.some(b => b.id === d.id))
      .slice(0, Math.max(0, 4 - bigDests.length));
    const dests = [...bigDests, ...otherDests];
    homeDests = dests;
    const destBtn = (d, big) =>
      '<button type="button" class="btn primary home-common-go' +
      (big ? ' home-work-go' : '') + '" data-home-dest="' +
      esc(d.id) + '">' +
      (big
        ? '<span class="home-work-title">' + d.icon + ' ' +
          (d.kind === 'work' ? '返工' : '返屋企') + '</span>'
        : d.icon + ' ' + esc(d.label)) +
      '<span class="home-dest-sub">' + esc(d.place.name) +
      '</span><span class="home-dest-eta" data-home-dest-eta="' +
      esc(d.id) + '">㩒入查時間</span></button>';
    if (bigDests.length) {
      body += '<p class="hint home-common-sub">一㩒返屋企／返工</p>' +
        '<div class="home-common-actions home-work-actions">' +
        bigDests.map(d => destBtn(d, true)).join('') + '</div>';
    }
    if (otherDests.length) {
      body += '<p class="hint home-common-sub">一㩒查點去嘅目的地</p>' +
        '<div class="home-common-actions">' +
        otherDests.map(d => destBtn(d, false)).join('') + '</div>';
    }
    if (!dests.length) {
      body += '<p class="hint">未有收藏目的地：加屋企、公司等等，' +
        '之後一㩒就自動偵測位置查點去。</p>' +
        '<div class="btn-row"><button type="button" ' +
        'class="btn small primary" data-home-add-dest>' +
        '去收藏目的地</button></div>';
    }
    /* v3.18 item 9: on-device smart suggestions (recent searches
       + favourite usage / time-of-day). Settings can turn this
       off and clear the history; nothing leaves the device. */
    if (store.get('smartSuggestOff') !== '1') {
      const suggestions = smartSuggestions(state.recents,
                                           state.favDests,
                                           Date.now());
      if (suggestions.length) {
        const reasons = SMART_REASON_STRINGS[curLang()] ||
          SMART_REASON_STRINGS.tc;
        body += '<p class="hint home-common-sub">💡 你可能想去</p>' +
          '<div class="home-smart-actions">' +
          suggestions.map((sg, i) =>
            '<button type="button" class="btn home-smart-go" ' +
            'data-home-smart="' + i + '">' + sg.icon + ' ' +
            esc(sg.label) + '<span class="home-dest-sub">' +
            esc(reasons[sg.reason] || '') + '</span></button>')
            .join('') + '</div>' +
          '<p class="hint home-smart-privacy">' +
          '🔒 只喺你部機計算，唔會上傳</p>';
        homeSmartSuggestions = suggestions;
      } else homeSmartSuggestions = [];
    } else homeSmartSuggestions = [];
    if (favs.length) {
      body += '<p class="hint home-common-sub">常用路線下一班</p>' +
        favs.map((f, i) => {
          const resolved = favKeyIndex.get(f.key);
          return '<div class="home-common-row"' +
            (resolved ? ' data-open-route="' + resolved[0] +
              '" data-board-pos="' + resolved[1] +
              '" data-detail-source="favs"' : '') + '>' +
            favBadgeHtml(f, resolved) +
            '<span class="home-common-dest">往 ' + esc(f.dest) +
            '<span class="sub"> · ' + esc(f.stopName) + '上車</span></span>' +
            '<span class="eta-row" data-home-eta="' + i + '">' +
            etaChipsHtml(null) + '</span></div>';
        }).join('');
    } else {
      body += '<p class="hint">未有收藏路線：去「附近」或者「查路線」㩒 ☆ 收藏常用車，之後一開網站就喺度睇到下一班。</p>' +
        '<div class="btn-row"><button type="button" class="btn small primary" data-home-add-fav>去收藏常用車</button></div>';
    }
  }
  box.innerHTML = '<div class="card home-common-card">' +
    '<div class="commute-head"><b>⭐ 我嘅常用</b>' +
    '<button type="button" class="btn small" id="btn-home-common-toggle">' +
    (collapsed ? '展開 ▸' : '收起 ▴') + '</button></div>' + body + '</div>';
  const tg = box.querySelector('#btn-home-common-toggle');
  if (tg) tg.addEventListener('click', () => {
    store.set('homeCommonCollapsed', collapsed ? '0' : '1');
    renderHomeCommon();
  });
  box.querySelectorAll('[data-home-dest]').forEach(b =>
    b.addEventListener('click', () => {
      const d = sortDestinations(state.favDests)
        .find(x => x.id === b.dataset.homeDest);
      if (d) goToDestination(d);
    }));
  box.querySelectorAll('[data-home-smart]').forEach(b =>
    b.addEventListener('click', () => {
      const sg = homeSmartSuggestions[Number(b.dataset.homeSmart)];
      if (!sg) return;
      const dest = (sg.destId && sortDestinations(state.favDests)
        .find(x => x.id === sg.destId)) || {
        id: 'smart-' + sg.name, label: sg.label, icon: sg.icon,
        place: { name: sg.name, nameEn: sg.nameEn || '',
                 lat: sg.lat, lng: sg.lng } };
      goToDestination(dest);
    }));
  const addDestBtn = box.querySelector('[data-home-add-dest]');
  if (addDestBtn) addDestBtn.addEventListener('click', () =>
    switchTab('favs'));
  const addBtn = box.querySelector('[data-home-add-fav]');
  if (addBtn) addBtn.addEventListener('click', () => switchTab('routes'));
  if (!collapsed && homeDests.length) fillHomeDestEtas(box, homeDests);
  if (!collapsed) {
    favs.forEach(async (f, i) => {
      const resolved = favKeyIndex.get(f.key);
      const el = box.querySelector('[data-home-eta="' + i + '"]');
      if (!el) return;
      if (!resolved) {
        el.innerHTML = '<span class="eta-chip none">搵唔返收藏</span>';
        return;
      }
      const [r, pos] = resolved;
      const etas = await fetchEta(r, routeStops(r)[pos], pos);
      if (el.isConnected) el.innerHTML = (etas ? etaChipsHtml(etas) : etaFailedHtml());
    });
  }
  clearInterval(state.homeCommonTimer);
  if (!collapsed && favs.length)
    state.homeCommonTimer = setInterval(() => {
      if (state.tab === 'journey' && !document.hidden) renderHomeCommon();
    }, 30000);
}

/* 2. 一㩒分享俾朋友 */
async function shareApp() {
  const text = shareAppText();
  try {
    if (await systemShare('米等車', shareAppText(null, false),
        SHARE_APP_URL)) return;
    throw new Error('no share');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    try {
      await navigator.clipboard.writeText(text);
      toastMsg('已複製分享文字，可以貼去 WhatsApp 俾朋友。');
    } catch (e2) { toastMsg(text); }
  }
}

/* 5. 事故／打風醒目提示 */
function renderSevereAlert() {
  const box = $('#severe-alert');
  if (!box) return;
  const wx = severeWeatherItems(state.weather);
  const severe = (state.disruptions || []).filter(d =>
    d.severity >= 2 && !d.id.startsWith('td-notice-'));
  if (!wx.length && !severe.length) {
    box.classList.add('hidden'); box.innerHTML = ''; return;
  }
  const key = severeAlertKey(wx, severe);
  const today = new Date().toDateString();
  let stored = null;
  try { stored = JSON.parse(store.get('severeAlertCollapsed') || 'null'); }
  catch (e) { stored = null; }
  const collapsed = severeAlertCollapsed(key, stored, today);
  const count = wx.length + severe.length;
  const first = wx.length ? wx[0] + '生效中' : severe[0].title;
  const summary = '⚠️ ' + first +
    (count > 1 ? ' 等 ' + count + ' 項嚴重提示' : '');
  const toggle = '<button type="button" class="severe-alert-toggle" ' +
    'data-severe-toggle aria-expanded="' + (!collapsed) + '">' +
    (collapsed ? '展開 ▸' : '收起 ▴') + '</button>';
  if (collapsed) {
    box.innerHTML = '<div class="severe-alert-line">' +
      '<span class="severe-alert-summary">' + esc(summary) + '</span>' +
      toggle + '</div>';
  } else {
    const lines = [];
    wx.forEach(n => lines.push('🌪 <b>' + esc(n) + '</b>生效中（資料來源：香港天文台）'));
    severe.forEach(d => lines.push('⛔ <b>' + esc(d.title) + '</b>' +
      (d.detail ? '：' + esc(d.detail) : '') +
      '（資料來源：' + esc(d.source) + (d.at ? ' ' + esc(d.at) : '') + '）'));
    box.innerHTML = '<div class="severe-alert-line">' +
      '<span class="severe-alert-title">⚠️ 嚴重服務／天氣提示</span>' +
      toggle + '</div>' +
      lines.map(l => '<div>' + l + '</div>').join('') +
      '<div class="hint">服務可能暫停或者改道，出門前請再核對官方公布。</div>' +
      '<button type="button" class="btn small alert-plan-btn" data-alert-plan>🧭 搵替代搭法</button>';
  }
  box.dataset.severeKey = key;
  box.classList.toggle('collapsed', collapsed);
  box.classList.remove('hidden');
}
function renderProactivePrompt() {
  const box = $('#proactive-prompt');
  if (!box) return;
  const today = new Date().toDateString();
  let dismissed = {};
  try { dismissed = JSON.parse(store.get('proactiveDismissed') || '{}'); }
  catch (e) { dismissed = {}; }
  const items = proactivePromptItems(state.weather, state.disruptions, localWeather())
    .filter(it => dismissed[it.kind] !== today);
  if (!items.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  box.innerHTML = items.map(it =>
    '<div class="proactive-item"><b>' + esc(it.title) + '</b>' +
    '<div>' + esc(it.detail) + '</div>' +
    '<div class="proactive-actions">' +
    '<button type="button" class="btn small alert-plan-btn" data-alert-plan>🧭 搵替代搭法</button>' +
    '<button type="button" class="btn small" data-proactive-dismiss="' +
    it.kind + '">知道喇</button></div></div>').join('');
  box.classList.remove('hidden');
}
function openAlternativePlanner() {
  switchTab('journey');
  const st = $('#j-status');
  if (st) st.textContent = '入起點同目的地搜尋替代搭法；受事故影響嘅搭法會標明，嚴重受影響會排後。';
  const to = $('#j-to');
  if (to && !to.value) to.focus();
  window.scrollTo(0, 0);
}

/* 7. 車站頁 */
async function loadStationEtas(stopIdx) {
  const list = stationRouteList(stopIdx).slice(0, 40);
  list.forEach(async (item, i) => {
    const etas = await fetchEta(item.route, item.stop, item.pos);
    if (state.stationStop !== stopIdx) return;
    const el = document.querySelector('[data-station-eta="' + i + '"]');
    if (el) el.innerHTML = (etas ? etaChipsHtml(etas,
      { route: item.route, pos: item.pos }) : etaFailedHtml());
  });
}
function openStation(stopIdx) {
  if (stopIdx == null || !DATA.stops[stopIdx]) return;
  state.stationStop = stopIdx;
  const list = stationRouteList(stopIdx);
  $('#station-title').textContent = '🚏 ' + stopName(stopIdx);
  $('#station-body').innerHTML =
    '<div class="card"><b>呢個站所有路線</b>' +
    '<p class="hint" style="margin:4px 0 0">㩒路線睇全線等車時間 · 即時時間 30 秒自動更新</p></div>' +
    (list.length ? list.slice(0, 40).map((item, i) => {
      const r = item.route;
      return '<div class="result-card" data-open-route="' + r +
        '" data-board-pos="' + item.pos + '" data-detail-source="station">' +
        '<div class="rc-top">' + badgeHtml(r, item.stop) +
        '<div class="rc-dest">往 ' + esc(routeDest(r)) + '</div>' +
        starHtml(r, item.stop) + '</div>' +
        '<div class="rc-sub">' + MODE_NAMES[routeMode(r)] +
        gmbLiveBadgeHtml(r) +
        (routeExtra(r) ? ' · ' + esc(routeExtra(r)) : '') +
        ' · ' + esc(stopName(item.stop)) + '上車</div>' +
        '<div class="eta-row" data-station-eta="' + i + '">' +
        etaChipsHtml(null) + '</div></div>';
    }).join('')
      : '<div class="empty">暫時冇路線資料</div>');
  const ov = $('#station-overlay');
  ov.classList.remove('hidden');
  ov.scrollTop = 0;
  loadStationEtas(stopIdx);
  clearInterval(state.stationTimer);
  state.stationTimer = setInterval(() => {
    if (state.stationStop === stopIdx &&
        !ov.classList.contains('hidden')) loadStationEtas(stopIdx);
  }, 30000);
}
function closeStation() {
  state.stationStop = null;
  clearInterval(state.stationTimer);
  $('#station-overlay').classList.add('hidden');
}

/* 8. 最近更新 */
function renderChangelog() {
  const box = $('#changelog-list');
  if (!box) return;
  const idx = curLang() === 'sc' ? 2 : curLang() === 'en' ? 3 : 1;
  box.innerHTML = changelogVisible().map(row =>
    '<div class="changelog-row"><span class="changelog-meta"><b>' +
    esc(row[0]) + '</b>' +
    (CHANGELOG_DATES[row[0]]
      ? '<time class="changelog-time">' + esc(CHANGELOG_DATES[row[0]]) + '</time>'
      : '') +
    '</span><span>' + esc(row[idx]) + '</span></div>').join('');
}

function initV244() {
  window.__hk244 = { state, renderSevereAlert, openStation, shareApp };
  renderHomeCommon();
  renderChangelog();
  document.addEventListener('click', e => {
    const aboutFb = e.target.closest('[data-about-feedback]');
    if (aboutFb) {
      const card = document.querySelector('#tab-settings .set-card[data-set-key="feedback"]');
      if (card) {
        const body = card.querySelector('.set-body');
        if (body && body.classList.contains('hidden')) card.querySelector('.set-head').click();
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    const shareBtn = e.target.closest('[data-share-app]');
    if (shareBtn) { shareApp(); return; }
    const dismissBtn = e.target.closest('[data-proactive-dismiss]');
    if (dismissBtn) {
      let d = {};
      try { d = JSON.parse(store.get('proactiveDismissed') || '{}'); }
      catch (err) { d = {}; }
      d[dismissBtn.dataset.proactiveDismiss] = new Date().toDateString();
      store.set('proactiveDismissed', JSON.stringify(d));
      renderProactivePrompt(); return;
    }
    const severeToggle = e.target.closest('[data-severe-toggle]');
    if (severeToggle) {
      const box = $('#severe-alert');
      const key = box && box.dataset.severeKey;
      if (box && box.classList.contains('collapsed')) {
        store.remove('severeAlertCollapsed');
      } else if (key) {
        store.set('severeAlertCollapsed', JSON.stringify(
          { key, day: new Date().toDateString() }));
      }
      renderSevereAlert(); return;
    }
    const alertBtn = e.target.closest('[data-alert-plan]');
    if (alertBtn) {
      e.preventDefault(); e.stopPropagation();
      openAlternativePlanner(); return;
    }
    const stationBtn = e.target.closest('[data-open-station]');
    if (stationBtn && !e.target.closest('[data-fav]')) {
      e.preventDefault(); e.stopPropagation();
      openStation(Number(stationBtn.dataset.openStation));
    }
  });
  const back = $('#btn-station-back');
  if (back) back.addEventListener('click', closeStation);
  const refresh = $('#btn-station-refresh');
  if (refresh) refresh.addEventListener('click', () => {
    if (state.stationStop != null) loadStationEtas(state.stationStop);
  });
  // Idle-load secondary datasets after first paint.
  const idle = window.requestIdleCallback ||
    (fn => setTimeout(fn, 350));
  idle(() => { ensureCoreDatasets(); });
  idle(() => { setTimeout(ensureLeaflet, 1500); });
}

function switchTab(tab) {
  state.tab = tab;
  $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  ['nearby', 'journey', 'routes', 'favs', 'settings'].forEach(t =>
    $('#tab-' + t).classList.toggle('hidden', t !== tab));
  if (tab === 'favs') { renderFavGroups(); renderFavDestinations(); renderFavJourneys(); renderFavs(); renderTripLog(); }
  if (tab === 'settings') {
    renderNotifStatus(); renderReminderList();
    renderDataStatus();
    if (typeof renderChangelog === 'function') renderChangelog();
    updateSettingsSummaries();
  }
  if (tab === 'nearby') { renderCommuteCard(); if (state.centre) renderNearby(true); }
  if (tab === 'routes') { renderRouteSearch(); ensureRouteNearby(false); }
  if (typeof updateRouteLayoutClass === 'function')
    updateRouteLayoutClass();
  if (tab === 'journey' && typeof renderHomeCommon === 'function') renderHomeCommon();
  window.scrollTo(0, 0);
}
window.__back = () => {
  if (!$('#station-overlay').classList.contains('hidden')) {
    closeStation(); return 'handled';
  }
  if (!$('#terms-overlay').classList.contains('hidden')) {
    $('#terms-overlay').classList.add('hidden'); return 'handled';
  }
  if (!$('#support-overlay').classList.contains('hidden')) {
    $('#support-overlay').classList.add('hidden'); return 'handled';
  }
  const gwOv = $('#gateway-overlay');
  if (gwOv && !gwOv.classList.contains('hidden')) {
    gwOv.classList.add('hidden'); return 'handled';
  }
  const tourOv = $('#tour-overlay');
  if (tourOv) { closeTour(); return 'handled'; }
  const festOv = $('#festival-overlay');
  if (festOv && !festOv.classList.contains('hidden')) {
    festOv.classList.add('hidden'); return 'handled';
  }
  if (!$('#map-overlay').classList.contains('hidden')) {
    closeMap(); return 'handled';
  }
  if (state.detailRoute != null) { closeDetail(); return 'handled'; }
  return 'exit';
};
window.__openTab = tab => {
  if (['nearby', 'journey', 'routes', 'favs', 'settings'].includes(tab))
    switchTab(tab);
};

/* v2.87: Santa hat + snow, Dec 24-26 only (see isChristmasPeriod).
   Hat is an original inline SVG beside the 「米等車」 title text
   (v2.88, per 米's screenshot feedback — on the round logo it
   covered the straw hat/bus and looked odd); the logo itself and
   permanent icon files are untouched. Snow flakes sit in a
   fixed layer behind the opaque cards (z-index 0, main above),
   pointer-events none, and stop under prefers-reduced-motion. */
function applyChristmas() {
  if (!isChristmasPeriod()) return;
  document.documentElement.classList.add('xmas');
  const title = document.querySelector('#appbar .appbar-text h1');
  if (title && !title.querySelector('.santa-hat')) {
    const hat = document.createElement('span');
    hat.className = 'santa-hat';
    hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML =
      '<svg viewBox="0 0 100 72" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M14 58 C20 26 44 8 74 12 C58 20 50 34 50 50 L86 58 Z" fill="#c62828"/>' +
      '<rect x="8" y="52" width="84" height="14" rx="7" fill="#ffffff"/>' +
      '<circle cx="80" cy="16" r="11" fill="#ffffff"/></svg>';
    title.appendChild(hat);
  }
  if (!document.querySelector('.xmas-snow')) {
    const snow = document.createElement('div');
    snow.className = 'xmas-snow';
    snow.setAttribute('aria-hidden', 'true');
    let flakes = '';
    for (let i = 0; i < 28; i++) {
      const left = (i * 37 + 11) % 100;
      const size = 3 + (i % 4);
      const dur = 9 + (i % 7) * 2;
      const delay = -((i * 1.7) % 14);
      const sway = 8 + (i % 5) * 5;
      flakes += '<span style="left:' + left + '%;width:' + size +
        'px;height:' + size + 'px;animation-duration:' + dur +
        's;animation-delay:' + delay + 's;--sway:' + sway + 'px"></span>';
    }
    snow.innerHTML = flakes;
    document.body.insertBefore(snow, document.body.firstChild);
  }
}
/* v3.13: New Year Dec 31-Jan 1 only (see isNewYearPeriod).
   🎆 beside the title like the Santa hat, gentle confetti
   behind opaque cards, pointer-events none, reduced-motion
   off. Optional 新年快樂 theme is never forced. */
function applyNewYear() {
  if (!isNewYearPeriod()) return;
  document.documentElement.classList.add('newyear');
  const title = document.querySelector('#appbar .appbar-text h1');
  if (title && !title.querySelector('.ny-badge')) {
    const badge = document.createElement('span');
    badge.className = 'ny-badge';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = '🎆';
    title.appendChild(badge);
  }
  if (!document.querySelector('.ny-confetti')) {
    const layer = document.createElement('div');
    layer.className = 'ny-confetti';
    layer.setAttribute('aria-hidden', 'true');
    const colours = ['#d97706', '#b91c1c', '#0369a1', '#047857', '#7c3aed'];
    let bits = '';
    for (let i = 0; i < 30; i++) {
      const left = (i * 41 + 7) % 100;
      const w = 5 + (i % 3) * 2;
      const dur = 10 + (i % 7) * 2;
      const delay = -((i * 1.3) % 14);
      const sway = 10 + (i % 5) * 6;
      bits += '<span style="left:' + left + '%;width:' + w +
        'px;height:' + (w * 2) + 'px;background:' +
        colours[i % colours.length] + ';animation-duration:' + dur +
        's;animation-delay:' + delay + 's;--sway:' + sway + 'px"></span>';
    }
    layer.innerHTML = bits;
    document.body.insertBefore(layer, document.body.firstChild);
  }
}
/* --- v3.19 items 9/14/15 UI: backup & restore, help card,
   new-user tour. Bodies render per-language with data-no-i18n
   (like the verse card) so no residue in any language. --- */
function collectBackupData() {
  const settings = {};
  for (const k of BACKUP_SETTING_KEYS) {
    const v = store.get(k);
    if (v !== '') settings[k] = v;
  }
  return { favourites: state.favs, favDestinations: state.favDests,
    favGroups: state.favGroups, favJourneys: state.favJourneys,
    savedPlaces: state.savedPlaces, settings };
}
function applyBackupData(data) {
  state.favs = migrateFavRoutes(data.favourites);
  state.favDests = sortDestinations(data.favDestinations);
  state.favGroups = normalizeFavGroups(data.favGroups);
  state.favJourneys = data.favJourneys;
  state.savedPlaces = data.savedPlaces || {};
  store.set('favourites', JSON.stringify(state.favs));
  store.set('favDestinations', JSON.stringify(state.favDests));
  store.set('favGroups', JSON.stringify(state.favGroups));
  store.set('favJourneys', JSON.stringify(state.favJourneys));
  store.set('savedPlaces', JSON.stringify(state.savedPlaces));
  for (const k of BACKUP_SETTING_KEYS) {
    if (data.settings && data.settings[k] != null)
      store.set(k, data.settings[k]);
  }
  state.favDests.forEach(d => registerPlaceNames(d.place));
  /* Re-apply live settings so the restore is visible at once. */
  applyTheme(currentTheme());
  applyFontSize(currentFontSize());
  state.fareType = store.get('fareType') || 'adult';
  state.sortMode = store.get('sortMode') || 'fast';
  state.jModePref = store.get('jModePref') || 'all';
  state.leadMin = Number(store.get('leadMin')) || 10;
  const verseToggle = $('#verse-toggle');
  if (verseToggle) verseToggle.checked = verseEnabled();
  renderVerseCard();
  renderSavedBox();
  if (typeof renderHomeCommon === 'function') renderHomeCommon();
  if (typeof renderFavGroups === 'function') renderFavGroups();
  renderFavDestinations();
  renderFavJourneys();
  renderFavs();
  updateSettingsSummaries();
  const lang = store.get('lang');
  if (lang && ['tc', 'sc', 'en'].includes(lang) && lang !== curLang())
    applyLanguage(lang);
}
function renderBackupCard() {
  const box = $('#backup-body');
  if (!box) return;
  const lang = curLang();
  const L = BACKUP_STRINGS[lang] || BACKUP_STRINGS.tc;
  const counts = backupCounts(collectBackupData());
  box.setAttribute('data-no-i18n', '1');
  box.innerHTML =
    '<p class="hint">' + esc(L.intro) + '</p>' +
    '<p class="hint" id="backup-counts">' + esc(L.counts(counts)) +
    '</p>' +
    '<div class="btn-row backup-actions">' +
    '<button type="button" class="btn primary" id="btn-backup-file">' +
    esc(L.exportFile) + '</button>' +
    '<button type="button" class="btn" id="btn-backup-copy">' +
    esc(L.exportCode) + '</button>' +
    '<button type="button" class="btn" id="btn-backup-share">' +
    esc(L.shareCode) + '</button></div>' +
    (bridge ? '<p class="hint">' + esc(L.appFileNote) + '</p>' : '') +
    '<label class="field-label" for="backup-import-text">' +
    esc(L.importHead) + '</label>' +
    '<textarea id="backup-import-text" class="fb-textarea backup-code" ' +
    'rows="4" placeholder="' + esc(L.importPlaceholder) +
    '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '</textarea>' +
    (bridge ? '' :
      '<div class="btn-row"><label class="btn small backup-file-label">' +
      esc(L.importFile) +
      '<input type="file" id="backup-import-file" ' +
      'accept=".json,.txt,application/json,text/plain" ' +
      'class="backup-file-input"></label></div>') +
    '<label class="check-row"><input type="radio" ' +
    'name="backup-mode" value="merge" checked> ' + esc(L.merge) +
    '</label>' +
    '<label class="check-row"><input type="radio" ' +
    'name="backup-mode" value="replace"> ' + esc(L.replace) +
    '</label>' +
    '<div class="btn-row"><button type="button" ' +
    'class="btn primary" id="btn-backup-import">' +
    esc(L.doImport) + '</button></div>' +
    '<p class="hint" id="backup-status" role="status"></p>';
  const status = t => {
    const el = $('#backup-status');
    if (el) el.textContent = t;
  };
  const freshBackup = () => buildBackup(collectBackupData());
  $('#btn-backup-file').addEventListener('click', async () => {
    const backup = freshBackup();
    const json = JSON.stringify(backup, null, 1);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mai-dang-che-backup.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      status(L.downloaded);
    } catch (e) {
      /* WebView without download support: share the code instead. */
      try {
        if (await systemShare(T('appName'),
            backupToCode(backup), '')) return;
        throw new Error('no share');
      } catch (e2) {
        if (e2 && e2.name === 'AbortError') return;
        status(L.appFileNote);
      }
    }
  });
  $('#btn-backup-copy').addEventListener('click', async () => {
    const code = backupToCode(freshBackup());
    const ta = $('#backup-import-text');
    try {
      await navigator.clipboard.writeText(code);
      status(L.copied);
    } catch (e) {
      if (ta) { ta.value = code; ta.select(); }
      status(L.copied);
    }
  });
  $('#btn-backup-share').addEventListener('click', async () => {
    const code = backupToCode(freshBackup());
    try {
      if (await systemShare(T('appName'), code, '')) return;
      throw new Error('no share');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(code);
        status(L.copied);
      } catch (e2) {
        const ta = $('#backup-import-text');
        if (ta) { ta.value = code; ta.select(); }
        status(L.copied);
      }
    }
  });
  const fileInput = $('#backup-import-file');
  if (fileInput) fileInput.addEventListener('change', () => {
    const f = fileInput.files && fileInput.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const ta = $('#backup-import-text');
      if (ta) ta.value = String(r.result || '');
    };
    r.readAsText(f);
  });
  $('#btn-backup-import').addEventListener('click', () => {
    const ta = $('#backup-import-text');
    const parsed = parseBackupInput(ta ? ta.value : '');
    if (!parsed.ok) {
      status(parsed.error === 'empty' ? L.errEmpty
        : parsed.error === 'bad-checksum' ? L.errChecksum
        : parsed.error === 'bad-shape' ? L.errShape : L.errBad);
      return;
    }
    const modeEl = box.querySelector(
      'input[name="backup-mode"]:checked');
    const mode = modeEl && modeEl.value === 'replace'
      ? 'replace' : 'merge';
    const merged = mergeBackup(collectBackupData(),
      parsed.backup.data, mode);
    applyBackupData(merged);
    renderBackupCard();
    const el = $('#backup-status');
    if (el) el.textContent = L.imported(mode,
      backupCounts(collectBackupData()));
    toastMsg(L.imported(mode, backupCounts(collectBackupData())));
  });
}
/* Help card: last journey/route summary from live state. */
function lastJourneySummaryText() {
  try {
    if (state.jFromPlace && state.jToPlace) {
      let s = state.jFromPlace.name + ' → ' + state.jToPlace.name;
      const shown = state.jShown && state.jShown[0];
      if (shown && !shown._walkOnly && shown.legs.length)
        s += '（' + shown.legs.map(l => routeCode(l.route))
          .join(' → ') + '，約 ' + Math.round(shown.total) + ' 分鐘）';
      else if (shown && shown._walkOnly)
        s += '（步行約 ' + Math.round(shown.total) + ' 分鐘）';
      return s;
    }
    if (state.inlineJourney && state.inlineJourney.to)
      return '我嘅位置 → ' + state.inlineJourney.to.name;
  } catch (e) { /* summary is best-effort */ }
  return '';
}
function lastRouteSummaryText() {
  try {
    if (state.detailRoute != null && DATA.routes[state.detailRoute])
      return routeCode(state.detailRoute) + ' 往 ' +
        routeDest(state.detailRoute);
  } catch (e) { /* best-effort */ }
  return '';
}
async function makeHelpShareImage(data) {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0a7a4a'); g.addColorStop(1, '#0b5fa5');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const logo = await loadShareLogo();
  ctx.fillStyle = '#ffffff';
  let titleX = 64;
  if (logo) { ctx.drawImage(logo, 56, 28, 150, 150); titleX = 232; }
  const brand = data.lang === 'en' ? 'Mai Dang Che'
    : data.lang === 'sc' ? '米等车' : '米等車';
  ctx.font = '800 72px sans-serif';
  ctx.fillText(brand, titleX, 110);
  ctx.font = '400 36px sans-serif';
  ctx.fillText(data.lang === 'en'
    ? 'No ads between you and your bus'
    : data.lang === 'sc' ? '米仔陪你等车，不用被广告阻住'
    : '米仔陪你等車，唔使俾廣告阻住', titleX, 168);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(48, 210, W - 96, 900, 36);
  else ctx.rect(48, 210, W - 96, 900);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.fillStyle = '#123524'; ctx.font = '800 64px sans-serif';
  let y = wrapCanvasText(ctx, data.head, 88, 320, W - 176, 76, 2);
  y += 10;
  ctx.font = '400 46px sans-serif';
  for (const line of data.lines) {
    if (y > 1040) break;
    y = wrapCanvasText(ctx, line, 88, y, W - 176, 60, 3);
    y += 14;
  }
  ctx.fillStyle = '#ffffff'; ctx.font = '700 40px sans-serif';
  const open = data.lang === 'en'
    ? 'Open: ricelee1106-create.github.io/hk-transport'
    : data.lang === 'sc'
      ? '点开即用：ricelee1106-create.github.io/hk-transport'
      : '㩒開即用：ricelee1106-create.github.io/hk-transport';
  ctx.fillText(open, 64, 1200);
  ctx.font = '400 36px sans-serif';
  wrapCanvasText(ctx, data.lang === 'en'
    ? '♥ Built by an ordinary Hong Konger, for everyone'
    : data.lang === 'sc'
      ? '♥ 由一个普通香港人自己研发，方便大众的交通 APP'
      : '♥ 由一個普通香港人自己研發，方便大眾嘅交通 APP',
    64, 1264, W - 128, 44, 1);
  return new Promise(resolve => cv.toBlob(resolve, 'image/png'));
}
async function shareHelpCard(includeLocation, statusFn) {
  const lang = curLang();
  const L = HELP_STRINGS[lang] || HELP_STRINGS.tc;
  const say = statusFn || (t => toastMsg(t));
  let location = null;
  if (includeLocation) {
    say(L.locating);
    const loc = await requestLocation();
    if (loc && loc.lat != null)
      location = { lat: loc.lat, lng: loc.lng };
    else say(L.locFail);
  }
  const version = (typeof installedVersion === 'function'
    ? installedVersion() : APP_VERSION);
  const data = helpCardData({ lang, version, tab: state.tab,
    journey: lastJourneySummaryText(),
    route: lastRouteSummaryText(), location, nowMs: Date.now() });
  const text = helpShareText(data);
  try {
    const blob = await makeHelpShareImage(data);
    if (blob && window.NativeBridge && NativeBridge.shareImage) {
      const b64 = await new Promise(res => {
        const r = new FileReader();
        r.onload = () => res(String(r.result).split(',')[1] || '');
        r.onerror = () => res('');
        r.readAsDataURL(blob);
      });
      if (b64) {
        NativeBridge.shareImage(T('appName'), text, b64);
        say(L.done);
        return;
      }
    }
    if (blob && navigator.share && navigator.canShare) {
      const file = new File([blob], 'mai-dang-che-help.png',
        { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title: T('appName'), text,
          files: [file] });
        say(L.done);
        return;
      }
    }
    if (blob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mai-dang-che-help.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      say(L.done);
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  try {
    if (await systemShare(T('appName'), text, '')) return;
    throw new Error('no share');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    try {
      await navigator.clipboard.writeText(text);
      say(L.copied);
    } catch (e2) { say(text); }
  }
}
function renderHelpCard() {
  const box = $('#help-body');
  if (!box) return;
  const L = HELP_STRINGS[curLang()] || HELP_STRINGS.tc;
  box.setAttribute('data-no-i18n', '1');
  box.innerHTML =
    '<p class="hint">' + esc(L.intro) + '</p>' +
    '<label class="check-row"><input type="checkbox" ' +
    'id="help-include-loc"> ' + esc(L.includeLoc) + '</label>' +
    '<div class="btn-row"><button type="button" ' +
    'class="btn primary" id="btn-help-share">' + esc(L.go) +
    '</button></div>' +
    '<p class="hint" id="help-status" role="status"></p>';
  $('#btn-help-share').addEventListener('click', () => {
    const chk = $('#help-include-loc');
    shareHelpCard(!!(chk && chk.checked), t => {
      const el = $('#help-status');
      if (el) el.textContent = t;
    });
  });
}
/* New-user tour overlay: large text, skippable, never blocks
   returning users (see shouldShowTour). */
let tourStepIdx = 0;
function closeTour() {
  store.set('tourSeen', '1');
  const ov = $('#tour-overlay');
  if (ov) ov.remove();
}
function showTour() {
  closeTourSilent();
  tourStepIdx = 0;
  const ov = document.createElement('div');
  ov.id = 'tour-overlay';
  ov.className = 'tour-overlay';
  ov.setAttribute('data-no-i18n', '1');
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  document.body.appendChild(ov);
  renderTourStep();
}
function closeTourSilent() {
  const ov = $('#tour-overlay');
  if (ov) ov.remove();
}
function renderTourStep() {
  const ov = $('#tour-overlay');
  if (!ov) return;
  const lang = curLang();
  const steps = TOUR_STEPS[lang] || TOUR_STEPS.tc;
  const L = TOUR_STRINGS[lang] || TOUR_STRINGS.tc;
  const step = steps[Math.min(tourStepIdx, steps.length - 1)];
  const last = tourStepIdx >= steps.length - 1;
  ov.innerHTML =
    '<div class="tour-card">' +
    '<div class="tour-icon" aria-hidden="true">' + step.icon +
    '</div>' +
    '<h2 class="tour-title">' + esc(step.title) + '</h2>' +
    '<p class="tour-body">' + esc(step.body) + '</p>' +
    '<p class="tour-progress">' +
    esc(L.step(tourStepIdx + 1, steps.length)) + '</p>' +
    '<div class="tour-dots" aria-hidden="true">' +
    steps.map((s, i) => '<span class="tour-dot' +
      (i === tourStepIdx ? ' on' : '') + '"></span>').join('') +
    '</div>' +
    '<div class="btn-row tour-actions">' +
    '<button type="button" class="btn tour-skip" ' +
    'id="btn-tour-skip">' + esc(L.skip) + '</button>' +
    '<button type="button" class="btn primary tour-next" ' +
    'id="btn-tour-next">' + esc(last ? L.done : L.next) +
    '</button></div></div>';
  $('#btn-tour-skip').addEventListener('click', closeTour);
  $('#btn-tour-next').addEventListener('click', () => {
    if (last) closeTour();
    else { tourStepIdx++; renderTourStep(); }
  });
  const next = $('#btn-tour-next');
  if (next) next.focus();
}
function renderTourCard() {
  const box = $('#tour-body');
  if (!box) return;
  const L = TOUR_STRINGS[curLang()] || TOUR_STRINGS.tc;
  box.setAttribute('data-no-i18n', '1');
  box.innerHTML =
    '<p class="hint">' + esc(L.replayHint) + '</p>' +
    '<div class="btn-row"><button type="button" class="btn" ' +
    'id="btn-tour-replay">' + esc(L.replay) + '</button></div>';
  $('#btn-tour-replay').addEventListener('click', showTour);
}
function initV319() {
  renderBackupCard();
  renderHelpCard();
  renderTourCard();
  const evidence = TOUR_EVIDENCE_AT_LOAD;
  if (shouldShowTour(evidence)) {
    /* Slight delay so first paint/home is visible behind it;
       skippable at once, never a hard block. */
    setTimeout(showTour, 600);
  } else if (!evidence.tourSeen) {
    store.set('tourSeen', '1'); // returning user: never show later
  }
}

/* --- v3.20 items 10/11 UI: night safety + gateway page --- */
function nightSafetyOn() {
  return nightSafetyState(store.get('nightSafety')).on;
}
function nightBannerHtml() {
  const L = NIGHT_STRINGS[curLang()] || NIGHT_STRINGS.tc;
  const st = nightSafetyState(store.get('nightSafety'));
  if (st.on)
    return '<div class="night-banner" data-no-i18n="1">' +
      esc(L.banner) + '</div>';
  if (st.suggest)
    return '<div class="night-banner suggest" data-no-i18n="1">' +
      '<span>' + esc(L.suggest) + '</span>' +
      '<span class="night-banner-actions">' +
      '<button type="button" class="btn small primary" ' +
      'data-night-on="1">' + esc(L.suggestOn) + '</button>' +
      '<button type="button" class="btn small" ' +
      'data-night-off="1">' + esc(L.suggestOff) +
      '</button></span></div>';
  return '';
}
function wireNightBanner(box, rerender) {
  if (!box) return;
  box.querySelectorAll('[data-night-on]').forEach(b =>
    b.addEventListener('click', () => {
      store.set('nightSafety', 'on');
      renderNightCard();
      rerender();
    }));
  box.querySelectorAll('[data-night-off]').forEach(b =>
    b.addEventListener('click', () => {
      store.set('nightSafety', 'off');
      renderNightCard();
      rerender();
    }));
}
const nightTagHtml = o => {
  if (!nightSafetyOn()) return '';
  const L = NIGHT_STRINGS[curLang()] || NIGHT_STRINGS.tc;
  return (o._nightPick
      ? ' <span class="night-tag">' + esc(L.badge) + '</span>' : '') +
    (o._fastestOverall && !o._nightPick
      ? ' <span class="fastest-tag">' + esc(L.fastest) + '</span>'
      : '');
};
function renderNightCard() {
  const box = $('#night-body');
  if (!box) return;
  const L = NIGHT_STRINGS[curLang()] || NIGHT_STRINGS.tc;
  box.setAttribute('data-no-i18n', '1');
  box.innerHTML =
    '<label class="check-row"><input type="checkbox" ' +
    'id="night-toggle"' + (nightSafetyOn() ? ' checked' : '') +
    '> ' + esc(L.toggle) + '</label>' +
    '<p class="hint">' + esc(L.intro) + '</p>';
  $('#night-toggle').addEventListener('change', e => {
    store.set('nightSafety', e.target.checked ? 'on' : 'off');
    updateSettingsSummaries();
    if (state.jOptions) renderJourneyResults();
    if (state.inlineJourney) renderInlineJourneyBox();
  });
}
/* Gateway page overlay (like festival page). */
function gatewayName(g, lang) {
  return lang === 'en' ? g.nameEn
    : lang === 'sc' ? g.nameSc : g.name;
}
function renderGatewayPage() {
  const body = $('#gateway-body');
  if (!body) return;
  const lang = curLang();
  const L = GATEWAY_STRINGS[lang] || GATEWAY_STRINGS.tc;
  body.setAttribute('data-no-i18n', '1');
  body.innerHTML =
    '<div class="card"><p class="hint">' + esc(L.intro) +
    '</p></div>' +
    GATEWAYS.map(g => {
      const last = gatewayLastTrain(g, Date.now());
      const lastText = last
        ? L.lastTrain(lang === 'en'
            ? translateUiText(last.line, 'en')
            : lang === 'sc' ? translateUiText(last.line, 'sc')
            : last.line,
          lang === 'en' ? translateUiText(last.from, 'en')
            : lang === 'sc' ? translateUiText(last.from, 'sc')
            : last.from,
          clockText(last.lastMs))
        : L.noLast;
      return '<div class="card gateway-card">' +
        '<h2 class="gateway-name">' + g.icon + ' ' +
        esc(gatewayName(g, lang)) + '</h2>' +
        '<p class="hint">' + esc(g.note[lang] || g.note.tc) + '</p>' +
        '<p class="hint gateway-last">' + esc(lastText) + '</p>' +
        '<div class="btn-row"><button type="button" ' +
        'class="btn primary gateway-go" data-gateway="' + g.key +
        '">' + esc(L.go) + '</button></div></div>';
    }).join('');
  body.querySelectorAll('[data-gateway]').forEach(b =>
    b.addEventListener('click', () => {
      const g = gatewayByKey(b.dataset.gateway);
      if (!g) return;
      closeGatewayPage();
      /* Fresh detect as origin, gateway as destination —
         origin/destination separation preserved. */
      goToDestination({ id: 'gateway-' + g.key, label: g.name,
        place: gatewayPlace(g, lang) });
    }));
}
function openGatewayPage() {
  renderGatewayPage();
  const ov = $('#gateway-overlay');
  if (ov) ov.classList.remove('hidden');
}
function closeGatewayPage() {
  const ov = $('#gateway-overlay');
  if (ov) ov.classList.add('hidden');
}
function renderGatewayCard() {
  const box = $('#gateway-settings-body');
  if (!box) return;
  const L = GATEWAY_STRINGS[curLang()] || GATEWAY_STRINGS.tc;
  box.setAttribute('data-no-i18n', '1');
  box.innerHTML =
    '<p class="hint">' + esc(L.intro) + '</p>' +
    '<div class="btn-row"><button type="button" ' +
    'class="btn primary" id="btn-gateway-open">' +
    esc(L.head) + '</button></div>';
  $('#btn-gateway-open').addEventListener('click', openGatewayPage);
}
function initV320() {
  renderNightCard();
  renderGatewayCard();
  const homeBtn = $('#btn-home-gateway');
  if (homeBtn) {
    const L = GATEWAY_STRINGS[curLang()] || GATEWAY_STRINGS.tc;
    homeBtn.textContent = L.homeBtn;
    homeBtn.setAttribute('data-no-i18n', '1');
    homeBtn.addEventListener('click', openGatewayPage);
  }
  const back = $('#btn-gateway-back');
  if (back) back.addEventListener('click', closeGatewayPage);
}

async function init() {
  if (window.__hkInit) return;
  window.__hkInit = true;
  /* v2.94: website updated datasets live in IndexedDB (async);
     wait briefly, never hang startup on storage. */
  if (!bridge) {
    try {
      await Promise.race([loadWebDatasets(),
        new Promise(r => setTimeout(r, 1500))]);
    } catch (e) { /* built-in fallback */ }
  }
  // Prefer updated datasets when present + valid; bundled fallback.
  const updated = loadUpdatedDatasets();
  initData(updated.data || window.DATA);
  initFreq(updated.freq || window.FREQ);
  initFares(updated.fares || window.FARES);
  initAccess(window.ACCESS);
  initTrafficSegments(window.TRAFFIC_SEGMENTS);
  renderThemePicker();
  initFontSize();
  initMapOpenMode();
  initVerse();
  applyChristmas();
  applyNewYear();
  initSettingsCollapse();
  initV319();
  initV320();
  initV217();
  renderDataStatus();
  initOfflineStatus();
  renderModeChips();
  renderSavedBox();
  initV244();
  loadDisruptions();
  setInterval(loadDisruptions, 300000);
  maybeAutoCheckData();

  $$('#tabbar button').forEach(b =>
    b.addEventListener('click', () => switchTab(b.dataset.tab)));

  // v2.76: one-line notice summary, collapsed by default; tap to
  // expand weather + alerts + festival details in full.
  renderWeatherStrip();
  renderNoticeSummary();
  const noticeBtn = $('#notice-summary');
  if (noticeBtn) noticeBtn.addEventListener('click', () => {
    state.noticeOpen = !state.noticeOpen;
    renderNoticeSummary();
  });
  // weather strip inside the expanded body: tap toggles the
  // detailed forecast panel.
  $('#weather-strip').addEventListener('click', () => {
    const d = $('#weather-detail');
    const open = d.classList.toggle('hidden') === false;
    $('.wx-more').textContent = open ? '收起詳情 ▴' : '詳情 ▾';
    $('#weather-strip').setAttribute('aria-expanded', String(open));
    if (open && !state.weather) loadWeather();
  });
  loadWeather();
  setInterval(loadWeather, 600000);

  // nearby
  // v2.24: filters/districts collapsed by default, choice remembered
  const filtersBox = $('#nearby-filters');
  if (filtersBox) {
    filtersBox.open = store.get('nearbyFiltersOpen') === '1';
    filtersBox.addEventListener('toggle', () =>
      store.set('nearbyFiltersOpen', filtersBox.open ? '1' : '0'));
  }
  const districts = ['旺角', '尖沙咀', '中環', '銅鑼灣', '沙田', '荃灣',
    '屯門', '元朗', '觀塘', '將軍澳', '大埔', '東涌'];
  $('#district-chips').innerHTML = districts.map(name => {
    const p = PLACES.find(x => x.name === name);
    return '<button class="chip" data-district="' + name + '">' + name + '</button>';
  }).join('');
  $$('#district-chips .chip').forEach(chip =>
    chip.addEventListener('click', () => {
      const p = PLACES.find(x => x.name === chip.dataset.district);
      if (p) {
        savePlaceHistory({ name: p.name, lat: p.lat, lng: p.lng,
                           kind: '地區' });
        // v2.28: district chips = browse another area's nearby
        // routes (centre switches); search box = destination.
        state.nearbyDest = null;
        $('#nearby-place').value = '';
        setCentre({ lat: p.lat, lng: p.lng, label: p.name,
                    kind: 'district' },
          '睇緊「' + p.name + '」附近嘅車；㩒「返去我而家位置」或者「偵測位置」返去你位置。',
          true);
      }
    }));
  let nearbyPicked = null;
  // v2.28 米 clarified flow: 偵測到目前位置 -> 輸入地點搜尋 ->
  // 列出不同交通. The search box is a DESTINATION search: centre
  // stays on 我嘅位置, journey options go on top, destination
  // nearby routes below. No fix yet -> detect from this tap.
  const applyNearbyPlace = p => {
    centreReq++; // late GPS/search results must not overwrite dest
    savePlaceHistory(p);
    state.nearbyDest = { name: p.name, lat: p.lat, lng: p.lng };
    $('#nearby-place').value = p.name;
    if (state.lastGps) {
      if (!state.centre || state.centre.kind !== 'gps') {
        setCentre({ lat: state.lastGps.lat, lng: state.lastGps.lng,
                    label: '我嘅位置', kind: 'gps' },
          '目的地「' + p.name + '」：下面係由你位置去嗰度嘅唔同交通搭法。',
          false);
      } else {
        setLocateStatus('目的地「' + p.name +
          '」：下面係由你位置去嗰度嘅唔同交通搭法。');
        updateReturnLocationBtn();
        renderNearby(true);
      }
    } else {
      updateReturnLocationBtn();
      updateInlineJourney(); // prompt card while detecting
      locateForNearbyDest();
    }
  };
  // Tapping a suggestion/history entry applies it straight away
  // (previously it only filled the input, so the list stayed on the
  // old/GPS centre). Both orders work: GPS -> type place, or type
  // place -> GPS; whichever the user does last is the centre.
  attachSuggest($('#nearby-place'), $('#nearby-suggest'), h => {
    nearbyPicked = h;
    if (h) applyNearbyPlace(h);
  }, { history: true, selectOnFocus: true });
  const doNearbyPlace = async () => {
    const req = ++centreReq;
    const q0 = $('#nearby-place').value.trim();
    // v2.29: pressing 搜尋 must behave exactly like picking a
    // suggestion. Cancel pending suggestion renders (a late ALS
    // list must not reopen over the journey), close the box and
    // keyboard so the transport options are visible.
    const sBox = $('#nearby-suggest');
    if (sBox._cancelSuggest) sBox._cancelSuggest();
    sBox.classList.add('hidden');
    if ($('#nearby-place').blur) $('#nearby-place').blur();
    if (!q0) {
      setLocateStatus('請入目的地地點，例：尖沙咀、宏利廣場、旺角站。');
      return;
    }
    setLocateStatus('搵緊「' + q0 + '」…');
    const res = await resolveField($('#nearby-place'), nearbyPicked);
    if (req !== centreReq) return; // user switched centre meanwhile
    if ($('#nearby-place').value.trim() !== q0) {
      // User already typed a second place while this lookup was in
      // flight （即時再輸入第二個地方）: the late result must not
      // clobber the new text or move the centre back to place A.
      setLocateStatus('入好新地點㩒「搜尋」就會轉過去。');
      return;
    }
    if (res.choices) {
      setLocateStatus(
        '「' + res.query + '」有幾個相似地點，請㩒一個：');
      renderSuggestBox($('#nearby-place'), $('#nearby-suggest'), res.choices, h => {
        nearbyPicked = h; applyNearbyPlace(h);
        scrollToJourney();
      }, { force: true });
      return;
    }
    if (!res.place) {
      setLocateStatus(notFoundText(res, ''));
      return;
    }
    nearbyPicked = res.place;
    $('#nearby-place').value = res.place.name;
    applyNearbyPlace(res.place);
    scrollToJourney();
  };
  const scrollToJourney = () => {
    const box = $('#nearby-journey');
    if (box && box.scrollIntoView)
      setTimeout(() => box.scrollIntoView({ behavior: 'smooth',
                                            block: 'start' }), 60);
  };
  $('#btn-nearby-place').addEventListener('click', doNearbyPlace);
  $('#nearby-place').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('#nearby-suggest').classList.add('hidden');
      doNearbyPlace();
    }
  });
  const doLocate = async () => {
    const req = ++centreReq;
    state.lastGpsBeforeLocate = !!state.lastGps;
    // v2.27: an open suggestion box covers the centre row; cancel
    // pending suggestion renders so 偵測位置 always wins and the
    // centre cannot stay on / return to the searched place.
    const sBox = $('#nearby-suggest');
    if (sBox._cancelSuggest) sBox._cancelSuggest();
    sBox.classList.add('hidden');
    setLocateStatus('偵測緊位置…');
    const res = await requestLocation();
    if (req !== centreReq) return; // manual place chosen while waiting
    if (res && res.lat != null) {
      // v2.28: 偵測位置 = back to my location, clear destination
      // journey — unless the destination was picked before any
      // fix existed, in which case this tap completes it.
      const keepDest = state.nearbyDest && !state.lastGpsBeforeLocate;
      if (!keepDest) {
        state.nearbyDest = null;
        nearbyPicked = null;
        $('#nearby-place').value = '';
      }
      $('#nearby-suggest').classList.add('hidden');
      setCentre({ lat: res.lat, lng: res.lng, label: '我嘅位置', kind: 'gps' },
        res.accuracy > 0
          ? '已偵測到你嘅位置（誤差約 ' + Math.round(res.accuracy) + ' 米）'
          : '', false);
    } else {
      setLocateStatus(
        (LOC_ERRORS[res && res.error] || LOC_ERRORS.TIMEOUT) +
        (state.centre && state.centre.kind !== 'gps'
          ? '中心仍然係「' + (state.centre.label || '搜尋地點') +
            '」；行近窗口再㩒「偵測位置」就會轉返去你嘅位置。'
          : ''));
      updateReturnLocationBtn();
    }
  };
  $('#btn-locate').addEventListener('click', doLocate);
  /* v2.71 首次大掣: nearby = existing locate flow unchanged;
     journey = focus destination, origin state untouched. */
  const qn = $('#btn-quick-nearby');
  if (qn) qn.addEventListener('click', () => {
    switchTab('nearby'); doLocate();
  });
  const qj = $('#btn-quick-journey');
  if (qj) qj.addEventListener('click', () => {
    switchTab('journey');
    const dest = $('#j-to');
    if (dest) { dest.scrollIntoView({ block: 'center' }); dest.focus(); }
  });
  // One tap back from a manual place to current location (fresh GPS).
  $('#btn-return-location').addEventListener('click', doLocate);
  // v2.8: searched place = destination; plan from my location to it.
  $('#btn-go-to-centre').addEventListener('click', async () => {
    if (state.nearbyDest && !state.lastGps) {
      locateForNearbyDest();
      return;
    }
    if (!state.centre || state.centre.kind === 'gps') return;
    // Browsing another area: turn it into a destination journey.
    applyNearbyPlace({ name: state.centre.label || '目的地',
                       lat: state.centre.lat, lng: state.centre.lng });
  });
  $$('#radius-seg button').forEach(b => b.addEventListener('click', () => {
    $$('#radius-seg button').forEach(x => x.classList.toggle('on', x === b));
    state.radius = Number(b.dataset.r);
    state.nearbyEta.clear();
    renderNearby(true);
  }));
  $$('#nearby-sort button').forEach(b => {
    b.classList.toggle('on', b.dataset.s === state.nearbySort);
    b.addEventListener('click', () => {
      $$('#nearby-sort button').forEach(x =>
        x.classList.toggle('on', x === b));
      state.nearbySort = b.dataset.s;
      store.set('nearbySort', state.nearbySort);
      renderNearby(false);
    });
  });
  if (state.centre) {
    // Remembered centre is always a manual place (GPS never stored);
    // keep it, but show the one-tap return button straight away.
    // No auto-locate on load.
    if (!state.centre.kind) state.centre.kind = 'manual';
    setLocateStatus('');
    updateReturnLocationBtn();
    renderNearby(true);
  } else { updateReturnLocationBtn(); renderNearby(false); }
  setInterval(() => {
    if (state.tab === 'nearby' && state.centre) renderNearby(true);
    if (state.tab === 'favs') renderFavs();
  }, 30000);

  // journey
  attachSuggest($('#j-from'), $('#j-from-suggest'),
    h => { state.jFrom = h; }, { history: true });
  attachSuggest($('#j-to'), $('#j-to-suggest'),
    h => { state.jTo = h; }, { history: true });
  $('#btn-j-locate').addEventListener('click', async () => {
    $('#j-status').textContent = '偵測緊位置…';
    const res = await requestLocation();
    if (res && res.lat != null) {
      state.jFrom = { name: '我嘅位置', lat: res.lat, lng: res.lng };
      $('#j-from').value = '我嘅位置';
      $('#j-status').textContent = '起點已設做你嘅位置。';
    } else {
      $('#j-status').textContent = LOC_ERRORS[res && res.error] || LOC_ERRORS.TIMEOUT;
    }
  });
  $('#btn-j-swap').addEventListener('click', () => {
    const a = $('#j-from').value, b = $('#j-to').value;
    $('#j-from').value = b; $('#j-to').value = a;
    const tmp = state.jFrom; state.jFrom = state.jTo; state.jTo = tmp;
  });
  $('#btn-j-search').addEventListener('click',
    () => renderJourney({ scroll: true }));
  $('#j-from').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('#j-from-suggest').classList.add('hidden');
      if ($('#j-to').value.trim()) renderJourney({ scroll: true });
      else $('#j-to').focus();
    }
  });
  $('#j-to').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('#j-to-suggest').classList.add('hidden');
      renderJourney({ scroll: true });
    }
  });
  // departure-time picker: default +1 hour (rounded to 5 min), next 7 days
  const dateInput = $('#j-date'), timeInput = $('#j-time');
  const fmtDate = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) +
    '-' + pad2(d.getDate());
  const now = new Date();
  const def = new Date(now.getTime() + 3600000);
  def.setMinutes(Math.ceil(def.getMinutes() / 5) * 5, 0, 0);
  dateInput.min = fmtDate(now);
  dateInput.max = fmtDate(new Date(now.getTime() + 7 * 86400000));
  dateInput.value = fmtDate(def);
  timeInput.value = pad2(def.getHours()) + ':' + pad2(def.getMinutes());
  const applyTimeMode = () => {
    const t = journeyTimedOpts();
    renderFestivalStrip(t ? t.atMs : Date.now());
    $$('#j-time-seg button').forEach(b =>
      b.classList.toggle('on', b.dataset.t === state.jTimeMode));
    const timed = state.jTimeMode !== 'now';
    $('#j-time-picker').classList.toggle('hidden', !timed);
    $('#j-time-hint').classList.toggle('hidden', !timed);
  };
  $$('#j-time-seg button').forEach(b => b.addEventListener('click', () => {
    state.jTimeMode = b.dataset.t;
    applyTimeMode();
    if (state.jSearched) renderJourney();
  }));
  [dateInput, timeInput].forEach(input =>
    input.addEventListener('change', () => {
      const t = journeyTimedOpts();
      renderFestivalStrip(t ? t.atMs : Date.now());
      if (state.jSearched && state.jTimeMode !== 'now') renderJourney();
    }));
  applyTimeMode();

  // routes (v2.91 big keypad + auto nearby)
  let searchTimer = null;
  $('#route-q').addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderRouteSearch, 180);
  });
  $$('#route-mode-seg button').forEach(b =>
    b.addEventListener('click', () => setRouteMode(b.dataset.rmode)));
  $('#tab-routes').addEventListener('click', e => {
    const key = e.target.closest && e.target.closest('[data-keypad]');
    if (key) {
      state.routeCode = keypadPress(state.routeCode, key.dataset.keypad);
      renderRouteSearch();
      return;
    }
    if (e.target.closest && e.target.closest('[data-keypad-toggle]')) {
      state.routeKeypadOpen = !state.routeKeypadOpen;
      renderRouteKeypad();
      return;
    }
    if (e.target.closest && e.target.closest('[data-keypad-reopen]')) {
      // v2.95: tapping the 入路線編號 display itself reopens too;
      // entered digits are retained in state.routeCode.
      if (!state.routeKeypadOpen) {
        state.routeKeypadOpen = true;
        renderRouteKeypad();
      }
      return;
    }
    if (e.target.closest &&
        e.target.closest('[data-route-nearby-retry]')) {
      ensureRouteNearby(true);
      return;
    }
    if (e.target.closest &&
        e.target.closest('[data-route-nearby-expand]')) {
      if (state.routeNearby) {
        state.routeNearby.expanded = !state.routeNearby.expanded;
        renderRouteNearby();
        loadRouteNearbyEtas();
      }
    }
  });
  setRouteMode(state.routeMode);

  // v2.0: sort / fare type / lead time / settings / map
  const segWire = (sel, attr, get, set) => {
    const apply = () => $$(sel + ' button').forEach(b =>
      b.classList.toggle('on', b.dataset[attr] === String(get())));
    $$(sel + ' button').forEach(b => b.addEventListener('click', () => {
      set(b.dataset[attr]);
      saveSettings();
      apply();
      updateSettingsSummaries();
    }));
    apply();
  };
  segWire('#j-sort-seg', 's', () => state.sortMode, v => {
    state.sortMode = v;
    if (state.jOptions) renderJourneyResults();
  });
  segWire('#fare-type-seg', 'f', () => state.fareType, v => {
    state.fareType = v;
    if (state.jOptions) renderJourneyResults();
  });
  segWire('#lead-seg', 'l', () => state.leadMin, v => {
    state.leadMin = Number(v);
    if (state.tab === 'favs') renderFavs();
  });
  const gvToggle = $('#getoff-vibrate-toggle');
  if (gvToggle) {
    gvToggle.checked = getOffVibrateEnabled();
    gvToggle.addEventListener('change', () =>
      store.set('getOffVibrate', gvToggle.checked ? '1' : '0'));
  }
  $('#btn-nearby-map').addEventListener('click', () => {
    if (googleMapsOpen() && state.centre)
      openUrl(googlePinUrl(state.centre.lat, state.centre.lng));
    else openNearbyMap();
  });
  const mapGoogleBtn = $('#btn-map-google');
  if (mapGoogleBtn) mapGoogleBtn.addEventListener('click', () => {
    if (mapOverlayGoogleUrl) openUrl(mapOverlayGoogleUrl);
  });
  $('#btn-map-back').addEventListener('click', closeMap);
  $('#btn-notif-perm').addEventListener('click', async () => {
    await ensureNotifPermission();
    renderNotifStatus();
  });
  const exactBtn = $('#btn-exact-alarm');
  if (exactBtn) exactBtn.addEventListener('click', () => {
    if (bridge && bridge.openExactAlarmSettings)
      bridge.openExactAlarmSettings();
    setTimeout(renderNotifStatus, 1500);
  });
  const duBtn = $('#btn-data-update');
  if (duBtn) duBtn.addEventListener('click', () => runDataUpdate(true));
  const dcBtn = $('#btn-data-cancel');
  if (dcBtn) dcBtn.addEventListener('click', () => {
    dataUpdateCancel = true;
  });
  const drBtn = $('#btn-data-reset');
  if (drBtn) drBtn.addEventListener('click', resetDataUpdate);
  const autoChk = $('#data-auto');
  if (autoChk) {
    autoChk.checked = store.get('dataAutoCheck') !== '0';
    autoChk.addEventListener('change', () => {
      store.set('dataAutoCheck', autoChk.checked ? '1' : '0');
      if (autoChk.checked) maybeAutoCheckData();
    });
  }

  // v2.2: official support page (anti-fraud; QRs embedded in signed APK)
  const supportVer = $('#support-version');
  if (supportVer) {
    supportVer.textContent = '米等車網站版 v3.34-web.1';
  }
  $('#btn-support').addEventListener('click', () => {
    const ov = $('#support-overlay');
    ov.classList.remove('hidden');
    ov.scrollTop = 0;
  });
  $('#btn-support-back').addEventListener('click', () =>
    $('#support-overlay').classList.add('hidden'));

  // v3.14: festival transport page (Settings card + notice strip)
  const openFestival = () => {
    const body = $('#festival-body');
    if (body) body.innerHTML =
      '<p class="hint festival-intro">嚟緊嘅節日交通安排一頁睇晒。' +
      '已公布嘅會寫明來源；未公布嘅唔會估通宵或者加密班次，' +
      '等港鐵同巴士公司公布後會更新。</p>' +
      festivalEntries().map(e =>
        '<div class="card festival-card' +
        (e.status === 'now' ? ' festival-now' : '') + '">' +
        '<h2 class="set-h">' + e.icon + ' ' + esc(e.title) +
        (e.status === 'now'
          ? ' <span class="festival-tag now">進行中</span>'
          : e.status === 'next'
            ? ' <span class="festival-tag">下一個節日</span>' : '') +
        '</h2><p class="festival-dates">' + esc(e.dateText) + '</p>' +
        e.lines.map(l => '<p class="hint festival-line">' +
          esc(l) + '</p>').join('') +
        '<div class="btn-row"><button type="button" ' +
        'class="btn small primary" data-fest-share="' + e.key +
        '">🎉 分享節日倒數卡</button></div></div>').join('');
    const ov = $('#festival-overlay');
    if (ov) { ov.classList.remove('hidden'); ov.scrollTop = 0; }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-fest-share]');
    if (!b) return;
    e.stopPropagation();
    shareFestivalCard(b.dataset.festShare || undefined);
  }, true);
  const festBtn = $('#btn-festival');
  if (festBtn) festBtn.addEventListener('click', openFestival);
  const festBack = $('#btn-festival-back');
  if (festBack) festBack.addEventListener('click', () =>
    $('#festival-overlay').classList.add('hidden'));
  const festStrip = $('#festival-strip');
  if (festStrip) {
    festStrip.setAttribute('role', 'button');
    festStrip.setAttribute('tabindex', '0');
    festStrip.addEventListener('click', openFestival);
    festStrip.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') openFestival();
    });
  }

  // v2.7: 使用條款及免責聲明 (settings + support-page footer link)
  const openTerms = () => {
    const ov = $('#terms-overlay');
    ov.classList.remove('hidden');
    ov.scrollTop = 0;
  };
  const termsBtn = $('#btn-terms');
  if (termsBtn) termsBtn.addEventListener('click', openTerms);
  const termsFromSupport = $('#btn-terms-from-support');
  if (termsFromSupport)
    termsFromSupport.addEventListener('click', openTerms);
  const termsBack = $('#btn-terms-back');
  if (termsBack) termsBack.addEventListener('click', () =>
    $('#terms-overlay').classList.add('hidden'));


  // v2.21: 意見收集箱 — submit opens the user's mail app (mailto);
  // copy button is the fallback when no mail app is set up.
  // v2.22: 讚賞／鼓勵 is the default type; placeholder follows the type.
  let fbType = '讚賞／鼓勵';
  const fbApplyPlaceholder = () => {
    const ta = $('#fb-content');
    if (ta) ta.placeholder = feedbackPlaceholder(fbType);
  };
  $$('#fb-type-seg button').forEach(b => b.addEventListener('click', () => {
    fbType = b.dataset.fbType;
    $$('#fb-type-seg button').forEach(x =>
      x.classList.toggle('on', x === b));
    fbApplyPlaceholder();
  }));
  fbApplyPlaceholder();
  const fbPlatform = () => bridge ? 'Android App' :
    (/iPhone|iPad/.test(navigator.userAgent) ? 'iPhone/iPad 網站' :
     /Android/.test(navigator.userAgent) ? 'Android 網站' : '網站');
  const fbRead = () => {
    const content = ($('#fb-content') || {}).value || '';
    const contact = ($('#fb-contact') || {}).value || '';
    const status = $('#fb-status');
    if (!content.trim()) {
      if (status) status.textContent = '⚠️ 請先寫低意見內容，先提交到。';
      const ta = $('#fb-content'); if (ta) ta.focus();
      return null;
    }
    if (status) status.textContent = '';
    return { content: content.trim(), contact: contact.trim() };
  };
  const fbSend = $('#btn-feedback-send');
  if (fbSend) fbSend.addEventListener('click', () => {
    const v = fbRead(); if (!v) return;
    const status = $('#fb-status');
    if (status) status.textContent =
      '開緊你嘅電郵 app…㩒傳送就交到俾開發者，多謝你嘅意見！' +
      '如果冇反應，可以㩒「複製意見文字」再貼去電郵寄去 ' + FEEDBACK_EMAIL + '。';
    window.location.href =
      feedbackMailto(fbType, v.content, v.contact, fbPlatform());
  });
  const fbCopy = $('#btn-feedback-copy');
  if (fbCopy) fbCopy.addEventListener('click', async () => {
    const v = fbRead(); if (!v) return;
    const text = feedbackText(fbType, v.content, v.contact, fbPlatform()) +
      '\n（請電郵去 ' + FEEDBACK_EMAIL + '）';
    try {
      await navigator.clipboard.writeText(text);
      toastMsg('已複製，貼去電郵寄俾開發者就得。');
    } catch (e) { toastMsg(text); }
  });

  // detail
  $('#btn-detail-back').addEventListener('click', closeDetail);
  $('#btn-detail-refresh').addEventListener('click', () => {
    if (state.detailRoute != null) loadDetailEtas(state.detailRoute);
  });
}
document.addEventListener('DOMContentLoaded', init);
}
