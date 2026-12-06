
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { ROUTES, STATUTS, PRIORITES } from '../constantes.js';
import { formaterDate } from '../utils.js';
import { useSearchParams } from 'react-router-dom';

const NB_COLONNES = 6;

// Noms affichés pour les statuts
const NOMS_STATUTS = {
  nouveau: 'Nouveau',
  en_cours: 'En cours',
  en_attente: 'En attente',
  termine: 'Terminé',
};

// Noms affichés pour les priorités
const NOMS_PRIORITES = {
  basse: 'Basse',
  normale: 'Normale',
  haute: 'Haute',
  urgente: 'Urgente',
};

export default function ListeAppels() {
  const { donnees: appels, erreur } = useApi('/appels', []);

  // Filtres de recherche
  const [searchParams] = useSearchParams();
  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState(searchParams.get('statut') || '');
  const [priorite, setPriorite] = useState(searchParams.get('priorite') || '');

  const texte = recherche.trim().toLowerCase();

  const appelsFiltres = appels.filter(
    (a) =>
      (!statut || a.statut === statut) &&
      (!priorite || a.priorite === priorite) &&
      (!texte ||
        [a.telephone, a.nom_prefere, a.motif].some((champ) =>
          champ?.toLowerCase().includes(texte)
        ))
  );

  return (
    <>
      <div className="entete">
        <h1>Appels</h1>
        <Link to={ROUTES.NOUVEL_APPEL} className="bouton">
          + Nouvel appel
        </Link>
      </div>

      {/* Recherche et filtres */}
      <div className="filtres">
        <input
          type="search"
          placeholder="Rechercher (téléphone, nom, motif)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />

        <select
          value={statut}
          onChange={(e) => setStatut(e.target.value)}
        >
          <option value="">Tous les statuts</option>
          {STATUTS.map((s) => (
            <option key={s} value={s}>
              {NOMS_STATUTS[s] || s}
            </option>
          ))}
        </select>

        <select
          value={priorite}
          onChange={(e) => setPriorite(e.target.value)}
        >
          <option value="">Toutes les priorités</option>
          {PRIORITES.map((p) => (
            <option key={p} value={p}>
              {NOMS_PRIORITES[p] || p}
            </option>
          ))}
        </select>
      </div>

      {erreur && <p className="erreur">{erreur}</p>}

      {/* Tableau des appels */}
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
              <td>
                <Link to={ROUTES.APPEL(a.id_appel)}>
                  {a.motif}
                </Link>
              </td>

              <td>
                <span className={`badge-statut statut-${a.statut}`}>
                  {NOMS_STATUTS[a.statut] || a.statut}
                </span>
              </td>

              <td>
                <span className={`badge-priorite priorite-${a.priorite}`}>
                  {NOMS_PRIORITES[a.priorite] || a.priorite}
                </span>
              </td>

              <td>{a.employe_assigne || '—'}</td>
            </tr>
          ))}

          {appelsFiltres.length === 0 && (
            <tr>
              <td colSpan={NB_COLONNES}>Aucun appel trouvé.</td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}
