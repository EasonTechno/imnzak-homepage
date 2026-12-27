import * as THREE from './assets/vendor/three.module.min.js';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';

const hero = document.getElementById('top');
const canvas = document.getElementById('stage-canvas');

const PRODUCTS = [
  {
    id: 'zakchat',
    name: 'ZakChat',
    index: '01',
    kicker: 'USER · ANDROID',
    layerLabel: 'USER / DAILY',
    status: 'LIVE · 0.1.2',
    statusKey: 'live',
    chips: ['Android', 'mochi-compose', 'Rust', 'WebSocket'],
    icon: '/assets/icons/zakchat.png',
    shot: '/assets/products/zakchat-home.webp',
    shotMode: 'phone',
    shotAlt: 'ZakChat 应用截图',
    tint: '#2563eb',
    primaryLabel: 'GitHub / Android',
    primaryHref: 'https://github.com/EasonTechno/ZakChat',
    secondaryLabel: '服务状态',
    secondaryHref: 'https://82.156.99.214/healthz',
  },
  {
    id: 'zakmusic',
    name: 'ZakMusic',
    index: '02',
    kicker: 'USER · ANDROID',
    layerLabel: 'USER / DAILY',
    status: 'BUILDING',
    statusKey: 'building',
    chips: ['Android', 'mochi-compose', 'Bilibili'],
    icon: '/assets/icons/zakmusic.png',
    shot: '/assets/products/zakmusic-player.webp',
    shotMode: 'phone',
    shotAlt: 'ZakMusic 播放器截图',
    tint: '#2563eb',
    primaryLabel: 'GitHub',
    primaryHref: 'https://github.com/EasonTechno/ZakMusic',
    secondaryLabel: '产品卡片',
    secondaryHref: '#zakmusic',
  },
  {
    id: 'zaktodo',
    name: 'ZakTodo',
    index: '03',
    kicker: 'USER · ANDROID + DESKTOP',
    layerLabel: 'USER / DAILY',
    status: 'BUILDING',
    statusKey: 'building',
    chips: ['Android', 'Desktop', 'mochi-compose', 'Sync'],
    icon: '/assets/icons/zaktodo.svg',
    shot: '/assets/products/zaktodo-web.webp',
    shotMode: 'window',
    shotAlt: 'ZakTodo 界面截图',
    tint: '#22d3ee',
    primaryLabel: 'GitHub',
    primaryHref: 'https://github.com/EasonTechno/ZakTodo',
    secondaryLabel: '产品卡片',
    secondaryHref: '#zaktodo',
  },
  {
    id: 'linkerframe',
    name: 'LinkerFrame',
    index: '04',
    kicker: 'DEVELOPER · IR',
    layerLabel: 'DEVELOPER',
    status: 'EARLY PREVIEW',
    statusKey: 'preview',
    chips: ['TypeScript', 'Go', 'Rust', 'React', 'Vue', 'Flutter'],
    icon: '/assets/icons/linkerframe.svg',
    shot: '/assets/products/linkerframe-site.webp',
    shotMode: 'window',
    shotAlt: 'LinkerFrame 官网截图',
    tint: '#7c6cf6',
    primaryLabel: 'GitHub',
    primaryHref: 'https://github.com/EasonTechno/LinkerFrame',
    secondaryLabel: '架构文档',
    secondaryHref: 'https://github.com/EasonTechno/LinkerFrame/blob/main/docs/ARCHITECTURE.md',
  },
  {
    id: 'usaco-aker',
    name: 'USACO AKer',
    index: '05',
    kicker: 'COMPETE · DESKTOP',
    layerLabel: 'COMPETE',
    status: 'BUILDING',
    statusKey: 'building',
    chips: ['Electron', 'React', 'C++17', 'SQLite'],
    icon: '/assets/icons/usaco-aker.png',
    shot: '/assets/products/usaco-aker.webp',
    shotMode: 'window',
    shotAlt: 'USACO AKer 界面截图',
    tint: '#3a4c2f',
    primaryLabel: 'GitHub',
    primaryHref: 'https://github.com/EasonTechno/USACO-AKer',
    secondaryLabel: '产品卡片',
    secondaryHref: '#usaco-aker',
  },
  {
    id: 'usaco-cert',
    name: 'USACO Cert',
    index: '06',
    kicker: 'COMPETE · WEB',
    layerLabel: 'COMPETE',
    status: 'LIVE · 非官方',
    statusKey: 'live',
    chips: ['Web', 'React', 'Vite', 'Express'],
    icon: '/assets/icons/usaco-cert.png',
    shot: '/assets/products/usaco-cert.webp',
    shotMode: 'window',
    shotAlt: 'USACO Cert 网站截图',
    tint: '#b58a36',
    primaryLabel: 'cert.imnzak.cn',
    primaryHref: 'https://cert.imnzak.cn/',
    secondaryLabel: 'GitHub',
    secondaryHref: 'https://github.com/EasonTechno/USACO-Cert',
  },
];

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const isMobileQuery = window.matchMedia('(max-width: 760px)');

let selectedIndex = 0;
let hoverIndex = -1;
let running = false;
let visible = true;
let initialized = false;

function getPalette() {
  const cs = getComputedStyle(document.documentElement);
  const read = (name, fallback) => (cs.getPropertyValue(name) || fallback).trim();
  const theme = document.documentElement.dataset.theme ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const dark = theme === 'dark';
  return {
    dark,
    bg: read('--bg', dark ? '#0b0f0d' : '#f2efe6'),
    ink: read('--ink', dark ? '#f1eee5' : '#151612'),
    surface: read('--surface', dark ? '#141a16' : '#fbf9f3'),
    muted: read('--muted', dark ? '#959b8f' : '#6b6e63'),
    accent: read('--accent', dark ? '#ff754f' : '#f2542d'),
    live: read('--live', dark ? '#55d5a6' : '#0a7c59'),
    floor: dark ? '#0e1411' : '#e8e4da',
    grid: dark ? '#2e3933' : '#b6b1a5',
    caseBack: dark ? '#222a25' : '#dcd7cc',
    glass: dark ? '#d8e5dd' : '#ffffff',
    stand: dark ? '#4b504b' : '#85867f',
    halo: read('--accent', dark ? '#ff754f' : '#f2542d'),
    darkBezel: dark ? '#080b09' : '#2b302c',
  };
}

let palette = getPalette();
const images = {};

/* --------------------------------------------------------------------------
   DOM helpers
   -------------------------------------------------------------------------- */

function updatePanel(product) {
  const $ = (id) => document.getElementById(id);
  const map = {
    'stage-index': product.index,
    'stage-kicker': product.kicker,
    'stage-name': product.name,
    'stage-status': product.status,
  };
  Object.entries(map).forEach(([id, value]) => {
    const el = $(id);
    if (el) el.textContent = value;
  });

  const icon = $('stage-icon');
  if (icon) {
    icon.src = product.icon;
    icon.alt = `${product.name} 图标`;
  }

  const statusEl = $('stage-status');
  if (statusEl) statusEl.dataset.state = product.statusKey;

  const chips = $('stage-chips');
  if (chips) {
    chips.textContent = '';
    product.chips.forEach((label) => {
      const li = document.createElement('li');
      li.textContent = label;
      chips.appendChild(li);
    });
  }

  const setLink = (id, href, label) => {
    const link = $(id);
    if (!link) return;
    link.href = href;
    link.textContent = label;
    const arrow = document.createElement('span');
    arrow.className = 'arrow-glyph';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    link.appendChild(arrow);
  };

  setLink('stage-primary', product.primaryHref, product.primaryLabel);
  setLink('stage-secondary', product.secondaryHref, product.secondaryLabel);

  const panel = $('stage-panel');
  if (panel) panel.dataset.layer = product.layerLabel;

  document.querySelectorAll('.stage-tab').forEach((tab, i) => {
    const active = i === selectedIndex;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
    tab.tabIndex = active ? 0 : -1;
  });

  const activeTab = $(`stage-tab-${selectedIndex}`);
  if (panel && activeTab) panel.setAttribute('aria-labelledby', activeTab.id);
}

/* --------------------------------------------------------------------------
   Canvas textures (real icons + real screenshots)
   -------------------------------------------------------------------------- */

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function drawImageCover(ctx, img, x, y, w, h, focusY = 0.5) {
  const ratio = Math.max(w / img.width, h / img.height);
  const dw = img.width * ratio;
  const dh = img.height * ratio;
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) * focusY;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawIcon(ctx, img, x, y, size, radius) {
  ctx.save();
  roundRectPath(ctx, x, y, size, size, radius);
  ctx.clip();
  if (img) {
    ctx.drawImage(img, x, y, size, size);
  } else {
    ctx.fillStyle = hexToRgba(palette.ink, 0.1);
    ctx.fillRect(x, y, size, size);
  }
  ctx.restore();
  ctx.save();
  roundRectPath(ctx, x + 0.5, y + 0.5, size - 1, size - 1, radius);
  ctx.strokeStyle = hexToRgba(palette.ink, 0.14);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawCaseTexture(caseObj) {
  if (!caseObj) return;
  const { ctx, texCanvas, texture, product } = caseObj;
  const W = texCanvas.width;
  const H = texCanvas.height;
  const p = palette;
  const icons = images[product.id] || {};

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = p.surface;
  ctx.fillRect(0, 0, W, H);

  // fine technical grid
  ctx.save();
  ctx.strokeStyle = hexToRgba(p.ink, 0.055);
  ctx.lineWidth = 1;
  for (let x = 32; x < W; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 32; y < H; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }
  ctx.restore();

  // top accent hairline
  ctx.fillStyle = hexToRgba(p.ink, 0.85);
  ctx.fillRect(28, 24, W - 56, 1.5);

  // icon + index
  drawIcon(ctx, icons.icon, 28, 40, 82, 20);

  ctx.save();
  ctx.fillStyle = p.ink;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '400 68px "Instrument Serif", Georgia, serif';
  ctx.fillText(product.index, W - 28, 94);
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = p.muted;
  ctx.fillText(product.layerLabel, W - 28, 116);
  ctx.restore();

  // name
  ctx.save();
  ctx.fillStyle = p.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '800 40px Manrope, "PingFang SC", sans-serif';
  ctx.fillText(product.name, 28, 166);
  ctx.restore();

  // status row
  const isLive = product.statusKey === 'live';
  const stateColor = isLive ? p.live : p.accent;
  ctx.save();
  ctx.beginPath();
  ctx.arc(37, 193, 5, 0, Math.PI * 2);
  ctx.fillStyle = stateColor;
  ctx.fill();
  ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = stateColor;
  ctx.textAlign = 'left';
  ctx.fillText(product.status, 52, 198);
  ctx.restore();

  // screenshot panel
  const px = 28;
  const py = 220;
  const pw = W - 56;
  const ph = 306;
  ctx.save();
  roundRectPath(ctx, px, py, pw, ph, 18);
  ctx.clip();

  if (product.shotMode === 'phone') {
    const grad = ctx.createLinearGradient(px, py, px + pw, py + ph);
    grad.addColorStop(0, hexToRgba(product.tint, 0.22));
    grad.addColorStop(1, hexToRgba(p.ink, 0.08));
    ctx.fillStyle = grad;
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = hexToRgba(p.ink, 0.12);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(px + pw * 0.5, py + ph * 0.52, 112, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px + pw * 0.5, py + ph * 0.52, 144, 0, Math.PI * 2);
    ctx.stroke();

    if (icons.shot) {
      const img = icons.shot;
      const ih = ph - 22;
      const iw = (img.width / img.height) * ih;
      const ix = px + (pw - iw) / 2;
      const iy = py + 11;
      ctx.save();
      ctx.shadowColor = 'rgba(10,14,12,.25)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      roundRectPath(ctx, ix, iy, iw, ih, 12);
      ctx.fillStyle = '#0c1512';
      ctx.fill();
      ctx.restore();
      ctx.save();
      roundRectPath(ctx, ix, iy, iw, ih, 12);
      ctx.clip();
      ctx.drawImage(img, ix, iy, iw, ih);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = hexToRgba(p.ink, 0.08);
    ctx.fillRect(px, py, pw, ph);
    if (icons.shot) drawImageCover(ctx, icons.shot, px, py, pw, ph, 0.15);
    const sheen = ctx.createLinearGradient(px, py, px, py + ph);
    sheen.addColorStop(0, 'rgba(255,255,255,.08)');
    sheen.addColorStop(1, 'rgba(0,0,0,.12)');
    ctx.fillStyle = sheen;
    ctx.fillRect(px, py, pw, ph);
  }
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, px + 0.5, py + 0.5, pw - 1, ph - 1, 18);
  ctx.strokeStyle = hexToRgba(p.ink, 0.16);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // bottom technical block
  ctx.save();
  ctx.fillStyle = hexToRgba(p.ink, 0.14);
  ctx.fillRect(28, 552, W - 56, 1);
  ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = p.muted;
  ctx.textAlign = 'left';
  ctx.fillText(product.kicker, 28, 578);
  ctx.fillText(product.chips.slice(0, 3).join(' / ').toUpperCase(), 28, 600);

  for (let i = 0; i < 18; i += 1) {
    const bw = i % 4 === 0 ? 2.5 : 1.2;
    ctx.fillStyle = hexToRgba(p.ink, 0.42);
    ctx.fillRect(W - 28 - i * 6, 580, bw, 28);
  }
  ctx.fillStyle = p.ink;
  ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('IMNZAK / 06', 28, 640);
  ctx.textAlign = 'right';
  ctx.fillStyle = p.muted;
  ctx.fillText('ARCHIVE FILE', W - 28, 640);
  ctx.restore();

  texture.needsUpdate = true;
}

function redrawAllTextures() {
  if (!caseObjs) return;
  caseObjs.forEach((c) => drawCaseTexture(c));
}

/* --------------------------------------------------------------------------
   Three.js scene
   -------------------------------------------------------------------------- */

let renderer;
let scene;
let camera;
let caseObjs = [];
let floorMesh;
let gridHelper;
let fog;
let dust;
let coreGroup;
let selectorRing;
let rackMats = null;
let hitMeshes = [];
let pmrem = null;
let envRT = null;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(-10, -10);

const layoutDesktop = [
  { x: -2.3, y: 4.05, z: -0.92 },
  { x: 0, y: 4.05, z: -0.92 },
  { x: 2.3, y: 4.05, z: -0.92 },
  { x: -2.3, y: 1.4, z: 1.02 },
  { x: 0, y: 1.4, z: 1.02 },
  { x: 2.3, y: 1.4, z: 1.02 },
];

const layoutMobile = [
  { x: -2.25, y: 4.05, z: -0.92 },
  { x: 0, y: 4.05, z: -0.92 },
  { x: 2.25, y: 4.05, z: -0.92 },
  { x: -2.25, y: 1.4, z: 1.02 },
  { x: 0, y: 1.4, z: 1.02 },
  { x: 2.25, y: 1.4, z: 1.02 },
];

const SHELF_Y = 2.69;

function roundedPanelGeometry(w, h, d, r, bevel = 0.025) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,.55)');
  g.addColorStop(0.55, 'rgba(0,0,0,.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeHaloTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,.85)');
  g.addColorStop(0.36, 'rgba(255,255,255,.34)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function buildScene() {
  scene = new THREE.Scene();
  fog = new THREE.Fog(palette.bg, 12, 28);
  scene.fog = fog;

  const w = canvas.clientWidth || 900;
  const h = canvas.clientHeight || 700;
  camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 70);
  camera.position.set(0, 3.3, 11.8);

  const hemi = new THREE.HemisphereLight(0xfffaf0, 0x8b8a84, 2.2);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff5e6, 2.8);
  key.position.set(-4.5, 8.5, 6.5);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xdbe8ff, 0.85);
  fill.position.set(6, 3.5, 4.5);
  scene.add(fill);

  // floor
  const floorGeo = new THREE.PlaneGeometry(60, 60);
  const floorMat = new THREE.MeshStandardMaterial({
    color: palette.floor,
    roughness: 0.82,
    metalness: 0.02,
  });
  floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  scene.add(floorMesh);

  gridHelper = new THREE.GridHelper(40, 40, palette.grid, palette.grid);
  gridHelper.position.y = 0.004;
  const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
  gridMats.forEach((m) => {
    m.transparent = true;
    m.opacity = 0.26;
    m.depthWrite = false;
  });
  scene.add(gridHelper);

  // floor rings
  const ringMat = new THREE.MeshBasicMaterial({
    color: palette.ink,
    transparent: true,
    opacity: 0.13,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  [3.3, 5.2].forEach((radius) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius, radius + 0.012, 128), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.008;
    scene.add(ring);
  });

  // two-tier archive rack shelf
  const shelfMat = new THREE.MeshStandardMaterial({
    color: palette.stand,
    roughness: 0.38,
    metalness: 0.72,
    envMapIntensity: 0.85,
  });
  const shelfEdgeMat = new THREE.MeshBasicMaterial({
    color: palette.accent,
    transparent: true,
    opacity: 0.8,
  });
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(6.95, 0.11, 1.3), shelfMat);
  shelf.position.set(0, SHELF_Y - 0.055, -0.92);
  scene.add(shelf);
  const shelfEdge = new THREE.Mesh(new THREE.BoxGeometry(6.95, 0.025, 0.035), shelfEdgeMat);
  shelfEdge.position.set(0, SHELF_Y - 0.055, -0.26);
  scene.add(shelfEdge);
  [-3.42, 3.42].forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, SHELF_Y - 0.1, 0.16), shelfMat);
    post.position.set(x, (SHELF_Y - 0.1) / 2, -1.46);
    scene.add(post);
  });
  const shelfCross = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.3), shelfMat);
  shelfCross.position.set(-3.42, 1.24, -0.95);
  scene.add(shelfCross);
  const shelfCross2 = shelfCross.clone();
  shelfCross2.position.x = 3.42;
  scene.add(shelfCross2);
  rackMats = { shelfMat, shelfEdgeMat };

  // shared geometry
  const geoBack = roundedPanelGeometry(1.86, 2.42, 0.1, 0.17, 0.02);
  const geoGlass = roundedPanelGeometry(1.95, 2.52, 0.05, 0.2, 0.018);
  const geoStand = roundedPanelGeometry(1.36, 0.12, 0.44, 0.05, 0.015);
  const geoScreen = new THREE.PlaneGeometry(1.58, 2.08);
  const geoRail = new THREE.BoxGeometry(0.034, 1.36, 0.034);
  const geoLight = new THREE.BoxGeometry(0.13, 0.032, 0.032);
  const geoTick = new THREE.BoxGeometry(0.02, 0.22, 0.02);

  const shadowTex = makeShadowTexture();
  const haloBase = makeHaloTexture();

  PRODUCTS.forEach((product, index) => {
    const group = new THREE.Group();
    group.position.set(0, 1.4, 0);

    const backMat = new THREE.MeshStandardMaterial({
      color: palette.caseBack,
      roughness: 0.5,
      metalness: 0.35,
      envMapIntensity: 0.7,
    });
    const back = new THREE.Mesh(geoBack, backMat);
    back.position.z = -0.07;
    group.add(back);

    const bezelMat = new THREE.MeshStandardMaterial({
      color: palette.darkBezel,
      roughness: 0.45,
      metalness: 0.45,
    });
    const bezel = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.22), bezelMat);
    bezel.position.z = -0.012;
    group.add(bezel);

    const texCanvas = document.createElement('canvas');
    texCanvas.width = 512;
    texCanvas.height = 672;
    const ctx = texCanvas.getContext('2d');
    const texture = new THREE.CanvasTexture(texCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const screenMat = new THREE.MeshBasicMaterial({
      map: texture,
      toneMapped: false,
    });
    const screen = new THREE.Mesh(geoScreen, screenMat);
    screen.position.z = 0.012;
    screen.userData.index = index;
    group.add(screen);
    hitMeshes.push(screen);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: palette.glass,
      roughness: 0.07,
      metalness: 0,
      transparent: true,
      opacity: 0.24,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
      depthWrite: false,
    });
    const glass = new THREE.Mesh(geoGlass, glassMat);
    glass.position.z = 0.11;
    glass.renderOrder = 4;
    group.add(glass);

    const railMat = new THREE.MeshStandardMaterial({
      color: product.tint,
      emissive: product.tint,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.2,
    });
    const rail = new THREE.Mesh(geoRail, railMat);
    rail.position.set(-0.935, 0, 0.12);
    rail.renderOrder = 5;
    group.add(rail);

    const lightMat = new THREE.MeshBasicMaterial({ color: product.tint });
    const light = new THREE.Mesh(geoLight, lightMat);
    light.position.set(0.78, 1.19, 0.13);
    group.add(light);

    const tickMat = new THREE.MeshBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.32 });
    const tickA = new THREE.Mesh(geoTick, tickMat);
    tickA.position.set(0.94, 0.72, 0.1);
    tickA.scale.y = 0.5;
    group.add(tickA);
    const tickB = tickA.clone();
    tickB.position.set(0.94, -0.72, 0.1);
    group.add(tickB);

    const standMat = new THREE.MeshStandardMaterial({
      color: palette.stand,
      roughness: 0.36,
      metalness: 0.72,
      envMapIntensity: 0.9,
    });
    const stand = new THREE.Mesh(geoStand, standMat);
    stand.position.set(0, -1.31, -0.04);
    group.add(stand);

    const haloMat = new THREE.MeshBasicMaterial({
      map: haloBase,
      color: palette.halo,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.8), haloMat);
    halo.position.z = -0.28;
    halo.renderOrder = 0;
    group.add(halo);

    scene.add(group);

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 1.25),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    scene.add(shadow);

    const caseObj = {
      product,
      index,
      group,
      screen,
      screenMat,
      glassMat,
      backMat,
      standMat,
      railMat,
      lightMat,
      tickMat,
      haloMat,
      halo,
      shadow,
      texCanvas,
      ctx,
      texture,
      cur: { x: 0, y: 1.4, z: 0, rotY: 0, scale: 1 },
      base: { x: 0, y: 1.4, z: 0, rotY: 0 },
      hover: 0,
      sel: 0,
    };
    drawCaseTexture(caseObj);
    caseObjs.push(caseObj);
  });

  // floor selector ring
  selectorRing = new THREE.Group();
  const ringA = new THREE.Mesh(
    new THREE.RingGeometry(0.98, 1.05, 80),
    new THREE.MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
  );
  const ringB = new THREE.Mesh(
    new THREE.RingGeometry(1.13, 1.15, 80),
    new THREE.MeshBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  ringA.rotation.x = -Math.PI / 2;
  ringB.rotation.x = -Math.PI / 2;
  ringA.position.y = 0.018;
  ringB.position.y = 0.018;
  selectorRing.add(ringA, ringB);
  scene.add(selectorRing);

  // optical core rings above the array
  coreGroup = new THREE.Group();
  coreGroup.position.set(0, 5.62, -2.3);
  coreGroup.scale.setScalar(0.72);
  const coreMatA = new THREE.MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.65 });
  const coreMatB = new THREE.MeshBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.22 });
  const torusA = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.018, 8, 72), coreMatA);
  const torusB = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.012, 8, 72), coreMatB);
  const torusC = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.012, 8, 48), coreMatB);
  torusA.rotation.x = 0.9;
  torusB.rotation.y = 0.6;
  torusC.rotation.x = 1.3;
  coreGroup.add(torusA, torusB, torusC);
  for (let i = 0; i < 4; i += 1) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.16, 0.012), coreMatA);
    tick.position.set(Math.cos(i * Math.PI / 2) * 1.08, Math.sin(i * Math.PI / 2) * 1.08, 0);
    tick.rotation.z = i * Math.PI / 2;
    coreGroup.add(tick);
  }
  scene.add(coreGroup);

  // dust particles
  const count = isMobileQuery.matches ? 110 : 300;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 15;
    positions[i * 3 + 1] = 0.35 + Math.random() * 5.2;
    positions[i * 3 + 2] = -4.5 + Math.random() * 8;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: palette.accent,
    size: 0.024,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    sizeAttenuation: true,
  });
  dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  pmrem = new THREE.PMREMGenerator(renderer);
  envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  if ('environmentIntensity' in scene) scene.environmentIntensity = 0.72;

  applyLayout(true);
}

function layoutForViewport() {
  return isMobileQuery.matches ? layoutMobile : layoutDesktop;
}

function applyLayout(immediate = false) {
  if (!caseObjs.length) return;
  const layout = layoutForViewport();
  const mobile = isMobileQuery.matches;
  caseObjs.forEach((c, i) => {
    const pos = layout[i];
    c.base.x = pos.x;
    c.base.y = pos.y;
    c.base.z = pos.z;
    c.base.rotY = -pos.x * (mobile ? 0.06 : 0.05);
    c.shadow.position.set(pos.x, pos.y > 3 ? SHELF_Y + 0.008 : 0.012, pos.z);
    c.shadow.scale.setScalar(mobile ? 0.72 : 1);
    if (immediate) {
      c.cur.x = pos.x;
      c.cur.y = pos.y;
      c.cur.z = pos.z;
      c.cur.rotY = c.base.rotY;
      c.cur.scale = 1;
    }
  });
  if (immediate) update(0, 0, true);
}

/* --------------------------------------------------------------------------
   Camera, pointer, selection
   -------------------------------------------------------------------------- */

const camState = {
  yaw: 0,
  targetYaw: 0,
  pitch: 0,
  targetPitch: 0,
  dragYaw: 0,
  dragging: false,
  pointerId: null,
  startX: 0,
  startY: 0,
  startDragYaw: 0,
  moved: false,
  pointerX: 0,
  pointerY: 0,
};

function cameraBase() {
  const mobile = isMobileQuery.matches;
  return {
    radius: mobile ? 15.0 : 14.0,
    height: mobile ? 4.7 : 4.55,
    targetY: 2.55,
    targetZ: mobile ? 0.02 : -0.05,
  };
}

function updateCamera(dt, force = false) {
  if (!camera) return;
  const base = cameraBase();
  const autoYaw = prefersReduced.matches ? 0 : Math.sin(performance.now() * 0.00012) * 0.035;
  camState.targetYaw = camState.pointerX * 0.085 + camState.dragYaw + autoYaw;
  camState.targetPitch = -camState.pointerY * 0.04;
  if (force) {
    camState.yaw = camState.targetYaw;
    camState.pitch = camState.targetPitch;
  } else {
    camState.yaw = THREE.MathUtils.damp(camState.yaw, camState.targetYaw, 3.2, dt || 0.016);
    camState.pitch = THREE.MathUtils.damp(camState.pitch, camState.targetPitch, 3.2, dt || 0.016);
  }
  camera.position.set(
    Math.sin(camState.yaw) * base.radius,
    base.height + camState.pitch * 4,
    base.targetZ + Math.cos(camState.yaw) * base.radius
  );
  camera.lookAt(0, base.targetY, base.targetZ);
}

function update(dt, time, force = false) {
  if (!caseObjs.length) return;
  const mobile = isMobileQuery.matches;
  caseObjs.forEach((c, i) => {
    const sel = i === selectedIndex;
    const hov = i === hoverIndex && !sel;
    c.sel = force ? (sel ? 1 : 0) : THREE.MathUtils.damp(c.sel, sel ? 1 : 0, 7, dt);
    c.hover = force ? 0 : THREE.MathUtils.damp(c.hover, hov ? 1 : 0, 8, dt);
    const base = c.base;
    const lift = (sel ? (mobile ? 0.3 : 0.42) : 0) + c.hover * 0.06;
    const breath = prefersReduced.matches ? 0 : Math.sin((time || 0) * 0.75 + i * 1.1) * 0.012;
    const targetY = base.y + lift + breath;
    const targetZ = base.z + c.sel * 0.3;
    const targetRotY = base.rotY * (1 - c.sel * 0.85);
    const targetScale = 1 + c.sel * 0.045 + c.hover * 0.012;

    if (force) {
      c.cur.x = base.x;
      c.cur.y = targetY;
      c.cur.z = targetZ;
      c.cur.rotY = targetRotY;
      c.cur.scale = targetScale;
    } else {
      c.cur.x = THREE.MathUtils.damp(c.cur.x, base.x, 5.5, dt);
      c.cur.y = THREE.MathUtils.damp(c.cur.y, targetY, 6, dt);
      c.cur.z = THREE.MathUtils.damp(c.cur.z, targetZ, 5.5, dt);
      c.cur.rotY = THREE.MathUtils.damp(c.cur.rotY, targetRotY, 5.5, dt);
      c.cur.scale = THREE.MathUtils.damp(c.cur.scale, targetScale, 6, dt);
    }

    c.group.position.set(c.cur.x, c.cur.y, c.cur.z);
    c.group.rotation.y = c.cur.rotY;
    c.group.scale.setScalar(c.cur.scale);

    const targetGlass = 0.17 + c.sel * 0.1 + c.hover * 0.04;
    c.glassMat.opacity = force ? targetGlass : THREE.MathUtils.damp(c.glassMat.opacity, targetGlass, 6, dt);
    c.screenMat.color.setScalar(0.86 + c.sel * 0.14 + c.hover * 0.04);
    c.haloMat.opacity = c.sel * 0.82;
    c.railMat.emissiveIntensity = 0.25 + c.sel * 0.85 + c.hover * 0.3;
    c.shadow.material.opacity = 0.34 - c.sel * 0.12;

    if (sel) {
      const ringY = i < 3 ? SHELF_Y + 0.015 : 0.018;
      if (force) selectorRing.position.set(base.x, ringY, base.z);
      else {
        selectorRing.position.x = THREE.MathUtils.damp(selectorRing.position.x, base.x, 7, dt);
        selectorRing.position.y = THREE.MathUtils.damp(selectorRing.position.y, ringY, 7, dt);
        selectorRing.position.z = THREE.MathUtils.damp(selectorRing.position.z, base.z, 7, dt);
      }
    }
  });

  if (selectorRing && !prefersReduced.matches) selectorRing.rotation.y = (time || 0) * 0.18;
  if (coreGroup && !prefersReduced.matches) {
    coreGroup.rotation.z = (time || 0) * 0.07;
    coreGroup.rotation.y = Math.sin((time || 0) * 0.16) * 0.28;
  }
  if (dust && !prefersReduced.matches) {
    dust.rotation.y = (time || 0) * 0.012;
    dust.position.y = Math.sin((time || 0) * 0.22) * 0.08;
  }
  updateCamera(dt, force);
}

function renderOnce() {
  if (!renderer || !scene || !camera) return;
  update(0, 0, true);
  renderer.render(scene, camera);
}

function startLoop() {
  if (running || prefersReduced.matches) return;
  running = true;
  let last = performance.now();
  const tick = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt, now / 1000, false);
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function stopLoop() {
  running = false;
}

function selectProduct(index, { render = true } = {}) {
  const next = ((index % PRODUCTS.length) + PRODUCTS.length) % PRODUCTS.length;
  selectedIndex = next;
  updatePanel(PRODUCTS[next]);
  if (prefersReduced.matches) {
    if (render) renderOnce();
  } else if (!running && render) {
    startLoop();
  }
}

function raycastAt(clientX, clientY) {
  if (!camera || !hitMeshes.length) return -1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return -1;
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(hitMeshes, false);
  if (!hits.length) return -1;
  return hits[0].object.userData.index;
}

function bindCanvasEvents() {
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    camState.pointerX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    camState.pointerY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

    if (camState.dragging && camState.pointerId === e.pointerId) {
      const dx = e.clientX - camState.startX;
      const dy = e.clientY - camState.startY;
      if (Math.abs(dx) + Math.abs(dy) > 6) camState.moved = true;
      camState.dragYaw = THREE.MathUtils.clamp(camState.startDragYaw + dx * 0.004, -0.32, 0.32);
      return;
    }

    if (e.pointerType === 'mouse' && window.innerWidth > 980) {
      const idx = raycastAt(e.clientX, e.clientY);
      if (idx !== hoverIndex) {
        hoverIndex = idx;
        canvas.classList.toggle('is-hovering', idx >= 0);
      }
      canvas.style.cursor = idx >= 0 ? 'pointer' : 'grab';
    }
  });

  canvas.addEventListener('pointerleave', () => {
    hoverIndex = -1;
    canvas.classList.remove('is-hovering');
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    camState.dragging = true;
    camState.pointerId = e.pointerId;
    camState.startX = e.clientX;
    camState.startY = e.clientY;
    camState.startDragYaw = camState.dragYaw;
    camState.moved = false;
    canvas.setPointerCapture?.(e.pointerId);
    canvas.classList.add('is-dragging');
  });

  const finishPointer = (e) => {
    if (!camState.dragging || camState.pointerId !== e.pointerId) return;
    const wasMoved = camState.moved;
    camState.dragging = false;
    camState.pointerId = null;
    canvas.classList.remove('is-dragging');
    if (!wasMoved) {
      const idx = raycastAt(e.clientX, e.clientY);
      if (idx >= 0) selectProduct(idx);
      else if (e.pointerType === 'mouse') camState.dragYaw = 0;
    }
  };

  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', (e) => {
    if (camState.pointerId === e.pointerId) {
      camState.dragging = false;
      camState.pointerId = null;
      canvas.classList.remove('is-dragging');
    }
  });
}

function bindUi() {
  const tabs = Array.from(document.querySelectorAll('.stage-tab'));
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectProduct(i));
    tab.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      selectProduct(next);
      tabs[next].focus();
    });
  });

  const onTheme = () => {
    palette = getPalette();
    if (initialized) refreshPalette();
  };
  window.addEventListener('imnzak-theme', onTheme);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (!document.documentElement.dataset.theme) onTheme();
  });
}

function refreshPalette() {
  if (!scene) return;
  if (fog) fog.color.set(palette.bg);
  if (floorMesh) floorMesh.material.color.set(palette.floor);
  if (gridHelper) {
    const mats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    mats.forEach((m) => m.color.set(palette.grid));
  }
  caseObjs.forEach((c) => {
    c.backMat.color.set(palette.caseBack);
    c.glassMat.color.set(palette.glass);
    c.standMat.color.set(palette.stand);
    c.tickMat.color.set(palette.ink);
    c.haloMat.color.set(palette.halo);
    c.screenMat.color.setScalar(0.9);
    drawCaseTexture(c);
  });
  if (dust) dust.material.color.set(palette.accent);
  if (selectorRing) {
    selectorRing.children[0].material.color.set(palette.accent);
    selectorRing.children[1].material.color.set(palette.ink);
  }
  if (coreGroup) {
    coreGroup.children[0].material.color.set(palette.accent);
    coreGroup.children[1].material.color.set(palette.ink);
    coreGroup.children[2].material.color.set(palette.ink);
  }
  if (rackMats) {
    rackMats.shelfMat.color.set(palette.stand);
    rackMats.shelfEdgeMat.color.set(palette.accent);
  }
  if (prefersReduced.matches) renderOnce();
}

/* --------------------------------------------------------------------------
   Resize, images, boot
   -------------------------------------------------------------------------- */

function resize() {
  if (!renderer) return;
  const parent = canvas.parentElement;
  const w = Math.max(1, parent.clientWidth);
  const h = Math.max(1, parent.clientHeight);
  const mobile = isMobileQuery.matches;
  const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  applyLayout(true);
  if (prefersReduced.matches) renderOnce();
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function loadProductImages() {
  await Promise.all(
    PRODUCTS.map(async (p) => {
      const [icon, shot] = await Promise.all([loadImage(p.icon), loadImage(p.shot)]);
      images[p.id] = { icon, shot };
    })
  );
}

function markReady() {
  hero.classList.remove('is-loading');
  hero.classList.add('is-ready');
  const loader = document.getElementById('stage-loader');
  if (loader) {
    loader.setAttribute('aria-hidden', 'true');
    loader.hidden = true;
  }
}

function fallback(err) {
  console.warn('[imnzak] 3D stage unavailable:', err);
  hero.classList.remove('is-loading');
  hero.classList.add('is-fallback');
  const loader = document.getElementById('stage-loader');
  if (loader) loader.hidden = true;
  initialized = true;
  stopLoop();
}

async function init() {
  if (!hero || !canvas) return;
  if (!window.WebGLRenderingContext) {
    fallback(new Error('no WebGL'));
    return;
  }
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobileQuery.matches,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
  } catch (err) {
    fallback(err);
    return;
  }

  try {
    await Promise.race([
      Promise.all([loadProductImages(), document.fonts?.ready || Promise.resolve()]),
      new Promise((resolve) => setTimeout(resolve, 2600)),
    ]);
  } catch (_) {
    /* keep going with placeholders */
  }

  buildScene();
  bindCanvasEvents();
  bindUi();
  resize();

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      redrawAllTextures();
      if (prefersReduced.matches) renderOnce();
    });
  }

  initialized = true;
  updatePanel(PRODUCTS[selectedIndex]);
  update(0, 0, true);
  renderer.render(scene, camera);
  markReady();

  const ro = new ResizeObserver(() => resize());
  ro.observe(canvas.parentElement);

  window.addEventListener('resize', () => {
    applyLayout(true);
    resize();
  });
  isMobileQuery.addEventListener?.('change', () => {
    applyLayout(true);
    resize();
  });
  prefersReduced.addEventListener?.('change', () => {
    if (prefersReduced.matches) {
      stopLoop();
      renderOnce();
    } else if (visible) {
      startLoop();
    }
  });

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !prefersReduced.matches) startLoop();
      else if (!visible) stopLoop();
    },
    { threshold: 0.02 }
  );
  io.observe(hero);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else if (visible && !prefersReduced.matches) startLoop();
  });

  if (prefersReduced.matches) renderOnce();
  else startLoop();

  window.__imnzakStage = { selectProduct, PRODUCTS, cases: caseObjs, get selected() { return selectedIndex; } };
}

init();
