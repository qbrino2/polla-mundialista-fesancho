function abrirLogout() {
    document.getElementById("logoutModal").classList.add("active");
}

function cerrarLogout() {
    document.getElementById("logoutModal").classList.remove("active");
}


const partidos = JSON.parse(document.getElementById("partidos-data").textContent);

console.log("Partidos cargados:", partidos);


async function guardarApuesta(partidoId, golesA, golesB, clasifica) {
    const response = await fetch("/api/guardar_apuesta_llaves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            partido_id: partidoId,
            goles_a: golesA,
            goles_b: golesB,
            clasifica: clasifica
        })
    });

    return response.json();
}


async function guardarTodo() {
    const cards = document.querySelectorAll(".match-card");

    let errores = 0;
    let guardadas = 0;

    for (const card of cards) {
        const partidoId = card.dataset.partidoId;

        const golesA = card.querySelector(".goles-a").value;
        const golesB = card.querySelector(".goles-b").value;
        const clasifica = card.querySelector(".clasifica-select").value;

        if (golesA === "" || golesB === "" || clasifica === "") {
            continue; // no guardamos si está incompleto
        }

        const data = await guardarApuesta(partidoId, golesA, golesB, clasifica);

        if (data.success) {
            guardadas++;
            card.style.border = "1px solid rgba(0,255,0,0.35)";
        } else {
            errores++;
            card.style.border = "1px solid rgba(255,0,0,0.35)";
            console.log("Error partido", partidoId, data.message);
        }
    }

    if (guardadas === 0 && errores === 0) {
        alert("No hay apuestas completas para guardar.");
        return;
    }

    if (errores > 0) {
        alert(`Guardadas: ${guardadas}\nErrores: ${errores}\nMira la consola para detalles.`);
    } else {
        alert(`✅ Guardadas correctamente: ${guardadas}`);
    }
}
