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

  const donnees = await reponse.json();
  if (!reponse.ok) throw new Error(donnees.erreur || 'Erreur');
  return donnees;
}
