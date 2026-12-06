/* ═══════════════════════════════════════════════════════════════
   ПЕРВОЕ КАСАНИЕ ТРЕНЕРА — общий модуль прототипа (03.12.2026)

   Один онбординг на все платформы: сайт с компьютера, сайт с телефона,
   приложение. Состояние онбординга хранится «на сервере» (в прототипе —
   localStorage, ключ ob.acc) и привязано к номеру телефона, поэтому
   любая платформа продолжает с того шага, где тренер остановился.

   Здесь: условия стенда (ob.env), аккаунт (ob.acc), вопросы шага 2,
   каталог первых шагов и их подбор по ответам. Подключают web.html,
   start.html, app.html и стенд.
   ═══════════════════════════════════════════════════════════════ */
(function(){
const ls = {
  get(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v }catch(_){ return d } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)) }catch(_){} },
  del(k){ try{ localStorage.removeItem(k) }catch(_){} }
};

/* ─── условия стенда ───
   os — iOS/Android (какой стор предлагать), app — стоит ли приложение
   (для входа с мобильного сайта), known — номер уже зарегистрирован,
   ref — пришёл по партнёрской ссылке trenergram.ru/p/КОД. */
const ENV_DEF = { os: 'ios', app: '0', known: '0', ref: '0' };
const env = () => Object.assign({}, ENV_DEF, ls.get('ob.env', {}));
/* Параметры из адреса страницы перекрывают сохранённые — так ссылка
   из стенда в новой вкладке открывает тот же сценарий. */
(function fromUrl(){
  const q = new URLSearchParams(location.search), e = ls.get('ob.env', {});
  let ch = false;
  Object.keys(ENV_DEF).forEach(k => { if(q.has(k)){ e[k] = q.get(k); ch = true } });
  if(ch) ls.set('ob.env', e);
})();

/* ─── известный номер ───
   Демо-тренер кабинета (TRAINER.phone в data.js): у него всё пройдено. */
const DEMO = '9214001822';
const REF = { code: 'ANNA25', who: 'Анна Ковальчук' };

/* ─── аккаунт ───
   stage: name → work → final → done
   final — анкета заполнена, видео-приветствие ещё не показано;
   done  — онбординг пройден, дальше живут только «Первые шаги».
   steps — отметки первых шагов (общие для кабинета и приложения). */
const acc = () => ls.get('ob.acc', null);
const save = a => { ls.set('ob.acc', a); return a };
function startAcc(phone, platform){
  return save({ phone, platform, stage: 'name', first: '', last: '', ref: env().ref === '1' ? REF.code : '',
    answers: { goals: [] }, video: false, steps: {}, created: Date.now() });
}
function patch(p){ const a = acc() || {}; return save(Object.assign(a, p)) }
const reset = () => { ls.del('ob.acc') };

/* Что делать после кода: решает номер, а не то, с какой кнопки пришли. */
function afterCode(phone){
  const a = acc();
  if(phone === DEMO) return { to: 'known' };
  if(a && a.phone === phone) return a.stage === 'done' ? { to: 'known', acc: a } : { to: a.stage, acc: a, cont: true };
  return { to: 'new' };
}

/* ─── вопросы шага 2 ───
   Предложение на компьютере («Я … , работаю …»), строки списка на телефоне.
   req — без ответа «Далее» не активна. Город в регистрацию не входит
   (решение 03.12.2026) — он в профиле. */
const Q = [
  /* opts: [значение, в предложении (компьютер), на карточке (телефон), эмодзи].
     Набор вопросов — как у Trenda, формулировки свои. */
  { id: 'role', pre: 'Я', row: 'Направление', req: 1,
    t: 'Чем вы занимаетесь?', sub: 'Подстроим кабинет под ваше направление.', opts: [
    ['pt', 'тренер в тренажёрном зале', 'Тренер в тренажёрном зале', '🏋️'],
    ['func', 'тренер по функционалу, кроссфиту или ОФП', 'Функционал, кроссфит, ОФП', '🔥'],
    ['rehab', 'реабилитолог или инструктор ЛФК', 'Реабилитация и ЛФК', '🩺'],
    ['group', 'веду групповые и мини-группы', 'Групповые и мини-группы', '👥'],
    ['other', 'тренер другого направления', 'Другое направление', '✨']] },
  { id: 'place', pre: 'Работаю', row: 'Где работаете', req: 1,
    t: 'Где вы работаете?', sub: 'Так поймём, как устроен ваш день.', opts: [
    ['self', 'на себя', 'Частная практика', '🚀'],
    ['club', 'в фитнес-клубе', 'Фитнес-клуб', '🏢'],
    ['studio', 'в студии', 'Студия', '🏠'],
    ['both', 'в клубе и веду своих клиентов', 'Клуб плюс свои клиенты', '🔀'],
    ['team', 'руковожу командой тренеров', 'Руковожу командой тренеров', '🧑‍💼']] },
  { id: 'clients', pre: 'У меня', row: 'Клиентов', req: 1, grid: 1,
    t: 'Сколько у вас клиентов?', sub: 'Примерно — точная цифра не нужна.', opts: [
    ['0', 'пока нет клиентов', 'Пока нет', ''],
    ['7', 'до 7 клиентов', 'До 7', ''],
    ['15', '8–15 клиентов', '8–15', ''],
    ['30', '16–30 клиентов', '16–30', ''],
    ['31', 'больше 30 клиентов', 'Больше 30', '']] },
  { id: 'where', pre: 'Тренирую', row: 'Вживую или онлайн', req: 1,
    t: 'Тренируете вживую или онлайн?', sub: '', opts: [
    ['gym', 'вживую в зале', 'Вживую, в зале', '🏟️'],
    ['online', 'онлайн', 'Онлайн', '💻'],
    ['both', 'и в зале, и онлайн', 'И в зале, и онлайн', '🔁']] },
  { id: 'format', pre: 'Занятия', row: 'Формат занятий', req: 1,
    t: 'Персонально или в группах?', sub: '', opts: [
    ['solo', 'один на один', 'Один на один', '🙋'],
    ['group', 'в группах', 'В группах', '👨‍👩‍👧‍👦'],
    ['mix', 'и персональные, и групповые', 'Оба формата', '⚖️']] },
  { id: 'tool', pre: 'Тренировки сейчас веду', row: 'Где ведёте тренировки', req: 1,
    t: 'Где сейчас живут ваши тренировки?', sub: 'Поможем перенести их без потерь.', opts: [
    ['sheets', 'в таблицах', 'Excel или Google Таблицы', '📊'],
    ['chat', 'в мессенджерах', 'Переписка в мессенджерах', '💬'],
    ['notes', 'в заметках и документах', 'Заметки и документы', '📝'],
    ['app', 'в другом сервисе', 'Другой сервис', '📱'],
    ['head', 'в голове и где придётся', 'В голове и где придётся', '🧠'],
    ['none', 'без единой системы', 'Единой системы пока нет', '🤷']] },
  { id: 'src', pre: 'Про Тренерграм узнал(а)', row: 'Откуда узнали', req: 0,
    t: 'Откуда вы о нас узнали?', sub: '', opts: [
    ['yandex', 'из Яндекса', 'Яндекс', 'ya'],
    ['google', 'из Google', 'Google', 'g'],
    ['ai', 'от нейросети', 'Нейросети: Алиса, ChatGPT и другие', '✦'],
    ['social', 'из соцсетей', 'YouTube, Telegram, ВКонтакте', 'tg'],
    ['peer', 'от знакомых', 'Посоветовали знакомые', '🤝'],
    ['other', 'другим путём', 'Другое', '…']] }
];
/* Порядок строк предложения на компьютере */
const SENT = [['role'], ['place', 'clients'], ['where', 'format'], ['tool'], ['src']];
/* Цели — несколько можно. Набор как у Trenda, формулировки свои */
const GOALS = [
  ['one', 'Держать клиентов, тренировки и результаты в одном месте', '🗂️'],
  ['fast', 'Писать тренировки быстрее, без копирования', '⚡'],
  ['plan', 'Планировать неделю или цикл целиком', '🗓️'],
  ['send', 'Чтобы клиент видел тренировку в телефоне', '📲'],
  ['results', 'Сравнивать план и факт, видеть прогресс', '📈'],
  ['service', 'Выглядеть профессиональнее для клиентов', '⭐'],
  ['groups', 'Вести много клиентов и группы без путаницы', '👥']
];
const GOALS_MAX = GOALS.length;
const optName = (id, v) => { const q = Q.find(x => x.id === id); const o = q && q.opts.find(x => x[0] === v); return o ? o[1] : '' };
/* Анкета на телефоне — экран на вопрос (как у Everfit); цели — перед «Откуда узнали» */
const WIZ = ['role', 'place', 'clients', 'where', 'format', 'tool', 'goals', 'src'];
const DEMO_ANS = { role: 'pt', place: 'self', clients: '7', where: 'gym', format: 'mix', tool: 'sheets', goals: ['fast', 'results'] };
const answersOk = a => Q.every(q => !q.req || (a && a[q.id]));

/* ─── каталог первых шагов ───
   sec — раздел страницы «Начало работы»; plat — где шаг есть (desk/app/all);
   when — показывать по ответам шага 2 (раздел «Под вашу работу» — не больше двух);
   d — куда ведёт кнопка на компьютере (от корня mvp/), a — в приложении. */
/* Разделы: сначала основы, потом приложение глазами клиента, потом под вашу
   работу, в конце — приложение тренера (06.12: основы и «глазами клиента»
   поменяли местами — сначала научиться, потом посмотреть результат) */
const SECS = {
  basics: 'Освойте основы',
  client: 'Посмотрите глазами клиента',
  own:    'Под вашу работу',
  phone:  'Скачайте приложение тренера'
};
const SEC_ORDER = ['basics', 'client', 'own', 'phone'];
const SEC_SUB = {
  client: 'Войдите в приложение для клиентов тем же номером — увидите тренировку так, как её увидит клиент.',
  basics: 'Всё, чтобы отправить первую тренировку: демо-клиент уже ждёт в календаре.',
  own:    'Подобрали по вашим ответам при регистрации.',
  phone:  'Отвечайте клиентам и правьте тренировки прямо в зале.'
};
const STEPS = [
  { id: 'video', sec: 'basics', plat: 'all', t: 'Посмотрите видео-приветствие', s: 'Полторы минуты о главном: клиенты, тренировки, приложение',
    long: 'Короткое введение: как устроен кабинет, как тренировка попадает клиенту в телефон и где смотреть результаты. Засчитывается, когда видео досмотрено до конца или до середины.',
    btn: 'Смотреть', d: '#video', a: '#video' },
  { id: 'cal', sec: 'basics', plat: 'all', t: 'Найдите демо-тренировку и добавьте упражнение', s: 'Календарь → Демо Клиент',
    long: 'У демо-клиента уже есть программа. Откройте сегодняшнюю тренировку в календаре и добавьте в неё упражнение — так проще всего понять, как устроен конструктор. Демо-клиента видите только вы.',
    btn: 'Открыть календарь', d: 'calendar.html?client=c1&new=1', a: '../trainer/app.html?new=1#/calendar/c1' },
  { id: 'text', sec: 'basics', plat: 'all', t: 'Напишите тренировку текстом', s: 'Как в заметках — ИИ разберёт на упражнения и подходы',
    long: 'Напишите «присед 5×5 75%, жим 4×6 70%» — Тренерграм разберёт текст на упражнения, подходы и проценты и посчитает килограммы от рекордов клиента.',
    btn: 'Создать тренировку', d: 'constructor.html?client=c1&new=1', a: '../trainer/app.html?new=1#/client/c1' },
  { id: 'pm', sec: 'basics', plat: 'all', t: 'Добавьте демо-клиенту рекорд', s: 'Веса в программе пересчитаются сами',
    long: 'Внесите новый 1ПМ в карточке демо-клиента — проценты во всех его тренировках пересчитаются в килограммы автоматически.',
    btn: 'Открыть карточку', d: 'client.html?id=c1&new=1', a: '../trainer/app.html?new=1#/client/c1' },
  { id: 'invite', sec: 'basics', plat: 'all', t: 'Пригласите первого клиента', s: 'Одна ссылка для всех — отправьте в мессенджер',
    long: 'У вас одна ссылка-приглашение для всех клиентов, без срока. Клиент открывает её, вводит номер — и сразу появляется у вас в списке, а тренировки приходят ему в приложение.',
    btn: 'Пригласить клиента', d: 'clients.html?onb=invite&new=1', a: '../trainer/app.html?new=1#/clients' },
  { id: 'self', sec: 'client', plat: 'all', t: 'Посмотрите тренировку глазами клиента', s: 'Клиентское приложение — тем же номером',
    long: 'Установите приложение для клиентов и войдите тем же номером — увидите тренировку так, как её видит клиент: веса, отметки подходов, комментарии.',
    btn: 'Приложение клиента', d: 'client/app.html', a: 'store.html?app=client' },
  { id: 'import', sec: 'own', plat: 'desk', t: 'Перенесите программы из таблиц', s: 'Excel или Google Таблицы — за пару минут',
    long: 'Загрузите файл или вставьте ссылку на Google Таблицу — Тренерграм разберёт программы на тренировки и упражнения. Импорт есть только на компьютере.',
    btn: 'Загрузить таблицу', d: 'programs.html?new=1', when: a => a.tool === 'sheets' },
  { id: 'group', sec: 'own', plat: 'all', t: 'Создайте первую группу', s: 'Одна программа — всем, правка — одному',
    long: 'Соберите группу и назначьте ей программу: тренировка уходит всем участникам, а поправить её можно одному, не трогая остальных.',
    btn: 'Создать группу', d: 'groups.html?new=1', a: '../trainer/app.html?new=1#/clients', when: a => a.format === 'group' || a.format === 'mix' || a.role === 'group' || has(a, 'groups') },
  { id: 'program', sec: 'own', plat: 'all', t: 'Назначьте программу на несколько недель', s: 'Тренировки на месяц вперёд — за один раз',
    long: 'Возьмите программу из базы или соберите свою и назначьте клиенту с нужной даты — тренировки разложатся по дням сами.',
    btn: 'Открыть программы', d: 'programs.html?new=1', a: '../trainer/app.html?new=1#/bases', when: a => a.clients === '30' || a.clients === '31' || has(a, 'plan') || has(a, 'fast') },
  { id: 'results', sec: 'own', plat: 'all', t: 'Посмотрите результаты клиента', s: 'Отметки подходов, рекорды и динамика',
    long: 'Откройте закрытую тренировку демо-клиента: что выполнено, с какими весами, где он отстал от плана — и график рекордов в карточке.',
    btn: 'Открыть результаты', d: 'client.html?id=c1&new=1', a: '../trainer/app.html?new=1#/client/c1', when: a => has(a, 'results') },
  { id: 'fee', sec: 'own', plat: 'all', t: 'Отметьте оплату клиента', s: 'Срок оплаты и напоминание за день',
    long: 'Укажите, до какого числа оплачены тренировки, — за день до конца срока придёт напоминание, а в ленте появится событие.',
    btn: 'К клиентам', d: 'clients.html?new=1', a: '../trainer/app.html?new=1#/clients', when: a => a.place === 'self' || a.place === 'both' || has(a, 'service') },
  { id: 'app', sec: 'phone', plat: 'desk', t: 'Поставьте приложение на телефон', s: 'Отвечайте клиентам и правьте тренировки в зале',
    long: 'Наведите камеру телефона на код — откроется App Store или Google Play. Войдите тем же номером: всё, что есть в кабинете, будет и в телефоне. Шаг засчитается, когда вы войдёте в приложение.',
    btn: '', d: '' },
  { id: 'push', sec: 'phone', plat: 'app', t: 'Включите уведомления', s: 'Вопросы клиентов, оплаты и рекорды — сразу',
    long: 'Разрешение просим здесь, а не при первом запуске: тренер уже понимает, о чём будут уведомления.',
    btn: 'Включить', a: '#push' },
  { id: 'desk', sec: 'phone', plat: 'app', t: 'Откройте кабинет на компьютере', s: 'trenergram.ru — тот же номер',
    long: 'Импорт таблиц и большие программы удобнее делать на компьютере. Войдите на trenergram.ru тем же номером.',
    btn: 'Как открыть', a: '#desk', when: a => a.tool === 'sheets' }
];
const has = (a, g) => (a.goals || []).includes(g);
const OWN_MAX = 2;
/* Подбор шагов: платформа + ответы; раздел «Под вашу работу» — первые два
   подходящих. Порядок — по разделам (SEC_ORDER). */
function stepsFor(a, plat){
  const ans = (a && a.answers) || {};
  const on = STEPS.filter(s => (s.plat === 'all' || s.plat === plat) && (!s.when || s.when(ans)));
  let own = 0;
  const list = on.filter(s => s.sec !== 'own' || own++ < OWN_MAX);
  return SEC_ORDER.flatMap(k => list.filter(s => s.sec === k));
}
const isDone = (a, id) => !!(a && (id === 'video' ? a.video : a.steps && a.steps[id]));
function mark(id){ const a = acc(); if(!a) return; if(id === 'video') a.video = true; else (a.steps ||= {})[id] = true; save(a) }
const progress = (a, plat) => { const st = stepsFor(a, plat); return { n: st.filter(s => isDone(a, s.id)).length, of: st.length } };

/* ─── форматирование ─── */
const fmtPhone = d => { d = String(d || '').slice(0, 10); return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean)
  .reduce((s, x, i) => s + (i === 0 ? x : i === 1 ? ' ' + x : '-' + x), '') };
/* ─── номер телефона: страна не зашита ───
   Тренеры есть не только в России, поэтому перед номером — выбор страны
   (нативный список системы: на телефоне — колесо/лист, на компьютере — меню).
   По умолчанию Россия. Вставленный номер с «+» сам выбирает страну.
   [код ISO, флаг, страна, телефонный код, длина номера без кода [от, до], образец] */
const CC = [
  ['ru', '🇷🇺', 'Россия', '7', [10, 10], '900 000-00-00'],
  ['kz', '🇰🇿', 'Казахстан', '7', [10, 10], '700 000-00-00'],
  ['by', '🇧🇾', 'Беларусь', '375', [9, 9], '29 000-00-00'],
  ['uz', '🇺🇿', 'Узбекистан', '998', [9, 9], '90 000-00-00'],
  ['kg', '🇰🇬', 'Кыргызстан', '996', [9, 9], '700 000-000'],
  ['am', '🇦🇲', 'Армения', '374', [8, 8], '77 000-000'],
  ['ge', '🇬🇪', 'Грузия', '995', [9, 9], '555 00-00-00'],
  ['az', '🇦🇿', 'Азербайджан', '994', [9, 9], '50 000-00-00'],
  ['tj', '🇹🇯', 'Таджикистан', '992', [9, 9], '90 000-00-00'],
  ['md', '🇲🇩', 'Молдова', '373', [8, 8], '60 000-000'],
  ['rs', '🇷🇸', 'Сербия', '381', [8, 9], '60 000-0000'],
  ['tr', '🇹🇷', 'Турция', '90', [10, 10], '500 000-00-00'],
  ['ae', '🇦🇪', 'ОАЭ', '971', [9, 9], '50 000-0000'],
  ['cy', '🇨🇾', 'Кипр', '357', [8, 8], '96 000-000'],
  ['il', '🇮🇱', 'Израиль', '972', [9, 9], '50 000-0000'],
  ['th', '🇹🇭', 'Таиланд', '66', [9, 9], '81 000-0000'],
  ['de', '🇩🇪', 'Германия', '49', [10, 11], '151 0000000'],
];
const ccOf = k => CC.find(c => c[0] === k) || CC[0];
/* цифры по образцу: «29 000-00-00» → разделители ставятся, только когда дальше есть цифры */
function telFmt(k, d){
  const pat = ccOf(k)[5]; let out = '', i = 0, sep = '';
  for(const ch of pat){
    if(i >= d.length) break;
    if(/\d/.test(ch)){ out += sep + d[i++]; sep = '' } else sep += ch;
  }
  return out + d.slice(i);
}
const telOk = (k, d) => { const [, , , , [a, b]] = ccOf(k); return d.length >= a && d.length <= b };
/* ключ аккаунта: для +7 — 10 цифр (как в кабинете), иначе +код и номер */
const telKey = (k, d) => ccOf(k)[3] === '7' ? d : '+' + ccOf(k)[3] + d;
function telShow(key){
  key = String(key || '');
  if(!key.startsWith('+')) return '+7 ' + fmtPhone(key);
  const c = [...CC].sort((x, y) => y[3].length - x[3].length).find(c => key.startsWith('+' + c[3])) || CC[0];
  return '+' + c[3] + ' ' + telFmt(c[0], key.slice(1 + c[3].length));
}
/* ввод: «+375 29…» выбирает страну; «8 900…» и «+7 900…» для +7 — без первой цифры */
function telIn(raw, k){
  let d = String(raw).replace(/\D/g, '');
  if(/^\s*\+/.test(raw)){
    const c = ccOf(k)[3] && d.startsWith(ccOf(k)[3]) ? ccOf(k)
      : [...CC].sort((x, y) => y[3].length - x[3].length).find(c => d.startsWith(c[3]));
    if(c){ k = c[0]; d = d.slice(c[3].length) }
  } else if(ccOf(k)[3] === '7' && d.length === 11 && /^[78]/.test(d)) d = d.slice(1);
  return { k, d: d.slice(0, ccOf(k)[4][1]) };
}
/* кнопка страны перед полем: видно флаг и код, поверх — прозрачный <select> */
const ccPick = k => { const c = ccOf(k); return `<span class="cc"><span class="cc-f" aria-hidden="true">${c[1]}</span><span class="cc-n">+${c[3]}</span>
  <svg class="cc-v" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <select id="cc" aria-label="Страна, код ${c[3]}">${CC.map(x => `<option value="${x[0]}"${x[0] === c[0] ? ' selected' : ''}>${x[1]} ${x[2]} +${x[3]}</option>`).join('')}</select></span><i class="cc-sep" aria-hidden="true"></i>`;
};
const CC_CSS = `.cc{position:relative;flex:none;display:flex;align-items:center;gap:6px;align-self:stretch;padding-right:2px}
.cc-f{font-size:20px;line-height:1}
.cc-n{font-weight:600;font-variant-numeric:tabular-nums}
.cc-v{width:10px;height:6px;color:#8E8E96}
.cc select{position:absolute;inset:0;width:100%;opacity:0;cursor:pointer;font-size:16px}
.cc-sep{flex:none;width:1px;align-self:center;height:24px;background:#E0E0E4}`;
/* подключить поле: st = { cc, phone }; ok() — после каждого изменения */
function bindTel(root, st, ok){
  if(!document.getElementById('cc-css')){ const s = document.createElement('style'); s.id = 'cc-css'; s.textContent = CC_CSS; document.head.append(s) }
  const tel = root.querySelector('#tel'), sel = root.querySelector('#cc');
  const paint = () => { const c = ccOf(st.cc); root.querySelector('.cc-f').textContent = c[1]; root.querySelector('.cc-n').textContent = '+' + c[3];
    sel.value = c[0]; sel.setAttribute('aria-label', 'Страна, код ' + c[3]); tel.placeholder = c[5]; tel.value = telFmt(st.cc, st.phone); ok() };
  tel.oninput = () => { const r = telIn(tel.value, st.cc); st.cc = r.k; st.phone = r.d; paint() };
  sel.onchange = () => { st.cc = sel.value; st.phone = st.phone.slice(0, ccOf(st.cc)[4][1]); paint(); tel.focus() };
  paint();
  return tel;
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const isPhone = () => matchMedia('(max-width: 760px)').matches;

/* ─── пункт «Начало работы» в меню кабинета ───
   Сквозной: на всех страницах кабинета, пока шаги не пройдены или не убраны.
   В прототипе меню кабинета не трогаем — пункт добавляет этот файл (start.html
   сам, остальные страницы — стенд). */
function navPatch(on){
  const nav = document.querySelector('#nav'), sup = nav && nav.querySelector('.nsup');
  if(!nav || nav.querySelector('.ob-navbox')) return;
  const a = acc(); if(a && a.hidden) return;
  const p = progress(a, 'desk'); if(a && p.n >= p.of) return;
  const ic = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 3.5c2.6.4 4.6 2.4 5 5l-5.8 5.8-4-4zM8 12l-3 3M5.8 9.6 3.5 9l2-2.5h3M10.4 14.2 11 16.5l2.5-2v-3"/></svg>';
  /* как у Everfit — отдельной строкой внизу сайдбара, над поддержкой */
  const el = document.createElement('div'); el.className = 'ob-navbox';
  el.innerHTML = `<a href="onboarding/start.html?new=1" class="ob-nav${on ? ' on' : ''}" title="Начало работы">${ic}
    <span class="ntxt">Начало работы</span><i class="nab">Старт</i><span class="cnt">${p.n}/${p.of}</span></a>`;
  sup ? nav.insertBefore(el, sup) : nav.append(el);
  if(!document.getElementById('ob-nav-css')){
    const s = document.createElement('style'); s.id = 'ob-nav-css';
    s.textContent = '.ob-navbox{flex:none;padding:0 10px 10px}.ob-nav{box-shadow:inset 0 0 0 1px var(--line);background:var(--bg)}.ob-nav .cnt{background:var(--acc-a)!important;color:var(--acc-d)!important;font-weight:700}body.navmin .ob-navbox{padding:0 8px 8px}';
    document.head.append(s);
  }
}
/* Компактный прогресс на дашборде — вместо прежнего чек-листа «Первые шаги» */
function dashCard(){
  const a = acc(); if(!a || a.hidden) return '';
  const st = stepsFor(a, 'desk'), n = st.filter(s => isDone(a, s.id)).length, next = st.find(s => !isDone(a, s.id));
  if(!next) return '';
  return `<a class="ob-dash" href="onboarding/start.html?new=1&step=${next.id}">
    <span class="ob-dash-ic">${n}/${st.length}</span>
    <span class="ob-dash-t"><b>Начало работы</b><s>Следующий шаг: ${esc(next.t)}</s></span>
    <span class="ob-dash-bar"><i style="width:${Math.round(n / st.length * 100)}%"></i></span>
    <span class="ob-dash-go">Продолжить</span></a>`;
}
const DASH_CSS = `.ob-dash{display:grid;grid-template-columns:auto minmax(0,1fr) 220px auto;align-items:center;gap:18px;margin:0 0 16px;padding:14px 18px;
  background:var(--bg);border-radius:var(--rad-l);box-shadow:inset 0 0 0 1px var(--line);text-decoration:none;color:var(--ink)}
.ob-dash:hover{box-shadow:inset 0 0 0 1px var(--line2)}
.ob-dash-ic{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--acc-a);color:var(--acc-d);font-weight:700;font-size:14px;font-variant-numeric:tabular-nums}
.ob-dash-t b{display:block;font-size:15px}
.ob-dash-t s{display:block;text-decoration:none;color:var(--tx3);font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-dash-bar{height:6px;border-radius:3px;background:var(--s1);overflow:hidden}
.ob-dash-bar i{display:block;height:100%;background:var(--acc)}
.ob-dash-go{height:36px;padding:0 16px;border-radius:var(--rad-m);background:var(--acc);color:#fff;font-weight:600;font-size:14px;display:grid;place-items:center}`;

window.OB = { ls, env, ENV_DEF, DEMO, REF, acc, save, patch, startAcc, reset, afterCode, Q, SENT, GOALS, GOALS_MAX, WIZ, DEMO_ANS, optName, answersOk,
  SECS, SEC_ORDER, SEC_SUB, STEPS, stepsFor, isDone, mark, progress, fmtPhone, esc, CC, telFmt, telOk, telKey, telShow, ccPick, bindTel, isPhone, navPatch, dashCard, DASH_CSS };
})();
