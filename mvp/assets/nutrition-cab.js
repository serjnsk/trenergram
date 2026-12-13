/* ═══════════════════════════════════════════════════════════════
   КАРТОЧКА КЛИЕНТА В КАБИНЕТЕ · Дневник, Питание, Прогресс
   (ФТ: DIA-2…4, DIA-7…9, DIA-11, BOD-1, BOD-3, BOD-4, NUT-10, CHK-2…5,
   PRG-4, PRF-3; PRO-8 — вкладки карточки). Тестов нет: тест — это рекорд,
   он во вкладке «Рекорды» (client.html).
   Тренер сам ставит значения дня: ячейка недельной таблицы → поповер
   (десктоп) или шторка (телефон), nutSetVal(…, 'trainer').

   Подключается в client.html после nutrition.js и nutrition-ui.js.
   Всё в замыкании, наружу — только window.NCAB:
     NCAB.init({cid, render, go})  render — перерисовать страницу, go(tab) — открыть таб
     NCAB.html(tab)                'diary' · 'food' · 'progress'
     NCAB.feed(cid)                события дневника для ленты таба «События» (DIA-11, BOD-4)
     NCAB.bind()                   после каждой отрисовки страницы
   Окна — openModal/closeModal/toast из ui.js; стили — assets/nutrition-cab.css,
   телефон — mobile.css, тёмная тема телефона — mobile-dark.css.
   ═══════════════════════════════════════════════════════════════ */
(function(){
'use strict';
let CID = null, RENDER = () => {}, GO = () => {};
/* состояние вкладок: неделя дневника, вид, день питания, сегменты прогресса */
const S = {wk:nutMon(TODAY), wv:'d', fday:TODAY, ps:'stat', per:'w', off:0, bju:'p', meas:'waist', chk:null, chv:'front', cw:'d'};
const cl = () => client(CID) || {};
const e_ = esc;
const AR_L = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg>';
const AR_R = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5 10.5 8 6 12.5"/></svg>';
const arrows = (act, back, fwdOff, label, lbl) => `<div class="nc-nav">
    <button class="nc-ar" data-nc="${act}" data-k="-1" aria-label="${lbl[0]}">${AR_L}</button>
    <b>${label}</b>
    <button class="nc-ar" data-nc="${act}" data-k="1" aria-label="${lbl[1]}"${fwdOff ? ' disabled' : ''}>${AR_R}</button>
  </div>`;
const normLine = (k, n) => { const I = nutInd(k);
  if(!I.rule) return 'без нормы';
  if(!n) return k === 'weight' ? 'цель не задана' : 'норма не задана';
  return (k === 'weight' ? 'цель ' : '') + nutNormTx(n, k, true) + ' · ' + nutByTx(n).toLowerCase();
};
const fromTx = d => d === nutMon(TODAY) ? 'с этого понедельника' : 'с ' + nuiDay(d);

/* ═══════════ ДНЕВНИК (DIA-8, DIA-9) ═══════════ */
function offerHTML(){
  const e = nuiKcalOffer(CID); if(!e) return '';
  return `<div class="nc-offer" role="status"><span class="nc-oi">ккал</span><div class="t"><b>Новая норма калорий по замеру</b><s>${e_(e.tx)}. Если примете — действует с этого понедельника${['p','f','c'].some(k => (nutNorm(CID, k) || {}).pct != null) ? ', граммы БЖУ, заданные в %, пересчитаются' : ''}.</s></div>
    <button class="btn sm" data-nc="offer-ok" data-v="${e.kcal}">Принять ${nutN(e.kcal)} ккал</button><button class="btn gh sm" data-nc="offer-ed" data-v="${e.kcal}">Изменить</button></div>`;
}
function diaryHTML(){
  const c = cl(), on = nutList(CID), cur = S.wk === nutMon(TODAY);
  const tools = `<button class="btn gh sm" data-nc="m-ind">Показатели <s>${on.length}</s></button>
    <button class="btn gh sm" data-nc="m-norm">Нормы</button>
    <button class="btn gh sm" data-nc="m-meal">Приёмы пищи <s>${nutMealsOn(CID).length}</s></button>
    <button class="btn gh sm" data-nc="m-calc">Расчёт калорий</button>`;
  const bar = `<div class="nc-bar">
    ${S.wv === 'd' ? arrows('wk', -1, cur, nuiRange(S.wk, addDays(S.wk, 6)), ['Предыдущая неделя', 'Следующая неделя']) + (cur ? '' : '<button class="btn gh sm" data-nc="wk0">К этой неделе</button>') : '<div class="nc-nav"><b>Последние 8 недель</b></div>'}
    <div class="seg nc-seg" role="tablist"><button class="${S.wv === 'd' ? 'on' : ''}" data-nc="wv" data-k="d">По дням</button><button class="${S.wv === 'w' ? 'on' : ''}" data-nc="wv" data-k="w">По неделям</button></div>
    <span class="sp"></span><div class="nc-tools">${tools}</div></div>`;
  if(!on.length) return bar + `<div class="card"><div class="empty"><div class="t">Все показатели выключены</div><div class="d">Включите, что клиенту отмечать в дневнике</div><button class="btn sm" data-nc="m-ind">Показатели</button></div></div>`;
  const empty = !nutList(CID).some(k => nutDays(addDays(TODAY, -13), TODAY).some(d => nutGet(CID, d, k))) && !nutDays(addDays(TODAY, -13), TODAY).some(d => nutNote(CID, d));
  return bar + offerHTML() + (empty ? `<div class="nc-offer nc-quiet"><div class="t"><b>Клиент ещё не заполнял дневник</b><s>Задайте нормы и включите нужные показатели заранее — клиент увидит их в дневнике и в профиле. Калории и БЖУ посчитаются сами, когда он начнёт вносить еду.</s></div><button class="btn gh sm" data-nc="m-norm">Задать нормы</button></div>` : '') + `<div class="card nc-card"><div class="nc-scroll">${S.wv === 'd' ? weekTable() : weeksTable()}</div></div>
    <div class="nc-legend"><span><i class="ok"></i>норма соблюдена</span><span><i class="bad"></i>нарушена</span><span><i></i>без нормы или без значения</span><span><em>вручную</em> — клиент ввёл сам вместо автоматического</span>${S.wv === 'd' ? '<span><em class="nc-trm">тренер</em> — значение внёс тренер</span><span>Нажмите ячейку дня — введите число, да/нет переключается нажатием; показатель — график; самочувствие — комментарий</span>' : ''}</div>`;
}
function weekTable(){
  const W = nuiWeek(CID, S.wk);
  const head = `<thead><tr><th class="nc-rn">Показатель</th>${W.days.map((d, i) => `<th class="nc-dh${d === TODAY ? ' now' : ''}${d > TODAY ? ' fut' : ''}"><b>${NUT_WD[i]}</b><s>${D(d).getDate()}</s></th>`).join('')}<th class="nc-tot">Итог недели</th></tr></thead>`;
  const row = r => { const nx = r.next;
    return `<tr><th class="nc-rn" scope="row"><button class="nc-ind" data-nc="ind" data-k="${r.k}">${r.I.n}${r.I.u ? `<i>, ${r.I.u}</i>` : ''}</button>
      <s>${e_(normLine(r.k, r.norm))}</s>${nx ? `<s class="nx">с ${dm(nx.from)}: ${e_(nutNormTx(nx, r.k, true))}</s>` : ''}</th>
      ${r.cells.map(x => { const inner = (x.v == null ? (x.fut ? '' : '<span class="nc-no">—</span>') : `<b>${nuiCell(r.k, x.v)}</b>`) + (x.tr ? '<em class="nc-trm" title="Внёс тренер">тренер</em>' : x.man ? '<em>вручную</em>' : '');
        if(x.fut) return `<td class="nc-c fut">${inner}</td>`;
        return `<td class="nc-c ed ${x.st}${x.tr ? ' tr' : ''}"><button class="nc-cb" data-nc="cell" data-d="${x.d}" data-k="${r.k}" aria-label="${e_(r.I.n + ', ' + NUT_WD[nutWd(x.d)] + ' ' + nuiDay(x.d) + ': ' + (x.v == null ? 'нет значения' : nuiCell(r.k, x.v) + nuiU(r.k)) + (x.tr ? ', внёс тренер' : '') + ' — изменить')}"${x.tr ? ' title="Внёс тренер"' : ''}>${inner}</button></td>` }).join('')}
      <td class="nc-tot ${r.st}"><b>${r.tx.v}</b><s>${r.tx.s}</s></td></tr>` };
  const mood = `<tr class="nc-mood"><th class="nc-rn" scope="row"><button class="nc-ind" data-nc="ind" data-k="mood">Самочувствие</button><s>заметка дня, 1–5</s></th>
    ${W.mood.map(x => `<td class="nc-c ${x.fut ? 'fut' : ''}${x.note ? ' go' : ''}"${x.note ? ` data-nc="note" data-d="${x.d}" title="${e_(NUT_MOOD[x.note.m - 1][1])}${x.note.tx ? ': ' + e_(x.note.tx) : ''}"` : ''}>${x.note ? `<span class="nc-emo">${NUT_MOOD[x.note.m - 1][0]}</span><b class="nc-m">${x.note.m}</b>${x.note.tx ? '<i class="nc-dot" aria-label="есть комментарий"></i>' : ''}` : x.fut ? '' : '<span class="nc-no">—</span>'}</td>`).join('')}
    <td class="nc-tot"><b>${W.moodTx.v}</b><s>${W.moodTx.s}</s></td></tr>`;
  return `<table class="tbl nc-wk">${head}<tbody>${W.rows.map(row).join('')}${mood}</tbody></table>`;
}
function weeksTable(){
  const ks = nutList(CID), rows = nuiWeeks(CID, 8);
  const head = `<thead><tr><th class="nc-rn">Неделя</th>${ks.map(k => { const I = nutInd(k), n = nutNorm(CID, k);
    return `<th class="nc-wh"><button class="nc-ind" data-nc="ind" data-k="${k}">${I.n}</button><s>${I.rule ? e_(n ? nutNormTx(n, k, true) : k === 'weight' ? 'без цели' : 'без нормы') : '&nbsp;'}</s></th>` }).join('')}
    <th class="nc-wh"><button class="nc-ind" data-nc="ind" data-k="mood">Самочувствие</button><s>из 5</s></th></tr></thead>`;
  return `<table class="tbl nc-wk nc-wks">${head}<tbody>${rows.map(w => `<tr><th class="nc-rn" scope="row"><button class="nc-ind" data-nc="wkgo" data-d="${w.mon}">${nuiRange(w.mon, addDays(w.mon, 6))}</button>${w.mon === nutMon(TODAY) ? '<s>эта неделя</s>' : ''}</th>
    ${w.cells.map(x => `<td class="nc-c ${x.st}"><b>${x.tx.v.replace(/ (ккал|г|ч|кг)$/, '')}</b><s>${x.tx.s.replace('отмечено ', '')}</s></td>`).join('')}<td class="nc-c"><b>${w.mood}</b></td></tr>`).join('')}</tbody></table>`;
}

/* график показателя: модалка, по дням (4 недели) / по неделям (12) */
function chartModal(k){
  const name = k === 'mood' ? 'Самочувствие' : nutInd(k).n;
  const draw = () => { const n = k === 'mood' ? null : nutNorm(CID, k), byW = S.cw === 'w';
    let svg;
    if(k === 'mood'){ const to = addDays(nutMon(TODAY), 6), from = byW ? addDays(nutMon(TODAY), -77) : addDays(nutMon(TODAY), -21);
      svg = nuiBars(nuiMoodSeries(CID, from, to, byW), {max:5, fmt:v => nutN(v, 1) + ' из 5', lab:(d) => byW ? dm(d) : String(D(d).getDate()), tip:d => byW ? 'неделя с ' + dm(d) : dm(d), byWeek:byW, w:900, h:260}) }
    else svg = nuiIndChart(CID, k, byW, {w:900, h:260});
    $('#ncCh').innerHTML = `<div class="nc-chh"><div class="seg nc-seg"><button class="${!byW ? 'on' : ''}" data-nc="cw" data-k="d" data-i="${k}">По дням</button><button class="${byW ? 'on' : ''}" data-nc="cw" data-k="w" data-i="${k}">По неделям</button></div>
      <span>${k === 'mood' ? 'ступени 1–5: очень плохое … очень хорошее' : e_(nuiNormHead(k, n)) + (n ? ' · ' + nutByTx(n).toLowerCase() + ', с ' + dm(n.from) : '')}</span></div>
      <div class="nc-chart">${svg}</div><div class="nc-legend"><span><i class="ok"></i>соблюдена</span><span><i class="bad"></i>нарушена</span><span><i class="ln"></i>${k === 'weight' ? 'цель' : 'норма'}</span>${byW ? '<span>по неделям — итог недели по DIA-1</span>' : '<span>последние 4 недели</span>'}</div>` };
  openModal({title:name + ' · ' + cl().n, body:'<div id="ncCh"></div>', wide:true, foot:'<span class="sp"></span><button class="btn gh" data-close>Закрыть</button>'});
  draw(); chartModal.draw = draw;
}

/* ── значение дня от тренера: поповер у ячейки (десктоп) или шторка (телефон) ──
   Число — поле, да/нет — переключатель; пустое поле или «Очистить» — значения нет
   (калории и БЖУ вернутся к сумме записей еды). Сохраняем с пометкой тренера. */
/* ── модалка «Показатели» (DIA-2, DIA-3) ── */
function indModal(focus){
  const fem = nutFem(CID), tpl = nutTpl();
  const row = (k, on, act, note) => { const I = nutInd(k);
    return `<div class="setrow"><span class="t"><b>${I.n}</b><s>${note}</s></span><button class="switch${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="${I.n}" data-nc="${act}" data-k="${k}"></button></div>` };
  const src = I => I.auto ? 'из «Питания» или вручную' : I.k === 'train' ? 'отметка тренировки или вручную' : 'вручную';
  openModal({title:'Показатели · ' + cl().n, wide:true, body:`<div class="nc-2col">
    <div><div class="nc-cap">${e_(cl().n)}</div><p class="nc-p">Клиент видит и заполняет только включённые. Записи выключенного показателя хранятся и вернутся при включении.</p>
      ${NUT_IND.filter(I => !I.fem || fem).map(I => row(I.k, nutOn(CID, I.k), 'ind-on', src(I))).join('')}
      <div class="nc-cap nc-gcap" id="ncGirth">Замеры</div><p class="nc-p">Какие обхваты клиент вносит в замер. Прошлые значения выключенного хранятся.</p>
      ${NUT_GIRTH.map(g => { const on = nutGirthOn(CID, g.k);
        return `<div class="setrow"><span class="t"><b>${g.n}</b><s>${nuiGirthFat(CID, g) ? 'нужен для % жира' : e_(g.where)}</s></span><button class="switch${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="Замер: ${g.n}" data-nc="girth-on" data-k="${g.k}"></button></div>` }).join('')}
      <p class="nc-gwarn" id="ncGW" role="status"${nuiGirthWarn(CID) ? '' : ' hidden'}>${e_(nuiGirthWarn(CID))}</p></div>
    <div><div class="nc-cap">Шаблон для новых клиентов</div><p class="nc-p">Что включать каждому новому клиенту. Уже подключённых не меняет.</p>
      ${NUT_IND.map(I => row(I.k, tpl[I.k] !== false, 'tpl-on', I.fem ? 'только у клиенток' : src(I))).join('')}</div></div>`,
    foot:'<span class="sp"></span><button class="btn" data-close>Готово</button>'});
  if(focus === 'girth'){ const g = document.getElementById('ncGirth'); if(g) g.scrollIntoView({block:'start'}) }
}

/* ── модалка «Нормы» (DIA-4) ── */
function normModal(pre){
  const ks = nutList(CID).filter(k => nutInd(k).rule);
  const kc = nutNorm(CID, 'kcal');
  const ruleOpts = k => { const I = nutInd(k); return I.type === 'bool' ? ['wmin', 'wmax'] : k === 'weight' ? ['goal'] : ['min', 'max', 'range'] };
  const row = k => { const I = nutInd(k), n = nutNorm(CID, k), nx = nutNormNext(CID, k), m = ['p','f','c'].includes(k);
    const rule = (n && n.rule) || I.rule, pct = m && n && n.pct != null;
    let v = n ? (pct ? n.pct : n.v) : '', v2 = n && n.v2 != null ? n.v2 : '';
    if(pre && pre[k] != null){ v = pre[k] }
    const unit = I.type === 'bool' ? 'дн. в неделю' : I.u || (k === 'steps' ? 'шагов' : 'в день');
    return `<tr data-k="${k}"><th scope="row"><b>${I.n}</b><s>${n ? 'сейчас: ' + e_(nutNormTx(n, k, true)) + ' · ' + nutByTx(n).toLowerCase() : k === 'weight' ? 'цель не задана' : 'норма не задана'}</s>${nx ? `<s class="nx">с ${dm(nx.from)}: ${e_(nutNormTx(nx, k, true))}</s>` : ''}</th>
      <td>${k === 'weight' ? '<span class="nc-fix">цель</span>' : `<select class="inp nc-rule" aria-label="Правило: ${I.n}">${ruleOpts(k).map(r => `<option value="${r}"${r === rule ? ' selected' : ''}>${{min:'не меньше', max:'не больше', range:'от – до', wmin:'не меньше', wmax:'не больше'}[r]}</option>`).join('')}</select>`}</td>
      <td><span class="nc-vals"><input class="inp nc-v" inputmode="decimal" value="${v === '' ? '' : String(v).replace('.', ',')}" placeholder="—" aria-label="${I.n}, значение">
        <span class="nc-v2w"${rule === 'range' ? '' : ' hidden'}>–<input class="inp nc-v2" inputmode="decimal" value="${String(v2).replace('.', ',')}" placeholder="—" aria-label="${I.n}, до"></span>
        ${m ? `<span class="seg nc-gp"><button type="button" class="${pct ? '' : 'on'}" data-nc="gp" data-u="g">г</button><button type="button" class="${pct ? 'on' : ''}" data-nc="gp" data-u="p">%</button></span>` : `<i class="nc-u">${unit}</i>`}</span>
        ${m ? '<s class="nc-conv"></s>' : ''}</td></tr>` };
  openModal({title:'Нормы · ' + cl().n, wide:true, body:`<table class="tbl nc-ntbl"><thead><tr><th>Показатель</th><th>Правило</th><th>Значение</th></tr></thead><tbody>${ks.map(row).join('')}</tbody></table>
    <div class="nc-sum" id="ncPct" hidden></div>
    <div class="hint">Пустое поле — норма не меняется. Прошедшие дни сравниваются с нормой, что действовала в тот день. Белки и углеводы — 4 ккал/г, жиры — 9 ккал/г: введённое в % пересчитается в граммы и при новой норме калорий.</div>`,
    foot:`<label class="nc-from">Действует с <input type="date" class="inp" id="ncFrom" value="${(pre && pre.from) || nuiNextMon()}"></label><span class="sp"></span><button class="btn gh" data-close>Отмена</button><button class="btn" data-nc="norm-save">Сохранить</button>`});
  normConv();
}
const numOf = inp => { if(!inp) return null; const v = parseFloat(String(inp.value).replace(',', '.').replace(/\s/g, '')); return isFinite(v) ? v : null };
/* подписи пересчёта г ↔ % и проверка суммы % */
function normConv(){
  const kRow = $('#ov tr[data-k="kcal"]'), kcal = (kRow && numOf(kRow.querySelector('.nc-v'))) || (nutNorm(CID, 'kcal') || {}).v || null;
  let all = 0, sum = 0;
  ['p','f','c'].forEach(k => { const r = $(`#ov tr[data-k="${k}"]`); if(!r) return;
    const pct = r.querySelector('[data-u="p"]').classList.contains('on'), v = numOf(r.querySelector('.nc-v')), s = r.querySelector('.nc-conv');
    if(pct){ all++; sum += v || 0 }
    s.textContent = v == null ? '' : !kcal ? 'нет нормы калорий — пересчёт недоступен' : pct ? '≈ ' + nuiPctToG(k, v, kcal) + ' г' : '≈ ' + nuiGToPct(k, v, kcal) + ' % калорийности' });
  const box = $('#ncPct'), btn = $('#ov [data-nc="norm-save"]'); if(!box) return;
  const bad = all === 3 && Math.round(sum) !== 100;
  box.hidden = !all; box.className = 'nc-sum' + (bad ? ' bad' : '');
  box.textContent = all === 3 ? `Сумма БЖУ: ${nutN(sum)} %${bad ? ' — должно быть 100 %' : ''}` : all ? 'Часть БЖУ задана в % — граммы посчитаются от нормы калорий' : '';
  if(btn) btn.disabled = bad;
}
function normSave(){
  const from = $('#ncFrom').value || nuiNextMon(); let n = 0;
  const kRow = $('#ov tr[data-k="kcal"]'), kNew = kRow ? numOf(kRow.querySelector('.nc-v')) : null;
  const kcal = kNew || (nutNorm(CID, 'kcal') || {}).v || null;
  $$('#ov tr[data-k]').forEach(r => { const k = r.dataset.k, I = nutInd(k), cur = nutNorm(CID, k);
    const sel = r.querySelector('.nc-rule'), rule = sel ? sel.value : I.rule;
    let v = numOf(r.querySelector('.nc-v')), v2 = rule === 'range' ? numOf(r.querySelector('.nc-v2')) : undefined;
    if(v == null || (rule === 'range' && v2 == null)) return;
    if(rule === 'range' && v2 < v){ const t = v; v = v2; v2 = t }
    let pct;
    if(['p','f','c'].includes(k) && r.querySelector('[data-u="p"]').classList.contains('on')){ if(!kcal) return; pct = v; v = nuiPctToG(k, pct, kcal) }
    if(I.type === 'bool') v = Math.max(0, Math.min(7, Math.round(v)));
    /* поле не трогали — в нём действующая норма: не пишем её заново */
    if(cur && cur.rule === rule && cur.v === v && (cur.v2 ?? null) === (v2 ?? null) && (cur.pct ?? null) === (pct ?? null)) return;
    nutSetNorm(CID, k, {rule, v, v2, pct}, 'trainer', from); n++ });
  closeModal();
  toast(n ? `Норм изменено: ${n} · действуют ${fromTx(from)}` : 'Нормы не изменились');
  RENDER();
}

/* ── модалка «Приёмы пищи» (PRF-3) ── */
function mealModal(){
  const kc = nutNorm(CID, 'kcal'), K = kc ? kc.v : null, v = Object.assign({}, nutDist(CID));
  const draw = () => {
    const sum = nuiDistSum(v), kSum = K ? NUT_MEALS.reduce((s, [m]) => s + Math.round(K * (v[m] || 0) / 100), 0) : 0;
    $('#ncMeal').innerHTML = `${K ? `<div class="nc-mtop"><b>${nutN(kSum)} / ${nutN(K)} ккал</b><span>распределено из нормы калорий</span></div>` : '<p class="nc-p">Нормы калорий пока нет — только включите приёмы. Доли и ккал появятся, когда норма будет задана.</p>'}
      <div class="nc-mrows">${NUT_MEALS.map(([m, name]) => { const on = (v[m] || 0) > 0 || v[m] === '';
        return `<div class="setrow nc-mrow${on ? '' : ' off'}"><button class="switch${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="${name}" data-nc="meal-on" data-m="${m}"></button><span class="t"><b>${name}</b></span>
          ${K ? `<label class="nc-mi"><input class="inp" inputmode="numeric" data-mp="${m}" value="${on ? (v[m] || '') : ''}" ${on ? '' : 'disabled'} aria-label="${name}, %"><i>%</i></label>
          <label class="nc-mi"><input class="inp" inputmode="numeric" data-mk="${m}" value="${on && v[m] ? Math.round(K * v[m] / 100) : ''}" ${on ? '' : 'disabled'} aria-label="${name}, ккал"><i>ккал</i></label>` : ''}</div>` }).join('')}</div>
      ${K ? `<div class="nc-sum${sum === 100 ? ' ok' : ' bad'}">Сумма ${nutN(sum)} %${sum === 100 ? '' : ' — должно быть 100 %, иначе сохранить нельзя'}</div>` : ''}`;
    $('#ov [data-nc="meal-save"]').disabled = !!K && sum !== 100;
  };
  openModal({title:'Приёмы пищи · ' + cl().n, body:'<div id="ncMeal"></div><div class="hint">Выключенный приём — 0 % и в дневнике клиента не показывается; еда, уже внесённая в него, остаётся в своих днях. Сейчас задал: ' + (nutDistBy(CID) === 'client' ? 'клиент' : 'тренер') + '.</div>',
    foot:'<button class="btn gh" data-nc="meal-def">По умолчанию</button><span class="sp"></span><button class="btn gh" data-close>Отмена</button><button class="btn" data-nc="meal-save">Сохранить</button>'});
  mealModal.v = v; mealModal.K = K; mealModal.draw = draw; draw();
}

/* ── модалка «Расчёт калорий» (BOD-3) ── */
function calcModal(){
  const x = nutC(CID); let kfa = x.kfa || 1.55, def = x.def || 0;
  const draw = () => { const r = nuiCalc(CID, kfa, def), cur = nutNorm(CID, 'kcal');
    $('#ncCalc').innerHTML = `<div class="nc-2col nc-cform">
      <label class="formfld"><span class="k">Коэффициент активности (КФА)</span><select class="inp" id="ncKfa">${NUT_KFA.map(([v, n]) => `<option value="${v}"${v === kfa ? ' selected' : ''}>${String(v).replace('.', ',')} — ${n}</option>`).join('')}</select></label>
      <div class="formfld"><span class="k">Цель по калориям</span><div class="nc-defrow"><span class="seg nc-seg"><button class="${def < 0 ? 'on' : ''}" data-nc="def-s" data-k="-1">Дефицит</button><button class="${def === 0 ? 'on' : ''}" data-nc="def-s" data-k="0">Поддержание</button><button class="${def > 0 ? 'on' : ''}" data-nc="def-s" data-k="1">Профицит</button></span>
        ${def !== 0 ? `<label class="nc-mi"><input class="inp" id="ncDef" inputmode="numeric" value="${Math.abs(def)}" aria-label="Процент"><i>%</i></label>` : ''}</div></div></div>
      ${r.need ? `<div class="nc-need"><b>Расчёта нет</b> — не хватает: ${e_(r.need.join(', '))}. ${r.date ? 'Последний замер — ' + nuiDay(r.date) + '.' : 'Замеров пока нет.'} Формула ВМС США: нужны рост, шея и талия${nutFem(CID) ? ', у клиенток ещё ягодицы' : ''}.</div>`
      : `<div class="nc-calc">
        <div class="nc-cm"><s>Замер</s><b>${nuiDay(r.date)}</b><i>вес ${nutN(r.w, 1)} кг · жир ${nutN(r.fat, 1)} % · безжировая ${nutN(r.lean, 1)} кг</i></div>
        <div class="nc-cm"><s>Базовый обмен</s><b>${nutN(r.bmr)} ккал</b><i>370 + 21,6 × ${nutN(r.lean, 1)}</i></div>
        <div class="nc-cm"><s>Поддержание</s><b>${nutN(r.keep)} ккал</b><i>БО × ${String(kfa).replace('.', ',')}</i></div>
        <div class="nc-cm main"><s>Цель</s><b>${nutN(r.norm)} ккал</b><i>${def ? (def < 0 ? 'дефицит ' : 'профицит ') + Math.abs(def) + ' %' : 'поддержание'}, округлено до 10</i></div></div>
        <p class="nc-p">Сейчас норма: ${cur ? e_(nutNormTx(cur, 'kcal')) + ' · ' + nutByTx(cur).toLowerCase() : 'не задана'}. «Сделать нормой» — с ${nuiDay(nuiNextMon())} (ближайший понедельник).</p>`}`;
    const mk = $('#ov [data-nc="calc-norm"]'); if(mk) mk.disabled = !!r.need;
    calcModal.r = r };
  openModal({title:'Расчёт калорий · ' + cl().n, wide:true, body:'<div id="ncCalc"></div><div class="hint">Базовый обмен — по Кэтчу–МакАрдлу из безжировой массы последнего замера (BOD-2). Поддержание = БО × КФА; цель = поддержание × (1 ± %). В понедельник после нового замера предложим обновить норму.</div>',
    foot:'<span class="sp"></span><button class="btn gh" data-close>Отмена</button><button class="btn gh" data-nc="calc-save">Сохранить КФА и %</button><button class="btn" data-nc="calc-norm">Сделать нормой</button>'});
  calcModal.get = () => ({kfa, def}); calcModal.set = o => { if(o.kfa != null) kfa = o.kfa; if(o.def != null) def = o.def; draw() };
  draw();
}

/* ═══════════ ПИТАНИЕ (NUT-10) ═══════════ */
function foodHTML(){
  const d = S.fday, F = nuiFoodDay(CID, d), start = nutStart(CID), has = F.items.length > 0, manK = Object.fromEntries(F.man.map(x => [x.k, x]));
  const bju = t => `Б ${nutN(t.p, 1)} · Ж ${nutN(t.f, 1)} · У ${nutN(t.c, 1)}`;
  /* итог дня к норме: сумма записей еды; без еды — число, введённое вручную */
  const met = (k, lbl) => { const n = nutNorm(CID, k, d), m = manK[k], v = has ? Math.round(F.tot[k]) : m ? m.v : null, st = nutOn(CID, k) && v != null ? nutCheck(n, v) : '';
    return `<div class="nc-fm ${st}"><s>${lbl}</s><b>${v == null ? '—' : nutN(v)}<i>${k === 'kcal' ? ' ккал' : ' г'}</i></b><span>${n ? e_(nutNormTx(n, k, true)) : 'норма не задана'}</span>${m ? `<em>${has ? 'в дневнике вручную: ' + nutFmt(k, m.v) : 'введено вручную'}${m.tr ? ' · тренер' : ''}</em>` : ''}</div>` };
  const by = F.man.every(x => x.tr) ? 'тренером' : F.man.every(x => !x.tr) ? 'клиентом' : 'клиентом и тренером';
  const manNote = F.man.length ? `<div class="nc-mannote" role="note"><b>КБЖУ за день введено вручную ${by}</b><s>${F.man.map(x => nutInd(x.k).n + ' — ' + nutFmt(x.k, x.v) + nuiU(x.k)).join(' · ')}. В дневнике и итогах недели учитываются эти числа${has ? ', а не сумма записей ниже' : ''}.</s></div>` : '';
  const meal = M => `<div class="card nc-meal"><div class="nc-mh"><b>${M.name}</b>${(nutDist(CID)[M.m] || 0) > 0 ? '' : '<span class="chip ghost">приём выключен</span>'}<span class="sp"></span><span class="nc-mk">${nutN(M.tot.kcal)}${M.mk ? ' из ' + nutN(M.mk) : ''} ккал</span></div>
    <table class="tbl nc-ft"><thead><tr><th>Продукт</th><th class="r">Вес</th><th class="r nc-bju">Б · Ж · У, г</th><th class="r">Ккал</th></tr></thead><tbody>${M.items.map(p => `<tr><td><b>${e_(p.n)}</b><s class="nc-bjm">${bju(p)}</s></td><td class="r nw">${nutN(p.g)} г</td><td class="r nw nc-bju">${bju(p)}</td><td class="r nw"><b>${nutN(p.kcal)}</b><i class="nc-ku"> ккал</i></td></tr>`).join('')}</tbody>
      <tfoot><tr><td>Итого приёма<s class="nc-bjm">${bju(M.tot)}</s></td><td class="r nw">${nutN(M.items.reduce((s, p) => s + (+p.g || 0), 0))} г</td><td class="r nw nc-bju">${bju(M.tot)}</td><td class="r nw"><b>${nutN(M.tot.kcal)}</b><i class="nc-ku"> ккал</i></td></tr></tfoot></table></div>`;
  return `<div class="nc-bar">${arrows('fd', -1, d >= TODAY, nuiDayLong(d), ['Предыдущий день', 'Следующий день'])}
      ${d !== TODAY ? '<button class="btn gh sm" data-nc="fd0">Сегодня</button>' : ''}
      <label class="nc-dpick"><span class="sr">Дата</span><input type="date" class="inp" id="ncFd" value="${d}" max="${TODAY}"></label>
      <span class="sp"></span><span class="nc-ro">Только просмотр — еду вносит клиент</span></div>
    ${has || F.man.length ? `<div class="nc-cap">Итог дня к норме</div><div class="card nc-fsum">${met('kcal', 'Калории')}${met('p', 'Белки')}${met('f', 'Жиры')}${met('c', 'Углеводы')}${met('fib', 'Клетчатка')}</div>` : ''}
    ${manNote}
    ${has ? `<div class="nc-meals">${F.meals.map(meal).join('')}</div>${F.empty.length ? `<p class="nc-fnone">Без записей: ${F.empty.join(', ').toLowerCase().replace(/^./, c => c.toUpperCase())}</p>` : ''}`
      : `<div class="card"><div class="empty"><div class="t">Клиент не вносил еду за этот день</div><div class="d">${d < start ? 'Записи питания начинаются с ' + nuiDay(start) + '.' : 'Еду клиент вносит в своём приложении — записи появятся здесь.'}${F.man.length ? '' : ' Калории и БЖУ за день можно поставить в «Дневнике» — нажмите ячейку дня.'}</div></div></div>`}`;
}

/* ═══════════ ПРОГРЕСС (PRG-4) ═══════════ */
const PSEG = [['stat', 'Статистика'], ['meas', 'Замеры'], ['chk', 'Чекпоинты']];
function progHTML(){
  return `<div class="nc-bar"><div class="seg nc-seg nc-pseg" role="tablist">${PSEG.map(([k, n]) => `<button class="${S.ps === k ? 'on' : ''}" data-nc="ps" data-k="${k}">${n}</button>`).join('')}</div><span class="sp"></span>
    ${S.ps === 'stat' ? `<div class="seg nc-seg">${NUI_PER.map(([k, n]) => `<button class="${S.per === k ? 'on' : ''}" data-nc="per" data-k="${k}">${n}</button>`).join('')}</div>${arrows('poff', -1, S.off === 0, nuiPeriod(S.per, S.off).label, ['Предыдущий период', 'Следующий период'])}` : ''}</div>`
    + (S.ps === 'stat' ? statHTML() : S.ps === 'meas' ? measHTML() : chkHTML());
}
function statHTML(){
  const {P, cards} = nuiStatCards(CID, S.per, S.off);
  const lab = (d, i) => P.byWeek ? dm(d) : S.per === 'w' ? NUT_WD[i] : String(D(d).getDate());
  const chart = c => c.line ? nuiLine(c.ser.filter(s => !s.fut), {goal:c.norm ? c.norm.v : null, unit:'кг', from:P.from, to:P.to > TODAY ? TODAY : P.to, title:c.n, w:560})
    : nuiBars(c.ser, {w:560, lines:c.lines, max:c.max, byWeek:P.byWeek, bool:c.k !== 'mood' && nutInd(c.k).type === 'bool' && !P.byWeek, lab, title:c.n, tip:d => P.byWeek ? 'неделя с ' + dm(d) : NUT_WD[nutWd(d)] + ' ' + dm(d),
        fmt:v => c.k === 'mood' ? nutN(v, 1) + ' из 5' : nutInd(c.k).type === 'bool' && !P.byWeek ? (v ? 'да' : 'нет') : nuiAvgFmt(c.k, v) + nuiU(c.k)});
  const one = c => { if(c.seg){ const cur = c.seg.find(x => x.k === S.bju) || c.seg[0];
      return `<div class="card nc-st"><div class="nc-sth"><b>БЖУ</b><span class="pmpick">${c.seg.map(x => `<button class="${x === cur ? 'on' : ''}" data-nc="bju" data-k="${x.k}">${x.n}</button>`).join('')}</span><span class="sp"></span><span class="nc-stn">${e_(nuiNormHead(cur.k, cur.norm))}</span></div>
        ${cur.sum ? `<div class="nc-sts">${cur.sum}</div>` : ''}<div class="nc-chart">${chart(cur)}</div></div>` }
    return `<div class="card nc-st"><div class="nc-sth"><b>${c.n}${c.head ? ` · <span>${c.head}</span>` : ''}</b><span class="sp"></span><span class="nc-stn">${e_(nuiNormHead(c.k, c.norm))}</span></div>
      ${c.sum ? `<div class="nc-sts">${c.sum}</div>` : ''}<div class="nc-chart">${chart(c)}</div></div>` };
  return `<div class="nc-stats">${cards.map(one).join('')}</div>`;
}
/* Замеры (BOD-1, BOD-2) */
/* столбцы — только включённые обхваты (набор — «Показатели → Замеры») */
const mcol = () => nutGirths(CID).map(g => [g.k, g.n]);
function measHTML(){
  const c = cl(), rows = nutMeas(CID), body = rows.map(m => nutBody(CID, m)), MCOL = mcol(), warn = nuiGirthWarn(CID);
  const dl = (i, k) => { if(!i) return ''; const a = rows[i][k], b = rows[i - 1][k]; if(a == null || b == null) return ''; const d = Math.round((a - b) * 10) / 10; return d ? `<i class="${d < 0 ? 'dn' : 'up'}">${d > 0 ? '+' : '−'}${nutN(Math.abs(d), 1)}</i>` : '' };
  const opts = MCOL.concat([['w', 'Вес'], ['fat', '% жира']]);
  if(!opts.some(o => o[0] === S.meas)) S.meas = opts[0][0];
  const k = S.meas, pts = rows.map((m, i) => ({d:m.date, v:k === 'w' ? body[i].w || null : k === 'fat' ? body[i].fat ?? null : m[k] ?? null}));
  const unit = k === 'w' ? 'кг' : k === 'fat' ? '%' : 'см';
  const last = rows.length ? body[body.length - 1] : null;
  return `<div class="card nc-mcard"><div class="mhead">
      <span class="mmeta"><span><s>Рост</s>${c.h ? c.h + ' см' : '—'}</span><span><s>Пол</s>${c.sex === 'ж' ? 'женский' : 'мужской'}</span>${last && !last.need ? `<span><s>Жир</s>${nutN(last.fat, 1)} %</span><span><s>Безжировая</s>${nutN(last.lean, 1)} кг</span><span><s>Базовый обмен</s>${nutN(last.bmr)} ккал</span>` : ''}</span>
      <span class="sp"></span><button class="btn gh sm" data-nc="m-ind" data-k="girth">Набор замеров <s>${MCOL.length} из ${NUT_GIRTH.length}</s></button><button class="btn gh sm" data-nc="meas-add">${ICON.plus} Добавить замер</button></div>
    ${warn ? `<div class="nc-gwarn nc-in0">${e_(warn)}</div>` : ''}
    ${rows.length ? `<div class="nc-scroll"><table class="tbl ctbl nc-mt"><thead><tr><th class="nc-rn">Дата</th>${MCOL.map(([, n]) => `<th class="r">${n}<s>см</s></th>`).join('')}<th class="r">Вес<s>кг</s></th><th class="r">Жир<s>%</s></th><th class="r">Жир<s>кг</s></th><th class="r">Безжир.<s>кг</s></th></tr></thead>
      <tbody>${rows.map((m, i) => ({m, i})).reverse().map(({m, i}) => { const b = body[i];
        return `<tr><th class="nc-rn" scope="row">${nuiDay(m.date)}</th>${MCOL.map(([kk]) => `<td class="r"><b>${m[kk] != null ? nutN(m[kk], 1) : '—'}</b>${dl(i, kk)}</td>`).join('')}
          <td class="r"><b>${b.w ? nutN(b.w, 1) : '—'}</b></td>${b.need ? `<td class="r mut" colspan="3" title="Не хватает: ${e_(b.need.join(', '))}">нет расчёта</td>` : `<td class="r"><b>${nutN(b.fat, 1)}</b></td><td class="r">${nutN(b.fatKg, 1)}</td><td class="r">${nutN(b.lean, 1)}</td>`}</tr>` }).join('')}</tbody></table></div>`
    : '<div class="empty nc-in"><div class="t">Замеров пока нет</div><div class="d">Клиент вносит обхваты в приложении, или добавьте сами. % жира считается по формуле ВМС США из роста, шеи и талии' + (c.sex === 'ж' ? ' и ягодиц' : '') + '.</div></div>'}
  </div>
  ${rows.length ? `<div class="card nc-mch"><div class="nc-sth"><b>${(opts.find(o => o[0] === k) || [0, ''])[1]}</b><span class="pmpick">${opts.map(([kk, n]) => `<button class="${kk === k ? 'on' : ''}" data-nc="meas-k" data-k="${kk}">${n}</button>`).join('')}</span></div>
    <div class="nc-chart">${nuiLine(pts, {unit, title:'Замеры', xl:rows.length > 2 ? [rows[0].date, rows[Math.floor(rows.length / 2)].date, rows[rows.length - 1].date] : null, none:'Нет значений', w:1100, h:260})}</div></div>` : ''}`;
}
function measModal(){
  const G = nutGirths(CID), warn = nuiGirthWarn(CID);
  openModal({title:'Новый замер · ' + cl().n, wide:true, body:`<div class="formfld nc-mdate"><span class="k">Дата замера</span><input type="date" class="inp" id="ncMd" value="${TODAY}" max="${TODAY}"></div>
    ${G.length ? `<div class="cols4 nc-girth">${G.map(g => { const pv = nutMeasPrev(CID, addDays(TODAY, 1), g.k);
      return `<label class="formfld" title="${e_(g.where + '. ' + g.how)}"><span class="k">${g.n}, см${nuiGirthFat(CID, g) ? ' <i class="nc-need-i">для % жира</i>' : ''}</span><input class="inp" inputmode="decimal" data-g="${g.k}" placeholder="${pv != null ? nutN(pv, 1) : '—'}"><s class="nc-how">${e_(g.where)}</s></label>` }).join('')}</div>`
      : '<p class="nc-p">Все обхваты выключены — включите нужные в «Показатели → Замеры».</p>'}
    ${warn ? `<div class="nc-gwarn">${e_(warn)}</div>` : ''}
    <div class="hint">Точность 0,5 см; рука и бедро — по одной стороне. Один замер на дату: повторный за ту же дату заменит значения. Серым — прошлый замер. Вес берётся из дневника за эту дату.</div>`,
    foot:'<span class="sp"></span><button class="btn gh" data-close>Отмена</button><button class="btn" data-nc="meas-save">Сохранить</button>'});
}
/* Чекпоинты (CHK-2…CHK-5) */
function chkHTML(){
  const A = nutChk(CID), x = nutC(CID), due = nutChkDue(CID), st = A[0];
  if(!S.chk || S.chk.some(i => i >= A.length)) S.chk = A.length > 1 ? [0, A.length - 1] : A.length ? [0] : [];
  const diff = (a, b, k, u, dig = 1) => a[k] == null || b[k] == null ? '' : (d => d ? (d > 0 ? '+' : '−') + nutN(Math.abs(d), dig) + ' ' + u : '±0')(Math.round((a[k] - b[k]) * 10) / 10);
  const photos = (big) => NUI_VIEWS.filter(([v]) => !big || v === S.chv).map(([v, n]) => `<figure class="nc-ph${big ? ' big' : ''}">${nuiSil(v)}<figcaption>${n}</figcaption></figure>`).join('');
  const card = (c, i) => `<div class="card nc-chk${S.chk.includes(i) ? ' sel' : ''}"><div class="nc-phs">${photos(false)}</div>
    <div class="nc-chd"><b>${nuiDay(c.date)}</b>${c.start ? '<span class="chip acc">Старт</span>' : ''}</div>
    <dl class="nc-chm"><div><dt>Вес</dt><dd>${nutN(c.w, 1)} кг${!c.start && st ? `<s>${diff(c, st, 'w', 'кг')}</s>` : ''}</dd></div>
      <div><dt>Жир</dt><dd>${c.fat != null ? nutN(c.fat, 1) + ' %' : '—'}${!c.start && st && c.fat != null ? `<s>${diff(c, st, 'fat', '%')}</s>` : ''}</dd></div>
      <div><dt>Талия</dt><dd>${c.waist != null ? nutN(c.waist, 1) + ' см' : '—'}${!c.start && st ? `<s>${diff(c, st, 'waist', 'см')}</s>` : ''}</dd></div></dl>
    <label class="nc-cmp"><input type="checkbox" data-nc-chk="${i}"${S.chk.includes(i) ? ' checked' : ''}> Сравнить</label></div>`;
  const [ia, ib] = S.chk, a = A[ia], b = A[ib];
  const cmp = a && b ? `<div class="card nc-cmpbox"><div class="nc-sth"><b>Сравнение</b><span class="seg nc-seg">${NUI_VIEWS.map(([v, n]) => `<button class="${S.chv === v ? 'on' : ''}" data-nc="chv" data-k="${v}">${n}</button>`).join('')}</span></div>
    <div class="nc-cmpg"><div><div class="nc-phs one">${photos(true)}</div><b>${nuiDay(a.date)}</b></div><div><div class="nc-phs one">${photos(true)}</div><b>${nuiDay(b.date)}</b></div>
      <table class="tbl nc-ctb"><thead><tr><th></th><th class="r">${dm(a.date)}</th><th class="r">${dm(b.date)}</th><th class="r">Разница</th></tr></thead><tbody>
      ${[['w', 'Вес', 'кг'], ['fat', 'Жир', '%'], ['waist', 'Талия', 'см'], ['chest', 'Грудь', 'см'], ['glutes', 'Ягодицы', 'см']].map(([k, n, u]) => `<tr><td>${n}</td><td class="r">${a[k] != null ? nutN(a[k], 1) + ' ' + u : '—'}</td><td class="r">${b[k] != null ? nutN(b[k], 1) + ' ' + u : '—'}</td><td class="r"><b>${diff(b, a, k, u) || '—'}</b></td></tr>`).join('')}
      </tbody></table></div></div>` : '';
  return `<div class="card"><div class="mhead"><span class="mmeta"><span><s>Чекпоинтов</s>${A.length}</span><span><s>Следующий</s>${A.length ? nuiDay(addDays(A[A.length - 1].date, Math.round(x.chkEvery * 30.4))) + (due ? ' · пора' : '') : 'стартовый не внесён'}</span></span>
      <label class="nc-every">Срок: каждые <select class="inp" data-nc-sel="chkEvery">${[1, 2, 3, 4, 6].map(n => `<option value="${n}"${n === x.chkEvery ? ' selected' : ''}>${n} мес.</option>`).join('')}</select></label>
      <span class="sp"></span><button class="btn sm" data-nc="chk-req">Запросить чекпоинт</button></div>
    ${A.length ? `<div class="nc-chks">${A.map(card).join('')}</div>` : `<div class="empty nc-in"><div class="t">Стартового чекпоинта нет</div><div class="d">Клиент вносит три фото, вес и обхваты — % жира посчитается сам. Запросите, и у клиента в дневнике появится задача.</div></div>`}
  </div>${cmp}<div class="hint">Фото видят только клиент и вы. Выберите два чекпоинта «Сравнить» — ниже они встанут рядом в одном ракурсе.</div>`;
}

/* ═══════════ ДЕЙСТВИЯ ═══════════ */
const A = {
  wk: b => { S.wk = addDays(S.wk, 7 * +b.dataset.k); if(S.wk > nutMon(TODAY)) S.wk = nutMon(TODAY); RENDER() },
  wk0: () => { S.wk = nutMon(TODAY); RENDER() },
  wv: b => { S.wv = b.dataset.k; RENDER() },
  wkgo: b => { S.wk = b.dataset.d; S.wv = 'd'; RENDER() },
  ind: b => { S.cw = 'd'; chartModal(b.dataset.k) },
  cw: b => { S.cw = b.dataset.k; chartModal.draw() },
  food: b => { S.fday = b.dataset.d; GO('food') },
  cell: b => nuiCellInline(b, CID, m => { if(m) toast(m); else RENDER() }),
  note: b => { const d = b.dataset.d, n = nutNote(CID, d); if(!n) return;
    toast(`${NUT_WD[nutWd(d)]}, ${nuiDay(d)}: ${NUT_MOOD[n.m - 1][0]} ${NUT_MOOD[n.m - 1][1].toLowerCase()} самочувствие${n.tx ? ' — «' + n.tx + '»' : ', без комментария'}`) },
  'offer-ok': b => { const v = +b.dataset.v; nuiSetKcal(CID, v, nutMon(TODAY)); toast(`Норма калорий — ${nutN(v)} ккал с этого понедельника`); RENDER() },
  'offer-ed': b => normModal({kcal:+b.dataset.v, from:nutMon(TODAY)}),
  'm-ind': b => indModal(b.dataset.k),
  'girth-on': b => { const k = b.dataset.k, on = !nutGirthOn(CID, k), g = NUT_GIRTH.find(x => x.k === k); nutSetGirthOn(CID, k, on);
    b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
    const w = document.getElementById('ncGW'), tx = nuiGirthWarn(CID); if(w){ w.textContent = tx; w.hidden = !tx }
    toast(`Замер «${g.n}»: ${on ? 'включён' : 'выключен' + (nuiGirthFat(CID, g) ? ' — % жира считаться не будет' : ', прошлые значения сохранены')}`); RENDER() },
  'ind-on': b => { const k = b.dataset.k, on = !nutOn(CID, k); nutSetOn(CID, k, on); b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
    toast(`${nutInd(k).n}: ${on ? 'включён — клиент увидит в дневнике' : 'выключен, записи сохранены'}`); RENDER() },
  'tpl-on': b => { const t = nutTpl(), k = b.dataset.k, on = t[k] === false; t[k] = on; saveState(); b.classList.toggle('on', on); b.setAttribute('aria-checked', on) },
  'm-norm': () => normModal(),
  gp: b => { const r = b.closest('tr'), k = r.dataset.k, inp = r.querySelector('.nc-v'), v = numOf(inp), kcal = numOf($('#ov tr[data-k="kcal"] .nc-v')) || (nutNorm(CID, 'kcal') || {}).v;
    const toPct = b.dataset.u === 'p', was = r.querySelector('[data-u="p"]').classList.contains('on');
    if(toPct !== was && v != null && kcal) inp.value = toPct ? nuiGToPct(k, v, kcal) : nuiPctToG(k, v, kcal);
    r.querySelectorAll('[data-u]').forEach(x => x.classList.toggle('on', x === b)); normConv() },
  'norm-save': normSave,
  'm-meal': mealModal,
  'meal-on': b => { const v = mealModal.v, m = b.dataset.m; v[m] = (v[m] || 0) > 0 || v[m] === '' ? 0 : (NUT_DIST0[m] || 10); mealModal.draw() },
  'meal-def': () => { const v = mealModal.v; NUT_MEALS.forEach(([m]) => v[m] = NUT_DIST0[m] || 0); mealModal.draw() },
  'meal-save': () => { const v = mealModal.v, K = mealModal.K, out = {};
    NUT_MEALS.forEach(([m]) => { if((+v[m] || 0) > 0) out[m] = +v[m] });
    if(!K){ /* без нормы калорий — только переключатели: доли включённых делим поровну до 100 % */
      const on = Object.keys(out); if(!on.length){ toast('Включите хотя бы один приём'); return }
      const base = Math.floor(100 / on.length); on.forEach((m, i) => out[m] = base + (i < 100 - base * on.length ? 1 : 0)) }
    else if(nuiDistSum(out) !== 100) return;
    nutSetDist(CID, out, 'trainer'); closeModal(); toast('Приёмы пищи сохранены — клиент увидит их в дневнике'); RENDER() },
  'm-calc': calcModal,
  'def-s': b => { const k = +b.dataset.k, cur = calcModal.get().def, a = Math.abs(cur) || 15; calcModal.set({def:k * (k ? a : 0)}) },
  'calc-save': () => { const o = calcModal.get(), x = nutC(CID); x.kfa = o.kfa; x.def = o.def; saveState(); closeModal(); toast('КФА и цель по калориям сохранены'); RENDER() },
  'calc-norm': () => { const o = calcModal.get(), r = calcModal.r, x = nutC(CID); if(!r || r.need) return;
    x.kfa = o.kfa; x.def = o.def; saveState(); const from = nuiNextMon(); nuiSetKcal(CID, r.norm, from); closeModal(); toast(`Норма калорий — ${nutN(r.norm)} ккал ${fromTx(from)}`); RENDER() },
  fd: b => { const d = addDays(S.fday, +b.dataset.k); if(d > TODAY) return; S.fday = d; RENDER() },
  fd0: () => { S.fday = TODAY; RENDER() },
  ps: b => { S.ps = b.dataset.k; RENDER() },
  per: b => { S.per = b.dataset.k; S.off = 0; RENDER() },
  poff: b => { S.off = Math.max(0, S.off - +b.dataset.k); RENDER() },
  bju: b => { S.bju = b.dataset.k; RENDER() },
  'meas-k': b => { S.meas = b.dataset.k; RENDER() },
  'meas-add': measModal,
  'meas-save': () => { const d = $('#ncMd').value || TODAY; let n = 0;
    if(d > TODAY){ toast('Замер — за сегодня или прошедший день'); return }
    $$('#ov [data-g]').forEach(i => { const v = numOf(i); if(v != null && v > 0){ nutSetMeas(CID, d, i.dataset.g, Math.round(v * 2) / 2); n++ } });
    if(!n){ toast('Заполните хотя бы один обхват'); return }
    closeModal(); toast(`Замер за ${nuiDay(d)} записан`); RENDER() },
  'chk-req': () => toast(`${cl().n.split(' ')[0]} получит пуш и задачу в дневнике: три фото, вес и обхваты`),
  chv: b => { S.chv = b.dataset.k; RENDER() }
};
function onClick(e){
  const b = e.target.closest('[data-nc]'); if(!b || b.disabled) return;
  const fn = A[b.dataset.nc]; if(!fn) return; e.preventDefault(); fn(b);
}
function onKey(e){
}
function onInput(e){
  const t = e.target;
  if(t.closest('.nc-ntbl')){ if(t.classList.contains('nc-rule')){ const w = t.closest('tr').querySelector('.nc-v2w'); if(w) w.hidden = t.value !== 'range' } normConv(); return }
  if(t.dataset.mp || t.dataset.mk){ const v = mealModal.v, K = mealModal.K, m = t.dataset.mp || t.dataset.mk, x = numOf(t);
    v[m] = x == null ? '' : t.dataset.mp ? Math.round(x) : Math.round(x / K * 100);
    const other = $(`#ov [data-${t.dataset.mp ? 'mk' : 'mp'}="${m}"]`); if(other) other.value = x == null ? '' : t.dataset.mp ? Math.round(K * x / 100) : v[m];
    const sum = nuiDistSum(v), box = $('#ov .nc-mtop b'), sb = $('#ncMeal .nc-sum');
    if(box) box.textContent = nutN(NUT_MEALS.reduce((s, [mm]) => s + Math.round(K * (+v[mm] || 0) / 100), 0)) + ' / ' + nutN(K) + ' ккал';
    if(sb){ sb.className = 'nc-sum' + (sum === 100 ? ' ok' : ' bad'); sb.textContent = `Сумма ${nutN(sum)} %` + (sum === 100 ? '' : ' — должно быть 100 %, иначе сохранить нельзя') }
    $('#ov [data-nc="meal-save"]').disabled = sum !== 100; return }
  if(t.id === 'ncKfa'){ calcModal.set({kfa:+t.value}); return }
  if(t.id === 'ncDef'){ const v = numOf(t), cur = calcModal.get().def; if(v != null){ const r = calcModal.get(); r.def = (cur < 0 ? -1 : 1) * Math.min(50, Math.abs(v)); clearTimeout(onInput.t); onInput.t = setTimeout(() => { calcModal.set({def:r.def}); const i = $('#ncDef'); if(i){ i.focus(); i.setSelectionRange(i.value.length, i.value.length) } }, 350) } return }
}
function onChange(e){
  const t = e.target;
  if(t.id === 'ncFd' && t.value){ S.fday = t.value > TODAY ? TODAY : t.value; RENDER(); return }
  if(t.dataset.ncSel === 'chkEvery'){ nutC(CID).chkEvery = +t.value; saveState(); toast(`Чекпоинт — раз в ${t.value} мес.: в срок клиенту задача и пуш, вам событие`); RENDER(); return }
  if(t.dataset.ncChk != null){ const i = +t.dataset.ncChk, s = S.chk.filter(x => x !== i); if(t.checked){ s.push(i); while(s.length > 2) s.shift() } S.chk = s.sort((a, b) => a - b); RENDER() }
}

/* DIA-11 / BOD-4: события дневника — в ленту таба «События» */
function feed(cid){
  const c = client(cid); if(!c) return [];
  if(typeof TLABEL !== 'undefined' && !TLABEL.dia) TLABEL.dia = 'Дневник';
  return nutEvents(cid).map(e => ({t:'dia', d:e.d, c, title:c.n, tx:e_(e.tx), act:e.t === 'kcal' ? 'Принять или изменить норму' : e.t === 'week' ? 'Открыть неделю' : 'Открыть дневник', href:'#diary', key:'dia-' + e.t + '-' + e.d}));
}

let bound = false;
window.NCAB = {
  init(o){ CID = o.cid; RENDER = o.render || RENDER; GO = o.go || GO;
    if(!bound){ bound = true; document.addEventListener('click', onClick); document.addEventListener('input', onInput); document.addEventListener('change', onChange); document.addEventListener('keydown', onKey) } },
  html(tab){ return tab === 'diary' ? diaryHTML() : tab === 'food' ? foodHTML() : progHTML() },
  feed,
  bind(){ $$('.fev2.t-dia .fact, .fev.t-dia .btn').forEach(a => a.onclick = e => { e.preventDefault(); const it = a.closest('[data-key]'), k = it && it.dataset.key || '';
    if(/^dia-week-/.test(k)){ S.wk = addDays(k.slice(9), -7); S.wv = 'd' } GO('diary') }) }
};
})();
