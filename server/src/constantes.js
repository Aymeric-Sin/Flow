// Valeurs fixes du serveur : on les nomme ici au lieu de les écrire "en dur" dans le code.

// Codes de réponse HTTP
export const HTTP = {
  OK: 200,
  CREE: 201,
  REQUETE_INVALIDE: 400,
  NON_AUTORISE: 401,
  INTERDIT: 403,
  INTROUVABLE: 404,
  ERREUR_SERVEUR: 500,
};

export const PORT_PAR_DEFAUT = 3001;
export const DUREE_JETON = '8h';
export const TELEPHONE_MIN_CHIFFRES = 10;

// Valeurs permises (les mêmes que les ENUM de schema.sql)
export const ROLES = { ADMIN: 'admin', RECEPTIONNISTE: 'receptionniste', INTERVENANTE: 'intervenante' };

export const STATUT = { NOUVEAU: 'nouveau', EN_COURS: 'en_cours', EN_ATTENTE: 'en_attente', TERMINE: 'termine' };
export const STATUTS = Object.values(STATUT);

export const PRIORITE = { BASSE: 'basse', NORMALE: 'normale', HAUTE: 'haute', URGENTE: 'urgente' };
export const PRIORITES = Object.values(PRIORITE);

export const SOURCE = { BOITE_VOCALE: 'boite_vocale', RECEPTION: 'reception' };
export const SOURCES = Object.values(SOURCE);

// Actions écrites dans la table historique
export const ACTION = {
  CREATION: 'creation',
  ASSIGNATION: 'assignation',
  TRANSFERT: 'transfert',
  CHANGEMENT_STATUT: 'changement_statut',
  CHANGEMENT_PRIORITE: 'changement_priorite',
  NOTE: 'note',
  ARCHIVAGE: 'archivage',
};
