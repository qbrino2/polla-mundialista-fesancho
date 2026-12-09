document.addEventListener("DOMContentLoaded", () => {

    // ===============================
    // MODAL DEADLINE AL CARGAR
    // ===============================
    (function () {
        const modal       = document.getElementById("deadlineModal");
        const closeBtn    = document.getElementById("deadlineCloseBtn");
        const countdown   = document.getElementById("deadlineCountdown");
        const expiredBox  = document.getElementById("deadlineExpired");
        const title       = document.getElementById("deadlineModalTitle");
        const subTitle    = document.getElementById("deadlineModalSub");

        // Fecha límite: 11 de junio 2026 a las 6:00 a.m. hora Colombia (UTC-5)
        const FECHA_LIMITE = new Date("2026-06-11T06:00:00-05:00");

        function pad(n) { return String(n).padStart(2, "0"); }

        function mostrarExpirado() {
            countdown.classList.add("hidden");
            expiredBox.classList.remove("hidden");
            closeBtn.classList.add("hidden");
            subTitle.classList.add("hidden");
            title.textContent = "🔒 Las apuestas al podio están cerradas";
        }

        function actualizarContador() {
            const ahora = new Date();
            const diff  = FECHA_LIMITE - ahora;

            if (diff <= 0) {
                mostrarExpirado();
                return false;
            }

            const dias  = Math.floor(diff / (1000 * 60 * 60 * 24));
            const horas = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const min   = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seg   = Math.floor((diff % (1000 * 60)) / 1000);

            document.getElementById("dl-dias").textContent  = pad(dias);
            document.getElementById("dl-horas").textContent = pad(horas);
            document.getElementById("dl-min").textContent   = pad(min);
            document.getElementById("dl-seg").textContent   = pad(seg);

            return true;
        }

        // Mostrar modal al cargar
        modal.classList.add("active");

        const ahora = new Date();
        const hayTiempo = FECHA_LIMITE > ahora;

        if (hayTiempo) {
            // Mostrar contador, ocultar expirado
            countdown.classList.remove("hidden");
            expiredBox.classList.add("hidden");
            closeBtn.classList.remove("hidden");

            actualizarContador();

            const intervalo = setInterval(() => {
                const continua = actualizarContador();
                if (!continua) {
                    clearInterval(intervalo);
                }
            }, 1000);

            closeBtn.addEventListener("click", () => {
                modal.classList.remove("active");
            });

        } else {
            // Ya venció: mostrar expirado directamente, sin botón cerrar
            countdown.classList.add("hidden");
            mostrarExpirado();
        }

    })();


    // ===============================
    // REFERENCIAS DOM
    // ===============================
    const saveBtn         = document.getElementById("saveBtn");
    const championSelect  = document.getElementById("championSelect");
    const runnerUpSelect  = document.getElementById("runnerUpSelect");
    const thirdPlaceSelect = document.getElementById("thirdPlaceSelect");
    const championFlag    = document.getElementById("flagChampion");
    const runnerUpFlag    = document.getElementById("flagSecond");
    const thirdPlaceFlag  = document.getElementById("flagThird");
    const teamChampionName = document.getElementById("teamChampionName");
    const teamSecondName  = document.getElementById("teamSecondName");
    const teamThirdName   = document.getElementById("teamThirdName");

    // Bandera por defecto (Colombia)
    const banderaDefault = "https://flagcdn.com/w320/co.png";


    // ===============================
    // TOAST
    // ===============================
    let toastTimeout1;

    function cerrarToast() {
        const toast   = document.getElementById("toast");
        const overlay = document.getElementById("toast-overlay");

        toast.classList.remove("show");
        overlay.classList.remove("show");

        setTimeout(() => {
            toast.classList.add("hidden");
            overlay.classList.add("hidden");
        }, 250);
    }

    function mostrarMensaje(texto, tipo) {
        const toast     = document.getElementById("toast");
        const overlay   = document.getElementById("toast-overlay");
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
    // VALIDAR FECHA LÍMITE
    // ===============================
    function validarFechaLimite() {
        const fechaLimite = new Date("2026-06-11T06:00:00-05:00"); // Hora Colombia
        const ahora = new Date();

        if (ahora > fechaLimite) {
            mostrarMensaje("Las apuestas para campeón cerraron el 11 de junio de 2026 a las 6:00 a.m. (hora Colombia).", "error");
            return false;
        }

        return true;
    }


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

        const bandera     = option.getAttribute("data-flag");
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
        const third    = thirdPlaceSelect.value;

        const selects = [championSelect, runnerUpSelect, thirdPlaceSelect];

        // Rehabilitar todo primero
        selects.forEach(select => {
            Array.from(select.options).forEach(option => {
                option.disabled = false;
            });
        });

        // Deshabilitar los que ya están seleccionados en otro select
        if (champion) {
            Array.from(runnerUpSelect.options).forEach(opt => { if (opt.value === champion) opt.disabled = true; });
            Array.from(thirdPlaceSelect.options).forEach(opt => { if (opt.value === champion) opt.disabled = true; });
        }

        if (runnerUp) {
            Array.from(championSelect.options).forEach(opt => { if (opt.value === runnerUp) opt.disabled = true; });
            Array.from(thirdPlaceSelect.options).forEach(opt => { if (opt.value === runnerUp) opt.disabled = true; });
        }

        if (third) {
            Array.from(championSelect.options).forEach(opt => { if (opt.value === third) opt.disabled = true; });
            Array.from(runnerUpSelect.options).forEach(opt => { if (opt.value === third) opt.disabled = true; });
        }
    }


    // ===============================
    // VALIDACIÓN FINAL PODIO
    // ===============================
    function validarPodio() {
        const champion = championSelect.value;
        const runnerUp = runnerUpSelect.value;
        const third    = thirdPlaceSelect.value;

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


    // ===============================
    // BOTÓN GUARDAR
    // ===============================
    saveBtn.addEventListener("click", async () => {

        if (!validarFechaLimite()) return;
        if (!validarPodio()) return;

        const podio = {
            campeon:   championSelect.value,
            subcampeon: runnerUpSelect.value,
            tercero:   thirdPlaceSelect.value
        };

        try {
            const res = await fetch("/api/apuesta_podio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(podio)
            });

            const data = await res.json();

            if (data.ok) {
                mostrarMensaje(data.msg, "exito");
            } else {
                mostrarMensaje(data.msg, "error");
            }

        } catch (error) {
            mostrarMensaje("Error de conexión con el servidor.", "error");
        }
    });


    // ===============================
    // MODAL LOGOUT
    // ===============================
    const logoutBtn    = document.getElementById("logoutBtn");
    const logoutModal  = document.getElementById("logoutModal");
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
    // AL CARGAR LA PÁGINA
    // ===============================
    actualizarOpciones();

    actualizarBandera(championSelect, championFlag, teamChampionName);
    actualizarBandera(runnerUpSelect, runnerUpFlag, teamSecondName);
    actualizarBandera(thirdPlaceSelect, thirdPlaceFlag, teamThirdName);

    // Bloquear botón guardar si ya venció la fecha
    if (!validarFechaLimite()) {
        saveBtn.disabled = true;
        saveBtn.style.opacity = "0.6";
        saveBtn.style.cursor = "not-allowed";
    }

});