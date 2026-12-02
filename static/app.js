document.documentElement.classList.add('js');
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// ---- gate ----
const gate = $('#gate');
$('#openBook').addEventListener('click', () => {
  Sound.start().then(() => Sound.invite());
  gate.classList.add('open'); document.body.classList.remove('locked');
  setTimeout(() => gate.remove(), 1400);
});
(() => { const d = $('.dust');
  for (let i = 0; i < 40; i++) { const m = document.createElement('span');
    m.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;animation-duration:${8+Math.random()*14}s;animation-delay:-${Math.random()*14}s;opacity:${.2+Math.random()*.6};transform:scale(${.4+Math.random()*1.2})`;
    d.appendChild(m); } })();

// ---- click sound on every button / link ----
document.addEventListener('click', e => { if (e.target.closest('button, a, .shot, .chap figure') && !e.target.closest('#openBook')) Sound.click(); });

// ---- appearance forms ----
const tabs = $$('.tabs button'), forms = $$('.form'), note = $('#note'), flash = $('#flash'), stage = $('.stage');
tabs.forEach(b => b.addEventListener('click', () => {
  if (b.getAttribute('aria-selected') === 'true') return;
  const dark = b.dataset.key === 'silence' || b.dataset.key === 'mask';
  flash.className = dark ? 'go mono' : 'go'; stage.classList.toggle('mono', dark);
  setTimeout(() => {
    tabs.forEach(t => t.setAttribute('aria-selected', t === b));
    forms.forEach(i => i.classList.toggle('on', i.dataset.key === b.dataset.key));
    note.textContent = b.dataset.note;
  }, 160);
  setTimeout(() => flash.className = '', 700);
}));

// ---- chapter reader ----
const tocb = $$('.tocb'), chaps = $$('.chap'), chCount = $('#chCount'); let chi = 0;
function goChapter(i) {
  chi = (i + chaps.length) % chaps.length;
  chaps.forEach((c, k) => c.classList.toggle('on', k === chi));
  tocb.forEach((b, k) => b.classList.toggle('sel', k === chi));
  chCount.textContent = (chi + 1) + ' / ' + chaps.length;
}
tocb.forEach((b, k) => b.addEventListener('click', () => goChapter(k)));
$('#prevCh').onclick = () => goChapter(chi - 1); $('#nextCh').onclick = () => goChapter(chi + 1);

// ---- battle stage ----
const sprites = $$('.sprite'), moves = $$('.mv'), spTag = $('#spriteTag');
const FX = { slash: 'lunge', pierce: 'lunge', blunt: 'lunge', damaged: 'shake', evade: 'dodge', move: 'dodge', idle: '' };
moves.forEach(m => m.addEventListener('click', () => {
  moves.forEach(x => x.classList.toggle('sel', x === m));
  sprites.forEach(s => s.classList.remove('on', 'fx-lunge', 'fx-shake', 'fx-dodge'));
  const sp = sprites.find(s => s.dataset.key === m.dataset.key); sp.classList.add('on');
  void sp.offsetWidth; if (FX[m.dataset.key]) sp.classList.add('fx-' + FX[m.dataset.key]);
  spTag.innerHTML = m.innerHTML.replace(/<i[^>]*><\/i>/, '');
}));

// ---- combat page filter + tilt ----
const cards = $$('.page'), chips = $$('.chip');
chips.forEach(c => c.addEventListener('click', () => {
  chips.forEach(x => x.classList.toggle('on', x === c));
  cards.forEach(p => p.classList.toggle('hide', c.dataset.k !== 'all' && !p.dataset.kinds.split(' ').includes(c.dataset.k)));
}));
cards.forEach(p => {
  p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    p.style.transform = `perspective(700px) rotateY(${x*9}deg) rotateX(${-y*9}deg) translateY(-4px)`; });
  p.addEventListener('pointerleave', () => p.style.transform = '');
});

// ---- lightbox (chapter art + scenes) ----
const shots = $$('.chap figure, .shot'), lb = $('#lightbox'); let cur = 0;
function show(i) {
  cur = (i + shots.length) % shots.length;
  $('#lbImg').src = shots[cur].querySelector('img').src;
  const fc = shots[cur].querySelector('figcaption'); $('#lbCap').innerHTML = fc ? fc.innerHTML : '';
  lb.hidden = false;
}
shots.forEach((s, i) => { s.addEventListener('click', () => show(i)); s.addEventListener('keydown', e => { if (e.key === 'Enter') show(i); }); });
$('#lbClose').onclick = () => lb.hidden = true; $('#lbPrev').onclick = () => show(cur - 1); $('#lbNext').onclick = () => show(cur + 1);
lb.addEventListener('click', e => { if (e.target === lb) lb.hidden = true; });
document.addEventListener('keydown', e => { if (lb.hidden) return;
  if (e.key === 'Escape') lb.hidden = true; if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });

// ---- music toggle + volume (click sounds are never muted) ----
const sb = $('#soundBtn'), ss = $('#soundState'), vol = $('#vol');
function paintMusic() { sb.setAttribute('aria-pressed', Sound.musicOn); ss.textContent = Sound.musicOn ? 'on' : 'off'; }
function paintVol() { vol.style.setProperty('--v', vol.value + '%'); }
vol.value = Math.round(Sound.volume * 100); paintMusic(); paintVol();
sb.addEventListener('click', () => { Sound.setMusic(!Sound.musicOn); paintMusic(); });
vol.addEventListener('input', () => { Sound.setVolume(vol.value / 100); paintVol(); });

// ---- progress + active nav ----
const prog = $('#progress'), navLinks = $$('.shelf a'), secs = navLinks.map(a => $(a.getAttribute('href')));
function onScroll() {
  const h = document.documentElement; prog.style.width = (h.scrollTop / (h.scrollHeight - innerHeight) * 100 || 0) + '%';
  let k = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) k = i; });
  navLinks.forEach((a, i) => a.classList.toggle('act', i === k));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// ---- music-reactive visuals ----
const cv = $('#viz'), g = cv.getContext('2d'), root = document.documentElement.style; let pulse = 0, tt = 0;
function fit() { const d = devicePixelRatio || 1; cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; }
addEventListener('resize', fit); fit();
function frame() {
  requestAnimationFrame(frame); tt += .016;
  const b = Sound.bands(), W = cv.width, H = cv.height, N = 72;
  const target = b ? Math.min(1, b.bass * 1.35) : 0;
  pulse += (target - pulse) * (target > pulse ? .35 : .08); root.setProperty('--pulse', pulse.toFixed(3));
  g.clearRect(0, 0, W, H); const bw = W / N;
  for (let i = 0; i < N; i++) {
    const v = b ? b.bins[Math.floor(2 + Math.pow(i / N, 1.7) * 180)] / 255 : .04 + .03 * Math.sin(tt * 1.4 + i * .35);
    const h = Math.max(2, v * H * .95); g.fillStyle = `rgba(242,169,59,${.3 + v * .7})`; g.fillRect(i * bw + bw * .3, H - h, bw * .4, h);
  }
}
frame();
