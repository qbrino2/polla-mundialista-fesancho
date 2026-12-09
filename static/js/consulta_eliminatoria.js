document.addEventListener("DOMContentLoaded", () => {

    const dataElement = document.getElementById("partidos-data");
    const grid = document.getElementById("matchesGrid");
    const dateFilter = document.getElementById("dateFilter");

    if (!dataElement || !grid || !dateFilter) {
        console.error("Faltan elementos HTML requeridos");
        return;
    }

    let partidos = [];

    try {
        partidos = JSON.parse(dataElement.textContent);
    } catch (e) {
        console.error("Error leyendo JSON de partidos", e);
        return;
    }

    function formatoBonito(fecha, hora) {
        const d = new Date(`${fecha}T${hora}:00`);

        return d.toLocaleString("es-CO", {
            weekday: "short",
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function obtenerFechasUnicas() {
        return [...new Set(partidos.map(p => p.fecha))].sort();
    }

    function renderPartidos(filtroFecha) {

        grid.innerHTML = "";

        const filtrados = partidos.filter(p => p.fecha === filtroFecha);

        if (!filtrados.length) {
            grid.innerHTML = "<p style='opacity:0.7'>No hay partidos para esta fecha.</p>";
            return;
        }

        filtrados.forEach(p => {

            const card = document.createElement("div");
            card.classList.add("match-card");

            card.innerHTML = `
                <div class="match-top">
                    <h3>${formatoBonito(p.fecha, p.hora)}</h3>
                    <span>${p.grupo ? "GRUPO " + p.grupo : p.fase}</span>
                </div>

                <div class="match-body">

                    <div class="team">
                        <img src="${p.local_bandera || ''}" alt="">
                        <p>${p.local || ''}</p>
                    </div>

                    <div class="score-box">
                        <span class="score">
                            ${p.estado === "jugado" ? (p.goles_local ?? 0) : "-"}
                        </span>

                        <span>VS</span>

                        <span class="score">
                            ${p.estado === "jugado" ? (p.goles_visitante ?? 0) : "-"}
                        </span>
                    </div>

                    <div class="team" style="justify-content:flex-end;">
                        <p>${p.visitante || ''}</p>
                        <img src="${p.visitante_bandera || ''}" alt="">
                    </div>

                </div>

                <div class="match-footer">

                    <p class="estado-badge ${p.estado || ''}">
                        ${p.estado || ''}
                    </p>

                    <p class="hora-partido">
                        Hora: <b>${p.hora || ''}</b>
                    </p>

                </div>
            `;

            const faseActual = document.body.dataset.fase || "";

            card.addEventListener("click", () => {

                if (!faseActual) return;

                window.location.href = `/eliminatorias/${faseActual}`;

            });

            grid.appendChild(card);
        });
    }

    // ===========================
    // FILTRO FECHAS
    // ===========================

    const fechas = obtenerFechasUnicas();

    if (!fechas.length) {
        grid.innerHTML = "<p>No hay partidos disponibles.</p>";
        return;
    }

    fechas.forEach(f => {
        const option = document.createElement("option");
        option.value = f;
        option.textContent = f;
        dateFilter.appendChild(option);
    });

    renderPartidos(fechas[0]);
    dateFilter.value = fechas[0];

    dateFilter.addEventListener("change", () => {
        renderPartidos(dateFilter.value);
    });

// ===============================
    // MODAL LOGOUT
    // ===============================
    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    logoutBtn.addEventListener("click", () => {
        logoutModal.classList.add("active");
    });

    cancelLogout.addEventListener("click", () => {
        logoutModal.classList.remove("active");
    });

    confirmLogout.addEventListener("click", () => {
        window.location.href = "/logout";
    });

    logoutModal.addEventListener("click", (e) => {
        if (e.target === logoutModal) {
            logoutModal.classList.remove("active");
        }
    });

    
});