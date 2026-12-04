import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, employeConnecte } from '../api.js';

export default function FicheAppel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const moi = employeConnecte();
  const estAdmin = moi.role === 'admin';

  const [appel, setAppel] = useState(null);
  const [employes, setEmployes] = useState([]);
  const [nouvelleNote, setNouvelleNote] = useState('');
  const [erreur, setErreur] = useState('');

  // Charge l'appel (détails, notes et historique)
  async function charger() {
    try {
      setAppel(await api(`/appels/${id}`));
    } catch (err) {
      setErreur(err.message);
    }
  }

  useEffect(() => {
    charger();
    api('/employes').then(setEmployes).catch((err) => setErreur(err.message));
  }, [id]);

  // Exécute une action, puis recharge l'appel pour afficher le changement
  async function executer(action) {
    setErreur('');
    try {
      await action();
      await charger();
    } catch (err) {
      setErreur(err.message);
    }
  }

  const modifier = (champs) =>
    executer(() => api(`/appels/${id}`, { method: 'PUT', body: JSON.stringify(champs) }));

  const assigner = (idEmploye) =>
    executer(() => api(`/appels/${id}/assigner`, { method: 'PATCH', body: JSON.stringify({ id_employe: Number(idEmploye) }) }));

  const archiver = () => executer(() => api(`/appels/${id}/archiver`, { method: 'PATCH' }));

  function ajouterNote(e) {
    e.preventDefault();
    if (!nouvelleNote.trim()) {
      setErreur('La note ne peut pas être vide');
      return;
    }
    executer(async () => {
      await api(`/appels/${id}/notes`, { method: 'POST', body: JSON.stringify({ contenu: nouvelleNote }) });
      setNouvelleNote('');
    });
  }

  function supprimerNote(idNote) {
    if (!confirm('Supprimer cette note ?')) return;
    executer(() => api(`/appels/${id}/notes/${idNote}`, { method: 'DELETE' }));
  }

  async function supprimerAppel() {
    if (!confirm('Supprimer définitivement cet appel, ses notes et son historique ?')) return;
    try {
      await api(`/appels/${id}`, { method: 'DELETE' });
      navigate('/appels');
    } catch (err) {
      setErreur(err.message);
    }
  }

  if (!appel) return <p className={erreur ? 'erreur' : ''}>{erreur || 'Chargement…'}</p>;

  return (
    <>
      <p><Link to="/appels">← Retour à la liste</Link></p>
      <h1>{appel.motif}</h1>
      {erreur && <p className="erreur">{erreur}</p>}
      {appel.archive ? <p>Cet appel est archivé.</p> : null}

      <section className="carte">
        <h2>Détails</h2>
        <p>Téléphone : {appel.telephone}{appel.nom_prefere && ` (${appel.nom_prefere})`}</p>
        <p>Reçu le : {new Date(appel.date_reception).toLocaleString('fr-CA')}</p>
        <p>Source : {appel.source}{appel.boite_nom && ` — ${appel.boite_nom}`}</p>
        <p>Transcription : {appel.transcription || '—'}</p>

        <div className="champs-appel">
          <label>
            Statut
            <select value={appel.statut} onChange={(e) => modifier({ statut: e.target.value })}>
              <option value="nouveau">nouveau</option>
              <option value="en_cours">en_cours</option>
              <option value="en_attente">en_attente</option>
              <option value="termine">termine</option>
            </select>
          </label>
          <label>
            Priorité
            <select value={appel.priorite} onChange={(e) => modifier({ priorite: e.target.value })}>
              <option value="basse">basse</option>
              <option value="normale">normale</option>
              <option value="haute">haute</option>
              <option value="urgente">urgente</option>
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
          {!appel.archive && appel.statut === 'termine' && (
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
              {n.contenu} — {n.employe}, {new Date(n.date_creation).toLocaleString('fr-CA')}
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
              {new Date(h.date_action).toLocaleString('fr-CA')} — {h.employe} : {h.action}
              {h.nouvelle_valeur && ` (${h.ancienne_valeur ? h.ancienne_valeur + ' → ' : ''}${h.nouvelle_valeur})`}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
