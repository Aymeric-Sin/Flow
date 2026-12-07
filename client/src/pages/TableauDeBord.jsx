import { ROUTES, ASSIGNE_PERSONNE } from '../constantes.js';

import { useApi } from '../hooks/useApi.js';
import { Link } from 'react-router-dom';

const CARTES = [
  { cle: 'total', titre: 'Total des appels', couleur: 'total' },
  { cle: 'nouveaux', titre: 'Nouveaux', couleur: 'nouveau' },
  { cle: 'en_cours', titre: 'En cours', couleur: 'cours' },
  { cle: 'en_attente', titre: 'En attente', couleur: 'attente' },
  { cle: 'urgents', titre: 'Appels urgents', couleur: 'urgent' },
  { cle: 'termines', titre: 'Terminés', couleur: 'termine' },
];

export default function TableauDeBord() {
  const { donnees, erreur } = useApi('/tableau-de-bord', null);

  if (!donnees) {
    return <p>{erreur || 'Chargement du tableau de bord...'}</p>;
  }
  const SOURCES = [
  ...(donnees.appels_par_boite || []).map((boite, index) => ({
    nom: boite.nom,
    total: Number(boite.total),
    couleur: ['#484C9C', '#45BBD5', '#9B8BC8', '#3B8066'][index % 4],
  })),
  {
    nom: 'Réception',
    total: Number(donnees.appels_reception || 0),
    couleur: '#C18A43',
  },
];

const TOTAL_SOURCES = SOURCES.reduce(
  (somme, source) => somme + source.total,
  0
);

const GRADIENT_SOURCES = SOURCES.reduce(
  (gradient, source) => {
    const debut = gradient.position;
    const fin = TOTAL_SOURCES > 0
      ? debut + (source.total / TOTAL_SOURCES) * 100
      : debut;

    gradient.segments.push(
      `${source.couleur} ${debut}% ${fin}%`
    );

    gradient.position = fin;
    return gradient;
  },
  { position: 0, segments: [] }
);

  return (
    <>
      <div className="entete entete-tableau">
        <div>
          <h1>Bienvenue sur Flow</h1>
          <p>
            Voici le résumé des appels et des suivis de la journée.
          </p>
        </div>
      </div>

      {erreur && <p className="erreur">{erreur}</p>}

      <div className="grille-statistiques">
        
{CARTES.map((carte) => {
  const liens = {
    total: '/appels',
    nouveaux: '/appels?statut=nouveau',
    en_cours: '/appels?statut=en_cours',
    en_attente: '/appels?statut=en_attente',
    urgents: '/appels?priorite=urgente',
    termines: '/appels?statut=termine',
  };

  return (
    <Link
      key={carte.cle}
      to={liens[carte.cle]}
      className={`statistique statistique-${carte.couleur} lien-statistique`}
    >
      <h2>{carte.titre}</h2>
      <p className="statistique-nombre">
        {donnees[carte.cle] ?? 0}
      </p>
    </Link>
  );
})}

      </div>

      <section className="section-traitement">
        <h2>Appels à traiter</h2>
        <p>Les appels qui nécessitent une attention particulière.</p>
        <div className="grille-traitement">
          <Link to="/appels?priorite=urgente" className="carte-traitement urgent lien-statistique">
            <span>Appels urgents</span>
            <strong>{donnees.urgents ?? 0}</strong>
          </Link>
          <Link to={ROUTES.APPELS_DE(ASSIGNE_PERSONNE)} className="carte-traitement non-assigne lien-statistique">
            <span>Appels non assignés</span>
            <strong>{donnees.non_assignes ?? 0}</strong>
          </Link>
          
          <Link to="/appels?statut=en_attente" className="carte-traitement attente lien-statistique">
            <span>Appels en attente</span>
            <strong>{donnees.en_attente ?? 0}</strong>
          </Link>
        </div>
      </section>

      <section className="section-sources">
        <h2>Appels par source</h2>
        <p>Répartition des appels reçus par boîte vocale et réception.</p>

        <div className="carte-sources donut-layout">
          <div
            className="donut-chart"
            style={{
              background: TOTAL_SOURCES > 0
                ? `conic-gradient(${GRADIENT_SOURCES.segments.join(', ')})`
                : '#E3E5EC',
            }}
          >
            <div className="donut-centre">
              <strong>{TOTAL_SOURCES}</strong>
              <span>Appels</span>
            </div>
          </div>

          <div className="donut-legende">
            {SOURCES.map((source) => (
              <div className="legende-ligne" key={source.nom}>
                <span
                  className="legende-couleur"
                  style={{ background: source.couleur }}
                />
                <span className="legende-nom">{source.nom}</span>
                <strong>{source.total}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

    </>
  );
}

