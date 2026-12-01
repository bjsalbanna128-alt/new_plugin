const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const file = name => path.join(__dirname,name);
const target = file("client.js");
const original = fs.readFileSync(target,"utf8");
const marker = /\/\* WORKBENCH_BEGIN \*\/[\s\S]*?\/\* WORKBENCH_END \*\/\r?\n/;
let bundle = original.replace(marker,"");
function replace(previous,next,description) {
  if (bundle.includes(next)) return;
  if (bundle.indexOf(previous)<0 || bundle.indexOf(previous)!==bundle.lastIndexOf(previous)) throw Error("Missing or ambiguous plugin hook: "+description);
  bundle = bundle.replace(previous,()=>next);
}
for (const [name,route,nativeRoute] of [["Jn","overview","planning"],["Yn","roadbook","roadbook"],["Xn","profile","profile"]]) {
  replace(
    'function '+name+'(e){return c.default.createElement(qn,{route:`'+nativeRoute+'`,go:e.go||(()=>{})})}',
    'function '+name+'(e){return c.default.createElement(ZYWorkbench,{initial:"'+route+'",go:e.go||(()=>{})})}',
    name
  );
}
replace("function qn({route:e,go:t})","function qn({route:e,go:t,onRoadbookBack:zyRoadbookBack})","native panel");
replace("onBackToList:kn,versions:","onBackToList:zyRoadbookBack||kn,versions:","roadbook back");
replace('name:`sidebar.brand.mark`,priority:-200,locale:Ln},$n)','name:`sidebar.brand.mark`,priority:-200,locale:Ln},ZYWorkbenchViews.HostBrandMark)','static traveler brand');
replace('ur=[`智能规划`,`行程路书`,`个人中心`,`Plan with AI`,`Roadbook`,`Account`]','ur=[`旅行总览`,`Travel overview`]','host sidebar matching');
replace('Qn(`plan`,`智能规划`,`聊聊想法，定制你的专属行程`)','Qn(`plan`,`旅行总览`,`规划、行程与旅途服务`)','host sidebar label');
replace('"panel.label":`智能规划`','"panel.label":`旅行总览`','host locale zh');
replace('"panel.label":`Plan with AI`','"panel.label":`Travel overview`','host locale en');
replace(
  ',n.id===Rn&&t.push(e.slots.inject(`sidebar.panellist`,()=>e.slots.register({name:`sidebar.panellist`,id:n.id,order:n.order,locale:Ln,label:()=>e.locale.bind(Ln)(n.labelKey)},n.Icon)))',
  ';ZYRegisterWorkbenchSidebar(e,t,()=>l(Rn,0))',
  'workbench sidebar slots'
);
replace('r.release(),d(),t=!1,ar(!1),cr(Wn),a()','r.release(),d(),ZYWorkbenchViews.resetSidebar(),t=!1,ar(!1),cr(Wn),a()','reset sidebar selection on exit');
replace(
  'let n=e===void 0?X.historyStatus:e,r=t===void 0?X.historyKeyword:t;Q({historyLoading:!0,historyStatus:n,historyKeyword:r});try{let e=await Mt(X.token,{status:n,destination:r,limit:50,offset:0});Q({historyTrips:e.trips||[],historyTotal:e.total||0,historyLoading:!1})}catch(e){Q({historyLoading:!1}),e?.status!==401&&$(e?.message||`读取历史行程失败`)}',
  'let n=e===void 0?X.historyStatus:e,r=t===void 0?X.historyKeyword:t,zyToken=X.token,zyRead=++ZYHistoryRead;Q({historyLoading:!0,historyError:null,historyStatus:n,historyKeyword:r});try{let e=await Mt(zyToken,{status:n,destination:r,limit:50,offset:0});if(X.token!==zyToken||zyRead!==ZYHistoryRead)return;Q({historyTrips:e.trips||[],historyTotal:e.total||0,historyLoading:!1})}catch(e){if(X.token!==zyToken||zyRead!==ZYHistoryRead)return;Q({historyLoading:!1,historyError:!0}),e?.status!==401&&$(e?.message||`读取历史行程失败`)}',
  'authenticated trip list'
);
bundle = bundle.replaceAll('historyTrips:[],historyTotal:0,historyLoading:!1,historyStatus:', 'historyTrips:[],historyTotal:0,historyLoading:!1,historyError:null,historyStatus:');
// The old package is already bundled. Keep the actions in their existing loader
// closure and expose only the entry points the new workbench needs.
const css = fs.readFileSync(file("src/workbench.css"),"utf8");
const sidebarCss = fs.readFileSync(file("src/workbench-sidebar.css"),"utf8");
const previews = fs.readFileSync(file("src/workbench-preview.js"),"utf8");
const workbench = fs.readFileSync(file("src/workbench.js"),"utf8");
const code = `/* WORKBENCH_BEGIN */
let ZYHistoryRead = 0;
function ZYCreateWorkbench(react,native) {
const workbenchCss = ${JSON.stringify(css)};
const hostSidebarCss = ${JSON.stringify(sidebarCss)};
${previews}
${workbench}
}

const ZYWorkbenchViews = ZYCreateWorkbench(c.default,{
  Panel:qn, subscribe:on, snapshot:sn, hydrate:un,
  BrandMark:$n,
  history:()=>{kn(); void ln("all","");},
  refreshHistory:()=>ln("all",""),
  clarify:xn, openSample:On, photos:V,
  roadbookId:zn, profileId:Bn,
  async readTrip(token,id) {
    const result = await Nt(token,id);
    const trip = Wt(result);
    if (trip.id!==id) throw Error("Trip ID mismatch");
    if (result.title) trip.title=result.title;
    const versions = await It(token,id).then(data=>data.versions||[],()=>[]);
    return {trip,versions};
  },
  presentTrip({trip,versions}) {
    const pendingApproval = trip.backendStatus==="draft" && trip.threadId ? {
      tripId:trip.id, threadId:trip.threadId, version:trip.backendVersion||1,
      question:"当前为草稿版本，可直接确认入册或提意见微调"
    } : null;
    Q({openedTrip:trip,openedTripVersions:versions,roadbookSubView:"detail",pendingApproval});
  }
});
const ZYWorkbench = ZYWorkbenchViews.Workbench;
function ZYRegisterWorkbenchSidebar(ctx,disposers,openPanel) {
  const openRoute = route => {
    ZYWorkbenchViews.requestRoute(route);
    openPanel();
  };
  const inject = () => ({openRoute});
  const navSlot = "sidebar.workspaces";
  disposers.push(ctx.slots.inject(navSlot,()=>ctx.slots.register({
    name:navSlot,priority:-200,inject
  },ZYWorkbenchViews.HostNavigation)));
  const footerSlot = "sidebar.footer.action";
  disposers.push(ctx.slots.inject(footerSlot,()=>ctx.slots.register({
    name:footerSlot,id:"travel-client-account",order:0,inject
  },ZYWorkbenchViews.HostAccount)));
}
/* WORKBENCH_END */
`;
const anchor = "function Jn(e)";
if (!bundle.includes(anchor)) throw Error("Missing workbench entry anchor");
bundle = bundle.replace(anchor,()=>code+anchor);
new vm.Script(bundle,{filename:"client.js"});
if (process.argv.includes("--check")) {
  if (bundle!==original) {
    console.error("client.js is out of date. Run npm run build.");
    process.exitCode=1;
  }
} else fs.writeFileSync(target,bundle,"utf8");
