# Flow — Suivi des appels

Application web de gestion et de suivi des appels téléphoniques pour la Clinique des femmes de l'Outaouais.
Projet SED2515 — Kelly-Ann Lessard, Aymeric Sin-Yan-Too et Shaun Montebon.

> Outil administratif seulement : aucune donnée médicale n'est enregistrée.

## Technologies

| Couche | Outil |
|---|---|
| Frontend | React + Vite (`client/`) |
| Backend / API | Node.js + Express (`server/`) |
| Base de données | MySQL via XAMPP (`database/`) |

## Structure

```
flow/
├── client/              # Frontend React (Vite)
│   └── public/
│   └── src/
│       ├── pages/       # Une page par écran
│       ├── hooks/       # useApi (charger des données), useAction (action + erreur + rechargement)
│       ├── api.js       # Appels à l'API
│       ├── session.js   # Jeton et employé connecté (localStorage)
│       ├── constantes.js# Valeurs fixes (statuts, routes, limites...)
│       └── utils.js     # formaterDate, telephoneValide
├── server/              # Backend Express
│   └── src/
│       ├── config/      # Connexion MySQL
│       ├── middleware/  # Authentification JWT et rôles
│       ├── routes/      # Définition des routes /api/...
│       └── constantes.js# Codes HTTP, statuts, rôles, actions, limites
└── database/
    ├── schema.sql       # Création des 6 tables
    └── seed.sql         # Données de test
```

## Conventions de code

- **Pas de « magic numbers » ni de valeurs répétées en dur** : on utilise `server/src/constantes.js` et `client/src/constantes.js` (ex. `HTTP.INTROUVABLE` au lieu de `404`, `STATUT.TERMINE` au lieu de `'termine'`). Un nouveau nombre ou une nouvelle valeur fixe s'ajoute dans ces fichiers.
- **Chaînes avec variables : gabarits avec accents graves** (`` `/appels/${id}` ``), jamais de guillemets `"..."` avec `${}` (ça ne fonctionne pas) ni de concaténation avec `+`.
- **Hooks pour réutiliser la logique** : `useApi(chemin)` pour charger des données, `useAction(recharger)` pour une action qui modifie des données. Si une page répète le même code, on le met dans un hook (`client/src/hooks/`) ou dans `utils.js`.
- Les dates s'affichent toujours avec `formaterDate()` (un seul endroit à changer).

## Équipe et répartition

| Membre | Responsabilités |
|---|---|
| Aymeric Sin-Yan-Too | Base de données; backend des appels (création, modification, assignation, archivage, notes, historique, suppression); tests de l'API; **pages des appels** (liste avec filtres, fiche d'appel, formulaire d'ajout, validation); intégration; captures « avant » et conduite du test utilisateur (Partie 3) |
| Kelly-Ann Lessard | **Interface (UI) : le côté esthétique** de toute l'application (couleurs, mise en page, hiérarchie visuelle, page de connexion, libellés des statuts, format des dates); analyse UX et améliorations (Partie 3) |
| Shaun Montebon | Tableau de bord (route + page), gestion des employés (routes + page), blocage des numéros, rôles (`verifierRole`); Kelly met ses pages en forme; conclusion de la Partie 3 |
| Ensemble | Rapport final, présentation, justification orale |

**Échéancier** (remise finale : dimanche 6 décembre)

| Date | Étape | Responsable |
|---|---|---|
| Jeudi 3 déc. | Routes des appels, suppression, tests et pages des appels (fait); pousser le travail en cours sur GitHub | Tout le monde |
| Vendredi 4 déc. | Terminer ses parties et **intégrer** : l'application doit être utilisable vendredi soir | Tout le monde |
| Samedi 5 déc. | Test avec un utilisateur, puis améliorations de l'interface | Aymeric (test), Kelly-Ann (améliorations) |
| Dimanche 6 déc. | Dernières améliorations, rapport de la Partie 3, vérification du README et de `npm test`, remise | Tout le monde |

## Installation

Prérequis : Node.js 20+ et XAMPP (MySQL démarré dans le XAMPP Control Panel).

### 1. Base de données

Avec phpMyAdmin (http://localhost/phpmyadmin) : onglet **Importer**, choisir `database/schema.sql`, puis `database/seed.sql`.

Ou dans PowerShell, depuis le dossier du projet :

```powershell
Get-Content database\schema.sql | C:\xampp\mysql\bin\mysql.exe -u root
Get-Content database\seed.sql | C:\xampp\mysql\bin\mysql.exe -u root
```

### 2. Backend

```powershell
cd server
Copy-Item .env.example .env   # mot de passe vide par défaut avec XAMPP
npm install
npm run dev              # http://localhost:3001
```

### 3. Frontend

```powershell
cd client
npm install
npm run dev              # http://localhost:5173
```

### 4. Tests

Avec MySQL démarré et la base créée (étape 1), dans le dossier `server` :

```powershell
npm test
```

Les tests appellent l'API et la vraie base. Ils créent leurs propres données et les suppriment à la fin.

Comptes de test (mot de passe `flow1234`) :

| Courriel | Rôle |
|---|---|
| admin@flow.test | admin |
| reception@flow.test | receptionniste |
| intervenante@flow.test | intervenante |

## Routes de l'API (état actuel)

| Méthode | Route | Description | Statut |
|---|---|---|---|
| GET | `/api/sante` | Vérifie que le serveur et MySQL répondent | ✅ |
| POST | `/api/auth/login` | Connexion, retourne un jeton JWT | ✅ |
| GET | `/api/appels` | Liste des appels non archivés | ✅ |
| GET | `/api/appels/:id` | Détails d'un appel avec ses notes et son historique | ✅ |
| GET | `/api/boites-vocales` | Liste des 4 boîtes vocales | ✅ |
| POST | `/api/appels` | Créer un appel | ✅ |
| PUT | `/api/appels/:id` | Modifier statut / priorité / motif | ✅ |
| PATCH | `/api/appels/:id/assigner` | Assigner ou transférer | ✅ |
| PATCH | `/api/appels/:id/archiver` | Archiver un appel terminé | ✅ |
| POST | `/api/appels/:id/notes` | Ajouter une note | ✅ |
| DELETE | `/api/appels/:id` | Supprimer un appel (admin seulement) | ✅ |
| DELETE | `/api/appels/:id/notes/:idNote` | Supprimer une note (son auteur ou un admin) | ✅ |
| GET | `/api/tableau-de-bord` | Statistiques du tableau de bord (totaux par statut, urgents, non assignés, appels par source) | ✅ |
| GET | `/api/employes` | Liste des employés actifs (pour assigner un appel) | ✅ |
| POST / PUT | `/api/employes` | Créer et modifier un employé (admin) | ⏳ amélioration future |
| PATCH | `/api/appelants/:id/bloquer` | Bloquer un numéro | ⏳ amélioration future |

✅ fait · ⏳ non réalisé dans cette version. Les routes `/api/appels` demandent d'être connecté (en-tête `Authorization: Bearer <jeton>`).

### Corps des requêtes (JSON)

| Route | Corps | Réponse |
|---|---|---|
| `POST /api/appels` | `{ telephone, motif, source, id_boite?, transcription?, priorite? }` — `source` : `boite_vocale` ou `reception` | `201` `{ id_appel }` |
| `PUT /api/appels/:id` | `{ statut?, priorite?, motif? }` (seulement ce qui change) | `{ ok: true }` |
| `PATCH /api/appels/:id/assigner` | `{ id_employe }` | `{ ok: true }` |
| `PATCH /api/appels/:id/archiver` | (aucun) — l'appel doit être `termine` | `{ ok: true }` |
| `POST /api/appels/:id/notes` | `{ contenu }` | `201` `{ id_note }` |
| `DELETE /api/appels/:id` | (aucun) — admin seulement, supprime aussi ses notes et son historique | `{ ok: true }` |
| `DELETE /api/appels/:id/notes/:idNote` | (aucun) | `{ ok: true }` |

Valeurs permises : `statut` = nouveau, en_cours, en_attente, termine · `priorite` = basse, normale, haute, urgente.
Règles de validation (à reprendre dans les formulaires) : `telephone`, `motif` et `source` obligatoires à la création; le téléphone doit contenir au moins 10 chiffres; un appel ne peut être archivé que s'il est `termine`; une note ne peut pas être vide.
Les erreurs reviennent en `{ erreur: "message" }` avec le code 400 (données invalides), 401 (non connecté), 403 (rôle insuffisant) ou 404 (introuvable).
Chaque changement de statut, de priorité, d'assignation, de note ou d'archivage ajoute une ligne dans `historique`.

## À faire

Bilan de la version remise. Ce qui n'est pas coché est une amélioration future.

**Backend**
- [ ] (Amélioration future) Filtres côté serveur dans `GET /api/appels` — Shaun. La liste filtre déjà dans le navigateur; à faire seulement si le temps le permet
- [x] Historique dans `GET /api/appels/:id` — Aymeric
- [x] Créer, modifier, assigner, archiver un appel et ajouter une note (avec une ligne dans `historique` à chaque fois) — Aymeric
- [x] `GET /api/tableau-de-bord` — Shaun
- [x] `GET /api/boites-vocales` — Aymeric
- [x] Suppression d'un appel (admin) et d'une note — Aymeric
- [x] Tests de l'API (`npm test`) — Aymeric
- [ ] (Amélioration future) Gestion des employés (`POST` et `PUT` dans `routes/employes.js`, qui contient déjà le `GET`), blocage des numéros (admin), middleware `verifierRole` — Shaun

**Frontend**
- [x] Page Tableau de bord : logique et appels à l'API — Shaun; mise en forme — Kelly-Ann
- [x] Recherche et filtres sur la liste des appels — Aymeric
- [x] Page Fiche d'appel (`/appels/:id`) : détails, transcription, notes, historique, changement de statut — Aymeric
- [x] Formulaire pour ajouter un appel — Aymeric
- [x] Validation des formulaires (champs obligatoires, téléphone 10 chiffres, messages d'erreur visibles) — Aymeric
- [x] Boutons sur la fiche d'appel : changer le statut, assigner, archiver, ajouter et supprimer une note, supprimer l'appel (admin) — Aymeric
- [x] Page de liste des employés (lecture seule) — Shaun; la création et la modification sont une amélioration future
- [x] « Mes appels » : appels assignés à l'employé connecté (`/appels?assigne=PrenomNom`) — Aymeric
- [x] Mise en forme de la page de gestion des employés — Kelly-Ann
- [x] **Style de l'application** : page de connexion, libellés des statuts et priorités (« En cours » au lieu de `en_cours`), format des dates, couleurs, hiérarchie visuelle. Les pages des appels n'ont qu'une mise en page minimale (`client/src/style.css`) — Kelly-Ann

**Partie 3 (UX)**
- [x] Prendre des captures d'écran de l'état actuel (avant les améliorations) — Aymeric
- [x] Test avec un utilisateur : tâches demandées, difficultés, commentaires — Aymeric
- [x] Évaluation de la hiérarchie visuelle — Kelly-Ann
- [x] Améliorations selon les résultats du test, avec captures « après » — Kelly-Ann (aide de Shaun sur ses pages)
- [ ] Conclusion : leçons apprises et améliorations futures — Shaun
- [ ] Rapport final et justification orale — tout le monde
