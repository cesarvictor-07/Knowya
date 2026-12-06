import { useState } from "react";
import { HelpCircle, LifeBuoy, ChevronRight, ExternalLink } from "lucide-react";
import Header from "../components/Header";
import FeedbackModal from "../components/FeedbackModal";
import "../styles/config.css";

function Config() {
  const [modalSoporte, setModalSoporte] = useState(false);

  return (
    <main className="config-page">
      <div className="config-container">
        <Header />

        <header className="config-header">
          <h1 className="config-title">Ajustes</h1>
          <p className="config-subtitle">
            Asistencia, documentación y soporte de Knowya
          </p>
        </header>

        <section className="config-section" aria-label="Opciones de ayuda y soporte">

          <div className="config-list">
            <a
              href="/help/Ayuda_Knowya.html"
              target="_blank"
              rel="noopener noreferrer"
              className="config-item"
              aria-label="Abrir manual de ayuda interactivo de Knowya"
            >
              <div className="config-item-icon" aria-hidden="true">
                <HelpCircle size={22} />
              </div>

              <div className="config-item-content">
                <span className="config-item-title">Centro de ayuda</span>
                <span className="config-item-description">
                  Consulta el manual de usuario con buscador e índice temático
                </span>
              </div>

              <ExternalLink
                size={18}
                className="config-item-arrow"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              className="config-item"
              onClick={() => setModalSoporte(true)}
            >
              <div
                className="config-item-icon config-item-icon--secondary"
                aria-hidden="true"
              >
                <LifeBuoy size={22} />
              </div>

              <div className="config-item-content">
                <span className="config-item-title">Soporte técnico</span>
                <span className="config-item-description">
                  Envía consultas o incidencias al equipo de Knowya
                </span>
              </div>

              <ChevronRight
                size={20}
                className="config-item-arrow"
                aria-hidden="true"
              />
            </button>
          </div>
        </section>

        <footer className="config-footer">
          <p className="config-brand">Knowya</p>
          <span>Versión 1.0 · Aplicación Web Progresiva</span>
        </footer>

        <FeedbackModal
          isOpen={modalSoporte}
          type="error"
          title="Soporte próximamente"
          message="El canal directo de consultas de soporte estará disponible en una próxima actualización. Mientras tanto, puedes resolver tus dudas en el Centro de ayuda."
          buttonText="Entendido"
          onClose={() => setModalSoporte(false)}
        />
      </div>
    </main>
  );
}

export default Config;