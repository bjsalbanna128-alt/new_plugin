/* 客服中心面板：内联进 client.js 的源码（维护参考）。
 * 结构与其它面板一致：React 组件只挂一个容器，内部用 DOM + fetch 渲染。
 */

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

function TcSupportPanel() {
  var ref = c.default.useRef(null);
  c.default.useEffect(function () {
    var el = ref.current;
    if (!el) return undefined;
    var cleanup = TcSupportMount(el);
    return function () { if (typeof cleanup === 'function') cleanup(); };
  }, []);
  return c.default.createElement('div', { className: 'tcx-host', ref: ref });
}

function TcSupportIcon() {
  return c.default.createElement('span', { className: 'tc-entry', 'data-tc-card': '1' },
    c.default.createElement('span', { className: 'tc-entry-tile tc-tone-support' },
      c.default.createElement('svg', {
        width: 18, height: 18, viewBox: '0 0 36 36', 'aria-hidden': 'true', style: { display: 'block' },
      },
        c.default.createElement('path', {
          d: 'M9 12.5h18v10H18.5L13 26.5v-4H9z',
          fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinejoin: 'round',
        }))),
    c.default.createElement('span', { className: 'tc-entry-tx' },
      c.default.createElement('span', { className: 'tc-entry-t' }, '客服中心'),
      c.default.createElement('span', { className: 'tc-entry-s' }, '咨询、工单与帮助')));
}
