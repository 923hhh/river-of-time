/* 《清明上河图 · 汴京虹桥卷》—— 绢本设色材质、程序化界画贴图、汴水与青绿远山着色器 */
import * as THREE from 'three';

/* ───────── 确定性随机数 ───────── */
let _seed = 11040405;
export function resetSeed(s = 11040405) { _seed = s >>> 0; }
export function rnd() {
  _seed = (_seed * 1664525 + 1013904223) >>> 0;
  return _seed / 4294967296;
}
export const rr = (a, b) => a + (b - a) * rnd();
export const pick = (arr) => arr[(rnd() * arr.length) | 0];

/* ───────── 宋画矿物与绢本色板 ───────── */
export const PAL = {
  silkSky: '#efe2c6',
  zenith: '#5f87a8',
  wall: ['#efe6d2', '#e8dcc4', '#f2ead8', '#e2d4b8', '#ebe0ca'],
  earthWall: ['#d7c5a3', '#ccb894', '#dfd0b2'],
  roof: ['#646c70', '#6d7578', '#5b6367', '#737a7c'],
  thatch: ['#b89f6d', '#ab9260', '#c4ab78'],
  timber: '#6e4b32',
  timberDark: '#4f3522',
  timberLight: '#966d49',
  bridgeRed: '#8b3d2b',      // 《东京梦华录》“饰以丹雘”
  bridgeWood: '#7a4d32',
  vermilion: '#9e3325',      // 正店朱漆柱
  jade: '#3f685f',
  gold: '#cfa349',
  stone: ['#bfb5a2', '#b3a894', '#cbc1ae', '#a69b88'],
  skin: ['#eccbb0', '#e4c0a2', '#f0d3ba'],
  hair: '#241d18',
  // 宋人衣冠矿物色：竹青、缥碧、缃黄、赭石、月白、藕荷、艾绿、玄褐、朱砂
  robeScholar: ['#56707f', '#72888f', '#dfd8c6', '#697a67', '#7b6c80'],
  robeCommon: ['#7b6853', '#5c6b73', '#8c6d4e', '#637059', '#99886e', '#4d5863'],
  robeFemale: ['#b86b62', '#d69b72', '#7a9488', '#dfd4be', '#9e6f7d', '#c7a467'],
  robeOfficial: ['#3f556b', '#87332a', '#4d6658'],
  willow: ['#7c9655', '#8ca663', '#6d8749', '#96ae6d'],
  tree: ['#5f7a4e', '#6c8758', '#526b44', '#7a915e'],
  blossom: ['#eabec0', '#f2cfd0', '#e3aeb2'],
};

/* ───────── 夜间与季节受控材质注册表 ───────── */
export const LANTERN_MATS = [];
export const WINDOW_MATS = [];
export const NIGHT_GLOW_POOLS = [];
export const SNOW_UNIFORM = { value: 0.0 };

export function attachSnowHook(m, strength = 0.85) {
  if (!m || m.userData._snowHooked) return m;
  m.userData._snowHooked = true;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uSnowAmt = SNOW_UNIFORM;
    shader.uniforms.uSnowStr = { value: strength };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSnowWNormal;')
      .replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nvSnowWNormal = normalize(mat3(modelMatrix) * objectNormal);'
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uSnowAmt;\nuniform float uSnowStr;\nvarying vec3 vSnowWNormal;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float snowUp = smoothstep(0.42, 0.86, vSnowWNormal.y);
        float snowMix = clamp(snowUp * uSnowAmt * uSnowStr, 0.0, 0.92);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.94, 0.96), snowMix);`
      );
  };
  return m;
}

/* ───────── 程序化高精度界画纹理生成 ───────── */
function makeCanvas(w, h, drawFn, repeat = [1, 1], srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  drawFn(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

/* 1. 御街条石与河堤铺地纹理（温润青白砂岩，告别黄泥荒地） */
const PROC_FLAGSTONE = makeCanvas(512, 512, (g, W, H) => {
  g.fillStyle = '#d6cab2';
  g.fillRect(0, 0, W, H);
  const rows = 8, cols = 4;
  const rh = H / rows, cw = W / cols;
  let s = 42;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let ry = 0; ry < rows; ry++) {
    const off = (ry % 2) * (cw * 0.5);
    for (let cx = -1; cx <= cols; cx++) {
      const x = cx * cw + off, y = ry * rh;
      const v = 0.94 + r() * 0.11;
      const R = Math.round(216 * v), G = Math.round(204 * v), B = Math.round(181 * v);
      g.fillStyle = `rgb(${R},${G},${B})`;
      g.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      // 石板微肌理
      g.fillStyle = `rgba(110,95,72,${0.04 + r() * 0.05})`;
      for (let k = 0; k < 6; k++) {
        g.fillRect(x + 6 + r() * (cw - 18), y + 5 + r() * (rh - 14), 8 + r() * 20, 2 + r() * 4);
      }
    }
  }
  // 柔和灰缝
  g.strokeStyle = 'rgba(128,112,88,0.36)';
  g.lineWidth = 2.5;
  for (let ry = 0; ry <= rows; ry++) {
    g.beginPath(); g.moveTo(0, ry * rh); g.lineTo(W, ry * rh); g.stroke();
  }
}, [1, 1]);

/* 2. 郊野夯土碎石路面纹理（柔和绢黄，带细微砂砾与草迹） */
const PROC_EARTH = makeCanvas(512, 512, (g, W, H) => {
  g.fillStyle = '#ddd0b4';
  g.fillRect(0, 0, W, H);
  let s = 99;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 1800; i++) {
    const x = r() * W, y = r() * H, rad = 1.2 + r() * 4.5;
    const v = 0.89 + r() * 0.18;
    g.fillStyle = `rgba(${Math.round(212 * v)},${Math.round(198 * v)},${Math.round(170 * v)},0.38)`;
    g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill();
  }
}, [1, 1]);

/* 3. 条石驳岸与城垣砖石纹理 */
const PROC_MASONRY = makeCanvas(512, 512, (g, W, H) => {
  g.fillStyle = '#9e9585';
  g.fillRect(0, 0, W, H);
  const rows = 12, cols = 6;
  const rh = H / rows, cw = W / cols;
  let s = 314;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let ry = 0; ry < rows; ry++) {
    const off = (ry % 2) * (cw * 0.5);
    for (let cx = -1; cx <= cols; cx++) {
      const x = cx * cw + off, y = ry * rh;
      const v = 0.88 + r() * 0.2;
      g.fillStyle = `rgb(${Math.round(188 * v)},${Math.round(179 * v)},${Math.round(162 * v)})`;
      g.fillRect(x + 2, y + 2, cw - 4, rh - 4);
    }
  }
  // 底部水渍青苔渐变
  const grd = g.createLinearGradient(0, H * 0.65, 0, H);
  grd.addColorStop(0, 'rgba(68,88,68,0)');
  grd.addColorStop(1, 'rgba(58,78,58,0.28)');
  g.fillStyle = grd;
  g.fillRect(0, H * 0.65, W, H * 0.35);
}, [1, 1]);

/* 4. 宋式筒板青瓦纹理（温润青灰瓦垄，受光层次分明不发黑） */
const PROC_ROOFTILE = makeCanvas(256, 256, (g, W, H) => {
  g.fillStyle = '#687074';
  g.fillRect(0, 0, W, H);
  const cols = 16, cw = W / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * cw;
    const gr = g.createLinearGradient(x, 0, x + cw, 0);
    gr.addColorStop(0, '#4c5357');
    gr.addColorStop(0.32, '#838c90');
    gr.addColorStop(0.68, '#727b7f');
    gr.addColorStop(1, '#484f53');
    g.fillStyle = gr;
    g.fillRect(x, 0, cw, H);
  }
  g.strokeStyle = 'rgba(46,52,56,0.38)';
  g.lineWidth = 2;
  for (let y = 0; y < H; y += 22) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
}, [1, 1]);

/* 4B. 岁月粉墙包浆纹理（顶部檐下微荫 + 墙身温润灰泥肌理 + 墙脚青苔潮痕） */
const PROC_WALL = makeCanvas(512, 512, (g, W, H) => {
  g.fillStyle = '#f2ead8';
  g.fillRect(0, 0, W, H);
  let s = 707;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  // 细腻温润灰泥水痕斑驳
  for (let i = 0; i < 420; i++) {
    const x = r() * W, y = r() * H, rad = 10 + r() * 38;
    const warm = r() > 0.5;
    g.fillStyle = warm ? `rgba(182,162,128,${0.03 + r() * 0.045})` : `rgba(255,250,238,${0.04 + r() * 0.05})`;
    g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill();
  }
  // 细微雨水竖向渍痕
  for (let i = 0; i < 24; i++) {
    const x = r() * W, h2 = 60 + r() * 190;
    const lg = g.createLinearGradient(0, 0, 0, h2);
    lg.addColorStop(0, 'rgba(98,86,68,0.09)');
    lg.addColorStop(1, 'rgba(98,86,68,0)');
    g.fillStyle = lg;
    g.fillRect(x, 0, 3 + r() * 8, h2);
  }
  // 顶部檐下柔和投影渐变（天然接触阴影）
  const topAO = g.createLinearGradient(0, 0, 0, H * 0.22);
  topAO.addColorStop(0, 'rgba(54,44,32,0.22)');
  topAO.addColorStop(1, 'rgba(54,44,32,0)');
  g.fillStyle = topAO;
  g.fillRect(0, 0, W, H * 0.22);
  // 墙脚潮润青苔与接地接触荫影
  const botAO = g.createLinearGradient(0, H * 0.76, 0, H);
  botAO.addColorStop(0, 'rgba(68,76,58,0)');
  botAO.addColorStop(0.65, 'rgba(72,78,58,0.14)');
  botAO.addColorStop(1, 'rgba(52,58,44,0.34)');
  g.fillStyle = botAO;
  g.fillRect(0, H * 0.76, W, H * 0.24);
}, [1, 1]);

/* 4C. 宋代老杉木纹包浆（温润木纹纤维与年轮层次） */
const PROC_WOOD = makeCanvas(256, 256, (g, W, H) => {
  g.fillStyle = '#d4c3aa';
  g.fillRect(0, 0, W, H);
  let s = 919;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * H;
    g.strokeStyle = i % 3 === 0 ? `rgba(92,64,38,${0.12 + r() * 0.12})` : `rgba(245,232,210,${0.08 + r() * 0.08})`;
    g.lineWidth = 1.5 + r() * 3.5;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(W * 0.33, y + (r() - 0.5) * 10, W * 0.66, y + (r() - 0.5) * 10, W, y);
    g.stroke();
  }
}, [1, 1]);

/* 5. 宋代格心棂窗（白天温润桑皮纸、夜晚透出烛火暖光） */
export const LATTICE_DAY_TEX = makeCanvas(256, 256, (g, W, H) => {
  // 桑皮窗纸底
  const gr = g.createRadialGradient(W * 0.5, H * 0.5, 16, W * 0.5, H * 0.5, W * 0.72);
  gr.addColorStop(0, '#efe2c4');
  gr.addColorStop(1, '#cbb997');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  // 细木棂格
  g.strokeStyle = '#5e3f28';
  g.lineWidth = 6;
  for (let i = 1; i < 6; i++) {
    const p = (i * W) / 6;
    g.beginPath(); g.moveTo(p, 10); g.lineTo(p, H - 10); g.stroke();
  }
  for (let j = 1; j < 5; j++) {
    const p = (j * H) / 5;
    g.beginPath(); g.moveTo(10, p); g.lineTo(W - 10, p); g.stroke();
  }
  // 外框与腰华板
  g.lineWidth = 16;
  g.strokeStyle = '#4c321e';
  g.strokeRect(8, 8, W - 16, H - 16);
});

const LATTICE_EMISSIVE_TEX = makeCanvas(256, 256, (g, W, H) => {
  const gr = g.createRadialGradient(W * 0.5, H * 0.55, 10, W * 0.5, H * 0.55, W * 0.65);
  gr.addColorStop(0, '#ffd48a');
  gr.addColorStop(0.6, '#f29d4b');
  gr.addColorStop(1, '#6e3b16');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#140c06';
  g.lineWidth = 7;
  for (let i = 1; i < 6; i++) {
    const p = (i * W) / 6;
    g.beginPath(); g.moveTo(p, 8); g.lineTo(p, H - 8); g.stroke();
  }
  for (let j = 1; j < 5; j++) {
    const p = (j * H) / 5;
    g.beginPath(); g.moveTo(8, p); g.lineTo(W - 8, p); g.stroke();
  }
  g.lineWidth = 18;
  g.strokeRect(8, 8, W - 16, H - 16);
});

export function makeWindowMat(warmth = 1.0) {
  const m = new THREE.MeshStandardMaterial({
    map: LATTICE_DAY_TEX,
    emissive: new THREE.Color('#ffad54'),
    emissiveMap: LATTICE_EMISSIVE_TEX,
    emissiveIntensity: 0.04,
    roughness: 0.82,
    metalness: 0.0,
  });
  WINDOW_MATS.push({ m, warmth });
  return m;
}

/* 6. 竹篾船篷与竹帘纹理 */
export const BAMBOO_MAT_TEX = makeCanvas(256, 256, (g, W, H) => {
  g.fillStyle = '#c8af7e';
  g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 12) {
    for (let x = 0; x < W; x += 24) {
      const off = ((y / 12) % 2) * 12;
      g.fillStyle = ((x + off) / 24) % 2 === 0 ? '#d4bc8c' : '#b59a68';
      g.fillRect(x + off, y, 22, 10);
    }
  }
  g.strokeStyle = 'rgba(82,60,32,0.32)';
  g.lineWidth = 1.5;
  for (let y = 0; y < H; y += 12) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
}, [2, 2]);

/* 7. 民国弹硌石路面 / 复古红砖墙 / 80年代水刷石 / 当代柏油路与玻璃幕墙 */
const PROC_COBBLE = makeCanvas(256, 256, (g, W, H) => {
  g.fillStyle = '#b9b09e';
  g.fillRect(0, 0, W, H);
  let s = 1928;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const rows = 16, cols = 8;
  const rh = H / rows, cw = W / cols;
  for (let ry = 0; ry < rows; ry++) {
    const off = (ry % 2) * (cw * 0.5);
    for (let cx = -1; cx <= cols; cx++) {
      const v = 0.88 + r() * 0.2;
      g.fillStyle = `rgb(${Math.round(182 * v)},${Math.round(173 * v)},${Math.round(156 * v)})`;
      g.fillRect(cx * cw + off + 1.5, ry * rh + 1.5, cw - 3, rh - 3);
    }
  }
}, [1, 1]);

const PROC_REDBRICK = makeCanvas(256, 256, (g, W, H) => {
  g.fillStyle = '#cfc4b2';
  g.fillRect(0, 0, W, H);
  let s = 1933;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const rows = 16, cols = 6;
  const rh = H / rows, cw = W / cols;
  for (let ry = 0; ry < rows; ry++) {
    const off = (ry % 2) * (cw * 0.5);
    for (let cx = -1; cx <= cols; cx++) {
      const v = 0.88 + r() * 0.2;
      g.fillStyle = `rgb(${Math.round(166 * v)},${Math.round(92 * v)},${Math.round(72 * v)})`;
      g.fillRect(cx * cw + off + 1.5, ry * rh + 1.5, cw - 3, rh - 3);
    }
  }
}, [1, 1]);

const PROC_ASPHALT = makeCanvas(256, 256, (g, W, H) => {
  g.fillStyle = '#737678';
  g.fillRect(0, 0, W, H);
  let s = 1984;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 1600; i++) {
    const v = 104 + Math.round(r() * 28);
    g.fillStyle = `rgba(${v},${v},${v - 2},0.35)`;
    g.fillRect(r() * W, r() * H, 2, 2);
  }
}, [1, 1]);

export const MODERN_GLASS_DAY = makeCanvas(256, 512, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, '#5a7e8f');
  gr.addColorStop(0.5, '#7297a6');
  gr.addColorStop(1, '#486878');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  const rows = 12, cols = 6;
  const rh = H / rows, cw = W / cols;
  let s = 2026;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let ry = 0; ry < rows; ry++) {
    for (let cx = 0; cx < cols; cx++) {
      const v = r();
      g.fillStyle = v > 0.65 ? 'rgba(210,232,240,0.22)' : v < 0.25 ? 'rgba(26,44,54,0.24)' : 'rgba(130,170,185,0.12)';
      g.fillRect(cx * cw + 3, ry * rh + 3, cw - 6, rh - 6);
    }
  }
  g.strokeStyle = 'rgba(220,232,238,0.52)';
  g.lineWidth = 3;
  for (let cx = 0; cx <= cols; cx++) { g.beginPath(); g.moveTo(cx * cw, 0); g.lineTo(cx * cw, H); g.stroke(); }
  for (let ry = 0; ry <= rows; ry++) { g.beginPath(); g.moveTo(0, ry * rh); g.lineTo(W, ry * rh); g.stroke(); }
}, [1, 1]);

export const MODERN_GLASS_NIGHT = makeCanvas(256, 512, (g, W, H) => {
  g.fillStyle = '#070f18';
  g.fillRect(0, 0, W, H);
  const rows = 14, cols = 6;
  const rh = H / rows, cw = W / cols;
  let s = 2029;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let ry = 0; ry < rows; ry++) {
    const floorActive = r() > 0.32;
    for (let cx = 0; cx < cols; cx++) {
      const roll = r();
      if (floorActive && roll > 0.66) {
        g.fillStyle = roll > 0.88 ? '#e3a85c' : roll > 0.77 ? '#6ca9c4' : '#c99352';
        g.fillRect(cx * cw + 4, ry * rh + 4, cw - 8, rh - 8);
      } else {
        g.fillStyle = '#0c1b29';
        g.fillRect(cx * cw + 4, ry * rh + 4, cw - 8, rh - 8);
      }
    }
  }
}, [1, 1]);

export function makeCurtainWallMat(tint = '#ffffff', rep = [1, 1]) {
  const mDay = MODERN_GLASS_DAY.clone();
  mDay.needsUpdate = true; mDay.wrapS = mDay.wrapT = THREE.RepeatWrapping; mDay.repeat.set(rep[0], rep[1]);
  mDay.colorSpace = THREE.SRGBColorSpace;
  const mEm = MODERN_GLASS_NIGHT.clone();
  mEm.needsUpdate = true; mEm.wrapS = mEm.wrapT = THREE.RepeatWrapping; mEm.repeat.set(rep[0], rep[1]);
  mEm.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({
    color: tint,
    map: mDay,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: mEm,
    emissiveIntensity: 0.02,
    roughness: 0.24,
    metalness: 0.42,
    envMapIntensity: 0.95,
  });
  WINDOW_MATS.push({ m, warmth: 0.62 });
  return m;
}

/* 纯现代幕墙暖光空中中庭玻璃材质（纤细银灰金属窗梃 + 柔和暖白室内幕墙光，彻底取代现代高楼中误用的古风木格窗！） */
export function makeModernAtriumMat(warmth = 1.0) {
  const tex = makeCanvas(128, 128, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, '#c8dce8');
    gr.addColorStop(0.55, '#e8eef2');
    gr.addColorStop(1, '#a9c2d4');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.fillRect(0, 8, 128, 18);
    g.fillRect(0, 72, 128, 14);
    g.strokeStyle = 'rgba(54, 72, 90, 0.52)';
    g.lineWidth = 2;
    for (let x = 0; x <= 128; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }
    for (let y = 0; y <= 128; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
  });
  const m = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color('#ffe2b0'),
    emissiveIntensity: 0.08 * warmth,
    roughness: 0.22,
    metalness: 0.42,
  });
  WINDOW_MATS.push({ m, warmth: warmth * 0.9 });
  return m;
}

export function makeEraSignMesh(text, w, h, opts = {}) {
  const bg = opts.bg || '#1e1914';
  const fg = opts.fg || '#f2e4c4';
  const border = opts.border || fg;
  const vertical = !!opts.vertical;
  const glow = !!opts.glow;
  const isModern = glow && /#0[0-9a-f]|#1[0-6]/i.test(bg) && /#9|#8|#f6efe/i.test(fg);
  const is80s = !isModern && (/#9e2b|#a626|#a82b|#1c63|#1d6b|#b02/i.test(bg) || bg.toLowerCase() === '#2a6345');
  const cw = vertical ? 192 : 640;
  const ch = vertical ? 640 : 184;
  const tex = makeCanvas(cw, ch, (g) => {
    // 1. 材质肌理底色（深漆/搪瓷/现代磨砂金属渐变）
    const grad = g.createLinearGradient(0, 0, vertical ? cw : 0, vertical ? 0 : ch);
    grad.addColorStop(0, bg);
    grad.addColorStop(0.5, bg);
    grad.addColorStop(1, bg);
    g.fillStyle = grad;
    g.fillRect(0, 0, cw, ch);

    // 柔和四角暗晕与年代微做旧质感
    const vg = g.createRadialGradient(cw * 0.5, ch * 0.45, Math.min(cw, ch) * 0.15, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.72);
    if (isModern) {
      vg.addColorStop(0, 'rgba(255,255,255,0.09)');
      vg.addColorStop(1, 'rgba(0,0,0,0.34)');
    } else if (is80s) {
      vg.addColorStop(0, 'rgba(255,248,230,0.08)');
      vg.addColorStop(1, 'rgba(25,10,8,0.22)');
    } else {
      vg.addColorStop(0, 'rgba(255,228,168,0.09)');
      vg.addColorStop(1, 'rgba(0,0,0,0.36)');
    }
    g.fillStyle = vg;
    g.fillRect(0, 0, cw, ch);

    // 细腻拉丝/漆纹
    g.fillStyle = isModern ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    for (let y = 4; y < ch; y += 6) g.fillRect(0, y, cw, 1.5);

    // 2. 分时代精致线框与角饰
    if (border) {
      g.strokeStyle = border;
      if (isModern) {
        // 当代极简细金属边线 + 四角微光折线
        g.lineWidth = 3;
        g.strokeRect(10, 10, cw - 20, ch - 20);
        g.lineWidth = 6;
        const cl = 24;
        for (const [cx, cy, dx, dy] of [[10, 10, 1, 1], [cw - 10, 10, -1, 1], [10, ch - 10, 1, -1], [cw - 10, ch - 10, -1, -1]]) {
          g.beginPath(); g.moveTo(cx + dx * cl, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + dy * cl); g.stroke();
        }
      } else if (is80s) {
        // 80年代烤漆搪瓷双细边 + 四角圆铆钉
        g.lineWidth = 5;
        g.strokeRect(10, 10, cw - 20, ch - 20);
        g.lineWidth = 2;
        g.strokeRect(19, 19, cw - 38, ch - 38);
        g.fillStyle = border;
        for (const [rx, ry] of [[28, 28], [cw - 28, 28], [28, ch - 28], [cw - 28, ch - 28]]) {
          g.beginPath(); g.arc(rx, ry, 4.2, 0, Math.PI * 2); g.fill();
        }
      } else {
        // 民国 Art Deco 折角阶梯金线框
        g.lineWidth = 5.5;
        g.strokeRect(10, 10, cw - 20, ch - 20);
        g.lineWidth = 2;
        g.strokeRect(20, 20, cw - 40, ch - 40);
        const s = 18;
        g.lineWidth = 3;
        for (const [cx, cy, dx, dy] of [[20, 20, 1, 1], [cw - 20, 20, -1, 1], [20, ch - 20, 1, -1], [cw - 20, ch - 20, -1, -1]]) {
          g.beginPath();
          g.moveTo(cx + dx * s, cy); g.lineTo(cx + dx * s, cy + dy * s); g.lineTo(cx, cy + dy * s);
          g.stroke();
        }
      }
    }

    // 3. 浮雕阴影 + 清晰考究排版文字
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = isModern ? 'rgba(90,210,255,0.45)' : 'rgba(0,0,0,0.58)';
    g.shadowBlur = isModern ? 10 : 4;
    g.shadowOffsetX = isModern ? 0 : 2;
    g.shadowOffsetY = isModern ? 0 : 3;
    g.fillStyle = fg;
    if (vertical) {
      const chars = [...text];
      const fs = chars.length > 5 ? 56 : chars.length > 4 ? 64 : 78;
      g.font = `700 ${fs}px "Noto Serif SC", "STKaiti", "Songti SC", "SimHei", serif`;
      chars.forEach((c2, idx) => g.fillText(c2, cw / 2, 54 + ((idx + 0.5) / chars.length) * (ch - 108)));
    } else {
      const fs = text.length >= 8 ? 50 : text.length >= 6 ? 60 : text.length >= 4 ? 74 : 86;
      const fontFam = isModern
        ? '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif'
        : is80s
          ? '"SimHei", "Microsoft YaHei", "Noto Serif SC", sans-serif'
          : '"Noto Serif SC", "STKaiti", "Songti SC", serif';
      g.font = `700 ${fs}px ${fontFam}`;
      const label = (!isModern && text.length <= 5) ? [...text].join(' ') : text;
      g.fillText(label, cw / 2, ch / 2 + 3);
    }
    g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  });

  const m = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: glow ? new THREE.Color(fg) : new THREE.Color('#ffbe78'),
    emissiveMap: tex,
    emissiveIntensity: glow ? 0.28 : 0.025,
    roughness: isModern ? 0.34 : is80s ? 0.52 : 0.56,
    metalness: isModern ? 0.28 : 0.14,
  });
  WINDOW_MATS.push({ m, warmth: glow ? 1.55 : 0.45 });

  const grp = new THREE.Group();
  const depth = isModern ? 0.055 : 0.068;
  const frameCol = isModern ? '#232c35' : is80s ? '#4d4640' : '#2d2219';
  const frameMat = mat(frameCol, { roughness: isModern ? 0.32 : 0.62, metalness: isModern ? 0.58 : 0.24, noSnow: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), frameMat);
  body.castShadow = true;
  grp.add(body);

  // 立体倒角外边框（告别生硬平板）
  const rimT = Math.min(0.055, Math.min(w, h) * 0.075);
  const rimD = depth + 0.026;
  const topR = new THREE.Mesh(new THREE.BoxGeometry(w + rimT * 0.6, rimT, rimD), frameMat);
  topR.position.y = h * 0.5 - rimT * 0.35;
  const botR = topR.clone(); botR.position.y = -h * 0.5 + rimT * 0.35;
  const lftR = new THREE.Mesh(new THREE.BoxGeometry(rimT, h, rimD), frameMat);
  lftR.position.x = -w * 0.5 + rimT * 0.35;
  const rgtR = lftR.clone(); rgtR.position.x = w * 0.5 - rimT * 0.35;
  grp.add(topR, botR, lftR, rgtR);

  const f = new THREE.Mesh(new THREE.PlaneGeometry(w - rimT * 1.1, h - rimT * 1.1), m);
  f.position.z = depth * 0.5 + 0.004;
  const b = new THREE.Mesh(new THREE.PlaneGeometry(w - rimT * 1.1, h - rimT * 1.1), m);
  b.position.z = -depth * 0.5 - 0.004; b.rotation.y = Math.PI;
  grp.add(f, b);
  return grp;
}

export function makeStreetLamp(height = 4.6, style = 'republic') {
  const g = new THREE.Group();
  const poleCol = style === 'modern' ? '#4a5258' : style === '80s' ? '#8c9092' : '#2a2d2e';
  const poleM = mat(poleCol, { roughness: 0.55, metalness: 0.45 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, height, 8), poleM);
  pole.position.y = height * 0.5;
  pole.castShadow = true;
  g.add(pole);

  const bulbM = new THREE.MeshStandardMaterial({
    color: style === 'modern' ? '#f2f7fa' : '#fff0cf',
    emissive: new THREE.Color(style === 'modern' ? '#cde8ff' : '#ffad54'),
    emissiveIntensity: 0.12,
    roughness: 0.3,
  });
  LANTERN_MATS.push(bulbM);

  const haloMat = new THREE.SpriteMaterial({
    map: _lanternHaloTex,
    color: style === 'modern' ? '#bfe2ff' : '#ffbb66',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  LANTERN_HALOS.push(haloMat);

  if (style === 'republic') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.55, 8), poleM);
    base.position.y = 0.275; g.add(base);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), bulbM);
    globe.position.y = height + 0.14; g.add(globe);
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(2.1, 2.1, 1); halo.position.y = height + 0.14; g.add(halo);
  } else if (style === '80s') {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 0.07), poleM);
    arm.position.set(0.52, height - 0.1, 0); g.add(arm);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.14, 8), mat('#3a4f46'));
    shade.position.set(1.0, height - 0.14, 0); g.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), bulbM);
    bulb.position.set(1.0, height - 0.24, 0); g.add(bulb);
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(1.9, 1.9, 1); halo.position.set(1.0, height - 0.24, 0); g.add(halo);
  } else {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.18), poleM);
    arm.position.set(0.55, height, 0); g.add(arm);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.14), bulbM);
    led.position.set(0.85, height - 0.04, 0); g.add(led);
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(2.2, 2.2, 1); halo.position.set(0.85, height - 0.06, 0); g.add(halo);
  }
  // 夜间路面暖/冷光池（让夜色街道呈现电影级明暗光池反差）
  const pool = makeGroundLightPool(style === 'modern' ? 4.8 : 4.2, style === 'modern' ? '#8ec8ff' : '#ffb868', style === 'modern' ? 0.24 : 0.34);
  pool.position.set(style === 'republic' ? 0 : 0.8, 0.035, 0);
  g.add(pool);
  return g;
}

/* ───────── 材质缓存与外部 PBR 贴图温和融合（自动接入冬雪覆顶） ───────── */
const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + '|' + JSON.stringify(opts);
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.55,
      ...opts,
    });
    if (!opts.noSnow) attachSnowHook(m, opts.snowStrength ?? 0.78);
    matCache.set(key, m);
  }
  return m;
}

const EXT_TEX = { wood: null, wall: null };
const pendingTexMats = [];

export function matTex(kind, tint = '#ffffff', rep = [1, 1], opts = {}) {
  const key = `TX:${kind}:${tint}:${rep[0]}x${rep[1]}:${JSON.stringify(opts)}`;
  if (matCache.has(key)) return matCache.get(key);

  let baseMap = null;
  if (kind === 'flagstone') baseMap = PROC_FLAGSTONE;
  else if (kind === 'earth') baseMap = PROC_EARTH;
  else if (kind === 'masonry') baseMap = PROC_MASONRY;
  else if (kind === 'tile') baseMap = PROC_ROOFTILE;
  else if (kind === 'bamboo') baseMap = BAMBOO_MAT_TEX;
  else if (kind === 'cobble') baseMap = PROC_COBBLE;
  else if (kind === 'redbrick') baseMap = PROC_REDBRICK;
  else if (kind === 'asphalt') baseMap = PROC_ASPHALT;
  else if (kind === 'wall') baseMap = PROC_WALL;
  else if (kind === 'wood') baseMap = PROC_WOOD;

  const m = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: kind === 'tile' ? 0.78 : 0.9,
    metalness: 0.02,
    envMapIntensity: 0.5,
    ...opts,
  });
  const snowS = kind === 'tile' ? 0.95 : kind === 'earth' ? 0.85 : kind === 'flagstone' || kind === 'cobble' || kind === 'asphalt' ? 0.52 : 0.65;
  if (!opts.noSnow) attachSnowHook(m, snowS);

  if (baseMap) {
    const cl = baseMap.clone();
    cl.needsUpdate = true;
    cl.wrapS = cl.wrapT = THREE.RepeatWrapping;
    cl.repeat.set(rep[0], rep[1]);
    cl.colorSpace = THREE.SRGBColorSpace;
    m.map = cl;
  }
  if (kind === 'wall' || kind === 'wood') {
    m.userData.texKind = kind;
    m.userData.rep = rep;
    pendingTexMats.push(m);
    if (EXT_TEX[kind]) attachExtTex(m, EXT_TEX[kind]);
  }

  matCache.set(key, m);
  return m;
}

function attachExtTex(m, set) {
  const [rx, ry] = m.userData.rep;
  if (set.normal) {
    const n = set.normal.clone();
    n.needsUpdate = true;
    n.wrapS = n.wrapT = THREE.RepeatWrapping;
    n.repeat.set(rx, ry);
    n.colorSpace = THREE.NoColorSpace;
    m.normalMap = n;
    m.normalScale = new THREE.Vector2(0.28, 0.28);
  }
  if (set.rough) {
    const r = set.rough.clone();
    r.needsUpdate = true;
    r.wrapS = r.wrapT = THREE.RepeatWrapping;
    r.repeat.set(rx, ry);
    r.colorSpace = THREE.NoColorSpace;
    m.roughnessMap = r;
  }
  m.needsUpdate = true;
}

const loader = new THREE.TextureLoader();
function loadPBRNormalRough(dir, key) {
  const base = `assets/tex/${dir}/${dir}_1K-JPG_`;
  Promise.all([
    loader.loadAsync(base + 'NormalGL.jpg'),
    loader.loadAsync(base + 'Roughness.jpg'),
  ]).then(([normal, rough]) => {
    EXT_TEX[key] = { normal, rough };
    for (const m of pendingTexMats) {
      if (m.userData.texKind === key) attachExtTex(m, EXT_TEX[key]);
    }
  }).catch(() => {});
}
loadPBRNormalRough('Wood066', 'wood');
loadPBRNormalRough('PaintedPlaster017', 'wall');

/* ───────── 宋代匾额、招幌与酒帘纹理 ───────── */
const _plaqueCache = new Map();

export function makePlaqueMesh(text, w = 2.6, h = 0.68, theme = 'lacquer') {
  const key = `${text}|${theme}`;
  let tex = _plaqueCache.get(key);
  if (!tex) {
    const cw = 640, ch = 184;
    tex = makeCanvas(cw, ch, (g) => {
      const isVerm = theme === 'vermilion';
      const isPaper = theme === 'paper';
      const isStone = theme === 'stone';
      const bg = isVerm ? '#6e1d15' : isPaper ? '#ede0c2' : isStone ? '#8f887a' : '#1c1510';
      const fg = isPaper ? '#241a12' : isStone ? '#332d25' : '#f2d998';
      const bd = isPaper ? '#8c3123' : isStone ? '#5b5449' : '#cfa24a';

      g.fillStyle = bg;
      g.fillRect(0, 0, cw, ch);

      // 漆面木纹 / 古宣纸纤维 / 青石肌理底纹
      const vg = g.createRadialGradient(cw * 0.5, ch * 0.48, ch * 0.18, cw * 0.5, ch * 0.5, cw * 0.62);
      if (isPaper || isStone) {
        vg.addColorStop(0, 'rgba(255,250,238,0.18)');
        vg.addColorStop(1, 'rgba(72,54,32,0.22)');
      } else {
        vg.addColorStop(0, 'rgba(255,214,132,0.11)');
        vg.addColorStop(1, 'rgba(8,4,2,0.42)');
      }
      g.fillStyle = vg;
      g.fillRect(0, 0, cw, ch);

      g.fillStyle = isPaper ? 'rgba(110,82,48,0.045)' : 'rgba(255,220,160,0.03)';
      for (let y = 5; y < ch; y += 7) {
        g.fillRect(0, y, cw, 1.5);
      }

      // 宋式双道描金边线 + 四角回纹角花
      g.strokeStyle = bd;
      g.lineWidth = 6;
      g.strokeRect(10, 10, cw - 20, ch - 20);
      g.lineWidth = 2;
      g.strokeRect(21, 21, cw - 42, ch - 42);

      // 四角回纹（Meander / Fretwork corner ornaments）
      g.lineWidth = 2.6;
      const cs = 22;
      for (const [cx, cy, dx, dy] of [[21, 21, 1, 1], [cw - 21, 21, -1, 1], [21, ch - 21, 1, -1], [cw - 21, ch - 21, -1, -1]]) {
        g.beginPath();
        g.moveTo(cx + dx * cs, cy);
        g.lineTo(cx + dx * cs, cy + dy * cs);
        g.lineTo(cx, cy + dy * cs);
        g.moveTo(cx + dx * (cs * 0.52), cy + dy * 4);
        g.lineTo(cx + dx * (cs * 0.52), cy + dy * (cs * 0.52));
        g.lineTo(cx + dx * 4, cy + dy * (cs * 0.52));
        g.stroke();
      }

      // 楷隶榜书书法主字（微浮雕阴影质感）
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const fsize = text.length >= 6 ? 54 : text.length === 5 ? 62 : text.length === 4 ? 72 : 84;
      g.font = `700 ${fsize}px "Noto Serif SC", "STKaiti", "KaiTi", "Songti SC", serif`;
      g.shadowColor = isPaper || isStone ? 'rgba(255,250,236,0.45)' : 'rgba(0,0,0,0.68)';
      g.shadowBlur = 3;
      g.shadowOffsetX = 2;
      g.shadowOffsetY = 3;
      g.fillStyle = fg;
      const spaced = text.length <= 4 ? [...text].join(' ') : text;
      g.fillText(spaced, cw / 2 + 6, ch / 2 + 4);
      g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

      // 左侧落款朱文小印（宋匾点睛之笔）
      if (!isStone) {
        const sx = 54, sy = ch * 0.5 - 14;
        g.fillStyle = isVerm ? '#d9a448' : '#a82c20';
        g.fillRect(sx, sy, 22, 28);
        g.strokeStyle = isVerm ? '#6e1d15' : '#f2e6cf';
        g.lineWidth = 1.6;
        g.strokeRect(sx + 3, sy + 3, 16, 22);
        g.fillStyle = isVerm ? '#6e1d15' : '#f2e6cf';
        g.font = '700 13px "Noto Serif SC", serif';
        g.fillText('汴', sx + 11, sy + 14);
      }
    });
    _plaqueCache.set(key, tex);
  }

  const grp = new THREE.Group();
  const isStone = theme === 'stone';
  const depth = isStone ? 0.08 : 0.068;
  const frameCol = isStone ? '#6e675b' : theme === 'vermilion' ? '#3a1a12' : '#2e1d12';
  const frameMat = mat(frameCol, { roughness: isStone ? 0.88 : 0.55, metalness: 0.08, noSnow: true });
  const goldMat = mat('#c89c46', { roughness: 0.36, metalness: 0.62, noSnow: true });

  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), frameMat);
  board.castShadow = true;
  grp.add(board);

  // 雕花花梨木立体凸出外框（四条线脚）
  const rimT = Math.min(0.055, h * 0.085);
  const rimD = depth + 0.032;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + rimT * 0.7, rimT, rimD), frameMat);
  topBar.position.y = h * 0.5 - rimT * 0.3;
  const botBar = topBar.clone(); botBar.position.y = -h * 0.5 + rimT * 0.3;
  const lftBar = new THREE.Mesh(new THREE.BoxGeometry(rimT, h, rimD), frameMat);
  lftBar.position.x = -w * 0.5 + rimT * 0.3;
  const rgtBar = lftBar.clone(); rgtBar.position.x = w * 0.5 - rimT * 0.3;
  grp.add(topBar, botBar, lftBar, rgtBar);

  // 四角鎏金包角与顶部铜环吊耳
  if (!isStone) {
    const cornerG = new THREE.BoxGeometry(rimT * 1.45, rimT * 1.45, rimD + 0.008);
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const corner = new THREE.Mesh(cornerG, goldMat);
        corner.position.set(sx * (w * 0.5 - rimT * 0.25), sy * (h * 0.5 - rimT * 0.25), 0);
        grp.add(corner);
      }
      const lug = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.012, 6, 10), goldMat);
      lug.position.set(sx * w * 0.32, h * 0.5 + 0.035, 0);
      grp.add(lug);
    }
  }

  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: isStone ? 0.88 : 0.52,
    metalness: isStone ? 0.02 : 0.14,
  });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w - rimT * 1.15, h - rimT * 1.15), faceMat);
  front.position.z = depth * 0.5 + 0.004;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w - rimT * 1.15, h - rimT * 1.15), faceMat);
  back.position.z = -depth * 0.5 - 0.004;
  back.rotation.y = Math.PI;
  grp.add(front, back);
  return grp;
}

export function makeBannerMesh(text, w = 0.56, h = 1.75, style = 'wine') {
  const key = `BN:${text}:${style}`;
  let tex = _plaqueCache.get(key);
  if (!tex) {
    const cw = 192, ch = 540;
    tex = makeCanvas(cw, ch, (g) => {
      const styles = {
        wine: { bg: '#962e21', top: '#284961', fg: '#f6ead2', border: '#dfb65f' },
        tea:  { bg: '#3f6358', top: '#892f22', fg: '#f5ecd8', border: '#d8bc7c' },
        cloth:{ bg: '#eee1c2', top: '#892f22', fg: '#261d15', border: '#9c7c46' },
        blue: { bg: '#335168', top: '#962e21', fg: '#f5ecd8', border: '#d8bc7c' },
      };
      const st = styles[style] || styles.cloth;
      g.fillStyle = st.bg;
      g.fillRect(0, 0, cw, ch);
      // 织麻/细绢肌理
      g.fillStyle = 'rgba(0,0,0,0.045)';
      for (let y = 0; y < ch; y += 5) g.fillRect(0, y, cw, 1.5);
      for (let x = 0; x < cw; x += 7) g.fillRect(x, 0, 1, ch);
      // 宋式酒帘包首 + 云纹横带
      g.fillStyle = st.top;
      g.fillRect(0, 0, cw, 82);
      g.fillStyle = st.border;
      g.fillRect(0, 80, cw, 5);
      g.strokeStyle = st.border;
      g.lineWidth = 5;
      g.strokeRect(8, 8, cw - 16, ch - 16);
      g.lineWidth = 2;
      g.strokeRect(16, 92, cw - 32, ch - 108);
      g.fillStyle = st.fg;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const chars = [...text];
      const fsize = chars.length > 3 ? 56 : chars.length === 1 ? 92 : 72;
      g.font = `700 ${fsize}px "Noto Serif SC", "STKaiti", "KaiTi", "Songti SC", serif`;
      const span = ch - 126;
      chars.forEach((ch2, idx) => {
        g.fillText(ch2, cw / 2, 108 + ((idx + 0.5) / chars.length) * span);
      });
    });
    _plaqueCache.set(key, tex);
  }
  const m = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.9,
    side: THREE.FrontSide,
  });
  const grp = new THREE.Group();
  const p1 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  p1.position.z = 0.008;
  const p2 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  p2.position.z = -0.008;
  p2.rotation.y = Math.PI;
  p1.castShadow = true;
  grp.add(p1, p2);
  // 天杆与地轴木卷轴（垂坠自然，不再像硬纸片）
  const rodM = mat('#3a2718', { roughness: 0.65, noSnow: true });
  const capM = mat('#cfa24a', { roughness: 0.35, metalness: 0.6, noSnow: true });
  for (const sy of [-1, 1]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, w + 0.14, 7), rodM);
    rod.rotation.z = Math.PI / 2;
    rod.position.y = sy * h * 0.5;
    grp.add(rod);
    for (const sx of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), capM);
      cap.position.set(sx * (w * 0.5 + 0.075), sy * h * 0.5, 0);
      grp.add(cap);
    }
  }
  grp.userData.isBanner = true;
  return grp;
}

/* ───────── 宋代红灯笼工厂（附夜间柔暖光晕） ───────── */
const _lanternGeo = new THREE.SphereGeometry(0.18, 12, 10);
const _capGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.05, 8);
const _lanternHaloTex = makeCanvas(64, 64, (g, W, H) => {
  const gr = g.createRadialGradient(W / 2, H / 2, 1, W / 2, H / 2, W / 2);
  gr.addColorStop(0, 'rgba(255,214,132,0.85)');
  gr.addColorStop(0.38, 'rgba(255,142,58,0.34)');
  gr.addColorStop(1, 'rgba(255,110,36,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
});
export const LANTERN_HALOS = [];

export function makeLantern(scale = 1) {
  const g = new THREE.Group();
  const lm = new THREE.MeshStandardMaterial({
    color: '#c43e28',
    emissive: new THREE.Color('#ff8a36'),
    emissiveIntensity: 0.08,
    roughness: 0.55,
  });
  LANTERN_MATS.push(lm);
  const body = new THREE.Mesh(_lanternGeo, lm);
  body.scale.set(scale, scale * 1.28, scale);
  g.add(body);
  const capMat = mat('#2a1d14');
  const top = new THREE.Mesh(_capGeo, capMat);
  top.position.y = 0.22 * scale;
  const bot = new THREE.Mesh(_capGeo, capMat);
  bot.position.y = -0.22 * scale;
  g.add(top, bot);
  const haloMat = new THREE.SpriteMaterial({
    map: _lanternHaloTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(1.55 * scale, 1.55 * scale, 1);
  g.add(halo);
  LANTERN_HALOS.push(haloMat);
  return g;
}

/* ───────── 汴河漂浮荷花河灯 & 升空孔明灯工厂 ───────── */
export function makeLotusLantern() {
  const g = new THREE.Group();
  const petalM = new THREE.MeshStandardMaterial({
    color: '#f2b8b0',
    emissive: new THREE.Color('#ff884d'),
    emissiveIntensity: 0.95,
    roughness: 0.5,
  });
  const coreM = new THREE.MeshBasicMaterial({ color: '#fff3c4' });
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.04, 8), mat('#3a5c46', { noSnow: true }));
  pad.position.y = 0.02;
  g.add(pad);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), petalM);
    p.position.set(Math.cos(a) * 0.14, 0.12, Math.sin(a) * 0.14);
    p.rotation.z = -Math.cos(a) * 0.45;
    p.rotation.x = Math.sin(a) * 0.45;
    g.add(p);
  }
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), coreM);
  flame.position.y = 0.15;
  g.add(flame);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: _lanternHaloTex,
    color: '#ffb464',
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  halo.scale.set(1.65, 1.65, 1);
  halo.position.y = 0.18;
  g.add(halo);
  return g;
}

export function makeSkyLantern() {
  const g = new THREE.Group();
  const paperM = new THREE.MeshStandardMaterial({
    color: '#f7c582',
    emissive: new THREE.Color('#ff9638'),
    emissiveIntensity: 1.55,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.20, 0.68, 8, 1, true), paperM);
  body.position.y = 0.34;
  g.add(body);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(0.32, 8), paperM);
  cap.rotation.x = -Math.PI / 2; cap.position.y = 0.68; g.add(cap);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff8d6' }));
  flame.position.y = 0.08; g.add(flame);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: _lanternHaloTex,
    color: '#ffaa4a',
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  halo.scale.set(2.4, 2.4, 1);
  halo.position.y = 0.32;
  g.add(halo);
  return g;
}

/* ───────── 宋画工笔彩塑级共享人物面容材质（温润瓷肌 + 灵动眉眼 + 零额外 GPU 负担） ───────── */
const _faceMatCache = new Map();
export function getCharacterFaceMat(kind = 'male') {
  if (_faceMatCache.has(kind)) return _faceMatCache.get(kind);
  const isFemale = kind === 'female';
  const isBeard  = kind === 'bearded';
  const isWuxia  = kind === 'wuxia';
  const tex = makeCanvas(512, 256, (g, W, H) => {
    // 1. 温润蜜桃象牙瓷肌（与脖颈肤色完美衔接，强光下不泛惨白）
    const baseSkin  = isFemale ? '#f2cfb5' : isWuxia ? '#e8bfa0' : '#ebc6a8';
    const shadeSkin = isFemale ? '#dfa98c' : '#d29e7c';
    const skG = g.createLinearGradient(0, 0, 0, H);
    skG.addColorStop(0, baseSkin);
    skG.addColorStop(0.66, baseSkin);
    skG.addColorStop(1, shadeSkin);
    g.fillStyle = skG;
    g.fillRect(0, 0, W, H);

    // 2. 柔顺乌黑发际线与后脑青丝（Three.js SphereGeometry +Z 正面位于 x = W * 0.25 = 128）
    const fx = W * 0.25; // 128
    const fy = H * 0.52; // 133
    const hairCol = isBeard ? '#2c2623' : '#1e1815';
    g.fillStyle = hairCol;
    g.fillRect(0, 0, W, 80);
    g.fillRect(218, 66, W - 218, 152);
    g.fillRect(0, 66, 38, 152);

    // 鹅蛋脸剪影（柔和自然）
    g.fillStyle = baseSkin;
    g.beginPath();
    g.ellipse(fx, fy + 4, 78, 72, 0, 0, Math.PI * 2);
    g.fill();

    // 额前柔和碎刘海与鬓角（女子弯月双弧刘海+耳畔垂丝，男子俊朗抹额鬓角）
    g.fillStyle = hairCol;
    if (isFemale) {
      g.beginPath();
      g.ellipse(fx - 38, 76, 46, 26, -0.26, 0, Math.PI * 2);
      g.ellipse(fx + 38, 76, 46, 26,  0.26, 0, Math.PI * 2);
      g.fill();
      // 柔和垂鬓修饰脸颊
      for (const sx of [-1, 1]) {
        g.beginPath();
        g.ellipse(fx + sx * 76, fy + 16, 12, 42, sx * 0.12, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      g.beginPath();
      g.ellipse(fx, 64, 80, 22, 0, 0, Math.PI * 2);
      g.fill();
      g.fillRect(fx - 80, 76, 12, 48);
      g.fillRect(fx + 68, 76, 12, 48);
    }

    // 3. 温润桃花腮红（让微缩人物洋溢生动气色）
    for (const sx of [-1, 1]) {
      const bl = g.createRadialGradient(fx + sx * 39, fy + 16, 2, fx + sx * 39, fy + 16, 25);
      bl.addColorStop(0, isFemale ? 'rgba(228,112,108,0.44)' : 'rgba(214,118,98,0.24)');
      bl.addColorStop(1, 'rgba(228,112,108,0)');
      g.fillStyle = bl;
      g.beginPath(); g.arc(fx + sx * 39, fy + 16, 25, 0, Math.PI * 2); g.fill();
    }

    // 4. 东方工笔眉眼（放大清晰度，6米外依然眉目传神！）
    for (const sx of [-1, 1]) {
      const ex = fx + sx * 26;
      const ey = fy - 3;
      // 眉毛（远山柳叶眉 / 剑眉 / 儒雅朗眉）
      g.strokeStyle = '#251c17';
      g.lineWidth = isWuxia ? 5.2 : isFemale ? 3.4 : 4.2;
      g.lineCap = 'round';
      g.beginPath();
      if (isWuxia) {
        g.moveTo(ex - sx * 15, ey - 15);
        g.lineTo(ex + sx * 15, ey - 24);
      } else if (isFemale) {
        g.moveTo(ex - sx * 13, ey - 17);
        g.quadraticCurveTo(ex, ey - 24, ex + sx * 15, ey - 16);
      } else {
        g.moveTo(ex - sx * 13, ey - 17);
        g.quadraticCurveTo(ex, ey - 22, ex + sx * 14, ey - 16);
      }
      g.stroke();

      // 杏仁眼白 + 沉润墨瞳 + 柔和双高光
      g.fillStyle = '#fff9f2';
      g.beginPath();
      g.ellipse(ex, ey, 12.2, isFemale ? 9.4 : 7.8, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#1f1714';
      g.beginPath();
      g.arc(ex, ey + 0.5, isFemale ? 7.8 : 6.6, 0, Math.PI * 2);
      g.fill();
      // 柔和琥珀虹膜底晕
      g.fillStyle = '#4e3528';
      g.beginPath();
      g.arc(ex, ey + 2.8, isFemale ? 3.8 : 3.2, 0, Math.PI * 2);
      g.fill();
      // 弯弯上眼线与眼尾微翘
      g.strokeStyle = '#1b1410';
      g.lineWidth = isFemale ? 3.4 : 2.6;
      g.beginPath();
      g.arc(ex, ey + 1.5, 12.2, Math.PI * 1.08, Math.PI * 1.92);
      g.stroke();
      // 主次双点睛高光（瓷偶活灵活现的灵魂！）
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(ex - 2.6, ey - 2.4, 2.8, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(ex + 2.6, ey + 2.4, 1.3, 0, Math.PI * 2); g.fill();
    }

    // 5. 精致小鼻影与朱唇 / 笑意 / 儒雅美髯
    g.fillStyle = 'rgba(164,104,76,0.36)';
    g.beginPath(); g.ellipse(fx, fy + 12, 3.2, 4.6, 0, 0, Math.PI * 2); g.fill();

    if (isFemale) {
      // 宋代点绛花瓣小口
      g.fillStyle = '#c84240';
      g.beginPath();
      g.ellipse(fx - 3.6, fy + 28, 5.2, 3.8, -0.15, 0, Math.PI * 2);
      g.ellipse(fx + 3.6, fy + 28, 5.2, 3.8,  0.15, 0, Math.PI * 2);
      g.ellipse(fx, fy + 30.2, 7.2, 3.4, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#f28e88';
      g.beginPath(); g.ellipse(fx, fy + 27.4, 4.2, 1.6, 0, 0, Math.PI * 2); g.fill();
    } else if (isBeard) {
      // 儒雅清须（八字须 + 飘逸颌下美髯）
      g.strokeStyle = '#2d2520';
      g.lineWidth = 4.4; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(fx - 19, fy + 29); g.quadraticCurveTo(fx - 6, fy + 22, fx, fy + 24);
      g.quadraticCurveTo(fx + 6, fy + 22, fx + 19, fy + 29);
      g.stroke();
      g.fillStyle = '#2d2520';
      g.beginPath();
      g.moveTo(fx - 12, fy + 37); g.lineTo(fx + 12, fy + 37); g.lineTo(fx, fy + 62); g.closePath();
      g.fill();
    } else {
      g.strokeStyle = isWuxia ? '#864236' : '#a85444';
      g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath();
      if (isWuxia) {
        g.moveTo(fx - 10, fy + 28); g.lineTo(fx + 10, fy + 28);
      } else {
        g.moveTo(fx - 10, fy + 27); g.quadraticCurveTo(fx, fy + 33, fx + 10, fy + 27);
      }
      g.stroke();
    }
  });

  const m = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.78,
    metalness: 0.01,
    envMapIntensity: 0.35,
  });
  _faceMatCache.set(kind, m);
  return m;
}

/* ───────── 汴河碧波自定义着色器（含实时镜像建筑倒影、岸际水沫、船尾波纹、夜色灯影） ───────── */
export function createBianRiver(width = 240, depth = 15.6) {
  const uniforms = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uRain: { value: 0 },
    uDeep: { value: new THREE.Color('#355954') },
    uMid: { value: new THREE.Color('#577c72') },
    uShallow: { value: new THREE.Color('#869d89') },
    uSky: { value: new THREE.Color('#e8dac0') },
    uSunColor: { value: new THREE.Color('#fff0cc') },
    uSunDir: { value: new THREE.Vector3(-0.45, 0.68, 0.42).normalize() },
    uHalfD: { value: depth * 0.5 },
    uReflectMap: { value: null },
    uReflectMatrix: { value: new THREE.Matrix4() },
    uHasReflect: { value: 0.0 },
  };

  const geo = new THREE.PlaneGeometry(width, depth, 200, 36);
  geo.rotateX(-Math.PI / 2);

  const matWater = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float uTime;
      uniform mat4 uReflectMatrix;
      varying vec3 vWorld;
      varying vec2 vUv;
      varying vec4 vReflCoord;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w1 = sin(p.x * 0.55 + uTime * 1.15) * cos(p.z * 0.85 - uTime * 0.7) * 0.04;
        float w2 = sin(p.x * 1.3 - p.z * 1.1 + uTime * 1.7) * 0.018;
        p.y += w1 + w2;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorld = wp.xyz;
        vReflCoord = uReflectMatrix * wp;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uNight;
      uniform float uRain;
      uniform vec3 uDeep;
      uniform vec3 uMid;
      uniform vec3 uShallow;
      uniform vec3 uSky;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uHalfD;
      uniform sampler2D uReflectMap;
      uniform float uHasReflect;
      varying vec3 vWorld;
      varying vec2 vUv;
      varying vec4 vReflCoord;

      float waveHeight(vec2 p, float t) {
        float h = 0.0;
        h += sin(p.x * 0.85 + t * 1.1 + sin(p.y * 0.6) * 1.2) * 0.45;
        h += sin(p.x * 2.1 - p.y * 1.7 + t * 1.65) * 0.25;
        h += cos(p.x * 3.8 + p.y * 3.1 - t * 1.3) * 0.14;
        h += sin((p.x - p.y * 0.5) * 7.5 + t * 2.3) * 0.06;
        return h;
      }

      void main() {
        vec2 wp = vWorld.xz;
        float bankDist = uHalfD - abs(wp.y);
        float bankFactor = clamp(bankDist / 3.2, 0.0, 1.0);

        // 法线扰动
        float eps = 0.14;
        float h0 = waveHeight(wp, uTime);
        float hx = waveHeight(wp + vec2(eps, 0.0), uTime);
        float hz = waveHeight(wp + vec2(0.0, eps), uTime);
        vec3 N = normalize(vec3((h0 - hx) * 0.28, 1.0, (h0 - hz) * 0.34));

        // 河心青碧 → 岸边浅沙黄绿
        vec3 baseCol = mix(uShallow, uMid, smoothstep(0.0, 0.45, bankFactor));
        baseCol = mix(baseCol, uDeep, smoothstep(0.35, 1.0, bankFactor));
        baseCol *= 0.95 + 0.07 * h0;

        // 菲涅耳系数
        vec3 V = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 2.6);
        vec3 col = mix(baseCol, uSky, clamp(fres * 0.45 + 0.06, 0.0, 0.55));

        // 实时建筑与桥梁水面倒影（带碧波法线扭曲，柔和融入宋画青绿水体）
        if (uHasReflect > 0.5 && vReflCoord.w > 0.001) {
          vec2 rUv = vReflCoord.xy / vReflCoord.w;
          float distort = 0.018 + uRain * 0.016;
          vec2 waveUv = clamp(rUv + vec2(N.x * distort, N.z * distort * 1.45), vec2(0.002), vec2(0.998));
          vec3 reflCol = texture2D(uReflectMap, waveUv).rgb;
          // 轻微碧波柔化采样（3点微模糊，更像流动河水倒影而非硬镜面）
          vec3 reflBlur = 0.5 * reflCol
            + 0.25 * texture2D(uReflectMap, clamp(waveUv + vec2(0.004, 0.003), vec2(0.002), vec2(0.998))).rgb
            + 0.25 * texture2D(uReflectMap, clamp(waveUv - vec2(0.004, 0.003), vec2(0.002), vec2(0.998))).rgb;
          float reflStrength = clamp(0.28 + fres * 0.44 + uNight * 0.20, 0.22, 0.74) * smoothstep(0.0, 0.45, bankDist);
          col = mix(col, reflBlur * mix(vec3(0.92, 0.96, 0.93), vec3(1.02, 0.98, 0.94), uNight), reflStrength);
        }

        // 日月碎金高光
        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 72.0);
        float glint = pow(max(dot(N, H), 0.0), 16.0);
        col += uSunColor * (spec * 0.65 + glint * 0.09) * (1.0 - uRain * 0.65);

        // 大船与虹桥附近的水流纹理涟漪（虹桥在 x = -142）
        float shipWake = exp(-pow((wp.x + 130.6) * 0.13, 2.0) - pow((wp.y - 0.7) * 0.42, 2.0));
        float wakeRipple = sin(length(wp - vec2(-134.0, 0.7)) * 5.2 - uTime * 3.0) * 0.5 + 0.5;
        col += vec3(0.86, 0.88, 0.82) * shipWake * wakeRipple * 0.12 * (1.0 - uNight * 0.6);

        // 两岸石驳岸浅水白沫线
        float shoreLine = smoothstep(0.55, 0.0, bankDist) * (0.55 + 0.45 * sin(wp.x * 2.6 + uTime * 1.8));
        col = mix(col, vec3(0.88, 0.87, 0.80) * (1.0 - uNight * 0.55), shoreLine * 0.36);

        // 夜市两岸与四座桥梁碎金微光补充
        if (uNight > 0.02) {
          float edgeGlow = smoothstep(5.4, 0.2, bankDist);
          float b1 = exp(-pow((wp.x + 142.0) * 0.14, 2.0));
          float b2 = exp(-pow((wp.x + 40.0)  * 0.14, 2.0));
          float b3 = exp(-pow((wp.x - 60.0)  * 0.14, 2.0));
          float b4 = exp(-pow((wp.x - 158.0) * 0.13, 2.0));
          float wNoise = 0.5 + 0.5 * sin(wp.x * 1.4 + h0 * 2.2 + uTime * 1.3);
          float glintN = pow(0.5 + 0.5 * sin(wp.y * 3.1 - uTime * 1.6 + h0 * 3.2), 2.4);
          float lampPools = 0.42 + 0.58 * pow(0.5 + 0.5 * cos(wp.x * 0.38 + 0.6), 2.0);
          float modernMix = smoothstep(105.0, 140.0, wp.x);
          vec3 refTint = mix(vec3(1.0, 0.56, 0.22), vec3(0.45, 0.82, 1.0), modernMix * 0.65);
          vec3 warmRef = refTint * (0.35 + 0.65 * glintN * wNoise) * (edgeGlow * lampPools * 0.32 + (b1 + b2 + b3 + b4) * 0.34);
          col += warmRef * uNight * 0.42;
        }

        // 雨天水面有机散落涟漪圈（网格抖动防规律点阵，轻柔淡银微圈）
        if (uRain > 0.02) {
          vec2 rp = wp * 0.95;
          vec2 cell = floor(rp);
          vec2 f = fract(rp) - 0.5;
          float r1 = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
          float r2 = fract(sin(dot(cell, vec2(39.346, 11.135))) * 24634.6345);
          vec2 jitter = (vec2(r1, r2) - 0.5) * 0.62;
          float rt = fract(uTime * 1.15 + r1 * 1.7 + r2);
          float d = length(f - jitter);
          float ring = smoothstep(0.036, 0.0, abs(d - rt * 0.34)) * (1.0 - rt) * (1.0 - rt);
          col += vec3(0.76, 0.84, 0.88) * ring * uRain * 0.13;
        }

        // 远端雾化柔和融入背景
        float fogDist = length(cameraPosition - vWorld);
        float fogF = smoothstep(235.0, 620.0, fogDist);
        col = mix(col, uSky, fogF);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, matWater);
  mesh.position.y = 0.05;
  mesh.receiveShadow = false;
  return { mesh, uniforms };
}

/* ───────── 丁达尔体积光束（晨光 / 夕照 / 晓雾斜射柔光柱） ───────── */
export function createTyndallRays(scene) {
  const uniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#ffe5b0') },
    uIntensity: { value: 0.22 },
  };
  const rayMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        // 横向柔和羽化 + 多束细丝光斑
        float cx = (vUv.x - 0.5) * 2.0;
        float horiz = exp(-cx * cx * 3.8);
        float streaks = 0.65 + 0.35 * sin(vUv.x * 16.0 + uTime * 0.22) * cos(vUv.x * 9.0 - uTime * 0.15);
        // 纵向柔和渐隐（空中浓、落地散）
        float vert = smoothstep(0.0, 0.34, vUv.y) * smoothstep(1.0, 0.28, vUv.y);
        // 视角正交消隐（避免侧面看到生硬纸片）
        float facing = pow(abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.25);
        float alpha = horiz * streaks * vert * facing * uIntensity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  const group = new THREE.Group();
  // 布置在五处核心美学焦点的上空（虹桥、孙羊正店、民国钟楼铁桥、80s 百货、当代飞虹云桥）
  const anchors = [
    [-142, 0, 26, 36],
    [-112, -10, 22, 34],
    [-41, -6, 26, 38],
    [58, -6, 26, 38],
    [158, -8, 32, 46],
  ];
  const pivots = [];
  for (const [ax, az, w, h] of anchors) {
    const pv = new THREE.Group();
    pv.position.set(ax, 1.5, az);
    const geo = new THREE.PlaneGeometry(w, h);
    geo.translate(0, h * 0.5, 0);
    // 十字交叉双层柔光片，任意环绕角度皆有立体丁达尔感
    const p1 = new THREE.Mesh(geo, rayMat);
    const p2 = new THREE.Mesh(geo, rayMat);
    p2.rotation.y = Math.PI * 0.42;
    pv.add(p1, p2);
    group.add(pv);
    pivots.push(pv);
  }
  scene.add(group);
  return { group, pivots, uniforms };
}

/* ───────── 绢本天空穹顶 + 千里江山式青绿远山 + 流云 ───────── */
export function createSkyAndMountains(scene) {
  const skyUniforms = {
    uTop: { value: new THREE.Color('#648cab') },
    uMid: { value: new THREE.Color('#cbbfa3') },
    uBot: { value: new THREE.Color('#efe2c6') },
    uSun: { value: new THREE.Color('#fff2cf') },
    uSunDir: { value: new THREE.Vector3(-0.45, 0.62, 0.42).normalize() },
    uNight: { value: 0.0 },
  };

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(820, 40, 24),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop, uMid, uBot, uSun, uSunDir;
        uniform float uNight;
        varying vec3 vDir;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main() {
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 col = mix(uBot, uMid, smoothstep(0.0, 0.22, h));
          col = mix(col, uTop, smoothstep(0.16, 0.78, h));
          float sd = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
          col += uSun * pow(sd, 22.0) * 0.36 * (1.0 - uNight * 0.7);
          col += uSun * pow(sd, 4.0) * 0.08;
          if (uNight > 0.15 && h > 0.12) {
            vec2 sg = floor(vDir.xz / (vDir.y + 0.35) * 190.0);
            float st = step(0.994, hash(sg));
            col += vec3(0.95, 0.92, 0.82) * st * uNight * smoothstep(0.12, 0.45, h) * 0.65;
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // 千里江山式连续山脉带（适配 780m 终极长卷与深远城廓，平滑脊线 + 顶点设色）
  const mountainGroup = new THREE.Group();
  const layers = [
    { z: -108, h: 20, w: 1120, baseCol: '#dfd4bc', peakCol: '#6d8a7b', seed: 1.2 },
    { z: -146, h: 34, w: 1220, baseCol: '#e4dac4', peakCol: '#587882', seed: 3.7 },
    { z:  110, h: 18, w: 1120, baseCol: '#dfd4bc', peakCol: '#738e7c', seed: 5.1 },
    { z:  148, h: 30, w: 1220, baseCol: '#e4dac4', peakCol: '#5c7c85', seed: 8.4 },
  ];

  for (const L of layers) {
    const segX = 140, segZ = 10, depthBand = 24;
    const geo = new THREE.PlaneGeometry(L.w, depthBand, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cBase = new THREE.Color(L.baseCol);
    const cPeak = new THREE.Color(L.peakCol);
    const cTmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const ridge = 1.0 - Math.abs(z / (depthBand * 0.5));
      const envelope = smoothEdge(x, L.w * 0.48);
      // 远山青绿仅映衬北宋/民国/80年代历史卷，进入当代天际与赛博未来平滑隐去，避免古风远山混入现代摩天群
      const eastFade = 1.0 - Math.max(0, Math.min(1, (x - 95) / 135));
      const eastSmooth = eastFade * eastFade * (3 - 2 * eastFade);
      const n =
        Math.sin(x * 0.035 + L.seed) * 0.42 +
        Math.sin(x * 0.082 - L.seed * 1.7) * 0.28 +
        Math.cos(x * 0.16 + L.seed * 2.3) * 0.15 +
        0.55;
      const y = Math.max(0, n * Math.pow(Math.max(0, ridge), 1.35) * L.h * envelope * eastSmooth);
      pos.setY(i, y);
      const t = Math.min(1, y / (L.h * 0.85));
      cTmp.copy(cBase).lerp(cPeak, Math.pow(t, 0.78));
      colors[i * 3] = cTmp.r;
      colors[i * 3 + 1] = cTmp.g;
      colors[i * 3 + 2] = cTmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(0, -0.2, L.z);
    mountainGroup.add(mesh);
  }
  scene.add(mountainGroup);

  return { skyDome, skyUniforms, mountainGroup };
}

function smoothEdge(x, lim) {
  const t = Math.max(0, Math.min(1, (lim - Math.abs(x)) / 36));
  return t * t * (3 - 2 * t);
}

/* ───────── 夜间街灯与檐下暖金光池（冷夜暖灯剧场明暗反差） ───────── */
let _poolTex = null;
export function makeGroundLightPool(radius = 4.2, tint = '#ffb562', maxOpacity = 0.34) {
  if (!_poolTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,216,138,0.95)');
    gr.addColorStop(0.38, 'rgba(255,172,82,0.42)');
    gr.addColorStop(0.76, 'rgba(235,132,52,0.09)');
    gr.addColorStop(1, 'rgba(235,132,52,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    _poolTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.MeshBasicMaterial({
    map: _poolTex,
    color: tint,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  m.userData.maxOpacity = maxOpacity;
  NIGHT_GLOW_POOLS.push(m);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), m);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/* ───────── 宋画国画笔触点叶树冠材质（告别低模几何多面体，层叠氤氲笔触） ───────── */
const _brushCache = new Map();
export function getBrushFoliageMats(kind = 'willow') {
  if (_brushCache.has(kind)) return _brushCache.get(kind);
  const palettes = {
    willow: [
      ['#4c6633', '#718d49', '#9ab46a'],
      ['#445c2f', '#668144', '#89a35c'],
      ['#566f3a', '#7c9752', '#a8bf78'],
    ],
    tree: [
      ['#3c5638', '#597950', '#7f9c6f'],
      ['#46603d', '#658255', '#8ca678'],
      ['#526c42', '#74905d', '#9bb27e'],
    ],
    blossom: [
      ['#b06870', '#dc9ea2', '#f7dcd9'],
      ['#bd777d', '#e6b2b6', '#faf0ec'],
      ['#a45f67', '#cf8f95', '#f2ced0'],
    ],
  };
  const sets = palettes[kind] || palettes.tree;
  const mats = sets.map((cols, idx) => {
    const tex = makeCanvas(256, 256, (g, W, H) => {
      g.clearRect(0, 0, W, H);
      let s = 301 + idx * 77 + kind.length * 19;
      const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      for (let i = 0; i < 46; i++) {
        const ang = r() * 6.283, rad = Math.pow(r(), 0.68) * 86;
        g.save();
        g.translate(128 + Math.cos(ang) * rad, 134 + Math.sin(ang) * rad * 0.78);
        g.rotate(r() * 3.14);
        g.fillStyle = cols[0]; g.globalAlpha = 0.88;
        g.beginPath(); g.ellipse(0, 0, 14 + r() * 16, 7 + r() * 8, 0, 0, 6.283); g.fill();
        g.restore();
      }
      for (let i = 0; i < 58; i++) {
        const ang = r() * 6.283, rad = Math.pow(r(), 0.72) * 96;
        g.save();
        g.translate(128 + Math.cos(ang) * rad, 124 + Math.sin(ang) * rad * 0.78);
        g.rotate(r() * 3.14);
        g.fillStyle = cols[1]; g.globalAlpha = 0.92;
        g.beginPath(); g.ellipse(0, 0, 11 + r() * 13, 5.5 + r() * 6.5, 0, 0, 6.283); g.fill();
        g.restore();
      }
      for (let i = 0; i < 40; i++) {
        const ang = r() * 6.283, rad = Math.pow(r(), 0.78) * 84;
        g.save();
        g.translate(128 + Math.cos(ang) * rad, 108 + Math.sin(ang) * rad * 0.68);
        g.rotate(r() * 3.14);
        g.fillStyle = cols[2]; g.globalAlpha = 0.9;
        g.beginPath(); g.ellipse(0, 0, 8 + r() * 9, 4 + r() * 5, 0, 0, 6.283); g.fill();
        g.restore();
      }
      g.globalAlpha = 1;
    }, [1, 1], true);
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    const m = new THREE.MeshStandardMaterial({
      map: tex,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      roughness: 0.92,
      metalness: 0.0,
    });
    attachSnowHook(m, 0.85);
    return m;
  });
  _brushCache.set(kind, mats);
  return mats;
}

/* 宋画柳丝垂绦工笔透明纹理 */
let _willowCurtainMat = null;
export function getWillowCurtainMat() {
  if (_willowCurtainMat) return _willowCurtainMat;
  const tex = makeCanvas(128, 256, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    let s = 445;
    const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let strand = 0; strand < 7; strand++) {
      const sx = 18 + (strand / 6) * (W - 36) + (r() - 0.5) * 6;
      const len = H * (0.68 + r() * 0.28);
      g.strokeStyle = strand % 2 ? 'rgba(116,142,74,0.82)' : 'rgba(92,118,56,0.78)';
      g.lineWidth = 2.1;
      g.beginPath();
      g.moveTo(sx, 2);
      g.quadraticCurveTo(sx + (r() - 0.5) * 14, len * 0.5, sx + (r() - 0.5) * 10, len);
      g.stroke();
      for (let y = 14; y < len; y += 14) {
        const side = ((y / 14) | 0) % 2 ? 1 : -1;
        g.save();
        g.translate(sx + side * 4.5, y);
        g.rotate(side * 0.42);
        g.fillStyle = y > len * 0.6 ? '#9cb66a' : '#7b9850';
        g.beginPath(); g.ellipse(0, 0, 2.8, 9.5, 0, 0, 6.283); g.fill();
        g.restore();
      }
    }
  }, [1, 1], true);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  _willowCurtainMat = new THREE.MeshStandardMaterial({
    map: tex,
    alphaTest: 0.26,
    side: THREE.DoubleSide,
    roughness: 0.92,
  });
  attachSnowHook(_willowCurtainMat, 0.55);
  return _willowCurtainMat;
}

/* ───────── 流动山水云岚烟带（《千里江山图》山腰飘荡柔雾云带） ───────── */
export function createShanshuiClouds(scene) {
  const cloudTex = makeCanvas(512, 128, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const puffs = [
      [110, 66, 95, 34, 0.36], [210, 56, 120, 42, 0.45],
      [310, 64, 115, 38, 0.42], [405, 70, 88, 30, 0.32],
      [255, 78, 175, 28, 0.30],
    ];
    for (const [cx, cy, rx, ry, al] of puffs) {
      g.save();
      g.translate(cx, cy);
      g.scale(1, ry / rx);
      const gr = g.createRadialGradient(0, 0, 4, 0, 0, rx);
      gr.addColorStop(0, `rgba(255,250,240,${al})`);
      gr.addColorStop(0.55, `rgba(250,244,230,${al * 0.5})`);
      gr.addColorStop(1, 'rgba(250,244,230,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(0, 0, rx, 0, 6.283); g.fill();
      g.restore();
    }
  }, [1, 1], true);
  cloudTex.wrapS = cloudTex.wrapT = THREE.ClampToEdgeWrapping;

  const group = new THREE.Group();
  const ribbons = [];
  const baseMat = new THREE.MeshBasicMaterial({
    map: cloudTex,
    color: '#f5ecd8',
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  for (let i = 0; i < 16; i++) {
    const isNorth = i < 10;
    const z = isNorth ? -64 - (i % 4) * 13 : 66 + (i % 3) * 14;
    const w = 68 + (i % 4) * 24;
    const h = 11 + (i % 3) * 4.5;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), baseMat);
    const x0 = -240 + (i / 15) * 480;
    const y0 = 9.5 + (i % 4) * 4.2;
    m.position.set(x0, y0, z);
    if (!isNorth) m.rotation.y = Math.PI;
    group.add(m);
    ribbons.push({ mesh: m, x0, y0, speed: 1.15 + (i % 3) * 0.45, phase: i * 1.3 });
  }
  scene.add(group);
  return {
    group,
    mat: baseMat,
    update(t, dt, skyCol, night, weather) {
      const targetOp = weather === 'mist' ? 0.72 : weather === 'rain' ? 0.56 : weather === 'snow' ? 0.62 : 0.42;
      baseMat.opacity += (targetOp * (1 - night * 0.42) - baseMat.opacity) * Math.min(1, dt * 2.0);
      baseMat.color.copy(skyCol).lerp(new THREE.Color(night > 0.5 ? '#546888' : '#faf2e0'), 0.45);
      for (const rb of ribbons) {
        rb.x0 += rb.speed * dt;
        if (rb.x0 > 280) rb.x0 = -280;
        rb.mesh.position.x = rb.x0;
        rb.mesh.position.y = rb.y0 + Math.sin(t * 0.25 + rb.phase) * 0.75;
      }
    },
  };
}

/* ───────── 后期美学综合 Pass：移轴景深 + 四大东方画派实时渲染（绢本 / 千里青绿 / 淡墨宣纸 / 乌金描金） ───────── */
export const ScrollGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1600, 900) },
    uTime: { value: 0.0 },
    uNight: { value: 0.0 },
    uDof: { value: 0.55 },       // 移轴微缩景深强度 (0..1)
    uPainterly: { value: 0.78 }, // Kuwahara 手绘笔触 + 宣纸湿边颜料沉淀强度 (0..1)
    uInk: { value: 0.0 },        // 淡墨宣纸权重 (0..1)
    uBlueGreen: { value: 0.0 },  // 千里青绿权重 (0..1)
    uGold: { value: 0.0 },       // 乌金描金权重 (0..1)
    uSnow: { value: 0.0 },       // 寒江飞雪清冷调和 (0..1)
    uCyber: { value: 0.0 },      // 赛博朋克未来氛围平滑权重 (0..1)
    tLensMap: { value: null },   // 「千年时空之镜」异时空同位视角贴图
    uLensPos: { value: new THREE.Vector2(0.5, 0.5) },
    uLensRad: { value: 0.0 },    // 时空镜半径 (0=关闭, ~0.26=展开)
    uInkPos: { value: new THREE.Vector2(-1.0, -1.0) },
    uInkAge: { value: 10.0 },    // 点击生宣水墨晕染经过时间
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform sampler2D tLensMap;
    uniform vec2 uResolution;
    uniform float uTime;
    uniform float uNight;
    uniform float uDof;
    uniform float uPainterly;
    uniform float uInk;
    uniform float uBlueGreen;
    uniform float uGold;
    uniform float uSnow;
    uniform float uCyber;
    uniform vec2 uLensPos;
    uniform float uLensRad;
    uniform vec2 uInkPos;
    uniform float uInkAge;
    varying vec2 vUv;

    float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

    float hash21(vec2 p) {
      p = fract(p * vec2(234.34, 435.345));
      p += dot(p, p + 34.23);
      return fract(p.x * p.y);
    }

    float vNoise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    // 冷压生宣纸面凹凸高度场（供湿画法 UV 微扰与颜料颗粒沉淀使用）
    float paperHeight(vec2 uv) {
      vec2 p = uv * vec2(140.0, 82.0);
      float n = vNoise(p) * 0.55 + vNoise(p * 2.7 + 13.4) * 0.30 + vNoise(p * 6.3 + 5.1) * 0.15;
      return n;
    }

    // 高性能 2×2 四象限软最小 Kuwahara 笔触滤波（16 采样替代 36 采样，GPU 开销直降 55%，同时顺带输出笔触梯度免去额外 8 次 Sobel 采样）
    vec4 kuwaharaPaintWithEdge(sampler2D tex, vec2 uv, vec2 px, float stepScale) {
      vec3 m0 = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0), m3 = vec3(0.0);
      vec3 s0 = vec3(0.0), s1 = vec3(0.0), s2 = vec3(0.0), s3 = vec3(0.0);
      for (int j = -1; j <= 0; j++) {
        for (int i = -1; i <= 0; i++) {
          vec2 off = vec2(float(i), float(j)) * px * stepScale;
          vec3 c0 = texture2D(tex, uv + off).rgb;
          vec3 c1 = texture2D(tex, uv + vec2(-off.x,  off.y)).rgb;
          vec3 c2 = texture2D(tex, uv + vec2( off.x, -off.y)).rgb;
          vec3 c3 = texture2D(tex, uv + vec2(-off.x, -off.y)).rgb;
          m0 += c0; s0 += c0 * c0;
          m1 += c1; s1 += c1 * c1;
          m2 += c2; s2 += c2 * c2;
          m3 += c3; s3 += c3 * c3;
        }
      }
      const float invN = 0.25;
      m0 *= invN; m1 *= invN; m2 *= invN; m3 *= invN;
      float v0 = dot(abs(s0 * invN - m0 * m0), vec3(1.0));
      float v1 = dot(abs(s1 * invN - m1 * m1), vec3(1.0));
      float v2 = dot(abs(s2 * invN - m2 * m2), vec3(1.0));
      float v3 = dot(abs(s3 * invN - m3 * m3), vec3(1.0));

      float k = 30.0;
      float w0 = exp(-v0 * k);
      float w1 = exp(-v1 * k);
      float w2 = exp(-v2 * k);
      float w3 = exp(-v3 * k);
      vec3 paint = (m0 * w0 + m1 * w1 + m2 * w2 + m3 * w3) / max(0.0001, w0 + w1 + w2 + w3);
      // 直接复用四象限均值计算梯度边缘（零额外贴图采样！）
      float gx = luma((m1 + m3) - (m0 + m2));
      float gy = luma((m2 + m3) - (m0 + m1));
      float edgeEst = smoothstep(0.055, 0.24, length(vec2(gx, gy)));
      return vec4(paint, edgeEst);
    }

    void main() {
      vec2 px = 1.0 / uResolution;
      float artWeight = max(uInk, max(uBlueGreen, uGold));
      float paintAmt = clamp(max(uPainterly * (1.0 - uGold * 0.65), max(uBlueGreen, uInk) * 0.92), 0.0, 1.0);

      // 冷压宣纸凹槽高度场 & 湿画法笔触微扰
      float pH = paperHeight(vUv);
      vec2 paperWobble = vec2(pH - 0.5, paperHeight(vUv + vec2(0.013, 0.021)) - 0.5)
                       * px * (1.3 * paintAmt + 1.1 * max(uBlueGreen, uInk));
      vec2 sampleUv = clamp(vUv + paperWobble, vec2(0.001), vec2(0.999));

      vec3 centerCol = texture2D(tDiffuse, sampleUv).rgb;
      vec3 col = centerCol;
      float edge = 0.0;

      // 0. 高速 16-tap Kuwahara 笔触滤波 + 零开销梯度边缘复用
      if (paintAmt > 0.02) {
        float brushStep = mix(1.42, 1.95, max(uBlueGreen, uInk));
        vec4 kw = kuwaharaPaintWithEdge(tDiffuse, sampleUv, px, brushStep);
        col = mix(col, kw.rgb, paintAmt * mix(0.68, 0.92, max(uBlueGreen, uInk)));
        edge = kw.a;
      } else if (artWeight > 0.01) {
        // 仅在乌金描金且关闭笔触时使用轻量 4-tap 十字边缘检测
        float l = luma(texture2D(tDiffuse, sampleUv + px * vec2(-1.2, 0.0)).rgb);
        float r = luma(texture2D(tDiffuse, sampleUv + px * vec2( 1.2, 0.0)).rgb);
        float t = luma(texture2D(tDiffuse, sampleUv + px * vec2( 0.0, 1.2)).rgb);
        float b = luma(texture2D(tDiffuse, sampleUv + px * vec2( 0.0,-1.2)).rgb);
        edge = smoothstep(0.05, 0.22, length(vec2(r - l, t - b)));
      }

      // 1. 电影级移轴微缩景深（4-tap 对角高速散景，性能翻倍）
      if (uDof > 0.01) {
        float distY = abs(vUv.y - 0.52);
        float blurAmt = smoothstep(0.18, 0.48, distY) * uDof * 3.2;
        if (blurAmt > 0.08) {
          vec3 acc = col * 0.36;
          acc += texture2D(tDiffuse, sampleUv + px * vec2( blurAmt,  blurAmt) * 0.72).rgb * 0.16;
          acc += texture2D(tDiffuse, sampleUv + px * vec2(-blurAmt,  blurAmt) * 0.72).rgb * 0.16;
          acc += texture2D(tDiffuse, sampleUv + px * vec2( blurAmt, -blurAmt) * 0.72).rgb * 0.16;
          acc += texture2D(tDiffuse, sampleUv + px * vec2(-blurAmt, -blurAmt) * 0.72).rgb * 0.16;
          col = acc;
        }
      }

      // 湿画法水彩边缘颜料沉淀（Edge Darkening）+ 冷压纸纹颗粒感（mattatz/THREE.Watercolor 原理）
      if (paintAmt > 0.02 && uGold < 0.5) {
        float wetPool = edge * (0.14 + 0.14 * max(uBlueGreen, uInk));
        col *= 1.0 - wetPool * paintAmt * (1.0 - uNight * 0.55);
        // 颜料自然沉淀进生宣纸面凹槽
        float granulate = (pH - 0.5) * (0.085 * paintAmt + 0.055 * max(uBlueGreen, uInk));
        col *= 1.0 - granulate;
      }

      float lm = luma(col);

      // 2A. 千里青绿（《千里江山图》石青石绿赭石泥金矿物色阶 + 细腻界画墨线）
      if (uBlueGreen > 0.01) {
        vec3 azurite = vec3(0.12, 0.28, 0.42);   // 石青
        vec3 malachite = vec3(0.19, 0.47, 0.42); // 石绿
        vec3 ochre = vec3(0.76, 0.62, 0.39);     // 赭石泥金
        vec3 silkHi = vec3(0.93, 0.87, 0.72);    // 古绢高光
        vec3 ql = mix(azurite, malachite, smoothstep(0.08, 0.44, lm));
        ql = mix(ql, ochre, smoothstep(0.42, 0.74, lm));
        ql = mix(ql, silkHi, smoothstep(0.72, 0.98, lm));
        // 保留少量原始暖红灯火/朱漆点缀，使画面不失烟火气
        float redPop = clamp((col.r - max(col.g, col.b)) * 2.4, 0.0, 1.0);
        ql = mix(ql, col * vec3(1.12, 0.96, 0.86), 0.28 + redPop * 0.45);
        ql = mix(ql, vec3(0.09, 0.14, 0.16), edge * 0.52);
        col = mix(col, ql, uBlueGreen);
      }

      // 2B. 淡墨宣纸（水墨写意 + 万墨一点朱砂留红 + 飞白宣纸留白）
      if (uInk > 0.01) {
        vec3 paperCol = mix(vec3(0.95, 0.91, 0.82), vec3(0.11, 0.14, 0.20), uNight * 0.82);
        vec3 inkDeep = mix(vec3(0.14, 0.12, 0.10), vec3(0.04, 0.06, 0.09), uNight);
        // 保留朱砂红与灯笼暖光（万墨一点红）
        float vermilionKeep = clamp((col.r - max(col.g, col.b) * 1.08) * 3.2, 0.0, 1.0);
        vec3 mono = mix(inkDeep, paperCol, smoothstep(0.06, 0.92, pow(lm, 0.86)));
        vec3 wash = mix(mono, col * vec3(1.08, 0.86, 0.78), vermilionKeep * 0.78 + 0.10);
        vec3 painted = mix(wash, inkDeep, edge * 0.78);
        col = mix(col, painted, uInk);
      }

      // 2C. 乌金描金（南宋黑漆金箔屏风：玄漆底色 + 泥金流光勾线 + 暖金点翠高光）
      if (uGold > 0.01) {
        vec3 lacquer = vec3(0.048, 0.038, 0.028);
        vec3 bronzeMid = vec3(0.22, 0.155, 0.075);
        vec3 goldLeaf = vec3(0.86, 0.63, 0.22);
        vec3 goldWarm = vec3(0.96, 0.78, 0.36);
        vec3 gBase = mix(lacquer, bronzeMid, smoothstep(0.08, 0.62, lm));
        gBase = mix(gBase, goldLeaf, smoothstep(0.58, 0.98, lm) * 0.56);
        // 建筑檐脊与波纹边缘以细润泥金勾勒，不过曝发白
        float fineEdge = smoothstep(0.14, 0.62, edge);
        vec3 gilded = gBase + goldLeaf * fineEdge * 0.54 + goldWarm * pow(fineEdge, 2.4) * 0.28;
        // 保留微弱青蓝与朱红流光作黑漆点翠
        gilded += col * smoothstep(0.62, 1.0, lm) * 0.22;
        col = mix(col, gilded, uGold);
      }

      // 3. 柔和暗部松烟墨抬升 & 绢本/飞雪/赛博霓虹色调平滑调和
      vec3 shadowTint = mix(vec3(0.032, 0.026, 0.019), vec3(0.012, 0.016, 0.028), max(uNight, uCyber * 0.85));
      col = col * 0.975 + shadowTint * (1.0 - uGold * 0.85);
      vec3 silkWarm = mix(vec3(1.018, 1.002, 0.968), vec3(0.98, 1.00, 1.03), max(uSnow * 0.75, uCyber * 0.95));
      col *= mix(silkWarm, vec3(0.98, 0.99, 1.02), uNight * 0.65);

      // 赛博未来平滑影调（微冷青紫暗部 + 高亮霓虹通透度 + 极淡全息微扫线）
      if (uCyber > 0.01) {
        vec3 cyberTint = col * vec3(0.95, 0.98, 1.07) + vec3(0.012, 0.005, 0.026) * (1.0 - clamp(lm, 0.0, 1.0));
        float scan = 1.0 - sin(vUv.y * uResolution.y * 1.15) * 0.014 * uCyber;
        col = mix(col, cyberTint * scan, uCyber * 0.72);
      }

      // 细腻宣纸纤维与绢丝经纬肌理（进入赛博区平滑淡出纸纹）
      float paperKeep = 1.0 - uCyber * 0.85;
      float grain = fract(sin(dot(vUv * uResolution, vec2(12.9898, 78.233))) * 43758.5453);
      float fiber = sin(vUv.y * 260.0 + sin(vUv.x * 45.0) * 2.0) * 0.5 + 0.5;
      float silkWeave = sin(vUv.x * 420.0) * sin(vUv.y * 420.0) * 0.5;
      col += ((grain - 0.5) * (0.014 + artWeight * 0.026)
           + (fiber - 0.5) * (uInk * 0.016 + uBlueGreen * 0.010)
           + silkWeave * (uBlueGreen * 0.012 + uGold * 0.010)) * paperKeep;

      // 展陈柔暗角
      vec2 d = (vUv - 0.5) * vec2(1.12, 1.24);
      float vig = clamp(1.0 - dot(d, d) * (0.32 + uGold * 0.18), 0.68, 1.0);
      col *= vig;

      // 4. 灵魂装置「千年时空之镜」：以流动湿墨与泥金边圆镜，实时透视同一汴河 920 年前后的平行时空
      if (uLensRad > 0.005) {
        float asp = uResolution.x / max(1.0, uResolution.y);
        vec2 dv = (vUv - uLensPos) * vec2(asp, 1.0);
        float dist = length(dv);
        float ang = atan(dv.y, dv.x);
        // 生宣湿墨有机边缘扰动（告别生硬几何圆）
        float brush = sin(ang * 5.0 + uTime * 1.1) * 0.0085
                    + cos(ang * 11.0 - uTime * 1.6) * 0.0045
                    + sin(ang * 19.0 + uTime * 0.7) * 0.0022;
        float rEff = uLensRad + brush;
        float inside = 1.0 - smoothstep(rEff - 0.016, rEff + 0.008, dist);
        if (inside > 0.001 || abs(dist - rEff) < 0.045) {
          vec3 portalCol = texture2D(tLensMap, vUv).rgb;
          // 镜内微泛古绢暖金微光，与镜外时空形成梦幻诗意反差
          portalCol = portalCol * vec3(1.04, 1.00, 0.92) + vec3(0.025, 0.018, 0.010);
          col = mix(col, portalCol, inside);
          // 湿墨晕边 + 细润泥金内环
          float inkRing = exp(-pow((dist - rEff - 0.005) / 0.016, 2.0));
          float goldThread = exp(-pow((dist - rEff + 0.004) / 0.0045, 2.0));
          col = mix(col, vec3(0.11, 0.09, 0.07), inkRing * 0.68);
          col += vec3(0.92, 0.74, 0.36) * goldThread * 0.75;
        }
      }

      // 5. 生宣水墨晕染笔触（轻点画卷任意处激起有机墨韵水波）
      if (uInkAge < 1.65) {
        float asp = uResolution.x / max(1.0, uResolution.y);
        vec2 dv = (vUv - uInkPos) * vec2(asp, 1.0);
        float dist = length(dv);
        float ang = atan(dv.y, dv.x);
        float p = uInkAge / 1.65;
        float r = p * 0.22 + sin(ang * 7.0 + uInkAge * 2.0) * 0.006 * p;
        float ring = exp(-pow((dist - r) / (0.012 + p * 0.025), 2.0)) * (1.0 - p) * (1.0 - p);
        vec3 inkCol = mix(vec3(0.15, 0.12, 0.10), vec3(0.88, 0.76, 0.52), uNight);
        col = mix(col, inkCol, ring * 0.34);
      }

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};
