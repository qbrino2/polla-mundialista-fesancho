document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       VARIABLES GENERALES
    ===================================================== */
    const body = document.body;
    const header = document.querySelector("header");

    const loginBtn = document.querySelector(".login-btn");
    const popup = document.querySelector(".form-popup");
    const overlay = document.querySelector(".blur-bg-overlay");

    const signupLink = document.querySelector("#signup-link");
    const loginLink = document.querySelector("#login-link");

    const formCorreo = document.getElementById("form-correo");
    const formCodigo = document.getElementById("form-codigo");
    const msg = document.getElementById("msg");

        /* =====================================================
       MODAL TÉRMINOS Y CONDICIONES
    ===================================================== */
    const openTermsBtn = document.getElementById("openTerms");
    const termsModal = document.getElementById("termsModal");
    const closeTermsBtn = document.querySelector(".close-terms");
    const acceptTermsBtn = document.getElementById("acceptTermsBtn");
    const policyCheckbox = document.getElementById("policy");

    if (openTermsBtn && termsModal) {
        openTermsBtn.addEventListener("click", (e) => {
            e.preventDefault();
            termsModal.classList.add("active");
        });
    }

    if (closeTermsBtn && termsModal) {
        closeTermsBtn.addEventListener("click", () => {
            termsModal.classList.remove("active");
        });
    }

    if (acceptTermsBtn && termsModal) {
        acceptTermsBtn.addEventListener("click", () => {
            termsModal.classList.remove("active");
            if (policyCheckbox) {
                policyCheckbox.checked = true;
            }
        });
    }

    if (termsModal) {
        termsModal.addEventListener("click", (e) => {
            if (e.target === termsModal) {
                termsModal.classList.remove("active");
            }
        });
    }


    /* =====================================================
       NUEVO: MENÚ HAMBURGUESA
    ===================================================== */
    const hamburgerBtn = document.querySelector(".hamburger-btn");
    const navMenu = document.querySelector(".navbar .links");



    const heroLoginBtn = document.getElementById("heroLoginBtn");


if (heroLoginBtn && loginBtn) {
    heroLoginBtn.addEventListener("click", () => {
        loginBtn.click(); 
    });
}
    if (hamburgerBtn && navMenu) {
        // Abrir/cerrar menú al hacer clic en hamburguesa
        hamburgerBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            navMenu.classList.toggle("show-menu");
            
            // Cambiar ícono entre menú y cerrar
            const icon = hamburgerBtn.textContent;
            hamburgerBtn.textContent = icon === "menu" ? "close" : "menu";
        });

        // Cerrar menú al hacer clic en un enlace
        document.querySelectorAll(".navbar .links a").forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("show-menu");
                hamburgerBtn.textContent = "menu"; // Volver al ícono menú
            });
        });

        // Cerrar menú al hacer clic fuera
        document.addEventListener("click", (e) => {
            if (!navMenu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
                navMenu.classList.remove("show-menu");
                hamburgerBtn.textContent = "menu";
            }
        });

        // Prevenir que clicks dentro del menú lo cierren
        navMenu.addEventListener("click", (e) => {
            e.stopPropagation();
        });
    }

    /* =====================================================
       POPUP LOGIN / SIGNUP
    ===================================================== */
    if (loginBtn && popup && overlay) {

        const closeBtn = popup.querySelector(".close-btn");

        /* Abrir popup */
        loginBtn.addEventListener("click", () => {
            body.classList.add("show-popup");
            // Cerrar menú si está abierto
            if (navMenu) {
                navMenu.classList.remove("show-menu");
                if (hamburgerBtn) hamburgerBtn.textContent = "menu";
            }
        });

        /* Función cerrar popup */
        const closePopup = () => {
            body.classList.remove("show-popup");
            popup.classList.remove("show-signup");
        };

        /* Cerrar popup con botón */
        if (closeBtn) closeBtn.addEventListener("click", closePopup);

        /* Cerrar popup con overlay */
        overlay.addEventListener("click", closePopup);

        /* Cerrar popup con Escape */
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                closePopup();
                // También cerrar menú si está abierto
                if (navMenu && navMenu.classList.contains("show-menu")) {
                    navMenu.classList.remove("show-menu");
                    if (hamburgerBtn) hamburgerBtn.textContent = "menu";
                }
            }
        });

        /* Cambiar a signup */
        if (signupLink) {
            signupLink.addEventListener("click", (e) => {
                e.preventDefault();
                popup.classList.add("show-signup");
            });
        }

        /* Cambiar a login */
        if (loginLink) {
            loginLink.addEventListener("click", (e) => {
                e.preventDefault();
                popup.classList.remove("show-signup");
            });
        }
    }

    /* =====================================================
       TOGGLE PASSWORD
    ===================================================== */
    document.querySelectorAll(".toggle-password").forEach(icon => {
        icon.addEventListener("click", () => {
            const input = icon.parentElement.querySelector("input");
            if (!input) return;

            input.type = input.type === "password" ? "text" : "password";
            icon.textContent = input.type === "password" ? "visibility" : "visibility_off";
        });
    });

    /* =====================================================
       FLUJO CORREO → CÓDIGO
    ===================================================== */
    if (formCorreo) {
        const enviarBtn = formCorreo.querySelector("button[type='submit']");

        formCorreo.addEventListener("submit", async (e) => {
            e.preventDefault();

            if (enviarBtn.disabled) return;
            
            enviarBtn.disabled = true;
            let countdown = 60;
            const originalText = enviarBtn.textContent;
            enviarBtn.textContent = `⏳ ${countdown}s`;

            const timer = setInterval(() => {
                countdown--;
                enviarBtn.textContent = `⏳ ${countdown}s`;

                if (countdown <= 0) {
                    clearInterval(timer);
                    enviarBtn.disabled = false;
                    enviarBtn.textContent = originalText;
                }
            }, 1000);

            const formData = new FormData(formCorreo);

            try {
                const res = await fetch("/enviar_codigo", {
                    method: "POST",
                    body: formData
                });

                const data = await res.json();

                if (data.ok) {
                    msg.textContent = "✅ Código enviado a tu correo. Revisa por favor.";
                    formCorreo.style.display = "none";
                    formCodigo.style.display = "block";
                } else {
                    msg.textContent = "❌ " + data.msg;
                }
            } catch (error) {
                msg.textContent = "❌ Error al conectar con el servidor.";
            }
        });
    }

    if (formCodigo) {
        formCodigo.addEventListener("submit", async (e) => {
            e.preventDefault();

            const formData = new FormData(formCodigo);

            try {
                const res = await fetch("/verificar_codigo_ajax", {
                    method: "POST",
                    body: formData
                });

                const data = await res.json();

                if (data.ok) {
                    window.location.href = "/registro";
                } else {
                    msg.textContent = "❌ " + data.msg;
                }
            } catch (error) {
                msg.textContent = "❌ Error al verificar el código.";
            }
        });
    }

    /* =====================================================
       LOGIN FORM
    ===================================================== */
    const formLogin = document.getElementById("form-login");
    if (formLogin) {
        formLogin.addEventListener("submit", async (e) => {
            e.preventDefault();

            const form = e.target;
            const data = new FormData(form);

            try {
                const res = await fetch("/login", {
                    method: "POST",
                    body: data
                });

                const result = await res.json();

                if (result.ok) {
                    window.location.href = "/home";
                } else {
                    alert(result.msg);
                }
            } catch (error) {
                alert("❌ Error al conectar con el servidor.");
            }
        });
    }

    /* =====================================================
       NAVBAR ANIMACIÓN SCROLL
    ===================================================== */
    let lastScroll = 0;

    if (header) {
        window.addEventListener("scroll", () => {
            const currentScroll = window.scrollY;

            /* Navbar cambia color */
            if (currentScroll > 40) {
                header.classList.add("scrolled");
            } else {
                header.classList.remove("scrolled");
            }

            /* Navbar se esconde cuando bajas (solo en desktop) */
            if (window.innerWidth > 950) {
                if (currentScroll > lastScroll && currentScroll > 120) {
                    header.classList.add("hide-navbar");
                } else {
                    header.classList.remove("hide-navbar");
                }
            }

            lastScroll = currentScroll;
        });
    }

    /* =============================
       INDICADOR DE HORA ACTUAL
    ============================= */

    const updateTime = document.getElementById("update-time");

    if (updateTime) {
        const now = new Date();

        const formatted = now.toLocaleString("es-CO", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        });

        updateTime.textContent = formatted;
    }










});

