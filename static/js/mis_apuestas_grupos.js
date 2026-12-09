document.addEventListener("DOMContentLoaded", () => {

    const grid = document.getElementById("matchesGrid");
    const fase = document.body.dataset.fase;

    const filterEstado = document.getElementById("filterEstado");
    const filterFecha = document.getElementById("filterFecha");
    const clearFilters = document.getElementById("clearFilters");
    const filterGrupo = document.getElementById("filterGrupo");

    const contadorPartidos = document.getElementById("contadorPartidos");
    const totalPuntos = document.getElementById("totalPuntos");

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

    fetch(`/api/mis_apuestas_grupos?fase=${fase}`)
        .then(res => res.json())
        .then(data => {

            if (!data.ok) {
                grid.innerHTML = "<p>No se pudieron cargar las apuestas.</p>";
                return;
            }

            if (!data.apuestas || data.apuestas.length === 0) {
                grid.innerHTML = "<p>No tienes apuestas registradas en esta fase.</p>";
                return;
            }

            grid.innerHTML = "";

            // ===============================
            // LLENAR SELECT DE GRUPOS
            // ===============================
            if (filterGrupo) {
                const gruposUnicos = [...new Set(
                    data.apuestas
                        .map(p => p.grupo)
                        .filter(g => g) // evita null
                )].sort();

                gruposUnicos.forEach(g => {
                    const option = document.createElement("option");
                    option.value = g;
                    option.textContent = "Grupo " + g;
                    filterGrupo.appendChild(option);
                });
            }

            // ===============================
            // RENDER CARDS
            // ===============================
            data.apuestas.forEach(p => {

                const card = document.createElement("div");
                card.classList.add("match-card");

                // DATASETS
                card.dataset.estado = p.estado;
                card.dataset.fecha = p.fecha;
                card.dataset.grupo = p.grupo || "";

                // ESTADO VISUAL
                if (p.estado === "jugado") {
                    card.classList.add(p.puntos > 0 ? "win" : "lose");
                } else {
                    card.classList.add("pending");
                }

                card.innerHTML = `
                    <div class="match-top">
                        <h3>${formatoBonito(p.fecha, p.hora)}</h3>
                        <span>${p.grupo ? "Grupo " + p.grupo : p.fase}</span>
                    </div>

                    <div class="match-body">
                        <div class="team">
                            <img src="${p.local_bandera}" alt="">
                            <p>${p.local}</p>
                        </div>

                        <div class="score-box readonly">
                            <span class="score">${p.prediccion_goles_a}</span>
                            <span>VS</span>
                            <span class="score">${p.prediccion_goles_b}</span>
                        </div>

                        <div class="team" style="justify-content:flex-end;">
                            <p>${p.visitante}</p>
                            <img src="${p.visitante_bandera}" alt="">
                        </div>
                    </div>

                    <div class="match-footer">
                        <p>Estado: <b>${p.estado}</b></p>
                        <p>Puntos: <b>${p.puntos}</b></p>
                    </div>
                `;

                // CLICK
                if (p.grupo) {
                    card.style.cursor = "pointer";
                    card.addEventListener("click", () => {
                        window.location.href = `/partidos_grupo/${p.grupo}`;
                    });
                }

                grid.appendChild(card);
            });

        })
        .catch(() => {
            grid.innerHTML = "<p>Error de conexión con el servidor.</p>";
        });

    // ===============================
    // FILTROS
    // ===============================

    function aplicarFiltros() {

    const estado = filterEstado?.value;
    const fecha = filterFecha?.value;
    const grupo = filterGrupo?.value;

    let visibles = 0;
    let sumaPuntos = 0;

    document.querySelectorAll(".match-card").forEach(card => {

        let mostrar = true;

        if (estado && estado !== "todos" && card.dataset.estado !== estado)
            mostrar = false;

        if (fecha && card.dataset.fecha !== fecha)
            mostrar = false;

        if (grupo && grupo !== "todos" && card.dataset.grupo !== grupo)
            mostrar = false;

        if (mostrar) {
            card.style.display = "block";
            card.style.opacity = "1";
            card.style.transform = "scale(1)";
            visibles++;

            const puntos = parseInt(
                card.querySelector(".match-footer b:last-child").textContent
            );
            sumaPuntos += puntos;

        } else {
            card.style.opacity = "0";
            card.style.transform = "scale(0.95)";
            setTimeout(() => {
                card.style.display = "none";
            }, 200);
        }
    });

    if (contadorPartidos)
        contadorPartidos.textContent = `Partidos: ${visibles}`;

    if (totalPuntos)
        totalPuntos.textContent = `Total puntos: ${sumaPuntos}`;
}

    if (filterEstado) filterEstado.addEventListener("change", aplicarFiltros);
    if (filterFecha) filterFecha.addEventListener("change", aplicarFiltros);
    if (filterGrupo) filterGrupo.addEventListener("change", aplicarFiltros);

    if (clearFilters) {
        clearFilters.addEventListener("click", () => {
            if (filterEstado) filterEstado.value = "todos";
            if (filterFecha) filterFecha.value = "";
            if (filterGrupo) filterGrupo.value = "todos";
            aplicarFiltros();
        });
    }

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