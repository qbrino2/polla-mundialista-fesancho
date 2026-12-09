document.addEventListener("DOMContentLoaded", () => {


    const saveBtn = document.getElementById("saveBtn");

    const championSelect = document.getElementById("championSelect");
    const runnerUpSelect = document.getElementById("runnerUpSelect");
    const thirdPlaceSelect = document.getElementById("thirdPlaceSelect");

    const championFlag = document.getElementById("flagChampion");
    const runnerUpFlag = document.getElementById("flagSecond");
    const thirdPlaceFlag = document.getElementById("flagThird");

    const teamChampionName = document.getElementById("teamChampionName");
    const teamSecondName = document.getElementById("teamSecondName");
    const teamThirdName = document.getElementById("teamThirdName");

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarFab = document.getElementById("sidebarFab");
    const toggleIcon = document.getElementById("toggleIcon");

    // ===============================
    // BANDERA POR DEFECTO
    // ===============================
    const banderaDefault = "https://flagcdn.com/w320/co.png";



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

     // Resize para responsive
    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
            sidebar.classList.remove("show");
        }
    });

    // ===============================
    // TOAST (MENSAJES ELEGANTES)
    // ===============================
    let toastTimeout1;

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

        overlay.classList.remove("hidden");
        toast.classList.remove("hidden", "exito", "error");

        overlay.classList.add("show");
        toast.classList.add("toast", "show", tipo);

        toastText.innerText = texto;

        toastTimeout1 = setTimeout(() => {
            cerrarToast();
        }, 3200);
    }

    document.getElementById("toast-close").addEventListener("click", cerrarToast);
    document.getElementById("toast-overlay").addEventListener("click", cerrarToast);


    // ===============================
    // ACTUALIZAR BANDERAS + NOMBRE
    // ===============================
    function actualizarBandera(select, img, labelNombre) {
        const option = select.options[select.selectedIndex];

        if (!option || !option.value) {
            img.src = banderaDefault;
            labelNombre.textContent = "Seleccione equipo";
            return;
        }

        const bandera = option.getAttribute("data-flag");
        const nombreEquipo = option.value;

        img.src = bandera ? bandera : banderaDefault;
        labelNombre.textContent = nombreEquipo;
    }

      // ===============================
    // BLOQUEAR OPCIONES REPETIDAS
    // ===============================
    function actualizarOpciones() {
        const champion = championSelect.value;
        const runnerUp = runnerUpSelect.value;
        const third = thirdPlaceSelect.value;

        const selects = [championSelect, runnerUpSelect, thirdPlaceSelect];

        // Activar todas las opciones primero
        selects.forEach(select => {
            Array.from(select.options).forEach(option => {
                option.disabled = false;
            });
        });

        // Desactivar repetidos
        if (champion) {
            Array.from(runnerUpSelect.options).forEach(opt => {
                if (opt.value === champion) opt.disabled = true;
            });
            Array.from(thirdPlaceSelect.options).forEach(opt => {
                if (opt.value === champion) opt.disabled = true;
            });
        }

        if (runnerUp) {
            Array.from(championSelect.options).forEach(opt => {
                if (opt.value === runnerUp) opt.disabled = true;
            });
            Array.from(thirdPlaceSelect.options).forEach(opt => {
                if (opt.value === runnerUp) opt.disabled = true;
            });
        }

        if (third) {
            Array.from(championSelect.options).forEach(opt => {
                if (opt.value === third) opt.disabled = true;
            });
            Array.from(runnerUpSelect.options).forEach(opt => {
                if (opt.value === third) opt.disabled = true;
            });
        }
    }

    // VALIDACIÓN FINAL
    // ===============================
    function validarPodio() {
        const champion = championSelect.value;
        const runnerUp = runnerUpSelect.value;
        const third = thirdPlaceSelect.value;

        if (!champion || !runnerUp || !third) {
            mostrarMensaje("Debe seleccionar Campeón, Subcampeón y Tercer Lugar antes de guardar.", "error");
            return false;
        }

        if (champion === runnerUp || champion === third || runnerUp === third) {
            mostrarMensaje("No se permite repetir equipos dentro del podio.", "error");
            return false;
        }

        return true;
    }


    // ===============================
    // EVENTOS SELECTS
    // ===============================
    championSelect.addEventListener("change", () => {
        actualizarOpciones();
        actualizarBandera(championSelect, championFlag, teamChampionName);
    });

    runnerUpSelect.addEventListener("change", () => {
        actualizarOpciones();
        actualizarBandera(runnerUpSelect, runnerUpFlag, teamSecondName);
    });

    thirdPlaceSelect.addEventListener("change", () => {
        actualizarOpciones();
        actualizarBandera(thirdPlaceSelect, thirdPlaceFlag, teamThirdName);
    });


    saveBtn.addEventListener("click", async () => {

        if (!validarPodio()) return;

        saveBtn.disabled = true;
        saveBtn.innerText = "Guardando...";

        try {
            const res = await fetch("/api/admin/podio_real", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                campeon: championSelect.value,
                subcampeon: runnerUpSelect.value,
                tercer_puesto: thirdPlaceSelect.value
            })
            });

            const data = await res.json();

            if (data.ok) {
                mostrarMensaje("Podio guardado correctamente 🏆", "exito");
            } else {
                mostrarMensaje(data.msg, "error");
            }

        } catch {
            mostrarMensaje("Error de conexión con el servidor.", "error");
        }

        saveBtn.disabled = false;
        saveBtn.innerText = "Guardar Podio Oficial";
    });

   
    // ===============================
    // AL CARGAR LA PÁGINA
    // ===============================
    actualizarOpciones();

    actualizarBandera(championSelect, championFlag, teamChampionName);
    actualizarBandera(runnerUpSelect, runnerUpFlag, teamSecondName);
    actualizarBandera(thirdPlaceSelect, thirdPlaceFlag, teamThirdName);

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