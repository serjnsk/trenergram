/* ═══════════════════════════════════════════════════════════════
   ПИТАНИЕ И ПРОГРЕСС В КЛИЕНТСКОМ ПРИЛОЖЕНИИ (CLI-8…CLI-15, DIA,
   BOD, NUT, CHK, PRG, PRF)

   D1 «Дневник» — главный экран: неделя и тренировка дня, питание,
   показатели дня, замеры, заметка. Кнопка «+» справа от таб-бара —
   меню «Что добавим?». D2 приём пищи, D3 добавление еды, D4 вся еда
   дня. G1 «Прогресс»: статистика, тесты, чекпоинты, рекорды. PF1
   профиль по аватару: нормы, приёмы пищи, цель. TM1 свободный таймер.

   Модель общая с кабинетом — ../assets/nutrition.js: что клиент внёс,
   тренер сразу видит в карточке клиента (вкладки Дневник, Питание,
   Прогресс). Файл грузится после screens.js и chl.js, до app.js.
   ═══════════════════════════════════════════════════════════════ */

Object.assign(CL_SVG, {
  more: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>',
  jar: '<path d="M9 3h6v3l2 3v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V9l2-3z"/><path d="M7 13h10"/>',
  dumb: '<rect x="4.5" y="6" width="3.5" height="12" rx="1.2"/><rect x="16" y="6" width="3.5" height="12" rx="1.2"/><path d="M8 12h8M2 9.5v5M22 9.5v5"/>',
  diary: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  barcode: '<path d="M4 6v12M7 6v12M10.5 6v12M13 6v12M16.5 6v12M20 6v12"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  repeat: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
  food: '<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M7 7h4M17 21V3c-2 0-3.5 2-3.5 6s1.5 5 3.5 5"/>',
  moonz: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  steps: '<path d="M8 3c2 0 3 2 3 5s-1 4-3 4-3-1-3-4 1-5 3-5zM6 15h4v2a2 2 0 0 1-4 0zM16 7c2 0 3 2 3 5s-1 4-3 4-3-1-3-4 1-5 3-5zM14 19h4v1a2 2 0 0 1-4 0z"/>',
  glass: '<path d="M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v7M8 21h8"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  tape: '<circle cx="9" cy="12" r="6"/><circle cx="9" cy="12" r="1.6"/><path d="M15 12h6v5h-6"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/>',
  img: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 8"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>'
});

const NC = CL_ME;
/* ── числа и подписи ── */
const nP = s => { const x = parseFloat(String(s ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(x) ? x : null; };
const nIn = (k, v) => v == null ? '' : (k === 'weight' || k === 'sleep' || NUT_GIRTH.some(g => g.k === k)) ? String(Math.round(v * 10) / 10).replace('.', ',') : String(Math.round(v));
const nDay = d => d === TODAY ? 'Сегодня' : d === addDays(TODAY, -1) ? 'Вчера' : d === addDays(TODAY, 1) ? 'Завтра' : '';
const nDayLbl = d => { const x = D(d), w = nDay(d); return (w ? w + ', ' : WD_FULL[dowMon(d)][0].toUpperCase() + WD_FULL[dowMon(d)].slice(1) + ', ') + x.getDate() + ' ' + MONTHS[x.getMonth()]; };
const nShort = d => { const x = D(d); return x.getDate() + ' ' + MONTHS[x.getMonth()].slice(0, 3); };
const nStIc = st => st === 'ok' ? `<i class="nst ok" aria-label="в норме">${clI('check')}</i>` : st === 'bad' ? `<i class="nst bad" aria-label="вне нормы">${clI('x')}</i>` : '';
const nTrain = d => { const x = nutGet(NC, d, 'train'); if (clS.dayDone[clDayKey(d)]) return { v: true, src: 'train' }; return x; };
const nGet = (d, k) => k === 'train' ? nTrain(d) : nutGet(NC, d, k);
const nProfIni = () => { const p = clProf(); return (((p.first || '')[0] || '') + ((p.last || '')[0] || '')).toUpperCase() || clEsc((clMe() || {}).ini || ''); };
const nAva = () => clS.photo ? `<img src="${clS.photo}" alt="">` : nProfIni();

/* Перерисовать текущий экран на месте и переключить вид без анимации перехода */
const nRe = scr => { const id = (scr.className.match(/scr-([\w-]+)/) || [])[1]; if (id) clRepaint(scr, id); };
const nView = (id, v) => { const h = clHash(id, v); clStack[clStack.length - 1] = h; location.replace(h); };

/* ── лист снизу: заголовок, тело, своё оживление ── */
function nSheet(html, mount, cls) {
  const w = document.createElement('div');
  w.className = 'shw';
  w.innerHTML = `<div class="shbg" data-x></div><div class="sheet nsheet ${cls || ''}" role="dialog"><i class="grab"></i>${html}</div>`;
  const close = () => { w.classList.add('out'); setTimeout(() => w.remove(), 220); };
  w._close = close;
  w.addEventListener('click', e => { if (e.target.closest('[data-x]')) close(); });
  document.getElementById('dev').appendChild(w);
  if (mount) mount(w, close);
  return w;
}
const nShHead = (title, sub) => `<div class="nshh"><div><b>${clEsc(title)}</b>${sub ? `<s>${clEsc(sub)}</s>` : ''}</div><button class="ib" data-x aria-label="Закрыть">${clI('x')}</button></div>`;

/* ═══ Таб-бар (CLI-8): четыре вкладки и отдельная круглая «+» ═══ */
/* Значки панели: неактивные — контур, у активной .f заливается, .k — штрихи поверх заливки */
const N_TABIC = {
  diary: '<rect class="f" x="5" y="3" width="14" height="18" rx="2.5"/><path class="k" d="M9 8h6M9 12h6M9 16h3"/>',
  chl: '<path class="f" d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4.5a1.5 1.5 0 0 0 0 3H7M17 6h2.5a1.5 1.5 0 0 1 0 3H17M12 14v4M8 21h8M9.5 18h5"/>',
  timer: '<circle class="f" cx="12" cy="13.5" r="7.5"/><path d="M9.5 2.5h5M12 2.5V6"/><path class="k" d="M12 10v3.5l2.5 1.5"/>',
  progress: '<rect class="f" x="4" y="11" width="4" height="9" rx="1.3"/><rect class="f" x="10" y="4" width="4" height="16" rx="1.3"/><rect class="f" x="16" y="14" width="4" height="6" rx="1.3"/>'
};
const nTabs = on => {
  on = on === 'home' || on === 'workout' ? 'diary' : on;
  const t = (id, n) => `<button class="${on === id ? 'on' : ''}" data-go="${id}"${on === id ? ' aria-current="page"' : ''}><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${N_TABIC[id]}</svg><span>${n}</span></button>`;
  return `<nav class="tabs nt"><div class="tb4">${t('diary', 'Дневник')}${t('chl', 'Челленджи')}${t('timer', 'Таймер')}${t('progress', 'Прогресс')}</div>
    <button class="tplus" data-plus aria-label="Добавить: еда, вес, сон, замеры">${clI('plus')}</button></nav>`;
};

/* ═══ D1. Дневник ═══ */
const N_DAYIND = ['cycle', 'sleep', 'weight', 'steps', 'train', 'alc'];
const N_FOODIND = ['kcal', 'p', 'f', 'c', 'fib', 'meals'];

function nWeek(sel) {
  const mon = addDays(sel, -dowMon(sel));
  const days = Array.from({ length: 7 }, (_, k) => {
    const date = addDays(mon, k), x = clDayAt(date), done = !x.rest && (dayDoneBy(CL_ME, date) || clS.dayDone[clDayKey(date)]);
    return `<button class="wd${date === sel ? ' on' : ''}${date === TODAY ? ' today' : ''}" data-date="${date}" aria-label="${clEsc(nDayLbl(date))}">
      <s>${RU[k]}</s><b>${D(date).getDate()}</b><i class="${x.rest ? '' : done ? 'done' : x.comp ? 'comp' : 'has'}"></i></button>`;
  }).join('');
  return `<section class="card week"><button class="ib sm" data-week="-7" aria-label="Прошлая неделя">${clI('left')}</button>
    <div class="wds">${days}</div><button class="ib sm" data-week="7" aria-label="Следующая неделя">${clI('right')}</button></section>`;
}
/* Тренировка дня: заголовок, название, число блоков и упражнений, статус (CLI-10) */
function nWorkout(d) {
  const x = clDayAt(d), hd = '<div class="nbhd"><h2>Тренировка</h2></div>';
  if (x.rest) return `<section class="nblk">${hd}<div class="card nwo rest">${CL_REST_ICON}<div><b>Отдых</b><s class="meta">Тренировки нет — восстанавливайтесь</s></div></div></section>`;
  const done = dayDoneBy(CL_ME, d) || clS.dayDone[clDayKey(d)];
  const st = done ? ['ok', 'Выполнена'] : d < TODAY ? ['bad', 'Пропущена'] : d > TODAY ? ['', 'Запланирована'] : ['', 'Не начата'];
  const nb = x.blocks.length, ne = x.blocks.reduce((a, b) => a + blockCount(b), 0);
  const meta = nb ? `${nb} ${plural3(nb, 'блок', 'блока', 'блоков')} · ${ne} ${plural3(ne, 'упражнение', 'упражнения', 'упражнений')}` : 'Соревнование';
  return `<section class="nblk">${hd}<button class="card nwo" data-go="workout"><span class="ic">${clI(x.comp ? 'trophy' : 'dumb')}</span>
    <div><b>${clEsc(x.title)}</b><s class="meta">${meta}</s><s class="pill ${st[0]}">${st[0] === 'ok' ? clI('check') : ''}${st[1]}</s></div>${clI('right', 'chev')}</button></section>`;
}
/* Карточки-задачи: первые шаги и «пора чекпоинт» (CHK-2) */
function nTasks() {
  let out = '';
  if (nutChkDue(NC)) out += `<section class="card ntask"><span class="ic">${clI('camera')}</span><div><b>Пора чекпоинт</b><s>Три фото — увидите разницу со стартом</s></div>
    <button class="btn sec sm" data-chknew>Сделать</button></section>`;
  const tasks = clFirstSteps(), nDone = tasks.filter(t => t[1]).length;
  if (nDone < tasks.length && !clS.stepsOff) out += `<section class="card steps">
      <div class="sthw"><button class="sth" id="hidetasks" aria-expanded="${!clS.hideTasks}"><b>Первые шаги</b>${clI('down', clS.hideTasks ? '' : 'up')}<span>${nDone} / ${tasks.length}</span></button>
        <button class="sthx" data-stepsoff>Скрыть</button></div>
      <div class="prog"><i style="width:${nDone / tasks.length * 100}%"></i></div>
      ${clS.hideTasks ? '' : `<div class="tasks">${tasks.map(([t, ok, act, to, tab]) => `<div class="task${ok ? ' ok' : ''}">
        <i class="ck">${ok ? clI('check') : ''}</i><span>${clEsc(t)}</span>
        ${!ok && act ? `<button class="go" ${to === '@howto' ? 'data-howto' : to === 'diary' ? 'data-tomeas' : `data-go="${to}"`}${tab ? ` data-tabgo="${tab}" data-v="${tab}"` : ''}>${clEsc(act)} ${CL_ICON.next}</button>` : ''}</div>`).join('')}</div>`}
    </section>`;
  return out;
}
/* Шкала полукругом и полосы БЖУ (CLI-11) */
function nGauge(eat, norm, st) {
  const pct = norm ? Math.min(1, eat / norm) : 0, arc = 'M14 96 A82 82 0 0 1 178 96';
  return `<svg class="gauge" viewBox="0 0 192 104" aria-hidden="true"><path class="tr" d="${arc}" pathLength="100"/>
    ${pct > 0 ? `<path class="fl ${st}" d="${arc}" pathLength="100" stroke-dasharray="${(pct * 100).toFixed(1)} 100"/>` : ''}</svg>`;
}
function nFoodBlock(d) {
  const on = N_FOODIND.filter(k => nutOn(NC, k));
  if (!on.length) return '';
  const fut = d > TODAY, gv = k => { const x = nGet(d, k); return x ? x.v : 0; }, man = N_FOODIND.some(k => (nGet(d, k) || {}).src === 'manual'), manT = N_FOODIND.some(k => nutByTrainer(NC, d, k));
  let top = '';
  if (nutOn(NC, 'kcal')) {
    const n = nutNorm(NC, 'kcal', d), eat = gv('kcal'), st = nGet(d, 'kcal') ? nutState(NC, 'kcal', d, eat) : '', left = n ? n.v - eat : null;
    top += `<div class="ngau">${nGauge(eat, n && n.v, st)}
      <div class="gv"><b class="${st}">${nutN(eat)}</b><span>${n ? 'из ' + nutN(n.v) + ' ккал' : 'ккал · норма не задана'}</span></div>
      ${n ? `<div class="gl ${left < 0 ? 'bad' : ''}">${left >= 0 ? 'Осталось <b>' + nutN(left) + '</b>' : 'Больше нормы на <b>' + nutN(-left) + '</b>'}</div>` : ''}</div>`;
  }
  const bars = ['p', 'f', 'c', 'fib'].filter(k => nutOn(NC, k)).map(k => {
    const n = nutNorm(NC, k, d), v = gv(k), has = !!nGet(d, k), st = has ? nutState(NC, k, d, v) : '';
    /* сегодня «не меньше» ещё набирается — без красного до конца дня */
    const live = d === TODAY && n && n.rule === 'min' && st === 'bad';
    const pct = n ? Math.min(100, v / (n.rule === 'range' ? n.v2 : n.v) * 100) : 0;
    return `<div class="nbar"><div class="nbh"><span>${nutInd(k).n}</span><span><b class="${live ? '' : st}">${nutN(v)}</b>${n ? ' / ' + nutNormTx(n, k, true).replace(/^[≥≤] /, '') : ' г'}</span></div>
      <div class="nbt"><i class="${live ? 'live' : st}" style="width:${pct}%"></i></div></div>`;
  }).join('');
  const mo = nutMealsOn(NC), meals = mo.map(([m, nm]) => {
    const items = nutFood(NC, d)[m] || [], k = Math.round(nutTot(items).kcal), t = nutMealKcal(NC, m, d);
    return `<div class="mtl${items.length ? ' has' : ''}"><button class="mtm" data-meal="${m}"><b>${nm}</b><s><strong>${nutN(k)}</strong> ${t ? 'из ' + nutN(t) : 'ккал'}</s></button>
      ${fut ? '' : `<button class="mta" data-addfood="${m}" aria-label="Добавить еду: ${nm.toLowerCase()}">${clI('plus')}</button>`}</div>`;
  }).join('');
  return `<section class="nblk" id="nfood">
    <div class="nbhd"><h2>Питание</h2>${man ? `<span class="tag">${manT ? 'внёс тренер' : 'введено вручную'}</span>` : ''}</div>
    <button class="card nfc" data-go="dayfood" aria-label="Вся еда за день">${top}${bars ? `<div class="nbars">${bars}</div>` : ''}</button>
    ${meals ? `<div class="mtls n${mo.length}">${meals}</div>` : ''}
  </section>`;
}
/* Отслеживание (CLI-12): карточка на показатель — кольцо с иконкой, значение против нормы */
const N_TRIC = { sleep: 'moonz', weight: 'scale', steps: 'steps', train: 'dumb', alc: 'glass', cycle: 'drop' };
const nWeekCnt = (d, k) => { const mon = nutMon(d); return nutDays(mon, addDays(mon, 6)).filter(z => z <= TODAY && (nGet(z, k) || {}).v).length; };
function nRing(pct, st, ic) {
  const p = Math.max(0, Math.min(1, pct || 0)) * 100;
  return `<span class="nring ${st}"><svg viewBox="0 0 56 56" aria-hidden="true"><circle class="tr" cx="28" cy="28" r="24" pathLength="100"/>
    ${p > 0 ? `<circle class="fl" cx="28" cy="28" r="24" pathLength="100" stroke-dasharray="${p.toFixed(1)} 100" transform="rotate(-90 28 28)"/>` : ''}</svg><i>${clI(ic)}</i></span>`;
}
function nTrackCard(d, k) {
  const I = nutInd(k), x = nGet(d, k), n = nutNorm(NC, k, d), fut = d > TODAY, v = x ? x.v : null;
  const name = { train: 'Тренировка', alc: 'Алкоголь', cycle: 'День цикла' }[k] || I.n, byT = nutByTrainer(NC, d, k) ? ' · внёс тренер' : '';
  /* да / нет — переключатель за день, под названием счёт за неделю */
  if (I.type === 'bool') {
    return `<div class="card ntr nb" data-row="${k}"><span class="nring flat"><i>${clI(N_TRIC[k])}</i></span>
      <span class="tt"><b>${name}</b>${byT ? `<s>${clEsc(byT.slice(3))}</s>` : ''}</span>
      <button class="srow ntg" role="switch" aria-checked="${!!v}" aria-label="${name}" data-ib="${k}"${fut ? ' disabled' : ''}><i class="tgl"></i></button></div>`;
  }
  /* число — кольцо по норме и поле прямо в карточке */
  let pct = 0, st = '', note = '', ph = '';
  if (k === 'weight') {
    note = n ? 'цель ' + nutFmt(k, n.v) + ' кг' : 'цель не задана';
    const w = v != null ? v : nutWeightAt(NC, d), pv = nutWeightAt(NC, addDays(d, -1)); ph = pv ? nIn(k, pv) : '';
    if (n && w != null) { const s0 = nutWeightAt(NC, n.from); if (s0 != null && s0 !== n.v) { pct = (s0 - w) / (s0 - n.v); if (pct >= 1) st = 'ok'; } }
  } else if (k === 'cycle') {
    const y = nGet(addDays(d, -1), 'cycle'); ph = y ? String(y.v + 1) : ''; note = 'цикл ~28 дней'; pct = v ? v / 28 : 0;
  } else {
    note = n ? 'цель ' + nutNormTx(n, k, true).replace(/^[≥≤] /, '') : 'цель не задана';
    if (n && v != null) { pct = v / (n.rule === 'range' ? n.v2 : n.v); st = nutState(NC, k, d, v); if (st === 'bad' && d === TODAY && n.rule === 'min') st = 'live'; }
  }
  return `<div class="card ntr" data-row="${k}">${nRing(pct, st, N_TRIC[k])}
    <span class="tt"><b>${name}</b><s>${nStIc(st === 'live' ? '' : st)}${clEsc(note + byT)}</s></span>
    <label class="fld nf"><input inputmode="${I.step < 1 ? 'decimal' : 'numeric'}" data-iv="${k}" value="${v != null ? nIn(k, v) : ''}" placeholder="${clEsc(ph)}" aria-label="${name}${I.u ? ', ' + I.u : ''}"${fut ? ' disabled' : ''}>${I.u ? `<span class="unit">${I.u}</span>` : ''}</label></div>`;
}
function nTrackBlock(d) {
  const on = N_DAYIND.filter(k => nutOn(NC, k));
  if (!on.length) return '';
  return `<section class="nblk" id="nind"><div class="nbhd"><h2>Отслеживание</h2>${d > TODAY ? '<span>будущий день</span>' : ''}</div>
    <div class="ntrs">${on.map(k => nTrackCard(d, k)).join('')}</div></section>`;
}
/* Отметка тренировки дня — та же, что у «Завершить тренировку» */
function nSetTrain(d, on) {
  const key = clDayKey(d);
  if (on) { clS.dayDone[key] = true; (STATE.ddone ||= {})[key] = true; } else { delete clS.dayDone[key]; delete (STATE.ddone || {})[key]; }
  nutSetVal(NC, d, 'train', on); clSave(); saveState();
}
/* Пол из учётной записи клиента — в общую модель: от него зависят день цикла и замеры для % жира */
function nSyncSex() {
  const c = client(NC), sx = clProf().sex; if (!c || !sx || c.sex === sx) return;
  c.sex = sx; if (sx === 'ж') nutC(NC).on.cycle = true; saveState();
}
/* Замеры (CLI-13) */
function nBodyCard(d) {
  const m = nutMeasAt(NC, d) || nutMeasLast(NC, d), b = nutBody(NC, m, d);
  if (b.need) { const acc = { 'шея': 'шею', 'талия': 'талию', 'ягодицы': 'ягодицы' }, nd = b.need.map(x => acc[x] || x);
    const tx = nd.length > 1 ? nd.slice(0, -1).join(', ') + ' и ' + nd[nd.length - 1] : nd[0];
    return `<div class="ttl">Состав тела</div><p class="wait">${b.need.includes('рост') ? 'Укажите рост в учётной записи — посчитаем % жира.' : b.need.includes('проверьте обхваты') ? 'Проверьте обхваты: с такими цифрами % жира не считается.' : 'Внесите ' + tx + ' — посчитаем % жира.'}</p>`; }
  return `<div class="ttl">Состав тела${m && m.date !== d ? ' · замер ' + nShort(m.date) : ''}</div>
    <div class="nums"><div><b>${nutN(b.fat, 1)}%</b><span>жира</span></div><div><b>${nutN(b.fatKg, 1)}</b><span>кг жира</span></div><div><b>${nutN(b.lean, 1)}</b><span>кг без жира</span></div></div>
`;
}
function nMeasBlock(d) {
  const m = nutMeasAt(NC, d) || {}, fem = nutFem(NC), fut = d > TODAY;
  return `<section class="nblk mb" id="nmeas"><div class="mb-h"><h2>Замеры</h2><span>Меряйте утром, до еды</span></div>
    <div class="card">${nutGirths(NC).map(z => { const need = z.fat === 'mf' || (z.fat === 'f' && fem), pv = nutMeasPrev(NC, d, z.k);
      return `<div class="mrow${need ? ' need' : ''}"><span class="nm">${z.n}</span>
        <button class="hint" data-hint="${z.k}" aria-label="Как мерить: ${z.n.toLowerCase()}"><span class="q">?</span></button>
        <label class="fld"><input inputmode="decimal" data-mk="${z.k}" value="${nIn(z.k, m[z.k])}" placeholder="${pv != null ? nIn(z.k, pv) : ''}" aria-label="${z.n}, см"${fut ? ' disabled' : ''}><span class="unit">см</span></label></div>`; }).join('')}</div>
    <div class="card res" id="nres">${nBodyCard(d)}</div></section>`;
}
/* Заметка к дню (CLI-14) */
function nNoteBlock(d) {
  const n = nutNote(NC, d);
  return `<section class="nblk"><div class="nbhd"><h2>Заметка к дню</h2></div>
    <button class="card nnote" data-note${d > TODAY ? ' disabled' : ''}><span class="emo">${n ? NUT_MOOD[n.m - 1][0] : clI('smile')}</span>
      <span class="tx"><b>${n ? NUT_MOOD[n.m - 1][1] + ' самочувствие' : 'Как самочувствие?'}</b><s>${n && n.tx ? clEsc(n.tx) : n ? 'Без комментария' : 'Оценка дня и комментарий для тренера'}</s></span>${clI('right', 'chev')}</button></section>`;
}

/* Настройка блоков «Дневника» (CLI-16): порядок и скрытие, только у клиента на этом устройстве */
const N_DBLK = { wo: ['Тренировка', 'Тренировка дня и итоги'], food: ['Питание', 'Калории, БЖУ, приёмы пищи'], track: ['Отслеживание', 'Сон, шаги, вес и другие'],
  meas: ['Замеры', 'Обхваты и состав тела'], note: ['Заметка к дню', 'Самочувствие и комментарий'] };
let nDiaEdit = false, nDiaPeek = null;
const nDia = () => { const s = clS.dia || {}, o = (s.order || []).filter(k => N_DBLK[k]);
  return { order: o.concat(Object.keys(N_DBLK).filter(k => !o.includes(k))), hide: s.hide || {} }; };
const nDiaSave = (o, h) => { clS.dia = { order: o, hide: h }; clSave(); };
const N_DEYE = { on: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  off: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M9.9 5.8A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.8M6.3 7.6C3.9 9.3 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  grip: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14M5 12h14M5 16h14"/></svg>' };
function nDiaCust() {
  const D = nDia();
  return `<p class="dchint">Перетащите блок за <b>≡</b>, чтобы поменять порядок. Глаз — скрыть или показать.</p>
    <div class="dcust" role="list">${D.order.map(k => { const off = !!D.hide[k], [n, s] = N_DBLK[k];
      return `<div class="card dcr${off ? ' off' : ''}" role="listitem" data-dk="${k}">
        <button class="dceye" data-deye="${k}" aria-pressed="${!off}" aria-label="${off ? 'Показать' : 'Скрыть'} «${n}»">${off ? N_DEYE.off : N_DEYE.on}</button>
        <span class="dcn"><b>${n}</b><s>${off ? 'Скрыт' : s}</s></span>
        <button class="dch" data-dgrip="${k}" aria-label="Переместить «${n}»: стрелки вверх и вниз">${N_DEYE.grip}</button></div>`; }).join('')}</div>
    <button class="lnk dcreset" data-dreset>Вернуть как было</button>`;
}
const nDiaBlocks = d => { const D = nDia(), R = { wo: nWorkout, food: nFoodBlock, track: nTrackBlock, meas: nMeasBlock, note: nNoteBlock };
  const vis = D.order.filter(k => !D.hide[k] || k === nDiaPeek);
  return vis.length ? vis.map(k => R[k](d)).join('') : `<button class="card dcempty" data-dcfg>Все блоки скрыты — <b>настроить</b></button>`; };
CL_UI.diary = () => {
  nSyncSex();
  if (nDiaEdit) return `<header class="dhd"><div class="dtt"><b>Блоки дневника</b><span>Порядок и что показывать</span></div>
      <button class="dcdone" data-ddone>Готово</button></header>
    <div class="pg ndi">${nDiaCust()}</div>${nTabs('diary')}`;
  const d = clDate, n = clEvents().filter(e => !clS.read[e.k]).length;
  return `<header class="dhd"><button class="dav av" data-go="me" aria-label="Профиль">${nAva()}</button>
      <div class="dtt"><b>Дневник</b><span>${clEsc(nDayLbl(d))}</span></div>
      <button class="ib dcfg" data-dcfg aria-label="Настроить блоки дневника">${clI('sliders')}</button>
      <button class="ib bell" data-go="feed" aria-label="Лента событий${n ? ', новых: ' + n : ''}">${clI('bell')}${n ? `<b class="badge">${n}</b>` : ''}</button></header>
    <div class="pg ndi">
      ${clFeeBar()}
      ${nWeek(d)}
      ${nTasks()}
      ${nDiaBlocks(d)}
    </div>
    ${nTabs('diary')}`;
};

/* Шит «Как мерить» (BOD-1): фото по полу, пунктир места замера */
const N_GEO = {
  m: { neck: [[180, 85, 311, 210], [306, 364, 183, 7]], shoulders: [[158, 140, 355, 240], [206, 462, 226, 10]], chest: [[158, 140, 355, 240], [254, 416, 282, 8]],
    arm: [[90, 200, 296, 200], [209, 257, 300, 5]], waist: [[158, 310, 355, 240], [253, 420, 405, 8]], belly: [[158, 310, 355, 240], [249, 425, 447, 8]],
    glutes: [[160, 440, 355, 240], [244, 432, 565, 9]], thigh: [[160, 440, 355, 240], [247, 324, 618, 6]] },
  f: { neck: [[182, 100, 311, 210], [318, 357, 198, 6]], shoulders: [[160, 150, 355, 240], [228, 446, 237, 10]], chest: [[160, 150, 355, 240], [262, 413, 300, 8]],
    arm: [[100, 210, 296, 200], [224, 263, 310, 5]], waist: [[160, 320, 355, 240], [262, 411, 400, 8]], belly: [[160, 320, 355, 240], [256, 415, 450, 8]],
    glutes: [[160, 430, 355, 240], [247, 429, 545, 9]], thigh: [[160, 430, 355, 240], [254, 331, 600, 6]] }
};
function nHint(k) {
  const z = NUT_GIRTH.find(x => x.k === k), sx = nutFem(NC) ? 'f' : 'm', [[x0, y0, w, h], [x1, x2, y, dip]] = N_GEO[sx][k];
  const p = `M${x1} ${y} Q${(x1 + x2) / 2} ${y + 2 * dip} ${x2} ${y}`;
  nSheet(`<div class="mh"><div><em>Как мерить</em><h2>${z.n}</h2></div><button class="ib" data-x aria-label="Закрыть">${clI('x')}</button></div>
    <div class="ph"><img src="assets/measure/${sx}-${k}.webp" alt="">
      <svg viewBox="${x0} ${y0} ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="halo" d="${p}"/><path class="ln" d="${p}"/></svg></div>
    <p class="htx"><b>${z.where}.</b> ${z.how}</p>
    <div class="acts"><button class="btn pri" data-x>Понятно</button></div>`);
}
/* Шит заметки дня (DIA-10): ползунок из пяти ступеней и комментарий */
function nNoteSheet(d, after) {
  const n = nutNote(NC, d) || { m: 3, tx: '' };
  nSheet(`${nShHead('Заметка к дню', nDayLbl(d))}
    <div class="mood"><div class="me" id="nme">${NUT_MOOD[n.m - 1][0]}</div><b id="nml">${NUT_MOOD[n.m - 1][1]}</b>
      <input type="range" min="1" max="5" step="1" value="${n.m}" id="nmr" aria-label="Самочувствие"><div class="mts">${NUT_MOOD.map(x => `<span>${x[0]}</span>`).join('')}</div></div>
    <label class="lbl" for="ntx">Комментарий для тренера</label>
    <textarea class="inp ta" id="ntx" rows="3" placeholder="Как прошёл день, что мешало, что получилось">${clEsc(n.tx || '')}</textarea>
    <div class="acts"><button class="btn pri" data-ok>Сохранить</button></div>`, (w, close) => {
    const r = w.querySelector('#nmr');
    r.addEventListener('input', () => { w.querySelector('#nme').textContent = NUT_MOOD[r.value - 1][0]; w.querySelector('#nml').textContent = NUT_MOOD[r.value - 1][1]; });
    w.querySelector('[data-ok]').onclick = () => { nutSetNote(NC, d, { m: +r.value, tx: w.querySelector('#ntx').value.trim() }); close(); clToast('Заметка сохранена — тренер её увидит'); after && after(); };
  });
}
/* Ручной ввод КБЖУ (DIA-6) */
function nKbjuSheet(d, after) {
  const ks = N_FOODIND.filter(k => nutOn(NC, k));
  const row = k => { const I = nutInd(k), x = nGet(d, k), auto = (() => { const it = nutDayFood(NC, d); if (!it.length) return null; return k === 'meals' ? Object.values(nutFood(NC, d)).filter(a => a.length).length : Math.round(nutTot(it)[k]); })();
    return `<div class="gr"><label for="kb-${k}">${I.n}</label><input id="kb-${k}" inputmode="numeric" value="${x && x.src === 'manual' ? nIn(k, x.v) : ''}" placeholder="${auto != null ? nIn(k, auto) : '—'}"><span class="unit">${I.u || 'шт'}</span></div>`; };
  clForm('КБЖУ за день', ks.map(row).join(''), () => true, w => {
    ks.forEach(k => { const v = nP(w.querySelector('#kb-' + k).value); nutSetVal(NC, d, k, v); });
    clToast('Сохранено. Пустое поле — значение из внесённой еды'); after && after();
  }).querySelector('.glist').insertAdjacentHTML('afterend', '<p class="fnote">Ручное значение заменяет посчитанное из еды за этот день. Серым — сколько посчитано сейчас; очистите поле — вернётся автоматическое.</p>');
}

CL_UI_MOUNT.diary = scr => {
  const d = () => clDate;
  const domOrder = () => [...scr.querySelectorAll('.dcr')].map(r => r.dataset.dk);
  const saveDom = () => { nDiaSave(domOrder(), nDia().hide); };
  scr.addEventListener('click', e => {
    if (e.target.closest('[data-dcfg]')) { nDiaEdit = true; nRe(scr); scr.scrollTop = 0; return; }
    if (e.target.closest('[data-ddone]')) { nDiaEdit = false; nDiaPeek = null; nRe(scr); return; }
    const ey = e.target.closest('[data-deye]'); if (ey) { const D = nDia(), k = ey.dataset.deye; D.hide[k] = !D.hide[k]; if (!D.hide[k]) delete D.hide[k]; nDiaSave(domOrder(), D.hide); nRe(scr);
      scr.querySelector(`[data-deye="${k}"]`)?.focus(); return; }
    if (e.target.closest('[data-dreset]')) { delete clS.dia; clSave(); nRe(scr); clToast('Порядок как было, все блоки видны'); }
  });
  /* перетаскивание за ручку: строка едет за пальцем, соседи меняются местами по середине строки */
  scr.addEventListener('pointerdown', e => {
    const g = e.target.closest('[data-dgrip]'); if (!g) return; e.preventDefault();
    const row = g.closest('.dcr'), list = row.parentElement; let y0 = e.clientY;
    row.classList.add('drag'); g.setPointerCapture(e.pointerId);
    const move = ev => {
      /* меняемся с соседями, пока середина строки за серединой соседа — так строка проходит несколько мест за один жест */
      for (let n = 0; n < 8; n++) {
        row.style.transform = `translateY(${ev.clientY - y0}px)`;
        const mid = row.getBoundingClientRect().top + row.offsetHeight / 2, prev = row.previousElementSibling, next = row.nextElementSibling;
        if (prev && mid < prev.getBoundingClientRect().top + prev.offsetHeight / 2) { y0 -= prev.offsetHeight + 8; list.insertBefore(row, prev); }
        else if (next && mid > next.getBoundingClientRect().top + next.offsetHeight / 2) { y0 += next.offsetHeight + 8; list.insertBefore(next, row); }
        else break;
      }
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      row.classList.remove('drag'); row.style.transform = ''; saveDom(); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
  scr.addEventListener('keydown', e => {
    const g = e.target.closest('[data-dgrip]'); if (!g || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault();
    const row = g.closest('.dcr'), sib = e.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling; if (!sib) return;
    if (e.key === 'ArrowUp') row.parentElement.insertBefore(row, sib); else row.parentElement.insertBefore(sib, row);
    saveDom(); g.focus();
  });
  /* Поле показателя: сохраняем по уходу из поля, строку обновляем на месте —
     фокус в соседнем поле не теряется */
  const rowUpd = k => { const r = scr.querySelector(`[data-row="${k}"]`); if (r) r.outerHTML = nTrackCard(d(), k); };
  scr.addEventListener('focusin', e => {
    const i = e.target.closest('[data-iv="cycle"]');
    if (i && !i.value && i.placeholder) { i.value = i.placeholder; nutSetVal(NC, d(), 'cycle', +i.placeholder); }
  });
  scr.addEventListener('change', e => {
    const iv = e.target.closest('[data-iv]');
    if (iv) { const k = iv.dataset.iv, v = nP(iv.value); nutSetVal(NC, d(), k, v); if (k === 'weight') scr.querySelector('#nres').innerHTML = nBodyCard(d());
      const a = document.activeElement; rowUpd(k); if (a && a.dataset && a.dataset.iv && a.dataset.iv !== k) scr.querySelector(`[data-iv="${a.dataset.iv}"]`)?.focus(); return; }
    const mk = e.target.closest('[data-mk]');
    if (mk) { const v = nP(mk.value); nutSetMeas(NC, d(), mk.dataset.mk, v); if (v != null && !clS.measIn) { clS.measIn = true; clSave(); } scr.querySelector('#nres').innerHTML = nBodyCard(d()); }
  });
  scr.addEventListener('click', e => {
    const dt = e.target.closest('[data-date]'); if (dt) { clDate = dt.dataset.date; nRe(scr); return; }
    const wk = e.target.closest('[data-week]'); if (wk) { clDate = addDays(clDate, +wk.dataset.week); nRe(scr); return; }
    if (e.target.closest('[data-stepsoff]')) { clS.stepsOff = true; clSave(); nRe(scr); clToast('Первые шаги скрыты'); return; }
    const ib = e.target.closest('[data-ib]'); if (ib && !ib.disabled) { const k = ib.dataset.ib, on = ib.getAttribute('aria-checked') !== 'true';
      if (k === 'train') nSetTrain(d(), on); else nutSetVal(NC, d(), k, on); rowUpd(k); return; }
    if (e.target.closest('#hidetasks')) { clS.hideTasks = !clS.hideTasks; clSave(); nRe(scr); return; }
    if (e.target.closest('[data-tomeas]')) { scr.querySelector('#nmeas').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => scr.querySelector('[data-mk="neck"]')?.focus({ preventScroll: true }), 400); return; }
    const tg = e.target.closest('[data-tabgo]'); if (tg) clProfOn = tg.dataset.tabgo;
    const h = e.target.closest('[data-hint]'); if (h) { nHint(h.dataset.hint); return; }
    if (e.target.closest('[data-note]')) { nNoteSheet(d(), () => nRe(scr)); return; }
    if (e.target.closest('[data-chknew]')) { nChkNew(() => nRe(scr)); return; }
    const ml = e.target.closest('[data-meal]'); if (ml) { clGo('meal', ml.dataset.meal); return; }
    const af = e.target.closest('[data-addfood]'); if (af) { clGo('food', af.dataset.addfood); return; }
  });
};

/* ═══ Кнопка «+» (CLI-15) ═══ */
const N_TRACK = [['weight', 'Вес', 'scale'], ['sleep', 'Сон', 'moonz'], ['steps', 'Шаги', 'steps'], ['alc', 'Алкоголь', 'glass'], ['cycle', 'День цикла', 'drop'], ['meas', 'Замеры', 'tape'], ['pr', 'Рекорд', 'trophy'], ['note', 'Заметка', 'smile']];
function nPlus() {
  const onDiary = !!document.querySelector('.scr-diary'), d = onDiary ? clDate : TODAY, fut = d > TODAY;
  const day = fut ? TODAY : d;
  const meals = nutMealsOn(NC).map(([m, n]) => `<button class="pt" data-pf="${m}"><span>${clI('food')}</span>${n}</button>`).join('');
  const tr = N_TRACK.filter(([k]) => k === 'meas' || k === 'note' || k === 'pr' || nutOn(NC, k)).map(([k, n, ic]) => `<button class="pt" data-pt="${k}"><span>${clI(ic)}</span>${n}</button>`).join('');
  nSheet(`${nShHead('Что добавим?', nDayLbl(day))}
    ${meals ? `<div class="ncap">Приёмы пищи</div><div class="ngrd mg n${nutMealsOn(NC).length}">${meals}</div>` : ''}
    <div class="ncap">Трекеры</div><div class="ngrd">${tr}</div>`, (w, close) => {
    w.addEventListener('click', e => {
      const f = e.target.closest('[data-pf]'); if (f) { close(); clDate = day; clGo('food', f.dataset.pf); return; }
      const t = e.target.closest('[data-pt]'); if (!t) return; const k = t.dataset.pt; close();
      const re = () => { const s = document.querySelector('.scr'); if (s && s.classList.contains('scr-diary')) nRe(s); };
      if (k === 'note') return nNoteSheet(day, re);
      /* рекорд — та же форма «Новый рекорд», что в «Прогресс → Рекорды» */
      if (k === 'pr') { clGo('progress', 'pr'); setTimeout(() => document.querySelector('.scr-progress [data-addpm]')?.click(), 380); return; }
      if (k === 'meas') { clDate = day; if (nDia().hide.meas) { nDiaPeek = 'meas'; if (onDiary) re(); } if (onDiary) document.querySelector('#nmeas')?.scrollIntoView({ behavior: 'smooth' }); else { clGo('diary'); setTimeout(() => document.querySelector('#nmeas')?.scrollIntoView(), 320); } return; }
      nTrackSheet(day, k, re);
    });
  }, 'plus');
}
/* Короткий шит одного показателя */
function nTrackSheet(d, k, after) {
  const I = nutInd(k), x = nGet(d, k), name = k === 'cycle' ? 'День цикла' : I.n;
  if (I.type === 'bool') {
    const v = x ? !!x.v : null;
    return nSheet(`${nShHead(name, nDayLbl(d))}<p class="nq">${k === 'alc' ? 'Был ли алкоголь в этот день?' : 'Была тренировка в этот день?'}</p>
      <div class="seg2"><button class="opt${v === true ? ' on' : ''}" data-yn="1">Да</button><button class="opt${v === false ? ' on' : ''}" data-yn="0">Нет</button></div>`, (w, close) => {
      w.addEventListener('click', e => { const b = e.target.closest('[data-yn]'); if (!b) return; const on = b.dataset.yn === '1';
        if (k === 'train') nSetTrain(d, on); else nutSetVal(NC, d, k, on); close(); clToast('Записано'); after && after(); });
    });
  }
  const ph = k === 'cycle' ? ((nGet(addDays(d, -1), 'cycle') || {}).v + 1 || '') : k === 'weight' ? nIn(k, nutWeightAt(NC, addDays(d, -1))) : '';
  clForm(name, `<div class="gr"><label for="tq">${name}</label><input id="tq" inputmode="decimal" value="${x ? nIn(k, x.v) : ''}" placeholder="${ph}" autofocus><span class="unit">${I.u}</span></div>`,
    w => nP(w.querySelector('#tq').value) != null, w => { nutSetVal(NC, d, k, nP(w.querySelector('#tq').value)); clToast('Записано'); after && after(); });
  setTimeout(() => document.getElementById('tq')?.focus(), 250);
}

/* ═══ D2. Приём пищи (NUT-1, NUT-7) ═══ */
const nPosRow = (p, i) => `<button class="frow" data-pos="${i}"><span><b>${clEsc(p.n)}</b><s>${nutN(p.g)} ${p.u === 'ml' ? 'мл' : 'г'} · Б ${nutN(p.p)} · Ж ${nutN(p.f)} · У ${nutN(p.c)}</s></span><em>${nutN(p.kcal)}<i>ккал</i></em></button>`;
function nMacroGrid(t, d, scale) {
  return `<div class="mgrid">${['p', 'f', 'c', 'fib'].map(k => { const n = nutNorm(NC, k, d), nv = n ? Math.round((n.rule === 'range' ? n.v2 : n.v) * (scale || 1)) : null;
    return `<div><s>${nutInd(k).n}</s><b>${nutN(t[k])}${nv ? `<i> / ${nutN(nv)}</i>` : ''}</b></div>`; }).join('')}</div>`;
}
CL_UI.meal = (sc, v) => {
  const d = clDate, items = nutFood(NC, d)[v] || [], t = nutTot(items), tg = nutMealKcal(NC, v, d), share = (nutDist(NC)[v] || 0) / 100;
  const yest = nutFood(NC, addDays(d, -1))[v] || [], fut = d > TODAY;
  return `<header class="top"><button class="ib" data-back aria-label="Назад">${CL_ICON.back}</button><div class="t">${nutMealName(v)}<s>${clEsc(nDayLbl(d))}</s></div><span class="ib ghost"></span></header>
  <div class="pg nmeal">
    <section class="card msum"><div class="mkc"><b>${nutN(t.kcal)}</b><span>${tg ? 'из ' + nutN(tg) + ' ккал' : 'ккал'}</span></div>
      ${tg ? `<div class="nbt"><i class="${t.kcal > tg ? 'bad' : 'live'}" style="width:${Math.min(100, t.kcal / tg * 100)}%"></i></div>` : ''}
      ${nMacroGrid(t, d, share || null)}</section>
    ${items.length ? `<div class="card flist">${items.map(nPosRow).join('')}</div>` : `<div class="card empty sm">${clI('food')}<b>Пусто</b><span>Добавьте, что съели — посчитаем КБЖУ</span></div>`}
    ${fut ? '' : `<button class="btn pri" data-go="food" data-v="${v}">${clI('plus')}Добавить еду</button>
    ${yest.length && !items.length ? `<button class="btn sec" data-repeat>${clI('repeat')}Повторить вчерашний ${nutMealName(v).toLowerCase()}</button>` : ''}`}
  </div>${nTabs('diary')}`;
};
CL_UI_MOUNT.meal = scr => {
  scr.addEventListener('click', e => {
    const v = clParse(location.hash).v, d = clDate;
    if (e.target.closest('[data-repeat]')) { (nutFood(NC, addDays(d, -1))[v] || []).forEach(p => nutAddFood(NC, d, v, Object.assign({}, p))); nRe(scr); clToast('Добавлено как вчера'); return; }
    const pr = e.target.closest('[data-pos]'); if (pr) nPosSheet(d, v, +pr.dataset.pos, () => nRe(scr));
  });
};
/* Позиция: количество, удалить, перенести, копировать, в избранное */
function nPosSheet(d, m, i, after) {
  const p = (nutFood(NC, d)[m] || [])[i]; if (!p) return;
  const food = nutFoodById(p.id), fav = nutFav(NC).includes(p.id);
  nSheet(`${nShHead(p.n, nutMealName(m) + ' · ' + nDayLbl(d))}
    <div class="glist"><div class="gr"><label for="pg">Количество</label><input id="pg" inputmode="decimal" value="${p.g}"><span class="unit">г</span></div>
      <div class="gr"><label>Перенести в</label><select id="pm">${NUT_MEALS.map(([k, n]) => `<option value="${k}"${k === m ? ' selected' : ''}>${n}</option>`).join('')}</select>${clI('down')}</div>
      <div class="gr"><label>День</label><input id="pd" type="date" max="${TODAY}" value="${d}"></div></div>
    <div class="acts row3">
      <button class="btn sec" data-copy>${clI('copy')}Копия</button>
      ${food ? `<button class="btn sec" data-fav>${clI('star')}${fav ? 'Убрать' : 'В избранное'}</button>` : ''}
      <button class="btn sec rmt" data-del>${clI('trash')}Удалить</button></div>
    <button class="btn pri" data-ok>Сохранить</button>`, (w, close) => {
    const val = () => ({ g: nP(w.querySelector('#pg').value), m2: w.querySelector('#pm').value, d2: w.querySelector('#pd').value || d });
    const mk = g => food ? nutPos(food, g) : Object.assign({}, p, ['kcal', 'p', 'f', 'c', 'fib'].reduce((o, k) => (o[k] = +(p[k] * g / p.g).toFixed(1), o), {}), { g, kcal: Math.round(p.kcal * g / p.g) });
    w.addEventListener('click', e => {
      if (e.target.closest('[data-del]')) { nutDelFood(NC, d, m, i); close(); clToast('Удалено'); after(); }
      if (e.target.closest('[data-fav]')) { const f = nutFav(NC), j = f.indexOf(p.id); if (j > -1) f.splice(j, 1); else f.push(p.id); saveState(); close(); clToast(j > -1 ? 'Убрано из избранного' : 'В избранном'); }
      if (e.target.closest('[data-copy]')) { const x = val(); nutAddFood(NC, x.d2, x.m2, mk(x.g || p.g)); close(); clToast('Скопировано: ' + nutMealName(x.m2).toLowerCase() + ', ' + nShort(x.d2)); after(); }
      if (e.target.closest('[data-ok]')) { const x = val(); if (!x.g) return; const np = mk(x.g);
        if (x.m2 === m && x.d2 === d) { nutFoodEdit(NC, d)[m][i] = np; saveState(); }
        else { nutDelFood(NC, d, m, i); nutAddFood(NC, x.d2, x.m2, np); clToast('Перенесено'); }
        close(); after(); }
    });
  });
}

/* ═══ D3. Добавить еду (NUT-2…NUT-6) ═══ */
let nQ = '', nFTab = 'recent';
const nU = f => f && f.u === 'ml' ? 'мл' : 'г';
const nAllFood = () => NUT_FOOD.concat(STATE.nutOwn || []);
const nOwnFood = dish => (STATE.nutOwn || []).filter(f => !!f.dish === dish);
const nDefAmt = f => f.por && f.por[0] ? f.por[0] : null;
/* Карточка продукта: название (бренд), ккал и порция, плашки Б/Ж/У, «⋯» */
function nFoodRow(f) {
  const pr = nDefAmt(f), g = pr ? pr[1] : 100, p = nutPos(f, g);
  return `<div class="card fcard"><button class="fcm" data-prod="${f.id}"><b>${clEsc(f.n)}${f.b ? ` <i>(${clEsc(f.b)})</i>` : ''}</b>
      <s><strong>${nutN(p.kcal)} ккал</strong> · ${pr ? clEsc(pr[0]) + ', ' : ''}${nutN(g)} ${nU(f)}${f.dish ? ' · блюдо' : f.own ? ' · моё' : ''}</s>
      <span class="fch"><em>Б: ${nutN(p.p, 1)}</em><em>Ж: ${nutN(p.f, 1)}</em><em>У: ${nutN(p.c, 1)}</em></span></button>
    <button class="fmore" data-fm="${f.id}" aria-label="Действия: ${clEsc(f.n)}">${clI('more')}</button></div>`;
}
const N_FT = [['recent', 'История'], ['fav', 'Избранное'], ['own', 'Мои продукты'], ['dish', 'Мои блюда']];
function nFoodList() {
  const q = nQ.trim().toLowerCase();
  if (q) { const r = nAllFood().filter(f => (f.n + ' ' + (f.b || '')).toLowerCase().includes(q));
    return r.length ? `<div class="flist2">${r.map(nFoodRow).join('')}</div>` : `<div class="card empty sm">${clI('search')}<b>Не нашли</b><span>Создайте свой продукт или введите калории быстро</span></div>
      <button class="btn sec" data-own>${clI('plus')}Создать продукт «${clEsc(nQ.trim())}»</button>`; }
  const ids = nFTab === 'recent' ? nutRecent(NC) : nFTab === 'fav' ? nutFav(NC) : nOwnFood(nFTab === 'dish').map(f => f.id);
  const list = ids.map(nutFoodById).filter(Boolean);
  const empty = { recent: 'Здесь будет то, что вы ели недавно', fav: 'Нажмите «⋯» у продукта → «В избранное»', own: 'Свои продукты — с этикетки или вручную', dish: 'Свои блюда — по рецепту из ингредиентов' }[nFTab];
  const add = nFTab === 'own' ? `<button class="btn sec" data-own>${clI('plus')}Создать продукт</button>` : nFTab === 'dish' ? `<button class="btn sec" data-dish>${clI('plus')}Создать блюдо</button>` : '';
  return (list.length ? `<div class="flist2">${list.map(nFoodRow).join('')}</div>` : `<p class="fnote c">${empty}</p>`) + add;
}
/* Панель приёма внизу: смена приёма без выхода, съедено из доли нормы */
function nMealBar(m) {
  const eat = Math.round(nutTot(nutFood(NC, clDate)[m] || []).kcal), t = nutMealKcal(NC, m, clDate), pct = t ? Math.min(100, eat / t * 100) : 0;
  return `<div class="fmbar"><div class="fmr"><button class="fmsel" data-msel aria-label="Приём пищи: ${nutMealName(m)}, сменить">${clI('food')}<b>${nutMealName(m)}</b>${clI('down')}</button>
    <span class="fmk"><b>${nutN(eat)}</b>${t ? ' / ' + nutN(t) : ''} ккал</span></div><div class="fmp"><i class="${t && eat > t ? 'over' : ''}" style="width:${pct}%"></i></div></div>`;
}
/* Объёмные иконки плиток — сгенерированы, лежат в client/assets/food-ic/ */
const N_FTILES = [['dphoto', 'Скан еды', 'scan'], ['scan', 'Штрихкод', 'barcode'], ['label', 'Этикетка', 'label'], ['own', 'Продукт', 'product'], ['dish', 'Блюдо', 'dish'], ['quick', 'Быстро', 'quick']];
CL_UI.food = (sc, v) => `<header class="top"><button class="ib" data-back aria-label="Назад">${CL_ICON.back}</button><div class="t">Добавить еду<s>${clEsc(nDayLbl(clDate))}</s></div><span class="ib ghost"></span></header>
  <div class="pg nfood">
    <label class="fld nsrch">${clI('search')}<input id="nq" type="search" placeholder="Поиск еды" value="${clEsc(nQ)}" autocomplete="off" aria-label="Поиск еды"></label>
    <div class="ftiles">${N_FTILES.map(([k, n, ic]) => `<button data-${k}><img src="assets/food-ic/${ic}.png" alt="" width="52" height="52">${n}</button>`).join('')}</div>
    <nav class="ftabs" role="tablist">${N_FT.map(([k, n]) => `<button role="tab" aria-selected="${nFTab === k}" class="${nFTab === k ? 'on' : ''}" data-ft="${k}">${n}</button>`).join('')}</nav>
    <div id="nlist">${nFoodList()}</div>
  </div>${nMealBar(v || 'br')}`;
CL_UI_MOUNT.food = scr => {
  const meal = () => clParse(location.hash).v || 'br';
  const list = () => { scr.querySelector('#nlist').innerHTML = nFoodList(); scr.querySelector('.fmbar').outerHTML = nMealBar(meal());
    scr.querySelectorAll('[data-ft]').forEach(b => { const on = b.dataset.ft === nFTab && !nQ.trim(); b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); };
  scr.querySelector('#nq').addEventListener('input', e => { nQ = e.target.value; list(); });
  scr.addEventListener('click', e => {
    const ft = e.target.closest('[data-ft]'); if (ft) { nFTab = ft.dataset.ft; nQ = ''; scr.querySelector('#nq').value = ''; list(); return; }
    const fm = e.target.closest('[data-fm]'); if (fm) { nFoodMenu(nutFoodById(fm.dataset.fm), meal(), list); return; }
    const pr = e.target.closest('[data-prod]'); if (pr) { nProdSheet(nutFoodById(pr.dataset.prod), meal(), list); return; }
    if (e.target.closest('[data-msel]')) { nMealPick(meal(), m => { nView('food', m); setTimeout(list, 30); }); return; }
    if (e.target.closest('[data-quick]')) { nQuickSheet(meal(), list); return; }
    if (e.target.closest('[data-own]')) { nOwnSheet(nQ.trim(), list); return; }
    if (e.target.closest('[data-dish]')) { nDishSheet(list); return; }
    if (e.target.closest('[data-scan]')) { nScanSheet(meal(), list); return; }
    if (e.target.closest('[data-label]')) { nLabelSheet(list); return; }
    if (e.target.closest('[data-dphoto]')) { nPhotoSheet(meal(), list); return; }
  });
};
/* Выбор приёма пищи с панели */
function nMealPick(cur, done) {
  nSheet(`${nShHead('Приём пищи', nDayLbl(clDate))}<div class="glist">${nutMealsOn(NC).map(([m, n]) => { const k = Math.round(nutTot(nutFood(NC, clDate)[m] || []).kcal), t = nutMealKcal(NC, m, clDate);
      return `<button class="srow mpk${m === cur ? ' on' : ''}" data-mp="${m}"><span>${n}</span><s>${nutN(k)}${t ? ' / ' + nutN(t) : ''} ккал</s>${m === cur ? clI('check') : ''}</button>`; }).join('')}</div>`, (w, close) => {
    w.addEventListener('click', e => { const b = e.target.closest('[data-mp]'); if (b) { close(); if (b.dataset.mp !== cur) done(b.dataset.mp); } });
  });
}
/* «⋯» у продукта: добавить порцию, количество, избранное, изменить и удалить своё */
function nFoodMenu(f, m, after) {
  const pr = nDefAmt(f), g = pr ? pr[1] : 100, fav = nutFav(NC).includes(f.id);
  nSheet(`${nShHead(f.n, (f.b ? f.b + ' · ' : '') + nutN(f.k) + ' ккал на 100 ' + nU(f))}<div class="glist fmenu">
    <button class="srow" data-a="add">${clI('plus')}<span>Добавить ${pr ? clEsc(pr[0]) + ', ' : ''}${nutN(g)} ${nU(f)} в «${nutMealName(m)}»</span></button>
    <button class="srow" data-a="qty">${clI('sliders')}<span>Указать количество</span></button>
    <button class="srow" data-a="fav">${clI('star')}<span>${fav ? 'Убрать из избранного' : 'В избранное'}</span></button>
    ${f.own ? `<button class="srow" data-a="edit">${clI('pen')}<span>Изменить</span></button><button class="srow rm" data-a="del">${clI('trash')}<span>Удалить</span></button>` : ''}</div>`, (w, close) => {
    w.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'add') { nutAddFood(NC, clDate, m, nutPos(f, g)); close(); clToast(`${f.n} — ${nutN(g)} ${nU(f)} в «${nutMealName(m)}»`); after(); }
      if (a === 'qty') { close(); setTimeout(() => nProdSheet(f, m, after), 230); }
      if (a === 'fav') { const x = nutFav(NC), j = x.indexOf(f.id); if (j > -1) x.splice(j, 1); else x.push(f.id); saveState(); close(); clToast(j > -1 ? 'Убрано из избранного' : 'В избранном'); after(); }
      if (a === 'edit') { close(); setTimeout(() => f.dish ? nDishSheet(after, f) : nOwnSheet('', after, f), 230); }
      if (a === 'del') { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.querySelector('span').textContent = 'Нажмите ещё раз — удалить насовсем'; return; }
        STATE.nutOwn = (STATE.nutOwn || []).filter(x => x.id !== f.id); const fv = nutFav(NC), j = fv.indexOf(f.id); if (j > -1) fv.splice(j, 1); saveState(); close(); clToast('Удалено'); after(); }
    });
  });
}
/* Продукт: граммы (мл) или порции, КБЖУ на лету */
function nProdSheet(f, m, after) {
  const u = nU(f), por = [[u, 1]].concat((f.por || []).map(([n, g]) => [n + ' · ' + g + ' ' + u, g]));
  nSheet(`${nShHead(f.n, (f.b ? f.b + ' · ' : '') + nutN(f.k) + ' ккал на 100 ' + u)}
    <div class="pq"><label class="fld"><input id="pq" inputmode="decimal" value="${f.por && f.por[0] ? 1 : 100}" aria-label="Количество"></label>
      <div class="srow sel pqu"><select id="pu" aria-label="Единица">${por.map(([n, g], i) => `<option value="${g}"${(f.por && f.por[0] ? i === 1 : i === 0) ? ' selected' : ''}>${clEsc(n)}</option>`).join('')}</select>${clI('down')}</div></div>
    <div class="card pkb" id="pkb"></div>
    <div class="acts"><button class="btn pri" data-ok>Добавить в «${nutMealName(m)}»</button></div>`, (w, close) => {
    const g = () => (nP(w.querySelector('#pq').value) || 0) * +w.querySelector('#pu').value;
    const upd = () => { const p = nutPos(f, g()); w.querySelector('#pkb').innerHTML = `<div><b>${nutN(p.kcal)}</b><s>ккал</s></div><div><b>${nutN(p.p, 1)}</b><s>белки</s></div><div><b>${nutN(p.f, 1)}</b><s>жиры</s></div><div><b>${nutN(p.c, 1)}</b><s>углеводы</s></div><div><b>${nutN(p.fib, 1)}</b><s>клетч.</s></div>`;
      w.querySelector('[data-ok]').disabled = !(g() > 0); };
    w.addEventListener('input', upd); w.addEventListener('change', upd); upd();
    w.querySelector('[data-ok]').onclick = () => { nutAddFood(NC, clDate, m, nutPos(f, Math.round(g()))); close(); clToast(`${f.n} — ${nutN(g())} ${u}`); after && after(); };
  });
}
/* Быстрый ввод (NUT-6) */
function nQuickSheet(m, after) {
  const f = (id, n, u, ph) => `<div class="gr"><label for="${id}">${n}</label><input id="${id}" inputmode="${id === 'qn' ? 'text' : 'decimal'}" placeholder="${ph}">${u ? `<span class="unit">${u}</span>` : ''}</div>`;
  clForm('Быстрый ввод', f('qn', 'Название', '', 'по желанию') + f('qk', 'Калории', 'ккал', 'обязательно') + f('qp', 'Белки', 'г', '—') + f('qf', 'Жиры', 'г', '—') + f('qc', 'Углеводы', 'г', '—'),
    w => nP(w.querySelector('#qk').value) > 0, w => { const q = id => nP(w.querySelector('#' + id).value) || 0;
      nutAddFood(NC, clDate, m, { id: 'quick', n: w.querySelector('#qn').value.trim() || 'Быстрый ввод', g: 0, kcal: q('qk'), p: q('qp'), f: q('qf'), c: q('qc'), fib: 0 });
      clToast('Добавлено в «' + nutMealName(m) + '»'); after && after(); });
}
/* Свой продукт (NUT-5): шаг 1 — обязательное, шаг 2 — другие питательные вещества */
const N_EXTRA = [['fib', 'Клетчатка', 'г'], ['sug', 'Сахар', 'г'], ['na', 'Натрий', 'мг'], ['chol', 'Холестерин', 'мг'], ['kal', 'Калий', 'мг']];
function nOwnSheet(name, after, pre) {
  const e0 = pre && pre.id ? pre : null, P = pre || {};
  const st = { step: 1, n: name || P.n || '', bar: P.bar || '', a: 100, u: P.u === 'ml' ? 'ml' : 'g', k: P.k ?? '', p: P.p ?? '', f: P.f ?? '', c: P.c ?? '' };
  N_EXTRA.forEach(([k]) => st[k] = P[k] ? P[k] : '');
  const inp = (k, ph, mode, u) => `<label class="fld"><input data-o="${k}" inputmode="${mode || 'decimal'}" value="${clEsc(String(st[k] ?? '')).replace('.', ',')}" placeholder="${ph}">${u ? `<span class="unit">${u}</span>` : ''}</label>`;
  const ok = () => !!String(st.n).trim() && nP(st.k) > 0 && nP(st.a) > 0;
  const body = () => st.step === 1 ? `
      <label class="olb">Название продукта<em>*</em></label>${inp('n', 'Мой продукт', 'text')}
      <label class="olb">Штрихкод</label><div class="orow">${inp('bar', '0 000000 000000', 'numeric')}<button class="ib obc" data-obscan aria-label="Сканировать штрихкод">${clI('camera')}</button></div>
      <label class="olb">Вес и единица<em>*</em></label><div class="orow">${inp('a', '100')}<div class="nsegs ou">${[['g', 'г'], ['ml', 'мл']].map(([k, n]) => `<button class="${st.u === k ? 'on' : ''}" data-ou="${k}">${n}</button>`).join('')}</div></div>
      <label class="olb">Питательная ценность<em>*</em> <span>на ${nutN(nP(st.a) || 100)} ${st.u === 'ml' ? 'мл' : 'г'}</span></label>${inp('k', '0', 'decimal', 'ккал')}
      <div class="o3">${[['p', 'Белки'], ['f', 'Жиры'], ['c', 'Углеводы']].map(([k, n]) => `<div><span>${n}</span>${inp(k, '0,0', 'decimal', 'г')}</div>`).join('')}</div>
      <div class="acts"><button class="btn pri" data-onext${ok() ? '' : ' disabled'}>Продолжить</button></div>` : `
      <div class="ohd"><b>Другие питательные вещества</b><s>Поля необязательны. На ${nutN(nP(st.a) || 100)} ${st.u === 'ml' ? 'мл' : 'г'}</s></div>
      ${N_EXTRA.map(([k, n, u]) => `<label class="olb">${n}, ${u}</label>${inp(k, '0', 'decimal', u)}`).join('')}
      <div class="acts"><button class="btn pri" data-osave>${e0 ? 'Сохранить' : 'Создать продукт'}</button><button class="lnk" data-oback>Назад</button></div>`;
  const view = () => `${nShHead(e0 ? 'Изменить продукт' : 'Создать свой продукт')}<div class="ostp"><i class="on"></i><i class="${st.step === 2 ? 'on' : ''}"></i></div><div class="obody">${body()}</div>`;
  nSheet(view(), (w, close) => {
    const sh = w.querySelector('.sheet'), re = () => { sh.innerHTML = '<i class="grab"></i>' + view(); };
    w.addEventListener('input', e => { const k = e.target.dataset.o; if (!k) return; st[k] = e.target.value;
      if (k === 'a') { const l = w.querySelector('.olb span'); if (l) l.textContent = 'на ' + nutN(nP(st.a) || 100) + ' ' + (st.u === 'ml' ? 'мл' : 'г'); }
      const b = w.querySelector('[data-onext]'); if (b) b.disabled = !ok(); });
    w.addEventListener('click', e => {
      const u = e.target.closest('[data-ou]'); if (u) { st.u = u.dataset.ou; re(); return; }
      if (e.target.closest('[data-obscan]')) { st.bar = '4607025392408'; re(); clToast('Штрихкод считан (в прототипе — пример)'); return; }
      if (e.target.closest('[data-onext]') && ok()) { st.step = 2; re(); return; }
      if (e.target.closest('[data-oback]')) { st.step = 1; re(); return; }
      if (e.target.closest('[data-osave]')) {
        const r = 100 / nP(st.a), v = k => +((nP(st[k]) || 0) * r).toFixed(1);
        const x = Object.assign(e0 || { id: 'own' + Date.now(), own: true }, { n: String(st.n).trim(), bar: st.bar || undefined, u: st.u === 'ml' ? 'ml' : undefined,
          k: Math.round((nP(st.k) || 0) * r), p: v('p'), f: v('f'), c: v('c'), por: nP(st.a) !== 100 ? [['упаковка', nP(st.a)]] : (e0 ? e0.por : []) });
        N_EXTRA.forEach(([k]) => { const z = v(k); if (z) x[k] = z; else delete x[k]; });
        if (!e0) (STATE.nutOwn ||= []).push(x); saveState();
        nFTab = 'own'; nQ = ''; const i = document.getElementById('nq'); if (i) i.value = '';
        close(); clToast(e0 ? 'Продукт сохранён' : 'Продукт создан — он в «Мои продукты»'); after && after(); }
    });
  }, 'own');
}
/* Этикетка (NUT-3): фото таблицы КБЖУ → свой продукт с распознанными цифрами */
function nLabelSheet(after) {
  nSheet(`${nShHead('Этикетка', 'Сфотографируйте таблицу пищевой ценности')}
    <div class="scanv lbl"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>${clI('diary')}</div>
    <div class="acts"><button class="btn pri" data-shot>${clI('camera')}Снять (пример)</button><button class="lnk" data-gal>Фото из галереи</button></div>`, (w, close) => {
    w.addEventListener('click', e => {
      if (e.target.closest('[data-shot]')) { close(); setTimeout(() => { clToast('Этикетка распознана — проверьте цифры'); nOwnSheet('Кефир «Домик в деревне» 2,5 %', after, { k: 53, p: 2.9, f: 2.5, c: 4, sug: 4, na: 50, kal: 146, u: 'ml', bar: '4690228006851' }); }, 230); }
      if (e.target.closest('[data-gal]')) clToast('Здесь откроется галерея');
    });
  }, 'scan');
}
/* Своё блюдо — рецепт (NUT-5): обложка, ингредиенты, вес готового и порции, КБЖУ, шаги */
function nDishSheet(after, pre) {
  const e0 = pre && pre.id ? pre : null, P = pre || {};
  const st = { view: 'main', q: '', n: P.n || '', cover: !!P.cover, ing: (P.dish && Array.isArray(P.ing) ? P.ing : []).map(x => x.slice()), out: P.out || '', por: (P.por && P.por[0] ? P.por[0][1] : 250), steps: P.steps || '', kb: 'all', more: false };
  const sumG = () => st.ing.reduce((a, [, g]) => a + (g || 0), 0);
  const tot = () => { const items = st.ing.map(([id, g]) => [nutFoodById(id), g]).filter(([f]) => f), t = nutTot(items.map(([f, g]) => nutPos(f, g)));
    N_EXTRA.slice(1).forEach(([k]) => t[k] = items.reduce((a, [f, g]) => a + (f[k] || 0) * g / 100, 0)); return t; };
  const kbjuHtml = () => { const t = tot(), out = nP(st.out) || sumG() || 1, r = st.kb === 'all' ? 1 : st.kb === '100' ? 100 / out : (nP(st.por) || 0) / out;
    return `<div class="dkk"><b>${nutN(t.kcal * r)}</b> ккал</div><div class="dk3"><div class="pp"><span>Белки</span><b>${nutN(t.p * r, 1)} г</b></div><div class="ff"><span>Жиры</span><b>${nutN(t.f * r, 1)} г</b></div><div class="cc"><span>Углеводы</span><b>${nutN(t.c * r, 1)} г</b></div></div>
      <button class="dkm" data-dmore aria-expanded="${st.more}">Питательные вещества ${clI(st.more ? 'up' : 'down')}</button>
      ${st.more ? `<div class="dkx">${N_EXTRA.map(([k, n, u]) => `<div><span>${n}</span><b>${nutN((t[k] || 0) * r, u === 'мг' ? 0 : 1)} ${u}</b></div>`).join('')}</div>` : ''}`; };
  const main = () => `${nShHead(e0 ? 'Изменить рецепт' : 'Создать рецепт')}
    <button class="dcov${st.cover ? ' on' : ''}" data-cov>${st.cover ? `${clI('food')}<span>Обложка добавлена · заменить</span>` : `${clI('img')}<span>Добавить обложку</span>`}</button>
    <label class="olb">Название блюда<em>*</em></label><label class="fld"><input data-d="n" value="${clEsc(st.n)}" placeholder="Моё блюдо"></label>
    <div class="ohd"><b>Ингредиенты</b>${st.ing.length ? '' : '<s>Добавьте продукты в блюдо</s>'}</div>
    ${st.ing.length ? `<div class="card ings">${st.ing.map(([id, g], i) => { const f = nutFoodById(id) || { n: '—' }; return `<div class="ingr"><span>${clEsc(f.n)}</span><label class="fld"><input data-ig="${i}" inputmode="decimal" value="${g}" aria-label="${clEsc(f.n)}, ${nU(f)}"><span class="unit">${nU(f)}</span></label><button class="ib sm" data-irm="${i}" aria-label="Убрать ${clEsc(f.n)}">${clI('x')}</button></div>`; }).join('')}</div>` : ''}
    <button class="btn sec dadd" data-iadd>${clI('plus')}Добавить</button>
    <div class="ohd"><b>Вес и порции</b></div>
    <div class="o2"><div><span>Готового блюда <button class="dhelp" data-dwh aria-label="Что такое вес готового">${clI('help')}</button></span><label class="fld"><input data-d="out" inputmode="decimal" value="${clEsc(String(st.out))}" placeholder="${nutN(sumG())}"><span class="unit">г</span></label></div>
      <div><span>Одной порции</span><label class="fld"><input data-d="por" inputmode="decimal" value="${clEsc(String(st.por))}"><span class="unit">г</span></label></div></div>
    <div class="ohd"><b>КБЖУ</b></div>
    <div class="nsegs dkb">${[['all', 'Всего'], ['100', '100 г'], ['por', 'Порция']].map(([k, n]) => `<button class="${st.kb === k ? 'on' : ''}" data-kb="${k}">${n}</button>`).join('')}</div>
    <div class="card dkc" id="dkc">${kbjuHtml()}</div>
    <div class="ohd"><b>Пошаговое приготовление</b></div>
    <textarea class="inp ta" data-d="steps" rows="4" placeholder="Распишите рецепт по шагам (необязательно)">${clEsc(st.steps)}</textarea>
    <div class="acts"><button class="btn pri" data-dsave${st.n.trim() && st.ing.length ? '' : ' disabled'}>Сохранить</button></div>`;
  const pick = () => { const q = st.q.trim().toLowerCase(), list = nAllFood().filter(f => !f.dish && (!q || (f.n + ' ' + (f.b || '')).toLowerCase().includes(q)));
    return `<div class="nshh"><button class="ib" data-pback aria-label="Назад к рецепту">${CL_ICON.back}</button><div><b>Ингредиент</b><s>Выберите продукт</s></div></div>
      <label class="fld nsrch">${clI('search')}<input data-pq type="search" placeholder="Поиск продукта" value="${clEsc(st.q)}" autocomplete="off" aria-label="Поиск продукта"></label>
      <div class="card fl pkl">${list.map(f => `<button class="frow" data-pk="${f.id}"><span><b>${clEsc(f.n)}</b><s>${f.b ? clEsc(f.b) + ' · ' : ''}${nutN(f.k)} ккал / 100 ${nU(f)}</s></span>${clI('plus')}</button>`).join('') || '<p class="fnote c">Не нашли</p>'}</div>`; };
  nSheet(main(), (w, close) => {
    const sh = w.querySelector('.sheet'), re = () => { const y = sh.scrollTop; sh.innerHTML = '<i class="grab"></i>' + (st.view === 'pick' ? pick() : main()); sh.scrollTop = st.view === 'pick' ? 0 : y; };
    const kb = () => { const c = w.querySelector('#dkc'); if (c) c.innerHTML = kbjuHtml(); const b = w.querySelector('[data-dsave]'); if (b) b.disabled = !(st.n.trim() && st.ing.length); };
    w.addEventListener('input', e => { const t = e.target;
      if (t.dataset.d) { st[t.dataset.d] = t.value; kb(); return; }
      if (t.dataset.ig != null) { st.ing[+t.dataset.ig][1] = nP(t.value) || 0; const o = w.querySelector('[data-d="out"]'); if (o) o.placeholder = nutN(sumG()); kb(); return; }
      if (t.dataset.pq != null) { st.q = t.value; const l = w.querySelector('.pkl'); const tmp = document.createElement('div'); tmp.innerHTML = pick(); l.innerHTML = tmp.querySelector('.pkl').innerHTML; } });
    w.addEventListener('click', e => {
      if (e.target.closest('[data-cov]')) { st.cover = true; re(); clToast('Обложка добавлена (в прототипе — условно)'); return; }
      if (e.target.closest('[data-iadd]')) { st.view = 'pick'; st.q = ''; re(); setTimeout(() => w.querySelector('[data-pq]')?.focus(), 50); return; }
      if (e.target.closest('[data-pback]')) { st.view = 'main'; re(); return; }
      const pk = e.target.closest('[data-pk]'); if (pk) { const f = nutFoodById(pk.dataset.pk); st.ing.push([f.id, nDefAmt(f) ? nDefAmt(f)[1] : 100]); st.view = 'main'; re(); return; }
      const rm = e.target.closest('[data-irm]'); if (rm) { st.ing.splice(+rm.dataset.irm, 1); re(); return; }
      const k = e.target.closest('[data-kb]'); if (k) { st.kb = k.dataset.kb; w.querySelectorAll('[data-kb]').forEach(b => b.classList.toggle('on', b === k)); kb(); return; }
      if (e.target.closest('[data-dmore]')) { st.more = !st.more; kb(); return; }
      if (e.target.closest('[data-dwh]')) { clToast('Взвесьте блюдо после готовки — вода выкипает, масло впитывается. Пусто — считаем по сумме ингредиентов'); return; }
      if (e.target.closest('[data-dsave]')) {
        const t = tot(), out = nP(st.out) || sumG() || 1, r = 100 / out, v = x => +(x * r).toFixed(1);
        const x = Object.assign(e0 || { id: 'dish' + Date.now(), own: true }, { dish: true, n: st.n.trim(), cover: st.cover, ing: st.ing.map(z => z.slice()), out: nP(st.out) || null, steps: st.steps.trim(),
          k: Math.round(t.kcal * r), p: v(t.p), f: v(t.f), c: v(t.c), fib: v(t.fib || 0), por: [['порция', nP(st.por) || 250]] });
        N_EXTRA.slice(1).forEach(([k]) => { const z = v(t[k] || 0); if (z) x[k] = z; else delete x[k]; });
        if (!e0) (STATE.nutOwn ||= []).push(x); saveState(); nFTab = 'dish';
        close(); clToast(e0 ? 'Рецепт сохранён' : 'Блюдо создано — оно в «Мои блюда»'); after && after(); }
    });
  }, 'dish');
}
/* Штрихкод и этикетка (NUT-3) — в прототипе камера условная */
function nScanSheet(m, after) {
  nSheet(`${nShHead('Штрихкод', 'Наведите камеру на штрихкод')}
    <div class="scanv"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><i class="sl"></i>${clI('barcode')}</div>
    <div class="acts"><button class="btn pri" data-found>Найден продукт (пример)</button><button class="btn sec" data-label>Нет в базе — снять этикетку</button><button class="lnk" data-gal>Фото из галереи</button></div>`, (w, close) => {
    w.addEventListener('click', e => {
      if (e.target.closest('[data-found]')) { close(); setTimeout(() => nProdSheet(nutFoodById('cott'), m, after), 230); }
      if (e.target.closest('[data-label]')) { close(); setTimeout(() => nLabelSheet(after), 230); }
      if (e.target.closest('[data-gal]')) clToast('Здесь откроется галерея');
    });
  }, 'scan');
}
/* Фото блюда (NUT-4): распознанный список, клиент правит и добавляет */
function nPhotoSheet(m, after) {
  const rec = [['salm', 150, true], ['rice', 180, true], ['salad', 120, true], ['bread', 30, false]];
  nSheet(`${nShHead('Фото блюда', 'Проверьте, что распознали')}
    <div class="dshot" aria-hidden="true"><span>🍽</span></div>
    <div class="glist">${rec.map(([id, g, on], i) => { const f = nutFoodById(id); return `<div class="gr ing"><button class="ck${on ? ' on' : ''}" data-rc="${i}" aria-pressed="${on}" aria-label="${clEsc(f.n)}">${clI('check')}</button><label>${clEsc(f.n)}</label><input data-rg="${i}" inputmode="decimal" value="${g}" aria-label="Вес, г"><span class="unit">г</span></div>`; }).join('')}</div>
    <div class="acts"><button class="btn pri" data-ok>Добавить в «${nutMealName(m)}»</button></div>`, (w, close) => {
    w.addEventListener('input', e => { const i = e.target.dataset.rg; if (i != null) rec[i][1] = nP(e.target.value) || 0; });
    w.addEventListener('click', e => { const c = e.target.closest('[data-rc]'); if (c) { const r = rec[c.dataset.rc]; r[2] = !r[2]; c.classList.toggle('on', r[2]); c.setAttribute('aria-pressed', r[2]); }
      if (e.target.closest('[data-ok]')) { const sel = rec.filter(r => r[2] && r[1] > 0); sel.forEach(([id, g]) => nutAddFood(NC, clDate, m, nutPos(nutFoodById(id), g))); close(); clToast('Добавлено: ' + sel.length + ' ' + plural3(sel.length, 'позиция', 'позиции', 'позиций')); after && after(); }
    });
  });
}

/* ═══ D4. Вся еда дня (NUT-8) ═══ */
CL_UI.dayfood = () => {
  const d = clDate, f = nutFood(NC, d), all = Object.values(f).flat(), t = nutTot(all), n = nutNorm(NC, 'kcal', d);
  const secs = NUT_MEALS.filter(([m]) => (f[m] || []).length).map(([m, nm]) => { const it = f[m], tt = nutTot(it);
    return `<div class="dfh"><b>${nm}</b><span>${nutN(tt.kcal)} ккал</span></div><div class="card flist">${it.map((p, i) => nPosRow(p, i).replace('data-pos=', `data-dm="${m}" data-pos=`)).join('')}</div>`; }).join('');
  return `<header class="top"><button class="ib" data-back aria-label="Назад">${CL_ICON.back}</button><div class="t">Вся еда<s>${clEsc(nDayLbl(d))}</s></div><span class="ib ghost"></span></header>
  <div class="pg nmeal">
    <section class="card msum"><div class="mkc"><b>${nutN(t.kcal)}</b><span>${n ? 'из ' + nutN(n.v) + ' ккал' : 'ккал'}</span></div>${nMacroGrid(t, d)}</section>
    ${secs || `<div class="card empty sm">${clI('food')}<b>Пусто</b><span>За этот день еды нет</span></div>`}
    ${d > TODAY ? '' : `<button class="lnk nman" data-kbju>Ввести КБЖУ вручную</button>`}
  </div>${nTabs('diary')}`;
};
CL_UI_MOUNT.dayfood = scr => scr.addEventListener('click', e => { if (e.target.closest('[data-kbju]')) return nKbjuSheet(clDate, () => nRe(scr));
  const p = e.target.closest('[data-pos]'); if (p) nPosSheet(clDate, p.dataset.dm, +p.dataset.pos, () => nRe(scr)); });

/* ═══ G1. Прогресс (PRG) ═══ */
let nPer = 'week', nAt = TODAY, nTip = {}, nSegSel = {}, nCmp = [], nAng = 'front';
const N_PER = [['week', 'Неделя'], ['month', 'Месяц'], ['q', '3 месяца'], ['year', 'Год']];
function nRange() {
  const a = D(nAt);
  if (nPer === 'week') { const f = nutMon(nAt); return { from: f, to: addDays(f, 6), byW: false, lbl: D(f).getDate() + (D(f).getMonth() === D(addDays(f, 6)).getMonth() ? '' : ' ' + MONTHS[D(f).getMonth()]) + '–' + D(addDays(f, 6)).getDate() + ' ' + MONTHS[D(addDays(f, 6)).getMonth()] }; }
  if (nPer === 'month') { const f = iso(new Date(a.getFullYear(), a.getMonth(), 1)), t = iso(new Date(a.getFullYear(), a.getMonth() + 1, 0)); return { from: f, to: t, byW: false, lbl: MONTHS_N[a.getMonth()] + ' ' + a.getFullYear() }; }
  if (nPer === 'q') { const f = iso(new Date(a.getFullYear(), a.getMonth() - 2, 1)), t = iso(new Date(a.getFullYear(), a.getMonth() + 1, 0)); return { from: f, to: t, byW: true, lbl: MONTHS_N[D(f).getMonth()] + ' — ' + MONTHS_N[a.getMonth()].toLowerCase() + ' ' + a.getFullYear() }; }
  const f = a.getFullYear() + '-01-01', t = a.getFullYear() + '-12-31'; return { from: f, to: t, byW: true, lbl: String(a.getFullYear()) };
}
const nShift = dir => { const a = D(nAt); if (nPer === 'week') nAt = addDays(nAt, 7 * dir); else if (nPer === 'month') nAt = iso(new Date(a.getFullYear(), a.getMonth() + dir, 1)); else if (nPer === 'q') nAt = iso(new Date(a.getFullYear(), a.getMonth() + 3 * dir, 1)); else nAt = iso(new Date(a.getFullYear() + dir, 0, 1)); if (nAt > TODAY) nAt = TODAY; };
/* Столбцы: цвет по DIA-7, линия нормы, касание — значение */
function nBars(key, ser, norm, opt) {
  opt = opt || {};
  const W = 320, H = 132, B = 20, n = ser.length, vals = ser.map(s => s.v).filter(v => v != null);
  if (!vals.length) return `<div class="nodata">Нет данных за этот период</div>`;
  const nv = norm ? (norm.rule === 'range' ? norm.v2 : norm.v) : null, top = Math.max(...vals, nv || 0) * 1.12 || 1;
  const bw = W / n, y = v => H - B - (v / top) * (H - B - 6);
  const tip = nTip[key];
  const bars = ser.map((s, i) => { const x = i * bw + bw * .18, w = Math.max(1.5, bw * .64);
    const h = s.v == null ? 0 : Math.max(s.v > 0 ? 2 : 0, H - B - y(s.v));
    return `<g data-tip="${key}|${i}"><rect class="hit" x="${i * bw}" y="0" width="${bw}" height="${H - B}"/>${s.v != null ? `<rect class="b ${opt.plain ? '' : s.st}${tip === i ? ' sel' : ''}" x="${x.toFixed(1)}" y="${(H - B - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(3, w / 2).toFixed(1)}"/>` : ''}</g>`; }).join('');
  const lbls = ser.map((s, i) => { let t = '';
    if (n <= 7) t = NUT_WD[i]; else if (!opt.byW) { const dd = D(s.d).getDate(); t = [1, 8, 15, 22, 29].includes(dd) ? dd : ''; }
    else { const m = D(s.d), pm = i ? D(ser[i - 1].d) : null; t = !pm || pm.getMonth() !== m.getMonth() ? MONTHS_N[m.getMonth()].slice(0, 3).toLowerCase() : ''; }
    return t !== '' ? `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${H - 5}">${t}</text>` : ''; }).join('');
  const nl = nv ? `<line class="nl" x1="0" x2="${W}" y1="${y(nv).toFixed(1)}" y2="${y(nv).toFixed(1)}"/>` + (norm.rule === 'range' ? `<line class="nl" x1="0" x2="${W}" y1="${y(norm.v).toFixed(1)}" y2="${y(norm.v).toFixed(1)}"/>` : '') : '';
  return `<svg class="bars" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="График">${bars}${nl}${lbls}</svg>`;
}
/* Линия по точкам: вес, замеры, состав тела */
function nLine(key, pts, goal, unit, dig) {
  if (!pts.length) return `<div class="nodata">Нет данных за этот период</div>`;
  const W = 320, H = 132, B = 20, vs = pts.map(p => p[1]).concat(goal != null ? [goal] : []);
  let lo = Math.min(...vs), hi = Math.max(...vs); if (hi - lo < 1) { lo -= 1; hi += 1; } const pad = (hi - lo) * .15; lo -= pad; hi += pad;
  const t0 = D(pts[0][0]).getTime(), t1 = D(pts[pts.length - 1][0]).getTime() || t0 + 1;
  const x = d => pts.length === 1 ? W / 2 : 8 + (D(d).getTime() - t0) / Math.max(1, t1 - t0) * (W - 16), y = v => 6 + (hi - v) / (hi - lo) * (H - B - 12);
  const tip = nTip[key];
  const path = pts.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join(' ');
  const gl = goal != null ? `<line class="nl" x1="0" x2="${W}" y1="${y(goal).toFixed(1)}" y2="${y(goal).toFixed(1)}"/>` : '';
  const dots = pts.map((p, i) => `<g data-tip="${key}|${i}"><circle class="hit" cx="${x(p[0]).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="14"/><circle class="dt${tip === i ? ' sel' : ''}" cx="${x(p[0]).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="${tip === i ? 5 : 3.5}"/></g>`).join('');
  return `<svg class="bars ln" viewBox="0 0 ${W} ${H}" role="img" aria-label="График">${gl}<path class="pl" d="${path}"/>${dots}
    <text x="4" y="${H - 5}" text-anchor="start">${nShort(pts[0][0])}</text>${pts.length > 1 ? `<text x="${W - 4}" y="${H - 5}" text-anchor="end">${nShort(pts[pts.length - 1][0])}</text>` : ''}</svg>`;
}
function nStatCard(k, R) {
  const I = nutInd(k), n = nutNorm(NC, k, R.to > TODAY ? TODAY : R.to), ser = nutSeries(NC, k, R.from, R.to, R.byW);
  if (k === 'train') ser.forEach(s => { if (!R.byW) { const x = nGet(s.d, 'train'); s.v = x ? (x.v ? 1 : 0) : null; s.st = ''; } });
  const days = nutDays(R.from, R.to > TODAY ? TODAY : R.to), a = nutAgg(NC, k, days);
  const tip = nTip[k] != null && ser[nTip[k]] ? ser[nTip[k]] : null;
  let sum;
  if (I.sum === 'days') sum = `Дней: <b>${a.v} из ${a.of}</b>`;
  else sum = a.v == null ? 'Нет данных' : `В среднем: <b>${nutFmt(k, a.v)}${I.u ? ' ' + I.u : ''}</b>`;
  if (tip) sum = `${R.byW ? 'Неделя с ' : ''}${nShort(tip.d)}: <b>${tip.v == null ? '—' : I.type === 'bool' && !R.byW ? (tip.v ? 'да' : 'нет') : nutFmt(k, tip.v) + (I.u ? ' ' + I.u : '')}</b>`;
  const st = nPer === 'week' && n ? nutAggState(NC, k, days, a) : '';
  const bn = R.byW && (I.rule === 'wmin' || I.rule === 'wmax') ? n : !R.byW && (I.rule === 'wmin' || I.rule === 'wmax') ? null : n;
  return `<section class="card stc"><div class="sth2"><b>${k === 'train' ? 'Тренировки' : I.n}</b>${n ? `<span>Норма: ${nutNormTx(n, k, true)}</span>` : '<span>Норма не задана</span>'}</div>
    <div class="sts ${tip ? '' : st}">${tip ? '' : nStIc(st)}${sum}</div>${nBars(k, ser, bn, { byW: R.byW, plain: I.type === 'bool' && !R.byW })}</section>`;
}
function nSegCard(key, title, segs, body, right) {
  const on = nSegSel[key] && segs.some(s => s[0] === nSegSel[key]) ? nSegSel[key] : segs[0][0];
  return `<section class="card stc"><div class="sth2"><b>${title}</b>${right ? `<span>${right(on)}</span>` : ''}</div>
    <div class="nsegs sm${segs.length > 4 ? ' scroll' : ''}">${segs.map(([k, n]) => `<button class="${k === on ? 'on' : ''}" data-sg="${key}|${k}">${n}</button>`).join('')}</div>${body(on)}</section>`;
}
function nStat() {
  const R = nRange(), last = R.to >= TODAY, out = [];
  const cur = nutRange => nutRange;
  out.push(`<div class="perb"><div class="srow sel per"><select id="nper" aria-label="Период">${N_PER.map(([k, n]) => `<option value="${k}"${k === nPer ? ' selected' : ''}>${n}</option>`).join('')}</select>${clI('down')}</div>
    <button class="ib sm" data-pshift="-1" aria-label="Раньше">${clI('left')}</button><b>${clEsc(R.lbl)}</b><button class="ib sm" data-pshift="1" aria-label="Позже"${last ? ' disabled' : ''}>${clI('right')}</button></div>`);
  if (nutOn(NC, 'kcal')) out.push(nStatCard('kcal', R));
  const mac = ['p', 'f', 'c', 'fib'].filter(k => nutOn(NC, k));
  if (mac.length) out.push(nSegCard('mac', 'БЖУ', mac.map(k => [k, k === 'fib' ? 'Клетчатка' : nutInd(k).n]), k => { const c = nStatCard(k, R); return c.slice(c.indexOf('<div class="sts')).replace(/<\/section>$/, ''); },
    k => { const n = nutNorm(NC, k); return n ? 'Норма: ' + nutNormTx(n, k, true) : 'Норма не задана'; }));
  if (nutOn(NC, 'weight')) { const pts = nutDays(R.from, R.to > TODAY ? TODAY : R.to).map(d => [d, (nGet(d, 'weight') || {}).v]).filter(p => p[1] != null);
    const ws = R.byW ? Object.values(pts.reduce((o, p) => { const m = nutMon(p[0]); (o[m] ||= []).push(p[1]); return o; }, {})).map((a, i, arr) => a) : null;
    const pts2 = R.byW ? Object.entries(pts.reduce((o, p) => { const m = nutMon(p[0]); (o[m] ||= []).push(p[1]); return o; }, {})).map(([m, a]) => [m, a.reduce((s, x) => s + x, 0) / a.length]) : pts;
    const g = nutNorm(NC, 'weight'), lv = pts.length ? pts[pts.length - 1][1] : null, tip = nTip.weight != null && pts2[nTip.weight] ? pts2[nTip.weight] : null;
    const ch = pts.length > 1 ? pts[pts.length - 1][1] - pts[0][1] : 0;
    out.push(`<section class="card stc"><div class="sth2"><b>Вес${lv != null ? ' · ' + nutN(lv, 1) + ' кг' : ''}</b><span>${g ? 'Цель: ' + nutN(g.v, 1) + ' кг' : 'Цель не задана'}</span></div>
      <div class="sts">${tip ? `${nShort(tip[0])}: <b>${nutN(tip[1], 1)} кг</b>` : pts.length ? `В среднем: <b>${nutN(pts.reduce((s, p) => s + p[1], 0) / pts.length, 1)} кг</b>${ch ? ` · за период ${ch > 0 ? '+' : '−'}${nutN(Math.abs(ch), 1)} кг` : ''}` : 'Нет данных'}</div>
      ${nLine('weight', pts2, g ? g.v : null)}</section>`); }
  const ms = nutMeas(NC).filter(m => m.date >= R.from && m.date <= R.to);
  out.push(nSegCard('body', 'Состав тела', [['fat', '% жира'], ['fatKg', 'Масса жира'], ['lean', 'Без жира']], k => {
    const pts = ms.map(m => [m.date, nutBody(NC, m)[k]]).filter(p => p[1] != null), u = k === 'fat' ? '%' : 'кг', tip = nTip['b' + k] != null ? pts[nTip['b' + k]] : null;
    return `<div class="sts">${tip ? `${nShort(tip[0])}: <b>${nutN(tip[1], 1)} ${u}</b>` : pts.length ? `Последний: <b>${nutN(pts[pts.length - 1][1], 1)} ${u}</b>${pts.length > 1 ? ` · ${pts[pts.length - 1][1] - pts[0][1] > 0 ? '+' : '−'}${nutN(Math.abs(pts[pts.length - 1][1] - pts[0][1]), 1)}` : ''}` : 'Нет данных'}</div>${nLine('b' + k, pts)}`; }));
  out.push(nSegCard('girth', 'Замеры', nutGirths(NC).map(g => [g.k, g.n]), k => {
    const pts = ms.filter(m => m[k] != null).map(m => [m.date, m[k]]), tip = nTip['g' + k] != null ? pts[nTip['g' + k]] : null;
    return `<div class="sts">${tip ? `${nShort(tip[0])}: <b>${nutN(tip[1], 1)} см</b>` : pts.length ? `Последний: <b>${nutN(pts[pts.length - 1][1], 1)} см</b>${pts.length > 1 ? ` · ${pts[pts.length - 1][1] - pts[0][1] > 0 ? '+' : '−'}${nutN(Math.abs(pts[pts.length - 1][1] - pts[0][1]), 1)} см` : ''}` : 'Нет данных'}</div>${nLine('g' + k, pts)}`; }));
  ['sleep', 'steps', 'train', 'alc', 'meals'].filter(k => nutOn(NC, k)).forEach(k => out.push(nStatCard(k, R)));
  /* Самочувствие — из заметок дня */
  const md = R.byW ? (() => { const o = []; for (let m = nutMon(R.from); m <= R.to; m = addDays(m, 7)) o.push({ d: m, v: nutMoodAvg(NC, nutDays(m, addDays(m, 6)).filter(x => x <= TODAY)), st: '' }); return o; })()
    : nutDays(R.from, R.to).map(d => { const n = d <= TODAY ? nutNote(NC, d) : null; return { d, v: n ? n.m : null, st: '' }; });
  const mv = nutMoodAvg(NC, nutDays(R.from, R.to > TODAY ? TODAY : R.to)), mt = nTip.mood != null ? md[nTip.mood] : null;
  out.push(`<section class="card stc"><div class="sth2"><b>Самочувствие</b><span>из 5</span></div>
    <div class="sts">${mt ? `${nShort(mt.d)}: <b>${mt.v == null ? '—' : R.byW ? nutN(mt.v, 1) : NUT_MOOD[mt.v - 1][0] + ' ' + NUT_MOOD[mt.v - 1][1].toLowerCase()}</b>` : mv ? `В среднем: <b>${nutN(mv, 1)}</b> ${NUT_MOOD[Math.round(mv) - 1][0]}` : 'Нет заметок'}</div>${nBars('mood', md, null, { byW: R.byW, plain: true })}</section>`);
  return out.join('');
}
/* Чекпоинты (CHK-3, CHK-4) */
const nSil = (ang, lbl) => `<div class="sil a-${ang}" aria-label="${lbl}"><svg viewBox="0 0 60 120" aria-hidden="true">${ang === 'side'
  ? '<circle cx="31" cy="14" r="9"/><path d="M27 25h9c3 8 4 18 3 30l-2 26 1 34h-7l-2-32-3 32h-6l1-36-2-24c-2-12 2-22 8-30z"/>'
  : '<circle cx="30" cy="14" r="9"/><path d="M19 26h22c5 1 7 5 8 10l4 26h-5l-5-22-1 20 2 54h-8l-5-40-5 40h-8l2-54-1-20-5 22h-5l4-26c1-5 3-9 8-10z"/>'}</svg><span>${lbl}</span></div>`;
const N_ANG = [['front', 'Спереди'], ['side', 'Сбоку'], ['back', 'Сзади']];
function nChkView() {
  const L = nutChk(NC), st = L[0];
  if (!L.length) return `<div class="card empty">${clI('camera')}<b>Чекпоинтов нет</b><span>Первый — три фото на старте</span></div><button class="btn pri" data-chknew>${clI('camera')}Сделать чекпоинт</button>`;
  const df = (a, b, u, dig) => a == null || b == null || a === b ? '' : `<s>${a - b > 0 ? '+' : '−'}${nutN(Math.abs(a - b), dig)}${u}</s>`;
  /* лента вниз: новые сверху, старт — последним */
  const cards = L.map((c, i) => [c, i]).reverse().map(([c, i]) => `<div class="card ncp${nCmp.includes(i) ? ' sel' : ''}"><div class="chph">${N_ANG.map(([a, n]) => nSil(a, n)).join('')}</div>
      <div class="ncpd"><b>${clEsc(clFullDate(c.date))}</b>${c.start ? '<span class="tag">старт</span>' : ''}</div>
      <div class="ncpn"><div><s>Вес</s><b>${nutN(c.w, 1)}</b>${i ? df(c.w, st.w, '', 1) : ''}</div><div><s>% жира</s><b>${nutN(c.fat, 1)}</b>${i ? df(c.fat, st.fat, '', 1) : ''}</div><div><s>Талия</s><b>${nutN(c.waist, 1)}</b>${i ? df(c.waist, st.waist, '', 1) : ''}</div></div>
      <button class="btn sec sm" data-cmp="${i}" aria-pressed="${nCmp.includes(i)}">${nCmp.includes(i) ? clI('check') + 'Выбран' : 'Сравнить'}</button></div>`).join('');
  let cmp = '';
  if (nCmp.length === 2) { const [a, b] = nCmp.slice().sort((x, y) => x - y).map(i => L[i]);
    cmp = `<section class="card cmpv"><div class="sth2"><b>Сравнение</b><span>${nShort(a.date)} → ${nShort(b.date)}</span></div>
      <div class="nsegs sm">${N_ANG.map(([k, n]) => `<button class="${nAng === k ? 'on' : ''}" data-ang="${k}">${n}</button>`).join('')}</div>
      <div class="cmpp">${nSil(nAng, clFullDate(a.date))}${nSil(nAng, clFullDate(b.date))}</div>
      ${[['w', 'Вес', ' кг'], ['fat', '% жира', '%'], ['waist', 'Талия', ' см'], ['chest', 'Грудь', ' см'], ['glutes', 'Ягодицы', ' см']].map(([k, n, u]) => `<div class="trow"><span>${n}</span><span>${nutN(a[k], 1)} → <b>${nutN(b[k], 1)}${u}</b> ${df(b[k], a[k], '', 1)}</span></div>`).join('')}</section>`; }
  return `${nutChkDue(NC) ? `<section class="card ntask"><span class="ic">${clI('camera')}</span><div><b>Пора чекпоинт</b><s>Каждые ${nutC(NC).chkEvery} мес. — так задал тренер</s></div><button class="btn sec sm" data-chknew>Сделать</button></section>` : ''}
    ${nCmp.length === 2 ? cmp : ''}<div class="chks">${cards}</div>`;
}
/* Новый чекпоинт (CHK-2): три фото, вес и обхваты — из последних данных */
function nChkNew(after) {
  /* чекпоинт — только фото; вес, обхваты и % жира подтягиваются из дневника на эту дату */
  const m = nutMeasLast(NC, TODAY) || {}, w = nutWeightAt(NC, TODAY), b = nutBody(NC, m, TODAY), shots = new Set();
  const nums = [w != null ? `вес ${nutN(w, 1)} кг` : '', b.fat != null ? `жир ${nutN(b.fat, 1)} %` : '', m.waist != null ? `талия ${nutN(m.waist, 1)} см` : ''].filter(Boolean);
  nSheet(`${nShHead('Чекпоинт', nDayLbl(TODAY))}
    <p class="chkh">Три фото в одной позе и при одном свете — так разница видна честно.</p>
    <div class="chph big">${N_ANG.map(([a, n]) => `<button class="sil add" data-shot="${a}" aria-pressed="false"><span>${clI('camera')}</span>${n}</button>`).join('')}</div>
    <div class="chkd">${clI('diary')}<span>${nums.length ? 'Из дневника: ' + nums.join(' · ') : 'Вес и замеры возьмём из дневника, когда внесёте'}</span></div>
    <div class="acts"><button class="btn pri" data-ok disabled>Сохранить чекпоинт</button></div>`, (sh, close) => {
    sh.addEventListener('click', e => { const s = e.target.closest('[data-shot]');
      if (s && !shots.has(s.dataset.shot)) { shots.add(s.dataset.shot); s.classList.add('done'); s.setAttribute('aria-pressed', 'true'); s.querySelector('span').innerHTML = clI('check'); sh.querySelector('[data-ok]').disabled = false; clToast('Фото добавлено (в прототипе — условно)'); }
      if (e.target.closest('[data-ok]') && shots.size) {
        nutChk(NC).push({ date: TODAY, photos: [...shots], w, fat: b.fat, waist: m.waist, chest: m.chest, glutes: m.glutes }); saveState(); close(); clToast('Чекпоинт сохранён — тренер его увидит'); after && after(); } });
  });
}
/* Прогресс по замерам (PRG): список как в «Рекордах» — вес, % жира, включённые обхваты;
   нажатие раскрывает график с начала. Цвет: вес — к цели, % жира — вниз зелёным, обхваты — нейтрально */
let nMsel = null;
function nMeasSeries() {
  const M = nutMeas(NC), out = [];
  const wDays = M.map(m => m.date); if (!wDays.includes(TODAY)) wDays.push(TODAY);
  const w = wDays.map(d => [d, nutWeightAt(NC, d)]).filter(x => x[1] != null);
  out.push({ k: 'w', n: 'Вес', u: 'кг', ser: w.filter((x, i) => !i || x[1] !== w[i - 1][1] || i === w.length - 1) });
  out.push({ k: 'fat', n: '% жира', u: '%', ser: M.map(m => [m.date, nutBody(NC, m, m.date).fat]).filter(x => x[1] != null) });
  nutGirths(NC).forEach(g => out.push({ k: g.k, n: g.n, u: 'см', ser: M.filter(m => m[g.k] != null).map(m => [m.date, m[g.k]]) }));
  return out.filter(r => r.ser.length);
}
function nMeasProg() {
  const R = nMeasSeries();
  if (!R.length) return `<div class="card empty">${clI('tape')}<b>Замеров нет</b><span>Внесите первый в «Дневнике» — здесь появится динамика</span></div><button class="btn pri pbtn" data-mgo>${clI('plus')}Внести замер</button>`;
  if (nMsel == null || (nMsel && !R.some(r => r.k === nMsel))) nMsel = (R.find(r => r.ser.length > 1) || R[0]).k;
  const wg = nutNorm(NC, 'weight'), wDir = wg && wg.v != null ? Math.sign(wg.v - (R[0].ser[0] || [0, wg.v])[1]) : 0;
  const cls = (k, d) => !d ? '' : k === 'w' ? (wDir ? (Math.sign(d) === wDir ? 'up' : 'dn') : '') : k === 'fat' ? (d < 0 ? 'up' : 'dn') : '';
  const r1 = v => Math.round(v * 10) / 10;
  return `<div class="card plist acc">${R.map(r => { const on = r.k === nMsel, L = r.ser[r.ser.length - 1], P = r.ser[r.ser.length - 2], F = r.ser[0];
      const dp = P ? r1(L[1] - P[1]) : 0, d0 = r1(L[1] - F[1]);
      return `<button class="prow${on ? ' on' : ''}" data-msr="${r.k}" aria-expanded="${on}"><span><b>${r.n}</b><s>${r.ser.length > 1 ? 'обновлён ' + clShortDate(L[0]) : 'один замер'}</s></span>
        <span class="pv">${clNum(L[1], true)}<i>${r.u === '%' ? '%' : r.u}</i>${dp ? `<s class="dlt ${cls(r.k, dp)}">${clDelta(dp, r.u, true)}</s>` : ''}</span>${clI('down', 'chev')}</button>
        ${on ? `<div class="pexp">${r.ser.length > 1 && d0 ? `<div class="since l"><span class="dlt ${cls(r.k, d0)}">${clDelta(d0, r.u, true)}</span> с ${clShortDate(F[0])}</div>` : ''}${r.ser.length > 1 ? clChart(r.ser, r.u, true) : '<div class="nochart">График появится после второго замера</div>'}</div>` : ''}`; }).join('')}</div>
    <button class="btn pri pbtn" data-mgo>${clI('plus')}Внести замер</button>
    <p class="pnote">Замеры вносятся в «Дневнике». Тренер видит ту же динамику.</p>`;
}
/* Липкие сегменты: отмечаем, когда прилипли, чтобы подложить сплошной фон */
document.addEventListener('scroll', e => { const t = e.target.querySelector && e.target.querySelector('.ptabs'); if (!t) return;
  t.classList.toggle('stuck', t.getBoundingClientRect().top - e.target.getBoundingClientRect().top <= parseFloat(getComputedStyle(t).top) + 1 && e.target.scrollTop > 0); }, true);
CL_UI.progress = (sc, v) => {
  v = v || 'stat';
  const body = v === 'chk' ? nChkView() : v === 'pr' ? clPrTab() : v === 'meas' ? nMeasProg() : nStat();
  return `<header class="hhead"><div class="wmk">Прогресс</div></header>
  <div class="pg nprog">
    <nav class="ptabs p4" role="tablist">${[['stat', 'Статистика'], ['pr', 'Рекорды'], ['meas', 'Замеры'], ['chk', 'Чекпоинты']].map(([k, n]) => `<button role="tab" aria-selected="${k === v}" class="${k === v ? 'on' : ''}" data-pv="${k}">${n}</button>`).join('')}</nav>
    <div class="pbody">${body}</div>
  </div>${nTabs('progress')}`;
};
CL_UI_MOUNT.progress = scr => {
  /* Рекорды — те же, что были в профиле: обработчики профиля перерисовывают этот экран */
  scr.dataset.id = 'progress';
  CL_UI_MOUNT.profile(scr);
  scr.addEventListener('change', e => { if (e.target.id === 'nper') { nPer = e.target.value; nAt = TODAY; nTip = {}; nRe(scr); } });
  scr.addEventListener('click', e => {
    const pv = e.target.closest('[data-pv]'); if (pv) { nView('progress', pv.dataset.pv); return; }
    const ps = e.target.closest('[data-pshift]'); if (ps && !ps.disabled) { nShift(+ps.dataset.pshift); nTip = {}; nRe(scr); return; }
    const tp = e.target.closest('[data-tip]'); if (tp) { const [k, i] = tp.dataset.tip.split('|'); nTip[k] = nTip[k] === +i ? null : +i; nRe(scr); return; }
    const sg = e.target.closest('[data-sg]'); if (sg) { const [k, x] = sg.dataset.sg.split('|'); nSegSel[k] = x; nRe(scr); return; }
    const cm = e.target.closest('[data-cmp]'); if (cm) { const i = +cm.dataset.cmp, j = nCmp.indexOf(i); if (j > -1) nCmp.splice(j, 1); else { nCmp.push(i); if (nCmp.length > 2) nCmp.shift(); } nRe(scr); if (nCmp.length === 2) scr.querySelector('.cmpv')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
    const ms = e.target.closest('[data-msr]'); if (ms) { nMsel = nMsel === ms.dataset.msr ? '' : ms.dataset.msr; nRe(scr); return; }
    if (e.target.closest('[data-mgo]')) { clDate = TODAY; if (nDia().hide.meas) nDiaPeek = 'meas'; clGo('diary'); setTimeout(() => document.getElementById('nmeas')?.scrollIntoView({ block: 'start' }), 350); return; }
    const an = e.target.closest('[data-ang]'); if (an) { nAng = an.dataset.ang; nRe(scr); return; }
    if (e.target.closest('[data-chknew]')) { nChkNew(() => nRe(scr)); }
  });
};

/* ═══ PF1. Профиль (PRF-1) ═══ */
const nRow = (ic, t, sub, attrs) => `<button class="srow nrow" ${attrs}><span class="ic">${clI(ic)}</span><span class="tt"><b>${t}</b>${sub ? `<s>${sub}</s>` : ''}</span>${clI('right', 'chev')}</button>`;
CL_UI.me = () => {
  const p = clProf(), c = clMe(), kc = nutNorm(NC, 'kcal'), g = nutNorm(NC, 'weight');
  const on = nutMealsOn(NC).length;
  return `<header class="top"><button class="ib" data-back aria-label="Назад">${CL_ICON.back}</button><div class="t">Профиль</div><span class="ib ghost"></span></header>
  <div class="pg nme">
    <section class="mehd"><span class="pav">${nAva()}</span><b>${clEsc((p.first || '') + ' ' + (p.last || ''))}</b><s>Тренер — ${clEsc(TRAINER.n)}</s></section>
    <div class="ncap">Персонализация</div>
    <div class="card slist">
      ${nRow('user', 'Учётная запись', 'Имя, телефон, рост, фото', 'data-go="profile"')}
      ${nRow('target', 'Нормы', kc ? nutN(kc.v) + ' ккал · ' + nutByTx(kc).toLowerCase() : 'КБЖУ, сон, шаги и другие', 'data-go="norms"')}
      ${nRow('food', 'Приёмы пищи', on + ' ' + plural3(on, 'приём', 'приёма', 'приёмов') + ' · доли калорий', 'data-go="dist"')}
      ${nRow('trophy', 'Цель', clEsc(p.goal || 'не выбрана') + (g ? ' · ' + nutN(g.v, 1) + ' кг' : ''), 'data-go="goal"')}
    </div>
    <div class="ncap">Дополнительно</div>
    <div class="card slist">
      ${nRow('bell', 'Уведомления', 'Что присылать на телефон', 'data-ntf')}
      ${nRow('gear', 'Настройки', 'Тема, экран на тренировке, выход', 'data-go="settings"')}
      ${nRow('help', 'Поддержка', 'Ответим в Telegram', 'data-sup')}
    </div>
  </div>`;
};
CL_UI_MOUNT.me = scr => scr.addEventListener('click', e => {
  if (e.target.closest('[data-ntf]')) clToast('Настройка уведомлений — вместе с пушами (этап 2)');
  if (e.target.closest('[data-sup]')) clToast('Откроется чат @trenergram_support_bot');
});

/* PF2. Нормы (PRF-2) */
CL_UI.norms = () => {
  const by = n => n ? `<em class="${n.by === 'client' ? '' : 'tr'}">${nutByTx(n)}</em>` : '';
  const kc = nutNorm(NC, 'kcal'), mac = ['p', 'f', 'c'].filter(k => nutOn(NC, k)).map(k => { const n = nutNorm(NC, k); return n ? nutInd(k).n[0] + ' ' + nutN(n.v) : null; }).filter(Boolean).join(' · ');
  const rows = [];
  if (nutOn(NC, 'kcal')) rows.push(`<button class="srow nrow" data-go="normk"><span class="tt"><b>КБЖУ</b><s>${kc ? nutN(kc.v) + ' ккал' + (mac ? ' · ' + mac + ' г' : '') : 'Не задана'}</s>${by(kc)}</span>${clI('right', 'chev')}</button>`);
  ['fib', 'steps', 'sleep', 'meals', 'train', 'alc'].filter(k => nutOn(NC, k)).forEach(k => { const n = nutNorm(NC, k), nx = nutNormNext(NC, k);
    rows.push(`<button class="srow nrow" data-nk="${k}"><span class="tt"><b>${{ train: 'Тренировки в неделю', alc: 'Алкоголь в неделю' }[k] || nutInd(k).n}</b><s>${n ? nutNormTx(n, k) : 'Не задана'}${nx ? ' · с ' + dm(nx.from) + ': ' + nutNormTx(nx, k, true) : ''}</s>${by(n)}</span>${clI('right', 'chev')}</button>`); });
  return `<header class="top"><button class="ib" data-back aria-label="Назад">${CL_ICON.back}</button><div class="t">Нормы</div><span class="ib ghost"></span></header>
  <div class="pg nme"><div class="card slist">${rows.join('')}</div>
    <p class="fnote">Нормы задаёт тренер, менять их можете и вы — действует последняя. Тренер увидит, если вы изменили его норму. Цвет в дневнике: зелёный — в норме, красный — нет.</p></div>`;
};
CL_UI_MOUNT.norms = scr => scr.addEventListener('click', e => {
  const r = e.target.closest('[data-nk]'); if (!r) return; const k = r.dataset.nk, I = nutInd(k), n = nutNorm(NC, k), rule = (n && n.rule) || I.rule;
  const name = { train: 'Тренировки', alc: 'Алкоголь' }[k] || I.n, u = rule === 'wmin' || rule === 'wmax' ? 'дн./нед.' : I.u || 'шт';
  const f = (id, l, v) => `<div class="gr"><label for="${id}">${l}</label><input id="${id}" inputmode="decimal" value="${v != null ? nIn(k, v) : ''}" placeholder="—"><span class="unit">${u}</span></div>`;
  clForm(name, rule === 'range' ? f('n1', 'От', n && n.v) + f('n2', 'До', n && n.v2) : f('n1', NUT_RULES[rule].replace(' дней в неделю', '').replace(/^./, c => c.toUpperCase()), n && n.v),
    w => nP(w.querySelector('#n1').value) != null && (rule !== 'range' || nP(w.querySelector('#n2').value) >= nP(w.querySelector('#n1').value)),
    w => { nutSetNorm(NC, k, { rule, v: nP(w.querySelector('#n1').value), v2: rule === 'range' ? nP(w.querySelector('#n2').value) : undefined }, 'client'); clRepaint(scr, 'norms'); clToast(n && n.by === 'trainer' ? 'Норма изменена — тренер увидит' : 'Норма сохранена'); })
    .querySelector('.glist').insertAdjacentHTML('afterend', n ? `<p class="fnote">${nutByTx(n)} ${clFullDate(n.from)}. Новая норма начнёт действовать сегодня.</p>` : '');
});
/* PF3. КБЖУ: % и граммы связаны, сумма — 100 % (PRF-2) */
CL_UI.normk = () => {
  const kc = nutNorm(NC, 'kcal'), fib = nutNorm(NC, 'fib');
  const row = (k, kk) => { const n = nutNorm(NC, k), g = n ? n.v : null, pc = g != null && kc ? Math.round(g * kk / kc.v * 100) : '';
    return `<div class="kr"><b>${nutInd(k).n}</b><label class="fld"><input inputmode="numeric" data-kp="${k}" value="${pc}" aria-label="${nutInd(k).n}, %"><span class="unit">%</span></label><label class="fld"><input inputmode="numeric" data-kg="${k}" value="${g != null ? Math.round(g) : ''}" aria-label="${nutInd(k).n}, г"><span class="unit">г</span></label></div>`; };
  return `<header class="top"><button class="ib" data-back aria-label="Назад">${CL_ICON.back}</button><div class="t">КБЖУ</div><button class="lnk acc nsave" data-ksave>Сохранить</button></header>
  <div class="pg nme nk">
    ${kc ? `<p class="by">${nutByTx(kc)} ${clEsc(clFullDate(kc.from))}</p>` : ''}
    <label class="lbl" for="kk">Калории</label><label class="fld big"><input id="kk" inputmode="numeric" value="${kc ? kc.v : ''}" placeholder="—"><span class="unit">ккал</span></label>
    <div class="khd"><span></span><span>% калорий</span><span>граммы</span></div>
    <div class="card kgrid">${row('p', 4)}${row('f', 9)}${row('c', 4)}</div>
    <p class="ksum" id="ksum"></p>
    ${nutOn(NC, 'fib') ? `<label class="lbl" for="kf">Клетчатка</label><label class="fld"><input id="kf" inputmode="numeric" value="${fib ? fib.v : ''}" placeholder="—"><span class="unit">г</span></label>` : ''}
    <p class="fnote">Белки и углеводы — 4 ккал в грамме, жиры — 9. Меняете калории — пересчитаются граммы, если вы задавали проценты, и проценты — если граммы.</p>
  </div>`;
};
CL_UI_MOUNT.normk = scr => {
  const KK = { p: 4, f: 9, c: 4 }, q = s => scr.querySelector(s);
  let last = 'pct';   /* что правили последним — от этого пересчёт при новых калориях */
  const kcal = () => nP(q('#kk').value);
  const sum = () => { const s = ['p', 'f', 'c'].reduce((a, k) => a + (nP(q(`[data-kp="${k}"]`).value) || 0), 0);
    q('#ksum').innerHTML = `Сумма <b class="${s === 100 ? 'ok' : 'bad'}">${s} %</b>${s === 100 ? '' : ' — должно быть 100'}`; q('[data-ksave]').disabled = s !== 100 || !kcal(); };
  scr.addEventListener('input', e => {
    const t = e.target, k = t.dataset.kp || t.dataset.kg, c = kcal();
    if (t.dataset.kp && c) { last = 'pct'; q(`[data-kg="${k}"]`).value = Math.round(c * (nP(t.value) || 0) / 100 / KK[k]); }
    if (t.dataset.kg && c) { last = 'g'; q(`[data-kp="${k}"]`).value = Math.round((nP(t.value) || 0) * KK[k] / c * 100); }
    if (t.id === 'kk' && c) ['p', 'f', 'c'].forEach(x => { if (last === 'pct') q(`[data-kg="${x}"]`).value = Math.round(c * (nP(q(`[data-kp="${x}"]`).value) || 0) / 100 / KK[x]);
      else q(`[data-kp="${x}"]`).value = Math.round((nP(q(`[data-kg="${x}"]`).value) || 0) * KK[x] / c * 100); });
    sum();
  });
  scr.addEventListener('click', e => { if (!e.target.closest('[data-ksave]') || e.target.closest('[data-ksave]').disabled) return;
    const was = nutNorm(NC, 'kcal');
    nutSetNorm(NC, 'kcal', { rule: 'max', v: kcal() }, 'client');
    ['p', 'f', 'c'].forEach(k => nutSetNorm(NC, k, { v: nP(q(`[data-kg="${k}"]`).value), pct: last === 'pct' ? nP(q(`[data-kp="${k}"]`).value) : undefined }, 'client'));
    if (q('#kf') && nP(q('#kf').value) != null) nutSetNorm(NC, 'fib', { v: nP(q('#kf').value) }, 'client');
    clToast(was && was.by === 'trainer' ? 'Нормы изменены — тренер увидит' : 'Нормы сохранены'); history.back(); });
  sum();
};
/* PF4. Приёмы пищи (PRF-3) */
CL_UI.dist = () => {
  const kc = nutNorm(NC, 'kcal'), dv = nutDist(NC);
  const rows = NUT_MEALS.map(([m, n]) => { const on = dv[m] > 0;
    return `<div class="dr${on ? '' : ' off'}" data-dm="${m}"><button class="srow ntg" role="switch" aria-checked="${on}" aria-label="${n}" data-dt="${m}"><i class="tgl"></i></button><b>${n}</b>
      ${kc ? `<label class="fld"><input inputmode="numeric" data-dp="${m}" value="${on ? dv[m] : 0}"${on ? '' : ' disabled'} aria-label="${n}, %"><span class="unit">%</span></label><label class="fld"><input inputmode="numeric" data-dk="${m}" value="${on ? Math.round(kc.v * dv[m] / 100) : 0}"${on ? '' : ' disabled'} aria-label="${n}, ккал"><span class="unit">ккал</span></label>` : ''}</div>`; }).join('');
  return `<header class="top"><button class="ib" data-back aria-label="Назад">${CL_ICON.back}</button><div class="t">Приёмы пищи</div><button class="lnk acc nsave" data-dsave>Сохранить</button></header>
  <div class="pg nme nd">
    <p class="dtot" id="dtot"></p>
    <div class="card dlist">${rows}</div>
    <button class="lnk" data-ddef>По умолчанию</button>
    <p class="fnote">${kc ? 'Доля нормы калорий на каждый приём — для подсказки «N из M ккал» в дневнике.' : 'Нормы калорий пока нет — включите нужные приёмы, доли появятся с нормой.'} Выключенный приём пропадёт из дневника; еда, внесённая в него раньше, останется в тех днях.</p>
  </div>`;
};
CL_UI_MOUNT.dist = scr => {
  const kc = nutNorm(NC, 'kcal'), st = Object.assign({}, nutDist(NC)), q = s => scr.querySelector(s);
  const sum = () => { const s = NUT_MEALS.reduce((a, [m]) => a + (st[m] || 0), 0), K = kc ? Math.round(kc.v * s / 100) : 0;
    q('#dtot').innerHTML = kc ? `<b class="${s === 100 ? 'ok' : 'bad'}">${nutN(K)} / ${nutN(kc.v)} ккал</b><span>распределено ${s} %${s === 100 ? '' : ' — нужно 100'}</span>` : '<span>Включённые приёмы</span>';
    q('[data-dsave]').disabled = kc ? s !== 100 : !NUT_MEALS.some(([m]) => st[m] > 0); };
  const paint = () => { NUT_MEALS.forEach(([m]) => { const r = q(`[data-dm="${m}"]`), on = st[m] > 0; r.classList.toggle('off', !on); r.querySelector('[data-dt]').setAttribute('aria-checked', on);
    const p = r.querySelector('[data-dp]'), k = r.querySelector('[data-dk]'); if (p) { p.disabled = k.disabled = !on; p.value = st[m] || 0; k.value = kc ? Math.round(kc.v * (st[m] || 0) / 100) : 0; } }); sum(); };
  scr.addEventListener('input', e => { const t = e.target;
    if (t.dataset.dp) { st[t.dataset.dp] = nP(t.value) || 0; const k = q(`[data-dk="${t.dataset.dp}"]`); if (k) k.value = Math.round(kc.v * st[t.dataset.dp] / 100); sum(); }
    if (t.dataset.dk) { st[t.dataset.dk] = Math.round((nP(t.value) || 0) / kc.v * 100); q(`[data-dp="${t.dataset.dk}"]`).value = st[t.dataset.dk]; sum(); } });
  scr.addEventListener('click', e => {
    const t = e.target.closest('[data-dt]'); if (t) { const m = t.dataset.dt; st[m] = st[m] > 0 ? 0 : (kc ? 10 : 1); paint(); return; }
    if (e.target.closest('[data-ddef]')) { NUT_MEALS.forEach(([m]) => st[m] = NUT_DIST0[m] || 0); paint(); return; }
    const sv = e.target.closest('[data-dsave]'); if (sv && !sv.disabled) { const v = {}; NUT_MEALS.forEach(([m]) => { if (st[m] > 0) v[m] = st[m]; });
      nutSetDist(NC, v, 'client'); clToast('Приёмы пищи сохранены'); history.back(); }
  });
  paint();
};
/* PF5. Цель (PRF-4) */
CL_UI.goal = () => {
  const p = clProf(), g = nutNorm(NC, 'weight'), w = nutWeightAt(NC, TODAY);
  return `<header class="top"><button class="ib" data-back aria-label="Назад">${CL_ICON.back}</button><div class="t">Цель</div><button class="lnk acc nsave" data-gsave>Сохранить</button></header>
  <div class="pg nme">
    <label class="lbl gcap" for="g1">Основная цель</label>
    <div class="glist sel"><div class="gr"><select id="g1">${CL_GOALS.map(x => `<option${p.goal === x ? ' selected' : ''}>${clEsc(x)}</option>`).join('')}</select>${clI('down')}</div></div>
    <label class="lbl gcap" for="g2">Дополнительная цель <em>по желанию</em></label>
    <div class="glist"><div class="gr col"><textarea id="g2" rows="2" placeholder="Например: подтянуться 10 раз к лету">${clEsc(p.goal2 || '')}</textarea></div></div>
    <label class="lbl gcap" for="gw">Цель по весу</label>
    <div class="glist"><div class="gr"><label for="gw">Хочу весить</label><input id="gw" inputmode="decimal" value="${g ? nIn('weight', g.v) : ''}" placeholder="—"><span class="unit">кг</span></div>
      <div class="gr"><label>Сейчас</label><span class="val">${w ? nutN(w, 1) + ' кг' : '—'}</span></div></div>
    ${g ? `<p class="fnote">${nutByTx(g)} ${clFullDate(g.from)}. Цель — линия на графике веса в «Прогрессе».</p>` : ''}
  </div>`;
};
CL_UI_MOUNT.goal = scr => scr.addEventListener('click', e => {
  if (!e.target.closest('[data-gsave]')) return;
  clS.prof.goal = clS.goal = scr.querySelector('#g1').value; clS.prof.goal2 = clS.goal2 = scr.querySelector('#g2').value.trim(); clSave();
  const v = nP(scr.querySelector('#gw').value), g = nutNorm(NC, 'weight'); if (v && (!g || g.v !== v)) nutSetNorm(NC, 'weight', { rule: 'goal', v }, 'client');
  clToast('Цель сохранена'); history.back();
});

/* ═══ TM1. Свободный таймер (TMR-6, TMR-7, TMR-8) — вид как в приложении разработчика ═══ */
const N_TMD = { sw: ['Секундомер', 'Счёт вверх'], cd: ['Обратный отсчёт', 'До нуля'], amrap: ['AMRAP', 'Раунды за время'], emom: ['EMOM', 'Каждую минуту'],
  ft: ['На время', 'Как можно быстрее'], int: ['Интервалы', 'Работа и отдых'], tabata: ['Табата', '20 сек / 10 сек'], death: ['Death by', '+1 повтор в раунд'] };
/* Поля режима: шаг — степпер, time — минуты и секунды с готовыми значениями */
const N_TMF = {
  sw: [], cd: [['time', 'Время', 'cd', [60, 180, 300, 600]]], amrap: [['time', 'Время', 'amrap', [480, 600, 720, 1200]]],
  emom: [['step', 'Раундов', 'er'], ['time', 'Интервал', 'ei', [60, 90, 120, 180]]], ft: [['time', 'Лимит', 'ft', [480, 720, 900, 1200]]],
  int: [['step', 'Раундов', 'ir'], ['time', 'Работа', 'iw', [20, 30, 45, 60]], ['time', 'Отдых', 'irest', [10, 15, 30, 60]]],
  tabata: [['step', 'Раундов', 'tr']], death: [['time', 'Интервал', 'di', [30, 60, 90, 120]]]
};
/* последние значения запоминаются (TMR-6) */
let nTc = Object.assign({ mode: 'emom', cd: 300, amrap: 720, er: 12, ei: 60, ft: 720, ir: 8, iw: 60, irest: 30, tr: 8, di: 60 }, clS.tmr || {});
let nRun = null, nRunEl = null;
const nTmSave = () => { clS.tmr = nTc; clSave(); };
const nMS = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const nMM = s => { s = Math.max(0, s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
function nTmPlan(c) {
  const m = c.mode, segs = [], rounds = (n, w, r) => { for (let i = 0; i < n; i++) { segs.push({ k: 'work', d: w, r: i + 1, of: n }); if (r && i < n - 1) segs.push({ k: 'rest', d: r, r: i + 1, of: n }); } };
  if (m === 'cd') segs.push({ k: 'work', d: c.cd, r: 1, of: 1 });
  if (m === 'amrap') segs.push({ k: 'work', d: c.amrap, r: 1, of: 1 });
  if (m === 'emom') rounds(c.er, c.ei);
  if (m === 'int') rounds(c.ir, c.iw, c.irest);
  if (m === 'tabata') rounds(c.tr, 20, 10);
  const total = segs.reduce((a, s) => a + s.d, 0) || null;
  const title = { sw: 'Секундомер', cd: 'Обратный отсчёт ' + nMS(c.cd), amrap: 'AMRAP ' + Math.round(c.amrap / 60), emom: 'EMOM ' + c.er, ft: 'На время',
    int: 'Интервалы ' + c.ir, tabata: 'Табата', death: 'Death by' }[m];
  const lbl = { cd: 'Осталось', amrap: 'AMRAP', emom: 'Раунд', int: 'Работа', tabata: 'Работа' }[m];
  return { m, segs, total, title, lbl, cap: m === 'ft' ? c.ft : null, di: c.di };
}
const nTmSum = (c, p) => ({
  sw: 'Счёт вверх, пока не остановите', cd: 'Отсчёт от ' + nMS(c.cd) + ' до нуля', amrap: 'Как можно больше раундов за ' + nMS(c.amrap),
  emom: 'Каждые ' + nMS(c.ei) + ' новый подход, ' + c.er + ' ' + plural3(c.er, 'раз', 'раза', 'раз') + ' · всего ' + nMS(p.total),
  ft: 'Как можно быстрее, лимит ' + nMS(c.ft), int: c.ir + ' ' + plural3(c.ir, 'раунд', 'раунда', 'раундов') + ': работа ' + nMS(c.iw) + ', отдых ' + nMS(c.irest) + ' · всего ' + nMS(p.total),
  tabata: c.tr + ' ' + plural3(c.tr, 'раунд', 'раунда', 'раундов') + ' по 20 сек работы и 10 сек отдыха · всего ' + nMS(p.total),
  death: 'Каждые ' + nMS(c.di) + ' на один повтор больше — пока успеваете' }[c.mode]);
const nTmField = ([t, n, k, pre]) => t === 'step'
  ? `<div class="tmrow"><span>${n}</span><div class="tmstp"><button data-tst="${k}" data-d="-1" aria-label="Меньше">−</button><b>${nTc[k]}</b><button data-tst="${k}" data-d="1" aria-label="Больше">+</button></div></div>`
  : `<div class="tmrow tmt"><span>${n}</span><label><input inputmode="numeric" enterkeyhint="done" maxlength="2" data-tmin="${k}" value="${Math.floor(nTc[k] / 60)}" aria-label="${n}, минут"><i>мин</i></label>
      <label><input inputmode="numeric" enterkeyhint="done" maxlength="2" data-tsec="${k}" value="${nTc[k] % 60}" aria-label="${n}, секунд"><i>сек</i></label></div>
    <div class="tmpre">${pre.map(v => `<button class="${nTc[k] === v ? 'on' : ''}" data-tpre="${k}" data-v="${v}">${nMS(v)}</button>`).join('')}</div>`;
CL_UI.timer = () => {
  const p = nTmPlan(nTc), F = N_TMF[nTc.mode], live = nRun && !nRun.done;
  return `<div class="pg ntm2">
    <header class="tmhd"><h1>Таймер</h1><i></i><p>Для своей тренировки. Результат никуда не записывается — тренер его не видит.</p></header>
    ${live ? `<button class="card tmlive" data-topen><span><s>Идёт</s><b>${clEsc(nRun.p.title)}</b></span><em id="tmlv">${nTmNow().big}</em><i>Развернуть</i></button>` : ''}
    <div class="tmmodes">${Object.entries(N_TMD).map(([k, [n, s]]) => `<button class="${k === nTc.mode ? 'on' : ''}" data-tm="${k}" aria-pressed="${k === nTc.mode}"><b>${n}</b><s>${s}</s></button>`).join('')}</div>
    ${F.length ? `<section class="card tmset2">${F.map(nTmField).join('<hr>')}</section>` : ''}
    <p class="tmsum">${clEsc(nTmSum(nTc, p))}</p>
    <button class="tmgo" data-tgo>${N_TI.play}Старт${p.total ? ' · ' + nMS(p.total) : ''}</button>
  </div>${nTabs('timer')}`;
};
CL_UI_MOUNT.timer = scr => {
  const re = () => nRe(scr);
  const setT = (k, v) => { nTc[k] = Math.max(5, Math.min(5999, v)); nTmSave(); };
  scr.addEventListener('click', e => {
    const m = e.target.closest('[data-tm]'); if (m) { nTc.mode = m.dataset.tm; nTmSave(); re(); return; }
    const st = e.target.closest('[data-tst]'); if (st) { const k = st.dataset.tst; nTc[k] = Math.max(1, Math.min(99, nTc[k] + +st.dataset.d)); nTmSave(); re(); return; }
    const pr = e.target.closest('[data-tpre]'); if (pr) { setT(pr.dataset.tpre, +pr.dataset.v); re(); return; }
    if (e.target.closest('[data-tgo]')) { nTmStart(); return; }
    if (e.target.closest('[data-topen]')) nTmOpen();
  });
  scr.addEventListener('change', e => {
    const i = e.target.closest('[data-tmin],[data-tsec]'); if (!i) return;
    const k = i.dataset.tmin || i.dataset.tsec, row = i.closest('.tmrow');
    const mn = parseInt(row.querySelector('[data-tmin]').value, 10) || 0, sc = parseInt(row.querySelector('[data-tsec]').value, 10) || 0;
    setT(k, mn * 60 + Math.min(59, sc)); re();
  });
  const t = setInterval(() => { const el = scr.querySelector('#tmlv'); if (el && nRun) el.textContent = nTmNow().big; }, 250);
  return () => clearInterval(t);
};

/* ── Экран хода: полный экран поверх приложения ── */
const N_TI = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5v13M15 5.5v13" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  snd: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16 10l4 4M20 10l-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};
let nAud = null;
const nBeep = (long) => { if (!nRun || !nRun.snd) return; try { nAud = nAud || new (window.AudioContext || window.webkitAudioContext)();
  const o = nAud.createOscillator(), g = nAud.createGain(), t = nAud.currentTime, d = long ? .6 : .14; o.frequency.value = long ? 1040 : 880;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(nAud.destination); o.start(t); o.stop(t + d + .02); } catch (x) {} };
function nTmStart() {
  nRun = { p: nTmPlan(nTc), pre0: Date.now(), t0: 0, paused: 0, pausedAt: 0, rounds: 0, snd: nRun ? nRun.snd : true, done: false, beep: '' };
  nAud = nAud || (window.AudioContext ? new AudioContext() : null);
  nTmOpen();
}
/* состояние на текущий момент: что крупно, подпись, кольцо */
function nTmNow() {
  const R = nRun, P = R.p, now = R.pausedAt || Date.now();
  if (!R.t0) { const left = 10 - (now - R.pre0) / 1000; return { st: 'pre', lbl: 'Приготовьтесь', big: String(Math.max(1, Math.ceil(left))), frac: left / 10, note: 'Коснитесь, чтобы начать сразу', left }; }
  const e = (now - R.t0 - R.paused) / 1000, st = R.pausedAt ? 'pause' : 'run';
  if (P.m === 'sw') return { st, lbl: 'Секундомер', big: nMM(e), frac: (e % 60) / 60 || .001, note: '' };
  if (P.m === 'ft') { if (e >= P.cap) return { st: 'done', lbl: 'Лимит вышел', big: nMM(P.cap), frac: 1, note: 'На время · лимит ' + nMS(P.cap) };
    return { st, lbl: 'На время', big: nMM(e), frac: e / P.cap || .001, note: 'лимит ' + nMS(P.cap) }; }
  if (P.m === 'death') { const k = Math.floor(e / P.di), r = k + 1, in_ = e - k * P.di;
    return { st, lbl: 'Раунд', big: nMM(Math.ceil(P.di - in_)), cnt: r + ' ' + plural3(r, 'повтор', 'повтора', 'повторов'), frac: 1 - in_ / P.di, note: 'всего ' + nMS(e), edge: P.di - in_ }; }
  if (e >= P.total) return { st: 'done', lbl: 'Готово', big: nMM(P.total), frac: 1, cnt: P.m === 'amrap' ? R.rounds + ' ' + plural3(R.rounds, 'раунд', 'раунда', 'раундов') : '', note: P.title + ' · ' + nMS(P.total) };
  let a = 0, s = P.segs[0]; for (const x of P.segs) { if (e < a + x.d) { s = x; break; } a += x.d; }
  const left = s.d - (e - a);
  return { st, rest: s.k === 'rest', lbl: s.k === 'rest' ? 'Отдых' : P.lbl, big: nMM(Math.ceil(left)), frac: left / s.d,
    cnt: s.of > 1 ? s.r + ' / ' + s.of : P.m === 'amrap' ? R.rounds + ' ' + plural3(R.rounds, 'раунд', 'раунда', 'раундов') : '',
    note: P.segs.length > 1 ? 'всего осталось ' + nMM(Math.ceil(P.total - e)) : '', edge: left };
}
const nTmRing = f => `<svg class="tmring" viewBox="0 0 320 320" aria-hidden="true"><circle class="tr" cx="160" cy="160" r="146"/>
  <circle class="fl" cx="160" cy="160" r="146" pathLength="100" stroke-dasharray="${Math.max(0, Math.min(1, f)) * 100} 100" transform="rotate(-90 160 160)"/></svg>`;
function nTmOpen() {
  if (!nRun) return;
  if (!nRunEl) { nRunEl = document.createElement('div'); nRunEl.className = 'ntrun'; document.getElementById('dev').appendChild(nRunEl);
    nRunEl.addEventListener('click', nTmClick); }
  nRunEl.dataset.key = ''; nTmDraw();
  clearInterval(nRun.tick); nRun.tick = setInterval(nTmDraw, 200);
}
function nTmClose() { if (nRunEl) { nRunEl.remove(); nRunEl = null; } }
function nTmDraw() {
  if (!nRun) return; const S = nTmNow(), R = nRun;
  if (S.st === 'pre' && S.left <= 0) { R.t0 = Date.now(); nBeep(true); return nTmDraw(); }
  /* сигналы: короткие за 3 секунды до смены, длинный — на смене (TMR-2, TMR-8) */
  if ((S.st === 'pre' || S.st === 'run') && (S.edge != null || S.st === 'pre')) {
    const sec = Math.ceil(S.st === 'pre' ? S.left : S.edge), key = S.lbl + S.cnt + sec;
    if (sec <= 3 && sec >= 1 && R.beep !== key) { R.beep = key; nBeep(false); }
  }
  if (S.st === 'done' && !R.done) { R.done = true; clearInterval(R.tick); nBeep(true); }
  if (!nRunEl) return;
  const key = S.st + (S.rest ? 'r' : '');
  if (nRunEl.dataset.key !== key) {
    nRunEl.dataset.key = key; nRunEl.className = 'ntrun ' + S.st + (S.rest ? ' rest' : '');
    const btn = S.st === 'pre' ? `<button class="go" data-tskip>${N_TI.play}Старт</button><button data-tstop>${N_TI.stop}Стоп</button>`
      : S.st === 'pause' ? `<button class="go" data-tpause>${N_TI.play}Дальше</button><button data-tstop>${N_TI.stop}Стоп</button>`
      : S.st === 'done' ? `<button class="go" data-tagain>${N_TI.play}Ещё раз</button><button data-tstop>Закрыть</button>`
      : `<button data-tpause>${N_TI.pause}Пауза</button><button data-tstop>${N_TI.stop}Стоп</button>`;
    nRunEl.innerHTML = `<div class="trh"><button data-tdown aria-label="Свернуть">${N_TI.down}</button><div><b>${clEsc(R.p.title)}</b><s>Свободный таймер</s></div>
        <button data-tsnd aria-label="${R.snd ? 'Выключить звук' : 'Включить звук'}">${R.snd ? N_TI.snd : N_TI.mute}</button></div>
      <div class="trc"${S.st === 'pre' ? ' data-tskip role="button" aria-label="Начать сразу"' : ''}>${nTmRing(S.frac)}
        <div class="trt"><s id="trl"></s><b id="trb"></b><em id="trn"></em></div></div>
      <p class="trnote" id="trnote"></p>
      ${R.p.m === 'amrap' && S.st !== 'pre' && S.st !== 'done' ? `<button class="trr" data-tround>+1 раунд</button>` : ''}
      <div class="trb">${btn}</div>`;
  }
  nRunEl.querySelector('#trl').textContent = S.st === 'pause' ? 'Пауза' : S.lbl;
  nRunEl.querySelector('#trb').textContent = S.big;
  nRunEl.querySelector('#trn').textContent = S.cnt || '';
  nRunEl.querySelector('#trnote').textContent = S.note;
  nRunEl.querySelector('.tmring .fl').setAttribute('stroke-dasharray', Math.max(0, Math.min(1, S.frac)) * 100 + ' 100');
}
function nTmClick(e) {
  const R = nRun; if (!R) return; const on = s => e.target.closest(s);
  if (on('[data-tsnd]')) { R.snd = !R.snd; nRunEl.dataset.key = ''; nTmDraw(); return; }
  if (on('[data-tdown]')) { nTmClose(); if (R.done) nRun = null; nTmRepaint(); return; }
  if (on('[data-tskip]')) { if (!R.t0) { R.t0 = Date.now(); nBeep(true); nTmDraw(); } return; }
  if (on('[data-tpause]')) { if (R.pausedAt) { R.paused += Date.now() - R.pausedAt; R.pausedAt = 0; } else R.pausedAt = Date.now(); nTmDraw(); return; }
  if (on('[data-tround]')) { R.rounds++; nTmDraw(); return; }
  if (on('[data-tagain]')) { clearInterval(R.tick); nTmStart(); return; }
  if (on('[data-tstop]')) { clearInterval(R.tick); nRun = null; nTmClose(); nTmRepaint(); }
}
const nTmRepaint = () => { const s = document.querySelector('.scr-timer'); if (s) nRe(s); };

/* «+» и колокольчик доступны с любого экрана с таб-баром */
document.addEventListener('click', e => { const b = e.target.closest('[data-plus]'); if (!b) return;
  /* короткий поворот значка при нажатии */
  b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin'); nPlus(); });
