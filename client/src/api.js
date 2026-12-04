// Petite fonction pour appeler l'API avec le jeton de connexion
export async function api(chemin, options = {}) {
  const jeton = localStorage.getItem('jeton');

  const reponse = await fetch('/api' + chemin, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(jeton && { Authorization: 'Bearer ' + jeton }),
    },
  });

  // Jeton expiré ou invalide : retour à la page de connexion
  if (reponse.status === 401 && jeton) {
    localStorage.removeItem('jeton');
    localStorage.removeItem('employe');
    window.location.href = '/connexion';
  }

  const donnees = await reponse.json();
  if (!reponse.ok) throw new Error(donnees.erreur || 'Erreur');
  return donnees;
}

// Employé connecté ({ id, prenom, nom, role }), enregistré à la connexion
export function employeConnecte() {
  return JSON.parse(localStorage.getItem('employe') || '{}');
}
