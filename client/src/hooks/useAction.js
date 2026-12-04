import { useState } from 'react';

// Hook : exécute une action (appel API qui modifie quelque chose), garde son message d'erreur,
// puis appelle `apres` (ex. recharger les données) si l'action a réussi.
// executer(action, false) : n'appelle pas `apres` (ex. quand on quitte la page après une suppression).
// Exemple : const { executer, erreur } = useAction(charger);
//           executer(() => api('/appels/1', { method: 'PUT', body: ... }));
export function useAction(apres) {
  const [erreur, setErreur] = useState('');

  async function executer(action, rechargerApres = true) {
    setErreur('');
    try {
      await action();
      if (rechargerApres) await apres?.();
    } catch (err) {
      setErreur(err.message);
    }
  }

  return { executer, erreur, setErreur };
}
