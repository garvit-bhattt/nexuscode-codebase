/* ============================================
   NEXUSCODE MAINTENANCE PAGE — SCRIPTS
   Terminal typing, counter animations, scroll reveals
   ============================================ */

// --- Animated Number Counters ---
function animateCounter(element, target, duration = 2000) {
  const start = 0;
  const startTime = performance.now();

  function formatNumber(num) {
    return num.toLocaleString("en-US");
  }

  function step(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease-out cubic for smooth deceleration
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);

    element.textContent = formatNumber(current);

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

// --- Terminal Typing Effect ---
function typeTerminalLines() {
  const lines = document.querySelectorAll(".terminal-cmd[data-text]");

  lines.forEach((cmd, index) => {
    const text = cmd.getAttribute("data-text");
    const delay = 1200 + index * 1200; // stagger each line
    let charIndex = 0;

    cmd.classList.add("typing");

    setTimeout(() => {
      const typeInterval = setInterval(() => {
        cmd.textContent = text.substring(0, charIndex + 1);
        charIndex++;

        if (charIndex >= text.length) {
          clearInterval(typeInterval);
          cmd.classList.remove("typing");

          // Show status line after last command
          if (index === lines.length - 1) {
            setTimeout(() => {
              const statusLine = document.querySelector(".terminal-status");
              if (statusLine) {
                statusLine.style.opacity = "1";
              }
            }, 400);
          }
        }
      }, 30);
    }, delay);
  });
}

// --- ScrollReveal with Intersection Observer ---
function initScrollReveals() {
  const observerOptions = {
    root: null,
    rootMargin: "0px 0px -80px 0px",
    threshold: 0.15,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");

        // Trigger counter animation for stat numbers
        if (entry.target.classList.contains("stat-card")) {
          const numberEl = entry.target.querySelector(".stat-number");
          if (numberEl && !numberEl.dataset.animated) {
            const target = parseInt(numberEl.dataset.target, 10);
            animateCounter(numberEl, target, 2200);
            numberEl.dataset.animated = "true";
          }
        }

        // Don't unobserve — let the card stay visible
      }
    });
  }, observerOptions);

  // Observe all elements that need scroll reveal
  const revealElements = document.querySelectorAll(
    ".section-label, .thankyou-title, .thankyou-message, " +
      ".stats-heading, .stats-subheading, .stat-card",
  );

  revealElements.forEach((el) => observer.observe(el));
}

// --- Parallax Navbar shrink on scroll ---
function initNavbar() {
  const navbar = document.getElementById("navbar");
  let lastScroll = 0;

  window.addEventListener(
    "scroll",
    () => {
      const currentScroll = window.scrollY;

      if (currentScroll > 100) {
        navbar.style.maxWidth = "700px";
        navbar.style.background = "rgba(3, 7, 18, 0.9)";
      } else {
        navbar.style.maxWidth = "800px";
        navbar.style.background = "rgba(3, 7, 18, 0.7)";
      }

      lastScroll = currentScroll;
    },
    { passive: true },
  );
}

// --- Smooth mouse-follow glow (subtle) ---
function initMouseGlow() {
  const hero = document.getElementById("hero");
  if (!hero) return;

  const glow = document.createElement("div");
  glow.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 107, 53, 0.06), transparent 70%);
    pointer-events: none;
    z-index: 1;
    transition: transform 0.3s ease-out;
    filter: blur(40px);
  `;
  document.body.appendChild(glow);

  document.addEventListener(
    "mousemove",
    (e) => {
      glow.style.transform = `translate(${e.clientX - 150}px, ${e.clientY - 150}px)`;
    },
    { passive: true },
  );
}

// --- Init Everything ---
document.addEventListener("DOMContentLoaded", () => {
  typeTerminalLines();
  initScrollReveals();
  initNavbar();

  // Only enable mouse glow on non-touch devices
  if (window.matchMedia("(hover: hover)").matches) {
    initMouseGlow();
  }
});
