// Valeurs fixes du client : on les nomme ici au lieu de les écrire "en dur" dans les pages.

export const HTTP_NON_AUTORISE = 401;

export const TELEPHONE_MIN_CHIFFRES = 10;
export const MOTIF_LONGUEUR_MAX = 150;
export const TRANSCRIPTION_LIGNES = 4;

export const LANGUE_DATES = 'fr-CA';

// Clés utilisées dans le localStorage du navigateur
export const CLE_JETON = 'jeton';
export const CLE_EMPLOYE = 'employe';

export const ROLE_ADMIN = 'admin';

// Valeurs permises (les mêmes que le serveur et schema.sql)
export const STATUT = { NOUVEAU: 'nouveau', EN_COURS: 'en_cours', EN_ATTENTE: 'en_attente', TERMINE: 'termine' };
export const STATUTS = Object.values(STATUT);

export const PRIORITE = { BASSE: 'basse', NORMALE: 'normale', HAUTE: 'haute', URGENTE: 'urgente' };
export const PRIORITES = Object.values(PRIORITE);

// Texte affiché pour les valeurs de la base (statuts, priorités, actions de l'historique)
export const LIBELLES = {
  nouveau: 'Nouveau', en_cours: 'En cours', en_attente: 'En attente', termine: 'Terminé',
  basse: 'Basse', normale: 'Normale', haute: 'Haute', urgente: 'Urgente',
  creation: 'Création', assignation: 'Assignation', transfert: 'Transfert',
  changement_statut: 'Changement de statut', changement_priorite: 'Changement de priorité',
  note: 'Note ajoutée', archivage: 'Archivage',
};

// Valeur de ?assigne= pour les appels qui ne sont assignés à personne
export const ASSIGNE_PERSONNE = 'personne';

export const SOURCE = { BOITE_VOCALE: 'boite_vocale', RECEPTION: 'reception' };

// Adresses des pages
export const ROUTES = {
  CONNEXION: '/connexion',
  ACCUEIL: '/',
  APPELS: '/appels',
  APPELS_DE: (nomSansEspaces) => `/appels?assigne=${nomSansEspaces}`, // appels assignés à un employé
  EMPLOYES: '/employes',
  NOUVEL_APPEL: '/appels/nouveau',
  APPEL: (id) => `/appels/${id}`,
};
