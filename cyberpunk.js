/* 《清明上河图 · 千年汴河长卷》—— 伍 · 赛博未来（2099 重工业赛博汴京，x = 372 .. 572）
 * 彻底摒弃“现代方盒+光污染霓虹框”！采用《银翼杀手 2049 × 攻壳机动队 × 九龙叠城 × 流浪地球》写实重工科幻美学：
 *   · 2099 重工隔离龙门闸（钢桁架巨型检疫闸门 + 钠灯警示信标，取代廉价霓虹拱门）
 *   · 泰瑞尔式斜坡巨构金字塔（Tyrell Ziggurat，74m 粗野主义混凝土阶梯巨构 + 深邃斜向扶壁）
 *   · 悬空磁浮天枢塔（物理断层悬浮黑钛巨块 + 缓慢逆旋轨道星环，一眼 2099 未来感！）
 *   · 18m 重工双足机甲维修坞（钢桁架龙门脚手架 + 装甲机甲 + 间歇电焊火花）
 *   · 九龙立体叠城（不对称错层工业叠块 + 外露巨型通风管道/散热涡轮 + 双层高架空中通道 + 克制局部灯牌）
 *   · 真空磁浮透明管道列车（穿梭于巨构之间的未来高速管道胶囊列车）
 *   · 工业悬臂磁浮桥（x = 456，克制导引微光、告别刺眼激光隧，支持 F 键轻功第一人称行走）
 *   · 电影级氛围：深青灰冷雾 + 蒸汽管口白雾 + 重装巡逻浮空艇探照光锥 + 低调半透明全息数据锦鲤
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, rr, pick } from './materials.js';

/* 克制型赛博自发光材质（低 emissive，拒绝过曝泛白光污染！） */
function makeRestrainedGlow(color, intensity = 0.72) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity: intensity,
    roughness: 0.35,
    metalness: 0.2,
  });
}

function makeSubtleHolo(color, opacity = 0.32) {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/* 粗野主义暗混凝土 + 极克制暖钠/冷青稀疏窗点贴图（大面积深哑光暗面衬托电影感！） */
const _brutalFacadeCache = new Map();
function makeBrutalistFacadeMat(seedKey, accentWarm = '#e69448', accentCool = '#4aa8b8') {
  if (_brutalFacadeCache.has(seedKey)) return _brutalFacadeCache.get(seedKey);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  // 粗野主义湿冷深灰混凝土与装甲板分缝
  g.fillStyle = '#1b2026';
  g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#232a32';
  for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 256, 28);
  g.fillStyle = '#12161b';
  for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 256, 3);
  for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 3, 512);
  // 雨渍垂直水痕
  let s = seedKey * 19937 + 73;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  g.fillStyle = 'rgba(8,10,14,0.28)';
  for (let i = 0; i < 24; i++) {
    g.fillRect(r() * 250, r() * 320, 2 + r() * 4, 60 + r() * 140);
  }
  // 极克制的小尺寸室内微光窗缝（仅约 14% 亮灯，拒绝密密麻麻彩色马赛克！）
  for (let row = 0; row < 28; row++) {
    const wy = row * 18 + 7;
    for (let col = 0; col < 10; col++) {
      const p = r();
      if (p < 0.85) continue;
      const wx = col * 24 + 8;
      g.fillStyle = p > 0.94 ? accentWarm : accentCool;
      g.globalAlpha = 0.55 + r() * 0.3;
      g.fillRect(wx, wy, 10, 4);
    }
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;

  const em = document.createElement('canvas');
  em.width = 256; em.height = 512;
  const eg = em.getContext('2d');
  eg.fillStyle = '#000000';
  eg.fillRect(0, 0, 256, 512);
  s = seedKey * 19937 + 73;
  for (let i = 0; i < 24; i++) { r(); r(); r(); r(); }
  for (let row = 0; row < 28; row++) {
    const wy = row * 18 + 7;
    for (let col = 0; col < 10; col++) {
      const p = r();
      if (p < 0.85) continue;
      const wx = col * 24 + 8;
      eg.fillStyle = p > 0.94 ? accentWarm : accentCool;
      eg.globalAlpha = 0.50 + r() * 0.35;
      eg.fillRect(wx, wy, 10, 4);
    }
  }
  const emTex = new THREE.CanvasTexture(em);
  emTex.colorSpace = THREE.SRGBColorSpace;
  emTex.wrapS = emTex.wrapT = THREE.RepeatWrapping;

  const m = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: emTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.75,
    roughness: 0.72,
    metalness: 0.38,
  });
  _brutalFacadeCache.set(seedKey, m);
  return m;
}

/* 克制做旧风赛博汉字灯箱牌（实心深铁壳 + 柔和红/琥珀/青灰灯字，不过曝不泛白） */
function makeCyberSignBox(text, w, h, textCol = '#ff6b4a', vertical = true) {
  const c = document.createElement('canvas');
  c.width = vertical ? 160 : 420;
  c.height = vertical ? 440 : 128;
  const g = c.getContext('2d');
  g.fillStyle = '#14181e';
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = textCol;
  g.globalAlpha = 0.65;
  g.lineWidth = 4;
  g.strokeRect(8, 8, c.width - 16, c.height - 16);
  g.globalAlpha = 1;
  g.fillStyle = textCol;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (vertical) {
    const chars = [...text];
    const step = Math.min(82, (c.height - 48) / Math.max(1, chars.length));
    g.font = `700 ${Math.round(step * 0.72)}px "Noto Serif SC", "Microsoft YaHei", sans-serif`;
    const y0 = c.height * 0.5 - ((chars.length - 1) * step) * 0.5;
    chars.forEach((ch, i) => g.fillText(ch, c.width * 0.5, y0 + i * step));
  } else {
    g.font = '700 44px "Noto Serif SC", "Microsoft YaHei", sans-serif';
    g.fillText(text, c.width * 0.5, c.height * 0.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const faceM = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.78,
    roughness: 0.45,
    metalness: 0.25,
  });
  const bodyM = mat('#1d2229', { roughness: 0.65, metalness: 0.55 });
  const grp = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.22), [bodyM, bodyM, bodyM, bodyM, faceM, faceM]);
  grp.add(box);
  return grp;
}

/* 1. 2099 重工钢桁架检疫龙门闸（当代 → 赛博未来，粗野钢铁结构 + 暖钠警示灯，x = 372） */
function buildIndustrialPortalGantry() {
  const g = new THREE.Group();
  const steelM = mat('#2a313a', { roughness: 0.56, metalness: 0.68 });
  const rustM = mat('#4a3a30', { roughness: 0.78, metalness: 0.42 });
  const amberM = makeRestrainedGlow('#ff9238', 1.15);
  const tealM = makeRestrainedGlow('#3cc4d4', 0.95);

  for (const sz of [-1, 1]) {
    const cz = sz * 13.6;
    // 两侧倾斜重型A字钢桁架龙门柱
    for (const dz of [-4.8, 4.8]) {
      const legA = new THREE.Mesh(new THREE.BoxGeometry(0.95, 11.2, 0.85), steelM);
      legA.position.set(-0.6, 5.5, cz + dz); legA.rotation.z = -0.10; legA.castShadow = true; g.add(legA);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.95, 11.2, 0.85), steelM);
      legB.position.set( 0.6, 5.5, cz + dz); legB.rotation.z =  0.10; legB.castShadow = true; g.add(legB);
      // 底座防护墩 + 琥珀警戒灯
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 1.6), rustM);
      base.position.set(0, 0.7, cz + dz); g.add(base);
      const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.32), amberM);
      beacon.position.set(-1.1, 1.55, cz + dz); g.add(beacon);
    }
    // 顶部桁架横梁 + 检疫扫描舱
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.65, 11.8), steelM);
    beam.position.set(0, 10.9, cz); beam.castShadow = true; g.add(beam);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 11.6, 8), rustM);
    pipe.rotation.x = Math.PI / 2; pipe.position.set(0.9, 11.9, cz); g.add(pipe);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.14, 9.6), tealM);
    strip.position.set(0, 10.05, cz); g.add(strip);

    const sign = makeCyberSignBox('2099 · 第九区重工港', 5.6, 1.15, '#ff9848', false);
    sign.position.set(-1.32, 10.9, cz);
    sign.rotation.y = -Math.PI / 2;
    g.add(sign);
  }
  return g;
}

/* 2. 泰瑞尔式粗野主义巨构金字塔（Tyrell Arcology Ziggurat，梯形巨构斜坡剪影，彻底不同于现代高楼！） */
function buildArcologyPyramid(opts = {}) {
  const g = new THREE.Group();
  const baseW = opts.w ?? 36, baseD = opts.d ?? 28, H = opts.h ?? 74;
  const concreteM = makeBrutalistFacadeMat(opts.seed || 11, '#f09446', '#4aaec2');
  const darkArmor = mat('#1d232b', { roughness: 0.62, metalness: 0.54 });
  const pipeM = mat('#363f4a', { roughness: 0.55, metalness: 0.65 });
  const amberGlow = makeRestrainedGlow('#ff8c38', 0.95);

  // 5 级收分巨型梯形阶梯体（真正的巨构建筑比例！）
  const tiers = 5;
  const th = H / tiers;
  for (let i = 0; i < tiers; i++) {
    const u0 = i / tiers, u1 = (i + 1) / tiers;
    const w0 = baseW * (1 - u0 * 0.62), d0 = baseD * (1 - u0 * 0.62);
    const w1 = baseW * (1 - u1 * 0.62), d1 = baseD * (1 - u1 * 0.62);
    // 梯形斜壁主体（用 4 边截棱台旋转 45° + 缩放精准构造矩形斜坡金字塔！）
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.707 * (w1 / w0), 0.707, th + 0.12, 4), concreteM);
    seg.rotation.y = Math.PI / 4;
    seg.scale.set(w0, 1, d0);
    seg.position.y = u0 * H + th * 0.5;
    seg.castShadow = i < 3; seg.receiveShadow = true;
    g.add(seg);

    // 每层退台重型工业围堰与隐约暖橘泄压灯缝
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(w1 + 0.8, 0.75, d1 + 0.8), darkArmor);
    ledge.position.y = u1 * H;
    g.add(ledge);
    if (i === 1 || i === 3) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(w1 * 0.55, 0.22, d1 + 0.95), amberGlow);
      vent.position.y = u1 * H - 0.18;
      g.add(vent);
    }
  }

  // 四角巨型斜向粗野扶壁（Buttress）+ 外露巨型冷却管道
  for (const sx of [-1, 1]) {
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(2.8, H * 0.88, 5.2), darkArmor);
    buttress.position.set(sx * baseW * 0.34, H * 0.42, baseD * 0.18);
    buttress.rotation.z = sx * 0.24;
    buttress.castShadow = true;
    g.add(buttress);
    const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, H * 0.72, 8), pipeM);
    conduit.position.set(sx * baseW * 0.24, H * 0.36, baseD * 0.38);
    conduit.rotation.z = sx * 0.24;
    g.add(conduit);
  }

  // 顶部停机坪阵列与红色航空警示信标
  const topW = baseW * 0.38, topD = baseD * 0.38;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(topW + 1.4, 0.9, topD + 1.4), darkArmor);
  pad.position.y = H + 0.45; g.add(pad);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.48, 12.0, 8), pipeM);
  mast.position.set(0, H + 6.5, 0); g.add(mast);
  const redTip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), makeRestrainedGlow('#ff3b3b', 1.4));
  redTip.position.set(0, H + 12.6, 0); g.add(redTip);

  const sign = makeCyberSignBox('泰瑞尔生态巨构', 2.8, 8.2, '#ff8e42', true);
  sign.position.set(baseW * 0.16, 26.0, baseD * 0.38);
  g.add(sign);
  return g;
}

/* 3. 悬空磁浮天枢塔（物理断层悬浮黑钛巨块 + 缓慢旋转轨道巨环 —— 一眼 2099 科幻奇观！） */
function buildLevitatingOrbitalTower() {
  const g = new THREE.Group();
  const titaniumM = mat('#1d242e', { roughness: 0.44, metalness: 0.72 });
  const facadeM = makeBrutalistFacadeMat(23, '#52c4d8', '#ff8e42');
  const coreGlow = makeRestrainedGlow('#3ecae0', 1.05);
  const amberGlow = makeRestrainedGlow('#ff8c38', 0.95);

  // 底部重型三足斜撑基座（类似太空电梯锚定站）
  const baseHub = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 9.6, 12.0, 6), titaniumM);
  baseHub.position.y = 6.0; baseHub.castShadow = true; g.add(baseHub);
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(2.4, 18.0, 3.6), titaniumM);
    strut.position.set(Math.cos(ang) * 9.5, 8.0, Math.sin(ang) * 9.5);
    strut.rotation.y = -ang;
    strut.rotation.z = 0.34;
    strut.castShadow = true;
    g.add(strut);
  }

  // 细长暗青磁浮光束核心柱（贯穿断层，克制微光）
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 58.0, 12), makeSubtleHolo('#42d4e8', 0.38));
  beam.position.y = 39.0; g.add(beam);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 62.0, 8), coreGlow);
  spine.position.y = 41.0; g.add(spine);

  // 三段物理断层、彼此之间留出 3.5m 真实悬空缝隙的六角黑钛浮空舱块！（由动画缓慢上下微浮）
  const floatBlocks = [];
  const specs = [
    { y: 20.5, r: 6.4, h: 9.5 },
    { y: 35.5, r: 5.5, h: 10.5 },
    { y: 51.0, r: 4.6, h: 9.5 },
  ];
  for (let i = 0; i < specs.length; i++) {
    const sp = specs[i];
    const blk = new THREE.Group();
    blk.position.y = sp.y;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.92, sp.r, sp.h, 6), facadeM);
    body.castShadow = true; blk.add(body);
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 1.04, sp.r * 0.96, 1.1, 6), titaniumM);
    capTop.position.y = sp.h * 0.5; blk.add(capTop);
    const capBot = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 1.02, sp.r * 0.85, 1.1, 6), titaniumM);
    capBot.position.y = -sp.h * 0.5; blk.add(capBot);
    // 底部磁浮引擎微光环
    const ring = new THREE.Mesh(new THREE.TorusGeometry(sp.r * 0.72, 0.14, 6, 18), i === 1 ? amberGlow : coreGlow);
    ring.rotation.x = Math.PI / 2; ring.position.y = -sp.h * 0.5 - 0.55; blk.add(ring);
    g.add(blk);
    floatBlocks.push({ mesh: blk, y0: sp.y, ph: i * 1.9 });
  }

  // 两道倾斜缓慢逆旋的暗黑钛合金轨道巨环（非刺眼荧光棒，而是带机械装甲块与局部微光点的巨型圆环！）
  const ringA = new THREE.Group();
  ringA.position.y = 36.0;
  const rMeshA = new THREE.Mesh(new THREE.TorusGeometry(13.2, 0.55, 8, 36), titaniumM);
  rMeshA.rotation.x = Math.PI * 0.36;
  const rGlowA = new THREE.Mesh(new THREE.TorusGeometry(12.7, 0.10, 6, 36), coreGlow);
  rGlowA.rotation.x = Math.PI * 0.36;
  ringA.add(rMeshA, rGlowA);
  g.add(ringA);

  const ringB = new THREE.Group();
  ringB.position.y = 48.0;
  const rMeshB = new THREE.Mesh(new THREE.TorusGeometry(10.2, 0.42, 8, 32), titaniumM);
  rMeshB.rotation.x = -Math.PI * 0.34;
  ringB.add(rMeshB);
  g.add(ringB);

  const sign = makeCyberSignBox('天枢磁浮塔', 2.6, 7.6, '#48d6e8', true);
  sign.position.set(0, 12.0, 8.6);
  g.add(sign);

  g.userData = { floatBlocks, ringA, ringB };
  return g;
}

/* 4. 18m 重工双足机甲维修坞（钢桁架维修龙门 + 重装双足机甲 + 电焊火花！一眼辨认未来世界） */
function buildMechaRepairBay() {
  const g = new THREE.Group();
  const steelM = mat('#2c333c', { roughness: 0.62, metalness: 0.65 });
  const hazardM = mat('#c88628', { roughness: 0.68, metalness: 0.25 });
  const armorM = mat('#3e4a56', { roughness: 0.48, metalness: 0.58 });
  const darkJoint = mat('#1c2026', { roughness: 0.55, metalness: 0.72 });
  const visorM = makeRestrainedGlow('#ff6830', 1.35);

  // 维修坞底座与重型龙门脚手架
  const pad = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.8, 12.0), steelM);
  pad.position.y = 0.4; pad.receiveShadow = true; g.add(pad);
  for (const sx of [-6.8, 6.8]) {
    for (const sz of [-4.6, 4.6]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 20.5, 0.65), steelM);
      col.position.set(sx, 10.5, sz); col.castShadow = true; g.add(col);
    }
    // 维修工作栈桥
    for (const py of [6.5, 13.0]) {
      const plat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 9.6), steelM);
      plat.position.set(sx * 0.82, py, 0); g.add(plat);
    }
  }
  const crane = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.2, 2.2), hazardM);
  crane.position.set(0, 20.6, 0); crane.castShadow = true; g.add(crane);

  // 18 米重装工业机甲（双腿 + 厚重装甲躯干 + 炮台双肩 + 单眼红光护目镜 + 机械臂）
  const mech = new THREE.Group();
  mech.position.set(0, 0.8, 0);
  g.add(mech);
  for (const sx of [-2.0, 2.0]) {
    const foot = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.2, 3.6, 2, 0.14), darkJoint);
    foot.position.set(sx, 0.6, 0.3); mech.add(foot);
    const shin = new THREE.Mesh(new RoundedBoxGeometry(1.9, 5.2, 2.2, 2, 0.16), armorM);
    shin.position.set(sx, 3.6, 0); shin.castShadow = true; mech.add(shin);
    const knee = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 2.2, 10), hazardM);
    knee.rotation.z = Math.PI / 2; knee.position.set(sx, 6.4, 0.3); mech.add(knee);
    const thigh = new THREE.Mesh(new RoundedBoxGeometry(2.0, 3.8, 2.2, 2, 0.16), darkJoint);
    thigh.position.set(sx, 8.2, 0); mech.add(thigh);
  }
  const pelvis = new THREE.Mesh(new RoundedBoxGeometry(5.8, 1.8, 3.2, 2, 0.16), darkJoint);
  pelvis.position.y = 10.2; mech.add(pelvis);
  const chest = new THREE.Mesh(new RoundedBoxGeometry(6.8, 5.0, 4.4, 2, 0.22), armorM);
  chest.position.y = 13.4; chest.castShadow = true; mech.add(chest);
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 0.5), hazardM);
  chestPlate.position.set(0, 13.6, 2.25); mech.add(chestPlate);
  // 头部与橙红单眼扫描器
  const head = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.8, 2.4, 2, 0.16), armorM);
  head.position.set(0, 16.8, 0.2); mech.add(head);
  const eye = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.42, 0.24), visorM);
  eye.position.set(0, 16.85, 1.38); mech.add(eye);
  // 双肩重甲与巨型工业机械臂
  for (const sx of [-1, 1]) {
    const sh = new THREE.Mesh(new RoundedBoxGeometry(2.8, 2.6, 3.2, 2, 0.2), hazardM);
    sh.position.set(sx * 4.7, 14.8, 0); sh.castShadow = true; mech.add(sh);
    const arm = new THREE.Mesh(new RoundedBoxGeometry(1.65, 5.8, 1.8, 2, 0.16), armorM);
    arm.position.set(sx * 4.9, 10.8, 0.3); arm.rotation.x = -0.18; mech.add(arm);
  }

  // 维修电焊火花点光（周期闪烁）
  const weldLight = new THREE.PointLight('#88e0ff', 0, 16, 1.6);
  weldLight.position.set(3.2, 13.8, 2.8);
  g.add(weldLight);
  const weldCore = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), makeRestrainedGlow('#c8f4ff', 2.2));
  weldCore.position.copy(weldLight.position);
  g.add(weldCore);

  const sign = makeCyberSignBox('重工机甲整备坞 · 04', 5.4, 1.0, '#ff9848', false);
  sign.position.set(0, 19.2, 4.9); g.add(sign);
  g.userData = { weldLight, weldCore, head };
  return g;
}

/* 5. 九龙立体工业叠城（错层悬挑叠块 + 外露排风管道 + 旋转巨型散热涡轮 + 克制中式灯箱） */
function buildKowloonMegaStack(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? 16, d = opts.d ?? 12, h = opts.h ?? 46;
  const facadeM = makeBrutalistFacadeMat(opts.seed || 31, '#f09446', '#46a8bc');
  const darkSteel = mat('#20262e', { roughness: 0.64, metalness: 0.58 });
  const pipeM = mat('#3c444e', { roughness: 0.58, metalness: 0.62 });
  const rustM = mat('#523f34', { roughness: 0.78, metalness: 0.35 });

  // 三段错位、宽窄不一的工业混凝土叠层模块（打破呆板现代长方体！）
  const segs = [
    { x: 0,    y: h * 0.20, bw: w,        bh: h * 0.40, bd: d },
    { x: opts.shift || 2.4, y: h * 0.54, bw: w * 0.84, bh: h * 0.30, bd: d * 1.12 },
    { x: -(opts.shift || 2.4) * 0.6, y: h * 0.84, bw: w * 0.68, bh: h * 0.32, bd: d * 0.86 },
  ];
  for (const s of segs) {
    const blk = new THREE.Mesh(new THREE.BoxGeometry(s.bw, s.bh, s.bd), facadeM);
    blk.position.set(s.x, s.y, 0); blk.castShadow = true; blk.receiveShadow = true; g.add(blk);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(s.bw + 0.5, 0.55, s.bd + 0.5), darkSteel);
    frame.position.set(s.x, s.y + s.bh * 0.5, 0); g.add(frame);
  }

  // 外露粗大工业烟囱/排风管道 + 建筑腰部散热涡轮风扇
  for (const sx of [-1, 1]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, h * 0.82, 8), sx > 0 ? pipeM : rustM);
    pipe.position.set(sx * (w * 0.46), h * 0.42, d * 0.48);
    g.add(pipe);
  }
  // 旋转大型排风涡轮
  const fanHousing = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.8, 12), darkSteel);
  fanHousing.rotation.x = Math.PI / 2;
  fanHousing.position.set(0, h * 0.54, d * 0.58);
  g.add(fanHousing);
  const fanBlades = new THREE.Group();
  fanBlades.position.set(0, h * 0.54, d * 0.61);
  for (let b = 0; b < 4; b++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.42, 0.12), pipeM);
    bl.rotation.z = (b / 4) * Math.PI;
    fanBlades.add(bl);
  }
  g.add(fanBlades);

  // 屋顶巨型雷达锅与工业水塔
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 0.5, 1.4, 12, 1, true), pipeM);
  dish.position.set(2.0, h + 2.2, 0); dish.rotation.x = 0.45; g.add(dish);

  if (opts.signText) {
    const sb = makeCyberSignBox(opts.signText, 2.2, 6.8, opts.signCol || '#ff6848', true);
    sb.position.set((opts.signSide || 1) * (w * 0.5 + 1.4), h * 0.42, d * 0.36);
    g.add(sb);
  }
  g.userData.fanBlades = fanBlades;
  return g;
}

/* 6. 滨水重工棚屋夜市（钢制雨棚 + 外露空调机/管道 + 温暖街市灯箱，九龙城寨烟火气！） */
function buildCyberStreetStall(name, signCol = '#ff7248') {
  const g = new THREE.Group();
  const darkM = mat('#222830', { roughness: 0.72, metalness: 0.48 });
  const awningM = mat('#363e48', { roughness: 0.68, metalness: 0.42 });
  const warmWin = makeRestrainedGlow('#e6a45c', 0.62);

  const body = new THREE.Mesh(new THREE.BoxGeometry(10.8, 4.4, 6.0), darkM);
  body.position.y = 2.2; body.castShadow = true; g.add(body);
  // 温暖半遮挡门面橱窗（与冷灰外部形成银翼杀手式冷暖对比）
  const win = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 2.2), warmWin);
  win.position.set(0, 1.7, 3.04); g.add(win);
  // 卷闸门条纹与外挂冷气箱
  const awning = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.24, 2.4), awningM);
  awning.position.set(0, 3.6, 3.8); awning.rotation.x = 0.22; g.add(awning);
  const ac = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.8), mat('#4a525c'));
  ac.position.set(-4.2, 4.85, 1.8); g.add(ac);

  const sg = makeCyberSignBox(name, 4.4, 0.92, signCol, false);
  sg.position.set(0, 4.75, 3.35); g.add(sg);
  return g;
}

/* 7. 工业悬臂磁浮桥（x = 456，deck top = GROUND_Y + 1.84，告别刺眼激光拱！重工黑钛斜拉桁架+克制琥珀/青灰导引灯） */
function buildCyberCantileverBridge(baseY = 0.48) {
  const g = new THREE.Group();
  const span = 19.6, wid = 6.2;
  const darkSteel = mat('#20262e', { roughness: 0.56, metalness: 0.68 });
  const deckM = mat('#252b34', { roughness: 0.52, metalness: 0.42 });
  const hazardM = mat('#c88628', { roughness: 0.62, metalness: 0.28 });
  const amberGuide = makeRestrainedGlow('#ff923c', 0.88);
  const tealGuide = makeRestrainedGlow('#3cb8cc', 0.82);

  const deck = new THREE.Mesh(new RoundedBoxGeometry(wid, 0.52, span + 0.8, 2, 0.08), deckM);
  deck.position.y = baseY + 1.58;
  deck.castShadow = deck.receiveShadow = true;
  g.add(deck);

  // 克制的嵌入式路面微光导引虚线（无大面积泛白光污染）
  for (let z = -8.5; z <= 8.5; z += 2.8) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 1.2), amberGuide);
    dash.position.set(0, baseY + 1.85, z); g.add(dash);
  }
  for (const sz of [-1, 1]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.28, 2.8), deckM);
    ramp.position.set(0, baseY + 0.78, sz * (span * 0.5 + 1.35));
    ramp.rotation.x = sz * 0.54;
    g.add(ramp);
  }

  // 两侧粗野工业装甲护栏 + 重型倾斜悬臂钢塔（外展 Y 字机甲桥塔！）
  for (const sx of [-1, 1]) {
    const rx = sx * (wid * 0.5 - 0.16);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.92, span), darkSteel);
    rail.position.set(rx, baseY + 2.24, 0); g.add(rail);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, span), tealGuide);
    strip.position.set(rx - sx * 0.12, baseY + 2.52, 0); g.add(strip);

    // 两侧巨型前倾科幻悬臂桥塔（像星舰发射架一样向外倾斜张开！）
    for (const sz of [-1, 1]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.95, 13.8, 1.25), darkSteel);
      pylon.position.set(sx * 3.85, baseY + 7.2, sz * 6.8);
      pylon.rotation.z = sx * -0.18;
      pylon.rotation.x = sz * -0.14;
      pylon.castShadow = true;
      g.add(pylon);
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.45, 1.32), hazardM);
      band.position.set(sx * 4.0, baseY + 11.2, sz * 6.4);
      g.add(band);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), amberGuide);
      tip.position.set(sx * 5.05, baseY + 13.8, sz * 5.8);
      g.add(tip);
    }
    // 顶部纵向重钢桁架联系梁
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 12.2), darkSteel);
    tie.position.set(sx * 4.85, baseY + 13.4, 0); g.add(tie);
  }
  return g;
}

/* 8. 真空透明管道磁浮高架列车（在 2099 巨构峡谷半空无声疾驰，与机甲维修坞与塔楼零穿模！） */
function buildMaglevTubeSystem(GROUND_Y) {
  const g = new THREE.Group();
  const y = GROUND_Y + 22.5, z = -31.2;
  const steelM = mat('#262d36', { roughness: 0.55, metalness: 0.68 });
  const glassTubeM = new THREE.MeshPhysicalMaterial({
    color: '#9ad8e8', transparent: true, opacity: 0.22, roughness: 0.18, metalness: 0.1, depthWrite: false,
  });
  const trackGlow = makeRestrainedGlow('#48c8dc', 0.85);

  // 横跨 374..568 的透明真空管道 + 支撑巨柱 + 定期加强钢环
  const len = 196;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, len, 14, 1, true), glassTubeM);
  tube.rotation.z = Math.PI / 2;
  tube.position.set(471, y, z);
  g.add(tube);

  const bed = new THREE.Mesh(new THREE.BoxGeometry(len, 0.45, 2.2), steelM);
  bed.position.set(471, y - 1.65, z); g.add(bed);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.10, 0.42), trackGlow);
  rail.position.set(471, y - 1.38, z); g.add(rail);

  for (let x = 382; x <= 562; x += 18) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.16, 6, 16), steelM);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(x, y, z); g.add(ring);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 21.2, 1.4), steelM);
    pier.position.set(x, GROUND_Y + 10.6, z); g.add(pier);
  }

  // 流线胶囊磁浮列车（银黑装甲 + 暖白窗带）
  const train = new THREE.Group();
  train.position.set(420, y - 0.35, z);
  const carM = mat('#c8d2dc', { roughness: 0.28, metalness: 0.62 });
  const winGlow = makeRestrainedGlow('#ffdfb0', 0.95);
  for (let i = 0; i < 4; i++) {
    const pod = new THREE.Mesh(new RoundedBoxGeometry(6.8, 1.9, 1.9, 2, 0.42), carM);
    pod.position.x = -i * 7.2; train.add(pod);
    const ws = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 1.98), winGlow);
    ws.position.set(-i * 7.2, 0.22, 0); train.add(ws);
  }
  const headGlow = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), trackGlow);
  headGlow.position.set(3.45, -0.1, 0); train.add(headGlow);
  g.add(train);

  g.userData.train = train;
  return g;
}

/* 9. 银翼杀手式重装巡逻浮空车 Spinner（带厚重装甲轮廓与向下柔和探照光锥） */
function buildHeavySpinner(hasSpotlight = false) {
  const g = new THREE.Group();
  const hullM = mat('#242b35', { roughness: 0.38, metalness: 0.72 });
  const headM = makeRestrainedGlow('#d8f4ff', 1.15);
  const tailM = makeRestrainedGlow('#ff4838', 1.15);
  const thrM = makeRestrainedGlow('#48c8dc', 0.95);

  const body = new THREE.Mesh(new RoundedBoxGeometry(3.6, 0.72, 1.65, 2, 0.16), hullM);
  g.add(body);
  // 前置双翼轮罩（经典银翼杀手 Spinner 剪影！）
  for (const sz of [-0.92, 0.92]) {
    const pod = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.56, 0.45, 2, 0.1), hullM);
    pod.position.set(0.95, -0.08, sz); g.add(pod);
  }
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.8, 0.48, 1.25, 2, 0.14), mat('#111822', { roughness: 0.15, metalness: 0.8 }));
  cab.position.set(-0.1, 0.46, 0); g.add(cab);
  const hl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.2), headM);
  hl.position.set(1.82, 0.0, 0); g.add(hl);
  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.3), tailM);
  tl.position.set(-1.82, 0.04, 0); g.add(tl);
  const thr = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.48, 12), makeSubtleHolo('#48c8dc', 0.35));
  thr.rotation.x = -Math.PI / 2; thr.position.y = -0.38; g.add(thr);

  if (hasSpotlight) {
    const coneGeo = new THREE.ConeGeometry(3.8, 18, 14, 1, true);
    coneGeo.translate(0, -9, 0);
    const cone = new THREE.Mesh(coneGeo, makeSubtleHolo('#9cdce8', 0.09));
    cone.position.set(0.8, -0.3, 0);
    cone.rotation.z = 0.25;
    g.add(cone);
  }
  return g;
}

/* 10. 低调优雅的全息数据锦鲤（半透明线框青金质感，绝非刺眼白团！） */
function buildHoloDataKoi(col = '#42cce0', scale = 1.1) {
  const g = new THREE.Group();
  const bodyM = makeSubtleHolo(col, 0.28);
  const wireM = new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.42 });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.92, 10, 8), bodyM);
  head.scale.set(1.9, 0.85, 0.78); g.add(head);
  const headW = new THREE.Mesh(new THREE.SphereGeometry(0.94, 8, 6), wireM);
  headW.scale.set(1.9, 0.85, 0.78); g.add(headW);

  for (const sz of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.4, 4), bodyM);
    fin.rotation.x = sz * 1.18; fin.rotation.z = 0.55; fin.scale.set(0.25, 1.0, 0.8);
    fin.position.set(0.15, -0.22, sz * 1.3); g.add(fin);
  }
  const tailSegs = [];
  let parent = g;
  for (const sz of [0.72, 0.54, 0.38]) {
    const piv = new THREE.Group();
    piv.position.set(-1.18, 0, 0);
    const seg = new THREE.Mesh(new THREE.SphereGeometry(sz, 8, 6), bodyM);
    seg.scale.set(1.4, 0.82, 0.68); piv.add(seg);
    const segW = new THREE.Mesh(new THREE.SphereGeometry(sz + 0.02, 6, 5), wireM);
    segW.scale.set(1.4, 0.82, 0.68); piv.add(segW);
    parent.add(piv); tailSegs.push(piv); parent = piv;
  }
  for (const sy of [-0.6, 0.6]) {
    const caudal = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.0, 4), bodyM);
    caudal.rotation.z = Math.PI * 0.5 + sy * 0.35; caudal.scale.set(0.18, 1.0, 0.9);
    caudal.position.set(-1.35, sy * 0.82, 0); parent.add(caudal);
  }
  g.scale.setScalar(scale);
  g.userData.tailSegs = tailSegs;
  return g;
}

/* 11. 重工路灯 & 蒸汽排气管（取代廉价发光糖果树！） */
function buildIndustrialLamp(side) {
  const g = new THREE.Group();
  const poleM = mat('#2a313a', { roughness: 0.6, metalness: 0.68 });
  const sodiumM = makeRestrainedGlow('#ffaa54', 1.15);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 6.2, 8), poleM);
  pole.position.y = 3.1; g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.16, 0.20), poleM);
  arm.position.set(0.85, 6.0, 0); arm.rotation.z = 0.16; g.add(arm);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.32), sodiumM);
  lamp.position.set(1.35, 5.98, 0); g.add(lamp);
  return g;
}

/* ───────── 赛博未来时代总装工厂 ───────── */
export function buildCyberpunkEra({ scene, GROUND_Y }) {
  const root = new THREE.Group();
  scene.add(root);

  const darkConcreteM = mat('#1a1f26', { roughness: 0.78, metalness: 0.22 });
  const wetAsphaltM = mat('#141820', { roughness: 0.32, metalness: 0.38 });
  const dockWalkM = mat('#242a33', { roughness: 0.62, metalness: 0.35 });
  const seawallM = mat('#222830', { roughness: 0.68, metalness: 0.52 });
  const hazardStripeM = mat('#b87c24', { roughness: 0.65 });
  const subtleTeal = makeRestrainedGlow('#3aa8bc', 0.68);

  // 1. 粗野重工暗混凝土大地、雨湿深色沥青大道、钢板防撞码头（零廉价荧光地板！）
  for (const sz of [-1, 1]) {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(212, 240), darkConcreteM);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(478, GROUND_Y + 0.008, sz * 128);
    ground.receiveShadow = true;
    root.add(ground);

    const road = new THREE.Mesh(new THREE.PlaneGeometry(204, 7.6), wetAsphaltM);
    road.rotation.x = -Math.PI / 2;
    road.position.set(474, GROUND_Y + 0.022, sz * 13.6);
    road.receiveShadow = true;
    root.add(road);

    // 暗黄工业车道虚线（写实路面，告别刺眼粉红激光地面！）
    for (let x = 378; x <= 570; x += 6.5) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.16), hazardStripeM);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, GROUND_Y + 0.030, sz * 13.6);
      root.add(dash);
    }

    const walk = new THREE.Mesh(new THREE.BoxGeometry(204, 0.16, 2.8), dockWalkM);
    walk.position.set(474, GROUND_Y + 0.08, sz * 9.0);
    walk.receiveShadow = true;
    root.add(walk);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(204, 1.04, 0.86), seawallM);
    wall.position.set(474, GROUND_Y - 0.44, sz * 7.82);
    root.add(wall);
    // 极细贴岸暗青水位引导线（克制不刺眼）
    const waterline = new THREE.Mesh(new THREE.BoxGeometry(204, 0.07, 0.08), subtleTeal);
    waterline.position.set(474, GROUND_Y + 0.08, sz * 7.40);
    root.add(waterline);
  }

  // 2. 2099 重工钢桁架检疫龙门闸 (x = 372) & 工业悬臂磁浮桥 (x = 456)
  const portalGate = buildIndustrialPortalGantry();
  portalGate.position.set(372, GROUND_Y, 0);
  root.add(portalGate);

  const cyberBridge = buildCyberCantileverBridge(GROUND_Y);
  cyberBridge.position.x = 456;
  root.add(cyberBridge);

  // 3. 三大标志性未来科幻巨构：
  //    ① 泰瑞尔式 74m 粗野金字塔巨构 (x = 416, z = -46)
  //    ② 悬空磁浮天枢塔 (x = 492, z = -40)
  //    ③ 18m 重工机甲整备维修坞 (x = 534, z = -26)
  const pyramid = buildArcologyPyramid({ w: 36, d: 28, h: 74, seed: 11 });
  pyramid.position.set(416, GROUND_Y, -48.0);
  root.add(pyramid);

  const orbitalTower = buildLevitatingOrbitalTower();
  orbitalTower.position.set(492, GROUND_Y, -40.0);
  root.add(orbitalTower);

  const mechaBay = buildMechaRepairBay();
  mechaBay.position.set(534, GROUND_Y, -23.6);
  root.add(mechaBay);

  // 4. 九龙立体工业叠城群（错层不对称体量 + 旋转排风涡轮 + 克制中式灯箱）
  const fans = [];
  const stacks = [
    { x: 386, z: -38.0, w: 14.5, d: 11.5, h: 42, shift:  2.2, seed: 31, signText: '赛博汴京', signCol: '#ff6e42', signSide: 1 },
    { x: 454, z: -42.0, w: 16.5, d: 12.2, h: 54, shift: -2.6, seed: 37, signText: '九龙叠城', signCol: '#48c8dc', signSide: -1 },
    { x: 560, z: -42.0, w: 16.0, d: 12.0, h: 52, shift:  2.4, seed: 41, signText: '义体整备', signCol: '#ff9642', signSide: -1 },
    // 远景第二排巨构暗影剪影
    { x: 444, z: -68.0, w: 20.0, d: 14.0, h: 76, shift:  3.0, seed: 47 },
    { x: 526, z: -66.0, w: 22.0, d: 14.5, h: 70, shift: -2.8, seed: 53 },
    // 南岸两侧工业叠块（留出宽阔观江视廊）
    { x: 410, z:  44.0, w: 15.0, d: 11.5, h: 32, shift: -2.0, seed: 59, ry: Math.PI },
    { x: 546, z:  44.0, w: 16.0, d: 11.8, h: 38, shift:  2.2, seed: 61, ry: Math.PI },
  ];
  for (const s of stacks) {
    const st = buildKowloonMegaStack(s);
    st.position.set(s.x, GROUND_Y, s.z);
    if (s.ry) st.rotation.y = s.ry;
    root.add(st);
    if (st.userData.fanBlades) fans.push(st.userData.fanBlades);
  }

  // 5. 真空透明管道磁浮高架列车系统 (y = 16.5m, z = -26.5)
  const maglevSys = buildMaglevTubeSystem(GROUND_Y);
  root.add(maglevSys);

  // 6. 滨水重工棚屋夜市（温暖炉火窗光与冷灰钢铁的电影感对比）
  const stalls = [
    { x: 394, z: -22.2, ry: 0, name: '合成拉面 · 24H', col: '#ff7a42' },
    { x: 432, z: -22.2, ry: 0, name: '义体维修站',     col: '#4ec6d8' },
    { x: 486, z: -22.2, ry: 0, name: '量子茶室',       col: '#f2a84b' },
    { x: 404, z:  22.2, ry: Math.PI, name: '九龙夜市',   col: '#ff6e48' },
    { x: 484, z:  22.2, ry: Math.PI, name: '神经酒馆',   col: '#48c8dc' },
    { x: 532, z:  22.2, ry: Math.PI, name: '黑市零件',   col: '#ff9442' },
  ];
  for (const k of stalls) {
    const km = buildCyberStreetStall(k.name, k.col);
    km.position.set(k.x, GROUND_Y, k.z);
    km.rotation.y = k.ry;
    root.add(km);
  }

  // 重工钠光路灯 + 码头蒸汽排气管（取代廉价彩色发光树！）
  const steamTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(185,205,220,0.34)'); gr.addColorStop(1, 'rgba(185,205,220,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const steams = [];
  for (const side of [-1, 1]) {
    for (let x = 384; x <= 562; x += 18) {
      if (Math.abs(x - 456) < 10) continue;
      const lp = buildIndustrialLamp(side);
      lp.position.set(x, GROUND_Y, side * 9.8);
      lp.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2;
      root.add(lp);
      // 蒸汽排气柱 + 缓缓升腾白雾
      if (x % 36 === 24 || x % 36 === 6) {
        const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.3, 8), mat('#323a44'));
        vent.position.set(x + 7, GROUND_Y + 0.65, side * 9.4); root.add(vent);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.3, depthWrite: false }));
        sp.position.set(x + 7, GROUND_Y + 1.8, side * 9.4);
        root.add(sp);
        steams.push({ sp, x0: x + 7, z0: side * 9.4, ph: (x * 0.13) % 1 });
      }
    }
  }

  // 7. 克制型暖琥珀 / 冷钢青局部氛围点光（大暗面+小亮区电影质感）
  const cyberLights = [];
  for (const [lx, ly, lz, col, base] of [
    [372, 9.5, 0, '#ff9848', 14],
    [416, 22.0, -32, '#ff8e42', 18],
    [456, 10.5, 0, '#48c4d8', 14],
    [492, 34.0, -32, '#48c8dc', 20],
    [534, 14.0, -22, '#ff9648', 16],
  ]) {
    const pl = new THREE.PointLight(col, base * 0.4, 52, 1.45);
    pl.position.set(lx, ly, lz);
    pl.userData.base = base;
    root.add(pl);
    cyberLights.push(pl);
  }

  // 8. 低调优雅的全息数据锦鲤（半透明线框质感）
  const koiCyan = buildHoloDataKoi('#48cce0', 1.25);
  const koiAmber = buildHoloDataKoi('#f09c4a', 1.05);
  root.add(koiCyan, koiAmber);

  // 9. 12 辆重装巡逻浮空车 Spinner（其中 4 辆带柔和向下探照光锥！）
  const spinners = [];
  for (let i = 0; i < 12; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const sp = buildHeavySpinner(i % 3 === 0);
    const y = 6.2 + (i % 4) * 5.6;
    const z = dir > 0 ? -13.0 + (i % 3) * 4.5 : 13.0 - (i % 3) * 4.5;
    const x = 376 + (i / 12) * 190;
    sp.position.set(x, y, z);
    sp.rotation.y = dir > 0 ? 0 : Math.PI;
    root.add(sp);
    spinners.push({ mesh: sp, x, y0: y, z, dir, speed: rr(9.0, 15.5), phase: i * 1.1 });
  }

  // 10. 2 艘重工反重力运输光艇
  const hoverBoats = [];
  for (let i = 0; i < 2; i++) {
    const dir = i === 0 ? 1 : -1;
    const hb = buildHeavySpinner(false);
    hb.scale.set(1.55, 1.1, 1.35);
    const x = i === 0 ? 412 : 518;
    const z = i === 0 ? -2.6 : 2.6;
    hb.position.set(x, 0.50, z);
    hb.rotation.y = dir > 0 ? 0 : Math.PI;
    root.add(hb);
    hoverBoats.push({ mesh: hb, x, z, dir, speed: 5.5, phase: i * 2.4 });
  }

  function update(t, dt, nightAmt, cyberBlend) {
    // 1. 悬空磁浮天枢塔：断层浮空块微浮 + 轨道双环慢速逆旋
    if (orbitalTower.userData.floatBlocks) {
      for (const fb of orbitalTower.userData.floatBlocks) {
        fb.mesh.position.y = fb.y0 + Math.sin(t * 0.9 + fb.ph) * 0.42;
      }
      orbitalTower.userData.ringA.rotation.y = t * 0.34;
      orbitalTower.userData.ringB.rotation.y = -t * 0.48;
    }

    // 2. 重工机甲：头部缓慢巡视 + 间歇蓝白电焊火花
    if (mechaBay.userData.weldLight) {
      mechaBay.userData.head.rotation.y = Math.sin(t * 0.45) * 0.28;
      const burst = Math.sin(t * 1.9) > 0.55 && Math.sin(t * 37.0) > 0.1;
      mechaBay.userData.weldLight.intensity = burst ? 18 : 0;
      mechaBay.userData.weldCore.visible = burst;
    }

    // 3. 工业叠城巨型排风涡轮旋转
    for (const fb of fans) fb.rotation.z -= dt * 2.2;

    // 4. 真空管道磁浮高速胶囊列车流畅飞驰
    if (maglevSys.userData.train) {
      const tr = maglevSys.userData.train;
      tr.position.x += dt * 34.0;
      if (tr.position.x > 588) tr.position.x = 370;
    }

    // 5. 低调全息数据锦鲤优雅巡游
    const koiSpecs = [
      { m: koiCyan,  cx: 468, rx: 44, rz: 13, y0: 21.0, ay: 3.0, spd:  0.22, ph: 0 },
      { m: koiAmber, cx: 472, rx: 36, rz: 10, y0: 16.5, ay: 2.4, spd: -0.26, ph: 2.5 },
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
      (ks.m.userData.tailSegs || []).forEach((sg, idx) => {
        sg.rotation.y = Math.sin(t * 4.8 - idx * 0.8 + ks.ph) * (0.20 + idx * 0.06);
      });
    }

    // 6. 重装巡逻浮空车 & 运输光艇
    for (const sp of spinners) {
      sp.x += sp.dir * sp.speed * dt;
      if (sp.x > 574) sp.x = 374;
      else if (sp.x < 374) sp.x = 574;
      sp.mesh.position.set(sp.x, sp.y0 + Math.sin(t * 2.0 + sp.phase) * 0.24, sp.z);
    }
    for (const hb of hoverBoats) {
      hb.x += hb.dir * hb.speed * dt;
      if (hb.x > 562) hb.x = 380;
      if (hb.x < 380) hb.x = 562;
      hb.mesh.position.set(hb.x, 0.50 + Math.sin(t * 2.6 + hb.phase) * 0.07, hb.z);
    }

    // 7. 码头蒸汽管缓缓升腾白雾
    for (const sm of steams) {
      const u = (t * 0.22 + sm.ph) % 1;
      sm.sp.position.set(sm.x0 + Math.sin(u * 4) * 0.6, GROUND_Y + 1.4 + u * 4.2, sm.z0);
      const sc = 1.2 + u * 3.4;
      sm.sp.scale.set(sc, sc, 1);
      sm.sp.material.opacity = Math.sin(u * Math.PI) * 0.28;
    }

    const lightBoost = 0.42 + Math.max(nightAmt, cyberBlend * 0.78) * 0.65;
    for (const pl of cyberLights) pl.intensity = pl.userData.base * lightBoost;
  }

  return { root, update };
}
