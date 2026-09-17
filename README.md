# STRYV Gym SaaS — Web Client

[![React 19](https://img.shields.io/badge/React-19.2.8-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2.2-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-4.3.3-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Axios](https://img.shields.io/badge/Axios-1.20.0-5A29E4?logo=axios&logoColor=white)](https://axios-http.com/)
[![Lucide Icons](https://img.shields.io/badge/Lucide_React-1.39.0-F56565)](https://lucide.dev/)

Cliente web oficial para la plataforma **STRYV**, un ecosistema SaaS multi-tenant de alto rendimiento diseñado para la administración integral de gimnasios, control de inventario y membresías, terminal de Punto de Venta (POS) táctil y validación de accesos en mostrador de alta velocidad (Check-in).

---

## 1. Arquitectura de Seguridad: Token Dividido (Split Token)

El cliente implementa la **Arquitectura de Token Dividido (Split Token Architecture)** para desacoplar el ciclo de vida de la sesión y erradicar por completo la superficie de exposición ante ataques de Scripting Entre Sitios (XSS).

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   SPLIT TOKEN EN EL CLIENTE                                      │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│   1. accessToken (15 min)  ──► Memoria RAM Volátil (JavaScript Closure + React AuthContext)      │
│                                (Inmune a exfiltración persistente mediante XSS)                  │
│                                                                                                  │
│   2. refreshToken (7 días) ──► Cookie First-Party Segura (HttpOnly, Secure, SameSite=Lax)        │
│                                (Administrada por el navegador, opaca para el código JS)          │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Principios Clave de Blindaje
* **Cero Persistencia de JWT en Storage:** Se eliminó cualquier llamada a `localStorage.setItem('token', ...)` o `sessionStorage`. Ni el token de acceso ni el de renovación quedan expuestos a lecturas desde la consola o scripts de terceros.
* **Closure en Memoria:** `memoryAccessToken` reside exclusivamente en el ámbito léxico de [`src/api/axios.js`](file:///c:/Users/ivanc/Downloads/Frontend%20Gym/frontend/src/api/axios.js) y en el estado reactivo de [`src/context/AuthContext.jsx`](file:///c:/Users/ivanc/Downloads/Frontend%20Gym/frontend/src/context/AuthContext.jsx).
* **Intercambio Seguro Cross-Domain:** Todas las peticiones salientes configuran `withCredentials: true`, permitiendo la transmisión automática y segura de la cookie de renovación entre `https://striv.site` y `https://api.striv.site`.

---

## 2. Mecanismo Anticolisión en Axios (Queue / Mutex Concurrency)

Para evitar condiciones de carrera (*race conditions*) y desconexiones accidentales cuando múltiples widgets o peticiones fallan simultáneamente al expirar el `accessToken` (a los 15 minutos de inactividad), el cliente implementa un patrón **Mutex / Queue** en el interceptor de Axios:

```mermaid
sequenceDiagram
    autonumber
    participant UI as Componentes React (POS / Dashboard)
    participant Axios as Interceptor Axios (src/api/axios.js)
    participant Queue as Cola de Espera (failedQueue)
    participant Backend as Backend API (/api/auth/refresh)

    Note over UI,Backend: Minuto 15:01 — Expiración natural del accessToken
    UI->>Axios: Petición A: GET /api/admin/dashboard
    UI->>Axios: Petición B: GET /api/recepcion/corte/resumen
    UI->>Axios: Petición C: GET /api/admin/planes

    Axios-->>Backend: Petición A recibe 401 Unauthorized
    Note over Axios: isRefreshing = false -> isRefreshing = true
    Axios->>Backend: Dispara POST /api/auth/refresh (con Cookie HttpOnly)

    Axios-->>Queue: Petición B recibe 401 -> Encola en failedQueue
    Axios-->>Queue: Petición C recibe 401 -> Encola en failedQueue

    Backend-->>Axios: 200 OK: { accessToken: "nuevo_jwt_15min" }
    Note over Axios: setMemoryToken(nuevoToken) + processQueue(null, nuevoToken)

    Queue->>Axios: Reintenta Petición B con nuevo token
    Queue->>Axios: Reintenta Petición C con nuevo token
    Axios->>Backend: Reintenta Petición A con nuevo token

    Backend-->>UI: Todas las peticiones responden 200 OK
    Note over UI: Sin parpadeos ni pérdidas en el carrito de ventas
```

### Garantías Técnicas del Interceptor
1. **Prevención de Bucles Infinitos:** La propiedad `originalRequest._retry = true` y el filtro `!url.includes('/auth/')` impiden que llamadas fallidas de autenticación vuelvan a ingresar a la cola.
2. **Drenado Garantizado:** `processQueue(error, token)` vacía y reinicia `failedQueue = []` tanto en respuestas exitosas como en rechazos, evitando fugas de memoria o promesas colgadas.
3. **Cierre de Sesión Controlado:** Si `/auth/refresh` falla (la cookie expiró o fue revocada), se rechazan las promesas encoladas, se purga la memoria y se redirige limpiamente a `/login?expired=true`.

---

## 3. Ciclo de Vida: Persistencia ante F5 y Arranque en Frío

Al recargar la página con **F5** o abrir una pestaña nueva, la memoria RAM de JavaScript se vacía. El cliente implementa un ciclo de hidratación transparente sin parpadeos (*flickering*):

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                               CICLO DE INICIALIZACIÓN DE SESIÓN                                  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│   1. Arranque en Frío  ──► AuthContext inicializa con cargando = true y token = null             │
│                                                                                                  │
│   2. ProtectedRoute    ──► Detecta cargando === true y renderiza SplashScreen ("Verificando...") │
│                            (Bloquea redirecciones prematuras hacia /login)                       │
│                                                                                                  │
│   3. useEffect Montaje ──► Emite POST /api/auth/refresh con la cookie HttpOnly                    │
│                            ├── 200 OK: Hidrata token en RAM, guarda perfil y cargando = false   │
│                            └── 401 Error: Limpia estados locales y cargando = false              │
│                                                                                                  │
│   4. Resolución UI     ──► ProtectedRoute renderiza la vista solicitada o redirige a /login     │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Control de Acceso por Roles (RBAC) y Anti-Tampering

El componente [`src/components/common/ProtectedRoute.jsx`](file:///c:/Users/ivanc/Downloads/Frontend%20Gym/frontend/src/components/common/ProtectedRoute.jsx) administra la navegación por roles y la integridad de las rutas cliente:

| Rol | Rutas Autorizadas | Redirección Predeterminada |
| :--- | :--- | :--- |
| **`superadmin`** | `/superadmin/*` | `/superadmin` |
| **`admin`** | `/admin/*`, `/recepcion/*` | `/admin/dashboard` |
| **`recepcion`** | `/recepcion/*` | `/recepcion` |
| **Público** | `/login`, `/activar-cuenta`, `/olvido-password`, `/restablecer-password`, `/socio/:token_qr` | `/login` |

### Inmunidad ante Manipulación en DevTools
* Si un usuario modifica manualmente `localStorage.setItem('usuario', JSON.stringify({ rol: 'superadmin' }))`, el efecto de montaje inicial (`verificarSesionInicial`) sobrescribe inmediatamente el estado en memoria con el objeto de usuario auténtico validado por el backend (`data.user`), anulando cualquier intento de escalamiento de privilegios visual.
* Las peticiones a la API validan estrictamente las declaraciones del token firmado en el servidor (`req.user.rol`), respondiendo `403 Forbidden` ante cualquier intento no autorizado.

---

## 5. Resiliencia Operativa y Experiencia en Mostrador (UX)

### A. Suspensión SaaS y Bloqueo Perimetral (HTTP 403)
* Cuando el SuperAdmin suspende un gimnasio o la suscripción expira, el backend emite `HTTP 403` con la propiedad `fecha_corte`.
* El interceptor de Axios almacena la fecha en `sessionStorage` y transfiere el flujo a [`/suscripcion-vencida`](file:///c:/Users/ivanc/Downloads/Frontend%20Gym/frontend/src/pages/SuscripcionVencida.jsx).
* La vista informa al usuario la fecha de corte exacta y provee botones de contacto directo a soporte vía WhatsApp y correo corporativo.

### B. Desacoplamiento de Rutas Públicas (`publicApi`)
* La consulta del carnet digital móvil ([`src/api/socio.api.js`](file:///c:/Users/ivanc/Downloads/Frontend%20Gym/frontend/src/api/socio.api.js)) consume una instancia aislada `publicApi`.
* No inyecta cabeceras `Authorization` ni activa colas de renovación en caso de error, permitiendo a los socios visualizar su credencial QR en `/socio/:token_qr` sin interferir con las sesiones del personal administrativo.

### C. Prevención de Fugas de Memoria en Terminal POS
* **Temporizadores de Semáforo:** Los componentes [`CheckInPermitido.jsx`](file:///c:/Users/ivanc/Downloads/Frontend%20Gym/frontend/src/components/recepcion/checkin/CheckInPermitido.jsx) y [`CheckInVencido.jsx`](file:///c:/Users/ivanc/Downloads/Frontend%20Gym/frontend/src/components/recepcion/checkin/CheckInVencido.jsx) limpian sus temporizadores (`clearTimeout`) al desmontarse o pausarse por apertura de modales, evitando ejecuciones superpuestas durante ráfagas de escaneo.
* **Cámara WebRTC:** [`ScannerCamaraModal.jsx`](file:///c:/Users/ivanc/Downloads/Frontend%20Gym/frontend/src/components/recepcion/checkin/ScannerCamaraModal.jsx) detiene las pistas de video del hardware y destruye el lienzo de escaneo al cerrarse, liberando la cámara web para otras aplicaciones.

---

## 6. Estructura del Proyecto

```
frontend/
├── public/
│   ├── _redirects                  # Reglas SPA para Cloudflare Pages, Netlify y Render
│   ├── favicon.svg                 # Isotipo de la plataforma
│   └── icons.svg                   # Sprite vectorial
├── src/
│   ├── api/                        # Capa de transporte y servicios HTTP
│   │   ├── axios.js                # Instancias (api, publicApi), closure de token y cola de refresh
│   │   ├── admin.api.js            # Servicios de administración (Dashboard, Planes, Inventario, Cortes)
│   │   ├── recepcion.api.js        # Servicios de mostrador, cobros, check-in y arqueo
│   │   ├── socio.api.js            # Consulta pública de carnet digital (publicApi)
│   │   └── superadmin.api.js       # Servicios de gestión global de gimnasios
│   ├── components/                 # Componentes clasificados por dominio
│   │   ├── admin/                  # Tablas, métricas y modales administrativos
│   │   ├── auth/                   # Layouts y badges de autenticación
│   │   ├── common/                 # ProtectedRoute (con Splash Screen) y ErrorBoundary
│   │   ├── public/                 # Carnet QR, badges de membresía y botón PWA
│   │   ├── recepcion/              # Componentes del mostrador POS, semáforo y modales de venta
│   │   └── superadmin/             # Tablas y modales del SuperAdmin
│   ├── context/                    # Estado global React
│   │   └── AuthContext.jsx         # Proveedor de autenticación, login, logout y refresh inicial
│   ├── layouts/                    # Plantillas estructurales
│   │   └── AdminLayout.jsx         # Sidebar y contenedor para /admin
│   ├── pages/                      # Páginas y vistas principales
│   │   ├── admin/                  # DashboardGerencial, Planes, Inventario, Socios, Cortes
│   │   ├── dashboards/             # Envoltorios de acceso por rol
│   │   ├── public/                 # CarnetDigital.jsx
│   │   ├── recepcion/              # MostradorPOS.jsx
│   │   ├── superadmin/             # DirectorioGimnasios.jsx
│   │   ├── ActivateAccount.jsx     # Activación con contraseña por token
│   │   ├── ForgotPassword.jsx      # Solicitud anti-enumeración de recuperación
│   │   ├── Login.jsx               # Inicio de sesión seguro
│   │   ├── ResetPassword.jsx       # Restablecimiento de credenciales
│   │   └── SuscripcionVencida.jsx  # Bloqueo perimetral SaaS
│   ├── App.jsx                     # Enrutamiento declarativo y Toaster
│   ├── index.css                   # Tailwind CSS v4 y fuentes
│   └── main.jsx                    # Punto de entrada de la aplicación
├── .env.example                    # Plantilla de variables de entorno
├── package.json                    # Dependencias y scripts de compilación
├── vercel.json                     # Reglas de reescritura SPA para Vercel
└── vite.config.js                  # Configuración de Vite, plugins y drop de consola en build
```

---

## 7. Configuración, Variables de Entorno y Despliegue

### Variables de Entorno (`.env`)

Crea un archivo `.env` en la raíz del frontend tomando como base `.env.example`:

```env
# ==============================================================================
# STRYV FRONTEND — VARIABLES DE ENTORNO
# ==============================================================================
# URL base de la API Backend (sin barra final)
# Local: http://localhost:4000/api
# Producción: https://api.striv.site/api
VITE_API_URL=https://api.striv.site/api
```

> [!IMPORTANT]
> **Dominio y Cookies Cross-Site:**  
> Para que las cookies `HttpOnly` se transmitan en producción, el backend debe emitir `refreshToken` con `Domain=.striv.site` o compartir el mismo dominio base que el cliente web (`https://striv.site`).

---

## 8. Comandos de Desarrollo y Compilación

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo local (http://localhost:5173)
npm run dev

# 3. Validar código y estilos con linter estático
npm run lint

# 4. Compilar bundle optimizado para producción en /dist
npm run build

# 5. Previsualizar localmente la compilación de producción
npm run preview
```

---

**STRYV SaaS Platform** — Diseñado con los más altos estándares de rendimiento, seguridad de sesión y resiliencia para la industria fitness.
