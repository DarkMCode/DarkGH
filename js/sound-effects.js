// Tableau des effets sonores (portfolio) : un clic joue le son,
// et sa forme d'onde se dévoile au fil de la lecture.
import { getWaveform, drawWaveform } from "/js/waveform.js";

const COLUMNS = 2;

const table = document.getElementById("sfx-table");
const player = document.getElementById("sfx-player");
const fader = document.getElementById("sfx-fader");
const faderValue = document.getElementById("sfx-fader-value");

player.volume = Number(fader.value);
fader.addEventListener("input", () => {
  player.volume = Number(fader.value);
  faderValue.textContent = String(Math.round(player.volume * 100));
});

let currentCell = null;
let animId = null;

function play(cell, src) {
  cancelAnimationFrame(animId);
  if (currentCell) currentCell.style.setProperty("--wave-clip", "0%");

  currentCell = cell;
  player.src = src;
  player.play();
  cell.style.setProperty("--wave-clip", "100%");

  const update = () => {
    if (player.duration) {
      cell.style.setProperty("--wave-clip", `${100 - (player.currentTime / player.duration) * 100}%`);
    }
    if (!player.ended) animId = requestAnimationFrame(update);
  };
  animId = requestAnimationFrame(update);
}

const files = await fetch("/json/soundEffects.json").then((r) => r.json());
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let row = null;

for (const file of files) {
  if (!file.toLowerCase().endsWith(".mp3")) continue;

  const src = "/assets/soundEffects/" + file;
  let buffer;
  try {
    const response = await fetch(src);
    if (!response.ok) throw new Error("introuvable");
    buffer = await audioCtx.decodeAudioData(await response.arrayBuffer());
  } catch (error) {
    console.warn("Effet sonore ignoré :", file, error);
    continue;
  }

  if (!row || row.children.length === COLUMNS) {
    row = table.insertRow();
  }

  const cell = row.insertCell();
  const label = document.createElement("span");
  label.textContent = file.replace(/\.[^/.]+$/, "");
  cell.append(label);
  cell.tabIndex = 0;
  cell.setAttribute("role", "button");
  cell.setAttribute("aria-label", `Écouter l'effet « ${label.textContent} »`);

  const canvas = document.createElement("canvas");
  canvas.width = 210;
  canvas.height = 30;
  drawWaveform(canvas, getWaveform(buffer, canvas.width), "#000");
  cell.style.setProperty("--waveform", `url(${canvas.toDataURL("image/png")})`);

  cell.addEventListener("click", () => play(cell, src));
  cell.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(cell, src); }
  });
}

// Complète la dernière ligne avec des cases vides.
while (row && row.children.length < COLUMNS) row.insertCell();
