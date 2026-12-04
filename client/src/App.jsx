import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import Connexion from './pages/Connexion.jsx';
import TableauDeBord from './pages/TableauDeBord.jsx';
import ListeAppels from './pages/ListeAppels.jsx';
import NouvelAppel from './pages/NouvelAppel.jsx';
import FicheAppel from './pages/FicheAppel.jsx';

export default function App() {
  const navigate = useNavigate();
  const connecte = Boolean(localStorage.getItem('jeton'));

  function deconnexion() {
    localStorage.removeItem('jeton');
    localStorage.removeItem('employe');
    navigate('/connexion');
  }

  // Pas connecté : seulement la page de connexion
  if (!connecte) {
    return (
      <Routes>
        <Route path="/connexion" element={<Connexion />} />
        <Route path="*" element={<Navigate to="/connexion" />} />
      </Routes>
    );
  }

  return (
    <>
      <nav className="nav">
        <strong>Flow</strong>
        <Link to="/">Tableau de bord</Link>
        <Link to="/appels">Appels</Link>
        <button onClick={deconnexion}>Déconnexion</button>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<TableauDeBord />} />
          <Route path="/appels" element={<ListeAppels />} />
          <Route path="/appels/nouveau" element={<NouvelAppel />} />
          <Route path="/appels/:id" element={<FicheAppel />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
