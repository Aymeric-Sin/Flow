import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/db.js';
import { HTTP, DUREE_JETON } from '../constantes.js';

const router = Router();

// POST /api/auth/login  { courriel, motDePasse }
router.post('/login', async (req, res) => {
  const { courriel, motDePasse } = req.body;

  const [lignes] = await db.query(
    'SELECT * FROM employe WHERE courriel = ? AND actif = TRUE',
    [courriel]
  );
  const employe = lignes[0];

  if (!employe || !(await bcrypt.compare(motDePasse || '', employe.mot_de_passe_hash))) {
    return res.status(HTTP.NON_AUTORISE).json({ erreur: 'Courriel ou mot de passe invalide' });
  }

  const infos = { id: employe.id_employe, prenom: employe.prenom, nom: employe.nom, role: employe.role };
  const jeton = jwt.sign(infos, process.env.JWT_SECRET, { expiresIn: DUREE_JETON });
  res.json({ jeton, employe: infos });
});

export default router;
