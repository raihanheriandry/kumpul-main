/* 1. Hero Live Patungan Preview */
(() => {
  const stages = [
    {
      mode: 'Status patungan',
      count: '1 dari 4 sudah bayar',
      pct: '25%',
      sub: 'Menunggu teman bayar lewat link tagihan',
      progress: 25,
    },
    {
      mode: 'Status patungan',
      count: '3 dari 4 sudah bayar',
      pct: '75%',
      sub: 'Tinggal 1 teman lagi untuk konfirmasi slot',
      progress: 75,
    },
    {
      mode: 'Booking terkonfirmasi',
      count: '4 dari 4 sudah bayar',
      pct: '100%',
      sub: 'Lunas! E-ticket KM-TK2-001 siap dibuka',
      progress: 100,
    },
  ];

  const panel = document.querySelector('.visual');
  const status = document.getElementById('status');
  const mode = document.getElementById('mode');
  const count = document.getElementById('count');
  const pct = document.getElementById('pct');
  const fill = document.getElementById('fill');
  const sub = document.getElementById('sub');
  const buttons = [...document.querySelectorAll('.pick')];
  const toggle = document.getElementById('toggle');
  const announce = document.getElementById('announce');
  if (!panel || !status || !toggle) return;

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
    pct.textContent = s.pct;
    sub.textContent = s.sub;
    sub.classList.toggle('confirmed', i === 2);
    fill.style.width = `${s.progress}%`;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));

    if (!reduced.matches) {
      status.classList.remove('rise');
      void status.offsetWidth;
      status.classList.add('rise');
    }

    if (manual && announce) {
      announce.textContent = `${s.mode}, ${s.count}. ${s.sub}.`;
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (reduced.matches || !playing || hovered || focused || document.hidden || !inView) return;
    timer = setTimeout(() => {
      render((index + 1) % stages.length);
      schedule();
    }, 4500);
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

/* 2. Interactive Prototype Booking Simulator */
(() => {
  const TOTAL_PRICE = 140000;
  const slotData = {
    '15.00': {
      crowd: 'Sepi · 15.00',
      level: 'safe',
      dotColor: '#0E5C49',
      tip: 'Suasana masih lengang, cocok buat pemanasan santai dan parkir gampang.',
    },
    '16.00': {
      crowd: 'Sedang · 16.00',
      level: 'med',
      dotColor: '#E0A23A',
      tip: 'Jam ramai biasanya 17.00–19.00. Datang 10 menit lebih awal biar dapat parkir.',
    },
    '17.00': {
      crowd: 'Ramai · 17.00',
      level: 'busy',
      dotColor: '#C8410E',
      tip: 'Peak hour sepulang kuliah/kerja. Sebaiknya kunci slot lebih awal.',
    },
  };

  let step = 2; // 2 = Detail & jam, 3 = Cara bayar, 4 = Bayar/Selesai
  let selectedSlot = '16.00';
  let payMode = 'patungan';
  let players = 4;
  let patunganPaidAll = false;

  const stepLabel = document.getElementById('sim-step-label');
  const resetTop = document.getElementById('sim-reset-top');
  const pbars = [...document.querySelectorAll('[data-pbar]')];
  const lblS2 = document.getElementById('lbl-s2');
  const lblS3 = document.getElementById('lbl-s3');
  const lblS4 = document.getElementById('lbl-s4');

  const panelSlot = document.getElementById('sim-panel-slot');
  const panelPay = document.getElementById('sim-panel-pay');
  const panelDone = document.getElementById('sim-panel-done');

  const slotBtns = [...document.querySelectorAll('.slot-btn:not(:disabled)')];
  const condTitle = document.getElementById('sim-cond-title');
  const crowdCard = document.getElementById('sim-crowd-card');
  const crowdDot = document.getElementById('sim-crowd-dot');
  const crowdText = document.getElementById('sim-crowd-text');
  const crowdTip = document.getElementById('sim-crowd-tip');
  const toPayBtn = document.getElementById('sim-to-pay');

  const selectedInfo = document.getElementById('sim-selected-info');
  const backSlotBtn = document.getElementById('sim-back-slot');
  const payOpts = [...document.querySelectorAll('.pay-opt')];
  const playersWrap = document.getElementById('sim-players-wrap');
  const playerChips = [...document.querySelectorAll('.chip')];
  const priceNow = document.getElementById('sim-price-now');
  const confirmBtn = document.getElementById('sim-confirm');

  const ticketBox = document.getElementById('sim-ticket-box');
  const doneBadge = document.getElementById('sim-done-badge');
  const doneTitle = document.getElementById('sim-done-title');
  const doneDesc = document.getElementById('sim-done-desc');
  const doneFill = document.getElementById('sim-done-fill');
  const ticketMeta = document.getElementById('sim-ticket-meta');
  const ticketCode = document.getElementById('sim-ticket-code');
  const completeAllBtn = document.getElementById('sim-complete-all');
  const restartBtn = document.getElementById('sim-restart');

  if (!panelSlot || !panelPay || !panelDone) return;

  function formatIDR(amount) {
    return 'Rp' + Math.round(amount).toLocaleString('id-ID');
  }

  function updateProgress() {
    stepLabel.textContent = `PEMESANAN · ${step} DARI 4`;
    resetTop.hidden = step === 2;
    pbars.forEach((bar) => {
      const idx = Number(bar.dataset.pbar);
      bar.classList.toggle('done', idx <= step);
    });
    lblS2.classList.toggle('is-active', step === 2);
    lblS3.classList.toggle('is-active', step === 3);
    lblS4.classList.toggle('is-active', step === 4);

    panelSlot.hidden = step !== 2;
    panelPay.hidden = step !== 3;
    panelDone.hidden = step !== 4;
  }

  function renderSlotState() {
    const info = slotData[selectedSlot];
    slotBtns.forEach((btn) => {
      const active = btn.dataset.slot === selectedSlot;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
      const subSpan = btn.querySelector('span');
      if (subSpan) subSpan.textContent = active ? 'Dipilih' : 'Tersedia';
    });

    condTitle.textContent = `Kondisi jam ${selectedSlot}`;
    crowdText.textContent = info.crowd;
    crowdTip.textContent = info.tip;
    crowdDot.style.background = info.dotColor;
    crowdCard.className = `cond-card cond-card-${info.level}`;
    toPayBtn.textContent = `Lanjut dengan jam ${selectedSlot}`;
  }

  function renderPayState() {
    selectedInfo.textContent = `Lapangan 2 · Sab, 5 Des · ${selectedSlot} WIB`;

    payOpts.forEach((opt) => {
      const active = opt.dataset.pay === payMode;
      opt.classList.toggle('is-selected', active);
      opt.setAttribute('aria-checked', String(active));
    });

    const isSplit = payMode !== 'sendiri';
    playersWrap.hidden = !isSplit;

    playerChips.forEach((chip) => {
      const active = Number(chip.dataset.players) === players;
      chip.classList.toggle('is-selected', active);
      chip.setAttribute('aria-pressed', String(active));
    });

    const perPerson = TOTAL_PRICE / players;
    if (payMode === 'sendiri') {
      priceNow.textContent = `${formatIDR(TOTAL_PRICE)} (penuh)`;
      confirmBtn.textContent = 'Simulasikan bayar lunas';
    } else if (payMode === 'patungan') {
      priceNow.textContent = `${formatIDR(perPerson)} / orang`;
      confirmBtn.textContent = 'Simulasikan bayar bagianmu';
    } else {
      priceNow.textContent = `${formatIDR(TOTAL_PRICE)} (tagih ${formatIDR(perPerson)}/teman)`;
      confirmBtn.textContent = 'Simulasikan talangin dulu';
    }
  }

  function renderDoneState() {
    const perPerson = TOTAL_PRICE / players;
    const venueLine = ticketMeta.querySelector('span');
    if (venueLine) {
      venueLine.textContent = `Arena Marga Indoor · ${selectedSlot} WIB`;
    }

    if (payMode === 'patungan' && !patunganPaidAll) {
      const pct = Math.round((1 / players) * 100);
      ticketBox.classList.remove('is-confirmed');
      doneBadge.textContent = 'Slot ditahan · Menunggu teman';
      doneTitle.textContent = `1 dari ${players} sudah bayar`;
      doneDesc.textContent = `Bagianmu (${formatIDR(perPerson)}) lunas. Bagikan link tagihan ke ${players - 1} teman agar e-ticket terbit.`;
      doneFill.style.width = `${pct}%`;
      ticketCode.textContent = 'Belum terbit (menunggu lunas)';
      completeAllBtn.hidden = false;
    } else {
      ticketBox.classList.add('is-confirmed');
      doneBadge.textContent = 'Booking terkonfirmasi';
      if (payMode === 'sendiri') {
        doneTitle.textContent = 'Pembayaran penuh berhasil';
        doneDesc.textContent = `Total ${formatIDR(TOTAL_PRICE)} lunas. Slot langsung aman dan e-ticket siap ditunjukkan di lokasi.`;
      } else if (payMode === 'talangin') {
        doneTitle.textContent = 'Slot aman! Tagihan siap dikirim';
        doneDesc.textContent = `Kamu sudah talangin ${formatIDR(TOTAL_PRICE)}. Kirim pengingat ${formatIDR(perPerson)} ke ${players - 1} teman lewat aplikasi.`;
      } else {
        doneTitle.textContent = `${players} dari ${players} sudah bayar`;
        doneDesc.textContent = 'Semua patungan lunas tepat waktu. Sampai ketemu di lapangan!';
      }
      doneFill.style.width = '100%';
      ticketCode.textContent = 'E-Ticket: KM-TK2-001';
      completeAllBtn.hidden = true;
    }
  }

  function resetAll() {
    step = 2;
    selectedSlot = '16.00';
    payMode = 'patungan';
    players = 4;
    patunganPaidAll = false;
    renderSlotState();
    renderPayState();
    updateProgress();
  }

  slotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSlot = btn.dataset.slot;
      renderSlotState();
    });
  });

  toPayBtn.addEventListener('click', () => {
    step = 3;
    renderPayState();
    updateProgress();
  });

  backSlotBtn.addEventListener('click', () => {
    step = 2;
    updateProgress();
  });

  payOpts.forEach((opt) => {
    opt.addEventListener('click', () => {
      payMode = opt.dataset.pay;
      renderPayState();
    });
  });

  playerChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      players = Number(chip.dataset.players);
      renderPayState();
    });
  });

  confirmBtn.addEventListener('click', () => {
    patunganPaidAll = false;
    step = 4;
    renderDoneState();
    updateProgress();
  });

  completeAllBtn.addEventListener('click', () => {
    patunganPaidAll = true;
    renderDoneState();
    restartBtn.focus();
  });

  restartBtn.addEventListener('click', resetAll);
  resetTop.addEventListener('click', resetAll);

  resetAll();
})();

/* 3. Store Download Badges Interaction */
(() => {
  const buttons = [...document.querySelectorAll('[data-store]')];
  const toast = document.getElementById('store-toast');
  const title = document.getElementById('store-toast-title');
  const desc = document.getElementById('store-toast-desc');
  const closeBtn = document.getElementById('store-toast-close');
  const demoLink = document.getElementById('store-toast-demo');
  if (!buttons.length || !toast) return;

  let hideTimer;

  function showToast(storeName) {
    clearTimeout(hideTimer);
    title.textContent = `KumpulMain di ${storeName}`;
    desc.textContent = `Versi ${storeName} sedang dipersiapkan untuk peluncuran. Sambil menunggu, kamu bisa langsung coba alur booking di simulasi interaktif.`;
    toast.hidden = false;
    hideTimer = setTimeout(() => {
      toast.hidden = true;
    }, 6500);
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(btn.dataset.store || 'App Store');
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      clearTimeout(hideTimer);
      toast.hidden = true;
    });
  }

  if (demoLink) {
    demoLink.addEventListener('click', () => {
      clearTimeout(hideTimer);
      toast.hidden = true;
    });
  }
})();

/* 4. Progressive Scroll Reveal */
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
    { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
  );

  items.forEach((el) => observer.observe(el));
})();
