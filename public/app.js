/* 小真宝（VeraPal）· 真性红细胞增多症工作台 · 核心交互应用 */
(function (global) {
  'use strict';

  var APP_INFO = { version: 'v0.1.0', build: '2026-11-27' };
  var D = global.DEMO_DATA;
  var MAX_CHART_METRICS = 3;

  var ROUTES = ['dashboard', 'workup', 'metrics', 'timeline', 'care', 'clinical', 'mind', 'reports'];
  var ROUTE_LABELS = {
    dashboard: '看板', workup: '分子与骨髓', metrics: '指标趋势', timeline: '一图秀',
    care: '治疗与随访', clinical: '临床研究', mind: '照护与心理', reports: '报告与设置'
  };

  var state = {
    page: 'dashboard',
    clinicalSub: 'match',
    reportsSub: 'archive',
    settingsSub: 'datadir',
    mindSub: 'feel',
    activeProfileKey: 'pv-a',
    profiles: D.clone(D.PROFILES),
    dataDir: '',
    dataDirSource: 'unmounted',
    selectedMetrics: ['hct', 'jak2_vaf', 'ferritin'],
    showTxLane: true,
    flippedCards: {},
    expandedFolds: {},
    pinnedPoint: null,
    searchKw: '',
    searchType: 'ALL',
    preferInterventionalOnly: false,
    dismissedTrials: {},
    importCandidates: [],
    importConflicts: [],
    lastBatchId: null,
    mineruStatus: null,
    modalOpen: null
  };

  function apiBase() {
    var b = global.PV_API_BASE;
    if (b === undefined || b === null) return null;
    return String(b).trim().replace(/\/$/, '');
  }

  async function apiGet(path) {
    var base = apiBase();
    if (base == null) return null;
    try {
      var res = await fetch(base + path, { headers: { Accept: 'application/json' } });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) return { ok: false, status: res.status, error: data.error || ('HTTP ' + res.status) };
      return Object.assign({ ok: true }, data);
    } catch (e) {
      return { ok: false, error: e.message || '网络请求失败' };
    }
  }

  async function apiPost(path, body) {
    var base = apiBase();
    if (base == null) return null;
    try {
      var res = await fetch(base + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body || {})
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) return { ok: false, status: res.status, error: data.error || ('HTTP ' + res.status) };
      return Object.assign({ ok: true }, data);
    } catch (e) {
      return { ok: false, error: e.message || '网络请求失败' };
    }
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast-root');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 3200);
  }

  function currentProfile() {
    return state.profiles[state.activeProfileKey] || Object.values(state.profiles)[0];
  }

  function sharedOnly(list) {
    return (list || []).filter(function (x) { return !x.is_private; });
  }

  function openExternalUrl(url) {
    if (!url) return;
    var opened = null;
    try { opened = global.open(url, '_blank', 'noopener'); } catch (_) {}
    if (!opened && global.parent && global.parent !== global) {
      global.parent.postMessage({ type: 'pv:open-external', url: url }, '*');
    }
  }

  function sendAgentDraft(title, bodyText) {
    var p = currentProfile();
    var payload = {
      type: 'pv:agent-draft',
      title: title,
      profileKey: p.profileKey,
      profileName: p.name,
      draft: bodyText + '\n\n（注：已按隐私规则自动排除私密记录；以下内容仅作整理草稿，请由你确认后再发送。）'
    };
    global.dispatchEvent(new CustomEvent('pv:agent-draft', { detail: payload }));
    if (global.parent && global.parent !== global) {
      global.parent.postMessage(payload, '*');
    }
    toast('已生成「' + title + '」草稿，请核对后手动发送');
  }

  function isUnsafeRootDir(pathStr) {
    var p = String(pathStr || '').trim().replace(/\/+$/, '');
    if (!p) return true;
    if (p === '/' || p === '/tmp' || p === '/private/tmp') return true;
    if (/^\/Users\/[^/]+$/.test(p)) return true;
    if (/^\/Users\/[^/]+\/(Desktop|Downloads)$/i.test(p)) return true;
    if (/^[A-Za-z]:\\(Users\\[^\\]+)?(\\(Desktop|Downloads))?$/i.test(p)) return true;
    return false;
  }

  async function pickDataDir() {
    var picker = (global.uiWorkspace && global.uiWorkspace.pickDirectory) ||
      (global.parent && global.parent.uiWorkspace && global.parent.uiWorkspace.pickDirectory);
    if (typeof picker === 'function') {
      try {
        var chosen = await picker({ title: '选择小真宝患者资料目录（勿选桌面/下载根目录/主目录/tmp）' });
        if (!chosen) { toast('已取消目录选择'); return; }
        if (isUnsafeRootDir(chosen)) {
          toast('不可选择主目录、桌面、下载根目录或 /tmp，请新建专用子目录');
          return;
        }
        if (apiBase() != null) {
          var res = await apiPost('/data-dir', { dir: chosen });
          if (!res || !res.ok) {
            toast('目录保存失败：' + ((res && res.error) || '服务端校验未通过'));
            return;
          }
          state.dataDir = res.dir || chosen;
          state.dataDirSource = 'host';
          toast('资料目录已保存到本机数据库：' + state.dataDir);
        } else {
          state.dataDir = chosen;
          state.dataDirSource = 'host';
          toast('演示态已记录目录：' + state.dataDir);
        }
        render();
        return;
      } catch (e) {
        toast('目录选择器异常：' + (e.message || '未知错误'));
        return;
      }
    }

    if (typeof global.showDirectoryPicker === 'function') {
      try {
        var handle = await global.showDirectoryPicker({ mode: 'readwrite' });
        var name = handle && handle.name ? handle.name : '';
        if (isUnsafeRootDir(name) || /^(Desktop|Downloads|tmp)$/i.test(name)) {
          toast('不可选择桌面、下载根目录或临时目录');
          return;
        }
        state.dataDir = name ? ('[浏览器授权] ' + name) : '[浏览器已选目录]';
        state.dataDirSource = 'browser-fallback';
        toast('本原型为示意，目录未真实挂载（浏览器受限路径仅显示目录名）');
        render();
        return;
      } catch (_) {
        toast('已取消目录选择');
        return;
      }
    }

    state.dataDir = '';
    state.dataDirSource = 'fallback-demo';
    toast('本原型为示意，目录未真实挂载（请在 DSH Desktop 宿主中使用真实目录选择器）');
    render();
  }

  function pvThresholdBadge(code, value) {
    if (typeof value !== 'number' || isNaN(value)) return '';
    if (code === 'hct' && value >= 45) return 'HCT ≥ 45%（超出目标红线，需评估放血/调药）';
    if (code === 'ferritin' && value < 30) return 'Ferritin < 30 ng/mL（放血期预期耗铁，禁盲目补铁）';
    if (code === 'plt' && value > 450) return 'PLT > 450 ×10⁹/L（关注血小板负荷）';
    if (code === 'plt' && value < 100) return 'PLT < 100 ×10⁹/L（关注血小板下降）';
    if (code === 'wbc' && value > 10) return 'WBC > 10 ×10⁹/L（关注白细胞负荷）';
    if (code === 'spleen_len' && value > 12) return '脾脏长径 > 12.0 cm（提示脾脏增大）';
    return '';
  }

  /* Fritsch–Carlson monotone cubic Hermite interpolation */
  function smoothPath(coords) {
    if (!coords || coords.length === 0) return '';
    if (coords.length === 1) return '';
    if (coords.length === 2) {
      return 'M' + coords[0][0].toFixed(1) + ',' + coords[0][1].toFixed(1) +
        'L' + coords[1][0].toFixed(1) + ',' + coords[1][1].toFixed(1);
    }
    var n = coords.length;
    var dx = [], dy = [], m = [], t = [];
    for (var i = 0; i < n - 1; i++) {
      dx[i] = coords[i + 1][0] - coords[i][0];
      dy[i] = coords[i + 1][1] - coords[i][1];
      m[i] = dx[i] !== 0 ? dy[i] / dx[i] : 0;
    }
    t[0] = m[0];
    t[n - 1] = m[n - 2];
    for (var j = 1; j < n - 1; j++) {
      if (m[j - 1] * m[j] <= 0) t[j] = 0;
      else t[j] = (m[j - 1] + m[j]) / 2;
    }
    for (var k = 0; k < n - 1; k++) {
      if (m[k] === 0) { t[k] = 0; t[k + 1] = 0; continue; }
      var a = t[k] / m[k], b = t[k + 1] / m[k];
      var s = a * a + b * b;
      if (s > 9) {
        var tau = 3 / Math.sqrt(s);
        t[k] = tau * a * m[k];
        t[k + 1] = tau * b * m[k];
      }
    }
    var d = 'M' + coords[0][0].toFixed(1) + ',' + coords[0][1].toFixed(1);
    for (var p = 0; p < n - 1; p++) {
      var h = dx[p] / 3;
      var c1x = coords[p][0] + h;
      var c1y = coords[p][1] + t[p] * h;
      var c2x = coords[p + 1][0] - h;
      var c2y = coords[p + 1][1] - t[p + 1] * h;
      d += 'C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' +
        c2x.toFixed(1) + ',' + c2y.toFixed(1) + ' ' +
        coords[p + 1][0].toFixed(1) + ',' + coords[p + 1][1].toFixed(1);
    }
    return d;
  }

  var ICONS = {
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9"/></svg>',
    workup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>',
    metrics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4l3-8 4 16 3-8h6"/></svg>',
    timeline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3v17h17M7 14l4-5 4 3 5-7"/></svg>',
    care: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    clinical: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/></svg>',
    mind: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8M10 9H8"/></svg>'
  };

  function renderNav() {
    var nav = document.getElementById('main-nav');
    if (!nav) return;
    nav.innerHTML = ROUTES.map(function (id) {
      var cls = state.page === id ? 'nav-btn active' : 'nav-btn';
      var ariaCur = state.page === id ? ' aria-current="page"' : '';
      var ic = ICONS[id] || '';
      return '<button type="button" class="' + cls + '" data-nav="' + id + '"' + ariaCur + '>' +
        ic + '<span>' + esc(ROUTE_LABELS[id] || id) + '</span></button>';
    }).join('');
    var bc = document.getElementById('breadcrumb');
    if (bc) bc.textContent = ROUTE_LABELS[state.page] || state.page;
  }

  function renderTopStatus() {
    var p = currentProfile();
    var el = document.getElementById('top-status');
    var vc = document.getElementById('ver-chip');
    var fv = document.getElementById('footer-ver');
    if (vc) vc.textContent = APP_INFO.version;
    if (fv) fv.textContent = '版本 ' + APP_INFO.version + ' · 仅第①层事实与第②层解释';
    var isDirMounted = Boolean(state.dataDir);
    var dot = document.getElementById('dir-dot');
    var dotTxt = document.getElementById('dir-status-text');
    if (dot) dot.className = isDirMounted ? 'dot ok' : 'dot';
    if (dotTxt) dotTxt.textContent = isDirMounted ? '已激活' : '未挂载';

    var av = document.getElementById('profile-avatar');
    var pn = document.getElementById('profile-name');
    var pm = document.getElementById('profile-meta');
    if (av) av.textContent = (p.name || '患').charAt(0);
    if (pn) pn.textContent = p.name + '的资料';
    if (pm) pm.textContent = (p.meta && p.meta.stageLabel ? p.meta.stageLabel : '档案') + ' · ' + (p.is_demo ? '模拟资料' : '自建真实');

    if (!el) return;
    var dirTxt = state.dataDir ? state.dataDir : '未挂载';
    var modeTxt = apiBase() != null ? '本机 SQLite 已连接' : '演示模式';
    el.textContent = '当前档案：' + p.name + ' · 目录：' + dirTxt + ' · ' + modeTxt;
  }

  function renderDashboard(p) {
    var recentDocs = p.reports.slice(0, 4).map(function (r) {
      return '<tr><td>' + esc(r.title) + '</td><td>' + esc(r.date) + '</td><td>' + esc(r.type) +
        '</td><td><span class="pill ok">' + esc(r.status) + '</span></td>' +
        '<td><button type="button" class="btn sm" data-action="view-report" data-title="' + esc(r.title) + '">查看</button></td></tr>';
    }).join('');

    var demoTag = p.is_demo ? '<span class="pill warn">合成示例档案 · 不可删改</span>' : '<span class="pill ok">自建真实档案</span>';
    return '' +
      '<div class="demo-banner">' +
        '<span>' + esc(D.APP_INFO.notice) + '</span>' +
        demoTag +
      '</div>' +
      '<section class="hero">' +
        '<div>' +
          '<div class="hero-eyebrow">小真宝 VeraPal · 真性红细胞增多症（罕见病 #62）工作台</div>' +
          '<h1>' + esc(p.name) + '</h1>' +
          '<p>' + esc(p.meta.stageLabel) + ' · ' + esc(p.meta.subtypeNote) + '</p>' +
          '<div class="hero-actions">' +
            '<button type="button" class="btn primary" data-nav="workup">整理 JAK2 与骨髓活检</button>' +
            '<button type="button" class="btn soft" data-nav="timeline">查看一图秀</button>' +
            '<button type="button" class="btn" data-primer-open data-primer-entry="status-card">疾病概要（?）</button>' +
            '<button type="button" class="btn" data-action="ask-ai-summary">带入 AI 沟通草稿</button>' +
          '</div>' +
          '<div id="style-picker-slot" style="margin-top:10px"></div>' +
        '</div>' +
        '<div class="hero-mascot">' +
          '<strong style="font-size:15px;color:var(--brand)">小真宝</strong>' +
          '<span class="muted">守住 HCT 45% 防线 · 放血期禁盲目补铁</span>' +
        '</div>' +
      '</section>' +
      '<div class="grid three" style="margin-bottom:16px">' +
        '<div class="card"><h3>分子与骨髓记录</h3><div style="font-size:22px;font-weight:700">' + (p.genetics || p.workups || []).length + ' 项</div><div class="muted">JAK2 V617F / Exon 12 · EPO · 骨髓</div></div>' +
        '<div class="card"><h3>检验与症状点位</h3><div style="font-size:22px;font-weight:700">' + p.labs.length + ' 条</div><div class="muted">HCT 45% / VAF% / Ferritin / 脾脏</div></div>' +
        '<div class="card"><h3>待问医生清单</h3><div style="font-size:22px;font-weight:700">' + sharedOnly(p.questions).length + ' 条</div><div class="muted">一键填入右侧 AI 草稿</div></div>' +
      '</div>' +
      '<div class="grid two">' +
        '<div class="card accent">' +
          '<h2>近期行动提示</h2>' +
          '<ul>' + (p.actionPlan || []).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div class="card">' +
          '<h2>最近报告与导入记录</h2>' +
          '<div class="table-wrap"><table><thead><tr><th>材料名称</th><th>日期</th><th>类型</th><th>状态</th><th>操作</th></tr></thead><tbody>' + recentDocs + '</tbody></table></div>' +
        '</div>' +
      '</div>';
  }

  function renderWorkup(p) {
    var rows = (p.genetics || p.workups || []).map(function (w) {
      var cls = w.status === '已确认' ? 'ok' : 'warn';
      var cat = w.pathway || w.category || 'JAK-STAT 分子与骨髓';
      var title = w.gene || w.title || '';
      var res = w.variant ? (w.variant + (w.zygosity ? ' · ' + w.zygosity : '') + (w.acmg ? ' · ' + w.acmg : '')) : (w.result || '');
      return '<tr><td>' + esc(w.date) + '</td><td>' + esc(cat) + '</td><td><strong>' + esc(title) + '</strong></td><td>' + esc(res) + '</td><td><span class="pill ' + cls + '">' + esc(w.status) + '</span></td><td>' + esc(w.source) + '</td></tr>';
    }).join('');
    return '<div class="card" style="margin-bottom:14px">' +
      '<h2>新增分子与骨髓记录（JAK2 V617F / Exon 12 / EPO / 骨髓活检）</h2>' +
      '<form id="form-workup">' +
        '<div class="form-row">' +
          '<label class="field">日期<input name="date" type="date" value="2026-11-27" required /></label>' +
          '<label class="field">类别<select name="category"><option>JAK2 V617F 定量(VAF%)</option><option>JAK2 Exon 12 测序</option><option>血清 EPO 水平</option><option>骨髓活检(三系增生/MF分级)</option></select></label>' +
          '<label class="field">检查项目<input name="title" placeholder="例如：JAK2 V617F ddPCR 定量复查" required /></label>' +
          '<label class="field">状态<select name="status"><option>已确认</option><option>待确认</option></select></label>' +
        '</div>' +
        '<div class="form-row">' +
          '<label class="field">结果摘要<input name="result" placeholder="填写 VAF 百分比、EPO 数值或骨髓三系增生/网状纤维分级原文" required /></label>' +
          '<label class="field">来源机构<input name="source" placeholder="例如：本院血液病中心" value="本机录入" /></label>' +
        '</div>' +
        '<button type="submit" class="btn primary">保存检查记录</button>' +
      '</form></div>' +
      '<div class="card"><h2>分子与骨髓活检台账</h2>' +
      '<div class="table-wrap"><table><thead><tr><th>日期</th><th>类别</th><th>项目</th><th>结果摘要</th><th>状态</th><th>来源</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }

  function renderMetrics(p) {
    var html = '<div class="card" style="margin-bottom:14px">' +
      '<h2>新增检验与症状指标（写库闭环）</h2>' +
      '<form id="form-lab"><div class="form-row">' +
      '<label class="field">指标<select name="code">' + D.METRIC_DEFS.map(function (m) {
        return '<option value="' + esc(m.code) + '">' + esc(m.title) + ' (' + esc(m.unit) + ')</option>';
      }).join('') + '</select></label>' +
      '<label class="field">数值<input name="value" type="number" step="0.01" required /></label>' +
      '<label class="field">日期<input name="date" type="date" value="2026-11-27" required /></label>' +
      '<label class="field">检测机构<input name="org" value="本院检验科" required /></label>' +
      '</div><button type="submit" class="btn primary">保存指标记录</button></form></div>';

    D.METRIC_GROUPS.forEach(function (grp) {
      var defs = D.METRIC_DEFS.filter(function (m) { return m.group === grp.key; });
      var cards = defs.map(function (def) {
        var pts = p.labs.filter(function (l) { return l.code === def.code; }).sort(function (a, b) {
          return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0);
        });
        var latest = pts[pts.length - 1];
        var prev = pts.length >= 2 ? pts[pts.length - 2] : null;
        var comparable = prev && latest && prev.org === latest.org && prev.unit === latest.unit;
        var deltaText = !latest ? '暂无记录' : (pts.length === 1 ? '单点样本（不连线）' : (comparable ? ('较上次 ' + ((latest.value - prev.value) >= 0 ? '+' : '') + (latest.value - prev.value).toFixed(2) + ' ' + def.unit) : '机构/单位变化（不可比）'));
        var grade = latest ? pvThresholdBadge(def.code, latest.value) : '';
        var pressed = state.flippedCards[def.code] ? 'true' : 'false';

        var spark = '<div class="muted" style="padding:18px 0">单点或无趋势数据</div>';
        if (pts.length >= 2 && def.kind === 'numeric' && def.code !== 'mpn_saf') {
          var vals = pts.map(function (x) { return x.value; });
          var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
          var span = mx - mn || 1;
          var coords = pts.map(function (x, i) {
            var sx = 8 + (i / (pts.length - 1)) * 164;
            var sy = 52 - ((x.value - mn) / span) * 40;
            return [sx, sy];
          });
          spark = '<svg class="spark" viewBox="0 0 180 64"><path class="sp-line" d="' + smoothPath(coords) + '" />' +
            coords.map(function (c) { return '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="3" fill="var(--brand)" />'; }).join('') +
            '</svg>';
        } else if (pts.length >= 2 && def.code === 'mpn_saf') {
          var sVals = pts.map(function (x) { return x.value; });
          var sMn = Math.min.apply(null, sVals), sMx = Math.max.apply(null, sVals);
          var sSpan = sMx - sMn || 1;
          spark = '<svg class="spark" viewBox="0 0 180 64">' +
            pts.map(function (x, i) {
              var sx = 12 + (i / (pts.length - 1)) * 156;
              var sy = 52 - ((x.value - sMn) / sSpan) * 40;
              return '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="3.5" fill="var(--brand)" />';
            }).join('') + '</svg>';
        }

        return '<button type="button" class="mcard" data-action="flip-card" data-code="' + esc(def.code) + '" aria-pressed="' + pressed + '">' +
          '<div class="mcard-inner">' +
            '<div class="mface front">' +
              '<div><div class="cat">' + esc(grp.title) + '</div><div class="name">' + esc(def.title) + '</div></div>' +
              '<div class="val">' + (latest ? (esc(latest.value) + ' <small style="font-size:13px">' + esc(latest.unit) + '</small>') : '—') + '</div>' +
              '<div><div class="delta">' + esc(deltaText) + '</div>' +
              (grade ? '<div class="pill warn" style="margin-top:4px">' + esc(grade) + '</div>' : '') +
              '<div class="meta">' + (latest ? esc(latest.date + ' · ' + latest.org) : '点击右上角或表单录入') + '</div></div>' +
            '</div>' +
            '<div class="mface back">' +
              '<div><div class="cat">背面趋势与红线（共 ' + pts.length + ' 次）</div><div class="name">' + esc(def.title) + '</div></div>' +
              spark +
              '<div class="meta">参考：' + esc(def.refRange) + ' · ' + esc(def.note || '再次点击翻回正面') + '</div>' +
            '</div>' +
          '</div></button>';
      }).join('');

      html += '<section class="metric-group"><div class="metric-group-head"><h3>' + esc(grp.title) + '</h3><span class="muted">' + esc(grp.desc) + '</span></div><div class="metric-grid">' + cards + '</div></section>';
    });
    return html;
  }

  function renderTimeline(p) {
    var COLORS = ['#9c4a32', '#2c6e6a', '#b45309'];
    var CW = 760, CH = 336, ML = 48, MR = 56, MT = 66, MB = 36;
    var PW = CW - ML - MR, PH = CH - MT - MB;

    var selected = state.selectedMetrics.slice(0, MAX_CHART_METRICS);
    var allDates = [];
    selected.forEach(function (code) {
      p.labs.filter(function (l) { return l.code === code; }).forEach(function (l) { allDates.push(l.date); });
    });
    p.treatments.forEach(function (t) { allDates.push(t.date); if (t.endDate) allDates.push(t.endDate); });
    allDates.sort();
    var minTs = allDates.length ? new Date(allDates[0]).getTime() : Date.now() - 86400000 * 30;
    var maxTs = allDates.length ? new Date(allDates[allDates.length - 1]).getTime() : Date.now();
    if (maxTs <= minTs) maxTs = minTs + 86400000 * 7;

    function xAt(dateStr) {
      var ts = new Date(dateStr).getTime();
      return ML + ((ts - minTs) / (maxTs - minTs)) * PW;
    }

    var gridLines = [0, 0.25, 0.5, 0.75, 1].map(function (r) {
      var y = MT + PH * (1 - r);
      return '<line class="grid-line" x1="' + ML + '" y1="' + y.toFixed(1) + '" x2="' + (CW - MR) + '" y2="' + y.toFixed(1) + '" />';
    }).join('');

    var txLayer = '';
    if (state.showTxLane) {
      txLayer = '<g class="tx-lane">' + p.treatments.map(function (t, idx) {
        var x1 = xAt(t.date);
        var x2 = t.endDate ? xAt(t.endDate) : x1;
        var w = Math.max(24, x2 - x1);
        var y = 14 + (idx % 3) * 16;
        return '<rect class="tx-band" x="' + x1.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="12" rx="4" fill="var(--accent)" />' +
          '<text class="tx-label" x="' + Math.min(CW - 140, x1 + 4).toFixed(1) + '" y="' + (y + 9.5) + '">' + esc((t.category || t.title).slice(0, 14)) + '</text>';
      }).join('') + '</g>';
    }

    var placedLabels = [];
    var seriesSvg = selected.map(function (code, idx) {
      var def = D.METRIC_DEFS.find(function (m) { return m.code === code; });
      if (!def) return '';
      var pts = p.labs.filter(function (l) { return l.code === code; }).sort(function (a, b) {
        return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0);
      });
      if (!pts.length) return '';
      var vals = pts.map(function (x) { return x.value; });
      var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
      var span = mx - mn || 1;
      var color = COLORS[idx % COLORS.length];
      var coords = pts.map(function (pt) {
        var x = xAt(pt.date);
        var y = MT + PH - ((pt.value - mn) / span) * (PH - 18) - 9;
        return [x, y, pt];
      });
      var pathEl = (def.kind === 'numeric' && def.code !== 'mpn_saf' && coords.length >= 2)
        ? '<path class="line" data-code="' + esc(code) + '" d="' + smoothPath(coords) + '" stroke="' + color + '" />'
        : '';
      var dots = coords.map(function (c, i) {
        var label = '';
        if (i === coords.length - 1) {
          var lx = Math.min(CW - MR - 96, c[0] + 7);
          var ly = c[1] - 8;
          while (placedLabels.some(function (pl) { return Math.abs(pl.x - lx) < 110 && Math.abs(pl.y - ly) < 18; })) {
            ly -= 18;
          }
          if (ly < MT + 12) ly = c[1] + 16;
          placedLabels.push({ x: lx, y: ly });
          label = '<text class="delta-tag" x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '">' + esc(def.title.split(' ')[0] + ' ' + c[2].value) + '</text>';
        }
        return '<circle class="pt" cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="5" fill="' + color + '" data-action="pin-point" data-id="' + esc(c[2].id) + '" />' + label;
      }).join('');
      return pathEl + dots;
    }).join('');

    var checkboxes = D.METRIC_DEFS.map(function (m) {
      var chk = selected.indexOf(m.code) >= 0 ? 'checked' : '';
      return '<label style="display:inline-flex;align-items:center;gap:4px;font-size:12.5px"><input type="checkbox" class="metric-toggle" value="' + esc(m.code) + '" ' + chk + ' />' + esc(m.title) + '</label>';
    }).join('');

    var pinnedHtml = '';
    if (state.pinnedPoint) {
      var pt = p.labs.find(function (l) { return l.id === state.pinnedPoint; });
      if (pt) {
        pinnedHtml = '<div class="card accent" style="margin-top:12px"><strong>已固定节点：</strong>' +
          esc(pt.code.toUpperCase() + ' = ' + pt.value + ' ' + pt.unit + '（' + pt.date + ' · ' + pt.org + ' · 来源：' + pt.source + '）') +
          ' <button type="button" class="btn sm" data-nav="metrics">回源查看指标卡</button></div>';
      }
    }

    return '<div class="card" style="margin-bottom:12px">' +
      '<h2>一图秀 · 多指标全期独立归一化时间轴</h2>' +
      '<p class="muted">每条曲线按该指标全期 min/max 独立归一化，仅用于同屏观察变化趋势；MPN-SAF 症状评分为离散节点，不强制平滑连线。</p>' +
      '<div class="chart-controls">' + checkboxes + '</div>' +
      '<label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600">' +
        '<input type="checkbox" id="toggle-tx-lane" ' + (state.showTxLane ? 'checked' : '') + ' /> 显示顶部放血/阿司匹林/降细胞治疗泳道（开关不改变数值曲线坐标）' +
      '</label>' +
      '</div>' +
      '<div class="chart-wrap">' +
        '<svg class="chart" id="timeline-svg" viewBox="0 0 ' + CW + ' ' + CH + '" role="img" aria-label="多指标时间轴">' +
          gridLines +
          '<line class="axis" x1="' + ML + '" y1="' + (MT + PH) + '" x2="' + (CW - MR) + '" y2="' + (MT + PH) + '" />' +
          txLayer + seriesSvg +
        '</svg>' +
      '</div>' + pinnedHtml;
  }

  function renderCare(p) {
    var folds = p.treatments.map(function (t) {
      var open = Boolean(state.expandedFolds[t.id]);
      return '<div class="fold-card">' +
        '<button type="button" class="fold-head" data-action="toggle-fold" data-id="' + esc(t.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
          '<span>' + esc(t.date + ' · ' + t.title) + '</span>' +
          '<span class="pill accent">' + esc(t.status) + (open ? ' ▲' : ' ▼') + '</span>' +
        '</button>' +
        '<div class="fold-body" ' + (open ? '' : 'hidden') + '>' +
          '<p><strong>类别：</strong>' + esc(t.category) + ' · <strong>机构：</strong>' + esc(t.org) + '</p>' +
          '<p>' + esc(t.detail) + '</p>' +
          (t.adverseNote ? '<p class="muted">随访与安全备注：' + esc(t.adverseNote) + '</p>' : '') +
          '<p class="muted">提示：是否调整放血频次或切换降细胞方案，这一句需要问你的医生。</p>' +
        '</div>' +
      '</div>';
    }).join('');

    var qRows = sharedOnly(p.questions).map(function (q) {
      return '<li><strong>' + esc(q.date) + '</strong>：' + esc(q.text) + ' <span class="pill">' + esc(q.status) + '</span></li>';
    }).join('');

    return '<div class="grid two">' +
      '<div class="card"><h2>放血与降细胞治疗折叠历程（32号规范）</h2>' + folds +
        '<form id="form-treatment" style="margin-top:12px">' +
          '<div class="form-row">' +
            '<label class="field">事件/方案名称<input name="title" required placeholder="例如：静脉放血 300 mL 或罗培干扰素 200 μg" /></label>' +
            '<label class="field">开始日期<input name="date" type="date" value="2026-11-27" required /></label>' +
          '</div>' +
          '<label class="field" style="margin-bottom:8px">说明<input name="detail" required placeholder="记录放血前后 HCT、阿司匹林或罗培干扰素/羟基脲/芦可替尼随访反应" /></label>' +
          '<button type="submit" class="btn primary">添加治疗/随访事件</button>' +
        '</form>' +
      '</div>' +
      '<div class="card accent"><h2>就诊沟通问题清单</h2><ul>' + qRows + '</ul>' +
        '<form id="form-question" style="margin-top:10px">' +
          '<label class="field" style="margin-bottom:8px">新增待问医生问题<input name="text" required placeholder="例如：当前 HCT 稳定在 43%，放血间隔与干扰素剂量是否需要微调？" /></label>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="submit" class="btn primary">保存问题</button>' +
            '<button type="button" class="btn soft" data-action="ask-ai-questions">带入 AI 对话草稿</button>' +
          '</div>' +
        '</form>' +
      '</div>' +
    '</div>';
  }

  function renderClinical(p) {
    var pool = D.FICTIONAL_TRIALS.concat(D.REAL_SAMPLE_TRIALS || []);
    var meta = D.SNAPSHOT_META || {};
    var poolHeader = '<div class="card" style="margin-bottom:12px">' +
      '<strong>候选池口径声明：</strong>已载 ' + pool.length + ' 条（含 ' + D.FICTIONAL_TRIALS.length + ' 条虚构示例）/ 快照 ' + (meta.recordCount || 0) + ' 条 · 相关 ' + (meta.relevant || 0) + ' 条 · 非全库扫描 · 快照日期 ' + esc(meta.snapshotDate || '未采集') +
      (meta.recordCount > 0 && meta.relevant === 0 ? ' · <span class="pill warn">相关 0 不代表「没有研究」，检索词命中才进池、通道召回有限</span>' : '') +
    '</div>';

    var subtabs = '<nav class="subnav" role="tablist" aria-label="临床研究子页面">' +
      [['match', '③ 登记字段匹配'], ['search', '② 条件检索'], ['saved', '④ 收藏与跟进']].map(function (item) {
        var isSel = state.clinicalSub === item[0];
        return '<button type="button" role="tab" aria-selected="' + isSel + '" class="subnav-btn' + (isSel ? ' active' : '') + '" data-clinical-sub="' + item[0] + '">' + item[1] + '</button>';
      }).join('') +
    '</nav>';

    if (state.clinicalSub === 'match') {
      var profileCard = '<div class="card accent" style="margin-bottom:12px">' +
        '<h3>① 已确认建档字段（仅用已确认事实，待确认按 0 计）</h3>' +
        '<p class="muted">记录摘要：' + esc(p.meta.conditionNote || '待确认') + ' ｜ 分子检测：' + esc(p.meta.genomicStatus || '待确认') + '</p>' +
        '<label style="font-size:12.5px"><input type="checkbox" id="pref-interventional" ' + (state.preferInterventionalOnly ? 'checked' : '') + ' /> 偏好干预性研究排前（仅影响排序，不改变符合度分数）</label>' +
      '</div>';

      var facts = {
        conditionNote: p.meta.conditionNote,
        geneSymbol: p.meta.geneSymbol,
        genomicStatus: p.meta.genomicStatus,
        preferInterventional: p.meta.preferInterventional
      };

      var scored = pool.filter(function (t) { return !state.dismissedTrials[t.trialKey]; }).map(function (t) {
        return { trial: t, res: global.TrialMatch.matchTrial(facts, t) };
      });
      if (state.preferInterventionalOnly) {
        scored.sort(function (a, b) {
          var ai = /interventional/i.test(a.trial.studyType) ? 0 : 1;
          var bi = /interventional/i.test(b.trial.studyType) ? 0 : 1;
          return ai - bi;
        });
      }

      var cards = scored.map(function (item) {
        var t = item.trial, r = item.res;
        var scoreVal = r.pct === null ? '待补充' : (r.pct + '%');
        var tierLabel = r.tierLabel || '待补充';
        var evHtml = r.evidence.map(function (ev) {
          var icon = ev.status === 'match' ? '✓' : (ev.status === 'mismatch' ? '✕' : '?');
          return '<li><strong>' + icon + ' ' + esc(ev.label) + '</strong>：记录里是「' + esc(ev.patientValue) + '」（' + esc(ev.source) + '）· 条件要求：' + esc(ev.requirement) + '</li>';
        }).join('');
        var isSaved = (p.savedTrials || []).some(function (s) { return s.trialKey === t.trialKey; });
        return '<div class="trial-card">' +
          '<div class="trial-head">' +
            '<div class="score-box"><div class="score">' + esc(scoreVal) + '</div><div class="score-sub">登记字段符合度 · ' + esc(tierLabel) + '</div></div>' +
            '<div style="flex:1;min-width:220px">' +
              '<strong>' + esc(t.title) + '</strong>' +
              '<div class="denom">' + esc(r.denomText || ('已对照 ' + r.comparable + ' 项，命中 ' + r.matched + ' 项')) + '</div>' +
              '<div class="muted">' + esc(t.studyType + ' · ' + t.status + ' · ' + (t.country || '未标注')) + '</div>' +
            '</div>' +
          '</div>' +
          '<ul class="evidence-list">' + evHtml + '</ul>' +
          '<div class="muted" style="margin-bottom:8px"><strong>' + esc(r.disclaimer || '仅作公开登记字段对照，不代表入组资格结论。') + '</strong></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn sm primary" data-action="save-trial" data-key="' + esc(t.trialKey) + '">' + (isSaved ? '已在收藏' : '收藏待问医生') + '</button>' +
            '<button type="button" class="btn sm" data-action="dismiss-trial" data-key="' + esc(t.trialKey) + '">暂不看</button>' +
            (t.sourceUrl ? '<button type="button" class="btn sm" data-action="open-url" data-url="' + esc(t.sourceUrl) + '">打开官方登记页 ↗</button>' : '') +
          '</div>' +
        '</div>';
      }).join('');

      return poolHeader + subtabs + profileCard + cards;
    }

    if (state.clinicalSub === 'search') {
      var kw = state.searchKw.trim().toLowerCase();
      var filtered = pool.filter(function (t) {
        if (state.searchType !== 'ALL' && !new RegExp(state.searchType, 'i').test(t.studyType || '')) return false;
        if (kw && String(t.title || '').toLowerCase().indexOf(kw) < 0) return false;
        return true;
      });
      var listHtml = filtered.length ? filtered.map(function (t) {
        return '<div class="trial-card"><strong>' + esc(t.title) + '</strong>' +
          '<div class="muted">' + esc(t.studyType + ' · ' + t.status + ' · ' + (t.country || '未标注')) + (t.fictional ? ' · 虚构示例' : ' · 快照透传') + '</div>' +
          (t.sourceUrl ? '<button type="button" class="btn sm" style="margin-top:6px" data-action="open-url" data-url="' + esc(t.sourceUrl) + '">打开官方登记页 ↗</button>' : '') +
        '</div>';
      }).join('') : '<div class="card"><p>未命中符合条件的研究。</p><button type="button" class="btn" id="btn-reset-search">清空条件重试</button></div>';

      return poolHeader + subtabs + '<div class="card" style="margin-bottom:12px">' +
        '<div class="form-row">' +
          '<label class="field">关键词检索（按条件排，不掺分数）<input id="search-kw" value="' + esc(state.searchKw) + '" placeholder="输入 polycythemia vera / ropeginterferon / ruxolitinib / rusfertide…" /></label>' +
          '<label class="field">研究类型<select id="search-type"><option value="ALL">全部</option><option value="Interventional"' + (state.searchType === 'Interventional' ? ' selected' : '') + '>干预性</option><option value="Observational"' + (state.searchType === 'Observational' ? ' selected' : '') + '>观察性</option></select></label>' +
        '</div></div>' + listHtml;
    }

    var saved = p.savedTrials || [];
    var savedHtml = saved.length ? saved.map(function (s) {
      var tr = pool.find(function (x) { return x.trialKey === s.trialKey; });
      return '<div class="trial-card"><strong>' + esc(tr ? tr.title : s.trialKey) + '</strong>' +
        '<div class="muted">收藏日期：' + esc(s.savedOn) + ' · 状态：' + esc(s.state) + ' · 快照没有实时状态时间线（无实时进度）</div>' +
        '<button type="button" class="btn sm" style="margin-top:6px" data-action="remove-saved-trial" data-key="' + esc(s.trialKey) + '">移出收藏（零副作用）</button></div>';
    }).join('') : '<div class="card">暂无收藏研究，可在「匹配」页点击收藏。</div>';
    return poolHeader + subtabs + savedHtml;
  }

  function renderMind(p) {
    var subtabs = '<nav class="subnav" role="tablist" aria-label="心理与照护子页面">' +
      [['feel', '当下感受（双主体）'], ['burden', '家庭负担与照护者'], ['private', '个人私密备忘']].map(function (s) {
        var isSel = state.mindSub === s[0];
        return '<button type="button" role="tab" aria-selected="' + isSel + '" class="subnav-btn' + (isSel ? ' active' : '') + '" data-mind-sub="' + s[0] + '">' + s[1] + '</button>';
      }).join('') + '</nav>';
    var list = (p.mind || []).filter(function (m) {
      if (state.mindSub === 'private') return m.is_private;
      return m.kind === state.mindSub && !m.is_private;
    });
    var rows = list.map(function (m, idx) {
      return '<div class="card" style="margin-bottom:10px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
          '<strong>' + esc(m.role + ' · ' + m.date) + '</strong>' +
          '<button type="button" class="btn sm" data-action="toggle-privacy" data-id="' + esc(m.id) + '" data-idx="' + idx + '">' + (m.is_private ? '已设私密（点击公开）' : '设为私密（不进AI/导出）') + '</button>' +
        '</div>' +
        '<p style="margin:6px 0 0">' + esc(m.text) + '</p>' +
      '</div>';
    }).join('');
    return subtabs +
      '<div class="card" style="margin-bottom:12px">' +
        '<form id="form-mind"><div class="form-row">' +
          '<label class="field">记录主体<select name="role"><option>患者</option><option>照护者（家属）</option></select></label>' +
          '<label class="field">内容<input name="text" required placeholder="记录当下的担心、放血陪诊或日常症状感受" /></label>' +
        '</div>' +
        '<label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;margin-right:10px"><input type="checkbox" name="is_private" ' + (state.mindSub === 'private' ? 'checked' : '') + ' /> 设为私密（导出与 AI 草稿默认排除）</label>' +
        '<button type="submit" class="btn primary">保存记录</button></form>' +
      '</div>' + (rows || '<div class="card">当前分类暂无记录。</div>');
  }

  function renderReportsAndSettings(p) {
    var topTabs = '<nav class="subnav" role="tablist" aria-label="报告与设置子页面">' +
      [['archive', '报告归档'], ['import', '导入解析（MinerU）'], ['settings', '全局设置']].map(function (s) {
        var isSel = state.reportsSub === s[0];
        return '<button type="button" role="tab" aria-selected="' + isSel + '" class="subnav-btn' + (isSel ? ' active' : '') + '" data-reports-sub="' + s[0] + '">' + s[1] + '</button>';
      }).join('') + '</nav>';

    if (state.reportsSub === 'archive') {
      var rows = p.reports.map(function (r) {
        return '<tr><td>' + esc(r.title) + '</td><td>' + esc(r.date) + '</td><td>' + esc(r.type) + '</td><td>' + esc(r.status) + '</td><td>' + esc(r.source) + '</td></tr>';
      }).join('');
      return topTabs + '<div class="card"><h2>报告归档</h2><div class="table-wrap"><table><thead><tr><th>名称</th><th>日期</th><th>类型</th><th>状态</th><th>来源</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
    }

    if (state.reportsSub === 'import') {
      var candHtml = state.importCandidates.length ? state.importCandidates.map(function (c, i) {
        return '<tr><td><input type="checkbox" class="cand-chk" data-idx="' + i + '" checked /></td><td>' + esc(c.metricCode) + '</td><td>' + esc(c.valueRaw) + '</td><td>' + esc(c.unitRaw || '') + '</td><td>' + esc(c.occurredAt || '') + '</td><td>' + esc(c.channel || 'local') + '</td></tr>';
      }).join('') : '<tr><td colspan="6" class="muted">暂无待核对候选指标，请先选择文件抽取。</td></tr>';

      return topTabs + '<div class="card" style="margin-bottom:12px">' +
        '<h2>导入解析（四步指南 · 候选需人工核对才入库）</h2>' +
        '<ol class="mineru-steps"><li>① 选择化验单/骨髓病理文本或 PDF/图片</li><li>② 本机文本不出本机；云端仅在点「开始解析」后外发至 mineru.net</li><li>③ 抽取结果先入候选池（in_use=0）</li><li>④ 逐条核对勾选后确认入库（重复项自动进 conflicts）</li></ol>' +
        '<label style="display:block;margin:8px 0;font-size:12.5px"><input type="checkbox" id="mineru-consent" /> 我已阅读知情条款：选择云端 PDF/图片解析时，原件将上传至 mineru.net，点击「开始解析」前不会上传。</label>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
          '<input type="file" id="mineru-file-input" accept=".txt,.md,.csv,.pdf,.png,.jpg,.jpeg" />' +
          '<button type="button" class="btn primary" id="btn-mineru-extract-local">本机文本抽取</button>' +
          '<button type="button" class="btn soft" id="btn-mineru-cloud">开始解析（云端 MinerU）</button>' +
        '</div></div>' +
        '<div class="card"><h3>待核对候选表（in_use=0）</h3>' +
        '<div class="table-wrap"><table><thead><tr><th>采用</th><th>指标编码</th><th>数值</th><th>单位</th><th>日期</th><th>通道</th></tr></thead><tbody>' + candHtml + '</tbody></table></div>' +
        '<button type="button" class="btn primary" id="btn-mineru-verify" style="margin-top:10px">确认勾选入库</button></div>';
    }

    var setTabs = '<nav class="subnav" role="tablist" aria-label="全局设置项">' +
      [['datadir', '数据目录'], ['trials', '临床数据库'], ['mineru', 'MinerU 密钥']].map(function (s) {
        var isSel = state.settingsSub === s[0];
        return '<button type="button" role="tab" aria-selected="' + isSel + '" class="subnav-btn sm' + (isSel ? ' active' : '') + '" data-settings-sub="' + s[0] + '">' + s[1] + '</button>';
      }).join('') + '</nav>';

    if (state.settingsSub === 'datadir') {
      return topTabs + setTabs + '<div class="card"><h2>本机资料目录设置</h2>' +
        '<p>当前目录：<strong>' + esc(state.dataDir || '未挂载') + '</strong>（来源：' + esc(state.dataDirSource) + '）</p>' +
        '<p class="muted">为保护隐私，主目录、桌面、下载根目录及 /tmp 一律拒绝。</p>' +
        '<button type="button" class="btn primary" data-action="pick-data-dir">选择资料目录</button></div>';
    }
    if (state.settingsSub === 'trials') {
      var meta = D.SNAPSHOT_META || {};
      var chRows = (meta.channels || []).map(function (c) {
        return '<li>' + esc(c.sourceId) + '：<strong>' + esc(c.state) + '</strong></li>';
      }).join('');
      return topTabs + setTabs + '<div class="card"><h2>临床试验快照状态</h2>' +
        '<p>快照日期：' + esc(meta.snapshotDate) + ' · 总条数：' + (meta.recordCount || 0) + ' · 相关：' + (meta.relevant || 0) + '</p>' +
        '<ul>' + chRows + '</ul>' +
        '<p class="muted">相关 0 不代表「没有研究」，检索词命中才进池、通道召回有限；FAILED 通道不计入已查过。</p></div>';
    }
    var ms = state.mineruStatus || { configured: false, masked: '未配置', source: 'none', path: '~/.gt-workbench/polycythemia-vera/mineru-token' };
    return topTabs + setTabs + '<div class="card"><h2>MinerU 解析密钥设置（0600 本机落盘）</h2>' +
      '<p>当前状态：<strong>' + esc(ms.masked || '未配置') + '</strong> · 来源：' + esc(ms.source || 'none') + ' · 路径：<code>' + esc(ms.path || '') + '</code></p>' +
      '<ol class="mineru-steps"><li>① 访问 mineru.net 申请 API Token</li><li>② 在下方粘贴并保存（仅写入本机 0600 密钥文件，不入库不进日志）</li><li>③ 回到「报告与设置 → 导入解析」上传化验单/骨髓报告</li><li>④ 逐条核对候选后入库</li></ol>' +
      '<form id="form-mineru-token"><div class="form-row"><label class="field">MinerU API Token<input name="token" type="password" placeholder="粘贴你的 MinerU Token" required /></label></div>' +
      '<button type="submit" class="btn primary">保存 Token 到本机密钥文件</button></form></div>';
  }

  function renderModal() {
    var root = document.getElementById('modal-root');
    if (!root) return;
    if (!state.modalOpen) { root.hidden = true; root.innerHTML = ''; return; }
    root.hidden = false;
    var pList = Object.values(state.profiles).map(function (prof) {
      var active = prof.profileKey === state.activeProfileKey;
      var badge = prof.is_demo ? '<span class="pill warn">演示示例</span>' : '<span class="pill ok">自建档案</span>';
      return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)">' +
        '<div><strong>' + esc(prof.name) + '</strong> ' + badge + '<div class="muted">' + esc(prof.tag || '') + '</div></div>' +
        '<button type="button" class="btn sm ' + (active ? 'primary' : '') + '" data-action="switch-profile" data-key="' + esc(prof.profileKey) + '">' + (active ? '当前使用' : '切换') + '</button>' +
      '</div>';
    }).join('');

    root.innerHTML = '<div class="modal-backdrop"><div class="modal-card" role="dialog" aria-modal="true" aria-label="档案管理">' +
      '<div class="modal-head"><strong>档案管理（切换或新建我的档案）</strong><button type="button" class="btn sm" data-action="close-modal">关闭</button></div>' +
      '<div class="modal-body">' +
        '<div style="margin-bottom:14px">' + pList + '</div>' +
        '<h3>新建我的档案（' + (apiBase() != null ? '写入本机 SQLite 数据库' : '演示态，刷新重置') + '）</h3>' +
        '<form id="form-create-profile">' +
          '<label class="field" style="margin-bottom:8px">称呼/档案名<input name="name" required placeholder="例如：张先生" /></label>' +
          '<label class="field" style="margin-bottom:8px">当前阶段标签<input name="tag" placeholder="例如：放血期 / 降细胞随访期" /></label>' +
          '<label class="field" style="margin-bottom:10px">已确认分子与骨髓经过<textarea name="conditionNote" rows="2" placeholder="仅填写已确认报告内容"></textarea></label>' +
          '<button type="submit" class="btn primary">创建并切换到新档案</button>' +
        '</form>' +
      '</div></div></div>';
  }

  function render() {
    renderTopStatus();
    renderNav();
    var main = document.getElementById('main');
    if (!main) return;
    var p = currentProfile();
    if (state.page === 'dashboard') main.innerHTML = renderDashboard(p);
    else if (state.page === 'workup') main.innerHTML = renderWorkup(p);
    else if (state.page === 'metrics') main.innerHTML = renderMetrics(p);
    else if (state.page === 'timeline') main.innerHTML = renderTimeline(p);
    else if (state.page === 'care') main.innerHTML = renderCare(p);
    else if (state.page === 'clinical') main.innerHTML = renderClinical(p);
    else if (state.page === 'mind') main.innerHTML = renderMind(p);
    else if (state.page === 'reports') main.innerHTML = renderReportsAndSettings(p);
    renderModal();
    if (global.DiseasePrimer && typeof global.DiseasePrimer.mount === 'function') {
      global.DiseasePrimer.mount();
    }
    if (global.SHOW_STYLE_PICKER && global.StylePicker && typeof global.StylePicker.mount === 'function') {
      var slot = document.getElementById('style-picker-slot');
      if (slot) global.StylePicker.mount(slot);
    }
  }

  document.addEventListener('click', async function (e) {
    var navBtn = e.target.closest('[data-nav]');
    if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return; }
    var cSub = e.target.closest('[data-clinical-sub]');
    if (cSub) { state.clinicalSub = cSub.getAttribute('data-clinical-sub'); render(); return; }
    var rSub = e.target.closest('[data-reports-sub]');
    if (rSub) {
      state.reportsSub = rSub.getAttribute('data-reports-sub');
      if (state.reportsSub === 'settings' && apiBase() != null) {
        var ms = await apiGet('/mineru/status');
        if (ms && ms.ok) state.mineruStatus = ms;
      }
      render();
      return;
    }
    var sSub = e.target.closest('[data-settings-sub]');
    if (sSub) {
      state.settingsSub = sSub.getAttribute('data-settings-sub');
      if (state.settingsSub === 'mineru' && apiBase() != null) {
        var ms2 = await apiGet('/mineru/status');
        if (ms2 && ms2.ok) state.mineruStatus = ms2;
      }
      render();
      return;
    }
    var mSub = e.target.closest('[data-mind-sub]');
    if (mSub) { state.mindSub = mSub.getAttribute('data-mind-sub'); render(); return; }

    var act = e.target.closest('[data-action]');
    if (!act) return;
    var action = act.getAttribute('data-action');
    if (action === 'toggle-font') {
      document.body.classList.toggle('large');
      var pressed = document.body.classList.contains('large');
      act.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      return;
    }
    if (action === 'open-settings') {
      state.page = 'reports';
      state.reportsSub = 'settings';
      render();
      return;
    }
    if (action === 'about') {
      state.page = 'reports';
      state.reportsSub = 'archive';
      render();
      return;
    }
    if (action === 'open-profiles') { state.modalOpen = 'profiles'; renderModal(); return; }
    if (action === 'close-modal') { state.modalOpen = null; renderModal(); return; }
    if (action === 'pick-data-dir') { await pickDataDir(); return; }
    if (action === 'switch-profile') {
      state.activeProfileKey = act.getAttribute('data-key');
      state.modalOpen = null;
      state.pinnedPoint = null;
      state.flippedCards = {};
      render();
      return;
    }
    if (action === 'flip-card') {
      var code = act.getAttribute('data-code');
      state.flippedCards[code] = !state.flippedCards[code];
      render();
      return;
    }
    if (action === 'toggle-fold') {
      var fid = act.getAttribute('data-id');
      state.expandedFolds[fid] = !state.expandedFolds[fid];
      render();
      return;
    }
    if (action === 'pin-point') {
      state.pinnedPoint = act.getAttribute('data-id');
      render();
      return;
    }
    if (action === 'save-trial') {
      var tk = act.getAttribute('data-key');
      var prof = currentProfile();
      if (!prof.savedTrials.some(function (s) { return s.trialKey === tk; })) {
        prof.savedTrials.push({ trialKey: tk, savedOn: new Date().toISOString().slice(0, 10), state: '准备问' });
        toast('已收藏到「收藏与跟进」');
      }
      render();
      return;
    }
    if (action === 'dismiss-trial') {
      state.dismissedTrials[act.getAttribute('data-key')] = true;
      toast('已暂不显示该条目（零副作用）');
      render();
      return;
    }
    if (action === 'remove-saved-trial') {
      var rtk = act.getAttribute('data-key');
      var pr = currentProfile();
      pr.savedTrials = pr.savedTrials.filter(function (s) { return s.trialKey !== rtk; });
      toast('已移出收藏');
      render();
      return;
    }
    if (action === 'open-url') {
      openExternalUrl(act.getAttribute('data-url'));
      return;
    }
    if (action === 'toggle-privacy') {
      var mid = act.getAttribute('data-id');
      var prf = currentProfile();
      var item = (prf.mind || []).find(function (x) { return x.id === mid; });
      if (!item) return;
      var nextVal = !item.is_private;
      item.is_private = nextVal;
      render();
      if (apiBase() != null) {
        var pRes = await apiPost('/privacy', { profileKey: prf.profileKey, kind: 'mind', id: mid, isPrivate: nextVal });
        if (!pRes || !pRes.ok) {
          item.is_private = !nextVal;
          render();
          toast('隐私状态保存失败，已回退');
        } else {
          toast('已更新隐私状态并保存到本机数据库');
        }
      } else {
        toast('演示态，刷新重置');
      }
      return;
    }
    if (action === 'ask-ai-summary') {
      var pSum = currentProfile();
      var nonPrivQ = sharedOnly(pSum.questions).map(function (q) { return '- ' + q.text; }).join('\n');
      sendAgentDraft('就诊前病情整理', '档案：' + pSum.name + '\n阶段：' + pSum.meta.stageLabel + '\n待问问题：\n' + (nonPrivQ || '暂无'));
      return;
    }
    if (action === 'ask-ai-questions') {
      var pQ = currentProfile();
      var qs = sharedOnly(pQ.questions).map(function (q) { return '- ' + q.text; }).join('\n');
      sendAgentDraft('医生沟通提问清单', qs || '暂无待问问题');
      return;
    }
    if (action === 'view-report') {
      var rTitle = act.getAttribute('data-title') || '报告详情';
      if (typeof global.createPageView === 'function') {
        var pv = global.createPageView({ id: 'report-detail-view' });
        pv.open({
          title: rTitle,
          html: '<div class="card"><h3>' + esc(rTitle) + '</h3><p>此处展示已归档报告的结构化摘要与来源标注。原件仍保留于你选定的本机资料目录中。</p></div>',
          trigger: act
        });
      }
      return;
    }
  });

  document.addEventListener('click', async function (e) {
    if (e.target && e.target.id === 'btn-reset-search') {
      state.searchKw = '';
      state.searchType = 'ALL';
      render();
      return;
    }
    if (e.target && e.target.id === 'btn-mineru-extract-local') {
      var fileInput = document.getElementById('mineru-file-input');
      var file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) { toast('请先选择一个文本/Markdown/CSV 文件'); return; }
      var text = await file.text();
      if (apiBase() != null) {
        var imp = await apiPost('/mineru/import', { profileKey: currentProfile().profileKey, filename: file.name, mime: file.type || 'text/plain', size: file.size });
        if (!imp || !imp.ok) { toast('导入登记失败：' + ((imp && imp.error) || '')); return; }
        var ext = await apiPost('/mineru/extract-local', { batchId: imp.batchId, profileKey: currentProfile().profileKey, text: text });
        if (!ext || !ext.ok) { toast('本机抽取失败：' + ((ext && ext.error) || '')); return; }
        state.lastBatchId = imp.batchId;
        state.importCandidates = ext.candidates || [];
        toast('本机抽取完成：' + state.importCandidates.length + ' 条候选（in_use=0），请核对后入库');
      } else {
        state.importCandidates = [{ id: 'demo-c1', metricCode: 'hct', valueRaw: '43.6', unitRaw: '%', occurredAt: '2026-11-27', channel: 'local-demo' }];
        toast('演示态本机抽取完成（1 条示例候选）');
      }
      render();
      return;
    }
    if (e.target && e.target.id === 'btn-mineru-cloud') {
      var consent = document.getElementById('mineru-consent');
      if (!consent || !consent.checked) { toast('请先勾选知情条款再开始云端解析'); return; }
      var cInput = document.getElementById('mineru-file-input');
      var cFile = cInput && cInput.files && cInput.files[0];
      if (!cFile) { toast('请先选择 PDF 或图片报告'); return; }
      if (apiBase() != null) {
        var buf = await cFile.arrayBuffer();
        var bytes = new Uint8Array(buf);
        var bin = '';
        for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        var b64 = btoa(bin);
        var impC = await apiPost('/mineru/import', { profileKey: currentProfile().profileKey, filename: cFile.name, mime: cFile.type || 'application/pdf', size: cFile.size });
        if (!impC || !impC.ok) { toast('导入登记失败：' + ((impC && impC.error) || '')); return; }
        var cld = await apiPost('/mineru/cloud', { batchId: impC.batchId, profileKey: currentProfile().profileKey, filename: cFile.name, contentBase64: b64 });
        if (!cld || !cld.ok) { toast('云端解析返回：' + ((cld && cld.error) || '未完成')); return; }
        state.lastBatchId = impC.batchId;
        state.importCandidates = cld.candidates || [];
        toast('云端抽取完成：' + state.importCandidates.length + ' 条候选');
      } else {
        toast('演示态未连接本机服务，请在 DSH 宿主或 dev-server 中使用云端解析');
      }
      render();
      return;
    }
    if (e.target && e.target.id === 'btn-mineru-verify') {
      var chks = Array.prototype.slice.call(document.querySelectorAll('.cand-chk:checked'));
      var picked = chks.map(function (c) { return state.importCandidates[Number(c.getAttribute('data-idx'))]; }).filter(Boolean);
      if (!picked.length) { toast('请至少勾选 1 条候选指标'); return; }
      if (apiBase() != null) {
        var vr = await apiPost('/mineru/verify', {
          batchId: state.lastBatchId,
          profileKey: currentProfile().profileKey,
          candidateIds: picked.map(function (x) { return x.id; })
        });
        if (!vr || !vr.ok) { toast('核对入库失败：' + ((vr && vr.error) || '')); return; }
        state.importCandidates = [];
        toast('核对入库完成：新增 ' + (vr.inserted || 0) + ' 条，重复冲突 ' + (vr.conflicts || 0) + ' 条');
      } else {
        state.importCandidates = [];
        toast('演示态已模拟确认入库');
      }
      render();
      return;
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target.classList && e.target.classList.contains('metric-toggle')) {
      var val = e.target.value;
      if (e.target.checked) {
        if (state.selectedMetrics.length >= MAX_CHART_METRICS) {
          e.target.checked = false;
          toast('最多同时对照 ' + MAX_CHART_METRICS + ' 项指标');
          return;
        }
        if (state.selectedMetrics.indexOf(val) < 0) state.selectedMetrics.push(val);
      } else {
        state.selectedMetrics = state.selectedMetrics.filter(function (x) { return x !== val; });
      }
      render();
      return;
    }
    if (e.target.id === 'toggle-tx-lane') {
      state.showTxLane = e.target.checked;
      render();
      return;
    }
    if (e.target.id === 'pref-interventional') {
      state.preferInterventionalOnly = e.target.checked;
      render();
      return;
    }
    if (e.target.id === 'search-type') {
      state.searchType = e.target.value;
      render();
      return;
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'search-kw') {
      state.searchKw = e.target.value;
      render();
    }
  });

  document.addEventListener('submit', async function (e) {
    e.preventDefault();
    var form = e.target;
    var fd = new FormData(form);
    var p = currentProfile();

    if (form.id === 'form-create-profile') {
      var name = String(fd.get('name') || '').trim();
      var tag = String(fd.get('tag') || '自建档案').trim();
      var diag = String(fd.get('conditionNote') || '').trim();
      if (!name) return;
      if (apiBase() != null) {
        var res = await apiPost('/profiles', { name: name, tag: tag, facts: { conditionNote: diag } });
        if (!res || !res.ok) { toast('创建档案失败：' + ((res && res.error) || '未知错误')); return; }
        state.profiles[res.profileKey] = {
          profileKey: res.profileKey,
          name: name,
          tag: tag,
          is_demo: 0,
          createdOn: new Date().toISOString().slice(0, 10),
          meta: { stageLabel: '自建档案 · 新建', subtypeNote: diag || '待补充分子与骨髓信息', conditionNote: diag, geneSymbol: '', genomicStatus: '', preferInterventional: true },
          actionPlan: ['配置本机资料目录并录入首次血常规/JAK2 记录'],
          genetics: [], labs: [], treatments: [], questions: [], hospitals: [], reports: [], mind: [], savedTrials: []
        };
        state.activeProfileKey = res.profileKey;
        state.modalOpen = null;
        toast('已保存到本机数据库');
      } else {
        var key = 'user-' + Date.now();
        state.profiles[key] = {
          profileKey: key, name: name, tag: tag, is_demo: 0, createdOn: new Date().toISOString().slice(0, 10),
          meta: { stageLabel: '自建档案（演示态）', subtypeNote: diag || '待补充分子与骨髓信息', conditionNote: diag, geneSymbol: '', genomicStatus: '', preferInterventional: true },
          actionPlan: ['录入首次血常规与 JAK2 检查记录'],
          genetics: [], labs: [], treatments: [], questions: [], hospitals: [], reports: [], mind: [], savedTrials: []
        };
        state.activeProfileKey = key;
        state.modalOpen = null;
        toast('演示态，刷新重置');
      }
      render();
      return;
    }

    if (form.id === 'form-workup') {
      var wItem = {
        id: 'w-' + Date.now(),
        date: String(fd.get('date') || ''),
        category: String(fd.get('category') || ''),
        title: String(fd.get('title') || ''),
        status: String(fd.get('status') || '已确认'),
        result: String(fd.get('result') || ''),
        source: String(fd.get('source') || '本机录入')
      };
      if (apiBase() != null) {
        var wr = await apiPost('/profiles/' + encodeURIComponent(p.profileKey) + '/workup', wItem);
        if (!wr || !wr.ok) { toast('保存失败'); return; }
        wItem.id = wr.id || wItem.id;
        toast('已保存到本机数据库');
      } else {
        toast('演示态，刷新重置');
      }
      (p.genetics || p.workups || []).unshift(wItem);
      render();
      return;
    }

    if (form.id === 'form-lab') {
      var code = String(fd.get('code') || 'hct');
      var def = D.METRIC_DEFS.find(function (m) { return m.code === code; }) || { unit: '' };
      var lItem = {
        id: 'l-' + Date.now(),
        code: code,
        value: Number(fd.get('value')),
        unit: def.unit,
        date: String(fd.get('date') || ''),
        org: String(fd.get('org') || '本院'),
        method: '录入',
        refRange: def.refRange || '',
        source: '手工录入'
      };
      if (apiBase() != null) {
        var lr = await apiPost('/profiles/' + encodeURIComponent(p.profileKey) + '/lab', lItem);
        if (!lr || !lr.ok) { toast('保存失败'); return; }
        lItem.id = lr.id || lItem.id;
        toast('已保存到本机数据库');
      } else {
        toast('演示态，刷新重置');
      }
      p.labs.push(lItem);
      render();
      return;
    }

    if (form.id === 'form-treatment') {
      var tItem = {
        id: 't-' + Date.now(),
        kind: 'systemic',
        date: String(fd.get('date') || ''),
        endDate: String(fd.get('date') || ''),
        title: String(fd.get('title') || ''),
        category: '治疗/随访事件',
        detail: String(fd.get('detail') || ''),
        status: '已记录',
        org: '本机录入'
      };
      if (apiBase() != null) {
        var tr = await apiPost('/profiles/' + encodeURIComponent(p.profileKey) + '/treatment', tItem);
        if (!tr || !tr.ok) { toast('保存失败'); return; }
        tItem.id = tr.id || tItem.id;
        toast('已保存到本机数据库');
      } else {
        toast('演示态，刷新重置');
      }
      p.treatments.push(tItem);
      render();
      return;
    }

    if (form.id === 'form-question') {
      var qItem = {
        id: 'q-' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        text: String(fd.get('text') || ''),
        status: '待问医生',
        is_private: false
      };
      if (apiBase() != null) {
        var qr = await apiPost('/profiles/' + encodeURIComponent(p.profileKey) + '/question', qItem);
        if (!qr || !qr.ok) { toast('保存失败'); return; }
        qItem.id = qr.id || qItem.id;
        toast('已保存到本机数据库');
      } else {
        toast('演示态，刷新重置');
      }
      p.questions.unshift(qItem);
      render();
      return;
    }

    if (form.id === 'form-mind') {
      var isPriv = Boolean(fd.get('is_private'));
      var mItem = {
        id: 'm-' + Date.now(),
        kind: state.mindSub === 'private' ? 'private' : state.mindSub,
        role: String(fd.get('role') || '患者'),
        date: new Date().toISOString().slice(0, 10),
        text: String(fd.get('text') || ''),
        impact: '',
        is_private: isPriv
      };
      if (apiBase() != null) {
        var mr = await apiPost('/profiles/' + encodeURIComponent(p.profileKey) + '/mind', mItem);
        if (!mr || !mr.ok) { toast('保存失败'); return; }
        mItem.id = mr.id || mItem.id;
        toast('已保存到本机数据库');
      } else {
        toast('演示态，刷新重置');
      }
      p.mind.unshift(mItem);
      render();
      return;
    }

    if (form.id === 'form-mineru-token') {
      var tok = String(fd.get('token') || '').trim();
      if (!tok) return;
      if (apiBase() != null) {
        var trRes = await apiPost('/mineru/token', { token: tok });
        if (!trRes || !trRes.ok) { toast('保存 Token 失败：' + ((trRes && trRes.error) || '')); return; }
        state.mineruStatus = trRes;
        toast('MinerU Token 已写入本机 0600 密钥文件');
      } else {
        state.mineruStatus = { configured: true, masked: '****' + tok.slice(-4), source: 'demo-memory', path: '演示态未落盘' };
        toast('演示态，刷新重置');
      }
      render();
    }
  });

  global.VERAPAL_APP = { state: state, render: render };
  render();
})(typeof window !== 'undefined' ? window : globalThis);

/* ── 开发版数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__";
  if (location.protocol === 'file:') return;
  var resolvedBase = (apiBase && apiBase !== "__" + "API_BASE__") ? apiBase : (location.pathname.indexOf('/polycythemia-vera') === 0 ? '/api/polycythemia-vera' : '');
  window.PV_API_BASE = resolvedBase;
  fetch(resolvedBase + '/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (b) {
    if (!b || !b.profiles) return;
    var app = window.VERAPAL_APP;
    if (b.snapshotMeta) window.DEMO_DATA.SNAPSHOT_META = b.snapshotMeta;
    if (Array.isArray(b.realSample)) window.DEMO_DATA.REAL_SAMPLE_TRIALS = b.realSample;
    if (app && app.state) {
      app.state.profiles = b.profiles;
      if (b.dataDir) {
        app.state.dataDir = b.dataDir;
        app.state.dataDirSource = b.dataDirPersisted ? 'sqlite' : 'host';
      }
      if (!app.state.profiles[app.state.activeProfileKey]) {
        var keys = Object.keys(app.state.profiles);
        if (keys.length) app.state.activeProfileKey = keys[0];
      }
      app.render();
    }
  }).catch(function (e) {
    console.warn('[polycythemia-vera] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e));
  });
})();