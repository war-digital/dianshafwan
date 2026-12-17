(() => {
  'use strict';

  /* ==================== 1. GUEST NAME FROM URL QUERY ==================== */
  const guestNameEl = document.getElementById('guestName');
  const wishNameInput = document.getElementById('wishName');

  function applyGuestFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('to') || params.get('kepada') || params.get('guest');
    if (raw && raw.trim()) {
      const clean = raw.replace(/\+/g, ' ').trim().slice(0, 64);
      guestNameEl.textContent = clean;
      if (wishNameInput && !wishNameInput.value) {
        wishNameInput.placeholder = clean;
      }
    }
  }
  applyGuestFromUrl();

  /* ==================== 2. COVER TRANSITIONS & COVER 2 MOTION ==================== */
  const cover1 = document.getElementById('cover1');
  const cover2 = document.getElementById('cover2');
  const btnCover1Open = document.getElementById('btnCover1Open');
  const btnSealOpen = document.getElementById('btnSealOpen');
  const btnOpenInvitation = document.getElementById('btnOpenInvitation');
  const slidesScroller = document.getElementById('slidesScroller');

  const cover2Slides = Array.from(document.querySelectorAll('.cover2-slide'));
  let cover2Index = 0;
  let cover2Timer = null;

  function startCover2Motion() {
    if (cover2Timer || cover2Slides.length < 2) return;
    cover2Timer = window.setInterval(() => {
      const prev = cover2Slides[cover2Index];
      cover2Index = (cover2Index + 1) % cover2Slides.length;
      const next = cover2Slides[cover2Index];

      // Restart CSS Ken Burns motion smoothly before fading in
      const img = next.querySelector('.cover2-bg-img');
      if (img) {
        img.style.animation = 'none';
        void img.offsetWidth;
        img.style.animation = '';
      }

      prev.classList.remove('is-showing');
      next.classList.add('is-showing');
    }, 4800);
  }

  function stopCover2Motion() {
    if (cover2Timer) {
      clearInterval(cover2Timer);
      cover2Timer = null;
    }
  }

  /* ==================== 2B. BACKGROUND MUSIC (musik.mp3) ==================== */
  const bgMusic = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  let musicUserPaused = false;
  let musicActivated = false;

  function syncMusicUI(playing) {
    if (!musicToggle) return;
    musicToggle.classList.toggle('is-playing', playing);
    musicToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
  }

  function tryStartMusic() {
    if (!bgMusic || musicUserPaused) return;
    musicActivated = true;
    if (musicToggle) musicToggle.classList.add('is-shown');
    if (bgMusic.paused) {
      const playPromise = bgMusic.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => syncMusicUI(true)).catch(() => syncMusicUI(false));
      } else {
        syncMusicUI(true);
      }
    }
  }

  if (musicToggle && bgMusic) {
    musicToggle.addEventListener('click', () => {
      if (bgMusic.paused) {
        musicUserPaused = false;
        const p = bgMusic.play();
        if (p && typeof p.then === 'function') {
          p.then(() => syncMusicUI(true)).catch(() => syncMusicUI(false));
        } else {
          syncMusicUI(true);
        }
      } else {
        musicUserPaused = true;
        bgMusic.pause();
        syncMusicUI(false);
      }
    });

    bgMusic.addEventListener('play', () => syncMusicUI(true));
    bgMusic.addEventListener('pause', () => syncMusicUI(false));

    document.addEventListener('visibilitychange', () => {
      if (!musicActivated) return;
      if (document.hidden) {
        if (!bgMusic.paused) bgMusic.pause();
      } else if (!musicUserPaused) {
        bgMusic.play().catch(() => {});
      }
    });
  }

  function openCover2() {
    if (!cover1.classList.contains('is-active')) return;
    cover1.classList.add('is-leaving');
    cover1.classList.remove('is-active');
    cover1.setAttribute('aria-hidden', 'true');

    cover2.classList.add('is-active');
    cover2.removeAttribute('aria-hidden');
    startCover2Motion();
    tryStartMusic();
  }

  function openMainInvitation() {
    if (!cover2.classList.contains('is-active')) return;
    cover2.classList.add('is-leaving');
    cover2.classList.remove('is-active');
    cover2.setAttribute('aria-hidden', 'true');
    stopCover2Motion();
    tryStartMusic();

    slidesScroller.scrollTop = 0;
    const slide1 = document.getElementById('slide-1');
    window.setTimeout(() => {
      if (slide1) slide1.classList.add('is-visible');
      startFloatingParticles();
    }, 280);
  }

  if (btnCover1Open) btnCover1Open.addEventListener('click', openCover2);
  if (btnSealOpen) btnSealOpen.addEventListener('click', openCover2);
  if (btnOpenInvitation) btnOpenInvitation.addEventListener('click', openMainInvitation);

  /* ==================== 3. LIVE COUNTDOWN (10 JANUARI 2027) ==================== */
  const TARGET_TIME = new Date('2027-01-10T10:00:00+08:00').getTime();
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');
  const cdStatus = document.getElementById('countdownStatus');

  function pad2(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = TARGET_TIME - now;

    if (diff <= 0) {
      cdDays.textContent = '00';
      cdHours.textContent = '00';
      cdMinutes.textContent = '00';
      cdSeconds.textContent = '00';
      if (cdStatus) cdStatus.textContent = 'Hari Bahagia Telah Tiba';
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    cdDays.textContent = pad2(days);
    cdHours.textContent = pad2(hours);
    cdMinutes.textContent = pad2(minutes);
    cdSeconds.textContent = pad2(seconds);
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* ==================== 4. SLIDE ANIMATION OBSERVER & PROGRESS ==================== */
  const revealItems = Array.from(document.querySelectorAll('.anim-reveal'));
  const scrollProgressBar = document.getElementById('scrollProgressBar');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      {
        root: slidesScroller,
        threshold: 0.1,
        rootMargin: '0px 0px -4% 0px'
      }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // Scroll progress hairline
  slidesScroller.addEventListener('scroll', () => {
    const maxScroll = slidesScroller.scrollHeight - slidesScroller.clientHeight;
    if (maxScroll > 0 && scrollProgressBar) {
      const pct = Math.min(100, Math.max(0, (slidesScroller.scrollTop / maxScroll) * 100));
      scrollProgressBar.style.width = `${pct.toFixed(1)}%`;
    }
  }, { passive: true });

  const btnBackTop = document.getElementById('btnBackTop');
  if (btnBackTop) {
    btnBackTop.addEventListener('click', () => {
      slidesScroller.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==================== 5. SUBTLE 3D TILT FOR SLIDE 2 LANDSCAPE ==================== */
  const landscape3dCard = document.getElementById('landscape3dCard');
  if (landscape3dCard) {
    const inner = landscape3dCard.querySelector('.landscape-3d-inner');
    const applyTilt = (clientX, clientY) => {
      const rect = landscape3dCard.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width - 0.5;
      const y = (clientY - rect.top) / rect.height - 0.5;
      if (inner) {
        inner.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
      }
    };
    const resetTilt = () => {
      if (inner) inner.style.transform = '';
    };
    landscape3dCard.addEventListener('mousemove', (e) => applyTilt(e.clientX, e.clientY));
    landscape3dCard.addEventListener('mouseleave', resetTilt);
  }

  /* ==================== 6. GALLERY LIGHTBOX WITH SWIPE ==================== */
  const galleryTiles = Array.from(document.querySelectorAll('.gallery-tile'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  const gallerySources = galleryTiles.map((tile) => {
    const img = tile.querySelector('img');
    return {
      src: img ? img.getAttribute('src') : '',
      alt: img ? img.getAttribute('alt') : ''
    };
  });

  let lbIndex = 0;

  function showLightbox(idx) {
    if (!gallerySources.length) return;
    lbIndex = (idx + gallerySources.length) % gallerySources.length;
    const item = gallerySources[lbIndex];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCaption.textContent = `Foto ${lbIndex + 1} dari ${gallerySources.length}`;
    lightbox.classList.add('is-open');
    lightbox.removeAttribute('aria-hidden');
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  galleryTiles.forEach((tile, idx) => {
    tile.addEventListener('click', () => showLightbox(idx));
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => showLightbox(lbIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => showLightbox(lbIndex + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 42) {
      showLightbox(dx > 0 ? lbIndex - 1 : lbIndex + 1);
    }
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showLightbox(lbIndex - 1);
    if (e.key === 'ArrowRight') showLightbox(lbIndex + 1);
  });

  /* ==================== 7. TOAST & CLIPBOARD (WEDDING GIFT) ==================== */
  const toastEl = document.getElementById('toast');
  let toastTimeout = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toastEl.classList.remove('is-shown');
    }, 2400);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  document.querySelectorAll('.btn-copy-rek').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const rek = btn.dataset.copy || '';
      const ok = await copyText(rek);
      if (ok) {
        const span = btn.querySelector('span');
        const original = span ? span.textContent : 'Salin';
        btn.classList.add('is-copied');
        if (span) span.textContent = 'Tersalin ✓';
        showToast(`Nomor rekening ${rek} tersalin`);
        window.setTimeout(() => {
          btn.classList.remove('is-copied');
          if (span) span.textContent = original;
        }, 2000);
      } else {
        showToast('Gagal menyalin otomatis, silakan salin manual');
      }
    });
  });

  /* ==================== 8. SAVE CALENDAR (.ICS EXPORT) ==================== */
  const btnSaveCalendar = document.getElementById('btnSaveCalendar');
  if (btnSaveCalendar) {
    btnSaveCalendar.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Undangan Digital//Dian dan Shafwan//ID',
        'BEGIN:VEVENT',
        'UID:akad-dian-shafwan-20270110@invitation',
        'DTSTAMP:20261217T120000Z',
        'DTSTART:20270110T020000Z',
        'DTEND:20270110T050000Z',
        'SUMMARY:Akad Nikah Dian & Shafwan',
        'LOCATION:Di Kediaman Mempelai Wanita',
        'DESCRIPTION:Akad Nikah Nurdian Alfahera, S.Pd & Shafwan (Pukul 10.00 - Selesai)',
        'END:VEVENT',
        'BEGIN:VEVENT',
        'UID:perjamuan-dian-shafwan-20270110@invitation',
        'DTSTAMP:20261217T120000Z',
        'DTSTART:20270110T120000Z',
        'DTEND:20270110T150000Z',
        'SUMMARY:Perjamuan Pernikahan Dian & Shafwan',
        'LOCATION:Di Kediaman Mempelai Wanita',
        'DESCRIPTION:Perjamuan Pernikahan Dian & Shafwan (Pukul 20.00 - Selesai)',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Pernikahan-Dian-dan-Shafwan.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Pengingat acara kalender diunduh');
    });
  }

  /* ==================== 9. WISHES / PESAN (LOCAL STORAGE) ==================== */
  const STORAGE_KEY = 'dian_shafwan_wishes_v1';
  const wishesForm = document.getElementById('wishesForm');
  const wishesListEl = document.getElementById('wishesList');
  const wishesCountLabel = document.getElementById('wishesCountLabel');

  const starterWishes = [
    {
      name: 'Keluarga Besar Mempelai',
      status: 'Hadir',
      message: 'Barakallahu lakuma wa baraka alaikuma wa jama’a bainakuma fii khair. Semoga menjadi keluarga sakinah, mawaddah, warahmah.',
      createdAt: 'Baru saja'
    }
  ];

  function loadWishes() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {
      // ignore storage errors
    }
    return starterWishes;
  }

  function saveWishes(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {
      // ignore quota errors
    }
  }

  function renderWishes() {
    const items = loadWishes();
    if (wishesCountLabel) {
      wishesCountLabel.textContent = `Daftar Ucapan (${items.length})`;
    }
    wishesListEl.innerHTML = '';
    items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'wish-item';

      const top = document.createElement('div');
      top.className = 'wish-top';

      const author = document.createElement('span');
      author.className = 'wish-author';
      author.textContent = item.name;

      const badge = document.createElement('span');
      badge.className = 'wish-badge';
      badge.textContent = item.status;

      top.appendChild(author);
      top.appendChild(badge);

      const text = document.createElement('p');
      text.className = 'wish-text';
      text.textContent = item.message;

      const time = document.createElement('p');
      time.className = 'wish-time';
      time.textContent = item.createdAt;

      card.appendChild(top);
      card.appendChild(text);
      card.appendChild(time);
      wishesListEl.appendChild(card);
    });
  }

  renderWishes();

  if (wishesForm) {
    wishesForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = document.getElementById('wishName').value.trim();
      const statusVal = document.getElementById('wishStatus').value;
      const msgVal = document.getElementById('wishMessage').value.trim();

      if (!nameVal || !msgVal) return;

      const nowStr = new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const items = loadWishes();
      items.unshift({
        name: nameVal,
        status: statusVal,
        message: msgVal,
        createdAt: nowStr
      });

      saveWishes(items);
      renderWishes();
      wishesForm.reset();
      showToast('Terima kasih atas doa & ucapannya');
    });
  }

  /* ==================== 10. SUBTLE AMBIENT GOLD PARTICLES ==================== */
  let particlesStarted = false;
  function startFloatingParticles() {
    if (particlesStarted) return;
    particlesStarted = true;
    const canvas = document.getElementById('petalCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let width = 0;
    let height = 0;

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width;
      canvas.height = height;
    }

    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 18 }, () => ({
      x: Math.random() * (width || 400),
      y: Math.random() * (height || 800),
      r: 1.1 + Math.random() * 2.2,
      vy: -0.18 - Math.random() * 0.25,
      vx: (Math.random() - 0.5) * 0.22,
      alpha: 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2
    }));

    function tick() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.phase += 0.02;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.14;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(243, 223, 176, ${p.alpha.toFixed(2)})`;
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }
})();
