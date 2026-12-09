document.addEventListener("DOMContentLoaded", () => {

    const grid = document.getElementById("matchesGrid");
    const saveBtn = document.getElementById("btnActualizarResultados");

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarFab = document.getElementById("sidebarFab");

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    let partidos = [];

    // ===============================
    // FASE ACTUAL DESDE URL
    // ===============================
    const pathParts = window.location.pathname.split("/");
    const faseActual = pathParts[pathParts.length - 1];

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
    // LOGOUT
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
    async function cargarFase() {
        try {
            const response = await fetch(`/admin/api/partidos/${faseActual}`);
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

            const yaJugado = p.estado === "jugado";

            const card = document.createElement("div");
            card.classList.add("match-card");
            card.dataset.partidoId = p.id;

            card.innerHTML = `
                <div class="match-top">
                    <h3>${formatoBonito(p.fecha, p.hora)}</h3>
                    <span>${faseActual.toUpperCase()}</span>
                </div>

                <div class="match-body">

                    <div class="team">
                        <img src="${p.local_bandera}" alt="bandera">
                        <p>${p.local}</p>
                    </div>

                    <div class="score-box">
                        <input type="number" min="0" max="20"
                            ${!yaJugado ? "disabled" : ""}
                            value="${p.goles_local ?? ""}"
                            id="local_${p.id}">
                        <span>VS</span>
                        <input type="number" min="0" max="20"
                            ${!yaJugado ? "disabled" : ""}
                            value="${p.goles_visitante ?? ""}"
                            id="visit_${p.id}">
                    </div>

                    <div class="team" style="justify-content:flex-end;">
                        <p>${p.visitante}</p>
                        <img src="${p.visitante_bandera}" alt="bandera">
                    </div>

                </div>

                <div class="match-footer">
                    <p>
                        ${
                            yaJugado
                                ? "✏️ Puedes modificar este resultado"
                                : "⛔ Solo se pueden modificar partidos ya jugados"
                        }
                    </p>
                </div>
            `;

            grid.appendChild(card);
        });
    }

    // ===============================
    // ACTUALIZAR RESULTADOS
    // ===============================
    if (saveBtn) {
        saveBtn.addEventListener("click", async () => {

            const cards = document.querySelectorAll(".match-card");
            const resultados = [];

            cards.forEach(card => {

                const id = card.dataset.partidoId;
                const inputA = document.getElementById(`local_${id}`);
                const inputB = document.getElementById(`visit_${id}`);

                if (!inputA || !inputB) return;
                if (inputA.disabled || inputB.disabled) return;

                if (inputA.value === "" || inputB.value === "") return;

                resultados.push({
                    id: parseInt(id),
                    goles_a: parseInt(inputA.value),
                    goles_b: parseInt(inputB.value)
                });
            });

            if (resultados.length === 0) {
                alert("⚠️ No hay cambios para actualizar.");
                return;
            }

           try {

    for (const r of resultados) {

        const response = await fetch("/admin/api/guardar_resultado", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                partido_id: r.id,
                goles_a: r.goles_a,
                goles_b: r.goles_b
            })
        });

        const data = await response.json();

        if (!data.ok) {
            alert("❌ Error actualizando partido ID " + r.id);
            return;
        }
    }

    alert("✅ Resultados actualizados correctamente.");
    cargarFase();

} catch (error) {
    console.error(error);
    alert("❌ Error de conexión.");
}
        });
    }

    cargarFase();


 const dropdownBtn = document.getElementById("dropdownEliminatorias");
    const lista = document.getElementById("listaEliminatorias");

    if (dropdownBtn && lista) {

        dropdownBtn.addEventListener("click", () => {
            lista.classList.toggle("show");
            dropdownBtn.classList.toggle("open");
        });

        // Auto abrir si hay link activo
        const activo = lista.querySelector("a.active");
        if (activo) {
            lista.classList.add("show");
            dropdownBtn.classList.add("open");
        }
    }



});