document.addEventListener("DOMContentLoaded", () => {

    const grid = document.getElementById("matchesGrid");
    const saveBtn = document.getElementById("btnGuardarResultados");
    const toggleIcon = document.getElementById("toggleIcon");

    // ===============================
    // FILTROS
    // ===============================
    const filterToggle = document.getElementById("filterToggle");
    const filterPanel = document.getElementById("filterPanel");
    const filterEstado = document.getElementById("filterEstado");
    const filterFecha = document.getElementById("filterFecha");
    const clearFilters = document.getElementById("clearFilters");

    // ===============================
    // SIDEBAR
    // ===============================
    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarFab = document.getElementById("sidebarFab");

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener("click", () => {
            if (window.innerWidth <= 900) {
                sidebar.classList.toggle("show");
                if (toggleIcon)
                    toggleIcon.textContent = sidebar.classList.contains("show") ? "close" : "menu";
            } else {
                sidebar.classList.toggle("hidden");
                if (toggleIcon)
                    toggleIcon.textContent = sidebar.classList.contains("hidden") ? "menu_open" : "menu";
            }
        });
    }

    if (sidebarFab && sidebar) {
        sidebarFab.addEventListener("click", () => {
            sidebar.classList.remove("hidden");
            if (toggleIcon) toggleIcon.textContent = "menu";
        });
    }

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900 && sidebar) {
            sidebar.classList.remove("show");
            if (toggleIcon) toggleIcon.textContent = "menu";
        }
    });

    // ===============================
    // LOGOUT
    // ===============================
    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    if (logoutBtn && logoutModal) {
        logoutBtn.addEventListener("click", () => {
            logoutModal.classList.add("active");
        });
    }

    if (cancelLogout && logoutModal) {
        cancelLogout.addEventListener("click", () => {
            logoutModal.classList.remove("active");
        });
    }

    if (confirmLogout) {
        confirmLogout.addEventListener("click", () => {
            window.location.href = "/logout_admin";
        });
    }

    // ===============================
    // DATOS PARTIDOS (JSON SEGURO)
    // ===============================
    const partidosScript = document.getElementById("partidos-data");
    if (!partidosScript) return;

    let partidos = [];
    try {
        partidos = JSON.parse(partidosScript.textContent.trim());
        if (!Array.isArray(partidos)) partidos = [];
    } catch (e) {
        console.error("Error parseando JSON de partidos:", e);
        return;
    }

    // ===============================
    // UTILIDADES
    // ===============================
    function formatoBonito(fecha, hora) {
        const f = new Date(`${fecha}T${hora}`);
        return f.toLocaleDateString("es-CO", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        }) + " - " + f.toLocaleTimeString("es-CO", {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    // ===============================
    // RENDER PARTIDOS
    // ===============================
    partidos.forEach(p => {

        if (!p.id || !p.fecha || !p.hora) return;

        const ahora = new Date();
        const fechaPartido = new Date(`${p.fecha}T${p.hora}`);
        const horaLimite = new Date(fechaPartido.getTime() - (60 * 60 * 1000));

        const tieneResultado = (p.goles_a !== null && p.goles_a !== undefined &&
                                p.goles_b !== null && p.goles_b !== undefined);

        let estado;
        let bloqueado;

        if (tieneResultado) {
            estado = "registrado";
            bloqueado = true;
        } else if (ahora < horaLimite) {
            estado = "futuro";
            bloqueado = true;
        } else {
            estado = "cerrado";
            bloqueado = false;
        }

        const card = document.createElement("div");
        card.className = "match-card";
        card.dataset.partidoId = p.id;
        card.dataset.bloqueado = bloqueado;
        card.dataset.fecha = p.fecha;
        card.dataset.estado = estado;

        card.innerHTML = `
            <div class="match-top">
                <h3>${formatoBonito(p.fecha, p.hora)}</h3>
                <span>Grupo ${p.grupo || "-"}</span>
            </div>

            <div class="match-body">
                <div class="team">
                    <img src="${p.local_bandera}" alt="bandera">
                    <p>${p.local}</p>
                </div>

                <div class="score-box">
                    <input type="number" min="0" max="20"
                        ${bloqueado ? "disabled" : ""}
                        class="gol-a"
                        value="${tieneResultado ? p.goles_a : ""}"
                        id="local_${p.id}">
                    <span>VS</span>
                    <input type="number" min="0" max="20"
                        ${bloqueado ? "disabled" : ""}
                        class="gol-b"
                        value="${tieneResultado ? p.goles_b : ""}"
                        id="visit_${p.id}">
                </div>

                <div class="team" style="justify-content:flex-end;">
                    <p>${p.visitante}</p>
                    <img src="${p.visitante_bandera}" alt="bandera">
                </div>
            </div>

            <div class="match-footer">
                <p>
                    ${estado === "registrado" ? "🏆 Resultado registrado" :
                      estado === "futuro" ? "⏳ Partido no jugado aún" :
                      "⚽ Partido terminado - Ingresa resultado"}
                </p>
                <p>Hora límite registro:
                    <b>${horaLimite.toLocaleTimeString("es-CO", {
                        hour: "2-digit",
                        minute: "2-digit"
                    })}</b>
                </p>
            </div>
        `;

        grid.appendChild(card);
    });

    // ===============================
    // FILTROS
    // ===============================
    if (filterToggle && filterPanel && filterEstado && filterFecha && clearFilters) {

        filterToggle.addEventListener("click", () => {
            filterPanel.classList.toggle("hidden");
        });

        function aplicarFiltros() {
            const estado = filterEstado.value;
            const fecha = filterFecha.value;

            document.querySelectorAll(".match-card").forEach(card => {
                let mostrar = true;

                if (estado !== "todos" && card.dataset.estado !== estado)
                    mostrar = false;

                if (fecha && card.dataset.fecha !== fecha)
                    mostrar = false;

                card.style.display = mostrar ? "block" : "none";
            });
        }

        filterEstado.addEventListener("change", aplicarFiltros);
        filterFecha.addEventListener("change", aplicarFiltros);

        clearFilters.addEventListener("click", () => {
            filterEstado.value = "todos";
            filterFecha.value = "";
            aplicarFiltros();
        });
    }

    // ===============================
    // GUARDAR RESULTADOS
    // ===============================
    const confirmModal = document.getElementById("confirmModal");
    const cancelConfirm = document.getElementById("cancelConfirm");
    const confirmGuardar = document.getElementById("confirmGuardar");
    const resultsPreview = document.getElementById("resultsPreview");

    let resultadosGlobal = [];

    if (saveBtn) {
        saveBtn.addEventListener("click", () => {

            const resultados = [];

            document.querySelectorAll(".match-card").forEach(card => {

                if (card.dataset.bloqueado === "true") return;

                const id = card.dataset.partidoId;
                const golA = document.getElementById(`local_${id}`)?.value;
                const golB = document.getElementById(`visit_${id}`)?.value;

                if (golA === "" || golB === "") return;

                resultados.push({
                    id: parseInt(id),
                    goles_a: parseInt(golA),
                    goles_b: parseInt(golB)
                });
            });

            if (resultados.length === 0) {
                alert("⚠️ No hay resultados completos para guardar.");
                return;
            }

            resultadosGlobal = resultados;

            if (resultsPreview) {
                resultsPreview.innerHTML = "";
                resultados.forEach(r => {
                    const div = document.createElement("div");
                    div.className = "preview-item";
                    div.innerHTML = `<span>Partido #${r.id}: <b>${r.goles_a}</b> - <b>${r.goles_b}</b></span>`;
                    resultsPreview.appendChild(div);
                });
            }

            if (confirmModal) confirmModal.classList.add("active");
        });
    }

    if (cancelConfirm && confirmModal) {
        cancelConfirm.addEventListener("click", () => {
            confirmModal.classList.remove("active");
        });
    }

    if (confirmGuardar && confirmModal) {
        confirmGuardar.addEventListener("click", async () => {

            confirmModal.classList.remove("active");

            if (resultadosGlobal.length === 0) return;

            try {
                const response = await fetch("/admin/api/guardar_resultados", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(resultadosGlobal)
                });

                const data = await response.json();

                if (data.ok) {
                    alert("✅ Resultados guardados correctamente.");
                    location.reload();
                } else {
                    alert("❌ Error: " + (data.msg || "Error desconocido"));
                }

            } catch (error) {
                console.error(error);
                alert("❌ Error de conexión con el servidor.");
            }
        });
    }

    // ===============================
    // DROPDOWN GRUPOS
    // ===============================
    const dropdownGrupos = document.getElementById("dropdownGrupos");
    const listaGrupos = document.getElementById("listaGrupos");

    if (dropdownGrupos && listaGrupos) {
        dropdownGrupos.addEventListener("click", () => {
            listaGrupos.classList.toggle("show");
            dropdownGrupos.classList.toggle("open");
        });

        const activo = listaGrupos.querySelector("a.active");
        if (activo) {
            listaGrupos.classList.add("show");
            dropdownGrupos.classList.add("open");
        }
    }

});