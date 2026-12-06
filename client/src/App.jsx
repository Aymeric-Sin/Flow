import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import Connexion from './pages/Connexion.jsx';
import TableauDeBord from './pages/TableauDeBord.jsx';
import ListeAppels from './pages/ListeAppels.jsx';
import NouvelAppel from './pages/NouvelAppel.jsx';
import FicheAppel from './pages/FicheAppel.jsx';
import { ROUTES } from './constantes.js';
import { estConnecte, terminerSession, employeConnecte } from './session.js';
import { nomPourUrl } from './utils.js';
import ListeEmployes from './pages/ListeEmployes.jsx';

export default function App() {
  const navigate = useNavigate();
  const moi = employeConnecte();

  function deconnexion() {
    terminerSession();
    navigate(ROUTES.CONNEXION);
  }

  // Pas connecté : seulement la page de connexion
  if (!estConnecte()) {
    return (
      <Routes>
        <Route path={ROUTES.CONNEXION} element={<Connexion />} />
        <Route path="*" element={<Navigate to={ROUTES.CONNEXION} />} />
      </Routes>
    );
  }

  return (
    <>
      <nav className="nav">
        <div className="logo-flow">
          <img src="/flow-icon.png" alt="Flow" />
        </div>
        <Link to={ROUTES.ACCUEIL}>Tableau de bord</Link>
        <Link to={ROUTES.APPELS_DE(nomPourUrl(`${moi.prenom}${moi.nom}`))}>Mes appels</Link>
        <Link to={ROUTES.APPELS}>Appels</Link>
        <Link to={ROUTES.EMPLOYES}>Employés</Link>
        <button onClick={deconnexion}>Déconnexion</button>
      </nav>

      <main>
        <Routes>
          <Route path={ROUTES.ACCUEIL} element={<TableauDeBord />} />
          <Route path={ROUTES.APPELS} element={<ListeAppels />} />
          <Route path={ROUTES.NOUVEL_APPEL} element={<NouvelAppel />} />
          <Route path={ROUTES.APPEL(':id')} element={<FicheAppel />} />
          <Route path={ROUTES.EMPLOYES} element={<ListeEmployes />} />
          <Route path="*" element={<Navigate to={ROUTES.ACCUEIL} />} />
        </Routes>
      </main>
    </>
  );
}
