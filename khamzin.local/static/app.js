/* Интерактив портала */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /*Шапка: тень при прокрутке*/
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    const top = document.getElementById('toTop');
    if (top) top.classList.toggle('show', window.scrollY > 400);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /*Бургер-меню*/
  const burger = document.getElementById('burger');
  const nav = document.getElementById('mainNav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      nav.classList.toggle('open');
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.classList.remove('open');
      nav.classList.remove('open');
    }));
  }

  /*Кнопка наверх»*/
  const toTop = document.getElementById('toTop');
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /*Появление элементов при прокрутке*/
  const reveal = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveal.forEach(el => io.observe(el));
  } else {
    reveal.forEach(el => el.classList.add('in'));
  }

  /*Анимированные счётчики*/
  const counters = document.querySelectorAll('[data-count]');
  const runCounter = (el) => {
    const target = +el.dataset.count;
    const dur = 1400; const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target).toLocaleString('ru-RU');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && counters.length) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.5 });
    counters.forEach(c => cio.observe(c));
  }

  /*Фильтр каталога по категориям*/
  const chips = document.querySelectorAll('#catFilter .chip');
  const cards = document.querySelectorAll('#catalogGrid .card');
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const cat = chip.dataset.cat;
    cards.forEach(card => {
      const show = cat === 'all' || card.dataset.cat === cat;
      card.classList.toggle('hide', !show);
    });
  }));

  /*Авто переключение слайдера*/
  const slider = document.getElementById('slider');
  if (slider) {
    const track = slider.querySelector('.slides');
    const slides = slider.querySelectorAll('.slide');
    const dotsBox = document.getElementById('slideDots');
    let idx = 0, timer = null;
    const total = slides.length;

    slides.forEach((_, i) => {
      const d = document.createElement('button');
      d.className = 'dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => { go(i); restart(); });
      dotsBox.appendChild(d);
    });
    const dots = dotsBox.querySelectorAll('.dot');

    const go = (n) => {
      idx = (n + total) % total;
      track.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    };
    const next = () => go(idx + 1);
    const prev = () => go(idx - 1);
    const start = () => { timer = setInterval(next, 3000); };
    const restart = () => { clearInterval(timer); start(); };

    document.getElementById('slideNext').addEventListener('click', () => { next(); restart(); });
    document.getElementById('slidePrev').addEventListener('click', () => { prev(); restart(); });
    slider.addEventListener('mouseenter', () => clearInterval(timer));
    slider.addEventListener('mouseleave', start);
    start();
  }

  /*Маска для даты*/
  const dateField = document.getElementById('dateField');
  if (dateField) {
    dateField.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '').slice(0, 8);
      let out = v;
      if (v.length > 4) out = v.slice(0, 2) + '.' + v.slice(2, 4) + '.' + v.slice(4);
      else if (v.length > 2) out = v.slice(0, 2) + '.' + v.slice(2);
      e.target.value = out;
    });
  }

  /*Универсальные модальные окна*/
  const openModal = (m) => { if (m) { m.hidden = false; document.body.style.overflow = 'hidden'; } };
  const closeModal = (m) => { if (m) { m.hidden = true; document.body.style.overflow = ''; } };
  document.querySelectorAll('[data-close]').forEach(el => {
    el.addEventListener('click', () => closeModal(el.closest('.modal')));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.modal:not([hidden])').forEach(closeModal);
  });

  //Модальный отзыв в личном кабинете
  const reviewModal = document.getElementById('reviewModal');
  document.querySelectorAll('.js-open-review').forEach(btn => btn.addEventListener('click', () => {
    document.getElementById('reviewReqId').value = btn.dataset.id;
    document.getElementById('reviewItemTitle').textContent = btn.dataset.title;
    openModal(reviewModal);
  }));

  //Модальный статус в админ панеле
  const statusModal = document.getElementById('statusModal');
  document.querySelectorAll('.js-open-status').forEach(btn => btn.addEventListener('click', () => {
    document.getElementById('statusReqId').value = btn.dataset.id;
    document.getElementById('statusInfo').textContent =
      `Заявка #${btn.dataset.id} · ${btn.dataset.who} · ${btn.dataset.title}`;
    statusModal.querySelectorAll('input[name="status"]').forEach(r => {
      r.checked = (r.value === btn.dataset.status);
    });
    openModal(statusModal);
  }));

  /*Авто скрытие тоста*/
  document.querySelectorAll('.toast').forEach((t, i) => {
    setTimeout(() => t.classList.add('show'), 60 * i);
    setTimeout(() => { t.classList.add('hide'); setTimeout(() => t.remove(), 400); }, 4200 + 60 * i);
  });

  /*Каскадное появление*/
  if (!reduceMotion) {
    const grids = document.querySelectorAll('.bento');
    if (grids && grids.length) {
      grids.forEach(function (grid) {
        const tiles = grid.querySelectorAll('.reveal');
        tiles.forEach(function (el, i) {
          const delay = Math.min(i * 0.06, 0.42);
          el.style.setProperty('--reveal-delay', delay + 's');
        });
      });
    }
  }

  /*Тильт-анимацмя*/
  if (!reduceMotion) {
    const tiltEls = document.querySelectorAll('[data-tilt]');
    if (tiltEls && tiltEls.length) {
      const fine = !window.matchMedia || window.matchMedia('(pointer: fine)').matches;
      if (fine) {
        const MAX = 5;

        tiltEls.forEach(function (el) {
          let raf = null;

          function apply(e) {
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            const ry = (px - 0.5) * 2 * MAX;
            const rx = (0.5 - py) * 2 * MAX;
            if (raf) cancelAnimationFrame(raf);
            raf = requestAnimationFrame(function () {
              el.style.transform =
                'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' +
                ry.toFixed(2) + 'deg) translateY(-6px)';
            });
          }

          function reset() {
            if (raf) cancelAnimationFrame(raf);
            el.style.transform = '';
          }

          el.addEventListener('mouseenter', function () { el.classList.add('is-tilting'); });
          el.addEventListener('mousemove', apply);
          el.addEventListener('mouseleave', function () {
            el.classList.remove('is-tilting');
            reset();
          });
        });
      }
    }
  }
})();