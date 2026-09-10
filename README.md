# STRYV Frontend — Single Page Application (SPA) & Terminal POS

Cliente web oficial para la plataforma **STRYV**, un sistema SaaS multi-tenant de alto rendimiento diseñado para la gestión integral de gimnasios, administración de membresías, control de inventario, terminal de Punto de Venta (POS) y validación de accesos de alta velocidad (Check-in) en mostrador.

---

## 1. Descripción General del Proyecto

**STRYV Frontend** es una aplicación de una sola página (SPA) construida con **React 19** y **Vite 8**, orientada a ofrecer una experiencia ultrarrápida, fluida y resiliente para tres perfiles de usuario diferenciados:

1. **Super Administrador de la Plataforma:** Gestión global de gimnasios clientes, monitoreo de métricas SaaS, extensiones de suscripción y kill-switch perimetral.
2. **Administrador de Gimnasio (Dueño / Gerente):** Panel de control gerencial en tiempo real, catálogo de planes, inventario de productos, equipo de recepcionistas, padrón de socios y auditoría de cortes de caja.
3. **Recepcionista / Operador de Mostrador:** Terminal POS táctil optimizada para pantallas táctiles y lectores de código de barras/QR USB HID, registro rápido de socios, cobro de visitas, ventas de mostrador en 1 clic y arqueo de turnos.
4. **Socio (Público / Mobile-First):** Carnet digital responsivo con código QR dinámico de alta resolución para acceso al gimnasio sin necesidad de instalar aplicaciones nativas.

---

## 2. Stack Tecnológico

| Capa / Componente | Tecnología | Versión | Descripción y Justificación |
| :--- | :--- | :---: | :--- |
| **Core Framework** | React | `v19.2.8` | Motor reactivo con soporte de Server-Ready JSX y arquitectura de componentes moderna. |
| **Runtime DOM** | React DOM | `v19.2.8` | Manejador de renderizado cliente para navegadores web y PWA. |
| **Build Tool & Bundler** | Vite | `v8.2.2` | Empaquetador de última generación con Hot Module Replacement (HMR) instantáneo. |
| **Enrutamiento** | React Router DOM | `v7.18.3` | Enrutamiento declarativo cliente, soporte de rutas anidadas y guardianes de acceso síncronos. |
| **Estilos & UI** | Tailwind CSS | `v4.3.3` | Motor de utilidades CSS integrado con `@tailwindcss/vite` de alto rendimiento. |
| **Cliente HTTP** | Axios | `v1.20.0` | Cliente para consumo de APIs REST con interceptores de autenticación JWT y corte SaaS. |
| **Iconografía** | Lucide React | `v1.39.0` | Set de iconos vectoriales SVG limpios, consistentes y personalizables. |
| **Generador QR** | qrcode.react | `v4.2.0` | Renderizado vectorial SVG de códigos QR para credenciales digitales y altas de socios. |
| **Escáner de Cámara** | html5-qrcode | `v2.3.8` | Lector de códigos QR vía WebRTC para recepción en dispositivos con cámara web/móvil. |
| **Notificaciones** | Sonner | `v2.0.8` | Sistema reactivo de Toasts para retroalimentación no bloqueante en pantalla. |
| **Utilidades de Clases** | clsx / tailwind-merge | `v2.1` / `v3.6` | Fusión condicional y resolución de conflictos en clases dinámicas de Tailwind. |
| **Linter Estático** | Oxlint | `v1.81.0` | Analizador estático de código JavaScript/React ultrarrápido en Rust. |

---

## 3. Sistema de Diseño (Design System: Dark Minimalist Blue)

La interfaz de STRYV implementa una estética moderna, limpia y de alto contraste basada en el paradigma **Dark Minimalist Blue**, diseñada para reducir la fatiga visual de los cajeros en turnos prolongados y maximizar la legibilidad de métricas financieras:

### Paleta Cromática y Superficies

* **Canvas de Fondo Base:** `#0B111E` (Gris azulado ultra oscuro).
* **Superficies y Tarjetas Contenedoras:** `#162032` (Azul medianoche profundo).
* **Bordes y Delimitadores:** `#24324D` (Borde sutil de baja saturación).
* **Acentos Primarios:**
  * **Azul Eléctrico (`#0066FF`):** Botones principales, estados de foco y llamados a la acción (CTA).
  * **Azul Neón / Cyan (`#00D2FF`):** Precios, indicadores clave de desempeño (KPIs) y bordes activos.
  * **Púrpura Vibrante (`#8B5CF6`):** Cobros por transferencia y operaciones especiales.

### Semáforo de Acceso POS y Carnet Digital

La validación de socios en recepción y en el carnet digital móvil opera bajo un código de color estandarizado y universal:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       SEMÁFORO DE ACCESO AL GIMNASIO                        │
├───────────────────┬─────────────┬───────────────────────────────────────────┤
│ Estado            │ Código Hex  │ Significado Operativo                     │
├───────────────────┼─────────────┼───────────────────────────────────────────┤
│ 🟢 Vigente        │ #10B981     │ Acceso permitido; membresía activa.       │
│ 🔴 Vencido        │ #EF4444     │ Acceso denegado; requiere renovación.     │
│ ⚫ Baja / Bloqueo  │ #64748B     │ Baja administrativa; acceso inhabilitado. │
└───────────────────┴─────────────┴───────────────────────────────────────────┘
```

---

## 4. Arquitectura de Seguridad, Sesión y Resiliencia en el Cliente

### A. Guardián de Rutas y RBAC Síncrono (`ProtectedRoute.jsx`)
* Valida el estado de autenticación (`isAuthenticated`) y el arreglo de `rolesPermitidos` antes de montar cualquier componente hijo o `<Outlet />`.
* **Prevención de Fuga Visual (Anti-Flash):** Si un usuario con rol `recepcion` intenta ingresar a `/admin/*` o `/superadmin/*`, es redirigido sincrónicamente a `/recepcion`, evitando renderizados fugaces de datos administrativos confidenciales.
* Redirección inteligente al dashboard correspondiente según el rol almacenado.

### B. Ciclo de Vida y Manejo de Sesión (`AuthContext.jsx`)
* Hidratación sincrónica y defensiva desde `localStorage` al iniciar la aplicación.
* **Cierre de Sesión Atómico (`logout`):** Purga `token`, `usuario` y el indicador de suscripción `saas_vencido_fecha` en `sessionStorage`, reinicia los estados en memoria a `null` y ejecuta `window.location.href = '/login'` para liberar completamente la memoria RAM del navegador.

### C. Interceptores de Red Globales (`src/api/axios.js`)
* **Request Interceptor:** Inyecta automáticamente la cabecera `Authorization: Bearer <token>` en todas las peticiones salientes hacia endpoints protegidos.
* **Response Interceptor 401 (Sesión Vencida):** Captura rechazos por token caducado, purga las credenciales y redirige limpiamente a `/login?expired=true` sin incurrir en bucles infinitos de navegación.
* **Response Interceptor 403 (Bloqueo Perimetral SaaS):** Cuando el middleware del backend `verificarSaaS` detecta que el gimnasio está suspendido o vencido (`data.fecha_corte`), almacena la fecha en sesión y fuerza la navegación a la vista indestructible `/suscripcion-vencida`.

### D. Límite de Error Global (`ErrorBoundary.jsx`)
* Envoltura de clase React 19 colocada en la raíz (`src/main.jsx`).
* Atrapa excepciones imprevistas en tiempo de ejecución (fallos de red, propiedades `undefined` en respuestas JSON atípicas) y despliega una interfaz de recuperación corporativa con botón **"Recargar Terminal"**, impidiendo pantallas en blanco (*white screens*).

### E. Hardening de Producción (`vite.config.js`)
* **Supresión Automática de Logs:** Configurado con `esbuild: { drop: isProd ? ['console', 'debugger'] : [] }` y `oxc: { drop: ... }` para eliminar trazas de depuración, tokens o payloads en las DevTools del navegador.
* **Source Maps Deshabilitados:** `build: { sourcemap: false }` para evitar la ingeniería inversa sobre el código fuente original.

---

## 5. Módulos Funcionales por Rol

### A. Módulo de Autenticación y Onboarding
* **`/login`:** Inicio de sesión unificado para los 3 roles con detección reactiva de sesión expirada (`?expired=true`) y redirección condicionada.
* **`/activar-cuenta`:** Formulario de definición de contraseña para administradores o recepcionistas invitados mediante enlace criptográfico (`?token=...`).
* **`/olvido-password`:** Solicitud de enlace temporal de recuperación con respuesta neutral anti-enumeración de usuarios.
* **`/restablecer-password`:** Restablecimiento de clave con validación de longitud y coincidencia.
* **`/suscripcion-vencida`:** Pantalla de corte perimetral con fecha de vencimiento y enlaces directos de contacto a soporte por WhatsApp y correo.

### B. Command Center del Super Admin (`/superadmin`)
* **Layout Full-Width:** Vista maximizada sin menús laterales innecesarios.
* **4 Tarjetas KPI Globales:** Total de gimnasios registrados, sucursales activas, suspendidas y alertas de corte próximo ($\le 5$ días).
* **Directorio de Gimnasios:** Tabla interactiva con búsqueda por debounce, filtrado por estado y conteo en tiempo real del padrón de socios.
* **Operaciones Rápidas:**
  * *Kill-Switch:* Toggle instantáneo para suspender o reactivar el acceso SaaS de un gimnasio.
  * *Modal de Renovación:* Selector de extensión de vigencia (+30, +60, +90 días) con cálculo proyectado de la nueva fecha de corte.
  * *Alta de Sucursal:* Registro de nuevo gimnasio y despacho automático del correo de invitación al dueño.

### C. Panel del Administrador / Dueño de Gimnasio (`/admin`)
* **Dashboard Gerencial (`/admin/dashboard`):** Monitor de ventas del turno en vivo, desglose de ingresos (Efectivo vs. Transferencia), padrón de socios (Vigentes vs. Vencidos) y alertas de inventario crítico ($\le 5$ piezas).
* **Planes de Membresía (`/admin/planes`):** Catálogo de suscripciones con switch activo/inactivo, modal de alta/edición y conteo de planes vigentes.
* **Inventario de Productos (`/admin/inventario`):** Gestión de productos de mostrador (suplementos, bebidas, accesorios) con control de existencias y precios.
* **Equipo de Recepción (`/admin/recepcionistas`):** Invitación de recepcionistas por correo electrónico y switch de activación/suspensión de cuentas.
* **Padrón de Socios (`/admin/socios`):** Buscador de clientes registrados con estatus de vigencia y acción exclusiva de baja administrativa definitiva.
* **Historial de Cortes de Caja (`/admin/cortes`):** Auditoría inmutable de cierres de turno anteriores con paginación, filtros de fecha y desglose de cada venta congelada.

### D. Terminal de Recepción & Punto de Venta (`/recepcion`)
* **Lector de Código de Barras / QR:** Input con `autoFocus` permanente, detección automática del delimitador `Enter` y vaciado instantáneo del buffer para escaneos continuos de alta velocidad.
* **Tarjeta de Validación de Acceso:** Renderizado heroico del socio con avatar, estatus en semáforo visual, días restantes y botones contextuales de renovación o cobro de visita.
* **Punto de Venta Rápido (POS):** Grid de productos categorizados con badges de existencias, selector táctil de cantidad y confirmación de método de pago (*Efectivo* o *Transferencia*).
* **Monitor Financiero de Turno:** Topbar fijo con reloj dinámico, balance en vivo de gaveta y botón de cierre de turno.
* **Cierre de Caja y Arqueo:** Modal irreversible que congela las ventas del turno, calcula totales por método de pago y reinicia el mostrador en `$0.00`.

### E. Carnet Digital del Socio (`/socio/:token_qr`)
* **Ruta Pública Mobile-First:** Accesible para el socio desde cualquier smartphone sin autenticación.
* **Generación de QR Vectorial:** Código QR nítido para presentar directamente en el escáner del mostrador.
* **Estado de Membresía:** Contador de días restantes, fecha de vencimiento y botón para compartir carnet vía WhatsApp.

---

## 6. Estructura de Directorios

```
frontend/
├── public/
│   ├── _redirects                  # Reglas de enrutamiento SPA para Cloudflare/Netlify/Render
│   ├── favicon.svg                 # Isotipo oficial de Stryv
│   └── icons.svg                   # Sprite de recursos visuales
├── src/
│   ├── api/                        # Capa de comunicación HTTP con Axios
│   │   ├── axios.js                # Instancia base e interceptores (Auth, 401, 403)
│   │   ├── admin.api.js            # Endpoints del módulo de Administrador
│   │   ├── recepcion.api.js        # Endpoints de mostrador, POS y check-in
│   │   ├── socio.api.js            # Endpoint público de consulta de carnet
│   │   └── superadmin.api.js       # Endpoints del panel SuperAdmin
│   ├── components/                 # Componentes modulares clasificados por contexto
│   │   ├── admin/                  # Tablas, headers y modales de administración
│   │   │   ├── cortes/             # Historial y auditoría de cortes de caja
│   │   │   ├── dashboard/          # KPIs y gráficos del dashboard gerencial
│   │   │   ├── inventario/         # Catálogo y modales de productos
│   │   │   ├── planes/             # Catálogo y modales de planes
│   │   │   ├── recepcionistas/     # Gestión e invitación de recepcionistas
│   │   │   └── socios/             # Padrón de socios y baja definitiva
│   │   ├── auth/                   # Componentes de layouts y badges de inicio de sesión
│   │   ├── common/                 # Componentes transversales (ProtectedRoute, ErrorBoundary)
│   │   ├── public/                 # Componentes del Carnet Digital móvil
│   │   ├── recepcion/              # Componentes de la Terminal POS y mostrador
│   │   │   ├── checkin/            # Buscador QR, tarjeta heroica y cámara WebRTC
│   │   │   ├── modales/            # Modales de venta, alta de socio, renovación y corte
│   │   │   └── pos/                # Grid táctil de productos y feed de ventas
│   │   └── superadmin/             # Tablas, métricas y modales del SuperAdmin
│   ├── context/                    # Estado global de autenticación
│   │   └── AuthContext.jsx         # Contexto, proveedor y hook `useAuth`
│   ├── layouts/                    # Plantillas de estructura
│   │   └── AdminLayout.jsx         # Layout con sidebar lateral y topbar para /admin
│   ├── pages/                      # Vistas principales de enrutamiento
│   │   ├── admin/                  # Páginas hijas de /admin (Dashboard, Planes, etc.)
│   │   ├── dashboards/             # Envoltorios de dashboards por rol
│   │   ├── public/                 # CarnetDigital.jsx
│   │   ├── recepcion/              # MostradorPOS.jsx
│   │   ├── superadmin/             # DirectorioGimnasios.jsx
│   │   ├── ActivateAccount.jsx     # Activación de cuenta por token
│   │   ├── ForgotPassword.jsx      # Solicitud de recuperación
│   │   ├── Login.jsx               # Inicio de sesión principal
│   │   ├── ResetPassword.jsx       # Restablecimiento de contraseña
│   │   └── SuscripcionVencida.jsx  # Vista de bloqueo SaaS 403
│   ├── App.jsx                     # Definición declarativa de rutas y Toaster
│   ├── index.css                   # Importación de Tailwind CSS v4 y fuentes
│   └── main.jsx                    # Punto de entrada con ErrorBoundary y Providers
├── .env.example                    # Plantilla de variables de entorno requeridas
├── .gitignore                      # Reglas de exclusión de Git (incluye .env*)
├── package.json                    # Manifiesto de dependencias y scripts
├── vercel.json                     # Reglas de reescritura SPA para despliegue en Vercel
└── vite.config.js                  # Configuración de compilación, plugins y drop de consola
```

---

## 7. Variables de Entorno y Configuración de Hosting

### Variables de Entorno (`.env.example` vs `.env`)

El cliente requiere conocer la URL base del backend para emitir peticiones HTTP:

```bash
# ==============================================================================
# STRYV FRONTEND - VARIABLES DE ENTORNO
# ==============================================================================
# URL base de la API Backend (sin barra final)
# Local: http://localhost:4000/api
# Producción: https://gym-backend.onrender.com/api o https://api.tudominio.com/api
VITE_API_URL=http://localhost:tu/api
```

> [!IMPORTANT]
> **Configuración en el Panel de Hosting (Vercel, Render o Cloudflare Pages):**  
> Al crear el proyecto en la nube, debes ingresar a la sección **Environment Variables** y agregar:
> * **Key:** `VITE_API_URL`
> * **Value:** `https://tu-backend-desplegado.com/api` *(la URL HTTPS pública de tu API)*.

### Soporte Universal de Reescritura SPA (Prevención de 404)

Las aplicaciones SPA con rutas cliente requieren que el servidor estático entregue siempre `index.html` ante cualquier ruta profunda (`/recepcion`, `/admin/dashboard`, `/socio/:token_qr`). El proyecto incluye soporte preconfigurado:

1. **Para Vercel:** Gestionado automáticamente mediante [`vercel.json`](file:///c:/Users/ivanc/Downloads/Frontend%20Gym/frontend/vercel.json):
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
2. **Para Cloudflare Pages, Netlify y Render (Static Site):** Gestionado mediante [`public/_redirects`](file:///c:/Users/ivanc/Downloads/Frontend%20Gym/frontend/public/_redirects) (se copia a `dist/` al compilar):
   ```text
   /*    /index.html   200
   ```

---

## 8. Comandos de Operación

Todos los comandos se ejecutan desde el directorio `frontend/`:

```bash
# 1. Instalar dependencias del proyecto
npm install

# 2. Iniciar servidor de desarrollo local con Hot Reload (http://localhost:5173)
npm run dev

# 3. Ejecutar análisis estático y validación de código con Oxlint
npm run lint

# 4. Compilar bundle optimizado para producción en /dist
npm run build

# 5. Previsualizar localmente la compilación de producción
npm run preview
```

---

**STRYV SaaS Platform** — Construido con los más altos estándares de rendimiento, seguridad y resiliencia para la industria fitness.
