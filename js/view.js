// ============================================================
// 🎨 VISTA: RENDERIZADO DEL DOM
// ============================================================
const View = {
    mostrarLogin() {
        const form = document.getElementById("loginForm");
        if (form) form.reset();
        document.getElementById("loginContainer").style.display = "flex";
        document.getElementById("appContainer").classList.remove("active");
    },

    mostrarApp() {
        document.getElementById("loginContainer").style.display = "none";
        document.getElementById("appContainer").classList.add("active");
    },

    setUserDisplayName(username) {
        document.getElementById("userDisplayName").textContent = username;
    },

    mostrarError(msg) { this._setMensaje("loginError", msg); },
    mostrarExito(msg) { this._setMensaje("loginSuccess", msg); },
    mostrarInfo(msg) { this._setMensaje("loginInfo", msg); },
    ocultarMensajesLogin() {
        ["loginError", "loginSuccess", "loginInfo"].forEach(id => document.getElementById(id).style.display = "none");
    },
    _setMensaje(id, msg) {
        this.ocultarMensajesLogin();
        const el = document.getElementById(id);
        el.textContent = msg;
        el.style.display = "block";
    },

    setModoRegistro(isRegisterMode) {
        const link = document.getElementById("toggleAuthLink");
        const btn = document.getElementById("loginBtn");
        const title = document.querySelector(".login-box h1");
        const subtitle = document.getElementById("loginSubtitle");
        if (isRegisterMode) {
            link.textContent = "← Volver";
            btn.textContent = "📝 Registrarme";
            title.textContent = "Crear Cuenta";
            subtitle.textContent = "Regístrate para solicitar acceso";
        } else {
            link.textContent = "📝 Registrarme";
            btn.textContent = "🚀 Iniciar Sesión";
            title.textContent = "Registro de Actividades";
            subtitle.textContent = "Inicia sesión para gestionar las actividades";
        }
        this.ocultarMensajesLogin();
    },

    // ---------- Modal Anuncio ----------
    mostrarModalAnuncio(forzar = false) {
        const anuncio = Store.data.anuncio;
        if (!forzar && (!anuncio || !anuncio.activo)) return;

        const elTitulo = document.getElementById("anuncioTitulo");
        const elMensaje = document.getElementById("anuncioMensaje");
        if (elTitulo) elTitulo.textContent = (anuncio && anuncio.titulo) || "📢 ¡Atención!";
        if (elMensaje) elMensaje.textContent = (anuncio && anuncio.mensaje) || "Sin mensaje definido.";

        const modal = document.getElementById("modalAnuncio");
        if (modal) modal.classList.add("active");
    },

    cerrarModalAnuncio() {
        const modal = document.getElementById("modalAnuncio");
        if (modal) modal.classList.remove("active");
    },

    // ---------- Modal Límite Diario ----------
    mostrarModalLimiteDiario(msg) {
        const modal = document.getElementById("modalLimiteDiario");
        const elMsg = document.getElementById("limiteDiarioMensaje");
        if (elMsg) elMsg.textContent = msg;
        if (modal) modal.classList.add("active");
    },

    cerrarModalLimiteDiario() {
        const modal = document.getElementById("modalLimiteDiario");
        if (modal) modal.classList.remove("active");
    },

    // ---------- Modal Felicitación Puntos Extra ----------
    mostrarModalFelicitacionExtra(bono) {
        if (!bono) return;
        const modal = document.getElementById("modalFelicitacionExtra");
        if (!modal) return;

        const subEl = document.getElementById("felicitacionSubtitulo");
        const ptsEl = document.getElementById("felicitacionPuntosBadge");
        const motEl = document.getElementById("felicitacionMotivo");
        const idEl = document.getElementById("felicitacionBonoId");

        if (subEl) {
            subEl.innerHTML = `El Administrador otorgó una recompensa extra para <strong>👤 ${bono.hijoNombre || Store.getNombreHijo(bono.hijoId)}</strong>`;
        }
        if (ptsEl) {
            ptsEl.textContent = `⭐ +${bono.puntos} PUNTOS EXTRA`;
        }
        if (motEl) {
            motEl.textContent = `💬 "${bono.motivo}"`;
        }
        if (idEl) {
            idEl.value = bono.id;
        }

        modal.classList.add("active");
        if (typeof confetti === "function") {
            confetti({ particleCount: 110, spread: 75, origin: { y: 0.6 } });
        }
    },

    cerrarModalFelicitacionExtra() {
        const modal = document.getElementById("modalFelicitacionExtra");
        if (modal) modal.classList.remove("active");
    },

    // ---------- Modal Solicitud de Fecha ----------
    abrirModalSolicitudFecha(datosIniciales = {}) {
        const modal = document.getElementById("modalSolicitudFecha");
        if (!modal) return;

        const selHijo = document.getElementById("solFechaHijo");
        const selAct = document.getElementById("solFechaActividad");
        const inpFecha = document.getElementById("solFechaValor");
        const inpMotivo = document.getElementById("solFechaMotivo");

        if (selHijo && datosIniciales.hijoId) selHijo.value = datosIniciales.hijoId;
        if (selAct && datosIniciales.actividadId) selAct.value = datosIniciales.actividadId;
        if (inpFecha) inpFecha.value = datosIniciales.fechaSolicitada || "";
        if (inpMotivo) inpMotivo.value = datosIniciales.descripcion || "";

        modal.classList.add("active");
    },

    cerrarModalSolicitudFecha() {
        const modal = document.getElementById("modalSolicitudFecha");
        if (modal) modal.classList.remove("active");
    },

    // ---------- Modal Cambiar Contraseña ----------
    abrirModalCambiarPassword() {
        const modal = document.getElementById("modalCambiarPassword");
        const form = document.getElementById("formCambiarPassword");
        if (form) form.reset();
        if (modal) modal.classList.add("active");
    },

    cerrarModalCambiarPassword() {
        const modal = document.getElementById("modalCambiarPassword");
        if (modal) modal.classList.remove("active");
    },

    updateSyncStatus(state, text) {
        const dot = document.getElementById("statusDot");
        const label = document.getElementById("statusText");
        if (dot && label) { dot.className = `dot ${state}`; label.textContent = text; }
    },

    // ---------- Rol / panel admin ----------
    aplicarRolUsuario(user) {
        const adminPanel = document.getElementById("adminPanelGroup");
        const roleBadge = document.getElementById("userRoleBadge");
        const esAdmin = user.role === "admin" || user.username === "admin";
        adminPanel.style.display = esAdmin ? "block" : "none";
        roleBadge.textContent = esAdmin ? "Administrador" : "Usuario";
        roleBadge.className = esAdmin ? "role-badge admin" : "role-badge user";

        const adminFormRec = document.getElementById("adminFormRecompensa");
        if (adminFormRec) adminFormRec.style.display = esAdmin ? "block" : "none";

        const adminCanjes = document.getElementById("adminCanjesPendientes");
        if (adminCanjes) adminCanjes.style.display = esAdmin ? "block" : "none";

        const btnPass = document.getElementById("btnCambiarMiPassword");
        if (btnPass) btnPass.style.display = esAdmin ? "flex" : "none";

        const avisoReglas = document.getElementById("avisoReglasRegistro");
        if (avisoReglas) {
            avisoReglas.style.display = esAdmin ? "none" : "flex";
        }

        document.querySelectorAll('[data-view="hijos"]').forEach(el => el.style.display = esAdmin ? "flex" : "none");
        document.querySelectorAll('[data-view="actividades"]').forEach(el => el.style.display = esAdmin ? "flex" : "none");
        document.querySelectorAll('[data-view="puntos-config"]').forEach(el => el.style.display = esAdmin ? "flex" : "none");
    },

    actualizarContadoresAdmin(pendientes) {
        document.getElementById("pendingCount").textContent = pendientes;
        document.getElementById("adminPendingCount").textContent = pendientes;
    },

    renderAdminPanel(users) {
        const container = document.getElementById("adminUserList");
        if (!container) return;
        if (users.length === 0) {
            container.innerHTML = `<div class="empty-state"><span class="emoji">👥</span><p>No hay usuarios registrados</p></div>`;
            return;
        }
        let html = "<h3>📋 Usuarios del Sistema</h3>";
        users.forEach(u => {
            let statusClass, statusText;
            if (u.role === "admin") { statusClass = "approved"; statusText = "👑 Admin"; }
            else if (u.blocked) { statusClass = "blocked"; statusText = "🔒 Bloqueado"; }
            else if (u.approved) { statusClass = "approved"; statusText = "✅ Aprobado"; }
            else { statusClass = "pending"; statusText = "⏳ Pendiente"; }

            let actionsHtml = "";
            if (u.role !== "admin") {
                if (!u.approved) actionsHtml += `<button class="btn-approve" onclick="AppController.aprobarUsuario('${u.username}')">✅ Aprobar</button>`;
                if (u.blocked) actionsHtml += `<button class="btn-unblock" onclick="AppController.desbloquearUsuario('${u.username}')">🔓 Desbloquear</button>`;
                else if (u.approved) actionsHtml += `<button class="btn-block" onclick="AppController.bloquearUsuario('${u.username}')">🔒 Bloquear</button>`;
                actionsHtml += `<button class="btn-block" style="background:#6366f1;" onclick="AppController.adminCambiarPassword('${u.username}')">🔑 Pass</button>`;
                actionsHtml += `<button class="btn-delete-user" onclick="AppController.eliminarUsuario('${u.username}')">🗑️ Eliminar</button>`;
            } else {
                actionsHtml = `<button class="btn-block" style="background:#6366f1;" onclick="View.abrirModalCambiarPassword()">🔑 Cambiar Pass</button>`;
            }

            html += `
                <div class="user-item">
                    <div class="user-data">
                        <span class="name">👤 ${u.username}</span>
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </div>
                    <div class="actions">${actionsHtml}</div>
                </div>`;
        });
        container.innerHTML = html;
    },

    actualizarContadores(data) {
        document.getElementById("hijosCount").textContent = data.hijos.length;
        document.getElementById("actividadesCount").textContent = data.actividades.length;
        document.getElementById("totalRegistros").textContent = data.registros.length;

        const solPendientesEl = document.getElementById("solicitudesFechaCount");
        if (solPendientesEl) {
            const pendSol = (data.solicitudesFecha || []).filter(s => s.estado === "pendiente").length;
            solPendientesEl.textContent = pendSol;
            solPendientesEl.style.background = pendSol > 0 ? "#ef4444" : "rgba(74,108,247,.3)";
            solPendientesEl.style.color = pendSol > 0 ? "#fff" : "#4a6cf7";
        }
    },

    _escapeAttr(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    },

    populateSelects(data) {
        let hijosHtml = '<option value="">Seleccionar...</option>';
        data.hijos.forEach(h => {
            hijosHtml += `<option value="${h.id}">${h.nombre}${h.edad ? " (" + h.edad + " años)" : ""}</option>`;
        });

        let actHtmlNew = '<option value="">Seleccionar...</option>';
        let actHtmlEdit = '<option value="">Seleccionar...</option>';

        data.actividades.forEach(a => {
            const pts = a.puntos || 0;
            const maxD = a.maxDiario || 0;
            const limiteTxt = maxD > 0 ? ` · Máx ${maxD}/día` : "";
            const esActiva = a.activa !== false;
            if (esActiva) {
                actHtmlNew += `<option value="${a.id}">${a.nombre} (⭐ ${pts} pts${limiteTxt})</option>`;
            }
            actHtmlEdit += `<option value="${a.id}">${a.nombre} (⭐ ${pts} pts${limiteTxt})${esActiva ? "" : " [Deshabilitada]"}</option>`;
        });

        [
            "selectHijo",
            "selectHijoReporte",
            "editSelectHijo",
            "selectHijoPremioEspecial",
            "selectHijoFiltroDenuncia",
            "selectHijoEstadisticas",
            "solFechaHijo"
        ].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerHTML = hijosHtml;
        });

        const elNew = document.getElementById("selectActividad");
        if (elNew) elNew.innerHTML = actHtmlNew;

        const elSolAct = document.getElementById("solFechaActividad");
        if (elSolAct) elSolAct.innerHTML = actHtmlNew;

        const elEdit = document.getElementById("editSelectActividad");
        if (elEdit) elEdit.innerHTML = actHtmlEdit;

        const fEl = document.getElementById("fechaHoraActividad");
        if (fEl) {
            if (!fEl.value) fEl.value = getFechaHoraLocal();
            const user = Auth.getCurrentUser();
            const esAdmin = user && (user.role === "admin" || user.username === "admin");
            if (!esAdmin) {
                const hoy = getFechaLocal();
                fEl.min = `${hoy}T00:00`;
                fEl.max = `${hoy}T23:59`;
            } else {
                fEl.removeAttribute("min");
                fEl.removeAttribute("max");
            }
        }

        this.actualizarSelectRegistrosDenuncia();
        this.renderMisSolicitudesFecha();
    },

    renderMisSolicitudesFecha() {
        const container = document.getElementById("misSolicitudesFechaContainer");
        if (!container) return;
        const user = Auth.getCurrentUser();
        if (!user || user.role === "admin" || user.username === "admin") {
            container.innerHTML = "";
            return;
        }

        const mias = (Store.data.solicitudesFecha || []).filter(s => s.usuario === user.username);
        if (mias.length === 0) {
            container.innerHTML = "";
            return;
        }

        const badges = {
            pendiente: `<span style="background:#fef9c3;color:#b45309;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:700;">⏳ Pendiente</span>`,
            aprobado: `<span style="background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:700;">✅ Aprobada (ya puedes registrar esa fecha)</span>`,
            rechazado: `<span style="background:#fee2e2;color:#b91c1c;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:700;">❌ Rechazada</span>`
        };

        let html = `<div class="admin-panel"><h3>📨 Mis Solicitudes de Registro en Otra Fecha</h3>`;
        mias.slice(0, 10).forEach(s => {
            html += `
                <div class="user-item" style="margin-bottom:8px;">
                    <div class="user-data" style="flex-direction:column;align-items:flex-start;gap:4px;">
                        <div>
                            <strong>📆 Fecha solicitada: ${formatearFechaMostrar(s.fechaSolicitada)}</strong>
                            ${s.hijoId ? ` · 👤 ${Store.getNombreHijo(s.hijoId)}` : ""}
                            ${s.actividadId ? ` · 🎯 ${Store.getNombreActividad(s.actividadId)}` : ""}
                        </div>
                        <div style="font-size:12px;color:#475569;">💬 ${s.descripcion}</div>
                        <div>${badges[s.estado] || badges.pendiente}</div>
                    </div>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    },

    actualizarSelectRegistrosDenuncia() {
        const selectHijo = document.getElementById("selectHijoFiltroDenuncia");
        const selectRegistro = document.getElementById("selectRegistroDenuncia");
        if (!selectRegistro) return;

        const hijoId = selectHijo ? selectHijo.value : "";
        let registros = Store.registrosTodos().filter(r => r.estado !== "anulado");
        if (hijoId) {
            registros = registros.filter(r => r.hijoId == hijoId);
        }

        if (registros.length === 0) {
            selectRegistro.innerHTML = `<option value="">No hay actividades disponibles para denunciar</option>`;
            return;
        }

        let html = `<option value="">Selecciona un registro observado...</option>`;
        registros.forEach(r => {
            const fh = formatearFechaHoraMostrar(r.fechaHora || r.fecha || "");
            const hNombre = Store.getNombreHijo(r.hijoId);
            const aNombre = Store.getNombreActividad(r.actividadId);
            const pts = Store.getPuntosActividad(r.actividadId);
            html += `<option value="${r.id}">👤 ${hNombre} - 🎯 ${aNombre} (⭐ ${pts} pts) - ${fh.fecha} ${fh.hora}</option>`;
        });
        selectRegistro.innerHTML = html;
    },

    observarRegistroDirecto(registroId) {
        if (typeof AppController !== "undefined" && typeof AppController.switchView === "function") {
            AppController.switchView("denuncias");
        }
        const selectReg = document.getElementById("selectRegistroDenuncia");
        if (selectReg) selectReg.value = registroId;

        const inputDet = document.getElementById("detalleDenunciaInput");
        if (inputDet) inputDet.focus();
    },

    // ---------- Hijos / Actividades ----------
    renderHijos(hijos) {
        const container = document.getElementById("listaHijos");
        if (!container) return;
        if (hijos.length === 0) { container.innerHTML = '<div class="empty-state"><p>No hay hijos registrados</p></div>'; return; }
        container.innerHTML = hijos.map(h => `
            <div class="child-card">
                <div class="child-info">
                    <div class="child-name">👤 ${h.nombre}</div>
                    <div class="child-age">${h.edad ? h.edad + " años" : "Sin edad"} · Puntos totales: <strong>${Store.getPuntosGanadosHijo(h.id)} pts</strong></div>
                </div>
                <button class="btn-delete" onclick="AppController.eliminarHijo(${h.id})">Eliminar</button>
            </div>`).join("");
    },

    renderActividadesGestion(actividades) {
        const container = document.getElementById("listaActividadesGestion");
        if (!container) return;
        if (actividades.length === 0) { container.innerHTML = '<div class="empty-state"><p>No hay actividades registradas</p></div>'; return; }
        container.innerHTML = actividades.map(a => {
            const esActiva = a.activa !== false;
            const maxD = a.maxDiario || 0;
            const nombreEscapado = this._escapeAttr(a.nombre);
            return `
            <div class="child-card" style="flex-wrap:wrap;">
                <div class="child-info" id="viewAct_${a.id}" style="min-width:200px;">
                    <div class="child-name" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <span>🎯 ${a.nombre}</span>
                        <span style="font-size:11px;padding:2px 8px;border-radius:12px;font-weight:700;background:${esActiva ? "#dcfce7" : "#fee2e2"};color:${esActiva ? "#16a34a" : "#dc2626"};">
                            ${esActiva ? "🟢 Habilitada" : "🔴 Deshabilitada"}
                        </span>
                    </div>
                    <div class="child-age">
                        Valor actual: <strong>⭐ ${a.puntos || 0} pts</strong> · 
                        Límite diario: <strong>${maxD > 0 ? maxD + " por día" : "Sin límite"}</strong>
                    </div>
                </div>

                <div id="editAct_${a.id}" style="display:none;flex:1;min-width:220px;">
                    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                        <input type="text" id="inputEditNombreAct_${a.id}" value="${nombreEscapado}" placeholder="Nombre de la actividad" style="flex:2;min-width:160px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:13px;">
                        <input type="number" id="inputEditMaxAct_${a.id}" value="${maxD}" min="0" max="50" title="Máximo por día (0 = sin límite)" style="width:85px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:13px;">
                        <button type="button" class="btn-primary" style="width:auto;padding:8px 14px;font-size:12px;" onclick="AppController.guardarEdicionActividad(${a.id})">💾 Guardar</button>
                        <button type="button" class="btn-secondary" style="width:auto;padding:8px 12px;font-size:12px;" onclick="document.getElementById('editAct_${a.id}').style.display='none'; document.getElementById('viewAct_${a.id}').style.display='block';">Cancelar</button>
                    </div>
                </div>

                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" style="background:#6366f1;color:#fff;padding:6px 12px;font-size:12px;border:none;border-radius:10px;cursor:pointer;font-weight:600;" onclick="document.getElementById('viewAct_${a.id}').style.display='none'; document.getElementById('editAct_${a.id}').style.display='block';">
                        ✏️ Editar
                    </button>
                    <button class="btn-block" style="background:${esActiva ? "#f59e0b" : "#10b981"};color:#fff;padding:6px 12px;font-size:12px;border:none;border-radius:10px;cursor:pointer;" onclick="AppController.toggleEstadoActividad(${a.id})">
                        ${esActiva ? "🚫 Deshabilitar" : "✅ Habilitar"}
                    </button>
                    <button class="btn-delete" onclick="AppController.eliminarActividadGestion(${a.id})">Eliminar</button>
                </div>
            </div>`;
        }).join("");
    },

    // ---------- Configuración de Puntos, Límites, Bonos Extra y Solicitudes de Fecha (Admin) ----------
    renderPuntosConfig() {
        const container = document.getElementById("puntosConfigLista");
        if (!container) return;
        const actividades = Store.data.actividades || [];
        const hijos = Store.data.hijos || [];
        const users = (typeof Auth !== "undefined" ? Auth.getUsers() : []).filter(u => u.role !== "admin" && u.approved && !u.blocked);
        const solicitudesFecha = (Store.data.solicitudesFecha || []).filter(s => s.estado === "pendiente");
        const anuncio = Store.data.anuncio || { activo: true, titulo: "📢 Anuncio", mensaje: "" };

        const hijosOptions = hijos.map(h => `<option value="${h.id}">👤 ${h.nombre}</option>`).join("");
        const usersOptions = `<option value="">Todos los usuarios aprobados</option>` +
            users.map(u => `<option value="${u.username}">@${u.username}</option>`).join("");

        let html = `
            <!-- PANEL 1: OTORGAR PUNTOS DE RECOMPENSA EXTRA -->
            <div class="admin-panel" style="margin-bottom:20px;background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1px solid #fcd34d;">
                <h3 style="color:#b45309;">🎁 Otorgar Puntos de Recompensa Extra (Con Felicitación)</h3>
                <p style="color:#78350f;font-size:13px;margin-bottom:12px;">Premia un logro especial con puntos extra. Al usuario le llegará una notificación de felicitaciones con el detalle:</p>
                <form id="formPuntosExtra" onsubmit="event.preventDefault(); AppController.otorgarPuntosExtraAdmin();">
                    <div class="form-row">
                        <div class="form-group">
                            <label style="color:#92400e;">👤 Hijo Beneficiado</label>
                            <select id="bonoExtraHijoId" required>
                                <option value="">Seleccionar hijo...</option>
                                ${hijosOptions}
                            </select>
                        </div>
                        <div class="form-group">
                            <label style="color:#92400e;">⭐ Puntos Extra</label>
                            <input type="number" id="bonoExtraPuntos" min="1" max="5000" placeholder="Ej: 25" required>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label style="color:#92400e;">📨 Notificar a Usuario</label>
                            <select id="bonoExtraUsuarioDestino">
                                ${usersOptions}
                            </select>
                        </div>
                        <div class="form-group">
                            <label style="color:#92400e;">💬 Motivo / Mensaje de Felicitación</label>
                            <input type="text" id="bonoExtraMotivo" placeholder="Ej: ¡Felicidades por ayudar sin que te lo pidan!" required>
                        </div>
                    </div>
                    <button type="submit" class="btn-primary" style="background:linear-gradient(135deg,#f59e0b,#d97706);">🎉 Otorgar Puntos Extra y Notificar</button>
                </form>
            </div>

            <!-- PANEL 2: SOLICITUDES DE REGISTRO EN FECHAS ANTERIORES -->
            <div class="admin-panel" style="margin-bottom:20px;background:#eff6ff;border:1px solid #bfdbfe;">
                <h3 style="color:#1e40af;">📅 Solicitudes de Registro Fuera de Fecha (${solicitudesFecha.length})</h3>
                <p style="color:#1e3a8a;font-size:13px;margin-bottom:12px;">Aprueba o rechaza peticiones de usuarios para registrar actividades en fechas distintas a hoy:</p>`;

        if (solicitudesFecha.length === 0) {
            html += `<p style="color:#64748b;font-size:13px;margin:0;">No hay solicitudes de fecha pendientes.</p>`;
        } else {
            solicitudesFecha.forEach(s => {
                html += `
                    <div class="user-item" style="background:#fff;border:1px solid #dbeafe;">
                        <div class="user-data" style="flex:1;flex-direction:column;align-items:flex-start;gap:4px;">
                            <div>
                                <strong>@${s.usuario}</strong> solicita registrar en <strong>📆 ${formatearFechaMostrar(s.fechaSolicitada)}</strong>
                                ${s.hijoId ? ` · 👤 ${Store.getNombreHijo(s.hijoId)}` : ""}
                                ${s.actividadId ? ` · 🎯 ${Store.getNombreActividad(s.actividadId)}` : ""}
                            </div>
                            <div style="font-size:13px;color:#334155;">💬 "${s.descripcion}"</div>
                            <div style="font-size:11px;color:#64748b;">Solicitado: ${(s.fechaSolicitud || "").replace("T", " ")}</div>
                        </div>
                        <div class="actions">
                            <button class="btn-approve" onclick="AppController.responderSolicitudFechaAdmin(${s.id}, 'aprobado')">✅ Aprobar Fecha</button>
                            <button class="btn-delete-user" onclick="AppController.responderSolicitudFechaAdmin(${s.id}, 'rechazado')">❌ Rechazar</button>
                        </div>
                    </div>`;
            });
        }
        html += `</div>

            <!-- PANEL 3: MENSAJE DE BIENVENIDA -->
            <div class="admin-panel" style="margin-bottom:20px;">
                <h3>📢 Mensaje de Bienvenida para Usuarios</h3>
                <p style="color:#6b7a8f;font-size:13px;margin-bottom:12px;">Escribe un aviso para mostrar a todos los usuarios al iniciar sesión:</p>
                
                <div class="form-group" style="margin-bottom:10px;">
                    <label style="font-size:13px;display:flex;align-items:center;gap:6px;">
                        <input type="checkbox" id="anuncioActivoInput" ${anuncio.activo ? "checked" : ""} style="width:auto;margin:0;">
                        <strong>Mostrar anuncio al iniciar sesión</strong>
                    </label>
                </div>
                <div class="form-group" style="margin-bottom:10px;">
                    <label>Título del Anuncio</label>
                    <input type="text" id="anuncioTituloInput" value="${this._escapeAttr(anuncio.titulo || "")}" placeholder="Ej: 📢 ¡Novedad en el sistema!">
                </div>
                <div class="form-group" style="margin-bottom:12px;">
                    <label>Mensaje del Anuncio</label>
                    <textarea id="anuncioMensajeInput" rows="3" placeholder="Mensaje que verán los usuarios...">${anuncio.mensaje || ""}</textarea>
                </div>
                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                    <button class="btn-primary" style="width:auto;padding:10px 20px;" onclick="AppController.guardarAnuncio(document.getElementById('anuncioActivoInput').checked, document.getElementById('anuncioTituloInput').value, document.getElementById('anuncioMensajeInput').value)">💾 Guardar Anuncio</button>
                    <button type="button" style="width:auto;padding:10px 20px;background:#e0e7ff;color:#3730a3;border:1px solid #c7d2fe;border-radius:12px;font-size:14px;font-weight:600;cursor:pointer;" onclick="View.mostrarModalAnuncio(true)">👁️ Previsualizar Anuncio</button>
                </div>
            </div>

            <!-- PANEL 4: NOMBRE, PUNTOS Y LÍMITE DIARIO POR ACTIVIDAD -->
            <div class="admin-panel">
                <h3>⚙️ Nombre, Puntos y Cantidad Máxima Diaria por Actividad</h3>
                <p style="color:#6b7a8f;font-size:13px;margin-bottom:14px;">Edita el nombre, los puntos por tarea y el máximo de registros permitidos por día (0 = sin límite diario):</p>
                <div class="puntos-grid">`;

        if (actividades.length === 0) {
            html += '<div class="empty-state"><p>No hay actividades registradas</p></div>';
        } else {
            actividades.forEach(a => {
                const pts = a.puntos || 0;
                const maxD = a.maxDiario || 0;
                const nombreEscapado = this._escapeAttr(a.nombre);
                html += `
                    <div class="punto-item" data-actividad-id="${a.id}" style="gap:12px;">
                        <div class="punto-info" style="flex:1;min-width:220px;">
                            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                                <span>🎯</span>
                                <input
                                    type="text"
                                    id="inputNombreAct_${a.id}"
                                    value="${nombreEscapado}"
                                    placeholder="Nombre de actividad"
                                    style="flex:1;padding:6px 10px;border-radius:10px;border:1px solid #cbd5e1;font-weight:600;font-size:14px;color:#1e293b;background:#fff;"
                                >
                            </div>
                            <div id="ptsDisplay_${a.id}" style="font-size:12px;color:#6b7a8f;padding-left:24px;">
                                Puntos: <strong>${pts} pts</strong> · Máx/día: <strong>${maxD > 0 ? maxD : "Sin límite"}</strong>
                            </div>
                        </div>
                        <div class="punto-input-group" style="flex-wrap:wrap;">
                            <label style="font-size:11px;color:#64748b;">Pts:</label>
                            <input
                                type="number"
                                id="inputPuntos_${a.id}"
                                value="${pts}"
                                min="0" max="1000"
                                inputmode="numeric"
                                title="Puntos por actividad"
                            >
                            <label style="font-size:11px;color:#64748b;">Máx/día:</label>
                            <input
                                type="number"
                                id="inputMaxDiario_${a.id}"
                                value="${maxD}"
                                min="0" max="50"
                                inputmode="numeric"
                                title="Cantidad máxima diaria (0 = sin límite)"
                            >
                            <button type="button" class="btn-primary" style="width:auto;padding:6px 14px;font-size:13px;"
                                onclick="(function(){
                                    var elNom = document.getElementById('inputNombreAct_${a.id}');
                                    var elPts = document.getElementById('inputPuntos_${a.id}');
                                    var elMax = document.getElementById('inputMaxDiario_${a.id}');
                                    if(elNom) elNom.blur();
                                    if(elPts) elPts.blur();
                                    if(elMax) elMax.blur();
                                    AppController.guardarPuntosActividad(${a.id}, elPts ? elPts.value : 0, elMax ? elMax.value : 0, elNom ? elNom.value : undefined);
                                })()">💾 Guardar</button>
                        </div>
                    </div>`;
            });
        }

        html += `
                </div>
                <div style="margin-top:18px;padding-top:16px;border-top:2px dashed #e2e8f0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                    <p style="margin:0;font-size:12px;color:#6b7a8f;">💡 Guarda todos los nombres, puntos y límites diarios en una sola acción</p>
                    <button
                        type="button"
                        id="btnGuardarTodosPuntos"
                        onclick="AppController.guardarTodosPuntos()"
                        style="display:flex;align-items:center;gap:8px;padding:12px 24px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;border:none;border-radius:12px;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 15px rgba(99,102,241,0.4);">
                        💾 Guardar Todos los Puntos y Límites
                    </button>
                </div>
            </div>

            <!-- PANEL 5: AUDITORÍA -->
            <div class="admin-panel" style="margin-top:20px;">
                <h3>📜 Historial de Auditoría</h3>
                <div class="audit-list">`;

        const logs = Store.data.auditLog || [];
        if (logs.length === 0) {
            html += `<div class="empty-state"><p style="font-size:13px;color:#8a9aa8;">Sin modificaciones registradas aún</p></div>`;
        } else {
            logs.forEach(log => {
                const fechaFmt = log.fechaHora ? log.fechaHora.replace("T", " ") : "Fecha desconocida";
                let detalle = "";
                if (log.tipo === "bono_extra") {
                    detalle = `🎁 Bono Extra +${log.puntosExtra} pts para <strong>${log.hijoNombre}</strong> (${log.motivo})`;
                } else if (log.tipo === "anulacion_actividad") {
                    detalle = `🚫 Actividad anulada (#${log.registroId}): ${log.motivo}`;
                } else {
                    const cambioNombreTxt = log.nombreAnterior && log.nombreNuevo && log.nombreAnterior !== log.nombreNuevo
                        ? ` (antes: <em>${log.nombreAnterior}</em>)`
                        : "";
                    detalle = `🎯 <strong>${log.actividadNombre || "Actividad"}</strong>${cambioNombreTxt}: ${log.puntosAnteriores} ➔ ${log.puntosNuevos} pts · Máx/día: ${log.maxDiarioAnterior ?? 0} ➔ ${log.maxDiarioNuevo ?? 0}`;
                }

                html += `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;margin-bottom:8px;flex-wrap:wrap;gap:8px;font-size:13px;">
                        <div>${detalle}</div>
                        <div style="color:#64748b;font-size:12px;display:flex;gap:12px;">
                            <span>👤 <strong>${log.usuario}</strong></span>
                            <span>🕒 ${fechaFmt}</span>
                        </div>
                    </div>`;
            });
        }

        html += `</div></div>`;
        container.innerHTML = html;
    },

    // ---------- Ranking ----------
    renderRanking(filtro = "general", desde = null, hasta = null) {
        const containerPodio = document.getElementById("rankingPodio");
        const containerLista = document.getElementById("rankingLista");
        const containerChart = document.getElementById("rankingChart");
        if (!containerPodio || !containerLista) return;

        const ranking = Store.getRanking(filtro, desde, hasta);

        if (ranking.length === 0) {
            containerPodio.innerHTML = "";
            containerLista.innerHTML = `<div class="empty-state"><span class="emoji">🏆</span><p>No hay hijos registrados para mostrar ranking</p></div>`;
            if (containerChart) containerChart.innerHTML = "";
            return;
        }

        const avatarColors = ["#f59e0b", "#94a3b8", "#cd7c3f"];
        const podiumIcons  = ["🥇", "🥈", "🥉"];
        const podiumLabels = ["1°", "2°", "3°"];

        let podioHtml = `<div class="podium">`;
        const orden = [ranking[1], ranking[0], ranking[2]];
        const clases = ["place-2", "place-1", "place-3"];
        const posiciones = [1, 0, 2];

        orden.forEach((item, i) => {
            if (!item) return;
            const pos = posiciones[i];
            const iniciales = item.nombre.split(" ").map(p => p[0]).join("").toUpperCase().slice(0, 2);
            podioHtml += `
                <div class="podium-place ${clases[i]}">
                    <div class="podium-medal">${podiumIcons[pos]}</div>
                    <div class="avatar" style="background:${avatarColors[pos]};color:#fff;font-weight:800;font-size:18px;border-radius:50%;width:52px;height:52px;display:flex;align-items:center;justify-content:center;margin:0 auto 6px;">${iniciales}</div>
                    <div class="name">${item.nombre}</div>
                    <div class="points">⭐ ${item.puntos} pts</div>
                    <div class="bar">${podiumLabels[pos]}</div>
                </div>`;
        });
        podioHtml += `</div>`;
        containerPodio.innerHTML = podioHtml;

        const maxPuntos = ranking[0] && ranking[0].puntos > 0 ? ranking[0].puntos : 1;

        let listHtml = `
            <div class="admin-panel">
                <h3>🏆 Lista Completa de Posiciones</h3>
                <div class="ranking-rows">`;

        ranking.forEach((item, index) => {
            const pct = Math.round((item.puntos / maxPuntos) * 100);
            const medallasHtml = item.insignias.map(ins =>
                `<span class="badge-medalla" title="${ins.nombre}: ${ins.desc}">${ins.icono} ${ins.nombre}</span>`
            ).join(" ");

            let posIcon, posStyle;
            if (index === 0)      { posIcon = "🥇"; posStyle = "background:#fef9c3;border:2px solid #fbbf24;"; }
            else if (index === 1) { posIcon = "🥈"; posStyle = "background:#f8fafc;border:2px solid #94a3b8;"; }
            else if (index === 2) { posIcon = "🥉"; posStyle = "background:#fdf6ee;border:2px solid #cd7c3f;"; }
            else                  { posIcon = `#${index + 1}`; posStyle = "background:#fff;"; }

            const barColor = index === 0 ? "linear-gradient(90deg,#f59e0b,#fbbf24)"
                           : index === 1 ? "linear-gradient(90deg,#64748b,#94a3b8)"
                           : index === 2 ? "linear-gradient(90deg,#cd7c3f,#e4a06a)"
                           : "linear-gradient(90deg,#4a6cf7,#7c5cfc)";

            const iniciales = item.nombre.split(" ").map(p => p[0]).join("").toUpperCase().slice(0, 2);

            listHtml += `
                <div class="ranking-row-item" style="${posStyle};padding:14px;border-radius:16px;margin-bottom:12px;box-shadow:0 2px 8px rgba(0,0,0,0.03);">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;">
                        <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;">
                            <span style="font-size:${index < 3 ? "24px" : "16px"};font-weight:800;min-width:28px;text-align:center;flex-shrink:0;">${posIcon}</span>
                            <div style="width:40px;height:40px;border-radius:50%;background:${avatarColors[Math.min(index, 2)] || "#4a6cf7"};color:#fff;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${iniciales}</div>
                            <div style="flex:1;min-width:0;overflow:hidden;">
                                <div style="font-weight:800;font-size:16px;color:#1e293b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.nombre}</div>
                                <div style="font-size:12px;color:#64748b;font-weight:500;margin-top:2px;">📋 ${item.totalActividades} act. · 💰 ${item.puntosDisponibles} pts disp.</div>
                            </div>
                        </div>
                        <div style="text-align:right;flex-shrink:0;">
                            <span style="font-size:15px;font-weight:800;color:#4a6cf7;white-space:nowrap;background:#eff6ff;padding:4px 10px;border-radius:12px;display:inline-block;">⭐ ${item.puntos} pts</span>
                        </div>
                    </div>
                    <div class="progress-bar-bg" style="margin-top:10px;">
                        <div class="progress-bar-fill" style="width:${pct}%;background:${barColor};"></div>
                    </div>
                    ${item.insignias.length > 0 ? `<div class="row-badges" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;">${medallasHtml}</div>` : ""}
                </div>`;
        });
        listHtml += `</div></div>`;
        containerLista.innerHTML = listHtml;
    },

    renderHistorialCanjes(filtroEstado = "todos", filtroHijo = "todos", targetId = null, textoBusqueda = "") {
        const containers = targetId
            ? [document.getElementById(targetId)]
            : [document.getElementById("historialCanjesContainer"), document.getElementById("historialCanjesTiendaContainer")];
        const validContainers = containers.filter(Boolean);
        if (validContainers.length === 0) return;

        const canjes = Store.data.canjes || [];
        const hijos = Store.data.hijos || [];
        const query = (textoBusqueda || "").toLowerCase().trim();

        const lista = canjes.filter(c => {
            const porEstado = filtroEstado === "todos" || c.estado === filtroEstado;
            const porHijo = filtroHijo === "todos" || String(c.hijoId) === String(filtroHijo);
            let porTexto = true;
            if (query) {
                const nombrePremio = (c.nombreRecompensa || "").toLowerCase();
                const usuario = (c.usuario || "").toLowerCase();
                porTexto = nombrePremio.includes(query) || usuario.includes(query);
            }
            return porEstado && porHijo && porTexto;
        }).sort((a, b) => {
            const timeA = a.fechaHora ? new Date(a.fechaHora).getTime() : (a.id || 0);
            const timeB = b.fechaHora ? new Date(b.fechaHora).getTime() : (b.id || 0);
            return timeB - timeA;
        });

        const estadoBadge = {
            pendiente: `<span style="background:#fef9c3;color:#b45309;border:1px solid #fcd34d;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:700;white-space:nowrap;">⏳ Pendiente</span>`,
            aprobado: `<span style="background:#dcfce7;color:#15803d;border:1px solid #86efac;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:700;white-space:nowrap;">✅ Aprobado</span>`,
            rechazado: `<span style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:700;white-space:nowrap;">❌ Rechazado</span>`,
            contrapropuesta: `<span style="background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:700;white-space:nowrap;">🔄 Contrapropuesta</span>`,
        };

        const hijoOptions = hijos.map(h =>
            `<option value="${h.id}" ${String(filtroHijo) === String(h.id) ? "selected" : ""}>${h.nombre}</option>`
        ).join("");

        let html = `
            <div class="admin-panel" style="margin-top:24px;">
                <h3>📜 Tabla de Solicitudes de Recompensas</h3>
                <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;align-items:flex-end;">
                    <div class="form-group" style="margin:0;min-width:140px;flex:1;">
                        <label style="font-size:12px;">Estado</label>
                        <select id="histFiltroEstado" style="padding:8px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;background:#fff;" onchange="View.renderHistorialCanjes(this.value, document.getElementById('histFiltroHijo').value, null, document.getElementById('histFiltroBusqueda').value)">
                            <option value="todos" ${filtroEstado === "todos" ? "selected" : ""}>📋 Todos</option>
                            <option value="aprobado" ${filtroEstado === "aprobado" ? "selected" : ""}>✅ Aprobados</option>
                            <option value="rechazado" ${filtroEstado === "rechazado" ? "selected" : ""}>❌ Rechazados</option>
                            <option value="contrapropuesta" ${filtroEstado === "contrapropuesta" ? "selected" : ""}>🔄 Contrapropuesta</option>
                            <option value="pendiente" ${filtroEstado === "pendiente" ? "selected" : ""}>⏳ Pendientes</option>
                        </select>
                    </div>
                    <div class="form-group" style="margin:0;min-width:140px;flex:1;">
                        <label style="font-size:12px;">Hijo Beneficiario</label>
                        <select id="histFiltroHijo" style="padding:8px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;background:#fff;" onchange="View.renderHistorialCanjes(document.getElementById('histFiltroEstado').value, this.value, null, document.getElementById('histFiltroBusqueda').value)">
                            <option value="todos" ${filtroHijo === "todos" ? "selected" : ""}>👨‍👧 Todos</option>
                            ${hijoOptions}
                        </select>
                    </div>
                    <div class="form-group" style="margin:0;min-width:180px;flex:2;">
                        <label style="font-size:12px;">🔍 Buscar Premio o Usuario</label>
                        <input type="text" id="histFiltroBusqueda" value="${this._escapeAttr(query)}" placeholder="Ej: Helado, admin..." style="padding:8px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;background:#fff;" oninput="View.renderHistorialCanjes(document.getElementById('histFiltroEstado').value, document.getElementById('histFiltroHijo').value, null, this.value)">
                    </div>
                    <div style="margin-left:auto;font-size:13px;color:#64748b;padding-bottom:8px;">
                        Mostrando <strong>${lista.length}</strong> solicitud${lista.length !== 1 ? "es" : ""}
                    </div>
                </div>`;

        if (lista.length === 0) {
            html += `<div style="text-align:center;padding:36px;color:#94a3b8;font-size:14px;">📭 No hay solicitudes registradas con estos filtros.</div>`;
        } else {
            html += `
            <div class="tabla-scroll-container" style="width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:10px;">
                <table class="tabla-reporte" style="min-width:700px;">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>🎁 Premio / Recompensa</th>
                            <th>👤 Hijo</th>
                            <th>⭐ Puntos</th>
                            <th>👤 Solicitado por</th>
                            <th>📅 Fecha y Hora</th>
                            <th>📌 Estado</th>
                            <th>💬 Detalle / Nota Admin</th>
                        </tr>
                    </thead>
                    <tbody>`;
            lista.forEach((c, idx) => {
                const esPremioEspecial = c.esEspecial || c.recompensaId === "especial";
                const pts = c.puntosContrapropuesta || c.puntosPropuestos || c.puntos;
                const rowBg = c.estado === "aprobado" ? "#f0fdf4"
                            : c.estado === "rechazado" ? "#fff1f2"
                            : c.estado === "contrapropuesta" ? "#f0f9ff"
                            : "#fffbeb";
                const nombreLimpio = (c.nombreRecompensa || "Premio Especial").trim();

                html += `
                    <tr style="background:${rowBg};">
                        <td><strong>${idx + 1}</strong></td>
                        <td>
                            <span style="font-weight:700;color:#1e293b;display:inline-flex;align-items:center;gap:4px;">
                                ${esPremioEspecial ? '<span style="background:#e0f2fe;color:#0369a1;border:1px solid #bae6fd;padding:2px 6px;border-radius:8px;font-size:10px;font-weight:700;">✨ Especial</span>' : ""}
                                ${nombreLimpio}
                            </span>
                        </td>
                        <td><span class="badge-hijo">👤 ${Store.getNombreHijo(c.hijoId)}</span></td>
                        <td><span class="badge-puntos">⭐ ${pts} pts</span></td>
                        <td><span class="usuario-cell">@${c.usuario || "usuario"}</span></td>
                        <td><span class="fecha-hora-cell">${(c.fechaHora || "").replace("T", " ").slice(0, 16)}</span></td>
                        <td>${estadoBadge[c.estado] || estadoBadge.pendiente}</td>
                        <td style="font-size:12px;color:#475569;">
                            ${c.notaContrapropuesta ? `💬 <em>"${c.notaContrapropuesta}"</em>` : (c.puntosPropuestos ? `Sugeridos: ${c.puntosPropuestos} pts` : "-")}
                        </td>
                    </tr>`;
            });
            html += `</tbody></table></div>`;
        }
        html += `</div>`;

        validContainers.forEach(el => { el.innerHTML = html; });
    },

    renderRecompensas() {
        const user = Auth.getCurrentUser();
        const statusBox = document.getElementById("recompensasHijoStatus");
        const listaBox = document.getElementById("listaRecompensas");
        const pendientesBox = document.getElementById("listaCanjesPendientes");
        if (!listaBox) return;

        const hijos = Store.data.hijos || [];
        const recompensas = Store.data.recompensas || [];
        const canjes = Store.data.canjes || [];

        if (hijos.length > 0) {
            let statusHtml = `<div class="saldo-card"><h4>💰 Saldo de Puntos Disponibles para Canjear (descuenta aprobados y pendientes):</h4><div class="saldo-grid">`;
            hijos.forEach(h => {
                const disp = Store.getPuntosDisponiblesHijo(h.id);
                const totalG = Store.getPuntosGanadosHijo(h.id);
                const extraG = Store.getPuntosExtraHijo(h.id);
                statusHtml += `
                    <div class="saldo-item">
                        <span class="hijo-n">👤 ${h.nombre}:</span>
                        <span class="hijo-p">⭐ <strong>${disp} pts disp.</strong> <small>(Total: ${totalG}${extraG > 0 ? ` · Bonos: +${extraG}` : ""})</small></span>
                    </div>`;
            });
            statusHtml += `</div></div>`;
            statusBox.innerHTML = statusHtml;
        } else {
            statusBox.innerHTML = "";
        }

        const contrapropuestas = canjes.filter(c => c.estado === "contrapropuesta" && user && c.usuario === user.username);
        if (contrapropuestas.length > 0 && statusBox) {
            let cpHtml = `<div style="margin-top:14px;"><h4 style="color:#d97706;margin-bottom:8px;">🔄 Contrapropuestas Pendientes de Tu Respuesta:</h4>`;
            contrapropuestas.forEach(c => {
                const ganados = Store.getPuntosGanadosHijo(c.hijoId);
                const otrosComprometidos = canjes
                    .filter(item => item.hijoId == c.hijoId && item.id != c.id && ["aprobado", "pendiente", "contrapropuesta"].includes(item.estado))
                    .reduce((sum, item) => sum + (parseInt(item.puntosContrapropuesta || item.puntos, 10) || 0), 0);
                const disp = Math.max(0, ganados - otrosComprometidos);
                const ptsReq = parseInt(c.puntosContrapropuesta || c.puntos, 10) || 0;
                const alcanzo = disp >= ptsReq;

                cpHtml += `
                    <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:12px;margin-bottom:10px;">
                        <div style="font-weight:700;color:#92400e;font-size:14px;">🔄 ${c.nombreRecompensa}</div>
                        <div style="color:#78350f;font-size:13px;margin-top:2px;">
                            Para: 👤 <strong>${Store.getNombreHijo(c.hijoId)}</strong> (Puntos disp.: ⭐ ${disp} pts)
                        </div>
                        <div style="font-size:13px;color:#92400e;margin-top:4px;">
                            Propuestos: <s>${c.puntosPropuestos || c.puntos} pts</s> ➔ <strong>Propuesta Admin: ⭐ ${ptsReq} pts</strong>
                        </div>
                        ${c.notaContrapropuesta ? `<div style="font-size:12px;color:#b45309;margin-top:4px;font-style:italic;">💬 "${c.notaContrapropuesta}"</div>` : ""}
                        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
                            <button class="btn-primary" style="padding:6px 14px;font-size:12px;background:#16a34a;" ${!alcanzo ? "disabled" : ""} onclick="AppController.responderContrapropuestaUsuario(${c.id}, true)">
                                ✅ Aceptar (${ptsReq} pts) ${!alcanzo ? " - Puntos insuficientes" : ""}
                            </button>
                            <button class="btn-secondary" style="padding:6px 14px;font-size:12px;background:#ef4444;color:#fff;border:none;" onclick="AppController.responderContrapropuestaUsuario(${c.id}, false)">❌ Rechazar</button>
                        </div>
                    </div>`;
            });
            cpHtml += `</div>`;
            statusBox.innerHTML += cpHtml;
        }

        const esAdminUser = user && (user.role === "admin" || user.username === "admin");
        const adminCanjesBox = document.getElementById("adminCanjesPendientes");
        if (adminCanjesBox) adminCanjesBox.style.display = esAdminUser ? "block" : "none";

        if (esAdminUser && pendientesBox) {
            const pendientes = canjes.filter(c => c.estado === "pendiente");
            if (pendientes.length === 0) {
                pendientesBox.innerHTML = `<p style="color:#6b7a8f;font-size:13px;margin:0;">No hay solicitudes pendientes por revisar.</p>`;
            } else {
                let pth = "";
                pendientes.forEach(c => {
                    const esPremioEspecial = c.esEspecial || c.recompensaId === "especial";
                    const badgeEspecial = esPremioEspecial ? `<span style="background:#e0f2fe;color:#0369a1;border:1px solid #bae6fd;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:700;margin-left:6px;">✨ Especial</span>` : "";
                    const ptsTxt = c.puntosPropuestos ? `⭐ ${c.puntosPropuestos} pts (Sugeridos)` : `⭐ ${c.puntos} pts`;

                    pth += `
                        <div class="user-item" style="padding:12px;margin-bottom:10px;${esPremioEspecial ? "background:#f0fdf4;border:1px solid #bbf7d0;" : ""}">
                            <div class="user-data" style="flex:1;">
                                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                                    <span class="name" style="font-size:14px;color:#1e293b;">👤 ${Store.getNombreHijo(c.hijoId)}</span>
                                    ${badgeEspecial}
                                </div>
                                <div style="font-size:13px;color:#334155;margin-top:3px;">
                                    Solicita: <strong>${c.nombreRecompensa}</strong> (${ptsTxt})
                                </div>
                                <div style="font-size:12px;color:#64748b;margin-top:2px;">
                                    Enviado por: <strong>@${c.usuario || "usuario"}</strong> · <small>${c.fechaHora || ""}</small>
                                </div>
                            </div>
                            <div class="actions">
                                <button class="btn-approve" style="padding:6px 12px;font-size:12px;" onclick="AppController.responderCanje(${c.id}, 'aprobado')">✅ Aprobar</button>
                                <button class="btn-block" style="background:#f59e0b;color:#fff;padding:6px 12px;font-size:12px;" onclick="AppController.contraproponerCanjeAdmin(${c.id})">🔄 Contrapropuesta</button>
                                <button class="btn-delete-user" style="padding:6px 12px;font-size:12px;" onclick="AppController.responderCanje(${c.id}, 'rechazado')">❌ Rechazar</button>
                            </div>
                        </div>`;
                });
                pendientesBox.innerHTML = pth;
            }
        }

        if (recompensas.length === 0) {
            listaBox.innerHTML = `<div class="empty-state"><span class="emoji">🎁</span><p>No hay recompensas disponibles aún</p></div>`;
            this.renderHistorialCanjes("todos", "todos", "historialCanjesTiendaContainer");
            return;
        }

        let html = `<div class="recompensas-grid-container">`;
        recompensas.forEach(rec => {
            const esActiva = rec.activa !== false;
            let selectHijoOptions = `<option value="">Seleccionar hijo para canjear...</option>`;
            hijos.forEach(h => {
                const disp = Store.getPuntosDisponiblesHijo(h.id);
                const alcanzo = disp >= rec.puntos;
                selectHijoOptions += `<option value="${h.id}" ${(!alcanzo || !esActiva) ? "disabled" : ""}>👤 ${h.nombre} (${disp} pts disp.) ${!alcanzo ? "- Puntos insuficientes" : ""}</option>`;
            });

            html += `
                <div class="recompensa-card" style="${!esActiva ? "opacity:0.8;background:#f8fafc;border:2px dashed #cbd5e1;" : ""}">
                    <div style="display:flex;justify-content:space-between;align-items:center;width:100%;margin-bottom:8px;">
                        <span class="rec-icon" style="margin:0;">${rec.icono || "🎁"}</span>
                        <span style="font-size:11px;padding:2px 8px;border-radius:12px;font-weight:700;background:${esActiva ? "#dcfce7" : "#fee2e2"};color:${esActiva ? "#16a34a" : "#dc2626"};">
                            ${esActiva ? "🟢 Habilitado" : "🔴 Deshabilitado"}
                        </span>
                    </div>

                    <div id="viewRec_${rec.id}">
                        <div class="rec-title">${rec.nombre}</div>
                        <div class="rec-cost">⭐ ${rec.puntos} Puntos</div>
                    </div>

                    ${esAdminUser ? `
                    <div id="editRec_${rec.id}" style="display:none;width:100%;margin-bottom:10px;text-align:left;">
                        <div style="margin-bottom:6px;">
                            <label style="font-size:11px;color:#64748b;font-weight:600;">Nombre del Premio:</label>
                            <input type="text" id="inputEditNombreRec_${rec.id}" value="${this._escapeAttr(rec.nombre)}" style="width:100%;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;">
                        </div>
                        <div style="margin-bottom:8px;">
                            <label style="font-size:11px;color:#64748b;font-weight:600;">Puntos Costo:</label>
                            <input type="number" id="inputEditPuntosRec_${rec.id}" value="${rec.puntos}" min="1" style="width:100%;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;">
                        </div>
                        <div style="display:flex;gap:6px;">
                            <button type="button" class="btn-primary" style="padding:6px 12px;font-size:12px;flex:1;" onclick="(function(){
                                var n = document.getElementById('inputEditNombreRec_${rec.id}').value;
                                var p = document.getElementById('inputEditPuntosRec_${rec.id}').value;
                                AppController.guardarEdicionRecompensa(${rec.id}, n, p);
                            })()">💾 Guardar</button>
                            <button type="button" class="btn-secondary" style="padding:6px 12px;font-size:12px;" onclick="document.getElementById('editRec_${rec.id}').style.display='none'; document.getElementById('viewRec_${rec.id}').style.display='block';">Cancelar</button>
                        </div>
                    </div>
                    ` : ""}

                    <div class="rec-action" style="width:100%;">
                        ${esActiva ? `
                            <select id="selectCanjeHijo_${rec.id}" class="select-canje-hijo">
                                ${selectHijoOptions}
                            </select>
                            <button class="btn-primary" style="margin-top:8px;padding:8px;" onclick="AppController.solicitarCanje(${rec.id}, document.getElementById('selectCanjeHijo_${rec.id}').value)">🎁 Solicitar Canje</button>
                        ` : `
                            <div style="font-size:12px;color:#94a3b8;font-style:italic;margin-top:8px;text-align:center;">⚠️ Premio deshabilitado temporalmente</div>
                        `}

                        ${esAdminUser ? `
                            <div style="display:flex;gap:4px;margin-top:8px;flex-wrap:wrap;">
                                <button type="button" style="flex:1;background:#6366f1;color:#fff;border:none;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;" onclick="document.getElementById('viewRec_${rec.id}').style.display='none'; document.getElementById('editRec_${rec.id}').style.display='block';">✏️ Editar</button>
                                <button type="button" style="flex:1;background:${esActiva ? "#f59e0b" : "#10b981"};color:#fff;border:none;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;" onclick="AppController.toggleEstadoRecompensa(${rec.id})">${esActiva ? "🚫 Deshabilitar" : "✅ Habilitar"}</button>
                                <button type="button" class="btn-delete-reg" style="flex:1;padding:6px 8px;font-size:11px;" onclick="AppController.eliminarRecompensa(${rec.id})">🗑️ Eliminar</button>
                            </div>
                        ` : ""}
                    </div>
                </div>`;
        });
        html += `</div>`;
        listaBox.innerHTML = html;
        this.renderHistorialCanjes("todos", "todos", "historialCanjesTiendaContainer");
    },

    // ---------- Reportes ----------
    generarTabla(lista, titulo, mostrarUsuario = false) {
        if (!lista || lista.length === 0) return `<div class="empty-state"><span class="emoji">📭</span><p>No hay actividades registradas</p></div>`;

        const listaOrdenada = Store.ordenarPorFechaReciente(lista);
        const user = Auth.getCurrentUser();
        const isAdmin = user && (user.role === "admin" || user.username === "admin");

        let html = `
            <div class="reporte-titulo">
                <span>${titulo}</span>
                <span class="fecha-info">📊 ${listaOrdenada.length} registros</span>
            </div>
            <div class="tabla-scroll-container" style="width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;">
                <table class="tabla-reporte">
                    <thead><tr>
                        <th>#</th><th>👤 Hijo</th><th>🎯 Actividad</th><th>⭐ Puntos</th>
                        <th>📝 Descripción</th><th>📅 Fecha / Hora</th>
                        ${mostrarUsuario ? "<th>👤 Usuario</th>" : ""}
                        <th class="col-acciones">Acciones</th>
                    </tr></thead>
                    <tbody>`;

        listaOrdenada.forEach((r, i) => {
            const fh = formatearFechaHoraMostrar(r.fechaHora || r.fecha || "");
            const pts = Store.getPuntosActividad(r.actividadId);
            const isOwner = user && r.usuario === user.username;
            const canModify = isAdmin || isOwner;
            const esAnulado = r.estado === "anulado";
            const esDuplicado = r.esPosibleDuplicado;

            let badgesEstado = "";
            if (esAnulado) {
                badgesEstado = `<br><span style="font-size:10px;padding:2px 6px;border-radius:8px;background:#fee2e2;color:#dc2626;font-weight:700;">🚫 Anulado (${r.motivoAnulacion || "Irregularidad"})</span>`;
            } else if (esDuplicado) {
                badgesEstado = `<br><span style="font-size:10px;padding:2px 6px;border-radius:8px;background:#fef3c7;color:#d97706;font-weight:700;">⚠️ Registro repetido en el día</span>`;
            }

            html += `
                <tr style="${esAnulado ? "opacity:0.65;background:#fff5f5;text-decoration:line-through;" : ""}">
                    <td>${i + 1}</td>
                    <td><span class="badge-hijo">${Store.getNombreHijo(r.hijoId)}</span></td>
                    <td>
                        <span class="badge-actividad">${Store.getNombreActividad(r.actividadId)}</span>
                        ${badgesEstado}
                    </td>
                    <td><span class="badge-puntos">${esAnulado ? "0 pts" : "+" + pts + " pts"}</span></td>
                    <td class="descripcion-cell">${r.descripcion || "Sin descripción"}</td>
                    <td class="fecha-hora-cell">
                        <span class="fecha">${fh.fecha}</span>
                        <span class="hora">🕐 ${fh.hora || "--:--"}</span>
                    </td>
                    ${mostrarUsuario ? `<td class="usuario-cell">${r.usuario || "admin"}</td>` : ""}
                    <td class="col-acciones" style="white-space:nowrap;">
                        ${isAdmin && !esAnulado ? `
                            <button style="background:#ef4444;color:#fff;border:none;padding:4px 8px;border-radius:6px;font-size:11px;cursor:pointer;margin-right:2px;" onclick="AppController.anularRegistroAdmin(${r.id})" title="Anular actividad y restar puntos">🚫 Anular</button>
                        ` : ""}
                        ${canModify && !esAnulado ? `
                            <button class="btn-edit" onclick="AppController.abrirModalEditar(${r.id})" title="Editar">✏️</button>
                            <button class="btn-delete-reg" onclick="AppController.eliminarRegistro(${r.id})" title="Eliminar">🗑️</button>
                        ` : ""}
                    </td>
                </tr>`;
        });
        html += `</tbody></table></div>`;
        return html;
    },

    renderReporteDiario() {
        const lista = Store.registrosDeHoy();
        document.getElementById("diarioCount").textContent = lista.length;
        document.getElementById("diarioLista").innerHTML = this.generarTabla(lista, `📅 Reporte Diario - ${formatearFechaTexto(getFechaLocal())}`);
    },

    renderReporteRango(desde, hasta) {
        const container = document.getElementById("rangoLista");
        if (!desde || !hasta) { container.innerHTML = `<div class="empty-state"><p>📅 Selecciona ambas fechas</p></div>`; return; }
        const lista = Store.registrosEnRango(desde, hasta);
        container.innerHTML = lista.length === 0
            ? `<div class="empty-state"><span class="emoji">📭</span><p>No hay registros en este rango</p></div>`
            : this.generarTabla(lista, `📆 Reporte por Rango (${formatearFechaTexto(desde)} - ${formatearFechaTexto(hasta)})`);
    },

    renderReporteHijo(hijoId) {
        const container = document.getElementById("hijoLista");
        if (!hijoId) { container.innerHTML = `<div class="empty-state"><p>👤 Selecciona un hijo</p></div>`; return; }
        const lista = Store.registrosDeHijo(hijoId);
        container.innerHTML = lista.length === 0
            ? `<div class="empty-state"><span class="emoji">📭</span><p>Este hijo no tiene actividades</p></div>`
            : this.generarTabla(lista, `👤 Reporte de ${Store.getNombreHijo(parseInt(hijoId, 10))}`);
    },

    renderReporteCompleto() {
        const lista = Store.registrosTodos();
        document.getElementById("completoCount").textContent = lista.length;
        document.getElementById("completoLista").innerHTML = this.generarTabla(lista, "📊 Reporte Completo - Todos los registros", true);
    },

    // ---------- Denuncias ----------
    renderModuloDenuncias() {
        this.actualizarSelectRegistrosDenuncia();

        const user = Auth.getCurrentUser();
        const usernameLower = user ? (user.username || "").toLowerCase() : "";
        const esAdminUser = user && (user.role === "admin" || usernameLower === "admin" || Store.isAdmin());
        const adminBox = document.getElementById("adminBuzonDenuncias");
        const listEl = document.getElementById("listaDenunciasAdmin");

        if (adminBox) adminBox.style.display = "block";
        if (listEl) {
            const denuncias = Store.data.denuncias || [];
            const listaMostrar = esAdminUser
                ? [...denuncias].sort((a, b) => b.id - a.id)
                : denuncias.filter(d => (d.usuarioReporta || "").toLowerCase() === usernameLower).sort((a, b) => b.id - a.id);

            if (listaMostrar.length === 0) {
                listEl.innerHTML = `<p style="color:#6b7a8f;font-size:13px;margin:0;padding:14px;background:#fff;border-radius:10px;border:1px dashed #cbd5e1;text-align:center;">
                    ${esAdminUser ? "🎉 No hay observaciones o denuncias en el sistema." : "📭 No has registrado observaciones aún."}
                </p>`;
            } else {
                let html = "";
                listaMostrar.forEach(d => {
                    const reg = (Store.data.registros || []).find(r => r.id == d.registroId);
                    const regText = reg ? `👤 ${Store.getNombreHijo(reg.hijoId)} - 🎯 ${Store.getNombreActividad(reg.actividadId)} (${reg.fechaHora || reg.fecha || ""})` : `Registro #${d.registroId}`;
                    const yaAnulado = reg && reg.estado === "anulado";
                    const estadoBadge = d.atendida
                        ? `<span style="background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:8px;font-size:11px;font-weight:700;">✅ Atendida</span>`
                        : `<span style="background:#fef9c3;color:#b45309;padding:2px 8px;border-radius:8px;font-size:11px;font-weight:700;">⏳ Pendiente</span>`;

                    html += `
                        <div class="user-item" style="background:#fff;border:1px solid #fef08a;border-radius:12px;padding:14px;margin-bottom:10px;">
                            <div class="user-data" style="flex:1;">
                                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                                    <div style="font-weight:700;color:#92400e;font-size:14px;">🚨 Observación de @${d.usuarioReporta}</div>
                                    <div>${estadoBadge}</div>
                                </div>
                                <div style="font-size:12px;color:#6b7a8f;">Fecha reportada: ${(d.fechaHora || "").replace("T", " ").slice(0, 16)}</div>
                                <div style="font-size:13px;color:#78350f;margin-top:4px;font-style:italic;background:#fffbeb;padding:8px;border-radius:8px;border:1px solid #fde68a;">💬 "${d.detalle}"</div>
                                <div style="font-size:12px;color:#b45309;margin-top:6px;font-weight:600;">
                                    📌 Registro Asociado: ${regText} ${yaAnulado ? ' <span style="color:#dc2626;font-weight:700;">(Ya anulado)</span>' : ""}
                                </div>
                            </div>
                            ${esAdminUser ? `
                            <div class="actions" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
                                ${!yaAnulado ? `
                                    <button type="button" class="btn-delete-user" style="padding:6px 12px;font-size:12px;" onclick="AppController.atenderDenunciaAdmin(${d.id}, true)">🚫 Anular Actividad</button>
                                ` : ""}
                                ${!d.atendida ? `
                                    <button type="button" class="btn-primary" style="padding:6px 12px;font-size:12px;background:#16a34a;" onclick="AppController.atenderDenunciaAdmin(${d.id}, false)">✅ Marcar Atendida</button>
                                ` : ""}
                            </div>
                            ` : ""}
                        </div>`;
                });
                listEl.innerHTML = html;
            }
        }
    },

    // ---------- Estadísticas ----------
    toggleFechasPersonalizadasEstadisticas() {
        const val = document.getElementById("selectFiltroFechaEstadisticas").value;
        const box = document.getElementById("boxFechasPersonalizadasEst");
        if (box) box.style.display = val === "rango" ? "flex" : "none";
    },

    renderEstadisticas() {
        const filtroFecha = document.getElementById("selectFiltroFechaEstadisticas") ? document.getElementById("selectFiltroFechaEstadisticas").value : "semana";
        const fechaInicio = document.getElementById("fechaInicioEstadisticas") ? document.getElementById("fechaInicioEstadisticas").value : null;
        const fechaFin = document.getElementById("fechaFinEstadisticas") ? document.getElementById("fechaFinEstadisticas").value : null;
        const hijoId = document.getElementById("selectHijoEstadisticas") ? document.getElementById("selectHijoEstadisticas").value : null;

        const stats = Store.getEstadisticasActividades({ filtroFecha, fechaInicio, fechaFin, hijoId });

        const boxResumen = document.getElementById("estadisticasResumen");
        const boxTop = document.getElementById("topActividadesContainer");
        const boxDesglose = document.getElementById("desgloseHijoContainer");

        if (boxResumen) {
            boxResumen.innerHTML = `
                <div class="saldo-card" style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border:1px solid #bfdbfe;">
                    <h4 style="color:#1e40af;margin-bottom:12px;">📊 Resumen del Periodo:</h4>
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;">
                        <div style="background:#fff;padding:12px;border-radius:12px;text-align:center;">
                            <div style="font-size:24px;font-weight:800;color:#2563eb;">${stats.totalRegistros}</div>
                            <div style="font-size:12px;color:#64748b;font-weight:600;">Total Actividades</div>
                        </div>
                        <div style="background:#fff;padding:12px;border-radius:12px;text-align:center;">
                            <div style="font-size:24px;font-weight:800;color:#16a34a;">⭐ ${stats.totalPuntos}</div>
                            <div style="font-size:12px;color:#64748b;font-weight:600;">Puntos por Tareas</div>
                        </div>
                        <div style="background:#fff;padding:12px;border-radius:12px;text-align:center;">
                            <div style="font-size:24px;font-weight:800;color:#7c3aed;">${stats.rankingActividades.length}</div>
                            <div style="font-size:12px;color:#64748b;font-weight:600;">Tipos Únicos</div>
                        </div>
                    </div>
                </div>`;
        }

        if (boxTop) {
            if (stats.rankingActividades.length === 0) {
                boxTop.innerHTML = `<div class="empty-state"><span class="emoji">📊</span><p>No hay datos registrados en este periodo</p></div>`;
            } else {
                let html = `
                    <div class="admin-panel">
                        <h3>🏆 Top Actividades Más Realizadas</h3>
                        <div style="display:flex;flex-direction:column;gap:10px;margin-top:12px;">`;
                stats.rankingActividades.forEach((item, index) => {
                    let medal = `#${index + 1}`;
                    if (index === 0) medal = "🥇";
                    else if (index === 1) medal = "🥈";
                    else if (index === 2) medal = "🥉";

                    html += `
                        <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:10px 14px;border-radius:10px;">
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                                <span style="font-weight:700;font-size:14px;">${medal} 🎯 ${item.nombre}</span>
                                <span style="font-weight:700;color:#2563eb;font-size:13px;">${item.cantidad} veces (${item.porcentaje}%) · ⭐ ${item.puntosTotales} pts</span>
                            </div>
                            <div style="background:#e2e8f0;height:8px;border-radius:4px;overflow:hidden;">
                                <div style="background:linear-gradient(90deg,#3b82f6,#6366f1);height:100%;width:${item.porcentaje}%;"></div>
                            </div>
                        </div>`;
                });
                html += `</div></div>`;
                boxTop.innerHTML = html;
            }
        }

        if (boxDesglose) {
            if (stats.desgloseHijos.length === 0) {
                boxDesglose.innerHTML = "";
            } else {
                let html = `
                    <div class="admin-panel">
                        <h3>👥 Desglose de Actividades por Hijo</h3>
                        <div style="overflow-x:auto;margin-top:10px;">
                            <table class="tabla-reporte">
                                <thead><tr><th>👤 Hijo</th><th>🎯 Actividad</th><th>🔢 Frecuencia</th><th>⭐ Puntos Totales</th></tr></thead>
                                <tbody>`;
                stats.desgloseHijos.forEach(item => {
                    html += `
                        <tr>
                            <td><span class="badge-hijo">${item.hijoNombre}</span></td>
                            <td><span class="badge-actividad">${item.actividadNombre}</span></td>
                            <td><strong>${item.cantidad} veces</strong></td>
                            <td><span class="badge-puntos">⭐ ${item.puntosTotales} pts</span></td>
                        </tr>`;
                });
                html += `</tbody></table></div></div>`;
                boxDesglose.innerHTML = html;
            }
        }
    },

    renderAll() {
        this.actualizarContadores(Store.data);
        this.populateSelects(Store.data);
        this.renderHijos(Store.data.hijos);
        this.renderActividadesGestion(Store.data.actividades);
        this.renderReporteDiario();
        this.renderReporteCompleto();
        this.renderPuntosConfig();
        this.renderRanking(AppController.rankingFiltroActual);
        this.renderRecompensas();
        this.renderModuloDenuncias();
        this.renderEstadisticas();
    },

    abrirModalEditar(registro) {
        document.getElementById("editRegistroId").value = registro.id;
        document.getElementById("editSelectHijo").value = registro.hijoId;
        document.getElementById("editSelectActividad").value = registro.actividadId;
        document.getElementById("editDescripcion").value = registro.descripcion || "";
        document.getElementById("editFechaHora").value = registro.fechaHora || (registro.fecha ? registro.fecha + "T00:00" : getFechaHoraLocal());
        document.getElementById("modalEditar").classList.add("active");
    },
    cerrarModalEditar() {
        document.getElementById("modalEditar").classList.remove("active");
    },
};
