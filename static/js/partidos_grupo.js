document.addEventListener("DOMContentLoaded", () => {

    const grid = document.getElementById("matchesGrid");
    const saveBtn = document.getElementById("saveBtn");

    const partidos = JSON.parse(
        document.getElementById("partidos-data").textContent
    );

    const grupo = document
        .querySelector(".group-title h1")
        .innerText.replace("Grupo ", "")
        .trim();

    // ===============================
    // FUNCIONES AUXILIARES
    // ===============================

    function calcularHoraLimite(fecha, hora) {
        const partidoDate = new Date(`${fecha}T${hora}:00`);
        partidoDate.setHours(partidoDate.getHours() - 1);
        return partidoDate;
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

    // ===============================
    // RENDER PARTIDOS
    // ===============================

    partidos.forEach(p => {

        const limite = calcularHoraLimite(p.fecha, p.hora);
        const ahora = new Date();
        const bloqueado = ahora > limite;

        const card = document.createElement("div");
        card.classList.add("match-card");

        card.dataset.partidoId = p.id;
        card.dataset.bloqueado = bloqueado;
        card.dataset.fecha = p.fecha;
        card.dataset.estado = bloqueado ? "cerrado" : "habilitado";
        card.dataset.registrado = "false";

        card.innerHTML = `
            <div class="match-top">
                <h3>${formatoBonito(p.fecha, p.hora)}</h3>
                <span>Grupo ${p.grupo}</span>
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
                        id="local_${p.id}">
                    <span>VS</span>
                    <input type="number" min="0" max="20"
                        ${bloqueado ? "disabled" : ""}
                        class="gol-b"
                        id="visit_${p.id}">
                </div>

                <div class="team" style="justify-content:flex-end;">
                    <p>${p.visitante}</p>
                    <img src="${p.visitante_bandera}" alt="bandera">
                </div>
            </div>

            <div class="match-footer">
                <p>${bloqueado ? "Predicción cerrada" : "Predicción habilitada"}</p>
                <p>Hora límite:
                    <b>${limite.toLocaleTimeString("es-CO", {
                        hour: "2-digit",
                        minute: "2-digit"
                    })}</b>
                </p>
            </div>
        `;

        grid.appendChild(card);
    });

    // ===============================
    // 🔒 VALIDACIÓN SOLO NÚMEROS
    // ===============================

    // Bloquear teclas inválidas
    document.addEventListener("keydown", (e) => {
        if (e.target.classList.contains("gol-a") ||
            e.target.classList.contains("gol-b")) {

            const permitidas = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"];

            if (permitidas.includes(e.key)) return;

            if (!/^[0-9]$/.test(e.key)) {
                e.preventDefault();
            }
        }
    });

    // Limpiar si pegan texto
    document.addEventListener("input", (e) => {
        if (e.target.classList.contains("gol-a") ||
            e.target.classList.contains("gol-b")) {

            e.target.value = e.target.value.replace(/[^0-9]/g, "");

            if (e.target.value !== "") {
                let numero = parseInt(e.target.value, 10);
                if (numero > 20) {
                    e.target.value = 20;
                }
            }
        }
    });

    // ===============================
    // CARGAR APUESTAS
    // ===============================

    fetch(`/api/apuestas/${grupo}`)
        .then(res => res.json())
        .then(apuestas => {

            apuestas.forEach(ap => {

                const card = document.querySelector(
                    `.match-card[data-partido-id="${ap.partido_id}"]`
                );

                if (card) {

                    card.dataset.registrado = "true";
                    card.dataset.estado = "registrado";

                    if (card.dataset.bloqueado === "false") {
                        card.querySelector(".gol-a").value = ap.prediccion_goles_a;
                        card.querySelector(".gol-b").value = ap.prediccion_goles_b;
                    }
                }
            });
        });

    // ===============================
    // GUARDAR APUESTAS
    // ===============================

    saveBtn.addEventListener("click", () => {

        const apuestas = [];

        document.querySelectorAll(".match-card").forEach(card => {

            if (card.dataset.bloqueado === "true") return;

            const golesA = card.querySelector(".gol-a").value;
            const golesB = card.querySelector(".gol-b").value;

            if (golesA !== "" && golesB !== "") {
                apuestas.push({
                    partido_id: card.dataset.partidoId,
                    goles_a: golesA,
                    goles_b: golesB
                });
            }
        });

        if (apuestas.length === 0) {
            mostrarMensaje("No hay predicciones para guardar. Por favor revisar.", "error");
            return;
        }

        fetch("/api/apuestas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(apuestas)
        })
        .then(res => res.json().then(data => ({ status: res.status, body: data })))
        .then(result => {
            if (result.status === 200 && result.body.success) {
                mostrarMensaje(result.body.message, "exito");
            } else {
                mostrarMensaje(result.body.message, "error");
            }
        })
        .catch(() => {
            mostrarMensaje("Error de conexión con el servidor.", "error");
        });
    });

    // ===============================
    // FILTROS
    // ===============================

    const filterToggle = document.getElementById("filterToggle");
    const filterPanel = document.getElementById("filterPanel");
    const filterEstado = document.getElementById("filterEstado");
    const filterFecha = document.getElementById("filterFecha");
    const clearFilters = document.getElementById("clearFilters");

    if (filterToggle) {

        filterToggle.addEventListener("click", () => {
            filterPanel.classList.toggle("hidden");
        });

        function aplicarFiltros() {

    const estado = filterEstado.value;
    const fecha = filterFecha.value;

    document.querySelectorAll(".match-card").forEach(card => {

        let mostrar = true;

        if (estado !== "todos") {
            if (card.dataset.estado !== estado)
                mostrar = false;
        }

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

    // ===============================
    // TOAST
    // ===============================

    let toastTimeout1;
    let toastTimeout2;

    function cerrarToast() {
        const toast = document.getElementById("toast");
        const overlay = document.getElementById("toast-overlay");

        toast.classList.remove("show");
        overlay.classList.remove("show");

        setTimeout(() => {
            toast.classList.add("hidden");
            overlay.classList.add("hidden");
        }, 250);
    }

    function mostrarMensaje(texto, tipo) {

        const toast = document.getElementById("toast");
        const overlay = document.getElementById("toast-overlay");
        const toastText = document.getElementById("toast-text");

        clearTimeout(toastTimeout1);
        clearTimeout(toastTimeout2);

        overlay.classList.remove("hidden");
        toast.classList.remove("hidden", "exito", "error");

        overlay.classList.add("show");
        toast.classList.add("show", tipo);

        toastText.innerText = texto;

        toastTimeout1 = setTimeout(() => {
            cerrarToast();
        }, 3200);
    }

    document.getElementById("toast-close").addEventListener("click", cerrarToast);
    document.getElementById("toast-overlay").addEventListener("click", cerrarToast);

});
