// Sound: click SFX + invitation SFX are always on; only the background music can be muted / turned down.
const Sound = (() => {
  let ctx, master, mGain, bgm = null, an = null, fbuf = null, clickBuf = null, inviteBuf = null, cur = null, started = false;
  let vol = .7, musicOn = true;
  try { const s = JSON.parse(localStorage.getItem('snd') || '{}'); if (typeof s.vol === 'number') vol = s.vol; if (typeof s.on === 'boolean') musicOn = s.on; } catch (e) {}
  const save = () => { try { localStorage.setItem('snd', JSON.stringify({ vol, on: musicOn })); } catch (e) {} };
  async function load(url) { try { const r = await fetch(url); return await ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { return null; } }
  async function loadBgm() {
    try {
      bgm = new Audio(document.body.dataset.bgm); bgm.loop = true;
      an = ctx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .8; fbuf = new Uint8Array(an.frequencyBinCount);
      ctx.createMediaElementSource(bgm).connect(mGain);
      if (musicOn) await bgm.play();
    } catch (e) { bgm = null; an = null; }
  }
  async function start() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
      mGain = ctx.createGain(); mGain.gain.value = vol; mGain.connect(master);
    }
    await ctx.resume();
    if (!started) {
      started = true;
      [clickBuf, inviteBuf] = await Promise.all([load(document.body.dataset.click), load(document.body.dataset.invite)]);
      await loadBgm(); if (an) { mGain.connect(an); }
    }
  }
  function play(buf, g = .85) {
    if (!ctx || !buf) return;
    if (cur) { try { cur.stop(); } catch (e) {} }
    const s = ctx.createBufferSource(), n = ctx.createGain(); s.buffer = buf; n.gain.value = g;
    s.connect(n); n.connect(master); s.start(); cur = s;
  }
  function setMusic(v) { musicOn = v; save(); if (bgm) v ? bgm.play() : bgm.pause(); }
  function setVolume(v) { vol = Math.max(0, Math.min(1, v)); save(); if (mGain) mGain.gain.setTargetAtTime(vol, ctx.currentTime, .05); }
  function bands() {
    if (!an || !musicOn || !bgm || bgm.paused) return null;
    an.getByteFrequencyData(fbuf);
    const avg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += fbuf[i]; return s / (b - a) / 255; };
    return { bass: avg(1, 8), mid: avg(8, 40), level: avg(1, 120), bins: fbuf };
  }
  return { start, setMusic, setVolume, bands,
           click: () => play(clickBuf), invite: () => play(inviteBuf, 1),
           get volume() { return vol; }, get musicOn() { return musicOn; }, get bgm() { return bgm; } };
})();
