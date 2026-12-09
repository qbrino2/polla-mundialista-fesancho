document.addEventListener("DOMContentLoaded", () => {

    /* ============================================
       REFERENCIAS
    ============================================ */
    const form          = document.getElementById("registroForm");
    const cedulaInput   = document.getElementById("cedula");
    const telefonoInput = document.getElementById("telefono");
    const passwordInput = document.getElementById("password");
    const confirmInput  = document.getElementById("confirm_password");
    const modal         = document.getElementById("confirmModal");
    const confirmYes    = document.getElementById("confirmYes");
    const confirmNo     = document.getElementById("confirmNo");
    const matchEl       = document.getElementById("matchIndicator");
    const strengthLabel = document.getElementById("strengthLabel");
    const bars          = ["sb1","sb2","sb3","sb4"].map(id => document.getElementById(id));

    /* ============================================
       UTILIDAD — SOLO NÚMEROS EN UN INPUT
       Bloquea cualquier tecla que no sea dígito,
       Backspace, Delete, Tab, flechas, Ctrl/Cmd+A/C/V/X
    ============================================ */
    function soloNumerosKeydown(e) {
        const allowed = [
            "Backspace","Delete","Tab","Escape","Enter",
            "ArrowLeft","ArrowRight","ArrowUp","ArrowDown",
            "Home","End"
        ];
        if (allowed.includes(e.key)) return;
        if ((e.ctrlKey || e.metaKey) && ["a","c","v","x","z"].includes(e.key.toLowerCase())) return;
        if (!/^\d$/.test(e.key)) e.preventDefault();
    }

    function soloNumerosPaste(e) {
        e.preventDefault();
        const text = (e.clipboardData || window.clipboardData).getData("text");
        const clean = text.replace(/\D/g, "");
        const max   = parseInt(e.target.getAttribute("maxlength") || "999");
        const start = e.target.selectionStart;
        const end   = e.target.selectionEnd;
        const current = e.target.value;
        const next = (current.slice(0, start) + clean + current.slice(end)).slice(0, max);
        e.target.value = next;
        e.target.dispatchEvent(new Event("input"));
    }

    /* Aplicar bloqueo a cédula y celular */
    [cedulaInput, telefonoInput].forEach(input => {
        input.addEventListener("keydown", soloNumerosKeydown);
        input.addEventListener("paste",   soloNumerosPaste);
        /* Por si acaso llega algo por otro medio (autocompletar) */
        input.addEventListener("input", function () {
            const limpio = this.value.replace(/\D/g, "");
            if (this.value !== limpio) this.value = limpio;
        });
    });

    /* ============================================
       TOAST
    ============================================ */
    function showMessage(text, type = "error") {
        let container = document.querySelector(".registro-msg-container");
        if (!container) {
            container = document.createElement("div");
            container.className = "registro-msg-container";
            document.body.appendChild(container);
        }
        const msg = document.createElement("div");
        msg.className = `registro-msg ${type}`;
        msg.textContent = text;
        container.appendChild(msg);
        requestAnimationFrame(() => requestAnimationFrame(() => msg.classList.add("show")));
        setTimeout(() => {
            msg.classList.remove("show");
            setTimeout(() => msg.remove(), 500);
        }, 3800);
    }

    /* ============================================
       TOGGLE CONTRASEÑA
    ============================================ */
    document.querySelectorAll(".toggle-password").forEach(btn => {
        btn.addEventListener("click", () => {
            const input = btn.closest(".input-wrapper").querySelector("input");
            const icon  = btn.querySelector(".material-symbols-rounded");
            if (!input) return;
            const oculta = input.type === "password";
            input.type   = oculta ? "text" : "password";
            icon.textContent = oculta ? "visibility_off" : "visibility";
        });
    });

    /* ============================================
       VALIDACIONES
    ============================================ */
    const validateCedula   = v => /^\d{5,12}$/.test(v.trim());
    const validateTelefono = v => /^3\d{9}$/.test(v.trim());
    const validatePassword = v => /^(?=.*[A-Z])(?=.*\d).{6,}$/.test(v);
    const validateConfirm  = v => v === passwordInput.value;

    /* Helpers de estado visual */
    function setFieldState(input, statusId, isValid, hasValue) {
        const statusEl = document.getElementById(statusId);
        input.classList.toggle("is-valid",   hasValue && isValid);
        input.classList.toggle("is-invalid", hasValue && !isValid);
        if (statusEl) {
            statusEl.textContent = isValid ? "check_circle" : "cancel";
            statusEl.className   = "input-status material-symbols-rounded" +
                (hasValue ? (isValid ? " show-ok" : " show-err") : "");
        }
    }

    /* ── Cédula ── */
    cedulaInput.addEventListener("input", function () {
        setFieldState(this, "status-cedula", validateCedula(this.value), this.value.length > 0);
    });

    /* ── Celular ── */
    telefonoInput.addEventListener("input", function () {
        setFieldState(this, "status-telefono", validateTelefono(this.value), this.value.length > 0);
    });

    /* ── Fortaleza contraseña ── */
    const strengthColors = ["#e63946", "#f4a261", "#2a9d8f", "#00c896"];
    const strengthTexts  = ["Muy débil", "Regular", "Buena", "Fuerte 💪"];

    function getStrength(pw) {
        let s = 0;
        if (pw.length >= 6)                              s++;
        if (/[A-Z]/.test(pw))                            s++;
        if (/\d/.test(pw))                               s++;
        if (pw.length >= 10 && /[^A-Za-z\d]/.test(pw))  s++;
        return s;
    }

    passwordInput.addEventListener("input", function () {
        const pw    = this.value;
        const score = getStrength(pw);
        const color = strengthColors[score - 1] || "#e63946";

        bars.forEach((bar, i) => {
            bar.style.background = i < score ? color : "#1a1a1a";
            bar.style.boxShadow  = i < score ? `0 0 8px ${color}70, 0 0 2px ${color}` : "none";
        });

        if (pw) {
            strengthLabel.textContent = strengthTexts[score - 1] || "Muy débil";
            strengthLabel.style.color = color;
        } else {
            strengthLabel.textContent = "—";
            strengthLabel.style.color = "#444";
        }

        this.style.borderColor = "";
        this.classList.toggle("is-valid",   pw.length > 0 && validatePassword(pw));
        this.classList.toggle("is-invalid", pw.length > 0 && !validatePassword(pw));

        if (confirmInput.value) updateMatch();
    });

    /* ── Coincidencia ── */
    confirmInput.addEventListener("input", updateMatch);

    function updateMatch() {
        const cf = confirmInput.value;
        if (!cf) {
            matchEl.innerHTML = "";
            matchEl.className = "match-indicator";
            confirmInput.classList.remove("is-valid","is-invalid");
            return;
        }
        const ok = validateConfirm(cf);
        confirmInput.classList.toggle("is-valid",   ok);
        confirmInput.classList.toggle("is-invalid", !ok);
        matchEl.className = "match-indicator " + (ok ? "ok-bg" : "err-bg");
        matchEl.innerHTML = ok
            ? `<span class="material-symbols-rounded match-ok">check_circle</span>
               <span class="match-ok">Las contraseñas coinciden ✓</span>`
            : `<span class="material-symbols-rounded match-err">cancel</span>
               <span class="match-err">No coinciden aún</span>`;
    }

    /* ============================================
       SUBMIT → VALIDAR → MODAL
    ============================================ */
    form.addEventListener("submit", e => {
        e.preventDefault();

        const cedula   = cedulaInput.value.trim();
        const telefono = telefonoInput.value.trim();
        const password = passwordInput.value;
        const confirm  = confirmInput.value;
        const correo   = form.correo.value;

        if (!validateCedula(cedula)) {
            showMessage("🆔 Ingresa una cédula válida (5 a 12 dígitos).", "error");
            cedulaInput.focus(); return;
        }
        if (!validateTelefono(telefono)) {
            showMessage("📱 El celular debe tener 10 dígitos y empezar por 3.", "error");
            telefonoInput.focus(); return;
        }
        if (!validatePassword(password)) {
            showMessage("🔒 La contraseña debe tener al menos 6 caracteres, una mayúscula y un número.", "error");
            passwordInput.focus(); return;
        }
        if (!validateConfirm(confirm)) {
            showMessage("⚠️ Las contraseñas no coinciden.", "error");
            confirmInput.focus(); return;
        }

        /* Poblar resumen */
        document.getElementById("confirmSummary").innerHTML = `
            <div class="cs-row">
                <span class="cs-key"><span class="material-symbols-rounded">mail</span>Correo</span>
                <span class="cs-val">${correo}</span>
            </div>
            <div class="cs-row">
                <span class="cs-key"><span class="material-symbols-rounded">badge</span>Cédula</span>
                <span class="cs-val">${cedula}</span>
            </div>
            <div class="cs-row">
                <span class="cs-key"><span class="material-symbols-rounded">phone_android</span>Celular</span>
                <span class="cs-val">${telefono}</span>
            </div>
            <div class="cs-row">
                <span class="cs-key"><span class="material-symbols-rounded">lock</span>Contraseña</span>
                <span class="cs-val">••••••••</span>
            </div>
        `;

        modal.classList.add("show");
    });

    /* ============================================
       MODAL — BOTONES
    ============================================ */
    confirmYes.addEventListener("click", () => {
        modal.classList.remove("show");
        form.submit();
    });

    confirmNo.addEventListener("click", () => modal.classList.remove("show"));

    modal.addEventListener("click", e => {
        if (e.target === modal) modal.classList.remove("show");
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && modal.classList.contains("show"))
            modal.classList.remove("show");
    });

});