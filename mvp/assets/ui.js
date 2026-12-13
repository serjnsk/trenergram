/* ============================================================
   Тренерграм · mvp-strava · оболочка рабочего пространства
   (навигация, топбар, модалки, тосты, графики) для страниц,
   которых нет в showcase/01-strava: index, clients, client,
   calendar, programs, exercises, templates, brand, sitemap.

   Конструктор (constructor.html) в свою логику не пускает —
   он работает на assets/trainer.js как есть, без изменений.
   Здесь тот же визуальный язык (base-trainer.css + тема),
   просто обобщённый под initShell(cfg) — как в mvp/assets/ui.js.
   ============================================================ */
const $  = (s,r=document) => r.querySelector(s);
const $$ = (s,r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const el = h => { const t=document.createElement('template'); t.innerHTML=h.trim(); return t.content.firstElementChild };
const initials = e => (e.en||e.ru||'').split(/[\s-]/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const age = born => { const b=D(born), t=D(TODAY); let a=t.getFullYear()-b.getFullYear();
  if(t.getMonth()<b.getMonth()||(t.getMonth()===b.getMonth()&&t.getDate()<b.getDate())) a--; return a };
const plural = (n,a,b,c) => { const x=Math.abs(n)%100, y=x%10;
  return x>10&&x<20?c:y===1?a:y>1&&y<5?b:c };
function yearsSince(date){
  const y = daysBetween(date, TODAY)/365.25;
  if(y<1){ const n=Math.max(1,Math.round(daysBetween(date,TODAY)/30)); return n+' '+plural(n,'месяц','месяца','месяцев') }
  const n=Math.floor(y); return n+' '+plural(n,'год','года','лет');
}
const humanDate = s => { const d=D(s); return d.getDate()+' '+MONTHS[d.getMonth()] };
function ago(date){
  if(!date) return '—';
  const n = daysBetween(date, TODAY);
  return n===0?'сегодня':n===1?'вчера':n+' '+plural(n,'день','дня','дней')+' назад';
}

/* Тот же символьный набор, что в trainer.js — чтобы иконка «Клиенты»
   или «Календарь» выглядела одинаково, с какой бы страницы её ни открыли. */
const ICON = {
 cup:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8v5a4 4 0 0 1-8 0z"/><path d="M6 5H3.5v1.2A2.8 2.8 0 0 0 6.3 9M14 5h2.5v1.2A2.8 2.8 0 0 1 13.7 9M10 12v3M6.5 17.5h7M7.5 17.5c0-1.4 1.1-2.5 2.5-2.5s2.5 1.1 2.5 2.5"/></svg>',
 dash:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor"><rect x="2.5" y="2.5" width="6.5" height="6.5" rx="1.6"/><rect x="11" y="2.5" width="6.5" height="4" rx="1.6"/><rect x="11" y="8.5" width="6.5" height="9" rx="1.6"/><rect x="2.5" y="11" width="6.5" height="6.5" rx="1.6"/></svg>',
 users:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor"><circle cx="8" cy="6.5" r="3"/><path d="M2.5 17c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M14 4.2a3 3 0 0 1 0 5.6M15.5 12.6c1.6.7 2.8 2.3 2.8 4.4"/></svg>',
 grp:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="6.2" r="2.6"/><path d="M5 16.5c0-2.9 2.2-5 5-5s5 2.1 5 5"/><circle cx="4.2" cy="8.2" r="1.9"/><path d="M1.5 15.5c0-1.9 1-3.3 2.6-3.8"/><circle cx="15.8" cy="8.2" r="1.9"/><path d="M18.5 15.5c0-1.9-1-3.3-2.6-3.8"/></svg>',
 cal:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor"><rect x="2.5" y="4" width="15" height="13.5" rx="2"/><path d="M2.5 8h15M6.5 2.5v3M13.5 2.5v3"/></svg>',
 prog:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor"><rect x="2.5" y="2.5" width="15" height="15" rx="2.5"/><path d="M6 7h8M6 10h8M6 13h4.5"/></svg>',
 build:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor"><path d="M3 4.5h6M3 10h14M3 15.5h9"/><circle cx="13.5" cy="4.5" r="2"/><circle cx="15" cy="15.5" r="2"/></svg>',
 dumb:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor"><path d="M4.5 7v6M2.5 8.5v3M15.5 7v6M17.5 8.5v3M6 10h8"/></svg>',
 tpl:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor"><path d="M2.5 5.5A2 2 0 0 1 4.5 3.5h3l1.5 2h6.5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-9z"/></svg>',
 brand:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor"><circle cx="10" cy="10" r="7.5"/><circle cx="10" cy="10" r="3"/></svg>',
 map:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor"><path d="M2.5 5.5 7 3.5l6 2 4.5-2v11l-4.5 2-6-2-4.5 2v-11z"/><path d="M7 3.5v11M13 5.5v11"/></svg>',
 plus:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 3.5v9M3.5 8h9"/></svg>',
 back:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M13 8H3M7 4 3 8l4 4"/></svg>',
 arr:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
 copy:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>',
 grip:'<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="6" cy="4" r="1.1"/><circle cx="10" cy="4" r="1.1"/><circle cx="6" cy="8" r="1.1"/><circle cx="10" cy="8" r="1.1"/><circle cx="6" cy="12" r="1.1"/><circle cx="10" cy="12" r="1.1"/></svg>',
 x:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>',
 chat:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 7.6a5.2 5.2 0 0 1-7.4 4.7L2.5 13.2l1-3.6A5.2 5.2 0 1 1 13.5 7.6z"/></svg>',
 folder:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M1.8 4.2a1.4 1.4 0 0 1 1.4-1.4h2.4l1.2 1.6h5.4a1.4 1.4 0 0 1 1.4 1.4v6a1.4 1.4 0 0 1-1.4 1.4H3.2a1.4 1.4 0 0 1-1.4-1.4v-7.6z"/></svg>',
 star:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3.5 2.8h9v10.4L8 10.2l-4.5 3V2.8z"/></svg>',
 clock:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="5.8"/><path d="M8 4.8V8l2.2 1.4"/></svg>',
 wallet:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2" y="4" width="12" height="9" rx="1.8"/><path d="M2 6.5h12M10.5 10h1.5"/></svg>',
 chk:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3.5 8.5 6.5 11.5 12.5 5"/></svg>',
 search:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg>',
};

/* LOGO живёт в assets/nav.js — общий для обеих оболочек. */


/* Меню вынесено в assets/nav.js — общий конфиг для всех страниц. *//* renderNav живёт в assets/nav.js — общий для обеих оболочек. */


/* ─── шапка ───
   Одинакова на всех страницах и несёт ровно одно — главное действие тренера.
   Крошки и заголовок живут в рабочей зоне (renderHead): в шапке они делали
   её разной на каждом экране и отрывали название от содержимого. */
/* Название страницы живёт в шапке: один шрифт на всех страницах. Берётся из
   cfg.title, из paneHead (setTopTitle) или из <title> документа. */
let PT = null;
function setTopTitle(title, count){
  PT = {title, count};
  const h = document.getElementById('ptitle');
  if(h) h.innerHTML = esc(title) + (count != null ? `<span class="cnt">${count}</span>` : '');
}
/* Пробный период — в шапке на каждой странице, пока он идёт: тариф меняют в профиле.
   Так же — отменённая подписка: до какого числа доступ, по нажатию — возобновить. */
function trialPill(){
  const sub = subNow();
  if(SUBRO) return `<a class="trial end" href="profile.html#billing" title="Продлить подписку">Только просмотр · продлить</a>`;   /* закончилась: плашка в закреплённой шапке + полоса под ней (nav.js) */
  if(sub.canceled && !sub.trial) return `<a class="trial" href="profile.html#billing" title="Возобновить подписку">Подписка отменена · доступ до ${humanDate(sub.until)}</a>`;
  if(!NEWTR || !sub.trial) return '';
  const n = Math.max(0, daysBetween(TODAY, subNow().until));
  return `<a class="trial" href="profile.html#billing" title="Выбрать тариф">Пробный период · ${n === 0 ? 'последний день' : 'осталось ' + n + ' ' + plural(n, 'день', 'дня', 'дней')}</a>`;
}
function renderTop(cfg){
  const t = (cfg && cfg.title) ? {title:cfg.title, count:cfg.count} : (PT || {title: document.title.split(' · ')[0]});
  $('#topbar').innerHTML = `
    <h1 class="ptitle" id="ptitle">${esc(t.title)}${t.count != null ? `<span class="cnt">${t.count}</span>` : ''}</h1>
    <span class="sp"></span>
    ${trialPill()}
    ${topButton()}`;
  bindTopButton();
}

/* ─── заголовок рабочей зоны ───
   cfg.crumb = [{n,h}...] (последний — текущая страница, без ссылки)
   либо cfg.title. cfg.actions — действия страницы, они тоже здесь, а не в шапке. */
function renderHead(cfg){
  const head = $('#pagehead'); if(!head) return;
  const crumb = cfg.crumb || [];
  const title = cfg.title || (crumb.length ? crumb[crumb.length-1].n : '');
  head.innerHTML = `
    ${crumb.length > 1 ? `<nav class="crumb">${crumb.slice(0,-1).map(c=>
      `<a href="${c.h}">${esc(c.n)}</a><span class="sep">/</span>`).join('')}</nav>` : ''}
    ${cfg.sub || cfg.actions ? `<div class="ph-row">
      ${cfg.sub?`<span class="ph-sub">${esc(cfg.sub)}</span>`:''}
      <span class="sp"></span>
      ${cfg.actions||''}
    </div>` : ''}`;
}

function initShell(cfg){
  onbTouch();
  renderNav(cfg.page);
  renderTop(cfg);
  renderHead(cfg);
}

/* ─── тосты и модалки (те же классы, что у шторки назначения в конструкторе) ─── */
function toast(msg){
  const t = el(`<div class="toast"><span>${esc(msg)}</span></div>`);
  document.body.appendChild(t);
  requestAnimationFrame(()=>t.classList.add('on'));
  setTimeout(()=>{ t.classList.remove('on'); setTimeout(()=>t.remove(),200) }, 2400);
}
function openModal({title, body, foot, wide}){
  $('#ov').innerHTML = `<div class="md${wide?' wmd':''}">
    <div class="mdh"><span class="dot"></span><h2>${esc(title)}</h2><button class="cls" data-close>✕</button></div>
    <div class="mdb">${body}</div>
    ${foot?`<div class="mdf">${foot}</div>`:''}
  </div>`;
  $('#ov').classList.add('on');
}
const closeModal = () => $('#ov')?.classList.remove('on');

/* ─── графики (PRO-6) ─── */
function sparkline(vals, w=64, h=20, color='var(--acc)'){
  if(!vals || vals.length<2) return '';
  const min=Math.min(...vals), max=Math.max(...vals), sp=max-min||1;
  const pts = vals.map((v,i)=>[i/(vals.length-1)*w, h-2-(v-min)/sp*(h-4)]);
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">
    <polyline points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}"
      stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${pts[pts.length-1][0].toFixed(1)}" cy="${pts[pts.length-1][1].toFixed(1)}" r="2" fill="${color}"/></svg>`;
}
function lineChart(series, unit='кг'){
  const W=640, H=190, PL=44, PR=16, PT=18, PB=26;
  if(!series || series.length<2) return `<div style="padding:26px;text-align:center;color:var(--tx3);font-size:13px">Недостаточно данных для графика</div>`;
  const vals = series.map(s=>s[1]);
  const min = Math.min(...vals), max = Math.max(...vals);
  const lo = min - (max-min||10)*.35, hi = max + (max-min||10)*.2;
  const x = i => PL + i/(series.length-1)*(W-PL-PR);
  const y = v => PT + (1-(v-lo)/(hi-lo))*(H-PT-PB);
  const ticks = [lo+(hi-lo)*.15, (lo+hi)/2, hi-(hi-lo)*.08].map(v=>Math.round(v/2.5)*2.5);
  const pts = series.map((s,i)=>[x(i), y(s[1])]);
  const path = pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const area = path+` L${pts[pts.length-1][0].toFixed(1)} ${H-PB} L${pts[0][0].toFixed(1)} ${H-PB} Z`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
    <defs><linearGradient id="lg1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--acc)" stop-opacity=".16"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/>
    </linearGradient></defs>
    ${ticks.map(t=>`<line x1="${PL}" y1="${y(t).toFixed(1)}" x2="${W-PR}" y2="${y(t).toFixed(1)}" stroke="var(--line)"/>
      <text class="yl" x="${PL-8}" y="${(y(t)+3).toFixed(1)}" text-anchor="end">${fmtNum(t)}</text>`).join('')}
    <path d="${area}" fill="url(#lg1)"/>
    <path d="${path}" fill="none" stroke="var(--acc)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    ${pts.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i===pts.length-1?4:3}"
        fill="${i===pts.length-1?'var(--acc)':'var(--bg)'}" stroke="var(--acc)" stroke-width="1.6"/>`).join('')}
    ${series.map((s,i)=>`<text class="yl" x="${x(i).toFixed(1)}" y="${H-8}" text-anchor="middle">${dm(s[0])}</text>`).join('')}
    <text class="yl" x="${x(series.length-1).toFixed(1)}" y="${(y(series[series.length-1][1])-11).toFixed(1)}"
      text-anchor="middle" fill="var(--acc)" style="font-size:13px;font-weight:700">${fmtNum(series[series.length-1][1])} ${unit}</text>
  </svg>`;
}

document.addEventListener('click', e=>{
  if(e.target.closest('[data-close]') || e.target===$('#ov')) closeModal();
});
document.addEventListener('keydown', e=>{
  if(e.key==='Escape') closeModal();
  if(e.key==='/' && !/input|textarea/i.test(e.target.tagName)){ const q=$('#q'); if(q){ e.preventDefault(); q.focus() } }
});

/* ═══════════ ОБЩАЯ ВИТРИНА БИБЛИОТЕК (TPL) ═══════════
   Блоки, тренировки, недели и программы показываются одинаково — различаются
   только содержимым карточки. Раньше это была одна страница «Шаблоны» с
   переключателем уровней; теперь уровни развели по разделам меню, но витрина
   обязана остаться одной, иначе четыре базы разъедутся по поведению.

   В каждой базе рядом лежит своё и общее (как у упражнений, EX-2):
   личное помечено чипом и всегда выше, внутри личного — новое первым. */
const LIB = { q:'', own:false, folder:'Все', type:'all' };

const libSort = (a,b) =>
  a.own !== b.own ? (a.own ? -1 : 1)                       /* своё выше общего */
  : a.own ? (b.at||'').localeCompare(a.at||'')             /* новее выше */
  : (b.used||0)-(a.used||0);

function libLines(t){
  if(t.lvl==='блок'){
    /* Блок текстом лежит в базе как написан — строками, без разбора. */
    if(isTextBlock(t)) return textLines(t.text).map(l=>`<span>${esc(l)}</span>`).join('');
    return (t.items||[]).map(x=> x[0] === SS_TAG ? `<span class="ssl">${esc(ssLabel({rounds:+x[1]||3, rest:x[2]||''}))}</span>`
      : x[0] === TXT_TAG ? `<span class="${x[5]?'sub':''}">${esc(x[1]||'')}</span>`
      : x[0] === CH_TAG ? `<span class="${x[5]?'sub':''}">${esc(chainText(tplLine(x)))}</span>`
      : `<span class="${x[5]?'sub':''}">${esc((byId(x[0])||{}).ru || x[0])}${x[1]?' · '+esc(x[1]):''}</span>`).join('');
  }
  if(t.lvl==='тренировка')
    return (t.blocks||[]).map(id=>`<span>${esc((tplById(id)||{}).title || id)}</span>`).join('');
  if(t.lvl==='программа'){
    const q = (t.seq||[]).map(id=>id ? (tplById(id)||{}).title || id : 'отдых');
    return `<span>${esc(t.goal||'')}</span>`
      + `<span>цикл: ${esc(q.join(' → '))}</span>`;
  }
  return '';
}

/* Столбцы зависят от уровня: у блока — папка и состав, у тренировки —
   блоки, у программы — длина и цикл. Общее у всех — название, «своё/общая»
   и частота использования: по ней тренер и выбирает. */
function libCols(level){
  const nameCol = {k:'title', n:'Название', sort:byStr('title'), cell:t=>
    `<div class="cellname"><div style="min-width:0">
       <div class="n">${esc(t.title)}</div>
       <div class="sub">${libLines(t).replace(/<\/span><span[^>]*>/g,' · ').replace(/<\/?span[^>]*>/g,'')}</div>
     </div></div>`};
  const ownCol = {k:'own', n:'Источник', w:'110px', sort:byNum(t=>t.own?0:1), cell:t=>
    t.own ? `<span class="chip ok">своё</span>` : `<span class="chip ghost">общая</span>`};
  const usedCol = {k:'used', n:'Исп.', w:'70px', r:true, num:true, sort:byNum(t=>t.used),
    cell:t=>t.used ? t.used+'×' : '—'};
  if(level==='блок') return [nameCol,
    {k:'kind', n:'Тип', w:'200px', sort:(a,b)=>blockTypeLabel(a).localeCompare(blockTypeLabel(b),'ru'),
      cell:t=>t.kind ? esc(blockTypeLabel(t)) : '<span style="color:var(--tx3)">—</span>'},
    {k:'folder', n:'Папка', w:'140px', sort:byStr('folder'), cell:t=>esc(t.folder||'—')},
    {k:'n', n:'Упр.', w:'70px', r:true, num:true, sort:byNum(t=>tplStats(t).n),
      cell:t=>tplStats(t).n},
    ownCol, usedCol];
  if(level==='тренировка') return [nameCol,
    {k:'blocks', n:'Блоков', w:'80px', r:true, num:true, sort:byNum(t=>tplStats(t).blocks),
      cell:t=>tplStats(t).blocks},
    {k:'n', n:'Упр.', w:'70px', r:true, num:true, sort:byNum(t=>tplStats(t).n),
      cell:t=>tplStats(t).n},
    ownCol, usedCol];
  return [nameCol,
    {k:'days', n:'Дней', w:'80px', r:true, num:true, sort:byNum(t=>t.days), cell:t=>t.days},
    {k:'cycle', n:'Цикл', w:'80px', r:true, num:true, sort:byNum(t=>tplStats(t).cycle),
      cell:t=>tplStats(t).cycle},
    {k:'wo', n:'Трен.', w:'75px', r:true, num:true, sort:byNum(t=>tplStats(t).workouts),
      cell:t=>tplStats(t).workouts},
    ownCol, usedCol];
}

/* ═══════════ ОБЩИЙ КАРКАС СПИСКОВ ═══════════
   Карточка во всю рабочую зону, шапка с поиском и фильтрами липкая. Правой
   панели у списков нет: строка ведёт на страницу элемента или клиента. */
const paneHead = (title, count, controls) => { setTopTitle(title, count); return `
  <div class="pane-h">
    ${controls || ''}
  </div>` };

/* Поиск, фильтры, сортировка и прокрутка списка переживают уход на страницу
   элемента: вернулись — список там же, где его оставили. */
const listKey = page => 'tg.list.' + page;
function listSave(page, st){ try{ sessionStorage.setItem(listKey(page), JSON.stringify({st, sort:TSORT, y:scrollY})) }catch(_){} }
/* Браузер после загрузки сам ставит прокрутку в начало — возвращаем её и после load. */
function listScroll(y){ if(!y) return; const go = () => scrollTo(0, y); requestAnimationFrame(go); addEventListener('load', go, {once:true}) }
function listLoad(page, st){
  try{ const r = JSON.parse(sessionStorage.getItem(listKey(page)) || 'null'); if(!r) return 0;
       Object.assign(st, r.st || {}); Object.assign(TSORT, r.sort || {}); return r.y || 0 }catch(_){ return 0 }
}
/* Список базы во всю ширину, без правой панели: клик по строке открывает
   страницу элемента, там его смотрят и правят (TPL-2).
   cfg: {level, page, title, ph, add, newHref} */
function renderLib(cfg){
  const level = cfg.level;
  TPL.filter(t=>t.lvl==='блок').forEach(normFmt);     /* формат из названия — в тип, название чистое */
  const all = tplLive(level);
  const withFolders = level==='блок';
  const list = all.filter(t=>{
    if(LIB.own && !t.own) return false;
    if(withFolders && LIB.folder!=='Все' && t.folder!==LIB.folder) return false;
    if(withFolders && LIB.type!=='all' && (t.kind || 'none') !== LIB.type) return false;
    if(LIB.q && norm(t.title).indexOf(norm(LIB.q))<0) return false;
    return true;
  }).sort(libSort);

  const cols = libCols(level);
  $('#page').innerHTML = paneHead(cfg.title, all.length, `
      <label class="search" style="width:260px">${ICON.search}<input id="q" placeholder="${esc(cfg.ph)}" value="${esc(LIB.q)}"></label>
      ${withFolders ? `<select class="inp" id="folder" style="width:160px">${['Все',...TPL_FOLDERS].map(f=>`<option value="${esc(f)}" ${LIB.folder===f?'selected':''}>${f==='Все'?'Все папки':esc(f)}</option>`).join('')}</select>
        <select class="inp" id="btype" style="width:160px">${[['all','Все типы'], ...BLOCK_TYPES.map(t=>[t.k||'none', t.k ? t.n : 'Без типа'])].map(([v,n])=>`<option value="${v}" ${LIB.type===v?'selected':''}>${esc(n)}</option>`).join('')}</select>` : ''}
      <label class="chk"><input type="checkbox" id="own" ${LIB.own?'checked':''}> Только свои</label>
      <span class="sp"></span>
      <a class="btn" id="btnAdd" href="${cfg.newHref}">${ICON.plus} ${esc(cfg.add)}</a>`)
    + (list.length ? dataTable('lib-'+level, cols, list)
       : `<div class="empty"><div class="t">Ничего не нашли</div><div class="d">Измените поиск или фильтр</div></div>`);

  const fs = $('#folder'); if(fs) fs.onchange=e=>{ LIB.folder=e.target.value; renderLib(cfg) };
  const ts = $('#btype'); if(ts) ts.onchange=e=>{ LIB.type=e.target.value; renderLib(cfg) };
  $('#own').onchange=e=>{ LIB.own=e.target.checked; renderLib(cfg) };
  $('#q').oninput=e=>{ LIB.q=e.target.value; renderLib(cfg) };
  $('#btnAdd').onclick=()=>listSave(cfg.page, LIB);
  bindTable('lib-'+level, ()=>renderLib(cfg), id=>{ listSave(cfg.page, LIB); location.href = elHref(tplById(id)) });
  const qEl=$('#q'); if(qEl){ qEl.focus({preventScroll:true}); qEl.setSelectionRange(LIB.q.length,LIB.q.length) }
}
function initLib(cfg){
  const y = listLoad(cfg.page, LIB);
  renderLib(cfg);
  initShell({page:cfg.page});
  listScroll(y);
}

/* ═══════════ ТАЙМЛАЙН ДНЯ — общий для дашборда и дня календаря ═══════════
   Строка — занятие, а не клиент (см. sessionsOn в data.js). Держим в одном
   месте: экран дня в календаре показывает ровно то же, что дашборд, и
   расхождение между ними было бы багом, а не вариантом. */
/* date нужна ссылкам: конструктор открывается на клиента и дату (?client=&date=).
   У группового занятия программа одна на всех — ведём на первого атлета. */
function timelineHTML(ses, gaps, date){
  if(!ses.length && !gaps) return `<div class="empty"><div class="t">Занятий нет</div></div>`;
  const rows = ses.map((s,i)=>{
    const prev = ses[i-1];
    /* Маркер «сейчас» вставляется между занятиями, а не поверх шкалы:
       равномерной временной оси тут нет, строки идут подряд. */
    const nowHere = hhmm(s.time) >= hhmm(NOW) && (!prev || hhmm(prev.time) < hhmm(NOW));
    const p = program(s.pid);
    const many = s.who.length > 3;
    return `${nowHere?nowRow():''}
      <a class="r ${s.state}" href="constructor.html?client=${s.who[0].id}&date=${date||TODAY}">
        <span class="tm">${s.time}</span>
        <span class="sp"><span class="dot"></span></span>
        <span class="bd">
          <span class="t">${esc(s.title)}</span>
          <span class="sub">
            <span>${esc(p?p.title:'')}</span>${s.draft?`<span class="chip warn">черновик</span>`:''}
            ${s.state==='done'?`<span class="chip ok">Результаты записаны</span>`
              :s.state==='nores'?`<span class="chip warn">${s.done?`${s.done} из ${s.who.length} записали`:'Без результата'}</span>`
              :`<span class="chip">${s.who.length} ${plural(s.who.length,'атлет','атлета','атлетов')}</span>`}
          </span>
          <span class="who">
            <span class="stack">${s.who.slice(0,many?4:3).map(c=>`<span class="av s" title="${esc(c.n)}">${esc(c.ini)}</span>`).join('')}</span>
            <span class="nm">${many ? `${s.who.length} ${plural(s.who.length,'атлет','атлета','атлетов')}` : s.who.map(c=>esc(c.n)).join(', ')}</span>
          </span>
        </span>
      </a>`;
  }).join('');
  const tail = ses.length && hhmm(NOW) > hhmm(ses[ses.length-1].time) ? nowRow() : '';
  /* Несоставленное — тоже строка дня: пустой день и «программа кончилась»
     обязаны выглядеть по-разному, иначе дырку не видно (NFR-4). */
  const gap = gaps ? `<a class="r gap" href="constructor.html">
      <span class="tm">—</span>
      <span class="sp"><span class="dot"></span></span>
      <span class="bd">
        <span class="t">Не составлено</span>
        <span class="sub"><span>${gaps} ${plural(gaps,'атлет ждёт','атлета ждут','атлетов ждут')} тренировку на этот день</span></span>
      </span>
    </a>` : '';
  return `<div class="tl">${rows}${tail}${gap}</div>`;
}
const nowRow = () => `<div class="now"><span class="tm">${NOW}</span><span class="sp"><i></i></span><span class="ln"></span></div>`;

/* Семь дней недели, в которую попадает сегодня — для «Недели одним взглядом». */
const weekDays = (anchor=TODAY) => {
  const start = addDays(anchor, -dowMon(anchor));
  return Array.from({length:7},(_,i)=>addDays(start,i));
};


/* ═══════════ ТАБЛИЦА СО СОРТИРОВКОЙ — одна на все списки ═══════════
   cols: [{k, n, w, r, sort(a,b), cell(row)}]. Состояние сортировки живёт в
   TSORT по идентификатору таблицы: при перерисовке порядок не сбрасывается,
   иначе сортировать было бы бессмысленно — любой фильтр обнулял бы её. */
const TSORT = {};
function dataTable(id, cols, rows){
  const st = TSORT[id] ||= {k:null, dir:1};
  const col = cols.find(c=>c.k===st.k);
  const list = col && col.sort ? [...rows].sort((a,b)=>col.sort(a,b)*st.dir) : rows;
  return `<div class="tblwrap"><table class="tbl" data-tbl="${id}"><thead><tr>
    ${cols.map(c=>`<th class="${c.r?'r ':''}${c.sort?'srt ':''}${st.k===c.k?(st.dir>0?'up':'dn'):''}"
      ${c.sort?`data-sort="${esc(c.k)}"`:''}${c.w?` style="width:${c.w}"`:''}>${esc(c.n)}</th>`).join('')}
  </tr></thead><tbody>
    ${list.map(r=>`<tr class="click" data-row="${esc(r.id)}">
      ${cols.map(c=>`<td class="${c.r?'r ':''}${c.num?'num':''}">${c.cell(r)}</td>`).join('')}
    </tr>`).join('')}
  </tbody></table></div>`;
}
function bindTable(id, redraw, onRow){
  $$(`[data-tbl="${id}"] th[data-sort]`).forEach(th=>th.onclick=()=>{
    const st = TSORT[id];
    if(st.k === th.dataset.sort) st.dir = -st.dir; else { st.k = th.dataset.sort; st.dir = 1 }
    redraw();
  });
  if(onRow) $$(`[data-tbl="${id}"] tr[data-row]`).forEach(tr=>tr.onclick=()=>onRow(tr.dataset.row));
}
const byStr = k => (a,b) => String(a[k]||'').localeCompare(String(b[k]||''));
const byNum = f => (a,b) => (f(a)||0) - (f(b)||0);

/* ═══════════ ЛЕНТА СОБЫТИЙ — общая для дашборда и карточки клиента ═══════════ */
/* Вопросы клиентов — ветки блоков, где последнее слово за клиентом (см. talkOf в data.js). */
const unread = () => talkKeys().filter(talkWaits).map(key => ({key, c: client(blkParse(key).cid)})).filter(x => x.c);
/* Ветки с вопросами за две недели: ждущие ответа и отвеченные. Отвеченный вопрос
   из ленты не пропадает — остаётся с пометкой и ссылкой на тренировку. */
function talkEvents(){
  const out = [];
  talkKeys().forEach(key => { const p = blkParse(key), c = p && client(p.cid), t = talkOf(key);
    const qi = t.map(m => m.who).lastIndexOf('client'); if(!c || qi < 0 || t[qi].d < addDays(TODAY, -14)) return;
    const b = cliDay(c.id, p.date).blocks[p.bi], wait = qi === t.length - 1, ans = wait ? null : t[t.length - 1];
    out.push({t: wait ? 'q' : 'qa', d: t[qi].d, c, key, title: c.n + (b ? ' · ' + blockName(b) : ''), sub: b ? blockName(b) : null,
      tx: esc(t[qi].text) + (ans ? `<span class="fans">Вы: ${esc(ans.text)}</span>` : ''),
      act: wait ? 'Ответить' : 'Открыть тренировку', href: workoutHref(c.id, p.date, p.bi)}) });
  return out;
}
const idle = () => CLIENTS.filter(c=>c.prog && c.last && daysBetween(c.last,TODAY)>=3);
const noProg = () => CLIENTS.filter(c=>!c.prog);
const TYPES = {q:'Вопросы', qa:'Отвеченные', pr:'Рекорды', miss:'Пропуски', prog:'Программы', fee:'Оплата', new:'Новые клиенты', start:'Первые шаги', done:'Результаты', pay:'Подписка'};
const TICON = {pr:ICON.star, q:ICON.chat, qa:ICON.chat, miss:ICON.clock, prog:ICON.prog, fee:ICON.wallet, new:ICON.users, start:ICON.chk, done:ICON.chk, pay:ICON.folder};

/* Лента: всё, что изменилось и на что стоит отреагировать, — по дням. */
function events(cid){
  const ev = [];
  CLIENTS.forEach(c=>{ if(c.pr && daysBetween(c.pr.at,TODAY)<=14) ev.push({t:'pr', d:c.pr.at, c, title:c.n, tx:`Новый рекорд: ${esc(PMNAMES[c.pr.ex]||c.pr.ex)} ${c.pr.v} кг (было ${c.pr.prev})`, act:'Пересчитать проценты', href:'client.html?id='+c.id}) });
  talkEvents().forEach(e => ev.push(e));
  idle().forEach(c=>ev.push({t:'miss', d:c.last, c, title:c.n, tx:`Не появлялся ${ago(c.last)} — серия прервана`, act:'Открыть профиль', href:'client.html?id='+c.id}));
  composeQueue().filter(x=>x.runway<=7).forEach(x=>{
    /* Группа в очереди — одной строкой: писать нужно ей, а не каждому участнику. */
    const G = grpByProg(x.p.id), c = G || client(x.p.clients[0]); if(!c) return;
    const who = G ? `участники группы (${G.members.length}) без тренировок` : 'клиент без тренировок';
    const lbl = x.runway<0 ? `Программа «${x.p.title}» кончилась ${-x.runway} ${plural(-x.runway,'день','дня','дней')} назад — ${who}` : x.runway===0 ? `Сегодня последняя написанная тренировка «${x.p.title}»` : `Написанные тренировки «${x.p.title}» кончаются через ${x.runway} ${plural(x.runway,'день','дня','дней')}`;
    ev.push({t:'prog', d: x.runway<0 ? x.lastDay : TODAY, c, title: G ? 'Группа «' + G.n + '»' : c.n, tx:lbl, act:'Составить', href:`constructor.html?${subjQ(c.id)}&date=${addDays(x.lastDay,1)}`}) });
  /* Оплата занятий (PAY-9): за день до конца, в последний день и когда доступ закрыт.
     Пушей в MVP нет — тренер узнаёт об этом из ленты. */
  CLIENTS.forEach(c=>{ const st = feeState(c), sum = c.feeAmt ? ' · ' + rubs(c.feeAmt) : '';
    const tx = {tomorrow:'Оплата заканчивается завтра' + sum, today:'Сегодня последний оплаченный день' + sum + '. С завтра новые тренировки клиенту закроются',
      closed:'Оплата закончилась ' + humanDate(c.paidUntil) + ' — новые тренировки клиенту закрыты' + sum}[st];
    if(tx) ev.push({t:'fee', d: st === 'closed' ? addDays(c.paidUntil, 1) : TODAY, c, fee:c.id, title:c.n, tx, act:'Получил оплату', href:'client.html?id='+c.id+'#pay'}) });
  noProg().slice(0,3).forEach((c,i)=>ev.push({t:'new', d:addDays(TODAY,-i), c, title:c.n, tx:'Пришёл по вашей ссылке, программа не назначена', act:'Назначить программу', href:'client.html?id='+c.id}));
  /* Клиент прошёл первые шаги в приложении и получил достижение «Курс молодого бойца» — повод поздравить.
     Отметку пишет клиентское приложение (STATE.steps), у демо-клиента — в данных. */
  CLIENTS.forEach(c=>{ const s = (STATE.steps || {})[c.id] || c.steps; if(s && daysBetween(s.d,TODAY)<=14)
    ev.push({t:'start', d:s.d, c, title:c.n, tx:(c.sex==='ж' ? 'Прошла' : 'Прошёл') + ' первые шаги в приложении и получил' + (c.sex==='ж' ? 'а' : '') + ' достижение «Курс молодого бойца»: рекорды, замеры, фото профиля и первая тренировка', act:'Открыть профиль', href:'client.html?id='+c.id}) });
  /* «Первая тренировка», «Первый рекорд», «Первый замер» — то же: клиент сам завершил первую тренировку
     или внёс первый рекорд, замер (STATE.ach). */
  CLIENTS.forEach(c=>{ const a = (STATE.ach || {})[c.id] || {}, she = c.sex==='ж';
    [['wk',['Завершил','Завершила'],'первую тренировку','Первая тренировка'], ['pr',['Внёс','Внесла'],'первый рекорд','Первый рекорд'],
     ['meas',['Внёс','Внесла'],'первый замер','Первый замер']].forEach(([k, v, w, n])=>{ if(a[k] && daysBetween(a[k],TODAY)<=14)
      ev.push({t:'start', d:a[k], c, title:c.n, tx:v[she ? 1 : 0] + ` ${w} в приложении и получил` + (she ? 'а' : '') + ` достижение «${n}»`, act:'Открыть профиль', href:'client.html?id='+c.id}) }) });
  /* Серия клиента прервалась — пишет клиентское приложение, когда показало клиенту
     «Серия прервалась» (STATE.stkLost). Повод написать клиенту, пока он не бросил. */
  CLIENTS.forEach(c=>{ const l = (STATE.stkLost || {})[c.id]; if(l && daysBetween(l.at,TODAY)<=14)
    ev.push({t:'miss', d:l.at, c, title:c.n, tx:`Серия прервалась: было ${l.n} ${plural(l.n,'тренировка','тренировки','тренировок')} подряд, пропущена тренировка ${humanDate(l.d)}`, act:'Открыть профиль', href:'client.html?id='+c.id}) });
  CLIENTS.filter(c=>c.prog && c.last===TODAY).slice(0,4).forEach(c=>ev.push({t:'done', d:TODAY, c, title:c.n, tx:'Записал результаты сегодняшней тренировки', act:'Посмотреть', href:workoutHref(c.id, TODAY)}));
  /* В карточке клиента — все его выполненные тренировки за две недели, каждая ведёт в просмотр. */
  if(cid){ const c = client(cid); if(c && c.prog) for(let k = 1; k <= 14; k++){ const d = addDays(TODAY, -k), x = cliDay(cid, d);
    if(x.blocks.length && dayDoneBy(cid, d)) ev.push({t:'done', d, c, title:c.n, tx:'Тренировка «' + esc(x.title) + '» выполнена', act:'Посмотреть', href:workoutHref(cid, d)}) } }
  if(!NEWTR) ev.push({t:'pay', d:addDays(TODAY,-1), title:'Подписка продлена', tx:'3 990 ₽ списаны с карты •••• 4242 · следующий платёж через месяц', act:'Подписка', href:'profile.html#billing'});
  const order = {q:0, fee:1, prog:2, pr:3, miss:4, qa:5, new:6, start:7, done:8, pay:9};
  const list = cid ? ev.filter(e=>e.c && e.c.id===cid) : ev;
  return list.sort((a,b)=> b.d.localeCompare(a.d) || order[a.t]-order[b.t]);
}
const dayLabel = d => d===TODAY ? 'Сегодня' : d===addDays(TODAY,-1) ? 'Вчера' : humanDate(d);
const evHTML = (e, mini) => `<div class="fev t-${e.t}${mini?' mini':''}" data-key="${e.key||''}">
    <span class="ico">${e.c && !mini ? esc(e.c.ini) : TICON[e.t]}</span>
    <div class="c"><div class="h"><b>${esc(e.title)}</b><span class="tchip t-${e.t}">${TLABEL[e.t]}</span>${mini?'':`<time>${dayLabel(e.d)}</time>`}</div><div class="tx">${e.tx}</div></div>
    ${mini ? '' : e.fee ? `<button class="btn gh sm" data-fee="${e.fee}">${e.act}</button>` : `<a class="btn gh sm" href="${e.href}">${e.act}</a>`}
  </div>`;
/* Фото клиента — заглушка с randomuser.me (пол по имени), пока клиенты не грузят своё;
   не загрузилось — инициалы. */
const FEMALE_EXC = /^(Илья|Никита|Фома|Лука|Савва|Данила|Кузьма)$/;
function avaURL(c){
  const first = String(c.n).split(' ')[0], w = /[ая]$/.test(first) && !FEMALE_EXC.test(first);
  let h = 0; for(const ch of String(c.id)) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return `https://randomuser.me/api/portraits/${w ? 'women' : 'men'}/${h % 90}.jpg`;
}
const avaHTML = c => c && !c.members
  ? `<span class="ava"><img src="${avaURL(c)}" alt="" loading="lazy" onerror="this.remove()"><i>${esc(c.ini)}</i></span>`
  : `<span class="ava grp"><i>${c ? ICON.grp : ICON.folder}</i></span>`;
/* Куда ведёт клиент события: карточка клиента, группа — в список групп. */
const evWho = e => !e.c ? null : e.c.members ? 'groups.html' : 'client.html?id=' + e.c.id;

/* Лента (вариант 2): день — заголовком с линией, в событии фото и имя ссылкой на
   клиента, действие — ссылкой сразу под текстом, а не у правого края.
   Прежний вид — ?feed=old. */
const FEED_OLD = /[?&]feed=old\b/.test(location.search);
const ev2HTML = e => { const who = evWho(e), name = e.c && e.sub ? e.title.slice(0, -(' · ' + e.sub).length) : e.title;
  const fresh = e.id && FEED_NEWSET && FEED_NEWSET.has(e.id);
  return `<div class="fev2 t-${e.t}${fresh ? ' fresh' : ''}" data-key="${e.key||''}">
    ${who ? `<a class="avl" href="${who}" title="${esc(name)}">${avaHTML(e.c)}</a>` : `<span class="avl">${avaHTML(null)}</span>`}
    <div class="c">
      <div class="h">${who ? `<a class="who" href="${who}">${esc(name)}</a>` : `<b class="who">${esc(name)}</b>`}<span class="tchip t-${e.t}">${TLABEL[e.t]}</span>${fresh ? '<span class="fnewm">новое</span>' : ''}</div>
      <div class="tx">${e.sub ? `<span class="ex">${esc(e.sub)}:</span> ` : ''}${e.tx}</div>
      <div class="fa">${e.fee ? `<button class="fact" data-fee="${e.fee}">${e.act}</button>` : `<a class="fact" href="${e.href}">${e.act}</a>`}</div>
    </div>
  </div>` };
/* Новые события — те, что тренер ещё не видел на дашборде (STATE.feedSeen). Счётчик
   считается один раз при открытии страницы и сразу обнуляется на следующий визит. */
/* ─── Журнал ленты ───
   События считаются из текущих данных и пропадали, как только условие уходило
   (результат — на следующий день, рекорд — через две недели, вопрос — сменив
   тип на «отвечено»). Теперь каждое показанное событие запоминается
   (STATE.feedLog) и остаётся в ленте навсегда; у живого — свежий текст.
   Ключ стабилен: тип без «отвечено», клиент, дата, ветка или начало текста. */
const evId = e => [e.t === 'qa' ? 'q' : e.t, e.c ? e.c.id : '', e.key || String(e.tx).replace(/<[^>]+>/g, '').slice(0, 40), e.key ? '' : e.d].join('|');
const evSnap = e => ({t:e.t, d:e.d, cid:e.c ? e.c.id : null, title:e.title, sub:e.sub || null, tx:e.tx, act:e.act, href:e.href, key:e.key || null, fee:e.fee || null});
function feedEvents(cid){
  const log = STATE.feedLog ||= {}, live = events(cid), ids = new Set();
  live.forEach(e => { const id = evId(e); ids.add(id); e.id = id; log[id] = evSnap(e) });
  const old = Object.entries(log).filter(([id, x]) => !ids.has(id) && (!cid || x.cid === cid))
    .map(([id, x]) => ({...x, id, c: x.cid ? who(x.cid) : null, fee: null, act: x.fee ? 'Открыть профиль' : x.act, gone: true}));
  /* Журнал не растёт бесконечно в хранилище: держим 600 последних по дате. */
  const all = Object.entries(log); if(all.length > 600){ all.sort((a, b) => b[1].d.localeCompare(a[1].d)).slice(600).forEach(([id]) => delete log[id]) }
  saveState();
  const order = {q:0, fee:1, prog:2, pr:3, miss:4, qa:5, new:6, start:7, done:8, pay:9};
  return live.concat(old).sort((a, b) => b.d.localeCompare(a.d) || order[a.t] - order[b.t]);
}
/* Новые — те, которых не было при прошлом открытии дашборда (STATE.feedSeen).
   Множество считается один раз на загрузку страницы: пока тренер здесь,
   выделение не гаснет; при следующем заходе эти события уже не новые. */
let FEED_NEWSET = null;
function feedNewSet(){
  if(FEED_NEWSET) return FEED_NEWSET;
  const seen = new Set(STATE.feedSeen || []), ids = feedEvents().map(e => e.id);
  /* Нет отметки или она в прежнем формате (ключ из пяти частей) — первый заход: ничего не выделяем. */
  const first = !STATE.feedSeen || STATE.feedSeen.some(k => k.split('|').length === 5);
  FEED_NEWSET = new Set(first ? [] : ids.filter(id => !seen.has(id)));
  STATE.feedSeen = ids; saveState();
  return FEED_NEWSET;
}
const feedNew = () => feedNewSet().size;
function feedHTML(list, withDays=true){
  if(!list.length) return '<div class="empty"><div class="t">Тихо</div><div class="d">Новых событий нет</div></div>';
  let out='', day=null;
  const head = d => dayLabel(d) + (d===TODAY||d===addDays(TODAY,-1) ? ' · ' + humanDate(d) : '');
  if(FEED_OLD){ list.forEach(e=>{ if(withDays && e.d!==day){ day=e.d; out+=`<div class="evday">${head(e.d)}</div>` } out+=evHTML(e) }); return out }
  list.forEach(e=>{ if(e.d!==day){ if(day) out+='</div>'; day=e.d;
    out+=`<div class="evday2">${head(e.d)}</div><div class="evgrp">` } out+=ev2HTML(e) });
  return out + '</div>';
}

const TLABEL = {pr:'Рекорд', q:'Вопрос', qa:'Отвечено', miss:'Пропуск', prog:'Программа', fee:'Оплата', new:'Новый клиент', start:'Первые шаги', done:'Результат', pay:'Подписка'};

/* ═══════════ ОПЛАТА ЗАНЯТИЙ (PAY-9) — окно тренера ═══════════
   pay — «Получил оплату»: сумма и новая дата «оплачено до», по умолчанию месяц
   (feeNext), дату можно поправить; платёж уходит в историю.
   edit — задать или поменять сумму и срок без платежа, или перестать вести
   оплату. После сохранения страница перерисовывается своим render(). */
function feeModal(cid, mode){
  const c = client(cid); if(!c) return;
  const pay = mode === 'pay', nx = feeNext(c), st = feeState(c);
  const until = pay ? nx.until : c.paidUntil || addDays(addMonths(TODAY, 1), -1);
  const hint = pay
    ? (st === 'closed' ? `Доступ был закрыт — новый срок считается со дня оплаты, ${humanDate(TODAY)}.` : `Новый срок идёт с ${humanDate(nx.from)}, без перерыва.`) + ' По умолчанию — месяц, дату можно поменять. Тренировки у клиента откроются сразу.'
    : 'Клиент видит сумму и дату в своём профиле. За день до конца и в последний день он получит напоминание, а со следующего дня новые тренировки у него закроются, пока вы не отметите оплату.';
  openModal({title: pay ? 'Получил оплату · ' + c.n : (c.paidUntil ? 'Оплата занятий · ' + c.n : 'Задать оплату · ' + c.n), body:`
    <div class="cols2"><div class="formfld"><span class="k">Сумма, ₽</span><input class="inp" id="feeAmt" inputmode="numeric" value="${c.feeAmt || ''}" placeholder="Например: 6000"></div>
      <div class="formfld"><span class="k">Оплачено до</span><input class="inp" id="feeUntil" type="date" value="${until}"></div></div>
    <div class="hint">${hint}</div>`,
    foot:`${!pay && c.paidUntil ? '<button class="lnk-rm" id="feeOff">Не вести оплату</button>' : ''}<span class="sp"></span><button class="btn gh" data-close>Отмена</button><button class="btn" id="feeOk">${pay ? 'Получил оплату' : 'Сохранить'}</button>`});
  const redraw = () => { closeModal(); if(typeof render === 'function') render() };
  $('#feeOk').onclick = () => {
    const amt = parseFloat(String($('#feeAmt').value).replace(/\s/g,'').replace(',','.')), u = $('#feeUntil').value;
    if(!isFinite(amt) || amt <= 0){ toast('Укажите сумму'); return }
    if(!u || (pay && u < TODAY)){ toast('Укажите дату «оплачено до»'); return }
    if(pay){ feeReceive(c, amt, u); toast('Оплата записана — оплачено до ' + humanDate(u)) }
    else { c.feeAmt = amt; c.paidUntil = u; feeSave(c); toast('Оплата сохранена') }
    redraw();
  };
  const off = $('#feeOff'); if(off) off.onclick = () => { c.paidUntil = null; feeSave(c); toast('Оплата не ведётся — клиент тренируется без ограничений'); redraw() };
}
document.addEventListener('click', e=>{ const b = e.target.closest('[data-fee]'); if(!b) return; e.preventDefault(); e.stopPropagation(); feeModal(b.dataset.fee, b.dataset.feeMode || 'pay') });


/* ═══════════ ОНБОРДИНГ НОВОГО ТРЕНЕРА (режим ?new=1) ═══════════
   Чек-лист на дашборде вместо урока с затемнением: шаги можно проходить в любом
   порядке и в несколько заходов, каждый ведёт на нужный экран. Отметки ставятся
   по фактам — из состояния, а не по клику: тренировка написана, опубликована,
   шаблон сохранён. Клиент по ссылке в прототипе не придёт, поэтому приглашение
   отмечаем, когда ссылка скопирована. */
const ONB_DEMO = 'c1';
const onbState = () => (STATE.onb ||= {});
/* Открытая карточка демо-клиента — единственный шаг, который не вывести из данных. */
function onbTouch(){
  if(!NEWTR || !/\/client\.html$/.test(location.pathname) || new URLSearchParams(location.search).get('id') !== ONB_DEMO) return;
  if(!onbState().seen){ onbState().seen = true; saveState() }
}
const onbInvite = () => (STATE.profile || {}).invite || TRAINER.invite;

/* ═══════════ БЛОК «ПРИГЛАШЕНИЕ КЛИЕНТОВ» — ОДИН НА ПРОФИЛЬ И ОКНО «ПРИГЛАСИТЬ» ═══════════
   Тренер отправляет не голую ссылку, а сообщение: из него клиент понимает, кто
   пишет и что делать (открыть в браузере телефона — иначе иконку на экран «Домой»
   не поставить). Текст — шаблон, тренер правит его под себя; правка хранится в
   STATE.profile.inviteText (по кнопке «Сохранить»). Ссылка стоит в тексте первым шагом;
   «Скопировать ссылку» — отдельно, одна ссылка без текста. Тренера мигрировали из других приложений — слов «теперь всё будет здесь»
   в шаблоне нет. */
const inviteDefault = () => `Привет! Это ${TRAINER.first || 'твой тренер'}. Зову тебя в Тренерграм — тут будут твои тренировки, а отговорка «забыл, что сегодня» больше не работает 😄

Как подключиться:
1. Открой ссылку в браузере телефона (Safari или Chrome, не из мессенджера):
${onbInvite()}
2. Введи номер телефона — и ты у меня в списке
3. Чтобы иконка была на главном экране: «Поделиться» → «На экран Домой»`;
const inviteText = () => { const t = (STATE.profile || {}).inviteText; return t == null ? inviteDefault() : t };
/* Что уходит в буфер: ровно то, что в поле. Ссылка — последней строкой самого текста. */
const inviteMessage = () => inviteText().trim();
function inviteBlockHTML(){
  return `<div class="invb">
    <textarea class="inp invb-t" id="invText" rows="6" aria-label="Сообщение клиенту" spellcheck="true">${esc(inviteText())}</textarea>
    <div class="invb-a">
      <button class="btn" id="invCopy">Скопировать сообщение</button>
      <button class="btn gh" id="invLink">Скопировать ссылку</button>
      <button class="btn gh invb-save" id="invSave" disabled>Сохранено</button>
    </div>
  </div>`;
}
/* Текст растёт по содержимому: прокрутки внутри поля нет, видно всё сообщение. */
const inviteFit = t => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px' };
function inviteBlockBind(){
  const t = $('#invText'); if(!t) return;
  const sv = $('#invSave');
  /* Правка не сохраняется сама: «Сохранить» ложится в профиль (STATE.profile.inviteText),
     и дальше сообщение открывается уже вашим. Кнопка оживает, когда текст отличается от сохранённого. */
  const sync = () => { const dirty = t.value !== inviteText(); sv.disabled = !dirty; sv.textContent = dirty ? 'Сохранить свой текст' : 'Сохранено' };
  inviteFit(t); addEventListener('resize', () => inviteFit(t));
  t.oninput = () => { inviteFit(t); sync() };
  sv.onclick = () => { (STATE.profile ||= JSON.parse(JSON.stringify(PROFILE_DEF))).inviteText = t.value; saveState(); sync(); toast('Текст сохранён — теперь он будет вашим по умолчанию') };
  const done = () => { if(NEWTR && !onbState().invited){ onbState().invited = true; saveState() } };
  $('#invCopy').onclick = () => {
    try{ navigator.clipboard.writeText(t.value.trim()) }catch(_){}
    done(); toast('Сообщение скопировано — вставьте его клиенту в мессенджер');
  };
  $('#invLink').onclick = () => {
    try{ navigator.clipboard.writeText(onbInvite()) }catch(_){}
    done(); toast('Ссылка скопирована');
  };
}
/* Сколько упражнений в сохранённом дне — и отдельных, и внутри связок. */
const onbExN = c => { try{ return (JSON.parse(c).b || []).reduce((n, b) => n + (b.i || []).reduce((m, it) => m + (it.e || String(it.r || '').trim() ? 1 : 0) + (it.ch || []).filter(p => p.e || String(p.r || '').trim()).length, 0), 0) }catch(_){ return 0 } };
function onbSteps(){
  /* Демо-клиента убрали — шаги на нём уже не нужны. o.all — чек-лист отмечен
     пройденным целиком (?new=done). Шаги проходят в любом порядке. */
  const o = onbState(), gone = !!o.demoGone || !!o.all, bag = (STATE.days || {}).p1 || {}, sk = o.skip || {};
  const days = Object.entries(bag).filter(([i, r]) => r && contentHas(r.c));
  const last = program('p1') ? addDays(dayDate('p1', composedDays('p1') - 1), 1) : null;
  /* Демо-тренировка — день, что был в программе с самого начала; упражнение
     добавлено, если в дне их стало больше, чем в исходном. */
  const added = days.some(([i, r]) => +i < ONB_BASE && onbExN(r.c) > onbExN(serializeDay(buildDay('p1', +i))));
  const pm0 = (client(ONB_DEMO) || {}).pm || {}, pm = (STATE.pm || {})[ONB_DEMO] || {};
  return [
    {k:'cal', n:'Найдите в «Календаре» демо-тренировку и добавьте в неё новое упражнение',
     done:added || gone, btn:'В календарь', href:'calendar.html?client=' + ONB_DEMO},
    {k:'compose', n:'Создайте новую тренировку для демо-клиента',
     done:days.some(([i]) => +i >= ONB_BASE) || gone, btn:'Создать', href:'constructor.html?' + (last ? subjQ(ONB_DEMO) + '&date=' + last : '')},
    {k:'pm', n:'Найдите в «Клиентах» демо-клиента и добавьте ему новый рекорд',
     done:Object.keys(pm).some(k => pm[k] !== pm0[k]) || gone, btn:'К клиентам', href:'clients.html'},
    {k:'invite', n:'Пригласите нового клиента по ссылке',
     done:!!o.invited || !!o.all, btn:'Где взять ссылку', href:'clients.html?onb=invite'},
  ].map(x => sk[x.k] ? {...x, done:true} : x);
}
/* Короткое имя в карточках: «Артём К.». */
const briefName = n => { const w = String(n).replace(/\s*\(.*\)/, '').split(' '); return w.length > 1 ? w[0] + ' ' + w[1][0] + '.' : w[0] };
/* Анимация как у чек-листа HWPO: при входе на дашборд карточка проявляется и
   поднимается, шаги выезжают по одному с лёгким пружинным доводом, полоса прогресса
   дорастает до своего значения. Только при первом показе на странице — перерисовка
   ленты или фильтра блок не дёргает. Шаг, выполненный с прошлого визита, «щёлкает»
   галочкой (o.shown — какие шаги тренер уже видел выполненными). */
let ONB_ENTERED = false;
function onbHTML(){
  if(!NEWTR || onbState().hidden) return '';
  const o = onbState(), st = onbSteps(), n = st.filter(x => x.done).length, all = n === st.length, next = st.find(x => !x.done);
  const fold = !!o.fold && !all, enter = !ONB_ENTERED, shown = o.shown || [];
  const head = `<div class="oh"><span class="k">${ICON.star} ${all ? 'Все шаги пройдены' : 'Первые шаги'}</span>
    <span class="on">${n} / ${st.length}</span>
    <button class="ol" data-onb="${all ? 'hide' : 'fold'}">${all ? 'Убрать' : fold ? 'Показать' : 'Свернуть'}</button></div>
    <div class="obar"><i style="width:${enter ? 0 : n / st.length * 100}%" data-w="${n / st.length * 100}"></i></div>`;
  return `<div class="onbw"><section class="onb${all ? ' fin' : ''}${fold ? ' fold' : ''}${enter ? ' enter' : ''}" id="onb">${head}
    <div class="obody"><ol class="osteps">${st.map((x, i) => `<li class="st${x.done ? ' done' : ''}${x === next ? ' next' : ''}${x.done && !shown.includes(x.k) ? ' just' : ''}" style="--i:${i}">
      <span class="ck">${x.done ? ICON.chk : ''}</span>
      <span class="t">${esc(x.n)}${x.done ? '' : (x.href ? ` <a class="ol" href="${x.href}">${esc(x.btn)}</a>` : ` <button class="ol" data-onb="${x.act}">${esc(x.btn)}</button>`) + ` <button class="ol sk" data-onb="skip" data-k="${x.k}">Пропустить</button>`}</span>
    </li>`).join('')}</ol></div>
  </section></div>`;
}
/* Окно «Пригласить клиента» — со страницы «Клиенты»: та же ссылка, что в профиле.
   Скопировал — шаг онбординга «пригласить» выполнен. */
function inviteModal(){
  openModal({title:'Пригласить клиента', body:inviteBlockHTML()});
  inviteBlockBind();
}
/* Обработчики блока: вызывается после каждой отрисовки дашборда. */
function onbBind(redraw){
  const box = $('#onb');
  if(box){
    /* Полоса дорастает со следующего кадра, чтобы сработал transition. */
    if(!ONB_ENTERED) requestAnimationFrame(() => requestAnimationFrame(() => { const i = $('#onb .obar i'); if(i) i.style.width = i.dataset.w + '%' }));
    ONB_ENTERED = true;
    const o = onbState(), done = onbSteps().filter(x => x.done).map(x => x.k);
    if(done.some(k => !(o.shown || []).includes(k))){ o.shown = done; saveState() }
  }
  $$('[data-onb]').forEach(b => b.onclick = () => {
    const o = onbState(), a = b.dataset.onb;
    if(a === 'fold'){ o.fold = !o.fold; saveState(); $('#onb').classList.toggle('fold', o.fold); b.textContent = o.fold ? 'Показать' : 'Свернуть' }
    else if(a === 'hide'){ o.hidden = true; saveState(); redraw() }
    /* пропущенный шаг засчитывается как пройденный */
    else if(a === 'skip'){ (o.skip ||= {})[b.dataset.k] = true; saveState(); redraw() }
    else if(a === 'invite'){
      try{ navigator.clipboard.writeText(inviteMessage()) }catch(_){}
      o.invited = true; saveState(); toast('Сообщение скопировано — отправьте его клиенту'); redraw();
    } else if(a === 'demo'){
      openModal({title:'Убрать демо-клиента?', body:'<div class="hint">Исчезнут его программа, тренировки и рекорды. Вернуть их нельзя. Ваши собственные клиенты и шаблоны не затронуты.</div>',
        foot:'<span class="sp"></span><button class="btn gh" data-close>Отмена</button><button class="btn" id="onbDemoOk">Убрать</button>'});
      $('#onbDemoOk').onclick = () => { o.demoGone = true; saveState(); location.reload() };
    }
  });
}
