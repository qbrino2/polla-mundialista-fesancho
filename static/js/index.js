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
        hamburgerBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            navMenu.classList.toggle("show-menu");

            const icon = hamburgerBtn.textContent;
            hamburgerBtn.textContent = icon === "menu" ? "close" : "menu";
        });

        document.querySelectorAll(".navbar .links a").forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("show-menu");
                hamburgerBtn.textContent = "menu";
            });
        });

        document.addEventListener("click", (e) => {
            if (!navMenu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
                navMenu.classList.remove("show-menu");
                hamburgerBtn.textContent = "menu";
            }
        });

        navMenu.addEventListener("click", (e) => {
            e.stopPropagation();
        });
    }

    /* =====================================================
       POPUP LOGIN / SIGNUP
    ===================================================== */
    if (loginBtn && popup && overlay) {

        const closeBtn = popup.querySelector(".close-btn");

        loginBtn.addEventListener("click", () => {
            body.classList.add("show-popup");
            if (navMenu) {
                navMenu.classList.remove("show-menu");
                if (hamburgerBtn) hamburgerBtn.textContent = "menu";
            }
        });

        const closePopup = () => {
            body.classList.remove("show-popup");
            popup.classList.remove("show-signup");
        };

        if (closeBtn) closeBtn.addEventListener("click", closePopup);
        overlay.addEventListener("click", closePopup);

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                closePopup();
                if (navMenu && navMenu.classList.contains("show-menu")) {
                    navMenu.classList.remove("show-menu");
                    if (hamburgerBtn) hamburgerBtn.textContent = "menu";
                }
            }
        });

        if (signupLink) {
            signupLink.addEventListener("click", (e) => {
                e.preventDefault();
                popup.classList.add("show-signup");
            });
        }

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

            if (currentScroll > 40) {
                header.classList.add("scrolled");
            } else {
                header.classList.remove("scrolled");
            }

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

    /* =====================================================
       ANIMACIÓN ENTRADA PARA LAS REGLAS
    ===================================================== */
    const cards = document.querySelectorAll(".rule-card");

    if (cards.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.2
        });

        cards.forEach(card => observer.observe(card));
    }

    /* =====================================================
       CERRAR MENÚ AL REDIMENSIONAR
    ===================================================== */
    window.addEventListener("resize", () => {
        if (window.innerWidth > 950) {
            if (navMenu) {
                navMenu.classList.remove("show-menu");
                if (hamburgerBtn) hamburgerBtn.textContent = "menu";
            }
        }
    });

    /* =====================================================
       COUNTDOWN MUNDIAL 2026
    ===================================================== */
    const mundialDate = new Date("June 11, 2026 14:00:00").getTime();

    const countdownInterval = setInterval(() => {
        const now = new Date().getTime();
        const distance = mundialDate - now;

        if (distance < 0) {
            clearInterval(countdownInterval);
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById("days").textContent = days;
        document.getElementById("hours").textContent = hours;
        document.getElementById("minutes").textContent = minutes;
        document.getElementById("seconds").textContent = seconds;
    }, 1000);

    /* =====================================================
       CONTADOR ANIMADO ESTADÍSTICAS
    ===================================================== */
    const counters = document.querySelectorAll(".counter");
    const speed = 200;

    counters.forEach(counter => {
        const animate = () => {
            const value = +counter.getAttribute("data-target");
            const data = +counter.innerText;
            const time = value / speed;

            if (data < value) {
                counter.innerText = Math.ceil(data + time);
                setTimeout(animate, 20);
            } else {
                counter.innerText = value.toLocaleString();
            }
        };
        animate();
    });

    /* ================= GENERADOR DE PARTÍCULAS ================= */
    const particlesContainer = document.querySelector(".particles");

    if (particlesContainer) {
        for (let i = 0; i < 25; i++) {
            const particle = document.createElement("div");
            particle.classList.add("particle");

            particle.style.left = Math.random() * 100 + "%";
            particle.style.animationDuration = (6 + Math.random() * 8) + "s";
            particle.style.animationDelay = Math.random() * 5 + "s";

            particlesContainer.appendChild(particle);
        }
    }

});