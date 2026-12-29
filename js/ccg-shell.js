// ==================== PIBRISA · SHELL UNIFICADO PARA MÓDULOS CCG ====================
// Conecta todos los módulos CCG al inicio de sesión de Gestión y Bienestar,
// provee navegación coherente, modo oscuro, control de acceso por contraseña y soporte PWA.
(function (global) {
    'use strict';

    const BRAND_COLOR = '#1d4ed8';
    const UNLOCK_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

    const PROTECTED_GUARDS = {
        residuos: {
            key: 'pb_ccg_unlock_residuos_v1',
            password: 'depo2027',
            title: 'Gestión de Residuos',
            subtitle: 'Ingresa la contraseña de acceso para Gestión de Residuos.',
            fallbackBack: 'index.html'
        },
        encargadas: {
            key: 'pb_ccg_unlock_encargadas_v1',
            password: 'macdel1',
            title: 'Gestión de Encargadas',
            subtitle: 'Ingresa la contraseña de acceso para Gestión de Encargadas.',
            fallbackBack: 'index.html'
        }
    };

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[m]));
    }

    function safeUrl(val) {
        const s = String(val || '').trim();
        return /^(https?:|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(s) ? s : '';
    }

    function obtenerIniciales(nombre) {
        return String(nombre || 'U').trim().split(/\s+/).map((x) => x[0] || '').join('').slice(0, 2).toUpperCase() || 'U';
    }

    function nombreCorto(nombre) {
        const partes = String(nombre || '').trim().split(/\s+/).filter(Boolean);
        if (partes.length <= 2) return partes.join(' ') || 'Colaborador';
        return `${partes[0]} ${partes[1]}`;
    }

    function formatearEtiquetaPerfil(p) {
        if (!p) return 'Proyecto';
        const proy = String(p.proyecto || '').trim();
        const ubi = String(p.ubicacion || '').trim();
        return ubi ? `${proy} - ${ubi}` : (proy || 'Proyecto');
    }

    function getSession() {
        try {
            if (global.DB_BIENESTAR && typeof global.DB_BIENESTAR.obtenerSesion === 'function') {
                return global.DB_BIENESTAR.obtenerSesion();
            }
            const raw = localStorage.getItem('pb_gb_priv_sesion_v4');
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function isValidSession(s) {
        return Boolean(s && s.perfil && s.colaborador && (s.passwordHash || s.colaborador.identidad));
    }

    function esProyectoCCG(perfil) {
        if (!perfil) return false;
        const txt = [perfil.proyecto, perfil.ubicacion, perfil.id, perfil.nombre]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
        return /\bccg\b/.test(txt) || txt.includes('centro civico');
    }

    // Puente de compatibilidad para los módulos CCG que anteriormente leían PibrisaAuthDB / login.html
    function getLegacyAuthSession() {
        const s = getSession();
        if (!isValidSession(s)) return null;
        return {
            identidad: String(s.colaborador.identidad || '').trim(),
            nombre: String(s.colaborador.nombre || '').trim(),
            fotoUrl: s.colaborador.fotoUrl || '',
            proyecto: formatearEtiquetaPerfil(s.perfil),
            sessionToken: s.passwordHash || 'GB_SESSION_TOKEN',
            esAdmin: false
        };
    }

    function isUnlocked(guardId) {
        const cfg = PROTECTED_GUARDS[guardId];
        if (!cfg) return true;
        try {
            const ts = parseInt(localStorage.getItem(cfg.key) || '0', 10);
            return Boolean(ts && (Date.now() - ts) < UNLOCK_TTL_MS);
        } catch (e) {
            return false;
        }
    }

    function markUnlocked(guardId) {
        const cfg = PROTECTED_GUARDS[guardId];
        if (!cfg) return;
        try {
            localStorage.setItem(cfg.key, String(Date.now()));
        } catch (e) {}
    }

    function clearUnlocks() {
        Object.keys(PROTECTED_GUARDS).forEach((k) => {
            try { localStorage.removeItem(PROTECTED_GUARDS[k].key); } catch (e) {}
        });
    }

    async function promptPassword(guardId) {
        const cfg = PROTECTED_GUARDS[guardId];
        if (!cfg) return true;
        if (isUnlocked(guardId)) return true;

        // Esperar brevemente si SweetAlert2 aún está cargando (defer)
        let tries = 0;
        while (typeof global.Swal === 'undefined' && tries < 40) {
            await new Promise((r) => setTimeout(r, 50));
            tries++;
        }

        if (typeof global.Swal !== 'undefined') {
            while (true) {
                const res = await global.Swal.fire({
                    title: cfg.title,
                    text: cfg.subtitle,
                    input: 'password',
                    inputPlaceholder: 'Contraseña',
                    inputAttributes: { autocapitalize: 'off', autocorrect: 'off', autocomplete: 'off' },
                    confirmButtonText: 'Ingresar',
                    cancelButtonText: 'Cancelar',
                    showCancelButton: true,
                    confirmButtonColor: BRAND_COLOR,
                    allowOutsideClick: false,
                    allowEscapeKey: true,
                    preConfirm: (val) => {
                        if (!val) {
                            global.Swal.showValidationMessage('Ingresa la contraseña.');
                            return false;
                        }
                        if (String(val).trim() !== cfg.password) {
                            global.Swal.showValidationMessage('Contraseña incorrecta. Intenta nuevamente.');
                            return false;
                        }
                        return true;
                    }
                });

                if (res.isConfirmed) {
                    markUnlocked(guardId);
                    return true;
                }
                return false;
            }
        }

        // Fallback minimalista si no hay SweetAlert2 cargado
        const val = global.prompt(`${cfg.title}\n${cfg.subtitle}`);
        if (val !== null && String(val).trim() === cfg.password) {
            markUnlocked(guardId);
            return true;
        }
        return false;
    }

    async function openProtected(guardId, targetHref) {
        const ok = await promptPassword(guardId);
        if (ok && targetHref) {
            window.location.href = targetHref;
        }
    }

    function aplicarTema(oscuro) {
        document.documentElement.classList.toggle('modo-oscuro', !!oscuro);
        document.documentElement.style.backgroundColor = oscuro ? '#0b1220' : '';
        document.documentElement.style.colorScheme = oscuro ? 'dark' : 'light';
        const toggleChk = document.getElementById('ccgThemeDarkToggle');
        if (toggleChk) toggleChk.checked = !!oscuro;
        const themeDesc = document.getElementById('ccgThemeDarkDesc');
        if (themeDesc) {
            themeDesc.textContent = oscuro
                ? 'Tema oscuro activo en todo el portal'
                : 'Tema claro activo en todo el portal';
        }
        const iconEl = document.getElementById('ccgThemeIcon');
        if (iconEl) iconEl.className = oscuro ? 'fas fa-sun' : 'fas fa-moon';
    }

    function alternarModoOscuro() {
        const next = !document.documentElement.classList.contains('modo-oscuro');
        try {
            if (global.DB_BIENESTAR && typeof global.DB_BIENESTAR.guardarModoOscuro === 'function') {
                global.DB_BIENESTAR.guardarModoOscuro(next);
            } else {
                localStorage.setItem('pb_gb_priv_dark_mode_v3', next ? '1' : '0');
            }
        } catch (e) {}
        aplicarTema(next);
    }

    function abrirModalCuenta() {
        const modal = document.getElementById('perfil-modal');
        if (modal) modal.classList.add('active');
        aplicarTema(document.documentElement.classList.contains('modo-oscuro'));
    }

    function cerrarModalCuenta() {
        const modal = document.getElementById('perfil-modal');
        if (modal) modal.classList.remove('active');
    }

    function cerrarSesion() {
        const ejecutarSalida = () => {
            clearUnlocks();
            try {
                if (global.DB_BIENESTAR && typeof global.DB_BIENESTAR.limpiarSesion === 'function') {
                    global.DB_BIENESTAR.limpiarSesion();
                } else {
                    localStorage.removeItem('pb_gb_priv_sesion_v4');
                }
            } catch (e) {}
            window.location.replace('../index.html');
        };

        if (typeof global.Swal !== 'undefined') {
            global.Swal.fire({
                title: '¿Cerrar sesión?',
                text: 'Tendrás que volver a ingresar tu proyecto, identidad y contraseña.',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí, salir',
                cancelButtonText: 'Cancelar',
                confirmButtonColor: BRAND_COLOR
            }).then((r) => {
                if (r.isConfirmed) ejecutarSalida();
            });
        } else {
            ejecutarSalida();
        }
    }

    function inyectarShell(sesion) {
        if (document.getElementById('ccg-shell-topbar')) return;
        const body = document.body;
        if (!body) return;

        const titulo = body.getAttribute('data-ccg-title') || 'Módulo CCG';
        const subtitulo = body.getAttribute('data-ccg-subtitle') || 'Pisos Brillantes · CCG';
        const backHref = body.getAttribute('data-ccg-back') || 'index.html';
        const backLabel = body.getAttribute('data-ccg-back-label') || 'Volver';

        const col = (sesion && sesion.colaborador) || {};
        const nombreCompleto = col.nombre || 'Colaborador';
        const perfilTxt = formatearEtiquetaPerfil(sesion && sesion.perfil);
        const foto = safeUrl(col.fotoUrl);
        const iniciales = obtenerIniciales(nombreCompleto);
        const avHtml = foto
            ? `<img src="${esc(foto)}" alt="${esc(nombreCompleto)}" onerror="this.parentElement.textContent='${esc(iniciales)}'">`
            : esc(iniciales);

        const headerEl = document.createElement('header');
        headerEl.id = 'ccg-shell-topbar';
        headerEl.className = 'sup-topbar ccg-shell-topbar';
        headerEl.innerHTML = `
            <div class="sup-topbar-inner">
                <div class="ccg-topbar-left">
                    <a class="ccg-topbar-back" href="${esc(backHref)}" title="${esc(backLabel)}" aria-label="${esc(backLabel)}">
                        <i class="fas fa-arrow-left"></i>
                        <span>${esc(backLabel)}</span>
                    </a>
                    <a class="sup-brand sup-brand-btn" href="../index.html" title="Ir al inicio de Gestión y Bienestar">
                        <span class="sup-brand-mark">
                            <img src="../img/Icono.png" alt="Pisos Brillantes">
                        </span>
                        <span class="sup-brand-text">
                            <span class="sup-brand-title">${esc(titulo)}</span>
                            <span class="sup-brand-sub">${esc(subtitulo)}</span>
                        </span>
                    </a>
                </div>
                <div class="sup-topbar-actions">
                    <button type="button" class="sup-icon-btn" onclick="CCG_SHELL.alternarModoOscuro()" title="Cambiar apariencia" aria-label="Cambiar apariencia">
                        <i class="fas fa-moon" id="ccgThemeIcon"></i>
                    </button>
                    <button type="button" class="sup-account-btn" onclick="CCG_SHELL.abrirModalCuenta()" aria-label="Mi cuenta">
                        <span class="sup-account-avatar">${avHtml}</span>
                        <span class="sup-account-meta">
                            <span class="sup-account-name">${esc(nombreCorto(nombreCompleto))}</span>
                            <span class="sup-account-role">${esc(perfilTxt)}</span>
                        </span>
                        <i class="fas fa-chevron-down sup-account-chevron"></i>
                    </button>
                </div>
            </div>
        `;
        body.insertBefore(headerEl, body.firstChild);

        if (!document.getElementById('perfil-modal')) {
            const modalEl = document.createElement('div');
            modalEl.id = 'perfil-modal';
            modalEl.className = 'gb-modal';
            modalEl.setAttribute('role', 'dialog');
            modalEl.setAttribute('aria-modal', 'true');
            modalEl.innerHTML = `
                <div class="gb-modal-dialog is-narrow">
                    <div class="gb-modal-header">
                        <h2><i class="fas fa-user-circle"></i> Mi cuenta</h2>
                        <button type="button" class="cuenta-close-btn" onclick="CCG_SHELL.cerrarModalCuenta()" aria-label="Cerrar">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="gb-modal-body">
                        <div class="cuenta-profile">
                            <div class="cuenta-profile-avatar">${avHtml}</div>
                            <div class="cuenta-profile-info">
                                <div class="cuenta-profile-name">${esc(nombreCompleto)}</div>
                                <div class="cuenta-profile-sub">${esc(perfilTxt)}</div>
                            </div>
                        </div>

                        <div class="cuenta-setting-row">
                            <div>
                                <div class="cuenta-setting-title">
                                    <i class="fas fa-moon"></i>
                                    <span>Modo oscuro</span>
                                </div>
                                <div class="cuenta-setting-desc" id="ccgThemeDarkDesc">Tema claro activo en todo el portal</div>
                            </div>
                            <label class="cuenta-switch" aria-label="Activar o desactivar modo oscuro">
                                <input type="checkbox" id="ccgThemeDarkToggle" onchange="CCG_SHELL.alternarModoOscuro()">
                                <span class="cuenta-switch-track"></span>
                                <span class="cuenta-switch-knob"></span>
                            </label>
                        </div>

                        <div class="cuenta-actions-list">
                            <a class="cuenta-row-btn" href="../index.html" style="text-decoration:none;">
                                <span class="cuenta-row-icon"><i class="fas fa-house"></i></span>
                                <span class="cuenta-row-copy">
                                    <div class="cuenta-row-title">Inicio de Gestión y Bienestar</div>
                                    <div class="cuenta-row-sub">Regresar al portal principal</div>
                                </span>
                                <i class="fas fa-chevron-right cuenta-row-chevron"></i>
                            </a>
                            <button type="button" class="cuenta-row-btn is-danger" onclick="CCG_SHELL.cerrarModalCuenta(); CCG_SHELL.cerrarSesion();">
                                <span class="cuenta-row-icon"><i class="fas fa-right-from-bracket"></i></span>
                                <span class="cuenta-row-copy">
                                    <div class="cuenta-row-title">Cerrar sesión</div>
                                    <div class="cuenta-row-sub">Salir de tu cuenta en este dispositivo</div>
                                </span>
                                <i class="fas fa-chevron-right cuenta-row-chevron"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
            modalEl.addEventListener('click', (e) => {
                if (e.target === modalEl) cerrarModalCuenta();
            });
            body.appendChild(modalEl);
        }

        const esOscuro = (global.DB_BIENESTAR && typeof global.DB_BIENESTAR.esModoOscuro === 'function')
            ? global.DB_BIENESTAR.esModoOscuro()
            : localStorage.getItem('pb_gb_priv_dark_mode_v3') === '1';
        aplicarTema(esOscuro);
    }

    function actualizarBadgesBloqueo() {
        document.querySelectorAll('[data-ccg-lock-badge]').forEach((el) => {
            const guardId = el.getAttribute('data-ccg-lock-badge');
            const unlocked = isUnlocked(guardId);
            el.classList.toggle('is-unlocked', unlocked);
            el.innerHTML = unlocked
                ? '<i class="fas fa-lock-open"></i> Desbloqueado'
                : '<i class="fas fa-lock"></i> Clave';
        });
    }

    // Guardia síncrono inmediato antes de pintar el cuerpo
    const sesionInicial = getSession();
    if (!isValidSession(sesionInicial)) {
        window.location.replace('../index.html');
        return;
    }

    async function inicializarShell() {
        const sesion = getSession();
        if (!isValidSession(sesion)) {
            window.location.replace('../index.html');
            return;
        }

        inyectarShell(sesion);
        actualizarBadgesBloqueo();

        const guardId = document.body && document.body.getAttribute('data-ccg-guard');
        if (guardId && PROTECTED_GUARDS[guardId] && !isUnlocked(guardId)) {
            document.body.classList.add('ccg-locked-pending');
            const ok = await promptPassword(guardId);
            if (!ok) {
                window.location.replace(PROTECTED_GUARDS[guardId].fallbackBack || 'index.html');
                return;
            }
            document.body.classList.remove('ccg-locked-pending');
            actualizarBadgesBloqueo();
        }

        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
            navigator.serviceWorker.register('/sw.js').catch(() => {});
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', inicializarShell);
    } else {
        inicializarShell();
    }

    global.CCG_SHELL = {
        getSession,
        isValidSession,
        esProyectoCCG,
        getLegacyAuthSession,
        isUnlocked,
        openProtected,
        promptPassword,
        alternarModoOscuro,
        abrirModalCuenta,
        cerrarModalCuenta,
        cerrarSesion
    };
})(window);
