(() => {
  const stages = [
    { mode: 'Status patungan', count: '1 dari 4 sudah bayar', sub: 'Menunggu pembayaran', progress: 25 },
    { mode: 'Status patungan', count: '3 dari 4 sudah bayar', sub: 'Masih nunggu 1 teman', progress: 75 },
    { mode: 'Booking terkonfirmasi', count: '4 dari 4 sudah bayar', sub: 'E-ticket siap dibuka', progress: 100 },
  ];

  const panel = document.querySelector('.visual');
  const status = document.getElementById('status');
  const mode = document.getElementById('mode');
  const count = document.getElementById('count');
  const fill = document.getElementById('fill');
  const sub = document.getElementById('sub');
  const buttons = [...document.querySelectorAll('.pick')];
  const toggle = document.getElementById('toggle');
  const announce = document.getElementById('announce');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let index = 0;
  let timer;
  let playing = true;
  let hovered = false;
  let focused = false;
  let inView = true;

  function render(i, manual = false) {
    const s = stages[i];
    index = i;
    mode.textContent = s.mode;
    count.textContent = s.count;
    sub.textContent = s.sub;
    sub.classList.toggle('confirmed', i === 2);
    fill.style.width = `${s.progress}%`;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));

    if (!reduced.matches) {
      status.classList.remove('rise');
      void status.offsetWidth;
      status.classList.add('rise');
    }

    if (manual) {
      announce.textContent = `${s.mode}, ${s.count}. ${s.sub}.`;
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (reduced.matches || !playing || hovered || focused || document.hidden || !inView) return;
    timer = setTimeout(() => {
      render((index + 1) % stages.length);
      schedule();
    }, 5000);
  }

  function updateToggle() {
    toggle.disabled = reduced.matches;
    toggle.textContent = reduced.matches ? 'Mode manual' : playing ? 'Jeda' : 'Putar';
  }

  buttons.forEach((b, i) =>
    b.addEventListener('click', () => {
      playing = false;
      render(i, true);
      updateToggle();
      schedule();
    })
  );

  toggle.addEventListener('click', () => {
    if (reduced.matches) return;
    playing = !playing;
    updateToggle();
    schedule();
  });

  panel.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') {
      hovered = true;
      schedule();
    }
  });

  panel.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') {
      hovered = false;
      schedule();
    }
  });

  panel.addEventListener('focusin', () => {
    focused = true;
    schedule();
  });

  panel.addEventListener('focusout', (e) => {
    focused = panel.contains(e.relatedTarget);
    schedule();
  });

  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => {
    updateToggle();
    schedule();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        schedule();
      },
      { threshold: 0.15 }
    ).observe(panel);
  }

  updateToggle();
  schedule();
})();

(() => {
  const states = [
    ['Slot 16.00 tersedia', 'Badminton · Rp120.000 untuk 4 orang.', 'Pilih slot'],
    ['Slot 16.00 dipilih', 'Patungan di Awal · Rp30.000 per orang.', 'Simulasikan bayar bagianmu'],
    ['Menunggu pembayaran', '1 dari 4 sudah bayar. Belum ada e-ticket.', 'Simulasikan semua lunas'],
    ['Booking terkonfirmasi', 'Semua sudah bayar. E-ticket demo: KM-TK2-001.', ''],
  ];

  let state = 0;
  const source = ['demo-state', 'demo-note', 'demo-step', 'demo-reset'].map((id) =>
    document.getElementById(id)
  );

  function draw() {
    const [title, note, step] = states[state];
    const [label, body, next, reset] = source;
    label.textContent = title;
    body.textContent = note;
    next.textContent = step;
    next.hidden = !step;
    reset.hidden = state === 0;
  }

  source[2].addEventListener('click', () => {
    if (state < states.length - 1) {
      state++;
      draw();
      if (state === states.length - 1) source[3].focus();
    }
  });

  source[3].addEventListener('click', () => {
    state = 0;
    draw();
    source[2].focus();
  });

  draw();
})();

(() => {
  const items = [...document.querySelectorAll('[data-reveal]')];
  if (!items.length) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('reveal-ready');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
  );

  items.forEach((el) => observer.observe(el));
})();
