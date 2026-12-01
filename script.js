// Fill every contact link on the page from CONFIG
document.querySelectorAll("[data-contact]").forEach((el) => {
  const type = el.dataset.contact;
  const hrefs = {
    email: "mailto:" + CONFIG.email,
    phone: "tel:" + CONFIG.phone,
    github: CONFIG.github,
    instagram: CONFIG.instagram,
    linkedin: CONFIG.linkedin,
  };
  el.href = hrefs[type];
  if (type === "github" || type === "instagram" || type === "linkedin") {
    el.target = "_blank";
    el.rel = "noopener noreferrer";
  }
  if (el.hasAttribute("data-show")) {
    el.textContent =
      type === "phone"
        ? CONFIG.phoneDisplay
        : CONFIG[type].replace(/^https?:\/\//, "");
  }
});

// ===== MOBILE NAVIGATION =====
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const navigationItems = document.querySelectorAll(".nav-links a");

function setMenu(open) {
  navLinks.classList.toggle("show", open);
  menuBtn.textContent = open ? "✕" : "☰";
  menuBtn.setAttribute("aria-expanded", String(open));
}

menuBtn.addEventListener("click", () =>
  setMenu(!navLinks.classList.contains("show")),
);
navigationItems.forEach((link) =>
  link.addEventListener("click", () => setMenu(false)),
);

// ===== CONTACT FORM =====
const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const senderName = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!senderName || !email || !subject || !message) {
    formMessage.textContent = "Please fill in all fields.";
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    formMessage.textContent = "Please enter a valid email address.";
    return;
  }

  // Option 1: no Formspree ID, so open the visitor's email app
  if (!CONFIG.formspreeId) {
    const body = message + "\n\nFrom: " + senderName + " (" + email + ")";
    window.location.href =
      "mailto:" +
      CONFIG.email +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
    formMessage.textContent = "Opening your email app...";
    return;
  }

  // Option 2: send through Formspree
  const button = contactForm.querySelector("button");
  button.disabled = true;
  formMessage.textContent = "Sending...";
  try {
    const response = await fetch(
      "https://formspree.io/f/" + CONFIG.formspreeId,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ name: senderName, email, subject, message }),
      },
    );
    if (!response.ok) throw new Error("Request failed");
    formMessage.textContent =
      "Thank you, " + senderName + "! Your message was sent.";
    showToast("Message sent. Thank you!");
    contactForm.reset();
  } catch (error) {
    formMessage.textContent =
      "Could not send. Please email me directly at " + CONFIG.email + ".";
    showToast("Message could not be sent.");
  } finally {
    button.disabled = false;
  }
});

// ===== COPYRIGHT YEAR =====
document.getElementById("year").textContent = new Date().getFullYear();

// ===== ACTIVE NAV LINK + READING PROGRESS + BACK TO TOP =====
const sections = document.querySelectorAll("section[id]");
const readingProgress = document.getElementById("readingProgress");
const backToTop = document.getElementById("backToTop");

function onScroll() {
  // Active link
  let current = "";
  sections.forEach((section) => {
    const top = section.offsetTop - 120;
    if (window.scrollY >= top && window.scrollY < top + section.offsetHeight) {
      current = section.id;
    }
  });
  navigationItems.forEach((link) => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === "#" + current,
    );
  });

  // Progress bar
  const max = document.documentElement.scrollHeight - window.innerHeight;
  readingProgress.style.width =
    (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";

  // Back to top
  backToTop.classList.toggle("show", window.scrollY > 400);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

backToTop.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" }),
);

// ===== SCROLL REVEAL + SKILL BARS =====
function observeOnce(selector, threshold, onVisible) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onVisible(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold },
  );
  document.querySelectorAll(selector).forEach((el) => observer.observe(el));
}

observeOnce(".reveal", 0.1, (el) => el.classList.add("active"));
observeOnce(".skill-card", 0.3, (el) => el.classList.add("active"));

// ===== BUTTON PRESS EFFECT =====
document.querySelectorAll(".btn").forEach((button) => {
  button.addEventListener("click", () => {
    button.style.transform = "scale(0.96)";
    setTimeout(() => (button.style.transform = ""), 150);
  });
});

// ===== DARK / LIGHT MODE =====
const themeToggle = document.getElementById("themeToggle");

function applyTheme(light) {
  document.body.classList.toggle("light-mode", light);
  themeToggle.textContent = light ? "☾" : "☀";
  themeToggle.setAttribute(
    "aria-label",
    light ? "Switch to dark mode" : "Switch to light mode",
  );
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("portfolioTheme");
} catch (e) {
  /* storage unavailable */
}
applyTheme(savedTheme === "light");

themeToggle.addEventListener("click", () => {
  const light = !document.body.classList.contains("light-mode");
  applyTheme(light);
  try {
    localStorage.setItem("portfolioTheme", light ? "light" : "dark");
  } catch (e) {
    /* ignore */
  }
});

// ===== SKILL TREE =====
const branches = document.querySelectorAll(".branch");
const treeLeaves = document.querySelectorAll(".leaf");
const detailName = document.getElementById("detailName");
const detailDesc = document.getElementById("detailDesc");
const detailPercent = document.getElementById("detailPercent");
const detailBar = document.getElementById("detailBar");

// Tap a leaf: show its details
treeLeaves.forEach((leaf) => {
  leaf.addEventListener("click", () => {
    treeLeaves.forEach((l) => l.classList.toggle("active", l === leaf));
    detailName.textContent = leaf.dataset.skill;
    detailDesc.textContent = leaf.dataset.desc;
    detailPercent.textContent =
      leaf.dataset.level +
      "%" +
      (leaf.classList.contains("learning") ? " · learning" : "");
    detailBar.style.width = "0";
    requestAnimationFrame(() =>
      requestAnimationFrame(
        () => (detailBar.style.width = leaf.dataset.level + "%"),
      ),
    );
  });
});

// Tap a branch: fold or unfold it
function setBranch(branch, open) {
  branch.classList.toggle("collapsed", !open);
  branch
    .querySelector(".branch-btn")
    .setAttribute("aria-expanded", String(open));
}

branches.forEach((branch) => {
  branch.querySelector(".branch-btn").addEventListener("click", () => {
    setBranch(branch, branch.classList.contains("collapsed"));
  });
});

// Tap the root: fold or unfold everything
document.getElementById("treeRoot").addEventListener("click", () => {
  const anyOpen = [...branches].some((b) => !b.classList.contains("collapsed"));
  branches.forEach((b) => setBranch(b, !anyOpen));
});

// ===== TYPING ROLE EFFECT =====
const roleEl = document.getElementById("typing-role");
if (roleEl) {
  const roles = CONFIG.roles;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    roleEl.textContent = roles[0];
  } else {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tickRole() {
      const word = roles[roleIndex];
      roleEl.textContent = word.slice(0, charIndex);
      let delay = deleting ? 40 : 90;

      if (!deleting && charIndex === word.length) {
        deleting = true;
        delay = 1600;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 400;
      } else {
        charIndex += deleting ? -1 : 1;
      }
      setTimeout(tickRole, delay);
    }
    tickRole();
  }
}

// ===== PROJECT LINKS (hide buttons that have no link) =====
document.querySelectorAll("[data-project]").forEach((link) => {
  const entry = CONFIG.projects[link.dataset.project] || {};
  const url =
    entry[link.dataset.kind] ||
    (link.dataset.kind === "source" ? CONFIG.github : "");
  if (!url) {
    link.remove();
    return;
  }
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});

// ===== PROJECT FILTERS =====
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => {
      btn.classList.toggle("active", btn === button);
      btn.setAttribute("aria-pressed", String(btn === button));
    });
    const filter = button.dataset.filter;
    projectCards.forEach((card) => {
      const categories = card.dataset.category.split(" ");
      card.classList.toggle(
        "hidden",
        filter !== "all" && !categories.includes(filter),
      );
    });
  });
});

// ===== LOADING SCREEN =====
window.addEventListener("load", () =>
  setTimeout(() => document.body.classList.add("loaded"), 300),
);

// ===== TOAST NOTIFICATIONS =====
const toastEl = document.getElementById("toast");
let toastTimer;

function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

// ===== COPY EMAIL =====
document.getElementById("copyEmail").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(CONFIG.email);
    showToast("Email copied: " + CONFIG.email);
  } catch (e) {
    showToast("Could not copy. Email: " + CONFIG.email);
  }
});

// ===== PROJECT DETAILS MODAL =====
const projectModal = document.getElementById("projectModal");
const modalBody = document.getElementById("modalBody");

document.querySelectorAll("[data-details]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".project-card");
    modalBody.innerHTML = "";

    const title = card.querySelector("h3").cloneNode(true);
    title.id = "modalTitle";
    projectModal.setAttribute("aria-labelledby", "modalTitle");

    modalBody.append(
      card.querySelector(".project-shot").cloneNode(true),
      title,
      card.querySelector("p").cloneNode(true),
    );
    card
      .querySelector(".project-more")
      .childNodes.forEach((node) => modalBody.append(node.cloneNode(true)));
    modalBody.append(card.querySelector(".tags").cloneNode(true));

    const actions = card.querySelector(".project-actions").cloneNode(true);
    actions.querySelector("[data-details]").remove();
    modalBody.append(actions);

    projectModal.showModal();
  });
});

document
  .getElementById("modalClose")
  .addEventListener("click", () => projectModal.close());
projectModal.addEventListener("click", (event) => {
  if (event.target === projectModal) projectModal.close(); // click on the dark backdrop
});

// ===== INTERACTIVE PARTICLE BACKGROUND =====
(function () {
  const canvas = document.getElementById("bgCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const mouse = { x: null, y: null };
  const LINK_DISTANCE = 120;
  const MOUSE_DISTANCE = 170;
  let width,
    height,
    particles = [],
    resizeTimer;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.min(90, Math.floor((width * height) / 16000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.5 + 0.7,
    }));
    if (reduceMotion) draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const light = document.body.classList.contains("light-mode");
    const dot = light ? "30,142,89" : "143,220,190";
    const line = light ? "23,107,140" : "117,201,232";

    particles.forEach((p, i) => {
      if (!reduceMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }

      // Gently pulled toward the cursor, with a line to it
      if (mouse.x !== null) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < MOUSE_DISTANCE) {
          p.x += (dx / dist) * 0.4;
          p.y += (dy / dist) * 0.4;
          ctx.strokeStyle =
            "rgba(" + line + "," + (1 - dist / MOUSE_DISTANCE) * 0.5 + ")";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = "rgba(" + dot + ",0.65)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      // Lines between nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < LINK_DISTANCE) {
          ctx.strokeStyle =
            "rgba(" + line + "," + (1 - d / LINK_DISTANCE) * 0.22 + ")";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    });

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    },
    { passive: true },
  );
  window.addEventListener("pointerout", (e) => {
    if (!e.relatedTarget) mouse.x = mouse.y = null;
  });
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });
  document.getElementById("themeToggle").addEventListener("click", () => {
    if (reduceMotion) draw();
  });

  resize();
  if (!reduceMotion) draw();
})();
