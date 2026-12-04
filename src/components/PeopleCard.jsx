import { useState, useEffect } from "react";
import { UserRound } from "lucide-react";
import { obtenerUrlAvatar } from "../services/authService";
import "../styles/people-card.css";

function PeopleCard({ person }) {
  const [errorImagen, setErrorImagen] = useState(false);
  const avatarUrl = obtenerUrlAvatar(person.avatar);

  useEffect(() => {
    setErrorImagen(false);
  }, [person.avatar]);

  return (
    <article className="people-card">
      <div className="people-card-photo">
        {avatarUrl && !errorImagen ? (
          <img
            src={avatarUrl}
            alt={`Foto de perfil de ${person.userName}`}
            className="people-card-img"
            loading="lazy"
            onError={() => setErrorImagen(true)}
          />
        ) : (
          <div className="people-card-placeholder">
            <UserRound aria-hidden="true" />
            <span>Foto de perfil</span>
          </div>
        )}
      </div>

      <div className="people-card-information">
        <h2>{person.userName}</h2>

        <p className="people-card-description">
          {person.descripcion || "Este usuario todavía no ha añadido una descripción."}
        </p>
      </div>
    </article>
  );
}

export default PeopleCard;