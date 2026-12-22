// In-Law Capital: original music and sound effects, made in the browser. No samples, no downloads.
// The band follows the trade: laid-back before the news, tense when it breaks, full drums while the money is in.
window.makeSound = ctx => {
  const BPM = 102, S16 = 60/BPM/4, SWING = .16, hz = m => 440*2**((m - 69)/12);
  const out = ctx.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.attack.value = .004; out.release.value = .2;
  const master = ctx.createGain(); master.gain.value = .62;
  const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -6; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = .001; limit.release.value = .08; out.connect(master).connect(limit).connect(ctx.destination);
  const music = ctx.createGain(), fx = ctx.createGain(), room = ctx.createConvolver(), wet = ctx.createGain();
  music.gain.value = .55; fx.gain.value = 1.25; wet.gain.value = .28; music.connect(out); fx.connect(out); room.connect(wet).connect(out);
  const R = ctx.sampleRate, noise = ctx.createBuffer(1, R*2, R), ir = ctx.createBuffer(2, R*1.6|0, R); let s = 1987;
  const rnd = () => (s = (s*16807)%2147483647)/2147483647*2 - 1;
  { const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = rnd(); for (const c of [0, 1]) { const b = ir.getChannelData(c); for (let i = 0; i < b.length; i++) b[i] = rnd()*(1 - i/b.length)**3.2; } room.buffer = ir; }
  const env = (t, a, peak, d, to = music, send = 0) => { const g = ctx.createGain(); g.gain.setValueAtTime(1e-4, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(1e-4, t + a + d); g.connect(to); if (send) { const w = ctx.createGain(); w.gain.value = send; g.connect(w).connect(room); } return g; };
  const osc = (type, f, t, len, to, slide, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.detune.value = det; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len*.95); o.connect(to); o.start(t); o.stop(t + len + .05); return o; };
  const filt = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  const hiss = (t, len, to) => { const n = ctx.createBufferSource(); n.buffer = noise; n.loop = true; n.start(t, (t*7.3)%1.5); n.stop(t + len + .05); n.connect(to); };
  // ---- the band
  const kick = (t, v = .9) => osc('sine', 130, t, .28, env(t, .004, v*.75, .26), 44);
  const snare = (t, v = .4) => { hiss(t, .18, filt('bandpass', 1900, .7, env(t, .001, v, .16, music, .25))); osc('triangle', 200, t, .09, env(t, .001, v*.6, .08), 150); };
  const hat = (t, v = .1, d = .04) => hiss(t, d, filt('highpass', 7500, .5, env(t, .001, v, d)));
  const bass = (t, m, len, v = .42) => { const g = env(t, .006, v, len), f = filt('lowpass', 900, 5, g); f.frequency.setValueAtTime(1100, t); f.frequency.exponentialRampToValueAtTime(220, t + len*.8); osc('sawtooth', hz(m), t, len, f); osc('sine', hz(m), t, len, g); };
  const keys = (t, ms, len, v = .07) => ms.forEach((m, i) => { const g = env(t + i*.008, .008, v, len, music, .5); osc('sine', hz(m), t, len, g); osc('triangle', hz(m), t, len, env(t, .004, v*.35, len*.4, music), 0, 4); osc('sine', hz(m)*4, t, .2, env(t, .002, v*.25, .15)); });
  const horn = (t, m, len, v = .13, to = music) => { const g = env(t, .03, v, len, to, .6), f = filt('lowpass', 1500, 1.5, g), o = osc('sawtooth', hz(m)*.97, t, len, f); o.frequency.exponentialRampToValueAtTime(hz(m), t + .06); osc('square', hz(m), t, len, filt('lowpass', 900, 1, env(t, .03, v*.3, len, to)), 0, 6); };
  const strings = (t, ms, len, v = .035) => ms.forEach(m => [-9, 8].forEach(d => osc('sawtooth', hz(m), t, len, filt('lowpass', 1300, 1, env(t, len*.35, v, len*.65, music, .7)), 0, d)));
  // eight bars in D minor: chord voicing and bass root
  const CH = [[[53, 57, 60, 64], 38], [[53, 57, 60, 64], 38], [[53, 57, 59, 64], 43], [[53, 57, 59, 64], 43], [[53, 57, 58, 62], 34], [[55, 58, 61, 65], 33], [[53, 57, 60, 64], 38], [[55, 61, 65, 67], 33]];
  const LINE = { 0: 0, 3: 0, 6: 7, 7: 10, 10: 12, 13: 10, 14: 7 };      // bass riff, semitones above the root
  // tune: [bar, sixteenth, note, length in sixteenths]
  const TUNE = [[0, 4, 69, 3], [0, 7, 72, 2], [0, 10, 74, 6], [1, 6, 72, 2], [1, 8, 69, 5], [2, 4, 71, 3], [2, 7, 74, 2], [2, 10, 76, 6], [3, 8, 74, 2], [3, 10, 71, 5], [4, 2, 70, 3], [4, 6, 74, 3], [4, 10, 77, 6], [5, 4, 76, 3], [5, 8, 73, 3], [5, 12, 70, 3], [6, 0, 69, 8], [6, 12, 65, 2], [7, 0, 67, 4], [7, 6, 65, 3], [7, 10, 61, 5]];
  let step = 0, when = 0, mood = 'calm', on = false, timer = 0;
  function play(n, t0, m) {
    const i = n%16, bar = (n/16|0)%8, turn = (n/128|0)%4, t = t0 + (i%2 ? S16*SWING : 0), [ch, root] = CH[bar];
    if (m === 'alert') {                                                  // breaking news: heartbeat, ticking clock, rising strings
      if (i%4 === 0) { kick(t, .8); bass(t, 26, .3, .4); } if (i%4 === 1) kick(t, .45); if (i%2 === 0) hat(t, .13, .02);
      if (i === 0) strings(t, [62, 65, 68, 74], S16*16, .04); if (i === 8) strings(t, [63, 66, 69, 75], S16*8, .04); return;
    }
    const full = m === 'trade';
    if (i in LINE) bass(t, root + LINE[i], S16*(i === 0 ? 2.6 : 1.5));
    if (i === 0 || i === 10 && bar%2 || full && i === 6) keys(t, ch, S16*(i ? 3 : 9));
    if (i%2 === 0) hat(t, i%4 === 2 ? .12 : .06, i === 14 ? .14 : .04); else if (full) hat(t, .045);
    if (i === 0 || i === 7 && full || i === 10) kick(t, full ? .9 : .6);
    if (i === 4 || i === 12) full ? snare(t, .42) : hiss(t, .05, filt('bandpass', 2600, 3, env(t, .001, .16, .05, music, .3)));
    if (full && i === 15 && bar%2) snare(t, .16);
    if (turn > 0 || full) for (const [b, q, note, len] of TUNE) if (b === bar && q === i) turn === 2 ? keys(t, [note, note + 12], S16*len, .08) : horn(t, note, S16*len);
  }
  const ahead = () => { while (when < ctx.currentTime + .18) { play(step++, when, mood); when += S16; } };
  const duck = (d, len) => { const g = music.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.55*d, t, .03); g.setTargetAtTime(.55, t + len, .35); };
  // ---- effects
  const ting = (t, m, v, d) => { osc('sine', hz(m), t, d, env(t, .001, v, d, fx, .5)); osc('sine', hz(m)*2.76, t, d*.5, env(t, .001, v*.4, d*.4, fx)); };
  const thud = (t, v = .9) => { osc('sine', 150, t, .22, env(t, .004, v*.6, .2, fx), 48); hiss(t, .06, filt('lowpass', 1400, 1, env(t, .001, v*.6, .06, fx, .2))); };
  const till = (t, v = .16) => { hiss(t, .05, filt('bandpass', 3200, 2, env(t, .001, v*1.6, .05, fx))); hiss(t + .09, .07, filt('bandpass', 2100, 2, env(t + .09, .001, v*1.8, .07, fx))); ting(t + .16, 88, v, .9); ting(t + .19, 95, v*.8, 1.1); };
  const coins = (t, n, v = .07) => { for (let i = 0; i < n; i++) ting(t + i*.055 + Math.abs(rnd())*.05, 86 + Math.abs(rnd()*16|0), v*(1 - i/n*.6), .22); };
  const FX = {
    wire: t => { for (let i = 0; i < 9; i++) hiss(t + i*.045, .012, filt('bandpass', 2400 + rnd()*500, 4, env(t + i*.045, .001, .3, .015, fx))); ting(t + .44, 91, .08, .3); },
    breaking: t => { thud(t, 1); osc('sine', 62, t, 1.3, env(t, .006, .45, 1.2, fx), 30); for (let i = 0; i < 4; i++) [[62, 69], [58, 65]][i%2].forEach(m => { const f = filt('lowpass', 1800, 1, env(t + i*.27, .015, .17, .27, fx, .5)); osc('sawtooth', hz(m), t + i*.27, .24, f); osc('sawtooth', hz(m), t + i*.27, .24, f, 0, 12); }); duck(.35, 1.2); },
    buy: t => { thud(t); [74, 79].forEach((m, i) => ting(t + .06 + i*.07, m, .12, .3)); },
    sell: t => { thud(t); [74, 67].forEach((m, i) => ting(t + .06 + i*.07, m, .12, .3)); },
    win: t => till(t, .17),
    loss: t => { horn(t, 58, .25, .2, fx); horn(t + .24, 53, .5, .2, fx); },
    // big win: brass fanfare, three tills, a shower of coins and a cheering floor
    bigwin: t => { duck(.18, 2.7); [[0, 62, .14], [.15, 62, .14], [.3, 65, .14], [.45, 69, .3], [.78, 67, .14], [.93, 74, 1.3]].forEach(([d, m, l]) => [0, 4, 7].forEach(k => horn(t + d, m + k, l, .13, fx))); thud(t + .93, 1); [.95, 1.3, 1.65].forEach(d => till(t + d, .15)); coins(t + 1.1, 34);
      hiss(t + .8, 2.4, filt('bandpass', 1100, .6, env(t + .8, .5, .2, 1.9, fx, .6))); hiss(t + .9, 2, filt('bandpass', 2300, .9, env(t + .9, .4, .1, 1.6, fx, .6))); for (let i = 0; i < 4; i++) osc('sine', 900 + 200*i, t + 1 + i*.21, .3, env(t + 1 + i*.21, .05, .035, .27, fx, .8), 2300 + 150*i); },
    // big loss: the floor drops out, a slide whistle down, a crash and a very sorry trombone
    bigloss: t => { duck(.12, 3.6); osc('sine', 1500, t, .85, env(t, .02, .16, .85, fx, .4), 130); thud(t + .85, 1); osc('sine', 90, t + .85, 1, env(t + .85, .006, .5, .9, fx), 28); hiss(t + .85, .7, filt('highpass', 2600, .7, env(t + .85, .002, .16, .6, fx, .7))); for (let i = 0; i < 9; i++) ting(t + .88 + Math.abs(rnd())*.45, 92 + Math.abs(rnd()*14|0), .07, .18);
      [[1.35, 58, .32], [1.72, 56, .32], [2.09, 55, .32], [2.46, 53, 1.3]].forEach(([d, m, l], i) => { const g = env(t + d, .04, .26, l, fx, .6), f = filt('lowpass', 1100, 2.5, g), o = osc('sawtooth', hz(m), t + d, l, f), lfo = ctx.createOscillator(), a = ctx.createGain(); lfo.frequency.value = 5.5; a.gain.value = i === 3 ? hz(m)*.035 : 1.5; lfo.connect(a).connect(o.frequency); lfo.start(t + d); lfo.stop(t + d + l); }); },
    bell: t => { duck(.4, 1.5); for (let i = 0; i < 7; i++) { ting(t + i*.19, 81, .16, 1.3); ting(t + i*.19, 88, .07, .9); } },
  };
  return { fx: (n, t) => FX[n](t ?? ctx.currentTime + .02), mood: m => { mood = m; }, band: play, S16,
    music: v => { if (v === on) return; on = v; clearInterval(timer); if (v) { when = ctx.currentTime + .06; timer = setInterval(ahead, 40); } } };
};
