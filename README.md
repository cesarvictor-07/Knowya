# Knowya

Aplicación Web Progresiva (PWA) para conectar personas con intereses afines, gestionar coincidencias y mantener conversaciones en tiempo real.

## Tecnologías

* **Frontend:** React 19, React Router 7, Vite 8, Lucide React, CSS modular (Modo Claro/Oscuro).
* **PWA y Ayuda:** Service Worker nativo con soporte offline, `manifest.json` y documentación HTML generada con HelpNDoc.
* **Backend y Base de Datos:** Spring Boot, Spring Security + JWT, JPA/Hibernate y MariaDB.

## Requisitos previos

* Node.js (v18 o superior) y npm.
* Backend de Knowya desplegado y en ejecución (ver apartado siguiente).

## Backend y Base de Datos

La API REST, la configuración de seguridad JWT y el modelo entidad-relación en **MariaDB** se encuentran en el repositorio oficial del servidor:

* **Repositorio Backend:** [Enlace al repositorio Backend en GitHub](https://github.com/cesarvictor-07/Knowya-ORM-API)
* **Guía de despliegue y BD:** Consulta el archivo `documentation/Manual de instalación - Knowya.pdf` dentro de dicho repositorio para configurar la base de datos `knowya`, la variable de entorno (`JWT_SECRET`) y arrancar el servidor en `http://localhost:8080`.

## Instalación y ejecución del Frontend

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/cesarvictor-07/Knowya
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz del proyecto indicando la URL de la API:
   ```env
   VITE_API_URL=http://localhost:8080/api
   ```

4. **Ejecutar en modo desarrollo:**
   ```bash
   npm run dev
   ```
   Disponible en `http://localhost:5173`.

5. **Compilar y probar en modo producción (PWA / Offline):**
   ```bash
   npm run build
   npm run preview
   ```
   Disponible en `http://localhost:4173` con el Service Worker activo.

## Estructura del proyecto

```text
├── public/
│   ├── help/            # Manual de ayuda HTML generado con HelpNDoc
│   ├── icons/           # Iconos PWA (192x192, 512x512, maskable)
│   ├── manifest.json    # Configuración de aplicación instalable
│   ├── offline.html     # Respaldo sin conexión
│   └── sw.js            # Service Worker
└── src/
    ├── components/      # Header, SearchBar, PeopleCard, MatchManager, ThemeSwitch...
    ├── context/         # Gestión de tema claro/oscuro (ThemeContext)
    ├── pages/           # Home, LogIn, Register, People, Chats, Chat, Profile, Config, NotFound
    ├── services/        # Clientes HTTP para autenticación, usuarios, matches y mensajería
    └── styles/          # Hojas de estilo modulares con variables CSS
```