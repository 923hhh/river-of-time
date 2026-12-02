/* 《清明上河图 · 千年汴河》—— 四代时空动态声景交响引擎（纯 WebAudio 程序化合成）
 * 随镜头所处时代、十二时辰昼夜与晴雾雨雪无缝流转：
 *   北宋：古琴五声泛音 + 汴水摇橹 + 远更梆声
 *   民国：有轨电车叮当双铃 + 钟楼低沉铜钟
 *   80年代：二八自行车清脆铃声 + 露天电影胶片嗒嗒声 + 夏夜微蝉
 *   当代：滨水氛围合成器铺底 + 江畔木吉他分解琶音
 *   天气：细雨打伞打瓦声 / 寒雪静谧微风
 */

const PENTA = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99]; // D 宫调五声音阶

export function createSoundscapeEngine(getState) {
  let ctx = null, master = null, reverbSend = null;
  let waterGain = null, rainGain = null, windGain = null, padGain = null;
  let on = false;
  let eraTimer = 1.2;
  let projTimer = 0;

  /* 合成空灵美术馆/江面山谷立体声卷积混响脉冲响应（2.8 秒柔和低通衰减） */
  function makeHallImpulse(c, seconds = 2.8, decay = 2.6) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        const w = (Math.random() * 2 - 1) * env;
        lp = lp * 0.72 + w * 0.28; // 高频随距离自然吸收，呈现温润江面余韵
        d[i] = lp * 0.9;
      }
    }
    return buf;
  }

  function makeNoiseBuffer(c, seconds = 2.5, pink = true) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (pink) {
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        d[i] = (b0 + b1 + b2 + w * 0.018) * 1.4;
      } else {
        d[i] = w;
      }
    }
    return buf;
  }

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // 立体声江面殿堂卷积混响总线（让古琴、铜钟、风铃余韵在山谷与展厅悠长回荡）
    const conv = ctx.createConvolver();
    conv.buffer = makeHallImpulse(ctx, 2.8, 2.5);
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.56;
    reverbSend = ctx.createGain();
    reverbSend.gain.value = 1.0;
    reverbSend.connect(master);       // 干声直达
    reverbSend.connect(conv).connect(wetGain).connect(master); // 湿声混响

    const pinkBuf = makeNoiseBuffer(ctx, 3.0, true);
    const whiteBuf = makeNoiseBuffer(ctx, 2.5, false);

    // 1. 汴河流水微澜
    const wSrc = ctx.createBufferSource();
    wSrc.buffer = pinkBuf; wSrc.loop = true;
    const wFlt = ctx.createBiquadFilter();
    wFlt.type = 'lowpass'; wFlt.frequency.value = 340;
    waterGain = ctx.createGain(); waterGain.gain.value = 0.08;
    wSrc.connect(wFlt).connect(waterGain).connect(master);
    wSrc.start();

    // 2. 烟雨细丝打伞瓦檐声
    const rSrc = ctx.createBufferSource();
    rSrc.buffer = whiteBuf; rSrc.loop = true;
    const rFlt = ctx.createBiquadFilter();
    rFlt.type = 'bandpass'; rFlt.frequency.value = 1850; rFlt.Q.value = 0.65;
    rainGain = ctx.createGain(); rainGain.gain.value = 0;
    rSrc.connect(rFlt).connect(rainGain).connect(master);
    rSrc.start();

    // 3. 寒江飞雪清寂风声
    const wnSrc = ctx.createBufferSource();
    wnSrc.buffer = pinkBuf; wnSrc.loop = true;
    const wnFlt = ctx.createBiquadFilter();
    wnFlt.type = 'bandpass'; wnFlt.frequency.value = 520; wnFlt.Q.value = 3.2;
    windGain = ctx.createGain(); windGain.gain.value = 0;
    wnSrc.connect(wnFlt).connect(windGain).connect(master);
    wnSrc.start();

    // 4. 当代滨水柔光氛围合成器铺底（D2 + A2 + F#3/E3 柔和泛音）
    padGain = ctx.createGain(); padGain.gain.value = 0;
    const padFlt = ctx.createBiquadFilter();
    padFlt.type = 'lowpass'; padFlt.frequency.value = 480;
    padFlt.connect(padGain).connect(master);
    for (const freq of [146.83, 220.0, 293.66, 329.63]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain(); g.gain.value = 0.025;
      osc.connect(g).connect(padFlt);
      osc.start();
    }
  }

  /* 古琴五声泛音（带吟猱微滑音与桐木共鸣衰减） */
  function pluckGuqin(freq, vol = 0.085, dur = 2.8) {
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    const f = freq || PENTA[Math.floor(Math.random() * PENTA.length)];
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f * 0.992, now);
    osc.frequency.exponentialRampToValueAtTime(f, now + 0.09);
    harm.type = 'sine';
    harm.frequency.setValueAtTime(f * 2.0, now);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(1600, now);
    flt.frequency.exponentialRampToValueAtTime(320, now + dur);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const hg = ctx.createGain(); hg.gain.value = 0.28;
    osc.connect(flt); harm.connect(hg).connect(flt);
    flt.connect(g).connect(reverbSend);
    osc.start(now); harm.start(now);
    osc.stop(now + dur + 0.05); harm.stop(now + dur + 0.05);
  }

  /* 民国 · 叮当有轨电车双响铜铃 */
  function playTramBell() {
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    for (const off of [0, 0.24]) {
      for (const [f, amp] of [[1180, 0.032], [2390, 0.016], [3540, 0.008]]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(amp, now + off + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.65);
        o.connect(g).connect(reverbSend);
        o.start(now + off); o.stop(now + off + 0.7);
      }
    }
  }

  /* 民国 · 外滩钟楼低沉铜钟 */
  function playClockBell() {
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    for (const [f, amp, d] of [[146.8, 0.065, 3.6], [293.6, 0.032, 2.5], [442.0, 0.014, 1.8]]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + d);
      o.connect(g).connect(reverbSend);
      o.start(now); o.stop(now + d + 0.1);
    }
  }

  /* 80年代 · 二八自行车清脆铃声 */
  function playBikeBell() {
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    for (let k = 0; k < 3; k++) {
      const off = k * 0.085;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = k % 2 ? 2760 : 2540;
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(0.024, now + off + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.24);
      o.connect(g).connect(reverbSend);
      o.start(now + off); o.stop(now + off + 0.26);
    }
  }

  /* 80年代 · 老式胶片放映机轻微嗒嗒声 */
  function playProjectorTick() {
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'square'; o.frequency.value = 180;
    g.gain.setValueAtTime(0.008, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
    o.connect(g).connect(master);
    o.start(now); o.stop(now + 0.022);
  }

  /* 当代 · 江畔民谣木吉他分解琶音 */
  function playGuitarArpeggio() {
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    const chord = [293.66, 369.99, 440.0, 587.33]; // Dmaj
    chord.forEach((f, i) => {
      const off = i * 0.19;
      const o = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      flt.type = 'lowpass'; flt.frequency.setValueAtTime(1400, now + off);
      flt.frequency.exponentialRampToValueAtTime(360, now + off + 1.4);
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(0.036, now + off + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 1.5);
      o.connect(flt).connect(g).connect(reverbSend);
      o.start(now + off); o.stop(now + off + 1.55);
    });
  }

  /* 交互特效音：点夜空放飞孔明灯（清越风铃泛音） */
  function playSkyLanternChime() {
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    [587.33, 880.0, 1174.66].forEach((f, idx) => {
      const off = idx * 0.09;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(0.032 / (idx + 1), now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 1.9);
      o.connect(g).connect(reverbSend);
      o.start(now + off); o.stop(now + off + 2.0);
    });
  }

  /* 交互特效音：拂落花瓣 / 寒雪轻籁 */
  function playPetalRustle() {
    if (!on || !ctx) return;
    const f = PENTA[4 + Math.floor(Math.random() * 4)];
    pluckGuqin(f * 1.5, 0.045, 1.4);
  }

  // ── 互动专项拟真音效（即使未开长卷清音，点击触发彩蛋/烟花/大招/轻功时也自动唤醒发声） ──
  function ensureSfxBus() {
    init();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx.destination;
  }

  function playFireworkSfx() {
    const dest = ensureSfxBus();
    const now = ctx.currentTime;
    // 升空尖啸
    const osc = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1680, now + 0.36);
    g1.gain.setValueAtTime(0.001, now);
    g1.gain.linearRampToValueAtTime(0.06, now + 0.08);
    g1.gain.exponentialRampToValueAtTime(0.0005, now + 0.38);
    osc.connect(g1).connect(dest);
    osc.start(now); osc.stop(now + 0.4);
    // 高空绽放低频轰鸣 + 细碎火花噼啪
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.9), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.22));
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const flt = ctx.createBiquadFilter(); flt.type = 'lowpass';
    flt.frequency.setValueAtTime(1100, now + 0.36);
    flt.frequency.exponentialRampToValueAtTime(180, now + 1.2);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now + 0.35);
    g2.gain.linearRampToValueAtTime(0.28, now + 0.39);
    g2.gain.exponentialRampToValueAtTime(0.0008, now + 1.25);
    src.connect(flt).connect(g2).connect(dest);
    src.start(now + 0.36);
  }

  function playUltramanBeamSfx() {
    const dest = ensureSfxBus();
    const now = ctx.currentTime;
    // 经典胸口彩色计时器「叮咚—叮咚—」急促红灯警报
    for (let k = 0; k < 3; k++) {
      const t0 = now + k * 0.34;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(k % 2 === 0 ? 988 : 740, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.11, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.26);
      o.connect(g).connect(dest);
      o.start(t0); o.stop(t0 + 0.28);
    }
    // 斯派修姆光线高能激光轰鸣（双锯齿波 + 滤波扫频）
    const tBeam = now + 0.95;
    for (const [f0, f1, tp] of [[180, 620, 'sawtooth'], [420, 1280, 'square']]) {
      const o = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = tp;
      o.frequency.setValueAtTime(f0, tBeam);
      o.frequency.exponentialRampToValueAtTime(f1, tBeam + 0.35);
      o.frequency.linearRampToValueAtTime(f1 * 0.86, tBeam + 2.6);
      flt.type = 'bandpass'; flt.frequency.value = 1050; flt.Q.value = 1.6;
      g.gain.setValueAtTime(0.0001, tBeam);
      g.gain.linearRampToValueAtTime(0.085, tBeam + 0.14);
      g.gain.setValueAtTime(0.075, tBeam + 2.2);
      g.gain.exponentialRampToValueAtTime(0.0005, tBeam + 2.9);
      o.connect(flt).connect(g).connect(dest);
      o.start(tBeam); o.stop(tBeam + 2.95);
    }
  }

  function playSwordSfx() {
    const dest = ensureSfxBus();
    const now = ctx.currentTime;
    // 金属长剑交鸣「铛——！」
    for (const [freq, amp, dec] of [[1860, 0.09, 0.7], [3120, 0.06, 0.55], [4680, 0.04, 0.35]]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, now);
      o.frequency.exponentialRampToValueAtTime(freq * 0.96, now + dec);
      g.gain.setValueAtTime(amp, now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + dec);
      o.connect(g).connect(dest);
      o.start(now); o.stop(now + dec + 0.05);
    }
  }

  function playTreasureSfx() {
    const dest = ensureSfxBus();
    const now = ctx.currentTime;
    // 五声玉磬喜悦集印和弦
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const t0 = now + i * 0.09;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.11, t0 + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.85);
      o.connect(g).connect(dest);
      o.start(t0); o.stop(t0 + 0.9);
    });
  }

  function playQinggongSfx() {
    const dest = ensureSfxBus();
    const now = ctx.currentTime;
    // 轻功破风腾空呼啸声
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.42), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const flt = ctx.createBiquadFilter(); flt.type = 'bandpass';
    flt.frequency.setValueAtTime(420, now);
    flt.frequency.exponentialRampToValueAtTime(1450, now + 0.35);
    flt.Q.value = 2.4;
    const g = ctx.createGain(); g.gain.value = 0.14;
    src.connect(flt).connect(g).connect(dest);
    src.start(now);
  }

  function toggle(force) {
    init();
    on = typeof force === 'boolean' ? force : !on;
    if (ctx.state === 'suspended') ctx.resume();
    master.gain.setTargetAtTime(on ? 0.92 : 0.0, ctx.currentTime, 0.35);
    return on;
  }

  function tick(dt, eraKey) {
    if (!on || !ctx) return;
    const st = getState();
    const isRain = st.weather === 'rain';
    const isSnow = st.weather === 'snow';
    const now = ctx.currentTime;

    // 连续底噪随天气与时代平滑交叉渐变
    waterGain.gain.setTargetAtTime(isSnow ? 0.03 : 0.085, now, 0.5);
    rainGain.gain.setTargetAtTime(isRain ? 0.14 : 0.0, now, 0.45);
    windGain.gain.setTargetAtTime(isSnow ? 0.09 : 0.0, now, 0.6);
    padGain.gain.setTargetAtTime(eraKey === 'mod' ? 0.85 : eraKey === 'cyber' ? 1.15 : 0.0, now, 0.8);

    // 80年代夜晚胶片放映机节奏微响
    if (eraKey === '80s' && st.night > 0.35 && !isSnow) {
      projTimer -= dt;
      if (projTimer <= 0) {
        projTimer = 0.14;
        playProjectorTick();
      }
    }

    // 时代标志性偶发清音（飞雪时保持万籁俱寂，只偶发一声空灵孤琴）
    eraTimer -= dt;
    if (eraTimer <= 0) {
      if (isSnow) {
        eraTimer = 5.5 + Math.random() * 4.5;
        pluckGuqin(PENTA[Math.floor(Math.random() * 5)], 0.055, 3.6);
      } else if (eraKey === 'song') {
        eraTimer = 3.2 + Math.random() * 3.8;
        pluckGuqin();
      } else if (eraKey === 'rep') {
        eraTimer = 4.4 + Math.random() * 4.2;
        if (Math.random() < 0.38) playClockBell();
        else playTramBell();
      } else if (eraKey === '80s') {
        eraTimer = 3.8 + Math.random() * 3.8;
        playBikeBell();
      } else if (eraKey === 'cyber') {
        eraTimer = 3.6 + Math.random() * 3.2;
        // 赛博 2099 模拟合成器空灵电子琶音（银翼杀手式锯齿低通泛音）
        const notes = [146.83, 220.0, 261.63, 329.63, 440.0, 523.25];
        const baseF = notes[Math.floor(Math.random() * notes.length)];
        [baseF, baseF * 1.5].forEach((f, idx) => {
          const t0 = now + idx * 0.14;
          const o = ctx.createOscillator();
          const flt = ctx.createBiquadFilter();
          const g = ctx.createGain();
          o.type = 'sawtooth'; o.frequency.value = f;
          flt.type = 'lowpass';
          flt.frequency.setValueAtTime(320, t0);
          flt.frequency.exponentialRampToValueAtTime(1400, t0 + 0.5);
          flt.frequency.exponentialRampToValueAtTime(280, t0 + 2.2);
          g.gain.setValueAtTime(0.0005, t0);
          g.gain.linearRampToValueAtTime(0.038, t0 + 0.32);
          g.gain.exponentialRampToValueAtTime(0.0005, t0 + 2.4);
          o.connect(flt).connect(g).connect(reverbSend);
          o.start(t0); o.stop(t0 + 2.5);
        });
      } else {
        eraTimer = 4.6 + Math.random() * 4.2;
        playGuitarArpeggio();
      }
    }
  }

  return {
    toggle,
    isOn: () => on,
    tick,
    pluckGuqin,
    playSkyLanternChime,
    playPetalRustle,
    playFireworkSfx,
    playUltramanBeamSfx,
    playSwordSfx,
    playTreasureSfx,
    playQinggongSfx,
  };
}
