'use strict';
/* ============================================================
   BUSINESSES (prices in Jan-2005 rupiah; scaled by CPI or a world-price index)
   ============================================================ */
/* ============================================================
   STATE ENTERPRISE BUSINESS LINES (prices in Jan-2005 rupiah; scaled by CPI or world prices)
   kind 'retail' sells by the hour, kind 'cycle' produces in batches.
   pso: the selling price is set by the government (tariff), see TAR below.
   ============================================================ */
const BIZ={
  dagang:{n:'Niaga & Ekspor-Impor',kind:'retail',where:'any',open:[8,17],margin:0.07,wage:1.2,trend:'gdp',blurb:'A trading house: imports, distribution and export of estate crops. The old Dutch "Big Five" (Internatio, Borsumij, Jacobson van den Berg, Geo Wehry, Lindeteves) became the state trading companies.',
    lv:[{l:'Trading office',setup:2e9,staff:15,rev:30e6,opex:20e6},{l:'Regional branch',setup:8e9,staff:50,rev:120e6,opex:70e6},{l:'National export network',setup:30e9,staff:160,rev:450e6,opex:250e6}]},
  bank:{n:'Bank Umum Negara',kind:'retail',where:'any',tier:1,depr:0.15,wage:2,open:[8,15],margin:0.4,blurb:'A state commercial bank lending to estates, traders and state companies. Interest income is steady; bad loans come in waves, worst in 1965–66 and 1997–99. Strong finance and risk teams keep them down.',
    lv:[{l:'Branch office',setup:20e9,staff:40,rev:30e6,opex:80e6},{l:'Regional office',setup:80e9,staff:150,rev:120e6,opex:300e6},{l:'Head office & national network',setup:400e9,staff:700,rev:600e6,opex:1.5e9}]},
  asuransi:{n:'Asuransi & Jaminan Sosial',kind:'retail',where:'any',open:[8,16],margin:0.18,wage:1.6,blurb:'Life, general and social insurance: the line behind Jiwasraya (from the Dutch NILLMIJ), Jasindo, Taspen, Askes, Astek/Jamsostek and Jasa Raharja.',
    lv:[{l:'Branch office',setup:3e9,staff:20,rev:20e6,opex:40e6},{l:'Regional office',setup:12e9,staff:70,rev:80e6,opex:120e6},{l:'National insurer',setup:50e9,staff:250,rev:330e6,opex:500e6}]},
  pegadaian:{n:'Pegadaian',kind:'retail',where:'any',open:[8,15],margin:0.45,wage:1.3,blurb:'Pawnshops lending against gold and goods. A state monopoly since 1901, steady and profitable; busiest when times are hard.',
    lv:[{l:'Branch',setup:1.5e9,staff:10,rev:3e6,opex:8e6},{l:'Area office, 6 branches',setup:8e9,staff:45,rev:15e6,opex:30e6},{l:'Regional office, 30 branches',setup:40e9,staff:200,rev:80e6,opex:150e6}]},
  listrik:{n:'Listrik',kind:'retail',where:'any',tier:1,depr:0.5,wage:1.4,open:[0,24],margin:0.3,pso:'listrik',fx:0.4,blurb:'Power plants and distribution, the line behind PLN (from the Dutch OGEM, ANIEM and GEBEO companies). The tariff (TDL) is set by the government, so inflation and a falling rupiah eat the margin until the subsidy or a tariff rise comes.',
    lv:[{l:'Diesel plant, small town',setup:15e9,staff:30,rev:20e6,opex:40e6},{l:'Steam plant and grid',setup:120e9,staff:150,rev:170e6,opex:300e6},{l:'Regional grid',setup:800e9,staff:600,rev:1.1e9,opex:2e9}]},
  gaskota:{n:'Gas Bumi & Gas Kota',kind:'retail',where:'any',tier:1,depr:0.5,wage:1.3,open:[0,24],margin:0.3,blurb:'City gas networks taken over from OGEM (PGN from 1965), later gas transmission pipelines. Big cities buy most.',
    lv:[{l:'City gas network',setup:5e9,staff:15,rev:8e6,opex:15e6},{l:'Industrial distribution',setup:25e9,staff:50,rev:45e6,opex:60e6},{l:'Transmission pipeline',setup:150e9,staff:150,rev:280e6,opex:300e6}]},
  bbm:{n:'Distribusi BBM',kind:'retail',where:'any',tier:2,depr:0.4,wage:1.5,open:[0,24],margin:0.04,pso:'bbm',fx:0.8,trend:'gdp',blurb:'Fuel depots, terminals and filling stations. Pertamina sells at the government price: when the oil price jumps and the pump price does not, the gap is the fuel subsidy, paid late and only in part.',
    lv:[{l:'Fuel depot',setup:50e9,staff:60,rev:0.8e9,opex:300e6},{l:'Terminal and 50 stations',setup:250e9,staff:300,rev:4.5e9,opex:1.5e9},{l:'Refinery and national network',setup:2.5e12,staff:2500,rev:40e9,opex:12e9}]},
  kereta:{n:'Kereta Api',kind:'retail',where:'rail',tier:1,depr:0.5,wage:1.2,open:[4,23],margin:0.3,pso:'kereta',blurb:'Railway lines in Java and Sumatra, from the state Staatsspoorwegen and the private Dutch lines seized in 1958. Economy fares are set by the government.',
    lv:[{l:'Branch line',setup:8e9,staff:60,rev:14e6,opex:20e6},{l:'Operating region (Daop)',setup:60e9,staff:400,rev:100e6,opex:150e6},{l:'Trunk lines and commuter rail',setup:300e9,staff:1500,rev:500e6,opex:600e6}]},
  bis:{n:'Bus & Angkutan Umum',kind:'retail',where:'any',depr:0.6,wage:1.1,open:[5,22],margin:0.3,pso:'bis',fuel:true,trend:'gdp',blurb:'City and inter-city buses: PPD in Jakarta, from the Dutch BVM tram and bus company nationalised in 1954, and DAMRI, the motor transport service the Republic set up in 1946, which also runs pioneer routes in the outer islands. Fares are set by the government, so fuel price rises hurt.',
    lv:[{l:'Bus depot',setup:2e9,staff:40,rev:3.5e6,opex:5e6},{l:'City network',setup:15e9,staff:250,rev:26e6,opex:38e6},{l:'Inter-city and pioneer network',setup:60e9,staff:900,rev:105e6,opex:145e6}]},
  pelayaran:{n:'Pelayaran',kind:'retail',where:'coast',tier:1,wage:1.3,open:[0,24],margin:0.3,fx:0.3,trend:'gdp',blurb:'Inter-island passenger and cargo ships. When the Dutch KPM left in 1958 PELNI and Djakarta Lloyd had to fill the gap.',
    lv:[{l:'Two inter-island ships',setup:15e9,staff:60,rev:25e6,opex:60e6},{l:'Regional fleet',setup:60e9,staff:220,rev:110e6,opex:200e6},{l:'National fleet',setup:250e9,staff:800,rev:480e6,opex:800e6}]},
  pelabuhan:{n:'Pelabuhan',kind:'retail',where:'coast',tier:1,depr:0.4,wage:1.3,open:[0,24],margin:0.45,trend:'gdp',blurb:'Port operations: berths, cranes, warehouses and pilotage. The Pelindo companies grew out of the colonial port authorities.',
    lv:[{l:'Small port',setup:20e9,staff:50,rev:18e6,opex:60e6},{l:'Container terminal',setup:100e9,staff:200,rev:95e6,opex:250e6},{l:'Main port',setup:500e9,staff:800,rev:500e6,opex:1.2e9}]},
  penerbangan:{n:'Penerbangan',kind:'retail',where:'any',tier:2,wage:3,open:[5,22],margin:0.22,fuel:true,fx:0.5,trend:'air',blurb:'Airline routes: Garuda from 1950, Merpati for the pioneer routes from 1962. Fuel and dollar-priced leases make it fragile.',
    lv:[{l:'Pioneer routes, 2 aircraft',setup:40e9,staff:80,rev:80e6,opex:100e6},{l:'Domestic network',setup:250e9,staff:400,rev:500e6,opex:500e6},{l:'International flag carrier',setup:1.5e12,staff:2000,rev:3.2e9,opex:3e9}]},
  telekom:{n:'Telekomunikasi',kind:'retail',where:'any',tier:1,depr:0.3,wage:1.5,open:[0,24],margin:0.5,trend:'fixed',blurb:'Telephone exchanges and long-distance lines: PTT, then PN Telekomunikasi (1965), Perumtel (1974) and PT Telkom (1991). Fixed lines fade once mobile phones arrive.',
    lv:[{l:'City exchange',setup:10e9,staff:40,rev:9e6,opex:25e6},{l:'Digital exchange and trunk lines',setup:80e9,staff:200,rev:85e6,opex:150e6},{l:'National backbone and satellite',setup:500e9,staff:900,rev:550e6,opex:900e6}]},
  seluler:{n:'Seluler',kind:'retail',where:'any',tier:2,from:19950526,fromWhy:'Telkomsel is founded on 26 May 1995 for the new GSM networks',depr:0.25,wage:2,open:[0,24],margin:0.55,trend:'cell',blurb:'GSM mobile network: towers, licences and spectrum. Expensive to build and very profitable.',
    lv:[{l:'BTS cluster',setup:50e9,staff:30,rev:40e6,opex:150e6},{l:'Regional network',setup:300e9,staff:150,rev:260e6,opex:800e6},{l:'National network',setup:1.5e12,staff:600,rev:1.4e9,opex:4e9}]},
  pos:{n:'Pos & Giro',kind:'retail',where:'any',wage:1.1,open:[7,17],margin:0.3,pso:'pos',trend:'post',blurb:'Post offices, money orders and the giro service. A universal-service obligation, with stamp prices set by the government; letters fade after 2005.',
    lv:[{l:'Post office',setup:1e9,staff:15,rev:3e6,opex:6e6},{l:'Main post office and giro',setup:5e9,staff:60,rev:15e6,opex:25e6},{l:'Mail processing centre',setup:30e9,staff:300,rev:90e6,opex:120e6}]},
  hotel:{n:'Hotel',kind:'retail',where:'any',wage:1.2,open:[0,24],margin:0.55,blurb:'Hotels taken from the Dutch (Des Indes, Homann, Oranje) and later Hotel Indonesia (1962) and the Bali Beach. Rich margins, hit hard by every shock.',
    lv:[{l:'City hotel, 60 rooms',setup:15e9,staff:50,rev:12e6,opex:50e6},{l:'International hotel',setup:80e9,staff:250,rev:70e6,opex:250e6},{l:'Resort and convention centre',setup:300e9,staff:700,rev:260e6,opex:900e6}]},
  konstruksi:{n:'Konstruksi (Karya)',kind:'retail',where:'any',wage:1.2,open:[7,17],margin:0.15,trend:'infra',blurb:'Contractors building roads, dams and buildings for the government: Hutama Karya, Waskita, Adhi, Wijaya and Nindya Karya all began as seized Dutch firms. Work follows the infrastructure budget.',
    lv:[{l:'Regional contractor',setup:3e9,staff:60,rev:25e6,opex:15e6},{l:'National contractor',setup:15e9,staff:250,rev:120e6,opex:50e6},{l:'EPC and toll-road builder',setup:80e9,staff:1000,rev:600e6,opex:200e6}]},
  perumahan:{n:'Perumahan',kind:'retail',where:'any',from:19740718,fromWhy:'Perum Perumnas is founded on 18 July 1974',wage:1.2,open:[8,17],margin:0.25,trend:'infra',blurb:'Low-cost housing estates (Perumnas) and later flats and townships.',
    lv:[{l:'Estate, 500 houses',setup:10e9,staff:30,rev:25e6,opex:30e6},{l:'Township',setup:60e9,staff:120,rev:150e6,opex:150e6},{l:'New town and flats',setup:300e9,staff:400,rev:700e6,opex:600e6}]},
  farmasi:{n:'Farmasi',kind:'retail',where:'any',wage:1.3,open:[8,21],margin:0.2,fx:0.5,blurb:'Pharmacies, drug factories and vaccines: Kimia Farma from the Dutch Rathkamp and the Bandung quinine factory, Bio Farma from the colonial vaccine institute. Most raw materials are imported.',
    lv:[{l:'Pharmacy and depot',setup:2e9,staff:20,rev:12e6,opex:20e6},{l:'Drug factory',setup:20e9,staff:150,rev:100e6,opex:100e6},{l:'Vaccine and raw-material plant',setup:120e9,staff:600,rev:500e6,opex:600e6}]},
  rs:{n:'Rumah Sakit',kind:'retail',where:'any',wage:1.6,open:[0,24],margin:0.35,pso:'rs',fx:0.2,blurb:'Hospitals. Tariffs for the poor are set by the ministry of health, so a hospital lives on subsidy unless its paying wards are busy.',
    lv:[{l:'Class C hospital',setup:10e9,staff:120,rev:25e6,opex:30e6},{l:'Class B hospital',setup:60e9,staff:500,rev:110e6,opex:150e6},{l:'National referral hospital',setup:250e9,staff:1800,rev:420e6,opex:500e6}]},
  percetakan:{n:'Percetakan',kind:'retail',where:'any',tier:1,wage:1.3,open:[8,17],margin:0.3,blurb:'State printers: Percetakan Negara (from the colonial Landsdrukkerij), Balai Pustaka, and Peruri for banknotes and stamps from 1971.',
    lv:[{l:'Printing works',setup:3e9,staff:40,rev:10e6,opex:15e6},{l:'Security printer',setup:20e9,staff:200,rev:70e6,opex:80e6},{l:'Banknote and passport plant',setup:150e9,staff:900,rev:450e6,opex:500e6}]},
  bulog:{n:'Logistik Pangan',kind:'retail',where:'any',from:19670510,fromWhy:'Bulog is founded on 10 May 1967',wage:1.1,open:[7,17],margin:0.05,pso:'bulog',blurb:'Rice purchase, warehouses and distribution to stabilise prices: Bulog, a Perum from 2003. Thin margins and a public-service price.',
    lv:[{l:'Regional warehouse (Dolog)',setup:5e9,staff:30,rev:60e6,opex:20e6},{l:'Provincial depot network',setup:25e9,staff:150,rev:330e6,opex:80e6},{l:'National stock and distribution',setup:120e9,staff:600,rev:1.6e9,opex:350e6}]},
  pesawat:{n:'Industri Pesawat',kind:'retail',where:'any',tier:2,from:19760426,fromWhy:'IPTN (Nurtanio) is founded on 26 April 1976',wage:2.5,open:[7,17],margin:0.25,fx:0.5,trend:'aero',blurb:'Aircraft assembly and design (IPTN, today PT Dirgantara Indonesia). Prestige and expensive engineers: it booms with government orders until 1997, then loses money for years.',
    lv:[{l:'Licensed assembly line',setup:300e9,staff:600,rev:200e6,opex:150e6},{l:'Aircraft programme',setup:1.2e12,staff:2500,rev:900e6,opex:600e6},{l:'Aerospace complex',setup:4e12,staff:8000,rev:3.2e9,opex:2e9}]},
  kapal:{n:'Galangan Kapal',kind:'retail',where:'coast',tier:1,wage:1.6,open:[7,17],margin:0.2,fx:0.3,trend:'gdp',blurb:'Dry docks and shipyards: the Surabaya and Tanjung Priok docks taken from Dutch owners, PT PAL from 1980.',
    lv:[{l:'Repair dock',setup:10e9,staff:60,rev:25e6,opex:20e6},{l:'Shipyard',setup:60e9,staff:300,rev:140e6,opex:80e6},{l:'Naval shipyard',setup:400e9,staff:1500,rev:900e6,opex:400e6}]},
  tol:{n:'Jalan Tol',kind:'retail',where:'road',tier:2,from:19780301,fromWhy:'Jasa Marga is founded on 1 March 1978 with the Jagorawi toll road',depr:0.3,wage:1.2,open:[0,24],margin:0.6,trend:'gdp',blurb:'Toll roads. Huge up-front cost, then decades of steady tolls.',
    lv:[{l:'Toll section, 20 km',setup:600e9,staff:300,rev:300e6,opex:300e6},{l:'Toll corridor',setup:3e12,staff:1200,rev:1.6e9,opex:1.5e9},{l:'Trans-island network',setup:12e12,staff:4000,rev:7e9,opex:6e9}]},
  konsultan_ti:{n:'Elektronika & TI',kind:'retail',where:'any',tier:1,from:19650901,fromWhy:'LEN, the state electronics institute, starts in 1965',wage:3.5,open:[8,18],margin:0.65,blurb:'Electronics, signalling and IT systems for state companies and ministries. Can serve your group as its IT vendor.',
    lv:[{l:'Engineering studio',setup:60e6,staff:3,rev:0.9e6,opex:1.5e6},{l:'Systems house',setup:400e6,staff:12,rev:4e6,opex:6e6},{l:'National IT integrator',setup:2.5e9,staff:50,rev:18e6,opex:25e6}]},
  alihdaya:{n:'Jasa SDM & Alih Daya',kind:'retail',where:'any',tier:1,from:20030325,fromWhy:'UU 13/2003 on Manpower, which sets the rules for outsourcing, takes effect in March 2003',open:[8,17],margin:0.2,blurb:'Places security guards, cleaners, drivers and admin staff with client companies. Can also serve your own group as its outsourcing vendor.',
    lv:[{l:'Agency, 30 placed',setup:50e6,staff:2,rev:1.2e6,opex:1e6},{l:'Agency, 150 placed',setup:300e6,staff:8,rev:6e6,opex:4e6},{l:'National firm, 800 placed',setup:2e9,staff:30,rev:30e6,opex:18e6}]},
  // ---- estates, forests and the sea
  sawit:{n:'Kebun Sawit',kind:'cycle',where:'spec',cycle:30,price:650,vol:0.1,fail:0.02,wage:0.8,prod:'fresh fruit bunches (TBS)',blurb:'Oil palm estates, harvested every month: the Deli and Asahan estates seized from Dutch and later British owners. Price follows world CPO.',
    lv:[{l:'Estate, 500 ha',setup:13e9,staff:100,input:180e6,yield:780000,opex:15e6},{l:'2.500 ha with a palm-oil mill',setup:70e9,staff:450,input:900e6,yield:3.9e6,opex:70e6},{l:'10.000 ha estate group',setup:300e9,staff:1600,input:3.6e9,yield:15.6e6,opex:250e6}]},
  karet:{n:'Kebun Karet',kind:'cycle',where:'spec',cycle:30,price:7000,vol:0.1,fail:0.02,wage:0.8,prod:'rubber (sheet and crumb)',blurb:'Rubber estates. Indonesia\'s great export of the 1950s; prices swing with the world car industry.',
    lv:[{l:'Estate, 500 ha',setup:12e9,staff:150,input:80e6,yield:65000,opex:10e6},{l:'2.500 ha with a crumb factory',setup:60e9,staff:650,input:400e6,yield:330000,opex:45e6},{l:'10.000 ha estate group',setup:240e9,staff:2500,input:1.6e9,yield:1.3e6,opex:170e6}]},
  teh:{n:'Kebun Teh',kind:'cycle',where:'spec',cycle:30,price:14000,vol:0.08,fail:0.02,wage:0.8,prod:'made tea',blurb:'Highland tea estates with their own factories: Malabar, Gunung Mas, Kertamanah. Labour-heavy, steady.',
    lv:[{l:'Estate, 200 ha',setup:8e9,staff:250,input:200e6,yield:33000,opex:40e6},{l:'1.000 ha with factory',setup:40e9,staff:1100,input:1e9,yield:170000,opex:150e6},{l:'4.000 ha estate group',setup:160e9,staff:4000,input:4.2e9,yield:700000,opex:500e6}]},
  kopi:{n:'Kebun Kopi',kind:'cycle',where:'spec',cycle:180,price:15000,vol:0.12,fail:0.08,wage:0.8,prod:'green coffee beans',blurb:'Coffee estates in East Java and Sumatra, two pickings a year.',
    lv:[{l:'Estate, 500 ha',setup:12e9,staff:250,input:1.3e9,yield:240000,opex:30e6},{l:'2.000 ha with wet mill',setup:45e9,staff:900,input:5e9,yield:980000,opex:110e6},{l:'6.000 ha estate group',setup:130e9,staff:2500,input:15e9,yield:3e6,opex:300e6}]},
  kakao:{n:'Kebun Kakao',kind:'cycle',where:'spec',cycle:120,price:9000,vol:0.12,fail:0.1,wage:0.8,prod:'dried cocoa beans',blurb:'Cocoa estates in Jember and North Sumatra. Pests are common; prices soar after 2008 and again in 2024.',
    lv:[{l:'Estate, 500 ha',setup:9e9,staff:200,input:700e6,yield:160000,opex:20e6},{l:'2.000 ha',setup:34e9,staff:750,input:2.7e9,yield:650000,opex:70e6},{l:'6.000 ha estate group',setup:95e9,staff:2100,input:8e9,yield:2e6,opex:200e6}]},
  tembakau:{n:'Kebun Tembakau',kind:'cycle',where:'spec',cycle:120,price:18000,e:1.0,vol:0.2,fail:0.1,wage:0.8,prod:'cured tobacco leaf',season:[0.9,0.9,0.9,0.9,1,1,1.05,1.1,1.1,1.05,0.95,0.9],blurb:'Tobacco estates: Deli wrapper leaf (the old Deli Maatschappij) and Besuki leaf from Jember for the cigar makers of Bremen and Amsterdam.',
    lv:[{l:'Estate, 100 ha',setup:1.5e9,staff:80,input:1.3e9,yield:90000,opex:20e6},{l:'500 ha with curing barns',setup:7e9,staff:350,input:6.3e9,yield:460000,opex:80e6},{l:'2.000 ha estate group',setup:26e9,staff:1300,input:25e9,yield:1.9e6,opex:300e6}]},
  tebu:{n:'Pabrik Gula',kind:'cycle',where:'spec',tier:1,cycle:360,price:4500,vol:0.08,fail:0.05,wage:0.9,prod:'white sugar',blurb:'A sugar mill and its cane fields: the Java mills of the Dutch sugar syndicate. One milling season a year.',
    lv:[{l:'Old mill, 2.000 TCD',setup:120e9,staff:800,input:40e9,yield:14e6,opex:300e6},{l:'Mill, 6.000 TCD',setup:400e9,staff:2000,input:125e9,yield:45e6,opex:900e6},{l:'Mill complex with refinery',setup:900e9,staff:3500,input:270e9,yield:100e6,opex:2e9}]},
  hutan:{n:'Hutan Jati',kind:'cycle',where:'spec',cycle:360,price:3e6,e:1.1,vol:0.1,fail:0.05,wage:0.8,unit:'m³',prod:'teak logs',blurb:'Java\'s teak and pine forests (the Dutch Boschwezen, Perhutani from 1961). One cutting season a year; theft spikes when order breaks down.',
    lv:[{l:'Forest district (KPH), 10.000 ha',setup:25e9,staff:120,input:2e9,yield:2500,opex:100e6},{l:'Five forest districts',setup:120e9,staff:500,input:10e9,yield:13000,opex:400e6},{l:'Regional forest unit',setup:550e9,staff:2000,input:45e9,yield:60000,opex:1.5e9}]},
  garam:{n:'Garam',kind:'cycle',where:'spec',cycle:120,price:450,e:1.0,vol:0.2,fail:0.15,wage:0.8,prod:'salt',season:[1.3,1.3,1.2,1.1,1,0.9,0.85,0.85,0.9,1,1.1,1.2],blurb:'Salt pans on Madura and the north coast, the old colonial salt monopoly (PN Garam from 1961). A wet dry season ruins the crop.',
    lv:[{l:'50 ha of salt pans',setup:3e9,staff:40,input:250e6,yield:1.3e6,opex:30e6},{l:'300 ha',setup:15e9,staff:200,input:1.5e9,yield:8e6,opex:150e6},{l:'1.500 ha with refinery',setup:70e9,staff:800,input:7.5e9,yield:36e6,opex:600e6}]},
  tangkap:{n:'Perikanan Samudera',kind:'cycle',where:'spec',from:19610101,fromWhy:'the first state fishing company (PN Perikani) is set up in 1961',cycle:15,price:10000,e:0.9,vol:0.15,fail:0.08,prod:'fresh fish',blurb:'Fishing fleets and fishing ports. Bad weather means a poor catch.',
    lv:[{l:'3 boats, 30 GT',setup:1.8e9,staff:36,input:110e6,yield:15000,opex:5e6},{l:'12 boats and cold storage',setup:7.5e9,staff:140,input:440e6,yield:60000,opex:20e6},{l:'Ocean fleet and fishing port',setup:28e9,staff:500,input:1.6e9,yield:220000,opex:75e6}]},
  // ---- industry
  pupuk:{n:'Pupuk Urea',kind:'cycle',where:'spec',tier:1,from:19591224,fromWhy:'PT Pupuk Sriwidjaja is founded on 24 December 1959',cycle:30,price:1.05e6,e:1.0,vol:0.03,fail:0.03,wage:1.5,unit:'ton',prod:'urea',pso:'pupuk',blurb:'Urea plants fed by natural gas: Pusri in Palembang first, then Kujang, Pupuk Kaltim, Iskandar Muda and Petrokimia. Sold at a subsidised price to farmers.',
    lv:[{l:'Urea plant, 100.000 t/year',setup:400e9,staff:600,input:4.5e9,yield:8300,opex:500e6},{l:'Plant, 380.000 t/year',setup:1.2e12,staff:1500,input:17e9,yield:31000,opex:1.5e9},{l:'Fertiliser complex, 1,1 Mt/year',setup:3.5e12,staff:3000,input:50e9,yield:92000,opex:4e9}]},
  semen:{n:'Semen',kind:'cycle',where:'spec',tier:1,cycle:30,price:800000,e:1.0,vol:0.05,fail:0.02,wage:1.3,unit:'ton',prod:'cement',blurb:'Cement plants on limestone hills: Indarung (Padang) from the Dutch NIPCM of 1910, Gresik from 1957, then Tonasa, Baturaja and Kupang.',
    lv:[{l:'Kiln, 120.000 t/year',setup:250e9,staff:300,input:4.5e9,yield:10000,opex:600e6},{l:'Plant, 600.000 t/year',setup:1.1e12,staff:1000,input:22e9,yield:50000,opex:2.5e9},{l:'Cement complex, 3 Mt/year',setup:5e12,staff:3000,input:105e9,yield:250000,opex:10e9}]},
  baja:{n:'Baja',kind:'cycle',where:'spec',tier:2,from:19700831,fromWhy:'PT Krakatau Steel is founded on 31 August 1970 from the unfinished Soviet-built Cilegon project',cycle:30,usd:'baja',take:1,unit:'ton',vol:0.06,fail:0.03,wage:1.5,prod:'steel',blurb:'Steel mills at Cilegon. Sold at world steel prices in dollars, built with expensive inputs: a strategic industry that often loses money.',
    lv:[{l:'Billet and wire-rod mill',setup:800e9,staff:1500,input:32e9,yield:8300,opex:3e9},{l:'Integrated mill, 1,5 Mt',setup:3.5e12,staff:4000,input:155e9,yield:40000,opex:10e9},{l:'Blast furnace complex',setup:12e12,staff:8000,input:470e9,yield:120000,opex:25e9}]},
  aluminium:{n:'Peleburan Aluminium',kind:'cycle',where:'spec',tier:2,from:19760106,fromWhy:'the Asahan project (Inalum) is agreed with Japan on 6 January 1976',cycle:30,usd:'aluminium',take:1,unit:'ton',vol:0.06,fail:0.02,wage:1.6,prod:'aluminium ingots',blurb:'An aluminium smelter powered by its own hydro plant on the Asahan river.',
    lv:[{l:'Potline',setup:2e12,staff:500,input:60e9,yield:7500,opex:3e9},{l:'Smelter, 250.000 t/year',setup:6e12,staff:1800,input:180e9,yield:21000,opex:8e9},{l:'Smelter and hydro complex',setup:15e12,staff:3500,input:420e9,yield:50000,opex:18e9}]},
  // ---- mining, oil and gas (paid at world prices in dollars)
  minyak:{n:'Lapangan Minyak',kind:'cycle',where:'spec',tier:1,wage:2,cycle:30,usd:'minyak',take:0.6,unit:'barrel',vol:0.06,fail:0.04,prod:'crude oil',blurb:'Oil fields: Permina from 1957, Pertamina from 1968. Paid at the dollar oil price after the state\'s share: a fortune in 1974 and 1979–81.',
    lv:[{l:'Old wells',setup:30e9,staff:40,input:0.9e9,yield:6000,opex:250e6},{l:'Marginal field',setup:150e9,staff:150,input:4.5e9,yield:30000,opex:1e9},{l:'Offshore block',setup:700e9,staff:500,input:21e9,yield:140000,opex:4.5e9}]},
  gas:{n:'Lapangan Gas & LNG',kind:'cycle',where:'spec',tier:2,wage:2,cycle:30,usd:'gas',take:0.5,unit:'MMBTU',vol:0.04,fail:0.03,prod:'natural gas and LNG',blurb:'Gas fields and, from 1977, the Arun and Badak LNG plants selling to Japan on long contracts.',
    lv:[{l:'Gas field',setup:40e9,staff:40,input:1.5e9,yield:150000,opex:300e6},{l:'Field with processing plant',setup:180e9,staff:150,input:6.5e9,yield:650000,opex:1.2e9},{l:'LNG train',setup:800e9,staff:500,input:30e9,yield:3000000,opex:5e9}]},
  batubara:{n:'Tambang Batu Bara',kind:'cycle',where:'spec',tier:1,wage:1.8,cycle:30,usd:'batubara',take:0.6,unit:'ton',vol:0.08,fail:0.03,prod:'thermal coal',blurb:'Coal mines: Ombilin (Sawahlunto) and Bukit Asam, both state mines since colonial times. Sold at world prices in dollars.',
    lv:[{l:'Underground mine',setup:25e9,staff:60,input:4.8e9,yield:20000,opex:300e6},{l:'Open pit, 1 Mt a year',setup:120e9,staff:250,input:20e9,yield:85000,opex:1.2e9},{l:'Large open pit and rail link',setup:600e9,staff:1200,input:95e9,yield:420000,opex:5e9}]},
  timah:{n:'Tambang Timah',kind:'cycle',where:'spec',tier:1,wage:1.2,cycle:30,usd:'timah',take:0.7,unit:'ton',vol:0.08,fail:0.03,prod:'tin',blurb:'Tin mines and dredges on Bangka, Belitung and Singkep, taken from Billiton. The world tin cartel collapses in October 1985.',
    lv:[{l:'Mining district',setup:400e9,staff:1500,input:8e9,yield:300,opex:1e9},{l:'Dredge fleet',setup:1.8e12,staff:6000,input:38e9,yield:1500,opex:4e9},{l:'Dredges and the Muntok smelter',setup:6e12,staff:14000,input:100e9,yield:4000,opex:10e9}]},
  nikel:{n:'Tambang Nikel',kind:'cycle',where:'spec',tier:1,wage:1.4,cycle:30,usd:'nikel',take:0.6,unit:'ton',vol:0.08,fail:0.03,prod:'nickel (contained)',blurb:'Nickel ore and ferronickel from Pomalaa and Halmahera (Aneka Tambang).',
    lv:[{l:'Ore mine',setup:350e9,staff:800,input:7e9,yield:150,opex:1e9},{l:'Ferronickel smelter',setup:1.8e12,staff:3000,input:36e9,yield:800,opex:4e9},{l:'Smelter and battery complex',setup:7e12,staff:8000,input:130e9,yield:3000,opex:12e9}]},
  emas:{n:'Tambang Emas',kind:'cycle',where:'spec',tier:1,wage:1.3,cycle:30,usd:'emas',take:0.85,unit:'kg',vol:0.06,fail:0.03,prod:'gold',blurb:'Gold mines: Cikotok from colonial times, Pongkor from 1994.',
    lv:[{l:'Small mine',setup:250e9,staff:600,input:5e9,yield:80,opex:0.5e9},{l:'Mine and plant',setup:1e12,staff:2000,input:18e9,yield:300,opex:2e9},{l:'Large mine',setup:3.5e12,staff:5000,input:60e9,yield:1000,opex:6e9}]},
};
// Where the resources are (BPS codes), beyond the specialties already on the regency list.
const SPEC_EXTRA={
  teh:['3204','3205','3203','3202','3201','3213','3214','3325','1208','1501'],
  tebu:['3515','3506','3507','3519','3517','3516','3514','3508','3512','3310','3314','3209','3328','3318','3319','3505','3513','3511','1803','1802'],
  hutan:['3316','3522','3521','3315','3317','3519','3510','3509','3324','3523','3301','3212'],
  garam:['3527','3528','3529','3317','3318','3523','3209','5301'],
  pupuk:['1671','6474','1108','3525','3215'],
  semen:['1371','3525','3523','7310','1601','5371','3201','3317','1106'],
  baja:['3672'],
  aluminium:['1219','1209'],
  timah:['1901','1902','1903','1904','1905','1906','1971','2104','2102'],
  nikel:['7401','7408','7409','7206','7324','8206','8202'],
  emas:['3602','3201','9404','1604'],
  batubara:['1373','1603','1604','6301','6309','6302','6310','6403','6408','6402'],
  minyak:['1606','1408','1403','1472','6471','6402','6401','6571','9601','3212','3316','3522','1205','1103'],
  gas:['1108','6474','6402','1606','3212','9206','3529'],
  sawit:['1207','1208','1209','1210','1205','1218','1401','1402','1605','1505','6104','6103','6202'],
  karet:['1207','1208','1209','1218','1601','1604','1605','3509','3510','3507'],
  kopi:['3509','3510','3511','3507','3505','1208'],
  kakao:['3509','3510','1207','1208'],
  tembakau:['1207','1205','3509','3529','3511'],
};
// Prices before 2000 in real terms relative to 2000, for the CPI-priced estate crops.
const HISTP_OLD={
  sawit:{1958:1.3,1966:1.0,1974:2.2,1980:1.5,1985:0.9,1990:0.8,1997:1.1,1998:2.5,1999:1.3},
  karet:{1958:2.0,1960:1.8,1966:1.2,1974:1.6,1980:2.0,1985:1.0,1990:1.0,1995:1.8,1998:2.2,1999:1.2},
  kopi:{1958:2.0,1977:3.0,1980:2.0,1986:2.0,1990:1.0,1994:2.0,1997:2.0,1998:3.0,1999:1.3},
  kakao:{1958:1.5,1977:3.0,1980:2.0,1990:1.0,1998:3.0,1999:1.2},
  teh:{1958:1.5,1970:1.2,1984:1.8,1990:1.0,1998:2.0,1999:1.1},
  tebu:{1958:1.2,1974:3.0,1980:2.0,1985:0.8,1998:1.6,1999:1.1},
};
// Nominal price index vs 2005 for world-priced crops (approximate farm-gate levels, 2000–2024).
const HISTP={
  sawit:{2000:0.6,2001:0.55,2002:0.85,2003:0.95,2004:1.05,2005:1,2006:1.1,2007:1.9,2008:2.0,2009:1.5,2010:2.0,2011:2.3,2012:2.1,2013:2.0,2014:2.2,2015:1.7,2016:2.1,2017:2.2,2018:1.8,2019:1.8,2020:2.4,2021:3.6,2022:3.4,2023:3.3,2024:3.8},
  karet:{2000:0.45,2001:0.4,2002:0.55,2003:0.75,2004:0.9,2005:1,2006:1.4,2007:1.4,2008:1.3,2009:1.0,2010:1.6,2011:1.9,2012:1.3,2013:1.1,2014:0.8,2015:0.65,2016:0.7,2017:0.8,2018:0.6,2019:0.65,2020:0.7,2021:0.85,2022:0.75,2023:0.7,2024:0.85},
  kopi:{2000:0.95,2001:0.55,2002:0.55,2003:0.65,2004:0.7,2005:1,2006:1.2,2007:1.35,2008:1.4,2009:1.3,2010:1.5,2011:2.0,2012:1.9,2013:1.7,2014:1.9,2015:1.9,2016:2.0,2017:2.1,2018:2.0,2019:2.0,2020:2.0,2021:2.3,2022:2.7,2023:3.0,2024:4.2},
  kakao:{2000:0.6,2001:0.8,2002:1.15,2003:1.15,2004:1.0,2005:1,2006:1,2007:1.2,2008:1.6,2009:1.9,2010:2.1,2011:1.9,2012:1.8,2013:2.0,2014:3.0,2015:3.3,2016:3.3,2017:2.5,2018:2.5,2019:2.6,2020:2.7,2021:2.7,2022:2.8,2023:3.4,2024:8.0},
  teh:{2000:0.9,2005:1,2008:1.3,2010:1.4,2012:1.5,2015:1.4,2018:1.3,2020:1.4,2022:1.5,2024:1.6},
  tebu:{2000:0.75,2005:1,2006:1.2,2008:1.1,2010:1.7,2011:1.8,2012:1.9,2015:1.8,2018:1.7,2020:1.9,2022:2.1,2024:2.6},
};
// Linear interpolation in a sparse {year: value} table at a fractional year.
function sparseAt(T,yf){ let ks=T._k; if(!ks){ ks=Object.keys(T).map(Number).sort((a,b)=>a-b); Object.defineProperty(T,'_k',{value:ks}); } if(yf<=ks[0]) return T[ks[0]]; for(let i=1;i<ks.length;i++){ if(yf<=ks[i]){ const a=ks[i-1],b=ks[i]; return T[a]+(T[b]-T[a])*(yf-a)/(b-a); } } return T[ks[ks.length-1]]; }
const H2000=hOf(2000,6,1);
function histIdx(t,h){ const yf=yfrac(h)-0.5; if(yf>=2000||!HISTP_OLD[t]) return sparseAt(HISTP[t],Math.min(2024,yf)); return HISTP[t][2000]*sparseAt(HISTP_OLD[t],yf)*cpi(h)/cpi(H2000); }
const landAdj = reg => 0.6+0.4*REG[reg].land;
function commodityPrice(t,h){
  const b=BIZ[t], m=dOf(h).getUTCMonth();
  if(b.usd) return tblAt(USDP[b.usd],h)*usd(h)*b.take;
  return b.price*(HISTP[t]?histIdx(t,h):Math.pow(cpi(h),b.e||1))*(b.season?b.season[m]:1)*(b.pso?tarF(b.pso,h):1);
}
function covidRetail(h){ const k=keyH(h); return (k>=20200315&&k<=20200531)?0.7 : (k>20200531&&k<=20201231)?0.85 : (k>=20210703&&k<=20210831)?0.8 : 1; }
function shockF(t,reg,h){
  const k=keyH(h);
  if(t==='hotel'){ if(k>=20200315&&k<=20201231) return 0.25; if(k>=20210101&&k<=20211231) return 0.45; if(k>=20220101&&k<=20220630) return 0.75;
    if(REG[reg].prov==='Bali'&&k>=20051001&&k<=20060430) return 0.6; if(REG[reg].prov==='Bali'&&k>=20021012&&k<=20030630) return 0.45;
    if(k>=20030401&&k<=20030630) return 0.85; if(k>=19980501&&k<=19990630) return 0.55; if(k>=19651001&&k<=19661231) return 0.4; return 1; }
  if(t==='penerbangan'&&k>=20200315&&k<=20211231) return 0.35;
  if(REG[reg].prov==='Aceh'){ if(k>=20041226&&k<=20050331) return 0.4; if(k>20050331&&k<=20051231) return 0.75; }
  if(k>=19651001&&k<=19660630) return 0.75; // the 1965 upheaval
  if(t==='pelabuhan'||t==='bbm'||t==='listrik') return 1;
  return covidRetail(h);
}
function seasonRetail(h){ const y=yearOf(h); if(!LEBK[y]) return 1; const L0=hK(LEBK[y]); if(h>=L0-30*24 && h<L0) return 1.22; if(h>=L0 && h<L0+4*24) return 0.55; return dOf(h).getUTCMonth()===11?1.05:1; }
function staffF(u){ const req=BIZ[u.t].lv[u.lv].staff; if(u.w<=0) return 0; return u.w>=req?Math.min(1.08,1+0.03*(u.w-req)):u.w/req; }
function moraleF(u,h){ const r=u.sal/uWage(u,h), m=r<1?0.7+0.3*r:Math.min(1.1,1+0.2*(r-1)); return u.pen?Math.min(1.15,m*1.05):m; } // a funded pension plan keeps staff loyal
const SPEC_BONUS=1.25;
const wStep=u=>Math.max(1,Math.round(BIZ[u.t].lv[u.lv].staff/10));
const isSpec=(t,reg)=>REG[reg].spec.includes(t);
const specF=u=>isSpec(u.t,u.reg)?SPEC_BONUS:1;
const RAIL_PROV=['Aceh','Sumatera Utara','Sumatera Barat','Sumatera Selatan','Lampung','Banten','DKI Jakarta','Jawa Barat','Jawa Tengah','DI Yogyakarta','Jawa Timur'];
const isCoast=reg=>{ const r=REG[reg]; return r.spec.includes('tangkap')||r.spec.includes('udang')||r.spec.includes('bandeng')||r.boost.includes('logistik')||r.type==='M'; };
function allowed(t,reg){ if(typeof regOpen==='function'&&!regOpen(reg)) return false; const w=BIZ[t].where;
  if(w==='rail') return RAIL_PROV.includes(REG[reg].prov)&&REG[reg].type!=='R';
  if(w==='coast') return isCoast(reg);
  if(w==='road') return REG[reg].type!=='R'&&!/^(9|8|5)/.test(reg);
  return w==='any'||isSpec(t,reg)||(w==='rural'&&REG[reg].type!=='M'); }
function whyNot(t){ const w=BIZ[t].where; return w==='rail'?'Railways only run in Java and Sumatra':w==='coast'?'Needs a coast and a harbour':w==='road'?'Toll roads need dense traffic: Java, Sumatra, Bali, Kalimantan and Sulawesi':w==='rural'?'Needs farmland: not in metro cities':'Only where the resource is: a regional specialty'; }
// World prices in US dollars for the extractive and metal businesses (annual averages, approximate). Gold is per kg.
const USDP={
  batubara:{1958:15,1970:12,1974:25,1980:40,1985:35,1990:40,1995:35,1998:28,1999:26,2000:25,2001:30,2002:26,2003:27,2004:42,2005:36,2006:36,2007:45,2008:80,2009:55,2010:70,2011:85,2012:72,2013:60,2014:55,2015:45,2016:45,2017:60,2018:65,2019:50,2020:40,2021:85,2022:180,2023:110,2024:85},
  minyak:{1958:3.0,1960:1.9,1970:1.8,1972:2.5,1973:3.3,1974:11,1978:13,1979:30,1980:37,1981:35,1982:32,1985:27,1986:14,1987:18,1990:23,1991:20,1994:16,1996:21,1997:19,1998:12.7,1999:18,2000:28,2001:24,2002:25,2003:29,2004:38,2005:54,2006:64,2007:70,2008:97,2009:61,2010:79,2011:111,2012:113,2013:106,2014:96,2015:50,2016:40,2017:51,2018:67,2019:62,2020:40,2021:68,2022:97,2023:78,2024:78},
  gas:{1958:0.5,1970:0.5,1977:1.5,1980:4.5,1985:4.5,1986:3.0,1990:3.6,1995:3.2,1998:2.5,1999:2.6,2000:2.5,2003:2.8,2004:3,2005:3,2006:3.5,2007:4,2008:5.5,2009:4.5,2010:5,2011:6,2012:7,2013:8,2014:8.5,2015:7,2016:6,2017:6.5,2018:7,2019:7,2020:6,2021:6,2022:7,2023:7,2024:7},
  timah:{1958:2100,1960:2200,1965:3500,1970:3700,1974:8000,1977:10700,1980:16800,1984:12200,1985:11500,1986:6100,1990:6100,1994:5500,1995:6200,1998:5500,1999:5400,2000:5400,2001:4500,2002:4100,2003:4900,2004:8500,2005:7400,2006:8800,2007:14500,2008:18500,2009:13600,2010:20400,2011:26100,2012:21100,2013:22300,2014:21900,2015:16100,2016:18000,2017:20100,2018:20100,2019:18700,2020:17100,2021:32400,2022:31300,2023:25900,2024:30100},
  nikel:{1958:1600,1965:1700,1970:2900,1975:4500,1980:6500,1985:4900,1988:13800,1990:8900,1993:5300,1995:8200,1998:4600,1999:6000,2000:8600,2001:6000,2002:6800,2003:9600,2004:13800,2005:14700,2006:24300,2007:37200,2008:21100,2009:14700,2010:21800,2011:22900,2012:17500,2013:15000,2014:16900,2015:11900,2016:9600,2017:10400,2018:13100,2019:13900,2020:13800,2021:18500,2022:25800,2023:21500,2024:16800},
  emas:{1958:1125,1968:1250,1971:1320,1972:1860,1974:5140,1978:6200,1980:19680,1982:12090,1985:10190,1987:14340,1990:12350,1995:12350,1998:9450,1999:8970,2000:8970,2001:8710,2002:9970,2003:11670,2004:13150,2005:14310,2006:19420,2007:22380,2008:28040,2009:31250,2010:39380,2011:50540,2012:53660,2013:45360,2014:40700,2015:37290,2016:40220,2017:40410,2018:40770,2019:44790,2020:56910,2021:57870,2022:57870,2023:62470,2024:76840},
  aluminium:{1958:550,1970:560,1975:800,1980:1700,1985:1050,1988:2500,1990:1640,1993:1140,1995:1800,1998:1360,2000:1550,2003:1430,2005:1900,2006:2570,2007:2640,2008:2570,2009:1660,2010:2170,2011:2400,2012:2020,2013:1850,2014:1870,2015:1660,2016:1600,2017:1970,2018:2110,2019:1790,2020:1700,2021:2470,2022:2700,2023:2250,2024:2420},
  baja:{1958:110,1970:130,1974:300,1980:330,1985:250,1990:350,1995:380,1998:260,2000:280,2002:250,2004:550,2005:550,2008:900,2009:550,2011:700,2015:350,2016:400,2018:600,2020:500,2021:1000,2022:800,2024:550},
};
function tblAt(T,h){ return sparseAt(T,clamp(yfrac(h)-0.5,1958,2024)); }
// Government-set prices as a share of the cost-covering price (1 = covers cost). Approximate.
const TAR={
  listrik:{1958:0.8,1962:0.5,1965:0.25,1966:0.2,1968:0.6,1970:0.9,1974:0.75,1976:0.9,1980:0.85,1984:1.0,1997:1.0,1998:0.45,1999:0.55,2001:0.7,2003:0.9,2005:0.85,2008:0.7,2010:0.8,2013:0.9,2015:1.0,2017:1.0,2020:0.95,2022:0.85,2024:0.9},
  kereta:{1958:0.7,1962:0.45,1965:0.2,1968:0.5,1970:0.65,1980:0.65,1990:0.7,1998:0.45,2000:0.6,2010:0.65,2015:0.75,2020:0.6,2024:0.7},
  bis:{1958:0.7,1962:0.45,1965:0.2,1968:0.55,1970:0.7,1980:0.7,1998:0.45,2000:0.65,2010:0.7,2024:0.7},
  pos:{1958:0.8,1965:0.3,1968:0.7,1970:0.9,1997:0.9,1998:0.6,2000:0.85,2024:0.9},
  bbm:{1958:0.7,1962:0.4,1965:0.15,1966:0.2,1968:0.6,1970:0.8,1974:0.6,1979:0.45,1980:0.5,1982:0.75,1986:1.1,1990:0.85,1997:0.8,1998:0.35,2000:0.5,2002:0.75,2005.7:0.5,2005.8:0.85,2008:0.55,2009:0.95,2012:0.55,2014:0.6,2015:1.0,2020:1.05,2021:0.85,2022.6:0.7,2022.7:0.85,2024:0.85},
  rs:{1958:0.75,2024:0.75},
  bulog:{1958:0.9,2024:0.9},
  pupuk:{1958:0.9,1969:0.7,2000:0.6,2010:0.5,2024:0.5},
};
const tarF=(k,h)=>sparseAt(TAR[k],yfrac(h));
// Share of the tariff gap the budget pays back as subsidy or PSO compensation.
function psoCover(h){ const k=keyH(h); return k<19690401?0.3:k<19980101?0.6:k<20050101?0.7:0.9; }
// Real activity and the long trends of some lines.
const TREND={
  gdp:{1958:0.9,1963:0.85,1965:0.75,1966:0.7,1968:0.85,1970:0.95,1980:1.0,1997:1.05,1998:0.82,1999:0.85,2000:0.95,2005:1,2019:1.05,2020:0.9,2021:0.95,2022:1,2024:1},
  air:{1958:0.6,1965:0.4,1970:0.8,1990:1.1,1997:1.1,1998:0.6,2000:0.8,2005:1,2019:1.1,2020:0.6,2022:0.9,2024:1},
  fixed:{1958:0.8,1990:1.1,2005:1,2015:0.7,2024:0.6},
  cell:{1995:0.3,2000:0.6,2005:1,2010:1.4,2015:1.3,2024:1.2},
  post:{1958:1,2000:1,2005:0.95,2010:0.75,2015:0.6,2024:0.55},
  infra:{1958:0.6,1965:0.3,1969:0.8,1975:1.2,1985:1.0,1997:1.2,1998:0.4,2000:0.6,2005:1,2015:1.4,2019:1.6,2020:1.1,2022:0.9,2024:1},
  aero:{1976:0.7,1985:1.1,1990:1.3,1997:1.3,1998:0.4,2000:0.4,2010:0.7,2024:0.8},
};
const trendF=(t,h)=>BIZ[t].trend?sparseAt(TREND[BIZ[t].trend],yfrac(h)):1;
// The real exchange rate against 2005 (1 = as in 2005): dear dollars raise imported costs.
// From 2000 the real exchange rate is measured against its 2005 level; before that against its own
// average of the previous five years, so the overvalued official rupiah of the 1960s is not a permanent cost shock.
const rrX=h=>usd(h)/cpi(h), FXC=new Map();
function fxF(h){ if(h>=H2000X) return clamp(rrX(h)/9800,0.5,3); const d=Math.floor(h/24); let v=FXC.get(d); if(v!=null) return v;
  let s=0; for(let i=1;i<=5;i++) s+=Math.log(rrX(h-i*8766)); v=clamp(rrX(h)/Math.exp(s/5),0.6,3); if(FXC.size>5000) FXC.clear(); FXC.set(d,v); return v; }
const H2000X=hOf(2000,0,1);
const fuelF=h=>clamp(tblAt(USDP.minyak,h)*usd(h)/cpi(h)/(54*9800),0.3,3);
function costF(b,h){ return (1+(b.fx||0)*(fxF(h)-1))*(b.fuel?0.7+0.3*fuelF(h):1); }
const uWage=(u,h)=>umr(u.reg,h)*(BIZ[u.t].wage||1);
const unitOf=b=>b.unit||'kg';
// How well a service sells in a regency.
function retailMult(t,reg){
  const r=REG[reg], T=r.type, port=r.boost.includes('logistik');
  switch(t){
    case 'hotel': return r.boost.includes('wisata')?1.5:T==='M'?1:T==='K'?0.8:0.55;
    case 'pelabuhan': case 'pelayaran': case 'kapal': return port?1.3:T==='M'?1.1:0.85;
    case 'dagang': return T==='M'?1.3:port?1.15:T==='K'?1:0.7;
    case 'konsultan_ti': return T==='M'?1.25:T==='K'?0.9:T==='B'?0.55:0.4;
    case 'telekom': case 'gaskota': return T==='M'?1.4:T==='K'?1:T==='B'?0.6:0.4;
    case 'seluler': return T==='M'?1.3:T==='K'?1.1:T==='B'?0.8:0.6;
    case 'bank': case 'asuransi': case 'pegadaian': return T==='M'?1.2:T==='K'?1:0.8;
    case 'penerbangan': return T==='M'?1.3:T==='K'?1:T==='R'?0.9:0.6;
    case 'perumahan': return T==='M'?1.3:T==='K'?1.1:T==='B'?0.7:0.4;
    case 'alihdaya': return T==='M'?1.3:T==='K'?1:0.6;
    case 'bbm': case 'listrik': return T==='R'?0.8:T==='M'?1.2:1;
    case 'tol': return T==='M'?1.4:T==='K'?1.1:0.8;
  }
  return T==='R'?0.85:1;
}
const unitBoost=u=>BIZ[u.t].kind==='retail'?retailMult(u.t,u.reg):specF(u);
function boostChip(t,reg){
  const b=BIZ[t];
  if(b.kind!=='retail') return isSpec(t,reg)?'<span class="chip good">Specialty +25%</span>':'';
  const m=retailMult(t,reg); if(Math.abs(m-1)<0.01) return '';
  return `<span class="chip ${m>1?'good':'warn'}">Local demand ×${m.toFixed(2).replace('.',',')}</span>`;
}
function specChips(r){
  const a=r.spec.filter(k=>BIZ[k]).map(k=>`<span class="chip good">${BIZ[k].n}</span>`);
  return a.join(' ')||'<span class="muted">no particular resource</span>';
}
const TIER_N=['','Medium business','Large business'];
function bizGate(c,t){
  const b=BIZ[t];
  if(b.from&&keyH(S.h)<b.from) return `${b.n} only becomes possible from ${fkey(b.from)}${b.fromWhy?': '+b.fromWhy:''}.`;
  if(b.pt&&c.form!=='PT') return `${b.n} must be owned by a Persero (${b.ptWhy}). ${coName(c)} is a ${FORMS[c.form].n}.`;
  if((b.tier||0)>(c.level||0)) return `${b.n} is a ${TIER_N[b.tier].toLowerCase()}: it needs a company of size ${LEVELS[b.tier].n} or bigger to win the licences and financing. ${coName(c)} is ${SZ(c).n}. ${nextLevelText(c)}`;
  return null;
}
// Merge the resource map into the regency list.
for(const t in SPEC_EXTRA) for(const id of SPEC_EXTRA[t]) if(REG[id]&&!REG[id].spec.includes(t)) REG[id].spec.push(t);


/* ---------- Monitoring and the board */
function monCostR(c,reg){ const o=officeFor(c,reg); return 120e3*cpi(S.h)*(1+o.d/150)*(1-0.35*officeSkill(c,o)/100)*(1-0.25*fnScore(c,'ops')/100); }
function leakR(c,reg){ const o=officeFor(c,reg); return Math.min(0.3,0.02+o.d/6000)*(1-0.85*officeSkill(c,o)/100)*(1-0.5*fnScore(c,'ops')/100); }
const monCost=(c,u)=>monCostR(c,u.reg), leak=(c,u)=>leakR(c,u.reg);
function onBoard(c,who,role){ return (c.board||[]).some(b=>b.who===who&&(!role||b.role===role)); }
function playerSkill(){ let seats=0,units=0; for(const c of S.C) if(onBoard(c,'P','dir')){ seats++; units+=c.units.length; } return Math.round(72*Math.pow(Math.min(1,4/Math.max(1,units)),0.35)/Math.sqrt(Math.max(1,seats))); }
const skillOf=(b,c)=>b.who==='P'?Math.round(playerSkill()*attnF(c)):b.skill;
function mgmt(c){ const d=(c.board||[]).filter(b=>b.role==='dir').map(b=>skillOf(b,c)).sort((a,b)=>b-a); if(!d.length) return 15; return Math.min(100,d[0]+0.15*d.slice(1).reduce((s,x)=>s+x,0)+10*jobQ(c,'strategy')); }
function gov(c){ const k=(c.board||[]).filter(b=>b.role==='kom').map(b=>b.who==='P'?70:b.skill); return Math.min(100,(k.length?Math.max(...k):0)+20*jobQ(c,'cs')); }
const mgmtF=c=>0.85+0.25*mgmt(c)/100;
function compliant(c){ if(c.form!=='PT'&&c.form!=='PTP') return true; return onBoardRole(c,'dir')&&(c.form==='PTP'||onBoardRole(c,'kom')); }
const onBoardRole=(c,role)=>(c.board||[]).some(b=>b.role===role);
function titleOf(c,b){
  const same=c.board.filter(x=>x.role===b.role), i=same.indexOf(b);
  if(b.role==='dir'){ const ceo=same.find(x=>x.fn==='ceo')||same[0]; if(b===ceo) return chiefTitle(c); if((c.level||0)>=1&&FN[b.fn]&&b.fn!=='ceo') return fnTitle(c,b.fn); return memberTitle(c); }
  if(c.form==='CV'||c.form==='UD') return same.length>1&&i===0?'Ketua Dewan Pengawas':'Dewan Pengawas'; // PN (UU 19 Prp/1960) and Perum have a Dewan Pengawas, not komisaris
  return same.length>1&&i===0?'Komisaris Utama':'Komisaris';
}
const refBand=v=>v>=80?['Clean record','good']:v>=60?['Mixed references','acc']:['Doubtful references','bad'];
const MALE=['Budi','Agus','Hendra','Andi','Wahyu','Yusuf','Joko','Teguh','Bambang','Irfan','Rudi','Dimas','Hasan','Made','Fajar','Yohanes'], FEM=['Siti','Dewi','Rina','Fitri','Ratna','Lestari','Maya','Sri','Nurul','Indah','Ayu','Putri','Sinta','Ketut'], FIRST=[...MALE,...FEM];
const LAST=['Santoso','Wijaya','Hidayat','Siregar','Nasution','Saputra','Kusuma','Lubis','Pratama','Rahman','Simanjuntak','Wibowo','Gunawan','Halim','Tanjung','Sembiring','Pattiradjawane','Manurung','Harahap','Setiawan'];
// Names of the day: old spelling and older names before the 1970s, today's names after Reformasi.
const MALE_OLD=['Soebroto','Soedjono','Hartono','Soemarno','Soetrisno','Abdul Kadir','Mohammad','Sjamsul','Darmawan','Ismail','Ruslan','Hasan','Made','Yohanes','Bambang','Djoko','Achmad','Oemar'], FEM_OLD=['Siti','Soekarti','Sri','Ratna','Kartini','Soemarni','Dewi','Ketut','Aminah','Roekmini'];
const MALE_MID=['Budi','Agus','Hendra','Bambang','Joko','Teguh','Hasan','Made','Yohanes','Rudi','Sutrisno','Hartono','Ahmad','Darmawan','Ismail','Harun'], FEM_MID=['Siti','Dewi','Sri','Ratna','Lestari','Endang','Ketut','Yuni','Rini','Nurul','Kartika'];
const LAST_OLD=['Santoso','Wijaya','Hidayat','Siregar','Nasution','Lubis','Simanjuntak','Wibowo','Halim','Tanjung','Sembiring','Pattiradjawane','Manurung','Harahap','Atmadja','Wirjono','Hadisoebroto','Notosoedirdjo','Poerbo','Tjokrosoedarmo'];
function eraNames(){ const e=eraK(); return e===0?{male:MALE_OLD,first:[...MALE_OLD,...FEM_OLD],last:LAST_OLD}:e===1?{male:MALE_MID,first:[...MALE_MID,...FEM_MID],last:LAST_OLD.slice(0,16).concat(['Gunawan','Kusuma','Setiawan','Rahman'])}:{male:MALE,first:FIRST,last:LAST}; }
const REL=[ // nominees by era: Guided Democracy, New Order, Reformasi
  [['','An army officer seconded under martial law','M'],['Drs.','A career official from the technical department','F'],['','A party nominee (PNI, NU or PKI)','F'],['Ir.','An engineer from the old Dutch staff','M'],['','A ministry insider','F'],['','A palace favourite','F']],
  [['Purn.','A retired army officer (kekaryaan)','M'],['Drs.','A career official from the technical department','F'],['','A Golkar nominee','F'],['Ir.','An engineer from the ministry','F'],['','A ministry insider','F'],['','Close to Cendana','F']],
  [['Purn.','A retired army or police officer','M'],['Dr.','A career official from the ministry','F'],['','A party nominee','F'],['','A former campaign team member','F'],['','A ministry insider','F'],['','A friend of the minister','F']]];
function defaultBoard(c){
  const b=[{id:nid('B'),who:'P',role:'dir',src:'self',skill:0,integ:100,sal:0,since:S.h}];
  if(c.form==='PT') b.push({id:nid('B'),who:'X',role:'kom',src:'fam',name:momName(c.id),bg:'A senior official of the finance ministry, sitting ex officio',skill:40,integ:90,sal:0,mkt:0,since:S.h});
  return b;
}

