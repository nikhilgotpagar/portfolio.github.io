(function () {
    // ===== TOP NAV + SCROLL SYNC =====
    const navLinks = document.querySelectorAll(".top-nav__link");
    const homeRailLinks = document.querySelectorAll(".home-nav-rail a");
    const sections = document.querySelectorAll("section[id], header[id]");
    const topNav = document.querySelector(".top-nav");
    const visitThanks = document.querySelector("#visit-thanks");
    const navToggle = document.querySelector(".top-nav__toggle");
    const navMenu = document.querySelector(".top-nav__menu");
    let visitThanksShown = false;

    function updateScrollProgress() {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;
        if (topNav) topNav.style.setProperty("--scroll-progress", progress.toString());
        const ambientX = 40 + progress * 35;
        const ambientY = 24 + Math.sin(progress * Math.PI) * 28;
        const root = document.documentElement;
        root.style.setProperty("--ambient-x", `${ambientX.toFixed(1)}%`);
        root.style.setProperty("--ambient-y", `${ambientY.toFixed(1)}%`);
        root.style.setProperty("--ambient-strength", (0.35 + progress * 0.55).toFixed(3));
        if (maxScroll > 0 && progress >= 0.995) showVisitThanks();
    }

    function showVisitThanks() {
        if (!visitThanks || visitThanksShown) return;
        visitThanksShown = true;
        visitThanks.setAttribute("aria-hidden", "false");

        const confetti = visitThanks.querySelector(".visit-thanks__confetti");
        if (confetti) {
            const colors = ["#60a5fa", "#34d399", "#fbbf24", "#f472b6", "#a78bfa"];
            for (let i = 0; i < 28; i++) {
                const piece = document.createElement("span");
                const angle = ((200 + (i * 140) / 27) * Math.PI) / 180;
                const distance = 85 + ((i * 37) % 90);
                piece.style.setProperty("--burst-x", `${Math.round(Math.cos(angle) * distance)}px`);
                piece.style.setProperty("--burst-y", `${Math.round(Math.sin(angle) * distance)}px`);
                piece.style.setProperty("--burst-rotation", `${(i * 137) % 720}deg`);
                piece.style.setProperty("--burst-delay", `${(i % 7) * 18}ms`);
                piece.style.setProperty("--burst-color", colors[i % colors.length]);
                confetti.appendChild(piece);
            }
        }

        visitThanks.classList.add("is-visible");
        window.setTimeout(() => {
            visitThanks.classList.add("is-hiding");
            window.setTimeout(() => {
                visitThanks.classList.remove("is-visible");
                visitThanks.classList.remove("is-hiding");
                visitThanks.setAttribute("aria-hidden", "true");
                if (confetti) confetti.replaceChildren();
            }, 250);
        }, 3500);
    }

    function setActiveNav(sectionId) {
        navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.dataset.id === sectionId);
        });
        homeRailLinks.forEach((link) => {
            link.classList.toggle("is-active", link.dataset.homeSection === sectionId);
        });
    }

    if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
            const open = navMenu.classList.toggle("is-open");
            navToggle.setAttribute("aria-expanded", open ? "true" : "false");
            navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
            navToggle.querySelector("i").className = open ? "fas fa-times" : "fas fa-bars";
        });
    }

    // Smooth hash links (nav + in-page CTAs)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (e) => {
            const id = anchor.getAttribute("href").slice(1);
            const target = document.getElementById(id);
            if (target) {
                e.preventDefault();
                const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? "auto"
                    : "smooth";
                target.scrollIntoView({ behavior, block: "start" });
                if (navMenu) {
                    navMenu.classList.remove("is-open");
                    if (navToggle) {
                        navToggle.setAttribute("aria-expanded", "false");
                        navToggle.setAttribute("aria-label", "Open menu");
                        const icon = navToggle.querySelector("i");
                        if (icon) icon.className = "fas fa-bars";
                    }
                }
            }
        });
    });

    window.addEventListener(
        "scroll",
        () => {
            updateScrollProgress();
            let currentSection = "home";

            sections.forEach((section) => {
                const sectionTop = section.offsetTop;
                if (window.scrollY >= sectionTop - 200) {
                    currentSection = section.getAttribute("id");
                }
            });

            setActiveNav(currentSection);
        },
        { passive: true }
    );
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    updateScrollProgress();

    // ===== THEME TOGGLE SYSTEM (light → professional → gaming) =====
    function initTheme() {
        const themeBtn = document.querySelector(".theme-btn");

        if (!themeBtn) {
            console.error("Theme button not found");
            return;
        }

        let currentTheme = localStorage.getItem("theme") || "professional";
        const themes = ["professional", "gaming", "light"];

        if (!themes.includes(currentTheme)) {
            currentTheme = "professional";
        }

        applyTheme(currentTheme);

        function applyTheme(theme) {
            document.body.classList.remove("light-mode", "gaming-mode", "professional-mode");

            if (theme === "light") {
                document.body.classList.add("light-mode");
            } else if (theme === "gaming") {
                document.body.classList.add("gaming-mode");
            } else {
                document.body.classList.add("professional-mode");
            }

            localStorage.setItem("theme", theme);
            currentTheme = theme;
            updateThemeIndicator();
            document.dispatchEvent(new Event("portfolio:themechange"));
        }

        function updateThemeIndicator() {
            const themeLabels = {
                professional: "Dark Blue — click for Gaming",
                gaming: "Gaming — click for Light",
                light: "Light — click for Dark Blue",
            };
            themeBtn.title = themeLabels[currentTheme] || "Toggle theme";

            const icon = themeBtn.querySelector("i");
            if (icon) {
                if (currentTheme === "light") {
                    icon.className = "fas fa-sun";
                } else if (currentTheme === "gaming") {
                    icon.className = "fas fa-gamepad";
                } else {
                    icon.className = "fas fa-moon";
                }
            }
        }

        function cycleTheme() {
            const currentIndex = themes.indexOf(currentTheme);
            const nextTheme = themes[(currentIndex + 1) % themes.length];

            document.body.style.opacity = "0.85";
            setTimeout(() => {
                applyTheme(nextTheme);
                document.body.style.opacity = "1";
            }, 120);
        }

        themeBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            cycleTheme();
        });

        themeBtn.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                cycleTheme();
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initTheme);
    } else {
        initTheme();
    }

    function initGenAiPreview() {
        const preview = document.querySelector(".genai-preview");
        const prompt = document.querySelector(".genai-preview__prompt");
        const answer = document.querySelector(".genai-preview__answer");
        if (!preview || !prompt || !answer) return;

        const examples = [
            {
                prompt: "How did you meet a 120 ms p95 latency target?",
                answer: "At JPMorganChase, I redesigned the request path and replaced three AWS calls with one call to the mainframe system of record, cutting p95 latency from ~250 ms to ~120 ms (52%).",
            },
            {
                prompt: "How did you balance scalability and resilience during the AWS migration?",
                answer: "I migrated Spring Boot services to ECS Fargate with Terraform, elastic scaling, multi-region deployment, and blue-green releases—balancing capacity, availability, and low-disruption rollouts.",
            },
            {
                prompt: "How did event-driven design support millions of daily events?",
                answer: "I performance-tuned a Kafka event-driven system processing millions of events daily. It decoupled distributed services and enabled asynchronous, high-throughput processing.",
            },
            {
                prompt: "How did you validate LLM extraction for financial workflows?",
                answer: "I combined configurable prompts with business rules and JSON Schema validation in a FastAPI, Docling, and Azure OpenAI pipeline, reaching 97% extraction accuracy and daily operations adoption.",
            },
            {
                prompt: "How do you validate changes before a production rollout?",
                answer: "I used component, integration, and load tests with Hoverfly, AWS Simulator, Cucumber, JMeter, and BlazeMeter, paired with production observability and blue-green deployments to reduce release risk.",
            },
            {
                prompt: "How did you evaluate architectural trade-offs across teams?",
                answer: "In cross-team design reviews, I evaluated implementation approaches and integration patterns, then drove decisions that improved distributed-service scalability and maintainability.",
            },
            {
                prompt: "What measurable improvement have you delivered beyond your current role?",
                answer: "At Cybage, I automated supply-chain workflows across distributed warehouse systems, reducing manual operational effort by 75% while improving efficiency and reliability.",
            },
            {
                prompt: "How do you approach production incidents in distributed systems?",
                answer: "At Cybage, I owned production support, analyzed logs, and troubleshot across components and servers, then applied targeted optimizations and scripts to improve throughput and stability.",
            },
        ];

        let exampleIndex = 0;
        let sequenceTimer = null;
        let typingTimer = null;
        const thinking = answer.parentElement.querySelector(".genai-preview__thinking");

        function clearSequence() {
            if (sequenceTimer !== null) {
                window.clearTimeout(sequenceTimer);
                sequenceTimer = null;
            }
            if (typingTimer !== null) {
                window.clearInterval(typingTimer);
                typingTimer = null;
            }
        }

        function typeText(element, text, done, baseDelay = 18) {
            let index = 0;
            element.textContent = "";
            element.classList.add("is-typing");

            typingTimer = window.setInterval(() => {
                index += 1;
                element.textContent = text.slice(0, index);

                if (index >= text.length) {
                    window.clearInterval(typingTimer);
                    typingTimer = null;
                    element.classList.remove("is-typing");
                    if (done) done();
                }
            }, baseDelay);
        }

        function showExample() {
            clearSequence();
            const example = examples[exampleIndex];
            exampleIndex = (exampleIndex + 1) % examples.length;

            prompt.classList.remove("is-typing");
            answer.classList.remove("is-typing");
            prompt.textContent = "";
            answer.textContent = "";
            if (thinking) thinking.hidden = true;
            preview.classList.add("is-transitioning");

            window.requestAnimationFrame(() => {
                preview.classList.remove("is-transitioning");
                typeText(prompt, example.prompt, () => {
                    if (thinking) thinking.hidden = false;

                    sequenceTimer = window.setTimeout(() => {
                        if (thinking) thinking.hidden = true;
                        typeText(answer, example.answer, () => {
                            sequenceTimer = window.setTimeout(showExample, 4000);
                        }, 10);
                    }, 350);
                }, 16);
            });
        }

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            prompt.textContent = examples[0].prompt;
            answer.textContent = examples[0].answer;
            let staticIndex = 1;
            window.setInterval(() => {
                if (!document.hidden) {
                    prompt.textContent = examples[staticIndex].prompt;
                    answer.textContent = examples[staticIndex].answer;
                    staticIndex = (staticIndex + 1) % examples.length;
                }
            }, 4000);
        } else {
            showExample();
        }
    }

    initGenAiPreview();
    document.documentElement.style.scrollBehavior = "smooth";

    // ===== SCROLL REVEALS =====
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                entry.target.style.animation = "slideInUp 0.6s ease-out forwards";
            }
        });
    }, observerOptions);

    document
        .querySelectorAll(
            ".about-item, .timeline-item, .tech-category, .core-skill, .cert-chip"
        )
        .forEach((el) => observer.observe(el));

    // Soft hover — uses theme accent via CSS; avoid hardcoded blue shadows
    document.querySelectorAll(".core-skill, .about-item, .tech-category").forEach((card) => {
        card.addEventListener("mouseenter", function () {
            this.style.transform = "translateY(-4px)";
        });
        card.addEventListener("mouseleave", function () {
            this.style.transform = "";
        });
    });

    // ===== CONTACT FORM =====
    const contactForm = document.getElementById("contact-form");
    if (contactForm) {
        contactForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const submitBtn = document.getElementById("submit-btn");
            const originalText = submitBtn.innerHTML;
            if (typeof emailjs === "undefined") {
                alert("The contact form is not configured yet. Please email me directly.");
                return;
            }

            try {
                submitBtn.innerHTML =
                    '<span class="btn-text">Sending...</span><span class="btn-icon"><i class="fas fa-spinner"></i></span>';
                submitBtn.disabled = true;

                const response = await emailjs.sendForm(
                    "YOUR_EMAILJS_SERVICE_ID",
                    "YOUR_EMAILJS_TEMPLATE_ID",
                    contactForm
                );

                if (response.status === 200) {
                    submitBtn.innerHTML =
                        '<span class="btn-text">Sent</span><span class="btn-icon"><i class="fas fa-check"></i></span>';
                    contactForm.reset();

                    setTimeout(() => {
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                    }, 2000);
                }
            } catch (error) {
                console.error("Error sending message:", error);
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                alert("Failed to send message. Please try again or email me directly.");
            }
        });
    }

    function initHomeAmbient() {
        const hero = document.querySelector(".home-cyber");
        const canvas = document.querySelector(".home-ambient");
        if (!hero || !canvas) return;

        const context = canvas.getContext("2d");
        if (!context) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        const particles = [];
        let width = 0;
        let height = 0;
        let pixelRatio = 1;
        let color = "#38bdf8";
        let previousTime = 0;
        let frameId = 0;
        let pointerX = -1000;
        let pointerY = -1000;
        let pointerFrame = 0;
        let isInView = true;
        let heroBounds;

        function resize() {
            const rect = hero.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            const targetPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            const pixelBudgetRatio = Math.sqrt(8_000_000 / Math.max(width * height, 1));
            pixelRatio = Math.min(targetPixelRatio, pixelBudgetRatio);
            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);
            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            particles.length = 0;
            const count = width < 700 ? 10 : width < 1100 ? 16 : 22;
            for (let index = 0; index < count; index += 1) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.07,
                    vy: (Math.random() - 0.5) * 0.055,
                    radius: 0.55 + Math.random() * 0.9,
                    phase: Math.random() * Math.PI * 2,
                });
            }
        }

        function drawGrid(timestamp) {
            const spacing = width < 700 ? 56 : 72;
            const drift = reduceMotion ? 0 : (timestamp / 90) % spacing;
            context.save();
            context.beginPath();
            for (let x = -spacing + drift; x < width + spacing; x += spacing) {
                context.moveTo(x, 0);
                context.lineTo(x, height);
            }
            for (let y = -spacing + drift * 0.65; y < height + spacing; y += spacing) {
                context.moveTo(0, y);
                context.lineTo(width, y);
            }
            context.strokeStyle = colorToRgba(color, 0.035);
            context.lineWidth = 1;
            context.stroke();
            context.restore();
        }

        function draw(timestamp = performance.now()) {
            frameId = 0;
            const delta = previousTime ? Math.min(timestamp - previousTime, 40) / 16.67 : 1;
            previousTime = timestamp;
            context.clearRect(0, 0, width, height);
            drawGrid(timestamp);

            particles.forEach((particle) => {
                if (!reduceMotion) {
                    particle.x += particle.vx * delta;
                    particle.y += particle.vy * delta;
                    if (particle.x < 0) particle.x = width;
                    if (particle.x > width) particle.x = 0;
                    if (particle.y < 0) particle.y = height;
                    if (particle.y > height) particle.y = 0;
                }

                const dx = particle.x - pointerX;
                const dy = particle.y - pointerY;
                const distanceToPointer = Math.hypot(dx, dy);
                const pointerBoost = finePointer ? Math.max(0, 1 - distanceToPointer / 160) : 0;
                const pulse = 0.28 + (Math.sin(timestamp / 4200 + particle.phase) + 1) * 0.12;
                const alpha = pulse + pointerBoost * 0.3;
                context.beginPath();
                context.arc(particle.x, particle.y, particle.radius + pointerBoost * 0.45, 0, Math.PI * 2);
                context.fillStyle = colorToRgba(color, Math.min(alpha, 0.72));
                context.shadowColor = color;
                context.shadowBlur = pointerBoost > 0 ? 5 : 1.5;
                context.fill();
                context.shadowBlur = 0;
            });

            if (!reduceMotion && isInView && !document.hidden) frameId = requestAnimationFrame(draw);
        }

        function colorToRgba(color, alpha) {
            const hex = color.trim().replace("#", "");
            if (/^[\da-f]{6}$/i.test(hex)) {
                const red = parseInt(hex.slice(0, 2), 16);
                const green = parseInt(hex.slice(2, 4), 16);
                const blue = parseInt(hex.slice(4, 6), 16);
                return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
            }
            const values = color.match(/\d+/g);
            if (values && values.length >= 3) return `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${alpha})`;
            return `rgba(56, 189, 248, ${alpha})`;
        }

        function refreshColor() {
            color = getComputedStyle(hero).getPropertyValue("--home-cyan").trim() || "#38bdf8";
        }

        function onPointerMove(event) {
            if (reduceMotion) return;
            if (!heroBounds) return;
            pointerX = event.clientX - heroBounds.left;
            pointerY = event.clientY - heroBounds.top;
            if (pointerFrame) return;
            pointerFrame = requestAnimationFrame(() => {
                pointerFrame = 0;
                hero.style.setProperty("--pointer-x", `${pointerX}px`);
                hero.style.setProperty("--pointer-y", `${pointerY}px`);
                const parallaxX = ((pointerX / width) - 0.5) * 10;
                const parallaxY = ((pointerY / height) - 0.5) * 8;
                hero.style.setProperty("--parallax-dash-x", `${-parallaxX * 0.035}px`);
                hero.style.setProperty("--parallax-dash-y", `${-parallaxY * 0.035}px`);
                hero.style.setProperty("--parallax-text-x", `${parallaxX * 0.06}px`);
                hero.style.setProperty("--parallax-text-y", `${parallaxY * 0.06}px`);
                hero.style.setProperty("--parallax-portrait-x", `${parallaxX * 0.14}px`);
                hero.style.setProperty("--parallax-portrait-y", `${parallaxY * 0.14}px`);
                hero.style.setProperty("--parallax-globe-x", `${parallaxX * 0.28}px`);
                hero.style.setProperty("--parallax-globe-y", `${parallaxY * 0.28}px`);
                hero.style.setProperty("--grid-x", `${((pointerX / width) - 0.5) * -4}px`);
                hero.style.setProperty("--grid-y", `${((pointerY / height) - 0.5) * -3}px`);
            });
        }

        function resetPointer() {
            pointerX = -1000;
            pointerY = -1000;
            hero.style.setProperty("--pointer-x", "50%");
            hero.style.setProperty("--pointer-y", "35%");
            hero.style.setProperty("--parallax-dash-x", "0px");
            hero.style.setProperty("--parallax-dash-y", "0px");
            hero.style.setProperty("--parallax-text-x", "0px");
            hero.style.setProperty("--parallax-text-y", "0px");
            hero.style.setProperty("--parallax-portrait-x", "0px");
            hero.style.setProperty("--parallax-portrait-y", "0px");
            hero.style.setProperty("--parallax-globe-x", "0px");
            hero.style.setProperty("--parallax-globe-y", "0px");
            hero.style.setProperty("--grid-x", "0px");
            hero.style.setProperty("--grid-y", "0px");
        }

        refreshColor();
        resize();
        draw();
        document.querySelector(".theme-btn")?.addEventListener("click", () => {
            window.setTimeout(() => {
                refreshColor();
                if (reduceMotion) draw();
            }, 150);
        });
        window.addEventListener("resize", () => {
            resize();
            if (reduceMotion) draw();
        }, { passive: true });
        if (finePointer && !reduceMotion) {
            hero.addEventListener("pointerenter", () => {
                heroBounds = hero.getBoundingClientRect();
            }, { passive: true });
            hero.addEventListener("pointermove", onPointerMove, { passive: true });
            hero.addEventListener("pointerleave", () => {
                heroBounds = null;
                resetPointer();
            }, { passive: true });
        }
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                cancelAnimationFrame(frameId);
                frameId = 0;
            } else if (!reduceMotion && isInView && !frameId) {
                previousTime = 0;
                frameId = requestAnimationFrame(draw);
            }
        });
        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(([entry]) => {
                isInView = entry.isIntersecting;
                if (!isInView && frameId) {
                    cancelAnimationFrame(frameId);
                    frameId = 0;
                } else if (isInView && !document.hidden && !reduceMotion && !frameId) {
                    previousTime = 0;
                    frameId = requestAnimationFrame(draw);
                }
            });
            observer.observe(hero);
        }
    }
    initHomeAmbient();

    function initArchitectureTransitions() {
        const home = document.querySelector(".home-cyber");
        const architecture = home?.querySelector(".home-architecture");
        if (!home || !architecture || !("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && window.scrollY > 40) {
                home.classList.add("is-architecture-focus");
            } else if (entry.boundingClientRect.top > window.innerHeight * 0.8) {
                home.classList.remove("is-architecture-focus");
            }
        }, { threshold: 0.12, rootMargin: "0px 0px -12% 0px" });

        observer.observe(architecture);
    }
    initArchitectureTransitions();

    function initHomeLiveLogs() {
        const logLines = document.querySelector(".home-live-logs__lines");
        const dashboard = document.querySelector(".home-dash");
        if (!logLines || !dashboard) return;

        const events = [
            {
                variants: ["Request received | /api/v1/cards", "Request received | /rag/query"],
                system: "edge",
            },
            {
                variants: ["API Gateway routing request", "API Gateway route healthy | 200"],
                system: "edge",
            },
            {
                variants: ["ECS service processing request", "ECS service processing | task healthy"],
                system: "ecs",
            },
            {
                variants: ["Redis cache lookup", "Redis cache lookup | session key"],
                system: "redis",
            },
            {
                variants: ["Redis cache HIT", "Redis cache HIT | 4 ms"],
                system: "redis",
            },
            {
                variants: ["Kafka event published", "Kafka event published | partition 03"],
                system: "kafka",
            },
            {
                variants: ["Consumer processing event", "Consumer processing event | offset committed"],
                system: "kafka",
            },
            {
                variants: ["Aurora query completed", "Aurora query completed | 4 rows"],
                system: "db",
            },
            {
                variants: ["Response returned | status 200", "Response returned | 42 ms"],
                system: "api",
            },
        ];
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const lines = [];
        const nodes = [...dashboard.querySelectorAll(".home-architecture__node[data-system]")];
        const nodesBySystem = new Map(nodes.map((node) => [node.dataset.system, node]));
        let eventIndex = events.length;
        let timerId = null;
        let isVisible = false;

        function createLogLine() {
            const line = document.createElement("div");
            line.className = "home-live-logs__line";
            const timestamp = document.createElement("span");
            timestamp.className = "home-live-logs__time";
            const level = document.createElement("span");
            level.className = "home-live-logs__level";
            level.textContent = "INFO";
            const message = document.createElement("span");
            message.className = "home-live-logs__message";
            line.append(timestamp, level, message);
            logLines.append(line);
            return { element: line, timestamp, message };
        }

        function setLogContent(line, index) {
            const event = events[index % events.length];
            line.timestamp.textContent = `[${new Date().toLocaleTimeString("en-GB", { hour12: false })}]`;
            line.message.textContent = event.variants[Math.floor(index / events.length) % event.variants.length];
            return event;
        }

        function pulseNode(system) {
            if (reduceMotion) return;
            const node = nodesBySystem.get(system);
            if (node) node.classList.add("is-log-active");
        }

        nodes.forEach((node) => {
            node.addEventListener("animationend", (animationEvent) => {
                if (animationEvent.animationName === "homeLogNodePulse") {
                    node.classList.remove("is-log-active");
                }
            });
        });

        for (let position = 0; position < 9; position += 1) {
            const line = createLogLine();
            setLogContent(line, position);
            line.element.style.setProperty("--log-position", String(position));
            line.element.style.setProperty("--log-opacity", String(0.24 + position * 0.085));
            lines.push(line);
        }

        function addEvent() {
            const recycledLine = lines.shift();
            if (!recycledLine) return;
            const event = setLogContent(recycledLine, eventIndex);
            eventIndex += 1;

            lines.forEach((line, position) => {
                line.element.style.setProperty("--log-position", String(position));
                line.element.style.setProperty("--log-opacity", String(0.24 + position * 0.085));
            });

            recycledLine.element.classList.add("is-recycling");
            recycledLine.element.style.setProperty("--log-position", "9");
            recycledLine.element.style.setProperty("--log-opacity", "0");
            lines.push(recycledLine);
            requestAnimationFrame(() => {
                recycledLine.element.classList.remove("is-recycling");
                recycledLine.element.style.setProperty("--log-position", "8");
                recycledLine.element.style.setProperty("--log-opacity", "0.92");
            });
            pulseNode(event.system);
        }

        function scheduleNext() {
            if (document.hidden || !isVisible || timerId !== null) return;
            timerId = window.setTimeout(() => {
                timerId = null;
                if (!document.hidden && isVisible) addEvent();
                scheduleNext();
            }, 1750);
        }

        function updateVisibility(visible) {
            isVisible = visible;
            if (!isVisible && timerId !== null) {
                window.clearTimeout(timerId);
                timerId = null;
            }
            if (isVisible) scheduleNext();
        }

        document.addEventListener("visibilitychange", () => {
            if (document.hidden && timerId !== null) {
                window.clearTimeout(timerId);
                timerId = null;
            } else if (!document.hidden) {
                scheduleNext();
            }
        });

        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(([entry]) => updateVisibility(entry.isIntersecting));
            observer.observe(document.querySelector(".home-live-logs"));
        } else {
            updateVisibility(true);
        }
    }
    initHomeLiveLogs();

    document.querySelectorAll(".input-control input, .input-control textarea").forEach((input) => {
        input.addEventListener("focus", function () {
            this.style.outline = "1px solid var(--color-secondary)";
        });
        input.addEventListener("blur", function () {
            this.style.outline = "none";
        });
    });

    // ===== Rotating wireframe Earth (theme-aware) =====
    function initEarthGlobe() {
        const canvas = document.getElementById("earth-globe");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let rotation = 0;
        let rafId = null;
        let globeHovered = false;
        let activeSystem = "";
        let telemetryBoosted = false;
        let lastFrameTime = 0;
        const rotationSpeed = 0.18;
        let pointerRotation = 0;
        let currentPointerRotation = 0;
        let pointerTilt = 0;
        let currentPointerTilt = 0;
        let pointerX = -1000;
        let pointerY = -1000;
        let globeBounds = null;
        let dpr = Math.min(window.devicePixelRatio || 1, 3);
        let viewW = 0;
        let viewH = 0;
        let isInView = true;

        // Hub cities (lat, lon) for glowing nodes + arcs
        const hubs = [
            { lat: 39, lon: -77.5, region: "us-east-1", service: "AWS" }, // Northern Virginia
            { lat: 51.5, lon: -0.1, region: "eu-west-2", service: "API" }, // London
            { lat: 19.1, lon: 72.9, region: "ap-south-1", service: "KAFKA" }, // Mumbai
            { lat: 1.3, lon: 103.8, service: "ECS" }, // Singapore
            { lat: 35.7, lon: 139.7 }, // Tokyo
            { lat: -33.9, lon: 151.2, service: "DB" }, // Sydney
            { lat: 37.8, lon: -122.4 }, // SF
            { lat: 52.5, lon: 13.4 }, // Berlin
        ];
        const globe = canvas.closest(".home-globe");
        const hero = canvas.closest(".home-hero");
        const globeCol = canvas.closest(".home-globe-col");
        const telemetryCards = document.querySelectorAll(".home-telemetry__card");
        let pinnedRegion = "";

        if (hero) {
            const setActiveSystem = (element) => {
                const [system] = element.dataset.system.split(/\s+/);
                activeSystem = system;
                telemetryBoosted = true;
                hero.dataset.focusSystem = system;
                if (reduceMotion) frame();
            };

            const architectureRoot = hero.querySelector(".home-architecture");
            const restoreSelectedSystem = () => {
                const selected = architectureRoot?.dataset.selected;
                if (selected) {
                    activeSystem = selected;
                    telemetryBoosted = true;
                    hero.dataset.focusSystem = selected;
                } else {
                    activeSystem = "";
                    telemetryBoosted = false;
                    delete hero.dataset.focusSystem;
                }
                if (reduceMotion) frame();
            };

            hero.querySelectorAll("[data-system]").forEach((element) => {
                element.addEventListener("pointerenter", () => {
                    setActiveSystem(element);
                });
                element.addEventListener("pointerleave", (event) => {
                    if (event.relatedTarget instanceof Node && element.contains(event.relatedTarget)) return;
                    restoreSelectedSystem();
                });
            });

            hero.querySelectorAll(".home-architecture__node[data-system]").forEach((node) => {
                node.addEventListener("focus", () => setActiveSystem(node));
                node.addEventListener("blur", (event) => {
                    const nextNode = event.relatedTarget;
                    if (nextNode instanceof HTMLElement && nextNode.matches(".home-architecture__node[data-system]")) {
                        setActiveSystem(nextNode);
                        return;
                    }
                    restoreSelectedSystem();
                });
            });
        }

        if (globeCol) {
            globeCol.querySelectorAll(".home-globe-meta__regions em").forEach((tag) => {
                const region = (tag.textContent || "").trim();
                if (!region) return;
                tag.style.cursor = "pointer";
                tag.addEventListener("pointerenter", () => {
                    pinnedRegion = region;
                    if (reduceMotion) frame();
                });
                tag.addEventListener("pointerleave", () => {
                    pinnedRegion = "";
                    if (reduceMotion) frame();
                });
            });
        }

        if (globe) {
            globe.addEventListener("pointerenter", () => {
                globeHovered = true;
                globeBounds = canvas.getBoundingClientRect();
                if (reduceMotion) frame();
            });
            globe.addEventListener("pointerleave", () => {
                globeHovered = false;
                globeBounds = null;
                pointerRotation = 0;
                pointerTilt = 0;
                pointerX = -1000;
                pointerY = -1000;
                if (reduceMotion) frame();
            });
            globe.addEventListener("pointermove", (event) => {
                if (reduceMotion || !globeBounds) return;
                pointerX = event.clientX - globeBounds.left;
                pointerY = event.clientY - globeBounds.top;
                pointerRotation = ((pointerX / viewW) - 0.5) * 0.3;
                pointerTilt = (0.5 - (pointerY / viewH)) * 0.12;
            }, { passive: true });
        }

        telemetryCards.forEach((card) => {
            card.addEventListener("pointerenter", () => { telemetryBoosted = true; }, { passive: true });
            card.addEventListener("pointerleave", () => { telemetryBoosted = false; }, { passive: true });
            card.addEventListener("focus", () => { telemetryBoosted = true; });
            card.addEventListener("blur", () => { telemetryBoosted = false; });
        });

        const arcs = [
            [0, 1],
            [0, 2],
            [1, 2],
            [2, 3],
            [3, 4],
            [4, 5],
            [0, 6],
            [1, 7],
            [6, 3],
        ];
        const packetColorOrder = [0, 1, 0, 1, 0, 1, 2, 0, 4, 1, 3, 0, 2, 1];
        const serviceLinks = [
            { hub: 0, x: 0.18, y: 0.19, service: "aws", offset: 0 },
            { hub: 1, x: 0.88, y: 0.32, service: "api", offset: 0.19 },
            { hub: 2, x: 0.2, y: 0.72, service: "kafka", offset: 0.38 },
            { hub: 3, x: 0.83, y: 0.82, service: "ecs", offset: 0.57 },
            { hub: 7, x: 0.69, y: 0.12, service: "graphql", offset: 0.76 },
        ];

        // Sparse land dots (approx continents) — lat, lon
        const land = [];
        function seedLand() {
            const patches = [
                // N America
                { lat0: 15, lat1: 55, lon0: -125, lon1: -70, n: 90 },
                // S America
                { lat0: -40, lat1: 10, lon0: -80, lon1: -40, n: 55 },
                // Europe
                { lat0: 36, lat1: 70, lon0: -10, lon1: 40, n: 70 },
                // Africa
                { lat0: -35, lat1: 35, lon0: -20, lon1: 50, n: 80 },
                // Asia
                { lat0: 5, lat1: 70, lon0: 45, lon1: 145, n: 140 },
                // Australia
                { lat0: -40, lat1: -12, lon0: 112, lon1: 154, n: 35 },
            ];
            patches.forEach((p) => {
                for (let i = 0; i < p.n; i++) {
                    land.push({
                        lat: p.lat0 + Math.random() * (p.lat1 - p.lat0),
                        lon: p.lon0 + Math.random() * (p.lon1 - p.lon0),
                    });
                }
            });
        }
        seedLand();

        const latitudeAngles = new Map();
        const longitudeAngles = new Map();
        let rotationCos = 1;
        let rotationSin = 0;
        let tiltCos = 1;
        let tiltSin = 0;

        function sizeCanvas(force) {
            const rect = canvas.getBoundingClientRect();
            const w = Math.max(180, Math.floor(rect.width) || canvas.clientWidth || 280);
            const h = Math.max(180, Math.floor(rect.height) || canvas.clientHeight || 280);
            const nextDpr = Math.min(window.devicePixelRatio || 1, 3);
            if (!force && w === viewW && h === viewH && nextDpr === dpr) {
                return { w: viewW, h: viewH };
            }
            viewW = w;
            viewH = h;
            dpr = nextDpr;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            return { w, h };
        }

        function readColors() {
            const themeRoot = document.querySelector(".home-cyber") || document.body;
            const styles = getComputedStyle(themeRoot);
            const accent =
                getComputedStyle(globe || themeRoot).getPropertyValue("--globe-accent").trim() ||
                styles.getPropertyValue("--home-cyan").trim() ||
                "#00d4ff";
            const packetColors = ["blue", "cyan", "violet", "orange", "green"].map((name) =>
                styles.getPropertyValue(`--packet-${name}`).trim()
            );
            return { accent, light: document.body.classList.contains("light-mode"), packetColors };
        }
        let colors = readColors();

        function project(lat, lon, R, cx, cy) {
            let latitude = latitudeAngles.get(lat);
            if (!latitude) {
                const phi = ((90 - lat) * Math.PI) / 180;
                latitude = { sin: Math.sin(phi), cos: Math.cos(phi) };
                latitudeAngles.set(lat, latitude);
            }
            let longitude = longitudeAngles.get(lon);
            if (!longitude) {
                const theta = ((lon + 180) * Math.PI) / 180;
                longitude = { sin: Math.sin(theta), cos: Math.cos(theta) };
                longitudeAngles.set(lon, longitude);
            }
            const cosTheta = longitude.cos * rotationCos - longitude.sin * rotationSin;
            const sinTheta = longitude.sin * rotationCos + longitude.cos * rotationSin;
            const x = -R * latitude.sin * cosTheta;
            const y = -R * latitude.cos;
            const z = R * latitude.sin * sinTheta;
            const tiltedY = y * tiltCos - z * tiltSin;
            const tiltedZ = z * tiltCos + y * tiltSin;
            return { x: cx + x, y: cy + tiltedY, z: tiltedZ, visible: tiltedZ > -R * 0.05 };
        }

        function drawMeridians(R, cx, cy, color) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 0.7;
            for (let lon = -180; lon < 180; lon += 30) {
                ctx.beginPath();
                let started = false;
                for (let lat = -90; lat <= 90; lat += 5) {
                    const p = project(lat, lon, R, cx, cy);
                    if (p.z < 0) {
                        started = false;
                        continue;
                    }
                    if (!started) {
                        ctx.moveTo(p.x, p.y);
                        started = true;
                    } else {
                        ctx.lineTo(p.x, p.y);
                    }
                }
                ctx.stroke();
            }
        }

        function drawParallels(R, cx, cy, color) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 0.75;
            for (let lat = -45; lat <= 45; lat += 30) {
                ctx.beginPath();
                let started = false;
                for (let lon = -180; lon <= 180; lon += 5) {
                    const p = project(lat, lon, R, cx, cy);
                    if (p.z < 0) {
                        started = false;
                        continue;
                    }
                    if (!started) {
                        ctx.moveTo(p.x, p.y);
                        started = true;
                    } else {
                        ctx.lineTo(p.x, p.y);
                    }
                }
                ctx.stroke();
            }
        }

        function arcControlPoint(p1, p2, R, cx, cy) {
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const span = Math.hypot(dx, dy) / Math.max(R, 1);
            const outwardX = mx - cx;
            const outwardY = my - cy;
            const outwardLen = Math.hypot(outwardX, outwardY) || 1;
            const lift = R * (0.22 + span * 0.28);
            return {
                x: mx + (outwardX / outwardLen) * lift * 0.55 - dy * 0.08,
                y: my + (outwardY / outwardLen) * lift * 0.35 + dx * 0.05 - lift * 0.35,
            };
        }

        function drawArc(a, b, R, cx, cy, color, packetColor, packetColors, timestamp, index, highlighted, light, hoverBoost) {
            const p1 = project(a.lat, a.lon, R, cx, cy);
            const p2 = project(b.lat, b.lon, R, cx, cy);
            if (p1.z < 0 && p2.z < 0) return;

            const ctrl = arcControlPoint(p1, p2, R, cx, cy);
            const emphasis = highlighted || hoverBoost > 0.35;

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.quadraticCurveTo(ctrl.x, ctrl.y, p2.x, p2.y);
            ctx.strokeStyle = color;
            ctx.lineWidth = emphasis ? 1.85 : 1.05;
            ctx.globalAlpha = emphasis ? 0.95 : activeSystem ? 0.12 : 0.28 + hoverBoost * 0.35;
            ctx.shadowColor = color;
            ctx.shadowBlur = emphasis ? 7 : 1.5;
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 1;

            if (!reduceMotion) {
                const cycleDuration = telemetryBoosted ? 4200 : [5600, 7200, 6400, 8000, 5000][index % 5];
                const forward = (((timestamp / cycleDuration) + index * 0.173) % 1 + 1) % 1;
                const reverse = index % 3 === 1;
                const progress = reverse ? 1 - forward : forward;
                const pointAt = (t) => {
                    const inverse = 1 - t;
                    return {
                        x: inverse * inverse * p1.x + 2 * inverse * t * ctrl.x + t * t * p2.x,
                        y: inverse * inverse * p1.y + 2 * inverse * t * ctrl.y + t * t * p2.y,
                    };
                };
                const trail = pointAt(Math.max(0, Math.min(1, progress - (reverse ? -0.03 : 0.03))));
                ctx.beginPath();
                ctx.arc(trail.x, trail.y, 1.1, 0, Math.PI * 2);
                ctx.fillStyle = hexToRgba(packetColor, 0.35);
                ctx.fill();

                const packet = pointAt(progress);
                ctx.beginPath();
                ctx.arc(packet.x, packet.y, emphasis ? 2.2 : 1.75, 0, Math.PI * 2);
                ctx.fillStyle = packetColor;
                ctx.shadowColor = packetColor;
                ctx.shadowBlur = light ? 3 : 6;
                ctx.fill();
                ctx.shadowBlur = 0;

                const arrivalProgress = reverse ? 0.02 : 0.98;
                const arrivalPulse = Math.exp(-Math.pow((progress - arrivalProgress) / 0.028, 2));
                if (arrivalPulse > 0.1) {
                    const destination = reverse ? p1 : p2;
                    ctx.beginPath();
                    ctx.arc(destination.x, destination.y, 2.5 + arrivalPulse * 3.2, 0, Math.PI * 2);
                    ctx.strokeStyle = hexToRgba(packetColor, arrivalPulse * 0.45);
                    ctx.lineWidth = 0.75;
                    ctx.stroke();
                }
            }
        }

        function drawServiceConnections(R, cx, cy, w, h, color, packetColors, timestamp, light) {
            const pulses = new Array(hubs.length).fill(0);
            serviceLinks.forEach((link, index) => {
                const destination = project(hubs[link.hub].lat, hubs[link.hub].lon, R, cx, cy);
                if (destination.z < 0) return;
                const packetColor = packetColors[packetColorOrder[(index + arcs.length) % packetColorOrder.length]];

                const startX = link.x * w;
                const startY = link.y * h;
                const midX = (startX + destination.x) / 2;
                const midY = (startY + destination.y) / 2;
                const bend = Math.min(w, h) * 0.12;
                const controlX = midX + (midX - cx) * 0.08;
                const controlY = midY + (startY < cy ? bend : -bend);
                const cycleDuration = 9800 + (index % 3) * 2700;
                const progress = ((timestamp / cycleDuration + link.offset) % 1 + 1) % 1;
                const linkProximity = globeHovered
                    ? Math.max(0, 1 - Math.hypot(pointerX - destination.x, pointerY - destination.y) / 52)
                    : 0;
                const highlighted = activeSystem === link.service || linkProximity > 0.25;

                ctx.beginPath();
                ctx.moveTo(startX, startY);
                ctx.quadraticCurveTo(controlX, controlY, destination.x, destination.y);
                ctx.strokeStyle = hexToRgba(color, activeSystem === link.service ? 0.64 : 0.28 + linkProximity * 0.2);
                ctx.lineWidth = activeSystem === link.service ? 1.2 : 0.8 + linkProximity * 0.3;
                ctx.shadowColor = color;
                ctx.shadowBlur = activeSystem === link.service ? 7 : 3 + linkProximity * 3;
                ctx.stroke();
                ctx.shadowBlur = 0;

                ctx.beginPath();
                ctx.arc(startX, startY, 1.15, 0, Math.PI * 2);
                ctx.fillStyle = hexToRgba(color, 0.68);
                ctx.shadowColor = color;
                ctx.shadowBlur = 4;
                ctx.fill();
                ctx.shadowBlur = 0;

                const inverse = 1 - progress;
                const packetX = inverse * inverse * startX + 2 * inverse * progress * controlX + progress * progress * destination.x;
                const packetY = inverse * inverse * startY + 2 * inverse * progress * controlY + progress * progress * destination.y;
                if (!reduceMotion) {
                    [0.03, 0.015].forEach((trailOffset, trailIndex) => {
                        const trailProgress = (progress - trailOffset + 1) % 1;
                        const trailInverse = 1 - trailProgress;
                        const trailX = trailInverse * trailInverse * startX + 2 * trailInverse * trailProgress * controlX + trailProgress * trailProgress * destination.x;
                        const trailY = trailInverse * trailInverse * startY + 2 * trailInverse * trailProgress * controlY + trailProgress * trailProgress * destination.y;
                        ctx.beginPath();
                        ctx.arc(trailX, trailY, trailIndex ? 0.75 : 1, 0, Math.PI * 2);
                        ctx.fillStyle = hexToRgba(packetColor, trailIndex ? 0.24 : 0.43);
                        ctx.fill();
                    });
                    ctx.beginPath();
                    ctx.arc(packetX, packetY, highlighted ? 2.2 : 1.9, 0, Math.PI * 2);
                    ctx.fillStyle = packetColor;
                    ctx.shadowColor = packetColor;
                    ctx.shadowBlur = light ? 3 : 8;
                    ctx.fill();
                    ctx.shadowBlur = 0;
                    ctx.beginPath();
                    ctx.arc(packetX, packetY, 0.6, 0, Math.PI * 2);
                    ctx.fillStyle = packetColor;
                    ctx.fill();

                    if (telemetryBoosted || linkProximity > 0.7) {
                        const extraProgress = (progress + 0.42) % 1;
                        const extraInverse = 1 - extraProgress;
                        const extraX = extraInverse * extraInverse * startX + 2 * extraInverse * extraProgress * controlX + extraProgress * extraProgress * destination.x;
                        const extraY = extraInverse * extraInverse * startY + 2 * extraInverse * extraProgress * controlY + extraProgress * extraProgress * destination.y;
                        ctx.beginPath();
                        ctx.arc(extraX, extraY, 1.15, 0, Math.PI * 2);
                        ctx.fillStyle = packetColors[(index + 2) % packetColors.length];
                        ctx.fill();
                    }
                }

                const arrivalPulse = reduceMotion ? 0 : Math.exp(-Math.pow((progress - 0.96) / 0.025, 2));
                pulses[link.hub] = Math.max(pulses[link.hub], arrivalPulse);
            });
            return pulses;
        }

        function drawRegionLabel(point, label, cx, cy, w, h, color, light) {
            const labelWidth = 76;
            const labelHeight = 19;
            const direction = point.x < cx ? 1 : -1;
            const left = Math.max(4, Math.min(w - labelWidth - 4, point.x + direction * 12 - (direction < 0 ? labelWidth : 0)));
            const top = Math.max(4, Math.min(h - labelHeight - 4, point.y - labelHeight / 2));
            const lineEndX = direction > 0 ? left : left + labelWidth;

            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            ctx.lineTo(lineEndX, top + labelHeight / 2);
            ctx.strokeStyle = hexToRgba(color, 0.9);
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = light ? "rgba(248, 251, 255, 0.96)" : "rgba(6, 18, 30, 0.92)";
            ctx.fillRect(left, top, labelWidth, labelHeight);
            ctx.beginPath();
            ctx.rect(left, top, labelWidth, labelHeight);
            ctx.strokeStyle = hexToRgba(color, 0.8);
            ctx.stroke();

            ctx.fillStyle = light ? "#17449b" : "#ffffff";
            ctx.font = "600 10px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(label, left + labelWidth / 2, top + labelHeight / 2);
        }

        function frame(timestamp = performance.now()) {
            rafId = null;
            const w = viewW;
            const h = viewH;
            const { accent, light, packetColors } = colors;
            const elapsed = lastFrameTime ? Math.min(timestamp - lastFrameTime, 50) / 1000 : 0;
            lastFrameTime = timestamp;
            if (!reduceMotion) {
                const response = Math.min(1, elapsed * 4);
                currentPointerRotation += (pointerRotation - currentPointerRotation) * response;
                currentPointerTilt += (pointerTilt - currentPointerTilt) * response;
            }
            const cx = w / 2;
            const cy = h / 2;
            const R = Math.min(w, h) * 0.42;
            const globeRotation = rotation + currentPointerRotation;
            rotationCos = Math.cos(globeRotation);
            rotationSin = Math.sin(globeRotation);
            tiltCos = Math.cos(currentPointerTilt);
            tiltSin = Math.sin(currentPointerTilt);

            ctx.clearRect(0, 0, w, h);

            // Soft atmospheric bloom behind the sphere
            const atmosphere = ctx.createRadialGradient(cx, cy - R * 0.08, R * 0.55, cx, cy, R * 1.42);
            atmosphere.addColorStop(0, hexToRgba(accent, light ? 0.12 : 0.16));
            atmosphere.addColorStop(0.45, hexToRgba(accent, light ? 0.05 : 0.07));
            atmosphere.addColorStop(1, hexToRgba(accent, 0));
            ctx.beginPath();
            ctx.arc(cx, cy, R * 1.42, 0, Math.PI * 2);
            ctx.fillStyle = atmosphere;
            ctx.fill();

            // Depth via directional atmospheric lighting
            const grad = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.38, R * 0.05, cx, cy, R);
            grad.addColorStop(0, light ? "rgba(255, 255, 255, 0.82)" : hexToRgba(accent, 0.22));
            grad.addColorStop(0.42, light ? "rgba(214, 232, 255, 0.4)" : "rgba(5, 24, 48, 0.72)");
            grad.addColorStop(0.78, light ? "rgba(176, 206, 242, 0.22)" : "rgba(3, 14, 32, 0.9)");
            grad.addColorStop(1, light ? "rgba(150, 186, 230, 0.14)" : "rgba(2, 8, 20, 0.96)");
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();

            // Limb glow (terminator edge)
            const limb = ctx.createRadialGradient(cx + R * 0.2, cy + R * 0.15, R * 0.55, cx, cy, R);
            limb.addColorStop(0, "rgba(0,0,0,0)");
            limb.addColorStop(0.72, "rgba(0,0,0,0)");
            limb.addColorStop(1, hexToRgba(accent, light ? 0.14 : 0.24));
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, Math.PI * 2);
            ctx.fillStyle = limb;
            ctx.fill();

            // Outer rim + restrained halo
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, Math.PI * 2);
            ctx.strokeStyle = hexToRgba(accent, 0.82);
            ctx.lineWidth = 1.45;
            ctx.shadowColor = accent;
            ctx.shadowBlur = 8;
            ctx.stroke();
            ctx.shadowBlur = 0;

            drawMeridians(R, cx, cy, hexToRgba(accent, light ? 0.32 : 0.38));
            drawParallels(R, cx, cy, hexToRgba(accent, light ? 0.28 : 0.34));

            // Land dots
            land.forEach((pt, index) => {
                const p = project(pt.lat, pt.lon, R, cx, cy);
                if (p.z < 0) return;
                const depth = (p.z / R + 1) / 2;
                const pulse = reduceMotion ? 0 : (Math.sin(timestamp / 1800 + index * 0.73) + 1) * 0.05;
                ctx.beginPath();
                ctx.arc(p.x, p.y, 0.95 + depth * 0.9, 0, Math.PI * 2);
                ctx.fillStyle = hexToRgba(accent, 0.4 + depth * 0.38 + pulse);
                ctx.fill();
            });

            // Find nearest hovered hub for region highlight
            let hoveredHub = -1;
            let hoveredProximity = 0;
            if (pinnedRegion) {
                const pinnedIndex = hubs.findIndex((hub) => hub.region === pinnedRegion);
                if (pinnedIndex >= 0) {
                    hoveredHub = pinnedIndex;
                    hoveredProximity = 1;
                }
            } else if (globeHovered) {
                hubs.forEach((hub, hubIndex) => {
                    const p = project(hub.lat, hub.lon, R, cx, cy);
                    if (p.z < 0) return;
                    const proximity = Math.max(0, 1 - Math.hypot(pointerX - p.x, pointerY - p.y) / 48);
                    if (proximity > hoveredProximity) {
                        hoveredProximity = proximity;
                        hoveredHub = hubIndex;
                    }
                });
                if (hoveredProximity < 0.32) hoveredHub = -1;
            }

            // Connection arcs
            arcs.forEach(([i, j], index) => {
                const focus = activeSystem.toUpperCase();
                const highlighted = Boolean(focus) && [hubs[i].service, hubs[j].service].includes(focus);
                const hoverBoost = hoveredHub === i || hoveredHub === j ? hoveredProximity : 0;
                drawArc(
                    hubs[i],
                    hubs[j],
                    R,
                    cx,
                    cy,
                    accent,
                    packetColors[packetColorOrder[index % packetColorOrder.length]],
                    packetColors,
                    timestamp,
                    index,
                    highlighted,
                    light,
                    hoverBoost
                );
            });
            const connectionPulses = drawServiceConnections(R, cx, cy, w, h, accent, packetColors, timestamp, light);

            // Hub nodes
            hubs.forEach((hub, hubIndex) => {
                const p = project(hub.lat, hub.lon, R, cx, cy);
                if (p.z < 0) return;
                const isFocusedService = activeSystem && hub.service === activeSystem.toUpperCase();
                const isHovered = hoveredHub === hubIndex;
                const proximity = isHovered ? hoveredProximity : 0;
                const isAwsRegion = (isHovered || activeSystem === "aws" || hub.region === pinnedRegion) && Boolean(hub.region);
                const pulse = 0.45 + (Math.sin(timestamp / 1400 + hub.lat) + 1) * 0.18;
                const arrivalPulse = connectionPulses[hubIndex];
                const emphasis = isFocusedService || isHovered;

                if (isHovered) {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 16 + proximity * 5, 0, Math.PI * 2);
                    const halo = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 18);
                    halo.addColorStop(0, hexToRgba(accent, 0.28 + proximity * 0.18));
                    halo.addColorStop(1, hexToRgba(accent, 0));
                    ctx.fillStyle = halo;
                    ctx.fill();
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, emphasis ? 4.4 : 2.8 + pulse * 0.6 + arrivalPulse * 1.2, 0, Math.PI * 2);
                ctx.fillStyle = emphasis ? accent : "#ffffff";
                ctx.shadowColor = accent;
                ctx.shadowBlur = emphasis ? 18 : 6 + pulse * 3 + arrivalPulse * 8;
                ctx.fill();
                ctx.shadowBlur = 0;

                ctx.beginPath();
                ctx.arc(p.x, p.y, emphasis ? 10 : 5.8 + pulse + arrivalPulse * 2.2, 0, Math.PI * 2);
                ctx.strokeStyle = hexToRgba(accent, emphasis ? 1 : 0.3 + pulse * 0.3 + arrivalPulse * 0.35);
                ctx.lineWidth = emphasis ? 1.7 : 0.9;
                ctx.stroke();

                if ((isAwsRegion || isHovered) && hub.region) {
                    drawRegionLabel(p, hub.region, cx, cy, w, h, accent, light);
                }
            });

            if (!reduceMotion && isInView && !document.hidden) {
                rotation = (rotation + rotationSpeed * elapsed) % (Math.PI * 2);
                rafId = requestAnimationFrame(frame);
            }
        }

        function hexToRgba(color, alpha) {
            // Accept #rgb, #rrggbb, or already rgba()/rgb()
            const c = color.trim();
            if (c.startsWith("rgba") || c.startsWith("rgb")) {
                if (c.startsWith("rgba")) {
                    return c.replace(/rgba?\(([^)]+)\)/, (_, inner) => {
                        const parts = inner.split(",").map((s) => s.trim());
                        return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`;
                    });
                }
                return c.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
            }
            let hex = c.replace("#", "");
            if (hex.length === 3) {
                hex = hex
                    .split("")
                    .map((ch) => ch + ch)
                    .join("");
            }
            if (hex.length !== 6) {
                return `rgba(0, 212, 255, ${alpha})`;
            }
            const r = parseInt(hex.slice(0, 2), 16);
            const g = parseInt(hex.slice(2, 4), 16);
            const b = parseInt(hex.slice(4, 6), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }

        function refreshColors() {
            colors = readColors();
            if (reduceMotion) frame();
        }
        document.addEventListener("portfolio:themechange", refreshColors);
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", refreshColors, { once: true });
        }

        window.addEventListener(
            "resize",
            () => {
                sizeCanvas(true);
                if (reduceMotion) frame();
            },
            { passive: true }
        );
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                cancelAnimationFrame(rafId);
                rafId = null;
            } else if (reduceMotion) {
                frame();
            } else if (isInView && !rafId) {
                lastFrameTime = 0;
                rafId = requestAnimationFrame(frame);
            }
        });

        let started = false;
        function start() {
            colors = readColors();
            if (started) {
                sizeCanvas(true);
                return;
            }
            started = true;
            sizeCanvas(true);
            frame();
            // Re-measure after layout/fonts settle (fixes blank globe on first paint)
            setTimeout(() => sizeCanvas(true), 120);
            setTimeout(() => sizeCanvas(true), 400);
        }

        requestAnimationFrame(start);
        if (document.readyState !== "complete") {
            window.addEventListener("load", start, { once: true });
        }
        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(([entry]) => {
                isInView = entry.isIntersecting;
                if (!isInView && rafId) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                } else if (isInView && started && !document.hidden && !reduceMotion && !rafId) {
                    lastFrameTime = 0;
                    rafId = requestAnimationFrame(frame);
                }
            });
            observer.observe(canvas);
        }

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
        };
    }

    initEarthGlobe();

    // ===== CERTIFICATIONS HORIZONTAL SCROLL =====
    (function initCertsStrip() {
        const rail = document.querySelector(".certs-rail");
        const strip = document.querySelector(".certs-strip");
        if (!rail || !strip) return;

        const meta = rail.querySelector("[data-certs-meta]");
        const prevBtn = rail.querySelector("[data-certs-prev]");
        const nextBtn = rail.querySelector("[data-certs-next]");
        const progress = rail.querySelector("[data-certs-progress]");

        const getStep = () => Math.max(180, Math.floor(strip.clientWidth * 0.7));

        const updateEdges = () => {
            const maxScroll = Math.max(strip.scrollWidth - strip.clientWidth, 0);
            const hasOverflow = maxScroll > 4;
            const atStart = strip.scrollLeft <= 2;
            const atEnd = !hasOverflow || strip.scrollLeft >= maxScroll - 2;
            const ratio = hasOverflow ? Math.min(strip.scrollLeft / maxScroll, 1) : 0;
            const thumbRatio = hasOverflow
                ? Math.min(strip.clientWidth / strip.scrollWidth, 0.9)
                : 1;

            strip.classList.toggle("is-at-start", atStart);
            strip.classList.toggle("is-at-end", atEnd);
            rail.classList.toggle("has-overflow", hasOverflow);
            rail.classList.toggle("is-at-start", atStart);
            rail.classList.toggle("is-at-end", atEnd);

            if (meta) meta.hidden = !hasOverflow;
            if (prevBtn) prevBtn.disabled = atStart || !hasOverflow;
            if (nextBtn) nextBtn.disabled = atEnd || !hasOverflow;
            if (progress) {
                progress.style.width = `${Math.max(thumbRatio * 100, 18)}%`;
                progress.style.transform = `translateX(${ratio * ((1 / thumbRatio) - 1) * 100}%)`;
            }
        };

        const scrollByStep = (direction) => {
            strip.scrollBy({ left: direction * getStep(), behavior: "smooth" });
        };

        updateEdges();
        strip.addEventListener("scroll", updateEdges, { passive: true });
        window.addEventListener("resize", updateEdges);
        if ("ResizeObserver" in window) {
            new ResizeObserver(updateEdges).observe(strip);
        }

        prevBtn?.addEventListener("click", () => scrollByStep(-1));
        nextBtn?.addEventListener("click", () => scrollByStep(1));

        let dragging = false;
        let moved = false;
        let startX = 0;
        let startScroll = 0;
        let suppressClick = false;

        const endDrag = () => {
            if (!dragging) return;
            dragging = false;
            strip.classList.remove("is-dragging");
            if (moved) suppressClick = true;
        };

        strip.addEventListener("pointerdown", (event) => {
            if (event.pointerType === "touch" || event.button !== 0) return;
            dragging = true;
            moved = false;
            startX = event.clientX;
            startScroll = strip.scrollLeft;
            strip.classList.add("is-dragging");
            strip.setPointerCapture?.(event.pointerId);
        });

        strip.addEventListener("pointermove", (event) => {
            if (!dragging) return;
            const delta = event.clientX - startX;
            if (Math.abs(delta) > 4) moved = true;
            strip.scrollLeft = startScroll - delta;
        });

        strip.addEventListener("pointerup", endDrag);
        strip.addEventListener("pointercancel", endDrag);
        strip.addEventListener("pointerleave", endDrag);

        strip.addEventListener("click", (event) => {
            if (!suppressClick) return;
            event.preventDefault();
            event.stopPropagation();
            suppressClick = false;
        }, true);

        strip.addEventListener("keydown", (event) => {
            if (event.key === "ArrowRight") {
                event.preventDefault();
                scrollByStep(1);
            } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                scrollByStep(-1);
            }
        });
    })();

    // ===== Subtle 3D tilt on glass dashboard cards =====
    function initTiltCards() {
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        if (reduceMotion || !finePointer) return;

        const cards = document.querySelectorAll(
            ".home-status__card, .home-telemetry__card, .home-status__avail, .genai-preview"
        );
        const maxTilt = 5;

        cards.forEach((card) => {
            card.classList.add("tilt-card");

            card.addEventListener("pointerenter", () => {
                card.classList.add("is-tilting");
            }, { passive: true });

            card.addEventListener("pointermove", (event) => {
                const rect = card.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;
                const tiltY = (x - 0.5) * maxTilt * 2;
                const tiltX = (0.5 - y) * maxTilt * 2;
                card.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
                card.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
                card.style.setProperty("--glint-x", `${(x * 100).toFixed(1)}%`);
                card.style.setProperty("--glint-y", `${(y * 100).toFixed(1)}%`);
            }, { passive: true });

            card.addEventListener("pointerleave", () => {
                card.classList.remove("is-tilting");
                card.style.setProperty("--tilt-x", "0deg");
                card.style.setProperty("--tilt-y", "0deg");
            }, { passive: true });
        });
    }
    initTiltCards();

    // ===== Architecture node detail panel =====
    function initArchitecturePanel() {
        const architecture = document.querySelector(".home-architecture");
        const panel = document.getElementById("architecture-panel");
        if (!architecture || !panel) return;

        const titleEl = panel.querySelector(".home-architecture__panel-title");
        const descEl = panel.querySelector(".home-architecture__panel-desc");
        const kickerEl = panel.querySelector(".home-architecture__panel-kicker");
        const nodes = [...architecture.querySelectorAll(".home-architecture__node[data-system]")];
        const details = {
            client: {
                kicker: "ENTRY",
                title: "Client · Web / Mobile",
                desc: "User requests enter the path from browsers and mobile apps.",
            },
            edge: {
                kicker: "EDGE",
                title: "CloudFront · CDN / WAF",
                desc: "Global edge delivery with caching and web application firewall protection.",
            },
            api: {
                kicker: "GATEWAY",
                title: "API · REST / GraphQL",
                desc: "Spring Boot APIs behind ALB handle auth, routing, and contract versioning.",
            },
            ecs: {
                kicker: "COMPUTE",
                title: "ECS · Fargate",
                desc: "Containerized microservices for credit-card and payment workloads.",
            },
            redis: {
                kicker: "CACHE",
                title: "Redis · Low-latency cache",
                desc: "Hot-path cache for session and read-heavy lookups under tight SLAs.",
            },
            kafka: {
                kicker: "STREAM",
                title: "Kafka · Event streaming",
                desc: "Async event bus for consumers processing transactions and side effects.",
            },
            db: {
                kicker: "STORE",
                title: "Aurora · DynamoDB",
                desc: "Transactional persistence plus durable key-value storage for scale.",
            },
        };
        const connections = {
            client: ["edge"],
            edge: ["client", "api"],
            api: ["edge", "ecs"],
            ecs: ["api", "kafka", "redis", "db"],
            redis: ["ecs"],
            kafka: ["ecs"],
            db: ["ecs"],
        };

        const hero = document.querySelector(".home-hero");

        function selectNode(node) {
            const system = node.dataset.system;
            const detail = details[system];
            if (!detail) return;
            const linked = new Set(connections[system] || []);

            nodes.forEach((item) => {
                const active = item === node;
                const connected = linked.has(item.dataset.system);
                item.classList.toggle("is-selected", active);
                item.classList.toggle("is-connected", connected);
                item.setAttribute("aria-pressed", active ? "true" : "false");
            });

            architecture.dataset.selected = system;
            if (hero) hero.dataset.focusSystem = system;
            kickerEl.textContent = detail.kicker;
            titleEl.textContent = detail.title;
            descEl.textContent = detail.desc;
            panel.dataset.empty = "false";
        }

        function clearSelection() {
            nodes.forEach((item) => {
                item.classList.remove("is-selected", "is-connected");
                item.setAttribute("aria-pressed", "false");
            });
            delete architecture.dataset.selected;
            if (hero) delete hero.dataset.focusSystem;
            kickerEl.textContent = "SELECT A NODE";
            titleEl.textContent = "Service detail";
            descEl.textContent = "Click a service to inspect its role in the request path.";
            panel.dataset.empty = "true";
        }

        nodes.forEach((node) => {
            node.setAttribute("aria-pressed", "false");
            node.addEventListener("click", () => {
                if (node.classList.contains("is-selected")) {
                    clearSelection();
                    return;
                }
                selectNode(node);
            });
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && panel.dataset.empty === "false") clearSelection();
        });
    }
    initArchitecturePanel();
})();


/* Keep the illustrated paths attached to the visible node rings. */
function alignArchitectureRoutes() {
    const canvas = document.querySelector('.home-architecture__canvas');
    const svg = canvas && canvas.querySelector('.home-architecture__routes');
    if (!svg) return;

    const ring = (name) => canvas.querySelector(
        `[data-system="${name}"] .home-architecture__node-ring`
    );
    const bounds = (element) => {
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        return {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            radius: Math.min(rect.width, rect.height) / 2
        };
    };
    const update = () => {
        const matrix = svg.getScreenCTM();
        if (!matrix) return;
        const inverse = matrix.inverse();
        const point = (x, y) => {
            const p = new DOMPoint(x, y).matrixTransform(inverse);
            return `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
        };
        const connect = (id, from, to, bend = 0, targetLeft = false) => {
            const path = svg.querySelector(`#${id}`);
            if (!path || !from || !to) return;
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const distance = Math.hypot(dx, dy);
            if (!distance) return;
            const ux = dx / distance;
            const uy = dy / distance;
            const start = { x: from.x + ux * from.radius, y: from.y + uy * from.radius };
            const end = targetLeft
                ? { x: to.x - to.radius, y: to.y }
                : { x: to.x - ux * to.radius, y: to.y - uy * to.radius };
            const vx = end.x - start.x;
            const vy = end.y - start.y;
            const length = Math.hypot(vx, vy) || 1;
            const offsetX = -vy / length * bend;
            const offsetY = vx / length * bend;
            path.setAttribute('d', `M${point(start.x, start.y)} C` +
                `${point(start.x + vx / 3 + offsetX, start.y + vy / 3 + offsetY)} ` +
                `${point(start.x + vx * 2 / 3 + offsetX, start.y + vy * 2 / 3 + offsetY)} ` +
                point(end.x, end.y));
        };
        const nodes = Object.fromEntries(
            ['client', 'edge', 'api', 'ecs', 'redis', 'kafka', 'db']
                .map((name) => [name, bounds(ring(name))])
        );
        connect('architecture-route-1', nodes.client, nodes.edge, -10);
        connect('architecture-route-2', nodes.edge, nodes.api, 10);
        connect('architecture-route-3', nodes.api, nodes.ecs, -10);
        connect('architecture-route-4', nodes.ecs, nodes.kafka, -10);
        connect('architecture-route-redis', nodes.ecs, nodes.redis);
        connect('architecture-route-db', nodes.ecs, nodes.db, 10);
        canvas.querySelectorAll('.home-architecture__consumer').forEach((consumer, index) => {
            const rect = consumer.getBoundingClientRect();
            const target = { x: rect.left, y: rect.top + rect.height / 2, radius: 0 };
            connect(`architecture-route-kafka-consumer-${['a', 'b', 'c'][index]}`,
                nodes.kafka, target, 0, true);
        });
    };

    let frame;
    const schedule = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(update);
    };
    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(schedule);
        observer.observe(canvas);
        canvas.querySelectorAll('.home-architecture__node-ring, .home-architecture__consumers')
            .forEach((element) => observer.observe(element));
    }
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    if (document.fonts) document.fonts.ready.then(schedule);
    schedule();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', alignArchitectureRoutes);
} else {
    alignArchitectureRoutes();
}
