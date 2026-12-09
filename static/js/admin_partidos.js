document.addEventListener("DOMContentLoaded", () => {

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarFab = document.getElementById("sidebarFab");
    const toggleIcon = document.getElementById("toggleIcon");

    const btnGrupos = document.getElementById("btnGrupos");
    const btnLlaves = document.getElementById("btnLlaves");

    // Toggle sidebar
    sidebarToggle.addEventListener("click", () => {
        sidebar.classList.toggle("hidden");
        if (toggleIcon) {
            toggleIcon.textContent = sidebar.classList.contains("hidden") ? "menu_open" : "menu";
        }
    });

    // FAB para mostrar sidebar
    sidebarFab.addEventListener("click", () => {
        sidebar.classList.remove("hidden");
        if (toggleIcon) toggleIcon.textContent = "menu";
    });

    // Botones de menú
    if (btnGrupos) {
        btnGrupos.addEventListener("click", () => {
            window.location.href = "/admin/partidos_grupos";
        });
    }

    if (btnLlaves) {
        btnLlaves.addEventListener("click", () => {
            window.location.href = "/admin/partidos_eliminatorias";
        });
    }

    // Resize para responsive
    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
            sidebar.classList.remove("show");
        }
    });



    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    // ==============================
    // LOGOUT MODAL
    // ==============================
    logoutBtn.addEventListener("click", () => {
        logoutModal.classList.add("active");
    });

    cancelLogout.addEventListener("click", () => {
        logoutModal.classList.remove("active");
    });

    confirmLogout.addEventListener("click", () => {
        window.location.href = "/logout_admin";
    });

    logoutModal.addEventListener("click", (e) => {
        if (e.target === logoutModal) {
            logoutModal.classList.remove("active");
        }
    });

});
