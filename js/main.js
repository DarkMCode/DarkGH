// Menu mobile : ouvre / ferme la navigation sur petit écran.
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

// Volume de départ des vidéos locales : <video data-volume="0.5">
document.querySelectorAll("video[data-volume]").forEach((video) => {
  video.volume = Number(video.dataset.volume);
});
