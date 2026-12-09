document.addEventListener("DOMContentLoaded", () => {

    const grid = document.getElementById("matchesGrid");
    const saveBtn = document.getElementById("btnGuardarResultados");

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarFab = document.getElementById("sidebarFab");

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    const confirmModal = document.getElementById("confirmModal");
    const cancelConfirm = document.getElementById("cancelConfirm");
    const confirmGuardar = document.getElementById("confirmGuardar");
    const resultsPreview = document.getElementById("resultsPreview");

    let resultadosGlobal = [];
    let partidos = [];

    // ===============================
    // SIDEBAR
    // ===============================
    if (sidebarToggle) {
        sidebarToggle.addEventListener("click", () => {
            if (window.innerWidth <= 900) {
                sidebar.classList.toggle("show");
            } else {
                sidebar.classList.toggle("hidden");
            }
        });
    }

    if (sidebarFab) {
        sidebarFab.addEventListener("click", () => {
            sidebar.classList.remove("hidden");
        });
    }

    // ===============================
    // LOGOUT MODAL
    // ===============================
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            logoutModal.classList.add("active");
        });
    }

    if (cancelLogout) {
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
    // FORMATO FECHA
    // ===============================
    function formatoBonito(fecha, hora) {
        const f = new Date(fecha + "T" + hora);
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
    // CARGAR PARTIDOS
    // ===============================
    async function cargarFase(fase) {
        try {
            const response = await fetch(`/admin/api/partidos/${fase}`);
            const data = await response.json();

            if (!data.ok) {
                grid.innerHTML = "<p>Error cargando partidos</p>";
                return;
            }

            partidos = data.partidos || [];
            renderPartidos();

        } catch (error) {
            console.error(error);
            grid.innerHTML = "<p>Error de conexión</p>";
        }
    }

    // ===============================
    // RENDER PARTIDOS
    // ===============================
    function renderPartidos() {

        grid.innerHTML = "";

        if (!partidos || partidos.length === 0) {
            grid.innerHTML = "<p>No hay partidos en esta fase</p>";
            return;
        }

        partidos.forEach(p => {

            const ahora = new Date();
            const fechaPartido = new Date(p.fecha + "T" + p.hora);

            const golesA = (p.goles_local !== null && p.goles_local !== undefined) ? p.goles_local : null;
            const golesB = (p.goles_visitante !== null && p.goles_visitante !== undefined) ? p.goles_visitante : null;

            const yaJugado = p.estado === "jugado";

            let estado = "";
            let bloqueado = false;

            if (yaJugado) {
                estado = "registrado";
                bloqueado = true;
            }
            else if (ahora < fechaPartido) {
                estado = "futuro";
                bloqueado = true;
            }
            else {
                estado = "pendiente";
                bloqueado = false;
            }

            const card = document.createElement("div");
            card.classList.add("match-card");
            card.dataset.partidoId = p.id;
            card.dataset.bloqueado = bloqueado ? "true" : "false";
            card.dataset.estado = estado;
            card.dataset.fecha = p.fecha;

            card.innerHTML = `
                <div class="match-top">
                    <h3>${formatoBonito(p.fecha, p.hora)}</h3>
                    <span>${faseActual.toUpperCase()}</span>
                </div>

                <div class="match-body">

                    <div class="team">
                        <img src="${p.local_bandera}" alt="bandera">
                        <p>${p.local || "Equipo A"}</p>
                    </div>

                    <div class="score-box">
                        <input type="number" min="0" max="20"
                            ${bloqueado ? "disabled" : ""}
                            value="${golesA !== null ? golesA : ""}"
                            id="local_${p.id}">
                        <span>VS</span>
                        <input type="number" min="0" max="20"
                            ${bloqueado ? "disabled" : ""}
                            value="${golesB !== null ? golesB : ""}"
                            id="visit_${p.id}">
                    </div>

                    <div class="team" style="justify-content:flex-end;">
                        <p>${p.visitante || "Equipo B"}</p>
                        <img src="${p.visitante_bandera}" alt="bandera">
                    </div>

                </div>

                <div class="match-footer">
                    <p>
                        ${
                            estado === "registrado"
                                ? "🏆 Resultado registrado - Bloqueado"
                                : estado === "futuro"
                                    ? "⏳ Partido no jugado aún"
                                    : "⚽ Partido terminado - Ingresa resultado"
                        }
                    </p>
                </div>
            `;

            grid.appendChild(card);
        });
    }

    // ===============================
    // GUARDAR
    // ===============================
    if (saveBtn) {
        saveBtn.addEventListener("click", () => {

            const cards = document.querySelectorAll(".match-card");
            const resultados = [];

            cards.forEach(card => {

                if (card.dataset.bloqueado === "true") return;
                if (card.dataset.estado !== "pendiente") return;

                const id = card.dataset.partidoId;
                const inputA = document.getElementById(`local_${id}`);
                const inputB = document.getElementById(`visit_${id}`);

                if (!inputA || !inputB) return;
                if (inputA.disabled || inputB.disabled) return;

                const golA = inputA.value;
                const golB = inputB.value;

                if (golA === "" || golB === "") return;

                const local = card.querySelectorAll(".team p")[0].textContent;
                const visitante = card.querySelectorAll(".team p")[1].textContent;

                resultados.push({
                    id: parseInt(id),
                    local,
                    visitante,
                    goles_a: parseInt(golA),
                    goles_b: parseInt(golB)
                });
            });

            if (resultados.length === 0) {
                alert("⚠️ No hay resultados válidos para guardar.");
                return;
            }

            resultadosGlobal = resultados;
            resultsPreview.innerHTML = "";

            resultados.forEach(r => {
                const item = document.createElement("div");
                item.innerHTML = `
                    <span>${r.local} <b>${r.goles_a}</b></span>
                    <span>vs</span>
                    <span><b>${r.goles_b}</b> ${r.visitante}</span>
                `;
                resultsPreview.appendChild(item);
            });

            confirmModal.classList.add("active");
        });
    }

    if (cancelConfirm) {
        cancelConfirm.addEventListener("click", () => {
            confirmModal.classList.remove("active");
        });
    }

    if (confirmGuardar) {
        confirmGuardar.addEventListener("click", async () => {

            confirmModal.classList.remove("active");

            const enviar = resultadosGlobal.map(r => ({
                id: r.id,
                goles_a: r.goles_a,
                goles_b: r.goles_b
            }));

            try {
                const response = await fetch("/admin/api/guardar_resultados", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(enviar)
                });

                const data = await response.json();

                if (data.ok) {
                    alert("✅ Resultados guardados correctamente.");
                    cargarFase(faseActual);
                } else {
                    alert("❌ Error: " + data.msg);
                }

            } catch (error) {
                alert("❌ Error de conexión.");
                console.error(error);
            }
        });
    }

const btn = document.getElementById("dropdownResultados");
    const list = document.getElementById("listaResultados");
    const arrow = document.getElementById("arrowResultados");

    if (btn && list) {

        btn.addEventListener("click", () => {
            list.classList.toggle("show");
            arrow.classList.toggle("rotate");
        });

        // Auto abrir si estamos en resultados
        if (window.location.pathname.includes("eliminatorias/resultados")) {
            list.classList.add("show");
            arrow.classList.add("rotate");
        }
    }

    cargarFase(faseActual);
});