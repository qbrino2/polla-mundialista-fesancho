document.addEventListener("DOMContentLoaded", () => {

    const grid = document.getElementById("matchesGrid");
    const saveBtn = document.getElementById("saveBtn");
    const fase = document.body.dataset.fase.toLowerCase();

    const partidos = JSON.parse(
        document.getElementById("partidos-data").textContent
    );

    function calcularHoraLimite(fecha, hora) {
        const partidoDate = new Date(`${fecha}T${hora}:00`);
        partidoDate.setHours(partidoDate.getHours() - 1);
        return partidoDate;
    }

    function formatoBonito(fecha, hora) {
        const d = new Date(`${fecha}T${hora}:00`);
        return d.toLocaleString("es-CO", {
            weekday: "short",
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    partidos.forEach(p => {

        const limite = calcularHoraLimite(p.fecha, p.hora);
        const ahora = new Date();
        const bloqueado = ahora > limite;

        const card = document.createElement("div");
        card.classList.add("match-card");

        card.dataset.partidoId = p.id;
        card.dataset.bloqueado = bloqueado;

        card.innerHTML = `
            <div class="match-top">
                <h3>${formatoBonito(p.fecha, p.hora)}</h3>
                <span>${p.fase}</span>
            </div>

            <div class="match-body">
                <div class="team">
                    <img src="${p.local_bandera}" alt="bandera">
                    <p>${p.local}</p>
                </div>

                <div class="score-box">
                    <input type="number" min="0" max="20"
                        ${bloqueado ? "disabled" : ""}
                        class="gol-a"
                        id="local_${p.id}">
                    <span>VS</span>
                    <input type="number" min="0" max="20"
                        ${bloqueado ? "disabled" : ""}
                        class="gol-b"
                        id="visit_${p.id}">
                </div>

                <div class="team" style="justify-content:flex-end;">
                    <p>${p.visitante}</p>
                    <img src="${p.visitante_bandera}" alt="bandera">
                </div>
            </div>

            <div class="match-footer">
                <p>${bloqueado ? "Predicción cerrada" : "Predicción habilitada"}</p>
                <p>Hora límite:
                    <b>${limite.toLocaleTimeString("es-CO", {
                        hour: "2-digit",
                        minute: "2-digit"
                    })}</b>
                </p>
            </div>
        `;

        grid.appendChild(card);
    });

    // Después del forEach que genera las cards
    if (partidos.length === 0) {
        mostrarModalSinPartidos();
    }

    // CARGAR APUESTAS
    fetch(`/api/apuestas/eliminatorias/${fase}`)
        .then(res => res.json())
        .then(apuestas => {
            apuestas.forEach(ap => {
                const card = document.querySelector(
                    `.match-card[data-partido-id="${ap.partido_id}"]`
                );

                if (card && card.dataset.bloqueado === "false") {
                    card.querySelector(".gol-a").value = ap.prediccion_goles_a;
                    card.querySelector(".gol-b").value = ap.prediccion_goles_b;
                }
            });
        });

    saveBtn.addEventListener("click", () => {

    const apuestas = [];

    document.querySelectorAll(".match-card").forEach(card => {
        if (card.dataset.bloqueado === "true") return;

        const golesA = card.querySelector(".gol-a").value;
        const golesB = card.querySelector(".gol-b").value;

        if (golesA !== "" && golesB !== "") {
            apuestas.push({
                partido_id: card.dataset.partidoId,
                goles_a: golesA,
                goles_b: golesB
            });
        }
    });

    if (apuestas.length === 0) {
        mostrarToast("No hay predicciones para guardar.", "error");
        return;
    }

    fetch("/api/apuestas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(apuestas)
})
.then(res => res.json())
.then(data => {
    mostrarToast(data.message || "Predicciones guardadas exitosamente", "exito");
})
.catch(() => mostrarToast("Error de conexión. Intente nuevamente.", "error"));

});

 // Este script actualizaría el contador si tienes los datos
    document.addEventListener('DOMContentLoaded', function() {
        try {
            const partidosData = document.getElementById('partidos-data');
            if (partidosData) {
                const partidos = JSON.parse(partidosData.textContent);
                const partidosCount = document.querySelector('.group-title div:first-child span:last-child');
                if (partidosCount && partidos.length) {
                    partidosCount.textContent = partidos.length + ' PARTIDOS';
                }
            }
        } catch(e) {
            console.log('No se pudo cargar el contador de partidos');
        }
    });

    // Animación sutil para las tarjetas
        const cards = document.querySelectorAll('.match-card');
        cards.forEach((card, index) => {
            card.style.animation = `fadeInUp 0.5s ease forwards ${index * 0.1}s`;
        });


function mostrarToast(mensaje, tipo = "exito") {
    const toast = document.getElementById("toast");
    const overlay = document.getElementById("toast-overlay");
    const toastText = document.getElementById("toast-text");

    // Setear mensaje
    toastText.textContent = mensaje;

    // Quitar clase hidden
    toast.classList.remove("hidden");
    overlay.classList.remove("hidden");

    // Quitar clases previas de tipo
    toast.classList.remove("exito", "error");
    toast.classList.add(tipo);

    // Agregar la clase show
    toast.classList.add("show");
    overlay.classList.add("show");

    // Cerrar automáticamente después de 3s
    setTimeout(() => {
        toast.classList.remove("show");
        overlay.classList.remove("show");

        // Volver a ocultar completamente
        setTimeout(() => {
            toast.classList.add("hidden");
            overlay.classList.add("hidden");
        }, 350); // coincide con la transición CSS
    }, 3000);
}

// Cerrar al hacer click en X
document.getElementById("toast-close").addEventListener("click", () => {
    const toast = document.getElementById("toast");
    const overlay = document.getElementById("toast-overlay");
    toast.classList.remove("show");
    overlay.classList.remove("show");
    setTimeout(() => {
        toast.classList.add("hidden");
        overlay.classList.add("hidden");
    }, 350);
});


 // ===============================
    // MODAL LOGOUT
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

    logoutModal.addEventListener("click", (e) => {
        if (e.target === logoutModal) {
            logoutModal.classList.remove("active");
        }
    });



function mostrarModalSinPartidos() {
    const modal = document.createElement("div");
    modal.id = "modalSinPartidos";
    modal.style.cssText = `
        position: fixed; inset: 0;
        background: rgba(0,0,0,0.85);
        backdrop-filter: blur(8px);
        display: flex; justify-content: center; align-items: center;
        z-index: 9999; padding: 20px;
        animation: fadeInUp 0.4s ease forwards;
    `;

    modal.innerHTML = `
        <div style="
            background: linear-gradient(165deg, #181818, #0e0e0e);
            border: 1px solid rgba(255,215,0,0.3);
            border-radius: 24px;
            padding: 44px 36px 36px;
            max-width: 480px; width: 100%;
            text-align: center;
            box-shadow: 0 30px 80px rgba(0,0,0,0.8);
            position: relative; overflow: hidden;
        ">
            <!-- línea dorada top -->
            <div style="
                position: absolute; top: 0; left: 50%;
                transform: translateX(-50%);
                width: 55%; height: 1px;
                background: linear-gradient(90deg, transparent, rgba(255,215,0,0.7), transparent);
            "></div>

            <!-- ícono -->
            <div style="
                width: 72px; height: 72px; border-radius: 50%;
                background: rgba(255,215,0,0.08);
                border: 1px solid rgba(255,215,0,0.3);
                display: flex; align-items: center; justify-content: center;
                margin: 0 auto 22px;
            ">
                <span class="material-symbols-rounded" style="font-size:34px; color:#FFD700;">lock_clock</span>
            </div>

            <h3 style="color:#FFD700; font-size:1.3rem; font-weight:800; margin-bottom:12px;">
                Esta fase aún no está disponible
            </h3>

            <p style="color:rgba(255,255,255,0.55); font-size:0.88rem; line-height:1.8; margin-bottom:24px;">
                A medida que se vayan jugando los partidos, esta fase se habilitará para hacer tus predicciones.<br><br>
                <span style="color:#FFD700; font-weight:700;">
                    <span class="material-symbols-rounded" style="font-size:15px; vertical-align:middle;">schedule</span>
                    Recuerda: debes apostar al menos 1 hora antes del inicio de cada partido.
                </span>
            </p>

            <a href="/fases" style="
                display: inline-flex; align-items: center; gap: 8px;
                padding: 13px 28px; border-radius: 14px;
                background: linear-gradient(135deg, #FFD700, #c9a000);
                color: #000; font-weight: 800; font-size: 0.92rem;
                text-decoration: none; letter-spacing: 0.4px;
                box-shadow: 0 10px 30px rgba(255,215,0,0.3);
                transition: transform 0.25s, box-shadow 0.25s;
            "
            onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 16px 40px rgba(255,215,0,0.5)'"
            onmouseout="this.style.transform=''; this.style.boxShadow='0 10px 30px rgba(255,215,0,0.3)'"
            >
                <span class="material-symbols-rounded" style="font-size:18px;">arrow_back</span>
                Volver a Fases
            </a>
        </div>
    `;

    document.body.appendChild(modal);
}

});
