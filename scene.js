/* 《清明上河图 · 千年汴河时间长卷》三维微缩界画主引擎
 * 四代无缝连贯时间长河（420m）：
 *   壹·北宋宣和 (-200..-92) → 贰·清末民国 (-90..+10) → 叁·八十年代 (+12..+108) → 肆·当代滨水 (+110..+208)
 */
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import {
  PAL, rnd, rr, pick, mat, matTex,
  LANTERN_MATS, LANTERN_HALOS, WINDOW_MATS, NIGHT_GLOW_POOLS, SNOW_UNIFORM, attachSnowHook,
  makeStreetLamp, makeLotusLantern, makeSkyLantern, makeGroundLightPool,
  createBianRiver, createTyndallRays, createSkyAndMountains, createShanshuiClouds, ScrollGradeShader,
} from './materials.js';
import {
  BRIDGE_CFG, bridgeArcY, buildRainbowBridge,
  buildSongShop, buildSongPaifang, buildSunYangZhengDian, buildWatersideTeaHouse,
  buildCountryCottage, buildCityGateTower,
  buildHeroShip, buildRiverBoat,
  buildSongPerson, animateSongPerson,
  buildWillowTree, buildSpringTree,
  buildStreetStall, buildOctagonalWell,
  buildCamel, buildOxCart, buildSedanChair,
} from './builders.js';
import {
  buildEraPerson,
  buildRepublicArcade, buildClockTowerBank, buildSteelTrussBridge, buildTram, buildRickshaw, buildVintageCar,
  build80sBuilding, build80sConcreteBridge, buildCyclist, buildRetroBus, build80sStreetProps,
  buildModernTower, buildWaterfrontPavilion, buildCableStayedBridge, buildModernCar,
  buildSteamFerry, buildModernCruiseBoat, buildModernYacht,
} from './eras.js';
import {
  buildArtDecoCinema, buildShikumenHouse, buildColonialVilla,
  build80sCinema, build80sRedBrickPost, build80sSawtoothFactory,
  buildTwistedSkyEyeTower, buildDiagridCrystalTower, buildCantileverTechTower,
  buildWaveArtMuseum, buildGlassSkyCube, buildModernGateway,
  buildOrientalPearlTower, buildCantonTower, buildChinaZunTower,
  buildChinaPavilion, buildWaterEggTheatre, buildSongPagoda, buildStarlightFootbridge,
  buildSongWaterPavilion, buildCCTVHeadquarters, buildBirdsNestStadium, buildShanghaiTower,
} from './architectures.js';
import { buildCyberpunkEra } from './cyberpunk.js';
import { buildMicroStories } from './stories.js';
import { buildSpectacles } from './spectacles.js';
import { createSoundscapeEngine } from './audio.js';
import { createExhibitionDirector } from './exhibition.js';

/* ───────── 渲染器与场景（24° 微缩界画长焦 + 高帧率调优） ───────── */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(1.25, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(PAL.silkSky);
scene.fog = new THREE.Fog(PAL.silkSky, 230, 680);

const camera = new THREE.PerspectiveCamera(24, window.innerWidth / window.innerHeight, 0.5, 1400);

const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
new RGBELoader().loadAsync('assets/hdri/sky_1k.hdr').then(hdr => {
  scene.environment = pmrem.fromEquirectangular(hdr).texture;
  scene.environmentIntensity = 0.38;
  hdr.dispose(); pmrem.dispose();
}).catch(() => {});

/* ───────── 灯光系统 ───────── */
const hemiLight = new THREE.HemisphereLight('#fff4de', '#8f846e', 0.92);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#ffefd0', 2.25);
sunLight.position.set(-42, 54, 34);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.radius = 2.4;
Object.assign(sunLight.shadow.camera, { left: -75, right: 75, top: 52, bottom: -52, near: 5, far: 260 });
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.04;
scene.add(sunLight, sunLight.target);

/* 四代夜间氛围点光（宋代暖金 / 民国琥珀 / 80s 暖白 / 当代冰蓝与暖金） */
const NIGHT_LIGHTS = [];
const nightLightSpecs = [
  [-142, 7.8, 0, '#ff9a42', 12], [-131, 4.0, 0.8, '#ff9a42', 11],
  [-108, 6.8, -16, '#ff923a', 20], [-92, 8.4, -14, '#ff9a42', 15],
  [-40, 6.8, 0, '#ffae54', 15], [-44, 8.2, -16, '#ffb560', 18],
  [60, 6.2, 0, '#ffe0a8', 14], [58, 7.6, -16, '#ffd28e', 16],
  [158, 7.2, 0, '#6ad8ff', 18], [174, 12.0, 22, '#ff6848', 18],
  [218, 24.0, -24, '#ff64aa', 24], [266, 22.0, -24, '#74d4ff', 22],
];
for (const [lx, ly, lz, col, base] of nightLightSpecs) {
  const pl = new THREE.PointLight(col, 0, 44, 1.45);
  pl.position.set(lx, ly, lz);
  pl.userData.base = base;
  scene.add(pl);
  NIGHT_LIGHTS.push(pl);
}

/* ───────── 连续天空、千里江山远岫、980m 五代实时倒影汴河与丁达尔体积光 ───────── */
const { skyDome, skyUniforms } = createSkyAndMountains(scene);
const shanshuiClouds = createShanshuiClouds(scene);
const { mesh: riverMesh, uniforms: waterU } = createBianRiver(980, 15.6);
riverMesh.position.x = 184;
scene.add(riverMesh);
const tyndall = createTyndallRays(scene);

// 实时建筑水面倒影渲染缓冲（512×288 隔帧交错更新 + 平面裁剪，画质无损、GPU 开销直降 75%）
const reflRT = new THREE.WebGLRenderTarget(512, 288, {
  minFilter: THREE.LinearFilter,
  magFilter: THREE.LinearFilter,
  colorSpace: THREE.SRGBColorSpace,
});
const reflCam = new THREE.PerspectiveCamera();
const reflTarget = new THREE.Vector3();
const waterClipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.04);

// 「千年时空之镜」异时空平行相机与离屏渲染目标（768×432 仅开启时与倒影奇偶交错渲染）
const lensRT = new THREE.WebGLRenderTarget(768, 432, {
  minFilter: THREE.LinearFilter,
  magFilter: THREE.LinearFilter,
  colorSpace: THREE.SRGBColorSpace,
});
const lensCam = new THREE.PerspectiveCamera();
const lensTarget = new THREE.Vector3();
let lensOn = false, lensRadNow = 0;
const lensUvTarget = new THREE.Vector2(0.5, 0.5);
const lensUvNow = new THREE.Vector2(0.5, 0.5);
let inkBloomAge = 10.0;
const BIAS_MATRIX = new THREE.Matrix4().set(
  0.5, 0, 0, 0.5,
  0, 0.5, 0, 0.5,
  0, 0, 0.5, 0.5,
  0, 0, 0, 1
);
waterU.uReflectMap.value = reflRT.texture;
waterU.uHasReflect.value = 1.0;

const GROUND_Y = BRIDGE_CFG.baseY; // 0.48

/* ───────── 连续地形与分时代特色路面（绝不割裂、无缝衔接） ───────── */
{
  const earthMat = matTex('earth', '#e2d5b8', [48, 10]);
  const songRoadM = matTex('flagstone', '#dfd3bc', [18, 3.2]);
  const repRoadM = matTex('cobble', '#cbc2b0', [22, 3.2]);
  const road80M = matTex('asphalt', '#8c8f92', [16, 2.5]);
  const modRoadM = matTex('asphalt', '#50555c', [16, 2.5]);
  const sidewalkM = mat('#d6cfc0', { roughness: 0.88 });
  const modWalkM = mat('#c8c5bc', { roughness: 0.82 });
  const modGroundM = mat('#c6cbd0', { roughness: 0.82 });
  const modWallM = mat('#b4bcc4', { roughness: 0.68, metalness: 0.14 });
  const bankMat = matTex('masonry', '#beb4a0', [36, 1]);
  const grassMat = mat('#899e6b', { roughness: 0.96 });
  const markM = mat('#eae6dc', { roughness: 0.8 });

  // 时代路面无缝羽化过渡带生成器（彻底消除时代边界的生硬直线拼缝！）
  function addTransitionApron(cx, z, w, d, colLeft, colRight, yOff = 0.023) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 16;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 128, 0);
    gr.addColorStop(0.0, 'rgba(0,0,0,0)');
    gr.addColorStop(0.28, colLeft);
    gr.addColorStop(0.50, colLeft);
    gr.addColorStop(0.50, colRight);
    gr.addColorStop(0.72, colRight);
    gr.addColorStop(1.0, 'rgba(0,0,0,0)');
    // 用平滑柔和双色渐变替代硬切
    g.clearRect(0, 0, 128, 16);
    const grSmooth = g.createLinearGradient(0, 0, 128, 0);
    grSmooth.addColorStop(0.00, colLeft + '00');
    grSmooth.addColorStop(0.32, colLeft + 'd8');
    grSmooth.addColorStop(0.68, colRight + 'd8');
    grSmooth.addColorStop(1.00, colRight + '00');
    g.fillStyle = grSmooth;
    g.fillRect(0, 0, 128, 16);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(cx, GROUND_Y + yOff, z);
    scene.add(mesh);
  }

  for (const sz of [-1, 1]) {
    // 历史段基底黄土大地 (-260 .. +110) — 不再向现代与赛博区渗漏古风黄土！
    const basePlane = new THREE.Mesh(new THREE.PlaneGeometry(370, 260), earthMat);
    basePlane.rotation.x = -Math.PI / 2;
    basePlane.position.set(-75, GROUND_Y, sz * 137.8);
    basePlane.receiveShadow = true;
    scene.add(basePlane);

    // 当代纯现代浅灰石材城市基底 (+110 .. +372)
    const modPlane = new THREE.Mesh(new THREE.PlaneGeometry(264, 260), modGroundM);
    modPlane.rotation.x = -Math.PI / 2;
    modPlane.position.set(241, GROUND_Y + 0.004, sz * 137.8);
    modPlane.receiveShadow = true;
    scene.add(modPlane);

    // 历史段条石驳岸 (-210 .. +110) + 当代清水混凝土花岗岩滨水驳岸 (+110 .. +372)
    const wall = new THREE.Mesh(new THREE.BoxGeometry(320, 1.0, 0.72), bankMat);
    wall.position.set(-50, GROUND_Y - 0.45, sz * 7.82);
    wall.castShadow = wall.receiveShadow = true;
    scene.add(wall);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(320, 0.14, 0.92), mat('#cbc1ad'));
    coping.position.set(-50, GROUND_Y + 0.05, sz * 7.86);
    coping.receiveShadow = true;
    scene.add(coping);

    const modWall = new THREE.Mesh(new THREE.BoxGeometry(262, 1.0, 0.76), modWallM);
    modWall.position.set(241, GROUND_Y - 0.45, sz * 7.82);
    modWall.castShadow = modWall.receiveShadow = true;
    scene.add(modWall);
    const modCoping = new THREE.Mesh(new THREE.BoxGeometry(262, 0.14, 0.96), mat('#dde2e6', { roughness: 0.55 }));
    modCoping.position.set(241, GROUND_Y + 0.05, sz * 7.86);
    modCoping.receiveShadow = true;
    scene.add(modCoping);

    // 1. 北宋青石御街 (-188 .. -90) + 郊野青草坡 (-220 .. -184)
    const songAve = new THREE.Mesh(new THREE.PlaneGeometry(98, 9.8), songRoadM);
    songAve.rotation.x = -Math.PI / 2;
    songAve.position.set(-139, GROUND_Y + 0.015, sz * 12.8);
    songAve.receiveShadow = true; scene.add(songAve);

    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(46, 30), grassMat);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(-202, GROUND_Y + 0.012, sz * 23);
    lawn.receiveShadow = true; scene.add(lawn);

    // 2. 民国弹硌石大街 (-90 .. +10) + 双条电车钢轨
    const repAve = new THREE.Mesh(new THREE.PlaneGeometry(100, 9.8), repRoadM);
    repAve.rotation.x = -Math.PI / 2;
    repAve.position.set(-40, GROUND_Y + 0.016, sz * 12.8);
    repAve.receiveShadow = true; scene.add(repAve);
    const railM = mat('#4b4e52', { metalness: 0.65, roughness: 0.4 });
    for (const ro of [-0.55, 0.55]) {
      const tr = new THREE.Mesh(new THREE.BoxGeometry(96, 0.04, 0.06), railM);
      tr.position.set(-40, GROUND_Y + 0.03, sz * 13.0 + ro);
      scene.add(tr);
    }

    // 3. 八十年代柏油马路 (+10 .. +110) + 白色车道虚线 + 混凝土人行道
    const ave80 = new THREE.Mesh(new THREE.PlaneGeometry(100, 7.6), road80M);
    ave80.rotation.x = -Math.PI / 2;
    ave80.position.set(60, GROUND_Y + 0.018, sz * 12.8);
    ave80.receiveShadow = true; scene.add(ave80);
    const walk80 = new THREE.Mesh(new THREE.BoxGeometry(100, 0.14, 2.2), sidewalkM);
    walk80.position.set(60, GROUND_Y + 0.07, sz * 17.6);
    walk80.receiveShadow = true; scene.add(walk80);

    // 4. 当代滨水大道 (+110 .. +372，横跨艺术港、天际湾与鸟巢大裤衩博览湾) + 宽阔滨水慢行步道
    const aveMod = new THREE.Mesh(new THREE.PlaneGeometry(262, 7.4), modRoadM);
    aveMod.rotation.x = -Math.PI / 2;
    aveMod.position.set(241, GROUND_Y + 0.019, sz * 13.6);
    aveMod.receiveShadow = true; scene.add(aveMod);
    const prom = new THREE.Mesh(new THREE.BoxGeometry(262, 0.12, 2.4), modWalkM);
    prom.position.set(241, GROUND_Y + 0.06, sz * 9.0);
    prom.receiveShadow = true; scene.add(prom);

    // 80s & 当代白色虚线与斑马线
    for (let x = 14; x <= 366; x += 5.2) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.16), markM);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, GROUND_Y + 0.028, sz * (x < 110 ? 12.8 : 13.6));
      scene.add(dash);
    }
    for (const cx of [38, 82, 136, 180, 214, 260, 310, 346]) {
      for (let k = 0; k < 5; k++) {
        const st = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 6.4), markM);
        st.rotation.x = -Math.PI / 2;
        st.position.set(cx - 1.6 + k * 0.8, GROUND_Y + 0.029, sz * (cx < 110 ? 12.8 : 13.6));
        scene.add(st);
      }
    }
    // 四处时代交界羽化柔和过渡带（北宋→民国 / 民国→80s / 80s→当代 / 当代→赛博）
    addTransitionApron(-90, sz * 13.0, 18, 12.0, '#dfd3bc', '#cbc2b0', 0.022);
    addTransitionApron( 10, sz * 13.0, 18, 11.5, '#cbc2b0', '#8c8f92', 0.023);
    addTransitionApron(110, sz * 13.2, 22, 12.0, '#8c8f92', '#50555c', 0.024);
    addTransitionApron(110, sz * 36.0, 24, 34.0, '#e2d5b8', '#c6cbd0', 0.011);
    addTransitionApron(372, sz * 13.6, 22, 12.0, '#50555c', '#0d121d', 0.025);
    addTransitionApron(372, sz * 36.0, 26, 36.0, '#c6cbd0', '#101420', 0.012);
  }

  // 宋代酒楼檐下与城门洞夜间暖金光池（营造冷夜暖灯剧场明暗反差）
  for (const [px, pz, rad] of [
    [-175, -17.8, 4.4], [-158, -17.4, 4.6], [-149.5, -18.6, 4.0], [-130.5, -17.4, 4.6],
    [-109.5, -16.8, 6.2], [-91.5, -14.2, 5.2], [-158, 17.6, 4.4], [-130, 17.6, 4.6], [-104, 17.6, 4.2],
  ]) {
    const pl = makeGroundLightPool(rad, '#ffa84c', 0.38);
    pl.position.set(px, GROUND_Y + 0.036, pz);
    scene.add(pl);
  }
  // 沿两岸建筑台基柔和连续接触荫带（消除建筑浮地感）
  const aoStripTex = (() => {
    const c = document.createElement('canvas'); c.width = 16; c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, 'rgba(30,22,14,0)');
    gr.addColorStop(0.5, 'rgba(30,22,14,0.28)');
    gr.addColorStop(1, 'rgba(30,22,14,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 16, 64);
    return new THREE.CanvasTexture(c);
  })();
  const aoStripMat = new THREE.MeshBasicMaterial({ map: aoStripTex, transparent: true, depthWrite: false });
  for (const sz of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(570, 3.6), aoStripMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(84, GROUND_Y + 0.024, sz * 18.4);
    scene.add(strip);
  }
  const isBridgeGap = (x) =>
    Math.abs(x + 142) < 6.6 || Math.abs(x + 40) < 4.8 || Math.abs(x - 60) < 5.0 || Math.abs(x - 158) < 5.2 || Math.abs(x - 234) < 5.0 || Math.abs(x - 456) < 5.4;

  for (const sz of [-1, 1]) {
    const z = sz * 8.12;
    for (let x = -182; x <= 368; x += 3.0) {
      if (isBridgeGap(x)) continue;
      if (sz === -1 && x > -178 && x < -158) continue; // 北宋漕埠与水阁茶坊
      const col = x < -90 ? PAL.timberDark : x < 10 ? '#323638' : x < 110 ? '#4d6b5a' : '#8a949c';
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.1), mat(col));
      p.position.set(x, GROUND_Y + 0.36, z);
      scene.add(p);
    }
  }
}

/* ============================================================================
 *  壹 · 北宋宣和（x = -200 .. -92，核心虹桥在 x = -142）
 * ============================================================================ */
const SX = -142;
const banners = [];
const trees = [];
function collectBanners(root) { root.traverse(o => { if (o.userData && o.userData.isBanner) banners.push(o); }); }

// 1. 虹桥 + 倒桅过桥大漕船 + 俯栏惊呼crowd
const bridgeGroup = buildRainbowBridge();
bridgeGroup.position.x = SX;
bridgeGroup.rotation.y = BRIDGE_CFG.rotY;
scene.add(bridgeGroup);

const heroShip = buildHeroShip();
heroShip.position.set(SX + 11.4, 0.08, 0.7);
heroShip.rotation.y = Math.PI - 0.08;
scene.add(heroShip);

const bridgeWavers = [];
for (let i = 0; i < 10; i++) {
  const u = 0.28 + (i / 9) * 0.44;
  const z = -BRIDGE_CFG.span * 0.5 + u * BRIDGE_CFG.span;
  const y = bridgeArcY(u) + BRIDGE_CFG.deckThick * 0.5;
  const p = buildSongPerson({ role: pick(['scholar', 'common', 'female', 'official']), scale: rr(0.92, 1.04) });
  p.position.set(BRIDGE_CFG.width * 0.5 - 0.55, y, z);
  p.rotation.y = Math.PI / 2;
  bridgeGroup.add(p);
  bridgeWavers.push({ mesh: p, phase: rnd() * 6.28 });
}

// 2. 宋代春郊农舍、临水茶坊、两岸商肆、孙羊正店彩楼、东水门城楼
for (const [cx, cz, ry] of [[-196, -21, 0.08], [-184, -22, -0.06], [-192, 21, Math.PI - 0.08]]) {
  const cot = buildCountryCottage();
  cot.position.set(cx, GROUND_Y, cz); cot.rotation.y = ry; scene.add(cot);
}
// 石级码头与水阁茶坊
for (let s = 0; s < 4; s++) {
  const step = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.16, 0.55), mat('#c3b8a4'));
  step.position.set(-176, GROUND_Y - s * 0.12, -7.7 + s * 0.45);
  scene.add(step);
}
const teaHouse = buildWatersideTeaHouse();
teaHouse.position.set(-165, GROUND_Y, -9.2);
scene.add(teaHouse); collectBanners(teaHouse);

// 北宋西端临河重檐四角水榭（醉翁亭意韵，与临水茶坊呼应）
const waterPav = buildSongWaterPavilion();
waterPav.position.set(-196.5, GROUND_Y, -10.8);
scene.add(waterPav);

const songNorth = [
  { x: -175, z: -21.5, w: 8.0, d: 5.4, stories: 2, name: '久住王员外家', banner: '客店', bannerStyle: 'cloth', plaqueTheme: 'paper' },
  { x: -158, z: -21.0, w: 8.0, d: 5.6, stories: 2, name: '十千脚店', banner: '新酒', bannerStyle: 'wine', plaqueTheme: 'vermilion', vermilion: true },
  { x: -149.5, z: -22.5, w: 7.2, d: 5.4, stories: 2, name: '张家香饮子', banner: '饮子', bannerStyle: 'tea' },
  { x: -130.5, z: -21.2, w: 7.8, d: 5.6, stories: 2, name: '脚店 · 鲜鱼', banner: '酒', bannerStyle: 'wine', vermilion: true },
  { x: -121.5, z: -21.6, w: 7.2, d: 5.4, stories: 2, name: '王家罗锦铺', banner: '绸缎', bannerStyle: 'blue' },
  { x: -99.5,  z: -21.4, w: 7.4, d: 5.4, stories: 2, name: '赵太丞家', banner: '医铺', bannerStyle: 'paper', plaqueTheme: 'paper' },
];
for (const s of songNorth) { const b = buildSongShop(s); b.position.set(s.x, GROUND_Y, s.z); scene.add(b); collectBanners(b); }

const zhengDian = buildSunYangZhengDian();
zhengDian.position.set(-109.5, GROUND_Y, -23.0);
scene.add(zhengDian); collectBanners(zhengDian);

// 虹桥北桥头官式「四柱三间三楼」宋式木石牌坊「虹桥坊」
const bridgePaifang = buildSongPaifang('虹桥坊', {
  festive: false, fiveRoof: false, plaqueTheme: 'lacquer',
  midW: 3.55, sideW: 1.52, hMid: 5.85, hSide: 3.98,
});
bridgePaifang.position.set(-142.0, GROUND_Y, -17.6);
scene.add(bridgePaifang);

const songSouth = [
  { x: -172, z: 21.4, w: 7.6, d: 5.4, stories: 2, name: '杨家应症', banner: '药', bannerStyle: 'cloth' },
  { x: -158, z: 21.4, w: 8.0, d: 5.6, stories: 2, name: '桥南茶肆', banner: '清茶', bannerStyle: 'tea' },
  { x: -130, z: 21.4, w: 8.0, d: 5.6, stories: 2, name: '仁和酒楼', banner: '美酒', bannerStyle: 'wine', vermilion: true, plaqueTheme: 'vermilion' },
  { x: -118, z: 21.6, w: 7.6, d: 5.4, stories: 2, name: '刘家沉檀香', banner: '香药', bannerStyle: 'cloth' },
  { x: -104, z: 21.4, w: 7.8, d: 5.4, stories: 2, name: '神课看命', banner: '看命', bannerStyle: 'cloth', plaqueTheme: 'paper' },
];
for (const s of songSouth) { const b = buildSongShop(s); b.position.set(s.x, GROUND_Y, s.z); b.rotation.y = Math.PI; scene.add(b); collectBanners(b); }

// 宋代后排与第三重深远院落屋脊 + 汴京开宝寺「灵感铁塔」（立于北宋远山之前）
const songPagoda = buildSongPagoda();
songPagoda.position.set(-164, GROUND_Y, -46.5);
scene.add(songPagoda);
for (const side of [-1, 1]) {
  for (let x = -182; x <= -100; x += 12) {
    if (side === -1 && Math.abs(x + 109.5) < 10) continue;
    const bh = buildSongShop({ w: rr(7.0, 8.8), d: 5.2, stories: 2, warmth: 0.65 });
    bh.position.set(x, GROUND_Y, side * rr(32, 35));
    bh.rotation.y = side > 0 ? Math.PI : 0;
    scene.add(bh);
  }
  for (let x = -188; x <= -104; x += 16) {
    if (side === -1 && Math.abs(x + 164) < 14) continue;
    const farH = buildSongShop({ w: rr(7.6, 9.2), d: 5.4, stories: 2, warmth: 0.55 });
    farH.position.set(x, GROUND_Y, side * rr(46, 50));
    farH.rotation.y = side > 0 ? Math.PI : 0;
    scene.add(farH);
  }
}

// 东水门城楼（北宋与民国的千年过渡地标！）
const cityGate = buildCityGateTower();
cityGate.position.set(-91.5, GROUND_Y, -14.2);
scene.add(cityGate); collectBanners(cityGate);

// 宋代街市小品与垂柳春桃
const stallVendors = [];
for (const [sx, sz, ry] of [[-154, -16, 0], [-126, -15.8, 0], [-132, 16.0, Math.PI], [-114, 16.0, Math.PI]]) {
  const st = buildStreetStall(); st.position.set(sx, GROUND_Y, sz); st.rotation.y = ry; scene.add(st);
  if (st.userData.vendor) stallVendors.push({ mesh: st.userData.vendor, phase: rnd() * 6.28 });
}
const well1 = buildOctagonalWell(); well1.position.set(-118, GROUND_Y, -16.8); scene.add(well1);

for (const [tx, tz] of [
  [-186, -9.0], [-178, -9.2], [-156, -9.0], [-131, -9.0], [-118, -9.1],
  [-194, 9.0], [-180, 9.2], [-164, 9.0], [-152, 9.1], [-131, 9.1], [-114, 9.0], [-98, 9.1],
]) {
  const w = buildWillowTree(rr(0.95, 1.32), tz < 0 ? 1 : -1);
  w.position.set(tx, GROUND_Y, tz); w.rotation.y = rnd() * 6.28; scene.add(w); trees.push(w);
}
for (let i = 0; i < 16; i++) {
  const tr = buildSpringTree(rr(0.95, 1.35), i % 2 === 0);
  tr.position.set(rr(-202, -96), GROUND_Y, (rnd() > 0.5 ? 1 : -1) * rr(26, 40));
  scene.add(tr); trees.push(tr);
}

// 宋代河船、踏青花轿、牛车、骆驼商队
const riverBoats = [];
const mooredB = buildRiverBoat('cargo');
mooredB.position.set(-176, 0.08, -5.2); scene.add(mooredB);
riverBoats.push({ mesh: mooredB, moored: true, speed: 0, dir: 1, phase: 0.4 });
// 历史段河船（仅限北宋、民国、80s 河段，绝不混入当代摩天港区！）
for (const sp of [
  { x: -188, z: 0.6, dir: 1, speed: 0.9, kind: 'sampan', minX: -206, maxX: -94 },
  { x: -114, z: -2.6, dir: -1, speed: 0.72, kind: 'cargo', minX: -206, maxX: -94 },
  { x: -64, z: 2.2, dir: 1, speed: 1.05, kind: 'sampan', minX: -88, maxX: 8 },
  { x: 35, z: -2.2, dir: -1, speed: 0.95, kind: 'cargo', minX: 12, maxX: 106 },
]) {
  const b = buildRiverBoat(sp.kind);
  b.position.set(sp.x, 0.08, sp.z); b.rotation.y = sp.dir > 0 ? 0 : Math.PI;
  scene.add(b);
  riverBoats.push({ mesh: b, moored: false, ...sp, phase: rnd() * 6.28 });
}

const sedan = buildSedanChair();
sedan.position.set(-186, GROUND_Y, -12.0); scene.add(sedan);
const songCart = buildOxCart();
songCart.position.set(-124, GROUND_Y, 12.2); scene.add(songCart);

const caravanGroup = new THREE.Group();
const caravanCamels = [];
for (let i = 0; i < 3; i++) {
  const cm = buildCamel(); cm.position.set(-i * 3.1, 0, 0); caravanGroup.add(cm); caravanCamels.push(cm);
}
const groom = buildSongPerson({ role: 'porter', hat: 'cloth', prop: 'none', scale: 1.0 });
groom.position.set(2.3, 0, 0.25); groom.rotation.y = Math.PI / 2; caravanGroup.add(groom);
caravanGroup.position.set(-93, GROUND_Y, -14.2); caravanGroup.rotation.y = Math.PI;
scene.add(caravanGroup);

/* ============================================================================
 *  贰 · 清末民国（x = -90 .. +10，钢桁架桥在 x = -40）
 *  五大风貌交错：Art Deco 戏院 / 红砖骑楼 / 外滩钟楼 / 石库门马头墙 / 欧式孟莎坡顶洋行
 * ============================================================================ */
const steelBridge = buildSteelTrussBridge(GROUND_Y);
steelBridge.position.x = -40;
scene.add(steelBridge);

const repNorthBuilds = [
  { x: -76, mesh: buildArtDecoCinema({ w: 11.2, d: 7.2, name: '大光明大戏院', vSign: '影戏院' }) },
  { x: -62, mesh: buildRepublicArcade({ w: 10.4, d: 6.8, floors: 3, brick: 'red', name: '永安绸缎庄', vSign: '绸缎庄' }) },
  { x: -24, mesh: buildShikumenHouse({ w: 10.4, d: 6.8, floors: 2, name: '同仁堂老药铺', vSign: '同仁堂' }) },
  { x: -11, mesh: buildColonialVilla({ w: 10.0, d: 6.6, color: '#e6d3a6', name: '老正兴菜馆' }) },
];
for (const r of repNorthBuilds) { r.mesh.position.set(r.x, GROUND_Y, -22.5); scene.add(r.mesh); }
const clockBank = buildClockTowerBank();
clockBank.position.set(-43.5, GROUND_Y, -23.2);
scene.add(clockBank);

const repSouthBuilds = [
  { x: -75, mesh: buildShikumenHouse({ w: 10.2, d: 6.6, floors: 2, name: '荣宝斋画店' }) },
  { x: -60, mesh: buildColonialVilla({ w: 10.2, d: 6.6, color: '#dfcfa6', name: '申报馆' }) },
  { x: -26, mesh: buildRepublicArcade({ w: 10.6, d: 6.8, floors: 3, brick: 'red', name: '中华书局' }) },
  { x: -11, mesh: buildColonialVilla({ w: 9.8,  d: 6.6, color: '#e8d8b4', name: '德和洋行' }) },
];
for (const r of repSouthBuilds) { r.mesh.position.set(r.x, GROUND_Y, 22.5); r.mesh.rotation.y = Math.PI; scene.add(r.mesh); }

// 民国后排：石库门马头墙里弄、欧式孟莎洋房与红砖骑楼错落呼应
for (const side of [-1, 1]) {
  let idx = 0;
  for (let x = -78; x <= -8; x += 15) {
    if (side === -1 && Math.abs(x + 43.5) < 10) continue;
    const bh = idx % 3 === 0
      ? buildShikumenHouse({ w: 10.8, d: 6.5, floors: 2, warmth: 0.68 })
      : idx % 3 === 1
      ? buildColonialVilla({ w: 10.6, d: 6.6, color: '#dfd0aa', warmth: 0.65 })
      : buildRepublicArcade({ w: 11, d: 6.5, floors: 3, brick: 'red', warmth: 0.65 });
    bh.position.set(x, GROUND_Y, side * 34.5); bh.rotation.y = side > 0 ? Math.PI : 0; scene.add(bh);
    idx++;
  }
  // 民国第三重城市纵深（石库门里弄与洋房花园）
  for (let x = -76; x <= -10; x += 20) {
    const farR = (Math.abs(x) % 40 < 20)
      ? buildColonialVilla({ w: 11.0, d: 6.8, color: '#e4d6b4', warmth: 0.55 })
      : buildShikumenHouse({ w: 11.2, d: 6.6, floors: 2, warmth: 0.55 });
    farR.position.set(x, GROUND_Y, side * 49.5); farR.rotation.y = side > 0 ? Math.PI : 0; scene.add(farR);
  }
  for (let x = -82; x <= 6; x += 14) {
    if (Math.abs(x + 40) < 6) continue;
    const lamp = makeStreetLamp(4.6, 'republic');
    lamp.position.set(x, GROUND_Y, side * 8.6); scene.add(lamp);
    const tr = buildSpringTree(1.0, false);
    tr.position.set(x + 6, GROUND_Y, side * 9.0); scene.add(tr); trees.push(tr);
  }
}

// 民国动效车流：叮当有轨电车 + 黄包车 + 老爷车
const movers = [];
for (const [tx, tz, dir] of [[-70, -13.0, 1], [-18, 13.0, -1]]) {
  const tram = buildTram(); tram.position.set(tx, GROUND_Y, tz); tram.rotation.y = dir > 0 ? 0 : Math.PI;
  scene.add(tram);
  movers.push({ mesh: tram, x: tx, minX: -85, maxX: 6, dir, speed: 3.4 });
}
for (let i = 0; i < 4; i++) {
  const rk = buildRickshaw();
  const dir = i % 2 === 0 ? 1 : -1;
  const rx = -80 + i * 22;
  rk.position.set(rx, GROUND_Y, dir > 0 ? -10.5 : 10.5);
  rk.rotation.y = dir > 0 ? 0 : Math.PI;
  scene.add(rk);
  movers.push({ mesh: rk, x: rx, minX: -86, maxX: 7, dir, speed: rr(2.0, 2.7), puller: rk.userData.puller, phase: rnd() * 6.28 });
}
for (const [cx, cz, dir, col] of [[-54, -15.4, 1, '#263847'], [-24, 15.4, -1, '#6e2824']]) {
  const vc = buildVintageCar(col); vc.position.set(cx, GROUND_Y, cz); vc.rotation.y = dir > 0 ? 0 : Math.PI;
  scene.add(vc);
  movers.push({ mesh: vc, x: cx, minX: -85, maxX: 7, dir, speed: 4.8 });
}

/* ============================================================================
 *  叁 · 八十年代（x = +12 .. +108，人民大桥在 x = +60）
 *  四大风貌交错：弧壳红星大礼堂 / 水刷石百货大楼 / 红砖红瓦邮电局 / 锯齿天窗红砖厂房烟囱
 * ============================================================================ */
const bridge80 = build80sConcreteBridge(GROUND_Y);
bridge80.position.x = 60;
scene.add(bridge80);

const b80NorthBuilds = [
  { x: 22, mesh: build80sBuilding({ w: 12.2, d: 7.2, floors: 3, name: '新华书店', signBg: '#9e2b22' }) },
  { x: 37, mesh: build80sCinema({ w: 13.0, d: 7.8, name: '红星电影院' }) },
  { x: 58, mesh: build80sBuilding({ w: 16.5, d: 8.6, floors: 5, name: '人民百货大楼', signBg: '#a62820', rooftopSign: true, warmth: 1.25 }) },
  { x: 78, mesh: build80sRedBrickPost({ w: 12.2, d: 7.4, floors: 3, name: '邮电局', signBg: '#1c633c' }) },
  { x: 96, mesh: build80sSawtoothFactory({ w: 13.4, d: 7.6, name: '红旗纺织厂 · 时代新风', chimney: true }) },
];
for (const b of b80NorthBuilds) { b.mesh.position.set(b.x, GROUND_Y, -23.0); scene.add(b.mesh); }

const b80SouthBuilds = [
  { x: 24, mesh: build80sRedBrickPost({ w: 12.0, d: 7.2, floors: 2, name: '国营副食店', signBg: '#9e2b22' }) },
  { x: 40, mesh: build80sBuilding({ w: 11.8, d: 7.2, floors: 4, balconies: true, name: '东风照相馆', signBg: '#2e587a' }) },
  { x: 78, mesh: build80sRedBrickPost({ w: 12.4, d: 7.4, floors: 3, name: '人民饭店', signBg: '#9e2b22' }) },
  { x: 94, mesh: build80sBuilding({ w: 12.0, d: 7.2, floors: 4, balconies: true, name: '春风职工楼', signBg: '#1c633c' }) },
];
for (const b of b80SouthBuilds) { b.mesh.position.set(b.x, GROUND_Y, 23.0); b.mesh.rotation.y = Math.PI; scene.add(b.mesh); }

// 80s 后排：锯齿厂房、红砖瓦楼与晾衣筒子楼错落交织 + 路灯 + 法国梧桐
for (const side of [-1, 1]) {
  let idx = 0;
  for (let x = 22; x <= 98; x += 18) {
    if (side === -1 && Math.abs(x - 58) < 12) continue;
    const bh = idx % 3 === 0
      ? build80sRedBrickPost({ w: 12.8, d: 7.2, floors: 3, warmth: 0.65 })
      : idx % 3 === 1 && side === -1
      ? build80sSawtoothFactory({ w: 13.5, d: 7.6, name: '前进机械厂', chimney: true })
      : build80sBuilding({ w: 13, d: 7.2, floors: 4, balconies: true, warmth: 0.65 });
    bh.position.set(x, GROUND_Y, side * 36.0); bh.rotation.y = side > 0 ? Math.PI : 0; scene.add(bh);
    idx++;
  }
  // 80s 第三重厂区与职工家属大院纵深
  for (let x = 26; x <= 96; x += 22) {
    const far8 = (x % 44 < 22)
      ? build80sBuilding({ w: 14.0, d: 7.4, floors: 5, balconies: true, warmth: 0.55 })
      : build80sRedBrickPost({ w: 13.0, d: 7.2, floors: 3, warmth: 0.55 });
    far8.position.set(x, GROUND_Y, side * 51.0); far8.rotation.y = side > 0 ? Math.PI : 0; scene.add(far8);
  }
  for (let x = 16; x <= 104; x += 16) {
    if (Math.abs(x - 60) < 7) continue;
    const lp = makeStreetLamp(5.0, '80s');
    lp.position.set(x, GROUND_Y, side * 8.6);
    lp.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2;
    scene.add(lp);
    const tr = buildSpringTree(1.12, false);
    tr.position.set(x + 7, GROUND_Y, side * 9.0); scene.add(tr); trees.push(tr);
  }
}

// 80s 动效车流：二八大杠自行车潮 + 复古公共汽车
for (let i = 0; i < 12; i++) {
  const cyc = buildCyclist();
  const dir = i % 2 === 0 ? 1 : -1;
  const cx = 16 + i * 7.5;
  const cz = dir > 0 ? -10.5 - (i % 3) * 0.65 : 10.5 + (i % 3) * 0.65;
  cyc.position.set(cx, GROUND_Y, cz); cyc.rotation.y = dir > 0 ? 0 : Math.PI;
  scene.add(cyc);
  movers.push({ mesh: cyc, x: cx, minX: 13, maxX: 106, dir, speed: rr(2.8, 3.8), puller: cyc.userData.rider, phase: rnd() * 6.28 });
}
for (const [bx, bz, dir, col] of [[32, -14.8, 1, '#c95c38'], [84, 14.8, -1, '#3d7a64'], [68, -14.8, 1, '#3c668a']]) {
  const bus = buildRetroBus(col); bus.position.set(bx, GROUND_Y, bz); bus.rotation.y = dir > 0 ? 0 : Math.PI;
  scene.add(bus);
  movers.push({ mesh: bus, x: bx, minX: 13, maxX: 106, dir, speed: 4.5 });
}

/* ============================================================================
 *  肆 · 当代滨水（拓展双湾超级天际线 x = +110 .. +288）
 *  西湾·文化艺术港（斜拉云桥 / 水韵巨蛋大剧院 / 东方之冠中国馆 / 滨水艺术馆 / 天空之眼超塔）
 *  东湾·华夏天际湾（星河双弧步行桥 / 东方明珠广播电视塔 / 广州塔小蛮腰 / 中国尊 / 摩天群楼）
 * ============================================================================ */
const modernBridge = buildCableStayedBridge(GROUND_Y);
modernBridge.position.x = 158;
scene.add(modernBridge);

const starlightBridge = buildStarlightFootbridge(GROUND_Y);
starlightBridge.position.x = 234;
scene.add(starlightBridge);

// 80s → 当代 流畅视觉门廊（x = 110）
const modernGateway = buildModernGateway();
modernGateway.position.set(110, GROUND_Y, 0);
scene.add(modernGateway);

// 北岸纯现代滨水低层与国家级文化地标（彻底清除木构坡顶屋，保持 100% 现代玻璃流线语汇！）
const northPavs = [
  { x: 124, z: -21.8, mesh: buildWaveArtMuseum('滨水艺术馆') },
  { x: 142, z: -21.8, mesh: buildWaterfrontPavilion('地铁 · 虹桥站') },
  { x: 186, z: -29.2, mesh: buildWaterEggTheatre('汴河大剧院') },
  { x: 244, z: -21.8, mesh: buildGlassSkyCube('星河数字馆') },
  { x: 282, z: -21.8, mesh: buildGlassSkyCube('江畔咖啡馆') },
];
for (const p of northPavs) { p.mesh.position.set(p.x, GROUND_Y, p.z); scene.add(p.mesh); }

// 北岸第一重无遮挡华夏超级天际线：钻石塔 + 悬挑塔 + 天空之眼 + 东方明珠 + 中国尊 + 广州塔小蛮腰！
const pearlTower = buildOrientalPearlTower();
pearlTower.position.set(218, GROUND_Y, -30.0);
scene.add(pearlTower);

const chinaZun = buildChinaZunTower({ w: 13.8, h: 60, name: '中国尊 · 华夏中心' });
chinaZun.position.set(244, GROUND_Y, -40.5);
scene.add(chinaZun);

const cantonTower = buildCantonTower();
cantonTower.position.set(268, GROUND_Y, -31.5);
scene.add(cantonTower);

// 当代东延博览湾（x = 292 .. 366）：央视总部大裤衩 + 鸟巢体育场 + 82m 上海中心螺旋超塔！
const cctvTower = buildCCTVHeadquarters();
cctvTower.position.set(304, GROUND_Y, -33.5);
scene.add(cctvTower);

const birdsNest = buildBirdsNestStadium('华夏体育场 · 鸟巢');
birdsNest.position.set(344, GROUND_Y, -34.0);
scene.add(birdsNest);

const shanghaiTower = buildShanghaiTower({ h: 82 });
shanghaiTower.position.set(324, GROUND_Y, -62.5);
scene.add(shanghaiTower);

const northTowerBuilds = [
  { x: 122, z: -36.5, mesh: buildDiagridCrystalTower({ w: 12.6, d: 10.6, h: 32, tint: '#c8e0eb', slantDir: 1, name: '天河金融中心' }) },
  { x: 140, z: -36.5, mesh: buildCantileverTechTower({ w: 13.0, d: 10.8, h: 42, tint: '#c5e2da' }) },
  { x: 158, z: -37.0, mesh: buildTwistedSkyEyeTower({ w: 15.2, d: 12.4, h: 55, tint: '#bad8eb', name: '汴河国际中心' }) },
  { x: 194, z: -47.0, mesh: buildDiagridCrystalTower({ w: 13.2, d: 11.0, h: 41, tint: '#d0dfe8', slantDir: -1 }) },
  { x: 282, z: -42.5, mesh: buildCantileverTechTower({ w: 12.4, d: 10.2, h: 36, tint: '#c6dce8' }) },
  { x: 364, z: -41.5, mesh: buildDiagridCrystalTower({ w: 12.8, d: 10.6, h: 44, tint: '#c6dce8', slantDir: 1 }) },
];
for (const t of northTowerBuilds) { t.mesh.position.set(t.x, GROUND_Y, t.z); scene.add(t.mesh); }

// 北岸第二重深远都市摩天背景群（避让 z = -49.8 复兴号高铁高架，整齐退于 z = -60..-63）
const northFarSkyline = [
  { x: 132, z: -60.5, mesh: buildModernTower({ w: 12.8, d: 10.2, h: 36, tint: '#bfd4e0', shiftX: -0.8 }) },
  { x: 174, z: -61.5, mesh: buildCantileverTechTower({ w: 13.2, d: 10.6, h: 45, tint: '#c2dae2' }) },
  { x: 206, z: -62.0, mesh: buildModernTower({ w: 13.4, d: 10.8, h: 42, tint: '#c6d8e4', shiftX: 1.0 }) },
  { x: 232, z: -62.5, mesh: buildDiagridCrystalTower({ w: 13.2, d: 10.6, h: 44, tint: '#c9dfeb', slantDir: 1 }) },
  { x: 262, z: -62.0, mesh: buildModernTower({ w: 12.6, d: 10.4, h: 36, tint: '#c4dce0', shiftX: -0.7 }) },
  { x: 292, z: -62.5, mesh: buildModernTower({ w: 13.0, d: 10.4, h: 46, tint: '#c1d6e2', shiftX: 0.9 }) },
  { x: 354, z: -62.5, mesh: buildCantileverTechTower({ w: 12.8, d: 10.6, h: 48, tint: '#c4dae6' }) },
];
for (const t of northFarSkyline) { t.mesh.position.set(t.x, GROUND_Y, t.z); scene.add(t.mesh); }

// 南岸纯现代滨水文化公园带（彻底替换古风木顶屋为现代玻璃云盒馆，保留超宽无遮挡观江天际视廊！）
const southPavs = [
  { x: 134, z: 30.2, mesh: buildChinaPavilion('东方之冠 · 艺术宫') },
  { x: 184, z: 22.0, mesh: buildGlassSkyCube('潮流艺术中心') },
  { x: 214, z: 22.0, mesh: buildWaterfrontPavilion('滨江观景廊') },
  { x: 256, z: 22.0, mesh: buildWaveArtMuseum('滨江美术馆') },
  { x: 294, z: 22.0, mesh: buildGlassSkyCube('滨江生活馆') },
  { x: 334, z: 22.0, mesh: buildWaterfrontPavilion('奥运江畔驿站') },
];
for (const p of southPavs) { p.mesh.position.set(p.x, GROUND_Y, p.z); p.mesh.rotation.y = Math.PI; scene.add(p.mesh); }

const southTowerBuilds = [
  { x: 354, z: 48.0, mesh: buildModernTower({ w: 11.8, d: 9.8, h: 24, tint: '#c5dde4', shiftX: -0.6 }) },
];
for (const t of southTowerBuilds) { t.mesh.position.set(t.x, GROUND_Y, t.z); t.mesh.rotation.y = Math.PI; scene.add(t.mesh); }

for (const side of [-1, 1]) {
  for (let x = 116; x <= 362; x += 15) {
    if (Math.abs(x - 158) < 8 || Math.abs(x - 234) < 8) continue;
    const lp = makeStreetLamp(5.4, 'modern');
    lp.position.set(x, GROUND_Y, side * 9.8);
    lp.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2;
    scene.add(lp);
    const tr = buildSpringTree(1.08, false);
    tr.position.set(x + 7, GROUND_Y, side * 9.6); scene.add(tr); trees.push(tr);
  }
}

// 当代轿车与新能源车流（贯通东西三湾 255m 滨水大道）
const carColors = ['#f0f2f4', '#2a3038', '#466c8c', '#b53b32', '#cfd4d8', '#3c5a4f'];
for (let i = 0; i < 20; i++) {
  const dir = i % 2 === 0 ? 1 : -1;
  const cx = 116 + i * 12.2;
  const cz = dir > 0 ? -12.4 - (i % 2) * 2.2 : 12.4 + (i % 2) * 2.2;
  const car = buildModernCar(carColors[i % carColors.length]);
  car.position.set(cx, GROUND_Y, cz); car.rotation.y = dir > 0 ? 0 : Math.PI;
  scene.add(car);
  movers.push({ mesh: car, x: cx, minX: 112, maxX: 364, dir, speed: rr(6.2, 8.8) });
}

/* ============================================================================
 *  伍 · 赛博未来（2099 霓虹汴京 x = +372 .. +572）
 * ============================================================================ */
const cyberpunkEra = buildCyberpunkEra({ scene, GROUND_Y });

/* ───────── 五代人群（按时代自然分流，不串台） ───────── */
const streetWalkers = [];
const umbrellaOwners = [];
function spawnEraWalkers(era, count, minX, maxX) {
  for (let i = 0; i < count; i++) {
    const side = rnd() > 0.5 ? 1 : -1;
    const x = rr(minX, maxX);
    // 北宋北岸行人沿临水慢道 (z = -9.6 .. -12.4) 通行，自动避让虹桥坊前武侠比武擂区 (-14.8) 与彩楼杂耍人群！
    const z = side * (
      era === 'modern' || era === 'cyber' ? rr(8.6, 10.2) :
      era === '80s' ? rr(16.8, 18.2) :
      (era === 'song' && side < 0) ? rr(9.5, 12.1) :
      rr(9.8, 14.8)
    );
    const p = era === 'song'
      ? buildSongPerson({
          role: pick(['scholar', 'common', 'common', 'female', 'porter', 'official']),
          prop: rnd() < 0.10 ? 'parasol' : undefined,
          allowUmbrella: true,
        })
      : buildEraPerson(era, { allowUmbrella: true });
    p.position.set(x, GROUND_Y, z);
    scene.add(p);
    if (p.userData.rainUmbrella) umbrellaOwners.push(p);
    streetWalkers.push({ mesh: p, x, z, minX, maxX, dir: rnd() > 0.5 ? 1 : -1, speed: rr(0.85, 1.35), phase: rnd() * 6.28 });
  }
}
spawnEraWalkers('song', 56, -192, -96);
spawnEraWalkers('republic', 30, -86, 8);
spawnEraWalkers('80s', 30, 14, 106);
spawnEraWalkers('modern', 56, 114, 358);
spawnEraWalkers('cyber', 38, 378, 560);

// 虹桥桥面过客（同样装配宋代油纸伞）
const bridgeWalkers = [];
for (let i = 0; i < 16; i++) {
  const p = buildSongPerson({ role: pick(['scholar', 'common', 'female', 'porter']), allowUmbrella: true });
  bridgeGroup.add(p);
  if (p.userData.rainUmbrella) umbrellaOwners.push(p);
  bridgeWalkers.push({ mesh: p, u: rr(0.06, 0.94), offX: rr(-1.35, 1.05), dir: rnd() > 0.5 ? 1 : -1, speed: rr(0.032, 0.05), phase: rnd() * 6.28 });
}
let umbrellaAmt = 0;

// 民国小火轮 & 当代观光游船 & 现代电动游艇（彻底告别现代水域里的古代木船！）
const steamFerry = buildSteamFerry();
steamFerry.position.set(-58, 0.08, -2.5);
scene.add(steamFerry);
const modernCruise = buildModernCruiseBoat();
modernCruise.position.set(174, 0.08, -2.4);
modernCruise.rotation.y = Math.PI;
scene.add(modernCruise);

const modernYachts = [];
for (const [yx, yz, dir, spd, mn, mx] of [
  [142, 2.5, 1, 2.6, 114, 186],
  [268, -2.6, -1, 2.8, 224, 358],
]) {
  const yt = buildModernYacht();
  yt.position.set(yx, 0.06, yz);
  yt.rotation.y = dir > 0 ? 0 : Math.PI;
  scene.add(yt);
  modernYachts.push({ mesh: yt, x: yx, dir, speed: spd, minX: mn, maxX: mx, phase: rnd() * 6.28 });
}

const props80 = build80sStreetProps();
props80.position.set(74, GROUND_Y, -17.8);
scene.add(props80);

// 民国架空电车线网（细铁丝连贯电车路灯杆）
{
  const wireM = new THREE.LineBasicMaterial({ color: '#3b3834', transparent: true, opacity: 0.45 });
  for (const sz of [-1, 1]) {
    const pts = [];
    for (let x = -84; x <= 6; x += 6) {
      pts.push(new THREE.Vector3(x, GROUND_Y + 4.45 + Math.sin(x * 0.4) * 0.08, sz * 13.0));
    }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireM));
  }
}

/* ───────── 东方诗意粒子：春花落瓣、漫天飞雪、汴河荷花河灯、上元孔明灯、掠水白鹭 ───────── */
// 1. 漫天飞雪 & 春日桃花落瓣
const snowCount = 2400;
const snowPos = new Float32Array(snowCount * 3);
for (let i = 0; i < snowCount; i++) {
  snowPos[i * 3] = rr(-95, 95); snowPos[i * 3 + 1] = rr(0, 46); snowPos[i * 3 + 2] = rr(-65, 65);
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const softDotTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(16, 16, 1, 16, 16, 15);
  gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
})();
const snowMat = new THREE.PointsMaterial({ map: softDotTex, color: '#ffffff', size: 0.52, transparent: true, opacity: 0, depthWrite: false });
const snowPoints = new THREE.Points(snowGeo, snowMat);
snowPoints.frustumCulled = false;
scene.add(snowPoints);

// 春日飞花落瓣（清明春晴时缓缓飘飞）
const petalCount = 460;
const petalPos = new Float32Array(petalCount * 3);
for (let i = 0; i < petalCount; i++) {
  petalPos[i * 3] = rr(-90, 90); petalPos[i * 3 + 1] = rr(0.5, 22); petalPos[i * 3 + 2] = rr(-45, 45);
}
const petalGeo = new THREE.BufferGeometry();
petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
const petalMat = new THREE.PointsMaterial({ map: softDotTex, color: '#f6d2d6', size: 0.34, transparent: true, opacity: 0.65, depthWrite: false });
const petalPoints = new THREE.Points(petalGeo, petalMat);
petalPoints.frustumCulled = false;
scene.add(petalPoints);

// 2. 汴河漂浮荷花河灯（常驻 18 盏 + 点击水面可无限放漂新河灯）
const riverLanterns = [];
function spawnRiverLantern(x, z, userSpawn = false) {
  const lan = makeLotusLantern();
  lan.position.set(x, 0.08, z);
  scene.add(lan);
  riverLanterns.push({ mesh: lan, x, z, speed: rr(0.55, 0.92), phase: rnd() * 6.28, userSpawn });
  if (riverLanterns.length > 48) {
    const old = riverLanterns.shift();
    scene.remove(old.mesh);
  }
}
for (let i = 0; i < 16; i++) {
  spawnRiverLantern(rr(-198, 96), rr(-5.2, 5.2), false);
}

// 3. 上元夜升空孔明灯（常驻仅限历史古韵段 -185..+95，避免古灯笼漂入现代与赛博未来）
const skyLanterns = [];
for (let i = 0; i < 22; i++) {
  const sl = makeSkyLantern();
  const x0 = rr(-185, 95), z0 = rr(-34, 24), y0 = rr(6, 34);
  sl.position.set(x0, y0, z0);
  sl.visible = false;
  scene.add(sl);
  skyLanterns.push({ mesh: sl, x0, z0, y: y0, speed: rr(0.65, 1.25), phase: rnd() * 6.28, userSpawn: false });
}
function spawnUserSkyLantern(x, y, z) {
  const sl = makeSkyLantern();
  sl.position.set(x, y, z);
  sl.visible = true;
  scene.add(sl);
  skyLanterns.push({ mesh: sl, x0: x, z0: z, y, speed: rr(1.15, 1.65), phase: rnd() * 6.28, userSpawn: true });
  if (skyLanterns.length > 56) {
    const idx = skyLanterns.findIndex(s => s.userSpawn);
    if (idx >= 0) { scene.remove(skyLanterns[idx].mesh); skyLanterns.splice(idx, 1); }
  }
}

// 3B. 点树冠拂落花瓣 / 寒雪粒子束
const bursts = [];
function spawnCanopyBurst(x, y, z, isSnowMode) {
  const cnt = 28;
  const pos = new Float32Array(cnt * 3);
  const vel = [];
  for (let i = 0; i < cnt; i++) {
    pos[i * 3] = x + rr(-1.4, 1.4);
    pos[i * 3 + 1] = y + rr(-0.6, 0.8);
    pos[i * 3 + 2] = z + rr(-1.4, 1.4);
    vel.push({ vx: rr(-0.7, 0.9), vy: rr(-1.3, -0.55), vz: rr(-0.7, 0.7), ph: rnd() * 6.28 });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({
    map: softDotTex,
    color: isSnowMode ? '#ffffff' : '#f7c5cc',
    size: isSnowMode ? 0.42 : 0.36,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, m);
  scene.add(pts);
  bursts.push({ pts, geo, m, vel, age: 0 });
}

// 4. 点水扩散涟漪环 + 掠水白鹭
const waterRipples = [];
const rippleGeo = new THREE.RingGeometry(0.18, 0.28, 24);
function spawnWaterRipple(x, z) {
  const m = new THREE.MeshBasicMaterial({ color: '#f8eed6', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const r = new THREE.Mesh(rippleGeo, m);
  r.rotation.x = -Math.PI / 2;
  r.position.set(x, 0.11, z);
  scene.add(r);
  waterRipples.push({ mesh: r, t: 0 });
}

// 5. 四代八景「画中戏」微剧情动画系统（虹桥抛缆、茶坊评书垂钓、勾栏杂耍、钟楼鸽群、民国留影报童、80s露天电影/象棋、当代弹唱风筝无人机）
const microStories = buildMicroStories(scene, {
  GROUND_Y, bridgeGroup, bridgeArcY, BRIDGE_CFG, heroShip, spawnWaterRipple,
});

// 掠水白鹭群（3 只轻盈飞过河面）
const egrets = [];
for (let i = 0; i < 3; i++) {
  const eg = new THREE.Group();
  const wM = mat('#f7f4ec', { noSnow: true });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.52, 5), wM);
  body.rotation.z = -Math.PI / 2; eg.add(body);
  const wl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.65), wM); wl.position.z = -0.32;
  const wr = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.65), wM); wr.position.z = 0.32;
  eg.add(wl, wr);
  eg.position.set(-140 + i * 110, 4.2 + i * 0.6, rr(-3, 3));
  scene.add(eg);
  egrets.push({ mesh: eg, wl, wr, x: eg.position.x, z0: eg.position.z, speed: rr(4.2, 5.6), phase: rnd() * 6.28 });
}

/* ───────── 炊烟、烟雨系统 ───────── */
const smokeTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,250,240,0.52)'); gr.addColorStop(1, 'rgba(255,250,240,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const smokes = [];
for (const [sx, sy, sz] of [[-184, 4.8, -22], [-165, 6.2, -10], [-109, 9.8, -23], [-130, 7.2, 21]]) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0, depthWrite: false }));
  sp.position.set(sx, sy, sz);
  sp.userData = { x0: sx, y0: sy, z0: sz, phase: rnd() };
  scene.add(sp); smokes.push(sp);
}

let weather = 'clear';
const rainCount = 1600;
const rainPos = new Float32Array(rainCount * 6);
const RAIN_DX = -0.24, RAIN_DY = -1.85;
for (let i = 0; i < rainCount; i++) {
  const rx = rr(-85, 85), ry = rr(0, 52), rz = rr(-60, 60);
  const o = i * 6;
  rainPos[o] = rx; rainPos[o + 1] = ry; rainPos[o + 2] = rz;
  rainPos[o + 3] = rx + RAIN_DX; rainPos[o + 4] = ry + RAIN_DY; rainPos[o + 5] = rz;
}
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.LineBasicMaterial({ color: '#d8e6f0', transparent: true, opacity: 0, depthWrite: false });
const rainLines = new THREE.LineSegments(rainGeo, rainMat);
rainLines.frustumCulled = false;
scene.add(rainLines);

/* ───────── 十二时辰昼夜光影联动 ───────── */
const DAY_KEYS = [
  { t: 0.00, top: '#0c1528', mid: '#162238', bot: '#1b2538', sun: '#7596c4', si: 0.24, hi: 0.23, exp: 0.90, night: 1.00, label: '子夜灯火' },
  { t: 0.18, top: '#18223a', mid: '#32324c', bot: '#504250', sun: '#a298bd', si: 0.36, hi: 0.34, exp: 0.93, night: 0.72, label: '五更微晓' },
  { t: 0.26, top: '#587c9e', mid: '#d9ad8c', bot: '#f2cfa8', sun: '#ffc88c', si: 1.55, hi: 0.80, exp: 1.00, night: 0.08, label: '卯辰晓色' },
  { t: 0.37, top: '#6089aa', mid: '#d3c5a6', bot: '#efe2c6', sun: '#fff0ce', si: 2.30, hi: 0.96, exp: 1.04, night: 0.00, label: '春昼晴明' },
  { t: 0.52, top: '#5a87ab', mid: '#d8cca9', bot: '#f2e6cc', sun: '#fff4da', si: 2.40, hi: 1.02, exp: 1.05, night: 0.00, label: '午日当空' },
  { t: 0.67, top: '#6a869e', mid: '#dec299', bot: '#eed8b0', sun: '#ffe3a8', si: 2.15, hi: 0.90, exp: 1.03, night: 0.00, label: '申时斜阳' },
  { t: 0.76, top: '#4b5b78', mid: '#c77c5a', bot: '#e8a874', sun: '#ff9652', si: 1.65, hi: 0.74, exp: 0.99, night: 0.22, label: '汴水夕照' },
  { t: 0.84, top: '#1a233d', mid: '#3f3246', bot: '#46323c', sun: '#c97e68', si: 0.52, hi: 0.36, exp: 0.92, night: 0.78, label: '华灯初上' },
  { t: 0.91, top: '#0c1528', mid: '#162238', bot: '#1b2538', sun: '#7596c4', si: 0.24, hi: 0.23, exp: 0.90, night: 1.00, label: '不夜长河' },
  { t: 1.00, top: '#0c1528', mid: '#162238', bot: '#1b2538', sun: '#7596c4', si: 0.24, hi: 0.23, exp: 0.90, night: 1.00, label: '子夜灯火' },
];
const SHICHEN = '子丑寅卯辰巳午未申酉戌亥';
const cA = new THREE.Color(), cB = new THREE.Color(), cOut = new THREE.Color();
const W_DEEP_D = new THREE.Color('#355954'), W_MID_D = new THREE.Color('#577c72'), W_SHAL_D = new THREE.Color('#869d89');
const W_DEEP_N = new THREE.Color('#0c1922'), W_MID_N = new THREE.Color('#182e38'), W_SHAL_N = new THREE.Color('#243c42');

let currentNight = 0;
let currentMoodLabel = '春昼晴明';
let cyberBlend = 0;
// 《银翼杀手 2049》写实电影级深钢青与烟熏铁锈雾色（彻底告别艳俗紫粉光污染！）
const CYB_TOP = new THREE.Color('#0f161e'), CYB_MID = new THREE.Color('#1c2630'), CYB_BOT = new THREE.Color('#2d2c30');
const CYB_W_DEEP = new THREE.Color('#0c151c'), CYB_W_MID = new THREE.Color('#16242e'), CYB_W_SHAL = new THREE.Color('#243540');

function applyTimeAndWeather(phase) {
  let i = 0;
  while (i < DAY_KEYS.length - 2 && phase >= DAY_KEYS[i + 1].t) i++;
  const a = DAY_KEYS[i], b = DAY_KEYS[i + 1];
  const k = (phase - a.t) / ((b.t - a.t) || 1);
  const night = a.night + (b.night - a.night) * k;
  currentNight = night;
  currentMoodLabel = k < 0.5 ? a.label : b.label;

  const isRain = weather === 'rain', isMist = weather === 'mist', isSnow = weather === 'snow';
  cA.set(a.top); cB.set(b.top); skyUniforms.uTop.value.lerpColors(cA, cB, k);
  cA.set(a.mid); cB.set(b.mid); skyUniforms.uMid.value.lerpColors(cA, cB, k);
  cA.set(a.bot); cB.set(b.bot); cOut.lerpColors(cA, cB, k);

  if (isRain) {
    const rainSky = new THREE.Color(night > 0.5 ? '#1c2430' : '#9aa5ac');
    cOut.lerp(rainSky, 0.72); skyUniforms.uTop.value.lerp(rainSky, 0.75); skyUniforms.uMid.value.lerp(rainSky, 0.72);
  } else if (isMist) {
    const mistSky = new THREE.Color(night > 0.5 ? '#26303d' : '#e8e2d2');
    cOut.lerp(mistSky, 0.52); skyUniforms.uMid.value.lerp(mistSky, 0.45);
  } else if (isSnow) {
    const snowSky = new THREE.Color(night > 0.5 ? '#1b2434' : '#dde2e6');
    cOut.lerp(snowSky, 0.76); skyUniforms.uTop.value.lerp(snowSky, 0.68); skyUniforms.uMid.value.lerp(snowSky, 0.74);
  }

  // 进入赛博未来时代（x > 340 → 415）时，天空、雾效、水波与辉光丝滑渐变入紫青霓虹夜幕！
  const cb = cyberBlend;
  if (cb > 0.002) {
    skyUniforms.uTop.value.lerp(CYB_TOP, cb * 0.88);
    skyUniforms.uMid.value.lerp(CYB_MID, cb * 0.85);
    cOut.lerp(CYB_BOT, cb * 0.86);
  }

  skyUniforms.uBot.value.copy(cOut);
  skyUniforms.uNight.value = Math.max(night, cb * 0.82);
  scene.background.copy(cOut);
  scene.fog.color.copy(cOut);
  scene.fog.near = isMist ? 55 : isRain ? 75 : isSnow ? 78 : THREE.MathUtils.lerp(280, 150, cb);
  scene.fog.far = isMist ? 210 : isRain ? 255 : isSnow ? 290 : THREE.MathUtils.lerp(940, 620, cb);

  cA.set(a.sun); cB.set(b.sun);
  sunLight.color.lerpColors(cA, cB, k);
  if (isSnow) sunLight.color.lerp(new THREE.Color('#eef4fa'), 0.45);
  if (cb > 0.002) sunLight.color.lerp(new THREE.Color('#7ebeff'), cb * 0.65);
  skyUniforms.uSun.value.copy(sunLight.color);

  const sunAng = (phase - 0.25) * Math.PI * 2;
  const sunElev = Math.max(0.24, Math.sin(Math.max(0.15, (phase - 0.22) / 0.58 * Math.PI)) * 0.85);
  const sunDir = new THREE.Vector3(-Math.cos(sunAng) * 0.75, sunElev, 0.52).normalize();
  skyUniforms.uSunDir.value.copy(sunDir);
  waterU.uSunDir.value.copy(sunDir);

  const wDim = (isRain ? 0.42 : isSnow ? 0.62 : isMist ? 0.78 : 1.0) * (1 - cb * 0.58);
  sunLight.intensity = (a.si + (b.si - a.si) * k) * wDim;
  hemiLight.intensity = (a.hi + (b.hi - a.hi) * k) * (isRain ? 0.85 : isSnow ? 1.08 : 1.0) * (1 - cb * 0.42);
  renderer.toneMappingExposure = (a.exp + (b.exp - a.exp) * k) * (isRain ? 0.90 : 1.0);
  if (scene.environment) scene.environmentIntensity = (0.10 + (1 - night) * 0.30) * wDim;

  waterU.uNight.value = Math.max(night, cb * 0.78);
  waterU.uRain.value = isRain ? 1.0 : 0.0;
  waterU.uSky.value.copy(cOut);
  waterU.uSunColor.value.copy(sunLight.color);
  waterU.uDeep.value.lerpColors(W_DEEP_D, W_DEEP_N, night);
  waterU.uMid.value.lerpColors(W_MID_D, W_MID_N, night);
  waterU.uShallow.value.lerpColors(W_SHAL_D, W_SHAL_N, night);
  if (cb > 0.002) {
    waterU.uDeep.value.lerp(CYB_W_DEEP, cb * 0.85);
    waterU.uMid.value.lerp(CYB_W_MID, cb * 0.85);
    waterU.uShallow.value.lerp(CYB_W_SHAL, cb * 0.85);
  }
  if (isSnow) {
    waterU.uDeep.value.lerp(new THREE.Color('#2c3f4a'), 0.55);
    waterU.uMid.value.lerp(new THREE.Color('#4d626e'), 0.55);
  }

  // 雪天时红灯笼提前点亮，营造宋画《寒江雪》一抹朱砂意境
  const glow = Math.max(isSnow ? 0.48 : 0, Math.min(1, (night - 0.08) / 0.72));
  for (const lm of LANTERN_MATS) lm.emissiveIntensity = 0.08 + glow * 2.15;
  for (const hm of LANTERN_HALOS) hm.opacity = glow * 0.52;
  for (const gp of NIGHT_GLOW_POOLS) gp.opacity = glow * (gp.userData.maxOpacity || 0.34);
  for (const w of WINDOW_MATS) w.m.emissiveIntensity = 0.03 + glow * 1.42 * w.warmth;
  for (const pl of NIGHT_LIGHTS) pl.intensity = glow * pl.userData.base;

  bloomPass.strength = 0.14 + glow * 0.24 + cb * 0.08;
  bloomPass.threshold = 0.92 - glow * 0.12 - cb * 0.04;
  scrollPass.uniforms.uNight.value = night;
  scrollPass.uniforms.uSnow.value = SNOW_UNIFORM.value;
  scrollPass.uniforms.uCyber.value = cb;
  document.body.dataset.theme = (night > 0.44 || cb > 0.55) ? 'night' : 'day';

  // 丁达尔体积光束：晨光(0.24..0.44)、夕照(0.65..0.81)与晓雾时尤为通透，雨雪与深夜自动隐去
  const goldenTime = Math.max(
    Math.exp(-Math.pow((phase - 0.33) / 0.11, 2)),
    Math.exp(-Math.pow((phase - 0.74) / 0.08, 2)) * 1.25
  );
  const rayWeather = (isRain || isSnow) ? 0.0 : isMist ? 1.35 : 1.0;
  tyndall.uniforms.uIntensity.value = Math.min(0.28, goldenTime * 0.21 * (1 - night) * rayWeather);
  tyndall.uniforms.uColor.value.copy(sunLight.color);
  for (const pv of tyndall.pivots) {
    pv.rotation.z = -sunDir.x * 0.58;
    pv.rotation.x = sunDir.z * 0.42;
  }
}

/* ───────── 后期渲染管线（精简高效 3-Pass：Render → Bloom → Kuwahara/画派综合 → Output） ───────── */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth * 0.5, window.innerHeight * 0.5), 0.16, 0.55, 0.90);
composer.addPass(bloomPass);
const scrollPass = new ShaderPass(ScrollGradeShader);
scrollPass.uniforms.tLensMap.value = lensRT.texture;
composer.addPass(scrollPass);
composer.addPass(new OutputPass());

/* ───────── 千年五代镜头章节与 20 处时代画眼考据 ───────── */
const CHAPTERS = {
  all:  { name: '全卷总览 · 千年汴河', x: 176,  y: 22.0, z: -14, az: 0.02,  el: 0.27, dist: 760 },
  song: { name: '壹 · 北宋宣和虹桥',   x: -137, y: 2.8,  z: -0.5,az: 0.44,  el: 0.31, dist: 43  },
  rep:  { name: '贰 · 清末民国骑楼',   x: -41,  y: 5.8,  z: -8,  az: 0.22,  el: 0.28, dist: 64  },
  '80s':{ name: '叁 · 八十年代街景',   x: 58,   y: 5.8,  z: -8,  az: 0.18,  el: 0.29, dist: 68  },
  mod:  { name: '肆 · 当代华夏天际',   x: 244,  y: 24.0, z: -12, az: -0.16, el: 0.17, dist: 236 },
  cyber:{ name: '伍 · 赛博未来 2099',  x: 472,  y: 22.0, z: -12, az: -0.14, el: 0.18, dist: 192 },
};

const HOTSPOTS = [
  { id: 'bridge', p: [-141.5, 5.6, 0.2], tag: '北宋 · 无柱飞虹', t: '北宋虹桥 · 编木飞虹', src: '《东京梦华录》卷一',
    b: '北宋汴河最有名的无柱木拱桥。工匠以巨木纵横编织成两套拱骨，不立一柱而单孔飞跨汴河，“饰以丹雘，宛如飞虹”。' },
  { id: 'ship', p: [-130.8, 3.4, 0.7], tag: '倒桅过桥', t: '汴河大船倒桅过桥', src: '北宋卷画眼',
    b: '满载漕粮的宋代大船正欲穿过桥孔，船工急忙放倒双脚桅杆，篷顶水手挥舞长篙抵桥，桥上百姓凭栏惊呼相助。' },
  { id: 'wuxia', p: [-142.0, 5.2, -14.8], tag: '武侠 · 虹桥剑影', t: '虹桥坊 · 白衣剑客战玄衣刀客', src: '北宋江湖武侠',
    b: '虹桥坊青石广场之上，白衣剑客执青霜长剑对阵玄衣斗笠刀客：疾步快剑交锋火星迸裂，双侠轻功腾空五米凌空对斩，月牙剑气破空而出。' },
  { id: 'zhengdian', p: [-109.5, 8.2, -16.5], tag: '孙羊正店', t: '孙羊正店 · 彩楼欢门', src: '《东京梦华录》卷二',
    b: '汴京七十二正店之首。门前立四柱三间五楼“彩楼欢门”，青石抱鼓石扎根街面，重檐飞翅悬缀朱翠云肩与暖光宫灯。' },
  { id: 'pagoda', p: [-164.0, 26.0, -46.5], tag: '北宋 · 灵感铁塔', t: '开宝寺灵感铁塔', src: '北宋皇祐元年（1049）',
    b: '八角七层褐色琉璃砖塔高耸汴京远山之前，与下游千年之后的东方明珠广播电视塔隔时空遥相呼应。' },
  { id: 'gate', p: [-91.5, 9.8, -14.2], tag: '东水门 · 时代分界', t: '东水门城楼与驼队', src: '北宋 → 民国门户',
    b: '五开间重檐城门谯楼扼守御街，穿过这座千年城门洞，汴河两岸便从北宋烟火步入了近代商埠的红砖骑楼。' },
  { id: 'bank', p: [-43.5, 13.5, -18.5], tag: '民国 · 外滩钟楼', t: '交通银行钟楼与骑楼街', src: '1920s — 1930s',
    b: '青铜穹顶钟楼与红砖拱廊骑楼沿河铺开，大光明戏院、永安绸缎庄与同仁堂招牌林立，叮当有轨电车与黄包车穿梭弹硌石街。' },
  { id: 'steel', p: [-40, 5.8, 0], tag: '铆接钢桁架桥', t: '民国钢桁架大桥', src: '近代工业地标',
    b: '取代传统木石拱桥的铆接钢铁桁架桥横跨河面，与河畔复古球形铁艺路灯共同构成民国都市最鲜明的时代剪影。' },
  { id: 'dept', p: [58, 13.5, -18.0], tag: '80s · 人民百货', t: '人民百货大楼与国营街市', src: '1980s 改革开放初期',
    b: '水刷石外立面、墨绿木窗框、屋顶醒目的红底白字大招牌，串联起新华书店、红星电影院、邮电局与晾满衣物的职工筒子楼。' },
  { id: 'bikes', p: [60, 3.6, 0], tag: '二八自行车潮', t: '人民大桥与自行车王国', src: '八十年代城市记忆',
    b: '清晨上班的二八大杠自行车车流与橘红涂装公共汽车驶过混凝土大桥，铃声清脆，充满昂扬向上的时代气息。' },
  { id: 'cable', p: [158, 12.5, 0], tag: '当代 · 飞虹云桥', t: '当代斜拉景观云桥', src: '2020s 滨水新生',
    b: '与上游千年之前的北宋无柱木拱虹桥遥相呼应，白色双塔斜拉索云桥以现代工程美学飞跃同一条长河。' },
  { id: 'pavilion', p: [134, 18.0, 27.5], tag: '东方之冠 · 中国馆', t: '东方之冠 · 现代斗拱新生', src: '当代中国建筑精神',
    b: '七层逐级外挑的中国红倒锥斗拱巨冠，将北宋《营造法式》的斗拱结构化作当代地标雕塑，与对岸水韵巨蛋大剧院隔水对话。' },
  { id: 'ultraman', p: [206.5, 22.0, 0.0], tag: '彩蛋 · 奥特曼打怪兽', t: '东方明珠 · 光之巨人激战怪兽', src: '当代特摄彩蛋',
    b: '深渊熔岩巨兽现身汴河江湾，光之巨人凌波迎战：六边形奥特光盾硬抗火焰吐息、踏浪连拳格斗，胸口红灯急闪释放 L 型十字斯派修姆必杀光线！' },
  { id: 'pearl', p: [218, 42.0, -30.0], tag: '东方明珠 · 华夏天际', t: '东方明珠、中国尊与小蛮腰', src: '当代华夏城市天际线',
    b: '三斜撑巨柱与大小玉珠构成东方明珠经典剪影，旁倚古礼器造型的中国尊与双曲扭转的广州塔小蛮腰，入夜万千霓虹倾泻长河。' },
  { id: 'canton', p: [268, 38.0, -31.5], tag: '广州塔 · 小蛮腰', t: '小蛮腰双曲扭转塔与星河桥', src: '2020s 滨水天际',
    b: '纤细优雅的双曲抛物面旋转钢网筒勾勒出“小蛮腰”身姿，入夜十一道彩虹渐变光环倒映水波，尽显当代中国都市气象。' },
  { id: 'cctv', p: [304, 42.0, -33.5], tag: '大裤衩 · 央视总部', t: '央视总部大楼与上海中心螺旋塔', src: '中国现代建筑全家福',
    b: '双内倾斜巨塔与顶部 90° L 型巨型悬挑空中连桥构成标志性雕塑轮廓，身后 82 米上海中心螺旋超塔直冲云霄，复兴号高铁从下方高架呼啸而过。' },
  { id: 'nest', p: [344, 18.0, -34.0], tag: '鸟巢 · 华夏体育场', t: '国家体育场「鸟巢」与江畔烟花', src: '当代建筑奇观',
    b: '交错编织的马鞍形巨钢网架怀抱中国红内碗看台，入夜江畔大型烟花秀在鸟巢与东方明珠天际璀璨绽放。' },
  { id: 'cyber_gate', p: [372, 11.5, -13.6], tag: '2099 · 重工龙门闸', t: '2099 第九区重工检疫龙门闸', src: '当代 → 赛博未来边界',
    b: '巨型粗野主义钢桁架检疫龙门扼守汴河东端，穿过门闸后，天光雾色与滨水肌理丝滑过渡为冷峻深邃的 2099 重工科幻世界。' },
  { id: 'cyber_bridge', p: [456, 12.5, 0.0], tag: '工业悬臂磁浮桥', t: '工业悬臂磁浮桥 · 真空管道列车', src: '2099 赛博汴京',
    b: '外展双倾角黑钛悬臂桥塔飞跨未来汴河，后方高架透明真空管道磁浮列车无声疾驰，重装巡逻浮空艇打着探照光锥掠过河面。' },
  { id: 'cyber_pagoda', p: [492, 42.0, -40.0], tag: '悬空天枢塔 · 机甲坞', t: '泰瑞尔金字塔、悬空天枢塔与机甲整备坞', src: '重工科幻巨构群',
    b: '74 米斜坡巨构金字塔、三段物理断层悬空黑钛天枢塔与 18 米重装双足机甲维修坞共构硬核科幻天际线，克制钠光点缀深灰雾海。' },
];

const pinsEl = document.getElementById('pins');
HOTSPOTS.forEach((h, idx) => {
  const el = document.createElement('div');
  el.className = 'pin';
  el.innerHTML = `<span class="pin-diamond"></span><span class="pin-tag">${h.tag}</span>`;
  el.addEventListener('click', (e) => { e.stopPropagation(); openCard(idx); });
  pinsEl.appendChild(el);
  h.el = el;
  h.vec = new THREE.Vector3(...h.p);
});

/* ───────── 相机与交互 ───────── */
const INTRO_CAM = { x: -135.5, y: 3.2, z: -2.2, az: 0.44, el: 0.33, dist: 34 };
const camTarget = new THREE.Vector3(INTRO_CAM.x, INTRO_CAM.y, INTRO_CAM.z);
const tPos = camTarget.clone();
let camAz = INTRO_CAM.az, camEl = INTRO_CAM.el, camDist = INTRO_CAM.dist;
let tAz = INTRO_CAM.az, tEl = INTRO_CAM.el, tDist = INTRO_CAM.dist;

let viewMode = 'scroll';
let introOpen = !new URLSearchParams(window.location.search).has('skipIntro');
if (!introOpen) {
  document.body.classList.remove('intro-open');
  document.getElementById('intro').classList.add('hidden');
  const c = CHAPTERS.song;
  tPos.set(c.x, c.y, c.z); camTarget.copy(tPos);
  tAz = camAz = c.az; tEl = camEl = c.el; tDist = camDist = c.dist;
}

let activeEraKey = 'song';
let overviewMode = false;
function eraKeyOfX(x) {
  if (x < -90) return 'song';
  if (x < 10) return 'rep';
  if (x < 110) return '80s';
  if (x < 370) return 'mod';
  return 'cyber';
}

/* ───────── 丝滑电影级五次多项式运镜曲线（彻底告别生硬瞬移与拖拽感！） ───────── */
let camFlight = null;
function cancelCameraFlight() { camFlight = null; }
function startCameraFlight(dest, durOverride) {
  const dx = dest.x - camTarget.x, dy = dest.y - camTarget.y, dz = dest.z - camTarget.z;
  const travel = Math.hypot(dx, dy, dz);
  const dur = durOverride ?? THREE.MathUtils.clamp(0.95 + travel * 0.0042, 1.05, 2.35);
  // 跨时代远距穿梭时，中段轻微拉高俯瞰形成优雅抛物线弧度，落地再轻柔推近！
  const arcPull = travel > 55 ? Math.min(72, travel * 0.16) : 0;
  const arcLift = travel > 55 ? Math.min(10, travel * 0.025) : 0;
  // 最短角差避免方位角绕大圈
  let dAz = ((dest.az - camAz + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (dAz < -Math.PI) dAz += Math.PI * 2;
  camFlight = {
    t: 0, dur,
    from: { x: camTarget.x, y: camTarget.y, z: camTarget.z, az: camAz, el: camEl, dist: camDist },
    to:   { x: dest.x, y: dest.y, z: dest.z, az: camAz + dAz, el: dest.el, dist: dest.dist },
    arcPull, arcLift,
  };
  tPos.set(dest.x, dest.y, dest.z);
  tAz = camAz + dAz; tEl = dest.el; tDist = dest.dist;
}

function flyToChapter(key, silent = false) {
  const ch = CHAPTERS[key];
  if (!ch) return;
  if (viewMode === 'qinggong') exitQinggong();
  overviewMode = key === 'all';
  viewMode = 'scroll';
  syncViewButtons();
  startCameraFlight(ch);
  document.querySelectorAll('#chapList .chap-btn').forEach(b => b.classList.toggle('active', b.dataset.chap === String(key)));
  document.getElementById('chapterBadge').textContent = ch.name;
  if (!silent) showToast(ch.name);
}

let toastTimer = 0;
function showToast(txt) {
  const el = document.getElementById('toast');
  el.textContent = txt; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

let activeSpot = -1;
const cardEl = document.getElementById('card');
function openCard(i) {
  const h = HOTSPOTS[i]; if (!h) return;
  activeSpot = i;
  document.getElementById('cardSrc').textContent = h.src;
  document.getElementById('cardT').textContent = h.t;
  document.getElementById('cardB').textContent = h.b;
  document.getElementById('spotIdx').textContent = `${i + 1} / ${HOTSPOTS.length}`;
  cardEl.classList.add('show');
  HOTSPOTS.forEach((s, idx) => s.el.classList.toggle('active', idx === i));
  viewMode = 'scroll'; syncViewButtons();
  const spotDist = (h.id === 'pearl' || h.id === 'canton' || h.id === 'cctv' || h.id === 'cyber_pagoda') ? 98
    : (h.id === 'nest' || h.id === 'cyber_bridge') ? 78
    : h.id === 'ultraman' ? 84
    : h.id === 'wuxia' ? 17
    : (h.id === 'pavilion' || h.id === 'pagoda' || h.id === 'cyber_gate') ? 62 : 38;
  startCameraFlight({ x: h.p[0], y: Math.max(2.2, h.p[1] - 2.4), z: h.p[2], az: camAz, el: 0.26, dist: spotDist });
}
function closeCard() {
  activeSpot = -1; cardEl.classList.remove('show');
  HOTSPOTS.forEach(s => s.el.classList.remove('active'));
}
document.getElementById('cardX').addEventListener('click', closeCard);
document.getElementById('prevSpot').addEventListener('click', () => openCard((activeSpot - 1 + HOTSPOTS.length) % HOTSPOTS.length));
document.getElementById('nextSpot').addEventListener('click', () => openCard((activeSpot + 1) % HOTSPOTS.length));

function dismissIntro(startCruise = false) {
  introOpen = false;
  document.body.classList.remove('intro-open');
  document.getElementById('intro').classList.add('hidden');
  flyToChapter('song', true);
  if (startCruise) {
    viewMode = 'cruise'; syncViewButtons();
    tPos.set(-165, 3.2, -4); tEl = 0.30; tDist = 48; tAz = 0.22;
    showToast('自动巡游 · 顺汴河穿越千年四代');
  }
  setTimeout(() => { document.getElementById('hintBar').style.opacity = '0'; }, 8000);
}
document.getElementById('enterBtn').addEventListener('click', () => dismissIntro(false));
document.getElementById('heroJumpBtn').addEventListener('click', () => dismissIntro(true));
document.getElementById('introBtn').addEventListener('click', () => {
  closeCard(); introOpen = true; viewMode = 'scroll';
  document.body.classList.add('intro-open');
  document.getElementById('intro').classList.remove('hidden');
  tPos.set(INTRO_CAM.x, INTRO_CAM.y, INTRO_CAM.z);
  tAz = INTRO_CAM.az; tEl = INTRO_CAM.el; tDist = INTRO_CAM.dist;
});

let dofOn = true;
const ART_STYLES = ['silk', 'qinglv', 'ink', 'gold'];
const ART_META = {
  silk:   { short: '绢本', full: '绢本设色 · 宋画微缩质感' },
  qinglv: { short: '青绿', full: '千里青绿 · 石青石绿泥金' },
  ink:    { short: '水墨', full: '淡墨宣纸 · 万墨一点朱砂' },
  gold:   { short: '描金', full: '乌金描金 · 宋漆金箔屏风' },
};
let artStyle = 'silk';
const styleW = { qinglv: 0, ink: 0, gold: 0 };
let boatPovX = -168;
const raycaster = new THREE.Raycaster();
const ndcPt = new THREE.Vector2();

function syncViewButtons() {
  document.querySelectorAll('#topTools button[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === viewMode));
}
document.querySelectorAll('#topTools button[data-view]').forEach(b => {
  b.addEventListener('click', () => {
    overviewMode = false;
    viewMode = b.dataset.view; syncViewButtons();
    if (viewMode === 'scroll') {
      camera.fov = 24; camera.updateProjectionMatrix();
      tEl = 0.31; tDist = Math.max(42, Math.min(68, tDist));
      showToast('长卷俯瞰 · 界画散点视角');
    } else if (viewMode === 'boat') {
      closeCard();
      camera.fov = 38; camera.updateProjectionMatrix();
      boatPovX = Math.max(-185, Math.min(180, camTarget.x - 16));
      showToast('行舟穿桥 · 随乌篷小舟顺汴河穿越千年');
    } else if (viewMode === 'pavilion') {
      closeCard();
      camera.fov = 32; camera.updateProjectionMatrix();
      tPos.set(-142, 3.2, 0.2);
      tAz = -1.24; tEl = 0.08; tDist = 24;
      showToast('临水茶坊檐下 · 凭栏望虹桥听雨');
    } else if (viewMode === 'cruise') {
      closeCard();
      camera.fov = 24; camera.updateProjectionMatrix();
      tEl = 0.30; tDist = 48; tAz = 0.18;
      showToast('自动巡游 · 顺汴河穿越千年四代');
    }
  });
});
document.querySelectorAll('#topTools button[data-w]').forEach(b => {
  b.addEventListener('click', () => {
    weather = b.dataset.w;
    document.querySelectorAll('#topTools button[data-w]').forEach(x => x.classList.toggle('active', x === b));
    const names = { clear: '清明春晴 · 飞花柳絮', mist: '汴水晓雾 · 烟岚远岫', rain: '烟雨江南 · 檐下听雨', snow: '寒江飞雪 · 千年留白' };
    showToast(names[weather]);
    updateStudioPoem();
  });
});

// 移轴微缩景深、Kuwahara 手绘笔触 & 四大东方画派实时切换
const dofBtn = document.getElementById('dofBtn');
const paintBtn = document.getElementById('paintBtn');
const styleBtn = document.getElementById('styleBtn');
const folioBtn = document.getElementById('folioBtn');
const curateDrawer = document.getElementById('curateDrawer');
let painterlyOn = true;

function closeCurateDrawer() {
  curateDrawer?.classList.remove('open');
  folioBtn?.classList.remove('active');
}
folioBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  closeCard();
  closeStoryDrawer();
  const willOpen = !curateDrawer.classList.contains('open');
  curateDrawer.classList.toggle('open', willOpen);
  folioBtn.classList.toggle('active', willOpen);
});

function setArtStyle(st, silent = false, instant = false) {
  if (!ART_META[st]) return;
  artStyle = st;
  if (styleBtn) {
    styleBtn.textContent = ART_META[st].short;
    styleBtn.classList.toggle('active', st !== 'silk');
  }
  document.querySelectorAll('#studioBar button[data-style], #topTools button[data-style]').forEach(b => {
    b.classList.toggle('active', b.dataset.style === st);
  });
  if (instant) {
    styleW.qinglv = st === 'qinglv' ? 1 : 0;
    styleW.ink = st === 'ink' ? 1 : 0;
    styleW.gold = st === 'gold' ? 1 : 0;
    scrollPass.uniforms.uBlueGreen.value = styleW.qinglv;
    scrollPass.uniforms.uInk.value = styleW.ink;
    scrollPass.uniforms.uGold.value = styleW.gold;
  }
  if (!silent) showToast(ART_META[st].full);
}
dofBtn.addEventListener('click', () => {
  dofOn = !dofOn;
  dofBtn.classList.toggle('active', dofOn);
  scrollPass.uniforms.uDof.value = dofOn ? 0.58 : 0.0;
  showToast(dofOn ? '移轴景深 · 开' : '移轴景深 · 关');
});
paintBtn?.addEventListener('click', () => {
  painterlyOn = !painterlyOn;
  paintBtn.classList.toggle('active', painterlyOn);
  scrollPass.uniforms.uPainterly.value = painterlyOn ? 0.78 : 0.0;
  showToast(painterlyOn ? 'Kuwahara 宋画手绘笔触 · 开' : '手绘笔触 · 关（清透微缩）');
});
styleBtn?.addEventListener('click', () => {
  const next = ART_STYLES[(ART_STYLES.indexOf(artStyle) + 1) % ART_STYLES.length];
  setArtStyle(next);
});
const lensBtn = document.getElementById('lensBtn');
function toggleLens(force, instant = false) {
  lensOn = typeof force === 'boolean' ? force : !lensOn;
  lensBtn.classList.toggle('active', lensOn);
  if (instant) lensRadNow = lensOn ? 0.27 : 0.0;
  if (!instant) showToast(lensOn ? '千年时空之镜 · 滑动鼠标透视 920 年前后汴河' : '时空之镜 · 关');
}
lensBtn.addEventListener('click', () => toggleLens());
window.addEventListener('pointermove', (e) => {
  lensUvTarget.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
});
document.querySelectorAll('#studioBar button[data-style], #topTools button[data-style]').forEach(b => {
  b.addEventListener('click', () => setArtStyle(b.dataset.style));
});

// 禅境纯享模式
function toggleZen(force) {
  const on = force !== undefined ? force : !document.body.classList.contains('zen-mode');
  document.body.classList.toggle('zen-mode', on);
  if (on) { closeCard(); closeStoryDrawer(); closeCurateDrawer(); }
}
document.getElementById('zenBtn').addEventListener('click', () => toggleZen(true));
document.getElementById('zenExit').addEventListener('click', () => toggleZen(false));

// 宋画取景暗房（团扇 / 横卷 / 立轴 + 四大画派 + 个人题诗与私印落款 + 导出高清 PNG）
const studioEl = document.getElementById('studioOverlay');
const customPoemInput = document.getElementById('customPoemInput');
const customSealInput = document.getElementById('customSealInput');
function getCurrentPoem() {
  const custom = (customPoemInput?.value || '').trim();
  const seal = (customSealInput?.value || '').trim() || '汴';
  let auto;
  if (weather === 'snow') auto = { line: '晚来天欲雪，能饮一杯无', meta: '寒江独钓 · 千年雪霁' };
  else if (weather === 'rain') auto = { line: '沾衣欲湿杏花雨，吹面不寒杨柳风', meta: '烟雨汴河 · 细雨微澜' };
  else if (currentNight > 0.55) auto = { line: '东风夜放花千树，更吹落、星如雨', meta: '上元灯火 · 不夜长河' };
  else if (tod > 0.68 && tod <= 0.82) auto = { line: '落霞与孤鹜齐飞，秋水共长天一色', meta: '汴水夕照 · 晚渡归舟' };
  else if (activeEraKey === 'cyber') auto = { line: '星河垂落霓虹海，一梦千年入未来', meta: '赛博汴京 · 2099 全息天际' };
  else if (activeEraKey === 'mod') auto = { line: '千年长河奔涌，星汉照临新洲', meta: '当代滨水 · 飞虹云桥' };
  else if (activeEraKey === 'rep') auto = { line: '霓虹骑楼灯初上，一声叮当渡旧年', meta: '近代风华 · 钟楼铁桥' };
  else auto = { line: '一川烟草，满城风絮，梅子黄时雨', meta: '清明上河 · 宣和遗韵' };
  return { line: custom || auto.line, meta: auto.meta, seal };
}
function updateStudioPoem() {
  const pm = getCurrentPoem();
  document.getElementById('poemText').textContent = pm.line;
  document.getElementById('poemMeta').textContent = pm.meta;
  const sealEl = document.getElementById('poemSeal');
  if (sealEl) {
    sealEl.textContent = pm.seal;
    sealEl.style.fontSize = pm.seal.length > 1 ? '10px' : '12px';
  }
}
customPoemInput?.addEventListener('input', updateStudioPoem);
customSealInput?.addEventListener('input', updateStudioPoem);

document.getElementById('studioBtn').addEventListener('click', () => {
  closeCard();
  closeStoryDrawer();
  toggleZen(false);
  updateStudioPoem();
  document.body.classList.add('studio-open');
});
document.getElementById('exitStudioBtn').addEventListener('click', () => {
  document.body.classList.remove('studio-open');
});
document.querySelectorAll('#studioBar button[data-frame]').forEach(b => {
  b.addEventListener('click', () => {
    studioEl.dataset.frame = b.dataset.frame;
    document.querySelectorAll('#studioBar button[data-frame]').forEach(x => x.classList.toggle('active', x === b));
  });
});
document.getElementById('saveArtBtn').addEventListener('click', () => {
  composer.render();
  const src = renderer.domElement;
  const out = document.createElement('canvas');
  const W = src.width, H = src.height;
  out.width = W; out.height = H;
  const g = out.getContext('2d');
  const isNight = document.body.dataset.theme === 'night' || artStyle === 'gold';
  const matCol = isNight ? '#16120f' : '#ece1c9';
  const inkCol = isNight ? '#f0e5ce' : '#241c15';
  g.fillStyle = matCol;
  g.fillRect(0, 0, W, H);

  const frame = studioEl.dataset.frame;
  g.save();
  if (frame === 'fan') {
    const r = H * 0.39;
    g.beginPath(); g.arc(W * 0.5, H * 0.47, r, 0, Math.PI * 2); g.clip();
    g.drawImage(src, 0, 0);
    g.restore();
    g.strokeStyle = isNight ? 'rgba(196,154,69,0.85)' : 'rgba(176,144,86,0.92)';
    g.lineWidth = Math.max(3, H * 0.004);
    g.beginPath(); g.arc(W * 0.5, H * 0.47, r, 0, Math.PI * 2); g.stroke();
  } else if (frame === 'vertical') {
    const rw = W * 0.4, rh = H * 0.84, rx = (W - rw) * 0.5, ry = H * 0.05;
    g.beginPath(); g.rect(rx, ry, rw, rh); g.clip();
    g.drawImage(src, 0, 0);
    g.restore();
    g.strokeStyle = 'rgba(176,144,86,0.6)'; g.lineWidth = 2; g.strokeRect(rx, ry, rw, rh);
  } else {
    const rw = W * 0.92, rh = H * 0.76, rx = W * 0.04, ry = H * 0.11;
    g.beginPath(); g.rect(rx, ry, rw, rh); g.clip();
    g.drawImage(src, 0, 0);
    g.restore();
    g.strokeStyle = 'rgba(176,144,86,0.6)'; g.lineWidth = 2; g.strokeRect(rx, ry, rw, rh);
  }

  // 竖排自定义/自动宋词题跋 + 个人朱砂私印
  const pm = getCurrentPoem();
  g.fillStyle = inkCol;
  g.font = `600 ${Math.round(H * 0.025)}px "Noto Serif SC", "Songti SC", serif`;
  g.textAlign = 'center';
  const tx = W * 0.91, ty0 = H * 0.18, step = H * 0.036;
  [...pm.line].forEach((ch, idx) => g.fillText(ch, tx, ty0 + idx * step));
  const sealS = Math.round(H * 0.034);
  const sealY = ty0 + pm.line.length * step + 14;
  g.fillStyle = '#9e2e22';
  g.fillRect(tx - sealS / 2, sealY, sealS, sealS);
  g.fillStyle = '#fbf2e1';
  g.font = `700 ${Math.round(sealS * (pm.seal.length > 1 ? 0.44 : 0.58))}px "Noto Serif SC", serif`;
  g.fillText(pm.seal, tx, sealY + sealS * 0.68);

  const a = document.createElement('a');
  a.download = `清明上河图_${artStyle}_${frame}_${Date.now()}.png`;
  a.href = out.toDataURL('image/png');
  a.click();
  showToast('个人签印高清版画已保存');
});

document.querySelectorAll('#chapList .chap-btn').forEach(b => {
  b.addEventListener('click', () => {
    closeCard();
    closeStoryDrawer();
    camera.fov = 24; camera.updateProjectionMatrix();
    flyToChapter(b.dataset.chap);
  });
});

/* ───────── 「画中戏」微剧情直达面板交互 ───────── */
const storyBtn = document.getElementById('storyBtn');
const storyDrawer = document.getElementById('storyDrawer');
const storyListEl = document.getElementById('storyList');
let activeStoryId = null;

function closeStoryDrawer() {
  storyDrawer.classList.remove('open');
  storyBtn.classList.remove('active');
}
storyBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  closeCard();
  closeCurateDrawer();
  const willOpen = !storyDrawer.classList.contains('open');
  storyDrawer.classList.toggle('open', willOpen);
  storyBtn.classList.toggle('active', willOpen);
});

function focusStory(id, instant = false) {
  const st = microStories.STORY_VIGNETTES.find(s => s.id === id);
  if (!st) return;
  activeStoryId = id;
  closeCard();
  viewMode = 'scroll'; syncViewButtons();
  overviewMode = false;
  camera.fov = 24; camera.updateProjectionMatrix();
  const c = st.cam;
  if (instant) {
    cancelCameraFlight();
    tPos.set(c.x, c.y, c.z); tAz = c.az; tEl = c.el; tDist = c.dist;
    camTarget.copy(tPos); camAz = tAz; camEl = tEl; camDist = tDist;
  } else {
    startCameraFlight(c);
  }
  if (typeof st.idealTod === 'number') {
    tod = st.idealTod; playing = false;
    playBtn.textContent = '▶ 流转'; playBtn.classList.remove('playing');
    applyTimeAndWeather(tod); syncTimeUI(); updateStudioPoem();
  }
  storyListEl.querySelectorAll('.story-item').forEach(el => {
    el.classList.toggle('active', el.dataset.sid === id);
  });
  showToast(`画中戏 · ${st.title}`);
}

microStories.STORY_VIGNETTES.forEach(st => {
  const btn = document.createElement('button');
  btn.className = 'story-item';
  btn.dataset.sid = st.id;
  btn.innerHTML = `<div class="story-row"><span class="story-era">${st.era}</span><span class="story-name">${st.title}</span></div><div class="story-sub">${st.sub}</div>`;
  btn.addEventListener('click', () => focusStory(st.id, false));
  storyListEl.appendChild(btn);
});

/* ───────── 滚轮叙事穿行千年轨道（Awwwards 级单手滚轮丝滑穿行五代与晨昏） ───────── */
const SCROLL_RAIL = [
  { u: 0.00, x: -144, y: 2.8,  z: -0.5, az:  0.44, el: 0.30, dist: 38,  tod: 0.34 },
  { u: 0.18, x: -92,  y: 4.5,  z: -6.0, az:  0.30, el: 0.28, dist: 46,  tod: 0.44 },
  { u: 0.36, x: -42,  y: 6.2,  z: -9.0, az:  0.20, el: 0.26, dist: 56,  tod: 0.68 },
  { u: 0.56, x:  56,  y: 5.5,  z: -6.0, az:  0.16, el: 0.28, dist: 60,  tod: 0.78 },
  { u: 0.78, x:  232, y: 20.0, z: -8.0, az: -0.20, el: 0.19, dist: 132, tod: 0.86 },
  { u: 1.00, x:  468, y: 20.0, z: -10.0,az: -0.18, el: 0.19, dist: 152, tod: 0.92 },
];
let scrollStoryMode = false, railTarget = 0, railNow = 0;
const scrollStoryBtn = document.getElementById('scrollStoryBtn');
function applyScrollRail(u) {
  let i = 0;
  while (i < SCROLL_RAIL.length - 2 && u >= SCROLL_RAIL[i + 1].u) i++;
  const a = SCROLL_RAIL[i], b = SCROLL_RAIL[i + 1];
  const k = (u - a.u) / ((b.u - a.u) || 1);
  const s = k * k * (3 - 2 * k);
  tPos.set(THREE.MathUtils.lerp(a.x, b.x, s), THREE.MathUtils.lerp(a.y, b.y, s), THREE.MathUtils.lerp(a.z, b.z, s));
  tAz = THREE.MathUtils.lerp(a.az, b.az, s);
  tEl = THREE.MathUtils.lerp(a.el, b.el, s);
  tDist = THREE.MathUtils.lerp(a.dist, b.dist, s);
  tod = THREE.MathUtils.lerp(a.tod, b.tod, s);
  applyTimeAndWeather(tod); syncTimeUI();
}
scrollStoryBtn?.addEventListener('click', () => {
  scrollStoryMode = !scrollStoryMode;
  scrollStoryBtn.classList.toggle('active', scrollStoryMode);
  scrollStoryBtn.textContent = scrollStoryMode ? '滚轮叙事穿行千年 · 开' : '滚轮叙事穿行千年 · 关';
  if (scrollStoryMode) {
    overviewMode = false; viewMode = 'scroll'; syncViewButtons();
    camera.fov = 24; camera.updateProjectionMatrix();
    railTarget = railNow = THREE.MathUtils.clamp((camTarget.x + 144) / 612, 0, 1);
    showToast('已开启滚轮叙事：拨动滚轮顺千年汴河丝滑穿行');
  } else {
    showToast('已恢复滚轮缩放景别');
  }
});

/* ───────── 桌面键鼠 + 移动端多点触控（单指环绕 / 双指缩放与沿河平移） ───────── */
const activePointers = new Map();
let dragging = false, panMode = false, lx = 0, ly = 0, downX = 0, downY = 0;
let prevPinchDist = 0, prevPinchMidX = 0, prevPinchMidY = 0, wasMultiTouch = false;

function hideHintNow() {
  const hb = document.getElementById('hintBar');
  if (hb) hb.style.opacity = '0';
}

canvas.addEventListener('pointerdown', (e) => {
  if (introOpen) return;
  cancelCameraFlight();
  hideHintNow();
  closeCurateDrawer();
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.setPointerCapture(e.pointerId);
  if (viewMode === 'cruise' || viewMode === 'boat') {
    viewMode = 'scroll'; camera.fov = 24; camera.updateProjectionMatrix(); syncViewButtons();
  }
  if (activePointers.size === 1) {
    dragging = true; wasMultiTouch = false;
    lx = downX = e.clientX; ly = downY = e.clientY;
    panMode = e.button === 2 || e.button === 1 || e.shiftKey;
    canvas.classList.add('dragging');
  } else if (activePointers.size === 2) {
    wasMultiTouch = true; dragging = false;
    const pts = [...activePointers.values()];
    prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    prevPinchMidX = (pts[0].x + pts[1].x) * 0.5;
    prevPinchMidY = (pts[0].y + pts[1].y) * 0.5;
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (!activePointers.has(e.pointerId)) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePointers.size === 2) {
    overviewMode = false;
    const pts = [...activePointers.values()];
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    const midX = (pts[0].x + pts[1].x) * 0.5;
    const midY = (pts[0].y + pts[1].y) * 0.5;
    if (prevPinchDist > 8) {
      tDist = Math.max(16, Math.min(640, tDist * (prevPinchDist / Math.max(8, dist))));
    }
    const dx = midX - prevPinchMidX, dy = midY - prevPinchMidY;
    const sc = camDist * 0.0016;
    const cosA = Math.cos(camAz), sinA = Math.sin(camAz);
    tPos.x = Math.max(-205, Math.min(555, tPos.x - (dx * cosA + dy * sinA) * sc));
    tPos.z = Math.max(-52, Math.min(44, tPos.z - (-dx * sinA + dy * cosA) * sc));
    prevPinchDist = dist; prevPinchMidX = midX; prevPinchMidY = midY;
    return;
  }
  if (!dragging) return;
  const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
  if (viewMode === 'qinggong') {
    fpYaw -= dx * 0.0046;
    fpPitch = Math.max(-0.52, Math.min(0.85, fpPitch - dy * 0.0038));
    return;
  }
  if (panMode) {
    overviewMode = false;
    const sc = camDist * 0.0014;
    const cosA = Math.cos(camAz), sinA = Math.sin(camAz);
    tPos.x = Math.max(-205, Math.min(555, tPos.x - (dx * cosA + dy * sinA) * sc));
    tPos.z = Math.max(-52, Math.min(44, tPos.z - (-dx * sinA + dy * cosA) * sc));
  } else {
    tAz -= dx * 0.0048;
    tEl = Math.max(0.08, Math.min(1.02, tEl + dy * 0.0038));
  }
});
function endDrag(e) {
  const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
  activePointers.delete(e.pointerId);
  if (activePointers.size === 0) {
    dragging = false; canvas.classList.remove('dragging');
  } else if (activePointers.size === 1) {
    const rem = [...activePointers.values()][0];
    lx = rem.x; ly = rem.y; dragging = true;
  }
  try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
  // 诗意交互笔触：寻宝彩蛋集印 · 点水面放河灯奏古琴 · 点树冠震落飞花 · 点夜空放中式烟花与孔明灯
  if (!introOpen && !wasMultiTouch && !exhibition.isActive() && moved < 8 && (e.button === 0 || e.pointerType === 'touch')) {
    scrollPass.uniforms.uInkPos.value.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
    inkBloomAge = 0.0;
    ndcPt.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndcPt, camera);
    // 1. 优先检测是否点中 8 枚隐藏寻宝彩蛋
    const eggHits = raycaster.intersectObjects(spectacles.eggHitMeshes, false);
    if (eggHits.length > 0) {
      const eid = eggHits[0].object.userData.eggId;
      if (eid) { collectEasterEgg(eid); return; }
    }
    const hits = raycaster.intersectObject(riverMesh, false);
    if (hits.length > 0) {
      const pt = hits[0].point;
      spawnWaterRipple(pt.x, pt.z);
      spawnRiverLantern(pt.x, pt.z, true);
      AUDIO.pluckGuqin();
      return;
    }
    const treeHits = raycaster.intersectObjects(trees, true);
    if (treeHits.length > 0) {
      const pt = treeHits[0].point;
      spawnCanopyBurst(pt.x, pt.y + 0.4, pt.z, weather === 'snow');
      AUDIO.playPetalRustle();
      return;
    }
    if (ndcPt.y > 0.12) {
      const pt = new THREE.Vector3();
      raycaster.ray.at(Math.min(82, camDist * 0.92), pt);
      const ekClick = eraKeyOfX(camTarget.x);
      if (currentNight > 0.30 || ekClick === 'mod' || ekClick === 'cyber') {
        spectacles.launchFirework(pt.x, Math.max(22, pt.y), pt.z, true);
        showToast('已在天际绽放一朵定制中式烟花！');
      } else {
        spawnUserSkyLantern(pt.x, Math.max(5.5, pt.y), pt.z);
        AUDIO.playSkyLanternChime();
        showToast('已放飞一盏祈愿孔明灯');
      }
    }
  }
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', (e) => {
  if (introOpen || viewMode === 'qinggong') return;
  cancelCameraFlight();
  hideHintNow();
  e.preventDefault();
  overviewMode = false;
  if (scrollStoryMode) {
    railTarget = THREE.MathUtils.clamp(railTarget + e.deltaY * 0.00038, 0, 1);
  } else {
    tDist = Math.max(16, Math.min(820, tDist * Math.exp(e.deltaY * 0.001)));
  }
}, { passive: false });

/* ───────── 外部高精 .glb 雕塑资产热替换插槽（放入 assets/models/ 并在 manifest.json 登记即可无痛替换） ───────── */
(function loadExternalSculptures() {
  const gltfLoader = new GLTFLoader();
  const SLOT_TARGETS = {
    hero_ship:      { obj: heroShip,    targetLen: 13.4 },
    rainbow_bridge: { obj: bridgeGroup, targetLen: 20.5 },
    sunyang_tavern: { obj: zhengDian,   targetLen: 16.0 },
  };
  fetch('assets/models/manifest.json')
    .then(r => (r.ok ? r.json() : null))
    .then(cfg => {
      if (!cfg || !cfg.slots) return;
      for (const [slotKey, entry] of Object.entries(cfg.slots)) {
        const meta = SLOT_TARGETS[slotKey];
        if (!meta || !entry || !entry.file) continue;
        gltfLoader.load(`assets/models/${entry.file}`, (gltf) => {
          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const s = (entry.scale ?? (meta.targetLen / maxDim));
          root.scale.setScalar(s);
          root.traverse(o => {
            if (o.isMesh) {
              o.castShadow = o.receiveShadow = true;
              if (o.material) attachSnowHook(o.material, 0.78);
            }
          });
          if (entry.offset) root.position.set(...entry.offset);
          if (entry.rotY) root.rotation.y = entry.rotY;
          meta.obj.clear();
          meta.obj.add(root);
        });
      }
    })
    .catch(() => {});
})();

const keysDown = new Set();
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (viewMode === 'qinggong') exitQinggong();
    if (exhibition.isActive()) exhibition.stop();
    closeCard(); closeStoryDrawer(); closeCurateDrawer(); closeTreasureDrawer();
    toggleZen(false); document.body.classList.remove('studio-open');
  }
  if ((e.key === 'h' || e.key === 'H') && document.activeElement?.tagName !== 'INPUT') toggleZen();
  if ((e.key === 'f' || e.key === 'F') && document.activeElement?.tagName !== 'INPUT' && !introOpen) {
    if (viewMode === 'qinggong') exitQinggong(); else enterQinggong();
  }
  if (e.code === 'Space' && viewMode === 'qinggong' && !introOpen) {
    e.preventDefault();
    triggerQinggongJump();
  }
  keysDown.add(e.key.toLowerCase());
});
window.addEventListener('keyup', (e) => keysDown.delete(e.key.toLowerCase()));

/* ───────── 四代时空动态声景交响（audio.js）与全卷奇观/烟花/寻宝（spectacles.js） ───────── */
const AUDIO = createSoundscapeEngine(() => ({ weather, night: currentNight, tod }));
const spectacles = buildSpectacles({ scene, GROUND_Y, soundscape: AUDIO });
const sndBtn = document.getElementById('sndBtn');
sndBtn.addEventListener('click', () => {
  const on = AUDIO.toggle();
  sndBtn.classList.toggle('active', on);
  sndBtn.textContent = on ? '♪ 清音·开' : '♪ 清音';
  showToast(on ? '四代时空动态声景已开启' : '声景已静音');
});

/* ───────── 第一人称踏街与宋式「飞檐轻功二段跳」漫游模式 ───────── */
const fpPos = new THREE.Vector3(-142, GROUND_Y, -12.2);
let fpVelY = 0, fpYaw = 0, fpPitch = 0.04, fpJumps = 0;
const qinggongBtn = document.getElementById('qinggongBtn');
const fpExitBtn = document.getElementById('fpExitBtn');

function getFpFloorY(x, z) {
  // 1. 北宋无柱木拱虹桥（精准旋转至桥身局部坐标，严格贴合 bridgeArcY 拱形桥面零穿模！）
  const dx0 = x + 142, dz0 = z;
  const cR = Math.cos(-BRIDGE_CFG.rotY), sR = Math.sin(-BRIDGE_CFG.rotY);
  const blx = dx0 * cR - dz0 * sR;
  const blz = dx0 * sR + dz0 * cR;
  const halfSpan = BRIDGE_CFG.span * 0.5;
  if (Math.abs(blx) <= BRIDGE_CFG.width * 0.5 + 0.35 && Math.abs(blz) <= halfSpan + 1.8) {
    if (Math.abs(blz) <= halfSpan) {
      const u = THREE.MathUtils.clamp((blz + halfSpan) / BRIDGE_CFG.span, 0, 1);
      return bridgeArcY(u) + BRIDGE_CFG.deckThick * 0.5 + 0.06;
    }
    // 桥头引坡平滑衔接青石地面
    const rampK = 1 - Math.min(1, (Math.abs(blz) - halfSpan) / 1.8);
    const edgeY = bridgeArcY(blz < 0 ? 0 : 1) + BRIDGE_CFG.deckThick * 0.5 + 0.06;
    return THREE.MathUtils.lerp(GROUND_Y, edgeY, rampK);
  }

  // 2. 民国钢桁架桥 (x=-40) / 80s人民大桥 (x=60) / 当代斜拉云桥 (x=158) / 赛博量子光桥 (x=456) 桥面与引坡
  const flatBridges = [
    { cx: -40, hw: 2.85, hs: 9.3, ramp: 2.3, top: GROUND_Y + 1.58 },
    { cx:  60, hw: 3.15, hs: 9.3, ramp: 2.3, top: GROUND_Y + 1.44 },
    { cx: 158, hw: 3.25, hs: 9.5, ramp: 2.4, top: GROUND_Y + 1.70 },
    { cx: 456, hw: 3.25, hs: 9.8, ramp: 2.6, top: GROUND_Y + 1.84 },
  ];
  for (const b of flatBridges) {
    if (Math.abs(x - b.cx) <= b.hw && Math.abs(z) <= b.hs + b.ramp) {
      if (Math.abs(z) <= b.hs) return b.top;
      const rk = 1 - Math.min(1, (Math.abs(z) - b.hs) / b.ramp);
      return THREE.MathUtils.lerp(GROUND_Y, b.top, rk);
    }
  }

  // 3. 当代东湾星河双弧步行桥 (x=234) 弧形桥面
  if (Math.abs(x - 234) <= 2.45 && Math.abs(z) <= 10.6) {
    const u = THREE.MathUtils.clamp((z + 9.8) / 19.6, 0, 1);
    return GROUND_Y + 0.52 + Math.sin(u * Math.PI) * 1.45;
  }

  // 4. 汴河水面（未在桥上时触发「轻功水上漂」凌波踏浪！）
  if (Math.abs(z) < 7.55) return 0.16;

  // 5. 沿岸建筑屋顶面（需空格轻功跳起才可登顶，平地行走自动墙体碰撞不穿墙！）
  if (Math.abs(z) > 18.4 && Math.abs(z) < 27.5) {
    if (x < -92) return GROUND_Y + 6.9;      // 北宋瓦顶
    if (x < 10)  return GROUND_Y + 9.7;      // 民国骑楼屋顶
    if (x < 110) return GROUND_Y + 11.4;     // 80年代楼顶
    return GROUND_Y + 6.4;                   // 当代艺术馆屋顶
  }
  return GROUND_Y;
}
function enterQinggong(startX, startZ) {
  if (exhibition.isActive()) exhibition.stop();
  closeCurateDrawer(); closeStoryDrawer(); closeTreasureDrawer();
  viewMode = 'qinggong';
  document.body.classList.add('fp-mode');
  qinggongBtn?.classList.add('active');
  camera.fov = 52; camera.updateProjectionMatrix();
  const sx = startX ?? THREE.MathUtils.clamp(camTarget.x, -195, 550);
  const sz = startZ ?? -12.4;
  fpPos.set(sx, getFpFloorY(sx, sz), sz);
  fpVelY = 0; fpJumps = 0;
  fpYaw = Math.abs(sz) < 10 ? 0 : -Math.PI * 0.5; fpPitch = 0.04;
  showToast('已进入轻功漫游：WASD 踏街 · 空格轻功二段跳上屋顶！');
}
function exitQinggong() {
  if (viewMode !== 'qinggong') return;
  viewMode = 'scroll'; syncViewButtons();
  document.body.classList.remove('fp-mode');
  qinggongBtn?.classList.remove('active');
  camera.fov = 24; camera.updateProjectionMatrix();
  tPos.set(THREE.MathUtils.clamp(fpPos.x, -195, 550), 3.6, THREE.MathUtils.clamp(fpPos.z, -44, 38));
  tDist = 48; tEl = 0.28;
  showToast('已退回长卷游览视角');
}
function triggerQinggongJump() {
  if (fpJumps >= 2) return;
  fpVelY = fpJumps === 0 ? 11.8 : 11.0;
  fpJumps++;
  AUDIO.playQinggongSfx();
  spawnWaterRipple(fpPos.x, fpPos.z);
  showToast(fpJumps === 1 ? '轻功腾空！' : '二段轻功 · 踏云登檐！');
}
qinggongBtn?.addEventListener('click', () => { if (viewMode === 'qinggong') exitQinggong(); else enterQinggong(); });
fpExitBtn?.addEventListener('click', exitQinggong);

/* ───────── 燃放烟花 & 一键召唤奥特曼十字大招按钮 ───────── */
document.getElementById('fireworkBtn')?.addEventListener('click', () => {
  closeCurateDrawer();
  if (currentNight < 0.4) { tod = 0.90; playing = false; applyTimeAndWeather(tod); syncTimeUI(); }
  const bx = THREE.MathUtils.clamp(camTarget.x, -180, 340);
  spectacles.launchFirework(bx - 12, 42, -18, true);
  setTimeout(() => spectacles.launchFirework(bx + 14, 52, -24, true), 380);
  setTimeout(() => spectacles.launchFirework(bx + 2, 46, -16, false), 760);
  showToast('烟花绽放！点击夜空任意位置也可随时燃放');
});

document.getElementById('ultraUltBtn')?.addEventListener('click', () => {
  closeCurateDrawer(); closeStoryDrawer(); closeTreasureDrawer();
  if (viewMode === 'qinggong') exitQinggong();
  focusStory('ultraman', false);
  if (scene.userData.triggerUltramanUlt) scene.userData.triggerUltramanUlt();
  AUDIO.playUltramanBeamSfx();
  showToast('胸口红灯急警！奥特曼蓄能释放十字「斯派修姆光线」！！');
});

/* ───────── 「千年寻宝 · 8 枚隐藏彩蛋集印」面板与收集逻辑 ───────── */
const treasureDrawer = document.getElementById('treasureDrawer');
const treasureListEl = document.getElementById('treasureList');
const treasureBtn = document.getElementById('treasureBtn');
const treasureCountEl = document.getElementById('treasureCount');
const treasureSealBanner = document.getElementById('treasureSealBanner');
const foundEggs = new Set();

function closeTreasureDrawer() {
  treasureDrawer?.classList.remove('open');
  treasureBtn?.classList.remove('active');
}
function renderTreasureList() {
  if (!treasureListEl) return;
  treasureListEl.innerHTML = '';
  for (const egg of spectacles.TREASURE_EGGS) {
    const ok = foundEggs.has(egg.id);
    const btn = document.createElement('button');
    btn.className = 'egg-item' + (ok ? ' found' : '');
    btn.innerHTML = `<div class="egg-top"><span class="egg-name">${egg.era} · ${egg.name}</span><span class="egg-badge">${ok ? '已集印 ✓' : '寻迹定位'}</span></div><div class="egg-hint">${egg.hint}</div>`;
    btn.addEventListener('click', () => {
      if (viewMode === 'qinggong') exitQinggong();
      overviewMode = false; viewMode = 'scroll'; syncViewButtons();
      camera.fov = 24; camera.updateProjectionMatrix();
      tPos.set(egg.p[0], 2.2, egg.p[2]); tAz = 0.22; tEl = 0.28; tDist = 20;
      closeTreasureDrawer();
      showToast(ok ? `已集印：${egg.name}` : `寻宝线索：请点击场景中的「${egg.name}」收集印章！`);
    });
    treasureListEl.appendChild(btn);
  }
  const n = foundEggs.size, total = spectacles.TREASURE_EGGS.length;
  if (treasureCountEl) treasureCountEl.textContent = `${n} / ${total}`;
  if (treasureBtn) treasureBtn.textContent = n >= total ? `大藏家金印 ${n}/${total}` : `寻宝集印 ${n}/${total}`;
  treasureSealBanner?.classList.toggle('unlocked', n >= total);
}
function collectEasterEgg(eggId) {
  const egg = spectacles.TREASURE_EGGS.find(e => e.id === eggId);
  if (!egg) return;
  const isNew = !foundEggs.has(eggId);
  foundEggs.add(eggId);
  spectacles.markEggFound(eggId);
  AUDIO.playTreasureSfx();
  spectacles.launchFirework(egg.p[0], 14, egg.p[2], false);
  renderTreasureList();
  if (foundEggs.size === spectacles.TREASURE_EGGS.length && isNew) {
    showToast('恭喜集齐全部 8 枚隐藏彩蛋！解锁【千年寻宝大藏家】金印！');
    treasureDrawer?.classList.add('open');
  } else {
    showToast(isNew ? `寻宝成功！已集印「${egg.name}」(${foundEggs.size}/${spectacles.TREASURE_EGGS.length})` : `已收集彩蛋：${egg.name}`);
  }
}
renderTreasureList();
treasureBtn?.addEventListener('click', () => {
  closeCurateDrawer(); closeStoryDrawer();
  const op = !treasureDrawer.classList.contains('open');
  treasureDrawer.classList.toggle('open', op);
  treasureBtn.classList.toggle('active', op);
});

/* ───────── 美术馆「展厅大片」自动策展与短片录制（exhibition.js） ───────── */
const exhibition = createExhibitionDirector({
  getCanvas: () => renderer.domElement,
  toast: showToast,
  setWeather(w) {
    weather = w;
    document.querySelectorAll('#topTools button[data-w]').forEach(x => x.classList.toggle('active', x.dataset.w === w));
    applyTimeAndWeather(tod);
  },
  setArtStyle(st) { setArtStyle(st, true, false); },
  setTod(v) { tod = v; applyTimeAndWeather(tod); syncTimeUI(); },
  setCamera(c, snap) {
    overviewMode = false;
    viewMode = 'scroll';
    camera.fov = 24; camera.updateProjectionMatrix();
    tPos.set(c.x, c.y, c.z); tAz = c.az; tEl = c.el; tDist = c.dist;
    if (snap) { camTarget.copy(tPos); camAz = tAz; camEl = tEl; camDist = tDist; }
  },
  onStart() {
    closeCard(); closeStoryDrawer(); toggleZen(false);
    document.body.classList.remove('studio-open');
    playing = false;
  },
  onStop() {
    setArtStyle('silk', true, false);
    showToast('已退出展厅自动巡展');
  },
});
document.getElementById('exhibitBtn').addEventListener('click', () => exhibition.start(0));
document.getElementById('exNextBtn').addEventListener('click', () => exhibition.nextAct());
document.getElementById('exRecBtn').addEventListener('click', () => exhibition.toggleRecord());
document.getElementById('exExitBtn').addEventListener('click', () => exhibition.stop());

/* ───────── 十二时辰滑块 ───────── */
const tlEl = document.getElementById('tl');
const playBtn = document.getElementById('playBtn');
const shichenEl = document.getElementById('shichen');
const clockEl = document.getElementById('clock');
const shichenBadge = document.getElementById('shichenBadge');
const ticksEl = document.getElementById('ticks');
const tickSpans = [];
for (let i = 0; i < 13; i++) {
  const sp = document.createElement('span');
  sp.textContent = SHICHEN[i % 12];
  sp.style.left = `${(i / 12) * 100}%`;
  ticksEl.appendChild(sp); tickSpans.push(sp);
}
let tod = 0.375, playing = false, scrubbing = false;
function syncTimeUI() {
  if (!scrubbing) tlEl.value = String(Math.round(tod * 1000));
  const h = tod * 24, hh = Math.floor(h) % 24, mm = Math.floor((h - Math.floor(h)) * 60);
  const idx = Math.floor(((h + 1) % 24) / 2);
  const scStr = SHICHEN[idx] + ((((h + 1) % 24) % 2) < 1 ? '初' : '正');
  shichenEl.textContent = scStr;
  clockEl.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  shichenBadge.textContent = `${scStr} · ${currentMoodLabel}`;
  tickSpans.forEach((sp, i) => sp.classList.toggle('now', i < 12 && i === idx));
}
tlEl.addEventListener('input', () => {
  tod = Number(tlEl.value) / 1000; playing = false;
  playBtn.classList.remove('playing'); playBtn.textContent = '▶ 流转';
  applyTimeAndWeather(tod); syncTimeUI();
});
tlEl.addEventListener('pointerdown', () => { scrubbing = true; });
tlEl.addEventListener('pointerup', () => { scrubbing = false; });
playBtn.addEventListener('click', () => {
  playing = !playing;
  playBtn.classList.toggle('playing', playing);
  playBtn.textContent = playing ? '❚❚ 暂停' : '▶ 流转';
});

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  composer.setSize(w, h); bloomPass.setSize(Math.round(w * 0.5), Math.round(h * 0.5));
  scrollPass.uniforms.uResolution.value.set(w, h);
}
window.addEventListener('resize', resize);
resize();

/* ───────── 主循环 ───────── */
const clock = new THREE.Clock();
const projVec = new THREE.Vector3();
let frameIdx = 0;
let lastEnvTod = -1, lastEnvWeather = '', lastEnvSnow = -1;

function tick() {
  frameIdx++;
  const dt = Math.min(0.05, clock.getDelta());
  const t = clock.elapsedTime;

  if (!introOpen && viewMode !== 'qinggong') {
    const spd = 28 * dt;
    if (keysDown.has('a') || keysDown.has('arrowleft'))  { cancelCameraFlight(); tPos.x = Math.max(-205, tPos.x - spd); }
    if (keysDown.has('d') || keysDown.has('arrowright')) { cancelCameraFlight(); tPos.x = Math.min(555,  tPos.x + spd); }
    if (keysDown.has('w') || keysDown.has('arrowup'))    { cancelCameraFlight(); tPos.z = Math.max(-52,  tPos.z - spd * 0.6); }
    if (keysDown.has('s') || keysDown.has('arrowdown'))  { cancelCameraFlight(); tPos.z = Math.min(44,   tPos.z + spd * 0.6); }
  }
  if (introOpen) {
    tAz = INTRO_CAM.az + Math.sin(t * 0.14) * 0.06;
    tPos.x = INTRO_CAM.x + Math.sin(t * 0.11) * 1.8;
  } else if (viewMode === 'cruise') {
    cancelCameraFlight();
    tPos.x += dt * 9.2;
    if (tPos.x > 548) tPos.x = -182;
    tAz = 0.14 + Math.sin(t * 0.10) * 0.08;
  }

  // 美术馆自动策展模式优先接管镜头与昼夜晴雨流转
  if (exhibition.isActive()) exhibition.update(dt, false);
  else if (scrollStoryMode && !introOpen && viewMode !== 'qinggong') {
    railNow += (railTarget - railNow) * Math.min(1, dt * 4.6);
    if (Math.abs(railTarget - railNow) > 0.0002) applyScrollRail(railNow);
  }

  // 第一人称踏街 & 宋式「飞檐轻功二段跳」漫游物理（精准贴合五座大桥桥面 + 建筑防穿墙碰撞！）
  if (!introOpen && viewMode === 'qinggong') {
    const walkSpd = (keysDown.has('shift') ? 17.5 : 10.5) * dt;
    const fwdX = Math.sin(fpYaw), fwdZ = Math.cos(fpYaw);
    const rgtX = -Math.cos(fpYaw), rgtZ = Math.sin(fpYaw);
    let nx = fpPos.x, nz = fpPos.z;
    if (keysDown.has('w') || keysDown.has('arrowup'))    { nx += fwdX * walkSpd; nz += fwdZ * walkSpd; }
    if (keysDown.has('s') || keysDown.has('arrowdown'))  { nx -= fwdX * walkSpd; nz -= fwdZ * walkSpd; }
    if (keysDown.has('d') || keysDown.has('arrowright')) { nx += rgtX * walkSpd; nz += rgtZ * walkSpd; }
    if (keysDown.has('a') || keysDown.has('arrowleft'))  { nx -= rgtX * walkSpd; nz -= rgtZ * walkSpd; }
    nx = THREE.MathUtils.clamp(nx, -202, 558);
    nz = THREE.MathUtils.clamp(nz, -46, 38);

    // 墙体防穿模：若目标位置地面高出当前脚底 > 1.6m（建筑高墙而非桥面引坡），阻挡水平穿墙（按空格轻功可跃上屋顶！）
    const nextFloor = getFpFloorY(nx, nz);
    if (nextFloor - fpPos.y <= 1.65) {
      fpPos.x = nx; fpPos.z = nz;
    } else {
      // 分轴滑动，贴墙移动依然丝滑不卡死
      if (getFpFloorY(nx, fpPos.z) - fpPos.y <= 1.65) fpPos.x = nx;
      else if (getFpFloorY(fpPos.x, nz) - fpPos.y <= 1.65) fpPos.z = nz;
    }

    const floorY = getFpFloorY(fpPos.x, fpPos.z);
    fpVelY -= 24.0 * dt;
    fpPos.y += fpVelY * dt;
    if (fpPos.y <= floorY) {
      fpPos.y = floorY; fpVelY = 0; fpJumps = 0;
    }
    // 轻功水上漂步步生涟漪
    if (floorY < 0.25 && fpPos.y < 0.25 && (Math.abs(nx - fpPos.x) < 0.001) && (keysDown.has('w') || keysDown.has('s') || keysDown.has('a') || keysDown.has('d')) && frameIdx % 14 === 0) {
      spawnWaterRipple(fpPos.x, fpPos.z);
    }
    const eyeY = fpPos.y + 1.68;
    camera.position.set(fpPos.x, eyeY, fpPos.z);
    camTarget.set(
      fpPos.x + Math.sin(fpYaw) * Math.cos(fpPitch) * 18,
      eyeY + Math.sin(fpPitch) * 18,
      fpPos.z + Math.cos(fpYaw) * Math.cos(fpPitch) * 18
    );
    camera.lookAt(camTarget);
  } else if (!introOpen && viewMode === 'boat') {
    boatPovX += dt * 5.2;
    if (boatPovX > 550) boatPovX = -190;
    const swayZ = Math.sin(t * 0.55) * 0.9;
    const bobY = 1.68 + Math.sin(t * 1.55) * 0.07;
    camera.position.set(boatPovX, bobY, swayZ);
    camTarget.set(boatPovX + 26, 2.8 + Math.cos(t * 0.45) * 0.35, swayZ * 0.4);
    camera.lookAt(camTarget);
  } else {
    if (camFlight) {
      camFlight.t += dt;
      const u = Math.min(1, camFlight.t / camFlight.dur);
      // 五次 Smootherstep：起步如丝、中段优雅拉升掠过长河、落地极柔无顿挫！
      const s = u * u * u * (u * (u * 6 - 15) + 10);
      const arc = Math.sin(u * Math.PI);
      const f = camFlight.from, dst = camFlight.to;
      camTarget.set(
        THREE.MathUtils.lerp(f.x, dst.x, s),
        THREE.MathUtils.lerp(f.y, dst.y, s) + arc * camFlight.arcLift,
        THREE.MathUtils.lerp(f.z, dst.z, s)
      );
      camAz = THREE.MathUtils.lerp(f.az, dst.az, s);
      camEl = THREE.MathUtils.lerp(f.el, dst.el, s) + arc * (camFlight.arcPull > 10 ? 0.06 : 0);
      camDist = THREE.MathUtils.lerp(f.dist, dst.dist, s) + arc * camFlight.arcPull;
      if (u >= 1) camFlight = null;
    } else {
      const damp = Math.min(1, dt * 5.6);
      camAz += (tAz - camAz) * damp; camEl += (tEl - camEl) * damp; camDist += (tDist - camDist) * damp;
      camTarget.lerp(tPos, damp);
    }

    const ce = Math.cos(camEl), se = Math.sin(camEl);
    camera.position.set(
      camTarget.x + camDist * ce * Math.sin(camAz),
      camTarget.y + camDist * se,
      camTarget.z + camDist * ce * Math.cos(camAz)
    );
    camera.lookAt(camTarget);
  }

  // 平滑过渡积雪覆盖、四大东方画派滤镜、雨雪自动撑伞与丁达尔光束时间
  const snowGoal = weather === 'snow' ? 1.0 : 0.0;
  SNOW_UNIFORM.value += (snowGoal - SNOW_UNIFORM.value) * Math.min(1, dt * 1.8);
  const sLerp = Math.min(1, dt * 3.2);
  styleW.qinglv += ((artStyle === 'qinglv' ? 1 : 0) - styleW.qinglv) * sLerp;
  styleW.ink    += ((artStyle === 'ink'    ? 1 : 0) - styleW.ink)    * sLerp;
  styleW.gold   += ((artStyle === 'gold'   ? 1 : 0) - styleW.gold)   * sLerp;
  scrollPass.uniforms.uBlueGreen.value = styleW.qinglv;
  scrollPass.uniforms.uInk.value = styleW.ink;
  scrollPass.uniforms.uGold.value = styleW.gold;
  scrollPass.uniforms.uTime.value = t;
  inkBloomAge = Math.min(10.0, inkBloomAge + dt);
  scrollPass.uniforms.uInkAge.value = inkBloomAge;
  lensRadNow += ((lensOn && !introOpen ? 0.27 : 0.0) - lensRadNow) * Math.min(1, dt * 6.0);
  lensUvNow.lerp(lensUvTarget, Math.min(1, dt * 11.0));
  scrollPass.uniforms.uLensRad.value = lensRadNow;
  scrollPass.uniforms.uLensPos.value.copy(lensUvNow);
  tyndall.uniforms.uTime.value = t;

  const umbGoal = (weather === 'rain' || weather === 'snow') ? 1.0 : 0.0;
  umbrellaAmt += (umbGoal - umbrellaAmt) * Math.min(1, dt * 2.8);
  const umbVisible = umbrellaAmt > 0.02;
  const umbEase = umbrellaAmt * umbrellaAmt * (3 - 2 * umbrellaAmt);

  // 自动识别当前镜头所处时代（全景模式时保持“全卷总览”）
  if (!introOpen && !overviewMode && camDist < 340) {
    const ek = eraKeyOfX(camTarget.x);
    if (ek !== activeEraKey) {
      activeEraKey = ek;
      document.getElementById('chapterBadge').textContent = CHAPTERS[ek].name;
      document.querySelectorAll('#chapList .chap-btn').forEach(b => b.classList.toggle('active', b.dataset.chap === ek));
    }
  }

  // 按镜头横坐标 X 连续丝滑计算赛博未来氛围权重（x = 340 → 415 无级渐入，告别硬切！）
  const cyberGoal = overviewMode ? 0 : THREE.MathUtils.smoothstep(camTarget.x, 336, 412);
  const prevCyber = cyberBlend;
  cyberBlend += (cyberGoal - cyberBlend) * Math.min(1, dt * 3.8);
  if (Math.abs(cyberBlend - cyberGoal) < 0.0005) cyberBlend = cyberGoal;

  if (playing && !scrubbing) tod = (tod + dt / 180) % 1;
  if (Math.abs(tod - lastEnvTod) > 0.0002 || weather !== lastEnvWeather || Math.abs(SNOW_UNIFORM.value - lastEnvSnow) > 0.005 || Math.abs(cyberBlend - prevCyber) > 0.0004) {
    lastEnvTod = tod; lastEnvWeather = weather; lastEnvSnow = SNOW_UNIFORM.value;
    applyTimeAndWeather(tod);
    syncTimeUI();
  }
  AUDIO.tick(dt, activeEraKey);

  waterU.uTime.value = t;
  shanshuiClouds.update(t, dt, skyUniforms.uBot.value, currentNight, weather);
  skyDome.position.set(camTarget.x, 0, camTarget.z);
  sunLight.position.set(
    camTarget.x + skyUniforms.uSunDir.value.x * 84,
    Math.max(28, skyUniforms.uSunDir.value.y * 94),
    camTarget.z + skyUniforms.uSunDir.value.z * 84
  );
  sunLight.target.position.set(camTarget.x, 0, camTarget.z);
  sunLight.target.updateMatrixWorld();

  // 北宋大船、船工、桥上人群、花轿、牛车、骆驼
  heroShip.position.y = 0.08 + Math.sin(t * 1.4) * 0.045;
  heroShip.rotation.z = Math.sin(t * 1.1) * 0.018;
  for (const c of heroShip.userData.crew) { c.phase += dt * 3.4; animateSongPerson(c.mesh, c.phase, c.mode); }
  for (const bw of bridgeWavers) { bw.phase += dt * 3.2; animateSongPerson(bw.mesh, bw.phase, 'wave'); }

  for (const rb of riverBoats) {
    rb.mesh.position.y = 0.07 + Math.sin(t * 1.2 + rb.phase) * 0.035;
    if (!rb.moored) {
      rb.mesh.position.x += rb.dir * rb.speed * dt;
      if (rb.mesh.position.x > rb.maxX) rb.mesh.position.x = rb.minX;
      if (rb.mesh.position.x < rb.minX) rb.mesh.position.x = rb.maxX;
    }
    animateSongPerson(rb.mesh.userData.boatman, t * 2.4 + rb.phase, 'pole');
    rb.mesh.userData.oar.rotation.x = Math.sin(t * 2.4 + rb.phase) * 0.25;
  }

  sedan.position.x = -184 + Math.sin(t * 0.16) * 5;
  sedan.position.y = GROUND_Y + Math.abs(Math.sin(t * 4.2)) * 0.04;
  for (const b of sedan.userData.bearers) animateSongPerson(b, t * 4.2, 'walk');

  songCart.position.x += dt * 0.7;
  if (songCart.position.x > -98) songCart.position.x = -182;
  for (const wh of songCart.userData.wheels) wh.rotation.y += dt * 1.8;

  caravanGroup.position.x -= dt * 0.55;
  if (caravanGroup.position.x < -104) caravanGroup.position.x = -86;
  caravanCamels.forEach((cm, idx) => cm.userData.legs.forEach((lg, li) => {
    lg.rotation.z = Math.sin(t * 2.8 + idx + (li % 2 ? Math.PI : 0)) * 0.24;
  }));
  animateSongPerson(groom, t * 3.0, 'walk');

  // 民国 / 80s / 当代车流与骑行者
  for (const mv of movers) {
    mv.x += mv.dir * mv.speed * dt;
    if (mv.x > mv.maxX) mv.x = mv.minX;
    if (mv.x < mv.minX) mv.x = mv.maxX;
    mv.mesh.position.x = mv.x;
    if (mv.puller) { mv.phase += dt * mv.speed * 3.6; animateSongPerson(mv.puller, mv.phase, 'walk'); }
  }

  // 四代步行人群（视距剔除：125m 以外远端行人免做骨骼动画，大幅节省 CPU）
  for (const w of streetWalkers) {
    w.x += w.dir * w.speed * dt;
    if (w.x > w.maxX) w.x = w.minX; else if (w.x < w.minX) w.x = w.maxX;
    if (!overviewMode && Math.abs(w.x - camTarget.x) > 125) continue;
    w.phase += dt * w.speed * 5.6;
    w.mesh.position.set(w.x, GROUND_Y, w.z);
    w.mesh.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    animateSongPerson(w.mesh, w.phase, 'walk');
  }
  for (const bw of bridgeWalkers) {
    bw.u += bw.dir * bw.speed * dt;
    if (bw.u > 0.96) { bw.u = 0.96; bw.dir = -1; }
    if (bw.u < 0.04) { bw.u = 0.04; bw.dir = 1; }
    bw.phase += dt * 4.8;
    bw.mesh.position.set(bw.offX, bridgeArcY(bw.u) + BRIDGE_CFG.deckThick * 0.5, -BRIDGE_CFG.span * 0.5 + bw.u * BRIDGE_CFG.span);
    bw.mesh.rotation.y = bw.dir > 0 ? 0 : Math.PI;
    animateSongPerson(bw.mesh, bw.phase, 'walk');
  }
  // 雨雪天四代行人同步抬手开合时代雨伞
  for (const p of umbrellaOwners) {
    const u = p.userData;
    u.rainUmbrella.visible = umbVisible;
    if (umbVisible) {
      u.rainUmbrella.scale.setScalar(0.05 + umbEase * 0.95);
      u.armRPivot.rotation.x = -0.82 * umbEase;
    }
  }
  for (const sv of stallVendors) animateSongPerson(sv.mesh, t * 1.4 + sv.phase, 'idle');

  // 树木与酒帘微风摇曳（仅更新视野邻近区域树木）
  for (const tr of trees) {
    if (!overviewMode && Math.abs(tr.position.x - camTarget.x) > 135) continue;
    const ph = tr.userData.phase;
    tr.userData.canopy.rotation.z = Math.sin(t * 0.85 + ph) * 0.04;
    tr.userData.canopy.rotation.x = Math.cos(t * 0.65 + ph) * 0.025;
  }
  for (const bn of banners) bn.rotation.z = Math.sin(t * 1.9 + (bn.userData.phase || 0)) * 0.065;
  for (const sp of smokes) {
    const u = (t * 0.08 + sp.userData.phase) % 1;
    sp.position.set(sp.userData.x0 + Math.sin(u * 4) * 0.9, sp.userData.y0 + u * 5.2, sp.userData.z0);
    sp.material.opacity = Math.sin(u * Math.PI) * (0.22 * (1 - currentNight * 0.5));
    const s = 1.1 + u * 2.5; sp.scale.set(s, s, 1);
  }

  if (weather === 'rain') {
    rainMat.opacity = Math.min(0.42, rainMat.opacity + dt * 1.4);
    rainLines.visible = true;
    rainLines.position.set(camTarget.x, 0, camTarget.z);
    const arr = rainGeo.attributes.position.array;
    const dy = dt * 42, dx = dt * 5.5;
    for (let i = 0; i < rainCount; i++) {
      const o = i * 6;
      let rx = arr[o] - dx;
      let ry = arr[o + 1] - dy;
      if (ry < 0) { ry = 52; rx = rr(-85, 85); }
      arr[o] = rx; arr[o + 1] = ry;
      arr[o + 3] = rx + RAIN_DX; arr[o + 4] = ry + RAIN_DY;
    }
    rainGeo.attributes.position.needsUpdate = true;
  } else if (rainMat.opacity > 0) {
    rainMat.opacity = Math.max(0, rainMat.opacity - dt * 2.0);
    if (rainMat.opacity <= 0.005) rainLines.visible = false;
  } else {
    rainLines.visible = false;
  }

  // 漫天慢雪（snow）
  if (weather === 'snow') {
    snowMat.opacity = Math.min(0.92, snowMat.opacity + dt * 1.4);
    snowPoints.position.set(camTarget.x, 0, camTarget.z);
    const sa = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      sa[i * 3 + 1] -= dt * (2.6 + (i % 5) * 0.35);
      sa[i * 3] += Math.sin(t * 0.7 + i) * dt * 0.9;
      if (sa[i * 3 + 1] < 0) { sa[i * 3 + 1] = 46; sa[i * 3] = rr(-95, 95); }
    }
    snowGeo.attributes.position.needsUpdate = true;
  } else if (snowMat.opacity > 0) snowMat.opacity = Math.max(0, snowMat.opacity - dt * 1.6);

  // 清明春晴飘飞桃花瓣（仅限历史古韵段 x < 120，进入现代与赛博未来丝滑淡出）
  const histFactor = 1.0 - THREE.MathUtils.smoothstep(camTarget.x, 95, 145);
  const petalTarget = (weather === 'clear' && currentNight < 0.4) ? 0.62 * histFactor : 0;
  petalMat.opacity += (petalTarget - petalMat.opacity) * Math.min(1, dt * 1.8);
  if (petalMat.opacity > 0.02) {
    petalPoints.position.set(camTarget.x, 0, camTarget.z);
    const pa = petalGeo.attributes.position.array;
    for (let i = 0; i < petalCount; i++) {
      pa[i * 3 + 1] -= dt * 0.75;
      pa[i * 3] += dt * (1.2 + Math.sin(t + i) * 0.5);
      if (pa[i * 3 + 1] < 0.2) { pa[i * 3 + 1] = 22; pa[i * 3] = rr(-90, 90); }
    }
    petalGeo.attributes.position.needsUpdate = true;
  }

  // 民国小火轮 & 当代观光游船 & 现代滨江游艇
  steamFerry.position.x += dt * 1.25;
  if (steamFerry.position.x > 4) steamFerry.position.x = -82;
  steamFerry.position.y = 0.08 + Math.sin(t * 1.4) * 0.04;
  modernCruise.position.x -= dt * 1.45;
  if (modernCruise.position.x < 118) modernCruise.position.x = 182;
  modernCruise.position.y = 0.08 + Math.cos(t * 1.3) * 0.04;
  for (const yt of modernYachts) {
    yt.x += yt.dir * yt.speed * dt;
    if (yt.x > yt.maxX) yt.x = yt.minX;
    if (yt.x < yt.minX) yt.x = yt.maxX;
    yt.mesh.position.x = yt.x;
    yt.mesh.position.y = 0.06 + Math.sin(t * 1.8 + yt.phase) * 0.035;
  }

  // 漂浮荷花河灯（常驻仅限历史段 -205..+106）& 升空孔明灯 & 点水涟漪 & 白鹭掠水
  for (const rl of riverLanterns) {
    rl.x += rl.speed * dt;
    if (!rl.userSpawn && rl.x > 106) rl.x = -205;
    else if (rl.x > 560) rl.x = -205;
    rl.mesh.position.set(rl.x, 0.08 + Math.sin(t * 2.1 + rl.phase) * 0.03, rl.z + Math.sin(t * 0.6 + rl.phase) * 0.15);
    rl.mesh.rotation.y += dt * 0.35;
    rl.mesh.visible = rl.userSpawn || currentNight > 0.25 || weather === 'snow';
  }
  const skyLanVis = currentNight > 0.32;
  for (const sl of skyLanterns) {
    const vis = sl.userSpawn || skyLanVis;
    sl.mesh.visible = vis;
    if (!vis) continue;
    sl.y += sl.speed * dt;
    if (sl.y > 54) sl.y = sl.userSpawn ? 54 : 6;
    sl.mesh.position.set(sl.x0 + Math.sin(t * 0.4 + sl.phase) * 2.6, sl.y, sl.z0 + Math.cos(t * 0.35 + sl.phase) * 1.6);
  }
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.age += dt;
    if (b.age > 3.6) {
      scene.remove(b.pts); b.geo.dispose(); b.m.dispose(); bursts.splice(i, 1); continue;
    }
    const a = b.geo.attributes.position.array;
    for (let k = 0; k < b.vel.length; k++) {
      const v = b.vel[k];
      a[k * 3] += (v.vx + Math.sin(t * 3 + v.ph) * 0.4) * dt;
      a[k * 3 + 1] = Math.max(GROUND_Y + 0.05, a[k * 3 + 1] + v.vy * dt);
      a[k * 3 + 2] += v.vz * dt;
    }
    b.geo.attributes.position.needsUpdate = true;
    b.m.opacity = Math.max(0, 0.92 * (1 - b.age / 3.6));
  }
  for (let i = waterRipples.length - 1; i >= 0; i--) {
    const rp = waterRipples[i];
    rp.t += dt;
    const p = rp.t / 1.4;
    if (p >= 1) { scene.remove(rp.mesh); rp.mesh.material.dispose(); waterRipples.splice(i, 1); }
    else { rp.mesh.scale.setScalar(1 + p * 8.5); rp.mesh.material.opacity = (1 - p) * 0.8; }
  }
  for (const eg of egrets) {
    eg.x += eg.speed * dt;
    if (eg.x > 362) eg.x = -205;
    eg.mesh.position.set(eg.x, 4.4 + Math.sin(t * 1.6 + eg.phase) * 0.75, eg.z0 + Math.sin(t * 0.4 + eg.phase) * 2.2);
    const fl = Math.sin(t * 8.5 + eg.phase) * 0.52;
    eg.wl.rotation.x = fl; eg.wr.rotation.x = -fl;
  }

  // 五代「画中戏」微剧情 + 时代奇观/火车/烟花/寻宝 + 赛博未来全息锦鲤与浮空车流逐帧更新
  microStories.update(t, dt, { tod, night: currentNight, weather });
  spectacles.update(t, dt, { tod, night: currentNight, weather });
  cyberpunkEra.update(t, dt, currentNight, cyberBlend);

  // 2D 考据签投影（行舟/听雨/轻功/展厅/时空镜沉浸视角下自动隐藏，绝不遮挡画面）
  const hidePins = introOpen || lensOn || exhibition.isActive() || viewMode === 'boat' || viewMode === 'pavilion' || viewMode === 'qinggong' || document.body.classList.contains('zen-mode') || document.body.classList.contains('studio-open');
  if (hidePins) {
    for (const h of HOTSPOTS) { h.el.style.opacity = '0'; h.el.style.pointerEvents = 'none'; }
  } else {
    const W = window.innerWidth, H = window.innerHeight;
    const maxPinDist = overviewMode ? 460 : 125;
    for (const h of HOTSPOTS) {
      projVec.copy(h.vec).project(camera);
      const dist = camera.position.distanceTo(h.vec);
      const vis = projVec.z < 1.0 && projVec.z > -1.0 && dist < maxPinDist;
      const sx = (projVec.x * 0.5 + 0.5) * W, sy = (-projVec.y * 0.5 + 0.5) * H;
      const inBounds = vis && sx > 36 && sx < W - 36 && sy > 86 && sy < H - 122;
      h.el.style.opacity = inBounds ? '1' : '0';
      h.el.style.pointerEvents = inBounds ? 'auto' : 'none';
      if (inBounds) h.el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -50%)`;
    }
  }

  // 实时镜像渲染建筑、桥梁与天空至水面反射贴图（偶数帧更新，关闭阴影重绘，GPU 开销直降 75%）
  if (frameIdx <= 3 || frameIdx % 2 === 0) {
    reflCam.fov = camera.fov;
    reflCam.aspect = camera.aspect;
    reflCam.near = camera.near;
    reflCam.far = camera.far;
    reflCam.updateProjectionMatrix();
    reflCam.position.set(camera.position.x, 0.10 - camera.position.y, camera.position.z);
    reflTarget.set(camTarget.x, 0.10 - camTarget.y, camTarget.z);
    reflCam.up.set(0, 1, 0);
    reflCam.lookAt(reflTarget);
    reflCam.updateMatrixWorld();
    waterU.uReflectMatrix.value
      .copy(BIAS_MATRIX)
      .multiply(reflCam.projectionMatrix)
      .multiply(reflCam.matrixWorldInverse);

    riverMesh.visible = false;
    tyndall.group.visible = false;
    renderer.clippingPlanes = [waterClipPlane];
    renderer.setRenderTarget(reflRT);
    renderer.render(scene, reflCam);
    renderer.setRenderTarget(null);
    renderer.clippingPlanes = [];
    riverMesh.visible = true;
    tyndall.group.visible = true;
  }

  // 「千年时空之镜」离屏平行时空渲染（与水面倒影奇偶交错，杜绝同帧三重场景渲染）
  if (lensRadNow > 0.005 && (frameIdx <= 4 || frameIdx % 2 === 1)) {
    const eraCenters = { song: -142, rep: -40, '80s': 60, mod: 218, cyber: 468 };
    const curEra = eraKeyOfX(camTarget.x);
    const shiftX = curEra === 'song'
      ? (eraCenters.mod - eraCenters.song)   // 北宋 → 遥望 2026 东方明珠与华夏天际
      : (eraCenters.song - eraCenters[curEra]); // 民国/80s/当代/赛博 → 透视 1104 北宋宣和
    lensCam.fov = camera.fov;
    lensCam.aspect = camera.aspect;
    lensCam.near = camera.near;
    lensCam.far = camera.far;
    lensCam.updateProjectionMatrix();
    lensTarget.set(camTarget.x + shiftX, curEra === 'song' ? Math.max(14.0, camTarget.y + 10.0) : camTarget.y, camTarget.z);
    if (curEra === 'song') {
      const ld = Math.max(camDist * 1.75, 108);
      const lAz = Math.max(-0.26, Math.min(0.14, -camAz * 0.42));
      const lEl = Math.max(0.15, Math.min(0.28, camEl));
      lensCam.position.set(
        lensTarget.x + ld * Math.cos(lEl) * Math.sin(lAz),
        lensTarget.y + ld * Math.sin(lEl),
        lensTarget.z + ld * Math.cos(lEl) * Math.cos(lAz)
      );
    } else {
      lensCam.position.set(camera.position.x + shiftX, camera.position.y, camera.position.z);
    }
    lensCam.up.set(0, 1, 0);
    lensCam.lookAt(lensTarget);
    lensCam.updateMatrixWorld();
    skyDome.position.set(lensTarget.x, 0, lensTarget.z);
    waterU.uHasReflect.value = 0.0;
    renderer.setRenderTarget(lensRT);
    renderer.render(scene, lensCam);
    renderer.setRenderTarget(null);
    waterU.uHasReflect.value = 1.0;
    skyDome.position.set(camTarget.x, 0, camTarget.z);
  }

  // 主通道按需更新太阳阴影贴图（每 3 帧一次，无冗余 shadow pass）
  if (frameIdx <= 4 || frameIdx % 3 === 0) renderer.shadowMap.needsUpdate = true;
  composer.render();
}

applyTimeAndWeather(tod);
syncTimeUI();
try { renderer.compile(scene, camera); } catch (_) {}
renderer.setAnimationLoop(tick);
requestAnimationFrame(() => document.getElementById('loading').classList.add('off'));

window.__scene = {
  scene, camera,
  setTime(p) { tod = p; playing = false; applyTimeAndWeather(tod); syncTimeUI(); updateStudioPoem(); },
  setWeather(w) {
    weather = w;
    document.querySelectorAll('#topTools button[data-w]').forEach(x => x.classList.toggle('active', x.dataset.w === w));
    SNOW_UNIFORM.value = w === 'snow' ? 1.0 : 0.0;
    umbrellaAmt = (w === 'rain' || w === 'snow') ? 1.0 : 0.0;
    applyTimeAndWeather(tod); updateStudioPoem();
  },
  setInk(v) { setArtStyle(v > 0.5 ? 'ink' : 'silk', true, true); },
  setStyle(st) { setArtStyle(st, true, true); },
  setPainterly(v) {
    painterlyOn = v > 0.01;
    paintBtn?.classList.toggle('active', painterlyOn);
    scrollPass.uniforms.uPainterly.value = v;
  },
  toggleFolio(v) { curateDrawer?.classList.toggle('open', v); folioBtn?.classList.toggle('active', v); },
  setLens(on, ux = 0.52, uy = 0.50) {
    lensUvTarget.set(ux, uy); lensUvNow.set(ux, uy);
    toggleLens(on, true);
  },
  startExhibit(act = 0) { exhibition.start(act); },
  stopExhibit() { exhibition.stop(); },
  setCustomPrint(poem, seal) {
    if (customPoemInput) customPoemInput.value = poem || '';
    if (customSealInput) customSealInput.value = seal || '汴';
    updateStudioPoem();
  },
  setDof(v) { dofOn = v > 0; scrollPass.uniforms.uDof.value = v; dofBtn.classList.toggle('active', dofOn); },
  setView(m, bx) {
    viewMode = m; syncViewButtons();
    if (m === 'boat') { camera.fov = 38; camera.updateProjectionMatrix(); boatPovX = bx ?? -166; }
    else if (m === 'pavilion') { camera.fov = 32; camera.updateProjectionMatrix(); tPos.set(-142, 3.2, 0.2); tAz = -1.24; tEl = 0.08; tDist = 24; }
    else { camera.fov = 24; camera.updateProjectionMatrix(); }
  },
  openStudio(frame = 'fan') {
    studioEl.dataset.frame = frame; updateStudioPoem();
    document.body.classList.add('studio-open');
  },
  closeStudio() { document.body.classList.remove('studio-open'); },
  goChapter(k) { camera.fov = 24; camera.updateProjectionMatrix(); flyToChapter(k, true); },
  setCam(x, y, z, az = 0.2, el = 0.24, dist = 28) {
    cancelCameraFlight();
    viewMode = 'scroll'; syncViewButtons();
    camera.fov = 24; camera.updateProjectionMatrix();
    camTarget.set(x, y, z); tPos.set(x, y, z);
    camAz = tAz = az; camEl = tEl = el;
    camDist = tDist = Math.max(8, dist);
    cyberBlend = overviewMode ? 0 : THREE.MathUtils.smoothstep(camTarget.x, 336, 412);
    applyTimeAndWeather(tod);
  },
  focusStory(id) { focusStory(id, true); },
  toggleStories(v) { storyDrawer.classList.toggle('open', v); storyBtn.classList.toggle('active', v); },
  enterQinggong, exitQinggong, triggerQinggongJump,
  launchFirework: (x, y, z) => spectacles.launchFirework(x, y, z, false),
  triggerUltramanUlt: () => scene.userData.triggerUltramanUlt?.(),
  collectEgg: collectEasterEgg,
  toggleTreasure(v) { treasureDrawer?.classList.toggle('open', v); treasureBtn?.classList.toggle('active', v); },
  enter() { dismissIntro(false); },
  openCard, closeCard,
};
