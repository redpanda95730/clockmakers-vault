// The Clockmaker's Vault — fully synthesized WebAudio sound.
// No audio files: every click, chime, creak and the music-box melody are
// generated from oscillators and filtered noise, so the game plays offline.
'use strict';

const Sound = (() => {
  let ctx = null;
  let master = null;
  let muted = false;
  let ambienceNodes = null;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.55;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, filterFreq, when, type) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (when || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type || 'lowpass';
    filter.frequency.value = filterFreq || 800;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(master);
    src.start(t0);
  }

  // A soft room tone: low brown-ish noise plus a barely-there mains hum.
  function startAmbience() {
    if (!ensure() || ambienceNodes) return;
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    src.connect(filter).connect(gain).connect(master);
    src.start();
    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 50;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.004;
    hum.connect(humGain).connect(master);
    hum.start();
    ambienceNodes = { src, hum };
  }

  const api = {
    unlock() { ensure(); startAmbience(); },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.55;
      return muted;
    },
    get muted() { return muted; },

    click() { tone(1400, 0.05, 'triangle', 0.08); noise(0.03, 0.05, 4000, 0, 'highpass'); },
    hover() { tone(900, 0.03, 'sine', 0.02); },
    pickup() {
      tone(660, 0.12, 'triangle', 0.16);
      tone(990, 0.18, 'triangle', 0.16, 0.07);
      tone(1320, 0.24, 'sine', 0.12, 0.14);
    },
    paper() { noise(0.28, 0.12, 2600, 0, 'bandpass'); noise(0.2, 0.08, 3400, 0.12, 'bandpass'); },
    drawer() { noise(0.45, 0.16, 500); tone(90, 0.4, 'sine', 0.12, 0, 60); },
    creak() { tone(180, 0.5, 'sawtooth', 0.03, 0, 320); tone(240, 0.4, 'sawtooth', 0.02, 0.15, 150); },
    keypadBeep() { tone(1175, 0.09, 'square', 0.05); },
    keypadClear() { tone(587, 0.12, 'square', 0.05); },
    error() { tone(196, 0.22, 'square', 0.09); tone(185, 0.3, 'square', 0.09, 0.16); },
    unlock() {
      noise(0.08, 0.14, 3000, 0, 'highpass');
      tone(523, 0.16, 'triangle', 0.16, 0.05);
      tone(784, 0.16, 'triangle', 0.16, 0.16);
      tone(1047, 0.34, 'triangle', 0.18, 0.27);
    },
    screw() {
      for (let i = 0; i < 4; i++) {
        noise(0.07, 0.1, 2200, i * 0.14, 'bandpass');
        tone(700 + i * 120, 0.06, 'triangle', 0.05, i * 0.14);
      }
    },
    fuseIn() {
      tone(120, 0.15, 'sine', 0.2, 0, 60);
      noise(0.12, 0.12, 5000, 0.1, 'highpass');
      tone(880, 0.3, 'sine', 0.08, 0.18);
    },
    powerOn() {
      tone(55, 0.8, 'sine', 0.16, 0, 110);
      noise(0.5, 0.05, 6000, 0.2, 'highpass');
      tone(1047, 0.5, 'sine', 0.07, 0.45);
    },
    bookThump() { noise(0.16, 0.2, 300); tone(75, 0.18, 'sine', 0.16, 0, 50); },
    bookSlide() { noise(0.3, 0.1, 900); },
    dialTick() { noise(0.03, 0.12, 3500, 0, 'highpass'); tone(1500, 0.03, 'triangle', 0.05); },
    dialClunk() { noise(0.14, 0.22, 400); tone(85, 0.22, 'sine', 0.2, 0, 55); },
    keyTurn() {
      noise(0.06, 0.14, 4000, 0, 'highpass');
      tone(440, 0.1, 'triangle', 0.1, 0.08);
      noise(0.1, 0.18, 1200, 0.2);
      tone(220, 0.3, 'sine', 0.14, 0.24, 160);
    },
    vaultOpen() {
      api.dialClunk();
      noise(1.6, 0.14, 260, 0.25);
      tone(65, 1.8, 'sine', 0.2, 0.25, 98);
      tone(1319, 0.7, 'sine', 0.1, 1.3);
      tone(1568, 0.9, 'sine', 0.1, 1.55);
      tone(2093, 1.2, 'sine', 0.09, 1.85);
    },
    gearFound() {
      tone(1568, 0.14, 'triangle', 0.14);
      tone(2093, 0.22, 'triangle', 0.12, 0.09);
    },
    // The music box in the library plays a short original waltz fragment.
    musicBox() {
      const notes = [1047, 1319, 1568, 1319, 1175, 1568, 1047, 880, 1047, 1319, 1568, 2093];
      notes.forEach((f, i) => {
        tone(f, 0.55, 'sine', 0.13, i * 0.24);
        tone(f * 3, 0.18, 'sine', 0.025, i * 0.24);
      });
    },
    win() {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => {
        tone(f, 0.55, 'triangle', 0.15, i * 0.17);
      });
      noise(1.2, 0.05, 7000, 0.4, 'highpass');
    },
    tick() { noise(0.025, 0.06, 5000, 0, 'highpass'); },
    tock() { noise(0.025, 0.05, 3800, 0, 'highpass'); },
  };
  return api;
})();
