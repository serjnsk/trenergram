/* ═══════════════════════════════════════════════════════════════
   ПИТАНИЕ И ПРОГРЕСС · общие помощники вида для тренера

   Подключается после nutrition.js на страницах тренера: карточка клиента
   в кабинете (client.html → nutrition-cab.js) и тренерское приложение
   (trainer/app.html → trainer/nut.js). Здесь — то, что у кабинета и
   приложения одинаково: данные недельной таблицы (DIA-8), итоги, периоды
   статистики (PRG-2), графики SVG, пересчёт БЖУ г ↔ % (DIA-4), принятие
   нормы калорий (BOD-4), правка значений дня тренером, набор замеров (BOD-1),
   еда за день (NUT-10), силуэт для фото (CHK).
   Модель и хранилище — только nutrition.js; сигнатуры там не меняем.

   Все имена — с префиксом nui / NUI_: инлайн-скрипты страниц объявляют
   свои const (C, V, TABS, MEAS, I, h…), пересекаться нельзя.
   ═══════════════════════════════════════════════════════════════ */

/* ── даты ── */
/* Ближайший понедельник: с него по умолчанию действует норма тренера (DIA-4) */
const nuiNextMon = () => { const m = nutMon(TODAY); return m === TODAY ? TODAY : addDays(m, 7) };
/* «7–13 декабря», «30 ноября – 6 декабря», чужой год — с годом */
function nuiRange(a, b){
  const A = D(a), B = D(b), y = B.getFullYear() !== D(TODAY).getFullYear() ? ' ' + B.getFullYear() : '';
  if(A.getMonth() === B.getMonth() && A.getFullYear() === B.getFullYear()) return A.getDate() + '–' + B.getDate() + ' ' + MONTHS[B.getMonth()] + y;
  return A.getDate() + ' ' + MONTHS[A.getMonth()] + (A.getFullYear() !== B.getFullYear() ? ' ' + A.getFullYear() : '') + ' – ' + B.getDate() + ' ' + MONTHS[B.getMonth()] + y;
}
const nuiDay = d => { const x = D(d); return x.getDate() + ' ' + MONTHS[x.getMonth()] + (x.getFullYear() !== D(TODAY).getFullYear() ? ' ' + x.getFullYear() : '') };
const nuiDayLong = d => (d === TODAY ? 'Сегодня, ' : d === addDays(TODAY, -1) ? 'Вчера, ' : NUT_WD[nutWd(d)] + ', ') + nuiDay(d);

/* ── числа и подписи ── */
const NUI_KK = {p:4, f:9, c:4};                          /* ккал в грамме: белки, жиры, углеводы */
/* Среднее показателя: приёмы пищи — с десятой (3,6), остальное — как значение дня */
const nuiAvgFmt = (k, v) => v == null ? '—' : k === 'meals' ? nutN(v, 1) : nutFmt(k, v);
const nuiU = k => { const u = nutUnit(k); return u ? ' ' + u : '' };
/* Итог за дни по DIA-1: {v — крупно, s — мелко} */
function nuiAggTx(k, a, nDays){
  const I = nutInd(k);
  if(a.v == null || (I.sum === 'days' && !a.n)) return {v:'—', s:a.of ? 'нет данных' : ''};
  if(I.sum === 'days') return {v:a.v + ' ' + plural3(a.v, 'день', 'дня', 'дней'), s:'отмечено ' + a.n + ' из ' + nDays};
  if(a.span) return {v:String(a.v), s:a.n + ' из ' + nDays};
  return {v:nuiAvgFmt(k, a.v) + nuiU(k), s:a.n + ' из ' + nDays};
}
/* Значение ячейки дня — коротко, без единицы (единица — в норме строки) */
const nuiCell = (k, v) => v == null ? '' : nutInd(k).type === 'bool' ? (v ? 'да' : 'нет') : nutFmt(k, v);

/* ── DIA-8. Неделя клиента: строки показателей и самочувствия ── */
function nuiWeek(cid, mon){
  const days = nutDays(mon, addDays(mon, 6)), last = days[6] > TODAY ? TODAY : days[6];
  const rows = nutList(cid).map(k => {
    const I = nutInd(k), norm = nutNorm(cid, k, last), next = nutNormNext(cid, k);
    const cells = days.map(d => { const x = d > TODAY ? null : nutGet(cid, d, k);
      const tr = !!x && x.src === 'manual' && nutByTrainer(cid, d, k);
      return {d, fut:d > TODAY, v:x ? x.v : null, man:!!(x && x.src === 'manual') && !tr, tr, st:x ? nutState(cid, k, d, x.v) : ''} });
    const a = nutAgg(cid, k, days);
    return {k, I, norm, next, cells, a, st:nutAggState(cid, k, days, a), tx:nuiAggTx(k, a, 7)};
  });
  const mood = days.map(d => ({d, fut:d > TODAY, note:d > TODAY ? null : nutNote(cid, d)}));
  const mAvg = nutMoodAvg(cid, days.filter(d => d <= TODAY)), mN = mood.filter(x => x.note).length;
  return {days, rows, mood, moodTx:{v:mAvg == null ? '—' : nutN(mAvg, 1), s:mAvg == null ? '' : mN + ' из 7'}};
}
/* Вид «по неделям»: строка на неделю из итогов, последние n недель (DIA-9) */
function nuiWeeks(cid, n = 8){
  const out = [];
  for(let i = 0; i < n; i++){
    const mon = addDays(nutMon(TODAY), -7 * i), days = nutDays(mon, addDays(mon, 6));
    const cells = nutList(cid).map(k => { const a = nutAgg(cid, k, days); return {k, a, st:nutAggState(cid, k, days, a), tx:nuiAggTx(k, a, 7)} });
    const m = nutMoodAvg(cid, days.filter(d => d <= TODAY));
    out.push({mon, days, cells, mood:m == null ? '—' : nutN(m, 1)});
  }
  return out;
}

/* ── PRG-2. Периоды статистики: off — на сколько периодов назад ── */
const NUI_PER = [['w', 'Неделя'], ['m', 'Месяц'], ['q', '3 месяца'], ['y', 'Год']];
function nuiPeriod(per, off = 0){
  if(per === 'm'){ const t = D(TODAY), m = new Date(t.getFullYear(), t.getMonth() - off, 1), e = new Date(m.getFullYear(), m.getMonth() + 1, 0);
    const from = iso(m), to = iso(e); return {from, to, byWeek:false, label:MONTHS_N[m.getMonth()] + (m.getFullYear() !== t.getFullYear() ? ' ' + m.getFullYear() : '')} }
  const weeks = per === 'q' ? 13 : per === 'y' ? 52 : 1;
  const to = addDays(nutMon(TODAY), 6 - 7 * weeks * off), from = addDays(nutMon(to), -7 * (weeks - 1));
  return {from, to, byWeek:per !== 'w', label:nuiRange(from, to)};
}
/* Серия самочувствия: по дням — ступень 1–5, по неделям — среднее */
function nuiMoodSeries(cid, from, to, byWeek){
  if(!byWeek) return nutDays(from, to).map(d => { const n = d > TODAY ? null : nutNote(cid, d); return {d, v:n ? n.m : null, st:'', fut:d > TODAY} });
  const out = []; for(let m = nutMon(from); m <= to; m = addDays(m, 7)){ const v = nutMoodAvg(cid, nutDays(m, addDays(m, 6)).filter(d => d <= TODAY)); out.push({d:m, v, st:'', fut:m > TODAY}) }
  return out;
}
/* Линии нормы для графика: [значения]; недельные нормы — только на графике по неделям */
function nuiNormLines(n, byWeek){
  if(!n) return [];
  if((n.rule === 'wmin' || n.rule === 'wmax') && !byWeek) return [];
  return n.rule === 'range' ? [n.v, n.v2] : [n.v];
}
/* Карточки статистики в порядке PRG-2 (без состава тела и замеров — у тренера это сегмент «Замеры») */
function nuiStatCards(cid, per, off){
  const P = nuiPeriod(per, off), days = nutDays(P.from, P.to), last = P.to > TODAY ? TODAY : P.to, out = [];
  const card = (k, extra) => { const n = nutNorm(cid, k, last), a = nutAgg(cid, k, days), I = nutInd(k);
    return Object.assign({k, n:I.n, norm:n, a, ser:nutSeries(cid, k, P.from, P.to, P.byWeek), lines:nuiNormLines(n, P.byWeek),
      sum:a.v == null || (I.type === 'bool' && !a.n) ? '' : I.type === 'bool' ? 'Дней: ' + a.v + ' из ' + a.of : 'В среднем: ' + nuiAvgFmt(k, a.v) + nuiU(k)}, extra || {}) };
  if(nutOn(cid, 'kcal')) out.push(card('kcal'));
  const bju = ['p', 'f', 'c', 'fib'].filter(k => nutOn(cid, k));
  if(bju.length) out.push({k:'bju', n:'БЖУ', seg:bju.map(k => card(k))});
  if(nutOn(cid, 'weight')){
    const c = card('weight'), vals = c.ser.filter(x => x.v != null), lastV = vals.length ? vals[vals.length - 1].v : null;
    const pp = nuiPeriod(per, off + 1), pa = nutAgg(cid, 'weight', nutDays(pp.from, pp.to));
    c.line = true; c.head = lastV != null ? nutFmt('weight', lastV) + ' кг' : '';
    if(c.a.v != null && pa.v != null){ const dd = Math.round((c.a.v - pa.v) * 10) / 10; c.sum += ' · к прошлому периоду ' + (dd > 0 ? '+' : dd < 0 ? '−' : '') + nutN(Math.abs(dd), 1) + ' кг' }
    out.push(c);
  }
  ['sleep', 'steps', 'train', 'alc', 'meals'].forEach(k => { if(nutOn(cid, k)) out.push(card(k)) });
  const ms = nuiMoodSeries(cid, P.from, P.to, P.byWeek), mAvg = nutMoodAvg(cid, days.filter(d => d <= TODAY));
  out.push({k:'mood', n:'Самочувствие', norm:null, ser:ms, lines:[], max:5, sum:mAvg == null ? '' : 'В среднем: ' + nutN(mAvg, 1) + ' из 5'});
  return {P, cards:out};
}
const nuiNormHead = (k, n) => k === 'weight' ? (n ? 'Цель: ' + nutNormTx(n, k, true) : 'Цель не задана') : k === 'mood' ? '' : n ? 'Норма: ' + nutNormTx(n, k, true) : 'Норма не задана';

/* ── графики (SVG; цвета — классами, их задаёт CSS страницы) ──
   столбики: .nui-b (нейтральный) · .nui-b.ok · .nui-b.bad; линия нормы .nui-nl; подписи .nui-yl */
const nuiTick = v => Math.abs(v) >= 1000 ? nutN(v) : nutN(v, 1);
/* «Круглые» деления оси: шаг 1 · 2 · 2,5 · 5 × 10ⁿ, около трёх делений на диапазон */
function nuiTicks(lo, hi, n = 4){
  const raw = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(raw || 1))), st = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= raw) || p * 10;
  const out = []; for(let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) if(v > lo + 1e-9 || lo === 0) out.push(Math.round(v * 1000) / 1000);
  return out.filter(v => v > 0 || lo < 0);
}
function nuiBars(ser, o = {}){
  const W = o.w || 640, H = o.h || 200, PL = o.pl || 46, PR = 10, PT = 14, PB = 24;
  const vals = ser.map(s => s.v).filter(v => v != null), lines = o.lines || [];
  if(!vals.length) return `<div class="nui-none">${o.none || 'Нет данных за этот период'}</div>`;
  let hi = o.max || Math.max(...vals, ...lines) * 1.12; if(!(hi > 0)) hi = 1;
  const n = ser.length, bw = (W - PL - PR) / n, gap = Math.min(6, bw * .28);
  const y = v => PT + (1 - v / hi) * (H - PT - PB);
  const ticks = o.max === 5 ? [1, 3, 5] : o.bool ? [] : nuiTicks(0, hi * .95);
  const every = n > 31 ? Math.ceil(n / 9) : n > 14 ? 3 : 1;
  const lab = o.lab || ((d, i) => n <= 7 ? NUT_WD[i] : String(D(d).getDate()));
  return `<svg class="nui-ch" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(o.title || 'График')}">
    <line class="nui-ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
    ${ticks.map(t => `<line class="nui-gl" x1="${PL}" x2="${W - PR}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}"/><text class="nui-yl" x="${PL - 6}" y="${(y(t) + 4).toFixed(1)}" text-anchor="end">${nuiTick(t)}</text>`).join('')}
    ${ser.map((s, i) => { const x = PL + i * bw + gap / 2, w = Math.max(1.5, bw - gap);
      const lb = i % every === 0 ? `<text class="nui-xl${s.d === TODAY || (o.byWeek && s.d === nutMon(TODAY)) ? ' now' : ''}" x="${(x + w / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle">${lab(s.d, i)}</text>` : '';
      if(s.v == null) return lb;
      const yy = y(Math.max(s.v, hi * .012));
      return `<rect class="nui-b ${s.st || ''}" x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="${(H - PB - yy).toFixed(1)}" rx="${Math.min(3, w / 3).toFixed(1)}"><title>${esc((o.tip || (d => dm(d)))(s.d) + ': ' + (o.fmt ? o.fmt(s.v) : nutN(s.v, 1)))}</title></rect>${lb}` }).join('')}
    ${lines.map(v => `<line class="nui-nl" x1="${PL}" x2="${W - PR}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/>`).join('')}
  </svg>`;
}
/* Линия по точкам (вес, обхваты): цель — пунктиром */
function nuiLine(pts, o = {}){
  const W = o.w || 640, H = o.h || 200, PL = o.pl || 46, PR = 14, PT = 16, PB = 24;
  const P = pts.filter(p => p.v != null);
  if(P.length < 1) return `<div class="nui-none">${o.none || 'Нет данных за этот период'}</div>`;
  const all = P.map(p => p.v).concat(o.goal != null ? [o.goal] : []);
  let lo = Math.min(...all), hi = Math.max(...all); const pad = (hi - lo || 2) * .18; lo -= pad; hi += pad;
  const from = o.from || P[0].d, to = o.to || P[P.length - 1].d, span = Math.max(1, daysBetween(from, to));
  const x = d => PL + daysBetween(from, d) / span * (W - PL - PR), y = v => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB);
  const path = P.map((p, i) => (i ? 'L' : 'M') + x(p.d).toFixed(1) + ' ' + y(p.v).toFixed(1)).join(' ');
  const ticks = nuiTicks(lo, hi, 3).filter(t => t > lo && t < hi);
  const xl = o.xl || [from, to];
  return `<svg class="nui-ch" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(o.title || 'График')}">
    <line class="nui-ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
    ${ticks.map(t => `<line class="nui-gl" x1="${PL}" x2="${W - PR}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}"/><text class="nui-yl" x="${PL - 6}" y="${(y(t) + 4).toFixed(1)}" text-anchor="end">${nuiTick(t)}</text>`).join('')}
    ${o.goal != null ? `<line class="nui-nl" x1="${PL}" x2="${W - PR}" y1="${y(o.goal).toFixed(1)}" y2="${y(o.goal).toFixed(1)}"/><text class="nui-gt" x="${W - PR}" y="${(y(o.goal) - 5).toFixed(1)}" text-anchor="end">цель ${nutN(o.goal, 1)}</text>` : ''}
    <path class="nui-ln" d="${path}"/>
    ${P.map((p, i) => `<circle class="nui-pt${i === P.length - 1 ? ' last' : ''}" cx="${x(p.d).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${P.length > 40 ? 2 : 3.2}"><title>${dm(p.d)}: ${nutN(p.v, 1)}${o.unit ? ' ' + o.unit : ''}</title></circle>`).join('')}
    ${xl.map((d, i) => `<text class="nui-xl" x="${x(d).toFixed(1)}" y="${H - 7}" text-anchor="${i === 0 ? 'start' : i === xl.length - 1 ? 'end' : 'middle'}">${dm(d)}</text>`).join('')}
  </svg>`;
}
/* График показателя для модалки/шторки «по дням» (4 недели) или «по неделям» (12 недель) */
function nuiIndChart(cid, k, byWeek, o = {}){
  const to = addDays(nutMon(TODAY), 6), from = byWeek ? addDays(nutMon(TODAY), -7 * 11) : addDays(nutMon(TODAY), -21);
  const n = nutNorm(cid, k), I = nutInd(k);
  if(k === 'weight'){ const ser = nutSeries(cid, k, from, to, byWeek).filter(s => !s.fut);
    return nuiLine(ser, Object.assign({goal:n ? n.v : null, unit:'кг', title:I.n, from, to:byWeek ? nutMon(TODAY) : TODAY}, o)) }
  const ser = nutSeries(cid, k, from, to, byWeek);
  return nuiBars(ser, Object.assign({lines:nuiNormLines(n, byWeek), byWeek, bool:I.type === 'bool' && !byWeek, title:I.n, fmt:v => I.type === 'bool' && !byWeek ? (v ? 'да' : 'нет') : nuiAvgFmt(k, v) + nuiU(k),
    tip:d => byWeek ? 'неделя с ' + dm(d) : NUT_WD[nutWd(d)] + ' ' + dm(d), lab:(d, i) => byWeek ? dm(d) : String(D(d).getDate())}, o));
}

/* ── DIA-4. БЖУ: граммы ↔ % калорийности ── */
const nuiPctToG = (k, pct, kcal) => kcal ? Math.round(kcal * pct / 100 / NUI_KK[k]) : null;
const nuiGToPct = (k, g, kcal) => kcal ? Math.round(g * NUI_KK[k] / kcal * 100) : null;

/* ── BOD-4. Новая норма калорий тренера; БЖУ в % пересчитываются в граммы ── */
function nuiSetKcal(cid, kcal, from){
  nutSetNorm(cid, 'kcal', {v:kcal}, 'trainer', from);
  ['p', 'f', 'c'].forEach(k => { const n = nutNorm(cid, k, from) || nutNorm(cid, k);
    if(n && n.pct != null) nutSetNorm(cid, k, {rule:n.rule, v:nuiPctToG(k, n.pct, kcal), pct:n.pct}, 'trainer', from) });
}
/* BOD-3. Расчёт по последнему замеру с любыми КФА и дефицитом (для формы до сохранения) */
function nuiCalc(cid, kfa, def){
  const m = nutMeasLast(cid), b = nutBody(cid, m);
  if(!m) return {need:['замер обхватов']};
  if(b.need) return {need:b.need, date:m.date};
  const keep = b.bmr * kfa, goal = keep * (1 + (def || 0) / 100);
  return {date:m.date, w:b.w, fat:b.fat, lean:b.lean, bmr:b.bmr, keep:Math.round(keep), goal:Math.round(goal), norm:nutR(goal, 10)};
}
/* Предложение нормы калорий для плашки (BOD-4) */
const nuiKcalOffer = cid => nutEvents(cid).find(e => e.t === 'kcal') || null;

/* ── PRF-3. Распределение калорий: сумма включённых ── */
const nuiDistSum = v => Object.values(v).reduce((s, x) => s + (+x || 0), 0);

/* ── Тренер ставит значение дня в «Дневнике» (ячейка недельной таблицы) ──
   Правится сегодня и прошедшие дни; будущие — нет. Сохраняется с пометкой
   'trainer' (nutSetVal), пустое значение очищает: у калорий и БЖУ вернётся
   сумма из записей еды, у остальных — пусто. */
const NUI_LIM = {cycle:[1, 60], sleep:[0, 24], weight:[20, 400], steps:[0, 100000], kcal:[0, 15000], meals:[0, 12], p:[0, 1000], f:[0, 1000], c:[0, 1500], fib:[0, 300]};
const nuiCanEdit = (d, k) => d <= TODAY && !!nutInd(k);
/* Откуда значение: подпись для поповера / шторки */
function nuiSrcTx(cid, d, k){
  const x = nutGet(cid, d, k); if(!x) return 'Значения нет';
  if(x.src === 'manual') return nutByTrainer(cid, d, k) ? 'Внёс тренер' : 'Клиент ввёл вручную';
  return {food:'Посчитано из записей еды', train:'Отметка тренировки', demo:'Внёс клиент'}[x.src] || 'Внёс клиент';
}
/* Значение, которое вернётся после очистки (калории и БЖУ — из еды) */
function nuiAutoTx(cid, d, k){
  const I = nutInd(k); if(!I.auto) return '';
  const items = nutDayFood(cid, d); if(!items.length) return 'записей еды за день нет';
  const v = k === 'meals' ? Object.values(nutFood(cid, d)).filter(a => a.length).length : Math.round(nutTot(items)[k]);
  return 'по записям еды — ' + nutFmt(k, v) + nuiU(k);
}
/* Разбор ввода: null — пусто (очистить), NaN — ошибка, иначе число по шагу показателя */
function nuiParse(k, str){
  const t = String(str == null ? '' : str).trim().replace(',', '.').replace(/\s/g, '');
  if(t === '') return null;
  const v = +t, I = nutInd(k), L = NUI_LIM[k] || [0, 1e6];
  if(!isFinite(v) || v < L[0] || v > L[1]) return NaN;
  const st = I.step || 1; return Math.round(Math.round(v / st) * st * 10) / 10;
}
const nuiLimTx = k => { const L = NUI_LIM[k] || [0, 1e6]; return 'от ' + nutN(L[0]) + ' до ' + nutN(L[1]) + nuiU(k) };
function nuiSaveCell(cid, d, k, v){
  if(!nuiCanEdit(d, k)) return false;
  nutSetVal(cid, d, k, v, 'trainer'); return true;
}
/* Правка на месте: число — поле прямо в ячейке (Enter или уход с поля — сохранить,
   Esc — отмена, пустое — убрать значение); да/нет — нажатие переключает.
   done(msg) — после сохранения: перерисовать; msg — только для ошибки ввода. */
function nuiCellInline(btn, cid, done){
  const d = btn.dataset.d, k = btn.dataset.k, I = nutInd(k);
  if(!nuiCanEdit(d, k)) return;
  const x = nutGet(cid, d, k), v = x ? x.v : null;
  if(I.type === 'bool'){ nuiSaveCell(cid, d, k, !v); done(); return }
  const td = btn.closest('td'); if(td.querySelector('.nui-ci')) return;
  const inp = document.createElement('input');
  inp.className = 'nui-ci'; inp.size = 1; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.enterKeyHint = 'done';
  inp.value = v == null ? '' : nutFmt(k, v).replace(/\s/g, '');
  inp.setAttribute('aria-label', I.n + ', ' + nuiDay(d) + (I.u ? ', ' + I.u : ''));
  btn.hidden = true; td.classList.add('edit'); td.append(inp); inp.focus(); inp.select();
  let fin = false;
  const close = () => { fin = true; inp.remove(); btn.hidden = false; td.classList.remove('edit') };
  const commit = () => {
    if(fin) return;
    const nv = nuiParse(k, inp.value);
    if(Number.isNaN(nv)){ close(); done('Введите число ' + nuiLimTx(k)); return }
    if(nv === v){ close(); return }
    close(); nuiSaveCell(cid, d, k, nv); done();
  };
  inp.addEventListener('keydown', e => {
    if(e.key === 'Enter'){ e.preventDefault(); commit() }
    else if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); close(); btn.focus() }
  });
  inp.addEventListener('blur', commit);
}

/* ── BOD-1. Набор замеров: обхват нужен для % жира у этого клиента ── */
const nuiGirthFat = (cid, g) => g.fat === 'mf' || (g.fat === 'f' && nutFem(cid));
/* Предупреждение, если выключен обхват для % жира */
function nuiGirthWarn(cid){
  const off = NUT_GIRTH.filter(g => nuiGirthFat(cid, g) && !nutGirthOn(cid, g.k));
  return off.length ? '% жира считаться не будет — выключен' + (off.length > 1 ? 'ы' : '') + ' обхват' + (off.length > 1 ? 'ы' : '') + ': ' + off.map(g => g.n.toLowerCase()).join(', ') : '';
}

/* ── NUT-10. Еда клиента за день: приёмы с записями, итоги, ручное КБЖУ ── */
function nuiFoodDay(cid, d){
  const F = nutFood(cid, d), items = nutDayFood(cid, d);
  const meals = NUT_MEALS.filter(([m]) => F[m] && F[m].length).map(([m, name]) => ({m, name, items:F[m], tot:nutTot(F[m]), mk:nutMealKcal(cid, m, d)}));
  const empty = NUT_MEALS.filter(([m]) => (nutDist(cid)[m] || 0) > 0 && !(F[m] && F[m].length)).map(([, n]) => n);
  /* КБЖУ за день вручную: клиент или тренер ввёл число вместо суммы еды */
  const man = ['kcal', 'p', 'f', 'c', 'fib', 'meals'].map(k => { const x = nutGet(cid, d, k); return x && x.src === 'manual' ? {k, v:x.v, tr:nutByTrainer(cid, d, k)} : null }).filter(Boolean);
  return {items, meals, empty, tot:nutTot(items), man};
}

/* ── CHK. Заглушка фото: силуэт в ракурсе (front · side · back) ── */
const NUI_VIEWS = [['front', 'Спереди'], ['side', 'Сбоку'], ['back', 'Сзади']];
function nuiSil(view){
  const side = view === 'side';
  const body = side
    ? 'M50 34c-7 0-10 6-10 14v34c0 6 2 9 4 11l-1 40c0 4 3 6 6 6h2c3 0 5-2 5-5l1-41c3-3 4-6 4-11V48c0-8-4-14-11-14z'
    : 'M50 34c-12 0-22 4-24 12l-6 34c-1 4 5 5 6 1l6-26 2 26-3 54c0 5 7 5 8 1l8-48h6l8 48c1 4 8 4 8-1l-3-54 2-26 6 26c1 4 7 3 6-1l-6-34c-2-8-12-12-24-12z';
  return `<svg class="nui-sil" viewBox="0 0 100 160" aria-hidden="true"><circle cx="${side ? 52 : 50}" cy="20" r="11"/><path d="${body}"/>${view === 'back' ? '<path class="nui-sil-l" d="M50 40v40"/>' : ''}</svg>`;
}
