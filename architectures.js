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
  makeWindowMat, makeCurtainWallMat, makeEraSignMesh,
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
  const warmAtriumM = makeWindowMat(1.15);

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
  const warmGlass = makeWindowMat(1.1);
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
