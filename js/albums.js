// Albums : chaque <div class="album" data-album="relax"> est rempli à partir de /json/albums/relax.json.
// Un clic sur les pochettes ouvre un petit menu avec les plateformes d'écoute.

const menu = document.createElement("div");
menu.className = "platform-menu";
menu.hidden = true;
document.body.append(menu);

let openFor = null; // album dont le menu est ouvert

function closeMenu() {
  menu.hidden = true;
  openFor = null;
}

function openMenu(event, album, links) {
  event.stopPropagation();

  if (openFor === album) return closeMenu();   // second clic sur le même album : on ferme

  menu.innerHTML = "";
  for (const [platform, url] of Object.entries(links)) {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";

    const img = document.createElement("img");
    img.src = `/assets/logos/plateformes/${platform}-logo.webp`;
    img.alt = `Écouter sur ${platform.replace("-", " ")}`;

    a.append(img);
    menu.append(a);
  }

  menu.style.left = `${Math.min(event.clientX, window.innerWidth - 200)}px`;
  menu.style.top = `${event.clientY}px`;
  menu.hidden = false;
  openFor = album;
}

document.querySelectorAll(".album[data-album]").forEach(async (album) => {
  const data = await fetch(`/json/albums/${album.dataset.album}.json`).then((r) => r.json());

  album.innerHTML = `
    <h3 class="name"></h3>
    <button class="album-covers" type="button" aria-haspopup="true">
      <img src="${data["image-front"]}" alt="" width="200" height="200" loading="lazy">
      <img src="${data["image-back"]}" alt="" width="200" height="200" loading="lazy">
    </button>
    <p class="note">Cliquez sur la pochette pour écouter</p>`;

  album.querySelector(".name").textContent = data.name;
  const button = album.querySelector(".album-covers");
  button.setAttribute("aria-label", `Écouter l'album ${data.name}`);
  button.addEventListener("click", (event) => openMenu(event, album, data.links));
});

document.addEventListener("click", closeMenu);
window.addEventListener("scroll", closeMenu, { passive: true });
document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());
