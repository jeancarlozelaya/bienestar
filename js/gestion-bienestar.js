// ==================== GESTIÓN Y BIENESTAR — LÓGICA PRINCIPAL (FIREBASE + VISTAS FORMULARIO) ====================
(function (global) {
    'use strict';

    const BRAND_COLOR = '#1d4ed8';

    // Exactamente las mismas preguntas que en Gestión y Bienestar (CCG)
    const PREGUNTAS_ENCUESTA = [
        {
            bloque: 'Clima Laboral',
            icono: 'fas fa-building',
            items: [
                { id: 'clima_1', texto: 'Me siento a gusto trabajando en esta organización.' },
                { id: 'clima_2', texto: 'Existe respeto entre los compañeros de trabajo.' },
                { id: 'clima_3', texto: 'Mis compañeros colaboran entre sí cuando alguien necesita ayuda.' },
                { id: 'clima_4', texto: 'Puedo realizar mi trabajo sin sentir un ambiente de tensión constante.' },
                { id: 'clima_5', texto: 'Siento que puedo expresar una opinión sin temor a represalias.' },
                { id: 'clima_6', texto: 'Los problemas laborales se atienden de manera adecuada.' }
            ]
        },
        {
            bloque: 'Trato de Encargados y Supervisores',
            icono: 'fas fa-user-tie',
            items: [
                { id: 'super_1', texto: 'Mi encargado/supervisor me trata con respeto.' },
                { id: 'super_2', texto: 'Mi encargado/supervisor escucha mis opiniones y sugerencias.' },
                { id: 'super_3', texto: 'Cuando cometo un error, se me corrige de manera respetuosa.' },
                { id: 'super_4', texto: 'Las llamadas de atención se realizan de manera profesional.' },
                { id: 'super_5', texto: 'Mi encargado/supervisor reconoce cuando realizo un buen trabajo.' },
                { id: 'super_6', texto: 'Considero que mi encargado/supervisor es justo con el personal.' },
                { id: 'super_7', texto: 'Mi encargado/supervisor respeta mi dignidad como trabajador.' },
                { id: 'super_8', texto: 'Puedo hablar con mi encargado/supervisor sobre un problema sin miedo.' }
            ]
        },
        {
            bloque: 'Trato de Coordinación',
            icono: 'fas fa-users-cog',
            items: [
                { id: 'coord_1', texto: 'La coordinación mantiene una comunicación adecuada con los auxiliares.' },
                { id: 'coord_2', texto: 'La coordinación escucha las necesidades del personal operativo.' },
                { id: 'coord_3', texto: 'Considero que coordinación conoce las dificultades que enfrentamos en nuestro trabajo diario.' },
                { id: 'coord_4', texto: 'Siento que coordinación está interesada en mejorar las condiciones de trabajo.' }
            ]
        },
        {
            bloque: 'Respeto y Dignidad Laboral',
            icono: 'fas fa-handshake',
            items: [
                { id: 'respeto_1', texto: 'Me siento respetado por mis compañeros.' },
                { id: 'respeto_2', texto: 'Me siento respetado por mis supervisores.' },
                { id: 'respeto_3', texto: 'No he sido objeto de burlas, humillaciones o comentarios ofensivos en el trabajo.' },
                { id: 'respeto_4', texto: 'Las llamadas de atención se realizan de manera privada y respetuosa cuando corresponde.' }
            ]
        }
    ];

    const MENSAJES_CUMPLE_SINGULAR = [
        () => '🎉 ¡Feliz cumpleaños! 🎂 Que este nuevo año de vida te acerque a cumplir todos tus sueños. Sigue adelante con valentía y determinación. ¡El futuro es tuyo! 🚀✨',
        () => '🎂 ¡Muchas felicidades! 🥳 Que este día sea el comienzo de un año lleno de oportunidades, crecimiento y éxito. ¡Disfruta tu día y sigue brillando! 🌟🎊',
        () => '🎈 ¡Feliz cumpleaños! 🎉 Que la felicidad, la salud y el amor te acompañen siempre. Nunca dejes de soñar en grande y luchar por lo que quieres. 🚀🥂',
        () => '🎁 ¡Felicidades! 🎂 Hoy celebramos tu vida y todo lo increíble que eres. Que sigas conquistando metas y viviendo momentos inolvidables. 🎊🥳',
        () => '🎊 ¡Que viva el cumpleañero! 🥳 Que este año traiga nuevas aventuras, aprendizajes y muchas victorias. Confía en ti mismo y sigue adelante. 🎂🔥',
        () => '🌟 ¡Feliz vuelta al sol! 🎂 Que cada mañana de este nuevo año te regale motivos para sonreír, energía para avanzar y bendiciones sin medida. 🎈✨',
        () => '🥳 ¡Hoy es tu gran día! 🎉 Gracias por aportar tu esfuerzo, tu alegría y tu talento cada día. ¡Que celebres rodeado de quienes más quieres! 🎂💛',
        () => '🎂 ¡Muchísimas felicidades! 🎁 Que este nuevo capítulo venga cargado de paz, prosperidad y metas cumplidas. ¡Disfruta cada instante al máximo! 🌟🥂',
        () => '🎉 ¡A celebrar en grande! 🥳 Te deseamos un cumpleaños inolvidable, lleno de abrazos sinceros, risas contagiosas y sueños hechos realidad. 🎈🎂',
        () => '✨ ¡Feliz cumpleaños! 🎊 Que la vida te premie con salud abundante, proyectos exitosos y momentos que llenen tu corazón de alegría. 🎁🌟',
        () => '🎈 ¡Hoy brindamos por ti! 🥂 Que nunca te falten motivos para agradecer, fuerzas para superar retos y sueños nuevos por conquistar. ¡Felicidades! 🎂🚀',
        () => '🎁 ¡Un año más de luz y logros! 🌟 Que este día especial esté lleno de sorpresas bonitas, cariño genuino y mucha felicidad. ¡Feliz cumpleaños! 🥳🎉',
        () => '🎂 ¡Que tengas un día espectacular! 🎊 Te deseamos un año lleno de puertas abiertas, nuevas alegrías y éxitos bien merecidos. ¡Sigue brillando! ✨🔥',
        () => '🥳 ¡Feliz cumpleaños! 🎈 Que cada paso que des en este nuevo año te acerque más a tus anhelos y te llene de orgullo y satisfacción. 🎂💫',
        () => '🌟 ¡Celebramos tu vida hoy! 🎉 Que el entusiasmo, la buena salud y las grandes bendiciones te acompañen en cada día de esta nueva etapa. 🎁🥂',
        () => '🎊 ¡Muchas bendiciones en tu cumpleaños! 🎂 Que nunca falten la alegría en tu hogar, el éxito en tus proyectos y la paz en tu corazón. 🎈✨',
        () => '🚀 ¡Feliz cumpleaños! 🥳 Eres una persona valiosa y hoy te deseamos un año extraordinario lleno de aprendizajes, triunfos y felicidad. 🎂🌟',
        () => '🎈 ¡Que sea un cumpleaños mágico! 🎁 Disfruta tu día con alegría, celebra todo lo que has logrado y prepárate para lo mejor que está por venir. 🎉✨',
        () => '🎂 ¡Felicidades en tu día! 🌟 Que este nuevo año te sorprenda con buenas noticias, momentos memorables y razones de sobra para sonreír. 🥳🥂',
        () => '🎉 ¡Feliz cumpleaños y mil éxitos más! 🎊 Que cada deseo que pidas al soplar las velas se convierta en una hermosa realidad. ¡A disfrutar! 🎂🔥'
    ];

    const MENSAJES_CUMPLE_PLURAL = [
        (nombres) => `🎉 ¡Hoy celebramos a ${nombres}! 🎂 Que este nuevo año de vida les acerque a cumplir todos sus sueños y metas. ¡El futuro es suyo! 🚀✨`,
        () => '🥳 ¡Muchas felicidades! 🎂 Que este día sea el comienzo de un año lleno de oportunidades, crecimiento, salud y éxito. ¡Sigan brillando! 🌟🎊',
        () => '🎈 ¡Feliz cumpleaños! 🎉 Que la alegría y las bendiciones les acompañen siempre en cada paso y logro. ¡A celebrar en grande! 🚀🥂',
        () => '🎁 ¡Doble alegría hoy en nuestro equipo! 🎂 Les deseamos un año maravilloso repleto de salud, unión, risas y grandes victorias. 🥳✨',
        () => '🌟 ¡Feliz vuelta al sol a nuestros cumpleañeros! 🎉 Que cada día de este nuevo año les regale motivos para sonreír y crecer sin límites. 🎈🎂',
        () => '🎊 ¡Hoy la fiesta es por ustedes! 🥳 Gracias por su dedicación y buena energía. ¡Que disfruten un día inolvidable rodeados de cariño! 🎂💛',
        () => '🎂 ¡Muchísimas felicidades a todos los cumpleañeros de hoy! 🎁 Que este nuevo capítulo les traiga paz, prosperidad y metas cumplidas. 🌟🥂',
        () => '🎉 ¡A celebrar juntos en grande! 🥳 Les deseamos un cumpleaños espectacular, lleno de abrazos sinceros y sueños hechos realidad. 🎈✨',
        () => '✨ ¡Feliz cumpleaños! 🎊 Que la vida les premie con salud abundante, proyectos exitosos y momentos que llenen sus corazones de alegría. 🎁🌟',
        () => '🎈 ¡Hoy brindamos por nuestros cumpleañeros! 🥂 Que nunca les falten motivos para agradecer, fuerzas para avanzar y metas por conquistar. 🎂🚀',
        () => '🎁 ¡Un año más de luz y logros para celebrar! 🌟 Que este día especial esté lleno de sorpresas bonitas, cariño genuino y mucha felicidad. 🥳🎉',
        () => '🎂 ¡Que tengan un día verdaderamente espectacular! 🎊 Les deseamos un año de puertas abiertas, nuevas alegrías y éxitos bien merecidos. ✨🔥',
        () => '🥳 ¡Feliz cumpleaños a quienes hoy celebran la vida! 🎈 Que cada paso en este nuevo año les acerque a sus mayores anhelos. 🎂💫',
        () => '🌟 ¡Hoy celebramos con mucha alegría! 🎉 Que el entusiasmo, la buena salud y las bendiciones les acompañen en cada día de esta nueva etapa. 🎁🥂',
        () => '🎊 ¡Muchas bendiciones en su cumpleaños! 🎂 Que nunca falten la alegría en sus hogares, el éxito en sus proyectos y la paz en sus corazones. 🎈✨',
        () => '🚀 ¡Feliz cumpleaños, equipo! 🥳 Su esfuerzo y entusiasmo hacen la diferencia cada día. ¡Les deseamos un año extraordinario lleno de triunfos! 🎂🌟',
        () => '🎈 ¡Que sea un cumpleaños inolvidable para cada uno! 🎁 Disfruten su día con alegría y prepárense para las cosas buenas que vienen en camino. 🎉✨',
        () => '🎂 ¡Felicidades en su gran día! 🌟 Que este nuevo año les sorprenda con excelentes noticias, momentos memorables y sonrisas infinitas. 🥳🥂',
        () => '🎉 ¡Que viva la alegría de cumplir un año más! 🎊 Que cada deseo que pidan hoy se transforme en logros, salud y felicidad compartida. 🎂🔥',
        () => '🥳 ¡Celebración especial hoy! 🎁 Les enviamos un enorme abrazo y los mejores deseos para que este nuevo año sea el mejor de todos. 🌟🎈'
    ];

    const MESES_NOMBRE = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    const MESES_CORTO = [
        'ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN',
        'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'
    ];

    const DIAS_SEMANA = [
        'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'
    ];

    const LOGOUT_MSG_KEY = 'pb_gb_priv_logout_msg';
    const PAGINA_ACTUAL = (document.body && document.body.getAttribute('data-gb-page')) || 'index';

    const estado = {
        pagina: PAGINA_ACTUAL,
        perfiles: [],
        sesion: null,
        pasoPendiente: null,
        bundle: {
            perfilNombre: '',
            colaborador: null,
            cumpleaneros: [],
            temaParticipacion: { tema: '', activo: false },
            misPermisos: []
        },
        mesCumpleMostrado: new Date().getMonth(),
        cumpleHoy: [],
        confettiInterval: null,
        fireworksInterval: null,
        birthdayAudio: null,
        deferredInstallPrompt: null,
        draftCtrl: null
    };

    // ==================== MÓDULOS POR PROYECTO (EXTENSIBLE) ====================
    function normalizarTextoProyecto(perfil) {
        if (!perfil) return '';
        return [perfil.proyecto, perfil.ubicacion, perfil.id, perfil.nombre]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    const PROYECTO_MODULOS_CATALOGO = [
        {
            id: 'ccg',
            match: (perfil) => {
                const txt = normalizarTextoProyecto(perfil);
                return /\bccg\b/.test(txt) || txt.includes('centro civico');
            },
            labelSeccion: 'Servicios del proyecto · CCG',
            modulos: [
                {
                    titulo: 'Módulo CCG',
                    descripcion: 'Accede a las herramientas y módulos operativos del proyecto',
                    href: 'ccg/index.html',
                    icono: 'fa-solid fa-building-shield',
                    tono: ''
                }
            ]
        }
    ];

    function obtenerConfigModulosProyecto(perfil) {
        if (!perfil) return null;
        return PROYECTO_MODULOS_CATALOGO.find((cfg) => {
            try { return cfg.match(perfil); } catch (e) { return false; }
        }) || null;
    }

    function renderServiciosDelProyecto() {
        const wrap = document.getElementById('hub-project-services');
        const labelEl = document.getElementById('hubProjectServicesLabel');
        const gridEl = document.getElementById('hubProjectServicesGrid');
        if (!wrap || !gridEl) return;

        const perfil = estado.sesion && estado.sesion.perfil;
        const cfg = obtenerConfigModulosProyecto(perfil);

        if (!cfg || !Array.isArray(cfg.modulos) || !cfg.modulos.length) {
            wrap.style.display = 'none';
            gridEl.innerHTML = '';
            return;
        }

        if (labelEl) labelEl.textContent = cfg.labelSeccion || 'Servicios del proyecto';
        gridEl.innerHTML = cfg.modulos.map((m) => `
            <a class="sup-module-card sup-module-card-featured" href="${esc(m.href)}">
                <span class="sup-module-icon${m.tono ? ' ' + esc(m.tono) : ''}">
                    <i class="${esc(m.icono)}"></i>
                </span>
                <span class="sup-module-body">
                    <span class="sup-module-title">${esc(m.titulo)}</span>
                    <span class="sup-module-desc">${esc(m.descripcion)}</span>
                </span>
                <i class="fas fa-chevron-right sup-module-arrow"></i>
            </a>
        `).join('');
        wrap.style.display = 'block';
    }

    const evidencias = {};

    // ==================== UTILIDADES ====================
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[m]));
    }

    function safeUrl(val) {
        const s = String(val || '').trim();
        return /^(https?:|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(s) ? s : '';
    }

    function esPerfilComodines(p) {
        if (!p) return false;
        if (p.esComodines === true) return true;
        const norm = String(p.proyecto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return norm.includes('comodin');
    }

    function mostrarCarga() {
        const ov = document.getElementById('overlay');
        if (ov) ov.style.display = 'flex';
    }

    function ocultarCarga() {
        const ov = document.getElementById('overlay');
        if (ov) ov.style.display = 'none';
    }

    function formatearEtiquetaPerfil(p) {
        if (!p) return '';
        const proy = String(p.proyecto || '').trim();
        const ubi = String(p.ubicacion || '').trim();
        return ubi ? `${proy} - ${ubi}` : proy;
    }

    function formatearIdentidadTexto(raw) {
        const digits = String(raw || '').replace(/\D/g, '').slice(0, 13);
        if (digits.length > 8) return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8)}`;
        if (digits.length > 4) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
        return digits;
    }

    function obtenerIniciales(nombre) {
        return String(nombre || 'U').trim().split(/\s+/).map((x) => x[0] || '').join('').slice(0, 2).toUpperCase() || 'U';
    }

    function primerNombre(nombre) {
        const partes = String(nombre || '').trim().split(/\s+/).filter(Boolean);
        return partes[0] || 'Colaborador';
    }

    function nombreCorto(nombre) {
        const partes = String(nombre || '').trim().split(/\s+/).filter(Boolean);
        if (partes.length <= 2) return partes.join(' ') || 'Colaborador';
        return `${partes[0]} ${partes[1]}`;
    }

    function formatearListaNombres(nombres) {
        const list = (Array.isArray(nombres) ? nombres : []).map((n) => primerNombre(n)).filter(Boolean);
        if (list.length === 0) return 'nuestros cumpleañeros';
        if (list.length === 1) return list[0];
        if (list.length === 2) return `${list[0]} y ${list[1]}`;
        return `${list.slice(0, -1).join(', ')} y ${list[list.length - 1]}`;
    }

    function fechaActualLegible() {
        const d = new Date();
        return `${DIAS_SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES_NOMBRE[d.getMonth()].toLowerCase()}`;
    }

    function hoyIsoLocal() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function sumarDiasIso(fechaIso, cantidadDias) {
        const n = Math.max(1, Math.ceil(parseFloat(cantidadDias) || 1));
        const m = String(fechaIso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!m) return fechaIso || '';
        const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        d.setDate(d.getDate() + (n - 1));
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function formatearFechaBonita(raw) {
        if (!raw) return '—';
        const s = String(raw).trim();
        const mIso = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2}))?/);
        if (mIso) {
            return `${mIso[3]}/${mIso[2]}/${mIso[1]}${mIso[4] ? ' ' + mIso[4] : ''}`;
        }
        return s;
    }

    function parseMesDia(fechaStr) {
        if (!fechaStr) return null;
        const s = String(fechaStr).trim();
        const m1 = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (m1) return { mes: parseInt(m1[2], 10) - 1, dia: parseInt(m1[3], 10) };
        const m2 = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
        if (m2) return { mes: parseInt(m2[2], 10) - 1, dia: parseInt(m2[1], 10) };
        return null;
    }

    function extraerMesDiaCumple(p) {
        if (!p) return null;
        const cMes = Number(p.cumpleMes || p.mes || 0);
        const cDia = Number(p.cumpleDia || p.dia || 0);
        if (cMes >= 1 && cMes <= 12 && cDia >= 1 && cDia <= 31) {
            return { mes: cMes - 1, dia: cDia };
        }
        return parseMesDia(p.fechaNacimiento);
    }

    function badgeEstadoHtml(est) {
        const low = String(est || 'Pendiente').toLowerCase();
        if (low.includes('aprob')) return `<span class="estado-texto estado-aprobado"><i class="fas fa-check-circle"></i> ${esc(est)}</span>`;
        if (low.includes('rechaz') || low.includes('cancel')) return `<span class="estado-texto estado-cancelado"><i class="fas fa-times-circle"></i> ${esc(est)}</span>`;
        return `<span class="estado-texto estado-pendiente"><i class="fas fa-clock"></i> ${esc(est || 'Pendiente')}</span>`;
    }

    function comprimirImagen(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
            reader.onload = () => {
                const img = new Image();
                img.onerror = () => resolve(String(reader.result || ''));
                img.onload = () => {
                    const maxW = (global.CONFIG_BIENESTAR && global.CONFIG_BIENESTAR.MAX_IMAGE_WIDTH) || 1200;
                    const q = (global.CONFIG_BIENESTAR && global.CONFIG_BIENESTAR.IMAGE_QUALITY) || 0.78;
                    let w = img.width;
                    let h = img.height;
                    if (w > maxW) {
                        h = Math.round((h * maxW) / w);
                        w = maxW;
                    }
                    const cnv = document.createElement('canvas');
                    cnv.width = w;
                    cnv.height = h;
                    const ctx = cnv.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, w, h);
                    ctx.drawImage(img, 0, 0, w, h);
                    resolve(cnv.toDataURL('image/jpeg', q));
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // ==================== NAVEGACIÓN ENTRE PÁGINAS ====================
    function irAlInicio() {
        if (estado.pagina === 'index') return;
        window.location.href = 'index.html';
    }

    // ==================== BORRADORES EN CACHÉ (RECUPERAR PROGRESO) ====================
    function obtenerClaveUsuario() {
        if (!estado.sesion || !estado.sesion.perfil || !estado.sesion.colaborador) return null;
        return {
            perfilId: estado.sesion.perfil.id,
            identidad: estado.sesion.colaborador.identidad
        };
    }

    function vincularBorradorPagina(formKey, config) {
        const userKey = obtenerClaveUsuario();
        if (!userKey || !config) return null;

        let bloqueado = false;
        let enviado = false;
        let timer = null;

        function guardarAhora() {
            if (bloqueado || enviado) return;
            const datos = config.leer();
            if (config.tieneDatos(datos)) {
                global.DB_BIENESTAR.guardarBorrador(userKey.perfilId, userKey.identidad, formKey, datos);
            } else {
                global.DB_BIENESTAR.eliminarBorrador(userKey.perfilId, userKey.identidad, formKey);
            }
        }

        function programarGuardado() {
            if (bloqueado || enviado) return;
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => {
                timer = null;
                guardarAhora();
            }, 220);
        }

        function limpiarYDesactivar() {
            enviado = true;
            if (timer) {
                clearTimeout(timer);
                timer = null;
            }
            global.DB_BIENESTAR.eliminarBorrador(userKey.perfilId, userKey.identidad, formKey);
        }

        const formEl = document.getElementById(config.formId);
        if (formEl) {
            formEl.addEventListener('input', programarGuardado);
            formEl.addEventListener('change', programarGuardado);
        }

        window.addEventListener('pagehide', guardarAhora);
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') guardarAhora();
        });

        const ctrl = {
            formKey,
            notificarCambio: programarGuardado,
            guardarAhora,
            limpiarYDesactivar,
            async verificarYOfrecerRecuperacion() {
                const guardado = global.DB_BIENESTAR.obtenerBorrador(userKey.perfilId, userKey.identidad, formKey);
                if (!guardado || !guardado.data || !config.tieneDatos(guardado.data)) return;

                bloqueado = true;
                try {
                    const res = await Swal.fire({
                        title: 'Progreso guardado',
                        text: 'Tienes datos guardados sin enviar en este formulario. ¿Deseas continuar donde te quedaste?',
                        icon: 'info',
                        showCancelButton: true,
                        confirmButtonText: 'Recuperar progreso',
                        cancelButtonText: 'Comenzar de nuevo',
                        confirmButtonColor: BRAND_COLOR,
                        allowOutsideClick: false,
                        allowEscapeKey: false
                    });
                    if (res.isConfirmed) {
                        config.aplicar(guardado.data);
                    } else {
                        global.DB_BIENESTAR.eliminarBorrador(userKey.perfilId, userKey.identidad, formKey);
                        if (typeof config.limpiar === 'function') config.limpiar();
                    }
                } finally {
                    bloqueado = false;
                }
            }
        };

        estado.draftCtrl = ctrl;
        return ctrl;
    }

    // ==================== COMPONENTE DE EVIDENCIA (.pb-evidencia-bloque) ====================
    function initEvidenciaBloque(bloqueId, inputId, previewId, maxFiles, onChange) {
        const bloque = document.getElementById(bloqueId);
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);
        if (!bloque || !input || !preview) return null;

        const state = { items: [], max: maxFiles || 4, single: bloque.getAttribute('data-single') === 'true' };
        evidencias[bloqueId] = state;

        function notificar() {
            if (typeof onChange === 'function') {
                try { onChange(state.items); } catch (e) {}
            }
        }

        function sync(silencioso) {
            const n = state.items.length;
            bloque.classList.toggle('has-fotos', n > 0);
            const counter = bloque.querySelector('.pb-evidencia-contador');
            if (counter) {
                counter.textContent = `${n}/${state.max}`;
                counter.classList.toggle('activo', n > 0);
            }
            const btnSpan = bloque.querySelector('.pb-evidencia-btn-add span');
            if (btnSpan && state.single) {
                btnSpan.textContent = n > 0 ? 'Cambiar' : 'Adjuntar';
            }
            preview.innerHTML = '';
            state.items.forEach((item, idx) => {
                const thumb = document.createElement('div');
                thumb.className = 'pb-evidencia-thumb';
                const img = document.createElement('img');
                img.src = item.dataUrl;
                img.alt = item.nombre || 'Evidencia';
                img.addEventListener('click', () => abrirVisorFoto(item.dataUrl));
                const btnDel = document.createElement('button');
                btnDel.type = 'button';
                btnDel.className = 'pb-thumb-remove';
                btnDel.title = 'Quitar foto';
                btnDel.innerHTML = '<i class="fas fa-times"></i>';
                btnDel.addEventListener('click', (e) => {
                    e.stopPropagation();
                    state.items.splice(idx, 1);
                    sync(false);
                });
                thumb.appendChild(img);
                thumb.appendChild(btnDel);
                preview.appendChild(thumb);
            });
            if (!silencioso) notificar();
        }

        async function agregarArchivos(fileList) {
            const arr = Array.from(fileList || []).filter((f) => !f.type || f.type.startsWith('image/'));
            if (!arr.length) return;
            if (state.single) state.items = [];
            for (const f of arr) {
                if (state.items.length >= state.max) break;
                const dataUrl = await comprimirImagen(f);
                state.items.push({ nombre: f.name || `foto_${Date.now()}.jpg`, dataUrl });
            }
            input.value = '';
            sync(false);
        }

        const btnAdd = bloque.querySelector('.pb-evidencia-btn-add');
        const dropzone = bloque.querySelector('.pb-evidencia-dropzone');
        if (btnAdd) btnAdd.addEventListener('click', () => input.click());
        if (dropzone) dropzone.addEventListener('click', () => input.click());
        input.addEventListener('change', (e) => agregarArchivos(e.target.files));

        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((evt) => {
            bloque.addEventListener(evt, (e) => { e.preventDefault(); e.stopPropagation(); });
        });
        ['dragenter', 'dragover'].forEach((evt) => {
            bloque.addEventListener(evt, () => bloque.classList.add('drag-over'));
        });
        ['dragleave', 'drop'].forEach((evt) => {
            bloque.addEventListener(evt, () => bloque.classList.remove('drag-over'));
        });
        bloque.addEventListener('drop', (e) => {
            if (e.dataTransfer && e.dataTransfer.files) agregarArchivos(e.dataTransfer.files);
        });

        state.clear = (silencioso) => { state.items = []; input.value = ''; sync(Boolean(silencioso)); };
        state.setItems = (lista, silencioso) => {
            state.items = Array.isArray(lista)
                ? lista.filter((x) => x && safeUrl(x.dataUrl)).slice(0, state.max)
                : [];
            input.value = '';
            sync(Boolean(silencioso));
        };
        sync(true);
        return state;
    }

    function abrirVisorFoto(src) {
        const safe = safeUrl(src);
        if (!safe) return;
        const ov = document.getElementById('photoViewerOverlay');
        const img = document.getElementById('photoViewerImg');
        if (ov && img) {
            img.src = safe;
            ov.classList.add('active');
        }
    }

    function cerrarVisorFoto() {
        const ov = document.getElementById('photoViewerOverlay');
        if (ov) ov.classList.remove('active');
    }

    // ==================== TEMA CLARO UNIFICADO ====================
    function aplicarTema() {
        document.documentElement.classList.remove('modo-oscuro');
        document.documentElement.style.backgroundColor = '';
        document.documentElement.style.colorScheme = 'light';
        try { localStorage.removeItem('pb_gb_priv_dark_mode_v3'); } catch (e) {}
    }

    function alternarModoOscuro() {
        aplicarTema();
    }

    // ==================== SELECTORES CASCADA PROYECTO -> UBICACIÓN ====================
    function agruparPerfilesPorProyecto(perfiles) {
        const mapa = new Map();
        (Array.isArray(perfiles) ? perfiles : []).forEach((p) => {
            if (!p || !p.id || esPerfilComodines(p)) return;
            const proy = String(p.proyecto || 'Proyecto').trim();
            if (!mapa.has(proy)) mapa.set(proy, []);
            mapa.get(proy).push(p);
        });
        return mapa;
    }

    function poblarSelectProyectosLogin() {
        const selProy = document.getElementById('login-proyecto');
        if (!selProy) return;
        const prevProy = selProy.value;
        const grupos = agruparPerfilesPorProyecto(estado.perfiles);
        const nombres = Array.from(grupos.keys());

        if (!nombres.length) {
            selProy.innerHTML = '<option value="">No hay proyectos disponibles</option>';
            actualizarSelectUbicacionLogin('');
            return;
        }

        selProy.innerHTML = '<option value="">Selecciona tu proyecto...</option>';
        nombres.forEach((nombreProy) => {
            const opt = document.createElement('option');
            opt.value = nombreProy;
            opt.textContent = nombreProy;
            selProy.appendChild(opt);
        });

        if (prevProy && grupos.has(prevProy)) {
            selProy.value = prevProy;
        } else if (nombres.length === 1) {
            selProy.value = nombres[0];
        }
        actualizarSelectUbicacionLogin(selProy.value);
    }

    function actualizarSelectUbicacionLogin(nombreProyecto) {
        const wrap = document.getElementById('wrap-login-ubicacion');
        const selUbi = document.getElementById('login-ubicacion');
        if (!wrap || !selUbi) return;

        const grupos = agruparPerfilesPorProyecto(estado.perfiles);
        const lista = grupos.get(nombreProyecto) || [];

        if (!lista.length) {
            wrap.style.display = 'none';
            selUbi.required = false;
            selUbi.innerHTML = '<option value="">Selecciona tu ubicación...</option>';
            return;
        }

        const requiereSelectorUbicacion = lista.length > 1 || Boolean(String(lista[0].ubicacion || '').trim());
        const prevId = selUbi.value;

        selUbi.innerHTML = '';
        if (lista.length > 1) {
            const ph = document.createElement('option');
            ph.value = '';
            ph.textContent = 'Selecciona tu ubicación...';
            selUbi.appendChild(ph);
        }

        lista.forEach((p) => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = String(p.ubicacion || '').trim() || 'Ubicación principal';
            selUbi.appendChild(opt);
        });

        if (prevId && lista.some((p) => p.id === prevId)) {
            selUbi.value = prevId;
        } else if (lista.length === 1) {
            selUbi.value = lista[0].id;
        }

        wrap.style.display = requiereSelectorUbicacion ? 'block' : 'none';
        selUbi.required = requiereSelectorUbicacion;
    }

    function obtenerPerfilSeleccionadoLogin() {
        const selProy = document.getElementById('login-proyecto');
        const selUbi = document.getElementById('login-ubicacion');
        const nombreProy = selProy ? selProy.value : '';
        if (!nombreProy) return null;

        const grupos = agruparPerfilesPorProyecto(estado.perfiles);
        const lista = grupos.get(nombreProy) || [];
        if (!lista.length) return null;
        if (lista.length === 1) return lista[0];

        const perfilId = selUbi ? selUbi.value : '';
        return lista.find((p) => p.id === perfilId) || null;
    }

    let _cargandoPerfilesPromise = null;

    async function cargarPerfilesPublicos(forzarRed = false) {
        if (!estado.perfiles.length) {
            const cached = global.DB_BIENESTAR.obtenerPerfiles();
            if (cached.length) {
                estado.perfiles = cached.filter((p) => p && p.id && !esPerfilComodines(p));
            }
        }
        if (estado.perfiles.length) {
            poblarSelectProyectosLogin();
        }
        if (_cargandoPerfilesPromise) return _cargandoPerfilesPromise;

        _cargandoPerfilesPromise = (async () => {
            try {
                let cat = await global.PB_GB_FB.obtenerCatalogoProyectos(forzarRed);
                if ((!cat || !Array.isArray(cat.proyectos) || !cat.proyectos.length) && !forzarRed) {
                    cat = await global.PB_GB_FB.obtenerCatalogoProyectos(true);
                }
                if (cat && Array.isArray(cat.proyectos) && cat.proyectos.length) {
                    estado.perfiles = cat.proyectos.filter((p) => p && p.id && !esPerfilComodines(p));
                    global.DB_BIENESTAR.guardarPerfiles(estado.perfiles);
                    poblarSelectProyectosLogin();
                } else if (!estado.perfiles.length) {
                    const selProy = document.getElementById('login-proyecto');
                    if (selProy) selProy.innerHTML = '<option value="">No se pudieron cargar proyectos. Toca para reintentar.</option>';
                }
            } catch (e) {
                if (!estado.perfiles.length) {
                    const selProy = document.getElementById('login-proyecto');
                    if (selProy) selProy.innerHTML = '<option value="">Error cargando proyectos. Toca para reintentar.</option>';
                }
            } finally {
                _cargandoPerfilesPromise = null;
            }
        })();

        return _cargandoPerfilesPromise;
    }

    // ==================== LOGIN INTUITIVO EN 2 PASOS (FIREBASE) ====================
    function mostrarAlertaLogin(msg) {
        const el = document.getElementById('loginAlert');
        if (!el) return;
        if (!msg) {
            el.classList.remove('show');
            el.textContent = '';
            return;
        }
        el.textContent = msg;
        el.classList.add('show');
    }

    function mostrarPasoLogin(paso) {
        const f1 = document.getElementById('login-step1-form');
        const f2a = document.getElementById('login-pwd-form');
        const f2b = document.getElementById('first-pwd-form');
        const titleEl = document.getElementById('loginHeading');
        const subEl = document.getElementById('loginSubtitle');

        if (f1) f1.style.display = paso === 'step1' ? 'block' : 'none';
        if (f2a) f2a.style.display = paso === 'pwd' ? 'block' : 'none';
        if (f2b) f2b.style.display = paso === 'first' ? 'block' : 'none';

        if (paso === 'step1') {
            if (titleEl) titleEl.textContent = 'Iniciar sesión';
            if (subEl) subEl.textContent = 'Selecciona tu proyecto e ingresa tu número de identidad.';
        } else if (paso === 'pwd') {
            if (titleEl) titleEl.textContent = 'Ingresa tu contraseña';
            if (subEl) subEl.textContent = 'Confirma tu identidad para acceder a tu portal.';
        } else if (paso === 'first') {
            if (titleEl) titleEl.textContent = 'Crea tu contraseña';
            if (subEl) subEl.textContent = 'Configura una contraseña personal para proteger tu cuenta.';
        }
    }

    function volverPasoIdentidad() {
        estado.pasoPendiente = null;
        const inpPwd = document.getElementById('login-password');
        const inpF1 = document.getElementById('first-pwd-1');
        const inpF2 = document.getElementById('first-pwd-2');
        if (inpPwd) inpPwd.value = '';
        if (inpF1) inpF1.value = '';
        if (inpF2) inpF2.value = '';
        mostrarAlertaLogin('');
        mostrarPasoLogin('step1');
    }

    async function onSubmitPaso1(e) {
        e.preventDefault();
        mostrarAlertaLogin('');

        const selProy = document.getElementById('login-proyecto');
        const nombreProy = selProy ? selProy.value : '';
        if (!nombreProy) return mostrarAlertaLogin('Selecciona tu proyecto.');

        const perfil = obtenerPerfilSeleccionadoLogin();
        if (!perfil) return mostrarAlertaLogin('Selecciona tu ubicación.');

        const identidad = (document.getElementById('login-identidad').value || '').trim();
        if (!identidad) return mostrarAlertaLogin('Ingresa tu número de identidad.');

        mostrarCarga();
        try {
            const consulta = await global.PB_GB_FB.consultarAccesoColaborador(perfil.id, identidad);
            ocultarCarga();

            if (!consulta || !consulta.encontrado) {
                return mostrarAlertaLogin('No encontramos tu número de identidad como colaborador activo en este proyecto.');
            }
            if (!consulta.activo) {
                return mostrarAlertaLogin('Tu acceso está inhabilitado porque ya no figuras como colaborador activo en este proyecto.');
            }

            estado.pasoPendiente = {
                perfil,
                identidad,
                accesoId: consulta.accesoId || '',
                colaborador: consulta.colaborador,
                tieneContrasena: Boolean(consulta.tieneContrasena),
                passwordResetAt: consulta.passwordResetAt || ''
            };

            if (consulta.tieneContrasena) {
                const col = consulta.colaborador || {};
                const avEl = document.getElementById('loginPwdAvatar');
                const nomEl = document.getElementById('loginPwdNombre');
                const metaEl = document.getElementById('loginPwdMeta');
                if (nomEl) nomEl.textContent = col.nombre || 'Colaborador';
                if (metaEl) metaEl.textContent = `${formatearEtiquetaPerfil(perfil)} · ${identidad}`;
                if (avEl) {
                    const foto = safeUrl(col.fotoUrl);
                    if (foto) {
                        avEl.innerHTML = `<img src="${esc(foto)}" alt="${esc(col.nombre)}" onerror="this.parentElement.textContent='${esc(obtenerIniciales(col.nombre))}'">`;
                    } else {
                        avEl.textContent = obtenerIniciales(col.nombre);
                    }
                }
                const inpPwd = document.getElementById('login-password');
                if (inpPwd) inpPwd.value = '';
                mostrarPasoLogin('pwd');
                if (inpPwd) setTimeout(() => inpPwd.focus(), 60);
            } else {
                const col = consulta.colaborador || {};
                const msgEl = document.getElementById('firstPwdMensaje');
                if (msgEl) {
                    const nombreSaludo = primerNombre(col.nombre);
                    msgEl.innerHTML = consulta.passwordResetAt
                        ? `¡Hola, <strong>${esc(nombreSaludo)}</strong>! Tu contraseña fue reiniciada. Crea una nueva contraseña personal.`
                        : `¡Hola, <strong>${esc(nombreSaludo)}</strong>! Crea tu contraseña personal para proteger tu acceso.`;
                }
                const inpF1 = document.getElementById('first-pwd-1');
                const inpF2 = document.getElementById('first-pwd-2');
                if (inpF1) inpF1.value = '';
                if (inpF2) inpF2.value = '';
                mostrarPasoLogin('first');
                if (inpF1) setTimeout(() => inpF1.focus(), 60);
            }
        } catch (err) {
            ocultarCarga();
            mostrarAlertaLogin((err && err.message) || 'No se pudo verificar tu identidad. Revisa tu conexión.');
        }
    }

    async function onSubmitPassword(e) {
        e.preventDefault();
        mostrarAlertaLogin('');
        const pend = estado.pasoPendiente;
        if (!pend) return volverPasoIdentidad();

        const password = document.getElementById('login-password').value;
        if (!password) return mostrarAlertaLogin('Ingresa tu contraseña.');

        mostrarCarga();
        try {
            const res = await global.PB_GB_FB.autenticarColaborador(pend.perfil.id, pend.identidad, password);
            ocultarCarga();
            if (!res || !res.ok) {
                if (res && res.motivo === 'sin_contrasena') {
                    estado.pasoPendiente.tieneContrasena = false;
                    mostrarPasoLogin('first');
                    return;
                }
                if (res && (res.motivo === 'inactivo' || res.motivo === 'no_encontrado')) {
                    volverPasoIdentidad();
                    return mostrarAlertaLogin(res.error || 'Tu acceso está inhabilitado.');
                }
                return mostrarAlertaLogin((res && res.error) || 'Contraseña incorrecta.');
            }

            const sesion = {
                perfil: pend.perfil,
                colaborador: res.colaborador || pend.colaborador,
                passwordHash: res.passwordHash
            };
            estado.sesion = sesion;
            estado.pasoPendiente = null;
            global.DB_BIENESTAR.guardarSesion(sesion);
            volverPasoIdentidad();
            await entrarAlPortal(true);
        } catch (err) {
            ocultarCarga();
            mostrarAlertaLogin((err && err.message) || 'No se pudo iniciar sesión.');
        }
    }

    async function onSubmitPrimerIngreso(e) {
        e.preventDefault();
        mostrarAlertaLogin('');
        const pend = estado.pasoPendiente;
        if (!pend) return volverPasoIdentidad();

        const p1 = document.getElementById('first-pwd-1').value;
        const p2 = document.getElementById('first-pwd-2').value;
        if (p1.length < 4) return mostrarAlertaLogin('La contraseña debe tener al menos 4 caracteres.');
        if (p1 !== p2) return mostrarAlertaLogin('Las contraseñas no coinciden.');

        mostrarCarga();
        try {
            const res = await global.PB_GB_FB.establecerContrasenaInicial(
                pend.perfil.id,
                pend.identidad,
                p1,
                pend.accesoId || ''
            );
            ocultarCarga();
            if (!res || !res.ok) {
                return mostrarAlertaLogin('No se pudo guardar tu contraseña.');
            }

            const sesion = {
                perfil: pend.perfil,
                colaborador: pend.colaborador,
                passwordHash: res.passwordHash
            };
            estado.sesion = sesion;
            estado.pasoPendiente = null;
            global.DB_BIENESTAR.guardarSesion(sesion);
            volverPasoIdentidad();
            await entrarAlPortal(true);
        } catch (err) {
            ocultarCarga();
            const msg = (err && err.code === 'permission-denied')
                ? 'Esta cuenta ya tiene contraseña configurada o fue desactivada. Intenta nuevamente.'
                : ((err && err.message) || 'No se pudo guardar la contraseña.');
            mostrarAlertaLogin(msg);
        }
    }

    function forzarCierreSesion(motivoTexto) {
        detenerCelebracion();
        global.DB_BIENESTAR.limpiarSesion();
        document.documentElement.classList.remove('gb-has-session');
        estado.sesion = null;
        estado.cumpleHoy = [];

        if (estado.pagina !== 'index') {
            if (motivoTexto) {
                try { sessionStorage.setItem(LOGOUT_MSG_KEY, motivoTexto); } catch (e) {}
            }
            window.location.replace('index.html');
            return;
        }

        document.querySelectorAll('.gb-modal.active').forEach((m) => m.classList.remove('active'));
        const appEl = document.getElementById('app-view');
        const loginEl = document.getElementById('login-view');
        const btnTheme = document.getElementById('btnLoginTheme');
        const btnAcc = document.getElementById('btnAccountSession');
        const btnC = document.getElementById('botonCumple');
        const reg = document.getElementById('pantallaRegalo');
        const cel = document.getElementById('birthdayCelebrationModal');
        if (appEl) appEl.style.display = 'none';
        if (loginEl) loginEl.style.display = 'flex';
        if (btnTheme) btnTheme.style.display = 'inline-flex';
        if (btnAcc) btnAcc.style.display = 'none';
        if (btnC) btnC.style.display = 'none';
        if (reg) reg.style.display = 'none';
        if (cel) cel.classList.remove('active');

        try {
            localStorage.removeItem('pb_ccg_unlock_residuos_v1');
            localStorage.removeItem('pb_ccg_unlock_encargadas_v1');
        } catch (e) {}

        volverPasoIdentidad();
        if (estado.perfiles.length) {
            poblarSelectProyectosLogin();
        }
        cargarPerfilesPublicos(false);
        if (motivoTexto) {
            mostrarAlertaLogin(motivoTexto);
        }
    }

    function hidratarBundleLocal() {
        const perfilId = estado.sesion.perfil.id;
        const identidad = estado.sesion.colaborador.identidad;

        const misPermisosLocal = global.DB_BIENESTAR.obtenerMisPermisos(perfilId, identidad);
        const cachedBundle = global.DB_BIENESTAR.obtenerBundle(perfilId, identidad);
        if (cachedBundle && cachedBundle.data) {
            estado.bundle = {
                ...cachedBundle.data,
                misPermisos: misPermisosLocal.length ? misPermisosLocal : (cachedBundle.data.misPermisos || [])
            };
            evaluarCumpleanosHoy(false);
        } else {
            estado.bundle = {
                perfilNombre: formatearEtiquetaPerfil(estado.sesion.perfil),
                colaborador: estado.sesion.colaborador,
                cumpleaneros: [],
                temaParticipacion: { tema: '', activo: false },
                misPermisos: misPermisosLocal
            };
        }
        return Boolean(cachedBundle && cachedBundle.data);
    }

    async function entrarAlPortal(mostrarLoader) {
        document.documentElement.classList.add('gb-has-session');
        const loginEl = document.getElementById('login-view');
        const appEl = document.getElementById('app-view');
        const btnTheme = document.getElementById('btnLoginTheme');
        const btnAcc = document.getElementById('btnAccountSession');
        if (loginEl) loginEl.style.display = 'none';
        if (appEl) appEl.style.display = 'flex';
        if (btnTheme) btnTheme.style.display = 'none';
        if (btnAcc) btnAcc.style.display = 'inline-flex';

        const tieneCache = hidratarBundleLocal();
        renderHubHeader();

        await cargarBundleDesdeServidor(Boolean(mostrarLoader && !tieneCache), Boolean(mostrarLoader));
    }

    async function refrescarPermisosPendientes(limite = 5) {
        if (!estado.sesion) return;
        const perfilId = estado.sesion.perfil.id;
        const identidad = estado.sesion.colaborador.identidad;
        const lista = Array.isArray(estado.bundle.misPermisos) ? estado.bundle.misPermisos.slice() : [];
        if (!lista.length) return;

        let huboCambio = false;
        let consultados = 0;
        for (let i = 0; i < lista.length && consultados < limite; i++) {
            const p = lista[i];
            if (!p || !p.codigo) continue;
            const est = String(p.estado || 'Pendiente').toLowerCase();
            if (!est.includes('pend')) continue;
            consultados++;
            try {
                const res = await global.PB_GB_FB.consultarPermisoPorCodigoFirestore(p.codigo);
                if (res && res.success && res.permiso) {
                    lista[i] = { ...p, ...res.permiso };
                    huboCambio = true;
                }
            } catch (e) {}
        }

        if (huboCambio) {
            estado.bundle.misPermisos = lista;
            global.DB_BIENESTAR.guardarMisPermisos(perfilId, identidad, lista);
        }
    }

    async function cargarBundleDesdeServidor(conLoader, forzarRed = false) {
        if (!estado.sesion) return;
        if (conLoader) mostrarCarga();
        try {
            const val = await global.PB_GB_FB.validarSesionActiva(estado.sesion);
            if (!val || !val.valida) {
                forzarCierreSesion((val && val.mensaje) || 'Tu acceso ya no se encuentra activo.');
                return;
            }

            if (val.colaborador) {
                estado.sesion.colaborador = { ...estado.sesion.colaborador, ...val.colaborador };
                estado.sesion.passwordHash = val.passwordHash || estado.sesion.passwordHash;
                global.DB_BIENESTAR.guardarSesion(estado.sesion);
            }

            const cat = await global.PB_GB_FB.obtenerCatalogoProyectos(forzarRed);
            if (cat && Array.isArray(cat.proyectos) && cat.proyectos.length) {
                estado.perfiles = cat.proyectos.filter((p) => p && p.id && !esPerfilComodines(p));
                global.DB_BIENESTAR.guardarPerfiles(estado.perfiles);
                if (estado.pagina === 'index') poblarSelectProyectosLogin();
                const perfilFresco = estado.perfiles.find((p) => p.id === estado.sesion.perfil.id);
                if (perfilFresco) {
                    estado.sesion.perfil = perfilFresco;
                    global.DB_BIENESTAR.guardarSesion(estado.sesion);
                }
            }

            const dir = await global.PB_GB_FB.obtenerDirectorioPerfil(estado.sesion.perfil, forzarRed);
            const perfilId = estado.sesion.perfil.id;
            const identidad = estado.sesion.colaborador.identidad;
            const misPermisos = global.DB_BIENESTAR.obtenerMisPermisos(perfilId, identidad);

            estado.bundle = {
                perfilNombre: formatearEtiquetaPerfil(estado.sesion.perfil),
                colaborador: estado.sesion.colaborador,
                cumpleaneros: Array.isArray(dir.activos) ? dir.activos : [],
                temaParticipacion: dir.temaActivo || { tema: '', activo: false },
                misPermisos
            };

            global.DB_BIENESTAR.guardarBundle(perfilId, identidad, estado.bundle);
            evaluarCumpleanosHoy(estado.pagina === 'index');
            renderHubHeader();

            if (estado.pagina === 'cumpleanos') {
                renderCumpleanosMes();
            } else if (estado.pagina === 'participacion') {
                renderParticipacion();
            }

            if (forzarRed || estado.pagina === 'permisos') {
                await refrescarPermisosPendientes(5);
                if (estado.pagina === 'permisos') renderHistorialPermisos();
            }
        } catch (err) {
            console.warn('Error sincronizando Gestión y Bienestar:', err);
        } finally {
            if (conLoader) ocultarCarga();
        }
    }

    function renderHubHeader() {
        const col = (estado.bundle && estado.bundle.colaborador) || (estado.sesion && estado.sesion.colaborador) || {};
        const perfilTxt = (estado.bundle && estado.bundle.perfilNombre) || formatearEtiquetaPerfil(estado.sesion && estado.sesion.perfil) || 'Proyecto';
        const nombreCompleto = col.nombre || 'Colaborador';

        const topAv = document.getElementById('topbarAvatar');
        const topNom = document.getElementById('topbarNombre');
        const topProy = document.getElementById('topbarProyecto');
        if (topNom) topNom.textContent = nombreCorto(nombreCompleto);
        if (topProy) topProy.textContent = perfilTxt;
        if (topAv) {
            const foto = safeUrl(col.fotoUrl);
            if (foto) {
                topAv.innerHTML = `<img src="${esc(foto)}" alt="${esc(nombreCompleto)}" onerror="this.parentElement.textContent='${esc(obtenerIniciales(nombreCompleto))}'">`;
            } else {
                topAv.textContent = obtenerIniciales(nombreCompleto);
            }
        }

        const greetTitle = document.getElementById('hubGreetingTitle');
        const greetSub = document.getElementById('hubGreetingSub');
        const fechaEl = document.getElementById('hubFechaActual');
        if (greetTitle) greetTitle.textContent = `Hola, ${primerNombre(nombreCompleto)}`;
        if (greetSub) {
            const msgDia = (global.PB_MOTIVACION && typeof global.PB_MOTIVACION.obtenerMensajeDelDia === 'function')
                ? global.PB_MOTIVACION.obtenerMensajeDelDia()
                : 'Cada día es una nueva oportunidad para dar lo mejor de ti.';
            greetSub.textContent = msgDia;
        }
        if (fechaEl) fechaEl.textContent = fechaActualLegible();
        renderServiciosDelProyecto();
    }

    function cerrarSesion() {
        Swal.fire({
            title: '¿Cerrar sesión?',
            text: 'Tendrás que volver a ingresar tu proyecto, identidad y contraseña.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, salir',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: BRAND_COLOR
        }).then((r) => {
            if (!r.isConfirmed) return;
            forzarCierreSesion('');
        });
    }

    // ==================== MODAL DE CUENTA (UNA SOLA VISTA) ====================
    function abrirModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('active');
        if (id === 'perfil-modal') poblarPerfilModal();
    }

    function cerrarModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.remove('active');
    }

    function abrirModalCuenta() {
        poblarPerfilModal();
        aplicarTema(document.documentElement.classList.contains('modo-oscuro'));
        abrirModal('perfil-modal');
    }

    // ==================== CELEBRACIÓN CUMPLEAÑOS (PARIDAD CON CCG) ====================
    function evaluarCumpleanosHoy(permitirRegaloAuto) {
        const hoy = new Date();
        const diaHoy = hoy.getDate();
        const mesHoy = hoy.getMonth();
        const lista = (estado.bundle && estado.bundle.cumpleaneros) || [];
        estado.cumpleHoy = lista.filter((p) => {
            if (p && p.esHoy === true) return true;
            const md = extraerMesDiaCumple(p);
            return md && md.mes === mesHoy && md.dia === diaHoy;
        });

        const btnRegalo = document.getElementById('botonCumple');
        const celModal = document.getElementById('birthdayCelebrationModal');
        const celebracionAbierta = Boolean(celModal && celModal.classList.contains('active'));

        if (!estado.cumpleHoy.length) {
            if (btnRegalo) btnRegalo.style.display = 'none';
            return;
        }

        prepararContenidoCelebracion(estado.cumpleHoy);
        const keyVisto = 'gb_priv_cumple_visto_' + hoyIsoLocal() + '_' + (estado.sesion ? estado.sesion.perfil.id : '');
        if (permitirRegaloAuto && !localStorage.getItem(keyVisto)) {
            const reg = document.getElementById('pantallaRegalo');
            if (reg) reg.style.display = 'flex';
            if (btnRegalo && !celebracionAbierta) btnRegalo.style.display = 'inline-flex';
        } else if (btnRegalo && !celebracionAbierta) {
            btnRegalo.style.display = 'inline-flex';
        }
    }

    function prepararContenidoCelebracion(cumples) {
        const bodyEl = document.getElementById('celebration-body');
        const msgEl = document.getElementById('mensajeCumple');
        if (!bodyEl || !msgEl) return;

        if (cumples.length === 1) {
            const c = cumples[0];
            const foto = safeUrl(c.fotoUrl);
            const fotoHtml = foto
                ? `<img class="celebration-single-foto" src="${esc(foto)}" alt="${esc(c.nombre)}" onerror="this.outerHTML='<div class=\\'celebration-single-avatar\\'><i class=\\'fas fa-user\\'></i></div>'">`
                : `<div class="celebration-single-avatar"><i class="fas fa-user"></i></div>`;
            bodyEl.innerHTML = `
                <div class="celebration-titulo">🎂 ¡Feliz Cumpleaños! 🎉</div>
                ${fotoHtml}
                <div style="color:#fff; font-size:1.25rem; font-weight:700;">${esc(c.nombre)}</div>
            `;
            msgEl.textContent = MENSAJES_CUMPLE_SINGULAR[Math.floor(Math.random() * MENSAJES_CUMPLE_SINGULAR.length)]();
        } else {
            const cards = cumples.map((c, idx) => {
                const foto = safeUrl(c.fotoUrl);
                const imgHtml = foto
                    ? `<img src="${esc(foto)}" alt="${esc(c.nombre)}" onerror="this.outerHTML='<div class=\\'avatar-fallback\\'><i class=\\'fas fa-user\\'></i></div>'">`
                    : `<div class="avatar-fallback"><i class="fas fa-user"></i></div>`;
                return `
                    <div class="celebration-person-card" style="animation-delay:${idx * 0.16}s;">
                        <div class="avatar-ring">${imgHtml}<span class="cake-mini">🎂</span></div>
                        <div class="person-name">${esc(c.nombre)}</div>
                    </div>
                `;
            }).join('');
            bodyEl.innerHTML = `
                <div class="celebration-titulo">🎉 ¡Hoy celebramos a nuestros cumpleañeros! 🎂</div>
                <div class="celebration-multi-grid">${cards}</div>
            `;
            const nombresTxt = formatearListaNombres(cumples.map((c) => c.nombre));
            const fnMsg = MENSAJES_CUMPLE_PLURAL[Math.floor(Math.random() * MENSAJES_CUMPLE_PLURAL.length)];
            msgEl.textContent = fnMsg(nombresTxt);
        }
    }

    function abrirRegalo() {
        const reg = document.getElementById('pantallaRegalo');
        if (reg) reg.style.display = 'none';
        abrirModalCelebracion();
    }

    function abrirCelebracionDesdeBoton() {
        if (!estado.cumpleHoy.length) return;
        const reg = document.getElementById('pantallaRegalo');
        if (reg) reg.style.display = 'none';
        prepararContenidoCelebracion(estado.cumpleHoy);
        abrirModalCelebracion();
    }

    function abrirModalCelebracion() {
        const modal = document.getElementById('birthdayCelebrationModal');
        if (modal) modal.classList.add('active');
        const btn = document.getElementById('botonCumple');
        if (btn) btn.style.display = 'none';
        const keyVisto = 'gb_priv_cumple_visto_' + hoyIsoLocal() + '_' + (estado.sesion ? estado.sesion.perfil.id : '');
        try { localStorage.setItem(keyVisto, '1'); } catch (e) {}
        lanzarConfeti();
        reproducirFanfarria();
    }

    function cerrarModalCelebracion() {
        const modal = document.getElementById('birthdayCelebrationModal');
        if (modal) modal.classList.remove('active');
        detenerCelebracion();
        const btn = document.getElementById('botonCumple');
        if (btn && estado.cumpleHoy.length) btn.style.display = 'inline-flex';
    }

    function lanzarConfeti() {
        detenerCelebracion();
        if (typeof global.confetti !== 'function') return;
        global.confetti({ particleCount: 110, spread: 150, origin: { y: 0.6, x: 0.5 }, zIndex: 2600 });
        estado.confettiInterval = setInterval(() => {
            global.confetti({ particleCount: 80, spread: 150, origin: { y: 0.6, x: 0.5 }, zIndex: 2600 });
        }, 1200);
        estado.fireworksInterval = setInterval(() => {
            global.confetti({
                particleCount: 70, spread: 90, angle: 90,
                origin: { x: Math.random(), y: Math.random() * 0.7 },
                colors: ['#FF0000', '#FFFF00', '#00FF00', '#00BFFF', '#FF6B6B'],
                zIndex: 2600
            });
        }, 1300);
    }

    function detenerCelebracion() {
        if (estado.confettiInterval) { clearInterval(estado.confettiInterval); estado.confettiInterval = null; }
        if (estado.fireworksInterval) { clearInterval(estado.fireworksInterval); estado.fireworksInterval = null; }
        if (estado.birthdayAudio) {
            try {
                estado.birthdayAudio.pause();
                estado.birthdayAudio.currentTime = 0;
            } catch (e) {}
        }
    }

    function reproducirFanfarriaSintetica() {
        try {
            const Ctx = global.AudioContext || global.webkitAudioContext;
            if (!Ctx) return;
            const ctx = new Ctx();
            const notas = [261.63, 261.63, 293.66, 261.63, 349.23, 329.63];
            const durs = [0.22, 0.16, 0.35, 0.35, 0.35, 0.6];
            let t = ctx.currentTime + 0.05;
            notas.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(0.12, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + durs[i]);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(t);
                osc.stop(t + durs[i]);
                t += durs[i] + 0.03;
            });
        } catch (e) {}
    }

    function reproducirFanfarria() {
        try {
            if (!estado.birthdayAudio) {
                estado.birthdayAudio = new Audio('cumplea%C3%B1os.mp3');
                estado.birthdayAudio.preload = 'auto';
            }
            estado.birthdayAudio.currentTime = 0;
            const playPromise = estado.birthdayAudio.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => reproducirFanfarriaSintetica());
            }
        } catch (e) {
            reproducirFanfarriaSintetica();
        }
    }

    // ==================== CUMPLEAÑEROS DEL MES (NUEVO DISEÑO LIMPIO) ====================
    function initPaginaCumpleanos() {
        estado.mesCumpleMostrado = new Date().getMonth();
        renderCumpleanosMes();
    }

    function cambiarMesCumple(delta) {
        estado.mesCumpleMostrado = (estado.mesCumpleMostrado + delta + 12) % 12;
        renderCumpleanosMes();
    }

    function resetMesCumple() {
        estado.mesCumpleMostrado = new Date().getMonth();
        renderCumpleanosMes();
    }

    function renderCumpleanosMes() {
        const cont = document.getElementById('birthday-list-container');
        if (!cont) return;

        const mes = estado.mesCumpleMostrado;
        const hoy = new Date();
        const mesActual = hoy.getMonth();
        const diaActual = hoy.getDate();

        const todos = ((estado.bundle && estado.bundle.cumpleaneros) || [])
            .map((p) => ({ ...p, md: extraerMesDiaCumple(p) }))
            .filter((p) => p.md);

        const lista = todos
            .filter((p) => p.md.mes === mes)
            .sort((a, b) => a.md.dia - b.md.dia || String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es'));

        const esMesActual = mes === mesActual;
        const conteoTexto = lista.length === 0
            ? 'Sin cumpleaños registrados'
            : `${lista.length} cumpleañero${lista.length === 1 ? '' : 's'}`;

        let html = `
            <div class="bday-toolbar">
                <div class="bday-month-switcher">
                    <button type="button" class="bday-nav-btn" onclick="GB.cambiarMesCumple(-1)" aria-label="Mes anterior">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <div class="bday-month-title">${MESES_NOMBRE[mes]} <span>${hoy.getFullYear()}</span></div>
                    <button type="button" class="bday-nav-btn" onclick="GB.cambiarMesCumple(1)" aria-label="Mes siguiente">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
                <div class="bday-toolbar-meta">
                    ${!esMesActual ? `<button type="button" class="bday-today-link" onclick="GB.resetMesCumple()">Volver a ${MESES_NOMBRE[mesActual]}</button>` : ''}
                    <span class="bday-count-text">${conteoTexto}</span>
                </div>
            </div>
        `;

        if (esMesActual && estado.cumpleHoy.length > 0) {
            const nombresHoy = formatearListaNombres(estado.cumpleHoy.map((c) => c.nombre));
            html += `
                <div class="bday-today-banner">
                    <div class="bday-today-banner-copy">
                        <span class="bday-today-icon" aria-hidden="true">🎂</span>
                        <div>
                            <div class="bday-today-heading">¡Hoy hay celebración!</div>
                            <div class="bday-today-sub">Cumple años ${esc(nombresHoy)}.</div>
                        </div>
                    </div>
                    <button type="button" class="bday-celebrate-btn" onclick="GB.abrirCelebracionDesdeBoton()">
                        <span>Ver regalo 🎁</span>
                    </button>
                </div>
            `;
        }

        if (!lista.length) {
            html += `
                <div class="bday-empty">
                    <i class="fas fa-cake-candles"></i>
                    <p>No hay cumpleaños registrados en ${MESES_NOMBRE[mes]}.</p>
                </div>
            `;
        } else {
            html += '<div class="bday-grid">';
            lista.forEach((p) => {
                const esHoy = p.esHoy === true || (esMesActual && p.md.dia === diaActual);
                const foto = safeUrl(p.fotoUrl);
                const avHtml = foto
                    ? `<img src="${esc(foto)}" alt="${esc(p.nombre)}" onclick="GB.abrirVisorFoto('${esc(foto)}')" onerror="this.parentElement.textContent='${esc(obtenerIniciales(p.nombre))}'">`
                    : esc(obtenerIniciales(p.nombre));
                const diaStr = String(p.md.dia).padStart(2, '0');
                const subTexto = esHoy
                    ? '¡Hoy es su cumpleaños!'
                    : `${p.md.dia} de ${MESES_NOMBRE[mes].toLowerCase()}`;

                html += `
                    <article class="bday-item${esHoy ? ' is-today' : ''}">
                        <div class="bday-date-col">
                            <span class="bday-date-num">${diaStr}</span>
                            <span class="bday-date-mon">${MESES_CORTO[mes]}</span>
                        </div>
                        <div class="bday-avatar${foto ? ' has-photo' : ''}">${avHtml}</div>
                        <div class="bday-info">
                            <h3 class="bday-name">${esc(p.nombre)}</h3>
                            <p class="bday-sub">${esHoy ? '🎉 ' : ''}${esc(subTexto)}</p>
                        </div>
                    </article>
                `;
            });
            html += '</div>';
        }

        cont.innerHTML = html;
    }

    // ==================== BUZÓN DE SUGERENCIAS ====================
    async function initPaginaBuzon() {
        const col = estado.sesion && estado.sesion.colaborador;
        const inpNombre = document.getElementById('sugerencia-nombre');
        const inpMsg = document.getElementById('sugerencia-mensaje');
        if (inpNombre) inpNombre.value = (col && col.nombre) || '';
        if (inpMsg) inpMsg.value = '';

        const ctrl = vincularBorradorPagina('buzon', {
            formId: 'suggestion-form',
            leer() {
                return { mensaje: (document.getElementById('sugerencia-mensaje').value || '') };
            },
            tieneDatos(d) {
                return Boolean(d && String(d.mensaje || '').trim().length > 0);
            },
            aplicar(d) {
                if (inpMsg && d && typeof d.mensaje === 'string') inpMsg.value = d.mensaje;
            },
            limpiar() {
                if (inpMsg) inpMsg.value = '';
            }
        });
        if (ctrl) await ctrl.verificarYOfrecerRecuperacion();
    }

    async function onSubmitSugerencia(e) {
        e.preventDefault();
        if (!estado.sesion) return;
        const col = estado.sesion.colaborador;
        const mensaje = document.getElementById('sugerencia-mensaje').value.trim();
        if (mensaje.length < 5) {
            return Swal.fire({ title: 'Atención', text: 'Escribe un mensaje de al menos 5 caracteres.', icon: 'warning', confirmButtonColor: BRAND_COLOR });
        }
        mostrarCarga();
        try {
            await global.PB_GB_FB.enviarSugerenciaFirestore(estado.sesion.perfil.id, {
                identidad: col.identidad,
                nombre: col.nombre,
                mensaje
            });
            if (estado.draftCtrl) estado.draftCtrl.limpiarYDesactivar();
            ocultarCarga();
            await Swal.fire({ icon: 'success', title: '¡Sugerencia enviada!', text: 'Gracias por tu aporte.', confirmButtonColor: BRAND_COLOR });
            irAlInicio();
        } catch (err) {
            ocultarCarga();
            Swal.fire({ title: 'Error', text: (err && err.message) || 'No se pudo enviar tu sugerencia.', icon: 'error', confirmButtonColor: BRAND_COLOR });
        }
    }

    // ==================== GESTIÓN DE PERMISOS ====================
    function cambiarTabPermisos(tab) {
        const target = tab === 'consultar' ? 'consultar' : 'solicitar';
        document.querySelectorAll('#view-permisos .gb-subtab').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-perm-tab') === target);
        });
        const pSol = document.getElementById('permPanel-solicitar');
        const pCon = document.getElementById('permPanel-consultar');
        if (pSol) pSol.classList.toggle('active', target === 'solicitar');
        if (pCon) pCon.classList.toggle('active', target === 'consultar');

        if (target === 'consultar') {
            renderHistorialPermisos();
            refrescarPermisosPendientes(5).then(() => renderHistorialPermisos()).catch(() => {});
        }
    }

    function prepararFormularioPermiso() {
        const col = (estado.bundle && estado.bundle.colaborador) || (estado.sesion && estado.sesion.colaborador) || {};
        const form = document.getElementById('permission-form');
        if (form) form.reset();
        const nom = document.getElementById('permission-nombre');
        const fec = document.getElementById('permission-fecha');
        const cDias = document.getElementById('campo-dias');
        const cHoras = document.getElementById('campo-horas');
        if (nom) nom.value = col.nombre || '';
        if (fec) fec.value = hoyIsoLocal();
        if (cDias) cDias.style.display = 'none';
        if (cHoras) cHoras.style.display = 'none';
        if (evidencias['bloque-fotos-permiso']) evidencias['bloque-fotos-permiso'].clear(true);
    }

    async function initPaginaPermisos() {
        prepararFormularioPermiso();
        const inpCod = document.getElementById('consulta-codigo');
        const resCon = document.getElementById('resultado-consulta');
        if (inpCod) inpCod.value = '';
        if (resCon) resCon.innerHTML = '';
        renderHistorialPermisos();

        const fechaDefault = hoyIsoLocal();
        const ctrl = vincularBorradorPagina('permisos', {
            formId: 'permission-form',
            leer() {
                const fotos = (evidencias['bloque-fotos-permiso'] && evidencias['bloque-fotos-permiso'].items) || [];
                return {
                    fecha: (document.getElementById('permission-fecha').value || ''),
                    tipo: (document.getElementById('permission-tipo').value || ''),
                    dias: (document.getElementById('permission-dias').value || ''),
                    horaInicio: (document.getElementById('permission-hora-inicio').value || ''),
                    horaFin: (document.getElementById('permission-hora-fin').value || ''),
                    motivo: (document.getElementById('permission-motivo').value || ''),
                    fotos: fotos.map((f) => ({ nombre: f.nombre, dataUrl: f.dataUrl }))
                };
            },
            tieneDatos(d) {
                if (!d) return false;
                return Boolean(
                    (d.fecha && d.fecha !== fechaDefault) ||
                    d.tipo ||
                    String(d.dias || '').trim() ||
                    d.horaInicio ||
                    d.horaFin ||
                    String(d.motivo || '').trim() ||
                    (Array.isArray(d.fotos) && d.fotos.length > 0)
                );
            },
            aplicar(d) {
                if (!d) return;
                if (d.fecha) document.getElementById('permission-fecha').value = d.fecha;
                if (d.tipo) {
                    document.getElementById('permission-tipo').value = d.tipo;
                    document.getElementById('campo-dias').style.display = d.tipo === 'dias' ? 'flex' : 'none';
                    document.getElementById('campo-horas').style.display = d.tipo === 'horas' ? 'flex' : 'none';
                }
                if (d.dias !== undefined) document.getElementById('permission-dias').value = d.dias;
                if (d.horaInicio !== undefined) document.getElementById('permission-hora-inicio').value = d.horaInicio;
                if (d.horaFin !== undefined) document.getElementById('permission-hora-fin').value = d.horaFin;
                if (d.motivo !== undefined) document.getElementById('permission-motivo').value = d.motivo;
                if (evidencias['bloque-fotos-permiso'] && Array.isArray(d.fotos)) {
                    evidencias['bloque-fotos-permiso'].setItems(d.fotos, true);
                }
            },
            limpiar() {
                prepararFormularioPermiso();
            }
        });
        if (ctrl) await ctrl.verificarYOfrecerRecuperacion();
    }

    async function onSubmitPermiso(e) {
        e.preventDefault();
        if (!estado.sesion) return;
        const col = estado.sesion.colaborador;
        const perfilId = estado.sesion.perfil.id;

        const fechaPermiso = document.getElementById('permission-fecha').value;
        const tipoPermiso = document.getElementById('permission-tipo').value;
        const motivo = document.getElementById('permission-motivo').value.trim();

        if (!fechaPermiso) return Swal.fire({ title: 'Campo requerido', text: 'Selecciona la fecha del permiso.', icon: 'warning', confirmButtonColor: BRAND_COLOR });
        if (!motivo) return Swal.fire({ title: 'Campo requerido', text: 'Describe el motivo del permiso.', icon: 'warning', confirmButtonColor: BRAND_COLOR });

        let cantidadDias = '';
        let horasPermiso = '';
        let fechaFin = fechaPermiso;
        if (tipoPermiso === 'dias') {
            cantidadDias = document.getElementById('permission-dias').value;
            if (!cantidadDias) return Swal.fire({ title: 'Campo requerido', text: 'Ingresa la cantidad de días.', icon: 'warning', confirmButtonColor: BRAND_COLOR });
            fechaFin = sumarDiasIso(fechaPermiso, cantidadDias);
        } else if (tipoPermiso === 'horas') {
            const h1 = document.getElementById('permission-hora-inicio').value;
            const h2 = document.getElementById('permission-hora-fin').value;
            if (!h1 || !h2) return Swal.fire({ title: 'Campo requerido', text: 'Ingresa el horario de inicio y fin.', icon: 'warning', confirmButtonColor: BRAND_COLOR });
            const fmtH = (h) => {
                const [hh, mm] = h.split(':').map(Number);
                return `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'PM' : 'AM'}`;
            };
            horasPermiso = `${fmtH(h1)} - ${fmtH(h2)}`;
        } else {
            return Swal.fire({ title: 'Campo requerido', text: 'Selecciona el tipo de permiso.', icon: 'warning', confirmButtonColor: BRAND_COLOR });
        }

        const fotosItems = (evidencias['bloque-fotos-permiso'] && evidencias['bloque-fotos-permiso'].items) || [];

        mostrarCarga();
        try {
            const codigo = global.PB_GB_FB.generarCodigoPermiso();
            let fotosUrls = [];
            if (fotosItems.length) {
                fotosUrls = await global.PB_GB_FB.subirFotosPermisoADrive(codigo, fotosItems);
            }

            const res = await global.PB_GB_FB.enviarPermisoFirestore(perfilId, {
                codigo,
                identidad: col.identidad,
                colaborador: col.nombre,
                telefono: '',
                fechaPermiso,
                fechaFin,
                tipoPermiso,
                cantidadDias,
                horasPermiso,
                motivo,
                fotos: fotosUrls.join('; ')
            });

            const listaLocal = global.DB_BIENESTAR.obtenerMisPermisos(perfilId, col.identidad);
            const nuevoReg = res.permiso || {
                codigo: res.codigo,
                fechaSolicitud: new Date().toISOString(),
                fechaPermiso,
                fechaFin,
                tipoPermiso,
                cantidadDias,
                horasPermiso,
                colaborador: col.nombre,
                motivo,
                fotos: fotosUrls.join('; '),
                estado: 'Pendiente',
                motivoRechazo: ''
            };
            const actualizada = [nuevoReg, ...listaLocal.filter((x) => x && x.codigo !== nuevoReg.codigo)];
            global.DB_BIENESTAR.guardarMisPermisos(perfilId, col.identidad, actualizada);
            estado.bundle.misPermisos = actualizada;

            if (estado.draftCtrl) estado.draftCtrl.limpiarYDesactivar();
            ocultarCarga();
            prepararFormularioPermiso();
            await Swal.fire({
                icon: 'success',
                title: '¡Solicitud enviada!',
                html: `Tu código de seguimiento es:<br><strong style="font-size:1.45em; color:${BRAND_COLOR};">${esc(res.codigo || codigo)}</strong>`,
                confirmButtonColor: BRAND_COLOR
            });
            irAlInicio();
        } catch (err) {
            ocultarCarga();
            Swal.fire({ title: 'Error', text: (err && err.message) || 'No se pudo enviar la solicitud.', icon: 'error', confirmButtonColor: BRAND_COLOR });
        }
    }

    function renderHistorialPermisos() {
        const cont = document.getElementById('historial-lista');
        if (!cont) return;
        const lista = (estado.bundle && estado.bundle.misPermisos) || [];
        if (!lista.length) {
            cont.innerHTML = `<div class="bday-empty" style="padding:20px;"><i class="fas fa-inbox" style="font-size:1.8rem;"></i><p>Aún no tienes solicitudes registradas en este dispositivo. Puedes consultar cualquiera ingresando su código arriba.</p></div>`;
            return;
        }
        cont.innerHTML = lista.map((p, idx) => `
            <div class="historial-item" onclick="GB.mostrarDetallePermisoLocal(${idx})">
                <div class="historial-item-info">
                    <span class="codigo"><i class="fas fa-hashtag"></i> ${esc(p.codigo)}</span>
                    <span class="fecha">Permiso: ${esc(formatearFechaBonita(p.fechaPermiso))} · Solicitado: ${esc(formatearFechaBonita(p.fechaSolicitud))}</span>
                </div>
                <div>${badgeEstadoHtml(p.estado)}</div>
            </div>
        `).join('');
    }

    function mostrarDetallePermisoLocal(idx) {
        const p = ((estado.bundle && estado.bundle.misPermisos) || [])[idx];
        if (p) renderCardPermiso(p);
    }

    async function buscarPermisoPorCodigo() {
        const codigo = document.getElementById('consulta-codigo').value.trim().toUpperCase();
        if (!codigo) return Swal.fire({ title: 'Atención', text: 'Ingresa un código de solicitud.', icon: 'warning', confirmButtonColor: BRAND_COLOR });
        mostrarCarga();
        try {
            const res = await global.PB_GB_FB.consultarPermisoPorCodigoFirestore(codigo);
            ocultarCarga();
            if (!res || !res.success || !res.permiso) {
                document.getElementById('resultado-consulta').innerHTML = `<div class="gb-info-banner" style="margin-top:12px;"><i class="fas fa-search"></i><span>No se encontró ninguna solicitud con el código <strong>${esc(codigo)}</strong>.</span></div>`;
                return;
            }
            if (estado.sesion) {
                const perfilId = estado.sesion.perfil.id;
                const identidad = estado.sesion.colaborador.identidad;
                const lista = Array.isArray(estado.bundle.misPermisos) ? estado.bundle.misPermisos.slice() : [];
                const idx = lista.findIndex((x) => x && x.codigo === res.permiso.codigo);
                if (idx >= 0) {
                    lista[idx] = { ...lista[idx], ...res.permiso };
                    estado.bundle.misPermisos = lista;
                    global.DB_BIENESTAR.guardarMisPermisos(perfilId, identidad, lista);
                    renderHistorialPermisos();
                }
            }
            renderCardPermiso(res.permiso);
        } catch (err) {
            ocultarCarga();
            Swal.fire({ title: 'Error', text: (err && err.message) || 'No se pudo consultar la solicitud.', icon: 'error', confirmButtonColor: BRAND_COLOR });
        }
    }

    function renderCardPermiso(p) {
        const rawList = Array.isArray(p.evidencias) && p.evidencias.length
            ? p.evidencias
            : String(p.fotos || '').split(/[;\n,]+/);
        const fotos = rawList.map((s) => safeUrl(s)).filter(Boolean);
        const fotosHtml = fotos.length
            ? `<div style="margin-top:10px;"><span class="label" style="font-size:0.72rem; font-weight:700; display:block; text-transform:uppercase; color:var(--sup-text-muted);">Evidencias</span><div class="fotos-grid">${fotos.map((u) => `<img src="${esc(u)}" onclick="GB.abrirVisorFoto('${esc(u)}')" alt="Evidencia">`).join('')}</div></div>`
            : '';
        const rechazoHtml = p.motivoRechazo
            ? `<div class="rechazo-box"><span class="label" style="font-size:0.72rem; font-weight:700; display:block; text-transform:uppercase;">Observación de coordinación</span><div class="valor">${esc(p.motivoRechazo)}</div></div>`
            : '';
        const detalle = p.tipoPermiso === 'dias'
            ? `${esc(p.cantidadDias || '1')} día(s)`
            : esc(p.horasPermiso || 'Por horas');

        document.getElementById('resultado-consulta').innerHTML = `
            <div class="consulta-card-mejorada">
                <div class="consulta-card-head">
                    <strong>Solicitud #${esc(p.codigo)}</strong>
                    ${badgeEstadoHtml(p.estado)}
                </div>
                <div class="grid-3col">
                    <div class="campo"><span class="label">Fecha del permiso</span><span class="valor">${esc(formatearFechaBonita(p.fechaPermiso))}</span></div>
                    <div class="campo"><span class="label">Duración</span><span class="valor">${detalle}</span></div>
                    <div class="campo"><span class="label">Solicitado</span><span class="valor">${esc(formatearFechaBonita(p.fechaSolicitud))}</span></div>
                </div>
                <div class="motivo-box">
                    <span class="label" style="font-size:0.72rem; font-weight:700; display:block; text-transform:uppercase; color:var(--sup-text-muted);">Motivo</span>
                    <div class="valor">${esc(p.motivo || '—')}</div>
                </div>
                ${rechazoHtml}
                ${fotosHtml}
            </div>
        `;
    }

    // ==================== SOLICITUD DE CARNET ====================
    function actualizarVisibilidadFotosCarnet(silencioso) {
        const motivoEl = document.getElementById('carnet-motivo');
        const wrapFotos = document.getElementById('wrap-fotos-carnet');
        if (!motivoEl || !wrapFotos) return;

        const mostrar = motivoEl.value === 'Reposición por deterioro';
        wrapFotos.style.display = mostrar ? 'flex' : 'none';
        if (!mostrar && evidencias['bloque-fotos-carnet']) {
            evidencias['bloque-fotos-carnet'].clear(Boolean(silencioso));
        }
    }

    function prepararFormularioCarnet() {
        const col = estado.sesion && estado.sesion.colaborador;
        const form = document.getElementById('carnet-form');
        if (form) form.reset();
        const nom = document.getElementById('carnet-nombre');
        if (nom) nom.value = (col && col.nombre) || '';
        if (evidencias['bloque-fotos-carnet']) evidencias['bloque-fotos-carnet'].clear(true);
        actualizarVisibilidadFotosCarnet(true);
    }

    async function initPaginaCarnet() {
        prepararFormularioCarnet();

        const ctrl = vincularBorradorPagina('carnet', {
            formId: 'carnet-form',
            leer() {
                const fotos = (evidencias['bloque-fotos-carnet'] && evidencias['bloque-fotos-carnet'].items) || [];
                return {
                    motivo: (document.getElementById('carnet-motivo').value || ''),
                    observaciones: (document.getElementById('carnet-observaciones').value || ''),
                    fotos: fotos.map((f) => ({ nombre: f.nombre, dataUrl: f.dataUrl }))
                };
            },
            tieneDatos(d) {
                if (!d) return false;
                return Boolean(
                    d.motivo ||
                    String(d.observaciones || '').trim() ||
                    (Array.isArray(d.fotos) && d.fotos.length > 0)
                );
            },
            aplicar(d) {
                if (!d) return;
                if (d.motivo !== undefined) document.getElementById('carnet-motivo').value = d.motivo;
                if (d.observaciones !== undefined) document.getElementById('carnet-observaciones').value = d.observaciones;
                actualizarVisibilidadFotosCarnet(true);
                if (d.motivo === 'Reposición por deterioro' && evidencias['bloque-fotos-carnet'] && Array.isArray(d.fotos)) {
                    evidencias['bloque-fotos-carnet'].setItems(d.fotos, true);
                }
            },
            limpiar() {
                prepararFormularioCarnet();
            }
        });
        if (ctrl) await ctrl.verificarYOfrecerRecuperacion();
    }

    async function onSubmitCarnet(e) {
        e.preventDefault();
        if (!estado.sesion) return;
        const col = estado.sesion.colaborador;
        const motivo = document.getElementById('carnet-motivo').value;
        const observaciones = document.getElementById('carnet-observaciones').value.trim();
        if (!motivo) return Swal.fire({ title: 'Campo requerido', text: 'Selecciona el motivo de la solicitud.', icon: 'warning', confirmButtonColor: BRAND_COLOR });

        const permiteFotos = motivo === 'Reposición por deterioro';
        const fotosItems = permiteFotos
            ? ((evidencias['bloque-fotos-carnet'] && evidencias['bloque-fotos-carnet'].items) || [])
            : [];

        mostrarCarga();
        try {
            let fotosUrls = [];
            if (fotosItems.length) {
                fotosUrls = await global.PB_GB_FB.subirFotosCarnetADrive(col.identidad, fotosItems);
            }
            await global.PB_GB_FB.enviarCarnetFirestore(estado.sesion.perfil.id, {
                identidad: col.identidad,
                nombre: col.nombre,
                motivo,
                observaciones,
                fotos: fotosUrls.join('; ')
            });
            if (estado.draftCtrl) estado.draftCtrl.limpiarYDesactivar();
            ocultarCarga();
            await Swal.fire({ icon: 'success', title: '¡Solicitud enviada!', text: 'Tu solicitud de carnet fue registrada correctamente.', confirmButtonColor: BRAND_COLOR });
            irAlInicio();
        } catch (err) {
            ocultarCarga();
            Swal.fire({ title: 'Error', text: (err && err.message) || 'No se pudo enviar la solicitud de carnet.', icon: 'error', confirmButtonColor: BRAND_COLOR });
        }
    }

    // ==================== ENCUESTA DE CLIMA LABORAL ====================
    function construirPreguntasEncuesta() {
        const cont = document.getElementById('encuesta-preguntas-container');
        if (!cont || cont.dataset.built) return;
        cont.dataset.built = '1';
        cont.innerHTML = PREGUNTAS_ENCUESTA.map((sec) => {
            const itemsHtml = sec.items.map((it) => `
                <div class="pregunta-item">
                    <div class="pregunta-texto">${esc(it.texto)} <span class="gb-req">*</span></div>
                    <div class="star-rating">
                        ${[5, 4, 3, 2, 1].map((v) => `
                            <input type="radio" name="${it.id}" id="${it.id}_${v}" value="${v}" required>
                            <label for="${it.id}_${v}" title="${v} estrella${v > 1 ? 's' : ''}">★</label>
                        `).join('')}
                    </div>
                </div>
            `).join('');
            return `
                <div class="gb-section-box">
                    <h3 class="gb-section-title"><i class="${sec.icono}"></i> ${esc(sec.bloque)}</h3>
                    ${itemsHtml}
                </div>
            `;
        }).join('');
    }

    function prepararFormularioEncuesta() {
        const col = estado.sesion && estado.sesion.colaborador;
        const form = document.getElementById('encuesta-form');
        if (form) form.reset();
        const nom = document.getElementById('encuesta-nombre');
        if (nom) nom.value = (col && col.nombre) || '';
    }

    async function initPaginaEncuesta() {
        construirPreguntasEncuesta();
        prepararFormularioEncuesta();

        const ctrl = vincularBorradorPagina('encuesta', {
            formId: 'encuesta-form',
            leer() {
                const respuestas = {};
                PREGUNTAS_ENCUESTA.forEach((sec) => {
                    sec.items.forEach((it) => {
                        const checked = document.querySelector(`input[name="${it.id}"]:checked`);
                        if (checked) respuestas[it.id] = checked.value;
                    });
                });
                return {
                    tiempo: (document.getElementById('encuesta-tiempo').value || ''),
                    mejorar: (document.getElementById('encuesta-mejorar').value || ''),
                    maltrato: (document.getElementById('encuesta-maltrato').value || ''),
                    gusta_cambiar: (document.getElementById('encuesta-gusta-cambiar').value || ''),
                    respuestas
                };
            },
            tieneDatos(d) {
                if (!d) return false;
                const tieneResp = d.respuestas && Object.keys(d.respuestas).length > 0;
                return Boolean(
                    d.tiempo ||
                    String(d.mejorar || '').trim() ||
                    String(d.maltrato || '').trim() ||
                    String(d.gusta_cambiar || '').trim() ||
                    tieneResp
                );
            },
            aplicar(d) {
                if (!d) return;
                if (d.tiempo !== undefined) document.getElementById('encuesta-tiempo').value = d.tiempo;
                if (d.mejorar !== undefined) document.getElementById('encuesta-mejorar').value = d.mejorar;
                if (d.maltrato !== undefined) document.getElementById('encuesta-maltrato').value = d.maltrato;
                if (d.gusta_cambiar !== undefined) document.getElementById('encuesta-gusta-cambiar').value = d.gusta_cambiar;
                if (d.respuestas && typeof d.respuestas === 'object') {
                    Object.keys(d.respuestas).forEach((id) => {
                        const val = String(d.respuestas[id] || '');
                        const radio = document.getElementById(`${id}_${val}`);
                        if (radio) radio.checked = true;
                    });
                }
            },
            limpiar() {
                prepararFormularioEncuesta();
            }
        });
        if (ctrl) await ctrl.verificarYOfrecerRecuperacion();
    }

    async function onSubmitEncuesta(e) {
        e.preventDefault();
        if (!estado.sesion) return;
        const col = estado.sesion.colaborador;
        const tiempo = document.getElementById('encuesta-tiempo').value;
        const mejorar = document.getElementById('encuesta-mejorar').value.trim();
        const maltrato = document.getElementById('encuesta-maltrato').value.trim();
        const gustaCambiar = document.getElementById('encuesta-gusta-cambiar').value.trim();

        if (!tiempo) return Swal.fire({ title: 'Campo requerido', text: 'Indica cuánto tiempo llevas en la organización.', icon: 'warning', confirmButtonColor: BRAND_COLOR });

        const respuestas = {};
        for (const sec of PREGUNTAS_ENCUESTA) {
            for (const it of sec.items) {
                const checked = document.querySelector(`input[name="${it.id}"]:checked`);
                if (!checked) {
                    return Swal.fire({ title: 'Faltan respuestas', text: 'Por favor califica todas las preguntas con estrellas.', icon: 'warning', confirmButtonColor: BRAND_COLOR });
                }
                respuestas[it.id] = checked.value;
            }
        }

        if (!mejorar) return Swal.fire({ title: 'Campo requerido', text: 'Responde qué debería mejorar del ambiente laboral.', icon: 'warning', confirmButtonColor: BRAND_COLOR });
        if (!maltrato) return Swal.fire({ title: 'Campo requerido', text: 'Responde la pregunta sobre situaciones de maltrato o trato injusto.', icon: 'warning', confirmButtonColor: BRAND_COLOR });
        if (!gustaCambiar) return Swal.fire({ title: 'Campo requerido', text: 'Responde qué te gusta de tu trabajo y qué cambiarías.', icon: 'warning', confirmButtonColor: BRAND_COLOR });

        mostrarCarga();
        try {
            await global.PB_GB_FB.enviarEncuestaFirestore(estado.sesion.perfil, {
                identidad: col.identidad,
                nombre: col.nombre,
                tiempo,
                mejorar,
                maltrato,
                gusta_cambiar: gustaCambiar,
                ...respuestas
            });
            if (estado.draftCtrl) estado.draftCtrl.limpiarYDesactivar();
            ocultarCarga();
            await Swal.fire({ icon: 'success', title: '¡Encuesta enviada!', text: 'Muchas gracias por compartir tu opinión.', confirmButtonColor: BRAND_COLOR });
            irAlInicio();
        } catch (err) {
            ocultarCarga();
            Swal.fire({ title: 'Error', text: (err && err.message) || 'No se pudo enviar la encuesta.', icon: 'error', confirmButtonColor: BRAND_COLOR });
        }
    }

    // ==================== REGISTRO DE PARTICIPACIÓN ====================
    function renderParticipacion() {
        const col = estado.sesion && estado.sesion.colaborador;
        const tp = (estado.bundle && estado.bundle.temaParticipacion) || { tema: '', activo: false };
        const form = document.getElementById('participacion-form');
        const msgInac = document.getElementById('participacion-inactiva');
        if (!form || !msgInac) return;
        if (!tp.activo || !tp.tema) {
            form.style.display = 'none';
            msgInac.style.display = 'flex';
        } else {
            msgInac.style.display = 'none';
            form.style.display = 'flex';
            const temaEl = document.getElementById('participacion-tema');
            const nomEl = document.getElementById('participacion-nombre');
            if (temaEl) temaEl.value = tp.tema;
            if (nomEl) nomEl.value = (col && col.nombre) || '';
        }
    }

    async function onSubmitParticipacion(e) {
        e.preventDefault();
        if (!estado.sesion) return;
        const col = estado.sesion.colaborador;
        const tema = document.getElementById('participacion-tema').value.trim();
        if (!tema) return;
        mostrarCarga();
        try {
            await global.PB_GB_FB.enviarParticipacionFirestore(estado.sesion.perfil, {
                identidad: col.identidad,
                nombre: col.nombre,
                tema
            });
            ocultarCarga();
            await Swal.fire({ icon: 'success', title: '¡Participación registrada!', text: `Quedaste registrado(a) en "${tema}".`, confirmButtonColor: BRAND_COLOR });
            irAlInicio();
        } catch (err) {
            ocultarCarga();
            Swal.fire({ title: 'Error', text: (err && err.message) || 'No se pudo registrar la participación.', icon: 'error', confirmButtonColor: BRAND_COLOR });
        }
    }

    // ==================== MI CUENTA (SIMPLIFICADA) ====================
    function poblarPerfilModal() {
        const col = (estado.bundle && estado.bundle.colaborador) || (estado.sesion && estado.sesion.colaborador) || {};
        const perfilTxt = (estado.bundle && estado.bundle.perfilNombre) || formatearEtiquetaPerfil(estado.sesion && estado.sesion.perfil) || 'Proyecto';
        const avEl = document.getElementById('perfilFotoLg');
        const foto = safeUrl(col.fotoUrl);
        if (avEl) {
            avEl.innerHTML = foto
                ? `<img src="${esc(foto)}" alt="${esc(col.nombre)}" onerror="this.parentElement.textContent='${esc(obtenerIniciales(col.nombre))}'">`
                : esc(obtenerIniciales(col.nombre));
        }
        const nomEl = document.getElementById('perfilNombreLg');
        const cargoEl = document.getElementById('perfilCargoLg');
        if (nomEl) nomEl.textContent = col.nombre || 'Colaborador';
        if (cargoEl) cargoEl.textContent = perfilTxt;
    }

    // ==================== INICIALIZACIÓN ====================
    function togglePwd(inputId, btn) {
        const inp = document.getElementById(inputId);
        if (!inp) return;
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        if (btn) btn.innerHTML = show ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
    }

    document.addEventListener('DOMContentLoaded', async () => {
        aplicarTema(global.DB_BIENESTAR.esModoOscuro());
        registrarServiceWorkerPWA();
        actualizarBotonesInstalarPwa();

        const onEvidenciaChange = () => {
            if (estado.draftCtrl) estado.draftCtrl.notificarCambio();
        };
        initEvidenciaBloque('bloque-fotos-permiso', 'permission-fotos', 'preview-container-permiso', 4, onEvidenciaChange);
        initEvidenciaBloque('bloque-fotos-carnet', 'carnet-fotos', 'preview-container-carnet', 2, onEvidenciaChange);

        const selProy = document.getElementById('login-proyecto');
        if (selProy) {
            selProy.addEventListener('change', () => {
                mostrarAlertaLogin('');
                actualizarSelectUbicacionLogin(selProy.value);
            });
            const reintentarSiVacio = () => {
                if (!estado.perfiles.length) {
                    selProy.innerHTML = '<option value="">Cargando proyectos...</option>';
                    cargarPerfilesPublicos(true);
                }
            };
            selProy.addEventListener('focus', reintentarSiVacio);
            selProy.addEventListener('mousedown', reintentarSiVacio);
        }

        window.addEventListener('online', () => {
            if (estado.pagina === 'index' && !estado.sesion && !estado.perfiles.length) {
                cargarPerfilesPublicos(true);
            }
        });

        const inpId = document.getElementById('login-identidad');
        if (inpId) {
            inpId.addEventListener('input', () => {
                const pos = inpId.selectionStart;
                const antes = inpId.value;
                const formateado = formatearIdentidadTexto(antes);
                if (formateado !== antes) {
                    inpId.value = formateado;
                    if (typeof pos === 'number') {
                        const delta = formateado.length - antes.length;
                        const nextPos = Math.max(0, Math.min(formateado.length, pos + (delta > 0 ? delta : 0)));
                        try { inpId.setSelectionRange(nextPos, nextPos); } catch (e) {}
                    }
                }
                mostrarAlertaLogin('');
            });
        }

        const fStep1 = document.getElementById('login-step1-form');
        const fPwd = document.getElementById('login-pwd-form');
        const fFirst = document.getElementById('first-pwd-form');
        if (fStep1) fStep1.addEventListener('submit', onSubmitPaso1);
        if (fPwd) fPwd.addEventListener('submit', onSubmitPassword);
        if (fFirst) fFirst.addEventListener('submit', onSubmitPrimerIngreso);

        const fSug = document.getElementById('suggestion-form');
        const fPerm = document.getElementById('permission-form');
        const fCarnet = document.getElementById('carnet-form');
        const fEnc = document.getElementById('encuesta-form');
        const fPart = document.getElementById('participacion-form');
        if (fSug) fSug.addEventListener('submit', onSubmitSugerencia);
        if (fPerm) fPerm.addEventListener('submit', onSubmitPermiso);
        if (fCarnet) fCarnet.addEventListener('submit', onSubmitCarnet);
        if (fEnc) fEnc.addEventListener('submit', onSubmitEncuesta);
        if (fPart) fPart.addEventListener('submit', onSubmitParticipacion);

        const selTipoPerm = document.getElementById('permission-tipo');
        if (selTipoPerm) {
            selTipoPerm.addEventListener('change', function () {
                const cDias = document.getElementById('campo-dias');
                const cHoras = document.getElementById('campo-horas');
                if (cDias) cDias.style.display = this.value === 'dias' ? 'flex' : 'none';
                if (cHoras) cHoras.style.display = this.value === 'horas' ? 'flex' : 'none';
            });
        }

        const selCarnetMotivo = document.getElementById('carnet-motivo');
        if (selCarnetMotivo) {
            selCarnetMotivo.addEventListener('change', () => actualizarVisibilidadFotosCarnet(false));
        }

        document.querySelectorAll('.gb-modal').forEach((m) => {
            m.addEventListener('click', (e) => {
                if (e.target === m) m.classList.remove('active');
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            const pv = document.getElementById('photoViewerOverlay');
            if (pv && pv.classList.contains('active')) {
                cerrarVisorFoto();
                return;
            }
            const cel = document.getElementById('birthdayCelebrationModal');
            if (cel && cel.classList.contains('active')) {
                cerrarModalCelebracion();
                return;
            }
            const activo = document.querySelector('.gb-modal.active');
            if (activo) {
                activo.classList.remove('active');
            }
        });

        const sesionGuardada = global.DB_BIENESTAR.obtenerSesion();
        const tieneSesionValida = Boolean(
            sesionGuardada && sesionGuardada.perfil && sesionGuardada.colaborador && sesionGuardada.passwordHash
        );

        if (estado.pagina !== 'index') {
            if (!tieneSesionValida) {
                window.location.replace('index.html');
                return;
            }
            estado.sesion = sesionGuardada;
            const tieneCache = hidratarBundleLocal();
            renderHubHeader();

            if (estado.pagina === 'permisos') {
                await initPaginaPermisos();
            } else if (estado.pagina === 'buzon') {
                await initPaginaBuzon();
            } else if (estado.pagina === 'encuesta') {
                await initPaginaEncuesta();
            } else if (estado.pagina === 'carnet') {
                await initPaginaCarnet();
            } else if (estado.pagina === 'participacion') {
                renderParticipacion();
            } else if (estado.pagina === 'cumpleanos') {
                initPaginaCumpleanos();
            }

            cargarBundleDesdeServidor(!tieneCache && (estado.pagina === 'cumpleanos' || estado.pagina === 'participacion'), false);
            return;
        }

        // Página principal (index.html)
        try {
            const msgSalida = sessionStorage.getItem(LOGOUT_MSG_KEY);
            if (msgSalida) {
                sessionStorage.removeItem(LOGOUT_MSG_KEY);
                mostrarAlertaLogin(msgSalida);
            }
        } catch (e) {}

        if (tieneSesionValida) {
            estado.sesion = sesionGuardada;
            await entrarAlPortal(false);
        } else {
            document.documentElement.classList.remove('gb-has-session');
            await cargarPerfilesPublicos();
        }
    });

    function registrarServiceWorkerPWA() {
        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        }
    }

    function esModoStandalonePwa() {
        return Boolean(
            (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
            window.navigator.standalone === true
        );
    }

    function esDispositivoIOS() {
        const ua = window.navigator.userAgent || '';
        const isIosUa = /iphone|ipad|ipod/i.test(ua);
        const isIpadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
        return isIosUa || isIpadOs;
    }

    function actualizarBotonesInstalarPwa() {
        const btnTop = document.getElementById('btnInstalarPwaGb');
        const btnCuenta = document.getElementById('btnPwaInstallCuenta');
        const yaInstalada = esModoStandalonePwa();
        const disponible = !yaInstalada && Boolean(estado.deferredInstallPrompt || esDispositivoIOS());

        if (btnTop) btnTop.style.display = disponible ? 'inline-flex' : 'none';
        if (btnCuenta) btnCuenta.style.display = disponible ? 'flex' : 'none';
    }

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        estado.deferredInstallPrompt = e;
        actualizarBotonesInstalarPwa();
    });

    window.addEventListener('appinstalled', () => {
        estado.deferredInstallPrompt = null;
        actualizarBotonesInstalarPwa();
    });

    if (window.matchMedia) {
        try {
            const mqStandalone = window.matchMedia('(display-mode: standalone)');
            if (typeof mqStandalone.addEventListener === 'function') {
                mqStandalone.addEventListener('change', actualizarBotonesInstalarPwa);
            }
        } catch (e) {}
    }

    async function instalarApp() {
        if (estado.deferredInstallPrompt) {
            const promptEvent = estado.deferredInstallPrompt;
            estado.deferredInstallPrompt = null;
            try {
                await promptEvent.prompt();
                await promptEvent.userChoice;
            } catch (e) {}
            actualizarBotonesInstalarPwa();
            cerrarModal('perfil-modal');
            return;
        }

        if (esDispositivoIOS() && global.Swal) {
            cerrarModal('perfil-modal');
            global.Swal.fire({
                title: 'Instalar en iPhone / iPad',
                html: '<div style="text-align:left;font-size:0.9rem;line-height:1.6;">1. Presiona el botón <strong>Compartir</strong> en la barra de Safari.<br>2. Desliza hacia abajo y selecciona <strong>Agregar a inicio</strong>.<br>3. Presiona <strong>Agregar</strong> para usar Gestión y Bienestar como app desde tu pantalla de inicio.</div>',
                confirmButtonText: 'Entendido',
                confirmButtonColor: BRAND_COLOR
            });
        }
    }

    global.GB = {
        alternarModoOscuro,
        togglePwd,
        volverPasoIdentidad,
        cerrarSesion,
        abrirModal,
        cerrarModal,
        abrirModalCuenta,
        cambiarTabPermisos,
        cambiarMesCumple,
        resetMesCumple,
        mostrarDetallePermisoLocal,
        buscarPermisoPorCodigo,
        abrirRegalo,
        abrirCelebracionDesdeBoton,
        cerrarModalCelebracion,
        abrirVisorFoto,
        cerrarVisorFoto,
        instalarApp
    };
})(window);
