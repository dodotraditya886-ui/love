/* ============================================
   BIRTHDAY WEBSITE - Annisa Fhadila Hasna
   Vanilla JavaScript - Interactive Features
   ============================================ */

'use strict';

// =============================================
// LOADING SCREEN - KUE & LILIN
// (Sebelumnya tombol-tombol ini tidak punya fungsi JS sama sekali,
//  jadi halaman macet selamanya di loading screen. Diperbaiki di sini.)
// =============================================
let lsCandlesLit     = [true, true, true, true, true];
let lsAllBlown        = false;
let lsBlowInProgress  = false;
let lsDismissed       = false;
let lsMicStream       = null;
let lsAudioCtx        = null;
let lsAnalyser        = null;
let lsMicActive       = false;

function lsBlowSingleCandle(id) {
  const candle = document.querySelector('.ls-candle[data-id="' + id + '"]');
  if (!candle || !lsCandlesLit[id]) return;
  lsCandlesLit[id] = false;

  // Padamkan dengan halus: api mengecil & memudar dulu, baru disembunyikan
  const flameWrap = candle.querySelector('.ls-flame-wrap');
  if (flameWrap) flameWrap.classList.add('ls-extinguish');

  setTimeout(() => {
    candle.classList.add('blown');
    const smoke = document.createElement('div');
    smoke.className = 'ls-smoke';
    const body = candle.querySelector('.ls-candle-body');
    if (body) body.appendChild(smoke);
    setTimeout(() => smoke.remove(), 1500);
  }, 320);
}

function lsBlowCandles() {
  if (lsAllBlown || lsBlowInProgress) return;

  const lit = [2, 0, 4, 1, 3].filter(id => lsCandlesLit[id]); // urutan dari tengah keluar
  if (lit.length === 0) { lsShowBlowMessage(); return; }

  lsBlowInProgress = true;
  const hint = document.getElementById('ls-hint');
  if (hint) hint.textContent = 'Tiup... tiup... tiup...';

  lit.forEach((id, i) => {
    setTimeout(() => {
      lsBlowSingleCandle(id);
      if (i === lit.length - 1) {
        lsBlowInProgress = false;
        setTimeout(lsShowBlowMessage, 550);
      }
    }, i * 280);
  });
}

function lsShowBlowMessage() {
  if (lsAllBlown) return;
  lsAllBlown = true;

  const hint = document.getElementById('ls-hint');
  const msg  = document.getElementById('ls-msg');
  if (hint) hint.style.opacity = '0';
  if (msg)  msg.textContent = 'Semoga semua harapanmu terkabul, Annisa...';

  const row = document.getElementById('ls-candles-row');
  if (row && typeof burstConfetti === 'function') burstConfetti(row, 36);

  if (lsMicActive) lsStopMic();

  // Lanjut otomatis ke website setelah merayakan sebentar
  setTimeout(dismissLoading, 1900);
}

async function lsStartMic() {
  if (lsMicActive || lsAllBlown) return;
  const btn  = document.querySelector('.ls-btn-mic');
  const hint = document.getElementById('ls-hint');

  try {
    lsMicStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    lsAudioCtx  = new (window.AudioContext || window.webkitAudioContext)();
    lsAnalyser  = lsAudioCtx.createAnalyser();
    lsAnalyser.fftSize = 512;

    const source = lsAudioCtx.createMediaStreamSource(lsMicStream);
    source.connect(lsAnalyser);

    lsMicActive = true;
    if (btn)  { btn.textContent = 'Mendengarkan... tiup sekarang!'; btn.classList.add('listening'); }
    if (hint) hint.textContent = 'Tiup ke arah mikrofon HP/laptop-mu...';

    lsDetectBlow();
  } catch (err) {
    if (btn)  btn.textContent = 'Mikrofon tidak tersedia';
    if (hint) hint.textContent = 'Tidak bisa akses mikrofon, coba tombol "Tiup Lilin" saja.';
    console.warn('Mic error:', err);
  }
}

function lsDetectBlow() {
  if (!lsAnalyser) return;
  const dataArray = new Uint8Array(lsAnalyser.fftSize);
  let blownStreak = 0;

  function check() {
    if (!lsMicActive) return;
    lsAnalyser.getByteFrequencyData(dataArray);
    const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

    if (avg > 28) {
      blownStreak++;
      if (blownStreak > 3) {
        const lit = lsCandlesLit.map((v, i) => v ? i : -1).filter(i => i >= 0);
        if (lit.length > 0) {
          lsBlowSingleCandle(lit[Math.floor(Math.random() * lit.length)]);
          if (lit.length === 1) {
            lsStopMic();
            setTimeout(lsShowBlowMessage, 550);
            return;
          }
        }
        blownStreak = 0;
      }
    } else {
      blownStreak = Math.max(0, blownStreak - 1);
    }
    requestAnimationFrame(check);
  }
  check();
}

function lsStopMic() {
  lsMicActive = false;
  if (lsMicStream) { lsMicStream.getTracks().forEach(t => t.stop()); lsMicStream = null; }
  if (lsAudioCtx)  { lsAudioCtx.close(); lsAudioCtx = null; }
  const btn = document.querySelector('.ls-btn-mic');
  if (btn) { btn.textContent = 'Tiup via Mikrofon'; btn.classList.remove('listening'); }
}

function dismissLoading() {
  if (lsDismissed) return;
  lsDismissed = true;
  if (lsMicActive) lsStopMic();

  const screen = document.getElementById('loading-screen');
  if (!screen) return;

  screen.classList.add('dismissed'); // transisi fade + scale halus (sudah didefinisikan di CSS)
  document.body.style.overflow = '';

  // Coba mulai musik begitu website terbuka
  const audio = document.getElementById('bg-music');
  if (audio) {
    audio.volume = 0.35;
    audio.play().catch(() => {});
  }

  setTimeout(() => { screen.style.display = 'none'; }, 950);
}

// ─────────────────────────────────────────────────────────────────────────
// COUNTDOWN 10 DETIK — otomatis dismiss loading screen
// ─────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────
// MUSIK OTOMATIS DI LOADING SCREEN
// Browser memblokir autoplay tanpa interaksi, jadi kita play saat
// user pertama kali menyentuh/klik layar (termasuk tombol Tiup Lilin)
// ─────────────────────────────────────────────────────────────────────────
(function autoStartMusic() {
  let played = false;
  function tryPlay() {
    if (played) return;
    played = true;
    const audio = document.getElementById('bg-music');
    if (audio) {
      audio.volume = 0.30;
      audio.play().catch(() => {});
    }
    document.removeEventListener('pointerdown', tryPlay);
    document.removeEventListener('keydown', tryPlay);
  }
  document.addEventListener('pointerdown', tryPlay, { once: true });
  document.addEventListener('keydown', tryPlay, { once: true });
  // Coba juga setelah 500ms (beberapa browser izinkan jika halaman sudah fokus)
  setTimeout(() => {
    const audio = document.getElementById('bg-music');
    if (audio && audio.paused) {
      audio.volume = 0.30;
      audio.play().catch(() => {});
    }
  }, 600);
})();

(function startCountdown() {
  let remaining = 10;
  const secEl      = document.getElementById('ls-sec');
  const countdownEl = document.getElementById('ls-countdown');

  const tick = setInterval(() => {
    if (lsDismissed) { clearInterval(tick); return; }
    remaining--;
    if (secEl) secEl.textContent = remaining;
    if (remaining <= 0) {
      clearInterval(tick);
      if (!lsDismissed) dismissLoading();
    }
  }, 1000);

  // Sembunyikan countdown setelah dimiss manual
  const origDismiss = window.dismissLoading || dismissLoading;
})();

// Kunci scroll selama loading screen tampil + isi lapisan partikel ambient
(function initLoadingScreen() {
  const screen = document.getElementById('loading-screen');
  if (!screen) return;
  document.body.style.overflow = 'hidden';

  const sparkleLayer = document.getElementById('ls-sparkles');
  if (sparkleLayer) {
    for (let i = 0; i < 24; i++) {
      const s = document.createElement('div');
      s.className = 'ls-sparkle';
      const size = 3 + Math.random() * 5;
      s.style.cssText =
        'width:' + size + 'px;height:' + size + 'px;' +
        'left:' + (Math.random() * 100) + '%;' +
        'top:' + (Math.random() * 100) + '%;' +
        'background:' + (Math.random() > 0.5 ? 'var(--gold-light)' : 'var(--rose-light)') + ';' +
        'animation-duration:' + (3 + Math.random() * 4) + 's;' +
        'animation-delay:' + (Math.random() * 4) + 's;';
      sparkleLayer.appendChild(s);
    }
  }

  const fallLayer = document.getElementById('ls-falling-wrap');
  if (fallLayer) {
    const colors = ['var(--gold-light)', 'var(--rose-light)', 'var(--sage-light)'];
    for (let i = 0; i < 10; i++) {
      const c = document.createElement('div');
      c.className = 'ls-falling-candle';
      const spin = (Math.random() > 0.5 ? '' : '-') + (180 + Math.random() * 180) + 'deg';
      c.style.setProperty('--spin', spin);
      c.style.left = (Math.random() * 100) + '%';
      c.style.animationDuration = (4 + Math.random() * 3) + 's';
      c.style.animationDelay = (Math.random() * 5) + 's';
      c.innerHTML = '<div class="ls-f-flame"></div><div class="ls-f-body" style="background:' + colors[i % colors.length] + '"></div>';
      fallLayer.appendChild(c);
    }
  }
})();



// =============================================
// MUSIC CONTROL
// =============================================
(function initMusic() {
  const audio = document.getElementById('bg-music');
  const ctrl  = document.getElementById('music-ctrl');
  const icon  = document.getElementById('music-icon');
  let playing = false;

  function tryPlay() {
    audio.volume = 0.35;
    audio.play().then(() => {
      playing = true;
      icon.classList.remove('paused');
    }).catch(() => {});
  }

  ctrl.addEventListener('click', () => {
    if (playing) {
      audio.pause();
      playing = false;
      icon.classList.add('paused');
    } else {
      tryPlay();
    }
  });

  // Try autoplay after user first interaction
  document.addEventListener('click', function autostart() {
    if (!playing) tryPlay();
    document.removeEventListener('click', autostart);
  }, { once: true });
})();


// =============================================
// PHOTO RAIN (replaces old hero particles / floating mini photos)
// 16 salinan foto (memakai 8 file gambar BERBEDA — rain1.jpg .. rain8.jpg,
// masing-masing dipakai 2x — supaya hujannya jauh lebih padat/banyak
// tanpa perlu menyiapkan file foto baru) terus-menerus jatuh dari atas
// halaman sampai SELURUH bagian paling bawah halaman (melewati Galeri,
// Video, dan section Photobooth, sampai ke Footer), seperti hujan — tanpa
// batas, looping selamanya. Tiap foto punya jalur horizontal sendiri yang
// berjarak cukup jauh dari jalur lain supaya tidak ada dua foto yang
// jatuh berdekatan/bertumpukan.
// =============================================
(function initPhotoRain() {
  const container = document.getElementById('photo-rain');
  if (!container) return;

  const COUNT = 16; // diperbanyak dari 8 -> 16 salinan supaya hujan lebih padat
  const RAIN_IMAGE_COUNT = 8; // jumlah file rain1.jpg..rain8.jpg yang tersedia (dipakai ulang/cycle)
  const FALL_SPEED = 70; // px per detik — dinaikkan sedikit dari 55 supaya jatuhnya lebih cepat

  // Butiran-butiran kecil (bukan foto) yang jatuh berbarengan dengan
  // foto-foto, supaya kesan "hujan" jauh lebih ramai/padat. Jatuhnya jauh
  // lebih cepat & lurus (linear) dibanding foto, seperti butiran air.
  const DROPLET_COUNT = 60; // "lumayan banyak" butiran tambahan
  const DROPLET_FALL_SPEED = 130; // px per detik — jauh lebih cepat dari foto

  // Tinggi total area hujan = SELURUH tinggi halaman, dari paling atas
  // dokumen sampai paling bawah (sudah otomatis mencakup section
  // Photobooth karena letaknya sebelum akhir halaman). Sebelumnya hanya
  // dihitung sampai batas bawah section Photobooth saja, lalu dihitung
  // ulang beberapa kali di awal (saat load + 1 & 3 detik) — kalau ada
  // bagian halaman yang baru berubah tinggi SETELAH itu (mis. video di
  // bagian "Video Memori" baru memuat metadata-nya, foto-foto asli baru
  // selesai dimuat, atau surat yang diedit jadi lebih panjang), tinggi
  // area hujan jadi telanjur kependekan dan hujan terlihat "berhenti"
  // sebelum benar-benar sampai ke section Photobooth/bagian bawah
  // halaman. Makanya dipakai beberapa sumber tinggi sekaligu (diambil
  // yang terbesar) + ResizeObserver di bawah supaya selalu update live.
  function getRainHeightPx() {
    const docEl = document.documentElement;
    const h = Math.max(
      docEl.scrollHeight,
      document.body.scrollHeight,
      docEl.offsetHeight,
      document.body.offsetHeight
    );
    return Math.ceil(h);
  }

  let lastH = 0;
  function setRainHeight() {
    const h = getRainHeightPx();
    if (h === lastH) return; // tidak perlu kerja ulang kalau tingginya sama
    lastH = h;
    container.style.height = h + 'px';
    // Sesuaikan ulang durasi tiap foto/butiran supaya kecepatan jatuhnya
    // (px/detik) tetap konsisten meski tinggi halaman berubah (mis.
    // setelah gambar selesai memuat dan halaman jadi lebih panjang/
    // pendek dari perkiraan). Foto & butiran punya kecepatan dasar
    // (px/detik) dan durasi minimum yang beda, disimpan di dataset
    // masing-masing elemen waktu dibuat.
    container.querySelectorAll('.rain-photo, .rain-droplet').forEach(drop => {
      const factor = parseFloat(drop.dataset.speedFactor || '1');
      const baseSpeed = parseFloat(drop.dataset.baseSpeed || FALL_SPEED);
      const minDuration = parseFloat(drop.dataset.minDuration || '8');
      const duration = Math.max(minDuration, (h / baseSpeed) * factor);
      drop.style.animationDuration = duration.toFixed(1) + 's';
    });
  }
  setRainHeight();
  window.addEventListener('resize', setRainHeight);
  // Tinggi halaman juga berubah seiring gambar/font selesai memuat, jadi
  // dihitung ulang sesaat setelah load penuh dan beberapa kali di awal
  // (tetap dipertahankan sebagai jaga-jaga tambahan di browser lama).
  window.addEventListener('load', setRainHeight);
  setTimeout(setRainHeight, 1000);
  setTimeout(setRainHeight, 3000);
  setTimeout(setRainHeight, 6000);

  // PERBAIKAN UTAMA: pantau perubahan tinggi halaman secara LIVE (bukan
  // cuma beberapa kali di awal) supaya area hujan selalu otomatis
  // menyesuaikan diri kapan pun konten halaman berubah tinggi — video
  // baru tahu ukuran aslinya, foto asli baru selesai dimuat, teks surat
  // diedit jadi lebih panjang, dsb. Inilah yang menjamin hujan SELALU
  // sampai ke bagian paling bawah halaman/Photobooth.
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => setRainHeight());
    ro.observe(document.documentElement);
    ro.observe(document.body);
  }
  // Video baru tahu tinggi aslinya setelah metadata-nya selesai dimuat —
  // proses ini TIDAK ditunggu oleh event window 'load'.
  document.querySelectorAll('video').forEach(v => {
    v.addEventListener('loadedmetadata', setRainHeight);
    v.addEventListener('loadeddata', setRainHeight);
  });

  // Bagi lebar halaman jadi COUNT "jalur" yang sama besar, lalu tempatkan
  // tiap foto di tengah jalurnya dengan sedikit jitter acak — cukup kecil
  // supaya tidak pernah melewati batas jalur tetangga, jadi terjamin
  // selalu berjarak dan tidak berdekatan.
  const laneWidth = 100 / COUNT; // dalam %
  const initialH = getRainHeightPx();

  for (let i = 0; i < COUNT; i++) {
    const laneCenter = laneWidth * i + laneWidth / 2;
    const jitter = (Math.random() - 0.5) * (laneWidth * 0.3); // ±15% lebar jalur
    const leftPct = laneCenter + jitter;

    // Ukuran tiap foto 10–20% dari ukuran foto utama (acuan 300px).
    const sizePct = 0.10 + Math.random() * 0.10;
    const size = Math.round(300 * sizePct);

    // Tiap foto mulai jatuh dari titik acak di sepanjang siklusnya sendiri
    // (delay negatif). Keyframe-nya menganimasikan `top` dalam persen
    // (-8% ke 108%) relatif terhadap tinggi container ini sendiri, dan
    // durasinya disesuaikan agar kecepatan jatuh (px/detik) tetap halus
    // & konsisten — lihat speedFactor & setRainHeight di atas.
    const speedFactor = 0.85 + Math.random() * 0.3; // variasi kecepatan antar foto
    const duration = Math.max(8, (initialH / FALL_SPEED) * speedFactor);
    const delay = -(Math.random() * duration);   // delay negatif: setiap foto mulai di titik acak siklusnya

    const drop = document.createElement('div');
    drop.className = 'rain-photo';
    drop.dataset.speedFactor = speedFactor.toFixed(2);
    drop.style.left = leftPct + '%';
    drop.style.width = size + 'px';
    drop.style.height = size + 'px';
    drop.style.marginLeft = (-size / 2) + 'px'; // left jadi titik tengah horizontal foto
    drop.style.animationDuration = duration.toFixed(1) + 's';
    drop.style.animationDelay = delay.toFixed(1) + 's';

    // Siklus rain1.jpg, rain2.jpg, ... rain8.jpg lalu balik lagi ke rain1.jpg
    // (i % RAIN_IMAGE_COUNT) — sengaja dipakai nama berbeda dari foto.jpg
    // (hero) dan foto1.jpg..foto6.jpg (galeri) supaya tidak tertukar/
    // tertimpa foto-foto yang sudah dipakai di bagian lain. Dengan COUNT=16
    // dan 8 file gambar, tiap gambar otomatis dipakai 2x di jalur berbeda.
    const src = 'rain' + ((i % RAIN_IMAGE_COUNT) + 1) + '.jpg';
    const img = document.createElement('img');
    img.alt = '';
    img.onerror = () => {
      img.remove();
      drop.classList.add('rp-placeholder');
    };
    img.src = src;
    drop.appendChild(img);

    container.appendChild(drop);
  }

  // ------------------------------------------------------------------
  // BUTIRAN-BUTIRAN KECIL — layer tambahan di atas foto-foto, sebarannya
  // acak penuh (bukan per-jalur seperti foto) karena ukurannya kecil dan
  // jumlahnya banyak, jadi wajar kalau sesekali berdekatan — persis
  // seperti butiran air hujan yang sebenarnya.
  // ------------------------------------------------------------------
  const dropletColors = [
    'rgba(201,168,76,0.85)',  // gold
    'rgba(232,213,163,0.9)',  // gold-light
    'rgba(196,132,154,0.8)',  // rose
    'rgba(255,255,255,0.95)' // putih/sparkle
  ];

  for (let i = 0; i < DROPLET_COUNT; i++) {
    const leftPct = Math.random() * 100; // sebar acak penuh sepanjang lebar halaman
    const size = 3 + Math.round(Math.random() * 5); // 3–8px

    const speedFactor = 0.8 + Math.random() * 0.5; // variasi kecepatan antar butiran
    const duration = Math.max(3, (initialH / DROPLET_FALL_SPEED) * speedFactor);
    const delay = -(Math.random() * duration); // mulai di titik acak siklusnya

    const droplet = document.createElement('div');
    droplet.className = 'rain-droplet';
    droplet.dataset.speedFactor = speedFactor.toFixed(2);
    droplet.dataset.baseSpeed = DROPLET_FALL_SPEED;
    droplet.dataset.minDuration = '3';
    droplet.style.left = leftPct + '%';
    droplet.style.width = size + 'px';
    droplet.style.height = size + 'px';
    droplet.style.marginLeft = (-size / 2) + 'px';
    droplet.style.background = dropletColors[i % dropletColors.length];
    droplet.style.boxShadow = '0 0 6px 1px ' + dropletColors[i % dropletColors.length];
    droplet.style.animationDuration = duration.toFixed(1) + 's';
    droplet.style.animationDelay = delay.toFixed(1) + 's';

    container.appendChild(droplet);
  }
})();


// =============================================
// PHOTO 3D TILT + FLOATING HAPPY BIRTHDAY LETTERS
// =============================================
(function initPhotoTilt() {
  const scene   = document.getElementById('photo-tilt-scene');
  const frame   = document.getElementById('photo-frame-el');
  const ring    = document.getElementById('hb-letters-ring');
  if (!scene || !frame || !ring) return;

  // --- Build letter ring ---
  const text = 'HAPPY BIRTHDAY ';
  const letters = text.split('');
  const total   = letters.length;
  const radius  = 148; // px from center of scene
  const cx      = 150; // center x of scene (half of 300px)
  const cy      = 170; // center y of scene (half of 340px)

  letters.forEach((ch, i) => {
    const el  = document.createElement('span');
    el.className  = 'hb-letter';
    el.textContent = ch;
    const angle   = (i / total) * 360 - 90; // start at top
    const rad     = (angle * Math.PI) / 180;
    const x = cx + radius * Math.cos(rad) - 8; // -8 to center glyph
    const y = cy + radius * Math.sin(rad) - 8;
    el.style.left  = x + 'px';
    el.style.top   = y + 'px';
    // Rotate each letter to face outward
    el.style.transform = `rotate(${angle + 90}deg)`;
    el.style.animationDelay = (i * 0.12) + 's';
    el.style.animationDuration = (2.5 + (i % 4) * 0.4) + 's';
    ring.appendChild(el);
  });

  // Slowly rotate the whole ring
  let ringAngle = 0;
  function rotateRing() {
    ringAngle += 0.18;
    ring.style.transform = `rotate(${ringAngle}deg)`;
    requestAnimationFrame(rotateRing);
  }
  rotateRing();

  // --- Show letters on hover ---
  scene.addEventListener('mouseenter', () => {
    ring.querySelectorAll('.hb-letter').forEach(l => l.classList.add('visible'));
  });
  scene.addEventListener('mouseleave', () => {
    ring.querySelectorAll('.hb-letter').forEach(l => l.classList.remove('visible'));
    // Reset tilt
    frame.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });

  // --- 3D Tilt on mouse move ---
  scene.addEventListener('mousemove', (e) => {
    const rect = scene.getBoundingClientRect();
    const x = e.clientX - rect.left;  // 0..300
    const y = e.clientY - rect.top;   // 0..340
    const nx = (x / rect.width  - 0.5) * 2;  // -1..1
    const ny = (y / rect.height - 0.5) * 2;  // -1..1

    const tiltX = -ny * 18; // rotate around X axis (up/down)
    const tiltY =  nx * 18; // rotate around Y axis (left/right)

    frame.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.03)`;
  });

  // Touch support
  scene.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    const rect  = scene.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    const nx = (x / rect.width  - 0.5) * 2;
    const ny = (y / rect.height - 0.5) * 2;
    frame.style.transform = `rotateX(${-ny*14}deg) rotateY(${nx*14}deg) scale(1.02)`;
    e.preventDefault();
  }, { passive: false });
  scene.addEventListener('touchend', () => {
    frame.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
})();



// =============================================
// CANDLE SYSTEM
// =============================================
let candlesLit = [true, true, true, true, true];
let allBlown = false;
let micStream = null;
let audioCtx = null;
let analyser = null;
let micActive = false;

function blowSingleCandle(id) {
  if (!candlesLit[id]) return;
  candlesLit[id] = false;

  const candles = document.querySelectorAll('.candle');
  const candle = candles[id];
  candle.classList.add('blown');

  // Add smoke
  const smoke = document.createElement('div');
  smoke.className = 'smoke';
  candle.querySelector('.candle-body').appendChild(smoke);
  setTimeout(() => smoke.remove(), 1800);
}

function blowCandles() {
  // Blow one by one with stagger
  const order = [2, 0, 4, 1, 3];
  order.forEach((id, i) => {
    setTimeout(() => {
      blowSingleCandle(id);
      if (i === order.length - 1) {
        allBlown = true;
        showBlowMessage();
      }
    }, i * 300);
  });
}

function showBlowMessage() {
  const msg = document.getElementById('blow-msg');
  const relight = document.getElementById('btn-relight');
  msg.textContent = 'Semoga semua harapanmu terkabul...';
  relight.style.display = 'inline-block';

  // Tiny confetti burst
  burstConfetti(document.getElementById('candles-row'), 30);
}

function relightCandles() {
  const candles = document.querySelectorAll('.candle');
  candles.forEach((candle, i) => {
    candlesLit[i] = true;
    candle.classList.remove('blown');
    // Remove any smokes
    candle.querySelectorAll('.smoke').forEach(s => s.remove());
  });
  allBlown = false;
  document.getElementById('blow-msg').textContent = '';
  document.getElementById('btn-relight').style.display = 'none';
}

async function startMic() {
  if (micActive) return;
  const btn = document.getElementById('btn-mic');
  btn.textContent = 'Mendengarkan...';
  btn.style.borderColor = '#c4849a';
  btn.style.color = '#c4849a';

  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;

    const source = audioCtx.createMediaStreamSource(micStream);
    source.connect(analyser);

    micActive = true;
    detectBlow();
  } catch (err) {
    btn.textContent = 'Mikrofon tidak tersedia';
    console.warn('Mic error:', err);
  }
}

function detectBlow() {
  if (!analyser) return;
  const dataArray = new Uint8Array(analyser.fftSize);
  let blownCount = 0;

  function check() {
    if (!micActive) return;
    analyser.getByteFrequencyData(dataArray);
    const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

    if (avg > 28) {
      blownCount++;
      if (blownCount > 3) {
        // Detect blow - blow candles one by one
        const litCandles = candlesLit.map((v, i) => v ? i : -1).filter(i => i >= 0);
        if (litCandles.length > 0) {
          const id = litCandles[Math.floor(Math.random() * litCandles.length)];
          blowSingleCandle(id);

          if (litCandles.length === 1) {
            allBlown = true;
            showBlowMessage();
            stopMic();
            return;
          }
        }
        blownCount = 0;
      }
    } else {
      blownCount = Math.max(0, blownCount - 1);
    }

    requestAnimationFrame(check);
  }
  check();
}

function stopMic() {
  micActive = false;
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop());
    micStream = null;
  }
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
  const btn = document.getElementById('btn-mic');
  btn.textContent = 'Tiup via Mikrofon';
  btn.style.borderColor = '';
  btn.style.color = '';
}


// =============================================
// ENVELOPE / LETTER SYSTEM
// =============================================
let envelopeOpen = false;
let activeLetter = null;
const readLetters = new Set();

// State efek mengetik & auto-close per surat (index -> { timer, autoCloseTimer, done })
const letterTypeState = {};

function openEnvelope() {
  if (envelopeOpen) return;
  const env = document.getElementById('envelope');
  env.classList.add('open');
  envelopeOpen = true;
  document.getElementById('env-hint').textContent = 'Geser surat ke mana saja, atau tarik ke atas untuk membuka';
  updateCloseEnvelopeButton();
}

// Mengetik teks karakter demi karakter ke dalam elemen, dengan jeda sedikit
// lebih lama pada tanda baca supaya terasa seperti benar-benar ditulis,
// bukan animasi mekanis yang rata. Saat selesai, callback dipanggil
// (dipakai untuk menjadwalkan auto-close).
function typeWriter(el, fullText, onDone) {
  el.textContent = '';
  el.classList.add('typing');
  let i = 0;
  const state = letterTypeState[el.dataset.letterIndex] || (letterTypeState[el.dataset.letterIndex] = {});
  const scrollBox = el.closest('.letter-scroll');

  function step() {
    if (i >= fullText.length) {
      el.classList.remove('typing');
      if (onDone) onDone();
      return;
    }
    const ch = fullText[i];
    el.textContent += ch;
    i++;
    // Ikut scroll ke bawah supaya teks yang baru "ditulis" selalu terlihat,
    // tanpa perlu di-scroll manual saat suratnya cukup panjang.
    if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;
    // Jeda lebih lama setelah tanda baca, sedikit lebih cepat untuk huruf biasa.
    let delay = 22;
    if (',' === ch) delay = 220;
    else if (['.', '!', '?'].includes(ch)) delay = 380;
    else if ('\n' === ch) delay = 140;
    state.timer = setTimeout(step, delay);
  }
  step();
}

function stopTyping(index) {
  const state = letterTypeState[index];
  if (state) {
    clearTimeout(state.timer);
    clearTimeout(state.autoCloseTimer);
  }
}

function expandLetter(evt, index) {
  if (evt) evt.stopPropagation();
  if (!envelopeOpen) return;

  // Close previous
  if (activeLetter !== null && activeLetter !== index) {
    stopTyping(activeLetter);
    document.getElementById('letter-exp-' + activeLetter).classList.remove('active');
  }

  activeLetter = index;
  document.getElementById('letter-overlay').classList.add('active');
  const el = document.getElementById('letter-exp-' + index);
  el.classList.add('active');
  readLetters.add(index);

  const bodyEl = el.querySelector('.letter-body-text');
  const sigEl = el.querySelector('.letter-signature');
  const scrollBox = el.querySelector('.letter-scroll');
  bodyEl.dataset.letterIndex = index;
  if (sigEl) sigEl.classList.remove('reveal');
  if (scrollBox) scrollBox.scrollTop = 0;

  // Simpan teks asli sekali saja, supaya tetap aman walau elemen ini juga
  // contenteditable dan animasi mengetik dijalankan ulang setiap dibuka.
  if (!bodyEl.dataset.fullText) {
    bodyEl.dataset.fullText = bodyEl.textContent.trim();
  }
  const fullText = bodyEl.dataset.fullText;

  stopTyping(index);
  bodyEl.setAttribute('contenteditable', 'false'); // jangan bisa diedit selagi sedang "ditulis"

  typeWriter(bodyEl, fullText, () => {
    bodyEl.setAttribute('contenteditable', 'true');
    if (sigEl) sigEl.classList.add('reveal');
    // Surat menutup sendiri begitu selesai dibaca — jeda baca proporsional
    // dengan panjang surat, dengan batas wajar supaya tidak terlalu lama.
    const readDelay = Math.min(9000, Math.max(3500, fullText.length * 14));
    const state = letterTypeState[index] || (letterTypeState[index] = {});
    state.autoCloseTimer = setTimeout(() => {
      if (activeLetter === index) closeLetter();
    }, readDelay);

    // Kalau pembuat web mulai mengedit isi surat, batalkan auto-close
    // supaya tidak tertutup tiba-tiba di tengah proses edit.
    const cancelAutoClose = () => clearTimeout(state.autoCloseTimer);
    bodyEl.addEventListener('input', cancelAutoClose, { once: true });
    if (sigEl) sigEl.addEventListener('input', cancelAutoClose, { once: true });
  });
}

function closeLetter() {
  if (activeLetter !== null) {
    stopTyping(activeLetter);
    const el = document.getElementById('letter-exp-' + activeLetter);
    const bodyEl = el.querySelector('.letter-body-text');
    // Simpan kalau-kalau isinya sempat diedit, supaya perubahan itu tetap
    // dipakai pada pembukaan berikutnya (bukan kembali ke teks lama).
    if (bodyEl.getAttribute('contenteditable') === 'true') {
      bodyEl.dataset.fullText = bodyEl.textContent.trim();
    }
    el.classList.remove('active');
    activeLetter = null;
  }
  document.getElementById('letter-overlay').classList.remove('active');
}

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLetter();
});

// Tombol "Rapikan & Tutup Amplop" tampil begitu amplop terbuka, supaya
// kapan pun bisa langsung dirapikan kembali tanpa harus membaca semuanya.
function updateCloseEnvelopeButton() {
  const btn = document.getElementById('btn-close-envelope');
  if (!btn) return;
  btn.classList.toggle('show', envelopeOpen);
}


// Mengembalikan semua surat ke posisi tertutup rapi di dalam amplop, dan
// menutup amplopnya kembali — semua bisa dibuka lagi dari awal.
function closeEnvelope(evt) {
  if (evt) evt.stopPropagation();
  closeLetter();

  // Lepas status "terbuka" LEBIH DULU, supaya posisi tumpukan yang dihitung
  // oleh resetCard() di bawah ini sudah posisi akhir yang benar (tertutup),
  // bukan posisi "terbuka" yang nanti masih harus turun lagi sesaat setelahnya.
  const env = document.getElementById('envelope');
  env.classList.remove('open');
  envelopeOpen = false;
  document.getElementById('env-hint').textContent = 'Klik untuk membuka';
  updateCloseEnvelopeButton();

  if (window.__letterCardHandlers) {
    window.__letterCardHandlers.forEach(h => h.resetCard());
  }

  readLetters.clear();
}


// =============================================
// LETTER CARD FREE DRAG
// (maksimal 3 kertas di dalam amplop, masing-masing bisa
//  diangkat dan digeser bebas ke segala arah dengan mouse
//  atau jari, lalu dilepas di mana saja di halaman.
//  Menariknya cukup jauh ke atas akan membuka isi suratnya.)
// =============================================
(function initLetterDrag() {
  const stack = document.getElementById('letters-stack');
  const envelopeEl = document.getElementById('envelope');
  if (!stack || !envelopeEl) return;

  const OPEN_THRESHOLD = 90; // px tarikan ke atas minimum supaya surat terbuka
  const VEL_SMOOTH = 0.25;   // faktor smoothing kecepatan (0..1, lebih kecil = lebih halus)

  const cardHandlers = new Map(); // card -> { startDrag(e) }

  // Titik "rapi" untuk setiap surat begitu dikeluarkan dari amplop: sejajar
  // tepat di atas badan amplop, dengan sedikit pergeseran mendatar antar
  // surat supaya terlihat ditebar rapi, bukan menumpuk persis di satu titik
  // — dan tidak tergantung pada offset asalnya yang berbeda-beda di tumpukan.
  function restingSpotFor(index) {
    const envRect = envelopeEl.getBoundingClientRect();
    const cardW = stack.querySelector('.letter-card').offsetWidth;
    const cardH = stack.querySelector('.letter-card').offsetHeight;
    const spread = [-26, 0, 26][index] || 0;
    const left = envRect.left + envRect.width / 2 - cardW / 2 + spread;
    const top = envRect.top - cardH * 0.36 - index * 8;
    return { left, top };
  }

  document.querySelectorAll('.letter-card').forEach(card => {
    let startX = 0, startY = 0;        // posisi pointer saat mulai drag
    let originLeft = 0, originTop = 0; // posisi kartu (viewport) saat mulai drag
    let curLeft = 0, curTop = 0;       // posisi target terkini (px)
    let lastX = 0, lastY = 0, lastT = 0;
    let velX = 0, velY = 0;            // px per ms, di-smooth
    let dragging = false;
    let moved = false;
    let placedFree = false;            // sudah pernah dilepas bebas di luar amplop?
    let pointerId = null;

    function applyFrame() {
      card.style.left = curLeft + 'px';
      card.style.top = curTop + 'px';
    }

    function startDrag(e) {
      if (card.classList.contains('opened') || card.classList.contains('flying-out')) return false;
      if (!placedFree && !isTopCard(card)) return false;
      if (dragging) return true;

      // Mengangkat surat langsung membuka amplop juga, tidak perlu klik dua kali.
      if (!envelopeOpen) openEnvelope();

      // Pakai titik tengah kartu (bukan getBoundingClientRect, yang melebar akibat
      // rotasi CSS pada kartu di tumpukan) supaya tidak ada "lompatan" posisi saat
      // baru mulai diangkat — kartu langsung pas menempel di titik yang disentuh.
      const rect = card.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      originLeft = centerX - w / 2;
      originTop = centerY - h / 2;
      curLeft = originLeft;
      curTop = originTop;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      velX = 0; velY = 0;
      moved = false;
      dragging = true;
      pointerId = e.pointerId;

      // Lepas dari posisi terkunci di tumpukan, pindah ke koordinat halaman bebas
      card.classList.add('dragging');
      card.style.transition = ''; // batalkan transisi settle/fly-out sebelumnya jika masih berjalan
      card.style.willChange = 'transform, left, top';
      card.style.position = 'fixed';
      card.style.margin = '0';
      card.style.transform = 'none';
      card.style.setProperty('--pull', '0px');
      applyFrame();

      try { card.setPointerCapture(pointerId); } catch (err) {}
      return true;
    }

    function onPointerDown(e) {
      if (startDrag(e)) {
        e.stopPropagation();
        e.preventDefault();
      }
    }

    function onPointerMove(e) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;

      // Hitung kecepatan sesaat dan haluskan (exponential smoothing) supaya
      // momentum saat dilepas tidak "kaget" oleh satu event yang melompat.
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      const instVelX = (e.clientX - lastX) / dt;
      const instVelY = (e.clientY - lastY) / dt;
      velX = velX + (instVelX - velX) * VEL_SMOOTH;
      velY = velY + (instVelY - velY) * VEL_SMOOTH;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;

      curLeft = originLeft + dx;
      curTop = originTop + dy;
      applyFrame();
    }

    // Menjadikan kartu "tergeletak" bebas di luar amplop pada koordinat
    // (targetLeft, targetTop), dengan transisi singkat dari posisi sekarang.
    // Dipakai baik saat ditarik keluar maupun saat baru pertama kali diklik
    // dari tumpukan — supaya kertasnya tetap terlihat di sana setelah dibaca.
    function placeFreeAt(targetLeft, targetTop) {
      card.style.transition =
        'left 0.34s cubic-bezier(0.22,0.61,0.36,1), top 0.34s cubic-bezier(0.22,0.61,0.36,1)';
      requestAnimationFrame(() => {
        if (targetLeft != null) card.style.left = targetLeft + 'px';
        card.style.top = targetTop + 'px';
      });
      placedFree = true;
      card.classList.add('placed-free');
      card.style.zIndex = 60;
      card.addEventListener('transitionend', function clearAfterMove() {
        card.style.transition = '';
        card.style.willChange = '';
        card.removeEventListener('transitionend', clearAfterMove);
      });
    }

    function onPointerUp(e) {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('dragging');
      try { card.releasePointerCapture(pointerId); } catch (err) {}

      const dyUp = startY - e.clientY; // tarikan ke atas (positif = naik)

      if (!placedFree && dyUp >= OPEN_THRESHOLD) {
        // Ditarik cukup jauh ke atas dari dalam amplop: surat keluar dari
        // amplop dengan sedikit momentum dari kecepatan tarikan terakhir,
        // lalu suratnya terbuka. Kertas TETAP terlihat tergeletak di posisi
        // itu setelah suratnya dibaca — tidak menghilang.
        const flyX = curLeft - velX * 70;
        const flyY = curTop - velY * 70 - 40;
        placeFreeAt(flyX, flyY);
        const index = parseInt(card.dataset.index, 10);
        setTimeout(() => expandLetter(null, index), 220);
        return;
      }

      if (!moved) {
        // Klik singkat tanpa geser sama sekali: buka suratnya.
        const index = parseInt(card.dataset.index, 10);
        if (placedFree) {
          // Sudah pernah dikeluarkan sebelumnya: biarkan tetap di posisinya.
          expandLetter(e, index);
          return;
        }
        if (!isTopCard(card)) return;

        // Pertama kali dibuka dari tumpukan: keluarkan kartu ke posisi yang
        // rapi & konsisten tepat di atas amplop (bukan sekadar naik sedikit
        // dari posisi asalnya di tumpukan, yang berbeda-beda tiap kartu),
        // supaya setelah dibaca & ditutup kertasnya tergeletak sejajar rapi.
        const spot = restingSpotFor(index);
        placeFreeAt(spot.left, spot.top);
        expandLetter(e, index);
        return;
      }

      // Dilepas di tempat bebas manapun di halaman: kertas tetap diam pas
      // di posisi terakhir disentuh, tidak melompat ke mana pun.
      placedFree = true;
      card.classList.add('placed-free');
      card.style.zIndex = 60;
      card.style.willChange = '';
    }

    // Mengembalikan kartu kembali ke posisi tumpukan semula di dalam amplop
    // (tertutup rapi), dengan animasi terbang balik. Memakai teknik FLIP
    // sederhana: ukur posisi sekarang (First), lepas semua style bebas agar
    // kartu balik ke posisi CSS aslinya (Last), lalu animasikan dari posisi
    // lama ke posisi baru itu.
    function resetCard() {
      if (dragging) {
        dragging = false;
        card.classList.remove('dragging');
        try { card.releasePointerCapture(pointerId); } catch (err) {}
      }
      moved = false;

      const first = card.getBoundingClientRect();

      // Lepas seluruh style bebas, kembali ke posisi CSS asli di tumpukan.
      card.style.transition = 'none';
      card.style.willChange = '';
      card.style.position = '';
      card.style.left = '';
      card.style.top = '';
      card.style.transform = '';
      card.style.margin = '';
      card.style.zIndex = '';
      card.classList.remove('placed-free', 'opened', 'flying-out');
      placedFree = false;

      const last = card.getBoundingClientRect();
      const dx = first.left - last.left;
      const dy = first.top - last.top;

      // Mulai animasi dari posisi lama (delta) menuju posisi asli (0,0).
      card.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        card.style.transition = 'transform 0.55s cubic-bezier(0.4,0,0.2,1)';
        card.style.transform = '';
        card.addEventListener('transitionend', function clearAfterReset() {
          card.style.transition = '';
          card.removeEventListener('transitionend', clearAfterReset);
        });
      });
    }

    card.addEventListener('pointerdown', onPointerDown);
    card.addEventListener('pointermove', onPointerMove);
    card.addEventListener('pointerup', onPointerUp);
    card.addEventListener('pointercancel', onPointerUp);

    cardHandlers.set(card, { startDrag, onPointerMove, onPointerUp, resetCard });
  });

  // Kartu "teratas" = kartu dengan data-index terkecil di antara yang masih di tumpukan
  function topUnopenedCard() {
    const remaining = Array.from(document.querySelectorAll('.letter-card'))
      .filter(c => !c.classList.contains('opened') && !c.classList.contains('placed-free'));
    if (!remaining.length) return null;
    remaining.sort((a, b) => parseInt(a.dataset.index, 10) - parseInt(b.dataset.index, 10));
    return remaining[0];
  }
  function isTopCard(card) {
    return topUnopenedCard() === card;
  }

  // Menekan amplop di titik manapun (sebelum terbuka) langsung mengangkat
  // surat teratas dalam gesture yang sama — tidak perlu klik buka dulu,
  // baru klik/tarik lagi untuk mengangkat suratnya. setPointerCapture di
  // dalam startDrag mengarahkan seluruh event pointer berikutnya langsung
  // ke kartu itu sendiri, jadi tidak perlu listener tambahan di sini.
  envelopeEl.addEventListener('pointerdown', (e) => {
    if (envelopeOpen) return; // sudah terbuka, biarkan masing-masing kartu menangani sendiri
    if (e.target.closest('.letter-card')) return; // sudah ditangani oleh handler kartu itu sendiri

    const card = topUnopenedCard();
    if (!card) return;
    const handlers = cardHandlers.get(card);
    if (!handlers) return;

    if (handlers.startDrag(e)) e.preventDefault();
  });

  // Diekspos supaya closeEnvelope() (fungsi global di luar IIFE ini) bisa
  // memanggil resetCard pada setiap kartu saat amplop dirapikan kembali.
  window.__letterCardHandlers = cardHandlers;
})();


// =============================================
// GALLERY CONFETTI
// =============================================
const confettiColors = [
  '#c9a84c', '#e8d5a3', '#c4849a', '#e8c4cf',
  '#8aaa8a', '#c5d8c5', '#f5f0e8', '#a8c4e8', '#d4a8e8'
];
let confettiTimers = [];

function startConfetti(e) {
  const layer = document.getElementById('confetti-layer');
  const rect = e.currentTarget.getBoundingClientRect();
  const sectionRect = document.getElementById('gallery').getBoundingClientRect();

  // Stop track movement
  document.querySelector('.gallery-track').style.animationPlayState = 'paused';

  const count = 18;
  for (let i = 0; i < count; i++) {
    const t = setTimeout(() => {
      const piece = document.createElement('div');
      piece.className = 'conf-piece';
      piece.style.cssText = `
        left: ${rect.left - sectionRect.left + Math.random() * rect.width}px;
        top: ${rect.top - sectionRect.top + window.scrollY - document.getElementById('gallery').offsetTop + Math.random() * 40}px;
        background: ${confettiColors[Math.floor(Math.random() * confettiColors.length)]};
        width: ${5 + Math.random() * 7}px;
        height: ${5 + Math.random() * 7}px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation-duration: ${0.8 + Math.random() * 1.2}s;
        animation-delay: ${Math.random() * 0.3}s;
      `;
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 2000);
    }, i * 40);
    confettiTimers.push(t);
  }
}

function stopFloat(e) {
  document.querySelector('.gallery-track').style.animationPlayState = 'running';
  confettiTimers.forEach(t => clearTimeout(t));
  confettiTimers = [];
}


// =============================================
// CONFETTI BURST (for candles)
// =============================================

// Motif bunga 5 kelopak sebagai SVG inline (data URI), memakai warna dari
// tema yang sama dengan dekorasi bunga di photobooth. Dipakai sebagai
// gambar pada tiap butiran confetti setelah lilin ditiup, bukan kotak/
// lingkaran polos seperti sebelumnya.
const flowerConfettiColors = ['#c9a84c', '#c4849a', '#e8c4cf', '#9c7a2e', '#8a4d62'];

function flowerConfettiDataUri(color) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
      <g transform="translate(20,20)">
        <g fill="${color}">
          <ellipse rx="6" ry="11" transform="rotate(0) translate(0,-12)" />
          <ellipse rx="6" ry="11" transform="rotate(72) translate(0,-12)" />
          <ellipse rx="6" ry="11" transform="rotate(144) translate(0,-12)" />
          <ellipse rx="6" ry="11" transform="rotate(216) translate(0,-12)" />
          <ellipse rx="6" ry="11" transform="rotate(288) translate(0,-12)" />
        </g>
        <circle r="6" fill="#c9a84c" />
      </g>
    </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function burstConfetti(element, count) {
  const layer = document.getElementById('confetti-layer') || document.body;
  const rect = element.getBoundingClientRect();

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const piece = document.createElement('div');
      const color = flowerConfettiColors[Math.floor(Math.random() * flowerConfettiColors.length)];
      const size = 12 + Math.random() * 10;
      piece.style.cssText = `
        position: fixed;
        left: ${rect.left + Math.random() * rect.width}px;
        top: ${rect.top}px;
        width: ${size}px;
        height: ${size}px;
        background-image: url("${flowerConfettiDataUri(color)}");
        background-size: contain;
        background-repeat: no-repeat;
        pointer-events: none;
        z-index: 9998;
        animation: confetti-fall-flower ${0.8 + Math.random() * 1.5}s linear forwards;
      `;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 2500);
    }, i * 35);
  }
}


// =============================================
// GAME PUZZLE FOTO - SUSUN GABUNG (DRAG & DROP, 3x3, FOTO TUNGGAL)
// =============================================
// Catatan rancangan: model "sliding puzzle" (geser ke kotak kosong)
// sudah diganti dengan model jigsaw klasik -- potongan-potongan lepas
// berserakan di sebuah "rak" di bawah papan, lalu diseret satu per
// satu ke kotak yang sesuai untuk menyatukan kembali gambarnya. Papan
// tetap memakai SATU foto khusus (puzzle.jpg) dan ukuran TETAP 3x3
// (9 potongan) supaya setiap pengunjung mendapat tantangan singkat &
// sama sebelum membuka hadiahnya.
//
// Cara kerja singkat:
// - 9 kotak ("slot") di papan, awalnya semua kosong setelah "Kocok &
//   Mulai" ditekan. 9 potongan diacak lalu ditaruh di rak di bawah papan.
// - Tiap potongan & slot menampilkan crop foto-nya sendiri lewat
//   background-image + background-position (bukan elemen <img>
//   terpisah), supaya posisi potongan selalu presisi.
// - Pemain menyeret (drag) sebuah potongan dari rak; dilepas tepat di
//   atas slot yang BENAR -> potongan terpasang & terkunci di sana.
//   Dilepas di slot lain / di luar papan -> potongan kembali ke rak.
// - Dipakai Pointer Events (pointerdown/move/up) + setPointerCapture
//   supaya jalan mulus baik dengan mouse maupun sentuhan jari di HP.
// - Selesai begitu kesembilan slot terisi benar -> overlay menang +
//   tombol menuju halaman hadiah.

const PUZZLE_IMAGE_SRC = 'puzzle.jpg';
const PUZZLE_SIZE_FIXED = 3; // papan selalu 3x3 (9 potongan)

let puzzleSize         = PUZZLE_SIZE_FIXED;
let puzzleFilled       = [];     // puzzleFilled[i] = true kalau slot ke-i sudah terisi potongan yang benar
let puzzleFilledCount  = 0;
let puzzleTrayOrder    = [];     // id potongan (0..total-1) yang masih ada di rak, urutan tampilnya teracak
let puzzleMoveCount    = 0;
let puzzleTimerSeconds = 0;
let puzzleTimerHandle  = null;
let puzzleIsRunning    = false;
let puzzleIsSolved     = true;   // true di awal supaya papan belum bisa disentuh sebelum "Kocok & Mulai" ditekan
let puzzleHintShown    = false;
let puzzleDrag         = null;   // state drag yang sedang berjalan, null kalau tidak ada

function puzzleTotalCells() { return puzzleSize * puzzleSize; }

function updatePuzzlePreviewImg() {
  const previewImg = document.getElementById('puzzle-preview-img');
  if (previewImg) previewImg.src = PUZZLE_IMAGE_SRC;
}

// ---------- Terapkan crop foto yang benar ke sebuah elemen (slot / potongan) ----------
function applyPieceCrop(el, id) {
  const size = puzzleSize;
  const row = Math.floor(id / size);
  const col = id % size;
  el.style.backgroundImage = `url('${PUZZLE_IMAGE_SRC}')`;
  el.style.backgroundSize = `${size * 100}% ${size * 100}%`;
  const posX = size === 1 ? 0 : (col / (size - 1)) * 100;
  const posY = size === 1 ? 0 : (row / (size - 1)) * 100;
  el.style.backgroundPosition = `${posX}% ${posY}%`;
}

// Ukuran sebuah slot saat ini (px), dibaca dari papan yang sudah dirender,
// supaya potongan di rak selalu pas seukuran lubangnya di papan.
function getSlotSizePx() {
  const slotEl = document.querySelector('#puzzle-board .puzzle-slot');
  if (slotEl) {
    const r = slotEl.getBoundingClientRect();
    if (r.width > 0) return r.width;
  }
  const wrap = document.querySelector('.puzzle-board-wrap');
  if (wrap) {
    const r = wrap.getBoundingClientRect();
    if (r.width > 0) return r.width / puzzleSize;
  }
  return 120;
}

// ---------- Bangun papan dalam keadaan tersusun utuh (belum diacak) ----------
function buildAssembledBoard() {
  const total = puzzleTotalCells();
  puzzleFilled = new Array(total).fill(true);
  puzzleFilledCount = total;
  puzzleTrayOrder = [];
  puzzleIsSolved = true;
  hidePuzzleWinOverlay();
}

// ---------- Render papan (slot-slot) ke DOM ----------
function renderPuzzleBoard() {
  const board = document.getElementById('puzzle-board');
  if (!board) return;
  const size = puzzleSize;
  const total = puzzleTotalCells();

  board.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
  board.style.gridTemplateRows = `repeat(${size}, 1fr)`;
  board.innerHTML = '';

  for (let i = 0; i < total; i++) {
    const slotEl = document.createElement('div');
    slotEl.dataset.slot = String(i);

    if (puzzleFilled[i]) {
      slotEl.className = 'puzzle-slot filled';
      applyPieceCrop(slotEl, i);
    } else {
      slotEl.className = 'puzzle-slot empty';
      if (puzzleHintShown) {
        slotEl.classList.add('show-number');
        const numTag = document.createElement('span');
        numTag.className = 'pz-num';
        numTag.textContent = String(i + 1);
        slotEl.appendChild(numTag);
      }
    }

    board.appendChild(slotEl);
  }
}

// ---------- Render rak (potongan-potongan lepas yang bisa diseret) ----------
function renderPuzzleTray() {
  const tray = document.getElementById('puzzle-tray');
  if (!tray) return;
  tray.innerHTML = '';
  const pieceSize = getSlotSizePx();

  puzzleTrayOrder.forEach(id => {
    const pieceEl = document.createElement('div');
    pieceEl.className = 'puzzle-piece';
    pieceEl.dataset.piece = String(id);
    pieceEl.style.width = pieceSize + 'px';
    pieceEl.style.height = pieceSize + 'px';
    applyPieceCrop(pieceEl, id);

    if (puzzleHintShown) {
      pieceEl.classList.add('show-number');
      const numTag = document.createElement('span');
      numTag.className = 'pz-num';
      numTag.textContent = String(id + 1);
      pieceEl.appendChild(numTag);
    }

    pieceEl.addEventListener('pointerdown', (e) => onPiecePointerDown(e, id, pieceEl));
    tray.appendChild(pieceEl);
  });
}

// ---------- Drag & drop sebuah potongan ----------
function onPiecePointerDown(e, id, pieceEl) {
  if (!puzzleIsRunning) return;
  e.preventDefault();

  const rect = pieceEl.getBoundingClientRect();
  puzzleDrag = {
    id,
    el: pieceEl,
    pointerId: e.pointerId,
    grabDX: e.clientX - rect.left,
    grabDY: e.clientY - rect.top,
    startX: e.clientX,
    startY: e.clientY,
    moved: false
  };

  pieceEl.setPointerCapture(e.pointerId);
  pieceEl.style.width = rect.width + 'px';
  pieceEl.style.height = rect.height + 'px';
  pieceEl.style.left = rect.left + 'px';
  pieceEl.style.top = rect.top + 'px';
  pieceEl.classList.add('dragging');

  pieceEl.addEventListener('pointermove', onPiecePointerMove);
  pieceEl.addEventListener('pointerup', onPiecePointerUp);
  pieceEl.addEventListener('pointercancel', onPiecePointerUp);
}

function onPiecePointerMove(e) {
  if (!puzzleDrag || e.pointerId !== puzzleDrag.pointerId) return;
  const dx = e.clientX - puzzleDrag.startX;
  const dy = e.clientY - puzzleDrag.startY;
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) puzzleDrag.moved = true;

  puzzleDrag.el.style.left = (e.clientX - puzzleDrag.grabDX) + 'px';
  puzzleDrag.el.style.top = (e.clientY - puzzleDrag.grabDY) + 'px';

  updateSlotHover(e.clientX, e.clientY);
}

// Cari slot KOSONG yang sedang berada tepat di bawah titik (clientX, clientY)
function findEmptySlotAt(clientX, clientY) {
  const slots = document.querySelectorAll('#puzzle-board .puzzle-slot.empty');
  for (const slotEl of slots) {
    const r = slotEl.getBoundingClientRect();
    if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
      return slotEl;
    }
  }
  return null;
}

function updateSlotHover(clientX, clientY) {
  document.querySelectorAll('#puzzle-board .puzzle-slot.drag-over').forEach(el => el.classList.remove('drag-over'));
  const slotEl = findEmptySlotAt(clientX, clientY);
  if (slotEl) slotEl.classList.add('drag-over');
}

function onPiecePointerUp(e) {
  if (!puzzleDrag || e.pointerId !== puzzleDrag.pointerId) return;
  const drag = puzzleDrag;
  puzzleDrag = null;

  drag.el.removeEventListener('pointermove', onPiecePointerMove);
  drag.el.removeEventListener('pointerup', onPiecePointerUp);
  drag.el.removeEventListener('pointercancel', onPiecePointerUp);
  try { drag.el.releasePointerCapture(drag.pointerId); } catch (err) { /* sudah lepas sendiri, aman diabaikan */ }
  document.querySelectorAll('#puzzle-board .puzzle-slot.drag-over').forEach(el => el.classList.remove('drag-over'));

  if (!drag.moved) {
    // Cuma disentuh sebentar tanpa diseret -> kembalikan ke rak, tidak dihitung sebagai langkah.
    renderPuzzleTray();
    return;
  }

  const slotEl = findEmptySlotAt(e.clientX, e.clientY);
  const targetIndex = slotEl ? Number(slotEl.dataset.slot) : null;

  puzzleMoveCount++;
  updatePuzzleMovesDisplay();

  if (targetIndex !== null && targetIndex === drag.id) {
    // Cocok! Potongan terpasang & terkunci di slotnya.
    puzzleFilled[drag.id] = true;
    puzzleFilledCount++;
    puzzleTrayOrder = puzzleTrayOrder.filter(pid => pid !== drag.id);
    renderPuzzleBoard();
    renderPuzzleTray();
    checkPuzzleSolved();
  } else {
    // Salah tempat / dilepas di luar papan -> kembali ke rak.
    renderPuzzleTray();
  }
}

function checkPuzzleSolved() {
  if (puzzleFilledCount < puzzleTotalCells()) return;
  // Selesai!
  puzzleIsSolved = true;
  puzzleIsRunning = false;
  stopPuzzleTimer();
  showPuzzleWinOverlay();
}

// ---------- Kocok: acak urutan potongan di rak & kosongkan papan ----------
function puzzleShuffle() {
  const total = puzzleTotalCells();
  puzzleFilled = new Array(total).fill(false);
  puzzleFilledCount = 0;
  puzzleTrayOrder = [];
  for (let i = 0; i < total; i++) puzzleTrayOrder.push(i);
  for (let i = puzzleTrayOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [puzzleTrayOrder[i], puzzleTrayOrder[j]] = [puzzleTrayOrder[j], puzzleTrayOrder[i]];
  }

  puzzleIsSolved = false;
  puzzleIsRunning = true;
  resetPuzzleStats();
  startPuzzleTimer();
  hidePuzzleWinOverlay();
  renderPuzzleBoard();
  renderPuzzleTray();
}

// ---------- Statistik: langkah & waktu ----------
function resetPuzzleStats() {
  puzzleMoveCount = 0;
  updatePuzzleMovesDisplay();
  stopPuzzleTimer();
  puzzleTimerSeconds = 0;
  updatePuzzleTimerDisplay();
}

function updatePuzzleMovesDisplay() {
  const el = document.getElementById('puzzle-moves');
  if (el) el.textContent = String(puzzleMoveCount);
}

function updatePuzzleTimerDisplay() {
  const el = document.getElementById('puzzle-timer');
  if (!el) return;
  const mm = Math.floor(puzzleTimerSeconds / 60).toString().padStart(2, '0');
  const ss = (puzzleTimerSeconds % 60).toString().padStart(2, '0');
  el.textContent = `${mm}:${ss}`;
}

function startPuzzleTimer() {
  stopPuzzleTimer();
  puzzleTimerHandle = setInterval(() => {
    puzzleTimerSeconds++;
    updatePuzzleTimerDisplay();
  }, 1000);
}

function stopPuzzleTimer() {
  if (puzzleTimerHandle) {
    clearInterval(puzzleTimerHandle);
    puzzleTimerHandle = null;
  }
}

// ---------- Overlay menang ----------
function showPuzzleWinOverlay() {
  const overlay = document.getElementById('puzzle-win-overlay');
  const movesEl = document.getElementById('puzzle-win-moves');
  if (movesEl) movesEl.textContent = String(puzzleMoveCount);
  if (overlay) overlay.classList.add('show');
  puzzleConfettiBurst();
}

function hidePuzzleWinOverlay() {
  const overlay = document.getElementById('puzzle-win-overlay');
  if (overlay) overlay.classList.remove('show');
}

// Konfeti kecil saat menang — memakai container #confetti-layer yang
// sama dengan yang dipakai galeri foto, supaya tidak perlu DOM baru.
function puzzleConfettiBurst() {
  const layer = document.getElementById('confetti-layer');
  if (!layer) return;
  const colors = ['#c9a84c', '#e8c97a', '#f4e4bc', '#d4849a', '#9fc9c9'];
  const boardWrap = document.querySelector('.puzzle-board-wrap');
  const rect = boardWrap ? boardWrap.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
  const cx = rect.left + rect.width / 2 + window.scrollX;
  const cy = rect.top + rect.height / 2 + window.scrollY;

  for (let i = 0; i < 40; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = cx + 'px';
    piece.style.top = cy + 'px';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    const angle = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * 160;
    piece.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    piece.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
    layer.appendChild(piece);
    setTimeout(() => piece.remove(), 1400);
  }
}

// ---------- Contekan (lihat gambar utuh + nomor posisi sebagai bantuan) ----------
function puzzleToggleHint() {
  puzzleHintShown = !puzzleHintShown;
  const wrap = document.getElementById('puzzle-preview-wrap');
  const btn = document.getElementById('btn-puzzle-hint');
  if (wrap) wrap.style.display = puzzleHintShown ? 'block' : 'none';
  if (btn) btn.textContent = puzzleHintShown ? 'Sembunyikan Contekan' : 'Lihat Contekan';
  renderPuzzleBoard();
  renderPuzzleTray();
}

// ---------- Inisialisasi awal ----------
(function initPuzzle() {
  updatePuzzlePreviewImg();
  buildAssembledBoard();
  renderPuzzleBoard();
  renderPuzzleTray();
  resetPuzzleStats();

  // Potongan di rak diberi ukuran via px (bukan persentase), jadi perlu
  // disesuaikan ulang kalau ukuran papan berubah (resize jendela /
  // rotasi HP) -- kecuali sedang ada potongan yang lagi diseret.
  window.addEventListener('resize', () => {
    if (puzzleDrag) return;
    renderPuzzleTray();
  });
})();




// =============================================
// VIDEO FALLBACK DETECTION
// =============================================
(function initVideo() {
  const video = document.getElementById('main-video');
  const fallback = document.getElementById('video-fallback');

  if (!video) return;

  // Cek apakah ada source yang valid (bukan placeholder "video.mp4")
  const sources = video.querySelectorAll('source');
  let hasValidSrc = false;
  sources.forEach(s => {
    if (s.src && !s.src.endsWith('video.mp4')) hasValidSrc = true;
  });

  // Kalau sudah ada video asli, sembunyikan kotak fallback.
  // Kalau belum (masih placeholder atau kosong), tampilkan fallback.
  fallback.style.display = hasValidSrc ? 'none' : 'flex';

  // Tetap tampilkan fallback kalau video gagal dimuat (404, format tidak didukung, dll.)
  video.addEventListener('error', () => {
    fallback.style.display = 'flex';
  });
})();


// =============================================
// SCROLL REVEAL ANIMATIONS
// =============================================
(function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.section-header, .envelope-scene, .video-scene, .puzzle-container, .cake-wrapper, .photo-frame, .hero-name'
  );

  const style = document.createElement('style');
  style.textContent = `
    .sr-hidden { opacity: 0; transform: translateY(32px); transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.4,0,0.2,1); }
    .sr-visible { opacity: 1 !important; transform: translateY(0) !important; }
  `;
  document.head.appendChild(style);

  targets.forEach(el => el.classList.add('sr-hidden'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('sr-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => observer.observe(el));
})();


// =============================================
// VIDEO HOVER GLOW
// =============================================
(function initVideoGlow() {
  const vframe = document.querySelector('.video-outer-frame');
  if (!vframe) return;

  vframe.addEventListener('mouseenter', () => {
    vframe.style.boxShadow = '0 20px 60px rgba(201,168,76,0.2)';
    vframe.style.transition = 'box-shadow 0.4s ease';
  });
  vframe.addEventListener('mouseleave', () => {
    vframe.style.boxShadow = '';
  });
})();