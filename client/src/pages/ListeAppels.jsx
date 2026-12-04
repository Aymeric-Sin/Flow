import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { ROUTES, STATUTS, PRIORITES } from '../constantes.js';
import { formaterDate } from '../utils.js';

const NB_COLONNES = 6; // Reçu le, Téléphone, Motif, Statut, Priorité, Assigné à

export default function ListeAppels() {
  const { donnees: appels, erreur } = useApi('/appels', []);

  // Filtres (appliqués dans le navigateur, sur la liste déjà reçue)
  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState('');
  const [priorite, setPriorite] = useState('');

  const texte = recherche.trim().toLowerCase();
  const appelsFiltres = appels.filter(
    (a) =>
      (!statut || a.statut === statut) &&
      (!priorite || a.priorite === priorite) &&
      (!texte ||
        [a.telephone, a.nom_prefere, a.motif].some((champ) => champ?.toLowerCase().includes(texte)))
  );

  return (
    <>
      <div className="entete">
        <h1>Appels</h1>
        <Link to={ROUTES.NOUVEL_APPEL} className="bouton">Nouvel appel</Link>
      </div>

      <div className="filtres">
        <input
          type="search"
          placeholder="Rechercher (téléphone, nom, motif)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
        <select value={statut} onChange={(e) => setStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          {STATUTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={priorite} onChange={(e) => setPriorite(e.target.value)}>
          <option value="">Toutes les priorités</option>
          {PRIORITES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {erreur && <p className="erreur">{erreur}</p>}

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
          {appelsFiltres.map((a) => (
            <tr key={a.id_appel}>
              <td>{formaterDate(a.date_reception)}</td>
              <td>{a.telephone}</td>
              <td><Link to={ROUTES.APPEL(a.id_appel)}>{a.motif}</Link></td>
              <td>{a.statut}</td>
              <td>{a.priorite}</td>
              <td>{a.employe_assigne || '—'}</td>
            </tr>
          ))}
          {appelsFiltres.length === 0 && (
            <tr><td colSpan={NB_COLONNES}>Aucun appel</td></tr>
          )}
        </tbody>
      </table>
    </>
  );
}
