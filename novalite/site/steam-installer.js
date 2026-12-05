const form = document.querySelector("#appid-form");
const input = document.querySelector("#appid");
const installLink = document.querySelector("#install-link");
const storeLink = document.querySelector("#store-link");
const result = document.querySelector("#result");
let currentStoreUrl = "";

function updateAppId(value) {
  const appId = value.trim();
  const valid = /^[0-9]{1,12}$/.test(appId);
  document.querySelector("#art-id").textContent = valid ? `ID / ${appId}` : "ID / —";
  document.querySelector("#game-id").textContent = valid ? appId : "—";

  if (!valid) {
    document.querySelector("#game-title").textContent = "Entre un AppID";
    document.querySelector("#game-meta").textContent = "La page officielle sera générée ici";
    installLink.href = "#";
    storeLink.href = "#";
    installLink.classList.add("disabled");
    storeLink.classList.add("disabled");
    installLink.setAttribute("aria-disabled", "true");
    storeLink.setAttribute("aria-disabled", "true");
    return;
  }

  currentStoreUrl = `https://store.steampowered.com/app/${appId}/`;
  document.querySelector("#game-title").textContent = `Jeu Steam #${appId}`;
  document.querySelector("#game-meta").textContent = "Identifiant prêt · vérifie le titre sur Steam";
  installLink.href = `steam://install/${appId}`;
  storeLink.href = currentStoreUrl;
  installLink.classList.remove("disabled");
  storeLink.classList.remove("disabled");
  installLink.setAttribute("aria-disabled", "false");
  storeLink.setAttribute("aria-disabled", "false");
}

input.addEventListener("input", () => {
  input.value = input.value.replace(/\D/g, "").slice(0, 12);
  updateAppId(input.value);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const appId = input.value.trim();
  updateAppId(appId);
  document.querySelector("#result-id").textContent = appId;
  result.classList.remove("hidden");
  result.scrollIntoView({ behavior: "smooth", block: "center" });
});

document.querySelector("#copy-link").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(currentStoreUrl);
    button.textContent = "Lien copié ✓";
  } catch {
    button.textContent = "Copie indisponible";
  }
  window.setTimeout(() => { button.textContent = "Copier le lien Store"; }, 1600);
});

updateAppId("");
