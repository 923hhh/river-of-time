/* 《清明上河图 · 千年汴河》—— 美术馆「展厅大片」自动策展导演 & 实时短片录制器
 * 六幕循环自动巡展（72 秒完整穿越四代时空、昼夜晴雨与画派流转）+ WebM 录像导出
 */
import * as THREE from 'three';

const ACTS = [
  {
    dur: 12,
    weather: 'mist',
    style: 'silk',
    tod0: 0.30, tod1: 0.36,
    from: { x: -148, y: 2.8, z: -1.0, az: 0.56, el: 0.30, dist: 38 },
    to:   { x: -133, y: 2.6, z:  0.6, az: 0.36, el: 0.27, dist: 28 },
    title: '序 · 宣和晓雾',
    line: '一川烟草，满城风絮',
    seal: '宋',
  },
  {
    dur: 12,
    weather: 'rain',
    style: 'qinglv',
    tod0: 0.40, tod1: 0.43,
    from: { x: -167, y: 2.2, z: -7.5, az: 0.28, el: 0.25, dist: 26 },
    to:   { x: -142, y: 3.0, z: -1.5, az: 0.46, el: 0.30, dist: 42 },
    title: '贰 · 千里烟雨',
    line: '青箬笠，绿蓑衣，斜风细雨不须归',
    seal: '雨',
  },
  {
    dur: 12,
    weather: 'mist',
    style: 'silk',
    tod0: 0.72, tod1: 0.76,
    from: { x: -72, y: 4.5, z: -10.0, az: 0.34, el: 0.26, dist: 50 },
    to:   { x: -43, y: 9.8, z: -16.5, az: 0.16, el: 0.21, dist: 36 },
    title: '叁 · 民国夕照',
    line: '落霞与孤鹜齐飞，秋水共长天一色',
    seal: '光',
  },
  {
    dur: 12,
    weather: 'clear',
    style: 'silk',
    tod0: 0.87, tod1: 0.88,
    from: { x: 50.5, y: 2.3, z: 22.6, az: 2.74, el: 0.24, dist: 25 },
    to:   { x: 50.5, y: 2.3, z: 22.6, az: 2.98, el: 0.20, dist: 21 },
    title: '肆 · 岁华灯影',
    line: '星垂平野阔，月涌大江流',
    seal: '忆',
  },
  {
    dur: 12,
    weather: 'clear',
    style: 'silk',
    tod0: 0.91, tod1: 0.92,
    from: { x: 156, y: 15.0, z: -6.0, az: -0.22, el: 0.12, dist: 82 },
    to:   { x: 160, y: 16.0, z: -6.0, az: -0.06, el: 0.09, dist: 72 },
    title: '伍 · 不夜星河',
    line: '火树银花合，星桥铁锁开',
    seal: '今',
  },
  {
    dur: 12,
    weather: 'clear',
    style: 'silk',
    tod0: 0.92, tod1: 0.94,
    from: { x: 432, y: 18.0, z: -8.0, az: -0.24, el: 0.18, dist: 146 },
    to:   { x: 492, y: 22.0, z: -10.0, az: -0.10, el: 0.16, dist: 132 },
    title: '陆 · 赛博未来',
    line: '星河垂落霓虹海，一梦千年入未来',
    seal: '未',
  },
  {
    dur: 12,
    weather: 'snow',
    style: 'ink',
    tod0: 0.42, tod1: 0.44,
    from: { x: -135, y: 3.5, z: -2.0, az: 0.42, el: 0.32, dist: 46 },
    to:   { x: -145, y: 4.5, z: -4.0, az: 0.22, el: 0.34, dist: 68 },
    title: '终 · 寒江墨雪',
    line: '孤舟蓑笠翁，独钓寒江雪',
    seal: '墨',
  },
];

const TOTAL_DUR = ACTS.reduce((s, a) => s + a.dur, 0);

function easeInOut(u) {
  return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
}

export function createExhibitionDirector(hooks) {
  let active = false;
  let elapsed = 0;
  let lastActIdx = -1;

  // WebM 录制状态
  let recorder = null;
  let chunks = [];
  let recording = false;
  let recStart = 0;

  const capEl = document.getElementById('exhibitCaption');
  const capTitle = document.getElementById('exCapTitle');
  const capLine = document.getElementById('exCapLine');
  const capSeal = document.getElementById('exCapSeal');
  const recBtn = document.getElementById('exRecBtn');

  function getActAt(t) {
    let rem = ((t % TOTAL_DUR) + TOTAL_DUR) % TOTAL_DUR;
    for (let i = 0; i < ACTS.length; i++) {
      if (rem < ACTS[i].dur) return { idx: i, act: ACTS[i], u: rem / ACTS[i].dur };
      rem -= ACTS[i].dur;
    }
    return { idx: 0, act: ACTS[0], u: 0 };
  }

  function start(actIndex = 0) {
    active = true;
    elapsed = ACTS.slice(0, actIndex).reduce((s, a) => s + a.dur, 0);
    lastActIdx = -1;
    document.body.classList.add('exhibit-mode');
    hooks.onStart?.();
    update(0.016, true);
  }

  function stop() {
    if (!active) return;
    active = false;
    document.body.classList.remove('exhibit-mode');
    if (recording) stopRecord();
    hooks.onStop?.();
  }

  function nextAct() {
    if (!active) return;
    const cur = getActAt(elapsed).idx;
    const nxt = (cur + 1) % ACTS.length;
    elapsed = ACTS.slice(0, nxt).reduce((s, a) => s + a.dur, 0);
    lastActIdx = -1;
    update(0.016, true);
  }

  function update(dt, snap = false) {
    if (!active) return;
    elapsed += dt;
    const { idx, act, u } = getActAt(elapsed);
    const k = easeInOut(u);

    if (idx !== lastActIdx) {
      lastActIdx = idx;
      hooks.setWeather(act.weather);
      hooks.setArtStyle(act.style);
      if (capTitle) capTitle.textContent = act.title;
      if (capLine) capLine.textContent = act.line;
      if (capSeal) capSeal.textContent = act.seal;
    }

    // 字幕在每幕开头与结尾柔和淡入淡出
    if (capEl) {
      const alpha = Math.min(1, u / 0.14) * Math.min(1, (1 - u) / 0.14);
      capEl.style.opacity = String(THREE.MathUtils.clamp(alpha, 0, 1));
    }

    const todVal = THREE.MathUtils.lerp(act.tod0, act.tod1, k);
    hooks.setTod(todVal);

    hooks.setCamera({
      x: THREE.MathUtils.lerp(act.from.x, act.to.x, k),
      y: THREE.MathUtils.lerp(act.from.y, act.to.y, k),
      z: THREE.MathUtils.lerp(act.from.z, act.to.z, k),
      az: THREE.MathUtils.lerp(act.from.az, act.to.az, k),
      el: THREE.MathUtils.lerp(act.from.el, act.to.el, k),
      dist: THREE.MathUtils.lerp(act.from.dist, act.to.dist, k),
    }, snap || u < 0.015);

    if (recording && recBtn) {
      const sec = Math.floor((performance.now() - recStart) / 1000);
      recBtn.textContent = `■ 停止录制 (${sec}s)`;
    }
  }

  function startRecord() {
    const canvas = hooks.getCanvas();
    if (!canvas || typeof MediaRecorder === 'undefined') {
      hooks.toast?.('当前浏览器不支持视频录制');
      return;
    }
    try {
      const stream = canvas.captureStream(30);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
      chunks = [];
      recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `清明上河图_展厅长卷_${Date.now()}.webm`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        hooks.toast?.('动态长卷短片已保存 (.webm)');
      };
      recorder.start(250);
      recording = true;
      recStart = performance.now();
      recBtn?.classList.add('recording');
      hooks.toast?.('开始录制展厅长卷短片…');
    } catch (e) {
      hooks.toast?.('录制启动失败，请使用 Edge / Chrome');
    }
  }

  function stopRecord() {
    if (!recording || !recorder) return;
    recording = false;
    recBtn?.classList.remove('recording');
    if (recBtn) recBtn.textContent = '● 录制短片';
    try { recorder.stop(); } catch (_) {}
  }

  function toggleRecord() {
    if (recording) stopRecord();
    else startRecord();
  }

  return {
    start,
    stop,
    nextAct,
    update,
    toggleRecord,
    isActive: () => active,
    isRecording: () => recording,
  };
}
