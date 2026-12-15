/**
 * cliente-data-manager.js
 * 
 * Este archivo contiene ejemplos de cómo poblar la página con datos dinámicos
 * desde una API o fuente de datos externa.
 * 
 * Uso: Incluir en cliente.html como:
 * <script src="cliente-data-manager.js"></script>
 */

class ClienteDataManager {
    /**
     * Datos del cliente (pueden venir de una API)
     */
    static clienteData = {
        id: 181256,
        nombre: "MGYBCU",
        apellido1: "MUESTRA",
        apellido2: "EXTERNA",
        estado: "Disponible",
        tipo: "Paciente",
        tipoId: "INTERNO",
        email: null,
        celular: null,
        telefono: null,
        direccion: null,
        genero: null,
        fechaNacimiento: "1916-01-01",
        edad: 110,
        ultimaActualizacion: "2026-12-03 02:11 PM",
        genero: "No especificado"
    };

    /**
     * Órdenes del cliente
     */
    static ordenes = [
        {
            id: 1820608,
            fecha: "2026-11-15 10:30 AM",
            estado: "Pendiente",
            tipo: "Laboratorio",
            total: "$150,000"
        },
        {
            id: 1820509,
            fecha: "2026-10-28 02:15 PM",
            estado: "Completado",
            tipo: "Consulta",
            total: "$85,000"
        }
    ];

    /**
     * Registros de llamadas
     */
    static llamadas = [
        {
            fecha: "2026-12-03 02:17 PM",
            motivo: "Seguimiento venta",
            usuario: "USER NAME",
            comentarios: "Contacto exitoso. Cliente interesado en servicios adicionales."
        },
        {
            fecha: "2026-11-20 09:45 AM",
            motivo: "Confirmación de cita",
            usuario: "USER NAME",
            comentarios: "Cita confirmada para el próximo mes."
        }
    ];

    /**
     * Resultados de exámenes
     */
    static resultados = [
        {
            fecha: "2026-12-01",
            tipo: "Hemograma Completo",
            estado: "Completado",
            valor: "12.5 g/dL",
            referencia: "12-16 g/dL"
        },
        {
            fecha: "2026-11-25",
            tipo: "Perfil Lipídico",
            estado: "Completado",
            valor: "190 mg/dL",
            referencia: "< 200 mg/dL"
        }
    ];

    /**
     * Cargar datos desde una API
     * @param {string} clienteId - ID del cliente
     * @returns {Promise}
     */
    static async cargarClienteDesdeAPI(clienteId) {
        try {
            const response = await fetch(`/api/clientes/${clienteId}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            this.clienteData = data;
            this.actualizarUI();
            return data;
        } catch (error) {
            console.error('Error al cargar cliente:', error);
        }
    }

    /**
     * Cargar órdenes desde API
     * @param {string} clienteId - ID del cliente
     * @returns {Promise}
     */
    static async cargarOrdenesDesdeAPI(clienteId) {
        try {
            const response = await fetch(`/api/clientes/${clienteId}/ordenes`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            this.ordenes = data;
            this.actualizarTablaOrdenes();
            return data;
        } catch (error) {
            console.error('Error al cargar órdenes:', error);
        }
    }

    /**
     * Actualizar UI con datos del cliente
     */
    static actualizarUI() {
        // Actualizar encabezado
        const clienteTitle = document.querySelector('.client-subtitle');
        if (clienteTitle) {
            clienteTitle.innerHTML = `<strong>${this.clienteData.nombre} ${this.clienteData.apellido1} ${this.clienteData.apellido2}</strong>`;
        }

        // Actualizar tarjeta de información general
        this.actualizarTarjetaInfo();
    }

    /**
     * Actualizar tarjeta de información general
     */
    static actualizarTarjetaInfo() {
        const infoCards = document.querySelectorAll('.info-card');
        
        // Primera tarjeta - Info General
        if (infoCards[0]) {
            const filas = infoCards[0].querySelectorAll('.info-row');
            if (filas[0]) filas[0].innerHTML = `
                <span class="info-label">Estado</span>
                <span class="badge badge-success">${this.clienteData.estado}</span>
            `;
            if (filas[3]) filas[3].innerHTML = `
                <span class="info-label">No. Identificación</span>
                <span class="info-value">${this.clienteData.id}</span>
            `;
        }
    }

    /**
     * Actualizar tabla de órdenes
     */
    static actualizarTablaOrdenes() {
        const tbody = document.querySelector('#tab-ordenes .data-table tbody');
        if (!tbody) return;

        tbody.innerHTML = this.ordenes.map(orden => `
            <tr>
                <td><strong>#${orden.id}</strong></td>
                <td>${orden.fecha}</td>
                <td><span class="badge badge-${this.getEstadoBadgeClass(orden.estado)}">${orden.estado}</span></td>
                <td>${orden.tipo}</td>
                <td>${orden.total}</td>
                <td>
                    <div class="action-buttons">
                        <a href="#" class="btn btn-primary btn-sm" onclick="return false;">
                            <i class="fas fa-eye"></i> Ver
                        </a>
                        <a href="#" class="btn btn-secondary btn-sm" onclick="return false;">
                            <i class="fas fa-edit"></i> Editar
                        </a>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Actualizar tabla de llamadas
     */
    static actualizarTablaLlamadas() {
        const tbody = document.querySelector('#tab-llamadas .data-table tbody');
        if (!tbody) return;

        tbody.innerHTML = this.llamadas.map(llamada => `
            <tr>
                <td>${llamada.fecha}</td>
                <td><span class="badge badge-info">${llamada.motivo}</span></td>
                <td>${llamada.usuario}</td>
                <td>${llamada.comentarios}</td>
                <td>
                    <div class="action-buttons">
                        <a href="#" class="btn btn-primary btn-sm" onclick="return false;">
                            <i class="fas fa-eye"></i> Ver
                        </a>
                        <a href="#" class="btn btn-secondary btn-sm" onclick="return false;">
                            <i class="fas fa-edit"></i> Editar
                        </a>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Actualizar tabla de resultados
     */
    static actualizarTablaResultados() {
        const tbody = document.querySelector('#tab-resultados .data-table tbody');
        if (!tbody) return;

        tbody.innerHTML = this.resultados.map(resultado => `
            <tr>
                <td>${resultado.fecha}</td>
                <td>${resultado.tipo}</td>
                <td><span class="badge badge-${resultado.estado === 'Completado' ? 'success' : 'warning'}">${resultado.estado}</span></td>
                <td>${resultado.valor}</td>
                <td>${resultado.referencia}</td>
                <td>
                    <div class="action-buttons">
                        <a href="#" class="btn btn-primary btn-sm" onclick="return false;">
                            <i class="fas fa-download"></i> PDF
                        </a>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Obtener clase CSS para badge de estado
     */
    static getEstadoBadgeClass(estado) {
        const estadoMap = {
            'Completado': 'success',
            'Pendiente': 'warning',
            'Cancelado': 'danger',
            'En Proceso': 'info'
        };
        return estadoMap[estado] || 'info';
    }

    /**
     * Inicializar todas las tablas
     */
    static inicializar() {
        this.actualizarTablaOrdenes();
        this.actualizarTablaLlamadas();
        this.actualizarTablaResultados();
        this.actualizarUI();
        console.log('ClienteDataManager inicializado');
    }
}

// Inicializar cuando el documento está listo
document.addEventListener('DOMContentLoaded', function() {
    ClienteDataManager.inicializar();
});

/**
 * Ejemplos de uso:
 * 
 * 1. Cargar datos desde una API:
 *    ClienteDataManager.cargarClienteDesdeAPI('181256');
 * 
 * 2. Acceder a datos:
 *    console.log(ClienteDataManager.clienteData);
 * 
 * 3. Actualizar una tabla específica:
 *    ClienteDataManager.actualizarTablaOrdenes();
 * 
 * 4. Agregar nueva llamada:
 *    ClienteDataManager.llamadas.push({
 *        fecha: new Date().toLocaleString(),
 *        motivo: "Nueva llamada",
 *        usuario: "USER NAME",
 *        comentarios: "..."
 *    });
 *    ClienteDataManager.actualizarTablaLlamadas();
 */
