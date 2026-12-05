const $ = (selector) => document.querySelector(selector);
const form = $("#builder-form");
const nameInput = $("#system-name");
const desktopInput = $("#desktop");
const memoryInput = $("#memory");
const generated = { packages: [], filename: "novalite.list.chroot" };

function desktopLabel(value) {
  return value === "lxqt" ? "LXQt" : "XFCE";
}

function selectedPackages() {
  const desktop = desktopInput.value === "lxqt" ? ["task-lxqt-desktop"] : ["task-xfce-desktop", "xfce4-goodies"];
  const common = ["lightdm", "network-manager", "pipewire-audio", "wireplumber", "sudo", "udisks2", "gvfs"];
  const graphics = ["xserver-xorg", "mesa-utils", "mesa-vulkan-drivers", "fonts-noto", "greybird-gtk-theme", "papirus-icon-theme"];
  const selected = [
    ...desktop,
    ...common,
    ...graphics,
    ...( $("#browser").checked ? ["firefox-esr"] : []),
    ...( $("#gaming").checked ? ["default-jre"] : []),
    ...( $("#firmware").checked ? ["firmware-linux", "firmware-linux-nonfree", "firmware-iwlwifi", "firmware-realtek", "firmware-atheros", "firmware-brcm80211", "firmware-misc-nonfree", "intel-microcode"] : [])
  ];
  return [...new Set(selected)];
}

function updatePreview() {
  const cleanName = nameInput.value.trim() || "NovaLite";
  const desktop = desktopLabel(desktopInput.value);
  $("#preview-name").textContent = cleanName;
  $("#preview-desktop").textContent = desktop.toUpperCase();
  $("#preview-desktop-2").textContent = desktop;
  $("#preview-memory").textContent = `${memoryInput.value} Go`;
  $("#package-count").textContent = `${selectedPackages().length} PAQUETS`;
}

function packageList() {
  const desktop = desktopLabel(desktopInput.value);
  const graphics = $("#graphics").value;
  const lines = [
    `# NovaLite — profil généré pour ${nameInput.value.trim() || "NovaLite"}`,
    `# Debian 13 trixie | amd64 | ${desktop} | ${memoryInput.value} Go RAM cible`,
    `# GPU sélectionné : ${graphics}`,
    ...selectedPackages()
  ];
  if (graphics === "nvidia") lines.splice(3, 0, "# NVIDIA propriétaire non inclus : choisir le pilote après vérification du modèle exact.");
  return `${lines.join("\n")}\n`;
}

function buildCommand() {
  return 'sudo lb config --distribution trixie --architectures amd64 --binary-image iso-hybrid --archive-areas "main contrib non-free non-free-firmware" --debian-installer live --bootappend-live "boot=live components username=user hostname=novalite quiet splash" && sudo lb build';
}

form.addEventListener("input", updatePreview);
form.addEventListener("change", updatePreview);
$("#generate").addEventListener("click", () => {
  if (!form.reportValidity()) return;
  generated.packages = selectedPackages();
  $("#command-preview").textContent = buildCommand();
  $("#result-summary").textContent = `${generated.packages.length} paquets prêts pour ${nameInput.value.trim() || "NovaLite"}. Télécharge la liste, remplace celle du projet, puis lance la compilation GitHub Actions.`;
  $("#result").classList.remove("hidden");
  $("#result").scrollIntoView({ behavior: "smooth", block: "center" });
});

$("#download-list").addEventListener("click", () => {
  const blob = new Blob([packageList()], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = generated.filename;
  link.click();
  URL.revokeObjectURL(link.href);
});

$("#copy-command").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(buildCommand());
    button.textContent = "Copié ✓";
  } catch {
    button.textContent = "Copie refusée";
  }
  window.setTimeout(() => { button.textContent = "Copier"; }, 1600);
});

$("#close-result").addEventListener("click", () => $("#result").classList.add("hidden"));
updatePreview();
