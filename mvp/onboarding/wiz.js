/* ═══════════════════════════════════════════════════════════════
   МАСТЕР ОНБОРДИНГА НА ТЕЛЕФОНЕ — общий для сайта и приложения
   Раскладка — по мобильному онбордингу Everfit: белый экран, сверху
   «назад» и полоса из отрезков, крупный вопрос по центру, ответы —
   серые плашки на всю ширину. Один вопрос — один экран; выбрал —
   сразу следующий. Цели — несколько галочек и кнопка «Продолжить».
   Стиль — фирменный: оранжевый #FC5200, заголовки Montserrat Black,
   текст Inter, подложки #F1F1F1.
   Экраны: name → OB.WIZ (role, place, clients, where, format, tool,
   goals, src). Ответы сохраняются на каждом экране (OB.patch).
   ═══════════════════════════════════════════════════════════════ */
(function(){
const { esc } = OB;
const CSS = `
.wz{min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;background:#fff;color:#141414;
  padding:var(--wz-t,env(safe-area-inset-top)) 20px calc(var(--wz-b,env(safe-area-inset-bottom)) + 16px);font-family:var(--ui)}
.wz-top{height:52px;display:grid;grid-template-columns:44px 1fr 44px;align-items:center;margin:0 -8px}
.wz-back{width:44px;height:44px;display:grid;place-items:center;border-radius:22px;color:#141414}
.wz-back svg{width:22px;height:22px}
.wz-back:active{background:#F1F1F1}
.wz-bar{display:flex;gap:5px;justify-self:center;width:min(100%,240px)}
.wz-bar i{flex:1;height:4px;border-radius:2px;background:#E3E3E3;transition:background .25s}
.wz-bar i.on{background:#FC5200}
.wz h1{margin:26px 0 0;text-align:center;font:900 24px/1.18 "Montserrat",var(--ui);letter-spacing:-.025em;text-wrap:pretty}
.wz .sub{margin:10px auto 0;max-width:320px;text-align:center;color:#666;font-size:15px;line-height:1.45;text-wrap:balance}
.wz-body{margin-top:26px;display:flex;flex-direction:column;gap:10px}
.wz-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.wz-o{position:relative;display:flex;align-items:center;gap:14px;width:100%;min-height:62px;padding:12px 16px;border-radius:16px;background:#F1F1F1;
  font:600 16.5px/1.3 var(--ui);color:#141414;text-align:left;box-shadow:inset 0 0 0 1.5px transparent;transition:background .15s,box-shadow .15s}
.wz-grid .wz-o{min-height:64px;padding:12px 18px}
.wz-o:active{background:#E8E8E8}
.wz-o.on{background:#FFF1EA;box-shadow:inset 0 0 0 1.5px #FC5200}
.wz-o .em{flex:none;width:32px;height:32px;display:grid;place-items:center;font-size:25px;line-height:1}
.wz-o .em b{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font:800 17px/1 var(--ui);color:#fff}
.wz-o .em svg{width:26px;height:26px}
.wz-o .tx{flex:1;min-width:0}
.wz-goals .wz-o{min-height:56px;font-size:15.5px}
.wz-o .ck{flex:none;width:24px;height:24px;border-radius:7px;background:#fff;box-shadow:inset 0 0 0 1.5px #D2D2D2;display:grid;place-items:center;color:#fff}
.wz-o .ck svg{width:15px;height:15px;opacity:0}
.wz-o.on .ck{background:#FC5200;box-shadow:none}
.wz-o.on .ck svg{opacity:1}
.wz-f{width:100%;height:56px;padding:0 18px;border-radius:14px;border:0;background:#fff;box-shadow:inset 0 0 0 1.5px #E3E3E3;
  font:500 17px var(--ui);color:#141414;outline:0;transition:box-shadow .15s}
.wz-f::placeholder{color:#AAA}
.wz-f:focus{box-shadow:inset 0 0 0 2px #FC5200}
.wz-ref{margin:6px 0 0;font-size:14.5px}
.wz-ref button{color:#D94600;font-weight:600;min-height:40px}
.wz-ref.ok{display:flex;gap:8px;align-items:center;padding:12px 14px;border-radius:12px;background:#F4FAF6;color:#1A9E5C;font-weight:500}
.wz-foot{position:sticky;bottom:0;margin:auto -20px 0;padding:20px 20px calc(var(--wz-b,env(safe-area-inset-bottom)) + 16px);margin-bottom:calc(-1 * (var(--wz-b,env(safe-area-inset-bottom)) + 16px));background:linear-gradient(180deg,rgba(255,255,255,0),#fff 22px)}
.wz-go{width:100%;height:54px;border-radius:14px;background:#FC5200;color:#fff;font:600 17px var(--ui);display:flex;align-items:center;justify-content:center;gap:8px}
.wz-go:active{background:#D94600}
.wz-go:disabled{background:#F1F1F1;color:#AAA}
.wz-skip{display:block;margin:6px auto 0;min-height:44px;padding:0 16px;color:#666;font:500 15px var(--ui)}
@media (prefers-reduced-motion:reduce){.wz-o,.wz-bar i{transition:none}}
`;
if(!document.getElementById('wz-css')){ const s = document.createElement('style'); s.id = 'wz-css'; s.textContent = CSS; document.head.append(s) }

const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const OK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>';
/* значки источников: Яндекс, Google, Telegram, нейросети — вместо эмодзи */
const BADGE = {
  ya: '<b style="background:#FC3F1D">Я</b>',
  g: '<svg viewBox="0 0 24 24"><path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z" fill="#4285F4"/><path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z" fill="#34A853"/><path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2Z" fill="#FBBC04"/><path d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1Z" fill="#EA4335"/></svg>',
  tg: '<b style="background:#2AABEE"><svg viewBox="0 0 24 24" style="width:17px;height:17px"><path d="M20 5 3.6 11.3c-.8.3-.8.8 0 1l4 1.3 1.6 4.8c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2-2 4.1 3c.8.4 1.3.2 1.5-.7L21.3 6c.3-1.1-.4-1.6-1.3-1Z" fill="#fff"/></svg></b>',
  '✦': '<svg viewBox="0 0 24 24"><defs><linearGradient id="wzai" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3FD3E6"/><stop offset=".5" stop-color="#6A8BFF"/><stop offset="1" stop-color="#FF6FA8"/></linearGradient></defs><path d="M12 2c.6 5 3 7.4 8 8-5 .6-7.4 3-8 8-.6-5-3-7.4-8-8 5-.6 7.4-3 8-8Z" fill="url(#wzai)" transform="translate(0 2)"/></svg>',
  '…': '<b style="background:#E3E3E3;color:#474747">…</b>'
};
const em = e => e ? `<span class="em" aria-hidden="true">${BADGE[e] || e}</span>` : '';

/* r — корень, step — 'name' или ключ из OB.WIZ; o.nav(step) — перейти, o.done() — анкета пройдена */
function render(r, step, o){
  const a = OB.acc(), an = a.answers || (a.answers = { goals: [] });
  an.goals ||= [];
  const i = OB.WIZ.indexOf(step), n = OB.WIZ.length;
  const top = back => `<div class="wz-top">${back ? `<button class="wz-back" id="wzb" aria-label="Назад">${BACK}</button>` : '<span></span>'}
    ${i > -1 ? `<div class="wz-bar" role="progressbar" aria-label="Вопрос ${i + 1} из ${n}" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${i + 1}">${OB.WIZ.map((k, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div>` : '<span></span>'}<span></span></div>`;
  const next = () => i + 1 < n ? o.nav(OB.WIZ[i + 1]) : (OB.patch({ answers: an, stage: 'final' }), o.done());
  const bindBack = () => { const b = r.querySelector('#wzb'); if(b) b.onclick = () => o.nav(i > 0 ? OB.WIZ[i - 1] : 'name') };

  /* ── как вас зовут ── */
  if(step === 'name'){
    r.innerHTML = `<div class="wz">${top(false)}
      <h1>Приятно познакомиться!<br>Как к вам обращаться?</h1>
      <p class="sub">Так вас увидят клиенты — в приглашении и в приложении.</p>
      <div class="wz-body">
        <input class="wz-f" id="fn" autocomplete="given-name" placeholder="Имя" aria-label="Имя" value="${esc(a.first)}">
        <input class="wz-f" id="ln" autocomplete="family-name" placeholder="Фамилия" aria-label="Фамилия" value="${esc(a.last)}">
        ${a.ref ? `<p class="wz-ref ok">${OK}Код ${esc(a.ref)} от ${esc(OB.REF.who)} применён</p>` : ''}
      </div>
      <div class="wz-foot"><button class="wz-go" id="nx" disabled>Продолжить</button></div></div>`;
    const fn = r.querySelector('#fn'), ln = r.querySelector('#ln'), nx = r.querySelector('#nx');
    const ok = () => { nx.disabled = !(fn.value.trim() && ln.value.trim()) };
    [fn, ln].forEach(x => { x.oninput = ok; x.onkeydown = e => { if(e.key === 'Enter' && !nx.disabled) nx.click() } });
    nx.onclick = () => { OB.patch({ first: fn.value.trim(), last: ln.value.trim(), stage: 'work' }); o.nav(OB.WIZ[0]) };
    ok(); return;
  }

  /* ── цели: несколько галочек ── */
  if(step === 'goals'){
    r.innerHTML = `<div class="wz">${top(true)}
      <h1>Что хотите наладить в первую очередь?</h1>
      <p class="sub">Отметьте всё, что важно, — с этого и начнём.</p>
      <div class="wz-body wz-goals">${OB.GOALS.map(([k, t, e]) => `<button class="wz-o${an.goals.includes(k) ? ' on' : ''}" data-g="${k}" role="checkbox" aria-checked="${an.goals.includes(k)}">${em(e)}<span class="tx">${esc(t)}</span><span class="ck">${OK}</span></button>`).join('')}</div>
      <div class="wz-foot"><button class="wz-go" id="nx">Продолжить</button></div></div>`;
    const nx = r.querySelector('#nx');
    const sync = () => { nx.textContent = an.goals.length ? 'Продолжить' : 'Пропустить' };
    r.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g, k = an.goals.indexOf(g); k > -1 ? an.goals.splice(k, 1) : an.goals.push(g);
      const on = an.goals.includes(g); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); OB.patch({ answers: an }); sync() });
    nx.onclick = next; bindBack(); sync(); return;
  }

  /* ── вопрос с одним ответом: нажал — следующий экран ── */
  const q = OB.Q.find(x => x.id === step);
  r.innerHTML = `<div class="wz">${top(true)}
    <h1>${esc(q.t)}</h1>${q.sub ? `<p class="sub">${esc(q.sub)}</p>` : ''}
    <div class="wz-body${q.grid ? ' wz-grid' : ''}" role="radiogroup" aria-label="${esc(q.t)}">${q.opts.map(([v, , label, e]) => `<button class="wz-o${an[step] === v ? ' on' : ''}" data-v="${v}" role="radio" aria-checked="${an[step] === v}">${em(e)}<span class="tx">${esc(label)}</span></button>`).join('')}</div>
    ${q.req ? '' : '<div class="wz-foot"><button class="wz-skip" id="sk">Пропустить</button></div>'}</div>`;
  let busy = false;
  r.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if(busy) return; busy = true;
    an[step] = b.dataset.v; OB.patch({ answers: an });
    r.querySelectorAll('[data-v]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b) });
    setTimeout(next, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220) });
  const sk = r.querySelector('#sk'); if(sk) sk.onclick = next;
  bindBack();
}
/* куда вернуться, если анкету бросили: первый вопрос без ответа */
const resume = a => { const an = (a && a.answers) || {}; return OB.WIZ.find(k => k !== 'goals' && k !== 'src' && !an[k]) || 'goals' };
window.OBW = { render, resume, em };
})();
