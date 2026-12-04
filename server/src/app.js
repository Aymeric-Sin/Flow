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

// Erreur inattendue (ex. MySQL arrêté)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(HTTP.ERREUR_SERVEUR).json({ erreur: 'Erreur serveur' });
});

export default app;
