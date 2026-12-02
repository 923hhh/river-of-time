/* 《清明上河图 · 千年汴河长卷》—— 全卷高能奇观、时代列车、互动烟花与八大寻宝彩蛋引擎
 *   1. 北宋：汴河双龙舟竞渡 + 孙羊正店上元非遗「打铁花」金色流星雨
 *   2. 民国：大光明戏院暗夜风衣特工屋顶追逐 + 复古爵士探照灯光柱
 *   3. 80年代：绿皮内燃火车高架鸣笛穿城 + 人民百货街头大砖头霹雳舞斗舞
 *   4. 当代：CR400AF 复兴号高铁高架飞驰 + 东方明珠江畔大型烟花秀（支持玩家点击夜空任意燃放！）
 *   5. 寻宝集印：横跨四代的 8 枚隐藏 3D 趣味彩蛋（可点击收集，集齐解锁「千年大藏家」金印）
 */
import * as THREE from 'three';
import { mat, matTex, rr, LANTERN_MATS } from './materials.js';

export function buildSpectacles({ scene, GROUND_Y, soundscape }) {
  const updaters = [];
  const eggHitMeshes = [];

  // 共用柔和发光粒子贴图（供打铁花与高空烟花复用）
  const sparkTex = (() => {
    const c = document.createElement('canvas'); c.width = 32; c.height = 32;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(16, 16, 1, 16, 16, 15);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,244,200,0.85)');
    gr.addColorStop(1, 'rgba(255,180,80,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  /* ============================================================================
   *  1. 北宋 · 汴河双龙舟竞渡（x = -212 .. -149，避让大漕船与码头零穿模）
   * ============================================================================ */
  {
    function makeDragonBoat(hullCol, trimCol) {
      const boat = new THREE.Group();
      const hullM = mat(hullCol, { roughness: 0.65 });
      const goldM = mat('#deb04e', { roughness: 0.34, metalness: 0.6 });
      const trimM = mat(trimCol, { roughness: 0.72 });
      const skinM = mat('#e7c4a0', { roughness: 0.85 });

      // 细长流线龙舟船体
      const hull = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.45, 1.05), hullM);
      hull.position.y = 0.22; hull.castShadow = true; boat.add(hull);
      // 高昂雕金龙头与翘起龙尾
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.35, 8), goldM);
      neck.position.set(4.35, 0.78, 0); neck.rotation.z = -0.45; boat.add(neck);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 0.52), goldM);
      head.position.set(4.78, 1.32, 0); boat.add(head);
      for (const sz of [-0.18, 0.18]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.42, 5), trimM);
        horn.position.set(4.65, 1.68, sz); horn.rotation.z = 0.35; boat.add(horn);
      }
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.65, 6), goldM);
      tail.position.set(-4.45, 0.85, 0); tail.rotation.z = 0.62; boat.add(tail);

      // 船头朱漆大鼓与敲鼓壮汉
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.42, 10), mat('#a8261c'));
      drum.rotation.z = Math.PI / 2; drum.position.set(2.9, 0.72, 0); boat.add(drum);
      const drummer = new THREE.Group(); drummer.position.set(2.2, 0.45, 0);
      drummer.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.72, 8), trimM));
      const dh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), skinM);
      dh.position.y = 0.5; drummer.add(dh);
      boat.add(drummer);

      // 6 对（12 支）齐划桨手与木桨
      const oars = [];
      const oarM = mat('#8d6840');
      for (let i = 0; i < 6; i++) {
        const px = 1.2 - i * 0.88;
        for (const sz of [-1, 1]) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.56, 6), trimM);
          p.position.set(px, 0.65, sz * 0.28); boat.add(p);
          const ph = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 5), skinM);
          ph.position.set(px, 1.02, sz * 0.28); boat.add(ph);
          const oar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.15, 0.12), oarM);
          oar.position.set(px, 0.42, sz * 0.58);
          oar.rotation.x = sz * 0.52;
          boat.add(oar);
          oars.push({ mesh: oar, sz, idx: i });
        }
      }
      // 船尾白色分水尾波
      const wake = new THREE.Mesh(
        new THREE.PlaneGeometry(3.8, 1.4),
        new THREE.MeshBasicMaterial({ color: '#e6f4f8', transparent: true, opacity: 0.42, depthWrite: false })
      );
      wake.rotation.x = -Math.PI / 2; wake.position.set(-5.8, 0.04, 0); boat.add(wake);
      boat.userData = { oars, drummer };
      return boat;
    }

    const dbRed = makeDragonBoat('#9e291e', '#e8c468');
    dbRed.position.set(-192, 0.08, 3.6);
    scene.add(dbRed);

    const dbJade = makeDragonBoat('#286356', '#f2e4c4');
    dbJade.position.set(-198, 0.08, -2.2);
    scene.add(dbJade);

    const boats = [
      { m: dbRed, x: -194, z: 3.7, speed: 3.1, ph: 0 },
      { m: dbJade, x: -200, z: -2.0, speed: 3.25, ph: 1.4 },
    ];
    updaters.push((t, dt) => {
      for (const b of boats) {
        b.x += (b.speed + Math.sin(t * 1.4 + b.ph) * 0.45) * dt;
        if (b.x > -154) b.x = -212;
        b.m.position.set(b.x, 0.08 + Math.sin(t * 4.5 + b.ph) * 0.04, b.z);
        b.m.userData.drummer.rotation.x = Math.sin(t * 8.5 + b.ph) * 0.22;
        for (const o of b.m.userData.oars) {
          o.mesh.rotation.z = Math.sin(t * 6.5 + b.ph) * 0.62;
        }
      }
    });
  }

  /* ============================================================================
   *  2. 北宋 · 孙羊正店上元非遗「打铁花」（夜色降临后每 3.4 秒腾空金色流星雨！）
   * ============================================================================ */
  {
    const ironRoot = new THREE.Group();
    ironRoot.position.set(-109.5, GROUND_Y, -9.6);
    scene.add(ironRoot);

    // 两位打铁花匠人与炽红火炉
    const furnace = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.72, 10), mat('#3a3632'));
    furnace.position.set(0, 0.36, 0); ironRoot.add(furnace);
    const lavaM = new THREE.MeshStandardMaterial({ color: '#ff8a24', emissive: new THREE.Color('#ff5510'), emissiveIntensity: 0.4 });
    LANTERN_MATS.push(lavaM);
    const coals = new THREE.Mesh(new THREE.CircleGeometry(0.42, 10), lavaM);
    coals.rotation.x = -Math.PI / 2; coals.position.y = 0.73; ironRoot.add(coals);

    // 140 颗炽金打铁花抛物线粒子
    const N = 140;
    const pos = new Float32Array(N * 3);
    const vel = [];
    for (let i = 0; i < N; i++) {
      const ang = (i / N) * Math.PI * 2 + rr(-0.2, 0.2);
      const spd = rr(2.8, 7.6);
      vel.push({
        vx: Math.cos(ang) * spd,
        vy: rr(7.8, 13.8),
        vz: Math.sin(ang) * spd * 0.65 + 2.2, // 略向汴河水面方向盛开瀑布
        delay: rr(0, 0.35),
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.58, map: sparkTex, color: '#ffcc58', transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const pts = new THREE.Points(geo, pMat);
    ironRoot.add(pts);

    const ironLight = new THREE.PointLight('#ff9a2e', 0, 26, 1.5);
    ironLight.position.set(0, 5.5, 1.5); ironRoot.add(ironLight);

    updaters.push((t, dt, ctx) => {
      const show = ctx.night > 0.28;
      pts.visible = show;
      if (!show) { ironLight.intensity = 0; return; }
      const cyc = t % 3.4;
      const arr = geo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        const v = vel[i];
        const age = Math.max(0, cyc - v.delay);
        if (age <= 0 || age > 2.6) {
          arr[i * 3] = 0; arr[i * 3 + 1] = -99; arr[i * 3 + 2] = 0;
        } else {
          arr[i * 3] = v.vx * age * 0.85;
          arr[i * 3 + 1] = Math.max(0.05, 1.2 + v.vy * age - 4.9 * age * age);
          arr[i * 3 + 2] = v.vz * age * 0.85;
        }
      }
      geo.attributes.position.needsUpdate = true;
      const flash = Math.sin(Math.min(1, cyc / 2.4) * Math.PI);
      pMat.opacity = flash * 0.95 * Math.min(1, (ctx.night - 0.25) * 3.0);
      ironLight.intensity = flash * 26 * ctx.night;
    });
  }

  /* ============================================================================
   *  3. 民国 · 大光明戏院暗夜风衣特工屋顶追逐 + 复古爵士探照灯
   * ============================================================================ */
  {
    const noirRoot = new THREE.Group();
    noirRoot.position.set(-69.0, GROUND_Y + 9.6, -21.8);
    scene.add(noirRoot);

    function makeAgent(coatCol, hatCol) {
      const g = new THREE.Group();
      const coatM = mat(coatCol, { roughness: 0.78 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 1.15, 8), coatM);
      body.position.y = 0.82; body.castShadow = true; g.add(body);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mat('#e5c4a2'));
      hd.position.y = 1.52; g.add(hd);
      // 经典民国宽檐礼帽（Fedora）
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 10), mat(hatCol));
      brim.position.y = 1.62; g.add(brim);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 8), mat(hatCol));
      top.position.y = 1.7; g.add(top);
      // 随风猎猎的风衣下摆
      const cape = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.04), coatM);
      cape.position.set(0, 0.75, -0.22); cape.rotation.x = 0.55; g.add(cape);
      g.userData.cape = cape;
      return g;
    }

    const thief = makeAgent('#25272d', '#1c1d22');
    const detective = makeAgent('#8a7254', '#4d3e2c');
    noirRoot.add(thief, detective);

    // 大光明戏院屋顶两道扫过夜空的复古爵士探照灯光柱
    const beamM = new THREE.MeshBasicMaterial({
      color: '#ffe8a8', transparent: true, opacity: 0, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const searchlights = [];
    for (const sx of [-9.5, -4.5]) {
      const piv = new THREE.Group();
      piv.position.set(sx, 2.2, 0.5);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 26, 12, 1, true), beamM);
      cone.position.y = 13; cone.rotation.x = Math.PI;
      piv.add(cone);
      noirRoot.add(piv);
      searchlights.push(piv);
    }

    updaters.push((t, dt, ctx) => {
      // 两名特工在戏院与永安绸缎庄屋顶之间往返冲刺、凌空飞越巷隙！
      const u = (t * 0.26) % 2;
      const dir = u < 1 ? 1 : -1;
      const prog = u < 1 ? u : 2 - u;
      const tx = -8.5 + prog * 16.5;
      const dx = tx - dir * 3.2;
      const jumpH = (x) => (Math.abs(x + 0.5) < 2.4) ? Math.cos(((x + 0.5) / 2.4) * Math.PI * 0.5) * 2.1 : 0;
      thief.position.set(tx, jumpH(tx), 0);
      thief.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      thief.rotation.x = 0.18;
      detective.position.set(dx, jumpH(dx), 0.15);
      detective.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      detective.rotation.x = 0.16;

      // 夜间开启复古爵士探照灯摇曳扫射
      const nl = Math.max(0, (ctx.night - 0.25) / 0.5);
      beamM.opacity = nl * 0.16;
      searchlights[0].rotation.z = Math.sin(t * 0.7) * 0.48;
      searchlights[1].rotation.z = -Math.cos(t * 0.58) * 0.45;
    });
  }

  /* ============================================================================
   *  4. 八十年代 · 高架绿皮内燃火车穿城 + 人民百货街头霹雳舞斗舞
   * ============================================================================ */
  {
    // A. 80年代高架混凝土铁道桥（x = 12 .. 108, z = -43.5, y = 4.6m，巧妙穿行于后排建筑之间零穿模！）
    const trackZ = -43.5, trackY = GROUND_Y + 6.4;
    const concM = mat('#bcb8ae', { roughness: 0.88 });
    const railM = mat('#4e5256', { metalness: 0.6, roughness: 0.45 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(98, 0.55, 3.6), concM);
    deck.position.set(60, trackY, trackZ); deck.castShadow = deck.receiveShadow = true; scene.add(deck);
    for (let x = 16; x <= 104; x += 11) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 6.4, 2.6), concM);
      pier.position.set(x, GROUND_Y + 3.2, trackZ); pier.castShadow = true; scene.add(pier);
    }
    for (const rz of [-0.65, 0.65]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(98, 0.1, 0.12), railM);
      r.position.set(60, trackY + 0.32, trackZ + rz); scene.add(r);
    }

    // 标志性「东风绿皮火车」（墨绿车厢 + 嫩黄腰线 + 暖光方窗 + 蒸汽白烟！）
    const train = new THREE.Group();
    train.position.set(22, trackY + 0.38, trackZ);
    scene.add(train);
    const greenM = mat('#275b3e', { roughness: 0.52 });
    const yellowM = mat('#e4c04b', { roughness: 0.5 });
    const roofM = mat('#666a6e', { roughness: 0.72 });
    const redStarM = mat('#c22b22');
    const winLitM = new THREE.MeshStandardMaterial({ color: '#fff0c4', emissive: new THREE.Color('#ffbf62'), emissiveIntensity: 0.45 });
    LANTERN_MATS.push(winLitM);

    // 东风型内燃机车头
    const loco = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.65, 2.2), greenM);
    loco.position.set(0, 1.5, 0); loco.castShadow = true; train.add(loco);
    const lStripe = new THREE.Mesh(new THREE.BoxGeometry(7.26, 0.32, 2.24), yellowM);
    lStripe.position.set(0, 1.05, 0); train.add(lStripe);
    const lRoof = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.35, 2.0), roofM);
    lRoof.position.set(0, 2.95, 0); train.add(lRoof);
    const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 0.9), redStarM);
    emblem.position.set(3.62, 1.25, 0); train.add(emblem);
    const headLight = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 8), winLitM);
    headLight.rotation.z = Math.PI / 2; headLight.position.set(3.62, 2.2, 0); train.add(headLight);

    // 4 节绿皮硬座车厢
    for (let c = 1; c <= 4; c++) {
      const cx = -c * 7.6;
      const car = new THREE.Mesh(new THREE.BoxGeometry(7.1, 2.55, 2.15), greenM);
      car.position.set(cx, 1.48, 0); car.castShadow = true; train.add(car);
      const st = new THREE.Mesh(new THREE.BoxGeometry(7.16, 0.28, 2.18), yellowM);
      st.position.set(cx, 1.08, 0); train.add(st);
      const rf = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.26, 1.98), roofM);
      rf.position.set(cx, 2.86, 0); train.add(rf);
      for (let w = -2; w <= 2; w++) {
        for (const sz of [-1.09, 1.09]) {
          const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.65), winLitM);
          wn.position.set(cx + w * 1.22, 1.75, sz);
          if (sz < 0) wn.rotation.y = Math.PI;
          train.add(wn);
        }
      }
    }
    // 飘散白汽团
    const puffs = [];
    const puffM = new THREE.MeshBasicMaterial({ color: '#f0efe9', transparent: true, opacity: 0.55 });
    for (let i = 0; i < 6; i++) {
      const pf = new THREE.Mesh(new THREE.SphereGeometry(0.45, 7, 6), puffM);
      train.add(pf);
      puffs.push({ m: pf, ph: i / 6 });
    }

    // B. 人民百货旁街头霹雳舞斗舞（x = 47.0, z = -17.3 人行道广场）
    const danceRoot = new THREE.Group();
    danceRoot.position.set(47.0, GROUND_Y + 0.14, -17.3);
    scene.add(danceRoot);
    // 80年代大砖头双卡录音机
    const boombox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.36, 0.24), mat('#2d3034'));
    boombox.position.set(0, 0.18, -0.75); danceRoot.add(boombox);
    for (const sx of [-0.22, 0.22]) {
      const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 8), mat('#989ea4'));
      spk.rotation.x = Math.PI / 2; spk.position.set(sx, 0.18, -0.62); danceRoot.add(spk);
    }
    // 中央炫技霹雳舞者（喇叭裤 + 蛤蟆镜 + 旋转风车动作）
    const bboy = new THREE.Group();
    const bTop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.56, 8), mat('#d94b38'));
    bTop.position.y = 0.92; bboy.add(bTop);
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mat('#e7c3a0'));
    bHead.position.y = 1.32; bboy.add(bHead);
    for (const sx of [-0.12, 0.12]) {
      const pant = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, 0.68, 7), mat('#2f4c70'));
      pant.position.set(sx, 0.34, 0); bboy.add(pant);
    }
    const bArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.56, 6), mat('#d94b38'));
    bArmL.position.set(-0.28, 1.05, 0); bArmL.rotation.z = 0.85; bboy.add(bArmL);
    const bArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.56, 6), mat('#d94b38'));
    bArmR.position.set(0.28, 1.05, 0); bArmR.rotation.z = -0.85; bboy.add(bArmR);
    danceRoot.add(bboy);
    // 3 位围观拍手打节拍的复古青年
    const crowd80 = [];
    for (const [cx, cz, col] of [[-1.35, -0.25, '#3b6a8c'], [1.35, -0.25, '#c9963e'], [0.8, 0.95, '#4c7a5c']]) {
      const ch = new THREE.Group(); ch.position.set(cx, 0, cz);
      ch.rotation.y = Math.atan2(-cx, -cz);
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.12, 8), mat(col));
      bd.position.y = 0.56; ch.add(bd);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mat('#e7c3a0'));
      hd.position.y = 1.24; ch.add(hd);
      danceRoot.add(ch); crowd80.push(ch);
    }

    let trainX = 24;
    updaters.push((t, dt) => {
      trainX += dt * 11.5;
      if (trainX > 106) trainX = 18;
      train.position.x = trainX;
      for (const pf of puffs) {
        const u = (t * 0.9 + pf.ph) % 1;
        pf.m.position.set(1.6 - u * 4.2, 3.25 + u * 2.6, Math.sin(u * 5) * 0.25);
        pf.m.scale.setScalar(0.55 + u * 1.65);
      }
      // 霹雳舞律动：交替太空步摇摆与定格托马斯旋转！
      const cy = t % 6.0;
      if (cy < 3.5) {
        bboy.position.y = Math.abs(Math.sin(t * 7.2)) * 0.14;
        bboy.rotation.set(0, Math.sin(t * 3.6) * 0.65, Math.sin(t * 7.2) * 0.16);
      } else {
        // 招牌托马斯 / 风车旋转定格！
        const sp = (cy - 3.5) / 2.5;
        bboy.position.y = 0.35 + Math.sin(sp * Math.PI) * 0.25;
        bboy.rotation.set(0.65 * Math.sin(sp * Math.PI), t * 9.5, 0);
      }
      crowd80.forEach((c, idx) => { c.position.y = Math.max(0, Math.sin(t * 6.8 + idx)) * 0.08; });
    });
  }

  /* ============================================================================
   *  5. 当代 · CR400AF 复兴号高铁高架飞驰（x = 112 .. 366, z = -49.8, y = 13.8m）
   * ============================================================================ */
  {
    const hsrZ = -49.8, hsrY = GROUND_Y + 13.6;
    const viaM = mat('#e4e6e8', { roughness: 0.62 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(256, 0.85, 4.2), viaM);
    deck.position.set(239, hsrY, hsrZ); deck.castShadow = true; scene.add(deck);
    for (let x = 118; x <= 360; x += 22) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 13.6, 2.2), viaM);
      p.position.set(x, GROUND_Y + 6.8, hsrZ); scene.add(p);
    }

    // 银红流线型「复兴号」5 节高速动车组
    const hsr = new THREE.Group();
    hsr.position.set(130, hsrY + 0.55, hsrZ);
    scene.add(hsr);
    const silverM = mat('#edf2f6', { roughness: 0.24, metalness: 0.52 });
    const redBandM = mat('#c82824', { roughness: 0.32, metalness: 0.3 });
    const glassBandM = mat('#1d2c3a', { roughness: 0.16, metalness: 0.65 });
    const ledWhiteM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const ledRedM = new THREE.MeshBasicMaterial({ color: '#ff2b36' });

    for (let i = 0; i < 5; i++) {
      const cx = -i * 9.8;
      const car = new THREE.Mesh(new THREE.BoxGeometry(9.3, 2.15, 2.2), silverM);
      car.position.set(cx, 1.15, 0); car.castShadow = true; hsr.add(car);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(9.34, 0.32, 2.24), redBandM);
      stripe.position.set(cx, 0.72, 0); hsr.add(stripe);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.55, 2.23), glassBandM);
      winBand.position.set(cx, 1.48, 0); hsr.add(winBand);
    }
    // 流线型子弹车头与车尾
    const noseF = new THREE.Mesh(new THREE.ConeGeometry(1.25, 3.8, 12), silverM);
    noseF.rotation.z = -Math.PI / 2; noseF.scale.set(0.88, 1, 0.88);
    noseF.position.set(6.45, 0.95, 0); hsr.add(noseF);
    const noseB = new THREE.Mesh(new THREE.ConeGeometry(1.25, 3.8, 12), silverM);
    noseB.rotation.z = Math.PI / 2; noseB.scale.set(0.88, 1, 0.88);
    noseB.position.set(-4 * 9.8 - 6.45, 0.95, 0); hsr.add(noseB);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), ledWhiteM);
    hl.position.set(7.9, 0.88, 0); hsr.add(hl);
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), ledRedM);
    tl.position.set(-4 * 9.8 - 7.9, 0.88, 0); hsr.add(tl);

    let hsrX = 128;
    updaters.push((t, dt) => {
      hsrX += dt * 34.0;
      if (hsrX > 362) hsrX = 114;
      hsr.position.x = hsrX;
    });
  }

  /* ============================================================================
   *  6. 东方明珠江畔大型中式烟花秀 + 玩家点击夜空任意燃放烟花！
   * ============================================================================ */
  const fireworks = [];
  const FW_PALETTES = [
    ['#ff5864', '#ffd86b'], // 牡丹金红
    ['#5ee8ff', '#e4fbff'], // 星河冰蓝
    ['#ff68c4', '#ffe29c'], // 霓裳粉金
    ['#78ffa8', '#fff4a8'], // 翡翠流金
    ['#ffa642', '#fff0c4'], // 盛唐琉璃金
  ];
  function launchFirework(x, y, z, playAudio = false) {
    if (fireworks.length > 9) {
      const old = fireworks.shift();
      scene.remove(old.pts); old.geo.dispose(); old.mat.dispose();
    }
    const pal = FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)];
    const count = 88;
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const c1 = new THREE.Color(pal[0]), c2 = new THREE.Color(pal[1]);
    const vels = [];
    for (let i = 0; i < count; i++) {
      // 球面均匀绽放牡丹/柳絮烟花轨迹
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const rr1 = Math.sqrt(1 - u * u);
      const spd = rr(5.5, 13.5);
      vels.push({ vx: rr1 * Math.cos(th) * spd, vy: u * spd, vz: rr1 * Math.sin(th) * spd });
      const cc = i % 3 === 0 ? c2 : c1;
      cols[i * 3] = cc.r; cols[i * 3 + 1] = cc.g; cols[i * 3 + 2] = cc.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const fm = new THREE.PointsMaterial({
      size: 1.45, map: sparkTex, vertexColors: true, transparent: true, opacity: 1.0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const pts = new THREE.Points(geo, fm);
    pts.position.set(x, y, z);
    scene.add(pts);
    fireworks.push({ pts, geo, mat: fm, vels, age: 0, life: 2.8 });
    if (playAudio && soundscape?.playFireworkSfx) soundscape.playFireworkSfx();
  }

  let autoFwTimer = 1.6;
  updaters.push((t, dt, ctx) => {
    // 夜间自动在东方明珠 / 中国尊 / 广州塔 / 鸟巢上空绽放节庆烟花秀！
    if (ctx.night > 0.36 && ctx.weather !== 'rain') {
      autoFwTimer -= dt;
      if (autoFwTimer <= 0) {
        autoFwTimer = 2.6 + Math.random() * 1.8;
        launchFirework(rr(185, 335), rr(42, 72), rr(-32, -8), false);
      }
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.age += dt;
      if (f.age >= f.life) {
        scene.remove(f.pts); f.geo.dispose(); f.mat.dispose(); fireworks.splice(i, 1); continue;
      }
      const a = f.geo.attributes.position.array;
      const drag = Math.exp(-f.age * 1.15);
      for (let k = 0; k < f.vels.length; k++) {
        const v = f.vels[k];
        a[k * 3]     += v.vx * drag * dt;
        a[k * 3 + 1] += (v.vy * drag - 3.8 * f.age * 0.45) * dt;
        a[k * 3 + 2] += v.vz * drag * dt;
      }
      f.geo.attributes.position.needsUpdate = true;
      const prog = f.age / f.life;
      f.mat.opacity = prog < 0.72 ? 1.0 : Math.max(0, (1 - prog) / 0.28);
      f.mat.size = 1.45 * (1 - prog * 0.4);
    }
  });

  /* ============================================================================
   *  7. 「千年寻宝 · 8 枚隐藏彩蛋集印」小游戏（横跨四代，可点击收集解锁大藏家金印！）
   * ============================================================================ */
  const TREASURE_EGGS = [
    { id: 'egg_delivery', era: '北宋', name: '汴京急送外卖小哥', hint: '十千脚店与虹桥之间的临水石道上，背着明黄竹箱的神秘快件员', p: [-153.5, GROUND_Y, -13.0] },
    { id: 'egg_cat',      era: '北宋', name: '偷吃烧鸡的大橘猫', hint: '王家罗锦铺檐下，一只捧着金黄烧鸡的大橘胖猫', p: [-121.5, GROUND_Y, -17.4] },
    { id: 'egg_selfie',   era: '民国', name: '拿手机自拍穿越者', hint: '永安绸缎庄门口，穿卫衣举着发光手机自拍的时空旅人', p: [-62.0, GROUND_Y, -16.4] },
    { id: 'egg_gramo',    era: '民国', name: '黄铜大喇叭留声机', hint: '同仁堂老药铺外，正在转黑胶唱片的鎏金大喇叭留声机', p: [-24.0, GROUND_Y, -16.6] },
    { id: 'egg_fc',       era: '80年代', name: '小霸王红白游戏机摊', hint: '人民百货门前，闪着像素画面的红白游戏机与小彩电', p: [58.0, GROUND_Y, -17.5] },
    { id: 'egg_soda',     era: '80年代', name: '橘子汽水冰棍箱', hint: '红砖邮电局旁，装满冰棍与北冰洋橘子汽水的白木箱', p: [77.5, GROUND_Y, -17.2] },
    { id: 'egg_panda',    era: '当代', name: '滨江打卡大熊猫', hint: '东方明珠东侧滨江步道上，招手合影的国宝大熊猫雕塑', p: [248.0, GROUND_Y, -8.9] },
    { id: 'egg_astro',    era: '当代', name: '漫步鸟巢的宇航员', hint: '鸟巢体育场与大裤衩前的广场上，身着飞天宇航服的航天员', p: [324.0, GROUND_Y, -17.5] },
  ];

  const eggRings = [];
  function buildEasterEggMesh(egg) {
    const g = new THREE.Group();
    g.position.set(egg.p[0], egg.p[1], egg.p[2]);

    // 底部柔和金色寻宝光圈（收集后会转为朱砂印色）
    const ringM = new THREE.MeshBasicMaterial({
      color: '#ffd65c', transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.84, 20), ringM);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05;
    g.add(ring);
    eggRings.push({ id: egg.id, mesh: ring, mat: ringM, found: false });

    // 透明碰撞点击大盒（让用户轻松点中彩蛋）
    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 2.2, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 1.1;
    hit.userData.eggId = egg.id;
    g.add(hit);
    eggHitMeshes.push(hit);

    if (egg.id === 'egg_delivery') {
      // 明黄外卖箱 + 戴袋鼠耳头盔的宋代骑手
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.15, 8), mat('#f5c024'));
      bd.position.y = 0.58; g.add(bd);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat('#e7c3a0'));
      hd.position.y = 1.32; g.add(hd);
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), mat('#f5c024'));
      helm.position.y = 1.35; g.add(helm);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.44), mat('#ffca18'));
      box.position.set(0, 0.95, -0.34); g.add(box);
    } else if (egg.id === 'egg_cat') {
      // 胖乎乎大橘猫 + 金黄烧鸡腿
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), mat('#e8933c'));
      body.scale.set(1.15, 0.85, 1.35); body.position.y = 0.32; g.add(body);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mat('#f0a24c'));
      hd.position.set(0, 0.56, 0.34); g.add(hd);
      for (const sx of [-0.14, 0.14]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), mat('#d67c28'));
        ear.position.set(sx, 0.78, 0.34); g.add(ear);
      }
      const chicken = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mat('#b85c1e'));
      chicken.position.set(0, 0.16, 0.66); g.add(chicken);
    } else if (egg.id === 'egg_selfie') {
      // 穿天蓝连帽卫衣举着发光手机自拍的现代穿越者
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.18, 8), mat('#3a98d4'));
      bd.position.y = 0.6; g.add(bd);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mat('#e8c6a4'));
      hd.position.y = 1.32; g.add(hd);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 6), mat('#3a98d4'));
      arm.position.set(0.22, 1.25, 0.32); arm.rotation.x = 1.15; g.add(arm);
      const phone = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.03), new THREE.MeshBasicMaterial({ color: '#8ef0ff' }));
      phone.position.set(0.24, 1.48, 0.56); g.add(phone);
    } else if (egg.id === 'egg_gramo') {
      // 民国黄铜大喇叭留声机
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.45, 0.62), mat('#5c3318'));
      box.position.y = 0.24; g.add(box);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 14), mat('#18181a'));
      disc.position.y = 0.49; g.add(disc);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.78, 14, 1, true), mat('#deb048', { metalness: 0.75, roughness: 0.25, side: THREE.DoubleSide }));
      horn.rotation.x = -1.05; horn.position.set(0, 0.92, 0.15); g.add(horn);
    } else if (egg.id === 'egg_fc') {
      // 80年代小霸王红白机与发光小彩电
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.72), mat('#7a5534'));
      table.position.y = 0.31; g.add(table);
      const tv = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.44), mat('#383a3e'));
      tv.position.set(0, 0.86, -0.05); g.add(tv);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.34), new THREE.MeshBasicMaterial({ color: '#68e2ff' }));
      scr.position.set(0, 0.86, 0.18); g.add(scr);
      const fc = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.22), mat('#f2ece0'));
      fc.position.set(0, 0.66, 0.24); g.add(fc);
      const fcRed = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.04, 0.1), mat('#b8251e'));
      fcRed.position.set(0, 0.68, 0.29); g.add(fcRed);
    } else if (egg.id === 'egg_soda') {
      // 80年代木制冰棍箱 + 橘子汽水玻璃瓶
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.68, 0.58), mat('#ebe6d8'));
      box.position.y = 0.34; g.add(box);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.62), mat('#3d7a58'));
      lid.position.y = 0.7; g.add(lid);
      for (const sx of [-0.22, 0, 0.22]) {
        const btl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.32, 8), mat('#ff8a24', { roughness: 0.2 }));
        btl.position.set(sx, 0.9, 0); g.add(btl);
      }
    } else if (egg.id === 'egg_panda') {
      // 当代滨江可爱国宝大熊猫雕塑（高 ~2.2m，黑白分明）
      const whiteM = mat('#f5f3ee', { roughness: 0.72 });
      const blackM = mat('#1d1e22', { roughness: 0.78 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), whiteM);
      body.scale.set(1.05, 1.15, 0.95); body.position.y = 0.85; body.castShadow = true; g.add(body);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.36, 14), blackM);
      band.position.y = 1.2; g.add(band);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 12), whiteM);
      head.position.y = 1.78; head.castShadow = true; g.add(head);
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), blackM);
        ear.position.set(sx * 0.42, 2.18, 0); g.add(ear);
        const eyeP = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), blackM);
        eyeP.position.set(sx * 0.2, 1.84, 0.44); g.add(eyeP);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.68, 8), blackM);
        arm.position.set(sx * 0.68, sx > 0 ? 1.48 : 1.15, 0.12);
        arm.rotation.z = sx > 0 ? -2.2 : 0.45; g.add(arm);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.55, 8), blackM);
        leg.position.set(sx * 0.34, 0.28, 0.15); g.add(leg);
      }
    } else if (egg.id === 'egg_astro') {
      // 当代飞天宇航员雕塑（银白航天服 + 鎏金头盔面罩）
      const suitM = mat('#eef2f6', { roughness: 0.45, metalness: 0.2 });
      const visorM = mat('#e6b448', { roughness: 0.15, metalness: 0.88 });
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.88, 0.32), suitM);
      pack.position.set(0, 1.32, -0.34); g.add(pack);
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.92, 10), suitM);
      torso.position.y = 1.28; torso.castShadow = true; g.add(torso);
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), suitM);
      helm.position.y = 1.98; g.add(helm);
      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), visorM);
      visor.position.set(0, 1.98, 0.14); g.add(visor);
      for (const sx of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.82, 8), suitM);
        leg.position.set(sx * 0.18, 0.42, 0); g.add(leg);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.68, 8), suitM);
        arm.position.set(sx * 0.42, sx > 0 ? 1.65 : 1.32, 0.08);
        arm.rotation.z = sx > 0 ? -2.3 : 0.35; g.add(arm);
      }
    }
    scene.add(g);
  }
  TREASURE_EGGS.forEach(buildEasterEggMesh);

  updaters.push((t) => {
    for (const er of eggRings) {
      if (er.found) {
        er.mesh.scale.setScalar(1.05);
        er.mat.color.set('#b83226');
        er.mat.opacity = 0.35;
      } else {
        er.mesh.scale.setScalar(0.92 + Math.sin(t * 3.4) * 0.14);
        er.mat.opacity = 0.52 + Math.sin(t * 3.4) * 0.24;
      }
    }
  });

  function markEggFound(eggId) {
    const r = eggRings.find(x => x.id === eggId);
    if (r) r.found = true;
  }

  return {
    TREASURE_EGGS,
    eggHitMeshes,
    markEggFound,
    launchFirework,
    update(t, dt, ctx) {
      for (const fn of updaters) fn(t, dt, ctx);
    },
  };
}
