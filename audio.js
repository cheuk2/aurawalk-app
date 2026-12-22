// audio.js — AuraWalk Web Audio API Module
const AuraAudio = (() => {
  let ctx = null;
  let masterGain = null;
  let filter = null;
  let osc1 = null;
  let osc2 = null;
  let isRunning = false;

  function init() {
    if (ctx) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();

    // 總音量（控制得很低，符合 Calm Tech 避免爆音）
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    // 低通濾波器（用來做柔和的呼吸與步伐變化）
    filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 260;
    filter.Q.value = 1.2;

    // 兩顆柔和的 Oscillator 疊出環境 drone（C3 + G3 純五度）
    osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 130.81;

    osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = 196.0;

    // 稍微降一點第二顆的音量
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.25;

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    osc1.start();
    osc2.start();
  }

  function start() {
    init();
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(0.12, now, 0.35); // 平滑淡入
    isRunning = true;
  }

  function stop() {
    if (!ctx || !isRunning) return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(0.0001, now, 0.28); // 平滑淡出
    isRunning = false;
  }

  // 每走一步（切換 walk-a / walk-b）時輕輕呼吸一下濾波器
  function triggerStep() {
    if (!ctx || !isRunning) return;
    const now = ctx.currentTime;
    filter.frequency.cancelScheduledValues(now);
    filter.frequency.setTargetAtTime(420, now, 0.06);
    filter.frequency.setTargetAtTime(240, now + 0.14, 0.22);
  }

  return { start, stop, triggerStep };
})();