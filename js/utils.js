// ============================================================
// 🕒 UTILIDADES DE FECHA / HORA (Zona horaria local segura)
// ============================================================
function _formatearFechaLocalDesdeDate(dateObj) {
    const anio = dateObj.getFullYear();
    const mes = String(dateObj.getMonth() + 1).padStart(2, "0");
    const dia = String(dateObj.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
}

function getFechaHoraLocal() {
    const ahora = new Date();
    const fecha = _formatearFechaLocalDesdeDate(ahora);
    const horas = String(ahora.getHours()).padStart(2, "0");
    const minutos = String(ahora.getMinutes()).padStart(2, "0");
    return `${fecha}T${horas}:${minutos}`;
}

function getFechaLocal() {
    return _formatearFechaLocalDesdeDate(new Date());
}

function formatearFechaMostrar(fecha) {
    if (!fecha) return "";
    const [anio, mes, dia] = fecha.split("-");
    if (!anio || !mes || !dia) return fecha;
    return `${dia}/${mes}/${anio}`;
}

function formatearFechaHoraMostrar(fechaHora) {
    if (!fechaHora) return { fecha: "", hora: "" };
    const [fecha, hora] = fechaHora.split("T");
    if (hora) return { fecha: formatearFechaMostrar(fecha), hora: hora.substring(0, 5) };
    return { fecha: formatearFechaMostrar(fecha), hora: "" };
}

const MESES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

function formatearFechaTexto(fecha) {
    if (!fecha) return "";
    const [anio, mes, dia] = fecha.split("-");
    const idx = parseInt(mes, 10) - 1;
    if (!anio || idx < 0 || idx > 11 || !dia) return fecha;
    return `${dia} de ${MESES[idx]} de ${anio}`;
}

// ============================================================
// 📅 RANGOS DE FECHA (usado por estadísticas y ranking)
// ============================================================
function getRangoFecha(filtro, fechaInicio = null, fechaFin = null) {
    const hoy = getFechaLocal();

    if (filtro === "hoy" || filtro === "diario") {
        return { fDesde: hoy, fHasta: hoy };
    }
    if (filtro === "semana" || filtro === "semanal") {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const day = now.getDay() || 7; // Lunes = 1 ... Domingo = 7
        const lunes = new Date(now);
        lunes.setDate(now.getDate() - (day - 1));
        const domingo = new Date(lunes);
        domingo.setDate(lunes.getDate() + 6);
        return {
            fDesde: _formatearFechaLocalDesdeDate(lunes),
            fHasta: _formatearFechaLocalDesdeDate(domingo)
        };
    }
    if (filtro === "mes" || filtro === "mensual") {
        const now = new Date();
        const primerDia = new Date(now.getFullYear(), now.getMonth(), 1);
        const ultimoDia = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return {
            fDesde: _formatearFechaLocalDesdeDate(primerDia),
            fHasta: _formatearFechaLocalDesdeDate(ultimoDia)
        };
    }
    if (filtro === "rango") {
        return { fDesde: fechaInicio, fHasta: fechaFin };
    }
    return { fDesde: null, fHasta: null };
}

// ============================================================
// 🔐 HASH DE CONTRASEÑAS (PBKDF2 vía Web Crypto API del navegador)
// ============================================================
const PBKDF2_PREFIX = "pbkdf2";
const PBKDF2_ITERATIONS = 100000;

function _bufferToHex(buffer) {
    return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function _hexToBuffer(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
        bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
    }
    return bytes;
}

async function _derivarHash(password, saltBytes, iterations) {
    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );
    const derivedBits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" },
        keyMaterial,
        256
    );
    return _bufferToHex(derivedBits);
}

async function hashPassword(password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hashHex = await _derivarHash(password, salt, PBKDF2_ITERATIONS);
    return `${PBKDF2_PREFIX}:${PBKDF2_ITERATIONS}:${_bufferToHex(salt)}:${hashHex}`;
}

function esPasswordHasheada(valorGuardado) {
    return typeof valorGuardado === "string" && valorGuardado.startsWith(`${PBKDF2_PREFIX}:`);
}

async function verificarPassword(password, valorGuardado) {
    if (!esPasswordHasheada(valorGuardado)) return password === valorGuardado;
    const [, iterStr, saltHex, hashHex] = valorGuardado.split(":");
    const iterations = parseInt(iterStr, 10);
    const salt = _hexToBuffer(saltHex);
    const calculado = await _derivarHash(password, salt, iterations);
    return calculado === hashHex;
}

// ============================================================
// 🔔 TOAST
// ============================================================
function showToast(msg, isError = false) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.style.background = isError ? "#ef4444" : "#1a2a3a";
    t.classList.add("show");
    clearTimeout(t._timeout);
    t._timeout = setTimeout(() => t.classList.remove("show"), 3000);
}
```[cite: 4]

---

#### 2. `js/store.js`
```javascript
// ============================================================
// 📊 MODELO: DATOS DE LA FAMILIA (LocalStorage + Supabase)
// ============================================================
const Store = {
    STORAGE_KEY: "actividadesData_global",
    data: {
        hijos: [],
        actividades: [],
        registros: [],
        recompensas: [],
        canjes: [],
        auditLog: [],
        denuncias: [],
        solicitudesFecha: [],
        bonosExtra: [],
        anuncio: {
            activo: true,
            titulo: "📢 ¡Nueva actualización en el sistema!",
            mensaje: "¡Hola a todos! Cada actividad registrada otorga puntos, respeta los límites diarios y solo puede cargarse en el día actual (salvo aprobación del Administrador)."
        }
    },

    isAdmin() {
        if (typeof Auth === "undefined") return false;
        const user = Auth.getCurrentUser();
        return Boolean(user && (user.role === "admin" || user.username === "admin"));
    },

    _ensureCollections() {
        if (!Array.isArray(this.data.hijos)) this.data.hijos = [];
        if (!Array.isArray(this.data.actividades)) this.data.actividades = [];
        if (!Array.isArray(this.data.registros)) this.data.registros = [];
        if (!Array.isArray(this.data.recompensas)) this.data.recompensas = [];
        if (!Array.isArray(this.data.canjes)) this.data.canjes = [];
        if (!Array.isArray(this.data.auditLog)) this.data.auditLog = [];
        if (!Array.isArray(this.data.denuncias)) this.data.denuncias = [];
        if (!Array.isArray(this.data.solicitudesFecha)) this.data.solicitudesFecha = [];
        if (!Array.isArray(this.data.bonosExtra)) this.data.bonosExtra = [];
        if (!this.data.anuncio) {
            this.data.anuncio = {
                activo: true,
                titulo: "📢 ¡Nueva actualización en el sistema!",
                mensaje: "¡Hola a todos! Cada actividad registrada otorga puntos para el Ranking y la Tienda de Recompensas."
            };
        }
    },

    _normalizeData() {
        this._ensureCollections();

        this.data.registros = this.data.registros.map(r => (
            r.fecha && !r.fechaHora ? { ...r, fechaHora: r.fecha + "T00:00" } : r
        ));

        this.data.actividades = this.data.actividades.map(a => ({
            ...a,
            puntos: typeof a.puntos === "number" ? a.puntos : (parseInt(a.puntos, 10) || 0),
            maxDiario: typeof a.maxDiario === "number" ? Math.max(0, a.maxDiario) : Math.max(0, parseInt(a.maxDiario, 10) || 0),
            activa: typeof a.activa === "boolean" ? a.activa : true
        }));

        this.data.recompensas = this.data.recompensas.map(r => ({
            ...r,
            puntos: typeof r.puntos === "number" ? r.puntos : (parseInt(r.puntos, 10) || 1),
            activa: typeof r.activa === "boolean" ? r.activa : true
        }));

        this.data.bonosExtra = this.data.bonosExtra.map(b => ({
            ...b,
            puntos: parseInt(b.puntos, 10) || 0,
            vistosPor: Array.isArray(b.vistosPor) ? b.vistosPor : []
        }));
    },

    load() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            try {
                this.data = JSON.parse(stored);
            } catch (e) {
                console.error("Error parseando LocalStorage:", e);
            }
        }

        this._normalizeData();

        if (this.data.hijos.length === 0) {
            this.data.hijos = [
                { id: 1, nombre: "Mateo", edad: 5 },
                { id: 2, nombre: "Sofía", edad: 3 },
            ];
        }
        if (this.data.actividades.length === 0) {
            this.data.actividades = [
                { id: 1, nombre: "Lectura", puntos: 10, maxDiario: 2, activa: true },
                { id: 2, nombre: "Dibujo", puntos: 5, maxDiario: 2, activa: true },
                { id: 3, nombre: "Deporte", puntos: 15, maxDiario: 1, activa: true },
                { id: 4, nombre: "Música", puntos: 10, maxDiario: 2, activa: true },
            ];
        }
        if (!stored && this.data.recompensas.length === 0) {
            this.data.recompensas = [
                { id: 101, nombre: "1 hora de videojuegos / pantalla", puntos: 50, icono: "🎮", activa: true },
                { id: 102, nombre: "Salida a comer helado", puntos: 80, icono: "🍦", activa: true },
                { id: 103, nombre: "Elegir la película del fin de semana", puntos: 100, icono: "🎬", activa: true },
            ];
        }

        this._normalizeData();
        this.saveLocal();
    },

    saveLocal() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
    },

    async persist() {
        this._normalizeData();
        this.saveLocal();
        await this.saveToSupabase();
    },

    async loadFromSupabase() {
        try {
            const { data, error } = await supabaseClient.from("familias").select("*").eq("id", FAMILIA_ID).single();
            if (error && error.code !== "PGRST116") throw error;

            if (data) {
                if (Array.isArray(data.hijos) && data.hijos.length > 0) {
                    this.data.hijos = data.hijos;
                }

                if (Array.isArray(data.actividades) && data.actividades.length > 0) {
                    this.data.actividades = data.actividades.map(remoteAct => ({
                        ...remoteAct,
                        puntos: typeof remoteAct.puntos === "number" ? remoteAct.puntos : (parseInt(remoteAct.puntos, 10) || 0),
                        maxDiario: typeof remoteAct.maxDiario === "number" ? Math.max(0, remoteAct.maxDiario) : Math.max(0, parseInt(remoteAct.maxDiario, 10) || 0),
                        activa: typeof remoteAct.activa === "boolean" ? remoteAct.activa : true
                    }));

                    const meta = data.actividades[0];
                    if (meta) {
                        if (Array.isArray(meta._recompensas)) this.data.recompensas = meta._recompensas;
                        if (Array.isArray(meta._canjes)) this.data.canjes = meta._canjes;
                        if (meta._anuncio) this.data.anuncio = meta._anuncio;
                        if (Array.isArray(meta._auditLog)) this.data.auditLog = meta._auditLog;
                        if (Array.isArray(meta._denuncias)) this.data.denuncias = meta._denuncias;
                        if (Array.isArray(meta._solicitudesFecha)) this.data.solicitudesFecha = meta._solicitudesFecha;
                        if (Array.isArray(meta._bonosExtra)) this.data.bonosExtra = meta._bonosExtra;
                    }
                }

                if (Array.isArray(data.registros)) {
                    this.data.registros = data.registros;
                }

                this._normalizeData();
                this.saveLocal();
            }
        } catch (e) {
            console.error("Error al cargar de Supabase:", e);
        }
    },

    async saveToSupabase() {
        try {
            this._normalizeData();

            const actividadesToSave = this.data.actividades.map((a, idx) => {
                if (idx === 0) {
                    return {
                        ...a,
                        _recompensas: this.data.recompensas,
                        _canjes: this.data.canjes,
                        _anuncio: this.data.anuncio,
                        _auditLog: this.data.auditLog,
                        _denuncias: this.data.denuncias,
                        _solicitudesFecha: this.data.solicitudesFecha,
                        _bonosExtra: this.data.bonosExtra
                    };
                }
                return a;
            });

            const payload = {
                id: FAMILIA_ID,
                hijos: this.data.hijos,
                actividades: actividadesToSave,
                registros: this.data.registros
            };

            const { error } = await supabaseClient.from("familias").upsert(payload, { onConflict: "id" });
            if (error) {
                console.warn("Upsert falló en Supabase, realizando update directo:", error.message);
                const { error: errUpdate } = await supabaseClient
                    .from("familias")
                    .update(payload)
                    .eq("id", FAMILIA_ID);
                if (errUpdate) console.error("Error en update Supabase:", errUpdate.message);
            }
        } catch (e) {
            console.error("Excepción en saveToSupabase:", e);
        }
    },

    subscribeRealtime(onRemoteChange) {
        supabaseClient
            .channel("cambios-familia")
            .on("postgres_changes", { event: "UPDATE", schema: "public", table: "familias", filter: `id=eq.${FAMILIA_ID}` },
                payload => {
                    if (!payload.new) return;
                    if (payload.new.hijos) this.data.hijos = payload.new.hijos;
                    if (payload.new.actividades) {
                        this.data.actividades = payload.new.actividades.map(a => ({
                            ...a,
                            puntos: typeof a.puntos === "number" ? a.puntos : (parseInt(a.puntos, 10) || 0),
                            maxDiario: typeof a.maxDiario === "number" ? Math.max(0, a.maxDiario) : Math.max(0, parseInt(a.maxDiario, 10) || 0),
                            activa: typeof a.activa === "boolean" ? a.activa : true
                        }));
                        const meta = payload.new.actividades[0];
                        if (meta) {
                            if (Array.isArray(meta._recompensas)) this.data.recompensas = meta._recompensas;
                            if (Array.isArray(meta._canjes)) this.data.canjes = meta._canjes;
                            if (meta._anuncio) this.data.anuncio = meta._anuncio;
                            if (Array.isArray(meta._auditLog)) this.data.auditLog = meta._auditLog;
                            if (Array.isArray(meta._denuncias)) this.data.denuncias = meta._denuncias;
                            if (Array.isArray(meta._solicitudesFecha)) this.data.solicitudesFecha = meta._solicitudesFecha;
                            if (Array.isArray(meta._bonosExtra)) this.data.bonosExtra = meta._bonosExtra;
                        }
                    }
                    if (payload.new.registros) this.data.registros = payload.new.registros;
                    this._normalizeData();
                    this.saveLocal();
                    onRemoteChange();
                })
            .subscribe();
    },

    // ---------- Anuncio ----------
    async updateAnuncio(activo, titulo, mensaje) {
        if (!this.isAdmin()) return false;
        this.data.anuncio = {
            activo: Boolean(activo),
            titulo: (titulo || "📢 Anuncio").trim(),
            mensaje: (mensaje || "").trim()
        };
        await this.persist();
        return true;
    },

    // ---------- Lookups ----------
    getNombreHijo(id) {
        const h = this.data.hijos.find(item => item.id == id);
        return h ? h.nombre : "Desconocido";
    },
    getNombreActividad(id) {
        const a = this.data.actividades.find(item => item.id == id);
        return a ? a.nombre : "Desconocida";
    },
    getPuntosActividad(id) {
        const a = this.data.actividades.find(item => item.id == id);
        return a ? (parseInt(a.puntos, 10) || 0) : 0;
    },
    getMaxDiarioActividad(id) {
        const a = this.data.actividades.find(item => item.id == id);
        return a ? (parseInt(a.maxDiario, 10) || 0) : 0;
    },

    // ---------- Validación de Fecha del Día y Límite Diario por Actividad ----------
    tienePermisoFechaAprobado(usuario, fechaStr) {
        if (!usuario || !fechaStr) return false;
        return (this.data.solicitudesFecha || []).some(
            s => s.usuario === usuario && s.fechaSolicitada === fechaStr && s.estado === "aprobado"
        );
    },

    validarFechaRegistro(fechaHora, usuario) {
        const fechaRegistro = (fechaHora || "").split("T")[0];
        const hoy = getFechaLocal();
        if (!fechaRegistro) {
            return { ok: false, msg: "Debes indicar una fecha válida." };
        }
        if (fechaRegistro === hoy) {
            return { ok: true, fechaRegistro };
        }
        if (this.isAdmin()) {
            return { ok: true, fechaRegistro };
        }
        if (this.tienePermisoFechaAprobado(usuario, fechaRegistro)) {
            return { ok: true, fechaRegistro };
        }
        return {
            ok: false,
            fueraDeFecha: true,
            fechaRegistro,
            msg: `Solo se pueden registrar actividades del día de hoy (${formatearFechaMostrar(hoy)}). Para registrar en ${formatearFechaMostrar(fechaRegistro)} debes solicitarlo al Administrador.`
        };
    },

    consultarLimiteDiarioActividad(hijoId, actividadId, fechaStr) {
        const maxDiario = this.getMaxDiarioActividad(actividadId);
        const registrosDia = (this.data.registros || []).filter(r => {
            if (r.estado === "anulado") return false;
            if (r.hijoId != hijoId || r.actividadId != actividadId) return false;
            const f = r.fechaHora ? r.fechaHora.split("T")[0] : r.fecha;
            return f === fechaStr;
        });

        const usuarios = [...new Set(registrosDia.map(r => r.usuario || "usuario").filter(Boolean))];

        if (maxDiario > 0 && registrosDia.length >= maxDiario) {
            const listaUsuarios = usuarios.length > 0 ? usuarios.map(u => `@${u}`).join(", ") : "un usuario";
            return {
                excedido: true,
                cantidadActual: registrosDia.length,
                maxDiario,
                usuarios,
                msg: `Ya se registró esta actividad la cantidad máxima aceptada por día (${maxDiario}) para ${this.getNombreHijo(hijoId)}. Usuario(s) que registraron: ${listaUsuarios}.`
            };
        }

        return {
            excedido: false,
            cantidadActual: registrosDia.length,
            maxDiario,
            usuarios
        };
    },

    // ---------- Solicitudes de Fecha Distinta a Hoy ----------
    async solicitarFechaEspecial({ hijoId, actividadId, fechaSolicitada, descripcion, usuario }) {
        if (!fechaSolicitada || !descripcion) {
            return { ok: false, msg: "Completa la fecha solicitada y el motivo." };
        }
        const hoy = getFechaLocal();
        if (fechaSolicitada === hoy) {
            return { ok: false, msg: "La fecha seleccionada ya es hoy; puedes registrarla directamente." };
        }

        const solicitud = {
            id: Date.now() + Math.floor(Math.random() * 100),
            hijoId: hijoId ? parseInt(hijoId, 10) : null,
            actividadId: actividadId ? parseInt(actividadId, 10) : null,
            fechaSolicitada,
            descripcion: descripcion.trim(),
            usuario: usuario || "usuario",
            fechaSolicitud: getFechaHoraLocal(),
            estado: "pendiente" // pendiente | aprobado | rechazado
        };

        this.data.solicitudesFecha.unshift(solicitud);
        await this.persist();
        return { ok: true, solicitud };
    },

    async responderSolicitudFecha(solicitudId, estado) {
        if (!this.isAdmin()) return false;
        const sol = (this.data.solicitudesFecha || []).find(s => s.id == solicitudId);
        if (!sol) return false;
        sol.estado = estado; // 'aprobado' | 'rechazado'
        sol.fechaResolucion = getFechaHoraLocal();
        await this.persist();
        return true;
    },

    // ---------- Puntos Extra / Bonos con Notificación de Felicitaciones ----------
    async otorgarPuntosExtra({ hijoId, puntos, motivo, usuarioDestino }) {
        if (!this.isAdmin()) return { ok: false, msg: "Solo el Administrador puede otorgar puntos extra." };
        const pts = parseInt(puntos, 10);
        if (!hijoId || !pts || pts < 1) {
            return { ok: false, msg: "Selecciona un hijo y una cantidad válida de puntos extra (mínimo 1)." };
        }
        if (!motivo || !motivo.trim()) {
            return { ok: false, msg: "Escribe el motivo de la recompensa extra." };
        }

        const bono = {
            id: Date.now() + Math.floor(Math.random() * 100),
            hijoId: parseInt(hijoId, 10),
            hijoNombre: this.getNombreHijo(hijoId),
            puntos: pts,
            motivo: motivo.trim(),
            usuarioDestino: (usuarioDestino || "").trim(), // opcional: si vacío, aplica a usuarios no-admin o general
            otorgadoPor: Auth.getCurrentUser()?.username || "admin",
            fechaHora: getFechaHoraLocal(),
            vistosPor: []
        };

        this.data.bonosExtra.unshift(bono);
        this.data.auditLog.unshift({
            id: Date.now() + Math.floor(Math.random() * 1000),
            tipo: "bono_extra",
            hijoId: bono.hijoId,
            hijoNombre: bono.hijoNombre,
            puntosExtra: pts,
            motivo: bono.motivo,
            usuario: bono.otorgadoPor,
            fechaHora: bono.fechaHora
        });
        if (this.data.auditLog.length > 80) {
            this.data.auditLog = this.data.auditLog.slice(0, 80);
        }

        await this.persist();
        return { ok: true, bono };
    },

    getBonosPendientesParaUsuario(username) {
        if (!username) return [];
        return (this.data.bonosExtra || []).filter(b => {
            const yaVisto = Array.isArray(b.vistosPor) && b.vistosPor.includes(username);
            if (yaVisto) return false;
            if (b.usuarioDestino) {
                return b.usuarioDestino.toLowerCase() === username.toLowerCase();
            }
            return username !== "admin";
        });
    },

    async marcarBonoVisto(bonoId, username) {
        if (!username) return false;
        const bono = (this.data.bonosExtra || []).find(b => b.id == bonoId);
        if (!bono) return false;
        if (!Array.isArray(bono.vistosPor)) bono.vistosPor = [];
        if (!bono.vistosPor.includes(username)) {
            bono.vistosPor.push(username);
            await this.persist();
        }
        return true;
    },

    // ---------- Puntos, Ranking e Insignias ----------
    async updatePuntosActividad(actividadId, puntos, maxDiario = undefined) {
        if (!this.isAdmin()) {
            if (typeof showToast === "function") showToast("❌ Permiso denegado: solo el Administrador puede modificar puntos", true);
            return false;
        }

        const act = this.data.actividades.find(a => a.id == actividadId);
        if (!act) return false;

        const nuevoPts = Math.max(0, parseInt(puntos, 10) || 0);
        const anteriorPts = act.puntos || 0;
        const nuevoMax = maxDiario !== undefined ? Math.max(0, parseInt(maxDiario, 10) || 0) : (act.maxDiario || 0);
        const anteriorMax = act.maxDiario || 0;

        if (nuevoPts !== anteriorPts || nuevoMax !== anteriorMax) {
            const user = Auth.getCurrentUser();
            this.data.auditLog.unshift({
                id: Date.now() + Math.floor(Math.random() * 1000),
                tipo: "cambio_puntos",
                actividadId: act.id,
                actividadNombre: act.nombre,
                puntosAnteriores: anteriorPts,
                puntosNuevos: nuevoPts,
                maxDiarioAnterior: anteriorMax,
                maxDiarioNuevo: nuevoMax,
                usuario: user ? user.username : "admin",
                fechaHora: getFechaHoraLocal()
            });
            if (this.data.auditLog.length > 80) {
                this.data.auditLog = this.data.auditLog.slice(0, 80);
            }
        }

        act.puntos = nuevoPts;
        act.maxDiario = nuevoMax;
        await this.persist();
        return true;
    },

    getPuntosExtraHijo(hijoId, desde = null, hasta = null) {
        let bonos = (this.data.bonosExtra || []).filter(b => b.hijoId == hijoId);
        if (desde && hasta) {
            bonos = bonos.filter(b => {
                const f = b.fechaHora ? b.fechaHora.split("T")[0] : "";
                return f >= desde && f <= hasta;
            });
        }
        return bonos.reduce((sum, b) => sum + (parseInt(b.puntos, 10) || 0), 0);
    },

    getPuntosGanadosHijo(hijoId, desde = null, hasta = null) {
        let registros = (this.data.registros || []).filter(r => r.hijoId == hijoId && r.estado !== "anulado");
        if (desde && hasta) {
            registros = registros.filter(r => {
                const f = r.fechaHora ? r.fechaHora.split("T")[0] : r.fecha;
                return f >= desde && f <= hasta;
            });
        }
        const ptsActividades = registros.reduce((sum, r) => sum + this.getPuntosActividad(r.actividadId), 0);
        const ptsExtra = this.getPuntosExtraHijo(hijoId, desde, hasta);
        return ptsActividades + ptsExtra;
    },

    getPuntosCanjeadosHijo(hijoId) {
        return (this.data.canjes || [])
            .filter(c => c.hijoId == hijoId && c.estado === "aprobado")
            .reduce((sum, c) => sum + (parseInt(c.puntos, 10) || 0), 0);
    },

    getPuntosDisponiblesHijo(hijoId) {
        const ganados = this.getPuntosGanadosHijo(hijoId);
        const canjeados = this.getPuntosCanjeadosHijo(hijoId);
        return Math.max(0, ganados - canjeados);
    },

    getInsigniasHijo(hijoId) {
        const insignias = [];
        const registros = (this.data.registros || []).filter(r => r.hijoId == hijoId && r.estado !== "anulado");
        const totalPuntos = this.getPuntosGanadosHijo(hijoId);

        if (registros.length >= 1)  insignias.push({ icono: "⭐", nombre: "Primeros Pasos", desc: "Primera actividad registrada" });
        if (registros.length >= 10) insignias.push({ icono: "⚡", nombre: "Super Activo", desc: "10+ actividades realizadas" });
        if (totalPuntos >= 50)      insignias.push({ icono: "🚀", nombre: "Impulso de 50 Pts", desc: "50+ puntos acumulados" });
        if (totalPuntos >= 100)     insignias.push({ icono: "👑", nombre: "Centenario de Pts", desc: "100+ puntos acumulados" });
        if (totalPuntos >= 200)     insignias.push({ icono: "🔥", nombre: "Imparable 200 Pts", desc: "200+ puntos acumulados" });
        if (totalPuntos >= 500)     insignias.push({ icono: "🏆", nombre: "Campeón 500 Pts", desc: "500+ puntos acumulados" });

        const lecturas = registros.filter(r => {
            const nombreAct = this.getNombreActividad(r.actividadId).toLowerCase();
            return nombreAct.includes("lectura") || nombreAct.includes("leer");
        });
        if (lecturas.length >= 3) insignias.push({ icono: "📚", nombre: "Lector Estrella", desc: "3+ actividades de lectura" });

        return insignias;
    },

    getRanking(filtro = "general", desde = null, hasta = null) {
        let fDesde = desde;
        let fHasta = hasta;

        if (["diario", "semanal", "mensual"].includes(filtro)) {
            const rango = getRangoFecha(filtro);
            fDesde = rango.fDesde;
            fHasta = rango.fHasta;
        }

        const ranking = this.data.hijos.map(h => {
            const puntos = this.getPuntosGanadosHijo(h.id, fDesde, fHasta);
            const totalActividades = (this.data.registros || []).filter(r => {
                if (r.hijoId != h.id || r.estado === "anulado") return false;
                if (fDesde && fHasta) {
                    const f = r.fechaHora ? r.fechaHora.split("T")[0] : r.fecha;
                    return f >= fDesde && f <= fHasta;
                }
                return true;
            }).length;

            return {
                id: h.id,
                nombre: h.nombre,
                edad: h.edad,
                puntos,
                puntosDisponibles: this.getPuntosDisponiblesHijo(h.id),
                totalActividades,
                insignias: this.getInsigniasHijo(h.id)
            };
        });

        ranking.sort((a, b) => b.puntos - a.puntos);
        return ranking;
    },

    // ---------- CRUD: Recompensas y Canjes ----------
    async addRecompensa(nombre, puntos, icono = "🎁") {
        if (!this.isAdmin()) return false;
        const nRecompensa = {
            id: Date.now(),
            nombre: (nombre || "").trim(),
            puntos: Math.max(1, parseInt(puntos, 10) || 1),
            icono,
            activa: true
        };
        this.data.recompensas.push(nRecompensa);
        await this.persist();
        return nRecompensa;
    },

    async updateRecompensa(id, nombre, puntos) {
        if (!this.isAdmin()) return false;
        const rec = this.data.recompensas.find(r => r.id == id);
        if (!rec) return false;
        rec.nombre = (nombre || "").trim() || rec.nombre;
        rec.puntos = Math.max(1, parseInt(puntos, 10) || 1);
        await this.persist();
        return true;
    },

    async toggleEstadoRecompensa(id) {
        if (!this.isAdmin()) return false;
        const rec = this.data.recompensas.find(r => r.id == id);
        if (!rec) return false;
        rec.activa = rec.activa === false ? true : false;
        await this.persist();
        return true;
    },

    async deleteRecompensa(id) {
        if (!this.isAdmin()) return false;
        this.data.recompensas = this.data.recompensas.filter(r => r.id != id);
        await this.persist();
        return true;
    },

    async solicitarCanje(hijoId, recompensaId, usuario) {
        const rec = this.data.recompensas.find(r => r.id == recompensaId);
        if (!rec) return { ok: false, msg: "Recompensa no encontrada" };

        const disp = this.getPuntosDisponiblesHijo(hijoId);
        if (disp < rec.puntos) {
            return { ok: false, msg: `Puntos insuficientes. Tienes ${disp} pts y se requieren ${rec.puntos} pts.` };
        }

        const canje = {
            id: Date.now(),
            hijoId,
            recompensaId,
            nombreRecompensa: rec.nombre,
            puntos: rec.puntos,
            fechaHora: getFechaHoraLocal(),
            estado: "pendiente",
            usuario
        };
        this.data.canjes.push(canje);
        await this.persist();
        return { ok: true, canje };
    },

    async solicitarCanjeEspecial({ hijoId, nombrePremio, puntosPropuestos, usuario }) {
        if (!hijoId || !nombrePremio || !puntosPropuestos) {
            return { ok: false, msg: "Completa los datos del premio especial" };
        }
        const pts = Math.max(1, parseInt(puntosPropuestos, 10) || 1);
        const canje = {
            id: Date.now(),
            hijoId,
            recompensaId: "especial",
            nombreRecompensa: `✨ ${nombrePremio.trim()}`,
            puntosPropuestos: pts,
            puntos: pts,
            fechaHora: getFechaHoraLocal(),
            estado: "pendiente",
            esEspecial: true,
            usuario
        };
        this.data.canjes.push(canje);
        await this.persist();
        return { ok: true, canje };
    },

    async contraproponerCanjeAdmin(canjeId, nuevosPuntos, notaAdmin) {
        if (!this.isAdmin()) return false;
        const canje = this.data.canjes.find(c => c.id == canjeId);
        if (!canje) return false;
        const pts = Math.max(1, parseInt(nuevosPuntos, 10) || 1);
        canje.estado = "contrapropuesta";
        canje.puntosContrapropuesta = pts;
        canje.puntos = pts;
        canje.notaContrapropuesta = (notaAdmin || "").trim();
        await this.persist();
        return true;
    },

    async responderContrapropuestaUsuario(canjeId, aceptar, usuarioActual) {
        const canje = this.data.canjes.find(c => c.id == canjeId);
        if (!canje || canje.estado !== "contrapropuesta") {
            return { ok: false, msg: "Solicitud no encontrada o no está en contrapropuesta" };
        }
        if (usuarioActual && canje.usuario && usuarioActual !== canje.usuario) {
            return { ok: false, msg: `Solo el usuario @${canje.usuario} puede responder esta contrapropuesta.` };
        }

        if (aceptar) {
            const ptsRequeridos = canje.puntosContrapropuesta || canje.puntos;
            const disp = this.getPuntosDisponiblesHijo(canje.hijoId);
            if (disp < ptsRequeridos) {
                return { ok: false, msg: `Puntos insuficientes. Se requieren ${ptsRequeridos} pts y tienes ${disp} pts.` };
            }
            canje.estado = "aprobado";
            canje.puntos = ptsRequeridos;
            await this.persist();
            return { ok: true, estado: "aprobado" };
        }

        canje.estado = "rechazado";
        await this.persist();
        return { ok: true, estado: "rechazado" };
    },

    async responderCanje(canjeId, estado) {
        if (!this.isAdmin()) return false;
        const canje = this.data.canjes.find(c => c.id == canjeId);
        if (!canje) return false;
        canje.estado = estado;
        await this.persist();
        return true;
    },

    // ---------- CRUD: Hijos y Actividades ----------
    async addHijo(nombre, edad) {
        if (!this.isAdmin()) return false;
        this.data.hijos.push({ id: Date.now(), nombre, edad: edad ? parseInt(edad, 10) : null });
        await this.persist();
        return true;
    },
    async deleteHijo(id) {
        if (!this.isAdmin()) return false;
        this.data.hijos = this.data.hijos.filter(h => h.id !== id);
        await this.persist();
        return true;
    },
    async addActividad(nombre, puntos = 0, maxDiario = 0) {
        if (!this.isAdmin()) return false;
        this.data.actividades.push({
            id: Date.now(),
            nombre,
            puntos: Math.max(0, parseInt(puntos, 10) || 0),
            maxDiario: Math.max(0, parseInt(maxDiario, 10) || 0),
            activa: true
        });
        await this.persist();
        return true;
    },
    async deleteActividad(id) {
        if (!this.isAdmin()) return false;
        this.data.actividades = this.data.actividades.filter(a => a.id !== id);
        await this.persist();
        return true;
    },
    async toggleEstadoActividad(id) {
        if (!this.isAdmin()) return false;
        const act = this.data.actividades.find(a => a.id == id);
        if (!act) return false;
        act.activa = act.activa === false ? true : false;
        await this.persist();
        return true;
    },

    // ---------- CRUD: Registros ----------
    async addRegistro({ hijoId, actividadId, descripcion, fechaHora, usuario }) {
        const fechaCheck = this.validarFechaRegistro(fechaHora, usuario);
        if (!fechaCheck.ok) {
            return {
                ok: false,
                fueraDeFecha: Boolean(fechaCheck.fueraDeFecha),
                fechaSolicitada: fechaCheck.fechaRegistro,
                msg: fechaCheck.msg
            };
        }

        const limiteCheck = this.consultarLimiteDiarioActividad(hijoId, actividadId, fechaCheck.fechaRegistro);
        if (limiteCheck.excedido) {
            return {
                ok: false,
                limiteExcedido: true,
                usuarios: limiteCheck.usuarios,
                msg: limiteCheck.msg
            };
        }

        const nReg = {
            id: Date.now() + Math.floor(Math.random() * 100),
            hijoId,
            actividadId,
            descripcion: descripcion || "Sin descripción",
            fechaHora: fechaHora || getFechaHoraLocal(),
            usuario: usuario || "anonimo",
            estado: "aprobado",
            esPosibleDuplicado: limiteCheck.cantidadActual > 0
        };

        this.data.registros.push(nReg);
        await this.persist();
        return { ok: true, registro: nReg, esDuplicado: nReg.esPosibleDuplicado };
    },

    async anularRegistro(id, motivo = "Anulado por el Administrador") {
        if (!this.isAdmin()) return false;
        const reg = this.data.registros.find(r => r.id == id);
        if (!reg) return false;
        reg.estado = "anulado";
        reg.motivoAnulacion = motivo;
        const user = Auth.getCurrentUser();
        this.data.auditLog.unshift({
            id: Date.now() + Math.floor(Math.random() * 1000),
            tipo: "anulacion_actividad",
            registroId: reg.id,
            hijoId: reg.hijoId,
            usuario: user ? user.username : "admin",
            motivo,
            fechaHora: getFechaHoraLocal()
        });
        await this.persist();
        return true;
    },

    async updateRegistro(id, cambios) {
        const index = this.data.registros.findIndex(r => r.id === id);
        if (index === -1) return false;
        this.data.registros[index] = { ...this.data.registros[index], ...cambios };
        await this.persist();
        return true;
    },

    async deleteRegistro(id) {
        const reg = this.data.registros.find(r => r.id === id);
        if (!reg) return false;
        const user = typeof Auth !== "undefined" ? Auth.getCurrentUser() : null;
        const isOwner = Boolean(user && reg.usuario === user.username);
        if (!this.isAdmin() && !isOwner) return false;
        this.data.registros = this.data.registros.filter(r => r.id !== id);
        await this.persist();
        return true;
    },

    // ---------- Denuncias ----------
    async addDenuncia({ registroId, detalle, usuarioReporta }) {
        if (!registroId || !detalle) return { ok: false, msg: "Selecciona un registro y describe la observación" };
        const denuncia = {
            id: Date.now(),
            registroId: parseInt(registroId, 10),
            detalle: detalle.trim(),
            usuarioReporta: usuarioReporta || "anonimo",
            fechaHora: getFechaHoraLocal(),
            atendida: false
        };
        this.data.denuncias.push(denuncia);
        await this.persist();
        return { ok: true, denuncia };
    },

    async atenderDenuncia(denunciaId, anularAsociado = false, motivoAnulacion = "") {
        if (!this.isAdmin()) return false;
        const d = this.data.denuncias.find(item => item.id == denunciaId);
        if (!d) return false;
        d.atendida = true;
        if (anularAsociado && d.registroId) {
            await this.anularRegistro(d.registroId, motivoAnulacion || `Anulado por denuncia #${d.id}`);
        } else {
            await this.persist();
        }
        return true;
    },

    // ---------- Estadísticas ----------
    getEstadisticasActividades({ filtroFecha = "semana", fechaInicio = null, fechaFin = null, hijoId = null } = {}) {
        let registros = (this.data.registros || []).filter(r => r.estado !== "anulado");

        if (hijoId) {
            registros = registros.filter(r => r.hijoId == hijoId);
        }

        if (["hoy", "semana", "mes", "rango"].includes(filtroFecha)) {
            const { fDesde, fHasta } = getRangoFecha(filtroFecha, fechaInicio, fechaFin);
            if (fDesde && fHasta) {
                registros = registros.filter(r => {
                    const f = r.fechaHora ? r.fechaHora.split("T")[0] : r.fecha;
                    return f >= fDesde && f <= fHasta;
                });
            }
        }

        const totalRegistros = registros.length;
        let totalPuntos = 0;
        const conteoActividades = {};
        const conteoHijos = {};

        registros.forEach(r => {
            const actId = r.actividadId;
            const actNombre = this.getNombreActividad(actId);
            const pts = this.getPuntosActividad(actId);
            totalPuntos += pts;

            if (!conteoActividades[actId]) {
                conteoActividades[actId] = { id: actId, nombre: actNombre, cantidad: 0, puntosTotales: 0 };
            }
            conteoActividades[actId].cantidad += 1;
            conteoActividades[actId].puntosTotales += pts;

            const hId = r.hijoId;
            const hNombre = this.getNombreHijo(hId);
            const keyHijoAct = `${hId}_${actId}`;
            if (!conteoHijos[keyHijoAct]) {
                conteoHijos[keyHijoAct] = { hijoId: hId, hijoNombre: hNombre, actividadNombre: actNombre, cantidad: 0, puntosTotales: 0 };
            }
            conteoHijos[keyHijoAct].cantidad += 1;
            conteoHijos[keyHijoAct].puntosTotales += pts;
        });

        const rankingActividades = Object.values(conteoActividades)
            .map(a => ({
                ...a,
                porcentaje: totalRegistros > 0 ? Math.round((a.cantidad / totalRegistros) * 100) : 0
            }))
            .sort((a, b) => b.cantidad - a.cantidad);

        const desgloseHijos = Object.values(conteoHijos).sort((a, b) => b.cantidad - a.cantidad);

        return { totalRegistros, totalPuntos, rankingActividades, desgloseHijos };
    },

    // ---------- Ordenamiento y Filtros ----------
    ordenarPorFechaReciente(registros) {
        if (!Array.isArray(registros)) return [];
        return [...registros].sort((a, b) => {
            const valA = a.fechaHora || (a.fecha ? a.fecha + "T00:00" : "");
            const valB = b.fechaHora || (b.fecha ? b.fecha + "T00:00" : "");
            if (valA !== valB) return valB.localeCompare(valA);
            return (b.id || 0) - (a.id || 0);
        });
    },

    registrosDeHoy() {
        const hoy = getFechaLocal();
        const filtrados = this.data.registros.filter(r => (r.fechaHora ? r.fechaHora.split("T")[0] : r.fecha) === hoy);
        return this.ordenarPorFechaReciente(filtrados);
    },
    registrosEnRango(desde, hasta) {
        const filtrados = this.data.registros.filter(r => {
            const f = r.fechaHora ? r.fechaHora.split("T")[0] : r.fecha;
            return f >= desde && f <= hasta;
        });
        return this.ordenarPorFechaReciente(filtrados);
    },
    registrosDeHijo(hijoId) {
        const filtrados = this.data.registros.filter(r => r.hijoId == hijoId);
        return this.ordenarPorFechaReciente(filtrados);
    },
    registrosTodos() {
        return this.ordenarPorFechaReciente(this.data.registros || []);
    },
};
```[cite: 4, 6, 7, 9]

---

#### 3. Cambios en `index.html`, `js/view.js` y `js/controller.js`

* **`index.html`:**
  * Agrega el **modal de felicitaciones por puntos extra** (`#modalFelicitacionExtra`) con título de felicitación, badge de puntos `+X pts`, hijo beneficiado y detalle del motivo, más botón para marcar como recibido[cite: 2].
  * En **Actividades** (`#formActividadGestion`), agrega el campo numérico `maxDiarioActividad` (`0` = sin límite diario, o ej. `2`)[cite: 2].
  * En **Configurar Puntos** (`#view-puntos-config`), agrega un panel para que el **Admin** otorgue **Puntos de Recompensa Extra** (`#formPuntosExtra`) y otro panel para revisar **Solicitudes de Registro en Otra Fecha** (`#adminSolicitudesFecha`)[cite: 2].
* **`js/view.js`:**
  * Renderiza el límite diario (`Límite diario: X` o `Sin límite`) en **Actividades** y **Configurar Puntos**, además de permitir editar tanto `puntos` como `maxDiario`[cite: 5].
  * Muestra el panel de **Puntos Extra** y **Solicitudes de Fecha Fuera de Hoy** en el panel admin[cite: 5].
  * Muestra `mostrarModalFelicitacionExtra(bono)` cuando un usuario tenga puntos extra pendientes por ver[cite: 5].
* **`js/controller.js`:**
  * Al intentar guardar una actividad con fecha distinta a hoy por un usuario no-admin, muestra el aviso y pregunta si desea enviar la **solicitud de fecha al Administrador** (registrándola automáticamente en `solicitudesFecha`)[cite: 8, 9].
  * Si se excede el límite diario de la actividad, muestra el mensaje exacto con los usuarios que ya registraron[cite: 8, 9].
  * Tras cargar datos o iniciar sesión, comprueba `Store.getBonosPendientesParaUsuario(user.username)` y dispara la notificación de felicitaciones[cite: 8, 9].

Si quieres que te entregue los archivos completos `index.html`, `js/view.js` y `js/controller.js` ya fusionados con estos bloques (o ajustar algún detalle específico de los límites o notificaciones), dime y los generamos al instante.
