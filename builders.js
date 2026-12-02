/* 《清明上河图 · 汴京虹桥卷》—— 宋代界画建筑、无柱编木拱虹桥、过桥大漕船、3D微缩人物、垂柳与驼队 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  PAL, rnd, rr, pick, mat, matTex,
  makeWindowMat, makePlaqueMesh, makeBannerMesh, makeLantern,
  getBrushFoliageMats, getWillowCurtainMat, makeGroundLightPool,
  getCharacterFaceMat,
} from './materials.js';

/* ───────── 公共雕塑感几何体缓存（宋画工笔彩塑剪影 + 无缝肩颈手履 + 轻量化高帧率） ───────── */
function makeFlaredRobeGeo(rTop, rWaist, rBot, h) {
  const pts = [
    new THREE.Vector2(0.01, -h * 0.5),
    new THREE.Vector2(rBot, -h * 0.5),
    new THREE.Vector2(rBot * 0.90, -h * 0.16),
    new THREE.Vector2(rWaist, h * 0.14),
    new THREE.Vector2(rTop * 1.06, h * 0.40),
    new THREE.Vector2(rTop * 0.70, h * 0.50),
    new THREE.Vector2(0.01, h * 0.50),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

const GEO = {
  head: new THREE.SphereGeometry(0.138, 16, 12),
  neck: new THREE.CylinderGeometry(0.050, 0.058, 0.16, 10),
  shoulder: new THREE.SphereGeometry(0.048, 8, 6),
  hand: new THREE.SphereGeometry(0.034, 7, 6),
  shoe: new THREE.BoxGeometry(0.078, 0.055, 0.14),
  limb: new THREE.CylinderGeometry(0.048, 0.042, 0.44, 8),
  arm: new THREE.CylinderGeometry(0.042, 0.066, 0.37, 10),      // 宋式飘逸广袖
  armShort: new THREE.CylinderGeometry(0.040, 0.036, 0.35, 8),
  bodyMale: makeFlaredRobeGeo(0.156, 0.140, 0.252, 0.80),       // 交领宽袍大袖
  bodyFemaleSkirt: makeFlaredRobeGeo(0.142, 0.175, 0.295, 0.54),// 宋式高腰百褶长裙
  bodyFemaleTop: makeFlaredRobeGeo(0.136, 0.130, 0.144, 0.30),  // 宋式温婉上襦短衫
  bodyShort: makeFlaredRobeGeo(0.152, 0.138, 0.190, 0.62),      // 脚夫短褐
  douli: new THREE.ConeGeometry(0.30, 0.13, 14),
  foliage: new THREE.DodecahedronGeometry(1, 1),
  jar: new THREE.CylinderGeometry(0.13, 0.10, 0.34, 8),
};

const CONTACT_SHADOW_MAT = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(34,24,14,0.42)');
  gr.addColorStop(0.65, 'rgba(34,24,14,0.14)');
  gr.addColorStop(1, 'rgba(34,24,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(c),
    transparent: true,
    depthWrite: false,
  });
})();

/* ───────── 宋式举折飞檐屋顶（带封闭山墙、正脊、垂脊、鸱吻与飞椽） ───────── */
export function buildSweepingRoof(w, d, roofH, opts = {}) {
  const g = new THREE.Group();
  const overhangX = opts.overhangX ?? 0.65;
  const overhangZ = opts.overhangZ ?? 0.72;
  const halfW = w * 0.5 + overhangX;
  const halfD = d * 0.5 + overhangZ;
  const liftAmt = opts.lift ?? 0.38;
  const isThatch = !!opts.thatch;
  const roofCol = isThatch ? pick(PAL.thatch) : (opts.color || pick(PAL.roof));
  const roofMat = isThatch
    ? matTex('earth', roofCol, [2, 2], { roughness: 0.96, side: THREE.DoubleSide })
    : matTex('tile', roofCol, [Math.max(2, Math.round(w * 0.65)), Math.max(1.5, Math.round(d * 0.35))], { side: THREE.DoubleSide });

  const pt = (u, v, side) => {
    const au = Math.abs(u);
    const e = Math.pow(1 - v, 2.0);
    const cornerLift = liftAmt * Math.pow(au, 3.4) * e;
    const cornerOut = (isThatch ? 0.04 : 0.14) * Math.pow(au, 3.0) * e;
    const curveY = roofH * Math.pow(v, 1.38);
    return [
      u * halfW * (1 + cornerOut),
      curveY + cornerLift,
      side * halfD * (1 - v) * (1 + cornerOut * 0.9),
    ];
  };

  // 双坡曲面屋顶
  const nx = 22, nv = 8;
  const pos = [], uvs = [], idx = [];
  for (const side of [-1, 1]) {
    const base = pos.length / 3;
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      for (let iu = 0; iu <= nx; iu++) {
        const u = (iu / nx) * 2 - 1;
        const p = pt(u, v, side);
        pos.push(p[0], p[1], p[2]);
        uvs.push(iu / nx, v);
      }
    }
    for (let iv = 0; iv < nv; iv++) {
      for (let iu = 0; iu < nx; iu++) {
        const a = base + iv * (nx + 1) + iu;
        const b = a + 1, c = a + nx + 1, d2 = c + 1;
        if (side > 0) idx.push(a, b, c, b, d2, c);
        else idx.push(a, c, b, b, c, d2);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, roofMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);

  // 封闭两侧山墙（贴合宋式反宇内凹举折曲线，彻底杜绝屋脊穿模与屋顶中空）
  const gableShape = new THREE.Shape();
  const gd = d * 0.495;
  gableShape.moveTo(-gd, 0);
  gableShape.quadraticCurveTo(-gd * 0.46, roofH * 0.24, 0, roofH - 0.12);
  gableShape.quadraticCurveTo(gd * 0.46, roofH * 0.24, gd, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: w * 0.985, bevelEnabled: false });
  gableGeo.translate(0, 0, -w * 0.985 * 0.5);
  gableGeo.rotateY(Math.PI / 2);
  const gable = new THREE.Mesh(gableGeo, matTex('wall', opts.wallColor || '#ece2cd', [2, 1]));
  gable.castShadow = true;
  gable.receiveShadow = true;
  g.add(gable);

  if (!isThatch) {
    const ridgeMat = mat('#323639', { roughness: 0.72 });
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2.02, 0.16, 0.18), ridgeMat);
    ridge.position.y = roofH + 0.05;
    ridge.castShadow = true;
    g.add(ridge);

    // 鸱吻脊兽
    for (const sx of [-1, 1]) {
      const finial = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.16), ridgeMat);
      finial.position.set(sx * (halfW - 0.06), roofH + 0.2, 0);
      finial.rotation.z = -sx * 0.25;
      g.add(finial);
    }

    // 垂脊与檐口飞椽
    const eaveMat = mat(PAL.timberDark);
    for (const side of [-1, 1]) {
      const eaveBoard = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.96, 0.09, 0.12), eaveMat);
      eaveBoard.position.set(0, -0.04, side * (halfD - 0.12));
      g.add(eaveBoard);
    }
  } else {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, halfW * 2, 7), mat('#9e8656'));
    cap.rotation.z = Math.PI / 2;
    cap.position.y = roofH + 0.02;
    g.add(cap);
  }
  return g;
}

/* ───────── 宋式斗拱简组（檐下木构韵律） ───────── */
function addBracketRow(parent, w, y, z, count, col = PAL.timberDark, x0 = 0) {
  const m = mat(col);
  for (let i = 0; i < count; i++) {
    const x = x0 + ((i + 0.5) / count - 0.5) * (w * 0.88);
    const dou = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.28), m);
    dou.position.set(x, y, z);
    parent.add(dou);
    const gong = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.14), m);
    gong.position.set(x, y + 0.08, z + Math.sign(z) * 0.1);
    parent.add(gong);
  }
}

/* ───────── 临街宋式铺面（唯一命名、暖光内堂、敞轩支摘窗、招幌灯笼） ───────── */
export function buildSongShop(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? rr(6.4, 8.6);
  const d = opts.d ?? rr(4.8, 6.2);
  const stories = opts.stories ?? 2;
  const lowH = opts.lowH ?? 2.75;
  const upH = stories === 2 ? (opts.upH ?? rr(2.15, 2.55)) : 0;
  const totalH = lowH + upH;
  const wallCol = opts.wall || pick(PAL.wall);
  const roofCol = opts.roof || pick(PAL.roof);
  const timberCol = opts.vermilion ? PAL.vermilion : PAL.timber;
  const woodM = matTex('wood', timberCol, [2, 1]);
  const darkWoodM = matTex('wood', PAL.timberDark, [2, 1]);
  const wallM = matTex('wall', wallCol, [2, 1.5]);
  const plinthM = matTex('masonry', '#bdb3a0', [3, 1]);
  const winM = makeWindowMat(opts.warmth ?? rr(0.75, 1.2));

  // 1. 青石台基（稳扎地面，绝不浮空）
  const plinthH = 0.28;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, plinthH, d + 0.7), plinthM);
  plinth.position.y = plinthH * 0.5;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  g.add(plinth);

  const baseY = plinthH;

  // 2. 下层敞开铺面结构（后墙、侧墙 + 暖色木质内堂 + 柱廊，绝不是黑盒子）
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, lowH, 0.32), wallM);
  backWall.position.set(0, baseY + lowH * 0.5, -d * 0.5 + 0.16);
  backWall.castShadow = backWall.receiveShadow = true;
  g.add(backWall);

  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, lowH, d), wallM);
    sideWall.position.set(sx * (w * 0.5 - 0.16), baseY + lowH * 0.5, 0);
    sideWall.castShadow = sideWall.receiveShadow = true;
    g.add(sideWall);
  }

  // 暖色内堂背板（夜间微微透出温润烛光）
  const interiorMat = makeWindowMat(0.95);
  const innerFloor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 0.08, d - 0.5), mat('#7a5b3e'));
  innerFloor.position.set(0, baseY + 0.04, 0);
  g.add(innerFloor);
  const innerBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.7, lowH - 0.25), interiorMat);
  innerBackdrop.position.set(0, baseY + lowH * 0.5, -d * 0.5 + 0.36);
  g.add(innerBackdrop);

  // 柜台与瓷坛/货品
  const counter = new THREE.Mesh(new RoundedBoxGeometry(w * 0.62, 0.86, 0.58, 2, 0.04), woodM);
  counter.position.set(-w * 0.06, baseY + 0.43, d * 0.5 - 0.85);
  counter.castShadow = true;
  g.add(counter);
  for (let k = 0; k < 4; k++) {
    const jar = new THREE.Mesh(GEO.jar, mat(pick(['#8d5a3b', '#56786b', '#b89456', '#7a4534'])));
    jar.position.set(-w * 0.26 + k * (w * 0.14), baseY + 1.02, d * 0.5 - 0.85);
    g.add(jar);
  }

  // 临街圆木檐柱与额枋
  const bays = Math.max(3, Math.round(w / 2.2));
  for (let i = 0; i <= bays; i++) {
    const x = -w * 0.5 + (i / bays) * w;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, lowH, 8), woodM);
    col.position.set(x, baseY + lowH * 0.5, d * 0.5 - 0.05);
    col.castShadow = true;
    g.add(col);
    // 柱础石
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.12, 8), plinthM);
    foot.position.set(x, baseY + 0.06, d * 0.5 - 0.05);
    g.add(foot);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.22, 0.22), darkWoodM);
  lintel.position.set(0, baseY + lowH - 0.12, d * 0.5 - 0.04);
  g.add(lintel);

  // 临街支摘窗遮阳挑棚（宋画极富烟火气的斜支木棚）
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.94, 0.09, 1.15),
    matTex('bamboo', '#cdb486', [3, 1])
  );
  awning.position.set(0, baseY + lowH - 0.16, d * 0.5 + 0.48);
  awning.rotation.x = 0.24;
  awning.castShadow = true;
  g.add(awning);

  // 3. 二层粉墙 + 格心棂窗 + 腰檐
  if (stories === 2) {
    const midEave = new THREE.Mesh(new THREE.BoxGeometry(w + 0.85, 0.14, d + 0.95), matTex('tile', roofCol, [3, 1]));
    midEave.position.set(0, baseY + lowH + 0.05, 0.05);
    midEave.castShadow = true;
    g.add(midEave);

    const upper = new THREE.Mesh(new RoundedBoxGeometry(w, upH, d, 2, 0.04), wallM);
    upper.position.set(0, baseY + lowH + upH * 0.5, 0);
    upper.castShadow = upper.receiveShadow = true;
    g.add(upper);

    // 二层前后格心棂窗 + 栏杆
    const winN = Math.max(2, bays - 1);
    for (let i = 0; i < winN; i++) {
      const wx = ((i + 0.5) / winN - 0.5) * (w * 0.82);
      const wy = baseY + lowH + upH * 0.52;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.18, upH * 0.58), winM);
      win.position.set(wx, wy, d * 0.5 + 0.025);
      g.add(win);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.14), darkWoodM);
      frame.position.set(wx, wy - upH * 0.3, d * 0.5 + 0.05);
      g.add(frame);
      // 背面窗
      const bwin = win.clone();
      bwin.position.z = -d * 0.5 - 0.025;
      bwin.rotation.y = Math.PI;
      g.add(bwin);
    }

    // 二层穿斗木架角柱与横枋（增强宋代界画精致层次）
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const cornerPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, upH, 0.16), darkWoodM);
        cornerPost.position.set(sx * (w * 0.5 - 0.02), baseY + lowH + upH * 0.5, sz * (d * 0.5 - 0.02));
        g.add(cornerPost);
      }
    }
    const upBeam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.14, 0.16), darkWoodM);
    upBeam.position.set(0, baseY + totalH - 0.12, d * 0.5 + 0.02);
    g.add(upBeam);

    // 二层朱/木栏杆
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.08, 0.08), woodM);
    rail.position.set(0, baseY + lowH + 0.65, d * 0.5 + 0.18);
    g.add(rail);

    addBracketRow(g, w, baseY + totalH - 0.14, d * 0.5 + 0.06, bays, PAL.timberDark);
  }

  // 4. 举折飞檐屋顶
  const roofH = opts.roofH ?? rr(1.7, 2.25);
  const roof = buildSweepingRoof(w, d, roofH, { color: roofCol, wallColor: wallCol });
  roof.position.y = baseY + totalH;
  g.add(roof);

  // 5. 匾额、挑杆酒帘/招幌与双红灯笼
  if (opts.name) {
    const plaque = makePlaqueMesh(opts.name, Math.min(3.1, w * 0.48), 0.62, opts.plaqueTheme || 'lacquer');
    plaque.position.set(0, baseY + lowH + 0.44, d * 0.5 + 0.54);
    plaque.rotation.x = 0.08; // 宋匾微微前俯，便于街面行人仰观
    g.add(plaque);
    // 匾后双木托枋（牢牢衔接檐口，绝不悬空）
    for (const sx of [-0.75, 0.75]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.48), darkWoodM);
      strut.position.set(sx, baseY + lowH + 0.44, d * 0.5 + 0.28);
      g.add(strut);
    }
  }
  if (opts.banner) {
    const sx = opts.bannerSide ?? 1;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.55, 6), darkWoodM);
    pole.rotation.x = Math.PI / 2;
    pole.position.set(sx * (w * 0.44), baseY + lowH + 0.55, d * 0.5 + 0.65);
    g.add(pole);
    const bn = makeBannerMesh(opts.banner, 0.52, 1.62, opts.bannerStyle || 'wine');
    bn.position.set(sx * (w * 0.44), baseY + lowH - 0.32, d * 0.5 + 1.25);
    bn.userData.phase = rnd() * 6.28;
    g.add(bn);
  }
  for (const sx of [-1, 1]) {
    const lan = makeLantern(0.95);
    lan.position.set(sx * (w * 0.36), baseY + lowH - 0.45, d * 0.5 + 0.72);
    g.add(lan);
  }

  return g;
}

/* ───────── 宋式官造「四柱三间三楼/五楼」木石牌坊 & 彩楼欢门工厂 ───────── */
export function buildSongPaifang(title = '虹桥坊', opts = {}) {
  const g = new THREE.Group();
  const festive = !!opts.festive;       // 孙羊正店彩楼欢门模式：朱漆彩锦 + 五楼错落飞檐 + 宫灯 + 高挑酒幡
  const fiveRoof = opts.fiveRoof ?? festive;
  const midW = opts.midW ?? 3.6;        // 明间跨度
  const sideW = opts.sideW ?? 1.62;     // 次间跨度
  const hMid = opts.hMid ?? (festive ? 6.35 : 5.95);
  const hSide = opts.hSide ?? (festive ? 4.25 : 4.05);
  const roofCol = opts.roofColor || (festive ? '#4c5960' : '#566064');

  const stoneM = matTex('masonry', '#aba292', [2, 1]);
  const stoneDark = mat('#7e7668', { roughness: 0.86 });
  const colMat = matTex('wood', festive ? PAL.vermilion : '#6c3824', [1, 2]);
  const beamDark = matTex('wood', PAL.timberDark, [2, 1]);
  const goldM = mat('#cfa248', { roughness: 0.36, metalness: 0.58, noSnow: true });
  const fretRed = mat('#8f2b1f', { roughness: 0.72 });
  const fretJade = mat('#3e6a5c', { roughness: 0.76 });

  const xIn = midW * 0.5;               // 内侧主柱 X (±1.8)
  const xOut = xIn + sideW;             // 外侧边柱 X (±3.42)

  // 1. 四座青石雕花抱鼓石 / 夹杆石柱础（牢牢扎根地面 y=0，绝不悬空）
  const colSpecs = [
    { x: -xOut, h: hSide, r: 0.115 },
    { x: -xIn,  h: hMid,  r: 0.14 },
    { x:  xIn,  h: hMid,  r: 0.14 },
    { x:  xOut, h: hSide, r: 0.115 },
  ];
  for (const c of colSpecs) {
    // 须弥青石方台座
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 1.05), stoneM);
    plinth.position.set(c.x, 0.12, 0);
    plinth.castShadow = plinth.receiveShadow = true;
    g.add(plinth);
    const stepTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.86), stoneDark);
    stepTop.position.set(c.x, 0.31, 0);
    g.add(stepTop);
    // 前后成对青石抱鼓石（圆鼓 + 卷云底座）
    for (const sz of [-1, 1]) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 12), stoneM);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(c.x, 0.52, sz * 0.32);
      g.add(drum);
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.26), stoneDark);
      cheek.position.set(c.x, 0.42, sz * 0.24);
      g.add(cheek);
    }
    // 朱漆 / 栗木圆柱 + 鎏金柱箍
    const col = new THREE.Mesh(new THREE.CylinderGeometry(c.r * 0.88, c.r, c.h, 10), colMat);
    col.position.set(c.x, 0.24 + c.h * 0.5, 0);
    col.castShadow = true;
    g.add(col);
    for (const ry of [0.85, c.h * 0.62, c.h - 0.18]) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(c.r * 1.06, c.r * 1.06, 0.08, 10), goldM);
      ring.position.set(c.x, 0.24 + ry, 0);
      g.add(ring);
    }
  }

  // 雕花雀替（梁柱交接处镂空云纹花牙）辅助构造
  function addQueti(xEdge, dirX, yTop, span = 0.52) {
    const q1 = new THREE.Mesh(new THREE.BoxGeometry(span, 0.14, 0.12), goldM);
    q1.position.set(xEdge + dirX * span * 0.5, yTop - 0.16, 0);
    const q2 = new THREE.Mesh(new THREE.BoxGeometry(span * 0.66, 0.14, 0.11), fretRed);
    q2.position.set(xEdge + dirX * span * 0.33, yTop - 0.28, 0);
    const q3 = new THREE.Mesh(new THREE.BoxGeometry(span * 0.36, 0.12, 0.1), goldM);
    q3.position.set(xEdge + dirX * span * 0.18, yTop - 0.39, 0);
    g.add(q1, q2, q3);
  }

  // 透雕花格额枋（上下双枋之间夹冰裂/棂格花板）辅助构造
  function addLatticeTransom(cx, spanW, yLow, yHigh, accentMat) {
    const bLow = new THREE.Mesh(new THREE.BoxGeometry(spanW, 0.18, 0.24), beamDark);
    bLow.position.set(cx, yLow, 0);
    const bHigh = new THREE.Mesh(new THREE.BoxGeometry(spanW, 0.16, 0.22), beamDark);
    bHigh.position.set(cx, yHigh, 0);
    g.add(bLow, bHigh);
    // 描金边线
    const gTrim = new THREE.Mesh(new THREE.BoxGeometry(spanW - 0.1, 0.04, 0.25), goldM);
    gTrim.position.set(cx, yLow + 0.09, 0);
    g.add(gTrim);
    // 竖向透雕棂条与中心花结
    const hGap = yHigh - yLow - 0.16;
    const midY = (yLow + yHigh) * 0.5;
    const count = Math.max(4, Math.round(spanW * 2.8));
    for (let i = 1; i < count; i++) {
      const mx = cx - spanW * 0.5 + (i / count) * spanW;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, hGap, 0.08), i % 2 === 0 ? goldM : accentMat);
      bar.position.set(mx, midY, 0);
      g.add(bar);
    }
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(spanW - 0.2, 0.045, 0.09), goldM);
    midBar.position.set(cx, midY, 0);
    g.add(midBar);
  }

  // 2. 明间大额枋、花板、字牌楼与雀替
  const midLowY = 3.55;
  const midHighY = 4.22;
  addLatticeTransom(0, midW, midLowY, midHighY, festive ? fretJade : fretRed);
  addQueti(-xIn + 0.12, 1, midLowY, 0.56);
  addQueti( xIn - 0.12, -1, midLowY, 0.56);

  // 字牌楼承托柱与顶部大梁
  const topBeamY = hMid - 0.12;
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(midW + 0.45, 0.22, 0.3), beamDark);
  topBeam.position.set(0, topBeamY, 0);
  g.add(topBeam);
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.11, topBeamY - midHighY, 0.14), colMat);
    p.position.set(sx * (midW * 0.38), (topBeamY + midHighY) * 0.5, 0);
    g.add(p);
  }

  // 正中匾额（字牌楼核心）
  const plaqueTheme = opts.plaqueTheme || (festive ? 'vermilion' : 'lacquer');
  const plaqueW = Math.min(midW * 0.72, 2.65);
  const plaqueH = 0.74;
  const plaqueY = (midHighY + topBeamY) * 0.5 + 0.04;
  const plaque = makePlaqueMesh(title, plaqueW, plaqueH, plaqueTheme);
  plaque.position.set(0, plaqueY, 0.12);
  g.add(plaque);

  // 3. 左右次间额枋、花板与雀替
  const sideLowY = 2.95;
  const sideHighY = 3.52;
  for (const sx of [-1, 1]) {
    const scx = sx * (xIn + sideW * 0.5);
    addLatticeTransom(scx, sideW, sideLowY, sideHighY, fretRed);
    addQueti(sx * (xIn + 0.12), sx, sideLowY, 0.42);
    addQueti(sx * (xOut - 0.12), -sx, sideLowY, 0.42);
    const sideTopBeam = new THREE.Mesh(new THREE.BoxGeometry(sideW + 0.35, 0.18, 0.26), beamDark);
    sideTopBeam.position.set(scx, hSide - 0.05, 0);
    g.add(sideTopBeam);
    // 次间斗拱（前后双面，精准对齐次间中心 scx）
    addBracketRow(g, sideW + 0.1, hSide + 0.08, 0.14, 3, festive ? PAL.vermilion : PAL.timberDark, scx);
    addBracketRow(g, sideW + 0.1, hSide + 0.08, -0.14, 3, festive ? PAL.vermilion : PAL.timberDark, scx);
  }

  // 明间斗拱（前后双面）
  addBracketRow(g, midW + 0.15, hMid + 0.1, 0.16, 5, festive ? PAL.vermilion : PAL.timberDark);
  addBracketRow(g, midW + 0.15, hMid + 0.1, -0.16, 5, festive ? PAL.vermilion : PAL.timberDark);

  // 4. 真正带举折起翘的宋式琉璃青瓦飞檐屋顶（主楼 + 次楼 + 可选五楼夹楼）
  const mainRoof = buildSweepingRoof(midW + 0.42, 1.38, 1.18, {
    color: roofCol, wallColor: '#efe4ce', lift: 0.46, overhangX: 0.52, overhangZ: 0.38,
  });
  mainRoof.position.set(0, hMid + 0.22, 0);
  g.add(mainRoof);

  // 正脊中心鎏金火焰宝珠
  const pearlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.18, 8), goldM);
  pearlBase.position.set(0, hMid + 1.5, 0);
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), goldM);
  pearl.position.set(0, hMid + 1.66, 0);
  g.add(pearlBase, pearl);

  // 左右次间双翼飞檐顶
  for (const sx of [-1, 1]) {
    const scx = sx * (xIn + sideW * 0.54);
    const sRoof = buildSweepingRoof(sideW + 0.28, 1.18, 0.78, {
      color: roofCol, wallColor: '#efe4ce', lift: 0.34, overhangX: 0.36, overhangZ: 0.32,
    });
    sRoof.position.set(scx, hSide + 0.2, 0);
    g.add(sRoof);
  }

  // 五楼模式：左右上层夹楼小飞檐（错落叠檐，留足正中「字牌楼」呼吸空间）
  if (fiveRoof) {
    for (const sx of [-1, 1]) {
      const ex = sx * (xIn + 0.84);
      // 夹楼短立柱与承枋
      const ePost = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 1.05, 8), colMat);
      ePost.position.set(ex + sx * 0.34, hSide + 0.58, 0);
      g.add(ePost);
      const eBeam = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.13, 0.22), beamDark);
      eBeam.position.set(ex, hSide + 1.08, 0);
      g.add(eBeam);
      const eRoof = buildSweepingRoof(1.16, 1.02, 0.56, {
        color: roofCol, wallColor: '#efe4ce', lift: 0.26, overhangX: 0.24, overhangZ: 0.24,
      });
      eRoof.position.set(ex, hSide + 1.15, 0);
      g.add(eRoof);
    }
  }

  // 5. 彩楼欢门专属：宋韵彩锦云肩挂落 + 鎏金流苏 + 错落宫灯 + 高挑「新酒」酒幡
  if (festive) {
    // 细腻弧形彩锦云肩（替代笨重圆筒，典雅灵动）
    const silkRed = mat('#a62d20', { roughness: 0.78 });
    const silkJade = mat('#366656', { roughness: 0.78 });
    // 明间大额枋下四连弧彩锦挂落
    const swags = 4;
    const swagSpan = (midW - 0.55) / swags;
    for (let i = 0; i < swags; i++) {
      const sx0 = -(midW - 0.55) * 0.5 + (i + 0.5) * swagSpan;
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(swagSpan * 0.46, 0.055, 6, 12, Math.PI),
        i % 2 === 0 ? silkRed : silkJade
      );
      arc.rotation.z = Math.PI; // 弧底向下自然垂挂
      arc.position.set(sx0, midLowY - 0.08, 0.14);
      g.add(arc);
      // 彩弧交点鎏金垂穗
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.24, 6), goldM);
      tassel.position.set(sx0 + swagSpan * 0.48, midLowY - 0.22, 0.14);
      if (i < swags - 1) g.add(tassel);
    }
    // 次间双弧彩锦挂落
    for (const sx of [-1, 1]) {
      const scx = sx * (xIn + sideW * 0.5);
      for (const dxi of [-0.34, 0.34]) {
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 6, 10, Math.PI), silkRed);
        arc.rotation.z = Math.PI;
        arc.position.set(scx + dxi, sideLowY - 0.08, 0.13);
        g.add(arc);
      }
    }
    // 6 盏错落暖光宫灯（明间双盏 + 次间双盏 + 字牌楼高双盏）
    const lanCoords = [
      [-xIn + 0.42, midLowY - 0.46, 0.24, 1.05],
      [ xIn - 0.42, midLowY - 0.46, 0.24, 1.05],
      [-(xIn + sideW * 0.5), sideLowY - 0.42, 0.22, 0.92],
      [ (xIn + sideW * 0.5), sideLowY - 0.42, 0.22, 0.92],
      [-xIn + 0.34, topBeamY - 0.48, 0.28, 0.96],
      [ xIn - 0.34, topBeamY - 0.48, 0.28, 0.96],
    ];
    for (const [lx, ly, lz, sc] of lanCoords) {
      const lan = makeLantern(sc);
      lan.position.set(lx, ly, lz);
      g.add(lan);
    }
    // 右侧高挑青竹大酒旗（带青石旗座与鎏金矛头）
    if (opts.wineFlag !== false) {
      const fx = xOut + 0.88;
      const flagBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.42), stoneDark);
      flagBase.position.set(fx, 0.17, 0.22);
      g.add(flagBase);
      const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.065, 9.2, 8), beamDark);
      flagPole.position.set(fx, 4.6, 0.22);
      g.add(flagPole);
      const spear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 6), goldM);
      spear.position.set(fx, 9.34, 0.22);
      g.add(spear);
      const crossArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.96, 6), beamDark);
      crossArm.rotation.z = Math.PI / 2;
      crossArm.position.set(fx + 0.46, 8.75, 0.22);
      g.add(crossArm);
      const wineFlag = makeBannerMesh('新酒', 0.78, 2.35, 'wine');
      wineFlag.position.set(fx + 0.46, 7.52, 0.22);
      wineFlag.userData.phase = 0.8;
      g.add(wineFlag);
    }
  } else {
    // 官式木石牌坊：左右两盏素雅宫灯
    for (const sx of [-1, 1]) {
      const lan = makeLantern(0.95);
      lan.position.set(sx * (xIn - 0.38), midLowY - 0.44, 0.22);
      g.add(lan);
    }
  }

  return g;
}

/* ───────── 标志地标：孙羊正店 + 五楼彩楼欢门（《东京梦华录》汴京七十二正店） ───────── */
export function buildSunYangZhengDian() {
  const g = new THREE.Group();
  const W = 13.5, D = 8.4;
  const verm = matTex('wood', PAL.vermilion, [2, 1]);
  const woodD = matTex('wood', PAL.timberDark, [2, 1]);
  const wallM = matTex('wall', '#f2e8d2', [3, 2]);
  const roofCol = '#5a6367';
  const plinthM = matTex('masonry', '#c2b7a2', [4, 2]);
  const winM = makeWindowMat(1.35);

  // 高台基与石阶
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 1.6, 0.55, D + 1.6), plinthM);
  plinth.position.y = 0.275;
  plinth.receiveShadow = plinth.castShadow = true;
  g.add(plinth);
  for (let s = 0; s < 3; s++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.45), plinthM);
    st.position.set(0, 0.08 + s * 0.16, D * 0.5 + 1.15 - s * 0.32);
    g.add(st);
  }

  const y0 = 0.55;
  // 一层朱柱大厅（高 3.4m）
  const h1 = 3.4;
  const hall1 = new THREE.Mesh(new THREE.BoxGeometry(W - 0.8, h1, D - 0.8), wallM);
  hall1.position.set(0, y0 + h1 * 0.5, -0.2);
  hall1.castShadow = hall1.receiveShadow = true;
  g.add(hall1);

  const glowFront = new THREE.Mesh(new THREE.PlaneGeometry(W - 1.6, h1 - 0.4), winM);
  glowFront.position.set(0, y0 + h1 * 0.5, D * 0.5 - 0.58);
  g.add(glowFront);

  // 一层朱漆大柱 6 根
  for (let i = 0; i < 6; i++) {
    const x = -W * 0.5 + 0.4 + (i / 5) * (W - 0.8);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, h1, 10), verm);
    col.position.set(x, y0 + h1 * 0.5, D * 0.5 + 0.12);
    col.castShadow = true;
    g.add(col);
  }
  addBracketRow(g, W, y0 + h1 - 0.1, D * 0.5 + 0.15, 7, PAL.vermilion);

  // 重檐下层挑檐
  const eave1 = buildSweepingRoof(W + 0.4, D + 0.8, 1.35, { color: roofCol, wallColor: '#f2e8d2', lift: 0.48 });
  eave1.position.y = y0 + h1;
  g.add(eave1);

  // 二层酒楼（退缩出回廊与赏景栏杆）
  const y1 = y0 + h1 + 0.95;
  const h2 = 3.1;
  const W2 = W * 0.84, D2 = D * 0.78;
  const hall2 = new THREE.Mesh(new THREE.BoxGeometry(W2, h2, D2), wallM);
  hall2.position.set(0, y1 + h2 * 0.5, 0);
  hall2.castShadow = hall2.receiveShadow = true;
  g.add(hall2);

  for (let i = 0; i < 5; i++) {
    const wx = ((i + 0.5) / 5 - 0.5) * (W2 * 0.84);
    const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.75), winM);
    wMesh.position.set(wx, y1 + h2 * 0.52, D2 * 0.5 + 0.03);
    g.add(wMesh);
    const bw = wMesh.clone();
    bw.position.z = -D2 * 0.5 - 0.03; bw.rotation.y = Math.PI;
    g.add(bw);
  }
  // 二层朱漆回廊栏杆
  const bal = new THREE.Mesh(new THREE.BoxGeometry(W2 + 1.2, 0.1, 0.1), verm);
  bal.position.set(0, y1 + 0.85, D2 * 0.5 + 0.65);
  g.add(bal);
  addBracketRow(g, W2, y1 + h2 - 0.1, D2 * 0.5 + 0.08, 6, PAL.vermilion);

  // 主殿大屋顶
  const mainRoof = buildSweepingRoof(W2, D2, 2.65, { color: roofCol, wallColor: '#f2e8d2', lift: 0.62, overhangX: 1.0, overhangZ: 1.0 });
  mainRoof.position.y = y1 + h2;
  g.add(mainRoof);

  // 牌匾「孙羊正店」（高悬主殿重檐正中，与前方五楼彩楼错落呼应、绝不遮挡）
  const mainPlaque = makePlaqueMesh('孙羊正店', 3.45, 0.84, 'vermilion');
  mainPlaque.position.set(0, y1 + h2 + 0.28, D2 * 0.5 + 0.86);
  mainPlaque.rotation.x = 0.08;
  g.add(mainPlaque);
  for (const sx of [-1.05, 1.05]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.82), woodD);
    strut.position.set(sx, y1 + h2 + 0.24, D2 * 0.5 + 0.44);
    g.add(strut);
  }

  /* ── 标志性四柱三间五楼「彩楼欢门」（扎根街面青石抱鼓石，重檐飞翅、彩锦云肩） ── */
  const arch = buildSongPaifang('正店新酒', {
    festive: true,
    fiveRoof: true,
    plaqueTheme: 'vermilion',
    midW: 3.7,
    sideW: 1.62,
    hMid: 5.72,
    hSide: 3.92,
  });
  arch.position.set(0, 0, D * 0.5 + 2.35);
  g.add(arch);
  return g;
}

/* ───────── 临水茶坊（水阁挑出汴河，竹帘垂影、凭栏品茗） ───────── */
export function buildWatersideTeaHouse() {
  const g = new THREE.Group();
  const W = 9.4, D = 5.4, H = 2.9;
  const woodM = matTex('wood', PAL.timber, [2, 1]);
  const woodD = matTex('wood', PAL.timberDark, [2, 1]);
  const wallM = matTex('wall', '#efe4ce', [2, 1]);
  const winM = makeWindowMat(1.15);

  // 水中木桩支承水阁平台
  for (let i = 0; i < 5; i++) {
    const x = -W * 0.45 + (i / 4) * W * 0.9;
    for (const z of [-D * 0.4, 0, D * 0.42]) {
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 2.1, 8), woodD);
      pile.position.set(x, -0.75, z);
      pile.castShadow = true;
      g.add(pile);
    }
  }
  // 挑空木甲板平台
  const deck = new THREE.Mesh(new THREE.BoxGeometry(W + 1.2, 0.22, D + 1.6), woodM);
  deck.position.set(0, 0.2, 0.25);
  deck.receiveShadow = deck.castShadow = true;
  g.add(deck);

  // 半敞轩茶室
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.3), wallM);
  back.position.set(0, 0.3 + H * 0.5, -D * 0.5 + 0.2);
  g.add(back);
  const innerGlow = new THREE.Mesh(new THREE.PlaneGeometry(W - 1.2, H - 0.5), winM);
  innerGlow.position.set(0, 0.3 + H * 0.5, -D * 0.5 + 0.38);
  g.add(innerGlow);

  // 檐柱与凭水栏杆
  for (let i = 0; i < 5; i++) {
    const x = -W * 0.46 + (i / 4) * W * 0.92;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, H, 8), woodM);
    col.position.set(x, 0.3 + H * 0.5, D * 0.5 + 0.55);
    col.castShadow = true;
    g.add(col);
  }
  // 临水朱木栏杆
  const rTop = new THREE.Mesh(new THREE.BoxGeometry(W + 1.1, 0.09, 0.1), mat(PAL.bridgeRed));
  rTop.position.set(0, 1.08, D * 0.5 + 0.85);
  g.add(rTop);
  const rMid = new THREE.Mesh(new THREE.BoxGeometry(W + 1.1, 0.06, 0.06), woodD);
  rMid.position.set(0, 0.68, D * 0.5 + 0.85);
  g.add(rMid);

  // 半卷竹帘
  const blindMat = matTex('bamboo', '#d7be8f', [2, 1], { side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const bx = -W * 0.34 + i * (W * 0.228);
    const bl = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.2, 0.95), blindMat);
    bl.position.set(bx, 0.3 + H - 0.52, D * 0.5 + 0.58);
    g.add(bl);
  }

  // 三张临河茶桌与青瓷茶具
  for (let i = 0; i < 3; i++) {
    const tx = -2.8 + i * 2.8, tz = 0.95;
    const tb = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.85), woodM);
    tb.position.set(tx, 0.92, tz); tb.castShadow = true; g.add(tb);
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.32, 0.32]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.62, 0.07), woodD);
      leg.position.set(tx + sx, 0.61, tz + sz); g.add(leg);
    }
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat('#5a7e72'));
    pot.position.set(tx - 0.15, 1.05, tz); g.add(pot);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.07, 6), mat('#efe8d6'));
    cup.position.set(tx + 0.2, 1.0, tz + 0.12); g.add(cup);
  }

  // 歇山飞檐屋顶
  const roof = buildSweepingRoof(W + 0.4, D + 1.2, 2.1, { color: '#616a6e', wallColor: '#efe4ce', lift: 0.46 });
  roof.position.y = 0.3 + H;
  g.add(roof);

  // 茶坊匾与「茶」字青布高幡（清晰悬于檐梁之下，灯笼左右对称避让匾额）
  const plaque = makePlaqueMesh('临水茶坊', 2.35, 0.58, 'paper');
  plaque.position.set(0, 0.3 + H - 0.34, D * 0.5 + 0.68);
  plaque.rotation.x = 0.08;
  g.add(plaque);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 5.2, 6), woodD);
  pole.position.set(W * 0.5 + 0.5, 2.7, D * 0.5 + 0.6);
  g.add(pole);
  const teaFlag = makeBannerMesh('香茶', 0.56, 1.75, 'tea');
  teaFlag.position.set(W * 0.5 + 0.85, 4.1, D * 0.5 + 0.6);
  teaFlag.userData.phase = 1.9;
  g.add(teaFlag);

  for (const sx of [-3.6, -1.62, 1.62, 3.6]) {
    const lan = makeLantern(0.92);
    lan.position.set(sx, 0.3 + H - 0.38, D * 0.5 + 0.85);
    g.add(lan);
  }
  return g;
}

/* ───────── 汴水春郊茅舍与竹篱院落 ───────── */
export function buildCountryCottage() {
  const g = new THREE.Group();
  const w = rr(5.4, 7.0), d = rr(4.2, 5.0), h = rr(2.3, 2.7);
  const wallCol = pick(PAL.earthWall);
  const wallM = matTex('wall', wallCol, [2, 1]);
  const woodM = matTex('wood', PAL.timber, [1, 1]);
  const winM = makeWindowMat(0.75);

  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.05), wallM);
  body.position.y = h * 0.5;
  body.castShadow = body.receiveShadow = true;
  g.add(body);

  // 木门与小棂窗
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.85, 0.1), woodM);
  door.position.set(-0.5, 0.93, d * 0.5 + 0.02);
  g.add(door);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.92), winM);
  win.position.set(1.3, h * 0.56, d * 0.5 + 0.03);
  g.add(win);

  const roof = buildSweepingRoof(w, d, rr(1.55, 1.95), { thatch: true, wallColor: wallCol, lift: 0.14 });
  roof.position.y = h;
  g.add(roof);

  // 竹篱笆小院
  const fenceMat = mat('#a68b5b');
  for (let i = 0; i <= 10; i++) {
    const fx = -w * 0.65 + (i / 10) * (w * 1.3);
    if (Math.abs(fx + 0.5) < 0.9) continue;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.05, 5), fenceMat);
    p.position.set(fx, 0.52, d * 0.5 + 2.0);
    g.add(p);
  }
  const fRail = new THREE.Mesh(new THREE.BoxGeometry(w * 1.3, 0.05, 0.05), fenceMat);
  fRail.position.set(0, 0.78, d * 0.5 + 2.0);
  g.add(fRail);

  const lan = makeLantern(0.8);
  lan.position.set(-0.5, 2.05, d * 0.5 + 0.25);
  g.add(lan);
  return g;
}

/* ───────── 汴京城门谯楼（东水门：青砖城垣 + 券顶门洞 + 五开间重檐城楼） ───────── */
export function buildCityGateTower() {
  const g = new THREE.Group();
  const wallM = matTex('masonry', '#aba394', [6, 3]);
  const brickDark = mat('#6f685c');
  const plasterM = matTex('wall', '#efe5d0', [3, 1.5]);
  const verm = matTex('wood', PAL.vermilion, [2, 1]);
  const winM = makeWindowMat(1.25);

  const wallH = 6.2, wallT = 6.8;
  const tunnelW = 5.4, tunnelH = 4.2;

  // 北侧城墙向远山延展，南侧城墙恰好止于汴河条石驳岸（绝不探入河水！）
  const northLen = 22.0;
  const southLen = 3.4;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, northLen), wallM);
  leftWall.position.set(0, wallH * 0.5, -(tunnelW * 0.5 + northLen * 0.5));
  leftWall.castShadow = leftWall.receiveShadow = true;
  g.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, southLen), wallM);
  rightWall.position.set(0, wallH * 0.5, tunnelW * 0.5 + southLen * 0.5);
  rightWall.castShadow = rightWall.receiveShadow = true;
  g.add(rightWall);

  // 临河端头马面敌台（收束于驳岸之上，古意盎然）
  const bastion = new THREE.Mesh(new THREE.BoxGeometry(wallT + 1.2, wallH + 0.3, 1.8), wallM);
  bastion.position.set(0, (wallH + 0.3) * 0.5, tunnelW * 0.5 + southLen - 0.5);
  bastion.castShadow = bastion.receiveShadow = true;
  g.add(bastion);

  // 门洞上方过梁城台
  const topSpan = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH - tunnelH, tunnelW), wallM);
  topSpan.position.set(0, tunnelH + (wallH - tunnelH) * 0.5, 0);
  topSpan.castShadow = topSpan.receiveShadow = true;
  g.add(topSpan);

  // 券顶拱石装饰与东西两面「东水门」青石门额（镶嵌于券顶拱心石正上方，绝不穿模）
  for (const sx of [-1, 1]) {
    const archRing = new THREE.Mesh(
      new THREE.TorusGeometry(tunnelW * 0.48, 0.24, 8, 20, Math.PI),
      brickDark
    );
    archRing.rotation.y = Math.PI / 2;
    archRing.position.set(sx * (wallT * 0.5 + 0.03), tunnelH - tunnelW * 0.32, 0);
    g.add(archRing);

    const stoneTablet = makePlaqueMesh('东水门', 2.15, 0.66, 'stone');
    stoneTablet.position.set(sx * (wallT * 0.5 + 0.14), wallH - 0.52, 0);
    stoneTablet.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    g.add(stoneTablet);
  }
  // 城门洞内暗影与朱红大门扉
  for (const sz of [-1, 1]) {
    const gateLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.24, tunnelH - 0.3, 1.35), verm);
    gateLeaf.position.set(-wallT * 0.5 + 0.85, (tunnelH - 0.3) * 0.5, sz * (tunnelW * 0.5 - 0.72));
    gateLeaf.rotation.y = sz * 0.42;
    g.add(gateLeaf);
  }

  // 城垣雉堞女墙（垛口，精准对齐南北城墙长度）
  for (const sx of [-1, 1]) {
    for (let z = -(tunnelW * 0.5 + northLen - 0.8); z <= tunnelW * 0.5 + southLen - 0.4; z += 1.65) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.95), wallM);
      merlon.position.set(sx * (wallT * 0.5 - 0.22), wallH + 0.42, z);
      merlon.castShadow = true;
      g.add(merlon);
    }
  }

  // 城台之上：五开间重檐城楼（谯楼，略北移居中于北墙与门洞之上）
  const hallW = 13.8, hallD = 4.9, hallH = 3.5;
  const tower = new THREE.Group();
  tower.position.set(0, wallH, -2.2);
  tower.rotation.y = Math.PI / 2; // 正立面朝向西侧大街 (-X)

  const hallBody = new THREE.Mesh(new THREE.BoxGeometry(hallW, hallH, hallD), plasterM);
  hallBody.position.y = hallH * 0.5;
  hallBody.castShadow = hallBody.receiveShadow = true;
  tower.add(hallBody);

  for (let i = 0; i < 6; i++) {
    const cx = -hallW * 0.5 + 0.4 + (i / 5) * (hallW - 0.8);
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, hallH, 8), verm);
      col.position.set(cx, hallH * 0.5, sz * (hallD * 0.5 + 0.14));
      tower.add(col);
    }
  }
  for (let i = 0; i < 5; i++) {
    const wx = ((i + 0.5) / 5 - 0.5) * (hallW * 0.82);
    for (const sz of [-1, 1]) {
      const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), winM);
      wMesh.position.set(wx, hallH * 0.52, sz * (hallD * 0.5 + 0.03));
      if (sz < 0) wMesh.rotation.y = Math.PI;
      tower.add(wMesh);
    }
  }
  addBracketRow(tower, hallW, hallH - 0.12, hallD * 0.5 + 0.14, 7, PAL.vermilion);
  addBracketRow(tower, hallW, hallH - 0.12, -(hallD * 0.5 + 0.14), 7, PAL.vermilion);

  // 下檐 + 二层小楼 + 重檐歇山大顶
  const lowerRoof = buildSweepingRoof(hallW + 0.6, hallD + 0.8, 1.55, { color: '#5b6367', wallColor: '#efe5d0', lift: 0.52 });
  lowerRoof.position.y = hallH;
  tower.add(lowerRoof);

  const upperBody = new THREE.Mesh(new THREE.BoxGeometry(hallW * 0.72, 2.1, hallD * 0.72), plasterM);
  upperBody.position.y = hallH + 2.1;
  upperBody.castShadow = true;
  tower.add(upperBody);

  const topRoof = buildSweepingRoof(hallW * 0.74, hallD * 0.74, 2.25, { color: '#555d61', wallColor: '#efe5d0', lift: 0.64 });
  topRoof.position.y = hallH + 3.15;
  tower.add(topRoof);

  // 「东水门」朱金大匾与城头仪旗
  const gatePlaque = makePlaqueMesh('东水门', 3.2, 0.88, 'vermilion');
  gatePlaque.position.set(0, hallH + 0.55, -(hallD * 0.5 + 0.85));
  gatePlaque.rotation.y = Math.PI;
  tower.add(gatePlaque);

  for (const sx of [-5.8, 5.8]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 4.8, 6), verm);
    pole.position.set(sx, 2.4, -(hallD * 0.5 + 0.7));
    tower.add(pole);
    const fl = makeBannerMesh('汴', 0.75, 2.0, 'wine');
    fl.position.set(sx, 3.6, -(hallD * 0.5 + 0.7));
    fl.userData.phase = sx;
    tower.add(fl);
  }
  for (let i = -2; i <= 2; i++) {
    const lan = makeLantern(1.1);
    lan.position.set(i * 2.5, hallH - 0.35, -(hallD * 0.5 + 0.65));
    tower.add(lan);
  }
  g.add(tower);
  return g;
}

/* ───────── 核心奇观：北宋无柱编木拱「虹桥」（丹雘飞虹 + 雁翅石台 + 桥上市肆） ───────── */
export const BRIDGE_CFG = {
  span: 18.8,      // 横跨 15.6m 河面并自然接入两岸石台
  width: 4.8,      // 宽敞可设桥头小摊与双向行人
  rise: 4.45,      // 拱高足以令大船倒桅险险穿过
  deckThick: 0.24,
  rotY: 0.22,      // 微微斜跨汴河，展现编木拱侧面层次
  baseY: 0.48,     // 与两岸御街地面无缝衔接
};

export function bridgeArcY(u) {
  return BRIDGE_CFG.baseY + Math.sin(Math.PI * u) * BRIDGE_CFG.rise;
}

export function buildRainbowBridge() {
  const g = new THREE.Group();
  const { span, width, deckThick, baseY } = BRIDGE_CFG;
  const redWood = matTex('wood', PAL.bridgeRed, [2, 1]);
  const cedarWood = matTex('wood', PAL.bridgeWood, [2, 1]);
  const deckWoodA = matTex('wood', '#b99971', [2, 1]);
  const deckWoodB = matTex('wood', '#a98962', [2, 1]);
  const stoneM = matTex('masonry', '#bbb19e', [3, 2]);

  // 1. 真正的宋式「纵横相贯编木拱架」（两套交错折线拱骨 + 横贯木，无一根桥墩！）
  const ribXs = [-1.85, -0.92, 0, 0.92, 1.85];
  const addArchSystem = (segs, yScale, yOff, beamMat, rad) => {
    for (let s = 0; s < segs; s++) {
      const u0 = 0.03 + (s / segs) * 0.94;
      const u1 = 0.03 + ((s + 1) / segs) * 0.94;
      const z0 = -span * 0.5 + u0 * span;
      const z1 = -span * 0.5 + u1 * span;
      const y0 = baseY + Math.sin(Math.PI * u0) * BRIDGE_CFG.rise * yScale + yOff;
      const y1 = baseY + Math.sin(Math.PI * u1) * BRIDGE_CFG.rise * yScale + yOff;
      const len = Math.hypot(y1 - y0, z1 - z0);
      const ang = -Math.atan2(y1 - y0, z1 - z0);
      for (const rx of ribXs) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len * 1.06, 7), beamMat);
        log.rotation.x = Math.PI / 2 + ang;
        log.position.set(rx, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
        log.castShadow = true;
        g.add(log);
      }
      // 节点处粗大横贯木（穿榫编织特征）
      if (s > 0) {
        const cross = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.05, rad * 1.05, width + 0.5, 8), cedarWood);
        cross.rotation.z = Math.PI / 2;
        cross.position.set(0, y0, z0);
        cross.castShadow = true;
        g.add(cross);
      }
    }
  };
  // 系统一：五节主丹雘大拱骨；系统二：四节交错编木副拱骨
  addArchSystem(5, 0.88, -0.34, redWood, 0.145);
  addArchSystem(4, 0.78, -0.58, cedarWood, 0.125);

  // 拱腹立撑短木（连接拱骨与桥面）
  for (let i = 1; i < 11; i++) {
    const u = i / 11;
    const z = -span * 0.5 + u * span;
    const topY = bridgeArcY(u) - 0.1;
    const botY = baseY + Math.sin(Math.PI * u) * BRIDGE_CFG.rise * 0.85 - 0.36;
    const sh = Math.max(0.18, topY - botY);
    for (const rx of [-1.85, 0, 1.85]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, sh, 0.14), cedarWood);
      strut.position.set(rx, (topY + botY) * 0.5, z);
      g.add(strut);
    }
  }

  // 2. 拱形桥面木板（密铺横木板 + 车辙护条）
  const N = 48;
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N;
    const z0 = -span * 0.5 + u0 * span, z1 = -span * 0.5 + u1 * span;
    const y0 = bridgeArcY(u0), y1 = bridgeArcY(u1);
    const len = Math.hypot(y1 - y0, z1 - z0);
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(width, deckThick, len * 1.08),
      i % 2 === 0 ? deckWoodA : deckWoodB
    );
    seg.position.set(0, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    seg.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
    seg.castShadow = seg.receiveShadow = true;
    g.add(seg);
  }

  // 3. 丹雘寻杖望柱栏杆 + 桥头四盏朱漆红灯笼
  const postN = 28;
  for (const side of [-1, 1]) {
    const px = side * (width * 0.5 - 0.12);
    for (let i = 0; i <= postN; i++) {
      const u = i / postN;
      const z = -span * 0.5 + u * span;
      const y = bridgeArcY(u);
      const isMajor = i % 4 === 0;
      const ph = isMajor ? 0.96 : 0.72;
      const post = new THREE.Mesh(new THREE.BoxGeometry(isMajor ? 0.14 : 0.08, ph, isMajor ? 0.14 : 0.08), redWood);
      post.position.set(px, y + ph * 0.5, z);
      post.castShadow = true;
      g.add(post);
      if (isMajor) {
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), mat('#d5be90'));
        finial.position.set(px, y + ph + 0.06, z);
        g.add(finial);
      }
      if (i === 0 || i === postN || i === Math.floor(postN / 2)) {
        const lan = makeLantern(0.85);
        lan.position.set(px + side * 0.18, y + ph + 0.18, z);
        g.add(lan);
      }
    }
    // 双层弧形扶手
    for (const railOff of [0.38, 0.72]) {
      for (let i = 0; i < postN; i++) {
        const u0 = i / postN, u1 = (i + 1) / postN;
        const z0 = -span * 0.5 + u0 * span, z1 = -span * 0.5 + u1 * span;
        const y0 = bridgeArcY(u0) + railOff, y1 = bridgeArcY(u1) + railOff;
        const len = Math.hypot(y1 - y0, z1 - z0);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, len * 1.08), redWood);
        rail.position.set(px, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
        rail.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
        g.add(rail);
      }
    }
  }

  // 4. 雁翅石桥台与无缝接地缓坡踏道（告别悬空灰方块）
  for (const sz of [-1, 1]) {
    const abZ = sz * (span * 0.5 + 0.65);
    const abut = new THREE.Mesh(new THREE.BoxGeometry(width + 1.5, 1.45, 2.2), stoneM);
    abut.position.set(0, baseY - 0.58, abZ);
    abut.castShadow = abut.receiveShadow = true;
    g.add(abut);
    // 缓坡引桥衔接街面
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.28, 2.4), stoneM);
    ramp.position.set(0, baseY + 0.02, sz * (span * 0.5 + 1.65));
    ramp.rotation.x = -sz * 0.14;
    ramp.receiveShadow = true;
    g.add(ramp);
  }

  // 5. 桥面两侧特色摊贩油布伞与货案（《清明上河图》虹桥桥面市肆）
  const stallSpecs = [
    { u: 0.22, sx: -1, col: '#b34b35' },
    { u: 0.76, sx: -1, col: '#5a7a6a' },
    { u: 0.25, sx:  1, col: '#c49648' },
    { u: 0.74, sx:  1, col: '#4a657a' },
  ];
  for (const st of stallSpecs) {
    const z = -span * 0.5 + st.u * span;
    const y = bridgeArcY(st.u) + deckThick * 0.5;
    const x = st.sx * (width * 0.5 - 0.62);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.58, 1.05), cedarWood);
    desk.position.set(x, y + 0.29, z);
    desk.castShadow = true;
    g.add(desk);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 1.95, 6), cedarWood);
    pole.position.set(x, y + 1.05, z);
    g.add(pole);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.36, 10), mat(st.col, { roughness: 0.9 }));
    umb.position.set(x, y + 2.02, z);
    umb.castShadow = true;
    g.add(umb);
  }

  return g;
}

/* ───────── 3D 微缩宋代人物（立体可动关节、宋式冠服、告别怪异纸片黑人） ───────── */
export function buildSongPerson(opts = {}) {
  const g = new THREE.Group();
  const role = opts.role || pick(['scholar', 'common', 'female', 'porter', 'official']);
  const scale = opts.scale ?? (role === 'child' ? 0.68 : rr(0.92, 1.06));
  const skinM = mat(pick(PAL.skin), { roughness: 0.86 });
  const hairM = mat(PAL.hair, { roughness: 0.9 });

  let robeCol = opts.color;
  if (!robeCol) {
    if (role === 'female') robeCol = pick(PAL.robeFemale);
    else if (role === 'scholar') robeCol = pick(PAL.robeScholar);
    else if (role === 'official') robeCol = pick(PAL.robeOfficial);
    else robeCol = pick(PAL.robeCommon);
  }
  // 肤色与精绘面容统一（头颈浑然一体，毫无色差）
  const matchedSkinM = mat(role === 'female' ? '#f0cbb0' : '#e8c1a2', { roughness: 0.80 });
  const robeM = mat(robeCol, { roughness: 0.88 });
  const blouseCol = pick(['#f6eee0', '#e7ede4', '#f5e0e0', '#e8ecf2']);
  const blouseM = role === 'female' ? mat(blouseCol, { roughness: 0.86 }) : robeM;
  const sashM = mat(role === 'female' ? '#e8d4b2' : '#3a2d22', { roughness: 0.88 });

  const bodyRoot = new THREE.Group();
  g.add(bodyRoot);

  // 双腿与布靴/绣履（带真实脚掌，稳稳踩实青石板）
  const pantCol = role === 'female' ? '#efe4d0' : '#3a322a';
  const shoeM = mat(role === 'female' ? '#8c3b36' : '#241e1a', { roughness: 0.86 });
  const legL = new THREE.Group(); legL.position.set(-0.076, 0.42, 0);
  const legLM = new THREE.Mesh(GEO.limb, mat(pantCol)); legLM.position.y = -0.20; legL.add(legLM);
  const shoeL = new THREE.Mesh(GEO.shoe, shoeM); shoeL.position.set(0, -0.39, 0.025); legL.add(shoeL);
  const legR = new THREE.Group(); legR.position.set(0.076, 0.42, 0);
  const legRM = new THREE.Mesh(GEO.limb, mat(pantCol)); legRM.position.y = -0.20; legR.add(legRM);
  const shoeR = new THREE.Mesh(GEO.shoe, shoeM); shoeR.position.set(0, -0.39, 0.025); legR.add(shoeR);
  bodyRoot.add(legL, legR);

  // 宋式服饰：女子双色高腰宋制襦裙（浅色短襦+矿物色百褶长裙）/ 男子交领宽袍 / 脚夫短褐
  if (role === 'female') {
    const skirt = new THREE.Mesh(GEO.bodyFemaleSkirt, robeM);
    skirt.position.y = 0.58; skirt.castShadow = true;
    const blouse = new THREE.Mesh(GEO.bodyFemaleTop, blouseM);
    blouse.position.y = 0.96; blouse.castShadow = true;
    bodyRoot.add(skirt, blouse);
  } else {
    const torsoGeo = role === 'porter' ? GEO.bodyShort : GEO.bodyMale;
    const torsoY = role === 'porter' ? 0.74 : 0.70;
    const torso = new THREE.Mesh(torsoGeo, robeM);
    torso.position.y = torsoY;
    torso.castShadow = true;
    bodyRoot.add(torso);
  }

  // 精致贴合领口与交领滚边（彻底告别厚重白圈！）
  const collarM = mat('#f4ecdc', { roughness: 0.86 });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.015, 6, 14), collarM);
  collar.rotation.x = Math.PI / 2.15;
  collar.position.set(0, role === 'porter' ? 1.04 : 1.075, 0.012);
  bodyRoot.add(collar);
  if (role !== 'porter') {
    // 宋式交领右衽 V 字滚边（女子配雅致绛红/黛青滚边，男子配素绢滚边）
    const lapelM = role === 'female' ? mat(robeCol, { roughness: 0.85 }) : collarM;
    for (const sx of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.17, 0.014), lapelM);
      lapel.position.set(sx * 0.032, 0.99, 0.134);
      lapel.rotation.z = -sx * 0.36;
      bodyRoot.add(lapel);
    }
  }

  // 严丝合缝腰带（半径精确包覆腰线外侧，零穿模 Z-fighting！）
  const sashTopR = role === 'female' ? 0.149 : role === 'porter' ? 0.158 : 0.164;
  const sashBotR = role === 'female' ? 0.172 : role === 'porter' ? 0.166 : 0.180;
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(sashTopR, sashBotR, 0.068, 14), sashM);
  sash.position.y = role === 'female' ? 0.84 : 0.77;
  bodyRoot.add(sash);
  if (role !== 'porter') {
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.32, 0.020), sashM);
    ribbon.position.set(0.01, role === 'female' ? 0.65 : 0.60, role === 'female' ? 0.182 : 0.178);
    ribbon.rotation.x = -0.18;
    bodyRoot.add(ribbon);
    if (role === 'scholar' || role === 'official') {
      const jade = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), mat('#6fa896', { roughness: 0.35 }));
      jade.position.set(-0.125, 0.70, 0.138);
      bodyRoot.add(jade);
    }
  }

  // 温婉溜肩 + 无缝衔接双臂 + 温润小手（柔和融入肩线，自然垂落）
  const sleeveGeo = role === 'porter' ? GEO.armShort : GEO.arm;
  const armX = role === 'female' ? 0.125 : 0.140;
  const armY = role === 'porter' ? 0.94 : 0.975;
  const sleeveM = role === 'female' ? blouseM : robeM;

  const armLPivot = new THREE.Group();
  armLPivot.position.set(-armX, armY, 0);
  armLPivot.rotation.z = -0.09;
  const shL = new THREE.Mesh(GEO.shoulder, sleeveM); shL.scale.set(0.95, 0.90, 0.95); armLPivot.add(shL);
  const armL = new THREE.Mesh(sleeveGeo, sleeveM); armL.position.y = -0.175; armLPivot.add(armL);
  const handL = new THREE.Mesh(GEO.hand, matchedSkinM); handL.position.y = -0.355; armLPivot.add(handL);

  const armRPivot = new THREE.Group();
  armRPivot.position.set(armX, armY, 0);
  armRPivot.rotation.z = 0.09;
  const shR = new THREE.Mesh(GEO.shoulder, sleeveM); shR.scale.set(0.95, 0.90, 0.95); armRPivot.add(shR);
  const armR = new THREE.Mesh(sleeveGeo, sleeveM); armR.position.y = -0.175; armRPivot.add(armR);
  const handR = new THREE.Mesh(GEO.hand, matchedSkinM); handR.position.y = -0.355; armRPivot.add(handR);
  bodyRoot.add(armLPivot, armRPivot);

  // 温润脖颈（与面容同色温，无缝连接肩胸与头颅）
  const neck = new THREE.Mesh(GEO.neck, matchedSkinM);
  neck.position.y = 1.12;
  bodyRoot.add(neck);

  // 工笔彩塑精绘面容头部（含远山眉、点睛杏眼、桃花腮红/美髯、柔顺青丝！）
  const faceKind = role === 'female' ? 'female' : (role === 'official' || (role === 'scholar' && rnd() < 0.35)) ? 'bearded' : 'male';
  const head = new THREE.Mesh(GEO.head, getCharacterFaceMat(faceKind));
  head.scale.set(0.96, 1.05, 0.98);
  head.position.y = 1.24;
  head.castShadow = true;
  bodyRoot.add(head);

  const hat = opts.hat || (
    role === 'official' ? 'futou' :
    role === 'scholar' ? 'dongpo' :
    role === 'female' ? 'bun' :
    role === 'porter' ? 'douli' :
    pick(['douli', 'futou', 'bun', 'cloth'])
  );

  if (hat === 'douli') {
    const brim = new THREE.Mesh(GEO.douli, mat('#c9ad74', { roughness: 0.9 }));
    brim.position.y = 1.36;
    brim.castShadow = true;
    bodyRoot.add(brim);
  } else if (hat === 'futou') {
    // 宋代圆润直脚展翅幞头
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.138, 0.12, 12), hairM);
    cap.position.y = 1.34;
    const crownTop = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM);
    crownTop.position.y = 1.39;
    const wings = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.026, 0.036), hairM);
    wings.position.set(0, 1.34, -0.03);
    bodyRoot.add(cap, crownTop, wings);
  } else if (hat === 'dongpo') {
    // 儒雅曲线宋式东坡巾（告别呆板黑方块！）
    const capBase = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.138, 0.13, 12), hairM);
    capBase.position.y = 1.35;
    const capCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.09, 10), hairM);
    capCrest.scale.set(0.85, 1, 1.12);
    capCrest.position.set(0, 1.44, -0.01);
    const backFlap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.03), hairM);
    backFlap.position.set(0, 1.24, -0.13); backFlap.rotation.x = 0.25;
    bodyRoot.add(capBase, capCrest, backFlap);
  } else if (hat === 'bun') {
    // 仕女宋式高云髻 + 鎏金步摇发簪 + 珍珠鬓花
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), hairM);
    bun.position.set(0, 1.38, -0.03);
    bodyRoot.add(bun);
    if (role === 'female') {
      const topBun = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 6), hairM);
      topBun.position.set(0, 1.44, -0.02);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.26, 6), mat('#e4bd58', { metalness: 0.65, roughness: 0.3 }));
      pin.rotation.z = Math.PI / 2.2; pin.position.set(0, 1.39, -0.03);
      const flower = new THREE.Mesh(new THREE.SphereGeometry(0.026, 7, 6), mat('#f2a4b0'));
      flower.position.set(0.075, 1.37, 0.04);
      bodyRoot.add(topBun, pin, flower);
    }
  } else {
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.146, 0.085, 12), mat('#dfd4be'));
    wrap.position.y = 1.33;
    bodyRoot.add(wrap);
  }

  // 特色随身物件（扁担补齐真实麻绳，告别悬空箩筐！）
  if (opts.prop === 'pole' || (role === 'porter' && !opts.prop)) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.65, 6), mat('#9e7b4b'));
    pole.rotation.x = Math.PI / 2;
    pole.position.set(0.15, 1.02, 0);
    bodyRoot.add(pole);
    const ropeM = mat('#b69d72');
    for (const sz of [-0.74, 0.74]) {
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.15, 0.28, 10), mat('#b8945e'));
      basket.position.set(0.15, 0.61, sz);
      bodyRoot.add(basket);
      for (const rx of [-0.08, 0.08]) {
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.40, 4), ropeM);
        rope.position.set(0.15 + rx * 0.5, 0.83, sz);
        rope.rotation.z = rx * 1.4;
        bodyRoot.add(rope);
      }
    }
  } else if (opts.prop === 'parasol') {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.1, 5), mat('#6e4b30'));
    stick.position.set(0.18, 1.48, 0.12);
    bodyRoot.add(stick);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.22, 10), mat(pick(['#c89c52', '#a84b3a', '#6d8a78'])));
    top.position.set(0.18, 1.98, 0.12);
    top.castShadow = true;
    bodyRoot.add(top);
  } else if (opts.prop === 'oar') {
    const bambooPole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 3.2, 5), mat('#b3955c'));
    bambooPole.rotation.x = 0.65;
    bambooPole.position.set(0.16, 1.05, 0.9);
    bodyRoot.add(bambooPole);
  }

  // 柔和落地接触阴影（让微缩人物立刻“踩实”在石板上）
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), CONTACT_SHADOW_MAT);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.018;
  g.add(shadow);

  // 雨雪天自动撑开的宋代油纸伞（无挑担/遮阳伞的行人自动装配）
  let rainUmbrella = null;
  if (opts.allowUmbrella && role !== 'porter' && opts.prop !== 'parasol' && opts.prop !== 'oar') {
    rainUmbrella = new THREE.Group();
    rainUmbrella.position.set(0.20, 1.05, 0.14);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.96, 5), mat('#6b482e'));
    stick.position.y = 0.48;
    const canopyCol = pick(['#cfa256', '#a84636', '#698778', '#e6ddc6', '#b86c52']);
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.22, 12), mat(canopyCol, { roughness: 0.84, snowStrength: 0.85 }));
    canopy.position.y = 0.92;
    canopy.castShadow = true;
    rainUmbrella.add(stick, canopy);
    rainUmbrella.visible = false;
    rainUmbrella.scale.setScalar(0.01);
    bodyRoot.add(rainUmbrella);
  }

  g.scale.setScalar(scale);
  g.userData = { bodyRoot, legL, legR, armLPivot, armRPivot, scale, rainUmbrella };
  return g;
}

export function animateSongPerson(p, phase, mode = 'walk') {
  const u = p.userData;
  if (!u || !u.legL) return;
  if (mode === 'walk') {
    const s = Math.sin(phase);
    u.legL.rotation.x = s * 0.48;
    u.legR.rotation.x = -s * 0.48;
    u.armLPivot.rotation.x = -s * 0.36;
    u.armRPivot.rotation.x = s * 0.36;
    u.bodyRoot.position.y = Math.abs(s) * 0.035;
  } else if (mode === 'wave') {
    u.armRPivot.rotation.x = -2.25 + Math.sin(phase * 2.4) * 0.32;
    u.armRPivot.rotation.z = -0.25 + Math.cos(phase * 2.4) * 0.18;
    u.armLPivot.rotation.x = -0.65;
    u.bodyRoot.rotation.x = 0.14;
  } else if (mode === 'pole') {
    const thrust = Math.sin(phase * 1.8);
    u.armLPivot.rotation.x = -0.95 + thrust * 0.25;
    u.armRPivot.rotation.x = -1.15 + thrust * 0.25;
    u.bodyRoot.rotation.x = 0.16 + thrust * 0.08;
  } else {
    u.armLPivot.rotation.x = Math.sin(phase * 0.6) * 0.08;
    u.armRPivot.rotation.x = -Math.sin(phase * 0.6) * 0.08;
  }
}

/* ───────── 主角巨船：汴河倒桅过桥大漕船（ sculpted 船壳 + 竹篾拱篷 + 倒桅 + 8名撑篙船工） ───────── */
export function buildHeroShip() {
  const g = new THREE.Group();
  const hullM = matTex('wood', '#8d643f', [4, 2]);
  const trimM = matTex('wood', '#5a3c24', [3, 1]);
  const deckM = matTex('wood', '#b99668', [3, 2]);
  const bambooM = matTex('bamboo', '#cbb180', [4, 2], { side: THREE.DoubleSide });
  const winM = makeWindowMat(1.25);

  // 1. 雕刻曲面船体（用横向分段挤出平滑平底翘首宋船轮廓，长 13.5m，宽 3.1m）
  const shipLen = 13.4;
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-6.7, 0.0);
  hullShape.quadraticCurveTo(-5.8, -0.42, -3.2, -0.45);
  hullShape.lineTo(3.4, -0.45);
  hullShape.quadraticCurveTo(5.9, -0.42, 6.7, 0.38);  // 翘起船艏
  hullShape.lineTo(6.3, 1.15);
  hullShape.quadraticCurveTo(3.5, 0.85, 0, 0.82);
  hullShape.quadraticCurveTo(-3.8, 0.85, -6.5, 1.32); // 高耸船艉
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 2.8,
    bevelEnabled: true,
    bevelThickness: 0.26,
    bevelSize: 0.18,
    bevelSegments: 3,
  });
  hullGeo.translate(0, 0, -1.4);
  const hull = new THREE.Mesh(hullGeo, hullM);
  hull.position.y = 0.22;
  hull.castShadow = hull.receiveShadow = true;
  g.add(hull);

  // 船舷护木与甲板
  const deck = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.12, 2.75), deckM);
  deck.position.set(-0.2, 0.98, 0);
  deck.receiveShadow = true;
  g.add(deck);
  for (const sz of [-1, 1]) {
    const gunwale = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.26, 0.14), trimM);
    gunwale.position.set(0, 1.18, sz * 1.44);
    g.add(gunwale);
  }

  // 2. 竹篾拱形大船篷（《清明上河图》宋船灵魂特征）
  const cabinLen = 5.8, cabinR = 1.38;
  const archGeo = new THREE.CylinderGeometry(cabinR, cabinR, cabinLen, 16, 1, true, 0, Math.PI);
  archGeo.rotateZ(Math.PI / 2);
  archGeo.rotateX(-Math.PI / 2);
  const cabinRoof = new THREE.Mesh(archGeo, bambooM);
  cabinRoof.scale.set(1, 0.72, 1.0);
  cabinRoof.position.set(-0.8, 1.48, 0);
  cabinRoof.castShadow = true;
  g.add(cabinRoof);

  // 船舱木壁与发光格窗
  const cabinWall = new THREE.Mesh(new THREE.BoxGeometry(cabinLen * 0.96, 0.86, 2.52), trimM);
  cabinWall.position.set(-0.8, 1.4, 0);
  g.add(cabinWall);
  for (const sz of [-1, 1]) {
    for (let k = -1; k <= 1; k++) {
      const cw = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.48), winM);
      cw.position.set(-0.8 + k * 1.7, 1.46, sz * 1.28);
      if (sz < 0) cw.rotation.y = Math.PI;
      g.add(cw);
    }
  }
  // 篷顶加固竹弓条
  for (let k = 0; k < 5; k++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(cabinR * 1.01, 0.04, 6, 16, Math.PI), trimM);
    rib.rotation.y = Math.PI / 2;
    rib.scale.set(1, 0.72, 1);
    rib.position.set(-3.4 + k * 1.3, 1.48, 0);
    g.add(rib);
  }

  // 3. 船尾舵楼与巨舵
  const stern = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.1, 2.3), trimM);
  stern.position.set(-5.0, 1.65, 0);
  stern.castShadow = true;
  g.add(stern);
  const rudder = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.22), trimM);
  rudder.position.set(-6.9, 1.1, 0);
  rudder.rotation.z = 0.22;
  g.add(rudder);

  // 4. 标志性「倒桅」（高大双脚人字桅杆正往船尾方向急急放倒！）
  const mastPivot = new THREE.Group();
  mastPivot.position.set(2.3, 1.15, 0);
  mastPivot.rotation.z = 1.08; // 向船尾倾斜放倒，险险避开虹桥拱顶
  for (const sz of [-0.42, 0.42]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.095, 7.6, 7), mat('#6c4b2f'));
    leg.position.set(0, 3.8, sz * 0.5);
    leg.rotation.x = -sz * 0.08;
    leg.castShadow = true;
    mastPivot.add(leg);
  }
  // 收拢卷起的风帆布包
  const furledSail = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 4.2, 8), mat('#dfd3b8'));
  furledSail.position.set(0.2, 4.2, 0);
  mastPivot.add(furledSail);
  g.add(mastPivot);

  // 5. 船头粮袋与红灯笼
  for (let i = 0; i < 4; i++) {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), mat('#cbb790'));
    sack.scale.set(1.2, 0.65, 0.9);
    sack.position.set(3.4 + (i % 2) * 0.55, 1.18 + Math.floor(i / 2) * 0.25, (i % 2 ? -0.45 : 0.45));
    g.add(sack);
  }
  const bowLan = makeLantern(1.0);
  bowLan.position.set(5.9, 1.95, 0);
  g.add(bowLan);
  const bowPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.1, 5), trimM);
  bowPost.position.set(5.9, 1.5, 0);
  g.add(bowPost);

  // 6. 8 名神态紧张的船工（篷顶撑篙 + 船头抛缆 + 船尾把舵）
  const crew = [];
  const crewSpecs = [
    { x: 0.4,  y: 2.38, z:  0.45, ry:  Math.PI / 2, mode: 'pole', prop: 'oar' },
    { x: -0.9, y: 2.38, z: -0.45, ry:  Math.PI / 2, mode: 'pole', prop: 'oar' },
    { x: 1.5,  y: 2.32, z:  0.0,  ry:  Math.PI / 2, mode: 'wave' },
    { x: 4.5,  y: 1.05, z:  0.55, ry:  Math.PI / 2, mode: 'pole', prop: 'oar' },
    { x: 4.9,  y: 1.05, z: -0.42, ry:  Math.PI / 2, mode: 'wave' },
    { x: -5.4, y: 2.15, z:  0.0,  ry:  Math.PI / 2, mode: 'pole' },
  ];
  for (const cs of crewSpecs) {
    const p = buildSongPerson({ role: 'porter', hat: 'douli', prop: cs.prop || 'none', scale: 0.92 });
    p.position.set(cs.x, cs.y, cs.z);
    p.rotation.y = cs.ry;
    g.add(p);
    crew.push({ mesh: p, mode: cs.mode, phase: rnd() * 6.28 });
  }

  g.userData = { crew, mastPivot };
  return g;
}

/* ───────── 汴河往来漕船与乌篷小舟 ───────── */
export function buildRiverBoat(kind = 'cargo') {
  const g = new THREE.Group();
  const isSampan = kind === 'sampan';
  const len = isSampan ? 4.8 : 7.6;
  const wid = isSampan ? 1.35 : 2.1;
  const hullM = matTex('wood', isSampan ? '#6d4c32' : '#8a623d', [3, 1]);
  const trimM = matTex('wood', '#4d3420', [2, 1]);
  const canopyM = isSampan ? mat('#33383a', { roughness: 0.85, side: THREE.DoubleSide }) : matTex('bamboo', '#cbb182', [3, 1], { side: THREE.DoubleSide });

  const s = new THREE.Shape();
  const hl = len * 0.5;
  s.moveTo(-hl, 0.05);
  s.quadraticCurveTo(-hl * 0.7, -0.28, 0, -0.28);
  s.quadraticCurveTo(hl * 0.7, -0.28, hl, 0.25);
  s.lineTo(hl * 0.9, 0.72);
  s.quadraticCurveTo(0, 0.56, -hl * 0.92, 0.78);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, { depth: wid, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.1, bevelSegments: 2 });
  geo.translate(0, 0, -wid * 0.5);
  const hull = new THREE.Mesh(geo, hullM);
  hull.position.y = 0.15;
  hull.castShadow = hull.receiveShadow = true;
  g.add(hull);

  // 船篷
  const cLen = len * 0.44, cR = wid * 0.48;
  const cGeo = new THREE.CylinderGeometry(cR, cR, cLen, 12, 1, true, 0, Math.PI);
  cGeo.rotateZ(Math.PI / 2);
  cGeo.rotateX(-Math.PI / 2);
  const canopy = new THREE.Mesh(cGeo, canopyM);
  canopy.scale.set(1, 0.76, 1);
  canopy.position.set(-len * 0.04, 0.82, 0);
  canopy.castShadow = true;
  g.add(canopy);

  // 船头灯笼
  const lan = makeLantern(0.72);
  lan.position.set(hl * 0.76, 1.15, 0);
  g.add(lan);

  // 摇橹船夫
  const boatman = buildSongPerson({ role: 'porter', hat: 'douli', prop: 'none', scale: 0.86 });
  boatman.position.set(-hl * 0.62, 0.66, 0);
  boatman.rotation.y = Math.PI / 2;
  g.add(boatman);

  const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.4, 5), trimM);
  oar.rotation.z = 0.75;
  oar.position.set(-hl * 0.82, 0.75, 0.35);
  g.add(oar);

  g.userData = { boatman, oar };
  return g;
}

/* ───────── 汴河垂柳（宋画虬曲老干 + 国画点叶笔触层叠冠 + 工笔柳丝垂幕） ───────── */
const _brushCardGeo = new THREE.PlaneGeometry(1.0, 1.0);
const _curtainGeo = new THREE.PlaneGeometry(0.75, 1.85);
function addBrushCluster(parent, mats, x, y, z, s) {
  const m = mats[(Math.abs(Math.round((x + z) * 10)) % mats.length)];
  for (let k = 0; k < 2; k++) {
    const card = new THREE.Mesh(_brushCardGeo, m);
    card.scale.set(s * 1.18, s * 0.92, 1);
    card.position.set(x, y, z);
    card.rotation.y = k * (Math.PI * 0.5) + rnd() * 0.55;
    card.rotation.x = rr(-0.26, 0.26);
    parent.add(card);
  }
}

export function buildWillowTree(scale = 1.0, leanDir = 1) {
  const g = new THREE.Group();
  const barkM = matTex('wood', '#54402e', [1, 2]);
  const brushMats = getBrushFoliageMats('willow');
  const curtainM = getWillowCurtainMat();

  // 树底柔和接触荫影
  const gShad = new THREE.Mesh(new THREE.PlaneGeometry(3.4 * scale, 3.4 * scale), CONTACT_SHADOW_MAT);
  gShad.rotation.x = -Math.PI / 2; gShad.position.set(leanDir * 0.45 * scale, 0.022, 0);
  g.add(gShad);

  // 盘根倾斜弯曲主干
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanDir * 0.24 * scale, 1.05 * scale, 0.12 * scale),
    new THREE.Vector3(leanDir * 0.64 * scale, 2.38 * scale, -0.06 * scale),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.16 * scale, 8, false), barkM);
  trunk.castShadow = true;
  g.add(trunk);

  // 4 根苍劲分叉老枝
  const canopy = new THREE.Group();
  canopy.position.set(leanDir * 0.62 * scale, 2.32 * scale, 0);
  g.add(canopy);
  for (let b = 0; b < 4; b++) {
    const ba = (b / 4) * Math.PI * 2 + 0.35;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.038 * scale, 0.095 * scale, 1.32 * scale, 6), barkM);
    limb.position.set(Math.cos(ba) * 0.44 * scale, 0.38 * scale, Math.sin(ba) * 0.44 * scale);
    limb.rotation.z = -Math.cos(ba) * 0.62;
    limb.rotation.x = Math.sin(ba) * 0.62;
    canopy.add(limb);
  }

  // 14 组交叉国画点叶笔触叶簇（层叠氤氲、彻底告别几何多面体！）
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2 + rnd() * 0.45;
    const tier = i < 4 ? 0 : i < 10 ? 1 : 2;
    const rad = (tier === 0 ? rr(0.10, 0.48) : tier === 1 ? rr(0.68, 1.28) : rr(0.95, 1.48)) * scale;
    const hOff = (tier === 0 ? rr(0.95, 1.35) : tier === 1 ? rr(0.42, 0.88) : rr(0.02, 0.42)) * scale;
    addBrushCluster(canopy, brushMats, Math.cos(ang) * rad, hOff, Math.sin(ang) * rad, rr(1.18, 1.62) * scale);
  }

  // 12 帘工笔细密柳丝垂绦（半透明细长叶片随风轻拂）
  for (let f = 0; f < 12; f++) {
    const fa = (f / 12) * Math.PI * 2 + rnd() * 0.25;
    const fr = rr(0.78, 1.56) * scale;
    const strip = new THREE.Mesh(_curtainGeo, curtainM);
    const flen = rr(0.88, 1.32) * scale;
    strip.scale.set(rr(0.85, 1.25) * scale, flen, 1);
    strip.position.set(Math.cos(fa) * fr, rr(0.32, 0.68) * scale - flen * 0.85, Math.sin(fa) * fr);
    strip.rotation.y = fa + Math.PI / 2;
    canopy.add(strip);
  }

  g.userData = { canopy, phase: rnd() * 6.28 };
  return g;
}

/* ───────── 宋画杂树与春桃杏花树（国画点叶与桃花枝繁层叠，雅致通透） ───────── */
export function buildSpringTree(scale = 1.0, blossom = false) {
  const g = new THREE.Group();
  const barkM = matTex('wood', '#54402e', [1, 2]);
  const brushMats = getBrushFoliageMats(blossom ? 'blossom' : 'tree');

  const gShad = new THREE.Mesh(new THREE.PlaneGeometry(2.8 * scale, 2.8 * scale), CONTACT_SHADOW_MAT);
  gShad.rotation.x = -Math.PI / 2; gShad.position.y = 0.022;
  g.add(gShad);

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(rr(-0.14, 0.14) * scale, 1.05 * scale, rr(-0.12, 0.12) * scale),
    new THREE.Vector3(rr(-0.12, 0.12) * scale, 2.08 * scale, 0),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 8, 0.14 * scale, 7, false), barkM);
  trunk.castShadow = true;
  g.add(trunk);

  const canopy = new THREE.Group();
  canopy.position.y = 1.98 * scale;
  g.add(canopy);

  for (let b = 0; b < 3; b++) {
    const ba = (b / 3) * Math.PI * 2 + 0.5;
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.036 * scale, 0.082 * scale, 1.05 * scale, 6), barkM);
    br.position.set(Math.cos(ba) * 0.32 * scale, 0.34 * scale, Math.sin(ba) * 0.32 * scale);
    br.rotation.z = -Math.cos(ba) * 0.58;
    br.rotation.x = Math.sin(ba) * 0.58;
    canopy.add(br);
  }

  const n = blossom ? 13 : 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.5;
    const r = (i < 3 ? rr(0.05, 0.35) : rr(0.45, 1.02)) * scale;
    const y = (i < 3 ? rr(0.85, 1.25) : rr(0.22, 0.85)) * scale;
    addBrushCluster(canopy, brushMats, Math.cos(a) * r, y, Math.sin(a) * r, rr(1.05, 1.48) * scale);
  }
  g.userData = { canopy, phase: rnd() * 6.28 };
  return g;
}

/* ───────── 街市茶伞摊、八角石井与丝绸染坊晾架 ───────── */
export function buildStreetStall(col = null) {
  const g = new THREE.Group();
  const woodM = matTex('wood', PAL.timber, [1, 1]);
  const clothCol = col || pick(['#3d685e', '#a84734', '#c2974a', '#48627a', '#dfd2b4']);

  const table = new THREE.Mesh(new RoundedBoxGeometry(1.8, 0.74, 0.95, 2, 0.04), woodM);
  table.position.y = 0.37;
  table.castShadow = table.receiveShadow = true;
  g.add(table);

  // 桌布与点心茶具
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.08, 1.0), mat('#e8ddc4'));
  cloth.position.y = 0.76;
  g.add(cloth);
  for (let i = 0; i < 3; i++) {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.14, 8), mat(pick(['#5d8072', '#a85f42', '#d6c7a8'])));
    bowl.position.set(-0.48 + i * 0.48, 0.86, 0);
    g.add(bowl);
  }

  // 宋代大青布/油纸遮阳伞
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.35, 6), mat(PAL.timberDark));
  pole.position.set(-0.35, 1.18, -0.2);
  g.add(pole);
  const umbrella = new THREE.Mesh(new THREE.ConeGeometry(1.48, 0.45, 12), mat(clothCol, { roughness: 0.9 }));
  umbrella.position.set(-0.35, 2.36, -0.2);
  umbrella.castShadow = true;
  g.add(umbrella);

  const vendor = buildSongPerson({ role: 'common', scale: 0.94 });
  vendor.position.set(0.1, 0, -0.78);
  g.add(vendor);
  g.userData = { vendor };
  return g;
}

export function buildOctagonalWell() {
  const g = new THREE.Group();
  const stoneM = matTex('masonry', '#bdb3a0', [2, 1]);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.84, 0.76, 8), stoneM);
  rim.position.y = 0.38; rim.castShadow = rim.receiveShadow = true; g.add(rim);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 8), mat('#2f4f4c', { roughness: 0.25 }));
  water.position.y = 0.62; g.add(water);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.28, 8), mat(PAL.timber));
  bucket.position.set(0.86, 0.14, 0.25); g.add(bucket);
  return g;
}

export function buildDyeRack() {
  const g = new THREE.Group();
  const woodM = mat(PAL.timberDark);
  const cols = ['#a83b2c', '#3c6878', '#c79b44', '#567a64'];
  for (let i = 0; i < 4; i++) {
    const x = -1.65 + i * 1.1;
    const silk = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 2.35), mat(cols[i], { roughness: 0.9, side: THREE.DoubleSide }));
    silk.position.set(x, 1.55, 0);
    silk.castShadow = true;
    g.add(silk);
  }
  for (const sx of [-2.3, 2.3]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 3.0, 6), woodM);
    p.position.set(sx, 1.5, 0); g.add(p);
  }
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.9, 6), woodM);
  top.rotation.z = Math.PI / 2; top.position.y = 2.82; g.add(top);
  return g;
}

/* ───────── 城门西域骆驼商队（清明上河图经典母题） ───────── */
export function buildCamel() {
  const g = new THREE.Group();
  const furM = mat('#b68c58', { roughness: 0.94 });
  const darkFur = mat('#8c663a', { roughness: 0.95 });
  const packM = mat(pick(['#8f3829', '#3f6170', '#a88342']), { roughness: 0.9 });

  const body = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.72, 0.56, 2, 0.16), furM);
  body.position.y = 1.25; body.castShadow = true; g.add(body);
  // 双峰
  for (const hx of [-0.32, 0.32]) {
    const hump = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.38, 7), darkFur);
    hump.position.set(hx, 1.72, 0); g.add(hump);
  }
  // 两侧丝绸货包
  for (const sz of [-0.4, 0.4]) {
    const pack = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.48, 0.32, 2, 0.06), packM);
    pack.position.set(0, 1.32, sz); pack.castShadow = true; g.add(pack);
  }
  // 曲颈与昂首
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.85, 7), furM);
  neck.position.set(0.88, 1.52, 0); neck.rotation.z = -0.58; g.add(neck);
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.24, 0.22, 2, 0.06), furM);
  head.position.set(1.22, 1.9, 0); head.castShadow = true; g.add(head);

  const legs = [];
  for (const [lx, lz] of [[0.48, 0.18], [0.48, -0.18], [-0.48, 0.18], [-0.48, -0.18]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 1.05, 6), darkFur);
    leg.position.set(lx, 0.52, lz); leg.castShadow = true; g.add(leg);
    legs.push(leg);
  }
  g.userData = { legs };
  return g;
}

/* ───────── 宋代牛车与踏青花轿 ───────── */
export function buildOxCart() {
  const g = new THREE.Group();
  const woodM = matTex('wood', PAL.timber, [1, 1]);
  const darkM = mat(PAL.timberDark);

  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 1.15), woodM);
  bed.position.y = 0.68; bed.castShadow = true; g.add(bed);
  // 车篷与货物
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.6, 10, 1, true, 0, Math.PI), matTex('bamboo', '#cfb584', [2, 1], { side: THREE.DoubleSide }));
  arch.rotation.z = Math.PI / 2; arch.rotation.x = -Math.PI / 2;
  arch.position.set(-0.1, 0.78, 0); arch.castShadow = true; g.add(arch);

  const wheels = [];
  for (const sz of [-0.66, 0.66]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 12), darkM);
    w.rotation.x = Math.PI / 2; w.position.set(0, 0.44, sz); w.castShadow = true; g.add(w);
    wheels.push(w);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.08), darkM);
    shaft.position.set(1.65, 0.68, sz * 0.48); g.add(shaft);
  }
  // 健牛/毛驴
  const oxM = mat('#6e5c4c');
  const oxBody = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.62, 0.52, 2, 0.12), oxM);
  oxBody.position.set(2.3, 0.88, 0); oxBody.castShadow = true; g.add(oxBody);
  const oxHead = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.3, 0.28, 2, 0.06), oxM);
  oxHead.position.set(2.98, 1.06, 0); g.add(oxHead);
  for (const [lx, lz] of [[2.68, 0.16], [2.68, -0.16], [1.92, 0.16], [1.92, -0.16]]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.62, 5), darkM);
    l.position.set(lx, 0.31, lz); g.add(l);
  }
  g.userData = { wheels };
  return g;
}

export function buildSedanChair() {
  const g = new THREE.Group();
  const redM = mat('#9e3325');
  const woodM = mat(PAL.timberDark);
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.25, 0.95, 2, 0.05), redM);
  body.position.y = 1.15; body.castShadow = true; g.add(body);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.38, 4), mat('#3a3e42'));
  roof.rotation.y = Math.PI / 4; roof.position.y = 1.94; g.add(roof);
  // 清明踏青轿顶插柳枝
  const willowSprig = new THREE.Mesh(GEO.foliage, mat('#7c9854'));
  willowSprig.scale.set(0.32, 0.22, 0.32); willowSprig.position.set(0.35, 1.9, 0.22); g.add(willowSprig);
  for (const sz of [-0.52, 0.52]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.8, 6), woodM);
    pole.rotation.z = Math.PI / 2; pole.position.set(0, 0.95, sz); g.add(pole);
  }
  const p1 = buildSongPerson({ role: 'porter', hat: 'cloth', prop: 'none', scale: 0.92 });
  p1.position.set(1.55, 0, 0); p1.rotation.y = Math.PI / 2;
  const p2 = buildSongPerson({ role: 'porter', hat: 'cloth', prop: 'none', scale: 0.92 });
  p2.position.set(-1.55, 0, 0); p2.rotation.y = Math.PI / 2;
  g.add(p1, p2);
  g.userData = { bearers: [p1, p2] };
  return g;
}
