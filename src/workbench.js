const h = react.createElement;
const groups = [
  ["旅行", [["overview","旅行总览","grid"],["templates","为你推荐","compass"],["roadbook","行程路书","book"]]],
  ["预定", [["booking","预订管理","ticket"],["services","旅行服务预定","car"]]],
  ["旅途服务", [["live","实时行程","pin"],["orders","订单与服务","orders"],["support","客服中心","headset"]]],
  ["我的", [["profile","个人中心","user"]]],
];
const labels = Object.fromEntries(groups.flatMap(([,items])=>items.map(([id,label])=>[id,label])));
Object.assign(labels,{planning:"规划行程",history:"历史行程"});
const introductions = {
  overview:"从旅行想法到在途提醒，在这里查看你的行程与服务。",
  templates:"按目的地和玩法找灵感，查看每天去哪儿，再套用到自己的行程。",
  roadbook:"选择一趟已创建的行程，查看日程、司导车辆与费用。",
  planning:"和小游聊聊出行想法，核对价格与余位后再确认方案。",
  history:"查看和管理已保存的行程。",
  booking:"核对出行项目、服务组合和出行人信息。",
  services:"按类型浏览车票、景点门票、酒店和用车服务。",
  live:"查看地图、天气、行程节点和接驳提醒的展示效果。",
  orders:"查看订单详情、支付、售后与存证的展示效果。",
  support:"在线咨询、工单、售后服务和常见问题。",
  profile:"管理出行偏好，查看个人旅行本。",
};
const hostRoutes = new Set(groups.flatMap(([,items])=>items.map(([id])=>id)));
const hostRouteFor = route => hostRoutes.has(route) ? route : "overview";
const sidebarListeners = new Set();
let sidebarState = {active:"overview",intent:null};
function updateSidebar(active,intent) {
  if (active===sidebarState.active && intent===sidebarState.intent) return;
  sidebarState = {active,intent};
  sidebarListeners.forEach(notify=>notify());
}
const subscribeSidebar = notify => {
  sidebarListeners.add(notify);
  return ()=>sidebarListeners.delete(notify);
};
const getSidebar = ()=>sidebarState;
const requestRoute = route => updateSidebar(route,{route});
const resetSidebar = ()=>updateSidebar("overview",null);
const previewPages = new Set(["templates","booking","services","live","orders","support"]);
const themes = ["全部",...new Set(templates.map(item=>item.theme))];
const cities = [...new Set(templates.map(item=>item.city))];
const markup = html=>({__html:html});
const escape = value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const money = value=>"¥"+value.toLocaleString("zh-CN");
const icon = name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||""}</svg>`;
const iconSpan = (name,className)=>h("span",{className,dangerouslySetInnerHTML:markup(icon(name))});
const picture = (name,alt="")=>`<img src="${native.photos[name]||native.photos.daliErhai}" alt="${escape(alt)}">`;
const badge = (text,tone="neutral")=>`<span class="badge ${tone}">${escape(text)}</span>`;
const button = (label,action,symbol,style="")=>`<button type="button" class="btn ${style}" data-action="${action}">${symbol?icon(symbol):""}${label}</button>`;
const link = (label,route)=>`<button type="button" class="link" data-route="${route}">${label} ${icon("arrow")}</button>`;
const row = (title,detail,symbol,tail="")=>`<div class="row"><span class="feature-icon">${icon(symbol)}</span><div class="row-main"><strong>${escape(title)}</strong><small>${escape(detail)}</small></div>${tail?`<div class="row-tail">${tail}</div>`:""}</div>`;
const card = (title,body,tail="")=>`<section class="card"><div class="card-head"><h2>${title}</h2>${tail}</div>${body}</section>`;
const previewNote = text=>`<p class="callout wb-preview-note">${text}</p>`;
const photoFor = city=>city?.includes("杭州")?"hangzhouTea":city?.includes("成都")?"chengduTeahouse":"daliErhai";
const tripStatus = status=>({draft:"待确认",confirmed:"已确认",completed:"已完成",archived:"已归档",saved:"已保存"})[status]||"已创建";
const tripId = trip=>String(trip?.id??trip?.trip_id??"");
const tripName = trip=>trip.title||trip.itinerary?.title||"未命名行程";
const tripCity = trip=>trip.destination||trip.city||trip.itinerary?.destination||"";
const tripDays = trip=>trip.duration_days||trip.itinerary?.duration_days||trip.days?.length;
const tripDate = trip=>trip.travel_time||trip.travel_request?.travel_time||trip.created_at?.slice(0,10)||"";

function tripList(trips,store) {
  if (!trips.length) return `<p class="muted inset">${store.historyLoading?"正在读取行程…":store.historyError?"行程暂时无法读取，请重试。":"暂无已创建的行程。可先和小游聊聊旅行想法。"}${store.historyError?' <button type="button" class="link" data-action="retry-history">重试</button>':""}</p>`;
  return `<div class="trip-list">${trips.map(trip=>`<button type="button" class="trip-item" data-trip="${escape(tripId(trip))}">
    ${picture(photoFor(tripCity(trip)))}<span class="row-main"><strong>${escape(tripName(trip))}</strong><small>${escape([tripCity(trip),tripDays(trip)&&tripDays(trip)+" 天",tripDate(trip)].filter(Boolean).join(" · "))}</small></span>
    ${badge(tripStatus(trip.status||trip.backendStatus))}${icon("chev")}</button>`).join("")}</div>`;
}
function home(store,trips,batch) {
  const latest = trips[0];
  const draft = store.pendingApproval || trips.find(trip=>trip.status==="draft");
  const metrics = [
    ["已创建行程",store.isDemoUser?trips.length+" 趟":store.historyLoading&&!trips.length?"读取中":store.historyError?"待刷新":String(store.historyTotal||trips.length)+" 趟","选择一趟行程查看路书","trips","book"],
    ["待确认方案",draft?"待确认":"查看方案",draft?"继续确认或调整方案":"从旅行想法开始","draft","spark"],
    ["订单与服务","查看","订单与支付展示","orders","card"],
    ["个人中心","查看","出行偏好与账户","profile","user"],
  ];
  const recommended = batch ? templates.slice(4) : templates.slice(0,4);
  return `<section class="hero"><div class="hero-main">
    <span class="eyebrow">${icon("spark")} 小游旅行助手</span>
    <h2>聊聊你的旅行打算</h2><p class="lead">告诉我想去哪里，我帮你排路线、核对价格和余位。</p>
    <form data-form="trip-idea" class="composer"><label class="sr-only" for="zy-workbench-query">旅行想法</label><textarea id="zy-workbench-query" name="query" rows="2" placeholder="例如：想去大理玩三天，两个人，预算五千" required></textarea><button class="btn primary" type="submit">发给小游 ${icon("send")}</button></form>
    <div class="chips">${["大理三天慢游","带爸妈去杭州喝茶","成都周末逛吃"].map(text=>`<button type="button" class="chip" data-suggestion="${text}">${text}</button>`).join("")}</div>
  </div><div class="cover">${picture(photoFor(tripCity(latest||{})))}<small>${latest?"我的行程":"旅行灵感"}</small><h3>${latest?escape(tripName(latest)):"苍山洱海三日慢游"}</h3>
    <p>${latest?escape(tripCity(latest)||"已保存行程"):"大理 · 洱海西岸"}</p>
    ${latest?`<button class="cover-link" type="button" data-trip="${escape(tripId(latest))}">查看行程路书 ${icon("arrow")}</button>`:link("发现更多灵感","templates")}
  </div></section>
  <div class="stats">${metrics.map(([title,value,detail,route,symbol])=>`<button type="button" class="stat" data-route="${route}"><span class="stat-top">${title}<span class="tile-icon">${icon(symbol)}</span></span><strong>${value}</strong><small>${detail}</small></button>`).join("")}</div>
  <div data-created-trips>${card("已创建行程",tripList(trips,store),link("管理历史行程","history"))}</div>
  <div class="grid section-space">
    ${card("旅行待办",row("核对行程与预订","服务组合和退改规则","ticket",link("查看预订","booking"))+row("出行偏好","在个人中心维护","user",link("去查看","profile"))+row("订单与售后","查看订单与客服示例","headset",link("客服中心","support")))}
    ${card("实时行程",routeMap()+`<div class="mini-live">${badge("展示预览")}<span class="muted">示例路线 · 洱海西岸</span></div>`,link("查看行程动态","live"))}
  </div>
  <div class="grid">
    ${card("为你推荐",`<div class="recommendations">${recommended.map(item=>`<button class="photo-tile" type="button" data-template="${templates.indexOf(item)}">${picture(item.photo)}<strong>${item.title}</strong><small>${item.city} · ${item.days.length} 天</small></button>`).join("")}</div>`,`<div class="actions"><button type="button" class="link" data-action="batch">换一批</button>${link("全部模板","templates")}</div>`)}
    ${card("快捷入口",`<div class="quick">${link("打开行程路书","roadbook")}${link("预定旅行服务","services")}${link("客服中心","support")}${link("个人中心","profile")}</div>`)}
  </div>`;
}
function gallery(theme,city) {
  const list=templates.filter(item=>(theme==="全部"||item.theme===theme)&&(!city||item.city===city));
  return `<section><div class="section-head"><h2>推荐行程</h2><span class="muted">${list.length} 套示例模板</span></div>
    <div class="template-toolbar"><div class="tabs" role="group" aria-label="按玩法筛选">${themes.map(value=>`<button type="button" data-theme="${value}" aria-pressed="${theme===value}">${value}</button>`).join("")}</div>
    <label><span class="sr-only">筛选目的地</span><select data-city><option value="">全部目的地</option>${cities.map(value=>`<option ${city===value?"selected":""}>${value}</option>`).join("")}</select></label></div>
    ${list.length?"":'<p class="inset muted">这个筛选组合下暂无模板。</p>'}
    <div class="template-gallery">${list.map(item=>`<button type="button" class="template-card" data-template="${templates.indexOf(item)}" aria-label="查看${item.title}"><span class="template-photo">${picture(item.photo)}</span>
    <span class="template-info"><span class="template-meta">${icon("pin")} ${item.city} · ${item.days.length} 天 · ${item.theme}</span><strong class="template-title">${item.title}</strong><span class="muted">${item.summary}</span><span class="template-open">查看行程 ${icon("arrow")}</span></span></button>`).join("")}</div></section>`;
}
function templateDetail(index) {
  const item=templates[index];
  return {title:item.title,body:`<div class="stack"><div class="cover" style="min-height:185px;border-radius:12px">${picture(item.photo)}<small>${item.city} · ${item.days.length} 天 · ${item.theme}</small><p>${item.summary}</p></div>
    <div>${item.days.map((places,index)=>row("第 "+(index+1)+" 天",places,"pin")).join("")}</div>
    <div>${button("套用模板","apply-"+index,"spark","primary")}</div></div>`};
}
function services(category) {
  const items=serviceCatalog.filter(item=>category==="all"||item.category===category);
  return previewNote("以下为服务展示样例。下单入口暂未开放。")+
    `<div class="section-head"><h2>可预定服务</h2><span class="muted">${items.length} 项示例</span></div>
    <div class="template-toolbar"><div class="tabs" role="group" aria-label="服务类别">${serviceCategories.map(([id,label])=>`<button type="button" data-category="${id}" aria-pressed="${category===id}">${label}</button>`).join("")}</div></div>
    <div class="grid">${items.map(item=>{const [,label,symbol]=serviceCategories.find(([id])=>id===item.category);return `<article class="card service-card"><div class="card-head"><span class="feature-icon">${icon(symbol)}</span>${badge(label)}</div><div><h3>${item.title}</h3><p class="muted">${item.city} · ${item.detail}</p></div><div class="service-bottom"><span><strong class="service-price">${money(item.price)}</strong> <small class="muted">/ ${item.unit}</small></span>${button("查看详情","service-"+item.id,"arrow","soft")}</div></article>`;}).join("")}</div>`;
}
function booking() {
  return previewNote("预订管理展示。服务组合、积分抵扣和订单确认暂未开放。")+`<div class="grid"><div class="stack">
    ${card("项目确认",row("苍山洱海三日慢游","行程预订样例 · 2 位出行","book",badge("示例")))}
    ${card("服务组合",row("返程送站","大理站 · 车辆示例","car","¥120")+row("喜洲半日司导","用车与司导示例","group","¥360")+row("严家大院门票","门票示例","ticket","¥100"))}
    ${card("出行人信息",row("出行人","确认预订时填写","user"))}</div><div class="stack">
    ${card("积分权益",row("积分抵扣","展示预订抵扣方式","coin"))}
    ${card("订单确认",row("退改规则","确认前核对适用范围","shield",button("查看样例","refund","shield"))+'<button class="btn primary" type="button" disabled>确认订单</button>')}</div></div>`;
}
function live() {
  return previewNote("实时行程展示。地图、天气与履约状态均为示例。")+`<div class="grid"><div class="stack">
    ${card("地图与天气",routeMap(),badge("示例路线"))}
    ${card("接驳状态",row("大理站去程接驳","古城南门","car",badge("已完成","good"))+row("返程送站","15:00 · 大理站","clock",badge("待确认")))}
    </div><div class="stack">${card("行程节点",row("09:00 龙龛码头","景点已到访","check",badge("已完成","good"))+row("13:30 洱海生态廊道","才村入口","pin",badge("进行中","good"))+row("16:30 喜洲古镇","预计四方街集合","clock",badge("待到达")))}
    ${card("沟通提醒",row("返程请提前到站","示例提醒 · 建议提前 40 分钟","bell"))}</div></div>`;
}
function orders() {
  return previewNote("订单与支付展示。示例金额仅用于预览收银台和支付结果。")+`<div class="grid"><div class="stack">
    ${card("我的订单",row("行程增订 · 示例订单","返程送站 · ¥120","orders",badge("待支付")),link("预定旅行服务","services"))}
    ${card("可信存证",row("订单确认与支付记录","示例记录随订单详情展示","shield"))}
    </div><div class="stack">${card("订单明细",row("返程送站","示例项目 · 1 辆","ticket","¥120"))}
    ${card("收银台",`<div class="stack"><div class="inset">应付金额 <span class="prices">¥120</span></div><div class="actions">${button("查看协议样例","agreement","shield")}<button class="btn primary" type="button" disabled>确认支付</button></div><p class="muted">示例支付结果 · 已支付</p></div>`)}</div></div>`;
}
function support(tab) {
  const items=[["chat","在线咨询","chat"],["tickets","我的工单","ticket"],["aftersale","售后与退改","shield"],["faq","常见问题","book"]];
  const tabLink = (id,text)=>`<button type="button" class="link" data-support="${id}">${text} ${icon("arrow")}</button>`;
  const contents={
    chat:()=>`<div class="support-layout">
      <section class="card chat-card" aria-label="在线咨询对话窗口"><div class="chat-head"><div class="chat-agent"><span class="avatar">游</span><div><strong>小游智能客服</strong><small>示例对话 · 订单与在途协助</small></div></div><button class="btn soft" type="button" disabled>转人工顾问</button></div>
      <div class="chat-stream"><div class="msg"><span class="avatar">游</span><div class="msg-body"><div class="msg-meta">小游智能客服</div><div class="msg-bubble">你好，需要查看接驳安排、订单进度还是退改规则？</div></div></div></div>
      <div class="chat-foot"><div class="chips"><button class="chip" type="button" disabled>接驳时间</button><button class="chip" type="button" disabled>改期退款</button><button class="chip" type="button" disabled>电子发票</button></div><div class="composer"><textarea aria-label="咨询内容" placeholder="咨询入口暂未开放" disabled></textarea><button class="btn primary" type="button" disabled>发送</button></div></div></section>
      <div class="stack">${card("当前关联订单",row("行程增订 · 示例订单","返程送站 · ¥120","orders",badge("待支付")),link("订单与服务","orders"))}
      ${card("快捷服务通道",row("工单进度","查看处理节点样式","ticket",tabLink("tickets","工单中心"))+row("自助退改与开票","退款、改期、发票与反馈","shield",tabLink("aftersale","自助售后"))+row("常见旅行问题","行程、接驳与订单","book",tabLink("faq","帮助中心")))}</div></div>`,
    tickets:()=>`<div class="grid">${card("我的工单",row("行程接驳咨询 · 示例工单","用车与接驳","ticket",badge("待处理"))+row("行程费用咨询 · 示例工单","订单与支付","coin",badge("已办结","good")))}
      ${card("工单详情",`<div class="stack">${row("行程接驳咨询","示例工单 · 旅途服务","chat")}<div class="timeline"><div class="timeline-step done"><span class="timeline-dot"></span><strong>已提交工单</strong><small>已登记接驳咨询</small></div><div class="timeline-step"><span class="timeline-dot"></span><strong>等待客服核实</strong><small>处理进度展示</small></div></div><div><button class="btn" type="button" disabled>补充说明</button></div></div>`)}</div>`,
    aftersale:()=>`<div class="aftersale-grid">${[["退票退款","未使用服务退改","ticket"],["改期换人","调整日期或出行人","clock"],["申请发票","查询订单与抬头","orders"],["服务反馈","反馈履约或费用问题","chat"]].map(([name,detail,symbol])=>`<div class="aftersale-card"><span class="feature-icon">${icon(symbol)}</span><strong>${name}</strong><small>${detail}</small></div>`).join("")}</div><div class="grid">${card("售后申请",row("关联订单","行程增订 · 示例订单","orders")+'<div class="inset muted">提交入口暂未开放。</div>')}${card("处理时效与规则",row("门票、酒店与车辆的退改","以相应服务的订单规则为准","shield",button("查看样例","refund","shield")))}</div>`,
    faq:()=>card("常见问题",'<div class="stack"><details class="inset"><summary>怎么查看已创建的行程？</summary><p>在旅行总览中选择一趟行程，可打开对应路书。</p></details><details class="inset"><summary>哪里查看支付信息？</summary><p>支付与订单信息集中在「订单与服务」。</p></details><details class="inset"><summary>门票和用车如何退改？</summary><p>办理前需核对相应项目的使用日期和订单退改规则。</p></details></div>'),
  };
  return `<section class="support-banner"><div class="support-banner-main"><span class="eyebrow">客服中心 · 展示预览</span><h2>智游旅途客服中心</h2><p class="muted">查看在线咨询、工单、退改和常见问题的界面。</p></div><div class="actions"><button class="btn" type="button" disabled>转人工客服</button><button class="btn primary" type="button" disabled>新建工单</button><button class="btn" type="button" disabled>紧急求助</button></div></section>
    <div class="template-toolbar support-tabs"><div class="tabs" role="group" aria-label="客服中心功能模块">${items.map(([id,label,symbol])=>`<button type="button" data-support="${id}" aria-pressed="${tab===id}">${icon(symbol)} ${label}</button>`).join("")}</div></div>${contents[tab]()}`;
}
function emptyRoadbook(message, busy=false) {
  return `<section class="card empty-roadbook"><span class="feature-icon">${icon("book")}</span><h2>${message}</h2>
    <p class="muted">${busy?"正在向旅行服务读取该行程。":"从已创建行程中选择一趟，即可查看对应的路书。"}</p>
    ${busy?"":button("查看已创建行程","choose-trip","arrow","primary")}</section>`;
}

function HostBrandMark(props) {
  const mark = react.useRef(null);
  react.useLayoutEffect(()=>{
    const button = mark.current?.closest("button");
    // The collapsed rail reuses this mark as the sidebar expand control.
    if (!button || button.hasAttribute("data-sidebar-toggle") || button.inert) return;
    button.inert = true;
    return ()=>{button.inert = false;};
  },[]);
  return h("span",{ref:mark,style:{display:"contents"}},h(native.BrandMark,props));
}

function HostNavigation({wide,openRoute}) {
  const {active} = react.useSyncExternalStore(subscribeSidebar,getSidebar);
  return h("nav",{className:"zy-host-travel-nav","data-wide":wide,"aria-label":"游客端功能"},
    h("style",null,hostSidebarCss),
    groups.map(([group,items])=>h("div",{className:"zy-nav-group",key:group},
      wide && h("div",{className:"zy-group-label"},group),
      items.map(([id,label,symbol])=>h("button",{type:"button",key:id,className:"zy-nav-link",
        title:label,"aria-label":label,"aria-current":active===id?"page":undefined,onClick:()=>openRoute(id)},
        iconSpan(symbol,"zy-nav-icon"),wide && h("span",null,label))))));
}

function HostAccount({wide,openRoute}) {
  const {user,isDemoUser} = react.useSyncExternalStore(native.subscribe,native.snapshot);
  const label = user?.username || "登录游客账户";
  return h("button",{type:"button",className:"zy-host-travel-account","data-wide":wide,title:label,
    "aria-label":"打开游客账户",onClick:()=>openRoute("profile")},
    h("span",{className:"zy-account-avatar"},[...label][0]),
    wide && h("span",{className:"zy-account-label"},h("strong",null,label),user && h("small",null,isDemoUser?"离线体验":"游客账户")));
}

function Workbench({initial,go}) {
  const store = react.useSyncExternalStore(native.subscribe,native.snapshot);
  react.useEffect(()=>{void native.hydrate();},[store.token]);
  if (!store.token || !store.user) return h(native.Panel,{route:"planning",go});
  return h(Workspace,{key:store.token+":"+store.user.user_id,initial,store});
}

function Workspace({initial,store}) {
  const {intent} = react.useSyncExternalStore(subscribeSidebar,getSidebar);
  const [route,setRoute] = react.useState(()=>intent?.route || initial);
  const [selected,setSelected] = react.useState(null);
  const [tripState,setTripState] = react.useState("idle");
  const [batch,setBatch] = react.useState(false);
  const [theme,setTheme] = react.useState("全部");
  const [city,setCity] = react.useState("");
  const [category,setCategory] = react.useState("all");
  const [supportTab,setSupportTab] = react.useState("chat");
  const [dialogData,setDialog] = react.useState(null);
  const [search,setSearch] = react.useState("");
  const [searchOpen,setSearchOpen] = react.useState(false);
  const frame = react.useRef(null);
  const title = react.useRef(null);
  const modal = react.useRef(null);
  const lastDialogTrigger = react.useRef(null);
  const request = react.useRef(0);
  const focusAfterRoute = react.useRef(false);
  const trips = (store.isDemoUser?store.sampleTrips:store.historyTrips).filter(trip=>tripId(trip));
  const userLabel = store.user.username || "游客";
  const loading = tripState==="reading";
  const opened = store.roadbookSubView==="detail" && selected && tripId(store.openedTrip)===selected;
  const query = search.trim().toLowerCase();
  const moduleResults = query ? Object.entries(labels).filter(([id,label])=>
    id!=="planning" && (label+" "+introductions[id]+" "+(id==="templates"?"行程模板":id==="orders"?"收银台":"")).toLowerCase().includes(query)) : [];
  const tripResults = query ? trips.filter(item=>[tripName(item),tripCity(item)].some(value=>value.toLowerCase().includes(query))).slice(0,5) : [];

  react.useEffect(()=>()=>{
    request.current++;
  },[]);
  react.useEffect(()=>{
    if (dialogData && !modal.current.open) modal.current.showModal();
    if (!dialogData && modal.current.open) modal.current.close();
  },[dialogData]);
  react.useEffect(()=>{
    if (focusAfterRoute.current) {
      title.current?.focus({preventScroll:true});
      focusAfterRoute.current = false;
    }
  },[route]);

  react.useEffect(()=>{
    if (intent) {
      navigate(intent.route);
      if (getSidebar().intent===intent) updateSidebar(hostRouteFor(intent.route),null);
    } else updateSidebar(hostRouteFor(route),null);
  },[intent,route]);

  function navigate(next) {
    setSearchOpen(false);
    setDialog(null);
    request.current++;
    focusAfterRoute.current = route!==next;
    setRoute(next);
    if (next==="roadbook") {setSelected(null);setTripState("idle");}
    if (next==="history") native.history();
    if (next==="overview" && (store.historyStatus!=="all"||store.historyKeyword)) void native.refreshHistory();
    frame.current?.scrollTo({top:0});
  }
  function chooseTrip() {
    if (route==="overview") frame.current?.querySelector("[data-created-trips]")?.scrollIntoView({block:"nearest"});
    else {
      navigate("overview");
      requestAnimationFrame(()=>frame.current?.querySelector("[data-created-trips]")?.scrollIntoView({block:"nearest"}));
    }
  }
  async function openKnownTrip(id) {
    navigate("roadbook");
    setSelected(id);
    setTripState("reading");
    const current = ++request.current;
    if (store.isDemoUser) {
      native.openSample(id);
      setTripState("ready");
      return;
    }
    try {
      const detail = await native.readTrip(store.token,id);
      if (current!==request.current || native.snapshot().token!==store.token) return;
      native.presentTrip(detail);
      setTripState("ready");
    } catch {
      if (current===request.current) setTripState("error");
    }
  }
  function moveFromNative(target) {
    if (target===native.roadbookId) {
      const current = native.snapshot().openedTrip;
      if (current) {
        navigate("roadbook");
        setSelected(tripId(current));
        setTripState("ready");
      } else navigate("roadbook");
    } else if (target===native.profileId) navigate("profile");
    else navigate("planning");
  }
  function startPlanning(text,initialRequest) {
    const snapshot = native.snapshot();
    navigate("planning");
    if (snapshot.liveStreaming || snapshot.clarifyBusy) return;
    void native.clarify(text,{reset:true,initialRequest});
  }
  function showDialog(data,trigger) {
    lastDialogTrigger.current = trigger;
    setDialog(data);
  }
  function onInteraction(event) {
    const target=event.target.closest("button");
    if (!target || target.disabled) return;
    const {route:next,trip,template,theme,category,support,suggestion,action} = target.dataset;
    if (next==="trips") chooseTrip();
    else if (next==="draft") {
      const pending=store.pendingApproval;
      const draft=trips.find(item=>item.status==="draft");
      if (pending && store.openedTrip) moveFromNative(native.roadbookId);
      else if (draft) void openKnownTrip(tripId(draft));
      else navigate("planning");
    } else if (next) navigate(next);
    if (trip) void openKnownTrip(trip);
    if (template!==undefined) showDialog(templateDetail(Number(template)),target);
    if (theme) setTheme(theme);
    if (category) setCategory(category);
    if (support) setSupportTab(support);
    if (suggestion) {
      const field=frame.current?.querySelector("[name=query]");
      if (field) {field.value=suggestion;field.focus();}
    }
    if (action==="batch") setBatch(value=>!value);
    if (action==="retry-history") void native.refreshHistory();
    if (action==="choose-trip") chooseTrip();
    if (action==="refund") showDialog({title:"退改规则样例",body:"<p class='inset'>不同车票、酒店、门票和用车服务的退改范围、截止时间与费用，以订单所列的规则为准。</p>"},target);
    if (action==="agreement") showDialog({title:"支付协议样例",body:"<p class='inset'>此处展示下单前需核对的服务、金额、退款条件和支付协议。</p>"},target);
    if (action?.startsWith("service-")) {
      const item=serviceCatalog.find(service=>service.id===action.slice(8));
      showDialog({title:item.title,body:`<p class="inset">${item.city} · ${item.detail} · ${money(item.price)} / ${item.unit}</p><p class="wb-preview-note muted">服务展示预览。</p>`},target);
    }
    if (action?.startsWith("apply-")) {
      const item=templates[Number(action.slice(6))];
      const days=item.days.map((places,index)=>"第 "+(index+1)+" 天："+places).join("；");
      startPlanning("我想参考「"+item.title+"」去"+item.city+"玩"+item.days.length+"天。"+days,{destination:item.city,days:item.days.length});
    }
  }
  function submitIdea(event) {
    if (event.target.dataset.form!=="trip-idea") return;
    event.preventDefault();
    const text=new FormData(event.target).get("query")?.trim();
    if (text) startPlanning(text);
  }
  function submitSearch(event) {
    event.preventDefault();
    if (tripResults.length) void openKnownTrip(tripId(tripResults[0]));
    else if (moduleResults.length) navigate(moduleResults[0][0]);
  }

  let body;
  if (route==="overview") body=home(store,trips,batch);
  if (route==="templates") body=gallery(theme,city);
  if (route==="roadbook" && !opened) body=emptyRoadbook(loading?"正在读取路书":tripState==="error"?"暂时无法打开这趟行程":"还未选择行程",loading);
  if (route==="booking") body=booking();
  if (route==="services") body=services(category);
  if (route==="live") body=live();
  if (route==="orders") body=orders();
  if (route==="support") body=support(supportTab);

  const nativeRoute = route==="history" ? "roadbook" : route;
  const showNative = ["planning","history","profile"].includes(route) || (route==="roadbook" && opened && !loading);
  return h("div",{className:"zy-workbench-host"},
    h("style",null,workbenchCss),
    h("div",{className:"zy-workbench",onClick:onInteraction,onSubmit:submitIdea,onChange:event=>{if (event.target.hasAttribute("data-city")) setCity(event.target.value);}},
      h("div",{className:"frame",ref:frame},
        h("header",{className:"topbar"},
          h("div",{className:"breadcrumbs"},h("span",{className:"crumb-home"},"游客端 /"),h("span",{"aria-current":"page"},labels[route])),
          h("form",{className:"search",role:"search",onSubmit:submitSearch,onKeyDown:event=>{if (event.key==="Escape") setSearchOpen(false);}},
            h("label",{className:"search-box"},iconSpan("search"),h("input",{value:search,"aria-label":"搜索行程、订单或服务",autoComplete:"off",placeholder:"搜索行程、订单或服务",onFocus:()=>setSearchOpen(true),onChange:event=>{setSearch(event.target.value);setSearchOpen(true);}})),
            query && searchOpen && h("div",{className:"search-pop"},
              tripResults.map(item=>h("button",{type:"button",key:tripId(item),"data-trip":tripId(item)},tripName(item))),
              moduleResults.map(([id,label])=>h("button",{type:"button",key:id,"data-route":id},label)),
              !tripResults.length && !moduleResults.length && h("p",{className:"muted"},"没有匹配的行程或服务"))),
          h("div",{className:"top-actions"},h("button",{type:"button",className:"icon-btn","aria-label":"客服中心","data-route":"support",dangerouslySetInnerHTML:markup(icon("headset"))}),h("button",{type:"button",className:"avatar top-avatar","aria-label":"打开个人中心","data-route":"profile"},[...userLabel][0]))),
        h("section",{className:"content"},
          h("div",{className:"page-head"},h("div",null,h("h1",{ref:title,tabIndex:-1},route==="overview"?"我的旅行":labels[route]),h("p",null,introductions[route])),
            (store.isDemoUser||previewPages.has(route)) && h("span",{className:"prototype"},store.isDemoUser?"离线体验":"展示预览")),
          body && h("div",{className:"wb-layout",dangerouslySetInnerHTML:markup(body)}),
          showNative && h("div",{className:"zy-native"},h(native.Panel,{route:nativeRoute,go:moveFromNative,onRoadbookBack:route==="roadbook"?chooseTrip:undefined})))),
      h("dialog",{ref:modal,"aria-labelledby":"zy-dialog-title",onClose:()=>{setDialog(null);if(lastDialogTrigger.current?.isConnected) lastDialogTrigger.current.focus();}},
        h("header",{className:"dialog-head"},h("h2",{id:"zy-dialog-title"},dialogData?.title),h("button",{type:"button",className:"icon-btn","aria-label":"关闭",onClick:()=>setDialog(null),dangerouslySetInnerHTML:markup(icon("close"))})),
        h("div",{dangerouslySetInnerHTML:markup(dialogData?.body||"")}))));
}

return {Workbench,HostBrandMark,HostNavigation,HostAccount,requestRoute,resetSidebar};
