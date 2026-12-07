import { useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback, useRef } from "react";
import { Camera, Trash2, UserRound } from "lucide-react";
import FeedbackModal from "../components/FeedbackModal";
import Header from "../components/Header";
import {
    obtenerUsuario,
    cerrarSesion,
    actualizarUsuario,
    eliminarUsuario,
    subirAvatar,
    eliminarAvatar,
    obtenerUrlAvatar,
} from "../services/authService";
import {
    obtenerInteraccionesEnviadas,
    retirarInteres,
} from "../services/peopleService";
import "../styles/profile.css";
import ThemeSwitch from "../components/ThemeSwitch";

const MAX_AVATAR_BYTES = 25 * 1024 * 1024; // 25 MB
const TIPOS_IMAGEN_PERMITIDOS = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
];

async function optimizarImagen(archivo) {
    if (archivo.type === "image/gif" || archivo.size <= 1024 * 1024) {
        return archivo;
    }

    return new Promise((resolve) => {
        const img = new Image();
        const urlTemporal = URL.createObjectURL(archivo);

        img.onload = () => {
            URL.revokeObjectURL(urlTemporal);

            const maxDimension = 800;
            let { width, height } = img;

            if (width > maxDimension || height > maxDimension) {
                if (width > height) {
                    height = Math.round((height * maxDimension) / width);
                    width = maxDimension;
                } else {
                    width = Math.round((width * maxDimension) / height);
                    height = maxDimension;
                }
            }

            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext("2d");
            if (!ctx) {
                resolve(archivo);
                return;
            }

            ctx.drawImage(img, 0, 0, width, height);

            canvas.toBlob(
                (blob) => {
                    if (!blob) {
                        resolve(archivo);
                        return;
                    }
                    const nombreBase = archivo.name.replace(/\.[^/.]+$/, "");
                    resolve(
                        new File([blob], `${nombreBase}.webp`, {
                            type: "image/webp",
                        })
                    );
                },
                "image/webp",
                0.85
            );
        };

        img.onerror = () => {
            URL.revokeObjectURL(urlTemporal);
            resolve(archivo);
        };

        img.src = urlTemporal;
    });
}

function Profile() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [usuario, setUsuario] = useState(() => obtenerUsuario());

    const [formData, setFormData] = useState({
        userName: usuario?.userName || "",
        email: usuario?.email || "",
        descripcion: usuario?.descripcion || "",
    });

    const [editando, setEditando] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [subiendoAvatar, setSubiendoAvatar] = useState(false);
    const [eliminando, setEliminando] = useState(false);
    const [retirandoId, setRetirandoId] = useState(null);

    const [previewAvatar, setPreviewAvatar] = useState(null);
    const [errorImagen, setErrorImagen] = useState(false);

    const [interacciones, setInteracciones] = useState([]);
    const [cargandoInteracciones, setCargandoInteracciones] = useState(true);
    const [errorInteracciones, setErrorInteracciones] = useState("");

    const [confirmacion, setConfirmacion] = useState(null);
    const [modal, setModal] = useState(null);

    const cargarInteracciones = useCallback(async () => {
        setCargandoInteracciones(true);
        setErrorInteracciones("");

        try {
            const datos = await obtenerInteraccionesEnviadas();
            setInteracciones(datos);
        } catch (error) {
            setErrorInteracciones(error.message);
        } finally {
            setCargandoInteracciones(false);
        }
    }, []);

    useEffect(() => {
        cargarInteracciones();
    }, [cargarInteracciones]);

    useEffect(() => {
        setErrorImagen(false);
    }, [usuario?.avatar, previewAvatar]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((datosAnteriores) => ({
            ...datosAnteriores,
            [name]: value,
        }));
    };

    const mostrarModal = (type, title, message, onClose = null) => {
        setModal({ type, title, message, onClose });
    };

    const handleModalClose = () => {
        const accion = modal?.onClose;
        setModal(null);
        accion?.();
    };

    const handleSeleccionarAvatar = () => {
        if (subiendoAvatar || guardando || eliminando) return;
        fileInputRef.current?.click();
    };

    const handleAvatarChange = async (e) => {
        const archivo = e.target.files?.[0];
        e.target.value = "";

        if (!archivo) return;

        if (!TIPOS_IMAGEN_PERMITIDOS.includes(archivo.type)) {
            mostrarModal(
                "error",
                "Formato no válido",
                "Selecciona una imagen en formato JPG, PNG, WEBP o GIF."
            );
            return;
        }

        if (archivo.size > MAX_AVATAR_BYTES) {
            mostrarModal(
                "error",
                "Archivo demasiado grande",
                "La imagen seleccionada supera el tamaño máximo permitido de 25 MB."
            );
            return;
        }

        const urlPreview = URL.createObjectURL(archivo);
        setPreviewAvatar(urlPreview);
        setSubiendoAvatar(true);

        try {
            const archivoOptimizado = await optimizarImagen(archivo);
            const usuarioActualizado = await subirAvatar(archivoOptimizado);

            setUsuario(usuarioActualizado);
            mostrarModal(
                "success",
                "Avatar actualizado",
                "Tu foto de perfil se ha guardado correctamente."
            );
        } catch (error) {
            mostrarModal(
                "error",
                "No se pudo subir el avatar",
                error.message
            );
        } finally {
            URL.revokeObjectURL(urlPreview);
            setPreviewAvatar(null);
            setSubiendoAvatar(false);
        }
    };

    const solicitarEliminarAvatar = () => {
        setConfirmacion({ tipo: "eliminarAvatar" });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setGuardando(true);

        try {
            const usuarioActualizado = await actualizarUsuario(formData);

            setUsuario(usuarioActualizado);
            setFormData({
                userName: usuarioActualizado.userName || "",
                email: usuarioActualizado.email || "",
                descripcion: usuarioActualizado.descripcion || "",
            });

            setEditando(false);

            mostrarModal(
                "success",
                "Perfil actualizado",
                "Tus datos se han actualizado correctamente."
            );
        } catch (error) {
            mostrarModal(
                "error",
                "No se pudo actualizar el perfil",
                error.message
            );
        } finally {
            setGuardando(false);
        }
    };

    const handleLogout = () => {
        cerrarSesion();

        mostrarModal(
            "success",
            "Cierre de sesión correcto",
            "Has cerrado sesión correctamente.",
            () => navigate("/", { replace: true })
        );
    };

    const solicitarEliminarCuenta = () => {
        setConfirmacion({ tipo: "eliminar", paso: 1 });
    };

    const solicitarRetirarInteres = (interaccion) => {
        setConfirmacion({
            tipo: "retirar",
            idDestino: interaccion.idUsuario,
            nombreUsuario: interaccion.nombreUsuario,
        });
    };

    const cancelarConfirmacion = () => {
        setConfirmacion(null);
    };

    const confirmarAccion = async () => {
        if (!confirmacion) return;

        if (confirmacion.tipo === "eliminarAvatar") {
            setConfirmacion(null);
            setSubiendoAvatar(true);

            try {
                const usuarioActualizado = await eliminarAvatar();
                setUsuario(usuarioActualizado);
                mostrarModal(
                    "success",
                    "Avatar eliminado",
                    "Se ha restablecido tu avatar por defecto."
                );
            } catch (error) {
                mostrarModal(
                    "error",
                    "No se pudo eliminar el avatar",
                    error.message
                );
            } finally {
                setSubiendoAvatar(false);
            }

            return;
        }

        if (confirmacion.tipo === "eliminar" && confirmacion.paso === 1) {
            setConfirmacion({ tipo: "eliminar", paso: 2 });
            return;
        }

        if (confirmacion.tipo === "eliminar") {
            setConfirmacion(null);
            setEliminando(true);

            try {
                await eliminarUsuario();

                mostrarModal(
                    "success",
                    "Cuenta eliminada",
                    "Tu cuenta y sus datos asociados se han eliminado correctamente.",
                    () => navigate("/", { replace: true })
                );
            } catch (error) {
                mostrarModal(
                    "error",
                    "No se pudo eliminar la cuenta",
                    error.message
                );
            } finally {
                setEliminando(false);
            }

            return;
        }

        if (confirmacion.tipo === "retirar") {
            const { idDestino, nombreUsuario } = confirmacion;

            setConfirmacion(null);
            setRetirandoId(idDestino);

            try {
                await retirarInteres(idDestino);

                setInteracciones((anteriores) =>
                    anteriores.map((interaccion) =>
                        interaccion.idUsuario === idDestino
                            ? { ...interaccion, estado: "RETIRADA" }
                            : interaccion
                    )
                );

                mostrarModal(
                    "success",
                    "Interés retirado",
                    `Has retirado tu interés en ${nombreUsuario}.`
                );
            } catch (error) {
                mostrarModal(
                    "error",
                    "No se pudo retirar el interés",
                    error.message
                );
            } finally {
                setRetirandoId(null);
            }
        }
    };

    const formatearFecha = (fecha) => {
        if (!fecha) return "Fecha no disponible";

        const fechaValida = new Date(fecha);

        if (Number.isNaN(fechaValida.getTime())) {
            return "Fecha no disponible";
        }

        return fechaValida.toLocaleString("es-ES", {
            dateStyle: "medium",
            timeStyle: "short",
        });
    };

    const obtenerContenidoConfirmacion = () => {
        if (confirmacion?.tipo === "eliminarAvatar") {
            return {
                titulo: "¿Eliminar foto de perfil?",
                mensaje:
                    "Se eliminará tu imagen actual y volverás a mostrar el avatar por defecto.",
                boton: "Sí, eliminar avatar",
            };
        }

        if (confirmacion?.tipo === "eliminar" && confirmacion.paso === 1) {
            return {
                titulo: "¿Eliminar tu cuenta?",
                mensaje:
                    "Si continúas, iniciarás el proceso de eliminación de tu cuenta. Se borrarán tus datos personales y la información asociada.",
                boton: "Continuar",
            };
        }

        if (confirmacion?.tipo === "eliminar" && confirmacion.paso === 2) {
            return {
                titulo: "Confirmación definitiva",
                mensaje:
                    "Esta acción es irreversible. También se eliminarán tus interacciones, chats, mensajes y consultas de soporte. ¿Quieres eliminar definitivamente tu cuenta?",
                boton: "Sí, eliminar mi cuenta",
            };
        }

        if (confirmacion?.tipo === "retirar") {
            return {
                titulo: "Retirar interés",
                mensaje:
                    `¿Seguro que quieres retirar tu interés en ${confirmacion.nombreUsuario}?`,
                boton: "Sí, retirar interés",
            };
        }

        return null;
    };

    const contenidoConfirmacion = obtenerContenidoConfirmacion();
    const avatarActualUrl = previewAvatar || obtenerUrlAvatar(usuario?.avatar);
    const accionEnCurso = guardando || eliminando || subiendoAvatar || retirandoId !== null;

    return (
        <main className="profile-page">
            <div className="profile-container">
                <Header />

                <h1 className="profile-title">Perfil</h1>

                <section className="profile-content">

                    <div className="profile-avatar-section">
                        <div className="profile-avatar-wrapper">
                            {avatarActualUrl && !errorImagen ? (
                                <img
                                    src={avatarActualUrl}
                                    alt={`Avatar de ${usuario?.userName || "usuario"}`}
                                    className="profile-avatar-img"
                                    onError={() => setErrorImagen(true)}
                                />
                            ) : (
                                <div className="profile-avatar-placeholder">
                                    <UserRound aria-hidden="true" />
                                </div>
                            )}
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="profile-avatar-input"
                            onChange={handleAvatarChange}
                            aria-label="Seleccionar imagen de perfil"
                        />

                        <div className="profile-avatar-actions">
                            <button
                                type="button"
                                className="profile-button profile-button--inline"
                                onClick={handleSeleccionarAvatar}
                                disabled={accionEnCurso}
                            >
                                <Camera size={16} aria-hidden="true" />
                                {subiendoAvatar
                                    ? "Subiendo avatar..."
                                    : usuario?.avatar
                                        ? "Cambiar avatar"
                                        : "Subir avatar"}
                            </button>

                            {usuario?.avatar && (
                                <button
                                    type="button"
                                    className="profile-button profile-button--danger profile-button--inline"
                                    onClick={solicitarEliminarAvatar}
                                    disabled={accionEnCurso}
                                >
                                    <Trash2 size={16} aria-hidden="true" />
                                    Quitar
                                </button>
                            )}
                        </div>

                        <small className="profile-avatar-hint">
                            JPG, PNG, WEBP o GIF (máx. 25 MB)
                        </small>
                    </div>

                    {editando ? (
                        <form className="profile-form" onSubmit={handleUpdate}>
                            <div className="profile-field">
                                <label htmlFor="userName">Nombre de usuario</label>
                                <input
                                    id="userName"
                                    name="userName"
                                    type="text"
                                    value={formData.userName}
                                    onChange={handleChange}
                                    minLength={3}
                                    maxLength={60}
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="email">Correo electrónico</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    maxLength={80}
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="descripcion">Descripción</label>
                                <textarea
                                    id="descripcion"
                                    name="descripcion"
                                    value={formData.descripcion}
                                    onChange={handleChange}
                                    maxLength={255}
                                    rows={4}
                                    placeholder="Cuéntales algo sobre ti..."
                                />
                                <small>{formData.descripcion.length}/255 caracteres</small>
                            </div>

                            <button
                                type="submit"
                                className="profile-button"
                                disabled={accionEnCurso}
                            >
                                {guardando ? "Guardando..." : "Guardar cambios"}
                            </button>

                            <button
                                type="button"
                                className="profile-button profile-button--secondary"
                                onClick={() => {
                                    setFormData({
                                        userName: usuario?.userName || "",
                                        email: usuario?.email || "",
                                        descripcion: usuario?.descripcion || "",
                                    });
                                    setEditando(false);
                                }}
                                disabled={accionEnCurso}
                            >
                                Cancelar
                            </button>
                        </form>
                    ) : (
                        <>
                            <div className="profile-data">
                                <div className="profile-field">
                                    <span>Nombre de usuario</span>
                                    <p>{usuario?.userName || usuario?.username || "No disponible"}</p>
                                </div>

                                <div className="profile-field">
                                    <span>Correo electrónico</span>
                                    <p>{usuario?.email || "No disponible"}</p>
                                </div>

                                <div className="profile-field">
                                    <span>Descripción</span>
                                    <p>{usuario?.descripcion || "Todavía no has añadido una descripción."}</p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="profile-button"
                                onClick={() => setEditando(true)}
                                disabled={accionEnCurso}
                            >
                                Editar perfil
                            </button>
                        </>
                    )}

                    <details className="profile-interactions">
                        <summary>Mis intereses ({interacciones.length})</summary>

                        {cargandoInteracciones ? (
                            <p className="profile-interactions-message">
                                Cargando tus intereses...
                            </p>
                        ) : errorInteracciones ? (
                            <div className="profile-interactions-message">
                                <p>{errorInteracciones}</p>
                                <button
                                    type="button"
                                    className="profile-button profile-button--secondary"
                                    onClick={cargarInteracciones}
                                >
                                    Reintentar
                                </button>
                            </div>
                        ) : interacciones.length === 0 ? (
                            <p className="profile-interactions-message">
                                Todavía no has mostrado interés en ninguna persona.
                            </p>
                        ) : (
                            <div className="profile-interactions-list">
                                {interacciones.map((interaccion) => (
                                    <article
                                        className="profile-interaction"
                                        key={interaccion.idInteraccion}
                                    >
                                        <div className="profile-interaction-data">
                                            <strong>{interaccion.nombreUsuario}</strong>
                                            <span>
                                                Fecha: {formatearFecha(interaccion.fechaInteraccion)}
                                            </span>
                                            <span>
                                                Estado: {interaccion.estado}
                                            </span>
                                        </div>

                                        {interaccion.estado === "ACTIVA" && (
                                            <button
                                                type="button"
                                                className="profile-button profile-button--danger"
                                                onClick={() => solicitarRetirarInteres(interaccion)}
                                                disabled={accionEnCurso}
                                            >
                                                {retirandoId === interaccion.idUsuario
                                                    ? "Retirando..."
                                                    : "Retirar interés"}
                                            </button>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}
                    </details>

                    {contenidoConfirmacion && (
                        <div
                            className="profile-confirmation"
                            role="alertdialog"
                            aria-modal="true"
                            aria-labelledby="profile-confirmation-title"
                            aria-describedby="profile-confirmation-message"
                        >
                            <h3 id="profile-confirmation-title">
                                {contenidoConfirmacion.titulo}
                            </h3>

                            <p id="profile-confirmation-message">
                                {contenidoConfirmacion.mensaje}
                            </p>

                            <div className="profile-confirmation-actions">
                                <button
                                    type="button"
                                    className="profile-button profile-button--secondary"
                                    onClick={cancelarConfirmacion}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    className={`profile-button ${confirmacion.tipo === "eliminar" ||
                                        confirmacion.tipo === "retirar" ||
                                        confirmacion.tipo === "eliminarAvatar"
                                        ? "profile-button--danger"
                                        : ""
                                        }`}
                                    onClick={confirmarAccion}
                                    disabled={accionEnCurso}
                                >
                                    {contenidoConfirmacion.boton}
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="profile-account-actions">
                        <button
                            type="button"
                            className="profile-button"
                            onClick={handleLogout}
                            disabled={accionEnCurso}
                        >
                            Cerrar sesión
                        </button>

                        <button
                            type="button"
                            className="profile-button profile-button--danger"
                            onClick={solicitarEliminarCuenta}
                            disabled={accionEnCurso}
                        >
                            {eliminando ? "Eliminando cuenta..." : "Eliminar cuenta"}
                        </button>
                    </div>

                    <div className="profile-theme-switch">
                        <ThemeSwitch />
                    </div>
                </section>

                <footer className="profile-footer">
                    <p className="profile-brand">Knowya</p>
                </footer>

                <FeedbackModal
                    isOpen={Boolean(modal)}
                    type={modal?.type || "success"}
                    title={modal?.title || ""}
                    message={modal?.message || ""}
                    buttonText="Entendido"
                    onClose={handleModalClose}
                />
            </div>
        </main>
    );
}

export default Profile;