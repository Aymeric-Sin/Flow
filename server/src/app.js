import express from 'express';
import cors from 'cors';
import db from './config/db.js';
import { HTTP } from './constantes.js';
import { verifierJeton } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import appelsRoutes from './routes/appels.js';
import boitesVocalesRoutes from './routes/boitesVocales.js';
import employesRoutes from './routes/employes.js';

const app = express();
app.use(cors());
app.use(express.json());

// Vérifie que le serveur et MySQL répondent
app.get('/api/sante', async (req, res) => {
  await db.query('SELECT 1');
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/appels', verifierJeton, appelsRoutes);
app.use('/api/boites-vocales', verifierJeton, boitesVocalesRoutes);
app.use('/api/employes', verifierJeton, employesRoutes);

// Données du tableau de bord
app.get('/api/tableau-de-bord', verifierJeton, async (req, res) => {
  const [resultat] = await db.query(`
    SELECT
      COUNT(*) AS total,
      SUM(statut = 'nouveau') AS nouveaux,
      SUM(statut = 'en_cours') AS en_cours,
      SUM(statut = 'en_attente') AS en_attente,
      SUM(statut = 'termine') AS termines,
      SUM(priorite = 'urgente') AS urgents,
      SUM(id_employe_assigne IS NULL) AS non_assignes
    FROM appel
    WHERE archive = FALSE
  `);
  const [appelsParBoite] = await db.query(`
  SELECT
    b.id_boite,
    b.nom,
    b.numero_poste,
    COUNT(a.id_appel) AS total
  FROM boite_vocale b
  LEFT JOIN appel a
    ON a.id_boite = b.id_boite
    AND a.archive = FALSE
  GROUP BY b.id_boite, b.nom, b.numero_poste
  ORDER BY b.nom
`);

const [appelsReception] = await db.query(`
  SELECT COUNT(*) AS total
  FROM appel
  WHERE source = 'reception'
    AND archive = FALSE
`);

res.json({
  ...resultat[0],
  appels_par_boite: appelsParBoite,
  appels_reception: appelsReception[0].total,
});

});

// Erreur inattendue (ex. MySQL arrêté)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(HTTP.ERREUR_SERVEUR).json({ erreur: 'Erreur serveur' });
});

export default app;
