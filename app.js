(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  const stage = document.getElementById('deck-stage');
  const persistentLogo = document.getElementById('persistent-logo');
  const morphProxy = document.getElementById('morph-phone-proxy');
  const progressFill = document.getElementById('top-progress-fill');
  const counterEl = document.getElementById('slide-counter');
  const nameEl = document.getElementById('nav-slide-name');
  const overviewModal = document.getElementById('overview-modal');
  const ovGrid = document.getElementById('ov-grid');

  const slideTitles = [
    'Cover — Lock Screen',
    'Dashboard Utama (Hero Morph)',
    'Latar Belakang Bisnis Ini',
    'Logo Morph 1 · Fondasi Sistem',
    'Bagaimana Bisnis Ini Bekerja?',
    'Manage Your Payments + Rollover',
    'Family Hub & Kalender Mandiri',
    'Vehicle & Document Management',
    'AI Personal Assistant + Scanner',
    'Logo Morph 2 · Validasi Pasar',
    'Bisnis Acuan: Financial & Sub',
    'Bisnis Acuan: Calendar & Family',
    'Perbandingan dengan Bisnis Acuan',
    'Keunggulan Kompetitif',
    'Logo Morph 3 · Bisnis & Roadmap',
    'Model Pendapatan',
    'Potensi Pengembangan Bisnis',
    'Closing · Terima Kasih'
  ];

  let current = 1;
  let isTransitioning = false;

  function updateScale() {
    const sx = (window.innerWidth - 24) / 1280;
    const sy = (window.innerHeight - 66) / 720;
    const scale = Math.max(0.42, Math.min(sx, sy, 1.35));
    document.documentElement.style.setProperty('--stage-scale', scale.toFixed(4));
  }
  window.addEventListener('resize', updateScale);
  updateScale();

  // Overview Grid
  slideTitles.forEach((title, idx) => {
    const n = idx + 1;
    const btn = document.createElement('button');
    btn.className = 'ov-item' + (n === 1 ? ' current' : '');
    btn.innerHTML = `<span>SLIDE ${String(n).padStart(2, '0')}</span><b>${title}</b>`;
    btn.addEventListener('click', () => { closeOverview(); goTo(n); });
    ovGrid.appendChild(btn);
  });

  function openOverview() { overviewModal.classList.add('open'); }
  function closeOverview() { overviewModal.classList.remove('open'); }
  document.getElementById('btn-overview').addEventListener('click', openOverview);
  document.getElementById('btn-close-overview').addEventListener('click', closeOverview);
  overviewModal.addEventListener('click', (e) => { if (e.target === overviewModal) closeOverview(); });

  // Phone-to-Dashboard Morph Animation (Slide 1 -> Slide 2)
  function runPhoneToDashboardMorph(done) {
    const phone = document.getElementById('hero-phone');
    const lockIcon = document.getElementById('phone-lock-icon');
    if (!phone) { done(); return; }
    if (lockIcon) lockIcon.textContent = '🔓';

    const stageRect = stage.getBoundingClientRect();
    const scale = stageRect.width / 1280;
    const pRect = phone.getBoundingClientRect();

    morphProxy.style.display = 'block';
    morphProxy.style.transition = 'none';
    morphProxy.style.left = ((pRect.left - stageRect.left) / scale) + 'px';
    morphProxy.style.top = ((pRect.top - stageRect.top) / scale) + 'px';
    morphProxy.style.width = (pRect.width / scale) + 'px';
    morphProxy.style.height = (pRect.height / scale) + 'px';
    morphProxy.style.borderRadius = '38px';
    morphProxy.style.background = '#0f172a';
    morphProxy.style.border = '2px solid #34d399';
    morphProxy.style.opacity = '1';

    requestAnimationFrame(() => {
      morphProxy.style.transition = 'all 0.62s cubic-bezier(0.22, 1, 0.36, 1)';
      morphProxy.style.left = '36px';
      morphProxy.style.top = '78px';
      morphProxy.style.width = '1208px';
      morphProxy.style.height = '614px';
      morphProxy.style.borderRadius = '22px';
      morphProxy.style.background = '#f8fafc';
      morphProxy.style.borderColor = '#c7d2fe';
    });

    setTimeout(() => {
      done();
      morphProxy.style.opacity = '0';
      setTimeout(() => {
        morphProxy.style.display = 'none';
        if (lockIcon) lockIcon.textContent = '🔒';
      }, 280);
    }, 390);
  }

  function triggerSlideEffects(n) {
    if (n === 2) {
      const counter = document.getElementById('dash-total-counter');
      if (counter) {
        const target = Number(counter.dataset.target || 8450000);
        const start = performance.now();
        function tick(now) {
          const t = Math.min(1, (now - start) / 850);
          const eased = 1 - Math.pow(1 - t, 3);
          counter.textContent = 'Rp ' + Math.round(target * eased).toLocaleString('id-ID');
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }
      document.querySelectorAll('#cat-bars .bar-fill').forEach((bar, i) => {
        bar.style.width = '0%';
        setTimeout(() => { bar.style.width = (bar.dataset.pct || 0) + '%'; }, 180 + i * 110);
      });
    }
  }

  function applySlideState(n) {
    slides.forEach((s) => s.classList.toggle('active', Number(s.dataset.slide) === n));
    const activeSlide = slides[n - 1];
    const theme = activeSlide.dataset.theme || 'light';
    const logoMode = activeSlide.dataset.logo || 'header-light';

    document.body.className = 'theme-' + theme;
    persistentLogo.className = 'persistent-logo pos-' + logoMode;

    progressFill.style.width = ((n / total) * 100).toFixed(2) + '%';
    counterEl.textContent = `${String(n).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    nameEl.textContent = slideTitles[n - 1] || '';

    ovGrid.querySelectorAll('.ov-item').forEach((item, idx) => item.classList.toggle('current', idx + 1 === n));
    current = n;
    triggerSlideEffects(n);
  }

  function goTo(target) {
    const next = Math.max(1, Math.min(total, target));
    if (next === current || isTransitioning) return;
    if (current === 1 && next === 2) {
      isTransitioning = true;
      runPhoneToDashboardMorph(() => { applySlideState(2); isTransitioning = false; });
      return;
    }
    applySlideState(next);
  }

  // Navigation Controls
  document.getElementById('btn-prev').addEventListener('click', () => goTo(current - 1));
  document.getElementById('btn-next').addEventListener('click', () => goTo(current + 1));
  document.getElementById('btn-unlock-hero').addEventListener('click', () => goTo(2));
  document.getElementById('hero-phone').addEventListener('click', () => goTo(2));
  document.getElementById('btn-goto-demo').addEventListener('click', () => goTo(2));
  document.getElementById('btn-restart-deck').addEventListener('click', () => goTo(1));

  document.addEventListener('keydown', (e) => {
    if (overviewModal.classList.contains('open')) {
      if (e.key === 'Escape') closeOverview();
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); goTo(current + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(current - 1); }
    else if (e.key === 'Home') goTo(1);
    else if (e.key === 'End') goTo(total);
    else if (e.key.toLowerCase() === 'g') openOverview();
  });

  let touchStartX = 0;
  document.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 48) goTo(dx < 0 ? current + 1 : current - 1);
  }, { passive: true });

  // Cursor Parallax on Slide 1
  stage.addEventListener('mousemove', (e) => {
    if (current !== 1) return;
    const r = stage.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    document.querySelectorAll('.orbit-chip').forEach((chip, i) => {
      const f = i % 2 === 0 ? 10 : -10;
      chip.style.marginLeft = (nx * f).toFixed(1) + 'px';
      chip.style.marginTop = (ny * f).toFixed(1) + 'px';
    });
  });

  // SIMULATOR 1: DASHBOARD FILTER (SLIDE 02)
  const dashFilter = document.getElementById('dash-filter-pills');
  dashFilter.addEventListener('click', (e) => {
    const btn = e.target.closest('.f-pill');
    if (!btn) return;
    dashFilter.querySelectorAll('.f-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('#dash-upcoming-list .up-item').forEach(item => {
      item.classList.toggle('is-hidden', f !== 'all' && item.dataset.status !== f);
    });
  });

  // SIMULATOR 2: INTERACTIVE PIPELINE STEPS (SLIDE 05)
  const stepMsgs = {
    '1': 'Langkah 01: Akun Personal / Family siap terhubung',
    '2': 'Langkah 02: Data Netflix, Spotify, STNK, & SIM tercatat rapi',
    '3': 'Langkah 03: Google Apps Script menyinkronkan Sheets ⇄ Calendar',
    '4': 'Langkah 04: Pengingat H-3 & Overdue otomatis terkirim'
  };
  const s5Pipeline = document.getElementById('s5-pipeline');
  const s5Label = document.getElementById('s5-live-label');
  s5Pipeline.addEventListener('click', (e) => {
    const col = e.target.closest('.step-col');
    if (!col) return;
    s5Pipeline.querySelectorAll('.step-col').forEach(c => c.classList.remove('active-step'));
    col.classList.add('active-step');
    s5Label.textContent = stepMsgs[col.dataset.step] || '';
  });

  // SIMULATOR 3: PAYMENT TILES + AUTO-ROLLOVER (SLIDE 06)
  let currentPay = { title: 'Netflix Family', price: 'Rp 186.000', date: '28 Nov 2026', next: '28 Des 2026', method: 'Auto-Debit BCA' };
  const roTicket = document.getElementById('ro-ticket');
  const roTitle = document.getElementById('ro-title');
  const roMethod = document.getElementById('ro-method');
  const roPrice = document.getElementById('ro-price');
  const roBadge = document.getElementById('ro-badge');
  const roDate = document.getElementById('ro-date');
  const roLog = document.getElementById('ro-log');

  function loadPayTile(btn) {
    document.querySelectorAll('.interactive-tiles .bt-card').forEach(b => b.classList.remove('active-tile'));
    btn.classList.add('active-tile');
    currentPay = {
      title: btn.dataset.title,
      price: btn.dataset.price,
      date: btn.dataset.date,
      next: btn.dataset.next,
      method: btn.dataset.method
    };
    roTicket.classList.remove('rolled');
    roTitle.textContent = currentPay.title;
    roMethod.textContent = `Metode: ${currentPay.method} · Siklus Bulanan`;
    roPrice.textContent = currentPay.price;
    roDate.textContent = currentPay.date;
    roBadge.className = 'status-badge badge-amber blink-soft';
    roBadge.textContent = '⏳ H-3';
    roLog.textContent = `Siap dilunasi — klik tombol untuk auto-rollover ${currentPay.title}.`;
  }

  document.getElementById('pay-tiles-sub').addEventListener('click', (e) => {
    const btn = e.target.closest('.bt-card');
    if (btn) loadPayTile(btn);
  });
  document.getElementById('pay-tiles-fin').addEventListener('click', (e) => {
    const btn = e.target.closest('.bt-card');
    if (btn) loadPayTile(btn);
  });

  document.getElementById('btn-rollover').addEventListener('click', () => {
    roTicket.classList.remove('rolled');
    void roTicket.offsetWidth;
    roTicket.classList.add('rolled');
    roBadge.className = 'status-badge badge-emerald';
    roBadge.textContent = '✓ Lunas · Rollover';
    roDate.textContent = currentPay.next;
    roLog.textContent = `✓ Lunas! ${currentPay.title} otomatis bergeser ke ${currentPay.next} di Google Calendar.`;
  });

  document.getElementById('btn-rollover-reset').addEventListener('click', () => {
    roTicket.classList.remove('rolled');
    roBadge.className = 'status-badge badge-amber blink-soft';
    roBadge.textContent = '⏳ H-3';
    roDate.textContent = currentPay.date;
    roLog.textContent = 'Menunggu konfirmasi pembayaran bulan November...';
  });

  // SIMULATOR 4: FAMILY HUB & KALENDER (SLIDE 07)
  const famSel = document.getElementById('fam-selector');
  famSel.addEventListener('click', (e) => {
    const btn = e.target.closest('.fav-btn');
    if (!btn) return;
    famSel.querySelectorAll('.fav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const m = btn.dataset.member;
    document.querySelectorAll('#fam-feed .ff-item').forEach(row => {
      row.classList.toggle('is-hidden', m !== 'all' && row.dataset.member !== m);
    });
  });

  const calEvents = {
    '18': { cls: 'badge-rose', tag: '18 Nov · Terlewat', title: 'Kartu Kredit BCA', sub: 'Nominal: Rp 2.500.000 · Segera tandai lunas' },
    '20': { cls: 'badge-indigo', tag: '20 Nov · Terjadwal', title: 'Rapat Sekolah & Tagihan Air', sub: 'Agenda tersinkron ke Google Calendar Keluarga' },
    '27': { cls: 'badge-indigo', tag: '27 Nov · Hari Ini', title: 'Review Keuangan Mingguan', sub: 'Tidak ada tagihan jatuh tempo hari ini' },
    '28': { cls: 'badge-emerald', tag: '28 Nov · Lunas', title: 'Netflix Family & Internet', sub: 'Sudah Auto-Rollover ke 28 Des 2026' },
    '30': { cls: 'badge-amber', tag: '30 Nov · H-3', title: 'SPP Sekolah Anak & Listrik Rumah', sub: 'Total: Rp 1.950.000 · Notif terkirim ke Ayah & Ibu' }
  };
  const calGrid = document.getElementById('cal-grid');
  const calDetail = document.getElementById('cal-event-detail');
  calGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.cd[data-day]');
    if (!btn) return;
    calGrid.querySelectorAll('.cd').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    const ev = calEvents[btn.dataset.day];
    if (ev) calDetail.innerHTML = `<span class="status-badge ${ev.cls}">${ev.tag}</span><strong>${ev.title}</strong><small>${ev.sub}</small>`;
  });

  // SIMULATOR 5: DOCUMENT VAULT (SLIDE 08)
  const vaultCards = document.getElementById('vault-cards');
  const vaultPreview = document.getElementById('vault-preview');
  vaultCards.addEventListener('click', (e) => {
    const card = e.target.closest('.vc');
    if (!card) return;
    vaultCards.querySelectorAll('.vc').forEach(v => v.classList.remove('active-vc'));
    card.classList.add('active-vc');
    vaultPreview.textContent = card.dataset.doc || '';
  });

  // SIMULATOR 6: MULTI-RECEIPT AI SCANNER (SLIDE 09)
  const scanStage = document.getElementById('scanner-stage');
  const srPills = document.getElementById('sr-pills');
  const rmVendor = document.getElementById('rm-vendor');
  const rmPrice = document.getElementById('rm-price');
  const rmDate = document.getElementById('rm-date');
  const rmCat = document.getElementById('rm-cat');
  let activeScan = { v: 'PLN Pascabayar', p: 'Rp 485.000', d: '20 Des 2026', c: 'Tagihan' };

  document.getElementById('receipt-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.rt-btn');
    if (!btn) return;
    document.querySelectorAll('#receipt-tabs .rt-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeScan = { v: btn.dataset.v, p: btn.dataset.p, d: btn.dataset.d, c: btn.dataset.c };
    rmVendor.textContent = activeScan.v;
    rmPrice.textContent = activeScan.p;
    rmDate.textContent = activeScan.d;
    rmCat.textContent = activeScan.c;
    scanStage.classList.remove('scanning');
    srPills.innerHTML = `<span>Siap memindai <b>${activeScan.v}</b> — klik tombol di bawah</span>`;
  });

  document.getElementById('btn-ai-scan').addEventListener('click', () => {
    scanStage.classList.remove('scanning');
    void scanStage.offsetWidth;
    scanStage.classList.add('scanning');
    srPills.innerHTML = '<span>⏳ Memindai struk & membaca OCR...</span>';

    setTimeout(() => {
      srPills.innerHTML = `
        <span class="sp-ok">✓ Provider: ${activeScan.v}</span>
        <span class="sp-ok">✓ Nominal: ${activeScan.p}</span>
        <span class="sp-ok">✓ Jatuh Tempo: ${activeScan.d}</span>
        <span class="sp-ok">✓ Tersimpan ke Sheets (${activeScan.c})</span>
      `;
    }, 1350);
  });

  document.getElementById('btn-ai-reset').addEventListener('click', () => {
    scanStage.classList.remove('scanning');
    srPills.innerHTML = '<span>Klik tombol untuk mencoba simulasi scan</span>';
  });

  // SIMULATOR 7: PRICING TOGGLE (SLIDE 16)
  const billingToggle = document.getElementById('billing-toggle');
  billingToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('.bt-opt');
    if (!btn) return;
    billingToggle.querySelectorAll('.bt-opt').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const plan = btn.dataset.plan;
    document.querySelectorAll('.tier-card .tc-price').forEach(el => {
      el.style.transform = 'scale(0.92)';
      setTimeout(() => {
        el.textContent = plan === 'annual' ? el.dataset.y : el.dataset.m;
        el.style.transform = 'scale(1)';
      }, 120);
    });
  });

  // Initialize Slide
  const urlSlide = Number(new URLSearchParams(window.location.search).get('slide')) || 1;
  applySlideState(Math.max(1, Math.min(total, urlSlide)));
})();
