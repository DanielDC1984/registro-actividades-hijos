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
    t._timeout = setTimeout(() => t.classList.remove("show"), 3500);
}
