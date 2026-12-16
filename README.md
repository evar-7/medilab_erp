# MediLab ERP - Sandbox de Pruebas y Simulación de Automatización

![HTML5](https://img.shields.io/badge/HTML5-Static_Frontend-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Responsive-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-Static_Deploy-222222?logo=githubpages&logoColor=white)
![Chrome Extension](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4?logo=googlechrome&logoColor=white)

Entorno **sandbox 100% estático** diseñado para probar scripts y la extensión de navegador corporativa (**Lab Suite**) sobre la interfaz del ERP médico **MediLab**, sin necesidad de backend ni acceso a servidores de producción.

---

## Propósito del Sandbox

Este repositorio simula dos flujos clave del ERP real para validar automatizaciones frontend de forma segura y repetible:

1. **Orden de Servicio (`index.html`):**
   * Réplica de la orden `#1788543` (`Presupuesto`, `Sucursal #1`) para el paciente **JOSÉ RAMÍREZ A.** (`ID: 174546`) con **15 líneas** de pruebas clínicas (`₡ 242,484.32`).
   * Simulación de borrado individual y por lotes mediante `scripts/mock_server.js`: intercepta `fetch` sobre `/order_items/{item_id}` con latencia simulada (~150 ms) y persiste las filas eliminadas en `sessionStorage`.
   * **Modal flotante de cliente:** botón *"Ver datos del cliente"* en el resumen de la orden que despliega la ficha completa en tabla sin salir de `index.html`, con enlace directo a la vista del cliente.
   * Botón **Reiniciar datos de prueba** para restaurar las 15 líneas al instante.

2. **Detalle del Cliente y Registros de Llamadas (`pages/cliente.html`):**
   * Ficha completa del cliente **JOSÉ RAMÍREZ A.** (`ID: 174546`) sincronizada con los datos de `index.html`.
   * **Registros de Llamadas** como pestaña principal activa por defecto, con CRUD completo (**Crear, Ver, Editar y Eliminar**) gestionado en `pages/llamadas-manager.js` y persistido en `localStorage` (`medilab_cliente_llamadas_174546`).
   * Pestaña **Órdenes** con la orden `#1788543` y acceso directo de vuelta a `index.html`.
   * Botón **Reiniciar datos de prueba** para restaurar los registros iniciales de llamadas en cualquier momento.

---

## Estructura del Repositorio

```text
├── .github/workflows/
│   └── pages.yml                 # Despliegue automático en GitHub Pages desde medilab_erp/
├── medilab_erp/                  # Aplicación principal del sandbox
│   ├── index.html                # Orden de servicio (#1788543) + modal de datos del cliente
│   ├── styles.css                # Estilos unificados para index.html y pages/cliente.html
│   ├── stylesheet.css            # Estilos base del ERP
│   ├── fonts/                    # Tipografías locales
│   ├── images/                   # Favicon e ícono corporativo (2.ico, 3.svg)
│   ├── scripts/
│   │   └── mock_server.js        # Simulación de DELETE /order_items/* con sessionStorage
│   └── pages/
│       ├── cliente.html          # Ficha del cliente + CRUD de llamadas + pestaña de órdenes
│       └── llamadas-manager.js   # Lógica CRUD de llamadas con persistencia en localStorage
└── README.md
```

---

## Simulación y Persistencia Local

| Módulo | Script | Almacenamiento | Comportamiento simulado |
| :--- | :--- | :--- | :--- |
| **Orden / Pruebas** | `scripts/mock_server.js` | `sessionStorage` (`medilab_deleted_items`) | Intercepta peticiones a `/order_items/{id}` (150 ms de latencia), elimina filas y actualiza el contador `15 LÍNEAS`. |
| **Registros de Llamadas** | `pages/llamadas-manager.js` | `localStorage` (`medilab_cliente_llamadas_174546`) | CRUD completo en cliente con modales de creación, detalle y edición, validación de campos y notificaciones toast. |

---

## Acceso Online

La aplicación está desplegada en GitHub Pages y disponible en:

* **Sandbox base:** [https://evar-7.github.io/medilab_erp/](https://evar-7.github.io/medilab_erp/)

### Suite de Automatización (Lab-Suite-MVP)

Para instalar la suite de automatización (Panel central, Borrado por lotes, Comparador, Registros de llamadas y Modo oscuro), consulta el repositorio separado:

* **Lab-Suite-MVP:** [https://github.com/evar-7/Lab-Suite-MVP](https://github.com/evar-7/Lab-Suite-MVP)
  - Instalar en Tampermonkey: sigue las instrucciones en el README del repositorio
  - Funciona con este sandbox y cualquier instancia de MediLab ERP

---

## Ejecución Local

### Opción 1: Directamente en el navegador
Abre `medilab_erp/index.html` en tu navegador.

### Opción 2: Con servidor local

#### Requisitos previos

**Python 3.6+:**
```bash
# Verifica la instalación
python --version
```

**Node.js 14+ y npm:**
```bash
# Verifica la instalación
node --version
npm --version
```

#### Levanta el servidor

**Con Python:**
```bash
python -m http.server 8000 --directory medilab_erp
```

**Con Node.js (npx):**
```bash
npx serve medilab_erp
```

Luego accede a **`http://localhost:8000`** (o **`http://localhost:8000/pages/cliente.html`** para la página de cliente).

---

## Despliegue

El flujo de GitHub Actions en `.github/workflows/pages.yml` publica automáticamente el contenido de `medilab_erp/` en **GitHub Pages** en cada `push` a `main`.

---

## Licencia

Proyecto desarrollado como entorno de pruebas y demostración para automatización frontend y extensiones de navegador.
