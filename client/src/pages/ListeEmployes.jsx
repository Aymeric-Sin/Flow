
import { useApi } from '../hooks/useApi.js';

export default function ListeEmployes() {
  const { donnees: employes, erreur } = useApi('/employes', []);

  return (
    <>
      <div className="entete">
        <div>
          <h1>Employés</h1>
          <p>Liste des membres de l'équipe Flow</p>
        </div>
      </div>

      {erreur && <p className="erreur">{erreur}</p>}

      <section className="carte">
        <h2>Équipe</h2>

        <table>
          <thead>
            <tr>
              <th>Prénom</th>
              <th>Nom</th>
              <th>Rôle</th>
            </tr>
          </thead>

          <tbody>
            {employes.map((employe) => (
              <tr key={employe.id_employe}>
                <td>{employe.prenom}</td>
                <td>{employe.nom}</td>
                <td>
                  <span className={`badge-role role-${employe.role}`}>
                    {employe.role.charAt(0).toUpperCase() + employe.role.slice(1)}
                  </span>
                </td>
              </tr>
            ))}

            {employes.length === 0 && !erreur && (
              <tr>
                <td colSpan="3">Aucun employé trouvé.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}
