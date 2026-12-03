// Démo d'ambiance évolutive : 8 versions d'une même musique jouées en parallèle,
// une seule audible à la fois. Les fichiers ne sont chargés qu'au premier clic sur Play.

const TRACKS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/assets/musics/Davelthys ${n} Master.mp3`);
const FADE_TIME = 1000; // durée des fondus, en ms

const playBtn   = document.getElementById("playStopBtn");
const btnDown   = document.getElementById("amb_down");
const btnUp     = document.getElementById("amb_up");
const fader     = document.getElementById("fader");
const faderText = document.getElementById("fader-value");
const cover     = document.getElementById("progress-cover");
const loading   = document.getElementById("demo-loading");

let tracks = null;      // éléments <audio>, créés au premier Play
let index = 0;          // ambiance active (0 à 7)
let vol = Number(fader.value);
let isPlaying = false;

function loadTracks() {
  tracks = TRACKS.map((src) => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    return audio;
  });

  // Attend que les 8 pistes soient prêtes pour qu'elles démarrent bien synchronisées.
  return Promise.all(tracks.map((audio) => new Promise((resolve) => {
    if (audio.readyState >= 4) return resolve();
    audio.addEventListener("canplaythrough", resolve, { once: true });
    audio.addEventListener("error", resolve, { once: true });
  })));
}

function fade(audio, to) {
  clearInterval(audio.fadeTimer);
  const from = audio.volume;
  const start = performance.now();

  audio.fadeTimer = setInterval(() => {
    const p = Math.min((performance.now() - start) / FADE_TIME, 1);
    audio.volume = from + (to - from) * Math.sqrt(p);
    if (p === 1) clearInterval(audio.fadeTimer);
  }, 20);
}

function updateButtons() {
  btnDown.disabled = !isPlaying || index === 0;
  btnUp.disabled   = !isPlaying || index === tracks.length - 1;
}

function updateProgress() {
  cover.style.width = `${100 - ((index + 1) / 8) * 100}%`;
}

async function start() {
  if (!tracks) {
    playBtn.setAttribute("aria-busy", "true");
    playBtn.disabled = true;
    loading.hidden = false;
    await loadTracks();
    loading.hidden = true;
    playBtn.disabled = false;
    playBtn.removeAttribute("aria-busy");
  }

  tracks.forEach((audio, i) => {
    audio.currentTime = 0;
    audio.volume = i === index ? vol : 0;
    audio.play();
  });

  isPlaying = true;
  playBtn.textContent = "Stop";
  updateButtons();
  updateProgress();
}

function stop() {
  tracks.forEach((audio) => {
    clearInterval(audio.fadeTimer);
    audio.pause();
    audio.currentTime = 0;
  });

  isPlaying = false;
  playBtn.textContent = "Play";
  updateButtons();
}

function changeAmbience(step) {
  const next = index + step;
  if (!isPlaying || next < 0 || next >= tracks.length) return;

  fade(tracks[index], 0);
  index = next;
  fade(tracks[index], vol);

  updateButtons();
  updateProgress();
}

playBtn.addEventListener("click", () => (isPlaying ? stop() : start()));
btnDown.addEventListener("click", () => changeAmbience(-1));
btnUp.addEventListener("click", () => changeAmbience(+1));

fader.addEventListener("input", () => {
  vol = Number(fader.value);
  faderText.textContent = String(Math.round(vol * 100));
  if (isPlaying) {
    clearInterval(tracks[index].fadeTimer);
    tracks[index].volume = vol;
  }
});

updateProgress();
