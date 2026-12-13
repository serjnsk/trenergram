/* ═══════════════════════════════════════════════════════════════
   ЧЕЛЛЕНДЖИ В КЛИЕНТСКОМ ПРИЛОЖЕНИИ (CHL-9…CHL-15)

   CH1 «Челленджи» — вкладка таб-бара: сегменты Текущие · Завершённые · Мои,
   карточки с обложкой и сводкой, завершённые — строками по месяцам. CH2 — экран челленджа: описание и даты, сегменты
   групп, задание группы, мои попытки, лидерборд группы,
   закреплённая кнопка «Участвовать». CH3 — лист «Результат».

   Экран (13.12.2026): статус, даты и число участников — строкой под названием;
   без «осталось N дней» у статуса и без числа над лидербордом. Внизу две кнопки:
   «Запустить таймер» (по настройке комплекса, в конце ведёт в «Результат»)
   и «Внести результат».

   Модель общая с кабинетом — assets/challenges.js: что тренер опубликовал,
   то клиент и видит; что клиент записал — сразу в лидерборде у тренера.
   Загружается после screens.js и до app.js: CL_UI собирается в app.js.
   ═══════════════════════════════════════════════════════════════ */

let clChl = '';          /* открытый челлендж; вид экрана — его статус */
const clChlG = {};       /* выбранная группа по челленджам */

const clChlNow = v => {
  const list = chlForClient(), want = v || 'live';
  const cur = list.find(c => c.id === clChl);
  if (cur && chlStatus(cur) === want) return cur;
  return list.find(c => chlStatus(c) === want) || cur || list[0] || null;
};
const clChlGroup = ch => {
  if (ch.groups.some(g => g.id === clChlG[ch.id])) return chlGroup(ch, clChlG[ch.id]);
  /* сначала — группа, где у клиента лучший результат (CHL-10) */
  const mine = chlMyBest(ch, CL_ME);
  return chlGroup(ch, mine ? mine.g : ch.groups[0].id);
};
const CL_CHL_ST = { live: 'Идёт', soon: 'Скоро', done: 'Завершён' };
const clChlPeople = n => n + ' ' + plural3(n, 'участник', 'участника', 'участников');

/* ═══ CH1. Список ═══
   Сегменты «Текущие · Завершённые · Мои» со счётчиками (13.12.2026, решение пользователя).
   Текущие — идущие и ещё не начавшиеся, карточки с обложкой тренера (нет — заглушка:
   формат и кубок) и короткой сводкой; завершённые — строки по месяцам;
   «Мои» — все, где клиент вносил результат. Задание и лидерборд — внутри. */
let clChlSeg = '';
const CL_CHL_SEG = [['cur', 'Текущие'], ['done', 'Завершённые'], ['my', 'Мои']];
const CL_CHL_MON = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const clChlCover = (ch, cls) => { const src = chlCoverSrc(ch, '../');
  return src ? `<span class="${cls}"><img src="${clEsc(src)}" alt="" loading="lazy"></span>`
    : `<span class="${cls} ph" aria-hidden="true">${clI('trophy')}<b>${clEsc(chlFmtShort(ch) || 'Челлендж')}</b></span>`; };
const clChlMe = ch => { const me = chlMyBest(ch, CL_ME);
  return me ? me.place + ' место' + (ch.groups.length > 1 ? ' в ' + clEsc(me.gn) : '') + ' · ' + clEsc(chlTxt(ch, me.v)) : ''; };
/* аватарки — общие (chlAva в assets/challenges.js): фото, под ним заглушка-силуэт; своё фото — из профиля */
const clChlAva = (c, o = {}) => chlAva(c, { ...o, me: o.me, photo: c.id === CL_ME && clS.photo ? clS.photo : undefined });
/* стопка аватарок участников: сколько влезет, остальное — числом */
const clChlStack = (ch, max = 7) => { const ids = chlPeople(ch), cs = ids.map(id => client(id)).filter(Boolean);
  return `<span class="chk-ppl" aria-label="${ids.length} участников"><span class="stack">${cs.slice(0, max).map(clChlAva).join('')}</span>${cs.length > max ? '+' + (cs.length - max) : ''}</span>`; };
const clChlCur = ch => chlStatus(ch) !== 'done';

CL_UI.chl = () => {
  const list = chlForClient();
  const by = k => k === 'cur' ? list.filter(clChlCur) : k === 'done' ? list.filter(c => !clChlCur(c)) : list.filter(c => chlMine(c, CL_ME).length);
  if (!CL_CHL_SEG.some(([k]) => k === clChlSeg)) clChlSeg = by('cur').length ? 'cur' : by('done').length ? 'done' : 'cur';
  const sg = clChlSeg, xs = by(sg);
  const kv = (k, v, cls) => v ? `<span class="k">${k}</span><span class="v${cls ? ' ' + cls : ''}">${v}</span>` : '';
  const card = ch => { const st = chlStatus(ch), n = chlPeople(ch).length, me = clChlMe(ch);
    return `<button class="card chk" data-chl="${ch.id}">
      <span class="chk-top">${clChlCover(ch, 'chk-cv')}<i class="chk-when">${clEsc(chlLeft(ch))}</i></span>
      <span class="chk-b">
        <b>${clEsc(ch.title)}</b>
        <span class="chk-kv">
          ${kv('Даты', clEsc(chlRange(ch)))}
          ${kv('Формат', clEsc(chlFmtShort(ch)))}
          ${ch.groups.length > 1 ? kv('Группы', clEsc(ch.groups.map(g => g.n).join(' · '))) : ''}
          ${st === 'live' ? kv('Участники', n ? clChlStack(ch) : 'пока никого') : ''}
          ${st === 'live' ? kv('Моё место', me || 'ещё не участвовали', me ? 'me' : 'no') : ''}
        </span>
      </span>
    </button>`; };
  /* завершённые — строками по месяцам конца, свежие сверху */
  const rows = L => { const out = []; let cur = '';
    L.forEach(ch => { const d = D(ch.end), m = CL_CHL_MON[d.getMonth()] + (d.getFullYear() !== D(TODAY).getFullYear() ? ' ' + d.getFullYear() : '');
      if (m !== cur) { if (cur) out.push('</div>'); out.push(`<p class="lbl gcap">${m}</p><div class="glist chd">`); cur = m; }
      const me = clChlMe(ch), n = chlPeople(ch).length;
      out.push(`<button class="gr chd-r" data-chl="${ch.id}">${clChlCover(ch, 'chd-cv')}
        <span class="chd-b"><b>${clEsc(ch.title)}</b><s>${clEsc(chlRange(ch))}${n ? ' · ' + clChlPeople(n) : ''}</s>${me ? `<em>${me}</em>` : '<s>Вы не участвовали</s>'}</span>
        ${clI('right', 'chev')}</button>`); });
    if (cur) out.push('</div>');
    return out.join(''); };
  const cards = L => L.length ? `<div class="chl-list">${L.map(card).join('')}</div>` : '';
  const body = sg === 'cur' ? cards(xs) : sg === 'done' ? rows(xs)
    : cards(xs.filter(clChlCur)) + (xs.some(c => !clChlCur(c)) && xs.some(clChlCur) ? '<div class="chl-gap"></div>' : '') + rows(xs.filter(c => !clChlCur(c)));
  const EMPTY = { cur: 'Сейчас челленджей нет — тренер опубликует, и они появятся здесь.', done: 'Завершённых челленджей пока нет.', my: 'Здесь будут челленджи, в которых вы внесли результат.' };
  return `<header class="hhead"><div class="wmk">Челленджи</div></header>
    <div class="pg chl-pg">
      ${list.length ? `<div class="chs-seg chl-seg" role="tablist" aria-label="Челленджи">${CL_CHL_SEG.map(([k, t]) => { const c = by(k).length;
          return `<button role="tab" aria-selected="${k === sg}" class="${k === sg ? 'on' : ''}" data-seg="${k}">${t}${c ? ` <i>${c}</i>` : ''}</button>`; }).join('')}</div>
        ${xs.length ? body : `<p class="chl-none">${EMPTY[sg]}</p>`}`
        : `<div class="card empty">${clI('trophy')}<b>Пока тихо</b><span>Когда тренер запустит челлендж, он появится здесь — с заданием и лидербордом.</span></div>`}
    </div>
    ${clTabs('chl')}`;
};
CL_UI_MOUNT.chl = scr => {
  scr.addEventListener('click', e => {
    const sg = e.target.closest('[data-seg]');
    if (sg) { clChlSeg = sg.dataset.seg; clRepaint(scr, 'chl'); return; }
    const b = e.target.closest('[data-chl]'); if (!b) return;
    clChl = b.dataset.chl; clGo('chlone', chlStatus(chlById(clChl)));
  });
};

/* ═══ CH2. Челлендж ═══ */
CL_UI.chlone = (sc, v) => {
  const ch = clChlNow(v);
  const head = t => `<header class="top"><button class="ib" data-back aria-label="Назад">${CL_ICON.back}</button><div class="t">${clEsc(t)}</div><span class="ib ghost"></span></header>`;
  if (!ch) return head('Челлендж') + `<div class="pg"><div class="card empty">${clI('trophy')}<b>Нет челленджа</b><span>Тренер его удалил или ещё не опубликовал.</span></div></div>`;
  clChl = ch.id;
  const st = chlStatus(ch), g = clChlGroup(ch), many = ch.groups.length > 1, b = chlBlock(g);
  const board = chlBoard(ch, g.id), n = chlPeople(ch).length, mine = chlMine(ch, CL_ME);
  const meAt = board.findIndex(r => r.cid === CL_ME);
  const row = (r, pin) => { const c = client(r.cid) || { id: r.cid, n: 'Участник', ini: '?' }, me = r.cid === CL_ME, sob = !pin && chlIsLast(board, r);
    return `<div class="lbr${me ? ' me' : ''}${pin ? ' pin' : ''}${sob ? ' last' : ''}">
      <span class="pl${r.place <= 3 ? ' p' + r.place : ''}">${r.place}</span>
      ${clChlAva(c, { sob })}
      <span class="who"><b>${me ? 'Вы' : clEsc(c.n)}</b><s>${chlDay(r.date)}${r.v.cap ? ' · не уложился' : ''}${r.mod ? ' · <em>с изменениями</em>' : ''}</s></span>
      <span class="res">${clEsc(chlTxt(ch, r.v))}</span>
    </div>`; };
  /* внизу две кнопки (13.12.2026): таймер по настройке комплекса и внесение результата;
     у задания без таймера (максимальный вес и т.п.) — только «Внести результат» */
  const tm = clChlTimerOf(ch);
  const btn = st === 'live' ? (tm ? `<button class="btn sec" data-timer>${clI('play')}Запустить таймер</button>` : '') + `<button class="btn pri" data-join>Внести результат</button>`
    : st === 'soon' ? `<button class="btn pri" disabled>Старт ${chlDay(ch.start)}</button>` : '';
  return head(st === 'done' ? 'Завершён' : 'Челлендж') + `
  <div class="pg chs">
    <h1 class="h1">${clEsc(ch.title)}</h1>
    <div class="chs-m"><i class="chip-${st}">${CL_CHL_ST[st]}</i><span>${clEsc(chlRange(ch))}</span>${n ? `<span class="sep">·</span><span>${clChlPeople(n)}</span>` : ''}</div>
    ${ch.desc ? `<p class="chs-d">${clEsc(ch.desc)}</p>` : ''}
    ${many ? `<div class="chs-seg" role="tablist" aria-label="Группа">${ch.groups.map(x => `<button role="tab" aria-selected="${x.id === g.id}" class="${x.id === g.id ? 'on' : ''}" data-grp="${x.id}">${clEsc(x.n)}</button>`).join('')}</div>` : ''}

    <p class="lbl gcap">Задание${many ? ' · ' + clEsc(g.n) : ''}</p>
    <div class="card bcard chs-task"><div class="chs-tt">${clEsc(clBlockName(b || {}))}</div><div class="segs">${b ? clBlockBody(b, pmOf(CL_ME)).map(h => `<div class="seg">${h}</div>`).join('') : ''}</div></div>

    ${mine.length ? `<p class="lbl gcap">Мои попытки</p><div class="glist chs-my">${mine.map(r => `<div class="gr my">
        <span class="mv"><b>${clEsc(chlTxt(ch, r.v))}</b><s>${chlDay(r.date)}${many ? ' · ' + clEsc(chlGroup(ch, r.g).n) : ''}${r.mod ? ' · с изменениями' : ''}</s></span>
        ${st === 'live' ? `<button class="ib sm" data-rdel="${r.id}" aria-label="Удалить попытку ${clEsc(chlTxt(ch, r.v))}">${clI('x')}</button>` : ''}
      </div>`).join('')}</div>` : ''}

    <p class="lbl gcap">Лидерборд${many ? ' · ' + clEsc(g.n) : ''}</p>
    ${st === 'done' ? `<p class="chs-frz">Завершён ${chlDay(ch.end)} — результаты больше не принимаются</p>` : ''}
    <div class="card chs-lb">${board.length ? chlPodium(ch, board, { me: CL_ME, ava: (c, me) => clChlAva(c, { me }) })
        + board.slice(3).map(r => row(r)).join('') + (meAt > 6 ? row(board[meAt], true) : '')
      : `<div class="lbe">${st === 'soon' ? 'Результаты появятся после старта, ' + chlDay(ch.start) : 'Пока никто не внёс результат — будьте первым'}</div>`}</div>
  </div>
  ${btn ? `<div class="foot chs-foot${tm && st === 'live' ? ' two' : ''}">${btn}</div>` : ''}`;
};
CL_UI_MOUNT.chlone = scr => {
  scr.addEventListener('click', e => {
    const ch = chlById(clChl); if (!ch) return;
    const gb = e.target.closest('[data-grp]');
    if (gb) { clChlG[ch.id] = gb.dataset.grp; clRepaint(scr, 'chlone'); return; }
    if (e.target.closest('[data-join]')) { clChlResult(scr, ch); return; }
    if (e.target.closest('[data-timer]')) { clChlTimer(scr, ch); return; }
    const d = e.target.closest('[data-rdel]');
    if (d) { const r = CHLRES.find(x => x.id === d.dataset.rdel); if (!r) return;
      clAsk('Удалить попытку?', chlTxt(ch, r.v) + ', ' + chlDay(r.date) + '. В лидерборд пойдёт лучшая из оставшихся.', 'Удалить', () => { chlDelRes(r.id); clRepaint(scr, 'chlone'); clToast('Попытка удалена'); }); }
  });
};

/* ═══ CH3. Лист «Результат» (CHL-11) ═══ */
function clChlResult(scr, ch, pre) {
  const many = ch.groups.length > 1, cap = chlCapOk(ch), f = chlFields(ch), m = chlMetric(ch);
  const st = { g: clChlGroup(ch).id, cap: !!(pre && pre.cap), mod: false, v: Object.assign({}, pre || {}) };
  const minDate = ch.start, maxDate = TODAY < ch.end ? TODAY : ch.end;
  const fieldRow = (k, label) => `<div class="gr"><label for="cr-${k}">${label}</label><input id="cr-${k}" data-k="${k}" inputmode="${k === 'w' ? 'decimal' : 'numeric'}" placeholder="0" value="${st.v[k] ?? ''}" autocomplete="off"></div>`;
  const timeRow = () => `<div class="gr"><label>Время</label><span class="crt"><input id="cr-m" data-k="m" inputmode="numeric" placeholder="мин" value="${st.v.m ?? ''}" aria-label="Минуты"><i>:</i><input id="cr-s" data-k="s" inputmode="numeric" placeholder="сек" value="${st.v.s ?? ''}" aria-label="Секунды"></span></div>`;
  const vals = () => st.cap ? fieldRow('reps', 'Повторы')
    : f[0][0] === 'm' ? timeRow()
    : f.map(([k, l]) => fieldRow(k, { r: m.k === 'AMRAP' || m.k === 'rp' ? 'Раунды' : ['EMOM', 'ИНТЕРВАЛЫ', 'РАУНДЫ'].includes(m.k) ? 'Раунды ' + l : m.k === 'DEATH BY' ? 'Раунды' : 'Повторы', p: 'Повторы', w: 'Вес, кг' }[k] || l)).join('');
  const w = document.createElement('div');
  w.className = 'shw';
  const draw = () => {
    w.innerHTML = `<div class="shbg" data-x></div>
    <div class="sheet fsheet chr" role="dialog" aria-label="Результат"><i class="grab"></i>
      <div class="fsh"><button class="lnk" data-x>Отмена</button><b>Результат</b><button class="lnk acc" data-ok>Сохранить</button></div>
      ${many ? `<div class="chs-seg in" role="radiogroup" aria-label="Группа">${ch.groups.map(x => `<button role="radio" aria-checked="${x.id === st.g}" class="${x.id === st.g ? 'on' : ''}" data-rg="${x.id}">${clEsc(x.n)}</button>`).join('')}</div>` : ''}
      <div class="glist">
        ${vals()}
        ${cap ? `<button class="srow" role="switch" aria-checked="${st.cap}" data-cap><span>Не уложился в ${mmssRaw(m.f.total)}</span><i class="tgl"></i></button>` : ''}
        <div class="gr"><label for="cr-d">Дата</label><input id="cr-d" type="date" min="${minDate}" max="${maxDate}" value="${st.d || maxDate}"></div>
        <button class="srow" role="switch" aria-checked="${st.mod}" data-mod><span>С изменениями</span><i class="tgl"></i></button>
      </div>
      <p class="chr-n">${st.cap ? 'Не уложившиеся стоят ниже всех, кто уложился; между собой — по повторам. ' : ''}«С изменениями» — если делали не как написано: другой вес, замена упражнения. В лидерборд идёт лучшая попытка.</p>
    </div>`;
    check();
  };
  const read = () => { w.querySelectorAll('[data-k]').forEach(i => { st.v[i.dataset.k] = i.value.replace(',', '.'); }); const d = w.querySelector('#cr-d'); if (d) st.d = d.value; };
  const out = () => st.cap ? { cap: true, reps: +st.v.reps || 0 } : Object.fromEntries(f.map(([k]) => [k, +st.v[k] || 0]));
  const check = () => { read(); const ok = w.querySelector('[data-ok]'); if (ok) ok.disabled = !chlValid(ch, out()) || !st.d || st.d < minDate || st.d > maxDate; };
  const close = () => { w.classList.add('out'); setTimeout(() => w.remove(), 220); };
  w.addEventListener('input', check); w.addEventListener('change', check);
  w.addEventListener('click', e => {
    if (e.target.closest('[data-x]')) { close(); return; }
    const rg = e.target.closest('[data-rg]'); if (rg) { read(); st.g = rg.dataset.rg; draw(); return; }
    if (e.target.closest('[data-cap]')) { read(); st.cap = !st.cap; draw(); return; }
    if (e.target.closest('[data-mod]')) { read(); st.mod = !st.mod; draw(); return; }
    const ok = e.target.closest('[data-ok]');
    if (ok && !ok.disabled) {
      read(); const r = chlAddRes(ch, st.g, CL_ME, st.d, out(), st.mod); close();
      clChlG[ch.id] = st.g; clRepaint(scr, 'chlone');
      const pl = (chlBoard(ch, st.g).find(x => x.cid === CL_ME) || {});
      clToast(pl.id === r.id ? 'Записано · ' + pl.place + ' место' : 'Записано · лучшая попытка — прежняя');
    }
  });
  document.getElementById('dev').appendChild(w); draw();
}

/* ═══ Таймер челленджа ═══
   Тот же движок, что TMR-1 по настройке комплекса, но запускается кнопкой
   внизу экрана и в конце сам ведёт в лист «Результат» с подставленным итогом. */
function clChlTimerOf(ch) {
  const f = chlFmt(ch); if (!f) return null;
  const mm = s => mmssRaw(s);
  switch (f.k) {
    case 'FOR TIME': return { f, show: f.total ? mm(f.total) : '0:00', label: 'На время', hint: f.total ? 'лимит — потом считаем повторы' : 'секундомер, «Финиш» — время в результат' };
    case 'AMRAP': return { f, show: mm(f.total), label: 'AMRAP', hint: 'отмечайте раунды по ходу' };
    case 'EMOM': case 'РАУНДЫ': return { f, show: mm(f.work), label: fmtLabel(f), hint: f.rounds + ' ' + plural3(f.rounds, 'раунд', 'раунда', 'раундов') + ', сигнал на смене' };
    case 'ИНТЕРВАЛЫ': case 'TABATA': return { f, show: mm(f.work), label: fmtLabel(f), hint: 'работа и отдых разным цветом' };
    case 'DEATH BY': return { f, show: mm(f.work), label: 'Death by', hint: 'каждый интервал на повтор больше' };
  }
  return null;
}
function clChlTimer(scr, ch) {
  const T = clChlTimerOf(ch); if (!T) return;
  const f = T.f, w = document.createElement('div');
  w.className = 'chtm';   /* классы внутри — под .chtm: у свободного таймера свои .tmb */
  const S = { pre: 10, t0: 0, paused: 0, pausedAt: 0, rounds: 0, done: false, tick: null };
  const now = () => (S.pausedAt || Date.now()) - S.t0 - S.paused;
  const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const per = f.work + (f.rest || 0);
  const finish = pre => { if (S.done) return; S.done = true; clearInterval(S.tick); w.classList.add('out'); setTimeout(() => w.remove(), 220); clChlResult(scr, ch, pre); };
  const result = (stop) => {
    const sec = Math.round(now() / 1000);
    if (f.k === 'FOR TIME') { if (f.total && sec >= f.total) return { cap: true }; return { m: Math.floor(sec / 60), s: sec % 60 }; }
    if (f.k === 'AMRAP') return { r: S.rounds };
    if (f.k === 'DEATH BY') return { r: Math.max(0, Math.floor(sec / f.work)) - (stop ? 1 : 0) };
    const r = Math.min(f.rounds, Math.floor(sec / per) + (stop ? 0 : 0));
    return f.k === 'TABATA' ? {} : { r: stop ? r : f.rounds };
  };
  const draw = () => {
    if (S.pre > 0) {
      w.innerHTML = `<div class="tmh"><button class="lnk" data-tx>Закрыть</button><b>${clEsc(ch.title)}</b><span></span></div>
        <div class="tmc pre" data-skip role="button" aria-label="Начать сразу"><s>Приготовьтесь</s><b>${S.pre}</b><em>Тап — начать сразу</em></div>`;
      return;
    }
    const ms = now(), sec = ms / 1000;
    let big, phase, sub = '', work = true;
    if (f.k === 'FOR TIME') { big = mmss(ms); phase = 'На время'; sub = f.total ? 'осталось ' + mmss(f.total * 1000 - ms) : ''; if (f.total && sec >= f.total) return finish({ cap: true }); }
    else if (f.k === 'AMRAP') { big = mmss(f.total * 1000 - ms); phase = 'AMRAP · раунд ' + (S.rounds + 1); if (sec >= f.total) return finish({ r: S.rounds }); }
    else if (f.k === 'DEATH BY') { const k = Math.floor(sec / f.work); big = mmss((k + 1) * f.work * 1000 - ms); phase = 'Раунд ' + (k + 1) + ' · ' + (k + 1) + ' ' + plural3(k + 1, 'повтор', 'повтора', 'повторов'); }
    else { const k = Math.floor(sec / per), inR = sec - k * per; work = inR < f.work;
      if (k >= f.rounds) return finish(f.k === 'TABATA' ? {} : { r: f.rounds });
      big = mmss((work ? f.work - inR : per - inR) * 1000); phase = (work ? 'Работа' : 'Отдых') + ' · ' + (k + 1) + ' / ' + f.rounds; }
    w.innerHTML = `<div class="tmh"><button class="lnk" data-tx>Свернуть</button><b>${clEsc(ch.title)}</b><span></span></div>
      <div class="tmc${work ? '' : ' rest'}${S.pausedAt ? ' paused' : ''}"><s>${clEsc(phase)}</s><b>${big}</b><em>${clEsc(sub)}</em>
        ${f.k === 'AMRAP' || (f.k === 'FOR TIME' && f.rounds > 1) ? `<button class="tmr" data-round>+1 раунд<i>${S.rounds}</i></button>` : ''}</div>
      <div class="tmb">
        <button class="btn sec" data-pause>${S.pausedAt ? 'Продолжить' : 'Пауза'}</button>
        ${f.k === 'FOR TIME' ? '<button class="btn pri" data-fin>Финиш</button>' : f.k === 'DEATH BY' ? '<button class="btn pri" data-fail>Не успел</button>' : '<button class="btn pri" data-stop>Стоп</button>'}
      </div>`;
  };
  const tick = () => { if (S.pre > 0) { const left = 10 - Math.floor((Date.now() - S.t0) / 1000); if (left !== S.pre) { S.pre = left; if (S.pre <= 0) { S.t0 = Date.now(); } draw(); } return; } if (!S.pausedAt) draw(); };
  w.addEventListener('click', e => {
    if (e.target.closest('[data-tx]')) { clearInterval(S.tick); S.done = true; w.classList.add('out'); setTimeout(() => w.remove(), 220); return; }
    if (e.target.closest('[data-skip]')) { S.pre = 0; S.t0 = Date.now(); draw(); return; }
    if (e.target.closest('[data-round]')) { S.rounds++; draw(); return; }
    if (e.target.closest('[data-pause]')) { if (S.pausedAt) { S.paused += Date.now() - S.pausedAt; S.pausedAt = 0; } else S.pausedAt = Date.now(); draw(); return; }
    if (e.target.closest('[data-fin]')) { finish(result()); return; }
    if (e.target.closest('[data-fail]')) { finish(result(true)); return; }
    if (e.target.closest('[data-stop]')) { finish(result(true)); }
  });
  S.t0 = Date.now();
  document.getElementById('dev').appendChild(w); draw();
  S.tick = setInterval(tick, 200);
}

CL_EVT.chl = { icon: 'trophy', tag: 'Новый челлендж' };
const clChlEvents = () => chlForClient().filter(ch => ch.pubAt && ch.pubAt <= TODAY && ch.pubAt >= addDays(TODAY, -14) && chlStatus(ch) !== 'done')
  .map(ch => ({ k: 'chl@' + ch.id, t: 'chl', d: ch.pubAt, go: 'chlone', v: chlStatus(ch), chl: ch.id, title: ch.title,
    text: (chlStatus(ch) === 'soon' ? 'Старт ' + chlDay(ch.start) : chlRange(ch)) + (ch.groups.length > 1 ? ' · группы ' + ch.groups.map(g => g.n).join(', ') : '') }));
