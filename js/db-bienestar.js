// ==================== ALMACENAMIENTO LOCAL — GESTIÓN Y BIENESTAR ====================
(function (global) {
    'use strict';

    const KEYS = {
        PERFILES: 'pb_gb_priv_perfiles_v4',
        SESION: 'pb_gb_priv_sesion_v4',
        BUNDLE_PREFIX: 'pb_gb_priv_bundle_v4_',
        PERMISOS_PREFIX: 'pb_gb_priv_permisos_v4_',
        DRAFT_PREFIX: 'pb_gb_priv_draft_v1_',
        DARK_MODE: 'pb_gb_priv_dark_mode_v3'
    };

    function leerJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            return parsed !== null && parsed !== undefined ? parsed : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function guardarJson(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            return false;
        }
    }

    function draftKey(perfilId, identidad, formKey) {
        return KEYS.DRAFT_PREFIX + perfilId + '_' + identidad + '_' + formKey;
    }

    global.DB_BIENESTAR = {
        obtenerPerfiles() {
            const arr = leerJson(KEYS.PERFILES, []);
            return Array.isArray(arr) ? arr : [];
        },

        guardarPerfiles(lista) {
            return guardarJson(KEYS.PERFILES, Array.isArray(lista) ? lista : []);
        },

        obtenerSesion() {
            return leerJson(KEYS.SESION, null);
        },

        guardarSesion(sesion) {
            if (!sesion) {
                try { localStorage.removeItem(KEYS.SESION); } catch (e) {}
                return true;
            }
            return guardarJson(KEYS.SESION, sesion);
        },

        limpiarSesion() {
            try { localStorage.removeItem(KEYS.SESION); } catch (e) {}
        },

        obtenerBundle(perfilId, identidad) {
            if (!perfilId || !identidad) return null;
            return leerJson(KEYS.BUNDLE_PREFIX + perfilId + '_' + identidad, null);
        },

        guardarBundle(perfilId, identidad, bundle) {
            if (!perfilId || !identidad || !bundle) return false;
            return guardarJson(KEYS.BUNDLE_PREFIX + perfilId + '_' + identidad, {
                updatedAt: Date.now(),
                data: bundle
            });
        },

        obtenerMisPermisos(perfilId, identidad) {
            if (!perfilId || !identidad) return [];
            const arr = leerJson(KEYS.PERMISOS_PREFIX + perfilId + '_' + identidad, []);
            return Array.isArray(arr) ? arr : [];
        },

        guardarMisPermisos(perfilId, identidad, lista) {
            if (!perfilId || !identidad) return false;
            return guardarJson(KEYS.PERMISOS_PREFIX + perfilId + '_' + identidad, Array.isArray(lista) ? lista.slice(0, 60) : []);
        },

        obtenerBorrador(perfilId, identidad, formKey) {
            if (!perfilId || !identidad || !formKey) return null;
            const entry = leerJson(draftKey(perfilId, identidad, formKey), null);
            return entry && entry.data ? entry : null;
        },

        guardarBorrador(perfilId, identidad, formKey, data) {
            if (!perfilId || !identidad || !formKey || !data) return false;
            const key = draftKey(perfilId, identidad, formKey);
            const payload = { updatedAt: Date.now(), data };
            if (guardarJson(key, payload)) return true;
            // Si excede cuota por imágenes en base64, guarda al menos los campos de texto
            if (data && Array.isArray(data.fotos) && data.fotos.length) {
                const sinFotos = { ...data, fotos: [] };
                return guardarJson(key, { updatedAt: Date.now(), data: sinFotos });
            }
            return false;
        },

        eliminarBorrador(perfilId, identidad, formKey) {
            if (!perfilId || !identidad || !formKey) return;
            try { localStorage.removeItem(draftKey(perfilId, identidad, formKey)); } catch (e) {}
        },

        esModoOscuro() {
            try { return localStorage.getItem(KEYS.DARK_MODE) === '1'; } catch (e) { return false; }
        },

        guardarModoOscuro(activo) {
            try { localStorage.setItem(KEYS.DARK_MODE, activo ? '1' : '0'); } catch (e) {}
        }
    };
})(window);
