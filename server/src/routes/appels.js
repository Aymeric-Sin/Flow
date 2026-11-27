import { Router } from 'express';
import db from '../config/db.js';

const router = Router();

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

// GET /api/appels/:id : un appel avec ses notes
router.get('/:id', async (req, res) => {
  const [lignes] = await db.query('SELECT * FROM appel WHERE id_appel = ?', [req.params.id]);
  if (lignes.length === 0) return res.status(404).json({ erreur: 'Appel introuvable' });

  const [notes] = await db.query(
    'SELECT * FROM note_suivi WHERE id_appel = ? ORDER BY date_creation',
    [req.params.id]
  );
  res.json({ ...lignes[0], notes });
});

// À FAIRE :
// - filtres dans GET / (?statut=, ?priorite=, ?employe=, ?recherche=)
// - ajouter l'historique dans GET /:id
// - POST /            créer un appel (+ ligne "creation" dans historique)
// - PUT /:id          modifier statut / priorité (+ historique)
// - PATCH /:id/assigner, PATCH /:id/archiver, POST /:id/notes

export default router;
