/* 《清明上河图 · 千年汴河》—— 四代八景「画中戏」微剧情动画模块
 * 北宋：虹桥抛缆救援 / 临水茶坊评书与柳荫垂钓 / 孙羊正店勾栏杂耍
 * 民国：外滩钟楼报时与白鸽绕飞 / 骑楼镁光灯留影与报童奔跑
 * 80s：露天胶片电影放映场 / 梧桐树下象棋对弈
 * 当代：江畔吉他弹唱、滨水风筝与夜空无人机光影编队
 */
import * as THREE from 'three';
import { PAL, mat, rnd, rr, getCharacterFaceMat } from './materials.js';
import { buildSongPerson, animateSongPerson } from './builders.js';
import { buildEraPerson } from './eras.js';

function makeSoftGlowTex(inner = 'rgba(255,244,210,1)', mid = 'rgba(255,214,140,0.45)') {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.42, mid);
  gr.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function makeNoteTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 64, 64);
  g.fillStyle = '#ffe6a8';
  g.font = '700 44px serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('♪', 32, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSteamTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(255,252,244,0.62)');
  gr.addColorStop(1, 'rgba(255,252,244,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/* 80年代露天电影动态画布（黑白老电影光影剪影循环播放） */
function createVintageFilmCanvas() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 144;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  let lastDraw = -1;

  function draw(t) {
    if (t - lastDraw < 0.085) return; // ~12fps 老式胶片质感
    lastDraw = t;
    const flick = 0.90 + Math.sin(t * 31.0) * 0.05 + Math.cos(t * 53.0) * 0.04;
    const bg = Math.round(218 * flick);
    g.fillStyle = `rgb(${bg},${Math.round(bg * 0.96)},${Math.round(bg * 0.88)})`;
    g.fillRect(0, 0, 256, 144);

    // 胶片晕影
    const vig = g.createRadialGradient(128, 72, 36, 128, 72, 145);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(18,16,14,0.48)');
    g.fillStyle = vig;
    g.fillRect(0, 0, 256, 144);

    const cycle = t % 12.0;
    g.fillStyle = '#201e1c';
    if (cycle < 2.2) {
      // 片头字幕帧
      g.fillRect(0, 0, 256, 144);
      g.strokeStyle = 'rgba(242,232,208,0.65)';
      g.lineWidth = 3;
      g.strokeRect(18, 16, 220, 112);
      g.fillStyle = '#f2e6cc';
      g.font = '700 26px "Noto Serif SC", serif';
      g.textAlign = 'center';
      g.fillText('汴河春晓', 128, 74);
      g.font = '400 12px "Noto Serif SC", serif';
      g.fillText('红星电影放映队 · 1984', 128, 102);
    } else {
      // 远山与大桥剪影
      g.fillStyle = 'rgba(42,40,38,0.35)';
      g.beginPath();
      g.moveTo(0, 104);
      g.quadraticCurveTo(64, 58, 134, 92);
      g.quadraticCurveTo(195, 62, 256, 98);
      g.lineTo(256, 144); g.lineTo(0, 144);
      g.fill();

      // 地平线与奔跑/骑车人物剪影
      g.fillStyle = '#22201d';
      g.fillRect(0, 104, 256, 40);
      const px = ((t * 36) % 290) - 20;
      const bob = Math.abs(Math.sin(t * 7)) * 3;
      // 自行车剪影
      g.strokeStyle = '#181614';
      g.lineWidth = 2.5;
      g.beginPath(); g.arc(px - 10, 99, 7, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(px + 10, 99, 7, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(px - 10, 99); g.lineTo(px, 88); g.lineTo(px + 10, 99); g.stroke();
      // 骑车人剪影
      g.fillStyle = '#181614';
      g.beginPath(); g.arc(px - 1, 74 - bob, 5, 0, Math.PI * 2); g.fill();
      g.fillRect(px - 5, 79 - bob, 8, 13);
      // 飞鸟
      for (let i = 0; i < 3; i++) {
        const bx = 256 - ((t * 22 + i * 48) % 280);
        const by = 32 + i * 9 + Math.sin(t * 5 + i) * 4;
        g.beginPath();
        g.moveTo(bx - 5, by); g.quadraticCurveTo(bx - 2, by - 4, bx, by);
        g.quadraticCurveTo(bx + 2, by - 4, bx + 5, by);
        g.stroke();
      }
    }

    // 胶片竖向划痕
    if (Math.sin(t * 17) > 0.35) {
      const sx = ((t * 97) % 220) + 18;
      g.strokeStyle = 'rgba(255,255,255,0.28)';
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, 144); g.stroke();
    }
    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}

/* 构造一只简洁优雅的白鸽 */
function buildDove() {
  const g = new THREE.Group();
  const wM = mat('#f8f6f0', { roughness: 0.72, noSnow: true });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), wM);
  body.scale.set(1.6, 0.75, 0.8);
  g.add(body);
  const wl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.34), wM);
  wl.position.set(0, 0.02, -0.17);
  const wr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.34), wM);
  wr.position.set(0, 0.02, 0.17);
  g.add(wl, wr);
  g.userData = { wl, wr };
  return g;
}

/* 构造一座 80 年代老式胶片电影放映机 */
function buildFilmProjector() {
  const g = new THREE.Group();
  const darkM = mat('#2a2d30', { roughness: 0.55, metalness: 0.45 });
  const brassM = mat('#b59862', { roughness: 0.42, metalness: 0.6 });
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.45), mat('#6b5138'));
  stand.position.y = 0.48; stand.castShadow = true; g.add(stand);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.52), darkM);
  body.position.set(0, 1.14, 0); body.castShadow = true; g.add(body);

  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.24, 10), brassM);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 1.16, 0.34); g.add(lens);

  // 上下两个旋转胶片盘
  const reelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 14), darkM);
  reelTop.rotation.z = Math.PI / 2;
  reelTop.position.set(0.18, 1.46, -0.14); g.add(reelTop);
  const reelBot = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.05, 14), darkM);
  reelBot.rotation.z = Math.PI / 2;
  reelBot.position.set(0.18, 1.40, 0.16); g.add(reelBot);

  g.userData = { reelTop, reelBot };
  return g;
}

/* 构造一把简洁菱形风筝 */
function buildKite(colorA, colorB) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.58);
  shape.lineTo(0.42, 0);
  shape.lineTo(0, -0.72);
  shape.lineTo(-0.42, 0);
  shape.closePath();
  const kMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    mat(colorA, { side: THREE.DoubleSide, roughness: 0.65, noSnow: true })
  );
  g.add(kMesh);
  const cross = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.03, 0.03), mat(colorB, { noSnow: true }));
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.25, 0.03), mat(colorB, { noSnow: true }));
  g.add(cross, spine);

  // 飘带尾巴
  const tails = [];
  for (let i = 0; i < 4; i++) {
    const rb = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.38), mat(i % 2 ? colorB : colorA, { side: THREE.DoubleSide, noSnow: true }));
    rb.position.set(0, -0.92 - i * 0.36, 0);
    g.add(rb);
    tails.push(rb);
  }
  g.userData = { tails };
  return g;
}

export function buildMicroStories(scene, env) {
  const { GROUND_Y, bridgeGroup, bridgeArcY, BRIDGE_CFG, heroShip, spawnWaterRipple } = env;
  const updaters = [];

  /* ============================================================================
   *  一 · 北宋 · 虹桥抛缆救援（动态悬链救生缆 + 桥头拉绳人 + 水花涟漪）
   * ============================================================================ */
  {
    const ropePts = 18;
    const ropePos = new Float32Array(ropePts * 3);
    const ropeGeo = new THREE.BufferGeometry();
    ropeGeo.setAttribute('position', new THREE.BufferAttribute(ropePos, 3));
    const ropeMat = new THREE.LineBasicMaterial({ color: '#c7a46b' });
    const ropeLine = new THREE.Line(ropeGeo, ropeMat);
    ropeLine.frustumCulled = false;
    scene.add(ropeLine);

    // 绳端系着的木钩/绳圈浮标
    const ropeKnot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat('#9e7442', { noSnow: true }));
    scene.add(ropeKnot);

    // 桥东栏杆边俯身抛缆的宋代汉子（x = -142 + 半宽）
    const uRes = 0.56;
    const resY = bridgeArcY(uRes) + BRIDGE_CFG.deckThick * 0.5;
    const resZ = -BRIDGE_CFG.span * 0.5 + uRes * BRIDGE_CFG.span;
    const rescuer = buildSongPerson({ role: 'porter', hat: 'cloth', prop: 'none', scale: 1.04 });
    rescuer.position.set(BRIDGE_CFG.width * 0.5 - 0.42, resY, resZ);
    rescuer.rotation.y = Math.PI / 2;
    bridgeGroup.add(rescuer);

    // 船头伸手接缆的船工
    const catcher = buildSongPerson({ role: 'boatman', hat: 'douli', prop: 'none', scale: 1.0 });
    catcher.position.set(5.45, 0.78, 0.15);
    catcher.rotation.y = Math.PI / 2;
    heroShip.add(catcher);

    const pStart = new THREE.Vector3();
    const pEnd = new THREE.Vector3();
    let lastSplashCycle = -1;

    updaters.push((t) => {
      // 8 秒一轮：抛缆甩出 (0..2.2s) → 落船头接住拉紧 (2.2..6.2s) → 回松准备下一轮 (6.2..8s)
      const cyc = Math.floor(t / 8.0);
      const u = (t % 8.0) / 8.0;
      const throwP = u < 0.28 ? (u / 0.28) : u < 0.78 ? 1.0 : 1.0 - (u - 0.78) / 0.22;
      const taut = u >= 0.30 && u <= 0.76 ? Math.sin(((u - 0.30) / 0.46) * Math.PI) : 0;

      rescuer.getWorldPosition(pStart);
      pStart.y += 1.02;
      catcher.getWorldPosition(pEnd);
      pEnd.y += 1.02;

      const curEnd = pStart.clone().lerp(pEnd, Math.min(1, throwP));
      const sag = (1.0 - taut * 0.78) * 1.45 * Math.min(1, throwP) + Math.sin(t * 5.2) * 0.08;

      const arr = ropeGeo.attributes.position.array;
      for (let i = 0; i < ropePts; i++) {
        const s = i / (ropePts - 1);
        const px = THREE.MathUtils.lerp(pStart.x, curEnd.x, s);
        const pz = THREE.MathUtils.lerp(pStart.z, curEnd.z, s);
        const arc = Math.sin(s * Math.PI);
        const py = THREE.MathUtils.lerp(pStart.y, curEnd.y, s) - arc * sag + (u < 0.26 ? arc * 0.9 * (1 - throwP) : 0);
        arr[i * 3] = px; arr[i * 3 + 1] = Math.max(0.12, py); arr[i * 3 + 2] = pz;
      }
      ropeGeo.attributes.position.needsUpdate = true;
      ropeKnot.position.set(curEnd.x, Math.max(0.18, curEnd.y), curEnd.z);

      // 抛缆落水附近激起微弱涟漪
      if (u > 0.24 && u < 0.30 && cyc !== lastSplashCycle && spawnWaterRipple) {
        lastSplashCycle = cyc;
        spawnWaterRipple((pStart.x + pEnd.x) * 0.5, (pStart.z + pEnd.z) * 0.5);
      }

      // 桥上拉绳人与船头接缆人动作联动
      animateSongPerson(rescuer, t * 4.0, 'wave');
      rescuer.userData.bodyRoot.rotation.x = 0.22 + taut * 0.16;
      animateSongPerson(catcher, t * 3.8 + 1.0, 'pole');
    });
  }

  /* ============================================================================
   *  二 · 北宋 · 临水茶坊评书品茗 + 柳荫石级垂钓翁（甩竿跃鱼）
   * ============================================================================ */
  {
    const teaRoot = new THREE.Group();
    teaRoot.position.set(-165, GROUND_Y + 0.31, -9.2);
    scene.add(teaRoot);

    // 说书先生（站在中桌后方，手持折扇挥舞、另一手拍醒木）
    const teller = buildSongPerson({ role: 'scholar', hat: 'futou', prop: 'none', scale: 0.96 });
    teller.position.set(0, 0, -0.35);
    teaRoot.add(teller);

    // 纸折扇挂在右手上
    const fan = new THREE.Mesh(
      new THREE.CircleGeometry(0.24, 8, 0, Math.PI * 0.72),
      mat('#f5ebd2', { side: THREE.DoubleSide, noSnow: true })
    );
    fan.position.set(0, -0.34, 0.14);
    fan.rotation.y = Math.PI / 2;
    teller.userData.armRPivot.add(fan);

    // 4 位临水听书品茗茶客（微微点头倾听）
    const guests = [];
    for (const [gx, gz, ry, role] of [
      [-2.8, 0.12, 0.2, 'common'],
      [-2.1, 1.55, Math.PI * 0.85, 'female'],
      [2.65, 0.12, -0.25, 'official'],
      [0.85, 1.52, -Math.PI * 0.85, 'scholar'],
    ]) {
      const gp = buildSongPerson({ role, prop: 'none', scale: 0.92 });
      gp.position.set(gx, -0.14, gz);
      gp.rotation.y = ry;
      teaRoot.add(gp);
      guests.push({ mesh: gp, phase: rnd() * 6.28 });
    }

    // 3 缕袅袅茶烟
    const steamTex = makeSteamTex();
    const steams = [];
    for (const tx of [-2.8, 0, 2.8]) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.35, depthWrite: false }));
      sp.position.set(tx, 1.15, 0.95);
      teaRoot.add(sp);
      steams.push({ sp, x: tx, phase: rnd() });
    }

    // 柳荫石级垂钓翁（x = -170.8, z = -7.45，稳立于系泊货船东侧开阔水面边）
    const fisher = buildSongPerson({ role: 'boatman', hat: 'douli', prop: 'none', scale: 0.98 });
    fisher.position.set(-170.8, GROUND_Y - 0.18, -7.45);
    fisher.rotation.y = 0; // 面朝 +Z 汴河
    scene.add(fisher);

    // 竹钓竿 + 钓丝 + 红浮漂 + 偶发跃起银鲤鱼
    const rodPivot = new THREE.Group();
    rodPivot.position.set(0.18, 0.85, 0.18);
    fisher.add(rodPivot);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.026, 3.1, 6), mat('#9e8a52', { noSnow: true }));
    rod.position.set(0, 0.45, 1.48);
    rod.rotation.x = Math.PI * 0.40;
    rodPivot.add(rod);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const fishLine = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: '#e6dfd0', transparent: true, opacity: 0.65 }));
    fishLine.frustumCulled = false;
    scene.add(fishLine);

    const bobber = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), mat('#d93b2e', { noSnow: true }));
    scene.add(bobber);

    const carp = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.36, 6), mat('#cfdce3', { roughness: 0.25, metalness: 0.55, noSnow: true }));
    carp.visible = false;
    scene.add(carp);

    const tipLocal = new THREE.Vector3(0, 0.92, 2.95);
    const tipWorld = new THREE.Vector3();
    let lastFishCycle = -1;

    updaters.push((t) => {
      // 说书先生折扇挥洒 + 拍案节奏
      teller.userData.armRPivot.rotation.x = -0.85 + Math.sin(t * 4.5) * 0.35;
      teller.userData.armRPivot.rotation.z = -0.25 + Math.cos(t * 4.5) * 0.28;
      teller.userData.armLPivot.rotation.x = -0.45 - Math.max(0, Math.sin(t * 2.2)) * 0.45;
      teller.userData.bodyRoot.rotation.y = Math.sin(t * 1.1) * 0.24;

      for (const gs of guests) {
        gs.mesh.userData.bodyRoot.rotation.x = Math.sin(t * 2.1 + gs.phase) * 0.06;
        gs.mesh.userData.armRPivot.rotation.x = -0.45 + Math.sin(t * 1.3 + gs.phase) * 0.14;
      }
      for (const st of steams) {
        const u = (t * 0.28 + st.phase) % 1;
        st.sp.position.set(st.x + Math.sin(u * 5 + st.phase) * 0.12, 1.02 + u * 1.15, 0.95);
        st.sp.material.opacity = Math.sin(u * Math.PI) * 0.38;
        st.sp.scale.setScalar(0.28 + u * 0.46);
      }

      // 垂钓翁：每 9 秒咬钩提竿一次，跃起一条银鲤鱼并泛起水纹
      const fCyc = Math.floor(t / 9.0);
      const fu = (t % 9.0) / 9.0;
      let lift = 0;
      let biteDip = Math.sin(t * 3.0) * 0.03;
      if (fu > 0.65 && fu < 0.74) {
        biteDip = -0.10 - Math.abs(Math.sin(t * 24)) * 0.08;
      } else if (fu >= 0.74 && fu < 0.92) {
        const k = (fu - 0.74) / 0.18;
        lift = Math.sin(k * Math.PI) * 0.52;
        if (fCyc !== lastFishCycle && spawnWaterRipple) {
          lastFishCycle = fCyc;
          spawnWaterRipple(-170.6, -4.25);
        }
        carp.visible = true;
        carp.position.set(-170.62, 0.18 + Math.sin(k * Math.PI) * 1.15, -4.25 - k * 0.45);
        carp.rotation.set(k * Math.PI * 1.8, 0.3, Math.sin(t * 20) * 0.35);
      } else {
        carp.visible = false;
      }

      rodPivot.rotation.x = -lift + Math.sin(t * 0.9) * 0.03;
      fisher.userData.armRPivot.rotation.x = -0.78 - lift * 0.6;
      rodPivot.updateMatrixWorld();
      tipWorld.copy(tipLocal).applyMatrix4(rodPivot.matrixWorld);
      const bx = -170.62, bz = -4.25, by = 0.09 + biteDip + lift * 1.25;
      bobber.position.set(bx, by, bz);

      const la = lineGeo.attributes.position.array;
      la[0] = tipWorld.x; la[1] = tipWorld.y; la[2] = tipWorld.z;
      la[3] = bx; la[4] = by; la[5] = bz;
      lineGeo.attributes.position.needsUpdate = true;
    });
  }

  /* ============================================================================
   *  三 · 北宋 · 孙羊正店彩楼前勾栏杂耍抛球（3 枚红金彩球 8 字凌空翻飞）
   * ============================================================================ */
  {
    const jugRoot = new THREE.Group();
    jugRoot.position.set(-109.5, GROUND_Y, -15.3);
    scene.add(jugRoot);

    const juggler = buildSongPerson({ role: 'official', hat: 'cloth', prop: 'none', scale: 1.02 });
    jugRoot.add(juggler);

    const ballColors = ['#c93728', '#e6ad3a', '#357a6c'];
    const balls = ballColors.map(col => {
      const bm = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 8),
        new THREE.MeshStandardMaterial({ color: col, emissive: new THREE.Color(col), emissiveIntensity: 0.25, roughness: 0.38 })
      );
      bm.castShadow = true;
      jugRoot.add(bm);
      return bm;
    });

    // 半圆围观喝彩百姓（5 位）
    const audience = [];
    for (let i = 0; i < 5; i++) {
      const ang = -0.95 + (i / 4) * 1.9;
      const ap = buildSongPerson({ role: i % 2 ? 'female' : 'common', prop: 'none', scale: rr(0.92, 1.0) });
      ap.position.set(Math.sin(ang) * 2.15, 0, Math.cos(ang) * 1.65);
      ap.rotation.y = Math.atan2(-ap.position.x, -ap.position.z);
      jugRoot.add(ap);
      audience.push({ mesh: ap, phase: i * 1.1 });
    }

    updaters.push((t) => {
      juggler.userData.armLPivot.rotation.x = -0.85 + Math.sin(t * 6.2) * 0.42;
      juggler.userData.armRPivot.rotation.x = -0.85 - Math.sin(t * 6.2) * 0.42;
      juggler.userData.bodyRoot.rotation.y = Math.sin(t * 2.4) * 0.22;

      for (let i = 0; i < 3; i++) {
        const ph = t * 3.4 + (i * Math.PI * 2) / 3;
        balls[i].position.set(
          Math.sin(ph) * 0.56,
          1.45 + Math.abs(Math.cos(ph)) * 1.18,
          0.32 + Math.sin(ph * 2) * 0.14
        );
      }
      for (const a of audience) {
        const clap = Math.max(0, Math.sin(t * 4.2 + a.phase));
        a.mesh.userData.armLPivot.rotation.x = -0.55 - clap * 0.35;
        a.mesh.userData.armRPivot.rotation.x = -0.55 - clap * 0.35;
        a.mesh.userData.bodyRoot.position.y = clap * 0.04;
      }
    });
  }

  /* ============================================================================
   *  四 · 清末民国 · 交通银行报时钟楼指针走动 + 8 只白鸽绕铜穹顶盘旋
   * ============================================================================ */
  {
    const handM = mat('#2b2116', { roughness: 0.45, metalness: 0.4, noSnow: true });
    const clockCenter = new THREE.Vector3(-43.5, GROUND_Y + 12.68, -22.2);
    const clockHands = [];

    for (const [dx, dz, ry] of [[0, 2.28, 0], [0, -2.28, Math.PI], [2.28, 0, Math.PI / 2], [-2.28, 0, -Math.PI / 2]]) {
      const faceG = new THREE.Group();
      faceG.position.set(clockCenter.x + dx, clockCenter.y, clockCenter.z + dz);
      faceG.rotation.y = ry;
      const hPivot = new THREE.Group();
      const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.04), handM);
      hMesh.position.y = 0.26; hPivot.add(hMesh);
      const mPivot = new THREE.Group();
      const mMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.04), handM);
      mMesh.position.y = 0.40; mPivot.add(mMesh);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 8), mat('#b89242', { metalness: 0.7 }));
      pin.rotation.x = Math.PI / 2;
      faceG.add(hPivot, mPivot, pin);
      scene.add(faceG);
      clockHands.push({ hPivot, mPivot });
    }

    // 8 只盘旋铜绿穹顶的和平白鸽
    const doves = [];
    for (let i = 0; i < 8; i++) {
      const dv = buildDove();
      scene.add(dv);
      doves.push({
        mesh: dv,
        ang: (i / 8) * Math.PI * 2,
        rad: 4.8 + (i % 3) * 1.4,
        yBase: GROUND_Y + 16.4 + (i % 3) * 0.9,
        speed: 0.42 + (i % 2) * 0.1,
        phase: i * 0.9,
      });
    }

    updaters.push((t, dt, ctx) => {
      const hours = (ctx.tod * 24) % 12;
      const mins = (ctx.tod * 24 * 60) % 60;
      const hAng = -(hours / 12) * Math.PI * 2;
      const mAng = -(mins / 60) * Math.PI * 2;
      for (const ch of clockHands) {
        ch.hPivot.rotation.z = hAng;
        ch.mPivot.rotation.z = mAng;
      }
      for (const dv of doves) {
        dv.ang += dt * dv.speed;
        const x = clockCenter.x + Math.cos(dv.ang) * dv.rad;
        const z = clockCenter.z + Math.sin(dv.ang) * dv.rad;
        const y = dv.yBase + Math.sin(t * 2.1 + dv.phase) * 0.65;
        dv.mesh.position.set(x, y, z);
        dv.mesh.rotation.y = -dv.ang - Math.PI / 2;
        const flap = Math.sin(t * 11.5 + dv.phase) * 0.58;
        dv.mesh.userData.wl.rotation.x = flap;
        dv.mesh.userData.wr.rotation.x = -flap;
      }
    });
  }

  /* ============================================================================
   *  五 · 清末民国 · 骑楼老式风箱照相机镁光灯闪拍 + 奔跑报童挥报
   * ============================================================================ */
  {
    const photoRoot = new THREE.Group();
    photoRoot.position.set(-60.5, GROUND_Y, -16.8);
    scene.add(photoRoot);

    // 三脚架老式木质风箱照相机
    const woodM = mat('#523722', { roughness: 0.72 });
    const brassM = mat('#bfa05e', { roughness: 0.35, metalness: 0.65 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.25, 6), woodM);
      leg.position.set(Math.sin(a) * 0.22, 0.58, Math.cos(a) * 0.22);
      leg.rotation.set(-Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26);
      photoRoot.add(leg);
    }
    const camBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.30, 0.38), woodM);
    camBox.position.set(0, 1.25, 0); camBox.castShadow = true; photoRoot.add(camBox);
    const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.16, 10), brassM);
    camLens.rotation.z = Math.PI / 2;
    camLens.position.set(0.24, 1.25, 0); photoRoot.add(camLens);

    // 镁光灯支架与闪光球 + 瞬时点光源
    const flashRod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6), brassM);
    flashRod.position.set(0.05, 1.56, 0.16); photoRoot.add(flashRod);
    const flashSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeSoftGlowTex('rgba(255,252,240,1)', 'rgba(255,232,175,0.7)'),
      transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    flashSprite.position.set(0.12, 1.78, 0.16);
    photoRoot.add(flashSprite);

    const flashLight = new THREE.PointLight('#fff4d8', 0, 12, 1.8);
    flashLight.position.set(0.2, 1.8, 0.16);
    photoRoot.add(flashLight);

    // 摄影师（猫腰躲在黑布后）
    const photographer = buildEraPerson('republic', { scale: 0.96 });
    photographer.position.set(-0.62, 0, 0);
    photographer.rotation.y = Math.PI / 2;
    photographer.userData.bodyRoot.rotation.x = 0.26;
    photoRoot.add(photographer);

    // 留影的民国伉俪（旗袍女子与长衫先生）
    const gent = buildEraPerson('republic', { scale: 1.0 });
    gent.position.set(2.15, 0, -0.26);
    gent.rotation.y = -Math.PI / 2;
    photoRoot.add(gent);

    const lady = buildEraPerson('republic', { scale: 0.94 });
    lady.position.set(2.15, 0, 0.30);
    lady.rotation.y = -Math.PI / 2;
    photoRoot.add(lady);

    // 奔跑挥舞《申报》的民国报童
    const newsboy = buildEraPerson('republic', { scale: 0.80 });
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.03), mat('#f2e8cf', { noSnow: true }));
    paper.position.set(0, -0.34, 0.14);
    newsboy.userData.armRPivot.add(paper);
    scene.add(newsboy);

    let nbX = -67, nbDir = 1;

    updaters.push((t, dt) => {
      // 每 6.5 秒咔嚓闪一次镁光灯
      const ft = t % 6.5;
      let flash = 0;
      if (ft > 4.8 && ft < 5.22) {
        const k = (ft - 4.8) / 0.42;
        flash = Math.sin(k * Math.PI) * Math.pow(1 - k, 0.7);
      }
      flashLight.intensity = flash * 26;
      flashSprite.material.opacity = flash * 0.95;
      flashSprite.scale.setScalar(0.4 + flash * 2.1);

      photographer.userData.armRPivot.rotation.x = ft > 4.3 && ft < 5.4 ? -1.35 : -0.55;
      lady.userData.bodyRoot.rotation.y = Math.sin(t * 0.8) * 0.08;
      gent.userData.bodyRoot.rotation.y = -Math.sin(t * 0.8) * 0.05;

      // 报童沿骑楼外侧轻快小跑、高举摇报
      nbX += nbDir * dt * 2.15;
      if (nbX > -51) nbDir = -1;
      if (nbX < -69) nbDir = 1;
      newsboy.position.set(nbX, GROUND_Y, -15.4);
      newsboy.rotation.y = nbDir > 0 ? Math.PI / 2 : -Math.PI / 2;
      animateSongPerson(newsboy, t * 8.5, 'walk');
      newsboy.userData.armRPivot.rotation.x = -2.25 + Math.sin(t * 10) * 0.38;
    });
  }

  /* ============================================================================
   *  六 · 八十年代 · 露天胶片电影放映场（银幕动态老电影 + 光束 + 观影街坊）
   * ============================================================================ */
  {
    const cinRoot = new THREE.Group();
    cinRoot.position.set(50.5, GROUND_Y, 22.8);
    scene.add(cinRoot);

    const film = createVintageFilmCanvas();
    const poleM = mat('#7e6844', { roughness: 0.86 });
    // 两根竹木立杆撑起白色银幕（面向北岸 -Z，从河面及北岸望去清晰可见）
    for (const sx of [-2.45, 2.45]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 4.4, 8), poleM);
      pole.position.set(sx, 2.2, 2.2); pole.castShadow = true; cinRoot.add(pole);
    }
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 8), poleM);
    topBar.rotation.z = Math.PI / 2; topBar.position.set(0, 4.35, 2.2); cinRoot.add(topBar);

    const screenMat = new THREE.MeshStandardMaterial({
      map: film.tex,
      emissive: new THREE.Color('#fff5e0'),
      emissiveMap: film.tex,
      emissiveIntensity: 0.55,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), screenMat);
    screen.position.set(0, 2.85, 2.18);
    screen.rotation.y = Math.PI; // 正面朝向河岸 (-Z)
    cinRoot.add(screen);

    // 老式胶片放映机（立在银幕前方 -Z 侧 4.5m）
    const proj = buildFilmProjector();
    proj.position.set(0, 0, -2.55);
    cinRoot.add(proj);

    // 放映机光束锥（细端紧贴放映机镜头，宽端投射至银幕，入夜后极富怀旧质感）
    const beamGeo = new THREE.CylinderGeometry(1.65, 0.08, 4.65, 24, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#fff2d2',
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(0, 1.98, -0.15);
    beam.rotation.x = -0.34;
    cinRoot.add(beam);

    // 放映员 + 两排长条木凳与 8 位观影街坊
    const operator = buildEraPerson('80s', { scale: 0.96 });
    operator.position.set(0.65, 0, -2.55);
    cinRoot.add(operator);

    const benchM = mat('#825e3c', { roughness: 0.85 });
    const viewers = [];
    for (const [rz, count] of [[-0.55, 4], [0.55, 4]]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.1, 0.35), benchM);
      bench.position.set(0, 0.42, rz); bench.castShadow = true; cinRoot.add(bench);
      for (let i = 0; i < count; i++) {
        const vx = -1.65 + (i / (count - 1)) * 3.3;
        const vp = buildEraPerson('80s', { scale: rr(0.86, 0.96) });
        vp.position.set(vx, -0.18, rz);
        vp.rotation.y = 0; // 面朝 +Z 银幕
        cinRoot.add(vp);
        viewers.push({ mesh: vp, phase: rnd() * 6.28 });
      }
    }

    updaters.push((t, dt, ctx) => {
      film.draw(t);
      proj.userData.reelTop.rotation.x += dt * 4.5;
      proj.userData.reelBot.rotation.x += dt * 4.5;
      const flick = 0.92 + Math.sin(t * 28) * 0.08;
      screenMat.emissiveIntensity = (0.35 + ctx.night * 1.15) * flick;
      beamMat.opacity = (0.04 + ctx.night * 0.14) * flick;
      for (const v of viewers) {
        v.mesh.userData.bodyRoot.rotation.x = -0.06 + Math.sin(t * 1.6 + v.phase) * 0.04;
      }
    });
  }

  /* ============================================================================
   *  七 · 八十年代 · 梧桐树下象棋对弈与围观大爷
   * ============================================================================ */
  {
    const chessRoot = new THREE.Group();
    chessRoot.position.set(70.6, GROUND_Y, -17.3);
    scene.add(chessRoot);

    const woodM = mat('#7a5738', { roughness: 0.82 });
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.95), woodM);
    tbl.position.y = 0.68; tbl.castShadow = true; chessRoot.add(tbl);
    for (const sx of [-0.45, 0.45]) for (const sz of [-0.38, 0.38]) {
      const lg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.68, 0.07), woodM);
      lg.position.set(sx, 0.34, sz); chessRoot.add(lg);
    }
    // 象棋棋盘 + 楚河汉界棋子
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.025, 0.62), mat('#e3ca98', { noSnow: true }));
    board.position.y = 0.73; chessRoot.add(board);
    const activePiece = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10), mat('#a82e24', { noSnow: true }));
    activePiece.position.set(0, 0.76, 0); chessRoot.add(activePiece);

    const pLeft = buildEraPerson('80s', { scale: 0.96 });
    pLeft.position.set(-0.85, -0.14, 0); pLeft.rotation.y = Math.PI / 2; chessRoot.add(pLeft);
    const pRight = buildEraPerson('80s', { scale: 0.96 });
    pRight.position.set(0.85, -0.14, 0); pRight.rotation.y = -Math.PI / 2; chessRoot.add(pRight);

    const kibitzers = [];
    for (const [kx, kz, ry] of [[0, -0.82, 0], [-0.48, 0.82, Math.PI - 0.3], [0.52, 0.82, Math.PI + 0.3]]) {
      const kp = buildEraPerson('80s', { scale: 0.94 });
      kp.position.set(kx, 0, kz); kp.rotation.y = ry;
      kp.userData.bodyRoot.rotation.x = 0.16;
      chessRoot.add(kp);
      kibitzers.push({ mesh: kp, phase: rnd() * 6.28 });
    }

    updaters.push((t) => {
      const turn = Math.floor(t / 3.2) % 2;
      const u = (t % 3.2) / 3.2;
      const moveArc = u > 0.35 && u < 0.75 ? Math.sin(((u - 0.35) / 0.40) * Math.PI) : 0;
      if (turn === 0) {
        pLeft.userData.armRPivot.rotation.x = -0.55 - moveArc * 0.68;
        pRight.userData.armRPivot.rotation.x = -0.42;
      } else {
        pRight.userData.armRPivot.rotation.x = -0.55 - moveArc * 0.68;
        pLeft.userData.armRPivot.rotation.x = -0.42;
      }
      activePiece.position.set(
        Math.sin(Math.floor(t / 3.2) * 1.7) * 0.22,
        0.76 + moveArc * 0.16,
        Math.cos(Math.floor(t / 3.2) * 2.3) * 0.18
      );
      for (const kb of kibitzers) {
        kb.mesh.userData.bodyRoot.rotation.x = 0.16 + Math.sin(t * 1.8 + kb.phase) * 0.05;
      }
    });
  }

  /* ============================================================================
   *  八 · 当代滨水 · 江畔弹唱艺人 + 滨水风筝 + 夜空 36 机无人机诗意光影编队
   * ============================================================================ */
  {
    // 1. 江畔书房外吉他弹唱（音符袅袅升起）
    const buskRoot = new THREE.Group();
    buskRoot.position.set(176, GROUND_Y, -16.2);
    scene.add(buskRoot);

    const singer = buildEraPerson('modern', { scale: 0.98 });
    singer.position.set(0, -0.1, 0);
    buskRoot.add(singer);

    // 木吉他挂在身前
    const guitar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.09), mat('#b37a45', { roughness: 0.55 }));
    guitar.position.set(0.04, 0.72, 0.22);
    guitar.rotation.z = 0.25;
    singer.add(guitar);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.04), mat('#3a291c'));
    neck.position.set(-0.32, 0.80, 0.22);
    neck.rotation.z = 0.25;
    singer.add(neck);

    // 4 枚暖金浮动音符
    const noteTex = makeNoteTex();
    const notes = [];
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, transparent: true, opacity: 0.8, depthWrite: false }));
      buskRoot.add(sp);
      notes.push({ sp, phase: i * 0.25 });
    }

    // 3 位驻足聆听的年轻人
    const fans = [];
    for (const [fx, fz, ry] of [[-1.6, 1.5, 0.6], [0.2, 2.0, 0.0], [1.7, 1.4, -0.6]]) {
      const fp = buildEraPerson('modern', { scale: rr(0.92, 1.0) });
      fp.position.set(fx, 0, fz);
      fp.rotation.y = Math.PI + ry;
      buskRoot.add(fp);
      fans.push({ mesh: fp, phase: rnd() * 6.28 });
    }

    // 2. 滨水慢行道放风筝（2 组，晴/雾白天升空摇曳）
    const kites = [];
    for (const [kx, kz, cA, cB] of [
      [133, -9.1, '#d95b48', '#f2cf78'],
      [187, 9.1, '#4ca3b8', '#f2e8d2'],
    ]) {
      const flyer = buildEraPerson('modern', { scale: 0.96 });
      flyer.position.set(kx, GROUND_Y, kz);
      flyer.rotation.y = kz < 0 ? 0 : Math.PI;
      flyer.userData.armRPivot.rotation.x = -1.35;
      scene.add(flyer);

      const kite = buildKite(cA, cB);
      scene.add(kite);

      const kLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const kLine = new THREE.Line(kLineGeo, new THREE.LineBasicMaterial({ color: '#ece6da', transparent: true, opacity: 0.52 }));
      kLine.frustumCulled = false;
      scene.add(kLine);

      kites.push({ flyer, kite, kLine, kLineGeo, x0: kx, z0: kz, dirZ: kz < 0 ? 1 : -1, phase: rnd() * 6.28 });
    }

    // 3. 夜空 36 机无人机诗意光影编队（在「飞虹拱桥」↔「盛放荷花」↔「星河波浪」间优雅变换）
    const droneCount = 36;
    const droneGroup = new THREE.Group();
    droneGroup.position.set(158, 22.8, -8.5);
    scene.add(droneGroup);

    const droneGlowTex = makeSoftGlowTex('rgba(255,255,255,1)', 'rgba(130,224,255,0.65)');
    const drones = [];
    const shapes = [
      // 形态 0：千年飞虹拱桥轮廓（遥敬上游北宋虹桥）
      (i) => {
        if (i < 22) {
          const u = i / 21;
          return [THREE.MathUtils.lerp(-14, 14, u), Math.sin(u * Math.PI) * 6.2 - 1.2, 0];
        }
        const u = (i - 22) / 13;
        return [THREE.MathUtils.lerp(-13, 13, u), -2.2 + Math.sin(u * Math.PI * 3) * 0.55, 0.6];
      },
      // 形态 1：汴河盛放荷花
      (i) => {
        if (i < 6) {
          const a = (i / 6) * Math.PI * 2;
          return [Math.cos(a) * 2.2, Math.sin(a) * 1.4, 0];
        }
        const petal = (i - 6) % 6;
        const step = Math.floor((i - 6) / 6) / 4; // 0..1
        const baseA = (petal / 6) * Math.PI * 2 + Math.PI / 6;
        const r = 3.2 + step * 7.2;
        const spread = Math.sin(step * Math.PI) * 1.1;
        return [Math.cos(baseA) * r + Math.sin(baseA) * spread, Math.sin(baseA) * r * 0.72, 0];
      },
      // 形态 2：星河波浪飘带
      (i) => {
        const row = i % 2;
        const u = Math.floor(i / 2) / 17;
        return [
          THREE.MathUtils.lerp(-15, 15, u),
          Math.sin(u * Math.PI * 2.4 + row * 1.4) * 3.6 + (row ? 1.8 : -1.8),
          Math.cos(u * Math.PI * 2) * 1.4,
        ];
      },
    ];
    const shapeColors = [
      new THREE.Color('#7de2ff'),
      new THREE.Color('#ffb88c'),
      new THREE.Color('#9be8d8'),
    ];

    for (let i = 0; i < droneCount; i++) {
      const m = new THREE.SpriteMaterial({
        map: droneGlowTex,
        color: '#7de2ff',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(m);
      sp.scale.setScalar(1.35);
      droneGroup.add(sp);
      drones.push({ sp, m, phase: i * 0.35 });
    }

    const colTmp = new THREE.Color();
    updaters.push((t, dt, ctx) => {
      // 吉他弹唱与上升音符
      singer.userData.armRPivot.rotation.x = -0.88 + Math.sin(t * 7.2) * 0.22;
      singer.userData.bodyRoot.rotation.z = Math.sin(t * 2.2) * 0.05;
      for (const n of notes) {
        const u = (t * 0.32 + n.phase) % 1;
        n.sp.position.set(Math.sin(u * 5 + n.phase * 8) * 0.45, 1.55 + u * 2.1, 0.25);
        n.sp.material.opacity = Math.sin(u * Math.PI) * 0.85;
        n.sp.scale.setScalar(0.32 + u * 0.22);
      }
      for (const f of fans) {
        f.mesh.userData.bodyRoot.rotation.z = Math.sin(t * 2.2 + f.phase) * 0.05;
      }

      // 风筝在非雨雪白天升空摇曳
      const showKites = ctx.weather !== 'rain' && ctx.weather !== 'snow' && ctx.night < 0.55;
      for (const kt of kites) {
        kt.kite.visible = showKites;
        kt.kLine.visible = showKites;
        if (!showKites) continue;
        const hx = kt.x0 + 0.15, hy = GROUND_Y + 1.38, hz = kt.z0;
        const kx = kt.x0 + Math.sin(t * 0.85 + kt.phase) * 2.4 + 2.2;
        const ky = 10.6 + Math.cos(t * 1.15 + kt.phase) * 1.3;
        const kz = kt.z0 + kt.dirZ * 4.5 + Math.sin(t * 0.6 + kt.phase) * 1.2;
        kt.kite.position.set(kx, ky, kz);
        kt.kite.rotation.set(-0.32, Math.sin(t * 0.7 + kt.phase) * 0.25, Math.sin(t * 1.1 + kt.phase) * 0.22);
        kt.kite.userData.tails.forEach((tb, idx) => {
          tb.rotation.z = Math.sin(t * 4.5 - idx * 0.7 + kt.phase) * 0.28;
        });
        const la = kt.kLineGeo.attributes.position.array;
        la[0] = hx; la[1] = hy; la[2] = hz;
        la[3] = kx; la[4] = ky; la[5] = kz;
        kt.kLineGeo.attributes.position.needsUpdate = true;
      }

      // 无人机夜空编队：入夜后自动升空变换（每 6 秒丝滑变形）
      const droneAlpha = THREE.MathUtils.clamp((ctx.night - 0.22) / 0.45, 0, 1);
      droneGroup.visible = droneAlpha > 0.02;
      if (droneGroup.visible) {
        const seg = (t / 6.0) % 3;
        const idxA = Math.floor(seg);
        const idxB = (idxA + 1) % 3;
        const f = seg - idxA;
        const blend = THREE.MathUtils.smoothstep(f, 0.65, 1.0);
        colTmp.copy(shapeColors[idxA]).lerp(shapeColors[idxB], blend);
        for (let i = 0; i < droneCount; i++) {
          const a = shapes[idxA](i);
          const b = shapes[idxB](i);
          const dr = drones[i];
          dr.sp.position.set(
            THREE.MathUtils.lerp(a[0], b[0], blend) + Math.sin(t * 1.8 + dr.phase) * 0.14,
            THREE.MathUtils.lerp(a[1], b[1], blend) + Math.cos(t * 1.5 + dr.phase) * 0.14,
            THREE.MathUtils.lerp(a[2], b[2], blend)
          );
          dr.m.color.copy(colTmp);
          dr.m.opacity = droneAlpha * (0.76 + 0.24 * Math.sin(t * 5.2 + dr.phase));
        }
      }
    });
  }

  /* ============================================================================
   *  九 · 当代 · 东方明珠江湾「光之巨人 · 奥特曼激战深渊怪兽」16秒特摄名场面
   *  Phase 1 (0–3.6s)：怪兽背鳍熔岩蓄能喷射火焰吐息，奥特曼展开六边形奥特光盾硬抗
   *  Phase 2 (3.6–7.6s)：踏浪近身肉搏！奥特曼突进左右连拳，怪兽挥爪甩尾激起漫天江水涟漪
   *  Phase 3 (7.6–12.8s)：胸口彩色计时器红灯急闪 → 蓄力 → 经典 L 型十字必杀「斯派修姆光线」贯穿怪兽！
   *  Phase 4 (12.8–16s)：冲击波爆裂火花飞溅，怪兽震颤踉跄后退，光之巨人收势护城
   * ============================================================================ */
  {
    const battleRoot = new THREE.Group();
    battleRoot.position.set(203.0, 0.08, 0.0);
    scene.add(battleRoot);

    /* ── 1. 精雕「光之巨人 · 奥特曼」（高 ~20.5m，银红紫战甲 + 发光双目 + 胸口计时器 + 关节可动） ── */
    const uSilver = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.26, metalness: 0.64 });
    const uRed    = new THREE.MeshStandardMaterial({ color: '#cc2522', roughness: 0.34, metalness: 0.32 });
    const uViolet = new THREE.MeshStandardMaterial({ color: '#2b3e7c', roughness: 0.36, metalness: 0.36 });
    const uGold   = new THREE.MeshStandardMaterial({ color: '#e8bd58', roughness: 0.28, metalness: 0.72 });
    const uEyeM   = new THREE.MeshStandardMaterial({ color: '#fff8d4', emissive: new THREE.Color('#ffe88a'), emissiveIntensity: 1.9, roughness: 0.12 });
    const uGemM   = new THREE.MeshStandardMaterial({ color: '#a8f0ff', emissive: new THREE.Color('#48e0ff'), emissiveIntensity: 1.8, roughness: 0.12 });
    const timerM  = new THREE.MeshStandardMaterial({ color: '#68eeff', emissive: new THREE.Color('#28dcff'), emissiveIntensity: 2.2, roughness: 0.1 });

    const ultra = new THREE.Group();
    ultra.position.set(-9.2, 0, 0.25);
    ultra.rotation.y = Math.PI / 2; // 面向东方 (+X) 直面怪兽
    battleRoot.add(ultra);

    const uBody = new THREE.Group();
    uBody.position.y = 9.4; // 胯部高度（腿长 ~9.4m，全身 ~20.5m）
    ultra.add(uBody);

    // 强健双腿（扎根汴河水花之中）
    function makeUltraLeg(sx) {
      const leg = new THREE.Group();
      leg.position.set(sx * 1.15, 9.4, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.68, 4.6, 12), uViolet);
      thigh.position.y = -2.3; thigh.castShadow = true; leg.add(thigh);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), uSilver);
      knee.position.set(0, -4.6, 0.14); leg.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.56, 4.5, 12), uSilver);
      shin.position.y = -6.9; shin.castShadow = true; leg.add(shin);
      const bootBand = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.62, 1.4, 12), uRed);
      bootBand.position.y = -7.8; leg.add(bootBand);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 2.2), uRed);
      foot.position.set(0, -9.05, 0.42); leg.add(foot);
      return leg;
    }
    const uLegL = makeUltraLeg(-1);
    const uLegR = makeUltraLeg(1);
    uLegL.rotation.x = -0.14; uLegR.rotation.x = 0.16;
    ultra.add(uLegL, uLegR);

    // 英雄 V 形躯干 + 迪迦式红金胸甲护板 + 发光彩色计时器
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.32, 1.5, 12), uRed);
    pelvis.position.y = 0.4; uBody.add(pelvis);
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.36, 1.8, 12), uSilver);
    waist.position.y = 1.9; uBody.add(waist);
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 1.48, 3.6, 14), uSilver);
    chest.scale.set(1.08, 1, 0.76);
    chest.position.y = 4.4; chest.castShadow = true; uBody.add(chest);
    // 经典红金双翼胸甲纹样
    const chestRed = new THREE.Mesh(new THREE.CylinderGeometry(2.19, 1.62, 2.25, 14), uRed);
    chestRed.scale.set(1.09, 1, 0.78);
    chestRed.position.y = 4.95; uBody.add(chestRed);
    for (const sx of [-1, 1]) {
      const goldProtector = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.42, 1.68), uGold);
      goldProtector.position.set(sx * 1.12, 5.45, 0.25);
      goldProtector.rotation.z = -sx * 0.28;
      uBody.add(goldProtector);
    }
    // 胸口彩色计时器（金属托座 + 自发光蓝/红晶核）
    const timerRim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.11, 8, 18), uGold);
    timerRim.position.set(0, 4.65, 1.52); uBody.add(timerRim);
    const timerCore = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), timerM);
    timerCore.scale.set(1, 1, 0.52);
    timerCore.position.set(0, 4.65, 1.50); uBody.add(timerCore);

    // 经典奥特曼银色头雕（头冠背鳍 + 额头水晶 + 发光咸蛋双目）
    const uHead = new THREE.Group();
    uHead.position.set(0, 7.25, 0.1);
    uBody.add(uHead);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.84, 1.15, 10), uSilver);
    neck.position.y = -0.65; uHead.add(neck);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(1.22, 18, 14), uSilver);
    skull.scale.set(0.86, 1.16, 0.96); skull.castShadow = true; uHead.add(skull);
    // 标志性中央银色头冠脊鳍
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.48, 1.65), uSilver);
    crest.position.set(0, 0.72, -0.15); crest.rotation.x = -0.22; uHead.add(crest);
    const crestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 1.4), uRed);
    crestTrim.position.set(0, 0.2, -0.45); uHead.add(crestTrim);
    // 额头菱形光水晶
    const foreheadGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), uGemM);
    foreheadGem.scale.set(0.65, 1.35, 0.5);
    foreheadGem.position.set(0, 0.46, 1.1); uHead.add(foreheadGem);
    // 标志性发光微斜椭圆双目
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), uEyeM);
      eye.scale.set(1.18, 0.68, 0.48);
      eye.position.set(sx * 0.46, 0.08, 1.02);
      eye.rotation.z = sx * 0.24;
      eye.rotation.y = sx * 0.26;
      uHead.add(eye);
      // 银色双耳棱
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.34), uSilver);
      ear.position.set(sx * 1.04, 0.0, -0.05); uHead.add(ear);
    }

    // 关节可动双臂（肩关节 + 肘关节，可摆出格斗拳姿与经典 L 型十字必杀光线姿势！）
    function makeUltraArm(sx) {
      const sh = new THREE.Group();
      sh.position.set(sx * 2.45, 5.55, 0);
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.86, 12, 10), uRed);
      sh.add(pauldron);
      const upperA = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.52, 3.0, 10), uSilver);
      upperA.position.y = -1.5; upperA.castShadow = true; sh.add(upperA);
      const redBand = new THREE.Mesh(new THREE.CylinderGeometry(0.59, 0.56, 0.9, 10), uRed);
      redBand.position.y = -1.1; sh.add(redBand);

      const elbow = new THREE.Group();
      elbow.position.y = -3.0;
      sh.add(elbow);
      const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), uViolet);
      elbow.add(elbowCap);
      const foreA = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 3.0, 10), uSilver);
      foreA.position.y = -1.5; foreA.castShadow = true; elbow.add(foreA);
      const wristBrace = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.45, 0.85, 10), uRed);
      wristBrace.position.y = -2.25; elbow.add(wristBrace);
      const fist = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.82, 0.86), uSilver);
      fist.position.y = -3.2; elbow.add(fist);
      sh.userData.elbow = elbow;
      return sh;
    }
    const uArmL = makeUltraArm(-1);
    const uArmR = makeUltraArm(1);
    uBody.add(uArmL, uArmR);

    /* ── 2. 精雕「深渊熔岩巨兽 · 怪兽」（高 ~21.5m，双角鳞甲 + 发光熔岩背鳍 + 可动巨颚 + 三段棘尾） ── */
    const kScaleM = new THREE.MeshStandardMaterial({ color: '#2b3038', roughness: 0.76, metalness: 0.16 });
    const kBellyM = new THREE.MeshStandardMaterial({ color: '#7a5d42', roughness: 0.82 });
    const kHornM  = new THREE.MeshStandardMaterial({ color: '#dfd1b4', roughness: 0.56 });
    const kSpineM = new THREE.MeshStandardMaterial({ color: '#ff7028', emissive: new THREE.Color('#ff4510'), emissiveIntensity: 0.8, roughness: 0.25 });
    const kEyeM   = new THREE.MeshStandardMaterial({ color: '#ffea58', emissive: new THREE.Color('#ff3d10'), emissiveIntensity: 2.0 });

    const kaiju = new THREE.Group();
    kaiju.position.set(9.4, 0, -0.25);
    kaiju.rotation.y = -Math.PI / 2; // 面向西方 (-X) 怒吼直面奥特曼
    battleRoot.add(kaiju);

    const kBody = new THREE.Group();
    kBody.position.y = 7.8;
    kaiju.add(kBody);

    // 粗壮怪兽双腿与三趾利爪
    for (const sx of [-1, 1]) {
      const kLeg = new THREE.Group();
      kLeg.position.set(sx * 2.05, 7.8, 0.3);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.15, 4.4, 10), kScaleM);
      thigh.position.set(0, -2.0, -0.2); thigh.rotation.x = 0.22; thigh.castShadow = true; kLeg.add(thigh);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.25, 4.2, 10), kScaleM);
      shin.position.set(0, -5.6, 0.25); shin.castShadow = true; kLeg.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 3.0), kScaleM);
      foot.position.set(0, -7.3, 0.8); kLeg.add(foot);
      for (const tc of [-0.65, 0, 0.65]) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.95, 6), kHornM);
        claw.rotation.x = Math.PI * 0.45;
        claw.position.set(tc, -7.4, 2.55); kLeg.add(claw);
      }
      kaiju.add(kLeg);
    }

    // 巨兽魁梧躯干 + 棱纹护腹 + 熔岩晶簇背鳍（9 枚沿脊背隆起）
    const kTorso = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.3, 7.8, 12), kScaleM);
    kTorso.scale.set(1.1, 1, 0.94);
    kTorso.position.set(0, 3.6, 0.2); kTorso.rotation.x = 0.18; kTorso.castShadow = true; kBody.add(kTorso);
    for (let bi = 0; bi < 5; bi++) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(3.4 - bi * 0.22, 0.88, 0.65), kBellyM);
      plate.position.set(0, 1.2 + bi * 1.25, 2.75 - bi * 0.14);
      kBody.add(plate);
    }
    // 9 枚发光熔岩背鳍（蓄力喷火时剧烈闪烁！）
    for (let si = 0; si < 7; si++) {
      const sz = 1.65 - si * 0.1;
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.55 + (si === 2 ? 0.25 : 0), 2.3 + (si === 2 || si === 3 ? 0.9 : 0), 5), kSpineM);
      fin.position.set(0, 8.2 - si * 1.25, -2.55 - si * 0.14);
      fin.rotation.x = -1.05;
      fin.scale.set(0.45, 1, 1.15);
      kBody.add(fin);
    }
    // 宽厚肩甲尖刺
    for (const sx of [-1, 1]) {
      const spk = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 6), kHornM);
      spk.position.set(sx * 3.1, 6.8, 0.2);
      spk.rotation.z = -sx * 0.72;
      kBody.add(spk);
    }

    // 怪兽狰狞头颅 + 弯角 + 可开合喷火巨颚
    const kHead = new THREE.Group();
    kHead.position.set(0, 8.9, 1.85);
    kBody.add(kHead);
    const kNeck = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.15, 2.6, 10), kScaleM);
    kNeck.position.set(0, -1.2, -0.5); kNeck.rotation.x = 0.32; kHead.add(kNeck);
    const kUpperJaw = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 3.6), kScaleM);
    kUpperJaw.position.set(0, 0.65, 1.15); kUpperJaw.castShadow = true; kHead.add(kUpperJaw);
    const kSnout = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.1, 1.8), kScaleM);
    kSnout.position.set(0, 0.45, 3.15); kHead.add(kSnout);
    // 双弯巨角 + 鼻角
    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.36, 2.75, 7), kHornM);
      horn.position.set(sx * 1.18, 2.15, 0.25);
      horn.rotation.z = -sx * 0.36; horn.rotation.x = 0.35;
      kHead.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), kEyeM);
      eye.position.set(sx * 1.24, 0.92, 2.05); kHead.add(eye);
    }
    const noseHorn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.35, 6), kHornM);
    noseHorn.position.set(0, 1.32, 3.45); noseHorn.rotation.x = 0.25; kHead.add(noseHorn);

    // 可动下颚与熔岩喉核
    const kJaw = new THREE.Group();
    kJaw.position.set(0, -0.1, 0.3);
    kHead.add(kJaw);
    const kLowerJaw = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.78, 3.3), kScaleM);
    kLowerJaw.position.set(0, -0.25, 1.75); kJaw.add(kLowerJaw);
    for (const fx of [-0.75, -0.25, 0.25, 0.75]) {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 5), kHornM);
      fang.position.set(fx, 0.3, 3.05); kJaw.add(fang);
    }
    const mouthGlowM = new THREE.MeshBasicMaterial({ color: '#ff8833', transparent: true, opacity: 0.85 });
    const mouthCore = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), mouthGlowM);
    mouthCore.position.set(0, 0.15, 2.25); kHead.add(mouthCore);

    // 怪兽利爪双臂
    function makeKaijuArm(sx) {
      const arm = new THREE.Group();
      arm.position.set(sx * 3.1, 5.8, 0.9);
      const uA = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 3.2, 8), kScaleM);
      uA.position.y = -1.4; uA.rotation.x = -0.5; arm.add(uA);
      const fA = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.56, 2.8, 8), kScaleM);
      fA.position.set(0, -2.6, 1.55); fA.rotation.x = -1.25; arm.add(fA);
      for (const ci of [-0.36, 0, 0.36]) {
        const cl = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.05, 5), kHornM);
        cl.position.set(ci, -3.05, 3.15); cl.rotation.x = Math.PI * 0.52; arm.add(cl);
      }
      return arm;
    }
    const kArmL = makeKaijuArm(-1);
    const kArmR = makeKaijuArm(1);
    kBody.add(kArmL, kArmR);

    // 怪兽三段可摆动巨棘尾
    const tail1 = new THREE.Group(); tail1.position.set(0, 0.4, -2.6); kBody.add(tail1);
    const t1m = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 0.95, 4.4, 9), kScaleM);
    t1m.rotation.x = Math.PI / 2 - 0.25; t1m.position.set(0, -0.5, -2.0); tail1.add(t1m);
    const tail2 = new THREE.Group(); tail2.position.set(0, -1.0, -4.0); tail1.add(tail2);
    const t2m = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.52, 4.2, 8), kScaleM);
    t2m.rotation.x = Math.PI / 2 - 0.12; t2m.position.set(0, -0.25, -2.0); tail2.add(t2m);
    const tail3 = new THREE.Group(); tail3.position.set(0, -0.45, -4.0); tail2.add(tail3);
    const t3m = new THREE.Mesh(new THREE.ConeGeometry(0.52, 3.6, 7), kScaleM);
    t3m.rotation.x = -Math.PI / 2; t3m.position.set(0, 0, -1.8); tail3.add(t3m);

    /* ── 3. 特摄级光效组（斯派修姆光线 + 螺旋能量环 + 奥特屏障 + 熔岩吐息 + 爆炸冲击波 + 踏浪水花） ── */
    // A. 奥特曼 L 型十字必杀「斯派修姆光线」
    const beamGroup = new THREE.Group();
    battleRoot.add(beamGroup);
    const beamCoreM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
    const beamAuraM = new THREE.MeshBasicMaterial({ color: '#42e2ff', transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false });
    const beamCore = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.0, 12), beamCoreM);
    beamCore.rotation.z = Math.PI / 2; beamCore.position.x = 0.5; beamGroup.add(beamCore);
    const beamAura = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.96, 1.0, 14), beamAuraM);
    beamAura.rotation.z = Math.PI / 2; beamAura.position.x = 0.5; beamGroup.add(beamAura);
    // 6 道沿光线螺旋疾驰的能量光圈
    const beamRings = [];
    const ringMat = new THREE.MeshBasicMaterial({ color: '#8ff6ff', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 6; i++) {
      const br = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.12, 6, 18), ringMat);
      br.rotation.y = Math.PI / 2;
      beamGroup.add(br);
      beamRings.push(br);
    }

    // 蓄力光球（凝聚于奥特曼胸前双腕）
    const chargeM = new THREE.MeshBasicMaterial({ color: '#78f2ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const chargeOrb = new THREE.Mesh(new THREE.SphereGeometry(1.6, 14, 12), chargeM);
    battleRoot.add(chargeOrb);

    // B. 六边形「奥特光盾」能量屏障（硬抗怪兽熔岩吐息！）
    const shieldGroup = new THREE.Group();
    battleRoot.add(shieldGroup);
    const shieldDiscM = new THREE.MeshBasicMaterial({
      color: '#46e2ff', transparent: true, opacity: 0.36, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const shieldRimM = new THREE.MeshBasicMaterial({
      color: '#c2fbff', transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const shieldDisc = new THREE.Mesh(new THREE.CircleGeometry(4.4, 6), shieldDiscM);
    shieldDisc.rotation.y = Math.PI / 2;
    const shieldRim = new THREE.Mesh(new THREE.RingGeometry(3.95, 4.45, 6), shieldRimM);
    shieldRim.rotation.y = Math.PI / 2;
    const shieldInner = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.38, 6), shieldRimM);
    shieldInner.rotation.y = Math.PI / 2;
    shieldGroup.add(shieldDisc, shieldRim, shieldInner);

    // C. 怪兽熔岩吐息火焰光束
    const breathGroup = new THREE.Group();
    battleRoot.add(breathGroup);
    const breathCoreM = new THREE.MeshBasicMaterial({ color: '#fff0a8', transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
    const breathOuterM = new THREE.MeshBasicMaterial({ color: '#ff4e14', transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false });
    const breathCore = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.92, 1.0, 12), breathCoreM);
    breathCore.rotation.z = Math.PI / 2; breathCore.position.x = -0.5; breathGroup.add(breathCore);
    const breathOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.85, 1.0, 14), breathOuterM);
    breathOuter.rotation.z = Math.PI / 2; breathOuter.position.x = -0.5; breathGroup.add(breathOuter);

    // D. 命中爆裂冲击波 + 14 枚四溅火星火花 + 战场动态补光
    const impactGroup = new THREE.Group();
    battleRoot.add(impactGroup);
    const impactOrbM = new THREE.MeshBasicMaterial({ color: '#ffe99a', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const impactOrb = new THREE.Mesh(new THREE.SphereGeometry(2.2, 14, 12), impactOrbM);
    impactGroup.add(impactOrb);
    const shockRings = [];
    for (let i = 0; i < 3; i++) {
      const sm = new THREE.MeshBasicMaterial({
        color: i === 0 ? '#78f4ff' : '#ff9838', transparent: true, opacity: 0.8, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const sr = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.1, 24), sm);
      sr.rotation.y = Math.PI / 2;
      impactGroup.add(sr);
      shockRings.push({ mesh: sr, mat: sm, offset: i * 0.33 });
    }
    const sparks = [];
    const sparkGeo = new THREE.SphereGeometry(0.28, 6, 5);
    for (let i = 0; i < 14; i++) {
      const spM = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#ffbe48' : '#7ef4ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const sp = new THREE.Mesh(sparkGeo, spM);
      impactGroup.add(sp);
      const a1 = (i / 14) * Math.PI * 2;
      const a2 = ((i * 5) % 14) / 14 * Math.PI - Math.PI * 0.5;
      sparks.push({
        mesh: sp, mat: spM,
        vx: Math.cos(a1) * Math.cos(a2), vy: Math.sin(a2) + 0.35, vz: Math.sin(a1) * Math.cos(a2),
        ph: i * 0.19,
      });
    }

    // 战场动态点光（光线释放与爆裂时照亮整片汴河水波与东方明珠底座！）
    const battleLight = new THREE.PointLight('#5ce4ff', 0, 56, 1.35);
    battleLight.position.set(0, 12.5, 4.0);
    battleRoot.add(battleLight);

    // E. 踏浪江面白色激浪水花环（奥特曼与怪兽脚下各两圈不断扩散）
    const splashes = [];
    for (const bx of [-9.2, 9.4]) {
      for (let k = 0; k < 2; k++) {
        const sm = new THREE.MeshBasicMaterial({ color: '#dff5ff', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
        const ring = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.45, 24), sm);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(bx, 0.06, 0);
        battleRoot.add(ring);
        splashes.push({ mesh: ring, mat: sm, bx, ph: k * 0.5 });
      }
    }

    /* ── 4. 18秒硬核特摄战斗编舞（蓄力 → 爆发突进 → 命中顿帧 Hit-Stop → 沉重击退 → 奥特飞踢 → 十字必杀光线） ── */
    const CYCLE = 18.0;
    let ultraPhaseOffset = 0;
    let lastUltraT = 0;
    const easeOut = (x) => 1 - Math.pow(1 - THREE.MathUtils.clamp(x, 0, 1), 3);
    const easeInOut = (x) => { const c = THREE.MathUtils.clamp(x, 0, 1); return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2; };
    const setSparkBurst = (cx, cy, cz, u, radius, col) => {
      impactGroup.visible = true;
      impactGroup.position.set(cx, cy, cz);
      impactOrb.scale.setScalar((1.35 - u * 0.85));
      impactOrbM.color.set(col);
      impactOrbM.opacity = Math.max(0, 0.92 * (1 - u));
      for (const sr of shockRings) {
        const su = THREE.MathUtils.clamp(u * 1.15 - sr.offset * 0.25, 0, 1);
        sr.mesh.scale.setScalar(0.6 + su * 3.2);
        sr.mat.opacity = su > 0 ? (1 - su) * 0.88 : 0;
      }
      for (const sp of sparks) {
        sp.mesh.position.set(sp.vx * u * radius, sp.vy * u * radius, sp.vz * u * radius);
        sp.mat.opacity = Math.max(0, (1 - u) * 0.95);
      }
    };

    updaters.push((t) => {
      lastUltraT = t;
      const p = (t + ultraPhaseOffset) % CYCLE;

      beamGroup.visible = false;
      shieldGroup.visible = false;
      breathGroup.visible = false;
      impactGroup.visible = false;
      chargeOrb.visible = false;
      battleLight.intensity = 0;

      // 怪兽沉重压迫感基础姿态（微伏蓄力、尾棘缓缓扫动）
      tail1.rotation.y = Math.sin(t * 1.6) * 0.22;
      tail2.rotation.y = Math.sin(t * 1.6 - 0.7) * 0.28;
      tail3.rotation.y = Math.sin(t * 1.6 - 1.4) * 0.34;
      kSpineM.emissiveIntensity = 0.5 + Math.sin(t * 2.6) * 0.18;
      mouthGlowM.opacity = 0.22;

      // 奥特曼严肃低重心格斗起手式（侧身含胸、重心下沉、双膝稳扎，绝不摇摆跳舞）
      let ux = -9.5, uy = 0, kx = 9.5;
      ultra.rotation.set(0, Math.PI / 2, 0);
      uBody.position.set(0, 8.95, 0);
      uBody.rotation.set(0.22, -0.24, 0);
      uHead.rotation.set(-0.14, 0.24, 0);
      uArmL.rotation.set(-1.32, 0.32, -0.22); uArmL.userData.elbow.rotation.set(-0.78, 0, 0);
      uArmR.rotation.set(-0.62, -0.28, 0.34); uArmR.userData.elbow.rotation.set(-1.28, 0, 0);
      uLegL.rotation.set(-0.28, 0, 0); uLegR.rotation.set(0.28, 0, 0);

      kBody.position.set(0, 7.65, 0);
      kBody.rotation.set(0.12, 0, 0);
      kHead.rotation.set(0.06, 0, 0);
      kJaw.rotation.x = 0.16;
      kArmL.rotation.set(-0.48, 0, -0.22);
      kArmR.rotation.set(-0.48, 0, 0.22);

      timerM.color.set('#58e8ff');
      timerM.emissive.set('#22d4ff');
      timerM.emissiveIntensity = 2.1;

      if (p < 3.4) {
        /* ── Phase 1 (0–3.4s)：怪兽沉重蓄能喷射熔岩吐息，奥特曼压低重心硬扛六边形光盾 ── */
        const firing = p > 0.75 && p < 3.05;
        kSpineM.emissiveIntensity = p < 0.75 ? 0.8 + (p / 0.75) * 1.8 : 2.1 + Math.sin(t * 20) * 0.4;
        kBody.rotation.x = p < 0.75 ? -0.18 * (p / 0.75) : 0.16;
        kHead.rotation.x = p < 0.75 ? -0.28 * (p / 0.75) : -0.1;
        kJaw.rotation.x = firing ? 0.66 : 0.35;
        mouthGlowM.opacity = firing ? 1.0 : 0.65;

        // 奥特曼沉腰扎步硬抵冲击，轻微震颤退滑
        const pushBack = firing ? easeOut((p - 0.75) / 2.3) * 0.9 : 0;
        ux = -9.5 - pushBack + (firing ? Math.sin(t * 42) * 0.08 : 0);
        uBody.position.y = 8.65;
        uBody.rotation.set(0.28, 0, 0);
        uHead.rotation.set(-0.22, 0, 0);
        uArmL.rotation.set(-1.54, -0.18, -0.16); uArmL.userData.elbow.rotation.set(-0.14, 0, 0);
        uArmR.rotation.set(-1.54,  0.18,  0.16); uArmR.userData.elbow.rotation.set(-0.14, 0, 0);
        uLegL.rotation.set(-0.36, 0, 0); uLegR.rotation.set(0.36, 0, 0);

        if (firing) {
          const shieldX = ux + 7.65;
          const mouthX = kx - 4.4;
          const span = Math.max(1.2, mouthX - shieldX);
          breathGroup.visible = true;
          breathGroup.position.set(mouthX, 16.2, -0.1);
          breathGroup.rotation.z = Math.atan2(16.2 - 13.6, span);
          breathGroup.scale.set(span, 1.0 + Math.sin(t * 36) * 0.12, 1.0 + Math.cos(t * 32) * 0.12);

          shieldGroup.visible = true;
          shieldGroup.position.set(shieldX, 13.6, 0.2);
          shieldDisc.rotation.z = t * 0.9;
          shieldRim.rotation.z = -t * 0.7;
          shieldGroup.scale.setScalar(0.98 + Math.sin(t * 30) * 0.04);

          setSparkBurst(shieldX + 0.3, 13.6, 0.2, (t * 2.2) % 1, 4.2, '#ff9c38');
          battleLight.color.set('#ff6f22');
          battleLight.position.set(shieldX, 14.0, 4.5);
          battleLight.intensity = 34;
        }
      } else if (p < 6.4) {
        /* ── Phase 2 (3.4–6.4s)：沉拳蓄力 → 疾步爆冲重拳（精准止于下颚表面零穿模）→ 0.33s 顿帧 ── */
        const q = p - 3.4;
        if (q < 0.65) {
          const c = easeInOut(q / 0.65);
          ux = -10.4 + c * 1.0;
          uBody.position.y = 8.45;
          uBody.rotation.set(0.32, -0.52 * c, 0);
          uHead.rotation.set(-0.22, 0.52 * c, 0);
          uArmR.rotation.set(0.65 * c, -0.35, 0.45); uArmR.userData.elbow.rotation.set(-1.35, 0, 0);
          uArmL.rotation.set(-1.38, 0.22, -0.2); uArmL.userData.elbow.rotation.set(-0.45, 0, 0);
        } else if (q < 1.05) {
          const s = easeOut((q - 0.65) / 0.4);
          ux = -9.4 + s * 7.8; // 止于 ux = -1.6，距 kx = 9.0 共 10.6m，重拳刚好砸在怪兽下颚外沿零穿模！
          kx = 9.5 - s * 0.5;
          uBody.position.y = 8.65;
          uBody.rotation.set(0.35, -0.52 + s * 1.05, 0);
          uHead.rotation.set(-0.22, 0.52 - s * 1.05, 0);
          uArmR.rotation.set(-1.68, 0.08, 0.06); uArmR.userData.elbow.rotation.set(-0.08, 0, 0);
          uArmL.rotation.set(0.55, 0.25, -0.38); uArmL.userData.elbow.rotation.set(-1.15, 0, 0);
          uLegL.rotation.set(-0.48, 0, 0); uLegR.rotation.set(0.45, 0, 0);
        } else if (q < 1.38) {
          const hu = (q - 1.05) / 0.33;
          ux = -1.6;
          kx = 9.0 + hu * 0.5;
          uBody.position.y = 8.65;
          uBody.rotation.set(0.35, 0.53, 0);
          uHead.rotation.set(-0.22, -0.53, 0);
          uArmR.rotation.set(-1.68, 0.08, 0.06); uArmR.userData.elbow.rotation.set(-0.08, 0, 0);
          uArmL.rotation.set(0.55, 0.25, -0.38); uArmL.userData.elbow.rotation.set(-1.15, 0, 0);
          kBody.rotation.set(-0.28, 0.25, 0);
          kHead.rotation.set(-0.55, 0.32, 0);
          kJaw.rotation.x = 0.65;
          setSparkBurst(4.5, 14.8, 0.3, hu, 6.2, '#ffe888');
          battleLight.color.set('#ffcf5c');
          battleLight.position.set(4.5, 14.8, 4.0);
          battleLight.intensity = 42 * (1 - hu * 0.5);
        } else if (q < 2.2) {
          const r = easeInOut((q - 1.38) / 0.82);
          kx = 9.5 + Math.sin(r * Math.PI) * 1.8;
          ux = -1.6 - r * 5.6;
          kBody.rotation.set(-0.28 * (1 - r) + 0.24 * r, 0, 0);
          kHead.rotation.set(-0.55 * (1 - r), 0, 0);
          kArmR.rotation.set(-1.85 + r * 2.1, 0, 0.45);
          kJaw.rotation.x = 0.62;
          uBody.position.y = 8.6;
          uBody.rotation.set(0.24, 0, 0);
          uArmL.rotation.set(-1.35, 0.55, -0.4); uArmL.userData.elbow.rotation.set(-1.25, 0, 0);
          uArmR.rotation.set(-1.35, -0.55, 0.4); uArmR.userData.elbow.rotation.set(-1.25, 0, 0);
        } else {
          const b = easeOut((q - 2.2) / 0.8);
          ux = -7.2 - b * 2.8;
          kx = 9.5 + b * 0.9;
          uBody.position.y = 8.2;
        }
      } else if (p < 9.2) {
        /* ── Phase 3 (6.4–9.2s)：经典硬核「奥特飞踢」（脚底精准蹬中怪兽护胸零穿模 + 凌空稳落不入水） ── */
        const kq = p - 6.4;
        if (kq < 0.45) {
          const c = easeInOut(kq / 0.45);
          ux = -10.0;
          uBody.position.y = 8.95 - c * 1.65;
          uBody.rotation.set(0.42 * c, 0, 0);
          uLegL.rotation.set(-0.55 * c, 0, 0); uLegR.rotation.set(0.55 * c, 0, 0);
        } else if (kq < 1.15) {
          const f = easeOut((kq - 0.45) / 0.7);
          ux = -10.0 + f * 7.6; // 止于 ux = -2.4，距 kx = 10.4 共 12.8m，飞踢靴底精准踹在胸甲外缘！
          uy = Math.sin(f * Math.PI * 0.75) * 6.8;
          ultra.rotation.set(0, Math.PI / 2, 1.08 * Math.min(1, f * 1.5));
          uBody.rotation.set(0.05, 0, 0);
          uLegR.rotation.set(-1.32, 0, 0);
          uLegL.rotation.set(0.55, 0, 0);
          uArmL.rotation.set(0.85, 0, -0.65); uArmR.rotation.set(0.85, 0, 0.65);
        } else if (kq < 1.52) {
          const hu = (kq - 1.15) / 0.37;
          ux = -2.4; uy = 4.6;
          kx = 10.4 + hu * 0.8;
          ultra.rotation.set(0, Math.PI / 2, 1.08);
          uLegR.rotation.set(-1.32, 0, 0); uLegL.rotation.set(0.55, 0, 0);
          uArmL.rotation.set(0.85, 0, -0.65); uArmR.rotation.set(0.85, 0, 0.65);
          kBody.rotation.set(-0.34, 0, 0);
          kHead.rotation.set(-0.46, 0, 0);
          kArmL.rotation.set(-1.6, 0, -0.5); kArmR.rotation.set(-1.6, 0, 0.5);
          setSparkBurst(6.6, 13.4, 0.25, hu, 7.0, '#78f2ff');
          battleLight.color.set('#6ae8ff');
          battleLight.position.set(6.6, 13.4, 4.5);
          battleLight.intensity = 48 * (1 - hu * 0.4);
        } else {
          // 空中收身稳健后跃落地（始终保持头部在水面之上，绝不穿入河面）
          const lf = easeOut((kq - 1.52) / 1.28);
          ux = -2.4 - lf * 7.2;
          uy = (1 - lf) * 4.6 + Math.sin(lf * Math.PI) * 3.4;
          ultra.rotation.set(0, Math.PI / 2, 1.08 * Math.pow(1 - lf, 1.8));
          uLegL.rotation.set(-0.28, 0, 0); uLegR.rotation.set(0.28, 0, 0);
          kx = 11.2 + Math.sin(lf * Math.PI * 0.6) * 0.9;
          kBody.rotation.set(-0.30 * (1 - lf), 0, 0);
          kHead.rotation.set(-0.40 * (1 - lf), 0, 0);
        }
      } else if (p < 15.2) {
        /* ── Phase 4 (9.2–15.2s)：胸口红灯急警 → 沉腰蓄能 → 经典 L 型十字「斯派修姆光线」强力压制！ ── */
        const blink = Math.sin(t * 20.0) > 0;
        timerM.color.set(blink ? '#ff2032' : '#4a0c10');
        timerM.emissive.set(blink ? '#ff1424' : '#180406');
        timerM.emissiveIntensity = blink ? 3.4 : 0.25;

        ux = -9.6;
        kx = 10.6;
        if (p < 10.7) {
          const c = easeInOut((p - 9.2) / 1.5);
          uBody.position.y = 8.65;
          uBody.rotation.set(0.14, 0, 0);
          uArmL.rotation.set(-1.35 * c, 0.35 * (1 - c), -1.25 * (1 - c));
          uArmR.rotation.set(-1.35 * c, -0.35 * (1 - c), 1.25 * (1 - c));
          uArmL.userData.elbow.rotation.set(-0.4 * c, 0, 0);
          uArmR.userData.elbow.rotation.set(-0.4 * c, 0, 0);
          chargeOrb.visible = true;
          chargeOrb.position.set(ux + 2.9, 13.8, 0.25);
          chargeOrb.scale.setScalar(0.35 + c * 1.25);
          chargeM.opacity = 0.28 + c * 0.68;
          battleLight.color.set('#58e8ff');
          battleLight.position.set(ux + 3.0, 14.0, 4.0);
          battleLight.intensity = c * 30;
        } else {
          const bf = (p - 10.7) / 4.5;
          const fade = bf > 0.88 ? (1 - bf) / 0.12 : 1.0;
          // 严肃稳固的经典 L 型十字必杀光线姿态（沉腰定身、纹丝不动）
          uBody.position.y = 8.65;
          uBody.rotation.set(0.12, 0, 0);
          uHead.rotation.set(-0.08, 0, 0);
          uArmR.rotation.set(-0.68, -0.15, 0.18);
          uArmR.userData.elbow.rotation.set(-1.72, 0, 0);
          uArmL.rotation.set(-1.32, 0.55, -0.45);
          uArmL.userData.elbow.rotation.set(-0.35, 0, 0.85);

          // 怪兽遭光线强力贯胸，剧烈震颤一步步被压退
          const shake = Math.sin(t * 48.0) * 0.26 * fade;
          kx = 10.6 + bf * 2.8 + shake;
          kBody.rotation.set(-0.32 * fade, 0, 0);
          kHead.rotation.set(-0.52 * fade, 0, 0);
          kJaw.rotation.x = 0.74;
          kArmL.rotation.set(-1.85, 0, -0.65);
          kArmR.rotation.set(-1.85, 0, 0.65);

          const startX = ux + 3.2;
          const hitX = kx - 2.6;
          const span = Math.max(2.0, hitX - startX);
          beamGroup.visible = true;
          beamGroup.position.set(startX, 13.8, 0.2);
          const pulse = (0.94 + Math.sin(t * 38.0) * 0.1) * fade;
          beamGroup.scale.set(span, pulse, pulse);
          beamCoreM.opacity = 0.98 * fade;
          beamAuraM.opacity = 0.66 * fade;
          ringMat.opacity = 0.88 * fade;
          for (let i = 0; i < beamRings.length; i++) {
            const ru = (t * 2.9 + i / beamRings.length) % 1;
            beamRings[i].position.x = ru;
            beamRings[i].scale.set(1, 0.85 + Math.sin(ru * Math.PI) * 0.45, 0.85 + Math.sin(ru * Math.PI) * 0.45);
          }

          setSparkBurst(hitX, 13.8, 0.2, (t * 2.6) % 1, 6.8, '#b8faff');
          impactOrbM.opacity = 0.92 * fade;
          battleLight.color.set('#58ebff');
          battleLight.position.set((startX + hitX) * 0.5, 14.2, 5.5);
          battleLight.intensity = 52 * fade;
        }
      } else {
        /* ── Phase 5 (15.2–18s)：烟尘余烬飘散，奥特曼严阵戒备凝视怪兽重整（绝不欢呼跳舞） ── */
        const r = easeInOut((p - 15.2) / 2.8);
        ux = -9.6 + r * 0.1;
        kx = 13.4 - r * 3.9;
        kBody.rotation.set(-0.28 * (1 - r) + 0.12 * r, 0, 0);
        kHead.rotation.set(-0.38 * (1 - r), 0, 0);
        if (r < 0.6) {
          setSparkBurst(kx - 2.0, 13.6 + r * 3.0, 0.2, r / 0.6, 5.6, '#ff8030');
        }
      }

      ultra.position.set(ux, uy, 0.25);
      kaiju.position.x = kx;

      for (const sp of splashes) {
        const u = (t * 1.05 + sp.ph) % 1;
        sp.mesh.position.x = sp.bx < 0 ? ux : kx;
        sp.mesh.visible = sp.bx < 0 ? uy < 0.6 : true;
        sp.mesh.scale.setScalar(0.85 + u * 2.25);
        sp.mat.opacity = (1 - u) * 0.55;
      }
    });
    scene.userData.triggerUltramanUlt = () => {
      // 立即跳转至 9.2s 红灯急闪蓄能 → 释放 L 型十字斯派修姆必杀光线！
      ultraPhaseOffset = ((9.2 - (lastUltraT % CYCLE)) + CYCLE) % CYCLE;
    };
  }

  /* ============================================================================
   *  十 · 北宋 · 虹桥坊「白衣剑客 vs 玄衣刀客」严肃武侠轻功对决（14秒循环）
   *  立于虹桥坊后开阔青石广场，与开宝寺灵感铁塔、宋式飞檐同框：
   *    Phase 1 (0–2.2s)：沉步凝视蓄势，衣袂披风随风猎猎，落英拂地
   *    Phase 2 (2.2–5.2s)：疾步交锋快剑拆招，金铁交鸣顿帧 + 火星迸裂 + 刀光剑影弧芒
   *    Phase 3 (5.2–10.0s)：轻功腾空 5 米凌空对剑！水墨青锋与暗金刀芒在飞檐之上轰然相撞
   *    Phase 4 (10.0–14.0s)：月牙剑气横空破风，刀客力劈斩碎剑气，二人稳落青石凝神收势
   * ============================================================================ */
  {
    const wuxiaRoot = new THREE.Group();
    wuxiaRoot.position.set(-142.0, GROUND_Y, -14.8);
    scene.add(wuxiaRoot);

    const easeOut3 = (x) => 1 - Math.pow(1 - THREE.MathUtils.clamp(x, 0, 1), 3);
    const easeIO = (x) => { const c = THREE.MathUtils.clamp(x, 0, 1); return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2; };

    /* ── 构造带飘逸长袍、宽袖、飘带与精雕长剑/雁翎刀的武侠宗师 ── */
    function buildWuxiaMaster(cfg) {
      const root = new THREE.Group();
      const body = new THREE.Group();
      body.position.y = 0.92;
      root.add(body);

      const robeM = mat(cfg.robe, { roughness: 0.78 });
      const sashM = mat(cfg.sash, { roughness: 0.72 });
      const skinM = mat('#e8c7a3', { roughness: 0.85 });
      const hairM = mat('#1d1917', { roughness: 0.88 });
      const bootM = mat('#221f1d', { roughness: 0.85 });
      const steelM = new THREE.MeshStandardMaterial({ color: '#e6eef5', roughness: 0.16, metalness: 0.92 });
      const hiltM = mat('#c89c46', { roughness: 0.35, metalness: 0.65 });

      // 下身马步双腿（宋代武林短打劲装裤腿 + 快靴，绝不穿出长袍！）
      const trouserM = mat(cfg.trouser || cfg.robe, { roughness: 0.82 });
      const legL = new THREE.Group(); legL.position.set(-0.15, 0.92, 0);
      const lThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.52, 8), trouserM);
      lThigh.position.y = -0.26; lThigh.castShadow = true; legL.add(lThigh);
      const lBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.42, 8), bootM);
      lBoot.position.y = -0.71; legL.add(lBoot);
      const legR = new THREE.Group(); legR.position.set(0.15, 0.92, 0);
      const rThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.52, 8), trouserM);
      rThigh.position.y = -0.26; rThigh.castShadow = true; legR.add(rThigh);
      const rBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.42, 8), bootM);
      rBoot.position.y = -0.71; legR.add(rBoot);
      root.add(legL, legR);

      // 飘逸武侠束腰劲装上衣（短摆至胯下，彻底杜绝腿部穿模！）
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.32, 10), robeM);
      skirt.position.y = -0.10; skirt.castShadow = true; body.add(skirt);
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.21, 0.68, 10), robeM);
      torso.position.y = 0.36; torso.castShadow = true; body.add(torso);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 10), sashM);
      belt.position.y = 0.08; body.add(belt);

      // 随风翻飞的侠客披风 / 丝绸长飘带
      const cape = new THREE.Group();
      cape.position.set(0, 0.64, -0.18);
      body.add(cape);
      const capeMesh = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.hasCape ? 0.62 : 0.16, cfg.hasCape ? 1.18 : 0.95, 0.03),
        sashM
      );
      capeMesh.position.y = cfg.hasCape ? -0.58 : -0.46;
      capeMesh.castShadow = true;
      cape.add(capeMesh);

      // 脖颈 + 剑眉星目侠客精绘面容 + 束发玉冠 / 竹编斗笠
      const wxSkinM = mat('#e6be9f', { roughness: 0.78 });
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.078, 0.18, 10), wxSkinM);
      neck.position.set(0, 0.74, 0); body.add(neck);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.022, 6, 12), sashM);
      collar.rotation.x = Math.PI / 2.15; collar.position.set(0, 0.68, 0.018); body.add(collar);

      const head = new THREE.Group();
      head.position.set(0, 0.90, 0);
      body.add(head);
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), getCharacterFaceMat('wuxia'));
      skull.scale.set(0.95, 1.06, 0.98); skull.castShadow = true; head.add(skull);
      const bun = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.14, 8), hairM);
      bun.position.set(0, 0.21, -0.04); head.add(bun);
      if (cfg.conicalHat) {
        const hat = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.2, 14), mat('#6c583c', { roughness: 0.88 }));
        hat.position.set(0, 0.17, 0); hat.castShadow = true; head.add(hat);
      } else {
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 8), hiltM);
        crown.position.set(0, 0.23, -0.04); head.add(crown);
      }

      // 自然肩头 + 左右可动臂 + 侠客手掌（无缝握持神兵）
      const armL = new THREE.Group(); armL.position.set(-0.24, 0.59, 0); body.add(armL);
      const wxShL = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 6), robeM); wxShL.scale.set(0.86, 0.78, 0.90); armL.add(wxShL);
      const aLm = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.102, 0.60, 10), robeM);
      aLm.position.y = -0.30; armL.add(aLm);
      const hLm = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), wxSkinM);
      hLm.position.y = -0.60; armL.add(hLm);

      const armR = new THREE.Group(); armR.position.set(0.24, 0.59, 0); body.add(armR);
      const wxShR = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 6), robeM); wxShR.scale.set(0.86, 0.78, 0.90); armR.add(wxShR);
      const aRm = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.102, 0.60, 10), robeM);
      aRm.position.y = -0.30; armR.add(aRm);
      const hRm = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), wxSkinM);
      hRm.position.y = -0.60; armR.add(hRm);

      // 兵刃：白衣执青霜长剑 / 玄衣执厚背雁翎刀
      const weapon = new THREE.Group();
      weapon.position.set(0, -0.62, 0.08);
      weapon.rotation.x = Math.PI * 0.48;
      armR.add(weapon);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6), hiltM);
      weapon.add(grip);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.08), hiltM);
      guard.position.y = 0.14; weapon.add(guard);
      if (cfg.weapon === 'sword') {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.38, 0.018), steelM);
        blade.position.y = 0.84; weapon.add(blade);
        const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.28, 6), sashM);
        tassel.position.y = -0.24; weapon.add(tassel);
      } else {
        // 玄铁雁翎刀（微宽刀身 + 刀背弧脊）
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.095, 1.32, 0.025), steelM);
        blade.position.y = 0.80; weapon.add(blade);
        const backEdge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.28, 0.03), mat('#2d3036', { metalness: 0.7 }));
        backEdge.position.set(-0.045, 0.80, 0); weapon.add(backEdge);
      }

      root.scale.setScalar(0.82); // 严格对齐周围宋代百姓真实身高（~1.65m），绝不显大
      return { root, body, head, armL, armR, legL, legR, cape, weapon };
    }

    const whiteHero = buildWuxiaMaster({ robe: '#f2ece0', sash: '#2d5c78', weapon: 'sword', hasCape: false, conicalHat: false });
    whiteHero.root.position.set(-2.8, 0, 0);
    whiteHero.root.rotation.y = Math.PI / 2; // 面向东 (+X)
    wuxiaRoot.add(whiteHero.root);

    const blackHero = buildWuxiaMaster({ robe: '#212228', sash: '#8c231c', weapon: 'saber', hasCape: true, conicalHat: true });
    blackHero.root.position.set(2.8, 0, 0);
    blackHero.root.rotation.y = -Math.PI / 2; // 面向西 (-X)
    wuxiaRoot.add(blackHero.root);

    /* ── 武侠水墨刀光剑气与金铁交鸣特效 ── */
    // 1. 青霜月牙剑气（半透明弧光）
    const slashWhiteM = new THREE.MeshBasicMaterial({
      color: '#a8f4ff', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const slashWhite = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.15, 22, 1, -Math.PI * 0.42, Math.PI * 0.84), slashWhiteM);
    wuxiaRoot.add(slashWhite);

    // 2. 玄铁暗金刀芒（红金弧光）
    const slashBlackM = new THREE.MeshBasicMaterial({
      color: '#ff9642', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const slashBlack = new THREE.Mesh(new THREE.RingGeometry(0.78, 1.22, 22, 1, Math.PI * 0.58, Math.PI * 0.84), slashBlackM);
    wuxiaRoot.add(slashBlack);

    // 3. 飞射月牙剑气波（Phase 4 一剑霜寒破空而出！）
    const waveM = new THREE.MeshBasicMaterial({
      color: '#c2fbff', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const swordWave = new THREE.Mesh(new THREE.RingGeometry(0.68, 1.12, 18, 1, -Math.PI * 0.45, Math.PI * 0.9), waveM);
    wuxiaRoot.add(swordWave);

    // 4. 金铁交鸣火星爆点 + 剑气冲击光环 + 飘舞落瓣
    const clashGrp = new THREE.Group();
    wuxiaRoot.add(clashGrp);
    const clashRingM = new THREE.MeshBasicMaterial({
      color: '#ffea9c', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const clashRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.72, 20), clashRingM);
    clashGrp.add(clashRing);
    const clashSparks = [];
    const wSparkGeo = new THREE.SphereGeometry(0.065, 5, 4);
    for (let i = 0; i < 12; i++) {
      const sm = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#fff0a8' : '#7ef0ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const m = new THREE.Mesh(wSparkGeo, sm);
      clashGrp.add(m);
      const a = (i / 12) * Math.PI * 2;
      clashSparks.push({ mesh: m, mat: sm, vx: Math.cos(a), vy: Math.sin(a) * 0.8 + 0.25, vz: ((i % 3) - 1) * 0.45 });
    }

    // 10 枚随剑风卷起的春日桃花瓣（东方武侠诗意氛围）
    const wPetals = [];
    const petalGeoW = new THREE.PlaneGeometry(0.14, 0.09);
    const petalMatW = new THREE.MeshBasicMaterial({ color: '#f4b8c2', side: THREE.DoubleSide, transparent: true, opacity: 0.82 });
    for (let i = 0; i < 10; i++) {
      const pm = new THREE.Mesh(petalGeoW, petalMatW);
      wuxiaRoot.add(pm);
      wPetals.push({ mesh: pm, ph: i * 0.63, rad: 1.8 + (i % 4) * 0.9, h0: 0.4 + (i % 5) * 0.85 });
    }

    function triggerClash(cx, cy, u, scale = 1.0) {
      clashGrp.visible = true;
      clashGrp.position.set(cx, cy, 0.15);
      clashRing.scale.setScalar((0.5 + u * 2.6) * scale);
      clashRingM.opacity = Math.max(0, (1 - u) * 0.92);
      for (const s of clashSparks) {
        s.mesh.position.set(s.vx * u * 2.4 * scale, s.vy * u * 2.4 * scale, s.vz * u * 1.8 * scale);
        s.mat.opacity = Math.max(0, (1 - u) * 0.96);
      }
    }

    const WCYCLE = 14.0;
    updaters.push((t) => {
      const p = t % WCYCLE;

      slashWhiteM.opacity = 0;
      slashBlackM.opacity = 0;
      waveM.opacity = 0;
      clashGrp.visible = false;

      // 基础稳健武学架势（低马步、单手剑指、兵刃斜横护胸）
      let wx = -3.3, wy = 0, bx = 3.3, by = 0;
      whiteHero.root.rotation.set(0, Math.PI / 2, 0);
      blackHero.root.rotation.set(0, -Math.PI / 2, 0);
      whiteHero.body.rotation.set(0.14, -0.28, 0);
      blackHero.body.rotation.set(0.16, 0.28, 0);
      whiteHero.armL.rotation.set(-1.1, 0.35, -0.35);
      whiteHero.armR.rotation.set(-0.95, -0.25, 0.32);
      whiteHero.weapon.rotation.set(Math.PI * 0.42, 0, 0);
      whiteHero.legL.rotation.x = -0.32; whiteHero.legR.rotation.x = 0.32;

      blackHero.armL.rotation.set(-0.85, -0.2, -0.3);
      blackHero.armR.rotation.set(-1.25, 0.25, 0.25);
      blackHero.weapon.rotation.set(Math.PI * 0.48, 0, 0);
      blackHero.legL.rotation.x = -0.34; blackHero.legR.rotation.x = 0.34;

      // 衣袂披风随风拂动
      whiteHero.cape.rotation.x = 0.28 + Math.sin(t * 4.5) * 0.14;
      blackHero.cape.rotation.x = 0.32 + Math.sin(t * 4.2 + 1.0) * 0.16;

      if (p < 2.2) {
        /* ── Phase 1 (0–2.2s)：肃杀对峙，沉步拔剑蓄势 ── */
        const c = easeIO(p / 2.2);
        wx = -3.6 + c * 0.4;
        bx = 3.6 - c * 0.4;
        whiteHero.body.position.y = 0.88 - c * 0.06;
        blackHero.body.position.y = 0.88 - c * 0.06;
      } else if (p < 5.2) {
        /* ── Phase 2 (2.2–5.2s)：疾步交锋三招快剑（爆发突刺 → 刀剑相交顿帧 → 力劈拆招） ── */
        const q = p - 2.2;
        if (q < 0.45) {
          // 闪电疾步突刺！
          const s = easeOut3(q / 0.45);
          wx = -3.2 + s * 2.15; bx = 3.2 - s * 2.15;
          whiteHero.body.rotation.set(0.32, 0.42, 0);
          whiteHero.armR.rotation.set(-1.55, 0.15, 0.08);
          blackHero.armR.rotation.set(-1.85, 0.2, -0.25);
          whiteHero.cape.rotation.x = 0.85; blackHero.cape.rotation.x = 0.85;
        } else if (q < 0.95) {
          // 第一招剑刀相交顿帧 + 金铁火星四溅！
          const hu = (q - 0.45) / 0.5;
          wx = -1.05; bx = 1.05;
          whiteHero.body.rotation.set(0.28, 0.35, 0);
          whiteHero.armR.rotation.set(-1.52, 0.12, 0.1);
          blackHero.body.rotation.set(0.25, -0.3, 0);
          blackHero.armR.rotation.set(-1.45, -0.2, -0.18);
          slashWhite.position.set(-0.15, 1.15, 0.25);
          slashWhite.rotation.set(0, 0, -0.25);
          slashWhiteM.opacity = Math.max(0, (1 - hu) * 0.88);
          triggerClash(0, 1.15, hu, 0.82);
        } else if (q < 1.95) {
          // 第二招：玄衣刀客力劈华山（红金刀芒），白衣矮身挑剑化解！
          const u2 = (q - 0.95) / 1.0;
          wx = -1.05 - Math.sin(u2 * Math.PI) * 0.55;
          bx = 1.05 + Math.sin(u2 * Math.PI) * 0.35;
          blackHero.armR.rotation.set(-2.55 + easeOut3(Math.min(1, u2 * 1.8)) * 1.65, 0, 0.15);
          whiteHero.body.position.y = 0.72;
          whiteHero.armR.rotation.set(-1.95, 0.35, -0.25);
          slashBlack.position.set(0.12, 1.22, 0.25);
          slashBlack.rotation.set(0, 0, -0.35);
          slashBlackM.opacity = Math.sin(u2 * Math.PI) * 0.9;
          if (u2 > 0.32 && u2 < 0.82) triggerClash(-0.08, 1.12, (u2 - 0.32) / 0.5, 0.88);
        } else {
          // 震步弹开各自退回三米蓄劲起跳
          const b = easeOut3((q - 1.95) / 1.05);
          wx = -1.05 - b * 2.55; bx = 1.05 + b * 2.55;
          whiteHero.body.position.y = 0.76; blackHero.body.position.y = 0.76;
        }
      } else if (p < 10.0) {
        /* ── Phase 3 (5.2–10.0s)：轻功凌空飞檐对剑（双侠腾跃 5m 高空碰撞！） ── */
        const a = p - 5.2;
        if (a < 1.35) {
          // 腾空而起，衣袂猎猎，凌空向中轴合围！
          const u = easeOut3(a / 1.35);
          wx = -3.6 + u * 2.65;
          bx = 3.6 - u * 2.65;
          wy = Math.sin(u * Math.PI * 0.55) * 4.9;
          by = Math.sin(u * Math.PI * 0.55) * 4.9;
          whiteHero.root.rotation.set(0, Math.PI / 2, -0.42 * u);
          blackHero.root.rotation.set(0, -Math.PI / 2, 0.42 * u);
          whiteHero.armR.rotation.set(-2.25, 0.2, 0.15);
          blackHero.armR.rotation.set(-2.35, -0.2, -0.15);
          whiteHero.cape.rotation.x = 1.15; blackHero.cape.rotation.x = 1.15;
        } else if (a < 2.15) {
          // 凌空绝杀对剑顿帧（y = 5.0m 虹桥坊飞檐之上青锋 × 暗金刀芒交叉炸裂！）
          const hu = (a - 1.35) / 0.8;
          wx = -0.95; bx = 0.95; wy = 4.9; by = 4.9;
          whiteHero.root.rotation.set(0, Math.PI / 2, -0.35);
          blackHero.root.rotation.set(0, -Math.PI / 2, 0.35);
          whiteHero.armR.rotation.set(-1.45, 0.1, 0.12);
          blackHero.armR.rotation.set(-1.45, -0.1, -0.12);
          slashWhite.position.set(0, 5.9, 0.3); slashWhite.rotation.set(0, 0, 0.45);
          slashWhite.scale.setScalar(1.35); slashWhiteM.opacity = Math.max(0, (1 - hu) * 0.95);
          slashBlack.position.set(0, 5.9, 0.3); slashBlack.rotation.set(0, 0, -0.45);
          slashBlack.scale.setScalar(1.35); slashBlackM.opacity = Math.max(0, (1 - hu) * 0.95);
          triggerClash(0, 5.9, hu, 1.45);
        } else {
          // 优雅轻功凌空飘落青石，滑步稳稳收脚（高空微倾不倒栽葱，绝不头穿地面！）
          const d = easeIO((a - 2.15) / 2.65);
          wx = -0.95 - d * 2.65;
          bx = 0.95 + d * 2.65;
          wy = Math.max(0, (1 - d * d) * 4.9);
          by = Math.max(0, (1 - d * d) * 4.9);
          const airLean = (1 - d) * 0.35;
          whiteHero.root.rotation.set(0, Math.PI / 2, -airLean);
          blackHero.root.rotation.set(0, -Math.PI / 2, airLean);
          whiteHero.body.position.y = d > 0.78 ? 0.78 : 0.92;
          blackHero.body.position.y = d > 0.78 ? 0.78 : 0.92;
        }
      } else {
        /* ── Phase 4 (10.0–14.0s)：一剑霜寒月牙剑气破空 → 刀客力劈斩碎 → 肃穆收剑 ── */
        const f = p - 10.0;
        wx = -3.6; bx = 3.6;
        if (f < 0.6) {
          // 白衣反手横剑蓄气斩出月牙剑气
          const s = easeOut3(f / 0.6);
          whiteHero.body.rotation.set(0.18, -0.65 + s * 1.35, 0);
          whiteHero.armR.rotation.set(-1.5, -0.6 + s * 1.4, 0.25);
        } else if (f < 1.8) {
          // 月牙青锋剑气疾射跨过广场，直逼黑衣刀客！
          const wu = (f - 0.6) / 1.2;
          swordWave.position.set(-2.4 + wu * 5.1, 1.15, 0.25);
          swordWave.scale.set(1.0 + wu * 0.28, 1.15, 1);
          waveM.opacity = wu < 0.85 ? 0.92 : (1 - wu) / 0.15 * 0.92;
          // 刀客见剑气逼近，双手举刀猛然竖劈斩碎！
          if (wu > 0.62) {
            const cu = (wu - 0.62) / 0.38;
            blackHero.armR.rotation.set(-2.5 + easeOut3(cu) * 1.7, 0, 0.1);
            triggerClash(2.6, 1.15, cu, 0.95);
          }
        } else {
          // 二人剑归原位，肃然对峙，花瓣缓缓飘落
          const r = easeIO((f - 1.8) / 2.2);
          whiteHero.body.position.y = 0.92;
          blackHero.body.position.y = 0.92;
          whiteHero.body.rotation.set(0.14, -0.28 * r, 0);
          blackHero.body.rotation.set(0.16, 0.28 * r, 0);
        }
      }

      slashWhite.scale.setScalar(p >= 5.2 && p < 10.0 ? 1.35 : 1.0);
      slashBlack.scale.setScalar(p >= 5.2 && p < 10.0 ? 1.35 : 1.0);
      whiteHero.root.position.set(wx, wy, 0);
      blackHero.root.position.set(bx, by, 0);

      // 剑气激荡卷起的落英桃花瓣
      const swirl = (p > 2.2 && p < 11.8) ? 2.4 : 0.9;
      for (const pt of wPetals) {
        const ang = t * swirl + pt.ph;
        pt.mesh.position.set(
          Math.cos(ang) * pt.rad,
          (pt.h0 + (wy + by) * 0.22 + Math.sin(t * 1.8 + pt.ph) * 0.45),
          Math.sin(ang) * pt.rad * 0.55
        );
        pt.mesh.rotation.set(t * 2.2 + pt.ph, t * 1.6, t * 1.3);
      }
    });
  }

  /* ───────── 供「画中戏」直达面板调用的 14 处微剧情近景书签 ───────── */
  const STORY_VIGNETTES = [
    {
      id: 'wuxia', era: '北宋 · 武侠', title: '虹桥坊 · 飞檐剑影对决',
      sub: '白衣剑客与玄衣刀客于虹桥坊前疾剑交锋、轻功凌空对斩、月牙剑气破空',
      cam: { x: -142.0, y: 2.3, z: -15.0, az: 0.58, el: 0.24, dist: 17 },
      idealTod: null,
    },
    {
      id: 'dragon', era: '北宋 · 竞渡', title: '汴河双龙舟竞渡',
      sub: '红金与青玉双龙舟击鼓竞渡、十二木桨齐划破浪飞驰',
      cam: { x: -178.0, y: 2.2, z: 0.8, az: 0.35, el: 0.28, dist: 34 },
      idealTod: 0.36,
    },
    {
      id: 'ironflower', era: '北宋 · 非遗', title: '孙羊正店上元打铁花',
      sub: '夜色下铁水凌空击打化作满江金色流星雨，辉映五楼彩楼欢门',
      cam: { x: -109.5, y: 5.5, z: -12.0, az: 0.22, el: 0.20, dist: 32 },
      idealTod: 0.90,
    },
    {
      id: 'rescue', era: '北宋', title: '虹桥抛缆救援',
      sub: '桥头壮汉凌空甩缆，船工奋力拉紧倒桅大船',
      cam: { x: -136.5, y: 2.6, z: 0.4, az: 0.56, el: 0.28, dist: 24 },
      idealTod: null,
    },
    {
      id: 'teahouse', era: '北宋', title: '茶坊评书 · 柳荫垂钓',
      sub: '水阁折扇醒木说书声，石级蓑笠翁提竿跃银鲤',
      cam: { x: -168.5, y: 2.0, z: -7.6, az: 0.24, el: 0.25, dist: 23 },
      idealTod: null,
    },
    {
      id: 'juggler', era: '北宋', title: '彩楼前勾栏杂耍',
      sub: '孙羊正店欢门之下，三枚彩球凌空翻飞引得拍手喝彩',
      cam: { x: -109.5, y: 2.4, z: -15.4, az: 0.18, el: 0.26, dist: 20 },
      idealTod: null,
    },
    {
      id: 'noir', era: '民国 · 谍影', title: '戏院暗夜特工屋顶追逐',
      sub: '大光明戏院与骑楼屋顶风衣特工飞檐跃巷，复古爵士探照灯划破夜空',
      cam: { x: -69.0, y: 11.5, z: -20.5, az: 0.18, el: 0.18, dist: 34 },
      idealTod: 0.89,
    },
    {
      id: 'clockdoves', era: '民国', title: '钟楼报时与白鸽绕飞',
      sub: '交通银行大钟指针随时辰走动，和平鸽绕青铜穹顶盘旋',
      cam: { x: -43.5, y: 12.2, z: -20.0, az: 0.22, el: 0.18, dist: 30 },
      idealTod: null,
    },
    {
      id: 'photo', era: '民国', title: '骑楼镁光灯与奔跑报童',
      sub: '老式风箱照相机咔嚓闪拍旗袍伉俪，报童高举《申报》穿街',
      cam: { x: -59.5, y: 1.9, z: -16.2, az: 0.22, el: 0.25, dist: 20 },
      idealTod: null,
    },
    {
      id: 'train80', era: '80年代 · 青春', title: '绿皮火车与街头霹雳舞',
      sub: '东风绿皮火车鸣笛吐烟掠过高架，人民百货旁大砖头录音机霹雳斗舞',
      cam: { x: 48.0, y: 7.5, z: -26.0, az: 0.14, el: 0.28, dist: 54 },
      idealTod: 0.42,
    },
    {
      id: 'cinema', era: '80年代', title: '露天胶片电影放映场',
      sub: '双盘放映机投射暖白光柱，黑白老电影伴街坊摇扇乘凉',
      cam: { x: 50.5, y: 2.3, z: 22.6, az: 2.86, el: 0.22, dist: 23 },
      idealTod: 0.87,
    },
    {
      id: 'chess', era: '80年代', title: '梧桐树下象棋对弈',
      sub: '邮电局旁楚河汉界你来我往，三位大爷俯身观棋频频点头',
      cam: { x: 70.6, y: 1.6, z: -17.3, az: 0.18, el: 0.29, dist: 16 },
      idealTod: null,
    },
    {
      id: 'drone', era: '当代', title: '江畔弹唱与夜空无人机',
      sub: '白日滨水放风筝听民谣，入夜 36 机编队变幻飞虹与荷花',
      cam: { x: 158, y: 15.5, z: -6.0, az: -0.14, el: 0.10, dist: 76 },
      idealTod: 0.90,
    },
    {
      id: 'expo', era: '当代 · 全家福', title: '鸟巢大裤衩 · 复兴号与烟花',
      sub: '上海中心螺旋塔、央视总部大裤衩与鸟巢体育场同框，复兴号高铁穿行烟花夜空',
      cam: { x: 320.0, y: 22.0, z: -16.0, az: -0.14, el: 0.18, dist: 132 },
      idealTod: 0.90,
    },
    {
      id: 'ultraman', era: '当代 · 特摄', title: '东方明珠 · 奥特曼激战怪兽',
      sub: '熔岩吐息对决奥特光盾，奥特飞踢重拳顿帧，红灯急闪释放十字斯派修姆光线！',
      cam: { x: 205.0, y: 15.0, z: -4.0, az: -0.14, el: 0.13, dist: 84 },
      idealTod: 0.89,
    },
    {
      id: 'cyber2099', era: '赛博 · 2099', title: '赛博天穹塔 · 全息锦鲤与浮空车流',
      sub: '穿过 2099 霓虹光门，双尾全息巨鲤凌空游弋量子光桥，浮空飞车穿梭全息飞檐巨塔',
      cam: { x: 468.0, y: 20.0, z: -10.0, az: -0.18, el: 0.19, dist: 148 },
      idealTod: 0.92,
    },
  ];

  return {
    STORY_VIGNETTES,
    update(t, dt, ctx) {
      for (const fn of updaters) fn(t, dt, ctx);
    },
  };
}
