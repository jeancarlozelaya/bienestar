// =========================================================================
// PIBRISA — CLIENTE FIRESTORE ULTRA-AHORRATIVO PARA GESTIÓN Y BIENESTAR PRIVADO
// -------------------------------------------------------------------------
// • Acceso exclusivo a colaboradores ACTIVOS verificados contra ge_bienestar_accesos
// • Contraseña personal cifrada en cliente con PBKDF2-HMAC-SHA256 (100,000 iter.)
// • Sin PII en documentos públicos ni consultas list
// • Catálogo y Directorio versionados en localStorage para minimizar lecturas
// • Fotos/Evidencias subidas a Google Drive; en Firestore solo se guardan enlaces
// =========================================================================

(function (global) {
    'use strict';

    const FB_VERSION = '11.4.0';
    const STORAGE_CAT_KEY = 'pb_gb_priv_catalogo_fb_v1';
    const STORAGE_DIR_PREFIX = 'pb_gb_priv_dir_fb_v1_';
    const CATALOGO_TTL_MS = 10 * 60 * 1000; // 10 min
    const PBKDF2_ITERATIONS = 100000;

    // Configuración pública del proyecto Firebase (misma que firebase-applet-config.json)
    // Permite que la carpeta gestion-bienestar-privado funcione de forma autónoma en cualquier hosting.
    const DEFAULT_FIREBASE_CONFIG = {
        projectId: 'gen-lang-client-0975380793',
        appId: '1:840648751063:web:7e83c68fd95422ff79bd92',
        apiKey: 'AIzaSyBXwu5bTVSsimfUzp_8wti4OGt5WR5u7R8',
        authDomain: 'gen-lang-client-0975380793.firebaseapp.com',
        firestoreDatabaseId: 'ai-studio-ccg-9476ea53-6f1d-439f-809d-88de4e294a61',
        storageBucket: 'gen-lang-client-0975380793.firebasestorage.app',
        messagingSenderId: '840648751063'
    };

    let _ctxPromise = null;
    let _catalogoMem = null;

    function normTxt(v) {
        return String(v === null || v === undefined ? '' : v).trim();
    }

    function trunc(v, max) {
        return normTxt(v).slice(0, max);
    }

    function normalizarIdentidadAcceso(identidad) {
        return String(identidad || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    }

    function generarId(prefijo) {
        const rand = Math.random().toString(36).slice(2, 8);
        return `${prefijo}_${Date.now().toString(36)}_${rand}`;
    }

    function generarCodigoPermiso() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const arr = new Uint8Array(6);
        if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
            global.crypto.getRandomValues(arr);
        } else {
            for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
        }
        let code = '';
        for (let i = 0; i < arr.length; i++) code += chars[arr[i] % chars.length];
        return code;
    }

    function bytesToHex(bytes) {
        return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    }

    function hexToBytes(hex) {
        const clean = String(hex || '').trim();
        if (clean.length % 2 !== 0) return new Uint8Array(0);
        const out = new Uint8Array(clean.length / 2);
        for (let i = 0; i < out.length; i++) {
            out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
        }
        return out;
    }

    function constantTimeEqualHex(a, b) {
        const sa = String(a || '');
        const sb = String(b || '');
        if (sa.length !== sb.length || sa.length === 0) return false;
        let diff = 0;
        for (let i = 0; i < sa.length; i++) {
            diff |= (sa.charCodeAt(i) ^ sb.charCodeAt(i));
        }
        return diff === 0;
    }

    // Fallback SHA-256 puro en JS para entornos sin crypto.subtle (HTTP local o navegadores antiguos)
    const SHA256_K = new Uint32Array([
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ]);

    function sha256BytesJs(bytes) {
        const len = bytes.length;
        const bitLenHi = Math.floor((len * 8) / 0x100000000);
        const bitLenLo = (len * 8) >>> 0;
        const paddedLen = ((len + 9 + 63) >> 6) << 6;
        const buf = new Uint8Array(paddedLen);
        buf.set(bytes);
        buf[len] = 0x80;
        const dv = new DataView(buf.buffer);
        dv.setUint32(paddedLen - 8, bitLenHi, false);
        dv.setUint32(paddedLen - 4, bitLenLo, false);

        let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
        let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
        const w = new Uint32Array(64);

        for (let off = 0; off < paddedLen; off += 64) {
            for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
            for (let i = 16; i < 64; i++) {
                const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
                const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
                w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
            }
            let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
            for (let i = 0; i < 64; i++) {
                const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
                const ch = (e & f) ^ ((~e) & g);
                const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
                const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
                const maj = (a & b) ^ (a & c) ^ (b & c);
                const t2 = (S0 + maj) >>> 0;
                h = g; g = f; f = e; e = (d + t1) >>> 0;
                d = c; c = b; b = a; a = (t1 + t2) >>> 0;
            }
            h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
            h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
        }

        const out = new Uint8Array(32);
        const outDv = new DataView(out.buffer);
        [h0, h1, h2, h3, h4, h5, h6, h7].forEach((v, idx) => outDv.setUint32(idx * 4, v, false));
        return out;
    }

    function hmacSha256Js(keyBytes, msgBytes) {
        const block = new Uint8Array(64);
        if (keyBytes.length > 64) block.set(sha256BytesJs(keyBytes));
        else block.set(keyBytes);
        const ipad = new Uint8Array(64 + msgBytes.length);
        const opad = new Uint8Array(64 + 32);
        for (let i = 0; i < 64; i++) {
            ipad[i] = block[i] ^ 0x36;
            opad[i] = block[i] ^ 0x5c;
        }
        ipad.set(msgBytes, 64);
        opad.set(sha256BytesJs(ipad), 64);
        return sha256BytesJs(opad);
    }

    function pbkdf2Sha256HexJs(password, saltBytes, iterations) {
        const passBytes = new TextEncoder().encode(String(password || ''));
        const saltBlock = new Uint8Array(saltBytes.length + 4);
        saltBlock.set(saltBytes);
        saltBlock[saltBytes.length + 3] = 1;
        let u = hmacSha256Js(passBytes, saltBlock);
        const dk = new Uint8Array(u);
        for (let i = 1; i < iterations; i++) {
            u = hmacSha256Js(passBytes, u);
            for (let j = 0; j < 32; j++) dk[j] ^= u[j];
        }
        return bytesToHex(dk);
    }

    function obtenerBytesAleatorios(n) {
        const arr = new Uint8Array(n);
        if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
            global.crypto.getRandomValues(arr);
        } else {
            for (let i = 0; i < n; i++) arr[i] = Math.floor(Math.random() * 256);
        }
        return arr;
    }

    async function sha256Hex(texto) {
        const enc = new TextEncoder().encode(String(texto || ''));
        if (global.crypto && global.crypto.subtle && typeof global.crypto.subtle.digest === 'function') {
            const buf = await global.crypto.subtle.digest('SHA-256', enc);
            return bytesToHex(new Uint8Array(buf));
        }
        return bytesToHex(sha256BytesJs(enc));
    }

    async function derivarPbkdf2Hex(password, saltBytes, iterations) {
        if (global.crypto && global.crypto.subtle && typeof global.crypto.subtle.importKey === 'function') {
            const keyMaterial = await global.crypto.subtle.importKey(
                'raw',
                new TextEncoder().encode(String(password || '')),
                { name: 'PBKDF2' },
                false,
                ['deriveBits']
            );
            const bits = await global.crypto.subtle.deriveBits(
                { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
                keyMaterial,
                256
            );
            return bytesToHex(new Uint8Array(bits));
        }
        return pbkdf2Sha256HexJs(password, saltBytes, iterations);
    }

    async function generarPasswordHash(password) {
        const salt = obtenerBytesAleatorios(16);
        const hashHex = await derivarPbkdf2Hex(password, salt, PBKDF2_ITERATIONS);
        return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${hashHex}`;
    }

    async function verificarPasswordHash(password, storedHash) {
        const raw = normTxt(storedHash);
        const m = raw.match(/^pbkdf2\$(\d{5,7})\$([a-f0-9]{16,64})\$([a-f0-9]{64})$/);
        if (!m) return false;
        const iterations = parseInt(m[1], 10);
        const saltBytes = hexToBytes(m[2]);
        const expectedHex = m[3];
        if (!iterations || saltBytes.length < 8) return false;
        const computed = await derivarPbkdf2Hex(password, saltBytes, iterations);
        return constantTimeEqualHex(computed, expectedHex);
    }

    async function calcularIdentidadAcceso(perfilId, identidad) {
        const pId = normTxt(perfilId);
        const norm = normalizarIdentidadAcceso(identidad);
        if (!pId || !norm) return null;
        const idHash = await sha256Hex(norm);
        return {
            norm,
            idHash,
            accesoId: `${pId}__${idHash.slice(0, 32)}`
        };
    }

    async function cargarConfigFirebase() {
        // Si se abre como archivo local (file://), usar la configuración embebida directamente sin provocar errores CORS
        if (global.location && global.location.protocol === 'file:') {
            return DEFAULT_FIREBASE_CONFIG;
        }
        const rutas = ['../firebase-applet-config.json', '/firebase-applet-config.json', './firebase-applet-config.json'];
        for (const ruta of rutas) {
            try {
                const resp = await fetch(ruta, { cache: 'no-cache' });
                if (resp.ok) {
                    const cfg = await resp.json();
                    if (cfg && cfg.apiKey && cfg.projectId) return cfg;
                }
            } catch (e) {}
        }
        return DEFAULT_FIREBASE_CONFIG;
    }

    async function asegurarInit() {
        if (_ctxPromise) return _ctxPromise;
        _ctxPromise = (async () => {
            const cfg = await cargarConfigFirebase();
            const [appMod, fsMod] = await Promise.all([
                import(`https://www.gstatic.com/firebasejs/${FB_VERSION}/firebase-app.js`),
                import(`https://www.gstatic.com/firebasejs/${FB_VERSION}/firebase-firestore.js`)
            ]);

            const existing = appMod.getApps().find((a) => a.name === 'pibrisa-bienestar-privado');
            const app = existing || appMod.initializeApp(cfg, 'pibrisa-bienestar-privado');
            const db = cfg.firestoreDatabaseId
                ? fsMod.getFirestore(app, cfg.firestoreDatabaseId)
                : fsMod.getFirestore(app);

            return { app, db, sdk: fsMod };
        })();

        try {
            return await _ctxPromise;
        } catch (err) {
            _ctxPromise = null;
            throw err;
        }
    }

    // ==================== CATÁLOGO DE PROYECTOS (CACHÉ 10 MIN) ====================
    function leerCatalogoCache() {
        try {
            const raw = localStorage.getItem(STORAGE_CAT_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.proyectos) && parsed.fetchedAt) return parsed;
        } catch (e) {}
        return null;
    }

    async function obtenerCatalogoProyectos(forzar = false) {
        if (!forzar && _catalogoMem && Array.isArray(_catalogoMem.proyectos) && _catalogoMem.proyectos.length > 0) {
            return _catalogoMem;
        }

        const cached = leerCatalogoCache();
        if (!forzar && cached && cached.proyectos.length > 0 && (Date.now() - cached.fetchedAt) < CATALOGO_TTL_MS) {
            _catalogoMem = cached;
            return cached;
        }

        try {
            const { db, sdk } = await asegurarInit();
            const snap = await sdk.getDoc(sdk.doc(db, 'ge_bienestar_catalogo', 'proyectos'));
            if (snap && snap.exists()) {
                const d = snap.data() || {};
                const proyectos = Array.isArray(d.proyectos) ? d.proyectos.filter((p) => p && p.id) : [];
                const cat = {
                    proyectos,
                    defaultPerfilId: normTxt(d.defaultPerfilId || (proyectos[0] && proyectos[0].id) || ''),
                    fetchedAt: Date.now()
                };
                _catalogoMem = cat;
                try { localStorage.setItem(STORAGE_CAT_KEY, JSON.stringify(cat)); } catch (e) {}
                return cat;
            }
        } catch (err) {
            console.warn('Catálogo Bienestar Firebase no disponible:', err && err.message ? err.message : err);
        }

        if (cached && cached.proyectos.length > 0) {
            _catalogoMem = cached;
            return cached;
        }
        return { proyectos: [], defaultPerfilId: '', fetchedAt: Date.now() };
    }

    // ==================== DIRECTORIO & TEMA ACTIVO (1 LECTURA VERSIONADA) ====================
    async function obtenerDirectorioPerfil(perfil, forzar = false) {
        const perfilId = normTxt(perfil && perfil.id);
        if (!perfilId) return { ok: false, activos: [], temaActivo: { tema: '', activo: false } };

        const dirKey = STORAGE_DIR_PREFIX + perfilId;
        let cached = null;
        try {
            const raw = localStorage.getItem(dirKey);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.activos)) cached = parsed;
            }
        } catch (e) {}

        const versionEsperada = Number((perfil && perfil.directorioVersion) || 0);
        if (!forzar && cached && cached.fetchedAt && (Date.now() - cached.fetchedAt) < CATALOGO_TTL_MS &&
            (versionEsperada === 0 || Number(cached.version) === versionEsperada)) {
            return {
                ok: true,
                activos: cached.activos,
                temaActivo: cached.temaActivo || { tema: '', activo: false },
                version: cached.version || 0,
                fromCache: true
            };
        }

        try {
            const { db, sdk } = await asegurarInit();
            const snap = await sdk.getDoc(sdk.doc(db, 'ge_bienestar_directorio', perfilId));
            if (snap && snap.exists()) {
                const d = snap.data() || {};
                const activos = Array.isArray(d.activos) ? d.activos : [];
                const temaRaw = (d.temaActivo && typeof d.temaActivo === 'object') ? d.temaActivo : {};
                const temaActivo = { tema: normTxt(temaRaw.tema || ''), activo: Boolean(temaRaw.activo) };
                const ver = Number(d.version || versionEsperada || 0);
                try {
                    localStorage.setItem(dirKey, JSON.stringify({
                        perfilId,
                        version: ver,
                        fetchedAt: Date.now(),
                        activos,
                        temaActivo
                    }));
                } catch (e) {}
                return { ok: true, activos, temaActivo, version: ver, fromCache: false };
            }
        } catch (err) {
            console.warn('Error leyendo directorio Bienestar:', err && err.message ? err.message : err);
        }

        if (cached) {
            return {
                ok: true,
                activos: cached.activos || [],
                temaActivo: cached.temaActivo || { tema: '', activo: false },
                version: cached.version || 0,
                fromCache: true
            };
        }
        return { ok: false, activos: [], temaActivo: { tema: '', activo: false } };
    }

    // ==================== ACCESO COLABORADORES ACTIVOS & CONTRASEÑA ====================
    function mapearColaboradorDesdeAcceso(docData, identidadOriginal) {
        const d = docData || {};
        return {
            identidad: normTxt(identidadOriginal || ''),
            nombre: normTxt(d.nombre || 'Colaborador'),
            fotoUrl: normTxt(d.fotoUrl || ''),
            fechaInicio: normTxt(d.fechaInicio || ''),
            duracionContrato: normTxt(d.duracionContrato || ''),
            cumpleMes: Number(d.cumpleMes || 0),
            cumpleDia: Number(d.cumpleDia || 0)
        };
    }

    async function consultarAccesoColaborador(perfilId, identidad) {
        const info = await calcularIdentidadAcceso(perfilId, identidad);
        if (!info) {
            return { encontrado: false, activo: false, error: 'Ingresa un número de identidad válido.' };
        }
        const { db, sdk } = await asegurarInit();
        let usadoInfo = info;
        let snap = await sdk.getDoc(sdk.doc(db, 'ge_bienestar_accesos', info.accesoId));

        // Respaldo para identidades hondureñas importadas de Excel/Sheets sin cero inicial (12 dígitos)
        if ((!snap || !snap.exists()) && /^0\d{12}$/.test(info.norm)) {
            const altInfo = await calcularIdentidadAcceso(perfilId, info.norm.slice(1));
            if (altInfo) {
                const altSnap = await sdk.getDoc(sdk.doc(db, 'ge_bienestar_accesos', altInfo.accesoId));
                if (altSnap && altSnap.exists()) {
                    snap = altSnap;
                    usadoInfo = altInfo;
                }
            }
        }

        if (!snap || !snap.exists()) {
            return { encontrado: false, activo: false, accesoId: info.accesoId };
        }
        const d = snap.data() || {};
        const activo = d.activo === true;
        const pwdHash = typeof d.passwordHash === 'string' ? d.passwordHash : '';
        return {
            encontrado: true,
            activo,
            tieneContrasena: Boolean(pwdHash),
            passwordResetAt: normTxt(d.passwordResetAt || ''),
            passwordHash: pwdHash,
            accesoId: usadoInfo.accesoId,
            colaborador: mapearColaboradorDesdeAcceso(d, identidad)
        };
    }

    async function establecerContrasenaInicial(perfilId, identidad, nuevaContrasena, accesoIdOverride = '') {
        const pwd = String(nuevaContrasena || '');
        if (pwd.length < 4) throw new Error('La contraseña debe tener al menos 4 caracteres.');
        if (pwd.length > 64) throw new Error('La contraseña no puede exceder 64 caracteres.');

        let targetAccesoId = normTxt(accesoIdOverride);
        if (!targetAccesoId) {
            const consulta = await consultarAccesoColaborador(perfilId, identidad);
            if (!consulta || !consulta.encontrado) throw new Error('No encontramos tu identidad en este proyecto.');
            targetAccesoId = consulta.accesoId;
        }

        const passwordHash = await generarPasswordHash(pwd);
        const { db, sdk } = await asegurarInit();
        await sdk.updateDoc(sdk.doc(db, 'ge_bienestar_accesos', targetAccesoId), {
            passwordHash,
            updatedAt: sdk.serverTimestamp()
        });
        return { ok: true, accesoId: targetAccesoId, passwordHash };
    }

    async function autenticarColaborador(perfilId, identidad, password) {
        const consulta = await consultarAccesoColaborador(perfilId, identidad);
        if (!consulta.encontrado) {
            return { ok: false, motivo: 'no_encontrado', error: 'No encontramos tu identidad como colaborador activo en este proyecto.' };
        }
        if (!consulta.activo) {
            return { ok: false, motivo: 'inactivo', error: 'Tu acceso está inhabilitado porque ya no figuras como colaborador activo en este proyecto.' };
        }
        if (!consulta.tieneContrasena) {
            return { ok: false, motivo: 'sin_contrasena', consulta };
        }
        const valida = await verificarPasswordHash(password, consulta.passwordHash);
        if (!valida) {
            return { ok: false, motivo: 'password_invalida', error: 'La contraseña ingresada es incorrecta.' };
        }
        return {
            ok: true,
            accesoId: consulta.accesoId,
            passwordHash: consulta.passwordHash,
            colaborador: consulta.colaborador
        };
    }

    async function validarSesionActiva(sesion) {
        if (!sesion || !sesion.perfil || !sesion.perfil.id || !sesion.colaborador || !sesion.colaborador.identidad) {
            return { valida: false, razon: 'invalida', mensaje: 'Tu sesión expiró. Inicia sesión nuevamente.' };
        }
        const consulta = await consultarAccesoColaborador(sesion.perfil.id, sesion.colaborador.identidad);
        if (!consulta.encontrado || !consulta.activo) {
            return {
                valida: false,
                razon: 'inactivo',
                mensaje: 'Tu acceso a Gestión y Bienestar fue inhabilitado porque ya no figuras como colaborador activo en este proyecto.'
            };
        }
        if (!consulta.tieneContrasena) {
            return {
                valida: false,
                razon: 'reset',
                mensaje: 'Tu contraseña fue reiniciada por coordinación. Ingresa tu identidad para crear una nueva contraseña.'
            };
        }
        if (sesion.passwordHash && consulta.passwordHash !== sesion.passwordHash) {
            return {
                valida: false,
                razon: 'pwd_changed',
                mensaje: 'Tu contraseña fue actualizada. Inicia sesión nuevamente.'
            };
        }
        return {
            valida: true,
            colaborador: consulta.colaborador,
            passwordHash: consulta.passwordHash
        };
    }

    // ==================== SUBIDA DE FOTOS A GOOGLE DRIVE (NUNCA BASE64 EN FIRESTORE) ====================
    function extraerBase64SinPrefijo(dataUrl) {
        const s = String(dataUrl || '');
        const idx = s.indexOf(',');
        return idx >= 0 ? s.slice(idx + 1) : s;
    }

    async function subirFotosPermisoADrive(codigo, items = []) {
        const urlEndpoint = (global.CONFIG_BIENESTAR && global.CONFIG_BIENESTAR.MEDIA_UPLOAD_URL) || '';
        if (!urlEndpoint || !Array.isArray(items) || items.length === 0) return [];
        const urls = [];
        for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (!it || !it.dataUrl) continue;
            try {
                const body = new URLSearchParams({
                    accion: 'upload',
                    codigo: codigo,
                    archivo: extraerBase64SinPrefijo(it.dataUrl),
                    nombre: it.name || it.nombre || `evidencia_${i + 1}.jpg`
                });
                const resp = await fetch(urlEndpoint, {
                    method: 'POST',
                    credentials: 'omit',
                    redirect: 'follow',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
                    body: body.toString()
                });
                const json = await resp.json().catch(() => null);
                if (json && json.success && json.url) urls.push(json.url);
            } catch (err) {
                console.warn('Error subiendo evidencia de permiso a Drive:', err);
            }
        }
        return urls;
    }

    async function subirFotosCarnetADrive(identidad, items = []) {
        const urlEndpoint = (global.CONFIG_BIENESTAR && global.CONFIG_BIENESTAR.MEDIA_UPLOAD_URL) || '';
        if (!urlEndpoint || !Array.isArray(items) || items.length === 0) return [];
        const urls = [];
        for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (!it || !it.dataUrl) continue;
            try {
                const body = new URLSearchParams({
                    accion: 'uploadCarnet',
                    identidad: normTxt(identidad) || 'carnet',
                    archivo: extraerBase64SinPrefijo(it.dataUrl),
                    nombre: it.name || it.nombre || `carnet_${i + 1}.jpg`
                });
                const resp = await fetch(urlEndpoint, {
                    method: 'POST',
                    credentials: 'omit',
                    redirect: 'follow',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
                    body: body.toString()
                });
                const json = await resp.json().catch(() => null);
                if (json && json.success && json.url) urls.push(json.url);
            } catch (err) {
                console.warn('Error subiendo fotografía de carnet a Drive:', err);
            }
        }
        return urls;
    }

    // ==================== ENVÍOS A FIRESTORE (0 LECTURAS, 1-2 ESCRITURAS) ====================
    async function enviarSugerenciaFirestore(perfilId, datos) {
        const pId = normTxt(perfilId);
        if (!pId) throw new Error('Proyecto no seleccionado.');
        const { db, sdk } = await asegurarInit();
        const itemId = generarId('sug');

        const payload = {
            id: itemId,
            fecha: trunc(datos.fecha || new Date().toISOString(), 40),
            nombre: trunc(datos.nombre || '', 120),
            identidad: trunc(datos.identidad || '', 40),
            mensaje: trunc(datos.mensaje || '', 2000),
            vista: false
        };

        await sdk.setDoc(sdk.doc(db, 'ge_perfiles', pId, 'bienestar_inbox', itemId), {
            id: itemId,
            perfilId: pId,
            tipo: 'sugerencia',
            payload,
            createdAt: sdk.serverTimestamp()
        });
        return { ok: true, id: itemId };
    }

    async function enviarPermisoFirestore(perfilId, datos) {
        const pId = normTxt(perfilId);
        if (!pId) throw new Error('Proyecto no seleccionado.');
        const { db, sdk } = await asegurarInit();
        const codigo = trunc(datos.codigo || generarCodigoPermiso(), 16).toUpperCase();
        const itemId = generarId('per');
        const fotosLimpias = trunc(datos.fotos || '', 2000);
        const fechaSolicitud = trunc(datos.fechaSolicitud || new Date().toISOString(), 40);
        const fechaPermiso = trunc(datos.fechaPermiso || new Date().toISOString().slice(0, 10), 20);
        const fechaFin = trunc(datos.fechaFin || fechaPermiso, 40);
        const tipoPermiso = datos.tipoPermiso === 'horas' ? 'horas' : 'dias';
        const cantidadDias = trunc(datos.cantidadDias || '', 20);
        const horasPermiso = trunc(datos.horasPermiso || '', 60);
        const colaborador = trunc(datos.colaborador || datos.nombre || '', 140);
        const identidad = trunc(datos.identidad || '', 40);
        const telefono = trunc(datos.telefono || '', 30);
        const motivo = trunc(datos.motivo || 'Permiso', 2000);

        const payload = {
            codigo,
            fechaSolicitud,
            fechaPermiso,
            fechaInicio: fechaPermiso,
            fechaFin,
            tipoPermiso,
            cantidadDias,
            horasPermiso,
            colaborador,
            nombre: colaborador,
            identidad,
            telefono,
            motivo,
            justificacion: motivo,
            fotos: fotosLimpias.startsWith('data:') ? '' : fotosLimpias,
            evidencias: fotosLimpias.startsWith('data:') ? '' : fotosLimpias,
            estado: 'Pendiente',
            motivoRechazo: '',
            comentarioAdmin: ''
        };

        const batch = sdk.writeBatch(db);
        batch.set(sdk.doc(db, 'ge_perfiles', pId, 'bienestar_inbox', itemId), {
            id: itemId,
            perfilId: pId,
            tipo: 'permiso',
            payload,
            createdAt: sdk.serverTimestamp()
        });

        batch.set(sdk.doc(db, 'ge_permisos_estado', codigo), {
            codigo,
            perfilId: pId,
            fechaSolicitud,
            nombre: colaborador,
            fechaInicio: fechaPermiso,
            fechaFin,
            tipoPermiso,
            cantidadDias,
            horasPermiso,
            telefono,
            motivo,
            justificacion: motivo,
            estado: 'Pendiente',
            evidencias: fotosLimpias.startsWith('data:') ? '' : fotosLimpias,
            comentarioAdmin: '',
            updatedAt: sdk.serverTimestamp()
        });

        await batch.commit();
        return { ok: true, id: itemId, codigo, permiso: payload };
    }

    async function consultarPermisoPorCodigoFirestore(codigo) {
        const codLimpio = trunc(codigo || '', 16).toUpperCase();
        if (!/^[A-Z0-9-]{5,16}$/.test(codLimpio)) {
            return { success: false, permiso: null };
        }
        const { db, sdk } = await asegurarInit();
        const snap = await sdk.getDoc(sdk.doc(db, 'ge_permisos_estado', codLimpio));
        if (!snap || !snap.exists()) {
            return { success: false, permiso: null };
        }
        const d = snap.data() || {};
        return {
            success: true,
            permiso: {
                codigo: d.codigo || codLimpio,
                fechaSolicitud: d.fechaSolicitud || '',
                fechaPermiso: d.fechaInicio || '',
                fechaFin: d.fechaFin || d.fechaInicio || '',
                tipoPermiso: d.tipoPermiso || (d.horasPermiso ? 'horas' : 'dias'),
                cantidadDias: d.cantidadDias || '',
                horasPermiso: d.horasPermiso || '',
                colaborador: d.nombre || '',
                telefono: d.telefono || '',
                motivo: d.motivo || d.justificacion || '',
                fotos: d.evidencias || '',
                estado: d.estado || 'Pendiente',
                motivoRechazo: d.comentarioAdmin || ''
            }
        };
    }

    async function enviarCarnetFirestore(perfilId, datos) {
        const pId = normTxt(perfilId);
        if (!pId) throw new Error('Proyecto no seleccionado.');
        const { db, sdk } = await asegurarInit();
        const itemId = generarId('car');
        const fotosLimpias = trunc(datos.fotos || '', 2000);
        const nowIso = trunc(datos.fechaSolicitud || new Date().toISOString(), 40);

        const payload = {
            id: itemId,
            fechaSolicitud: nowIso,
            fecha: nowIso,
            colaborador: trunc(datos.nombre || '', 140),
            nombre: trunc(datos.nombre || '', 140),
            identidad: trunc(datos.identidad || '', 40),
            motivo: trunc(datos.motivo || 'Solicitud de carnet', 120),
            observaciones: trunc(datos.observaciones || '', 500),
            fotos: fotosLimpias.startsWith('data:') ? '' : fotosLimpias,
            evidencia: fotosLimpias.startsWith('data:') ? '' : fotosLimpias,
            vista: false
        };

        await sdk.setDoc(sdk.doc(db, 'ge_perfiles', pId, 'bienestar_inbox', itemId), {
            id: itemId,
            perfilId: pId,
            tipo: 'carnet',
            payload,
            createdAt: sdk.serverTimestamp()
        });
        return { ok: true, id: itemId };
    }

    async function enviarEncuestaFirestore(perfil, datos) {
        const pId = normTxt(perfil && perfil.id);
        if (!pId) throw new Error('Proyecto no seleccionado.');
        const { db, sdk } = await asegurarInit();
        const itemId = generarId('enc');
        const etiquetaProy = perfil.ubicacion ? `${perfil.proyecto} - ${perfil.ubicacion}` : (perfil.proyecto || '');

        const payload = {
            id: itemId,
            fecha: trunc(datos.fecha || new Date().toISOString(), 40),
            nombre: trunc(datos.nombre || '', 140),
            identidad: trunc(datos.identidad || '', 40),
            proyecto: trunc(etiquetaProy, 160),
            tiempo: trunc(datos.tiempo || '', 80),
            area: '',
            clima_1: trunc(datos.clima_1 || datos.p1 || '', 5),
            clima_2: trunc(datos.clima_2 || datos.p2 || '', 5),
            clima_3: trunc(datos.clima_3 || datos.p3 || '', 5),
            clima_4: trunc(datos.clima_4 || datos.p4 || '', 5),
            clima_5: trunc(datos.clima_5 || datos.p5 || '', 5),
            clima_6: trunc(datos.clima_6 || datos.p6 || '', 5),
            super_1: trunc(datos.super_1 || datos.p7 || '', 5),
            super_2: trunc(datos.super_2 || datos.p8 || '', 5),
            super_3: trunc(datos.super_3 || datos.p9 || '', 5),
            super_4: trunc(datos.super_4 || datos.p10 || '', 5),
            super_5: trunc(datos.super_5 || datos.p11 || '', 5),
            super_6: trunc(datos.super_6 || datos.p12 || '', 5),
            super_7: trunc(datos.super_7 || datos.p13 || '', 5),
            super_8: trunc(datos.super_8 || datos.p14 || '', 5),
            coord_1: trunc(datos.coord_1 || datos.p15 || '', 5),
            coord_2: trunc(datos.coord_2 || datos.p16 || '', 5),
            coord_3: trunc(datos.coord_3 || datos.p17 || '', 5),
            coord_4: trunc(datos.coord_4 || datos.p18 || '', 5),
            respeto_1: trunc(datos.respeto_1 || datos.p19 || '', 5),
            respeto_2: trunc(datos.respeto_2 || datos.p20 || '', 5),
            respeto_3: trunc(datos.respeto_3 || datos.p21 || '', 5),
            respeto_4: trunc(datos.respeto_4 || datos.p22 || '', 5),
            mejorar: trunc(datos.mejorar || '', 1500),
            maltrato: trunc(datos.maltrato || '', 1500),
            gusta_cambiar: trunc(datos.gusta_cambiar || datos.comentarios || '', 1500)
        };

        await sdk.setDoc(sdk.doc(db, 'ge_perfiles', pId, 'bienestar_inbox', itemId), {
            id: itemId,
            perfilId: pId,
            tipo: 'encuesta',
            payload,
            createdAt: sdk.serverTimestamp()
        });
        return { ok: true, id: itemId };
    }

    async function enviarParticipacionFirestore(perfil, datos) {
        const pId = normTxt(perfil && perfil.id);
        if (!pId) throw new Error('Proyecto no seleccionado.');
        const { db, sdk } = await asegurarInit();
        const itemId = generarId('exa');
        const ahora = new Date();
        const fecha = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;
        const hora = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
        const etiquetaProy = perfil.ubicacion ? `${perfil.proyecto} - ${perfil.ubicacion}` : (perfil.proyecto || '');

        const payload = {
            id: itemId,
            fecha,
            hora,
            nombre: trunc(datos.nombre || '', 140),
            identidad: trunc(datos.identidad || '', 40),
            proyecto: trunc(etiquetaProy, 160),
            tema: trunc(datos.tema || '', 200),
            resultado: 'Participó',
            comentario: ''
        };

        await sdk.setDoc(sdk.doc(db, 'ge_perfiles', pId, 'bienestar_inbox', itemId), {
            id: itemId,
            perfilId: pId,
            tipo: 'examen',
            payload,
            createdAt: sdk.serverTimestamp()
        });
        return { ok: true, id: itemId };
    }

    global.PB_GB_FB = {
        normalizarIdentidadAcceso,
        generarCodigoPermiso,
        obtenerCatalogoProyectos,
        obtenerDirectorioPerfil,
        consultarAccesoColaborador,
        establecerContrasenaInicial,
        autenticarColaborador,
        validarSesionActiva,
        subirFotosPermisoADrive,
        subirFotosCarnetADrive,
        enviarSugerenciaFirestore,
        enviarPermisoFirestore,
        consultarPermisoPorCodigoFirestore,
        enviarCarnetFirestore,
        enviarEncuestaFirestore,
        enviarParticipacionFirestore
    };
})(window);
