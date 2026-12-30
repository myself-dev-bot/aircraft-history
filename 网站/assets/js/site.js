/* 战机发展史 · 站点交互 */
(function(){
  const root = document.body.getAttribute('data-root') || '';
  const $ = (s, el) => (el||document).querySelector(s);
  const $$ = (s, el) => Array.from((el||document).querySelectorAll(s));

  // 移动端菜单
  const menuBtn = $('.menu-btn'), nav = $('.nav');
  if (menuBtn && nav) menuBtn.addEventListener('click', () => nav.classList.toggle('show'));

  // 返回顶部
  const topBtn = $('.back-top');
  if (topBtn) {
    window.addEventListener('scroll', () => topBtn.classList.toggle('show', window.scrollY > 600));
    topBtn.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
  }

  // 全局搜索
  const search = $('.search'), input = search ? $('input', search) : null, box = $('.search-results', search||document);
  let aircraft = window.AIRCRAFT_DATA || null, searchTimer = null;
  async function ensureData(){
    if (aircraft) return aircraft;
    try {
      const r = await fetch(root + 'assets/data/aircraft.json');
      aircraft = await r.json();
    } catch(e) { aircraft = []; }
    return aircraft;
  }
  function esc(s){ return String(s||'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  if (input && box) {
    input.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(async () => {
        const q = input.value.trim().toLowerCase();
        if (!q) { box.classList.remove('show'); box.innerHTML=''; return; }
        const list = await ensureData();
        const hits = list.filter(a =>
          (a.name + ' ' + a.name_en + ' ' + a.country + ' ' + a.role + ' ' + (a.tags||[]).join(' ')).toLowerCase().includes(q)
        ).slice(0, 12);
        box.innerHTML = hits.length ? hits.map(a =>
          `<a href="${root}aircraft/${a.id}/index.html"><b>${esc(a.name)}</b><small>${esc(a.country)} · ${esc(a.role)}</small></a>`
        ).join('') : '<a><small>没有匹配型号</small></a>';
        box.classList.add('show');
      }, 120);
    });
    document.addEventListener('click', e => { if (!search.contains(e.target)) box.classList.remove('show'); });
    input.addEventListener('keydown', e => { if (e.key === 'Escape') { box.classList.remove('show'); input.blur(); } });
  }

  // 灯箱
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = '<button class="lb-prev" aria-label="上一张">‹</button><img alt=""><div class="lb-cap"></div><button class="lb-next" aria-label="下一张">›</button><button class="lb-close" aria-label="关闭">×</button>';
  document.body.appendChild(lb);
  const lbImg = $('img', lb), lbCap = $('.lb-cap', lb);
  let items = [], idx = 0;
  function collect(){ items = $$('[data-lightbox]'); }
  function show(i){
    if (!items.length) return;
    idx = (i + items.length) % items.length;
    const el = items[idx];
    lbImg.src = el.getAttribute('data-src') || el.getAttribute('src');
    lbCap.textContent = el.getAttribute('data-caption') || el.getAttribute('alt') || '';
    lb.classList.add('show');
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-lightbox]');
    if (el) { collect(); show(items.indexOf(el)); }
  });
  $('.lb-close', lb).addEventListener('click', () => lb.classList.remove('show'));
  $('.lb-prev', lb).addEventListener('click', () => show(idx - 1));
  $('.lb-next', lb).addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('show'); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('show')) return;
    if (e.key === 'Escape') lb.classList.remove('show');
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  // 时间线滚动按钮
  $$('[data-scroll]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = $(btn.getAttribute('data-scroll'));
      if (target) target.scrollBy({left: btn.getAttribute('data-dir') === 'left' ? -340 : 340, behavior:'smooth'});
    });
  });

  // 图库筛选
  const filterBtns = $$('[data-filter]');
  if (filterBtns.length) {
    filterBtns.forEach(btn => btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      const f = btn.getAttribute('data-filter');
      $$('[data-cat]').forEach(el => { el.style.display = (f === 'all' || el.getAttribute('data-cat') === f) ? '' : 'none'; });
    }));
  }
})();
