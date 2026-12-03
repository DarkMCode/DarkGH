// Liens vers les plateformes, générés à partir de /json/fanlinks.json.
const list = document.getElementById("fanlinks");

fetch("/json/fanlinks.json")
  .then((r) => r.json())
  .then((fanlinks) => {
    for (const [name, { link, logo }] of Object.entries(fanlinks)) {
      const li = document.createElement("li");
      li.innerHTML = `<a target="_blank" rel="noopener noreferrer"><img alt="" height="34"></a>`;
      li.querySelector("a").href = link;
      li.querySelector("img").src = logo;
      li.querySelector("img").alt = `Dark G.H. sur ${name}`;
      list.append(li);
    }
  });
