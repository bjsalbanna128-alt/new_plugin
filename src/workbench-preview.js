const paths = {
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  spark:'<path d="M12 2c1.2 6 3 8 9 10-6 1.5-8 3.2-9 9-1.4-5.8-3-7.5-9-9 6-2 8-4 9-10zM19 3v4m2-2h-4"/>',
  book:'<path d="M5 4h14v16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2m0 12h13M8 8h7m-7 4h5"/>',
  ticket:'<path d="M3 7h18v4a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zm12 0v2m0 2v2m0 2v3"/>',
  card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-14 5h4"/>',
  pin:'<path d="M20 10c0 5.5-8 11-8 11s-8-5.5-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  orders:'<path d="M7 3h10l3 3v15l-4-2-4 2-4-2-4 2V6zM8 9h8m-8 4h8"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',
  group:'<circle cx="9" cy="7" r="3"/><path d="M3 19c0-4 3-6 6-6s6 2 6 6m1-15a3 3 0 0 1 0 6m2 3c2 .5 3 2.5 3 5"/>',
  bell:'<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5Zm5 3a2 2 0 0 0 4 0"/>',
  search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  chev:'<path d="m9 6 6 6-6 6"/>',
  arrow:'<path d="M4 12h15m-5-5 5 5-5 5"/>',
  send:'<path d="m3 11 18-7-7 17-3-7zM11 14 21 4"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  check:'<path d="m5 12 4 4 10-10"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5h4"/>',
  coin:'<circle cx="12" cy="12" r="9"/><path d="m8 7 4 5 4-5m-8 5h8m-8 3h8m-4-3v5"/>',
  shield:'<path d="m12 3 7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11 1.5 1.5M19 5l-1.5 1.5m-11 11L5 19"/>',
  car:'<path d="m4 11 2-5h12l2 5m-17 6v-6h18v6Zm2 0v2m14-2v2m-12-5h1m8 0h1"/>',
  chat:'<path d="M20 10a7 7 0 0 1-7 7H8l-4 3v-9a7 7 0 0 1 7-7h2a7 7 0 0 1 7 6Z"/><path d="M8 10h8m-8 3h5"/>',
  share:'<path d="M12 15V3m-4 4 4-4 4 4m3 5v8H5v-8"/>',
  refresh:'<path d="M19 10a7 7 0 1 0 .2 4M19 5v5h-5"/>',
  headset:'<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="12" width="4" height="7" rx="2"/><rect x="17" y="12" width="4" height="7" rx="2"/><path d="M19 19a3 3 0 0 1-3 3h-3"/>',
  phone:'<path d="M6 4h4l2 5-2.5 1.5a11 11 0 0 0 4 4L15 12l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2Z"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 .8c0 1.7-2.5 2-2.5 3.7m0 3.2h.01"/>',
  alert:'<path d="M12 4 3 19h18Z"/><path d="M12 10v4m0 3h.01"/>',
  file:'<path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M9 13h6m-6 4h4"/>',
  star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9Z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>'
};

const templates = [
  {title:"苍山洱海三日慢游",city:"大理",photo:"daliErhai",theme:"自然风光",summary:"沿着洱海西岸骑行，在喜洲看日落。",days:["大理古城、苍山脚下","龙龛码头、洱海生态廊道","喜洲早市、严家大院"]},
  {title:"龙井茶山两日记",city:"杭州",photo:"hangzhouTea",theme:"自然风光",summary:"清晨走茶山，午后沿九溪慢慢散步。",days:["龙井村、狮峰茶山","九溪十八涧、九溪烟树"]},
  {title:"老成都三日散步",city:"成都",photo:"chengduTeahouse",theme:"城市漫步",summary:"从人民公园的茶馆逛到杜甫草堂。",days:["人民公园、鹤鸣茶社","宽窄巷子、奎星楼街","杜甫草堂、浣花溪公园"]},
  {title:"小城院落漫步",city:"大理",photo:"hotelBoutique",theme:"城市漫步",summary:"走进白族村落和老院子，感受大理的日常。",days:["银桥村、磻溪村","喜洲古镇、严家大院"]},
  {title:"巴蜀寻味两日",city:"成都",photo:"sichuanCuisine",theme:"美食人文",summary:"从望平街逛到建设路，留时间给市井小吃。",days:["望平街、香香巷","文殊院、建设路"]},
  {title:"和熊猫过周末",city:"成都",photo:"chengduPanda",theme:"亲子出游",summary:"上午看熊猫，第二天去东郊记忆慢慢逛。",days:["成都大熊猫繁育研究基地","东郊记忆、成都自然博物馆"]}
];

const serviceCategories = [["all","全部","grid"],["rail","车票","ticket"],["attraction","景点门票","pin"],["hotel","酒店","book"],["car","用车","car"]];

const serviceCatalog = [
  {id:"rail-dali",category:"rail",title:"昆明站 → 大理站",city:"云南",detail:"二等座 · 约 2 小时",price:145,unit:"人"},
  {id:"rail-hangzhou",category:"rail",title:"上海虹桥 → 杭州东",city:"江浙沪",detail:"二等座 · 约 55 分钟",price:87,unit:"人"},
  {id:"climb",category:"attraction",title:"苍山洗马潭索道",city:"大理",detail:"往返索道 · 按日预约",price:280,unit:"人"},
  {id:"panda",category:"attraction",title:"成都大熊猫繁育研究基地",city:"成都",detail:"成人门票 · 按日预约",price:55,unit:"人"},
  {id:"dali-hotel",category:"hotel",title:"大理古城庭院客房",city:"大理",detail:"双人房 · 入住一晚",price:388,unit:"间"},
  {id:"tea-hotel",category:"hotel",title:"龙井茶山民宿",city:"杭州",detail:"大床房 · 入住一晚",price:468,unit:"间"},
  {id:"dali-car",category:"car",title:"大理站接站",city:"大理",detail:"5 座舒适车型 · 单程",price:120,unit:"辆"},
  {id:"lake-car",category:"car",title:"洱海西岸半日包车",city:"大理",detail:"5 座舒适车型 · 含司机",price:420,unit:"辆"}
];

function routeMap() {
  return `<div class="map" role="img" aria-label="示意地图，路线由龙龛码头向北沿洱海西岸前往喜洲古镇">
    <svg viewBox="0 0 430 160" preserveAspectRatio="none" aria-hidden="true">
      <rect width="430" height="160" fill="#e9eddf"/>
      <path d="M25 0h35l50 38 41 8 12 30-36 38-19 46H6V80Z" fill="#d9e2ca"/>
      <path d="M340 0c-46 13-54 30-57 49s-19 23-35 48-25 31-26 63h208V0Z" fill="#cfdfd8"/>
      <path d="M361 0c-49 14-65 39-67 51s-21 39-35 57-19 35-20 52M382 0c-48 14-68 36-75 55s-19 24-34 46-23 38-24 59" fill="none" stroke="#edf3e9" stroke-width="1.2"/>
      <path d="M0 73 54 55l66 28 65 1 35-40 63-11M9 140l55-19 68 2 56 19h36m-83-142 12 25 36 17 24 12" fill="none" stroke="#fff9ec" stroke-width="5"/>
      <path d="m183 127 13-20 6-22 16-20 29-13 14-23" fill="none" stroke="#ad7e37" stroke-width="3.3" stroke-linecap="round"/>
      <g fill="#fffaf0" stroke="#8e6524" stroke-width="2"><circle cx="183" cy="127" r="4"/><circle cx="202" cy="85" r="6"/><circle cx="261" cy="29" r="4"/></g>
      <g fill="#4e5746" font-size="10"><text x="143" y="124">龙龛码头</text><text x="158" y="78">才村</text><text x="215" y="25">喜洲古镇</text><text x="328" y="89" fill="#477466" letter-spacing="3">洱 海</text></g>
    </svg>
    <span class="map-live">${icon("sun")} 18°C · 多云</span>
  </div>`;
}
