/* 《清明上河图 · 千年汴河长卷》—— 民国、八十年代与当代 10 款多样化标志建筑原型
 * 打破单一盒体重复感，让三个现代时代与北宋同样拥有丰富天际线与时代灵魂：
 *   民国：Art Deco 阶梯塔大戏院 / 石库门马头墙老字号 / 欧式孟莎坡顶洋行
 *   80s：弧壳拱顶红星礼堂电影院 / 红砖红瓦苏式邮电局 / 锯齿形天窗老厂房与红砖烟囱
 *   当代：流线旋转「天空之眼」超塔 / 钻石斜交网格斜切塔 / 悬挑空中连廊科技大厦 / 白色波浪美术馆 / 原木格栅江畔书房
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  mat, matTex, rr,
  LANTERN_MATS, WINDOW_MATS,
  makeWindowMat, makeCurtainWallMat, makeModernAtriumMat, makeEraSignMesh,
} from './materials.js';
import { buildSpringTree } from './builders.js';

/* ============================================================================
 *  壹 · 民国三大新增建筑原型
 * ============================================================================ */

/* 1. 大光明式 Art Deco 装饰艺术大戏院（阶梯塔冠 + 半圆发光霓虹雨篷 + 电影海报橱窗） */
export function buildArtDecoCinema(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? 11.4, d = opts.d ?? 7.4;
  const hMain = 9.2;
  const creamM = mat('#e5dac4', { roughness: 0.78 });
  const terraM = matTex('redbrick', '#c78c72', [4, 3]);
  const bronzeM = mat('#3c3228', { roughness: 0.45, metalness: 0.5 });
  const goldTrimM = mat('#c89d4e', { roughness: 0.38, metalness: 0.55 });
  const winM = makeWindowMat(1.25);
  const neonM = new THREE.MeshStandardMaterial({
    color: '#ffe5a8', emissive: new THREE.Color('#ffaa46'), emissiveIntensity: 0.35, roughness: 0.3,
  });
  LANTERN_MATS.push(neonM);

  // 台基与主厅体量
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.3, d + 0.6), creamM);
  plinth.position.y = 0.15; plinth.receiveShadow = true; g.add(plinth);

  const main = new THREE.Mesh(new THREE.BoxGeometry(w, hMain, d), creamM);
  main.position.y = 0.3 + hMain * 0.5; main.castShadow = main.receiveShadow = true; g.add(main);

  // 两侧赭红砖装饰翼墙 + 竖向 Art Deco 阶梯浮雕肋条
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.4, hMain - 0.8, d + 0.16), terraM);
    wing.position.set(sx * (w * 0.5 - 1.15), 0.3 + (hMain - 0.8) * 0.5, 0);
    wing.castShadow = true; g.add(wing);
  }
  for (let i = -3; i <= 3; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, hMain + 1.2, 0.28), goldTrimM);
    fin.position.set(i * 0.68, 0.3 + (hMain + 1.2) * 0.5, d * 0.5 + 0.08);
    g.add(fin);
  }

  // 三层阶梯收分 Art Deco 塔冠 + 竖向暖金霓虹灯条
  for (const [tw, th, ty] of [[5.6, 2.2, hMain + 1.4], [3.6, 2.1, hMain + 3.4], [1.7, 2.2, hMain + 5.2]]) {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(tw, th, 2.4), creamM);
    tier.position.set(0, ty, d * 0.5 - 1.2); tier.castShadow = true; g.add(tier);
    const band = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.16, 0.16, 2.52), goldTrimM);
    band.position.set(0, ty + th * 0.5, d * 0.5 - 1.2); g.add(band);
  }
  for (const sx of [-0.45, 0.45]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.2, 0.12), neonM);
    strip.position.set(sx, hMain + 3.6, d * 0.5 + 0.06); g.add(strip);
  }

  // 半圆突出发光戏院门头雨篷（Marquee）+ 大堂高窗 + 复古海报橱窗
  const marquee = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.55, 16, 1, false, -Math.PI * 0.5, Math.PI), bronzeM);
  marquee.position.set(0, 3.65, d * 0.5); marquee.castShadow = true; g.add(marquee);
  const marqGlow = new THREE.Mesh(new THREE.CylinderGeometry(2.86, 2.86, 0.24, 16, 1, true, -Math.PI * 0.48, Math.PI * 0.96), neonM);
  marqGlow.position.set(0, 3.65, d * 0.5); g.add(marqGlow);

  const lobby = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.2), winM);
  lobby.position.set(0, 1.9, d * 0.5 + 0.04); g.add(lobby);
  const tallWin = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.2), winM);
  tallWin.position.set(0, 6.6, d * 0.5 + 0.04); g.add(tallWin);

  for (const sx of [-3.9, 3.9]) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.1, 0.18), bronzeM);
    box.position.set(sx, 1.95, d * 0.5 + 0.1); g.add(box);
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.82), winM);
    poster.position.set(sx, 1.95, d * 0.5 + 0.20); g.add(poster);
  }

  const sg = makeEraSignMesh(opts.name || '大光明大戏院', 5.6, 1.15, { bg: '#6e1d18', fg: '#ffe59c', border: '#e3b558', glow: true });
  sg.position.set(0, 4.55, d * 0.5 + 2.45); g.add(sg);
  if (opts.vSign) {
    const vs = makeEraSignMesh(opts.vSign, 0.9, 3.6, { vertical: true, bg: '#1e1612', fg: '#ffd982', border: '#d4a348', glow: true });
    vs.position.set(w * 0.5 + 0.52, 7.6, d * 0.5 + 0.25); g.add(vs);
    for (const dy of [-1.25, 1.25]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.08), bronzeM);
      arm.position.set(w * 0.5 + 0.22, 7.6 + dy, d * 0.5 + 0.25); g.add(arm);
    }
  }
  return g;
}

/* 2. 海派石库门 / 马头墙中西合璧老字号（青红混砌砖墙 + 双坡青瓦 + 阶梯马头墙 + 雕花石拱门头） */
export function buildShikumenHouse(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? 10.2, d = opts.d ?? 6.6;
  const h = (opts.floors ?? 2) === 3 ? 8.2 : 6.0;
  const greyBrickM = matTex('masonry', '#9e9c96', [4, 3]);
  const redBandM = matTex('redbrick', '#b86854', [4, 1]);
  const whiteWallM = matTex('wall', '#ebe2ce', [2, 2]);
  const tileM = matTex('tile', '#4d5458', [5, 3]);
  const stoneM = mat('#dcd4c2', { roughness: 0.85 });
  const woodD = mat('#362218', { roughness: 0.78 });
  const winM = makeWindowMat(opts.warmth ?? 1.0);

  // 主体青砖体量 + 经典红砖腰线
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), greyBrickM);
  body.position.y = h * 0.5; body.castShadow = body.receiveShadow = true; g.add(body);
  for (const by of [3.15, h - 0.35]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.38, d + 0.14), redBandM);
    band.position.y = by; g.add(band);
  }

  // 双坡青瓦屋顶
  const roofH = 2.2;
  const slopeLen = Math.hypot(d * 0.52, roofH);
  const ang = Math.atan2(roofH, d * 0.52);
  for (const sz of [-1, 1]) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.18, slopeLen), tileM);
    sl.position.set(0, h + roofH * 0.5, sz * d * 0.25);
    sl.rotation.x = sz * ang; sl.castShadow = true; g.add(sl);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, 0.24), mat('#3a3e42'));
  ridge.position.y = h + roofH + 0.04; g.add(ridge);

  // 两侧标志性白色阶梯马头墙（带青瓦压顶，剪影辨识度拉满！）
  for (const sx of [-1, 1]) {
    const mx = sx * (w * 0.5 + 0.06);
    for (const [md, mh, my] of [[d + 0.3, 0.9, h + 0.45], [d * 0.68, 1.0, h + 1.35], [d * 0.34, 1.1, h + 2.15]]) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.32, mh, md), whiteWallM);
      step.position.set(mx, my, 0); step.castShadow = true; g.add(step);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, md + 0.16), mat('#3c4246'));
      cap.position.set(mx, my + mh * 0.5 + 0.06, 0); g.add(cap);
    }
  }

  // 中央经典石库门欧式三角山花雕花石门框 + 黑漆双扇大门
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.1, 0.34), stoneM);
  doorFrame.position.set(0, 1.55, d * 0.5 + 0.08); g.add(doorFrame);
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-1.45, 0); pedShape.lineTo(0, 0.78); pedShape.lineTo(1.45, 0); pedShape.closePath();
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(pedShape, { depth: 0.34, bevelEnabled: false }), stoneM);
  ped.position.set(0, 3.08, d * 0.5 - 0.06); g.add(ped);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.45, 0.12), woodD);
  door.position.set(0, 1.24, d * 0.5 + 0.22); g.add(door);

  // 两侧与二层木百叶窗
  const winCols = 4;
  for (let i = 0; i < winCols; i++) {
    const wx = -w * 0.36 + (i / (winCols - 1)) * w * 0.72;
    const wf = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.65, 0.14), stoneM);
    wf.position.set(wx, 4.55, d * 0.5 + 0.05); g.add(wf);
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.4), winM);
    wp.position.set(wx, 4.55, d * 0.5 + 0.14); g.add(wp);
    if (Math.abs(wx) > 1.8) {
      const wp1 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.55), winM);
      wp1.position.set(wx, 1.75, d * 0.5 + 0.06); g.add(wp1);
    }
  }

  if (opts.name) {
    const sg = makeEraSignMesh(opts.name, Math.min(4.8, w * 0.52), 0.88, { bg: '#1d1814', fg: '#f0dfab', border: '#c9a048' });
    sg.position.set(0, 3.65, d * 0.5 + 0.45); g.add(sg);
  }
  if (opts.vSign) {
    const vs = makeEraSignMesh(opts.vSign, 0.8, 3.0, { vertical: true, bg: '#1d1814', fg: '#f0dfab', border: '#c9a048' });
    vs.position.set(w * 0.5 + 0.52, 4.4, d * 0.5 + 0.2); g.add(vs);
    const ironB = mat('#2a2826', { roughness: 0.5, metalness: 0.5, noSnow: true });
    for (const dy of [-1.05, 1.05]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.07), ironB);
      arm.position.set(w * 0.5 + 0.22, 4.4 + dy, d * 0.5 + 0.2); g.add(arm);
    }
  }
  return g;
}

/* 3. 欧式孟莎折坡屋顶洋行 / 报馆（鹅黄抹灰墙 + 石材隅石 + 深灰孟莎顶 + 白色老虎窗 + 柱廊山花） */
export function buildColonialVilla(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? 10.2, d = opts.d ?? 6.8;
  const h = 6.6;
  const stuccoM = matTex('wall', opts.color || '#e5d4a8', [3, 2]);
  const stoneM = mat('#ebe4d4', { roughness: 0.82 });
  const slateM = matTex('tile', '#414952', [4, 2]);
  const ironM = mat('#222628', { roughness: 0.5, metalness: 0.6 });
  const winM = makeWindowMat(opts.warmth ?? 1.05);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.45, d + 0.6), stoneM);
  plinth.position.y = 0.225; plinth.receiveShadow = true; g.add(plinth);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stuccoM);
  body.position.y = 0.45 + h * 0.5; body.castShadow = body.receiveShadow = true; g.add(body);

  // 四角白石隅石装饰与腰线
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const quoin = new THREE.Mesh(new THREE.BoxGeometry(0.45, h, 0.45), stoneM);
    quoin.position.set(sx * (w * 0.5 - 0.14), 0.45 + h * 0.5, sz * (d * 0.5 - 0.14)); g.add(quoin);
  }
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.34, d + 0.5), stoneM);
  cornice.position.y = 0.45 + h + 0.15; g.add(cornice);

  // 经典陡峭深青灰孟莎四坡屋顶（截锥体几何）+ 顶部铁艺脊栏
  const mansardH = 2.6;
  const mansard = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.0, mansardH, 4), slateM);
  mansard.rotation.y = Math.PI / 4;
  mansard.scale.set((w + 0.4) * 0.72, 1, (d + 0.4) * 0.72);
  mansard.position.y = 0.45 + h + 0.28 + mansardH * 0.5;
  mansard.castShadow = true; g.add(mansard);

  // 屋顶三扇白色欧式老虎窗（Dormer Windows）
  for (let i = -1; i <= 1; i++) {
    const dm = new THREE.Group();
    dm.position.set(i * (w * 0.28), 0.45 + h + 1.45, d * 0.44);
    const db = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 0.9), stoneM);
    const dw = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.95), winM);
    dw.position.z = 0.47;
    const dCap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.55, 4), slateM);
    dCap.rotation.y = Math.PI / 4; dCap.position.y = 0.92;
    dm.add(db, dw, dCap);
    g.add(dm);
  }

  // 一层突出爱奥尼白石柱廊 + 三角山花门廊
  const porch = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 1.6), stoneM);
  porch.position.set(0, 3.65, d * 0.5 + 0.75); g.add(porch);
  for (const sx of [-1.8, -0.65, 0.65, 1.8]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 10), stoneM);
    col.position.set(sx, 2.05, d * 0.5 + 1.35); col.castShadow = true; g.add(col);
  }
  // 窗户与铸铁小阳台
  for (let fl = 0; fl < 2; fl++) {
    const wy = 2.05 + fl * 3.1;
    for (let i = 0; i < 4; i++) {
      const wx = -w * 0.36 + (i / 3) * w * 0.72;
      const wp = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.65), winM);
      wp.position.set(wx, wy, d * 0.5 + 0.04); g.add(wp);
      if (fl === 1) {
        const bal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.48, 0.35), ironM);
        bal.position.set(wx, wy - 0.72, d * 0.5 + 0.2); g.add(bal);
      }
    }
  }
  if (opts.name) {
    const sg = makeEraSignMesh(opts.name, 4.4, 0.85, { bg: '#222830', fg: '#f2e4c2', border: '#c9a048' });
    sg.position.set(0, 4.18, d * 0.5 + 1.5); g.add(sg);
  }
  return g;
}

/* ============================================================================
 *  贰 · 八十年代三大新增建筑原型
 * ============================================================================ */

/* 4. 80年代弧壳拱顶「红星电影院 / 人民礼堂」（大跨度弧形顶 + 挑檐柱廊 + 屋顶红星 + 电影展橱） */
export function build80sCinema(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? 13.4, d = opts.d ?? 8.2;
  const wallM = matTex('wall', '#d6cfc0', [4, 2]);
  const roofM = mat('#7c8284', { roughness: 0.85 });
  const greenM = mat('#2e634b', { roughness: 0.78 });
  const redM = mat('#b32c24', { roughness: 0.65 });
  const winM = makeWindowMat(1.15);
  const starM = new THREE.MeshStandardMaterial({
    color: '#d93026', emissive: new THREE.Color('#ff3d2e'), emissiveIntensity: 0.45, roughness: 0.35,
  });
  LANTERN_MATS.push(starM);

  // 礼堂主体 + 大跨度弧形拱壳顶（横向半圆柱壳，一眼辨认礼堂电影院！）
  const h = 7.4;
  const hall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallM);
  hall.position.y = h * 0.5; hall.castShadow = hall.receiveShadow = true; g.add(hall);

  const vaultGeo = new THREE.CylinderGeometry(w * 0.48, w * 0.48, d + 0.3, 18, 1, false, 0, Math.PI);
  vaultGeo.rotateZ(Math.PI / 2);
  vaultGeo.rotateY(Math.PI / 2);
  const vault = new THREE.Mesh(vaultGeo, roofM);
  vault.scale.set(1, 0.38, 1);
  vault.position.set(0, h, 0); vault.castShadow = true; g.add(vault);

  // 弧顶正立面混凝土山花眉线 + 醒目屋顶红五角星徽
  const frontArc = new THREE.Mesh(new THREE.TorusGeometry(w * 0.48, 0.24, 6, 18, Math.PI), mat('#e3dccb'));
  frontArc.scale.set(1, 0.38, 1);
  frontArc.position.set(0, h, d * 0.5 + 0.16); g.add(frontArc);

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 1.05 : 0.44;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.18, bevelEnabled: false }), starM);
  star.position.set(0, h + w * 0.48 * 0.38 + 0.95, d * 0.5 + 0.12);
  g.add(star);

  // 突出 4 根高柱大挑檐门廊 + 绿色方格玻璃门厅 + 两侧手绘电影海报橱窗
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.42, 2.5), mat('#c8c2b4'));
  canopy.position.set(0, 4.15, d * 0.5 + 1.15); canopy.castShadow = true; g.add(canopy);
  for (const sx of [-3.9, -1.35, 1.35, 3.9]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.1, 0.36), mat('#e3dccb'));
    col.position.set(sx, 2.05, d * 0.5 + 2.05); col.castShadow = true; g.add(col);
  }
  const foyer = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.4), winM);
  foyer.position.set(0, 1.85, d * 0.5 + 0.05); g.add(foyer);
  for (const sx of [-4.6, 4.6]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.6, 0.2), redM);
    frame.position.set(sx, 2.0, d * 0.5 + 0.12); g.add(frame);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.25), winM);
    pic.position.set(sx, 2.0, d * 0.5 + 0.24); g.add(pic);
  }
  // 门厅上排高窗
  for (let i = -2; i <= 2; i++) {
    const hw = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 0.12), greenM);
    hw.position.set(i * 2.2, 5.85, d * 0.5 + 0.04); g.add(hw);
    const hp = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.18), winM);
    hp.position.set(i * 2.2, 5.85, d * 0.5 + 0.12); g.add(hp);
  }

  const sg = makeEraSignMesh(opts.name || '红星电影院', 6.4, 1.22, { bg: '#a6261f', fg: '#fff6de', border: '#f5e1b5', glow: true });
  sg.position.set(0, 4.95, d * 0.5 + 2.28); g.add(sg);
  return g;
}

/* 5. 80年代红砖红瓦苏式坡顶楼（邮电局 / 国营副食店：红砖墙 + 陶红瓦人字坡顶 + 绿木窗 + 屋顶广播喇叭） */
export function build80sRedBrickPost(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? 12.2, d = opts.d ?? 7.2;
  const floors = opts.floors ?? 3;
  const h = floors * 2.85 + 0.6;
  const brickM = matTex('redbrick', '#c97e64', [5, 3]);
  const stoneM = mat('#e4ded0', { roughness: 0.85 });
  const redTileM = matTex('tile', '#a84a36', [6, 3]); // 经典 80 年代大红机平瓦！
  const greenFrameM = mat('#285c42', { roughness: 0.78 });
  const winM = makeWindowMat(opts.warmth ?? 0.95);

  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.55, d + 0.35), mat('#929492'));
  base.position.y = 0.275; base.receiveShadow = true; g.add(base);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), brickM);
  body.position.y = 0.55 + h * 0.5; body.castShadow = body.receiveShadow = true; g.add(body);

  // 白色水泥腰线与檐口
  for (const wy of [0.55 + 2.9, 0.55 + h - 0.1]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.22, d + 0.24), stoneM);
    band.position.y = wy; g.add(band);
  }

  // 鲜明红瓦人字大坡顶（彻底打破灰色平顶单调感！）
  const roofH = 2.4;
  const slopeLen = Math.hypot(d * 0.55, roofH);
  const ang = Math.atan2(roofH, d * 0.55);
  for (const sz of [-1, 1]) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.2, slopeLen), redTileM);
    sl.position.set(0, 0.55 + h + roofH * 0.5, sz * d * 0.26);
    sl.rotation.x = sz * ang; sl.castShadow = true; g.add(sl);
  }
  // 封闭红砖山墙三角
  const gShape = new THREE.Shape();
  gShape.moveTo(-d * 0.5, 0); gShape.lineTo(0, roofH - 0.05); gShape.lineTo(d * 0.5, 0); gShape.closePath();
  const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: w - 0.06, bevelEnabled: false });
  gGeo.translate(0, 0, -(w - 0.06) * 0.5); gGeo.rotateY(Math.PI / 2);
  const gable = new THREE.Mesh(gGeo, brickM);
  gable.position.y = 0.55 + h; g.add(gable);

  // 森林绿木窗框 + 突出白色雨篷入口
  const cols = 5;
  for (let f = 0; f < floors; f++) {
    const fy = 0.55 + 1.55 + f * 2.85;
    for (let i = 0; i < cols; i++) {
      if (f === 0 && i === 2) continue;
      const wx = -w * 0.4 + (i / (cols - 1)) * w * 0.8;
      const fr = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.5, 0.14), greenFrameM);
      fr.position.set(wx, fy, d * 0.5 + 0.04); g.add(fr);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.3), winM);
      gl.position.set(wx, fy, d * 0.5 + 0.12); g.add(gl);
    }
  }
  const porch = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.28, 1.5), stoneM);
  porch.position.set(0, 3.2, d * 0.5 + 0.72); g.add(porch);
  const doorG = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.5), winM);
  doorG.position.set(0, 1.8, d * 0.5 + 0.05); g.add(doorG);

  // 屋顶时代标志：铁杆高音大喇叭
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.4, 6), mat('#555'));
  mast.position.set(w * 0.36, 0.55 + h + 2.2, d * 0.2); g.add(mast);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 10, 1, true), mat('#d8dde0', { side: THREE.DoubleSide }));
  horn.rotation.x = Math.PI * 0.42; horn.position.set(w * 0.36, 0.55 + h + 3.1, d * 0.2 + 0.22); g.add(horn);

  if (opts.name) {
    const sg = makeEraSignMesh(opts.name, 4.8, 0.96, { bg: opts.signBg || '#1c633c', fg: '#ffffff', border: '#e8e2d0' });
    sg.position.set(0, 3.78, d * 0.5 + 1.42); g.add(sg);
  }
  return g;
}

/* 6. 80年代锯齿形天窗老国营厂房 + 红白环纹红砖大烟囱 */
export function build80sSawtoothFactory(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? 13.8, d = opts.d ?? 8.0;
  const h = 5.4;
  const wallM = matTex('wall', '#cfc9bc', [4, 2]);
  const brickM = matTex('redbrick', '#b86852', [4, 2]);
  const roofM = mat('#6e757a', { roughness: 0.86 });
  const skyWinM = makeWindowMat(0.95);

  const lower = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), brickM);
  lower.position.y = 1.1; lower.castShadow = lower.receiveShadow = true; g.add(lower);
  const upper = new THREE.Mesh(new THREE.BoxGeometry(w, h - 2.2, d), wallM);
  upper.position.y = 2.2 + (h - 2.2) * 0.5; upper.castShadow = upper.receiveShadow = true; g.add(upper);

  // 标志性 3 跨锯齿形工业天窗屋顶（Sawtooth North-Light Roof）
  const bays = 3, bayW = w / bays, sawH = 2.1;
  const sawShape = new THREE.Shape();
  sawShape.moveTo(0, 0); sawShape.lineTo(bayW, 0); sawShape.lineTo(bayW * 0.22, sawH); sawShape.closePath();
  const sawGeo = new THREE.ExtrudeGeometry(sawShape, { depth: d, bevelEnabled: false });
  sawGeo.translate(0, 0, -d * 0.5);
  for (let i = 0; i < bays; i++) {
    const sx = -w * 0.5 + i * bayW;
    const saw = new THREE.Mesh(sawGeo, roofM);
    saw.position.set(sx, h, 0); saw.castShadow = true; g.add(saw);
    // 锯齿陡面玻璃采光天窗
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(d * 0.92, sawH * 0.88), skyWinM);
    glass.position.set(sx + bayW * 0.10, h + sawH * 0.48, 0);
    glass.rotation.y = -Math.PI / 2;
    glass.rotation.z = -0.22;
    g.add(glass);
  }

  // 工业长条钢格大窗
  for (let i = 0; i < 4; i++) {
    const wx = -w * 0.36 + (i / 3) * w * 0.72;
    const gw = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.1), skyWinM);
    gw.position.set(wx, 3.6, d * 0.5 + 0.04); g.add(gw);
  }

  // 15.5m 高红白相间警戒环红砖大烟囱（80年代城市天际线最具记忆点的剪影！）
  if (opts.chimney !== false) {
    const chX = w * 0.42, chZ = -d * 0.36;
    const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.82, 15.5, 12), brickM);
    chim.position.set(chX, 7.75, chZ); chim.castShadow = true; g.add(chim);
    for (const cy of [12.0, 14.0]) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 0.75, 12), mat('#f0ece2'));
      ring.position.set(chX, cy, chZ); g.add(ring);
    }
  }

  const sg = makeEraSignMesh(opts.name || '红旗纺织厂 · 时代新风', 7.4, 1.05, { bg: '#a82b22', fg: '#fff5dc', border: '#f2e4c4' });
  sg.position.set(0, h + 0.55, d * 0.5 + 0.16); g.add(sg);
  return g;
}

/* ============================================================================
 *  叁 · 当代滨水四大世界级雕塑地标（彻底打破千篇一律方盒子）
 * ============================================================================ */

/* 7. 流线旋转「天空之眼」地标超塔（上海中心/平安式：6 层逐级扭转椭圆柱体 + 顶部镂空天空之眼 + 双塔尖） */
export function buildTwistedSkyEyeTower(opts = {}) {
  const g = new THREE.Group();
  const h = opts.h ?? 56;
  const rx = (opts.w ?? 15) * 0.52, rz = (opts.d ?? 12) * 0.52;
  const glassM = makeCurtainWallMat(opts.tint || '#bcd9eb', [3, 4]);
  const champagneM = mat('#dfd6c2', { roughness: 0.30, metalness: 0.62 });
  const warmAtriumM = makeWindowMat(1.2);
  const ledM = new THREE.MeshStandardMaterial({
    color: '#88e4ff', emissive: new THREE.Color('#4cc8ff'), emissiveIntensity: 0.35, roughness: 0.25,
  });
  LANTERN_MATS.push(ledM);

  // 流线圆弧裙楼大堂
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(rx * 1.18, rx * 1.24, 5.2, 20), glassM);
  pod.scale.set(1, 1, rz / rx); pod.position.y = 2.6; pod.castShadow = true; g.add(pod);
  const podRing = new THREE.Mesh(new THREE.TorusGeometry(rx * 1.18, 0.24, 8, 28), champagneM);
  podRing.rotation.x = Math.PI / 2; podRing.scale.set(1, rz / rx, 1); podRing.position.y = 5.2; g.add(podRing);

  // 6 段逐级收分并优雅扭转的椭圆形玻璃雕塑体块（螺旋上升韵律！）
  const tiers = 6;
  const bodyH = h - 12;
  const tierH = bodyH / tiers;
  for (let i = 0; i < tiers; i++) {
    const u0 = i / tiers, u1 = (i + 1) / tiers;
    const sc0 = 1.0 - u0 * 0.34, sc1 = 1.0 - u1 * 0.34;
    const cy = 5.2 + (i + 0.5) * tierH;
    const twist = i * 0.11;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rx * sc1, rx * sc0, tierH - 0.18, 18), glassM);
    seg.scale.set(1, 1, (rz / rx) * 0.92);
    seg.position.y = cy; seg.rotation.y = twist;
    seg.castShadow = seg.receiveShadow = true; g.add(seg);

    // 层间发光香槟金飘带腰环
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rx * sc1 * 1.01, 0.18, 6, 24), i % 2 === 1 ? ledM : champagneM);
    ring.rotation.x = Math.PI / 2;
    ring.scale.set(1, (rz / rx) * 0.92, 1);
    ring.position.y = 5.2 + (i + 1) * tierH;
    ring.rotation.z = -twist;
    g.add(ring);
  }

  // 标志性顶冠：「天空之眼」巨型斜切镂空发光圆环 + 双天线塔尖
  const topY = 5.2 + bodyH;
  const oculus = new THREE.Mesh(new THREE.TorusGeometry(rx * 0.52, 0.95, 10, 24), champagneM);
  oculus.position.set(0, topY + 3.6, 0); oculus.castShadow = true; g.add(oculus);
  const oculusLed = new THREE.Mesh(new THREE.TorusGeometry(rx * 0.44, 0.16, 6, 24), ledM);
  oculusLed.position.set(0, topY + 3.6, 0.65); g.add(oculusLed);

  for (const sx of [-1.2, 1.2]) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 8.5, 6), champagneM);
    sp.position.set(sx, topY + 10.2, 0); g.add(sp);
  }
  if (opts.name) {
    const sg = makeEraSignMesh(opts.name, 7.2, 1.28, { bg: '#0f1822', fg: '#9be6ff', border: '#4cb8e0', glow: true });
    sg.position.set(0, 6.2, rz * 1.25); g.add(sg);
  }
  return g;
}

/* 8. 钻石斜交网格斜切地标塔（中银/广州西塔式：八角钻石立面 + 白色斜交钢构 X 网格 + 45° 斜切玻璃冠） */
export function buildDiagridCrystalTower(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? 12.6, d = opts.d ?? 10.6, h = opts.h ?? 38;
  const glassM = makeCurtainWallMat(opts.tint || '#c6e2de', [2, 4]);
  const steelM = mat('#e8ecef', { roughness: 0.34, metalness: 0.55 });
  const warmAtriumM = makeWindowMat(1.1);
  const ledM = new THREE.MeshStandardMaterial({
    color: '#94e4ff', emissive: new THREE.Color('#58d2ff'), emissiveIntensity: 0.3,
  });
  LANTERN_MATS.push(ledM);

  // 八角切角晶体主塔身
  const r = Math.max(w, d) * 0.54;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r, h, 8), glassM);
  shaft.rotation.y = Math.PI / 8;
  shaft.scale.set(w / (r * 1.85), 1, d / (r * 1.85));
  shaft.position.y = h * 0.5; shaft.castShadow = shaft.receiveShadow = true; g.add(shaft);

  // 标志性正立面白色斜交钻石网格外骨骼（X-Diagrid，紧贴八角晶体幕墙）
  const levels = 5, lvH = h / levels;
  for (let i = 0; i < levels; i++) {
    const y0 = i * lvH + lvH * 0.5;
    const spanX = w * 0.34;
    const len = Math.hypot(spanX, lvH);
    const tilt = Math.atan2(spanX, lvH);
    for (const sx of [-1, 1]) {
      for (const dir of [-1, 1]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.20, len, 0.20), steelM);
        strut.position.set(sx * w * 0.17, y0, d * 0.45);
        strut.rotation.z = dir * tilt;
        g.add(strut);
      }
    }
    const belt = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.20, d * 0.88), steelM);
    belt.position.y = (i + 1) * lvH; g.add(belt);
  }

  // 45° 戏剧性斜切钻石玻璃冠（三棱斜切帽）
  const crownH = 7.2;
  const cShape = new THREE.Shape();
  cShape.moveTo(-w * 0.44, 0); cShape.lineTo(w * 0.44, 0);
  cShape.lineTo(opts.slantDir < 0 ? -w * 0.44 : w * 0.44, crownH);
  cShape.closePath();
  const crownGeo = new THREE.ExtrudeGeometry(cShape, { depth: d * 0.86, bevelEnabled: false });
  crownGeo.translate(0, 0, -d * 0.43);
  const crown = new THREE.Mesh(crownGeo, glassM);
  crown.position.y = h; crown.castShadow = true; g.add(crown);

  const edgeBar = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(w * 0.88, crownH), 0.28, d * 0.88), ledM);
  edgeBar.position.set(0, h + crownH * 0.5, 0);
  edgeBar.rotation.z = (opts.slantDir < 0 ? -1 : 1) * Math.atan2(crownH, w * 0.88);
  g.add(edgeBar);

  // 底层暖光玻璃大堂
  const lobby = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.72, 4.2), warmAtriumM);
  lobby.position.set(0, 2.2, d * 0.50); g.add(lobby);

  if (opts.name) {
    const sg = makeEraSignMesh(opts.name, 6.2, 1.15, { bg: '#101a24', fg: '#9ce6ff', border: '#55bce0', glow: true });
    sg.position.set(0, 5.2, d * 0.52); g.add(sg);
  }
  return g;
}

/* 9. 悬挑像素体块 + 悬浮空中连廊科技大厦（腾讯滨海/MAD式错动退台） */
export function buildCantileverTechTower(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? 13.0, d = opts.d ?? 10.5, h = opts.h ?? 36;
  const glassM = makeCurtainWallMat(opts.tint || '#cfe0ec', [2, 3]);
  const whiteM = mat('#e9ecee', { roughness: 0.4, metalness: 0.25 });
  const warmAtriumM = makeModernAtriumMat(1.1);

  // 三段横向错位悬挑的雕塑体块
  const specs = [
    { x: 0,    y: h * 0.18, bw: w,        bh: h * 0.36, bd: d },
    { x: -1.8, y: h * 0.52, bw: w * 0.92, bh: h * 0.32, bd: d * 0.92 },
    { x:  1.6, y: h * 0.84, bw: w * 0.80, bh: h * 0.32, bd: d * 0.84 },
  ];
  for (const s of specs) {
    const blk = new THREE.Mesh(new RoundedBoxGeometry(s.bw, s.bh, s.bd, 2, 0.18), glassM);
    blk.position.set(s.x, s.y, 0); blk.castShadow = blk.receiveShadow = true; g.add(blk);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(s.bw + 0.5, 0.38, s.bd + 0.5), whiteM);
    slab.position.set(s.x, s.y + s.bh * 0.5, 0); g.add(slab);
    // 悬挑露台空中绿植
    const tr = buildSpringTree(0.72, false);
    tr.position.set(s.x + (s.x <= 0 ? s.bw * 0.35 : -s.bw * 0.35), s.y + s.bh * 0.5 + 0.18, s.bd * 0.35);
    g.add(tr);
  }
  // 标志性悬浮发光空中玻璃连廊（横跨腰部）
  const bridge = new THREE.Mesh(new RoundedBoxGeometry(w * 1.24, 3.2, 4.2, 2, 0.12), warmAtriumM);
  bridge.position.set(0.8, h * 0.52, d * 0.38); bridge.castShadow = true; g.add(bridge);
  const bFrame = new THREE.Mesh(new THREE.BoxGeometry(w * 1.26, 0.28, 4.4), whiteM);
  bFrame.position.set(0.8, h * 0.52 + 1.65, d * 0.38); g.add(bFrame);
  return g;
}

/* 10A. 扎哈/MAD 式白色流线波浪滨水美术馆（告别方盒商业体！） */
export function buildWaveArtMuseum(name = '滨水艺术馆') {
  const g = new THREE.Group();
  const whiteM = mat('#f0f2f4', { roughness: 0.36, metalness: 0.14 });
  const warmGlass = makeModernAtriumMat(1.05);
  const woodM = mat('#a67f56', { roughness: 0.78 });

  // 流线波浪双曲面白色飘带巨顶（sin 曲线雕塑屋面）
  const W = 13.6, D = 7.6;
  const geo = new THREE.PlaneGeometry(W, D, 28, 10);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const wave = Math.sin((x / W) * Math.PI * 1.65 + 0.4) * 1.15 + Math.cos((z / D) * Math.PI) * 0.55;
    pos.setY(i, 4.45 + wave);
  }
  geo.computeVertexNormals();
  const roof = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#f2f4f6', roughness: 0.34, metalness: 0.12, side: THREE.DoubleSide }));
  roof.castShadow = roof.receiveShadow = true; g.add(roof);

  // 内收圆弧暖光玻璃展厅 + 白色弧形雕塑立柱
  const hall = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.1, 4.1, 20), warmGlass);
  hall.scale.set(1.45, 1, 0.78);
  hall.position.y = 2.05; hall.castShadow = true; g.add(hall);
  for (const sx of [-5.2, 5.2]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.3, 4.8), whiteM);
    fin.position.set(sx, 2.15, 0); fin.rotation.z = sx > 0 ? -0.18 : 0.18; g.add(fin);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.18, 3.2), woodM);
  deck.position.set(0, 0.09, 4.2); deck.receiveShadow = true; g.add(deck);

  const sg = makeEraSignMesh(name, 4.6, 0.88, { bg: '#162028', fg: '#f6efe4', border: '#8ed4ea', glow: true });
  sg.position.set(0, 5.95, 3.2); g.add(sg);
  return g;
}

/* 10B. 隈研吾式原木格栅折坡滨水书屋 / 咖啡馆（温暖东方现代木构美学） */
export function buildTimberBookPavilion(name = '江畔书房') {
  const g = new THREE.Group();
  const timberM = matTex('wood', '#b08252', [2, 1]);
  const darkWoodM = mat('#523a26', { roughness: 0.8 });
  const warmGlass = makeWindowMat(1.22);

  // 暖光玻璃书屋核心
  const core = new THREE.Mesh(new RoundedBoxGeometry(9.6, 3.8, 5.6, 2, 0.08), warmGlass);
  core.position.y = 1.9; core.castShadow = true; g.add(core);

  // 隈研吾标志性不对称折坡原木格栅大屋顶（15 根细密悬挑木椽）
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 7.6), timberM);
  roofL.position.set(-2.6, 4.55, 0); roofL.rotation.z = 0.24; roofL.castShadow = true; g.add(roofL);
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.24, 7.6), timberM);
  roofR.position.set(2.6, 4.35, 0); roofR.rotation.z = -0.32; roofR.castShadow = true; g.add(roofR);

  for (let i = -6; i <= 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.9, 0.18), darkWoodM);
    slat.position.set(i * 0.76, 1.95, 2.95); g.add(slat);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.16, 2.8), timberM);
  deck.position.set(0, 0.08, 4.2); deck.receiveShadow = true; g.add(deck);
  for (const dx of [-3.4, 3.4]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), darkWoodM);
    pole.position.set(dx, 1.15, 4.3); g.add(pole);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.34, 10), mat('#efe6d2'));
    umb.position.set(dx, 2.26, 4.3); g.add(umb);
  }
  const sg = makeEraSignMesh(name, 4.2, 0.85, { bg: '#261d15', fg: '#f6ead4', border: '#c9a054', glow: true });
  sg.position.set(0, 5.45, 3.2); g.add(sg);
  return g;
}

/* ============================================================================
 *  肆 · 中国现当代国家级地标群 & 北宋灵感铁塔（极高辨识度天际线奇观）
 * ============================================================================ */

/* 11. 东方明珠广播电视塔（三斜撑巨柱 + 大小双珠 + 太空舱 + 霓虹光环 + 电视发射塔尖，高 ~76m） */
export function buildOrientalPearlTower() {
  const g = new THREE.Group();
  const concreteM = mat('#e4e0d8', { roughness: 0.72, metalness: 0.08 });
  const steelM = mat('#cdd5dc', { roughness: 0.36, metalness: 0.58 });
  const pearlShellM = mat('#d9c8cc', { roughness: 0.28, metalness: 0.52 });
  const pearlDarkGlass = makeCurtainWallMat('#334e66');
  const graniteM = mat('#c8c3b8', { roughness: 0.84 });

  // 霓虹光环自发光材质工厂（夜间随 LANTERN_MATS 自动璀璨亮灯）
  function makeNeonRingMat(col) {
    const m = new THREE.MeshStandardMaterial({
      color: col, emissive: new THREE.Color(col), emissiveIntensity: 0.25, roughness: 0.22, metalness: 0.2,
    });
    LANTERN_MATS.push(m);
    return m;
  }
  const neonPink = makeNeonRingMat('#ff4fa3');
  const neonGold = makeNeonRingMat('#ffc45c');
  const neonCyan = makeNeonRingMat('#5ce6ff');
  const neonRed  = makeNeonRingMat('#ff3b48');

  // 1. 滨江圆台广场基座
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 11.6, 0.75, 28), graniteM);
  plaza.position.y = 0.375; plaza.receiveShadow = plaza.castShadow = true; g.add(plaza);
  const coreBase = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.2, 3.2, 20), concreteM);
  coreBase.position.y = 2.0; coreBase.castShadow = true; g.add(coreBase);

  // 2. 标志性三根 60° 倾斜巨型混凝土斜撑腿 + 底部三颗迎宾小珠
  const lowerY = 23.0;
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const bx = Math.cos(ang) * 9.2, bz = Math.sin(ang) * 9.2;
    const tx = Math.cos(ang) * 2.4, tz = Math.sin(ang) * 2.4;
    const p0 = new THREE.Vector3(bx, 0.6, bz);
    const p1 = new THREE.Vector3(tx, lowerY - 1.2, tz);
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = dir.length();
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.92, len, 10), concreteM);
    strut.position.copy(p0).addScaledVector(dir, 0.5);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    strut.castShadow = true; g.add(strut);

    // 斜撑中段装饰小圆珠
    const midP = p0.clone().lerp(p1, 0.35);
    const pod = new THREE.Mesh(new THREE.SphereGeometry(1.55, 14, 12), pearlShellM);
    pod.position.copy(midP); pod.castShadow = true; g.add(pod);
    const podRing = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.12, 8, 22), neonPink);
    podRing.rotation.x = Math.PI / 2; podRing.position.copy(midP); g.add(podRing);

    // 三根直立主筒体（连接基座 → 下球体 → 上球体）
    const sx = Math.cos(ang) * 2.25, sz = Math.sin(ang) * 2.25;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 46.5, 10), concreteM);
    shaft.position.set(sx, 24.0, sz); shaft.castShadow = true; g.add(shaft);
  }
  // 中心观光电梯核
  const centerCore = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 55.0, 12), pearlDarkGlass);
  centerCore.position.y = 28.5; g.add(centerCore);

  // 3. 巨型下球体（直径 9.3m，玫瑰钛金球壳 + 观光玻璃带 + 粉金双霓虹赤道环）
  const lowerSphere = new THREE.Mesh(new THREE.SphereGeometry(4.65, 24, 18), pearlShellM);
  lowerSphere.position.y = lowerY; lowerSphere.castShadow = true; g.add(lowerSphere);
  const lowerBelt = new THREE.Mesh(new THREE.CylinderGeometry(4.72, 4.72, 1.55, 24, 1, true), pearlDarkGlass);
  lowerBelt.position.y = lowerY; g.add(lowerBelt);
  for (const [dy, rad, nm] of [[-2.1, 4.22, neonPink], [-0.95, 4.68, neonGold], [0.95, 4.68, neonPink], [2.1, 4.22, neonCyan]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.16, 8, 28), nm);
    ring.rotation.x = Math.PI / 2; ring.position.y = lowerY + dy; g.add(ring);
  }

  // 筒身五颗错落小玉珠（东方明珠经典“大珠小珠落玉盘”韵律）
  for (let k = 0; k < 5; k++) {
    const ang = (k / 5) * Math.PI * 2;
    const py = 30.2 + k * 2.35;
    const smallBall = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 10), pearlShellM);
    smallBall.position.set(Math.cos(ang) * 2.85, py, Math.sin(ang) * 2.85);
    g.add(smallBall);
  }

  // 4. 上球体（旋转餐厅与高空观景层，y = 46.5m，直径 6.9m）
  const upperY = 46.5;
  const upperSphere = new THREE.Mesh(new THREE.SphereGeometry(3.45, 22, 16), pearlShellM);
  upperSphere.position.y = upperY; upperSphere.castShadow = true; g.add(upperSphere);
  const upperBelt = new THREE.Mesh(new THREE.CylinderGeometry(3.52, 3.52, 1.35, 22, 1, true), pearlDarkGlass);
  upperBelt.position.y = upperY; g.add(upperBelt);
  for (const [dy, rad, nm] of [[-1.35, 3.24, neonPink], [0.0, 3.56, neonGold], [1.35, 3.24, neonPink]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.14, 8, 26), nm);
    ring.rotation.x = Math.PI / 2; ring.position.y = upperY + dy; g.add(ring);
  }

  // 5. 太空舱（y = 56.5m）+ 红白相间电视发射塔尖（直指 76m 天际）
  const capY = 56.5;
  const capNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.25, 7.2, 12), steelM);
  capNeck.position.y = 52.2; g.add(capNeck);
  const capsule = new THREE.Mesh(new THREE.SphereGeometry(1.75, 16, 12), pearlShellM);
  capsule.position.y = capY; capsule.castShadow = true; g.add(capsule);
  const capRing = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.11, 8, 20), neonCyan);
  capRing.rotation.x = Math.PI / 2; capRing.position.y = capY; g.add(capRing);

  const spireSegs = [
    { y0: 58.0, h: 4.5, r0: 0.56, r1: 0.42, m: steelM },
    { y0: 62.5, h: 4.2, r0: 0.42, r1: 0.30, m: neonRed },
    { y0: 66.7, h: 4.4, r0: 0.30, r1: 0.20, m: steelM },
    { y0: 71.1, h: 4.6, r0: 0.20, r1: 0.06, m: neonRed },
  ];
  for (const s of spireSegs) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(s.r1, s.r0, s.h, 8), s.m);
    seg.position.y = s.y0 + s.h * 0.5; g.add(seg);
  }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), neonRed);
  beacon.position.y = 75.9; g.add(beacon);
  return g;
}

/* 12. 广州塔 · 小蛮腰（双曲抛物面扭转钢网筒 + 霓虹炫彩光环 + 倾斜观景顶 + 发射塔尖，高 ~68m） */
export function buildCantonTower() {
  const g = new THREE.Group();
  const steelM = mat('#dfe4ea', { roughness: 0.34, metalness: 0.62 });
  const baseM = mat('#c8c5bc', { roughness: 0.82 });
  const coreGlass = makeCurtainWallMat('#3a5e78');

  const base = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.2, 1.4, 24), baseM);
  base.scale.set(1.0, 1, 0.78); base.position.y = 0.7; base.receiveShadow = base.castShadow = true; g.add(base);

  const H = 53.0;
  const rxAt = (u) => 5.6 * (0.43 + 0.57 * Math.pow((u - 0.64) / 0.64, 2));
  const rzAt = (u) => rxAt(u) * 0.76;

  // 内部玻璃核心筒
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.25, H - 1.5, 16), coreGlass);
  core.position.y = 1.4 + (H - 1.5) * 0.5; core.castShadow = true; g.add(core);

  // 高性能单 Draw-Call 双曲扭转钢网筒
  const positions = [];
  const indices = [];
  let vCursor = 0;
  function addTubeQuad(pA, pB, halfW) {
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const side1 = new THREE.Vector3(-dir.z, 0, dir.x).normalize().multiplyScalar(halfW);
    const side2 = new THREE.Vector3().crossVectors(dir, side1).normalize().multiplyScalar(halfW);
    for (const side of [side1, side2]) {
      const a = pA.clone().sub(side), b = pA.clone().add(side);
      const c = pB.clone().add(side), d = pB.clone().sub(side);
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, d.x, d.y, d.z);
      indices.push(vCursor, vCursor + 1, vCursor + 2, vCursor, vCursor + 2, vCursor + 3);
      vCursor += 4;
    }
  }
  const N = 16, segs = 12;
  const twistRad = Math.PI * 0.68;
  for (const dirSign of [-1, 1]) {
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2;
      for (let s = 0; s < segs; s++) {
        const u0 = s / segs, u1 = (s + 1) / segs;
        const th0 = a0 + dirSign * u0 * twistRad;
        const th1 = a0 + dirSign * u1 * twistRad;
        const p0 = new THREE.Vector3(Math.cos(th0) * rxAt(u0), 1.4 + u0 * H, Math.sin(th0) * rzAt(u0));
        const p1 = new THREE.Vector3(Math.cos(th1) * rxAt(u1), 1.4 + u1 * H, Math.sin(th1) * rzAt(u1));
        addTubeQuad(p0, p1, 0.13);
      }
    }
  }
  const latGeo = new THREE.BufferGeometry();
  latGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  latGeo.setIndex(indices);
  latGeo.computeVertexNormals();
  const latticeMesh = new THREE.Mesh(latGeo, new THREE.MeshStandardMaterial({
    color: '#e5ebf0', roughness: 0.32, metalness: 0.64, side: THREE.DoubleSide,
  }));
  latticeMesh.castShadow = true;
  g.add(latticeMesh);

  // 11 道彩虹渐变水平霓虹光环
  const ringColors = ['#4be6ff', '#58b8ff', '#7d8eff', '#b96cff', '#f05ec0', '#ff6488', '#ff9858', '#ffd15c', '#5ce6ff', '#a878ff', '#ff5ea8'];
  for (let k = 0; k < ringColors.length; k++) {
    const u = 0.08 + (k / (ringColors.length - 1)) * 0.88;
    const ry = 1.4 + u * H;
    const rx = rxAt(u);
    const nm = new THREE.MeshStandardMaterial({
      color: ringColors[k], emissive: new THREE.Color(ringColors[k]), emissiveIntensity: 0.24, roughness: 0.25,
    });
    LANTERN_MATS.push(nm);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rx, 0.12, 6, 26), nm);
    ring.rotation.x = Math.PI / 2;
    ring.scale.set(1, 0.76, 1);
    ring.position.y = ry;
    g.add(ring);
  }

  // 倾斜椭圆观景顶盖 + 发射塔尖
  const topDeck = new THREE.Mesh(new THREE.CylinderGeometry(rxAt(1), rxAt(0.96), 0.75, 22), steelM);
  topDeck.scale.set(1, 1, 0.76);
  topDeck.position.y = 1.4 + H + 0.25;
  topDeck.rotation.z = 0.14;
  g.add(topDeck);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.45, 13.8, 8), steelM);
  mast.position.y = 1.4 + H + 7.2; g.add(mast);
  const tipM = new THREE.MeshStandardMaterial({ color: '#ff4868', emissive: new THREE.Color('#ff4868'), emissiveIntensity: 0.4 });
  LANTERN_MATS.push(tipM);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), tipM);
  tip.position.y = 1.4 + H + 14.1; g.add(tip);
  return g;
}

/* 13. 中国尊（古代礼器「尊」上阔中收下宽流线摩天超塔 + 香槟金弧肋 + 发光云端冠顶，高 ~58m） */
export function buildChinaZunTower(opts = {}) {
  const g = new THREE.Group();
  const H = opts.h ?? 58;
  const baseW = opts.w ?? 13.4;
  const glassM = makeCurtainWallMat('#b9d6e4');
  const bronzeM = mat('#b89b6e', { roughness: 0.36, metalness: 0.62 });
  const crownGlow = new THREE.MeshStandardMaterial({
    color: '#ffe8b5', emissive: new THREE.Color('#ffcf78'), emissiveIntensity: 0.25, roughness: 0.22, metalness: 0.2,
  });
  LANTERN_MATS.push(crownGlow);

  const scaleAt = (u) => {
    if (u < 0.62) return 1.0 - 0.32 * Math.sin((u / 0.62) * (Math.PI * 0.5));
    return 0.68 + 0.20 * Math.pow((u - 0.62) / 0.38, 1.45);
  };

  const tiers = 10;
  const th = H / tiers;
  for (let i = 0; i < tiers; i++) {
    const u0 = i / tiers, u1 = (i + 1) / tiers;
    const r0 = baseW * 0.55 * scaleAt(u0);
    const r1 = baseW * 0.55 * scaleAt(u1);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, th + 0.08, 8), glassM);
    seg.rotation.y = Math.PI / 8;
    seg.position.y = u0 * H + th * 0.5;
    seg.castShadow = i < 6; seg.receiveShadow = true;
    g.add(seg);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 0.14, r1 + 0.14, 0.22, 8), bronzeM);
    band.rotation.y = Math.PI / 8;
    band.position.y = u1 * H;
    g.add(band);
  }

  // 八根贯穿全塔的香槟金弧线竖肋
  const ribPos = [], ribIdx = [];
  let vc = 0;
  for (let c = 0; c < 8; c++) {
    const ang = (c / 8) * Math.PI * 2 + Math.PI / 8;
    for (let i = 0; i < tiers; i++) {
      const u0 = i / tiers, u1 = (i + 1) / tiers;
      const r0 = baseW * 0.56 * scaleAt(u0), r1 = baseW * 0.56 * scaleAt(u1);
      const p0 = new THREE.Vector3(Math.cos(ang) * r0, u0 * H, Math.sin(ang) * r0);
      const p1 = new THREE.Vector3(Math.cos(ang) * r1, u1 * H, Math.sin(ang) * r1);
      const tang = new THREE.Vector3(-Math.sin(ang), 0, Math.cos(ang)).multiplyScalar(0.18);
      const a = p0.clone().sub(tang), b = p0.clone().add(tang);
      const c2 = p1.clone().add(tang), d = p1.clone().sub(tang);
      ribPos.push(a.x, a.y, a.z, b.x, b.y, b.z, c2.x, c2.y, c2.z, d.x, d.y, d.z);
      ribIdx.push(vc, vc + 1, vc + 2, vc, vc + 2, vc + 3);
      vc += 4;
    }
  }
  const ribGeo = new THREE.BufferGeometry();
  ribGeo.setAttribute('position', new THREE.Float32BufferAttribute(ribPos, 3));
  ribGeo.setIndex(ribIdx);
  ribGeo.computeVertexNormals();
  g.add(new THREE.Mesh(ribGeo, new THREE.MeshStandardMaterial({ color: '#c4a472', roughness: 0.35, metalness: 0.65, side: THREE.DoubleSide })));

  // 顶层发光云端采光冠
  const topR = baseW * 0.55 * scaleAt(1.0);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(topR * 0.92, topR * 0.96, 2.8, 8), crownGlow);
  crown.rotation.y = Math.PI / 8;
  crown.position.y = H + 1.4;
  g.add(crown);
  const crownRim = new THREE.Mesh(new THREE.CylinderGeometry(topR * 1.02, topR * 1.0, 0.55, 8), bronzeM);
  crownRim.rotation.y = Math.PI / 8;
  crownRim.position.y = H + 2.85;
  g.add(crownRim);

  if (opts.name) {
    const sg = makeEraSignMesh(opts.name, 6.2, 1.12, { bg: '#161b22', fg: '#ffe3a3', border: '#c9a354', glow: true });
    sg.position.set(0, 6.2, baseW * 0.54 + 0.25); g.add(sg);
  }
  return g;
}

/* 14. 东方之冠 · 中国馆（汉白玉高台大台阶 + 四巨柱架空礼仪广场 + 七层倒锥「中国红」斗拱巨冠） */
export function buildChinaPavilion(name = '东方之冠 · 艺术宫') {
  const g = new THREE.Group();
  const marbleM = mat('#e5e0d4', { roughness: 0.82 });
  const redMain = mat('#9e241b', { roughness: 0.56, metalness: 0.14 });
  const redDeep = mat('#7a1a13', { roughness: 0.62, metalness: 0.12 });
  const redBright = mat('#b82d22', { roughness: 0.5, metalness: 0.16 });
  const darkCore = makeModernAtriumMat(1.05);
  const goldTrim = mat('#d4aa54', { roughness: 0.38, metalness: 0.58 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(22.0, 1.8, 17.0), marbleM);
  plinth.position.y = 0.9; plinth.receiveShadow = plinth.castShadow = true; g.add(plinth);
  for (let s = 0; s < 5; s++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.32, 0.58), marbleM);
    st.position.set(0, 0.16 + s * 0.32, 8.8 + (4 - s) * 0.45);
    g.add(st);
  }

  const colH = 8.4;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(2.35, colH, 2.35), redDeep);
      col.position.set(sx * 4.4, 1.8 + colH * 0.5, sz * 3.8);
      col.castShadow = col.receiveShadow = true; g.add(col);
    }
  }
  const innerHall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 6.2, 6.2), darkCore);
  innerHall.position.y = 1.8 + 3.1; g.add(innerHall);

  const layers = 7;
  const yStart = 1.8 + colH;
  const layerH = 1.38;
  for (let i = 0; i < layers; i++) {
    const w = 12.2 + i * 2.05;
    const d = 10.6 + i * 1.75;
    const y = yStart + i * layerH + layerH * 0.5;
    const m = i % 3 === 0 ? redDeep : i % 3 === 1 ? redMain : redBright;

    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, layerH * 0.72, d), m);
    slab.position.y = y; slab.castShadow = i === layers - 1; slab.receiveShadow = true; g.add(slab);

    const ribX = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, layerH * 0.38, d * 0.78), redBright);
    ribX.position.y = y + layerH * 0.18; g.add(ribX);
    const ribZ = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, layerH * 0.38, d + 0.85), redMain);
    ribZ.position.y = y - layerH * 0.14; g.add(ribZ);
  }

  const topY = yStart + layers * layerH;
  const topW = 12.2 + (layers - 1) * 2.05;
  const topD = 10.6 + (layers - 1) * 1.75;
  // 东方之冠经典顶部“井”字格暗红屋顶花园与描金冠缘
  const crownRim = new THREE.Mesh(new THREE.BoxGeometry(topW + 0.4, 0.28, topD + 0.4), redDeep);
  crownRim.position.y = topY + 0.14; g.add(crownRim);
  const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(topW - 1.4, 0.22, topD - 1.4), mat('#3a3532', { roughness: 0.85 }));
  roofDeck.position.y = topY + 0.26; g.add(roofDeck);
  // 屋顶井字形红色格栅梁 + 四周细金边
  for (const off of [-topW * 0.2, topW * 0.2]) {
    const gx = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.34, topD - 0.6), redBright);
    gx.position.set(off, topY + 0.32, 0); g.add(gx);
  }
  for (const off of [-topD * 0.2, topD * 0.2]) {
    const gz = new THREE.Mesh(new THREE.BoxGeometry(topW - 0.6, 0.34, 0.65), redBright);
    gz.position.set(0, topY + 0.32, off); g.add(gz);
  }
  const goldBorder = new THREE.Mesh(new THREE.BoxGeometry(topW + 0.55, 0.12, topD + 0.55), goldTrim);
  goldBorder.position.y = topY + 0.04; g.add(goldBorder);

  const uplightM = new THREE.MeshStandardMaterial({ color: '#ffbd68', emissive: new THREE.Color('#ff9d3b'), emissiveIntensity: 0.3 });
  LANTERN_MATS.push(uplightM);
  const lightBand = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.2, 9.8), uplightM);
  lightBand.position.y = yStart - 0.1; g.add(lightBand);

  const sg = makeEraSignMesh(name, 5.6, 0.96, { bg: '#6e1913', fg: '#ffe5a8', border: '#d9ab50', glow: true });
  sg.position.set(0, 3.3, 8.65); g.add(sg);
  return g;
}

/* 15. 水韵大剧院（国家大剧院式钛金属水中巨蛋 + 镜面环水池 + 暖金泪滴形玻璃大幕墙） */
export function buildWaterEggTheatre(name = '汴河大剧院') {
  const g = new THREE.Group();
  const graniteM = mat('#d6d1c6', { roughness: 0.8 });
  const poolWaterM = new THREE.MeshStandardMaterial({
    color: '#2e5566', roughness: 0.08, metalness: 0.72, envMapIntensity: 1.2,
  });
  const titaniumM = new THREE.MeshStandardMaterial({
    color: '#cfd6dc', roughness: 0.26, metalness: 0.76, envMapIntensity: 1.15,
  });
  const warmGlass = makeWindowMat(1.42);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(11.8, 12.2, 0.42, 32), graniteM);
  rim.scale.set(1.15, 1, 0.8); rim.position.y = 0.21; rim.receiveShadow = true; g.add(rim);
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(11.0, 11.0, 0.45, 32), poolWaterM);
  pool.scale.set(1.15, 1, 0.8); pool.position.y = 0.22; g.add(pool);

  const walkway = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.48, 4.4), graniteM);
  walkway.position.set(0, 0.25, 7.8); walkway.receiveShadow = true; g.add(walkway);

  const domeGeo = new THREE.SphereGeometry(1, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.51);
  const dome = new THREE.Mesh(domeGeo, titaniumM);
  dome.scale.set(10.2, 8.0, 7.2);
  dome.position.y = 0.35; dome.castShadow = true; dome.receiveShadow = true; g.add(dome);

  const curtainGeo = new THREE.SphereGeometry(1, 20, 14, Math.PI * 0.36, Math.PI * 0.28, 0.14, Math.PI * 0.38);
  const curtain = new THREE.Mesh(curtainGeo, warmGlass);
  curtain.scale.set(10.34, 8.12, 7.32);
  curtain.position.y = 0.35; g.add(curtain);

  const glowRingM = new THREE.MeshStandardMaterial({ color: '#ffdf9e', emissive: new THREE.Color('#ffbe66'), emissiveIntensity: 0.25 });
  LANTERN_MATS.push(glowRingM);
  const baseGlow = new THREE.Mesh(new THREE.TorusGeometry(10.22, 0.1, 6, 36), glowRingM);
  baseGlow.rotation.x = Math.PI / 2; baseGlow.scale.set(1, 7.2 / 10.2, 1);
  baseGlow.position.y = 0.56; g.add(baseGlow);

  const sg = makeEraSignMesh(name, 4.8, 0.86, { bg: '#162028', fg: '#f8efe0', border: '#a8d6ea', glow: true });
  sg.position.set(0, 1.35, 9.7); g.add(sg);
  return g;
}

/* 16. 北宋开宝寺「灵感铁塔」（八角七层琉璃砖塔，与千里之外东方明珠跨时空遥相呼应） */
export function buildSongPagoda() {
  const g = new THREE.Group();
  const stoneM = matTex('masonry', '#beb5a2', [3, 1]);
  const glazeBrickM = mat('#5e4638', { roughness: 0.68, metalness: 0.14 });
  const eaveM = mat('#474d50', { roughness: 0.72 });
  const goldM = mat('#cfa24a', { roughness: 0.34, metalness: 0.66 });
  const winGlow = makeWindowMat(1.25);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.9, 2.2, 8), stoneM);
  base.position.y = 1.1; base.castShadow = base.receiveShadow = true; g.add(base);

  let y = 2.2;
  const stories = 7;
  for (let i = 0; i < stories; i++) {
    const r = 3.55 * Math.pow(0.885, i);
    const h = 3.55 * Math.pow(0.935, i);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r, h, 8), glazeBrickM);
    body.position.y = y + h * 0.5; body.castShadow = i < 4; g.add(body);

    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2;
      const niche = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.34, h * 0.42), winGlow);
      niche.position.set(Math.sin(ang) * (r * 0.92), y + h * 0.48, Math.cos(ang) * (r * 0.92));
      niche.rotation.y = ang; g.add(niche);
    }

    const eave = new THREE.Mesh(new THREE.ConeGeometry(r * 1.48, h * 0.46, 8), eaveM);
    eave.position.y = y + h + h * 0.14; eave.castShadow = i < 3; g.add(eave);
    y += h + 0.18;
  }

  const finialBase = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.4, 8), eaveM);
  finialBase.position.y = y + 0.6; g.add(finialBase);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 4.8, 8), goldM);
  spire.position.y = y + 3.4; g.add(spire);
  for (let k = 0; k < 3; k++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32 - k * 0.06, 0.055, 6, 12), goldM);
    ring.rotation.x = Math.PI / 2; ring.position.y = y + 1.8 + k * 0.55; g.add(ring);
  }
  return g;
}

/* 17. 当代东湾「星河双弧步行桥」（优雅白色双倾斜弧拱 + 发光冰蓝玻璃栏板，连通东方明珠与小蛮腰两岸广场） */
export function buildStarlightFootbridge(baseY = 0.48) {
  const g = new THREE.Group();
  const span = 19.6, wid = 4.6;
  const whiteM = mat('#f0f2f4', { roughness: 0.36, metalness: 0.32 });
  const deckM = mat('#c8c5bc', { roughness: 0.78 });
  const glowBlue = new THREE.MeshStandardMaterial({
    color: '#9ee8ff', emissive: new THREE.Color('#5cd6ff'), emissiveIntensity: 0.28,
    transparent: true, opacity: 0.72, roughness: 0.18,
  });
  LANTERN_MATS.push(glowBlue);

  const segs = 14;
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs;
    const z0 = -span * 0.5 + u0 * span, z1 = -span * 0.5 + u1 * span;
    const y0 = baseY + 0.35 + Math.sin(u0 * Math.PI) * 1.45;
    const y1 = baseY + 0.35 + Math.sin(u1 * Math.PI) * 1.45;
    const slen = Math.hypot(z1 - z0, y1 - y0);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.28, slen + 0.06), deckM);
    plank.position.set(0, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    plank.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
    plank.receiveShadow = true; g.add(plank);
    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.88, slen + 0.04), glowBlue);
      rail.position.set(sx * (wid * 0.5 - 0.1), (y0 + y1) * 0.5 + 0.55, (z0 + z1) * 0.5);
      rail.rotation.x = plank.rotation.x; g.add(rail);
    }
  }
  for (const sx of [-1, 1]) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(span * 0.5, 0.24, 10, 28, Math.PI), whiteM);
    arch.rotation.y = Math.PI / 2;
    arch.rotation.z = sx * 0.22;
    arch.position.set(sx * (wid * 0.54), baseY + 0.2, 0);
    arch.castShadow = true; g.add(arch);
  }
  return g;
}

/* 18. 北宋「临河重檐四角水榭 / 醉翁亭」（青石水台 + 朱漆廊柱 + 重檐攒尖起翘青瓦顶 + 鎏金宝顶） */
export function buildSongWaterPavilion() {
  const g = new THREE.Group();
  const stoneM = matTex('masonry', '#c2b9a5', [2, 1]);
  const vermM = matTex('wood', '#962e22', [1, 2]);
  const woodD = matTex('wood', '#4a3220', [1, 1]);
  const roofM = matTex('tile', '#4d565b', [3, 2]);
  const goldM = mat('#d2a64c', { roughness: 0.34, metalness: 0.65 });

  // 水中青石基台与栏杆
  const base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.15, 6.8), stoneM);
  base.position.y = 0.22; base.castShadow = base.receiveShadow = true; g.add(base);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 7.2), stoneM);
  deck.position.y = 0.85; deck.receiveShadow = true; g.add(deck);

  // 四角朱漆立柱 + 美人靠栏杆 + 檐枋
  const h1 = 3.2;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, h1, 10), vermM);
      col.position.set(sx * 2.55, 0.92 + h1 * 0.5, sz * 2.55);
      col.castShadow = true; g.add(col);
    }
  }
  for (let i = 0; i < 4; i++) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.1, 0.1), vermM);
    const a = (i * Math.PI) / 2;
    rail.position.set(Math.sin(a) * 2.55, 1.65, Math.cos(a) * 2.55);
    rail.rotation.y = a; g.add(rail);
  }
  // 下层重檐攒尖顶
  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.85, 4), roofM);
  roof1.rotation.y = Math.PI / 4;
  roof1.position.y = 0.92 + h1 + 0.82; roof1.castShadow = true; g.add(roof1);

  // 上层收分明楼 + 攒尖大顶 + 鎏金葫芦宝顶
  const upBody = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.45, 3.3), matTex('wall', '#efe4ce', [2, 1]));
  upBody.position.y = 0.92 + h1 + 1.85; g.add(upBody);
  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.25, 4), roofM);
  roof2.rotation.y = Math.PI / 4;
  roof2.position.y = 0.92 + h1 + 3.4; roof2.castShadow = true; g.add(roof2);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), goldM);
  finial.position.y = 0.92 + h1 + 4.65; g.add(finial);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 8), goldM);
  spire.position.y = 0.92 + h1 + 5.05; g.add(spire);
  return g;
}

/* 19. 央视总部大楼「大裤衩」（双内倾斜塔 + 顶部 90° L 型巨型悬挑空中连桥 + 斜交钢网立面，高 ~54m） */
export function buildCCTVHeadquarters() {
  const g = new THREE.Group();
  const glassM = makeCurtainWallMat('#8ca4b8');
  const gridM = mat('#2a343e', { roughness: 0.42, metalness: 0.62 });
  const plinthM = mat('#c8c5bc', { roughness: 0.82 });
  const glowLineM = new THREE.MeshStandardMaterial({
    color: '#ffe0a2', emissive: new THREE.Color('#ffbe62'), emissiveIntensity: 0.25, roughness: 0.25,
  });
  LANTERN_MATS.push(glowLineM);

  // 基座连廊平台
  const base = new THREE.Mesh(new THREE.BoxGeometry(28.0, 2.4, 22.0), plinthM);
  base.position.y = 1.2; base.receiveShadow = base.castShadow = true; g.add(base);

  // 左、右两座标志性 6° 相对内倾巨塔（呈经典倒 U / 门字形雕塑张力）
  const legH = 44.0;
  for (const sx of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(sx * 8.4, 2.2, sx * 1.4);
    leg.rotation.z = sx * 0.115; // 两塔顶部向中轴倾斜聚拢！
    leg.rotation.x = -sx * 0.04;
    const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, legH, 8.8), glassM);
    body.position.y = legH * 0.5; body.castShadow = true; body.receiveShadow = true; leg.add(body);
    // 标志性不规则菱形/横斜结构钢网外骨架
    for (let k = 1; k <= 6; k++) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(7.45, 0.36, 9.05), gridM);
      band.position.y = (k / 7) * legH; leg.add(band);
    }
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.32, legH * 1.02, 9.08), gridM);
    diag.position.y = legH * 0.5; diag.rotation.z = sx * 0.14; leg.add(diag);
    g.add(leg);
  }

  // 顶部标志性 90° L 型巨型悬挑空中连桥（跨度 26m，探出深 15m！）
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(25.2, 9.8, 9.6), glassM);
  bridge.position.set(-1.5, 45.2, 0.2); bridge.castShadow = true; g.add(bridge);
  const cantilever = new THREE.Mesh(new THREE.BoxGeometry(9.6, 9.8, 13.5), glassM);
  cantilever.position.set(-9.3, 45.2, 5.2); cantilever.castShadow = true; g.add(cantilever);

  // 悬挑顶缘发光金线与暗钢框架
  const topRim1 = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.45, 9.9), glowLineM);
  topRim1.position.set(-1.5, 50.25, 0.2); g.add(topRim1);
  const topRim2 = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.45, 13.8), glowLineM);
  topRim2.position.set(-9.3, 50.25, 5.2); g.add(topRim2);
  const botRim = new THREE.Mesh(new THREE.BoxGeometry(25.5, 0.42, 9.8), gridM);
  botRim.position.set(-1.5, 40.2, 0.2); g.add(botRim);

  const sg = makeEraSignMesh('中央电视塔总部', 6.4, 1.05, { bg: '#141c26', fg: '#f4e8ce', border: '#c9a658', glow: true });
  sg.position.set(0, 3.6, 11.2); g.add(sg);
  return g;
}

/* 20. 国家体育场「鸟巢」（椭圆马鞍形双曲钢网穹壳 + 中国红内碗 + 合并单 Draw-Call 交错钢架） */
export function buildBirdsNestStadium(name = '华夏体育场 · 鸟巢') {
  const g = new THREE.Group();
  const plinthM = mat('#d6d2c8', { roughness: 0.82 });
  const redBowlM = new THREE.MeshStandardMaterial({
    color: '#a8231c', emissive: new THREE.Color('#8f1a14'), emissiveIntensity: 0.28, roughness: 0.55, side: THREE.DoubleSide,
  });
  LANTERN_MATS.push(redBowlM);

  // 宽阔椭圆体育广场基座
  const base = new THREE.Mesh(new THREE.CylinderGeometry(16.2, 16.8, 0.65, 36), plinthM);
  base.scale.set(1.18, 1, 0.84); base.position.y = 0.325; base.receiveShadow = true; g.add(base);

  // 中国红内碗体育看台壳体
  const bowlGeo = new THREE.CylinderGeometry(13.2, 14.5, 9.2, 32, 4, true);
  const bPos = bowlGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i), y = bPos.getY(i), z = bPos.getZ(i);
    const ang = Math.atan2(z, x);
    // 马鞍形起伏顶缘（东西两侧高起，南北略低）
    const saddle = (y > 0) ? Math.cos(ang * 2) * 2.2 : 0;
    bPos.setXYZ(i, x * 1.16, y + 4.8 + saddle, z * 0.82);
  }
  bowlGeo.computeVertexNormals();
  const bowl = new THREE.Mesh(bowlGeo, redBowlM);
  g.add(bowl);

  // 单 Draw-Call 合并的「鸟巢」交错灰色巨钢网格外壳（48 根斜交马鞍形钢梁！）
  const positions = [], indices = [];
  let vc = 0;
  function addBeam(pA, pB, hw) {
    const d = new THREE.Vector3().subVectors(pB, pA);
    const n1 = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(hw);
    const n2 = new THREE.Vector3().crossVectors(d, n1).normalize().multiplyScalar(hw);
    for (const n of [n1, n2]) {
      const a = pA.clone().sub(n), b = pA.clone().add(n);
      const c = pB.clone().add(n), e = pB.clone().sub(n);
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, e.x, e.y, e.z);
      indices.push(vc, vc + 1, vc + 2, vc, vc + 2, vc + 3);
      vc += 4;
    }
  }
  const nestPt = (ang, u) => {
    const rx = (15.4 - u * 1.6 + Math.sin(u * Math.PI) * 1.2) * 1.18;
    const rz = (15.4 - u * 1.6 + Math.sin(u * Math.PI) * 1.2) * 0.84;
    const y = 0.6 + u * (10.6 + Math.cos(ang * 2) * 2.6);
    return new THREE.Vector3(Math.cos(ang) * rx, y, Math.sin(ang) * rz);
  };
  const strands = 24, steps = 6;
  for (const dir of [-1, 1]) {
    for (let i = 0; i < strands; i++) {
      const a0 = (i / strands) * Math.PI * 2;
      for (let s = 0; s < steps; s++) {
        const u0 = s / steps, u1 = (s + 1) / steps;
        addBeam(nestPt(a0 + dir * u0 * 0.95, u0), nestPt(a0 + dir * u1 * 0.95, u1), 0.24);
      }
    }
  }
  // 顶部马鞍形椭圆环梁
  for (let i = 0; i < 36; i++) {
    const a0 = (i / 36) * Math.PI * 2, a1 = ((i + 1) / 36) * Math.PI * 2;
    addBeam(nestPt(a0, 1), nestPt(a1, 1), 0.34);
  }
  const nestGeo = new THREE.BufferGeometry();
  nestGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  nestGeo.setIndex(indices);
  nestGeo.computeVertexNormals();
  const nestMesh = new THREE.Mesh(nestGeo, new THREE.MeshStandardMaterial({
    color: '#c8cfd6', roughness: 0.42, metalness: 0.58, side: THREE.DoubleSide,
  }));
  nestMesh.castShadow = true;
  g.add(nestMesh);

  const sg = makeEraSignMesh(name, 5.8, 0.96, { bg: '#6e1913', fg: '#ffe7b0', border: '#e0b45c', glow: true });
  sg.position.set(0, 2.2, 14.5); g.add(sg);
  return g;
}

/* 21. 上海中心式螺旋摩天超塔（120° 连续盘旋渐变圆角三角玻璃幕墙 + 发光螺旋中庭丝带，高 ~82m！） */
export function buildShanghaiTower(opts = {}) {
  const g = new THREE.Group();
  const H = opts.h ?? 82;
  const glassM = makeCurtainWallMat('#a9d2e6');
  const finM = mat('#dce6ee', { roughness: 0.3, metalness: 0.55 });
  const spiralGlow = new THREE.MeshStandardMaterial({
    color: '#9ceeff', emissive: new THREE.Color('#48d6ff'), emissiveIntensity: 0.32, roughness: 0.2,
  });
  LANTERN_MATS.push(spiralGlow);

  const tiers = 14;
  const th = H / tiers;
  for (let i = 0; i < tiers; i++) {
    const u0 = i / tiers, u1 = (i + 1) / tiers;
    const r0 = 8.4 * (1 - u0 * 0.46);
    const r1 = 8.4 * (1 - u1 * 0.46);
    const twist = u0 * Math.PI * 0.68; // 122° 经典上海中心连续螺旋扭角
    // 6 边微圆角模拟三弧边圆角三角形截面
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, th + 0.14, 6), glassM);
    seg.scale.set(1.06, 1, 0.92);
    seg.position.y = u0 * H + th * 0.5;
    seg.rotation.y = twist;
    seg.castShadow = i < 6; seg.receiveShadow = true;
    g.add(seg);

    // 标志性盘旋上升的发光空中花园中庭丝带与银白金属环
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 0.18, r1 + 0.18, 0.26, 6), i % 2 === 0 ? spiralGlow : finM);
    ring.scale.set(1.07, 1, 0.93);
    ring.position.y = u1 * H;
    ring.rotation.y = twist + 0.08;
    g.add(ring);
  }
  // 顶部标志性斜切风洞皇冠
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.5, 4.8, 6), spiralGlow);
  crown.position.y = H + 2.1; crown.rotation.y = Math.PI * 0.7; crown.rotation.z = 0.12;
  g.add(crown);
  return g;
}

/* 22. 纯粹现代极简玻璃云盒馆（替代原现代段中偏古风的木构坡顶屋，保持 100% 纯现代建筑语汇） */
export function buildGlassSkyCube(name = '星河咖啡馆') {
  const g = new THREE.Group();
  const glassM = makeCurtainWallMat('#bfe4f2', [3, 1]);
  const aluM = mat('#eef2f6', { roughness: 0.28, metalness: 0.42 });
  const darkSteel = mat('#2a323c', { roughness: 0.42, metalness: 0.55 });
  const ledM = new THREE.MeshStandardMaterial({ color: '#88e8ff', emissive: new THREE.Color('#4ccfff'), emissiveIntensity: 0.45 });
  LANTERN_MATS.push(ledM);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.24, 7.6), mat('#cfd5dc', { roughness: 0.75 }));
  plinth.position.y = 0.12; plinth.receiveShadow = true; g.add(plinth);

  const hall = new THREE.Mesh(new RoundedBoxGeometry(9.8, 4.0, 5.8, 2, 0.12), glassM);
  hall.position.y = 2.2; hall.castShadow = true; g.add(hall);

  // 现代悬挑流线铝板飘檐 + 发光蓝白轮廓灯带
  const canopy = new THREE.Mesh(new RoundedBoxGeometry(12.2, 0.36, 7.8, 2, 0.14), aluM);
  canopy.position.set(0.4, 4.42, 0.35); canopy.castShadow = true; g.add(canopy);
  const rimLed = new THREE.Mesh(new THREE.BoxGeometry(12.3, 0.10, 7.9), ledM);
  rimLed.position.set(0.4, 4.24, 0.35); g.add(rimLed);

  // 纤细深灰钢结构斜撑立柱
  for (const sx of [-4.8, 4.8]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.2, 8), darkSteel);
    col.position.set(sx, 2.2, 3.35); col.rotation.z = sx > 0 ? -0.10 : 0.10; g.add(col);
  }
  // 现代户外极简遮阳伞座
  for (const dx of [-3.2, 3.2]) {
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 10), aluM);
    tb.position.set(dx, 0.76, 4.4); g.add(tb);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.1, 6), darkSteel);
    pole.position.set(dx, 1.15, 4.4); g.add(pole);
    const umb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 1.15, 0.24, 12), mat('#f4f7fa'));
    umb.position.set(dx, 2.22, 4.4); g.add(umb);
  }
  const sg = makeEraSignMesh(name, 4.4, 0.84, { bg: '#101a26', fg: '#9beeff', border: '#54d4ff', glow: true });
  sg.position.set(0, 5.15, 3.6); g.add(sg);
  return g;
}

/* 23. 时代无缝过渡雕塑门廊（80s → 当代 流畅视觉衔接拱门） */
export function buildModernGateway() {
  const g = new THREE.Group();
  const aluM = mat('#e4e9ee', { roughness: 0.32, metalness: 0.48 });
  const ledM = new THREE.MeshStandardMaterial({ color: '#8ae8ff', emissive: new THREE.Color('#42ccff'), emissiveIntensity: 0.55 });
  LANTERN_MATS.push(ledM);
  for (const sz of [-1, 1]) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.24, 10, 28, Math.PI), aluM);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(0, 0.2, sz * 13.6);
    arch.castShadow = true;
    g.add(arch);
    const glow = new THREE.Mesh(new THREE.TorusGeometry(4.36, 0.08, 8, 28, Math.PI), ledM);
    glow.rotation.y = Math.PI / 2;
    glow.position.set(0, 0.2, sz * 13.6);
    g.add(glow);
  }
  return g;
}
