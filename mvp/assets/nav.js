/* ═══════════ МЕНЮ РАБОЧЕГО ПРОСТРАНСТВА — ЕДИНСТВЕННЫЙ ИСТОЧНИК ═══════════
   Файл подключают все страницы, включая конструктор. Раньше конфиг был
   продублирован в ui.js и trainer.js, причём в копии конструктора все ссылки
   стояли заглушками '#': с экрана конструктора нельзя было уйти никуда.
   Дублировать этот массив нельзя — меню обязано быть сквозным. */
const NAV = [
 {g:'Работа'},
 {h:'index.html',      k:'dash',  n:'Дашборд'},
 {h:'calendar.html',   k:'cal',   n:'Календарь',              a:'Кален'},
 {h:'clients.html',    k:'users', n:'Клиенты',                a:'Клиен',  c:()=>CLIENTS.length},
 {h:'groups.html',     k:'grp',   n:'Группы',                 a:'Группы', c:()=>GRPS.length},
 /* Челленджи (CHL-1): счётчик — идущие сейчас */
 {h:'challenges.html', k:'cup',   n:'Челленджи',              a:'Челл',   c:()=>typeof CHL === 'undefined' ? '' : CHL.filter(c => chlStatus(c) === 'live').length},
 {g:'Базы шаблонов'},
 /* Четыре базы по уровням сущностей из документации: упражнение → блок →
    тренировка → программа (недели живут вкладкой внутри базы программ).
    В каждой — и общая база сервиса, и сохранённое тренером, личное с пометкой. */
 {h:'exercises.html',  k:'dumb',  n:'Упражнения',             a:'Упраж',  c:()=>exLive().length},
 {h:'blocks.html',     k:'folder',n:'Блоки'                  , a:'Блоки',  c:()=>tplLive('блок').length},
 {h:'workouts.html',   k:'tpl',   n:'Тренировки',             a:'Трен',   c:()=>tplLive('тренировка').length},
 {h:'programs.html',   k:'prog',  n:'Программы',              a:'Прогр',  c:()=>tplLive('программа').length},
];



/* ═══════════ ЛОГОТИП — ЕДИНСТВЕННЫЙ ИСТОЧНИК ═══════════
   Был продублирован в ui.js и trainer.js ровно как меню до этого. Держим
   здесь: обе оболочки подключают этот файл.

   Не SVG, а текст: «ТРЕНЕРГРАМ» — десять кириллических прописных, рисовать
   их путями до утверждения финального знака рано. Срез 45° сверху-слева и
   снизу-справа — тот же приём, что на заставке (см. design.html), поэтому
   шапка и первый экран читаются как один бренд. */
const BRAND = 'ТРЕНЕРГРАМ';
const MARK  = 'ТМ';               /* сокращение — иконки и мобильный вид */
/* Два начертания: слово в развёрнутом меню, знак «Т» — в свёрнутом.
   Оба в разметке, переключает CSS: перерисовывать меню ради этого незачем. */
/* Первая и последняя буквы — акцентом: Т…М читается как «Тренерграм» даже
   в одном слове, а знак «Т» свёрнутого меню того же цвета. */
const LOGO = `<span class="logo" role="img" aria-label="${BRAND}">`
  + `<i><b>${BRAND[0]}</b>${BRAND.slice(1,-1)}<b>${BRAND.slice(-1)}</b></i><em>${MARK}</em></span>`;

/* ═══════════ ПОДДЕРЖКА — ВМЕСТО LIVE-ЧАТА ═══════════
   19.11.2026: плавающая кнопка чата уходит, её место — карточка над профилем
   со ссылкой на Telegram-бота поддержки. Аватар тот же, что у бота
   (brand/logo/trenergram-avatar-support.svg): в Telegram тренер узнаёт значок.
   Бот @trenergram_support_bot — рабочий. В продукте к ссылке можно добавить
   ?start=<id аккаунта> — поддержка увидит, кто пишет, и не переспросит почту.
   В свёрнутом меню от карточки остаётся кнопка-самолётик (ссылка та же).
   В тренерском приложении — та же карточка в шторке «Ещё» (trainer/app.js). */
const SUPPORT_TG = 'https://t.me/trenergram_support_bot';
const SUPPORT_AV = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#FC5200"/><g fill="#FFFFFF"><rect x="19" y="26" width="62" height="40" rx="9"/><path d="M28 59V78L47 59Z"/></g><g transform="translate(50 46) scale(0.6) translate(-51 -52)" fill="#FC5200"><path d="M12 32H46V42H34V66L28 72H24V42H12Z"/><path d="M52 32H62L71 50L80 32H90V72H81V49L73 64H69L61 49V72H52Z"/></g></svg>';
const SUPPORT_ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.7 14.5a.4.4 0 0 0 .7 0l4.3-12.6a.3.3 0 0 0-.4-.4L1.7 5.8a.4.4 0 0 0 0 .7l5.3 2.1a1.3 1.3 0 0 1 .7.7z"/><path d="M14.6 1.4 7.3 8.7"/></svg>';

/* ═══════════ ОТРИСОВКА МЕНЮ — ОДНА НА ОБЕ ОБОЛОЧКИ ═══════════
   Третий дубль подряд после NAV и LOGO: конструктор живёт на своей оболочке,
   и любое общее определение норовит в ней размножиться. Держим здесь. */
function renderNav(page){
  $('#nav').innerHTML = `
    <div class="nh">
      ${LOGO}
      <button class="navtog" id="navtog" title="Свернуть меню" aria-label="Свернуть меню">${ICON.back}</button>
    </div>
    <div class="nbody">
      ${NAV.map(x => x.g
        ? `<div class="ngrp">${esc(x.g)}</div>`
        : `<a href="${x.h}" class="${x.h===page?'on':''}" title="${esc(x.n)}">${ICON[x.k]}
             <span class="ntxt">${esc(x.n)}</span><i class="nab">${esc(x.a||x.n)}</i>
             ${x.c?`<span class="cnt">${x.c()}</span>`:''}</a>`).join('')}
    </div>
    <div class="nsup">
      <div class="nsup-h"><span class="nsup-av">${SUPPORT_AV}</span>
        <span><b>Поддержка</b><s>Отвечаем в Telegram</s></span></div>
      <p>Есть вопрос или что-то не получается — напишите, разберёмся.</p>
      <a class="nsup-btn" href="${SUPPORT_TG}" target="_blank" rel="noopener" title="Поддержка в Telegram">${SUPPORT_ICON}<span class="ntxt">Написать в Telegram</span></a>
    </div>
    <a class="nfoot" href="profile.html" title="${esc(TRAINER.n)}">
      <span class="av">${esc(TRAINER.ini)}</span>
      <span><b>${esc(TRAINER.n)}</b></span>
    </a>`;
  $('#navtog').onclick = () => setNavMin(true);
  /* Из свёрнутого состояния выходят кликом по знаку: кнопки-стрелки там нет,
     она заняла бы половину колонки. */
  $('#nav .logo').onclick = () => { if(document.body.classList.contains('navmin')) setNavMin(false) };
  roInit(page);
}

/* Состояние сворачивания переживает переход между страницами — иначе меню
   разворачивалось бы на каждом клике и сворачивать его было бы бессмысленно. */
function setNavMin(min){
  document.body.classList.toggle('navmin', min);
  const b = document.getElementById('navtog');
  if(b) b.title = b.ariaLabel = min ? 'Развернуть меню' : 'Свернуть меню';
  try{ localStorage.setItem('tg.navmin', min ? '1' : '') }catch(_){}
}
try{ if(localStorage.getItem('tg.navmin')) document.documentElement.classList.add('navmin-boot') }catch(_){}
addEventListener('DOMContentLoaded', ()=>{
  if(document.documentElement.classList.contains('navmin-boot')) setNavMin(true);
});


/* ═══════════ ГЛАВНАЯ КНОПКА ШАПКИ ═══════════
   Одно действие — создать тренировку. Мастер «Создать несколько тренировок»
   (массовое копирование, CON-4) из шапки убран, но остаётся доступен по
   ссылке constructor.html?wizard=1. */
function topButton(){
  if(SUBRO) return '';
  return `<span class="tsplit one"><a class="btn" id="newWk" href="constructor.html">Создать тренировку</a></span>`;
}
/* «Создать тренировку» — сначала «Кому?» (поиск клиента или группы), день
   подставляется сам: первый ещё не составленный, не раньше сегодня — как «+»
   в приложении (nextFree, trainer/app.js). Решение 15.11.2026: раньше кнопка
   молча открывала конструктор первого клиента. Ссылка с клиентом в адресе
   (мобильный «+» в календаре и карточке клиента, mobile.js) ведёт сразу. */
function nextFreeDay(id){
  const w = who(id); if(!w || !w.prog) return TODAY;
  const n = composedDays(w.prog), d = n ? addDays(dayDate(w.prog, n - 1), 1) : TODAY;
  return d < TODAY ? TODAY : d;
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#newWk');
  if(!b || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if((b.getAttribute('href') || '').includes('?')) return;
  e.preventDefault();
  if(document.querySelector('.sug.clipick.newwk')){ document.querySelectorAll('.sug.clipick').forEach(x => x.remove()); return }
  const box = openClientPicker(b, null, id => { location.href = 'constructor.html?' + subjQ(id) + '&date=' + nextFreeDay(id) },
    {all:true, title:'Кому тренировка?', right:true});
  box.classList.add('newwk');
});
function bindTopButton(){
  const b = document.getElementById('topmore'), dd = document.getElementById('topdd');
  if(!b || !dd) return;
  b.onclick = e => { e.stopPropagation(); dd.classList.toggle('on') };
  document.addEventListener('click', e => { if(!e.target.closest('#topdd')) dd.classList.remove('on') });
  /* На конструкторе визард открывается без перехода — функция определена там. */
  const w = dd.querySelector('[data-wizard]');
  if(w && typeof openWizard === 'function') w.onclick = e => { e.preventDefault(); dd.classList.remove('on'); openWizard() };
}


/* ═══════════ ВЫБОР КЛИЕНТА — ОБЩИЙ ═══════════
   Не <select>: у тренера полсотни клиентов, нужен поиск с клавиатуры.
   Поле в фокусе сразу, список фильтруется по имени и программе, стрелки и
   Enter — выбор без мыши. У каждого — докуда составлена программа: это и
   есть ответ «кому писать следующим». Используется конструктором и календарём. */
/* Подпись под именем: у клиента — программа и группы, у группы — сколько
   участников; у обоих — докуда составлено. Личный контейнер участника группы
   («Тренировки») не называем: его тренировки и есть тренировки группы. */
const clientProgSub = c => {
  const tail = pid => { const n = composedDays(pid); return n ? 'составлено до ' + dm(dayDate(pid, n-1)) : 'ничего не составлено' };
  if(isGrp(c.id)){ const last = lastWorkoutDay(c.prog);
    return c.members.length + ' ' + plural3(c.members.length, 'участник', 'участника', 'участников') + ' · ' + (last ? 'составлено до ' + dm(last) : 'ничего не составлено') }
  const g = groupOf(c.id), gl = g ? 'группа ' + g.n : '';
  if(!c.prog) return gl || 'программа не назначена';
  const p = program(c.prog);
  return [p.personal && gl ? '' : p.title, gl].filter(Boolean).join(' · ') + ' · ' + tail(c.prog);
};
/* Параметр адреса для календаря и конструктора: ?client= или ?group=. */
const subjQ = id => (isGrp(id) ? 'group=' : 'client=') + id;
/* Аватар и подпись в кнопке выбора клиента или группы — одна разметка на все шапки. */
const whoBtnHTML = w => `<span class="cav${isGrp(w.id) ? ' grp' : ''}">${esc(w.ini)}</span><span class="cl-t"><b>${esc(w.n)}</b><s>${esc(clientProgSub(w))}</s></span>`;
function openClientPicker(btn, curId, onPick, opts = {}){
  document.querySelectorAll('.sug.clipick').forEach(x=>x.remove());
  const box = document.createElement('div'); box.className = 'sug clipick';
  const r = btn.getBoundingClientRect();
  box.style.left = r.left + 'px'; box.style.top = (r.bottom + window.scrollY + 6) + 'px';
  document.body.appendChild(box);
  /* opts.all — и клиенты без программы (им заводится контейнер дней); opts.exclude — уже выбранные.
     Группы — сверху отдельным списком: календарь и конструктор открывают их так же, как клиента
     (GRP-2); opts.groups === false — только клиенты. */
  const list = CLIENTS.filter(c=>(opts.all || c.prog) && !(opts.exclude && opts.exclude.has(c.id))).sort((a,b)=>a.n.localeCompare(b.n,'ru'));
  const groups = opts.groups === false ? [] : GRPS.filter(g=>!(opts.exclude && opts.exclude.has(g.id))).sort((a,b)=>a.n.localeCompare(b.n,'ru'));
  const draw = q => {
    const qq = norm(q||'');
    const gr = groups.filter(g=>!qq || norm(g.n).includes(qq));
    const rows = list.filter(c=>!qq || norm(c.n).includes(qq) || (c.prog && norm(program(c.prog).title).includes(qq)) || (groupOf(c.id) && norm(groupOf(c.id).n).includes(qq)));
    let k = 0;
    /* opts.disabled(id) → почему выбрать нельзя (клиент уже в другой группе): строка видна, но не кликается. */
    const row = c => { const why = opts.disabled ? opts.disabled(c.id) : null;
      if(why) return `<div class="row dis"><span class="cav${isGrp(c.id) ? ' grp' : ''}">${esc(c.ini)}</span><span class="cl-t"><b>${esc(c.n)}</b><s>${esc(why)}</s></span></div>`;
      return `<button class="row ${c.id===curId?'cur':''} ${k++===0?'on':''}" data-cli="${c.id}">${whoBtnHTML(c)}${c.id===curId?ICON.chk:''}</button>` };
    box.querySelector('.cl-list').innerHTML = gr.length || rows.length
      ? (gr.length ? `<div class="cl-cap">Группы</div>${gr.map(row).join('')}` + (rows.length ? '<div class="cl-cap">Клиенты</div>' : '') : '') + rows.map(row).join('')
      : '<div class="cap">Никого не нашли</div>';
  };
  box.innerHTML = `${opts.title ? `<div class="cl-h">${esc(opts.title)}</div>` : ''}<div class="cl-s">${ICON.search}<input id="cl-q" placeholder="${groups.length ? 'Клиент, группа или программа' : 'Имя клиента или программа'}" autocomplete="off"></div><div class="cl-list"></div>`;
  draw('');
  if(opts.right) box.style.left = Math.max(12, r.right - box.offsetWidth) + 'px';   /* кнопка у правого края шапки */
  const close = () => { box.remove(); document.removeEventListener('click', off, true) };
  const pick = id => { close(); onPick(id) };
  const off = e => { if(!box.isConnected){ document.removeEventListener('click', off, true); return }
    if(!box.contains(e.target) && !btn.contains(e.target)) close() };
  setTimeout(()=>document.addEventListener('click', off, true));
  const inp = box.querySelector('#cl-q'); inp.focus();
  inp.addEventListener('input', e => draw(e.target.value));
  box.addEventListener('keydown', e => {
    const rows = [...box.querySelectorAll('[data-cli]')]; let k = rows.findIndex(x=>x.classList.contains('on'));
    if(e.key==='Escape'){ e.preventDefault(); close(); return }
    if(e.key==='ArrowDown' || e.key==='ArrowUp'){ e.preventDefault(); if(!rows.length) return;
      if(k>=0) rows[k].classList.remove('on'); k = (k + (e.key==='ArrowDown'?1:-1) + rows.length) % rows.length;
      rows[k].classList.add('on'); rows[k].scrollIntoView({block:'nearest'}); return }
    if(e.key==='Enter'){ e.preventDefault(); const on = rows[k] || rows[0]; if(on) pick(on.dataset.cli) }
  });
  box.addEventListener('click', e => { e.stopPropagation(); const row = e.target.closest('[data-cli]'); if(row) pick(row.dataset.cli) });
  return box;
}

/* ═══════════ ЗАНЯТЫЕ ДНИ ПРИ ПУБЛИКАЦИИ ГРУППЫ (GRP-3) ═══════════
   Перед публикацией дня группы смотрим, у кого из участников на эту дату
   стоит другая тренировка. Если такие есть — одно окно на всех: по каждому
   «заменить» или «пропустить», по умолчанию заменить. proceed получает набор
   ключей «клиент@дата», кому заменять; пропуски запоминаются (STATE.gskip).
   Отмена — публикации нет. Без занятых дней proceed зовётся сразу. */
function withGroupConflicts(pid, dates, proceed, cancel){
  const G = grpByProg(pid);
  const rows = G ? groupConflicts(G, dates) : [];
  if(!rows.length) return proceed(null);
  openGroupConflicts(G, rows, choice => {
    const replace = new Set();
    rows.forEach(r => { const rep = choice.get(r.key) !== 'skip'; setSkip(G, r.cid, r.date, !rep); if(rep) replace.add(r.key) });
    proceed(replace);
  }, cancel);
}
function openGroupConflicts(G, rows, onOk, onCancel){
  const ov = document.createElement('div'); ov.className = 'ov on gconf';
  const choice = new Map(rows.map(r => [r.key, 'replace']));
  const n = rows.length, people = new Set(rows.map(r => r.cid)).size;
  const draw = () => {
    ov.innerHTML = `<div class="md ask gcm">
      <div class="mdh"><span class="dot"></span><h2>${people === 1 ? 'У участника уже есть тренировка' : 'У ' + people + ' участников уже есть тренировки'}</h2><button class="cls" data-x>✕</button></div>
      <div class="mdb">
        <p class="lead">Тренировка группы «${esc(G.n)}» встанет всем участникам. ${n === 1 ? 'На этот день у него стоит другая — заменить её или пропустить?' : 'На эти дни у них стоят другие — по каждому решите: заменить или пропустить.'}</p>
        <div class="gc-list">${rows.map(r => { const c = client(r.cid), v = choice.get(r.key); return `<div class="gc-r">
          <span class="cav">${esc(c.ini)}</span>
          <span class="gc-t"><b>${esc(c.n)}</b><s>${RU[dowMon(r.date)]} ${dm(r.date)} · ${esc(r.title)}</s></span>
          <span class="seg"><button class="${v === 'replace' ? 'on' : ''}" data-gc="${r.key}" data-v="replace">Заменить</button><button class="${v === 'skip' ? 'on' : ''}" data-gc="${r.key}" data-v="skip">Пропустить</button></span>
        </div>` }).join('')}</div>
        ${n > 1 ? `<div class="gc-all"><button data-gcall="replace">Заменить у всех</button><button data-gcall="skip">Пропустить всех</button></div>` : ''}
        <p class="sub">Пропущенный сохранит свою тренировку; поставить ему тренировку группы можно потом из его календаря.</p>
      </div>
      <div class="mdf"><span class="sp"></span><button class="btn gh" data-x>Отмена</button><button class="btn" data-ok>Опубликовать</button></div>
    </div>`;
  };
  const close = () => { ov.remove(); document.removeEventListener('keydown', key, true) };
  const key = e => { if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); close(); if(onCancel) onCancel() } };
  document.addEventListener('keydown', key, true);
  ov.addEventListener('click', e => {
    const b = e.target.closest('[data-gc]'); if(b){ choice.set(b.dataset.gc, b.dataset.v); draw(); return }
    const all = e.target.closest('[data-gcall]'); if(all){ rows.forEach(r => choice.set(r.key, all.dataset.gcall)); draw(); return }
    if(e.target === ov || e.target.closest('[data-x]')){ close(); if(onCancel) onCancel(); return }
    if(e.target.closest('[data-ok]')){ close(); onOk(choice) }
  });
  draw();
  document.body.appendChild(ov);
}

/* Правая панель сворачивается в колонку; состояние — в localStorage. */
function initRail(){
  const b = document.getElementById('railtog'); if(!b) return;
  const setRailMin = min => { document.body.classList.toggle('railmin', min);
    b.title = min ? 'Развернуть панель' : 'Свернуть панель';
    try{ localStorage.setItem('tg.railmin', min ? '1' : '') }catch(_){} };
  b.onclick = () => setRailMin(!document.body.classList.contains('railmin'));
  try{ if(localStorage.getItem('tg.railmin')) setRailMin(true) }catch(_){}
}

/* ═══════════ ВЫБОР ДАТЫ (календарь, «перейти к дате») ═══════════
   Свой попап вместо системного <input type=date>: сетка месяца с понедельника,
   сегодня обведено, выбранная дата залита; стрелки листают месяцы, Esc закрывает. */
function openDatePicker(btn, curDate, onPick){
  document.querySelectorAll('.sug.dpick').forEach(x=>x.remove());
  const box = document.createElement('div'); box.className = 'sug dpick';
  document.body.appendChild(box);
  const r = btn.getBoundingClientRect();
  box.style.top = (r.bottom + window.scrollY + 6) + 'px';
  box.style.left = Math.max(8, r.right - 372) + 'px';
  const chev = d => `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d<0?'M10 3 5 8l5 5':'M6 3l5 5-5 5'}"/></svg>`;
  let sel = curDate || TODAY, view = sel.slice(0,7);
  const draw = () => {
    const [y, m] = view.split('-').map(Number);
    const first = `${view}-01`, off = dowMon(first), start = addDays(first, -off);
    const cells = Array.from({length:42}, (_,k)=>{ const d = addDays(start, k), out = d.slice(0,7)!==view;
      return `<button type="button" class="dp-d ${out?'out':''} ${d===TODAY?'today':''} ${d===sel?'sel':''}" data-date="${d}">${+d.slice(8)}</button>` });
    box.innerHTML = `<div class="dp-h"><button type="button" class="dp-nav" data-dp="-1" title="Предыдущий месяц">${chev(-1)}</button><b>${MONTHS_N[m-1]} ${y}</b><button type="button" class="dp-nav" data-dp="1" title="Следующий месяц">${chev(1)}</button></div>
      <div class="dp-w">${RU.map(d=>`<span>${d}</span>`).join('')}</div><div class="dp-g">${cells.join('')}</div>
      <div class="dp-f"><button type="button" class="btn gh sm" data-dp-today>Сегодня</button></div>`;
  };
  const close = () => { box.remove(); document.removeEventListener('click', off, true); document.removeEventListener('keydown', key, true) };
  const off = e => { if(!box.isConnected){ close(); return } if(!box.contains(e.target) && !btn.contains(e.target)) close() };
  const key = e => { if(e.key==='Escape'){ e.preventDefault(); close() } };
  setTimeout(()=>{ document.addEventListener('click', off, true); document.addEventListener('keydown', key, true) });
  box.addEventListener('click', e => { e.stopPropagation();
    const nav = e.target.closest('[data-dp]'); if(nav){ const [y,m] = view.split('-').map(Number); const d = new Date(y, m-1+ +nav.dataset.dp, 1); view = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; draw(); return }
    if(e.target.closest('[data-dp-today]')){ close(); onPick(TODAY); return }
    const c = e.target.closest('[data-date]'); if(c){ close(); onPick(c.dataset.date) } });
  draw();
  return box;
}

/* ═══════════ ПОДСКАЗКИ ═══════════
   Свои вместо системных title: крупнее, контрастнее и без секундной задержки.
   Атрибут title переносится в data-tip при первом наведении, чтобы не
   всплывала и системная. Позиция fixed — под элементом, у краёв экрана
   прижимается, снизу — переворачивается наверх. */
(function(){
  let tipEl = null, timer = null, cur = null;
  const box = () => tipEl || (tipEl = Object.assign(document.body.appendChild(document.createElement('div')), {className:'tip'}));
  /* Справка «?» — карточкой со своей разметкой: data-tip-card — ключ в TIP_CARDS
     (их заводит страница); data-tip остаётся текстом для чтения с экрана. */
  const show = (t, text) => {
    if(!t.isConnected) return;
    const b = box(), card = t.dataset.tipCard && typeof TIP_CARDS === 'object' ? TIP_CARDS[t.dataset.tipCard] : null;
    if(card){ b.innerHTML = card; b.className = 'tip rich' }
    else { b.textContent = text; b.className = 'tip' }
    b.classList.add('on');
    const r = t.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight;
    let x = r.left + r.width/2 - w/2, y = r.bottom + 8;
    if(y + h > innerHeight - 8) y = r.top - h - 8;
    x = Math.max(8, Math.min(innerWidth - w - 8, x));
    b.style.left = x + 'px'; b.style.top = y + 'px';
  };
  const hide = () => { clearTimeout(timer); timer = null; cur = null; if(tipEl) tipEl.classList.remove('on') };
  document.addEventListener('mouseover', e => {
    const t = e.target.closest ? e.target.closest('[title],[data-tip]') : null;
    if(!t || t === cur) return;
    hide(); cur = t;
    if(t.hasAttribute('title')){ t.dataset.tip = t.getAttribute('title'); t.removeAttribute('title') }
    const text = (t.dataset.tip || '').trim(); if(!text) return;
    timer = setTimeout(() => show(t, text), t.dataset.tipCard ? 60 : 120);
  });
  /* «?» открывается и с клавиатуры, и касанием */
  document.addEventListener('focusin', e => { const t = e.target.closest && e.target.closest('.qh[data-tip]'); if(t){ cur = t; show(t, t.dataset.tip) } });
  document.addEventListener('focusout', e => { if(e.target.closest && e.target.closest('.qh')) hide() });
  document.addEventListener('mouseout', e => { if(cur && !(e.relatedTarget && cur.contains(e.relatedTarget))) hide() });
  document.addEventListener('mousedown', hide, true);
  addEventListener('scroll', hide, true);
  addEventListener('keydown', hide, true);
})();

/* Алерт перерасхода лимита клиентов (TRN-2) — на всех страницах кабинета, в том
   числе в конструкторе. Без cid — общий, для дашборда;
   с cid — только на страницах клиента сверх лимита. */
function limitAlertHTML(cid){
  if(SUBRO) return '';                               /* подписка закончилась — править всё равно нельзя, говорит полоса под шапкой */
  const over = overLimit(); if(!over.length || (cid && !isOver(cid))) return '';
  const pl = planNow(), n = CLIENTS.length;
  const tx = cid
    ? `Клиент сверх лимита тарифа — до ${pl.limit} клиентов. Он пользуется приложением как обычно, но, пока вы не измените лимит, составлять ему тренировки нельзя.`
    : `В аккаунте ${n} ${plural(n,'клиент','клиента','клиентов')} при лимите тарифа ${pl.limit}. Клиенты сверх лимита пользуются приложением, но, пока вы не измените лимит, составлять им тренировки нельзя: ${over.map(c=>`<a href="client.html?id=${c.id}">${esc(c.n)}</a>`).join(', ')}.`;
  return `<div class="lalert" role="alert"><span class="t"><b>Перерасход лимита клиентов</b><s>${tx}</s></span><a class="btn sm" href="profile.html#billing">Изменить тариф</a></div>`;
}


/* ═══════════ ПОДПИСКА ЗАКОНЧИЛАСЬ — ТОЛЬКО ПРОСМОТР ═══════════
   Полоса под шапкой на каждой странице кабинета, кроме профиля (там то же
   в карточке подписки). Смотреть можно всё: списки, карточки, календарь,
   тренировки, базы, поиск и фильтры. Всё, что создаёт или меняет данные,
   останавливается с подсказкой: поля не принимают ввод, перетаскивание
   выключено, кнопки действий («Создать», «Добавить», «Сохранить»,
   «Удалить»…) не срабатывают. Конструктор показывает день как в общем
   шаблоне — без правки (trainer.js). */
const RO_ACT = /(^|[\s+])(Создать|Добавить|Сохранить|Удалить|Убрать|Дублировать|Изменить|Задать|Получил оплату|Пригласить|Отправить|Опубликовать|Назначить|Вставить|Копировать|Скопировать в|Перенести|Заменить|Очистить|Принять|Выпустить|В тренировку|Отметить|Загрузить|Перетащить|Вернуть текст|Разобрать|Тренировка$|Отдых$)/i;
const RO_SEL = '[data-fee],[data-send],[data-delday],[data-u],.addb,.way4,.cph-up,.gr,[draggable="true"]';
const roHint = () => (typeof toast === 'function' ? toast : alert)('Подписка закончилась — продлите её в профиле, чтобы вносить изменения');
function roInit(page){
  if(!SUBRO || page === 'profile.html' || document.body.classList.contains('subro')) return;
  document.body.classList.add('subro');
  const s = subNow(), when = humanDateRO(s.until);
  document.querySelector('.topbar')?.insertAdjacentHTML('afterend', `<div class="roband" role="status">
    <span class="t"><b>${s.trial ? 'Пробный период закончился' : 'Подписка закончилась'} ${when}.</b> Кабинет только для просмотра, клиенты по-прежнему видят назначенные тренировки.</span>
    <a class="btn sm" href="profile.html#billing">Продлить подписку</a></div>`);
  const free = el => el.closest('.nav, .topbar, .roband, .msh, .mtab, [data-ro-ok], [data-close], .cls, .mdh');
  const search = el => el.type === 'search' || el.type === 'range' || /^(Поиск|Найти|Группа или участник)/.test(el.placeholder || '') || el.closest('.search, [class*=jump]');
  const editable = el => el.matches && (el.matches('textarea, select, [contenteditable="true"], [contenteditable=""]')
    || (el.matches('input') && !['button','submit','reset'].includes(el.type)));
  document.addEventListener('focusin', e => {
    const t = e.target; if(!editable(t) || free(t) || search(t)) return;
    t.blur(); roHint();
  }, true);
  const CAND = 'button, a[href], [role=button], [role=switch], label, input[type=checkbox], input[type=radio], .addb, .way4, [data-fee], [data-u]';
  /* Ссылки — только те, что ведут создавать («Создать программу»); остальные — просмотр */
  const act = t => !free(t) && (t.matches('a') ? RO_ACT.test((t.textContent || '').replace(/\s+/g, ' ').trim()) : t.matches(RO_SEL) || t.matches('input[type=checkbox], input[type=radio]')
    || RO_ACT.test(((t.textContent || '') + ' ' + (t.getAttribute('aria-label') || '')).replace(/\s+/g, ' ').trim()) || RO_ACT.test(t.title || ''));
  document.addEventListener('click', e => {
    const t = e.target.closest(CAND);
    if(t && act(t)){ e.preventDefault(); e.stopImmediatePropagation(); roHint() }
  }, true);
  /* Действия видно заранее: такие кнопки приглушены, подсказка — в title */
  const mark = () => document.querySelectorAll(CAND).forEach(t => { if(!t.classList.contains('ro-off') && act(t)){ t.classList.add('ro-off'); t.title = 'Доступно после продления подписки' } });
  mark(); new MutationObserver(mark).observe(document.body, {childList:true, subtree:true});
  document.addEventListener('dragstart', e => { if(!free(e.target)){ e.preventDefault(); roHint() } }, true);
}
const humanDateRO = iso => { const d = new Date(iso + 'T00:00:00'); return d.getDate() + ' ' + ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'][d.getMonth()] };
