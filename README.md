# Créole & Bertin — site du mariage

React + TypeScript + Tailwind CSS v4 + Motion (animations).

## Lancer en local

```bash
npm install
npm run dev
```

## Mettre en ligne

- `npm run build` → dossier `dist/` à déposer sur Netlify ou Vercel.
- `npm run build:single` → un seul fichier `dist/index.html` autonome, à héberger n'importe où.

## Ce qu'il reste à remplir

Tout est dans `src/config.ts` :

| Quoi | Où |
|---|---|
| URL de l'API Apps Script (`/exec`) | `API_URL` — vide = mode démo |
| Heures de la dot et de la mairie | `jours[].evenements[].heure` et `deroule[].heure` |
| Liens Google Maps du couple | `jours[].evenements[].lien` (et `carte` pour l'adresse exacte de la carte intégrée) |
| Filtre Snapchat (collaborateur) | `snapchat.lien` / `snapchat.image`, ou le composant `Snapchat` dans `src/components/Infos.tsx` |
| Photos du couple | `photos` (mettre les images dans `public/photos/`) |

Un champ vide n'affiche rien : aucun « à venir » visible côté invités.

## Structure

- `src/components/Enveloppe.tsx` — ouverture animée (cachet qui se brise, rabat, lettre)
- `src/components/Accueil.tsx` — noms, pétales, compte à rebours
- `src/components/FairePart.tsx` — faire-part et calendrier de janvier
- `src/components/Programme.tsx` — déroulé, fil qui se dessine au défilement, cartes Google Maps
- `src/components/DressCode.tsx` — gouttes de couleur, onglets par cérémonie
- `src/components/Infos.tsx` — hébergement, Snapchat, cadeaux, galerie, pied de page
- `src/components/Rsvp.tsx` — formulaire de confirmation par numéro de téléphone
- `src/api.ts` — appels au Google Apps Script
