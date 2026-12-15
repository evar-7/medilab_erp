// ==UserScript==
// @name         MediLab ERP - Suite de Automatización (Demo)
// @namespace    https://evar-7.github.io/medilab_erp/
// @version      1.1.0
// @description  Suite unificada para el sandbox MediLab ERP: Panel central de botones, Borrado por lotes, Comparador de paquetes, Módulo de registros de llamadas y Modo Oscuro con motor Dark Reader.
// @author       evar-7
// @match        https://evar-7.github.io/medilab_erp/*
// @match        http://localhost:*/*
// @match        http://127.0.0.1:*/*
// @downloadURL  https://evar-7.github.io/medilab_erp/userscripts/medilab-suite.user.js
// @updateURL    https://evar-7.github.io/medilab_erp/userscripts/medilab-suite.user.js
// @require      https://cdn.jsdelivr.net/npm/darkreader@4/darkreader.min.js
// @require      https://cdn.jsdelivr.net/npm/driver.js@1.3.9/dist/driver.min.js
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    // Evitar doble ejecución si la suite ya fue cargada (Tampermonkey + cargador demo)
    if (window.__MEDILAB_SUITE_LOADED__) return;
    window.__MEDILAB_SUITE_LOADED__ = true;

    const STORAGE_PREFIX = 'medilab_suite_';
    const CALLS_STORAGE_KEY = 'medilab_cliente_llamadas_174546';

    // =========================================================================
    // UTILIDADES COMPARTIDAS (compatibles con Tampermonkey y modo demo web)
    // =========================================================================
    const Storage = {
        get(key, fallback = null) {
            if (typeof GM_getValue === 'function') {
                return GM_getValue(key, fallback);
            }
            try {
                const raw = localStorage.getItem(STORAGE_PREFIX + key);
                return raw === null ? fallback : JSON.parse(raw);
            } catch (_) {
                return fallback;
            }
        },
        set(key, value) {
            if (typeof GM_setValue === 'function') {
                GM_setValue(key, value);
                return;
            }
            try {
                localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
            } catch (_) {}
        }
    };

    function registerMenuCommand(label, callback) {
        if (typeof GM_registerMenuCommand === 'function') {
            GM_registerMenuCommand(label, callback);
        }
    }

    function onReady(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn, { once: true });
        } else {
            fn();
        }
    }

    function escaparHtml(texto) {
        if (texto === null || texto === undefined) return '';
        const div = document.createElement('div');
        div.textContent = String(texto);
        return div.innerHTML;
    }

    function limpiarTexto(texto) {
        if (!texto) return '';
        return String(texto)
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function esVistaOrden() {
        return document.querySelectorAll('tr.order-item-row').length > 0 ||
            Boolean(document.getElementById('modalInfoCliente'));
    }

    function esVistaCliente() {
        return document.body.classList.contains('client-page') ||
            /\/pages\/cliente\.html/i.test(window.location.pathname) ||
            /\/clients\/\d+/i.test(window.location.pathname);
    }

    function puedeMostrarLlamadas() {
        return esVistaOrden() || esVistaCliente();
    }

    // =========================================================================
    // CATÁLOGO FICTICIO DE DEMO (MediLab ERP)
    // =========================================================================
    const CATALOGO_DEMO_MEDILAB = [
        {
            nombre: 'Chequeo MediLab Integral Plus',
            examenes: [
                'Perfil de Lípidos (@)',
                '25-OH vitamina D total, suero',
                'Hemograma completo (@)',
                'Examen general de orina, EGO',
                'Glucosa en ayunas, suero (@)',
                'Creatinina, suero (@)',
                'Nitrógeno ureico, suero (@)',
                'TSH, suero (@)',
                'ALT, Alanina aminotransferasa, suero (@)',
                'AST, Aspartato aminotransferasa, suero (@)',
                'Bilirrubina total y fraccionada, suero',
                'Ácido úrico, suero (@)',
                'GGT, Gammaglutamil transferasa, suero'
            ]
        },
        {
            nombre: 'Perfil MediLab Preventivo Base',
            examenes: [
                'Perfil de Lípidos (@)',
                'Examen general de orina, EGO',
                'Hemograma completo (@)',
                'Nitrógeno ureico, suero (@)',
                'Creatinina, suero (@)',
                'Glucosa en ayunas, suero (@)'
            ]
        },
        {
            nombre: 'Perfil MediLab Hepático Básico',
            examenes: [
                'ALT, Alanina aminotransferasa, suero (@)',
                'AST, Aspartato aminotransferasa, suero (@)',
                'Bilirrubina total y fraccionada, suero',
                'Fosfatasa alcalina, ALKP, suero'
            ]
        },
        {
            nombre: 'Perfil MediLab Tiroides Completo',
            examenes: [
                'TSH, suero (@)',
                'T4 libre (FT4), suero',
                'T3 libre (FT3), suero'
            ]
        },
        {
            nombre: 'Perfil MediLab Metabólico Avanzado',
            examenes: [
                'Glucosa en ayunas, suero (@)',
                'Creatinina, suero (@)',
                'Nitrógeno ureico, suero (@)',
                'Electrolitos, suero',
                'ALT, Alanina aminotransferasa, suero (@)',
                'AST, Aspartato aminotransferasa, suero (@)',
                'Bilirrubina total y fraccionada, suero',
                'Fosfatasa alcalina, ALKP, suero',
                'Calcio, suero'
            ]
        },
        {
            nombre: 'Perfil MediLab Renal Básico',
            examenes: [
                'Creatinina, suero (@)',
                'Nitrógeno ureico, suero (@)',
                'Examen general de orina, EGO',
                'Microalbuminuria, orina al azar'
            ]
        },
        {
            nombre: 'Control MediLab Bienestar & Energía',
            examenes: [
                '25-OH vitamina D total, suero',
                'Hemograma completo (@)',
                'TSH, suero (@)',
                'T4 libre (FT4), suero',
                'Glucosa en ayunas, suero (@)',
                'Vitamina B12 activa, suero',
                'Ferritina, suero'
            ]
        }
    ];

    // =========================================================================
    // MÓDULO 1: BORRADO POR LOTES PARA GRID
    // =========================================================================
    let tablaCorrectaGlobal = null;

    function buscarTablaPruebas() {
        const tarjetas = document.querySelectorAll('.card');
        for (const card of tarjetas) {
            const header = card.querySelector('.card-header');
            if (header && header.textContent.includes('Pruebas')) {
                const t = card.querySelector('table');
                if (t && t.querySelector('tbody tr.order-item-row')) {
                    return t;
                }
            }
        }

        const tablas = document.querySelectorAll('table');
        for (const t of tablas) {
            if (t.querySelector('tbody tr.order-item-row') && t.querySelector('a[data-method="delete"]')) {
                return t;
            }
        }

        return null;
    }

    function aplicarCheckboxesBorrado() {
        const tablaCorrecta = buscarTablaPruebas();
        if (!tablaCorrecta) return;
        if (tablaCorrecta.classList.contains('script-borrado-aplicado')) return;

        const filas = tablaCorrecta.querySelectorAll('tbody tr');
        const hayFilasValidas = Array.from(filas).some((tr) => {
            const botonFila = tr.querySelector('a.btn-danger.btn-sm[data-method="delete"]');
            return !tr.classList.contains('bg-danger') && botonFila;
        });

        if (!hayFilasValidas) return;

        let filasValidasEncontradas = 0;

        filas.forEach((tr) => {
            if (tr.querySelector('.chk-fila-borrar') || tr.querySelector('.td-relleno-borrar')) return;

            const botonFila = tr.querySelector('a.btn-danger.btn-sm[data-method="delete"]');
            const nuevoTd = document.createElement('td');
            nuevoTd.style.textAlign = 'center';
            nuevoTd.style.verticalAlign = 'middle';

            if (tr.classList.contains('bg-danger') || !botonFila) {
                nuevoTd.className = 'td-relleno-borrar';
                nuevoTd.innerHTML = '';
            } else {
                filasValidasEncontradas++;
                nuevoTd.className = 'td-chk-container';
                nuevoTd.innerHTML = '<input type="checkbox" class="chk-fila-borrar" style="cursor:pointer;" aria-label="Seleccionar fila para borrar">';

                const chkFila = nuevoTd.querySelector('.chk-fila-borrar');
                chkFila.addEventListener('change', () => {
                    const todosLosChks = tablaCorrecta.querySelectorAll('.chk-fila-borrar');
                    const chksMarcados = tablaCorrecta.querySelectorAll('.chk-fila-borrar:checked');
                    const masterChk = document.getElementById('chk-master-borrar');
                    if (masterChk) {
                        masterChk.checked = todosLosChks.length > 0 && todosLosChks.length === chksMarcados.length;
                    }
                });
            }

            tr.insertBefore(nuevoTd, tr.firstChild);
        });

        if (filasValidasEncontradas === 0) return;

        tablaCorrecta.classList.add('script-borrado-aplicado');
        tablaCorrectaGlobal = tablaCorrecta;

        const filaCabecera = tablaCorrecta.querySelector('thead tr');
        if (filaCabecera && !filaCabecera.querySelector('#chk-master-borrar')) {
            const nuevoTh = document.createElement('th');
            nuevoTh.style.width = '40px';
            nuevoTh.style.textAlign = 'center';
            nuevoTh.innerHTML = '<input type="checkbox" id="chk-master-borrar" style="cursor:pointer;" title="Seleccionar todo" aria-label="Seleccionar todas las filas">';
            filaCabecera.insertBefore(nuevoTh, filaCabecera.firstChild);

            document.getElementById('chk-master-borrar').addEventListener('change', (e) => {
                const chks = tablaCorrecta.querySelectorAll('.chk-fila-borrar');
                chks.forEach((c) => {
                    c.checked = e.target.checked;
                });
            });
        }
    }

    function inicializarModuloBorrado() {
        window.addEventListener('tm-borrar-masivo', async () => {
            if (!tablaCorrectaGlobal) {
                aplicarCheckboxesBorrado();
            }
            if (!tablaCorrectaGlobal) {
                alert('No se detectó ninguna tabla válida con elementos para eliminar.');
                return;
            }

            const btnMasivo = document.getElementById('btn-borrar-masivo-grid');
            const checkboxesSeleccionados = tablaCorrectaGlobal.querySelectorAll('.chk-fila-borrar:checked');
            const elementosABorrar = [];

            checkboxesSeleccionados.forEach((chk) => {
                const tr = chk.closest('tr');
                const btn = tr ? tr.querySelector('a.btn-danger.btn-sm[data-method="delete"]') : null;
                if (btn && btn.getAttribute('href') && btn.getAttribute('href') !== '#') {
                    elementosABorrar.push({ tr, url: btn.getAttribute('href') });
                }
            });

            if (elementosABorrar.length === 0) {
                alert('Selecciona al menos una línea válida para borrar.');
                return;
            }

            if (!confirm(`¿Eliminar ${elementosABorrar.length} elemento(s) seleccionado(s)?`)) {
                return;
            }

            const htmlOriginalBtn = btnMasivo ? btnMasivo.innerHTML : '';
            if (btnMasivo) {
                btnMasivo.disabled = true;
                btnMasivo.style.opacity = '0.6';
            }

            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content ||
                document.querySelector('input[name="authenticity_token"]')?.value;

            const total = elementosABorrar.length;
            let borradosExitosos = 0;
            let errores = 0;
            const tamanoLote = 3;

            for (let i = 0; i < total; i += tamanoLote) {
                const loteActual = elementosABorrar.slice(i, i + tamanoLote);

                if (btnMasivo) {
                    btnMasivo.innerHTML = `<i class="fa fa-spinner fa-spin" style="margin-right: 6px;"></i> <span>(${Math.min(i + tamanoLote, total)}/${total})</span>`;
                }

                const promesasLote = loteActual.map(async (item) => {
                    try {
                        const data = new FormData();
                        data.append('_method', 'delete');
                        if (csrfToken) data.append('authenticity_token', csrfToken);

                        const respuesta = await fetch(item.url, {
                            method: 'POST',
                            headers: {
                                'X-CSRF-Token': csrfToken || '',
                                'X-Requested-With': 'XMLHttpRequest',
                                'Accept': 'application/json, text/javascript, */*'
                            },
                            body: data
                        });

                        if (respuesta.ok) {
                            item.tr.remove();
                            borradosExitosos++;
                        } else {
                            console.error(`Error al borrar ${item.url}: Estado ${respuesta.status}`);
                            errores++;
                        }
                    } catch (e) {
                        console.error('Error de red al eliminar:', e);
                        errores++;
                    }
                });

                await Promise.all(promesasLote);

                if (i + tamanoLote < total) {
                    await new Promise((resolve) => setTimeout(resolve, 150));
                }
            }

            const lineasBadge = document.querySelector('.card-header .badge-purple');
            if (lineasBadge) {
                const restantes = document.querySelectorAll('tbody tr.order-item-row').length;
                lineasBadge.textContent = `${restantes} LÍNEAS`;
            }

            if (btnMasivo) {
                btnMasivo.disabled = false;
                btnMasivo.style.opacity = '1';
                btnMasivo.innerHTML = htmlOriginalBtn;
            }

            const masterChk = document.getElementById('chk-master-borrar');
            if (masterChk) masterChk.checked = false;

            if (errores > 0) {
                alert(`Proceso finalizado. Se borraron ${borradosExitosos} elementos, pero hubo problemas con ${errores}.`);
            }

            if (borradosExitosos > 0 || errores > 0) {
                window.location.reload();
            }
        });

        aplicarCheckboxesBorrado();

        const intervalo = setInterval(() => {
            const tabla = buscarTablaPruebas();
            if (tabla && !tabla.classList.contains('script-borrado-aplicado')) {
                aplicarCheckboxesBorrado();
                clearInterval(intervalo);
            } else if (!esVistaOrden()) {
                clearInterval(intervalo);
            }
        }, 800);
    }

    // =========================================================================
    // MÓDULO 2: COMPARADOR DE PAQUETES PARA GRID
    // =========================================================================
    function obtenerCatalogoActual() {
        const bdPersonalizada = Storage.get('bd_permanente', null);
        if (bdPersonalizada) {
            try {
                const parsed = typeof bdPersonalizada === 'string' ? JSON.parse(bdPersonalizada) : bdPersonalizada;
                if (Array.isArray(parsed) && parsed.length > 0) {
                    return { catalogo: parsed, esDemo: false };
                }
            } catch (_) {}
        }
        return { catalogo: CATALOGO_DEMO_MEDILAB, esDemo: true };
    }

    function extraerExamenesOrden(catalogoPaquetes) {
        const filasOrdenOrigen = document.querySelectorAll('tr.order-item-row');
        const examenesExtraidos = [];
        const catalogoNombres = catalogoPaquetes.map((p) => limpiarTexto(p.nombre));

        filasOrdenOrigen.forEach((fila) => {
            const offset = fila.querySelector('.chk-fila-borrar') ? 1 : 0;
            const badgeCodigo = fila.querySelector('.code-badge');
            const enlaceNombre = fila.querySelector('.item-link');

            const codigo = badgeCodigo
                ? badgeCodigo.textContent.trim()
                : (fila.cells[0 + offset]?.innerText.trim() || '');
            const nombreExamen = enlaceNombre
                ? enlaceNombre.textContent.trim()
                : (fila.cells[1 + offset]?.innerText.trim() || '');

            if (!nombreExamen) return;

            const nombreLimpio = limpiarTexto(nombreExamen);
            if (catalogoNombres.includes(nombreLimpio)) return;

            examenesExtraidos.push({ codigo, nombre: nombreExamen });
        });

        return examenesExtraidos;
    }


    function ejecutarMatching(examenesOrigen, catalogoPaquetes, esDemo) {
        const ranking = [];
        const palabrasIgnoradas = ['de', 'la', 'el', 'en', 'del', 'los', 'las', 'suero', 'ifa'];

        catalogoPaquetes.forEach((paquete) => {
            let coincidencias = 0;
            const listaCoincidentes = [];

            let textoPaqueteLimpio = limpiarTexto(paquete.textoCompleto || '');
            if (!textoPaqueteLimpio && Array.isArray(paquete.examenes)) {
                textoPaqueteLimpio = limpiarTexto(paquete.examenes.join(' '));
            }
            if (!textoPaqueteLimpio) {
                textoPaqueteLimpio = limpiarTexto(`${paquete.nombre || ''} ${paquete.descripcion || ''}`);
            }

            const tokensPaquete = new Set(textoPaqueteLimpio.split(' '));

            examenesOrigen.forEach((orig) => {
                const nombreExamenLimpio = limpiarTexto(orig.nombre);

                if (textoPaqueteLimpio.includes(nombreExamenLimpio)) {
                    coincidencias++;
                    listaCoincidentes.push(orig.nombre);
                    return;
                }

                let palabrasClave = nombreExamenLimpio
                    .split(' ')
                    .filter((p) => p.length >= 2 && !palabrasIgnoradas.includes(p));
                if (palabrasClave.length === 0) {
                    palabrasClave = [nombreExamenLimpio];
                }

                const esCoincidente = palabrasClave.every((palabra) => tokensPaquete.has(palabra));
                if (esCoincidente) {
                    coincidencias++;
                    listaCoincidentes.push(orig.nombre);
                }
            });

            if (coincidencias > 0) {
                const totalRealPaquete = Array.isArray(paquete.examenes) ? paquete.examenes.length : coincidencias;
                const totalLineasPaquete = Math.max(totalRealPaquete, coincidencias);
                const pruebasAdicionales = Math.max(totalLineasPaquete - coincidencias, 0);
                const esSubconjuntoExacto = totalRealPaquete > 0 && coincidencias === totalRealPaquete;

                ranking.push({
                    nombre: paquete.nombre,
                    url: paquete.url || '',
                    coincidencias,
                    listaCoincidentes,
                    pruebasAdicionales,
                    totalPaquete: totalRealPaquete,
                    esSubconjuntoExacto
                });
            }
        });

        ranking.sort((a, b) => {
            if (b.coincidencias !== a.coincidencias) return b.coincidencias - a.coincidencias;
            return a.pruebasAdicionales - b.pruebasAdicionales;
        });

        mostrarPanelResultados(ranking, examenesOrigen.length, catalogoPaquetes.length, esDemo);
    }

    function mostrarPanelResultados(ranking, totalOrigen, totalBD, esDemo) {
        const viejo = document.getElementById('panel-resultado');
        if (viejo) viejo.remove();

        const panel = document.createElement('div');
        panel.id = 'panel-resultado';
        panel.style.cssText = 'position:fixed; top:16px; right:16px; z-index:2147483646; padding:18px; background:#fff; border:2px solid #28a745; border-radius:12px; box-shadow:0 10px 28px rgba(15,35,52,0.22); font-family:sans-serif; width:440px; max-width:calc(100vw - 32px); max-height:84vh; overflow-y:auto; color:#1e293b;';

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #e2e8f0; padding-bottom:10px; margin-bottom:12px;">
                <div>
                    <h3 style="margin:0; color:#15803d; font-size:16px;">🏆 Resultado del Comparador</h3>
                    <small style="color:#64748b; font-size:11.5px;">${esDemo ? 'Catálogo demo MediLab' : 'Catálogo personalizado'} (${totalBD} paquetes)</small>
                </div>
                <button type="button" id="cerrar-panel-comparador" style="background:#dc3545; color:#fff; border:none; padding:5px 10px; border-radius:6px; cursor:pointer; font-weight:bold;">✕</button>
            </div>
        `;

        if (ranking.length === 0 || ranking[0].coincidencias === 0) {
            html += '<p style="font-size:13.5px;">No se encontraron paquetes con coincidencias directas para esta orden.</p>';
        } else {
            const subconjuntosExactos = ranking.filter((p) => p.esSubconjuntoExacto);
            if (subconjuntosExactos.length > 0) {
                html += `
                    <div style="background:#fffbeb; padding:10px 12px; border-radius:8px; margin-bottom:12px; border:1px solid #fde68a;">
                        <h4 style="margin:0 0 6px 0; color:#92400e; font-size:13px;">📦 Paquetes con coincidencia exacta (Subconjuntos):</h4>
                        <ul style="margin:0; padding-left:18px; font-size:12.5px; color:#78350f;">
                `;
                subconjuntosExactos.forEach((sub) => {
                    const etiqueta = sub.url
                        ? `<a href="${escaparHtml(sub.url)}" target="_blank" rel="noopener noreferrer" style="color:#92400e; font-weight:bold; text-decoration:underline;">${escaparHtml(sub.nombre)}</a>`
                        : `<b>${escaparHtml(sub.nombre)}</b>`;
                    html += `<li style="margin-bottom:4px;">${etiqueta} <b>(${sub.coincidencias}/${sub.totalPaquete})</b></li>`;
                });
                html += '</ul></div>';
            }

            const mejor = ranking[0];
            const itemsHtml = mejor.listaCoincidentes
                .map((ex) => `<li style="font-size:12px; color:#166534; margin-bottom:2px;">✔ ${escaparHtml(ex)}</li>`)
                .join('');

            html += `
                <div style="background:#f0fdf4; padding:12px; border-radius:8px; margin-bottom:14px; border:1px solid #bbf7d0;">
                    <h4 style="margin:0 0 6px 0; color:#166534; font-size:14.5px;">⭐ ${escaparHtml(mejor.nombre)}</h4>
                    <p style="margin:4px 0; font-size:13.5px;">
                        <b>Compatibilidad:</b> <span style="color:#15803d; font-weight:bold;">${mejor.coincidencias} de ${totalOrigen} exámenes</span>
                        ${mejor.pruebasAdicionales > 0 ? `<br><small style="color:#475569;">➕ Incluye <b>${mejor.pruebasAdicionales} prueba(s) adicional(es)</b></small>` : ''}
                    </p>
                    <ul style="margin:6px 0 8px 0; padding-left:16px;">${itemsHtml}</ul>
                    ${mejor.url ? `<a href="${escaparHtml(mejor.url)}" target="_blank" rel="noopener noreferrer" style="display:inline-block; background:#16a34a; color:#fff; padding:6px 12px; text-decoration:none; border-radius:5px; font-weight:bold; font-size:12.5px;">Ver paquete ↗</a>` : ''}
                </div>
            `;

            if (ranking.length > 1) {
                html += '<h4 style="margin:10px 0 6px 0; font-size:13.5px; color:#475569;">📋 Otras alternativas en el catálogo:</h4><ul style="padding-left:18px; margin:0; font-size:12.5px;">';
                for (let i = 1; i < Math.min(ranking.length, 6); i++) {
                    const p = ranking[i];
                    if (p.coincidencias > 0) {
                        const titulo = p.url
                            ? `<a href="${escaparHtml(p.url)}" target="_blank" rel="noopener noreferrer" style="color:#0284c7; text-decoration:none; font-weight:600;">${escaparHtml(p.nombre)}</a>`
                            : `<span style="color:#0f172a; font-weight:600;">${escaparHtml(p.nombre)}</span>`;
                        html += `<li style="margin-bottom:6px;">${titulo} <b>(${p.coincidencias}/${totalOrigen} coinc.${p.pruebasAdicionales > 0 ? ` | +${p.pruebasAdicionales} extra` : ''})</b></li>`;
                    }
                }
                html += '</ul>';
            }
        }

        html += `
            <div style="margin-top:14px; padding-top:10px; border-top:1px solid #e2e8f0;">
            </div>
        `;

        panel.innerHTML = html;
        document.body.appendChild(panel);

        document.getElementById('cerrar-panel-comparador').addEventListener('click', () => panel.remove());
    }

    function ejecutarComparacionOrden() {
        const filasOrden = document.querySelectorAll('tr.order-item-row');
        if (filasOrden.length === 0) {
            alert('⚠️ No se detectaron filas de la orden en esta vista.');
            return;
        }

        const { catalogo, esDemo } = obtenerCatalogoActual();
        const examenes = extraerExamenesOrden(catalogo);
        if (examenes.length === 0) {
            alert('No se pudieron extraer las filas de la orden (o solo contenía paquetes).');
            return;
        }

        Storage.set('orden_actual_examenes', JSON.stringify(examenes));
        ejecutarMatching(examenes, catalogo, esDemo);
    }

    function inicializarModuloComparador() {
        window.addEventListener('tm-comparar', ejecutarComparacionOrden);
    }

    // =========================================================================
    // MÓDULO 3: REGISTROS DE LLAMADAS GRID (sincronizado con localStorage)
    // =========================================================================
    const LLAMADAS_INICIALES_DEMO = [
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

    function leerLlamadasSandbox() {
        try {
            const raw = localStorage.getItem(CALLS_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (_) {}
        return LLAMADAS_INICIALES_DEMO.map((item) => ({ ...item }));
    }

    function guardarLlamadasSandbox(lista) {
        localStorage.setItem(CALLS_STORAGE_KEY, JSON.stringify(lista));
        // Si estamos en pages/cliente.html, sincronizar en vivo con llamadas-manager.js
        if (window.llamadasManager && typeof window.actualizarTablaLlamadas === 'function') {
            window.llamadasManager.llamadas = lista;
            window.actualizarTablaLlamadas();
        }
    }

    function formatearFechaActualLlamada() {
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const horas24 = now.getHours();
        const ampm = horas24 >= 12 ? 'PM' : 'AM';
        const horas12 = horas24 % 12 || 12;
        return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(horas12)}:${pad(now.getMinutes())} ${ampm}`;
    }

    function crearEstilosModalesLlamadas() {
        if (document.getElementById('css-suite-llamadas')) return;
        const style = document.createElement('style');
        style.id = 'css-suite-llamadas';
        style.textContent = `
            .suite-modal-backdrop {
                position: fixed;
                inset: 0;
                background: rgba(15, 23, 42, 0.52);
                z-index: 2147483645;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 16px;
                font-family: inherit;
            }
            .suite-modal-backdrop.open {
                display: flex;
            }
            .suite-modal-card {
                background: #ffffff;
                border-radius: 12px;
                width: 100%;
                max-width: 780px;
                max-height: 86vh;
                display: flex;
                flex-direction: column;
                box-shadow: 0 18px 48px rgba(15, 35, 52, 0.28);
                overflow: hidden;
                color: #1e293b;
            }
            .suite-modal-card.suite-modal-sm {
                max-width: 500px;
            }
            .suite-modal-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 14px 18px;
                background: #17a2b8;
                color: #ffffff;
            }
            .suite-modal-header.suite-header-success {
                background: #28a745;
            }
            .suite-modal-header h5 {
                margin: 0;
                font-size: 15px;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .suite-modal-close {
                background: none;
                border: none;
                color: #ffffff;
                font-size: 22px;
                line-height: 1;
                cursor: pointer;
                padding: 0 4px;
            }
            .suite-modal-body {
                padding: 16px 18px;
                overflow-y: auto;
            }
            .suite-modal-footer {
                padding: 12px 18px;
                border-top: 1px solid #e2e8f0;
                display: flex;
                justify-content: flex-end;
                gap: 8px;
                background: #f8fafc;
            }
            .suite-table {
                width: 100%;
                border-collapse: collapse;
                font-size: 13px;
            }
            .suite-table th, .suite-table td {
                border: 1px solid #e2e8f0;
                padding: 8px 10px;
                text-align: left;
                vertical-align: middle;
            }
            .suite-table th {
                background: #f8fafc;
                font-weight: 700;
                color: #334155;
            }
            .suite-table td.columna-acciones {
                text-align: center;
                white-space: nowrap;
            }
            .suite-form-group {
                margin-bottom: 12px;
            }
            .suite-form-group label {
                display: block;
                font-size: 12.5px;
                font-weight: 600;
                margin-bottom: 4px;
                color: #334155;
            }
            .suite-form-control {
                width: 100%;
                box-sizing: border-box;
                padding: 8px 10px;
                border: 1px solid #cbd5e1;
                border-radius: 6px;
                font-size: 13px;
                font-family: inherit;
            }
            .suite-btn {
                border: none;
                border-radius: 6px;
                padding: 7px 12px;
                font-size: 13px;
                font-weight: 600;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 6px;
            }
            .suite-btn-sm {
                padding: 4px 8px;
                font-size: 12px;
            }
            .suite-btn-primary { background: #0284c7; color: #fff; }
            .suite-btn-secondary { background: #64748b; color: #fff; }
            .suite-btn-success { background: #28a745; color: #fff; }
            .suite-btn-danger { background: #dc3545; color: #fff; }
        `;
        document.head.appendChild(style);
    }

    function crearModalesLlamadas() {
        crearEstilosModalesLlamadas();

        if (!document.getElementById('suiteModalLlamadas')) {
            const listaModal = document.createElement('div');
            listaModal.id = 'suiteModalLlamadas';
            listaModal.className = 'suite-modal-backdrop';
            listaModal.innerHTML = `
                <div class="suite-modal-card" role="dialog" aria-modal="true" aria-labelledby="suiteModalLlamadasTitulo">
                    <div class="suite-modal-header">
                        <h5 id="suiteModalLlamadasTitulo"><i class="fa fa-phone"></i> Registros de Llamadas &bull; Cliente #174546</h5>
                        <button type="button" class="suite-modal-close" data-close-suite-modal="suiteModalLlamadas" aria-label="Cerrar">&times;</button>
                    </div>
                    <div class="suite-modal-body" id="suiteContenidoTablaLlamadas"></div>
                    <div class="suite-modal-footer">
                        <button type="button" class="suite-btn suite-btn-success" id="suiteBtnNuevaDesdeLista"><i class="fa fa-plus"></i> Agregar llamada</button>
                        <button type="button" class="suite-btn suite-btn-secondary" data-close-suite-modal="suiteModalLlamadas">Cerrar</button>
                    </div>
                </div>
            `;
            document.body.appendChild(listaModal);

            listaModal.addEventListener('click', (e) => {
                if (e.target === listaModal) cerrarModalSuite('suiteModalLlamadas');
            });
            document.getElementById('suiteBtnNuevaDesdeLista').addEventListener('click', () => {
                abrirModalFormLlamada(null);
            });
        }

        if (!document.getElementById('suiteModalFormLlamada')) {
            const formModal = document.createElement('div');
            formModal.id = 'suiteModalFormLlamada';
            formModal.className = 'suite-modal-backdrop';
            formModal.style.zIndex = '2147483647';
            formModal.innerHTML = `
                <div class="suite-modal-card suite-modal-sm" role="dialog" aria-modal="true" aria-labelledby="suiteModalFormTitulo">
                    <div class="suite-modal-header suite-header-success" id="suiteModalFormHeader">
                        <h5 id="suiteModalFormTitulo"><i class="fa fa-plus"></i> Agregar Registro de Llamada</h5>
                        <button type="button" class="suite-modal-close" data-close-suite-modal="suiteModalFormLlamada" aria-label="Cerrar">&times;</button>
                    </div>
                    <div class="suite-modal-body">
                        <form id="suiteFormLlamada">
                            <input type="hidden" id="suiteLlamadaId" value="">
                            <div class="suite-form-group">
                                <label for="suiteLlamadaFecha">Fecha y hora</label>
                                <input type="text" id="suiteLlamadaFecha" class="suite-form-control" required>
                            </div>
                            <div class="suite-form-group">
                                <label for="suiteLlamadaMotivo">Motivo de llamada</label>
                                <select id="suiteLlamadaMotivo" class="suite-form-control" required>
                                    <option value="">Seleccionar motivo...</option>
                                    <option value="Seguimiento venta">Seguimiento venta</option>
                                    <option value="Confirmación de cita">Confirmación de cita</option>
                                    <option value="Aclaración de dudas">Aclaración de dudas</option>
                                    <option value="Cobro">Cobro</option>
                                    <option value="Otro">Otro</option>
                                </select>
                            </div>
                            <div class="suite-form-group">
                                <label for="suiteLlamadaComentarios">Comentarios</label>
                                <textarea id="suiteLlamadaComentarios" class="suite-form-control" rows="4" placeholder="Ingrese los detalles de la llamada..." required></textarea>
                            </div>
                        </form>
                    </div>
                    <div class="suite-modal-footer">
                        <button type="button" class="suite-btn suite-btn-secondary" data-close-suite-modal="suiteModalFormLlamada">Cancelar</button>
                        <button type="button" class="suite-btn suite-btn-success" id="suiteBtnGuardarLlamada"><i class="fa fa-save"></i> Guardar</button>
                    </div>
                </div>
            `;
            document.body.appendChild(formModal);

            formModal.addEventListener('click', (e) => {
                if (e.target === formModal) cerrarModalSuite('suiteModalFormLlamada');
            });

            document.getElementById('suiteBtnGuardarLlamada').addEventListener('click', guardarFormularioLlamadaSuite);
        }

        if (!document.getElementById('suiteModalDetalleLlamada')) {
            const detalleModal = document.createElement('div');
            detalleModal.id = 'suiteModalDetalleLlamada';
            detalleModal.className = 'suite-modal-backdrop';
            detalleModal.style.zIndex = '2147483647';
            detalleModal.innerHTML = `
                <div class="suite-modal-card suite-modal-sm" role="dialog" aria-modal="true">
                    <div class="suite-modal-header">
                        <h5><i class="fa fa-eye"></i> Detalle de Llamada</h5>
                        <button type="button" class="suite-modal-close" data-close-suite-modal="suiteModalDetalleLlamada" aria-label="Cerrar">&times;</button>
                    </div>
                    <div class="suite-modal-body" id="suiteContenidoDetalleLlamada"></div>
                    <div class="suite-modal-footer">
                        <button type="button" class="suite-btn suite-btn-secondary" data-close-suite-modal="suiteModalDetalleLlamada">Cerrar</button>
                    </div>
                </div>
            `;
            document.body.appendChild(detalleModal);

            detalleModal.addEventListener('click', (e) => {
                if (e.target === detalleModal) cerrarModalSuite('suiteModalDetalleLlamada');
            });
        }

        document.querySelectorAll('[data-close-suite-modal]').forEach((btn) => {
            if (btn.dataset.boundClose) return;
            btn.dataset.boundClose = '1';
            btn.addEventListener('click', () => {
                cerrarModalSuite(btn.getAttribute('data-close-suite-modal'));
            });
        });
    }

    function abrirModalSuite(id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('open');
    }

    function cerrarModalSuite(id) {
        const el = document.getElementById(id);
        if (el) el.classList.remove('open');
    }

    function renderizarTablaLlamadasSuite() {
        const contenedor = document.getElementById('suiteContenidoTablaLlamadas');
        if (!contenedor) return;

        const registros = leerLlamadasSandbox();
        if (registros.length === 0) {
            contenedor.innerHTML = '<p style="text-align:center; color:#64748b; padding:18px 0;">El cliente no tiene llamadas registradas.</p>';
            return;
        }

        const filasHtml = registros.map((reg) => `
            <tr>
                <td>${escaparHtml(reg.fecha)}</td>
                <td>${escaparHtml(reg.motivo)}</td>
                <td>${escaparHtml(reg.usuario || 'USER')}</td>
                <td>${escaparHtml(reg.comentarios)}</td>
                <td class="columna-acciones">
                    <button type="button" class="suite-btn suite-btn-primary suite-btn-sm" data-ver-llamada="${reg.id}" title="Ver detalle"><i class="fa fa-eye"></i></button>
                    <button type="button" class="suite-btn suite-btn-secondary suite-btn-sm" data-editar-llamada="${reg.id}" title="Editar registro"><i class="fa fa-edit"></i></button>
                    <button type="button" class="suite-btn suite-btn-danger suite-btn-sm" data-eliminar-llamada="${reg.id}" title="Eliminar registro"><i class="fa fa-trash"></i></button>
                </td>
            </tr>
        `).join('');

        contenedor.innerHTML = `
            <table class="suite-table">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Motivo de Llamada</th>
                        <th>Usuario</th>
                        <th>Comentarios</th>
                        <th style="text-align:center; width:125px;">Acciones</th>
                    </tr>
                </thead>
                <tbody>${filasHtml}</tbody>
            </table>
        `;

        contenedor.querySelectorAll('[data-ver-llamada]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = Number(btn.getAttribute('data-ver-llamada'));
                const reg = leerLlamadasSandbox().find((l) => Number(l.id) === id);
                if (!reg) return;
                document.getElementById('suiteContenidoDetalleLlamada').innerHTML = `
                    <p style="margin:0 0 8px 0;"><b>Fecha:</b> ${escaparHtml(reg.fecha)}</p>
                    <p style="margin:0 0 8px 0;"><b>Motivo:</b> ${escaparHtml(reg.motivo)}</p>
                    <p style="margin:0 0 8px 0;"><b>Usuario:</b> ${escaparHtml(reg.usuario || 'USER')}</p>
                    <p style="margin:0;"><b>Comentarios:</b><br>${escaparHtml(reg.comentarios)}</p>
                `;
                abrirModalSuite('suiteModalDetalleLlamada');
            });
        });

        contenedor.querySelectorAll('[data-editar-llamada]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = Number(btn.getAttribute('data-editar-llamada'));
                const reg = leerLlamadasSandbox().find((l) => Number(l.id) === id);
                if (reg) abrirModalFormLlamada(reg);
            });
        });

        contenedor.querySelectorAll('[data-eliminar-llamada]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = Number(btn.getAttribute('data-eliminar-llamada'));
                if (!confirm('¿Eliminar este registro de llamada?')) return;
                const nuevaLista = leerLlamadasSandbox().filter((l) => Number(l.id) !== id);
                guardarLlamadasSandbox(nuevaLista);
                renderizarTablaLlamadasSuite();
            });
        });
    }

    function abrirModalFormLlamada(registroExistente) {
        crearModalesLlamadas();
        const titulo = document.getElementById('suiteModalFormTitulo');
        const header = document.getElementById('suiteModalFormHeader');
        const inputId = document.getElementById('suiteLlamadaId');
        const inputFecha = document.getElementById('suiteLlamadaFecha');
        const inputMotivo = document.getElementById('suiteLlamadaMotivo');
        const inputComentarios = document.getElementById('suiteLlamadaComentarios');

        if (registroExistente) {
            titulo.innerHTML = '<i class="fa fa-edit"></i> Editar Registro de Llamada';
            header.classList.remove('suite-header-success');
            inputId.value = String(registroExistente.id);
            inputFecha.value = registroExistente.fecha || formatearFechaActualLlamada();
            inputMotivo.value = registroExistente.motivo || 'Otro';
            inputComentarios.value = registroExistente.comentarios || '';
        } else {
            titulo.innerHTML = '<i class="fa fa-plus"></i> Agregar Registro de Llamada';
            header.classList.add('suite-header-success');
            inputId.value = '';
            inputFecha.value = formatearFechaActualLlamada();
            inputMotivo.value = '';
            inputComentarios.value = '';
        }

        abrirModalSuite('suiteModalFormLlamada');
    }

    function guardarFormularioLlamadaSuite() {
        const idStr = document.getElementById('suiteLlamadaId').value.trim();
        const fecha = document.getElementById('suiteLlamadaFecha').value.trim();
        const motivo = document.getElementById('suiteLlamadaMotivo').value.trim();
        const comentarios = document.getElementById('suiteLlamadaComentarios').value.trim();

        if (!fecha || !motivo || !comentarios) {
            alert('Por favor completa todos los campos del registro de llamada.');
            return;
        }

        const lista = leerLlamadasSandbox();
        if (idStr) {
            const idNum = Number(idStr);
            const idx = lista.findIndex((item) => Number(item.id) === idNum);
            if (idx !== -1) {
                lista[idx] = { ...lista[idx], fecha, motivo, comentarios };
            }
        } else {
            const nuevoId = lista.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
            lista.unshift({
                id: nuevoId,
                fecha,
                motivo,
                usuario: 'USER',
                comentarios
            });
        }

        guardarLlamadasSandbox(lista);
        cerrarModalSuite('suiteModalFormLlamada');
        renderizarTablaLlamadasSuite();
    }

    function inicializarModuloLlamadas() {
        crearModalesLlamadas();

        window.addEventListener('tm-ver-llamadas', () => {
            crearModalesLlamadas();
            renderizarTablaLlamadasSuite();
            abrirModalSuite('suiteModalLlamadas');
        });

        window.addEventListener('tm-agregar-llamada', () => {
            abrirModalFormLlamada(null);
        });
    }

    // =========================================================================
    // MÓDULO 4: MODO OSCURO CON MOTOR DARK READER
    // =========================================================================
    const DARK_READER_CDN = 'https://cdn.jsdelivr.net/npm/darkreader@4/darkreader.min.js';
    const DARK_READER_THEME = {
        brightness: 100,
        contrast: 95,
        sepia: 0
    };
    const DARK_READER_FIXES = {
        ignoreInlineStyle: ['#btn-toggle-oscuro-personalizado'],
        ignoreCSSUrl: ['font-awesome', 'cdnjs.cloudflare.com'],
        css: `
            #btn-toggle-oscuro-personalizado {
                background-color: #100f2c !important;
                border-color: #ffffff !important;
            }
            #btn-toggle-oscuro-personalizado .icono-sol {
                color: #f39c12 !important;
            }
            #btn-toggle-oscuro-personalizado .icono-luna {
                color: #f1c40f !important;
            }
        `
    };

    let promesaDarkReader = null;
    let darkReaderConfigurado = false;

    function obtenerInstanciaDarkReader() {
        if (typeof DarkReader !== 'undefined' && DarkReader && typeof DarkReader.enable === 'function') {
            return DarkReader;
        }
        if (window.DarkReader && typeof window.DarkReader.enable === 'function') {
            return window.DarkReader;
        }
        return null;
    }

    function cargarDarkReader() {
        const existente = obtenerInstanciaDarkReader();
        if (existente) return Promise.resolve(existente);
        if (promesaDarkReader) return promesaDarkReader;

        promesaDarkReader = new Promise((resolve, reject) => {
            const scriptExistente = document.getElementById('medilab-darkreader-engine');
            if (scriptExistente) {
                scriptExistente.addEventListener('load', () => {
                    const dr = obtenerInstanciaDarkReader();
                    if (dr) resolve(dr);
                    else reject(new Error('DarkReader no se inicializó correctamente.'));
                }, { once: true });
                scriptExistente.addEventListener('error', () => reject(new Error('No se pudo cargar DarkReader desde CDN.')), { once: true });
                return;
            }

            const script = document.createElement('script');
            script.id = 'medilab-darkreader-engine';
            script.src = DARK_READER_CDN;
            script.async = true;
            script.onload = () => {
                const dr = obtenerInstanciaDarkReader();
                if (dr) resolve(dr);
                else reject(new Error('DarkReader no expuso su API global.'));
            };
            script.onerror = () => {
                promesaDarkReader = null;
                reject(new Error('Error de red al cargar DarkReader desde CDN.'));
            };
            document.head.appendChild(script);
        });

        return promesaDarkReader;
    }

    async function aplicarModoOscuro(activar) {
        try {
            const dr = await cargarDarkReader();
            if (!darkReaderConfigurado && typeof dr.setFetchMethod === 'function' && window.location.protocol !== 'file:') {
                dr.setFetchMethod(window.fetch);
                darkReaderConfigurado = true;
            }

            if (activar) {
                dr.enable(DARK_READER_THEME, DARK_READER_FIXES);
                document.documentElement.classList.add('modo-oscuro-activo');
            } else {
                dr.disable();
                document.documentElement.classList.remove('modo-oscuro-activo');
            }

            Storage.set('modo_oscuro_activo', Boolean(activar));
        } catch (err) {
            console.error('[MediLab Suite] Error al aplicar Modo Oscuro (Dark Reader):', err);
            alert('⚠️ No se pudo inicializar el motor Dark Reader. Verifica tu conexión a internet.');
        }
    }

    function inicializarModuloModoOscuro() {
        window.addEventListener('tm-modo-oscuro', () => {
            const estaActivo = document.documentElement.classList.contains('modo-oscuro-activo');
            aplicarModoOscuro(!estaActivo);
        });

        if (Boolean(Storage.get('modo_oscuro_activo', false))) {
            aplicarModoOscuro(true);
        }
    }

    // =========================================================================
    // MÓDULO 5: PANEL CENTRAL DE BOTONES
    // =========================================================================
    const botonesConfig = [
        {
            id: 'btn-borrar-masivo-grid',
            nombre: 'Borrar seleccionados',
            htmlContent: '<i class="fa fa-trash"></i> <span>Borrar seleccionados</span>',
            evento: 'tm-borrar-masivo',
            debeMostrar: () => {
                const filas = document.querySelectorAll('tr.order-item-row');
                if (filas.length === 0) return false;
                return Array.from(filas).some((tr) => {
                    const botonFila = tr.querySelector('a.btn-danger.btn-sm[data-method="delete"]');
                    return !tr.classList.contains('bg-danger') && botonFila;
                });
            }
        },
        {
            id: 'btn-comparar-grid',
            nombre: 'Comparar orden',
            htmlContent: '<i class="fas fa-clipboard-list"></i> <span>Comparar orden</span>',
            evento: 'tm-comparar',
            debeMostrar: () => document.querySelectorAll('tr.order-item-row').length > 0
        },
        {
            id: 'btn-ver-llamadas-grid',
            nombre: 'Ver Llamadas',
            htmlContent: '<i class="fa fa-phone"></i> <span>Ver Llamadas</span>',
            evento: 'tm-ver-llamadas',
            debeMostrar: () => puedeMostrarLlamadas()
        },
        {
            id: 'btn-agregar-llamada-grid',
            nombre: 'Agregar Llamada',
            htmlContent: '<i class="fa fa-plus"></i> <span>Agregar Llamada</span>',
            evento: 'tm-agregar-llamada',
            debeMostrar: () => puedeMostrarLlamadas()
        },
        {
            id: 'btn-toggle-oscuro-personalizado',
            nombre: 'Modo Oscuro / Claro',
            htmlContent: '<i class="fas fa-sun icono-sol"></i><i class="fas fa-moon icono-luna"></i>',
            evento: 'tm-modo-oscuro',
            debeMostrar: () => true
        }
    ];

    function actualizarVisibilidadBotones() {
        botonesConfig.forEach((item) => {
            const btn = document.getElementById(item.id);
            if (!btn) return;
            const activadoPorUsuario = Storage.get(`visibilidad_${item.id}`, true);
            const cumpleCondicion = item.debeMostrar();
            if (cumpleCondicion && activadoPorUsuario) {
                btn.style.setProperty('display', 'inline-flex', 'important');
            } else {
                btn.style.setProperty('display', 'none', 'important');
            }
        });
    }

    function inicializarPanelCentral() {
        if (document.getElementById('tm-panel-grid-contenedor')) return;

        const estiloCSS = document.createElement('style');
        estiloCSS.id = 'css-tm-panel-grid';
        estiloCSS.textContent = `
            #btn-borrar-masivo-grid { background-color: #dc3545 !important; color: #ffffff !important; }
            #btn-comparar-grid { background-color: #007bff !important; color: #ffffff !important; }
            #btn-ver-llamadas-grid { background-color: #17a2b8 !important; color: #ffffff !important; }
            #btn-agregar-llamada-grid { background-color: #28a745 !important; color: #ffffff !important; }
            #btn-toggle-oscuro-personalizado {
                width: 44px !important;
                height: 44px !important;
                min-width: 44px !important;
                padding: 0 !important;
                border-radius: 50% !important;
                background-color: #100f2c !important;
                color: #ffffff !important;
                border: 2px solid #ffffff !important;
                font-size: 20px !important;
                overflow: hidden !important;
                position: relative !important;
            }
            #btn-toggle-oscuro-personalizado i {
                position: absolute !important;
                top: 50% !important;
                left: 50% !important;
                transition: transform 0.35s ease, opacity 0.35s ease !important;
            }
            #btn-toggle-oscuro-personalizado .icono-sol {
                opacity: 0 !important;
                transform: translate(-50%, -50%) scale(0) rotate(-90deg) !important;
                color: #f39c12 !important;
            }
            #btn-toggle-oscuro-personalizado .icono-luna {
                opacity: 1 !important;
                transform: translate(-50%, -50%) scale(1) rotate(0deg) !important;
                color: #f1c40f !important;
            }
            html.modo-oscuro-activo #btn-toggle-oscuro-personalizado .icono-sol {
                opacity: 1 !important;
                transform: translate(-50%, -50%) scale(1) rotate(0deg) !important;
            }
            html.modo-oscuro-activo #btn-toggle-oscuro-personalizado .icono-luna {
                opacity: 0 !important;
                transform: translate(-50%, -50%) scale(0) rotate(90deg) !important;
            }

            #tm-panel-grid-contenedor button {
                align-items: center;
                justify-content: center;
                gap: 6px;
                box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18);
                transition: transform 0.15s ease, filter 0.15s ease;
            }
            #tm-panel-grid-contenedor button:hover {
                transform: translateY(-1px);
                filter: brightness(1.06);
            }

            #tm-menu-config {
                display: none;
                position: absolute;
                bottom: 62px;
                right: 0;
                background: #ffffff;
                color: #1e293b;
                border: 1px solid #cbd5e1;
                padding: 12px;
                border-radius: 10px;
                box-shadow: 0 10px 24px rgba(15, 23, 42, 0.22);
                width: 235px;
                font-family: sans-serif;
                font-size: 12.5px;
                z-index: 2147483647;
                text-align: left;
            }
            #tm-menu-config label {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 7px;
                cursor: pointer;
            }

            #tm-panel-grid-contenedor.modo-compacto > button:not(#btn-tm-configuracion) {
                box-sizing: border-box !important;
                width: 44px !important;
                height: 44px !important;
                min-width: 44px !important;
                padding: 0 !important;
            }
            #tm-panel-grid-contenedor.modo-compacto > button:not(#btn-tm-configuracion) span {
                display: none !important;
            }

            #btnReiniciarTutorial {
                width: 100% !important;
                height: auto !important;
                min-width: auto !important;
                padding: 6px 8px !important;
                display: block !important;
            }
        `;
        document.head.appendChild(estiloCSS);

        const panel = document.createElement('div');
        panel.id = 'tm-panel-grid-contenedor';

        if (Storage.get('modo_compacto_activo', false)) {
            panel.classList.add('modo-compacto');
        }

        Object.assign(panel.style, {
            position: 'fixed',
            bottom: '10px',
            right: '20px',
            zIndex: '2147483644',
            padding: '10px',
            borderRadius: '15px',
            display: 'grid',
            gridAutoFlow: 'column',
            gridAutoColumns: 'max-content',
            gap: '8px',
            alignItems: 'center'
        });

        botonesConfig.forEach((item) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.id = item.id;
            btn.innerHTML = item.htmlContent;
            btn.title = item.nombre;

            Object.assign(btn.style, {
                padding: '10px 12px',
                cursor: 'pointer',
                border: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                fontSize: '13px',
                display: 'none'
            });

            btn.addEventListener('click', () => {
                window.dispatchEvent(new CustomEvent(item.evento));
            });

            panel.appendChild(btn);
        });

        const btnConfig = document.createElement('button');
        btnConfig.type = 'button';
        btnConfig.id = 'btn-tm-configuracion';
        btnConfig.innerHTML = '<i class="fas fa-cog"></i>';
        btnConfig.title = 'Configuración del panel';
        Object.assign(btnConfig.style, {
            boxSizing: 'border-box',
            width: '44px',
            height: '44px',
            minWidth: '44px',
            padding: '0',
            cursor: 'pointer',
            border: 'none',
            borderRadius: '50%',
            backgroundColor: '#6c757d',
            color: '#ffffff',
            fontWeight: 'bold',
            fontSize: '20px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center'
        });

        const menuConfig = document.createElement('div');
        menuConfig.id = 'tm-menu-config';
        menuConfig.innerHTML = '<b style="display:block; margin-bottom:8px; border-bottom:1px solid #e2e8f0; padding-bottom:5px;">Configuración del Panel</b>';

        const tituloVisibilidad = document.createElement('div');
        tituloVisibilidad.style.cssText = 'font-weight:bold; margin-bottom:5px; font-size:11px; opacity:0.75;';
        tituloVisibilidad.textContent = 'MOSTRAR / OCULTAR BOTONES';
        menuConfig.appendChild(tituloVisibilidad);

        botonesConfig.forEach((item) => {
            const estadoActual = Storage.get(`visibilidad_${item.id}`, true);
            const label = document.createElement('label');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = estadoActual;

            checkbox.addEventListener('change', (e) => {
                Storage.set(`visibilidad_${item.id}`, e.target.checked);
                actualizarVisibilidadBotones();
            });

            label.appendChild(checkbox);
            label.appendChild(document.createTextNode(item.nombre));
            menuConfig.appendChild(label);
        });

        const separador = document.createElement('hr');
        separador.style.cssText = 'border:0; border-top:1px solid #e2e8f0; margin:8px 0;';
        menuConfig.appendChild(separador);

        const labelCompacto = document.createElement('label');
        const checkboxCompacto = document.createElement('input');
        checkboxCompacto.type = 'checkbox';
        checkboxCompacto.checked = Boolean(Storage.get('modo_compacto_activo', false));

        checkboxCompacto.addEventListener('change', (e) => {
            Storage.set('modo_compacto_activo', e.target.checked);
            panel.classList.toggle('modo-compacto', e.target.checked);
        });

        labelCompacto.appendChild(checkboxCompacto);
        labelCompacto.appendChild(document.createTextNode('Modo compacto (solo íconos)'));
        menuConfig.appendChild(labelCompacto);

        const separadorTutorial = document.createElement('hr');
        separadorTutorial.style.cssText = 'border:none; border-top:1px solid #e2e8f0; margin:8px 0;';
        menuConfig.appendChild(separadorTutorial);

        const btnReiniciarTutorial = document.createElement('button');
        btnReiniciarTutorial.type = 'button';
        btnReiniciarTutorial.id = 'btnReiniciarTutorial';
        btnReiniciarTutorial.textContent = '📖 Ver Tutorial';
        btnReiniciarTutorial.style.cssText = 'width:100%; background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; border-radius:5px; padding:6px 8px; cursor:pointer; font-size:12px; font-weight:600; margin-top:6px;';
        btnReiniciarTutorial.addEventListener('click', () => {
            menuConfig.style.display = 'none';
            reiniciarTutorial();
        });
        menuConfig.appendChild(btnReiniciarTutorial);

        btnConfig.addEventListener('click', (e) => {
            e.stopPropagation();
            menuConfig.style.display = menuConfig.style.display === 'block' ? 'none' : 'block';
        });

        document.addEventListener('click', () => {
            menuConfig.style.display = 'none';
        });

        menuConfig.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        panel.appendChild(btnConfig);
        panel.appendChild(menuConfig);
        document.body.appendChild(panel);
        actualizarVisibilidadBotones();

        const observer = new MutationObserver(() => {
            actualizarVisibilidadBotones();
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    // =========================================================================
    // MÓDULO 6: TUTORIAL INTERACTIVO CON DRIVER.JS
    // =========================================================================
    function inicializarTutorialDriver() {
        const tutorialVisto = Storage.get('tutorial_visto', false);
        if (tutorialVisto) return;

        // Esperar a que driver.js esté disponible y el panel esté en el DOM
        let intentos = 0;
        const checkDriver = setInterval(() => {
            intentos++;
            const panelExiste = document.getElementById('tm-panel-grid-contenedor');
            const driverExiste = window.driver !== undefined;
            
            if (panelExiste && driverExiste) {
                clearInterval(checkDriver);
                setTimeout(() => mostrarTutorial(), 1000);
            } else if (intentos > 50) {
                clearInterval(checkDriver);
                console.warn('[Tutorial] No se pudo inicializar driver.js después de 5 segundos');
            }
        }, 100);
    }

    function mostrarTutorial() {
        const pasos = [
            {
                popover: {
                    title: '🎯 Bienvenido a MediLab ERP Suite',
                    description: 'Esta es la herramienta de automatización para el sandbox MediLab ERP. Vamos a conocer todas sus funcionalidades.'
                }
            },
            {
                element: '#tm-panel-grid-contenedor',
                popover: {
                    title: '⚙️ Panel de Control Central',
                    description: 'Este panel central reúne todos los botones principales de la suite. Aquí puedes acceder rápidamente a todas las funciones.',
                    side: 'left'
                }
            },
            {
                element: '#btn-borrar-masivo-grid',
                popover: {
                    title: '🗑️ Módulo 1: Borrado por Lotes',
                    description: 'Elimina múltiples registros de forma masiva. Perfecto para limpiar datos de prueba en el grid.',
                    side: 'left'
                }
            },
            {
                element: '#btn-comparar-grid',
                popover: {
                    title: '🔄 Módulo 2: Comparador de Paquetes',
                    description: 'Compara los exámenes de una orden con el catálogo de paquetes disponibles. Busca coincidencias y alternativas.',
                    side: 'left'
                }
            },
            {
                element: '#btn-ver-llamadas-grid',
                popover: {
                    title: '📞 Módulo 3: Registros de Llamadas',
                    description: 'Gestiona y sincroniza los registros de llamadas de clientes. Los datos se guardan localmente.',
                    side: 'left'
                }
            },
            {
                element: '#btn-toggle-oscuro-personalizado',
                popover: {
                    title: '🌙 Módulo 4: Modo Oscuro',
                    description: 'Activa el modo oscuro usando Dark Reader. Perfecto para trabajar en ambientes con poca luz.',
                    side: 'left'
                }
            },
            {
                element: '#btn-tm-configuracion',
                popover: {
                    title: '⚙️ Menú de Configuración',
                    description: 'Accede a opciones adicionales como modo compacto. Haz clic en el ícono de engranaje para expandir el menú.',
                    side: 'left'
                }
            },
            {
                popover: {
                    title: '💡 Consejos de Uso',
                    description: 'Cada módulo se adapta automáticamente a la vista en que estés:\n' +
                                 '📋 Vista de Orden: Activa borrado y comparador\n' +
                                 '👤 Vista de Cliente: Muestra registros de llamadas\n' +
                                 '🏠 Otras vistas: Panel disponible pero con funciones limitadas'
                }
            },
            {
                element: '#tm-panel-grid-contenedor',
                popover: {
                    title: '🚀 ¡Listo para empezar!',
                    description: 'Ya conoces todas las funcionalidades. ¿Necesitas ayuda? Haz clic en el ícono de engranaje (⚙️) para más opciones.\n¡Que disfrutes usando MediLab ERP!',
                    side: 'left'
                }
            }
        ];

        try {
            const driverObj = new window.driver({
                showProgress: true,
                progressText: 'Paso {{current}} de {{total}}',
                allowClose: true,
                stagePadding: 10,
                steps: pasos
            });

            driverObj.drive();

            driverObj.on('destroy', () => {
                Storage.set('tutorial_visto', true);
            });
        } catch (err) {
            console.error('Error al inicializar driver.js:', err);
            console.log('window.driver:', window.driver);
            console.log('typeof window.driver:', typeof window.driver);
        }
    }

    function reiniciarTutorial() {
        Storage.set('tutorial_visto', false);
        setTimeout(() => mostrarTutorial(), 300);
    }

    // =========================================================================
    // ARRANQUE DE LA SUITE
    // =========================================================================
    onReady(() => {
        inicializarPanelCentral();
        inicializarModuloBorrado();
        inicializarModuloComparador();
        inicializarModuloLlamadas();
        inicializarModuloModoOscuro();
        inicializarTutorialDriver();
        window.dispatchEvent(new CustomEvent('medilab-suite-ready'));
    });
})();
