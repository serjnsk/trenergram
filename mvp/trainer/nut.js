/* ═══════════════════════════════════════════════════════════════
   ТРЕНЕРСКОЕ ПРИЛОЖЕНИЕ · КАРТОЧКА КЛИЕНТА: ДНЕВНИК, ПИТАНИЕ, ПРОГРЕСС
   (ФТ: DIA-2…4, DIA-7…9, DIA-11, BOD-1, BOD-3, BOD-4, NUT-10, CHK-2…5,
   PRG-4, PRF-3; PRO-8 — вкладки карточки)

   Вкладки экрана A4 (#/client/<id>, app.js → scrClient):
     Дневник · Рекорды · Питание · Прогресс · События
   Тестов нет: тест — это рекорд (вкладка «Рекорды», app.js).
   Тренер сам ставит значение дня: ячейка недельной таблицы → шторка
   (число — полем, да/нет — переключателем), nutSetVal(…, 'trainer').
   Логика та же, что в кабинете (assets/nutrition-cab.js), данные общие —
   assets/nutrition.js (STATE.nut) и помощники вида assets/nutrition-ui.js.
   Вид — телефонный: недельная таблица с прокруткой вбок и закреплённым
   столбцом названий, правка — шторками, переключатели — сегменты и чипы.

   Наружу — window.TNUT: tab(c, k) — содержимое вкладки, events(c) — события
   дневника для вкладки «События», acts — действия (app.js добавляет их в ACT).
   ═══════════════════════════════════════════════════════════════ */
(function(){
'use strict';
const T = window.TAPP; if(!T || typeof nutC === 'undefined' || typeof nuiWeek === 'undefined') return;
const {I, h, sheet, closeSheet, say, repaint} = T;

/* состояние вкладок; при переходе к другому клиенту неделя и день — снова текущие */
const NS = {cid:null, wk:nutMon(TODAY), wv:'d', fday:TODAY, ps:'stat', per:'w', off:0, bju:'p', meas:'waist', chk:null, chv:'front', cw:'d', chart:null};
const cl = () => client(NS.cid) || {};
const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CL = sv('<path d="M15 5l-7 7 7 7"/>'), CR = sv('<path d="M9 5l7 7-7 7"/>'), CHK = sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
const numOf = inp => { if(!inp) return null; const v = parseFloat(String(inp.value).replace(',', '.').replace(/\s/g, '')); return isFinite(v) ? v : null };
const ovOf = id => document.querySelector(`.ov[data-sheet="${id}"]`);

/* стрелки периода: ‹ подпись › */
const bar = (act, label, sub, fwdOff, lbl) => `<div class="nt-bar">
  <button class="nb" data-act="${act}" data-k="-1" aria-label="${lbl[0]}">${CL}</button>
  <div class="t"><b>${label}</b>${sub ? `<s>${sub}</s>` : ''}</div>
  <button class="nb" data-act="${act}" data-k="1" aria-label="${lbl[1]}"${fwdOff ? ' disabled' : ''}>${CR}</button></div>`;
const seg = (act, items, cur, cls = '') => `<div class="seg wide ${cls}" role="tablist">${items.map(([k, n]) => `<button class="${cur === k ? 'on' : ''}" role="tab" aria-selected="${cur === k}" data-act="${act}" data-k="${k}">${n}</button>`).join('')}</div>`;
const srow = (act, t, v, extra = '') => `<button class="lrow ci nt-set" data-act="${act}" ${extra}><span class="t"><s>${t}</s><b>${v}</b></span>${I.chev}</button>`;
const normShort = (k, n) => { const Ix = nutInd(k); if(!Ix.rule) return 'без нормы'; if(!n) return k === 'weight' ? 'цель не задана' : 'не задана'; return (k === 'weight' ? 'цель ' : '') + nutNormTx(n, k, true) };
const byShort = n => n ? (n.by === 'client' ? 'клиент' : 'тренер') : '';
const fromTx = d => d === nutMon(TODAY) ? 'с этого понедельника' : 'с ' + nuiDay(d);

/* ═══════════ ДНЕВНИК (DIA-8, DIA-9) ═══════════ */
function offer(){
  const e = nuiKcalOffer(NS.cid); if(!e) return '';
  return `<div class="nt-offer" role="status"><b>Новая норма калорий — ${nutN(e.kcal)} ккал</b><p>${h(e.tx)}. Примете — действует с этого понедельника.</p>
    <div class="nt-2b"><button class="btn o s" data-act="nt-offer-ed" data-v="${e.kcal}">Изменить</button><button class="btn s" data-act="nt-offer-ok" data-v="${e.kcal}">Принять</button></div></div>`;
}
function weekTbl(){
  const W = nuiWeek(NS.cid, NS.wk);
  const head = `<thead><tr><th class="nt-rn" scope="col">Показатель</th>${W.days.map((d, i) => `<th class="nt-dh${d === TODAY ? ' now' : ''}${d > TODAY ? ' fut' : ''}" scope="col"><s>${NUT_WD[i]}</s><b>${D(d).getDate()}</b></th>`).join('')}<th class="nt-tot" scope="col">Итог</th></tr></thead>`;
  const row = r => `<tr><th class="nt-rn" scope="row"><button data-act="nt-chart" data-k="${r.k}"><b>${r.I.n}${r.I.u ? `<i> ${r.I.u}</i>` : ''}</b><s>${h(normShort(r.k, r.norm))}${r.norm ? ' · ' + byShort(r.norm) : ''}</s>${r.next ? `<s class="nx">с ${dm(r.next.from)}: ${h(nutNormTx(r.next, r.k, true))}</s>` : ''}</button></th>
    ${r.cells.map(x => { const inner = (x.v == null ? (x.fut ? '' : '<span class="nt-no">—</span>') : `<b>${nuiCell(r.k, x.v)}</b>`) + (x.tr ? '<em class="nt-trm">тренер</em>' : x.man ? '<em>вручную</em>' : '');
      if(x.fut) return `<td class="nt-c fut">${inner}</td>`;
      return `<td class="nt-c ${x.st}${x.tr ? ' tr' : ''}"><button data-act="nt-cell" data-d="${x.d}" data-k="${r.k}" aria-label="${h(r.I.n + ', ' + NUT_WD[nutWd(x.d)] + ' ' + nuiDay(x.d) + ': ' + (x.v == null ? 'нет значения' : nuiCell(r.k, x.v) + nuiU(r.k)) + (x.tr ? ', внёс тренер' : '') + ' — изменить')}">${inner}</button></td>` }).join('')}
    <td class="nt-tot ${r.st}"><b>${r.tx.v}</b><s>${r.tx.s}</s></td></tr>`;
  const mood = `<tr><th class="nt-rn" scope="row"><button data-act="nt-chart" data-k="mood"><b>Самочув&shy;ствие</b><s>заметка дня</s></button></th>
    ${W.mood.map(x => `<td class="nt-c${x.fut ? ' fut' : ''}">${x.note ? `<button data-act="nt-note" data-d="${x.d}" aria-label="${NUT_MOOD[x.note.m - 1][1]}${x.note.tx ? ', есть комментарий' : ''}"><span class="nt-emo">${NUT_MOOD[x.note.m - 1][0]}</span><b class="nt-m">${x.note.m}</b>${x.note.tx ? '<i class="nt-dot"></i>' : ''}</button>` : x.fut ? '' : '<span class="nt-no">—</span>'}</td>`).join('')}
    <td class="nt-tot"><b>${W.moodTx.v}</b><s>${W.moodTx.s}</s></td></tr>`;
  return `<table class="nt-wk">${head}<tbody>${W.rows.map(row).join('')}${mood}</tbody></table>`;
}
function weeksTbl(){
  const ks = nutList(NS.cid), rows = nuiWeeks(NS.cid, 8);
  const head = `<thead><tr><th class="nt-rn" scope="col">Неделя</th>${ks.map(k => `<th class="nt-wh" scope="col"><button data-act="nt-chart" data-k="${k}">${nutInd(k).n}</button></th>`).join('')}<th class="nt-wh" scope="col"><button data-act="nt-chart" data-k="mood">Само­чувствие</button></th></tr></thead>`;
  return `<table class="nt-wk nt-wks">${head}<tbody>${rows.map(w => `<tr><th class="nt-rn" scope="row"><button data-act="nt-wkgo" data-d="${w.mon}"><b>${dm(w.mon)}–${dm(addDays(w.mon, 6))}</b>${w.mon === nutMon(TODAY) ? '<s>эта неделя</s>' : ''}</button></th>
    ${w.cells.map(x => `<td class="nt-c ${x.st}"><b>${x.tx.v.replace(/ (ккал|г|ч|кг)$/, '')}</b><s>${x.tx.s.replace('отмечено ', '')}</s></td>`).join('')}<td class="nt-c"><b>${w.mood}</b></td></tr>`).join('')}</tbody></table>`;
}
function diary(){
  const on = nutList(NS.cid), cur = NS.wk === nutMon(TODAY), x = nutC(NS.cid), kc = nutNorm(NS.cid, 'kcal');
  const nSet = on.filter(k => nutInd(k).rule && nutNorm(NS.cid, k)).length, nAll = on.filter(k => nutInd(k).rule).length;
  const meals = nutMealsOn(NS.cid);
  const empty = on.length && !on.some(k => nutDays(addDays(TODAY, -13), TODAY).some(d => nutGet(NS.cid, d, k)));
  return `<div class="nt-pad">${seg('nt-wv', [['d', 'По дням'], ['w', 'По неделям']], NS.wv)}</div>
    ${NS.wv === 'd' ? bar('nt-wk', nuiRange(NS.wk, addDays(NS.wk, 6)), cur ? 'эта неделя' : '<button class="nt-lnk" data-act="nt-wk0">к этой неделе</button>', cur, ['Предыдущая неделя', 'Следующая неделя']) : '<div class="nt-bar one"><div class="t"><b>Последние 8 недель</b></div></div>'}
    ${offer()}
    ${empty ? '<div class="nt-offer quiet"><b>Клиент ещё не заполнял дневник</b><p>Задайте нормы и включите нужные показатели заранее — клиент увидит их у себя. Калории и БЖУ посчитаются сами, когда он начнёт вносить еду.</p></div>' : ''}
    ${on.length ? `<div class="nt-scroll" tabindex="0" aria-label="Таблица дневника, листается вбок">${NS.wv === 'd' ? weekTbl() : weeksTbl()}</div>
      <p class="nt-hint"><span class="nt-lg ok"></span>в норме <span class="nt-lg bad"></span>нарушена · цифра — всегда рядом. ${NS.wv === 'd' ? 'Нажмите ячейку дня — введите число, да/нет переключается нажатием; <em class="nt-trm">тренер</em> — внёс тренер. Показатель — график, смайлик — комментарий.' : 'Неделя — открыть её по дням.'}</p>`
      : '<div class="empty"><b>Все показатели выключены</b>Включите, что клиенту отмечать в дневнике</div>'}
    <div class="cap">Настройки дневника</div>
    ${srow('nt-s-ind', 'Показатели', `${on.length} из ${NUT_IND.filter(I_ => !I_.fem || nutFem(NS.cid)).length} включено`)}
    ${srow('nt-s-norms', 'Нормы и цель по весу', nAll ? `задано ${nSet} из ${nAll}` : 'нет показателей с нормой')}
    ${srow('nt-s-meals', 'Приёмы пищи', meals.map(m => m[1]).join(', ').toLowerCase().replace(/^./, s => s.toUpperCase()) + (kc ? ' · ' + nutN(kc.v) + ' ккал' : ''))}
    ${srow('nt-s-calc', 'Расчёт калорий', `КФА ${String(x.kfa).replace('.', ',')} · ${x.def ? (x.def < 0 ? 'дефицит ' : 'профицит ') + Math.abs(x.def) + ' %' : 'поддержание'}`)}`;
}

/* ── шторки дневника ── */
function chartSheet(k){
  NS.chart = k; const name = k === 'mood' ? 'Самочувствие' : nutInd(k).n, n = k === 'mood' ? null : nutNorm(NS.cid, k);
  sheet({id:'nt-chart', title:name, sub:k === 'mood' ? 'ступени 1–5' : nuiNormHead(k, n) + (n ? ' · ' + byShort(n) : ''), body:'<div class="sh-p" id="ntChart"></div>'});
  drawChart();
}
function drawChart(){
  const k = NS.chart, box = document.getElementById('ntChart'); if(!box) return;
  const byW = NS.cw === 'w';
  let svg;
  if(k === 'mood'){ const to = addDays(nutMon(TODAY), 6), from = byW ? addDays(nutMon(TODAY), -77) : addDays(nutMon(TODAY), -21);
    svg = nuiBars(nuiMoodSeries(NS.cid, from, to, byW), {max:5, w:360, h:220, pl:30, byWeek:byW, fmt:v => nutN(v, 1) + ' из 5', lab:d => byW ? dm(d).slice(0, 2) : String(D(d).getDate()), tip:d => byW ? 'неделя с ' + dm(d) : dm(d)}) }
  else svg = nuiIndChart(NS.cid, k, byW, {w:360, h:220, pl:40, lab:(d, i) => byW ? dm(d).slice(0, 2) : String(D(d).getDate())});
  box.innerHTML = `${seg('nt-cw', [['d', 'По дням'], ['w', 'По неделям']], NS.cw)}<div class="nt-chart">${svg}</div>
    <p class="nt-hint">${byW ? 'Последние 12 недель — итог каждой недели' : 'Последние 4 недели по дням'}. Пунктир — ${k === 'weight' ? 'цель' : 'норма'}; зелёный — в норме, красный — нарушена.</p>`;
}
function sheetInd(focus){
  const fem = nutFem(NS.cid), tpl = nutTpl();
  const src = I_ => I_.auto ? 'из «Питания» или вручную' : I_.k === 'train' ? 'отметка тренировки или вручную' : 'вручную';
  const sw = (k, on, act, s) => { const I_ = nutInd(k); return `<div class="lrow nt-sw"><span class="t"><b>${I_.n}</b><s>${s}</s></span><button class="tg${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="${I_.n}" data-act="${act}" data-k="${k}"><i></i></button></div>` };
  sheet({id:'nt-ind', title:'Показатели', sub:cl().n, body:`<p class="nt-note">Клиент видит и заполняет только включённые. Записи выключенного хранятся и вернутся при включении.</p>
    ${NUT_IND.filter(I_ => !I_.fem || fem).map(I_ => sw(I_.k, nutOn(NS.cid, I_.k), 'nt-on', src(I_))).join('')}
    <div class="cap" id="ntGirth">Замеры</div><p class="nt-note">Какие обхваты клиент вносит в замер. Прошлые значения выключенного хранятся.</p>
    ${NUT_GIRTH.map(g => { const on = nutGirthOn(NS.cid, g.k);
      return `<div class="lrow nt-sw"><span class="t"><b>${g.n}</b><s>${nuiGirthFat(NS.cid, g) ? 'нужен для % жира' : h(g.where)}</s></span><button class="tg${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="Замер: ${g.n}" data-act="nt-girth" data-k="${g.k}"><i></i></button></div>` }).join('')}
    <p class="nt-warn" id="ntGW" role="status"${nuiGirthWarn(NS.cid) ? '' : ' hidden'}>${h(nuiGirthWarn(NS.cid))}</p>
    <div class="cap">Шаблон для новых клиентов</div><p class="nt-note">Что включать каждому новому клиенту. Уже подключённых не меняет.</p>
    ${NUT_IND.map(I_ => sw(I_.k, tpl[I_.k] !== false, 'nt-tpl', I_.fem ? 'только у клиенток' : src(I_))).join('')}<div style="height:16px"></div>`});
  if(focus === 'girth'){ const g = document.getElementById('ntGirth'); if(g) g.scrollIntoView({block:'start'}) }
}
function sheetNorms(){
  const ks = nutList(NS.cid).filter(k => nutInd(k).rule);
  sheet({id:'nt-norms', title:'Нормы', sub:cl().n, body:`${ks.map(k => { const n = nutNorm(NS.cid, k), nx = nutNormNext(NS.cid, k);
      return `<button class="lrow ci nt-set" data-act="nt-norm" data-k="${k}"><span class="t"><s>${nutInd(k).n}${n ? ' · задал ' + byShort(n) : ''}</s><b>${h(normShort(k, n))}${nx ? ` <i class="nt-nx">→ с ${dm(nx.from)}: ${h(nutNormTx(nx, k, true))}</i>` : ''}</b></span>${I.chev}</button>` }).join('')}
    <p class="nt-note" style="padding-top:12px">Норма тренера действует с выбранного дня, по умолчанию — с ближайшего понедельника. Прошедшие дни сравниваются с нормой, что действовала тогда.</p>`});
}
const RULES = {num:[['min', 'Не меньше'], ['max', 'Не больше'], ['range', 'От – до']], bool:[['wmin', 'Не меньше'], ['wmax', 'Не больше']]};
function sheetNorm(k, pre = {}){
  const Ix = nutInd(k), n = nutNorm(NS.cid, k), nx = nutNormNext(NS.cid, k), m = ['p','f','c'].includes(k);
  const rule = (n && n.rule) || Ix.rule, pct = m && n && n.pct != null;
  const v = pre.v != null ? pre.v : n ? (pct ? n.pct : n.v) : '', v2 = n && n.v2 != null ? n.v2 : '';
  const unit = Ix.type === 'bool' ? 'дн./нед.' : Ix.u || (k === 'steps' ? 'шагов' : 'в день');
  const f = s => String(s).replace('.', ',');
  sheet({id:'nt-norm', title:k === 'weight' ? 'Цель по весу' : 'Норма · ' + Ix.n, sub:n ? 'сейчас ' + nutNormTx(n, k, true) + ' · задал ' + byShort(n) + ', с ' + dm(n.from) : (k === 'weight' ? 'цель не задана' : 'норма не задана'),
    body:`<div class="sh-p nt-nf" data-k="${k}">
      ${k === 'weight' ? '' : `<div class="nt-lbl">Правило</div>${seg('nt-rule', RULES[Ix.type === 'bool' ? 'bool' : 'num'], rule, 'nt-rule')}`}
      <div class="pmf">
        <label class="pmr"><span id="ntVL">${rule === 'range' ? 'От' : k === 'weight' ? 'Цель' : 'Значение'}</span><input id="ntV" inputmode="decimal" value="${v === '' ? '' : f(v)}" placeholder="—" autocomplete="off"><i class="nt-u" id="ntU">${m && pct ? '%' : unit}</i></label>
        <label class="pmr" id="ntV2R"${rule === 'range' ? '' : ' hidden'}><span>До</span><input id="ntV2" inputmode="decimal" value="${f(v2)}" placeholder="—" autocomplete="off"><i class="nt-u">${unit}</i></label>
      </div>
      ${m ? `<div class="nt-lbl">Вводить в</div>${seg('nt-gp', [['g', 'Граммах'], ['p', '% калорийности']], pct ? 'p' : 'g', 'nt-gp')}<p class="nt-note" id="ntConv"></p>` : ''}
      ${nx ? `<p class="nt-note nx">Уже запланирована: с ${nuiDay(nx.from)} — ${h(nutNormTx(nx, k, true))}</p>` : ''}
      <label class="field" style="margin-top:14px"><span>Действует с</span><input type="date" id="ntFrom" value="${pre.from || nuiNextMon()}"></label>
      <p class="nt-note">${m ? 'Белки и углеводы — 4 ккал/г, жиры — 9 ккал/г. Норма в % пересчитается в граммы и при новой норме калорий.' : 'Прошедшие дни сравниваются с нормой, что действовала тогда.'}</p></div>`,
    foot:`<div class="sh-f nt-2b"><button class="btn o" data-act="nt-s-norms">Все нормы</button><button class="btn" data-act="nt-norm-save" data-k="${k}">Сохранить</button></div>`});
  normConv();
}
function normConv(){
  const box = document.querySelector('.nt-nf'); if(!box) return; const k = box.dataset.k, s = document.getElementById('ntConv'); if(!s) return;
  const pct = document.querySelector('.nt-gp [data-k="p"]').classList.contains('on'), v = numOf(document.getElementById('ntV')), kcal = (nutNorm(NS.cid, 'kcal') || {}).v;
  s.textContent = v == null ? '' : !kcal ? 'Нормы калорий нет — пересчёт г ↔ % недоступен' : pct ? '≈ ' + nuiPctToG(k, v, kcal) + ' г от нормы ' + nutN(kcal) + ' ккал' : '≈ ' + nuiGToPct(k, v, kcal) + ' % калорийности от ' + nutN(kcal) + ' ккал';
}
function normSave(k){
  const Ix = nutInd(k), cur = nutNorm(NS.cid, k), rb = document.querySelector('.nt-rule button.on'), rule = rb ? rb.dataset.k : Ix.rule;
  let v = numOf(document.getElementById('ntV')), v2 = rule === 'range' ? numOf(document.getElementById('ntV2')) : undefined, pct;
  const from = document.getElementById('ntFrom').value || nuiNextMon();
  if(v == null || (rule === 'range' && v2 == null)){ say('Укажите значение'); return }
  if(rule === 'range' && v2 < v){ const t = v; v = v2; v2 = t }
  if(['p','f','c'].includes(k) && document.querySelector('.nt-gp [data-k="p"]').classList.contains('on')){ const kcal = (nutNorm(NS.cid, 'kcal') || {}).v; if(!kcal){ say('Сначала задайте норму калорий'); return } pct = v; v = nuiPctToG(k, pct, kcal) }
  if(Ix.type === 'bool') v = Math.max(0, Math.min(7, Math.round(v)));
  if(cur && cur.rule === rule && cur.v === v && (cur.v2 ?? null) === (v2 ?? null) && (cur.pct ?? null) === (pct ?? null)){ say('Норма не изменилась'); sheetNorms(); return }
  nutSetNorm(NS.cid, k, {rule, v, v2, pct}, 'trainer', from);
  repaint(); sheetNorms(); say(`${k === 'weight' ? 'Цель' : 'Норма'} «${Ix.n}» — ${nutNormTx(nutNorm(NS.cid, k, from), k, true)} ${fromTx(from)}`);
}
/* PRF-3 */
let MV = null;
function sheetMeals(){
  MV = Object.assign({}, nutDist(NS.cid));
  sheet({id:'nt-meals', title:'Приёмы пищи', sub:cl().n + ' · задал ' + (nutDistBy(NS.cid) === 'client' ? 'клиент' : 'тренер'), body:'<div id="ntMeal"></div><p class="nt-note">Выключенный приём — 0 % и в дневнике клиента не показывается; еда, уже внесённая в него, остаётся в своих днях.</p>',
    foot:'<div class="sh-f nt-2b"><button class="btn o" data-act="nt-meal-def">По умолчанию</button><button class="btn" data-act="nt-meal-save" id="ntMealSave">Сохранить</button></div>'});
  drawMeals();
}
function drawMeals(){
  const box = document.getElementById('ntMeal'); if(!box) return;
  const K = (nutNorm(NS.cid, 'kcal') || {}).v, sum = nuiDistSum(MV);
  const kSum = K ? NUT_MEALS.reduce((s, [m]) => s + Math.round(K * (+MV[m] || 0) / 100), 0) : 0;
  box.innerHTML = `${K ? `<div class="nt-mtop"><b id="ntMT">${nutN(kSum)} / ${nutN(K)} ккал</b><s>распределено из нормы калорий</s></div>` : '<p class="nt-note">Нормы калорий нет — только включите приёмы. Доли и ккал появятся, когда норма будет задана.</p>'}
    ${NUT_MEALS.map(([m, n]) => { const on = (+MV[m] || 0) > 0 || MV[m] === '';
      return `<div class="lrow nt-mrow${on ? '' : ' off'}"><button class="tg${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="${n}" data-act="nt-meal-on" data-m="${m}"><i></i></button><span class="t"><b>${n}</b></span>
        ${K ? `<label class="nt-mi"><input data-mp="${m}" inputmode="numeric" value="${on ? (MV[m] || '') : ''}" ${on ? '' : 'disabled'} aria-label="${n}, %"><i>%</i></label><label class="nt-mi k"><input data-mk="${m}" inputmode="numeric" value="${on && MV[m] ? Math.round(K * MV[m] / 100) : ''}" ${on ? '' : 'disabled'} aria-label="${n}, ккал"><i>ккал</i></label>` : ''}</div>` }).join('')}
    ${K ? `<p class="nt-sum ${sum === 100 ? 'ok' : 'bad'}" id="ntMS">Сумма ${nutN(sum)} %${sum === 100 ? '' : ' — нужно 100 %, иначе сохранить нельзя'}</p>` : ''}`;
  const b = document.getElementById('ntMealSave'); if(b) b.disabled = !!K && sum !== 100;
}
/* BOD-3 */
let CV = null;
function sheetCalc(){
  const x = nutC(NS.cid); CV = {kfa:x.kfa || 1.55, def:x.def || 0};
  sheet({id:'nt-calc', title:'Расчёт калорий', sub:cl().n, body:'<div id="ntCalc"></div>',
    foot:'<div class="sh-f nt-2b"><button class="btn o" data-act="nt-calc-save">Сохранить</button><button class="btn" data-act="nt-calc-norm" id="ntCalcNorm">Сделать нормой</button></div>'});
  drawCalc();
}
function drawCalc(){
  const box = document.getElementById('ntCalc'); if(!box) return;
  const r = nuiCalc(NS.cid, CV.kfa, CV.def), cur = nutNorm(NS.cid, 'kcal'), d = CV.def;
  box.innerHTML = `<div class="cap" style="padding-top:8px">Коэффициент активности</div>
    ${NUT_KFA.map(([v, n]) => `<button class="lrow nt-opt" data-act="nt-kfa" data-v="${v}" aria-pressed="${v === CV.kfa}"><span class="t"><b>${String(v).replace('.', ',')}</b><s>${n}</s></span>${v === CV.kfa ? `<span class="nt-ck">${CHK}</span>` : ''}</button>`).join('')}
    <div class="cap">Цель по калориям</div>
    <div class="nt-pad">${seg('nt-def', [['-1', 'Дефицит'], ['0', 'Поддержание'], ['1', 'Профицит']], String(Math.sign(d)))}
      ${d ? `<div class="pmf"><label class="pmr"><span>${d < 0 ? 'Дефицит' : 'Профицит'}</span><input id="ntDef" inputmode="numeric" value="${Math.abs(d)}" autocomplete="off"><i>%</i></label></div>` : ''}</div>
    <div class="cap">Расчёт по последнему замеру</div>
    ${r.need ? `<p class="nt-note">Расчёта нет — не хватает: ${h(r.need.join(', '))}. ${r.date ? 'Последний замер — ' + nuiDay(r.date) + '.' : 'Замеров пока нет.'}</p>`
      : `<div class="lrow ci"><span class="t"><s>Замер ${nuiDay(r.date)}</s><b>вес ${nutN(r.w, 1)} кг · жир ${nutN(r.fat, 1)} % · безжировая ${nutN(r.lean, 1)} кг</b></span></div>
        <div class="lrow ci"><span class="t"><s>Базовый обмен · 370 + 21,6 × ${nutN(r.lean, 1)}</s><b>${nutN(r.bmr)} ккал</b></span></div>
        <div class="lrow ci"><span class="t"><s>Поддержание · БО × ${String(CV.kfa).replace('.', ',')}</s><b>${nutN(r.keep)} ккал</b></span></div>
        <div class="lrow ci nt-goal"><span class="t"><s>Цель · ${d ? (d < 0 ? 'дефицит ' : 'профицит ') + Math.abs(d) + ' %' : 'поддержание'}</s><b>${nutN(r.norm)} ккал</b></span></div>`}
    <p class="nt-note">Сейчас норма: ${cur ? h(nutNormTx(cur, 'kcal')) + ' · задал ' + byShort(cur) : 'не задана'}. «Сделать нормой» — с ${nuiDay(nuiNextMon())}.</p>`;
  const b = document.getElementById('ntCalcNorm'); if(b) b.disabled = !!r.need;
  CV.r = r;
}

/* ═══════════ ПИТАНИЕ (NUT-10) ═══════════ */
function food(){
  const d = NS.fday, F = nuiFoodDay(NS.cid, d), has = F.items.length > 0, start = nutStart(NS.cid), manK = Object.fromEntries(F.man.map(x => [x.k, x]));
  const bju = t => `Б ${nutN(t.p, 1)} · Ж ${nutN(t.f, 1)} · У ${nutN(t.c, 1)}`;
  /* итог дня к норме: сумма записей еды; без еды — число, введённое вручную */
  const met = (k, lbl) => { const n = nutNorm(NS.cid, k, d), m = manK[k], v = has ? Math.round(F.tot[k]) : m ? m.v : null, st = nutOn(NS.cid, k) && v != null ? nutCheck(n, v) : '';
    return `<div class="nt-fm ${st}"><s>${lbl}</s><b>${v == null ? '—' : nutN(v)}<i>${k === 'kcal' ? ' ккал' : ' г'}</i></b><span>${n ? h(nutNormTx(n, k, true)) : 'норма не задана'}</span>${m ? `<em>${has ? 'в дневнике вручную: ' + nutFmt(k, m.v) : 'введено вручную'}${m.tr ? ' · тренер' : ''}</em>` : ''}</div>` };
  const by = F.man.every(x => x.tr) ? 'тренером' : F.man.every(x => !x.tr) ? 'клиентом' : 'клиентом и тренером';
  return `${bar('nt-fd', nuiDayLong(d), '', d >= TODAY, ['Предыдущий день', 'Следующий день'])}
    ${has || F.man.length ? `<div class="cap">Итог дня к норме</div><div class="nt-fsum">${met('kcal', 'Калории')}${met('p', 'Белки')}${met('f', 'Жиры')}${met('c', 'Углеводы')}${met('fib', 'Клетчатка')}</div>` : ''}
    ${F.man.length ? `<div class="nt-offer quiet nt-man" role="note"><b>КБЖУ за день введено вручную ${by}</b><p>${F.man.map(x => nutInd(x.k).n + ' — ' + nutFmt(x.k, x.v) + nuiU(x.k)).join(' · ')}. В дневнике и итогах недели учитываются эти числа${has ? ', а не сумма записей ниже' : ''}.</p></div>` : ''}
    ${has ? F.meals.map(M => `<div class="cap nt-mcap"><span>${M.name}</span><span>${nutN(M.tot.kcal)}${M.mk ? ' из ' + nutN(M.mk) : ''} ккал</span></div>
        ${M.items.map(p => `<div class="lrow nt-fi"><span class="t"><b>${h(p.n)}</b><s>${nutN(p.g)} г · ${bju(p)}</s></span><span class="nt-k">${nutN(p.kcal)}<i> ккал</i></span></div>`).join('')}
        <div class="lrow nt-fi nt-ftot"><span class="t"><b>Итого приёма</b><s>${nutN(M.items.reduce((s_, p) => s_ + (+p.g || 0), 0))} г · ${bju(M.tot)}</s></span><span class="nt-k">${nutN(M.tot.kcal)}<i> ккал</i></span></div>`).join('')
        + (F.empty.length ? `<p class="nt-note" style="padding:12px 16px 0">Без записей: ${F.empty.join(', ').toLowerCase().replace(/^./, c => c.toUpperCase())}</p>` : '')
      : `<div class="empty"><b>Клиент не вносил еду за этот день</b>${d < start ? 'Записи питания начинаются с ' + nuiDay(start) + '.' : 'Еду клиент вносит у себя в приложении — записи появятся здесь.'}${F.man.length ? '' : ' Калории и БЖУ за день можно поставить в «Дневнике» — нажмите ячейку дня.'}</div>`}
    <p class="nt-note" style="padding:14px 16px 4px">Только просмотр — еду вносит клиент.</p>`;
}

/* ═══════════ ПРОГРЕСС (PRG-4) ═══════════ */
const PSEG = [['stat', 'Статистика'], ['meas', 'Замеры'], ['chk', 'Чекпоинты']];
function prog(){
  return `<div class="chips nt-chips">${PSEG.map(([k, n]) => `<button class="chip${NS.ps === k ? ' on' : ''}" data-act="nt-ps" data-k="${k}" aria-pressed="${NS.ps === k}">${n}</button>`).join('')}</div>`
    + (NS.ps === 'stat' ? stat() : NS.ps === 'meas' ? meas() : chks());
}
function stat(){
  const {P, cards} = nuiStatCards(NS.cid, NS.per, NS.off);
  const lab = (d, i) => P.byWeek ? dm(d).slice(0, 2) : NS.per === 'w' ? NUT_WD[i] : String(D(d).getDate());
  const chart = c => c.line ? nuiLine(c.ser.filter(s => !s.fut), {goal:c.norm ? c.norm.v : null, unit:'кг', from:P.from, to:P.to > TODAY ? TODAY : P.to, w:360, h:180, pl:40, title:c.n})
    : nuiBars(c.ser, {w:360, h:180, pl:40, lines:c.lines, max:c.max, byWeek:P.byWeek, bool:c.k !== 'mood' && nutInd(c.k).type === 'bool' && !P.byWeek, lab, title:c.n,
      tip:d => P.byWeek ? 'неделя с ' + dm(d) : NUT_WD[nutWd(d)] + ' ' + dm(d), fmt:v => c.k === 'mood' ? nutN(v, 1) + ' из 5' : nutInd(c.k).type === 'bool' && !P.byWeek ? (v ? 'да' : 'нет') : nuiAvgFmt(c.k, v) + nuiU(c.k)});
  const one = c => { if(c.seg){ const cur = c.seg.find(x => x.k === NS.bju) || c.seg[0];
      return `<div class="nt-st"><div class="nt-sth"><b>БЖУ</b><span>${h(nuiNormHead(cur.k, cur.norm))}</span></div>
        <div class="chips nt-mini">${c.seg.map(x => `<button class="chip${x === cur ? ' on' : ''}" data-act="nt-bju" data-k="${x.k}">${x.n}</button>`).join('')}</div>
        ${cur.sum ? `<p>${cur.sum}</p>` : ''}${chart(cur)}</div>` }
    return `<div class="nt-st"><div class="nt-sth"><b>${c.n}${c.head ? ` <i>${c.head}</i>` : ''}</b><span>${h(nuiNormHead(c.k, c.norm))}</span></div>${c.sum ? `<p>${c.sum}</p>` : ''}${chart(c)}</div>` };
  return `<div class="nt-pad">${seg('nt-per', NUI_PER.map(([k, n]) => [k, k === 'q' ? '3 мес.' : n]), NS.per)}</div>
    ${bar('nt-poff', P.label, NS.off ? '' : 'текущий период', NS.off === 0, ['Предыдущий период', 'Следующий период'])}
    ${cards.map(one).join('')}`;
}
function meas(){
  const c = cl(), rows = nutMeas(NS.cid), body = rows.map(m => nutBody(NS.cid, m));
  const G = nutGirths(NS.cid), warn = nuiGirthWarn(NS.cid), opts = G.map(g => [g.k, g.n]).concat([['w', 'Вес'], ['fat', '% жира']]);
  if(!opts.some(o => o[0] === NS.meas)) NS.meas = opts[0][0];
  const k = NS.meas, unit = k === 'w' ? 'кг' : k === 'fat' ? '%' : 'см';
  const pts = rows.map((m, i) => ({d:m.date, v:k === 'w' ? nutWeightAt(NS.cid, m.date) : k === 'fat' ? body[i].fat ?? null : m[k] ?? null}));
  const lastB = body.length ? body[body.length - 1] : null, last = rows[rows.length - 1];
  const list = pts.filter(p => p.v != null).reverse();
  return `${rows.length ? `<div class="cap">Последний замер · ${nuiDay(last.date)}</div>
      ${warn ? `<p class="nt-warn">${h(warn)}</p>` : ''}
      <div class="nt-grid">${G.map(g => `<div><s>${g.n}</s><b>${last[g.k] != null ? nutN(last[g.k], 1) : '—'}</b></div>`).join('')}
        <div><s>Вес, кг</s><b>${(w => w ? nutN(w, 1) : '—')(nutWeightAt(NS.cid, last.date))}</b></div>${lastB.need ? `<div class="wide"><s>Состав тела</s><b class="nt-mu">нет расчёта: ${h(lastB.need.join(', '))}</b></div>` : `<div><s>Жир</s><b>${nutN(lastB.fat, 1)} %</b></div><div><s>Жир, кг</s><b>${nutN(lastB.fatKg, 1)}</b></div><div><s>Безжир., кг</s><b>${nutN(lastB.lean, 1)}</b></div>`}${(r => r ? `<div class="nt-gfill" style="grid-column:span ${3 - r}" aria-hidden="true"></div>` : '')((G.length + 1 + (lastB.need ? 2 : 3)) % 3)}</div>
      <div class="cap">Динамика</div>
      <div class="chips">${opts.map(([kk, n]) => `<button class="chip${kk === k ? ' on' : ''}" data-act="nt-meas-k" data-k="${kk}">${n}</button>`).join('')}</div>
      <div class="nt-chart nt-pad">${nuiLine(pts, {w:360, h:190, pl:40, unit, title:'Замеры', none:'Нет значений'})}</div>
      ${list.map((p, i) => { const pv = list[i + 1], dl = pv ? Math.round((p.v - pv.v) * 10) / 10 : 0;
        return `<div class="lrow"><span class="t"><b>${nuiDay(p.d)}</b></span><span class="mv"><b>${nutN(p.v, 1)} ${unit}</b>${dl ? `<s class="${dl < 0 ? 'dn' : 'up'}">${dl > 0 ? '+' : '−'}${nutN(Math.abs(dl), 1)}</s>` : ''}</span></div>` }).join('')}`
    : `<div class="empty"><b>Замеров пока нет</b>Клиент вносит обхваты у себя, или добавьте сами. % жира считается по формуле ВМС США из роста, шеи и талии${c.sex === 'ж' ? ' и ягодиц' : ''}.</div>`}
    <p class="nt-note" style="padding:10px 16px 0">Рост ${c.h ? c.h + ' см' : 'не указан'} · ${c.sex === 'ж' ? 'женщина' : 'мужчина'}</p>
    ${srow('nt-s-ind', 'Набор замеров', `${G.length} из ${NUT_GIRTH.length} обхватов`, 'data-k="girth"')}
    <div class="sh-p" style="padding-top:12px"><button class="btn o" data-act="nt-meas-add">${I.plus}Добавить замер</button></div>`;
}
function sheetMeasAdd(){
  const G = nutGirths(NS.cid), warn = nuiGirthWarn(NS.cid);
  sheet({id:'nt-meas', title:'Новый замер', sub:cl().n, body:`<div class="sh-p"><label class="field"><span>Дата замера</span><input type="date" id="ntMd" value="${TODAY}" max="${TODAY}"></label>
    ${G.length ? `<div class="pmf">${G.map(g => { const pv = nutMeasPrev(NS.cid, addDays(TODAY, 1), g.k);
      return `<label class="pmr nt-gr"><span>${g.n}<s>${h(g.where)}${nuiGirthFat(NS.cid, g) ? ' · для % жира' : ''}</s></span><input inputmode="decimal" data-g="${g.k}" placeholder="${pv != null ? nutN(pv, 1) : '—'}" aria-label="${g.n}, см" autocomplete="off"><i>см</i></label>` }).join('')}</div>` : '<p class="nt-note">Все обхваты выключены — включите нужные в «Показатели → Замеры».</p>'}
    ${warn ? `<p class="nt-warn" style="margin:12px 0 0">${h(warn)}</p>` : ''}
    <p class="nt-note" style="margin-top:12px">Точность 0,5 см; рука и бедро — по одной стороне. Серым — прошлый замер. Повторный замер за ту же дату заменит значения.</p></div>`,
    foot:'<div class="sh-f"><button class="btn" data-act="nt-meas-save">Записать</button></div>'});
}
function sheetEvery(){
  const cur = nutC(NS.cid).chkEvery;
  sheet({id:'nt-every', title:'Срок чекпоинта', sub:'в срок — задача и пуш клиенту, вам событие',
    body:[1, 2, 3, 4, 6].map(n => `<button class="lrow nt-opt" data-act="nt-every-set" data-v="${n}" aria-pressed="${n === cur}"><span class="t"><b>Каждые ${n} ${plural3(n, 'месяц', 'месяца', 'месяцев')}</b></span>${n === cur ? `<span class="nt-ck">${CHK}</span>` : ''}</button>`).join('') + '<div style="height:12px"></div>'});
}
function chks(){
  const A = nutChk(NS.cid), x = nutC(NS.cid), due = nutChkDue(NS.cid), st = A[0];
  if(!NS.chk || NS.chk.some(i => i >= A.length)) NS.chk = A.length > 1 ? [0, A.length - 1] : A.length ? [0] : [];
  const diff = (a, b, k, u) => a[k] == null || b[k] == null ? '' : (d => d ? (d > 0 ? '+' : '−') + nutN(Math.abs(d), 1) + ' ' + u : '±0')(Math.round((a[k] - b[k]) * 10) / 10);
  const ph = (v, n, big) => `<figure class="nt-ph${big ? ' big' : ''}">${nuiSil(v)}<figcaption>${n}</figcaption></figure>`;
  const card = (c, i) => { const on = NS.chk.includes(i);
    return `<div class="nt-chk${on ? ' sel' : ''}"><div class="nt-phs">${NUI_VIEWS.map(([v, n]) => ph(v, n)).join('')}</div>
      <div class="nt-chd"><b>${nuiDay(c.date)}</b>${c.start ? '<span class="pill acc">Старт</span>' : ''}</div>
      <div class="nt-chm"><div><s>Вес</s><b>${nutN(c.w, 1)} кг</b>${!c.start && st ? `<i>${diff(c, st, 'w', 'кг')}</i>` : ''}</div>
        <div><s>Жир</s><b>${c.fat != null ? nutN(c.fat, 1) + ' %' : '—'}</b>${!c.start && st && c.fat != null ? `<i>${diff(c, st, 'fat', '%')}</i>` : ''}</div>
        <div><s>Талия</s><b>${c.waist != null ? nutN(c.waist, 1) : '—'}</b>${!c.start && st ? `<i>${diff(c, st, 'waist', 'см')}</i>` : ''}</div></div>
      <button class="chip nt-cmpb${on ? ' on' : ''}" data-act="nt-chk" data-i="${i}" aria-pressed="${on}">${on ? CHK : ''}Сравнить</button></div>` };
  const [ia, ib] = NS.chk, a = A[ia], b = A[ib], vn = (NUI_VIEWS.find(v => v[0] === NS.chv) || NUI_VIEWS[0])[1];
  return `${A.length ? `<div class="nt-chks">${A.map(card).join('')}</div>` : '<div class="empty"><b>Стартового чекпоинта нет</b>Клиент вносит три фото, вес и обхваты — % жира посчитается сам</div>'}
    ${a && b ? `<div class="cap">Сравнение</div><div class="nt-pad">${seg('nt-chv', NUI_VIEWS, NS.chv)}</div>
      <div class="nt-cmp"><div>${ph(NS.chv, vn, true)}<b>${nuiDay(a.date)}</b></div><div>${ph(NS.chv, vn, true)}<b>${nuiDay(b.date)}</b></div></div>
      ${[['w', 'Вес', 'кг'], ['fat', 'Жир', '%'], ['waist', 'Талия', 'см'], ['chest', 'Грудь', 'см'], ['glutes', 'Ягодицы', 'см']].map(([k, n, u]) => `<div class="lrow nt-cr"><span class="t"><b>${n}</b><s>${a[k] != null ? nutN(a[k], 1) : '—'} → ${b[k] != null ? nutN(b[k], 1) : '—'} ${u}</s></span><b class="nt-d">${diff(b, a, k, u) || '—'}</b></div>`).join('')}` : ''}
    <div class="cap">Чекпоинты</div>
    ${srow('nt-every', 'Срок', `каждые ${x.chkEvery} мес.${A.length ? ' · следующий ' + nuiDay(addDays(A[A.length - 1].date, Math.round(x.chkEvery * 30.4))) + (due ? ' — пора' : '') : ''}`)}
    <p class="nt-note" style="padding:8px 16px 0">Фото видят только клиент и вы.</p>
    <div class="sh-p" style="padding-top:12px"><button class="btn" data-act="nt-chk-req">Запросить чекпоинт</button></div>`;
}

/* ═══════════ ДЕЙСТВИЯ ═══════════ */
const acts = {
  'nt-wv': b => { NS.wv = b.dataset.k; repaint() },
  'nt-wk': b => { if(b.disabled) return; NS.wk = addDays(NS.wk, 7 * +b.dataset.k); if(NS.wk > nutMon(TODAY)) NS.wk = nutMon(TODAY); repaint() },
  'nt-wk0': () => { NS.wk = nutMon(TODAY); repaint() },
  'nt-wkgo': b => { NS.wk = b.dataset.d; NS.wv = 'd'; repaint() },
  'nt-chart': b => { NS.cw = 'd'; chartSheet(b.dataset.k) },
  'nt-cw': b => { NS.cw = b.dataset.k; drawChart() },
  'nt-food': b => { NS.fday = b.dataset.d; T.APP.cTab = 'food'; repaint(); window.scrollTo(0, document.querySelector('.utabs').getBoundingClientRect().top + scrollY - 60) },
  'nt-note': b => { const d = b.dataset.d, n = nutNote(NS.cid, d); if(n) say(`${NUT_WD[nutWd(d)]}, ${nuiDay(d)}: ${NUT_MOOD[n.m - 1][0]} ${NUT_MOOD[n.m - 1][1].toLowerCase()}${n.tx ? ' — «' + n.tx + '»' : ', без комментария'}`) },
  'nt-offer-ok': b => { const v = +b.dataset.v; nuiSetKcal(NS.cid, v, nutMon(TODAY)); repaint(); say(`Норма калорий — ${nutN(v)} ккал с этого понедельника`) },
  'nt-offer-ed': b => sheetNorm('kcal', {v:+b.dataset.v, from:nutMon(TODAY)}),
  'nt-s-ind': b => sheetInd(b.dataset.k),
  'nt-cell': b => nuiCellInline(b, NS.cid, m => { if(m) say(m); else repaint() }),
  'nt-girth': b => { const k = b.dataset.k, on = !nutGirthOn(NS.cid, k), g = NUT_GIRTH.find(x => x.k === k); nutSetGirthOn(NS.cid, k, on);
    b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
    const w = document.getElementById('ntGW'), tx = nuiGirthWarn(NS.cid); if(w){ w.textContent = tx; w.hidden = !tx }
    repaint(); say(`Замер «${g.n}»: ${on ? 'включён' : 'выключен' + (nuiGirthFat(NS.cid, g) ? ' — % жира считаться не будет' : '')}`) },
  'nt-on': b => { const k = b.dataset.k, on = !nutOn(NS.cid, k); nutSetOn(NS.cid, k, on); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); repaint() },
  'nt-tpl': b => { const t = nutTpl(), k = b.dataset.k, on = t[k] === false; t[k] = on; saveState(); b.classList.toggle('on', on); b.setAttribute('aria-checked', on) },
  'nt-s-norms': sheetNorms,
  'nt-norm': b => sheetNorm(b.dataset.k),
  'nt-rule': b => { b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b) });
    const r = document.getElementById('ntV2R'); if(r) r.hidden = b.dataset.k !== 'range'; const l = document.getElementById('ntVL'); if(l) l.textContent = b.dataset.k === 'range' ? 'От' : 'Значение' },
  'nt-gp': b => { const k = document.querySelector('.nt-nf').dataset.k, inp = document.getElementById('ntV'), v = numOf(inp), kcal = (nutNorm(NS.cid, 'kcal') || {}).v;
    const toP = b.dataset.k === 'p', was = document.querySelector('.nt-gp [data-k="p"]').classList.contains('on');
    if(toP !== was && v != null && kcal) inp.value = toP ? nuiGToPct(k, v, kcal) : nuiPctToG(k, v, kcal);
    b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    document.getElementById('ntU').textContent = toP ? '%' : 'г'; normConv() },
  'nt-norm-save': b => normSave(b.dataset.k),
  'nt-s-meals': sheetMeals,
  'nt-meal-on': b => { const m = b.dataset.m; MV[m] = (+MV[m] || 0) > 0 || MV[m] === '' ? 0 : (NUT_DIST0[m] || 10); drawMeals() },
  'nt-meal-def': () => { NUT_MEALS.forEach(([m]) => MV[m] = NUT_DIST0[m] || 0); drawMeals() },
  'nt-meal-save': b => { if(b.disabled) return; const K = (nutNorm(NS.cid, 'kcal') || {}).v, out = {};
    NUT_MEALS.forEach(([m]) => { if((+MV[m] || 0) > 0) out[m] = +MV[m] });
    if(!K){ const on = Object.keys(out); if(!on.length){ say('Включите хотя бы один приём'); return }
      const base = Math.floor(100 / on.length); on.forEach((m, i) => out[m] = base + (i < 100 - base * on.length ? 1 : 0)) }
    else if(nuiDistSum(out) !== 100) return;
    nutSetDist(NS.cid, out, 'trainer'); closeSheet(); repaint(); say('Приёмы пищи сохранены — клиент увидит их в дневнике') },
  'nt-s-calc': sheetCalc,
  'nt-kfa': b => { CV.kfa = +b.dataset.v; drawCalc() },
  'nt-def': b => { const k = +b.dataset.k; CV.def = k * (Math.abs(CV.def) || 15); drawCalc() },
  'nt-calc-save': () => { const x = nutC(NS.cid); x.kfa = CV.kfa; x.def = CV.def; saveState(); closeSheet(); repaint(); say('КФА и цель по калориям сохранены') },
  'nt-calc-norm': b => { if(b.disabled || !CV.r || CV.r.need) return; const x = nutC(NS.cid); x.kfa = CV.kfa; x.def = CV.def; saveState();
    const from = nuiNextMon(); nuiSetKcal(NS.cid, CV.r.norm, from); closeSheet(); repaint(); say(`Норма калорий — ${nutN(CV.r.norm)} ккал ${fromTx(from)}`) },
  'nt-fd': b => { if(b.disabled) return; const d = addDays(NS.fday, +b.dataset.k); if(d > TODAY) return; NS.fday = d; repaint() },
  'nt-ps': b => { NS.ps = b.dataset.k; repaint() },
  'nt-per': b => { NS.per = b.dataset.k; NS.off = 0; repaint() },
  'nt-poff': b => { if(b.disabled) return; NS.off = Math.max(0, NS.off - +b.dataset.k); repaint() },
  'nt-bju': b => { NS.bju = b.dataset.k; repaint() },
  'nt-meas-k': b => { NS.meas = b.dataset.k; repaint() },
  'nt-meas-add': sheetMeasAdd,
  'nt-meas-save': () => { const d = document.getElementById('ntMd').value || TODAY; let n = 0;
    if(d > TODAY){ say('Замер — за сегодня или прошедший день'); return }
    document.querySelectorAll('.ov[data-sheet="nt-meas"] [data-g]').forEach(i => { const v = numOf(i); if(v != null && v > 0){ nutSetMeas(NS.cid, d, i.dataset.g, Math.round(v * 2) / 2); n++ } });
    if(!n){ say('Заполните хотя бы один обхват'); return }
    closeSheet(); repaint(); say(`Замер за ${nuiDay(d)} записан`) },
  'nt-every': () => sheetEvery(),
  'nt-every-set': b => { const v = +b.dataset.v; nutC(NS.cid).chkEvery = v; saveState(); closeSheet(); repaint(); say(`Чекпоинт — раз в ${v} мес.`) },
  'nt-chk': b => { const i = +b.dataset.i, s = NS.chk.filter(x => x !== i); if(!NS.chk.includes(i)){ s.push(i); while(s.length > 2) s.shift() } NS.chk = s.sort((a, z) => a - z); repaint() },
  'nt-chv': b => { NS.chv = b.dataset.k; repaint() },
  'nt-chk-req': () => say(`${cl().n.split(' ')[0]} получит пуш и задачу в дневнике: три фото, вес и обхваты`)
};
/* поля шторок: живой пересчёт */
document.addEventListener('input', e => {
  const t = e.target;
  if(t.id === 'ntV' && document.getElementById('ntConv')){ normConv(); return }
  if(t.dataset && (t.dataset.mp || t.dataset.mk) && MV){ const K = (nutNorm(NS.cid, 'kcal') || {}).v, m = t.dataset.mp || t.dataset.mk, x = numOf(t);
    MV[m] = x == null ? '' : t.dataset.mp ? Math.round(x) : Math.round(x / K * 100);
    const o = document.querySelector(`[data-${t.dataset.mp ? 'mk' : 'mp'}="${m}"]`); if(o) o.value = x == null ? '' : t.dataset.mp ? Math.round(K * x / 100) : MV[m];
    const sum = nuiDistSum(MV), mt = document.getElementById('ntMT'), ms = document.getElementById('ntMS'), sb = document.getElementById('ntMealSave');
    if(mt) mt.textContent = nutN(NUT_MEALS.reduce((s, [mm]) => s + Math.round(K * (+MV[mm] || 0) / 100), 0)) + ' / ' + nutN(K) + ' ккал';
    if(ms){ ms.className = 'nt-sum ' + (sum === 100 ? 'ok' : 'bad'); ms.textContent = `Сумма ${nutN(sum)} %` + (sum === 100 ? '' : ' — нужно 100 %, иначе сохранить нельзя') }
    if(sb) sb.disabled = sum !== 100; return }
  if(t.id === 'ntDef' && CV){ const v = numOf(t); if(v != null){ CV.def = (CV.def < 0 ? -1 : 1) * Math.min(50, Math.abs(v)); clearTimeout(acts.t); acts.t = setTimeout(() => { drawCalc(); const i = document.getElementById('ntDef'); if(i){ i.focus(); i.setSelectionRange(i.value.length, i.value.length) } }, 400) } }
});

/* DIA-11 / BOD-4: события дневника — для вкладки «События» */
const events = c => nutEvents(c.id).map(e => ({t:'dia', d:e.d, c, id:'dia|' + c.id + '|' + e.t + '|' + e.d, tx:e.tx, sub:{week:'итоги недели', note:'заметка дня', norm:'норма', kcal:'норма калорий'}[e.t], kind:e.t}));

window.TNUT = {
  tab(c, k){ if(NS.cid !== c.id){ NS.cid = c.id; NS.wk = nutMon(TODAY); NS.fday = TODAY; NS.chk = null } return k === 'dia' ? diary() : k === 'food' ? food() : prog() },
  events, acts
};
})();
