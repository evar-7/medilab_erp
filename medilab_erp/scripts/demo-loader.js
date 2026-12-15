// Cargador del modo demo sin Tampermonkey para MediLab ERP
// Permite activar/desactivar userscripts/medilab-suite.user.js con un clic o usando ?demo=1

(function () {
    'use strict';

    const STORAGE_KEY = 'medilab_demo_suite_enabled';
    const params = new URLSearchParams(window.location.search);

    if (params.get('demo') === '1') {
        localStorage.setItem(STORAGE_KEY, 'true');
    } else if (params.get('demo') === '0') {
        localStorage.removeItem(STORAGE_KEY);
    }

    const isDemoEnabled = () => localStorage.getItem(STORAGE_KEY) === 'true';

    function injectSuite() {
        if (window.__MEDILAB_SUITE_LOADED__) return;
        if (document.getElementById('medilab-suite-demo-script')) return;

        const isSubpage = /\/pages\//i.test(window.location.pathname);
        const script = document.createElement('script');
        script.id = 'medilab-suite-demo-script';
        script.src = isSubpage
            ? '../userscripts/medilab-suite.user.js'
            : 'userscripts/medilab-suite.user.js';
        script.onload = updateButtonUI;
        script.onerror = function () {
            console.error('[Demo Loader] No se pudo cargar userscripts/medilab-suite.user.js');
            localStorage.removeItem(STORAGE_KEY);
            updateButtonUI();
            alert('No se pudo cargar la suite de demostración.');
        };
        document.head.appendChild(script);
    }

    function updateButtonUI() {
        const btn = document.getElementById('btn-toggle-demo-suite');
        if (!btn) return;

        const demoOn = isDemoEnabled();
        const loadedExternally = Boolean(window.__MEDILAB_SUITE_LOADED__) && !demoOn;

        btn.classList.toggle('is-active', demoOn || loadedExternally);
        btn.disabled = loadedExternally;

        if (loadedExternally) {
            btn.title = 'La suite ya está activa mediante Tampermonkey o extensión';
            btn.innerHTML = '<i class="fas fa-check-circle"></i> <span>Suite activa (Extensión)</span>';
        } else if (demoOn) {
            btn.title = 'Desactivar la suite demo y recargar la página limpia';
            btn.innerHTML = '<i class="fas fa-stop-circle"></i> <span>Desactivar Suite Demo</span>';
        } else {
            btn.title = 'Activar los módulos de automatización directamente sin instalar Tampermonkey';
            btn.innerHTML = '<i class="fas fa-play-circle"></i> <span>Activar Suite Demo</span>';
        }
    }

    window.toggleDemoSuite = function () {
        if (isDemoEnabled()) {
            localStorage.removeItem(STORAGE_KEY);
            if (window.DarkReader && typeof window.DarkReader.disable === 'function') {
                try {
                    window.DarkReader.disable();
                } catch (_) {}
            }
            if (params.has('demo')) {
                params.delete('demo');
                const cleanQuery = params.toString();
                const cleanUrl = window.location.pathname + (cleanQuery ? `?${cleanQuery}` : '') + window.location.hash;
                window.location.replace(cleanUrl);
            } else {
                window.location.reload();
            }
        } else {
            localStorage.setItem(STORAGE_KEY, 'true');
            injectSuite();
            updateButtonUI();
        }
    };

    window.addEventListener('medilab-suite-ready', updateButtonUI);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            if (isDemoEnabled()) injectSuite();
            updateButtonUI();
        });
    } else {
        if (isDemoEnabled()) injectSuite();
        updateButtonUI();
    }
})();
