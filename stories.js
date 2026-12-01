/* 《清明上河图 · 千年汴河》—— 四代八景「画中戏」微剧情动画模块
 * 北宋：虹桥抛缆救援 / 临水茶坊评书与柳荫垂钓 / 孙羊正店勾栏杂耍
 * 民国：外滩钟楼报时与白鸽绕飞 / 骑楼镁光灯留影与报童奔跑
 * 80s：露天胶片电影放映场 / 梧桐树下象棋对弈
 * 当代：江畔吉他弹唱、滨水风筝与夜空无人机光影编队
 */
import * as THREE from 'three';
import { PAL, mat, rnd, rr } from './materials.js';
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

  /* ───────── 供「画中戏」直达面板调用的 8 处微剧情近景书签 ───────── */
  const STORY_VIGNETTES = [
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
      id: 'cinema', era: '80年代', title: '露天胶片电影放映场',
      sub: '双盘放映机投射暖白光柱，黑白老电影伴街坊摇扇乘凉',
      cam: { x: 50.5, y: 2.3, z: 22.6, az: 2.86, el: 0.22, dist: 23 },
      idealTod: 0.87, // 自动入夜看放映光束最震撼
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
      idealTod: 0.90, // 自动入夜看无人机编队+江面倒影
    },
  ];

  return {
    STORY_VIGNETTES,
    update(t, dt, ctx) {
      for (const fn of updaters) fn(t, dt, ctx);
    },
  };
}
