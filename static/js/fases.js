document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll(".fase-card");

    cards.forEach(card => {
        card.addEventListener("click", () => {
            const link = card.getAttribute("data-link");

            card.style.transform = "scale(0.98)";
            setTimeout(() => {
                window.location.href = link;
            }, 120);
        });
    });


    // ===============================
    // MODAL CONFIRMACION LOGOUT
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

    // Cerrar modal si hace click fuera
    logoutModal.addEventListener("click", (e) => {
        if (e.target === logoutModal) {
            logoutModal.classList.remove("active");
        }
    });


});
