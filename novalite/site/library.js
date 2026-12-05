const PROFILE_KEY = "novalite-play-profiles-v1";
const LEGACY_GAME_KEY = "gamedock-library-v1";
const splash = document.querySelector("#splash");
const profileScreen = document.querySelector("#profile-screen");
const appShell = document.querySelector("#app-shell");
const modal = document.querySelector("#game-modal");
const toast = document.querySelector("#toast");
let profiles = loadProfiles();
let activeProfile = null;
let games = [];
let selectedImage = "";
let toastTimer;

function loadProfiles() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY) || "[]");
    if (Array.isArray(saved) && saved.length) return saved.filter((profile) => profile && profile.id && typeof profile.name === "string");
  } catch { /* Start with a fresh local profile. */ }
  const initial = [{ id: "player-1", name: "Joueur 1" }];
  try {
    const oldGames = JSON.parse(localStorage.getItem(LEGACY_GAME_KEY) || "[]");
    if (Array.isArray(oldGames) && oldGames.length) localStorage.setItem("novalite-play-games-player-1", JSON.stringify(oldGames));
  } catch { /* Old library is optional. */ }
  saveProfiles(initial);
  return initial;
}

function saveProfiles(list = profiles) {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(list)); }
  catch { showToast("Le navigateur n’a pas pu enregistrer les profils."); }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2600);
}

function profileColor(index) {
  return ["linear-gradient(145deg,#6479b4,#3d4b69)","linear-gradient(145deg,#54a999,#285d67)","linear-gradient(145deg,#bb7c9b,#704b78)","linear-gradient(145deg,#ce9c55,#7b6046)","linear-gradient(145deg,#5d9bc2,#38547a)"][index % 5];
}

function renderProfiles() {
  const container = document.querySelector("#profiles");
  container.replaceChildren();
  profiles.forEach((profile, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "profile-card";
    const avatar = document.createElement("span");
    avatar.className = "profile-avatar";
    avatar.style.background = profileColor(index);
    avatar.textContent = profile.name.trim().slice(0, 1).toUpperCase();
    const name = document.createElement("span");
    name.textContent = profile.name;
    button.append(avatar, name);
    button.addEventListener("click", () => selectProfile(profile));
    container.append(button);
  });
}

function selectProfile(profile) {
  activeProfile = profile;
  try { games = JSON.parse(localStorage.getItem(`novalite-play-games-${profile.id}`) || "[]"); }
  catch { games = []; }
  if (!Array.isArray(games)) games = [];
  const profileIndex = profiles.findIndex((item) => item.id === profile.id);
  const initial = profile.name.trim().slice(0, 1).toUpperCase();
  document.querySelector("#active-avatar").textContent = initial;
  document.querySelector("#active-avatar").style.background = profileColor(Math.max(0, profileIndex));
  document.querySelector("#active-profile-name").textContent = profile.name;
  document.querySelector("#welcome-name").textContent = profile.name.toUpperCase();
  renderGames();
  profileScreen.classList.add("hidden");
  appShell.classList.remove("hidden");
}

function saveGames() {
  if (!activeProfile) return;
  try { localStorage.setItem(`novalite-play-games-${activeProfile.id}`, JSON.stringify(games)); }
  catch { showToast("La mémoire du navigateur est pleine. Retire des images puis réessaie."); }
}

function renderGames() {
  const grid = document.querySelector("#game-grid");
  grid.replaceChildren();
  const query = document.querySelector("#search").value.trim().toLocaleLowerCase("fr");
  const visible = games.filter((game) => `${game.name} ${game.appId}`.toLocaleLowerCase("fr").includes(query));
  const empty = games.length === 0;
  visible.forEach((game) => grid.append(createGameTile(game)));
  if (empty) {
    const note = document.createElement("div");
    note.className = "empty-games";
    note.innerHTML = "<b>Aucun jeu ajouté pour ce profil</b><span>Utilise le bouton + pour remplir les trois champs obligatoires.</span>";
    grid.append(note);
  } else if (visible.length === 0) {
    const note = document.createElement("div");
    note.className = "empty-games";
    note.textContent = "Aucun jeu ne correspond à ta recherche.";
    grid.append(note);
  } else if (visible.length === 0) {
    const note = document.createElement("div");
    note.className = "empty-games";
    note.textContent = "Aucun jeu ne correspond à ta recherche.";
    grid.append(note);
  }
  document.querySelector("#spotlight").classList.toggle("empty-spotlight", empty);
  document.querySelector("#spotlight-empty").classList.toggle("hidden", !empty);
  document.querySelector("#spotlight-game").classList.toggle("hidden", empty);
  if (!empty) featureGame(games[0], false);
}

function createGameTile(game) {
  const tile = document.createElement("article");
  tile.className = "game-tile";
  const imageButton = document.createElement("div");
  imageButton.className = "tile-image";
  imageButton.setAttribute("aria-label", `Mettre ${game.name} en avant`);
  imageButton.setAttribute("role", "button");
  imageButton.tabIndex = 0;
  if (game.image) {
    const image = document.createElement("img");
    image.src = game.image;
    image.alt = `Image de ${game.name}`;
    imageButton.append(image);
  } else {
    const placeholder = document.createElement("span");
    placeholder.className = "legacy-placeholder";
    placeholder.textContent = String(game.name || "?").slice(0, 1).toUpperCase();
    imageButton.append(placeholder);
  }
  const id = document.createElement("span");
  id.className = "tile-appid";
  id.textContent = `APPID · ${game.appId}`;
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "tile-remove";
  remove.textContent = "×";
  remove.title = "Retirer ce jeu";
  remove.addEventListener("click", (event) => {
    event.stopPropagation();
    games = games.filter((item) => item.appId !== game.appId);
    saveGames();
    renderGames();
    showToast(`${game.name} retiré.`);
  });
  imageButton.append(id, remove);
  imageButton.addEventListener("click", () => featureGame(game));
  imageButton.addEventListener("keydown", (event) => {
    if (event.target === imageButton && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      featureGame(game);
    }
  });
  const body = document.createElement("div");
  body.className = "tile-body";
  const title = document.createElement("div");
  title.className = "tile-title";
  title.textContent = game.name;
  const launch = document.createElement("a");
  launch.className = "tile-launch";
  launch.href = `steam://run/${encodeURIComponent(game.appId)}`;
  launch.textContent = "▶  Jouer avec Steam";
  body.append(title, launch);
  tile.append(imageButton, body);
  return tile;
}

function featureGame(game, scroll = true) {
  const spotlight = document.querySelector("#spotlight");
  spotlight.classList.remove("empty-spotlight");
  document.querySelector("#spotlight-image").style.backgroundImage = game.image ? `url("${game.image}")` : "linear-gradient(135deg,#303b55,#161d2b)";
  document.querySelector("#spotlight-title").textContent = game.name;
  document.querySelector("#spotlight-appid").textContent = `APPID ${game.appId}`;
  document.querySelector("#spotlight-play").href = `steam://run/${encodeURIComponent(game.appId)}`;
  document.querySelector("#spotlight-empty").classList.add("hidden");
  document.querySelector("#spotlight-game").classList.remove("hidden");
  if (scroll) spotlight.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function openModal() {
  document.querySelector("#form-error").classList.add("hidden");
  modal.classList.remove("hidden");
  document.querySelector("#game-name").focus();
}

function closeModal() {
  modal.classList.add("hidden");
  document.querySelector("#game-form").reset();
  document.querySelector("#image-preview").classList.add("hidden");
  document.querySelector("#file-prompt").classList.remove("hidden");
  selectedImage = "";
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, 960 / image.width, 540 / image.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      const data = canvas.toDataURL("image/webp", 0.7);
      if (data.length > 320000) reject(new Error("Cette image est encore trop lourde après compression. Essaie une image plus petite."));
      else resolve(data);
    };
    image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error("Impossible de lire cette image.")); };
    image.src = objectUrl;
  });
}

document.querySelector("#game-image").addEventListener("change", async (event) => {
  const file = event.currentTarget.files?.[0];
  if (!file) { selectedImage = ""; return; }
  if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) {
    event.currentTarget.value = "";
    document.querySelector("#form-error").textContent = "Choisis une image de 8 Mo maximum.";
    document.querySelector("#form-error").classList.remove("hidden");
    selectedImage = "";
    return;
  }
  try {
    selectedImage = await compressImage(file);
    const preview = document.querySelector("#image-preview");
    preview.src = selectedImage;
    preview.classList.remove("hidden");
    document.querySelector("#file-prompt").classList.add("hidden");
    document.querySelector("#form-error").classList.add("hidden");
  } catch (error) {
    event.currentTarget.value = "";
    selectedImage = "";
    document.querySelector("#form-error").textContent = error.message;
    document.querySelector("#form-error").classList.remove("hidden");
  }
});

document.querySelector("#game-appid").addEventListener("input", (event) => {
  event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "").slice(0, 12);
});
document.querySelector("#add-game").addEventListener("click", openModal);
document.querySelector("#spotlight-add").addEventListener("click", openModal);
document.querySelector("#close-modal").addEventListener("click", closeModal);
document.querySelector("#cancel-modal").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
document.querySelector("#search").addEventListener("input", renderGames);
document.querySelector("#switch-profile").addEventListener("click", () => {
  renderProfiles();
  appShell.classList.add("hidden");
  profileScreen.classList.remove("hidden");
});

document.querySelector("#game-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  const name = document.querySelector("#game-name").value.trim();
  const appId = document.querySelector("#game-appid").value.trim();
  const error = document.querySelector("#form-error");
  if (!name || !/^\d{1,12}$/.test(appId) || !selectedImage) {
    error.textContent = "Remplis les trois cases : nom, AppID et image.";
    error.classList.remove("hidden");
    return;
  }
  if (games.some((game) => game.appId === appId)) {
    error.textContent = "Cet AppID est déjà dans le profil.";
    error.classList.remove("hidden");
    return;
  }
  games.unshift({ name, appId, image: selectedImage, addedAt: new Date().toISOString() });
  saveGames();
  closeModal();
  renderGames();
  showToast(`${name} ajouté à la bibliothèque.`);
});

document.querySelector("#export-library").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(games, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${activeProfile?.name || "novalite"}-bibliotheque.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Copie de la bibliothèque téléchargée.");
});

document.querySelector("#open-profile-form").addEventListener("click", () => {
  const profileForm = document.querySelector("#profile-form");
  profileForm.classList.remove("hidden");
  document.querySelector("#profile-name").focus();
});
document.querySelector("#profile-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const field = document.querySelector("#profile-name");
  const name = field.value.trim();
  if (!name) return;
  const profile = { id: `player-${Date.now()}`, name };
  profiles.push(profile);
  saveProfiles();
  event.currentTarget.reset();
  event.currentTarget.classList.add("hidden");
  renderProfiles();
  showToast(`${name} peut maintenant choisir son profil.`);
});

document.querySelector("#clock").textContent = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date());
renderProfiles();
let bootFinished = false;
function finishBoot() {
  if (bootFinished) return;
  bootFinished = true;
  clearTimeout(bootTimer);
  splash.classList.add("exit");
  window.setTimeout(() => {
    splash.classList.add("hidden");
    profileScreen.classList.remove("hidden");
  }, 480);
}
const bootTimer = window.setTimeout(finishBoot, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 650 : 1750);
splash.addEventListener("click", finishBoot);
window.addEventListener("keydown", () => {
  if (!splash.classList.contains("hidden") && !splash.classList.contains("exit")) finishBoot();
});

