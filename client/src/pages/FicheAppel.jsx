import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { employeConnecte } from '../session.js';
import { useApi } from '../hooks/useApi.js';
import { useAction } from '../hooks/useAction.js';
import { ROUTES, ROLE_ADMIN, STATUT, STATUTS, PRIORITES, LIBELLES } from '../constantes.js';
import { formaterDate } from '../utils.js';

// Envoie une requête avec un corps JSON
const envoyer = (chemin, methode, corps) =>
  api(chemin, { method: methode, body: JSON.stringify(corps) });

export default function FicheAppel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const moi = employeConnecte();
  const estAdmin = moi.role === ROLE_ADMIN;
  const chemin = `/appels/${id}`;

  const { donnees: appel, erreur: erreurAppel, charger } = useApi(chemin);
  const { donnees: employes, erreur: erreurEmployes } = useApi('/employes', []);
  const { executer, erreur: erreurAction, setErreur } = useAction(charger); // recharge l'appel après chaque action
  const [nouvelleNote, setNouvelleNote] = useState('');
  const erreur = erreurAction || erreurAppel || erreurEmployes;

  const modifier = (champs) => executer(() => envoyer(chemin, 'PUT', champs));
  const assigner = (idEmploye) =>
    executer(() => envoyer(`${chemin}/assigner`, 'PATCH', { id_employe: Number(idEmploye) }));
  const archiver = () => executer(() => api(`${chemin}/archiver`, { method: 'PATCH' }));

  function ajouterNote(e) {
    e.preventDefault();
    if (!nouvelleNote.trim()) {
      setErreur('La note ne peut pas être vide');
      return;
    }
    executer(async () => {
      await envoyer(`${chemin}/notes`, 'POST', { contenu: nouvelleNote });
      setNouvelleNote('');
    });
  }

  function supprimerNote(idNote) {
    if (!confirm('Supprimer cette note ?')) return;
    executer(() => api(`${chemin}/notes/${idNote}`, { method: 'DELETE' }));
  }

  function supprimerAppel() {
    if (!confirm('Supprimer définitivement cet appel, ses notes et son historique ?')) return;
    executer(async () => {
      await api(chemin, { method: 'DELETE' });
      navigate(ROUTES.APPELS);
    }, false); // false : on quitte la page, pas besoin de recharger l'appel
  }

  if (!appel) return <p className={erreur ? 'erreur' : ''}>{erreur || 'Chargement…'}</p>;

  return (
    <>
      
<div className="entete entete-appel">
  <div>
    <Link to={ROUTES.APPELS} className="retour-appels">
      ← Retour aux appels
    </Link>
    <h1>{appel.motif}</h1>
    <p className="sous-titre-appel">
      Appel reçu le {formaterDate(appel.date_reception)}
    </p>
  </div>

  <div className="badges-appel">
    {Boolean(appel.archive) ? (
      <span className="badge-statut">Archivé</span>
    ) : (
      <span className={`badge-statut statut-${appel.statut}`}>
        {appel.statut === 'en_cours' ? 'En cours' :
         appel.statut === 'en_attente' ? 'En attente' :
         appel.statut === 'termine' ? 'Terminé' : 'Nouveau'}
      </span>
    )}

    <span className={`badge-priorite priorite-${appel.priorite}`}>
      {appel.priorite.charAt(0).toUpperCase() + appel.priorite.slice(1)}
    </span>
  </div>
</div>

      {erreur && <p className="erreur">{erreur}</p>}

      
<section className="carte carte-informations">
  <h2>Informations générales</h2>

  <div className="grille-informations">
    <div className="information-item">
      <span>Téléphone</span>
      <strong>{appel.telephone}</strong>
    </div>

    <div className="information-item">
      <span>Nom préféré</span>
      <strong>{appel.nom_prefere || 'Non renseigné'}</strong>
    </div>

    <div className="information-item">
      <span>Date de réception</span>
      <strong>{formaterDate(appel.date_reception)}</strong>
    </div>

    <div className="information-item">
      <span>Source</span>
      <strong>
        {appel.source === 'boite_vocale' ? 'Boîte vocale' : 'Réception'}
        {appel.boite_nom && ` — ${appel.boite_nom}`}
      </strong>
    </div>
  </div>

  <div className="transcription">
    <h3>Transcription de l'appel</h3>
    <p>
      {appel.transcription || 'Aucune transcription disponible.'}
    </p>
  </div>
</section>


      
<section className="carte carte-gestion">
  <h2>Gestion de l'appel</h2>

  <div className="grille-gestion">
    <label className="champ-gestion">
      <span>Statut</span>
      <select
        value={appel.statut}
        onChange={(e) => modifier({ statut: e.target.value })}
      >
        {STATUTS.map((statut) => (
          <option key={statut} value={statut}>
            {{
              nouveau: 'Nouveau',
              en_cours: 'En cours',
              en_attente: 'En attente',
              termine: 'Terminé',
            }[statut] || statut}
          </option>
        ))}
      </select>
    </label>

    <label className="champ-gestion">
      <span>Priorité</span>
      <select
        value={appel.priorite}
        onChange={(e) => modifier({ priorite: e.target.value })}
      >
        {PRIORITES.map((priorite) => (
          <option key={priorite} value={priorite}>
            {{
              basse: 'Basse',
              normale: 'Normale',
              haute: 'Haute',
              urgente: 'Urgente',
            }[priorite] || priorite}
          </option>
        ))}
      </select>
    </label>

    <label className="champ-gestion">
      <span>Assigné à</span>
      <select
        value={appel.id_employe_assigne || ''}
        onChange={(e) => assigner(e.target.value)}
      >
        <option value="">Non assigné</option>
        {employes.map((employe) => (
          <option key={employe.id_employe} value={employe.id_employe}>
            {employe.prenom} {employe.nom}
          </option>
        ))}
      </select>
    </label>
  </div>

  <div className="actions-gestion">
    {!appel.archive && appel.statut === STATUT.TERMINE && (
      <button onClick={archiver}>
        Archiver l'appel
      </button>
    )}

    {estAdmin && (
      <button onClick={supprimerAppel}>
        Supprimer l'appel
      </button>
    )}
  </div>
</section>


      
<section className="carte carte-notes">
  <div className="entete-notes">
    <div>
      <h2>Notes de suivi</h2>
      <p>Historique des notes ajoutées à cet appel.</p>
    </div>
    <span className="nombre-notes">
      {appel.notes.length} {appel.notes.length === 1 ? 'note' : 'notes'}
    </span>
  </div>

  {appel.notes.length === 0 ? (
    <p className="aucune-note">Aucune note pour le moment.</p>
  ) : (
    <div className="liste-notes">
      {appel.notes.map((n) => (
        <div className="note-item" key={n.id_note}>
          <div className="note-contenu">
            <p>{n.contenu}</p>
            <small>
              {n.employe} · {formaterDate(n.date_creation)}
            </small>
          </div>

          {(estAdmin || n.id_employe === moi.id) && (
            <button
              className="bouton-supprimer-note"
              onClick={() => supprimerNote(n.id_note)}
            >
              Supprimer
            </button>
          )}
        </div>
      ))}
    </div>
  )}

  <form onSubmit={ajouterNote} className="ajout-note">
    <input
      aria-label="Nouvelle note"
      value={nouvelleNote}
      onChange={(e) => setNouvelleNote(e.target.value)}
      placeholder="Écrire une nouvelle note..."
    />
    <button type="submit">Ajouter une note</button>
  </form>
</section>


      
<section className="carte carte-historique">
  <div className="entete-historique">
    <div>
      <h2>Historique des interventions</h2>
      <p>Suivi des modifications apportées à cet appel.</p>
    </div>
    <span className="nombre-notes">
      {appel.historique.length} {appel.historique.length === 1 ? 'intervention' : 'interventions'}
    </span>
  </div>

  {appel.historique.length === 0 ? (
    <p className="aucune-note">Aucune intervention enregistrée.</p>
  ) : (
    <div className="liste-historique">
      {appel.historique.map((h) => (
        <div className="historique-item" key={h.id_historique}>
          <div className="historique-indicateur"></div>

          <div className="historique-contenu">
            <strong>{LIBELLES[h.action] || h.action}</strong>

            <p>
              {formaterDate(h.date_action)} · {h.employe}
            </p>

            {h.nouvelle_valeur && (
              <div className="historique-valeur">
                {h.ancienne_valeur && (
                  <span>{LIBELLES[h.ancienne_valeur] || h.ancienne_valeur}</span>
                )}

                {h.ancienne_valeur && <span className="fleche-historique">→</span>}

                <strong>{LIBELLES[h.nouvelle_valeur] || h.nouvelle_valeur}</strong>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )}
</section>

    </>
  );
}
