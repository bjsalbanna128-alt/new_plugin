/**
 * 把客服中心接入 client.js：
 *  A. 内联 docs/support-ui.source.js（面板本体，走旧 bundle 作用域）
 *  B. 把新工作台的客服页从 mock 换成真实面板（挂载点 + effect + 顶部按钮派发）
 *
 * 这个仓库只有打包产物、没有源码，所以以「源码片段 + 注入脚本」维护：
 *   改 UI  → 编辑 docs/support-ui.source.js
 *   生效  → node docs/apply-support-ui.mjs
 *
 * 脚本可重复执行：已经注入过的部分会跳过，找不到锚点则直接抛错。
 */

import fs from 'node:fs'

const base = new URL('../', import.meta.url)
const clientPath = new URL('client.js', base)
const snippetPath = new URL('docs/support-ui.source.js', base)

const snippet = fs.readFileSync(snippetPath, 'utf8')
let text = fs.readFileSync(clientPath, 'utf8')
let changed = false

function replaceOnce(source, from, to, label) {
  const count = source.split(from).length - 1
  if (count !== 1) throw new Error(`${label} 锚点出现 ${count} 次（应为 1）`)
  return source.replace(from, to)
}

// ── A. 面板本体 ─────────────────────────────────────────────
if (!text.includes('function TcSupportMount(')) {
  text = replaceOnce(text, 'exports.apply=function(e){', snippet + '\nexports.apply=function(e){', 'exports.apply')
  text = replaceOnce(
    text,
    ',{id:Bn,order:32,labelKey:`me.label`,Component:Xn,Icon:Qn(`me`,`个人中心`,`出行偏好与账号设置`)}];',
    ',{id:Bn,order:32,labelKey:`me.label`,Component:Xn,Icon:Qn(`me`,`个人中心`,`出行偏好与账号设置`)},'
      + '{id:`travel-support`,order:33,labelKey:`support.label`,Component:TcSupportPanel,Icon:TcSupportIcon}];',
    '面板注册',
  )
  text = replaceOnce(text, '"mode.on":`已开启`},en:', '"mode.on":`已开启`,"support.label":`客服中心`},en:', '中文文案')
  text = replaceOnce(text, '"mode.on":`Active`}}', '"mode.on":`Active`,"support.label":`Support`}}', '英文文案')
  changed = true
  console.log('A. 已内联客服面板')
} else {
  console.log('A. 客服面板已存在，跳过')
}

// ── B. 新工作台的客服页 ──────────────────────────────────────
if (!text.includes('data-support-host')) {
  const start = text.indexOf('function support(tab) {')
  if (start < 0) throw new Error('找不到 workbench 的 support() 页面')
  const end = text.indexOf('\nfunction emptyRoadbook(', start)
  if (end < 0) throw new Error('找不到 support() 的结束位置')

  const page = `function support(tab) {
  const items=[["chat","在线咨询","chat"],["tickets","我的工单","ticket"],["faq","常见问题","book"]];
  return \`<section class="support-banner"><div class="support-banner-main"><span class="eyebrow">客服中心 · 在线服务</span><h2>智游旅途客服中心</h2><p class="muted">在线咨询、提交工单，或查看历史处理进度。</p></div><div class="actions"><button class="btn" type="button" data-support-action="human">转人工客服</button><button class="btn primary" type="button" data-support-action="new">新建工单</button><button class="btn" type="button" data-support-action="sos">紧急求助</button></div></section>
    <div class="template-toolbar support-tabs"><div class="tabs" role="group" aria-label="客服中心功能模块">\${items.map(([id,label,symbol])=>\`<button type="button" data-support="\${id}" aria-pressed="\${tab===id}">\${icon(symbol)} \${label}</button>\`).join("")}</div></div>
    <div class="zy-support-host" data-support-host></div>\`;
}
`
  text = text.slice(0, start) + page + text.slice(end)

  const frameAnchor = '  const frame = react.useRef(null);'
  text = replaceOnce(text, frameAnchor, frameAnchor + `
  react.useEffect(()=>{
    if (route!=="support") return undefined;
    const host=frame.current?.querySelector("[data-support-host]");
    if (!host) return undefined;
    return TcSupportMount(host,{section:supportTab});
  },[route,supportTab]);`, 'Workspace 挂载 effect')

  const datasetAnchor = 'const {route:next,trip,template,theme,category,support,suggestion,action} = target.dataset;'
  text = replaceOnce(text, datasetAnchor, datasetAnchor + `
    if (target.dataset.supportAction) window.dispatchEvent(new CustomEvent("tc-support-action",{detail:target.dataset.supportAction}));`, '顶部按钮派发')

  const preview = 'const previewPages = new Set(["templates","booking","services","live","orders","support"]);'
  if (text.includes(preview)) {
    text = text.replace(preview, 'const previewPages = new Set(["templates","booking","services","live","orders"]);')
  }
  changed = true
  console.log('B. 已把客服页接到真实面板')
} else {
  console.log('B. 客服页已接入，跳过')
}

if (changed) {
  fs.writeFileSync(clientPath, text)
  console.log('client.js 已更新，长度：', text.length)
} else {
  console.log('无需修改')
}
