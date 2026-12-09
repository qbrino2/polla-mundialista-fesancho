document.addEventListener("DOMContentLoaded", () => {

// ===============================
// NAVBAR ELEMENTOS
// ===============================
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebarFab = document.getElementById("sidebarFab");
 
    // ELEMENTOS
    const tablaUsuarios = document.getElementById("tablaUsuarios");
    const prevPageUsuario = document.getElementById("prevPageUsuario");
    const nextPageUsuario = document.getElementById("nextPageUsuario");
    const currentPageUsuario = document.getElementById("currentPageUsuario");
    const buscadorUsuario = document.getElementById("buscadorUsuario");

    const editModalUsuario = document.getElementById("editModalUsuario");
    const formEditarUsuario = document.getElementById("formEditarUsuario");
    const editIdUsuario = document.getElementById("editIdUsuario");
    const editCedulaUsuario = document.getElementById("editCedulaUsuario");
    const editTelefonoUsuario = document.getElementById("editTelefonoUsuario");
    const editRolUsuario = document.getElementById("editRolUsuario");
    const cancelEditUsuario = document.getElementById("cancelEditUsuario");

    const toast = document.getElementById("toast");
    const toastMsg = document.getElementById("toastMsg");
    const toastIcon = document.getElementById("toastIcon");
    let toggleIcon = sidebarToggle 
    ? sidebarToggle.querySelector("span") 
    : null;

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    let usuariosData = [];
    let usuariosFiltrados = [];
    let currentPage = 1;
    const rowsPerPage = 5;

    function showToast(msg, type = "ok") {
        toastMsg.textContent = msg;
        toastIcon.textContent = type === "ok" ? "check_circle" : "error";
        toastIcon.style.color = type === "ok" ? "#00ff7a" : "#ff4444";
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 3000);
    }

    function renderTabla() {
        tablaUsuarios.innerHTML = "";
        const start = (currentPage - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        const pageData = usuariosFiltrados.slice(start, end);

        pageData.forEach(u => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${u.nombre1}</td>
                <td>${u.apellido1}</td>
                <td>${u.correo}</td>
                <td>${u.cedula || "-"}</td>
                <td>${u.telefono || "-"}</td>
                <td>${u.rol || "usuario"}</td>
                <td>${u.fechaRegistro || "-"}</td>
                <td>
                    <button class="btn-clear btnEditar" data-id="${u.id}" title="Editar">
                        <span class="material-symbols-rounded">edit</span>
                    </button>
                    <button class="btn-clear btnEliminarBD" data-id="${u.id}" title="Eliminar">
                        <span class="material-symbols-rounded">delete</span>
                    </button>
                </td>
            `;
            tablaUsuarios.appendChild(tr);
        });

        const totalPages = Math.ceil(usuariosFiltrados.length / rowsPerPage) || 1;
        currentPageUsuario.textContent = currentPage;
        prevPageUsuario.disabled = currentPage === 1;
        nextPageUsuario.disabled = currentPage >= totalPages;
    }

    async function cargarUsuarios() {
        try {
            const res = await fetch("/api/admin/usuarios");
            const data = await res.json();
            if (data.ok) {
                usuariosData = data.usuarios;
                usuariosFiltrados = [...usuariosData];
                currentPage = 1;
                renderTabla();
            } else showToast("Error cargando usuarios", "error");
        } catch {
            showToast("Error de conexión", "error");
        }
    }

    // EDITAR Y ELIMINAR
    tablaUsuarios.addEventListener("click", async e => {
        const btn = e.target.closest("button");
        if (!btn) return;
        const id = btn.dataset.id;

        if (btn.classList.contains("btnEliminarBD")) {
            if (!confirm("¿Seguro que deseas eliminar este usuario?")) return;
            try {
                const res = await fetch(`/api/admin/usuario/${id}`, { method: "DELETE" });
                const result = await res.json();
                if (result.ok) {
                    showToast(result.msg, "ok");
                    await cargarUsuarios();
                } else showToast(result.msg, "error");
            } catch { showToast("Error de conexión", "error"); }
        }

        if (btn.classList.contains("btnEditar")) {
            const usuario = usuariosData.find(u => u.id == id);
            if (!usuario) return;
            editIdUsuario.value = usuario.id;
            editCedulaUsuario.value = usuario.cedula || "";
            editTelefonoUsuario.value = usuario.telefono || "";
            editRolUsuario.value = usuario.rol || "usuario";
            editModalUsuario.classList.add("active");
        }
    });

    // GUARDAR EDICIÓN (solo cedula, telefono y rol)
    formEditarUsuario.addEventListener("submit", async e => {
        e.preventDefault();
        const id = editIdUsuario.value;
        const actualizado = {
            cedula: editCedulaUsuario.value.trim(),
            telefono: editTelefonoUsuario.value.trim(),
            rol: editRolUsuario.value
        };

        try {
            const res = await fetch(`/api/admin/usuario/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(actualizado)
            });
            const result = await res.json();
            if (result.ok) {
                showToast("Usuario actualizado", "ok");
                editModalUsuario.classList.remove("active");
                await cargarUsuarios();
            } else showToast(result.msg, "error");
        } catch { showToast("Error de conexión", "error"); }
    });

    cancelEditUsuario.addEventListener("click", () => editModalUsuario.classList.remove("active"));

    // BUSCADOR
    buscadorUsuario.addEventListener("input", () => {
        const texto = buscadorUsuario.value.toLowerCase();
        usuariosFiltrados = usuariosData.filter(u =>
            u.nombre1.toLowerCase().includes(texto) ||
            u.apellido1.toLowerCase().includes(texto) ||
            u.correo.toLowerCase().includes(texto) ||
            (u.cedula && u.cedula.includes(texto))
        );
        currentPage = 1;
        renderTabla();
    });

    // PAGINACIÓN
    prevPageUsuario.addEventListener("click", () => { if (currentPage > 1) currentPage--; renderTabla(); });
    nextPageUsuario.addEventListener("click", () => {
        const totalPages = Math.ceil(usuariosFiltrados.length / rowsPerPage);
        if (currentPage < totalPages) currentPage++;
        renderTabla();
    });

    // CARGAR INICIAL
    cargarUsuarios();

    // Cerrar modal clic fuera del box
    editModalUsuario.addEventListener("click", (e) => {
        if (e.target === editModalUsuario) {
            editModalUsuario.classList.remove("active");
        }
    });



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
            window.location.href = "/admin/partidos/llaves";
        });
    }

    // Resize para responsive
    window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && sidebar) {
        sidebar.classList.remove("hidden");
        if (toggleIcon) toggleIcon.textContent = "menu";
    }
});



// FAB para mostrar sidebar
if (sidebarwindow.adFab && sidebar) {
    sidebarFab.addEventListener("click", () => {
        sidebar.classList.remove("hidden");

        if (toggleIcon) {
            toggleIcon.textContent = "menu";
        }
    });
}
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
