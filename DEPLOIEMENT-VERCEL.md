# Déployer L'Écrin sur Vercel

Ce guide décrit tout ce qu’il faut faire pour mettre l’app en ligne sur Vercel, et **ce dont j’ai besoin** si tu veux de l’aide pour la config.

---

## Ce dont j’ai besoin (pour t’aider)

Si tu veux que je t’accompagne ou que je vérifie ta config, envoie-moi **uniquement** les infos suivantes (sans les valeurs secrètes) :

1. **GitHub**  
   - L’app est-elle déjà dans un dépôt GitHub ? Si oui, l’URL du repo (ex. `https://github.com/ton-user/lecrin`).

2. **Vercel**  
   - As-tu un compte sur [vercel.com](https://vercel.com) ? (oui/non)

3. **Supabase (optionnel)**  
   - Veux-tu la synchronisation entre les deux téléphones en temps réel ?  
   - Si oui : as-tu créé un projet sur [supabase.com](https://supabase.com) ?  
   - **Ne m’envoie pas** les clés Supabase ni le `SECRET_KEY`, seulement : « J’ai un projet Supabase » ou « Je n’utilise pas Supabase pour l’instant ».

4. **Nom de domaine (optionnel)**  
   - Tu veux une URL du type `lecrin.vercel.app` (automatique) ou un nom de domaine à toi (ex. `lecrin.fr`) ?

Avec ça, je peux te dire exactement quoi cliquer et quoi remplir. Tu n’as **jamais** à me donner les mots de passe, clés API ou `SECRET_KEY`.

---

## Étapes pour déployer toi-même

### 1. Compte et outil

- Un compte **GitHub** : [github.com](https://github.com)  
- Un compte **Vercel** : [vercel.com](https://vercel.com) (connexion possible avec GitHub)

### 2. Mettre le code sur GitHub

1. Ouvre [github.com/new](https://github.com/new).  
2. Crée un nouveau dépôt (ex. `lecrin`), **sans** cocher « Initialize with README ».  
3. Dans le dossier du projet sur ton PC, ouvre un terminal et exécute :

```powershell
cd "F:\info\App\AA"
git init
git add .
git commit -m "Initial commit - L'Écrin"
git branch -M main
git remote add origin https://github.com/TON-USERNAME/TON-REPO.git
git push -u origin main
```

Remplace `TON-USERNAME` et `TON-REPO` par ton compte GitHub et le nom du dépôt.  
Si tu n’as jamais utilisé Git, dis-le et je te détaille (ou on peut faire sans Git en « déployant un dossier » sur Vercel).

### 3. Créer le projet sur Vercel

1. Va sur [vercel.com](https://vercel.com) et connecte-toi (idéalement avec GitHub).  
2. Clique sur **Add New…** → **Project**.  
3. Choisis **Import Git Repository** et sélectionne le dépôt du projet (ex. `lecrin`).  
4. Avant de déployer, clique sur **Environment Variables** et ajoute les variables suivantes.

### 4. Variables d’environnement sur Vercel

Dans **Settings → Environment Variables** du projet Vercel, ajoute :

| Nom | Valeur | Obligatoire |
|-----|--------|-------------|
| `SECRET_KEY` | Une chaîne secrète d’au moins 32 caractères (ex. une phrase longue ou un mot de passe généré) | **Oui** |
| `NEXT_PUBLIC_SUPABASE_URL` | URL de ton projet Supabase (ex. `https://xxxxx.supabase.co`) | Non (seulement si tu utilises Supabase) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé « anon » / publique du projet Supabase | Non (idem) |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé « service_role » du projet Supabase | Non (idem) |

- Pour **Production**, **Preview** et **Development**, tu peux cocher les trois pour chaque variable.  
- **Ne partage jamais** ces valeurs (surtout `SECRET_KEY` et `SUPABASE_SERVICE_ROLE_KEY`).

**Sans Supabase** : tu peux ne mettre que `SECRET_KEY`. La sync entre les deux téléphones fonctionnera en mémoire (démo) ; pour une sync persistante et temps réel, il faut Supabase.

### 5. Déployer

1. Clique sur **Deploy**.  
2. Attends la fin du build.  
3. Tu obtiendras une URL du type `https://ton-projet.vercel.app`.

### 6. (Optionnel) Supabase pour la sync

Si tu as ajouté les variables Supabase :

1. Va sur ton projet [Supabase](https://supabase.com) → **SQL Editor**.  
2. Ouvre le fichier `supabase-migration.sql` à la racine du projet.  
3. Copie tout son contenu, colle-le dans l’éditeur SQL Supabase et exécute.  
4. Vérifie dans **Database → Replication** que la table `rooms` est bien dans la publication Realtime.

---

## Après le déploiement

- Ouvre l’URL Vercel (ex. `https://ton-projet.vercel.app`) sur ton téléphone.  
- Tu peux l’ajouter à l’écran d’accueil (PWA) comme indiqué dans **INSTALLATION.md** (section PWA).  
- Les deux utilisateurs (Elle / Lui) se connectent avec le **même mot de passe** pour partager la même « salle » et la sync.

---

## Résumé de ce dont j’ai besoin

Pour t’aider au plus juste, il me suffit de savoir :

1. L’URL du repo GitHub (ou « pas encore de GitHub »).  
2. Si tu as un compte Vercel.  
3. Si tu utilises Supabase (oui/non), **sans** m’envoyer les clés.  
4. Si tu veux garder `xxx.vercel.app` ou utiliser ton propre domaine.

Tu peux répondre à ces 4 points et je t’indiquerai les clics exacts à faire.

---

## Guide pour ton cas : GitHub → Vercel → Supabase → lecrin.fr

Tu as : **pas de dépôt GitHub encore**, **compte Vercel oui**, **compte Supabase oui**, **domaine lecrin.fr**. Voici les étapes dans l’ordre.

### Étape A — Créer le dépôt GitHub

1. Va sur **https://github.com/new**.
2. **Repository name** : `lecrin` (ou `lecrin-app`).
3. Laisse **Public**, ne coche **pas** « Add a README ».
4. Clique **Create repository**.
5. Tu vois une page avec des commandes. Garde l’URL du type :  
   `https://github.com/TON-USERNAME/lecrin.git`  
   (remplace `TON-USERNAME` par ton pseudo GitHub).

6. Sur ton PC, ouvre **PowerShell** dans le dossier du projet et exécute (en mettant ta vraie URL à la place de `TON-USERNAME`) :

```powershell
cd "F:\info\App\AA"
git init
git add .
git commit -m "Initial commit - L'Écrin"
git branch -M main
git remote add origin https://github.com/TON-USERNAME/lecrin.git
git push -u origin main
```

Si Git te demande de t’identifier la première fois, utilise ton pseudo GitHub et un **Personal Access Token** (mot de passe) au lieu du mot de passe du compte.  
→ Une fois le `git push` terminé, le code est sur GitHub.

---

### Étape B — Projet Supabase (pour la sync)

1. Va sur **https://supabase.com** → connecte-toi → **New Project**.
2. Choisis un nom (ex. `lecrin`), un mot de passe pour la base, une région, puis **Create**.
3. Quand le projet est prêt :
   - **Project Settings** (icône engrenage) → **API** :
     - **Project URL** → tu copieras pour `NEXT_PUBLIC_SUPABASE_URL`.
     - **anon public** → pour `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
     - **service_role** (clé secrète) → pour `SUPABASE_SERVICE_ROLE_KEY`.
4. **SQL Editor** → **New query** → ouvre le fichier `supabase-migration.sql` à la racine du projet, copie tout, colle dans l’éditeur → **Run**.  
   (Si tu as l’erreur « relation already exists », c’est que la table est déjà là, tu peux ignorer.)
5. **Database** → **Replication** : vérifie que la table **rooms** est dans la publication (sinon ajoute-la).

Tu auras besoin des 3 valeurs (URL + anon key + service_role key) pour Vercel à l’étape D.

---

### Étape C — Créer le projet sur Vercel

1. Va sur **https://vercel.com** → connecte-toi (avec GitHub si possible).
2. **Add New…** → **Project**.
3. **Import Git Repository** : choisis le dépôt **lecrin** (ou le nom que tu as mis).  
   Si tu ne le vois pas, clique **Configure** pour autoriser Vercel à voir tes repos GitHub.
4. **Framework Preset** : Next.js (détecté automatiquement).  
   Ne change pas le **Root Directory**.
5. **Ne clique pas encore sur Deploy** : on ajoute d’abord les variables.

---

### Étape D — Variables d’environnement sur Vercel

Sur la même page (avant Deploy), section **Environment Variables**, ajoute :

| Name | Value | Environnements |
|------|--------|-----------------|
| `SECRET_KEY` | Une phrase ou chaîne d’au moins 32 caractères (ex. `MaCleSecreteLecrin2024TresLongue`) | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_URL` | L’**Project URL** copiée depuis Supabase (ex. `https://xxxxx.supabase.co`) | Les 3 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | La clé **anon public** Supabase | Les 3 |
| `SUPABASE_SERVICE_ROLE_KEY` | La clé **service_role** Supabase | Les 3 |

Clique **Add** pour chaque ligne.  
Ensuite : **Deploy**.

---

### Étape E — Attacher le domaine lecrin.fr

1. Une fois le déploiement terminé, ouvre ton projet sur Vercel.
2. Onglet **Settings** → **Domains**.
3. Dans **Domain**, saisis : **lecrin.fr** → **Add**.
4. Vercel t’indique quoi configurer chez ton **registrar** (où tu as acheté lecrin.fr) :
   - Soit un enregistrement **A** pointant vers l’IP indiquée par Vercel.
   - Soit (souvent plus simple) un enregistrement **CNAME** pour `www` pointant vers `cname.vercel-dns.com`, et pour la racine (`lecrin.fr`) Vercel te dira d’ajouter un **A** ou d’utiliser leur **Nameservers** si tu transfères le DNS à Vercel.
5. Tu peux aussi ajouter **www.lecrin.fr** comme domaine dans la même page Vercel et choisir une redirection (ex. lecrin.fr → www.lecrin.fr ou l’inverse).

La propagation DNS peut prendre 5 minutes à 48 h. Quand c’est bon, Vercel affichera une coche verte à côté du domaine et **https://lecrin.fr** ouvrira l’app.

---

### Récap

1. **GitHub** : dépôt créé, code poussé avec les commandes ci-dessus.  
2. **Supabase** : projet créé, `supabase-migration.sql` exécuté, 3 clés notées.  
3. **Vercel** : projet importé depuis GitHub, 4 variables ajoutées, **Deploy**.  
4. **lecrin.fr** : domaine ajouté dans **Settings → Domains**, puis configuration DNS chez ton registrar comme indiqué par Vercel.

Ensuite : ouvre **https://lecrin.fr** (ou l’URL Vercel en attendant le DNS) sur ton téléphone et ajoute l’app à l’écran d’accueil (PWA).

---

## Si tu as une erreur 404 « This page could not be found »

1. **Vérifie l’URL**  
   Ouvre exactement la racine du site : **https://lecrin.fr** ou **https://ton-projet.vercel.app** (sans `/dashboard`, `/app`, etc.). La page de connexion (Elle / Lui) doit s’afficher.

2. **Root Directory sur Vercel**  
   Dans le projet Vercel → **Settings** → **General** → **Root Directory** doit être vide (ou `.`). Si tu as mis un sous-dossier (ex. `app` ou `front`), remets vide et **redeploy**.

3. **Redéploiement**  
   **Deployments** → sur le dernier déploiement, menu **⋯** → **Redeploy** (sans cache). Attends la fin du build puis réessaie l’URL.

4. **Build réussi ?**  
   Dans **Deployments**, le dernier déploiement doit être **Ready** (vert). Si le build est en erreur, ouvre les **Build Logs** et corrige l’erreur indiquée.

5. **En local**  
   Pour vérifier que l’app marche : `npm run dev` puis ouvre **http://localhost:3000**. Si ça marche en local mais pas sur Vercel, c’est souvent le **Root Directory** ou un **redeploy** qui règle le 404.
