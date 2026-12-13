/* ═══════════════════════════════════════════════════════════════
   ПИТАНИЕ И ПРОГРЕСС — общая модель (ФТ, разделы 25–31: DIA, BOD,
   NUT, CHK, PRG, PRF)

   Один файл для клиентского приложения (client/app.html), кабинета
   (client.html) и тренерского приложения (trainer/app.html): что
   клиент внёс — сразу видит тренер, и наоборот.

   Хранение — STATE.nut[cid] (общее хранилище, saveState). Демо-история
   не хранится: значения прошлых дней считаются детерминированно от
   клиента и даты, в хранилище лежит только то, что поправили руками.
   Так хранилище не пухнет от полугода еды у восьми клиентов.

   Все имена — с префиксом nut / NUT_: общие assets/*.js не должны
   пересекаться с инлайн-скриптами страниц.
   ═══════════════════════════════════════════════════════════════ */

/* DIA-1. Справочник показателей: порядок — как в недельной таблице.
   rule — правило нормы по умолчанию: min (не меньше), max (не больше),
   range (от–до), wmin / wmax (дней за неделю), goal (цель, без цвета), null.
   sum — итог за период: avg, days (число «да»), span (первый — последний). */
const NUT_IND = [
  {k:'cycle', n:'День цикла',  u:'',     sum:'span', rule:null,  type:'num', step:1,  fem:true},
  {k:'sleep', n:'Сон',         u:'ч',    sum:'avg',  rule:'min', type:'num', step:.5},
  {k:'weight',n:'Вес',         u:'кг',   sum:'avg',  rule:'goal',type:'num', step:.1},
  {k:'steps', n:'Шаги',        u:'',     sum:'avg',  rule:'min', type:'num', step:1},
  {k:'train', n:'Тренировка',  u:'',     sum:'days', rule:'wmin',type:'bool'},
  {k:'kcal',  n:'Калории',     u:'ккал', sum:'avg',  rule:'max', type:'num', step:1, auto:true},
  {k:'meals', n:'Приёмы пищи', u:'',     sum:'avg',  rule:'range',type:'num', step:1, auto:true},
  {k:'p',     n:'Белки',       u:'г',    sum:'avg',  rule:'min', type:'num', step:1, auto:true},
  {k:'f',     n:'Жиры',        u:'г',    sum:'avg',  rule:'max', type:'num', step:1, auto:true},
  {k:'c',     n:'Углеводы',    u:'г',    sum:'avg',  rule:'max', type:'num', step:1, auto:true},
  {k:'fib',   n:'Клетчатка',   u:'г',    sum:'avg',  rule:'min', type:'num', step:1, auto:true},
  {k:'alc',   n:'Алкоголь',    u:'',     sum:'days', rule:'wmax',type:'bool'}
];
const nutInd = k => NUT_IND.find(x => x.k === k);
const NUT_RULES = {min:'не меньше', max:'не больше', range:'от – до', wmin:'не меньше дней в неделю', wmax:'не больше дней в неделю', goal:'цель'};

/* NUT-1. Приёмы пищи; PRF-3 — доли по умолчанию */
const NUT_MEALS = [['br','Завтрак'],['sn1','Перекус'],['lu','Обед'],['sn2','Полдник'],['di','Ужин'],['late','Поздний ужин']];
const NUT_DIST0 = {br:30, sn1:10, lu:40, di:20};
const nutMealName = k => (NUT_MEALS.find(m => m[0] === k) || [0, ''])[1];

/* BOD-1. Обхваты; fat — нужен для % жира (у мужчин шея и талия, у женщин ещё ягодицы) */
const NUT_GIRTH = [
  {k:'neck',      n:'Шея',     fat:'mf', where:'Чуть ниже кадыка', how:'Смотрите вперёд, плечи расслаблены. Лента ровно по кругу: прилегает, но не давит.'},
  {k:'shoulders', n:'Плечи',             where:'По самой широкой линии — через верх плеч и лопатки', how:'Руки опущены, плечи расслаблены, ленту не затягивайте.'},
  {k:'chest',     n:'Грудь',             where:'По самой широкой части, обычно на уровне сосков', how:'Лента горизонтально по кругу. Запишите значение на выдохе.'},
  {k:'arm',       n:'Рука',              where:'По самой широкой части бицепса', how:'Рука опущена и расслаблена. Меряйте всегда одну и ту же руку.'},
  {k:'waist',     n:'Талия',   fat:'mf', where:'Самое узкое место, чуть выше пупка', how:'Живот не втягивайте. Запишите значение на выдохе.'},
  {k:'belly',     n:'Живот',             where:'По пупку', how:'Лента горизонтально, живот не втягивайте и не выпячивайте. Запишите на выдохе.'},
  {k:'glutes',    n:'Ягодицы', fat:'f',  where:'По самой широкой части ягодиц', how:'Стопы вместе, лента горизонтально по кругу.'},
  {k:'thigh',     n:'Бедро',             where:'Сразу под ягодичной складкой', how:'Вес на обе ноги, мышцы расслаблены. Меряйте всегда одну и ту же ногу.'}
];
/* BOD-3. Коэффициент физической активности */
const NUT_KFA = [[1.2,'Сидячий образ жизни'],[1.375,'Низкая активность'],[1.55,'Средняя активность'],[1.725,'Высокая активность'],[1.9,'Очень высокая активность']];
/* DIA-10. Самочувствие */
const NUT_MOOD = [['😣','Очень плохое'],['🙁','Плохое'],['😐','Нормальное'],['🙂','Хорошее'],['😄','Очень хорошее']];

/* NUT-9. Общая база продуктов: КБЖУ и клетчатка на 100 г, порции */
const NUT_FOOD = [
  {id:'oat',   n:'Овсяные хлопья',            b:'Ясно солнышко', k:352, p:12.3, f:6.2, c:61.8, fib:10, por:[['ст. ложка',12],['стакан',90]]},
  {id:'egg',   n:'Яйцо куриное',              k:157, p:12.7, f:11.5, c:0.7, fib:0, por:[['шт',55]]},
  {id:'milk',  n:'Молоко 2,5 %',              b:'Простоквашино', k:52, p:2.8, f:2.5, c:4.7, fib:0, por:[['стакан',250]], u:'ml'},
  {id:'cott',  n:'Творог 5 %',                b:'Савушкин', k:121, p:17.2, f:5, c:1.8, fib:0, por:[['пачка',180]]},
  {id:'yog',   n:'Йогурт греческий 2 %',      b:'Epica', k:66, p:9.6, f:2, c:3.2, fib:0, por:[['баночка',130]]},
  {id:'banana',n:'Банан',                     k:96, p:1.5, f:0.5, c:21, fib:1.7, por:[['шт',120]]},
  {id:'apple', n:'Яблоко',                    k:47, p:0.4, f:0.4, c:9.8, fib:2.4, por:[['шт',170]]},
  {id:'berry', n:'Черника',                   k:44, p:1.1, f:0.4, c:7.6, fib:3.1, por:[['горсть',60]]},
  {id:'bread', n:'Хлеб цельнозерновой',       b:'Хлебный дом', k:247, p:8.5, f:3.4, c:41, fib:7, por:[['ломтик',30]]},
  {id:'pb',    n:'Арахисовая паста',          b:'Nutco', k:588, p:25, f:50, c:20, fib:6, por:[['ч. ложка',10],['ст. ложка',20]]},
  {id:'chick', n:'Куриная грудка, варёная',   k:137, p:29.8, f:1.8, c:0.5, fib:0, por:[['порция',150]]},
  {id:'beef',  n:'Говядина тушёная',          k:232, p:16.8, f:18.3, c:0, fib:0, por:[['порция',150]]},
  {id:'salm',  n:'Лосось запечённый',         k:206, p:22, f:13, c:0, fib:0, por:[['порция',150]]},
  {id:'turk',  n:'Индейка, филе',             k:114, p:23.6, f:1.7, c:0, fib:0, por:[['порция',150]]},
  {id:'rice',  n:'Рис варёный',               k:116, p:2.2, f:0.5, c:24.9, fib:0.4, por:[['порция',180]]},
  {id:'buck',  n:'Гречка варёная',            k:110, p:4.2, f:1.1, c:21.3, fib:2.7, por:[['порция',180]]},
  {id:'pasta', n:'Макароны из твёрдых сортов, варёные', k:131, p:5, f:1.1, c:25, fib:1.8, por:[['порция',200]]},
  {id:'potato',n:'Картофель отварной',        k:82, p:2, f:0.4, c:16.7, fib:1.8, por:[['шт',120]]},
  {id:'salad', n:'Салат овощной с маслом',    k:78, p:1.2, f:5.6, c:5.4, fib:2, por:[['порция',200]]},
  {id:'broc',  n:'Брокколи на пару',          k:35, p:2.8, f:0.4, c:4, fib:3.3, por:[['порция',150]]},
  {id:'soup',  n:'Борщ',                      k:49, p:1.1, f:2.2, c:6.7, fib:1.4, por:[['тарелка',300]]},
  {id:'cheese',n:'Сыр полутвёрдый',           b:'Ламбер', k:360, p:24, f:29, c:0, fib:0, por:[['ломтик',20]]},
  {id:'nuts',  n:'Миндаль',                   k:609, p:18.6, f:53.7, c:13, fib:7, por:[['горсть',30]]},
  {id:'prot',  n:'Протеин сывороточный',      b:'Optimum Nutrition', k:375, p:78, f:5, c:6, fib:0, por:[['мерная ложка',30]]},
  {id:'bar',   n:'Протеиновый батончик',      b:'Bombbar', k:350, p:30, f:10, c:20, fib:12, por:[['шт',60]]},
  {id:'kefir', n:'Кефир 1 %',                 k:40, p:3, f:1, c:4, fib:0, por:[['стакан',250]], u:'ml'},
  {id:'avoc',  n:'Авокадо',                   k:160, p:2, f:14.7, c:1.8, fib:6.7, por:[['шт',140]]},
  {id:'tuna',  n:'Тунец в собственном соку',  b:'Fortuna', k:96, p:21, f:1, c:0, fib:0, por:[['банка',185]]},
  {id:'pizza', n:'Пицца Маргарита',           k:250, p:11, f:9, c:31, fib:2, por:[['кусок',110]]},
  {id:'choc',  n:'Шоколад горький 72 %',      b:'Бабаевский', k:550, p:8, f:38, c:36, fib:10, por:[['долька',5]]},
  {id:'coffee',n:'Капучино',                  k:42, p:2.2, f:2.1, c:3.4, fib:0, por:[['чашка',250]], u:'ml'},
  {id:'wine',  n:'Вино красное сухое',        k:68, p:0.2, f:0, c:0.3, fib:0, por:[['бокал',150]], u:'ml'},
  {id:'beer',  n:'Пиво светлое',              k:42, p:0.3, f:0, c:4.6, fib:0, por:[['бутылка',500]], u:'ml'}
];
const nutFoodById = id => NUT_FOOD.find(x => x.id === id) || (STATE.nutOwn || []).find(x => x.id === id);

/* ── даты ── */
const nutMon = d => { const x = D(d), w = (x.getDay() + 6) % 7; return addDays(d, -w) };
const nutWd = d => (D(d).getDay() + 6) % 7;            /* 0 — понедельник */
const NUT_WD = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const nutDays = (from, to) => { const out = []; for(let d = from; d <= to; d = addDays(d, 1)) out.push(d); return out };

/* ── числа ── */
const nutR = (v, s = 1) => Math.round(v / s) * s;
const nutN = (v, dig = 0) => v == null || !isFinite(v) ? '—' : (dig ? (Math.round(v * 10 ** dig) / 10 ** dig).toFixed(dig).replace(/0+$/, '').replace(/\.$/, '') : String(Math.round(v))).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const nutFmt = (k, v) => { if(v == null) return '—'; const I = nutInd(k);
  if(I && I.type === 'bool') return v ? 'да' : 'нет';
  if(k === 'weight') return nutN(v, 1); if(k === 'sleep') return nutN(v, 1);
  return nutN(v) };
const nutUnit = k => (nutInd(k) || {}).u || '';

/* ── детерминированный «случай» для демо ── */
const nutHash = s => { let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 };
const nutRnd = s => { let t = nutHash(s) + 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };

/* ═══ Хранилище клиента ═══ */
const NUT_HIST = 182;                                   /* дней демо-истории */
const nutFem = cid => (client(cid) || {}).sex === 'ж';
const nutDemo = cid => cid !== 'c7' && !(typeof NEWTR !== 'undefined' && NEWTR) && !!client(cid);
const nutStart = cid => nutDemo(cid) ? addDays(TODAY, -NUT_HIST) : TODAY;

function nutC(cid){
  const all = STATE.nut ||= {};
  if(all[cid]) return all[cid];
  const c = client(cid) || {}, fem = c.sex === 'ж', demo = nutDemo(cid);
  const on = Object.fromEntries(NUT_IND.map(x => [x.k, !x.fem || fem]));
  const x = all[cid] = {on, norms:{}, dist:{v:Object.assign({}, NUT_DIST0), by:'trainer', at:addDays(TODAY, -60)}, kfa:1.55, def:-15, days:{}, notes:{}, food:{}, meas:null, chk:null, chkEvery:3};
  if(demo){
    /* нормы тренера — с понедельника шесть недель назад; шаги клиент поднял сам */
    const from = nutMon(addDays(TODAY, -42)), kcal = nutDemoKcal(cid);
    const N = (k, rule, v, v2, by = 'trainer', f = from) => { x.norms[k] = [{from:f, rule, v, v2, by, at:f}] };
    const p = Math.round((c.w || 70) * (fem ? 1.6 : 1.9)), f = Math.round(kcal * .27 / 9), cc = Math.round((kcal - p * 4 - f * 9) / 4);
    N('kcal', 'max', kcal); N('p', 'min', p); N('f', 'max', f); N('c', 'max', cc); N('fib', 'min', fem ? 25 : 30);
    N('sleep', 'min', fem ? 8 : 7.5); N('steps', 'min', 8000); N('meals', 'range', 3, 5);
    N('train', 'wmin', 3); N('alc', 'wmax', 1); N('weight', 'goal', Math.round((c.w || 70) * (fem ? .94 : .95)));
    x.norms.steps.push({from:addDays(TODAY, -10), rule:'min', v:10000, by:'client', at:addDays(TODAY, -10), prev:8000});
  } else if(cid === 'c7'){ /* новичок: всё включено, норм нет */ }
  saveState();
  return x;
}
/* Калории по замеру по умолчанию — для демо-нормы */
function nutDemoKcal(cid){ const c = client(cid) || {}, fem = c.sex === 'ж';
  const lean = (c.w || 70) * (1 - (fem ? .28 : .17)); return nutR((370 + 21.6 * lean) * 1.55 * .85, 50) }

/* DIA-3. Набор показателей */
const nutOn = (cid, k) => { const I = nutInd(k); if(I && I.fem && !nutFem(cid)) return false; return !!nutC(cid).on[k] };
const nutSetOn = (cid, k, v) => { nutC(cid).on[k] = !!v; saveState() };
const nutList = (cid, keys) => (keys || NUT_IND.map(x => x.k)).filter(k => nutOn(cid, k));
/* DIA-2. Шаблон тренера */
const nutTpl = () => STATE.nutTpl ||= Object.fromEntries(NUT_IND.map(x => [x.k, true]));

/* DIA-4. Нормы с историей: действует последняя заданная с from ≤ дата */
function nutNorm(cid, k, d = TODAY){
  const arr = (nutC(cid).norms[k] || []).filter(n => n.from <= d);
  return arr.length ? arr.sort((a, b) => a.from.localeCompare(b.from) || (a.at || '').localeCompare(b.at || ''))[arr.length - 1] : null;
}
/* Ближайшая норма, которая начнёт действовать позже (норма тренера с понедельника) */
const nutNormNext = (cid, k, d = TODAY) => (nutC(cid).norms[k] || []).filter(n => n.from > d).sort((a, b) => a.from.localeCompare(b.from))[0] || null;
function nutSetNorm(cid, k, o, by, from){
  const prev = nutNorm(cid, k), I = nutInd(k);
  const n = {from: from || TODAY, rule: o.rule || (prev && prev.rule) || I.rule, v: o.v, v2: o.v2, by, at: TODAY, pct: o.pct};
  if(prev) n.prev = prev.v;
  const arr = (nutC(cid).norms[k] ||= []).filter(x => !(x.from === n.from));
  arr.push(n); nutC(cid).norms[k] = arr;
  /* DIA-11: клиент поменял норму тренера — событие тренеру */
  if(by === 'client' && prev && prev.by === 'trainer') (STATE.nutEv ||= []).push({cid, t:'norm', k, d:TODAY, from:prev.v, to:o.v});
  saveState();
}
const nutClearNorm = (cid, k) => { delete nutC(cid).norms[k]; saveState() };
const nutNormTx = (n, k, short) => { if(!n) return 'не задана'; const u = nutUnit(k), U = u ? ' ' + u : '';
  if(n.rule === 'range') return nutFmt(k, n.v) + '–' + nutFmt(k, n.v2) + U;
  if(n.rule === 'wmin') return (short ? '≥ ' : 'не меньше ') + n.v + ' ' + plural3(n.v, 'дня', 'дней', 'дней') + (short ? '' : ' в неделю');
  if(n.rule === 'wmax') return (short ? '≤ ' : 'не больше ') + n.v + ' ' + plural3(n.v, 'дня', 'дней', 'дней') + (short ? '' : ' в неделю');
  if(n.rule === 'goal') return nutFmt(k, n.v) + U;
  return (short ? (n.rule === 'min' ? '≥ ' : '≤ ') : (n.rule === 'min' ? 'не меньше ' : 'не больше ')) + nutFmt(k, n.v) + U };
const nutByTx = n => !n ? '' : n.by === 'client' ? 'Задал клиент' : 'Задал тренер';

/* DIA-7. Цвет: ok / bad / '' (нейтральный) */
function nutCheck(n, v){
  if(!n || v == null || n.rule === 'goal') return '';
  if(n.rule === 'min' || n.rule === 'wmin') return v >= n.v ? 'ok' : 'bad';
  if(n.rule === 'max' || n.rule === 'wmax') return v <= n.v ? 'ok' : 'bad';
  if(n.rule === 'range') return v >= n.v && v <= n.v2 ? 'ok' : 'bad';
  return '';
}
const nutState = (cid, k, d, v) => { const I = nutInd(k); if(I.rule === 'wmin' || I.rule === 'wmax') return ''; return nutCheck(nutNorm(cid, k, d), v) };

/* PRF-3. Распределение калорий */
const nutDist = cid => nutC(cid).dist.v;
const nutDistBy = cid => nutC(cid).dist.by;
const nutMealsOn = cid => NUT_MEALS.filter(([k]) => nutDist(cid)[k] > 0);
const nutSetDist = (cid, v, by) => { nutC(cid).dist = {v, by, at:TODAY}; saveState() };
const nutMealKcal = (cid, m, d = TODAY) => { const n = nutNorm(cid, 'kcal', d); return n ? Math.round(n.v * (nutDist(cid)[m] || 0) / 100) : null };

/* ═══ Еда (NUT) ═══ */
const nutPos = (food, g) => { const r = g / 100; return {id:food.id, n:food.n, g, ...(food.u === 'ml' ? {u:'ml'} : {}), kcal:Math.round(food.k * r), p:+(food.p * r).toFixed(1), f:+(food.f * r).toFixed(1), c:+(food.c * r).toFixed(1), fib:+((food.fib || 0) * r).toFixed(1)} };
const nutTot = items => items.reduce((s, x) => { ['kcal','p','f','c','fib'].forEach(k => s[k] += +x[k] || 0); return s }, {kcal:0, p:0, f:0, c:0, fib:0});

/* Демо-день еды: по включённым приёмам, около нормы ±15 %; сегодня — до обеда */
const NUT_DEMO_MENU = {
  br:  [[['oat',70],['milk',200],['banana',120]], [['egg',165],['bread',60],['cheese',20],['coffee',250]], [['cott',180],['berry',60],['pb',15]], [['yog',130],['oat',50],['apple',170]]],
  sn1: [[['apple',170],['nuts',30]], [['prot',30],['banana',120]], [['bar',60]], [['kefir',250],['bread',30]]],
  lu:  [[['chick',180],['rice',200],['salad',200]], [['soup',300],['beef',150],['bread',30]], [['turk',170],['buck',200],['broc',150]], [['salm',150],['potato',240],['salad',150]]],
  sn2: [[['yog',130],['berry',60]], [['cott',180]], [['nuts',30],['apple',170]]],
  di:  [[['salm',160],['buck',150],['broc',200]], [['chick',170],['pasta',180],['salad',150]], [['tuna',185],['potato',240],['salad',200]], [['egg',110],['avoc',100],['bread',60]], [['pizza',330]]],
  late:[[['kefir',250]], [['cott',120]]]
};
function nutDemoFood(cid, d){
  if(!nutDemo(cid) || d > TODAY || d < nutStart(cid)) return {};
  const r = s => nutRnd(cid + d + s);
  if(r('skip') < .06 && d !== TODAY) return {};               /* пропуск — день без еды */
  const out = {}, meals = nutMealsOn(cid), n = nutNorm(cid, 'kcal', d), goal = n ? n.v : 2200;
  const scale = .85 + r('sc') * .3 + (nutWd(d) >= 5 ? .08 : 0);
  meals.forEach(([m]) => {
    if(d === TODAY && !['br','sn1','lu'].includes(m)) return;
    if(m !== 'br' && m !== 'lu' && m !== 'di' && r('mm' + m) < .25) return;
    const pool = NUT_DEMO_MENU[m] || NUT_DEMO_MENU.sn1, set = pool[Math.floor(r('set' + m) * pool.length)];
    const share = (nutDist(cid)[m] || 10) / 100, base = set.reduce((s, [id, g]) => s + nutFoodById(id).k * g / 100, 0);
    const k = Math.max(.6, Math.min(1.6, goal * share * scale / base));
    out[m] = set.map(([id, g]) => nutPos(nutFoodById(id), Math.round(g * k / 5) * 5));
  });
  if(nutWd(d) === 5 && r('alc') < .5) (out.di ||= []).push(nutPos(nutFoodById('wine'), 300));
  return out;
}
const nutFood = (cid, d) => { const s = nutC(cid).food[d]; return s ? s : nutDemoFood(cid, d) };
const nutFoodEdit = (cid, d) => { const x = nutC(cid); if(!x.food[d]) x.food[d] = JSON.parse(JSON.stringify(nutDemoFood(cid, d))); return x.food[d] };
const nutAddFood = (cid, d, m, pos) => { (nutFoodEdit(cid, d)[m] ||= []).push(pos); saveState() };
const nutDelFood = (cid, d, m, i) => { const f = nutFoodEdit(cid, d); (f[m] || []).splice(i, 1); if(f[m] && !f[m].length) delete f[m]; saveState() };
const nutDayFood = (cid, d) => { const f = nutFood(cid, d); return Object.values(f).flat() };
const nutDayTot = (cid, d) => nutTot(nutDayFood(cid, d));
/* История и избранное для поиска (NUT-2) */
const nutRecent = cid => { const seen = new Set(), out = []; for(let i = 0; i < 14 && out.length < 8; i++) nutDayFood(cid, addDays(TODAY, -i)).forEach(p => { if(!seen.has(p.id)){ seen.add(p.id); out.push(p.id) } }); return out };
const nutFav = cid => nutC(cid).fav ||= ['oat','chick','cott'];

/* ═══ Значения дня (DIA-5, DIA-6) ═══ */
function nutDemoVal(cid, d, k){
  if(!nutDemo(cid) || d > TODAY || d < nutStart(cid)) return null;
  const c = client(cid) || {}, r = s => nutRnd(cid + d + k + s), age = (D(TODAY) - D(d)) / 864e5;
  if(nutRnd(cid + d + 'gap') < .05 && d !== TODAY) return null;       /* день не заполнен */
  if(d === TODAY && !['weight','sleep','cycle','train'].includes(k)) return null;
  switch(k){
    case 'sleep': return Math.round((6 + r('') * 2.5) * 2) / 2;
    case 'steps': return Math.round((5200 + r('') * 8000) / 10) * 10;
    case 'weight': { const w0 = c.w || 70; const drift = age / NUT_HIST * (c.sex === 'ж' ? 3 : 4); return Math.round((w0 + drift - .6 + r('') * 1.2) * 10) / 10 }
    /* тренировка дня отмечена выполненной — общая отметка кабинета и приложения (data.js) */
    case 'train': if(typeof dayDoneBy === 'function' && typeof cliDay === 'function'){ const x = cliDay(cid, d); return !!(x && x.blocks && x.blocks.length && dayDoneBy(cid, d)) }
      return [0, 1, 3, 5].includes(nutWd(d)) ? r('') > .12 : r('') > .9;
    case 'alc': return nutWd(d) === 5 ? r('') < .5 : nutWd(d) === 4 ? r('') < .15 : false;
    case 'cycle': { if(c.sex !== 'ж') return null; const start = addDays(TODAY, -9); const n = Math.round((D(d) - D(start)) / 864e5); return ((n % 28) + 28) % 28 + 1 }
  }
  return null;
}
/* Значение показателя за день: {v, src} — src: manual · food · train · null */
function nutVal(cid, d, k){
  const man = (nutC(cid).days[d] || {})[k];
  if(man !== undefined && man !== null) return {v:man, src:'manual'};
  const I = nutInd(k);
  if(I.auto){ const items = nutDayFood(cid, d); if(!items.length) return null;
    if(k === 'meals') return {v:Object.values(nutFood(cid, d)).filter(a => a.length).length, src:'food'};
    return {v:Math.round(nutTot(items)[k]), src:'food'} }
  const v = nutDemoVal(cid, d, k);
  if(v == null) return null;
  return {v, src: k === 'train' ? 'train' : 'demo'};
}
const nutV = (cid, d, k) => { const x = nutVal(cid, d, k); return x ? x.v : null };
const nutSetVal = (cid, d, k, v, by) => { const c = nutC(cid), day = c.days[d] ||= {};
  if(v === null || v === undefined || v === ''){
    /* очистка: ручное значение уходит; у «демо» показателей фиксируем пустоту */
    if(nutInd(k).auto) delete day[k]; else day[k] = null; }
  else day[k] = v;
  /* кто внёс: тренер может поставить значение за клиента — отмечаем, клиент видит «внёс тренер» */
  const bm = c.by ||= {};
  if(by === 'trainer' && v !== null && v !== undefined && v !== '') (bm[d] ||= {})[k] = 'trainer';
  else if(bm[d]) { delete bm[d][k]; if(!Object.keys(bm[d]).length) delete bm[d]; }
  saveState() };
/* Значение дня внёс тренер */
const nutByTrainer = (cid, d, k) => ((nutC(cid).by || {})[d] || {})[k] === 'trainer';
/* Набор замеров (BOD-1): тренер выбирает, какие обхваты клиент видит в «Дневнике»; по умолчанию все */
const nutGirthOn = (cid, k) => (nutC(cid).girth || {})[k] !== false;
const nutSetGirthOn = (cid, k, v) => { (nutC(cid).girth ||= {})[k] = !!v; saveState() };
const nutGirths = cid => NUT_GIRTH.filter(g => nutGirthOn(cid, g.k));
/* Очистка значения без автоисточника — поле пустое, а не демо */
const nutHasVal = (cid, d, k) => { const day = nutC(cid).days[d] || {}; if(k in day && day[k] === null && !nutInd(k).auto) return false; return nutVal(cid, d, k) != null };
const nutGet = (cid, d, k) => { const day = nutC(cid).days[d] || {}; if(k in day && day[k] === null && !nutInd(k).auto) return null; return nutVal(cid, d, k) };

/* DIA-10. Заметка дня */
function nutNote(cid, d){
  const s = nutC(cid).notes[d]; if(s !== undefined) return s;
  if(!nutDemo(cid) || d >= TODAY || d < nutStart(cid) || nutRnd(cid + d + 'nt') < .2) return null;
  const r = nutRnd(cid + d + 'md'), m = r < .05 ? 1 : r < .15 ? 2 : r < .45 ? 3 : r < .85 ? 4 : 5;
  const tx = nutRnd(cid + d + 'tx') < .22 ? ['Плохо спал, тренировка тяжело', 'Отлично себя чувствую, лёгкость', 'Болят ноги после вчерашнего', 'Голова болит весь день', 'Много работы, перекусывал на бегу', 'Был в гостях, переел', 'Энергии много, прошёл пешком до работы'][Math.floor(nutRnd(cid + d + 'tq') * 7)] : '';
  return {m, tx};
}
const nutSetNote = (cid, d, o) => { nutC(cid).notes[d] = o; saveState() };

/* ═══ Замеры и состав тела (BOD) ═══ */
function nutDemoMeas(cid){
  const c = client(cid) || {}, fem = c.sex === 'ж', out = [];
  if(!nutDemo(cid)) return out;
  const B = fem ? {neck:33, shoulders:104, chest:93, arm:28.5, waist:74, belly:82, glutes:101, thigh:57}
                : {neck:40, shoulders:121, chest:104, arm:36.5, waist:88, belly:93, glutes:101, thigh:58};
  const sc = (c.w || (fem ? 62 : 82)) / (fem ? 62 : 82);
  for(let i = 12; i >= 0; i--){
    const d = addDays(nutMon(TODAY), -i * 14 - 1), t = i / 12, row = {date:d};
    NUT_GIRTH.forEach(({k}) => { const loss = ['waist','belly','glutes','thigh'].includes(k) ? (k === 'belly' ? 5 : 3.5) : k === 'arm' ? -.8 : 1;
      row[k] = Math.round((B[k] * Math.sqrt(sc) + loss * t + (nutRnd(cid + d + k) - .5) * .8) * 2) / 2 });
    out.push(row);
  }
  return out;
}
const nutMeas = cid => { const x = nutC(cid); return (x.meas || nutDemoMeas(cid)).slice().sort((a, b) => a.date.localeCompare(b.date)) };
const nutMeasAt = (cid, d) => nutMeas(cid).find(m => m.date === d) || null;
const nutMeasLast = (cid, d = TODAY) => nutMeas(cid).filter(m => m.date <= d).pop() || null;
/* Прошлое значение обхвата (до даты) — серым в пустом поле (CLI-13) */
const nutMeasPrev = (cid, d, k) => { const a = nutMeas(cid).filter(m => m.date < d && m[k] != null); return a.length ? a[a.length - 1][k] : null };
function nutSetMeas(cid, d, k, v){
  const x = nutC(cid); if(!x.meas) x.meas = nutDemoMeas(cid);
  let row = x.meas.find(m => m.date === d); if(!row){ row = {date:d}; x.meas.push(row) }
  if(v == null || v === '') delete row[k]; else row[k] = v;
  if(Object.keys(row).length === 1) x.meas = x.meas.filter(m => m !== row);
  saveState();
}
/* Вес на дату: из дневника за эту дату, иначе последний внесённый (BOD-2) */
const nutWeightAt = (cid, d) => { for(let i = 0; i < 400; i++){ const x = nutGet(cid, addDays(d, -i), 'weight'); if(x) return x.v } return (client(cid) || {}).w || null };
/* BOD-2. % жира по формуле ВМС США; null + need — чего не хватает */
function nutBody(cid, m, d){
  const c = client(cid) || {}, fem = c.sex === 'ж', h = c.h, w = nutWeightAt(cid, d || (m && m.date) || TODAY);
  const need = [];
  if(!h) need.push('рост'); if(!m || m.neck == null) need.push('шея'); if(!m || m.waist == null) need.push('талия'); if(fem && (!m || m.glutes == null)) need.push('ягодицы');
  if(need.length) return {need};
  const lg = Math.log10;
  const fat = fem ? 495 / (1.29579 - .35004 * lg(m.waist + m.glutes - m.neck) + .221 * lg(h)) - 450
                  : 495 / (1.0324 - .19077 * lg(m.waist - m.neck) + .15456 * lg(h)) - 450;
  if(!isFinite(fat) || fat <= 0) return {need:['проверьте обхваты']};
  const fatKg = w * fat / 100, lean = w - fatKg, bmr = 370 + 21.6 * lean;
  return {fat:Math.round(fat * 10) / 10, fatKg:Math.round(fatKg * 10) / 10, lean:Math.round(lean * 10) / 10, bmr:Math.round(bmr), w};
}
/* BOD-3. Норма калорий из последнего замера */
function nutKcalCalc(cid){
  const x = nutC(cid), m = nutMeasLast(cid), b = nutBody(cid, m);
  if(b.need) return null;
  const keep = b.bmr * x.kfa, goal = keep * (1 + (x.def || 0) / 100);
  return {bmr:b.bmr, keep:Math.round(keep), goal:Math.round(goal), date:m.date};
}

/* ═══ Итоги: неделя и период ═══ */
/* Итог показателя за дни по DIA-1: {v, n (заполнено), of (дней)} */
function nutAgg(cid, k, days){
  const I = nutInd(k), vals = days.map(d => nutGet(cid, d, k)).filter(Boolean).map(x => x.v);
  const past = days.filter(d => d <= TODAY);
  if(I.sum === 'days') return {v:vals.filter(Boolean).length, n:vals.length, of:past.length};
  if(I.sum === 'span') return {v:vals.length ? vals[0] + '–' + vals[vals.length - 1] : null, n:vals.length, of:past.length, span:true};
  return {v:vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null, n:vals.length, of:past.length};
}
/* Цвет итога недели: недельные нормы — по числу дней; остальные — по среднему */
const nutAggState = (cid, k, days, a) => { const n = nutNorm(cid, k, days[days.length - 1] > TODAY ? TODAY : days[days.length - 1]); if(a.v == null || a.span) return ''; return nutCheck(n, k === 'weight' ? null : a.v) };
/* Сколько норм нарушено за неделю (для события «итоги недели») */
const nutWeekBad = (cid, mon) => { const days = nutDays(mon, addDays(mon, 6)); return nutList(cid).filter(k => nutAggState(cid, k, days, nutAgg(cid, k, days)) === 'bad').length };
/* Серия для графика: по дням или по неделям */
function nutSeries(cid, k, from, to, byWeek){
  if(!byWeek) return nutDays(from, to).map(d => { const x = nutGet(cid, d, k); return {d, v:x ? (nutInd(k).type === 'bool' ? (x.v ? 1 : 0) : x.v) : null, st:x ? nutState(cid, k, d, x.v) : '', fut:d > TODAY} });
  const out = []; for(let m = nutMon(from); m <= to; m = addDays(m, 7)){ const days = nutDays(m, addDays(m, 6)), a = nutAgg(cid, k, days);
    out.push({d:m, v:a.span ? null : a.v, st:nutAggState(cid, k, days, a), fut:m > TODAY}) }
  return out;
}
/* Средняя самочувствия за дни */
const nutMoodAvg = (cid, days) => { const a = days.map(d => nutNote(cid, d)).filter(Boolean).map(n => n.m); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null };

/* ═══ Чекпоинты (CHK) ═══ */
function nutChk(cid){
  const x = nutC(cid); if(x.chk) return x.chk;
  if(!nutDemo(cid)) return x.chk = [];
  const ms = nutMeas(cid), pick = [0, Math.floor(ms.length / 2), ms.length - 1];
  return x.chk = pick.map((i, j) => { const m = ms[i], b = nutBody(cid, m);
    return {date:m.date, w:b.w || nutWeightAt(cid, m.date), fat:b.fat, waist:m.waist, chest:m.chest, glutes:m.glutes, start:j === 0} });
}
const nutChkDue = cid => { const a = nutChk(cid), last = a[a.length - 1]; if(!last) return true; return addDays(last.date, Math.round(nutC(cid).chkEvery * 30.4)) <= TODAY };

/* DIA-11. События дневника для тренера (лента карточки) */
function nutEvents(cid){
  const out = [], c = client(cid); if(!c) return out;
  const mon = nutMon(TODAY), prev = addDays(mon, -7), days = nutDays(prev, addDays(prev, 6));
  out.push({d:mon, t:'week', tx:`Итоги недели ${dm(prev)}–${dm(addDays(prev, 6))}: нарушено норм — ${nutWeekBad(cid, prev)}, самочувствие ${nutN(nutMoodAvg(cid, days) || 0, 1)} из 5`});
  for(let i = 1; i <= 14; i++){ const d = addDays(TODAY, -i), n = nutNote(cid, d); if(n && n.tx) out.push({d, t:'note', tx:`Заметка дня: ${NUT_MOOD[n.m - 1][0]} «${n.tx}»`}) }
  (STATE.nutEv || []).filter(e => e.cid === cid).forEach(e => out.push({d:e.d, t:'norm', tx:`Клиент изменил норму «${nutInd(e.k).n}»: ${nutFmt(e.k, e.from)} → ${nutFmt(e.k, e.to)}`}));
  Object.values(nutC(cid).norms).flat().filter(n => n.by === 'client' && n.prev != null && n.at >= addDays(TODAY, -30)).forEach(n => {
    const k = Object.keys(nutC(cid).norms).find(kk => nutC(cid).norms[kk].includes(n));
    if(!(STATE.nutEv || []).some(e => e.cid === cid && e.k === k && e.d === n.at)) out.push({d:n.at, t:'norm', tx:`Клиент изменил норму «${nutInd(k).n}»: ${nutFmt(k, n.prev)} → ${nutFmt(k, n.v)}`}) });
  const calc = nutKcalCalc(cid), cur = nutNorm(cid, 'kcal');
  if(calc && cur && Math.abs(nutR(calc.goal, 10) - cur.v) >= 30) out.push({d:mon, t:'kcal', tx:`По замеру ${dm(calc.date)} норма калорий — ${nutN(nutR(calc.goal, 10))} ккал (сейчас ${nutN(cur.v)})`, kcal:nutR(calc.goal, 10)});
  return out.sort((a, b) => b.d.localeCompare(a.d));
}
