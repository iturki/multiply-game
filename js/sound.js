// مؤثرات صوتية بسيطة عبر Web Audio (بدون ملفات)
const Sound = (() => {
  let ctx = null;

  function tone(freq, dur, type = 'sine', when = 0, vol = 0.18) {
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function play(kind) {
    if (Store.settings.muted) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { return; }

    if (kind === 'correct') {
      tone(660, 0.12, 'sine', 0);
      tone(880, 0.2, 'sine', 0.11);
    } else if (kind === 'wrong') {
      tone(240, 0.18, 'square', 0, 0.08);
      tone(180, 0.28, 'square', 0.16, 0.08);
    } else if (kind === 'end') {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', i * 0.13));
    } else if (kind === 'tap') {
      tone(520, 0.05, 'sine', 0, 0.06);
    }
  }

  return { play };
})();
