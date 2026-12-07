# Proyecto Final Programación Web: Muro Interactivo

**Instituto Tecnológico de Las Américas (ITLA)**  
**Asignatura:** Programación Web  
**Docente:** Raydelto Hernández Perera  
**Estudiante:** Sebastian Peguero  
**Matrícula:** 20251172  
**Opción Seleccionada:** Opción 1 — Muro Interactivo (React + ES6 + Firebase)

---

## 📌 Descripción del Proyecto

Sistema web de **Muro Interactivo Comunitario** desarrollado con **JavaScript (ES6+)**, **React 18** y **Google Firebase** (**Firebase Authentication** y **Cloud Firestore**) como plataforma de backend en la nube en tiempo real.

Cumple íntegramente con las cuatro funcionalidades requeridas en el mandato oficial y extiende la experiencia con **carga, optimización y visualización ampliada (Lightbox) de fotografías** en las publicaciones:

1. **Ver todas las publicaciones sin autenticación:** Cualquier visitante puede explorar el muro en tiempo real (`onSnapshot`) sin necesidad de iniciar sesión, incluyendo textos, fotografías adjuntas, etiquetas temáticas y reacciones.
2. **Crear una cuenta de usuario (`usuario`, `clave`, `nombre`, `apellido`):** Registro seguro respaldado por Firebase Authentication y almacenamiento estructurado del perfil (`usuario`, `nombre`, `apellido`, `uid`) con validación de unicidad de `@usuario` en Cloud Firestore.
3. **Iniciar sesión:** Acceso mediante `usuario` y `clave` (tanto desde modal rápido como desde la vista dedicada de acceso), persistencia automática de sesión y control para mostrar u ocultar la clave.
4. **Publicar nuevos posts y fotografías (solo usuarios autenticados):** Compositor exclusivo para sesiones verificadas con selector de categoría, subida de fotografías (mediante botón o *drag & drop*), compresión inteligente en cliente (HTML5 Canvas WebP/JPEG) y previsualización instantánea antes de publicar.

---

## 📸 Evidencias Reales de Funcionamiento

### 1. Muro Público en Tiempo Real (Sin Autenticación + Visualización de Fotografías)
![Muro Público sin Autenticación](screenshots/muro-publico.png)

---

### 2. Sesión Autenticada y Compositor con Subida de Fotografías
![Muro Autenticado con Compositor y Subida de Foto](screenshots/muro-autenticado.png)

---

### 3. Pantalla de Inicio de Sesión (`usuario` y `clave`)
![Iniciar Sesión en Muro Interactivo](screenshots/iniciar-sesion.png)

---

### 4. Pantalla de Creación de Cuenta (`nombre`, `apellido`, `usuario` y `clave`)
![Crear Cuenta en Muro Interactivo](screenshots/crear-cuenta.png)

---

## 🏛️ Arquitectura y Principios de Ingeniería (SOLID, DRY, KISS)

```text
Proyecto-Final-PWeb/
├── index.html                      # Script modular con atributo defer en <head> y hoja css/
├── package.json
├── vite.config.js                  # Code-splitting limpio (react / firebase / app)
├── .env.example                    # Plantilla de variables de entorno VITE_FIREBASE_*
├── firestore.rules                 # Reglas de seguridad para lectura pública y escritura autenticada
├── README.md
├── screenshots/                    # Evidencias PNG alojadas en el repositorio
│   ├── muro-publico.png
│   ├── muro-autenticado.png
│   ├── iniciar-sesion.png
│   └── crear-cuenta.png
└── src/
    ├── main.jsx
    ├── App.jsx                     # Orquestador principal de vistas y estado global ligero
    ├── css/
    │   └── styles.css              # Sistema de diseño ITLA Editorial Press desacoplado en css/
    ├── config/
    │   └── firebaseConfig.js       # Configuración e inicialización modular de Firebase SDK
    ├── services/                   # Capa de Servicios (Single Responsibility & Dependency Inversion)
    │   ├── authService.js          # Registro, login por usuario/clave, cierre y escucha de sesión
    │   ├── postService.js          # Suscripción Firestore en vivo, creación de posts y likes
    │   └── imageService.js         # Validación y compresión de fotografías vía HTML5 Canvas
    ├── hooks/                      # Custom Hooks reactivos
    │   ├── useAuth.js
    │   └── usePosts.js
    ├── utils/                      # Utilidades puras sin efectos secundarios (DRY & KISS)
    │   ├── dateFormatter.js
    │   └── validators.js
    └── components/                 # Componentes UI modulares
        ├── auth/
        │   ├── AuthCard.jsx        # Núcleo reutilizable de login/registro (DRY)
        │   ├── AuthModal.jsx       # Modal de acceso rápido sobre el muro
        │   └── AuthView.jsx        # Página dedicada de acceso
        ├── common/
        │   ├── Avatar.jsx
        │   ├── ImageLightbox.jsx   # Visor modal para ampliar fotografías publicadas
        │   └── Toast.jsx
        ├── layout/
        │   ├── Navbar.jsx
        │   └── Sidebar.jsx
        └── posts/
            ├── GuestBanner.jsx
            ├── PostCard.jsx
            ├── PostComposer.jsx
            └── PostFeed.jsx
```

### Aplicación de Principios:
- **SRP (*Single Responsibility Principle*):** Cada capa tiene una única razón de cambio: `services/` encapsula Firebase y el procesamiento de imágenes; `hooks/` administra el ciclo de vida en React; `components/` se limita a la presentación e interacción del usuario.
- **DIP (*Dependency Inversion Principle*):** Ningún componente visual importa ni invoca funciones del SDK de Firebase directamente; interactúan exclusivamente mediante hooks y contratos de servicio.
- **DRY (*Don't Repeat Yourself*):** `<AuthCard />` centraliza los formularios y validaciones tanto para el modal superpuesto como para la vista completa de acceso; las validaciones y el formateo temporal viven en `utils/`.
- **KISS (*Keep It Simple, Stupid*):** Flujo unidireccional directo con React Hooks nativos, sin librerías redundantes de estado ni dependencias innecesarias.

---

## 🔥 Modelo de Datos en Firebase

### 1. Firebase Authentication + Colección `users` y `usernames`
- **Autenticación segura:** La clave nunca se almacena en texto plano en documentos públicos; Firebase Authentication gestiona el hash criptográfico asociando cada `usuario` único.
- **Documento `users/{uid}`:**
  ```json
  {
    "uid": "uid_usuario_registrado",
    "usuario": "speguero",
    "nombre": "Sebastian",
    "apellido": "Peguero",
    "createdAt": "Timestamp"
  }
  ```

### 2. Colección `posts/{postId}`
- **Lectura pública abierta** ordenada cronológicamente de forma descendente (`createdAtMs`) y sincronizada en tiempo real:
  ```json
  {
    "authorUid": "uid_usuario_registrado",
    "authorUsername": "speguero",
    "authorNombre": "Sebastian",
    "authorApellido": "Peguero",
    "content": "Presentando el Muro Interactivo para el Proyecto Final...",
    "category": "Proyecto Final",
    "imageUrl": "data:image/webp;base64,...",
    "imageWidth": 960,
    "imageHeight": 540,
    "likesCount": 12,
    "likedBy": [],
    "createdAt": "Timestamp",
    "createdAtMs": 1796666915000
  }
  ```

---

## 💻 Instalación y Ejecución Local

### Requisitos
- **Node.js** 18 o superior
- **Git**

### Pasos
1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/SebasPeguero/Proyecto-Final-PWeb.git
   cd Proyecto-Final-PWeb
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno de Firebase:**
   Copiar `.env.example` como `.env` en la raíz del proyecto y completar los valores del proyecto de Firebase (`VITE_FIREBASE_*`).

4. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   Abrir en el navegador: [http://localhost:5173](http://localhost:5173)

5. **Generar compilación de producción:**
   ```bash
   npm run build
   ```
