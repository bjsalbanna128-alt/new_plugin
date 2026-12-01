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
const previewPages = new Set(["templates","booking","services","live","orders"]);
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
  const items=[["chat","在线咨询","chat"],["tickets","我的工单","ticket"],["faq","常见问题","book"]];
  return `<section class="support-banner"><div class="support-banner-main"><span class="eyebrow">客服中心 · 在线服务</span><h2>智游旅途客服中心</h2><p class="muted">在线咨询、提交工单，或查看历史处理进度。</p></div><div class="actions"><button class="btn" type="button" data-support-action="human">转人工客服</button><button class="btn primary" type="button" data-support-action="new">新建工单</button><button class="btn" type="button" data-support-action="sos">紧急求助</button></div></section>
    <div class="template-toolbar support-tabs"><div class="tabs" role="group" aria-label="客服中心功能模块">${items.map(([id,label,symbol])=>`<button type="button" data-support="${id}" aria-pressed="${tab===id}">${icon(symbol)} ${label}</button>`).join("")}</div></div>
    <div class="zy-support-host" data-support-host></div>`;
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
  react.useEffect(()=>{
    if (route!=="support") return undefined;
    const host=frame.current?.querySelector("[data-support-host]");
    if (!host) return undefined;
    return TcSupportMount(host,{section:supportTab});
  },[route,supportTab]);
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
    if (target.dataset.supportAction) window.dispatchEvent(new CustomEvent("tc-support-action",{detail:target.dataset.supportAction}));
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

var TcSupportTokenKey = 'dsh.travel-client.token.v1';
var TcSupportApiBase = Et;

function TcSupportToken() {
  try { return window.localStorage.getItem(TcSupportTokenKey) || ''; } catch (error) { return ''; }
}

function TcSupportEsc(value) {
  return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (char) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
  });
}

function TcSupportYuan(fen) {
  var value = Number(fen || 0) / 100;
  return '¥' + value.toFixed(2);
}

function TcSupportTime(value) {
  if (!value) return '';
  var date = new Date(value);
  if (isNaN(date.getTime())) return String(value);
  var pad = function (n) { return n < 10 ? '0' + n : String(n); };
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
    ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
}

async function TcSupportCall(path, options) {
  var opts = options || {};
  var headers = { 'Content-Type': 'application/json' };
  var token = TcSupportToken();
  if (token) headers.Authorization = 'Bearer ' + token;
  var response;
  try {
    response = await fetch(TcSupportApiBase + path, {
      method: opts.method || 'GET',
      headers: headers,
      cache: 'no-store',
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
  } catch (error) {
    throw new Error('连不上客服服务，请检查后端是否启动');
  }
  var text = await response.text();
  var data = null;
  try { data = text === '' ? null : JSON.parse(text); } catch (error) { data = { raw: text }; }
  if (!response.ok) {
    var detail = data && (typeof data.detail === 'string' ? data.detail : (data.detail && data.detail.message) || data.message);
    if (response.status === 401) throw new Error('登录已过期，请重新登录');
    throw new Error(detail || ('请求失败（HTTP ' + response.status + '）'));
  }
  return data;
}

function TcSupportStyle() {
  if (document.getElementById('tcx-support-css')) return;
  var style = document.createElement('style');
  style.id = 'tcx-support-css';
  style.textContent = [
    '.tcx-host{padding:18px 6px 40px}',
    '.tcx{padding:0 18px;max-width:1120px;margin:0 auto;color:#1C1917}',
    '.tcx.tcx-embedded{padding:0;max-width:none}',
    '.tcx-head{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px;margin-bottom:16px}',
    '.tcx-title{font-size:26px;font-weight:700;letter-spacing:.5px}',
    '.tcx-sub{color:#8A8177;font-size:13px;margin-bottom:2px}',
    '.tcx-actions{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}',
    '.tcx-btn{border:1px solid #E4D1B1;background:#FBF7EF;color:#8E6524;border-radius:999px;padding:9px 16px;font-size:13px;font-weight:600;cursor:pointer;transition:.15s}',
    '.tcx-btn:hover{background:#F6EEDC}',
    '.tcx-btn.dark{background:#1C1917;border-color:#1C1917;color:#FAF8F5}',
    '.tcx-btn.dark:hover{background:#0E0C0B}',
    '.tcx-card{background:#fff;border:1px solid #EFE9DE;border-radius:16px;padding:18px;box-shadow:0 10px 30px -24px rgba(28,25,23,.35);margin-bottom:18px}',
    '.tcx-sec-t{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;margin-bottom:12px}',
    '.tcx-sec-t span.k{font-size:11px;color:#8E6524;background:#F8F0E3;border-radius:999px;padding:3px 9px;font-weight:600}',
    '.tcx-grid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:16px}',
    '.tcx-chat{height:calc(100vh - 430px);min-height:300px;border:1px solid #EFE9DE;border-radius:14px;padding:14px;overflow-y:auto;background:#FDFCFA}',
    '.tcx-msg{display:flex;gap:8px;margin-bottom:12px}',
    '.tcx-msg .av{width:28px;height:28px;border-radius:9px;background:#F8F0E3;color:#8E6524;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:none}',
    '.tcx-msg .bub{background:#fff;border:1px solid #EFE9DE;border-radius:12px;padding:9px 12px;font-size:13.5px;line-height:1.65;white-space:pre-wrap;max-width:78%}',
    '.tcx-msg.me{flex-direction:row-reverse}',
    '.tcx-msg.me .av{background:#ECEFF3;color:#5B6572}',
    '.tcx-msg.me .bub{background:#F5F0E6;border-color:#E8DCC4}',
    '.tcx-chip{display:inline-block;margin:0 8px 8px 0;border:1px dashed #DFC9A4;background:#FCF9F3;color:#8E6524;border-radius:999px;padding:6px 12px;font-size:12.5px;cursor:pointer}',
    '.tcx-input{display:flex;gap:8px;margin-top:12px}',
    '.tcx-input input{flex:1;height:42px;border:1px solid #E1DACD;border-radius:12px;padding:0 14px;font-size:13.5px;outline:none;background:#fff}',
    '.tcx-input input:focus{border-color:#D9B978}',
    '.tcx-side{display:flex;flex-direction:column;gap:12px}',
    '.tcx-side label{font-size:12px;color:#8A8177;margin-bottom:6px;display:block}',
    '.tcx-side select,.tcx-form select,.tcx-form input,.tcx-form textarea{width:100%;border:1px solid #E1DACD;border-radius:10px;padding:9px 11px;font-size:13px;background:#fff;outline:none;font-family:inherit}',
    '.tcx-form textarea{min-height:96px;resize:vertical}',
    '.tcx-form .row{margin-bottom:12px}',
    '.tcx-form label{font-size:12px;color:#5B6572;display:block;margin-bottom:6px}',
    '.tcx-hint{font-size:12px;color:#8A8177;line-height:1.7}',
    '.tcx-tabs{display:flex;gap:8px;margin-bottom:12px}',
    '.tcx-tab{border:0;background:#F3EFE7;color:#5B6572;border-radius:999px;padding:8px 16px;font-size:13px;cursor:pointer}',
    '.tcx-tab.on{background:#1C1917;color:#FAF8F5;font-weight:600}',
    '.tcx-list{display:flex;flex-direction:column;gap:8px;max-height:360px;overflow-y:auto}',
    '.tcx-item{border:1px solid #EFE9DE;border-radius:12px;padding:11px 13px;cursor:pointer;background:#fff}',
    '.tcx-item.on{border-color:#DFC9A4;background:#FCF9F3}',
    '.tcx-item .t{font-size:13.5px;font-weight:600}',
    '.tcx-item .m{font-size:12px;color:#8A8177;margin-top:4px;display:flex;gap:10px;flex-wrap:wrap}',
    '.tcx-tag{font-size:11px;border-radius:999px;padding:2px 8px;background:#F8F0E3;color:#8E6524;font-weight:600}',
    '.tcx-tag.done{background:#EDF4EE;color:#2F6B4F}',
    '.tcx-detail{border:1px solid #EFE9DE;border-radius:12px;padding:14px;background:#FDFCFA;min-height:180px}',
    '.tcx-detail h4{font-size:14px;margin:0 0 6px}',
    '.tcx-detail p{font-size:13px;line-height:1.7;color:#3F3A34;white-space:pre-wrap}',
    '.tcx-empty{color:#8A8177;font-size:13px;padding:18px;text-align:center}',
    '.tcx-err{color:#8C3D22;background:#FDF4F0;border:1px solid #EBCBBF;border-radius:10px;padding:9px 12px;font-size:12.5px;margin:8px 0}',
    '.tcx-faq{border-top:1px dashed #EFE9DE}',
    '.tcx-faq details{border-bottom:1px dashed #EFE9DE;padding:12px 2px}',
    '.tcx-faq summary{cursor:pointer;font-size:13.5px;font-weight:600;list-style:none}',
    '.tcx-faq summary::-webkit-details-marker{display:none}',
    '.tcx-faq p{font-size:13px;color:#5B6572;line-height:1.75;margin:8px 0 0}',
    '.tcx-mask{position:fixed;inset:0;background:rgba(28,25,23,.42);display:flex;align-items:center;justify-content:center;z-index:60;padding:20px}',
    '.tcx-modal{background:#fff;border-radius:18px;padding:20px;width:min(520px,94vw);box-shadow:0 30px 60px -30px rgba(0,0,0,.5)}',
    '.tcx-modal h3{margin:0 0 4px;font-size:18px}',
    '.tcx-modal .sub{font-size:12.5px;color:#8A8177;margin-bottom:14px}',
    '.tcx-modal .foot{display:flex;justify-content:flex-end;gap:8px;margin-top:6px}',
    '.tcx-phone{display:flex;align-items:center;justify-content:space-between;border:1px solid #EFE9DE;border-radius:12px;padding:12px 14px;margin-bottom:10px}',
    '.tcx-phone b{font-size:16px;letter-spacing:.5px}',
    '.tcx-phone span{font-size:12px;color:#8A8177}',
    '@media (max-width:1000px){.tcx-grid{grid-template-columns:minmax(0,1fr)}.tcx-chat{height:360px}}'
  ].join('\n');
  document.head.appendChild(style);
}

function TcSupportMount(root, options) {
  TcSupportStyle();

  // section：嵌入新工作台时只渲染某一块（chat / tickets / faq）；
  // 为空时渲染完整面板（含标题与顶部按钮）。
  var section = (options && options.section) || '';
  var embedded = Boolean(section);

  var state = {
    orders: [], ordersError: '', orderId: '',
    chat: [], busy: false, chatError: '', suggestions: [],
    tab: 'pending', tickets: { pending: null, closed: null }, ticketsLoading: false, ticketsError: '',
    detail: null, detailLoading: false,
    modal: null, notice: '', submitError: '', submitting: false,
  };

  var FAQ = [
    ['怎么修改或取消已经支付的订单？', '在「我的订单」里提交售后工单，客服会核对房态或票务规则后处理；退款以工单处理结果为准。'],
    ['行程规划的景点可以自己调整吗？', '可以。在智能规划里直接说「把第二天换成……」，AI 会重新排线；确认前都可以反复调整。'],
    ['发票怎么开？', '在客服中心提交工单，选择「咨询」，写明订单号和开票信息，财务会在 3 个工作日内处理。'],
    ['为什么客服没有立刻回复？', '在线咨询是智能客服，能回答常见问题；需要人工核实的诉求请提交工单，运营会在工作时间内处理。'],
  ];

  function esc(value) { return TcSupportEsc(value); }

  function render() {
    var token = TcSupportToken();
    var head = embedded ? '' : ('<div class="tcx-head">' +
        '<div><div class="tcx-title">客服中心</div>' +
        '<div class="tcx-sub">在线咨询、提交工单，或查看历史处理进度</div></div>' +
        '<div class="tcx-actions">' +
          '<button type="button" class="tcx-btn" data-act="human">转人工</button>' +
          '<button type="button" class="tcx-btn dark" data-act="new-ticket">新建工单</button>' +
          '<button type="button" class="tcx-btn" data-act="sos">紧急求助</button>' +
        '</div>' +
      '</div>');
    var body = embedded
      ? (section === 'tickets' ? sectionTickets() : (section === 'faq' ? sectionFaq() : sectionChat()))
      : sectionChat() + sectionTickets() + sectionFaq();
    root.innerHTML = '<div class="tcx' + (embedded ? ' tcx-embedded' : '') + '">' +
      head +
      (state.notice ? '<div class="tcx-err" style="background:#F1F7F2;border-color:#CFE3D5;color:#2F6B4F">' + esc(state.notice) + '</div>' : '') +
      (token ? '' : '<div class="tcx-err">还没有登录，登录后才能咨询和提交工单。</div>') +
      body +
      (state.modal ? modalHtml() : '') +
      '</div>';
  }

  function sectionChat() {
    var options = '<option value="">不关联订单</option>' + state.orders.map(function (order) {
      return '<option value="' + esc(order.id) + '"' + (order.id === state.orderId ? ' selected' : '') + '>' +
        esc(order.order_no + ' · ' + order.status_label + ' · ¥' + Number(order.total_yuan || 0).toFixed(2)) + '</option>';
    }).join('');
    var bubbles = state.chat.length ? state.chat.map(function (item) {
      return '<div class="tcx-msg ' + (item.role === 'user' ? 'me' : '') + '">' +
        '<div class="av">' + (item.role === 'user' ? '我' : '客') + '</div>' +
        '<div class="bub">' + esc(item.content) + '</div></div>';
    }).join('') : '<div class="tcx-empty">问点什么吧，比如「我订的酒店能改期吗」</div>';
    var chips = state.suggestions.map(function (text) {
      return '<button type="button" class="tcx-chip" data-act="say" data-text="' + esc(text) + '">' + esc(text) + '</button>';
    }).join('');
    return '<div class="tcx-card"><div class="tcx-sec-t">在线咨询 <span class="k">AI 客服</span></div>' +
      '<div class="tcx-grid"><div>' +
        '<div class="tcx-chat" data-chat>' + bubbles + (state.busy ? '<div class="tcx-msg"><div class="av">客</div><div class="bub">正在输入…</div></div>' : '') + '</div>' +
        (chips ? '<div style="margin-top:10px">' + chips + '</div>' : '') +
        (state.chatError ? '<div class="tcx-err">' + esc(state.chatError) + '</div>' : '') +
        '<div class="tcx-input"><input data-chat-input maxlength="2000" placeholder="描述你的问题，例如：酒店可以改到 8 号入住吗" ' +
          (state.busy || !TcSupportToken() ? 'disabled' : '') + '>' +
        '<button type="button" class="tcx-btn dark" data-act="send" ' + (state.busy || !TcSupportToken() ? 'disabled' : '') + '>发送</button></div>' +
      '</div><div class="tcx-side">' +
        '<div><label>关联订单（可选）</label><select data-order-select' + (state.orders.length ? '' : ' disabled') + '>' + options + '</select></div>' +
        '<div class="tcx-hint">' + (state.ordersError ? esc(state.ordersError) :
          (state.orders.length ? '已支付订单会出现在这里，选中后客服会结合订单回答。' : '暂无已支付订单。')) + '</div>' +
        '<div class="tcx-hint">需要人工核实（改期、退款、投诉）时，建议直接「新建工单」，以处理结果为准。</div>' +
      '</div></div></div>';
  }

  function sectionTickets() {
    var list = state.tickets[state.tab];
    var items = '';
    if (state.ticketsLoading) items = '<div class="tcx-empty">加载中…</div>';
    else if (state.ticketsError) items = '<div class="tcx-err">' + esc(state.ticketsError) + '</div>';
    else if (!list || !list.length) items = '<div class="tcx-empty">' + (state.tab === 'pending' ? '没有待办理的工单' : '没有已办结的工单') + '</div>';
    else items = list.map(function (ticket) {
      return '<div class="tcx-item' + (state.detail && state.detail.id === ticket.id ? ' on' : '') + '" data-act="open-ticket" data-id="' + esc(ticket.id) + '">' +
        '<div class="t">' + esc(ticket.subject) + '</div>' +
        '<div class="m"><span class="tcx-tag' + (ticket.status === 'closed' ? ' done' : '') + '">' + esc(ticket.status_label) + '</span>' +
        '<span>' + esc(ticket.number) + '</span><span>' + esc(TcSupportTime(ticket.updated_at)) + '</span></div></div>';
    }).join('');
    var detail = state.detailLoading ? '<div class="tcx-empty">加载中…</div>' :
      state.detail ? '<h4>' + esc(state.detail.subject) + '</h4>' +
        '<div class="m" style="font-size:12px;color:#8A8177;margin-bottom:8px">' +
          esc(state.detail.number) + ' · ' + esc(state.detail.status_label) +
          (state.detail.order_no ? ' · 关联订单 ' + esc(state.detail.order_no) : '') +
        '</div><p>' + esc(state.detail.content) + '</p>' +
        (state.detail.handlings && state.detail.handlings.length
          ? '<div style="margin-top:12px"><div style="font-size:12px;color:#8A8177">处理结果</div>' +
            state.detail.handlings.map(function (row) {
              return '<p style="margin-top:6px">第 ' + esc(row.round) + ' 轮：' + esc(row.result || '处理中') +
                (row.completed_at ? '（' + esc(TcSupportTime(row.completed_at)) + '）' : '') + '</p>';
            }).join('') + '</div>'
          : '<div class="tcx-hint" style="margin-top:10px">还没有处理结果，客服处理后会显示在这里。</div>') +
        (state.detail.status !== 'closed' ? '<div class="tcx-hint" style="margin-top:10px">待办理中，请耐心等待运营处理。</div>' : '')
      : '<div class="tcx-empty">选择左侧工单查看详情</div>';
    return '<div class="tcx-card"><div class="tcx-sec-t">我的工单 <span class="k">提交与进度</span></div>' +
      '<div class="tcx-tabs">' +
        '<button type="button" class="tcx-tab' + (state.tab === 'pending' ? ' on' : '') + '" data-act="tab" data-tab="pending">待办理</button>' +
        '<button type="button" class="tcx-tab' + (state.tab === 'closed' ? ' on' : '') + '" data-act="tab" data-tab="closed">已办结</button>' +
      '</div>' +
      '<div class="tcx-grid"><div class="tcx-list">' + items + '</div><div class="tcx-detail">' + detail + '</div></div></div>';
  }

  function sectionFaq() {
    return '<div class="tcx-card"><div class="tcx-sec-t">常见问题</div><div class="tcx-faq">' +
      FAQ.map(function (row) {
        return '<details><summary>' + esc(row[0]) + '</summary><p>' + esc(row[1]) + '</p></details>';
      }).join('') + '</div></div>';
  }

  function modalHtml() {
    if (state.modal === 'human') {
      return '<div class="tcx-mask" data-act="close-modal"><div class="tcx-modal" data-stop="1">' +
        '<h3>人工客服</h3><div class="sub">当前为概念版，人工坐席还未接入。正式版会在这里和运营实时对话。</div>' +
        '<div class="tcx-chat" style="height:180px"><div class="tcx-msg"><div class="av">客</div>' +
        '<div class="bub">您好，我是人工客服小智，正在为您接入…（概念版演示，暂不会真的接通）</div></div></div>' +
        '<div class="foot"><button type="button" class="tcx-btn" data-act="close-modal">知道了</button></div></div></div>';
    }
    if (state.modal === 'sos') {
      return '<div class="tcx-mask" data-act="close-modal"><div class="tcx-modal" data-stop="1">' +
        '<h3>紧急求助</h3><div class="sub">旅途中遇到安全问题或紧急情况，请优先拨打以下电话。</div>' +
        '<div class="tcx-phone"><div><b>400-800-1234</b><div><span>平台 24 小时紧急服务热线</span></div></div>' +
        '<button type="button" class="tcx-btn" data-copy="400-800-1234">复制</button></div>' +
        '<div class="tcx-phone"><div><b>010-8888-6666</b><div><span>目的地应急协调中心</span></div></div>' +
        '<button type="button" class="tcx-btn" data-copy="010-8888-6666">复制</button></div>' +
        '<div class="foot"><button type="button" class="tcx-btn dark" data-act="close-modal">关闭</button></div></div></div>';
    }
    var options = '<option value="">不关联订单</option>' + state.orders.map(function (order) {
      return '<option value="' + esc(order.id) + '">' + esc(order.order_no + ' · ' + order.status_label) + '</option>';
    }).join('');
    return '<div class="tcx-mask" data-act="close-modal"><div class="tcx-modal" data-stop="1">' +
      '<h3>新建工单</h3><div class="sub">写清楚问题和期望，运营会在工作时间内处理。</div>' +
      '<div class="tcx-form">' +
        '<div class="row"><label>反馈类型</label><select data-field="category">' +
          '<option value="inquiry">咨询</option><option value="complaint">投诉</option><option value="suggestion">建议</option>' +
        '</select></div>' +
        '<div class="row"><label>关联订单（可选）</label><select data-field="order_id">' + options + '</select></div>' +
        '<div class="row"><label>标题</label><input data-field="subject" maxlength="100" placeholder="一句话说明问题"></div>' +
        '<div class="row"><label>详细描述</label><textarea data-field="content" maxlength="4000" placeholder="发生了什么、希望怎么处理"></textarea></div>' +
        (state.submitError ? '<div class="tcx-err">' + esc(state.submitError) + '</div>' : '') +
      '</div>' +
      '<div class="foot"><button type="button" class="tcx-btn" data-act="close-modal">取消</button>' +
      '<button type="button" class="tcx-btn dark" data-act="submit-ticket" ' + (state.submitting ? 'disabled' : '') + '>' +
        (state.submitting ? '提交中…' : '提交工单') + '</button></div></div></div>';
  }

  function scrollChat() {
    var box = root.querySelector('[data-chat]');
    if (box) box.scrollTop = box.scrollHeight;
  }

  async function loadOrders() {
    if (!TcSupportToken()) return;
    try {
      var data = await TcSupportCall('/api/v1/support/orders?limit=20');
      state.orders = (data && data.items) || [];
      state.ordersError = '';
    } catch (error) {
      state.orders = [];
      state.ordersError = error.message;
    }
    render();
  }

  async function loadTickets(tab) {
    if (!TcSupportToken()) return;
    state.ticketsLoading = true;
    state.ticketsError = '';
    render();
    try {
      var data = await TcSupportCall('/api/v1/tickets?status_group=' + encodeURIComponent(tab) + '&page=1&page_size=20');
      state.tickets[tab] = (data && data.items) || [];
    } catch (error) {
      state.ticketsError = error.message;
      state.tickets[tab] = [];
    }
    state.ticketsLoading = false;
    render();
  }

  async function openTicket(id) {
    state.detailLoading = true;
    state.detail = null;
    render();
    try {
      state.detail = await TcSupportCall('/api/v1/tickets/' + encodeURIComponent(id));
    } catch (error) {
      state.ticketsError = error.message;
    }
    state.detailLoading = false;
    render();
  }

  async function sendChat(text) {
    var message = (text || '').trim();
    if (!message || state.busy) return;
    state.chat.push({ role: 'user', content: message });
    state.busy = true;
    state.chatError = '';
    state.suggestions = [];
    render();
    scrollChat();
    try {
      var history = state.chat.slice(0, -1).slice(-10);
      var data = await TcSupportCall('/api/v1/support/assistant', {
        method: 'POST',
        body: { message: message, history: history, order_id: state.orderId || null },
      });
      state.chat.push({ role: 'assistant', content: data.reply });
      state.suggestions = data.suggestions || [];
      if (data.degraded) state.chatError = '客服暂时连不上模型，已给出兜底建议。';
    } catch (error) {
      state.chatError = error.message;
    }
    state.busy = false;
    render();
    scrollChat();
  }

  async function submitTicket() {
    if (state.submitting) return;
    var pick = function (field) { var el = root.querySelector('[data-field="' + field + '"]'); return el ? el.value.trim() : ''; };
    var subject = pick('subject');
    var content = pick('content');
    if (!subject || !content) { state.submitError = '标题和描述都要填写'; render(); return; }
    state.submitting = true;
    state.submitError = '';
    render();
    try {
      await TcSupportCall('/api/v1/tickets', {
        method: 'POST',
        body: {
          category: pick('category'),
          subject: subject,
          content: content,
          order_id: pick('order_id') || null,
        },
      });
      state.modal = null;
      state.submitting = false;
      state.notice = '工单已提交，运营会在工作时间内处理。';
      state.tickets.pending = null;
      state.tab = 'pending';
      render();
      await loadTickets('pending');
    } catch (error) {
      state.submitting = false;
      state.submitError = error.message;
      render();
    }
  }

  function onClick(event) {
    var copy = event.target.closest('[data-copy]');
    if (copy) {
      try { navigator.clipboard.writeText(copy.getAttribute('data-copy')); state.notice = '号码已复制'; render(); } catch (error) { /* 忽略 */ }
      return;
    }
    var el = event.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'close-modal') {
      if (el.classList.contains('tcx-mask') && event.target !== el) return;
      state.modal = null; state.submitError = ''; render(); return;
    }
    if (act === 'human') { state.modal = 'human'; render(); return; }
    if (act === 'sos') { state.modal = 'sos'; render(); return; }
    if (act === 'new-ticket') { state.modal = 'ticket'; state.submitError = ''; render(); return; }
    if (act === 'send') { var input = root.querySelector('[data-chat-input]'); if (input) { var text = input.value; input.value = ''; sendChat(text); } return; }
    if (act === 'say') { sendChat(el.getAttribute('data-text')); return; }
    if (act === 'tab') { state.tab = el.getAttribute('data-tab'); state.detail = null; render(); if (!state.tickets[state.tab]) loadTickets(state.tab); return; }
    if (act === 'open-ticket') { openTicket(el.getAttribute('data-id')); return; }
    if (act === 'submit-ticket') { submitTicket(); return; }
  }

  function onChange(event) {
    if (event.target.matches('[data-order-select]')) {
      state.orderId = event.target.value || '';
      render();
      return;
    }
    if (event.target.matches('[data-chat-input]') && event.key === 'Enter') {
      var value = event.target.value; event.target.value = ''; sendChat(value);
    }
  }

  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onChange);
  root.addEventListener('change', onChange);

  // 顶部横幅的「转人工 / 新建工单 / 紧急求助」由外层页面派发，这里统一响应。
  function onGlobal(event) {
    var act = event && event.detail;
    if (act === 'human') { state.modal = 'human'; render(); }
    else if (act === 'sos') { state.modal = 'sos'; render(); }
    else if (act === 'new') { state.modal = 'ticket'; state.submitError = ''; render(); }
  }
  window.addEventListener('tc-support-action', onGlobal);

  render();
  loadOrders();
  loadTickets('pending');

  return function cleanup() {
    root.removeEventListener('click', onClick);
    root.removeEventListener('keydown', onChange);
    root.removeEventListener('change', onChange);
    window.removeEventListener('tc-support-action', onGlobal);
    root.innerHTML = '';
  };
}

return {Workbench,HostBrandMark,HostNavigation,HostAccount,requestRoute,resetSidebar};
