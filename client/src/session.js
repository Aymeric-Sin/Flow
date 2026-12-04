// Gestion de la session (jeton + employé connecté) dans le localStorage
import { CLE_JETON, CLE_EMPLOYE } from './constantes.js';

export function lireJeton() {
  return localStorage.getItem(CLE_JETON);
}

export function estConnecte() {
  return Boolean(lireJeton());
}

export function enregistrerSession(jeton, employe) {
  localStorage.setItem(CLE_JETON, jeton);
  localStorage.setItem(CLE_EMPLOYE, JSON.stringify(employe));
}

export function terminerSession() {
  localStorage.removeItem(CLE_JETON);
  localStorage.removeItem(CLE_EMPLOYE);
}

// Employé connecté ({ id, prenom, nom, role }), enregistré à la connexion
export function employeConnecte() {
  return JSON.parse(localStorage.getItem(CLE_EMPLOYE) || '{}');
}
