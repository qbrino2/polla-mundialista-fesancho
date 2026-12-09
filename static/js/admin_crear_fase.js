document.addEventListener("DOMContentLoaded", () => {


    // ===============================
    // NAVBAR ELEMENTOS
    // ===============================
    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarFab = document.getElementById("sidebarFab");

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");
    

    let toggleIcon = sidebarToggle ? sidebarToggle.querySelector("span") : null;
    // ==============================
    // FASE ACTUAL
    // ==============================
    const fase = FASE;
    const faseNombre = FASE_NOMBRE;

    // ==============================
    // VARIABLES FORM
    // ==============================
    const matchForm = document.getElementById("matchForm");
    const matchTableBody = document.getElementById("matchTableBody");

    const fechaPartido = document.getElementById("fechaPartido");
    const horaPartido = document.getElementById("horaPartido");

    const equipoLocal = document.getElementById("equipoLocal");
    const equipoVisitante = document.getElementById("equipoVisitante");

    const btnGuardarTodo = document.getElementById("btnGuardarTodo");

    let partidos = [];
    let equiposDB = [];

    // ==============================
    // SELECTS Y BANDERAS
    // ==============================
    const selectLocal = document.getElementById("selectLocal");
    const optionsLocal = document.getElementById("optionsLocal");
    const textLocalSelected = document.getElementById("textLocalSelected");
    const flagLocalSelected = document.getElementById("flagLocalSelected");

    const selectVisitante = document.getElementById("selectVisitante");
    const optionsVisitante = document.getElementById("optionsVisitante");
    const textVisitanteSelected = document.getElementById("textVisitanteSelected");
    const flagVisitanteSelected = document.getElementById("flagVisitanteSelected");

    // ==============================
    // MODAL
    // ==============================
    const modalConfirm = document.getElementById("modalConfirm");
    const modalTitle = document.getElementById("modalTitle");
    const modalMessage = document.getElementById("modalMessage");
    const btnCancelModal = document.getElementById("btnCancelModal");
    const btnConfirmModal = document.getElementById("btnConfirmModal");

    let modalCallback = null;

    function abrirModal(titulo, mensaje, callback) {
        modalTitle.textContent = titulo;
        modalMessage.textContent = mensaje;
        modalConfirm.classList.add("active");
        modalConfirm.querySelector(".modal-box").classList.add("pop");
        modalCallback = callback;
    }

    function cerrarModal() {
        modalConfirm.classList.remove("active");
        modalConfirm.querySelector(".modal-box").classList.remove("pop");
        modalCallback = null;
    }

    btnCancelModal.addEventListener("click", cerrarModal);
    btnConfirmModal.addEventListener("click", () => {
        if (modalCallback) modalCallback();
        cerrarModal();
    });

    modalConfirm.addEventListener("click", (e) => {
        if (e.target === modalConfirm) cerrarModal();
    });



      // ===============================
    // SIDEBAR TOGGLE
    // ===============================
if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener("click", () => {
        sidebar.classList.toggle("hidden");
        if (toggleIcon) {
            toggleIcon.textContent = sidebar.classList.contains("hidden")
                ? "menu_open"
                : "menu";
        }
    });
}

if (sidebarFab && sidebar) {
    sidebarFab.addEventListener("click", () => {
        sidebar.classList.remove("hidden");
        if (toggleIcon) toggleIcon.textContent = "menu";
    });
}
    // ==============================
    // TOAST
    // ==============================
    const toast = document.createElement("div");
    toast.className = "toast-message";
    document.body.appendChild(toast);

    function showToast(msg, type = "success") {
        toast.textContent = msg;
        toast.classList.remove("show", "success", "error", "warning");
        toast.classList.add("show", type);
        setTimeout(() => toast.classList.remove("show"), 3000);
    }

    // ==============================
    // OBTENER BANDERA
    // ==============================
    function obtenerBandera(nombre) {
        const equipo = equiposDB.find(e => e.nombre === nombre);
        return equipo ? equipo.bandera_url : "";
    }

    // ==============================
    // DROPDOWN ANIMADO
    // ==============================
    function toggleDropdown(optionsDiv) {
        optionsDiv.classList.toggle("active");
    }

    selectLocal.querySelector(".selected").addEventListener("click", () => {
        toggleDropdown(optionsLocal);
        optionsVisitante.classList.remove("active");
    });

    selectVisitante.querySelector(".selected").addEventListener("click", () => {
        toggleDropdown(optionsVisitante);
        optionsLocal.classList.remove("active");
    });

    document.addEventListener("click", (e) => {
        if (!selectLocal.contains(e.target)) optionsLocal.classList.remove("active");
        if (!selectVisitante.contains(e.target)) optionsVisitante.classList.remove("active");
    });

    // ==============================
    // OBTENER EQUIPOS USADOS
    // ==============================
    function getEquiposUsados() {
        const usados = new Set();
        partidos.forEach(p => {
            usados.add(p.equipo_a);
            usados.add(p.equipo_b);
        });
        return usados;
    }

    // ==============================
    // ACTUALIZAR OPCIONES DISPONIBLES
    // ==============================
    function actualizarOpcionesDisponibles() {
        const usados = getEquiposUsados();

        function render(optionsDiv, input, text, flag) {
            optionsDiv.innerHTML = "";

            equiposDB.forEach(eq => {
                const div = document.createElement("div");
                div.classList.add("option");

                const usado = usados.has(eq.nombre) && eq.nombre !== input.value;
                if (usado) div.classList.add("disabled");

                div.innerHTML = `
                    <img src="${eq.bandera_url}" class="flag">
                    <span>${usado ? "🚫 " : ""}${eq.nombre}</span>
                `;

                if (!usado) {
                    div.addEventListener("click", () => {
                        input.value = eq.nombre;
                        text.textContent = eq.nombre;
                        flag.src = eq.bandera_url;
                        flag.style.display = "block";
                        optionsDiv.classList.remove("active");
                        actualizarOpcionesDisponibles();
                    });
                }

                optionsDiv.appendChild(div);
            });
        }

        render(optionsLocal, equipoLocal, textLocalSelected, flagLocalSelected);
        render(optionsVisitante, equipoVisitante, textVisitanteSelected, flagVisitanteSelected);
    }

    // ==============================
    // CARGAR EQUIPOS
    // ==============================
    async function cargarEquipos() {
        try {
            const res = await fetch("/admin/api/equipos");
            const data = await res.json();
            if (data.ok) {
                equiposDB = data.equipos;
                actualizarOpcionesDisponibles();
            }
        } catch (err) {
            console.error("Error cargando equipos:", err);
        }
    }

    // ==============================
    // RENDER TABLA
    // ==============================
    function renderTabla() {
        matchTableBody.innerHTML = "";

        if (partidos.length === 0) {
            matchTableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center;padding:20px;">
                        No hay partidos registrados todavía.
                    </td>
                </tr>
            `;
            return;
        }

        partidos.forEach((p, index) => {
            const banderaA = obtenerBandera(p.equipo_a);
            const banderaB = obtenerBandera(p.equipo_b);

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td><img src="${banderaA}" width="30"> ${p.equipo_a}</td>
                <td><img src="${banderaB}" width="30"> ${p.equipo_b}</td>
                <td>${p.fecha}</td>
                <td>${p.hora}</td>
                <td><button onclick="eliminarPartido(${index})">🗑️</button></td>
            `;
            matchTableBody.appendChild(tr);
        });
    }

    // ==============================
    // AGREGAR PARTIDO
    // ==============================
    matchForm.addEventListener("submit", (e) => {
        e.preventDefault();

        if (partidos.length >= 16) return showToast("⚠️ Máximo 16 partidos", "warning");
        if (!equipoLocal.value || !equipoVisitante.value || !fechaPartido.value || !horaPartido.value) return showToast("⚠️ Faltan datos", "warning");
        if (equipoLocal.value === equipoVisitante.value) return showToast("⚠️ No pueden ser iguales", "warning");

        const usados = getEquiposUsados();
        if (usados.has(equipoLocal.value) || usados.has(equipoVisitante.value)) return showToast("⚠️ Ese equipo ya está asignado", "warning");

        abrirModal(`Confirmar Partido - ${faseNombre}`,
            `¿Registrar ${equipoLocal.value} vs ${equipoVisitante.value}?`,
            () => {
                partidos.push({
                    id: null,
                    equipo_a: equipoLocal.value,
                    equipo_b: equipoVisitante.value,
                    fecha: fechaPartido.value,
                    hora: horaPartido.value
                });

                renderTabla();
                actualizarOpcionesDisponibles();
                matchForm.reset();

                equipoLocal.value = "";
                equipoVisitante.value = "";
                textLocalSelected.textContent = "Selecciona equipo...";
                textVisitanteSelected.textContent = "Selecciona equipo...";
                flagLocalSelected.style.display = "none";
                flagVisitanteSelected.style.display = "none";

                showToast("✅ Partido agregado", "success");
            }
        );
    });

    // ==============================
    // ELIMINAR PARTIDO
    // ==============================
    window.eliminarPartido = async function(index) {
        const partido = partidos[index];
        abrirModal("Eliminar Partido", `¿Eliminar ${partido.equipo_a} vs ${partido.equipo_b}?`, async () => {
            if (!partido.id) {
                partidos.splice(index, 1);
                renderTabla();
                actualizarOpcionesDisponibles();
                return;
            }

            const res = await fetch("/admin/api/eliminar_partido", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: partido.id })
            });

            const data = await res.json();
            if (data.ok) await cargarPartidosBD();
        });
    };

    // ==============================
    // GUARDAR EN BD
    // ==============================
    btnGuardarTodo.addEventListener("click", async () => {
        const nuevos = partidos.filter(p => !p.id);
        if (nuevos.length === 0) return showToast("⚠️ No hay partidos nuevos", "warning");

        abrirModal("Confirmar Guardado", `¿Guardar ${nuevos.length} partidos en ${faseNombre}?`, async () => {
            const res = await fetch(`/admin/api/guardar_llaves/${fase}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ partidos: nuevos })
            });

            const data = await res.json();
            if (data.ok) {
                await cargarPartidosBD();
                showToast("✅ Guardados correctamente", "success");
            }
        });
    });

    // ==============================
    // CARGAR PARTIDOS DESDE BD
    // ==============================
    async function cargarPartidosBD() {
        try {
            const res = await fetch(`/admin/api/partidos/${fase}`);
            const data = await res.json();
            if (!data.ok) return;

            partidos = data.partidos.map(p => ({
                id: p.id,
                equipo_a: p.local,
                equipo_b: p.visitante,
                fecha: p.fecha,
                hora: p.hora
            }));

            renderTabla();
            actualizarOpcionesDisponibles();
        } catch (err) {
            console.error("Error cargando partidos:", err);
        }
    }

    // ==============================
    // INICIAR
    // ==============================
    async function iniciar() {
        await cargarEquipos();
        await cargarPartidosBD();
    }

    iniciar();

 const dropdowns = document.querySelectorAll(".sidebar-dropdown");

    dropdowns.forEach(dropdown => {

        const trigger = dropdown.querySelector("a, button");
        const submenu = dropdown.querySelector(".sidebar-submenu, .dropdown-list");
        const arrow = dropdown.querySelector(".arrow-dropdown, .arrow");

        if (trigger && submenu) {

            trigger.addEventListener("click", function (e) {
                e.preventDefault();

                const isOpen = dropdown.classList.contains("open");

                dropdowns.forEach(d => {
                    d.classList.remove("open");
                    const sub = d.querySelector(".sidebar-submenu, .dropdown-list");
                    const arr = d.querySelector(".arrow-dropdown, .arrow");

                    if (sub) sub.classList.remove("show");
                    if (arr) arr.classList.remove("rotate");
                });

                if (!isOpen) {
                    dropdown.classList.add("open");
                    submenu.classList.add("show");
                    if (arrow) arrow.classList.add("rotate");
                }
            });

        }
    });


    dropdowns.forEach(dropdown => {
        const activeItem = dropdown.querySelector("li.active");

        if (activeItem) {
            dropdown.classList.add("open");

            const submenu = dropdown.querySelector(".sidebar-submenu, .dropdown-list");
            const arrow = dropdown.querySelector(".arrow-dropdown, .arrow");

            if (submenu) submenu.classList.add("show");
            if (arrow) arrow.classList.add("rotate");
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

    // ==============================
    // RESPONSIVE
    // ==============================
    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
            sidebar.classList.remove("show");
        }
    });
});
