import jwt from 'jsonwebtoken';
import { HTTP } from '../constantes.js';

// Vérifie le jeton envoyé dans l'en-tête : Authorization: Bearer <jeton>
export function verifierJeton(req, res, next) {
  const jeton = req.headers.authorization?.split(' ')[1];
  if (!jeton) return res.status(HTTP.NON_AUTORISE).json({ erreur: 'Non connecté' });

  try {
    req.employe = jwt.verify(jeton, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(HTTP.NON_AUTORISE).json({ erreur: 'Jeton invalide' });
  }
}

// À FAIRE : middleware verifierRole('admin') pour les routes réservées à l'admin
