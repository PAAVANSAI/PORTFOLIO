(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------------
   * 1. Theme Toggle (Dark Orbital Blueprint <-> Light Paper)
   * ----------------------------------------------------------- */
  const html = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("paavan-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    html.setAttribute("data-theme", savedTheme);
  }
  const updateThemeIcon = () => {
    const isLight = html.getAttribute("data-theme") === "light";
    themeBtn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    themeBtn.innerHTML = isLight
      ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
      : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
  };
  updateThemeIcon();
  themeBtn?.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
    html.setAttribute("data-theme", next);
    localStorage.setItem("paavan-theme", next);
    updateThemeIcon();
  });

  /* -------------------------------------------------------------
   * 2. Mobile Menu + Scrollspy
   * ----------------------------------------------------------- */
  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  menuBtn?.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks?.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );

  const navAnchors = [...document.querySelectorAll(".nav-links a[href^='#'], .waypoint-rail a[href^='#']")];
  const uniqueTargets = [...new Set(navAnchors.map((a) => a.getAttribute("href")))];
  const sections = uniqueTargets.map((h) => document.querySelector(h)).filter(Boolean);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navAnchors.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
        }
      });
    },
    { rootMargin: "-42% 0px -50% 0px" }
  );
  sections.forEach((sec) => spy.observe(sec));

  /* -------------------------------------------------------------
   * 3. Scroll Reveal Animations
   * ----------------------------------------------------------- */
  const reveals = document.querySelectorAll(".reveal");
  if (prefersReduced) {
    reveals.forEach((el) => el.classList.add("visible"));
  } else {
    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            ro.unobserve(e.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    reveals.forEach((el) => ro.observe(el));
  }

  /* -------------------------------------------------------------
   * 4. Spotlight Mouse Glow on Cards
   * ----------------------------------------------------------- */
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* -------------------------------------------------------------
   * 5. Interactive Cloud Topology Canvas2D Mesh
   * ----------------------------------------------------------- */
  const canvas = document.getElementById("cloud-canvas");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    const labels = ["EC2", "S3", "VPC", "IAM", "Lambda", "Docker", "Jenkins", "Terraform", "CloudWatch", "Git", "Linux", "API GW", "SES", "ECR", "Lex"];
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nodes = [];
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const initNodes = () => {
      nodes.length = 0;
      const count = w < 700 ? 16 : 28;
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: 2 + Math.random() * 1.8,
          label: i < labels.length ? labels[i] : "",
        });
      }
    };

    window.addEventListener("resize", () => { resize(); initNodes(); });
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener("pointerleave", () => { mouse.x = -9999; mouse.y = -9999; });

    resize();
    initNodes();

    const tick = () => {
      const isLight = html.getAttribute("data-theme") === "light";
      const lineRGB = isLight ? "2, 132, 199" : "56, 189, 248";
      const nodeColor = isLight ? "rgba(2, 132, 199, 0.55)" : "rgba(56, 189, 248, 0.65)";
      const labelColor = isLight ? "rgba(15, 23, 42, 0.36)" : "rgba(148, 163, 184, 0.34)";
      ctx.clearRect(0, 0, w, h);

      // Click ripple waves
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        rp.rad += 3.2;
        rp.alpha -= 0.016;
        if (rp.alpha <= 0) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(56, 189, 248, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      const activeEdges = [];
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 175) {
            const alpha = (1 - dist / 175) * (isLight ? 0.14 : 0.18);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            activeEdges.push([a, b]);
          }
        }

        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 180) {
          ctx.strokeStyle = `rgba(16, 185, 129, ${((1 - md / 180) * 0.38).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = nodeColor;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();

        if (a.label && w >= 640) {
          ctx.font = "10px 'JetBrains Mono', monospace";
          ctx.fillStyle = labelColor;
          ctx.fillText(a.label, a.x + 7, a.y + 3);
        }
      }

      // Traveling photon data packets along active edges
      if (activeEdges.length > 0 && Math.random() < 0.08 && packets.length < 16) {
        const edge = activeEdges[Math.floor(Math.random() * activeEdges.length)];
        packets.push({
          a: edge[0],
          b: edge[1],
          t: 0,
          speed: 0.012 + Math.random() * 0.012,
          color: Math.random() < 0.5 ? "#10b981" : (Math.random() < 0.7 ? "#38bdf8" : "#f59e0b"),
        });
      }
      for (let k = packets.length - 1; k >= 0; k--) {
        const pk = packets[k];
        pk.t += pk.speed;
        if (pk.t >= 1) {
          packets.splice(k, 1);
          continue;
        }
        const px = pk.a.x + (pk.b.x - pk.a.x) * pk.t;
        const py = pk.a.y + (pk.b.y - pk.a.y) * pk.t;
        ctx.fillStyle = pk.color;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    const packets = [];
    const ripples = [];
    window.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button, input, textarea, .card")) return;
      ripples.push({ x: e.clientX, y: e.clientY, rad: 6, alpha: 0.6 });
    });
    tick();
  }

  /* -------------------------------------------------------------
   * 6. Typing Roles in Hero
   * ----------------------------------------------------------- */
  const typedEl = document.getElementById("typed-role");
  const roles = [
    "AWS & DevOps Engineer",
    "Cloud Support & Ops Engineer",
    "CI/CD & Docker Automation Builder",
    "AWS & DevOps Trainer",
  ];
  if (typedEl && !prefersReduced) {
    let ri = 0, ci = 0, deleting = false;
    const step = () => {
      const current = roles[ri];
      typedEl.textContent = current.slice(0, ci);
      let delay = deleting ? 36 : 68;
      if (!deleting && ci === current.length) {
        deleting = true;
        delay = 1800;
      } else if (deleting && ci === 0) {
        deleting = false;
        ri = (ri + 1) % roles.length;
        delay = 340;
      } else {
        ci += deleting ? -1 : 1;
      }
      setTimeout(step, delay);
    };
    step();
  } else if (typedEl) {
    typedEl.textContent = roles[0];
  }

  /* -------------------------------------------------------------
   * 7. Interactive Cloud/DevOps Terminal
   * ----------------------------------------------------------- */
  const termOut = document.getElementById("term-output");
  const termIn = document.getElementById("term-input");

  const COMMANDS = {
    help: () =>
      `Available commands:\n  whoami       -> Profile & availability\n  skills       -> Core hands-on AWS & DevOps stack\n  experience   -> Work history timeline\n  projects     -> 4 shipped cloud & automation builds\n  certs        -> Verified certifications\n  contact      -> Email, phone & links\n  resume       -> Download full-page ATS PDF\n  clear        -> Clear terminal`,
    whoami: () =>
      `Charugundla Paavansai\nRole:      AWS & DevOps Engineer (1 yr hands-on)\nLocation:  Vijayawada, Andhra Pradesh, India\nTarget:    Pan-India (Hyd/Blr/Pune/Chennai) & Remote\nStatus:    Available Immediately (Start: Jan 2027)\nRelocate:  Yes  |  Shift Flexible: Yes`,
    skills: () =>
      `[AWS Core]        EC2, S3, IAM, VPC, CloudWatch, RDS, ECR\n[Serverless/CI]   Lambda, API Gateway, SES, CodePipeline,\n                  CodeBuild, CodeDeploy, Amazon Lex, Bedrock\n[DevOps Tools]    Docker, Jenkins, Terraform, Git, Nginx,\n                  Linux (Ubuntu), Bash Scripting\n[Foundational]    Kubernetes, Python, Java, SQL`,
    experience: () =>
      `1. AWS & DevOps Trainer @ Teks Academy (Apr 2026 - Present)\n   • Hands-on training, Docker/Jenkins/Linux labs, mentoring\n2. AWS Administrator Intern @ VVT Solutions (Dec 2025 - Mar 2026)\n   • EC2/VPC/IAM, CodePipeline/CodeBuild/CodeDeploy,\n     Docker versioning, CloudWatch dashboards & alarms`,
    projects: () =>
      `• AI-Powered Dockerfile Generator (2026) [Python, Ollama, Docker]\n• Serverless Contact Form (2026) [S3, Lambda, API GW, SES, IAM]\n• PizzaBot Chatbot (2026) [Amazon Lex V2]\n• CI/CD Pipeline Automation (2025) [AWS, Docker, Jenkins, IAM]`,
    certs: () =>
      `• AWS Cloud Practitioner Essentials — Coursera (2024)\n• Data Structures in Python — Log2Base2 (2023)\n• Algorithms in Python — Log2Base2 (2023)`,
    contact: () =>
      `Email:     paavansai3002@gmail.com\nPhone:     +91 9347741014\nLinkedIn:  linkedin.com/in/paavan-sai\nGitHub:    github.com/PAAVANSAI\nPortfolio: paavansai.github.io/PORTFOLIO`,
    resume: () => {
      const a = document.createElement("a");
      a.href = "Charugundla_Paavansai_Resume.pdf";
      a.download = "Charugundla_Paavansai_Resume.pdf";
      a.click();
      return "Downloading Charugundla_Paavansai_Resume.pdf ...";
    },
  };

  const appendLine = (text, cls = "") => {
    const div = document.createElement("div");
    div.className = `term-line ${cls}`;
    div.textContent = text;
    termOut.appendChild(div);
    termOut.scrollTop = termOut.scrollHeight;
  };

  const runCmd = (raw) => {
    const cmd = (raw || "").trim().toLowerCase();
    if (!cmd) return;
    appendLine(`paavansai@aws-cloud:~$ ${cmd}`, "term-cmd");
    if (cmd === "clear") {
      termOut.innerHTML = "";
      return;
    }
    if (COMMANDS[cmd]) {
      appendLine(COMMANDS[cmd]());
    } else {
      appendLine(`command not found: ${cmd}. Type 'help' for commands.`, "term-dim");
    }
  };

  if (termOut) {
    appendLine("paavansai@aws-cloud:~$ whoami", "term-cmd");
    appendLine(COMMANDS.whoami());
    appendLine("Tip: click a quick command above or type 'help'.", "term-dim");
  }

  document.querySelectorAll(".term-chip").forEach((btn) => {
    btn.addEventListener("click", () => runCmd(btn.dataset.cmd));
  });

  termIn?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      runCmd(termIn.value);
      termIn.value = "";
    }
  });

  /* -------------------------------------------------------------
   * 8. Project Filters & Case-Study Modal
   * ----------------------------------------------------------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projCards = document.querySelectorAll(".project-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.dataset.filter;
      projCards.forEach((card) => {
        const cats = (card.dataset.category || "").split(" ");
        card.classList.toggle("hidden", target !== "all" && !cats.includes(target));
      });
    });
  });

  const PROJECT_DETAILS = {
    dockerfile: {
      title: "AI-Powered Dockerfile Generator using Local LLMs",
      year: "2026",
      stack: ["Python", "Ollama", "CodeLlama", "Docker", "REST API"],
      summary: "Automated Dockerfile generation powered by a locally hosted LLM via Ollama — zero external API dependency and private to local source repositories.",
      highlights: [
        "Contextually parses runtime dependency manifests including package.json and requirements.txt.",
        "Generates tailored, production-ready multi-step Dockerfiles aligned with detected runtimes.",
        "Validates generated Dockerfiles across multiple language runtimes to catch syntax and build issues early.",
      ],
    },
    serverless: {
      title: "Serverless Contact Form with Email Notifications",
      year: "2026",
      stack: ["AWS S3", "AWS Lambda", "API Gateway", "Amazon SES", "IAM"],
      summary: "Fully serverless, pay-per-request static website contact pipeline that receives submissions and dispatches automated notifications with least-privilege access.",
      highlights: [
        "Hosted frontend statically on Amazon S3 secured with scoped IAM bucket policies.",
        "Routed form payloads through Amazon API Gateway to a Python AWS Lambda handler.",
        "Integrated Amazon SES to automatically dispatch formatted email notifications on every submission.",
      ],
    },
    pizzabot: {
      title: "PizzaBot – Conversational Chatbot",
      year: "2026",
      stack: ["Amazon Lex V2"],
      summary: "Structured conversational AI ordering bot engineered end-to-end inside Amazon Lex V2.",
      highlights: [
        "Designed custom intents (OrderPizza, Greeting, Help) with natural sample utterances.",
        "Configured slot elicitation for PizzaSize and PizzaType to capture complete structured orders.",
        "Deployed versioned bot aliases to handle the full order lifecycle and confirmation flow.",
      ],
    },
    cicd: {
      title: "CI/CD Pipeline Automation",
      year: "2025",
      stack: ["AWS", "Docker", "Jenkins", "CloudWatch", "IAM"],
      summary: "Containerized application build and deployment workflow connecting Jenkins CI/CD automation with AWS monitoring and security.",
      highlights: [
        "Containerized applications using Docker to standardize dev and staging builds.",
        "Configured automated Jenkins CI/CD pipelines to streamline build and deployment stages.",
        "Added Amazon CloudWatch alerting alongside IAM least-privilege role policies for operational visibility and access control.",
      ],
    },
  };

  const modal = document.getElementById("project-modal");
  const modalBody = document.getElementById("modal-body");
  const closeModal = () => modal?.classList.remove("open");

  projCards.forEach((card) => {
    card.addEventListener("click", () => {
      const data = PROJECT_DETAILS[card.dataset.project];
      if (!data || !modal || !modalBody) return;
      modalBody.innerHTML = `
        <div class="proj-meta" style="margin-bottom:8px;padding-right:46px;justify-content:flex-start;gap:10px;">
          <span>PROJECT CASE STUDY</span>
          <span>·</span>
          <span>${data.year}</span>
        </div>
        <h2 style="font-family:var(--font-display);font-size:1.55rem;margin-bottom:12px;">${data.title}</h2>
        <p style="color:var(--text-soft);margin-bottom:16px;">${data.summary}</p>
        <h3 style="font-size:0.95rem;color:var(--accent);font-family:var(--font-mono);margin-bottom:8px;">ENGINEERING HIGHLIGHTS</h3>
        <ul class="clean-list">${data.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
        <div class="chip-row" style="margin-top:16px;">${data.stack.map((t) => `<span class="chip chip-core">${t}</span>`).join("")}</div>
      `;
      modal.classList.add("open");
    });
  });

  document.getElementById("modal-close")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  /* -------------------------------------------------------------
   * 9. Copy-to-Clipboard Toast + Contact Form
   * ----------------------------------------------------------- */
  const toast = document.getElementById("toast");
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        showToast(`Copied: ${btn.dataset.copy}`);
      } catch {
        showToast("Copy failed — select manually.");
      }
    });
  });

  const form = document.getElementById("contact-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("cf-name").value.trim();
    const email = document.getElementById("cf-email").value.trim();
    const subject = document.getElementById("cf-subject").value.trim() || "Hiring Inquiry — AWS / DevOps";
    const message = document.getElementById("cf-message").value.trim();
    const body = `Hi Paavansai,\n\n${message}\n\nBest regards,\n${name}\n(${email})`;
    const mailto = `mailto:paavansai3002@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    showToast("Opening your email app with message pre-filled...");
  });

  /* -------------------------------------------------------------
   * 10. Boot Preloader Sequence (<= 0.85s)
   * ----------------------------------------------------------- */
  const boot = document.getElementById("boot-screen");
  const bootStatus = document.getElementById("boot-status");
  if (boot && !prefersReduced) {
    setTimeout(() => { if (bootStatus) bootStatus.textContent = "Handshake complete · [OK]"; }, 420);
    setTimeout(() => boot.classList.add("done"), 820);
  } else if (boot) {
    boot.classList.add("done");
  }

  /* -------------------------------------------------------------
   * 11. Scroll Progress Rail + Scroll-Drawn Experience Spine
   * ----------------------------------------------------------- */
  const scrollBar = document.getElementById("scroll-progress");
  const expTimeline = document.getElementById("exp-timeline");
  const expFill = document.getElementById("exp-spine-fill");
  const expItems = [...document.querySelectorAll(".exp-item")];

  const onScrollFX = () => {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollBar) {
      scrollBar.style.transform = `scaleX(${Math.min(1, scrollTop / maxScroll).toFixed(4)})`;
    }
    if (expTimeline && expFill) {
      const r = expTimeline.getBoundingClientRect();
      const vh = window.innerHeight;
      const pct = Math.max(0, Math.min(1, (vh * 0.72 - r.top) / Math.max(1, r.height)));
      expFill.style.transform = `scaleY(${pct.toFixed(4)})`;
      expItems.forEach((item, idx) => {
        const threshold = (idx + 0.15) / Math.max(1, expItems.length);
        item.classList.toggle("lit", pct >= threshold);
      });
    }
  };
  window.addEventListener("scroll", onScrollFX, { passive: true });
  onScrollFX();

  /* -------------------------------------------------------------
   * 12. Custom Magnetic Cursor + Button Pull (Desktop Fine Pointer)
   * ----------------------------------------------------------- */
  const isFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cDot = document.getElementById("cursor-dot");
  const cRing = document.getElementById("cursor-ring");
  if (isFine && !prefersReduced && cDot && cRing) {
    let tx = -100, ty = -100, rx = -100, ry = -100;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      cDot.style.opacity = "1";
      cRing.style.opacity = "1";
      cDot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    });
    document.addEventListener("pointerleave", () => {
      cDot.style.opacity = "0";
      cRing.style.opacity = "0";
    });
    const loopCursor = () => {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      cRing.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      requestAnimationFrame(loopCursor);
    };
    loopCursor();

    document.querySelectorAll("a, button, .project-card, .stage-node").forEach((el) => {
      el.addEventListener("pointerenter", () => cRing.classList.add("active"));
      el.addEventListener("pointerleave", () => cRing.classList.remove("active"));
    });

    document.querySelectorAll(".btn-primary").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.16;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* -------------------------------------------------------------
   * 13. 3D Perspective Card Tilt
   * ----------------------------------------------------------- */
  if (isFine && !prefersReduced) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const rx = (-y * 5.2).toFixed(2);
        const ry = (x * 5.2).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* -------------------------------------------------------------
   * 14. Scramble-Decode Eyebrow Labels + Staggered Grid Reveals
   * ----------------------------------------------------------- */
  if (!prefersReduced) {
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/$";
    const scrambleEl = (el) => {
      const target = el.dataset.orig || el.textContent;
      el.dataset.orig = target;
      let frame = 0;
      const total = 14;
      const id = setInterval(() => {
        frame++;
        el.textContent = target
          .split("")
          .map((ch, idx) => {
            if (ch === " " || ch === "·") return ch;
            if (idx < (frame / total) * target.length) return ch;
            return glyphs[Math.floor(Math.random() * glyphs.length)];
          })
          .join("");
        if (frame >= total) {
          el.textContent = target;
          clearInterval(id);
        }
      }, 28);
    };
    const scObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            scrambleEl(e.target);
            scObs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll(".eyebrow.scramble").forEach((el) => scObs.observe(el));

    // Stagger reveal delays inside multi-card grids
    document.querySelectorAll(".projects-grid, .skills-grid, .certs-grid, .edu-grid, .metrics-strip").forEach((grid) => {
      [...grid.children].forEach((child, i) => {
        child.style.transitionDelay = `${Math.min(i * 75, 300)}ms`;
      });
    });
  }

  /* -------------------------------------------------------------
   * 15. Animated Counting Telemetry Metrics
   * ----------------------------------------------------------- */
  const metricEls = document.querySelectorAll(".metric-val[data-count]");
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1150;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals) + suffix;
    };
    requestAnimationFrame(tick);
  };
  if (metricEls.length && !prefersReduced) {
    const mo = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            animateCount(e.target);
            mo.unobserve(e.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    metricEls.forEach((el) => mo.observe(el));
  }

  /* -------------------------------------------------------------
   * 16. Interactive Live Delivery Pipeline Visualizer
   * ----------------------------------------------------------- */
  const STAGES = [
    {
      tag: "STAGE 01 · SOURCE CONTROL",
      tools: "Git · GitHub · Branching",
      desc: "Version-controlled repositories, clean commit hygiene, and pipeline triggers wired directly into build specs (<code>buildspec.yml</code> &amp; <code>appspec.yml</code>).",
    },
    {
      tag: "STAGE 02 · BUILD & CI",
      tools: "Jenkins · AWS CodeBuild · CodePipeline",
      desc: "Automated build pipelines compiling, linting, and verifying artifacts on every change before packaging.",
    },
    {
      tag: "STAGE 03 · CONTAINERIZATION",
      tools: "Docker · Amazon ECR · Ollama Dockerfile Gen",
      desc: "Reproducible container images with versioned tags pushed and promoted consistently across dev and staging environments.",
    },
    {
      tag: "STAGE 04 · PROVISION & DEPLOY",
      tools: "Terraform · AWS CodeDeploy · EC2 · VPC · Lambda",
      desc: "Infrastructure provisioning, security groups, automated deployments, and serverless API/S3 rollouts with zero-server overhead.",
    },
    {
      tag: "STAGE 05 · OBSERVE & SECURE",
      tools: "CloudWatch · IAM Least Privilege · Linux",
      desc: "Dashboards, actionable alarms, scoped IAM roles/bucket policies, and Linux troubleshooting keeping workloads resilient.",
    },
  ];
  const stageBtns = [...document.querySelectorAll(".stage-node")];
  const packetEl = document.getElementById("pipeline-packet");
  const sdTag = document.getElementById("sd-tag");
  const sdTools = document.getElementById("sd-tools");
  const sdDesc = document.getElementById("sd-desc");
  const railEl = document.querySelector(".pipeline-rail");

  if (stageBtns.length) {
    let curStage = 0;
    let userPaused = false;
    const setStage = (idx) => {
      curStage = idx;
      stageBtns.forEach((b, i) => b.classList.toggle("active", i === idx));
      const d = STAGES[idx];
      if (sdTag) sdTag.textContent = d.tag;
      if (sdTools) sdTools.textContent = d.tools;
      if (sdDesc) sdDesc.innerHTML = d.desc;
      if (packetEl && railEl) {
        const travel = Math.max(0, railEl.clientWidth - packetEl.clientWidth);
        const x = (idx / (STAGES.length - 1)) * travel;
        packetEl.style.transform = `translateX(${x.toFixed(1)}px)`;
      }
    };
    stageBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        userPaused = true;
        setStage(i);
      });
    });
    window.addEventListener("resize", () => setStage(curStage));
    setStage(0);
    if (!prefersReduced) {
      setInterval(() => {
        if (!userPaused) setStage((curStage + 1) % STAGES.length);
      }, 2800);
    }
  }
})();
