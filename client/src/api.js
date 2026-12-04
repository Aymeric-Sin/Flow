// Petite fonction pour appeler l'API avec le jeton de connexion
import { HTTP_NON_AUTORISE, ROUTES } from './constantes.js';
import { lireJeton, terminerSession } from './session.js';

export async function api(chemin, options = {}) {
  const jeton = lireJeton();

  const reponse = await fetch(`/api${chemin}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(jeton && { Authorization: `Bearer ${jeton}` }),
    },
  });

  // Jeton expiré ou invalide : retour à la page de connexion
  if (reponse.status === HTTP_NON_AUTORISE && jeton) {
    terminerSession();
    window.location.href = ROUTES.CONNEXION;
  }

  const donnees = await reponse.json();
  if (!reponse.ok) throw new Error(donnees.erreur || 'Erreur');
  return donnees;
}
