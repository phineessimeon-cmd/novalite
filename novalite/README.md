# NovaLite

NovaLite est un prototype de système Live léger basé sur Debian. Il démarre depuis une clé USB et permet d'essayer le bureau sans installer Linux ni effacer Windows.

## Site Générateur NovaLite

L'interface NovaLite Play est dans `site/index.html`. Elle affiche le logo au démarrage, propose un choix de profils, puis ouvre une bibliothèque de style console. Pour ajouter un jeu, il faut remplir les trois champs : nom, AppID Steam et image. Les profils, la liste et les images sont conservés dans le stockage local du navigateur. Le bouton Jouer demande au client Steam de lancer le jeu; ses fichiers restent sur le PC. L'outil AppID précédent est dans `site/steam-installer.html`, et le générateur de profil NovaLite dans `site/novalite-builder.html`.

## Choix de conception

- **Base :** Debian 13 « trixie », architecture x86-64.
- **Bureau :** XFCE, plus léger que les bureaux complets habituels et assez simple à prendre en main.
- **Réseau et son :** NetworkManager, PipeWire et firmwares Debian courants pour les cartes Intel, Realtek, Broadcom et Atheros.
- **Graphiques :** pilotes libres Mesa et microcode Intel. Le pilote NVIDIA propriétaire n'est pas forcé dans l'image : il dépend du modèle de carte, et certains anciens GPU ne fonctionnent qu'avec une branche précise.
- **Jeux :** Java et les pilotes Mesa sont inclus comme base pour Minecraft. Le lanceur et les performances dépendent du modèle exact du PC; aucun résultat de performance n'est garanti.
- **Interface :** thème Greybird et icônes Papirus. Les réglages restent modestes pour limiter la mémoire utilisée.

## Direction de conception inspirée du Steam Deck

Pour NovaLite, l'idée à reprendre est le parcours simple d'une console au premier démarrage : logo animé, choix de profil local, réglages rapides (langue, réseau, affichage et manette), puis une page d'accueil centrée sur les jeux avec une option claire pour ouvrir le bureau XFCE. L'interface doit rester légère et utilisable à la souris comme à la manette. Cette section décrit la direction de la prochaine version; elle n'est pas encore intégrée à l'ISO.

Le fichier SteamOS fourni est une image de récupération compressée, pas un thème graphique. Il sert de référence visuelle et de parcours. Valve précise que l'option de réimage remplace SteamOS et efface les données locales; NovaLite garde donc sa propre base Debian et ses propres fichiers de configuration. [Instructions officielles de récupération SteamOS](https://help.steampowered.com/en/faqs/view/1B71-EDF2-EB6D-2BB3)

L'image est volontairement en **64 bits**. Si le portable est un ancien modèle 32 bits, cette ISO ne démarrera pas : il faudra préparer une variante dédiée après avoir vérifié son processeur.

## Générer l'ISO avec GitHub Actions

1. Crée un dépôt GitHub et copie **le contenu** du dossier `novalite` à la racine du dépôt. Les dossiers `config` et `.github` doivent être directement à la racine.
2. Envoie les fichiers sur GitHub.
3. Ouvre l'onglet **Actions**, sélectionne **Build NovaLite ISO**, puis **Run workflow**.
4. Quand l'action finit, ouvre son résultat et télécharge l'artefact `novalite-live-iso`. Il contient le fichier ISO.

Le workflow construit l'image dans un conteneur Debian officiel. La première compilation télécharge les paquets Debian et peut prendre plusieurs minutes.

## Tester sans toucher à Windows

1. Sauvegarde les fichiers importants et utilise une clé USB vide d'au moins 8 Go.
2. Écris l'ISO sur la clé avec Rufus ou balenaEtcher. **L'écriture efface le contenu de la clé sélectionnée**, donc vérifie bien le lecteur choisi.
3. Redémarre le PC, ouvre son menu de démarrage (souvent F12, F9, Esc ou une autre touche indiquée au démarrage) et choisis la clé USB.
4. Choisis le mode Live / « Try » et teste le Wi-Fi, le son, l'affichage, le pavé tactile et la veille. Ne lance pas l'installation sur le disque si tu veux conserver Windows.

## Matériel et limites

La liste de firmwares couvre des familles courantes, mais aucun ISO générique ne peut garantir le Wi-Fi de chaque vieux portable. Les GPU NVIDIA hybrides demandent le modèle exact pour sélectionner le bon pilote; certains pilotes propriétaires peuvent aussi nécessiter une installation après le démarrage. Une session Live ne conserve pas les fichiers après extinction, sauf configuration de persistance que ce prototype n'active pas.

Pour adapter NovaLite, relève dans Windows le **modèle du processeur**, la **RAM**, le **modèle exact de la carte graphique** et, si possible, le **modèle de la carte Wi-Fi**. Ne publie pas le numéro de série du PC.

## Compilation locale

Sur une machine Debian 13 x86-64 avec Internet et plusieurs Go d'espace libre :

```sh
sudo apt update
sudo apt install live-build
cd novalite
sudo lb config --distribution trixie --architectures amd64 --binary-image iso-hybrid --archive-areas "main contrib non-free non-free-firmware" --debian-installer live --bootappend-live "boot=live components username=user hostname=novalite quiet splash"
sudo lb build
```

Le fichier produit porte normalement le nom `live-image-amd64.hybrid.iso`.

## Références

- [Manuel officiel Debian Live](https://live-team.pages.debian.net/live-manual/html/live-manual/index.en.html)
- [Téléchargement et versions antiX pour les ordinateurs 32 et 64 bits](https://antixlinux.com/download/) si le processeur est uniquement 32 bits.
