document.addEventListener("DOMContentLoaded", () => {

    // =====================================================
    // ELEMENTOS GENERALES (SIDEBAR + LOGOUT)
    // =====================================================

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarFab = document.getElementById("sidebarFab");

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    let toggleIcon = sidebarToggle ? sidebarToggle.querySelector("span") : null;

    // =====================================================
    // SIDEBAR TOGGLE
    // =====================================================

    if (sidebarToggle) {
        sidebarToggle.addEventListener("click", () => {
            sidebar.classList.toggle("hidden");

            if (toggleIcon) {
                toggleIcon.textContent =
                    sidebar.classList.contains("hidden")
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

    // =====================================================
    // LOGOUT MODAL
    // =====================================================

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

    // =====================================================
    // CONFIGURACIÓN DE REEMPLAZO
    // =====================================================

    const placeholderSelect = document.getElementById("placeholderSelect");
    const nuevoEquipoSelect = document.getElementById("nuevoEquipoSelect");
    const btnGuardar = document.getElementById("btnGuardar");
    const mensajeResultado = document.getElementById("mensajeResultado");

    const listaFifa = document.getElementById("listaFifa");
    const listaUefa = document.getElementById("listaUefa");

    let equiposGlobal = [];

    function mostrarMensaje(texto, tipo) {
        mensajeResultado.textContent = texto;
        mensajeResultado.className = tipo;
        mensajeResultado.style.display = "block";
    }

    // =====================================================
    // CARGAR EQUIPOS
    // =====================================================

    function cargarEquipos() {

        fetch("/admin/api/equipos_clasificados")
            .then(res => res.json())
            .then(data => {

                if (!data.ok) return;

                equiposGlobal = data.equipos;

                placeholderSelect.innerHTML =
                    '<option value="">Seleccione placeholder...</option>';

                nuevoEquipoSelect.innerHTML =
                    '<option value="">Seleccione nuevo equipo...</option>';

                listaFifa.innerHTML = "";
                listaUefa.innerHTML = "";

                equiposGlobal.forEach(equipo => {

                    const { nombre, tipo } = equipo;

                    if (tipo === "UEFA_PLACEHOLDER" ||
                        tipo === "FIFA_PLACEHOLDER") {

                        const option = document.createElement("option");
                        option.value = nombre;
                        option.textContent = nombre;
                        option.dataset.tipo = tipo;

                        placeholderSelect.appendChild(option);
                    }

                    if (tipo === "FIFA_REPESCA") {

                        const li = document.createElement("li");
                        li.textContent = nombre;
                        listaFifa.appendChild(li);
                    }

                    if (tipo === "UEFA_REPESCA") {

                        const li = document.createElement("li");
                        li.textContent = nombre;
                        listaUefa.appendChild(li);
                    }
                });

            })
            .catch(() => {
                mostrarMensaje("Error cargando equipos ❌", "error");
            });
    }

    // =====================================================
    // FILTRO DINÁMICO SEGÚN PLACEHOLDER
    // =====================================================

    placeholderSelect.addEventListener("change", () => {

        const selectedOption =
            placeholderSelect.options[placeholderSelect.selectedIndex];

        if (!selectedOption) return;

        const tipoPlaceholder = selectedOption.dataset.tipo;

        nuevoEquipoSelect.innerHTML =
            '<option value="">Seleccione nuevo equipo...</option>';

        equiposGlobal.forEach(equipo => {

            if (
                (tipoPlaceholder === "UEFA_PLACEHOLDER" &&
                    equipo.tipo === "UEFA_REPESCA") ||

                (tipoPlaceholder === "FIFA_PLACEHOLDER" &&
                    equipo.tipo === "FIFA_REPESCA")
            ) {

                const option = document.createElement("option");
                option.value = equipo.nombre;
                option.textContent = equipo.nombre;
                nuevoEquipoSelect.appendChild(option);
            }
        });
    });

    // =====================================================
    // GUARDAR REEMPLAZO
    // =====================================================

    btnGuardar.addEventListener("click", () => {

        const placeholder = placeholderSelect.value;
        const nuevoEquipo = nuevoEquipoSelect.value;

        if (!placeholder || !nuevoEquipo) {
            mostrarMensaje("Debe seleccionar ambos equipos ⚠", "warning");
            return;
        }

        if (placeholder === nuevoEquipo) {
            mostrarMensaje("No puede reemplazar por el mismo equipo ⚠", "warning");
            return;
        }

        if (!confirm(
            `¿Seguro que deseas reemplazar ${placeholder} por ${nuevoEquipo}?`
        )) {
            return;
        }

        fetch("/admin/api/reemplazar_equipo", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                placeholder: placeholder,
                nuevo_equipo: nuevoEquipo
            })
        })
        .then(res => res.json())
        .then(data => {

            if (data.ok) {

                mostrarMensaje("Equipo reemplazado correctamente ✅", "success");
                cargarEquipos();

            } else {

                mostrarMensaje(data.msg || "Error al reemplazar ❌", "error");
            }
        })
        .catch(() => {

            mostrarMensaje("Error en la solicitud ❌", "error");
        });
    });

    // =====================================================
    // INICIALIZAR
    // =====================================================

    cargarEquipos();

});