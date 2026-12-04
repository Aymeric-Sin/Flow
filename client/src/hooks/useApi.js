import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

// Hook : charge des données de l'API (GET) à l'affichage de la page.
// Retourne { donnees, erreur, charger } ; appeler charger() pour recharger après une modification.
// Exemple : const { donnees: appels, erreur } = useApi('/appels', []);
export function useApi(chemin, valeurInitiale = null) {
  const [donnees, setDonnees] = useState(valeurInitiale);
  const [erreur, setErreur] = useState('');

  const charger = useCallback(async () => {
    try {
      setDonnees(await api(chemin));
      setErreur('');
    } catch (err) {
      setErreur(err.message);
    }
  }, [chemin]);

  useEffect(() => {
    charger();
  }, [charger]);

  return { donnees, erreur, charger };
}
