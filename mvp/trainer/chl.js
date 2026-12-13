/* ═══════════════════════════════════════════════════════════════
   ТРЕНЕРСКОЕ ПРИЛОЖЕНИЕ · ЧЕЛЛЕНДЖИ (CHL-1…CHL-15)
     #/more/chl            список: идут · скоро · черновики · завершённые
     #/more/chl/new        новый челлендж (черновик) → его экран
     #/more/chl/<id>       челлендж: основное, задание по группам, результат, лидерборд

   Тот же челлендж, что на десктопе (challenges.html / challenge.html):
   модель и хранилище общие — assets/challenges.js (STATE.chl). Вид — телефонный,
   по образцу экранов баз (bases.js): секции на сером, строка «подпись над
   значением ›», правка — в шторке.

   Решения (12.12.2026):
   · Задание группы правится в редакторе тренировки в режиме шаблона
     (TED.openTpl), как блок базы. Настройка комплекса общая для всех групп:
     editor.js после «Сохранить» зовёт chlSyncFmt.
   · Группа масштабирования добавляется копией текущей (CHL-3), имя — в шторке.
   · Есть результаты — задание, группы, тип результата и дата старта
     замораживаются (CHL-8); название, описание и дата конца правятся.
   · Публикация — кнопкой внизу экрана черновика; отменить нельзя (CHL-5).
   ═══════════════════════════════════════════════════════════════ */
(function(){
'use strict';
const T = window.TAPP; if(!T || typeof CHL === 'undefined') return;
const {I, h, sheet, closeSheet, say, nav, go} = T;

const TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5l1-12.5M9.5 7V4.5h5V7"/></svg>';
const CUP = I.trophy || I.star;
const backBtn = to => `<button class="nb" data-act="back" data-to="${to}" aria-label="Назад">${I.back}</button>`;
const nbI = (act, icon, label, extra = '') => `<button class="nb" data-act="${act}" aria-label="${h(label)}" ${extra}>${icon}</button>`;
const opt = (act, ic, label, extra = '', cls = '') => `<button class="opt${cls ? ' ' + cls : ''}" data-act="${act}" ${extra}>${ic ? `<span class="oi">${ic}</span>` : ''}${label}</button>`;
function kv(label, value, act, extra = ''){
  const v = value === '' || value == null ? '<b class="none">не указано</b>' : `<b>${value}</b>`;
  const inner = `<span class="t"><s>${h(label)}</s>${v}</span>`;
  return act ? `<button class="lrow ci bx-kv" data-act="${act}" ${extra}>${inner}${I.chev}</button>` : `<div class="lrow ci bx-kv">${inner}</div>`;
}
const note = (b, s) => `<div class="bx-note" role="note"><b>${b}</b><s>${s}</s></div>`;
const hint = s => `<p class="bx-hint">${s}</p>`;
const pill = ch => { const st = chlStatus(ch); return `<span class="chp ${st}">${CHL_ST[st]}</span>` };
const people = n => n + ' ' + plural3(n, 'участник', 'участника', 'участников');
/* обложка (CHL-2): фото тренера или заглушка — формат и кубок, как на карточке у клиента */
const cover = (ch, cls) => { const src = chlCoverSrc(ch, '../');
  return src ? `<span class="${cls}"><img src="${h(src)}" alt=""></span>` : `<span class="${cls} ph" aria-hidden="true">${CUP}<b>${h(chlFmtShort(ch) || 'Челлендж')}</b></span>` };

/* текущий экран: id челленджа и выбранные вкладки групп (задание и лидерборд — одна вкладка) */
let CUR = null, GSEL = {};
const cur = () => CUR && chlById(CUR);
const gOf = ch => chlGroup(ch, GSEL[ch.id]);

/* ═══════════ СПИСОК ═══════════ */
const SECT = [['live', 'Идут'], ['soon', 'Скоро'], ['draft', 'Черновики'], ['done', 'Завершённые']];
function rowHTML(ch){
  const st = chlStatus(ch), n = chlPeople(ch).length;
  const gs = ch.groups.filter(g => g.n).map(g => g.n).join(' · ');
  const sub = [st === 'draft' ? chlRange(ch) : chlLeft(ch), st !== 'draft' && st !== 'soon' ? people(n) : '', gs].filter(Boolean).join(' · ');
  return `<a class="lrow chl-r" href="#/more/chl/${ch.id}">${cover(ch, 'chl-th')}
    <span class="t"><b>${h(ch.title || 'Без названия')}</b><s>${h(sub)}</s></span>${I.chev}</a>`;   /* статус — в подписи секции */
}
function scrList(){
  CUR = null;
  const all = chlSorted(CHL);
  const body = all.length ? SECT.map(([k, cap]) => { const L = all.filter(c => chlStatus(c) === k);
      return L.length ? `<section class="sec p0"><div class="cap">${cap} · ${L.length}</div>${L.map(rowHTML).join('')}</section>` : '' }).join('')
    : `<div class="empty"><b>Челленджей пока нет</b>Один комплекс для всех ваших клиентов и общий лидерборд. Нажмите «+», чтобы создать.</div>`;
  return nav('Челленджи', backBtn('#/more'), nbI('c-new', I.plus, 'Создать челлендж')) + `<main class="scr gapbg bx">
    ${body}
    ${all.length ? hint('Клиенты видят опубликованные челленджи во вкладке «Челленджи» своего приложения. Черновик видите только вы.') : ''}
  </main>` + T.tabbar('more');
}

/* ═══════════ ЧЕЛЛЕНДЖ ═══════════ */
/* имя группы: единственная без названия — «Все клиенты» (как в кабинете) */
const gName = (ch, g) => g.n || (ch.groups.length === 1 ? 'Все клиенты' : 'Без названия');
/* сегменты групп; add — в задании: сегменты видны всегда, «+» стоит в их ряду, а выбранный
   сегмент с карандашом — нажатие на него меняет название (как поле во вкладке кабинета) */
function groupSeg(ch, g, act, add){
  if(ch.groups.length < 2 && !add) return '';
  return `<div class="chl-seg${add ? ' with-add' : ''}"><div class="seg wide" role="radiogroup" aria-label="Группа масштабирования">${ch.groups.map(x =>
    x.id === g.id && add ? `<button class="on" role="radio" aria-checked="true" data-act="c-gren" aria-label="${h(gName(ch, x))} — изменить название">${h(gName(ch, x))}${I.edit}</button>`
      : `<button class="${x.id === g.id ? 'on' : ''}" role="radio" aria-checked="${x.id === g.id}" data-act="${act}" data-g="${x.id}">${h(gName(ch, x))}</button>`).join('')}</div>${add
    ? `<button class="chl-gadd" data-act="c-gadd" aria-label="Добавить группу масштабирования">${I.plus}${ch.groups.length < 2 ? '<span>Группа</span>' : ''}</button>` : ''}</div>`;
}
function boardHTML(ch, g){
  const rows = chlBoard(ch, g.id);
  if(!rows.length) return `<p class="bx-p muted">${chlStatus(ch) === 'draft' || chlStatus(ch) === 'soon' ? 'Результаты появятся после старта.' : 'В этой группе пока никто не записал результат.'}</p>`;
  /* тройка — на пьедестале (как у клиента, assets/chl-pod.css), нажатие — исправить или удалить; дальше строки */
  return chlPodium(ch, rows, {tag:'button', attr: r => `data-act="c-res" data-id="${r.id}"`}) + rows.slice(3).map(r => { const c = client(r.cid), tries = chlMine(ch, r.cid).filter(x => x.g === g.id).length;
    const sub = [chlDay(r.date), tries > 1 ? tries + ' ' + plural3(tries, 'попытка', 'попытки', 'попыток') : '', r.v.cap ? 'не уложился' : '', r.mod ? 'с изменениями' : ''].filter(Boolean).join(' · ');
    return `<button class="lrow chl-lb" data-act="c-res" data-id="${r.id}" aria-label="${h((c ? c.n : 'Клиент') + ', ' + r.place + ' место, ' + chlTxt(ch, r.v))}">
      <span class="pl p${r.place}">${r.place}</span>${chlAva(c || {id:r.cid, n:'Клиент'}, {sob: chlIsLast(rows, r)})}<span class="t"><b>${h(c ? c.n : 'Клиент')}</b><s>${h(sub)}</s></span><span class="v">${h(chlTxt(ch, r.v))}</span></button>` }).join('');
}
function scrOne(id){
  const ch = chlById(id);
  if(!ch) return nav('Челлендж', backBtn('#/more/chl')) + `<main class="scr gapbg"><div class="empty"><b>Челлендж не найден</b>Возможно, его удалили на компьютере.</div></main>` + T.tabbar('more');
  CUR = ch.id;
  const st = chlStatus(ch), lock = chlLocked(ch), g = gOf(ch), t = chlBlkTpl(g), b = chlBlock(g), m = chlMetric(ch);
  const miss = st === 'draft' ? chlMissing(ch) : '', n = chlPeople(ch).length;
  const many = ch.groups.length > 1;
  const task = b && (b.items || []).length || t && (t.text || '').trim()
    ? `<div class="chl-task">${t.title ? `<b class="tt">${h(t.title)}</b>` : ''}${b.fmt || t.fmt ? `<span class="fm">${h(fmtLabel(chlFmtOf(t)) || '')}</span>` : ''}<div class="rows">${chlTaskRows(b)}</div></div>`
    : `<p class="bx-p muted">Задание пока пустое.</p>`;
  return nav('Челлендж', backBtn('#/more/chl'), nbI('c-menu', I.more, 'Действия с челленджем')) + `<main class="scr gapbg bx${st === 'draft' ? ' with-bar' : ''}">
    <section class="sec chl-hero">
      <div class="chl-st">${pill(ch)}<span>${h(st === 'draft' ? 'видите только вы' : chlLeft(ch))}</span></div>
      <h2>${h(ch.title || 'Без названия')}</h2>
      ${ch.desc ? `<p>${h(ch.desc)}</p>` : ''}
      <div class="chl-meta">${h(chlRange(ch))}${st !== 'draft' ? ' · ' + people(n) : ''}</div>
    </section>
    ${lock ? note('Есть результаты', 'Задание, группы, тип результата и дата старта больше не меняются. Можно править название, описание и дату конца.') : ''}
    <section class="sec p0"><div class="cap">Основное</div>
      ${kv('Название', h(ch.title), 'c-f', 'data-f="title"')}
      ${kv('Описание', h(ch.desc), 'c-f', 'data-f="desc"')}
      ${kv('Старт', h(chlDay(ch.start)), lock ? '' : 'c-f', 'data-f="start"')}
      ${kv('Конец', h(chlDay(ch.end)), 'c-f', 'data-f="end"')}
      <button class="lrow ci bx-kv chl-cvrow" data-act="c-cover"><span class="t"><s>Обложка</s><b>${ch.cover ? 'Своё фото' : 'Заглушка'}</b></span>${cover(ch, 'chl-th')}${I.chev}</button>
    </section>
    <section class="sec p0"><div class="cap chl-cap"><span>Задание и группы</span><span class="n">${ch.groups.length} ${plural3(ch.groups.length, 'группа', 'группы', 'групп')}</span></div>
      ${lock ? '' : `<p class="chl-sub">${many ? 'У каждой группы своё задание и свой лидерборд. Название — нажмите на выбранную группу.'
        : 'Пока группа одна, задание делают все клиенты. Нужны разные веса — RX и Scaled? «+ Группа» добавит группу с копией задания.'}</p>`}
      ${groupSeg(ch, g, 'c-g', !lock)}
      ${task}
      ${lock ? '' : `<button class="lrow bx-all" data-act="c-task">${I.edit}${b && (b.items || []).length ? 'Изменить задание' : 'Составить задание'}</button>`}
      ${lock ? hint('Свой лидерборд у каждой группы. Клиент выбирает группу, когда записывает результат.') : ''}
    </section>
    <section class="sec p0"><div class="cap">Результат</div>
      ${m.auto ? kv('Что считаем', h(chlMetricLabel(ch))) : kv('Что считаем', h(chlMetricLabel(ch)), lock ? '' : 'c-metric')}
      ${hint(m.auto ? 'По настройке комплекса. Меняется вместе с ней — в задании.' : 'Задание без комплекса — выберите, что клиенты записывают.')}
    </section>
    ${st === 'draft' || st === 'soon' ? '' : `<section class="sec p0"><div class="cap chl-cap"><span>Лидерборд${ch.groups.length > 1 ? ' · ' + h(g.n || '') : ''}</span><span class="n">${people(n)}</span></div>
      ${groupSeg(ch, g, 'c-g')}
      ${boardHTML(ch, g)}
      ${chlBoard(ch, g.id).length ? hint('В зачёт идёт лучшая попытка. Нажмите на строку, чтобы исправить или удалить результат.') : ''}
    </section>`}
  </main>` + (st === 'draft' ? `<div class="pbar chl-bar">${miss ? `<p>${h(miss)}</p>` : ''}<button class="btn" data-act="c-pub" ${miss ? 'disabled aria-disabled="true"' : ''}>Опубликовать</button></div>` : T.tabbar('more'));
}

function screen(args){
  if(args[1] === 'new'){ const ch = chlCreate(); GSEL[ch.id] = ch.groups[0].id; history.replaceState(null, '', '#/more/chl/' + ch.id); setTimeout(() => sheetField('title'), 300); return scrOne(ch.id) }
  return args[1] ? scrOne(args[1]) : scrList();
}

/* ═══════════ ШТОРКИ ═══════════ */
const fld = (id, label, val, extra = '') => `<label class="field"><span>${label}</span><input id="${id}" ${extra} value="${h(val || '')}"></label>`;
const area = (id, label, val, rows) => `<label class="field"><span>${label}</span><textarea id="${id}" rows="${rows}">${h(val || '')}</textarea></label>`;
function sheetField(f){
  const ch = cur(); if(!ch) return;
  const started = ch.pub && TODAY >= ch.start;
  const S = {
    title: ['Название', 'Так клиенты увидят челлендж в списке', fld('chF', 'Название', ch.title, 'maxlength="60" placeholder="Например, Декабрьский Fran"')],
    desc: ['Описание', 'Правила и что важно знать', area('chF', 'Текст', ch.desc, 6)],
    start: ['Дата старта', 'С этого дня клиенты могут записывать результат', fld('chF', 'Старт', ch.start, `type="date" ${ch.pub ? `min="${TODAY}"` : ''}`)],
    end: ['Дата конца', 'Последний день, когда засчитывается результат', fld('chF', 'Конец', ch.end, `type="date" min="${started ? TODAY : ch.start}"`)]
  }[f]; if(!S) return;
  const ov = sheet({id:'chl-f', title:S[0], sub:S[1], body:`<div class="sh-p">${S[2]}</div>`,
    foot:`<div class="sh-f"><button class="btn" data-act="c-f-save" data-f="${f}">Сохранить</button></div>`});
  if(f === 'title') setTimeout(() => { const i = ov.querySelector('input'); if(i) i.focus() }, 260);
}
function saveField(f){
  const ch = cur(), el = document.getElementById('chF'); if(!ch || !el) return;
  const v = f === 'desc' ? el.value : el.value.trim();
  if(f === 'title' && !v){ say('Назовите челлендж'); return }
  if(f === 'start'){ if(!v) return; if(v > ch.end){ say('Старт позже даты конца'); return } }
  if(f === 'end'){ if(!v) return; if(v < ch.start){ say('Конец раньше старта'); return } if(ch.pub && TODAY >= ch.start && v < TODAY){ say('Идущий челлендж нельзя закончить вчерашним днём'); return } }
  ch[f] = v; chlSave(); closeSheet(); T.repaint(); say('Сохранено');
}
/* обложка: превью как у клиента, выбор фото, убрать */
function sheetCover(){
  const ch = cur(); if(!ch) return;
  sheet({id:'chl-cv', title:'Обложка', sub:'Клиенты видят её на карточке в списке челленджей. Без обложки — заглушка с форматом.',
    body:`<div class="sh-p">${cover(ch, 'chl-cvp')}</div><div class="ed-acts">${opt('c-cv-pick', I.camera || I.plus, ch.cover ? 'Выбрать другое фото' : 'Выбрать фото')}${ch.cover ? opt('c-cv-del', TRASH, 'Убрать обложку', '', 'rm') : ''}</div>`});
}
/* название группы — одно поле; здесь же удаление, если групп больше одной */
function sheetRename(){
  const ch = cur(); if(!ch) return; const g = gOf(ch), many = ch.groups.length > 1;
  const ov = sheet({id:'chl-g', title:'Название группы', sub:many ? 'Клиенты видят его, когда выбирают группу' : 'Пока группа одна, клиенты его не видят',
    body:`<div class="sh-p">${fld('chG', 'Название', g.n, `maxlength="24" placeholder="${many ? 'Например, Scaled' : 'Все клиенты'}"`)}</div>${many ? `<div class="ed-acts">${opt('c-gdel', TRASH, 'Удалить группу', '', 'rm')}</div>` : ''}`,
    foot:`<div class="sh-f"><button class="btn" data-act="c-g-save">Готово</button></div>`});
  setTimeout(() => { const i = ov.querySelector('input'); if(i){ i.focus(); i.select() } }, 260);
}
function saveGroup(){
  const ch = cur(), el = document.getElementById('chG'); if(!ch || !el) return;
  gOf(ch).n = el.value.trim(); chlSave(); closeSheet(); T.repaint();
}
/* «+» — новая группа сразу, копией задания текущей, имя «Группа N»; переименовать — нажатием на неё */
function addGroup(){
  const ch = cur(); if(!ch) return; const g = gOf(ch), used = new Set(ch.groups.map(x => x.n));
  if(!g.n) g.n = 'Группа 1';
  let k = ch.groups.length + 1; while(used.has('Группа ' + k)) k++;
  const ng = chlGroupAdd(ch, g.id, 'Группа ' + k); GSEL[ch.id] = ng.id; T.repaint();
  say('«' + ng.n + '» — копия задания «' + g.n + '»'); sheetRename();
}
function sheetResult(rid){
  const ch = cur(), r = CHLRES.find(x => x.id === rid); if(!ch || !r) return;
  const c = client(r.cid), F = chlFields(ch), cap = chlCapOk(ch) && r.v.cap;
  const fields = cap ? fld('chR_reps', 'Повторов к лимиту', r.v.reps, 'type="number" inputmode="numeric" min="1"')
    : `<div class="chl-fr">${F.map(([k, l]) => fld('chR_' + k, l, r.v[k], `type="number" inputmode="${k === 'w' ? 'decimal' : 'numeric'}" min="0"`)).join('')}</div>`;
  sheet({id:'chl-r', title:c ? c.n : 'Результат', sub:chlDay(r.date) + ' · ' + (chlGroup(ch, r.g).n || 'челлендж') + (cap ? ' · не уложился' : ''),
    body:`<div class="sh-p">${fields}<p class="chl-sh-note">Клиент увидит исправленный результат. Исправляйте, только если он ошибся при вводе.</p></div>`,
    foot:`<div class="sh-f row2"><button class="btn o rm" data-act="c-res-del" data-id="${r.id}">${TRASH}Удалить</button><button class="btn" data-act="c-res-save" data-id="${r.id}">Сохранить</button></div>`});
}
function saveResult(rid){
  const ch = cur(), r = CHLRES.find(x => x.id === rid); if(!ch || !r) return;
  const v = {...r.v}; document.querySelectorAll('[id^="chR_"]').forEach(el => { v[el.id.slice(4)] = el.value.trim() });
  if(!chlValid(ch, v)){ say('Проверьте результат'); return }
  chlEditRes(r.id, v); closeSheet(); T.repaint(); say('Результат исправлен');
}
const askSheet = (id, title, sub, label, act, extra = '') => sheet({id, title, sub, body:`<div class="sh-p ed-ask">
    <button class="btn rm" data-act="${act}" ${extra}>${label}</button><button class="btn o" data-act="close-sheet">Отмена</button></div>`});
function sheetMetric(){
  const ch = cur(); if(!ch) return; const m = ch.metric || {k:'kg', better:'more'};
  sheet({id:'chl-m', title:'Что считаем', sub:'Что клиенты записывают как результат',
    body:`<div class="ed-acts top">${CHL_METRICS.map(([k, l]) => `<button class="opt${m.k === k ? ' on' : ''}" data-act="c-m" data-k="${k}"><span class="box">${I.check}</span>${l}</button>`).join('')}</div>
      <div class="sh-p"><div class="cap0">Лучше</div><div class="seg wide" role="radiogroup" aria-label="Что лучше">
        <button class="${m.better !== 'less' ? 'on' : ''}" role="radio" aria-checked="${m.better !== 'less'}" data-act="c-mb" data-b="more">Больше</button>
        <button class="${m.better === 'less' ? 'on' : ''}" role="radio" aria-checked="${m.better === 'less'}" data-act="c-mb" data-b="less">Меньше</button></div></div>`});
}
function setMetric(p){
  const ch = cur(); if(!ch) return;
  const m = ch.metric = {k:'kg', better:'more', ...(ch.metric || {}), ...p};
  if(p.k) m.better = p.k === 'time' ? 'less' : 'more';
  chlSave(); sheetMetric(); T.repaint();
}
function editTask(){
  const ch = cur(); if(!ch) return; const t = chlBlkTpl(gOf(ch));
  if(!t){ say('Задание не найдено'); return }
  if(!window.TED || !window.TED.openTpl){ say('Редактор тренировки не загружен'); return }
  window.TED.openTpl(t, 'блок', document.getElementById('layer'), {done: () => T.repaint()});
}

/* ═══════════ ДЕЙСТВИЯ ═══════════ */
const acts = {
  'c-new': () => go('#/more/chl/new'),
  'c-g': b => { const ch = cur(); if(!ch) return; GSEL[ch.id] = b.dataset.g; T.repaint() },
  'c-f': b => sheetField(b.dataset.f),
  'c-f-save': b => saveField(b.dataset.f),
  'c-task': () => editTask(),
  'c-gadd': () => addGroup(),
  'c-cover': () => sheetCover(),
  'c-cv-pick': () => { const ch = cur(); if(!ch) return;
    chlPickCover(src => { ch.cover = src; try { chlSave() } catch(e){ ch.cover = ''; say('Фото слишком большое'); return } closeSheet(); T.repaint(); say('Обложка обновлена') }) },
  'c-cv-del': () => { const ch = cur(); if(!ch) return; ch.cover = ''; chlSave(); closeSheet(); T.repaint(); say('Обложка убрана') },
  'c-g-save': () => saveGroup(),
  'c-gren': () => sheetRename(),
  'c-gdel': () => { const ch = cur(); if(!ch) return; const g = gOf(ch);
    askSheet('chl-gd', 'Удалить группу «' + (g.n || 'без названия') + '»?', 'Её задание удалится. Остальные группы останутся.', 'Удалить группу', 'c-gdel-ok') },
  'c-gdel-ok': () => { const ch = cur(); if(!ch) return; chlGroupDel(ch, gOf(ch).id); GSEL[ch.id] = ch.groups[0].id; closeSheet(); T.repaint(); say('Группа удалена') },
  'c-metric': () => sheetMetric(),
  'c-m': b => setMetric({k:b.dataset.k}),
  'c-mb': b => setMetric({better:b.dataset.b}),
  'c-res': b => sheetResult(b.dataset.id),
  'c-res-save': b => saveResult(b.dataset.id),
  'c-res-del': b => { const ch = cur(), r = CHLRES.find(x => x.id === b.dataset.id); if(!ch || !r) return; const c = client(r.cid);
    askSheet('chl-rd', 'Удалить результат?', (c ? c.n + ' · ' : '') + chlTxt(ch, r.v) + ' · ' + chlDay(r.date) + '. Клиент больше не увидит эту попытку.', 'Удалить результат', 'c-res-del-ok', `data-id="${r.id}"`) },
  'c-res-del-ok': b => { chlDelRes(b.dataset.id); closeSheet(); T.repaint(); say('Результат удалён') },
  'c-pub': () => { const ch = cur(); if(!ch || chlMissing(ch)) return;
    const when = TODAY >= ch.start ? 'Клиенты увидят его сразу и смогут записывать результат.' : 'Клиенты увидят его сейчас, результат — с ' + chlDay(ch.start) + '.';
    sheet({id:'chl-p', title:'Опубликовать «' + ch.title + '»?', sub:when + ' Снять с публикации нельзя.',
      body:`<div class="sh-p ed-ask"><button class="btn" data-act="c-pub-ok">Опубликовать</button><button class="btn o" data-act="close-sheet">Отмена</button></div>`}) },
  'c-pub-ok': () => { const ch = cur(); if(!ch) return; chlPublish(ch); closeSheet(); T.repaint(); say('Опубликовано — клиенты получат уведомление') },
  'c-menu': () => { const ch = cur(); if(!ch) return;
    sheet({id:'chl-menu', title:ch.title || 'Челлендж', sub:CHL_ST[chlStatus(ch)], body:`<div class="ed-acts top">${opt('c-f', I.edit, 'Переименовать', 'data-f="title"')}${opt('c-del', TRASH, 'Удалить челлендж', '', 'rm')}</div>`}) },
  'c-del': () => { const ch = cur(); if(!ch) return; const n = chlPeople(ch).length;
    askSheet('chl-d', 'Удалить челлендж?', (ch.pub ? 'Он пропадёт у клиентов' + (n ? ' вместе с результатами — ' + people(n) : '') + '. ' : '') + 'Вернуть нельзя.', 'Удалить челлендж', 'c-del-ok') },
  'c-del-ok': () => { const ch = cur(); if(!ch) return; chlDelete(ch); closeSheet(); go('#/more/chl'); say('Челлендж удалён') }
};

const has = k => k === 'chl';
window.TCHL = {has, screen, acts};
})();
