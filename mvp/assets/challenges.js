/* ═══════════════════════════════════════════════════════════════
   ЧЕЛЛЕНДЖИ (CHL-1…CHL-15) — общая модель кабинета и обоих приложений

   Челлендж — один блок, который тренер публикует всем своим клиентам,
   с датами старта и конца и своим лидербордом в каждой группе
   масштабирования. Подключается после data.js на страницах кабинета,
   в конструкторе, в тренерском и клиентском приложениях.

   Хранение — в STATE.chl (общее хранилище кабинета и приложений):
     list — челленджи: {id, title, desc, start, end, pub, pubAt, at, metric, groups}
            groups — вкладки масштабирования: {id, n, blk}; blk — id блока-задания
            metric — показатель, если настройка комплекса его не задаёт (CHL-4):
            {k: 'kg'|'reps'|'time'|'rp', better: 'more'|'less'}
     res  — попытки: {id, ch, g, cid, date, v, mod, at}
            v — значения по типу: {m,s} время, {r,p} раунды + повторы,
            {r} раунды/повторы, {w} вес; у «на время» с лимитом — {cap:true, reps}

   Задание группы — блок в TPL с inline:true и chl:<id>: в базе блоков его нет
   (tplLive отсекает inline), а правится он тем же конструктором, что и любой
   блок базы (constructor.html?tpl=<blk>&chl=<id>).
   ═══════════════════════════════════════════════════════════════ */

const CHL_MON = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const chlDay = s => { const d = D(s); return d.getDate() + ' ' + CHL_MON[d.getMonth()] };
const chlRange = ch => { const a = D(ch.start), b = D(ch.end);
  return a.getMonth() === b.getMonth() ? a.getDate() + '–' + chlDay(ch.end) : chlDay(ch.start) + ' – ' + chlDay(ch.end) };

/* ── демо: у тренера из коробки четыре челленджа во всех состояниях ── */
const CHL_DEMO_TPL = [
  {id:'chb1', lvl:'блок', own:true, inline:true, chl:'ch1', at:TODAY, used:0, kind:'complex', title:'«Fran»', fmt:'For time 8',
   items:[['3305','21-15-9',43,'кг'],['0652','21-15-9']]},
  {id:'chb2', lvl:'блок', own:true, inline:true, chl:'ch1', at:TODAY, used:0, kind:'complex', title:'«Fran»', fmt:'For time 8',
   items:[['3305','21-15-9',30,'кг'],[TXT_TAG,'21-15-9 Подтягивания в резине']]},
  {id:'chb3', lvl:'блок', own:true, inline:true, chl:'ch2', at:TODAY, used:0, kind:'complex', title:'Новогодний AMRAP', fmt:'AMRAP 12',
   items:[['own_wb','12',9,'кг'],['own_box','12'],['0652','12']]},
  {id:'chb4', lvl:'блок', own:true, inline:true, chl:'ch2', at:TODAY, used:0, kind:'complex', title:'Новогодний AMRAP', fmt:'AMRAP 12',
   items:[['own_wb','12',6,'кг'],['own_box','12'],[TXT_TAG,'12 Тяга в наклоне с резиной']]},
  {id:'chb5', lvl:'блок', own:true, inline:true, chl:'ch3', at:TODAY, used:0, kind:'strength', title:'Становая · максимум',
   items:[['0032','1']]},
  {id:'chb6', lvl:'блок', own:true, inline:true, chl:'ch4', at:TODAY, used:0, kind:'complex', title:'«Cindy»', fmt:'AMRAP 20',
   items:[['0652','5'],['0662','10'],['0043','15']]},
  {id:'chb7', lvl:'блок', own:true, inline:true, chl:'ch4', at:TODAY, used:0, kind:'complex', title:'«Cindy»', fmt:'AMRAP 20',
   items:[[TXT_TAG,'5 Подтягивания в резине'],[TXT_TAG,'10 Отжимания с колен'],['0043','15']]},
];
/* обложки демо — фото из онбординга; у «Новогоднего AMRAP» обложки нет, у клиента — заглушка */
const CHL_DEMO_COVER = {ch1:'onboarding/img/kb.jpg', ch3:'onboarding/img/poster.jpg', ch4:'onboarding/img/class.jpg'};
function chlDemo(){
  const d = n => addDays(TODAY, n);
  const list = [
    {id:'ch1', title:'Декабрьский Fran', desc:'Классика на время. Трастеры и подтягивания 21-15-9, лимит 8 минут. Делайте в любой день до конца челленджа — в зачёт идёт лучшая попытка.',
     start:d(-5), end:d(9), pub:true, pubAt:d(-6), at:d(-7), cover:CHL_DEMO_COVER.ch1, groups:[{id:'g1', n:'RX', blk:'chb1'}, {id:'g2', n:'Scaled', blk:'chb2'}]},
    {id:'ch2', title:'Новогодний AMRAP', desc:'12 минут, максимум раундов. Встречаем Новый год в хорошей форме.',
     start:d(10), end:d(24), pub:true, pubAt:d(-1), at:d(-2), cover:'', groups:[{id:'g1', n:'Мужчины', blk:'chb3'}, {id:'g2', n:'Женщины', blk:'chb4'}]},
    {id:'ch3', title:'Становая · максимум', desc:'Разовый максимум в становой тяге. Разминайтесь по схеме из тренировки.',
     start:d(14), end:d(42), pub:false, at:d(-1), cover:CHL_DEMO_COVER.ch3, metric:{k:'kg', better:'more'}, groups:[{id:'g1', n:'', blk:'chb5'}]},
    {id:'ch4', title:'Ноябрьская Cindy', desc:'20 минут: 5 подтягиваний, 10 отжиманий, 15 приседаний. Сколько раундов успеете?',
     start:d(-40), end:d(-12), pub:true, pubAt:d(-41), at:d(-42), cover:CHL_DEMO_COVER.ch4, groups:[{id:'g1', n:'RX', blk:'chb6'}, {id:'g2', n:'Scaled', blk:'chb7'}]},
  ];
  const R = (ch, g, cid, day, v, mod) => ({id:'r' + ch + g + cid + day, ch, g, cid, date:d(day), v, mod:!!mod, at:d(day)});
  const res = [
    R('ch1','g1','c3',-4,{m:4,s:50}), R('ch1','g1','c3',-1,{m:4,s:12}), R('ch1','g1','c5',-3,{m:5,s:40}),
    R('ch1','g1','c6',-2,{m:6,s:5}), R('ch1','g1','c7',-2,{cap:true, reps:78}),
    R('ch1','g2','c2',-3,{m:6,s:30},true), R('ch1','g2','c4',-1,{m:5,s:55}),
    R('ch4','g1','c1',-30,{r:18,p:7}), R('ch4','g1','c3',-28,{r:21,p:3}), R('ch4','g1','c5',-20,{r:17,p:12}), R('ch4','g1','c6',-15,{r:18,p:7}),
    R('ch4','g2','c2',-25,{r:16,p:0}), R('ch4','g2','c4',-18,{r:19,p:10}, true),
  ];
  return {list, res};
}
/* Демо — только у демо-тренера: у нового кабинета клиентов нет, и челленджей тоже */
if(!STATE.chl) STATE.chl = CLIENTS.length && !NEWTR ? chlDemo() : {list:[], res:[]};
/* задания демо — по самим челленджам: в сохранённом состоянии челлендж мог остаться,
   а его задания — нет; без них тип результата падал в «вес» и у Cindy было «0 кг» */
CHL_DEMO_TPL.forEach(t => { if(!tplById(t.id) && STATE.chl.list.some(c => c.id === t.chl)) TPL.push(t) });
const CHL = STATE.chl.list, CHLRES = STATE.chl.res;
/* обложки демо; у сохранённых до обложек челленджей поля нет — ставим один раз */
CHL.forEach(c => { if(!('cover' in c)) c.cover = CHL_DEMO_COVER[c.id] || '' });
const chlSave = () => saveState();

const chlById = id => CHL.find(c => c.id === id);
const chlGroup = (ch, gid) => ch.groups.find(g => g.id === gid) || ch.groups[0];
const chlBlkTpl = g => g && tplById(g.blk);
/* Блок задания в виде, который понимают отрисовка тренировки и конструктор */
const chlBlock = g => { const t = chlBlkTpl(g); return t ? tplToBlock(t) : null };

/* ── статус (CHL-5, CHL-6) ── */
function chlStatus(ch){
  if(!ch.pub) return 'draft';
  if(TODAY < ch.start) return 'soon';
  if(TODAY > ch.end) return 'done';
  return 'live';
}
const CHL_ST = {live:'Идёт', soon:'Скоро', draft:'Черновик', done:'Завершён'};
const chlLeft = ch => { const st = chlStatus(ch);
  if(st === 'soon'){ const n = daysBetween(TODAY, ch.start); return n === 1 ? 'старт завтра' : 'старт через ' + n + ' ' + plural3(n, 'день', 'дня', 'дней') }
  if(st === 'live'){ const n = daysBetween(TODAY, ch.end); return n === 0 ? 'последний день' : 'осталось ' + n + ' ' + plural3(n, 'день', 'дня', 'дней') }
  if(st === 'done') return 'завершён ' + chlDay(ch.end);
  return chlRange(ch);
};

/* ── тип результата (CHL-4): из настройки комплекса или выбранный тренером ── */
const chlFmtOf = t => !t || !t.fmt ? null : typeof t.fmt === 'object' ? t.fmt : parseFmt(t.fmt);
const chlFmt = ch => chlFmtOf(chlBlkTpl(ch.groups[0]));
const CHL_METRICS = [['kg', 'Вес, кг'], ['reps', 'Повторы'], ['time', 'Время'], ['rp', 'Раунды + повторы']];
function chlMetric(ch){
  const f = chlFmt(ch);
  if(f && RES_FMT[f.k]) return {k:f.k, f, auto:true, better: f.k === 'FOR TIME' ? 'less' : 'more'};
  const m = ch.metric || {k:'kg', better:'more'};
  return {k:m.k, f:null, auto:false, better:m.better || 'more'};
}
/* Подпись для тренера: что считаем и что лучше */
function chlMetricLabel(ch){
  const m = chlMetric(ch), lim = m.f && m.k === 'FOR TIME' && m.f.total;
  const name = {'FOR TIME':'Время', AMRAP:'Раунды + повторы', EMOM:'Раунды из ' + (m.f && m.f.rounds), 'ИНТЕРВАЛЫ':'Интервалы из ' + (m.f && m.f.rounds),
    'РАУНДЫ':'Раунды из ' + (m.f && m.f.rounds), 'DEATH BY':'Последний полный раунд', TABATA:'Повторов всего',
    kg:'Вес', reps:'Повторы', time:'Время', rp:'Раунды + повторы'}[m.k] || m.k;
  return name + ' · ' + (m.better === 'less' ? 'меньше — лучше' : 'больше — лучше') + (lim ? ' · не уложился в ' + mmssRaw(lim) + ' — повторы, ниже всех уложившихся' : '');
}
/* Формат одной строкой — для карточки клиента и заглушки обложки: «На время · до 8 мин», «AMRAP 12» */
function chlFmtShort(ch){
  const m = chlMetric(ch);
  if(m.f) return fmtLabel(m.f);
  return {kg:'Максимальный вес', reps:'Максимум повторов', time:'На время', rp:'Раунды + повторы'}[m.k] || '';
}
/* Обложка (CHL-2): путь от корня прототипа или снимок тренера (data:URL); пусто — заглушка.
   base — путь до корня со страницы: '' в кабинете, '../' в приложениях */
const chlCoverSrc = (ch, base) => !ch.cover ? '' : /^data:/.test(ch.cover) ? ch.cover : (base || '') + ch.cover;
/* Снимок с устройства → JPEG до 1200 px по длинной стороне: в localStorage хранится целиком */
function chlPickCover(done){
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => { const f = inp.files && inp.files[0]; if(!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => { const k = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); done(c.toDataURL('image/jpeg', .82)) };
    img.src = url };
  inp.click();
}

/* Поля ввода под тип: [ключ, подпись] */
function chlFields(ch){
  const m = chlMetric(ch);
  if(m.k === 'FOR TIME' || m.k === 'time') return [['m', 'мин'], ['s', 'сек']];
  if(m.k === 'AMRAP' || m.k === 'rp') return [['r', 'раундов'], ['p', 'повторов']];
  if(m.k === 'kg') return [['w', 'кг']];
  if(['EMOM', 'ИНТЕРВАЛЫ', 'РАУНДЫ'].includes(m.k)) return [['r', 'из ' + m.f.rounds]];
  if(m.k === 'DEATH BY') return [['r', 'раундов']];
  return [['r', 'повторов']];
}
const chlCapOk = ch => { const m = chlMetric(ch); return m.k === 'FOR TIME' && !!(m.f && m.f.total) };
/* Очки: больше — выше в лидерборде. Уложившиеся «на время» всегда выше не уложившихся */
function chlScore(ch, v){
  const m = chlMetric(ch), n = x => +x || 0, sec = n(v.m) * 60 + n(v.s);
  let s;
  if(m.k === 'FOR TIME') return v.cap ? n(v.reps) : 1e7 - sec;
  if(m.k === 'time') s = sec;
  else if(m.k === 'AMRAP' || m.k === 'rp') s = n(v.r) * 1000 + n(v.p);
  else if(m.k === 'kg') s = n(v.w);
  else s = n(v.r);
  return m.better === 'less' ? -s : s;
}
function chlTxt(ch, v){
  if(!v) return '';
  const m = chlMetric(ch), n = x => +x || 0, mmss = () => n(v.m) + ':' + String(n(v.s)).padStart(2, '0');
  if(m.k === 'FOR TIME') return v.cap ? n(v.reps) + ' повт.' : mmss();   /* «не уложился» — подписью в строке */
  if(m.k === 'time') return mmss();
  if(m.k === 'AMRAP' || m.k === 'rp') return n(v.r) + ' + ' + n(v.p);
  if(m.k === 'kg') return fmtNum(n(v.w)) + ' кг';
  if(['EMOM', 'ИНТЕРВАЛЫ', 'РАУНДЫ'].includes(m.k)) return n(v.r) + ' из ' + m.f.rounds;
  if(m.k === 'DEATH BY') return n(v.r) + ' ' + plural3(n(v.r), 'раунд', 'раунда', 'раундов');
  return n(v.r) + ' повт.';
}
/* Значение введено полностью (для кнопки «Сохранить») */
function chlValid(ch, v){
  if(!v) return false;
  if(v.cap) return +v.reps > 0;
  const f = chlFields(ch), has = k => v[k] !== '' && v[k] != null && !isNaN(+v[k]);
  if(f[0][0] === 'm') return has('m') || has('s') ? (+v.m || 0) * 60 + (+v.s || 0) > 0 && (+v.s || 0) < 60 : false;
  return f.every(([k]) => k === 'p' ? !v[k] || has(k) : has(k) && +v[k] > 0);
}

/* ── результаты и лидерборд (CHL-7, CHL-10, CHL-12) ── */
const chlRes = (ch, gid) => CHLRES.filter(r => r.ch === ch.id && (!gid || r.g === gid));
const chlLocked = ch => CHLRES.some(r => r.ch === ch.id);
const chlPeople = ch => [...new Set(chlRes(ch).map(r => r.cid))];
const chlMine = (ch, cid) => chlRes(ch).filter(r => r.cid === cid).sort((a, b) => b.date.localeCompare(a.date) || b.at.localeCompare(a.at));
/* Лучшая попытка каждого в группе; равные делят место */
function chlBoard(ch, gid){
  const best = {};
  chlRes(ch, gid).forEach(r => { const b = best[r.cid];
    if(!b || chlScore(ch, r.v) > chlScore(ch, b.v) || (chlScore(ch, r.v) === chlScore(ch, b.v) && r.date < b.date)) best[r.cid] = r });
  const rows = Object.values(best).sort((a, b) => chlScore(ch, b.v) - chlScore(ch, a.v) || a.date.localeCompare(b.date));
  rows.forEach((r, i) => { r.place = i && chlScore(ch, r.v) === chlScore(ch, rows[i - 1].v) ? rows[i - 1].place : i + 1 });
  return rows;
}
/* Лучшее место клиента среди групп — для карточки списка */
function chlMyBest(ch, cid){
  let out = null;
  ch.groups.forEach(g => { const r = chlBoard(ch, g.id).find(x => x.cid === cid);
    if(r && (!out || r.place < out.place)) out = {...r, gn: g.n} });
  return out;
}
function chlAddRes(ch, gid, cid, date, v, mod){
  const r = {id:freshId('r'), ch:ch.id, g:gid, cid, date, v, mod:!!mod, at:new Date().toISOString()};
  CHLRES.push(r); chlSave(); return r;
}
function chlDelRes(id){ const k = CHLRES.findIndex(r => r.id === id); if(k >= 0){ CHLRES.splice(k, 1); chlSave() } }
function chlEditRes(id, v){ const r = CHLRES.find(x => x.id === id); if(r){ r.v = v; chlSave() } }

/* ── правка челленджа тренером (CHL-2, CHL-3, CHL-5, CHL-8) ── */
function chlNewBlk(chId, from){
  const t = from ? JSON.parse(JSON.stringify(from)) : {lvl:'блок', kind:'complex', title:'', fmt:'For time', items:[]};
  Object.assign(t, {id:freshId('chb'), own:true, inline:true, chl:chId, at:TODAY, used:0});
  tplPut(t); return t;
}
function chlCreate(){
  const id = freshId('ch');
  const ch = {id, title:'', desc:'', start:TODAY, end:addDays(TODAY, 14), pub:false, at:TODAY, cover:'', groups:[]};
  ch.groups.push({id:'g1', n:'', blk:chlNewBlk(id).id});
  CHL.unshift(ch); chlSave(); return ch;
}
function chlGroupAdd(ch, fromGid, n){
  const src = chlBlkTpl(chlGroup(ch, fromGid));
  const g = {id:freshId('g'), n:n || '', blk:chlNewBlk(ch.id, src).id};
  ch.groups.push(g); chlSave(); return g;
}
function chlGroupDel(ch, gid){
  if(ch.groups.length < 2) return;
  const g = chlGroup(ch, gid), t = chlBlkTpl(g); if(t) tplPut({...t, del:true});
  ch.groups.splice(ch.groups.indexOf(g), 1); chlSave();
}
function chlGroupMove(ch, gid, dir){
  const i = ch.groups.findIndex(g => g.id === gid), j = i + dir;
  if(i < 0 || j < 0 || j >= ch.groups.length) return;
  [ch.groups[i], ch.groups[j]] = [ch.groups[j], ch.groups[i]]; chlSave();
}
function chlDelete(ch){
  ch.groups.forEach(g => { const t = chlBlkTpl(g); if(t) tplPut({...t, del:true}) });
  CHL.splice(CHL.indexOf(ch), 1);
  for(let k = CHLRES.length - 1; k >= 0; k--) if(CHLRES[k].ch === ch.id) CHLRES.splice(k, 1);
  chlSave();
}
function chlPublish(ch){ ch.pub = true; ch.pubAt = TODAY; chlSave() }
/* Что мешает опубликовать — пусто, если можно */
function chlMissing(ch){
  if(!ch.title.trim()) return 'Назовите челлендж';
  if(ch.end < ch.start) return 'Дата конца раньше старта';
  const g = ch.groups.find(g => { const t = chlBlkTpl(g); return !t || !(t.items || []).length && !(t.text || '').trim() });
  if(g) return 'Заполните задание' + (g.n ? ' группы «' + g.n + '»' : '');
  if(ch.groups.length > 1 && ch.groups.some(g => !g.n.trim())) return 'Назовите все группы';
  return '';
}
/* Настройка комплекса общая для всех вкладок (CHL-4): правка задания одной
   группы в конструкторе переносит тип и настройку в задания остальных */
function chlSyncFmt(t){
  const ch = t && t.chl && chlById(t.chl); if(!ch) return;
  ch.groups.forEach(g => { const o = chlBlkTpl(g);
    if(o && o.id !== t.id && (o.kind !== t.kind || JSON.stringify(o.fmt) !== JSON.stringify(t.fmt))) tplPut({...o, kind:t.kind, fmt:t.fmt}) });
}

/* Списки по статусам: активные — сначала те, что раньше заканчиваются */
const CHL_ORDER = {live:0, soon:1, draft:2, done:3};
const chlSorted = list => list.slice().sort((a, b) => CHL_ORDER[chlStatus(a)] - CHL_ORDER[chlStatus(b)]
  || (chlStatus(a) === 'done' ? b.end.localeCompare(a.end) : chlStatus(a) === 'soon' ? a.start.localeCompare(b.start) : a.end.localeCompare(b.end)));
/* Клиент видит опубликованные челленджи своего тренера, включая пришедших позже (CHL-5) */
const chlForClient = () => chlSorted(CHL.filter(c => c.pub));

/* Строки задания для кабинета: «Трастеры — 21-15-9 · 43 кг», сет подписью, текст как написан */
const chlEsc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
function chlTaskRows(b){
  if(!b) return '';
  if(isTextBlock(b)) return textLines(b.text).map(l => `<div class="row">${chlEsc(l)}</div>`).join('');
  const its = b.items || [];
  const row = it => it.chain ? `<div class="row${it.sub ? ' sub' : ''}">${chlEsc(chainText(it))}</div>`
    : (e => `<div class="row${it.sub ? ' sub' : ''}">${chlEsc(e ? e.ru : it.raw || '')}${e && itemLabel(it) ? `<em>${chlEsc(itemLabel(it))}</em>` : ''}</div>`)(it.exId ? byId(it.exId) : null);
  let h = '';
  its.forEach(it => { if(it.ss) h += `<div class="row ss">${chlEsc(ssLabel(it))}</div>`; else if(itemHas(it)) h += row(it) });
  return h;
}

/* ═══ Лидерборд: пьедестал тройки и аватарки (13.12.2026, вариант A) ═══
   Один вид у клиента, в кабинете и в приложении тренера (CHL-7, CHL-10); стили —
   assets/chl-pod.css. Первые три — на ступенях (2 · 1 · 3), дальше — список
   каждого приложения. Анимации: у первого сползает корона и он её поправляет,
   второй косится на лидера, третий подпрыгивает «фух, успел»; последний в
   списке рыдает. При «уменьшить движение» всё стоит. */
const CHL_FEM_EXC = /^(Илья|Никита|Фома|Лука|Савва|Данила|Кузьма)$/;
/* фото — тот же портрет, что у клиента в кабинете (assets/ui.js avaURL) */
function chlFaceURL(c){
  const first = String(c.n).split(' ')[0], w = /[ая]$/.test(first) && !CHL_FEM_EXC.test(first);
  let h = 0; for(const x of String(c.id)) h = (h * 31 + x.charCodeAt(0)) % 997;
  return `https://randomuser.me/api/portraits/${w ? 'women' : 'men'}/${h % 90}.jpg`;
}
const CHL_AV_BG = ['#F3C9A8', '#C8D9EE', '#CFE6CF', '#E9CFE6', '#F2DFA6', '#D6D0F0'];
const CHL_SIL = '<svg class="cp-sil" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15.5" r="7.5"/><path d="M5.5 38c1.6-8.2 7.4-12.5 14.5-12.5S32.9 29.8 34.5 38z"/></svg>';
/* аватарка: заглушка-силуэт на цветном круге, сверху фото, если загрузилось */
function chlAva(c, opt = {}){
  c = c || {id:'?', n:'Участник'};
  let h = 0; for(const x of String(c.id)) h = (h * 7 + x.charCodeAt(0)) % 97;
  const src = opt.photo !== undefined ? opt.photo : chlFaceURL(c);
  return `<span class="cp-av${opt.sob ? ' sob' : ''}${opt.me ? ' me' : ''}" style="--cp-bg:${CHL_AV_BG[h % CHL_AV_BG.length]}"><span class="cp-in">${CHL_SIL}${src ? `<img src="${chlEsc(src)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>${opt.sob ? CHL_SOB : ''}</span>`;
}
const CHL_CROWN = '<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M3 8.5l6.6 5.6L16 3.5l6.4 10.6L29 8.5 26.6 20.5H5.4z" fill="#F7C744" stroke="#B57D0B" stroke-width="1.6" stroke-linejoin="round"/><path d="M5.4 20.5h21.2" stroke="#B57D0B" stroke-width="1.6"/><circle cx="16" cy="3.5" r="2.1" fill="#FFE08A" stroke="#B57D0B" stroke-width="1.2"/><circle cx="3" cy="8.5" r="1.7" fill="#FFE08A" stroke="#B57D0B" stroke-width="1.1"/><circle cx="29" cy="8.5" r="1.7" fill="#FFE08A" stroke="#B57D0B" stroke-width="1.1"/><circle cx="16" cy="16" r="1.6" fill="#E2483D"/></svg>';
const chlMedal = (f, s) => `<svg class="cp-medal" viewBox="0 0 20 26" aria-hidden="true"><path d="M5 1h4l3 8H8zM15 1h-4L8 9h4z" fill="#E2483D"/><circle cx="10" cy="17" r="7.5" fill="${f}" stroke="${s}" stroke-width="1.5"/><circle cx="10" cy="17" r="4" fill="none" stroke="${s}" stroke-width="1"/></svg>`;
/* рыдающий смайлик у последнего места: зажмуренные глаза, рот «а-а-а», ручьи слёз */
const CHL_SOB = '<svg class="cp-sob" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16" fill="#FFCC4D" stroke="#D99A00" stroke-width="1.2"/><path d="M8.5 13.5q3.5 3.2 7 0M20.5 13.5q3.5 3.2 7 0" fill="none" stroke="#664500" stroke-width="2.2" stroke-linecap="round"/><ellipse class="mo" cx="18" cy="25.5" rx="5" ry="4.2" fill="#664500"/><path d="M11 16.5v15M25 16.5v15" stroke="#5DADEC" stroke-width="3.4" stroke-linecap="round" opacity=".85"/><circle class="dr d1" cx="11" cy="20" r="2.2" fill="#5DADEC"/><circle class="dr d2" cx="25" cy="20" r="2.2" fill="#5DADEC"/></svg>';
/* пьедестал: rows — лидерборд группы (chlBoard). opt: me — id «Вы», tag и attr — у тренера
   ступень нажимается (исправить результат), ava(c) — своя аватарка, если нужна */
function chlPodium(ch, rows, opt = {}){
  const slot = i => { const r = rows[i], k = i + 1;
    if(!r) return `<div class="cp cp${k} free"><span class="cp-fig"><span class="cp-av free">?</span></span><b class="cp-n">Свободно</b><span class="cp-v">&nbsp;</span><span class="cp-step"><i>${k}</i></span></div>`;
    const c = client(r.cid) || {id:r.cid, n:'Участник'}, me = opt.me && r.cid === opt.me, name = me ? 'Вы' : String(c.n).split(' ')[0];
    const tag = opt.tag || 'div';
    return `<${tag} class="cp cp${k}${me ? ' me' : ''}" ${opt.attr ? opt.attr(r) : ''} aria-label="${chlEsc(r.place + ' место: ' + (me ? 'вы' : c.n) + ', ' + chlTxt(ch, r.v))}">
      <span class="cp-fig">${k === 1 ? `<span class="cp-crown">${CHL_CROWN}</span>` : ''}${opt.ava ? opt.ava(c, me) : chlAva(c, {me})}
        ${k === 2 ? chlMedal('#D9DDE2', '#8E959D') : k === 3 ? chlMedal('#E2A272', '#9A5B2E') + '<i class="cp-drop"></i>' : ''}</span>
      <b class="cp-n">${chlEsc(name)}</b><span class="cp-v">${chlEsc(chlTxt(ch, r.v))}</span>
      <span class="cp-step"><i>${r.place}</i></span></${tag}>` };
  return `<div class="cpod" role="group" aria-label="Тройка лидеров">${slot(1)}${slot(0)}${slot(2)}</div>`;
}
/* последний в лидерборде рыдает — только когда он ниже пьедестала */
const chlIsLast = (rows, r) => rows.length > 3 && r === rows[rows.length - 1] && r.place > 3;
