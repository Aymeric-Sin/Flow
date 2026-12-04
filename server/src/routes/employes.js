import { Router } from 'express';
import db from '../config/db.js';

const router = Router();

// GET /api/employes : les employés actifs (pour assigner un appel). Le mot de passe n'est jamais envoyé.
router.get('/', async (req, res) => {
  const [employes] = await db.query(
    'SELECT id_employe, prenom, nom, role FROM employe WHERE actif = TRUE ORDER BY prenom, nom'
  );
  res.json(employes);
});

// À FAIRE (Shaun) : gestion des employés réservée aux admins
// - POST /      créer un employé (mot de passe haché avec bcrypt)
// - PUT /:id    modifier un employé (rôle, actif)
// - ajouter verifierRole('admin') sur ces routes
// Attention : GET / doit rester accessible à tous les employés connectés (la fiche d'appel l'utilise)

export default router;
