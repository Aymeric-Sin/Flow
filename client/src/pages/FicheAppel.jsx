import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { employeConnecte } from '../session.js';
import { useApi } from '../hooks/useApi.js';
import { useAction } from '../hooks/useAction.js';
import { ROUTES, ROLE_ADMIN, STATUT, STATUTS, PRIORITES } from '../constantes.js';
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
      <p><Link to={ROUTES.APPELS}>← Retour à la liste</Link></p>
      <h1>{appel.motif}</h1>
      {erreur && <p className="erreur">{erreur}</p>}
      {appel.archive ? <p>Cet appel est archivé.</p> : null}

      <section className="carte">
        <h2>Détails</h2>
        <p>Téléphone : {appel.telephone}{appel.nom_prefere && ` (${appel.nom_prefere})`}</p>
        <p>Reçu le : {formaterDate(appel.date_reception)}</p>
        <p>Source : {appel.source}{appel.boite_nom && ` — ${appel.boite_nom}`}</p>
        <p>Transcription : {appel.transcription || '—'}</p>

        <div className="champs-appel">
          <label>
            Statut
            <select value={appel.statut} onChange={(e) => modifier({ statut: e.target.value })}>
              {STATUTS.map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
          </label>
          <label>
            Priorité
            <select value={appel.priorite} onChange={(e) => modifier({ priorite: e.target.value })}>
              {PRIORITES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
          <label>
            Assigné à
            <select value={appel.id_employe_assigne || ''} onChange={(e) => assigner(e.target.value)}>
              {!appel.id_employe_assigne && <option value="">Personne</option>}
              {employes.map((emp) => (
                <option key={emp.id_employe} value={emp.id_employe}>{emp.prenom} {emp.nom}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="actions">
          {!appel.archive && appel.statut === STATUT.TERMINE && (
            <button onClick={archiver}>Archiver</button>
          )}
          {estAdmin && <button onClick={supprimerAppel}>Supprimer l'appel</button>}
        </div>
      </section>

      <section className="carte">
        <h2>Notes de suivi</h2>
        {appel.notes.length === 0 && <p>Aucune note.</p>}
        <ul>
          {appel.notes.map((n) => (
            <li key={n.id_note}>
              {n.contenu} — {n.employe}, {formaterDate(n.date_creation)}
              {(estAdmin || n.id_employe === moi.id) && (
                <button onClick={() => supprimerNote(n.id_note)}>Supprimer</button>
              )}
            </li>
          ))}
        </ul>
        <form onSubmit={ajouterNote} className="ajout-note">
          <input value={nouvelleNote} onChange={(e) => setNouvelleNote(e.target.value)} placeholder="Ajouter une note" />
          <button type="submit">Ajouter</button>
        </form>
      </section>

      <section className="carte">
        <h2>Historique</h2>
        <ul>
          {appel.historique.map((h) => (
            <li key={h.id_historique}>
              {formaterDate(h.date_action)} — {h.employe} : {h.action}
              {h.nouvelle_valeur && ` (${h.ancienne_valeur ? `${h.ancienne_valeur} → ` : ''}${h.nouvelle_valeur})`}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
