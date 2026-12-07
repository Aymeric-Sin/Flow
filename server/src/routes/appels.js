import { Router } from 'express';
import db from '../config/db.js';
import { ajouterHistorique } from '../historique.js';
import {
  HTTP, ROLES, STATUT, STATUTS, PRIORITE, PRIORITES, SOURCES, ACTION, TELEPHONE_MIN_CHIFFRES,
} from '../constantes.js';

const router = Router();

// Cherche un appel par son id (retourne undefined s'il n'existe pas)
async function trouverAppel(id) {
  const [lignes] = await db.query('SELECT * FROM appel WHERE id_appel = ?', [id]);
  return lignes[0];
}

// GET /api/appels : liste des appels non archivés, les plus récents en premier
router.get('/', async (req, res) => {
  const [appels] = await db.query(`
    SELECT a.*, ap.telephone, ap.nom_prefere,
           CONCAT(e.prenom, ' ', e.nom) AS employe_assigne
    FROM appel a
    JOIN appelant ap ON ap.id_appelant = a.id_appelant
    LEFT JOIN employe e ON e.id_employe = a.id_employe_assigne
    WHERE a.archive = FALSE
    ORDER BY a.date_reception DESC
  `);
  res.json(appels);
});

// GET /api/appels/:id : un appel avec ses notes et son historique
router.get('/:id', async (req, res) => {
  const [lignes] = await db.query(
    `SELECT a.*, ap.telephone, ap.nom_prefere, bv.nom AS boite_nom,
            CONCAT(e.prenom, ' ', e.nom) AS employe_assigne
     FROM appel a
     JOIN appelant ap ON ap.id_appelant = a.id_appelant
     LEFT JOIN boite_vocale bv ON bv.id_boite = a.id_boite
     LEFT JOIN employe e ON e.id_employe = a.id_employe_assigne
     WHERE a.id_appel = ?`,
    [req.params.id]
  );
  if (lignes.length === 0) return res.status(HTTP.INTROUVABLE).json({ erreur: 'Appel introuvable' });

  const [notes] = await db.query(
    `SELECT n.*, CONCAT(e.prenom, ' ', e.nom) AS employe
     FROM note_suivi n
     JOIN employe e ON e.id_employe = n.id_employe
     WHERE n.id_appel = ?
     ORDER BY n.date_creation, n.id_note`,
    [req.params.id]
  );
  const [historique] = await db.query(
    `SELECT h.*, CONCAT(e.prenom, ' ', e.nom) AS employe
     FROM historique h
     JOIN employe e ON e.id_employe = h.id_employe
     WHERE h.id_appel = ?
     ORDER BY h.date_action, h.id_historique`,
    [req.params.id]
  );
  res.json({ ...lignes[0], notes, historique });
});

// POST /api/appels : créer un appel
// Corps : { telephone, motif, source, id_boite?, transcription?, priorite? }
router.post('/', async (req, res) => {
  const { telephone, motif, source, id_boite, transcription, priorite } = req.body;

  if (!telephone || !motif || !SOURCES.includes(source)) {
    return res.status(HTTP.REQUETE_INVALIDE).json({ erreur: 'telephone, motif et source (boite_vocale ou reception) sont obligatoires' });
  }
  if (priorite && !PRIORITES.includes(priorite)) {
    return res.status(HTTP.REQUETE_INVALIDE).json({ erreur: 'Priorité invalide' });
  }
  // Un numéro de téléphone doit contenir au moins TELEPHONE_MIN_CHIFFRES chiffres (les tirets et espaces sont permis)
  if (String(telephone).replace(/\D/g, '').length < TELEPHONE_MIN_CHIFFRES) {
    return res.status(HTTP.REQUETE_INVALIDE).json({ erreur: `Numéro de téléphone invalide (${TELEPHONE_MIN_CHIFFRES} chiffres minimum)` });
  }

  // L'appelant existe déjà ? Sinon on le crée (le téléphone est unique)
  let [appelants] = await db.query('SELECT id_appelant FROM appelant WHERE telephone = ?', [telephone]);
  let idAppelant = appelants[0]?.id_appelant;
  if (!idAppelant) {
    const [resultat] = await db.query('INSERT INTO appelant (telephone) VALUES (?)', [telephone]);
    idAppelant = resultat.insertId;
  }

  const [appel] = await db.query(
    `INSERT INTO appel (id_appelant, id_boite, id_employe_createur, source, motif, transcription, priorite)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [idAppelant, id_boite || null, req.employe.id, source, motif, transcription || null, priorite || PRIORITE.NORMALE]
  );

  await ajouterHistorique(appel.insertId, req.employe.id, ACTION.CREATION, null, STATUT.NOUVEAU);
  res.status(HTTP.CREE).json({ id_appel: appel.insertId });
});

// PUT /api/appels/:id : modifier le statut, la priorité ou le motif
// Corps : { statut?, priorite?, motif? } (seulement ce qui change)
// Un changement de statut ou de priorité est ajouté à l'historique
router.put('/:id', async (req, res) => {
  const appel = await trouverAppel(req.params.id);
  if (!appel) return res.status(HTTP.INTROUVABLE).json({ erreur: 'Appel introuvable' });

  const { statut, priorite, motif } = req.body;
  if (statut !== undefined && !STATUTS.includes(statut)) {
    return res.status(HTTP.REQUETE_INVALIDE).json({ erreur: 'Statut invalide' });
  }
  if (priorite !== undefined && !PRIORITES.includes(priorite)) {
    return res.status(HTTP.REQUETE_INVALIDE).json({ erreur: 'Priorité invalide' });
  }
  if (motif !== undefined && !motif.trim()) {
    return res.status(HTTP.REQUETE_INVALIDE).json({ erreur: 'Le motif ne peut pas être vide' });
  }

  await db.query(
    'UPDATE appel SET statut = ?, priorite = ?, motif = ? WHERE id_appel = ?',
    [statut ?? appel.statut, priorite ?? appel.priorite, motif ?? appel.motif, appel.id_appel]
  );

  if (statut !== undefined && statut !== appel.statut) {
    await ajouterHistorique(appel.id_appel, req.employe.id, ACTION.CHANGEMENT_STATUT, appel.statut, statut);
  }
  if (priorite !== undefined && priorite !== appel.priorite) {
    await ajouterHistorique(appel.id_appel, req.employe.id, ACTION.CHANGEMENT_PRIORITE, appel.priorite, priorite);
  }

  res.json({ ok: true });
});

// PATCH /api/appels/:id/assigner : assigner ou transférer l'appel à un employé
// Corps : { id_employe }
router.patch('/:id/assigner', async (req, res) => {
  const appel = await trouverAppel(req.params.id);
  if (!appel) return res.status(HTTP.INTROUVABLE).json({ erreur: 'Appel introuvable' });

  const [employes] = await db.query(
    'SELECT id_employe, prenom, nom FROM employe WHERE id_employe = ? AND actif = TRUE',
    [req.body.id_employe]
  );
  const employe = employes[0];
  if (!employe) return res.status(HTTP.REQUETE_INVALIDE).json({ erreur: 'Employé introuvable ou inactif' });

  // Ancien employé assigné (pour l'historique)
  let ancien = null;
  if (appel.id_employe_assigne) {
    const [anciens] = await db.query(
      "SELECT CONCAT(prenom, ' ', nom) AS nom FROM employe WHERE id_employe = ?",
      [appel.id_employe_assigne]
    );
    ancien = anciens[0].nom;
  }

  await db.query('UPDATE appel SET id_employe_assigne = ? WHERE id_appel = ?', [employe.id_employe, appel.id_appel]);

  // Première assignation = "assignation", sinon c'est un "transfert"
  const action = ancien ? ACTION.TRANSFERT : ACTION.ASSIGNATION;
  await ajouterHistorique(appel.id_appel, req.employe.id, action, ancien, `${employe.prenom} ${employe.nom}`);

  res.json({ ok: true });
});

// POST /api/appels/:id/notes : ajouter une note de suivi
// Corps : { contenu }
router.post('/:id/notes', async (req, res) => {
  const appel = await trouverAppel(req.params.id);
  if (!appel) return res.status(HTTP.INTROUVABLE).json({ erreur: 'Appel introuvable' });

  const contenu = req.body.contenu?.trim();
  if (!contenu) return res.status(HTTP.REQUETE_INVALIDE).json({ erreur: 'La note ne peut pas être vide' });

  const [note] = await db.query(
    'INSERT INTO note_suivi (id_appel, id_employe, contenu) VALUES (?, ?, ?)',
    [appel.id_appel, req.employe.id, contenu]
  );
  await ajouterHistorique(appel.id_appel, req.employe.id, ACTION.NOTE);
  res.status(HTTP.CREE).json({ id_note: note.insertId });
});

// PATCH /api/appels/:id/archiver : archiver un appel terminé (il n'apparaît plus dans la liste)
router.patch('/:id/archiver', async (req, res) => {
  const appel = await trouverAppel(req.params.id);
  if (!appel) return res.status(HTTP.INTROUVABLE).json({ erreur: 'Appel introuvable' });
  if (appel.statut !== STATUT.TERMINE) {
    return res.status(HTTP.REQUETE_INVALIDE).json({ erreur: 'Seuls les appels terminés peuvent être archivés' });
  }

  await db.query('UPDATE appel SET archive = TRUE WHERE id_appel = ?', [appel.id_appel]);
  await ajouterHistorique(appel.id_appel, req.employe.id, ACTION.ARCHIVAGE);
  res.json({ ok: true });
});

// Supprimer un appel : réservé aux admins, pour les appels saisis par erreur
// Les notes et l'historique de l'appel sont supprimés avec lui (cascade définie dans schema.sql)
// En temps normal, on archive au lieu de supprimer.
// DELETE /api/appels/:id
router.delete('/:id', async (req, res) => {
  // Vérification du rôle écrite ici pour l'instant ; Shaun pourra la remplacer par son middleware verifierRole('admin')
  if (req.employe.role !== ROLES.ADMIN) {
    return res.status(HTTP.INTERDIT).json({ erreur: 'Réservé aux administrateurs' });
  }
  const appel = await trouverAppel(req.params.id);
  if (!appel) return res.status(HTTP.INTROUVABLE).json({ erreur: 'Appel introuvable' });

  await db.query('DELETE FROM appel WHERE id_appel = ?', [appel.id_appel]);
  res.json({ ok: true });
});

// Supprimer une note : son auteur ou un admin
// DELETE /api/appels/:id/notes/:idNote
router.delete('/:id/notes/:idNote', async (req, res) => {
  const [notes] = await db.query(
    'SELECT * FROM note_suivi WHERE id_note = ? AND id_appel = ?',
    [req.params.idNote, req.params.id]
  );
  const note = notes[0];
  if (!note) return res.status(HTTP.INTROUVABLE).json({ erreur: 'Note introuvable' });
  if (note.id_employe !== req.employe.id && req.employe.role !== ROLES.ADMIN) {
    return res.status(HTTP.INTERDIT).json({ erreur: 'Vous ne pouvez supprimer que vos propres notes' });
  }

  await db.query('DELETE FROM note_suivi WHERE id_note = ?', [note.id_note]);
  res.json({ ok: true });
});

// Amélioration future : filtres côté serveur dans GET / (?statut=, ?priorite=, ?recherche=). Pour l'instant, la liste est filtrée dans le navigateur.

export default router;
