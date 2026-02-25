# L'Écrin

Application web ultra-privée pour un couple (contexte BDSM) : envies, wishlist, journal de session, mood et safe-word. Toutes les données textuelles sont **chiffrées en AES** avant stockage (LocalStorage simulé).

## Sécurité

- **Chiffrement** : crypto-js (AES) pour tout texte sensible (envies, notes, commentaires, wishlist, journal, safe-word).
- **Mots de passe** : hachés (SHA256) ; jamais stockés en clair.
- En base (LocalStorage), personne ne peut lire le contenu en clair.

## Permissions (CRUD)

- Chaque post (Envie, Wishlist, Journal) a un `authorId`.
- **Seul l'auteur** peut **modifier** ou **supprimer** son contenu.
- L'autre utilisateur peut : **voir**, **réagir** (⛓️ 🔥 💜 ⚡) et **commenter**.

## Pages

- **Dashboard** : Mood actuel (Romantique, Cruelle, Soumis, etc.) pour Elle et Lui.
- **Boîte à Fantasmes** : Wishlist avec statuts Idée / Planifié / Réalisé.
- **Journal de Session** : Formulaire post-activité (intensité 1–10, aimé, à améliorer).
- **Envies** : Posts type envie/note avec réactions et commentaires.
- **Paramètres** : Configuration du Safe-Word et des consignes d’urgence.
- **Bouton Safe-Word** (rouge, fixe en bas à droite) : affiche le mot et les consignes.

## Tech stack

- Next.js 15 (App Router), Tailwind CSS, TypeScript, Lucide React.
- Stockage : LocalStorage avec données chiffrées (simulation BDD).

## Démarrage

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). Connexion par défaut : **Elle** / `elle`, **Lui** / `lui`.

## Structure des fichiers

```
src/
├── app/
│   ├── layout.tsx, page.tsx (login)
│   ├── dashboard/page.tsx
│   ├── wishlist/page.tsx
│   ├── journal/page.tsx
│   ├── envies/page.tsx
│   └── parametres/page.tsx
├── components/
│   ├── Nav.tsx
│   ├── SafeWordButton.tsx
│   ├── Reactions.tsx
│   └── CommentList.tsx
├── contexts/
│   └── AuthContext.tsx
├── lib/
│   ├── crypto.ts    # AES + hash mot de passe
│   ├── store.ts     # LocalStorage chiffré
│   └── utils.ts
└── types/
    └── index.ts
```
