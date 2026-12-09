document.addEventListener("DOMContentLoaded", () => {

    // ===============================
    // ELEMENTOS
    // ===============================
    const form = document.getElementById("formTrabajador");
    const nombre1 = document.getElementById("nombre1");
    const apellido1 = document.getElementById("apellido1");
    const correo = document.getElementById("correo");
    const btnClear = document.getElementById("btnClear");

    const tablaTrabajadores = document.getElementById("tablaTrabajadores");
    const prevPageBtn = document.getElementById("prevPage");
    const nextPageBtn = document.getElementById("nextPage");
    const currentPageSpan = document.getElementById("currentPage");
    const buscador = document.getElementById("buscadorTrabajador");

    const editModal = document.getElementById("editModal");
    const formEditar = document.getElementById("formEditarTrabajador");
    const editId = document.getElementById("editId");
    const editNombre = document.getElementById("editNombre");
    const editApellido = document.getElementById("editApellido");
    const editCorreo = document.getElementById("editCorreo");
    const cancelEdit = document.getElementById("cancelEdit");

    const toast = document.getElementById("toast");
    const toastMsg = document.getElementById("toastMsg");
    const toastIcon = document.getElementById("toastIcon");

    // ===============================
    // VARIABLES
    // ===============================
    let trabajadoresData = [];
    let trabajadoresFiltrados = [];
    let currentPage = 1;
    const rowsPerPage = 4;




    
    // ===============================
    // TOAST
    // ===============================
    function showToast(msg, type = "ok") {
        toastMsg.textContent = msg;

        if (type === "ok") {
            toastIcon.textContent = "check_circle";
            toastIcon.style.color = "#00ff7a";
        } else {
            toastIcon.textContent = "error";
            toastIcon.style.color = "#ff4444";
        }

        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 3000);
    }

    // ===============================
    // RENDER TABLA
    // ===============================
    function renderTabla() {
        tablaTrabajadores.innerHTML = "";

        const data = trabajadoresFiltrados;
        const start = (currentPage - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        const pageData = data.slice(start, end);

        pageData.forEach(t => {
            const tr = document.createElement("tr");

            tr.innerHTML = `
                <td>${t.nombre1}</td>
                <td>${t.apellido1}</td>
                <td>${t.correo}</td>
                <td>
                    <span class="status ok">Activo</span>
                    <div style="margin-top:8px; display:flex; gap:6px;">
                        <button class="btn-clear btnEditar" data-id="${t.id}" title="Editar">
                            <span class="material-symbols-rounded">edit</span>
                        </button>
                        <button class="btn-clear btnEliminarBD" data-id="${t.id}" title="Eliminar">
                            <span class="material-symbols-rounded">delete</span>
                        </button>
                    </div>
                </td>
            `;
            tablaTrabajadores.appendChild(tr);
        });

        const totalPages = Math.ceil(data.length / rowsPerPage) || 1;
        currentPageSpan.textContent = currentPage;
        prevPageBtn.disabled = currentPage === 1;
        nextPageBtn.disabled = currentPage >= totalPages;
    }

    // ===============================
    // CARGAR TRABAJADORES
    // ===============================
    async function cargarTrabajadores() {
        try {
            const res = await fetch("/api/admin/trabajadores");
            const data = await res.json();

            if (data.ok) {
                trabajadoresData = data.trabajadores;
                trabajadoresFiltrados = [...trabajadoresData];
                currentPage = 1;
                renderTabla();
            } else {
                showToast("Error cargando trabajadores", "error");
            }

        } catch (err) {
            showToast("Error de conexión", "error");
        }
    }

    // ===============================
    // CREAR TRABAJADOR
    // ===============================
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nuevo = {
            nombre1: nombre1.value.trim(),
            apellido1: apellido1.value.trim(),
            correo: correo.value.trim()
        };

        if (!nuevo.nombre1 || !nuevo.apellido1 || !nuevo.correo) {
            showToast("Todos los campos son obligatorios", "error");
            return;
        }

        try {
            const res = await fetch("/api/admin/trabajador", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(nuevo)
            });

            const result = await res.json();

            if (result.ok) {
                showToast(result.msg, "ok");
                form.reset();
                nombre1.focus();
                await cargarTrabajadores();
            } else {
                showToast(result.msg, "error");
            }
        } catch {
            showToast("Error de conexión", "error");
        }
    });

    // ===============================
    // ELIMINAR Y EDITAR
    // ===============================
    tablaTrabajadores.addEventListener("click", async (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;

        const id = btn.dataset.id;

        if (btn.classList.contains("btnEliminarBD")) {
            if (!confirm("¿Seguro que deseas eliminar este trabajador?")) return;

            try {
                const res = await fetch(`/api/admin/trabajador/${id}`, { method: "DELETE" });
                const result = await res.json();

                if (result.ok) {
                    showToast(result.msg, "ok");
                    await cargarTrabajadores();
                } else showToast(result.msg, "error");
            } catch {
                showToast("Error de conexión", "error");
            }
        }

        if (btn.classList.contains("btnEditar")) {
            const trabajador = trabajadoresData.find(t => t.id == id);
            if (!trabajador) return;

            editId.value = trabajador.id;
            editNombre.value = trabajador.nombre1;
            editApellido.value = trabajador.apellido1;
            editCorreo.value = trabajador.correo;
            editModal.classList.add("active");
        }
    });

    // ===============================
    // GUARDAR EDICIÓN
    // ===============================
    formEditar.addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = editId.value;

        const actualizado = {
            nombre1: editNombre.value.trim(),
            apellido1: editApellido.value.trim(),
            correo: editCorreo.value.trim()
        };

        if (!actualizado.nombre1 || !actualizado.apellido1 || !actualizado.correo) {
            showToast("Todos los campos son obligatorios", "error");
            return;
        }

        try {
            const res = await fetch(`/api/admin/trabajador/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(actualizado)
            });

            const result = await res.json();

            if (result.ok) {
                showToast("Trabajador actualizado", "ok");
                editModal.classList.remove("active");
                await cargarTrabajadores();
            } else showToast(result.msg, "error");
        } catch {
            showToast("Error de conexión", "error");
        }
    });

    cancelEdit.addEventListener("click", () => editModal.classList.remove("active"));

    // ===============================
    // BUSCADOR
    // ===============================
    buscador.addEventListener("input", () => {
        const texto = buscador.value.toLowerCase();
        trabajadoresFiltrados = trabajadoresData.filter(t =>
            t.nombre1.toLowerCase().includes(texto) ||
            t.apellido1.toLowerCase().includes(texto) ||
            t.correo.toLowerCase().includes(texto)
        );
        currentPage = 1;
        renderTabla();
    });

    // ===============================
    // PAGINACIÓN
    // ===============================
    prevPageBtn.addEventListener("click", () => {
        if (currentPage > 1) currentPage--;
        renderTabla();
    });

    nextPageBtn.addEventListener("click", () => {
        const totalPages = Math.ceil(trabajadoresFiltrados.length / rowsPerPage);
        if (currentPage < totalPages) currentPage++;
        renderTabla();
    });

    // ===============================
    // LIMPIAR FORMULARIO
    // ===============================
    btnClear.addEventListener("click", () => {
        form.reset();
        nombre1.focus();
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


        if (sidebarFab) {
        sidebarFab.addEventListener("click", () => {
            sidebar.classList.remove("hidden");
            if (toggleIcon) toggleIcon.textContent = "menu";
        });
    }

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
    // ===============================
    // INICIALIZAR
    // ===============================
    cargarTrabajadores();
});
