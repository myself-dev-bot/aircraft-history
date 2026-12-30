/* 战机发展史 · 对比系统 */
(function(){
  const $ = (s, el) => (el||document).querySelector(s);
  const $$ = (s, el) => Array.from((el||document).querySelectorAll(s));
  const CAT = {fighter:'战斗机',bomber:'轰炸机',attack:'攻击机',transport:'运输机',tanker:'加油机',awacs:'预警机',recon:'侦察机',ew:'电子战飞机',patrol:'海上巡逻机',sar:'搜救/救援机',helicopter:'直升机',trainer:'教练机',uav:'无人机'};
  const COUNTRY = {china:'中国',usa:'美国',russia:'俄罗斯/苏联',uk:'英国',france:'法国',germany:'德国',japan:'日本',italy:'意大利',sweden:'瑞典',israel:'以色列',india:'印度','south-korea':'韩国',turkey:'土耳其',ukraine:'乌克兰',joint:'欧洲联合'};
  let all = [], view = [], selected = [], sortKey = 'first_flight', sortDir = 1;

  const tbody = $('#cmp-body'), countEl = $('#filter-count'), barEl = $('#compare-bar'), panel = $('#cmp-panel');
  if (!tbody) return;

  const fmt = (v, unit='') => (v === null || v === undefined || v === '' || Number.isNaN(Number(v))) ? '—' : (Number(v).toLocaleString('en-US') + unit);
  const year = a => parseInt(String(a.first_flight||'').match(/\d{4}/)?.[0] || 0, 10);
  const val = (a,k) => { const v = a[k]; return (v===null||v===undefined||v==='') ? null : Number(v); };

  function render(){
    tbody.innerHTML = view.map(a => {
      const sel = selected.includes(a.id);
      return `<tr data-id="${a.id}" class="${sel?'sel':''}">
        <td><input type="checkbox" ${sel?'checked':''} aria-label="选择 ${a.name}"></td>
        <td class="name"><a href="aircraft/${a.id}/index.html">${a.name}</a><small>${a.name_en||''}</small></td>
        <td>${a.country}</td><td>${CAT[a.category]||a.category}</td>
        <td>${a.first_flight||'—'}</td>
        <td>${fmt(a.mtow_kg)}</td><td>${fmt(a.max_speed_kmh)}</td><td>${fmt(a.range_km)}</td><td>${fmt(a.ceiling_m)}</td>
        <td>${a.status||'—'}</td></tr>`;
    }).join('');
    countEl.textContent = view.length + ' / ' + all.length + ' 个型号';
    $$('#cmp-body tr').forEach(tr => {
      tr.addEventListener('click', e => {
        if (e.target.tagName === 'A') return;
        toggle(tr.getAttribute('data-id'));
      });
    });
    renderBar();
  }

  function toggle(id){
    const i = selected.indexOf(id);
    if (i >= 0) selected.splice(i,1);
    else { if (selected.length >= 4) selected.shift(); selected.push(id); }
    render();
  }

  function renderBar(){
    const picks = selected.map(id => all.find(a => a.id === id)).filter(Boolean);
    barEl.innerHTML = picks.length ? picks.map(a =>
      `<span class="sel-chip">${a.name}<button data-rm="${a.id}" aria-label="移除">×</button></span>`
    ).join('') + `<span class="mono dim small" style="margin-left:auto">已选 ${picks.length} / 4 · 点击表格行选择</span>`
      : `<span class="mono dim small">勾选 2–4 个型号进行对比（点击表格行或复选框）</span>`;
    $$('[data-rm]', barEl).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); toggle(b.getAttribute('data-rm')); }));
    if (picks.length < 2) { panel.classList.remove('show'); panel.innerHTML=''; return; }
    panel.classList.add('show');
    const metrics = [
      ['最大起飞重量', 'mtow_kg', 'kg'],
      ['最大速度', 'max_speed_kmh', 'km/h'],
      ['航程', 'range_km', 'km'],
      ['升限', 'ceiling_m', 'm'],
      ['首飞年份', 'first_flight', '年']
    ];
    let html = '<div class="kicker">COMPARISON</div><h2 style="margin:6px 0 0">选定型号对比</h2>';
    metrics.forEach(([label,key,unit]) => {
      const nums = picks.map(a => key==='first_flight' ? year(a) : val(a,key)).filter(v => v !== null && !Number.isNaN(v));
      const max = Math.max(...nums, 1);
      html += `<div class="cmp-grid"><div class="cmp-label">${label}</div><div class="cmp-row">`;
      picks.forEach(a => {
        const v = key==='first_flight' ? year(a) : val(a,key);
        const has = v !== null && !Number.isNaN(v) && v !== 0;
        const w = has ? Math.max(2, Math.round(v / max * 100)) : 0;
        html += `<div class="cmp-item"><span class="nm">${a.name}</span><span class="bar" style="width:${w}%"></span><span class="val">${has ? (key==='first_flight'?v+' 年':v.toLocaleString('en-US')+' '+unit) : '—'}</span></div>`;
      });
      html += '</div></div>';
    });
    html += '<div style="margin-top:18px;overflow:auto"><table class="spec-table"><tr><th>型号</th><th>国家</th><th>类别</th><th>首飞</th><th>最大起飞重量</th><th>最大速度</th><th>航程</th><th>升限</th><th>动力</th></tr>';
    picks.forEach(a => {
      html += `<tr><td><a href="aircraft/${a.id}/index.html">${a.name}</a></td><td>${a.country}</td><td>${CAT[a.category]||a.category}</td><td>${a.first_flight||'—'}</td><td>${fmt(a.mtow_kg,' kg')}</td><td>${fmt(a.max_speed_kmh,' km/h')}</td><td>${fmt(a.range_km,' km')}</td><td>${fmt(a.ceiling_m,' m')}</td><td style="white-space:normal;max-width:260px">${a.powerplant||'—'}</td></tr>`;
    });
    html += '</table></div>';
    panel.innerHTML = html;
  }

  function apply(){
    const q = ($('#f-q')?.value || '').trim().toLowerCase();
    const c = $('#f-country')?.value || '';
    const cat = $('#f-cat')?.value || '';
    view = all.filter(a => {
      if (c && a.country_id !== c) return false;
      if (cat && a.category !== cat) return false;
      if (q && !(a.name+' '+a.name_en+' '+a.country+' '+a.role+' '+(a.tags||[]).join(' ')).toLowerCase().includes(q)) return false;
      return true;
    });
    view.sort((a,b) => {
      let va, vb;
      if (sortKey === 'first_flight') { va = year(a); vb = year(b); }
      else if (sortKey === 'name') { va = a.name; vb = b.name; }
      else if (sortKey === 'country') { va = a.country; vb = b.country; }
      else if (sortKey === 'category') { va = CAT[a.category]||a.category; vb = CAT[b.category]||b.category; }
      else { va = val(a, sortKey); vb = val(b, sortKey); }
      if (va === null) va = -Infinity; if (vb === null) vb = -Infinity;
      if (typeof va === 'string') return va.localeCompare(vb, 'zh') * sortDir;
      return (va - vb) * sortDir;
    });
    render();
  }

  async function init(){
    all = window.AIRCRAFT_DATA || [];
    if (!all.length) {
      try { all = await fetch('assets/data/aircraft.json').then(r => r.json()); } catch(e) { all = []; }
    }
    // populate countries
    const cs = $('#f-country');
    if (cs) {
      Object.keys(COUNTRY).forEach(k => {
        const n = all.filter(a => a.country_id === k).length;
        if (n) { const o = document.createElement('option'); o.value=k; o.textContent=COUNTRY[k]+' ('+n+')'; cs.appendChild(o); }
      });
    }
    apply();
    ['#f-q','#f-country','#f-cat'].forEach(sel => { const el=$(sel); el && el.addEventListener('input', apply); });
    $$('table.cmp th[data-sort]').forEach(th => th.addEventListener('click', () => {
      const k = th.getAttribute('data-sort');
      if (sortKey === k) sortDir *= -1; else { sortKey = k; sortDir = 1; }
      apply();
    }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
