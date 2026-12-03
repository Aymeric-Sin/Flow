import { Router } from 'express';
import db from '../config/db.js';

const router = Router();

// GET /api/boites-vocales : les 4 boîtes vocales (pour les listes déroulantes)
router.get('/', async (req, res) => {
  const [boites] = await db.query('SELECT * FROM boite_vocale ORDER BY numero_poste');
  res.json(boites);
});

export default router;
