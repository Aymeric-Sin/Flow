import db from './config/db.js';

// Valeurs permises (les mêmes que les ENUM de schema.sql)
export const STATUTS = ['nouveau', 'en_cours', 'en_attente', 'termine'];
export const PRIORITES = ['basse', 'normale', 'haute', 'urgente'];
export const SOURCES = ['boite_vocale', 'reception'];

// Ajoute une ligne dans la table historique
// action : creation, assignation, transfert, changement_statut, changement_priorite, note, archivage
export async function ajouterHistorique(idAppel, idEmploye, action, ancienneValeur = null, nouvelleValeur = null) {
  await db.query(
    `INSERT INTO historique (id_appel, id_employe, action, ancienne_valeur, nouvelle_valeur)
     VALUES (?, ?, ?, ?, ?)`,
    [idAppel, idEmploye, action, ancienneValeur, nouvelleValeur]
  );
}
