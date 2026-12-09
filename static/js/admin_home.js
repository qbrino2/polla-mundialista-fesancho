document.addEventListener("DOMContentLoaded", () => {

    // ===============================
    // ELEMENTOS
    // ===============================
    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarFab = document.getElementById("sidebarFab");

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    const activityTable = document.getElementById("activityTable");

    const statUsuarios = document.getElementById("statUsuarios");
    const statTrabajadores = document.getElementById("statTrabajadores");
    const statPartidos = document.getElementById("statPartidos");
    const statApuestas = document.getElementById("statApuestas");
    const statCampeon = document.getElementById("statCampeon");

    const chartCampeonesCanvas = document.getElementById("chartCampeones");
    const chartApuestasCanvas = document.getElementById("chartApuestas");

    let toggleIcon = sidebarToggle ? sidebarToggle.querySelector("span") : null;

    // ===============================
    // SIDEBAR TOGGLE
    // ===============================
    if (sidebarToggle) {
        sidebarToggle.addEventListener("click", () => {
            sidebar.classList.toggle("hidden");
            if (toggleIcon) {
                toggleIcon.textContent = sidebar.classList.contains("hidden")
                    ? "menu_open"
                    : "menu";
            }
        });
    }

    if (sidebarFab) {
        sidebarFab.addEventListener("click", () => {
            sidebar.classList.remove("hidden");
            if (toggleIcon) toggleIcon.textContent = "menu";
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
    // CARGAR DASHBOARD DESDE API
    // ===============================

    fetch("/api/admin/dashboard")
        .then(res => res.json())
        .then(data => {

            // ===============================
            // STATS
            // ===============================
            if (statUsuarios) statUsuarios.textContent = data.total_usuarios ?? 0;
            if (statTrabajadores) statTrabajadores.textContent = data.total_trabajadores ?? 0;
            if (statPartidos) statPartidos.textContent = data.total_partidos ?? 0;
            if (statApuestas) statApuestas.textContent = data.total_apuestas ?? 0;

            if (data.top_campeones?.length > 0) {
                statCampeon.textContent = data.top_campeones[0].campeon;
            } else {
                statCampeon.textContent = "N/A";
            }

            // ===============================
            // GRAFICO TOP 5 CAMPEONES
            // ===============================
            if (chartCampeonesCanvas && data.top_campeones) {

                new Chart(chartCampeonesCanvas, {
                    type: "bar",
                    data: {
                        labels: data.top_campeones.map(c => c.campeon),
                        datasets: [{
                            label: "Apuestas campeón",
                            data: data.top_campeones.map(c => c.total),
                            borderRadius: 6
                        }]
                    },
                    options: {
                        responsive: true,
                        plugins: { legend: { display: false } },
                        scales: {
                            y: { beginAtZero: true }
                        }
                    }
                });
            }

            // ===============================
            // GRAFICO APUESTAS POR DIA
            // ===============================
            if (chartApuestasCanvas && data.apuestas_por_dia) {

                new Chart(chartApuestasCanvas, {
                    type: "line",
                    data: {
                        labels: data.apuestas_por_dia.map(a => a.fecha),
                        datasets: [{
                            label: "Apuestas por día",
                            data: data.apuestas_por_dia.map(a => a.total),
                            tension: 0.3,
                            fill: true
                        }]
                    },
                    options: {
                        responsive: true,
                        plugins: { legend: { display: false } },
                        scales: {
                            y: { beginAtZero: true }
                        }
                    }
                });
            }

// ===============================
// ULTIMOS MOVIMIENTOS (ESTILO ORIGINAL)
// ===============================

if (activityTable && data.ultimos_movimientos) {

    activityTable.innerHTML = "";

    data.ultimos_movimientos.forEach(item => {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${item.usuario}</td>
            <td>${item.accion}</td>
            <td>${item.fecha}</td>
            <td>
                <span class="status ${item.estado}">
                    ${item.estado.toUpperCase()}
                </span>
            </td>
        `;

        activityTable.appendChild(tr);
    });
}

        })
        .catch(err => {
            console.error("Error cargando dashboard:", err);
        });


const dangerModal = document.getElementById("dangerModal");
const dangerTitle = document.getElementById("dangerTitle");
const dangerText = document.getElementById("dangerText");
const dangerInput = document.getElementById("dangerInput");
const confirmDanger = document.getElementById("confirmDanger");
const cancelDanger = document.getElementById("cancelDanger");

let actionToExecute = null;

// Abrir modal para apuestas
document.getElementById("btnLimpiarApuestas").onclick = () => {
    dangerTitle.innerText = "Eliminar TODAS las Apuestas";
    dangerText.innerText = "Se eliminarán todas las apuestas registradas en el sistema.";
    actionToExecute = "/admin/limpiar/apuestas";
    openDangerModal();
};

// Abrir modal para partidos
document.getElementById("btnLimpiarPartidos").onclick = () => {
    dangerTitle.innerText = "Reiniciar Resultados de Partidos";
    dangerText.innerText = "Se reiniciarán goles y estados de todos los partidos.";
    actionToExecute = "/admin/limpiar/partidos";
    openDangerModal();
};

function openDangerModal() {
    dangerInput.value = "";
    confirmDanger.disabled = true;
    dangerModal.style.display = "flex";
}

// Habilitar botón solo si escribe CONFIRMAR
dangerInput.addEventListener("input", () => {
    confirmDanger.disabled = dangerInput.value !== "CONFIRMAR";
});

// Cancelar
cancelDanger.onclick = () => {
    dangerModal.style.display = "none";
};

// Ejecutar acción
confirmDanger.onclick = async () => {
    await fetch(actionToExecute, {
        method: "POST"
    });

    dangerModal.style.display = "none";
    alert("Acción ejecutada correctamente");
};


 // Abrir modal para podio
document.getElementById("btnLimpiarPodio").onclick = () => {
    dangerTitle.innerText = "Eliminar Podio del Mundial";
    dangerText.innerText = "Se eliminarán campeón, subcampeón y tercer puesto registrados.";
    actionToExecute = "/admin/limpiar/podio";
    openDangerModal();
};
});
