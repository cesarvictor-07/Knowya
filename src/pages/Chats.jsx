import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, User, Users, RefreshCw } from "lucide-react";
import Header from "../components/Header";
import SearchBar from "../components/SearchBar";
import { obtenerChats } from "../services/chatService";
import { obtenerUrlAvatar } from "../services/authService";
import "../styles/chats.css";

function Chats() {
  const [chats, setChats] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [erroresAvatar, setErroresAvatar] = useState({});

  async function cargarChats() {
    setCargando(true);
    setError("");

    try {
      const datos = await obtenerChats();
      setChats(datos);
      setErroresAvatar({});
    } catch (err) {
      setError(err.message || "No se han podido cargar las conversaciones.");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarChats();
  }, []);

  function normalizarTexto(texto) {
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  const busquedaLimpia = busqueda.trim();
  const soloEspacios = busqueda.length > 0 && busquedaLimpia.length === 0;

  const chatsFiltrados = chats.filter((chat) =>
    normalizarTexto(chat.userName || "").includes(
      normalizarTexto(busquedaLimpia)
    )
  );

  function obtenerMensajeResultados() {
    if (soloEspacios) {
      return "Introduce al menos un carácter válido para filtrar las conversaciones.";
    }

    if (busquedaLimpia) {
      const totalCoincidencias = chatsFiltrados.length;
      if (totalCoincidencias === 0) {
        return '0 coincidencias';
      }
      return `${totalCoincidencias} ${totalCoincidencias === 1 ? "coincidencia encontrada" : "coincidencias encontradas"}`;
    }

    return `Tienes ${chats.length} ${chats.length === 1 ? "conversación" : "conversaciones"}.`;
  }

  return (
    <main className="chats-page">
      <div className="chats-container">
        <Header />

        <h1 className="chats-title">Chats</h1>

        <p className="chats-subtitle">
          Tus conexiones y conversaciones
        </p>

        <SearchBar
          value={busqueda}
          onChange={setBusqueda}
          placeholder="Buscar conversación..."
          ariaLabel="Buscar conversaciones por nombre"
        />

        {!cargando && !error && chats.length > 0 && (
          <p
            className={`chats-results-info ${soloEspacios ? "chats-results-info-warning" : ""}`}
            role="status"
            aria-live="polite"
          >
            {obtenerMensajeResultados()}
          </p>
        )}

        <section className="chats-list-section" aria-label="Lista de conversaciones">
          {cargando ? (
            <div className="chats-state">
              <div className="chats-loader" aria-hidden="true"></div>
              <p>Cargando conversaciones...</p>
            </div>
          ) : error ? (
            <div className="chats-state chats-error">
              <MessageCircle size={40} aria-hidden="true" />

              <h2>No se han podido cargar los chats</h2>
              <p>{error}</p>

              <button
                className="chats-retry-button"
                onClick={cargarChats}
                type="button"
              >
                <RefreshCw size={17} aria-hidden="true" />
                Reintentar
              </button>
            </div>
          ) : chats.length === 0 ? (
            <div className="chats-state chats-empty">
              <Users size={48} aria-hidden="true" />

              <h2>Aún no tienes conversaciones</h2>

              <p>
                Conoce gente nueva y descubre personas con las que
                compartir intereses.
              </p>

              <Link to="/people" className="chats-people-button">
                Conocer personas
              </Link>
            </div>
          ) : chatsFiltrados.length === 0 ? (
            <div className="chats-state chats-no-results">
              <MessageCircle size={40} aria-hidden="true" />

              <h2>No se han encontrado conversaciones</h2>

              <p>
                No hay ningún chat que coincida con "{busquedaLimpia}".
              </p>

              <button
                type="button"
                className="chats-clear-search"
                onClick={() => setBusqueda("")}
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : (
            <div className="chats-list">
              {chatsFiltrados.map((chat) => {
                const avatarUrl = obtenerUrlAvatar(chat.avatar);
                const mostrarImagen = avatarUrl && !erroresAvatar[chat.idChat];

                return (
                  <Link
                    to={`/chats/${chat.idChat}`}
                    className="chat-card"
                    key={chat.idChat}
                    aria-label={`Abrir conversación con ${chat.userName}`}
                  >
                    <div className="chat-avatar" aria-hidden="true">
                      {mostrarImagen ? (
                        <img
                          src={avatarUrl}
                          alt=""
                          className="chat-avatar-img"
                          loading="lazy"
                          onError={() =>
                            setErroresAvatar((prev) => ({
                              ...prev,
                              [chat.idChat]: true,
                            }))
                          }
                        />
                      ) : (
                        <User size={25} />
                      )}
                    </div>

                    <div className="chat-info">
                      <h2 className="chat-name">{chat.userName}</h2>

                      <p className={`chat-status ${chat.activo ? "chat-status--active" : "chat-status--inactive"}`}>
                        {chat.activo ? "Conversación activa" : "Conversación inactiva"}
                      </p>
                    </div>

                    <MessageCircle size={20} aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Chats;