'use strict';

// ── Letras sincronizadas ──────────────────────────────────────────
// Editá el texto y los tiempos (en segundos) para cambiar la canción.
const TIMELINE = [
  { time: 0,   text: "When we're out in a crowd laughing loud" },
  { time: 5,   text: "And nobody knows why" },
  { time: 12,  text: "When we're lost at a club, getting drunk" },
  { time: 16,  text: "And you give me that smile" },
  { time: 24,  text: "Going home in the back of a car" },
  { time: 29,  text: "And your hand touches mine" },
  { time: 36,  text: "When we're done making love" },
  { time: 39,  text: "And you look up and give me those eyes" },
  { time: 47,  text: "'Cause all of the small things that you do" },
  { time: 54,  text: "Are what remind me why I fell for you" },
  { time: 59,  text: "And when we're apart, and I'm missing you" },
  { time: 66,  text: "I close my eyes and all I see is you" },
  { time: 71,  text: "And the small things you do" },
  { time: 84,  text: "When you call me at night while you're out" },
  { time: 89,  text: "Getting high with your friends" },
  { time: 96,  text: 'Every "Hi", every "Bye", every "I love you" you\'ve ever said' },
  { time: 108, text: "'Cause all of the small things that you do" },
  { time: 114, text: "Are what remind me why I fell for you" },
  { time: 120, text: "And when we're apart, and I'm missing you" },
  { time: 126, text: "I close my eyes and all I see is you" },
  { time: 131, text: "And the small things you do" },
  { time: 156, text: "When we're done making love" },
  { time: 159, text: "And you look up and give me those eyes" },
  { time: 167, text: "'Cause all of the small things that you do" },
  { time: 174, text: "Are what remind me why I fell for you" },
  { time: 180, text: "And when we're apart, and I'm missing you" },
  { time: 186, text: "I close my eyes and all I see is you" },
  { time: 191, text: "And all I see is you and the small things you do" },
  { time: 203, text: "All the small things you do" },
  { time: 215, text: null },
];

const player   = document.getElementById('player');
const lwordsEl = document.getElementById('lwords');
const mbtn     = document.getElementById('mbtn');

let musicOn = false, lastIdx = -1, outTimer = null;

function showWords(text) {
  clearTimeout(outTimer);
  const existing = lwordsEl.querySelectorAll('.lw');
  if (existing.length) {
    existing.forEach((w, i) => setTimeout(() => w.classList.add('out'), i * 28));
    outTimer = setTimeout(() => buildWords(text), existing.length * 28 + 320);
  } else {
    buildWords(text);
  }
}

function buildWords(text) {
  lwordsEl.innerHTML = '';
  if (!text) return;
  text.split(' ').forEach((word, i) => {
    const span = document.createElement('span');
    span.className = 'lw';
    span.textContent = word;
    lwordsEl.appendChild(span);
    setTimeout(() => span.classList.add('show'), 40 + i * 95);
  });
}

function syncLyrics() {
  if (!musicOn) return;
  const t = player.currentTime;
  let idx = -1;
  for (let i = TIMELINE.length - 1; i >= 0; i--) {
    if (t >= TIMELINE[i].time) { idx = i; break; }
  }
  if (idx === lastIdx) return;
  lastIdx = idx;
  showWords(idx >= 0 ? TIMELINE[idx].text : null);
}

player.addEventListener('timeupdate', syncLyrics);

// ── Música — arranque seguro en móvil ────────────────────────────
function setMusic(on) {
  musicOn = on;
  if (on) {
    mbtn.classList.remove('off');
    player.volume = 0.55;
    const p = player.play();
    if (p && p.catch) p.catch(() => { musicOn = false; mbtn.classList.add('off'); });
  } else {
    mbtn.classList.add('off');
    player.pause();
    lwordsEl.innerHTML = '';
    lastIdx = -1;
  }
}

function toggleMusic(e) {
  if (e) { e.stopPropagation(); e.preventDefault(); }
  setMusic(!musicOn);
}

mbtn.addEventListener('click', toggleMusic);
mbtn.addEventListener('pointerdown', e => e.stopPropagation());

function autoStartMusic() {
  if (!musicOn) setMusic(true);
}
