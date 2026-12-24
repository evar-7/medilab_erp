// Mock server
// Simula el comportamiento del servidor Rails para:
// 1. Peticiones DELETE de los items de la orden (/orders/:id/order_items/:item_id) con sessionStorage.
// 2. Endpoints de registros de llamadas (/clients/:id/tab?v=call_records y /clients/:id/call_records/*)
//    sincronizados con el mismo localStorage de llamadas-manager.js.

(function () {
    const deletedItemsKey = 'medilab_deleted_items';
    const DEFAULT_CLIENT_ID = '174546';
    const CALLS_STORAGE_PREFIX = 'medilab_cliente_llamadas_';
    const CALL_RECORDS_CACHE_PREFIX = 'call_records_client_';
    const MOTIVOS_LLAMADA = [
        'Seguimiento venta',
        'Confirmación de cita',
        'Aclaración de dudas',
        'Cobro',
        'Otro'
    ];

    function obtenerLlamadasIniciales() {
        return [
            {
                id: 1,
                fecha: '2026-10-19 02:30 PM',
                motivo: 'Seguimiento venta',
                usuario: 'USER',
                comentarios: 'Se confirmó el presupuesto de la orden #1788543 con 15 exámenes de laboratorio.'
            },
            {
                id: 2,
                fecha: '2026-10-19 05:45 PM',
                motivo: 'Confirmación de cita',
                usuario: 'USER',
                comentarios: 'Paciente confirmó fecha para pago y toma de muestras del presupuesto #1788543.'
            }
        ];
    }

    function escaparHtml(texto) {
        return String(texto ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatearFechaActual() {
        const ahora = new Date();
        const anio = ahora.getFullYear();
        const mes = String(ahora.getMonth() + 1).padStart(2, '0');
        const dia = String(ahora.getDate()).padStart(2, '0');
        let horas = ahora.getHours();
        const minutos = String(ahora.getMinutes()).padStart(2, '0');
        const ampm = horas >= 12 ? 'PM' : 'AM';
        if (horas > 12) horas -= 12;
        else if (horas === 0) horas = 12;
        return `${anio}-${mes}-${dia} ${String(horas).padStart(2, '0')}:${minutos} ${ampm}`;
    }

    function getCallsStorageKey(clientId) {
        return `${CALLS_STORAGE_PREFIX}${clientId || DEFAULT_CLIENT_ID}`;
    }

    function leerLlamadas(clientId) {
        try {
            const raw = localStorage.getItem(getCallsStorageKey(clientId));
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (_) {}
        return obtenerLlamadasIniciales();
    }

    function guardarLlamadas(clientId, lista) {
        const id = clientId || DEFAULT_CLIENT_ID;
        localStorage.setItem(getCallsStorageKey(id), JSON.stringify(lista));
        localStorage.removeItem(`${CALL_RECORDS_CACHE_PREFIX}${id}`);

        if (window.llamadasManager && id === DEFAULT_CLIENT_ID) {
            window.llamadasManager.llamadas = lista;
            if (typeof window.actualizarTablaLlamadas === 'function') {
                window.actualizarTablaLlamadas();
            }
        }
    }

    function construirOpcionesMotivo(valorSeleccionado) {
        const opciones = [...MOTIVOS_LLAMADA];
        if (valorSeleccionado && !opciones.includes(valorSeleccionado)) {
            opciones.unshift(valorSeleccionado);
        }
        return [
            '<option value="">Seleccionar motivo...</option>',
            ...opciones.map((motivo) => {
                const selected = motivo === valorSeleccionado ? ' selected' : '';
                return `<option value="${escaparHtml(motivo)}"${selected}>${escaparHtml(motivo)}</option>`;
            })
        ].join('');
    }

    function construirHtmlTablaLlamadas(clientId) {
        const llamadas = leerLlamadas(clientId);
        const filas = llamadas.map((item) => `
            <tr>
                <td>${escaparHtml(item.fecha)}</td>
                <td>${escaparHtml(item.motivo)}</td>
                <td>${escaparHtml(item.usuario || 'USER')}</td>
                <td>${escaparHtml(item.comentarios)}</td>
                <td>
                    <a href="/clients/${clientId}/call_records/${item.id}" data-remote="true">Ver</a>
                    <a href="/clients/${clientId}/call_records/${item.id}/edit" data-remote="true">Editar</a>
                </td>
            </tr>
        `).join('');

        return `
            <div class="table-responsive">
                <table class="table table-bordered table-striped table-sm">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Motivo de Llamada</th>
                            <th>Usuario</th>
                            <th>Comentarios</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filas}
                    </tbody>
                </table>
            </div>
        `;
    }

    function generarScriptModalDialog(modalHtml) {
        return `(function () {
            var dialog = document.getElementById('dialog');
            if (!dialog) {
                dialog = document.createElement('div');
                dialog.id = 'dialog';
                document.body.appendChild(dialog);
            }
            dialog.innerHTML = ${JSON.stringify(modalHtml)};
            var modalEl = dialog.querySelector('.modal');
            if (!modalEl) return;

            function cerrarDialogModal() {
                if (window.jQuery && window.jQuery(modalEl).modal) {
                    window.jQuery(modalEl).modal('hide');
                } else {
                    modalEl.style.display = 'none';
                    modalEl.classList.remove('show', 'in');
                    if (!document.querySelector('#modalRegistrosLlamadas.show')) {
                        document.body.classList.remove('modal-open');
                    }
                    var ownBackdrop = document.querySelector('.modal-backdrop[data-mock-dialog="true"]');
                    if (ownBackdrop) ownBackdrop.remove();
                }
                dialog.innerHTML = '';
            }

            modalEl.querySelectorAll('[data-dismiss="modal"], .close').forEach(function (btn) {
                btn.addEventListener('click', function (e) {
                    e.preventDefault();
                    cerrarDialogModal();
                });
            });

            modalEl.addEventListener('click', function (e) {
                if (e.target === modalEl) {
                    cerrarDialogModal();
                }
            });

            if (window.jQuery && window.jQuery(modalEl).modal) {
                window.jQuery(modalEl).modal('show');
            } else {
                var oldBackdrop = document.querySelector('.modal-backdrop[data-mock-dialog="true"]');
                if (oldBackdrop) oldBackdrop.remove();
                var backdrop = document.createElement('div');
                backdrop.className = 'modal-backdrop fade show';
                backdrop.setAttribute('data-mock-dialog', 'true');
                backdrop.style.zIndex = '2147483646';
                document.body.appendChild(backdrop);

                modalEl.style.display = 'block';
                modalEl.style.zIndex = '2147483647';
                modalEl.classList.add('show', 'in');
                document.body.classList.add('modal-open');
            }
        })();`;
    }

    function construirModalVerLlamada(registro) {
        const modalHtml = `
            <div class="modal fade" tabindex="-1" role="dialog" aria-modal="true">
                <div class="modal-dialog" role="document">
                    <div class="modal-content">
                        <div class="modal-header bg-info text-white">
                            <h5 class="modal-title"><i class="fa fa-phone"></i> Detalles de Llamada #${escaparHtml(registro.id)}</h5>
                            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Cerrar">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div class="modal-body">
                            <div class="form-group">
                                <label>Fecha</label>
                                <input type="text" class="form-control" value="${escaparHtml(registro.fecha)}" disabled>
                            </div>
                            <div class="form-group">
                                <label>Motivo de Llamada</label>
                                <input type="text" class="form-control" value="${escaparHtml(registro.motivo)}" disabled>
                            </div>
                            <div class="form-group">
                                <label>Usuario</label>
                                <input type="text" class="form-control" value="${escaparHtml(registro.usuario || 'USER')}" disabled>
                            </div>
                            <div class="form-group">
                                <label>Comentarios</label>
                                <textarea class="form-control" rows="4" disabled>${escaparHtml(registro.comentarios)}</textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Cerrar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        return generarScriptModalDialog(modalHtml);
    }

    function construirModalFormularioLlamada(clientId, registro) {
        const esEdicion = Boolean(registro);
        const titulo = esEdicion ? `Editar Llamada #${escaparHtml(registro.id)}` : 'Agregar Registro de Llamada';
        const actionUrl = esEdicion
            ? `/clients/${clientId}/call_records/${registro.id}`
            : `/clients/${clientId}/call_records`;
        const metodoHidden = esEdicion ? '<input type="hidden" name="_method" value="patch">' : '';
        const fechaValor = esEdicion ? registro.fecha : formatearFechaActual();
        const motivoValor = esEdicion ? registro.motivo : '';
        const comentariosValor = esEdicion ? registro.comentarios : '';
        const textoGuardar = esEdicion ? 'Guardar Cambios' : 'Guardar Llamada';

        const modalHtml = `
            <div class="modal fade" tabindex="-1" role="dialog" aria-modal="true">
                <div class="modal-dialog" role="document">
                    <div class="modal-content">
                        <form action="${actionUrl}" method="post" data-remote="true">
                            ${metodoHidden}
                            <input type="hidden" name="call_record[fecha]" value="${escaparHtml(fechaValor)}">
                            <div class="modal-header bg-info text-white">
                                <h5 class="modal-title"><i class="fa ${esEdicion ? 'fa-edit' : 'fa-plus'}"></i> ${titulo}</h5>
                                <button type="button" class="close text-white" data-dismiss="modal" aria-label="Cerrar">
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                            <div class="modal-body">
                                <div class="form-group">
                                    <label>Fecha de Llamada</label>
                                    <input type="text" class="form-control" value="${escaparHtml(fechaValor)}" disabled>
                                </div>
                                <div class="form-group">
                                    <label>Motivo de Llamada</label>
                                    <select class="form-control" name="call_record[motivo]" required>
                                        ${construirOpcionesMotivo(motivoValor)}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Comentarios</label>
                                    <textarea class="form-control" name="call_record[comentarios]" rows="4" placeholder="Ingrese los detalles de la llamada..." required>${escaparHtml(comentariosValor)}</textarea>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Cancelar</button>
                                <button type="submit" class="btn btn-primary btn-sm">${textoGuardar}</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
        return generarScriptModalDialog(modalHtml);
    }

    async function extraerCamposBody(body) {
        const campos = {};
        if (!body) return campos;

        if (typeof FormData !== 'undefined' && body instanceof FormData) {
            body.forEach((value, key) => {
                campos[key] = typeof value === 'string' ? value : String(value);
            });
            return campos;
        }

        if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) {
            body.forEach((value, key) => {
                campos[key] = value;
            });
            return campos;
        }

        if (typeof body === 'string') {
            const trimmed = body.trim();
            if (trimmed.startsWith('{')) {
                try {
                    return JSON.parse(trimmed);
                } catch (_) {}
            }
            const params = new URLSearchParams(trimmed);
            params.forEach((value, key) => {
                campos[key] = value;
            });
        }

        return campos;
    }

    function obtenerCampo(campos, nombres, fallback = '') {
        for (const nombre of nombres) {
            if (campos[nombre] !== undefined && campos[nombre] !== null && String(campos[nombre]).trim() !== '') {
                return String(campos[nombre]).trim();
            }
        }
        return fallback;
    }

    async function manejarPeticionLlamadas(urlObj, method, body) {
        const pathname = urlObj.pathname;

        // 1. GET /clients/:id/tab?v=call_records
        const matchTab = pathname.match(/\/clients\/(\d+)\/tab\/?$/);
        if (matchTab && method === 'GET' && urlObj.searchParams.get('v') === 'call_records') {
            const clientId = matchTab[1];
            console.log('%c[MOCK SERVER] GET /clients/' + clientId + '/tab?v=call_records', 'color: #0284c7; font-weight: bold;');
            await new Promise((r) => setTimeout(r, 120));
            return new Response(construirHtmlTablaLlamadas(clientId), {
                status: 200,
                headers: { 'Content-Type': 'text/html; charset=utf-8' }
            });
        }

        // 2. GET /clients/:id/call_records/new
        const matchNew = pathname.match(/\/clients\/(\d+)\/call_records\/new\/?$/);
        if (matchNew && method === 'GET') {
            const clientId = matchNew[1];
            console.log('%c[MOCK SERVER] GET /clients/' + clientId + '/call_records/new', 'color: #0284c7; font-weight: bold;');
            await new Promise((r) => setTimeout(r, 100));
            return new Response(construirModalFormularioLlamada(clientId, null), {
                status: 200,
                headers: { 'Content-Type': 'text/javascript; charset=utf-8' }
            });
        }

        // 3. GET /clients/:id/call_records/:recordId/edit
        const matchEdit = pathname.match(/\/clients\/(\d+)\/call_records\/(\d+)\/edit\/?$/);
        if (matchEdit && method === 'GET') {
            const clientId = matchEdit[1];
            const recordId = parseInt(matchEdit[2], 10);
            const registro = leerLlamadas(clientId).find((item) => Number(item.id) === recordId);
            if (!registro) {
                return new Response('alert("Registro de llamada no encontrado.");', {
                    status: 404,
                    headers: { 'Content-Type': 'text/javascript; charset=utf-8' }
                });
            }
            console.log('%c[MOCK SERVER] GET /clients/' + clientId + '/call_records/' + recordId + '/edit', 'color: #0284c7; font-weight: bold;');
            await new Promise((r) => setTimeout(r, 100));
            return new Response(construirModalFormularioLlamada(clientId, registro), {
                status: 200,
                headers: { 'Content-Type': 'text/javascript; charset=utf-8' }
            });
        }

        // 4. POST /clients/:id/call_records (crear llamada)
        const matchCollection = pathname.match(/\/clients\/(\d+)\/call_records\/?$/);
        if (matchCollection && method === 'POST') {
            const clientId = matchCollection[1];
            const campos = await extraerCamposBody(body);
            const motivo = obtenerCampo(campos, ['call_record[motivo]', 'motivo', 'call_record[reason]', 'reason']);
            const comentarios = obtenerCampo(campos, ['call_record[comentarios]', 'comentarios', 'call_record[comments]', 'comments']);
            const fecha = obtenerCampo(campos, ['call_record[fecha]', 'fecha'], formatearFechaActual());
            const usuario = obtenerCampo(campos, ['call_record[usuario]', 'usuario'], 'USER');

            if (!motivo || !comentarios) {
                return new Response(JSON.stringify({ status: 'error', message: 'Complete motivo y comentarios.' }), {
                    status: 422,
                    headers: { 'Content-Type': 'application/json' }
                });
            }

            const llamadas = leerLlamadas(clientId);
            const nuevoId = Math.max(...llamadas.map((l) => Number(l.id) || 0), 0) + 1;
            const nuevaLlamada = {
                id: nuevoId,
                fecha,
                motivo,
                usuario,
                comentarios
            };
            llamadas.unshift(nuevaLlamada);
            guardarLlamadas(clientId, llamadas);

            console.log('%c[MOCK SERVER] POST /clients/' + clientId + '/call_records -> creada #' + nuevoId, 'color: green; font-weight: bold;');
            await new Promise((r) => setTimeout(r, 120));
            return new Response(JSON.stringify({ status: 'ok', call_record: nuevaLlamada }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // 5. GET / PATCH / PUT / DELETE /clients/:id/call_records/:recordId
        const matchItem = pathname.match(/\/clients\/(\d+)\/call_records\/(\d+)\/?$/);
        if (matchItem) {
            const clientId = matchItem[1];
            const recordId = parseInt(matchItem[2], 10);
            const campos = method === 'GET' ? {} : await extraerCamposBody(body);
            const metodoEfectivo = (campos._method ? String(campos._method) : method).toUpperCase();

            if (metodoEfectivo === 'GET') {
                const registro = leerLlamadas(clientId).find((item) => Number(item.id) === recordId);
                if (!registro) {
                    return new Response('alert("Registro de llamada no encontrado.");', {
                        status: 404,
                        headers: { 'Content-Type': 'text/javascript; charset=utf-8' }
                    });
                }
                console.log('%c[MOCK SERVER] GET /clients/' + clientId + '/call_records/' + recordId, 'color: #0284c7; font-weight: bold;');
                await new Promise((r) => setTimeout(r, 100));
                return new Response(construirModalVerLlamada(registro), {
                    status: 200,
                    headers: { 'Content-Type': 'text/javascript; charset=utf-8' }
                });
            }

            if (metodoEfectivo === 'PATCH' || metodoEfectivo === 'PUT' || metodoEfectivo === 'POST') {
                const llamadas = leerLlamadas(clientId);
                const registro = llamadas.find((item) => Number(item.id) === recordId);
                if (!registro) {
                    return new Response(JSON.stringify({ status: 'error', message: 'Registro no encontrado.' }), {
                        status: 404,
                        headers: { 'Content-Type': 'application/json' }
                    });
                }

                const motivo = obtenerCampo(campos, ['call_record[motivo]', 'motivo', 'call_record[reason]', 'reason'], registro.motivo);
                const comentarios = obtenerCampo(campos, ['call_record[comentarios]', 'comentarios', 'call_record[comments]', 'comments'], registro.comentarios);
                registro.motivo = motivo;
                registro.comentarios = comentarios;
                guardarLlamadas(clientId, llamadas);

                console.log('%c[MOCK SERVER] ' + metodoEfectivo + ' /clients/' + clientId + '/call_records/' + recordId + ' -> actualizada', 'color: green; font-weight: bold;');
                await new Promise((r) => setTimeout(r, 120));
                return new Response(JSON.stringify({ status: 'ok', call_record: registro }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            }

            if (metodoEfectivo === 'DELETE') {
                const llamadas = leerLlamadas(clientId);
                const restantes = llamadas.filter((item) => Number(item.id) !== recordId);
                guardarLlamadas(clientId, restantes);

                console.log('%c[MOCK SERVER] DELETE /clients/' + clientId + '/call_records/' + recordId, 'color: green; font-weight: bold;');
                await new Promise((r) => setTimeout(r, 120));
                return new Response(JSON.stringify({ status: 'ok', deleted: recordId }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            }
        }

        return null;
    }

    // 1. Restaurar estado de filas eliminadas desde sessionStorage al cargar la pagina
    function applyDeletedRows() {
        try {
            const deletedIds = JSON.parse(sessionStorage.getItem(deletedItemsKey) || '[]');
            if (deletedIds.length > 0) {
                deletedIds.forEach((id) => {
                    const row = document.querySelector('tr[data-item-id="' + id + '"]') ||
                                document.querySelector('a[href*="/order_items/' + id + '"]')?.closest('tr');
                    if (row) row.remove();
                });
                const lineasBadge = document.querySelector('.card-header .badge-purple');
                if (lineasBadge) {
                    const restantes = document.querySelectorAll('tbody tr.order-item-row').length;
                    lineasBadge.textContent = restantes + ' LINEAS';
                }
            }
        } catch (_) {}
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyDeletedRows);
    } else {
        applyDeletedRows();
    }

    // 2. Interceptar fetch para simular respuestas del servidor (order_items y call_records)
    const originalFetch = window.fetch;
    window.fetch = async function (url, options) {
        const urlStr = typeof url === 'string' ? url : (url && url.url ? url.url : String(url));
        const method = ((options && options.method) || (url && url.method) || 'GET').toUpperCase();
        const body = options && options.body !== undefined ? options.body : undefined;

        if (urlStr.includes('/order_items/')) {
            const match = urlStr.match(/\/order_items\/(\d+)/);
            const itemId = match ? match[1] : null;

            console.log('%c[MOCK SERVER] Peticion DELETE simulada para item #' + itemId, 'color: green; font-weight: bold;');
            // Simula latencia de red de 150ms para ver la animacion por lotes
            await new Promise((r) => setTimeout(r, 150));

            if (itemId) {
                const currentDeleted = JSON.parse(sessionStorage.getItem(deletedItemsKey) || '[]');
                if (!currentDeleted.includes(itemId)) {
                    currentDeleted.push(itemId);
                    sessionStorage.setItem(deletedItemsKey, JSON.stringify(currentDeleted));
                }
            }

            return new Response(JSON.stringify({ status: 'ok', deleted: itemId }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (urlStr.includes('/clients/')) {
            try {
                const parsedUrl = new URL(urlStr, window.location.origin);
                const mockResponse = await manejarPeticionLlamadas(parsedUrl, method, body);
                if (mockResponse) {
                    return mockResponse;
                }
            } catch (err) {
                console.error('[MOCK SERVER] Error procesando ruta de llamadas:', err);
            }
        }

        return originalFetch.apply(this, arguments);
    };

    // 3. Manejador de clics para la "X" individual de cada fila
    document.addEventListener('click', async function (e) {
        const btn = e.target.closest('a.btn-danger.btn-sm[data-method="delete"]');
        if (!btn) return;

        e.preventDefault();

        const url = btn.getAttribute('href');
        if (!url || url === '#') return;

        const confirmMsg = btn.getAttribute('data-confirm') || 'Seguro que desea eliminar el record?';
        if (!confirm(confirmMsg)) return;

        btn.style.pointerEvents = 'none';
        btn.innerHTML = '<span class="fa fa-spinner fa-spin"></span>';

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
            const data = new FormData();
            data.append('_method', 'delete');
            if (csrfToken) data.append('authenticity_token', csrfToken);

            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'X-CSRF-Token': csrfToken,
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: data
            });

            if (res.ok) {
                const tr = btn.closest('tr');
                if (tr) {
                    tr.style.transition = 'opacity 0.25s, transform 0.25s';
                    tr.style.opacity = '0';
                    tr.style.transform = 'translateX(20px)';
                    setTimeout(() => {
                        tr.remove();
                        const lineasBadge = document.querySelector('.card-header .badge-purple');
                        if (lineasBadge) {
                            const restantes = document.querySelectorAll('tbody tr.order-item-row').length;
                            lineasBadge.textContent = restantes + ' LINEAS';
                        }
                    }, 250);
                }
            } else {
                alert('Error en servidor al eliminar la fila.');
                btn.style.pointerEvents = 'auto';
                btn.innerHTML = '<span class="fa fa-times"></span>';
            }
        } catch (err) {
            console.error('Error al borrar fila:', err);
            alert('Error de red al eliminar la fila.');
            btn.style.pointerEvents = 'auto';
            btn.innerHTML = '<span class="fa fa-times"></span>';
        }
    });

    // Funcion global para reiniciar datos en la prueba
    if (typeof window.restablecerDatosPrueba !== 'function') {
        window.restablecerDatosPrueba = function () {
            sessionStorage.removeItem(deletedItemsKey);
            localStorage.removeItem(`${CALL_RECORDS_CACHE_PREFIX}${DEFAULT_CLIENT_ID}`);
            window.location.reload();
        };
    }
})();
