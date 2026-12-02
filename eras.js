/* 《清明上河图 · 千年汴河长卷》—— 民国、八十年代、当代微缩界画建筑、桥梁、车流与人物 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  PAL, rnd, rr, pick, mat, matTex,
  LANTERN_MATS, WINDOW_MATS,
  makeWindowMat, makeCurtainWallMat, makeModernAtriumMat, makeEraSignMesh, makeStreetLamp,
  getCharacterFaceMat,
} from './materials.js';
import { buildSongPerson, animateSongPerson, buildSpringTree } from './builders.js';

/* ───────── 通用民国 / 80s / 当代 3D 雕塑感微缩人物（共享轻量化几何 + 落地阴影） ───────── */
const _eraContactShadow = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(30,22,14,0.40)');
  gr.addColorStop(0.65, 'rgba(30,22,14,0.12)');
  gr.addColorStop(1, 'rgba(30,22,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
})();
const _eraLongGeo = new THREE.LatheGeometry([
  new THREE.Vector2(0.01, -0.39), new THREE.Vector2(0.225, -0.39),
  new THREE.Vector2(0.138, 0.08), new THREE.Vector2(0.152, 0.34),
  new THREE.Vector2(0.095, 0.39), new THREE.Vector2(0.01, 0.39),
], 12);
const _eraCoatGeo = new THREE.LatheGeometry([
  new THREE.Vector2(0.01, -0.27), new THREE.Vector2(0.172, -0.27),
  new THREE.Vector2(0.146, 0.04), new THREE.Vector2(0.156, 0.25),
  new THREE.Vector2(0.095, 0.33), new THREE.Vector2(0.01, 0.33),
], 12);
const _eraLegGeo = new THREE.CylinderGeometry(0.048, 0.040, 0.44, 8);
const _eraArmGeo = new THREE.CylinderGeometry(0.039, 0.034, 0.36, 8);
const _eraHeadGeo = new THREE.SphereGeometry(0.136, 16, 12);
const _eraNeckGeo = new THREE.CylinderGeometry(0.048, 0.056, 0.15, 10);
const _eraShGeo = new THREE.SphereGeometry(0.046, 8, 6);
const _eraHandGeo = new THREE.SphereGeometry(0.034, 7, 6);
const _eraShoeGeo = new THREE.BoxGeometry(0.076, 0.054, 0.138);

export function buildEraPerson(era, opts = {}) {
  const g = new THREE.Group();
  const scale = opts.scale ?? rr(0.92, 1.04);
  const isFemale = opts.female ?? (rnd() < 0.46);
  const skinM = mat(isFemale ? '#f0cbb0' : '#e8c1a2', { roughness: 0.80 });
  const hairM = mat('#201a16', { roughness: 0.88 });

  const palettes = {
    republic: isFemale
      ? ['#9e3d3a', '#3c6e68', '#c89b6e', '#584e72', '#d6c5a4', '#2e4e68']
      : ['#3a444e', '#766452', '#dfd5c0', '#2b323a', '#4f5d54'],
    '80s': isFemale
      ? ['#d45c4c', '#e8dfd0', '#488278', '#d6a44e', '#5e76a6']
      : ['#3a5878', '#4a6b52', '#586670', '#c8c2b4', '#465848'],
    modern: isFemale
      ? ['#e4dfd4', '#c99674', '#4a6e8a', '#9c4c4a', '#526860', '#2e343c']
      : ['#2b323b', '#466480', '#dfd9ce', '#58645c', '#3c4552'],
    cyber: isFemale
      ? ['#141826', '#1e162e', '#102430', '#261428', '#182032']
      : ['#111622', '#1a1e2c', '#12222c', '#201828', '#161b26'],
  };
  const col = opts.color || pick(palettes[era] || palettes.modern);
  const coatM = mat(col, { roughness: era === 'cyber' ? 0.36 : 0.84, metalness: era === 'cyber' ? 0.35 : 0.0 });
  const pantM = mat(era === 'republic' ? '#36322d' : era === '80s' ? '#2c3d52' : era === 'cyber' ? '#12151e' : '#262c32', { roughness: 0.84 });
  const shoeM = mat(era === '80s' || era === 'modern' ? '#ece8de' : era === 'cyber' ? '#00e5ff' : '#241e1a', { roughness: 0.72 });

  const bodyRoot = new THREE.Group();
  g.add(bodyRoot);

  // 带鞋履双腿（80s/当代穿小白鞋，民国穿黑皮鞋）
  const legL = new THREE.Group(); legL.position.set(-0.075, 0.42, 0);
  const lM = new THREE.Mesh(_eraLegGeo, pantM); lM.position.y = -0.20; legL.add(lM);
  const sL = new THREE.Mesh(_eraShoeGeo, shoeM); sL.position.set(0, -0.39, 0.025); legL.add(sL);
  const legR = new THREE.Group(); legR.position.set(0.075, 0.42, 0);
  const rM = new THREE.Mesh(_eraLegGeo, pantM); rM.position.y = -0.20; legR.add(rM);
  const sR = new THREE.Mesh(_eraShoeGeo, shoeM); sR.position.set(0, -0.39, 0.025); legR.add(sR);
  bodyRoot.add(legL, legR);

  const isLong = (era === 'republic' && (isFemale || rnd() < 0.55)) || (era === 'modern' && isFemale && rnd() < 0.45);
  const torso = new THREE.Mesh(isLong ? _eraLongGeo : _eraCoatGeo, coatM);
  torso.position.y = isLong ? 0.72 : 0.75;
  torso.castShadow = true;
  bodyRoot.add(torso);

  // 贴合精致领口（赛博时代配克制微光机能领边）
  const isCyber = era === 'cyber';
  const cyberNeonCol = pick(['#48c4d8', '#ff8c42', '#d45248', '#8ab8c8']);
  const trimCol = isCyber ? cyberNeonCol : isFemale ? '#f4ead8' : (era === '80s' ? '#f0ece0' : '#d8ccb6');
  const collarMat = isCyber
    ? new THREE.MeshStandardMaterial({ color: cyberNeonCol, emissive: new THREE.Color(cyberNeonCol), emissiveIntensity: 0.65, roughness: 0.35 })
    : mat(trimCol);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.015, 6, 12), collarMat);
  collar.rotation.x = Math.PI / 2.15;
  collar.position.set(0, isLong ? 1.07 : 1.055, 0.012);
  bodyRoot.add(collar);

  // 自然溜肩 + 无缝双臂 + 温润小手
  const armX = isFemale ? 0.130 : 0.144;
  const armLPivot = new THREE.Group(); armLPivot.position.set(-armX, 0.96, 0);
  const eShL = new THREE.Mesh(_eraShGeo, coatM); eShL.scale.set(0.86, 0.76, 0.90); armLPivot.add(eShL);
  const armL = new THREE.Mesh(_eraArmGeo, coatM); armL.position.y = -0.17; armLPivot.add(armL);
  const handL = new THREE.Mesh(_eraHandGeo, skinM); handL.position.y = -0.35; armLPivot.add(handL);
  const armRPivot = new THREE.Group(); armRPivot.position.set(armX, 0.96, 0);
  const eShR = new THREE.Mesh(_eraShGeo, coatM); eShR.scale.set(0.86, 0.76, 0.90); armRPivot.add(eShR);
  const armR = new THREE.Mesh(_eraArmGeo, coatM); armR.position.y = -0.17; armRPivot.add(armR);
  const handR = new THREE.Mesh(_eraHandGeo, skinM); handR.position.y = -0.35; armRPivot.add(handR);
  bodyRoot.add(armLPivot, armRPivot);

  // 温润脖颈 + 工笔精绘人物面容
  const neck = new THREE.Mesh(_eraNeckGeo, skinM);
  neck.position.y = 1.11;
  bodyRoot.add(neck);

  const head = new THREE.Mesh(_eraHeadGeo, getCharacterFaceMat(isFemale ? 'female' : 'male'));
  head.scale.set(0.96, 1.05, 0.98);
  head.position.y = 1.23; head.castShadow = true;
  bodyRoot.add(head);

  const shad = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.58), _eraContactShadow);
  shad.rotation.x = -Math.PI / 2; shad.position.y = 0.018;
  g.add(shad);

  if (era === 'republic' && !isFemale && rnd() < 0.65) {
    // 民国呢绒绅士礼帽（带丝带帽箍）
    const hatM = mat('#322c26');
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.028, 12), hatM);
    brim.position.y = 1.33; bodyRoot.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.12, 12), hatM);
    crown.position.y = 1.40; bodyRoot.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.136, 0.025, 12), mat('#8a3028'));
    band.position.y = 1.355; bodyRoot.add(band);
  } else if (isCyber) {
    // 赛博朋克霓虹护目镜 + 未来科技发饰
    const visorM = new THREE.MeshStandardMaterial({
      color: cyberNeonCol, emissive: new THREE.Color(cyberNeonCol), emissiveIntensity: 0.85, roughness: 0.22, metalness: 0.45,
    });
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.045, 0.06), visorM);
    visor.position.set(0, 1.24, 0.115);
    bodyRoot.add(visor);
    if (isFemale) {
      const cyberPony = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.30, 8), mat(pick(['#1c1824', '#261438', '#142636'])));
      cyberPony.position.set(0, 1.24, -0.15); cyberPony.rotation.x = 0.48;
      bodyRoot.add(cyberPony);
    }
  } else if (isFemale) {
    // 女子时代发式：民国波浪发髻 + 珍珠发卡 / 80s 双麻花辫 / 当代活力高马尾
    if (era === '80s') {
      for (const sx of [-1, 1]) {
        const braid = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.28, 6), hairM);
        braid.position.set(sx * 0.11, 1.12, -0.06); braid.rotation.z = sx * 0.22;
        bodyRoot.add(braid);
      }
    } else if (era === 'modern') {
      const pony = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 8), hairM);
      pony.position.set(0, 1.22, -0.16); pony.rotation.x = 0.45;
      bodyRoot.add(pony);
    } else {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), hairM);
      bun.position.set(0, 1.21, -0.12); bodyRoot.add(bun);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), mat('#f8f2e4'));
      pearl.position.set(0.11, 1.27, 0.06); bodyRoot.add(pearl);
    }
  }

  // 时代专属雨雪伞（民国黑绸伞 / 80s 复古彩伞 / 当代透明 PVC 伞）
  let rainUmbrella = null;
  if (opts.allowUmbrella) {
    rainUmbrella = new THREE.Group();
    rainUmbrella.position.set(0.20, 1.02, 0.14);
    const stickM = mat(era === 'modern' ? '#cfd4d8' : '#26221e');
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.94, 5), stickM);
    stick.position.y = 0.47;
    let canopyM;
    if (era === 'modern' && rnd() < 0.62) {
      // 当代经典透明伞
      canopyM = new THREE.MeshPhysicalMaterial({
        color: '#e6f2f8', transparent: true, opacity: 0.56, roughness: 0.16, side: THREE.DoubleSide,
      });
    } else if (era === 'republic') {
      canopyM = mat(pick(['#242220', '#3d2424', '#29343c', '#33302c']), { roughness: 0.82, snowStrength: 0.85 });
    } else if (era === '80s') {
      canopyM = mat(pick(['#c95c3c', '#3e788a', '#d4a842', '#527d58', '#a6424a']), { roughness: 0.85, snowStrength: 0.85 });
    } else {
      canopyM = mat(pick(['#dce2e6', '#3d4c59', '#c7bfb0']), { roughness: 0.65, snowStrength: 0.85 });
    }
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.42),
      canopyM
    );
    canopy.position.y = 0.62;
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

/* ============================================================================
 *  卷贰 · 清末民国（骑楼红砖洋楼 + 外滩钟楼洋行 + 铆接钢桁架桥 + 电车/黄包车/老爷车）
 * ============================================================================ */

export function buildRepublicArcade(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? rr(8.6, 11.2);
  const d = opts.d ?? rr(6.2, 7.4);
  const floors = opts.floors ?? 3;
  const h1 = 3.4, hf = 2.85;
  const totalH = h1 + (floors - 1) * hf;
  const isRed = opts.brick !== 'grey';
  const bodyM = isRed
    ? matTex('redbrick', '#d9b5a0', [Math.round(w / 2.2), Math.round(totalH / 2.2)])
    : matTex('masonry', '#c4bbb0', [Math.round(w / 2.2), Math.round(totalH / 2.2)]);
  const stoneM = mat('#e3d9c6', { roughness: 0.85 });
  const darkM = mat('#2a2622', { roughness: 0.88 });
  const winM = makeWindowMat(opts.warmth ?? rr(0.8, 1.2));

  // 台基
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.28, d + 0.5), stoneM);
  plinth.position.y = 0.14; plinth.receiveShadow = true; g.add(plinth);
  const y0 = 0.28;

  // 一层骑楼内缩铺面 + 拱廊石柱
  const innerShop = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, h1, d - 1.4), bodyM);
  innerShop.position.set(0, y0 + h1 * 0.5, -0.65);
  innerShop.castShadow = innerShop.receiveShadow = true; g.add(innerShop);

  const glow = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.2, h1 - 0.5), winM);
  glow.position.set(0, y0 + h1 * 0.5, d * 0.5 - 1.32); g.add(glow);

  const bays = Math.max(3, Math.round(w / 2.7));
  const bayW = w / bays;
  for (let i = 0; i <= bays; i++) {
    const px = -w * 0.5 + (i / bays) * w;
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.46, h1, 0.52), stoneM);
    pil.position.set(px, y0 + h1 * 0.5, d * 0.5 - 0.26);
    pil.castShadow = true; g.add(pil);
    // 柱头石雕线脚
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.64), stoneM);
    cap.position.set(px, y0 + h1 - 0.45, d * 0.5 - 0.26); g.add(cap);
    // 骑楼石券圆拱（每开间上方一道柔和欧式券拱）
    if (i < bays) {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(bayW * 0.42, 0.13, 6, 12, Math.PI),
        stoneM
      );
      arch.position.set(px + bayW * 0.5, y0 + h1 - 0.92, d * 0.5 - 0.18);
      g.add(arch);
    }
  }
  // 骑楼拱券横楣与檐下灯笼/吊灯
  const arcadeBeam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.42, 0.62), stoneM);
  arcadeBeam.position.set(0, y0 + h1 - 0.2, d * 0.5 - 0.24); g.add(arcadeBeam);
  // 临街布艺遮阳篷（条纹复古洋篷）
  const awCol = isRed ? '#38584e' : '#8a3d30';
  const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.08, 1.05), mat(awCol, { roughness: 0.9 }));
  awning.position.set(0, y0 + h1 - 0.35, d * 0.5 + 0.45);
  awning.rotation.x = 0.28; awning.castShadow = true; g.add(awning);

  // 二三层主体
  const upH = (floors - 1) * hf;
  const upper = new THREE.Mesh(new RoundedBoxGeometry(w, upH, d, 2, 0.04), bodyM);
  upper.position.set(0, y0 + h1 + upH * 0.5, 0);
  upper.castShadow = upper.receiveShadow = true; g.add(upper);

  // 每层腰线、拱窗与铁艺阳台
  for (let f = 0; f < floors - 1; f++) {
    const fy = y0 + h1 + f * hf;
    const belt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.22, d + 0.36), stoneM);
    belt.position.y = fy + 0.08; g.add(belt);

    for (let k = 0; k < bays; k++) {
      const wx = ((k + 0.5) / bays - 0.5) * (w * 0.84);
      const wy = fy + hf * 0.54;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.78, 0.14), stoneM);
      frame.position.set(wx, wy, d * 0.5 + 0.02); g.add(frame);
      const wp = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.54), winM);
      wp.position.set(wx, wy, d * 0.5 + 0.10); g.add(wp);
      // 背面窗
      const bw = wp.clone(); bw.position.z = -d * 0.5 - 0.03; bw.rotation.y = Math.PI; g.add(bw);
    }
    if (f === 0) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.12, 0.72), stoneM);
      bal.position.set(0, fy + 0.22, d * 0.5 + 0.34); g.add(bal);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.07, 0.07), darkM);
      rail.position.set(0, fy + 0.84, d * 0.5 + 0.64); g.add(rail);
      // 铁艺栏杆细立柱（细节质感）
      for (let bi = 0; bi <= 12; bi++) {
        const bx = -w * 0.43 + (bi / 12) * (w * 0.86);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.04), darkM);
        post.position.set(bx, fy + 0.53, d * 0.5 + 0.64); g.add(post);
      }
    }
  }

  // 巴洛克女儿墙与山花顶饰
  const corn = new THREE.Mesh(new THREE.BoxGeometry(w + 0.65, 0.32, d + 0.65), stoneM);
  corn.position.y = y0 + totalH + 0.14; corn.castShadow = true; g.add(corn);
  const para = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.88, 0.32), stoneM);
  para.position.set(0, y0 + totalH + 0.72, d * 0.5); g.add(para);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.34, 14, 1, false, 0, Math.PI), stoneM);
  ped.rotation.z = Math.PI / 2; ped.rotation.y = Math.PI / 2;
  ped.position.set(0, y0 + totalH + 1.12, d * 0.5); g.add(ped);

  // 民国金字横匾 & 竖招（贴合二层铁艺阳台栏杆外立面，彻底告别栏杆穿模，附锻铁挑架）
  if (opts.name) {
    const hSign = makeEraSignMesh(opts.name, Math.min(4.8, w * 0.56), 0.86, { bg: '#1e1712', fg: '#f2de9f', border: '#c49b46' });
    hSign.position.set(0, y0 + h1 + 0.58, d * 0.5 + 0.72); g.add(hSign);
  }
  if (opts.vSign) {
    const vs = makeEraSignMesh(opts.vSign, 0.82, 3.25, { vertical: true, bg: '#1d1814', fg: '#f0dfab', border: '#c9a048' });
    vs.position.set(w * 0.5 + 0.52, y0 + h1 + 1.85, d * 0.5 + 0.22); g.add(vs);
    // 锻铁侧壁支架（把竖招稳固铆接于山墙，不再悬空）
    for (const dy of [-1.15, 1.15]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.07), darkM);
      arm.position.set(w * 0.5 + 0.22, y0 + h1 + 1.85 + dy, d * 0.5 + 0.22);
      g.add(arm);
    }
  }
  return g;
}

export function buildClockTowerBank() {
  const g = new THREE.Group();
  const base = buildRepublicArcade({ w: 14.5, d: 8.6, floors: 3, brick: 'grey', name: '交通银行 · 钟楼', warmth: 1.25 });
  g.add(base);
  const stoneM = mat('#e3dac8', { roughness: 0.84 });
  const roofM = mat('#4e6460', { roughness: 0.65, metalness: 0.22 }); // 氧化铜绿穹顶
  const yTop = 0.28 + 3.4 + 2 * 2.85 + 0.3;

  // 钟楼塔身
  const tower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.2, 4.4), stoneM);
  tower.position.set(0, yTop + 2.6, 1.0);
  tower.castShadow = true; g.add(tower);

  // 发光大钟面（四面）
  const clockFaceM = new THREE.MeshStandardMaterial({
    color: '#fbf3de', emissive: new THREE.Color('#ffd994'), emissiveIntensity: 0.22, roughness: 0.4,
  });
  WINDOW_MATS.push({ m: clockFaceM, warmth: 1.3 });
  for (const [dx, dz, ry] of [[0, 2.24, 0], [0, -2.24, Math.PI], [2.24, 0, Math.PI / 2], [-2.24, 0, -Math.PI / 2]]) {
    const face = new THREE.Mesh(new THREE.CircleGeometry(1.22, 18), clockFaceM);
    face.position.set(dx, yTop + 3.0, 1.0 + dz); face.rotation.y = ry; g.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.09, 6, 18), mat('#3a3026'));
    rim.position.set(dx, yTop + 3.0, 1.0 + dz); rim.rotation.y = ry; g.add(rim);
  }

  // 铜绿穹顶与避雷塔尖
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.15, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), roofM);
  dome.position.set(0, yTop + 5.15, 1.0); dome.castShadow = true; g.add(dome);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 2.6, 6), roofM);
  spire.position.set(0, yTop + 8.3, 1.0); g.add(spire);
  return g;
}

/* 民国钢桁架铁桥（外白渡桥式铆接钢拱桥，两端稳接驳岸） */
export function buildSteelTrussBridge(baseY = 0.48) {
  const g = new THREE.Group();
  const span = 18.6, wid = 5.4;
  const steelM = mat('#3f4c4c', { roughness: 0.55, metalness: 0.55 });
  const deckM = matTex('cobble', '#c7beac', [2, 6]);
  const stoneM = matTex('masonry', '#beb5a2', [3, 2]);

  // 桥面与两岸桥台
  const deck = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.34, span + 1.4), deckM);
  deck.position.y = baseY + 1.35; deck.castShadow = deck.receiveShadow = true; g.add(deck);
  for (const sz of [-1, 1]) {
    const abut = new THREE.Mesh(new THREE.BoxGeometry(wid + 1.4, 2.1, 2.2), stoneM);
    abut.position.set(0, baseY + 0.5, sz * (span * 0.5 + 0.6)); abut.castShadow = abut.receiveShadow = true; g.add(abut);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.28, 3.6), deckM);
    ramp.position.set(0, baseY + 0.68, sz * (span * 0.5 + 2.3)); ramp.rotation.x = sz * 0.34; g.add(ramp);
    // 桥头复古球灯
    for (const sx of [-1, 1]) {
      const lamp = makeStreetLamp(2.8, 'republic');
      lamp.position.set(sx * (wid * 0.5 + 0.1), baseY + 1.45, sz * (span * 0.5 + 0.2));
      g.add(lamp);
    }
  }

  // 两侧钢桁架弓形主桁
  const segs = 6;
  const archH = (u) => 1.5 + Math.sin(Math.PI * u) * 3.1;
  for (const sx of [-1, 1]) {
    const x = sx * (wid * 0.5 - 0.14);
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, z = -span * 0.5 + u * span;
      const h = archH(u);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.18), steelM);
      post.position.set(x, baseY + 1.45 + h * 0.5, z); post.castShadow = true; g.add(post);
      if (i < segs) {
        const u1 = (i + 1) / segs, z1 = -span * 0.5 + u1 * span;
        const h1 = archH(u1);
        const p0 = new THREE.Vector3(x, baseY + 1.45 + h, z);
        const p1 = new THREE.Vector3(x, baseY + 1.45 + h1, z1);
        const len = p0.distanceTo(p1);
        const chord = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, len), steelM);
        chord.position.copy(p0).lerp(p1, 0.5);
        chord.lookAt(p1); g.add(chord);
        // 斜腹杆
        const b0 = new THREE.Vector3(x, baseY + 1.5, z);
        const diag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, b0.distanceTo(p1)), steelM);
        diag.position.copy(b0).lerp(p1, 0.5); diag.lookAt(p1); g.add(diag);
      }
    }
  }
  // 顶部横向联结风撑
  for (let i = 1; i < segs; i++) {
    const u = i / segs, z = -span * 0.5 + u * span;
    const brace = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.18, 0.18), steelM);
    brace.position.set(0, baseY + 1.45 + archH(u), z); g.add(brace);
  }
  return g;
}

/* 民国叮当有轨电车、黄包车、老爷车 */
export function buildTram() {
  const g = new THREE.Group();
  const greenM = mat('#3c6654', { roughness: 0.52, metalness: 0.15 });
  const creamM = mat('#ece2c8', { roughness: 0.65 });
  const roofM = mat('#4e463e', { roughness: 0.78 });
  const winM = makeWindowMat(1.15);

  const lower = new THREE.Mesh(new RoundedBoxGeometry(7.2, 1.05, 2.05, 2, 0.08), greenM);
  lower.position.y = 0.85; lower.castShadow = true; g.add(lower);
  const upper = new THREE.Mesh(new RoundedBoxGeometry(7.1, 1.15, 1.98, 2, 0.06), creamM);
  upper.position.y = 1.9; upper.castShadow = true; g.add(upper);
  const roof = new THREE.Mesh(new RoundedBoxGeometry(7.35, 0.26, 2.12, 2, 0.08), roofM);
  roof.position.y = 2.6; g.add(roof);
  // 受电弓
  const panto = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.08), mat('#333'));
  panto.position.set(0, 3.0, 0); g.add(panto);
  for (const sz of [-1, 1]) {
    const wStrip = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 0.78), winM);
    wStrip.position.set(0, 1.92, sz * 1.01);
    if (sz < 0) wStrip.rotation.y = Math.PI;
    g.add(wStrip);
  }
  // 车灯
  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff0c0' }));
    hl.position.set(sx * 3.62, 1.0, 0); g.add(hl);
  }
  return g;
}

export function buildRickshaw() {
  const g = new THREE.Group();
  const darkM = mat('#2a221c');
  const hoodM = mat('#78382c');
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.65, 0.86, 2, 0.05), darkM);
  seat.position.set(-0.25, 0.75, 0); seat.castShadow = true; g.add(seat);
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.88, 10, 1, false, 0, Math.PI), hoodM);
  hood.rotation.x = Math.PI / 2; hood.position.set(-0.35, 1.12, 0); g.add(hood);
  for (const sz of [-0.52, 0.52]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 6, 14), darkM);
    wheel.position.set(-0.22, 0.44, sz); g.add(wheel);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.05, 0.05), darkM);
    shaft.position.set(0.65, 0.75, sz * 0.52); g.add(shaft);
  }
  const puller = buildEraPerson('republic', { female: false, color: '#5c6670', scale: 0.92 });
  puller.position.set(1.38, 0, 0); puller.rotation.y = Math.PI / 2;
  g.add(puller);
  g.userData = { puller };
  return g;
}

export function buildVintageCar(color = '#2b3a4a') {
  const g = new THREE.Group();
  const bodyM = mat(color, { roughness: 0.36, metalness: 0.38 });
  const darkM = mat('#1d1e20', { roughness: 0.82 });
  const chrome = mat('#d6d4cc', { roughness: 0.25, metalness: 0.78 });

  const hood = new THREE.Mesh(new RoundedBoxGeometry(1.55, 0.56, 1.05, 2, 0.08), bodyM);
  hood.position.set(0.85, 0.72, 0); hood.castShadow = true; g.add(hood);
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.65, 0.92, 1.34, 2, 0.1), bodyM);
  cab.position.set(-0.55, 0.98, 0); cab.castShadow = true; g.add(cab);
  const grill = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.62), chrome);
  grill.position.set(1.63, 0.72, 0); g.add(grill);
  for (const [wx, wz] of [[1.05, 0.68], [1.05, -0.68], [-0.95, 0.68], [-0.95, -0.68]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 10), darkM);
    wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.32, wz); g.add(wh);
  }
  for (const sz of [-0.36, 0.36]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff0c2' }));
    hl.position.set(1.65, 0.78, sz); g.add(hl);
  }
  return g;
}

/* ============================================================================
 *  卷叁 · 八十年代（人民百货大楼 + 筒子楼 + 新华书店 + 混凝土大桥 + 自行车流 + 公共汽车）
 * ============================================================================ */

export function build80sBuilding(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? rr(10.5, 13.5);
  const d = opts.d ?? rr(6.8, 8.2);
  const floors = opts.floors ?? 4;
  const h1 = 3.2, hf = 2.65;
  const totalH = h1 + (floors - 1) * hf;
  const wallCol = opts.wall || pick(['#e3dfd2', '#dcd6c5', '#d7d5cc', '#e5decb']);
  const wallM = mat(wallCol, { roughness: 0.9 });
  const trimM = mat('#c8c2b2', { roughness: 0.88 });
  const winFrameM = mat('#3c524a', { roughness: 0.78 }); // 80年代经典深绿/墨绿窗框
  const winM = makeWindowMat(opts.warmth ?? rr(0.75, 1.15));

  const body = new THREE.Mesh(new RoundedBoxGeometry(w, totalH, d, 2, 0.04), wallM);
  body.position.y = totalH * 0.5;
  body.castShadow = body.receiveShadow = true; g.add(body);

  // 一层国营商铺玻璃橱窗与挑檐雨棚
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.22, 1.5), trimM);
  canopy.position.set(0, h1, d * 0.5 + 0.65); canopy.castShadow = true; g.add(canopy);
  const shopWin = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.2, h1 - 0.65), winM);
  shopWin.position.set(0, h1 * 0.48, d * 0.5 + 0.03); g.add(shopWin);

  // 二至顶层整齐格窗 + 空调外机/晾衣小阳台（致敬《深圳上河图》的清爽微缩细节）
  const cols = Math.max(4, Math.round(w / 2.2));
  for (let f = 1; f < floors; f++) {
    const wy = h1 + (f - 0.48) * hf;
    const sillBand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.14, d + 0.16), trimM);
    sillBand.position.y = h1 + (f - 1) * hf + 0.1; g.add(sillBand);

    for (let c = 0; c < cols; c++) {
      const wx = ((c + 0.5) / cols - 0.5) * (w * 0.86);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.48, 0.1), winFrameM);
      fr.position.set(wx, wy, d * 0.5 + 0.02); g.add(fr);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.30), winM);
      gl.position.set(wx, wy, d * 0.5 + 0.08); g.add(gl);
      const bw = gl.clone(); bw.position.z = -d * 0.5 - 0.03; bw.rotation.y = Math.PI; g.add(bw);
    }
    if (opts.balconies && f >= 1) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.78, 0.78), trimM);
      bal.position.set(0, h1 + (f - 1) * hf + 0.48, d * 0.5 + 0.38); g.add(bal);
      // 80年代生活烟火：阳台晾晒衣物与窗台盆栽
      const clothCols = ['#d95c48', '#e6dfd0', '#4d78a6', '#d9b452'];
      for (let ci = 0; ci < 3; ci++) {
        if ((f + ci) % 2 === 0) {
          const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.06), mat(clothCols[(f + ci) % clothCols.length], { noSnow: true }));
          shirt.position.set(-w * 0.28 + ci * (w * 0.28), h1 + (f - 1) * hf + 1.15, d * 0.5 + 0.56);
          g.add(shirt);
        }
      }
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.22, 6), mat('#a65d42'));
      pot.position.set(w * 0.34, h1 + (f - 1) * hf + 0.98, d * 0.5 + 0.55); g.add(pot);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), mat('#5d7f4e', { flatShading: true }));
      bush.position.set(w * 0.34, h1 + (f - 1) * hf + 1.18, d * 0.5 + 0.55); g.add(bush);
    } else if (f === 1 && rnd() > 0.3) {
      // 经典老式窗机/空调外机
      const ac = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.32), mat('#d4d0c5'));
      ac.position.set(-w * 0.24, wy - 0.35, d * 0.5 + 0.22); g.add(ac);
    }
  }

  // 屋顶女儿墙与水箱
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.55, d + 0.25), trimM);
  parapet.position.y = totalH + 0.26; g.add(parapet);
  if (rnd() > 0.35) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.2, 10), mat('#7a8286', { metalness: 0.3 }));
    tank.position.set(w * 0.26, totalH + 1.1, -d * 0.15); g.add(tank);
  }

  // 80年代红白/绿白国营大招牌（屋顶大牌附角钢支架，稳固立于女儿墙上）
  if (opts.name) {
    const signBg = opts.signBg || '#9e2b22';
    const sgW = Math.min(6.4, w * 0.68);
    const sg = makeEraSignMesh(opts.name, sgW, 1.05, { bg: signBg, fg: '#fbf5e8', border: '#fbf5e8', glow: !!opts.rooftopSign });
    const sgY = opts.rooftopSign ? totalH + 1.18 : h1 + 0.65;
    const sgZ = d * 0.5 + (opts.rooftopSign ? 0.08 : 0.78);
    sg.position.set(0, sgY, sgZ);
    g.add(sg);
    if (opts.rooftopSign) {
      const steelM = mat('#5a6065', { roughness: 0.5, metalness: 0.45, noSnow: true });
      for (const sx of [-sgW * 0.36, 0, sgW * 0.36]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), steelM);
        leg.position.set(sx, totalH + 0.42, sgZ);
        g.add(leg);
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.08), steelM);
        brace.position.set(sx, totalH + 0.58, sgZ - 0.32);
        brace.rotation.x = 0.55;
        g.add(brace);
      }
    }
  }
  return g;
}

/* 八十年代人民大桥（混凝土平拱桥 + 白漆护栏） */
export function build80sConcreteBridge(baseY = 0.48) {
  const g = new THREE.Group();
  const span = 18.6, wid = 6.0;
  const concM = mat('#d6d2c6', { roughness: 0.88 });
  const roadM = matTex('asphalt', '#888b8d', [2, 6]);
  const railM = mat('#e8e4d8', { roughness: 0.82 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.42, span + 1.2), roadM);
  deck.position.y = baseY + 1.2; deck.castShadow = deck.receiveShadow = true; g.add(deck);
  const girder = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.5, 0.55, span), concM);
  girder.position.y = baseY + 0.75; g.add(girder);
  for (const pz of [-5.2, 5.2]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(wid - 1.2, 1.6, 0.85), concM);
    pier.position.set(0, baseY + 0.1, pz); g.add(pier);
  }
  for (const sz of [-1, 1]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.28, 2.2), roadM);
    ramp.position.set(0, baseY + 0.58, sz * (span * 0.5 + 1.4)); ramp.rotation.x = sz * 0.42; g.add(ramp);
  }
  for (const sx of [-1, 1]) {
    const x = sx * (wid * 0.5 - 0.14);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, span + 1.0), railM);
    topBar.position.set(x, baseY + 2.15, 0); g.add(topBar);
    for (let z = -span * 0.5; z <= span * 0.5; z += 1.55) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.14), railM);
      p.position.set(x, baseY + 1.75, z); g.add(p);
    }
    const lamp = makeStreetLamp(3.2, '80s');
    lamp.position.set(x, baseY + 1.4, 0);
    lamp.rotation.y = sx > 0 ? Math.PI : 0;
    g.add(lamp);
  }
  return g;
}

/* 八十年代二八大杠自行车 + 骑车人、复古大巴 */
export function buildCyclist() {
  const g = new THREE.Group();
  const metalM = mat('#2a2e30', { metalness: 0.55, roughness: 0.45 });
  for (const wx of [-0.52, 0.52]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 6, 14), metalM);
    w.position.set(wx, 0.34, 0); g.add(w);
  }
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.045, 0.045), metalM);
  frame.position.set(0, 0.62, 0); g.add(frame);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.44), metalM);
  handle.position.set(0.45, 0.88, 0); g.add(handle);

  const rider = buildEraPerson('80s', { scale: 0.90 });
  rider.position.set(-0.08, 0.25, 0);
  rider.rotation.y = Math.PI / 2;
  g.add(rider);
  g.userData = { rider };
  return g;
}

export function buildRetroBus(color = '#c95c38') {
  const g = new THREE.Group();
  const lowerM = mat(color, { roughness: 0.58 });
  const upperM = mat('#ebe4d2', { roughness: 0.65 });
  const winM = makeWindowMat(0.95);

  const lo = new THREE.Mesh(new RoundedBoxGeometry(6.6, 1.05, 2.2, 2, 0.1), lowerM);
  lo.position.y = 0.88; lo.castShadow = true; g.add(lo);
  const hi = new THREE.Mesh(new RoundedBoxGeometry(6.5, 1.0, 2.14, 2, 0.1), upperM);
  hi.position.y = 1.82; hi.castShadow = true; g.add(hi);
  for (const sz of [-1, 1]) {
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.68), winM);
    ws.position.set(0, 1.85, sz * 1.08);
    if (sz < 0) ws.rotation.y = Math.PI;
    g.add(ws);
  }
  for (const [wx, wz] of [[2.0, 1.12], [2.0, -1.12], [-2.0, 1.12], [-2.0, -1.12]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.2, 10), mat('#222'));
    wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.38, wz); g.add(wh);
  }
  for (const sz of [-0.65, 0.65]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff2cc' }));
    hl.position.set(3.32, 0.82, sz); g.add(hl);
  }
  return g;
}

/* ============================================================================
 *  卷肆 · 当代滨水（玻璃幕墙地标塔楼 + 滨水商业盒 + 斜拉云桥 + 现代车流）
 * ============================================================================ */

export function buildModernTower(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w ?? rr(11, 15);
  const d = opts.d ?? rr(9.5, 12.5);
  const h = opts.h ?? rr(26, 44);
  const tint = opts.tint || pick(['#cce0ea', '#cde4dc', '#d8dfe6', '#b8d4e3']);
  const glassM = makeCurtainWallMat(tint, [Math.max(1, Math.round(w / 5)), Math.max(2, Math.round(h / 10))]);
  const panelM = mat(opts.panel || '#d9dde0', { roughness: 0.48, metalness: 0.25 });
  const ledM = new THREE.MeshStandardMaterial({
    color: '#9ee0f5', emissive: new THREE.Color('#5ad0ff'), emissiveIntensity: 0.2, roughness: 0.3,
  });
  LANTERN_MATS.push(ledM);

  // 滨水裙楼（通透双层暖光大堂 + 香槟金柱廊）
  const podH = 4.8;
  const champagneM = mat('#d6cdb9', { roughness: 0.34, metalness: 0.55 });
  const warmAtriumM = makeModernAtriumMat(1.1);
  const pod = new THREE.Mesh(new RoundedBoxGeometry(w + 2.4, podH, d + 1.8, 2, 0.12), glassM);
  pod.position.y = podH * 0.5; pod.castShadow = pod.receiveShadow = true; g.add(pod);
  const lobbyGlow = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.6, podH - 0.9), warmAtriumM);
  lobbyGlow.position.set(0, podH * 0.48, d * 0.5 + 0.94); g.add(lobbyGlow);
  for (let i = 0; i <= 4; i++) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, podH, 0.28), champagneM);
    col.position.set(-(w + 1.2) * 0.5 + (i / 4) * (w + 1.2), podH * 0.5, d * 0.5 + 0.98);
    g.add(col);
  }
  const podCap = new THREE.Mesh(new THREE.BoxGeometry(w + 3.0, 0.34, d + 2.4), panelM);
  podCap.position.y = podH + 0.17; g.add(podCap);

  // 主塔楼下段 + 中部内凹暖光空中中庭 + 错层收分上段（雕塑级地标剪影）
  const t1H = h * 0.56;
  const t1 = new THREE.Mesh(new RoundedBoxGeometry(w, t1H, d, 2, 0.22), glassM);
  t1.position.y = podH + t1H * 0.5; t1.castShadow = t1.receiveShadow = true; g.add(t1);

  // 内凹发光空中中庭腰带（打破沉闷方盒体量）
  const midH = 2.6;
  const midCore = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, midH, d * 0.84), warmAtriumM);
  midCore.position.y = podH + t1H + midH * 0.5; g.add(midCore);
  const midSlab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.30, d + 0.4), champagneM);
  midSlab.position.y = podH + t1H + midH + 0.15; g.add(midSlab);

  const t2H = h * 0.38;
  const shX = opts.shiftX || 0.8;
  const t2 = new THREE.Mesh(new RoundedBoxGeometry(w * 0.78, t2H, d * 0.76, 2, 0.22), glassM);
  t2.position.set(shX, podH + t1H + midH + t2H * 0.5, 0);
  t2.castShadow = true; g.add(t2);

  // 斜切雕塑天际冠与发光流光灯带 + 顶冠天线
  const crownY = podH + t1H + midH + t2H;
  const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.55, d * 0.80), champagneM);
  crown.position.set(shX, crownY + 0.24, 0);
  crown.rotation.z = shX >= 0 ? 0.08 : -0.08;
  g.add(crown);
  const ledBand = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.26, d * 0.82), ledM);
  ledBand.position.set(shX, crownY - 0.28, 0); g.add(ledBand);
  if (h >= 38) {
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.18, 6.5, 6), champagneM);
    spire.position.set(shX, crownY + 3.4, 0); g.add(spire);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), ledM);
    beacon.position.set(shX, crownY + 6.7, 0); g.add(beacon);
  }

  // 空中退台花园笔触绿植
  const terraceY = podH + t1H + 0.12;
  for (const sx of [-1, 1]) {
    const skyTree = buildSpringTree(0.76, false);
    skyTree.position.set(sx * (w * 0.36), terraceY, d * 0.38);
    g.add(skyTree);
  }
  // 立面香槟金竖向格栅折线肋条（增强高级建筑光影韵律）
  for (let i = 0; i <= 4; i++) {
    const fx = -w * 0.48 + (i / 4) * (w * 0.96);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, t1H, 0.28), champagneM);
    fin.position.set(fx, podH + t1H * 0.5, d * 0.5 + 0.08);
    g.add(fin);
  }
  for (const sx of [-1, 1]) {
    const finSide = new THREE.Mesh(new THREE.BoxGeometry(0.28, t1H, d + 0.36), champagneM);
    finSide.position.set(sx * (w * 0.5 + 0.05), podH + t1H * 0.5, 0);
    g.add(finSide);
  }

  if (opts.name) {
    const sg = makeEraSignMesh(opts.name, Math.min(7.2, w * 0.62), 1.25, { bg: '#0f1822', fg: '#9be6ff', border: '#4cb8e0', glow: true });
    sg.position.set(0, podH + 0.95, d * 0.5 + 1.05); g.add(sg);
  }
  return g;
}

export function buildWaterfrontPavilion(name = '滨水咖啡馆') {
  const g = new THREE.Group();
  const glassM = makeCurtainWallMat('#d8ebf0', [2, 1]);
  const woodM = mat('#a67f56', { roughness: 0.75 });
  const roofM = mat('#e4e7ea', { roughness: 0.5, metalness: 0.2 });

  const body = new THREE.Mesh(new RoundedBoxGeometry(10.5, 4.2, 6.2, 2, 0.08), glassM);
  body.position.y = 2.1; body.castShadow = true; g.add(body);
  // 温润原木吊顶出檐 + 白色飘板
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.14, 7.5), woodM);
  soffit.position.y = 4.18; g.add(soffit);
  const roof = new THREE.Mesh(new RoundedBoxGeometry(12.2, 0.32, 7.8, 2, 0.08), roofM);
  roof.position.y = 4.42; roof.castShadow = true; g.add(roof);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.16, 2.8), woodM);
  deck.position.set(0, 0.08, 4.3); deck.receiveShadow = true; g.add(deck);
  // 滨水露天咖啡座与暖米白遮阳伞
  for (const dx of [-3.4, 3.4]) {
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 10), mat('#ebe4d6'));
    tb.position.set(dx, 0.72, 4.4); g.add(tb);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), mat('#4a4e52'));
    pole.position.set(dx, 1.15, 4.4); g.add(pole);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.32, 10), mat('#efe7d6'));
    umb.position.set(dx, 2.25, 4.4); umb.castShadow = true; g.add(umb);
  }
  const sg = makeEraSignMesh(name, 4.2, 0.86, { bg: '#162028', fg: '#f4ece0', border: '#7bc7df', glow: true });
  sg.position.set(0, 4.98, 3.6); g.add(sg);
  return g;
}

/* 民国小火轮 & 当代玻璃观光游船 & 80年代绿邮筒/红电话亭 */
export function buildSteamFerry() {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new RoundedBoxGeometry(7.2, 0.9, 2.1, 2, 0.25), mat('#3a3e42'));
  hull.position.y = 0.45; hull.castShadow = true; g.add(hull);
  const deck = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.95, 1.85, 2, 0.08), mat('#ebe3d0'));
  deck.position.set(-0.2, 1.32, 0); deck.castShadow = true; g.add(deck);
  const winM = makeWindowMat(1.1);
  for (const sz of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.48), winM);
    w.position.set(-0.2, 1.36, sz * 0.94); if (sz < 0) w.rotation.y = Math.PI; g.add(w);
  }
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.35, 8), mat('#8a3326'));
  stack.position.set(-0.4, 2.35, 0); g.add(stack);
  return g;
}

export function buildModernCruiseBoat() {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new RoundedBoxGeometry(8.8, 0.85, 2.4, 2, 0.28), mat('#e8ecef', { roughness: 0.35 }));
  hull.position.y = 0.42; hull.castShadow = true; g.add(hull);
  const glass = new THREE.Mesh(new RoundedBoxGeometry(6.2, 1.05, 2.1, 2, 0.18), makeCurtainWallMat('#a8d4e6', [2, 1]));
  glass.position.set(-0.3, 1.25, 0); glass.castShadow = true; g.add(glass);
  const led = new THREE.MeshStandardMaterial({ color: '#78dcff', emissive: new THREE.Color('#56caff'), emissiveIntensity: 0.45 });
  LANTERN_MATS.push(led);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.08, 2.45), led);
  strip.position.y = 0.86; g.add(strip);
  return g;
}

/* 当代流线型电动滨江游艇（彻底替代现代河段中的古代木质乌篷船！） */
export function buildModernYacht() {
  const g = new THREE.Group();
  const whiteM = mat('#f2f5f7', { roughness: 0.26, metalness: 0.18 });
  const darkGlass = mat('#1d2e3d', { roughness: 0.14, metalness: 0.65 });
  const deckM = mat('#c8b698', { roughness: 0.65 });
  const hull = new THREE.Mesh(new RoundedBoxGeometry(6.4, 0.68, 2.05, 2, 0.24), whiteM);
  hull.position.y = 0.34; hull.castShadow = true; g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.02, 2.1, 4), whiteM);
  bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4;
  bow.scale.set(0.45, 1.0, 1.42);
  bow.position.set(4.1, 0.38, 0); g.add(bow);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 1.75), deckM);
  deck.position.set(-0.2, 0.70, 0); g.add(deck);
  const cabin = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.78, 1.55, 2, 0.18), darkGlass);
  cabin.position.set(0.3, 1.06, 0); cabin.castShadow = true; g.add(cabin);
  const roof = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.12, 1.62, 2, 0.05), whiteM);
  roof.position.set(0.1, 1.48, 0); g.add(roof);
  const led = new THREE.MeshStandardMaterial({ color: '#80e4ff', emissive: new THREE.Color('#4cd2ff'), emissiveIntensity: 0.55 });
  LANTERN_MATS.push(led);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.07, 2.10), led);
  strip.position.y = 0.66; g.add(strip);
  return g;
}

export function build80sStreetProps() {
  const g = new THREE.Group();
  // 经典墨绿邮筒
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 1.15, 10), mat('#1f613b'));
  post.position.set(0, 0.58, 0); post.castShadow = true; g.add(post);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), mat('#1f613b'));
  cap.position.set(0, 1.15, 0); g.add(cap);
  // 经典红白公用电话亭
  const booth = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.0, 0.85), mat('#a83228'));
  booth.position.set(2.4, 1.0, 0); booth.castShadow = true; g.add(booth);
  const bGlass = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.15, 0.88), makeWindowMat(0.9));
  bGlass.position.set(2.4, 1.15, 0); g.add(bGlass);
  return g;
}

/* 当代白色斜拉云桥（轻盈双塔斜拉索 + 玻璃栏板 + 夜间浅蓝光带） */
export function buildCableStayedBridge(baseY = 0.48) {
  const g = new THREE.Group();
  const span = 19.0, wid = 6.2;
  const whiteSteel = mat('#e6eaed', { roughness: 0.38, metalness: 0.42 });
  const deckM = mat('#c8c5bc', { roughness: 0.72 });
  const cableM = mat('#cfd6db', { roughness: 0.4, metalness: 0.65 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#b4dce8', transparent: true, opacity: 0.42, roughness: 0.1, side: THREE.DoubleSide });
  const ledM = new THREE.MeshStandardMaterial({ color: '#6ad8ff', emissive: new THREE.Color('#48c8ff'), emissiveIntensity: 0.25, roughness: 0.3 });
  LANTERN_MATS.push(ledM);

  const deck = new THREE.Mesh(new RoundedBoxGeometry(wid, 0.38, span + 1.2, 2, 0.06), deckM);
  deck.position.y = baseY + 1.45; deck.castShadow = deck.receiveShadow = true; g.add(deck);
  for (const sz of [-1, 1]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.28, 3.4), deckM);
    ramp.position.set(0, baseY + 0.72, sz * (span * 0.5 + 2.1)); ramp.rotation.x = sz * 0.36; g.add(ramp);
  }
  for (const sx of [-1, 1]) {
    const x = sx * (wid * 0.5 - 0.12);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(span, 1.05), glassM);
    gl.rotation.y = Math.PI / 2; gl.position.set(x, baseY + 2.15, 0); g.add(gl);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, span), ledM);
    led.position.set(x, baseY + 2.72, 0); g.add(led);
  }

  // 两座优雅白色斜倾塔柱 + 扇形拉索
  for (const sz of [-1, 1]) {
    const topPos = new THREE.Vector3(0, baseY + 16.2, sz * 6.4);
    for (const sx of [-1, 1]) {
      const botPos = new THREE.Vector3(sx * 2.5, baseY + 0.5, sz * 9.0);
      const len = topPos.distanceTo(botPos);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, len, 10), whiteSteel);
      leg.position.copy(topPos).lerp(botPos, 0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), topPos.clone().sub(botPos).normalize());
      leg.castShadow = true; g.add(leg);
    }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), ledM);
    beacon.position.copy(topPos); g.add(beacon);

    for (let k = 0; k < 5; k++) {
      const anchorZ = sz * (1.6 + k * 1.85);
      for (const sx of [-1, 1]) {
        const anchor = new THREE.Vector3(sx * (wid * 0.46), baseY + 1.65, anchorZ);
        const start = topPos.clone().add(new THREE.Vector3(0, -k * 0.9, 0));
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, start.distanceTo(anchor), 5), cableM);
        cable.position.copy(start).lerp(anchor, 0.5);
        cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), start.clone().sub(anchor).normalize());
        g.add(cable);
      }
    }
  }
  return g;
}

export function buildModernCar(color = '#e6e8ea') {
  const g = new THREE.Group();
  const bodyM = mat(color, { roughness: 0.28, metalness: 0.48 });
  const glassM = mat('#223340', { roughness: 0.14, metalness: 0.6 });
  const tireM = mat('#1a1b1e', { roughness: 0.88 });

  const body = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.68, 1.56, 2, 0.14), bodyM);
  body.position.y = 0.58; body.castShadow = true; g.add(body);
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.85, 0.56, 1.38, 2, 0.14), glassM);
  cab.position.set(-0.18, 1.08, 0); cab.castShadow = true; g.add(cab);
  for (const [wx, wz] of [[1.05, 0.78], [1.05, -0.78], [-1.05, 0.78], [-1.05, -0.78]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 10), tireM);
    wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.28, wz); g.add(wh);
  }
  for (const sz of [-0.52, 0.52]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.28), new THREE.MeshBasicMaterial({ color: '#eef7ff' }));
    hl.position.set(1.70, 0.64, sz); g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.32), new THREE.MeshBasicMaterial({ color: '#ff3b30' }));
    tl.position.set(-1.70, 0.64, sz); g.add(tl);
  }
  return g;
}
