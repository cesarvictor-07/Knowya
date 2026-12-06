import { Link } from "react-router-dom";
import "../styles/home.css";
import ThemeSwitch from "../components/ThemeSwitch";

function Home() {
  return (
    <main className="home">

      <section className="home-content">
        <ThemeSwitch />
        <h1 className="home-logo">Knowya</h1>

        <p className="home-eyebrow">
          CONOCE · CONECTA · COMPARTE
        </p>

        <h2 className="home-title">
          Nuevas personas,
          <br />
          nuevas conexiones.
        </h2>

        <p className="home-description">
          Descubre personas con intereses similares,
          comparte tus aficiones y empieza nuevas
          conversaciones con Knowya.
        </p>

        <div className="home-actions">
          <Link
            to="/register"
            className="home-button home-button--primary"
          >
            Crear cuenta
          </Link>

          <Link
            to="/login"
            className="home-button home-button--secondary"
          >
            Iniciar sesión
          </Link>
        </div>

        <p className="home-footer">
          Tu próxima conexión empieza aquí.
        </p>
        <a
          href="/help/IntroduccionaKnowya.html"
          target="_blank"
          rel="noopener noreferrer"
          className="home-footer"
          aria-label="Abrir manual de ayuda interactivo de Knowya"
        >Si necesitas ayuda para empezar con Knowya, este texto abre el manual de ayuda</a>
      </section>
    </main>
  )
}

export default Home;