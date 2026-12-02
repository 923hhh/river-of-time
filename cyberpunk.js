/* 《清明上河图 · 千年汴河长卷》—— 伍 · 赛博未来（2099 霓虹汴京，x = 372 .. 572）
 * 中式赛博朋克滨水天际线：
 *   · 2099 时空光门（当代 → 赛博丝滑过渡地标）
 *   · 量子三环光桥（x = 456，支持 F 键轻功第一人称踏桥漫步）
 *   · 赛博天穹塔（68m 全息飞檐新中式未来巨塔，与北宋灵感铁塔、当代东方明珠千年遥望）
 *   · 霓虹巨构摩天群 + 空中连廊 + 赛博拉面/量子茶饮滨水街肆 + 汉字全息霓虹招牌
 *   · 动效奇观：双尾巨型全息锦鲤凌空游弋 + 14 辆多高度浮空赛博飞车光轨 + 反重力光艇 + 扫天激光束
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, rr, pick, makeEraSignMesh } from './materials.js';

function makeNeonMat(color, intensity = 1.65) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity: intensity,
    roughness: 0.18,
    metalness: 0.25,
  });
}

function makeHoloMat(color, opacity = 0.56) {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

function makeCyberFacadeMat(accentA = '#00f0ff', accentB = '#ff2a8a') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#0d121f';
  g.fillRect(0, 0, 256, 512);
  // 金属立面暗纹分缝
  g.fillStyle = '#151d30';
  for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 256, 2);
  for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 2, 512);
  // 赛博霓虹窗格矩阵与竖向数据光条
  let s = (accentA.charCodeAt(1) * 97 + accentB.charCodeAt(2) * 31) >>> 0;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let row = 0; row < 28; row++) {
    const wy = row * 18 + 5;
    for (let col = 0; col < 10; col++) {
      const p = r();
      if (p < 0.42) continue;
      const wx = col * 24 + 8;
      g.fillStyle = p > 0.88 ? accentB : p > 0.66 ? accentA : '#3c6892';
      g.globalAlpha = p > 0.72 ? 0.92 : 0.45;
      g.fillRect(wx, wy, 15, 7);
    }
  }
  g.globalAlpha = 0.85;
  g.fillStyle = accentA;
  g.fillRect(10, 0, 3, 512);
  g.fillStyle = accentB;
  g.fillRect(243, 0, 3, 512);
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.72,
    roughness: 0.34,
    metalness: 0.62,
  });
}

function makeHoloKanjiPanel(text, w, h, mainCol = '#00f0ff', subText = '2099 · NEON') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 512);
  // 半透明全息边框
  g.fillStyle = 'rgba(8, 16, 32, 0.56)';
  g.fillRect(10, 10, 236, 492);
  g.strokeStyle = mainCol;
  g.lineWidth = 6;
  g.strokeRect(12, 12, 232, 488);
  // 扫描线
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 18; y < 494; y += 8) g.fillRect(14, y, 228, 2);
  // 竖排汉字霓虹字
  g.save();
  g.shadowColor = mainCol;
  g.shadowBlur = 18;
  g.fillStyle = '#ffffff';
  g.font = '700 66px "Noto Serif SC", "Microsoft YaHei", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const chars = [...text];
  const step = Math.min(88, 360 / Math.max(1, chars.length));
  const y0 = 230 - ((chars.length - 1) * step) * 0.5;
  chars.forEach((ch, idx) => g.fillText(ch, 128, y0 + idx * step));
  g.fillStyle = mainCol;
  g.font = '700 22px monospace';
  g.fillText(subText, 128, 464);
  g.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}

/* 1. 2099 时空霓虹光门（当代 → 赛博未来丝滑视觉门户，x = 372） */
function buildCyberPortalGate() {
  const g = new THREE.Group();
  const bodyM = mat('#151a28', { roughness: 0.34, metalness: 0.72 });
  const cyanM = makeNeonMat('#00f0ff', 2.0);
  const pinkM = makeNeonMat('#ff2a8a', 1.9);

  for (const sz of [-1, 1]) {
    const cz = sz * 13.6;
    // 双倾角赛博机甲立柱 + 顶冠光拱
    for (const dz of [-4.6, 4.6]) {
      const col = new THREE.Mesh(new RoundedBoxGeometry(1.15, 9.4, 1.05, 2, 0.12), bodyM);
      col.position.set(0, 4.7, cz + dz);
      col.castShadow = true;
      g.add(col);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.22, 8.6, 0.16), dz < 0 ? cyanM : pinkM);
      strip.position.set(0, 4.6, cz + dz);
      g.add(strip);
    }
    const lintel = new THREE.Mesh(new RoundedBoxGeometry(1.4, 1.35, 11.4, 2, 0.12), bodyM);
    lintel.position.set(0, 9.6, cz);
    lintel.castShadow = true;
    g.add(lintel);
    const topGlow = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.24, 10.8), cyanM);
    topGlow.position.set(0, 8.95, cz);
    g.add(topGlow);
    const crownGlow = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.18, 9.2), pinkM);
    crownGlow.position.set(0, 10.35, cz);
    g.add(crownGlow);

    // 双面发光赛博门牌
    const sign = makeEraSignMesh('2099 · 赛博汴京', 6.4, 1.15, {
      bg: '#090e1a', fg: '#00f0ff', border: '#ff2a8a', glow: true,
    });
    sign.position.set(-0.78, 9.6, cz);
    sign.rotation.y = -Math.PI / 2;
    g.add(sign);
  }
  return g;
}

/* 2. 量子三环光桥（x = 456，deck top = GROUND_Y + 1.82，支持 F 轻功踏桥！） */
function buildCyberPlasmaBridge(baseY = 0.48) {
  const g = new THREE.Group();
  const span = 19.6, wid = 6.2;
  const darkM = mat('#151a26', { roughness: 0.36, metalness: 0.68 });
  const deckM = mat('#1c2436', { roughness: 0.28, metalness: 0.45 });
  const cyanM = makeNeonMat('#00f0ff', 2.0);
  const pinkM = makeNeonMat('#ff2a8a', 1.85);
  const holoGlass = makeHoloMat('#00e5ff', 0.24);

  // 主桥面与发光能量中线
  const deck = new THREE.Mesh(new RoundedBoxGeometry(wid, 0.48, span + 0.8, 2, 0.08), deckM);
  deck.position.y = baseY + 1.58;
  deck.castShadow = deck.receiveShadow = true;
  g.add(deck);

  for (const sx of [-wid * 0.44, 0, wid * 0.44]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(sx === 0 ? 0.22 : 0.14, 0.06, span + 0.6), sx === 0 ? pinkM : cyanM);
    line.position.set(sx, baseY + 1.84, 0);
    g.add(line);
  }

  // 两端斜坡平滑引道
  for (const sz of [-1, 1]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.28, 2.8), deckM);
    ramp.position.set(0, baseY + 0.78, sz * (span * 0.5 + 1.35));
    ramp.rotation.x = sz * 0.54;
    g.add(ramp);
  }

  // 全息透光护栏
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.85, span), holoGlass);
    rail.position.set(sx * (wid * 0.5 - 0.12), baseY + 2.25, 0);
    g.add(rail);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, span), cyanM);
    topBar.position.set(sx * (wid * 0.5 - 0.12), baseY + 2.70, 0);
    g.add(topBar);
  }

  // 三道稳稳扎根桥墩两侧的巨型量子等离子光拱（沿桥跨 Z 向拱起，侧向错落倾角，第一人称穿行零悬空！）
  const ringSpecs = [
    { r: 9.8, tiltX: -0.26, offX: -2.4, m: cyanM },
    { r: 10.6, tiltX: 0.00, offX:  0.0, m: pinkM },
    { r: 9.8, tiltX:  0.26, offX:  2.4, m: cyanM },
  ];
  for (const rs of ringSpecs) {
    const archGroup = new THREE.Group();
    archGroup.position.set(rs.offX, baseY + 1.55, 0);
    archGroup.rotation.z = rs.tiltX;
    const shell = new THREE.Mesh(new THREE.TorusGeometry(rs.r, 0.28, 10, 36, Math.PI), darkM);
    shell.rotation.y = Math.PI / 2;
    archGroup.add(shell);
    const core = new THREE.Mesh(new THREE.TorusGeometry(rs.r - 0.24, 0.11, 8, 36, Math.PI), rs.m);
    core.rotation.y = Math.PI / 2;
    archGroup.add(core);
    g.add(archGroup);
  }
  return g;
}

/* 3. 赛博天穹塔（68m 新中式全息飞檐未来巨塔 —— 与北宋铁塔/东方明珠隔千年遥相呼应！） */
function buildCyberNeoPagoda() {
  const g = new THREE.Group();
  const darkSteel = mat('#141926', { roughness: 0.30, metalness: 0.72 });
  const facadeM = makeCyberFacadeMat('#00f0ff', '#ff2a8a');
  const cyanM = makeNeonMat('#00f0ff', 2.0);
  const pinkM = makeNeonMat('#ff2a8a', 1.85);
  const goldM = makeNeonMat('#ffb830', 1.75);

  // 八角赛博高台基座
  const base = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 11.4, 5.2, 8), darkSteel);
  base.position.y = 2.6; base.castShadow = true; g.add(base);
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(10.6, 0.22, 8, 24), cyanM);
  baseRing.rotation.x = Math.PI / 2; baseRing.position.y = 5.1; g.add(baseRing);

  // 6 层收分八角塔身 + 霓虹全息飞檐
  let curY = 5.2;
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const u = i / (tiers - 1);
    const r = 7.4 - u * 3.4;
    const h = 8.4 - u * 1.4;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, h, 8), facadeM);
    body.position.y = curY + h * 0.5;
    body.castShadow = i < 4;
    g.add(body);

    // 新中式全息飞檐挑出层 + 发光霓虹檐脊
    const eave = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 1.42, 1.15, 8), darkSteel);
    eave.position.y = curY + h + 0.55;
    g.add(eave);
    const eaveNeon = new THREE.Mesh(
      new THREE.TorusGeometry(r * 1.38, 0.14, 6, 8),
      i % 2 === 0 ? cyanM : pinkM
    );
    eaveNeon.rotation.x = Math.PI / 2;
    eaveNeon.rotation.z = Math.PI / 8;
    eaveNeon.position.y = curY + h + 0.12;
    g.add(eaveNeon);

    // 飞檐四角悬吊微型全息灯笼
    if (i < 4) {
      for (let c = 0; c < 4; c++) {
        const ang = (c / 4) * Math.PI * 2 + Math.PI / 4;
        const lx = Math.cos(ang) * r * 1.32, lz = Math.sin(ang) * r * 1.32;
        const lan = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), goldM);
        lan.position.set(lx, curY + h - 0.55, lz);
        g.add(lan);
      }
    }
    curY += h + 1.1;
  }

  // 顶部量子塔尖 + 旋转全息星环（由动画驱动旋转！）
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 1.45, 16.5, 8), darkSteel);
  spire.position.y = curY + 8.2; g.add(spire);
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), cyanM);
  beacon.position.y = curY + 16.8; g.add(beacon);

  const haloGroup = new THREE.Group();
  haloGroup.position.y = curY + 4.5;
  const haloA = new THREE.Mesh(new THREE.TorusGeometry(7.8, 0.16, 8, 36), cyanM);
  haloA.rotation.x = Math.PI * 0.38;
  const haloB = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.14, 8, 32), pinkM);
  haloB.rotation.x = -Math.PI * 0.34;
  haloB.rotation.y = Math.PI * 0.28;
  haloGroup.add(haloA, haloB);
  g.add(haloGroup);

  const sign = makeHoloKanjiPanel('赛博天穹', 3.4, 7.6, '#00f0ff', 'SKY PAGODA 2099');
  sign.position.set(0, 15.5, 8.8);
  g.add(sign);

  g.userData.haloGroup = haloGroup;
  return g;
}

/* 4. 赛博巨构摩天楼（带汉字全息竖牌 + 发光肋条 + 顶部通讯塔） */
function buildCyberMegaTower(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? 13.6, d = opts.d ?? 11.0, h = opts.h ?? 48;
  const colA = opts.colA || '#00f0ff';
  const colB = opts.colB || '#ff2a8a';
  const darkM = mat('#121724', { roughness: 0.36, metalness: 0.65 });
  const facadeM = makeCyberFacadeMat(colA, colB);
  const neonA = makeNeonMat(colA, 1.8);
  const neonB = makeNeonMat(colB, 1.7);

  // 下段宽体基座 + 上段退台巨塔
  const h1 = h * 0.56, h2 = h * 0.44;
  const b1 = new THREE.Mesh(new RoundedBoxGeometry(w, h1, d, 2, 0.16), facadeM);
  b1.position.y = h1 * 0.5; b1.castShadow = true; b1.receiveShadow = true; g.add(b1);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.75, d + 0.6), darkM);
  belt.position.y = h1; g.add(belt);
  const beltNeon = new THREE.Mesh(new THREE.BoxGeometry(w + 0.75, 0.24, d + 0.75), neonA);
  beltNeon.position.y = h1; g.add(beltNeon);

  const b2 = new THREE.Mesh(new RoundedBoxGeometry(w * 0.78, h2, d * 0.78, 2, 0.16), facadeM);
  b2.position.set(opts.shiftX || 0, h1 + h2 * 0.5, 0);
  b2.castShadow = true; g.add(b2);

  // 顶部斜切装甲冠与发红/青信标天线
  const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 1.4, d * 0.84), darkM);
  crown.position.set(opts.shiftX || 0, h + 0.6, 0);
  crown.rotation.z = (opts.shiftX || 0) >= 0 ? 0.08 : -0.08;
  g.add(crown);
  const crownGlow = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.26, d * 0.86), neonB);
  crownGlow.position.set(opts.shiftX || 0, h + 1.35, 0);
  g.add(crownGlow);

  for (const sx of [-1, 1]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 8.5, 6), darkM);
    ant.position.set((opts.shiftX || 0) + sx * w * 0.24, h + 5.2, 0);
    g.add(ant);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), sx > 0 ? neonB : neonA);
    tip.position.set((opts.shiftX || 0) + sx * w * 0.24, h + 9.5, 0);
    g.add(tip);
  }

  // 四角贯穿全塔垂直霓虹光刃
  for (const sx of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, h1, 0.24), sx > 0 ? neonA : neonB);
    fin.position.set(sx * (w * 0.5 + 0.08), h1 * 0.5, d * 0.5 + 0.08);
    g.add(fin);
  }

  // 巨型竖排全息中文霓虹广告牌
  if (opts.holoText) {
    const panel = makeHoloKanjiPanel(opts.holoText, 3.2, 8.6, opts.holoCol || colA, opts.holoSub || 'CYBER 2099');
    panel.position.set(opts.holoSide ? opts.holoSide * (w * 0.5 + 2.0) : 0, h * 0.44, d * 0.5 + 1.2);
    g.add(panel);
  }
  return g;
}

/* 5. 滨水赛博夜市街肆（赛博拉面 / 量子茶饮 / 义体工坊） */
function buildCyberKiosk(name, accent = '#ff2a8a', sub = '#00f0ff') {
  const g = new THREE.Group();
  const darkM = mat('#141925', { roughness: 0.38, metalness: 0.62 });
  const glassM = makeHoloMat(sub, 0.34);
  const neonA = makeNeonMat(accent, 1.9);
  const neonB = makeNeonMat(sub, 1.8);

  const body = new THREE.Mesh(new RoundedBoxGeometry(10.6, 4.4, 6.0, 2, 0.12), darkM);
  body.position.y = 2.2; body.castShadow = true; g.add(body);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 2.8), glassM);
  win.position.set(0, 2.0, 3.04); g.add(win);

  const awning = new THREE.Mesh(new RoundedBoxGeometry(11.6, 0.32, 2.4, 2, 0.08), darkM);
  awning.position.set(0, 4.35, 3.8); awning.rotation.x = 0.12; g.add(awning);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(11.7, 0.14, 0.18), neonA);
  edge.position.set(0, 4.22, 4.95); g.add(edge);
  const roofBar = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.14, 6.1), neonB);
  roofBar.position.y = 4.48; g.add(roofBar);

  // 霓虹汉字店招 + 悬挑电子灯笼
  const sg = makeEraSignMesh(name, 4.8, 0.96, { bg: '#090d18', fg: accent, border: sub, glow: true });
  sg.position.set(0, 5.25, 3.4); g.add(sg);
  for (const sx of [-4.2, 4.2]) {
    const holoLan = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.68, 8), neonA);
    holoLan.position.set(sx, 3.55, 4.5); g.add(holoLan);
  }
  return g;
}

/* 6. 赛博全息发光巨型锦鲤（多节摆尾游弋在 2099 汴河半空！） */
function buildHoloKoi(mainCol = '#00f0ff', finCol = '#ff3ea5', scale = 1.0) {
  const g = new THREE.Group();
  const bodyM = makeHoloMat(mainCol, 0.62);
  const finM = makeHoloMat(finCol, 0.54);
  const coreM = makeNeonMat('#ffffff', 2.2);

  // 流线型发光头躯
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 10), bodyM);
  head.scale.set(1.85, 0.92, 0.85);
  g.add(head);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), coreM);
  core.scale.set(2.2, 0.55, 0.55);
  g.add(core);

  // 双翼全息流光胸鳍
  for (const sz of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.8, 4), finM);
    fin.rotation.x = sz * 1.15;
    fin.rotation.z = 0.55;
    fin.scale.set(0.32, 1.0, 0.85);
    fin.position.set(0.2, -0.25, sz * 1.45);
    g.add(fin);
  }

  // 多节动态摆动鱼尾
  const tailSegs = [];
  let parent = g;
  const sizes = [0.76, 0.58, 0.42, 0.28];
  for (let i = 0; i < sizes.length; i++) {
    const piv = new THREE.Group();
    piv.position.set(i === 0 ? -1.45 : -1.05, 0, 0);
    const seg = new THREE.Mesh(new THREE.SphereGeometry(sizes[i], 10, 8), bodyM);
    seg.scale.set(1.45, 0.88, 0.72);
    piv.add(seg);
    parent.add(piv);
    tailSegs.push(piv);
    parent = piv;
  }
  // 飘逸双叉全息大尾鳍
  for (const sy of [-0.65, 0.65]) {
    const caudal = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.4, 4), finM);
    caudal.rotation.z = Math.PI * 0.5 + sy * 0.35;
    caudal.scale.set(0.22, 1.0, 0.95);
    caudal.position.set(-1.55, sy * 0.9, 0);
    parent.add(caudal);
  }

  g.scale.setScalar(scale);
  g.userData.tailSegs = tailSegs;
  return g;
}

/* 7. 浮空赛博飞车 Spinner（带发光车头与拖尾光带） */
function buildHoverSpinner(accent = '#00f0ff') {
  const g = new THREE.Group();
  const bodyM = mat('#182032', { roughness: 0.25, metalness: 0.78 });
  const glowM = makeNeonMat(accent, 2.2);
  const tailM = makeNeonMat('#ff2a6d', 2.2);
  const trailM = makeHoloMat(accent, 0.42);

  const hull = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.62, 1.45, 2, 0.16), bodyM);
  g.add(hull);
  const canopy = new THREE.Mesh(new RoundedBoxGeometry(1.65, 0.44, 1.15, 2, 0.14), mat('#0a1426', { roughness: 0.12, metalness: 0.85 }));
  canopy.position.set(0.15, 0.38, 0); g.add(canopy);
  const headLight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.24), glowM);
  headLight.position.set(1.62, 0.0, 0); g.add(headLight);
  const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 1.30), tailM);
  tailLight.position.set(-1.62, 0.02, 0); g.add(tailLight);
  // 底部反重力悬浮光环
  const hoverRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 14), trailM);
  hoverRing.rotation.x = -Math.PI / 2; hoverRing.position.y = -0.34; g.add(hoverRing);
  // 拖尾流光尾迹
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 0.36), trailM);
  trail.rotation.x = -Math.PI / 2; trail.position.set(-4.5, 0.0, 0); g.add(trail);
  return g;
}

/* 8. 赛博霓虹路灯与全息微光树 */
function buildCyberLamp(side) {
  const g = new THREE.Group();
  const poleM = mat('#1b2232', { roughness: 0.34, metalness: 0.76 });
  const neonM = makeNeonMat(side < 0 ? '#00f0ff' : '#ff2a8a', 2.0);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.8, 8), poleM);
  pole.position.y = 2.9; g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.16), poleM);
  arm.position.set(0.75, 5.65, 0); arm.rotation.z = 0.22; g.add(arm);
  const tube = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 0.22), neonM);
  tube.position.set(0.8, 5.55, 0); tube.rotation.z = 0.22; g.add(tube);
  return g;
}

function buildCyberTree() {
  const g = new THREE.Group();
  const trunkM = mat('#1a2232', { roughness: 0.4, metalness: 0.6 });
  const col = pick(['#00e5ff', '#d44dff', '#ff3ea5', '#22ffc8']);
  const leafM = makeHoloMat(col, 0.45);
  const coreM = makeNeonMat(col, 1.35);

  const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.42, 8), trunkM);
  planter.position.y = 0.21; g.add(planter);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.04, 6, 16), coreM);
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.42; g.add(ring);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 2.5, 6), trunkM);
  trunk.position.y = 1.5; g.add(trunk);
  for (let i = 0; i < 3; i++) {
    const canopy = new THREE.Mesh(new THREE.OctahedronGeometry(1.18 - i * 0.22, 1), leafM);
    canopy.position.set((i - 1) * 0.35, 3.1 + i * 0.48, (i % 2 ? 0.22 : -0.18));
    g.add(canopy);
  }
  return g;
}

/* ───────── 赛博未来时代总装工厂 ───────── */
export function buildCyberpunkEra({ scene, GROUND_Y }) {
  const root = new THREE.Group();
  scene.add(root);

  const darkGroundM = mat('#101420', { roughness: 0.58, metalness: 0.32 });
  const cyberRoadM = mat('#0d121d', { roughness: 0.28, metalness: 0.42 });
  const cyberWalkM = mat('#161d2e', { roughness: 0.36, metalness: 0.48 });
  const seawallM = mat('#182032', { roughness: 0.35, metalness: 0.65 });
  const cyanNeon = makeNeonMat('#00f0ff', 1.9);
  const pinkNeon = makeNeonMat('#ff2a8a', 1.8);

  // 1. 赛博深色科技大地、反射湿沥青磁浮大道、金属霓虹驳岸 (x = 372 .. 576)
  for (const sz of [-1, 1]) {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(212, 240), darkGroundM);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(478, GROUND_Y + 0.008, sz * 128);
    ground.receiveShadow = true;
    root.add(ground);

    const road = new THREE.Mesh(new THREE.PlaneGeometry(204, 7.6), cyberRoadM);
    road.rotation.x = -Math.PI / 2;
    road.position.set(474, GROUND_Y + 0.022, sz * 13.6);
    road.receiveShadow = true;
    root.add(road);

    // 双道发光磁浮光轨车道线
    for (const lo of [-2.4, 0, 2.4]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(200, lo === 0 ? 0.16 : 0.10), lo === 0 ? pinkNeon : cyanNeon);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(474, GROUND_Y + 0.032, sz * 13.6 + lo);
      root.add(strip);
    }

    // 赛博滨水金属步道 + 连续发光蓝粉驳岸灯带
    const walk = new THREE.Mesh(new THREE.BoxGeometry(204, 0.14, 2.6), cyberWalkM);
    walk.position.set(474, GROUND_Y + 0.07, sz * 9.0);
    walk.receiveShadow = true;
    root.add(walk);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(204, 1.02, 0.78), seawallM);
    wall.position.set(474, GROUND_Y - 0.44, sz * 7.82);
    root.add(wall);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(204, 0.12, 0.16), sz < 0 ? cyanNeon : pinkNeon);
    rim.position.set(474, GROUND_Y + 0.10, sz * 7.46);
    root.add(rim);
  }

  // 2. 2099 时空霓虹光门 (x = 372) & 量子三环光桥 (x = 456)
  const portalGate = buildCyberPortalGate();
  portalGate.position.set(372, GROUND_Y, 0);
  root.add(portalGate);

  const cyberBridge = buildCyberPlasmaBridge(GROUND_Y);
  cyberBridge.position.x = 456;
  root.add(cyberBridge);

  // 3. 赛博天穹塔（x = 492, z = -34）+ 北岸与南岸巨构霓虹摩天群
  const neoPagoda = buildCyberNeoPagoda();
  neoPagoda.position.set(492, GROUND_Y, -34.0);
  root.add(neoPagoda);

  const cyberNorthTowers = [
    { x: 392, z: -36.5, w: 14.0, d: 11.0, h: 48, colA: '#00f0ff', colB: '#ff2a8a', holoText: '赛博汴京', holoSub: 'NEO BIANJING', shiftX: 0.9 },
    { x: 416, z: -38.0, w: 15.2, d: 11.8, h: 60, colA: '#ff2a8a', colB: '#ffb830', holoText: '九龙云城', holoSub: 'KOWLOON CLOUD', shiftX: -1.1 },
    { x: 440, z: -37.0, w: 13.6, d: 10.8, h: 52, colA: '#22ffc8', colB: '#00a8ff', holoText: '神经漫游', holoSub: 'NEURAL LINK', shiftX: 0.6 },
    { x: 468, z: -42.0, w: 15.0, d: 11.6, h: 66, colA: '#b84dff', colB: '#00f0ff', holoText: '零号算力', holoSub: 'ZERO CORE', shiftX: -0.8 },
    { x: 522, z: -38.5, w: 14.8, d: 11.4, h: 58, colA: '#ffb830', colB: '#ff2a8a', holoText: '义体工坊', holoSub: 'CYBERWORKS', shiftX: 1.0 },
    { x: 548, z: -37.0, w: 14.2, d: 11.0, h: 50, colA: '#00f0ff', colB: '#b84dff', holoText: '天穹数据', holoSub: 'AETHER NET', shiftX: -0.7 },
  ];
  for (const t of cyberNorthTowers) {
    const m = buildCyberMegaTower(t);
    m.position.set(t.x, GROUND_Y, t.z);
    root.add(m);
  }

  // 远景第二排赛博超塔背景群（营造深邃层叠赛博都市压迫感）
  const cyberFarTowers = [
    { x: 404, z: -62.0, w: 15.0, d: 11.5, h: 64, colA: '#00d8ff', colB: '#ff2a8a' },
    { x: 432, z: -64.0, w: 16.0, d: 12.0, h: 74, colA: '#b84dff', colB: '#00f0ff' },
    { x: 464, z: -65.0, w: 16.5, d: 12.2, h: 80, colA: '#ff2a8a', colB: '#ffb830' },
    { x: 508, z: -63.0, w: 15.5, d: 11.6, h: 72, colA: '#22ffc8', colB: '#b84dff' },
    { x: 540, z: -62.0, w: 15.0, d: 11.2, h: 62, colA: '#00f0ff', colB: '#ff2a8a' },
  ];
  for (const t of cyberFarTowers) {
    const m = buildCyberMegaTower(t);
    m.position.set(t.x, GROUND_Y, t.z);
    root.add(m);
  }

  // 高空发光玻璃连廊连接主塔（重庆赛博立体城韵味）
  for (const [bx, by, bz, len] of [[404, 24, -36.5, 16], [428, 32, -37.0, 16], [508, 28, -36.0, 22]]) {
    const skyway = new THREE.Mesh(new RoundedBoxGeometry(len, 2.2, 3.0, 2, 0.1), makeHoloMat('#00e5ff', 0.36));
    skyway.position.set(bx, GROUND_Y + by, bz);
    root.add(skyway);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 3.1), cyanNeon);
    rail.position.set(bx, GROUND_Y + by - 1.05, bz);
    root.add(rail);
  }

  // 4. 北岸与南岸滨水赛博夜市街肆（南岸低矮通透，留出开阔观江视廊）
  const kiosks = [
    { x: 396, z: -22.2, ry: 0, name: '赛博拉面', a: '#ff2a8a', s: '#00f0ff' },
    { x: 430, z: -22.2, ry: 0, name: '量子茶楼', a: '#00f0ff', s: '#ffb830' },
    { x: 526, z: -22.2, ry: 0, name: '义体诊所', a: '#b84dff', s: '#00f0ff' },
    { x: 404, z:  22.2, ry: Math.PI, name: '全息夜市', a: '#ffb830', s: '#ff2a8a' },
    { x: 484, z:  22.2, ry: Math.PI, name: '合成茶饮', a: '#22ffc8', s: '#00f0ff' },
    { x: 534, z:  22.2, ry: Math.PI, name: '霓虹电玩', a: '#ff2a8a', s: '#b84dff' },
  ];
  for (const k of kiosks) {
    const km = buildCyberKiosk(k.name, k.a, k.s);
    km.position.set(k.x, GROUND_Y, k.z);
    km.rotation.y = k.ry;
    root.add(km);
  }

  // 南岸远景两侧点缀 2 座霓虹副塔
  for (const st of [
    { x: 424, z: 42.0, w: 12.6, d: 10.2, h: 32, colA: '#00f0ff', colB: '#b84dff' },
    { x: 544, z: 42.0, w: 13.0, d: 10.4, h: 36, colA: '#ff2a8a', colB: '#00f0ff' },
  ]) {
    const tm = buildCyberMegaTower(st);
    tm.position.set(st.x, GROUND_Y, st.z);
    tm.rotation.y = Math.PI;
    root.add(tm);
  }

  // 赛博霓虹路灯 & 全息发光树
  for (const side of [-1, 1]) {
    for (let x = 384; x <= 562; x += 16) {
      if (Math.abs(x - 456) < 9) continue;
      const lp = buildCyberLamp(side);
      lp.position.set(x, GROUND_Y, side * 9.8);
      lp.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2;
      root.add(lp);
      const tr = buildCyberTree();
      tr.position.set(x + 7.5, GROUND_Y, side * 9.5);
      root.add(tr);
    }
  }

  // 5. 赛博夜间/全天候核心氛围霓虹点光（始终微亮，入夜更璀璨）
  const cyberLights = [];
  for (const [lx, ly, lz, col, base] of [
    [372, 10.0, 0, '#00f0ff', 22],
    [456, 12.0, 0, '#ff2a8a', 26],
    [492, 26.0, -24, '#00f0ff', 30],
    [418, 22.0, -22, '#ff2a8a', 24],
    [532, 20.0, -22, '#b84dff', 24],
  ]) {
    const pl = new THREE.PointLight(col, base * 0.45, 58, 1.35);
    pl.position.set(lx, ly, lz);
    pl.userData.base = base;
    root.add(pl);
    cyberLights.push(pl);
  }

  // 6. 赛博全息奇观：双尾巨型全息锦鲤凌空游弋汴河上空！
  const koiCyan = buildHoloKoi('#00f0ff', '#ff2a8a', 1.35);
  const koiGold = buildHoloKoi('#ffb830', '#00f0ff', 1.15);
  root.add(koiCyan, koiGold);

  // 7. 14 辆多高度浮空赛博飞车（Spinner）穿梭于摩天群与量子桥上空
  const spinners = [];
  const spCols = ['#00f0ff', '#ff2a8a', '#ffb830', '#b84dff', '#22ffc8'];
  for (let i = 0; i < 14; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const sp = buildHoverSpinner(spCols[i % spCols.length]);
    const y = 5.6 + (i % 5) * 4.4;
    const z = dir > 0 ? -12.5 + (i % 3) * 4.2 : 12.5 - (i % 3) * 4.2;
    const x = 376 + (i / 14) * 190;
    sp.position.set(x, y, z);
    sp.rotation.y = dir > 0 ? 0 : Math.PI;
    root.add(sp);
    spinners.push({ mesh: sp, x, y0: y, z, dir, speed: rr(11.5, 19.5), phase: i * 1.1 });
  }

  // 8. 2 艘反重力霓虹光艇贴水面疾驰
  const hoverBoats = [];
  for (let i = 0; i < 2; i++) {
    const dir = i === 0 ? 1 : -1;
    const hb = buildHoverSpinner(i === 0 ? '#00f0ff' : '#ff2a8a');
    hb.scale.set(1.5, 1.1, 1.35);
    const x = i === 0 ? 410 : 518;
    const z = i === 0 ? -2.6 : 2.6;
    hb.position.set(x, 0.52, z);
    hb.rotation.y = dir > 0 ? 0 : Math.PI;
    root.add(hb);
    hoverBoats.push({ mesh: hb, x, z, dir, speed: 6.2, phase: i * 2.4 });
  }

  // 9. 两道慢速扫天青紫全息探照光束
  const searchlights = [];
  const beamGeo = new THREE.ConeGeometry(4.8, 72, 16, 1, true);
  beamGeo.translate(0, 36, 0);
  for (const [bx, bz, col, ph] of [[416, -34, '#00f0ff', 0], [522, -34, '#ff2a8a', 2.1]]) {
    const bm = new THREE.Mesh(beamGeo, makeHoloMat(col, 0.10));
    bm.position.set(bx, GROUND_Y + 46, bz);
    root.add(bm);
    searchlights.push({ mesh: bm, ph });
  }

  function update(t, dt, nightAmt, cyberBlend) {
    // 1. 赛博天穹塔顶全息星环旋转
    if (neoPagoda.userData.haloGroup) {
      neoPagoda.userData.haloGroup.rotation.y = t * 0.55;
      neoPagoda.userData.haloGroup.rotation.z = Math.sin(t * 0.4) * 0.16;
    }

    // 2. 双尾巨型全息锦鲤绕河面优雅 ∞ 字巡游 + 多节摆尾
    const koiSpecs = [
      { m: koiCyan, cx: 468, rx: 46, rz: 14, y0: 19.5, ay: 3.4, spd: 0.24, ph: 0 },
      { m: koiGold, cx: 472, rx: 38, rz: 11, y0: 15.2, ay: 2.6, spd: -0.29, ph: 2.6 },
    ];
    for (const ks of koiSpecs) {
      const a = t * ks.spd + ks.ph;
      const nx = ks.cx + Math.cos(a) * ks.rx;
      const nz = Math.sin(a * 2) * ks.rz;
      const ny = ks.y0 + Math.sin(a * 1.5) * ks.ay;
      const dx = -Math.sin(a) * ks.rx * ks.spd;
      const dz = Math.cos(a * 2) * 2 * ks.rz * ks.spd;
      const dy = Math.cos(a * 1.5) * 1.5 * ks.ay * ks.spd;
      ks.m.position.set(nx, ny, nz);
      ks.m.rotation.y = Math.atan2(-dz, dx);
      ks.m.rotation.z = Math.atan2(dy, Math.hypot(dx, dz)) * 0.55;
      const segs = ks.m.userData.tailSegs || [];
      segs.forEach((sg, idx) => {
        sg.rotation.y = Math.sin(t * 5.2 - idx * 0.85 + ks.ph) * (0.20 + idx * 0.06);
      });
    }

    // 3. 浮空飞车与反重力光艇流畅巡航
    for (const sp of spinners) {
      sp.x += sp.dir * sp.speed * dt;
      if (sp.x > 574) sp.x = 374;
      else if (sp.x < 374) sp.x = 574;
      sp.mesh.position.set(sp.x, sp.y0 + Math.sin(t * 2.2 + sp.phase) * 0.28, sp.z);
    }
    for (const hb of hoverBoats) {
      hb.x += hb.dir * hb.speed * dt;
      if (hb.x > 562) hb.x = 380;
      else if (hb.x < 380) hb.x = 562;
      hb.mesh.position.set(hb.x, 0.52 + Math.sin(t * 3.0 + hb.phase) * 0.08, hb.z);
    }

    // 4. 探照光束与霓虹点光呼吸
    for (const sl of searchlights) {
      sl.mesh.rotation.z = Math.sin(t * 0.35 + sl.ph) * 0.38;
      sl.mesh.rotation.x = Math.cos(t * 0.28 + sl.ph) * 0.24;
    }
    const lightBoost = 0.45 + Math.max(nightAmt, cyberBlend * 0.85) * 0.85;
    for (const pl of cyberLights) {
      pl.intensity = pl.userData.base * lightBoost;
    }
  }

  return { root, update };
}
