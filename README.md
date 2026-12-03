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
│   └── src/
│       ├── pages/       # Une page par écran
│       └── api.js       # Appels à l'API
├── server/              # Backend Express
│   └── src/
│       ├── config/      # Connexion MySQL
│       ├── middleware/  # Authentification JWT et rôles
│       └── routes/      # Définition des routes /api/...
└── database/
    ├── schema.sql       # Création des 6 tables
    └── seed.sql         # Données de test
```

## Équipe et répartition

| Membre | Responsabilités |
|---|---|
| Aymeric Sin-Yan-Too | Base de données; backend des appels (création, modification, assignation, archivage, notes, historique); intégration |
| Kelly-Ann Lessard | Frontend des appels : fiche d'appel, formulaire d'ajout, recherche et filtres |
| Shaun Montebon | Tableau de bord (API + page); partie admin (employés, blocage des numéros, rôles); filtres côté backend |
| Ensemble | Tests, rapport final, présentation |

**Échéancier** (remise finale : 6 décembre)

| Période | Étape | Responsable |
|---|---|---|
| 27–28 nov. | Partie 1 : conception | Toute l'équipe |
| 28 nov. – 2 déc. | Base de données, connexion et routes des appels | Aymeric |
| 28 nov. – 3 déc. | Fiche d'appel, formulaire, recherche et filtres | Kelly-Ann |
| 28 nov. – 3 déc. | Tableau de bord, filtres backend, partie admin | Shaun |
| 4 – 6 déc. | Intégration, tests, rapport final | Toute l'équipe |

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
| GET | `/api/tableau-de-bord` | Statistiques | ⏳ |
| GET/POST/PUT | `/api/employes` | Gestion des employés (admin) | ⏳ |
| PATCH | `/api/appelants/:id/bloquer` | Bloquer un numéro | ⏳ |

✅ fait · ⏳ à faire. Les routes `/api/appels` demandent d'être connecté (en-tête `Authorization: Bearer <jeton>`).

### Corps des requêtes (JSON)

| Route | Corps | Réponse |
|---|---|---|
| `POST /api/appels` | `{ telephone, motif, source, id_boite?, transcription?, priorite? }` — `source` : `boite_vocale` ou `reception` | `201` `{ id_appel }` |
| `PUT /api/appels/:id` | `{ statut?, priorite?, motif? }` (seulement ce qui change) | `{ ok: true }` |
| `PATCH /api/appels/:id/assigner` | `{ id_employe }` | `{ ok: true }` |
| `PATCH /api/appels/:id/archiver` | (aucun) — l'appel doit être `termine` | `{ ok: true }` |
| `POST /api/appels/:id/notes` | `{ contenu }` | `201` `{ id_note }` |

Valeurs permises : `statut` = nouveau, en_cours, en_attente, termine · `priorite` = basse, normale, haute, urgente.
Les erreurs reviennent en `{ erreur: "message" }` avec le code 400 (données invalides), 401 (non connecté) ou 404 (appel introuvable).
Chaque changement de statut, de priorité, d'assignation, de note ou d'archivage ajoute une ligne dans `historique`.

## À faire

Les endroits à compléter sont marqués `À FAIRE` dans le code.

**Backend**
- [ ] Filtres et recherche dans `GET /api/appels` — Shaun
- [x] Historique dans `GET /api/appels/:id` — Aymeric
- [x] Créer, modifier, assigner, archiver un appel et ajouter une note (avec une ligne dans `historique` à chaque fois) — Aymeric
- [ ] `GET /api/tableau-de-bord` — Shaun
- [x] `GET /api/boites-vocales` — Aymeric
- [ ] Gestion des employés et blocage des numéros (admin), middleware `verifierRole` — Shaun

**Frontend**
- [ ] Page Tableau de bord — Shaun
- [ ] Filtres et recherche sur la liste des appels — Kelly-Ann
- [ ] Page Fiche d'appel (`/appels/:id`) : détails, transcription, notes, changement de statut — Kelly-Ann
- [ ] Formulaire pour ajouter un appel — Kelly-Ann
