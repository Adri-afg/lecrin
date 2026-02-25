# Installation de L'Écrin

## Démarrage rapide (3 étapes)

1. **Ouvre un terminal** dans le dossier du projet (`F:\info\App\AA`).
2. **Installe les dépendances** (une seule fois) :
   ```powershell
   npm install
   ```
3. **Lance le serveur** :
   ```powershell
   npm run dev
   ```
4. **Ne ferme pas le terminal.** Quand tu vois `Ready` et `Local: http://localhost:3000`, ouvre ton navigateur sur : **http://localhost:3000**

**Alternative :** double-clique sur **`demarrer-serveur.bat`** à la racine du projet. Une fenêtre s’ouvre : **ne la ferme pas** tant que tu utilises le site.

---

## Utilisation (une fois le serveur lancé)

1. **Ouvre** http://localhost:3000 dans ton navigateur (ou sur ton téléphone si tu es sur le même réseau : `http://[IP_DE_TON_PC]:3000`).

2. **Connexion**  
   - Choisis **Elle** ou **Lui**.  
   - Mot de passe par défaut : **elle** pour Elle, **lui** pour Lui.  
   - Vous devez utiliser **le même mot de passe** (celui du couple) pour que la synchronisation fonctionne entre les deux comptes.

3. **Après connexion**  
   - **Dashboard** : voir et modifier le mood de chacun (seul l’auteur peut modifier le sien).  
   - **Boîte à Fantasmes** : wishlist partagée, réactions (emojis) et commentaires.  
   - **Envies** : partage d’envies et de notes.  
   - **Journal de Session** : débriefs après une session (intensité, ce qui a plu, améliorations).  
   - **Paramètres** : safe-word, consignes d’urgence, aftercare, et option **code PIN** pour verrouiller l’app à l’ouverture.

4. **Bouton rouge (STOP)**  
   - En bas à droite : affiche l’overlay d’urgence (safe-word, consignes, aftercare).  
   - Si la sync est activée (même mot de passe + optionnellement Supabase), l’overlay s’affiche aussi sur l’autre téléphone.

5. **Sur téléphone (PWA)**  
   - Ouvre le site en HTTPS (ou en local si tu testes).  
   - Android : Chrome → menu (⋮) → « Ajouter à l’écran d’accueil ».  
   - iOS : Safari → partager → « Sur l’écran d’accueil ».  
   L’app s’ouvre alors en plein écran comme une application.

---

## ⚠️ Important : nom du dossier

**Ne mets pas le projet dans un dossier dont le nom contient `&`** (ex. `A&A`). Sous Windows ça casse npm. Utilise par exemple `AA`, `LeEcrin` ou `Ecrin`.

---

L’erreur « npm n'est pas reconnu » signifie que **Node.js** n’est pas installé ou pas dans le PATH de PowerShell.

## 1. Installer Node.js (LTS)

1. Va sur **https://nodejs.org**
2. Télécharge la version **LTS** (recommandée).
3. Lance l’installateur et valide les options par défaut (coche bien **“Add to PATH”**).
4. **Ferme puis rouvre PowerShell** (ou Cursor) pour que le PATH soit pris en compte.

## 2. Vérifier l’installation

Dans un **nouveau** PowerShell :

```powershell
node --version
npm --version
```

Tu dois voir des numéros de version (ex. `v20.x.x` et `10.x.x`).

## 3. Lancer le projet

**Important :** le serveur doit **tourner** pour que la page s’ouvre. Si tu vois « localhost a refusé la connexion » (ERR_CONNECTION_REFUSED), c’est que le serveur n’est pas démarré ou que le terminal a été fermé.

### Option A : Invite de commandes (CMD) — recommandé si PowerShell bloque

1. Ouvre **Invite de commandes** (tape `cmd` dans le menu Démarrer).  
   Les commandes ci-dessous avec `cd /d` sont **pour CMD uniquement**.
2. Exécute :

```cmd
cd /d "F:\info\App\AA"
npm install
npm run dev
```

3. **Laisse cette fenêtre ouverte.** Quand tu vois par exemple :
   ```text
   ▲ Next.js 15.x.x
   - Local: http://localhost:3000
   ```
4. Ouvre le navigateur et va sur : **http://localhost:3000** (ou **http://127.0.0.1:3000**).

### Option B : PowerShell

En **PowerShell**, utilise `cd` **sans** `/d` (le `/d` est réservé à l’invite CMD) :

```powershell
cd "F:\info\App\AA"
npm install
npm run dev
```

Si tu as l’erreur « Impossible de charger npm.ps1, exécution de scripts désactivée » : ouvre PowerShell **en administrateur**, exécute une fois `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, puis refais les commandes ci-dessus.

**Laisse le terminal ouvert** et ouvre **http://localhost:3000** dans le navigateur.

### Option C : Fichier batch (double-clic)

Tu peux lancer le serveur en **double-cliquant** sur `demarrer-serveur.bat` à la racine du projet. Une fenêtre CMD s’ouvrira : **ne la ferme pas** tant que tu utilises le site. Pour arrêter le serveur, ferme la fenêtre.

---

## « Failed to compile » ou erreur au démarrage

- **Réinstalle les dépendances** (souvent suffisant) :
  ```powershell
  cd "F:\info\App\AA"
  npm install
  npm run dev
  ```
- Si l’erreur mentionne **`@supabase/supabase-js`** ou **Module not found**, exécute bien `npm install` puis relance `npm run dev`.

---

## Ça ne marche pas ? Checklist

1. **Node.js installé ?** Ouvre CMD ou PowerShell et tape `node -v`. Tu dois voir un numéro (ex. v20.x). Sinon installe depuis https://nodejs.org et redémarre le PC.
2. **Dépendances installées ?** Le dossier `node_modules` doit exister dans le projet. S’il n’existe pas, ouvre un terminal dans le projet et lance :
   ```cmd
   cd /d "F:\info\App\AA"
   npm install
   ```
   Attends la fin sans fermer la fenêtre.
3. **Serveur bien lancé ?** Après `npm run dev` (ou le .bat), une ligne du type `Local: http://localhost:3000` doit s’afficher. Si la fenêtre se ferme ou affiche une erreur en rouge, copie le message d’erreur.
4. **Tu utilises bien l’URL ?** Ouvre le navigateur et va sur **http://localhost:3000** (pas https, pas d’autre port).
5. **Pare-feu / antivirus ?** Ils peuvent bloquer Node. Essaie de désactiver temporairement ou d’autoriser Node/le navigateur.

Si après tout ça ça ne marche toujours pas, envoie le **message d’erreur exact** (texte ou capture) qui s’affiche dans la fenêtre noire ou dans le terminal.

---

## Si Node.js est déjà installé ailleurs

## PWA (installation sur téléphone)

- **Android** : Ouvre le site dans Chrome, menu (⋮) → « Ajouter à l’écran d’accueil ».
- **iOS** : Safari → partager → « Sur l’écran d’accueil ».
- Icônes : ajoute `public/icon-192.png` et `public/icon-512.png` (192×192 et 512×512 px) pour l’icône de l’app. Sans ces fichiers, l’app reste installable avec l’icône par défaut du navigateur.

## Sync temps réel (Supabase)

1. Crée un projet sur [supabase.com](https://supabase.com).
2. Copie `.env.example` vers `.env.local` et remplis :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SECRET_KEY` (une chaîne secrète d’au moins 32 caractères pour le chiffrement serveur).
3. Dans le **SQL Editor** Supabase, exécute le fichier `supabase-migration.sql` (création de la table `rooms` et activation Realtime).
4. Redémarre le serveur (`npm run dev`). La sync utilisera Supabase ; sans config, la sync reste en mémoire (mode démo).

## Déploiement Vercel

**Guide détaillé :** voir **[DEPLOIEMENT-VERCEL.md](DEPLOIEMENT-VERCEL.md)** (étapes complètes + ce qu’il faut me donner si tu veux de l’aide).

En bref : pousse le code sur GitHub → connecte le repo à [Vercel](https://vercel.com) → ajoute au moins `SECRET_KEY` dans **Environment Variables** → Déploie. Exécute `supabase-migration.sql` dans Supabase si tu utilises la sync.

---

## Si Node.js est déjà installé ailleurs

- Ouvre un terminal **dans le dossier du projet** et lance la commande fournie par ce gestionnaire pour activer Node (ex. `nvm use default`), puis :
  ```powershell
  npm install
  npm run dev
  ```
- Ou ajoute le dossier contenant `node.exe` et `npm.cmd` dans les **variables d’environnement PATH** (recherche “variables d’environnement” dans le menu Démarrer).
