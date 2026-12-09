document.addEventListener("DOMContentLoaded", () => {

    const btnCrearLlaves = document.getElementById("btnCrearLlaves");
    const btnRegistrarResultados = document.getElementById("btnRegistrarResultados");
    const btnActualizarResultados = document.getElementById("btnActualizarResultados");

    const modalTitle = document.querySelector(".modal-header h3");
    const modalOverlay = document.getElementById("modalOverlay");
    const closeModal = document.getElementById("closeModal");
    const faseBtns = document.querySelectorAll(".fase-btn");

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarFab = document.getElementById("sidebarFab");
    const toggleIcon = document.getElementById("toggleIcon");

    // Logout modal
    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    // ==============================
    // SIDEBAR TOGGLE
    // ==============================
    sidebarToggle.addEventListener("click", () => {
        sidebar.classList.toggle("hidden");

        if (toggleIcon) {
            toggleIcon.textContent =
                sidebar.classList.contains("hidden") ? "menu_open" : "menu";
        }
    });

    sidebarFab.addEventListener("click", () => {
        sidebar.classList.remove("hidden");
        if (toggleIcon) toggleIcon.textContent = "menu";
    });

    // ==============================
    // MODAL MODOS
    // ==============================

    let modo = "crear";

    if (btnCrearLlaves) {
        btnCrearLlaves.addEventListener("click", () => {
            modo = "crear";
            modalTitle.textContent = "¿Qué llave deseas crear?";
            actualizarUrls();
            modalOverlay.classList.add("active");
        });
    }

    if (btnRegistrarResultados) {
        btnRegistrarResultados.addEventListener("click", () => {
            modo = "registrar";
            modalTitle.textContent = "¿De qué fase deseas registrar resultados?";
            actualizarUrls();
            modalOverlay.classList.add("active");
        });
    }

    if (btnActualizarResultados) {
        btnActualizarResultados.addEventListener("click", () => {
            modo = "actualizar";
            modalTitle.textContent = "¿De qué fase deseas actualizar resultados?";
            actualizarUrls();
            modalOverlay.classList.add("active");
        });
    }

    // ==============================
    // CERRAR MODAL
    // ==============================

    closeModal.addEventListener("click", () => {
        modalOverlay.classList.remove("active");
    });

    modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.remove("active");
        }
    });

    // ==============================
    // ACTUALIZAR URLS SEGÚN MODO
    // ==============================

    function actualizarUrls() {
        faseBtns.forEach(btn => {

            const originalUrl = btn.getAttribute("data-url");

            // extraemos solo la fase (lo que viene después de crear/)
            const fase = originalUrl.split("/").pop();

            let nuevaUrl = "";

            if (modo === "crear") {
                nuevaUrl = `/admin/eliminatorias/crear/${fase}`;
            }

            if (modo === "registrar") {
                nuevaUrl = `/admin/eliminatorias/resultados/${fase}`;
            }

            if (modo === "actualizar") {
                nuevaUrl = `/admin/eliminatorias/actualizar/${fase}`;
            }

            btn.setAttribute("data-url", nuevaUrl);
        });
    }

    // ==============================
    // REDIRECCIÓN POR FASE
    // ==============================

    faseBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const url = btn.getAttribute("data-url");
            window.location.href = url;
        });
    });

    // ==============================
    // RESPONSIVE
    // ==============================

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
            sidebar.classList.remove("show");
        }
    });


    
// ==============================
// LOGOUT MODAL
// ==============================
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

if (logoutModal) {
    logoutModal.addEventListener("click", (e) => {
        if (e.target === logoutModal) {
            logoutModal.classList.remove("active");
        }
    });
}
});