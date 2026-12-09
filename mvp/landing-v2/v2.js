/* Лендинг v2: лента первого экрана, вкладки и группы возможностей, ползунок тарифа. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── шапка, как у Everfit: в самом верху страницы — большая и прозрачная (.at-top), после 60 px прокрутки сжимается.
        При смене состояния логотип, меню и кнопки встают на новые места. Чтобы они ехали, а не прыгали,
        запоминаем, где каждый стоял, и доводим до нового места сдвигом за 0,3 с (приём FLIP); высоту шапки
        ведём той же анимацией. */
  const top = $('.top');
  if (top) {
    const parts = [...$('.top-in', top).children];
    const ease = { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)' };
    let was = null;
    const sync = () => {
      const now = scrollY < 60;
      if (now === was) return;
      const move = was !== null && !calm;
      const x0 = move ? parts.map(p => p.getBoundingClientRect().left) : null, h0 = top.offsetHeight;
      top.classList.toggle('at-top', now);
      was = now;
      if (!move) return;
      top.animate([{ height: h0 + 'px' }, { height: top.offsetHeight + 'px' }], ease);
      parts.forEach((p, k) => {
        if (!p.offsetParent) return;
        const dx = x0[k] - p.getBoundingClientRect().left;
        if (Math.abs(dx) > 1) p.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], ease);
      });
    };
    addEventListener('scroll', sync, { passive: true }); sync();
  }

  /* ── вертикальный слайдер первого экрана. В ленте два круга слайдов; у каждого слайда считаем,
        на сколько шагов он отстоит от текущего, и кладём это в --d — дальше его двигают стили.
        Слайды дальше двух шагов скрыты и переставляются без анимации, поэтому перескок в начало круга не виден.
        Раз в 5 секунд лента едет вверх; точки справа переключают слайды. Вне экрана, в скрытой вкладке
        и при «уменьшении движения» лента сама не листается. */
  const reel = $('#reel');
  if (reel) {
    const ss = $$('.reel-s', reel), dots = $$('.reel-nav button', reel), words = $$('#rot b');
    const L = ss.length, N = dots.length;
    let cur = 0, timer = 0, seen = true;
    const place = () => {
      ss.forEach((s, k) => {
        let d = ((k - cur) % L + L) % L; if (d > L / 2) d -= L;
        s.style.setProperty('--d', d);
        s.classList.toggle('far', Math.abs(d) > 2);
        s.classList.toggle('on', d === 0);
      });
      const n = cur % N;
      dots.forEach((b, k) => { b.classList.toggle('on', k === n); b.setAttribute('aria-current', k === n); });
      words.forEach((w, k) => { w.classList.toggle('out', w.classList.contains('on') && k !== n); w.classList.toggle('on', k === n); });
    };
    const go = step => { cur = ((cur + step) % L + L) % L; place(); };
    const run = () => {
      clearInterval(timer);
      if (!calm && seen && !document.hidden) timer = setInterval(() => go(1), 5000);
    };
    dots.forEach((b, k) => b.addEventListener('click', () => { go((k - cur % N + N) % N); run(); }));
    /* телефон и планшет: слайды листаются пальцем. Лента едет за пальцем; отпустили дальше пятой части
       ширины слайда или резким движением — следующий/предыдущий слайд, иначе возврат. Вертикальный жест
       отдаём прокрутке страницы (touch-action: pan-y). */
    const mq = matchMedia('(max-width:1020px)');
    let x0 = null, y0 = 0, t0 = 0, dx = 0, drag = false;
    reel.addEventListener('pointerdown', e => {
      if (!mq.matches || e.target.closest('button')) return;
      x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); dx = 0; drag = false;
    });
    reel.addEventListener('pointermove', e => {
      if (x0 === null) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!drag) {
        if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
        if (Math.abs(my) > Math.abs(mx)) { x0 = null; return; }
        drag = true; clearInterval(timer); reel.classList.add('drag');
        try { reel.setPointerCapture(e.pointerId); } catch {}
      }
      dx = mx; reel.style.setProperty('--dx', dx + 'px');
    });
    const release = e => {
      if (x0 === null) return;
      x0 = null;
      if (!drag) return;
      drag = false; reel.classList.remove('drag'); reel.style.setProperty('--dx', '0px');
      const w = ss[0].offsetWidth, fast = Math.abs(dx) / (performance.now() - t0) > .4;
      if (e.type === 'pointerup' && (Math.abs(dx) > w * .2 || (fast && Math.abs(dx) > 24))) go(dx < 0 ? 1 : -1);
      run();
    };
    reel.addEventListener('pointerup', release);
    reel.addEventListener('pointercancel', release);
    place();
    new IntersectionObserver(es => { seen = es[0].isIntersecting; run(); }, { threshold: .2 }).observe(reel);
    document.addEventListener('visibilitychange', run);
  }

  /* ── доверие: кружки с фото встают в строку по одному.
        1) Когда полоса попадает на экран, кружки по очереди падают сверху и встраиваются слева направо;
           счётчик в конце строки растёт вместе с ними и на последнем кружке показывает «+1000».
        2) Дальше раз в 2,4 секунды в конец строки приходит следующий тренер из списка, строка сдвигается,
           самый левый кружок сжимается и уходит, счётчик вздрагивает. Число при этом не меняется.
        При «уменьшении движения» строка сразу полная и стоит на месте. */
  const trust = $('#trust');
  if (trust) {
    const more = $('#trustMore'), pool = trust.dataset.pool.split(' ');
    const N = Math.max(3, +getComputedStyle(trust).getPropertyValue('--n') || 9);
    const TOTAL = 1000;
    let next = 0, timer = 0, filled = false, seen = false;
    const make = (fresh) => {
      const a = document.createElement('span');
      a.className = 'trust-a' + (fresh ? ' new' : '');
      const i = new Image(); i.alt = ''; i.loading = 'eager'; i.decoding = 'async'; i.src = pool[next++ % pool.length];
      a.append(i); trust.insertBefore(a, more);
      return a;
    };
    const land = a => requestAnimationFrame(() => requestAnimationFrame(() => a.classList.remove('new')));
    const bump = () => { more.classList.add('bump'); setTimeout(() => more.classList.remove('bump'), 260); };
    const join = () => {
      land(make(true)); bump();
      const first = $('.trust-a:not(.out)', trust);
      first.classList.add('out');
      setTimeout(() => first.remove(), 650);
    };
    const loop = () => { clearInterval(timer); if (filled && seen && !document.hidden && !calm) timer = setInterval(join, 2400); };
    const fill = () => {
      if (calm) { for (let k = 0; k < N; k++) make(false); filled = true; return; }
      more.textContent = '+0';
      for (let k = 0; k < N; k++) setTimeout(() => {
        land(make(true)); bump();
        more.textContent = '+' + Math.round(TOTAL * (k + 1) / N);
        if (k === N - 1) { filled = true; loop(); }
      }, 250 + k * 130);
    };
    let started = false;
    new IntersectionObserver(es => {
      seen = es[0].isIntersecting;
      if (seen && !started) { started = true; fill(); }
      loop();
    }, { threshold: .6 }).observe(trust);
    document.addEventListener('visibilitychange', loop);
  }

  /* ── лента отзывов: стрелки листают на две карточки; у края ленты стрелка гаснет */
  const wall = $('#wall');
  if (wall) {
    const btns = $$('.wall-nav button');
    const upd = () => btns.forEach(b => { b.disabled = +b.dataset.dir < 0 ? wall.scrollLeft < 4 : wall.scrollLeft > wall.scrollWidth - wall.clientWidth - 4; });
    btns.forEach(b => b.addEventListener('click', () => wall.scrollBy({ left: +b.dataset.dir * 630, behavior: calm ? 'auto' : 'smooth' })));
    wall.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* ── видеоотзывы: в карточке ролик играет без звука, пока она на экране; нажатие открывает окно
        с полным видео со звуком. Пока окно открыто, превью стоят. При «уменьшении движения» превью не играют. */
  const cards = $$('.rv-video'), modal = $('#vmodal');
  if (cards.length && modal) {
    const big = $('video', modal);
    const preview = (v, on) => { if (on && !calm && !modal.open) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); };
    const io = new IntersectionObserver(es => es.forEach(e => { e.target.dataset.seen = e.isIntersecting ? 1 : ''; preview($('video', e.target), e.isIntersecting); }), { threshold: .5 });
    cards.forEach(c => {
      io.observe(c);
      c.addEventListener('click', () => {
        big.poster = c.dataset.poster || ''; big.src = c.dataset.video;
        modal.showModal();
        cards.forEach(x => $('video', x).pause());
        big.muted = false; big.currentTime = 0;
        const p = big.play(); if (p) p.catch(() => {});
      });
    });
    $('.vmodal-x', modal).addEventListener('click', () => modal.close());
    modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });      /* щелчок мимо видео */
    modal.addEventListener('close', () => {
      big.pause(); big.removeAttribute('src'); big.load();
      cards.forEach(c => preview($('video', c), !!c.dataset.seen));
    });
  }

  /* ── первая вкладка: анимация конструктора по сценарию ролика Everfit (текст -> кнопка -> разбор -> карточка -> календарь).
        Времена шагов — как в исходном ролике (он длится 6,3 с). Шаг — это класс на блоке .aid; что он меняет, описано в стилях.
        Пока вкладка открыта, сценарий повторяется; при уходе с вкладки останавливается. */
  const aid = $('#aid');
  if (aid) {
    const STEPS = [[250, 's1'], [750, 'press'], [1000, 's2'], [1500, 's3'], [1750, 's4'], [2250, 's5'], [2750, 's6'], [3050, 's6b'],
      [3500, 's7'], [4000, 's8'], [4500, 's9'], [4800, 's10'], [5300, 's11'], [5800, 's12']];
    let timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const play = () => {
      stop();
      aid.className = 'aid reset'; void aid.offsetWidth; aid.className = 'aid';          /* мгновенно в начало */
      STEPS.forEach(([t, c]) => timers.push(setTimeout(() => aid.classList.add(c), t)));
      timers.push(setTimeout(play, 8200));
    };
    if (calm) aid.className = 'aid ' + STEPS.map(s => s[1]).join(' ');                   /* без движения — сразу итог: календарь */
    else $('#stage').addEventListener('scene', e => (e.detail === 0 ? play() : stop()));
  }

  /* ── телефон и планшет: кадр вкладок и кадр карточки стоят прямо под выбранным пунктом, а не над списком,
        иначе выбранная картинка меняется за краем экрана. Кадр переносится в DOM под пункт; страница
        прокручивается так, чтобы нажатый пункт остался под пальцем, и докручивается, если кадр не влез.
        На широком экране кадр возвращается на своё место. */
  const narrow = matchMedia('(max-width:1020px)');
  const follow = (frame, host, before, btn) => {
    const y0 = btn ? btn.getBoundingClientRect().top : 0;
    if (frame.parentNode !== host || frame.nextSibling !== before) host.insertBefore(frame, before);
    if (!btn) return;
    const y1 = btn.getBoundingClientRect().top;
    if (Math.abs(y1 - y0) > 1) scrollBy({ top: y1 - y0, behavior: 'instant' });
    const over = frame.getBoundingClientRect().bottom - innerHeight + 12;
    const room = btn.getBoundingClientRect().top - (($('.top') || {}).offsetHeight || 60) - 8;
    if (over > 0 && room > 0) scrollBy({ top: Math.min(over, room), behavior: calm ? 'instant' : 'smooth' });
  };

  /* ── вкладки: листаются сами, пока человек не выбрал вкладку; под курсором и вне экрана стоят.
        На телефоне сами не листаются: кадр стоит под выбранной вкладкой и не должен прыгать по странице. */
  const tabs = $('#tabs'), stage = $('#stage');
  if (tabs && stage) {
    const tb = $$('.tab', tabs), sc = $$('.scene', stage);
    const home = [stage.parentNode, stage.nextSibling];
    const dock = btn => narrow.matches ? follow(stage, tabs, $('.tab.on', tabs).nextSibling, btn) : follow(stage, home[0], home[1]);
    let auto = !calm && !narrow.matches;
    const show = i => {
      tb.forEach((t, n) => {
        t.classList.remove('auto');
        t.classList.toggle('on', n === i);
        t.setAttribute('aria-selected', n === i);
      });
      sc.forEach((s, n) => s.classList.toggle('on', n === i));
      stage.dispatchEvent(new CustomEvent('scene', { detail: i }));
      if (auto) { void tb[i].offsetWidth; tb[i].classList.add('auto'); }
    };
    tb.forEach((t, i) => {
      t.addEventListener('click', () => { auto = false; show(i); dock(t); });
      $('.tab-pg', t).addEventListener('animationend', () => { if (auto) show((i + 1) % tb.length); });
    });
    dock(); narrow.addEventListener('change', () => dock());
    const hold = on => tabs.classList.toggle('hold', on);
    [tabs, stage].forEach(el => {
      el.addEventListener('mouseenter', () => hold(true));
      el.addEventListener('mouseleave', () => hold(false));
    });
    if (auto) {
      let started = false;
      new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting && !started) { started = true; if (auto) show(0); }
        hold(!e.isIntersecting);
      }), { threshold: .35 }).observe(stage);
    }
  }

  /* ── группы возможностей: в списке открыт один пункт, в кадре справа проигрывается его сцена.
        Сцена — .gv[data-k]. Её элементы с data-at="мс[,мс…]" получают в эти моменты классы go, go2, go3;
        data-type печатает текст, data-count="от,до,мс,шаг[,time]" считает число. Пока сцена на экране,
        она повторяется (data-len + пауза); ушла с экрана или выбран другой пункт — останавливается. */
  const fmtN = (v, step, time) => {
    if (time) { const s = Math.max(0, Math.round(v)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
    const r = Math.round(v / step) * step, d = step % 1 ? 1 : 0;
    return r.toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/[  ]/g, ' ');
  };
  const scene = (() => {
    const T = new WeakMap();
    const stop = g => { (T.get(g) || []).forEach(t => { clearTimeout(t); cancelAnimationFrame(t); }); T.set(g, []); };
    const reset = g => {
      stop(g);
      g.classList.add('rs');
      $$('.go,.go2,.go3,.go4', g).forEach(e => e.classList.remove('go', 'go2', 'go3', 'go4'));
      $$('[data-type]', g).forEach(e => { e.textContent = ''; });
      $$('[data-count]', g).forEach(e => { const [f, , , s, tm] = e.dataset.count.split(','); e.textContent = fmtN(+f, +s, tm); });
      void g.offsetWidth; g.classList.remove('rs');
    };
    const end = g => {                                         /* без движения — сразу итоговое состояние */
      reset(g); g.classList.add('rs');
      $$('[data-at]', g).forEach(e => e.dataset.at.split(',').forEach((_, i) => e.classList.add(i ? 'go' + (i + 1) : 'go')));
      $$('[data-type]', g).forEach(e => { e.textContent = e.dataset.type; });
      $$('[data-count]', g).forEach(e => { const [, t, , s, tm] = e.dataset.count.split(','); e.textContent = fmtN(+t, +s, tm); });
    };
    const play = g => {
      if (calm) { end(g); return; }
      reset(g);
      const list = T.get(g), at = (ms, fn) => list.push(setTimeout(fn, ms));
      $$('[data-at]', g).forEach(e => e.dataset.at.split(',').forEach((t, i) => at(+t, () => e.classList.add(i ? 'go' + (i + 1) : 'go'))));
      $$('[data-type]', g).forEach(e => {
        const txt = e.dataset.type, t0 = +(e.dataset.at || '0').split(',')[0];
        for (let n = 1; n <= txt.length; n++) at(t0 + n * 32, () => { e.textContent = txt.slice(0, n); });
      });
      $$('[data-count]', g).forEach(e => {
        const [f, t, dur, s, tm] = e.dataset.count.split(','), t0 = +(e.dataset.at || '0').split(',')[0];
        at(t0, () => {
          const s0 = performance.now();
          const step = now => {
            const k = Math.min(1, (now - s0) / +dur), v = +f + (+t - +f) * (tm ? k : 1 - Math.pow(1 - k, 3));
            e.textContent = fmtN(v, +s, tm);
            if (k < 1) list.push(requestAnimationFrame(step));
          };
          list.push(requestAnimationFrame(step));
        });
      });
      at(+(g.dataset.len || 5000) + 2200, () => play(g));
    };
    return { play, stop, end };
  })();
  $$('.grp').forEach(g => {
    const items = $$('.acc-i', g), shots = $$('.grp-v .gv', g), frame = $('.grp-v', g);
    let seen = false;
    const cur = () => $('.gv.on', frame);
    const home = [frame.parentNode, frame.nextSibling];
    const dock = btn => { const it = $('.acc-i.on', g); narrow.matches && it ? follow(frame, it, null, btn) : follow(frame, home[0], home[1]); };
    dock(); narrow.addEventListener('change', () => dock());
    items.forEach(it => $('.acc-b', it).addEventListener('click', e => {
      items.forEach(x => {
        x.classList.toggle('on', x === it);
        $('.acc-b', x).setAttribute('aria-expanded', x === it);
      });
      dock(e.currentTarget);
      shots.forEach(s => { const on = s.dataset.k === it.dataset.k; s.classList.toggle('on', on); if (!on) scene.stop(s); });
      if (seen) scene.play(cur());
    }));
    new IntersectionObserver(es => {
      const now = es[0].isIntersecting;
      if (now && !seen) scene.play(cur()); else if (!now && seen) scene.stop(cur());
      seen = now;
    }, { threshold: .4 }).observe(frame);
    document.addEventListener('visibilitychange', () => { if (document.hidden) scene.stop(cur()); else if (seen) scene.play(cur()); });
  });

  /* ── сцены слайдера первого экрана: сцена слайда играет, пока слайд текущий (тот же движок, что у карточек) */
  $$('.reel-s').forEach(s => {
    const hx = $('.hx', s);
    if (!hx) return;
    let was = null;
    const sync = () => {
      const on = s.classList.contains('on');
      if (on === was) return;
      was = on;
      if (on) scene.play(hx); else scene.stop(hx);
    };
    new MutationObserver(sync).observe(s, { attributes: true, attributeFilter: ['class'] });
    sync();
  });

  /* ── сцены вкладок 2–4: играют, пока вкладка открыта */
  $$('.scene').forEach(s => {
    const tx = $('.tx', s);
    if (!tx) return;
    let was = null;
    const sync = () => {
      const on = s.classList.contains('on');
      if (on === was) return;
      was = on;
      if (on) scene.play(tx); else scene.stop(tx);
    };
    new MutationObserver(sync).observe(s, { attributes: true, attributeFilter: ['class'] });
    sync();
  });

  /* ── тариф: та же сетка, что на действующем сайте */
  const PRICE = [['до 5 клиентов', 490], ['6–10 клиентов', 990], ['11–20 клиентов', 1990], ['21–50 клиентов', 3990],
    ['51–100 клиентов', 7990], ['больше 100 клиентов', 9990]];
  const rng = $('#prRange');
  if (rng) {
    const put = () => {
      const [lbl, sum] = PRICE[+rng.value];
      $('#prSum').textContent = sum.toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₽';
      $('#prLbl').textContent = lbl;
      rng.setAttribute('aria-valuetext', `${lbl} — ${sum} ₽ в месяц`);
    };
    rng.addEventListener('input', put); put();
  }
})();
