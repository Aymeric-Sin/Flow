import db from './config/db.js';

// Ajoute une ligne dans la table historique
// action : une valeur de ACTION (voir constantes.js)
export async function ajouterHistorique(idAppel, idEmploye, action, ancienneValeur = null, nouvelleValeur = null) {
  await db.query(
    `INSERT INTO historique (id_appel, id_employe, action, ancienne_valeur, nouvelle_valeur)
     VALUES (?, ?, ?, ?, ?)`,
    [idAppel, idEmploye, action, ancienneValeur, nouvelleValeur]
  );
}
