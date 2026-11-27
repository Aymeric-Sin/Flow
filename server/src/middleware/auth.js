import jwt from 'jsonwebtoken';

// Vérifie le jeton envoyé dans l'en-tête : Authorization: Bearer <jeton>
export function verifierJeton(req, res, next) {
  const jeton = req.headers.authorization?.split(' ')[1];
  if (!jeton) return res.status(401).json({ erreur: 'Non connecté' });

  try {
    req.employe = jwt.verify(jeton, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ erreur: 'Jeton invalide' });
  }
}

// À FAIRE : middleware verifierRole('admin') pour les routes réservées à l'admin
