document.addEventListener("DOMContentLoaded", () => {

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarFab = document.getElementById("sidebarFab");
    const toggleIcon = document.getElementById("toggleIcon");

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    // ===============================
    // SIDEBAR TOGGLE
    // ===============================
    if (sidebarToggle) {
        sidebarToggle.addEventListener("click", () => {

            if (window.innerWidth <= 900) {
                sidebar.classList.toggle("show");
                toggleIcon.textContent = sidebar.classList.contains("show") ? "close" : "menu";
            } else {
                sidebar.classList.toggle("hidden");
                toggleIcon.textContent = sidebar.classList.contains("hidden") ? "menu_open" : "menu";
            }

        });
    }

    // ===============================
    // FAB PARA ABRIR SIDEBAR
    // ===============================
    if (sidebarFab) {
        sidebarFab.addEventListener("click", () => {
            sidebar.classList.remove("hidden");
            toggleIcon.textContent = "menu";
        });
    }

    // ===============================
    // RESIZE
    // ===============================
    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
            sidebar.classList.remove("show");
            toggleIcon.textContent = "menu";
        }
    });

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

    

});
