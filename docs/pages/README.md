# MediLab ERP - Página de Cliente Adaptada

## Descripción

Esta es una página de detalles de cliente adaptada al estilo y diseño de **MediLab ERP**. Ha sido recreada usando los ejemplos de las páginas mock (`mock_pages/`) y aplicando el sistema de diseño corporativo de medilab_erp.

## Archivo

📄 **`pages/cliente.html`** - Página HTML con funcionalidad interactiva

## Características

✅ **Diseño Moderno**
- Interfaz limpia y profesional
- Gradiente de fondo coherente con el sistema de diseño
- Colores corporativos y tipografía consistente

✅ **Componentes Adaptados**
- Navbar con logo y estado del sistema
- Subnav con botones de acción
- Tarjetas de información en grid responsivo
- Sistema de pestañas interactivas
- Tablas de datos con hover effects

✅ **Funcionalidades**
- Cambio de pestañas dinámico
- Botones de acción funcionales
- Responsive design (mobile-friendly)
- Animaciones suaves

## Estructura de Datos

### Información del Cliente
- **Nombre**: MGYBCU MUESTRA EXTERNA
- **ID**: 181256
- **Estado**: Disponible
- **Tipo**: Paciente
- **Edad**: 110 años
- **Fecha Nacimiento**: 1916-01-01

### Secciones

#### 1. **Información General** (Tarjeta)
- Estado
- Tipo de cliente
- Tipo de ID
- Número de identificación

#### 2. **Datos Personales** (Tarjeta)
- Nombre, Apellidos
- Género

#### 3. **Contacto** (Tarjeta)
- Email
- Celular
- Teléfono
- Dirección

#### 4. **Fechas** (Tarjeta)
- Fecha de nacimiento
- Edad
- Última actualización

#### 5. **Pestañas de Contenido**
- **Adjuntos**: Sin archivos (estado vacío)
- **Órdenes**: 2 órdenes de ejemplo
- **Registros de Llamadas**: 2 llamadas registradas
- **Resultados**: 2 exámenes de laboratorio

## Colores y Estilos

El diseño utiliza las variables CSS del sistema:

```css
--brand: #00A9E6          /* Azul corporativo */
--brand-dark: #0c385c     /* Azul oscuro */
--surface: #ffffff        /* Blanco */
--surface-alt: #f4f8fb    /* Gris muy claro */
--border: #dfe7f1         /* Gris frontera */
--text: #1f2937           /* Texto gris oscuro */
--success: #1b8f5a        /* Verde */
--warning: #d68b00        /* Naranja */
--danger: #d92d20         /* Rojo */
```

## Responsividad

La página es completamente responsive con breakpoints para:
- 📱 Móvil (< 768px)
- 🖥️ Desktop (≥ 768px)

Ajustes automáticos en:
- Grid de tarjetas (1 columna en móvil)
- Tamaño de texto
- Espaciado y padding

## Cómo Usar

1. **Abrir en navegador**:
   ```
   Open: /medilab_erp/pages/cliente.html
   ```

2. **Desde VS Code**:
   - Click derecho → "Open with Live Server"
   - O acceder a través de un servidor web local

3. **Interacciones**:
   - Click en los botones de las pestañas para cambiar contenido
   - Click en "Agregar Llamada" para ver confirmación
   - Click en botones de acción (Ver, Editar, etc.)

## Cambios Respecto al Mock Original

| Aspecto | Antes (Mock) | Después (Adaptado) |
|---------|--------------|-------------------|
| **Navegación** | Bootstrap básico | Navbar corporativa personalizada |
| **Colores** | Genéricos | Sistema de diseño MediLab |
| **Tipografía** | Estándar | -apple-system, Segoe UI |
| **Componentes** | Cards básicas | Tarjetas con sombras y hover |
| **Tablas** | Simples | Estilizadas con efectos |
| **Responsividad** | Limitada | Fully responsive |
| **Animaciones** | Ninguna | Transiciones suaves |

## Integración con el Proyecto

Para integrar completamente con `medilab_erp`:

1. **Actualizar enlaces en `index.html`**:
   ```html
   <a href="pages/cliente.html">Ver Detalles del Cliente</a>
   ```

2. **Agregar a la navegación**:
   ```html
   <li><a href="pages/cliente.html">Clientes</a></li>
   ```

3. **Pasar datos dinámicamente** (Si se integra con backend):
   - Usar JavaScript para inyectar datos reales
   - Reemplazar datos mock con API calls
   - Implementar funcionalidades completas

## Funcionalidades Futuras

- 🔗 Integración con API backend
- 🔐 Autenticación y autorización
- 📊 Gráficos y estadísticas
- 🔍 Búsqueda y filtros
- 📱 App móvil nativa
- 🌙 Modo oscuro

## Notas de Desarrollo

- La página está completamente auto-contenida
- Usa solo CSS vanilla (sin frameworks CSS adicionales)
- JavaScript vanilla para interactividad
- Compatible con navegadores modernos (Chrome, Firefox, Safari, Edge)
- Font Awesome 6.5.2 para iconos

## Autor

Adaptado por: **Copilot AI Assistant**  
Fecha: 2026-12-14  
Proyecto: MediLab ERP - Sistema de Gestión Empresarial
