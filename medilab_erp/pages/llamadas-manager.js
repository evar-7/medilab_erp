/**
 * llamadas-manager.js
 * 
 * Script para gestionar registros de llamadas con persistencia en localStorage
 * Implementa CRUD
 */

class LlamadasManager {
    constructor() {
        this.storageKey = 'medilab_cliente_llamadas_174546';
        this.llamadas = this.cargarDelStorage();
        this.llamadaEnEdicion = null;
    }

    /**
     * Cargar llamadas desde localStorage
     */
    cargarDelStorage() {
        const datos = localStorage.getItem(this.storageKey);
        
        if (datos) {
            return JSON.parse(datos);
        }
        
        // Datos iniciales si no existen
        return [
            {
                id: 1,
                fecha: "2026-10-19 02:30 PM",
                motivo: "Seguimiento venta",
                usuario: "USER",
                comentarios: "Se confirmó el presupuesto de la orden #1788543 con 15 exámenes de laboratorio."
            },
            {
                id: 2,
                fecha: "2026-10-19 05:45 PM",
                motivo: "Confirmación de cita",
                usuario: "USER",
                comentarios: "Paciente confirmó fecha para pago y toma de muestras del presupuesto #1788543."
            }
        ];
    }

    /**
     * Guardar llamadas en localStorage
     */
    guardarEnStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.llamadas));
        // Invalidar caché usada por el módulo de registros de llamadas GRID
        localStorage.removeItem('call_records_client_174546');
    }

    /**
     * Obtener todas las llamadas
     */
    obtenerTodas() {
        return this.llamadas;
    }

    /**
     * Obtener llamada por ID
     */
    obtenerPorId(id) {
        return this.llamadas.find(llamada => llamada.id === parseInt(id));
    }

    /**
     * Crear nueva llamada
     */
    crear(datos) {
        const nuevaLlamada = {
            id: this.generarId(),
            fecha: datos.fecha || new Date().toLocaleString('es-CO'),
            motivo: datos.motivo,
            usuario: datos.usuario || 'USER',
            comentarios: datos.comentarios
        };

        this.llamadas.unshift(nuevaLlamada);
        this.guardarEnStorage();
        return nuevaLlamada;
    }

    /**
     * Actualizar llamada existente
     */
    actualizar(id, datos) {
        const llamada = this.obtenerPorId(id);
        
        if (!llamada) {
            throw new Error(`Llamada con ID ${id} no encontrada`);
        }

        Object.assign(llamada, datos);
        this.guardarEnStorage();
        return llamada;
    }

    /**
     * Eliminar llamada
     */
    eliminar(id) {
        const index = this.llamadas.findIndex(l => l.id === parseInt(id));
        
        if (index === -1) {
            throw new Error(`Llamada con ID ${id} no encontrada`);
        }

        const eliminada = this.llamadas.splice(index, 1)[0];
        this.guardarEnStorage();
        return eliminada;
    }

    /**
     * Generar ID único
     */
    generarId() {
        return Math.max(...this.llamadas.map(l => l.id), 0) + 1;
    }

    /**
     * Obtener llamada editada
     */
    obtenerEnEdicion() {
        return this.llamadaEnEdicion;
    }

    /**
     * Establecer llamada en edición
     */
    establecerEnEdicion(id) {
        this.llamadaEnEdicion = id;
    }

    /**
     * Limpiar llamada en edición
     */
    limpiarEnEdicion() {
        this.llamadaEnEdicion = null;
    }

    /**
     * Limpiar todas las llamadas (reset)
     */
    limpiarTodo() {
        this.llamadas = [];
        this.guardarEnStorage();
    }

    /**
     * Restaurar datos iniciales
     */
    restaurarDatos() {
        this.llamadas = [
            {
                id: 1,
                fecha: "2026-10-19 02:30 PM",
                motivo: "Seguimiento venta",
                usuario: "USER",
                comentarios: "Se confirmó el presupuesto de la orden #1788543 con 15 exámenes de laboratorio."
            },
            {
                id: 2,
                fecha: "2026-10-19 05:45 PM",
                motivo: "Confirmación de cita",
                usuario: "USER",
                comentarios: "Paciente confirmó fecha para pago y toma de muestras del presupuesto #1788543."
            }
        ];
        this.guardarEnStorage();
    }
}

// Instancia global
const llamadasManager = new LlamadasManager();

/**
 * Funciones del UI
 */

function escaparHtml(texto) {
    return String(texto ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function obtenerFechaHoraActualLocal() {
    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    return `${anio}-${mes}-${dia}T${horas}:${minutos}`;
}

function convertirFechaAlFormato(fecha) {
    // Convertir "2026-12-03 02:17 PM" a "2026-12-03T14:17"
    if (!fecha) return obtenerFechaHoraActualLocal();

    const texto = String(fecha).trim();
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(texto)) {
        return texto.slice(0, 16);
    }

    const match = texto.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
    if (!match) {
        return obtenerFechaHoraActualLocal();
    }

    const [, fechaParte, horaStr, minuto, ampm] = match;
    let horas = parseInt(horaStr, 10);

    if (ampm) {
        const meridiem = ampm.toUpperCase();
        if (meridiem === 'PM' && horas !== 12) horas += 12;
        if (meridiem === 'AM' && horas === 12) horas = 0;
    }

    return `${fechaParte}T${String(horas).padStart(2, '0')}:${minuto}`;
}

function convertirFechaAlFormato2(fechaDatetime) {
    // Convertir "2026-12-03T14:17" a "2026-12-03 02:17 PM"
    if (!fechaDatetime) return '';

    const [fecha, hora] = String(fechaDatetime).split('T');
    if (!fecha || !hora) return String(fechaDatetime);

    const [horas, minutos] = hora.split(':');
    let horasNum = parseInt(horas, 10);
    if (Number.isNaN(horasNum) || !minutos) return String(fechaDatetime);

    const ampm = horasNum >= 12 ? 'PM' : 'AM';
    if (horasNum > 12) {
        horasNum -= 12;
    } else if (horasNum === 0) {
        horasNum = 12;
    }

    return `${fecha} ${String(horasNum).padStart(2, '0')}:${minutos} ${ampm}`;
}

function limpiarValidacionFormulario(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    form.querySelectorAll('input, textarea, select').forEach(input => {
        input.style.borderColor = '';
    });
}

function agregarLlamada() {
    const form = document.getElementById('formAgregarLlamada');
    if (form) {
        form.reset();
        limpiarValidacionFormulario('formAgregarLlamada');
        const fechaInput = form.querySelector('input[type="text"]#agregarLlamadaFecha');
        if (fechaInput) {
            fechaInput.value = convertirFechaAlFormato2(obtenerFechaHoraActualLocal());
        }
    }
    abrirModal('modalAgregarLlamada');
}

function obtenerLlamadaDesdeParametro(idOFila) {
    if (typeof idOFila === 'number' || typeof idOFila === 'string') {
        return llamadasManager.obtenerPorId(idOFila);
    }
    if (idOFila && typeof idOFila.querySelectorAll === 'function') {
        const dataId = idOFila.getAttribute('data-llamada-id');
        if (dataId) {
            return llamadasManager.obtenerPorId(dataId);
        }
        const cells = idOFila.querySelectorAll('td');
        if (cells.length > 0) {
            return llamadasManager.obtenerTodas().find(l =>
                l.fecha === cells[0].textContent.trim()
            );
        }
    }
    return null;
}

function guardarLlamada() {
    const inputs = document.querySelectorAll('#formAgregarLlamada textarea, #formAgregarLlamada select');
    
    // Validar (sin incluir el campo de fecha que está deshabilitado)
    let valido = true;
    inputs.forEach(input => {
        if (!input.value.trim()) {
            valido = false;
            input.style.borderColor = 'var(--danger)';
        } else {
            input.style.borderColor = '';
        }
    });

    if (!valido) {
        mostrarNotificacion('Por favor complete todos los campos', 'error');
        return;
    }

    const fechaInput = document.querySelector('#formAgregarLlamada input[type="text"]#agregarLlamadaFecha');
    const motivoInput = document.querySelector('#formAgregarLlamada select#agregarLlamadaMotivo');
    const comentariosInput = document.querySelector('#formAgregarLlamada textarea#agregarLlamadaComentarios');

    try {
        llamadasManager.crear({
            fecha: fechaInput.value,
            motivo: motivoInput.value,
            comentarios: comentariosInput.value.trim()
        });

        mostrarNotificacion('Llamada guardada exitosamente', 'success');
        document.getElementById('formAgregarLlamada').reset();
        cerrarModal('modalAgregarLlamada');
        actualizarTablaLlamadas();
    } catch (error) {
        mostrarNotificacion('Error al guardar: ' + error.message, 'error');
    }
}

function verLlamada(idOFila) {
    const llamada = obtenerLlamadaDesdeParametro(idOFila);

    if (llamada) {
        document.getElementById('verLlamadaFecha').value = llamada.fecha;
        document.getElementById('verLlamadaMotivo').value = llamada.motivo;
        document.getElementById('verLlamadaUsuario').value = llamada.usuario;
        document.getElementById('verLlamadaComentarios').value = llamada.comentarios;

        llamadasManager.establecerEnEdicion(llamada.id);
        abrirModal('modalVerLlamada');
    } else {
        mostrarNotificacion('No se encontró el registro de llamada', 'error');
    }
}

function editarLlamada(idOFila) {
    const llamada = obtenerLlamadaDesdeParametro(idOFila);

    if (llamada) {
        limpiarValidacionFormulario('formEditarLlamada');
        document.getElementById('editarLlamadaFecha').value = llamada.fecha;
        document.getElementById('editarLlamadaMotivo').value = llamada.motivo;
        document.getElementById('editarLlamadaComentarios').value = llamada.comentarios;

        llamadasManager.establecerEnEdicion(llamada.id);
        abrirModal('modalEditarLlamada');
    } else {
        mostrarNotificacion('No se encontró el registro para editar', 'error');
    }
}

function guardarEdicionLlamada() {
    const inputs = document.querySelectorAll('#formEditarLlamada textarea, #formEditarLlamada select');
    
    // Validar (sin incluir fecha que está deshabilitada)
    let valido = true;
    inputs.forEach(input => {
        if (!input.value.trim()) {
            valido = false;
            input.style.borderColor = 'var(--danger)';
        } else {
            input.style.borderColor = '';
        }
    });

    if (!valido) {
        mostrarNotificacion('Por favor complete todos los campos', 'error');
        return;
    }

    const id = llamadasManager.obtenerEnEdicion();
    if (!id) {
        mostrarNotificacion('Error: No hay llamada en edición', 'error');
        return;
    }

    const motivoInput = document.querySelector('#formEditarLlamada select#editarLlamadaMotivo');
    const comentariosInput = document.querySelector('#formEditarLlamada textarea#editarLlamadaComentarios');

    try {
        llamadasManager.actualizar(id, {
            motivo: motivoInput.value,
            comentarios: comentariosInput.value
        });

        mostrarNotificacion('Llamada actualizada exitosamente', 'success');
        cerrarModal('modalEditarLlamada');
        actualizarTablaLlamadas();
        llamadasManager.limpiarEnEdicion();
    } catch (error) {
        mostrarNotificacion('Error al actualizar: ' + error.message, 'error');
    }
}

function eliminarLlamada(id) {
    if (confirm('¿Estás seguro de que deseas eliminar esta llamada?')) {
        try {
            llamadasManager.eliminar(id);
            mostrarNotificacion('Llamada eliminada exitosamente', 'success');
            actualizarTablaLlamadas();
        } catch (error) {
            mostrarNotificacion('Error al eliminar: ' + error.message, 'error');
        }
    }
}

function restablecerDatosPrueba() {
    llamadasManager.restaurarDatos();
    llamadasManager.limpiarEnEdicion();
    document.getElementById('formAgregarLlamada')?.reset();
    actualizarTablaLlamadas();
    mostrarNotificacion('Datos de prueba restablecidos', 'info');
}

function actualizarTablaLlamadas() {
    const tbody = document.querySelector('#tab-llamadas .data-table tbody');
    if (!tbody) return;

    const llamadas = llamadasManager.obtenerTodas();

    if (llamadas.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 2rem; color: var(--muted);">
                    <i class="fas fa-info-circle"></i> No hay registros de llamadas
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = llamadas.map(llamada => `
        <tr data-llamada-id="${llamada.id}">
            <td>${escaparHtml(llamada.fecha)}</td>
            <td><span class="badge badge-info">${escaparHtml(llamada.motivo)}</span></td>
            <td><span class="user-cell-badge">${escaparHtml(llamada.usuario)}</span></td>
            <td>${escaparHtml(llamada.comentarios)}</td>
            <td>
                <div class="action-buttons">
                    <a href="#" class="btn btn-primary btn-sm" onclick="verLlamada(${llamada.id}); return false;" title="Ver detalles">
                        <i class="fas fa-eye"></i> Ver
                    </a>
                    <a href="#" class="btn btn-secondary btn-sm" onclick="editarLlamada(${llamada.id}); return false;" title="Editar llamada">
                        <i class="fas fa-edit"></i> Editar
                    </a>
                    <a href="#" class="btn btn-danger btn-sm" onclick="eliminarLlamada(${llamada.id}); return false;" title="Eliminar llamada">
                        <i class="fas fa-trash"></i> Eliminar
                    </a>
                </div>
            </td>
        </tr>
    `).join('');
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 0.75rem 1.15rem;
        border-radius: 10px;
        border: 1px solid transparent;
        font-size: 13px;
        font-weight: 600;
        z-index: 10000;
        animation: slideIn 0.25s ease;
        max-width: 320px;
        box-shadow: 0 8px 24px rgba(15, 35, 52, 0.12);
    `;

    switch (tipo) {
        case 'success':
            notification.style.background = '#ecfdf5';
            notification.style.color = '#065f46';
            notification.style.borderColor = '#a7f3d0';
            break;
        case 'error':
            notification.style.background = '#fff1f2';
            notification.style.color = '#e11d48';
            notification.style.borderColor = '#fecdd3';
            break;
        case 'warning':
            notification.style.background = '#fef3c7';
            notification.style.color = '#92400e';
            notification.style.borderColor = '#fde68a';
            break;
        default:
            notification.style.background = '#e0f2fe';
            notification.style.color = '#0284c7';
            notification.style.borderColor = '#bae6fd';
    }

    notification.textContent = mensaje;
    document.body.appendChild(notification);

    // Eliminar después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Agregar estilos para animaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Inicializar cuando el documento está listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('LlamadasManager inicializado');
    console.log('Llamadas cargadas:', llamadasManager.obtenerTodas().length);
    actualizarTablaLlamadas();
});
