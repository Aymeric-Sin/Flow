import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function ListeAppels() {
  const [appels, setAppels] = useState([]);
  const [erreur, setErreur] = useState('');

  // Filtres (appliqués dans le navigateur, sur la liste déjà reçue)
  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState('');
  const [priorite, setPriorite] = useState('');

  useEffect(() => {
    api('/appels').then(setAppels).catch((err) => setErreur(err.message));
  }, []);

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
        <Link to="/appels/nouveau" className="bouton">Nouvel appel</Link>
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
          <option value="nouveau">nouveau</option>
          <option value="en_cours">en_cours</option>
          <option value="en_attente">en_attente</option>
          <option value="termine">termine</option>
        </select>
        <select value={priorite} onChange={(e) => setPriorite(e.target.value)}>
          <option value="">Toutes les priorités</option>
          <option value="basse">basse</option>
          <option value="normale">normale</option>
          <option value="haute">haute</option>
          <option value="urgente">urgente</option>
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
              <td>{new Date(a.date_reception).toLocaleString('fr-CA')}</td>
              <td>{a.telephone}</td>
              <td><Link to={`/appels/${a.id_appel}`}>{a.motif}</Link></td>
              <td>{a.statut}</td>
              <td>{a.priorite}</td>
              <td>{a.employe_assigne || '—'}</td>
            </tr>
          ))}
          {appelsFiltres.length === 0 && (
            <tr><td colSpan="6">Aucun appel</td></tr>
          )}
        </tbody>
      </table>
    </>
  );
}
