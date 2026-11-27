import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function ListeAppels() {
  const [appels, setAppels] = useState([]);

  useEffect(() => {
    api('/appels').then(setAppels);
  }, []);

  return (
    <>
      <h1>Appels</h1>
      {/* À FAIRE : recherche et filtres (statut, priorité, employé) */}
      <table>
        <thead>
          <tr>
            <th>Reçu le</th>
            <th>Téléphone</th>
            <th>Motif</th>
            <th>Statut</th>
            <th>Priorité</th>
            <th>Assigné à</th>
          </tr>
        </thead>
        <tbody>
          {appels.map((a) => (
            <tr key={a.id_appel}>
              <td>{new Date(a.date_reception).toLocaleString('fr-CA')}</td>
              <td>{a.telephone}</td>
              <td>{a.motif}</td>
              <td>{a.statut}</td>
              <td>{a.priorite}</td>
              <td>{a.employe_assigne || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
