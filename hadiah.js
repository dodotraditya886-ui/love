import * as THREE from 'three';
import { OrbitControls } from './OrbitControls.js';

// =====================================================================
// HALAMAN HADIAH - JUPITER + PARTIKEL FOTO RIBUAN
// =====================================================================
// Planet Jupiter dikelilingi RIBUAN partikel foto bercahaya.
// Setiap partikel adalah salah satu dari foto yang ada (foto*.jpg &
// planet*.jpg), mengorbit di sekitar Jupiter seperti galaksi foto.
// Efek bloom/glow ditingkatkan dengan layered sprites dan additive
// blending supaya partikel terlihat bersinar lebih kuat.
// =====================================================================

// Semua file foto yang dipakai sebagai partikel mengorbit (termasuk planet*.jpg)
const PHOTO_FILES = [
  'foto.jpg',   'foto1.jpg',  'foto2.jpg',  'foto3.jpg',
  'foto4.jpg',  'foto5.jpg',  'foto6.jpg',  'puzzle.jpg',
  'planet.jpg', 'planet1.jpg','planet2.jpg','planet3.jpg',
  'planet4.jpg','planet5.jpg','planet6.jpg','planet7.jpg',
  'planet8.jpg'
];

// File foto versi penuh untuk lightbox saat diklik
const PHOTO_FULL_FILES = [
  'foto.jpg',   'foto1.jpg',  'foto2.jpg',  'foto3.jpg',
  'foto4.jpg',  'foto5.jpg',  'foto6.jpg',  'puzzle.jpg',
  'planet.jpg', 'planet1.jpg','planet2.jpg','planet3.jpg',
  'planet4.jpg','planet5.jpg','planet6.jpg','planet7.jpg',
  'planet8.jpg'
];

// Partikel per foto — 17 foto × 1200 = ~20.400 partikel total
// (jauh lebih banyak dari "puluhan/ratusan")
const PARTICLES_PER_PHOTO = 1200;

const PLANET_RADIUS   = 14;
const SHELL_MIN_RADIUS = PLANET_RADIUS * 2.8;
const SHELL_MAX_RADIUS = PLANET_RADIUS * 8.5;

let scene, camera, renderer, controls;
let jupiterMesh, cloudMesh, ringsMesh;
let particleGroups = [];
let raycaster, pointerNDC;
let clock;

init();
animate();

// ─────────────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────────────
function init() {
  const canvas = document.getElementById('scene-canvas');

  scene  = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x03020a, 0.0018);

  camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 5000);
  camera.position.set(0, 45, 155);

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // ── Pencahayaan ──────────────────────────────────────────────────
  const ambient = new THREE.AmbientLight(0x443355, 0.6);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xfff0cc, 1.4);
  sun.position.set(80, 50, 60);
  scene.add(sun);

  // Rim light biru-ungu dari belakang untuk kedalaman
  const rim = new THREE.PointLight(0x6644cc, 0.6, 400);
  rim.position.set(-100, -40, -80);
  scene.add(rim);

  // Cahaya kuning keemasan dekat planet supaya terlihat panas & bersinar
  const glow = new THREE.PointLight(0xff9922, 0.7, 180);
  glow.position.set(0, 0, 0);
  scene.add(glow);

  // ── Latar bintang ────────────────────────────────────────────────
  scene.add(buildStarfield(9000, 1200));
  scene.add(buildStarfield(2000, 500, 2.0, 0xffeecc));  // bintang emas lebih besar
  scene.add(buildStarfield(500,  350, 3.5, 0xaabbff));  // bintang biru cerah

  // ── Nebula background (sprite besar di belakang) ─────────────────
  scene.add(buildNebulaBackground());

  // ── Jupiter ──────────────────────────────────────────────────────
  jupiterMesh = buildJupiter();
  scene.add(jupiterMesh);

  cloudMesh = buildClouds();
  scene.add(cloudMesh);

  // Efek cahaya berlapis
  scene.add(buildGlowLayers());
  scene.add(buildHaloSprite());
  scene.add(buildOuterAura());

  // ── Partikel foto ────────────────────────────────────────────────
  buildPhotoParticles();

  // ── Kontrol kamera ───────────────────────────────────────────────
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping    = true;
  controls.dampingFactor    = 0.05;
  controls.minDistance      = 40;
  controls.maxDistance      = 400;
  controls.autoRotate       = true;
  controls.autoRotateSpeed  = 0.3;
  controls.target.set(0, 0, 0);

  raycaster = new THREE.Raycaster();
  raycaster.params.Points.threshold = 1.8;
  pointerNDC = new THREE.Vector2();
  clock = new THREE.Clock();

  window.addEventListener('resize', onResize);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  document.getElementById('pf-close-btn').addEventListener('click', closePhotoFocus);
  document.getElementById('photo-focus').addEventListener('click', e => {
    if (e.target.id === 'photo-focus') closePhotoFocus();
  });

  initMusic();

  requestAnimationFrame(() => {
    setTimeout(() => {
      document.getElementById('loading-veil').classList.add('hide');
      document.getElementById('hg-top').classList.add('show');
      document.getElementById('hg-bottom').classList.add('show');
    }, 400);
  });
}

// ─────────────────────────────────────────────────────────────────────
// LATAR BINTANG
// ─────────────────────────────────────────────────────────────────────
function buildStarfield(count, spread, size = 1.0, color = 0xffffff) {
  const positions = new Float32Array(count * 3);
  const alphas    = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r     = spread * (0.55 + Math.random() * 0.45);
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    positions[i*3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i*3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i*3 + 2] = r * Math.cos(phi);
    alphas[i] = 0.4 + Math.random() * 0.6;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color, size, sizeAttenuation: true, transparent: true,
    opacity: 0.9, depthWrite: false
  });
  return new THREE.Points(geo, mat);
}

// ─────────────────────────────────────────────────────────────────────
// NEBULA (sprite besar di background)
// ─────────────────────────────────────────────────────────────────────
function buildNebulaBackground() {
  const group = new THREE.Group();
  const makeSprite = (color, opacity, sizeVal, px, py, pz) => {
    const s = 512;
    const cv = document.createElement('canvas');
    cv.width = s; cv.height = s;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
    g.addColorStop(0,   color.replace(')', `,${opacity})`).replace('rgb', 'rgba'));
    g.addColorStop(0.5, color.replace(')', `,${opacity * 0.3})`).replace('rgb', 'rgba'));
    g.addColorStop(1,   'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    const tex = new THREE.CanvasTexture(cv);
    const mat = new THREE.SpriteMaterial({
      map: tex, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const sp = new THREE.Sprite(mat);
    sp.position.set(px, py, pz);
    sp.scale.set(sizeVal, sizeVal, 1);
    return sp;
  };
  group.add(makeSprite('rgb(80,40,120)',  0.15, 800, -200, 100, -300));
  group.add(makeSprite('rgb(30,60,120)',  0.10, 600,  250,-100, -250));
  group.add(makeSprite('rgb(120,50,80)', 0.08, 500, -100,-200, -200));
  return group;
}

// ─────────────────────────────────────────────────────────────────────
// JUPITER — tekstur prosedural (band dramatis + Great Red Spot)
// ─────────────────────────────────────────────────────────────────────
function buildJupiterTexture() {
  const w = 2048, h = 1024;
  const cv  = document.createElement('canvas');
  cv.width  = w; cv.height = h;
  const ctx = cv.getContext('2d');

  // Warna pita khas Jupiter: oranye tua, coklat, krem, putih, merah bata
  const bands = [
    '#c67a3c','#e8c090','#a05020','#f5ddb0',
    '#b86030','#ead0a0','#954020','#f0e0c0',
    '#cc8040','#e8c888','#aa5530','#fae8c8',
    '#d09050','#e0c0a0','#a06040','#edd8b8'
  ];

  let y = 0, idx = 0;
  while (y < h) {
    const bh = 18 + Math.random() * 55;
    const grd = ctx.createLinearGradient(0, y, 0, y + bh);
    const c1  = bands[idx % bands.length];
    const c2  = bands[(idx + 1) % bands.length];
    grd.addColorStop(0,   c1);
    grd.addColorStop(0.5, c2);
    grd.addColorStop(1,   c1);
    ctx.fillStyle = grd;
    ctx.fillRect(0, y, w, bh);

    // Turbulensi per band
    for (let k = 0; k < 8; k++) {
      ctx.globalAlpha = 0.06 + Math.random() * 0.1;
      ctx.fillStyle   = (idx % 2 === 0) ? '#ffffff' : '#6a3010';
      const ly = y + Math.random() * bh;
      ctx.fillRect(0, ly, w, 0.8 + Math.random() * 2.5);
    }
    ctx.globalAlpha = 1;
    y += bh; idx++;
  }

  // Great Red Spot
  ctx.save();
  const gx = w * 0.62, gy = h * 0.58;
  const rx = w * 0.065, ry = h * 0.045;
  const spotGrd = ctx.createRadialGradient(gx, gy, 0, gx, gy, rx);
  spotGrd.addColorStop(0,   'rgba(160,40,10,0.92)');
  spotGrd.addColorStop(0.45,'rgba(200,70,20,0.70)');
  spotGrd.addColorStop(0.75,'rgba(180,50,15,0.40)');
  spotGrd.addColorStop(1,   'rgba(180,50,15,0)');
  ctx.fillStyle = spotGrd;
  ctx.beginPath();
  ctx.ellipse(gx, gy, rx, ry, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Noise global ringan
  const img = ctx.getImageData(0, 0, w, h);
  const d   = img.data;
  for (let p = 0; p < d.length; p += 4) {
    const n = (Math.random() - 0.5) * 12;
    d[p]   = Math.min(255, Math.max(0, d[p] + n));
    d[p+1] = Math.min(255, Math.max(0, d[p+1] + n));
    d[p+2] = Math.min(255, Math.max(0, d[p+2] + n));
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function buildJupiter() {
  const geo = new THREE.SphereGeometry(PLANET_RADIUS, 80, 80);
  const mat = new THREE.MeshStandardMaterial({
    map:               buildJupiterTexture(),
    roughness:         0.65,
    metalness:         0.08,
    emissive:          new THREE.Color(0xff8822),
    emissiveIntensity: 0.10
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.z = 0.055;
  return mesh;
}

function buildClouds() {
  const geo = new THREE.SphereGeometry(PLANET_RADIUS * 1.015, 48, 48);
  const mat = new THREE.MeshStandardMaterial({
    color:       0xffcc88,
    transparent: true,
    opacity:     0.07,
    roughness:   1,
    depthWrite:  false
  });
  return new THREE.Mesh(geo, mat);
}

// ─────────────────────────────────────────────────────────────────────
// EFEK CAHAYA BERLAPIS
// ─────────────────────────────────────────────────────────────────────
function buildGlowLayers() {
  const group = new THREE.Group();
  const layers = [
    { r: 1.18, color: 0xff9933, opacity: 0.07 },
    { r: 1.40, color: 0xff7722, opacity: 0.035 },
    { r: 1.75, color: 0xffaa44, opacity: 0.015 },
    { r: 2.20, color: 0xff6600, opacity: 0.008 },
  ];
  layers.forEach(({ r, color, opacity }) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(PLANET_RADIUS * r, 32, 32),
      new THREE.MeshBasicMaterial({
        color, transparent: true, opacity,
        side: THREE.BackSide, depthWrite: false
      })
    );
    group.add(mesh);
  });
  return group;
}

function buildHaloSprite() {
  const s = 512;
  const cv = document.createElement('canvas');
  cv.width = s; cv.height = s;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
  g.addColorStop(0,    'rgba(255,220,140,0.55)');
  g.addColorStop(0.20, 'rgba(255,160,60,0.22)');
  g.addColorStop(0.50, 'rgba(255,100,20,0.07)');
  g.addColorStop(1,    'rgba(255,80,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const mat = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(cv),
    transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(PLANET_RADIUS * 7, PLANET_RADIUS * 7, 1);
  return sp;
}

function buildOuterAura() {
  // Aura lebih luar — terlihat seperti cahaya planet dari jauh
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s; cv.height = s;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
  g.addColorStop(0,   'rgba(255,140,40,0.15)');
  g.addColorStop(0.4, 'rgba(255,80,10,0.05)');
  g.addColorStop(1,   'rgba(200,50,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const mat = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(cv),
    transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(PLANET_RADIUS * 16, PLANET_RADIUS * 16, 1);
  return sp;
}

// ─────────────────────────────────────────────────────────────────────
// PARTIKEL FOTO — tiap foto jadi satu grup Points bercahaya
// ─────────────────────────────────────────────────────────────────────
function buildPhotoParticles() {
  const loader = new THREE.TextureLoader();

  PHOTO_FILES.forEach((file, photoIndex) => {
    const count = PARTICLES_PER_PHOTO;
    const positions = new Float32Array(count * 3);
    const radii  = new Float32Array(count);
    const incl   = new Float32Array(count);
    const node   = new Float32Array(count);
    const theta0 = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const bobAmp = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Distribusi non-linear — lebih padat dekat planet
      const t  = Math.random();
      const radius = SHELL_MIN_RADIUS + (SHELL_MAX_RADIUS - SHELL_MIN_RADIUS) * Math.pow(t, 0.72);

      radii[i]  = radius;
      incl[i]   = Math.acos(2 * Math.random() - 1);
      node[i]   = Math.random() * Math.PI * 2;
      theta0[i] = Math.random() * Math.PI * 2;
      // Partikel lebih dekat ke planet bergerak lebih cepat (hukum Kepler)
      speeds[i] = (0.04 + Math.random() * 0.12) * (Math.random() < 0.5 ? 1 : -1)
                  * (1 + (SHELL_MAX_RADIUS - radius) / (SHELL_MAX_RADIUS - SHELL_MIN_RADIUS) * 0.5);
      phases[i] = Math.random() * Math.PI * 2;
      bobAmp[i] = radius * 0.02;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Ukuran partikel bervariasi agar tidak monoton
    const baseSize = 2.2 + Math.random() * 2.0;

    const texture = loader.load(file);
    texture.colorSpace = THREE.SRGBColorSpace;

    // Material utama — foto sebagai partikel
    const mat = new THREE.PointsMaterial({
      map:           texture,
      size:          baseSize,
      sizeAttenuation: true,
      transparent:   true,
      alphaTest:     0.08,
      depthWrite:    false,
      blending:      THREE.NormalBlending
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // Tambahkan "halo" tipis di sekitar partikel dengan sprite lingkaran bercahaya
    const haloMat = new THREE.PointsMaterial({
      color:         0xffffff,
      size:          baseSize * 2.5,
      sizeAttenuation: true,
      transparent:   true,
      opacity:       0.025,
      depthWrite:    false,
      blending:      THREE.AdditiveBlending
    });
    const haloGeo = new THREE.BufferGeometry();
    haloGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3)); // share buffer
    const haloPoints = new THREE.Points(haloGeo, haloMat);
    scene.add(haloPoints);

    particleGroups.push({
      points, radii, incl, node, theta0, speeds, phases, bobAmp, count, photoIndex, positions
    });
  });
}

// ─────────────────────────────────────────────────────────────────────
// INTERAKSI: klik partikel → lightbox foto
// ─────────────────────────────────────────────────────────────────────
function onPointerDown(event) {
  const startX = event.clientX, startY = event.clientY;
  let moved = false;
  function onMove(e) {
    if (Math.abs(e.clientX - startX) > 6 || Math.abs(e.clientY - startY) > 6) moved = true;
  }
  function onUp(e) {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    if (!moved) handlePick(e.clientX, e.clientY);
  }
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
}

function handlePick(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((clientY - rect.top)  / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);

  let closestDist = Infinity, closestPhoto = null;
  particleGroups.forEach(g => {
    const hits = raycaster.intersectObject(g.points);
    if (hits.length > 0 && hits[0].distance < closestDist) {
      closestDist  = hits[0].distance;
      closestPhoto = g.photoIndex;
    }
  });
  if (closestPhoto !== null) openPhotoFocus(closestPhoto);
}

function openPhotoFocus(idx) {
  document.getElementById('pf-img').src = PHOTO_FULL_FILES[idx];
  document.getElementById('photo-focus').classList.add('show');
  controls.autoRotate = false;
}

function closePhotoFocus() {
  document.getElementById('photo-focus').classList.remove('show');
  controls.autoRotate = true;
}

// ─────────────────────────────────────────────────────────────────────
// MUSIK
// ─────────────────────────────────────────────────────────────────────
function initMusic() {
  const audio = document.getElementById('hg-music');
  const ctrl  = document.getElementById('hg-music-ctrl');
  const icon  = document.getElementById('hg-music-icon');
  if (!audio || !ctrl) return;

  audio.volume = 0.3;
  const tryPlay = () => audio.play().catch(() => {});
  document.addEventListener('pointerdown', tryPlay, { once: true });

  ctrl.addEventListener('click', () => {
    if (audio.paused) { audio.play(); icon.classList.remove('paused'); }
    else              { audio.pause(); icon.classList.add('paused');   }
  });
}

// ─────────────────────────────────────────────────────────────────────
// LOOP ANIMASI
// ─────────────────────────────────────────────────────────────────────
function animate() {
  requestAnimationFrame(animate);
  const t  = clock.getElapsedTime();
  const dt = clock.getDelta();

  // Rotasi planet
  if (jupiterMesh) jupiterMesh.rotation.y += dt * 0.055;
  if (cloudMesh)   cloudMesh.rotation.y   += dt * 0.09;

  // Update posisi partikel (orbit 3D)
  particleGroups.forEach(g => {
    const pos = g.points.geometry.attributes.position.array;
    for (let i = 0; i < g.count; i++) {
      const radius = g.radii[i];
      const theta  = g.theta0[i] + t * g.speeds[i] * 0.16;
      const ci = Math.cos(g.incl[i]), si = Math.sin(g.incl[i]);
      const cn = Math.cos(g.node[i]), sn = Math.sin(g.node[i]);

      const xo = Math.cos(theta) * radius;
      const zo = Math.sin(theta) * radius;

      const y1 = zo * si;
      const z1 = zo * ci;
      const x2 = xo * cn - z1 * sn;
      const z2 = xo * sn + z1 * cn;

      pos[i*3]     = x2;
      pos[i*3 + 1] = y1 + Math.sin(t * 0.45 + g.phases[i]) * g.bobAmp[i];
      pos[i*3 + 2] = z2;
    }
    g.points.geometry.attributes.position.needsUpdate = true;
    // halo berbagi buffer sama, tidak perlu update terpisah
  });

  controls.update();
  renderer.render(scene, camera);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
