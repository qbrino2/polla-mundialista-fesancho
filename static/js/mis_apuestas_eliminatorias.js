document.addEventListener("DOMContentLoaded", () => {

    const grid = document.getElementById("matchesGrid");

    const filterEstado = document.getElementById("filterEstado");
    const filterFecha = document.getElementById("filterFecha");
    const filterEliminatoria = document.getElementById("filterEliminatoria");
    const clearFilters = document.getElementById("clearFilters");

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

    

    // ============================
    // FETCH API ELIMINATORIAS
    // ============================
    fetch("/api/mis_apuestas_eliminatorias")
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
            // LLENAR SELECT FASE ELIMINATORIA
            // ===============================
            if (filterEliminatoria) {

                const fasesUnicas = [...new Set(
                    data.apuestas
                        .map(p => p.fase)
                        .filter(Boolean)
                )].sort();

                filterEliminatoria.innerHTML = `<option value="todos">Todos</option>`;

                fasesUnicas.forEach(f => {
                    const option = document.createElement("option");
                    option.value = f;
                    option.textContent = f;
                    filterEliminatoria.appendChild(option);
                });
            }

            // ===============================
            // RENDER CARDS
            // ===============================
            data.apuestas.forEach(p => {

                const card = document.createElement("div");
                card.classList.add("match-card");

                card.dataset.estado = p.estado;
                card.dataset.fecha = p.fecha;
                card.dataset.fase = p.fase || "";

                if (p.estado === "jugado") {
                    card.classList.add(p.puntos > 0 ? "win" : "lose");
                } else {
                    card.classList.add("pending");
                }

                card.innerHTML = `
                    <div class="match-top">
                        <h3>${formatoBonito(p.fecha, p.hora)}</h3>
                        <span>${p.fase || "Eliminatorias"}</span>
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



            card.addEventListener("click", () => {
                window.location.href = `/fases`;
 
            });

            grid.appendChild(card);

            });

            aplicarFiltros();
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
        const faseElim = filterEliminatoria?.value;

        let visibles = 0;
        let sumaPuntos = 0;

        document.querySelectorAll(".match-card").forEach(card => {

            let mostrar = true;

            if (estado && estado !== "todos" && card.dataset.estado !== estado)
                mostrar = false;

            if (fecha && card.dataset.fecha !== fecha)
                mostrar = false;

            if (faseElim && faseElim !== "todos" && card.dataset.fase !== faseElim)
                mostrar = false;

            if (mostrar) {
                card.style.display = "block";
                card.style.opacity = "1";
                card.style.transform = "scale(1)";
                visibles++;

                const puntos = parseInt(
                    card.querySelector(".match-footer b:last-child").textContent
                ) || 0;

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
            contadorPartidos.textContent = visibles;

        if (totalPuntos)
            totalPuntos.textContent = sumaPuntos;
    }

    if (filterEstado) filterEstado.addEventListener("change", aplicarFiltros);
    if (filterFecha) filterFecha.addEventListener("change", aplicarFiltros);
    if (filterEliminatoria) filterEliminatoria.addEventListener("change", aplicarFiltros);

    if (clearFilters) {
        clearFilters.addEventListener("click", () => {
            if (filterEstado) filterEstado.value = "todos";
            if (filterFecha) filterFecha.value = "";
            if (filterEliminatoria) filterEliminatoria.value = "todos";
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